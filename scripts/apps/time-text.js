import { dayNumber, describeDate, formatDateTime, formatTime } from "../calendar/dates.js";

/** "10m", "1h": short enough for a button. */
export const stepLabel = ({ value, unit }) => _loc(`NCAL.UnitShort.${unit}`, { n: value });

/** "10 minutes", for menus and tooltips. */
export const stepName = ({ value, unit }) => new Intl.NumberFormat(game.i18n.lang, {
  style: "unit", unit, unitDisplay: "long"
}).format(value);

/** The result of a step in as few characters as possible: the part that changes. */
export function shortTarget(calendar, time, { unit }) {
  if ( ["minute", "hour"].includes(unit) ) return formatTime(calendar, time);
  const { day, month, year } = describeDate(calendar, time);
  if ( unit === "year" ) return year;
  return unit === "month" ? month : String(day);
}

/** "Today, 10:41" or the full date. */
export function describeTarget(calendar, now, time) {
  if ( dayNumber(calendar, now) === dayNumber(calendar, time) ) {
    return _loc("NCAL.Bar.Today", { time: formatTime(calendar, time) });
  }
  return formatDateTime(calendar, time);
}
