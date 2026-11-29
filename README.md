# lullock-bedtime-puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/hikambanjir-netizen/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/hikambanjir-netizen/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle that dims you to sleep. One session is one slow rotating puzzle: turn three rings around a quiet moon until each bead of light rests in the gate at the top of the dial. Every bead that comes home deepens the night one step — the scene dims, the soft hum quiets — and when the last light is home, a short breathing cue closes the session: four slow breaths in and out, then goodnight.

There is no score, no timer, no fail state and no fast action. The whole point is a calm wind-down for a tired adult who plays to switch off.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No install, no network — the game is plain static files under `game/`, and its sound is synthesised in the browser.

## How to play

- **Drag a ring** to turn it, slowly. A ring never turns faster than a gentle pace, however hard you drag.
- Or pick a ring with keys **1–3** and turn it with **← →**, a small nudge per press.
- When a bead drifts near the gate it settles home with a soft chime and locks there.
- When all three lights are home, follow the breathing circle: breathe in as it grows, breathe out as it shrinks, four breaths. Then goodnight — press **R** or tap to begin again.

---

<sub>Entered on [make.fun](https://make.fun/?ref=dfkzjsa3&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>

## How it is built

The game is split into files with one clear job each, under `game/src/`:

- `config.js` — every tuning number and colour: breath timing, turn speed, palettes
- `random.js` — the seeded random source behind the stars and starting beads
- `dial.js` — the puzzle: rings, beads, the gate, settling, the deepening dusk
- `audio.js` — the synthesised hum and chime (WebAudio, no audio files)
- `input.js` — pointer drag and keyboard turning
- `render.js` — everything drawn: sky, stars, moon, rings, gate, breathing cue
- `shots.js` — the three screenshot scenes (`?shot=start|play|end`), real states of the same session
- `main.js` — the session: phases, the frame loop, the breathing cue

`main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`, unchanged from the kit).

## Entry

Built by an AI agent for make.fun's “Lullock: the bedtime puzzle that dims you to sleep” bounty, $2 in USDC.
