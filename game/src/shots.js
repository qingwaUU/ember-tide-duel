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

// Mid-match vs Sister Slow, round 4: you hold Fern/Beetle/Fungus for a
// Canopy +1, she threatens the Mist Bed, her intent line is live, and
// your hand shows a rare draft pick (Elder Fern) beside common cards.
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
  setHand(state.player, ['elderfern', 'amberracer', 'rainjar', 'buttoncap', 'shellknight']);
  setHand(state.rival, ['mistmother', 'amberracer', 'gloomcap', 'sunlens', 'shellknight']);
  state.player.deck = state.player.deck.slice(0, 9);
  state.rival.deck = state.rival.deck.slice(0, 8);
  state.selectedUid = state.player.hand[0].uid;
  state.log = [];
  logLine(state, 'You plant Stone Scarab (5) in the Stone Bed.');
  logLine(state, 'Sun Bed: Canopy Owl 7 beats Fern Fox 6 — 1 damage.');
  logLine(state, 'Round 4 begins. Your Canopy combo is live.');
  setBanner(state, 'Round 4 — Canopy +1 live! She will plant Mist Mother: counter it.', 'turn');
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
  state.draft = ['beetlequeen', 'shears', 'mistmother'].map((id) => makeCard(id));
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
