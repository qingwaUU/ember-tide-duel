// render.js — draws every screen from state on each change.
// Cream cards on a deep-green glasshouse table at dusk, chunky
// numerals and suit colour+shape on every card, so the game reads
// at thumbnail size. The cover screenshot is a mid-match table:
// both hands face-up, the firefly-lit bed glowing warm, all three
// beds with printed math, both life totals, and the rival's intent.

import { SUITS, cardText, rarityLabel, makeCard } from './cards.js';
import { BEDS, bedPower, comboOf, DRAFT_HEAL } from './state.js';
import { ladderStatus, rivalAt } from './rivals.js';
import { rivalIntentText } from './ai.js';
import { litBedForRound, litBedTomorrow, isLit } from './fireflies.js';

function sapPips(keeper) {
  let pips = '';
  for (let i = 0; i < keeper.maxSap; i++) {
    pips += `<span class="pip${i < keeper.sap ? ' full' : ''}"></span>`;
  }
  return `<span class="pips">${pips}</span> <b>${keeper.sap}/${keeper.maxSap} Sap</b>`;
}

function lifeBar(keeper) {
  const pct = Math.max(0, Math.min(100, (keeper.life / keeper.maxLife) * 100));
  return `<div class="life-row"><span class="heart">♥ ${keeper.life}</span>`
    + `<span class="life-bar"><span style="width:${pct}%"></span></span></div>`;
}

// One card face. size: hand | bed | mini | draft. powerInfo (bed cards)
// prints the bonus breakdown under the name so every number is explained.
export function cardHTML(card, options = {}) {
  const suit = SUITS[card.suit];
  const size = options.size || 'hand';
  const classes = ['card', `size-${size}`];
  if (options.selected) classes.push('selected');
  if (options.unaffordable) classes.push('unaffordable');
  if (options.justPlayed) classes.push('just-played');
  if (options.clickable) classes.push('clickable');
  if (options.lit) classes.push('lit-card');
  if (card.keyword === 'glow') classes.push('glow-card');
  const action = options.action
    ? ` data-action="${options.action}" data-uid="${card.uid}"` : '';
  const breakdown = options.powerInfo && options.powerInfo.parts.length > 1
    ? `<div class="breakdown">= ${options.powerInfo.total} (${options.powerInfo.parts.slice(1).map((p) => p.label).join(', ')})</div>`
    : '';
  const powerBadge = card.kind === 'tool'
    ? '<div class="power tool-badge">TOOL</div>'
    : `<div class="power">${options.powerInfo ? options.powerInfo.total : card.power + card.growth}</div>`;
  return `<div class="${classes.join(' ')}" style="--suit:${suit.color};--deep:${suit.deep};--soft:${suit.soft}"${action}>
    <div class="card-top"><span class="cost">${card.cost}</span>
      <span class="suit-pill">${suit.shape} ${suit.name}</span>
      ${size === 'draft' ? `<span class="rarity">${rarityLabel(card)}</span>` : ''}</div>
    <div class="card-art"><span class="shape-bg">${suit.shape}</span><span class="glyph">${card.glyph}</span></div>
    <div class="card-name">${card.name}</div>
    ${size === 'bed' ? '' : `<div class="card-text">${cardText(card)}</div>`}
    ${breakdown}${powerBadge}</div>`;
}

function keeperCard(state, side) {
  const keeper = side === 'player' ? state.player : state.rival;
  const subtitle = side === 'player'
    ? `Deck ${state.deckList.length} · in pile ${keeper.deck.length}`
    : state.rivalDef.title;
  return `<div class="keeper-card ${side}">
    <div class="keeper-head"><span class="keeper-glyph">${keeper.glyph}</span>
      <div><div class="keeper-name">${keeper.name}</div>
      <div class="keeper-sub">${subtitle}</div></div></div>
    ${lifeBar(keeper)}
    <div class="keeper-sap">${sapPips(keeper)}</div></div>`;
}

// Drifting firefly dots over the lit bed column — pure decoration
// with fixed positions, so screenshots stay deterministic.
function fireflyDots() {
  const spots = [[12, 8], [78, 4], [46, 16], [24, 88], [84, 82], [58, 94], [6, 48], [92, 44]];
  return `<div class="fireflies">${spots.map(([x, y], i) =>
    `<span style="left:${x}%;top:${y}%;animation-delay:${(i % 4) * 0.35}s"></span>`).join('')}</div>`;
}

