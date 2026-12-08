# IMAGO M1: builder's notes

## Decisions the builder made (where the documents were silent)
1. A fixture keeps its family. A Thing gains a trait only when its family really changes (Fish -> Plant gives Slick; Tuber -> Potato Vine gives nothing; Nest -> Bone gives Hollow).
2. A lay or bounce aimed past the far row is clamped to the far row, then the placement rule runs.
3. Placement ties "by row then column" are read as ascending row (toward the house), then ascending column.
4. Soil counts whole ticks after landing: a Thing that lands on tick t fires Soil on t + 60 (the landing tick is not a resting tick).
5. A returning fixture (Vine, Doormat, Rib Fence, Nest folding) does not start a fresh resting episode, so it cannot chain into Soil again.
6. A roof throw's Thing rolls off the roof and rests at the door cell (row 0, column 3) by the placement rule, after what the sitters lay.
7. A Thing with no free cell waits as a parcel (owner `parcel`, at its intended cell) and is placed automatically on the first tick a cell frees. A lay with no room does not happen: the Thing stays inside the visitor.
8. A sack throw is refused when 64 Things are on the plain, in flight or in parcels (the handoff's cap).
9. Throws are refused when they would land in dawn (tick + 12 >= 6900). Latch commands work all night.
10. From dawn (6900) to the end of the night (7200) the world is still: one Time step, timed fixtures curl up, visitors become dormant and the shelf is freed, then nothing moves.
11. Movers walk cell centre to cell centre over a 4-neighbour distance field from the door, preferring straight toward the house, then toward the door's column. A mover with no path (or a Slick one) walks straight.
12. An Usher emptied on the plain becomes a husk that stands where it was, with no effect (the signpost is M3).
13. A Nest's small Walker is drawn as an Egg on legs (lineage Egg, Walker). Producers spend the root's brood budget of 12; with none left a producer skips that turn.
14. A walking Thing that becomes a fixture (a Legged Tuber turning into a Doormat) stops on the nearest free cell first. A walking Thing that loses its legs rests where it is.
15. Ushers are hittable from the moment they appear at the far edge (they count as being in the far row).
16. Egg Time ("Something Else") picks one of the five other families and one of four rare traits from the hatch stream.
17. Shown name of the Tuber family is "Potato".
18. A ground fixture (Doormat) forms only on bare soil. A Tuber that comes of age on another Doormat waits, and becomes one on the first tick it stands on bare soil. A walking Thing whose fixture cannot find a cell also waits.
19. The layout keeps a 24 px strip below the tool row for the one line of words, so `view = (H - 2*tray - sill - 24) / 2`.
20. The latch's tap zone is the sill band widened to 48 px (24 px each side of the sill's middle).
21. Tapping a knocking guest lets that guest in (it opens the latch if shut and names the guest). A stranger taps the thing that knocks.
22. The inspect panel opens over the trays, never over the play area; any tap closes it.
23. The ghost hand waits for an Usher on the plain (from second 6 at the earliest) and repeats every 8 seconds until something has been LAID, not merely thrown. The first newcomer run followed a hand that pointed at an empty far row before the Usher came, threw there, and was never shown again.
25. Visitors enter standing in the middle of the far row (z = 7.5 cells), not on its far edge: on the far edge their feet are on the top of the window and they were invisible for the first ten seconds of their walk.
24. `?speed=k` (1 to 8) exists only so scripted browser runs are quicker; it changes how many ticks a real second holds, never what a tick does.

## Tuning (part 5 and 6): every change and why
1. `n1.js`: the second and third Ushers moved from (1350, column 1) and (1800, column 5) to (1140, column 2) and (1800, column 3).
   Why: the bots showed that at the Usher's 103 units a tick only a column 3 Usher can reach the house before dawn; from columns 1 or 5
   the walk is 10 cells (6363 ticks). The handoff says every visitor is timed so it can reach the house by 230 s. Now all three can (the
   Sleeper is sat on three times). The cost: two Ushers inside the first minute (20 s and 38 s) instead of one.

## Round two (the director's rulings after M1), builder two
### Part 1: crossing times
4. Round two: an arrival line carries `cross` (ticks from entering to the door); `visitors.js` measures the path with the distance
   field and gives the whole-number speed `ceil(length / cross)`. Night one is the director's four lines unchanged: Ushers at 20 s
   (column 3, 110 s, speed 149), 80 s (column 1, 80 s, speed 260), 125 s (column 5, 70 s, speed 297), 165 s (column 2, 60 s, speed 310).
   Untouched, they sit at about 130, 160, 195 and 225 s. The scripted first-fish night aims at cells 45 and 31 now (the Usher is faster).
   `tools/bots.mjs` gained a Newcomer bot (the newcomer script's policy in node) and the target measure (see part 6).

### Parts 2 to 5: decisions builder two made
5. The ghost hand counts game ticks (78 ticks a pass, a new pass 240 ticks after the last began), never wall time, so aim time and
   `?speed` cannot change what it teaches. It hides while the player drags. It aims at the cell the visitor will be in 16 ticks later
   (the 12 tick flight plus a beat to let go): the same cell the newcomer script and the bots use.
6. The finger on the sill also stops once anything has come home (not only once the latch was opened), so it is the first guest only.
7. Table pieces: a counter is `min(0.7 cw, 0.92 ch)` across (27.7 px at 360x640, 39 px at 390x844); a visitor's disc
   `min(0.92 cw, 1.2 ch)`. A counter under a visitor's disc slides toward the far edge of its cell (or the near edge, if the visitor is
   farther) until a third of it shows. The visitor disc has two eye dots on the house side, so it reads as facing home. A husk on the
   table is a pale dashed disc with a small signpost. A fixture tile spans its cells (a Rib Fence is one long tile) and carries the old
   upright fixture drawing small inside it.
8. The window's sky strip breaks "depth projects to EQUAL distances on either side of the sill". It cannot be had otherwise: the window
   and table are the same height, and an Usher in the far row needs about 55 px above its feet. The window's rows are now `wch`, the
   table's `ch` (35.6 against 42.4 px at 390x844; 23.2 against 30.1 at 360x640): the same proportion everywhere, x still shared, so a
   Thing is still straight above its piece and the order of depths is the same. ENGINEERING 5 says so; `test/play.mjs` checks it row
   for row. The director may prefer a smaller Usher and a thinner sky: the lever is `FIG_W` in `layout.js`.
