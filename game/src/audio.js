// audio.js — tiny WebAudio bleeps, oscillator only, no sound files.
// Audio is created lazily on the first user gesture so headless
// screenshots never block on an AudioContext.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, dur, delay = 0, type = 'sine', gain = 0.12) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  select() { tone(660, 0.07, 0, 'triangle', 0.06); },
  play() { tone(392, 0.12, 0, 'triangle'); tone(587, 0.14, 0.07, 'triangle'); },
  spell() { tone(880, 0.16, 0, 'sine'); tone(1175, 0.2, 0.09, 'sine'); },
  clash() { tone(160, 0.22, 0, 'square', 0.09); tone(98, 0.3, 0.05, 'square', 0.08); },
  hurt() { tone(220, 0.18, 0, 'sawtooth', 0.07); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, i * 0.13, 'triangle', 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, i * 0.15, 'triangle', 0.11)); },
};
