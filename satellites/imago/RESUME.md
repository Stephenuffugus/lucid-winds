# The whole week on one branch (the week builder, 4 Dec 2026 from 22:47 UTC; again 5 Dec from 03:48 UTC after the box restarted). Branch `imago-dec02`, never pushed.
- **Done, part 1 (the merge, 15766b43f):** `imago-levers-dec03` (night seven + the six levers) merged into `imago-dec02` (night six in 3D
  + the sound fixes). Every switch in `src/sim/rules.js` stays OFF. Proved on it: `node test/sim.mjs` 152, `node test/score.mjs` 34,
  `node test/levers.mjs` 10; play.mjs at 390x844 (`IMAGO_QS='&flat=1' ONLY_SIZE=390x844`, server on 9038): `PART=1` 57 passed (49 s),
  `PART=2` 30 passed (86 s; 57 + 30 = the earlier suite's 87), `ONLY_N6=1` 12 passed, `ONLY_N7=1` 12 passed. `PART` is new in play.mjs
  (1 = nights one to five on one page, 2 = How to play and storage) so each part fits under two minutes.
- **Done, an old save (2b646fab0):** the test page's saves are schema 7 and would have started a new week; `save.js upgrade()` steps 7 to 8.
  `test/sim.mjs` W.1 (sim 153) and `play.mjs ONLY_OLD=1` (4 passed) prove a real a20aec2c6 save (`test/saves/`) opens and plays the same.
- **Part 2, first pass committed (c6b68a10b), pictures being taken:** the Landlord in 3D (mover kind 12), its table and the room's
  turn (`uPhase.z`), its door (husk 8), the door card's baked picture. `tools/shoot3d.mjs` takes stills and frame times;
  `tools/glcheck.mjs` (fourteen programs compile). Night-seven saves for stills: `/tmp/imago-wk/state7.mjs` (scratch).
- **Done, part 3 (the fuzz, 5 Dec):** seeds 17 to 30 by seven nights, one seed a part (`node test/fuzz.mjs 1 <seed>`): 14 seeds,
  0 failed (17 to 19 on 4 Dec, 20 to 30 on 5 Dec from 03:50 UTC; 14 s to 321 s a seed at load 7 to 11). No failure, so no fix.
  New: `TURN7=1` (test/fuzz.mjs) holds the random player's throws, gusts and clock on night seven's first attempt so the room turns
  and night seven is played again; without it roomTurn and again were 0 in every seed. Off, the commands are exactly as before.
- **Done, part 4:** the dev line says "In development, 5 Dec" (main.js and play.mjs together; it said 4 Dec until 5 Dec 03:55).
- **Box restart 00:29 UTC 5 Dec:** /tmp/imago-wk was wiped. Night-seven saves for stills are made by `/tmp/imago-wk/state7.mjs`
  (scratch: the old test-page save played on by the Newcomer into night seven; walk, turned, door, week over). Stills in
  `/tmp/imago-wk/shots`, copied to `lw-drafts/week-dec03/shots/88/`. A finished week's save opens as a new week (main.js boot, by
  design): week-card stills swap the save in with `restore`, no reload.
- **5 Dec, 04:20 to 05:15 UTC:** node suites on the head: sim 153, score 34, levers 10. play.mjs `PART=1` 57 passed (with the game served
  at the ROOT of 9038: under `/now/` the test's NOTES.md page asks for `/favicon.ico` and the "no request outside the folder" case
  can fail; a harness setup matter, not the game). Polish (0f27b3c75, flat): the table's Landlord windows bigger, the turned card's
  picture has the Landlord sitting on the table, the open door larger in the window. 3D (dc945a423): windows gold not white, walls
  a redder plum, both from the first 3D still (`f-n7-walk-after-390.png`, q 0.18, 4.3 s a frame, no shader error). The crowded
  night-seven save (613 Things) gives no 3D page inside 188 s; sparse saves (`/tmp/imago-wk/state7s.mjs`, a copy in shots/88)
  start in about 116 s. DRY run green on 0f27b3c75.
- **Next:** 3D runs H (frame time before/after), J (table, turned card), K (door, week card 412), G (night one); play `ONLY_N7`,
  `ONLY_OLD`, `PART=2`, `ONLY_N6`; NOTES "The whole week on one branch"; the DRY run on the last head.
