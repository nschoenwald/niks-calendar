// Warhammer Fantasy, the Empire. The six festivals are outside the week, which goes on after them.
// The weekday of the first day, and the dates of the full moons, are not official.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.warhammer",
  years: { yearZero: 2522, firstWeekday: 0 },
  months: {
    values: [
      { name: "Hexenstag", ordinal: 1, days: 1 },
      { name: "Nachhexen", ordinal: 1, days: 32 },
      { name: "Jahrdrung", ordinal: 2, days: 33 },
      { name: "Mitterfruhl", ordinal: 3, days: 1 },
      { name: "Pflugzeit", ordinal: 3, days: 33 },
      { name: "Sigmarzeit", ordinal: 4, days: 33 },
      { name: "Sommerzeit", ordinal: 5, days: 33 },
      { name: "Sonnstill", ordinal: 6, days: 1 },
      { name: "Vorgeheim", ordinal: 6, days: 33 },
      { name: "Geheimnistag", ordinal: 7, days: 1 },
      { name: "Nachgeheim", ordinal: 7, days: 32 },
      { name: "Erntezeit", ordinal: 8, days: 33 },
      { name: "Mittherbst", ordinal: 9, days: 1 },
      { name: "Brauzeit", ordinal: 9, days: 33 },
      { name: "Kaldezeit", ordinal: 10, days: 33 },
      { name: "Ulriczeit", ordinal: 11, days: 33 },
      { name: "Mondstille", ordinal: 12, days: 1 },
      { name: "Vorhexen", ordinal: 12, days: 33 }
    ]
  },
  days: {
    values: [
      { name: "Wellentag", ordinal: 1 },
      { name: "Aubentag", ordinal: 2 },
      { name: "Marktag", ordinal: 3 },
      { name: "Backertag", ordinal: 4 },
      { name: "Bezahltag", ordinal: 5 },
      { name: "Konistag", ordinal: 6 },
      { name: "Angestag", ordinal: 7 },
      { name: "Festag", ordinal: 8 }
    ],
    daysPerYear: 400,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Spring", dayStart: 18, dayEnd: 117 },
      { name: "NCAL.Season.Summer", dayStart: 118, dayEnd: 218 },
      { name: "NCAL.Season.Autumn", dayStart: 219, dayEnd: 318 },
      { name: "NCAL.Season.Winter", dayStart: 319, dayEnd: 17 }
    ]
  },
  era: "IC",
  festivalMonths: [1, 4, 8, 10, 13, 17],
  week: "skip",
  daylight: { shortest: 8, longest: 16, winterSolstice: 367 },
  moons: [
    { name: "Mannslieb", cycle: 25, full: { year: 2522, month: 1, day: 1 }, color: "#e0e0e0" },
    { name: "Morrslieb", cycle: 44, full: { year: 2522, month: 1, day: 1 }, color: "#5fa35a" }
  ]
};
