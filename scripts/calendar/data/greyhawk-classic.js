// Greyhawk before 2024: 364 days, festivals of seven days. Both moons are full in the middle of Needfest.
export default {
  name: "NCAL.Calendar.greyhawk-classic",
  years: { yearZero: 576, firstWeekday: 0 },
  months: {
    values: [
      { name: "Needfest", ordinal: 1, days: 7 },
      { name: "Fireseek", ordinal: 1, days: 28 },
      { name: "Readying", ordinal: 2, days: 28 },
      { name: "Coldeven", ordinal: 3, days: 28 },
      { name: "Growfest", ordinal: 4, days: 7 },
      { name: "Planting", ordinal: 4, days: 28 },
      { name: "Flocktime", ordinal: 5, days: 28 },
      { name: "Wealsun", ordinal: 6, days: 28 },
      { name: "Richfest", ordinal: 7, days: 7 },
      { name: "Reaping", ordinal: 7, days: 28 },
      { name: "Goodmonth", ordinal: 8, days: 28 },
      { name: "Harvester", ordinal: 9, days: 28 },
      { name: "Brewfest", ordinal: 10, days: 7 },
      { name: "Patchwall", ordinal: 10, days: 28 },
      { name: "Ready'reat", ordinal: 11, days: 28 },
      { name: "Sunsebb", ordinal: 12, days: 28 }
    ]
  },
  days: {
    values: [
      { name: "Starday", ordinal: 1 },
      { name: "Sunday", ordinal: 2 },
      { name: "Moonday", ordinal: 3 },
      { name: "Godsday", ordinal: 4 },
      { name: "Waterday", ordinal: 5 },
      { name: "Earthday", ordinal: 6 },
      { name: "Freeday", ordinal: 7 }
    ],
    daysPerYear: 364,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", dayStart: 337, dayEnd: 35 },
      { name: "NCAL.Season.Spring", dayStart: 36, dayEnd: 91 },
      { name: "NCAL.Season.LowSummer", dayStart: 92, dayEnd: 182 },
      { name: "NCAL.Season.HighSummer", dayStart: 183, dayEnd: 273 },
      { name: "NCAL.Season.Autumn", dayStart: 274, dayEnd: 336 }
    ]
  },
  era: "CY",
  festivalMonths: [1, 5, 9, 13],
  daylight: { shortest: 8, longest: 16, winterSolstice: 4 },
  moons: [
    { name: "Luna", cycle: 28, full: { year: 576, month: 1, day: 4 }, color: "#e8e8e8" },
    { name: "Celene", cycle: 91, full: { year: 576, month: 1, day: 4 }, color: "#87ceeb" }
  ]
};
