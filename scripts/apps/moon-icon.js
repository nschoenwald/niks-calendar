/**
 * A small picture of a moon in its phase.
 * @param {number} age         Part of the cycle since the last full moon, 0 to 1
 * @param {string} color       CSS color of the lit part
 * @returns {string}           SVG markup
 */
export function moonIcon(age, color) {
  const lit = Math.cos(age * 2 * Math.PI); // 1 full, 0 half, -1 new
  const waxing = age > .5;
  const r = 9;
  // The outer edge on the lit side, then back along the edge of the shadow
  const edge = `A ${r * Math.abs(lit)} ${r} 0 0 ${(lit > 0) === waxing ? 1 : 0} 10 1`;
  const path = `M 10 1 A ${r} ${r} 0 0 ${waxing ? 1 : 0} 10 19 ${edge} Z`;
  return `<svg class="ncal-moon" viewBox="0 0 20 20" aria-hidden="true">
    <circle class="ncal-moon-dark" cx="10" cy="10" r="${r}"></circle>
    <path d="${path}" fill="${foundry.utils.escapeHTML(String(color))}"></path>
    <circle class="ncal-moon-rim" cx="10" cy="10" r="${r}"></circle></svg>`;
}
