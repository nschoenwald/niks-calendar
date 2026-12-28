import assert from "node:assert/strict";
import { test } from "node:test";
import { getDnd5eCalendars, resetSettings, settings, useCalendar } from "./setup.mjs";
import { SHIPPED, SUBSTITUTES, createCalendar, exportCalendar, importCalendar, listCalendars } from "../scripts/calendar/registry.js";
import {
  addMonths, dateToDay, dateToTime, dayStart, describeDate, formatDate, formatHours, partOfDay, timeToDate
} from "../scripts/calendar/dates.js";
import { fullMoons, moonOnDay } from "../scripts/calendar/moons.js";

const DAY = 86400;
CONFIG.DND5E = { calendar: { calendars: getDnd5eCalendars() } };
const ALL = [...Object.keys(SHIPPED), "greyhawk", "harptos", "khorvaire"];

for ( const id of ALL ) {
  test(`${id}: every day exists once, in order, with a season`, () => {
    const calendar = useCalendar(id);
    const span = calendar.days.daysPerYear * 9;
    let previous = null;
    let lastWeekday = null;
    for ( let day = -span; day < span; day++ ) {
      const time = day * DAY;
      const c = calendar.timeToComponents(time + 3661);
      const date = timeToDate(calendar, time);
      assert.equal(dateToTime(calendar, date), time, `day ${day}`);
      assert.ok(calendar.months.values[c.month], `day ${day}: month`);
      if ( calendar.seasons.values.length ) assert.ok(calendar.seasons.values[c.season], `day ${day}: season`);
      assert.ok(calendar.days.values[c.dayOfWeek], `day ${day}: weekday`);
      assert.deepEqual([c.hour, c.minute, c.second], [1, 1, 1]);
      if ( previous ) {
        const next = (date.year === previous.year) && (date.month === previous.month)
          ? date.day === (previous.day + 1) : date.day === 1;
        assert.ok(next, `day ${day}: ${JSON.stringify(previous)} to ${JSON.stringify(date)}`);
        if ( calendar.week === "continuous" ) {
          assert.equal(c.dayOfWeek, (previous.weekday + 1) % calendar.days.values.length);
        }
        if ( (calendar.week === "skip") && describeDate(calendar, c).weekday ) {
          if ( lastWeekday !== null ) assert.equal(c.dayOfWeek, (lastWeekday + 1) % calendar.days.values.length, `day ${day}`);
          lastWeekday = c.dayOfWeek;
        }
      }
      previous = { ...date, weekday: c.dayOfWeek };
    }
  });

  test(`${id}: names are translated or plain text`, () => {
    const calendar = useCalendar(id);
    for ( let day = 0; day < calendar.days.daysPerYear; day++ ) {
      const { weekday, month, season, festival } = describeDate(calendar, day * DAY);
      for ( const text of [weekday, month, season, festival] ) assert.ok(!text.startsWith("NCAL."), text);
    }
    for ( const { name } of calendar.moons ) assert.ok(!_loc(name).startsWith("NCAL."), name);
    assert.ok(!_loc(calendar.name).startsWith("NCAL."), calendar.name);
  });
}

test("Gregorian: real weekdays and leap years, also in the past", () => {
  const calendar = useCalendar("gregorian");
  for ( const [year, month, day] of [
    [2026, 12, 28], [2024, 2, 29], [2000, 2, 29], [1900, 3, 1], [1789, 7, 14], [2100, 3, 1], [2400, 2, 29], [1600, 2, 29]
  ] ) {
    const c = calendar.timeToComponents(dateToTime(calendar, { year, month, day }));
    const real = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    assert.equal(c.dayOfWeek, (real + 6) % 7, `${year}-${month}-${day}`);
  }
  assert.equal(calendar.isLeapYear(1900 - 2000), false);
  assert.equal(calendar.isLeapYear(0), true);
});

