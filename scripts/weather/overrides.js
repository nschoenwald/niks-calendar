/** The weather as everyone sees it: generated, plus what the GM changed. Only the changes are stored. */
import { SETTINGS, getSetting, setSetting } from "../constants.js";
import { CLIMATES, WEATHER_TYPES } from "./climates.js";
import { generateWeather, withType } from "./generate.js";

/** Changes are kept for this many days, enough for a campaign and small enough for a setting. */
const MAX_OVERRIDES = 1000;

const overrideKey = (climate, day) => `${climate}|${day}`;

/**
 * @param {number} day               Day number
 * @param {string} [climate]         By default the world's climate
 * @returns {Weather & {changed: boolean}|null}
 */
export function getWeather(day, climate = getSetting(SETTINGS.climate)) {
  const change = getSetting(SETTINGS.weatherOverrides)[overrideKey(climate, day)];
  let seed = getSetting(SETTINGS.weatherSeed);
  if ( change?.roll ) seed += `|${change.roll}`;
  let weather = generateWeather(game.time.calendar, day, climate, seed);
  if ( !weather ) return null;
  if ( change?.type in WEATHER_TYPES ) weather = withType(weather, change.type);
  if ( Number.isFinite(change?.temperature) ) weather.temperature = change.temperature;
  return { ...weather, changed: !!change };
}

/**
 * Change the weather of one or more days.
 * @param {number} day
 * @param {object|null} change        `{type, temperature}`, `{roll: true}` for new random weather, null to undo changes
 * @param {object} [options]
 * @param {number} [options.days]
 * @param {string} [options.climate]
 */
export async function setWeather(day, change, { days = 1, climate = getSetting(SETTINGS.climate) } = {}) {
  if ( !(climate in CLIMATES) ) return;
  const overrides = { ...getSetting(SETTINGS.weatherOverrides) };
  const roll = change?.roll ? foundry.utils.randomID(6) : null;
  for ( let d = day; d < day + days; d++ ) {
    const key = overrideKey(climate, d);
    // Added again at the end, so that the oldest changes are the first ones to go
    delete overrides[key];
    if ( !change ) continue;
    overrides[key] = roll ? { roll } : { type: change.type };
    if ( !roll && Number.isFinite(change.temperature) ) overrides[key].temperature = change.temperature;
  }
  const entries = Object.entries(overrides).slice(-MAX_OVERRIDES);
  return setSetting(SETTINGS.weatherOverrides, Object.fromEntries(entries));
}

/** Temperature in the user's unit, with the unit. */
export function formatTemperature(celsius) {
  if ( getSetting(SETTINGS.temperatureUnit) === "f" ) return `${Math.round((celsius * 9 / 5) + 32)} °F`;
  return `${celsius} °C`;
}
