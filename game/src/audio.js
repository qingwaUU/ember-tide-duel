// audio.js — glasshouse bleeps synthesised from oscillators; the
// game ships no sound files. The AudioContext is created lazily
// inside the first user gesture, so headless screenshot runs never
// block on one. Each cue is a short table of notes; the firefly
// cue is three warm rising twinkles for the round the drift moves
// to a new bed, so the light can be heard as well as read.

let sharedContext = null;

function ensureContext() {
  if (sharedContext === null) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    sharedContext = new Ctor();
  }
  if (sharedContext.state === 'suspended') sharedContext.resume();
  return sharedContext;
}

// A single enveloped oscillator note, `delay` seconds from now.
function tone(freq, delay, length, type, gain) {
  const audio = ensureContext();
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

// Play a cue table: rows of [frequency, delay, length].
function playCue(muted, rows, type = 'triangle', gain = 0.08) {
  if (muted) return;
  for (const [freq, delay, length] of rows) tone(freq, delay, length, type, gain);
}

const CUES = {
  select: { rows: [[660, 0, 0.07]] },
  plant: { rows: [[392, 0, 0.1], [587, 0.07, 0.12]] },
  tool: { rows: [[880, 0, 0.09], [1175, 0.08, 0.14]], type: 'sine' },
  hurt: { rows: [[220, 0, 0.22]], type: 'square', gain: 0.04 },
  firefly: {
    rows: [[988, 0, 0.16], [1319, 0.11, 0.18], [1760, 0.22, 0.28]],
    type: 'sine', gain: 0.06,
  },
  victory: { rows: [523, 659, 784, 1047].map((f, i) => [f, i * 0.13, 0.28]), gain: 0.09 },
  draft: { rows: [659, 880, 1319].map((f, i) => [f, i * 0.1, 0.24]), gain: 0.09 },
  defeat: {
    rows: [392, 330, 262, 196].map((f, i) => [f, i * 0.16, 0.3]),
    type: 'sine', gain: 0.08,
  },
};

function cue(name) {
  return (muted) => {
    const { rows, type, gain } = CUES[name];
    playCue(muted, rows, type, gain);
  };
}

export const playSelect = cue('select');
export const playPlant = cue('plant');
export const playTool = cue('tool');
export const playHurt = cue('hurt');
export const playFirefly = cue('firefly');
export const playVictory = cue('victory');
export const playDraft = cue('draft');
export const playDefeat = cue('defeat');

// The clash is two sounds at once: a low thud, then the ring.
export function playClash(muted) {
  if (muted) return;
  tone(160, 0, 0.18, 'sawtooth', 0.05);
  tone(523, 0.05, 0.16, 'triangle', 0.08);
}
