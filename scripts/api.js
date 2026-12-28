import { MODULE_ID, TIME_OPTIONS } from "./constants.js";
import { dateToDay, dateToTime, dayNumber, formatDateTime, timeToDate } from "./calendar/dates.js";
import { moonOnDay } from "./calendar/moons.js";
import { registerCalendar } from "./calendar/registry.js";
import { getAllEvents, getEvents, saveEvent } from "./events/store.js";
import { changeTime } from "./time/change.js";
import { SUN_EVENTS, parseInput, toSunEvent } from "./time/steps.js";
import { getWeather, setWeather } from "./weather/overrides.js";
import EventList from "./apps/event-list.js";
import MonthView from "./apps/month-view.js";

/** @typedef {{year: number, month: number, day: number}} CalendarDate  The visible year, month and day from 1 */

const today = () => dayNumber(game.time.calendar, game.time.worldTime);
const toDay = date => (date ? dateToDay(game.time.calendar, date) : today());

function advance(text) {
  const time = parseInput(game.time.calendar, text, game.time.worldTime);
  if ( time === null ) throw new Error(`${MODULE_ID} | "${text}" is not an amount of time.`);
  return changeTime(time);
}

/** Public functions, at `game.modules.get("niks-calendar").api`. */
export const api = {
  /** The current date and time, also as text. */
  now: () => ({
    ...timeToDate(game.time.calendar, game.time.worldTime),
    text: formatDateTime(game.time.calendar, game.time.worldTime)
  }),

  /** Sunrise and sunset of a day in decimal hours. */
  sunrise: date => game.time.calendar.sunrise(date ? dateToTime(game.time.calendar, date) : undefined),
  sunset: date => game.time.calendar.sunset(date ? dateToTime(game.time.calendar, date) : undefined),

  /** Name, phase and illumination of every moon. */
  moons: date => game.time.calendar.moons.map(moon => ({
    name: _loc(moon.name), ...moonOnDay(game.time.calendar, moon, toDay(date))
  })),

  weather: (date, climate) => getWeather(toDay(date), climate),
  setWeather: (change, { date, ...options } = {}) => setWeather(toDay(date), change, options),

  /** Advance by an amount like "10m" or "1d 4h", or go back with "-2h". */
  advanceBy: text => advance(text),

  /** Advance to the next full amount ("10m"), time of day ("18:30"), or "dawn", "noon", "dusk", "midnight". */
  advanceToNext: text => {
    const { calendar, worldTime } = game.time;
    if ( SUN_EVENTS.includes(text) ) return changeTime(toSunEvent(calendar, worldTime, text));
    return advance(text.includes(":") ? text : `>${text}`);
  },

  /**
   * Events the user can see.
   * @param {object} [range]
   * @param {CalendarDate} [range.from]
   * @param {CalendarDate} [range.to]
   */
  getEvents: ({ from, to } = {}) => (from || to ? getEvents(toDay(from), toDay(to ?? from)) : getAllEvents()),

  /** Create an event. `data`: `{name, text, hidden, event}`, with `event` as in the README. */
  createEvent: data => saveEvent(data),

  registerCalendar,

  /** Open the month view. */
  openCalendar: date => MonthView.open(date ? toDay(date) : undefined),

  /** Open the list of all events. */
  openEvents: () => EventList.open(),

  /** Key of this module's data in the options of the `updateWorldTime` hook. `correct` is true for corrected dates. */
  TIME_OPTIONS
};
