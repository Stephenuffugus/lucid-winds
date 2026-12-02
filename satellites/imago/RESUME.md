# IMAGO: where the work stands

Branch `imago-dec02`, never pushed, never deployed, in no hub. Design: `docs/HANDOFF_v1.0.md`; engineering: `docs/ENGINEERING.md`;
the M1 brief came by message (parts 1 to 6 below). Builder's decisions, what was seen in the shots, tuning and bot numbers: `NOTES.md`.

## M1 progress (2 Dec 2026)
- [x] 1. Simulation in node (`src/sim/`, one door `src/sim/index.js`). `node test/sim.mjs`: 18 tests, all pass.
      `node tools/night.mjs --script tools/scripts/first-fish.json --every 30` prints the night as text.
- [x] 2. `node test/fuzz.mjs 200`: 200 seeds, 0 failed (about 2.5 minutes). Invariants in `test/invariants.mjs`.
- [x] 3. The page: `index.html`, `src/main.js`, `src/view/` (layout, project, draw, anim, panel), `src/input/pointer.js`.
      `?new` starts a fresh night, `?seed=n`, `?speed=k` (scripted tests only). Saves in localStorage `imago.save.v1`.
- [x] 4. `test/play.mjs` (one browser run, 390x844 and 360x640, also writes the section 9 shots to /tmp/imago-m1/shots/).
- [x] 5. `tools/newcomer.mjs` plays night one by touch, following only what the screen shows. Tuned `src/sim/nights/n1.js`.
- [x] 6. `node tools/bots.mjs 5`: Spammer, Gardener, Sleeper. Numbers in NOTES.

## How to run the browser parts
Start `python3 -m http.server 8991 --bind 127.0.0.1` from this folder OUTSIDE the lock (save its pid), then
`flock /tmp/batch-browser.lock node test/play.mjs` or `... node tools/newcomer.mjs` (W, H, SPEED, SHOTS env). Stop the server by its pid.

## Next (not M1)
The open design question from the bots: on night one spamming potatoes fills the shelf as well as gardening does (NOTES, part 6).
M2 is the polished chain (mark, knock with sound, homecoming close shot, painted becoming) and the shell (sw.js, manifest, icons, privacy).
