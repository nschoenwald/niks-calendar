import { MODULE_ID, SETTINGS, SYSTEM_CALENDAR, getSetting, setSetting } from "../constants.js";
import { adapter } from "../systems/index.js";
import { NiksCalendarMixin } from "./mixin.js";
import extras from "./data/extras.js";
import astramark from "./data/astramark.js";
import athas from "./data/athas.js";
import barovia from "./data/barovia.js";
import cerilia from "./data/cerilia.js";
import drakkenheim from "./data/drakkenheim.js";
import exandria from "./data/exandria.js";
import forbiddenLands from "./data/forbidden-lands.js";
import golarionImperial from "./data/golarion-imperial.js";
import golarion from "./data/golarion.js";
import gregorian from "./data/gregorian.js";
import greyhawkClassic from "./data/greyhawk-classic.js";
import harptos from "./data/harptos.js";
import hijri from "./data/hijri.js";
import khorvaire from "./data/khorvaire.js";
import krynnElven from "./data/krynn-elven.js";
import krynn from "./data/krynn.js";
import mystara from "./data/mystara.js";
import pactStandard from "./data/pact-standard.js";
import renescara from "./data/renescara.js";
import simple from "./data/simple.js";
import traveller from "./data/traveller.js";
import warhammer from "./data/warhammer.js";

/** Calendars that ship with the module, by id. */
export const SHIPPED = {
  gregorian,
  hijri,
  simple,
  golarion,
  "golarion-imperial": golarionImperial,
  "pact-standard": pactStandard,
  "greyhawk-classic": greyhawkClassic,
  barovia,
  krynn,
  "krynn-elven": krynnElven,
  athas,
  mystara,
  cerilia,
  exandria,
  warhammer,
  drakkenheim,
  "forbidden-lands": forbiddenLands,
  traveller,
  astramark,
  renescara
};

/** Only for systems that don't bring these calendars themselves, like dnd5e does. */
export const SUBSTITUTES = { harptos, khorvaire };

const FILE_TYPE = "niks-calendar";

/** Calendars other modules registered through the API. */
const registered = new Map();

/** What the game system configured, before this module changed anything. */
const original = {};

/** Finished classes per base class, so that dnd5e's Harptos calendar keeps its own formatters. */
const classes = new Map();

function getClass(Base) {
  if ( !classes.has(Base) ) classes.set(Base, NiksCalendarMixin(Base));
  return classes.get(Base);
}

/** Remember the system's calendar. Runs in `init`, after the system's own `init`. */
export function captureSystemCalendar() {
  Object.assign(original, {
    config: CONFIG.time.worldCalendarConfig,
    class: CONFIG.time.worldCalendarClass,
    // dnd5e sets its general calendar class here. The class for the world can be one for a single calendar.
    baseClass: CONFIG.time.earthCalendarClass
  });
}

/** dnd5e's calendars, except its Gregorian one, which this module has with real weekdays. */
function getSystemCalendars() {
  const list = CONFIG.DND5E?.calendar?.calendars ?? [];
  return list.filter(c => c.config && !(c.value in SHIPPED));
}

/* -------------------------------------------- */

/**
 * Clean and check a calendar. Foundry's class crashes on some incomplete ones instead of reporting them.
 * @param {object} source
 * @param {typeof foundry.data.CalendarData} [Base]
 * @returns {CalendarData}
 * @throws {Error} With a message for the user
 */
export function createCalendar(source, Base = original.baseClass ?? CONFIG.time.worldCalendarClass) {
  const config = foundry.utils.deepClone(source);
  config.seasons ??= { values: [] };
  if ( !config.months?.values?.length ) throw new Error(_loc("NCAL.Errors.NoMonths"));
  if ( !config.days?.values?.length ) throw new Error(_loc("NCAL.Errors.NoWeekdays"));
  const count = config.months.values.length;
  const total = config.months.values.reduce((sum, m) => sum + Number(m.days), 0);
  if ( total !== config.days.daysPerYear ) {
    throw new Error(_loc("NCAL.Errors.YearLength", { total, expected: config.days.daysPerYear }));
  }
  if ( config.months.values.some(m => !Number.isInteger(Number(m.days)) || (m.days < 1)) ) {
    throw new Error(_loc("NCAL.Errors.MonthLength"));
  }
  const positions = [
    ...(config.festivalMonths ?? []), ...(config.festivals ?? []).map(f => f.month),
    ...(config.moons ?? []).map(m => m.full?.month)
  ];
  if ( positions.some(month => !(month >= 1) || (month > count)) ) throw new Error(_loc("NCAL.Errors.MonthPosition"));
  return new (getClass(Base))(config, { strict: true });
}

