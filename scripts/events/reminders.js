import { dayNumber, formatDate, formatTime } from "../calendar/dates.js";
import { getEvents } from "./store.js";

/** Longer jumps only look at the last part, and a message never lists more events than this. */
const MAX_DAYS = 400;
const MAX_LINES = 15;

/** Events that start after `from`, up to and including `to`. */
export function getStartedEvents(from, to) {
  const { calendar } = game.time;
  const last = dayNumber(calendar, to);
  const first = Math.max(dayNumber(calendar, from), last - MAX_DAYS);
  return getEvents(first, last, { onlyStarts: true }).filter(event => (event.time > from) && (event.time <= to));
}

async function post(events, whisper) {
  const { calendar } = game.time;
  const { escapeHTML } = foundry.utils;
  const lines = events.slice(0, MAX_LINES).map(({ uuid, name, data, time }) => {
    let date = formatDate(calendar, time, { weekday: false });
    if ( data.start.hour !== null ) date += `, ${formatTime(calendar, time)}`;
    return `<li><i class="${escapeHTML(data.icon)}" style="color: ${escapeHTML(String(data.color))}" inert></i>
      <span>@UUID[${uuid}]{${escapeHTML(name).replaceAll(/[{}[\]]/g, "")}}<small>${escapeHTML(date)}</small></span></li>`;
  });
  const more = events.length - lines.length;
  return getDocumentClass("ChatMessage").create({
    content: `<ul class="ncal-reminder">${lines.join("")}</ul>${more > 0
      ? `<p>${_loc("NCAL.Reminder.More", { n: more })}</p>` : ""}`,
    speaker: { alias: _loc("NCAL.Reminder.Title") },
    whisper
  });
}

/** One message for everyone and one for the GMs, no matter how many events there are. Runs for the active GM. */
export async function sendReminders(events) {
  const remind = events.filter(event => event.data.remind !== "none");
  const isPublic = event => (event.data.remind === "players") && !event.hidden;
  const forAll = remind.filter(isPublic);
  const forGM = remind.filter(event => !isPublic(event));
  if ( forAll.length ) await post(forAll, []);
  if ( forGM.length ) await post(forGM, game.users.filter(user => user.isGM).map(user => user.id));
}
