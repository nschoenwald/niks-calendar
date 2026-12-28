// A neutral starting point for homebrew worlds. The full moon is always on the 15th.
export default {
  name: "NCAL.Calendar.simple",
  years: { yearZero: 1, firstWeekday: 0 },
  months: {
    values: [
      { name: "NCAL.Simple.Month1", ordinal: 1, days: 30 },
      { name: "NCAL.Simple.Month2", ordinal: 2, days: 30 },
      { name: "NCAL.Simple.Month3", ordinal: 3, days: 30 },
      { name: "NCAL.Simple.Month4", ordinal: 4, days: 30 },
      { name: "NCAL.Simple.Month5", ordinal: 5, days: 30 },
      { name: "NCAL.Simple.Month6", ordinal: 6, days: 30 },
      { name: "NCAL.Simple.Month7", ordinal: 7, days: 30 },
      { name: "NCAL.Simple.Month8", ordinal: 8, days: 30 },
      { name: "NCAL.Simple.Month9", ordinal: 9, days: 30 },
      { name: "NCAL.Simple.Month10", ordinal: 10, days: 30 },
      { name: "NCAL.Simple.Month11", ordinal: 11, days: 30 },
      { name: "NCAL.Simple.Month12", ordinal: 12, days: 30 }
    ]
  },
  days: {
    values: [
      { name: "NCAL.Simple.Day1", ordinal: 1 },
      { name: "NCAL.Simple.Day2", ordinal: 2 },
      { name: "NCAL.Simple.Day3", ordinal: 3 },
      { name: "NCAL.Simple.Day4", ordinal: 4 },
      { name: "NCAL.Simple.Day5", ordinal: 5 },
      { name: "NCAL.Simple.Day6", ordinal: 6 },
      { name: "NCAL.Simple.Day7", ordinal: 7 }
    ],
    daysPerYear: 360,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", monthStart: 12, monthEnd: 2 },
      { name: "NCAL.Season.Spring", monthStart: 3, monthEnd: 5 },
      { name: "NCAL.Season.Summer", monthStart: 6, monthEnd: 8 },
      { name: "NCAL.Season.Autumn", monthStart: 9, monthEnd: 11 }
    ]
  },
  daylight: { shortest: 8, longest: 16, winterSolstice: 360 },
  moons: [{ name: "NCAL.Moon.Moon", cycle: 30, full: { year: 1, month: 1, day: 15 }, color: "#e8e8e8" }]
};
