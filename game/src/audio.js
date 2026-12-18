// audio.js — glasshouse bleeps from oscillators, no sound files.
// The AudioContext is born lazily inside the first user gesture, so
// headless screenshot runs never block on one. Every cue is a short
// note sequence; att4 adds a warm rising twinkle for the round the
// fireflies drift to a new bed, so the light can be heard as well
// as read on the banner.

let ctx = null;

function audioContext() {
  if (ctx === null) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One enveloped oscillator note, `delay` seconds from now.
function note(freq, delay, length, type, gain) {
  const audio = audioContext();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp);
  amp.connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}

// Play a little melody: [[freq, delay, length], …] in one timbre.
function melody(muted, notes, type = 'triangle', gain = 0.08) {
  if (muted) return;
  for (const [freq, delay, length] of notes) {
    note(freq, delay, length, type, gain);
  }
}

export function playSelect(muted) {
  melody(muted, [[660, 0, 0.07]]);
}

export function playPlant(muted) {
  melody(muted, [[392, 0, 0.1], [587, 0.07, 0.12]]);
}

export function playTool(muted) {
  melody(muted, [[880, 0, 0.09], [1175, 0.08, 0.14]], 'sine');
}

export function playClash(muted) {
  if (muted) return;
  note(160, 0, 0.18, 'sawtooth', 0.05); // the thud
  note(523, 0.05, 0.16, 'triangle', 0.08); // the ring after it
}

export function playHurt(muted) {
  melody(muted, [[220, 0, 0.22]], 'square', 0.04);
}

// Firefly cue: three warm rising twinkles — light settling on a
// new bed. Played when a round begins, under the ✦ banner.
export function playFirefly(muted) {
  melody(muted, [[988, 0, 0.16], [1319, 0.11, 0.18], [1760, 0.22, 0.28]], 'sine', 0.06);
}

export function playVictory(muted) {
  const notes = [523, 659, 784, 1047].map((f, i) => [f, i * 0.13, 0.28]);
  melody(muted, notes, 'triangle', 0.09);
}

export function playDraft(muted) {
  const notes = [659, 880, 1319].map((f, i) => [f, i * 0.1, 0.24]);
  melody(muted, notes, 'triangle', 0.09);
}

export function playDefeat(muted) {
  const notes = [392, 330, 262, 196].map((f, i) => [f, i * 0.16, 0.3]);
  melody(muted, notes, 'sine', 0.08);
}
