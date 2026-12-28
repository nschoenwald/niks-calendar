// Dragonlance, elven names. The dates of the full moons are not official.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.krynn-elven",
  years: { yearZero: 351, firstWeekday: 0 },
  months: {
    values: [
      { name: "Winter Night", ordinal: 1, days: 28 },
      { name: "Winter Deep", ordinal: 2, days: 28 },
      { name: "Spring Dawning", ordinal: 3, days: 28 },
      { name: "Spring Rain", ordinal: 4, days: 28 },
      { name: "Spring Blossom", ordinal: 5, days: 28 },
      { name: "Summer Home", ordinal: 6, days: 28 },
      { name: "Summer Run", ordinal: 7, days: 28 },
      { name: "Summer End", ordinal: 8, days: 28 },
      { name: "Autumn Harvest", ordinal: 9, days: 28 },
      { name: "Autumn Twilight", ordinal: 10, days: 28 },
      { name: "Autumn Dark", ordinal: 11, days: 28 },
      { name: "Winter Come", ordinal: 12, days: 28 }
    ]
  },
  days: {
    values: [
      { name: "Gateway", ordinal: 1 },
      { name: "Bright Eye", ordinal: 2 },
      { name: "Night's Eye", ordinal: 3 },
      { name: "Dead Eye", ordinal: 4 },
      { name: "Winged", ordinal: 5 },
      { name: "Flowered", ordinal: 6 },
      { name: "World", ordinal: 7 }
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
