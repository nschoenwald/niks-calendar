// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.barovia",
  years: { yearZero: 735, firstWeekday: 0, leapYear: { leapStart: 1, leapInterval: 4 } },
  months: {
    values: [
      { name: "Yinvar", ordinal: 1, days: 31 },
      { name: "Fivral", ordinal: 2, days: 28, leapDays: 29 },
      { name: "Mart", ordinal: 3, days: 31 },
      { name: "Apryl", ordinal: 4, days: 30 },
      { name: "Mai", ordinal: 5, days: 31 },
      { name: "Eyune", ordinal: 6, days: 30 },
      { name: "Eyule", ordinal: 7, days: 31 },
      { name: "Avgust", ordinal: 8, days: 31 },
      { name: "Sintyavr", ordinal: 9, days: 30 },
      { name: "Octyavr", ordinal: 10, days: 31 },
      { name: "Nekavr", ordinal: 11, days: 30 },
      { name: "Dekavr", ordinal: 12, days: 31 }
    ]
  },
  days: {
    values: [
      { name: "Ponedi", ordinal: 1 },
      { name: "Vtordi", ordinal: 2 },
      { name: "Sredi", ordinal: 3 },
      { name: "Zhevdi", ordinal: 4 },
      { name: "Pyatdi", ordinal: 5 },
      { name: "Subodi", ordinal: 6 },
      { name: "Nedelya", ordinal: 7 }
    ],
    daysPerYear: 365,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", dayStart: 355, dayEnd: 78 },
      { name: "NCAL.Season.Spring", dayStart: 79, dayEnd: 171 },
      { name: "NCAL.Season.Summer", dayStart: 172, dayEnd: 265 },
      { name: "NCAL.Season.Autumn", dayStart: 266, dayEnd: 354 }
    ]
  },
  leapRule: "always",
  daylight: { shortest: 8, longest: 16, winterSolstice: 355 },
  moons: [{ name: "NCAL.Moon.Moon", cycle: 28, full: { year: 735, month: 1, day: 14 }, color: "#c0c0c0" }]
};
