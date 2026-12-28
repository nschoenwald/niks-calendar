const { NumberField, SchemaField, StringField, ColorField } = foundry.data.fields;

export const REPEAT_UNITS = ["none", "day", "week", "month", "year", "moon"];
export const REMINDERS = ["none", "gm", "players"];
export const DEFAULT_ICON = "fa-solid fa-calendar-day";
export const DEFAULT_COLOR = "#c9593f";

const count = (options = {}) => new NumberField({ required: true, nullable: false, integer: true, min: 1, initial: 1, ...options });

/** The date of an event, stored in a flag of its journal page. The year is the visible one, month and day count from 1. */
export default class EventData extends foundry.abstract.DataModel {

  static LOCALIZATION_PREFIXES = ["NCAL.Event"];

  static defineSchema() {
    const date = () => ({
      year: new NumberField({ required: true, nullable: false, integer: true }), month: count(), day: count()
    });
    return {
      version: new NumberField({ required: true, nullable: false, integer: true, initial: 1 }),
      start: new SchemaField({
        ...date(),
        /** Without an hour, the event lasts all day. */
        hour: new NumberField({ required: true, nullable: true, integer: true, min: 0, initial: null }),
        minute: new NumberField({ required: true, nullable: false, integer: true, min: 0, initial: 0 })
      }),
      days: count({ max: 400 }),
      repeat: new SchemaField({
        unit: new StringField({ required: true, choices: REPEAT_UNITS, initial: "none" }),
        every: count({ max: 1000 }),
        /** Position of the moon in the calendar's list, for full moons. */
        moon: new NumberField({ required: true, nullable: false, integer: true, min: 0, initial: 0 }),
        until: new SchemaField(date(), { required: true, nullable: true, initial: null })
      }),
      color: new ColorField({ required: true, nullable: false, initial: DEFAULT_COLOR }),
      icon: new StringField({ required: true, blank: false, initial: DEFAULT_ICON }),
      remind: new StringField({ required: true, choices: REMINDERS, initial: "gm" })
    };
  }
}
