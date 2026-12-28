import SystemAdapter from "./base.js";
import Dnd5eAdapter from "./dnd5e.js";
import Pf2eAdapter from "./pf2e.js";

const ADAPTERS = { dnd5e: Dnd5eAdapter, pf2e: Pf2eAdapter, sf2e: Pf2eAdapter };

/** What the running game system needs. */
export let adapter = new SystemAdapter();

/** Choose the adapter for the system. Runs in `init`, before anything asks for the calendar. */
export function chooseAdapter() {
  adapter = new (ADAPTERS[game.system.id] ?? SystemAdapter)();
}
