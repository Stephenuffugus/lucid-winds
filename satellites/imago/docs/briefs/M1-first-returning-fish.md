You are the builder of milestone M1 of a new game, IMAGO, for Sky Wolf Studio. You work alone and unattended; nobody will answer questions. The director (another Claude session) wrote this brief and will judge your work by opening your screenshots and running your tests. The owner, Stephen, designed the game and will then play your build on his phone with nobody explaining it to him.

## What you are building
"The first returning fish": night one of the Kitchen, with plain shapes, proving the game's loop. A player throws a potato from the sack onto a table model; outside the window a visitor (the Usher) lays a Fish; the Fish on soil becomes a Fishplant; the Plant grows legs and becomes a Walker; it walks home and knocks; the player taps the sill to let it in; it lands on the shelf one generation older; the player throws it. No tools, no sound, no words of explanation.

## Read first, in this order (they are in your checkout)
1. `satellites/imago/docs/ENGINEERING.md`, all of it. It is your specification: the files, the state, the tick, every number, the screen maths, the touch rules, the plain drawing, the tests. Build what it marks M1 and nothing it marks later.
2. `satellites/imago/docs/HANDOFF_v1.0.md`, sections 1 to 8 and 14. It is the owner's design. Its section 4 is the rule contract. Do not build its sections 9 onward.
3. `/home/codespace/lw-drafts/drops-nov29/BUILDER-RULES.md`, only the part headed "Box rules" and the part headed "Added 30 Nov 2026". (Its "order of work" is for other games: ignore it.)

## Where you work
- Your checkout: `/tmp/lw-imago` (a light git worktree of the big repository, branch `imago-dec02`). Your game folder: `/tmp/lw-imago/satellites/imago/`. Name the folder in every git command: `git -C /tmp/lw-imago ...`. Never `cd somewhere && a; b`. Commit only inside `satellites/imago/`. Never push, never deploy, never touch any hub or catalogue, never touch `/workspaces/lucid-winds` directly.
- Scratch, logs and screenshots: `/tmp/imago-m1/` only. The main disk is nearly full: install nothing.
- Your server, when you reach the browser part: `python3 -m http.server 8991 --bind 127.0.0.1` from `/tmp/lw-imago/satellites/imago`, started outside the browser lock, pid saved in `/tmp/imago-m1/server.pid`, stopped by that pid at the end.
- Write files with Bash only (heredocs, small python scripts). Do not call the Edit or Write tools. The Read tool is fine for images under `/tmp`.
- Puppeteer is in `/workspaces/sws-tools` (`createRequire('/workspaces/sws-tools/package.json')`). Every headless Chrome run goes through the one lock: `flock /tmp/batch-browser.lock node your-script.mjs`. Another job holds that lock for long stretches this afternoon; that is fine, because most of your work needs no browser. Never wait on the lock while doing nothing: do node work meanwhile.
- Commit messages end with these two lines:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  and every message carries `[skip ci]` in its first line.

## The order of work (a commit after each part; keep `satellites/imago/RESUME.md` true after each commit, so a fresh builder could carry on)
1. **The simulation, in node only.** `src/sim/` as ENGINEERING section 2 to 4 describe, with `test/sim.mjs` growing beside it. No page yet. Finish when the first-night proof in ENGINEERING section 8 passes as a scripted night and `tools/night.mjs` prints it as text you have read.
2. **The fuzz suite.** `test/fuzz.mjs` as section 8 describes, 200 seeds. Fix what it finds. This is where "nothing is lost, nothing is copied" is proven.
3. **The page.** `index.html`, `src/main.js`, `src/view/`, `src/input/`: the mirrored layout, the plain drawing, the drag with its aim puck, snap with memory, cancel, aim time, the latch, the inspect panel, saving and resuming. Sections 5 to 7.
4. **One browser run** (`test/play.mjs`, section 8) at 390 by 844 and at 360 by 640, then the screenshots of section 9. OPEN them with the Read tool. Write in `satellites/imago/NOTES.md` what you saw, and at least three things that are wrong in them. Fix what you can; shoot again only the screens you changed.
5. **The night as a new player meets it.** Play night one by real touch events in a script, slowly, as someone who has never seen it: is the first minute quiet, does the ghost hand show where to throw, is the Usher still on the plain when the first Walker comes home, is there something to throw the Walker at? Tune only `src/sim/nights/n1.js` and the numbers ENGINEERING calls starting values, and write each change and its reason in NOTES.
6. **`tools/bots.mjs`** with the Spammer, the Gardener and the Sleeper of ENGINEERING section 11, for night one. Put their numbers in NOTES. If the Spammer does as well as the Gardener, say so plainly; lengthen the throw recovery only if the handoff's own remedy is needed, and record it.

## Rules of the house
- The simulation never uses floating point, `Math.random`, the clock or the DOM. The page never changes the world except through commands.
- A rule that is not built is a stub listed in `STUBS` that does nothing. Never fake a becoming and never invent one.
- Where the two documents leave something open, choose the simplest thing that keeps "nothing is lost, nothing is copied", write the choice in NOTES under "Decisions the builder made", and carry on. Do not stop to ask.
- Plain words on screen, none over the play area, no exclamation marks, no emoji as art, and the word "AI" nowhere. Touch targets 48 px or more for anything that is tapped (table cells are drag targets and may be smaller).
- One small quiet line "In development, M1" on the screen from one constant.
- Tests wait in simulation ticks, never in wall-clock time. Tap versus drag is decided from event times, never from frames.
- Do not run a test again that has just passed. The browser suite runs once at part 4 and once more at the very end if you changed the page after it.
- Stop by 22:30 UTC whatever state you are in (check `date -u`): commit, make RESUME true, write your report. The machine shuts down not long after.

## Your report (your final message, 30 lines at most)
The commits. What `test/sim.mjs` and `test/fuzz.mjs` say (counts). What you SAW in each screenshot, with full paths under `/tmp/imago-m1/`. The three worst things about the build as a stranger would meet it. The bots' numbers. Every decision you made where the documents were silent. What is stubbed. What you did not reach. And a yes or no: could someone who has never heard of this game get a fish home and throw it, with nobody explaining.
