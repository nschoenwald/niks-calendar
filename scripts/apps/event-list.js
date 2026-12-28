import { MODULE_ID } from "../constants.js";
import { dayNumber, dayStart, formatDate, formatTime } from "../calendar/dates.js";
import { findOccurrence, matches, plainText, simplify } from "../events/search.js";
import { getAllEvents } from "../events/store.js";
import EventConfig, { deleteEvent } from "./event-config.js";
import MonthView from "./month-view.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const APP_ID = "niks-calendar-events";

/** All events the user may see, with a search. */
export default class EventList extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: APP_ID,
    classes: ["niks-calendar", "ncal-events"],
    window: { title: "NCAL.List.Title", icon: "fa-solid fa-list", resizable: true },
    position: { width: 460, height: 560 },
    actions: {
      showDay: EventList.#onShowDay,
      newEvent: EventList.#onNewEvent,
      openEvent: EventList.#onOpenEvent,
      editEvent: EventList.#onEditEvent,
      deleteEvent: EventList.#onDeleteEvent
    }
  };

  // Two parts, so that the search field stays as it is while the list changes
  static PARTS = {
    search: { template: `modules/${MODULE_ID}/templates/event-search.hbs` },
    list: { template: `modules/${MODULE_ID}/templates/event-list.hbs`, scrollable: [""] }
  };

  #query = "";

  /** Simplified name and description of each event, by UUID. */
  #texts = new Map();

  /** The day it was when this was rendered. */
  #today = null;

  static get #open() {
    const app = foundry.applications.instances.get(APP_ID);
    return app?.rendered ? app : null;
  }

  /** Open the window, or bring it to the front. */
  static async open() {
    const app = this.#open ?? new this();
    await app.render({ force: true });
    if ( app.minimized ) await app.maximize();
    app.bringToFront();
    app.element.querySelector('[type="search"]').focus();
    return app;
  }

  /** Events or the calendar changed. */
  static update() {
    this.#open?.render({ parts: ["list"] });
  }

  /** Time went on. Only a new day matters. */
  static onTimeChange() {
    const app = this.#open;
    if ( app && (app.#today !== dayNumber(game.time.calendar, game.time.worldTime)) ) this.update();
  }

  async _prepareContext() {
    const { calendar, worldTime } = game.time;
    this.#today = dayNumber(calendar, worldTime);
    this.#texts.clear();
    const events = getAllEvents().map(({ uuid, name, data, page, hidden }) => {
      const { day, isPast } = findOccurrence(calendar, data, this.#today);
      this.#texts.set(uuid, simplify(`${name} ${plainText(page.text?.content ?? "")}`));
      const { hour, minute } = data.start;
      const { unit, every } = data.repeat;
      const details = [formatDate(calendar, dayStart(calendar, day))];
      if ( hour !== null ) details.push(formatTime(calendar, { hour, minute }));
      if ( unit !== "none" ) details.push(_loc(`NCAL.${every > 1 ? "List.Every" : "Event.Unit"}.${unit}`, { n: every }));
      if ( hidden ) details.push(_loc("NCAL.Event.VisibleGM"));
      const time = dayStart(calendar, day) + calendar.componentsToTime({ hour: hour ?? 0, minute });
      return { uuid, name, day, isPast, time, hidden, icon: data.icon, color: String(data.color), details: details.join(" · ") };
    });
    const order = (a, b) => (a.time - b.time) || a.name.localeCompare(b.name, game.i18n.lang);
    const past = events.filter(event => event.isPast).sort((a, b) => order(b, a));
    return {
      isGM: game.user.isGM,
      query: this.#query,
      isEmpty: !events.length,
      groups: [
        { label: "NCAL.List.Upcoming", events: events.filter(event => !event.isPast).sort(order) },
        { label: "NCAL.List.Past", events: past }
      ].filter(group => group.events.length)
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    if ( options.parts.includes("search") ) {
      this.element.querySelector('[type="search"]').addEventListener("input", event => {
        this.#query = event.target.value;
        this.#filter();
      });
    }
    this.#filter();
  }

  /** Only show the events that fit the search. */
  #filter() {
    const query = this.#query.trim();
    let found = false;
    for ( const group of this.element.querySelectorAll(".ncal-event-group") ) {
      let inGroup = false;
      for ( const row of group.querySelectorAll("[data-uuid]") ) {
        const isMatch = !query || matches(this.#texts.get(row.dataset.uuid), query);
        row.hidden = !isMatch;
        inGroup ||= isMatch;
      }
      group.hidden = !inGroup;
      found ||= inGroup;
    }
    this.element.querySelector(".ncal-not-found").hidden = found || !query || !this.#texts.size;
  }

  /* -------------------------------------------- */

  static #getPage(target) {
    return fromUuid(target.closest("[data-uuid]").dataset.uuid);
  }

  static #onShowDay(event, target) {
    MonthView.open(Number(target.closest("[data-day]").dataset.day));
  }

  static #onNewEvent() {
    EventConfig.open({ day: dayNumber(game.time.calendar, game.time.worldTime) });
  }

  static async #onOpenEvent(event, target) {
    const page = await EventList.#getPage(target);
    page?.parent.sheet.render({ force: true, pageId: page.id });
  }

  static async #onEditEvent(event, target) {
    EventConfig.open({ page: await EventList.#getPage(target) });
  }

  static async #onDeleteEvent(event, target) {
    deleteEvent(await EventList.#getPage(target));
  }
}
