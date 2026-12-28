import { MODULE_ID, SETTINGS, getSetting } from "../constants.js";
import {
  dateToTime, dayNumber, dayStart, describeDate, formatDate, formatHours, formatTime, isFestivalMonth, secondOfDay, timeToDate
} from "../calendar/dates.js";
import { moonOnDay } from "../calendar/moons.js";
import { getEvents } from "../events/store.js";
import { getClimate } from "../scene/apply.js";
import { WEATHER_TYPES } from "../weather/climates.js";
import { formatTemperature, getWeather } from "../weather/overrides.js";
import { mod } from "../utils.js";
import EventConfig, { deleteEvent } from "./event-config.js";
import EventList from "./event-list.js";
import CalendarHUD from "./hud.js";
import { getBlocks, getFestivalName, getPages } from "./month-grid.js";
import { moonIcon } from "./moon-icon.js";
import SetDateApp from "./set-date.js";
import { editWeather } from "./weather-dialog.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const APP_ID = "niks-calendar-month";
const MAX_EVENTS = 3;
const DOUBLE_CLICK_MS = 400;

/** The month view, with details for the selected day. */
export default class MonthView extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: APP_ID,
    classes: ["niks-calendar", "ncal-month"],
    window: {
      title: "NCAL.Month.Title",
      icon: "fa-solid fa-calendar-days",
      resizable: true,
      controls: [
        { action: "toggleBar", icon: "fa-solid fa-window-maximize", label: "NCAL.Month.ShowBar",
          visible: () => !getSetting(SETTINGS.barVisible) },
        { action: "toggleBar", icon: "fa-solid fa-eye-slash", label: "NCAL.Month.HideBar",
          visible: () => getSetting(SETTINGS.barVisible) }
      ]
    },
    position: { width: 860, height: 620 },
    actions: {
      page: MonthView.#onPage,
      year: MonthView.#onYear,
      today: MonthView.#onToday,
      selectDay: MonthView.#onSelectDay,
      setDate: MonthView.#onSetDate,
      newEvent: MonthView.#onNewEvent,
      editEvent: MonthView.#onEditEvent,
      openEvent: MonthView.#onOpenEvent,
      deleteEvent: MonthView.#onDeleteEvent,
      changeWeather: MonthView.#onChangeWeather,
      listEvents: () => EventList.open(),
      toggleBar: () => CalendarHUD.toggle()
    }
  };

  static PARTS = {
    month: {
      template: `modules/${MODULE_ID}/templates/month.hbs`,
      templates: [`modules/${MODULE_ID}/templates/day.hbs`],
      scrollable: [".ncal-grid-area", ".ncal-day-details"]
    }
  };

  /** The page shown. */
  #year = null;
  #page = null;

  /** Day number of the selected day. */
  #selected = null;

  /** The last click on a day. */
  #clicked = { day: null, time: -Infinity };

  /** The day it was when this was rendered. */
  #today = null;

  static get #open() {
    return foundry.applications.instances.get(APP_ID) ?? null;
  }

  /**
   * Open the window, or bring it to the front.
   * @param {number} [day]  Day number to show, by default today
   */
  static async open(day) {
    const app = this.#open ?? new this();
    if ( (day !== undefined) || !app.rendered ) app.#show(day ?? dayNumber(game.time.calendar, game.time.worldTime));
    await app.render({ force: true });
    if ( app.minimized ) await app.maximize();
    app.bringToFront();
    return app;
  }

  /** Something other than the time changed: events, weather, settings. */
  static update({ reset = false } = {}) {
    const app = this.#open;
    if ( !app?.rendered ) return;
    // With another calendar, the page shown may not exist anymore.
    if ( reset ) app.#show(app.#selected);
    app.render();
  }

  /** Time went on. Only a new day matters. */
  static onTimeChange() {
    const app = this.#open;
    if ( !app?.rendered ) return;
    const today = dayNumber(game.time.calendar, game.time.worldTime);
    if ( today === app.#today ) return;
    // Whoever looks at today keeps looking at today.
    if ( app.#selected === app.#today ) app.#show(today);
    app.render();
  }

  /** Select a day and turn to its page. */
  #show(day) {
    const { calendar } = game.time;
    const { year, month } = timeToDate(calendar, dayStart(calendar, day));
    this.#selected = day;
    this.#year = year;
    this.#page = Math.max(0, getPages(calendar).findIndex(months => months.includes(month - 1)));
  }

  /* -------------------------------------------- */
  /*  Rendering                                   */
  /* -------------------------------------------- */

  async _prepareContext() {
    const { calendar, worldTime } = game.time;
    this.#today = dayNumber(calendar, worldTime);
    const isGM = game.user.isGM;
    const pages = getPages(calendar);
    const months = pages[this.#page];
    const blocks = getBlocks(calendar, this.#year, months);
    const climate = getClimate(canvas.scene);

    const [first, last] = [blocks[0].days[0], blocks.at(-1).days.at(-1)];
    const events = getEvents(first, last);
    const eventsOn = day => events.filter(e => (e.day <= day) && (day < (e.day + e.data.days)));

    const getCell = day => {
      const list = eventsOn(day);
      // Players don't get a forecast.
      const weather = isGM || (day <= this.#today) ? getWeather(day, climate) : null;
      const moons = calendar.moons.map(moon => ({ moon, state: moonOnDay(calendar, moon, day) }))
        .filter(({ state }) => state.isFull || state.isNew);
      return {
        day,
        number: timeToDate(calendar, dayStart(calendar, day)).day,
        festival: getFestivalName(calendar, day),
        label: formatDate(calendar, dayStart(calendar, day)),
        cssClass: [
          day === this.#today && "today", day === this.#selected && "selected", day < this.#today && "past"
        ].filterJoin(" "),
        moons: moons.slice(0, 3).map(({ moon, state }) => ({
          icon: moonIcon(state.age, moon.color), tooltip: `${_loc(moon.name)}: ${_loc(`NCAL.Phase.${state.phase}`)}`
        })),
        weather: weather ? { icon: WEATHER_TYPES[weather.type].icon, tooltip: this.#describeWeather(weather) } : null,
        events: list.slice(0, MAX_EVENTS).map(({ name, data, hidden }) => ({ name, hidden, color: String(data.color) })),
        more: list.length > MAX_EVENTS ? _loc("NCAL.Month.MoreEvents", { n: list.length - MAX_EVENTS }) : ""
      };
    };

    const mainMonth = months.find(m => !isFestivalMonth(calendar, m)) ?? months[0];
    const { year } = describeDate(calendar, dateToTime(calendar, { year: this.#year, month: mainMonth + 1 }));
    return {
      isGM,
      title: `${_loc(calendar.months.values[mainMonth].name)} ${year}`,
      columns: calendar.days.values.length,
      weekdays: calendar.days.values.map(({ name, abbreviation }) => ({
        name: _loc(name), short: abbreviation ? _loc(abbreviation) : _loc(name)
      })),
      blocks: blocks.map(({ festival, month, blanks, days }) => ({
        festival,
        name: festival && isFestivalMonth(calendar, month) ? _loc(calendar.months.values[month].name) : "",
        blanks: Array.from({ length: blanks }),
        days: days.map(getCell)
      })),
      details: this.#prepareDetails(climate)
    };
  }

  /** A year of a single month is longer than the window, so the selected day may be far down. */
  async _onRender(context, options) {
    await super._onRender(context, options);
    this.element.querySelector(".ncal-day.selected")?.scrollIntoView({ block: "nearest" });
  }

  #describeWeather({ type, temperature, wind }) {
    return [_loc(`NCAL.Weather.${type}`), formatTemperature(temperature), _loc(`NCAL.Weather.Wind.${wind}`)].join(", ");
  }

  #prepareDetails(climate) {
    const { calendar } = game.time;
    const day = this.#selected;
    const start = dayStart(calendar, day);
    const isGM = game.user.isGM;
    const weather = isGM || (day <= this.#today) ? getWeather(day, climate) : null;
    return {
      title: formatDate(calendar, start),
      season: describeDate(calendar, start).season,
      sunrise: formatHours(calendar, calendar.sunrise(start)),
      sunset: formatHours(calendar, calendar.sunset(start)),
      isToday: day === this.#today,
      moons: calendar.moons.map(moon => {
        const { age, phase } = moonOnDay(calendar, moon, day);
        return { name: _loc(moon.name), phase: _loc(`NCAL.Phase.${phase}`), icon: moonIcon(age, moon.color) };
      }),
      weather: weather ? {
        icon: WEATHER_TYPES[weather.type].icon,
        text: this.#describeWeather(weather),
        changed: isGM && weather.changed,
        extreme: isGM && ["storm", "blizzard", "heat"].includes(weather.type)
      } : null,
      events: getEvents(day, day).map(({ uuid, name, data, hidden, day: first }) => ({
        uuid, name, hidden, icon: data.icon, color: String(data.color),
        time: (data.start.hour === null) || (first !== day) ? _loc("NCAL.Event.AllDay")
          : formatTime(calendar, { hour: data.start.hour, minute: data.start.minute })
      }))
    };
  }

  /* -------------------------------------------- */
  /*  Actions                                     */
  /* -------------------------------------------- */

  static #onPage(event, target) {
    const { length } = getPages(game.time.calendar);
    const page = this.#page + Number(target.dataset.step);
    this.#year += Math.floor(page / length);
    this.#page = mod(page, length);
    this.render();
  }

  static #onYear(event, target) {
    this.#year += Number(target.dataset.step);
    this.render();
  }

  static #onToday() {
    this.#show(dayNumber(game.time.calendar, game.time.worldTime));
    this.render();
  }

  static #onSelectDay(event, target) {
    const day = Number(target.dataset.day);
    // A double-click starts an event there. The first click draws the days again, so the browser doesn't recognize it.
    const isDouble = (day === this.#clicked.day) && ((event.timeStamp - this.#clicked.time) < DOUBLE_CLICK_MS);
    this.#clicked = { day, time: isDouble ? -Infinity : event.timeStamp };
    if ( isDouble && game.user.isGM ) return EventConfig.open({ day });
    if ( day === this.#selected ) return;
    this.#selected = day;
    return this.render();
  }

  /** The selected day at the current time of day. */
  static #onSetDate() {
    const { calendar, worldTime } = game.time;
    SetDateApp.open({ time: dayStart(calendar, this.#selected) + secondOfDay(calendar, worldTime) });
  }

  static #onNewEvent() {
    EventConfig.open({ day: this.#selected });
  }

  static async #onEditEvent(event, target) {
    EventConfig.open({ page: await fromUuid(target.closest("[data-uuid]").dataset.uuid) });
  }

  static async #onOpenEvent(event, target) {
    const page = await fromUuid(target.closest("[data-uuid]").dataset.uuid);
    page?.parent.sheet.render({ force: true, pageId: page.id });
  }

  static async #onDeleteEvent(event, target) {
    deleteEvent(await fromUuid(target.closest("[data-uuid]").dataset.uuid));
  }

  static #onChangeWeather() {
    editWeather(this.#selected, getClimate(canvas.scene));
  }
}
