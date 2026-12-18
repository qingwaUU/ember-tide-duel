// rivals.js — the five keepers, in the order you must outgrow them.
// Each keeper fields a themed deck and one printed house rule, so
// the table always tells you what you are planning around. Keeper
// life climbs 14 → 22 while your life and deck carry over: the run
// is an economy of drafting well and healing rarely. The later
// keepers bring Glow cards of their own and plant them into the
// firefly light, exactly as you should. The first two keepers run
// one Sap behind, so the opening matches teach instead of punish.

function keeper(id, name, title, glyph, life, sapBonus, ruleId, ruleText, deck) {
  return {
    id, name, title, glyph, life, sapBonus, ruleId, ruleText,
    deck: deck.trim().split(/\s+/),
  };
}

export const RIVALS = [
  keeper('pippa', 'Pippa Sprout', 'the Sprout-Keeper', '🌱', 14, -1, 'none',
    'House rule: none — Pippa just loves sprouts. A gentle first bed.',
    // Ferns and snails, cheap and cheerful; teaches beds and Bloom.
    `sproutling sproutling fernfox fernfox canopyowl dewsnail
     buttoncap pebblebug amberracer sporefrog fernfox sproutling
     rainjar sunlens canopyowl dewsnail buttoncap brassbeetle`),
  keeper('bram', 'Baron Bram', 'the Beetle-Baron', '🪲', 16, -1, 'stoneGuard',
    'House rule: all of Baron Bram’s Beetles ● have Guard.',
    // A beetle wall for the Stone Bed; the Firefly Jar banks light
    // behind it while Guard blunts every clash he loses.
    `pebblebug pebblebug brassbeetle brassbeetle stonescarab
     stonescarab beetlequeen fernfox shellknight gloomcap pebblebug
     brassbeetle stonescarab rainjar sunlens canopyowl amberracer
     fireflyjar`),
  keeper('slow', 'Sister Slow', 'the Snail Abbess', '🐌', 18, 0, 'mistSnail',
    'House rule: Sister Slow’s Snails have +1 extra power in the Mist Bed.',
    // Snails stack the Mist Bed, and her Lantern Snail is Glow: a
    // lit Mist Bed grows it for good, so contest the other beds.
    `dewsnail dewsnail amberracer amberracer shellknight shellknight
     mistmother sporefrog buttoncap fernfox dewsnail amberracer
     lanternsnail rainjar sunlens gloomcap canopyowl shellknight`),
  keeper('twins', 'The Fungus Twins', 'keepers of the dark shelf', '🍄', 19, 0,
    'twinSpore',
    'House rule: the Twins’ Spore cards draw 2 cards, not 1.',
    // The dark shelf loves fungus; their Glowcap converts every lit
    // round into permanent power while Venom makes trades cost twice.
    `buttoncap buttoncap sporefrog sporefrog gloomcap gloomcap
     twinwitch twinwitch canopyowl amberracer buttoncap sporefrog
     glowcap rainjar sunlens fernfox stonescarab twinwitch`),
  keeper('dome', 'Keeper of the Glass Dome', 'champion of the League', '🔮',
    22, 1, 'domeSap',
    'House rule: the Dome Keeper has +1 Sap every round.',
    // The best of everything, Glow rares included: Moon Moth and
    // Glowcap make the lit bed the champion's to lose.
    `elderfern beetlequeen mistmother twinwitch glasshart ironstag
     slowcomet myceliumking canopyowl stonescarab shellknight
     gloomcap moonmoth brassbeetle amberracer glowcap rainjar
     sunlens elderfern beetlequeen`),
];

// Combined keeper life, for title-screen arithmetic and balance tests.
export function ladderLifeTotal() {
  return RIVALS.reduce((sum, rival) => sum + rival.life, 0);
}

export function rivalAt(matchIndex) {
  const clamped = Math.max(0, Math.min(RIVALS.length - 1, matchIndex));
  return RIVALS[clamped];
}

// Ladder pips for the topbar, title and end screens. Keepers before
// the current match read beaten, the current one reads current
// (except on the title screen, where no run has started), and the
// champion screen marks all five beaten.
export function ladderStatus(matchIndex, screen) {
  return RIVALS.map((rival, index) => {
    let status = 'ahead';
    if (screen === 'champion' || index < matchIndex) status = 'beaten';
    else if (screen !== 'title' && index === matchIndex) status = 'current';
    return { ...rival, status };
  });
}
