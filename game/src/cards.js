// cards.js — the shared card pool for Ember Tide Duel.
// Three elements form a triangle, told by colour AND shape:
//   Ember (orange ▲) beats Grove (green ◆)
//   Grove (green ◆)  beats Tide  (blue ▼)
//   Tide  (blue ▼)   beats Ember (orange ▲)
// Advantage is worth +2 power in a lane clash.

export const ELEMENTS = {
  ember: { id: 'ember', name: 'Ember', shape: '▲', beats: 'grove', color: '#e86a17', soft: '#ffe3c7' },
  grove: { id: 'grove', name: 'Grove', shape: '◆', beats: 'tide', color: '#3d9b4f', soft: '#dcf2d8' },
  tide: { id: 'tide', name: 'Tide', shape: '▼', beats: 'ember', color: '#1d7fb8', soft: '#d3ecfa' },
};

export const ABILITIES = {
  shield: { name: 'Shield', text: 'Shield: −1 damage to your hero when this loses.' },
  surge: { name: 'Surge', text: 'Surge: +1 power while your hero is behind on life.' },
  bloom: { name: 'Bloom', text: 'Bloom: heal your hero 1 when played.' },
  none: { name: '', text: 'A steady lane-holder.' },
};

// glyph: a big unicode symbol drawn on the card face (no image files).
export const POOL = [
  // --- Ember creatures ---
  { id: 'cinderkit', name: 'Cinderkit Fox', kind: 'creature', element: 'ember', cost: 1, power: 2, ability: 'surge', glyph: '🦊' },
  { id: 'coalback', name: 'Coalback Boar', kind: 'creature', element: 'ember', cost: 3, power: 4, ability: 'shield', glyph: '🐗' },
  { id: 'sunmane', name: 'Sunmane Lion', kind: 'creature', element: 'ember', cost: 4, power: 6, ability: 'none', glyph: '🦁' },
  { id: 'pyrewing', name: 'Pyrewing Roc', kind: 'creature', element: 'ember', cost: 5, power: 7, ability: 'surge', glyph: '🦅' },
  // --- Grove creatures ---
  { id: 'sprout', name: 'Sprout Sprite', kind: 'creature', element: 'grove', cost: 1, power: 2, ability: 'bloom', glyph: '🌱' },
  { id: 'mossback', name: 'Mossback Tortoise', kind: 'creature', element: 'grove', cost: 2, power: 3, ability: 'shield', glyph: '🐢' },
  { id: 'bramble', name: 'Bramble Stag', kind: 'creature', element: 'grove', cost: 4, power: 5, ability: 'bloom', glyph: '🦌' },
  { id: 'elderwood', name: 'Elderwood Giant', kind: 'creature', element: 'grove', cost: 6, power: 8, ability: 'shield', glyph: '🌳' },
  // --- Tide creatures ---
  { id: 'puddle', name: 'Puddle Otter', kind: 'creature', element: 'tide', cost: 1, power: 2, ability: 'bloom', glyph: '🦦' },
  { id: 'mistral', name: 'Mistral Ray', kind: 'creature', element: 'tide', cost: 2, power: 3, ability: 'surge', glyph: '🐠' },
  { id: 'reef', name: 'Reef Serpent', kind: 'creature', element: 'tide', cost: 3, power: 5, ability: 'none', glyph: '🐍' },
  { id: 'tidetitan', name: 'Tide Titan', kind: 'creature', element: 'tide', cost: 6, power: 8, ability: 'shield', glyph: '🐙' },
  // --- Spells (resolve immediately when clicked) ---
  { id: 'sunberry', name: 'Sunberry Feast', kind: 'spell', element: 'grove', cost: 2, power: 0, ability: 'none', glyph: '🍓', spell: 'heal', amount: 4, text: 'Heal your hero 4.' },
  { id: 'tailwind', name: 'Tailwind Charts', kind: 'spell', element: 'tide', cost: 2, power: 0, ability: 'none', glyph: '🧭', spell: 'draw', amount: 2, text: 'Draw 2 cards.' },
  { id: 'emberblast', name: 'Ember Blast', kind: 'spell', element: 'ember', cost: 3, power: 0, ability: 'none', glyph: '💥', spell: 'blast', amount: 3, text: 'Deal 3 damage to the rival hero.' },
];

export const byId = Object.fromEntries(POOL.map((c) => [c.id, c]));

// One 24-card deck recipe, shared by both heroes (each gets their own copy).
export const DECK_RECIPE = [
  ['cinderkit', 2], ['coalback', 2], ['sunmane', 1], ['pyrewing', 1],
  ['sprout', 2], ['mossback', 2], ['bramble', 1], ['elderwood', 1],
  ['puddle', 2], ['mistral', 2], ['reef', 1], ['tidetitan', 1],
  ['sunberry', 2], ['tailwind', 2], ['emberblast', 2],
];

let uidCounter = 1;

// A fresh card instance (so two copies of one design are distinct objects).
export function makeCard(id) {
  const def = byId[id];
  if (!def) throw new Error(`unknown card id: ${id}`);
  return { ...def, uid: uidCounter++ };
}

export function buildDeck(rng) {
  const deck = [];
  for (const [id, count] of DECK_RECIPE) {
    for (let i = 0; i < count; i++) deck.push(makeCard(id));
  }
  // Fisher–Yates with the seeded rng so ?seed=N is fully deterministic.
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function abilityText(card) {
  if (card.kind === 'spell') return card.text;
  return ABILITIES[card.ability].text;
}

// Does element a hold the triangle advantage over element b?
export function beats(a, b) {
  return ELEMENTS[a] && ELEMENTS[a].beats === b;
}
