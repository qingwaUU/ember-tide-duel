// shots.js — ?seed=N parsing and ?shot=table|title|win|loss staging.
// Staging drives the game's own state objects (real hands, beds, lives,
// banner, log) so screenshots show exactly what a player would see.
// The cover shot is the table: a mid-match position against keeper 3
// with every bed planted, both hands face-up and a Canopy combo live.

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

function setHand(keeper, ids) {
  keeper.hand = ids.map((id) => makeCard(id));
}
function setBeds(keeper, ids) {
  keeper.beds = ids.map((id) => (id ? makeCard(id) : null));
}

// Mid-match vs Sister Slow, round 4 = FIRST FROST: your Canopy is live
// but the frost shaves −1 off Fern Fox and Stone Scarab while Spore
// Frog (Fungus) stands frost-proof; she threatens the Mist Bed, her
// intent line is live, and your hand leads with two frost-proof
// answers (Snowdrop, Elder Fern — both Rooted) plus Frost Cap.
function stageTable(state) {
  state.matchIndex = 2;
  state.deckList.push('elderfern', 'shears');
  state.playerLife = 17;
  startMatch(state);
  state.round = 4;
  state.player.life = 17;
  state.rival.life = 13;
  state.player.sap = 4;
  state.player.maxSap = 6;
  state.rival.sap = 6;
  state.rival.maxSap = 6;
  setBeds(state.player, ['fernfox', 'sporefrog', 'stonescarab']);
  // Her Mist Bed stands empty and Mist Mother is in her face-up hand,
  // so the telegraphed intent shows a real counter-decision.
  setBeds(state.rival, ['canopyowl', null, 'brassbeetle']);
  setHand(state.player, ['snowdrop', 'elderfern', 'amberracer', 'rainjar', 'frostcap']);
  setHand(state.rival, ['mistmother', 'amberracer', 'gloomcap', 'sunlens', 'shellknight']);
  state.player.deck = state.player.deck.slice(0, 9);
  state.rival.deck = state.rival.deck.slice(0, 8);
  state.selectedUid = state.player.hand[0].uid;
  state.log = [];
  logLine(state, 'Spore Frog is Fungus ◆ — frost-proof in the Mist Bed.');
  logLine(state, 'Canopy +1 live, but frost shaves Fern Fox and Stone Scarab.');
  logLine(state, '❄️ First Frost! Beds −1 unless Rooted or Fungus.');
  setBanner(state, '❄️ Round 4 — FIRST FROST: beds −1 unless Rooted/Fungus. She plants Mist Mother next: counter it!', 'frost');
}

// Victory + draft: the win screen that also proves the drafting loop.
function stageWin(state) {
  state.matchIndex = 1;
  state.deckList.push('elderfern');
  state.playerLife = 15;
  startMatch(state);
  state.rival.life = 0;
  state.player.life = 15;
  state.stats.roundsPlayed = 11;
  state.stats.damageDealt = 34;
  state.stats.matchesWon = 1; // keeper 1 already beaten; this win makes 2
  winMatch(state);
  state.draft = ['beetlequeen', 'snowdrop', 'hibernatingsnail'].map((id) => makeCard(id));
}

function stageLoss(state) {
  state.matchIndex = 2;
  state.deckList.push('elderfern', 'shears');
  state.stats.matchesWon = 2;
  state.stats.cardsDrafted = 2;
  state.stats.roundsPlayed = 17;
  state.stats.damageDealt = 51;
  startMatch(state);
  state.player.life = 0;
  state.rival.life = 6;
  state.screen = 'loss';
  state.phase = 'over';
}

export function stageShot(state, shot) {
  state.shot = shot;
  if (shot === 'table') stageTable(state);
  else if (shot === 'win') stageWin(state);
  else if (shot === 'loss') stageLoss(state);
  else state.screen = 'title';
  document.body.classList.add('shot-mode');
}
