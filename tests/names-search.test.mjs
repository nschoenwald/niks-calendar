/** Renamed calendars, and the list of events. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { getDnd5eCalendars, resetSettings, settings, useCalendar } from "./setup.mjs";
import { dateToDay, dayStart, describeDate, timeToDate } from "../scripts/calendar/dates.js";
import { SHIPPED, SUBSTITUTES, copyCalendar, saveCalendar } from "../scripts/calendar/registry.js";

foundry.applications = { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: Base => Base } };
const { default: EventData } = await import("../scripts/events/event-data.js");
const { getOccurrences } = await import("../scripts/events/repeat.js");
const { findOccurrence, matches, plainText, simplify } = await import("../scripts/events/search.js");
const { renameCalendar } = await import("../scripts/apps/calendar-names.js");
CONFIG.DND5E = { calendar: { calendars: getDnd5eCalendars() } };
const ALL = [...Object.keys(SHIPPED), ...Object.keys(SUBSTITUTES), "greyhawk"];

test("a renamed copy of every calendar has the same dates", async () => {
  resetSettings();
  for ( const id of ALL ) {
    const copy = copyCalendar(id);
    renameCalendar(copy, { name: `My ${id}`, months: { 0: { name: " Frostmoon " }, 1: { name: "" } }, moons: { 0: { color: "#ff0000" } } });
    const own = await saveCalendar(copy);
    const before = useCalendar(id);
    const after = useCalendar(own);
    assert.equal(after.months.values[0].name, "Frostmoon");
    if ( after.moons.length ) assert.equal(String(after.moons[0].color), "#ff0000");
    for ( let day = -800; day < 800; day += 13 ) {
      assert.deepEqual(timeToDate(after, dayStart(after, day)), timeToDate(before, dayStart(before, day)));
      assert.equal(describeDate(after, dayStart(after, day)).weekday, describeDate(before, dayStart(before, day)).weekday);
    }
  }
  resetSettings();
});

test("renaming again changes the same calendar, names are unique, new weekday names are shown", async () => {
  resetSettings();
  const id = await saveCalendar({ ...copyCalendar("athas"), name: "Mine" });
  const copy = renameCalendar(copyCalendar(id), { name: "Mine", days: { 0: { name: "Sunrest" } } });
  assert.equal(await saveCalendar(copy, id), id);
  assert.deepEqual(Object.keys(settings.customCalendars), [id]);
  assert.equal(useCalendar(id).numberedWeekdays, false);
  await assert.rejects(saveCalendar({ ...copyCalendar("simple"), name: "Mine" }), /already/);
  resetSettings();
});

const event = (calendar, day, data = {}) => {
  const { year, month, day: d } = timeToDate(calendar, dayStart(calendar, day));
  return new EventData({ start: { year, month, day: d }, ...data });
};

test("the next time of an event is the same as in the calendar", () => {
  for ( const id of ["gregorian", "harptos", "greyhawk", "warhammer", "traveller"] ) {
    const calendar = useCalendar(id);
    for ( const unit of ["day", "week", "month", "year", "moon"] ) {
      if ( (unit === "moon") && !calendar.moons.length ) continue;
      for ( const every of [1, 3] ) {
        const data = event(calendar, 40, { repeat: { unit, every } });
        const all = getOccurrences(calendar, data, 0, 6000);
        for ( const today of [0, 40, 41, 77, 500, 1234] ) {
          const expected = all.find(day => day >= today);
          assert.deepEqual(findOccurrence(calendar, data, today), { day: expected, isPast: false }, `${id} ${unit} ${every} ${today}`);
        }
      }
    }
  }
});

test("past and running events", () => {
  const calendar = useCalendar("gregorian");
  assert.deepEqual(findOccurrence(calendar, event(calendar, 10, { days: 3 }), 12), { day: 10, isPast: false });
  assert.deepEqual(findOccurrence(calendar, event(calendar, 10, { days: 3 }), 13), { day: 10, isPast: true });
  const until = timeToDate(calendar, dayStart(calendar, 30));
  const weekly = event(calendar, 10, { repeat: { unit: "week", until: { year: until.year, month: until.month, day: until.day } } });
  assert.deepEqual(findOccurrence(calendar, weekly, 20), { day: 24, isPast: false });
  assert.deepEqual(findOccurrence(calendar, weekly, 2000), { day: 24, isPast: true });
  assert.equal(dateToDay(calendar, weekly.start), 10);
});

test("search ignores accents, upper case, HTML and the order of words", () => {
  const text = simplify(`Fête d'été ${plainText("<p>Der <strong>König</strong>&nbsp;kommt</p>")}`);
  assert.ok(matches(text, "konig fete"));
  assert.ok(matches(text, "KÖNIG kommt"));
  assert.ok(!matches(text, "strong"));
  assert.ok(!matches(text, "konig geht"));
});
