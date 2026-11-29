// Lullock — the puzzle itself: three slow rings around a moon, each
// carrying one bead of light. Turn a ring until its bead rests in the
// gate at the top of the dial. A bead that comes home locks there with
// a soft chime, and the night deepens one step.

import { GATE_ANGLE, GATE_SNAP_DEGREES, MAX_TURN_DEGREES_PER_SECOND, RINGS } from './config.js';
import { mulberry32, range } from './random.js';

const SNAP_RADIANS = (GATE_SNAP_DEGREES * Math.PI) / 180;
const MAX_TURN_RADIANS_PER_SECOND = (MAX_TURN_DEGREES_PER_SECOND * Math.PI) / 180;

/** Shortest signed distance between two angles, in radians. */
export function angleDistance(from, to) {
  let difference = (to - from) % (Math.PI * 2);
  if (difference > Math.PI) difference -= Math.PI * 2;
  if (difference < -Math.PI) difference += Math.PI * 2;
  return difference;
}

/**
 * A fresh dial. `seed` fixes the stars' layout and the beads' starting
 * angles, so the same seed always opens the same puzzle.
 */
export function createDial(seed) {
  const random = mulberry32(seed);
  const rings = [];
  for (let index = 0; index < RINGS.count; index += 1) {
    // Start each bead well away from the gate, so every ring needs a real turn.
    let angle = range(random, 0, Math.PI * 2);
    while (Math.abs(angleDistance(angle, GATE_ANGLE)) < (Math.PI * 2) / 5) {
      angle = range(random, 0, Math.PI * 2);
    }
    rings.push({ angle, target: angle, settled: false, settleGlow: 0 });
  }
  const stars = [];
  for (let index = 0; index < 90; index += 1) {
    stars.push({
      x: random(),
      y: random() * 0.85,
      radius: range(random, 0.6, 1.8),
      twinkle: range(random, 0, Math.PI * 2),
      speed: range(random, 0.3, 0.9),
    });
  }
  return {
    rings,
    stars,
    /** 0 at the bright opening, 1 at full dusk; eases toward settled/3. */
    dusk: 0,
    /** How many beads have come home. */
    settledCount: 0,
    /** The ring the player is turning now, or -1. */
    activeRing: -1,
  };
}

/** Turn ring `index` toward `angle` (radians), at the dial's gentle pace. */
export function turnRingTowards(dial, index, angle) {
  const ring = dial.rings[index];
  if (!ring || ring.settled) return;
  ring.target = angle;
}

/**
 * Step the dial forward by `dt` seconds. Returns the ring that just
 * settled this step, or -1. Rings ease toward their target at the capped
 * turn speed, then snap softly home when they drift near the gate.
 */
export function stepDial(dial, dt, duskEasePerSecond) {
  let justSettled = -1;
  for (let index = 0; index < dial.rings.length; index += 1) {
    const ring = dial.rings[index];
    if (ring.settled) {
      ring.settleGlow = Math.min(1, ring.settleGlow + dt * 0.8);
      continue;
    }
    const gap = angleDistance(ring.angle, ring.target);
    const most = MAX_TURN_RADIANS_PER_SECOND * dt;
    ring.angle += Math.max(-most, Math.min(most, gap));
    const toGate = angleDistance(ring.angle, GATE_ANGLE);
    if (Math.abs(toGate) <= SNAP_RADIANS && Math.abs(gap) < SNAP_RADIANS * 3) {
      ring.angle = GATE_ANGLE;
      ring.target = GATE_ANGLE;
      ring.settled = true;
      ring.settleGlow = 0;
      dial.settledCount += 1;
      justSettled = index;
    }
  }
  const targetDusk = dial.settledCount / dial.rings.length;
  dial.dusk += (targetDusk - dial.dusk) * Math.min(1, duskEasePerSecond * dt);
  return justSettled;
}

/** True once every bead has come home. */
export function dialComplete(dial) {
  return dial.settledCount >= dial.rings.length;
}
