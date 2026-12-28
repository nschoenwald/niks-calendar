// Birthright.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.cerilia",
  years: { yearZero: 551, firstWeekday: 0 },
  months: {
    values: [
      { name: "Day of Rebirth", ordinal: 1, days: 1 },
      { name: "Sarimiere", ordinal: 1, days: 32 },
      { name: "Talienir", ordinal: 2, days: 32 },
      { name: "Roelir", ordinal: 3, days: 32 },
      { name: "Night of Fire", ordinal: 4, days: 1 },
      { name: "Haelynir", ordinal: 4, days: 32 },
      { name: "Anarire", ordinal: 5, days: 32 },
      { name: "Deismir", ordinal: 6, days: 32 },
      { name: "Veneration of the Sleeping", ordinal: 7, days: 1 },
      { name: "Erntenir", ordinal: 7, days: 32 },
      { name: "Sehnir", ordinal: 8, days: 32 },
      { name: "Emmanir", ordinal: 9, days: 32 },
      { name: "Eve of the Dead", ordinal: 10, days: 1 },
      { name: "Keltier", ordinal: 10, days: 32 },
      { name: "Faniele", ordinal: 11, days: 32 },
      { name: "Pasiphiel", ordinal: 12, days: 32 }
    ]
  },
  days: {
    values: [
      { name: "Firlen", ordinal: 1 },
      { name: "Renlen", ordinal: 2 },
      { name: "Dielen", ordinal: 3 },
      { name: "Varilen", ordinal: 4 },
      { name: "Branlen", ordinal: 5 },
      { name: "Barlen", ordinal: 6 },
      { name: "Mierlen", ordinal: 7 },
      { name: "Taelen", ordinal: 8 }
    ],
    daysPerYear: 388,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", dayStart: 292, dayEnd: 388 },
      { name: "NCAL.Season.Spring", dayStart: 1, dayEnd: 97 },
      { name: "NCAL.Season.Summer", dayStart: 98, dayEnd: 194 },
      { name: "NCAL.Season.Autumn", dayStart: 195, dayEnd: 291 }
    ]
  },
  era: "MR",
  festivalMonths: [1, 5, 9, 13],
  week: "month",
  daylight: { shortest: 8, longest: 16, winterSolstice: 292 },
  moons: [{ name: "NCAL.Moon.Moon", cycle: 32, full: { year: 551, month: 2, day: 1 }, color: "#e8e8e8" }]
};
