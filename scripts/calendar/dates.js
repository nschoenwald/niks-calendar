/**
 * Pure date helpers for a calendar. A "day number" counts the days since the start of year zero and is negative before
 * it. That is world time 0, unless the calendar has an `epoch`.
 * Months and days that people see or that are stored count from 1, the ones in Foundry's components from 0.
 */
import { clamp, mod, pad } from "../utils.js";

export function secondsPerDay({ days }) {
  return days.hoursPerDay * days.minutesPerHour * days.secondsPerMinute;
}

export const secondsPerHour = ({ days }) => days.minutesPerHour * days.secondsPerMinute;

/** Seconds since the start of year zero. */
const sinceYearZero = (calendar, time) => time + (calendar.epoch ?? 0);

export const dayNumber = (calendar, time) => Math.floor(sinceYearZero(calendar, time) / secondsPerDay(calendar));

export const dayStart = (calendar, day) => (day * secondsPerDay(calendar)) - (calendar.epoch ?? 0);

/** Seconds since midnight. */
export const secondOfDay = (calendar, time) => mod(sinceYearZero(calendar, time), secondsPerDay(calendar));

/** Seconds since midnight as decimal hours. */
export const hourOfDay = (calendar, time) => secondOfDay(calendar, time) / secondsPerHour(calendar);

export const isFestivalMonth = (calendar, month) => !!calendar.festivalMonths?.includes(month + 1);

export function monthLength(calendar, month, leapYear) {
  const { days, leapDays } = calendar.months.values[month];
  return leapYear ? (leapDays ?? days) : days;
}

/** The named single day in the given components, if there is one. */
export function findFestival(calendar, { month, dayOfMonth }) {
  return calendar.festivals?.find(f => (f.month === (month + 1)) && (f.day === (dayOfMonth + 1))) ?? null;
}

/** Whether a day has no weekday. Doesn't happen in calendars whose week simply runs on. */
export function isOutsideWeek(calendar, components) {
  return (calendar.week !== "continuous")
    && (isFestivalMonth(calendar, components.month) || !!findFestival(calendar, components));
}

/** How many days with a weekday there are before a day, counted from the start of year zero. Negative before it. */
export function countWeekdays(calendar, { year, month, dayOfMonth, leapYear }) {
  const inMonth = (m, isLeap, end = monthLength(calendar, m, isLeap)) => isFestivalMonth(calendar, m) ? 0
    : end - (calendar.festivals ?? []).filter(f => (f.month === (m + 1)) && (f.day <= end)).length;
  let [normal, leap, count] = [0, 0, inMonth(month, leapYear, dayOfMonth)];
  for ( let m = 0; m < calendar.months.values.length; m++ ) {
    normal += inMonth(m, false);
    leap += inMonth(m, true);
    if ( m < month ) count += inMonth(m, leapYear);
  }
  return count + (year * normal) + ((leap === normal) ? 0 : calendar.countLeapYears(year) * (leap - normal));
}

/** Part of the year since the winter solstice, 0 to 1. */
export function solarDay(calendar, time) {
  const { day } = typeof time === "number" ? calendar.timeToComponents(time) : time;
  const { daysPerYear } = calendar.days;
  const solstice = calendar.daylight?.winterSolstice ?? Math.round(daysPerYear * .97);
  return mod(day + 1 - solstice, daysPerYear) / daysPerYear;
}

/* -------------------------------------------- */

/**
 * The world time of a date. A day that doesn't exist becomes the last one of the month.
 * @param {CalendarData} calendar
 * @param {{year: number, month?: number, day?: number, hour?: number, minute?: number, second?: number}} date
 *   The visible year; month and day from 1
 */
export function dateToTime(calendar, { year, month = 1, day = 1, hour = 0, minute = 0, second = 0 }) {
  const relativeYear = year - calendar.years.yearZero;
  const leapYear = calendar.isLeapYear(relativeYear);
  const index = clamp(month - 1, 0, calendar.months.values.length - 1);
  let dayOfYear = clamp(day, 1, Math.max(1, monthLength(calendar, index, leapYear))) - 1;
  for ( let i = 0; i < index; i++ ) dayOfYear += monthLength(calendar, i, leapYear);
  return calendar.componentsToTime({ year: relativeYear, day: dayOfYear, hour: hour ?? 0, minute: minute ?? 0, second })
    - (calendar.epoch ?? 0);
}

