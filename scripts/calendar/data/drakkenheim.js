// Drakkenheim. The names are probably made up by fans: the official Foundry module has no calendar.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.drakkenheim",
  years: { yearZero: 1126, firstWeekday: 0 },
  months: {
    values: [
      { name: "Threshold", ordinal: 1, days: 30 },
      { name: "Thawing", ordinal: 2, days: 30 },
      { name: "Springtide", ordinal: 3, days: 31 },
      { name: "Hearthstone", ordinal: 4, days: 30 },
      { name: "Sowing", ordinal: 5, days: 31 },
      { name: "Highsummer", ordinal: 6, days: 30 },
      { name: "Midyear", ordinal: 7, days: 31 },
      { name: "Sunbreak", ordinal: 8, days: 30 },
      { name: "Autumntide", ordinal: 9, days: 31 },
      { name: "Reaping", ordinal: 10, days: 30 },
      { name: "Rimewind", ordinal: 11, days: 30 },
      { name: "Midwinter", ordinal: 12, days: 31 }
    ]
  },
  days: {
    values: [
      { name: "Moonday", ordinal: 1 },
      { name: "Tidesday", ordinal: 2 },
      { name: "Windsday", ordinal: 3 },
      { name: "Earthsday", ordinal: 4 },
      { name: "Fireday", ordinal: 5 },
      { name: "Starsday", ordinal: 6 },
      { name: "Sunday", ordinal: 7 }
    ],
    daysPerYear: 365,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", dayStart: 355, dayEnd: 78 },
      { name: "NCAL.Season.Spring", dayStart: 79, dayEnd: 171 },
      { name: "NCAL.Season.Summer", dayStart: 172, dayEnd: 265 },
      { name: "NCAL.Season.Autumn", dayStart: 266, dayEnd: 354 }
    ]
  },
  era: "SF",
  daylight: { shortest: 8, longest: 16, winterSolstice: 355 },
  moons: [
    { name: "Luna", cycle: 29, full: { year: 1126, month: 1, day: 1 }, color: "#a8c8e8" }
  ]
};
