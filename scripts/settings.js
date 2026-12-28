import { DEFAULT_STEPS, MODULE_ID, SETTINGS, SYSTEM_CALENDAR } from "./constants.js";
import SetupApp from "./apps/setup.js";
import StepsApp from "./apps/steps.js";
import { NO_CLIMATE } from "./weather/climates.js";

const choices = map => Object.fromEntries(Object.entries(map).map(([key, name]) => [key, `NCAL.Settings.Choice.${name}`]));

/**
 * @param {object} on    What to do when a setting changes
 * @param {() => void} on.calendar   The calendar itself is a different one
 * @param {() => void} on.bar        The bar has to be drawn again
 * @param {() => void} on.scenes     Darkness or weather effects
 * @param {() => void} on.weather    The weather is a different one
 * @param {() => void} on.clock      The clock was started or stopped
 */
export function registerSettings(on) {
  const register = (key, scope, options) => {
    const text = key.charAt(0).toUpperCase() + key.slice(1);
    game.settings.register(MODULE_ID, SETTINGS[key], {
      scope, config: true, name: `NCAL.Settings.${text}.Name`,
      ...(["barVisible", "combatMode", "temperatureUnit"].includes(key) ? {} : { hint: `NCAL.Settings.${text}.Hint` }),
      ...options
    });
  };
  const hidden = (key, scope, options) => {
    game.settings.register(MODULE_ID, SETTINGS[key], { scope, config: false, ...options });
  };

  game.settings.registerMenu(MODULE_ID, "setup", {
    name: "NCAL.Setup.Menu.Name", label: "NCAL.Setup.Menu.Label", hint: "NCAL.Setup.Menu.Hint",
    icon: "fa-solid fa-calendar-days", type: SetupApp, restricted: true
  });
  game.settings.registerMenu(MODULE_ID, "steps", {
    name: "NCAL.Steps.Title", label: "NCAL.Bar.EditSteps", hint: "NCAL.Steps.MenuHint",
    icon: "fa-solid fa-forward-step", type: StepsApp, restricted: true
  });

  // The settings window shows them in this order
  // For everyone: time, scenes, bar
  register("playerView", "world", { type: String, default: "exact", choices: choices({ exact: "Exact", part: "Part", date: "Date" }), onChange: on.bar });
  register("clockSpeed", "world", {
    type: new foundry.data.fields.NumberField({ required: true, nullable: false, min: 1, max: 3600, integer: true, initial: 1 })
  });
  register("daylight", "world", { type: String, default: "seasonal", choices: choices({ seasonal: "Seasonal", fixed: "Fixed" }), onChange: on.calendar });
  register("darkness", "world", { type: Boolean, default: false, onChange: on.scenes });
  register("nightDarkness", "world", {
    type: new foundry.data.fields.NumberField({ required: true, nullable: false, min: .1, max: 1, step: .05, initial: .7 }),
    onChange: on.scenes
  });
  register("moonlight", "world", { type: Boolean, default: false, onChange: on.scenes });
  register("weatherEffects", "world", { type: Boolean, default: false, onChange: on.scenes });
  register("defaultDock", "world", { type: String, default: "top", choices: choices({ top: "Top", bottom: "Bottom" }), onChange: on.bar });

  // For each user: when the bar shows, how it looks, what is on it, controls for GMs
  register("barVisible", "user", { type: Boolean, default: true, onChange: on.bar });
  register("combatMode", "user", { type: String, default: "hide", choices: choices({ small: "Small", hide: "HideBar", keep: "Keep" }), onChange: on.bar });
  register("hideWithoutPlayers", "user", { type: Boolean, default: false, onChange: on.bar });
  register("opacity", "user", {
    type: new foundry.data.fields.NumberField({ required: true, nullable: false, min: .2, max: 1, step: .05, initial: 1 }),
    onChange: on.bar
  });
  register("showMoons", "user", { type: Boolean, default: true, onChange: on.bar });
  register("temperatureUnit", "user", { type: String, default: "c", choices: choices({ c: "Celsius", f: "Fahrenheit" }), onChange: on.bar });
  register("showClock", "user", { type: Boolean, default: true, onChange: on.bar });
  register("clickMode", "user", { type: String, default: "by", choices: choices({ by: "By", next: "Next" }), onChange: on.bar });
  hidden("dock", "user", { type: String, default: "", onChange: on.bar });
  hidden("steps", "user", { type: Array, default: DEFAULT_STEPS, onChange: on.bar });

  // Set in the module's own windows
  hidden("calendar", "world", { type: String, default: SYSTEM_CALENDAR, onChange: on.calendar });
  hidden("customCalendars", "world", { type: Object, default: {}, onChange: on.calendar });
  hidden("climate", "world", { type: String, default: NO_CLIMATE, onChange: on.weather });
  hidden("weatherSeed", "world", { type: String, default: "", onChange: on.weather });
  hidden("weatherOverrides", "world", { type: Object, default: {}, onChange: on.weather });
  hidden("clockRunning", "world", { type: Boolean, default: false, onChange: on.clock });
  hidden("setupDone", "world", { type: Boolean, default: false });
}

