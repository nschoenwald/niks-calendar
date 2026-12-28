import { MODULE_ID, SETTINGS, getSetting, setSetting } from "../constants.js";
import { dateToTime, formatDateTime, timeToDate } from "../calendar/dates.js";
import { deleteCalendar, exportCalendar, getCalendar, importCalendar, listCalendars } from "../calendar/registry.js";
import { isValidDate } from "../events/repeat.js";
import { changeTime } from "../time/change.js";
import { CLIMATES, NO_CLIMATE } from "../weather/climates.js";
import CalendarNames from "./calendar-names.js";
import { dateFields, readDate } from "./date-fields.js";

const { ApplicationV2, DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Calendar, current date and climate of the world. Opens by itself the first time. */
export default class SetupApp extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "niks-calendar-setup",
    tag: "form",
    classes: ["niks-calendar", "ncal-setup"],
    window: { title: "NCAL.Setup.Title", icon: "fa-solid fa-calendar-days", contentClasses: ["standard-form"] },
    position: { width: 520 },
    form: { handler: SetupApp.#onSubmit, closeOnSubmit: true },
    actions: {
      importCalendar: SetupApp.#onImport,
      exportCalendar: SetupApp.#onExport,
      deleteCalendar: SetupApp.#onDelete,
      copyCalendar: SetupApp.#onCopy,
      renameCalendar: SetupApp.#onRename
    }
  };

  static PARTS = {
    form: {
      template: `modules/${MODULE_ID}/templates/setup.hbs`,
      templates: [`modules/${MODULE_ID}/templates/date-fields.hbs`]
    },
    footer: { template: "templates/generic/form-footer.hbs" }
  };

  /** The calendar chosen in the window. */
  #id = null;

  /** The climate chosen in the window, kept while choosing another calendar. */
  #climate = null;

  get #calendar() {
    return getCalendar(this.#id);
  }

  async _prepareContext() {
    const calendars = listCalendars();
    this.#id ??= getSetting(SETTINGS.calendar);
    if ( !calendars.some(c => c.id === this.#id) ) this.#id = calendars[0].id;
    this.#climate ??= getSetting(SETTINGS.climate);
    const calendar = this.#calendar;
    const date = timeToDate(calendar, game.time.worldTime);
    return {
      calendars: calendars.map(({ id, label, group }) => ({ value: id, label, group: _loc(group) })),
      calendar: this.#id,
      isOwn: this.#id in getSetting(SETTINGS.customCalendars),
      date: dateFields(calendar, "date", date),
      time: date,
      maxHour: calendar.days.hoursPerDay - 1,
      maxMinute: calendar.days.minutesPerHour - 1,
      climates: Object.fromEntries([NO_CLIMATE, ...Object.keys(CLIMATES)].map(id => [id, `NCAL.Climate.${id}`])),
      climate: this.#climate,
      buttons: [{ type: "submit", icon: "fa-solid fa-floppy-disk", label: "NCAL.Setup.Save" }]
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    const { elements } = this.element;
    elements.calendar.addEventListener("change", () => this.#select(elements.calendar.value));
    elements.climate.addEventListener("change", () => this.#climate = elements.climate.value);
    this.element.oninput = () => this.#updatePreview();
    this.#updatePreview();
  }

  #select(id) {
    this.#id = id;
    return this.render();
  }

  /** @returns {number|null}  The world time for the date in the form */
  #readTime() {
    const { date, time } = foundry.utils.expandObject(new foundry.applications.ux.FormDataExtended(this.element).object);
    const result = { ...readDate(date), hour: Number(time.hour), minute: Number(time.minute) };
    const calendar = this.#calendar;
    if ( !Object.values(result).every(Number.isInteger) || (result.day < 1) || !isValidDate(calendar, result) ) return null;
    return dateToTime(calendar, result);
  }

  #updatePreview() {
    const time = this.#readTime();
    this.element.querySelector(".ncal-preview").textContent = time === null ? _loc("NCAL.Errors.InvalidDate")
      : formatDateTime(this.#calendar, time);
  }

  static async #onSubmit() {
    const time = this.#readTime();
    if ( time === null ) throw new Error(_loc("NCAL.Errors.InvalidDate"));
    // The seconds aren't in the form. Without a change, the time stays exactly the same.
    const { secondsPerMinute } = this.#calendar.days;
    const isSame = (game.time.worldTime >= time) && (game.time.worldTime < (time + secondsPerMinute));
    if ( this.#climate !== getSetting(SETTINGS.climate) ) await setSetting(SETTINGS.climate, this.#climate);
    if ( this.#id !== getSetting(SETTINGS.calendar) ) await setSetting(SETTINGS.calendar, this.#id);
    if ( !isSame ) await changeTime(time, { correct: true });
    await setSetting(SETTINGS.setupDone, true);
  }

  /** Closing the window also counts: the calendar of the system stays. */
  async _preClose(options) {
    await super._preClose(options);
    if ( !getSetting(SETTINGS.setupDone) ) await setSetting(SETTINGS.setupDone, true);
  }

  static async #onImport() {
    const content = document.createElement("div");
    const input = Object.assign(document.createElement("input"), { type: "file", name: "file", accept: ".json" });
    content.append(foundry.applications.fields.createFormGroup({
      label: _loc("NCAL.Setup.File"), hint: _loc("NCAL.Setup.ImportHint"), input
    }));
    const file = await DialogV2.prompt({
      window: { title: "NCAL.Setup.Import", icon: "fa-solid fa-file-import" }, content,
      ok: { label: "NCAL.Setup.Import", callback: (_event, { form }) => form.elements.file.files[0] }
    });
    if ( !file ) return;
    try {
      const id = await importCalendar(await foundry.utils.readTextFromFile(file));
      const { name } = getSetting(SETTINGS.customCalendars)[id];
      ui.notifications.info("NCAL.Setup.Imported", { format: { name } });
      await this.#select(id);
    } catch (error) {
      ui.notifications.error(error.message);
    }
  }

  static #onExport() {
    const name = _loc(this.#calendar.name);
    foundry.utils.saveDataToFile(exportCalendar(this.#id), "application/json", `calendar-${name.slugify({ strict: true })}.json`);
  }

  /** Rename the chosen calendar, or a copy of it. */
  #editNames(copy) {
    new CalendarNames({
      calendarId: this.#id, copy,
      onSave: id => {
        if ( this.rendered ) this.#select(id);
      }
    }).render({ force: true });
  }

  static #onCopy() {
    this.#editNames(true);
  }

  static #onRename() {
    this.#editNames(false);
  }

  static async #onDelete() {
    if ( this.#id === getSetting(SETTINGS.calendar) ) return void ui.notifications.warn("NCAL.Setup.InUse", { localize: true });
    const { name } = getSetting(SETTINGS.customCalendars)[this.#id];
    const confirmed = await DialogV2.confirm({
      window: { title: "NCAL.Setup.Delete", icon: "fa-solid fa-trash" },
      content: `<p>${foundry.utils.escapeHTML(_loc("NCAL.Setup.DeleteConfirm", { name }))}</p>`
    });
    if ( !confirmed ) return;
    await deleteCalendar(this.#id);
    await this.#select(getSetting(SETTINGS.calendar));
  }
}
