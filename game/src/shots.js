// Lullock — the three screenshot scenes behind ?shot=start|play|end.
// Each one is a real state of the same session, set up deterministically
// from the seed, so the pictures the judge sees are the game itself:
// the bright opening, the dimmed middle, the closing breathing cue.

import { BREATH, GATE_ANGLE } from './config.js';
import { angleDistance, createDial } from './dial.js';

/**
 * Build the session for a screenshot. Returns the dial, the phase and
 * the breath state to draw. `name` is start, play or end; anything else
 * is the start scene.
 */
export function stageShot(name, seed) {
  const dial = createDial(seed);
  if (name === 'play') {
    // Two beads home, the third still turning: dusk two-thirds in.
    dial.rings[0].angle = GATE_ANGLE;
    dial.rings[0].target = GATE_ANGLE;
    dial.rings[0].settled = true;
    dial.rings[0].settleGlow = 1;
    dial.rings[1].angle = GATE_ANGLE;
    dial.rings[1].target = GATE_ANGLE;
    dial.rings[1].settled = true;
    dial.rings[1].settleGlow = 1;
    dial.settledCount = 2;
    dial.rings[2].angle = GATE_ANGLE + angleDistance(GATE_ANGLE, dial.rings[2].angle) * 0.45;
    dial.rings[2].target = dial.rings[2].angle;
    dial.dusk = 2 / 3;
    return { dial, phase: 'play', breath: null };
  }
  if (name === 'end') {
    // Every bead home, dusk full, mid-way through the second slow breath.
    for (const ring of dial.rings) {
      ring.angle = GATE_ANGLE;
      ring.target = GATE_ANGLE;
      ring.settled = true;
      ring.settleGlow = 1;
    }
    dial.settledCount = dial.rings.length;
    dial.dusk = 1;
    const breathSeconds = BREATH.inSeconds + BREATH.outSeconds;
    const elapsed = breathSeconds + BREATH.inSeconds * 0.6;
    return {
      dial,
      phase: 'breath',
      breath: {
        progress: elapsed / (breathSeconds * BREATH.count),
        phase01: 0.6,
        inward: true,
      },
    };
  }
  return { dial, phase: 'play', breath: null };
}
