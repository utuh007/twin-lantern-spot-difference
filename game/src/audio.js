// audio.js — tiny WebAudio synth: find chimes that climb with the combo,
// a soft buzz for wrong clicks, hint sparkle and a clear-scene fanfare.
// No audio files, everything is oscillators.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  if (muted || !ensureCtx()) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function playFind(combo) {
  const base = 523 * Math.pow(1.059, Math.min(combo, 12));
  tone(base, 0, 0.22, 'sine', 0.2);
  tone(base * 1.5, 0.07, 0.26, 'sine', 0.18);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.14);
}

export function playWrong() {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.05, 0.26, 'sawtooth', 0.06);
}

export function playHint() {
  tone(880, 0, 0.18, 'triangle', 0.14);
  tone(1174, 0.09, 0.22, 'triangle', 0.12);
  tone(1568, 0.18, 0.3, 'sine', 0.1);
}

export function playTick() { tone(1046, 0, 0.07, 'square', 0.045); }

export function playClear() {
  [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.4, 'triangle', 0.16));
}

export function playGameOver() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.42, 'sine', 0.15));
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }
