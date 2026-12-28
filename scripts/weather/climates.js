/**
 * Climates. Temperatures are daily highs in °C.
 * - mean, season: yearly average and how far summer and winter are from it
 * - spread: how much it varies from day to day
 * - wet: chance of rain or snow on a winter and a summer day
 * - wind, fog: chance of strong wind, chance of fog on a calm and grey day
 */
export const CLIMATES = {
  temperate: { mean: 13, season: 11, spread: 5, wet: [.4, .32], wind: .15, fog: .25 },
  coastal: { mean: 13, season: 7, spread: 3.5, wet: [.5, .33], wind: .3, fog: .3 },
  continental: { mean: 10, season: 18, spread: 6, wet: [.28, .32], wind: .15, fog: .12 },
  arctic: { mean: -10, season: 15, spread: 6, wet: [.3, .3], wind: .3, fog: .15 },
  desert: { mean: 30, season: 11, spread: 4, wet: [.07, .02], wind: .2, fog: .01 },
  tropical: { mean: 30, season: 2, spread: 2, wet: [.2, .65], wind: .15, fog: .1 }
};

/** Underground, other planes and the like. */
export const NO_CLIMATE = "none";

/** Weather types with their icon and the scene effect of Foundry that suits them. */
export const WEATHER_TYPES = {
  clear: { icon: "fa-solid fa-sun", nightIcon: "fa-solid fa-moon", effect: "" },
  cloudy: { icon: "fa-solid fa-cloud-sun", nightIcon: "fa-solid fa-cloud-moon", effect: "" },
  overcast: { icon: "fa-solid fa-cloud", effect: "" },
  fog: { icon: "fa-solid fa-smog", effect: "fog", wind: "none" },
  rain: { icon: "fa-solid fa-cloud-rain", effect: "rain", precipitation: "light" },
  storm: { icon: "fa-solid fa-cloud-bolt", effect: "rainStorm", precipitation: "heavy", wind: "strong" },
  snow: { icon: "fa-solid fa-snowflake", effect: "snow", precipitation: "light" },
  blizzard: { icon: "fa-solid fa-icicles", effect: "blizzard", precipitation: "heavy", wind: "strong" },
  heat: { icon: "fa-solid fa-temperature-high", effect: "" }
};
