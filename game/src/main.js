// Lullock — the session: one slow rotating puzzle that dims and quiets
// and ends on a short breathing cue. No score, no timer, no fail state.
// Boot: read ?shot= and ?seed=, build the dial, run the frame loop.

import { BREATH, DUSK_EASE_PER_SECOND } from './config.js';
import { createSound } from './audio.js';
import { createDial, dialComplete, stepDial, turnRingTowards, angleDistance } from './dial.js';
import { createInput } from './input.js';
import { dialLayout, render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const sound = createSound();

/** The session's phases: play, breath (the closing cue), done (goodnight). */
let phase = 'play';
let breathElapsed = 0;
let breathInward = true;
let lastBreathInward = true;
let settlePause = 0;
let selected = 0;

let dial;
let breath = null;
if (shot) {
  const staged = stageShot(shot, seed);
  dial = staged.dial;
  phase = staged.phase;
  breath = staged.breath;
  if (phase === 'breath' && breath) {
    breathElapsed = breath.progress * BREATH.count * (BREATH.inSeconds + BREATH.outSeconds);
    breathInward = breath.inward;
    lastBreathInward = breath.inward;
  }
} else {
  dial = createDial(seed);
}

function resize() {
  const ratio = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function announce(text) {
  if (status) status.textContent = text;
}

function restart() {
  dial = createDial(seed + Math.floor(Math.random() * 100000));
  phase = 'play';
  breath = null;
  breathElapsed = 0;
  breathInward = true;
  lastBreathInward = true;
  settlePause = 0;
  sound.setDusk(0);
  announce('A new night. Turn each ring so its light rests in the gate.');
}

const input = createInput(canvas, () => dialLayout(canvas.clientWidth, canvas.clientHeight), {
  onGesture() {
    sound.unlock();
  },
  onDrag(index, delta) {
    if (phase !== 'play') return;
    const ring = dial.rings[index];
    if (!ring || ring.settled) return;
    turnRingTowards(dial, index, ring.target + delta);
  },
  onTap(index) {
    selected = index;
  },
  onSelect(index) {
    selected = index;
    announce(`Ring ${index + 1} selected. Use the arrow keys to turn it, slowly.`);
  },
  onNudge(index, step) {
    if (phase !== 'play') return;
    const ring = dial.rings[index];
    if (!ring || ring.settled) return;
    // One key press is a small, slow nudge: about six degrees.
    turnRingTowards(dial, index, ring.target + step * (Math.PI / 30));
  },
  onRestart() {
    if (phase === 'done') restart();
  },
});

canvas.addEventListener('pointerdown', () => {
  if (phase === 'done') restart();
});

function breathState() {
  const cycle = BREATH.inSeconds + BREATH.outSeconds;
  const total = cycle * BREATH.count;
  const intoCycle = breathElapsed % cycle;
  const inward = intoCycle < BREATH.inSeconds;
  const phase01 = inward ? intoCycle / BREATH.inSeconds : (intoCycle - BREATH.inSeconds) / BREATH.outSeconds;
  return {
    progress: Math.min(1, breathElapsed / total),
    phase01,
    inward,
  };
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const time = now / 1000;

  if (phase === 'play') {
    const settled = stepDial(dial, dt, DUSK_EASE_PER_SECOND);
    if (settled !== -1) {
      sound.chime();
      sound.setDusk(dial.dusk);
      announce(
        dialComplete(dial)
          ? 'Every light is home. The night deepens — breathe with it now.'
          : 'A light rests in the gate. The night deepens a little.',
      );
    }
    if (dialComplete(dial)) {
      settlePause += dt;
      if (settlePause > 1.4) {
        phase = 'breath';
        breathElapsed = 0;
        breathInward = true;
        lastBreathInward = true;
        sound.breathe(true, BREATH.inSeconds);
      }
    }
  } else if (phase === 'breath') {
    breathElapsed += dt;
    breath = breathState();
    if (breath.inward !== lastBreathInward) {
      lastBreathInward = breath.inward;
      sound.breathe(breath.inward, breath.inward ? BREATH.inSeconds : BREATH.outSeconds);
    }
    const total = (BREATH.inSeconds + BREATH.outSeconds) * BREATH.count;
    if (breathElapsed >= total) {
      phase = 'done';
      sound.hush();
      announce('Goodnight. The lights are home — sleep well.');
    }
  }

  render(context, canvas.clientWidth, canvas.clientHeight, {
    dial,
    phase,
    breath,
    selected,
  }, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce('Lullock. Turn each ring so its light rests in the gate — slowly, there is no hurry.');
