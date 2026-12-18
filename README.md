# The Terrarium League: First Frost

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/qingwaUU/ember-tide-duel/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/qingwaUU/ember-tide-duel/reward.svg)

A drafting card game in a glasshouse, built for the
[make.fun Best Card Game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

**Draft a living deck, outgrow five rival keepers — and plant for the
Season Wheel.** Every round the wheel turns 🌧️ Spring Rain (Mist Bed
+1, Bloom heals 4) → ☀️ Summer Sun (Sun Bed +1) → 🍂 Autumn Harvest
(Stone Bed +1, Compost +2 Sap) → ❄️ **First Frost** (every bed card
−1 unless Rooted or Fungus ◆, who are frost-proof). The forecast —
this season and next — is always on the table, so *when* you plant is
as much a decision as *what* you plant. Four winter-hardy rares
(Snowdrop, Holly Beetle, Frost Cap, Hibernating Snail) wait in the
draft. Your life and your deck carry through the whole run:
beat a keeper and you draft 1 of 3 new cards into your deck — or refuse
them and heal instead. Beat all five and you are Keeper of the Glass Dome.

## How a match works

- Four suits, told by colour **and** shape: Fern ▲, Beetle ●, Snail ■,
  Fungus ◆. Three beds favour them: the Sun Bed gives Fern +2, the Mist
  Bed Snail/Fungus +1, the Stone Bed Beetle +2.
- Every round your Sap refills and grows (3, 4, 5 … up to 7) and you
  draw a card. Plant creatures in beds or cast tools (heal, draw, prune
  a rival card, water every ally). Once per round you may **Compost**:
  discard a hand card for +1 Sap.
- The rival's hand is **face-up** and its next move is **telegraphed**
  ("Next: Mist Mother → Mist Bed. Counter it!"), computed from the
  plan it will actually execute — every hand is a counter-decision.
- Then the beds clash: the higher power stays and deals the difference
  to the rival hero; the loser is discarded; an unopposed card hits for
  full power. Every bonus is printed on the card.
- Two combo systems: **Canopy** (three different suits in your beds:
  all +1) and **Colony** (three of one suit: all +2).
- Six keywords: **Swarm, Guard, Venom** (wins ties, drags its killer
  down), **Bloom, Spore, Rooted**.
- Five keepers, each with a themed deck and a printed house rule:
  Pippa Sprout, Baron Bram (his Beetles all have Guard), Sister Slow
  (her Snails +1 in the Mist Bed), the Fungus Twins (Spore draws 2),
  and the Keeper of the Glass Dome (+1 Sap every round).

## Controls

- **Mouse:** click a card, then a bed. Tools cast on click (Pruning
  Shears then asks for a rival bed). Compost button, then a hand card.
- **Keyboard:** `1`–`6` pick/cast, `Q`/`W`/`E` plant in Sun/Mist/Stone,
  `Enter`/`Space` end turn, `C` compost, `1`–`4` on the draft screen,
  `Space` starts/restarts, `M` mutes.

## Run locally

No build step and no dependencies — plain HTML/CSS/JS modules, no
network requests.

```sh
node serve.ts          # then open http://localhost:8080/
```

Or serve the `game/` folder with any static file server. Add `?seed=N`
to replay a deterministic run, or `?shot=table|title|win|loss&seed=7`
for the staged screenshot states.

## Layout

- `game/index.html`, `game/style.css` — shell and the glasshouse table
- `game/src/cards.js` — suits, keywords, card pool, drafting
- `game/src/rivals.js` — the five keepers and their house rules
- `game/src/state.js` — run/match rules, beds, combos, clash
- `game/src/ai.js` — the rival's greedy plan and its telegraph
- `game/src/render.js` — table, hands, beds, title/draft/end screens
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — WebAudio bleeps (no sound files)
- `game/src/shots.js` — seed parsing and screenshot staging
- `game/src/main.js` — boot and turn sequencing
- `main.ts` — packages `game/` + `screenshots/` and writes `dossier.json`

Balance was tuned with a headless simulation of the pure rules in
`state.js`/`ai.js` (a greedy bot playing full runs across 300 seeds);
a player who reads the telegraph and drafts for Canopy/Colony does
far better than the bot.

## License

MIT — see [LICENSE](LICENSE).
