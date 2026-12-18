// shots.js — deterministic screenshot staging behind ?shot=….
// Nothing here fakes a picture: each stager assembles a real
// position from the game's own state — hands, beds, life, Sap,
// banner — and lets the normal renderer draw it, so a screenshot
// can never promise a screen the game itself cannot reach.
// ?seed=N replays a run; the cover is the firefly-lit table
// against the third keeper, Sister Slow.

import { makeCard } from './cards.js';
import { startMatch, setBanner, winMatch } from './state.js';

export function parseQuery(search) {
  const params = new URLSearchParams(search);
  const seed = Number(params.get('seed'));
  return {
    seed: Number.isFinite(seed) && seed > 0 ? seed : 7,
    shot: params.get('shot'),
  };
}

const handOf = (ids) => ids.map((id) => makeCard(id));
const bedsOf = (ids) => ids.map((id) => (id ? makeCard(id) : null));

// Cover position: round 3 against Sister Slow, with the fireflies
// lighting the Mist Bed tonight and drifting to Stone tomorrow.
// Your Canopy is live, Glowcap stands in the light already grown
// +1 forever, her Mist Bed sits empty with Mist Mother telegraphed
// from her face-up hand, and your hand leads with Glow answers —
// Lantern Snail selected, Moon Moth and Firefly Jar behind it.
function stageTable(state) {
  state.matchIndex = 2;
  state.deckList.push('lanternsnail', 'moonmoth');
  state.playerLife = 17;
  startMatch(state);
  state.round = 3;
  state.log = [];
  Object.assign(state.player, { life: 17, sap: 4, maxSap: 5 });
  Object.assign(state.rival, { life: 13, sap: 5, maxSap: 5 });
  state.player.beds = bedsOf(['fernfox', 'glowcap', 'stonescarab']);
  state.player.beds[1].growth = 1; // caught the light on an earlier drift
  state.rival.beds = bedsOf(['canopyowl', null, 'brassbeetle']);
  state.player.hand = handOf(
    ['lanternsnail', 'moonmoth', 'amberracer', 'rainjar', 'fireflyjar']);
  state.rival.hand = handOf(
    ['mistmother', 'amberracer', 'gloomcap', 'sunlens', 'shellknight']);
  state.player.deck = state.player.deck.slice(0, 9);
  state.rival.deck = state.rival.deck.slice(0, 8);
  state.selectedUid = state.player.hand[0].uid;
  setBanner(state,
    '✦ Fireflies tonight: Mist Bed +1 — tomorrow the Stone Bed. '
    + 'She plants Mist Mother next: counter it!',
    'firefly');
}

// Victory screen: the win banner plus the draft it earns, with two
// Glow rares on offer so this edition's draft answers are visible.
function stageWin(state) {
  state.matchIndex = 1;
  state.deckList.push('elderfern');
  state.playerLife = 15;
  startMatch(state);
  state.rival.life = 0;
  state.player.life = 15;
  Object.assign(state.stats, {
    roundsPlayed: 11, damageDealt: 34, matchesWon: 1,
  });
  winMatch(state); // keeper one already beaten; this win makes two
  state.draft = handOf(['beetlequeen', 'lanternsnail', 'moonmoth']);
}

// Defeat screen, with a believable run summary behind it.
function stageLoss(state) {
  state.matchIndex = 2;
  state.deckList.push('lanternsnail', 'moonmoth');
  Object.assign(state.stats, {
    matchesWon: 2, cardsDrafted: 2, roundsPlayed: 17, damageDealt: 51,
  });
  startMatch(state);
  state.player.life = 0;
  state.rival.life = 6;
  state.screen = 'loss';
  state.phase = 'over';
}

// The title screen needs no stager: a fresh run already sits there.
const STAGERS = { table: stageTable, win: stageWin, loss: stageLoss };

export function stageShot(state, shot) {
  state.shot = shot;
  const stager = STAGERS[shot];
  if (stager) stager(state);
  else state.screen = 'title';
  // Freeze confetti and slide-ins so stills stay crisp and honest.
  document.body.classList.add('shot-mode');
}
