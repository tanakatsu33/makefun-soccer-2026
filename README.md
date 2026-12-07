[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/tanakatsu33/makefun-soccer-2026/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/tanakatsu33/makefun-soccer-2026/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# MOONLIGHT DERBY
### A tiny arcade soccer match

Two teams. Two minutes. Own the night.

An original six-a-side canvas soccer game in a floodlit miniature stadium. Lead AMBER against TEAL, make support passes, manage sprint stamina, and aim a rising shot past the automatic keeper. Goals trigger a two-second celebration and a fresh kickoff. The final whistle ends the match; the higher score wins, or honours are shared.

Every visual is code-painted: striped night grass, cream markings, recessed nets, animated spectators, numbered kits, ball trails and confetti. Kick, goal and final-whistle sounds are original WebAudio oscillator sequences. No libraries, downloaded artwork, image assets, web fonts, network calls or build step.

## Play locally

With Node 22.18 or newer: `node serve.ts`, then open `http://localhost:8080`. Any static server rooted at `game/` also works. ES modules require HTTP rather than file URLs.

| Input | Action |
| --- | --- |
| Enter / click on title | Kick off |
| WASD / arrows | Move selected amber player; dribble on contact |
| Shift | Sprint, consuming the bar beneath your player |
| Space | Select nearest amber outfield player to the ball |
| Click pitch | Select amber player nearest the click |
| X / right-click / PASS button | Assisted pass to a teammate; control follows the pass |
| Z / Enter / SHOOT button | Shoot toward teal goal; up/down steers the shot |
| P / Escape | Pause or resume |
| R | Restart match |

The amber ring and triangle identify your player. AMBER attacks right for the entire match. Keepers work automatically; the clock measures 120 seconds of active play, pausing during celebrations. Tab hiding pauses the game. Audio unlocks on kickoff and is optional.

## File map

- `game/index.html` — accessible canvas host, local module boot.
- `game/src/config.js` — pitch coordinates, palette, simulation step.
- `game/src/input.js` — keyboard and pointer actions.
- `game/src/world.js` — ball physics, possession, separation, AI, keepers, goals.
- `game/src/render.js` — all stadium artwork, HUD and screens.
- `game/src/random.js` — repeatable randomness.
- `game/src/shots.js` — fixed-state screenshot scenes.
- `game/src/main.js` — fixed-step loop, match transitions, synthesized audio.
- `shots.json` / `screenshots/` — four deterministic browser captures at 1280 × 800.
- `main.ts` — copies deliverables and writes the kit's capped dossier.
- `vendor/makefun-game.ts` — unchanged kit library.
- `serve.ts` — unchanged kit development server.

`?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=goal&seed=1`, and `?shot=over&seed=1` freeze the game's own renderer in presentation scenes. They do not run live simulation.

## Hand-in

`MAKEFUN_OUTPUT_DIR=/tmp/moonlight-output node main.ts` copies `game/` and `screenshots/` and writes `dossier.json`. Only Node's standard library is needed. MIT licensed; the kit library and development server retain their supplied license.
