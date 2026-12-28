/** Pathfinder 2e: the calendar shows the same dates as the system's own clock. */
import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { resetSettings, settings, useCalendar } from "./setup.mjs";
import { dateToTime, dayNumber, dayStart, formatDate, formatTime, secondOfDay, timeToDate } from "../scripts/calendar/dates.js";
import { copyCalendar, exportCalendar, importCalendar, saveCalendar } from "../scripts/calendar/registry.js";
import { moonOnDay } from "../scripts/calendar/moons.js";
import { chooseAdapter } from "../scripts/systems/index.js";
import { getCrossings } from "../scripts/time/crossings.js";
import { stepToNext, toSunEvent } from "../scripts/time/steps.js";

const OFFSETS = { AR: 2700, IC: 5200, AG: -1700, AD: -95, CE: 0 };
const WEEKDAYS = {
  AR: ["Sunday", "Moonday", "Toilday", "Wealday", "Oathday", "Fireday", "Starday"],
  AG: ["Seventhday", "Firstday", "Seconday", "Thirday", "Fourthday", "Fifthday", "Sixthday"]
};
WEEKDAYS.IC = WEEKDAYS.AR;

const clock = (dateTheme, worldCreatedOn) => {
  settings.worldClock = { dateTheme, worldCreatedOn, dawnTime: { hour: 4, minute: 58 }, duskTime: { hour: 18, minute: 34 } };
};

beforeEach(() => {
  resetSettings();
  game.system = { id: "pf2e" };
  CONFIG.PF2E = { worldClock: Object.fromEntries(Object.entries(OFFSETS).map(([k, yearOffset]) => [k, { yearOffset }])) };
  chooseAdapter();
});
afterEach(() => {
  game.system = { id: "test" };
  chooseAdapter();
});

for ( const theme of Object.keys(OFFSETS) ) {
  test(`${theme}: same date, weekday and time as the system's clock`, () => {
    for ( const created of ["2025-03-04T17:23:45.123Z", "2024-02-29T23:59:59.999Z", "2023-12-31T00:00:00.000Z", "2024-01-01T01:30:00.000+02:00"] ) {
      clock(theme, created);
      const calendar = useCalendar("system");
      for ( let time = -4e10; time < 1e10; time += 86400 * 97.37 ) {
        time = Math.round(time);
        // How the system does it, with Luxon in UTC
        const real = new Date(Date.parse(created) + (time * 1000));
        const date = timeToDate(calendar, time);
        assert.deepEqual(date, {
          year: real.getUTCFullYear() + OFFSETS[theme], month: real.getUTCMonth() + 1, day: real.getUTCDate(),
          hour: real.getUTCHours(), minute: real.getUTCMinutes(), second: real.getUTCSeconds()
        }, `${created} ${time}`);
        assert.equal(calendar.timeToComponents(time).dayOfWeek, (real.getUTCDay() + 6) % 7);
        if ( theme in WEEKDAYS ) assert.ok(formatDate(calendar, time).startsWith(WEEKDAYS[theme][real.getUTCDay()]));
        assert.equal(dateToTime(calendar, date), time);
        assert.equal(dayStart(calendar, dayNumber(calendar, time)) + secondOfDay(calendar, time), time);
      }
    }
  });
}

test("the moon is the real one in every theme", () => {
  const phases = Object.keys(OFFSETS).filter(theme => theme !== "AG").map(theme => {
    clock(theme, "2025-03-04T17:23:45.123Z");
    const calendar = useCalendar("system");
    return moonOnDay(calendar, calendar.moons[0], dayNumber(calendar, 0)).illumination;
  });
  assert.equal(phases[0], phases[1]);
  assert.equal(phases[2], phases[3]);
});

