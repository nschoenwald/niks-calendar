// Dragonlance, Solamnic names. The dates of the full moons are not official.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence.
export default {
  name: "NCAL.Calendar.krynn",
  years: { yearZero: 351, firstWeekday: 0 },
  months: {
    values: [
      { name: "Newkolt", ordinal: 1, days: 28 },
      { name: "Deepkolt", ordinal: 2, days: 28 },
      { name: "Brookgreen", ordinal: 3, days: 28 },
      { name: "Yurthgreen", ordinal: 4, days: 28 },
      { name: "Fleurgreen", ordinal: 5, days: 28 },
      { name: "Holmswelt", ordinal: 6, days: 28 },
      { name: "Fierswelt", ordinal: 7, days: 28 },
      { name: "Paleswelt", ordinal: 8, days: 28 },
      { name: "Reapember", ordinal: 9, days: 28 },
      { name: "Gildember", ordinal: 10, days: 28 },
      { name: "Darkember", ordinal: 11, days: 28 },
      { name: "Frostkolt", ordinal: 12, days: 28 }
    ]
  },
  days: {
    values: [
      { name: "Linaras", ordinal: 1 },
      { name: "Palast", ordinal: 2 },
      { name: "Magetag", ordinal: 3 },
      { name: "Kirinor", ordinal: 4 },
      { name: "Misham", ordinal: 5 },
      { name: "Bakukal", ordinal: 6 },
      { name: "Bracha", ordinal: 7 }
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
  },
  era: "AC",
  daylight: { shortest: 9, longest: 15, winterSolstice: 323 },
  moons: [
    { name: "Solinari", cycle: 36, full: { year: 351, month: 1, day: 1 }, color: "#e8e8e8" },
    { name: "Lunitari", cycle: 28, full: { year: 351, month: 1, day: 1 }, color: "#ff4444" },
    { name: "Nuitari", cycle: 8, full: { year: 351, month: 1, day: 1 }, color: "#3a3a4a" }
  ]
};
