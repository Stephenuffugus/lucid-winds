You are the builder of round two of milestone M1 of IMAGO, a new game for Sky Wolf Studio. You work alone and unattended; nobody will answer questions. A first builder finished M1 an hour ago. The director (another Claude session) ran its tests, opened its screenshots and read its notes; this brief is the director's rulings. After you, the owner plays it on his phone with nobody explaining.

## Read first
1. `/tmp/lw-imago/satellites/imago/RESUME.md`, then `NOTES.md` (all of it: 25 decisions, the bots' table, "things still wrong").
2. `docs/ENGINEERING.md` sections 3 to 9, and `docs/HANDOFF_v1.0.md` sections 2, 3, 6 and 8.
3. `/home/codespace/lw-drafts/drops-nov29/BUILDER-RULES.md`, only "Box rules" and "Added 30 Nov 2026".
4. The first builder's pictures: `/tmp/imago-m1/newcomer-sheet.png` (seven moments of a newcomer's night side by side) and `/tmp/imago-m1/shots/390x844-2-guest-knocking.png`. Open both with the Read tool before you change the drawing.

## Where you work (unchanged)
Checkout `/tmp/lw-imago`, branch `imago-dec02`, game folder `satellites/imago/`. `git -C /tmp/lw-imago ...` in every git command; never `cd x && a; b`. Commit only inside `satellites/imago/`; never push, never deploy, no hub. Scratch `/tmp/imago-m1b/`. Server: `python3 -m http.server 8991 --bind 127.0.0.1` from the game folder, started outside the browser lock, pid in `/tmp/imago-m1b/server.pid`, stopped by that pid at the end. Write files with Bash only (no Edit or Write tools); Read is fine for images under `/tmp`. Every headless Chrome run: `flock /tmp/batch-browser.lock node ...`; other jobs use that lock this afternoon, so do node work while you wait. Commit messages carry `[skip ci]` in the first line and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## The rulings, in order of work (a commit after each; RESUME true after each)

### 1. Visitors cross the plain in about a minute, and arrive all through the visit
The first build made the Usher take 170 seconds to cross, so every visitor had to start in the first 70 seconds and the night was over at 110. That number was the director's mistake. New rule:
- An arrival line carries its own crossing time: `{ tick, type, col, cross }`, `cross` in ticks from entering to reaching the door along its path. The simulation turns it into a whole-number speed for that visitor. Keep everything integer.
- Night one (`src/sim/nights/n1.js`), starting values: an Usher at 20 s in column 3 crossing in 110 s (the slow first lesson, alone on the plain for a minute); then at 80 s column 1 crossing in 80 s; at 125 s column 5 crossing in 70 s; at 165 s column 2 crossing in 60 s. All can reach the house by second 230.
- Target, measured by the newcomer script and the bots, tune only this file to reach it: from the first homecoming until second 215 a player with a Thing on the shelf has an Usher on the plain to throw it at in at least nine checks of ten; the Gardener bot ends night one with no tool sat on; the Sleeper is sat on at least twice.
- Change ENGINEERING.md 3.4 to say this (delete "The Usher moves at 103 units a tick").

### 2. The first throw is free, and the hand teaches it before any visitor comes
The first twenty seconds were an empty screen. New rule for the ghost hand (the page only, never the simulation):
- At second 4, if nothing has been thrown, the hand drags from the sack to the middle of the table (column 3, row 3), every 8 s, until the first throw. A potato on empty soil becomes a Potato Vine two seconds later: the player's first lesson in becoming, with nothing at stake.
- Whenever a visitor has been on the plain for 8 s and nothing has been laid yet tonight, the hand drags from the sack to that visitor's piece on the table (aimed where it WILL be when the throw lands), every 8 s, until the first lay. After the first lay the hand never comes back.
- The knocking hint stays as it is (the sill glows, the finger taps it), for the first guest only.
- During dusk (0 to 20 s) the window's sky moves from a warm dusk to the night colour, so the wait reads as evening coming. Dawn already warms.

### 3. The table is a toy model: pieces, not little statues
On the table every Thing is a counter seen from above: a disc about 0.7 of a cell wide (never taller than the cell), paper fill, thick ink rim, its family's silhouette inside as a bold glyph, its mark, and two small feet at the rim if it has legs. A visitor is a larger lilac disc with one pip for each Thing still inside it. A fixture is a square tile in its family's tint (a blocking one has a thicker rim). At 360 by 640 a counter must be at least 22 px across. A Thing under a visitor shows as its rim peeking out, not hidden. The window keeps the upright figures.

### 4. The window is a plain under a sky
- A horizon: the plain is a lighter ground (night paper, cooler and darker than the table but clearly lighter than the sky) from the sill up to the far row; above the far row a strip of sky as tall as the tallest far figure, so nothing far is ever cut off and nothing is squeezed.
- Figures shrink less with distance: scale `1 - 0.38*z/(8U)` (change ENGINEERING section 5 to match). Every figure has enough contrast against the ground at night: ink outlines must read (check the Walker's legs).
- Hard long shadows stay. A husk is drawn paler than living things and behind them in its row; a walker in front of it must stay readable.
- A Nest's small Walker: keep the egg on legs, but show it is alive and going somewhere: a crack line and two dot eyes, and a visible stepping bob.

### 5. Ready for a private page
The owner will play from a private hosted page that runs in a sandboxed frame. So: every use of `localStorage` is inside try/catch and the game plays a whole night with storage missing or throwing (add that to `test/play.mjs` by making `localStorage.setItem` throw); no `viewport-fit=cover`; no service worker; nothing loaded from outside the game's own files; all module paths relative. The "Again" button at dawn starts night one afresh.

### 6. Prove it, once
- `node test/sim.mjs` and `node test/fuzz.mjs` after the simulation changes (the fuzz takes about three minutes: run it once, at the end of part 1).
- The bots again; put the new table in NOTES beside the old one. Say plainly whether spamming potatoes is still as good as gardening on night one. Do not change any rule to fix that: it is the owner's call and the director will put it to him.
- The newcomer night by touch, once at 390 by 844 and once at 360 by 640, with these shots opened by you: second 5 (the first hand), the first Potato Vine, the first lay, the first knock, the shelf after the homecoming, second 150 (mid night), dawn. Make `/tmp/imago-m1b/newcomer-sheet.png` (the seven side by side at 250 px wide) for each size.
- `test/play.mjs` once at the end (the first builder changed it and never reran it).
- In NOTES: what you SAW in each shot, and the three worst things still wrong.

## Rules of the house (unchanged)
No floating point, clock, `Math.random` or DOM in `src/sim/`. Only commands change the world. A rule that is not built stays a stub: build no new becoming. Plain words, none over the play area, no exclamation marks, no emoji as art, the word "AI" nowhere. Tests wait in ticks. Do not rerun a test that just passed. Stop by 22:30 UTC whatever state you are in: commit, RESUME true, report.

## Your report (final message, 25 lines at most)
The commits. Test counts. What you saw in the new sheets (paths). The new bots' table in two lines. Whether the nine-in-ten target is met and with which arrival lines. The three worst things still wrong. Anything in these rulings you could not do or think is a mistake, said plainly.
