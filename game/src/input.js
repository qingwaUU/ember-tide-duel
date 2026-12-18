// input.js — mouse + keyboard, both fully playable.
//   Click a hand card to select it (spells cast immediately on click),
//   then click one of your lane slots. Keys mirror it: 1–7 select/cast,
//   Q/W/E play into Reef/Dune/Grove, Enter ends the turn, Space starts
//   or restarts, M mutes.

export function attachInput(root, handlers) {
  root.addEventListener('click', (ev) => {
    const start = ev.target.closest('#start-btn, #again-btn');
    if (start) { handlers.onStart(); return; }
    if (ev.target.closest('#end-turn')) { handlers.onEndTurn(); return; }
    const hand = ev.target.closest('[data-hand]');
    if (hand) { handlers.onHandCard(Number(hand.dataset.hand)); return; }
    const slot = ev.target.closest('.slot[data-side="player"]');
    if (slot) { handlers.onLane(Number(slot.dataset.lane)); }
  });

  window.addEventListener('keydown', (ev) => {
    const key = ev.key.toLowerCase();
    if (key === 'm') { handlers.onMute(); return; }
    if (key === ' ' || key === 'spacebar') {
      ev.preventDefault();
      handlers.onStart();
      return;
    }
    if (key === 'enter') { handlers.onEndTurn(); return; }
    if (/^[1-7]$/.test(key)) { handlers.onHandCard(Number(key) - 1); return; }
    const laneKeys = { q: 0, w: 1, e: 2 };
    if (key in laneKeys) handlers.onLane(laneKeys[key]);
  });
}
