// input.js — mouse and keyboard; either one plays the whole game.
// Mouse flow: click a hand card to select it, then click a bed to
// plant (Glow in the lit bed banks +1 forever). Tools cast on the
// click itself, except Pruning Shears, which then wants a rival bed.
// Keyboard mirrors every step: 1–6 pick or cast from hand, Q/W/E
// plant into Sun/Mist/Stone, Enter or Space ends the turn, C arms
// Compost, Esc deselects, M mutes, Space starts a run, 1–4 draft.

const BED_FOR_KEY = { q: 0, w: 1, e: 2 };
const HAND_DIGITS = '123456';

// What a click does, keyed by the element's data-action. Unknown
// actions are ignored, so decorative markup may carry data safely.
function clickHandler(actions) {
  const routes = {
    start: () => actions.start(),
    'hand-card': (el) => actions.handCard(Number(el.dataset.uid)),
    bed: (el) => actions.bed(Number(el.dataset.bed)),
    'rival-bed': (el) => actions.rivalBed(Number(el.dataset.bed)),
    compost: () => actions.compost(),
    'end-turn': () => actions.endTurn(),
    'draft-pick': (el) => actions.draftPick(el.dataset.id),
    'draft-heal': () => actions.draftHeal(),
    mute: () => actions.mute(),
  };
  return (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const route = routes[el.dataset.action];
    if (route) route(el);
  };
}

// Draft screen: 1–3 take that card, 4 refuses the draft and heals.
function draftKey(state, key, actions) {
  const index = Number(key) - 1;
  if (index >= 0 && index < state.draft.length) {
    actions.draftPick(state.draft[index].id);
  } else if (key === '4') {
    actions.draftHeal();
  }
}

// Match keys, live only while it is the player's move.
function matchKey(state, key, event, actions) {
  if (HAND_DIGITS.includes(key)) {
    const card = state.player.hand[Number(key) - 1];
    if (card) actions.handCard(card.uid);
  } else if (key in BED_FOR_KEY) {
    actions.bed(BED_FOR_KEY[key]);
  } else if (key === 'c') {
    actions.compost();
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault(); // Space must not scroll or re-click a button
    actions.endTurn();
  } else if (key === 'escape') {
    actions.deselect();
  }
}

function keyHandler(getState, actions) {
  return (event) => {
    const state = getState();
    const key = event.key.toLowerCase();
    if (key === 'm') {
      actions.mute();
      return;
    }
    if (['title', 'champion', 'loss'].includes(state.screen)) {
      if (key === ' ' || key === 'enter') {
        event.preventDefault();
        actions.start();
      }
      return;
    }
    if (state.screen === 'draft') {
      draftKey(state, key, actions);
      return;
    }
    if (state.screen === 'match' && state.phase === 'player') {
      matchKey(state, key, event, actions);
    }
  };
}

export function bindInput(root, getState, actions) {
  root.addEventListener('click', clickHandler(actions));
  window.addEventListener('keydown', keyHandler(getState, actions));
}
