// The real calendar with real weekdays and leap years. 21 January 2000 was a full moon (total lunar eclipse).
export default {
  name: "NCAL.Calendar.gregorian",
  years: { yearZero: 2000, firstWeekday: 5, leapYear: { leapStart: 0, leapInterval: 4 } },
  months: {
    values: [
      { name: "CALENDAR.GREGORIAN.January", ordinal: 1, days: 31 },
      { name: "CALENDAR.GREGORIAN.February", ordinal: 2, days: 28, leapDays: 29 },
      { name: "CALENDAR.GREGORIAN.March", ordinal: 3, days: 31 },
      { name: "CALENDAR.GREGORIAN.April", ordinal: 4, days: 30 },
      { name: "CALENDAR.GREGORIAN.May", ordinal: 5, days: 31 },
      { name: "CALENDAR.GREGORIAN.June", ordinal: 6, days: 30 },
      { name: "CALENDAR.GREGORIAN.July", ordinal: 7, days: 31 },
      { name: "CALENDAR.GREGORIAN.August", ordinal: 8, days: 31 },
      { name: "CALENDAR.GREGORIAN.September", ordinal: 9, days: 30 },
      { name: "CALENDAR.GREGORIAN.October", ordinal: 10, days: 31 },
      { name: "CALENDAR.GREGORIAN.November", ordinal: 11, days: 30 },
      { name: "CALENDAR.GREGORIAN.December", ordinal: 12, days: 31 }
    ]
  },
  days: {
    values: [
      { name: "CALENDAR.GREGORIAN.Monday", ordinal: 1 },
      { name: "CALENDAR.GREGORIAN.Tuesday", ordinal: 2 },
      { name: "CALENDAR.GREGORIAN.Wednesday", ordinal: 3 },
      { name: "CALENDAR.GREGORIAN.Thursday", ordinal: 4 },
      { name: "CALENDAR.GREGORIAN.Friday", ordinal: 5 },
      { name: "CALENDAR.GREGORIAN.Saturday", ordinal: 6 },
      { name: "CALENDAR.GREGORIAN.Sunday", ordinal: 7 }
    ],
    daysPerYear: 365,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", monthStart: 12, monthEnd: 2 },
      { name: "NCAL.Season.Spring", monthStart: 3, monthEnd: 5 },
      { name: "NCAL.Season.Summer", monthStart: 6, monthEnd: 8 },
      { name: "NCAL.Season.Autumn", monthStart: 9, monthEnd: 11 }
    ]
  },
  leapRule: "gregorian",
  daylight: { shortest: 8, longest: 16, winterSolstice: 355 },
  moons: [{ name: "NCAL.Moon.Moon", cycle: 29.53059, full: { year: 2000, month: 1, day: 21 }, color: "#e8e8e8" }]
};
