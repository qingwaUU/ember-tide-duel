// cards.js — the card pool for Firefly Season, built from tables.
// Four suits, each announced by colour and by shape together, so a
// card is legible in a thumbnail and to colour-blind keepers:
// fern ▲ green, beetle ● indigo, snail ■ amber, fungus ◆ violet.
// The four Glow rares are the draft prizes of this edition: catch
// the firefly light with one and its +1 is permanent.

const SUIT_ROWS = [
  // id, display name, shape, main colour, deep colour, pale wash
  ['fern', 'Fern', '▲', '#1e8a4c', '#0f5c30', '#dcf3e2'],
  ['beetle', 'Beetle', '●', '#3b4cc0', '#232f7d', '#dde2fb'],
  ['snail', 'Snail', '■', '#d97c06', '#8f4f02', '#fdeeda'],
  ['fungus', 'Fungus', '◆', '#8b3fbf', '#5a247e', '#f0e2fa'],
];

export const SUITS = Object.fromEntries(SUIT_ROWS.map(
  ([id, name, shape, color, deep, soft]) => [id, { id, name, shape, color, deep, soft }],
));

// Rules text per keyword. Every line is short enough to sit whole
// on a hand card; nothing on a card face may clip or truncate.
const KEYWORD_ROWS = [
  ['swarm', 'Swarm', 'Swarm: +1 per ally of this suit.'],
  ['guard', 'Guard', 'Guard: hero takes 2 less if this loses.'],
  ['venom', 'Venom', 'Venom: wins ties, drags killer down.'],
  ['bloom', 'Bloom', 'Bloom: heal your hero 2.'],
  ['spore', 'Spore', 'Spore: draw a card when discarded.'],
  ['rooted', 'Rooted', 'Rooted: +1 power every round.'],
  ['glow', 'Glow', 'Glow: +1 forever if lit ✦.'],
  ['none', '', 'A steady bed-holder.'],
];

export const KEYWORDS = Object.fromEntries(KEYWORD_ROWS.map(
  ([id, name, text]) => [id, { name, text }],
));

// Creature rows: id, name, suit, Sap cost, power, keyword, glyph,
// rarity. Rarity steers the draft — commons stock the decks while
// rares and epics are mostly earned between matches, so a run
// visibly grows teeth as it climbs the keeper ladder.
const CREATURE_ROWS = [
  // Fern ▲ — growth, healing, patience.
  ['sproutling', 'Sproutling', 'fern', 1, 2, 'bloom', '🌱', 'common'],
  ['fernfox', 'Fern Fox', 'fern', 2, 3, 'swarm', '🦊', 'common'],
  ['canopyowl', 'Canopy Owl', 'fern', 3, 4, 'spore', '🦉', 'common'],
  ['elderfern', 'Elder Fern', 'fern', 4, 5, 'rooted', '🌿', 'rare'],
  ['glasshart', 'Glass Hart', 'fern', 6, 8, 'bloom', '🦌', 'epic'],
  ['moonmoth', 'Moon Moth', 'fern', 3, 5, 'glow', '🦋', 'rare'],
  // Beetle ● — armour and numbers.
  ['pebblebug', 'Pebble Bug', 'beetle', 1, 2, 'guard', '🪲', 'common'],
  ['brassbeetle', 'Brass Beetle', 'beetle', 2, 3, 'swarm', '🐞', 'common'],
  ['stonescarab', 'Stone Scarab', 'beetle', 3, 5, 'guard', '🪨', 'common'],
  ['beetlequeen', 'Beetle Queen', 'beetle', 5, 6, 'swarm', '👑', 'rare'],
  ['ironstag', 'Iron Stag Beetle', 'beetle', 6, 9, 'guard', '⚙️', 'epic'],
  ['fireflyjar', 'Firefly Jar', 'beetle', 2, 3, 'glow', '✨', 'rare'],
  // Snail ■ — slow, venomous, impossible to hurry.
  ['dewsnail', 'Dew Snail', 'snail', 1, 2, 'rooted', '🐌', 'common'],
  ['amberracer', 'Amber Racer', 'snail', 2, 4, 'venom', '🏁', 'common'],
  ['shellknight', 'Shell Knight', 'snail', 3, 4, 'guard', '🐚', 'common'],
  ['mistmother', 'Mist Mother', 'snail', 4, 6, 'bloom', '🌫️', 'rare'],
  ['slowcomet', 'The Slow Comet', 'snail', 6, 8, 'rooted', '☄️', 'epic'],
  ['lanternsnail', 'Lantern Snail', 'snail', 4, 6, 'glow', '🏮', 'rare'],
  // Fungus ◆ — spores, venom, and caps that glow on their own.
  ['buttoncap', 'Button Cap', 'fungus', 1, 2, 'spore', '🍄', 'common'],
  ['sporefrog', 'Spore Frog', 'fungus', 2, 3, 'venom', '🐸', 'common'],
  ['gloomcap', 'Gloom Cap', 'fungus', 3, 5, 'spore', '🌑', 'common'],
  ['twinwitch', 'Twin Witchcaps', 'fungus', 4, 5, 'swarm', '🧙', 'rare'],
  ['myceliumking', 'Mycelium King', 'fungus', 7, 10, 'spore', '♟️', 'epic'],
  ['glowcap', 'Glowcap', 'fungus', 3, 4, 'glow', '🌟', 'rare'],
];

