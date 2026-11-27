# Turkey Run — Escape the Thanksgiving Dinner

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/iuzuka/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/iuzuka/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A turkey escape game for the [turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01) on make.fun.

The farmer is coming, the oven is already warm, and one turkey has 1500 metres
to run: through the farmyard, through the barn, and straight through the
kitchen — past fences, hay bales, scarecrows, ovens, pot stacks and swinging
carving knives — to the forest gate. Jump, double-jump, slide and dash. Grab
corn (+10), golden feathers (+50) and the occasional pie (+1 life). If the
farmer closes the gap, or the turkey runs out of lives, dinner is served.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network request, no assets to download: every sound is
synthesised with WebAudio and every sprite is drawn on canvas.

- **Space / ↑ / W** — jump (press again mid-air for a double jump)
- **↓ / S** — slide under hanging lanterns and swinging knives
- **Shift / X** — dash: a burst of speed that pushes the farmer back
- **M** — mute

## How it is built

- `game/` — the game itself: `index.html` plus eight modules in `game/src/`,
  one job each (`config`, `random`, `input`, `audio`, `world`, `render`,
  `shots`, `main`). The simulation in `world.js` is pure logic with no DOM
  dependency, so it can be played headlessly in Node.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun
  library.
- `shots.json` — the four screenshot scenes (title, farmyard run, kitchen,
  caught), staged by actually playing the game with its autopilot.
- `screenshots/` — real renders of the game's own code in headless Chromium.

## Referral

Play more make.fun bounties with my link: https://make.fun/r/9p6337rb
