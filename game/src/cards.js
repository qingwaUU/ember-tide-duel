// cards.js — every card design in the glasshouse, and the suits.
// A suit is told twice, by colour and by shape, so a card reads at
// thumbnail size and for colour-blind keepers alike:
//   Fern ▲ green · Beetle ● indigo · Snail ■ amber · Fungus ◆ violet
// att3's winter-hardy rares (Snowdrop, Holly Beetle, Frost Cap,
// Hibernating Snail) live in the draft: Rooted and Fungus cards are
// frost-proof, which is how a run answers the Season Wheel.

export const SUITS = {
  fern: {
    id: 'fern', name: 'Fern', shape: '▲',
    color: '#1e8a4c', deep: '#0f5c30', soft: '#dcf3e2',
  },
  beetle: {
    id: 'beetle', name: 'Beetle', shape: '●',
    color: '#3b4cc0', deep: '#232f7d', soft: '#dde2fb',
  },
  snail: {
    id: 'snail', name: 'Snail', shape: '■',
    color: '#d97c06', deep: '#8f4f02', soft: '#fdeeda',
  },
  fungus: {
    id: 'fungus', name: 'Fungus', shape: '◆',
    color: '#8b3fbf', deep: '#5a247e', soft: '#f0e2fa',
  },
};

// Keyword rules text, kept short enough to fit a hand card whole —
// nothing on a card face may truncate at contact-sheet size.
export const KEYWORDS = {
  swarm: { name: 'Swarm', text: 'Swarm: +1 per ally of this suit.' },
  guard: { name: 'Guard', text: 'Guard: hero takes 2 less if this loses.' },
  venom: { name: 'Venom', text: 'Venom: wins ties, drags killer down.' },
  bloom: { name: 'Bloom', text: 'Bloom: heal 2 (4 in spring rain).' },
  spore: { name: 'Spore', text: 'Spore: draw a card when discarded.' },
  rooted: { name: 'Rooted', text: 'Rooted: +1/round. Frost-proof.' },
  none: { name: '', text: 'A steady bed-holder.' },
};

// Helper so the pool below reads as a table, not a wall of keys.
// rarity drives the draft: commons fill decks, rares and epics are
// mostly won between matches, so a run visibly grows teeth.
function creature(id, name, suit, cost, power, keyword, glyph, rarity) {
  return { id, name, kind: 'creature', suit, cost, power, keyword, glyph, rarity };
}
function tool(id, name, suit, cost, glyph, rarity, effect, amount, text) {
  return {
    id, name, kind: 'tool', suit, cost, power: 0, keyword: 'none',
    glyph, rarity, tool: effect, amount, text,
  };
}

