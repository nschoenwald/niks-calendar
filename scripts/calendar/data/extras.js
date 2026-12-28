/**
 * What this module adds to calendars that come from the game system (dnd5e's calendar ids) or from Foundry.
 * The calendars themselves are never copied.
 */
const WHITE = "#e8e8e8";

const khorvaireMoon = (name, weeks, color) => ({
  name, cycle: weeks * 7, full: { year: -2202, month: 1, day: 1 }, color
});

export default {
  gregorian: {
    daylight: { shortest: 8, longest: 16, winterSolstice: 355 },
    moons: [{ name: "NCAL.Moon.Moon", cycle: 29.53059, full: { year: 2000, month: 1, day: 21 }, color: WHITE }]
  },

  // Celene is full in the middle of each of the four festivals, both moons are full in the middle of Needfest.
  greyhawk: {
    era: "CY",
    festivalMonths: [1, 5, 9, 13],
    daylight: { shortest: 8, longest: 16, winterSolstice: 3 },
    moons: [
      { name: "Luna", cycle: 28, full: { year: 576, month: 1, day: 3 }, color: WHITE },
      { name: "Celene", cycle: 90, full: { year: 576, month: 1, day: 3 }, color: "#87ceeb" }
    ]
  },

  // 48 cycles of Selûne in four years with one leap day (1461 days). The date of the full moon is not official.
  harptos: {
    era: "DR",
    week: "month",
    daylight: { shortest: 8, longest: 16, winterSolstice: 354 },
    moons: [{ name: "Selûne", cycle: 30.4375, full: { year: 1501, month: 1, day: 1 }, color: "#c8d0e0" }]
  },

  // Cycles in weeks and the last time all twelve were full: a fan calculation, https://www.enworld.org/threads/moon-cycles.170091/
  khorvaire: {
    era: "YK",
    daylight: { shortest: 9, longest: 15, winterSolstice: 14 },
    moons: [
      khorvaireMoon("Zarantyr", 11, "#add8e6"), khorvaireMoon("Olarune", 8, "#ffc48a"),
      khorvaireMoon("Therendor", 6, "#90ee90"), khorvaireMoon("Eyre", 9, "#c0c0c0"),
      khorvaireMoon("Dravago", 13, "#b39ddb"), khorvaireMoon("Nymm", 4, "#ffe082"),
      khorvaireMoon("Lharvion", 14, "#e0e0e0"), khorvaireMoon("Barrakas", 15, "#f5f5f5"),
      khorvaireMoon("Rhaan", 7, "#64b5f6"), khorvaireMoon("Sypheros", 5, "#8d8d9a"),
      khorvaireMoon("Aryth", 12, "#ff8a65"), khorvaireMoon("Vult", 10, "#9e9e9e")
    ]
  }
};
