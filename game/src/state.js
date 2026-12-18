// state.js — pure rules for The Terrarium League: Firefly Season.
// att4's system is FIREFLIES (fireflies.js): each round a drift of
// fireflies lights one forecast bed — every card there gets +1,
// and Glow cards standing in the light gain +1 permanently. The
// forecast (tonight + tomorrow) is always on the table.
//
// A run is a ladder of five matches. Your life and your deck carry over;
// winning a match earns a draft pick (or a heal). Inside a match:
//   1. Each round both keepers refill Sap (3, 4, 5 … up to 7) and draw 1.
//      Glow survivors in tonight's lit bed catch +1 permanent growth.
//   2. You play creatures into the three beds / cast tools, may Compost
//      once (discard a card for +1 Sap), then end your turn.
//   3. The rival plays from a face-up hand; its next move is telegraphed.
//   4. CLASH: each bed compares power. Bed bonus, firefly light, Swarm,
//      Rooted/Glow growth and the Canopy/Colony combos all count. The
//      winner stays and deals the difference to the rival hero; the
//      loser is discarded. Venom wins ties and drags its killer down;
//      Guard softens a loss; Spore draws on the way out; an unopposed
//      card hits for full power.
//   5. First hero to 0 life loses the match.

import { STARTER_DECK, buildDeckFromIds, draftChoices, makeCard, shuffle } from './cards.js';
import { rivalAt } from './rivals.js';
import { fireflyPart, isGlow, isLit, forecastText } from './fireflies.js';

export const BEDS = [
  { id: 'sun', name: 'Sun Bed', icon: '☀️', favors: { fern: 2 }, text: 'Fern +2' },
  { id: 'mist', name: 'Mist Bed', icon: '💧', favors: { snail: 1, fungus: 1 }, text: 'Snail/Fungus +1' },
  { id: 'stone', name: 'Stone Bed', icon: '🪨', favors: { beetle: 2 }, text: 'Beetle +2' },
];

export const PLAYER_MAX_LIFE = 32;
export const MAX_HAND = 6;
export const DRAFT_HEAL = 9;

// Small deterministic PRNG so ?seed=N replays the same run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sap income grows by one each round — 3, 4, 5, 6 — then caps at
// 7, so late rounds are about placement, not about affording cards.
export function sapForRound(round) {
  return Math.min(2 + round, 7);
}

function makeKeeper(name, glyph, life, deck) {
  return {
    name, glyph, life, maxLife: life,
    sap: 0, maxSap: 0, hand: [], deck, discard: [],
    beds: [null, null, null],
  };
}

export function createRun(seed = 7) {
  const rng = mulberry32(seed);
  return {
    seed, rng,
    screen: 'title', // title | match | draft | champion | loss
    phase: 'player', // player | rival | clash | over
    matchIndex: 0,
    round: 1,
    deckList: [...STARTER_DECK], // your collection; the draft grows it
    playerLife: PLAYER_MAX_LIFE,
    player: makeKeeper('You', '🧑‍🌾', PLAYER_MAX_LIFE, []),
    rival: makeKeeper('—', '🌱', 16, []),
    rivalDef: rivalAt(0),
    selectedUid: null,
    compostArmed: false,
    compostUsed: false,
    banner: '',
    bannerKind: '',
    log: [],
    draft: [],
    lastPlayed: null, // {side, bed, uid} for the slide-in animation
    clashFx: [], // [{bed, text, side}] damage pops from the last clash
    stats: { matchesWon: 0, roundsPlayed: 0, cardsDrafted: 0, damageDealt: 0 },
    muted: false,
    shot: null,
  };
}

export function keeperOf(state, side) {
  return side === 'player' ? state.player : state.rival;
}
export function foeOf(side) {
  return side === 'player' ? 'rival' : 'player';
}
export function logLine(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 6);
}
export function setBanner(state, text, kind = '') {
  state.banner = text;
  state.bannerKind = kind;
}

export function drawCard(state, side, silent = false) {
  const keeper = keeperOf(state, side);
  if (keeper.hand.length >= MAX_HAND) return null;
  if (keeper.deck.length === 0) {
    if (keeper.discard.length === 0) return null;
    keeper.deck = shuffle(keeper.discard, state.rng);
    keeper.discard = [];
    if (!silent) logLine(state, `${keeper.name} shuffles the compost heap back in.`);
  }
  const card = keeper.deck.pop();
  keeper.hand.push(card);
  return card;
}

