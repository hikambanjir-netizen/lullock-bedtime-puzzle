// Lullock — all sound is synthesised in the browser: a low, soft hum
// that quiets as the session dims, and one gentle chime each time a bead
// comes home. No audio files, no network. Sound starts only after the
// player's first gesture, as browsers require.

import { HUM } from './config.js';

/**
 * The session's sound. Call `unlock()` from a user gesture; call
 * `setDusk(dusk)` as the scene dims and `chime()` when a bead settles.
 * Every method is safe to call before the context exists.
 */
export function createSound() {
  let context = null;
  let humGain = null;
  let humOscillators = [];
  let breathGain = null;
  let breathOscillator = null;

  function ensure() {
    if (context) return true;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      context = new AudioContextClass();
      const master = context.createGain();
      master.gain.value = 1;
      master.connect(context.destination);

      // The hum: two low sines a few cents apart through a soft low-pass,
      // so it feels like one warm note rather than two.
      humGain = context.createGain();
      humGain.gain.value = 0;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      humGain.connect(filter);
      filter.connect(master);
      for (const [frequency, detune] of [[110, -4], [164.81, 3], [220, 2]]) {
        const oscillator = context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        oscillator.detune.value = detune;
        oscillator.connect(humGain);
        oscillator.start();
        humOscillators.push(oscillator);
      }

      // The breath tone: one very soft sine that swells and fades with
      // each breath, so the breathing cue is heard as well as seen.
      breathGain = context.createGain();
      breathGain.gain.value = 0;
      breathOscillator = context.createOscillator();
      breathOscillator.type = 'sine';
      breathOscillator.frequency.value = 174.61;
      breathOscillator.connect(breathGain);
      breathGain.connect(master);
      breathOscillator.start();
      return true;
    } catch {
      context = null;
      return false;
    }
  }

  return {
    /** Start (or resume) the audio context from a user gesture. */
    unlock() {
      if (!ensure()) return;
      if (context.state === 'suspended') context.resume().catch(() => {});
      if (humGain) {
        humGain.gain.setTargetAtTime(HUM.brightVolume, context.currentTime, 1.2);
      }
    },

    /** Ease the hum from its bright volume toward its dim one. */
    setDusk(dusk) {
      if (!context || !humGain) return;
      const volume = HUM.brightVolume + (HUM.dimVolume - HUM.brightVolume) * dusk;
      humGain.gain.setTargetAtTime(volume, context.currentTime, 1.5);
    },

    /** One soft chime: a high sine that fades away over two seconds. */
    chime() {
      if (!context) return;
      const now = context.currentTime;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = 523.25;
      const shimmer = context.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.value = 784.0;
      const shimmerGain = context.createGain();
      shimmerGain.gain.value = 0.25;
      oscillator.connect(gain);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      shimmer.start(now);
      oscillator.stop(now + 2.4);
      shimmer.stop(now + 2.4);
    },

    /** Swell the breath tone in (true) or fade it out (false), over the breath. */
    breathe(inward, seconds) {
      if (!context || !breathGain) return;
      breathGain.gain.setTargetAtTime(inward ? 0.035 : 0.0, context.currentTime, seconds / 3);
    },

    /** Silence everything when the session ends. */
    hush() {
      if (!context) return;
      if (humGain) humGain.gain.setTargetAtTime(0.0, context.currentTime, 2.0);
      if (breathGain) breathGain.gain.setTargetAtTime(0.0, context.currentTime, 1.0);
    },
  };
}
