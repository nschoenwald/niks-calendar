/** Remainder that is never negative. */
export const mod = (n, d) => ((n % d) + d) % d;

export const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

export const lerp = (a, b, t) => a + ((b - a) * t);

/** 0 to 1 with a soft start and end. */
export const smoothstep = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - (2 * t));
};

export const pad = n => String(n).padStart(2, "0");
