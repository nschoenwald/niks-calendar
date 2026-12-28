// Trisurus. The eras are left out, a calendar has only one here. Many worlds, so no seasons and no moons.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.astramark",
  years: { yearZero: 47544, firstWeekday: 0 },
  months: {
    values: [
      { name: "Primus", ordinal: 1, days: 30 },
      { name: "Stellaris", ordinal: 2, days: 30 },
      { name: "Florens", ordinal: 3, days: 30 },
      { name: "Solara", ordinal: 4, days: 30 },
      { name: "Crescens", ordinal: 5, days: 30 },
      { name: "Apex", ordinal: 6, days: 30 },
      { name: "Harvest", ordinal: 7, days: 30 },
      { name: "Autumnis", ordinal: 8, days: 30 },
      { name: "Twilight", ordinal: 9, days: 30 },
      { name: "Hibernus", ordinal: 10, days: 30 },
      { name: "Darkening", ordinal: 11, days: 30 },
      { name: "Renewal", ordinal: 12, days: 30 }
    ]
  },
  days: {
    values: [
      { name: "First Day", ordinal: 1 },
      { name: "Second Day", ordinal: 2 },
      { name: "Third Day", ordinal: 3 },
      { name: "Fourth Day", ordinal: 4 },
      { name: "Fifth Day", ordinal: 5 },
      { name: "Sixth Day", ordinal: 6 },
      { name: "Seventh Day", ordinal: 7 },
      { name: "Eighth Day", ordinal: 8 },
      { name: "Ninth Day", ordinal: 9 },
      { name: "Tenth Day", ordinal: 10 }
    ],
    daysPerYear: 360,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: []
  },
  daylight: { shortest: 12, longest: 12, winterSolstice: null },
  moons: []
};
