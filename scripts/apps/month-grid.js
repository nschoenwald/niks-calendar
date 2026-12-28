/** Lays out a month for the month view. No DOM, so it can be tested. */
import { dateToDay, dayStart, findFestival, isFestivalMonth, isOutsideWeek, monthLength } from "../calendar/dates.js";

/**
 * Festivals between two months are shown with the month before them, and with the first month of the year if there is
 * none before.
 * @returns {number[][]}  Lists of month indices, one for each page of the year
 */
export function getPages(calendar) {
  const pages = [];
  let leading = [];
  for ( let m = 0; m < calendar.months.values.length; m++ ) {
    if ( isFestivalMonth(calendar, m) ) (pages.at(-1) ?? leading).push(m);
    else {
      pages.push([...leading, m]);
      leading = [];
    }
  }
  return pages.length ? pages : leading.map(m => [m]);
}

/**
 * The blocks of a page: weeks of normal days, and bands of days with their own names.
 * @param {CalendarData} calendar
 * @param {number} year        Visible year
 * @param {number[]} months    Month indices from getPages()
 * @returns {{festival: boolean, month: number, blanks: number, days: number[]}[]}  blanks: empty cells before the first day
 */
export function getBlocks(calendar, year, months) {
  const leapYear = calendar.isLeapYear(year - calendar.years.yearZero);
  const blocks = [];
  for ( const month of months ) {
    const first = dateToDay(calendar, { year, month: month + 1, day: 1 });
    const isBand = isFestivalMonth(calendar, month);
    let block = null;
    for ( let i = 0; i < monthLength(calendar, month, leapYear); i++ ) {
      const components = calendar.timeToComponents(dayStart(calendar, first + i));
      // In calendars whose week runs on, a named day stays in its week.
      const festival = isBand || isOutsideWeek(calendar, components);
      if ( block?.festival !== festival ) {
        block = { festival, month, blanks: festival ? 0 : components.dayOfWeek, days: [] };
        blocks.push(block);
      }
      block.days.push(first + i);
    }
  }
  return blocks;
}

/** Name of a single festival day. */
export const getFestivalName = (calendar, day) => {
  const festival = findFestival(calendar, calendar.timeToComponents(dayStart(calendar, day)));
  return festival ? _loc(festival.name) : "";
};
