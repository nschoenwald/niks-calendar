import { MODULE_ID } from "../constants.js";
import { copyCalendar, saveCalendar } from "../calendar/registry.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Everything in a calendar that has a name. */
const GROUPS = {
  months: { label: "NCAL.Names.Months", get: calendar => calendar.months.values },
  days: { label: "NCAL.Names.Weekdays", get: calendar => calendar.days.values },
  festivals: { label: "NCAL.Names.Festivals", get: calendar => calendar.festivals },
  moons: { label: "NCAL.Month.Moons", get: calendar => calendar.moons, hasColor: true },
  seasons: { label: "NCAL.Names.Seasons", get: calendar => calendar.seasons?.values ?? [] }
};

/**
 * Put new names into the data of a calendar. Empty names change nothing.
 * @param {object} calendar     Changed in place
 * @param {object} names        `{name, era, months: {0: {name}}, moons: {0: {name, color}}, …}`
 */
export function renameCalendar(calendar, names) {
  calendar.name = names.name?.trim() || calendar.name;
  calendar.era = names.era?.trim() ?? calendar.era;
  for ( const [id, { get }] of Object.entries(GROUPS) ) {
    for ( const [index, entry] of get(calendar).entries() ) {
      const { name, color } = names[id]?.[index] ?? {};
      if ( color ) entry.color = color;
      if ( !name?.trim() || (name.trim() === entry.name) ) continue;
      entry.name = name.trim();
      // The short form belongs to the old name.
      if ( entry.abbreviation ) entry.abbreviation = "";
      // Whoever names the days of the week wants to see them.
      if ( id === "days" ) calendar.numberedWeekdays = false;
    }
  }
  return calendar;
}

/** Window to rename an own calendar, or a copy of any other. */
export default class CalendarNames extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "niks-calendar-names",
    tag: "form",
    classes: ["niks-calendar", "ncal-names"],
    window: { icon: "fa-solid fa-pen", contentClasses: ["standard-form"], resizable: true },
    position: { width: 520, height: 640 },
    form: { handler: CalendarNames.#onSubmit, closeOnSubmit: true }
  };

  static PARTS = {
    form: { template: `modules/${MODULE_ID}/templates/names.hbs`, scrollable: [""] },
    footer: { template: "templates/generic/form-footer.hbs" }
  };

  #calendar;

  /**
   * @param {object} options
   * @param {string} options.calendarId
   * @param {boolean} [options.copy]                  Make a new calendar
   * @param {(id: string) => void} [options.onSave]
   */
  constructor(options) {
    super(options);
    this.#calendar = copyCalendar(options.calendarId);
    if ( options.copy ) this.#calendar.name = _loc("NCAL.Names.CopyName", { name: this.#calendar.name });
  }

  get title() {
    return _loc(this.options.copy ? "NCAL.Names.TitleCopy" : "NCAL.Names.Title");
  }

  async _prepareContext() {
    const calendar = this.#calendar;
    return {
      name: calendar.name,
      era: calendar.era,
      groups: Object.entries(GROUPS).map(([id, { label, get, hasColor }]) => ({
        id, label, entries: get(calendar).map(({ name, color }) => ({ name, color: hasColor ? String(color) : null }))
      })).filter(group => group.entries.length),
      buttons: [{ type: "submit", icon: "fa-solid fa-floppy-disk", label: "NCAL.Setup.Save" }]
    };
  }

  static async #onSubmit(event, form, formData) {
    const { calendarId, copy, onSave } = this.options;
    const calendar = renameCalendar(foundry.utils.deepClone(this.#calendar), foundry.utils.expandObject(formData.object));
    onSave?.(await saveCalendar(calendar, copy ? undefined : calendarId));
  }
}
