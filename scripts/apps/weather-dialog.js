import { SETTINGS, getSetting } from "../constants.js";
import { dayStart, formatDate } from "../calendar/dates.js";
import { WEATHER_TYPES } from "../weather/climates.js";
import { formatTemperature, getWeather, setWeather } from "../weather/overrides.js";

const toCelsius = value => (getSetting(SETTINGS.temperatureUnit) === "f" ? Math.round((value - 32) * 5 / 9) : value);

/**
 * Let the GM change the weather of a day.
 * @param {number} day       Day number
 * @param {string} climate
 */
export async function editWeather(day, climate) {
  const weather = getWeather(day, climate);
  if ( !weather ) return;
  const { createFormGroup, createNumberInput, createSelectInput } = foundry.applications.fields;
  const { calendar } = game.time;
  const unit = getSetting(SETTINGS.temperatureUnit) === "f" ? "°F" : "°C";

  const content = document.createElement("div");
  content.append(
    createFormGroup({
      label: _loc("NCAL.Weather.Type"),
      input: createSelectInput({
        name: "type", value: weather.type, localize: true,
        options: Object.keys(WEATHER_TYPES).map(type => ({ value: type, label: `NCAL.Weather.${type}` }))
      })
    }),
    createFormGroup({
      label: _loc("NCAL.Weather.Temperature", { unit }), hint: _loc("NCAL.Weather.TemperatureHint"),
      input: createNumberInput({ name: "temperature", step: 1, placeholder: parseInt(formatTemperature(weather.temperature)) })
    }),
    createFormGroup({
      label: _loc("NCAL.Weather.Days"),
      input: createNumberInput({ name: "days", value: 1, min: 1, max: 100, step: 1 })
    })
  );

  const result = await foundry.applications.api.DialogV2.wait({
    window: { title: _loc("NCAL.Weather.ChangeTitle", { date: formatDate(calendar, dayStart(calendar, day), { weekday: false }) }),
      icon: "fa-solid fa-cloud-sun" },
    position: { width: 420 },
    content,
    buttons: [
      { action: "reset", icon: "fa-solid fa-rotate-left", label: "NCAL.Weather.Reset", disabled: !weather.changed },
      { action: "roll", icon: "fa-solid fa-dice", label: "NCAL.Weather.Roll" },
      { action: "save", icon: "fa-solid fa-floppy-disk", label: "NCAL.Setup.Save", default: true }
    ].map(button => ({
      ...button,
      callback: (_event, { form }) => ({
        action: button.action, days: Math.clamp(form.elements.days.valueAsNumber || 1, 1, 100),
        type: form.elements.type.value, temperature: form.elements.temperature.valueAsNumber
      })
    }))
  });
  if ( !result ) return;
  const { action, days, type, temperature } = result;
  const change = action === "reset" ? null : action === "roll" ? { roll: true }
    : { type, temperature: Number.isFinite(temperature) ? toCelsius(temperature) : undefined };
  return setWeather(day, change, { days, climate });
}
