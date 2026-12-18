// main.js — boot and wiring: state + render + input + the turn sequence
// (player → Captain Brine plays visibly → clash → next round).

import {
  createGame, startDuel, beginRound, playCreature, castSpell,
  aiChoosePlay, aiApplyPlay, resolveClash, checkWin, setBanner, logLine,
} from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { parseParams, stagedGame } from './shots.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const root = document.getElementById('app');
const { seed, shot } = parseParams(window.location.search);
let state = stagedGame(seed, shot);
let busy = false; // true while Brine/clash animations run

function draw() {
  render(root, state, isMuted());
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function freshDuel() {
  // A new shuffle each rematch, still seeded so a ?seed= link replays.
  state = createGame(seed + state.round * 131 + state.player.discard.length);
  startDuel(state);
  busy = false;
  draw();
}

const handlers = {
  onStart() {
    if (state.screen === 'title') {
      startDuel(state);
      sfx.play();
      draw();
    } else if (state.screen === 'over') {
      freshDuel();
      sfx.play();
    }
  },

  onMute() {
    toggleMute();
    draw();
  },

  onHandCard(index) {
    if (busy || state.screen !== 'duel' || state.phase !== 'player') return;
    const card = state.player.hand[index];
    if (!card) return;
    if (card.kind === 'spell') {
      const err = castSpell(state, 'player', index);
      if (err) setBanner(state, err, 'warn');
      else sfx.spell();
      if (state.screen === 'over') sfx[state.winner === 'player' ? 'win' : 'lose']();
      draw();
      return;
    }
    state.selected = state.selected === index ? -1 : index;
    if (state.selected >= 0) {
      sfx.select();
      setBanner(state, `${card.name} selected — now click a lane (Q / W / E).`, 'turn');
    }
    draw();
  },

  onLane(lane) {
    if (busy || state.screen !== 'duel' || state.phase !== 'player') return;
    if (state.selected < 0) {
      setBanner(state, 'Pick a card from your hand first (click or keys 1–7).', 'warn');
      draw();
      return;
    }
    const err = playCreature(state, 'player', state.selected, lane);
    if (err) {
      setBanner(state, err, 'warn');
    } else {
      sfx.play();
      setBanner(state, 'Played! Play more, or End Turn (Enter) to let Brine answer.', 'turn');
    }
    draw();
  },

  async onEndTurn() {
    if (busy || state.screen !== 'duel' || state.phase !== 'player') return;
    busy = true;
    state.selected = -1;
    state.phase = 'ai';
    setBanner(state, 'Captain Brine studies his face-up hand…', 'ai');
    draw();
    await wait(650);

    // Brine plays one card at a time so you can follow his plan.
    for (let guard = 0; guard < 8; guard++) {
      const action = aiChoosePlay(state);
      if (!action || !aiApplyPlay(state, action)) break;
      sfx.play();
      draw();
      await wait(620);
      if (state.screen === 'over') break;
    }
    if (state.screen === 'over') {
      sfx[state.winner === 'player' ? 'win' : 'lose']();
      busy = false;
      draw();
      return;
    }

    state.phase = 'clash';
    const events = resolveClash(state);
    setBanner(
      state,
      events.length ? `CLASH! ${events[0].text}` : 'CLASH! Every lane is empty — no damage.',
      'clash',
    );
    sfx.clash();
    draw();
    await wait(1250);

    if (checkWin(state)) {
      sfx[state.winner === 'player' ? 'win' : 'lose']();
      busy = false;
      draw();
      return;
    }

    state.round += 1;
    beginRound(state);
    state.phase = 'player';
    setBanner(state, `Round ${state.round} — Sun drops refilled to ${state.player.maxEnergy}. Your move!`, 'turn');
    logLine(state, `— Round ${state.round} begins. You ${state.player.life} ♥ · Brine ${state.ai.life} ♥ —`);
    busy = false;
    draw();
  },
};

attachInput(root, handlers);
draw();
