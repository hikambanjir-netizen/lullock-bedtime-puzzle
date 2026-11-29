// Lullock — everything the player sees, drawn on one canvas: the
// night sky, the moon, the three slow rings with their beads of light,
// the gate at the top, and the closing breathing cue. Colours lerp from
// their bright values to their dim ones as `dusk` rises from 0 to 1.

import { BREATH, FONT, FONT_UI, GATE_ANGLE, PALETTE, RINGS } from './config.js';

/** Mix two hex colours by `amount` (0 = first, 1 = second). */
export function mixHex(first, second, amount) {
  const parse = (hex) => [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
  const a = parse(first);
  const b = parse(second);
  const mixed = a.map((value, index) => Math.round(value + (b[index] - value) * amount));
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}

/** Dial geometry for a canvas of `width` by `height`. */
export function dialLayout(width, height) {
  const centre = { x: width / 2, y: height / 2 };
  const outer = Math.min(width, height) * 0.42;
  const radii = [];
  for (let index = 0; index < RINGS.count; index += 1) {
    radii.push(outer * (1 - index * RINGS.spacing));
  }
  return {
    ...centre,
    radii,
    outer,
    ringBand: Math.min(width, height) * 0.045,
    moonRadius: outer * 0.42,
  };
}

function drawSky(context, width, height, dusk, time) {
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, mixHex(PALETTE.skyBrightTop, PALETTE.skyDimTop, dusk));
  gradient.addColorStop(1, mixHex(PALETTE.skyBrightBottom, PALETTE.skyDimBottom, dusk));
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
}

