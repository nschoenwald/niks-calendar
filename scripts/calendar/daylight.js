import { clamp, lerp, smoothstep } from "../utils.js";
import { dayNumber, hourOfDay } from "./dates.js";
import { brightestMoon } from "./moons.js";

/**
 * How much of the night's darkness there is, 0 (day) to 1 (night). It gets light from an hour before sunrise until
 * half an hour after it, and dark the other way round.
 */
export function getNight(calendar, time) {
  const hour = hourOfDay(calendar, time);
  const step = calendar.days.hoursPerDay / 24;
  const dawn = smoothstep((hour - (calendar.sunrise(time) - step)) / (1.5 * step));
  const dusk = smoothstep((hour - (calendar.sunset(time) - (.5 * step))) / (1.5 * step));
  return clamp(1 - dawn + dusk, 0, 1);
}

/**
 * Where the sun or moon is, for the sky on the bar.
 * @returns {{isDay: boolean, progress: number, night: number}}  progress: 0 rising to 1 setting
 */
export function getSky(calendar, time) {
  const hour = hourOfDay(calendar, time);
  const { hoursPerDay } = calendar.days;
  const [sunrise, sunset] = [calendar.sunrise(time), calendar.sunset(time)];
  const isDay = (hour >= sunrise) && (hour < sunset);
  const length = isDay ? sunset - sunrise : hoursPerDay - (sunset - sunrise);
  const since = isDay ? hour - sunrise : hour >= sunset ? hour - sunset : hour + hoursPerDay - sunset;
  return { isDay, progress: length ? clamp(since / length, 0, 1) : 0, night: getNight(calendar, time) };
}

/**
 * The darkness level for a scene under the open sky.
 * @param {CalendarData} calendar
 * @param {number} time
 * @param {object} options
 * @param {number} options.maximum      Darkness in the middle of the night
 * @param {boolean} options.moonlight   Whether a full moon makes the night brighter
 */
export function getDarkness(calendar, time, { maximum, moonlight }) {
  let level = maximum;
  if ( moonlight && calendar.moons?.length ) {
    // After midnight it is still the night of the day before.
    const evening = hourOfDay(calendar, time) < (calendar.days.hoursPerDay / 2) ? 1 : 0;
    level = lerp(maximum, maximum * .7, brightestMoon(calendar, dayNumber(calendar, time) - evening));
  }
  return Math.round(level * getNight(calendar, time) * 100) / 100;
}
