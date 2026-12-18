// rivals.js — the five keepers of the Terrarium League ladder.
// Each keeper has a themed deck, rising life, and one printed house rule
// the player can read on the table and plan around. Beating all five
// in one run — with your life and your drafted deck carrying over —
// makes you Keeper of the Glass Dome.

export const RIVALS = [
  {
    id: 'pippa', name: 'Pippa Sprout', title: 'the Sprout-Keeper', glyph: '🌱',
    life: 14, sapBonus: -1, ruleId: 'none', // one Sap behind: a gentle opener
    ruleText: 'House rule: none. A gentle first glasshouse.',
    deck: [
      'sproutling', 'sproutling', 'fernfox', 'fernfox', 'canopyowl',
      'dewsnail', 'buttoncap', 'pebblebug', 'amberracer', 'sporefrog',
      'fernfox', 'sproutling', 'rainjar', 'sunlens', 'canopyowl',
      'dewsnail', 'buttoncap', 'brassbeetle',
    ],
  },
  {
    id: 'bram', name: 'Baron Bram', title: 'the Beetle-Baron', glyph: '🪲',
    life: 16, sapBonus: -1, ruleId: 'stoneGuard', // Guard wall, slower Sap
    ruleText: 'House rule: Bram’s Beetles all have Guard.',
    deck: [
      'pebblebug', 'pebblebug', 'brassbeetle', 'brassbeetle', 'stonescarab',
      'stonescarab', 'beetlequeen', 'fernfox', 'shellknight', 'gloomcap',
      'pebblebug', 'brassbeetle', 'stonescarab', 'rainjar', 'sunlens',
      'canopyowl', 'amberracer', 'beetlequeen',
    ],
  },
  {
    id: 'slow', name: 'Sister Slow', title: 'the Snail Abbess', glyph: '🐌',
    life: 18, sapBonus: 0, ruleId: 'mistSnail', // even Sap from here up
    ruleText: 'House rule: Sister Slow’s Snails have +1 extra power in the Mist Bed.',
    deck: [
      'dewsnail', 'dewsnail', 'amberracer', 'amberracer', 'shellknight',
      'shellknight', 'mistmother', 'sporefrog', 'buttoncap', 'fernfox',
      'dewsnail', 'amberracer', 'mistmother', 'rainjar', 'sunlens',
      'gloomcap', 'canopyowl', 'shellknight',
    ],
  },
  {
    id: 'twins', name: 'The Fungus Twins', title: 'keepers of the dark shelf', glyph: '🍄',
    life: 19, sapBonus: 0, ruleId: 'twinSpore', // card advantage is the threat
    ruleText: 'House rule: the Twins’ Spore cards draw 2 cards, not 1.',
    deck: [
      'buttoncap', 'buttoncap', 'sporefrog', 'sporefrog', 'gloomcap',
      'gloomcap', 'twinwitch', 'twinwitch', 'canopyowl', 'amberracer',
      'buttoncap', 'sporefrog', 'gloomcap', 'rainjar', 'sunlens',
      'fernfox', 'stonescarab', 'twinwitch',
    ],
  },
  {
    id: 'dome', name: 'Keeper of the Glass Dome', title: 'champion of the League', glyph: '🔮',
    life: 22, sapBonus: 1, ruleId: 'domeSap', // the champion's edge
    ruleText: 'House rule: the Dome Keeper has +1 Sap every round.',
    deck: [
      'elderfern', 'beetlequeen', 'mistmother', 'twinwitch', 'glasshart',
      'ironstag', 'slowcomet', 'myceliumking', 'canopyowl', 'stonescarab',
      'shellknight', 'gloomcap', 'fernfox', 'brassbeetle', 'amberracer',
      'sporefrog', 'rainjar', 'sunlens', 'elderfern', 'beetlequeen',
    ],
  },
];

export function rivalAt(matchIndex) {
  return RIVALS[Math.min(matchIndex, RIVALS.length - 1)];
}

// Ladder pips for the title screen and the table rail: one entry per
// keeper, marked beaten / current / ahead for the run in progress.
export function ladderStatus(matchIndex, screen) {
  return RIVALS.map((rival, i) => ({
    ...rival,
    status: screen === 'champion' || i < matchIndex ? 'beaten'
      : i === matchIndex ? 'current' : 'ahead',
  }));
}
