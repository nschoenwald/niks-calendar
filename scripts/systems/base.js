/** What a game system needs besides the world time. Systems without anything special use this as it is. */
export default class SystemAdapter {
  /** Runs in `init`, after the system's own. */
  init() {}

  /**
   * The world time changed, on every client.
   * @param {object} options             Options of the change, shared with the system's own listeners
   * @param {object} crossings           Result of getCrossings()
   * @param {boolean} correct            Only the date was corrected
   */
  onTimeChange(options, crossings, correct) {}
}
