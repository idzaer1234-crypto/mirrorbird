// Synthesized sound: no audio files, only the Web Audio API. The context is created on the
// first user gesture (as browsers require) and every cue is a short shaped tone or chord.

import { MUTE_KEY } from './config.js';

export function createAudio() {
  let ctx = null;
  let muted = false;
  try {
    muted = window.localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    // Storage can be unavailable in private windows.
  }

  function ensure() {
    if (ctx) return ctx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, start, duration, type = 'sine', gain = 0.12) {
    if (muted) return;
    const audio = ensure();
    if (!audio) return;
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    const t0 = audio.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  return {
    get muted() {
      return muted;
    },
    unlock() {
      ensure();
    },
    toggle() {
      muted = !muted;
      try {
        window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      } catch {
        // Ignore storage errors.
      }
      if (!muted) tone(660, 0, 0.08, 'triangle', 0.08);
      return muted;
    },
    found(count) {
      const base = 520 + count * 45;
      tone(base, 0, 0.16, 'sine', 0.14);
      tone(base * 1.5, 0.07, 0.22, 'triangle', 0.1);
    },
    wrong() {
      tone(190, 0, 0.18, 'sawtooth', 0.06);
      tone(150, 0.1, 0.2, 'sawtooth', 0.05);
    },
    hint() {
      tone(880, 0, 0.12, 'sine', 0.07);
      tone(660, 0.1, 0.2, 'sine', 0.06);
    },
    click() {
      tone(440, 0, 0.06, 'triangle', 0.06);
    },
    winLevel() {
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.28, 'sine', 0.11));
    },
    winGame() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.12));
    },
  };
}