// Tool rows: id, name, suit, cost, glyph, rarity, effect, amount,
// face text. Tools resolve on the click and never occupy a bed.
const TOOL_ROWS = [
  ['rainjar', 'Rain Jar', 'fern', 2, '🫙', 'common', 'heal', 5, 'Heal your hero 5.'],
  ['sunlens', 'Sun Lens', 'snail', 2, '🔍', 'common', 'draw', 2, 'Draw 2 cards.'],
  ['shears', 'Pruning Shears', 'beetle', 3, '✂️', 'rare', 'prune', 0,
    'Prune: discard a rival card in a bed.'],
  ['goldenwater', 'Golden Watering Can', 'fungus', 3, '💛', 'epic', 'grow', 2,
    'Every ally in a bed gains +2 power.'],
];

export const POOL = [
  ...CREATURE_ROWS.map(([id, name, suit, cost, power, keyword, glyph, rarity]) => ({
    id, name, kind: 'creature', suit, cost, power, keyword, glyph, rarity,
  })),
  ...TOOL_ROWS.map(([id, name, suit, cost, glyph, rarity, tool, amount, text]) => ({
    id, name, kind: 'tool', suit, cost, power: 0, keyword: 'none',
    glyph, rarity, tool, amount, text,
  })),
];

export const byId = Object.fromEntries(POOL.map((design) => [design.id, design]));

let uidCounter = 0;

// A live instance of a design. Instances are distinct objects;
// Rooted growth, Glow light and watering bonuses ride on them.
export function makeCard(id) {
  const design = byId[id];
  if (!design) throw new Error(`unknown card id: ${id}`);
  uidCounter += 1;
  return { ...design, uid: uidCounter, growth: 0 };
}

export function shuffle(deck, rng) {
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const held = deck[i];
    deck[i] = deck[j];
    deck[j] = held;
  }
  return deck;
}

export function buildDeckFromIds(ids, rng) {
  return shuffle(ids.map((id) => makeCard(id)), rng);
}

// Nineteen cards open every run: commons from all four suits plus
// a Rain Jar and a Sun Lens. No rares — those are earned by winning.
export const STARTER_DECK = (
  'sproutling sproutling fernfox fernfox canopyowl '
  + 'pebblebug pebblebug brassbeetle stonescarab '
  + 'dewsnail dewsnail amberracer shellknight '
  + 'buttoncap buttoncap sporefrog gloomcap rainjar sunlens'
).split(' ');

// The between-match draft: three distinct designs, with the epic
// share rising as the ladder climbs, so late picks feel like prizes
// and the choice is a decision rather than a coin flip.
export function draftChoices(rng, matchIndex) {
  const epicChance = 0.2 + matchIndex * 0.12;
  const chosen = [];
  let guard = 0;
  while (chosen.length < 3 && guard < 200) {
    guard += 1;
    const roll = rng();
    const wanted = roll < epicChance ? 'epic' : roll < 0.78 ? 'rare' : 'common';
    const options = POOL.filter(
      (design) => design.rarity === wanted && !chosen.includes(design.id));
    if (options.length === 0) continue;
    chosen.push(options[Math.floor(rng() * options.length)].id);
  }
  return chosen.map((id) => makeCard(id));
}

export function cardText(card) {
  return card.kind === 'tool' ? card.text : KEYWORDS[card.keyword].text;
}

// Glow designs turn one lit round into permanent power; balance
// checks and the draft both care which designs those are.
export function isGlowDesign(card) {
  return card.keyword === 'glow';
}

export function rarityLabel(card) {
  if (card.rarity === 'epic') return '★ EPIC';
  if (card.rarity === 'rare') return '◆ RARE';
  return 'COMMON';
}