function bedSlot(state, side, bedIndex) {
  const keeper = side === 'player' ? state.player : state.rival;
  const card = keeper.beds[bedIndex];
  const lit = isLit(state.round, state.matchIndex, bedIndex);
  const fx = state.clashFx.find((f) => f.bed === bedIndex && f.side === side);
  const fxHTML = fx ? `<div class="damage-pop">${fx.text}</div>` : '';
  if (!card) {
    const hint = side === 'player' && state.phase === 'player' && state.selectedUid
      ? 'Plant here' : 'empty bed';
    return `<div class="bed-slot empty ${side}${lit ? ' lit-slot' : ''}" data-action="${side === 'player' ? 'bed' : 'rival-bed'}"
      data-bed="${bedIndex}"><span>${hint}</span>${fxHTML}</div>`;
  }
  const justPlayed = state.lastPlayed && state.lastPlayed.side === side
    && state.lastPlayed.bed === bedIndex;
  return `<div class="bed-slot filled ${side}${lit ? ' lit-slot' : ''}" data-action="${side === 'player' ? 'bed' : 'rival-bed'}"
    data-bed="${bedIndex}">${cardHTML(card, {
      size: 'bed', powerInfo: bedPower(state, side, bedIndex), justPlayed, lit,
    })}${fxHTML}</div>`;
}

function ladderPips(state) {
  return ladderStatus(state.matchIndex, state.screen).map((r) =>
    `<span class="ladder-pip ${r.status}" title="${r.name}">${r.glyph}</span>`).join('');
}

// The forecast panel in the rail: three bed chips with tonight's
// lit and tomorrow's outlined, then the two sentences that carry
// the whole system — the lit bed's +1, and Glow banking it forever.
function forecastPanel(state) {
  const litIndex = litBedForRound(state.round, state.matchIndex);
  const nextIndex = litBedTomorrow(state.round, state.matchIndex);
  const chips = BEDS.map((bed, i) => {
    const stateClass = i === litIndex ? ' lit-chip' : i === nextIndex ? ' next-chip' : '';
    const sparkle = i === litIndex ? ' ✦' : '';
    return `<span class="bed-chip${stateClass}">${bed.icon} ${bed.name.replace(' Bed', '')}${sparkle}</span>`;
  }).join('');
  return `<div class="rail-box firefly-box">
    <h3>✦ Fireflies · Round ${state.round}</h3>
    <div class="bed-chips">${chips}</div>
    <p class="firefly-now"><b>Tonight: ${BEDS[litIndex].name} +1</b> to every card there.</p>
    <p class="firefly-next">Tomorrow: ${BEDS[nextIndex].name}. Glow cards in the light gain <b>+1 forever</b>.</p></div>`;
}

// Combo status for both rows of beds, plus the two recipes.
function comboPanel(state) {
  const describe = (label, beds) => {
    const combo = comboOf(beds);
    return combo
      ? `<div class="combo-on">${label}: ${combo.name} +${combo.bonus} to every bed!</div>`
      : `<div class="combo-off">${label}: no combo yet</div>`;
  };
  return `<div class="rail-box combo-box"><h3>Combos</h3>
    ${describe('You', state.player.beds)}${describe(state.rival.name, state.rival.beds)}
    <p>Canopy 3 suits = all +1 · Colony 3 alike = all +2.</p></div>`;
}

