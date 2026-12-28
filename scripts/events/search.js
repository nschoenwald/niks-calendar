/** The list of all events: when each of them happens next, and finding them by text. No DOM, so it can be tested. */
import { dateToDay } from "../calendar/dates.js";
import { getOccurrences } from "./repeat.js";

/** Text for comparing: no upper case, no accents. */
export const simplify = text => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Readable text of an event's description. */
export const plainText = html => html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");

/** Whether all words of a query are in a simplified text. */
export const matches = (text, query) => simplify(query).split(/\s+/).every(word => text.includes(word));

/** The most days from one time to the next. */
function getPeriod(calendar, { unit, every, moon }) {
  switch ( unit ) {
    case "day": return every;
    case "week": return every * calendar.days.values.length;
    case "month": return every * Math.max(...calendar.months.values.map(m => m.leapDays ?? m.days));
    case "year": return every * calendar.days.daysPerLeapYear;
    case "moon": return Math.ceil(every * (calendar.moons[moon]?.cycle ?? 0));
    default: return 0;
  }
}

/**
 * When an event happens next, or happened last if it is over. An event of several days counts until its last one.
 * @param {CalendarData} calendar
 * @param {EventData} data
 * @param {number} today        Day number
 * @returns {{day: number, isPast: boolean}}  The day it starts on
 */
export function findOccurrence(calendar, data, today) {
  const first = dateToDay(calendar, data.start);
  const from = Math.max(first, today - data.days + 1);
  if ( data.repeat.unit === "none" ) return { day: first, isPast: from > first };
  const period = getPeriod(calendar, data.repeat);
  // Weeks and months between festivals can be longer, and a short last week of a month may not have the weekday.
  const { daysPerYear } = calendar.days;
  for ( const length of [period + 40, (3 * period) + daysPerYear] ) {
    const [day] = getOccurrences(calendar, data, from, from + length);
    if ( day !== undefined ) return { day, isPast: false };
  }
  const end = data.repeat.until ? dateToDay(calendar, data.repeat.until) : today;
  const last = getOccurrences(calendar, data, end - (3 * period) - daysPerYear, end).at(-1);
  return { day: last ?? first, isPast: true };
}
