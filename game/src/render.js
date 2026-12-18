// render.js — draws the whole table from state on every change.
// Bright cream paper, teal + orange + leaf-green, chunky rounded cards
// with big numerals so the duel reads at thumbnail size.

import { ELEMENTS, abilityText, byId, makeCard } from './cards.js';
import { LANE_NAMES, lanePower, elementCounts } from './state.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function elementChip(card) {
  const el = ELEMENTS[card.element];
  return `<span class="el-chip" style="background:${el.color}">${el.shape} ${el.name}</span>`;
}

// One card face. size: 'hand' (yours, big) | 'foe' (Brine's, smaller) |
// 'lane' (compact, in a lane slot) | 'fan' (title-screen sample).
export function cardHtml(card, size, opts = {}) {
  const el = ELEMENTS[card.element];
  const classes = ['card', `card-${size}`, `el-${card.element}`];
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.fresh) classes.push('fresh');
  if (card.kind === 'spell') classes.push('spell');
  const power = card.kind === 'spell'
    ? `<div class="card-power spell-tag">SPELL</div>`
    : `<div class="card-power" title="Power">${card.power}</div>`;
  const bonus = opts.bonusNote
    ? `<div class="card-bonus">${esc(opts.bonusNote)}</div>`
    : '';
  return `
  <div class="${classes.join(' ')}" ${opts.attrs || ''} style="--el:${el.color};--el-soft:${el.soft}">
    <div class="card-top">
      <span class="cost-badge" title="Cost in Sun drops">☀${card.cost}</span>
      ${elementChip(card)}
    </div>
    <div class="card-art"><span class="card-glyph">${card.glyph}</span><span class="card-shape">${el.shape}</span></div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-text">${esc(abilityText(card))}</div>
    ${bonus}
    ${power}
  </div>`;
}

function lifeBar(hero) {
  const pct = Math.max(0, Math.min(100, (hero.life / hero.maxLife) * 100));
  const tone = hero.life <= 6 ? ' low' : '';
  return `
    <div class="life-wrap">
      <div class="life-num${tone}">♥ ${Math.max(hero.life, 0)}</div>
      <div class="life-bar"><div class="life-fill${tone}" style="width:${pct}%"></div></div>
    </div>`;
}

function sunPips(hero) {
  let pips = '';
  for (let i = 0; i < hero.maxEnergy; i++) {
    pips += `<span class="pip${i < hero.energy ? ' on' : ''}">☀</span>`;
  }
  return `<span class="sun-pips" title="Sun-drop energy">${pips}<b>${hero.energy}/${hero.maxEnergy}</b></span>`;
}

function heroPlate(state, side) {
  const hero = side === 'player' ? state.player : state.ai;
  const avatar = side === 'player' ? '🧭' : '⚓';
  const title = side === 'player' ? 'YOU' : 'CAPTAIN BRINE';
  return `
  <div class="hero-plate ${side}">
    <div class="hero-avatar">${avatar}</div>
    <div class="hero-meta">
      <div class="hero-name">${title}</div>
      ${lifeBar(hero)}
    </div>
    <div class="hero-stats">
      ${sunPips(hero)}
      <span class="pile" title="Cards left in deck">Deck <b>${hero.deck.length}</b></span>
      <span class="pile" title="Cards in discard">Discard <b>${hero.discard.length}</b></span>
    </div>
  </div>`;
}

function laneSlot(state, side, lane) {
  const hero = side === 'player' ? state.player : state.ai;
  const card = hero.lanes[lane];
  const fx = state.clashFx.find((f) => f.lane === lane && (f.side === side || f.side === 'both'));
  const pop = fx ? `<div class="dmg-pop ${fx.side === 'both' ? 'tie' : ''}">${esc(fx.text)}</div>` : '';
  if (!card) {
    const clickable = side === 'player' && state.phase === 'player' && state.selected >= 0;
    return `<div class="slot empty ${side}${clickable ? ' target' : ''}" data-lane="${lane}" data-side="${side}">
      <span class="slot-hint">${side === 'player' ? (clickable ? 'Play here ▼' : 'Empty lane') : 'Empty lane'}</span>${pop}
    </div>`;
  }
  const info = lanePower(state, side, lane);
  const bonusParts = info.parts.slice(1).map((p) => p.label).join(' · ');
  const fresh = state.lastPlayed && state.lastPlayed.side === side
    && state.lastPlayed.lane === lane && state.lastPlayed.uid === card.uid;
  const shaking = state.phase === 'clash';
  return `<div class="slot filled ${side}${shaking ? ' clash-shake' : ''}" data-lane="${lane}" data-side="${side}">
    ${cardHtml(card, 'lane', { fresh, bonusNote: bonusParts ? `= ${info.total} (${bonusParts})` : '' })}
    ${pop}
  </div>`;
}