function matchHTML(state) {
  const rivalHand = state.rival.hand.map((card) =>
    cardHTML(card, { size: 'mini', unaffordable: card.cost > state.rival.sap })).join('');
  const playerHand = state.player.hand.map((card) => cardHTML(card, {
    size: 'hand',
    action: 'hand-card',
    clickable: state.phase === 'player',
    selected: state.selectedUid === card.uid,
    unaffordable: card.cost > state.player.sap && !state.compostArmed,
  })).join('');
  const beds = BEDS.map((bed, i) => {
    const mine = bedPower(state, 'player', i);
    const theirs = bedPower(state, 'rival', i);
    const versus = mine || theirs
      ? `<b class="vs">${theirs ? theirs.total : '–'} vs ${mine ? mine.total : '–'}</b>` : '';
    const lit = isLit(state.round, state.matchIndex, i);
    const litTag = lit ? ' <b class="lit-tag">✦ LIT +1</b>' : '';
    return `<div class="bed-col${lit ? ' lit-col' : ''}">${lit ? fireflyDots() : ''}${bedSlot(state, 'rival', i)}
      <div class="bed-strip${lit ? ' lit-strip' : ''}">${bed.icon} ${bed.name} · ${bed.text}${litTag} ${versus}</div>
      ${bedSlot(state, 'player', i)}</div>`;
  }).join('');
  const turnLabel = state.phase === 'player' ? 'Your move'
    : state.phase === 'rival' ? `${state.rival.name} is planting…` : 'Clash!';
  return `<div class="screen match">
    <header class="topbar">
      <div class="logo">🌿 The Terrarium League: Firefly Season ✦</div>
      <div class="ladder">${ladderPips(state)}</div>
      <div class="topbar-right">Match ${state.matchIndex + 1} of 5 · Round ${state.round}
        <button class="small-btn" data-action="mute">${state.muted ? '🔇' : '🔊'}</button></div>
    </header>
    <div class="match-grid">
      <main class="table">
        <section class="zone rival-zone">${keeperCard(state, 'rival')}
          <div class="hand-wrap"><div class="zone-label">${state.rival.name}’s hand — face-up, read the plan</div>
          <div class="hand-row">${rivalHand || '<div class="no-cards">no cards</div>'}</div></div>
        </section>
        <div class="banner ${state.bannerKind}">${state.banner}</div>
        <section class="beds">${beds}</section>
        <section class="zone player-zone">${keeperCard(state, 'player')}
          <div class="hand-wrap"><div class="zone-label">Your hand — click a card, then a bed · tools cast on click</div>
          <div class="hand-row">${playerHand || '<div class="no-cards">no cards — end the turn</div>'}</div></div>
        </section>
      </main>
      <aside class="rail">
        <div class="rail-box intent-box"><h3>👁 Rival intent</h3>
          <p>${rivalIntentText(state)}</p>
          <p class="house-rule">${state.rivalDef.ruleText}</p></div>
        ${forecastPanel(state)}
        ${comboPanel(state)}
        <div class="rail-actions">
          <button class="compost-btn${state.compostArmed ? ' armed' : ''}" data-action="compost"
            ${state.phase !== 'player' || state.compostUsed ? 'disabled' : ''}>
            ♻️ Compost${state.compostUsed ? ' (used)' : ': discard → +1 Sap'}</button>
          <button class="end-turn-btn" data-action="end-turn"
            ${state.phase !== 'player' ? 'disabled' : ''}>${turnLabel} ⏎</button>
          <p class="keys-hint">Keys: 1–6 pick · Q/W/E plant Sun/Mist/Stone · Enter end · C compost · M mute</p>
        </div>
      </aside>
    </div></div>`;
}

function leafConfetti() {
  const leaves = ['✦', '🍃', '🌿', '✦', '🍀', '🌱', '✦', '🍃', '🌿', '✦', '🍀', '🌱'];
  return `<div class="confetti">${leaves.map((leaf, i) =>
    `<span style="left:${4 + i * 8}%;animation-delay:${(i % 5) * 0.22}s">${leaf}</span>`).join('')}</div>`;
}

function titleHTML(state) {
  const ladder = ladderStatus(0, 'title').map((r, i) =>
    `<div class="ladder-row"><span class="ladder-glyph">${r.glyph}</span>
      <div><b>${i + 1}. ${r.name}</b><span>${r.title} · ♥ ${r.life}</span></div></div>`).join('');
  const samples = ['lanternsnail', 'beetlequeen', 'moonmoth', 'glowcap']
    .map((id) => cardHTML(makeCard(id), { size: 'hand' })).join('');
  return `<div class="screen title-screen">
    <div class="title-left">
      <div class="title-kicker">A DRAFTING CARD GAME IN A GLASSHOUSE</div>
      <h1>The Terrarium<br>League</h1>
      <div class="title-subtitle">✦ FIREFLY SEASON ✦</div>
      <p class="hook">Draft a living deck, outgrow <b>five rival keepers</b> —
        and plant where the <b>fireflies</b> drift: the lit bed gets +1,
        and Glow cards there keep +1 forever.</p>
      <div class="depth-strip">
        <span><b>5</b> keepers</span><span><b>28</b> cards</span>
        <span><b>7</b> keywords</span><span><b>1-of-3</b> draft</span>
        <span><b>3</b> beds</span></div>
      <div class="how-to">
        <div><b>1 · Plant</b><span>Spend Sap to plant creatures in the Sun, Mist and
          Stone beds. Each bed favours a suit: Fern ▲, Beetle ●, Snail ■, Fungus ◆.</span></div>
        <div><b>2 · Chase the light</b><span>Every round fireflies light one forecast
          bed: <b>every card there +1</b>. Glow cards (Firefly Jar, Glowcap, Moon
          Moth, Lantern Snail) in the light gain <b>+1 forever</b> — plant ahead
          of tomorrow's drift. Canopy (3 suits) all +1; Colony (3 alike) all +2.</span></div>
        <div><b>3 · Read &amp; draft</b><span>The rival’s hand is face-up and its next
          move is telegraphed. Win, then draft 1 of 3 cards — or heal ${DRAFT_HEAL} instead.
          Your life and deck carry through all five matches.</span></div>
      </div>
      <button class="start-btn" data-action="start">🌱 Start the run (Space)</button>
      <p class="keys-hint">Mouse or keys: 1–6 pick · Q/W/E plant · Enter end turn · C compost · M mute</p>
    </div>
    <div class="title-right">
      <h2>The five keepers</h2>${ladder}
      <div class="sample-row">${samples}</div>
    </div></div>`;
}

