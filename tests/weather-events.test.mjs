import assert from "node:assert/strict";
import { test } from "node:test";
import { getDnd5eCalendars, resetSettings, settings, useCalendar } from "./setup.mjs";
import { dateToDay, dayStart, describeDate, timeToDate } from "../scripts/calendar/dates.js";
import { moonOnDay } from "../scripts/calendar/moons.js";
import { CLIMATES } from "../scripts/weather/climates.js";
import { generateWeather } from "../scripts/weather/generate.js";
import { formatTemperature, getWeather, setWeather } from "../scripts/weather/overrides.js";
import { getOccurrences, isValidDate } from "../scripts/events/repeat.js";

const { default: EventData } = await import("../scripts/events/event-data.js");
CONFIG.DND5E = { calendar: { calendars: getDnd5eCalendars() } };
resetSettings();

/** Averages over many years */
function measure(climate, season) {
  const calendar = useCalendar("golarion");
  const days = [];
  for ( let day = -7300; day < 7300; day++ ) {
    if ( describeDate(calendar, dayStart(calendar, day)).season === season ) days.push(generateWeather(calendar, day, climate, "s"));
  }
  const share = test => days.filter(test).length / days.length;
  return {
    wet: share(w => w.precipitation !== "none"),
    snow: share(w => ["snow", "blizzard"].includes(w.type)),
    calm: share(w => ["clear", "cloudy"].includes(w.type)),
    heat: share(w => w.type === "heat"),
    fog: share(w => w.type === "fog"),
    temperature: days.reduce((sum, w) => sum + w.temperature, 0) / days.length
  };
}

test("weather is the same on every run and differs between worlds", () => {
  const calendar = useCalendar("golarion");
  const year = seed => Array.from({ length: 365 }, (_, day) => generateWeather(calendar, day, "temperate", seed));
  assert.deepEqual(year("a"), year("a"));
  assert.notDeepEqual(year("a"), year("b"));
  assert.equal(generateWeather(calendar, 0, "none", "a"), null);
});

test("weather suits climate and season", () => {
  const winter = measure("temperate", "Winter");
  const summer = measure("temperate", "Summer");
  assert.ok((winter.temperature > -2) && (winter.temperature < 6), `winter ${winter.temperature}`);
  assert.ok((summer.temperature > 19) && (summer.temperature < 26), `summer ${summer.temperature}`);
  assert.ok((winter.wet > .3) && (winter.wet < .5), `winter wet ${winter.wet}`);
  assert.ok((summer.wet > .22) && (summer.wet < .42), `summer wet ${summer.wet}`);
  assert.equal(summer.snow, 0);
  assert.ok((winter.snow > .05) && (winter.snow < .35), `snow ${winter.snow}`);
  assert.ok((winter.fog > .005) && (winter.fog < .1), `fog ${winter.fog}`);
  assert.ok(measure("arctic", "Winter").snow > .2);
  assert.ok(measure("desert", "Summer").wet < .06);
  assert.ok(measure("desert", "Summer").heat > .5);
  assert.ok(measure("tropical", "Summer").wet > .5);
  assert.ok(measure("tropical", "Winter").wet < .35);
});

test("weather changes softly from day to day", () => {
  const calendar = useCalendar("golarion");
  for ( const climate of Object.keys(CLIMATES) ) {
    for ( let day = 0; day < 3000; day++ ) {
      const [a, b] = [0, 1].map(i => generateWeather(calendar, day + i, climate, "s").temperature);
      assert.ok(Math.abs(a - b) <= 12, `${climate} day ${day}: ${a} to ${b}`);
    }
  }
});

test("the GM's changes", async () => {
  useCalendar("golarion");
  const before = getWeather(5);
  await setWeather(5, { type: "blizzard" }, { days: 3 });
  assert.deepEqual([5, 6, 7].map(day => getWeather(day).type), ["blizzard", "blizzard", "blizzard"]);
  assert.ok(getWeather(5).temperature <= 0);
  await setWeather(5, { type: "clear", temperature: 21 });
  assert.equal(getWeather(5).temperature, 21);
  await setWeather(5, { roll: true });
  assert.ok(getWeather(5).changed);
  await setWeather(5, null, { days: 3 });
  assert.deepEqual(getWeather(5), before);
  assert.deepEqual(settings.weatherOverrides, {});
  await setWeather(0, { type: "rain" }, { days: 1200 });
  assert.equal(Object.keys(settings.weatherOverrides).length, 1000);
  settings.weatherOverrides = {};
  assert.equal(formatTemperature(20), "20 °C");
  settings.temperatureUnit = "f";
  assert.equal(formatTemperature(20), "68 °F");
  resetSettings();
});

/* -------------------------------------------- */