/**
 * Look up a calendar.
 * @param {string} id
 * @returns {{config: object, Base: Function}|null}
 */
function findCalendar(id) {
  const Base = original.baseClass;
  if ( id === SYSTEM_CALENDAR ) {
    const own = adapter.getCalendar();
    if ( own ) return { config: own, Base };
    // On dnd5e the setting tells which one it is, elsewhere it is Foundry's own Gregorian calendar.
    const isCore = original.config === foundry.data.SIMPLIFIED_GREGORIAN_CALENDAR_CONFIG;
    const systemId = CONFIG.DND5E?.calendar?.calendars?.find(c => c.config === original.config)?.value;
    return { config: { ...extras[isCore ? "gregorian" : systemId], ...original.config }, Base: original.class };
  }
  const custom = getSetting(SETTINGS.customCalendars)[id];
  if ( custom ) return { config: custom, Base };
  if ( registered.has(id) ) return { config: registered.get(id), Base };
  if ( id in SHIPPED ) return { config: SHIPPED[id], Base };
  const system = getSystemCalendars().find(c => c.value === id);
  if ( system ) return { config: { ...extras[id], ...system.config }, Base: system.class ?? Base };
  return id in SUBSTITUTES ? { config: SUBSTITUTES[id], Base } : null;
}

/**
 * Get a calendar as a finished object, with the world's daylight setting applied.
 * @param {string} [id]  By default the calendar chosen in the settings
 * @returns {CalendarData}
 */
export function getCalendar(id = getSetting(SETTINGS.calendar)) {
  const found = findCalendar(id);
  if ( !found ) throw new Error(_loc("NCAL.Errors.UnknownCalendar", { id }));
  const config = { ...found.config };
  if ( getSetting(SETTINGS.daylight) === "fixed" ) {
    const hours = config.days?.hoursPerDay ?? 24;
    config.daylight = { shortest: hours / 2, longest: hours / 2, winterSolstice: null, ...(hours === 24 ? adapter.getSunTimes() : null) };
  }
  return createCalendar(config, found.Base);
}

/** Tell GMs why the chosen calendar isn't used. During init there are no translations yet, so this tries again. */
function reportFallback() {
  if ( !game.user.isGM ) return;
  try {
    getCalendar();
  } catch (error) {
    ui.notifications.error("NCAL.Errors.Fallback", { format: { error: error.message } });
  }
}

/** Use the chosen calendar for the world. Falls back to the system's calendar if there is something wrong with it. */
export function applyCalendar() {
  let calendar;
  try {
    calendar = getCalendar();
  } catch (error) {
    console.error(`${MODULE_ID} | The chosen calendar can't be used.`, error);
    if ( game.ready ) reportFallback();
    else Hooks.once("ready", reportFallback);
    calendar = getCalendar(SYSTEM_CALENDAR);
  }
  CONFIG.time.worldCalendarClass = calendar.constructor;
  CONFIG.time.worldCalendarConfig = calendar.toObject();
  // During init there is no game.time yet. Foundry creates it with this configuration right after.
  game.time?.initializeCalendar();
}

/**
 * All calendars to choose from.
 * @returns {{id: string, label: string, group: string}[]}
 */
