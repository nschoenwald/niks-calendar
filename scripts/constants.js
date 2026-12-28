export const MODULE_ID = "niks-calendar";

/** Key of the module's own data in the options of a world time change. */
export const TIME_OPTIONS = "niksCalendar";

export const SETTINGS = {
  // World
  calendar: "calendar",
  customCalendars: "customCalendars",
  daylight: "daylight",
  defaultDock: "defaultDock",
  playerView: "playerView",
  darkness: "darkness",
  nightDarkness: "nightDarkness",
  moonlight: "moonlight",
  climate: "climate",
  weatherEffects: "weatherEffects",
  weatherSeed: "weatherSeed",
  weatherOverrides: "weatherOverrides",
  clockRunning: "clockRunning",
  clockSpeed: "clockSpeed",
  setupDone: "setupDone",
  // User
  barVisible: "barVisible",
  hideWithoutPlayers: "hideWithoutPlayers",
  showMoons: "showMoons",
  showClock: "showClock",
  opacity: "opacity",
  dock: "dock",
  steps: "steps",
  clickMode: "clickMode",
  combatMode: "combatMode",
  temperatureUnit: "temperatureUnit"
};

export const FLAGS = {
  event: "event",
  journal: "isCalendar",
  sceneDarkness: "darkness",
  sceneWeather: "weather",
  sceneClimate: "climate",
  previousWeather: "previousWeather",
  previousDarkness: "previousDarkness"
};

/** Setting value: use the calendar the game system set up. */
export const SYSTEM_CALENDAR = "system";

/** Units a time step can have, smallest first. */
export const STEP_UNITS = ["minute", "hour", "day", "week", "month", "year"];

export const DEFAULT_STEPS = [
  { value: 10, unit: "minute" },
  { value: 1, unit: "hour" },
  { value: 8, unit: "hour" },
  { value: 1, unit: "day" }
];

export const MAX_STEPS = 6;

/** Modules that replace the world calendar too. */
export const CONFLICTING_MODULES = ["simple-timekeeping", "calendaria"];

/** Module setting, short. */
export const getSetting = key => game.settings.get(MODULE_ID, key);
export const setSetting = (key, value) => game.settings.set(MODULE_ID, key, value);