# The three levers (the rules builder, 4 Dec 2026, 13:23 to 15:50 UTC). Branch `imago-levers-dec03` (from night seven's head), never pushed.
- **Built (all OFF in `src/sim/rules.js`, so every save, fuzz line and test plays as before):** A `ECHO_MELT` (an echo nothing picked
  up melts into the sky at dawn, `S.melted`, event `melt`), B `BODY_CAP` (the cap counts bodies only, 40 instead of 64, ground not
  counted; the rest wait as dusk parcels in `S.parcels`), C `DAWN_PACK` (untouched permanent fixtures packed into tokens at dawn,
  `S.packed`, event `pack`; no screen to place them again), D `VISITOR_EXTRA` (night n: n - 1 more Things a visitor), E `SACK_READY`
  (60 ticks between sack throws), F `NO_HEAVY_EARLY` (nights 1 and 2: a potato's lay is not Heavy). Rules in `src/sim/levers.js`
  (A, C) and `world.js capFull` (B, every cap test goes through it).
- **Turn on:** `setSwitches(switchesFrom('A,C'))`; the bots: `IMAGO_SWITCH=A,C NIGHTS=6 node tools/week.mjs 3` (`BOTS=` to pick bots).
- **Proved:** every switch off, sim 152 / score 24 / fuzz 4 seeds (4195 Things, 532 lays) identical to night seven's head, and the
  week baseline identical on 25 columns x 30 rows; `node test/levers.mjs` 10 passed (each switch on beside the same scene off).
- **Recommendation (NOTES "The recommendation"):** A+C for the full plain (sixth dawn: Spammer 49 Things and 323 parcels against 64
  and 478; homecomings about double). D for pressure, only on top of A+C (A+C+D: twice the throws, three times the homecomings; D
  alone nearly doubles the pile). Not B, E or F. Next lever, not built: a plain potato waiting as a parcel rolls home at dawn
  (half of a fast thrower's pile).
- **Not done:** no screen for packed tokens; the fuzz with any switch on; seven nights with switches on (night seven not played).

# Sound, the two reds settled (4 Dec 2026, 01:28 to about 02:20 UTC; branch `imago-sound56-dec03`, never pushed)
- **Night five, a fourth lift: the game was wrong.** The score capped Wind's lifts per tick, the design says per gust; a Thing
  walking onto a gust's line late made a fourth. Now `mem.gustLifts` counts each live gust (and three a tick stays). `score.mjs` case.
- **Night six, no pop: the test was wrong.** It read the hand before its own sack throw had reached the sim, queued the jar throw
  into the same tick, and the sim refused it (the jar stayed shut, its Thing safe). The test now waits a tick first.
- **Proved:** `N56=5` 10/10 x3, `N56=6` 7/7 x3 (load 1.88 to 5.52), score 34/34. NOTES "Sound, fourth pass", last block.
- **Merged (4 Dec, 02:13 to 02:22 UTC):** branch `imago-dec04` = `imago-dec02` (3c6182673, night six in 3D) + this branch; one
  conflict, this file's top, both kept. On it: score 34/34; `IMAGO_QS='&flat=1' ONLY_SIZE=390x844 node test/play.mjs` 87 passed,
  0 failed (load 4.65); the same with `ONLY_N6=1` 12 passed, 0 failed (load 1.86). IMAGO has no cache name (no service worker,
  no versioned file names, no rule in RESUME): none bumped. The dev line still says 3 Dec (play.mjs checks it word for word).

# Night seven (the night-seven builder, 3 Dec 2026, from 21:18 UTC). Branch `imago-n7`, never pushed.
- **Built:** The Landlord (`src/sim/landlord.js`): its whole row is its body; straight down the middle in a fixed time (nothing slows
  or stops it); in each row it feels each form once (a repeat bounces, "seen it"; a step nearer and it forgets); twelve Things, a door.
  At the house it sits on the table (`S.tools.table`) and the room turns at once: the night ends, intruders dormant, the draft
  dropped; `{k:"again"}` plays night seven again from the board as it stood. `weekEnd(S)`: the week's card (door / turned) with
  **A new week** and **Night 7 again**. `nights/n7.js` (the Landlord + one of every visitor), SCHEMA 8, coach line, flat pictures, panel words.
- **Not built:** the whole lost night (a scene as a Thing, Appendix C, the three-squatter countdown), Week 2, the 3D Landlord.
  **The chimney: not built** (whole or not at all; its gesture and plan are decided in NOTES "The chimney: not built").
- **Proved:** `node test/sim.mjs` 152 (143 before); score 24; play.mjs `ONLY_N7=1` 12 passed at 412x915 and 390x844; the earlier suite at
  390x844 84 passed, 0 failed (cut by the 4 min cap in its last section); fuzz 16 seeds by seven nights 0 failed after a harness fix (seeds 17 to 30 not run; see NOTES "Proof (night seven)"). Stills in `lw-drafts/imago/n7/`.
- **Read first:** NOTES "Night seven" (decisions 1 to 8, "For the 3D window (night seven)", the bots' table).
# Night six in 3D (the night-six 3D builder, 3 Dec 2026, 20:57 to about 22:45 UTC). Branch `imago-n6-3d`, never pushed.
- **Drawn:** The Creditor (mover 10, bake kind 11: seen from behind, a coat, a bowler, a long-case clock on its back with a pendulum and a
  weight per Thing carried; its reach ages the ground with an hour ring) and The Appetite (mover 11, bake kind 12: a mouth on legs, teeth,
  eyes on stalks, a lump per Thing eaten; its next bite as teeth marks); their husks as land (a sundial, husk 6; a well, husk 7, with what is
  down it); the clock and the jar as baked tokens (kind 9, selectors 6 and 7) in the tool row and on the puck, a Thing showing in the jar;
  the Bent sack's picture; the clock's sweep along its row and the Bent sorry's held shadow (`uClock`); eating, dropping down a well,
  inside out and a well's giving back as movements, and walkers now blend when they age.
- **Proved:** fourteen programs compile; play.mjs flat `ONLY_N6=1` 12/12; the whole suite at 390x844 86/87 twice (one night-one timing
  test; the untouched base failed others on the same loaded box). Window: 104 uniform slots.
- **Looked at:** `lw-drafts/imago/n6-3d/` (NOTES "Night six in the 3D window": what is wrong in each). Owed: a sharp real night six with
  all pieces baked, a still after the last fixes (jar Thing size, reach ring, sweep strength).

# Night six (the night-six builder, 3 Dec 2026, from 19:08 UTC). Branch `imago-n6`, never pushed.
- **Built:** the Clock (`{k:"clock", row}`, `src/sim/clock.js`: every Thing in the row one Time step; 16 s to wind; token column 5 by
  tap or drag, the row is the preview; Bent: a 1 s sorry, then the row one step back in its lineage); the Jar (`{k:"jar", from}` and
  throws `from:"jar"`; token column 6; drag or tap a shelf Thing onto it); The Creditor (ages what it passes once; sundial; sits on the
  clock) and The Appetite (eats its path; inside out on Salt; the well gives back to the shelf next dusk; sits on the sack; the Bent
  sack's every third potato is a Watcher), `src/sim/eaters.js`; `nights/n6.js` (night seven replays it); SCHEMA 7; coach line; flat
  pictures and panel words. A Bent shelf's eighth slot hangs under the sack from night six (the clock took column 5).
- **Not built:** the chimney (no gesture decided: the model house is already the roof target; twenty sky objects), the Long Wrist,
  packing at dawn, the lost night. The 3D window knows none of night six (Creditor and Appetite show as Ushers).
- **Proved:** `node test/sim.mjs` 143 (128 before); score 24; play.mjs `ONLY_N6=1` 12 passed at 412x915 and at 390x844; the whole
  earlier suite at 390x844 87 passed; `node test/fuzz.mjs 40` 40 seeds by six nights 0 failed (inside out and the well's return never met by it; sim tests prove them). Stills in `lw-drafts/imago/n6/` (looked at; NOTES "Night six").
- **Read first:** NOTES "Night six" (decisions 1 to 11, "For the 3D window (night six)", the bots' table).
# Night five in 3D (the night-five 3D builder, 3 Dec 2026, 17:09 to 19:35 UTC). Branch `imago-n5-3d` (cut from `imago-n5`), never pushed.
- **Drawn:** The Weather as a visitor of its own (a cloud on stilts with a face; its 2 s tell swells it, darkens it, puffs its
  cheeks and blinks its column ahead with red chevrons; carried Things hang as raindrops) and as a table piece (bake kind 10);
  its husk a weathervane in the land pointing at the next arrival's column (table: 8 baked turns); gusts in the window (`uGust[4]`:
  streaks in the air, chevrons and lifted sand on the ground, things on the line lean; the breath's warm and wide, a Weather's cold
  with rain); Wind's six forms as codes 23 to 28, window and table; gliding Things drawn at all (they vanished in 3D before),
  rolling or flying; the breath's token as a baked piece (kind 9, selector 5, straight and Bent) in the tool row and on the puck.
- **Proved:** twelve programs compile and link (glcheck, kind 10 added); `IMAGO_QS='&flat=1' ONLY_SIZE=390x844 node test/play.mjs`
  87 passed 0 failed (needs `/tmp/imago-m1/shots` to exist); no shader or drawing error in the staged stills. Window: 103 uniform slots.
- **Looked at:** `lw-drafts/imago/n5-3d/` (NOTES "Night five in the 3D window": what is wrong in each). The second pass of fixes
  after the first sheet (Spud tread, wings, Button holes, skin finger, bigger Weather, cone vane head, brighter breath) is NOT
  looked at as a sheet: the shared browser lock queue was 10 to 13 jobs deep all session, 20 to 40 s a frame.
- **Next:** a sheet of the pieces again (`tools/batch.mjs` with a `sheet` list), the tell still, a night still of gusts; the Spud
  still reads as a rock in the window.

# Night five (the night-five builder, 3 Dec 2026, from 15:30 UTC). Branch `imago-n5`, never pushed.
- **Built:** the Breath (`{k:"gust", cell, dir}`, `src/sim/wind.js`; token in the tool row's column 4, by tap or drag: the gust starts at
  the lifted square and blows the way the finger was moving, to the edge; 4 s recovery; the preview is the line); the Wind contact
  (once per gust); all six Wind rows as real operations (Rolling Spud, Flying Fish, Forwarding Addresses, Tumbler, Runaway Button, The
  Whistling Finger; blown Things glide, `mode 'glide'`); the Lifeboat follows the last gust; The Weather whole (gusts at the house every
  10 s with a 2 s tell; husk a weathervane showing the next entry; sits on the breath; Bent breath blows both ways); `nights/n5.js`
  (nights 6 and 7 replay it); SCHEMA 6; coach line for night five; flat pictures and panel words.
- **Not built:** the chimney (night five's second tool in the handoff), the Long Wrist, packing at dawn. 3D window knows none of it.
- **Proved:** `node test/sim.mjs` 128 (106 before); score 24; `ONLY_N5=1 ONLY_SIZE=412x915 IMAGO_QS='&flat=1' BASE=... node test/play.mjs`
  11 passed (tap gust, drag gust, a Spud into The Weather, save and return); `ONLY_SIZE=390x844 ... node test/play.mjs` (the whole suite at one size, night
  five reached through nights one to four) 87 passed, 0 failed; 360x640 not run this time; `node test/fuzz.mjs 60` 60 seeds by five nights 0 failed (30 min). Stills in `lw-drafts/imago/n5/` (looked at; NOTES "Night five").
- **Read first:** NOTES "Night five" (decisions 1 to 11, "For the 3D window (night five)", the bots' table).

# How to play (the how-to builder, 3 Dec 2026, 15:13 to 15:45 UTC). Branch `imago-howto`, never pushed.
The owner: "i dont know how to play." Now: a How to play card before the first night (four pictures, one line each, Start;
again any time from the pause sheet's new row), a coach line in the bottom strip through the whole first night (six steps
from the night's own state, then gone for good), and one line at dusk of nights two, three and four naming the new tool.
- **Files:** `src/main.js` (coach, card wiring), `src/input/howto.js` (new), `src/input/sheet.js` (the row), `src/view/draw.js`
  (`drawCoach`, `drawHowto`), `src/view/table3d.js` (`drawVisitorSlot`), `index.html` (CSS), `test/play.mjs`.
- **Words changed:** night four's line is "New tonight: the glass. Pour it and it rains there and all around." (the glass
  rains on fewer than nine squares at an edge, one when Bent). Everything else is the director's wording exactly.
- **Proved:** play.mjs (flat) 150 passed, 0 failed (102 before + 24 a size), run as `ONLY_SIZE=390x844` and `ONLY_SIZE=360x640`
  (one run of the whole suite is over the four minute lock). `ONLY_HOWTO=1` runs only the new part. Stills in
  `lw-drafts/imago/howto/` (looked at; what is wrong in them is in NOTES "How to play").
- **Storage:** `imago.coach.v1` = `{done, card, tools}`. To see the first visit again on a phone: clear the site's storage.
- **Next:** the step 4 words are at the bottom while the knock is at the sill; tie the dusk line to the glowing tool square.

# Where IMAGO stands (the director, 3 Dec 2026, 14:50 UTC). Read this first.
Branch `imago-dec02`, never pushed. A test page of it is live at https://lucidwinds.com/satellites/imago/ (unlisted, noindex), put
there by `lw-drafts/deploy-imago-test-page.sh` from the commit in `lw-drafts/imago/BUILD-PIN` (index.html + everything under src/).
- **Built:** M1 (night one), sound (two passes), M3 (a crowded minute), M4 (nights one to three, the Lamp, the Moth Choir, the echo
  log), the ruling "everything comes home", **M5 (phone controls: the lift rule, tap to aim, previews, pause and its sheet, a paused
  return, the diary; NOTES "M5, phone controls")**, and **the whole screen in one look** (NOTES, same title): the 3D window, a dark
  inlaid wooden table whose pieces are the window's own forms baked once each, guests in three peepholes on the sill, yesterday's
  hand with fingers in the sky.
  **M6a, night three proper** (the Finger, the six Press rows, The Twins) and **M6b, night four** (the Glass, wet ground, Water's
  six rows, The Tide), each drawn in the 3D window and on the table (NOTES, "Nights three and four in the 3D window"). Nights
  five to seven replay night four.
- **Proved on the merged build (3 Dec, 07:40 UTC, head bdf16347d and the tool-glow commit after it):** `node test/sim.mjs` 106, score 14,
  the builder's fuzz 120 seeds by four nights clean, `IMAGO_QS='&flat=1' node test/play.mjs` 102, the robot finger drag 4% / 1%
  and tap 0%, a real tap on a visitor in the 3D window opens its panel (`tap3d.mjs`), ten shader programs compile. Earlier line:
  `node test/sim.mjs` 59; `IMAGO_QS='&flat=1' node test/play.mjs` (the count is in NOTES' last
  line of "The whole screen in one look"); every shader program compiles in a browser (`glcheck.mjs`). All touch tests run on the
  flat window: the 3D window is about one frame in ten seconds on this machine's software renderer.
- **Sound, third pass (3 Dec, branch `imago-sound34`, merged):** nights three and four make sound (the Finger, Press and Water
  rows, The Twins, the Glass and rain, The Tide). score 24, sound.mjs 26 + 15 (`SKIP34=1` and `ONLY34=1` halves). Nobody has heard it.
- **Not known:** the frame rate on a real phone, and what a real thumb's miss rate is. Both are on the pause sheet: one
  screenshot of it from the owner's phone answers both.
- **Stubs:** nights 4 to 7 replay night 3's cast (M6a gave night 3 the Finger and the Twins); The Long Wrist; Water and Wind
  rows; the dawn packing screen.
- **Open, the owner's to rule:** the plain sits at its 64 cap from night two for anyone who throws (NOTES, "The director after
  M4c": three levers); night one is too easy; perspective against the handoff's exact mirror; the name.
- **3 Dec, afternoon (NOTES, "The room's own things, and night four's last forms"):** the sack, the lamp, the glass and the model
  house are baked pieces; the Lifeboat Egg, Fish in a Coat, Trouser Fish and the Excuses are drawn; the aim preview is made
  every fourth tick; The Previous Version is a quiet inlay on the board; the dev line carries the date.
- **Seen and not fixed:** a crowded night three is slow to draw (twenty bodies on legs); the "+12" tag is a flat label; the
  trousers cannot be seen at the window's distance.
- **Next:** his phone's numbers, then either speed (if the 3D window is choppy: draw the far plain less often, cap the walkers
  marched) or M6's cast. M2's polish of one chain is still owed.

# M6b, night four (the M6b builder, 3 Dec 2026, 06:10 to 08:45 UTC). Branch `imago-m6b`, never pushed.
- **Built:** the Glass (`{k:"pour", cell}`, `src/sim/water.js`; token in the tool row's column 3, by tap or drag, put back after a
  pour; rain on a 3x3 for 90 ticks, full again 240 after); wet ground and the Water contact; all six Water rows as real
  operations (Trouser Fish, Lifeboat Egg, Bloom, Potato's Breath, Coral, Fish in a Coat); The Tide whole (three wide, wets what it
  covers, a pond, the Bent glass); night four's schedule (`nights/n4.js`, nights 5 to 7 replay it); the Fish guest drinking the
  glass; flat pictures and panel words; SCHEMA 5.
- **Proved (final code):** sim 106, score 14, fuzz 120 seeds by four nights 0 failed, play.mjs (flat) 102 passed; stills in
  `lw-drafts/imago/m6b/` (looked at; what is wrong in them is in NOTES). Unbuilt: the Bent finger; Wind rows; packing at dawn.
- **Read first:** NOTES "M6b" (decisions 1 to 14, "For the 3D window (M6b)": the 3D window shows a Tide as an Usher and no rain).

# M6a, night three proper (the M6a builder, 3 Dec 2026, 05:10 to 07:20 UTC). Branch `imago-m6a`, never pushed.
- **Built:** the Finger (`{k:"press", cell}`, `src/sim/finger.js`; token in the tool row's column 2, by tap or drag like the lamp,
  stays in hand after a press); all six Press rows as real operations (Walker folds to Egg, Yolk Sun, Salt, Welcome Tongue,
  The Apology, Three Little Excuses); The Twins whole (reach, answer within 30 ticks, captive, arch, squatting on the latch, the
  Bent latch); night three's own schedule (`nights/n3.js`, nights 4 to 7 replay it); flat pictures and panel words; SCHEMA 4.
- **Not built:** the Bent finger (nothing sits on the finger in week one). The 3D window shows twins as Ushers and the new
  fixtures as plain forms: NOTES, "For the 3D window (M6a)", lists every new piece of state and event.
- **Proved (final code):** sim 79, score 14, fuzz 200 seeds by three nights 0 failed, play.mjs (flat) 92 passed; stills in
  `lw-drafts/imago/m6a/` (looked at; what is wrong in them is in NOTES).
- **Read first:** NOTES "M6a" (decisions 1 to 13; the bots' table: the finger made the Gardener's night three worse, and night
  three's own cast means night two's echoes now mostly miss: 3 lays by echoes where there were 20).

# M5, phone controls (the M5 builder, 3 Dec 2026, by 04:50 UTC). Branch `imago-m5` (from imago-dec02's 490538d4a), never pushed.
- **Built:** the lift rule (a resting finger that rolls as it lifts throws where it rested); tap to aim (tap the sack, a shelf Thing or the lamp: it is IN HAND; touch a square: aim under the finger; lift: throw; the sack stays in hand); previews from a stepped copy of the night (footprint, resting tick, where carrying visitors will be at the landing, the lamp's light); pause (button left of the speaker, sheet, "Stop the night while I aim", sound switch; hiding the page pauses); saves every 150 ticks and a paused return mid-night; the diary on the phone (`imago.diary.v1`) on the pause sheet with the picture line; one clock for a frame's ticks; the sack check in `test/invariants.mjs`.
- **Files:** `src/input/pointer.js` (rewritten: `liftPick`, in hand), `src/input/diary.js`, `src/input/sheet.js` (new), `src/main.js`, `src/view/draw.js` (aim, held, strip only), `index.html` (the sheet's CSS), `test/play.mjs`, `test/touch.mjs` (new, the robot finger), `tools/m5shots.mjs` (stills).
- **For his phone:** tap pause (two bars, bottom right, left of the speaker) and screenshot the sheet: it carries tonight's throws, hits, near misses, put-backs, late square changes, the middle aim time and the picture (3D sharpness and frames a second).
- **Proved:** sim 59, score 14, fuzz 6 clean; play.mjs 82 passed, 0 failed on the code before the last commit; the robot finger (test/touch.mjs, 150 + 150 a size): drag misses 8.0% at 360x640 and 2.0% at 412x915, tap 0.0% at both.
- **Unproved in a browser:** the last commit, `snapNear` (snap memory may only hold a neighbour square; fixes the robot's far drag misses). Node-checked only: the browser lock was held by the 3D shoots from 04:10. Run play.mjs and touch.mjs first; revert that commit if either fails.
- **Details, numbers and what is still wrong:** NOTES.md, "M5, phone controls".

# Sound, fourth pass (the sound builder, 3 Dec 2026, from 22:43 UTC; branch `imago-sound56-dec03`, cut from `imago-n6`, never pushed)
Nights five and six now sound. Decisions in `src/audio/score.js` (pure), voices and beds in `src/audio/sound.js`. No change to `main.js`.
- [x] 1. The Breath: an inhale on the gust's tick, then ONE gust bed (0.016, under rain's 0.024; two gusts never double), panned along the line; gone 310 to 324 ms after it ends; a lift per Thing touched (three a tick); Bent breath a sour semitone.
- [x] 2. What flies: rumble / rising whistle / loose knocks / falling pluck for the whole flight, stopped by `landed` (a pat and the home note); the six Wind rows each end on home; Addresses walk down to F4; sail; gustHit ruffles the drone.
- [x] 3. The Weather (a breathy fifth D3 A3 through narrow bands, its carried notes inside), its tell a second before the gust; the whistle A5 D6, stopped visitors hold their drone on one note. Browser saw the Weather's drone; the held drone is node-only.
- [x] 4. The clock: tocks D3 upward left to right 0.12 s apart (the Things' own notes silent), sorry = last tock + E4 D4, Bent = the same tocks backwards, one tic when wound; the jar's lid, its muffled hum (one at most), the pop.
- [x] 5. The Creditor's backwards figure A3 G3 F3 D3 (reversed envelopes), its coin a step lower each time; The Appetite's chewing drone, gulp, inside out + hiss, the well's drop and its return backwards, the blink, the Bent sack's rattle.
- [x] 6. Bells 5 and 6 (node). Mix: crowded minute peak night five 0.747 to 0.757, night six 0.730 to 0.744; a knock in a gust +15.7 to +16.9 dB over the bed's loudest window. Plots in `lw-drafts/imago/sound56/`.
- Proof: score 34/34; `BASE=http://127.0.0.1:9010/ N56=5 node test/sound.mjs` 9/10 (the gust 52.9 ms once, 39.9 the run before, box at load 13); `N56=6` 7/7. Earlier halves on this loaded box: SKIP34 24/26, ONLY34 13/15, and the untouched base fails the same or worse (NOTES "Sound, fourth pass", Proof). Rerun all four on a quiet box.
- Unheard. Read NOTES "Sound, fourth pass" (Decisions, Proof, Weak).

# Sound, third pass (the sound builder, 3 Dec 2026, 13:33 to 14:20 UTC; branch `imago-sound34`, never pushed)
Nights three and four now sound. Decisions in `src/audio/score.js` (pure), voices and the beds in `src/audio/sound.js`. No change to `main.js`.
- [x] 1. Finger: a padded sine G2 to D2 (0.34, 30 ms attack), a creak on the pressed family's home 120 ms later; nothing changed = thump alone, drier; knuckle 0.035 when ready.
- [x] 2. Press rows, each ending on the new family's home note (fold, Yolk Sun F#5-D5 + a faint hum capped at two, Salt five grains, Tongue slide + pop, Apology F3-D3 twice, Excuses B4 C5 D5 left-middle-right).
- [x] 3. Twins: phrase and its mirror round D4 a beat apart; drone D2 + A2 beating 0.4 Hz while both whole; reach, answer mirrored within 30 ticks, reachNone, letGo, captive hum, arch whoosh panned across, hold ducks a drone to half.
- [x] 4. Glass: pour glide; ONE rain bed (0.024, two rains never double), gone 345 to 385 ms after rainEnd; ting 0.025 when full; drink three swallows.
- [x] 5. Water rows (Trouser Fish, Lifeboat + drift + aboard, Bloom + smell, Breath + hiss capped at two, Coral ticks + lay bell, Coat + uncoat).
- [x] 6. The Tide: low wash swelling every 4 s with its families' notes faint inside; husk = the pond (a still D3 fading).
- [x] 7. Bells 3 and 4 checked; the mix: crowded minute peak night three 0.75-0.77, night four 0.745-0.786; a knock in rain + Tide 20 dB over the bed.
- Proof: `node test/score.mjs` 24/24; `SKIP34=1 flock /tmp/batch-browser.lock node test/sound.mjs` 26/26; `ONLY34=1 ...` 15/15 (server on 8995).
- Unheard; several events proved in node only (NOTES "Sound, third pass", Weak). Fixed on the way: the Moth Choir's pan (fixed-point x read as a column).

# Sound, second pass (the sound builder, 2 Dec 2026, about 23:00 UTC; brief by message)
Decisions in `src/audio/score.js` (pure), voices and the frame-by-frame continuous parts in `src/audio/sound.js`. No change to `main.js`.
- [x] 1. Moth Choir: one sawtooth voice per Egg still carried, D4 A4 F4 E5 (`CHOIR`), each lay removes the newest. Dark: lowpass 500 Hz
      plus a soft breath (noise at 650 Hz), 22 cents of slow drift, 0.016 per voice. Lit (`v.solid`): three "ah" formants (700/1150/2600),
      in tune, 0.05 per voice; time constant 35 ms. Panned by column (+-0.8); all choirs together capped at 1.6 choirs' level.
      Emptied (`husk` of a moths visitor): open D-A-D and one glass note (A5). Measured: rms x2.6, centroid 500 -> 735 Hz, up in 83-105 ms, down in about 50 ms.
- [x] 2. Lamp: pull-chain click (two band-passed ticks) on every `lamp` event; hum A3 (a fifth over the D2 drone) at 0.018 while on the
      board and not sat on; Bent: 30 cents flat. Lantern Fish: a faint glass tone (0.012) while each floats, three at most.
- [x] 3. Yesterday's hand: `hand` -> a noise swell (rehearsal: airy band-pass 900->2400 Hz, 0.05, fades out; real: dark low-pass + D2 sine,
      0.08, drops 50 ms after the fall). Exponential rise, re-aimed every tick at the fall's tick (tick rate is measured over 1 s).
      At most 2 swells (`MAX_HANDS`); a later fall joins the newest. `echo` -> the Thing's family voice an octave down through a 650 Hz
      low-pass, its knock motif at 1.5x the length. Measured (scheduled peak vs fall, speed 4): 21 falls, worst +20 ms.
- [x] 4. Light: Watcher five rising plucks 55 ms apart; Lantern Fish a glide up an octave into glass; Chalk Line three dry scratches;
      Shadow Twin the Walker doubled an octave down on each step while the twin lives; Egg hatched by light two bright bells (D6, A6).
- [x] 5. `night` -> n soft low bells (D3/A3 alternating, 1.2 s apart).
- Proof: `node test/score.mjs` 14/14 (8 new). `flock /tmp/batch-browser.lock node test/sound.mjs` (server on 8995) 26/26
  (18 first pass + 8 new: night two by jump, lamp, choir up 99 ms / down 34 ms, falls within 20 ms, peak 0.775, mute). Mix ceiling lowered 0.88 -> 0.84 (soft clip); night three's crowded minute peaked 0.76-0.81.
- Weak / unheard: nobody has listened. The swell test checks where the peak was scheduled, not an onset in the recording. The choir
  in light is still quiet (rms 0.021 at the bus); the echo knock was not isolated in the recording. A `skip(n)` while the sound is
  awake plays a burst (test hook only). The browser run never hit the swell cap (no joins); only score.mjs proves it. Two choirs at once and the Bent hum were not run in the browser.

# M4, yesterday arrives (builder of M4, 2 Dec 2026, late; brief by message, NOTES "M4: yesterday arrives")
`node test/sim.mjs` grows an "M4.n" section per part.
- [x] 0. The woken Sleeper's 5 sittings traced: its own roof vines slow the last Ushers (NOTES, two lines). No code.
- [x] 1. The week (`night.js` `nextNight`, `nights/index.js` `scheduleFor`): `{k:"next"}` after dawn, nights 1 to 7 on the same plain.
- [x] 2. The Lamp and Light (`src/sim/light.js`: `litAt`, `litMap`, `lampCells`, `lightStep`): `{k:"lamp", cell}` from night 2; Light
      once per exposure; Egg (hatches on purpose), Tuber (Watcher: `v.seen`), Fish (Lantern Fish), Bone (Chalk Line), Walker (Shadow Twin:
      `S.shadows`) built; The Long Wrist in STUBS.
- [x] 3. The Moth Choir (`rules.js` VISITORS, `movers.js` `moverField`): solid only in light (`v.solid`), walks to the lamp's column,
      squats on the lamp, Bent lamp lights a row, husk is a streetlamp. Night 2: three Ushers, three Moth Choirs (`nights/n2.js`).
- [x] 4. The echo log (`src/sim/echo.js`): `S.draft` written by throws, committed at dawn into `S.sky`; night 2 `hand` rehearsals,
      night 3+ echoes (new id, `echoOf`, three wide). Every bullet of the contract is an M4.4 test.
- [x] 6. Flat views: "Night n" at the left of the bottom strip; the lamp token in the tool row's column 1 (drag to a cell; tap: its
      panel); the lit wash on table and flat window; the Moth Choir as a cloud of small wings (faint in the dark, solid in light),
      its husk a streetlamp; the hand of the room above crossing the flat window; "Next night" beside "Again" at dawn (not after 7).
- [x] 5. Save schema 2 (`world.js` `SCHEMA`, `save.js` `resume`): night, sky, draft, lamp, Bent lamp ride in the save; schema 1 starts a new week.
- Tools: `node tools/echo.mjs [seed] [bot]` (night 2's throws beside night 3's falls), `node tools/week.mjs [seeds]` (the bots
  across three nights). Proof: `node test/sim.mjs` 53/53; play (flat) 44/44; `node test/fuzz.mjs` 300 seeds x 3 nights, 0 failed (864 s).
- Open for the director: the 64 cap swallows most of the sky by night 3 (NOTES, the bots); the flat pictures of the hand, the lit
  patch and the Moth Choir are weak (NOTES, Browser); the 3D window knows none of M4 ("For the 3D window").

**2 Dec 2026, 21:40 UTC (the director):** M3 is in (all eight parts, sim 36/36, fuzz 1000 clean before the speed change and 150 after). `WALK` is 1638 so the first homecomer is a Walker. The 3D window draws The Spare Room (a drawer in its belly), The Previous Version (a pale slab) and guests' moods. Next: the pictures M3 still lacks in 3D (tell, warning, fold, the turn at a husk), then the second night.

# M3, a crowded minute (builder of M3, 2 Dec 2026, late; brief `docs/briefs/M3-a-crowded-minute.md`)
Decisions and numbers: NOTES, "M3: a crowded minute". `node test/sim.mjs` grows an "M3.n" section per part.
- [x] 1. Guests have moods (`src/sim/guests.js`): Polite 600, Bored 450, a 60 tick tell, mischief once, walk back parked; one big
      rudeness a night (Proper). Egg, Bone, Tuber, Spare Room, Hollow unpack built; Fish and Plant with legs in STUBS. Walker+Soil
      parked = Sitter. `{k:"point", slot}` during a Spare Room tell (the pointer sends it on a shelf tap).
- [x] 2. Containers (`src/sim/containers.js`): Walker+Time = The Spare Room; Spare Room and Hollow carry one passenger (owner `in`
      at the container's id), pick up the resting Thing they walk over, release it on impact or when they stop being containers.
      NOTE: night one's first homecomer now becomes a Spare Room 30 ticks before it knocks (its 24 s as a Walker run out on the walk).
- [x] 3. The Previous Version (Bone+Time): permanent `ter` fixture; `copyStep` (step 4, before Soil) copies its traits onto a
      Thing resting on it, once per resting episode (`copyEp`).
- [x] 4. The no-path rule (`movers.js`): a visitor with no path warns (`warn` event names the fixture), waits 60 ticks, folds it
      into a dormant token (owner `parcel`, `dusk:true`, back at the next dusk by the parcel rule). A walker with no path waits (`noPath`).
- [x] 5. The husk signpost (`movers.js` `signposts`): a walker within half a cell (Chebyshev) of a husk walks away from the house
      for 90 ticks, once per walker per husk (`turned`).
- [x] 6. The Bent shelf (`impact.js` `bendShelf`, `bentStep`): an eviction from the shelf bends it: `S.shelf` grows to 8,
      `S.tools.shelf.cycle {i, at}` swaps slot i and i+1 (round the eight) every 600 ticks. Flat trays: the eighth slot hangs in the
      tool row's column 5; the next swap shows as a gold hook between the two slots and a bar under each that fills.
- [x] 7. Finding things: `whereOf` (`names.js`) in the inspect panel; a container names its passenger; the sack names the Legged potato. - [x] 8. Growth limits: lays, births and arrivals past 64 active Things wait as `dusk` parcels (counted on the sack's panel);
      arrivals past 12 visitors wait in `S.visitorParcels`; Nest/Tree counts live on the Thing (`produced`); `contacts.split()`
      spends and shares the brood budget for the first split.
- - [x] `tools/crowded.mjs` (ledger in NOTES), bots with moods (table in NOTES), play.mjs flat 36/36, Bent shelf shot opened.
- [x] `node test/fuzz.mjs` (1000 seeds by default, about 15 minutes): 0 failed after one fix (seed 730). `node test/sim.mjs` 36/36.

# Sound (2 Dec 2026, late; branch `imago-sound`, the sound builder)
`src/audio/score.js` (pure: D dorian, family homes, contact steps, motifs from the knock, `plan`) and `src/audio/sound.js` (Web Audio
voices, the limiter, the speaker in the bottom strip). Hooks: four lines in `src/main.js` marked `// sound`. Nothing sounds before the
first touch; mute remembered; hidden page suspends. `node test/score.mjs` 6/6; `flock /tmp/batch-browser.lock node test/sound.mjs`
(server on 8995) 18/18. Numbers and what is weak in NOTES ("Sound, first version"). Nobody has heard it yet.

# IMAGO: where the work stands (2 Dec 2026, evening)

**The window is 3D now (renderer R1, first version, by the director).** The owner chose a clean, dreamlike 3D look that day
(`docs/ART.md`). `src/view3d/shader.js` draws the plain, the sky and every form as signed distance fields; `src/view3d/window3d.js`
feeds it the simulation each frame (resting Things per cell, everything that moves as a short list) and nothing else changed:
the rules, the table, the trays and the touch code are the flat build's. `#flat` (or `?flat`) on the address gives the flat
window back; a browser without WebGL 2, or a phone that cannot hold the 3D window even at its softest, gets it by itself.
- Look at it: serve this folder on 8991, then `node /tmp/imago-r1/quick.mjs <out> <q> '[[tick,"name"],...]'` (scratch; it jumps
  through a night with the page's own `__imago.skip` hook and shoots). `?q=0.5` fixes the window's sharpness.
- Look studies (not the game): `look/study1.html`, `look/study2.html`.
- Not done in R1: the guest's close shot at the glass; the table as a 3D toy; a lay shown as a drawer opening; the roof throw's
  own picture; sound. The mirror in 3D is true perspective, so a Thing is straight above its counter only in the middle column.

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

## Round two (director's rulings, brief by message 2 Dec, builder two)
- [x] 1. Visitors carry their own crossing time (`cross` in each arrival line); night one: 20 s/110 s, 80/80, 125/70, 165/60. sim 18/18.
- [x] 2. The ghost hand (in ticks) teaches the first throw at 4 s (table centre), then the first lay at visitors 8 s in; dusk sky 0 to 20 s. Newcomer script follows the new hand.
- [x] 3. The table as a toy model: counters, visitor discs with pips, fixture tiles, husks under. (Committed with 4: same file.)
- [x] 4. The window: ground, horizon, sky strip (window rows `wch` < table rows `ch`, NOTES decision 8); scale 1-0.38z; husks paler and behind; egg walkers with crack, eyes, bob.
- [x] 5. Ready for a private page: storage in try/catch (already), no viewport-fit, no sw, nothing outside; play.mjs plays a night with storage throwing and taps Again.
- [x] 6. Proof: fuzz 200/0, sim 18/18, play 36/0, bots and newcomer at two sizes (sheets in /tmp/imago-m1b/). Nine-in-ten NOT met (NOTES).

## Round three (director's rulings, brief by message 2 Dec, builder three)
- [x] 1. Nine-in-ten withdrawn; proportional mirror accepted (top of ENGINEERING 5). No rule changed.
- [x] 2. Night one has seven Ushers (n1.js); all reach the house by 228 s. Bots: Gardener never sat on, Sleeper sat on 7 (NOTES).
- [x] 3. Yesterday's Doormat is a flat mat in the window and square mat tiles on the table, each with a two-handed dial.
- [x] 4. `FOOT` 24 to 56: "Dawn. Again" is a full-width 48 px button in the bottom strip, covering no slot.
- [x] 5. The ghost potato sits at the hand's fingertip. 6. More than three guests: a "+n" paper tab, 15 px ink.
- [x] Proof: sim 18/18, play 36/0, newcomer at 390x844 (sheet `/tmp/imago-m1c/newcomer-sheet-390x844.png`). Fuzz not run (only n1 in sim).

## Next (not M1)
The open design question from the bots: on night one spamming potatoes fills the shelf as well as gardening does (NOTES, part 6).
M2 is the polished chain (mark, knock with sound, homecoming close shot, painted becoming) and the shell (sw.js, manifest, icons, privacy).