function laneColumn(state, lane) {
  const p = lanePower(state, 'player', lane);
  const a = lanePower(state, 'ai', lane);
  let vs = '<span class="vs-idle">VS</span>';
  if (p && a) {
    const verdict = p.total > a.total ? 'you win lane' : p.total < a.total ? 'Brine wins lane' : 'tie!';
    vs = `<span class="vs-score">${a.total} <small>vs</small> ${p.total}</span><span class="vs-verdict">${verdict}</span>`;
  } else if (p) {
    vs = `<span class="vs-score">${p.total} unopposed!</span>`;
  } else if (a) {
    vs = `<span class="vs-score">${a.total} unopposed!</span>`;
  }
  return `
  <div class="lane-col">
    ${laneSlot(state, 'ai', lane)}
    <div class="lane-mid"><div class="lane-name">${LANE_NAMES[lane]}</div><div class="vs">${vs}</div></div>
    ${laneSlot(state, 'player', lane)}
  </div>`;
}

function legendHtml() {
  return `
  <div class="legend">
    <div class="legend-title">Element triangle · advantage +2</div>
    <div class="legend-row">
      <span class="legend-el" style="--el:${ELEMENTS.ember.color}">▲ Ember</span><span class="legend-arrow">beats ▶</span>
      <span class="legend-el" style="--el:${ELEMENTS.grove.color}">◆ Grove</span><span class="legend-arrow">beats ▶</span>
      <span class="legend-el" style="--el:${ELEMENTS.tide.color}">▼ Tide</span><span class="legend-arrow">beats ▶</span>
      <span class="legend-el" style="--el:${ELEMENTS.ember.color}">▲</span>
    </div>
    <div class="legend-note">Harmony: 2+ lanes of one element → +1 power each.</div>
  </div>`;
}

function harmonyNote(state, side) {
  const counts = elementCounts(state, side);
  const hot = Object.entries(counts).filter(([, n]) => n >= 2);
  if (!hot.length) return '';
  return hot.map(([el]) => `${ELEMENTS[el].shape} Harmony +1`).join(' · ');
}

function duelHtml(state, muted) {
  const foeHand = state.ai.hand.map((card, i) => cardHtml(card, 'foe', {
    attrs: `data-foe-hand="${i}" title="Captain Brine's hand is face-up"`,
  })).join('');
  const myHand = state.player.hand.map((card, i) => cardHtml(card, 'hand', {
    selected: state.selected === i,
    unaffordable: card.cost > state.player.energy || state.phase !== 'player',
    attrs: `data-hand="${i}" title="Key ${i + 1}${card.kind === 'spell' ? ' — click to cast' : ' — click, then pick a lane (Q/W/E)'}"`,
  })).join('');
  const phaseText = state.phase === 'player' ? 'Your move'
    : state.phase === 'ai' ? 'Captain Brine plays…'
      : state.phase === 'clash' ? 'CLASH!' : '';
  const endDisabled = state.phase !== 'player' ? 'disabled' : '';
  return `
  <div class="table">
    <header class="top-row">
      ${heroPlate(state, 'ai')}
      <div class="foe-hand-wrap">
        <div class="hand-label">Captain Brine's hand (face-up)</div>
        <div class="foe-hand">${foeHand || '<span class="no-cards">no cards</span>'}</div>
      </div>
    </header>

    <main class="mid-row">
      <section class="board">
        <div class="banner ${state.bannerKind}">${esc(state.banner)}</div>
        <div class="lanes">${[0, 1, 2].map((l) => laneColumn(state, l)).join('')}</div>
      </section>
      <aside class="sidebar">
        <div class="round-box">
          <div class="round-num">Round ${state.round}</div>
          <div class="phase-text">${phaseText}</div>
          <div class="harmony-line">${harmonyNote(state, 'player') || 'No Harmony yet'}</div>
        </div>
        ${legendHtml()}
        <div class="log-box">
          <div class="log-title">Duel log</div>
          ${state.log.map((l) => `<div class="log-line">${esc(l)}</div>`).join('') || '<div class="log-line">—</div>'}
        </div>
        <div class="keys-hint">Keys: 1–7 pick card · Q/W/E lane · Enter end turn · M ${muted ? 'unmute' : 'mute'}</div>
      </aside>
    </main>

    <footer class="bottom-row">
      ${heroPlate(state, 'player')}
      <div class="my-hand-wrap">
        <div class="hand-label">Your hand — click a creature, then a lane · spells cast on click</div>
        <div class="my-hand">${myHand || '<span class="no-cards">no cards — end your turn</span>'}</div>
      </div>
      <button id="end-turn" class="end-turn" ${endDisabled}>End Turn ⏎</button>
    </footer>
  </div>`;
}

