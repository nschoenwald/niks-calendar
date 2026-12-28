// Renescara, a setting by Tyler (Sayshal), free to use.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.renescara",
  years: { yearZero: 3247, firstWeekday: 0 },
  months: {
    values: [
      { name: "Thawmoon", ordinal: 1, days: 28 },
      { name: "Seedmoon", ordinal: 2, days: 28 },
      { name: "Blossmoon", ordinal: 3, days: 28 },
      { name: "Greenmoon", ordinal: 4, days: 28 },
      { name: "Summertide", ordinal: 5, days: 28 },
      { name: "Goldmoon", ordinal: 6, days: 28 },
      { name: "Harvestmoon", ordinal: 7, days: 28 },
      { name: "Ambermoon", ordinal: 8, days: 28 },
      { name: "Fadingmoon", ordinal: 9, days: 28 },
      { name: "Frostmoon", ordinal: 10, days: 28 },
      { name: "Winterdeep", ordinal: 11, days: 28 },
      { name: "Ironmoon", ordinal: 12, days: 28 },
      { name: "Shadowmoon", ordinal: 13, days: 28 },
      { name: "Day of Threshold", ordinal: 13, days: 1 }
    ]
  },
  days: {
    values: [
      { name: "Solday", ordinal: 1 },
      { name: "Ferriday", ordinal: 2 },
      { name: "Verday", ordinal: 3 },
      { name: "Midweek", ordinal: 4 },
      { name: "Mercday", ordinal: 5 },
      { name: "Shadeday", ordinal: 6 },
      { name: "Tideday", ordinal: 7 }
    ],
    daysPerYear: 365,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Spring", dayStart: 1, dayEnd: 84 },
      { name: "NCAL.Season.Summer", dayStart: 85, dayEnd: 168 },
      { name: "NCAL.Season.Autumn", dayStart: 169, dayEnd: 252 },
      { name: "NCAL.Season.Winter", dayStart: 253, dayEnd: 365 }
    ]
  },
  era: "SA",
  festivalMonths: [14],
  week: "month",
  daylight: { shortest: 8, longest: 16, winterSolstice: 281 },
  moons: [
    { name: "Aela", cycle: 28, full: { year: 3247, month: 1, day: 15 }, color: "#c0c0c0" },
    { name: "Ruan", cycle: 73, full: { year: 3247, month: 2, day: 27 }, color: "#c8643c" }
  ]
};