function drawStars(context, width, height, stars, dusk, time) {
  for (const star of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * star.speed + star.twinkle);
    const alpha = (0.12 + dusk * 0.75) * twinkle;
    context.globalAlpha = alpha;
    context.fillStyle = '#e8ecf7';
    context.beginPath();
    context.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawMoon(context, layout, dusk, time) {
  const glow = context.createRadialGradient(
    layout.x, layout.y, layout.moonRadius * 0.2,
    layout.x, layout.y, layout.moonRadius * 2.1,
  );
  const moon = mixHex(PALETTE.moonBright, PALETTE.moonDim, dusk);
  glow.addColorStop(0, moon);
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.globalAlpha = 0.16 + dusk * 0.1;
  context.fillStyle = glow;
  context.beginPath();
  context.arc(layout.x, layout.y, layout.moonRadius * 2.1, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
  context.fillStyle = moon;
  context.beginPath();
  context.arc(layout.x, layout.y, layout.moonRadius, 0, Math.PI * 2);
  context.fill();
  // A sleepy crescent shadow, so the moon reads as a moon even as it dims.
  context.globalAlpha = 0.22 - dusk * 0.1;
  context.fillStyle = mixHex(PALETTE.skyBrightTop, PALETTE.skyDimTop, dusk);
  context.beginPath();
  context.arc(
    layout.x + layout.moonRadius * 0.38,
    layout.y - layout.moonRadius * 0.2,
    layout.moonRadius * 0.86, 0, Math.PI * 2,
  );
  context.fill();
  context.globalAlpha = 1;
}

function drawGate(context, layout, dusk, time) {
  const radius = layout.outer + layout.ringBand * 1.4;
  const arc = 0.24;
  const pulse = 0.75 + 0.25 * Math.sin(time * 0.7);
  context.strokeStyle = mixHex(PALETTE.gateBright, PALETTE.gateDim, dusk);
  context.globalAlpha = 0.55 * pulse + 0.25;
  context.lineWidth = Math.max(2, layout.outer * 0.012);
  context.lineCap = 'round';
  context.beginPath();
  context.arc(layout.x, layout.y, radius, GATE_ANGLE - arc, GATE_ANGLE + arc);
  context.stroke();
  context.globalAlpha = 1;
  context.fillStyle = mixHex(PALETTE.gateBright, PALETTE.gateDim, dusk);
  context.font = `${Math.round(layout.outer * 0.075)}px ${FONT_UI}`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('✦', layout.x, layout.y - radius);
}

function drawRings(context, layout, dial, dusk, selected, time) {
  const ringColour = mixHex(PALETTE.ringBright, PALETTE.ringDim, dusk);
  const beadColour = mixHex(PALETTE.beadBright, PALETTE.beadDim, dusk);
  dial.rings.forEach((ring, index) => {
    const radius = layout.radii[index];
    context.strokeStyle = ringColour;
    context.globalAlpha = ring.settled ? 0.55 : 0.8;
    context.lineWidth = index === selected
      ? Math.max(3, layout.outer * 0.014)
      : Math.max(2, layout.outer * 0.009);
    context.beginPath();
    context.arc(layout.x, layout.y, radius, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;

    // The bead: a small light on its ring, with a halo that grows once home.
    const beadX = layout.x + Math.cos(ring.angle) * radius;
    const beadY = layout.y + Math.sin(ring.angle) * radius;
    const beadRadius = Math.max(5, layout.outer * 0.038);
    const halo = context.createRadialGradient(beadX, beadY, 0, beadX, beadY, beadRadius * (3 + ring.settleGlow * 2));
    halo.addColorStop(0, beadColour);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    context.globalAlpha = 0.35 + ring.settleGlow * 0.45;
    context.fillStyle = halo;
    context.beginPath();
    context.arc(beadX, beadY, beadRadius * (3 + ring.settleGlow * 2), 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.fillStyle = beadColour;
    context.beginPath();
    context.arc(beadX, beadY, beadRadius, 0, Math.PI * 2);
    context.fill();
    if (ring.settled) {
      context.strokeStyle = beadColour;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(beadX, beadY, beadRadius * 1.7, 0, Math.PI * 2);
      context.stroke();
    }
  });
}

function drawText(context, width, height, layout, dial, phase, dusk, time) {
  const textColour = mixHex(PALETTE.textBright, PALETTE.textDim, dusk);
  const hintColour = mixHex(PALETTE.hintBright, PALETTE.hintDim, dusk);
  const margin = Math.min(width, height) * 0.045;
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.fillStyle = textColour;
  context.font = `600 ${Math.round(Math.min(width, height) * 0.055)}px ${FONT}`;
  context.fillText('Lullock', margin, margin + Math.min(width, height) * 0.05);
  context.font = `${Math.round(Math.min(width, height) * 0.028)}px ${FONT_UI}`;
  context.fillStyle = hintColour;
  context.fillText('the bedtime puzzle that dims you to sleep', margin, margin + Math.min(width, height) * 0.095);

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  if (phase === 'play') {
    const remaining = dial.rings.length - dial.settledCount;
    const hint = remaining === dial.rings.length
      ? 'turn each ring so its light rests in the gate — slowly, there is no hurry'
      : remaining === 1
        ? 'one light left — bring it home, gently'
        : `${remaining} lights left to bring home`;
    // Both lines sit clear of the bottom edge, spaced one line-height apart.
    const line = Math.min(width, height) * 0.03;
    context.font = `${Math.round(line)}px ${FONT_UI}`;
    context.fillStyle = hintColour;
    context.fillText(hint, width / 2, height - line * 1.9);
    context.font = `${Math.round(Math.min(width, height) * 0.026)}px ${FONT_UI}`;
    context.globalAlpha = 0.75;
    context.fillText('drag a ring · or keys 1–3 and ← →', width / 2, height - line * 0.8);
    context.globalAlpha = 1;
  }
}

/**
 * The breathing cue: one soft circle that grows as you breathe in and
 * shrinks as you breathe out, with the words to follow. `progress` is
 * 0..1 through the whole cue; `phase01` is 0..1 through the current breath.
 */
function drawBreath(context, width, height, layout, progress, phase01, inward, dusk, time) {
  const base = layout.outer * 0.5;
  const span = layout.outer * 0.34;
  const radius = base + (inward ? phase01 : 1 - phase01) * span;
  const breathColour = mixHex(PALETTE.beadBright, PALETTE.beadDim, dusk);
  const halo = context.createRadialGradient(
    layout.x, layout.y, 0, layout.x, layout.y, radius * 1.6,
  );
  halo.addColorStop(0, breathColour);
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.globalAlpha = 0.22;
  context.fillStyle = halo;
  context.beginPath();
  context.arc(layout.x, layout.y, radius * 1.6, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 0.9;
  context.strokeStyle = breathColour;
  context.lineWidth = Math.max(2, layout.outer * 0.008);
  context.beginPath();
  context.arc(layout.x, layout.y, radius, 0, Math.PI * 2);
  context.stroke();
  context.globalAlpha = 1;

  const textColour = mixHex(PALETTE.textBright, PALETTE.textDim, dusk);
  context.fillStyle = textColour;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `${Math.round(Math.min(width, height) * 0.06)}px ${FONT}`;
  context.fillText(inward ? 'breathe in…' : '…breathe out', layout.x, layout.y);
  const breathNumber = Math.min(BREATH.count, Math.floor(progress * BREATH.count) + 1);
  context.font = `${Math.round(Math.min(width, height) * 0.028)}px ${FONT_UI}`;
  context.globalAlpha = 0.8;
  context.fillStyle = mixHex(PALETTE.hintBright, PALETTE.hintDim, dusk);
  context.fillText(`breath ${breathNumber} of ${BREATH.count}`, layout.x, layout.y + layout.outer * 0.62);
  context.globalAlpha = 1;
}

function drawGoodnight(context, width, height, layout, dusk) {
  const textColour = mixHex(PALETTE.textBright, PALETTE.textDim, dusk);
  const hintColour = mixHex(PALETTE.hintBright, PALETTE.hintDim, dusk);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = textColour;
  context.font = `${Math.round(Math.min(width, height) * 0.075)}px ${FONT}`;
  context.fillText('goodnight.', layout.x, layout.y - layout.outer * 0.12);
  context.font = `${Math.round(Math.min(width, height) * 0.032)}px ${FONT_UI}`;
  context.fillStyle = hintColour;
  context.fillText('the lights are home — sleep well', layout.x, layout.y + layout.outer * 0.05);
  context.globalAlpha = 0.75;
  context.fillText('press R or tap to begin again', layout.x, layout.y + layout.outer * 0.22);
  context.globalAlpha = 1;
}

/** Draw one frame of the session. `view` carries the dial, phase and breath state. */
export function render(context, width, height, view, time) {
  const { dial, phase, breath } = view;
  const layout = dialLayout(width, height);
  context.clearRect(0, 0, width, height);
  drawSky(context, width, height, dial.dusk, time);
  drawStars(context, width, height, dial.stars, dial.dusk, time);
  if (phase === 'breath' || phase === 'done') {
    // The dial has faded; only the moon's afterglow stays behind the breath.
    context.globalAlpha = 0.35;
    drawMoon(context, layout, 1, time);
    context.globalAlpha = 1;
  } else {
    drawMoon(context, layout, dial.dusk, time);
    drawGate(context, layout, dial.dusk, time);
    drawRings(context, layout, dial, dial.dusk, view.selected, time);
  }
  if (phase === 'breath') {
    drawBreath(context, width, height, layout, breath.progress, breath.phase01, breath.inward, 1, time);
  } else if (phase === 'done') {
    drawGoodnight(context, width, height, layout, 1);
  }
  // The night itself: a gentle veil that deepens with the dusk, laid over
  // the scene but under the words, so everything stays readable.
  context.fillStyle = `rgba(3, 5, 14, ${dial.dusk * 0.18})`;
  context.fillRect(0, 0, width, height);
  drawText(context, width, height, layout, dial, phase === 'play' ? 'play' : phase, dial.dusk, time);
}
