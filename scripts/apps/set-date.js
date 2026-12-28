import { MODULE_ID } from "../constants.js";
import { dateToTime, formatDateTime, timeToDate } from "../calendar/dates.js";
import { isValidDate } from "../events/repeat.js";
import { changeTime } from "../time/change.js";
import { dateFields, readDate } from "./date-fields.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Window to set the full date and time, with the choice whether time passes or the date was only wrong. */
export default class SetDateApp extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "niks-calendar-set-date",
    tag: "form",
    classes: ["niks-calendar", "ncal-set-date"],
    window: { title: "NCAL.SetDate.Title", icon: "fa-solid fa-calendar-check", contentClasses: ["standard-form"] },
    position: { width: 440 },
    form: { handler: SetDateApp.#onSubmit, closeOnSubmit: true }
  };

  static PARTS = {
    form: {
      template: `modules/${MODULE_ID}/templates/set-date.hbs`,
      templates: [`modules/${MODULE_ID}/templates/date-fields.hbs`]
    },
    footer: { template: "templates/generic/form-footer.hbs" }
  };

  /**
   * @param {object} [options]
   * @param {number} [options.time]  Time to start with, by default the current one
   */
  static open({ time } = {}) {
    return new this({ time }).render({ force: true });
  }

  async _prepareContext() {
    const { calendar, worldTime } = game.time;
    const date = timeToDate(calendar, this.options.time ?? worldTime);
    return {
      date: dateFields(calendar, "date", date),
      time: date,
      maxHour: calendar.days.hoursPerDay - 1,
      maxMinute: calendar.days.minutesPerHour - 1,
      buttons: [{ type: "submit", icon: "fa-solid fa-check", label: "NCAL.SetDate.Submit" }]
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    this.element.addEventListener("input", () => this.#updatePreview());
    this.#updatePreview();
  }

  #read(formData = new foundry.applications.ux.FormDataExtended(this.element)) {
    const { date, time, mode } = foundry.utils.expandObject(formData.object);
    const result = { ...readDate(date), hour: Number(time.hour), minute: Number(time.minute) };
    const { calendar } = game.time;
    if ( !Object.values(result).every(Number.isInteger) || (result.day < 1) || !isValidDate(calendar, result) ) return { mode };
    return { time: dateToTime(calendar, result), mode };
  }

  #updatePreview() {
    const { time } = this.#read();
    this.element.querySelector(".ncal-preview").textContent = time === undefined ? _loc("NCAL.Errors.InvalidDate")
      : formatDateTime(game.time.calendar, time);
  }

  static async #onSubmit(event, form, formData) {
    const { time, mode } = this.#read(formData);
    if ( time === undefined ) throw new Error(_loc("NCAL.Errors.InvalidDate"));
    await changeTime(time, { correct: mode === "correct" });
  }
}
