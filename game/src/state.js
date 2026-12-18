// state.js — pure game logic for Ember Tide Duel (no DOM in here, so the
// clash/AI rules can be simulated headlessly in Node).
//
// Flow of one round:
//   1. Round starts: both heroes refill Sun-drop energy and draw 1.
//   2. Player plays creatures into the 3 lanes / casts spells, then End Turn.
//   3. Captain Brine (AI) plays from his face-up hand.
//   4. CLASH: every lane compares power. Element advantage +2, Harmony +1
//      (2+ of your lanes share an element), Surge +1 when behind on life.
//      The winner deals the difference to the rival hero and STAYS in the
//      lane; the loser is discarded. A tie discards both. An unopposed
//      creature deals its full power. Shield shaves 1 off hero damage.
//   5. Next round, until a hero reaches 0 life.

import { buildDeck, beats } from './cards.js';

export const LANE_NAMES = ['Reef Lane', 'Dune Lane', 'Grove Lane'];
export const START_LIFE = 20;
export const MAX_HAND = 7;

// Small deterministic PRNG so ?seed=N replays the same shuffle.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function energyForRound(round) {
  return Math.min(3 + round - 1, 8);
}

function makeHero(name, deck) {
  return {
    name,
    life: START_LIFE,
    maxLife: START_LIFE,
    energy: 0,
    maxEnergy: 0,
    hand: [],
    deck,
    discard: [],
    lanes: [null, null, null],
  };
}

export function createGame(seed = 7) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    rng,
    screen: 'title', // 'title' | 'duel' | 'over'
    phase: 'player', // 'player' | 'ai' | 'clash' | 'over'
    round: 1,
    player: makeHero('You', buildDeck(rng)),
    ai: makeHero('Captain Brine', buildDeck(rng)),
    selected: -1, // index into player.hand, -1 = none
    banner: '',
    bannerKind: '',
    log: [],
    lastPlayed: null, // {side, lane, uid} for the slide-in animation
    clashFx: [], // [{lane, text, side}] damage pops from the last clash
    winner: null, // 'player' | 'ai'
  };
  for (let i = 0; i < 5; i++) {
    drawCard(state, 'player', true);
    drawCard(state, 'ai', true);
  }
  return state;
}

export function heroOf(state, side) {
  return side === 'player' ? state.player : state.ai;
}
export function rivalOf(side) {
  return side === 'player' ? 'ai' : 'player';
}

export function logLine(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 7);
}

export function setBanner(state, text, kind = '') {
  state.banner = text;
  state.bannerKind = kind;
}

export function drawCard(state, side, silent = false) {
  const hero = heroOf(state, side);
  if (hero.hand.length >= MAX_HAND) return null;
  if (hero.deck.length === 0) {
    if (hero.discard.length === 0) return null;
    hero.deck = hero.discard;
    hero.discard = [];
    for (let i = hero.deck.length - 1; i > 0; i--) {
      const j = Math.floor(state.rng() * (i + 1));
      [hero.deck[i], hero.deck[j]] = [hero.deck[j], hero.deck[i]];
    }
    if (!silent) logLine(state, `${hero.name} shuffles the discard back into the deck.`);
  }
  const card = hero.deck.pop();
  hero.hand.push(card);
  return card;
}

export function startDuel(state) {
  state.screen = 'duel';
  state.phase = 'player';
  state.round = 1;
  beginRound(state, true);
  setBanner(state, 'Round 1 — your move! Pick a card, then a lane.', 'turn');
  logLine(state, 'The duel begins. Both heroes at 20 life.');
}

// Refill energy for both heroes and (except round 1) draw 1 each.
export function beginRound(state, first = false) {
  for (const side of ['player', 'ai']) {
    const hero = heroOf(state, side);
    hero.maxEnergy = energyForRound(state.round);
    hero.energy = hero.maxEnergy;
    if (!first) drawCard(state, side);
  }
  state.selected = -1;
  state.clashFx = [];
}

// How many of this side's lanes hold each element (for Harmony).
export function elementCounts(state, side) {
  const counts = { ember: 0, grove: 0, tide: 0 };
  for (const card of heroOf(state, side).lanes) {
    if (card) counts[card.element] += 1;
  }
  return counts;
}

