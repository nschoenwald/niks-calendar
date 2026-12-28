/**
 * Where a time step leads. Pure functions: they take and return world time in seconds.
 * `direction` is 1 for forward and -1 for back.
 */
import { MAX_STEPS, STEP_UNITS } from "../constants.js";
import { addMonths, dateToTime, dayNumber, dayStart, isOutsideWeek, secondOfDay, secondsPerDay, secondsPerHour, timeToDate } from "../calendar/dates.js";
import { mod } from "../utils.js";

/** More than anyone needs, and few enough to find the result quickly. */
const MAX_VALUE = 10000;

function secondsPerUnit(calendar, unit) {
  switch ( unit ) {
    case "minute": return calendar.days.secondsPerMinute;
    case "hour": return secondsPerHour(calendar);
    case "day": return secondsPerDay(calendar);
    case "week": return secondsPerDay(calendar) * calendar.days.values.length;
    default: return null;
  }
}

export function isValidStep(step) {
  return STEP_UNITS.includes(step?.unit) && Number.isInteger(step.value) && (step.value >= 1) && (step.value <= MAX_VALUE);
}

/** Usable steps from stored data. */
export const cleanSteps = steps => (Array.isArray(steps) ? steps : []).filter(isValidStep).slice(0, MAX_STEPS);

/* -------------------------------------------- */

/** Move by an amount: 10:31 by 10 minutes is 10:41. */
export function stepBy(calendar, time, { value, unit }, direction = 1) {
  const seconds = secondsPerUnit(calendar, unit);
  if ( seconds ) return time + (value * seconds * direction);
  const date = timeToDate(calendar, time);
  const target = unit === "year" ? { year: date.year + (value * direction), month: date.month }
    : addMonths(calendar, date, value * direction);
  return dateToTime(calendar, { ...date, ...target });
}

/** The first day of the week a day is in. */
function weekStart(calendar, day) {
  const components = calendar.timeToComponents(dayStart(calendar, day));
  if ( calendar.week === "continuous" ) return day - components.dayOfWeek;
  if ( calendar.week === "skip" ) {
    // Festivals in between belong to the week they interrupt.
    for ( let c = components; c.dayOfWeek || isOutsideWeek(calendar, c); ) {
      c = calendar.timeToComponents(dayStart(calendar, --day));
    }
    return day;
  }
  return isOutsideWeek(calendar, components) ? day : day - (components.dayOfMonth % calendar.days.values.length);
}

/** Start of the week, month or year after or before a time. */
function boundary(calendar, time, unit, direction) {
  const day = dayNumber(calendar, time);
  if ( unit === "week" ) {
    // Back: the week of the moment just before
    const start = weekStart(calendar, direction < 0 ? dayNumber(calendar, time - 1) : day);
    if ( direction < 0 ) return dayStart(calendar, start);
    if ( calendar.week === "continuous" ) return dayStart(calendar, start + calendar.days.values.length);
    // The next week starts early after a short one at the end of a month, or later because of a festival.
    let next = day + 1;
    while ( weekStart(calendar, next) === start ) next++;
    return dayStart(calendar, next);
  }
  const { year, month } = timeToDate(calendar, time);
  const start = dateToTime(calendar, { year, month: unit === "year" ? 1 : month });
  if ( (direction < 0) && (start < time) ) return start;
  if ( unit === "year" ) return dateToTime(calendar, { year: year + direction });
  return dateToTime(calendar, addMonths(calendar, { year, month }, direction));
}

/**
 * Move to the next full unit, counted from midnight: 10:31 to the next full 10 minutes is 10:40, and 10:40 is 10:50.
 * Minutes and hours never go past midnight, so 8 hours always leads to 0:00, 8:00 or 16:00.
 */
export function stepToNext(calendar, time, { value, unit }, direction = 1) {
  if ( ["minute", "hour"].includes(unit) ) {
    const day = secondsPerDay(calendar);
    const period = Math.min(value * secondsPerUnit(calendar, unit), day);
    const second = secondOfDay(calendar, time);
    const midnight = time - second;
    if ( direction > 0 ) return midnight + Math.min((Math.floor(second / period) + 1) * period, day);
    if ( second > 0 ) return midnight + ((Math.ceil(second / period) - 1) * period);
    return midnight - day + ((Math.ceil(day / period) - 1) * period);
  }
  if ( unit === "day" ) {
    const day = direction > 0 ? dayNumber(calendar, time) + value : dayNumber(calendar, time - 1) - (value - 1);
    return dayStart(calendar, day);
  }
  for ( let i = 0; i < value; i++ ) time = boundary(calendar, time, unit, direction);
  return time;
}

