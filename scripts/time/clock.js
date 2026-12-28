import { SETTINGS, getSetting, setSetting } from "../constants.js";
import { changeTime } from "./change.js";

/** Every world time change is saved by the server and makes all clients check their effects, so don't do it often. */
const WRITE_INTERVAL = 10_000;

/** A computer that was asleep must not add hours. */
const MAX_GAP = 60_000;

let timer = null;
let last = 0;
let collected = 0;

/** Whether the clock would run now, apart from being switched on. */
const isHeld = () => game.paused || game.combats.some(combat => combat.started);

export const isClockRunning = () => getSetting(SETTINGS.clockRunning);
export const isClockHeld = () => isClockRunning() && isHeld();
export const toggleClock = () => setSetting(SETTINGS.clockRunning, !isClockRunning());

async function tick() {
  const now = performance.now();
  const elapsed = Math.min(now - last, MAX_GAP);
  last = now;
  if ( !game.user.isActiveGM || isHeld() ) return;
  collected += (elapsed / 1000) * getSetting(SETTINGS.clockSpeed);
  const { secondsPerMinute } = game.time.calendar.days;
  const seconds = Math.floor(collected / secondsPerMinute) * secondsPerMinute;
  if ( !seconds ) return;
  collected -= seconds;
  await changeTime(game.time.worldTime + seconds, { source: "clock" });
}

/** Start or stop this client's timer, after loading and when the setting changes. */
export function updateClock() {
  const run = game.user.isGM && isClockRunning();
  if ( run === !!timer ) return;
  if ( timer ) {
    clearInterval(timer);
    timer = null;
    return;
  }
  last = performance.now();
  collected = 0;
  timer = setInterval(tick, WRITE_INTERVAL);
}
