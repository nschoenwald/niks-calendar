// Forgotten Realms, for game systems other than D&D 5e. Same days as in the D&D 5e system, which brings its own.
import extras from "./extras.js";

export default {
  ...extras.harptos,
  name: "NCAL.Calendar.harptos",
  years: { yearZero: 1501, firstWeekday: 0, leapYear: { leapStart: 0, leapInterval: 4 } },
  months: {
    values: [
      { name: "Hammer", ordinal: 1, days: 31 },
      { name: "Alturiak", ordinal: 2, days: 30 },
      { name: "Ches", ordinal: 3, days: 30 },
      { name: "Tarsakh", ordinal: 4, days: 31 },
      { name: "Mirtul", ordinal: 5, days: 30 },
      { name: "Kythorn", ordinal: 6, days: 30 },
      { name: "Flamerule", ordinal: 7, days: 31, leapDays: 32 },
      { name: "Eleasis", ordinal: 8, days: 30 },
      { name: "Eleint", ordinal: 9, days: 31 },
      { name: "Marpenoth", ordinal: 10, days: 30 },
      { name: "Uktar", ordinal: 11, days: 31 },
      { name: "Nightal", ordinal: 12, days: 30 }
    ]
  },
  days: {
    values: [
      { name: "NCAL.Athas.Day1", abbreviation: "1", ordinal: 1 },
      { name: "NCAL.Athas.Day2", abbreviation: "2", ordinal: 2 },
      { name: "NCAL.Athas.Day3", abbreviation: "3", ordinal: 3 },
      { name: "NCAL.Athas.Day4", abbreviation: "4", ordinal: 4 },
      { name: "NCAL.Athas.Day5", abbreviation: "5", ordinal: 5 },
      { name: "NCAL.Athas.Day6", abbreviation: "6", ordinal: 6 },
      { name: "NCAL.Athas.Day7", abbreviation: "7", ordinal: 7 },
      { name: "NCAL.Athas.Day8", abbreviation: "8", ordinal: 8 },
      { name: "NCAL.Athas.Day9", abbreviation: "9", ordinal: 9 },
      { name: "NCAL.Athas.Day10", abbreviation: "10", ordinal: 10 }
    ],
    daysPerYear: 365,
    hoursPerDay: 24,
    minutesPerHour: 60,
    secondsPerMinute: 60
  },
  seasons: {
    values: [
      { name: "NCAL.Season.Spring", dayStart: 79, dayEnd: 171 },
      { name: "NCAL.Season.Summer", dayStart: 172, dayEnd: 263 },
      { name: "NCAL.Season.Autumn", dayStart: 264, dayEnd: 353 },
      { name: "NCAL.Season.Winter", dayStart: 354, dayEnd: 78 }
    ]
  },
  numberedWeekdays: true,
  festivals: [
    { name: "Midwinter", month: 1, day: 31 },
    { name: "Greengrass", month: 4, day: 31 },
    { name: "Midsummer", month: 7, day: 31 },
    { name: "Shieldmeet", month: 7, day: 32 },
    { name: "Highharvestide", month: 9, day: 31 },
    { name: "The Feast of the Moon", month: 11, day: 31 }
  ]
};