test("Golarion: 4724 AR is a leap year, weekdays follow the real calendar like in the Pathfinder system", () => {
  const calendar = useCalendar("golarion");
  assert.equal(formatDate(calendar, dateToTime(calendar, { year: 4724, month: 2, day: 29 })), "Oathday, 29 Calistril 4724 AR");
  assert.equal(formatDate(calendar, dateToTime(calendar, { year: 4726, month: 12, day: 28 })), "Moonday, 28 Kuthona 4726 AR");
  assert.equal(calendar.isLeapYear(-4), true);
  const imperial = useCalendar("golarion-imperial");
  assert.equal(formatDate(imperial, 0), "Moonday, 1 Abadius 7224 IC");
  const pact = useCalendar("pact-standard");
  assert.equal(formatDate(pact, dateToTime(pact, { year: 326, month: 12, day: 28 })), "Firstday, 28 Kuthona 326 AG");
});

test("year lengths", () => {
  const lengths = Object.fromEntries(Object.entries(SHIPPED).map(([id, c]) => [id, c.days.daysPerYear]));
  assert.deepEqual(lengths, {
    gregorian: 365, simple: 360, golarion: 365, "golarion-imperial": 365, "pact-standard": 365, "greyhawk-classic": 364,
    barovia: 365, krynn: 336, athas: 375, mystara: 336, cerilia: 388,
    hijri: 354, "krynn-elven": 336, exandria: 328, warhammer: 400, drakkenheim: 365, "forbidden-lands": 365,
    traveller: 365, astramark: 360, renescara: 365
  });
});

test("Harptos: tendays start again every month, festival days have no weekday", () => {
  const calendar = useCalendar("harptos");
  const at = (month, day) => calendar.timeToComponents(dateToTime(calendar, { year: 1501, month, day }));
  assert.equal(at(1, 1).dayOfWeek, 0);
  assert.equal(at(1, 30).dayOfWeek, 9);
  assert.equal(at(2, 1).dayOfWeek, 0);
  assert.equal(describeDate(calendar, at(1, 31)).weekday, "");
  assert.match(describeDate(calendar, at(1, 31)).festival, /Midwinter/);
});

test("Birthright and Dark Sun: festivals are outside the week", () => {
  const cerilia = useCalendar("cerilia");
  assert.equal(formatDate(cerilia, 0), "Day of Rebirth 551 MR");
  assert.equal(formatDate(cerilia, DAY), "Firlen, 1 Sarimiere 551 MR");
  const athas = useCalendar("athas");
  assert.equal(formatDate(athas, 121 * DAY), "2 Dessalia 1 FY");
});

