// rivals.js — the five keepers of the Terrarium League, in ladder order.
// Every keeper brings a themed deck and one printed house rule the
// player can read on the table and plan around. Life climbs 14 → 22
// while your own life and deck carry over, so the run is an economy:
// draft well, heal rarely, and arrive at the Dome with answers —
// since att3, answers to the First Frost above all. Early keepers
// run one Sap behind so the opening matches teach instead of punish.

export const RIVALS = [
  {
    id: 'pippa',
    name: 'Pippa Sprout',
    title: 'the Sprout-Keeper',
    glyph: '🌱',
    life: 14,
    sapBonus: -1,
    ruleId: 'none',
    ruleText: 'House rule: none — Pippa just loves sprouts. A gentle first bed.',
    // Ferns and snails, cheap and cheerful; teaches beds and Bloom.
    deck: [
      'sproutling', 'sproutling', 'fernfox', 'fernfox', 'canopyowl',
      'dewsnail', 'buttoncap', 'pebblebug', 'amberracer', 'sporefrog',
      'fernfox', 'sproutling', 'rainjar', 'sunlens', 'canopyowl',
      'dewsnail', 'buttoncap', 'brassbeetle',
    ],
  },
  {
    id: 'bram',
    name: 'Baron Bram',
    title: 'the Beetle-Baron',
    glyph: '🪲',
    life: 16,
    sapBonus: -1,
    ruleId: 'stoneGuard',
    ruleText: 'House rule: all of Baron Bram’s Beetles ● have Guard.',
    // A beetle wall for the Stone Bed; Guard blunts every lost clash,
    // and his Holly Beetle (att3) is the wall's winter coat.
    deck: [
      'pebblebug', 'pebblebug', 'brassbeetle', 'brassbeetle', 'stonescarab',
      'stonescarab', 'beetlequeen', 'fernfox', 'shellknight', 'gloomcap',
      'pebblebug', 'brassbeetle', 'stonescarab', 'rainjar', 'sunlens',
      'canopyowl', 'amberracer', 'hollybeetle',
    ],
  },
  {
    id: 'slow',
    name: 'Sister Slow',
    title: 'the Snail Abbess',
    glyph: '🐌',
    life: 18,
    sapBonus: 0,
    ruleId: 'mistSnail',
    ruleText: 'House rule: Sister Slow’s Snails have +1 extra power in the Mist Bed.',
    // Snails stack the Mist Bed; her Hibernating Snail is Rooted, so
    // it shrugs off the First Frost — contest the other two beds.
    deck: [
      'dewsnail', 'dewsnail', 'amberracer', 'amberracer', 'shellknight',
      'shellknight', 'mistmother', 'sporefrog', 'buttoncap', 'fernfox',
      'dewsnail', 'amberracer', 'hibernatingsnail', 'rainjar', 'sunlens',
      'gloomcap', 'canopyowl', 'shellknight',
    ],
  },
  {
    id: 'twins',
    name: 'The Fungus Twins',
    title: 'keepers of the dark shelf',
    glyph: '🍄',
    life: 19,
    sapBonus: 0,
    ruleId: 'twinSpore',
    ruleText: 'House rule: the Twins’ Spore cards draw 2 cards, not 1.',
    // Fungus is frost-proof, so the Twins love every fourth round;
    // Venom plus double Spore makes each trade cost you twice.
    deck: [
      'buttoncap', 'buttoncap', 'sporefrog', 'sporefrog', 'gloomcap',
      'gloomcap', 'twinwitch', 'twinwitch', 'canopyowl', 'amberracer',
      'buttoncap', 'sporefrog', 'frostcap', 'rainjar', 'sunlens',
      'fernfox', 'stonescarab', 'twinwitch',
    ],
  },
  {
    id: 'dome',
    name: 'Keeper of the Glass Dome',
    title: 'champion of the League',
    glyph: '🔮',
    life: 22,
    sapBonus: 1,
    ruleId: 'domeSap',
    ruleText: 'House rule: the Dome Keeper has +1 Sap every round.',
    // Best of everything, winter-hardy rares included: Snowdrop and
    // Frost Cap mean the frost round is the champion's to lose.
    deck: [
      'elderfern', 'beetlequeen', 'mistmother', 'twinwitch', 'glasshart',
      'ironstag', 'slowcomet', 'myceliumking', 'canopyowl', 'stonescarab',
      'shellknight', 'gloomcap', 'snowdrop', 'brassbeetle', 'amberracer',
      'frostcap', 'rainjar', 'sunlens', 'elderfern', 'beetlequeen',
    ],
  },
];

// Total keeper life across the ladder, for the title screen's
// "outgrow them all" arithmetic and balance checks in tests.
export function ladderLifeTotal() {
  return RIVALS.reduce((sum, rival) => sum + rival.life, 0);
}

export function rivalAt(matchIndex) {
  const index = Math.max(0, Math.min(RIVALS.length - 1, matchIndex));
  return RIVALS[index];
}

// Ladder pips for the topbar, title and end screens: keepers before
// matchIndex are beaten, matchIndex is current (except on the title
// screen, where the run has not started), the rest are ahead. On the
// champion screen all five read beaten.
export function ladderStatus(matchIndex, screen) {
  return RIVALS.map((rival, i) => {
    let status = 'ahead';
    if (screen === 'champion' || i < matchIndex) status = 'beaten';
    else if (screen !== 'title' && i === matchIndex) status = 'current';
    return { ...rival, status };
  });
}