/** Move to the next (or last) time a clock shows this. */
export function toTimeOfDay(calendar, time, { hour, minute = 0, second = 0 }, direction = 1) {
  const day = secondsPerDay(calendar);
  const target = (hour * secondsPerHour(calendar)) + (minute * calendar.days.secondsPerMinute) + second;
  const distance = mod(target - secondOfDay(calendar, time), day);
  if ( direction > 0 ) return time + (distance || day);
  return time + distance - day;
}

/** World time of dawn, noon, dusk or midnight on a day. */
export function sunTime(calendar, day, event) {
  const start = dayStart(calendar, day);
  const hours = event === "dawn" ? calendar.sunrise(start) : event === "dusk" ? calendar.sunset(start)
    : event === "noon" ? calendar.days.hoursPerDay / 2 : 0;
  return start + Math.round(hours * secondsPerHour(calendar));
}

export const SUN_EVENTS = ["dawn", "noon", "dusk", "midnight"];

/** Move to the next dawn, noon, dusk or midnight. */
export function toSunEvent(calendar, time, event, direction = 1) {
  const today = dayNumber(calendar, time);
  const targets = [today - 1, today, today + 1].map(day => sunTime(calendar, day, event));
  return direction > 0 ? targets.find(t => t > time) : targets.findLast(t => t < time);
}

/* -------------------------------------------- */
/*  Text Input                                  */
/* -------------------------------------------- */

/** What GMs may type for a unit, in English and German. */
const UNIT_WORDS = {
  minute: ["m", "min", "mins", "minute", "minutes", "minuten"],
  hour: ["h", "hr", "hrs", "hour", "hours", "std", "stunde", "stunden"],
  day: ["d", "day", "days", "t", "tag", "tage", "tagen"],
  week: ["w", "wk", "week", "weeks", "wo", "woche", "wochen"],
  month: ["mo", "mon", "month", "months", "monat", "monate", "monaten"],
  year: ["y", "yr", "year", "years", "j", "jahr", "jahre", "jahren"]
};

function parseSteps(text) {
  const steps = [];
  const rest = text.replace(/(\d+)\s*([a-zäöü]+)\.?/gi, (_, value, word) => {
    const unit = STEP_UNITS.find(u => UNIT_WORDS[u].includes(word.toLowerCase()));
    steps.push({ value: Number(value), unit });
    return "";
  });
  if ( !steps.length || /[^\s,+]/.test(rest) || !steps.every(isValidStep) ) return null;
  return steps.sort((a, b) => STEP_UNITS.indexOf(b.unit) - STEP_UNITS.indexOf(a.unit));
}

/**
 * Read what a GM typed: "45m", "1d 4h 30m", "-2h", "18:30", ">15m" or "<1h".
 * @param {CalendarData} calendar
 * @param {string} text
 * @param {number} time      The current world time
 * @returns {number|null}    The new world time, or null if the text can't be read
 */
export function parseInput(calendar, text, time) {
  text = text.trim();
  const clock = text.match(/^([<>]?)\s*(\d{1,3}):(\d{1,3})$/);
  if ( clock ) {
    const [hour, minute] = [Number(clock[2]), Number(clock[3])];
    if ( (hour >= calendar.days.hoursPerDay) || (minute >= calendar.days.minutesPerHour) ) return null;
    return toTimeOfDay(calendar, time, { hour, minute }, clock[1] === "<" ? -1 : 1);
  }
  const [, sign, rest] = text.match(/^([<>+−-]?)\s*(.*)$/s);
  const steps = parseSteps(rest);
  if ( !steps ) return null;
  const direction = ["-", "−", "<"].includes(sign) ? -1 : 1;
  if ( ["<", ">"].includes(sign) ) return steps.length === 1 ? stepToNext(calendar, time, steps[0], direction) : null;
  return steps.reduce((t, step) => stepBy(calendar, t, step, direction), time);
}
