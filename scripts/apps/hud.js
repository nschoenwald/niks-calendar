import { MODULE_ID, SETTINGS, getSetting, setSetting } from "../constants.js";
import { dayNumber, formatDate, formatDateTime, formatTime, partOfDay } from "../calendar/dates.js";
import { getSky } from "../calendar/daylight.js";
import { moonOnDay } from "../calendar/moons.js";
import { changeTime, getUndoTime, undo } from "../time/change.js";
import { isClockHeld, isClockRunning, toggleClock } from "../time/clock.js";
import { SUN_EVENTS, cleanSteps, parseInput, stepBy, stepToNext, toSunEvent } from "../time/steps.js";
import { getEvents, getNextEvent } from "../events/store.js";
import { getClimate } from "../scene/apply.js";
import { WEATHER_TYPES } from "../weather/climates.js";
import { formatTemperature, getWeather } from "../weather/overrides.js";
import HudDock from "./hud-dock.js";
import EventList from "./event-list.js";
import MonthView from "./month-view.js";
import { moonIcon } from "./moon-icon.js";
import SetDateApp from "./set-date.js";
import StepsApp from "./steps.js";
import { describeTarget, shortTarget, stepLabel, stepName } from "./time-text.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** With more moons than this, only the full and new ones are on the bar. */
const MAX_MOONS = 3;
const MAX_EVENTS = 3;

/**
 * The bar with date, sky and time. Its frame is only rendered when something about the bar itself changes. When time
 * goes on, refresh() just updates the texts.
 */