9. The far figure squeeze (decision 25's companion fix) is gone: with the sky strip nothing is cut off, so nothing is squeezed.

## Part 4: the browser run and what I saw (2 Dec, 15:20 UTC)
`test/play.mjs` once at 390x844 and 360x640: 23 passed, 5 failed. Shots in `/tmp/imago-m1/shots/`.
- `*-1-first-second.png`: the empty night plain over a blank paper table, the house on the sill, an empty shelf, the sack. Quiet, readable, and EMPTY: nothing on screen says "drag the sack" until the ghost hand at 6 s.
- `*-2-guest-knocking.png`: the Fishplant-Walker stands large at the glass over the house; a second Usher is coming down column 2. The ghost finger beside the house read as a snowman (two paper ovals), not a hand.
- `*-3-shelf-after-homecoming.png`: the Walker on slot 0 with its slot glowing, the latch open (gold line through the sill, the house window open). Good.
- `*-4-inspect.png` / `*-5`: the panel over the trays names it "Heavy Slick Rooting Walker, 2nd generation", traits, "Has been: Fish, then Fishplant, then Walker". Good words.
Wrong, in order of harm:
1. BUG: a tap on the open panel went to the panel, not the game, so the panel could not be closed by tapping it and the next drag from the shelf did nothing (the "lays two" failure). Fixed: a tap on the panel closes it.
2. Ushers in the far rows are cut off by the top of the window (only legs and bulges show), and that is where they spend most of the night. Fixed: a far figure is held to the room above its feet, so it grows as it comes.
3. Far-row miniatures on the table hang over the shelf row (an Usher's legs on the slots). Fixed: miniatures sit inside their cells, clipped to the table.
4. The ghost finger was two ovals. Fixed: a pointing hand with its fingertip on the target.
5. A favicon 404 counted as a page error. Fixed (`data:` icon).
6. Test bug, not game bug: the page saved over my injected save as it unloaded, so "resumes a saved night" failed. Fixed in the test.
Not fixed: the window is mostly empty sky-less plain while the action is in its top fifth; Ushers drawn upright on the table do not read as miniatures seen from above; a Tuber under an Usher on the table is hidden by it.

2. Decision 25 (visitors enter in the middle of the far row) and decision 23 (the ghost hand waits for an Usher and repeats until a lay):
   the first newcomer run followed the hand at 6 s onto an empty far row, the hand never came back, and the Usher then arrived invisible
   (its feet on the top edge of the window, its miniature under the Potato Vine). The newcomer laid nothing all night.
3. `n1.js` again: (600, col 3), (1300, col 2), (2100, col 3). Why: in the second newcomer run all three Ushers were empty by about 110 s
   and the player held a full shelf with nothing to throw at for the rest of the night (82 checks of 82 after that). 2100 is the latest a
   column 3 Usher can start and still reach the house; the first minute now has one Usher for its first 43 s.
   Second newcomer run, before this change (390x844, speed 3): ghost hand at 20.0 s with one Usher on the plain; the potato thrown where
   the hand pointed hit the Usher at 25.1 s; first knock at 62.6 s with all three Ushers still on the plain (rows 5.5, 6.3, 7.4); ghost
   finger shown; tapping where it tapped let the Walker in; first throw back at 65.8 s; 14 homecomings; all three Ushers emptied;
   shelf full at dawn with three guests still waiting at the glass; no page errors.

## Part 6: the bots on night one (`node tools/bots.mjs 5`, seeds 1 to 5, identical every seed because night one rolls no dice that matter)
| Bot | throws | Ushers emptied | sat on the shelf | homecomings | shelf at dawn |
| --- | --- | --- | --- | --- | --- |
| Spammer (a potato at the nearest Usher whenever ready; latch open) | 9 | 3 of 3 | 0 | 7 | 7 of 7 |
| Gardener (one potato per Usher, latch open, oldest shelf Thing first) | 7 | 3 of 3 | 0 | 11 | 7 of 7 |
| Sleeper | 0 | 0 of 3 | 3 | 0 | 0 |
| Sleeper that wakes when sat on and throws potatoes at the roof | 7 | 2 of 3 | 3 | 0 | 0 |

Said plainly: **on night one the Spammer does as well as the Gardener.** Both end the night with a full shelf; the Gardener has more
homecomings (11 against 7) only because it throws its homecomers back and they come home again. The targets in ENGINEERING 11
(Gardener 3 to 6, Spammer under 2) are missed both ways: there are more homecomings than guessed, and spamming costs nothing.
Why: a potato leaves Heavy on what is laid, so every potato hit empties two of an Usher's three Things, and every laid Egg sits on
soil, becomes a Nest and sends three small Walkers home. Nine potatoes are enough to empty night one completely; the Spammer stops
because there is nothing left to throw at, not because of the recovery.
**I did not lengthen the throw recovery.** The handoff's remedy (the 0.8 s recovery) is not what binds: the Spammer made 9 throws in
a 240 second night. A longer recovery would change nothing here. What would: more or fuller visitors on night one, a cost to a missed
potato (a wasted potato already becomes a Potato Vine, which helps), or the shelf's cap of seven mattering. That is a design call for
Stephen and the director, and night one is the tutorial, where a generous night may be right.
The Sleeper: all three Ushers reach the house and sit (after the n1 fix and decision 25). Woken, it empties a sitter with two roof
throws each time and wins the shelf back; the second and third sit together at 6549 and 6573, and it evicts one of them before the
last allowed throw (6887). So the Sleeper loses the shelf, wins it back through the roof, and dawn ends the rest.

## The final browser run (15:44 UTC) and what I saw
`test/play.mjs` after every page change: 29 passed, 1 failed. The failure is the test's own: Chrome asked for `/favicon.ico` while on the
`NOTES.md` page the test visits to plant a save. The game page has a `data:` icon and made no outside or failing request. The test now
ignores console errors from that page; it has NOT been run again since that one-line change.
Shots, `/tmp/imago-m1/shots/` (390x844 and 360x640): `1-first-second`, `2-guest-knocking`, `3-shelf-after-homecoming`, `4-inspect`,
`5-after-second-throw`. Newcomer nights: `/tmp/imago-m1/newcomer/` (390x844) and `/tmp/imago-m1/newcomer360/` (360x640).
What I saw: the knocking Fishplant-Walker stands large at the glass, the sill glows gold, and the ghost hand now reads as a pointing hand
with its fingertip on the sill. After the throw back, the window shows the emptied Usher's signpost, a Legged Fish and a Legged Egg
walking home, and the landing ring. Things still wrong:
1. The Ushers' table miniatures are thin stick figures about 25 px tall at 360x640; hard to find, and drawn upright, not seen from above.
2. The window's lower half is empty for most of the night: visitors walk 160 s at the far edge, so the show is in its top fifth.
3. A small Walker from a Nest is an Egg on legs, a white oval that looks like an egg, not like something coming home.
4. In the window a husk signpost and a walker in the same column overlap and are hard to tell apart.
5. After about 110 s night one is over in practice: the 360x640 newcomer had a Thing on the shelf and no Usher to throw at in 83 of
   its checks, with the shelf full and three guests waiting at the glass at dawn.
Second newcomer run at 360x640 on the final n1: hand at 20.0 s, the Usher hit at 25.1 s, first knock at 62.5 s with two Ushers on the
plain, throw back at 65.6 s, 14 homecomings, all three emptied, no page errors.

## Round two, part 6: the proof (2 Dec, builder two)
`node test/sim.mjs` 18 passed. `node test/fuzz.mjs 200` 200 seeds, 0 failed (fuzz now also draws random crossing times).
`test/play.mjs` once at the end: 36 passed, 0 failed (adds: a whole night with `localStorage.setItem` throwing, and one with the
`localStorage` getter itself throwing, as a sandboxed frame does; Again then starts night one afresh). No page error, no outside request.

### The bots, night one, new lines (`node tools/bots.mjs 5`; every seed identical), beside the old table above
| Bot | throws | Ushers emptied | sat on the shelf | homecomings | shelf at dawn | an Usher to throw at (target 9 in 10) |
| --- | --- | --- | --- | --- | --- | --- |
| Spammer | 12 | 4 of 4 | 0 | 7 | 7 of 7 | 6 of 160 checks |
| Gardener | 9 | 4 of 4 | 0 | 12 | 7 of 7 | 4 of 147 |
| Newcomer (the script's policy in node) | 12 | 4 of 4 | 0 | 17 | 7 of 7 | 12 of 124 |
| Sleeper | 0 | 0 of 4 | 4 | 0 | 0 | - |
| Sleeper that wakes to throw at the roof | 9 | 3 of 4 | 3 | 0 | 0 | - |
Said plainly: **spamming potatoes is still as good as gardening on night one** (both end with a full shelf of seven). No rule changed.

### The target is NOT met, and no arrival lines can meet it
Gardener ends with no tool sat on: met. Sleeper sat on at least twice: met (4). Nine checks in ten with an Usher to throw at: **not met**.
Newcomer by touch: 25 of 122 checks at 390x844, 20 of 122 at 360x640. Why: any player who throws at an Usher empties it in two
throws (a potato leaves Heavy, Heavy lays two), so each Usher lives 1 to 5 s once the player has something to throw. Coverage is then
about (number of Ushers x 4 s) / 145 s, whatever the crossing times. I tried n1 with an Usher every 15, 12, 10 and 8 s from 70 s
(9 to 15 Ushers): the Newcomer bot reaches 21, 27, 36 and 46 per cent, and the board fills (the Spammer makes 141 Things). Kept the
director's four lines as given. What would meet it is a rule, not a timetable: fuller Ushers, a lay of one, or Heavy not doubling on
night one. That is the director's and the owner's call.

### What I saw in the shots (`/tmp/imago-m1b/newcomer-sheet-390x844.png`, `newcomer-sheet-360x640.png`; singles in `newcomer/`,
`newcomer360/`; play shots in `shots/`)
1. Second 5: warm dusk sky over a dusk-brown plain, the hand dragging up from the sack toward the middle of the table with a potato.
   It reads as "drag from here". The potato rides 50 px above the fingertip, so it is not obvious the hand is carrying it.
2. First Potato Vine (9.7 s): the potato counter cross-fading into a tile in column 3, the vine in the window. Small but clear.
3. First lay (31 s): the lilac Usher disc in the far row with two pips, the Fish counter's rim peeking out under it, the missed
   potato beside it; in the window the Usher stands whole under the sky strip, nothing cut off.
4. First knock (68.5 s): the Fishplant-Walker large at the glass, the sill glowing, the finger tapping; the Usher halfway down with
   the Doormat's three tiles in front of it.
5. Shelf after homecoming: the Walker in slot 0, the slot gold, the latch line open. Good.
6. Second 150: three signpost husks (pale, behind), two Fishplant-Walkers walking home, a small egg-walker with its crack and eyes,
   a Nest tile, six on the shelf. Busy but readable at 360x640; counters are 27.7 px there.
7. Dawn: warm sky, shelf full, seven guests at the glass (three drawn, four dots), the Again button.

### The three worst things still wrong
1. The night's pace: after each Usher is emptied (seconds after it arrives) there is nothing to throw at; 80 per cent of the checks
   after the first homecoming have a full or filling shelf and an empty plain, and seven guests wait outside at dawn.
2. Yesterday's Doormat is still drawn the first builder's way: flat yellow boxes standing upright in the window, and an "L" on the
   table that says nothing. It is the one Thing that is not yet a piece or a tile.
3. The window is now shorter in depth than the table (decision 8): the mirror the handoff promises is proportional, not equal.
   It reads fine in the shots, but it is a change to a promise and the director should rule on it. Also: the Again button covers
   tool slots 5 and 6 at dawn, and the hand's ghost potato floats above the fingertip instead of in it.

## Round three (director's rulings, builder three, 2 Dec)
1. The nine-in-ten target is withdrawn; no rule changed. The proportional mirror is accepted (one line at the top of ENGINEERING 5).
2. Night one has seven Ushers (`src/sim/nights/n1.js`): 20 s col 3 110 s; 75/1/80; 100/5/75; 122/2/70; 142/4/65; 160/3/62; 172/1/56.
   All reach the house by 228 s (the Sleeper is sat on by all seven). `node test/sim.mjs` 18 passed; fuzz not run (only n1 changed).
3. The bottom strip `FOOT` grew 24 to 56 px so the 48 px Again button ("Dawn. Again", full width less 12 px) covers no slot. The
   play area is 16 px shorter for it (view 225 px at 360x640, 309 at 390x844).

### The bots, night one, seven Ushers (`node tools/bots.mjs 5`; every seed identical)
| Bot | throws | Ushers emptied | sat on the shelf | homecomings | shelf at dawn | an Usher to throw at |
| --- | --- | --- | --- | --- | --- | --- |
| Spammer | 21 | 7 of 7 | 0 | 7 | 7 of 7 | 12 of 160 checks |
| Gardener | 17 | 7 of 7 | 0 | 17 | 7 of 7 | 9 of 147 |
| Newcomer (the script's policy in node) | 20 | 7 of 7 | 0 | 25 | 7 of 7 | 19 of 121 |
| Sleeper | 0 | 0 of 7 | 7 | 0 | 0 | - |
| Sleeper that wakes to throw at the roof | 21 | 7 of 7 | 7 | 0 | 0 | - |
Targets that stay: Gardener never sat on (met), Sleeper sat on at least twice (met, 7). Still: an Usher lives seconds once found,
so "something to throw at" rose only from 12 to 19 checks in 121 for the Newcomer; the Spammer still ends with a full shelf.

### Round three: the newcomer night by touch at 390x844 and what I saw (`/tmp/imago-m1c/newcomer-sheet-390x844.png`)
Hand at 4.0 s, first throw 6.6 s, first lay 30.8 s, first Doormat 59.4 s, first knock 68.0 s, 21 throws back, all seven emptied,
no page errors; an Usher to throw at with a Thing on the shelf in 48 of 115 checks (was 25 of 122 with four Ushers).
`test/play.mjs` once at the end: 36 passed, 0 failed. `node test/sim.mjs` 18 passed.
1. Second 5: the ghost potato sits in the hand's fingertip all the way up; it reads as carried. It is small (20 px).
2. The Doormat: in the window a thin flat yolk mat lying across three cells, ink rim, a fringe at each end, a small dial with two
   hands; on the table three square yolk mat tiles with fringes and a dial each. First try (hands at twelve and three, no dial)
   read as the letter L again, so the hands now sit on a paper dial at ten past ten.
3. Dawn: "Dawn. Again" fills the bottom strip under the tool row, no slot covered; the count tab "+15" is ink on paper, readable.
### Still wrong
1. Pace, the other way now: at dawn 15 guests wait at the glass and the shelf has been full since about 150 s. Seven Ushers make
   more Things than seven slots hold; the newcomer throws back as fast as it can and still drowns.
2. In the window the mat's dial is small and a Thing standing on the mat hides it; in the far row the mat is a 6 px yolk line.
3. Second 150: on the table a column of five counters slid against each other reads as a pile, not as pieces in cells.


## R1, the 3D window (the director, 2 Dec 2026, evening)
What was built: `src/view3d/` (shader.js, window3d.js), hooks in main.js (render, feed, the `skip` and `cmd` test hooks), and
`V.win3d` switches in draw.js so the 2D layer leaves the window clear and keeps the sill, table, trays, aim puck and hints.
- **Forms** (shader.js, one function each, 8 m cells, everything 1.3 times "house sized"): Tuber, Fish, Plant, Egg, Bone;
  Potato Vine, Nest (its eggs count down), Rib Fence, Tree; the Usher on stilts with one bulge for each Thing inside and a
  lantern; the husk as two stilts, an empty drawer and a flag; any body on stilt legs for walkers and guests; Yesterday's Doormat
  as a mat with an hour ring on the ground. Every Thing keeps an eye whose iris colour is its mark (12 colours).
- **A becoming is a blend** of the old and new form over 0.95 s with a pouring wobble (`becoming` map fed from the `become` events).
- **Marching:** resting Things are bounded by their own cell, so a ray evaluates one cell at a time and steps cell to cell;
  movers are bounded by spheres. `gD` is the distance to a real surface; the cell wall is only a stepping limit.
- **Light:** dusk, then a blue night lit from behind the window with the house's own warm light on the near plain, then dawn;
  the Ushers' lanterns light what is near them. Far cliffs, a far spoon and the egg moon are painted on the sky.
- **Camera:** from above and behind the house, 41 degrees tall; the board's far edge is at about 44 % of the window's height and
  the horizon at 83 %. The nearest half row is under the bottom edge; guests stand there with their heads in view.
What I SAW (software renderer on the build box, 390 by 844, full sharpness; shots were in /tmp/imago-r1/q1): the dusk plain
with the ruled seven by eight; at night an Usher with its lantern, laid Things, a plant on legs walking home with a long shadow,
husks with red flags, egg-walkers, the house light pooling at the bottom. Wrong: figures are small (40 to 60 px tall) because
the action happens in the far rows; a Potato Vine reads as a teal mound, not a vine; the 2D sill band looks flat against it;
a fish laid far away is a small teal shape. NOT seen: any phone. The frame rate on a real graphics chip is unknown.
Proof (2 Dec, about 20:15 UTC): `node test/sim.mjs` 18 of 18. `test/play.mjs` on the flat window (`IMAGO_QS='&flat=1'`) 36 of 36. With
the 3D window on, the suite's real drag at the Usher missed on this box, because software drawing gives about one frame a second
and the Usher walks on between touch events; a separate real touch drag with the 3D window on (sack to the middle of the table)
aimed cell 24, threw once and the potato landed there, and scripted gardener nights through `__imago.cmd` laid 21 and brought 19
home with no page error. So on this box the suite proves the rules on the flat window and a few direct checks prove the 3D one.
- **The close shot at the glass (added 20:30 UTC):** the first time each Thing comes home, a round inset at the bottom of the
  window shows it close, lit warm by the room against the blue night, for 3.6 s: it looks at you, down at the sack (1.1 to
  2.7 s), at you again, and leans on each beat of its knock. Second pass of the same shader (`uPort`, `uPort2`, `uVP`; scissor
  and viewport), so it costs nothing when not showing. `?shot=1300` holds it at that age for stills. Seen at 0.6 s and 1.3 s:
  the bulb, its eye, the leaves cut by the rim, the egg moon behind. Weak: the eye is small in the circle; the iris colour is
  hard to see when it glances down; only the body and legs are in it, no hat or traits yet.


## Sound, first version (builder of the sound, 2 Dec 2026, evening; branch `imago-sound`)
Nobody has heard any of this. Every voice is a synthesised stand-in for the owner to replace or direct; no audio files.

**Where it lives.** `src/audio/score.js` decides what sounds (pure, runs in node). `src/audio/sound.js` plays it (Web Audio) and
draws the speaker. Four marked lines in `src/main.js` (see RESUME). Sound reads the state and the events and writes nothing back.

**Decisions.**
- **Mode: D dorian** (D E F G A B C) for the Kitchen. Minor enough for a strange night, and the raised sixth (B) keeps a climbing
  chain from sounding sad, which suits "nothing dies, only changes". Notes are mode degrees from D4.
- **Family homes** (degrees from D4): Tuber -7 (D3, played two octaves lower as a thump), Walker 0 (D4), Plant 2 (F4), Bone 3 (G4),
  Fish 4 (A4, played an octave up as glass), Egg 7 (D5). Registers are apart on purpose so the six voices do not mask each other.
- **Contacts are steps of the mode above the Thing's current note:** Soil +2, Water +1, Light +4, Wind +3, Time +1, Press -1.
  A return (a fixture curling up) goes back to the family's home. A chain folds down an octave past 10 steps above home.
  Night one's proof chain: the Fish laid at A4, Soil to C5 (Plant), Time to D5 (Walker): A, C, D, a rising phrase.
- Each Thing's current note is the score's own memory (`plan` returns a new one), kept even while muted so a chain stays a tune.
- **Motif:** one note per beat of `thing.knock` (L long, S short, the picture's 380/180 ms and 60 ms gaps); pitches from an FNV hash
  of the id and knock, steps of -2 to +3 in the mode, never the same note twice running. 200 Things: 196 distinct, 0.02% equal pairs.
- **Timing:** a quiet transient at once; the pitched voice on the next sixteenth if that is within 60 ms, else at once. The grid
  is 84 bpm plus 9 per walking visitor, at most 120 (tempo follows pressure).
- **Cap:** at most six melodic orders a tick (by importance: the home motif, then becomings and lays, then stubs and steps), same
  voice and note in one tick grouped into one, a little louder. `sound.js` also drops a melodic voice while six are sounding.
- **Knocks** follow the guests list, not the knock event: the first three guests (the ones the flat window draws) tap their motif
  on the TOP of each lean of the picture's `knockLean` (a quarter into each beat: 95 ms into an L, 45 ms into an S), every 3600 ms
  shifted by id x 977 ms, mapped to audio time through `getOutputTimestamp`. Drones duck to 0.3 under each tap.
- Crossing the sill: the motif's notes sorted low to high, an octave up, 130 ms apart. Dawn: drones hush, one held chord D3 A3 E4 G4 A4.
- Visitor: a low D2 drone from its arrival; emptied (husk or evicted) it glides up a fifth and fades.
- Output: master 0.7, a compressor (-8 dB, 20:1, 2 ms) and a tanh soft clip that can never pass 0.88.
- Nothing before the first touch (the context is made on the first pointerdown; pointerup and touchend retry the resume for phones
  that grant it only on release). Mute in `localStorage imago.mute.v1`, in try/catch; muting suspends the context. Hidden page:
  suspended. The speaker: a 48 px target at the right end of the bottom strip, hidden while Again shows; its touch goes no further.

**Proof (2 Dec).** `node test/score.mjs` 6/6. `node test/sim.mjs` 18/18 (no sim file touched). `flock ... node test/sound.mjs`
(server on 8995, `&flat=1`, seed 1, speed 2): 18/18, no page error. A potato at the Usher, the homecomer knocking with the latch
shut for 300 ticks, latch opened, it lands on the shelf and is thrown back (two lays, the Usher emptied). Recorded 30.3 s from an
AudioWorklet on the master output:
- peak **0.773** (under 0.9);
- voices played: tick 9, thud 5, fish 2, plant 1, tuber 3, walker 4, tap 6, drone 1, motif 3, egg 1, resolve 1; the live cap dropped 1;
- each voice rendered alone offline at the note it played, share of energy in its band: tuber 100% (30-220 Hz), fish 100%
  (500-4000), plant 88% (200-1400), walker 99% (400-3000), egg 100% (500-6000), tap 100% (450-6000); bone (not triggered that
  night, rendered separately at G4) 99.9% (250-1000);
- knock: 6 picture beats (read from draw.js's own function), 6 taps scheduled (worst 0.4 ms off); onsets heard in the recording
  5 to 6 ms after the beats (worst 6.2 ms, limit 30). The first run used a ScriptProcessor recorder and read about 100 ms late:
  that was the recorder's own buffering, not the sound;
- before the first touch, with a visitor on the plain: no audio graph, 0 orders;
- mute: context suspended, master 0, 0 new orders, peak 0 in every block recorded after; remembered after a reload.
- Looked at (`/tmp/imago-sound/390-on.png`, `360-muted.png`, `360-dawn.png`): the speaker sits right of the dev line and
  covers nothing; muted it shows a cross; at dawn it is gone and Again has the strip.

**Weak, or unheard.**
- Nobody has listened. The patches were tuned by numbers only; the plant's bow and the bone's breath are the likeliest to sound cheap.
- The 3D window draws up to five guests; the sound knocks for the first three only.
- The speaker glyph is small (about 18 px in its 48 px target) and pale, and sits on the edge between the brown strip and the dark
  band below it, as the dev line does.
- The first knock cycle after a guest arrives can start mid-motif (the picture's cycle is a clock, not the arrival).
- No separate sliders, no captions for warning sounds (handoff accessibility list); no squatter or warning sounds beyond a thud.


## Sound, third pass (the sound builder, 3 Dec 2026, 13:33 to 14:40 UTC; branch `imago-sound34`)
Nights three and four. Every decision in `src/audio/score.js` (pure, node-tested), every voice in `src/audio/sound.js`. No change to
`main.js` and nothing in the sim or the views. Nobody has heard any of it.

**Decisions.**
- **"Ends on the new Thing's home note"** is read literally: the last onset of every Press and Water becoming is the new family's
  home (Walker to Egg and the Excuses D5, Yolk Sun D5, Salt G4, Tongue F4, Apology D3, Trouser Fish A4, Lifeboat D5, Bloom F4,
  Breath D3, Coral G4, Coat A4), and the score's memory note for the Thing is set to that home, so the next contact steps from it.
- **The Finger** (`fingerOrders`): `thump` a sine G2 to D2 over 0.33 s, 30 ms attack (no click), 0.34, with a triangle an octave up
  through 260 Hz (what a phone speaker can play) and a 180 Hz puff. 120 ms later `creak` (a 26 to 38 Hz pulse train rung through a
  Q14 band at the pressed family's home note, the family BEFORE the press), 0.09. Changed nothing: the thump at 0.26, 0.23 s, no
  puff, no creak. `knuckle` 0.035 on the tick the finger is ready again (only after a press this session heard).
  Press becomings start 0.2 s after the press, after the creak.
- **Press rows** (`pressBecoming`): fold = the walker's steps, a triangle gliding D6 to D5, a round sine D5 (0.16); Yolk Sun = F#5
  then D5 slow (0.6 s attack), a major third (chromatic: the sun is the one bright thing in the dorian night) and while each shines
  a faint hum of the same third (0.008, `suns`, two at most); Salt = five grains (a 5 kHz tick and a sine at 4x the note), 45 ms
  apart, panned over its cells, the last on G4; Tongue = a sine F3 to F4 with a wet band sweep, then a pop; The Apology = F3 D3,
  F3 D3 at half level (0.13 then 0.07); the Excuses = B4 C5 D5, small square voices through a low-pass, panned -0.6, 0, 0.6.
- **The Twins**: a twin's phrase is four degrees hashed from the pair's lower id; the left twin plays it, the right twin plays the
  negated degrees (upside down around D4) one beat (four sixteenths) later. Their drone: left D2, right A2, a bare fifth; the A is
  0.4 Hz sharp (it beats) while both halves walk or sit, in tune once one is emptied. `reach` = a noise intake (700 to 2300 Hz)
  and the first phrase note with the note two degrees up; a reach by a twin whose twin reached within 30 ticks is the ANSWER:
  the same pair mirrored (falling). `reachNone` = the intake alone. `letGo` = the pair falling. Captive: its family's home an
  octave down, a triangle through 300 Hz, 0.02, in the drone bus. `arch`: a band-passed whoosh panned from the column left to the
  column landed. `hold`: the held visitor's drone through a duck node at 0.5 until `heldUntil` (any visitor), plus one low sigh.
- **The Glass**: `pour` a sine gliding up with a 22 Hz glug, 0.07. Rain is ONE bed for every rain falling (`rainBed`): band-passed
  noise and a looped buffer of 55 synthesised drops a second, 0.024 (0.03 first: the knock stood only 9.4 dB over it), panned to the mean of the rains' columns; two rains never
  double it. It fades with a 0.1 s time constant on the frame that sees no rain. Ting (glass, D6, 0.025) on the tick the glass is
  full again after a pour (not for a Bent glass). `drink`: three swallows A4 G4 F4, 0.26 s apart.
- **Water rows**: Trouser Fish = a glide, then plucks G4 A4; Lifeboat = round D5 with a 1.6 Hz tremolo, `drift` a small creak,
  `pickup` (boat) A4 then D5 "aboard"; Bloom = C5 A4 F4 opening downwards (soft, a breathy band on the top), `smell` one breathy
  sigh; Potato's Breath = a 1.6 s exhale (noise low-pass 1600 to 260 Hz over a D3 sine), then the cloud's hiss (0.006, two at
  most); Coral = a glassy tick at G4 (played two octaves up), `coralGrow` a degree higher for each cell, `coralLay` a tiny glass
  note; Fish in a Coat = a rustle and a muffled fish (through the dull bus); `uncoat` a rustle and a fish voice, one per Fish as the
  sim lets them out; the coat off = a rustle. `glassFish` a fish ping.
- **The Tide** (`tideVoice`): noise through a 380 Hz low-pass, its level swinging 0.1 to 1 of 0.05 every 4 s (the low-pass opens
  with it), panned to its middle column; one faint triangle (0.007) per family it carries, through 700 Hz; a family leaves when its
  last one is laid. Husk: the wash closes to 90 Hz and fades in about a second while a still D3 (sine with a soft octave) swells in
  and fades over about 3 s: the pond. All of it on the drone bus, so it ducks under knocks.
- **Bed vs knocks**: everything continuous that is new (rain, the Tide, suns, breaths, captives) goes through the drone bus, which
  already ducks to 0.3 under every knock tap.
- **Fixed on the way**: the Moth Choir's pan read the visitor's fixed-point x as a column, so every choir sat hard left or right;
  `panOf` reads both.

**Proof (3 Dec, 14:00 to 14:13 UTC, final code).** `node test/score.mjs` 24/24 (10 new). `test/sound.mjs` (server on 8995, flat
window, real graph) now runs in two holds of the lock: `SKIP34=1` (the first two passes) 26/26 and `ONLY34=1` (new section 10) 15/15,
no page error. Section 10, seed 1, speed 2: nights one and two by jump (silent, no graph); a Walker, an Egg and six Bones/Plants put
on the plain by the test (`world.js newThing` + `place.js restAt` in the page: the plain is empty on night three otherwise).
- press the Walker: walker D4, fold D6 to D5, round D5, thump, creak D4; the knuckle once at readyAt; press the Egg: sun F#5 D5,
  thump, creak D5. The thump is scheduled 39 to 47 ms after the tick that pressed (that is the output latency of the context;
  from the COMMAND it is 44 to 63 ms, because a command waits for the next frame's tick, which is the game's and not the sound's);
- a crowded minute of night three (a throw every 2 s at the twins first, a press every 8 s): the Twins reached (1 intake, 10 twin
  notes), whooshes 9, grains 15; peak **0.75 to 0.77** over four runs;
- night four: the first Tide's water sounds; a pour two rows in front of it; a knock played through the live graph while it rains
  and the Tide walks, against the drone bus recorded raw (×0.7 for the master): **+20.2 dB before it, +20.1 under it, +26.5
  after** in 450-6000 Hz (an earlier run with rain at 0.03 read 9.4 dB before: the bed varies with the Tide's swell, which is why
  the rain came down);
- rain bed 0.0035 rms while it falls, under 3% of that **345 to 385 ms** after the rain ends;
- a crowded minute of night four (throws every 2 s, a pour whenever the glass is full): peak **0.745 to 0.786**;
- mute: context suspended, peak 0.

**Weak, or unheard.**
- Nobody has listened. Likeliest to sound cheap: the creak (a pulse train through a band), the Excuses' square voices, the Tide's
  wash (plain low-passed noise; it may read as wind, not water).
- The thump's fundamental (98 to 73 Hz) is below what a phone speaker plays; on a phone only its octave triangle and puff are heard.
  On headphones it may be too big. Listen to it first.
- Not reached by the browser run: drink, glassFish, coat/uncoat as a pair, drift, pickup aboard, smell, coralLay, The Apology
  holding a visitor, two suns or two breaths at once, two rains at once (all are proved in node only). The Twins' answer (a second
  reach within 30 ticks) and letGo were not seen in the browser run either.
- The knock check uses one knock played by the test, not a guest's own knock: no homecomer knocked during the rain.
- Potato's Breath is common on night four (11 to 16 exhales a crowded minute; the Tide wets many Tubers): 1.6 s each, 0.09. If
  night four sounds like sighing, this is the lever.
- `skip(n)` while awake still plays a burst (the test uses it once, to end night three).


## Sound, fourth pass (the sound builder, 3 Dec 2026, from 22:43 UTC; branch `imago-sound56-dec03`)
Nights five and six. Every decision in `src/audio/score.js` (pure, node-tested), every voice in `src/audio/sound.js`. No change to
`main.js` and nothing in the sim or the views. Nobody has heard any of it.

**Decisions.**
- **The gust** (`gustOrders`, `gustBed`): on the tick it starts, an `inhale` (noise through a band rising 500 to 1800 Hz, 0.12 s,
  0.05), then ONE bed for every gust blowing (band-passed noise whose band wobbles at 3.1 Hz so it gusts unevenly, 0.016: under the
  rain's 0.024), its pan following each gust's head along its cells (a Bent gust's two heads average to its middle). Two gusts at
  once: the same level. Off with a 0.08 s time constant on the first frame with no gust. On the drone bus, so it ducks under knocks.
- **Wind on a Thing** (`wind`): a `lift`, a breathy band on the Thing's current note with a sine sliding up a step to it, 0.035;
  three a gust at most, and three a tick (a gust down a full row is one breath, not seven; until 4 Dec the cap was only per tick,
  so a Thing walking onto the line while the gust still blew made a fourth lift: the score now remembers each gust's lifts). **Bent breath**: a breathy A4 then G#4, a semitone out of
  the mode on purpose (sour).
- **Wind's six becomings** (`windBecoming`), each ending on the new Thing's home note: Rolling Spud = a rumble then the Tuber's D3;
  Flying Fish = a glide up into the Fish's A4 ping; Tumbler = three loose wooden knocks then the Walker's D4; Runaway Button = two
  plucks falling into the Egg's round D5; The Whistling Finger = a whistle on G5 then the Bone's G4; Forwarding Addresses = a paper
  flutter then the Plant's F4. A landing's own change (a Flying Fish or a Tumbler coming down as an Egg) is silent there: it is heard
  as the landing.
- **Flight** (`glideOrder`, `landedOrders`): a glide sounds for its whole flight (its length counted in ticks from the distance, 15
  ticks a cell, turned into seconds at the real tick rate), panned from where it rose to where it lands, and is stopped by its
  landing: roll = a low rumble stepping 8 times a second; glide = a whistle rising over the flight; tumble = an uneven run of wooden
  knocks; seed = a tiny falling pluck. `landed`: a soft pat and the family voice on its home note (0.18), so a gust that moves
  several Things plays a phrase of their homes. Forwarding Addresses: the three seedlings land walking down to the Plant's home
  (A4, G4, F4 for three; the last is always F4), the envelope flutters on `addresses`.
- `sail`: a creak and a filled sail (noise opening 300 to 1400 Hz). `gustHit`: the visitor's drone shaken for 0.6 s (its level
  between 0.45 and 1, its pitch +-35 cents), through a new gain in each drone so it never fights the Apology's duck.
- **The whistle**: A5 then D6, clear (a sine with a little vibrato and breath). A stopped visitor (`v.lookUntil`, also a Shadow
  Twin's look) holds its drone on one note: an Usher's two saws go to unison, the Twins stop beating, The Weather drops its fifth
  and its carried notes, The Creditor repeats its first note. Back when it walks on.
- **The Weather**: noise rung through two narrow bands (Q 25) at D3 and A3, a breathy fifth, breathing at 0.23 Hz, 0.05; what it
  carries faint inside (the Tide's code: one triangle per family carried, 0.007). `weatherTell` (two seconds before the gust): a
  rising breath that waits one second and ends on the gust (counted in ticks).
- **The clock** (`tockOrders`): a wooden tock for each Thing in the row, 0.12 s apart, left to right, D3 E3 F3 ... rising; the
  Things' own Time steps are then silent (heard as the tocks; their notes in the score still move). An empty row: one tock. Bent:
  `sorry` = the last tock (C4) answered by E4 then D4, sung; the row turning back = the same tocks backwards (the last first, high
  to low). Wound again: one `tic`, 0.03.
- **The jar**: `jarIn` a glass lid (a small glass note D6 and a low thunk); what it keeps hums an octave down through 300 Hz at
  0.006 while kept (one jar, so one at most); a throw from the jar: a pop.
- **The Creditor**: its drone is A3 G3 F3 D3 over and over, each note 1.26 s long swelling exponentially and cut in 20 ms (the
  envelope backwards), 1.4 s apart, 0.035, over a D2 sine. `credit`: a coin (three bright partials) on the Thing's note a step LOWER
  than before, and the Thing's note in the score steps down too (it walks the tune backwards; under its home - 3 it folds up an
  octave). Its Time step is heard as the coin, not as a family note.
- **The Appetite**: the ordinary drone with its filter chewing (260 Hz, Q 4, swept +-140 Hz at 0.7 Hz), 0.1. `eat`: a gulp and the
  eaten Thing's home note sliding down an octave as it fades. `insideOut` (always on Salt): a wet slide down, the Salt's hiss, then
  each family it carried, low to high (three at most). `well`: a hollow drop and two fainter echoes; a throw that falls in makes no
  thud. `wellBack`: the drop backwards (each echo swelling and cut, rising) and the Thing's voice on its home note. `eyesOpen`: two
  tiny high pings. The Bent sack: a muffled rattle (seven dull knocks under 600 Hz).
- The Bent clock's own `bent` is silent (the sorry speaks for it).

**Proof (3 Dec, 22:55 to 23:20 UTC, final code; the box at load average 11 to 16 on two cores the whole time).** `node test/score.mjs`
34/34 (10 new: the gust and its bed, lifts capped at three and the sour Bent breath, the six Wind rows each ending on home, a real
gust moving a Fish, a Walker and a Tuber with every landing on its home note (the Flying Fish lands on the Egg's D5), the seedlings
walking down to F4, the whistle and the held drone and The Weather's tell, the clock's tocks rising and running backwards with the
one tick when wound, the jar, The Creditor's coin a step lower each time, The Appetite's eat / inside out / well / well back, bells 5
and 6). `test/sound.mjs` (server on 9010, flat window, real graph), two new holds of the lock:
- `N56=5`: first run 9/10, second 9/10. Nothing before the first touch (no graph). Every new voice rendered alone offline: peaks
  0.003 (tic) to 0.18 (hiss). **The gust's breath scheduled 39.9 ms after the tick that blew on the first run, 52.9 ms on the
  second** (it is already put at the audio clock + 5 ms; the rest is the frame's own lateness on a box at load 13: FAILED once,
  written down, not rerun until green). The bed: 0.0058 rms at the top, under 3% of that **310 to 324 ms** after the gust ended.
  A knock during a gust against the LOUDEST 2048-sample window of the whole drone bus (beds, drones, the gust) over a second:
  **+16.9 dB and +15.7 dB** in 450-6000 Hz. Crowded minute (from 30 s: throws every 2 s, the breath whenever ready): The
  Weather, 11 breaths, Spuds 8, Tumblers 5; **peak 0.757 and 0.747**; mute silent.
- `N56=6`: 7/7 (after two test fixes: the jumped nights leave the shelf bare, so the test puts a Fish on it; the jar's throw waited
  for the hand). Tocks D3 E3 F3 G3 A3 B3, 0.12 s apart, left to right; the jar's lid and its hum; crowded minute (the Creditor at
  30 s, the clock whenever wound, the jar thrown half way): coins 11, tocks 10, gulp 1, the pop and the well's drop; **peak 0.744**
  (0.730, 0.741 on the two runs before); mute silent.
- The plots (`/home/codespace/lw-drafts/imago/sound56/night5-crowded-minute.png`, `night6-crowded-minute.png`, opened): the peak
  of every 2048 samples over the game minute. **Night five peaks at 11.1 s (0.747): a throw landing on a visitor (thud D2 at 0.5)
  with a Fish (A4) and a Plant note on the same instant**; the gusts (green marks) never make a peak. **Night six peaks at 19.3 s
  (0.744): the same, a landing thud with a Tuber and an Egg, two knock taps just before.** The new voices sit well under both: the
  mix's loud moments are still the first pass's thud and family notes. Wrong in the plots: peak per block, not loudness (a busy
  stretch and a single hit look alike); no second marks on the time axis; night five's minute ran 43 s, not 30, at that load.
- **The earlier passes on this box tonight:** `SKIP34=1` 24/26: the knock taps 45 ms off the picture's beat and the hands' swells
  off their falls. **The untouched base commit (4b8e39adf, served the same way) fails the same two, worse (taps 55.8 ms), plus a
  third**: it is the load, not this pass. `ONLY34=1` first failed at once on base and here alike: since night six's build the seeded
  Walker has walked off its square before the press (the test now presses where it is); after that 13/15: the knock-in-rain check
  ran after the rain had stopped (`raining false`; the knock stood 19.4 dB over the bed anyway) and the rain's fade read 825 ms
  (the bed switches on frames; frames were slow). Neither touches code of this pass; rerun both halves on a quiet box.

**Weak, or unheard.**
- Nobody has listened. Likeliest to sound cheap: The Weather's bottle (noise through Q 25 bands may whistle thin rather than
  breathe), the Creditor's reversed swells (a pulse every 1.4 s for a whole walk may nag), the rumble's 8 Hz stepping.
- Proved in node only, never seen in the browser: the whistle holding a drone on one note (`droneHeld`, `dbg.held`), the gust's hit
  ruffling a drone, `sail`, a Bent breath's sour turn, `sorry` and the backwards tocks, `insideOut`, `wellBack`, `eyesOpen`, the
  Bent sack's rattle, The Weather's tell in the page, two gusts at once on the live graph.
- The gust's 50 ms is met with no margin on a loaded box (see above). The sound has no lever left: the event arrives with the frame,
  and nothing can be scheduled before the audio clock's own now.
- A Thing with a long Wind chain lands with its home note every time: on a windy night every landing of a family plays the same
  note (by the brief: "ends on the home note"). If night five sounds samey, let a landing keep the Thing's chain note instead.

**The two reds of 4 Dec, settled (the sound builder of the two reds, 4 Dec 2026, from 01:28 UTC).** On a quiet box night five read 9/10
(4 lifts) and night six 6/7 (no pop); both had passed on the busy box the night before. One was the game, one was the test.
- **Night five, 4 lifts: the GAME was wrong.** The design is three lifts at most in one gust; the score capped them per tick (per
  `plan()` call). A gust lives 15 ticks and whatever walks onto its line meanwhile touches Wind a tick later. The test seeds a
  second Walker at cell 36, one row under the gust; a node replay of the test (seed 1, nights one to four skipped) shows it
  walking onto row 4 seven ticks into the gust when the gust comes 30 to 39 ticks after the seeding, and not otherwise. How many
  ticks pass there is the page's own time (the offline renders of 17 voices run in between), so a busy box missed the window.
  Fix: the score remembers each live gust's lifts (`mem.gustLifts`, by gust id, forgotten when the gust ends) and keeps the
  three-a-tick cap. `score.mjs`: the gust case brings a Thing onto the line a tick later (red before: one more lift; green).
- **Night six, no pop: the TEST was wrong.** At k 15 the crowded minute throws from the sack, then read `throwReadyAt` at once
  and threw from the jar. A command is only queued until the next tick, so on a quiet box (round trips under a frame) the test
  read the hand of the previous throw, queued both throws for one tick, and the sim applied the sack's and refused the jar's
  (hand not ready). The jar stayed shut with its Thing safe inside: nothing lost, nothing to pop. Node replay: both in one tick,
  jar still full, pop 0; the jar a tick later, pop 1. Fix: the test waits one tick before reading the hand, and logs the hand
  read at once against after a tick, and the jar after its throw.
- **Seen, not fixed:** `api.command` checks a command against the state before its tick, so two throws queued in one frame both
  say yes and the second is refused silently at the tick (no shake). A thumb cannot do that through the token row; a test can.
  The night-five test still needs the gust within about 70 ticks of the seeding (by then the row's Things have walked off and
  the whistle and flutter checks would fail); it is about 30 today.
- **Proof (4 Dec, 01:35 to 02:08 UTC, final code, server 8993, one run at a time inside the lock):** `N56=5` 10/10 three times
  (load at the start 1.98, 3.82, 3.94; the gust 42.5, 45.8, 40.7 ms; three lifts each time; run two met the very case of the red,
  the Walker from cell 36 tumbling in seven ticks late, now with no lift); `N56=6` 7/7 three times (load 5.52, 2.80, 1.88; the
  hand read at once 1744, a tick later 1804, every run: the old test would have thrown into the same tick each time; the jar
  empty after its throw, one pop). Crowded-minute peaks: night five 0.809, 0.742, 0.780; night six 0.741, 0.749, 0.739.
  `node test/score.mjs` 34/34. Night five's 0.809 is the highest peak yet (a Tuber, a thud and two knocks in 0.4 s), under 0.85.

# M3: a crowded minute (builder of M3, 2 Dec 2026, late)

## Decisions the builder made (where the handoff was silent)
1. Guest clock: a guest's `gArr` is the tick it joined the queue. Bored from +600, out of patience at +1050; a mischief guest then
   shows its tell for 60 ticks and acts at +1110. The night's one big rudeness is spent when the TELL starts, so two guests running
   out of patience together cannot both be rude. Guests can be let in during the tell (that stops the mischief).
2. Only real mischief spends the rudeness. A guest with no mischief (a plain Walker: the handoff's table has no row for it; a Fish or
   Plant with legs, stubs) walks back at +1050 without a tell.
3. "Walks back onto the plain and rests": it is placed by the placement rule from the door cell (row 0, column 3), with a fresh
   resting episode, and is **parked**: a parked Thing does not walk even with legs. Parking ends when it changes form (or is
   thrown). So a parked Walker sits down as a Sitter (Plant) on Soil, and, leaving Walker, keeps Legged and walks home again later.
4. Which mischief, in this order: holding a passenger at a full shelf, unpack; an empty Spare Room, let itself in; then by family
   (Egg hatch, Bone rattle, Tuber sack). A Spare Room facing a sat-on shelf only walks back.
5. Egg: hatches by its own Time row (the hatch stream, the one allowed dice) and goes to the BACK of the queue with a fresh Polite clock.
6. Bone: "the nearest visitor walks toward the house for 3 s" is read as: the walking visitor nearest the door (Manhattan, ties by
   id) walks at double speed for 90 ticks (they always walk toward the house). The Rib Fence settles in row 0 by the placement rule
   from the door cell but never on or over the door cell itself, so a mischief can never wall the house off.
7. Tuber: which of the next five potatoes has legs is fixed, not rolled: the (1 + id mod 5)th sack throw from now. The sack's inspect
   panel says it (part 7).
8. Spare Room: it takes the slot of the Thing it tucks inside itself, so a full shelf stays full and nothing is lost. Default point
   is the lowest slot holding a Thing that is not itself a container; `point` must name such a slot during the tell. With nothing to
   point at it takes a free slot, else walks back.
9. Hollow unpack: the payload joins the back of the queue (Polite); the Hollow Thing then walks back like any guest.
10. Hollow gets a passenger the way the Spare Room does: a WALKING Hollow Thing (it needs legs) with a free slot picks up the resting
    Thing on the cell it walks over. The handoff gives Hollow a slot but no way to fill it; this is the simplest one, and it is what
    gives night one a real path to the "Hollow at a full shelf" mischief. Neither picks up a fixture or another container (a Spare
    Room, or anything Hollow), so no container is ever inside a container.
11. A passenger is let out by the placement rule from the container's landing cell, after the lays and the bounce (roof throw: from
    the door cell). A container that stops being one (a Spare Room that sits down as a Sitter, a Hollow trait pushed out, a container
    turned fixture) lets its passenger out at the end of that tick, from its own cell.
12. A Spare Room that ages again does nothing (it is already that form). Its name with traits drops "The": "Heavy Spare Room".
13. **Night one's canon changed under this rule, said plainly:** the first homecomer of the first-night proof becomes a Walker at
    tick 1272 and walks; Walker + Time (720 ticks, walking counts, ENGINEERING 3.4) fires at 1992, 30 ticks before it knocks. So the
    first Thing home on night one is now The Spare Room, not a Walker. Not changed by me: the lever is the Walker's age delay or
    "walking does not age"; the director's call.
14. The Previous Version copies the traits the fixture's Thing carries (a Bone fixture with no traits copies "no traits"): the
    copy replaces the resting Thing's traits outright. It fires on the first tick of the episode, in step 4 before Soil, and never
    for a walker passing over. It forms only on bare soil, like the Doormat. Packing permanent fixtures at dawn is still not built.
15. No path: the marked fixture is the first blocking fixture on the visitor's straight route to the door (down its column, then
    along row 0). If the house is still cut off after one fold, it warns again and folds the next: one at a time, 2 s each.
16. A folded fixture curls back into its return form (a Rib Fence is a Bone again, a Tree a Plant) and waits as a parcel marked
    `dusk`. Parcels marked `dusk` (tokens, and arrivals past the 64 cap) are placed by the old parcel rule only during dusk (ticks 0
    to 599), so nothing folded tonight comes back tonight. The night chain does not exist yet, so in practice they wait to the end.
17. A mover standing on a cell that a blocking fixture has just covered steps off onto the neighbour nearest the door. A Slick
    mover still walks straight through blocking fixtures (it was so in M1; the handoff's Slick).
18. Signpost: "within half a cell" is Chebyshev distance from the husk's point at most U/2. Turned, the walker walks straight away
    from the house along its column at its own speed (Heavy and vines still slow it), stopping at the far edge or before a blocking
    fixture; it can pick up a passenger on the way. Then it carries on home by the field. It remembers each husk that turned it.
19. The Bent shelf bends on the first eviction from the shelf (a dawn that ends a sitting is not an eviction). The cycle runs from
    then on, sat on or not, swapping empty slots too (a step is a step, so it stays predictable). A drag that started from a slot
    whose contents swap mid-drag throws whatever is in that slot on release: not guarded.
20. **How the next move is shown (flat trays):** the two slots of the next swap each carry a gold bar along their bottom that fills
    over the 20 s, and a gold hook arcs from one slot's top to the other's, brightening as it comes. The eighth slot is drawn as a
    piece of shelf board in the tool row's column 5 (until now an empty dashed outline), hung from the shelf by a bent bracket, so
    the seven slots stay on their columns. The 3D window does not draw the shelf. A Spare Room's tell rings the slot it points at.
21. Words for "where": inside the Usher (", sitting on the shelf" if it sits); inside the Spare Room on the shelf / on the plain /
    , walking home; waiting at the glass (polite | bored | up to something); waiting for a free cell; folded away until dusk;
    waiting until dusk: the plain is full; in the air; on the shelf, slot n; walking home; turned round by a signpost; waiting for a
    way home; resting after its visit. A Thing simply resting gets no line.
22. "Active Things" (the 64) are those on the plain, in the air, or waiting for a free cell. Tokens and arrivals parked for dusk do
    not count, so they cannot keep the sack refused. A lay past 64 still happens (the visitor shrinks): the laid Thing goes straight
    to a dusk parcel. A Nest or Tree birth past 64 is born into a dusk parcel. Visitors past 12 live (walking or sitting) wait as
    plain records in `S.visitorParcels` (count in the event); unpacking them at dusk waits for the night chain.
23. A Tree's "three a night" and a Nest's "three in total" are counted on the Thing (`produced`), so folding a Tree and growing it
    again does not reset its count. There is no next night yet, so the Tree's nightly reset is not written.
24. `split(S, parent, fam, n)`: each child costs one from the parent's root budget; children keep that root, so splits of splits
    share it; with the budget spent the split stops and says `brood`.

## The crowded minute (`node tools/crowded.mjs`; `--quiet` for the summary and the ledger only)
Arranged at the start of the visit (tick 600): a full shelf of seven, a Legged Egg guest already 33 s at the glass, three Bones on
row 1 (Rib Fences two seconds later: the house walled off), a Walker about to turn Spare Room with a Fish on its way, and an Usher
crossing in 30 s. The player keeps the latch shut, throws potatoes onto the roof while the Usher sits, then opens the latch and names
the Spare Room. Seconds after the visit began: Egg's tell 1.7, it hatches on the sill 3.7 (Something Else, back in the queue);
the walker waits for a way home 2.1; the Spare Room picks up the Fish 7.8; the Usher's warning 5.0 and its squeeze 7.0 (the
Rib Fence in its column folds into a token); it sits on the shelf 32.9; evicted by roof throws 35.0, the shelf comes back Bent and
the Spare Room is let into slot 8 with its passenger the same second; the first swap 55.0. Ledger at 60 s (20 Things, 20 born):
- shelf 8: #1 to #7 (the seven) and #12 The Spare Room in slot 8, holding #13 Heavy Fish ("inside the Spare Room on the shelf");
- plain 7: #9 and #11 Rib Fences, #17 Heavy Nest, #8 Legged Hollow Loud Tree (the hatched Egg walked back and took root), 3 potatoes;
- glass 3 (#15, #16 Walkers, #21 a small Walker; all polite); dusk token 1 (#10, "folded away until dusk"); none lost, none copied.

## The bots with moods (`node tools/bots.mjs 5`, seeds 1 to 5, the seven-Usher night one), beside the round-three table
| Bot | throws | emptied | sat | homecomings | shelf at dawn | bored | mischief (seed 1) | walked back | at the glass at dawn |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 21 | 7 of 7 | 0 | 8 | 7 of 7 | 21.4 | 1 (Spare Room tucks a shelf Thing) | 17.2 | 5.4 |
| Gardener | 17.4 | 7 of 7 | 0 | 18 | 7 of 7 | 12.8 | 1 (Spare Room) | 9.0 | 7.8 |
| Newcomer | 20.6 | 7 of 7 | 0 | 26 | 7 of 7 | 15.4 | 1 (Egg hatches) | 11.0 | 9.2 |
| Sleeper | 0 | 0 of 7 | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| Sleeper, wakes for the roof | 15 | 5 of 7 | 5 | 0 | 0 (8 slots: Bent) | 15.2 | 0 | 10.0 | 10.6 |
Said plainly: **moods did not change the shelf at dawn**: every player who throws still ends with seven of seven. What they changed
is the glass: guests no longer pile up for ever. The Newcomer ended round three with 15 at the glass; now 9.2, because 11 a night
run out of patience and walk back onto the plain, where they take root (Sitter), become fixtures or walk home again. Exactly one
mischief a night for every player who lets Things home (the cap does its job); for the Spammer and Gardener it is usually a Spare
Room letting itself in and tucking a shelf Thing inside itself, because **night one's homecomers are now mostly Spare Rooms** (see
decision 13). The woken Sleeper evicts 5 Ushers and gets a Bent shelf, but never opens the latch, so 10.6 wait outside at dawn.
The woken Sleeper is sat on 5 times, not 7 as in round three: the last two Ushers were 0.1 and 0.5 cells from the door at dawn. I did not trace why; most likely they were slowed crossing what now piles up by the door (roof potatoes turned vines, and the guests who walked back there). Seeds now differ slightly (the hatch stream
is drawn on the sill).

## Browser (2 Dec, about 20:42 UTC)
`IMAGO_QS='&flat=1' node test/play.mjs` once: 36 passed, 0 failed (shots in /tmp/imago-m3/shots). A separate look at the Bent
shelf (`/tmp/imago-m3/bent-390.png`, zoom `bent-trays-zoom.png`, 390x844, state set by hand for the picture): the eighth slot is a
brown board in the tool row's column 5 with its bracket, holding the homecomer; the gold hook from slot 7 to slot 8 and the two
filling bars say which two trade next. Tapping the eighth slot: "Heavy Slick Rooting Spare Room, 2nd generation / On the shelf,
slot 8." What is wrong in the picture: (1) the Spare Room is about 20 px tall in its slot and its new belly door is a speck;
(2) the eighth slot sits among the tool outlines and could be read as a tool, not a shelf slot; (3) an old homecoming glow stays
on slot 1 after its Thing moved (the glow is keyed to the slot number, not the Thing). The 3D window was not looked at: I did not
touch it, and guests' moods, tells, the no-path warning and folds have NO picture yet in either window (events only).

## Still wrong, or not built
- Tells are events with no drawing (except the Spare Room's pointed slot ring). The handoff wants every tell visible 2 s ahead.
- The no-path warning and the marked fixture are not drawn; nor is a folded token, a parked guest, a turned walker.
- Night one's first homecomer is a Spare Room now (decision 13); the first-night proof test was changed to say so.
- Parcels past 12 visitors and dusk tokens never come back, because there is no next night yet.
- The Fish and Plant guests' mischief, Gentle and Rude, the other Bent tools: STUBS.

## Fuzz (2 Dec, 21:07 UTC)
`node test/fuzz.mjs` 1000 seeds (now the default), new mix: `point` among the random commands, every 5th seed 14 extra Ushers (past
12), every 7th seed three Bones on row 1 (the house walled off). First run: 999 passed, seed 730 failed "container #28 holds
container #43": a Spare Room holding a passenger sat down as a Sitter, and before the end-of-tick spill a Hollow walker picked it up,
passenger and all. Fixed (a Thing holding a passenger is never picked up) with a sim test; second run 1000 seeds, 0 failed, 883 s.
Events seen over the 1000 nights: bored 2127, tell 31, mischief 30, walked back 1944, pickup 2837, release 1213, copy 1293, warn 210,
fold 152, walker no-path 8, turn 501, bent 277, swap 1058, unpack 3. **Never reached by the fuzz: point, tuck (the Spare Room's
mischief), the Tuber's sack and its Legged potato**: the night's one rudeness is nearly always spent first by an Egg. Those are
proven only by the sim tests (M3.1) and, for tuck, by the bots (Spammer and Gardener).

## After M3, the director's pass (2 Dec 2026, 21:40 UTC)

**The first homecomer is a Walker again.** The M3 builder found that night one's first Thing home had become The Spare Room: a Thing laid by a potato is born Heavy, walks at half speed, and from the far rows took more than a Walker's 24 s to reach the door. The handoff's first-night proof has a Walker knock. `WALK` went from 1311 to 1638 (0.6 to 0.75 of a cell a second); the proof test now checks that the door, if it ever grows, grows after the first homecoming. sim 36/36, fuzz 150 seeds clean after the change (the builder's 1000 were before it), play 36/36 on the flat window. The bots' table in this file was measured at 1311: the shelf at dawn is still 7 for every thrower at 1638; the rest was not measured again.

**The 3D window knows the new Things.**
- **The Spare Room** keeps a wooden drawer in its belly with a brass knob (form code + .25: pulled out, it is empty; + .4: pushed home, a raised panel with a keyhole, it holds someone). It works on every body a Walker can wear; on a Bone it hangs under the spine.
- **The Previous Version** is a pale stone slab let into the ground with what it copied scratched on it (`uCellB.z` = 2; Yesterday's Doormat stays 1).
- **Guests show their mood**: a bored one shifts and bobs, one that is up to something shakes and hops. A Tuber, an Egg and a Bone now turn their eye side to lead (the legs keep striding forward), so guests at the glass look in at you; a Fish and a Plant stand three quarters on.
- Not drawn in 3D yet: the tell's target, the no-path warning and squeeze, a folded fixture, a husk turning a walker round, and the Bent shelf (that one lives on the trays).

**What I saw in the staged shots** (`/tmp/imago-r1/stage-*.png`, a Spare Room, a Walker, a Previous Version and three guests set by hand near the glass): the drawer reads at once on a potato and in the close shot; on a Plant body out on the board it is a speck, so past the second row a Spare Room and a Walker look alike; the slab reads as a pale slab, its scratches do not read as a copy of anything; the Fish at the glass leans nose down; the potato's eye is small beside its drawer.



# M4: yesterday arrives (builder of M4, 2 Dec 2026, late; brief `docs/briefs/M4-yesterday-arrives.md`)

## Part 0: the woken Sleeper sat on 5 times, not 7 (traced, `/tmp/imago-m4/trace0.mjs`, seed 1 at WALK 1638: now 6 of 7)
A fair result, not a bug: the woken Sleeper's own roof potatoes land on the door cell, root into Potato Vines and halve every visitor crossing them
(the last Usher spent 414 of its 1680 ticks slowed, plus 61 waiting to squeeze a Rib Fence); it ends 0.3 cells from the door at dawn.

## Decisions the builder made (where the handoff was silent)
1. **The week.** `{k:"next"}` is heard only once the night is over (tick 7200) and night < 7; the call that applies it ticks nothing.
   The tick starts again at 0; every timer kept as a tick (settle, slow, turn, a producer's next drop, the Bent shelf's next swap) is
   moved back by 7200 so it means the same thing. Guests who waited outside start the new dusk Polite (`gArr` 0, no tell). The night's
   one rudeness is spent afresh. Ids never restart.
2. **Dormant visitors do not return** (the brief's ruling; the handoff is silent). They stay in `S.visitors` as `dormant`, with their
   Things still inside them (owner `in`), so nothing is lost; they are never drawn. Arrivals that waited past 12 visitors
   (`S.visitorParcels`) are dropped at the next night: no Thing was ever made for them.
3. A **folded fixture** comes back at dusk as its return form (a Rib Fence as a Bone) to its first cell if free, else the nearest by
   the placement rule (M3 decision 16 unchanged), and becomes a fixture again by its own contacts.
4. **Dusk unpacking respects the 64.** Dusk parcels come back only while fewer than 64 Things are active; the rest wait for the next
   dusk (handoff 4.10 "arrivals wait as parcels"). Without this, night three of the week bots held 127 Things on the plain.
5. **Brood budgets are per night** (handoff 4.10: "12 extra descendants per night"): reset to 12 at `next`. A Tree's three a night
   reset too; a Nest's three are three in total (handoff 5), so its count carries.
6. **The lamp** is a tool token: `{k:"lamp", cell}` from night 2 on, any cell, any phase but dawn, never while sat on. It is not a
   throw and is never recorded. Where the lamp stands is `S.lamp.cell` (-1 before the first placement). A sat-on lamp lights nothing.
   Evicted, it stays on its cell, Bent. Dawn ending a sitting does not bend it (as the shelf, M3 decision 19).
7. **Light fires like Soil**, once per exposure: a Thing on the plain (resting or walking, not a fixture) standing on a lit cell fires
   its Light row; leaving light clears the latch; becoming does not. Moving the lamp is a fresh deliberate use: everything in the new
   patch gets a new contact even if it was lit. A Thing that already changed this tick fires the next tick. Lantern Fish light
   computed at the start of the step, so a new Lantern lights its neighbours from the next tick (no chain inside one tick).
8. **Egg + Light** ("hatches on purpose, with all its traits") keeps every trait and, as every family change does (M1 decision 1),
   gains Egg's own trait Hollow on leaving Egg. So a lamp-hatched Walker is a container. Say if "all its traits" should mean "and no new one".
9. **The Watcher** shows a visitor's stack when a resting Watcher (Tuber variant) is in the visitor's row: `v.seen` = the Watcher's id.
10. **Lantern Fish**: an `occ` fixture (not blocking) for 600 ticks, lights its cell and the four beside it, returns Fish.
11. **Chalk Line**: a `ter` fixture three cells along its row (like the Rib Fence's span), 600 ticks, returns Bone. A walking Thing
    that touches it (any Thing with legs, not visitors) follows it along the row to the end farther from the door's column (ties:
    the higher column), then goes home; once per walker per line; it lets go before a blocking fixture or when the line ends.
12. **The Moth Choir's walk.** "Toward the lamp's column": outside that column and above row 0 it follows a distance field to the
    nearest cell of the lamp's column; in the column it walks down it and along row 0 to the door (the door field). No lamp on the
    board: the door field. It squats on arrival at the door.
13. **The Moth Choir's timing.** A lamp can move, so its speed is set for its LONGEST possible walk: to the far edge column and back
    along row 0 (`(max(col, 6-col) + 3 + 7) cells + half`). Every line can then reach the house by 230 s wherever the lamp is (a test
    checks lamp nowhere, column 0, column 6). Cost: with the lamp near its own column it arrives well early.
14. **Solid only where light falls.** A Moth Choir standing on an unlit cell is not hit by a throw (or an echo): an event `through`,
    the Thing lands on the cell as if nobody were there. Its `v.solid` is set each tick for the views.
15. **The echo log.** An entry is written when a throw command is accepted, before the Thing leaves its slot: `{throwId, tick, cell
    (-1 roof), roof, source "shelf"|"sack", snap}`; `snap` is family, variant, traits, generation, lineage, mark and knock. A passenger
    is not in the snapshot (it would be a second copy of a Thing that exists). Only throws at tick 6840 (228 s) or earlier count
    (handoff 8: "the last throw that counts for tomorrow's sky is at 228"); later throws still happen, unrecorded.
16. **Committed at dawn** (tick 6900): `S.sky = S.draft; S.draft = []`. Night 2 reads night 1's sky (hands only); night 3 reads
    night 2's, and so on: nights 4 to 7 echo the night before them the same way.
17. **The echo's fall** is made and lands in the same tick as the recorded tick (step 1, before other flights), so "same second" is
    exact; the throw it copies landed 12 ticks after its own recorded tick. An echo keeps the original's mark and knock (the view
    fades it because `echoOf` is set). It is an impact: it lays, it bounces, it lets a passenger out, it is hit-through by moths in
    the dark. A roof echo is an impact on every squatter and rests at the door cell.
18. **An echo that cannot fall does not happen.** When 64 Things are already active it is not made at all (event `echoHeld`); no
    Thing exists, so nothing is lost. This is the simplest reading of "past that, arrivals wait" that does not hand the player a
    free Thing outside any impact. It matters a lot, see the bots.
19. **Save schema 2.** The save is the whole state, so the night, the sky, the draft, the lamp and the Bent lamp ride in it. A save of
    another schema (or a broken one) starts a new week (`resume`); a save at the end of night 7 starts a new week too.
20. **Flat views.** No clock face exists in the flat build, so "the night's number by the clock" is "Night n" at the left of the
    bottom strip. The lamp token lives in the tool row's column 1 from night 2 (the Bent shelf's eighth slot is column 5). The hand
    of the room above is a dark palm with four fingers and a thumb that slides across the flat window from the upper left to the
    target over the 60 ticks, fainter on a rehearsal night; its shadow grows on the target cell.

## For the 3D window (state and events the views can read without recomputing rules)
- `S.night` (1 to 7). `S.over` at 7200; then `{k:"next"}` starts the next night; event `night {n}` on that call.
- `S.lamp = {cell, bent, movedAt}`: `cell` -1 when not on the board. `S.tools.lamp.sat` = ids of Moth Choirs sitting on it (it
  lights nothing then). `lampCells(S)` and `litMap(S)` / `litAt(S, cell)` from `src/sim/index.js` (lamp, Lantern Fish, streetlamp husks).
- A visitor's `kind`: `'usher'` or `'moths'`. For moths `v.solid` (true only on a lit cell this tick). `v.seen` = id of a Watcher in its
  row (show the stack inside), else 0. A Moth Choir husk (`state 'husk'`, `kind 'moths'`) is a streetlamp.
- Events: `hand {cell, roof, at, rehearsal}` 60 ticks before an entry (cell -1 for a roof throw); `echo {id, of, cell, roof}` the tick an
  echo falls (then the usual `land` with `echo: true`); `echoHeld {of, cell}`; `through {visitor, id}`; `lamp {cell, bent}`;
  `bent {tool: 'lamp'}`; `follow {id, line, to}` and `chalkEnd` (Chalk Line); `become` with `contact: 'Light'`.
- A Thing with `echoOf` > 0 is an echo (draw its mark faded). Fixtures: `fix.effect` `'light'` (Lantern Fish, floats), `'chalk'`
  (Chalk Line, a `ter` fixture three cells along a row).
- The 3D window was not touched and was not looked at. It does not know the Moth Choir (it will draw it as whatever it draws for an
  unknown visitor type), the lamp, the lit cells, the hand or the Chalk Line.

## The echo proof (`node tools/echo.mjs 1`: seed 1, the Newcomer bot with the lamp, three nights; ten lines of 23)
```
night 2: tick  cell  from   what was thrown (#id)                 | night 3: tick  cell  what fell (#id, echo of)
         120   24    sack   Potato, gen 1 (#34)                   |         120   24    held: 64 Things already on the plain
         630   52    shelf  Legged Slick Bones, gen 3 (#16)       |         630   52    held: 64 Things already on the plain
         675   52    shelf  Legged Hollow Shadowed Fish, gen 2 (#3|         675   52    held: 64 Things already on the plain
         1665  51    shelf  Legged Hollow Shadowed Fish, gen 3 (#3|         1665  51    held: 64 Things already on the plain
         2745  50    shelf  Legged Egg, gen 2 (#39)               |         2745  50    held: 64 Things already on the plain
         2790  50    shelf  Slick Rooting Spare Room, gen 2 (#20) |         2790  50    held: 64 Things already on the plain
         2835  50    shelf  Hollow Slick Rooting Spare Room, gen 3|         2835  50    held: 64 Things already on the plain
         3330  54    shelf  Slick Hollow Walker, gen 2 (#50)      |         3330  54    Slick Hollow Walker, 2nd generation (#156, of #50), hit 1, 1 laid
         3375  54    shelf  Slick Rooting Legged Sitter, gen 3 (#2|         3375  54    Slick Rooting Legged Sitter, 3rd generation (#157, of #29), hit 1, 1 laid
         3420  53    shelf  Legged Slick Bones, gen 5 (#16)       |         3420  53    Slick Bones, 5th generation (#158, of #16), hit 1, 1 laid
```
Every night-3 fall sits on the tick and the cell of a night-2 throw, as a new id with `echo of` the original. Held lines are the
64 cap (decision 18): on this run 12 of 23 echoes fell and 11 were held (the first eleven, while the plain was full). A fall can differ
from its snapshot because it lands on tonight's board: #158 lost Legged and #174 became a Watcher (a Previous Version copied traits
onto it, the lamp lit it) in the same tick it landed; #165 landed in the lamp's light and became a Lantern Fish.

## The bots across three nights (`node tools/week.mjs 3`, seeds 1 to 3, mean; every thrower also uses the lamp on nights 2 and 3)
| Bot | night | throws | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (held at 64) | lays by echoes | most Things active |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 46 |
| Spammer | 2 | 12.3 | 3 | 2.3 | 0.7 | 7 of 7 | 0 | - | - | 64 |
| Spammer | 3 | 0 | 0 | 4.7 | 0 | 7 of 7 | 0 | 0 (12.3) | 0 | 64 |
| Gardener | 1 | 17 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 19 |
| Gardener | 2 | 21.3 | 6 | 0 | 16.3 | 3.7 of 7 | 0 | - | - | 70 |
| Gardener | 3 | 21.3 | 6 | 0 | 20.7 | 7 of 7 | 8 | 6 (15.3) | 4 | 68 |
| Gardener, spams night 2 | 2 | 20 | 5.3 | 0.7 | 0.7 | 7 of 7 | 1 | - | - | 64 |
| Gardener, spams night 2 | 3 | 18.7 | 6 | 0 | 16.7 | 7 of 7 | 2.7 | 0 (20) | 0 | 69 |
| Newcomer | 2 | 22.7 | 6 | 0 | 21.7 | 7 of 7 | 7.7 | - | - | 57 |
| Newcomer | 3 | 22 | 6 | 0 | 22.3 | 7 of 7 | 1.7 | 10.3 (12.3) | 8.7 | 68 |
| Sleeper | 1 / 2 / 3 | 0 | 0 | 7 / 6 / 6 | 0 | 0 | 0 | 0 | 0 | 0 |
(The "spams night 2" Gardener's night 1 is the Gardener's. Night 2 visitors are six: three Ushers, three Moth Choirs.)

**Said plainly: throwing potatoes as fast as possible on night 2 makes night 3 harder, not easier.** Every potato stays on the plain
(a Vine, then a potato, then a Doormat), so the Spammer reaches the 64 cap during night 2; from then the sack is refused, and on night 3
it cannot throw at all (0 throws), is sat on 4.7 times, and none of its 12 recorded throws falls: the sky is held by the same cap. A
Gardener who spams only night 2 records 20 throws and gets 0 echoes on night 3 (all held), against 6 falls and 4 lays for the Gardener
who gardened. So "a panicked night is tomorrow's potato storm" does not happen here: the panicked night fills the plain and the storm
never comes. **The design question this raises, for the director:** the 64 cap is binding for every player by night 3 (most active
Things 57 to 70 for every thrower), and it swallows much of the sky (the Newcomer: 10 of 23 fell). Options: echoes do not count
against the cap; potatoes that become Doormats curl back into nothing at dawn; or a held echo waits as a dusk parcel. Not changed.
Also seen: the Spammer and Gardener empty only 3 to 6 of night 2's six visitors; the Moth Choirs are hard to hit (solid only in the
lamp's patch, and the bots move the lamp onto them every half second, which also steers them).

### Shadow Twin (built last)
21. **Walker + Light = Shadow Twin** (8 s): the Walker does not change; its shadow (`S.shadows`: `{of, x, z, until, met}`, not a Thing,
    owns nothing) stands up in the mirrored column (6 - its column) at the Walker's row and walks toward the house at Walker speed.
    A walking visitor whose cell it meets stops for 90 ticks (`v.lookUntil`, event `look`), once per shadow. One shadow per Walker
    at a time. Flat view: a dark standing silhouette in the window, a dark disc on the table. For the 3D window: `S.shadows`.

## Browser (2 Dec, about 22:05 UTC)
`IMAGO_QS='&flat=1' node test/play.mjs` once: **44 passed, 0 failed** (36 old + per size: Next night beside Again at 48 px; Next
night leads to night 2 with every Thing and the shelf kept; the plain intact a moment later; the lamp token dragged from the tray to a
cell). Shots in `/tmp/imago-m4/shots/`. The "plain intact" check is weak at seed 1: only one Thing was resting at dawn (the rest
were on the shelf, at the glass or inside dormant visitors), so it compared 1 of 1. The sim test M4.1 is the real proof.
Opened `/tmp/imago-m4/shots/390x844-6-night2-lamp.png` (night 2, tick 2061, lamp on cell 37, one Moth Choir lit, one rehearsal hand
due). What is wrong in it:
1. The hand of the room above is a dark blob cut by the top-left corner of the window, a third of the way along its path; it does
   not yet read as a hand reaching for a cell, and on a rehearsal night it is faint enough to miss. Its shadow on the target is not
   visible at this moment.
2. The lit patch in the window is a flat pale rectangle laid over three rows, so it reads as a card floating on the plain, not light
   on the ground; on the table the wash is so faint on the paper that the patch is hard to find.
3. The Moth Choir in the window is a small pile of white wing pairs, about the size of a potato: it reads as seeds or rice, not a
   singing cloud. On the table its disc is the Usher's disc with four pips; nothing says moth.
4. The lamp in the window is small (about 25 px) next to the Usher, and its glow is lost in the wash.
The 3D window was not run or looked at (the brief keeps it to the director).

## Fuzz, M4 (2 Dec, 22:18 UTC)
`node test/fuzz.mjs` (300 seeds by default now; each seed plays THREE nights, `next` at each dawn, `lamp` and refused `next` in the
random mix; the old invariants after every tick of the first and the resumed run; every night-3 fall must match a night-2 entry by
tick, cell and original id; no entry falls twice; every entry either falls or is held; save at a random tick of a random night,
load, finish: same hash): **300 seeds, 0 failed, 864 s**, run once on the final code. 42795 Things made, 3127 lays, 4118 homecomings.
Seen: echo 330 (falls checked), echoHeld 2627, hand 21857, through 4799, lamp 30444. The fuzz throws at random much faster than any
player, so its plains are full by night 3 and nearly nine echoes in ten are held: real falls are proven mostly by M4.4 and the bots.
An earlier 300-seed run was stopped twice, on purpose, to fix the dusk cap and to add Shadow Twin; it had shown no failure.

# Everything comes home (the director's ruling, 2 Dec)
Built by the rules builder, 2 Dec, late. (1) At dawn, after timed fixtures curl up and before the Time step, every plain potato
resting on the plain (Tuber, no variant, no traits, carrying nothing, not a fixture) rolls home: owner `{k:"sack"}`, kept in
`S.sack` (ids, oldest first); `S.sackHome` is how many came home at the last dawn (event `rollHome`). A throw from the sack hands
out the oldest of them (event `sackOut`, same id, mark, knock, lineage, generation) before it makes a new potato. (2) An echo
always falls at its second: `echoHeld` is gone. (3) A throw is never refused for the cap. In both, the impact happens (visitors
lay, roofs are hit, passengers get out); then, if 64 OTHER Things are active, the thrown Thing or echo waits as a dusk parcel
(`why:"full"`) instead of resting. Save schema 3 (`sack`, `sackHome`); schema 2 saves start a new week. The sack's panel says
"12 potatoes came home last night."; `whereOf` says "in the potato sack".
Proof: `node test/sim.mjs` **59/59** (R.1 three tests, R.2, R.3, R.5, and the old "the 64 cap refuses a sack throw" turned into
"the 64 cap never refuses a throw"; M3.8 now counts 3 dusk parcels, the thrown Fish among them).

## Decisions the builder made
1. **"Oldest" is the lowest id** (the Thing made first), not the one that came home first. The sack is kept sorted.
2. **What a potato keeps in the sack:** everything that makes it a Thing (id, mark, knock, generation, lineage, age, root). Its
   place is cleared (cell, walking target, `follow`, parked) and all four latches are cleared (Soil, Water, Light, Gust), so it
   comes out as a fresh rest would have it; landing gives it a fresh episode as any throw does. Its generation is kept, so a
   potato that came home through the door (gen 2+) keeps its wider footprint when it is thrown again.
3. **Only a potato RESTING in the world rolls.** One in the air at dawn is impossible (no throw lands after 6900), one waiting as a
   parcel (dusk or not) does not roll: it is not on the plain. One walking cannot be plain (it would have legs).
4. **"At the cap" when it lands** = 64 active Things NOT counting the lander itself (a flight already counts as active). The
   placement rule still applies below the cap (no free cell: an ordinary parcel, as before).
5. **The sackOut potato and the Tuber guest's souvenir:** the countdown counts potatoes from the sack, old or new; the Legged one
   may be an old potato (it gains Legged and so will never roll home again).
6. **`test/invariants.mjs` is not mine to change**, so `test/sim.mjs` and `test/fuzz.mjs` wrap it: every id in `S.sack` once,
   owned `sack`, off the plain; no Thing owned `sack` outside it; then the shared invariants over everything else (a sack potato
   that were also on a cell, shelf or flight fails there, its owner being wrong). Worth folding into invariants.mjs later.
7. `parcelStep` now takes the active count once per tick (it was once per dusk parcel; with throws never refused the parcels
   pile up). Same behaviour.

## The bots across three nights again (`node tools/week.mjs 3`, seeds 1 to 3, mean; every thrower uses the lamp on nights 2 and 3)
"Refused for the cap": a throw the bot wanted while its arm was ready, the night not ending and no tool sat on. "Active at dusk":
at tick 600 of that night, after the dusk parcels came back. "Rolled home": at the dawn that ends that night (in the sack after it).
| Bot | night | throws (counted) | refused for the cap | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (became parcels) | lays by echoes (visitors emptied) | throws that became parcels | potatoes rolled home at dawn (in the sack) | active at dusk | most Things active |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0 | - | - | 14.7 | 2 (2) | 42.7 | 65 |
| Spammer | 3 | 23 (23) | 0 | 6 | 0 | 0 | 7 of 7 | 0 | 25 (25) | 21 (6) | 22.7 | 0 (0) | 64 | 65 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 |
| Gardener | 2 | 22 (22) | 0 | 6 | 0 | 16.7 | 7 of 7 | 9 | - | - | 2.7 | 0 (1) | 10.3 | 64.7 |
| Gardener | 3 | 18 (18) | 0 | 6 | 0.7 | 4.3 | 0 of 7 | 0 | 22 (22) | 19.7 (6.7) | 17.3 | 0 (0) | 64 | 65 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 1.3 | - | - | 7 | 1 (1) | 10.3 | 65 |
| Gardener, spams night 2 | 3 | 15.7 (15.7) | 0 | 6 | 0 | 2.7 | 0 of 7 | 0 | 25 (25) | 21 (6) | 15 | 0 (0) | 64 | 65 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 |
| Newcomer | 2 | 23.3 (23.3) | 0 | 6 | 0 | 22.3 | 7 of 7 | 15.3 | - | - | 0 | 0.7 (1.7) | 4.7 | 47.7 |
| Newcomer | 3 | 22 (22) | 0 | 6 | 0 | 21.3 | 7 of 7 | 8.3 | 23.3 (13.7) | 18 (3.7) | 6.7 | 0.7 (1.3) | 51.3 | 65 |
| Sleeper | 1 / 2 / 3 | 0 | 0 | 0 | 7 / 6 / 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
(The "spams night 2" Gardener's night 1 is the Gardener's. "Most Things active" counts the plain and the air, so a few throws in
flight show as 65. Beside M4's table: the Spammer throws 23 on night 3 instead of 0, echoes fall 25 of 25 instead of 0 of 12.)

**Said plainly.**
- **Does a panicked night two now make night three a potato storm?** Yes, on the visitors. The Gardener who spams night 2 records
  25 throws and all 25 fall on night 3 (M4: 0 of 20). They make visitors lay 21 times, and an echo's lay is the one that empties 6 visitors (all
  6 emptied that night). But they do nothing to the plain: the plain is already at 64 at night 3's dusk, so every one of the 25 echoes
  does its impact and then waits as a dusk parcel. The plain after is the plain before, plus 40 to 80 Things waiting for dusk.
- **Does a careful night two give free artillery?** Yes, and about as much: the Gardener's 22 throws fall as 22 echoes, 19.7 lays,
  6.7 visitors emptied by echoes. The Newcomer's 23 fall, 18 lays; 14 of its 23 wait as parcels. So the storm is now the same
  size whatever night two was like; panicking only buys a bigger storm by the number of throws (25 against 22).
- **Is anyone ever unable to throw?** No. 0 refused for the cap, for every style on every night (M4: the Spammer threw 0 on
  night 3). The cost moved: on night 3 a thrower's own throws become parcels too (Spammer 22.7 of 23, Gardener 17.3 of 18), so
  what the Gardener throws from the shelf does not walk home that night (homecomings 4.3, shelf 0 of 7 at dawn).
- **Most Things active, per style per night:** Spammer 46 / 65 / 65; Gardener 19 / 65 / 65; Gardener who spams night 2
  19 / 65 / 65; Newcomer 11 / 48 / 65; Sleeper 0 / 0 / 0. Active at dusk on night 3: 64 for every thrower but the Newcomer (51).

## Still at the cap on night three: what fills the plain (`node tools/week.mjs 1 Spammer`, seed 1, night 3, tick 600)
64 active, sack 2, 54 dusk parcels:
18 Walker / The Spare Room (walking) · 15 Bone / The Previous Version [Hollow] · 6 The Previous Version [Heavy Slick] ·
5 The Previous Version [Heavy Hollow] · 3 Yesterday's Doormat · 3 Tree [Legged] · 2 Watcher · 2 Bones · 2 Spare Room [Legged
Rooting] · 1 Tree · 2 Potato with traits · 1 Doormat with traits · 2 Bones · 1 Nest · 1 Egg.
The "Gardener, spams night 2" bot (seed 1) the same way: 22 Previous Versions, 7 Doormats, 6 Watchers, 11 Trees, 7 Spare Rooms.
**Finding: it is no longer the potatoes** (2 plain potatoes came home on night 2 for the Spammer, 0 to 1 for the others: what a
thrower's potatoes become is mostly NOT plain; they gather Heavy, Slick, Hollow from what they touch). **It is what the visitors
lay, aged one Time step at dawn.** Laid Things carry a trait (the striker's), so none of them is ever "plain"; at dawn each takes
its Time step: a Bone becomes The Previous Version, which is PERMANENT (dur 0, it never curls up), so every Bone laid on any
night stays on the plain for the rest of the week (26 of the Spammer's 64 and 22 of the other print's: a third). Walkers
become Spare Rooms and walk home (18 of 64 at dusk: these are on their way out). Plants become Trees (three seedlings a night).
**One proposed rule (not built): The Previous Version lies in the ground and does not count toward the 64** (nor does any
terrain fixture: Doormat, Chalk Line). It blocks nothing and holds no cell, so the cap, which is about the plain being too full to
play on, should not count it. With the Spammer's print that frees about 30 of 64 at night 3's dusk.
Also seen: a plain potato that waits as a dusk parcel at dawn does not roll home (decision 3), and potatoes thrown into a full
plain are exactly that; with the proposed rule fewer will be.

## Fuzz after the ruling (2 Dec, 22:54 UTC)
`node test/fuzz.mjs 150`, once, on the final code: **150 seeds, 0 failed, 1469 s** (three nights a seed; the invariants with the
sack as an owner after every tick; every entry of night 2's sky must fall on night 3, any `echoHeld` fails the seed; replay and
save/load give the same hash). 74515 Things made, 6944 lays, 4612 homecomings. Seen: echo 19732 (all of night 2's entries fell),
rollHome 314, sackOut 9094, parcel 68604. About twice as slow a seed as M4's run: throws are no longer refused, so twice the Things
are made and most of them wait as dusk parcels (the fuzz throws far faster than a player).

## The director after M4c (2 Dec 2026, 23:00 UTC): what the ruling did, and one rule tried and taken back

**The ruling works as ruled.** Nobody is refused a throw, every echo falls at its second and does its work (a panicked night two is a storm for the visitors: 25 falls, about 20 lays, six visitors emptied by echoes), a careful night gives nearly as much, and the first dawn sweeps 18 potatoes home for a Spammer. The handoff's own valve is now what happens at the cap: the Thing does its impact and waits as a parcel until dusk (4.10).

**Tried and taken back: "ground does not count toward the 64".** The builder proposed it (a third of a thrower's 64 on night three is Previous Versions that visitors' Bones became at dawn). I built it and ran `tools/week.mjs 2`: the count of Things on the plain went from 65 to about 100, because 64 bodies then stand on 56 cells with about 36 ground fixtures under them. Counting the ground had been keeping the bodies near 38, which is a plain you can read. Reverted; not committed.

**What is still true, and is the owner's to rule with a phone in his hand:** nothing in this game ever leaves the world (that is its first law), each night adds about 21 Things laid by visitors and one new Thing for every echo, the shelf holds seven, and so from night two on the plain sits at its cap for anyone who throws and the surplus piles up as parcels. Three levers, none built: (a) a lower cap for bodies (about 40 on 56 cells) with the parcel count shown plainly; (b) an echo that is not picked up by anything (no soil taken, no visitor hit) melts back into the sky at dawn, since it was a copy to begin with; (c) the dawn packing the handoff describes (4.10, 8), made the default for whatever the player did not touch all night. My order of preference is (b), then (a); (c) is a screen of its own.

## Night two and three in the 3D window (the director, 2 Dec 2026)
- `uLight[6]` (x, z, shape, strength): shape 1 the lamp's three by three with a beam down from the room above, 2 a whole row (the Bent lamp), 3 one cell (a streetlamp husk), 4 a cell and the four beside (a Lantern Fish). `pools()` lights ground and Things alike.
- Mover kind 5, the Moth Choir: seven moths about what it carries; thin and dark, or white with its Eggs showing when `v.solid`. Husk variant 1 is its streetlamp. Form 14 is a Lantern Fish afloat on a string; form code + .7 is the Watcher (five more eyes, set on the skin at points computed from the same shape).
- `uHand` (x, z, along, strength): yesterday's hand as a long shadow reaching in from the far left for the 60 ticks before a fall (`hand` events; a rehearsal is paler); for a real echo the thrown Thing drops out of the sky over the last half, drawn from the sky entry's snapshot.
- `win.debug { lights, hand, moths, cells, husks }` sets any of this by hand for a still.
- **Looked at** (`lw-drafts/imago/look/n2-*.png`): staged, every piece reads; on a real night two fed by the rules the pool, the beam, a lit choir, a streetlamp and a rehearsal hand all draw with no shader error. A real night three's frame takes about three times as long as night one's on the software renderer (twenty walkers, each a body on legs, each marched and shadowed).


## The whole screen in one look (the director, 3 Dec 2026)
What changed in `src/view3d/` and the table, and why. Everything here was looked at in stills from where the player stands.
- **Three programs, not one.** The window, a guest's close shot and a table piece each have their own shader program
  (`FRAG`, `FRAG_PORT`, `fragBake(kind)` in `shader.js`, cut from the one source text at `//@name` marks). Measured on this
  machine's software renderer: with the close shot and the pieces inside the window's program, every pixel of the window paid
  for all three (15 s a frame against 4 s). A phone's chip takes a branch on a uniform as a branch, but a careless driver may
  not. The small programs are built during the first dusk (frames 2 to 7), one a frame, so nothing is built at the first knock.
- **The table is the same world.** `window3d.js` bakes each form once (`mini(thing)`, `miniVisitor(v)`): the piece is drawn
  by its kind's program into an offscreen buffer from above and in front (`EL` 0.92 rad), lit by the room's lamp, read back,
  cut to its own outline and kept as a small picture with the place of its feet (`ax`, `ay`) and its scale (`ppu`). One piece a
  frame at most; after that a piece costs one `drawImage`. `src/view/table3d.js` draws a dark wooden board inlaid with the
  seven by eight (made once for a layout) and stands the pictures on it, near rows first. A visitor's square is ringed, because
  its head is a square and a half above its feet. The flat paper table and its counters remain for the flat window and for the
  frame or two before a picture exists. `draw.js` switches on `V.win3d.mini`.
- **Guests wait in peepholes.** They used to stand on the plain at the glass, inside row 0, and could not be told from what
  was planted there. Now up to three round frames stand on the sill (the same three places and tap targets as the flat
  window: columns 3, 2, 4), each a small close shot by the portrait program: it knocks its own rhythm (the frame swells),
  a bored one sways, one that is up to something shakes and looks down at the sack. A Fish or a Plant is seen from the side.
  More than three: the paper tab counts the rest (both windows now).
- **Yesterday's hand.** "The sky is the underside of their hand": four jointed fingers come down into the top of the picture
  over the cell (`skyHand`, drawn only where the sky shows), in place a moment before they let go; their shadow lies across the
  plain from the far left, drawn deep because a low window squeezes far rows (`handShade`); and for those two seconds the room
  above lights the plain a little, so the hand is what is missing from the light (`handLight`) and reads on a crowded night.
  What falls is lit from inside and has a pale tail (mover kind 4 with its last value 1).
- **The lamp's beam** is a soft round shaft that thins upward, not a box with edges. **A Tree** is a thin trunk with a small
  high crown: a row of them is a row of poles, and the board shows between.
- `win.debug` gained `movers` (raw lists for `put`), `guests` (`{body, seed, beat, mood}`) and `phase` (`[night, dawn]`).
- Stills: serve the folder, then `/tmp/imago-3d/shoot.mjs` (a spec in JSON: a saved state from `state.mjs`, ticks to skip,
  debug values), `minis.mjs` (every piece on one sheet), `perf.mjs` (seconds a frame), `glcheck.mjs` (do all seven programs
  compile). They live in /tmp and go when the machine stops; copies are kept in `lw-drafts/imago/tools-3dec/`.

# M5, phone controls (the M5 builder, 3 Dec 2026, 02:30 to 04:50 UTC)
Branch `imago-m5` in `/tmp/lw-imago-m5`. Brief: "a thumb on a small screen hits the square it meant, and the night never runs away from the player".

## What was built, part by part
- **0a One clock.** `runTick(now)` takes the frame's `now` and stamps `feed(A, ...)` and `win.feed(...)` with it; the Next button and the test hook `skip` pass `performance.now()`. The `// sound` line keeps its own clock.
- **0b** The sack check now lives in `test/invariants.mjs` (`invariants` wraps the old body, `baseInvariants`); the two copies in `sim.mjs` and `fuzz.mjs` are gone.
- **1 The lift** (`liftPick` in `src/input/pointer.js`, pure): the last aim points are kept with the events' own time stamps; on release, if the finger travelled under 12 px over the last 120 ms, the square chosen 80 ms before the release wins, else the last one. Snap with memory is untouched (it runs on every point first, and the lift rule picks among its answers).
- **2 Tap to aim.** A tap on the sack, a shelf Thing or the lamp puts it in hand (slot lifted 6 px in a vermilion ring, corner ticks on every table square, the bottom line names it). In hand, a touch DOWN on the table or the house aims under the finger (no puck), the same snap and lift rule, the same `api.command` path. `V.drag` keeps `active/cell/roof/from`; added `way` ('drag' or 'tap') and `foot`.
- **3 Previews.** One honest source: the page copies the night (`JSON.parse(JSON.stringify(S))`), steps the copy with the throw for FLIGHT+1 ticks through `sim.step` itself, and reads what the rules did: the footprint (`footprint(gen, cell)` of the thrown Thing), where it came to rest (the `land` event's cell, drawn as a small ink tick when it is not the target), and where each walking visitor that still carries something stood at the landing tick (a faint dashed ring). No second copy of how a visitor walks and no new export in `src/sim/` was needed. Kept per (night, tick, target), so a resting finger costs nothing. The lamp's preview is `lampCells` of the rules, on the table and in the flat window.
- **4 Pause.** 48 px button (two bars) left of the speaker. Stops every tick; the sound is stopped by suspending `sound.graph().ac` (what `makeSound` already returns; `sound.frame` is not called while paused). The sheet `#pause`: Paused, which night and how far in, Go on (56 px), two switches 56 px tall ("Stop the night while I aim", saved in `imago.prefs.v1`; "Sound", the speaker's own mute), the diary lines, the picture line. Hidden page: pauses by itself; coming back shows the sheet.
- **5 Coming back.** Saved every 150 ticks and on hide. A save in the middle of a night boots paused with the sheet.
- **6 The diary** (`src/input/diary.js`, `localStorage imago.diary.v1`, tonight + seven before). Page-side only.
- **7** Sizes below; `test/touch.mjs` the robot finger.

## Decisions where the brief was silent
1. New files `src/input/diary.js` and `src/input/sheet.js` live under `src/input/` because that folder is on the list I may change (the sheet is a view, but the list wins).
2. A shelf Thing in hand is held by its id, not its slot: on a Bent shelf it is followed round the swaps; if it leaves the shelf (a guest takes it, the Usher sits) it is put back silently (not counted as "put back" in the diary).
3. In hand, a tap on a DIFFERENT source puts the first back and takes the second in hand (rather than opening the second's panel): one tap, one object, the same everywhere.
4. A drag that starts on a source while something else is in hand puts the held one back and carries the dragged one.
5. In hand, the tap that starts aiming is a touch DOWN on the table; a touch that starts on the table and ends off it throws nothing. A touch down on the window (not the house) is a normal tap: it puts back and then does what it always did.
6. The preview's tick shows where the Thing will REST as the rules say now (also when it hits: the row behind), drawn only when that is not the aimed square. "If it hits nobody" is the common case; when it hits, the tick still tells the truth.
7. The preview assumes the sack is ready (the copy's `throwReadyAt` is cleared), so a player aiming during recovery sees what the throw will do once it is allowed; the refused throw shakes the sack as before.
8. The bottom line: when something is in hand it names it (replacing the dev line); otherwise "In development, M5 · 3D .55 · 41 fps". When it does not fit between "Night N" and the pause button (360 px wide) it breaks into two 12 px lines at the first " · ".
9. "Just missed" uses visitor positions after the landing tick's move (one tick late, at most a few units): the hit count itself is exact (the `land` event's own `hits`).
10. Put-backs counted: a second tap, a tap elsewhere, a drag from another source, the 8 s timeout. Not counted: a held Thing that left the shelf, and pausing (which puts back what is in hand).
11. Pausing puts back what is in hand (a sheet over the game must not leave a hidden held state).
12. The sheet shows a third diary line, the nights before (when there are any), above the picture line: the brief said two lines, the seven nights it asked to keep had nowhere else to show.
13. The pause sheet's "Sound" switch is ON when the speaker is not muted, even before the first touch has woken any sound (nothing sounds before the first touch still holds: the switch only sets the mute).
14. "Picture: flat" also carries the frame rate (the owner's screenshot is more useful with it).

## Sizes (from `layout()`, the numbers the page uses; nothing in `layout.js` changed)
| phone | table square cw x ch | window row (wch) | sky strip | tray | bottom strip |
|---|---|---|---|---|---|
| 360x640 | 51.4 x 28.1 | 21.0 | 56.8 | 52.0 | 56 |
| 360x780 | 51.4 x 36.9 | 30.4 | 52.1 | 52.0 | 56 |
| 390x844 | 55.7 x 40.4 | 33.4 | 55.9 | 55.7 | 56 |
| 412x915 | 58.9 x 44.5 | 37.2 | 57.9 | 58.9 | 56 |

The table's squares are never 48 px tall (28 to 45 px): a square is wider than a thumb's error but shorter. That is what the lift rule and snap with memory are for; the robot's numbers below say how far they get. Buttons, 48 px or more both ways at every size: pause 48 x 48 and the speaker 48 x 48 (both drawn on the canvas from fixed rects, the same at every width); Go on 56 tall by the sheet's width; both switches 56 tall by the sheet's width (measured by play.mjs at 390x844 and 360x640: 358 x 56 and 328 x 56); Again and Next night 48 tall, measured by play.mjs at dawn. A slot in the trays is cw x tray: 51 x 52 at the smallest.

## The robot finger (`test/touch.mjs`, 150 + 150 throws a size, CDP touch, flat window, 3 Dec 03:05)
Aim at the square's middle with a normal error (sd 4 px; by drag the finger is 56 px under the square, where the puck puts it), rest 120 to 240 ms, then a roll of up to 6 px in the last 30 ms.
| size | square | drag: meant / next square / other | miss | tap: meant / next / other | miss |
|---|---|---|---|---|---|
| 360x640 | 51.4 x 28.1 | 137 / 4 / 9 | 8.7% | 149 / 0 / 1 | 0.7% |
| 412x915 | 58.9 x 44.5 | 147 / 1 / 2 | 2.0% | 150 / 0 / 0 | 0.0% |

Second run on the final code before the guard below (04:14): 360x640 drag 138 / 4 / 8 (8.0%), tap 150 / 0 / 0 (0.0%); 412x915 drag 147 / 1 / 2 (2.0%), tap 150 / 0 / 0 (0.0%). Its miss list explained the "other" column: every far miss is a drag whose finger ended 7 px or more above or below the square's middle, and the square named was one the drag had passed far back on its path (meant 9, named 49; meant 31, named 50). Snap with memory only lets go of a square when a point is a quarter square inside the new one in BOTH directions; a fast drag gives a few sampled points, and on a 28 px row half of them fall in the outer quarters, so the memory can hold a square from the start of the path. **Guard added at 04:15 (`snapNear` in pointer.js, commit "the snap memory may only hold a neighbour"): the memory may only hold a neighbour of the square under the point.** Checked in node only (stale 49 under a point in square 7 gives 7; a neighbour is still held at the border): the browser lock was held by the director's 3D shoots from 04:10 and neither the robot nor play.mjs ran on it. Revert that one commit if it misbehaves on the phone.

What it says: a still finger that rolls as it lifts no longer misses (the lift rule); what is left is the drag's arrival. A drag reaches its square through its neighbours, and snap with memory keeps the previous square until the puck is a quarter of a square inside the new one: on a 28 px tall square that is 7 px, under two of the robot's 4 px errors, so about 1 drag in 12 at 360x640 ends on the wrong square (most of them far away, see above). A tap lands straight on the square (no memory to overcome at the first point), so it is the better way on a small phone. The robot is kinder than a thumb (its error is round, a thumb's is long and biased toward the palm): the owner's own rate is what the diary measures.

## What I saw in my own stills (`/home/codespace/lw-drafts/imago/m5/`, opened one by one)
First round (03:05 to 03:15), each fixed or left as said:
- **A shelf Thing in hand, 360x640** (`360x640-m5-held-shelf.png`; the suite's copy too): (1) a long name ("Heavy Slick Rooting Walker, 2nd generation: tap a square") was squeezed sideways by the canvas into an unreadable condensed line: FIXED, it now breaks at ": " or at words into two 12 px lines. (2) The corner ticks on all 56 squares make the table busy; Things on it are a little harder to read while something is in hand. Left: they are the brief's "shape, not only a colour", and they go away the moment the finger aims. (3) The lifted slot's ring sits over the shelf board's top edge and the tool row's dashed slots under it look unchanged, so the eye reads the ring more than the 6 px lift; the lift alone would be missed on a bright screen.
- **Aiming by tap with a generation-3 Fish, 360x640** (`360x640-m5-aim-tap-gen3.png`): the plus of five shows on the table and in the window, the resting tick (a small ink check) one square left of the target, the outline round the Usher's square. (1) The ring for where the Usher will be at the landing was drawn in ink on the Usher's own dark disc and could not be seen: FIXED (paper under dashed ink). (2) With no puck, nothing on screen shows WHAT is thrown except the strip's words; the shelf slot is empty while aiming. (3) The dashed line from the table to the window runs through the model house on the sill and reads a little like a roof throw.
- **The sack in hand, 412x915** (`412x915-m5-held-sack.png`): (1) the sack's recovery arc pokes out over the top of the vermilion ring. (2) The ticks again: busy on the big table. (3) Not M5's: a Fish resting on the Usher's square covers half of its disc.
- **The pause sheet after play, 360x640** (`360x640-m5-pause-sheet.png`): readable at arm's length (18 px lines, 30 px title). (1) "13 put back" counted every drag that started from the sack while the sack was in hand: FIXED, the same source carried another way is not a put-back. (2) "Stop the night while I / aim" left one word alone: FIXED with a no-break space. (3) Nothing said which build it was: FIXED, the last line is "In development, M5.". The bottom third of the sheet is empty.

## Still wrong or unproved (M5)
- Late fix, with no test of its own (play.mjs passes with it, nothing aims at that strip): by tap the house no longer takes the top 9 px of row 0 in column 3 (the 48 px latch band reached into the table; a third of a 28 px square at 360x640).
- The previews cost a copy of the whole night and FLIGHT+1 steps once per tick while aiming (about 10 times a second at aim speed). Fine on this machine's flat window; not measured on a phone with the 3D window, and a crowded night three is the worst case.
- Pausing does not stop the 3D window drawing (only the night and the sound stop); a hot phone keeps drawing a still picture.
- The diary's "just missed" reads visitors one tick after the landing.
- The 3D window shows the outline and line (as before) but not the footprint or the rings: `src/view3d/` is the director's.
- Nothing proves "nothing sounds before the first touch" again in this milestone beyond not changing `sound.js`: `test/sound.mjs` was not run.

Second round (04:09, the final code, `tools/m5shots.mjs`; the minute of play is a robot's, half by drag and half by tap):
- **Aiming by tap, 412x915** (`412x915-m5-aim-tap-gen3.png`): the ring for where the Usher will be now shows on its disc (paper under ink). (1) That ring and the vermilion target outline overlap on the same square and are hard to tell apart when the visitor will still be there. (2) Still no picture of what is being thrown on the table (only the words). (3) The window's plus sits around the walker's feet, so the rows behind it are hidden by its body: fine for a plus, a three by three in the window will be hard to read.
- **The pause sheet, 412x915** (`412x915-m5-pause-sheet.png`): "57 throws (28 dragged, 29 tapped). 8 hit, 1 just missed, 48 on open ground. 0 put back. 27 changed square as the finger lifted. Middle aim 0.2 s. Picture: flat, 20 frames a second. In development, M5." Every number adds up (8 + 1 + 48 = 57). (1) "27 changed square" is the robot's drags (it slides onto a square and lifts at once): true, but a reader may take it for 27 mistakes. (2) The frame rate (20) was taken while the robot hammered the page on a busy box, not at rest. (3) The bottom half is empty: the lines could be larger still.

## Proof (final code)
- `node test/sim.mjs` 59 passed, `node test/score.mjs` 14 passed, `node test/fuzz.mjs 6` clean (after part 0; nothing in `src/sim/` changed after it).
- `BASE=http://127.0.0.1:8996/ IMAGO_QS='&flat=1' flock /tmp/batch-browser.lock node test/play.mjs`: 82 passed, 0 failed at 04:06 (44 before M5). New: the lift by real touch (rested on 23, rolled into 24, 23 thrown), tap to aim (in hand, aim time only while the finger is down, slide off keeps it, second tap = panel, third = closed, 8 s put back), a shelf Thing in hand, pause (night still for 20 frames, sheet, every control 48 px or more, the switch remembered), coming back (the saved string before = `save(state)` after, paused; 600 ticks after the reload with 3 tapped throws = the same 600 ticks replayed in node without one), hiding the page pauses.
- `test/sound.mjs` was not run.

## What the director saw in the stills of 3 Dec (kept in `lw-drafts/imago/look/dec03-*.png`)
- **The first screen** (`dec03-first-screen.png`, 412x915): the dusk plain above, the dark inlaid board below, the sill between,
  the shelf a dark niche. Wrong: the two halves differ a great deal in brightness at dusk (bright sand over dark wood; at night
  it turns round, and that is the better picture); the sack, the lamp token and the model house are still flat drawings.
- **Night one, nobody throwing** (`dec03-night-one-ushers.png`): two Ushers with lanterns and long shadows; on the table their
  pieces, each with its square ringed. This is the picture to show someone.
- **A crowded night three at the hand's moment** (`dec03-night-three-hand.png`, a real state from the Newcomer bot): the four
  fingers come down left of the moon, what they let go of is a white light with a tail, three peepholes with "+7", the table
  full but readable (straw mats, soft chalk), the shelf full of pieces. Wrong: the near rows of the window are still a tangle
  (twenty Plants on legs: that is the full plain, the owner's ruling to make); the hand's shadow on the ground is lost in the
  crowd (the fingers in the sky carry it); only 24 movers are drawn, so the farthest walkers of a crowd are missing from the
  window (they are on the table).
- **A bug the look found:** on a crowded night yesterday's falling throw was not drawn at all: the walkers had filled all 24
  places in the list before it. It is now listed before them.
- **Cost of looking, for next time:** on this machine a crowded frame is about a minute at half sharpness; a still job that
  bakes fifty pieces one a frame ran 45 minutes and held the browser lock the builder needed. `win.debug.fast` bakes all waiting
  pieces at once and `__imago.freeze(true)` holds the night still: with both a crowded still is about five minutes.

# M6a, night three proper (the builder, 3 Dec 2026, 05:10 to 07:20 UTC)

## What was built
- **The Finger** (`src/sim/finger.js`, `{k:"press", cell}`): night three on, not sat on, 60 tick recovery, touches the resting Thing
  (not a fixture, not one on Salt), else the walker nearest the cell's middle (ties: lower id). A press that touches nothing is
  REFUSED by `check()` (so the page shakes the token and no recovery is spent; nothing is logged). Not written to the sky, no flight,
  `S.stats.presses` counts them; the diary is untouched (it counts `throw` only).
- **Press, six rows** (rules.js BECOME, real operations): Walker `fold`; Egg Yolk Sun (occ fixture, `effect 'sun'`, until dawn);
  Bone Salt (ter fixture, `span 5`, `effect 'salt'`, until dawn); Plant Welcome Tongue (ter, 480, `effect 'fast'`); Tuber The Apology
  (ter, permanent until used, `effect 'hold'`); Fish `excuses` (contacts.split()). No Press stub is left.
- **The Twins** (visitors.js, impact.js, movers.js): one schedule line makes the pair; reach, hold, answer, let go; the arch;
  sitting on the latch (`S.tools.latch`); the Bent latch (one guest every 120 ticks while open). Built whole.
- **Night three's schedule** (`nights/n3.js`): 3 Ushers, 2 Moth Choirs, 2 pairs of Twins (40 s and 120 s); nights 4 to 7 replay it.
- **Flat pictures and words**: finger token (tool row column 2, recovery ring, shakes on refusal), the fingertip (333 ms, table and
  flat window), Yolk Sun, Salt, Welcome Tongue, The Apology, the Twins (mirrored thin figures, captive bulge ringed vermilion, a
  dashed reach arm for 20 ticks), the arch, a twin drawn on the sill when it sits on the latch; panel lines for each.
- **The save**: SCHEMA 4. Proved in `M6a.6` (saved string equals `save(resume(str))`; 600 ticks hash-equal).

## Decisions where the brief and the handoff were silent
1. The window as a tool is called `latch` in the rules (`S.tools.latch`, `want: 'latch'`): the rules suite forbids the word
   `window` in `src/sim/`. While a twin sits on it the latch cannot be opened or closed AND nobody is admitted (a squatter puts its
   tool out of use, handoff 7).
2. The Bent latch: the normal latch already admits by itself every 30 ticks while open; Bent makes that every 120 (a revolving flap).
3. A twin line in column 3 makes the pair in columns 2 and 4. Both twins walk at the speed of the longer of their two walks.
   Each twin paths on its own (they are mirrored at the start; a fixture on one side breaks the mirror).
4. The twins' reach: Chebyshev distance up to 3 from the twin's cell, nearest first, ties by lower id; only resting, non-fixture Things.
   A twin already holding a captive does not reach again. A twin can reach while sitting on the latch too.
5. The answer: a twin hit within 30 ticks of its twin's last hit lays from its OWN stack (not the captive) and lets the captive go
   at its cell (`letGo`). Otherwise the captive is first out at its next lay, and keeps its traits (it is let go, not laid).
   Both twins in one footprint: the lower id lays first and the other reaches; then the other lays at once as the answer and lets go.
6. Walker → Egg keeps its traits exactly (no `Legged` is added, though leaving Walker normally adds it): otherwise the folded Egg
   would walk straight home again. A Walker that already had `Legged` (a former Sitter) keeps it and so does walk on as an Egg.
7. A press on a Thing whose becoming cannot happen (a Plant or Tuber or Bone resting on a ground fixture such as a Doormat: the new
   ground fixtures need bare soil) is accepted, spends the recovery and changes nothing (`press {changed: false}`).
8. Salt: Slick walkers also refuse it (Slick slides past fixtures, Salt is ground). A walker inside a Salt patch when it appears steps
   off to the nearest unsalted neighbour. Things resting on Salt skip the dawn Time step even though the Salt curls up first.
9. Yolk Sun and Salt curl back at dawn BEFORE the dawn Time step, so the Egg then hatches and the Bone becomes The Previous Version,
   by the rules as they are (Rib Fence already behaved so).
10. The Apology stays until a visitor steps on it, across nights. Moth Choirs are held too (they "step on" it whether lit or not).
11. Three Little Excuses: the Fish (now an Egg, gaining Slick by the trait rule) and two new Eggs whose lineage is
    `[Egg, 'Three Little Excuses']`.
12. The Twins' husk is an arch, not a signpost (the Usher signpost loop skipped `kind 'twins'`). NOT changed: a Moth Choir's husk
    (a streetlamp) also acts as a signpost today, because `signposts()` never checked the kind. Left as found; the director's call.
13. The Bent finger is not built: nothing in week one sits on the finger (the handoff's Thimble is in the pool). In STUBS.

## For the 3D window (M6a)
- `S.finger = {readyAt, cell, at, id}`: the next tick a press is allowed; the last press's cell, tick and Thing. `S.tools.finger.sat`
  (always empty in week one). Event `press {cell, id, changed}`: draw the fingertip coming down on `cell` for a third of a second.
- New fixtures, by `t.fix.kind` / `t.fix.effect`: `'Yolk Sun'` / `'sun'` (occ layer, one cell, lights it: `litMap` already knows);
  `'Salt'` / `'salt'` (ter layer, up to five cells in a plus, `t.cell` is the middle); `'Welcome Tongue'` / `'fast'` (ter, one cell);
  `'The Apology'` / `'hold'` (ter, one cell; `fix.caught` = the visitor id it holds, then `fix.until` is when it lets go).
- A visitor's `kind` may be `'twins'`: `v.twin` (the other's id), `v.captive` (id of the held Thing, also `v.stack[0]`; 0 if none),
  `v.hitAt`, `v.reachUntil` (draw the reach until this tick), `v.reachFrom` (the cell it took the captive from), `v.heldUntil`
  (The Apology holds it; any visitor). Husk of a twin: an arch. Mirror the figure when `v.x` is right of the middle column.
- `S.tools.latch.sat` (twins sitting on the window latch), `S.tools.latch.bent`. Events: `reach {visitor, id, cell, done}`,
  `reachNone {visitor}`, `letGo {visitor, id, cell}`, `arch {id, arch, from, to}` (a walker jumps to the mirrored column),
  `hold {visitor, id, until}`, `excuses {id, kids}`, `bent {tool: 'latch'}`, `become` with `contact: 'Press'`.
- A Thing's `arched` (arch ids it has gone through). The 3D window was not touched: twins show as Ushers there, the new fixtures as
  their family's plain form.

## The bots across three nights with night three's own cast (`node tools/week.mjs 3`, seeds 1 to 3, mean; 3 Dec 05:31)
Beside M4c's table above. The Gardener (and the Gardener who spams night 2) uses the finger on night 3: when the shelf is full and guests are waiting, it folds the walking Walker nearest the house. `NOFINGER=1 node tools/week.mjs 3` is the same bots without it.
| Bot | night | throws (counted for tomorrow) | refused for the cap | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (became parcels) | lays by echoes (visitors emptied) | throws that became parcels | potatoes rolled home at dawn (in the sack) | active at dusk | most Things active | presses |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0 | - | - | 14.7 | 2 (2) | 42.7 | 65 | 0 |
| Spammer | 3 | 26 (26) | 0 | 9 | 0 | 0.3 | 7 of 7 | 4 | 25 (25) | 3 (1) | 22.7 | 0.3 (0.3) | 64 | 65 | 0 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 |
| Gardener | 2 | 22 (22) | 0 | 6 | 0 | 16.7 | 7 of 7 | 9 | - | - | 2.7 | 0 (1) | 10.3 | 64.7 | 0 |
| Gardener | 3 | 25 (24.7) | 0 | 9 | 1.7 | 6.7 | 0 of 8 | 0 | 22 (21) | 3.3 (2) | 21.7 | 1 (1) | 64 | 65 | 33.3 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 1.3 | - | - | 7 | 1 (1) | 10.3 | 65 | 0 |
| Gardener, spams night 2 | 3 | 25.7 (25.7) | 0 | 9 | 1.7 | 8 | 0.7 of 7.7 | 0 | 25 (23.7) | 3 (1) | 19.3 | 0.3 (0.3) | 64 | 65 | 3.7 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 |
| Newcomer | 2 | 23.3 (23.3) | 0 | 6 | 0 | 22.3 | 7 of 7 | 15.3 | - | - | 0 | 0.7 (1.7) | 4.7 | 47.7 | 0 |
| Newcomer | 3 | 28 (28) | 0 | 9 | 0 | 27.3 | 7 of 7 | 7.3 | 23.3 (7.3) | 5.7 (1.3) | 5.7 | 0 (0.7) | 51.3 | 65 | 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 |

Without the finger (`NOFINGER=1`), night 3 only:
| Gardener | 3 | 25 (25) | 0 | 9 | 0.3 | 11 | 2.3 of 7.3 | 4 | 22 (20) | 3 (2) | 19 | 0.7 (0.7) | 64 | 65 | 0 |
| Gardener, spams night 2 | 3 | 25.7 (25.7) | 0 | 9 | 1.7 | 10 | 2.7 of 7.7 | 0 | 25 (23.3) | 3 (1) | 19 | 0.7 (0.7) | 64 | 65 | 0 |

**What the finger changed, in two lines.** It made the Gardener's night three worse, not better: 33 presses, homecomings 11 → 6.7,
visitors sitting on a tool 0.3 → 1.7, guests at dawn 4 → 0 (the cause is not traced; my guess: folded Walkers do not come home, so the shelf the bot throws from refills more slowly). Folding a walker at a full door, as a habit, does not pay in this bot.

**What night three's own cast changed.** Every thrower now empties all 9 visitors (3 Ushers, 2 Moth Choirs, 4 Twins) and the
Sleeper has 9 sitting (four twins on the latch). Lays by echoes fell from about 20 to 3: night two's throws were aimed at night
two's visitors, and night three no longer replays them, so yesterday's sky now mostly misses. That is the design working as the
handoff says (yesterday falls where it fell), but it removes the "free artillery" M4c measured. The director's call.

## What I saw in my own stills (`/home/codespace/lw-drafts/imago/m6a/`, 412x915, flat window, opened one by one)
- **1, 2 finger in hand, press landing:** the token lifts in its vermilion ring and the bottom line says "The finger: tap a square".
  The fingertip comes down on the same square on the table and in the window. Wrong: while it is down it hides the Egg it just
  made; the window's fingertip is a flat tan bar with a squared-off top, a sticker more than a hill-sized finger; the recovery
  ring on the token is a thin pale arc that is hard to see against the held ring.
- **3 the six results:** all six read apart: the folded Egg, Yolk Sun (cracked shell, yolk with rays, its cell lit), Salt (a white
  plus with grey crystals, a Fish sitting on it), the Tongue, The Apology (two hands with a sweat drop), three Eggs of the Excuses.
  Wrong: the first Welcome Tongue was a round-topped pink slab and read as a GRAVESTONE (redrawn as a mouth with a tongue lolling
  out; reshot and looked at: it reads as a tongue now, though at a glance it could be a pink bud); the window's Salt tiles are flat paper squares, not lying on the ground in perspective like the Doormat; Yolk
  Sun's lit cell is a faint wash on the table, easy to miss; The Apology is small in the window.
- **4 the Twins walking:** two thin lilac figures, mirror images, two bulges each. Wrong: at row 5 they stand nearly on the
  window's horizon and look as small as the far Things; on the table they are lozenges that read as "a visitor" but not as "twins"
  (nothing joins the pair).
- **5a, 5b reach and captive:** the dashed vermilion arm runs from the right twin to the square it took the Bone from, in both
  views, and the captive is the bulge ringed in vermilion. Wrong: the square is already empty while the arm is shown (the rule
  fires at once, as the brief says), so the arm points at nothing; the left twin's laid Plant sits right under its disc on the table.
- **6 the arch:** an arch with an arrow through it, on the table and in the window. Wrong: the arrow pointed right even for the
  right-hand twin (fixed after the shot to point to the mirrored side: node-checked, NOT re-shot or seen); in the window a walker in front overlaps the arch.
- **7 a twin on the latch, an Usher held by The Apology:** first shot: the twin stood over the model house, and on the table the
  Usher's disc hid The Apology completely (no tell of the hold). Fixed and reshot: the twin stands beside the house; a held
  visitor shows two small clasped hands over its disc's rim. Still wrong: those hands are small and crowd the stack pips.
- Not shot: the Bent latch (it looks the same as the latch: no drawing of its own yet).

## Proof (M6a, final code, 3 Dec 2026 06:08 UTC)
- `node test/sim.mjs`: 79 passed, 0 failed (59 before; sections M6a.1 finger, M6a.2 the six rows and Salt, M6a.3 the Twins,
  M6a.4 the schedule, M6a.6 the save). `node test/score.mjs`: 14 passed.
- `node test/fuzz.mjs 100 1` and `node test/fuzz.mjs 100 101` (the random player presses too): 200 seeds by three nights,
  0 failed. Seen across them: press 6427, reach 734, letGo 148, arch 75, hold 46, excuses 4, reachNone 0. About 18 s a seed on
  this box under load (the code before M6a measured the same).
- `IMAGO_QS='&flat=1' node test/play.mjs` (port 8996): 92 passed, 0 failed (82 before; the new ten: night three, the finger by
  tap, a walker pressed into an Egg by touch, the recovery refusing then allowing, at both sizes), on the final page code.
- Stills: `/home/codespace/lw-drafts/imago/m6a/` 1 to 7, `tools/m6ashots.mjs`; no page error, no drawing error.
- Not done: presses do not get their own diary line (it would have meant changing the diary's reading of events; skipped).

# M6b, night four (the builder, 3 Dec 2026, 06:10 to 08:45 UTC). Branch `imago-m6b`, never pushed.

## What was built
- **The Glass** (`src/sim/water.js`, `{k:"pour", cell}`): night four on, not sat on, full. Rain on the 3x3 round the cell
  (clipped) for `RAIN` 90 ticks; full again `REFILL` 240 ticks after the pour. Not a throw: no draft, no flight, `S.stats.pours`
  counts it, the log line is `k: 'pour'` (the diary counts `throw` only). Token in the tool row's column 3, by tap or drag like the
  lamp and the finger; put back after a pour; the preview is the 3x3; the bottom line "The glass: tap a square".
- **Wet ground** (`wetMap(S)`): rain falling now, the three cells of a walking Tide, the middle cell of every pond. `waterStep`
  runs after `lightStep`: Water once per exposure (`t.latch.water`), cleared off wet ground, a fresh pour (`rain.at === tick`) is a
  new contact (`t.pourAt`), nothing on Salt changes, a Thing that changed this tick waits a tick.
- **Water, six rows** (rules.js BECOME, real operations): Walker `morph` Fish/Trouser Fish (Legged, 1.5x speed, movers.js);
  Egg `morph` Egg/Lifeboat Egg (a container, water.js `boatStep`); Plant `fixture` Bloom (occ, 480, `effect 'bloom'`, water.js
  `smellStep`); Tuber `fixture` Potato's Breath (occ, 240, `effect 'breath'`, `breathMap` hides from `impact.reach`); Bone `fixture`
  Coral (ter, permanent, `effect 'coral'`, `fix.grow`, `fix.nextLay`, water.js `coralStep`); Fish `coat` (water.js `coat`).
- **The Tide** (`VISITORS['The Tide']`, `kind 'tide'`, width 3, Fish Fish Fish Bone, wants `glass`); its husk a pond; it sits on
  the glass (`S.tools.glass.sat`); evicted, the glass comes back Bent (never empties, one cell). Built whole.
- **Night four's schedule** (`nights/n4.js`): 3 Ushers, 2 Moth Choirs, 1 pair of Twins, 2 Tides (30 s and 130 s); nights 5 to 7
  replay it. The glass is given at dusk of night four (`GLASS_NIGHT`).
- **The Fish with legs at the glass** (guests.js `drink`): from night four a Fish guest gone up to something drinks the glass
  (60 tick tell), `S.glass.drunk`; the next pour leaves one new Fish on its middle cell when the rain ends (`glassFish`).
- **Save**: SCHEMA 5.

## Decisions where the brief and the handoff were silent
1. The refill counts from the pour (240 ticks after it), not from the end of the rain.
2. A Bent glass never empties: no refill wait at all (`readyAt` is the pour's own tick), so it can drip every tick the player
   asks. It rains on the one cell for the same 90 ticks.
3. "Wet ground" is not "not soil": the soil clock goes on under rain, the brief says nothing else about wet ground. One
   exception, decision 5.
4. The Lifeboat Egg picks up only while it stands on wet ground (it is a boat), the Thing resting nearest within one cell: the
   four beside it before the corners, ties by the lower id; never a container or a Thing carrying one. It drifts (one row toward
   the sill every 60 ticks while wet; it waits if the cell in front holds a Thing; at row 0 it stays). A drift is not a new rest.
5. A Lifeboat Egg never takes its Soil becoming (a boat is not set in the ground): otherwise it would be a Nest six seconds into
   any drift. Its Time step (ageing, or dawn) sets the passenger down beside it first (`release ... why 'ashore'`), wet or dry,
   then it hatches as Eggs do. Dawn now also runs the spill step (and lets out a coat's Fish) after the Time steps.
6. Bloom: "within three cells" is Chebyshev distance from the visitor's cell to the Bloom's. The tell: the visitor stands still
   20 ticks; then it walks straight to the Bloom's cell (axis by axis, at its speed, through whatever is there: a body, not a
   path), stands 150 ticks, then goes on home. Once per visitor per Bloom. If the Bloom curls up meanwhile, it goes on at once.
   The Bloom is an occupant fixture that does not block (the Thing stays on its cell).
7. Potato's Breath is an occupant fixture on the Tuber's cell; the cloud is the 3x3 round it. Only the Twins' reach looks in
   week one; the Appetite (night six) is not built (STUBS).
8. Coral is a ground fixture (Things may rest on it). "Nearest free soil beside it": a cell beside any Coral cell (four
   directions), bare soil with nothing resting on it, nearest by Manhattan distance to its first cell, ties the lower cell. With
   no such cell it tries again every tick. Laying: a walking, solid visitor with any of its cells on Coral lays by `lay()` with the
   Coral as the striker (never Heavy, so one Thing; Bone's trait Sharp is what the laid Thing leaves with, and Sharp pulls from the
   bottom). A Moth Choir in the dark is not solid and does not touch it.
9. Fish in a Coat: the two new Fish are made at once, owned `{k:"coat", at}` in `t.coatFish` (spending the brood budget; with
   none left, fewer), all three carry `coated`. One comes out every 30 ticks at most, onto a free cell BESIDE the coat (Chebyshev
   1) and only while the plain is under 64; else they wait. With none left inside it takes the coat off (`become` with contact
   `coat`). A coat that ages into Bones lets everyone out at once.
10. Trouser Fish: speed is `trunc(WALK * 3 / 2)`, then Heavy and the vine halve it as for anyone.
11. The Tide is three cells wide for hits, for wetness and for Coral; it paths by its middle cell like any visitor; its husk (the
    pond) is not a signpost (the signpost loop skips `kind 'tide'`).
12. The drunk glass: a Fish guest is "Fish with legs" by family (a Trouser Fish counts). It drinks only from night four, only if
    the glass is not sat on and not already drunk; after the mischief it walks back as every guest does. A drunk glass still pours.
    A rain that ends past dawn keeps its Fish for the next night's first pour.
13. Night four's lines: the first Tide at 30 s in columns 1 to 3, the second at 130 s in columns 3 to 5; no visitor's walk ends
    after 225 s.
14. The fuzz: every third seed starts on a fresh plain on night four and plays nights four and five (on a plain at the cap,
    little new rests and the Water forms are met rarely); the rest play nights one to four.

## For the 3D window (M6b)
- `S.glass = {readyAt, cell, at, bent, drunk}`: full when `tick >= readyAt` (or Bent); the water level of the token is
  `1 - (readyAt - tick) / 240`; the last pour's cell and tick; `drunk` = the Fish guest that drank it (0 if none).
  `S.tools.glass.sat` (a Tide sitting in it). Event `pour {cell, cells, until, ready, fish}`, `rainEnd {cell}`, `bent {tool:'glass'}`,
  `drink {id}`, `glassFish {id, by, cell}`.
- `S.rains = [{cell, cells, at, until, fish}]`: rain falling on `cells` while `at <= tick < until`. `sim.wetMap(S)` (56 cells, 1 where
  wet: rain, a walking Tide's three cells, a pond) and `sim.rainCells(cell, bent)` are exported for the views.
- New variants: `'Trouser Fish'` (fam Fish, Legged, walks), `'Lifeboat Egg'` (fam Egg; `t.pay` its passenger; `t.driftAt`),
  `'Fish in a Coat'` (fam Fish; `t.coatFish` the ids still inside, owner `{k:'coat', at}`; `t.coated` the cohort's mark).
- New fixtures by `t.fix.kind` / `effect`: `'Bloom'` / `'bloom'` (occ, one cell), `"Potato's Breath"` / `'breath'` (occ, one cell;
  the cloud is `sim.rainCells(t.fix.cells[0], false)`), `'Coral'` / `'coral'` (ter, up to four cells, `t.fix.cells[0]` first;
  `fix.grow.nextAt`, `fix.nextLay`).
- A visitor's `kind` may be `'tide'` (width 3: `sim.visitorCells(v)` gives its cells). Its husk is a pond on its middle cell.
  A visitor's `smell = {id, cell, x, z, tell, until}` (turned toward the Bloom until `tell`; walking to it while `until` is 0;
  smelling until `until`), `smelled` (Bloom ids). Events `smellTell {visitor, id, cell, until}`, `smell {visitor, id, until}`,
  `smellDone`, `coat {id, kids}`, `uncoat {id, fish, cell}`, `drift {id, from, to}`, `pickup {id, passenger, boat: true}`,
  `release {..., why: 'ashore'}`, `coralGrow {id, cell, n}`, `coralLay {id, visitor}`, `become` with `contact: 'Water'` or `'coat'`.
- The 3D window was not touched: a Tide shows there as an Usher, the new forms as their family's plain forms, no rain.

## The bots across four nights (`node tools/week.mjs 3`, seeds 1 to 3, mean; 3 Dec 06:49). Nights 1 to 3 are unchanged from M6a's table.
Night four only (the new columns: pours; Water contacts, of them Trouser Fish made, and Trouser Fish that knocked):
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home | active at dusk | most active | presses | pours | Water (Trouser, home) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 4 | 30 (30) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 26 (26) | 6 (2) | 29 | 1.3 (1.3) | 64 | 65 | 0 | 0 | 1.3 (0, 0) |
| Gardener | 4 | 28.7 (28.7) | 0 | 9 | 1.7 | 16.7 | 1.7 of 8 | 0 | 24.7 (24) | 5.7 (2) | 14 | 0 (0) | 64 | 65 | 0 | 0.3 | 15.3 (7, 4) |
| Gardener, spams night 2 | 4 | 26.3 (26.3) | 0 | 9 | 6 | 4.3 | 0.3 of 8 | 0 | 25.7 (25.7) | 8 (3) | 20.7 | 0 (0) | 64 | 65 | 0 | 0 | 12.3 (2.3, 1) |
| Newcomer | 4 | 30.7 (30.7) | 0 | 9 | 0 | 29 | 5.7 of 7 | 3.3 | 28 (20.7) | 12.3 (3.7) | 17.3 | 0 (0) | 64 | 65 | 0 | 0 | 13 (7.7, 3) |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) |

Without the glass (`NOGLASS=1`), night 4: the Gardener 16.3 homecomings, Water 13.3 (5.7 Trouser Fish, 3.7 home); the spamming
Gardener never poured, so its row is the same.

**What water changed, in two lines.** Almost all of it is The Tide, not the glass: the bots meet 12 to 15 Water contacts a night
because the two Tides walk over the garden, turning stranded walkers into Trouser Fish (about 3 of every 7 reach the door), so the
Newcomer's homecomings rise to 29 (27.3 on night three) while a thrower who leaves walkers out also feeds the Tides' path.
The Gardener's one pour fires in only one seed in three (the Tides are usually emptied before they come within two rows) and moved
homecomings by 0.4: the trigger is too narrow to judge the glass by; the glass as a habit is untested by these bots.
Every thrower empties all 9 visitors; the Sleeper has both Tides sitting in the glass (9 sittings).

## What I saw in my own stills (`/home/codespace/lw-drafts/imago/m6b/`, 412x915, flat window, opened one by one)
- **1 glass in hand:** the glass token lifts in the held ring in column 3, full of blue; the line says "The glass: tap a square".
  Wrong: the window's Things are tiny against the plain (as before M6b); nothing tells the player what the glass will do until it rains.
- **2 rain falling:** a blue 3x3 with falling streaks on the table and in the window; the token stands empty (it refills). The walker
  became a Trouser Fish. Wrong: in the window the streaks start above the wet cells (they fall from the sky, meant) but read as
  rain outside the patch; the Trouser Fish on the table was a fish on a walker's disc with no trousers (fixed after: the Water
  variants now draw on table counters too, reshot and looked at: stripes show, small).
- **3 the six results:** Trouser Fish (blue striped legs), Lifeboat Egg (hull and red-white ring, its passenger a small pale ball
  aboard), Bloom (pink flower on a green tile), Potato's Breath (grey cloud over the 3x3 with a face in the window), Coral (pink
  branches on two cells), Fish in a Coat (yellow coat, three small heads). All read apart. Wrong: the Breath's table tile is a
  muddle (the potato drawn over a tile under the cloud); the coat and the Lifeboat's passenger are small at this size; the window's
  cloud hides what is under it entirely (true to the rule, hard to read).
- **4, 4b The Tide over a garden:** a three-cell blue puddle with eyes and a smile, its four Things as pale shapes inside; what it
  covers is wet: an Egg became a Lifeboat, a Bone Coral, a Plant a Bloom, under it. First shot: the table lozenge hid the garden
  completely (made see-through, reshot: the counters show through). Still wrong: on the table its eyes and pips sit on top of
  the counters and crowd them; a Tide smelling the Bloom it just made shows the pink dotted tell line across its own body.
- **5 a pond:** a dark blue pool on the table and in the window. Wrong: in the window a faint grey ellipse sits beside the pond
  (I removed the husk's shadow, reshot, and it is still there: its source is not found).
- **6a, 6b a visitor at a Bloom:** the tell is a pink dotted line from the Usher to the Bloom; while smelling, pink scent curls rise
  over it. Wrong: on the table the Usher's disc covers the Bloom's tile completely while it smells it; in the window the flower is
  drawn in front of the Usher's stilts, at its feet, small.

## Nights three and four in the 3D window (the director, 3 Dec 2026)
- **The cells' table is a texture.** `uCells`, 56 by 4, RGBA32F, read with `CA`, `CB`, `CC`, `CD` in the shader and written once a
  frame (`texSubImage2D`). Row 0 form, old form, blend, eye seed; row 1 size, count, ground decal (1 Doormat, 2 The Previous
  Version, 3 Salt, 4 a Chalk Line), its seed; row 2 a husk (1 a signpost, 2 a streetlamp, 3 an arch), its place in the cell, the
  cell's own small light (a streetlamp, a Yolk Sun); row 3 wet. Why: three arrays of 56 uniforms beside the 72 of the movers came
  to about 258 slots, and WebGL promises a fragment program only 224. A phone at the minimum would have failed to link and
  fallen back to the flat window without anyone knowing why.
- **Husks are land, not movers.** A week leaves about nine husks a night; with 24 places in the movers' list they would have
  pushed walking visitors out of the picture by night four. They are drawn in their cell after what rests there (one a cell).
- **Movers:** kind 6 the finger (a press event brings it down for 0.7 s: `presses` in window3d.js), kind 7 a twin (`B.y` what it
  carries, 3 with a captive; `B.z` which half), kind 8 what shows above The Tide's water (its eyes, the backs of what it
  carries); the Tide's water itself and its mouth are painted on the ground from `uTide`. The falling throw and the finger are
  listed before the walkers.
- **Forms:** 15 Yolk Sun, 16 The Apology, 17 Welcome Tongue, 18 Bloom, 19 Potato's Breath (a potato with nostrils; its cloud is
  a `uLight` entry of shape 5, a round soft cloud), 20 Coral. `GROUND` in window3d.js maps a ground fixture's effect to the form
  that lies on its cell while nothing stands there (hold, fast, coral).
- **Water:** `SIM.wetMap(S)` fills row 3; wet ground is the same sand, darker, with slow rings, and holds the sky where it is
  lit. Rain is `uRain` (two at most): thin bright strokes in the air over the three by three.
- **Baked pieces:** kinds 6 (the finger), 7 (a twin), 8 (The Tide, drawn see-through on the table so the garden under it shows).
  `table3d.js` also stands The Apology, Welcome Tongue and Coral as pieces, and `drawFinger` is the fingertip wherever the flat
  build drew one. The Trouser Fish, Lifeboat Egg, Fish in a Coat and the Excuses show as their family's form: not drawn yet.
- **Tried and taken back:** each form in a run-once-or-never loop, to make a software renderer skip the forms a pixel does not
  need. It measured slower here (10.8 s against 9.0 s a frame).
- **Seen in stills** (`lw-drafts/imago/look/dec03-night-three-*.png`, `dec03-table-pieces-night-*.png`): the finger from the
  sky is the picture of night three; the Twins read as two halves with red cut faces; The Previous Version had been drawn as a
  Doormat on the table (fixed in `draw.js`); the Breath's cloud was a white box (now round and soft).

## Proof (M6b, final code, 3 Dec 2026 07:23 UTC)
- `node test/sim.mjs`: 106 passed, 0 failed (79 before; sections M6b.1 the glass, M6b.2 wet ground and Water, M6b.3 the six rows,
  M6b.4 The Tide, M6b.5 the schedule, M6b.6 the drunk glass, M6b.8 the save). `node test/score.mjs`: 14 passed.
- `node test/fuzz.mjs 120 1` (one process; the random player pours; seeds play nights 1 to 4, every third one nights 4 and 5 on a
  fresh plain): 120 seeds, 0 failed, 1313 s. Seen: pour 3921, rainEnd 3850, coat 153, uncoat 230, drift 5, smellTell 321, smell 49,
  smellDone 30, coralGrow 19, coralLay 147, drink 16, glassFish 16. Drift is rare (5): a Lifeboat seldom has a free cell in front.
- `IMAGO_QS='&flat=1' node test/play.mjs` (port 8996): 102 passed, 0 failed (92 before; the new ten at both sizes: the glass in
  hand on night four, a pour by touch turning a walker into a Trouser Fish, the glass put back, refilling, full again).
- Stills: `/home/codespace/lw-drafts/imago/m6b/` (`tools/m6bshots.mjs`); no page error, no drawing error.
- `node tools/week.mjs 3`: the table above. Not done: the 3D window knows none of M6b (not mine to change).

## The room's own things, and night four's last forms (the director, 3 Dec 2026, 14:20 UTC)
- **The sack, the lamp, the glass and the model house are pieces now**, not flat drawings: one more small program (bake kind 9,
  `propD` in shader.js, picked by `uBake.y`: 1 sack, 2 lamp, 3 glass, 4 house; `uBake.z` lit, how full, window open;
  `uBake2.z` Bent). `win.prop(sel, a, bent)` makes the picture once; `drawProp` in table3d.js stands it in a box; `lampAt` and
  `glassAt` in draw.js fall back to the flat drawing until the picture exists and whenever the 3D look is off. The glass is baked
  at five water levels (quarters). Glass is see-through except at its edges, lip, foot and where water stands behind it.
- **Forms:** 21 Lifeboat Egg (a shell for a hull, a twig, a leaf; its count is 1 with a passenger aboard), 22 Fish in a Coat (a
  yellow raincoat, one head out of the collar, a tail at a cuff for each of the others: its count is how many fish). The
  Trouser Fish is a Fish body with .8 on its code: `legs()` then puts striped cloth down to the ankle (part 4, `trouserCol`).
  Three Little Excuses are Eggs at .62 size (`small` in window3d.js, also on the table).
- **The Previous Version on the wooden board** is a pale stone let into the wood (a thin outline, a fifth of the old fill): a
  real night four had a dozen of them as bright cards and the board read as litter.
- **The aim preview is made every fourth tick**, not every tick: measured on a crowded night four it is a 160 KB copy and
  thirteen ticks, 11 ms here (`pvcost.mjs`), which thirty times a second is a third of a core on this machine and more on a phone.
- **The dev line** says "In development, 3 Dec" (it said M6b): the date is what tells the owner which build his phone holds.
- **Seen in stills** (`lw-drafts/imago/look/dec03b-*.png`): the raincoat and the lifeboat read at once in the window; the glass
  reads as glass and the lamp as a lamp in the tool row; the house stands on the sill. Wrong: the trousers are too thin to see in
  the window (they show on the table and in a peephole); the sack read as a round pot (reshaped after that still: taller, a tied neck with a bow, a ruffled open mouth, one potato looking out; `dec03b-sack-lamp-glass.png`); the
  house's roof is paler than the vermilion of the rest; the "+12" tag is still a flat label on the 3D picture.
- **Proof:** eleven programs compile (`glcheck.mjs`), play.mjs (flat) 102 passed 0 failed, the robot finger drag 4.7% / 0.7% and
  tap 0%, a real night four draws with no shader or drawing error.

## The first ten seconds of night one (the director, 3 Dec 2026, 15:20 UTC)
- **Looked at as a new player who touches nothing** (`lw-drafts/imago/look/`, five stills of the first 21 s): an empty desert
  and an empty board for twenty seconds. The handoff keeps the plain empty through dusk, and night one has nothing to unpack.
- **Who is coming** (window3d.js, view only): for the 600 ticks before an arrival steps onto the far row, it is drawn walking in
  across the desert beyond the plain (an Usher, the Twins, a Moth Choir; not The Tide). The rules are untouched and nothing out
  there can be thrown at. Night one now opens on a stilt-legged figure with a lantern and a long shadow
  (`dec03b-who-is-coming.png`). It also tells the column of every arrival twenty seconds ahead, on every night: the owner may
  want that shorter.
- **The sack's square glows** on night one until the first throw. **The hand's second lesson** (throw at the visitor) comes 2 s
  after the first visitor steps on, not 8 s, on night one.
- **Seen** (`dec03b-first-five-seconds.png`): the figure on the horizon, the gold square, the cream hand carrying a potato up the
  board. Wrong: the potato in the hand is the flat drawing; the first throw the hand teaches lands in the visitor's own column.
- **Proof:** play.mjs (flat) 102 passed 0 failed after these changes.
- **After that look (15:10 UTC):** the hand carries the baked potato, not the flat drawing; the count of guests still waiting
  is a small brass plate screwed to the frame (`dec03b-brass-tag.png`, `dec03b-hand-with-potato.png`). play.mjs (flat) 102 passed
  0 failed on this code.

# How to play (the how-to builder, 3 Dec 2026, 15:13 to about 15:45 UTC; branch `imago-howto`, never pushed)
The owner, before his first play: "im excited to try this new game but i dont know how to play."
## What was built
- **A. The coach line** (`coachLine` in `src/main.js`, drawn by `drawCoach` in `src/view/draw.js`). On the first night ever the
  bottom strip says the one thing to do now, from the night's own state: 1 nothing thrown; 2 thrown, nothing laid (the carrying
  visitor's version when one walks the plain); 3 laid, nothing home; 4 a guest knocks and the latch was never opened; 5 something
  on the shelf, nothing thrown from it; 6 the first shelf throw, for 240 ticks (eight seconds of night), then over for good.
  Steps only go forward (a later step never falls back); step 4 goes quiet once the latch is open (it walks in by itself).
  `imago.coach.v1` in localStorage = `{done, card, tools}`, every read and write in try/catch. The words "A potato: tap a
  square" (something in hand) still win. The pill: cream `#F2E5C7`, weight 600, 14 px (12 or 11 if two lines will not fit),
  on `rgba(20,16,14,0.78)` with a faint cream edge, from 6 px to 4 px short of the pause button; up to two lines, breaking after
  a full stop when it can. It fits inside the 56 px strip at 360 px wide (two 14 px lines need 48 px), so it never goes over the
  tool row. While it shows, the "Night 1" label at the strip's left gives way (it took 64 px the pill needs at 360).
- **B. How to play** (`src/input/howto.js`, the pictures by `drawHowto` in `draw.js`, `drawVisitorSlot` added to `table3d.js`).
  Four panels on one sheet styled like the pause sheet, a picture and a line each, the small line, a 56 px `Start`. Pictures:
  the baked pieces where the 3D look is on (`drawProp` sack, `drawSlotPiece` potato / Fish / Plant / Plant on legs,
  `win.miniVisitor` through `drawVisitorSlot`), the flat forms otherwise; redrawn every frame while the card is open so a piece
  baked late still appears, and the potato flies along its arc. Shown once before a first night when the address has no `new`
  (`S.tick === 0`, night one, `card` not set; the night does not tick: `still` includes `howto.open`). The pause sheet has a new
  56 px row `How to play` under `Go on`; from there the button reads `Back` and returns to the sheet, the night still paused.
- **C. The new tool at dusk**, same pill, nights two to four, for the first 450 ticks, once (the night number goes into `tools`).
  Checked against the rules:
  - lamp (`light.js`): it lights a 3x3 round its square (a whole row when Bent). Kept: "New tonight: the lamp. Set it down and
    light falls there."
  - finger (`finger.js`): a press changes the Thing resting on the square or walking in it (not one on Salt, not a fixture).
    Kept: "New tonight: the finger. Press a Thing and it changes."
  - glass (`water.js`): rain on the 3x3 round the square, CLIPPED at the edges (four or six squares there), one square when
    Bent. "rains on nine squares" was wrong at an edge, so the words are now: **"New tonight: the glass. Pour it and it rains
    there and all around."**
## Decisions where the brief was silent
1. A player whose save is already past night one gets `done` at once (no coach on night two for an old hand).
2. `Again` after an unfinished first night does not restart the coach if it was finished; if not finished it carries on from
   the state of the new night (steps are re-read from the night, the step counter only climbs).
3. Step 6 runs on night ticks (240), so a pause holds it.
4. The new tool's line is marked as shown when its 450 ticks have passed, so a reload inside those fifteen seconds shows it again.
5. The card's button reads `Back` when opened from the pause sheet (one button, but `Start` there would be a lie).
6. Hiding the page while the card is open pauses the night as before; after `Start` the pause sheet is under it and needs `Go on`.
## Proof
- `ONLY_HOWTO=1` runs only the new part of play.mjs; `ONLY_SIZE=390x844` / `360x640` one size (the whole suite at once is over
  the four minute lock). New checks per size (24): the card on a first visit with tick 0 after 30 frames; four panels and Start
  56 px; Start begins the night and is remembered; not shown again; the sheet's row (56 px) opens it over a still night; Back
  returns to the sheet; the coach reads 1, 2, 3, 4, 5, 6 in order through a scripted seed-1 night (throw at 900 onto 45, latch,
  shelf throw onto 24), is over eight seconds later and remembered; after a reload a new night one has no coach and the dev line
  is back; nights two, three and four each show their line at dusk and lose it after fifteen seconds; every pill looked at (114
  per size) holds its text, at most two lines, inside the strip, clear of the pause button.
## Stills (`/home/codespace/lw-drafts/imago/howto/`, flat window, opened one by one)
- **The card, 390x844 and 360x640.** Readable, everything fits at 360 without scrolling. Wrong: (1) the Plant on legs is drawn
  small and reads as a sprout on a stool, not a creature walking; (2) panel 3's lit sill is a gold bar on sand with no window or
  model house, so "the sill" is learned from the words more than the picture; (3) at 390x844 the bottom third of the sheet was
  empty: the pictures are now square on screens 760 px tall or more (`390x844-card-tall-flat.png`), and panel 2's three forms
  were enlarged after that shot (seen at 360x640 only). **The card in the 3D look** (`390x844-card-3d.png`, two minutes for
  the pieces to bake on this machine): the baked sack, a tall Usher on stilts, the potato in flight, and a Thing on legs that
  reads as a creature (much better than the flat one). Wrong there: the Usher shows no bulges for what it carries; panel 2's
  pieces are small (shot before the enlargement); a phone that has not baked them yet shows the flat ones for a moment.
- **Coach 1 to 6.** The pill sits where the eye already is (beside the sack's gold square on step 1). Wrong: (1) step 4's
  words sit at the bottom while the knocking and the ghost finger are at the sill, the full height of the table away; (2) step 6
  ("What you throw tonight falls from the sky tomorrow") shows while the thrown Thing is still in the air, a fine moment, but
  nothing on screen yet shows "the sky tomorrow"; (3) "Night 1" disappears for the whole first night.
- **Nights two to four.** The pill and the tool's glowing square are on screen together; the pill's text is two lines at 360.
  Wrong: the pill points at nothing: an arrow or a matching gold edge would tie the words to the glowing square.

# Night five (the night-five builder, 3 Dec 2026, from 15:30 UTC). Branch `imago-n5`, never pushed.

## What was built
- **The Breath** (`src/sim/wind.js`, `{k:"gust", cell, dir}`): night five on (`BREATH_NIGHT`), not sat on, its 120 tick recovery run
  out (`GUST_RECOVERY`, handoff: 4 s). `dir`: 0 toward the house (row - 1), 1 away, 2 left, 3 right (`DIRS`). The gust's line runs from
  the cell to the edge of the board; a Bent breath blows both ways from the cell at once (`gustParts`). A gust lives `GUST` 15 ticks on
  its line (`S.gusts`). Not a throw: no draft, no flight, `S.stats.gusts`, log line `k: 'gust'` with its `dir`. Token in the tool
  row's column 4 by tap or drag; put back after a gust; the preview is the line with dashed streaks and an arrow; the bottom line
  says "The breath: drag across the table"; coach line at dusk "New tonight: the breath. Drag it across the table and the wind blows
  that way."
- **The Wind contact** (`windStep`, after `waterStep`): every Thing on a live gust's line (resting, or walking into it while the gust
  lives; not a fixture; not on Salt) touches Wind once per gust (`t.latch.gust` = the gust's id; handoff 4.4 "the gust that is moving
  it"). A Thing that changed this tick waits a tick (the gust is still there).
- **Wind, six rows** (rules.js BECOME, ops `blow`, `addresses`, `whistle`; STUBS lines gone): Tuber → **Rolling Spud** (rolls down the
  line, the first solid visitor it meets lays, it stops there); Fish → **Flying Fish** (glides over everything to the end of the line,
  lands as an Egg, Slick); Plant → **Forwarding Addresses** (the Plant and two new seedlings, one brood budget, land on the next three
  cells downwind, clipped at the end); Walker → **Tumbler** (rolls through every visitor on the line, each lays once, then curls into
  an Egg, Legged); Egg → **Runaway Button** (rolls to the end, hits nothing); Bone → **The Whistling Finger** (stays; every walking
  visitor in its row stops and looks 120 ticks, once per gust that touches it). Rooting: transformed, never moved.
- **Gliding** (`t.mode 'glide'`, `t.glide = {kind, land, dir, to, x, z, hit, still}`): owner the world, no cell; moves `GLIDE` 4369 units a
  tick (two cells a second) toward `to` after the movers (`glideStep`), then rests there or nearest (placement rule) and `landed`.
  Dawn brings every glider down where it is before anything else (`windDawn`).
- **The Lifeboat Egg follows the last gust** (the M6b stub): a gust on a Lifeboat sets `t.sail` (it is not tipped into a Runaway
  Button); its drifts on wet ground go that way from then on; never touched by a gust, toward the sill as before.
- **The Weather** (`VISITORS['The Weather']`, kind `weather`, Plant Plant Fish, wants `breath`): every `WEATHER_EVERY` 300 ticks on the
  plain, with a `WEATHER_TELL` 60 tick tell (event `weatherTell`; cheeks puff, its column dashed ahead of it), it gusts from the cell
  in front of it toward the house (`gust` with `by` its id). Husk: a weathervane (`nextArrival(S)`: the next schedule line tonight;
  the vane's arrow, a gold chevron on the far edge of that column, the panel names type and column). Sat on, the breath is out of
  use; evicted by the roof it comes back Bent (both ways).
- **Night five's schedule** (`nights/n5.js`): Ushers, a Tide, a Moth Choir, the Twins and two Weathers (30 s and 120 s); nights six
  and seven replay it. Save **SCHEMA 6**. Panel words for the six forms, The Weather and its husk, and the breath token.

## Decisions where the handoff was silent
1. **Where a gust blows from.** The handoff says "drag a direction across the table: a gust along that line". The gust starts at the
   square chosen at the lift and blows the way the finger was last moving (`gustDirOf` in pointer.js: from the last square before the
   chosen one that differs; dominant axis, rows win a tie; never crossed a square: toward the house) to the edge. So a drag up from
   the token blows at the house; by tap, touch a square behind what you want blown and drag through it.
2. **A gust is a line that lives half a second (15 ticks)**, like rain lives 90: what walks onto it in that time is touched too.
3. **Blown Things glide over everything** (fixtures, visitors, other Things); only a Rolling Spud and a Tumbler touch visitors on the
   way. A Moth Choir in the dark is not solid and is passed through.
4. **Forwarding Addresses**: the Plant itself is one of the three seedlings (with two new Plants, two from the root's brood budget).
   They fly as envelopes (variant `Forwarding Addresses`) and open into plain Plants when they land.
5. **The Tumbler curls into an Egg that keeps Legged** (it left Walker): by the trait rule it walks home as an Egg with legs.
6. **The Whistling Finger whistles for every gust that touches it**, not only the one that made it; it never moves.
7. **A Lifeboat Egg in a gust sails, it does not become a Runaway Button** (a boat is a boat; the handoff gives it "following the last
   gust").
8. **The Weather's wind**: every 10 s, its own column only, from the cell in front of it to the sill; at row 0 nothing. It blows every
   Thing on that line, resting or walking (the handoff says "resting Things"; walkers on that line are already walking home, so
   it changes little and keeps one rule).
9. **The weathervane** shows tonight's next schedule line only; after the last arrival it shows nothing.
10. **Guests**: the handoff gives no new mischief for night five's forms; a Rolling Spud or a Legged Egg from a Tumbler that comes home
    plays the Tuber's or the Egg's guest as before. The chimney (night five's second tool in the handoff) is not built: it is a
    command, a trip of 8 s, a rare trait and twenty surprise objects, a milestone of its own (STUBS still lists it).
11. `S.breath` is the tool; the name `breathMap` is still Potato's Breath (M6b). The visitor's `want` is `'breath'`.

## For the 3D window (night five)
- `S.breath = {readyAt, cell, dir, at, bent}` (ready when `tick >= readyAt`; the ring on the token is `1 - (readyAt - tick)/120`);
  `S.tools.breath.sat` (a Weather on it). `S.gusts = [{id, by, cell, dir, parts: [{dir, cells}], at, until}]`; `S.nextGust`.
  `sim.gustLine`, `sim.gustParts`, `sim.gustCells(cell, dir, bent)`, `sim.gustMap(S)` (56 cells, the direction blowing, -1 none),
  `sim.DIRS`, `sim.nextArrival(S)` are exported for the views.
- A Thing's `mode` may be `'glide'` (owner the world, `cell -1`, `x, z` moving; `t.glide.kind` `roll` / `glide` / `tumble` / `seed`,
  `t.glide.to` its target cell, `t.glide.dir`). `t.sail` (-1, or the Lifeboat's direction), `t.gustDir`, `t.latch.gust` (a gust id).
- New variants: `'Rolling Spud'` (Tuber), `'Flying Fish'` (Fish, while gliding), `'Tumbler'` (Walker, while rolling), `'Runaway Button'`
  (Egg), `'The Whistling Finger'` (Bone), `'Forwarding Addresses'` (Plant, the envelope while flying).
- A visitor's `kind` may be `'weather'`; `v.blowAt` (its next gust; the tell runs from `blowAt - 60`); `v.lookUntil` (stopped by a
  whistle, also a Shadow Twin). Its husk is a weathervane pointing at `nextArrival(S).col`.
- Events: `gust {id, by, cell, dir, cells, until}`, `wind {id, gust, dir}`, `glide {id, kind, to, dir}`, `landed {id, cell, kind}`,
  `gustHit {id, visitor, kind}`, `whistle {id, row, visitors, until}`, `addresses {id, kids}`, `sail {id, dir}`,
  `weatherTell {visitor, at}`, `bent {tool: 'breath'}`, `become` with `contact: 'Wind'`.
- The 3D window was not touched: a Weather shows there as an Usher, gusts are not drawn, gliders jump with the 3D's own smoothing.

## The bots across five nights (`node tools/week.mjs 3`, seeds 1 to 3, mean; 3 Dec). Nights 1 to 4 are unchanged; night five:
| Bot | night | throws (counted for tomorrow) | refused for the cap | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (became parcels) | lays by echoes (visitors emptied) | throws that became parcels | potatoes rolled home at dawn (in the sack) | active at dusk | most Things active | presses | pours | Water contacts (Trouser Fish made, home) | gusts by the breath (by Weathers) | Wind contacts | hits by a Spud or Tumbler |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 5 | 27 (27) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 30 (30) | 3 (1) | 25.7 | 1.3 (1.3) | 64 | 65 | 0 | 0 | 0.3 (0, 0) | 0 (0) | 0 | 0 |
| Gardener | 5 | 21.3 (21.3) | 0 | 9 | 0.3 | 14 | 4.3 of 8 | 0.7 | 28.7 (24.3) | 5 (1.3) | 13.3 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 18.7 (3, 2.7) | 5.3 (4.3) | 20 | 6 |
| Gardener, spams night 2 | 5 | 19.3 (19.3) | 0 | 9 | 0 | 14 | 4 of 8 | 0 | 26.3 (22) | 3 (1) | 9 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 8.7 (1.3, 1.3) | 10 (2.7) | 24 | 10.3 |
| Newcomer | 5 | 25.7 (25.7) | 0 | 9 | 0 | 22 | 3 of 7 | 0 | 30.7 (28.3) | 7.7 (2.3) | 14 | 0 (0) | 64 | 65 | 0 | 0 | 5.7 (3, 1) | 0 (3) | 11.7 | 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 |

The Gardener on night five uses the breath whenever it is ready and a carrying visitor has a potato or walker resting behind it in
its column (it blows from that square at the house). `NOBREATH=1` turns it off.
**What night five did to each bot.** The Gardener blew 5.3 times (two Gardeners: 5.3 and 10), made 20 to 24 Wind contacts and hit
visitors 6 to 10 times with Spuds and Tumblers, but homecomings fell from 16.7 to 14 (blown walkers become Tumblers that curl into
Eggs; part of every drop is night five's different cast, not the breath alone). The Newcomer never uses the breath, yet the Weathers' own 3 gusts made 11.7 Wind contacts and its homecomings fell from 29 to
22. The Spammer empties both Weathers before they ever gust (0 gusts). The Sleeper lets both Weathers gust 15 times over an empty
plain and sit on the breath.

## What I saw in my own stills (`/home/codespace/lw-drafts/imago/n5/`, 412x915, flat window, opened one by one)
- **1, 1b the breath in hand, its preview:** the token is a pale round face with pink cheeks blowing three lines; in hand the
  column lights pale with dashed streaks and an arrow at the sill, in the window too. Wrong: while aiming the token's square is
  empty (the face leaves it, even by tap, where the finger is on the table and nothing is carried); an Usher's lilac disc on the line
  hides the streaks under it.
- **2, 2b a gust blowing, the Spud's hit:** streaks along the whole column; the potato slides up with motion lines and stops one row
  behind the Usher, which lays. Wrong: a Rolling Spud is a potato with three short lines behind it, nothing that says "rolling"; once
  at rest it looks like any potato; the hit itself has no flash, only the laid Thing appearing.
- **3, 3b the six in flight and landed:** Flying Fish has white wings, Forwarding Addresses are envelopes on a stem and open into three
  seedlings in a row, the Runaway Button is an egg with two holes, the Whistling Finger a rib with a tiny bent finger and a note.
  Wrong: the Whistling Finger's finger is a few pixels, it reads as a Bone; the Runaway Button reads as an egg with a face; a glider
  carries a grey ring while it is changing (the becoming cross-fade) which looks like a shadow.
- **4, 4b, 4c The Weather, its tell, its gust:** a grey cloud on three rain legs with pink cheeks and pips; on the table a grey disc
  with cheeks. The tell dashes its column toward the house and the cheeks grow; then the gust blows the potato and the egg ahead of it
  at the house. Wrong: the table disc is the Usher's disc in grey (cheeks too small to tell apart at a glance); the puffing is subtle.
- **5 the weathervane:** a post with a gold-tipped arrow pointing at the column of the next visitor; a gold chevron at the far edge of
  that column, table and window. Wrong: what the emptied Weather laid lands on and around the vane's disc on the table and covers it.
- **6 a Bent breath:** streaks both ways from the square with an arrow at each end; one egg blown to the far edge, one to the sill.
  Reads well. Wrong: nothing on the token says Bent except a second set of lines, small at tray size.
- The play.mjs still `n5-drag-preview` caught the drag half way (the puck still in the window): its moves are coalesced into frames;
  the test now waits two frames before reading.

## Proof (night five, 3 Dec 2026)
- `node test/sim.mjs` 128 passed, 0 failed (106 before; 22 new N5 cases: the command and its checks, the line, not a throw, the
  contact once per gust, walking onto a gust, Salt, each of the six rows, Rooting, no Wind stub, the Lifeboat's sail, The Weather's
  gusts and tell, the weathervane, the Bent breath, the schedule, dawn, the save, the page's direction rule, panel words).
  `node test/score.mjs` 24 passed.
- `node test/fuzz.mjs 60`: 60 seeds, 0 failed (every third seed a fresh plain on nights five and six, the rest nights one to five;
  the random player also blows): gust 3315, wind 7439, glide/landed 6984, gustHit 749, whistle 499, addresses 44, sail 13,
  weatherTell 1269. 1828 s.
- `ONLY_N5=1 ONLY_SIZE=412x915 IMAGO_QS='&flat=1' BASE=http://127.0.0.1:8997/ node test/play.mjs`: 11 passed, 0 failed (the breath by
  tap with a drag up the table, the preview's line, a Rolling Spud into The Weather which lays, put back, not a throw; a save and
  return in the middle of night five; the breath by drag from its token, its preview, a Runaway Button).
- `ONLY_SIZE=390x844 IMAGO_QS='&flat=1' BASE=... node test/play.mjs`: the whole suite at one size, night five's block after night
  four, 87 passed, 0 failed. 360x640 was not run (the lock was busy with other builders' jobs).
- `tools/week.mjs 3`: five nights (above). Stills: `tools/n5shots.mjs` into `lw-drafts/imago/n5/`.

# Night six (the night-six builder, 3 Dec 2026, from 19:08 UTC). Branch `imago-n6`, never pushed.

## What was built
- **The Clock** (`src/sim/clock.js`, `{k:"clock", row}`): night six on (`CLOCK_NIGHT`), not sat on, wound (`CLOCK_RECOVERY` 480 ticks,
  handoff 2: 16 s), no Bent sorry pending. Every Thing on the plain in that row (resting or walking; not a fixture, not gliding,
  not on Salt, not one that already changed this tick) takes one Time step at once, ids ascending; a Lifeboat sets its passenger
  down first, as natural ageing does. Not a throw: no draft, no flight, `S.stats.winds`, log line `k:'clock'` with its `row`. Token
  in the tool row's column 5 by tap or drag (lift on any square of the row); put back after a wind; the preview is the whole row with
  clock hands; the bottom line says "The clock: tap a row".
- **The Bent clock** (sat on by The Creditor, evicted by the roof): a wind says sorry first (`SORRY` 30 ticks, `S.clock.sorry`, event
  `sorry`; a speech bubble and a dashed red row), then every Thing in the row goes one step back in its lineage (`rewind`): id,
  generation, traits and passengers kept; a second Bent wind goes one step further back (`t.back`). Fixture forms in the lineage
  are skipped; labels that are not variants (Something Else, Three Little Excuses, the flying forms) go back to the plain form.
- **The Jar** (handoff 2: slot 6; 4.3: an owner): `{k:"jar", from: slot}` puts a shelf Thing in when the jar is empty (night six on,
  the shelf not sat on); a throw `{from:"jar"}` takes it out like a shelf throw (it is in the sky's draft). Nothing in the jar ages,
  no guest can point at it, the Bent shelf's swaps never reach it. Token in column 6: drag a shelf Thing onto it, or take a shelf
  Thing in hand and tap the jar; drag or tap the full jar to throw what is in it.
- **The Creditor** (`VISITORS['The Creditor']`, kind `creditor`, Bone Bone Egg, wants the clock; `src/sim/eaters.js`): walks
  backwards (drawn from behind); a body contact (step 3, after the copy step): every Thing within one cell of it (Chebyshev, its own
  cell too), resting or walking, takes one Time step once per Creditor (`v.aged`). Its husk is a sundial: what rests on its cell ages
  twice as fast (`contacts.ageStep`). Sits on the clock; evicted, the clock comes back Bent.
- **The Appetite** (kind `appetite`, Tuber, wants the potato sack): after the movers, a walking Appetite eats the resting Thing on its
  cell onto the top of its stack (owner `in`; not a fixture, not one under Potato's Breath, not a Glass Thing). Its tell is its mouth
  drawn open over the next square of its path (`v.tx, v.tz`). On any Salt cell it turns inside out: everything it carries comes out
  at once by the placement rule behind it, as it was (no new trait: nothing struck it), the Salt folds back into its Bone, and it is a
  husk. Its husk is a **well**: a Thing that lands on its cell (a throw or an echo) drops in (owner `{k:"well", at}`) and comes back
  at the next dusk onto the shelf's first free slot, else beside the well. It sits on the sack (which still hands out potatoes);
  evicted, the sack comes back **Bent**: every third potato from it comes out with its eyes open (a Watcher), and the sack's panel
  says which one.
- **Night six's schedule** (`nights/n6.js`): two Ushers, two Creditors (30 s and 120 s), two Appetites (50 s and 140 s), a Moth Choir
  and a Weather; night seven replays it. **SCHEMA 7**. Coach line at dusk: "New tonight: the clock makes a row older, and the jar
  keeps one Thing safe." Panel words for the clock, the jar, both visitors, their husks, the Watcher and the Bent sack.
- **Not built:** the chimney (part 4 of the brief; not reached), the Long Wrist, packing at dawn, the lost night.

## Decisions where the handoff was silent
1. **The tool row has no room for a Bent shelf's eighth slot once the clock and the jar come** (the handoff: sack, five tools, jar).
   The clock takes column 5 and the jar column 6, as the handoff and ENGINEERING say; from night six a Bent shelf's eighth slot hangs
   one step lower, at the left of the bottom strip under the sack (the pause button and the speaker hold the right; the night's number, the words and the coach pill move right of it). Before night six nothing moved.
2. **What the clock touches:** Things resting or walking in the row; not fixtures (a fixture has its own timer; "ages that row" read
   as the Things), not on Salt (the handoff: nothing on Salt ages), not gliding. A Thing whose Time step changes nothing is still
   counted as touched.
3. **The Bent clock's "apologises before each tick"** is a 1 s sorry before the row turns back; the clock cannot be wound again
   while it says sorry. A sorry still pending at dawn turns nothing back.
4. **"One step back in the lineage"** means the form before the current one, skipping fixture entries; a second Bent wind continues
   from where the first left it (`t.back`); any other change starts again from the newest form. A Fish in a Coat with Fish still
   inside is not turned back (they would have no coat). A container that goes back to a form that cannot carry sets its passenger down
   beside it (the spill step): it is not lost.
5. **The Creditor ages once per Thing** for its whole walk (the handoff: "as it passes"); walking Things count. Its reach is drawn as a
   dashed green square round its 3x3, all the time: that is its tell.
6. **What the Appetite eats:** only what rests on the square it stands on (its path), never fixtures; Potato's Breath hides from it
   (as the M6b brief foresaw) and so does the Glass trait (the first effect given to Glass; the handoff's own words). Eaten Things
   come out by the normal laying rule when it is hit (so they leave with the striker's trait, handoff 4.6).
7. **Inside out on Salt:** everything comes out as it was (traits kept: no striker), the Salt folds back into Bone at once, and the
   Appetite is an emptied husk (a well).
8. **The well gives back to the shelf** at the next dusk (the first free slot; else beside the well); a Thing in the well is safe from
   the dawn's Time step. Echoes that land on it go in too. After night seven nothing comes back (there is no next night yet).
9. **The Bent sack** counts potatoes from the moment it is Bent: the 3rd, 6th, 9th... come out as Watchers (a plain potato only).
10. **The jar's throw is a throw** (in tomorrow's sky); putting a Thing in the jar is not.
11. **Night six's cast** keeps a Moth Choir and a Weather from earlier nights (no Tide, no Twins), so the twelve-visitor cap is never
   near and the new two are each met twice.

## For the 3D window (night six)
- `S.clock = {readyAt, row, at, bent, sorry}`: wound when `tick >= readyAt` and no `sorry`; the ring on the token is
  `1 - (readyAt - tick)/480`; the last wind's row and tick; `sorry = {row, at}` while a Bent clock apologises (it turns the row back
  at `at`). `S.tools.clock.sat` (a Creditor on it). `sim.clockTargets(S, row)`, `sim.clockReady(S)` exported.
- `S.jar` (the id kept, 0 empty; the Thing's owner `{k:'jar'}`). `S.tools.sack.bent`, `S.tools.sack.n` (potatoes since Bent);
  `sim.sackNext(S)` (1 to 3: which throw from now comes out a Watcher; 0 straight).
- A Thing's owner may be `{k:'well', at: visitor id}` (down an Appetite's well, off the board until the next dusk); `t.back` (where a
  Bent clock left it in its lineage).
- A visitor's `kind` may be `'creditor'` (draw it from behind: it walks backwards; `v.aged` the ids it has aged; husk a sundial:
  `sim.sundials(S)` the cells) or `'appetite'` (a mouth on legs; its next bite is `cellAt(v.tx, v.tz)` when `v.tx >= 0`; husk a well:
  `sim.wellAt(S, cell)`; count what is down it by owner).
- Events: `tock {row, ids, bent}` (the row's band), `sorry {row, at}`, `bent {tool:'clock'}`, `bent {tool:'sack'}`, `jarIn {id, slot}`,
  `throw` with `from:'jar'`, `credit {visitor, id}`, `eat {visitor, id, cell}`, `insideOut {visitor, ids, cell, salt}`,
  `well {id, visitor}`, `land` with `well` (a throw that dropped in), `wellBack {id, slot | cell}`, `eyesOpen {id}`, `become` with
  `contact: 'Bent clock'`.
- The 3D window was not touched: the Creditor and the Appetite show there as Ushers, their husks as signposts' fallback, the clock's
  tick and the sorry are drawn only on the table.

## The bots across six nights (`node tools/week.mjs 3`, seeds 1 to 3, mean; 3 Dec). Nights 1 to 5 are unchanged; night six:
New columns: winds of the clock (Things aged by them); Things aged by Creditors; Things eaten by Appetites (inside out); Things thrown into a well.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 6 | 31 (31) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 27 (27) | 16 (5) | 20 | 0 (0) | 64 | 65 | 0 | 0 | 1.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 3.7 | 10 (0) | 2 |
| Gardener | 6 | 19.7 (19.7) | 0 | 8 | 1.7 | 5 | 0.7 of 8 | 0 | 21.3 (19.3) | 12 (3.7) | 15 | 0 (0) | 64 | 65 | 3 | 0 | 12 (0.3, 0.3) | 1.3 (3.3) | 4.7 | 1.3 | 0.7 (1.7) | 8 | 1 (0) | 4 |
| Gardener, spams night 2 | 6 | 27.7 (26.3) | 0 | 7.7 | 1.3 | 6 | 1 of 8 | 0.3 | 19.3 (15.3) | 14.3 (2.3) | 17.7 | 1 (1) | 64 | 65 | 0.7 | 0 | 3 (1.3, 0.7) | 9.7 (2.7) | 12 | 12.7 | 0.3 (0.7) | 5.3 | 19.3 (0) | 2.3 |
| Newcomer | 6 | 24 (24) | 0 | 8 | 1.3 | 17.3 | 3 of 7.7 | 0 | 25.7 (19.7) | 16.3 (3.7) | 11.7 | 0 (0) | 64 | 65 | 0 | 0 | 5 (3.3, 0.3) | 0 (1.3) | 0.7 | 0 | 0 (0) | 10.3 | 9.7 (0) | 2.3 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 |

The Gardener winds the clock on night six whenever it is ready, on the row with the most resting Plants (`NOCLOCK=1` turns it off;
without it the Gardener's night six is the same but for 0 winds: 5 homecomings either way).
**What night six did to each bot.** The Appetites ate 1 (Gardener) to 19 (the spamming Gardener) resting Things and the Creditors aged
4 to 10 a night, and no bot ever salted an Appetite (inside out 0): the Gardener's homecomings fell from 14 to 5 and the Newcomer's
from 22 to 17, the Spammer and the Sleeper are unchanged (the Sleeper has all eight visitors sitting, both Creditors on the clock).
The clock barely mattered to the Gardener bot: by night six its plain is at the 64 cap and a resting Plant is rare, so it wound 0.7
times (1.7 Things); the clock as a habit is untested by these bots, as the glass was on night four.

## What I saw in my own stills (`/home/codespace/lw-drafts/imago/n6/`, 412x915, flat window, opened one by one)
- **1, 1b the clock in hand, its preview:** the clock lifts in the held ring in column 5, the jar in column 6 shows the Fish kept in
  it; the preview lights the whole row gold with small clock hands. First shot: the hands were drawn as full clock faces over the
  counters and hid the Plant and the Fish (fixed: small, in each square's corner; reshot and looked at). Wrong still: while aiming
  by tap the clock's square is empty (as the breath's was); the window's row has no hands, only the wash.
- **2 the tick:** a gold band over the row; the Plant became a Walker and the Fish Bones (caught mid cross-fade). Wrong: the winding
  ring on the token starts at nothing and is hard to see for the first seconds; the teal arrow over the clock reads as part of it.
- **3, 3b a Bent clock:** a red dashed row in both views and a "sorry" bubble on the table; then the Fishplant is a Fish again. Reads
  well. Wrong: the bubble sits over a square and can hide what rests there for that second; nothing in the window says sorry.
- **4 The Creditor:** in the window a figure in a long green coat with a ledger, seen from behind (no face), a clock face on its back;
  on the table a green disc with a clock, eyes on the far side, and a dashed green square round its 3x3. Things inside it were aged
  (cross-fades). A sitting Creditor covers the clock token. Wrong: from behind still reads as a front view at a glance (the clock on
  its back looks like a face); the dashed square is the only tell and it is always on.
- **4b the sundial:** a pale disc with a gnomon. Wrong: small; a Thing resting on it hides it on the table.
- **5, 5b The Appetite:** a red mouth with teeth on two legs in the window, a red disc that is all mouth on the table; its next bite
  is a pair of red zigzag teeth on the square in front. After walking it has eaten two (five pips). Reads well. Wrong: the pips sit
  inside the mouth on the table and blur together at five.
- **6 inside out on Salt:** everything it carried is on the squares behind it, the Salt is a Bone again, a well stands there. Wrong:
  the well is drawn first, so on the table the Things laid round it cover most of it; the window shows the well behind an Egg.
- **6b the well with a Thing down it, a Bent shelf:** first shot: the eighth slot hung in the bottom strip under column 5, right on the
  pause button (fixed: it hangs under the sack, the night's number and the words move right; reshot and looked at). Wrong: the slot
  is cut by about 3 px at the bottom of the screen; the Bent sack has no picture of its own on its token.

## Proof (night six, 3 Dec 2026)
- `node test/sim.mjs` 143 passed, 0 failed (128 before; 15 new N6 cases: the clock's checks, not a throw, the row's Time step, the
  Bent clock, the jar and the Bent shelf, the Creditor, its sitting and sundial, the Appetite eating, inside out, the well, the Bent
  sack, the schedule, the save, panel words). `node test/score.mjs` 24 passed.
- `ONLY_N6=1 ONLY_SIZE=412x915 IMAGO_QS='&flat=1' BASE=http://127.0.0.1:8999/ node test/play.mjs`: 12 passed, 0 failed (the clock by tap
  and its row preview, a jar by drag, a save and return, a throw from the jar into The Appetite, a potato by tap into The Creditor, the
  jar by tap, the clock by drag); the same at 390x844: 12 passed. `ONLY_SIZE=390x844 ...` (the whole earlier suite): 87 passed, 0 failed.
  360x640 not run.
- `node test/fuzz.mjs 40`: 40 seeds by six nights, 0 failed (every third seed a fresh plain on nights five and six or six and seven;
  the random player also winds the clock, fills the jar and throws from it): tock 411, sorry 34, jarIn 33, credit 1214, eat 637,
  well 77, eyesOpen 19; insideOut 0 and wellBack 0 (never met by the random player; only `test/sim.mjs` N6.5 proves them). 1639 s.
- `tools/week.mjs 3`: six nights (above). Stills: `tools/n6shots.mjs` into `lw-drafts/imago/n6/`. The chimney: not built.
# Night five in the 3D window (the night-five 3D builder, 3 Dec 2026, 17:09 to about 19:35 UTC). Branch `imago-n5-3d`, never pushed.
## What was drawn (src/view3d/shader.js, window3d.js; draw.js only where the breath's flat face hands over to its piece)
- **The Weather** is a visitor of its own, mover kind 9 (`weatherD`): a grey-blue cloud on two stilts, with a face toward the house
  (two eyes, red cheeks, pursed lips), the Things it carries hanging under it as raindrops (one each, four at most), and a small
  gold vane on its head pointing the way it blows. The two second tell is ON it: for the 60 ticks before it blows it swells, darkens
  to slate, leans back to draw its breath, its cheeks double and its lips open (`puff`, 0 to 1, from `v.blowAt`), and its column
  ahead of it blinks with red chevrons on the ground (a `uGust` entry of the third kind). It also walks in across the desert
  for twenty seconds like the other arrivals. On the table it is a baked piece (bake kind 10, one more small program).
- **Its husk is a weathervane, part of the land** (row 2 husk 4; the fraction on the code is the turn of its arrow): a post, a
  compass cross, the last of its cloud caught at its foot, a red tail and a gold cone of a head that points at the far edge of the
  column where `nextArrival(S)` will enter. Tonight's last arrival gone, it points at the far edge. On the table: kind 3 with
  `n` 3 + the turn, baked for eight turns (the table is seen from the near side, so its z is flipped).
- **Gusts in the window** (`uGust[4]`: first cell, dir + 4 * whose, life; packed from the first entry): along the line, while it
  lives, streaks in the air where the ray crosses three flat and two upright sheets laid along it, chevrons on the ground that
  run the way it blows, and sand lifted off in streaks. The breath's are long warm swooshes (cream, wider); a Weather's are cold
  slate blue, broken, with rain in them. What rests on a gust's squares leans downwind for its half second (row 3, `CD.yz`).
- **Wind's six forms**, codes 23 to 28 (`VARF`; a Wind form on legs keeps its own body): 23 Rolling Spud, a potato squashed into a
  tyre with a tread and a twig for an axle; 24 Flying Fish, a fish with two wide pale wings veined teal; 25 Forwarding
  Addresses, an envelope standing up with a red seal and a seedling out of its top; 26 Tumbler, a ball of its own dark legs round
  a pale knot, like a tumbleweed; 27 Runaway Button, a yolk-yellow sewing button on its edge, four holes, a raised rim, its eye in
  the middle; 28 The Whistling Finger, a Bone with one long crooked finger of skin and a pink nail.
- **Gliding** (`t.mode 'glide'`, which the window did not draw at all before: such Things vanished in 3D until they landed):
  mover kind 4 now takes a heading (`C.z`) and a height to roll about (`B.z`); a throw passes 0 for both, unchanged. The Spud,
  the Tumbler and the Button roll along the ground turning about their middles (angle from the distance along the gust); the
  Fish and the envelopes fly, coming down as they near their square; the envelopes flutter.
- **The breath's token** is a baked piece: kind 9, selector 5 (`propD`): a round pale face on a small cloud, cheeks puffed, eyes
  shut, blowing three streaks to the right; Bent, the face tilts and blows both ways. In the tool row and on the aim puck
  (`breathAt` in draw.js); under a sitting Weather the token shows the Weather's own piece.
- **Uniforms:** the window program declares 103 vec4 slots (99 before, plus `uGust[4]`), of the 224 WebGL promises.
- **glcheck:** twelve programs compile and link (FRAG, FRAG_PORT, bake kinds 0 to 3, 5 to 10; kind 10 is new). Copies of the
  tools used (`batch.mjs`: one browser for a sheet and staged stills; `state5.mjs`: a real night five) in `lw-drafts/imago/n5-3d/tools/`.

## What I saw (stills in `lw-drafts/imago/n5-3d/`, opened one by one, 390 x 844 at q 0.3 on a crowded box: 27 to 40 s a frame)
- **sheet-first.png** (every new piece): the envelope, the Tumbler, the vane side on and the breath token read at once. Wrong
  then, changed after it (not looked at again): the Spud read as a plain potato (now a tread and an axle); the Button's holes did
  not show (now bigger, no rings); the Weather was a small white puff on tall legs (now shorter legs, the cloud a third bigger
  and grey-blue); the Finger read as ribs (now the finger is skin); the vane end on was a line (now a cone for a head).
- **forms-dusk.png** (the six in row 1, a Weather with two, a vane): The Weather reads as a cloud with a face on stilts, the vane's
  gold arrow shows, the Button, envelope, wings and the Finger read. Wrong: the Rolling Spud still reads as a rock at the
  window's distance; the cloud is a little washed out in the dusk light; at q 0.3 everything is soft.
- **gusts-weather-and-breath.png** (a Weather's gust down its column, the breath's along row 2, a Spud rolling, a Fish and an
  envelope in the air): the Weather's cold streaks and rain run down at the house; the fliers read. Wrong: the breath's gust was
  faint on the sand (made brighter and wider after, not looked at again); the chevrons are weak at this sharpness; the
  raindrops a Weather carries are lost.
- **real-night-five-q015.png** (seed 1, the Gardener's night five at tick 3825: the breath's gust four ticks old up column 5 with
  a Rolling Spud gliding in it, a Weather and the Twins walking; `tools/state5.mjs`): drawn with no shader or drawing error,
  15.6 s a frame at q 0.15 (q 0.25 did not give a first frame inside two minutes on this box). The Weather reads at night as a
  pale cloud with a face on stilts in the far rows. Wrong: at q 0.15 nothing smaller than a visitor can be judged (the Spud in
  flight is not readable); the breath's gust reads as a pale bar across the plain rather than streaks; the garden's Trees crowd
  the near rows and hide what lies behind them. A sharper still of a real night five is still owed.
- **Not shot:** the tell alone, the staged night gusts, and the pieces after the second pass (the lock queue).

# Night six in the 3D window (the night-six 3D builder, 3 Dec 2026, 20:57 to about 22:45 UTC). Branch `imago-n6-3d`, never pushed.
## What was drawn (src/view3d/shader.js, window3d.js; draw.js only where a flat drawing hands over to a baked piece)
- **The Creditor** is a visitor of its own, mover kind 10 (`creditorD`): it walks backwards toward the house, so the window sees its
  BACK: a long green coat, a black bowler over the back of its head (hair, no face), a red ledger under its left arm, its knees bending
  away from the house; and strapped on its back like a pack a long-case clock (a wooden trunk with a glass window, a hood with a bone
  dial whose hands turn, an arched top). The clock is a tall box with a pendulum swinging in its trunk, not a round disc, so it does not
  read as a face from behind. Each Thing it carries is a bone weight on a chain in the trunk (four at most). Its reach is drawn on the
  ground: every square of its 3x3 goes old (paler, browner) with an hour ring and twelve ticks (row 3 `.w` of the cells' table = 1.x).
  Table piece: bake kind 11. Who-is-coming draws it walking in across the desert.
- **The Appetite**, mover kind 11 (`appetiteD`): a great round red body that is mostly mouth, facing the house, on two short legs;
  thick dark lips, two rows of bone teeth, a dark mouth and a pink tongue; it chews as it walks; two small eyes on stalks; one lump
  on its belly for each Thing it has eaten (four at most). Its next bite is two rows of red teeth marks on that square, opening and
  shutting (row 3 `.w` = 2). Table piece: bake kind 12.
- **Husks are land** (cells' row 2): a **sundial** (husk 6: a stone post, a bone dial plate with twelve ticks and a red noon mark, a
  brass blade of a gnomon that casts the real sun's shadow) and a **well** (husk 7: a ring of laid stones, dark water that shimmers, a
  wooden frame with a rope and a bucket; the fraction on its code is how many Things are down it, each floating pale on the water).
  On the table: kind 3 with `n` 5 and 6 + count/10.
- **The clock's sweep** (`uClock`, one vec4: the row, how far along, what, strength): a wind runs a band of warm gold light along the
  row from left to right in 0.8 s, led by a dark edge like a clock hand's shadow, over the ground and over what stands there. A Bent
  clock's sorry (its 1 s) holds the whole row in a deepening shadow with a red edge that trembles at the right end and does not
  start: a pause. Then the row turns back: a shadow with a red rim sweeps the other way. Read from `S.clock` (at, row, bent, sorry).
- **What night six does to Things** (feed in window3d.js): a Thing aged by the clock or a Creditor already becomes through `become`
  events, which blend; walkers now blend too (before, a walker that became something else popped: `b2 = body, k = 0`). An eaten
  Thing (`eat`) rises from its square into the Appetite's mouth, shrinking, over 0.65 s. A Thing that drops down a well (`well`)
  falls into it, shrinking, over 0.8 s. An Appetite on Salt (`insideOut`) is drawn for 1.5 s turning inside out: its skin goes to
  its pale pink lining, its mouth shuts, teeth push out all round it, it squashes and sinks into the well it leaves; what it carried
  swells into being behind it (they have no `lay` event: `born` is set from the event). A Thing a well gives back onto the plain
  (`wellBack` with a cell) swells into being.
- **Tokens** (bake kind 9): selector 6 **the clock**, a teal alarm clock on two feet with two brass bells, its face tilted up to
  the eye, its hands baked at eight places round the face and turning with the night; Bent, it leans, its minute hand is red and a
  red arrow runs backwards round its face. Selector 7 **the jar**, glass (see-through but at its edges and foot) with a ridged brass
  lid; the Thing it keeps is its own baked piece drawn first, behind the glass (`jarAt` in draw.js). Both in the tool row and on the
  aim puck (the clock on the puck used to show a potato, in both looks; now a clock). A sitting Creditor on the clock token is its
  own piece. **The Bent sack** (selector 1 with Bent) has a red patch sewn on and the potato looking out has all its eyes open.
- **Uniforms:** the window program declares 104 vec4 slots (103 before, plus `uClock`), of the 224 WebGL promises.
- **glcheck:** fourteen programs compile and link (FRAG, FRAG_PORT, bake kinds 0 to 3, 5 to 12; 11 and 12 are new).
- Debug for stills: `win.debug.creditors [[x,z,carried,phase]]`, `appetites [[x,z,carried,phase,insideOut]]`, `clock [z,along,what,strength]`,
  `marks [[cell,1.9 or 2]]`; husks `[x,z,5]` a sundial, `[x,z,6.2]` a well with two down it. Tools copied to `lw-drafts/imago/n6-3d/tools/`
  (`batch.mjs` with `pre`, `waitMax`, `frames`; `state6.mjs`, `SLEEP=1 AT=2700` for a light plain; `shootreal.mjs` keeps the newest frame).

## What I saw (stills in `lw-drafts/imago/n6-3d/`, opened one by one; the box's load was 8 to 15 all session: 100 to 200 s to a first frame)
- **sheet-first.png** (every new piece): the Appetite, the well and the jar read at once. Wrong then, changed after: the Creditor's
  clock hid its head and coat (now a smaller, lower clock: the bowler and head show above it); the clock token's face was buried in
  its body (now out and tilted up); the sundial's gnomon was side on, a big yellow wedge (now turned, a blade).
- **sheet-second.png:** the Creditor reads as a figure with a clock on its back (bowler, green coat, red ledger); the sundial and
  the Bent clock (leaning, red hand, red arrow) read. Wrong: the Appetite's teeth hid behind its lips (moved forward after; `sheet-third.png` shows them white
  inside the lips; an Appetite with four eaten is only a little fatter than one with one); the Creditor's weights do not show from the table's height; its piece is thin beside the Appetite's.
- **n6-visitors-walk.png** (window, q 0.15, dusk): the Creditor shows its clock and coat with a long shadow, the Appetite a red
  mouth on legs. Wrong: at q 0.15 the reach ring and the teeth marks cannot be seen (the ring was made bolder after, not looked at
  again); the two husks in row 6 are specks; the Creditor's head is hard to find.
- **n6-clock-sweep.png:** the gold band in row 2 was faint against bright dusk sand (made stronger after, with the hand's shadow at its
  front, NOT looked at again).
- **n6-clock-sorry-and-back.png** (260 x 560 at q 0.2, two stills side by side, after making both stronger): the sorry holds row 2 in a
  dark brown shadow with a red end at its right; the turn back is a red rim crossing the row with the shadow behind it. Wrong: at this
  size the red end reads as a smudge, not as something trembling; nothing says "sorry" in words in the window (the table's bubble does);
  the gold of a straight wind and the red of a Bent one are only told apart by colour.
- **n6-inside-out-and-tools.png, tools-zoom.png** (a fresh page staged to night six with a Fish in the jar): the clock token reads
  at once as a clock (face, hands, bells); the jar reads as a jar. Wrong: the Fish in it was a thin teal line at the bottom (drawn
  larger and higher after, not looked at again); in the window the Appetite turning inside out is a pink blob and the sundial and
  the well at row 2 are hard to tell apart at q 0.15.
- **n6-real-night-six.png** (seed 1: the Sleeper's nights 1 to 5, then the Gardener's night six at tick 4201, two Creditors and two
  Appetites on, a Thing in the jar; `SLEEP=1 AT=2700 node state6.mjs`): drawn with no shader or drawing error, at q 0.12; only a few
  pieces had been baked when the lock ran out, so the table shows the flat fallbacks (discs for the visitors, the flat clock face and
  jar), and the window at q 0.12 cannot be judged. A sharp real night six, with every piece baked, is still owed. The Gardener's own
  crowded night six (45 husks) gave no first frame inside 200 s.
- Not drawn or not shot: the jar has no Bent form (the rules give it none); the eighth shelf slot under the sack is the flat shelf's
  own drawing with baked Things in it (nothing new for 3D; its 3 px cut at the screen's foot is layout, not touched).

## Proof (3 Dec 2026)
- glcheck: fourteen programs compile and link.
- `IMAGO_QS='&flat=1' ONLY_SIZE=390x844 ONLY_N6=1 node test/play.mjs`: 12 passed, 0 failed. The whole suite at 390x844: 86 passed,
  1 failed, twice (`thrown again it makes the Usher lay two (lays 1)`: a real drag at a walking Usher on night one). The untouched base
  commit 211d9a00c, served from an archive on the same box minutes later, failed two other timing tests and crashed before reaching that
  one, so the loaded box (load 9 to 11) is the likely cause; it is NOT proved. Nothing in that test's path changed (flat window).

# Night seven (the night-seven builder, 3 Dec 2026, from 21:18 UTC). Branch `imago-n7`, never pushed.

## What was built
- **The Landlord** (`VISITORS['The Landlord']`, kind `landlord`, wants `table`, `src/sim/landlord.js`): twelve Things, two of each
  family (Bone, Egg, Walker, Plant, Fish, Tuber, twice, top first). **As wide as the horizon:** its body is its whole row
  (`visitorCells` gives all seven cells), so any throw or echo whose footprint touches that row hits it; what it lays lands behind it
  **in the column of the impact** (`landlordBehind`), so the garden grows across the plain, not in one column. **A fixed time:** it
  stands in column 3 and walks straight down it at the speed of its line (`LANDLORD_LEN` = 7.5 cells / `cross`), every tick; nothing
  slows, holds, turns, detours or blocks it (vines, The Apology, Blooms, Shadow Twins, a rattle, fences: all ignored; it never
  squeezes). **It feels each form once per row:** a striker whose form (`formName`: Potato, Watcher, Fish, Trouser Fish, Bones...)
  already made it lay in the row it stands in bounces off (event `seen`, `v.bounce`, no lay, no cooldown spent); a step into the next
  row and it has forgotten (`v.struck` cleared, event `forget`). Heavy lays two, Sharp from the bottom, as for everyone.
- **The table** (`S.tools.table`): if the Landlord reaches the door it sits there and **the room turns at once** (`turnRoom`): every
  visitor walking or sitting becomes a dormant token, the tools are free (not Bent: nobody was evicted), what is in the air comes
  down on its target (placement rule; cap respected), what glides comes down where it is, a sorry is dropped, tonight's draft is
  emptied (handoff 7: a failed attempt's throws are never the sky), `S.turned = {visitor, tick, attempt, squat}`, and the night is over.
- **`{k:"again"}`** (`againNight`): after a turn, night seven starts again from the board as it stood (handoff 7.3): tick 0, attempt
  two, the shelf, jar, guests, Bent tools and the plain kept, yesterday's sky falls again, the schedule (Landlord too) comes again;
  the old Landlord stays a dormant token with what it carried. `nextNight` and `againNight` share `startNight`, which now moves
  every kept timer back by the length of the night actually played (`S.tick` at the end), not always 7200.
- **Its husk is a door.** The end of the week is derived, never saved: `weekEnd(S)` = `null` | `'turned'` | `'door'` | `'dawn'`;
  `doorAt`, `weekTally` (homecomings, throws, the oldest Thing kept, how many the Landlord laid).
- **What the player is shown:** a paper card over the window. Door: "The week is over. The Landlord is empty. It left a door on the
  plain. You go outside for the first time, walk across your own garden, get smaller at the far edge, and land on a table in a bigger
  room." with how many came home this week and the oldest Thing kept, a picture of the open door; the button says **A new week**.
  Turned: "The Landlord sat at the table. The room turned. Everything on your shelf is still yours, and so is the plain as it stands.
  Try night seven again from here...", a picture of the room on its side; buttons **Night 7 again** and **A new week**. A turned save
  opened again comes back to its card (main.js no longer starts a fresh week for it).
- **Flat pictures:** in the window a long plum terrace of seven gabled house fronts on ten short legs, the whole width of the window
  at its depth, twelve windows lit for each Thing still inside and dark for each one laid, a shut front door in the middle with two
  eyes over it; drawn behind what rests in its own row. On the table a plum bar across the whole table on the far half of its row
  (what rests in the row shows on the near half), twelve small windows, a door and eyes on the house side. A bounce: a "seen it"
  bubble over the square of the impact for one second, in both views. Its husk: a door standing open with light coming out.
- **Panel words:** "As wide as the plain. It wants the table. A throw anywhere in its row hits it." / "In each row it feels each kind
  of Thing only once." / "Felt in this row: Potato, Fish." (or "Nothing felt in this row yet.") / what it carries. Emptied: "A door.
  When the night is over, the week is over: you go out through it." A tap anywhere on its row picks it (pointer.js).
- **Night seven's schedule** (`nights/n7.js`): the Landlord at 20 s crossing in 200 s (at the table by 220 s), then one of every
  visitor of the week: an Usher, a Moth Choir, The Tide, The Weather, the Twins, The Creditor, The Appetite. **SCHEMA 8.** Coach line
  at dusk: "Tonight: the Landlord. In each row it feels each kind of Thing once, so throw different things."

## Decisions where the handoff was silent
1. **What stops a potato machine gun on night seven.** The handoff's M6 test: "throwing potatoes as fast as possible is not the best
   plan", and the night is "a race to empty it with everything the plain has become". With plain laying rules any spammer empties
   twelve in ten seconds. First rule tried: it feels each form once **for the whole night**: no bot emptied it (best 8.3 of 12; a
   Gardener that aims new forms at it got 4.7). Kept: **once per row, forgetting as it steps** (eight rows): potatoes alone lay at most
   eight; a potato and one other form in some rows, or a few Heavy Things, empty it. Bots: the Spammer lays 8.3 and loses every seed;
   both Gardeners and the Newcomer get the door (table below). The words for a ten year old: "In each row it feels each kind of Thing
   only once."
2. **"A form"** is the form's shown name (`formName`): a Watcher and a plain potato are two forms; traits do not make a new form
   (Heavy Potato is still Potato). A fixture striker (Coral) counts as its family.
3. **"Crosses the plain in a fixed time"** = straight down the middle column, nothing slows, holds or blocks it, it never squeezes.
   Its line's column is always 3; it is never a visitor parcel (the 12 cap never holds it back).
4. **"The room turns at once"** ends the night where it stands. The handoff's whole lost night (a scene as a Thing, Appendix C forms,
   the Thing carrying the shelf back) is **not built**; what is built is its rule core: the same night restarts from the board as it
   stood, intruders dormant, Bent tools stay Bent, the failed throws are not the sky. There is no count of three squatters (the
   15 s countdown) yet: only the Landlord turns the room.
5. **No dawn Time step after a turn** (the room turned before dawn). Dormant Landlords keep their Things (nothing is lost).
6. **The week's end is a card and two buttons**, not a scene: walking out through the door and landing in a bigger room is told in
   words. There is no Week 2 yet: **A new week** starts a fresh week one with the next seed (the old "Dawn. Again").
7. **Night seven's cast** is one of every earlier visitor behind the Landlord: they are its ammunition (what they lay and carry
   becomes new forms) and a reason to use every tool; they sit as usual (the twelve cap is never near: nine at most).
8. **The bar on the table covers the far half of its row** so a Thing resting in the Landlord's row stays visible and tappable.

## For the 3D window (night seven)
- A visitor's `kind` may be `'landlord'`: `visitorCells(v)` is its whole row; it stands at `x = cx(3)`; `v.stack.length` of 12 (lit
  windows); `v.struck` the forms felt in its row now; `v.bounce = {at, col, form}` the last bounce (draw "seen it" over
  `row*7+col` for 30 ticks); husk: a door (`sim.doorAt(S)`).
- `S.tools.table.sat` (the Landlord sitting, only within the tick it turns the room); `S.turned = {visitor, tick, attempt, squat}`
  (null otherwise); `S.attempt`. `sim.weekEnd(S)`, `sim.weekTally(S)`, `sim.canAgain(S)`.
- Events: `seen {visitor, id, form, col}`, `felt {visitor, form, n}`, `forget {visitor, row}`, `sit {tool:'table'}`,
  `roomTurn {visitor, squat}`, `land` with `turned: true` (came down at the turn), `again {n, attempt}`.
- New forms: the Landlord (a terrace on legs as wide as the plain), its door (husk), the week's card (door / room on its side). The
  3D window was not touched: there the Landlord shows as the Usher fallback and the card is drawn by the flat layer over it.

## The bots across seven nights (`node tools/week.mjs 3`, seeds 1 to 3, mean; 3 Dec). Nights 1 to 6 are unchanged; night seven:
New columns: lays by the Landlord (throws that bounced off it, Things left in it at the end), and how many of the three weeks ended with the door or a turned room. The Gardeners on night seven aim at the Landlord with the shelf Thing of a form it has not felt in that row, Heavy first, else a potato (`withLandlord`, `NOLANDLORD=1` turns it off).
| Bot | night | throws (counted for tomorrow) | refused for the cap | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (became parcels) | lays by echoes (visitors emptied) | throws that became parcels | potatoes rolled home at dawn (in the sack) | active at dusk | most Things active | presses | pours | Water contacts (Trouser Fish made, home) | gusts by the breath (by Weathers) | Wind contacts | hits by a Spud or Tumbler | winds of the clock (Things aged) | aged by Creditors | eaten by Appetites (inside out) | into a well | Landlord lays (bounced, left in it) | door / turned |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | - | - |
| Spammer | 7 | 250 (31) | 0 | 7 | 1 | 0 | 7 of 7 | 0.3 | 31 (23) | 1 (0) | 227 | 0 (0) | 64 | 65 | 0 | 0 | 4.3 (0, 0) | 0 (4) | 5.7 | 0.7 | 0 (0) | 13.7 | 23 (0) | 8 | 8.3 (246.7, 3.7) | 0 / 1 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | - | - |
| Gardener | 7 | 26.3 (23) | 0 | 8.7 | 3.3 | 1.3 | 0 of 8 | 0 | 19 (13) | 5.3 (1) | 21 | 0 (0) | 64 | 65 | 0 | 0 | 10.3 (0.3, 0) | 6.3 (7) | 8.3 | 7.7 | 0 (0) | 2.3 | 0 (0) | 8.3 | 11.3 (105, 0.7) | 0.7 / 0.3 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | - | - |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 1.3 | - | - | 7 | 1 (1) | 10.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | - | - |
| Gardener, spams night 2 | 7 | 29.3 (29.3) | 0 | 9 | 0 | 15 | 2 of 8 | 0.3 | 26.3 (21.7) | 4 (0) | 18.3 | 0 (0) | 64 | 65 | 2.3 | 0 | 10.7 (4, 1.3) | 9 (4.3) | 13.7 | 10 | 0.7 (1.3) | 5.3 | 0 (0) | 4 | 12 (8.3, 0) | 1 / 0 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | - | - |
| Newcomer | 7 | 26 (21.7) | 0 | 8.7 | 1.7 | 17.7 | 0.7 of 7.7 | 0 | 23.3 (18.3) | 14.7 (2.7) | 11.7 | 0 (0) | 64 | 65 | 0 | 0 | 6.3 (2.7, 1) | 0 (2.3) | 2 | 0 | 0 (0) | 10 | 2.7 (0) | 3 | 11.7 (1296, 0.3) | 0.7 / 0.3 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | - | - |
| Sleeper | 7 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0, 12) | 0 / 1 |

**What night seven did to each bot.** The **Spammer** throws 250 potatoes at the Landlord's row; 247 bounce, it lays 8.3 (once a
row) and sits at the table in every seed: the room turns. The **Gardener** (aiming new forms) gets the door in 2 of 3 weeks (11.3
lays, 0.7 left); the **spamming Gardener** in all three (12 lays, only 8 bounces). The **Newcomer**, which never aims at it on purpose,
gets the door in 2 of 3: echoes of its own night-six throws fall across the Landlord's row and many are new forms (14.7 lays by echoes on all visitors that
night; 1296 bounces off the Landlord). The **Sleeper** loses the week: the room turns with all twelve inside.

## The chimney: not built (part 4), and how I would build it
Not started: twenty sky objects, a gesture, pictures and tests did not fit whole in the time left after night seven, and the brief
says whole or not at all. What I decided, so the next builder starts from here:
- **The gesture.** The model house over column 3 stays the roof (a throw). The chimney is **its own target: a brick stack on the sill
  over column 4**, against the house's right wall, a full column wide and the same 48 px band as the house (two targets each >= 48
  px; splitting the house's own 59 px in two would make both too small). By drag: carry a shelf (or jar) Thing onto the stack; by
  tap: the Thing in hand, tap the stack. **Only shelf and jar Things** go down it (a sack potato would make rare potatoes for ever).
  It is **not a throw**: no flight, no recovery, not in the sky's draft (handoff 9: Set Down and tools are not recorded).
- **The rule.** `{k:"chimney", from}` (night five on; refused while the shelf is sat on). Owner `{k:"hearth", at: tick + 240}`; at
  `at` it lands on the first free shelf slot (else it waits on the hearth, still owned, until a slot frees; carried over at dawn).
  The first trip a Thing makes each night (`t.chimneyNight !== S.night`) ages it one generation and gives it one rare trait drawn
  from the `chimneyTrait` stream (rng.js already has it); later trips that night are transport only, and the preview line says so
  ("Down the chimney: one generation older and something rare" / "Down the chimney: just a ride tonight").
- **The sky object.** The first use each night draws one of Appendix B's twenty from `chimneyObject` (and its cell from the same
  stream), warns 60 ticks (a shadow on the cell), lands as a Thing whose variant is the object's name, does its one thing, and folds
  into its family (lineage `[fam, '']`). Most map onto helpers that exist: the Chair (The Apology's hold), the Boot (`become` Time on
  the plus), the Second Moon (a 10 s lit 3x3 in `litMap`), the Teaspoon (`become` Water on the row), the Tooth (a 12 s Chalk Line
  fixture), the Sock and the Ruler (`gArr` of a guest), the Button and the Sandwich (a mirrored move/swap, as the arch), the Key
  (`latchOpen`), the Marble (`blow` outward), the Postcard (`nextArrival`, view only), the Receipt (view only, 8 s), the Hat
  (`addTrait` Legged). New work: the Umbrella (reverse the next gust that crosses it), the Comb (three homecomers to one column),
  the Sleeping Saucer (a cell asleep 6 s), the Glove (a homecomer safe 8 s), the Doorknob (a way through one fence 8 s) and the
  Smallest Table (one Thing safe from the environment until dusk). Schema 9 for the hearth and the object.

## What I saw in my own stills (`/home/codespace/lw-drafts/imago/n7/`, 412x915, flat window, opened one by one)
- **1 the Landlord:** in the window a plum terrace of seven gables across the whole width on ten legs, twelve lit windows, a door
  with two eyes in the middle; the Plant and Fish in its row stand in front of its legs (first shot: they were hidden behind it;
  fixed by drawing it behind its own row). On the table a plum bar over the far half of row 5 with twelve small windows; the
  counters in its row show their top halves. Wrong: in the window it is so tall that what rests in the rows **behind** it is hidden
  (a laid Bone at row 6 cannot be seen there, only on the table); the bar's windows on the table are tiny and read as dots.
- **2 seen it:** a "seen it" bubble over the square of the bounce in both views, and one window gone dark for the lay. Reads.
  Wrong: in the window the bubble sits over the Landlord's own windows; nothing marks which forms it felt except the panel.
- **3 its panel:** title, three short lines and what it carries (first shot: the words ran off the bottom of the screen; shortened,
  reshot, fits). Wrong: "Carrying 11" is a long list a child will not read.
- **4 the door:** the door stands open with light at column 3 among twelve laid Things in rows 5 to 7. Wrong: on the table the door
  tile is half covered by the Egg resting on the same square.
- **5 the week's card:** the open door, "The week is over." and the walk out in three lines, the homecomings and the oldest Thing
  kept; one gold button, **A new week**. Wrong: the card covers the plain the player just won on; there is no walk, only words.
- **6 the turned room:** the room on its side, the words, **Night 7 again** gold and **A new week** paper (first shot: the other way
  round; fixed). Wrong: the room on its side is a crude picture (a tilted box); the plain under the card is empty because this
  scene was played with nobody throwing.

## Proof (night seven, 3 Dec 2026)
- `node test/sim.mjs` 152 passed, 0 failed (143 before; 9 new N7 cases: the row and the lay behind in the impact column, each form
  once per row and forgetting, the fixed crossing and the turn, the door and the week's end, Night 7 again, the save (schema 8), the
  schedule and a whole week with nobody playing, words and cards, timed fixtures after a turn). `node test/score.mjs` 24 passed.
- `ONLY_N7=1 ONLY_SIZE=412x915 IMAGO_QS='&flat=1' BASE=http://127.0.0.1:9001/ node test/play.mjs`: 12 passed, 0 failed (the Landlord
  met by a potato by tap, a bounce, a Fish by drag, its panel by a tap on its row, a save and return in the middle, the turn and its
  buttons, Night 7 again, the door, the week over, A new week); the same at 390x844: 12 passed. `ONLY_SIZE=390x844 ...` (the whole
  earlier suite): 84 passed, 0 failed, cut by the four minute cap inside its last section (the 360x640 storage check, 3 cases not reached).
- `tools/week.mjs 3`: seven nights (above). Stills: `tools/n7shots.mjs` into `lw-drafts/imago/n7/`.
- `node test/fuzz.mjs 30` (seven nights, a turned night played again once): **stopped at my one hour limit, not finished.** It
  reported two failures, seeds 6 and 8: "same seed and commands gave a different hash". Cause: the fuzz's own replay keyed commands
  by night and tick, and a night played again (attempt two) has the same night and ticks, so the replay applied attempt one's
  commands twice. Fixed in the harness (the key carries the attempt); the two seeds re-run alone: see the line below. A full 30-seed
  run at seven nights takes over an hour on this box (night seven: a crowd plus twelve more Things, and the turned night played twice).
- Re-run with the fixed harness: `node test/fuzz.mjs 1 6` and `node test/fuzz.mjs 1 8`: 0 failed each (seed 8 plays all seven nights:
  980 Things, 165 lays, 40 sittings, 158 s). Seeds 1 to 5 and 7 passed in the stopped run (it reported only 6 and 8). Seeds 9 to 16:
  the next line, if it finished before I stopped.
- `node test/fuzz.mjs 8 9` (seeds 9 to 16, fixed harness): **8 seeds, 0 failed**, 912 s; seen 1985, felt 62, forget 29, **roomTurn 0,
  again 0**: in these seeds the random thrower (whose throws land all over the plain, so every row's throw hits a Landlord) always
  emptied it, so the turned room and Night 7 again were never met by the fuzz there; `test/sim.mjs` N7.3, N7.5, N7.6, N7.9 prove them.
  Seeds 17 to 30 were not run.

# The three levers (the builder, 3 Dec). Built 4 Dec 2026 from 13:23 UTC on branch `imago-levers-dec03` (night seven's head), never pushed.

The plain sits at its 64 cap from night two for anyone who throws (the director after M4c). Six switches, each one exported
`let` in `src/sim/rules.js`, ALL OFF, so the page, every save and every fuzz line play exactly as before. A tool or a test turns
them on with `setSwitches(switchesFrom('A,D'))`; the bots read `IMAGO_SWITCH=A,D` (`NIGHTS=6 node tools/week.mjs 3`).

## The switches, one line each
For the full plain:
- **A. `ECHO_MELT`**: an echo that nothing picked up on the night it fell (it hit no visitor, never changed form, carries nothing,
  and no command of the player's touched it) melts back into the sky at dawn, before the potatoes roll home: owner `{k:"sky"}`,
  kept in `S.melted`, event `melt {id}`. Only one resting on the plain or waiting as a parcel melts (`src/sim/levers.js`).
- **B. `BODY_CAP`** (on = 40): the cap counts bodies only (everything active but a ground fixture: The Previous Version, Doormat,
  Chalk Line, Coral, Salt, The Apology, Welcome Tongue), at most 40 **instead of** the 64; the ground is not counted at all. What does
  not fit does its impact and waits as a dusk parcel, in `S.parcels` as before (the panel already says "n waiting until dusk.").
  One test for every cap: `capFull(S, self)` in `src/sim/world.js`, used by every place that tested the 64 (laying, landing,
  arriving, producers, coats, addresses, the dusk unpacking).
- **C. `DAWN_PACK`**: at dawn, after the timed fixtures curl up and before the Time step, every permanent fixture (Tree, Nest, The
  Previous Version, Coral, The Apology) that the player did not touch all night is packed into a dormant token: off the plain,
  owner `{k:"packed", at: its first cell}`, its fixture kept in `t.packed`, listed in `S.packed`, event `pack {id, kind}`. Rule only:
  nothing places a token again (that is the dusk screen, not built), so a packed token waits for ever, kept.
- A **touch** (A and C): the Thing a throw threw, and whatever rests (body or ground) on the cells a command aimed at: a throw's
  target cell, a press, a pour's rain, a gust's line, a wound clock's row, the lamp's patch where it was put. Marked once per
  accepted command (`touch` in `levers.js`, called from `apply`), never per tick; only when A or C is on.
For pressure:
- **D. `VISITOR_EXTRA`** (on = 1): on night n every visitor but the Landlord carries n - 1 more Things, its own stack's pattern again
  from the start (an Usher on night three: Fish Fish Egg Fish Fish; on night six it carries 8).
- **E. `SACK_READY`** (on = 60 ticks, 2 s): after a throw from the sack the sack is ready again only 60 ticks later; a shelf
  throw still waits the arm's 24. A new night starts with the sack ready.
- **F. `NO_HEAVY_EARLY`**: on nights one and two, what a potato (any Tuber) makes a visitor lay is born with no trait instead of
  Heavy. Heavy is two things: a Heavy Thing walks home at half speed, and a Heavy Thing thrown makes a visitor lay two.

## Decisions where the brief was silent
1. **A switch is an exported `let`**, not a `const`: one binding per switch that a tool can set (`setSwitches`), read live by every
   importer. `setSwitches` sets all six at once (missing = off), so no test leaks a switch into the next.
2. **"Picked up" (A) is "changed at all"**: an echo's lineage length is remembered when it falls; any becoming (soil, light, water,
   wind, press, a Creditor, the clock) makes it longer. Taking soil is the common case: a potato echo resting on bare soil becomes a
   Vine 60 ticks after it lands, so **in practice A melts the echoes that waited as dusk parcels at the cap**, the echoes that fell
   in the last two seconds, and the ones that landed on ground with no soil.
3. **A walking echo does not melt** (a Walker on its way home is picked up by the house); one inside a visitor, a well, a coat or
   a guest is not on the plain and does not melt. Only echoes that fell **that night** melt; an echo kept one night is kept.
4. **B replaces the 64; it does not add to it.** I built it first as "the 64 and also 40 bodies" and the baseline showed why that is
   nothing: at dawn every thrower's plain is 64 Things of which only about 29 are bodies (about 35 are ground, mostly The Previous
   Version), so the 64 holds the bodies near 29 and a 40 never bites. So B is the director's tried rule (ground not counted) with his
   readable number put back as the cap: at most 40 bodies, however much ground lies under them. Ground cannot run away: a ground
   fixture needs bare soil, one per cell, so the plain holds at most 40 bodies on 56 cells over at most 56 ground fixtures.
5. **B counts as the 64 always has**: a fresh Thing owned by the world counts itself (a split's children), a laid Thing or a guest
   walking back does not.
6. **C packs before the Time step**, so a Bone that becomes The Previous Version at this dawn lies through the next night and is
   packed at the next dawn if nobody touched it. Packing after the step would pack every new Previous Version before anyone saw it.
7. **C packs what was made tonight too** (a Nest an Egg made at midnight): "did not touch all night" is about the player, not the
   fixture's age. A fixture carrying a passenger is never packed.
8. **E is for the sack only.** The sack is the bottomless source; the shelf is seven Things the player earned.
9. **F is for any Tuber striker** (a Watcher, a Rolling Spud), since the trait is the family's leave.
10. **D's extra Things are new Things**, made when the visitor arrives, like its stack (`stats.born` counts them).

## The runs (`NIGHTS=6 node tools/week.mjs 3` with `IMAGO_SWITCH`, seeds 1 to 3, mean, every bot)
Columns as the night-six table, then three new ones: the plain at dawn (every Thing on it after dawn, bodies in brackets),
the parcels at dawn (all; those waiting for dusk in brackets), and how many echoes melted and fixtures were packed at that dawn.
The load on the box was high all afternoon (a browser run of another builder): each run waited up to 8 minutes for it to fall under 2, then ran anyway; each note says which.

### Baseline, every switch off (`every switch off`)
Run note: gave up waiting: load 5.93 at 13:50:18; running anyway; done rc=0 in 148 s at 13:52:46.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 27.7 (17.3) | 0 (0) | 0 / 0 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0 | - | - | 14.7 | 2.3 (2.3) | 42.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (29) | 67.3 (67.3) | 0 / 0 |
| Spammer | 3 | 26 (26) | 0 | 9 | 0 | 0.3 | 7 of 7 | 4.3 | 25 (25) | 3 (1) | 22.7 | 1 (1) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 59 (25.7) | 166 (166) | 0 / 0 |
| Spammer | 4 | 30 (30) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 26 (26) | 6 (2) | 29 | 2.3 (2.3) | 64 | 65 | 0 | 0 | 2.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (26.3) | 271.3 (271.3) | 0 / 0 |
| Spammer | 5 | 27 (27) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 30 (30) | 3 (1) | 25.7 | 1 (1) | 64 | 65 | 0 | 0 | 0.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (28.3) | 373.3 (373.3) | 0 / 0 |
| Spammer | 6 | 36.3 (36.3) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 27 (25.7) | 16 (5) | 21.3 | 0 (0) | 64 | 65 | 0 | 0 | 0.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 4.7 | 15.3 (0) | 2 | 64 (29.3) | 477.7 (477.7) | 0 / 0 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener | 2 | 21 (21) | 0 | 6 | 0 | 15.7 | 7 of 7 | 4.3 | - | - | 3 | 0 (1) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (37.3) | 38.7 (38.7) | 0 / 0 |
| Gardener | 3 | 25 (25) | 0 | 9 | 1 | 10 | 2.3 of 7.7 | 1.3 | 21 (16.7) | 3 (2) | 17.3 | 1.3 (1.3) | 64 | 65 | 42 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (32) | 142.3 (142.3) | 0 / 0 |
| Gardener | 4 | 27 (27) | 0 | 9 | 1.3 | 11.7 | 0.3 of 7.7 | 0 | 25 (24.3) | 6 (2) | 17.3 | 0.3 (0.3) | 64 | 65 | 3 | 0.3 | 11 (4.7, 0.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (29.7) | 249.7 (249.7) | 0 / 0 |
| Gardener | 5 | 21 (21) | 0 | 9 | 1 | 9.7 | 0.7 of 7.7 | 0 | 27 (25.3) | 4 (1.3) | 18 | 1 (1) | 64 | 65 | 0.3 | 0 | 18.3 (2, 1) | 5.3 (4.7) | 18.3 | 6.7 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (30.3) | 341 (341) | 0 / 0 |
| Gardener | 6 | 22 (21.3) | 0 | 7.7 | 2.3 | 9.3 | 2 of 7.7 | 0.3 | 21 (17.3) | 16.3 (3.3) | 10.3 | 0.3 (0.3) | 64 | 65 | 0 | 0 | 19.3 (1.3, 0.7) | 5.7 (3) | 12.7 | 6 | 0 (0) | 13.7 | 9.7 (0) | 3 | 63 (29) | 417.7 (417.7) | 0 / 0 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0.7 | - | - | 9.7 | 2 (2) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (29.3) | 81.3 (81.3) | 0 / 0 |
| Gardener, spams night 2 | 3 | 25.7 (25.7) | 0 | 9 | 1.7 | 8 | 0.7 of 7.7 | 0 | 25 (23) | 3 (1) | 19.3 | 1.7 (1.7) | 64 | 65 | 20.3 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62 (27.3) | 179 (179) | 0 / 0 |
| Gardener, spams night 2 | 4 | 25 (24.3) | 0 | 8.7 | 4.7 | 6.3 | 0 of 7.7 | 0 | 25.7 (25.7) | 7.3 (3) | 20.7 | 1 (1) | 64 | 65 | 1.3 | 0 | 9.7 (1.7, 0.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.7 (28.7) | 276 (276) | 0 / 0 |
| Gardener, spams night 2 | 5 | 21.7 (21.7) | 0 | 9 | 0 | 14.7 | 2 of 7.7 | 0 | 24.3 (22.3) | 4 (1.3) | 10.7 | 1.7 (1.7) | 64 | 65 | 0 | 0 | 7 (1.3, 0.7) | 6 (2.3) | 23 | 11.7 | 0 (0) | 0 | 0 (0) | 0 | 61 (27) | 360.3 (360.3) | 0 / 0 |
| Gardener, spams night 2 | 6 | 17 (17) | 0 | 8 | 0 | 8.3 | 1.3 of 7.7 | 0 | 21.7 (18.3) | 9.7 (2.3) | 10.3 | 0 (0) | 64 | 65 | 0.7 | 0 | 2 (1, 0.3) | 5.3 (0.7) | 13.3 | 5.3 | 0.7 (2) | 9 | 1.3 (0) | 3 | 63 (28) | 431.3 (431.3) | 0 / 0 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6.3 (4) | 0 (0) | 0 / 0 |
| Newcomer | 2 | 23.3 (23.3) | 0 | 6 | 0 | 22.3 | 7 of 7 | 14 | - | - | 0 | 1 (2) | 4.3 | 46.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 45.3 (35.7) | 2.3 (2.3) | 0 / 0 |
| Newcomer | 3 | 28.7 (28.7) | 0 | 9 | 0 | 28 | 7 of 7 | 17.3 | 23.3 (6.3) | 4.7 (1.7) | 8 | 0 (1) | 51.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 60.7 (37.7) | 101.7 (101.7) | 0 / 0 |
| Newcomer | 4 | 28 (28) | 0 | 9 | 0.3 | 23.7 | 4.7 of 7 | 4.3 | 28.7 (20.3) | 9.7 (2.7) | 15.3 | 0 (0) | 64 | 65 | 0 | 0 | 19.3 (12, 4.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (36.3) | 229.3 (229.3) | 0 / 0 |
| Newcomer | 5 | 19.3 (19.3) | 0 | 9 | 2.3 | 14 | 3.3 of 7.3 | 0.7 | 28 (25.3) | 10.3 (2) | 14 | 0 (0) | 64 | 65 | 0 | 0 | 5 (2, 1.3) | 0 (6.7) | 11.7 | 2 | 0 (0) | 0 | 0 (0) | 0 | 61.3 (33) | 338.7 (338.7) | 0 / 0 |
| Newcomer | 6 | 25.7 (25.7) | 0 | 8 | 2.7 | 13 | 1 of 7.3 | 0 | 19.3 (14.3) | 12 (3) | 17 | 0 (0) | 64 | 65 | 0 | 0 | 9.3 (2.7, 1) | 0 (2) | 0.3 | 0 | 0 (0) | 16.3 | 10 (0) | 1.7 | 63.3 (33.3) | 426.7 (426.7) | 0 / 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### A alone, ECHO_MELT (`ECHO_MELT=true`)
Run note: gave up waiting: load 5.83 at 14:00:47; running anyway; done rc=0 in 150 s at 14:03:17.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 27.7 (17.3) | 0 (0) | 0 / 0 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0 | - | - | 14.7 | 2.3 (2.3) | 42.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (29) | 67.3 (67.3) | 0 / 0 |
| Spammer | 3 | 26 (26) | 0 | 9 | 0 | 0.3 | 7 of 7 | 4.3 | 25 (25) | 3 (1) | 22.7 | 1 (1) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 59 (25.7) | 144 (144) | 22 / 0 |
| Spammer | 4 | 30 (30) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 26 (26) | 6 (2) | 29 | 2.3 (2.3) | 64 | 65 | 0 | 0 | 2.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (26.3) | 229.3 (229.3) | 20 / 0 |
| Spammer | 5 | 27 (27) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 30 (30) | 3 (1) | 25.7 | 1 (1) | 64 | 65 | 0 | 0 | 0.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (28.3) | 304.3 (304.3) | 27 / 0 |
| Spammer | 6 | 36.3 (36.3) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 27 (25.7) | 16 (5) | 21.3 | 0 (0) | 64 | 65 | 0 | 0 | 0.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 4.7 | 15.3 (0) | 2 | 64 (29.3) | 397.7 (397.7) | 11 / 0 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener | 2 | 21 (21) | 0 | 6 | 0 | 15.7 | 7 of 7 | 4.3 | - | - | 3 | 0 (1) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (37.3) | 38.7 (38.7) | 0 / 0 |
| Gardener | 3 | 25 (25) | 0 | 9 | 1 | 10 | 2.3 of 7.7 | 1.3 | 21 (16.7) | 3 (2) | 17.3 | 1.3 (1.3) | 64 | 65 | 42 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (32) | 127 (127) | 15.3 / 0 |
| Gardener | 4 | 27 (27) | 0 | 9 | 1.3 | 11.7 | 0.3 of 7.7 | 0 | 25 (24.3) | 6 (2) | 17.3 | 0.3 (0.3) | 64 | 65 | 3 | 0.3 | 11 (4.7, 0.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (29.7) | 214.7 (214.7) | 19.7 / 0 |
| Gardener | 5 | 21 (21) | 0 | 9 | 1 | 9.7 | 0.7 of 7.7 | 0 | 27 (25.3) | 4 (1.3) | 18 | 1 (1) | 64 | 65 | 0.3 | 0 | 18.3 (2, 1) | 5.3 (4.7) | 18.3 | 6.7 | 0 (0) | 0 | 0 (0) | 0 | 62.3 (30) | 283.7 (283.7) | 22.7 / 0 |
| Gardener | 6 | 22.7 (22) | 0 | 7.7 | 2.3 | 10 | 2 of 7.7 | 0.3 | 21 (17.3) | 16.3 (3.3) | 10.7 | 0.3 (0.3) | 64 | 65 | 0 | 0 | 19.7 (1.7, 1) | 5.7 (3) | 12.7 | 6 | 0.3 (1.3) | 13.3 | 9.7 (0) | 3 | 63 (29) | 354.7 (354.7) | 6 / 0 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0.7 | - | - | 9.7 | 2 (2) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (29.3) | 81.3 (81.3) | 0 / 0 |
| Gardener, spams night 2 | 3 | 25.7 (25.7) | 0 | 9 | 1.7 | 8 | 0.7 of 7.7 | 0 | 25 (23) | 3 (1) | 19.3 | 1.7 (1.7) | 64 | 65 | 20.3 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62 (27.3) | 159 (159) | 20 / 0 |
| Gardener, spams night 2 | 4 | 25 (24.3) | 0 | 8.7 | 4.7 | 6.3 | 0 of 7.7 | 0 | 25.7 (25.7) | 7.3 (3) | 20.7 | 1 (1) | 64 | 65 | 1.3 | 0 | 9.7 (1.7, 0.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.7 (28.7) | 235.7 (235.7) | 20.3 / 0 |
| Gardener, spams night 2 | 5 | 21.7 (21.7) | 0 | 9 | 0 | 14.7 | 2 of 7.7 | 0 | 24.3 (22.3) | 4 (1.3) | 10.7 | 1.7 (1.7) | 64 | 65 | 0 | 0 | 7 (1.3, 0.7) | 6 (2.3) | 23 | 11.7 | 0 (0) | 0 | 0 (0) | 0 | 60.7 (26.7) | 299.7 (299.7) | 20.7 / 0 |
| Gardener, spams night 2 | 6 | 18.7 (18.7) | 0 | 8 | 0 | 9.3 | 0.7 of 7.7 | 0 | 21.7 (18) | 10 (2.7) | 10 | 0 (0) | 64 | 65 | 0.7 | 0 | 3 (1.7, 1) | 4.7 (0.7) | 10.7 | 5 | 0.7 (2.3) | 6.7 | 1.3 (0) | 3 | 64 (28) | 358.3 (358.3) | 11.3 / 0 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6.3 (4) | 0 (0) | 0 / 0 |
| Newcomer | 2 | 23.3 (23.3) | 0 | 6 | 0 | 22.3 | 7 of 7 | 14 | - | - | 0 | 1 (2) | 4.3 | 46.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 45.3 (35.7) | 2.3 (2.3) | 0 / 0 |
| Newcomer | 3 | 28.7 (28.7) | 0 | 9 | 0 | 28 | 7 of 7 | 17.3 | 23.3 (6.3) | 4.7 (1.7) | 8 | 0 (1) | 51.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 60.3 (37.3) | 96.3 (96.3) | 5.7 / 0 |
| Newcomer | 4 | 28 (28) | 0 | 9 | 0.3 | 23.7 | 4.7 of 7 | 4.3 | 28.7 (20.3) | 9.7 (2.7) | 15.3 | 0 (0) | 64 | 65 | 0 | 0 | 19.3 (12, 4.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (36.3) | 207.7 (207.7) | 16 / 0 |
| Newcomer | 5 | 19.3 (19.3) | 0 | 9 | 2.3 | 14 | 3.3 of 7.3 | 0.7 | 28 (25.3) | 10.3 (2) | 14 | 0 (0) | 64 | 65 | 0 | 0 | 5 (2, 1.3) | 0 (6.3) | 11.7 | 2 | 0 (0) | 0 | 0 (0) | 0 | 61.3 (33) | 296 (296) | 21 / 0 |
| Newcomer | 6 | 24.7 (24.7) | 0 | 8 | 2.7 | 12.3 | 1 of 7.3 | 0 | 19.3 (15) | 12 (3) | 16.7 | 0 (0) | 64 | 65 | 0 | 0 | 13.7 (2.3, 0.7) | 0 (2) | 0.3 | 0 | 0 (0) | 16.3 | 8.3 (0) | 1.7 | 62.7 (32.7) | 376 (376) | 8.3 / 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### B alone, BODY_CAP 40 (`BODY_CAP=40`)
Run note: gave up waiting: load 5.73 at 14:11:18; running anyway; done rc=0 in 142 s at 14:13:40.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 27.7 (17.3) | 0 (0) | 0 / 0 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 1 | - | - | 4.3 | 4.7 (4.7) | 42.7 | 71 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 65.3 (33.7) | 54.3 (54.3) | 0 / 0 |
| Spammer | 3 | 26 (26) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 25 (23.3) | 3 (1) | 23 | 1 (1) | 71.7 | 74.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 71.3 (36.3) | 153.7 (153.7) | 0 / 0 |
| Spammer | 4 | 30 (30) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 26 (21.3) | 6 (2) | 26.3 | 2.3 (2.3) | 75 | 78 | 0 | 0 | 2 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 74.3 (36.3) | 257 (257) | 0 / 0 |
| Spammer | 5 | 27 (27) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 30 (29) | 3.7 (1) | 24.3 | 2 (2) | 78 | 79.7 | 0 | 0 | 0.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 76.7 (38) | 359.3 (359.3) | 0 / 0 |
| Spammer | 6 | 27.3 (27.3) | 0 | 8 | 0 | 0.3 | 7 of 7 | 0 | 27 (22.7) | 16.7 (4.7) | 19 | 1.3 (1.3) | 78 | 79.7 | 0 | 0 | 1 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 6.3 | 6.3 (0) | 6 | 76.7 (38.3) | 451 (451) | 0 / 0 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener | 2 | 21 (21) | 0 | 6 | 0 | 15.7 | 7 of 7 | 6 | - | - | 5.3 | 0 (1) | 10 | 57 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 56.3 (34.3) | 43.3 (43.3) | 0 / 0 |
| Gardener | 3 | 24.7 (24.7) | 0 | 9 | 0 | 12.7 | 3.3 of 7 | 0.7 | 21 (14) | 3.3 (2.3) | 15.7 | 2.3 (2.3) | 60.7 | 67.7 | 55 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 64.3 (35.3) | 144.7 (144.7) | 0 / 0 |
| Gardener | 4 | 27.7 (27.3) | 0 | 9 | 1.3 | 14.7 | 1.7 of 7 | 0.3 | 24.7 (20.7) | 8.7 (2.3) | 18 | 0.3 (0.3) | 68.3 | 74 | 20.7 | 0 | 8.3 (2.3, 0.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 71.3 (37.7) | 237.3 (237.3) | 0 / 0 |
| Gardener | 5 | 23 (23) | 0 | 9 | 0 | 16.3 | 4 of 7 | 0.3 | 27.3 (24) | 4.7 (2) | 16.3 | 2.3 (2.3) | 73.3 | 76 | 5.7 | 0 | 5.3 (0, 0) | 3.7 (1.3) | 19.7 | 4 | 0 (0) | 0 | 0 (0) | 0 | 69.7 (34) | 331.7 (331.7) | 0 / 0 |
| Gardener | 6 | 23 (23) | 0 | 8 | 0 | 13.7 | 2.7 of 7 | 0 | 23 (15.7) | 13 (3.3) | 15.3 | 1 (1) | 75.3 | 78 | 4.3 | 0 | 4 (1.7, 0.7) | 0.7 (0.7) | 3 | 0.7 | 2.3 (10.3) | 9.3 | 3 (0) | 5.3 | 71.7 (34.7) | 405.7 (405.7) | 0 / 0 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 4.7 | - | - | 6 | 1 (1) | 10 | 65.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (34.7) | 61.7 (61.7) | 0 / 0 |
| Gardener, spams night 2 | 3 | 25.7 (25.7) | 0 | 9 | 1.3 | 9.3 | 2.3 of 7.7 | 0 | 25 (20.3) | 3 (1) | 20.3 | 3 (3) | 67.3 | 74.3 | 29 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 70.3 (36.7) | 160.3 (160.3) | 0 / 0 |
| Gardener, spams night 2 | 4 | 25 (25) | 0 | 8.7 | 2 | 8.7 | 0 of 7.7 | 0 | 25.7 (22) | 7 (2.7) | 20.3 | 0.7 (0.7) | 73 | 75.7 | 3.7 | 0.3 | 11.3 (2.3, 1.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 74 (37.7) | 253.7 (253.7) | 0 / 0 |
| Gardener, spams night 2 | 5 | 21.7 (21.7) | 0 | 9 | 0 | 17.7 | 5 of 7.7 | 1.7 | 25 (19.3) | 5 (2.7) | 15.3 | 2.3 (2.3) | 76 | 77.7 | 0 | 0 | 8.3 (2, 1) | 4.3 (0.7) | 28 | 4.7 | 0 (0) | 0 | 0 (0) | 0 | 69.7 (34) | 337.3 (337.3) | 0 / 0 |
| Gardener, spams night 2 | 6 | 21.3 (21.3) | 0 | 8 | 0 | 11.3 | 3 of 7.7 | 0 | 21.7 (14) | 14 (4) | 15.7 | 0.7 (0.7) | 75.3 | 78.3 | 3 | 0 | 1.7 (0.7, 0.3) | 1.3 (0) | 8.7 | 1.3 | 1.3 (4.3) | 6 | 1.7 (0) | 4.7 | 75 (36.3) | 406 (406) | 0 / 0 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6.3 (4) | 0 (0) | 0 / 0 |
| Newcomer | 2 | 23.3 (23.3) | 0 | 6 | 0 | 22.3 | 7 of 7 | 13.3 | - | - | 0 | 1 (2) | 4.3 | 43.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 42 (33) | 6.3 (6.3) | 0 / 0 |
| Newcomer | 3 | 27.7 (27.7) | 0 | 9 | 0 | 27 | 7 of 7 | 11.7 | 23.3 (9.3) | 8 (3) | 9.3 | 0 (1) | 44.7 | 57 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 49.7 (32.3) | 102.3 (102.3) | 0 / 0 |
| Newcomer | 4 | 30 (30) | 0 | 9 | 0 | 28.7 | 6.3 of 7 | 4 | 27.7 (17.3) | 11.7 (3.3) | 12.3 | 0 (0) | 57 | 63.3 | 0 | 0 | 15 (10.3, 2.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 60 (33.3) | 219.3 (219.3) | 0 / 0 |
| Newcomer | 5 | 24 (24) | 0 | 9 | 0 | 22.7 | 5.7 of 7 | 1.7 | 30 (23) | 10.3 (3) | 14.3 | 0 (0) | 65.7 | 70 | 0 | 0 | 7.7 (4, 1.7) | 0 (0.7) | 2.3 | 0.3 | 0 (0) | 0 | 0 (0) | 0 | 67.3 (37.3) | 314.7 (314.7) | 0 / 0 |
| Newcomer | 6 | 16.7 (16.7) | 0 | 8 | 0.7 | 9.3 | 1.3 of 7.3 | 0 | 24 (21.3) | 14.3 (5.7) | 11.7 | 0 (0) | 69.7 | 71.3 | 0 | 0 | 1.3 (0.7, 0.3) | 0 (0.7) | 0.7 | 0 | 0 (0) | 11 | 0 (0) | 2.3 | 69 (38.7) | 406 (406) | 0 / 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### C alone, DAWN_PACK (`DAWN_PACK=true`)
Run note: gave up waiting: load 4.72 at 14:21:40; running anyway; done rc=0 in 141 s at 14:24:01.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 13.7 (6) | 0 (0) | 0 / 14 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0.3 | - | - | 6 | 4.7 (4.7) | 11.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 34.3 (18) | 52 (52) | 0 / 25 |
| Spammer | 3 | 26 (26) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 25 (17.7) | 3 (1) | 13.7 | 12.7 (12.7) | 41.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 37.3 (16) | 132 (132) | 0 / 14 |
| Spammer | 4 | 30 (30) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 26 (18.7) | 10.7 (3.7) | 17.7 | 11.7 (11.7) | 64 | 65 | 0 | 0 | 3.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 41.3 (15.3) | 215.7 (215.7) | 0 / 11 |
| Spammer | 5 | 27 (27) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 30 (29) | 7.3 (2.3) | 21 | 7 (7) | 64 | 65 | 0 | 0 | 1.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 44 (17.3) | 304.7 (304.7) | 0 / 13 |
| Spammer | 6 | 36.3 (36.3) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 27 (21.3) | 17 (4.7) | 17 | 6 (6) | 64 | 65 | 0 | 0 | 1.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 6.7 | 15.3 (0) | 4.7 | 48.3 (22) | 386 (385.7) | 0 / 9.3 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 5.3 (0.7) | 0 (0) | 0 / 4 |
| Gardener | 2 | 22 (22) | 0 | 6 | 0 | 16.7 | 7 of 7 | 5 | - | - | 0 | 0 (1) | 4.3 | 60.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 44.3 (35.7) | 14 (14) | 0 / 16 |
| Gardener | 3 | 24.7 (24.7) | 0 | 9 | 0.7 | 8 | 0.3 of 7.3 | 0 | 22 (18) | 3 (2) | 15.3 | 1.3 (1.3) | 32 | 65 | 48 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 51.3 (31.7) | 141.7 (141.7) | 0 / 11.3 |
| Gardener | 4 | 28.3 (28.3) | 0 | 9 | 0.3 | 18.3 | 0.3 of 7.3 | 0 | 24.7 (21) | 5 (2) | 21.7 | 0.7 (0.7) | 64 | 65 | 35 | 0 | 4 (1, 0.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 50 (20.3) | 237.7 (237.7) | 0 / 13.3 |
| Gardener | 5 | 25.3 (25.3) | 0 | 9 | 0 | 18.3 | 2 of 7.3 | 0 | 28.3 (25.3) | 3 (1) | 19.7 | 1.3 (1.3) | 64 | 65 | 17 | 0 | 4.3 (1.3, 0.3) | 2 (0) | 3.7 | 2.7 | 0 (0) | 0 | 0 (0) | 0 | 45.3 (16.7) | 317.3 (317.3) | 0 / 18 |
| Gardener | 6 | 23 (23) | 0 | 8 | 0 | 16.7 | 3.3 of 7.3 | 0 | 25.3 (20) | 15.3 (5.3) | 14 | 0.7 (0.7) | 64 | 65 | 36 | 0 | 4 (3, 0.3) | 0 (0) | 0 | 0 | 4.7 (18.7) | 6 | 2 (0) | 6 | 53.3 (21.7) | 380.3 (380.3) | 0 / 10 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 5.3 (0.7) | 0 (0) | 0 / 4 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 1.3 | - | - | 8.3 | 4 (4) | 4.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 39 (30) | 48 (48) | 0 / 21 |
| Gardener, spams night 2 | 3 | 25.3 (25.3) | 0 | 9 | 1.3 | 8 | 0.3 of 7.7 | 0 | 25 (21.7) | 3 (1) | 19.3 | 3.7 (3.7) | 35.3 | 65 | 40.7 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 48 (18) | 167.7 (167.7) | 0 / 12.3 |
| Gardener, spams night 2 | 4 | 27.7 (27.3) | 0 | 8.7 | 0.3 | 20.7 | 2.7 of 7.7 | 0 | 25.3 (20) | 5.7 (2.3) | 19 | 0.7 (0.7) | 64 | 65 | 28 | 0 | 6.3 (2.3, 1) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 45 (18.3) | 246.3 (246.3) | 0 / 18.3 |
| Gardener, spams night 2 | 5 | 24.3 (24.3) | 0 | 9 | 0 | 15 | 2.3 of 7.7 | 0 | 27.3 (23.7) | 2.3 (0) | 17 | 2.7 (2.7) | 64 | 65 | 36.3 | 0 | 1.3 (0.3, 0) | 3 (1) | 7.7 | 3.7 | 0 (0) | 0 | 0 (0) | 0 | 54 (24) | 309 (309) | 0 / 7.3 |
| Gardener, spams night 2 | 6 | 24.7 (24.7) | 0 | 8 | 0 | 19.7 | 5 of 7.7 | 0 | 24.3 (17) | 15.3 (4.3) | 11.3 | 2.7 (2.7) | 64 | 65 | 38 | 0 | 0.7 (0, 0) | 0 (0) | 0 | 0 | 4 (18.7) | 8 | 4.7 (0.3) | 5.7 | 57 (22.3) | 362 (362) | 0 / 5 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6 (3.7) | 0 (0) | 0 / 0.3 |
| Newcomer | 2 | 23 (23) | 0 | 6 | 0 | 22.3 | 7 of 7 | 9.7 | - | - | 0 | 1 (2) | 4.3 | 52.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 33 (27.3) | 2 (2) | 0 / 18 |
| Newcomer | 3 | 28 (28) | 0 | 9 | 0 | 27.3 | 7 of 7 | 12.3 | 23 (6.7) | 6 (1.3) | 6 | 0.3 (1.3) | 19.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 25.3 (21) | 94.7 (94.7) | 0 / 28.3 |
| Newcomer | 4 | 30.7 (30.7) | 0 | 9 | 0 | 29.7 | 7 of 7 | 9.7 | 28 (19.7) | 10.3 (3.7) | 6.7 | 0 (0.3) | 58.3 | 65 | 0 | 0 | 29 (18.3, 4.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 38.7 (23.3) | 210 (210) | 0 / 23 |
| Newcomer | 5 | 27 (27) | 0 | 9 | 0 | 26 | 7 of 7 | 3 | 30.7 (16) | 7.7 (2.7) | 9.3 | 0 (0) | 64 | 65 | 0 | 0 | 11 (6.7, 0.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 36.7 (22.7) | 305.7 (305.7) | 0 / 25.3 |
| Newcomer | 6 | 21.7 (21.7) | 0 | 8 | 0 | 21.7 | 7 of 7 | 3.7 | 27 (17) | 14.7 (5) | 7.3 | 0 (0) | 64 | 65 | 0 | 0 | 4.7 (2.3, 1) | 0 (0) | 0 | 0 | 0 (0) | 11 | 2 (0) | 4.3 | 36 (24) | 369.3 (369.3) | 0 / 26.3 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### D alone, VISITOR_EXTRA 1 (`VISITOR_EXTRA=1`)
Run note: gave up waiting: load 8.35 at 14:32:02; running anyway; done rc=0 in 211 s at 14:35:33.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 27.7 (17.3) | 0 (0) | 0 / 0 |
| Spammer | 2 | 31 (31) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0 | - | - | 17.3 | 2.7 (2.7) | 42.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.3 (27.3) | 76 (76) | 0 / 0 |
| Spammer | 3 | 44 (44) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 31 (30) | 4 (0) | 39.3 | 2 (2) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62 (26) | 218 (218) | 0 / 0 |
| Spammer | 4 | 57 (57) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 44 (44) | 10 (0) | 55.7 | 0 (0) | 64 | 65 | 0 | 0 | 2.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 64 (26.7) | 400 (400) | 0 / 0 |
| Spammer | 5 | 63.3 (63.3) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 57 (57) | 6 (0) | 62.3 | 1 (1) | 64 | 65 | 0 | 0 | 2.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (26.7) | 607.3 (607.3) | 0 / 0 |
| Spammer | 6 | 82.3 (82.3) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 63.3 (57.7) | 40.3 (0.3) | 66 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 1 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 7.3 | 21.3 (0) | 2.3 | 63.3 (27.7) | 834.7 (834.7) | 0 / 0 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener | 2 | 30.3 (30.3) | 0 | 6 | 0 | 25 | 7 of 7 | 6 | - | - | 4 | 0 (1) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (35.7) | 49 (49) | 0 / 0 |
| Gardener | 3 | 41 (41) | 0 | 9 | 3.3 | 17.3 | 2.7 of 7.7 | 0.7 | 30.3 (23.3) | 5.7 (2.7) | 27 | 1 (1) | 64 | 65 | 35 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (31.3) | 202.7 (202.7) | 0 / 0 |
| Gardener | 4 | 51.3 (51) | 0 | 9 | 6 | 18.7 | 0.3 of 8 | 0 | 41 (40) | 9.3 (0.7) | 37.7 | 0.7 (0.7) | 64 | 65 | 0.3 | 0.3 | 16.3 (5.3, 3.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.7 (32) | 372.3 (372.3) | 0 / 0 |
| Gardener | 5 | 25.7 (25.7) | 0 | 6.7 | 1.7 | 8.3 | 0 of 8 | 0 | 51 (50) | 13.7 (2.3) | 18 | 0 (0) | 64 | 65 | 0 | 0.7 | 44.7 (4, 1.7) | 21.7 (14.7) | 34 | 27.7 | 0 (0) | 0 | 0 (0) | 0 | 64 (33.3) | 529 (529) | 0 / 0 |
| Gardener | 6 | 33 (32.7) | 0 | 6.3 | 3.7 | 7.3 | 0 of 8 | 0 | 25.7 (23.7) | 18 (0.3) | 24 | 0.3 (0.3) | 64 | 65 | 0 | 0 | 66.7 (3, 0) | 17.7 (9) | 20.7 | 29.3 | 0.7 (3.3) | 28.7 | 8 (0) | 0.7 | 63.3 (33) | 667.7 (667.7) | 0 / 0 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener, spams night 2 | 2 | 31 (31) | 0 | 6 | 0 | 0.7 | 7 of 7 | 3.3 | - | - | 11.3 | 2.3 (2.3) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (28.3) | 91.3 (91.3) | 0 / 0 |
| Gardener, spams night 2 | 3 | 40.7 (40.3) | 0 | 8.7 | 2 | 21 | 1.7 of 7.3 | 0.3 | 31 (30.3) | 4 (0) | 21.7 | 1.7 (1.7) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 60.7 (26.3) | 219 (219) | 0 / 0 |
| Gardener, spams night 2 | 4 | 42.3 (41.7) | 0 | 8.7 | 3.7 | 20.3 | 0.7 of 8 | 0 | 40.3 (36) | 20.7 (3.3) | 28.7 | 1.3 (1.3) | 64 | 65 | 0.3 | 0.7 | 20.3 (7.3, 3.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (30.3) | 369.3 (369.3) | 0 / 0 |
| Gardener, spams night 2 | 5 | 26.3 (26.3) | 0 | 9 | 0 | 18.7 | 2 of 8 | 0 | 41.7 (36.7) | 16 (1.7) | 14.3 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 35.3 (4, 1.3) | 26 (9.7) | 59 | 47 | 0 (0) | 0 | 0 (0) | 0 | 63 (33.7) | 520.7 (520.7) | 0 / 0 |
| Gardener, spams night 2 | 6 | 47.3 (45.7) | 0 | 6.7 | 3 | 23 | 0.7 of 8 | 2 | 26.3 (17.3) | 33 (0.3) | 21.3 | 1 (1) | 64 | 65 | 0 | 0 | 28.3 (2.7, 1.3) | 25.3 (7.3) | 47.7 | 44 | 1.3 (6.3) | 35 | 39.7 (0) | 0 | 63 (32.7) | 648 (648) | 0 / 0 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6.3 (4) | 0 (0) | 0 / 0 |
| Newcomer | 2 | 29 (29) | 0 | 6 | 0 | 28 | 7 of 7 | 12 | - | - | 0 | 1 (2) | 4.3 | 48 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 47 (38) | 3.3 (3.3) | 0 / 0 |
| Newcomer | 3 | 46 (46) | 0 | 9 | 0 | 45 | 7 of 7 | 15.3 | 29 (6) | 8 (1.3) | 7 | 0 (1) | 42.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (39.7) | 113.7 (113.7) | 0 / 0 |
| Newcomer | 4 | 51 (50.7) | 0 | 9 | 1.7 | 40.3 | 4.3 of 7.3 | 2 | 46 (36) | 20 (3.3) | 29 | 0 (0) | 64 | 65 | 0 | 0 | 22.7 (14.3, 5) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62 (34.3) | 293.3 (293.3) | 0 / 0 |
| Newcomer | 5 | 38.7 (38) | 0 | 9 | 1.3 | 30.3 | 1.7 of 7.3 | 0 | 50.7 (47.3) | 14.7 (2.7) | 24.3 | 0 (0) | 64 | 65 | 0 | 0 | 11.3 (5, 1) | 0 (4.3) | 10 | 0.3 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (33) | 457 (457) | 0 / 0 |
| Newcomer | 6 | 30.7 (30) | 0 | 7.7 | 4 | 12.7 | 1 of 8 | 3 | 38 (31.7) | 27 (1) | 16.7 | 0 (0) | 64 | 65 | 0 | 0 | 4.3 (2.7, 0.3) | 0 (4.3) | 4.7 | 0 | 0 (0) | 21 | 14 (0) | 0.3 | 63.7 (33) | 603.3 (603.3) | 0 / 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### E alone, SACK_READY 60 (`SACK_READY=60`)
Run note: gave up waiting: load 7.49 at 14:43:33; running anyway; done rc=0 in 179 s at 14:46:32.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 45 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 26.3 (16) | 0 (0) | 0 / 0 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0 | 7 of 7 | 5.3 | - | - | 9.7 | 3 (3) | 37 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 57.3 (22) | 66.3 (66.3) | 0 / 0 |
| Spammer | 3 | 29.3 (29.3) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 25 (24) | 3 (1) | 26.3 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (26) | 173 (173) | 0 / 0 |
| Spammer | 4 | 32 (32) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 29.3 (29.3) | 6 (2) | 31 | 0 (0) | 64 | 65 | 0 | 0 | 4.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 64 (25.3) | 285.7 (285.7) | 0 / 0 |
| Spammer | 5 | 29 (29) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 32 (32) | 2.7 (0.7) | 28 | 1 (1) | 64 | 65 | 0 | 0 | 1.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (25.3) | 395.7 (395.7) | 0 / 0 |
| Spammer | 6 | 25 (25) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 29 (27) | 15.7 (4.7) | 19.3 | 0 (0) | 64 | 65 | 0 | 0 | 1 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 6 | 4 (0) | 4 | 64 (26) | 488.7 (488.7) | 0 / 0 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener | 2 | 21 (21) | 0 | 6 | 0 | 15.7 | 7 of 7 | 4.3 | - | - | 3 | 0 (1) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (37.3) | 38.7 (38.7) | 0 / 0 |
| Gardener | 3 | 25 (25) | 0 | 9 | 1.3 | 9 | 2.3 of 7.7 | 6.3 | 21 (19.7) | 3 (2) | 18.7 | 1.7 (1.7) | 64 | 65 | 32.3 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.3 (33.3) | 135.7 (135.7) | 0 / 0 |
| Gardener | 4 | 28.7 (28.7) | 0 | 9 | 3.7 | 9.3 | 0 of 7.7 | 0 | 25 (24.3) | 5.3 (1.7) | 20.3 | 0 (0) | 64 | 65 | 16.7 | 0 | 9.3 (2.7, 2.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 64 (30.3) | 251.3 (251.3) | 0 / 0 |
| Gardener | 5 | 18 (18) | 0 | 9 | 0.3 | 12.3 | 4 of 7.7 | 0.3 | 28.7 (24.7) | 4.7 (1.7) | 10 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 15.3 (1.3, 0.7) | 10 (5.3) | 29.7 | 12 | 0 (0) | 0 | 0 (0) | 0 | 61 (28) | 340.7 (340.7) | 0 / 0 |
| Gardener | 6 | 18 (18) | 0 | 8 | 1.3 | 4 | 0.3 of 7.7 | 0 | 18 (16) | 12.3 (3) | 11.3 | 0.3 (0.3) | 64 | 65 | 2.3 | 0 | 22.3 (0, 0) | 5 (2.3) | 7.7 | 5.3 | 0.7 (3) | 11.7 | 3.7 (0) | 3.3 | 63.3 (30) | 415.3 (415.3) | 0 / 0 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 2 | - | - | 6.3 | 2.3 (2.3) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.3 (27.3) | 80.3 (80.3) | 0 / 0 |
| Gardener, spams night 2 | 3 | 25.7 (25.7) | 0 | 9 | 3.7 | 3.7 | 1.3 of 7.7 | 0.3 | 25 (25) | 1 (0) | 21 | 1.3 (1.3) | 64 | 65 | 0.7 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62 (27.3) | 182 (182) | 0 / 0 |
| Gardener, spams night 2 | 4 | 27.7 (27.3) | 0 | 8.7 | 3 | 9.3 | 0.3 of 8 | 0 | 25.7 (25) | 5 (2) | 20.3 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 19 (3, 2.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (29.3) | 285 (285) | 0 / 0 |
| Gardener, spams night 2 | 5 | 17.7 (17.7) | 0 | 9 | 0 | 9.7 | 1.3 of 8 | 0 | 27.3 (25.7) | 3 (0.7) | 10 | 0 (0) | 64 | 65 | 0 | 0 | 53 (5, 5) | 10.3 (3) | 31 | 11.3 | 0 (0) | 0 | 0 (0) | 0 | 63.7 (30.7) | 378.7 (378.7) | 0 / 0 |
| Gardener, spams night 2 | 6 | 13.7 (13.7) | 0 | 8 | 1 | 3.3 | 1 of 8 | 0 | 17.7 (15.7) | 11.3 (4) | 9.3 | 0.3 (0.3) | 64 | 65 | 0 | 0 | 61.3 (0.7, 0) | 8.7 (4.3) | 12.3 | 9.3 | 0 (0) | 14.3 | 4 (0) | 1.7 | 63.3 (31.3) | 456.7 (456.7) | 0 / 0 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6.3 (4) | 0 (0) | 0 / 0 |
| Newcomer | 2 | 23.3 (23.3) | 0 | 6 | 0 | 22.3 | 7 of 7 | 14 | - | - | 0 | 1 (2) | 4.3 | 46.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 45.3 (35.7) | 2.3 (2.3) | 0 / 0 |
| Newcomer | 3 | 28.7 (28.7) | 0 | 9 | 0 | 28 | 7 of 7 | 17.3 | 23.3 (6.3) | 4.7 (1.7) | 8 | 0 (1) | 51.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 60.7 (37.7) | 101.7 (101.7) | 0 / 0 |
| Newcomer | 4 | 28 (28) | 0 | 9 | 0.7 | 23.7 | 5 of 7 | 4.3 | 28.7 (20.3) | 9.7 (2.7) | 15.3 | 0 (0) | 64 | 65 | 0 | 0 | 19.3 (12, 4.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (36.3) | 228.7 (228.7) | 0 / 0 |
| Newcomer | 5 | 21.7 (21.7) | 0 | 9 | 1.7 | 16 | 3.3 of 7.3 | 0.7 | 28 (25) | 9.3 (2) | 16.3 | 0 (0) | 64 | 65 | 0 | 0 | 6.7 (2.3, 1) | 0 (3.3) | 8 | 1.7 | 0 (0) | 0 | 0 (0) | 0 | 61.3 (32.7) | 339 (339) | 0 / 0 |
| Newcomer | 6 | 19.3 (19.3) | 0 | 7.3 | 2 | 11 | 1 of 7.3 | 0 | 21.7 (15.3) | 13.3 (3) | 11 | 0 (0) | 64 | 65 | 0 | 0 | 3 (1.7, 0) | 0 (0.3) | 0.3 | 0 | 0 (0) | 13.3 | 9.7 (0) | 2.3 | 63.7 (33.7) | 419 (419) | 0 / 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### F alone, NO_HEAVY_EARLY (`NO_HEAVY_EARLY=true`)
Run note: gave up waiting: load 5.29 at 14:54:33; running anyway; done rc=0 in 117 s at 14:56:30.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 7 | 7 of 7 | 4 | - | - | 0 | 19 (19) | 0 | 51 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 32 (21.7) | 0 (0) | 0 / 0 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0 | 7 of 7 | 0 | - | - | 19 | 1 (1) | 50 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (33) | 75.7 (75.7) | 0 / 0 |
| Spammer | 3 | 26 (26) | 0 | 9 | 0 | 1 | 7 of 7 | 10 | 25 (22.7) | 3 (1) | 17.3 | 3.7 (3.7) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 50.7 (18.7) | 166 (166) | 0 / 0 |
| Spammer | 4 | 30 (30) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 26 (26) | 6.7 (2) | 28.7 | 4 (4) | 64 | 65 | 0 | 0 | 2.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 60 (23.7) | 263 (263) | 0 / 0 |
| Spammer | 5 | 27 (27) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 30 (29.7) | 3 (1) | 24.7 | 1 (1) | 64 | 65 | 0 | 0 | 0.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (25.3) | 355.3 (355.3) | 0 / 0 |
| Spammer | 6 | 28.7 (28.7) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 27 (25.7) | 16 (5) | 18.7 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 1 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 4.7 | 7.7 (0) | 3.3 | 63.3 (25) | 442.7 (442.7) | 0 / 0 |
| Gardener | 1 | 21 (21) | 0 | 7 | 0 | 21.7 | 7 of 7 | 9.3 | - | - | 0 | 6.3 (6.3) | 0 | 18 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 8.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener | 2 | 25.7 (25.7) | 0 | 6 | 0 | 20 | 7 of 7 | 11 | - | - | 0 | 0 (0.3) | 4.7 | 64 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 64 (42.3) | 29 (29) | 0 / 0 |
| Gardener | 3 | 26 (26) | 0 | 9 | 0.3 | 14 | 4.7 of 7.3 | 0.3 | 25.7 (20.3) | 3.3 (1.3) | 17.3 | 0.7 (0.7) | 64 | 65 | 49.7 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (31.7) | 172 (172) | 0 / 0 |
| Gardener | 4 | 27.3 (27.3) | 0 | 9 | 1 | 10.7 | 0 of 7.3 | 0 | 26 (24.3) | 6.7 (2.3) | 20.7 | 0.3 (0.3) | 64 | 65 | 19.3 | 0.3 | 11 (3, 1) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.7 (29.3) | 284.7 (284.7) | 0 / 0 |
| Gardener | 5 | 16.7 (16.7) | 0 | 9 | 0 | 9.7 | 2 of 7.3 | 0 | 27.3 (24.7) | 4.3 (1.7) | 10 | 1.3 (1.3) | 64 | 65 | 0 | 0 | 22 (2.7, 1) | 10 (5.3) | 28 | 11 | 0 (0) | 0 | 0 (0) | 0 | 62 (29) | 379.3 (379.3) | 0 / 0 |
| Gardener | 6 | 13.7 (13.3) | 0 | 8 | 0.3 | 3.7 | 0.3 of 7.3 | 0 | 16.7 (14.3) | 11.3 (3.3) | 10 | 0.3 (0.3) | 64 | 65 | 0 | 0 | 27.3 (0, 0) | 5.7 (2) | 5 | 5.7 | 0.3 (0.7) | 10 | 0.7 (0) | 3.3 | 63.3 (29) | 451 (451) | 0 / 0 |
| Gardener, spams night 2 | 1 | 21 (21) | 0 | 7 | 0 | 21.7 | 7 of 7 | 9.3 | - | - | 0 | 6.3 (6.3) | 0 | 18 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 8.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.3 | 7 of 7 | 0 | - | - | 8 | 2.3 (2.3) | 4.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (37.7) | 47 (47) | 0 / 0 |
| Gardener, spams night 2 | 3 | 26 (26) | 0 | 9 | 0 | 13.3 | 3.3 of 7 | 1.3 | 25 (18) | 3 (1) | 15.3 | 5.3 (5.3) | 64 | 65 | 35.7 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 58.7 (26.7) | 150.7 (150.7) | 0 / 0 |
| Gardener, spams night 2 | 4 | 27.7 (27.7) | 0 | 9 | 1 | 13.7 | 0.7 of 7 | 0 | 26 (24) | 9 (2) | 23.3 | 0 (0) | 64 | 65 | 9.3 | 0 | 6.3 (1, 0.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.7 (28.3) | 240.7 (240.7) | 0 / 0 |
| Gardener, spams night 2 | 5 | 20 (20) | 0 | 9 | 0 | 14 | 3.7 of 7 | 0 | 27.7 (23.7) | 8 (4) | 13 | 1.7 (1.7) | 64 | 65 | 0 | 0 | 10 (1.7, 1.7) | 6.7 (1.3) | 23.7 | 7.3 | 0 (0) | 0 | 0 (0) | 0 | 60 (25) | 321.7 (321.7) | 0 / 0 |
| Gardener, spams night 2 | 6 | 19.7 (19.7) | 0 | 8 | 0 | 9 | 1 of 7 | 0 | 20 (16) | 15.7 (4.3) | 10.7 | 1.3 (1.3) | 64 | 65 | 0.7 | 0 | 5 (1.3, 0.3) | 4 (1) | 7 | 3.7 | 0.7 (3.3) | 6 | 4.3 (0) | 4 | 61.7 (25.7) | 386.3 (386.3) | 0 / 0 |
| Newcomer | 1 | 22 (22) | 0 | 7 | 0 | 28 | 7 of 7 | 5.7 | - | - | 0 | 2 (2) | 1 | 15.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 13.3 (7) | 0 (0) | 0 / 0 |
| Newcomer | 2 | 23.3 (23.3) | 0 | 6 | 0 | 22.3 | 7 of 7 | 10.7 | - | - | 0 | 0.7 (1.7) | 7 | 42.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 36.3 (24.7) | 5.3 (5.3) | 0 / 0 |
| Newcomer | 3 | 28 (28) | 0 | 9 | 0 | 27.3 | 7 of 7 | 4 | 23.3 (6.3) | 5.3 (2.3) | 5.3 | 0 (0.7) | 39.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.3 (37) | 97.7 (97.7) | 0 / 0 |
| Newcomer | 4 | 29.3 (29.3) | 0 | 9 | 0.3 | 26.3 | 5.3 of 7 | 5 | 28 (18.7) | 12.3 (2.7) | 12.7 | 0 (0) | 64 | 65 | 0 | 0 | 17.3 (11, 3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.3 (31.7) | 205 (205) | 0 / 0 |
| Newcomer | 5 | 23.7 (23.7) | 0 | 9 | 0.7 | 20.7 | 3.7 of 7.3 | 0 | 29.3 (25.7) | 14.3 (4.7) | 14.3 | 0 (0) | 64 | 65 | 0 | 0 | 7.3 (4.7, 1.7) | 0 (0.3) | 1.3 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62 (29.7) | 303.3 (303.3) | 0 / 0 |
| Newcomer | 6 | 13.3 (13.3) | 0 | 8 | 1.3 | 7 | 1.7 of 7.7 | 0 | 23.7 (21.7) | 18.3 (5.7) | 5.7 | 0 (0) | 64 | 65 | 0 | 0 | 3.7 (3, 0.3) | 0 (1) | 1.3 | 0 | 0 (0) | 4.3 | 6 (0) | 0.7 | 63.3 (29.3) | 382 (382) | 0 / 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### The pairs, and why these two
A+C for the full plain: the two act on different parts (A cuts what flows into the pile, C clears what sits unused on the plain), so they should add; B overlaps with C (both make room for bodies) and makes the plain show more Things than today. A+D for pressure: D is the only pressure switch that changed anything, but alone it floods the pile, mostly with the echoes of the extra throws, and A is the one switch that removes exactly those. The pairs waited at most 3 minutes for the load (it never fell under 2 all afternoon).

### Pair A+C (`ECHO_MELT=true DAWN_PACK=true`)
Run note: gave up waiting: load 5.11 at 15:24:05; running anyway; done rc=0 in 145 s at 15:26:30.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 13.7 (6) | 0 (0) | 0 / 14 |
| Spammer | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0.3 | - | - | 6 | 4.7 (4.7) | 11.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 34.3 (18) | 52 (52) | 0 / 25 |
| Spammer | 3 | 26 (26) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 25 (17.7) | 3 (1) | 13.7 | 12.7 (12.7) | 41.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 37.3 (16) | 114.7 (114.7) | 17.3 / 14 |
| Spammer | 4 | 30 (30) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 26 (19) | 10.7 (3.7) | 17.7 | 10.3 (10.3) | 64 | 65 | 0 | 0 | 3.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 41 (14.7) | 188.7 (188.7) | 13.3 / 12.7 |
| Spammer | 5 | 27 (27) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 30 (26.7) | 6.3 (2) | 19 | 9 (9) | 64 | 65 | 0 | 0 | 2 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 44.3 (18.7) | 248 (248) | 24 / 10.3 |
| Spammer | 6 | 37.3 (37.3) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 27 (19) | 17.7 (4.7) | 16 | 6.7 (6.7) | 64 | 65 | 0 | 0 | 1 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 7 | 16.3 (0) | 6 | 49.3 (22.3) | 323.3 (323.3) | 5.7 / 8 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 5.3 (0.7) | 0 (0) | 0 / 4 |
| Gardener | 2 | 22 (22) | 0 | 6 | 0 | 16.7 | 7 of 7 | 5 | - | - | 0 | 0 (1) | 4.3 | 60.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 44.3 (35.7) | 14 (14) | 0 / 16 |
| Gardener | 3 | 24.7 (24.7) | 0 | 9 | 0.7 | 8 | 0.3 of 7.3 | 0 | 22 (18) | 3 (2) | 15.3 | 1.3 (1.3) | 32 | 65 | 48 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 51.3 (31.7) | 124.3 (124.3) | 17.3 / 11.3 |
| Gardener | 4 | 28.3 (28.3) | 0 | 9 | 0.3 | 18.3 | 0.3 of 7.3 | 0 | 24.7 (21) | 5 (2) | 21.7 | 0.7 (0.7) | 64 | 65 | 35 | 0 | 4 (1, 0.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 50 (20.3) | 203.7 (203.7) | 16.7 / 13.3 |
| Gardener | 5 | 25.3 (25.3) | 0 | 9 | 0 | 18.3 | 2 of 7.3 | 0 | 28.3 (25.3) | 3 (1) | 19.7 | 1.3 (1.3) | 64 | 65 | 17 | 0 | 4.3 (1.3, 0.3) | 2 (0) | 3.7 | 2.7 | 0 (0) | 0 | 0 (0) | 0 | 45.3 (16.7) | 260 (260) | 23.3 / 18 |
| Gardener | 6 | 23 (23) | 0 | 8 | 0 | 16.7 | 3.3 of 7.3 | 0 | 25.3 (20) | 15.3 (5.3) | 14 | 0.7 (0.7) | 64 | 65 | 36 | 0 | 4 (3, 0.3) | 0 (0) | 0 | 0 | 4.7 (18.7) | 6 | 2 (0) | 6 | 53.3 (21.7) | 317.7 (317.7) | 5.3 / 10 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 5.3 (0.7) | 0 (0) | 0 / 4 |
| Gardener, spams night 2 | 2 | 25 (25) | 0 | 6 | 0 | 0.7 | 7 of 7 | 1.3 | - | - | 8.3 | 4 (4) | 4.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 39 (30) | 48 (48) | 0 / 21 |
| Gardener, spams night 2 | 3 | 25.3 (25.3) | 0 | 9 | 1.3 | 8 | 0.3 of 7.7 | 0 | 25 (21.7) | 3 (1) | 19.3 | 3.7 (3.7) | 35.3 | 65 | 40.7 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 48 (18) | 146 (146) | 21.7 / 12.3 |
| Gardener, spams night 2 | 4 | 27.7 (27.3) | 0 | 8.7 | 0.3 | 20.7 | 2.7 of 7.7 | 0 | 25.3 (20) | 5.7 (2.3) | 19 | 0.7 (0.7) | 64 | 65 | 28 | 0 | 6.3 (2.3, 1) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 45 (18.3) | 207.7 (207.7) | 17 / 18.3 |
| Gardener, spams night 2 | 5 | 24.3 (24.3) | 0 | 9 | 0 | 15 | 2.3 of 7.7 | 0 | 27.3 (23.7) | 2.3 (0) | 17 | 2.7 (2.7) | 64 | 65 | 36.3 | 0 | 1.3 (0.3, 0) | 3 (1) | 7.7 | 3.7 | 0 (0) | 0 | 0 (0) | 0 | 54 (24) | 248.7 (248.7) | 21.7 / 7.3 |
| Gardener, spams night 2 | 6 | 24.7 (24.7) | 0 | 8 | 0 | 19.7 | 5 of 7.7 | 0 | 24.3 (17) | 15.3 (4.3) | 11.3 | 2.7 (2.7) | 64 | 65 | 38 | 0 | 0.7 (0, 0) | 0 (0) | 0 | 0 | 4 (18.7) | 8 | 4.7 (0.3) | 5.7 | 57 (22.3) | 296.7 (296.7) | 5 / 5 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6 (3.7) | 0 (0) | 0 / 0.3 |
| Newcomer | 2 | 23 (23) | 0 | 6 | 0 | 22.3 | 7 of 7 | 9.7 | - | - | 0 | 1 (2) | 4.3 | 52.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 33 (27.3) | 2 (2) | 0 / 18 |
| Newcomer | 3 | 28 (28) | 0 | 9 | 0 | 27.3 | 7 of 7 | 12.3 | 23 (6.7) | 6 (1.3) | 6 | 0.3 (1.3) | 19.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 24.7 (20.3) | 88 (88) | 7.3 / 28.3 |
| Newcomer | 4 | 30.7 (30.7) | 0 | 9 | 0 | 29.7 | 7 of 7 | 5.3 | 28 (15) | 9 (2) | 7 | 0 (0.3) | 53 | 65 | 0 | 0 | 20 (14.3, 4.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 37 (24.7) | 182 (182) | 15.7 / 24.7 |
| Newcomer | 5 | 24.3 (24.3) | 0 | 9 | 0 | 24 | 7 of 7 | 6.3 | 30.7 (14.7) | 11 (3) | 8.3 | 0 (0) | 64 | 65 | 0 | 0 | 11.3 (7.7, 1) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 36.7 (21.7) | 262.3 (262.3) | 15 / 27 |
| Newcomer | 6 | 22.7 (22.7) | 0 | 8 | 0 | 20.7 | 6 of 7 | 7.3 | 24.3 (15.7) | 16 (4) | 5.3 | 0 (0) | 64 | 65 | 0 | 0 | 6.7 (3.7, 0) | 0 (0) | 0 | 0 | 0 (0) | 11.7 | 4 (0) | 3.7 | 33.7 (21.3) | 327.7 (327.7) | 8 / 21.3 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### Pair A+D (`ECHO_MELT=true VISITOR_EXTRA=1`)
Run note: gave up waiting: load 4.43 at 15:29:30; running anyway; done rc=0 in 177 s at 15:32:27.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 27.7 (17.3) | 0 (0) | 0 / 0 |
| Spammer | 2 | 31 (31) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0 | - | - | 17.3 | 2.7 (2.7) | 42.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.3 (27.3) | 76 (76) | 0 / 0 |
| Spammer | 3 | 44 (44) | 0 | 9 | 0 | 0.3 | 7 of 7 | 0 | 31 (30) | 4 (0) | 39.3 | 2 (2) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62 (26) | 192 (192) | 26 / 0 |
| Spammer | 4 | 57 (57) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 44 (44) | 10 (0) | 55.7 | 0 (0) | 64 | 65 | 0 | 0 | 2.7 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 64 (26.7) | 340 (340) | 34 / 0 |
| Spammer | 5 | 63.3 (63.3) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 57 (57) | 6 (0) | 62.3 | 1 (1) | 64 | 65 | 0 | 0 | 2.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63 (26.7) | 496.3 (496.3) | 51 / 0 |
| Spammer | 6 | 82.3 (82.3) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 63.3 (57.7) | 40.3 (0.3) | 66 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 1 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 7.3 | 21.3 (0) | 2.3 | 63.3 (27.7) | 706.3 (706.3) | 17.3 / 0 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener | 2 | 30.3 (30.3) | 0 | 6 | 0 | 25 | 7 of 7 | 6 | - | - | 4 | 0 (1) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.3 (35.7) | 49 (49) | 0 / 0 |
| Gardener | 3 | 41 (41) | 0 | 9 | 3.3 | 17.3 | 2.7 of 7.7 | 0.7 | 30.3 (23.3) | 5.7 (2.7) | 27 | 1 (1) | 64 | 65 | 35 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (31.3) | 182 (182) | 20.7 / 0 |
| Gardener | 4 | 51.3 (51) | 0 | 9 | 6 | 18.7 | 0.3 of 8 | 0 | 41 (40) | 9.3 (0.7) | 37.7 | 0.7 (0.7) | 64 | 65 | 0.3 | 0.3 | 16.3 (5.3, 3.7) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 63.7 (32) | 321 (321) | 30.7 / 0 |
| Gardener | 5 | 25.7 (25.7) | 0 | 6.7 | 1.7 | 8.3 | 0 of 8 | 0 | 51 (50) | 13.7 (2.3) | 18 | 0 (0) | 64 | 65 | 0 | 0.7 | 44.7 (4, 1.7) | 21.7 (14.7) | 34 | 27.7 | 0 (0) | 0 | 0 (0) | 0 | 64 (33.3) | 435.3 (435.3) | 42.3 / 0 |
| Gardener | 6 | 33 (32.7) | 0 | 6.3 | 3.7 | 7.3 | 0 of 8 | 0 | 25.7 (23.7) | 18 (0.3) | 24 | 0.3 (0.3) | 64 | 65 | 0 | 0 | 66.7 (3, 0) | 17.7 (9) | 20.7 | 29.3 | 0.7 (3.3) | 28.7 | 8 (0) | 0.7 | 63.3 (33) | 563 (563) | 11 / 0 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 9.3 (3.7) | 0 (0) | 0 / 0 |
| Gardener, spams night 2 | 2 | 31 (31) | 0 | 6 | 0 | 0.7 | 7 of 7 | 3.3 | - | - | 11.3 | 2.3 (2.3) | 10 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (28.3) | 91.3 (91.3) | 0 / 0 |
| Gardener, spams night 2 | 3 | 40.7 (40.3) | 0 | 8.7 | 2 | 21 | 1.7 of 7.3 | 0.3 | 31 (30.3) | 4 (0) | 21.7 | 1.7 (1.7) | 64 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 60.7 (26.3) | 192.7 (192.7) | 26.3 / 0 |
| Gardener, spams night 2 | 4 | 42.3 (41.7) | 0 | 8.7 | 3.7 | 20.3 | 0.7 of 8 | 0 | 40.3 (36) | 20.7 (3.3) | 28.7 | 1.3 (1.3) | 64 | 65 | 0.3 | 0.7 | 20.3 (7.3, 3.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.3 (30) | 319.3 (319.3) | 24 / 0 |
| Gardener, spams night 2 | 5 | 26 (26) | 0 | 8.7 | 0 | 17.7 | 1.3 of 8 | 0 | 41.7 (37.7) | 11.7 (1) | 14.7 | 0.7 (0.7) | 64 | 65 | 0 | 0 | 36 (3.3, 1.3) | 27.3 (10) | 62.3 | 48.3 | 0 (0) | 0 | 0 (0) | 0 | 63 (33.7) | 439.7 (439.7) | 30.7 / 0 |
| Gardener, spams night 2 | 6 | 46.7 (45.3) | 0 | 6.7 | 2.3 | 26.3 | 1.3 of 8 | 2 | 26 (16.3) | 32.3 (1.3) | 19.3 | 0.3 (0.3) | 64 | 65 | 0 | 0 | 33.7 (5, 2.7) | 25.3 (6.7) | 48.7 | 40.7 | 2 (9.7) | 33.7 | 36.3 (0) | 2.3 | 63.3 (33.3) | 557 (557) | 6.3 / 0 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6.3 (4) | 0 (0) | 0 / 0 |
| Newcomer | 2 | 29 (29) | 0 | 6 | 0 | 28 | 7 of 7 | 12 | - | - | 0 | 1 (2) | 4.3 | 48 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 47 (38) | 3.3 (3.3) | 0 / 0 |
| Newcomer | 3 | 46 (46) | 0 | 9 | 0 | 45 | 7 of 7 | 15.3 | 29 (6) | 8 (1.3) | 7 | 0 (1) | 42.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 62.7 (39.7) | 105.7 (105.7) | 8 / 0 |
| Newcomer | 4 | 51 (50.7) | 0 | 9 | 1.7 | 40.3 | 4.3 of 7.3 | 2 | 46 (36) | 20 (3.3) | 29 | 0 (0) | 64 | 65 | 0 | 0 | 22.7 (14.3, 5) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 61.7 (34) | 258.7 (258.7) | 27 / 0 |
| Newcomer | 5 | 39 (38.3) | 0 | 9 | 1.3 | 29.7 | 0.7 of 7.3 | 0 | 50.7 (46.7) | 15.7 (2.3) | 22.7 | 0 (0) | 64 | 65 | 0 | 0 | 11 (6.3, 2) | 0 (5) | 9.3 | 0.3 | 0 (0) | 0 | 0 (0) | 0 | 64 (35) | 381.3 (381.3) | 38.3 / 0 |
| Newcomer | 6 | 28.7 (27.7) | 0 | 7.7 | 4 | 11.3 | 1 of 8 | 3 | 38.3 (30.3) | 27.3 (1.7) | 16.3 | 0 (0) | 64 | 65 | 0 | 0 | 4 (1.7, 0) | 0 (4.3) | 4 | 0 | 0 (0) | 21 | 14.3 (0) | 2.3 | 63.7 (34) | 514.7 (514.7) | 10 / 0 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

## What the singles say (night six unless named; the summary below is built from the tables above)
**Read the night-six numbers with care:** three seeds, and a small change early sends every later night down another path. F only
touches nights one and two, yet the Gardener's night-six homecomings moved from 9.3 to 3.7. Only differences that are large and
show for every thrower count below.
- **A (echo melt)** melts about 20 echoes a dawn from night three (of about 25 that fall) for every thrower: nearly all of them are
  the echoes that waited as dusk parcels at the cap. The pile at the sixth dawn is 80 smaller for the Spammer (398 against 478) and
  63 for the Gardener. The plain itself does not change (64 Things, 29 bodies): an echo that rested took soil and is kept.
- **B (40 bodies, ground not counted)** lets the plain hold more: 72 to 77 Things at the sixth dawn, 35 to 38 of them bodies (29
  today). The Gardener gets home more (13.7 against 9.3) and is sat on less (1.3 times in six nights against 5.6), but the pile is
  the same (451 against 478) and the plain shows more Things than it does today.
- **C (dawn pack)** packs 10 to 25 untouched permanent fixtures a dawn (mostly The Previous Version and Trees). The plain at dawn is
  36 to 57 Things instead of 64, 22 bodies; at dusk the parcels refill it, but the night that follows has room: homecomings on
  night six about double for all three throwers (Gardener 16.7 against 9.3, the spamming Gardener 19.7 against 8.3, the Newcomer
  21.7 against 13). The pile is about 90 smaller. The packed tokens wait for ever (no screen places them again).
- **D (visitor extra)** is the only switch that makes the night harder for the bots: over six nights the Gardener is sat on 14.7
  times against 5.6 and empties 44 visitors against 47.7, though every visitor still carries more. It floods the pile: 835 parcels
  at the sixth dawn for the Spammer, 668 for the Gardener (the extra Things are laid at the cap, and the extra throws fall again
  as echoes the next night).
- **E (sack ready, 2 s)** changes almost nothing for these bots: they throw about once every 7 s on average, so a 2 s sack wait
  rarely binds (night one is identical for every bot; the Spammer throws 25 on night six against 36). It would bite only a player
  who hammers the sack, as night seven's Spammer does (250 throws).
- **F (no Heavy early)** is not pressure: night one takes the Gardener 21 throws instead of 17 (a potato's lay no longer lays two
  when thrown back) but 21.7 Things come home instead of 17 (nothing is born slow), and every bot still empties all seven Ushers.
- **None of the six stops the pile growing** by 70 to 100 Things a night for anyone who throws, because the plain is full at every
  dusk from night three. One seed of the Spammer (`/tmp` probe, `week()`'s new `each` hook): its pile at the sixth dawn is 414,
  of which 144 were laid by visitors at the cap, 104 are echoes, 102 its own throws, 60 born (Trees, Nests). **206 of the 414 are
  plain potatoes**: they would roll home to the sack at dawn if they had ever rested, but the plain was full, so they wait for ever
  (the Gardener: 49 of 367). Not built, and the cheapest lever I saw: **a plain potato waiting as a parcel rolls home at dawn too.**

### Summary of every run (from the tables above; homecomings and plain at the sixth dawn)
| Run | Spammer n2: plain (bodies), parcels | Spammer n6: plain (bodies), parcels | Gardener n2: plain (bodies), parcels | Gardener n6: plain (bodies), parcels | homecomings n6: Gardener / spams n2 / Newcomer | Gardener, nights 1 to 6: emptied, sat on a tool | melted / packed n6 (Spammer, Gardener) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Baseline (all off) | 61.7 (29), 67.3 | 64 (29.3), 477.7 | 63.3 (37.3), 38.7 | 63 (29), 417.7 | 9.3 / 8.3 / 13 | 47.7, 5.6 | 0 / 0; 0 / 0 |
| A echo melt | 61.7 (29), 67.3 | 64 (29.3), 397.7 | 63.3 (37.3), 38.7 | 63 (29), 354.7 | 10 / 9.3 / 12.3 | 47.7, 5.6 | 11 / 0; 6 / 0 |
| B body cap 40 | 65.3 (33.7), 54.3 | 76.7 (38.3), 451 | 56.3 (34.3), 43.3 | 71.7 (34.7), 405.7 | 13.7 / 11.3 / 9.3 | 48, 1.3 | 0 / 0; 0 / 0 |
| C dawn pack | 34.3 (18), 52 | 48.3 (22), 386 | 44.3 (35.7), 14 | 53.3 (21.7), 380.3 | 16.7 / 19.7 / 21.7 | 48, 1 | 0 / 9.3; 0 / 10 |
| D visitor extra | 61.3 (27.3), 76 | 63.3 (27.7), 834.7 | 63.3 (35.7), 49 | 63.3 (33), 667.7 | 7.3 / 23 / 12.7 | 44, 14.7 | 0 / 0; 0 / 0 |
| E sack ready | 57.3 (22), 66.3 | 64 (26), 488.7 | 63.3 (37.3), 38.7 | 63.3 (30), 415.3 | 4 / 3.3 / 11 | 48, 6.6 | 0 / 0; 0 / 0 |
| F no Heavy early | 63 (33), 75.7 | 63.3 (25), 442.7 | 64 (42.3), 29 | 63.3 (29), 451 | 3.7 / 9 / 7 | 48, 1.6 | 0 / 0; 0 / 0 |
| Pair A+C | 34.3 (18), 52 | 49.3 (22.3), 323.3 | 44.3 (35.7), 14 | 53.3 (21.7), 317.7 | 16.7 / 19.7 / 20.7 | 48, 1 | 5.7 / 8; 5.3 / 10 |
| Pair A+D | 61.3 (27.3), 76 | 63.3 (27.7), 706.3 | 63.3 (35.7), 49 | 63.3 (33), 563 | 7.3 / 26.3 / 11.3 | 44, 14.7 | 17.3 / 0; 11 / 0 |

## Proof (the three levers, 4 Dec 2026). No pictures, node only.
Every switch off, night seven's head (`f6c449c23`, exported untouched to `/tmp`) against this branch's final rules code, run once each:
- `node test/sim.mjs`: **152 passed, 0 failed** before; **152 passed, 0 failed** after (output identical line for line, timings aside).
- `node test/score.mjs`: **24 passed** before; **24 passed** after (identical).
- `node test/fuzz.mjs 4` (four seeds by seven nights; seed 3 plays nights six and seven): before **4 seeds, 0 failed; 4195 Things made,
  532 lays, 158 homecomings, 96 sittings**; after the same four numbers and the same events line (echo 1580, parcel 3841, ...). 30
  seeds was not run: 4 seeds took 9 minutes a side on a loaded box.
- `test/invariants.mjs` is not a suite on its own; it runs inside the three above, extended to know the sky and the packed tokens
  (absent with every switch off, so it checks exactly what it did).
- `NIGHTS=6 node tools/week.mjs 3`, every switch off: night seven's code and this branch give the **same 25 columns on all 30 rows**.
  So the baseline here differs from the night-six table above (the Spammer's night six was 31 throws there, 36.3 now) because of
  night seven's own changes, not the switches. Every table in this part is beside this baseline, not the old one.
- Each switch on: `node test/levers.mjs` **10 passed, 0 failed** (one test a switch, each beside the same scene with it off, plus one
  for the switches' defaults): A melts the one untouched late echo and keeps the ones that took soil, were thrown at, or hit an
  Usher; B rests the 40th body over 40 Previous Versions (79 active) and parcels the 41st and a thrown potato; C packs an untouched
  Tree and Previous Version and keeps a Tree that was thrown at, and a packed Tree drops no Egg the next night; D gives an Usher 3,
  then 5 on night three, the Twins 3 each on night two, the Landlord 12; E holds the sack 60 ticks and the shelf 24; F gives a
  potato's lay no trait on nights one and two, Heavy on night three.
- A smoke run with all six on (the raw Spammer and Gardener, seed 1, four nights, the invariants every 50 ticks) ran clean, but
  with B's first version (the 64 and 40 bodies); B's final version is proved by its test and its table, not by that smoke run.

### An extra run beyond the brief: A+C+D (run because A+D showed A alone cannot carry D; it decides the pressure answer)
### A+C+D (`ECHO_MELT=true DAWN_PACK=true VISITOR_EXTRA=1`)
Run note: gave up waiting: load 5.86 at 15:43:29; running anyway; done rc=0 in 168 s at 15:46:17.
| Bot | night | throws (counted) | refused | emptied | sat on a tool | homecomings | shelf at dawn | guests at dawn | echoes fell (parcels) | lays by echoes (emptied) | throws that became parcels | rolled home (sack) | active at dusk | most active | presses | pours | Water (Trouser, home) | gusts by breath (Weathers) | Wind contacts | Spud/Tumbler hits | winds (aged) | aged by Creditors | eaten (inside out) | into a well | plain at dawn (bodies) | parcels at dawn (for dusk) | melted / packed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spammer | 1 | 21 (21) | 0 | 7 | 0 | 8 | 7 of 7 | 5.3 | - | - | 0 | 18.7 (18.7) | 0 | 46.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 13.7 (6) | 0 (0) | 0 / 14 |
| Spammer | 2 | 31 (31) | 0 | 6 | 0 | 0.7 | 7 of 7 | 2.7 | - | - | 8.3 | 3.7 (3.7) | 11.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 36 (20.7) | 61.3 (61.3) | 0 / 23.3 |
| Spammer | 3 | 44 (44) | 0 | 9 | 0 | 1 | 7 of 7 | 0 | 31 (25.7) | 4 (0) | 31 | 12.3 (12.3) | 51.7 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 34.7 (12.3) | 159.7 (159.7) | 24.7 / 17 |
| Spammer | 4 | 57 (57) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 44 (43) | 11.7 (0.3) | 45.3 | 6.7 (6.7) | 64 | 65 | 0 | 0 | 4.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 45.3 (17.7) | 291 (291) | 33.7 / 12 |
| Spammer | 5 | 63.3 (63.3) | 0 | 9 | 0 | 0 | 7 of 7 | 0 | 57 (55.7) | 6 (0) | 55.3 | 9 (9) | 64 | 65 | 0 | 0 | 3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 46 (16.7) | 422 (422) | 50.3 / 9 |
| Spammer | 6 | 71.7 (71.7) | 0 | 8 | 0 | 0 | 7 of 7 | 0 | 63.3 (58.7) | 38.3 (0.7) | 53.7 | 10.3 (10.3) | 64 | 65 | 0 | 0 | 1.3 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 10 | 10.7 (0) | 2.3 | 48.7 (19.3) | 588 (587.7) | 22.7 / 4.7 |
| Gardener | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 5.3 (0.7) | 0 (0) | 0 / 4 |
| Gardener | 2 | 30.3 (30.3) | 0 | 6 | 0 | 25 | 7 of 7 | 6.3 | - | - | 0 | 0.3 (1.3) | 4.3 | 62.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 43 (30) | 17.7 (17.7) | 0 / 19 |
| Gardener | 3 | 38.7 (37.7) | 0 | 8.3 | 1.7 | 20.3 | 1.7 of 7 | 0 | 30.3 (21) | 6.7 (2) | 23 | 1 (1) | 37 | 65 | 53.7 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 48.3 (26.3) | 150.7 (150.7) | 19 / 14 |
| Gardener | 4 | 50.7 (50.7) | 0 | 8.3 | 1.3 | 38.7 | 2.3 of 7.3 | 2.3 | 37.7 (31.3) | 11.3 (1.3) | 29 | 0 (0) | 64 | 65 | 19.3 | 0.7 | 17 (10.3, 2.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 57.7 (29) | 257.3 (257.3) | 26.7 / 7 |
| Gardener | 5 | 47.3 (47) | 0 | 9 | 2 | 32 | 2.3 of 7.3 | 2.3 | 50.7 (41.7) | 20 (2.7) | 26.7 | 0.3 (0.3) | 64 | 65 | 6.3 | 0 | 9 (3.3, 2) | 14 (7) | 35 | 18 | 0 (0) | 0 | 0 (0) | 0 | 58.7 (27.7) | 381.7 (381.7) | 31.3 / 3.7 |
| Gardener | 6 | 50.3 (49.7) | 0 | 6.7 | 2.3 | 29.7 | 3 of 7.3 | 4 | 47 (33.7) | 32.3 (1) | 21.7 | 0.3 (0.3) | 64 | 65 | 4.3 | 0 | 5 (3, 1) | 14 (6.3) | 41 | 19 | 4.3 (17) | 25.3 | 28.7 (0) | 0.7 | 60.3 (26.7) | 499.3 (499.3) | 16.3 / 0.7 |
| Gardener, spams night 2 | 1 | 17 (17) | 0 | 7 | 0 | 17 | 7 of 7 | 13.7 | - | - | 0 | 7 (7) | 0 | 18.7 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 5.3 (0.7) | 0 (0) | 0 / 4 |
| Gardener, spams night 2 | 2 | 31 (31) | 0 | 6 | 0 | 0.7 | 7 of 7 | 0.7 | - | - | 10 | 5.3 (5.3) | 4.3 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 36.7 (25) | 66 (66) | 0 / 22 |
| Gardener, spams night 2 | 3 | 44 (44) | 0 | 9 | 2 | 20.3 | 0.3 of 7.7 | 0 | 31 (25) | 4 (0) | 27.7 | 3.7 (3.7) | 45.3 | 65 | 42.7 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 52.7 (24.3) | 169.7 (169.7) | 25 / 7.3 |
| Gardener, spams night 2 | 4 | 51.7 (51.7) | 0 | 9 | 0.3 | 43 | 1.3 of 7.7 | 0 | 44 (35.3) | 14.7 (2.3) | 23.7 | 1 (1) | 64 | 65 | 9.7 | 0 | 12.7 (3.7, 2.3) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 53.3 (22) | 269.3 (269.3) | 31 / 9.3 |
| Gardener, spams night 2 | 5 | 41.3 (41.3) | 0 | 8.7 | 0.3 | 35 | 5 of 7.7 | 1 | 51.7 (42.3) | 19.7 (1.7) | 15.7 | 2 (2) | 64 | 65 | 3 | 0.3 | 18.3 (6.7, 2.3) | 13 (8.3) | 37.3 | 16.7 | 0 (0) | 0 | 0 (0) | 0 | 56.3 (24) | 378 (378) | 34 / 4.7 |
| Gardener, spams night 2 | 6 | 50 (48.7) | 0 | 6 | 2 | 17.3 | 0 of 8 | 3.3 | 41.3 (31) | 28.7 (2.3) | 25.7 | 1 (1) | 64 | 65 | 7.3 | 0 | 8.3 (3.7, 0) | 21 (5) | 39.7 | 27.3 | 2.3 (10.3) | 28.7 | 35.7 (0) | 2 | 61.3 (24) | 495 (495) | 15.3 / 0.7 |
| Newcomer | 1 | 20 (20) | 0 | 7 | 0 | 25 | 7 of 7 | 7.7 | - | - | 0 | 2 (2) | 1 | 11 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 6 (3.7) | 0 (0) | 0 / 0.3 |
| Newcomer | 2 | 28.7 (28.7) | 0 | 6 | 0 | 28 | 7 of 7 | 19.7 | - | - | 0 | 1 (2) | 4.3 | 48.3 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 32 (26.7) | 4.3 (4.3) | 0 / 14.7 |
| Newcomer | 3 | 46.3 (46.3) | 0 | 9 | 0 | 45.3 | 7 of 7 | 7 | 28.7 (9.3) | 6.7 (0.3) | 10 | 0.3 (1.3) | 30 | 65 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 32.3 (22.7) | 125.7 (125.7) | 11.7 / 29.7 |
| Newcomer | 4 | 55 (55) | 0 | 9 | 0 | 54 | 7 of 7 | 9 | 46.3 (19.3) | 11.7 (1.3) | 12.3 | 0 (0.3) | 64 | 65 | 0 | 0 | 63.3 (33, 10) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 48 (29.7) | 236.7 (236.7) | 18 / 17.7 |
| Newcomer | 5 | 56 (56) | 0 | 9 | 0 | 55.3 | 7 of 7 | 6.3 | 55 (43.7) | 13.7 (1.7) | 25.7 | 0 (0) | 64 | 65 | 0 | 0 | 33 (16.7, 2.7) | 0 (0.3) | 1.3 | 0 | 0 (0) | 0 | 0 (0) | 0 | 41.3 (20) | 371.7 (371.7) | 39.3 / 22.7 |
| Newcomer | 6 | 69.3 (69.3) | 0 | 8 | 0 | 68.3 | 7 of 7 | 7.7 | 56 (38.3) | 36.3 (2.7) | 22.3 | 0 (0) | 64 | 65 | 0 | 0 | 27.3 (12.7, 0.7) | 0 (0.3) | 1.7 | 0 | 0 (0) | 23 | 16.7 (0) | 4.7 | 44.7 (19.7) | 486.3 (486.3) | 20.7 / 18.3 |
| Sleeper | 1 | 0 (0) | 0 | 0 | 7 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 2 | 0 (0) | 0 | 0 | 6 | 0 | 0 of 7 | 0 | - | - | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 3 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 4 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (0) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 5 | 0 (0) | 0 | 0 | 9 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (15) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |
| Sleeper | 6 | 0 (0) | 0 | 0 | 8 | 0 | 0 of 7 | 0 | 0 (0) | 0 (0) | 0 | 0 (0) | 0 | 0 | 0 | 0 | 0 (0, 0) | 0 (6) | 0 | 0 | 0 (0) | 0 | 0 (0) | 0 | 0 (0) | 0 (0) | 0 / 0 |

### The summary again with A+C+D
| Run | Spammer n2: plain (bodies), parcels | Spammer n6: plain (bodies), parcels | Gardener n2: plain (bodies), parcels | Gardener n6: plain (bodies), parcels | homecomings n6: Gardener / spams n2 / Newcomer | Gardener, nights 1 to 6: emptied, sat on a tool | melted / packed n6 (Spammer, Gardener) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Baseline (all off) | 61.7 (29), 67.3 | 64 (29.3), 477.7 | 63.3 (37.3), 38.7 | 63 (29), 417.7 | 9.3 / 8.3 / 13 | 47.7, 5.6 | 0 / 0; 0 / 0 |
| Pair A+C | 34.3 (18), 52 | 49.3 (22.3), 323.3 | 44.3 (35.7), 14 | 53.3 (21.7), 317.7 | 16.7 / 19.7 / 20.7 | 48, 1 | 5.7 / 8; 5.3 / 10 |
| Pair A+D | 61.3 (27.3), 76 | 63.3 (27.7), 706.3 | 63.3 (35.7), 49 | 63.3 (33), 563 | 7.3 / 26.3 / 11.3 | 44, 14.7 | 17.3 / 0; 11 / 0 |
| A+C+D | 36 (20.7), 61.3 | 48.7 (19.3), 588 | 43 (30), 17.7 | 60.3 (26.7), 499.3 | 29.7 / 17.3 / 68.3 | 45.3, 7.3 | 22.7 / 4.7; 16.3 / 0.7 |

## The recommendation
**For the full plain: A+C (echo melt and dawn pack) together.** At the sixth dawn the Spammer's plain holds 49 Things, 22 of them
bodies (64 and 29 with everything off), and 323 parcels wait instead of 478; the Gardener's 53 (22) and 318 instead of 63 (29) and
418. Things come home about twice as often on night six: the Gardener 16.7 against 9.3, the Gardener who spammed night two 19.7
against 8.3, the Newcomer 20.7 against 13. C does the plain and the homecomings, A takes the echoes nobody caught out of the pile;
together they add (A alone: 398 parcels, C alone: 386). B I would not turn on: it keeps the bodies under 40 but shows more Things
than today (69 to 77 at dawn) and leaves the pile as it is (451).
- Night two, to a player: you wake to a tidier plain; the Trees and old ground nobody touched yesterday are packed away (a fast
  thrower's plain at the second dawn: 34 Things instead of 62), so there is room to see and to throw. Nothing melts yet.
- Night six, to a player: the plain still fills by dusk, but what you make reaches home about twice as often, and each dawn the
  echoes nobody caught fade back into the sky; the pile of waiting parcels still grows, by 60 to 75 a night instead of about 100.

**For pressure: D (a visitor carries one more Thing each night), only on top of A+C.** It is the only one of the three that makes the
night harder for the bots: with A+C+D the Gardener throws 50 times on night six instead of 22, is sat on 7.3 times in six nights
against 5.6 and empties 45 visitors against 48, and because the plain has room the extra Things walk home: 29.7 homecomings on night
six against 9.3 (the Newcomer 68 against 13). Without A+C, D is the wrong lever: alone it nearly doubles the pile (835) and fewer
Things get home (Gardener 7.3); A+D still leaves 706. E (sack ready, 2 s) changes nothing at the pace these bots throw (it would
only slow a player who hammers the sack, as night seven's Spammer does). F (no Heavy early) is not pressure: it makes night one a
little longer (21 throws against 17) and kinder (21.7 home against 17).
- Night two, to a player: an Usher carries four instead of three; a careful player throws about nine more times (30 against 21)
  and still empties all six visitors; the plain at dawn is 43 Things.
- Night six, to a player: visitors come in fat (an Usher carries eight); you throw twice as often and are sat on as often as today
  (2.3 times that night), but three times as many Things walk home, and the waiting pile is larger than today (a fast thrower: 588 against 478).

**What none of them does, and the next lever to try (not built):** the pile still grows every night for anyone who throws, because the
plain is full at every dusk from night three. Half of the Spammer's pile is plain potatoes that never rested (206 of 414, one seed),
so under the 2 Dec ruling they would have rolled home. **A plain potato waiting as a parcel rolls home to the sack at dawn too**: one
line in `night.js` (`rollsHome` for a dusk parcel), and by these numbers about half of a fast thrower's pile.

# The whole week on one branch (the week builder, 4 Dec 2026 from 22:47 UTC, and 5 Dec from 03:48 UTC after the box restarted). Branch `imago-dec02`, never pushed.

## What was done
- **The merge (15766b43f):** `imago-levers-dec03` (night seven, then the six levers on top) merged into `imago-dec02` (night six in 3D and
  the sound fixes), a merge commit, first parent a20aec2c6 (the test page's pin), second 19e9c7008. Conflicts kept both sides; RESUME
  keeps both tops, newest first. **Every lever stays OFF** in `src/sim/rules.js` (A to F; nothing under `src/` calls `setSwitches`).
- **An old save (2b646fab0):** the test page's saves are schema 7; without a step they would have started a new week. `save.js upgrade()`
  steps 7 to 8, adding only night seven's fields (the table, `turned`, each visitor's `struck` and `bounce`). `test/saves/` holds a real
  save made by the a20aec2c6 code (a Newcomer through five nights, night six to tick 2400) with 600 recorded ticks and the old code's
  own hashes: `test/sim.mjs` W.1 proves the step adds only those fields and the next 600 ticks give the old hashes; `play.mjs ONLY_OLD=1`
  opens it in the page (4 passed).
- **Night seven in the 3D window (c6b68a10b, e84e315fa):** the Landlord as mover kind 12 (`landlordD`): seven gabled house fronts as wide
  as the plain on ten legs, twelve windows lit gold for each Thing still inside, a door and two eyes to the house; at the house it sits
  on a long table; the room turns (`uPhase.z`, 1.4 s) before the week's card; its husk a door in its frame, swung open, light in the
  doorway (husk 8); the door card's picture is the baked door; "seen it" over its roof. `uPhase.w` reaches the board's box out into the
  desert for a Landlord walking in. `dbg.asUsher` draws an Usher in its place (the build before night seven's 3D) for frame times.
- **The fuzz (part 3):** seeds 17 to 30 by seven nights, one seed a part: 14 seeds, 0 failed (17 to 19 on 4 Dec; 20 to 30 on 5 Dec,
  14 s to 321 s a seed at load 7 to 11). No failure, so no fix. In every seed `roomTurn 0, again 0`: a random thrower always empties
  the Landlord. **New, `TURN7=1`** (test/fuzz.mjs): the random player throws, blows and winds nothing on night seven's first attempt, so
  the room turns and night seven is played again with throws; off, the commands are exactly as before (seeds 27 to 30 ran on the new
  file). `TURN7=1` seeds 24, 18 and 30: 0 failed, each `roomTurn 1, again 1` (the replay and the save at a random tick across the
  second attempt both give the same hash). Kept as a test: `TURN7=1 node test/fuzz.mjs 1 24`.
- **The dev line** says "In development, 5 Dec" (main.js and play.mjs together).

## Decisions where the brief was silent
- The dev line: the build's last day is 5 Dec (it said 4 Dec when this job began), so 5 Dec.
- One fuzz seed is the smallest part the harness has; a seed took up to 321 s, longer than a lock's four minutes. The fuzz needs no
  browser lock, so I ran it outside the lock, one seed at a time, and held it still (SIGSTOP of my own process, by pid) while a browser
  run of mine held the lock, so two heavy parts of mine never ran at once.
- A finished week's save (the door) opens as a new week: main.js boot says so ("a save at the end of the week starts again"). That is
  the game's rule, not a fault; stills of the week's card swap the save in without a reload (`__imago.restore`).
- The play suite: with the game served under `/now/`, the test's own NOTES.md page (which has no icon of its own) makes the browser
  ask for `/favicon.ico` at the server's root, outside BASE, and "no request outside the game's folder" failed once (PART=1 56/57).
  The game's page has `<link rel="icon" href="data:,">` and asks for nothing outside. Served at the root of 9038 the same run is
  57/57. I changed the serving, not the test.
- 3D stills on this box: the crowded night-seven save (613 Things, the old test-page save played on) gave no 3D page inside 160 to
  188 s three times; a sparse night seven (`state7s.mjs`: six Things, three on the shelf, the Landlord) starts in about 116 s at
  load 5. So the 3D stills are of a sparse night seven at q 0.18 (coarse), the flat stills of the crowded one.

## Polish (three cheap things from my own pictures, and two more in 3D)
- **The table's Landlord** (flat, `drawLandlordPiece`): its twelve windows read as dots at 390 wide (about 7 px); now about 10 px and
  the bar a little taller, so lit and dark windows can be counted on the table.
- **The turned card's picture** (flat, `drawWeekCard`): it was a tilted box with a purple bar; now the tilted room has its window
  above, a brown table, and the Landlord sitting on it as a plum terrace of five gables with lit windows and its door.
- **The open door in the window** (flat, `drawLandlord` husk): it was the size of a Thing and lost among them on a full plain; now
  about half as big again.
- **In 3D** (`shader.js`, kind 12): the lit windows glowed (3, 2, 0.7) and came out white at the window's exposure; now (1.4, 0.8,
  0.2) on a deeper gold, so they read as lamplight. The walls (.34, .16, .30) still read as an Usher's lilac in the dusk light; now
  (.30, .12, .21), a redder plum.

## Frame time (house rule 6), night seven in the 3D window
- One page, one run, the sparse night-seven save at row 4 (`s7-walk`), 390 x 844, q 0.12, after frame 11 (the frames that build
  programs are over), two frames each, load 8.9: **before** (`dbg.asUsher`: an Usher stands where the Landlord walks, as the build
  before night seven's 3D drew it) **1721 ms a frame**; **after** (the Landlord: seven gables, ten legs, twelve windows) **1906 ms a
  frame**, about 11 % more. On a phone with a real graphics chip both are far under a frame; the share is what matters: the Landlord
  is a long box test first (`bd` in `map`), so the extra cost is only on the pixels that look at its row.
- An earlier still (q 0.18, load 4.7, the same save) took 4.3 s for its frame, but that frame may hold one of the program builds.

## What I saw (stills in `lw-drafts/week-dec03/shots/88/`, copied under /tmp and opened one by one)
- **Night seven, flat, 390 x 844 and 412 x 915** (`a-*`, `e-*`; the crowded save, 613 Things): the Landlord a plum terrace of seven
  gables across the window with lit and dark windows, a door and two eyes; on the table a plum bar over the far half of its row.
  Wrong: (1) a Tide walking in the row in front covers the Landlord's middle in the window and its bar on the table (depth order is
  right, it just hides the door and eyes); (2) the bar's windows read as dots (made bigger, `e-n7-walk-flat-390.png`); (3) the turned
  card covers the whole window, so in the flat view the player never sees the Landlord at the table; its picture was a bare tilted
  box (now the Landlord sits on the table in it, `e-n7-turned-flat-390.png`).
- **The week over, flat** (`e-n7-weekcard-flat-390/412`): the open door, "The week is over.", the walk out, the homecomings, one gold
  **A new week**. Wrong: the last number sits alone on its own line at 390; the card hides the plain the player won on; the door in
  the window behind it was small among the Things (now larger, `e-n7-door-flat-412.png`).
- **Night seven in 3D** (`f-n7-walk-after-390.png` q 0.18 before the colour change; `h-n7-walk-before/after-390.png` q 0.12 after):
  the Landlord reads as a row of houses walking on short legs across the whole plain, eyes and a small door in the middle, dark
  slots where it has laid. Wrong: (1) the lit windows blew out white (warmer and dimmer now; at q 0.12 they still blur to cream);
  (2) the walls read as an Usher's lilac (redder now; at dusk it reads magenta-plum); (3) at q 0.12 to 0.18 the guests in the sill's
  peepholes and anything smaller than a visitor cannot be judged.
- **Night one in 3D at seconds one and five** (`g-n1-s01-390.png`, `g-n1-s05-390.png`; second ten ran out of the run's time) and
  **flat at one, five and ten** (`e-n1-s01/05/10-flat-390.png`): the same as the test page (my changes touch only night seven's
  drawings and the shader's kind 12): in 3D the desert, the stilt-legged figure walking in with its shadow, the empty table, the sack
  glowing, the coach line "Drag the sack onto the board to throw a potato."; flat, an empty plain for all ten seconds. Wrong (not
  mine, not changed): the flat window has nothing on the horizon for the first ten seconds; the figure in 3D is small and pale against
  the sand; no ghost hand by second five.

## Proof (5 Dec, on the end-of-build code; the server on 9038 with the game at its root)
- `node test/sim.mjs` **153 passed** (152 + W.1, the old save), `node test/score.mjs` **34**, `node test/levers.mjs` **10**, 0 failed.
- `IMAGO_QS='&flat=1' ONLY_SIZE=390x844 BASE=http://127.0.0.1:9038/ node test/play.mjs`: `PART=1` **57 passed** (60 s), `PART=2`
  **30 passed** (85 s): 87, the earlier suite's count; `ONLY_N6=1` **12**, `ONLY_N7=1` **12**, `ONLY_OLD=1` **4**; 0 failed. Each part
  under two minutes, each in its own `flock -w 1200 /tmp/batch-browser.lock` hold.
- The fuzz: seeds 17 to 30 by seven nights, 0 failed; `TURN7=1` seeds 18, 24, 30, 0 failed, the turned room and Night 7 again met.
- The deploy wrapper's line 24 already read `PINFILE=${PINFILE:-/home/codespace/lw-drafts/imago/BUILD-PIN}` (this job's first part
  changed it on 4 Dec, the file's time is 23:37); `DRY=1 PINFILE=<a scratch pin of the head>`: green (below in RESUME); the scratch
  pin deleted; the real pin still a20aec2c6.
- **The door in 3D, 412 x 915** (`k-n7-door-412.png`, q 0.12; the page started at 157 s and the run was cut by its 200 s cap just
  after the still): the plain behind its row holds what it laid (sprouts, eggs, Walkers) and two Rib Fences. Wrong: (1) at q 0.12 the
  open door cannot be told from the pale fences' bones; (2) its doorway light does not stand out from the sand; (3) on the table a
  Walker stands on the door's square and covers its tile. The week's card over the 3D window was not reached (the cap).
- **Not shot in 3D:** the room turned with the Landlord at its table (`s7-turned`, q 0.18 then 0.12): the page did not start inside
  170 s three times (load 5 to 9); the whole Landlord stands in front of the camera there, so every pixel of the first frames walks
  into it. The flat card of a turned room is shot (`e-n7-turned-flat-390/412`). A still of it is owed on a quieter box.

# The Landlord seen (the polish builder, 8 Dec 2026, from 17:21 UTC). Branch `imago-dec02`, never pushed.

## What was wrong, and what was done
- **The door in 3D.** Its frame was (.86,.80,.68), the Rib Fences' bones are (.86,.82,.72), and its light came out white. Now it is
  one house front of the Landlord's terrace left standing: plum walls, a slate gable, a round window, the doorway all gold, the door
  swung right back, the light lying on the sand in front (`doorD`, materials 20 to 25). It is about half as tall again as before, stays inside its square and stands at the back
  of it (`cellC` z 2.1), so a Thing on that square stands in its light and not inside the doorway.
- **The door's square on the table.** The whole square lies in gold light inside a gold line with a dark edge; while something stands
  on it the door slides 0.27 of a square to the left and, on the paper table, the counter 0.12 to the right. `doorShare` is smooth, so
  it slides as a Walker comes and goes. The door is drawn on its square's middle (it stood wherever the Landlord was emptied).
- **The Landlord at its table.** Flat: the window's picture tips over 1.4 s (a copy of the canvas onto itself, only while the room is
  turned) and the Landlord sits at a long table in front, a window lit for each Thing it kept. The card comes after 1.7 s, has no
  picture, shorter words, and lies on the table: the window is never covered. In 3D the same card; the Landlord sat so near the
  camera (z 3.2) that half of it was cut off, seen here for the first time, so it sits at z 24.
- **Night one, flat, as a stranger.** The first ten seconds had an empty plain. The flat window now shows who is coming, as the 3D one
  has since 3 Dec: second one an Usher on the horizon under the dusk, second five the hand dragging a potato, second ten the Usher
  larger. It can not be thrown at until it steps on. Every night has it (not the Tide, as in 3D).
- The teaching hand stood still over the turned room's buttons when nothing had been laid that week: `handCell` now knows `S.over`.

## Stills of the 3D window with no browser: `tools/soft3d/`
`cap.mjs` runs `window3d.js` in node with a pretend graphics context and writes down the window's program and every number it was
given; `render.py` draws it with the box's software driver (Mesa llvmpipe through EGL). The first picture of a changed shader takes 1
to 4 minutes (the program is built), every one after it 3 to 12 s, at any sharpness. Scenes are in `scenes.mjs`.
`node tools/soft3d/cap.mjs <the game's folder, full path> /tmp/a.json doorWalker; python3 tools/soft3d/render.py /tmp/a.json /tmp/a.png 2`
Frame time there, 390 x 323, the same door scene, twice each: before 5.5 and 3.3 s, after 2.5 and 3.1 s (a busy box: no slower).

## What I saw, and left
- The door's plum reads raspberry on the wooden table (the room's lamp is warm); in the window it is the Landlord's own plum.
- The room tips to the right in 3D and to the left in the flat window. In 3D the Landlord's left end touches the window's edge.
- In 3D an egg in the row in front stands against the sitting Landlord; in the flat window one shows between the table's legs.
- The card at the week's end still covers the whole window, and at 360 x 640 the sill and the table's first rows too.
- On the paper table a counter on the door's square still hides about a third of the door.
- Night one at second ten: no hand on the board at that moment (it comes every eight seconds), a figure about 57 px tall.
- **Not run:** the 3D page in a browser (its program compiles and links there; its pictures are `tools/soft3d`'s, the table's pieces
  a browser's); the rest of `play.mjs`.
