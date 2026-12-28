/**
 * Test environment: the module's own code against Foundry's real CalendarData and data fields, without a server.
 * Foundry's source (and dnd5e's, for its calendars) is expected next to this repository. Another place can be given
 * in FOUNDRY_PATH and DND5E_PATH.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { registerHooks } from "node:module";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function findNewest(prefix, file) {
  const parent = dirname(root);
  const newest = readdirSync(parent)
    .filter(name => name.startsWith(prefix) && existsSync(join(parent, name, file)))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .at(-1);
  if ( !newest ) throw new Error(`${prefix}* was not found next to the repository.`);
  return join(parent, newest);
}

const foundryPath = process.env.FOUNDRY_PATH ?? findNewest("FoundryVTT-Node-14.", "common/server.mjs");
const dnd5ePath = process.env.DND5E_PATH ?? findNewest("dnd5e-release-", "dnd5e.mjs");
const common = path => import(pathToFileURL(join(foundryPath, "common", path)).href);

globalThis.window = globalThis;
globalThis.logger = console;
await common("server.mjs");
const CONST = await common("constants.mjs");
const utils = await common("utils/_module.mjs");

/* Foundry's client files import from "@client" and "@common". */
registerHooks({
  resolve(specifier, context, next) {
    if ( specifier === "@client/utils/_module.mjs" ) {
      return { url: "data:text/javascript,export const iterateEntries = o => Object.entries(o)[Symbol.iterator]();", shortCircuit: true };
    }
    if ( specifier.startsWith("@common/") ) {
      return next(pathToFileURL(join(foundryPath, "common", specifier.slice(8))).href, context);
    }
    return next(specifier, context);
  }
});
const calendar = await import(pathToFileURL(join(foundryPath, "client/data/calendar.mjs")).href);

/* Texts of the module's language file, so that a missing key makes a test fail. */
const lang = JSON.parse(readFileSync(join(root, "lang/en.json"), "utf8"));
export function localize(key, data = {}) {
  let text = utils.getProperty(lang, key) ?? key;
  if ( typeof text !== "string" ) return key;
  for ( const [name, value] of Object.entries(data) ) text = text.replaceAll(`{${name}}`, value);
  return text;
}

export const settings = {};
export const changes = [];

export function resetSettings(values = {}) {
  for ( const key of Object.keys(settings) ) delete settings[key];
  Object.assign(settings, {
    calendar: "system", customCalendars: {}, daylight: "seasonal", climate: "temperate", weatherSeed: "test",
    weatherOverrides: {}, temperatureUnit: "c"
  }, values);
}
resetSettings();

globalThis.CONST = CONST;
globalThis._loc = localize;
globalThis.foundry = {
  CONST, utils,
  abstract: await common("abstract/_module.mjs"),
  data: { ...await common("data/_module.mjs"), CalendarData: calendar.default,
    SIMPLIFIED_GREGORIAN_CALENDAR_CONFIG: calendar.SIMPLIFIED_GREGORIAN_CALENDAR_CONFIG }
};
globalThis.CONFIG = {
  time: {
    worldCalendarClass: calendar.default, earthCalendarClass: calendar.default,
    worldCalendarConfig: calendar.SIMPLIFIED_GREGORIAN_CALENDAR_CONFIG
  }
};
globalThis.game = {
  i18n: { lang: "en" },
  user: { isGM: true, isActiveGM: true },
  settings: { get: (_id, key) => settings[key], set: async (_id, key, value) => settings[key] = value },
  time: null
};
globalThis.Hooks = { once() {}, on() {}, callAll() {} };
globalThis.ui = { notifications: { warn() {}, error() {} } };

/** dnd5e's own calendar configurations, cut out of its compiled file. */
export function getDnd5eCalendars() {
  const source = readFileSync(join(dnd5ePath, "dnd5e.mjs"), "utf8");
  const read = name => {
    const start = source.indexOf(`const ${name} = {`) + `const ${name} = `.length;
    const end = source.indexOf("\n};", start) + 2;
    return new Function(`return ${source.slice(start, end)}`)();
  };
  return ["GREYHAWK", "HARPTOS", "KHORVAIRE"].map(name => ({
    value: name.toLowerCase(), label: name, config: read(`CALENDAR_OF_${name}`)
  }));
}

const registry = await import("../scripts/calendar/registry.js");
registry.captureSystemCalendar();

/** Choose a calendar and give `game.time` a world time. */
export function useCalendar(id, worldTime = 0) {
  settings.calendar = id;
  const instance = registry.getCalendar(id);
  globalThis.game.time = {
    calendar: instance, worldTime,
    get components() { return instance.timeToComponents(this.worldTime); },
    set: async (time, options) => { changes.push({ time, options }); globalThis.game.time.worldTime = time; }
  };
  return instance;
}