export function startMatch(state) {
  const def = rivalAt(state.matchIndex);
  state.rivalDef = def;
  state.player = makeKeeper('You', '🧑‍🌾', state.playerLife,
    buildDeckFromIds(state.deckList, state.rng));
  state.player.maxLife = PLAYER_MAX_LIFE;
  state.rival = makeKeeper(def.name, def.glyph, def.life,
    buildDeckFromIds(def.deck, state.rng));
  state.screen = 'match';
  state.phase = 'player';
  state.round = 1;
  state.selectedUid = null;
  state.compostArmed = false;
  state.log = [];
  state.clashFx = [];
  for (let i = 0; i < 5; i++) {
    drawCard(state, 'player', true);
    drawCard(state, 'rival', true);
  }
  beginRound(state, true);
  setBanner(state, `Match ${state.matchIndex + 1} vs ${def.name} — ${forecastText(state.round, state.matchIndex)} Your move!`, 'firefly');
  logLine(state, `${def.name}, ${def.title}. ${def.ruleText}`);
}

export function beginRound(state, first = false) {
  for (const side of ['player', 'rival']) {
    const keeper = keeperOf(state, side);
    keeper.maxSap = sapForRound(state.round)
      + (side === 'rival' ? state.rivalDef.sapBonus : 0);
    keeper.sap = keeper.maxSap;
    if (!first) drawCard(state, side);
    keeper.beds.forEach((card, bedIndex) => {
      if (!card || first) return;
      // Rooted cards that survived the clash grow.
      if (card.keyword === 'rooted') card.growth += 1;
      // Glow survivors standing in tonight's lit bed catch the
      // light for good: +1 permanent, on top of tonight's +1.
      if (isGlow(card) && isLit(state.round, state.matchIndex, bedIndex)) {
        card.growth += 1;
        logLine(state, `✦ ${card.name} catches the fireflies: +1 forever (now ${card.power + card.growth}).`);
      }
    });
  }
  state.selectedUid = null;
  state.compostArmed = false;
  state.compostUsed = false;
  state.clashFx = [];
  state.lastPlayed = null;
  if (!first) logLine(state, forecastText(state.round, state.matchIndex));
}

// The two ways a full row of three beds combines. Colony rewards
// commitment — three of one suit, +2 everywhere. Canopy rewards
// variety — three different suits, +1 everywhere. Anything else,
// including a row with an empty bed, earns no combo at all.
export function comboOf(beds) {
  const planted = beds.filter(Boolean);
  if (planted.length < 3) return null;
  const distinctSuits = new Set(planted.map((card) => card.suit));
  if (distinctSuits.size === 1) return { name: 'Colony', bonus: 2 };
  if (distinctSuits.size === 3) return { name: 'Canopy', bonus: 1 };
  return null;
}

// Effective power of the card in a bed, with every bonus broken out so
// the table can print exactly where the number came from. `beds` may be
// a hypothetical row (the AI plans with it without touching the state).
export function bedPower(state, side, bedIndex, beds = null) {
  const row = beds || keeperOf(state, side).beds;
  const card = row[bedIndex];
  if (!card) return null;
  const parts = [{ label: 'base', value: card.power }];
  if (card.growth) parts.push({ label: `grown +${card.growth}`, value: card.growth });
  const bedBonus = BEDS[bedIndex].favors[card.suit] || 0;
  if (bedBonus) parts.push({ label: `bed +${bedBonus}`, value: bedBonus });
  if (card.keyword === 'swarm') {
    const allies = row.filter((c, i) => c && i !== bedIndex && c.suit === card.suit).length;
    if (allies) parts.push({ label: `Swarm +${allies}`, value: allies });
  }
  const light = fireflyPart(state.round, state.matchIndex, bedIndex);
  if (light) parts.push(light);
  const combo = comboOf(row);
  if (combo) parts.push({ label: `${combo.name} +${combo.bonus}`, value: combo.bonus });
  if (side === 'rival' && state.rivalDef.ruleId === 'mistSnail'
    && card.suit === 'snail' && bedIndex === 1) {
    parts.push({ label: 'rule +1', value: 1 });
  }
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  return { card, total, parts };
}

export function hasKeyword(state, side, card, keyword) {
  if (!card) return false;
  if (card.keyword === keyword) return true;
  // Baron Bram's house rule: all his Beetles have Guard.
  return side === 'rival' && keyword === 'guard'
    && state.rivalDef.ruleId === 'stoneGuard' && card.suit === 'beetle';
}

function takeFromHand(keeper, uid) {
  const index = keeper.hand.findIndex((c) => c.uid === uid);
  if (index < 0) return null;
  return keeper.hand.splice(index, 1)[0];
}

