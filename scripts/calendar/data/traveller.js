// Traveller, the Third Imperium. Days are counted through the year: the first one is Holiday and outside the week.
// Many worlds, so no seasons and no moons.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.traveller",
  years: { yearZero: 1105, firstWeekday: 0 },
  months: {
    values: [
      { name: "Imperial", ordinal: 1, days: 365 }
    ]
  },
  days: {
    values: [
      { name: "Wonday", ordinal: 1 },
      { name: "Tuday", ordinal: 2 },
      { name: "Thirday", ordinal: 3 },
      { name: "Forday", ordinal: 4 },
      { name: "Fiday", ordinal: 5 },
      { name: "Sixday", ordinal: 6 },
      { name: "Senday", ordinal: 7 }
    ],
    daysPerYear: 365,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: []
  },
  festivals: [{ name: "Holiday", month: 1, day: 1 }],
  week: "skip",
  daylight: { shortest: 12, longest: 12, winterSolstice: null },
  moons: []
};