// Effective clash power of the card in a lane, with every bonus broken out
// so the table can show exactly where the number came from.
export function lanePower(state, side, lane) {
  const hero = heroOf(state, side);
  const rival = heroOf(state, rivalOf(side));
  const card = hero.lanes[lane];
  if (!card) return null;
  const foe = rival.lanes[lane];
  const parts = [{ label: 'base', value: card.power }];
  if (foe && beats(card.element, foe.element)) {
    parts.push({ label: 'element +2', value: 2 });
  }
  if (elementCounts(state, side)[card.element] >= 2) {
    parts.push({ label: 'Harmony +1', value: 1 });
  }
  if (card.ability === 'surge' && hero.life < rival.life) {
    parts.push({ label: 'Surge +1', value: 1 });
  }
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  return { card, total, parts };
}

export function canAfford(state, side, card) {
  return heroOf(state, side).energy >= card.cost;
}

// Play a creature from hand into an empty lane. Returns an error string
// or null on success.
export function playCreature(state, side, handIndex, lane) {
  const hero = heroOf(state, side);
  const card = hero.hand[handIndex];
  if (!card) return 'No such card.';
  if (card.kind !== 'creature') return 'Spells resolve at once — just click them.';
  if (hero.lanes[lane]) return `${LANE_NAMES[lane]} is already held.`;
  if (!canAfford(state, side, card)) return `Needs ${card.cost} ☀ — not enough Sun drops.`;
  hero.energy -= card.cost;
  hero.hand.splice(handIndex, 1);
  hero.lanes[lane] = card;
  state.lastPlayed = { side, lane, uid: card.uid };
  logLine(state, `${hero.name} plays ${card.name} (${card.power}) in ${LANE_NAMES[lane]}.`);
  if (card.ability === 'bloom') {
    hero.life = Math.min(hero.maxLife, hero.life + 1);
    logLine(state, `Bloom: ${hero.name} heals 1 (life ${hero.life}).`);
  }
  if (side === 'player') state.selected = -1;
  return null;
}

// Cast a spell from hand; it resolves immediately.
export function castSpell(state, side, handIndex) {
  const hero = heroOf(state, side);
  const rival = heroOf(state, rivalOf(side));
  const card = hero.hand[handIndex];
  if (!card) return 'No such card.';
  if (card.kind !== 'spell') return 'Creatures go into a lane.';
  if (!canAfford(state, side, card)) return `Needs ${card.cost} ☀ — not enough Sun drops.`;
  hero.energy -= card.cost;
  hero.hand.splice(handIndex, 1);
  hero.discard.push(card);
  let detail = '';
  if (card.spell === 'heal') {
    const before = hero.life;
    hero.life = Math.min(hero.maxLife, hero.life + card.amount);
    detail = `${hero.name} heals ${hero.life - before} (life ${hero.life}).`;
  } else if (card.spell === 'draw') {
    let drew = 0;
    for (let i = 0; i < card.amount; i++) if (drawCard(state, side)) drew++;
    detail = `${hero.name} draws ${drew} card${drew === 1 ? '' : 's'}.`;
  } else if (card.spell === 'blast') {
    rival.life -= card.amount;
    detail = `${rival.name} takes ${card.amount} damage (life ${Math.max(rival.life, 0)}).`;
  }
  logLine(state, `${hero.name} casts ${card.name}. ${detail}`);
  setBanner(state, `${card.name}! ${detail}`, 'spell');
  if (side === 'player') state.selected = -1;
  checkWin(state);
  return null;
}

export function checkWin(state) {
  if (state.screen === 'over') return true;
  const p = state.player.life;
  const a = state.ai.life;
  if (p > 0 && a > 0) return false;
  state.screen = 'over';
  state.phase = 'over';
  // If both fell in the same clash, the healthier (less negative) hero wins;
  // a dead tie goes to the player who just acted — here, the player.
  state.winner = a <= 0 && p > a ? 'player' : p <= 0 && a > p ? 'ai' : 'player';
  if (p <= 0 && a <= 0 && p === a) state.winner = 'player';
  setBanner(
    state,
    state.winner === 'player' ? 'Captain Brine strikes his colours!' : 'Your banner falls to the tide…',
    state.winner === 'player' ? 'win' : 'lose',
  );
  return true;
}

