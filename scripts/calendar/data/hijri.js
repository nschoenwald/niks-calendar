// Islamic calendar with fixed rules (tabular, civil). Months that begin when the new moon is seen can be a day or two off.
// The year moves through the seasons, so it has none here.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.hijri",
  years: { yearZero: 1447, firstWeekday: 5, leapYear: { leapStart: 2, leapInterval: 3 } },
  months: {
    values: [
      { name: "Muharram", ordinal: 1, days: 30 },
      { name: "Safar", ordinal: 2, days: 29 },
      { name: "Rabi al-Awwal", ordinal: 3, days: 30 },
      { name: "Rabi al-Thani", ordinal: 4, days: 29 },
      { name: "Jumada al-Awwal", ordinal: 5, days: 30 },
      { name: "Jumada al-Thani", ordinal: 6, days: 29 },
      { name: "Rajab", ordinal: 7, days: 30 },
      { name: "Sha'ban", ordinal: 8, days: 29 },
      { name: "Ramadan", ordinal: 9, days: 30 },
      { name: "Shawwal", ordinal: 10, days: 29 },
      { name: "Dhu al-Qi'dah", ordinal: 11, days: 30 },
      { name: "Dhu al-Hijjah", ordinal: 12, days: 29, leapDays: 30 }
    ]
  },
  days: {
    values: [
      { name: "al-Ahad", ordinal: 1 },
      { name: "al-Ithnayn", ordinal: 2 },
      { name: "al-Thulatha", ordinal: 3 },
      { name: "al-Arbi'a", ordinal: 4 },
      { name: "al-Khamis", ordinal: 5 },
      { name: "al-Jumu'ah", ordinal: 6 },
      { name: "al-Sabt", ordinal: 7 }
    ],
    daysPerYear: 354,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: []
  },
  era: "AH",
  leapRule: "islamic",
  daylight: { shortest: 12, longest: 12, winterSolstice: null },
  moons: [
    { name: "NCAL.Moon.Moon", cycle: 29.53059, full: { year: 1447, month: 7, day: 14 }, color: "#e8e8e8" }
  ]
};