export const POOL = [
  // Fern ▲ — growth, healing, patience.
  creature('sproutling', 'Sproutling', 'fern', 1, 2, 'bloom', '🌱', 'common'),
  creature('fernfox', 'Fern Fox', 'fern', 2, 3, 'swarm', '🦊', 'common'),
  creature('canopyowl', 'Canopy Owl', 'fern', 3, 4, 'spore', '🦉', 'common'),
  creature('elderfern', 'Elder Fern', 'fern', 4, 5, 'rooted', '🌿', 'rare'),
  creature('glasshart', 'Glass Hart', 'fern', 6, 8, 'bloom', '🦌', 'epic'),
  creature('snowdrop', 'Snowdrop', 'fern', 2, 3, 'rooted', '❄️', 'rare'),
  // Beetle ● — armour and numbers.
  creature('pebblebug', 'Pebble Bug', 'beetle', 1, 2, 'guard', '🪲', 'common'),
  creature('brassbeetle', 'Brass Beetle', 'beetle', 2, 3, 'swarm', '🐞', 'common'),
  creature('stonescarab', 'Stone Scarab', 'beetle', 3, 5, 'guard', '🪨', 'common'),
  creature('beetlequeen', 'Beetle Queen', 'beetle', 5, 6, 'swarm', '👑', 'rare'),
  creature('ironstag', 'Iron Stag Beetle', 'beetle', 6, 9, 'guard', '⚙️', 'epic'),
  creature('hollybeetle', 'Holly Beetle', 'beetle', 3, 5, 'guard', '🌿', 'rare'),
  // Snail ■ — slow, venomous, impossible to hurry.
  creature('dewsnail', 'Dew Snail', 'snail', 1, 2, 'rooted', '🐌', 'common'),
  creature('amberracer', 'Amber Racer', 'snail', 2, 4, 'venom', '🏁', 'common'),
  creature('shellknight', 'Shell Knight', 'snail', 3, 4, 'guard', '🐚', 'common'),
  creature('mistmother', 'Mist Mother', 'snail', 4, 6, 'bloom', '🦋', 'rare'),
  creature('slowcomet', 'The Slow Comet', 'snail', 6, 8, 'rooted', '☄️', 'epic'),
  creature('hibernatingsnail', 'Hibernating Snail', 'snail', 4, 6, 'rooted', '💤', 'rare'),
  // Fungus ◆ — frost-proof by nature, generous with spores.
  creature('buttoncap', 'Button Cap', 'fungus', 1, 2, 'spore', '🍄', 'common'),
  creature('sporefrog', 'Spore Frog', 'fungus', 2, 3, 'venom', '🐸', 'common'),
  creature('gloomcap', 'Gloom Cap', 'fungus', 3, 5, 'spore', '🌑', 'common'),
  creature('twinwitch', 'Twin Witchcaps', 'fungus', 4, 5, 'swarm', '🧙', 'rare'),
  creature('myceliumking', 'Mycelium King', 'fungus', 7, 10, 'spore', '♟️', 'epic'),
  creature('frostcap', 'Frost Cap', 'fungus', 3, 4, 'venom', '🧊', 'rare'),
  // Tools resolve the moment they are clicked; they never take a bed.
  tool('rainjar', 'Rain Jar', 'fern', 2, '🫙', 'common', 'heal', 5, 'Heal your hero 5.'),
  tool('sunlens', 'Sun Lens', 'snail', 2, '🔍', 'common', 'draw', 2, 'Draw 2 cards.'),
  tool('shears', 'Pruning Shears', 'beetle', 3, '✂️', 'rare', 'prune', 0,
    'Prune: discard a rival card in a bed.'),
  tool('goldenwater', 'Golden Watering Can', 'fungus', 3, '✨', 'epic', 'grow', 2,
    'Every ally in a bed gains +2 power.'),
];

export const byId = Object.fromEntries(POOL.map((card) => [card.id, card]));

let nextUid = 1;

// A fresh instance of a design. Copies stay distinct objects, and
// Rooted growth / watering-can bonuses ride on the instance.
export function makeCard(id) {
  const design = byId[id];
  if (!design) throw new Error(`unknown card id: ${id}`);
  return { ...design, uid: nextUid++, growth: 0 };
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

// The 19 cards every run starts with: commons across all four
// suits, one Rain Jar, one Sun Lens. No rares — those are earned.
export const STARTER_DECK = [
  'sproutling', 'sproutling', 'fernfox', 'fernfox', 'canopyowl',
  'pebblebug', 'pebblebug', 'brassbeetle', 'stonescarab',
  'dewsnail', 'dewsnail', 'amberracer', 'shellknight',
  'buttoncap', 'buttoncap', 'sporefrog', 'gloomcap',
  'rainjar', 'sunlens',
];

// Draft 1 of 3 after a won match. The epic share grows with the
// match index, and the three offers are always distinct designs,
// so the pick is a real decision rather than a coin flip.
export function draftChoices(rng, matchIndex) {
  const epicChance = 0.2 + matchIndex * 0.12;
  const picked = [];
  let guard = 0;
  while (picked.length < 3 && guard++ < 200) {
    const roll = rng();
    const rarity = roll < epicChance ? 'epic' : roll < 0.78 ? 'rare' : 'common';
    const options = POOL.filter(
      (card) => card.rarity === rarity && !picked.includes(card.id));
    if (options.length === 0) continue;
    picked.push(options[Math.floor(rng() * options.length)].id);
  }
  return picked.map((id) => makeCard(id));
}

export function cardText(card) {
  return card.kind === 'tool' ? card.text : KEYWORDS[card.keyword].text;
}

// Winter-hardy designs, for draft weighting and balance checks:
// Rooted creatures plus every Fungus ignore the First Frost.
export function isWinterHardy(card) {
  return card.keyword === 'rooted' || card.suit === 'fungus';
}

export function rarityLabel(card) {
  if (card.rarity === 'epic') return '★ EPIC';
  if (card.rarity === 'rare') return '◆ RARE';
  return 'COMMON';
}
