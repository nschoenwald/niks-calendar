// Absalom Reckoning + 2500 years, same months.
export default {
  name: "NCAL.Calendar.golarion-imperial",
  years: { yearZero: 7224, firstWeekday: 0, leapYear: { leapStart: 0, leapInterval: 4 } },
  months: {
    values: [
      { name: "Abadius", ordinal: 1, days: 31 },
      { name: "Calistril", ordinal: 2, days: 28, leapDays: 29 },
      { name: "Pharast", ordinal: 3, days: 31 },
      { name: "Gozran", ordinal: 4, days: 30 },
      { name: "Desnus", ordinal: 5, days: 31 },
      { name: "Sarenith", ordinal: 6, days: 30 },
      { name: "Erastus", ordinal: 7, days: 31 },
      { name: "Arodus", ordinal: 8, days: 31 },
      { name: "Rova", ordinal: 9, days: 30 },
      { name: "Lamashan", ordinal: 10, days: 31 },
      { name: "Neth", ordinal: 11, days: 30 },
      { name: "Kuthona", ordinal: 12, days: 31 }
    ]
  },
  days: {
    values: [
      { name: "Moonday", ordinal: 1 },
      { name: "Toilday", ordinal: 2 },
      { name: "Wealday", ordinal: 3 },
      { name: "Oathday", ordinal: 4 },
      { name: "Fireday", ordinal: 5 },
      { name: "Starday", ordinal: 6 },
      { name: "Sunday", ordinal: 7 }
    ],
    daysPerYear: 365,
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
  era: "IC",
  leapRule: "always",
  daylight: { shortest: 8, longest: 16, winterSolstice: 355 },
  moons: [{ name: "Somal", cycle: 29.5, full: { year: 7224, month: 1, day: 25 }, color: "#e8e8e8" }]
};
