// cards.js — suits, keywords and the card pool for First Frost.
// att3 adds four winter-hardy rares to the draft (Snowdrop, Holly
// Beetle, Frost Cap, Hibernating Snail): Rooted and Fungus cards are
// frost-proof, so drafting one is how a run answers the Season Wheel.
// Four suits, each told by colour AND shape so a card reads at a glance:
//   Fern   green  ▲    Beetle indigo ●
//   Snail  amber  ■    Fungus violet ◆

export const SUITS = {
  fern:   { id: 'fern',   name: 'Fern',   shape: '▲', color: '#1e8a4c', deep: '#0f5c30', soft: '#dcf3e2' },
  beetle: { id: 'beetle', name: 'Beetle', shape: '●', color: '#3b4cc0', deep: '#232f7d', soft: '#dde2fb' },
  snail:  { id: 'snail',  name: 'Snail',  shape: '■', color: '#d97c06', deep: '#8f4f02', soft: '#fdeeda' },
  fungus: { id: 'fungus', name: 'Fungus', shape: '◆', color: '#8b3fbf', deep: '#5a247e', soft: '#f0e2fa' },
};

export const KEYWORDS = {
  swarm:  { name: 'Swarm',  text: 'Swarm: +1 per ally of this suit.' },
  guard:  { name: 'Guard',  text: 'Guard: hero takes 2 less if this loses.' },
  venom:  { name: 'Venom',  text: 'Venom: wins ties, drags killer down.' },
  bloom:  { name: 'Bloom',  text: 'Bloom: heal 2 (4 in spring rain).' },
  spore:  { name: 'Spore',  text: 'Spore: draw a card when discarded.' },
  rooted: { name: 'Rooted', text: 'Rooted: +1/round. Frost-proof.' },
  none:   { name: '',       text: 'A steady bed-holder.' },
};

// rarity: common cards fill starter/rival decks; rare and epic cards are
// mostly won in the between-match draft, so a run visibly grows stronger.
export const POOL = [
  // --- Fern ▲ ---
  { id: 'sproutling', name: 'Sproutling', kind: 'creature', suit: 'fern', cost: 1, power: 2, keyword: 'bloom', glyph: '🌱', rarity: 'common' },
  { id: 'fernfox', name: 'Fern Fox', kind: 'creature', suit: 'fern', cost: 2, power: 3, keyword: 'swarm', glyph: '🦊', rarity: 'common' },
  { id: 'canopyowl', name: 'Canopy Owl', kind: 'creature', suit: 'fern', cost: 3, power: 4, keyword: 'spore', glyph: '🦉', rarity: 'common' },
  { id: 'elderfern', name: 'Elder Fern', kind: 'creature', suit: 'fern', cost: 4, power: 5, keyword: 'rooted', glyph: '🌿', rarity: 'rare' },
  { id: 'glasshart', name: 'Glass Hart', kind: 'creature', suit: 'fern', cost: 6, power: 8, keyword: 'bloom', glyph: '🦌', rarity: 'epic' },
  // --- Beetle ● ---
  { id: 'pebblebug', name: 'Pebble Bug', kind: 'creature', suit: 'beetle', cost: 1, power: 2, keyword: 'guard', glyph: '🪲', rarity: 'common' },
  { id: 'brassbeetle', name: 'Brass Beetle', kind: 'creature', suit: 'beetle', cost: 2, power: 3, keyword: 'swarm', glyph: '🐞', rarity: 'common' },
  { id: 'stonescarab', name: 'Stone Scarab', kind: 'creature', suit: 'beetle', cost: 3, power: 5, keyword: 'guard', glyph: '🪨', rarity: 'common' },
  { id: 'beetlequeen', name: 'Beetle Queen', kind: 'creature', suit: 'beetle', cost: 5, power: 6, keyword: 'swarm', glyph: '👑', rarity: 'rare' },
  { id: 'ironstag', name: 'Iron Stag Beetle', kind: 'creature', suit: 'beetle', cost: 6, power: 9, keyword: 'guard', glyph: '⚙️', rarity: 'epic' },
  // --- Snail ■ ---
  { id: 'dewsnail', name: 'Dew Snail', kind: 'creature', suit: 'snail', cost: 1, power: 2, keyword: 'rooted', glyph: '🐌', rarity: 'common' },
  { id: 'amberracer', name: 'Amber Racer', kind: 'creature', suit: 'snail', cost: 2, power: 4, keyword: 'venom', glyph: '🏁', rarity: 'common' },
  { id: 'shellknight', name: 'Shell Knight', kind: 'creature', suit: 'snail', cost: 3, power: 4, keyword: 'guard', glyph: '🐚', rarity: 'common' },
  { id: 'mistmother', name: 'Mist Mother', kind: 'creature', suit: 'snail', cost: 4, power: 6, keyword: 'bloom', glyph: '🦋', rarity: 'rare' },
  { id: 'slowcomet', name: 'The Slow Comet', kind: 'creature', suit: 'snail', cost: 6, power: 8, keyword: 'rooted', glyph: '☄️', rarity: 'epic' },
  // --- Fungus ◆ ---
  { id: 'buttoncap', name: 'Button Cap', kind: 'creature', suit: 'fungus', cost: 1, power: 2, keyword: 'spore', glyph: '🍄', rarity: 'common' },
  { id: 'sporefrog', name: 'Spore Frog', kind: 'creature', suit: 'fungus', cost: 2, power: 3, keyword: 'venom', glyph: '🐸', rarity: 'common' },
  { id: 'gloomcap', name: 'Gloom Cap', kind: 'creature', suit: 'fungus', cost: 3, power: 5, keyword: 'spore', glyph: '🌑', rarity: 'common' },
  { id: 'twinwitch', name: 'Twin Witchcaps', kind: 'creature', suit: 'fungus', cost: 4, power: 5, keyword: 'swarm', glyph: '🧙', rarity: 'rare' },
  { id: 'myceliumking', name: 'Mycelium King', kind: 'creature', suit: 'fungus', cost: 7, power: 10, keyword: 'spore', glyph: '♟️', rarity: 'epic' },
  // --- Winter-hardy rares (att3: draft answers to the First Frost) ---
  { id: 'snowdrop', name: 'Snowdrop', kind: 'creature', suit: 'fern', cost: 2, power: 3, keyword: 'rooted', glyph: '❄️', rarity: 'rare' },
  { id: 'hollybeetle', name: 'Holly Beetle', kind: 'creature', suit: 'beetle', cost: 3, power: 5, keyword: 'guard', glyph: '🌿', rarity: 'rare' },
  { id: 'frostcap', name: 'Frost Cap', kind: 'creature', suit: 'fungus', cost: 3, power: 4, keyword: 'venom', glyph: '🧊', rarity: 'rare' },
  { id: 'hibernatingsnail', name: 'Hibernating Snail', kind: 'creature', suit: 'snail', cost: 4, power: 6, keyword: 'rooted', glyph: '💤', rarity: 'rare' },
  // --- Tools (resolve at once when clicked) ---
  { id: 'rainjar', name: 'Rain Jar', kind: 'tool', suit: 'fern', cost: 2, power: 0, keyword: 'none', glyph: '🫙', rarity: 'common', tool: 'heal', amount: 5, text: 'Heal your hero 5.' },
  { id: 'sunlens', name: 'Sun Lens', kind: 'tool', suit: 'snail', cost: 2, power: 0, keyword: 'none', glyph: '🔍', rarity: 'common', tool: 'draw', amount: 2, text: 'Draw 2 cards.' },
  { id: 'shears', name: 'Pruning Shears', kind: 'tool', suit: 'beetle', cost: 3, power: 0, keyword: 'none', glyph: '✂️', rarity: 'rare', tool: 'prune', amount: 0, text: 'Prune: discard a rival card in a bed.' },
  { id: 'goldenwater', name: 'Golden Watering Can', kind: 'tool', suit: 'fungus', cost: 3, power: 0, keyword: 'none', glyph: '✨', rarity: 'epic', tool: 'grow', amount: 2, text: 'Every ally in a bed gains +2 power.' },
];

