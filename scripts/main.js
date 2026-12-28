/** Entry point: connects hooks with the parts that do the work. */
import { CONFLICTING_MODULES, MODULE_ID, SETTINGS, TIME_OPTIONS, getSetting, setSetting } from "./constants.js";
import { api } from "./api.js";
import EventList from "./apps/event-list.js";
import CalendarHUD from "./apps/hud.js";
import MonthView from "./apps/month-view.js";
import SetupApp from "./apps/setup.js";
import { applyCalendar, captureSystemCalendar } from "./calendar/registry.js";
import { getStartedEvents, sendReminders } from "./events/reminders.js";
import { clearEventCache } from "./events/store.js";
import { onPreCreateScene, updateScenes } from "./scene/apply.js";
import { onRenderSceneConfig } from "./scene/scene-config.js";
import { registerSettings } from "./settings.js";
import { adapter, chooseAdapter } from "./systems/index.js";
import { recordChange } from "./time/change.js";
import { updateClock } from "./time/clock.js";
import { getCrossings } from "./time/crossings.js";
import { getWeather } from "./weather/overrides.js";
import { dayNumber } from "./calendar/dates.js";

const getConflict = () => CONFLICTING_MODULES.map(id => game.modules.get(id)).find(module => module?.active);

Hooks.once("init", () => {
  const conflict = getConflict();
  if ( conflict ) {
    Hooks.once("ready", () => {
      if ( game.user.isGM ) ui.notifications.warn("NCAL.Errors.Conflict", { format: { module: conflict.title }, permanent: true });
    });
    return;
  }

  registerSettings({
    calendar: onCalendarChange,
    bar: () => CalendarHUD.update(),
    scenes: updateScenes,
    weather: onWeatherChange,
    clock: () => {
      updateClock();
      CalendarHUD.instance?.refreshClock();
    }
  });
  registerKeybindings();
  chooseAdapter();
  captureSystemCalendar();
  applyCalendar();
  adapter.init({ calendar: onCalendarChange });

  game.modules.get(MODULE_ID).api = api;
  globalThis.NiksCalendar = api;

  // Before `ready`: dnd5e waits until then with its own listener, so that this one can correct the numbers.
  Hooks.on("updateWorldTime", onUpdateWorldTime);
  Hooks.on("getSceneControlButtons", addSceneControl);
  Hooks.on("renderSceneConfig", onRenderSceneConfig);
  Hooks.on("preCreateScene", onPreCreateScene);
  Hooks.once("ready", onReady);
});

function onReady() {
  for ( const type of ["JournalEntry", "JournalEntryPage"] ) {
    for ( const action of ["create", "update", "delete"] ) Hooks.on(`${action}${type}`, onJournalChange);
  }
  for ( const hook of ["combatStart", "createCombat", "updateCombat", "deleteCombat"] ) Hooks.on(hook, onCombatChange);
  Hooks.on("pauseGame", () => CalendarHUD.instance?.refreshClock());
  Hooks.on("updateScene", onUpdateScene);
  // The scene decides about climate and combat, and it may not be up to date.
  Hooks.on("canvasReady", () => {
    CalendarHUD.instance?.refresh();
    onCombatChange();
    MonthView.update();
    updateScenes();
  });
  // Foundry draws the navigation again when another user changes to a different scene.
  Hooks.on("renderSceneNavigation", updateScenes);
  Hooks.on("userConnected", () => {
    CalendarHUD.instance?.refreshVisibility();
    // Another GM may have been the active one so far.
    updateScenes();
  });

  if ( game.user.isActiveGM && !getSetting(SETTINGS.weatherSeed) ) {
    setSetting(SETTINGS.weatherSeed, foundry.utils.randomID(8));
  }
  CalendarHUD.update();
  updateClock();
  updateScenes();
  if ( game.user.isActiveGM && !getSetting(SETTINGS.setupDone) ) new SetupApp().render({ force: true });
}

/* -------------------------------------------- */

function onUpdateWorldTime(worldTime, delta, options) {
  const { calendar } = game.time;
  const { correct = false } = options[TIME_OPTIONS] ?? {};
  const from = worldTime - delta;
  const crossings = getCrossings(calendar, from, worldTime);
  adapter.onTimeChange(options, crossings, correct);
  if ( !game.ready ) return;
  recordChange(worldTime, delta, options);
  CalendarHUD.instance?.refresh();
  MonthView.onTimeChange();
  EventList.onTimeChange();
  updateScenes();
  if ( !correct && (delta > 0) ) announce(from, worldTime, crossings);
}

/** Tell other modules and, for events, the table. */
function announce(from, to, { dawn, dusk, midnight, season }) {
  const { calendar } = game.time;
  const call = (name, data) => Hooks.callAll(`${MODULE_ID}.${name}`, { from, to, ...data });
  if ( dawn ) call("sunrise", { count: dawn });
  if ( dusk ) call("sunset", { count: dusk });
  if ( midnight ) {
    call("dayChanged", { count: midnight });
    const [before, now] = [from, to].map(time => getWeather(dayNumber(calendar, time)));
    if ( before?.type !== now?.type ) call("weatherChanged", { weather: now, previous: before });
  }
  if ( season ) call("seasonChanged", {});

  const events = getStartedEvents(from, to);
  for ( const event of events ) call("eventStarted", { event });
  if ( events.length && game.user.isActiveGM ) sendReminders(events);
}

function onCalendarChange() {
  applyCalendar();
  if ( !game.ready ) return;
  CalendarHUD.update();
  MonthView.update({ reset: true });
  EventList.update();
  updateScenes();
}

function onWeatherChange() {
  CalendarHUD.instance?.refresh();
  MonthView.update();
  updateScenes();
}

function onJournalChange() {
  clearEventCache();
  CalendarHUD.instance?.refresh();
  MonthView.update();
  EventList.update();
}

function onCombatChange() {
  CalendarHUD.instance?.refreshVisibility();
  CalendarHUD.instance?.refreshClock();
}

function onUpdateScene(scene, changes) {
  const isOurs = foundry.utils.hasProperty(changes, `flags.${MODULE_ID}`);
  if ( isOurs && (scene === canvas.scene) ) onWeatherChange();
  else if ( isOurs || ("active" in changes) || foundry.utils.hasProperty(changes, "environment.globalLight")
    || foundry.utils.hasProperty(changes, "environment.darknessLock") ) updateScenes();
}

/* -------------------------------------------- */

function addSceneControl(controls) {
  const tools = controls.notes?.tools;
  if ( !tools ) return;
  tools.niksCalendar = {
    name: "niksCalendar", title: "NCAL.Keys.OpenCalendar", icon: "fa-solid fa-calendar-days", button: true,
    order: Object.keys(tools).length + 1, onChange: () => MonthView.open()
  };
}

function registerKeybindings() {
  const register = (id, name, onDown, options = {}) => game.keybindings.register(MODULE_ID, id, {
    name: `NCAL.Keys.${name}`, editable: [], ...options,
    onDown: () => {
      onDown();
      return true;
    }
  });
  register("toggleBar", "ToggleBar", () => CalendarHUD.toggle());
  register("openCalendar", "OpenCalendar", () => MonthView.open());
  register("openEvents", "OpenEvents", () => EventList.open());
  register("forward", "Forward", () => CalendarHUD.pressFirst(1), { restricted: true });
  register("back", "Back", () => CalendarHUD.pressFirst(-1), { restricted: true });
}