function titleHtml() {
  const fanIds = ['pyrewing', 'elderwood', 'tidetitan', 'sunmane', 'reef'];
  const fan = fanIds.map((id, i) => `<div class="fan-card" style="--rot:${(i - 2) * 7}deg;--lift:${Math.abs(i - 2) * 10}px">${cardHtml(makeCard(id), 'fan')}</div>`).join('');
  return `
  <div class="title-screen">
    <div class="title-kicker">A LANE CARD DUEL ON THE SUNNY SHORE</div>
    <h1 class="game-title"><span class="t-ember">Ember</span> <span class="t-tide">Tide</span> <span class="t-grove">Duel</span></h1>
    <p class="title-sub">Out-play <b>Captain Brine</b> across three lanes. First hero to 0 ♥ loses — you both start at 20.</p>
    <div class="fan">${fan}</div>
    ${legendHtml()}
    <div class="howto">
      <div><b>1 · Play</b> — spend ☀ Sun drops (refill + grow each round) to put creatures in Reef, Dune and Grove lanes. Spells heal, draw or blast at once.</div>
      <div><b>2 · Clash</b> — after Brine plays, lanes compare power. Element advantage <b>+2</b>, Harmony <b>+1</b>. The winner stays and deals the difference to the rival hero; unopposed creatures hit for full power.</div>
      <div><b>3 · Read him</b> — Brine's hand is face-up. Counter his element, guard your lanes, and watch his big cards coming.</div>
    </div>
    <button id="start-btn" class="start-btn">▶ Start Duel <small>(Space)</small></button>
    <div class="keys-hint">Mouse or keys: 1–7 pick card · Q/W/E choose lane · Enter end turn · M mute</div>
  </div>`;
}

function overHtml(state) {
  const won = state.winner === 'player';
  return `
  <div class="over-overlay">
    <div class="over-card ${won ? 'win' : 'lose'}">
      <div class="over-word">${won ? 'VICTORY!' : 'DEFEAT'}</div>
      <div class="over-sub">${won
        ? 'Captain Brine strikes his colours and sails home for tea.'
        : 'Captain Brine plants his flag on your shore… this time.'}</div>
      <div class="over-stats">
        <div><span>Your life</span><b>♥ ${Math.max(state.player.life, 0)}</b></div>
        <div><span>Brine's life</span><b>♥ ${Math.max(state.ai.life, 0)}</b></div>
        <div><span>Rounds played</span><b>${state.round}</b></div>
      </div>
      <button id="again-btn" class="start-btn">${won ? '▶ Play Again' : '▶ Try Again'} <small>(Space)</small></button>
    </div>
  </div>`;
}

export function render(root, state, muted) {
  if (state.screen === 'title') {
    root.innerHTML = titleHtml();
    return;
  }
  root.innerHTML = duelHtml(state, muted) + (state.screen === 'over' ? overHtml(state) : '');
}

// Sample card for docs/tests that want a face without a full game.
export function sampleCard(id) {
  return cardHtml(makeCard(id in byId ? id : 'pyrewing'), 'fan');
}
