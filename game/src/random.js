// Lullock — a tiny seeded random source, so a screenshot seed always
// lays out the same stars and the same starting beads.

/** mulberry32: a small deterministic generator. `seed` is any integer. */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [min, max) from the generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}
