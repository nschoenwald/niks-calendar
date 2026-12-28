/** Keeps darkness and weather effects of scenes up to date. Only the active GM's client writes. */
import { FLAGS, MODULE_ID, SETTINGS, getSetting } from "../constants.js";
import { getDarkness } from "../calendar/daylight.js";
import { dayNumber } from "../calendar/dates.js";
import { CLIMATES, NO_CLIMATE, WEATHER_TYPES } from "../weather/climates.js";
import { adapter } from "../systems/index.js";
import { getWeather } from "../weather/overrides.js";

/** Smaller differences aren't visible and not worth an update for everyone. */
const MIN_CHANGE = .02;
const ANIMATION_MS = 3000;

/** Yes and No decide, otherwise it depends on whether the scene is outdoors, usually by its Global Illumination. */
function follows(scene, flag) {
  const choice = scene.getFlag(MODULE_ID, flag);
  if ( choice === "yes" ) return true;
  return (choice !== "no") && adapter.isOutdoors(scene);
}

/** The climate of a scene, or the world's. */
export function getClimate(scene) {
  const own = scene?.getFlag(MODULE_ID, FLAGS.sceneClimate);
  return (own in CLIMATES) || (own === NO_CLIMATE) ? own : getSetting(SETTINGS.climate);
}

/** @returns {number|null}  The darkness level a scene should have, or null if it isn't up to this module */
export function getSceneDarkness(scene) {
  if ( !getSetting(SETTINGS.darkness) || scene.environment.darknessLock || !follows(scene, FLAGS.sceneDarkness) ) return null;
  return getDarkness(game.time.calendar, game.time.worldTime, {
    maximum: getSetting(SETTINGS.nightDarkness), moonlight: getSetting(SETTINGS.moonlight)
  });
}

function getDarknessChange(scene, isVisible) {
  const previous = scene.getFlag(MODULE_ID, FLAGS.previousDarkness);
  if ( adapter.controlsDarkness(scene) ) {
    // The system writes the level now, so there is nothing to give back.
    return previous === undefined ? null : { [`flags.${MODULE_ID}.${FLAGS.previousDarkness}`]: _del };
  }
  const current = scene.environment.darknessLevel;
  const level = getSceneDarkness(scene);
  if ( level === null ) {
    // Give back the darkness the scene had before. A locked one stays as it is until it is unlocked.
    if ( (previous === undefined) || scene.environment.darknessLock ) return null;
    return { "environment.darknessLevel": previous, [`flags.${MODULE_ID}.${FLAGS.previousDarkness}`]: _del };
  }
  if ( !isVisible ) return null;
  const difference = Math.abs(level - current);
  // Full day and full night are always reached exactly.
  const isEnd = [0, getSetting(SETTINGS.nightDarkness)].includes(level);
  if ( (difference < MIN_CHANGE) && !(isEnd && (difference > .001)) ) return null;
  const change = { "environment.darknessLevel": level };
  if ( previous === undefined ) change[`flags.${MODULE_ID}.${FLAGS.previousDarkness}`] = current;
  return change;
}

function getEffectChange(scene, isVisible) {
  const previous = scene.getFlag(MODULE_ID, FLAGS.previousWeather);
  if ( !getSetting(SETTINGS.weatherEffects) || !follows(scene, FLAGS.sceneWeather) ) {
    // Give back the effect the scene had before.
    if ( previous === undefined ) return null;
    return { weather: previous, [`flags.${MODULE_ID}.${FLAGS.previousWeather}`]: _del };
  }
  if ( !isVisible ) return null;
  const { calendar, worldTime } = game.time;
  const weather = getWeather(dayNumber(calendar, worldTime), getClimate(scene));
  let effect = weather ? WEATHER_TYPES[weather.type].effect : "";
  if ( (effect === "rain") && (weather.precipitation === "heavy") ) effect = "rainStorm";
  if ( !(effect in CONFIG.weatherEffects) ) effect = "";
  const change = {};
  if ( effect !== scene.weather ) change.weather = effect;
  if ( previous === undefined ) change[`flags.${MODULE_ID}.${FLAGS.previousWeather}`] = scene.weather;
  return foundry.utils.isEmpty(change) ? null : change;
}

/**
 * The changes all scenes need now. Only scenes somebody can see follow the time and the weather. Scenes that don't
 * follow anymore get their former values back, whether somebody sees them or not.
 */
export function getSceneUpdates() {
  const viewed = new Set(game.users.filter(user => user.active).map(user => user.viewedScene));
  const updates = [];
  for ( const scene of game.scenes ) {
    const isVisible = scene.active || viewed.has(scene.id);
    const change = { ...getDarknessChange(scene, isVisible), ...getEffectChange(scene, isVisible) };
    if ( !foundry.utils.isEmpty(change) ) updates.push({ _id: scene.id, ...change });
  }
  return updates;
}

async function update() {
  if ( !game.user.isActiveGM ) return;
  const updates = getSceneUpdates();
  if ( updates.length ) await getDocumentClass("Scene").updateDocuments(updates, { animateDarkness: ANIMATION_MS });
}

/** Bring the visible scenes up to date. Several calls in a row become one. */
export const updateScenes = foundry.utils.debounce(update, 100);

/** Copies of a scene start with its own darkness and weather effect, not with the ones from this module. */
export function onPreCreateScene(scene, data) {
  const flags = data.flags?.[MODULE_ID] ?? {};
  const changes = {};
  if ( FLAGS.previousWeather in flags ) {
    changes.weather = flags[FLAGS.previousWeather];
    changes[`flags.${MODULE_ID}.${FLAGS.previousWeather}`] = _del;
  }
  if ( FLAGS.previousDarkness in flags ) {
    changes["environment.darknessLevel"] = flags[FLAGS.previousDarkness];
    changes[`flags.${MODULE_ID}.${FLAGS.previousDarkness}`] = _del;
  }
  if ( !foundry.utils.isEmpty(changes) ) scene.updateSource(changes);
}
