[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Tidaksukasatir/escape-room-antigravity/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Tidaksukasatir/escape-room-antigravity/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

# The Upside-Down Study — an anti-gravity escape room

Bounty: https://make.fun/bounty/best-escape-room-game-20261221-1600

You wake in a locked study. The brass key glints on a **ceiling shelf**, the
valve wheel hangs from a **ceiling pipe**, and everything you need is on the
wrong side of gravity. Flip gravity, walk the ceiling, and chain three locks
to escape:

1. **Lock 1 — the padlocked desk drawer.** Flip gravity (SPACE), walk the
   ceiling to the brass key, flip back, unlock the drawer, take the glass fuse.
2. **Lock 2 — dead power.** Seat the fuse in the wall fuse box (floor) *and*
   turn the red valve wheel on the ceiling pipe. Both halves, then the
   keypad wakes.
3. **Lock 3 — the door keypad.** The code hides in plain sight: four gold
   numerals among the silver ones in the wallpaper border. Examine the
   painting, read them left to right, and type them in.

One room, one frame: every lock, clue and inventory item is visible at once.
A hint arrives only once the room has stalled (40 quiet seconds or 3 failed
attempts). Synthesized sound effects, dust in the moonlight, a keeper with a
lantern who rotates through every flip.

## Controls

- **A / D** or arrow keys — walk (or click where to go / what to use)
- **SPACE / W** — flip gravity: floor ⇄ ceiling
- **E** — interact with the nearest hotspot
- **H** — hint (once stalled) · **M** — mute · **R** — restart
- Keypad: click digits or type them

## Run it

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand-in check (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/` splits the game by job:
  `state.js` (puzzle chain), `room.js` (the single-frame study),
  `character.js` (the keeper), `hud.js` (objective, locks, inventory),
  `overlays.js` (keypad, painting close-up, escape card),
  `audio.js` (synthesized cues), `main.js` (input and interaction rules)
- `main.ts` — Node 22 hand-in program; `vendor/makefun-game.ts` — kit library
- `screenshots/` — four real renders (`?shot=cover|ceiling|keypad|escape`)

MIT licensed. Original code, art and sounds; no external assets.
