// Thyatian calendar. Matera is full on the 15th of every month.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence.
export default {
  name: "NCAL.Calendar.mystara",
  years: { yearZero: 1000, firstWeekday: 0 },
  months: {
    values: [
      { name: "Nuwmont", ordinal: 1, days: 28 },
      { name: "Vatermont", ordinal: 2, days: 28 },
      { name: "Thaumont", ordinal: 3, days: 28 },
      { name: "Flaurmont", ordinal: 4, days: 28 },
      { name: "Yarthmont", ordinal: 5, days: 28 },
      { name: "Klarmont", ordinal: 6, days: 28 },
      { name: "Felmont", ordinal: 7, days: 28 },
      { name: "Fyrmont", ordinal: 8, days: 28 },
      { name: "Ambyrmont", ordinal: 9, days: 28 },
      { name: "Sviftmont", ordinal: 10, days: 28 },
      { name: "Eirmont", ordinal: 11, days: 28 },
      { name: "Kaldmont", ordinal: 12, days: 28 }
    ]
  },
  days: {
    values: [
      { name: "Lunadain", ordinal: 1 },
      { name: "Gromdain", ordinal: 2 },
      { name: "Tserdain", ordinal: 3 },
      { name: "Moldain", ordinal: 4 },
      { name: "Nytdain", ordinal: 5 },
      { name: "Loshdain", ordinal: 6 },
      { name: "Soladain", ordinal: 7 }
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
  daylight: { shortest: 8, longest: 16, winterSolstice: 323 },
  moons: [{ name: "Matera", cycle: 28, full: { year: 1000, month: 1, day: 15 }, color: "#e8e8e8" }]
};