// Play a creature from hand into an empty bed. Error string or null.
export function playCreature(state, side, uid, bedIndex) {
  const keeper = keeperOf(state, side);
  const card = keeper.hand.find((c) => c.uid === uid);
  if (!card) return 'No such card.';
  if (card.kind !== 'creature') return 'Tools resolve at once — just click them.';
  if (keeper.beds[bedIndex]) return `${BEDS[bedIndex].name} is already planted.`;
  if (keeper.sap < card.cost) return `Needs ${card.cost} Sap — compost a card or end the turn.`;
  keeper.sap -= card.cost;
  takeFromHand(keeper, uid);
  keeper.beds[bedIndex] = card;
  state.lastPlayed = { side, bed: bedIndex, uid: card.uid };
  logLine(state, `${keeper.name} plants ${card.name} (${card.power}) in the ${BEDS[bedIndex].name}.`);
  // Planting Glow straight into tonight's light banks the +1
  // forever immediately — the forecast made visible.
  if (isGlow(card) && isLit(state.round, state.matchIndex, bedIndex)) {
    card.growth += 1;
    logLine(state, `✦ ${card.name} catches the fireflies: +1 forever (now ${card.power + card.growth}).`);
  }
  if (card.keyword === 'bloom') {
    keeper.life = Math.min(keeper.maxLife, keeper.life + 2);
    logLine(state, `Bloom: ${keeper.name} heals 2 (life ${keeper.life}).`);
  }
  if (side === 'player') state.selectedUid = null;
  return null;
}

// Cast a tool. Pruning Shears needs a target bed on the foe's side;
// the others resolve immediately. Error string or null.
export function castTool(state, side, uid, targetBed = null) {
  const keeper = keeperOf(state, side);
  const foe = keeperOf(state, foeOf(side));
  const card = keeper.hand.find((c) => c.uid === uid);
  if (!card) return 'No such card.';
  if (card.kind !== 'tool') return 'Creatures go into a bed.';
  if (keeper.sap < card.cost) return `Needs ${card.cost} Sap.`;
  if (card.tool === 'prune' && (targetBed === null || !foe.beds[targetBed])) {
    return 'Pick a rival card in a bed to prune.';
  }
  keeper.sap -= card.cost;
  takeFromHand(keeper, uid);
  keeper.discard.push(card);
  if (card.tool === 'heal') {
    keeper.life = Math.min(keeper.maxLife, keeper.life + card.amount);
    logLine(state, `${keeper.name} pours the Rain Jar: heal ${card.amount} (life ${keeper.life}).`);
  } else if (card.tool === 'draw') {
    for (let i = 0; i < card.amount; i++) drawCard(state, side, true);
    logLine(state, `${keeper.name} raises the Sun Lens and draws ${card.amount}.`);
  } else if (card.tool === 'prune') {
    const pruned = foe.beds[targetBed];
    foe.beds[targetBed] = null;
    foe.discard.push(pruned);
    logLine(state, `${keeper.name} prunes ${pruned.name} out of the ${BEDS[targetBed].name}!`);
  } else if (card.tool === 'grow') {
    for (const ally of keeper.beds) if (ally) ally.growth += card.amount;
    logLine(state, `${keeper.name} waters the beds: every ally +${card.amount} power.`);
  }
  if (side === 'player') state.selectedUid = null;
  return null;
}

// Compost: once per round, discard a hand card to gain 1 Sap. The
// resource decision that lets a big card land a round early.
export function compostCard(state, uid) {
  if (state.compostUsed) return 'Already composted this round.';
  const card = takeFromHand(state.player, uid);
  if (!card) return 'No such card.';
  state.player.discard.push(card);
  state.player.sap += 1;
  state.compostUsed = true;
  state.compostArmed = false;
  state.selectedUid = null;
  logLine(state, `You compost ${card.name} for +1 Sap.`);
  return null;
}

function discardFromBed(state, side, bedIndex, sporeDraws) {
  const keeper = keeperOf(state, side);
  const card = keeper.beds[bedIndex];
  if (!card) return;
  keeper.beds[bedIndex] = null;
  keeper.discard.push(card);
  if (hasKeyword(state, side, card, 'spore')) {
    const twinBonus = side === 'rival' && state.rivalDef.ruleId === 'twinSpore';
    sporeDraws.push({ side, count: twinBonus ? 2 : 1, name: card.name });
  }
}