test("steps, dawn and midnight in a world that began in the middle of a day", () => {
  clock("AR", "2025-03-04T17:23:45.123Z");
  settings.daylight = "fixed";
  const calendar = useCalendar("system");
  assert.equal(formatTime(calendar, 0), "17:23");
  assert.equal(formatTime(calendar, stepToNext(calendar, 0, { value: 10, unit: "minute" })), "17:30");
  const midnight = stepToNext(calendar, 0, { value: 1, unit: "day" });
  assert.deepEqual(timeToDate(calendar, midnight), { year: 4725, month: 3, day: 5, hour: 0, minute: 0, second: 0 });
  const dawn = toSunEvent(calendar, 0, "dawn");
  assert.equal(formatTime(calendar, dawn), "04:58");
  assert.equal(formatTime(calendar, toSunEvent(calendar, 0, "dusk")), "18:34");
  const { dawn: dawns, dusk, midnight: midnights } = getCrossings(calendar, 0, dawn);
  assert.deepEqual([dawns, dusk, midnights], [1, 1, 1]);
});

test("durations don't start in the middle of a year", () => {
  clock("AR", "2025-03-04T17:23:45.123Z");
  const calendar = useCalendar("system", 5000);
  const short = ({ year, day, hour, minute, second }) => [year, day, hour, minute, second];
  assert.deepEqual(short(calendar.difference(5000 + 3725)), [0, 0, 1, 2, 5]);
  const [a, b] = [calendar.timeToComponents(100), calendar.timeToComponents(160)];
  assert.deepEqual(short(calendar.difference(b, a)), [0, 0, 0, 1, 0]);
  assert.deepEqual(calendar.add(a, { minute: 1 }), b);
  assert.deepEqual(calendar.add(100, 60), b);
  CONFIG.time.formatters = { ago: (_c, components) => components.second, timestamp: (_c, components) => components.year };
  assert.equal(calendar.format(30, "ago"), 30);
  assert.equal(calendar.format(30), 0);
});

test("a copy keeps the date, a file starts at the beginning of a year", async () => {
  clock("AR", "2025-03-04T17:23:45.123Z");
  const before = timeToDate(useCalendar("system"), 12345);
  const copy = await saveCalendar({ ...copyCalendar("system"), name: "Copy" });
  assert.deepEqual(timeToDate(useCalendar(copy), 12345), before);
  const imported = await importCalendar(exportCalendar("system"));
  assert.deepEqual(timeToDate(useCalendar(imported), 0), { year: 4725, month: 1, day: 1, hour: 0, minute: 0, second: 0 });
});

test("a new world has no date of creation yet", () => {
  clock("AR", null);
  assert.equal(timeToDate(useCalendar("system"), 0).year, new Date().getUTCFullYear() + 2700);
});

test("scenes the system darkens itself are left alone", async () => {
  globalThis._del ??= Symbol("delete");
  CONFIG.weatherEffects = {};
  const { getSceneUpdates } = await import("../scripts/scene/apply.js");
  clock("AR", "2025-03-04T00:00:00.000Z");
  Object.assign(settings, { darkness: true, nightDarkness: .7, moonlight: false, weatherEffects: false });
  useCalendar("system");
  game.users = [];
  const scene = (id, { synced = false, saved = true, flags = {} } = {}) => ({
    id, active: true, weather: "", darknessSyncedToTime: synced,
    // Rules-based vision turns Global Illumination on without saving it.
    environment: { darknessLevel: 0, darknessLock: false, globalLight: { enabled: true } },
    _source: { environment: { globalLight: { enabled: saved } } },
    getFlag: (_scope, key) => flags[key]
  });
  game.scenes = [
    scene("ours"), scene("system", { synced: true }), scene("before", { synced: true, flags: { previousDarkness: .1 } }),
    scene("dungeon", { saved: false })
  ];
  assert.deepEqual(getSceneUpdates(), [
    { _id: "ours", "environment.darknessLevel": .7, "flags.niks-calendar.previousDarkness": 0 },
    { _id: "before", "flags.niks-calendar.previousDarkness": _del }
  ]);
});
