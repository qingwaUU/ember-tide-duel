// ai.js — the rival keeper's brain, and its honesty policy.
// Planning is greedy: every affordable creature is tried in every
// empty bed and priced by the clash that would result, through the
// same bedPower math the card faces print — bed favour, Swarm,
// Canopy/Colony and tonight's firefly light included. Taste sits
// on top of the arithmetic: keepers favour beds where a suit
// thrives, and they plant Glow into tonight's light to bank +1
// forever, or ahead of tomorrow's drift. The first move of the
// finished plan becomes the printed intent line, recomputed live,
// so the player counters the real plan rather than a scripted hint.

import { BEDS, bedPower, hasKeyword } from './state.js';
import { isGlow, isLit, litBedTomorrow } from './fireflies.js';

// How a planting fares against whatever already holds the bed.
function clashOutlook(state, card, bed, myTotal) {
  const foe = bedPower(state, 'player', bed);
  if (!foe) return myTotal * 2; // unopposed: full power hits the hero
  if (myTotal > foe.total) return 10 + (myTotal - foe.total) * 2;
  if (myTotal === foe.total) {
    return hasKeyword(state, 'rival', card, 'venom') ? 8 : 1;
  }
  if (hasKeyword(state, 'rival', card, 'venom')) return 6; // drags winner down
  if (hasKeyword(state, 'rival', card, 'guard')) return 2; // loses softly
  return -8; // feeding a lost bed is just compost
}

// Keyword and firefly tastes, beyond this round's clash arithmetic.
function tasteBonus(state, card, bed) {
  let bonus = 0;
  if (BEDS[bed].favors[card.suit]) bonus += 3;
  if (card.keyword === 'bloom' && state.rival.life <= state.rival.maxLife - 4) bonus += 3;
  if (card.keyword === 'rooted') bonus += 2; // survivors keep growing
  if (card.keyword === 'spore') bonus += 1; // a card back on the way out
  // Tonight's +1 is already inside the bed total. Glow planted into
  // the light also banks +1 permanently, and Glow planted where the
  // drift lands tomorrow is next round's permanent growth.
  if (isGlow(card) && isLit(state.round, state.matchIndex, bed)) bonus += 5;
  else if (isGlow(card) && bed === litBedTomorrow(state.round, state.matchIndex)) bonus += 2;
  return bonus;
}

// Price one hypothetical planting: `row` is the rival's beds as
// they would stand with `card` added; the player's side reads as-is.
// Pressure is discounted lightly by cost, so a cheap second
// planting can outrank one expensive first planting.
function placementValue(state, card, bed, row) {
  const mine = bedPower(state, 'rival', bed, row);
  return mine.total * 2 - card.cost
    + clashOutlook(state, card, bed, mine.total)
    + tasteBonus(state, card, bed);
}

// Tools worth casting this round, in hand order: heal when properly
// hurt, draw when the hand runs thin, water with two beds planted.
// Pruning Shears stay unplayed — keepers are gardeners, not vandals,
// and the intent line stays about planting, which you must counter.
function toolMoves(state, hand, beds, sap) {
  const moves = [];
  let left = sap;
  for (const card of hand.slice()) {
    if (card.kind !== 'tool' || card.cost > left) continue;
    const hurt = state.rival.life <= state.rival.maxLife - 6;
    const thin = hand.length <= 3;
    const planted = beds.filter(Boolean).length;
    const wanted = (card.tool === 'heal' && hurt)
      || (card.tool === 'draw' && thin)
      || (card.tool === 'grow' && planted >= 2);
    if (!wanted) continue;
    moves.push({ type: 'tool', uid: card.uid, name: card.name });
    left -= card.cost;
    hand.splice(hand.indexOf(card), 1);
  }
  return { moves, sap: left };
}

// The whole rival turn as a move list, best planting first. Pure:
// state is read, never mutated, so the telegraph and the executed
// turn are the same plan by construction.
export function planRivalTurn(state) {
  const beds = state.rival.beds.slice();
  const hand = state.rival.hand.slice();
  const tools = toolMoves(state, hand, beds, state.rival.sap);
  const moves = tools.moves;
  let sap = tools.sap;

  for (;;) {
    let best = null;
    for (const card of hand) {
      if (card.kind !== 'creature' || card.cost > sap) continue;
      for (let bed = 0; bed < BEDS.length; bed += 1) {
        if (beds[bed]) continue;
        const row = beds.slice();
        row[bed] = card;
        const value = placementValue(state, card, bed, row);
        const better = !best || value > best.value
          || (value === best.value && card.cost < best.card.cost);
        if (better) best = { card, bed, value };
      }
    }
    // A keeper would rather hold a card than plant it hopelessly.
    if (!best || best.value < 2) break;
    moves.push({
      type: 'creature', uid: best.card.uid, bed: best.bed, name: best.card.name,
    });
    sap -= best.card.cost;
    beds[best.bed] = best.card;
    hand.splice(hand.indexOf(best.card), 1);
  }
  return moves;
}

// The intent line shown during the player's turn. Recomputed on
// every render, so it tracks the board as the player plants.
export function rivalIntentText(state) {
  if (state.screen !== 'match') return '';
  const plan = planRivalTurn(state);
  if (plan.length === 0) {
    return `${state.rival.name} plans to hold — no good planting.`;
  }
  const first = plan[0];
  if (first.type === 'tool') {
    return `Next: ${state.rival.name} will use ${first.name}.`;
  }
  return `Next: ${first.name} → ${BEDS[first.bed].name}. Counter it!`;
}