function draftHTML(state) {
  const choices = state.draft.map((card) =>
    `<div class="draft-choice" data-action="draft-pick" data-uid="${card.uid}" data-id="${card.id}">
      ${cardHTML(card, { size: 'draft', clickable: true })}
      <div class="draft-cta">Draft ${card.name}</div></div>`).join('');
  return `<div class="screen draft-screen">${leafConfetti()}
    <div class="draft-kicker">MATCH ${state.matchIndex + 1} WON · ${state.stats.matchesWon} OF 5 KEEPERS BEATEN</div>
    <h1 class="victory">🏆 Victory over ${state.rivalDef.name}!</h1>
    <p class="hook">Your deck grows: draft <b>1 of these 3 cards</b> for the next
      keeper — or refuse them and heal. You are at ♥ ${state.playerLife}.</p>
    <div class="draft-row">${choices}
      <div class="draft-choice heal-choice" data-action="draft-heal">
        <div class="heal-card"><div class="heal-glyph">🫙</div>
          <div class="heal-name">Rest &amp; Water</div>
          <div class="heal-text">Refuse the draft.<br>Heal ${DRAFT_HEAL} life instead.</div>
          <div class="heal-amount">♥ +${DRAFT_HEAL}</div></div>
        <div class="draft-cta">Heal ${DRAFT_HEAL}</div></div>
    </div>
    <p class="keys-hint">Deck: ${state.deckList.length} cards · keys 1–3 draft, 4 heals</p>
    <div class="next-keeper">Next keeper: ${rivalAt(state.matchIndex + 1).glyph}
      ${rivalAt(state.matchIndex + 1).name}, ${rivalAt(state.matchIndex + 1).title}
      · ♥ ${rivalAt(state.matchIndex + 1).life} — ${rivalAt(state.matchIndex + 1).ruleText}</div>
  </div>`;
}

function endHTML(state, won) {
  const title = won ? '👑 Keeper of the Glass Dome!' : '🍂 The glass has fogged…';
  const sub = won
    ? 'All five keepers outgrown. Your living deck glows under the dome.'
    : `${state.rivalDef.name} outgrew you in match ${state.matchIndex + 1}. The fireflies keep your seeds for next time.`;
  return `<div class="screen end-screen ${won ? 'won' : 'lost'}">${won ? leafConfetti() : ''}
    <h1 class="${won ? 'victory' : 'defeat'}">${title}</h1>
    <p class="hook">${sub}</p>
    <div class="run-summary">
      <div><b>${state.stats.matchesWon} / 5</b><span>keepers beaten</span></div>
      <div><b>${state.deckList.length}</b><span>cards in your deck</span></div>
      <div><b>${state.stats.cardsDrafted}</b><span>cards drafted</span></div>
      <div><b>${state.stats.roundsPlayed}</b><span>rounds played</span></div>
      <div><b>${state.stats.damageDealt}</b><span>damage dealt</span></div>
    </div>
    <div class="ladder end-ladder">${ladderPips(state)}</div>
    <button class="start-btn" data-action="start">🌱 ${won ? 'Defend the dome' : 'Try again'} (Space)</button>
  </div>`;
}

export function render(state, root) {
  if (state.screen === 'title') root.innerHTML = titleHTML(state);
  else if (state.screen === 'match') root.innerHTML = matchHTML(state);
  else if (state.screen === 'draft') root.innerHTML = draftHTML(state);
  else if (state.screen === 'champion') root.innerHTML = endHTML(state, true);
  else root.innerHTML = endHTML(state, false);
}
