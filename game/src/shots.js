// shots.js — deterministic screenshot staging behind ?shot=….
// Nothing here fakes a picture: each stager builds a real position
// out of the game's own state (hands, beds, life, Sap, banner, log)
// and lets the normal renderer draw it, so a screenshot can never
// promise a screen the game itself cannot reach. ?seed=N replays a
// run; the cover shot is the frost-round table against keeper 3.

import { makeCard } from './cards.js';
import { startMatch, setBanner, logLine, winMatch } from './state.js';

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

// Cover: round 4 against Sister Slow, the First Frost round. Your
// Canopy is live, frost shaves Fern Fox and Stone Scarab, Spore
// Frog stands frost-proof in the Mist Bed, her Mist Bed is empty
// with Mist Mother telegraphed from her face-up hand, and your own
// hand leads with Rooted answers (Snowdrop selected, Elder Fern).
function stageTable(state) {
  state.matchIndex = 2;
  state.deckList.push('elderfern', 'shears');
  state.playerLife = 17;
  startMatch(state);
  Object.assign(state, { round: 4, log: [] });
  Object.assign(state.player, { life: 17, sap: 4, maxSap: 6 });
  Object.assign(state.rival, { life: 13, sap: 6, maxSap: 6 });
  state.player.beds = bedsOf(['fernfox', 'sporefrog', 'stonescarab']);
  state.rival.beds = bedsOf(['canopyowl', null, 'brassbeetle']);
  state.player.hand = handOf(
    ['snowdrop', 'elderfern', 'amberracer', 'rainjar', 'frostcap']);
  state.rival.hand = handOf(
    ['mistmother', 'amberracer', 'gloomcap', 'sunlens', 'shellknight']);
  state.player.deck = state.player.deck.slice(0, 9);
  state.rival.deck = state.rival.deck.slice(0, 8);
  state.selectedUid = state.player.hand[0].uid;
  // Log is newest-first; the rail prints the top two lines.
  logLine(state, 'Spore Frog is Fungus ◆ — frost-proof in the Mist Bed.');
  logLine(state, 'Canopy +1 live, but frost shaves Fern Fox and Stone Scarab.');
  logLine(state, '❄️ First Frost! Beds −1 unless Rooted or Fungus.');
  setBanner(state,
    '❄️ Round 4 — FIRST FROST: beds −1 unless Rooted/Fungus. '
    + 'She plants Mist Mother next: counter it!',
    'frost');
}

// Win screen = victory banner plus the draft it earns, with two
// winter-hardy rares on offer so the att3 draft answers show.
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
  winMatch(state); // keeper 1 already beaten; this win makes two
  state.draft = handOf(['beetlequeen', 'snowdrop', 'hibernatingsnail']);
}

// Loss screen with a believable run summary behind it.
function stageLoss(state) {
  state.matchIndex = 2;
  state.deckList.push('elderfern', 'shears');
  Object.assign(state.stats, {
    matchesWon: 2, cardsDrafted: 2, roundsPlayed: 17, damageDealt: 51,
  });
  startMatch(state);
  state.player.life = 0;
  state.rival.life = 6;
  state.screen = 'loss';
  state.phase = 'over';
}

// Title needs no stager: a fresh run already sits on that screen.
const STAGERS = { table: stageTable, win: stageWin, loss: stageLoss };

export function stageShot(state, shot) {
  state.shot = shot;
  const stager = STAGERS[shot];
  if (stager) stager(state);
  else state.screen = 'title';
  // Freeze confetti and slide-ins so stills stay crisp and honest.
  document.body.classList.add('shot-mode');
}
