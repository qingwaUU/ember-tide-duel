// input.js — mouse + keyboard, both fully playable.
// Click a hand card to select it, then click one of your beds to plant;
// tools cast on click (Pruning Shears then asks for a rival bed).
// Keys mirror it: 1–6 pick/cast, Q/W/E plant in Sun/Mist/Stone,
// Enter ends the turn, C arms Compost, Space starts, M mutes.

export function bindInput(root, getState, actions) {
  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || target.disabled) return;
    const action = target.dataset.action;
    if (action === 'start') actions.start();
    else if (action === 'hand-card') actions.handCard(Number(target.dataset.uid));
    else if (action === 'bed') actions.bed(Number(target.dataset.bed));
    else if (action === 'rival-bed') actions.rivalBed(Number(target.dataset.bed));
    else if (action === 'compost') actions.compost();
    else if (action === 'end-turn') actions.endTurn();
    else if (action === 'draft-pick') actions.draftPick(target.dataset.id);
    else if (action === 'draft-heal') actions.draftHeal();
    else if (action === 'mute') actions.mute();
  });

  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key.toLowerCase();
    if (key === 'm') { actions.mute(); return; }
    if (state.screen === 'title' || state.screen === 'champion' || state.screen === 'loss') {
      if (key === ' ' || key === 'enter') { event.preventDefault(); actions.start(); }
      return;
    }
    if (state.screen === 'draft') {
      const index = Number(key) - 1;
      if (index >= 0 && index < state.draft.length) actions.draftPick(state.draft[index].id);
      else if (key === '4') actions.draftHeal();
      return;
    }
    if (state.screen !== 'match' || state.phase !== 'player') return;
    if (key >= '1' && key <= '6') {
      const card = state.player.hand[Number(key) - 1];
      if (card) actions.handCard(card.uid);
    } else if (key === 'q') actions.bed(0);
    else if (key === 'w') actions.bed(1);
    else if (key === 'e') actions.bed(2);
    else if (key === 'c') actions.compost();
    else if (key === 'enter' || key === ' ') { event.preventDefault(); actions.endTurn(); }
    else if (key === 'escape') actions.deselect();
  });
}
