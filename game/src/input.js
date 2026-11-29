// Lullock — pointer and keyboard input. Drag a ring to turn it; the
// ring follows the pointer at the dial's gentle pace, never faster.
// Keys 1-3 pick a ring, Left/Right turn it slowly, R begins again.

import { RINGS } from './config.js';
import { angleDistance } from './dial.js';

/**
 * Wire input to a canvas. `layout` reports the dial's centre and radii
 * for the current canvas size; `onTurn(index, angle)` and `onRestart()`
 * are the session's callbacks. Returns the currently selected ring.
 */
export function createInput(canvas, layout, callbacks) {
  let selected = 0;
  let dragging = -1;
  let lastPointerAngle = 0;
  let pointerDownAt = 0;

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centre = layout();
    return Math.atan2(y - centre.y, x - centre.x);
  }

  function ringAt(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const centre = layout();
    const distance = Math.hypot(x - centre.x, y - centre.y);
    const radii = centre.radii;
    let best = -1;
    let bestGap = Infinity;
    for (let index = 0; index < radii.length; index += 1) {
      const gap = Math.abs(distance - radii[index]);
      if (gap < bestGap) {
        bestGap = gap;
        best = index;
      }
    }
    // Only a pointer near a ring grabs it; the middle of the dial is free.
    return bestGap < centre.ringBand ? best : -1;
  }

  canvas.addEventListener('pointerdown', (event) => {
    callbacks.onGesture();
    pointerDownAt = performance.now();
    const ring = ringAt(event);
    if (ring === -1) return;
    selected = ring;
    dragging = ring;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragging === -1) return;
    const angle = pointerAngle(event);
    const delta = angleDistance(lastPointerAngle, angle);
    lastPointerAngle = angle;
    callbacks.onDrag(dragging, delta);
  });

  function endDrag(event) {
    if (dragging === -1) return;
    dragging = -1;
    // A short tap on a ring just selects it; a drag turns it.
    if (performance.now() - pointerDownAt < 200) callbacks.onTap(selected);
    if (event && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    callbacks.onGesture();
    if (event.key >= '1' && event.key <= String(RINGS.count)) {
      selected = Number(event.key) - 1;
      callbacks.onSelect(selected);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const step = event.key === 'ArrowLeft' ? -1 : 1;
      callbacks.onNudge(selected, step);
      event.preventDefault();
      return;
    }
    if (event.key === 'r' || event.key === 'R' || event.key === 'Enter') {
      callbacks.onRestart();
    }
  });

  return {
    selectedRing() {
      return selected;
    },
    select(index) {
      selected = index;
    },
  };
}
