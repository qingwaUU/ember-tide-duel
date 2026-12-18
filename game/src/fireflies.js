// fireflies.js — FIREFLIES, the one positive system of this edition.
// Each round a drift of fireflies settles on a single forecast bed
// and lights it: every card standing there gets +1, and Glow cards
// in the light gain +1 permanently. Tonight's bed and tomorrow's
// are always printed big on the table, so planting becomes a timing
// decision with only upside — chase tonight's light, or plant Glow
// ahead of tomorrow's drift and let it catch the glow for good.
// The light only ever adds; there is no negative math anywhere.
// Pure functions over round and match numbers; no DOM in here.

import { BEDS } from './state.js';

// The drift walks Sun → Mist → Stone → Sun …, offset by the match
// so each keeper's table lights in a different phase and no single
// rotation can be memorised for the whole run.
export function litBedForRound(round, matchIndex = 0) {
  return (round - 1 + matchIndex) % BEDS.length;
}

export function litBedTomorrow(round, matchIndex = 0) {
  return litBedForRound(round + 1, matchIndex);
}

export function isLit(round, matchIndex, bedIndex) {
  return litBedForRound(round, matchIndex) === bedIndex;
}

// Tonight's modifier for one bed, as a labelled part for the
// printed power breakdown, or null when the drift is elsewhere.
// bedPower() folds this into the total, so the rival AI, the clash
// and the card face all read exactly the same number.
export function fireflyPart(round, matchIndex, bedIndex) {
  return isLit(round, matchIndex, bedIndex)
    ? { label: '✦ lit +1', value: 1 }
    : null;
}

// Glow cards drink the light: +1 permanent growth each time their
// bed is lit with them standing in it, whether they were planted
// straight into the glow or rooted there when the drift returned.
export function isGlow(card) {
  return card.keyword === 'glow';
}

const bedName = (index) => BEDS[index].name;

// One-line forecast for the banner: tonight first, then tomorrow.
export function fireflyBanner(round, matchIndex = 0) {
  const tonight = bedName(litBedForRound(round, matchIndex));
  const tomorrow = bedName(litBedTomorrow(round, matchIndex));
  return `✦ Fireflies tonight: ${tonight} +1 — tomorrow the ${tomorrow}.`;
}

// The same forecast in log form, for the round-by-round record.
export function forecastText(round, matchIndex = 0) {
  const tonight = bedName(litBedForRound(round, matchIndex));
  const tomorrow = bedName(litBedTomorrow(round, matchIndex));
  return `✦ Fireflies light the ${tonight} tonight (+1); tomorrow, the ${tomorrow}.`;
}
