# Ember Tide Duel

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/qingwaUU/ember-tide-duel/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/qingwaUU/ember-tide-duel/reward.svg)

A bright, friendly lane card duel against **Captain Brine**, built for the
[make.fun Best Card Game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

Both heroes start at 20 life. Every round your Sun-drop energy refills and
grows (3, 4, 5 … up to 8) and you draw a card. Spend energy to put creatures
into the three lanes — Reef, Dune and Grove — or cast spells that heal, draw
or blast immediately. Captain Brine then plays from his **face-up hand**, so
you can always read his plan, and every lane clashes:

- **Element triangle:** Ember ▲ beats Grove ◆, Grove ◆ beats Tide ▼,
  Tide ▼ beats Ember ▲. Advantage is **+2 power**.
- **Harmony:** holding 2+ lanes of one element gives each **+1 power**.
- The lane winner **stays** and deals the power difference to the rival
  hero; the loser is discarded, a tie sweeps both away, and an unopposed
  creature hits for its full power.
- Abilities: **Shield** (−1 hero damage when it loses), **Surge**
  (+1 power while behind on life), **Bloom** (heal 1 when played).

First hero to 0 life loses. Decks are 24 cards from a shared pool of
12 creatures and 3 spells, so every duel is a fair fight of timing and
element counters.

## Controls

- **Mouse:** click a creature in your hand, then click a lane. Spells cast
  on click. Click **End Turn** when done.
- **Keyboard:** `1`–`7` pick/cast a hand card, `Q`/`W`/`E` play into the
  Reef/Dune/Grove lane, `Enter` ends the turn, `Space` starts/restarts,
  `M` mutes the bleeps.

## Run locally

No build step and no dependencies — the game is plain HTML/CSS/JS modules.

```sh
node serve.ts          # then open http://localhost:8080/
```

Or serve the `game/` folder with any static file server and open
`game/index.html`. Add `?seed=N` to replay a deterministic shuffle, or
`?shot=title|duel|win|loss&seed=7` for the staged screenshot states.

## Layout

- `game/index.html`, `game/style.css` — shell and the sunny paper table
- `game/src/cards.js` — card pool and deck building
- `game/src/state.js` — turn flow, clash resolution, Captain Brine's AI
- `game/src/render.js` — table, hands, lanes, banners, overlays
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — WebAudio bleeps (no sound files)
- `game/src/shots.js` — seed parsing and screenshot staging
- `game/src/main.js` — boot and turn sequencing
- `main.ts` — packages `game/` + `screenshots/` and writes `dossier.json`

## License

MIT — see [LICENSE](LICENSE).
