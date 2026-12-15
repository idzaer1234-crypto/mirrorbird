// A tiny deterministic random generator, so decorative details (stars, sparkles, confetti)
// fall in the same place every run and every screenshot.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random integer in [min, max), using a supplied generator. */
export function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min)) + min;
}
