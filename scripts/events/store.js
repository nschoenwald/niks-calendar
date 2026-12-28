/** Reads and writes events. The only file that touches the journal. */
import { FLAGS, MODULE_ID } from "../constants.js";
import { dayNumber, dayStart } from "../calendar/dates.js";
import EventData from "./event-data.js";
import { getOccurrences } from "./repeat.js";

/**
 * @typedef {object} CalendarEvent
 * @property {string} uuid
 * @property {string} name
 * @property {EventData} data
 * @property {JournalEntryPage} page
 * @property {boolean} hidden          Only the GM can see it
 */

/** All events of the world, read once and dropped whenever a journal changes. */
let cache = null;
const reported = new Set();

const { INHERIT, NONE, OBSERVER } = CONST.DOCUMENT_OWNERSHIP_LEVELS;

const getJournals = () => game.journal.filter(entry => entry.getFlag(MODULE_ID, FLAGS.journal));

export const clearEventCache = () => cache = null;

function readEvent(page) {
  const source = page.getFlag(MODULE_ID, FLAGS.event);
  if ( !source ) return null;
  try {
    const data = new EventData(foundry.utils.deepClone(source), { strict: true });
    return { uuid: page.uuid, name: page.name, data, page };
  } catch (error) {
    if ( game.user.isGM && !reported.has(page.uuid) ) {
      reported.add(page.uuid);
      console.warn(`${MODULE_ID} | Unreadable event`, page.uuid, error);
      ui.notifications.warn("NCAL.Event.Broken", { format: { name: page.name } });
    }
    return null;
  }
}

/** @returns {CalendarEvent[]}  The events this user may see */
export function getAllEvents() {
  cache ??= getJournals().flatMap(journal => journal.pages.map(readEvent).filter(event => event));
  return cache.filter(({ page }) => page.testUserPermission(game.user, "OBSERVER")).map(event => ({
    ...event,
    // Pages without an own setting take the one of the journal.
    hidden: (event.page.ownership.default === INHERIT ? event.page.parent.ownership.default : event.page.ownership.default) < OBSERVER
  }));
}

/**
 * Events in a range of days, sorted by time.
 * @param {number} from       Day number
 * @param {number} to         Day number, included
 * @param {object} [options]
 * @param {boolean} [options.onlyStarts]  Leave out events that began earlier and are still going on
 * @returns {(CalendarEvent & {day: number, time: number})[]}  day and time: when it starts
 */
export function getEvents(from, to, { onlyStarts = false } = {}) {
  const { calendar } = game.time;
  const list = [];
  for ( const event of getAllEvents() ) {
    const { data } = event;
    const start = onlyStarts ? from : from - (data.days - 1);
    for ( const day of getOccurrences(calendar, data, start, to) ) {
      const time = dayStart(calendar, day) + calendar.componentsToTime({ hour: data.start.hour ?? 0, minute: data.start.minute });
      list.push({ ...event, day, time });
    }
  }
  return list.sort((a, b) => (a.time - b.time) || a.name.localeCompare(b.name, game.i18n.lang));
}

/**
 * The next event after a time, within about a year.
 * @param {number} time
 */
export function getNextEvent(time) {
  const { calendar } = game.time;
  const day = dayNumber(calendar, time);
  const last = day + calendar.days.daysPerYear;
  // Mostly there is one soon, so look at a short range first.
  for ( const to of [day + 30, last] ) {
    const event = getEvents(day, to, { onlyStarts: true }).find(e => e.time > time);
    if ( event ) return event;
  }
  return null;
}

/* -------------------------------------------- */

async function getOrCreateJournal() {
  const [journal] = getJournals();
  return journal ?? getDocumentClass("JournalEntry").create({
    name: _loc("NCAL.Event.Journal"),
    ownership: { default: OBSERVER },
    flags: { [MODULE_ID]: { [FLAGS.journal]: true } }
  });
}

/**
 * Create or change an event.
 * @param {object} data
 * @param {string} data.name
 * @param {object} data.event         Data of an EventData
 * @param {string} [data.text]        HTML
 * @param {boolean} [data.hidden]
 * @param {JournalEntryPage} [page]   The event to change
 * @returns {Promise<JournalEntryPage>}
 */
export async function saveEvent({ name, event, text, hidden = false }, page) {
  const model = new EventData(event, { strict: true });
  const data = {
    name: name?.trim() || _loc("NCAL.Event.Title"),
    // Replaced as a whole, so that a removed end date doesn't stay
    [`flags.${MODULE_ID}.${FLAGS.event}`]: _replace(model.toObject())
  };
  if ( text !== undefined ) data["text.content"] = text;
  if ( page ) {
    data["ownership.default"] = hidden ? NONE : OBSERVER;
    return page.update(data);
  }
  const journal = await getOrCreateJournal();
  const [created] = await journal.createEmbeddedDocuments("JournalEntryPage", [{
    name: data.name,
    type: "text",
    text: { content: text ?? "", format: CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML },
    ownership: { default: hidden ? NONE : OBSERVER },
    flags: { [MODULE_ID]: { [FLAGS.event]: model.toObject() } }
  }]);
  return created;
}
