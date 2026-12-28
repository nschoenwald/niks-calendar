import golarionImperial from "../calendar/data/golarion-imperial.js";
import golarion from "../calendar/data/golarion.js";
import gregorian from "../calendar/data/gregorian.js";
import pactStandard from "../calendar/data/pact-standard.js";
import SystemAdapter from "./base.js";

/** The calendars of the system's "date themes". */
const THEMES = {
  AR: golarion,
  IC: golarionImperial,
  AG: pactStandard,
  // Earth in Pathfinder's universe, 95 years behind
  AD: { ...gregorian, era: "AD" },
  CE: gregorian
};

/** Difference to the real year in the data of the calendars above. */
const DATA_OFFSETS = { AR: 2700, IC: 5200, AG: -1700, AD: 0, CE: 0 };

const SETTING = "worldClock";

/**
 * Pathfinder and Starfinder Second Edition, which share their code. The system has a clock of its own that doesn't use
 * Foundry's calendar: world time 0 is the moment the world was created (`worldCreatedOn`, in UTC), and dates are real
 * ones with other names and another year. This gives Foundry's calendar the same starting point, so both agree.
 */
export default class Pf2eAdapter extends SystemAdapter {

  #settings() {
    return game.settings.get(game.system.id, SETTING);
  }

  init({ calendar }) {
    // The first GM to join a new world stores its date of creation. Other options change here too.
    const key = `${game.system.id}.${SETTING}`;
    for ( const hook of ["createSetting", "updateSetting"] ) {
      Hooks.on(hook, setting => {
        if ( setting.key === key ) calendar();
      });
    }
  }

  getCalendar() {
    const { dateTheme, worldCreatedOn } = this.#settings();
    const theme = dateTheme in THEMES ? dateTheme : "AR";
    const data = THEMES[theme];
    const offset = CONFIG.PF2E.worldClock[theme].yearOffset;

    let created = worldCreatedOn ? Date.parse(worldCreatedOn) : NaN;
    if ( Number.isNaN(created) ) created = Date.now();
    const year = new Date(created).getUTCFullYear();
    const newYear = Date.UTC(year, 0, 1);
    return {
      ...data,
      years: { ...data.years, yearZero: year + offset, firstWeekday: (new Date(newYear).getUTCDay() + 6) % 7 },
      epoch: Math.floor((created - newYear) / 1000),
      leapRule: "gregorian",
      leapShift: -offset,
      moons: data.moons.map(moon => ({
        ...moon, full: { ...moon.full, year: moon.full.year + offset - DATA_OFFSETS[theme] }
      }))
    };
  }

  getSunTimes() {
    const { dawnTime, duskTime } = this.#settings();
    const hours = ({ hour, minute }) => hour + (minute / 60);
    return { sunrise: hours(dawnTime), sunset: hours(duskTime) };
  }

  /** With rules-based vision, the system turns on Global Illumination in every scene, but doesn't save it. */
  isOutdoors(scene) {
    return scene._source.environment.globalLight.enabled;
  }

  controlsDarkness(scene) {
    return scene.darknessSyncedToTime;
  }
}
