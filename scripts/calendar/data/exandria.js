// Moon cycles and dates of the full moons are not official.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence.
export default {
  name: "NCAL.Calendar.exandria",
  years: { yearZero: 836, firstWeekday: 0 },
  months: {
    values: [
      { name: "Horisal", ordinal: 1, days: 29 },
      { name: "Misuthar", ordinal: 2, days: 30 },
      { name: "Dualahei", ordinal: 3, days: 30 },
      { name: "Thunsheer", ordinal: 4, days: 31 },
      { name: "Unndilar", ordinal: 5, days: 28 },
      { name: "Brussendar", ordinal: 6, days: 31 },
      { name: "Sydenstar", ordinal: 7, days: 32 },
      { name: "Fessuran", ordinal: 8, days: 29 },
      { name: "Quen'pillar", ordinal: 9, days: 27 },
      { name: "Cuersaar", ordinal: 10, days: 29 },
      { name: "Duscar", ordinal: 11, days: 32 }
    ]
  },
  days: {
    values: [
      { name: "Miresen", ordinal: 1 },
      { name: "Grissen", ordinal: 2 },
      { name: "Whelsen", ordinal: 3 },
      { name: "Conthsen", ordinal: 4 },
      { name: "Folsen", ordinal: 5 },
      { name: "Yulisen", ordinal: 6 },
      { name: "Da'leysen", ordinal: 7 }
    ],
    daysPerYear: 328,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Winter", dayStart: 298, dayEnd: 71 },
      { name: "NCAL.Season.Spring", dayStart: 72, dayEnd: 145 },
      { name: "NCAL.Season.Summer", dayStart: 146, dayEnd: 213 },
      { name: "NCAL.Season.Autumn", dayStart: 214, dayEnd: 297 }
    ]
  },
  era: "PD",
  daylight: { shortest: 9, longest: 15, winterSolstice: 298 },
  moons: [
    { name: "Catha", cycle: 33, full: { year: 836, month: 1, day: 1 }, color: "#e8e8e8" },
    { name: "Ruidus", cycle: 164, full: { year: 836, month: 1, day: 1 }, color: "#a03030" }
  ]
};
