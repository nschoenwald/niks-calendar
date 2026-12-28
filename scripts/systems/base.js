/** What a game system needs besides the world time. Systems without anything special use this as it is. */
export default class SystemAdapter {
  /**
   * Runs in `init`, after the system's own.
   * @param {object} on
   * @param {() => void} on.calendar   Call this when the system's calendar became a different one
   */
  init(on) {}

  /**
   * The world time changed, on every client.
   * @param {object} options             Options of the change, shared with the system's own listeners
   * @param {object} crossings           Result of getCrossings()
   * @param {boolean} correct            Only the date was corrected
   */
  onTimeChange(options, crossings, correct) {}

  /** The configuration of the system's calendar, if it isn't the one in Foundry's `CONFIG.time`. */
  getCalendar() {
    return null;
  }

  /** The system's own dawn and dusk in decimal hours, for days that always have the same length. */
  getSunTimes() {
    return null;
  }

  /** Whether a scene counts as outdoors, unless the scene itself says otherwise. */
  isOutdoors(scene) {
    return scene.environment.globalLight.enabled;
  }

  /** Whether the system itself changes the darkness of a scene with the time. */
  controlsDarkness(scene) {
    return false;
  }
}
