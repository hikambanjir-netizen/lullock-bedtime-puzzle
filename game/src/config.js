// Lullock — every tuning number and colour in one place.
// The dial is laid out from the canvas size at draw time, so the same
// session fills a tall phone window and a wide desktop window alike.

/** One slow breath: seconds in, seconds out. Four breaths close a session. */
export const BREATH = { inSeconds: 5, outSeconds: 5, count: 4 };

/** How many rings the dial has, and how far apart they sit (fractions of the dial radius). */
export const RINGS = { count: 3, spacing: 0.24 };

/** A bead counts as home when it rests within this many degrees of the gate. */
export const GATE_SNAP_DEGREES = 8;

/** The gate sits at the top of the dial. Angles are canvas angles: 0 is east, -90 is north. */
export const GATE_ANGLE = -Math.PI / 2;

/** Fastest a ring is ever allowed to turn, degrees per second: the puzzle stays slow on purpose. */
export const MAX_TURN_DEGREES_PER_SECOND = 70;

/** How quickly the dusk catches up to the beads that have settled (per second). */
export const DUSK_EASE_PER_SECOND = 0.55;

/** The hum's volume at full brightness, and how much of it is left at full dusk. */
export const HUM = { brightVolume: 0.05, dimVolume: 0.016 };

/** Palette: every colour has a bright (opening) and a dim (end of session) value. */
export const PALETTE = {
  skyBrightTop: '#2e3d5c',
  skyBrightBottom: '#5d6f8e',
  skyDimTop: '#070a18',
  skyDimBottom: '#101830',
  moonBright: '#f4ead2',
  moonDim: '#b9b29a',
  ringBright: '#8fa3c8',
  ringDim: '#4a5570',
  beadBright: '#ffd9a0',
  beadDim: '#e8c98f',
  gateBright: '#ffe9bd',
  gateDim: '#cbb37e',
  textBright: '#f2ecdd',
  textDim: '#cfc8b4',
  hintBright: '#c9d2e4',
  hintDim: '#8d97ad',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
