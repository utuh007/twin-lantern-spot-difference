# twin-lantern-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/utuh007/twin-lantern-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/utuh007/twin-lantern-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twin Lanterns — 24 scenes, 267 differences, 8 worlds.** A spot-the-difference
game set at a night festival: two near-identical pictures side by side, and the
right one is hiding changes. Find them all before the row of lanterns burns out.

Eight worlds (Lantern Market, Firefly Harbor, Moon Garden, Starlight Station,
Festival Kitchen, Sunset Beach, Whisper Library, Rooftop City), three acts each,
10–12 differences per scene across ten kinds: colour, missing, extra, count,
sign, lit/unlit, flipped, pattern, size and shade. Difficulty rises from Easy
to Expert as props shrink and mutations get subtler.

## How to play

- **Click either picture** to mark a difference. Found ones get a numbered
  green ring on both panels; wrong clicks reset your combo and burn 3 seconds.
- **Combo**: chain finds without a mistake for +25 points each step.
- **💡 Hint (H)**: glows over the quadrant hiding one difference (−50 pts).
- **🔍 Lantern Lens (L)**: a magnifying circle that zooms either panel ×1.9.
- **Keyboard**: arrows move the cursor ring, Tab swaps panels, Enter marks,
  P pauses, M mutes, Esc opens the menu.
- **Modes**: Story (24 scenes, 3:00 lantern timer, star ratings), Blitz
  (90 seconds, +15s per scene cleared, endless chain), Zen (no timer) and a
  Daily Seed scene. Progress and stars are saved in the browser.

## Run it

Plain static files, no build step and no network requests. Serve `game/`:

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Or hand the entry in
with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Screenshots

- `1-cover.jpg` — Lantern Market mid-hunt: 4 found, 6 LEFT, combo ×4
- `2-harbor-lens.jpg` — Firefly Harbor with hint glow and Lantern Lens
- `3-blitz.jpg` — Sunset Beach Blitz, lanterns nearly out, combo ×7
- `4-complete.jpg` — Moon Garden clear, all 11 rings, three stars

## Source layout

`game/src/worlds.js` (8 worlds, difficulty ladder) · `scene-art.js` (canvas
painters for backdrops and ~20 prop kinds) · `differences.js` (seeded twin
scenes and the ten mutation kinds) · `render.js` (panels, markers, particles)
· `lantern-timer.js` (burning-lantern timer, combo, stars) · `hint-lens.js`
(quadrant hint, magnifier) · `input.js` (mouse + keyboard) · `audio.js`
(WebAudio synth) · `shots.js` (staged screenshot scenes) · `main.js` (flow).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
