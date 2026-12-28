import { mod } from "../utils.js";
import { dateToDay } from "./dates.js";

/** The eight phases, starting with the full moon. */
export const PHASES = [
  "Full", "WaningGibbous", "LastQuarter", "WaningCrescent", "New", "WaxingCrescent", "FirstQuarter", "WaxingGibbous"
];

/** Whether an instant that repeats every `cycle` days falls on this day. */
const isInstant = (days, cycle) => Math.floor((days + .5) / cycle) > Math.floor((days - .5) / cycle);

/**
 * The state of a moon on a day. The age is the part of the cycle since the last full moon, 0 to 1.
 * @returns {{phase: string, age: number, illumination: number, isFull: boolean, isNew: boolean}}
 */
export function moonOnDay(calendar, moon, day) {
  const days = day - dateToDay(calendar, moon.full);
  const age = mod(days, moon.cycle) / moon.cycle;
  const isFull = isInstant(days, moon.cycle);
  const isNew = isInstant(days + (moon.cycle / 2), moon.cycle);
  let index = Math.round(age * 8) % 8;
  if ( isFull ) index = 0;
  else if ( isNew ) index = 4;
  return { phase: PHASES[index], age, illumination: (1 + Math.cos(age * 2 * Math.PI)) / 2, isFull, isNew };
}

/** Days from `from` on (inclusive) and before `to` (inclusive) with a full moon. */
export function fullMoons(calendar, moon, from, to) {
  const reference = dateToDay(calendar, moon.full);
  const days = [];
  for ( let n = Math.ceil((from - reference - .5) / moon.cycle); ; n++ ) {
    // The day whose middle is closest to the instant, the same day as in isInstant()
    const day = reference + Math.ceil((n * moon.cycle) - .5);
    if ( day > to ) return days;
    if ( day >= from ) days.push(day);
  }
}

/** Light of the brightest moon that day, 0 to 1. */
export function brightestMoon(calendar, day) {
  return Math.max(0, ...(calendar.moons ?? []).map(moon => moonOnDay(calendar, moon, day).illumination));
}
