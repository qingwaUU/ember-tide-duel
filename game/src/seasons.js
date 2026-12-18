// seasons.js — the Season Wheel, att3's new system.
// Every round the wheel turns one notch: Spring Rain → Summer Sun →
// Autumn Harvest → FIRST FROST, then back to spring. The forecast is
// always on the table (this season + next), so planting is a timing
// decision: hold Bloom for spring, compost in autumn, and get Rooted
// or Fungus (winter-hardy) cards into the beds before the frost round
// shaves −1 off everything else. Pure data + pure functions, no DOM.

export const SEASONS = [
  {
    id: 'spring', name: 'Spring Rain', icon: '🌧️', chip: 'Spring',
    bed: 1, // Mist Bed
    text: 'Mist Bed +1 to any card · Bloom heals 4',
    short: 'Mist +1 · Bloom ×2',
  },
  {
    id: 'summer', name: 'Summer Sun', icon: '☀️', chip: 'Summer',
    bed: 0, // Sun Bed
    text: 'Sun Bed +1 to any card',
    short: 'Sun Bed +1',
  },
  {
    id: 'autumn', name: 'Autumn Harvest', icon: '🍂', chip: 'Autumn',
    bed: 2, // Stone Bed
    text: 'Stone Bed +1 to any card · Compost gives +2 Sap',
    short: 'Stone +1 · Compost +2',
  },
  {
    id: 'frost', name: 'First Frost', icon: '❄️', chip: 'FROST',
    bed: -1, // every bed
    text: 'Every bed card −1 unless Rooted or Fungus ◆',
    short: 'Beds −1 · Rooted/Fungus immune',
  },
];

// Round 1 is spring; the frost lands every fourth round (4, 8, 12…),
// late enough that Sap (6 by then) can answer it, early enough that
// every match feels it at least once.
export function seasonForRound(round) {
  return SEASONS[(round - 1) % SEASONS.length];
}

export function nextSeason(round) {
  return SEASONS[round % SEASONS.length];
}

export function isFrost(round) {
  return seasonForRound(round).id === 'frost';
}

// Winter-hardy cards ignore the frost: Rooted plants are already
// dormant-safe, and Fungus thrives in the cold.
export function frostImmune(card) {
  return card.keyword === 'rooted' || card.suit === 'fungus';
}

// The season's power modifier for one card in one bed, as a labelled
// part for the printed breakdown — or null when the season does not
// touch this card. bedPower() in state.js folds this into the total,
// so the AI, the clash and the card face all read the same number.
export function seasonPart(round, bedIndex, card) {
  const season = seasonForRound(round);
  if (season.id === 'frost') {
    return frostImmune(card)
      ? { label: 'frost-proof', value: 0 }
      : { label: 'frost −1', value: -1 };
  }
  if (season.bed === bedIndex) {
    return { label: `${season.chip} +1`, value: 1 };
  }
  return null;
}

// Bloom heals double in the spring rain.
export function bloomHeal(round) {
  return seasonForRound(round).id === 'spring' ? 4 : 2;
}

// Autumn compost is rich: discarding yields 2 Sap instead of 1.
export function compostYield(round) {
  return seasonForRound(round).id === 'autumn' ? 2 : 1;
}

// How many rounds until the frost round (0 = it is frost now), so the
// rail can count down: "❄️ First Frost in 2 rounds — root something."
export function roundsUntilFrost(round) {
  return (4 - (round % 4)) % 4;
}

// One-line forecast for banners and the rail panel.
export function forecastText(round) {
  const now = seasonForRound(round);
  const next = nextSeason(round);
  return `${now.icon} ${now.name}: ${now.text}. Next: ${next.icon} ${next.name}.`;
}
