import { TIME_OPTIONS } from "../constants.js";

/** The last time changes, for undo. Every GM's client keeps the same list, because it follows the world time. */
const history = [];
const HISTORY_LENGTH = 20;

/**
 * Set the world time.
 * @param {number} time
 * @param {object} [options]
 * @param {boolean} [options.correct]  The date was only wrong: no recovery, no reminders
 * @param {"clock"|"undo"} [options.source]
 */
export function changeTime(time, { correct = false, source } = {}) {
  time = Math.round(time);
  if ( !Number.isSafeInteger(time) ) return;
  if ( !game.user.isGM ) return void ui.notifications.warn("NCAL.Errors.OnlyGM", { localize: true });
  if ( time === game.time.worldTime ) return;
  return game.time.set(time, { [TIME_OPTIONS]: { correct, source } });
}

/** Keep track of a change, called for every change of the world time. */
export function recordChange(worldTime, delta, options) {
  const { source } = options[TIME_OPTIONS] ?? {};
  if ( !delta ) return;
  if ( source === "undo" ) return void history.pop();
  const last = history.at(-1);
  // The running clock counts as one change.
  if ( (source === "clock") && (last?.source === "clock") ) return;
  history.push({ before: worldTime - delta, source });
  if ( history.length > HISTORY_LENGTH ) history.shift();
}

/** The time an undo would go back to, or null. */
export const getUndoTime = () => history.at(-1)?.before ?? null;

export function undo() {
  const time = getUndoTime();
  if ( time === null ) return;
  return changeTime(time, { correct: true, source: "undo" });
}
