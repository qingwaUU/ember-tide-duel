// audio.js — tiny WebAudio bleeps, oscillator only, no sound files.
// The context is created lazily on the first user gesture so headless
// screenshots never block on an AudioContext.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', gain = 0.08) {
  const audio = ensureContext();
  if (!audio) return;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, audio.currentTime + start);
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(audio.currentTime + start);
  osc.stop(audio.currentTime + start + length);
}

export function playSelect(muted) {
  if (!muted) tone(660, 0, 0.07, 'triangle');
}
export function playPlant(muted) {
  if (!muted) { tone(392, 0, 0.1, 'triangle'); tone(587, 0.07, 0.12, 'triangle'); }
}
export function playTool(muted) {
  if (!muted) { tone(880, 0, 0.09, 'sine'); tone(1175, 0.08, 0.14, 'sine'); }
}
export function playClash(muted) {
  if (!muted) { tone(160, 0, 0.18, 'sawtooth', 0.05); tone(523, 0.05, 0.16, 'triangle'); }
}
export function playHurt(muted) {
  if (!muted) tone(220, 0, 0.22, 'square', 0.04);
}
export function playVictory(muted) {
  if (muted) return;
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.28, 'triangle', 0.09));
}
export function playDraft(muted) {
  if (muted) return;
  [659, 880, 1319].forEach((f, i) => tone(f, i * 0.1, 0.24, 'triangle', 0.09));
}
export function playDefeat(muted) {
  if (muted) return;
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.3, 'sine', 0.08));
}