export function listCalendars() {
  const entry = (id, label, group) => ({ id, label: _loc(label), group });
  const custom = Object.entries(getSetting(SETTINGS.customCalendars));
  const byLabel = (a, b) => a.label.localeCompare(b.label, game.i18n.lang);
  const [general, settings] = [[], []];
  for ( const [id, { name }] of Object.entries(SHIPPED) ) {
    if ( ["gregorian", "hijri", "simple"].includes(id) ) general.push(entry(id, name, "NCAL.Setup.GroupGeneral"));
    else settings.push(entry(id, name, "NCAL.Setup.GroupSettings"));
  }
  const system = getSystemCalendars();
  for ( const { value, label } of system ) settings.push(entry(value, label, "NCAL.Setup.GroupSettings"));
  for ( const [id, { name }] of Object.entries(SUBSTITUTES) ) {
    if ( !system.some(c => c.value === id) ) settings.push(entry(id, name, "NCAL.Setup.GroupSettings"));
  }
  return [
    entry(SYSTEM_CALENDAR, "NCAL.Setup.FromSystem", "NCAL.Setup.GroupGeneral"),
    ...general,
    ...settings.sort(byLabel),
    ...[...registered].map(([id, { name }]) => entry(id, name, "NCAL.Setup.GroupModules")).sort(byLabel),
    ...custom.map(([id, { name }]) => entry(id, name, "NCAL.Setup.GroupOwn")).sort(byLabel)
  ];
}

/* -------------------------------------------- */
/*  Own Calendars                               */
/* -------------------------------------------- */

/**
 * Add a calendar from another module. Call it in `init` or `setup`.
 * @param {string} id
 * @param {object} config
 */
export function registerCalendar(id, config) {
  if ( !id || (id === SYSTEM_CALENDAR) ) throw new Error("A calendar needs an id of its own.");
  createCalendar(config);
  registered.set(id, foundry.utils.deepClone(config));
  if ( getSetting(SETTINGS.calendar) === id ) applyCalendar();
}

/**
 * The data of a calendar, to change and store it. Names from language files become plain text, otherwise nobody could
 * read or edit them.
 * @param {string} id
 * @returns {object}
 */
export function copyCalendar(id) {
  const { config, Base } = findCalendar(id);
  const readable = value => {
    if ( Array.isArray(value) ) return value.map(readable);
    if ( foundry.utils.getType(value) !== "Object" ) return value;
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [
      key, ["name", "abbreviation"].includes(key) && v ? _loc(v) : readable(v)
    ]));
  };
  return readable(createCalendar(config, Base).toObject());
}

/** Text of a JSON file with a calendar. */
export function exportCalendar(id = getSetting(SETTINGS.calendar)) {
  // Where the time starts only matters in this world.
  const { epoch, ...calendar } = copyCalendar(id);
  return JSON.stringify({ type: FILE_TYPE, version: 1, calendar }, null, 2);
}

/**
 * Store a calendar in the world.
 * @param {object} source
 * @param {string} [id]         The own calendar to change, otherwise a new one
 * @returns {Promise<string>}   The id of the calendar
 */
export async function saveCalendar(source, id = `own-${foundry.utils.randomID(8)}`) {
  const calendar = createCalendar(source).toObject();
  const custom = foundry.utils.deepClone(getSetting(SETTINGS.customCalendars));
  if ( Object.keys(custom).some(key => (key !== id) && (custom[key].name === calendar.name)) ) {
    throw new Error(_loc("NCAL.Errors.NameTaken", { name: calendar.name }));
  }
  custom[id] = calendar;
  await setSetting(SETTINGS.customCalendars, custom);
  return id;
}

/**
 * Store a calendar from a JSON file in the world.
 * @param {string} text
 * @returns {Promise<string>}  The id of the calendar
 */
export async function importCalendar(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(_loc("NCAL.Errors.NoJSON"));
  }
  const source = data?.type === FILE_TYPE ? data.calendar : data;
  if ( !source?.name || !source.months || !source.days ) throw new Error(_loc("NCAL.Errors.NoCalendar"));
  // A file with the name of an own calendar replaces it.
  const custom = getSetting(SETTINGS.customCalendars);
  return saveCalendar(source, Object.keys(custom).find(key => custom[key].name === source.name));
}

export async function deleteCalendar(id) {
  const custom = foundry.utils.deepClone(getSetting(SETTINGS.customCalendars));
  delete custom[id];
  await setSetting(SETTINGS.customCalendars, custom);
}
