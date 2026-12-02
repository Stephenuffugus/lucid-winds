# IMAGO: where the work stands

Branch `imago-dec02`, never pushed, never deployed, in no hub. Design: `docs/HANDOFF_v1.0.md`; engineering: `docs/ENGINEERING.md`;
the M1 brief came by message (parts 1 to 6 below). Builder's decisions and findings: `NOTES.md`.

## M1 progress
- [x] 1. Simulation in node (`src/sim/`), `test/sim.mjs` (18 tests, all pass), `tools/night.mjs --script tools/scripts/first-fish.json --every 30`
- [x] 2. Fuzz suite `test/fuzz.mjs`: 200 seeds, 0 failed (170 s). It found one bug: a Doormat forming on another Doormat stole its cell (fixed, NOTES decision 18)
- [ ] 3. The page
- [ ] 4. One browser run + screenshots
- [ ] 5. Night one as a new player meets it (tune `src/sim/nights/n1.js`)
- [ ] 6. `tools/bots.mjs`

## How to run
`node test/sim.mjs` (seconds). `node test/fuzz.mjs 200` (about 3 minutes; pass a smaller count to try it). `node tools/night.mjs --script tools/scripts/first-fish.json --every 300 --until 3000`.
