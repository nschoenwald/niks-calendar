/** Darkness, and the layout of the month view. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { resetSettings, useCalendar } from "./setup.mjs";

const { getDarkness, getSky } = await import("../scripts/calendar/daylight.js");
const { dateToTime, monthLength } = await import("../scripts/calendar/dates.js");
const { SHIPPED } = await import("../scripts/calendar/registry.js");
const { getBlocks, getPages } = await import("../scripts/apps/month-grid.js");

resetSettings();

test("scenes are bright at noon, dark at midnight, and in between around dawn", () => {
  const calendar = useCalendar("golarion");
  const at = hour => getDarkness(calendar, dateToTime(calendar, { year: calendar.years.yearZero, month: 3, day: 21, hour }),
    { maximum: .9, moonlight: false });
  assert.equal(at(12), 0);
  assert.equal(at(0), .9);
  const levels = Array.from({ length: 13 }, (_, hour) => at(hour));
  assert.ok(levels.some(level => (level > 0) && (level < .9)), String(levels));
  for ( let i = 1; i < levels.length; i++ ) assert.ok(levels[i] <= levels[i - 1], String(levels));
});

test("the sky always has a sun or moon on its way from 0 to 1", () => {
  const calendar = useCalendar("krynn");
  const start = dateToTime(calendar, { year: calendar.years.yearZero, month: 1, day: 1 });
  for ( let m = 0; m < 2880; m += 7 ) {
    const sky = getSky(calendar, start + (m * 60));
    assert.ok((sky.progress >= 0) && (sky.progress <= 1), JSON.stringify(sky));
    assert.ok((sky.night >= 0) && (sky.night <= 1), JSON.stringify(sky));
  }
});

for ( const id of Object.keys(SHIPPED) ) {
  test(`${id}: the month view shows every day of a year once and in order`, () => {
    const calendar = useCalendar(id);
    const year = calendar.years.yearZero;
    const days = getPages(calendar).flatMap(months => getBlocks(calendar, year, months).flatMap(block => {
      assert.ok(block.blanks < calendar.days.values.length);
      return block.days;
    }));
    const leapYear = calendar.isLeapYear(0);
    const total = calendar.months.values.reduce((sum, _, month) => sum + monthLength(calendar, month, leapYear), 0);
    assert.equal(days.length, total);
    assert.ok(days.every((day, i) => day === days[0] + i));
  });
}
