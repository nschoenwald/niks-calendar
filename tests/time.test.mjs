import assert from "node:assert/strict";
import { test } from "node:test";
import { getDnd5eCalendars, resetSettings, useCalendar } from "./setup.mjs";
import { dateToTime, dayNumber, formatTime, timeToDate } from "../scripts/calendar/dates.js";
import { SUN_EVENTS, cleanSteps, parseInput, stepBy, stepToNext, sunTime, toSunEvent, toTimeOfDay } from "../scripts/time/steps.js";
import { getCrossings } from "../scripts/time/crossings.js";

CONFIG.DND5E = { calendar: { calendars: getDnd5eCalendars() } };
resetSettings();
const HOUR = 3600;
const DAY = 24 * HOUR;
const at = (hour, minute = 0, second = 0) => (hour * HOUR) + (minute * 60) + second;

test("by and to the next full: the examples of the concept", () => {
  const calendar = useCalendar("simple");
  const step = { value: 10, unit: "minute" };
  const show = time => formatTime(calendar, time);
  assert.equal(show(stepBy(calendar, at(10, 31), step)), "10:41");
  assert.equal(show(stepBy(calendar, at(10, 31), step, -1)), "10:21");
  assert.equal(show(stepToNext(calendar, at(10, 31), step)), "10:40");
  assert.equal(show(stepToNext(calendar, at(10, 31), step, -1)), "10:30");
  assert.equal(show(stepToNext(calendar, at(10, 40), step)), "10:50");
  assert.equal(show(stepToNext(calendar, at(10, 40), step, -1)), "10:30");
  assert.equal(show(stepToNext(calendar, at(10, 31, 20), { value: 1, unit: "minute" })), "10:32");
});

test("to the next full: hours stop at midnight, days go to midnight", () => {
  const calendar = useCalendar("simple");
  const eight = { value: 8, unit: "hour" };
  assert.equal(stepToNext(calendar, at(17), eight), DAY);
  assert.equal(stepToNext(calendar, DAY, eight, -1), at(16));
  assert.equal(stepToNext(calendar, 0, eight), at(8));
  assert.equal(stepToNext(calendar, at(20), { value: 7, unit: "hour" }), at(21));
  assert.equal(stepToNext(calendar, at(22), { value: 7, unit: "hour" }), DAY);
  assert.equal(stepToNext(calendar, DAY, { value: 7, unit: "hour" }, -1), at(21));
  assert.equal(stepToNext(calendar, at(5), { value: 48, unit: "hour" }), DAY);
  const day = { value: 1, unit: "day" };
  assert.equal(stepToNext(calendar, at(10), day), DAY);
  assert.equal(stepToNext(calendar, DAY, day), 2 * DAY);
  assert.equal(stepToNext(calendar, DAY + 1, day, -1), DAY);
  assert.equal(stepToNext(calendar, DAY, day, -1), 0);
  assert.equal(stepToNext(calendar, -at(1), day), 0);
});

test("to the next full always moves, in both directions, before and after zero", () => {
  for ( const id of ["simple", "golarion", "harptos", "greyhawk", "cerilia"] ) {
    const calendar = useCalendar(id);
    for ( const unit of ["minute", "hour", "day", "week", "month", "year"] ) {
      for ( const value of [1, 3] ) {
        for ( let time = -400 * DAY; time < 400 * DAY; time += (17 * DAY) + 12345 ) {
          for ( const t of [time, time - (((time % DAY) + DAY) % DAY)] ) {
            const next = stepToNext(calendar, t, { value, unit });
            const back = stepToNext(calendar, t, { value, unit }, -1);
            assert.ok((next > t) && (back < t), `${id} ${value} ${unit} at ${t}`);
          }
        }
      }
    }
  }
});