const event = (start, repeat = {}, other = {}) => new EventData({ start, repeat, ...other }, { strict: true });
const dates = (calendar, days) => days.map(day => {
  const { year, month, day: d } = timeToDate(calendar, dayStart(calendar, day));
  return `${year}-${month}-${d}`;
});

test("events: once, daily, weekly, monthly, yearly", () => {
  const calendar = useCalendar("golarion");
  const range = (from, to) => [dateToDay(calendar, from), dateToDay(calendar, to)];
  const start = { year: 4724, month: 1, day: 31 };
  const year = range({ year: 4724, month: 1, day: 1 }, { year: 4724, month: 12, day: 31 });
  const list = (repeat, [from, to] = year, s = start) => dates(calendar, getOccurrences(calendar, event(s, repeat), from, to));
  assert.deepEqual(list({}), ["4724-1-31"]);
  assert.equal(list({ unit: "day" }).length, 336);
  assert.deepEqual(list({ unit: "day", every: 100 }), ["4724-1-31", "4724-5-10", "4724-8-18", "4724-11-26"]);
  assert.deepEqual(list({ unit: "week", every: 2 }).slice(0, 2), ["4724-1-31", "4724-2-14"]);
  assert.deepEqual(list({ unit: "month" }).slice(0, 4), ["4724-1-31", "4724-2-29", "4724-3-31", "4724-4-30"]);
  assert.deepEqual(list({ unit: "month", every: 5 }), ["4724-1-31", "4724-6-30", "4724-11-30"]);
  assert.deepEqual(list({ unit: "month", every: 5 }, range({ year: 4725, month: 1, day: 1 }, { year: 4725, month: 6, day: 1 })),
    ["4725-4-30"]);
  const years = range({ year: 4700, month: 1, day: 1 }, { year: 4732, month: 12, day: 31 });
  assert.deepEqual(list({ unit: "year", every: 3 }, years, { year: 4724, month: 2, day: 29 }),
    ["4724-2-29", "4727-2-28", "4730-2-28"]);
  assert.deepEqual(list({ unit: "month", until: { year: 4724, month: 3, day: 1 } }), ["4724-1-31", "4724-2-29"]);
  assert.equal(isValidDate(calendar, { year: 4725, month: 2, day: 29 }), false);
  assert.equal(isValidDate(calendar, { year: 4724, month: 2, day: 29 }), true);
});

test("events: the result doesn't depend on the range asked for", () => {
  for ( const id of ["golarion", "harptos", "greyhawk", "cerilia", "athas"] ) {
    const calendar = useCalendar(id);
    const year = calendar.years.yearZero;
    for ( const unit of ["day", "week", "month", "year", "moon"] ) {
      for ( const every of [1, 2, 3] ) {
        for ( const month of [1, 2] ) {
          const e = event({ year, month, day: 1 }, { unit, every });
          const all = getOccurrences(calendar, e, -50, 900);
          const parts = [];
          for ( let from = -50; from <= 900; from += 41 ) parts.push(...getOccurrences(calendar, e, from, Math.min(from + 40, 900)));
          assert.deepEqual(parts, all, `${id}: every ${every} ${unit} from month ${month}`);
          assert.ok(all.length, `${id}: every ${every} ${unit} from month ${month}`);
        }
      }
    }
  }
});

test("events: tendays and festivals", () => {
  const harptos = useCalendar("harptos");
  const warhammer = useCalendar("warhammer");
  const market = event({ year: 2522, month: 3, day: 33 }, { unit: "week" });
  assert.deepEqual(dates(warhammer, getOccurrences(warhammer, market, 0, 85)), ["2522-3-33", "2522-5-8", "2522-5-16"]);
  useCalendar("harptos");
  const weekly = event({ year: 1501, month: 1, day: 3 }, { unit: "week" });
  assert.deepEqual(dates(harptos, getOccurrences(harptos, weekly, 0, 60)),
    ["1501-1-3", "1501-1-13", "1501-1-23", "1501-2-3", "1501-2-13", "1501-2-23"]);
  const greyhawk = useCalendar("greyhawk");
  const monthly = event({ year: 576, month: 2, day: 5 }, { unit: "month" });
  assert.deepEqual(dates(greyhawk, getOccurrences(greyhawk, monthly, 0, 150)),
    ["576-2-5", "576-3-5", "576-4-5", "576-6-5", "576-7-5"]);
});

test("events: full moons", () => {
  const calendar = useCalendar("greyhawk");
  const full = event({ year: 576, month: 1, day: 1 }, { unit: "moon", moon: 1 });
  const days = getOccurrences(calendar, full, 0, 720);
  assert.equal(days.length, 8);
  for ( const day of days ) assert.ok(moonOnDay(calendar, calendar.moons[1], day).isFull);
  assert.equal(getOccurrences(calendar, event({ year: 576, month: 1, day: 1 }, { unit: "moon", moon: 9 }), 0, 10).length, 1);
});
