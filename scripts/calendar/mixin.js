import { clamp, mod } from "../utils.js";
import { countWeekdays, isOutsideWeek, solarDay } from "./dates.js";

/**
 * Adds to a calendar class what Foundry and dnd5e don't have: moons, sunrise and sunset by season, festival months,
 * weeks that start again every month, and leap years before the calendar's year zero.
 *
 * All positions (month, day) in the added data count from 1, like the season data of Foundry.
 * @param {typeof foundry.data.CalendarData} Base
 */
export const NiksCalendarMixin = Base => class NiksCalendar extends Base {

  static defineSchema() {
    const fields = foundry.data.fields;
    const position = () => new fields.NumberField({ required: true, nullable: false, integer: true, min: 1 });
    const schema = super.defineSchema();
    return {
      ...schema,
      /** Shown after the year, for example "DR". */
      era: new fields.StringField(),
      moons: new fields.ArrayField(new fields.SchemaField({
        name: new fields.StringField({ required: true, blank: false }),
        cycle: new fields.NumberField({ required: true, nullable: false, min: 2 }),
        /** The date of a full moon. The year is the visible one. */
        full: new fields.SchemaField({
          year: new fields.NumberField({ required: true, nullable: false, integer: true }),
          month: position(),
          day: position()
        }),
        color: new fields.ColorField({ required: true, nullable: false, initial: "#e8e8e8" })
      })),
      /** Hours of daylight. Empty values mean a third and two thirds of the day. Sunrise and sunset are decimal hours
       * and make every day the same. */
      daylight: new fields.SchemaField({
        shortest: new fields.NumberField({ required: true, nullable: true, initial: null, min: 0 }),
        longest: new fields.NumberField({ required: true, nullable: true, initial: null, min: 0 }),
        winterSolstice: new fields.NumberField({ required: true, nullable: true, initial: null, integer: true, min: 1 }),
        sunrise: new fields.NumberField({ required: true, nullable: true, initial: null, min: 0 }),
        sunset: new fields.NumberField({ required: true, nullable: true, initial: null, min: 0 })
      }),
      /** Positions of entries in the month list that are festivals, not months. */
      festivalMonths: new fields.ArrayField(position()),
      /** Single days of a month with their own name (dnd5e's Harptos calendar has these already). */
      festivals: schema.festivals ?? new fields.ArrayField(new fields.SchemaField({
        name: new fields.StringField({ required: true, blank: false }),
        month: position(),
        day: position()
      })),
      /** continuous: the week runs on. month: it starts again with every month. skip: it pauses during festivals. */
      week: new fields.StringField({ required: true, choices: ["continuous", "month", "skip"], initial: "continuous" }),
      /** Weekdays are only counted ("Day 1") and add nothing to a date. */
      numberedWeekdays: new fields.BooleanField(),
      /** core: Foundry's rule. always: the interval also applies before year zero. gregorian: with the 100/400 rule.
       * islamic: 11 in 30 years. */
      leapRule: new fields.StringField({ required: true, choices: ["core", "always", "gregorian", "islamic"], initial: "core" }),
      /** Added to the visible year to get the one the Gregorian rule is about. */
      leapShift: new fields.NumberField({ required: true, nullable: false, integer: true, initial: 0 }),
      /** Seconds from the start of year zero to world time 0, for worlds that begin in the middle of a year. */
      epoch: new fields.NumberField({ required: true, nullable: false, integer: true, initial: 0 })
    };
  }

  /* -------------------------------------------- */
  /*  Date Arithmetic                             */
  /* -------------------------------------------- */

  /** Number of leap years before a visible year, by the Gregorian rule. */
  static #countGregorian(year) {
    return Math.ceil(year / 4) - Math.ceil(year / 100) + Math.ceil(year / 400);
  }

  /** @override */
  isLeapYear(year) {
    if ( !this.years.leapYear || (this.leapRule === "core") ) return super.isLeapYear(year);
    if ( this.leapRule === "gregorian" ) {
      year += this.years.yearZero + this.leapShift;
      return !(year % 4) && (!!(year % 100) || !(year % 400));
    }
    if ( this.leapRule === "islamic" ) return mod((11 * (year + this.years.yearZero)) + 14, 30) < 11;
    const { leapStart, leapInterval } = this.years.leapYear;
    return mod(year - leapStart, leapInterval) === 0;
  }

  /** @override */
  countLeapYears(year) {
    if ( !this.years.leapYear || (this.leapRule === "core") ) return super.countLeapYears(year);
    if ( this.leapRule === "gregorian" ) {
      const yearZero = this.years.yearZero + this.leapShift;
      return NiksCalendar.#countGregorian(year + yearZero) - NiksCalendar.#countGregorian(yearZero);
    }
    if ( this.leapRule === "islamic" ) {
      const count = y => Math.floor(((11 * y) + 3) / 30);
      return count(year + this.years.yearZero) - count(this.years.yearZero);
    }
    const { leapStart, leapInterval } = this.years.leapYear;
    return Math.ceil((year - leapStart) / leapInterval) - Math.ceil(-leapStart / leapInterval);
  }

  /** @override */
  _decomposeTimeYears(time) {
    if ( !this.years.leapYear || (this.leapRule === "core") ) return super._decomposeTimeYears(time);
    const { secondsPerMinute, minutesPerHour, hoursPerDay, daysPerYear, daysPerLeapYear } = this.days;
    const secondsPerDay = secondsPerMinute * minutesPerHour * hoursPerDay;
    const start = year => ((year * daysPerYear) + (this.countLeapYears(year) * (daysPerLeapYear - daysPerYear)))
      * secondsPerDay;
    let year = Math.floor(time / (daysPerYear * secondsPerDay));
    // The guess ignores leap days. Correct it by whole years first, then step by step.
    year -= Math.trunc((start(year) - time) / (daysPerLeapYear * secondsPerDay));
    while ( start(year) > time ) year--;
    while ( start(year + 1) <= time ) year++;
    return { year, second: time - start(year), leapYear: this.isLeapYear(year) };
  }

  /** @override */
  timeToComponents(time = 0) {
    const components = super.timeToComponents(time + this.epoch);
    const length = this.days.values.length;
    // Foundry returns a negative weekday for times before zero.
    components.dayOfWeek = mod(components.dayOfWeek, length);
    if ( this.week === "month" ) {
      components.dayOfWeek = isOutsideWeek(this, components) ? 0 : components.dayOfMonth % length;
    }
    else if ( this.week === "skip" ) {
      components.dayOfWeek = isOutsideWeek(this, components) ? 0
        : mod(this.years.firstWeekday + countWeekdays(this, components), length);
    }
    components.season = this.#findSeason(components);
    return components;
  }

  /*
   * Foundry uses the same two methods for dates and for durations. Here, components become time without the epoch, so
   * that durations stay what they are. The methods that mix both have to take care of it.
   */

  /** @override */
  add(startTime, deltaTime) {
    if ( typeof startTime === "object" ) startTime = this.componentsToTime(startTime) - this.epoch;
    return super.add(startTime, deltaTime);
  }

  /** @override */
  difference(endTime, startTime) {
    if ( typeof endTime === "object" ) endTime = this.componentsToTime(endTime) - this.epoch;
    if ( startTime && (typeof startTime === "object") ) startTime = this.componentsToTime(startTime) - this.epoch;
    // The result is a duration, which timeToComponents() would take for a date.
    return super.difference(endTime - this.epoch, startTime);
  }

  /** @override */
  format(time, formatter, options) {
    if ( (typeof time === "number") && ["ago", "duration"].includes(formatter) ) time -= this.epoch;
    return super.format(time, formatter, options);
  }

  /**
   * Foundry's own search finds a season that spans the new year on every day of the year (`Number#between` swaps its
   * limits), so the result depends on the order of the list.
   */
  #findSeason({ day, month }) {
    const within = (value, start, end) => start <= end ? (value >= start) && (value <= end) : (value >= start) || (value <= end);
    const { ordinal } = this.months.values[month];
    const index = this.seasons.values.findIndex(({ dayStart, dayEnd, monthStart, monthEnd }) => {
      if ( Number.isInteger(dayStart) && Number.isInteger(dayEnd) ) return within(day + 1, dayStart, dayEnd);
      return Number.isInteger(monthStart) && Number.isInteger(monthEnd) && within(ordinal, monthStart, monthEnd);
    });
    return index < 0 ? undefined : index;
  }

  /* -------------------------------------------- */
  /*  Daylight                                    */
  /* -------------------------------------------- */

  /**
   * Hours between sunrise and sunset, rounded so that both fall on a full minute.
   * @param {number|TimeComponents} [time]
   */
  #dayLength(time = game.time.components) {
    const { hoursPerDay, minutesPerHour } = this.days;
    const shortest = this.daylight.shortest ?? (hoursPerDay / 3);
    const longest = this.daylight.longest ?? (hoursPerDay * 2 / 3);
    const hours = ((shortest + longest) / 2) - (((longest - shortest) / 2) * Math.cos(solarDay(this, time) * 2 * Math.PI));
    const half = Math.round(hours * minutesPerHour / 2) / minutesPerHour;
    return clamp(half * 2, 0, hoursPerDay);
  }

  get #hasFixedSun() {
    return (this.daylight.sunrise !== null) && (this.daylight.sunset !== null);
  }

  /** @override */
  sunrise(time) {
    if ( this.#hasFixedSun ) return this.daylight.sunrise;
    return (this.days.hoursPerDay - this.#dayLength(time)) / 2;
  }

  /** @override */
  sunset(time) {
    if ( this.#hasFixedSun ) return this.daylight.sunset;
    return (this.days.hoursPerDay + this.#dayLength(time)) / 2;
  }
};
