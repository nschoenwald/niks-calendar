import { MODULE_ID } from "../constants.js";
import { dayStart, timeToDate } from "../calendar/dates.js";
import EventData, { DEFAULT_COLOR, DEFAULT_ICON, REMINDERS, REPEAT_UNITS } from "../events/event-data.js";
import { isValidDate } from "../events/repeat.js";
import { getAllEvents, saveEvent } from "../events/store.js";
import { dateFields, readDate } from "./date-fields.js";

const { ApplicationV2, DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;

const ICONS = {
  calendar: DEFAULT_ICON,
  star: "fa-solid fa-star",
  festival: "fa-solid fa-champagne-glasses",
  battle: "fa-solid fa-swords",
  crown: "fa-solid fa-crown",
  religion: "fa-solid fa-place-of-worship",
  birthday: "fa-solid fa-cake-candles",
  death: "fa-solid fa-skull",
  travel: "fa-solid fa-route",
  trade: "fa-solid fa-coins",
  quest: "fa-solid fa-scroll",
  magic: "fa-solid fa-wand-sparkles"
};

/** Window to create or change an event. */
export default class EventConfig extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "niks-calendar-event-{id}",
    tag: "form",
    classes: ["niks-calendar", "ncal-event-config"],
    window: { icon: "fa-solid fa-calendar-plus", contentClasses: ["standard-form"], resizable: true },
    position: { width: 540, height: "auto" },
    form: { handler: EventConfig.#onSubmit, closeOnSubmit: true }
  };

  static PARTS = {
    form: {
      template: `modules/${MODULE_ID}/templates/event.hbs`,
      templates: [`modules/${MODULE_ID}/templates/date-fields.hbs`],
      scrollable: [""]
    },
    footer: { template: "templates/generic/form-footer.hbs" }
  };

  /**
   * @param {object} options
   * @param {number} [options.day]             Day number of a new event
   * @param {JournalEntryPage} [options.page]  The event to change
   */
  static open({ day, page }) {
    const id = page?.id ?? "new";
    return new this({ uniqueId: id, day, page }).render({ force: true });
  }

  get title() {
    return _loc(this.options.page ? "NCAL.Event.Title" : "NCAL.Event.TitleNew");
  }

  async _prepareContext() {
    const { calendar } = game.time;
    const { page, day } = this.options;
    const event = page ? getAllEvents().find(e => e.uuid === page.uuid) : null;
    const start = timeToDate(calendar, dayStart(calendar, day ?? 0));
    const data = event?.data ?? new EventData({ start: { year: start.year, month: start.month, day: start.day } });
    const editor = foundry.applications.elements.HTMLProseMirrorElement.create({
      name: "text", value: page?.text.content ?? "", height: 160, toggled: false, compact: true
    });
    return {
      name: page?.name ?? "",
      data,
      color: String(data.color ?? DEFAULT_COLOR),
      date: dateFields(calendar, "start", data.start),
      until: dateFields(calendar, "until", data.repeat.until ?? data.start),
      hasUntil: !!data.repeat.until,
      isAllDay: data.start.hour === null,
      hour: data.start.hour ?? 12,
      maxHour: calendar.days.hoursPerDay - 1,
      maxMinute: calendar.days.minutesPerHour - 1,
      units: Object.fromEntries(REPEAT_UNITS.filter(unit => (unit !== "moon") || calendar.moons.length)
        .map(unit => [unit, `NCAL.Event.Unit.${unit}`])),
      moons: Object.fromEntries(calendar.moons.map((moon, i) => [i, _loc(moon.name)])),
      moon: String(data.repeat.moon),
      icons: Object.entries(ICONS).map(([id, icon]) => ({ icon, label: `NCAL.Event.Icons.${id}`, selected: icon === data.icon })),
      // An icon from the API that isn't in the list
      otherIcon: Object.values(ICONS).includes(data.icon) ? null : data.icon,
      reminders: Object.fromEntries(REMINDERS.map(id => [id, `NCAL.Event.Remind${id.capitalize()}`])),
      visibilities: { gm: "NCAL.Event.VisibleGM", players: "NCAL.Event.VisiblePlayers" },
      visibility: event && !event.hidden ? "players" : "gm",
      textEditor: editor.outerHTML,
      buttons: [{ type: "submit", icon: "fa-solid fa-floppy-disk", label: "NCAL.Event.Save" }]
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    this.element.addEventListener("change", () => this.#updateVisibility());
    this.#updateVisibility();
    if ( !this.options.page ) this.element.elements.name.focus();
  }

  /** Only show the fields that matter for the choices made. */
  #updateVisibility() {
    const { elements } = this.element;
    const unit = elements["repeat.unit"].value;
    const show = (name, visible) => this.element.querySelector(`[data-group="${name}"]`)?.toggleAttribute("hidden", !visible);
    show("time", !elements.allDay.checked);
    show("every", unit !== "none");
    show("moon", unit === "moon");
    show("ends", unit !== "none");
    show("until", (unit !== "none") && elements.hasUntil.checked);
  }

  static async #onSubmit(event, form, formData) {
    const { calendar } = game.time;
    const data = foundry.utils.expandObject(formData.object);
    const start = readDate(data.start);
    const until = data.hasUntil && (data.repeat.unit !== "none") ? readDate(data.until) : null;
    if ( ![start, until].every(date => !date || isValidDate(calendar, date)) ) throw new Error(_loc("NCAL.Errors.InvalidDate"));
    const time = data.allDay ? { hour: null, minute: 0 } : { hour: Number(data.hour), minute: Number(data.minute) };
    await saveEvent({
      name: data.name,
      text: data.text,
      hidden: data.visibility === "gm",
      event: {
        start: { ...start, ...time },
        days: Number(data.days) || 1,
        repeat: { unit: data.repeat.unit, every: Number(data.repeat.every) || 1, moon: Number(data.repeat.moon) || 0, until },
        color: data.color, icon: data.icon || DEFAULT_ICON, remind: data.remind
      }
    }, this.options.page);
  }
}

/** Ask, then delete an event with its journal page. */
export async function deleteEvent(page) {
  if ( !page ) return;
  const confirmed = await DialogV2.confirm({
    window: { title: "NCAL.Event.Delete", icon: "fa-solid fa-trash" },
    content: `<p>${foundry.utils.escapeHTML(_loc("NCAL.Event.DeleteConfirm", { name: page.name }))}</p>`
  });
  if ( confirmed ) await page.delete();
}
