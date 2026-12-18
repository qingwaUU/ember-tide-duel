// ai.js — how a rival keeper thinks, and what it tells you.
// Planning is greedy and honest: every affordable creature is tried
// in every empty bed and priced by the clash that would result —
// bed favour, Swarm, Canopy/Colony, Guard, Venom, and (att3) the
// Season Wheel, because bedPower already folds the season in. On
// top of the raw math the keeper has tastes: it loves planting
// where a suit thrives, saves Bloom for spring rain, and prefers
// frost-proof cards when the wheel is about to freeze. The first
// move of the finished plan is printed as the intent line, live, so
// the player counters the real plan rather than a scripted hint.

import { BEDS, bedPower, hasKeyword } from './state.js';
import { seasonForRound, nextSeason, frostImmune } from './seasons.js';

// Price one hypothetical planting. `row` is the rival's beds as they
// would stand with `card` added; the player's bed is read as-is.
function placementValue(state, card, bed, row) {
  const mine = bedPower(state, 'rival', bed, row);
  const foe = bedPower(state, 'player', bed);
  // Baseline: pressure on the hero, lightly discounted by cost so a
  // cheap second planting can beat one expensive first planting.
  let value = mine.total * 2 - card.cost;
  if (BEDS[bed].favors[card.suit]) value += 3;
  if (!foe) {
    value += mine.total * 2; // nobody home: full power hits the hero
  } else if (mine.total > foe.total) {
    value += 10 + (mine.total - foe.total) * 2; // takes the bed
  } else if (mine.total === foe.total) {
    value += hasKeyword(state, 'rival', card, 'venom') ? 8 : 1;
  } else if (hasKeyword(state, 'rival', card, 'venom')) {
    value += 6; // loses, but drags the winner down with it
  } else if (hasKeyword(state, 'rival', card, 'guard')) {
    value += 2; // loses softly; the hero barely feels it
  } else {
    value -= 8; // feeding a card into a lost bed is just compost
  }
  // Keyword tastes, season-aware since att3.
  const season = seasonForRound(state.round);
  if (card.keyword === 'bloom' && state.rival.life <= state.rival.maxLife - 4) {
    value += season.id === 'spring' ? 6 : 3; // spring rain doubles Bloom
  }
  if (card.keyword === 'rooted') value += 2; // survivors keep growing
  if (card.keyword === 'spore') value += 1; // a card back on the way out
  // Frost is coming (or here): winter-hardy cards hold their number
  // while everything else shaves, so the keeper roots early.
  if ((season.id === 'frost' || nextSeason(state.round).id === 'frost')
    && frostImmune(card)) {
    value += 2;
  }
  // Autumn compost is rich, but keepers never compost — instead the
  // Stone Bed bonus that season already prices into bedPower.
  if (season.id === 'autumn' && bed === 2) value += 1;
  return value;
}

// Tools the keeper will bother casting this round, in hand order:
// heal when properly hurt, draw when the hand is thin, water when
// at least two beds are planted. Pruning Shears stay unplayed —
// the keepers are gardeners, not vandals (and it keeps the intent
// line about planting, which is what the player must counter).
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
  const rival = state.rival;
  const beds = rival.beds.slice();
  const hand = rival.hand.slice();
  const tools = toolMoves(state, hand, beds, rival.sap);
  const moves = tools.moves;
  let sap = tools.sap;

  for (;;) {
    let best = null;
    for (const card of hand) {
      if (card.kind !== 'creature' || card.cost > sap) continue;
      for (let bed = 0; bed < BEDS.length; bed++) {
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

// The intent line printed during the player's turn. Recomputed on
// every render, so it tracks the board as the player plants.
export function rivalIntentText(state) {
  if (state.screen !== 'match') return '';
  const plan = planRivalTurn(state);
  if (plan.length === 0) {
    return `${state.rival.name} plans to hold — no good planting.`;
  }
  const [first] = plan;
  if (first.type === 'tool') {
    return `Next: ${state.rival.name} will use ${first.name}.`;
  }
  return `Next: ${first.name} → ${BEDS[first.bed].name}. Counter it!`;
}
