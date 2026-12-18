// ai.js — the rival keeper's brain, and its telegraph.
// The rival plans greedily: it scores every affordable creature in
// every empty bed by the clash it would create (bed bonus, Swarm,
// Canopy/Colony, Guard and Venom all priced in), plays the best,
// then plans again with the Sap that is left. The first move of that
// plan is shown to the player as the intent line, so the opponent's
// choices can be read and countered before they happen.

import { BEDS, bedPower, hasKeyword } from './state.js';

// Score one hypothetical placement: rival card into `bed`, given the
// rival beds as they would stand. Positive favours the rival.
function scorePlacement(state, card, bed, rivalBeds) {
  const row = rivalBeds.slice();
  row[bed] = card;
  const mine = bedPower(state, 'rival', bed, row);
  const foe = bedPower(state, 'player', bed);
  let score = mine.total * 2 - card.cost; // raw pressure, mildly cost-aware
  if (BEDS[bed].favors[card.suit]) score += 3; // plant where it thrives
  if (!foe) {
    score += mine.total * 2; // unopposed: full damage to the hero
  } else {
    const diff = mine.total - foe.total;
    if (diff > 0) score += 10 + diff * 2; // wins the bed, deals damage
    else if (diff === 0) {
      score += hasKeyword(state, 'rival', card, 'venom') ? 8 : 1;
    } else {
      // Losing plays only make sense with Venom (trade up) or Guard.
      if (hasKeyword(state, 'rival', card, 'venom')) score += 6;
      else if (hasKeyword(state, 'rival', card, 'guard')) score += 2;
      else score -= 8;
    }
  }
  if (card.keyword === 'bloom' && state.rival.life < state.rival.maxLife - 4) score += 3;
  if (card.keyword === 'rooted') score += 2; // grows if it survives
  if (card.keyword === 'spore') score += 1;
  return score;
}

// The rival's full plan for this round: a list of moves
// {type:'creature', uid, bed} / {type:'tool', uid} in play order.
// Pure: reads state, mutates nothing, so the intent line and the
// executed turn always agree.
export function planRivalTurn(state) {
  const rival = state.rival;
  const moves = [];
  let sap = rival.sap;
  const beds = rival.beds.slice();
  const hand = rival.hand.slice();

  // Tools first when they clearly help: heal when hurt, draw when thin.
  for (const card of hand.slice()) {
    if (card.kind !== 'tool' || card.cost > sap) continue;
    const wantsHeal = card.tool === 'heal' && rival.life <= rival.maxLife - 6;
    const wantsDraw = card.tool === 'draw' && hand.length <= 3;
    const wantsGrow = card.tool === 'grow' && beds.filter(Boolean).length >= 2;
    if (wantsHeal || wantsDraw || wantsGrow) {
      moves.push({ type: 'tool', uid: card.uid, name: card.name });
      sap -= card.cost;
      hand.splice(hand.indexOf(card), 1);
    }
  }

  // Then creatures, best placement first, until Sap or beds run out.
  for (;;) {
    let best = null;
    for (const card of hand) {
      if (card.kind !== 'creature' || card.cost > sap) continue;
      for (let bed = 0; bed < 3; bed++) {
        if (beds[bed]) continue;
        const score = scorePlacement(state, card, bed, beds);
        // Ties go to the cheaper card: keep Sap for a second planting.
        if (!best || score > best.score
          || (score === best.score && card.cost < best.card.cost)) {
          best = { card, bed, score };
        }
      }
    }
    // Hold a card back rather than feed it into a hopeless bed,
    // unless it is cheap enough that the trade is still fine.
    if (!best || best.score < 2) break;
    moves.push({ type: 'creature', uid: best.card.uid, bed: best.bed, name: best.card.name });
    sap -= best.card.cost;
    beds[best.bed] = best.card;
    hand.splice(hand.indexOf(best.card), 1);
  }
  return moves;
}

// The telegraph shown during the player's turn: the rival's actual
// first planned move, recomputed live as the player changes the board.
export function rivalIntentText(state) {
  if (state.screen !== 'match') return '';
  const plan = planRivalTurn(state);
  if (!plan.length) return `${state.rival.name} plans to hold — no good planting.`;
  const first = plan[0];
  if (first.type === 'tool') return `Next: ${state.rival.name} will use ${first.name}.`;
  return `Next: ${first.name} → ${BEDS[first.bed].name}. Counter it!`;
}
