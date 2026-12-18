// input.js — mouse and keyboard, either one plays the whole game.
// Mouse: click a hand card to select it, then click a bed to plant
// (plant Glow in the lit bed to bank +1 forever); tools cast
// on the click (Pruning Shears then wants a rival bed).
// Keyboard mirrors every step: 1–6 pick or cast from hand, Q/W/E
// plant into Sun/Mist/Stone, Enter or Space ends the turn, C arms
// Compost, Esc deselects, M mutes, Space starts a run, 1–4 draft.

const BED_KEYS = { q: 0, w: 1, e: 2 }; // Sun, Mist, Stone
const HAND_KEYS = '123456'; // hand slots, left to right

// Click routing by data-action. Each entry receives the element and
// the actions object main.js wired up; unknown actions are ignored
// so decorative markup can carry data attributes safely.
const CLICK_ROUTES = {
  start: (el, actions) => actions.start(),
  'hand-card': (el, actions) => actions.handCard(Number(el.dataset.uid)),
  bed: (el, actions) => actions.bed(Number(el.dataset.bed)),
  'rival-bed': (el, actions) => actions.rivalBed(Number(el.dataset.bed)),
  compost: (el, actions) => actions.compost(),
  'end-turn': (el, actions) => actions.endTurn(),
  'draft-pick': (el, actions) => actions.draftPick(el.dataset.id),
  'draft-heal': (el, actions) => actions.draftHeal(),
  mute: (el, actions) => actions.mute(),
};

function onClick(actions) {
  return (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const route = CLICK_ROUTES[el.dataset.action];
    if (route) route(el, actions);
  };
}

// Draft screen keys: 1–3 take that card, 4 refuses and heals.
function draftKey(state, key, actions) {
  const index = Number(key) - 1;
  if (index >= 0 && index < state.draft.length) {
    actions.draftPick(state.draft[index].id);
  } else if (key === '4') {
    actions.draftHeal();
  }
}

// Match keys, only while it is the player's move.
function matchKey(state, key, event, actions) {
  if (HAND_KEYS.includes(key)) {
    const card = state.player.hand[Number(key) - 1];
    if (card) actions.handCard(card.uid);
  } else if (key in BED_KEYS) {
    actions.bed(BED_KEYS[key]);
  } else if (key === 'c') {
    actions.compost();
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault(); // Space must not scroll or re-click a button
    actions.endTurn();
  } else if (key === 'escape') {
    actions.deselect();
  }
}

function onKeydown(getState, actions) {
  return (event) => {
    const state = getState();
    const key = event.key.toLowerCase();
    if (key === 'm') {
      actions.mute();
      return;
    }
    if (state.screen === 'title' || state.screen === 'champion'
      || state.screen === 'loss') {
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
  root.addEventListener('click', onClick(actions));
  window.addEventListener('keydown', onKeydown(getState, actions));
}
