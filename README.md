# tideledger-cove

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/KarinAryani/tideledger-cove/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/KarinAryani/tideledger-cove/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tideledger Cove** — cast, fight, and ledger the dawn catch. You are the
cove's ledger-keeper: every fish you land is written into the book with its
species, weight, water and worth, and at dusk the ledger tells you exactly
what the day was worth.

## The game

- **Aim, charge, cast.** Mouse aims the rod; hold to charge power, release to
  cast. Landing zones run Shallows → Reedbed → Deepwater → The Abyss, and
  where the lure lands decides what can bite.
- **Hook the bite.** The bobber dips and nibbles; when "!" flashes, click
  fast. A perfect hook (under 0.3 s) adds +25% value.
- **A real fight.** Hold to reel, release to ease off. Keep the tension
  needle in the green zone: red snaps the line, slack lets it shake free,
  and surging fish demand you give line. The rod bends, the fish leaps.
- **14 original species** — Pale Sprat to the legendary Aurora Leviathan —
  each with rarity, weight range, value, fight strength and its own drawn
  body: scales, bars, spots, glow-marks, a coin turtle, even a soggy boot.
- **Baits, shop, quests.** Four baits bias depth and rarity; sell the creel
  and upgrade rod (wider green zone), line (fewer snaps), lure box (rarer
  bites) and boat (farther casts, longer days, a sail that appears in the
  cove). Three quests a day pay coin bonuses.
- **A living day.** Dawn → noon → dusk light, a sun that arcs and reflects
  on the water, shifting weather (Glass Calm, Salt Breeze, Golden Hour, Soft
  Rain) that changes bite odds, streak/combo bonuses, a species collection,
  and a dusk ledger modal totalling the day.
- **Feel.** Layered mountains, lighthouse beam, bobbing boat, animated
  reflective water, splash particles, and a fully synthesised WebAudio
  soundscape — water, pad chords, splashes, reel clicks, catch fanfares.
  No assets, no network, seeded days (`?seed=anything`), progress saved to
  localStorage.

Controls: mouse aim, hold/release to cast, click/Space to hook, hold to
reel, Q/E bait, Tab ledger/shop/quests, S sell creel, P pause, M mute,
R restart day, H help.

## Run it

```sh
node serve.ts            # serves game/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the hand-in
```

Static files only under `game/`; `main.ts` (Node 22) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` via
`vendor/makefun-game.ts`. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