export const byId = Object.fromEntries(POOL.map((c) => [c.id, c]));

let uidCounter = 1;

// A fresh card instance: two copies of one design stay distinct objects,
// and Rooted growth / Golden Watering Can bonuses ride on the instance.
export function makeCard(id) {
  const def = byId[id];
  if (!def) throw new Error(`unknown card id: ${id}`);
  return { ...def, uid: uidCounter++, growth: 0 };
}

export function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function buildDeckFromIds(ids, rng) {
  return shuffle(ids.map((id) => makeCard(id)), rng);
}

// The 19-card deck every run starts with: a spread of common creatures
// across all four suits, plus one Rain Jar and one Sun Lens.
export const STARTER_DECK = [
  'sproutling', 'sproutling', 'fernfox', 'fernfox', 'canopyowl',
  'pebblebug', 'pebblebug', 'brassbeetle', 'stonescarab',
  'dewsnail', 'dewsnail', 'amberracer', 'shellknight',
  'buttoncap', 'buttoncap', 'sporefrog', 'gloomcap',
  'rainjar', 'sunlens',
];

// Draft 1 of 3 after a won match. Later matches offer stronger cards:
// the epic share grows with the match index, and the three choices are
// always three different designs so the pick is a real decision.
export function draftChoices(rng, matchIndex) {
  const epicChance = 0.2 + matchIndex * 0.12;
  const picked = [];
  let guard = 0;
  while (picked.length < 3 && guard++ < 200) {
    const roll = rng();
    const rarity = roll < epicChance ? 'epic' : roll < 0.78 ? 'rare' : 'common';
    const options = POOL.filter((c) => c.rarity === rarity && !picked.includes(c.id));
    if (!options.length) continue;
    picked.push(options[Math.floor(rng() * options.length)].id);
  }
  return picked.map((id) => makeCard(id));
}

export function cardText(card) {
  if (card.kind === 'tool') return card.text;
  return KEYWORDS[card.keyword].text;
}

export function rarityLabel(card) {
  return card.rarity === 'epic' ? '★ EPIC' : card.rarity === 'rare' ? '◆ RARE' : 'COMMON';
}
