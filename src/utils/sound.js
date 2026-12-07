/**
 * Tiny synthesized feedback sounds (Web Audio API, no audio files).
 * Sounds only ever play AFTER an input has been timed, so they can never
 * affect a measurement. Nothing plays until the user turns sound on.
 */
let ctx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    try {
      // Respect the iPhone silent switch where supported (Safari 16.4+).
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return ctx;
}

/** Call from a user gesture (tap/click/key) so browsers allow audio. */
export function unlockAudio() {
  const c = getContext();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
  return c;
}

function tone(c, { freq, endFreq = freq, start = 0, duration, type = 'sine', gain = 0.12 }) {
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.005);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

const SOUNDS = {
  // Short bright tick: a reaction was recorded.
  tick: (c) => tone(c, { freq: 1320, endFreq: 990, duration: 0.07, type: 'triangle', gain: 0.1 }),
  // Low soft thud: false start.
  thunk: (c) => tone(c, { freq: 180, endFreq: 90, duration: 0.18, type: 'sine', gain: 0.22 }),
  // Two-note rising chime: test complete.
  chime: (c) => {
    tone(c, { freq: 784, duration: 0.18, type: 'sine', gain: 0.09 });
    tone(c, { freq: 1175, start: 0.09, duration: 0.32, type: 'sine', gain: 0.08 });
  },
};

export function playSound(name) {
  const c = unlockAudio();
  if (!c || !SOUNDS[name]) return;
  try {
    SOUNDS[name](c);
  } catch {
    // Audio is a nicety; never let it break the game.
  }
}
