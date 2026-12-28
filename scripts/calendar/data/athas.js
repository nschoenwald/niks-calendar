// Dark Sun. The dates of the full moons are not official.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence.
export default {
  name: "NCAL.Calendar.athas",
  years: { yearZero: 1, firstWeekday: 0 },
  months: {
    values: [
      { name: "Dominary", ordinal: 1, days: 30 },
      { name: "Sedulous", ordinal: 2, days: 30 },
      { name: "Fortuary", ordinal: 3, days: 30 },
      { name: "Macro", ordinal: 4, days: 30 },
      { name: "Dessalia", ordinal: 5, days: 5 },
      { name: "Fifthover", ordinal: 5, days: 30 },
      { name: "Hexameron", ordinal: 6, days: 30 },
      { name: "Morrow", ordinal: 7, days: 30 },
      { name: "Octavus", ordinal: 8, days: 30 },
      { name: "Assalia", ordinal: 9, days: 5 },
      { name: "Thaumast", ordinal: 9, days: 30 },
      { name: "Anabasis", ordinal: 10, days: 30 },
      { name: "Hoard", ordinal: 11, days: 30 },
      { name: "Flagstaad", ordinal: 12, days: 30 },
      { name: "Zenalia", ordinal: 12, days: 5 }
    ]
  },
  days: {
    values: [
      { name: "NCAL.Athas.Day1", abbreviation: "1", ordinal: 1 },
      { name: "NCAL.Athas.Day2", abbreviation: "2", ordinal: 2 },
      { name: "NCAL.Athas.Day3", abbreviation: "3", ordinal: 3 },
      { name: "NCAL.Athas.Day4", abbreviation: "4", ordinal: 4 },
      { name: "NCAL.Athas.Day5", abbreviation: "5", ordinal: 5 },
      { name: "NCAL.Athas.Day6", abbreviation: "6", ordinal: 6 },
      { name: "NCAL.Athas.Day7", abbreviation: "7", ordinal: 7 },
      { name: "NCAL.Athas.Day8", abbreviation: "8", ordinal: 8 },
      { name: "NCAL.Athas.Day9", abbreviation: "9", ordinal: 9 },
      { name: "NCAL.Athas.Day10", abbreviation: "10", ordinal: 10 },
      { name: "NCAL.Athas.Day11", abbreviation: "11", ordinal: 11 },
      { name: "NCAL.Athas.Day12", abbreviation: "12", ordinal: 12 },
      { name: "NCAL.Athas.Day13", abbreviation: "13", ordinal: 13 },
      { name: "NCAL.Athas.Day14", abbreviation: "14", ordinal: 14 },
      { name: "NCAL.Athas.Day15", abbreviation: "15", ordinal: 15 }
    ],
    daysPerYear: 375,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.HighSun", dayStart: 311, dayEnd: 60 },
      { name: "NCAL.Season.SunDescending", dayStart: 61, dayEnd: 185 },
      { name: "NCAL.Season.SunAscending", dayStart: 186, dayEnd: 310 }
    ]
  },
  era: "FY",
  festivalMonths: [5, 10, 15],
  week: "month",
  numberedWeekdays: true,
  daylight: { shortest: 11, longest: 14, winterSolstice: 188 },
  moons: [
    { name: "Ral", cycle: 33, full: { year: 1, month: 1, day: 1 }, color: "#4caf50" },
    { name: "Guthay", cycle: 125, full: { year: 1, month: 1, day: 1 }, color: "#daa520" }
  ]
};
