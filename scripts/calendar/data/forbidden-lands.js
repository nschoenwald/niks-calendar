// Forbidden Lands. The dates of the full moons are not official.
// Dates and names after the calendar in Calendaria, (c) 2025 3 Death Saves, MIT licence. Not checked against an official source.
export default {
  name: "NCAL.Calendar.forbidden-lands",
  years: { yearZero: 1165, firstWeekday: 0 },
  months: {
    values: [
      { name: "Springrise", ordinal: 1, days: 45 },
      { name: "Springwane", ordinal: 2, days: 46 },
      { name: "Summerrise", ordinal: 3, days: 46 },
      { name: "Summerwane", ordinal: 4, days: 46 },
      { name: "Fallrise", ordinal: 5, days: 45 },
      { name: "Fallwane", ordinal: 6, days: 46 },
      { name: "Winterrise", ordinal: 7, days: 45 },
      { name: "Winterwane", ordinal: 8, days: 46 }
    ]
  },
  days: {
    values: [
      { name: "Sunday", ordinal: 1 },
      { name: "Moonday", ordinal: 2 },
      { name: "Bloodday", ordinal: 3 },
      { name: "Earthday", ordinal: 4 },
      { name: "Growthday", ordinal: 5 },
      { name: "Feastday", ordinal: 6 },
      { name: "Stillday", ordinal: 7 }
    ],
    daysPerYear: 365,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Spring", dayStart: 1, dayEnd: 91 },
      { name: "NCAL.Season.Summer", dayStart: 92, dayEnd: 183 },
      { name: "NCAL.Season.Autumn", dayStart: 184, dayEnd: 274 },
      { name: "NCAL.Season.Winter", dayStart: 275, dayEnd: 365 }
    ]
  },
  era: "AS",
  daylight: { shortest: 6, longest: 18, winterSolstice: 320 },
  moons: [
    { name: "NCAL.Moon.Moon", cycle: 30, full: { year: 1165, month: 1, day: 1 }, color: "#e8e8e8" }
  ]
};
