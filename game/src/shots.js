// shots.js — ?seed=N parsing and ?shot=title|duel|win|loss staging.
// Staging drives the game's own state objects (real hands, lanes, lives,
// banner, log) so screenshots show exactly what a player would see.

import { makeCard } from './cards.js';
import { createGame, startDuel, setBanner, logLine } from './state.js';

export function parseParams(search) {
  const params = new URLSearchParams(search || '');
  const seedRaw = Number(params.get('seed'));
  const seed = Number.isFinite(seedRaw) && params.has('seed') ? seedRaw : 7;
  const shot = params.get('shot');
  return { seed, shot: ['title', 'duel', 'win', 'loss'].includes(shot) ? shot : null };
}

function setHand(hero, ids) {
  hero.hand = ids.map((id) => makeCard(id));
}
function setLanes(hero, ids) {
  hero.lanes = ids.map((id) => (id ? makeCard(id) : null));
}

// A mid-duel moment: round 3, both heroes hurt, cards in every lane,
// hands full-ish, and the last clash result still on the banner.
function stageDuel(state) {
  startDuel(state);
  state.round = 3;
  state.phase = 'player';
  state.player.life = 14;
  state.ai.life = 11;
  state.player.maxEnergy = 5;
  state.player.energy = 3;
  state.ai.maxEnergy = 5;
  state.ai.energy = 1;
  setLanes(state.player, ['pyrewing', 'mossback', 'reef']);
  setLanes(state.ai, ['bramble', 'mistral', 'coalback']);
  setHand(state.player, ['sunmane', 'sprout', 'emberblast', 'puddle', 'tailwind', 'cinderkit']);
  setHand(state.ai, ['elderwood', 'sunberry', 'cinderkit', 'puddle', 'reef']);
  state.player.deck = state.player.deck.slice(0, 13);
  state.player.discard = [makeCard('sprout'), makeCard('mistral')];
  state.ai.deck = state.ai.deck.slice(0, 12);
  state.ai.discard = [makeCard('cinderkit'), makeCard('puddle'), makeCard('sunberry')];
  state.selected = 0;
  state.lastPlayed = { side: 'player', lane: 0, uid: state.player.lanes[0].uid };
  state.clashFx = [{ lane: 0, side: 'ai', text: '−4' }];
  setBanner(state, 'CLASH! Reef Lane: Pyrewing Roc 9 beats Bramble Stag 5 — 4 damage to Captain Brine!', 'clash');
  state.log = [];
  logLine(state, 'Dune Lane: Mistral Ray 5 beats Mossback Tortoise 3 — 1 damage to you (Shield −1).');
  logLine(state, 'Reef Lane: Pyrewing Roc 9 beats Bramble Stag 5 — 4 damage to Captain Brine!');
  logLine(state, 'Captain Brine plays Coalback Boar (4) in Grove Lane.');
  logLine(state, 'You play Pyrewing Roc (7) in Reef Lane.');
}

function stageOver(state, winner) {
  stageDuel(state);
  state.screen = 'over';
  state.phase = 'over';
  state.round = 6;
  state.selected = -1;
  state.winner = winner;
  if (winner === 'player') {
    state.player.life = 9;
    state.ai.life = 0;
    setBanner(state, 'Captain Brine strikes his colours!', 'win');
    logLine(state, 'Grove Lane: Reef Serpent 7 is unopposed — 7 damage to Captain Brine!');
  } else {
    state.player.life = 0;
    state.ai.life = 8;
    setBanner(state, 'Your banner falls to the tide…', 'lose');
    logLine(state, 'Dune Lane: Elderwood Giant 8 is unopposed — 8 damage to you!');
  }
}

// Build the state for a given shot (or a plain title screen when null).
export function stagedGame(seed, shot) {
  const state = createGame(seed);
  if (shot === 'duel') stageDuel(state);
  else if (shot === 'win') stageOver(state, 'player');
  else if (shot === 'loss') stageOver(state, 'ai');
  // 'title' (and no shot) leaves the fresh title screen.
  return state;
}