// Resolve all three lanes. Returns the list of clash events for banners,
// damage pops and the log. Winners stay in their lane; losers are discarded.
export function resolveClash(state) {
  const events = [];
  state.clashFx = [];
  for (let lane = 0; lane < 3; lane++) {
    const p = lanePower(state, 'player', lane);
    const a = lanePower(state, 'ai', lane);
    if (!p && !a) continue;
    const laneName = LANE_NAMES[lane];
    if (p && !a) {
      state.ai.life -= p.total;
      events.push({ lane, text: `${laneName}: ${p.card.name} is unopposed — ${p.total} damage to Captain Brine!` });
      state.clashFx.push({ lane, side: 'ai', text: `−${p.total}` });
    } else if (a && !p) {
      state.player.life -= a.total;
      events.push({ lane, text: `${laneName}: ${a.card.name} is unopposed — ${a.total} damage to you!` });
      state.clashFx.push({ lane, side: 'player', text: `−${a.total}` });
    } else if (p.total === a.total) {
      state.player.discard.push(p.card);
      state.ai.discard.push(a.card);
      state.player.lanes[lane] = null;
      state.ai.lanes[lane] = null;
      events.push({ lane, text: `${laneName}: ${p.card.name} ${p.total} vs ${a.card.name} ${a.total} — a tie, both are swept away!` });
      state.clashFx.push({ lane, side: 'both', text: 'TIE' });
    } else {
      const playerWins = p.total > a.total;
      const win = playerWins ? p : a;
      const lose = playerWins ? a : p;
      const winSide = playerWins ? 'player' : 'ai';
      const loseSide = rivalOf(winSide);
      let damage = win.total - lose.total;
      let shieldNote = '';
      if (lose.card.ability === 'shield' && damage > 0) {
        damage -= 1;
        shieldNote = ` (Shield −1)`;
      }
      heroOf(state, loseSide).life -= damage;
      heroOf(state, loseSide).discard.push(lose.card);
      heroOf(state, loseSide).lanes[lane] = null;
      events.push({
        lane,
        text: `${laneName}: ${win.card.name} ${win.total} beats ${lose.card.name} ${lose.total} — ${damage} damage to ${heroOf(state, loseSide).name}${shieldNote}!`,
      });
      state.clashFx.push({ lane, side: loseSide, text: `−${damage}` });
    }
  }
  for (const e of events) logLine(state, e.text);
  return events;
}

// --- Captain Brine's brain -------------------------------------------------
// Readable heuristics: score every affordable play, take the best, repeat.
// He favours lanes he wins (especially with element advantage), loves an
// unopposed lane, heals when hurt, blasts when you are low, and early on
// he sometimes holds a big creature back for a richer round.
export function aiChoosePlay(state) {
  const ai = state.ai;
  const player = state.player;
  let best = null;

  const consider = (score, action) => {
    // A whisper of seeded randomness breaks ties differently each seed.
    const jitter = state.rng() * 0.35;
    if (!best || score + jitter > best.score) best = { score: score + jitter, action };
  };

  ai.hand.forEach((card, handIndex) => {
    if (card.cost > ai.energy) return;
    if (card.kind === 'spell') {
      if (card.spell === 'heal') {
        if (ai.life <= 13) consider(6 + (13 - ai.life) * 0.4, { type: 'spell', handIndex });
      } else if (card.spell === 'blast') {
        if (player.life <= 7) consider(9, { type: 'spell', handIndex });
        else if (ai.energy >= card.cost + 2) consider(2.2, { type: 'spell', handIndex });
      } else if (card.spell === 'draw') {
        if (ai.hand.length <= 4) consider(3.4, { type: 'spell', handIndex });
      }
      return;
    }
    // Hold the giants back in the opening rounds — save Sun drops.
    if (state.round <= 2 && card.cost >= 5 && ai.energy < card.cost + 2) return;
    for (let lane = 0; lane < 3; lane++) {
      if (ai.lanes[lane]) continue;
      const foe = player.lanes[lane];
      let score = card.power * 0.9 - card.cost * 0.35;
      if (!foe) {
        score += 3.2; // unopposed: full power to the hero
      } else {
        const mine = card.power + (beats(card.element, foe.element) ? 2 : 0)
          + (card.ability === 'surge' && ai.life < player.life ? 1 : 0);
        const theirs = foe.power + (beats(foe.element, card.element) ? 2 : 0);
        if (mine > theirs) score += 3 + (mine - theirs) * 0.8;
        else if (mine === theirs) score += 0.4;
        else score -= 2.6; // feeding a lane he loses is usually wrong
      }
      // Harmony: matching an element he already holds is worth a point.
      if (elementCounts(state, 'ai')[card.element] >= 1) score += 0.9;
      if (card.ability === 'bloom' && ai.life < ai.maxLife) score += 0.5;
      if (card.ability === 'shield') score += 0.4;
      consider(score, { type: 'creature', handIndex, lane });
    }
  });

  if (!best || best.score < 1.1) return null; // pass: keep the cards
  return best.action;
}

// Apply one AI action (chosen by aiChoosePlay). Returns true if it acted.
export function aiApplyPlay(state, action) {
  if (!action) return false;
  if (action.type === 'spell') return castSpell(state, 'ai', action.handIndex) === null;
  return playCreature(state, 'ai', action.handIndex, action.lane) === null;
}
