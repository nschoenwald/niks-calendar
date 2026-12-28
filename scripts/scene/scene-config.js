import { FLAGS, MODULE_ID, SETTINGS, getSetting } from "../constants.js";
import { CLIMATES, NO_CLIMATE } from "../weather/climates.js";

/** Adds the calendar's choices to the Environment tab of the scene configuration. */
export function onRenderSceneConfig(app, element) {
  const tab = element.querySelector('.tab[data-tab="environment"]');
  if ( !tab || tab.querySelector(".ncal-scene") ) return;
  const { createFormGroup, createSelectInput } = foundry.applications.fields;
  const scene = app.document;
  const group = (flag, label, options, value) => createFormGroup({
    label: `NCAL.Scene.${label}`, hint: `NCAL.Scene.${label}Hint`, localize: true, rootId: app.id,
    input: createSelectInput({ name: `flags.${MODULE_ID}.${flag}`, options, value, localize: true })
  });
  const choices = ["Auto", "Yes", "No"].map(id => ({ value: id.toLowerCase(), label: `NCAL.Scene.${id}` }));
  const climates = [
    { value: "", label: "NCAL.Scene.WorldClimate" },
    ...[...Object.keys(CLIMATES), NO_CLIMATE].map(id => ({ value: id, label: `NCAL.Climate.${id}` }))
  ];

  const fieldset = document.createElement("fieldset");
  fieldset.className = "ncal-scene";
  const legend = document.createElement("legend");
  legend.textContent = _loc("NCAL.Scene.Legend");
  fieldset.append(legend);
  if ( getSetting(SETTINGS.darkness) ) {
    fieldset.append(group(FLAGS.sceneDarkness, "Darkness", choices, scene.getFlag(MODULE_ID, FLAGS.sceneDarkness) ?? "auto"));
  }
  if ( getSetting(SETTINGS.weatherEffects) ) {
    fieldset.append(group(FLAGS.sceneWeather, "Weather", choices, scene.getFlag(MODULE_ID, FLAGS.sceneWeather) ?? "auto"));
  }
  fieldset.append(group(FLAGS.sceneClimate, "Climate", climates, scene.getFlag(MODULE_ID, FLAGS.sceneClimate) ?? ""));

  // After the fieldset with the darkness level
  const anchor = tab.querySelector('[name="environment.darknessLock"]')?.closest("fieldset");
  if ( anchor ) anchor.after(fieldset);
  else tab.append(fieldset);
}
