# Moonlit Herb Garden

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2000)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/JACKETAGENT-ID/gardening-nurz/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/JACKETAGENT-ID/gardening-nurz/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A night gardening game for the make.fun best-gardening-game bounty. You are Mira,
a gardener tending a herb garden by moonlight. Plant moonmint, star-thyme and
glowberries, water them, feed the soil with compost, and harvest under the moon —
but mind the season and the moon phase, because both change what grows best.

## How to play

- **Plant**: pick a seed in the Seed Inventory (or press Q / W / E), pick the
  Trowel (2), click an empty bed.
- **Water**: pick the Watering Can (1), click a planted bed. Wet soil keeps
  working into the next day — water carries between days.
- **Compost**: pick Compost (3), click a planted bed to enrich its soil
  (+growth, stacks twice).
- **Harvest**: pick the Harvest Basket (4), click a glowing READY crop.
  Fireflies ring crops that are ready.
- **End the day**: click **End Day** or press Enter. Crops grow overnight
  according to water, compost, the moon and the season.

## Crops

| Crop | Days | Value | Notes |
| --- | --- | --- | --- |
| Moonmint | 2 | 6 coins | Fast and steady |
| Star-thyme | 3 | 12 coins | Star-shaped blooms |
| Glowberry | 5 | 25 coins | Slow, precious; grows twice as fast under a Full Moon |

## Seasons & moon

- Seasons turn every **7 days**: Springtide, Sunspire, Emberfall, Frosthollow.
  Each season one crop thrives and pays **+50%** (shown on the calendar).
- The moon runs an **8-day cycle** (New → Full → New). Growth runs from
  x0.6 at New Moon to x1.6 at Full Moon, and Glowberries double again under
  a Full Moon.
- The real choice: plant fast Moonmint now, or save the bed for slow
  Glowberries that pay off big when the Full Moon and their season line up?

## Controls

- **Mouse**: click beds, seeds, tools, End Day.
- **1 / 2 / 3 / 4**: Watering Can / Trowel / Compost / Harvest Basket.
- **Q / W / E**: Moonmint / Star-thyme / Glowberry seed.
- **Enter / Space**: end the day.
- **Shift+B**: buy 3 seeds of the chosen kind for 3 coins.

## Run it

Static files, no network, no build step — serve `game/` with any static
server and open `game/index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8156
# open http://localhost:8156/
```

Screenshot states for the entry photos: `?shot=cover` (Day 5, Full Moon),
`?shot=harvest` (Day 9, Sunspire harvest), `?shot=season` (Day 8, season turns).

## Layout

- `game/index.html` — the page; `game/src/config.js` — crops, seasons, moons;
  `game/src/state.js` — game state; `game/src/garden.js` — the rules;
  `game/src/render.js` — all canvas drawing; `game/src/input.js` — mouse
  and keyboard; `game/src/main.js` — boot, loop and screenshot presets.
- `main.ts` — the entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json`.
- `screenshots/` — three real renders of the game in a browser.

Built for the make.fun bounty
[best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200).