export default class CalendarHUD extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "niks-calendar-hud",
    // ui-control: the colors of the interface around it. Not faded-ui, because a clock has to be readable all the time.
    classes: ["niks-calendar", "ui-control"],
    window: { frame: false, positioned: false },
    actions: {
      step: CalendarHUD.#onStep,
      sunEvent: CalendarHUD.#onSunEvent,
      openCalendar: () => MonthView.open(),
      toggleClock: () => toggleClock(),
      toggleMenu: CalendarHUD.#onToggleMenu,
      setDate: CalendarHUD.#onSetDate,
      undo: () => undo(),
      go: CalendarHUD.#onGo,
      editSteps: CalendarHUD.#onEditSteps
    }
  };

  static PARTS = {
    bar: { template: `modules/${MODULE_ID}/templates/hud.hbs` }
  };

  /** The one bar of this client. */
  static instance = null;

  #dock = new HudDock(this);
  #shift = false;
  #infoKey = null;
  #listeners = null;

  /* -------------------------------------------- */
  /*  Rendering                                   */
  /* -------------------------------------------- */

  /** Show, hide or redraw the bar after a setting changed. */
  static update() {
    if ( !game.ready ) return;
    this.instance ??= new this();
    if ( getSetting(SETTINGS.barVisible) ) this.instance.render({ force: true });
    else if ( this.instance.rendered ) this.instance.close({ animate: false });
  }

  static toggle() {
    const visible = !getSetting(SETTINGS.barVisible);
    if ( !visible ) {
      const [binding] = game.keybindings.get(MODULE_ID, "toggleBar");
      const key = binding ? foundry.applications.sidebar.apps.ControlsConfig.humanizeBinding(binding) : "–";
      ui.notifications.info("NCAL.Bar.Hidden", { format: { key } });
    }
    return setSetting(SETTINGS.barVisible, visible);
  }

  async _prepareContext() {
    const steps = game.user.isGM ? cleanSteps(getSetting(SETTINGS.steps)) : [];
    const forward = steps.map((step, index) => ({ index, name: stepName(step) }));
    return {
      isGM: game.user.isGM,
      forward,
      back: forward.toReversed(),
      sunEvents: [...SUN_EVENTS, "event"].map(id => ({ id, label: `NCAL.SunEvent.${id}` })),
      playerView: this.#view
    };
  }

  /** @override */
  _insertElement(element) {
    document.getElementById(element.id)?.remove();
    this.#dock.place(element);
  }

  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    this.#dock.activate(this.element);
    this._createContextMenu(this.#getMenuItems, ".ncal-bar", { fixed: true });
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    window.addEventListener("keydown", event => this.#onShift(event.shiftKey), { signal });
    window.addEventListener("keyup", event => this.#onShift(event.shiftKey), { signal });
    window.addEventListener("blur", () => this.#onShift(false), { signal });
    window.addEventListener("pointerdown", event => {
      if ( !this.element?.contains(event.target) ) this.closeMenu();
    }, { signal, capture: true });
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    this.#dock.place();
    this.element.style.setProperty("--ncal-opacity", getSetting(SETTINGS.opacity));
    this.#infoKey = null;
    const input = this.element.querySelector(".ncal-input");
    input?.addEventListener("input", () => this.#updatePreview());
    input?.addEventListener("keydown", event => {
      if ( event.key === "Enter" ) {
        event.preventDefault();
        this.#go();
      } else if ( event.key === "Escape" ) {
        event.stopPropagation();
        this.closeMenu();
      }
    });
    this.refreshVisibility();
    this.refresh();
  }

  _onClose(options) {
    super._onClose(options);
    this.#dock.stop();
    this.#listeners?.abort();
    this.#listeners = null;
  }

  /** How exactly this user sees the time. */
  get #view() {
    return game.user.isGM ? "exact" : getSetting(SETTINGS.playerView);
  }

  /* -------------------------------------------- */
  /*  Updating                                    */
  /* -------------------------------------------- */

  /** Bring all texts up to date, without rendering. */
  refresh() {
    if ( !this.rendered ) return;
    const { calendar, worldTime } = game.time;
    this.#set("date", formatDate(calendar, worldTime));
    const view = this.#view;
    if ( view === "exact" ) this.#set("time", formatTime(calendar, worldTime));
    else if ( view === "part" ) this.#set("time", _loc(`NCAL.PartOfDay.${partOfDay(calendar, worldTime)}`));
    this.#updateSky(view);
    this.#updateInfo();
    if ( game.user.isGM ) {
      this.#updateSteps();
      this.#updateMenu();
      this.refreshClock();
    }
  }

  #set(name, text) {
    for ( const element of this.element.querySelectorAll(`[data-ncal="${name}"]`) ) {
      if ( element.textContent !== text ) element.textContent = text;
    }
  }

  #updateSky(view) {
    const sky = this.element.querySelector(".ncal-sky");
    if ( !sky ) return;
    const { calendar, worldTime } = game.time;
    const { isDay, progress, night } = getSky(calendar, worldTime);
    sky.style.setProperty("--ncal-night", night.toFixed(2));
    sky.style.setProperty("--ncal-progress", progress.toFixed(3));
    sky.classList.toggle("night", !isDay);
    sky.querySelector(".ncal-sky-body").hidden = view !== "exact";
  }

  /** Moons and weather on the bar, events below it. They only change with the day, the scene or the GM's edits. */
  #updateInfo() {
    const { calendar, worldTime } = game.time;
    const day = dayNumber(calendar, worldTime);
    const weather = getWeather(day, getClimate(canvas.scene));
    const events = getEvents(day, day);
    const key = JSON.stringify([day, calendar.name, weather, events.map(e => [e.uuid, e.name, e.data]), getSetting(SETTINGS.temperatureUnit)]);
    if ( key === this.#infoKey ) return;
    this.#infoKey = key;
    const { escapeHTML } = foundry.utils;
    const entry = (icon, text, tooltip = "") =>
      `<span class="ncal-entry"${tooltip ? ` data-tooltip-text="${escapeHTML(tooltip)}"` : ""}>${icon}${text ? `<span>${escapeHTML(text)}</span>` : ""}</span>`;

    const parts = [];
    const moonParts = [];
    const moons = !getSetting(SETTINGS.showMoons) ? [] : calendar.moons.map(moon => ({ ...moonOnDay(calendar, moon, day), name: _loc(moon.name), color: moon.color }));
    for ( const moon of moons ) {
      if ( (moons.length > MAX_MOONS) && !moon.isFull && !moon.isNew ) continue;
      moonParts.push(entry(moonIcon(moon.age, moon.color), "", `${moon.name}: ${_loc(`NCAL.Phase.${moon.phase}`)}`));
    }
    let weatherPart = "";
    if ( weather ) {
      const wind = _loc(`NCAL.Weather.Wind.${weather.wind}`);
      weatherPart = entry(`<i class="${WEATHER_TYPES[weather.type].icon}" inert></i>`, formatTemperature(weather.temperature),
        `${_loc(`NCAL.Weather.${weather.type}`)}, ${wind}`);
    }
    for ( const { name, data } of events.slice(0, MAX_EVENTS) ) {
      parts.push(entry(`<i class="${escapeHTML(data.icon)}" style="color: ${escapeHTML(String(data.color))}" inert></i>`, name));
    }
    if ( events.length > MAX_EVENTS ) parts.push(entry("", _loc("NCAL.Month.MoreEvents", { n: events.length - MAX_EVENTS })));
    const show = (name, html) => {
      const element = this.element.querySelector(`.ncal-${name}`);
      element.innerHTML = html;
      element.hidden = !html;
    };
    show("moons", moonParts.join(""));
    show("weather", weatherPart);
    show("info", parts.join(""));
  }

  /** Whether a button goes to the next full unit at the moment. */
  get #isNext() {
    return (getSetting(SETTINGS.clickMode) === "next") !== this.#shift;
  }

  #getTarget(button, isNext) {
    const step = cleanSteps(getSetting(SETTINGS.steps))[button.dataset.index];
    const direction = Number(button.dataset.direction);
    const { calendar, worldTime } = game.time;
    return (isNext ? stepToNext : stepBy)(calendar, worldTime, step, direction);
  }

  #updateSteps() {
    const { calendar, worldTime } = game.time;
    const steps = cleanSteps(getSetting(SETTINGS.steps));
    const isNext = this.#isNext;
    const describe = time => describeTarget(calendar, worldTime, time);
    for ( const button of this.element.querySelectorAll('[data-action="step"]') ) {
      const step = steps[button.dataset.index];
      if ( !step ) continue;
      const { mode, direction } = button.dataset;
      const sign = direction === "1" ? "+" : "−";
      if ( mode ) {
        // In the menu
        const target = this.#getTarget(button, mode === "next");
        button.dataset.tooltipText = describe(target);
        button.textContent = mode === "next" ? shortTarget(calendar, target, step) : `${sign}${stepLabel(step)}`;
        continue;
      }
      const target = this.#getTarget(button, isNext);
      button.textContent = `${sign}${stepLabel(step)}`;
      button.classList.toggle("next", isNext);
      button.dataset.tooltipText = _loc("NCAL.Bar.TooltipBy", {
        result: describe(target), other: describe(this.#getTarget(button, !isNext))
      });
    }
  }

  #onShift(shift) {
    if ( (shift === this.#shift) || !this.rendered || !game.user.isGM ) return;
    this.#shift = shift;
    this.#updateSteps();
  }

  refreshClock() {
    const button = this.rendered && this.element.querySelector('[data-action="toggleClock"]');
    if ( !button ) return;
    const running = isClockRunning();
    const held = isClockHeld();
    // A running clock can always be stopped, even if this GM hides the button
    button.hidden = !running && !getSetting(SETTINGS.showClock);
    button.querySelector("i").className = `fa-solid ${running ? "fa-pause" : "fa-play"}`;
    button.classList.toggle("running", running && !held);
    button.classList.toggle("held", held);
    const label = _loc(held ? "NCAL.Bar.ClockHeld" : running ? "NCAL.Bar.ClockStop" : "NCAL.Bar.ClockStart");
    button.dataset.tooltipText = label;
    button.ariaLabel = label;
  }

  /** Make room for a fight, and hide while the GM is alone if they want that. */
  refreshVisibility() {
    if ( !this.rendered ) return;
    const mode = game.combat?.started ? getSetting(SETTINGS.combatMode) : "keep";
    this.element.classList.toggle("ncal-small", mode === "small");
    const isAlone = getSetting(SETTINGS.hideWithoutPlayers) && !game.users.some(user => user.active && !user.isGM);
    this.element.classList.toggle("ncal-hidden", (mode === "hide") || isAlone);
  }

  /* -------------------------------------------- */
  /*  Time Menu                                   */
  /* -------------------------------------------- */

  get #menu() {
    return this.element?.querySelector(".ncal-menu");
  }

  closeMenu() {
    if ( this.#menu ) this.#menu.hidden = true;
    this.element?.querySelector('[data-action="toggleMenu"]')?.setAttribute("aria-expanded", "false");
  }

  static #onToggleMenu(event, target) {
    if ( !this.#menu.hidden ) return this.closeMenu();
    this.#menu.hidden = false;
    target.setAttribute("aria-expanded", "true");
    this.#updateMenu();
    this.#menu.querySelector(".ncal-input").focus();
  }

  #updateMenu() {
    if ( this.#menu.hidden ) return;
    const { calendar, worldTime } = game.time;
    for ( const button of this.#menu.querySelectorAll('[data-action="sunEvent"]') ) {
      const { event } = button.dataset;
      const next = event === "event" ? getNextEvent(worldTime) : { time: toSunEvent(calendar, worldTime, event) };
      button.disabled = !next;
      button.dataset.time = next?.time ?? "";
      const target = next ? describeTarget(calendar, worldTime, next.time) : _loc("NCAL.Menu.NoEvent");
      button.dataset.tooltipText = next?.name ? `${next.name}: ${target}` : target;
    }
    const undoButton = this.#menu.querySelector('[data-action="undo"]');
    const undoTime = getUndoTime();
    undoButton.disabled = undoTime === null;
    undoButton.dataset.tooltipText = undoTime === null ? _loc("NCAL.Menu.NoUndo")
      : _loc("NCAL.Menu.UndoHint", { date: formatDateTime(calendar, undoTime) });
    this.#updatePreview();
  }

  /** @returns {number|null}  The time the text input leads to */
  #updatePreview() {
    const input = this.#menu.querySelector(".ncal-input");
    const preview = this.#menu.querySelector(".ncal-preview");
    const { calendar, worldTime } = game.time;
    const isEmpty = !input.value.trim();
    const time = isEmpty ? null : parseInput(calendar, input.value, worldTime);
    preview.textContent = isEmpty ? _loc("NCAL.Menu.InputHint")
      : time === null ? _loc("NCAL.Menu.Invalid") : describeTarget(calendar, worldTime, time);
    preview.classList.toggle("invalid", !isEmpty && (time === null));
    this.#menu.querySelector('[data-action="go"]').disabled = time === null;
    return time;
  }

  async #go() {
    const time = this.#updatePreview();
    if ( time === null ) return;
    await changeTime(time);
    const input = this.#menu?.querySelector(".ncal-input");
    if ( input ) input.value = "";
    if ( input ) this.#updatePreview();
  }

  /* -------------------------------------------- */
  /*  Actions                                     */
  /* -------------------------------------------- */

  static #onStep(event, target) {
    const { mode } = target.dataset;
    this.#onShift(event.shiftKey);
    return changeTime(this.#getTarget(target, mode ? mode === "next" : this.#isNext));
  }

  static #onSunEvent(event, target) {
    return changeTime(Number(target.dataset.time));
  }

  static #onGo() {
    return this.#go();
  }

  static #onSetDate() {
    this.closeMenu();
    return SetDateApp.open();
  }

  static #onEditSteps() {
    this.closeMenu();
    return new StepsApp().render({ force: true });
  }

  /** For the keybindings: press the first button. */
  static pressFirst(direction) {
    const [step] = cleanSteps(getSetting(SETTINGS.steps));
    if ( !step ) return;
    const { calendar, worldTime } = game.time;
    const isNext = getSetting(SETTINGS.clickMode) === "next";
    return changeTime((isNext ? stepToNext : stepBy)(calendar, worldTime, step, direction));
  }

  #getMenuItems() {
    const isGM = game.user.isGM;
    return [
      { label: "NCAL.Bar.Open", icon: "fa-solid fa-calendar-days", onClick: () => MonthView.open() },
      { label: "NCAL.List.Open", icon: "fa-solid fa-list", onClick: () => EventList.open() },
      { label: "NCAL.Bar.MoveTop", icon: "fa-solid fa-arrow-up", visible: () => this.#dock.position === "bottom",
        onClick: () => this.#dock.move("top") },
      { label: "NCAL.Bar.MoveBottom", icon: "fa-solid fa-arrow-down", visible: () => this.#dock.position === "top",
        onClick: () => this.#dock.move("bottom") },
      { label: "NCAL.Bar.EditSteps", icon: "fa-solid fa-forward-step", visible: isGM,
        onClick: () => new StepsApp().render({ force: true }) },
      { label: "NCAL.Menu.SetDate", icon: "fa-solid fa-calendar-check", visible: isGM, onClick: () => SetDateApp.open() },
      { label: "NCAL.Bar.Hide", icon: "fa-solid fa-eye-slash", onClick: () => CalendarHUD.toggle() }
    ];
  }
}
