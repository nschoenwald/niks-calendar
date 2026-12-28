import { clamp } from "../utils.js";

/** Context for the template date-fields.hbs. */
export function dateFields(calendar, name, { year, month, day }) {
  return {
    name, year, day,
    month: String(clamp(month, 1, calendar.months.values.length)),
    months: Object.fromEntries(calendar.months.values.map((m, i) => [i + 1, _loc(m.name)])),
    era: calendar.era ? _loc(calendar.era) : ""
  };
}

/** Read the fields again. */
export const readDate = ({ year, month, day }) => ({ year: Number(year), month: Number(month), day: Number(day) });
