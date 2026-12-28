import { SETTINGS, getSetting, setSetting } from "../constants.js";

const DRAG_THRESHOLD = 10;
const DOCKS = { top: "#ui-top", bottom: "#ui-bottom" };

/** Where the bar is: at the top or bottom of the screen, moved by dragging and remembered for each user. */
export default class HudDock {
  #app;
  #drag = null;
  #suppressClick = false;
  #onMove = this.#onPointerMove.bind(this);
  #onUp = this.#onPointerUp.bind(this);
  #onKey = this.#onKeyDown.bind(this);

  constructor(app) {
    this.#app = app;
  }

  /** @returns {"top"|"bottom"} */
  get position() {
    const position = getSetting(SETTINGS.dock) || getSetting(SETTINGS.defaultDock);
    return position === "bottom" ? "bottom" : "top";
  }

  /** Put the bar where it belongs. At the bottom that is right above the hotbar. */
  place(element = this.#app.element) {
    const { position } = this;
    const area = document.querySelector(DOCKS[position]);
    if ( !element || !area ) return;
    element.dataset.dock = position;
    element.dataset.tooltipDirection = position === "top" ? "DOWN" : "UP";
    const hotbar = position === "bottom" ? area.querySelector(":scope > #hotbar") : null;
    if ( (element.parentElement !== area) || (hotbar && (element.nextElementSibling !== hotbar)) ) {
      area.insertBefore(element, hotbar);
    }
  }

  move(position) {
    return setSetting(SETTINGS.dock, position);
  }

  /* -------------------------------------------- */

  activate(element) {
    element.addEventListener("pointerdown", this.#onPointerDown.bind(this));
    // Releasing the mouse after a drag also fires a click, which must not press anything.
    element.addEventListener("click", event => {
      if ( !this.#suppressClick ) return;
      this.#suppressClick = false;
      event.stopPropagation();
      event.preventDefault();
    }, { capture: true });
  }

  #onPointerDown(event) {
    this.#suppressClick = false;
    if ( (event.button !== 0) || this.#drag || event.target.closest("[data-no-drag]") ) return;
    this.#drag = { x: event.clientX, y: event.clientY, active: false, target: this.position };
    window.addEventListener("pointermove", this.#onMove);
    window.addEventListener("pointerup", this.#onUp);
    window.addEventListener("pointercancel", this.#onUp);
  }

  #onPointerMove(event) {
    const drag = this.#drag;
    const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
    if ( !drag.active ) {
      if ( Math.hypot(dx, dy) < DRAG_THRESHOLD ) return;
      this.#startDrag();
    }
    // The interface scale: mouse positions are screen pixels, the translation is in unscaled ones.
    this.#app.element.style.translate = `${dx / drag.scale}px ${dy / drag.scale}px`;
    drag.target = event.clientY < (window.innerHeight / 2) ? "top" : "bottom";
    for ( const [position, marker] of Object.entries(drag.markers) ) {
      marker.classList.toggle("target", position === drag.target);
    }
  }

  #startDrag() {
    const { element } = this.#app;
    const drag = this.#drag;
    drag.active = true;
    drag.scale = (element.getBoundingClientRect().height / element.offsetHeight) || 1;
    this.#app.closeMenu();
    game.tooltip.deactivate();
    element.classList.add("dragging");
    const middle = document.getElementById("ui-middle").getBoundingClientRect();
    drag.markers = Object.fromEntries(Object.keys(DOCKS).map(position => {
      const marker = document.createElement("div");
      marker.className = `ncal-dock-marker ${position}`;
      Object.assign(marker.style, { left: `${middle.left}px`, width: `${middle.width}px` });
      document.body.append(marker);
      return [position, marker];
    }));
    window.addEventListener("keydown", this.#onKey, { capture: true });
  }

  #onPointerUp(event) {
    const { active, target } = this.#drag;
    this.stop();
    if ( !active || (event.type === "pointercancel") ) return;
    this.#suppressClick = true;
    // A click only follows if the mouse is still over the bar. Don't swallow a later one.
    setTimeout(() => this.#suppressClick = false, 50);
    if ( target !== this.position ) this.move(target);
  }

  #onKeyDown(event) {
    if ( event.key !== "Escape" ) return;
    event.preventDefault();
    event.stopPropagation();
    this.stop();
    this.#suppressClick = true;
  }

  /** End a drag and put everything back. */
  stop() {
    for ( const marker of Object.values(this.#drag?.markers ?? {}) ) marker.remove();
    this.#drag = null;
    const { element } = this.#app;
    if ( element ) {
      element.classList.remove("dragging");
      element.style.translate = "";
    }
    window.removeEventListener("pointermove", this.#onMove);
    window.removeEventListener("pointerup", this.#onUp);
    window.removeEventListener("pointercancel", this.#onUp);
    window.removeEventListener("keydown", this.#onKey, { capture: true });
  }
}
