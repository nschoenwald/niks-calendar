/**
 * The weather of a day, calculated from the date, the climate and the world's seed. Nothing is stored: every client
 * gets the same result, going back in time shows the same weather again, and the GM can look ahead.
 */
import { clamp, lerp, mod, smoothstep } from "../utils.js";
import { dayStart, solarDay } from "../calendar/dates.js";
import { CLIMATES, WEATHER_TYPES } from "./climates.js";

/** The warmest and coldest days come some weeks after the solstice. */
const SEASON_LAG = .07;

const HEAT = 32;

/** A number from 0 to 1 for a text (FNV-1a with a final mix). */
export function hash(text) {
  let h = 0x811c9dc5;
  for ( let i = 0; i < text.length; i++ ) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000;
}

/** Random values that change softly from day to day. */
function noise(key, day, length) {
  const n = Math.floor(day / length);
  return lerp(hash(`${key}|${n}`), hash(`${key}|${n + 1}`), smoothstep(mod(day, length) / length));
}

/** Soft and daily randomness, spread evenly from 0 to 1. */
function even(key, day) {
  const value = (.65 * noise(key, day, 3)) + (.35 * hash(`${key}|day|${day}`));
  // Averages gather in the middle. This stretches them again (.19 is their standard deviation).
  return 1 / (1 + Math.exp(-1.7 * (value - .5) / .19));
}

/**
 * @typedef {object} Weather
 * @property {string} type                     Key of WEATHER_TYPES
 * @property {number} temperature              Daily high in °C
 * @property {"none"|"light"|"strong"} wind
 * @property {"none"|"light"|"heavy"} precipitation
 */

/**
 * @param {CalendarData} calendar
 * @param {number} day           Day number
 * @param {string} climateId
 * @param {string} seed
 * @returns {Weather|null}       Null without weather
 */
export function generateWeather(calendar, day, climateId, seed) {
  const climate = CLIMATES[climateId];
  if ( !climate ) return null;
  const key = `${seed}|${climateId}`;

  // 1 in the depth of winter, -1 at the height of summer
  const winter = Math.cos((solarDay(calendar, dayStart(calendar, day)) - SEASON_LAG) * 2 * Math.PI);
  const temperature = Math.round(climate.mean - (climate.season * winter)
    + (((noise(`${key}|t`, day, 5) + noise(`${key}|T`, day, 2)) - 1) * 1.6 * climate.spread));

  const gust = even(`${key}|w`, day);
  let wind = gust > (1 - climate.wind) ? "strong" : gust > .35 ? "light" : "none";

  const wetness = even(`${key}|p`, day);
  const chance = lerp(climate.wet[1], climate.wet[0], (winter + 1) / 2);
  let precipitation = "none";
  let type;
  if ( wetness > (1 - chance) ) {
    const heavy = ((wetness - (1 - chance)) / chance) > .65;
    precipitation = heavy ? "heavy" : "light";
    if ( temperature <= 1 ) type = heavy && (wind === "strong") ? "blizzard" : "snow";
    else type = heavy && ((wind === "strong") || (temperature >= 24)) ? "storm" : "rain";
    if ( type === "storm" ) wind = "strong";
  } else {
    const grey = wetness / (1 - chance);
    if ( (wind === "none") && (grey > .4) && (hash(`${key}|f|${day}`) < climate.fog) ) type = "fog";
    else if ( (temperature >= HEAT) && (grey < .8) ) type = "heat";
    else type = grey > .75 ? "overcast" : grey > .45 ? "cloudy" : "clear";
  }
  return { type, temperature, wind, precipitation };
}

/**
 * Weather of a type the GM chose. Whatever doesn't fit it is adjusted, the rest stays as generated.
 * @param {Weather} weather
 * @param {string} type
 * @returns {Weather}
 */
export function withType(weather, type) {
  const { precipitation = "none", wind } = WEATHER_TYPES[type];
  let { temperature } = weather;
  if ( ["snow", "blizzard"].includes(type) ) temperature = Math.min(temperature, 0);
  else if ( ["rain", "storm"].includes(type) ) temperature = Math.max(temperature, 2);
  else if ( type === "heat" ) temperature = Math.max(temperature, HEAT);
  return { type, temperature: clamp(temperature, -90, 90), precipitation, wind: wind ?? weather.wind };
}
