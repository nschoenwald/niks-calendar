import SystemAdapter from "./base.js";

/**
 * Takes the place of dnd5e's own calendar bar and shows nothing. It can't just be removed: without one, dnd5e turns
 * off its "Enabled" option, and with it group rests that advance time and the progress of bastions.
 */
class NoCalendarHUD {
  rendered = false;
  async render() { return this; }
  async close() { return this; }
  onUpdateSettings() {}
  static onUpdateWorldTime() {}
}

export default class Dnd5eAdapter extends SystemAdapter {
  init() {
    CONFIG.DND5E.calendar.application = NoCalendarHUD;
  }

  /**
   * dnd5e counts a sunrise only when time jumps past it (`CalendarData5e.onUpdateWorldTime`). A step that ends exactly
   * at sunrise isn't counted, and the next step isn't either, so items that recover at dawn miss it. Not fixed as of
   * dnd5e 6.1.2. Counting has to agree with this module's reminders anyway, so this stays once dnd5e fixes it.
   *
   * dnd5e's own listener has already run, and the one that uses the numbers runs later: dnd5e registers it in `ready`
   * so that modules can change them.
   */
  onTimeChange(options, crossings, correct) {
    if ( !options.dnd5e?.deltas ) return;
    const { dawn, noon, dusk, midnight } = crossings;
    options.dnd5e.deltas = correct ? { midnights: 0, middays: 0, sunrises: 0, sunsets: 0 }
      : { midnights: midnight, middays: noon, sunrises: dawn, sunsets: dusk };
  }
}
