// main.js — boot and wiring: state + render + input + the turn sequence
// (you plant → the rival plants visibly, move by move → clash → next
// round; win a match → draft → next keeper; beat all five → champion).

import {
  createRun, startMatch, beginRound, playCreature, castTool, compostCard,
  resolveClash, matchWinner, winMatch, loseRun, applyDraftPick,
  applyDraftHeal, setBanner, logLine,
} from './state.js';
import { planRivalTurn } from './ai.js';
import { seasonForRound } from './seasons.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { parseQuery, stageShot } from './shots.js';
import {
  playSelect, playPlant, playTool, playClash, playHurt, playVictory, playDefeat, playDraft,
  playFrost,
} from './audio.js';

const root = document.getElementById('app');
const { seed, shot } = parseQuery(window.location.search);
let state = createRun(seed);
let runCount = 0;
let busy = false; // true while the rival/clash sequence is animating

function draw() {
  render(state, root);
}

function complain(message) {
  setBanner(state, message, 'warn');
  playHurt(state.muted);
  draw();
}

function startRun() {
  if (busy) return;
  runCount += 1;
  const muted = state.muted;
  state = createRun(seed + (runCount - 1) * 101);
  state.muted = muted;
  startMatch(state);
  playPlant(state.muted);
  draw();
}

function handCard(uid) {
  if (state.screen !== 'match' || state.phase !== 'player' || busy) return;
  const card = state.player.hand.find((c) => c.uid === uid);
  if (!card) return;
  if (state.compostArmed) {
    const error = compostCard(state, uid);
    if (error) return complain(error);
    playTool(state.muted);
    setBanner(state, `Composted ${card.name}: +1 Sap. Now plant something big.`, 'turn');
    return draw();
  }
  if (card.kind === 'tool' && card.tool !== 'prune') {
    const error = castTool(state, 'player', uid);
    if (error) return complain(error);
    playTool(state.muted);
    return draw();
  }
  // Creatures and Pruning Shears select first, then take a bed target.
  state.selectedUid = state.selectedUid === uid ? null : uid;
  playSelect(state.muted);
  if (state.selectedUid) {
    setBanner(state, card.kind === 'tool'
      ? `${card.name}: now click a rival card in a bed to prune it.`
      : `${card.name} (${card.power}) selected — click a bed to plant it.`, 'turn');
  }
  draw();
}

function selectedCard() {
  return state.player.hand.find((c) => c.uid === state.selectedUid) || null;
}

function bed(bedIndex) {
  if (state.screen !== 'match' || state.phase !== 'player' || busy) return;
  const card = selectedCard();
  if (!card) return complain('Pick a card from your hand first, then a bed.');
  if (card.kind === 'tool') return complain('Pruning Shears target a rival bed — click one of hers.');
  const error = playCreature(state, 'player', card.uid, bedIndex);
  if (error) return complain(error);
  playPlant(state.muted);
  draw();
}

function rivalBed(bedIndex) {
  if (state.screen !== 'match' || state.phase !== 'player' || busy) return;
  const card = selectedCard();
  if (!card || card.kind !== 'tool' || card.tool !== 'prune') return;
  const error = castTool(state, 'player', card.uid, bedIndex);
  if (error) return complain(error);
  playTool(state.muted);
  draw();
}

function compost() {
  if (state.screen !== 'match' || state.phase !== 'player' || busy) return;
  if (state.compostUsed) return complain('Already composted this round.');
  state.compostArmed = !state.compostArmed;
  state.selectedUid = null;
  setBanner(state, state.compostArmed
    ? 'Compost: click a hand card to discard it for +1 Sap.'
    : 'Compost cancelled.', 'turn');
  playSelect(state.muted);
  draw();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// End turn: the rival executes its telegraphed plan one visible move at
// a time, then every bed clashes, then the next round begins — or the
// match (and maybe the run) ends.
async function endTurn() {
  if (state.screen !== 'match' || state.phase !== 'player' || busy) return;
  busy = true;
  state.selectedUid = null;
  state.compostArmed = false;
  state.phase = 'rival';
  setBanner(state, `${state.rival.name} is planting…`, 'rival');
  draw();
  await sleep(550);

  for (const move of planRivalTurn(state)) {
    const error = move.type === 'tool'
      ? castTool(state, 'rival', move.uid)
      : playCreature(state, 'rival', move.uid, move.bed);
    if (!error) {
      if (move.type === 'tool') playTool(state.muted);
      else playPlant(state.muted);
      draw();
      await sleep(650);
    }
  }

  state.phase = 'clash';
  const result = resolveClash(state);
  playClash(state.muted);
  if (result.playerDamage > 0) playHurt(state.muted);
  setBanner(state,
    `Clash! You deal ${result.rivalDamage}, take ${result.playerDamage}. `
    + `Life: you ♥ ${Math.max(0, state.player.life)} · ${state.rival.name} ♥ ${Math.max(0, state.rival.life)}.`,
    result.rivalDamage >= result.playerDamage ? 'good' : 'warn');
  draw();
  await sleep(1500);

  const winner = matchWinner(state);
  busy = false;
  if (winner === 'player') {
    playVictory(state.muted);
    winMatch(state); // -> draft screen, or champion after keeper 5
    draw();
    return;
  }
  if (winner === 'rival') {
    playDefeat(state.muted);
    loseRun(state);
    draw();
    return;
  }
  state.round += 1;
  state.phase = 'player';
  beginRound(state);
  const season = seasonForRound(state.round);
  setBanner(state, season.id === 'frost'
    ? `❄️ Round ${state.round} — FIRST FROST! Beds −1 unless Rooted or Fungus. Your move!`
    : `Round ${state.round} — ${season.icon} ${season.name}: ${season.short}. Your move! Sap ${state.player.maxSap}.`,
  season.id === 'frost' ? 'frost' : 'turn');
  if (season.id === 'frost') playFrost(state.muted);
  draw();
}

function draftPick(cardId) {
  if (state.screen !== 'draft' || busy) return;
  playDraft(state.muted);
  applyDraftPick(state, cardId);
  draw();
}

function draftHeal() {
  if (state.screen !== 'draft' || busy) return;
  playTool(state.muted);
  applyDraftHeal(state);
  draw();
}

const actions = {
  start: startRun,
  handCard,
  bed,
  rivalBed,
  compost,
  endTurn,
  draftPick,
  draftHeal,
  mute() {
    state.muted = !state.muted;
    draw();
  },
  deselect() {
    state.selectedUid = null;
    state.compostArmed = false;
    draw();
  },
};

bindInput(root, () => state, actions);

// Fit the 1280x800 stage into any desktop window without scrolling.
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  root.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

if (shot) stageShot(state, shot);
draw();
