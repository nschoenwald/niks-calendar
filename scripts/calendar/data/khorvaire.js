// Eberron, for game systems other than D&D 5e. Same days as in the D&D 5e system, which brings its own.
import extras from "./extras.js";

export default {
  ...extras.khorvaire,
  name: "NCAL.Calendar.khorvaire",
  years: { yearZero: 998, firstWeekday: 0 },
  months: {
    values: [
      { name: "Zarantyr", ordinal: 1, days: 28 },
      { name: "Olarune", ordinal: 2, days: 28 },
      { name: "Therendor", ordinal: 3, days: 28 },
      { name: "Eyre", ordinal: 4, days: 28 },
      { name: "Dravago", ordinal: 5, days: 28 },
      { name: "Nymm", ordinal: 6, days: 28 },
      { name: "Lharvion", ordinal: 7, days: 28 },
      { name: "Barrakas", ordinal: 8, days: 28 },
      { name: "Rhaan", ordinal: 9, days: 28 },
      { name: "Sypheros", ordinal: 10, days: 28 },
      { name: "Aryth", ordinal: 11, days: 28 },
      { name: "Vult", ordinal: 12, days: 28 }
    ]
  },
  days: {
    values: [
      { name: "Sul", ordinal: 1 },
      { name: "Mol", ordinal: 2 },
      { name: "Zol", ordinal: 3 },
      { name: "Wir", ordinal: 4 },
      { name: "Zor", ordinal: 5 },
      { name: "Far", ordinal: 6 },
      { name: "Sar", ordinal: 7 }
    ],
    daysPerYear: 336,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", dayStart: 309, dayEnd: 56 },
      { name: "NCAL.Season.Spring", dayStart: 57, dayEnd: 140 },
      { name: "NCAL.Season.Summer", dayStart: 141, dayEnd: 224 },
      { name: "NCAL.Season.Autumn", dayStart: 225, dayEnd: 308 }
    ]
  }
};
