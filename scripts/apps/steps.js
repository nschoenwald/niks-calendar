import { DEFAULT_STEPS, MAX_STEPS, MODULE_ID, SETTINGS, STEP_UNITS, getSetting, setSetting } from "../constants.js";
import { cleanSteps } from "../time/steps.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Window for the time buttons on the bar. Every GM has their own. */
export default class StepsApp extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "niks-calendar-steps",
    tag: "form",
    classes: ["niks-calendar", "ncal-steps-config"],
    window: { title: "NCAL.Steps.Title", icon: "fa-solid fa-forward-step", contentClasses: ["standard-form"] },
    position: { width: 380 },
    form: { handler: StepsApp.#onSubmit, closeOnSubmit: true },
    actions: { addStep: StepsApp.#onAdd, removeStep: StepsApp.#onRemove, resetSteps: StepsApp.#onReset }
  };

  static PARTS = {
    form: { template: `modules/${MODULE_ID}/templates/steps.hbs` },
    footer: { template: "templates/generic/form-footer.hbs" }
  };

  /** The buttons as edited in this window, saved on submit. */
  #steps = cleanSteps(getSetting(SETTINGS.steps));
  #dragged = null;

  async _prepareContext() {
    return {
      steps: this.#steps,
      units: Object.fromEntries(STEP_UNITS.map(unit => [unit, `NCAL.Unit.${unit}`])),
      hint: _loc("NCAL.Steps.Hint", { max: MAX_STEPS }),
      isFull: this.#steps.length >= MAX_STEPS,
      buttons: [
        { type: "button", action: "resetSteps", icon: "fa-solid fa-arrow-rotate-left", label: "NCAL.Steps.Reset" },
        { type: "submit", icon: "fa-solid fa-floppy-disk", label: "NCAL.Setup.Save" }
      ]
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    for ( const row of this.element.querySelectorAll(".ncal-step-row") ) {
      const handle = row.querySelector(".ncal-handle");
      handle.addEventListener("dragstart", event => {
        this.#read();
        this.#dragged = Number(row.dataset.index);
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setDragImage(row, 0, 0);
      });
      row.addEventListener("dragover", event => {
        if ( this.#dragged !== null ) event.preventDefault();
      });
      row.addEventListener("drop", event => {
        if ( this.#dragged === null ) return;
        event.preventDefault();
        const [step] = this.#steps.splice(this.#dragged, 1);
        this.#steps.splice(Number(row.dataset.index), 0, step);
        this.#dragged = null;
        this.render();
      });
      handle.addEventListener("dragend", () => this.#dragged = null);
    }
  }

  /** Take over what is in the form, so that rendering again keeps it. */
  #read() {
    this.#steps = Array.from(this.element.querySelectorAll(".ncal-step-row"), row => ({
      value: Math.round(Number(row.querySelector("input").value)) || 1, unit: row.querySelector("select").value
    }));
  }

  static #onAdd() {
    this.#read();
    this.#steps.push({ value: 1, unit: "hour" });
    this.render();
  }

  static #onRemove(event, target) {
    this.#read();
    this.#steps.splice(Number(target.closest(".ncal-step-row").dataset.index), 1);
    this.render();
  }

  static #onReset() {
    this.#steps = foundry.utils.deepClone(DEFAULT_STEPS);
    this.render();
  }

  static async #onSubmit() {
    this.#read();
    await setSetting(SETTINGS.steps, cleanSteps(this.#steps));
  }
}
