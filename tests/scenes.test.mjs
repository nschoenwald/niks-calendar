/** Darkness of scenes: following the time, and giving back what the scene had before. */
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { resetSettings, useCalendar } from "./setup.mjs";
import { dateToTime } from "../scripts/calendar/dates.js";

globalThis._del ??= Symbol("delete");
globalThis.CONFIG.weatherEffects = {};
const { getSceneUpdates, onPreCreateScene } = await import("../scripts/scene/apply.js");

const LEVEL = "environment.darknessLevel";
const PREVIOUS = "flags.niks-calendar.previousDarkness";

function createScene(id, { level = 0, globalLight = true, locked = false, active = true, flags = {} } = {}) {
  return {
    id, active, weather: "", flags,
    environment: { darknessLevel: level, darknessLock: locked, globalLight: { enabled: globalLight } },
    getFlag(_scope, key) { return this.flags[key]; }
  };
}

/** Do what Foundry does with the updates. */
function applyUpdates() {
  const updates = getSceneUpdates();
  for ( const update of updates ) {
    const scene = game.scenes.find(s => s.id === update._id);
    if ( LEVEL in update ) scene.environment.darknessLevel = update[LEVEL];
    if ( update[PREVIOUS] === _del ) delete scene.flags.previousDarkness;
    else if ( PREVIOUS in update ) scene.flags.previousDarkness = update[PREVIOUS];
  }
  return updates.length;
}

const levels = () => game.scenes.map(scene => scene.environment.darknessLevel);

function setHour(hour) {
  const { calendar } = game.time;
  game.time.worldTime = dateToTime(calendar, { year: calendar.years.yearZero, month: 3, day: 21, hour });
}

beforeEach(() => {
  resetSettings({ darkness: true, nightDarkness: .7, moonlight: false, weatherEffects: false });
  useCalendar("simple");
  game.users = [];
  setHour(0);
});

test("turning the setting off gives every scene its own darkness back", () => {
  game.scenes = [createScene("day"), createScene("dim", { level: .3 }), createScene("dungeon", { level: .5, globalLight: false })];
  applyUpdates();
  assert.deepEqual(levels(), [.7, .7, .5]);
  game.scenes[1].active = false;
  game.settings.set("", "darkness", false);
  applyUpdates();
  assert.deepEqual(levels(), [0, .3, .5]);
  assert.ok(game.scenes.every(scene => !("previousDarkness" in scene.flags)));
  assert.equal(applyUpdates(), 0);
});

test("the darkness from before is kept through several days", () => {
  game.scenes = [createScene("dim", { level: .3 })];
  for ( const hour of [0, 12, 23, 6, 0] ) { setHour(hour); applyUpdates(); }
  assert.equal(game.scenes[0].flags.previousDarkness, .3);
});

test("a scene set to No, or without Global Illumination, goes back as well", () => {
  game.scenes = [createScene("no"), createScene("light")];
  applyUpdates();
  game.scenes[0].flags.darkness = "no";
  game.scenes[1].environment.globalLight.enabled = false;
  applyUpdates();
  assert.deepEqual(levels(), [0, 0]);
});

test("a locked scene stays as it is until it is unlocked", () => {
  game.scenes = [createScene("locked")];
  applyUpdates();
  game.scenes[0].environment.darknessLock = true;
  game.settings.set("", "darkness", false);
  assert.equal(applyUpdates(), 0);
  game.scenes[0].environment.darknessLock = false;
  applyUpdates();
  assert.deepEqual(levels(), [0]);
});

test("a copy of a dark scene starts with the scene's own darkness", () => {
  let changes;
  onPreCreateScene({ updateSource: data => changes = data }, { flags: { "niks-calendar": { previousDarkness: 0 } } });
  assert.deepEqual(changes, { [LEVEL]: 0, [PREVIOUS]: _del });
});