// Resolve all three beds. Returns a summary for the banner:
// {playerDamage, rivalDamage, lines[]}. Mutates life/beds/discards.
export function resolveClash(state) {
  const fx = [];
  const sporeDraws = [];
  let playerDamage = 0;
  let rivalDamage = 0;
  const lines = [];

  for (let bed = 0; bed < 3; bed++) {
    const mine = bedPower(state, 'player', bed);
    const theirs = bedPower(state, 'rival', bed);
    if (!mine && !theirs) continue;
    if (mine && !theirs) {
      rivalDamage += mine.total;
      fx.push({ bed, side: 'rival', text: `-${mine.total}` });
      lines.push(`${BEDS[bed].name}: ${mine.card.name} strikes unopposed for ${mine.total}.`);
      continue;
    }
    if (theirs && !mine) {
      playerDamage += theirs.total;
      fx.push({ bed, side: 'player', text: `-${theirs.total}` });
      lines.push(`${BEDS[bed].name}: ${theirs.card.name} strikes unopposed for ${theirs.total}.`);
      continue;
    }
    const diff = mine.total - theirs.total;
    if (diff === 0) {
      const myVenom = hasKeyword(state, 'player', mine.card, 'venom');
      const theirVenom = hasKeyword(state, 'rival', theirs.card, 'venom');
      if (myVenom && !theirVenom) {
        rivalDamage += 1;
        fx.push({ bed, side: 'rival', text: '-1' });
        lines.push(`${BEDS[bed].name}: ${mine.card.name}’s venom wins the tie.`);
        discardFromBed(state, 'rival', bed, sporeDraws);
      } else if (theirVenom && !myVenom) {
        playerDamage += 1;
        fx.push({ bed, side: 'player', text: '-1' });
        lines.push(`${BEDS[bed].name}: ${theirs.card.name}’s venom wins the tie.`);
        discardFromBed(state, 'player', bed, sporeDraws);
      } else {
        lines.push(`${BEDS[bed].name}: ${mine.card.name} and ${theirs.card.name} cancel out.`);
        discardFromBed(state, 'player', bed, sporeDraws);
        discardFromBed(state, 'rival', bed, sporeDraws);
      }
      continue;
    }
    const winnerSide = diff > 0 ? 'player' : 'rival';
    const loserSide = foeOf(winnerSide);
    const winner = diff > 0 ? mine : theirs;
    const loser = diff > 0 ? theirs : mine;
    let damage = Math.abs(diff);
    if (hasKeyword(state, loserSide, loser.card, 'guard')) {
      damage = Math.max(0, damage - 2);
      lines.push(`${loser.card.name}’s Guard softens the blow.`);
    }
    if (winnerSide === 'player') rivalDamage += damage;
    else playerDamage += damage;
    fx.push({ bed, side: loserSide, text: `-${damage}` });
    lines.push(`${BEDS[bed].name}: ${winner.card.name} ${winner.total} beats ${loser.card.name} ${loser.total} — ${damage} damage.`);
    const loserVenom = hasKeyword(state, loserSide, loser.card, 'venom');
    discardFromBed(state, loserSide, bed, sporeDraws);
    if (loserVenom) {
      lines.push(`${loser.card.name}’s venom drags ${winner.card.name} down too!`);
      discardFromBed(state, winnerSide, bed, sporeDraws);
    }
  }

  state.rival.life -= rivalDamage;
  state.player.life -= playerDamage;
  state.stats.damageDealt += rivalDamage;
  state.stats.roundsPlayed += 1;
  state.clashFx = fx;
  for (const line of lines.slice().reverse()) logLine(state, line);
  for (const spore of sporeDraws) {
    for (let i = 0; i < spore.count; i++) drawCard(state, spore.side, true);
    logLine(state, `Spore: ${spore.name} seeds ${spore.count} new card${spore.count > 1 ? 's' : ''}.`);
  }
  return { playerDamage, rivalDamage, lines };
}

// After a clash: 'player' | 'rival' | null (match continues).
export function matchWinner(state) {
  if (state.rival.life <= 0 && state.player.life <= 0) {
    return state.player.life >= state.rival.life ? 'player' : 'rival';
  }
  if (state.rival.life <= 0) return 'player';
  if (state.player.life <= 0) return 'rival';
  return null;
}

// Win a match: carry life over, then draft 1 of 3 — or heal instead.
// Returns 'champion' after the fifth keeper, else 'draft'.
export function winMatch(state) {
  state.stats.matchesWon += 1;
  // A breather between keepers: +4 life before the draft choice.
  state.playerLife = Math.min(PLAYER_MAX_LIFE, Math.max(1, state.player.life) + 4);
  if (state.matchIndex >= 4) {
    state.screen = 'champion';
    state.phase = 'over';
    return 'champion';
  }
  state.draft = draftChoices(state.rng, state.matchIndex);
  state.screen = 'draft';
  state.phase = 'over';
  return 'draft';
}

export function applyDraftPick(state, cardId) {
  state.deckList.push(cardId);
  state.stats.cardsDrafted += 1;
  logLine(state, `Drafted ${makeCard(cardId).name} into your deck.`);
  state.matchIndex += 1;
  startMatch(state);
}

export function applyDraftHeal(state) {
  state.playerLife = Math.min(PLAYER_MAX_LIFE, state.playerLife + DRAFT_HEAL);
  state.matchIndex += 1;
  startMatch(state);
}

export function loseRun(state) {
  state.screen = 'loss';
  state.phase = 'over';
}
