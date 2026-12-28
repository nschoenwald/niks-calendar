/** When a repeating event happens. Pure functions that work with day numbers. */
import { countWeekdays, dateToDay, dayStart, findFestival, isFestivalMonth, isOutsideWeek, monthLength, timeToDate } from "../calendar/dates.js";
import { fullMoons } from "../calendar/moons.js";
import { mod } from "../utils.js";

const components = (calendar, day) => calendar.timeToComponents(dayStart(calendar, day));

/** Counts weeks in calendars whose week doesn't simply run on. */
function weekIndex(calendar, date) {
  const length = calendar.days.values.length;
  if ( calendar.week === "skip" ) return Math.floor((calendar.years.firstWeekday + countWeekdays(calendar, date)) / length);
  const { year, month, dayOfMonth } = date;
  const weeks = m => {
    if ( isFestivalMonth(calendar, m) ) return 0;
    const festivals = (calendar.festivals ?? []).filter(f => f.month === (m + 1)).length;
    // Leap days are festivals in these calendars, so the longer month minus all its festivals is a normal month.
    return Math.ceil((monthLength(calendar, m, true) - festivals) / length);
  };
  let [perYear, before] = [0, 0];
  for ( let m = 0; m < calendar.months.values.length; m++ ) {
    perYear += weeks(m);
    if ( m < month ) before += weeks(m);
  }
  return (year * perYear) + before + Math.floor(dayOfMonth / length);
}

/** Months in the order an event repeats in: without festivals, unless it starts in one. */
function monthSequence(calendar, month) {
  const all = Array.from(calendar.months.values.keys());
  return isFestivalMonth(calendar, month - 1) ? all : all.filter(m => !isFestivalMonth(calendar, m));
}

/**
 * The days an event starts on within a range (both ends included).
 * @param {CalendarData} calendar
 * @param {EventData} event
 * @param {number} from
 * @param {number} to
 * @returns {number[]}
 */
export function getOccurrences(calendar, event, from, to) {
  const { start, repeat } = event;
  const first = dateToDay(calendar, start);
  if ( repeat.unit !== "none" ) {
    if ( repeat.until ) to = Math.min(to, dateToDay(calendar, repeat.until));
    from = Math.max(from, first);
  }
  if ( from > to ) return [];
  const inRange = day => (day >= from) && (day <= to);
  const { every } = repeat;

  const everyDays = length => {
    const days = [];
    for ( let day = from + mod(first - from, length); day <= to; day += length ) days.push(day);
    return days;
  };

  switch ( repeat.unit ) {
    case "day": return everyDays(every);

    case "week": {
      if ( calendar.week === "continuous" ) return everyDays(every * calendar.days.values.length);
      const origin = components(calendar, first);
      // A festival has no weekday to repeat on.
      if ( isOutsideWeek(calendar, origin) ) return inRange(first) ? [first] : [];
      const firstWeek = weekIndex(calendar, origin);
      const days = [];
      for ( let day = from; day <= to; day++ ) {
        const c = components(calendar, day);
        if ( (c.dayOfWeek !== origin.dayOfWeek) || isOutsideWeek(calendar, c) ) continue;
        if ( mod(weekIndex(calendar, c) - firstWeek, every) === 0 ) days.push(day);
      }
      return days;
    }

    case "month": {
      const sequence = monthSequence(calendar, start.month);
      const position = ({ year, month }) => {
        // For a festival in between: the month before it
        const index = sequence.findLastIndex(m => m <= (month - 1));
        return (year * sequence.length) + index;
      };
      const origin = position(start);
      const last = position(timeToDate(calendar, dayStart(calendar, to)));
      let index = position(timeToDate(calendar, dayStart(calendar, from)));
      index += mod(origin - index, every);
      const days = [];
      for ( ; index <= last; index += every ) {
        const date = { year: Math.floor(index / sequence.length), month: sequence[mod(index, sequence.length)] + 1 };
        const day = dateToDay(calendar, { ...date, day: start.day });
        if ( inRange(day) ) days.push(day);
      }
      return days;
    }

    case "year": {
      const last = timeToDate(calendar, dayStart(calendar, to)).year;
      let { year } = timeToDate(calendar, dayStart(calendar, from));
      const days = [];
      for ( year += mod(start.year - year, every); year <= last; year += every ) {
        const day = dateToDay(calendar, { ...start, year });
        if ( inRange(day) ) days.push(day);
      }
      return days;
    }

    case "moon": {
      const moon = calendar.moons?.[repeat.moon];
      if ( !moon ) return inRange(first) ? [first] : [];
      if ( every === 1 ) return fullMoons(calendar, moon, from, to);
      const before = fullMoons(calendar, moon, first, from - 1).length;
      return fullMoons(calendar, moon, from, to).filter((_, i) => ((before + i) % every) === 0);
    }

    default: return inRange(first) ? [first] : [];
  }
}

/** Whether the date of an event exists. An event on day 31 of a shorter month would silently move. */
export function isValidDate(calendar, { year, month, day }) {
  if ( !calendar.months.values[month - 1] ) return false;
  return day <= monthLength(calendar, month - 1, calendar.isLeapYear(year - calendar.years.yearZero));
}

/** Name of the festival on a day, if it has one. */
export const festivalOnDay = (calendar, day) => findFestival(calendar, components(calendar, day));