test("weeks, months and years", () => {
  const calendar = useCalendar("golarion");
  const time = (year, month, day, hour = 0) => dateToTime(calendar, { year, month, day, hour });
  // 4726-12-28 is a Moonday
  assert.equal(stepToNext(calendar, time(4726, 12, 28, 5), { value: 1, unit: "week" }), time(4727, 1, 4));
  assert.equal(stepToNext(calendar, time(4726, 12, 28), { value: 1, unit: "week" }, -1), time(4726, 12, 21));
  assert.equal(stepToNext(calendar, time(4726, 12, 30), { value: 1, unit: "week" }, -1), time(4726, 12, 28));
  assert.equal(stepToNext(calendar, time(4726, 1, 31, 5), { value: 1, unit: "month" }), time(4726, 2, 1));
  assert.equal(stepToNext(calendar, time(4726, 3, 1), { value: 1, unit: "month" }, -1), time(4726, 2, 1));
  assert.equal(stepToNext(calendar, time(4726, 3, 1), { value: 2, unit: "year" }), time(4728, 1, 1));
  assert.equal(stepBy(calendar, time(4726, 1, 31, 5), { value: 1, unit: "month" }), time(4726, 2, 28, 5));
  assert.equal(stepBy(calendar, time(4724, 2, 29), { value: 1, unit: "year" }), time(4725, 2, 28));

  const harptos = useCalendar("harptos");
  const day = (month, d) => dateToTime(harptos, { year: 1501, month, day: d });
  const week = { value: 1, unit: "week" };
  assert.equal(stepToNext(harptos, day(1, 25), week), day(1, 31), "Midwinter is a stop of its own");
  assert.equal(stepToNext(harptos, day(1, 31), week), day(2, 1));
  // Warhammer: the week that Mitterfruhl interrupts starts on 33 Jahrdrung and goes on until 7 Pflugzeit.
  const warhammer = useCalendar("warhammer");
  const date = (month, d) => dateToTime(warhammer, { year: 2522, month, day: d });
  assert.equal(stepToNext(warhammer, date(3, 33), week), date(5, 8));
  assert.equal(stepToNext(warhammer, date(4, 1), week), date(5, 8));
  assert.equal(stepToNext(warhammer, date(5, 8), week, -1), date(3, 33));
});

test("dawn, noon, dusk and midnight", () => {
  const calendar = useCalendar("simple");
  for ( const event of SUN_EVENTS ) {
    for ( const time of [0, at(5), at(12), at(12, 30), at(23, 59), -at(3)] ) {
      const next = toSunEvent(calendar, time, event);
      const last = toSunEvent(calendar, time, event, -1);
      assert.ok((next > time) && (next <= time + DAY + 120), `${event} after ${time}`);
      assert.ok((last < time) && (last >= time - DAY - 120), `${event} before ${time}`);
    }
  }
  assert.equal(toSunEvent(calendar, at(12), "noon"), DAY + at(12));
});

test("typed input", () => {
  const calendar = useCalendar("simple");
  const now = at(10, 31);
  const read = text => {
    const time = parseInput(calendar, text, now);
    return time === null ? null : time - now;
  };
  assert.equal(read("45m"), at(0, 45));
  assert.equal(read("1d 4h 30m"), at(28, 30));
  assert.equal(read("1T 4 Std. 30 Min"), at(28, 30));
  assert.equal(read("-2h"), -at(2));
  assert.equal(read("−2h 30m"), -at(2, 30));
  assert.equal(read("18:30"), at(7, 59));
  assert.equal(read("9:00"), at(22, 29));
  assert.equal(read("<9:00"), -at(1, 31));
  assert.equal(read(">15m"), at(0, 14));
  assert.equal(read("< 1h"), -at(0, 31));
  assert.equal(read("2 weeks"), 14 * DAY);
  assert.equal(read("1mo"), 30 * DAY);
  for ( const bad of ["", "5", "abc", "5x", "25:00", "10:61", ">1h 5m", "5m foo", "0m", "99999999m", "--5m"] ) {
    assert.equal(read(bad), null, bad);
  }
  assert.equal(toTimeOfDay(calendar, at(9), { hour: 9 }), DAY + at(9));
  assert.equal(toTimeOfDay(calendar, at(9), { hour: 9 }, -1), at(9) - DAY);
  assert.equal(cleanSteps([{ value: 0, unit: "day" }, { value: 1, unit: "eon" }, { value: 5, unit: "day" }]).length, 1);
});

test("crossings: every way through a day counts dawn once", () => {
  const calendar = useCalendar("simple");
  const dawn = sunTime(calendar, 0, "dawn");
  for ( const stops of [
    Array.from({ length: 24 }, (_, i) => at(i + 1)), [dawn, DAY], [dawn - 1, dawn, dawn + 1, DAY], [at(5), DAY], [DAY]
  ] ) {
    const total = { dawn: 0, noon: 0, dusk: 0, midnight: 0 };
    let from = 0;
    for ( const to of stops ) {
      const crossed = getCrossings(calendar, from, to);
      for ( const key of Object.keys(total) ) total[key] += crossed[key];
      from = to;
    }
    assert.deepEqual(total, { dawn: 1, noon: 1, dusk: 1, midnight: 1 });
  }
  assert.equal(getCrossings(calendar, dawn, dawn + 60).dawn, 0);
  assert.equal(getCrossings(calendar, dawn - 60, dawn).dawn, 1);
  assert.equal(getCrossings(calendar, dawn, dawn - 60).dawn, -1);
  assert.equal(getCrossings(calendar, 0, 400 * DAY).dawn, 400);
  assert.equal(getCrossings(calendar, at(20), DAY + at(7, 59)).midnight, 1);
  assert.equal(getCrossings(calendar, 58 * DAY, 60 * DAY).season, true);
  assert.equal(dayNumber(calendar, -1), -1);
  assert.equal(timeToDate(calendar, -1).year, 0);
});
