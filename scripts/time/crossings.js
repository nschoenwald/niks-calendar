import { dayNumber, dayStart } from "../calendar/dates.js";
import { sunTime } from "./steps.js";

/**
 * How often dawn, noon, dusk and midnight lie between two times. The start doesn't count, the end does: whoever
 * advances exactly to dawn has reached it, and doesn't reach it again with the next step.
 * Going back gives negative numbers.
 * @param {CalendarData} calendar
 * @param {number} from
 * @param {number} to
 * @returns {{dawn: number, noon: number, dusk: number, midnight: number, season: boolean}}
 */
export function getCrossings(calendar, from, to) {
  const [start, end, sign] = to >= from ? [from, to, 1] : [to, from, -1];
  const [first, last] = [dayNumber(calendar, start), dayNumber(calendar, end)];
  const count = event => {
    // Every day has each of them once, so only the first and the last day need a look.
    let n = last - first + 1;
    if ( sunTime(calendar, first, event) <= start ) n--;
    if ( sunTime(calendar, last, event) > end ) n--;
    return n ? n * sign : 0;
  };
  const season = day => calendar.timeToComponents(dayStart(calendar, day)).season;
  return {
    dawn: count("dawn"), noon: count("noon"), dusk: count("dusk"), midnight: (last - first) * sign || 0,
    season: season(first) !== season(last)
  };
}