/** The opposite of {@link dateToTime}. */
export function timeToDate(calendar, time) {
  const c = calendar.timeToComponents(time);
  return {
    year: c.year + calendar.years.yearZero, month: c.month + 1, day: c.dayOfMonth + 1,
    hour: c.hour, minute: c.minute, second: c.second
  };
}

export const dateToDay = (calendar, { year, month, day }) => dayNumber(calendar, dateToTime(calendar, { year, month, day }));

/** Year and month a number of months later. Festival months are skipped, unless the start is one itself. */
export function addMonths(calendar, { year, month }, amount) {
  const count = calendar.months.values.length;
  const all = Array.from({ length: count }, (_, i) => i + 1);
  const regular = all.filter(m => !isFestivalMonth(calendar, m - 1));
  const list = regular.length ? regular : all;
  let index = list.indexOf(month);
  if ( index < 0 ) {
    // From a festival, the first step leads to the neighbouring month.
    const next = list.findIndex(m => m > month);
    index = next < 0 ? list.length : next;
    if ( amount > 0 ) index--;
  }
  index += amount;
  return { year: year + Math.floor(index / list.length), month: list[mod(index, list.length)] };
}

/* -------------------------------------------- */
/*  Formatting                                  */
/* -------------------------------------------- */

const localize = text => (text ? _loc(text) : "");

/** Everything needed to show a date, already in the user's language. */
export function describeDate(calendar, time) {
  const c = typeof time === "number" ? calendar.timeToComponents(time) : time;
  const month = calendar.months.values[c.month];
  const festival = findFestival(calendar, c);
  const year = c.year + calendar.years.yearZero;
  const season = calendar.seasons?.values[c.season];
  return {
    weekday: calendar.numberedWeekdays || isOutsideWeek(calendar, c) ? "" : localize(calendar.days.values[c.dayOfWeek]?.name),
    month: localize(month.name),
    day: c.dayOfMonth + 1,
    year: calendar.era ? `${year} ${localize(calendar.era)}` : String(year),
    /** A day with its own name, or a festival that is just one day long. */
    festival: festival ? localize(festival.name)
      : (isFestivalMonth(calendar, c.month) && (monthLength(calendar, c.month, c.leapYear) === 1)) ? localize(month.name) : "",
    season: localize(season?.name)
  };
}

/**
 * @param {CalendarData} calendar
 * @param {number|TimeComponents} time
 * @param {object} [options]
 * @param {boolean} [options.weekday]
 * @param {boolean} [options.year]
 */
export function formatDate(calendar, time, { weekday = true, year = true } = {}) {
  const date = describeDate(calendar, time);
  let text = date.festival || _loc("NCAL.Format.DayMonth", { day: date.day, month: date.month });
  if ( year ) text = _loc("NCAL.Format.DateYear", { date: text, year: date.year });
  if ( weekday && date.weekday ) text = _loc("NCAL.Format.WeekdayDate", { weekday: date.weekday, date: text });
  return text;
}

export function formatTime(calendar, time) {
  const { hour, minute } = typeof time === "number" ? calendar.timeToComponents(time) : time;
  return `${pad(hour)}:${pad(minute)}`;
}

/** Decimal hours, for example a sunrise, as "7:05". */
export function formatHours(calendar, hours) {
  const { hoursPerDay, minutesPerHour } = calendar.days;
  const minutes = Math.round(hours * minutesPerHour);
  return `${pad(mod(Math.floor(minutes / minutesPerHour), hoursPerDay))}:${pad(minutes % minutesPerHour)}`;
}

export const formatDateTime = (calendar, time) => _loc("NCAL.Format.DateTime", {
  date: formatDate(calendar, time), time: formatTime(calendar, time)
});

/** Which part of the day it is, for players who don't see the exact time. */
export function partOfDay(calendar, time) {
  const hour = hourOfDay(calendar, time);
  const { hoursPerDay } = calendar.days;
  const sunrise = calendar.sunrise(time);
  const sunset = calendar.sunset(time);
  const step = hoursPerDay / 24;
  if ( Math.abs(hour - sunrise) <= (.75 * step) ) return "Dawn";
  if ( Math.abs(hour - sunset) <= (.75 * step) ) return "Dusk";
  if ( (hour < sunrise) || (hour > sunset) ) {
    if ( (hour < step) || (hour >= (hoursPerDay - step)) ) return "Midnight";
    return hour > sunset ? "Evening" : "Night";
  }
  const noon = hoursPerDay / 2;
  if ( Math.abs(hour - noon) <= step ) return "Noon";
  if ( hour < noon ) return "Morning";
  return hour < ((noon + sunset) / 2) ? "Afternoon" : "LateAfternoon";
}