test("Hijri: same dates and weekdays as the tabular calendar of the browser", () => {
  const calendar = useCalendar("hijri");
  const format = new Intl.DateTimeFormat("en-u-ca-islamic-civil", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" });
  // 1 Muharram 1447
  const start = Date.UTC(2025, 5, 27);
  for ( let day = -200000; day <= 50000; day += 97 ) {
    const real = new Date(start + (day * DAY * 1000));
    const parts = Object.fromEntries(format.formatToParts(real).map(p => [p.type, Number.parseInt(p.value)]));
    const { year, month, day: d } = timeToDate(calendar, day * DAY);
    assert.deepEqual([year, month, d], [parts.year, parts.month, parts.day], real.toISOString());
    assert.equal(calendar.timeToComponents(day * DAY).dayOfWeek, real.getUTCDay());
  }
  assert.equal(calendar.moons.length, 1);
});

test("Warhammer and Traveller: the week pauses during festivals", () => {
  const warhammer = useCalendar("warhammer");
  const at = (month, day, year = 2522) => describeDate(warhammer, dateToTime(warhammer, { year, month, day }));
  assert.equal(at(1, 1).weekday, "");
  assert.equal(at(1, 1).festival, "Hexenstag");
  assert.equal(at(2, 1).weekday, "Wellentag");
  // 65 days in two months: the last one is Wellentag, Mitterfruhl has none, then comes Aubentag.
  assert.equal(at(3, 33).weekday, "Wellentag");
  assert.equal(at(4, 1).weekday, "");
  assert.equal(at(5, 1).weekday, "Aubentag");
  // 394 days with a weekday in a year, two more than 49 weeks
  assert.equal(at(2, 1, 2523).weekday, "Marktag");
  const traveller = useCalendar("traveller");
  const text = day => formatDate(traveller, dateToTime(traveller, { year: 1105, month: 1, day }));
  assert.deepEqual([1, 2, 8, 365].map(text),
    ["Holiday 1105", "Wonday, 2 Imperial 1105", "Senday, 8 Imperial 1105", "Senday, 365 Imperial 1105"]);
});

test("Harptos and Khorvaire without D&D 5e: same days as with it", () => {
  const list = CONFIG.DND5E;
  for ( const id of Object.keys(SUBSTITUTES) ) {
    const system = useCalendar(id);
    delete CONFIG.DND5E;
    const own = useCalendar(id);
    assert.ok(listCalendars().some(c => c.id === id));
    CONFIG.DND5E = list;
    assert.equal(listCalendars().filter(c => c.id === id).length, 1);
    for ( let day = -3000; day < 3000; day++ ) {
      const [a, b] = [system, own].map(c => c.timeToComponents(day * DAY));
      assert.deepEqual([a.year, a.month, a.dayOfMonth, a.dayOfWeek], [b.year, b.month, b.dayOfMonth, b.dayOfWeek]);
      const [x, y] = [system, own].map(c => c.seasons.values[c.timeToComponents(day * DAY).season].name.split(".").at(-1));
      assert.equal(x.replace("Fall", "Autumn"), y);
    }
    for ( const { name } of own.months.values ) assert.ok(name && !name.includes("."), name);
  }
});

test("leap years at the edges", () => {
  const calendar = useCalendar("barovia");
  assert.equal(calendar.isLeapYear(1), true);
  assert.equal(calendar.isLeapYear(-3), true);
  assert.equal(calendar.isLeapYear(-4), false);
  for ( const year of [-4000, -3, 0, 5, 4000] ) {
    assert.equal(timeToDate(calendar, dateToTime(calendar, { year, month: 12, day: 31 })).day, 31);
  }
});

test("months: festivals are skipped, days that don't exist become the last one", () => {
  const calendar = useCalendar("greyhawk");
  assert.deepEqual(addMonths(calendar, { year: 576, month: 4 }, 1), { year: 576, month: 6 });
  assert.deepEqual(addMonths(calendar, { year: 576, month: 2 }, -1), { year: 575, month: 16 });
  assert.deepEqual(addMonths(calendar, { year: 576, month: 5 }, 1), { year: 576, month: 6 });
  assert.deepEqual(addMonths(calendar, { year: 576, month: 5 }, -1), { year: 576, month: 4 });
  assert.deepEqual(addMonths(calendar, { year: 576, month: 6 }, 12), { year: 577, month: 6 });
  const golarion = useCalendar("golarion");
  assert.equal(timeToDate(golarion, dateToTime(golarion, { year: 4725, month: 2, day: 31 })).day, 28);
});

/* -------------------------------------------- */

test("moons: full moons on known days", () => {
  const gregorian = useCalendar("gregorian");
  // Real full moons (UTC), which are up to about half a day off the average cycle
  for ( const [year, month, day] of [[2024, 1, 25], [2026, 1, 3], [2026, 12, 24], [1999, 12, 22]] ) {
    const target = dateToDay(gregorian, { year, month, day });
    const [nearest] = fullMoons(gregorian, gregorian.moons[0], target - 1, target + 1);
    assert.ok(nearest !== undefined, `${year}-${month}-${day}`);
  }
  const mystara = useCalendar("mystara");
  for ( let month = 1; month <= 12; month++ ) {
    const phase = day => moonOnDay(mystara, mystara.moons[0], dateToDay(mystara, { year: 1001, month, day })).phase;
    assert.deepEqual([phase(1), phase(8), phase(15), phase(22)], ["New", "FirstQuarter", "Full", "LastQuarter"]);
  }
  const greyhawk = useCalendar("greyhawk");
  const celene = fullMoons(greyhawk, greyhawk.moons[1], 0, 359).map(day => timeToDate(greyhawk, day * DAY));
  assert.deepEqual(celene.map(d => d.month), [1, 5, 9, 13]);
});

test("moons: fullMoons and moonOnDay agree, one full and one new moon per cycle", () => {
  for ( const id of ALL ) {
    const calendar = useCalendar(id);
    for ( const moon of calendar.moons ) {
      const full = [];
      let news = 0;
      for ( let day = -1000; day <= 1000; day++ ) {
        const state = moonOnDay(calendar, moon, day);
        if ( state.isFull ) full.push(day);
        if ( state.isNew ) news++;
      }
      assert.deepEqual(fullMoons(calendar, moon, -1000, 1000), full, `${id} ${moon.name}`);
      assert.ok(Math.abs(full.length - (2001 / moon.cycle)) <= 1);
      assert.ok(Math.abs(news - full.length) <= 1);
    }
  }
});

test("daylight: longest at midsummer, always on a full minute, fixed if wanted", () => {
  for ( const id of ALL ) {
    resetSettings();
    const calendar = useCalendar(id);
    const { shortest, longest, winterSolstice } = calendar.daylight;
    const length = day => calendar.sunset(day * DAY) - calendar.sunrise(day * DAY);
    assert.ok(Math.abs(length(winterSolstice - 1) - shortest) < .05, id);
    const all = Array.from({ length: calendar.days.daysPerYear }, (_, day) => length(day));
    assert.ok(Math.abs(Math.max(...all) - longest) < .05, id);
    for ( const day of [0, 100, 200] ) {
      const minutes = calendar.sunrise(day * DAY) * 60;
      assert.ok(Math.abs(minutes - Math.round(minutes)) < 1e-6);
    }
    settings.daylight = "fixed";
    const fixed = useCalendar(id);
    assert.equal(fixed.sunrise(0), 6);
    assert.equal(fixed.sunset(100 * DAY), 18);
  }
  resetSettings();
});

test("part of the day", () => {
  const calendar = useCalendar("simple");
  const { sunrise, sunset } = { sunrise: calendar.sunrise(0), sunset: calendar.sunset(0) };
  const at = hour => partOfDay(calendar, Math.round(hour * 3600));
  assert.deepEqual([0, 3, sunrise, 10, 12, 13.5, sunset - 1.2, sunset, 20, 23.5].map(at),
    ["Midnight", "Night", "Dawn", "Morning", "Noon", "Afternoon", "LateAfternoon", "Dusk", "Evening", "Midnight"]);
  assert.equal(formatHours(calendar, 7.25), "07:15");
});

/* -------------------------------------------- */

test("from the system: same dates as without the module", () => {
  const plain = new foundry.data.CalendarData(structuredClone(foundry.data.SIMPLIFIED_GREGORIAN_CALENDAR_CONFIG));
  const calendar = useCalendar("system");
  for ( let day = 0; day < 20000; day += 13 ) {
    assert.deepEqual(calendar.timeToComponents(day * DAY), plain.timeToComponents(day * DAY));
  }
  assert.equal(calendar.moons.length, 1);
});

test("import and export", async () => {
  resetSettings();
  for ( const id of ALL ) {
    settings.calendar = id;
    const imported = await importCalendar(exportCalendar());
    const before = useCalendar(id);
    const after = useCalendar(imported);
    for ( let day = -500; day < 500; day += 7 ) {
      assert.equal(formatDate(after, dayStart(after, day)), formatDate(before, dayStart(before, day)));
    }
  }
  const count = Object.keys(settings.customCalendars).length;
  settings.calendar = "krynn";
  await importCalendar(exportCalendar());
  assert.equal(Object.keys(settings.customCalendars).length, count, "the same name replaces the calendar");
  assert.ok(listCalendars().length > ALL.length);
  await assert.rejects(importCalendar("{"), /JSON/);
  await assert.rejects(importCalendar("{}"), /calendar/);
  resetSettings();
});

test("broken calendars are refused with a reason", () => {
  const broken = change => {
    const config = structuredClone(SHIPPED.simple);
    change(config);
    return () => createCalendar(config);
  };
  assert.throws(broken(c => c.days.daysPerYear = 100), /360/);
  assert.throws(broken(c => c.months.values = []), /month/);
  assert.throws(broken(c => c.days.values = []), /week/);
  assert.throws(broken(c => c.moons[0].full.month = 20), /month/);
  assert.doesNotThrow(broken(c => c.seasons = null));
});
