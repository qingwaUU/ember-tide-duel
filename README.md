# The Terrarium League: First Frost

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/qingwaUU/ember-tide-duel/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/qingwaUU/ember-tide-duel/reward.svg)

A drafting card game inside a glasshouse, built for the
[make.fun Best Card Game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

**Draft a living deck, outgrow five rival keepers — and plant for
the Season Wheel.** Your life and your deck carry through the whole
run: beat a keeper and you draft 1 of 3 new cards into your deck,
or refuse them and heal instead. Beat all five and you are Keeper
of the Glass Dome.

## The Season Wheel

Every round the wheel turns one notch, and the forecast — this
season and the next — is always printed on the table:

- 🌧️ **Spring Rain** — the Mist Bed gives +1 to any card, and
  Bloom heals 4 instead of 2. Hold your Bloom cards for spring.
- ☀️ **Summer Sun** — the Sun Bed gives +1 to any card.
- 🍂 **Autumn Harvest** — the Stone Bed gives +1 to any card, and
  Compost yields +2 Sap instead of +1. Autumn is when you cash in.
- ❄️ **First Frost** — every card in a bed loses 1 power, unless
  it is Rooted or Fungus ◆, who are frost-proof. The frost lands
  every fourth round, so *when* you plant matters as much as
  *what* you plant: root something before the freeze, or watch
  your best bed shave down to a tie.

Four winter-hardy rares wait in the draft — Snowdrop, Holly
Beetle, Frost Cap and the Hibernating Snail — and the later
keepers draft answers of their own, so the frost round is a
decision for both sides of the glass.

## How a match works

- Four suits, told by colour **and** shape: Fern ▲, Beetle ●,
  Snail ■, Fungus ◆. Three beds favour them: the Sun Bed gives
  Fern +2, the Mist Bed Snail/Fungus +1, the Stone Bed Beetle +2,
  before the season's own bonus is added on top.
- Sap refills and grows each round (3, 4, 5 … up to 7) and you
  draw a card. Plant creatures into beds or cast tools: heal,
  draw, prune a rival card, water every ally. Once per round you
  may **Compost** — discard a hand card for Sap.
- The rival's hand is **face-up** and its next move is
  **telegraphed** ("Next: Mist Mother → Mist Bed. Counter it!"),
  computed from the plan it will actually execute, season math
  included. Every hand is a counter-decision.
- Then the beds clash. Higher power stays and deals the
  difference to the rival hero; the loser is discarded; an
  unopposed card hits for full power. Every bonus — bed, season,
  combo, Swarm, growth — is printed on the card face.
- Two combo systems: **Canopy** (three different suits in your
  beds: all +1) and **Colony** (three of one suit: all +2).
- Six keywords: **Swarm, Guard, Venom** (wins ties, drags its
  killer down), **Bloom, Spore, Rooted** (grows each round and
  ignores the frost).
- Five keepers, each with a themed deck and a printed house
  rule: Pippa Sprout, Baron Bram (his Beetles all have Guard),
  Sister Slow (her Snails +1 in the Mist Bed), the Fungus Twins
  (Spore draws 2), and the Keeper of the Glass Dome (+1 Sap).

## Controls

- **Mouse:** click a card, then a bed. Tools cast on click;
  Pruning Shears then asks for a rival bed. Compost button, then
  a hand card.
- **Keyboard:** `1`–`6` pick/cast, `Q`/`W`/`E` plant in
  Sun/Mist/Stone, `Enter`/`Space` end turn, `C` compost, `Esc`
  deselect, `1`–`4` on the draft screen, `Space` starts or
  restarts a run, `M` mutes the glasshouse bleeps.

## Run locally

No build step, no dependencies, no network requests — plain
HTML/CSS/JS modules that run from static files.

```sh
node serve.ts          # then open http://localhost:8080/
```

Any static file server over `game/` works too. Add `?seed=N` to
replay a deterministic run, or `?shot=table|title|win|loss&seed=7`
for the staged screenshot states (the cover is the frost round).

## Layout

- `game/index.html`, `game/style.css` — shell and glasshouse table
- `game/src/cards.js` — suits, keywords, the pool, drafting
- `game/src/seasons.js` — the Season Wheel and its forecast
- `game/src/rivals.js` — the five keepers and their house rules
- `game/src/state.js` — run/match rules, beds, combos, clash
- `game/src/ai.js` — the rival's season-aware plan and telegraph
- `game/src/render.js` — table, hands, beds, title/draft/end
- `game/src/input.js` — mouse + keyboard routing
- `game/src/audio.js` — WebAudio bleeps, including the frost chime
- `game/src/shots.js` — seed parsing and screenshot staging
- `game/src/main.js` — boot and turn sequencing
- `main.ts` — packages `game/` + `screenshots/`, writes `dossier.json`

Balance was tuned with a headless simulation of the pure rules
(`state.js` + `ai.js`): a greedy bot playing full runs across 300
seeds reaches the later keepers regularly and occasionally takes
the Dome. A player who reads the telegraph, drafts for
Canopy/Colony, and roots something before each First Frost does
far better than the bot.

## License

MIT — see [LICENSE](LICENSE). The game itself is original: no
commercial card game is copied, in art, names, or rules.
