// fireflies.js — FIREFLIES, att4's one positive system.
// Every round a drift of fireflies settles on one forecast bed and
// lights it: every card standing in the lit bed gets +1, and Glow
// cards planted there (or still standing when the light returns)
// gain +1 permanently. The forecast — tonight's bed and tomorrow's
// — is always printed big on the table, so planting is a timing
// decision with only upside: chase tonight's light, or plant Glow
// ahead of tomorrow's drift and let it catch the glow for good.
// No negative math anywhere — the light only ever adds.
// Pure data + pure functions, no DOM.

import { BEDS } from './state.js';

// The drift walks the beds in order — Sun → Mist → Stone → Sun …
// offset by the match, so each keeper's table lights differently
// and a run never memorises one fixed rotation.
export function litBedForRound(round, matchIndex = 0) {
  return (round - 1 + matchIndex) % BEDS.length;
}

export function litBedTomorrow(round, matchIndex = 0) {
  return litBedForRound(round + 1, matchIndex);
}

export function isLit(round, matchIndex, bedIndex) {
  return litBedForRound(round, matchIndex) === bedIndex;
}

// The fireflies' power modifier for one card in one bed, as a
// labelled part for the printed breakdown — or null when the drift
// is elsewhere. bedPower() in state.js folds this into the total,
// so the AI, the clash and the card face all read the same number.
export function fireflyPart(round, matchIndex, bedIndex) {
  if (!isLit(round, matchIndex, bedIndex)) return null;
  return { label: '✦ lit +1', value: 1 };
}

// Glow cards drink the light: +1 permanent growth each time their
// bed is lit with them standing in it (planted into the light, or
// still rooted there when the drift comes back around).
export function isGlow(card) {
  return card.keyword === 'glow';
}

// One-line forecast for the banner: tonight, then tomorrow.
export function fireflyBanner(round, matchIndex = 0) {
  const tonight = BEDS[litBedForRound(round, matchIndex)];
  const tomorrow = BEDS[litBedTomorrow(round, matchIndex)];
  return `✦ Fireflies tonight: ${tonight.name} +1 — tomorrow the ${tomorrow.name}.`;
}

// Short forecast for logs and the rail panel.
export function forecastText(round, matchIndex = 0) {
  const tonight = BEDS[litBedForRound(round, matchIndex)];
  const tomorrow = BEDS[litBedTomorrow(round, matchIndex)];
  return `✦ Fireflies light the ${tonight.name} tonight (+1); tomorrow, the ${tomorrow.name}.`;
}
