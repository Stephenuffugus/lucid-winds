# HANDOFF DOOHICKEY, the build plan for one Opus night (and a morning)

**Written:** 2026-09-05 evening, by Fable, from `docs/handoffs-uploaded/six-20260905/6handoffs/HANDOFF-DOOHICKEY.md`
(Stephen's design, read in full) plus the fleet on branch `add-sproing-jumper` tonight.
**Reads before this one:** `HANDOFF-OPUS-NIGHT-SEP05.md` (the spine), then this file, then the design. Where they differ,
this file wins; every difference is in section 3 with its reason.
**Game folder:** `satellites/doohickey/` (slug free, checked 2026-09-05). **Live URL when Fable lists it:**
`lucidwinds.com/satellites/doohickey/`.
**The physics engine already exists in the fleet.** Section 2. You extend it; you do not write one from a blank page.

---

## SESSION STATE (the builder updates this at the end of every session; the morning reader starts here)

- 2026-09-15 (UTC), Opus (HANDOFF-OPUS-SEP15 lane B, B7): **T2.4, LEVELS 14 TO 20, BUILT AND LIVE, stamp `20260915a`**
  (index.html five places, sw.js, the portal row's two `?v=`). **Deploy proof:** commit `2e301c69` on main after
  `git log HEAD..origin/main` came back empty; the served page under a random `?probe=` carries `var STAMP =
  '20260915a'`, `id: 13, name: 'Up to the Shelf'` and `id: 19, name: 'The Long Way Round'`; the served `sw.js`
  reads `doohickey-shell-20260915a`, the portal row `doohickey/?v=20260915a`, and `tools/trace.cjs` serves 200. Seven levels, ids 13 to 19, each authored against the simulator
  with a tracer that now ships (`tools/trace.cjs`), each teaching the part whose removal stops it winning, every bonus
  touched after the run begins: Up to the Shelf (spring), Dominoes Upstairs (domino), Out From Under (balloon), Still
  Air (switch plate), Across the Gap (cat), A Breath to the Side (fan), The Long Way Round (cat). ALL GATES PASSED,
  twelve of twelve; sim 235 of 235; a planted fault in level 13 went red on exactly its three laws (section 13, B7).
  **Not in this change:** the drawing pass on the same row (the spring pad still reads as a scuff, the fan's cone as
  a cone, the bell as a tray icon; the cat was drawn Sep 07). **Left for Stephen:** the names (working names in the
  voice of the first thirteen); whether the new levels should open without winning the first thirteen; three
  mechanisms that did not survive the tracer are written into the level block's header. **Next action:** Doohickey
  is done for this run. Lane B7 goes on to Swell T2.11 (Tide and Procession as data, proven in a scratch copy:
  sim 144 of 144, and both inside the ear gate's bands), then Wardian T2.9; Strata T2.7's fifth plan is Stephen's
  (a specimen is its seed, and a new plan re rolls saved animals).

- 2026-09-07 night, Opus (lead): **THE CAT LOOKS ASLEEP.** Stamp `20260907c`, ALL GATES PASSED,
  twelve of twelve. The thin list's oldest drawing item, open since Sep 06.
  She was a purple box with two FLAT eye lines, and at the size a phone draws her those lines read
  as a mouth, so a still of The Cat on the Shelf said nothing about sleep and the level is entirely
  about her being a thing you must not wake. She is a curl now: rounded body, head tucked in, tail
  wrapped round, eyes closed as curves that bow the right way, a drawn breath that holds still when
  MOTION is off, and two z's. Awake she straightens and they go. Two silhouettes, not two eye
  shapes.
  **The gate is a DIFFERENTIAL over her own patch** rather than a check for a curl or a z: naming
  the shapes would freeze the drawing, asking whether the two states LOOK different lets anybody
  redraw her so long as sleep still reads. 4.7 percent of her patch differs; drawn identically, 0.3.
  ⛔ **A floor of 6 was tried first and sat ABOVE the real number**, which is a gate that goes red
  on working code. 2.5 sits between the two measurements.
  ⛔ **Two of my probes were wrong first:** one built its own copy of the page's screen transform
  out of a view field that does not exist and reported the cat missing, and one started the level
  without laying the solution, so there was no cat on the board: she is a PART in the tray, not
  scenery. ⛔ The canvas font lint caught the z at 11 px before it reached a screenshot.
  **Looked at:** the cat level at 412x915, before and after. **Queued from the look:** the bell is
  still the least prominent thing on the board, small and against the left wall, and its radius is
  physics so it cannot simply be drawn bigger; the fan's cone and the spring pad were named on the
  same thin list and are not done.
  **Next action:** levels 14 to 20 are not started.

- 2026-09-06 afternoon, builder: **THIRTEEN levels.** Three added that use the
  height and teach the three parts nothing was teaching: The Spring in the Well
  (spring pad), The Crosswind (switch plate), The Cat on the Shelf (the cat).
  `node satellites/doohickey/tools/check.js` prints ALL GATES PASSED across the
  same eleven gates; `sim` is now 179 assertions, up from 121. Stamp 20260906g.
  Every gate that counted to ten was widened to its law first. Shots at
  `docs/shots/l1[012]-*-{tall,wide}-edit.png`, opened and read in section 13.
  **Next action:** a cold load of a share link lands on the TITLE screen, not on
  the board. `location.hash = '#m=...'` on an already open page works, and
  `test/share.mjs` only ever exercises that path, so the gate is green and the
  link a stranger taps is not. Reproduce with
  `node test/share.mjs` shaped as a `page.goto(base + '#m=' + link)` and watch
  `DOOHICKEY_TEST.screen()` read `title`; fix `importFromHash` at boot (it is
  called, so suspect the order against `kick()` and the first `showScreen`), and
  make the gate load the link COLD rather than by hashchange.
  Then the portrait stage: 412x915 gives a 412 by 230 board with more empty
  cream above and below it than there is board.

- 2026-09-06 Opus: **P0, P1, P2 and P3 are DONE and pushed.**
  `node satellites/doohickey/tools/check.js` prints ALL GATES PASSED across
  eleven gates; 121 assertions; seventeen mutations watched to fail, seven of
  them re-runnable through `test/mutants.mjs`. The morning report is at the top
  of section 15 and names the three thin places. Calls in
  `satellites/doohickey/docs/DECISIONS.md`, scars in `docs/BUILD-NOTES.md`.
  **Next action:** the levels use the bottom sixth of the board and the top half
  is empty in five of six. Rebuild them upward against `sim.js --solve`, which
  is the tool that placed every coordinate in the first place.

- 2026-09-06 16:15Z Opus (lead): **the share gate could not see the feature.** The builder
  reported that a cold share link lands on the title; opened cold by hand it works (ten
  parts, the right level, the address cleaned), but the gate had never proved it, because
  it set `location.hash` on an already loaded page rather than booting with the hash on the
  address. Those are two code paths and only the second is what a stranger does. The gate
  boots cold now and keeps the in page call as the hashchange case; watched to fail with
  the boot time `importFromHash()` removed (three red, zero parts, the title screen).

- 2026-09-07 Opus (lead): **A4 IS DONE. THE PORTRAIT STAGE IS A WORKBENCH.** Stamp
  `20260907a` in three places. `node tools/check.js` ALL GATES PASSED, eleven of eleven,
  first run, nothing rerun alone.
  **What landed.** Three objects where there were three margins. A job card on the bench
  above the paper with the level's name, what it is for and the part count (in landscape the
  same element is nothing but the part count, in the same place it always was). The board on
  a full width PAGE whose graph paper runs across all of it, so the blank bands above and
  below the board became the rest of the sheet the machine is drawn on. A drawer sized from
  what is in it, with GO and STOP moved onto its front, because on a 915 tall phone the top
  right corner is the hardest place to reach and it was where the one button that starts the
  machine sat. And the marble carries a ring drawn on the paper under it, because it is nine
  pixels across and it is the thing the player is following. D-A4, D-A4b, D-A4c.
  **The law this turns on, and it is asserted:** THE BOARD IS EXACTLY AS BIG AS THE WIDTH
  ALLOWS AT ALL THREE PORTRAIT SIZES. A bench built by shrinking the thing it is a bench for
  is not a bench. Watched to fail with the scale multiplied by 0.82 (red at all three).
  **What the looking found, in three rounds of shooting and opening:**
  1. The first bench was three creams four percent apart (#EFE3C4, #E6D8B2, #DCCCA1) and the
     grain was at a tenth of an alpha. The lower two thirds of the phone still read as one
     flat field. The ground is a real tone darker than the paper now and the light thing on
     the screen is the page.
  2. The first page was inset eight pixels each side, so it was NARROWER than the board it
     was carrying and the board's ink border ran off both edges of its own sheet.
  3. At 375 by 667 the drawer clipped its own tiles: five wrapped to two rows inside an
     eighty four pixel band, centred, so the first row was cut with no way to scroll to it.
     That is the same flex centring scar the screens carry. The rows are counted now and
     `align-content` is flex-start.
  **What the gate found:** the drawer's front was scaled with the height, came out at 90 on a
  667 phone, and the first tile sat in the bottom left 120 by 120 that belongs to the fleet's
  music chip. The front is 124 flat now, which is that rule and not a proportion. Watched to
  fail at 90 (red at 375 and 412).
  **And one assertion of mine was asking for the wrong thing:** it required the job card to
  own its own centre by elementFromPoint. The card is a readout, it is pointer-events:none
  like the rest of the chrome, and a thumb at its centre lands on the board underneath, which
  is correct. The card's real claim, that it is clear of the board, is a rect assertion.
  **Shots opened:** `docs/shots/p3-412x915.png` and `p3-375x667.png` after every round, plus
  the two landscape ones to prove landscape is untouched.
  **Next action:** nothing in Doohickey is half built. The thin list's remaining items are
  taste: the spring pad reads as a scuff, the fan's cone does not read as wind, and the cat
  does not read as asleep. Those are a drawing pass, not a layout one.

---

## 0. RULES OF ENGAGEMENT

Identical to `plans/fathom/HANDOFF-FATHOM.md` section 0 with `doohickey` for `fathom`: the fence is
`satellites/doohickey/**` plus this file's ledger; fenced `git add`, never `-A`; rebase before every push; never push
main; no dashes or exclamation points in player copy; 48 px rendered buttons proved by `elementFromPoint`; Sky Wolf Studio
singular; `.js` at runtime; `?v=` on every URL with `sw.js` bumped in lockstep; text 0.7 rem or larger; LOOKING IS PART OF
THE JOB; never wait on a human.

Two laws particular to Doohickey:

- **DETERMINISM IS LAW** (the design's words, and the fleet's). Fixed 120 Hz step, fixed iteration order, no `Math.random`
  in the sim, no time dependent branching, **and no transcendental `Math` call in the sim** (section 3.4). A shared machine
  must run the same on the recipient's phone or the share link is a lie.
- **The domino cascade is the heartbeat.** It has its own gate (section 5, P0 step 5) and its own tuning pass, and nothing
  in P1 begins until it is green.

---

## 1. WHAT DOOHICKEY IS, AND WHY IT IS WORTH A NIGHT

From the design: *"Drag ridiculous parts onto a canvas, ramps, dominoes, fans, balloons, seesaws, a sleeping cat, press GO,
and watch a marble trigger beautiful chaos until the goal happens. Puzzle mode gives you a scene and a limited parts tray;
sandbox mode gives you everything."* Positioning line: **"Build something needlessly complicated. Watch it (almost) work."**
Tone: Saturday morning cartoon contraptions; failure is funny.

Why it is worth a night: the genre's template is thirty years old and unbeaten, its mobile entries are known for touch
editors that fail, and the studio already owns a working sequential impulse engine with sleeping bodies (Burr Blast), a
share by link pattern (Blockspace), a video export (Blockspace), an undo stack (Blockspace) and a pinch zoom (Abduct). What
is new is constraints, wind, buoyancy, the editor, and the levels. It is fifth in the order because it is the largest build
of the six; a night that lands P0 to P2 leaves a real puzzle game with six levels, and the sharing and the cat are a second
session.

---

## 2. STATE OF THE INHERITANCE (verified by Fable 2026-09-05; trust this over any doc)

| Need | Copy from | What to take |
|---|---|---|
| **The rigid body engine** | `satellites/burr-blast/index.html` lines 527 to about 1200, `var PHYS = (function(){ ... })()` | Circles and convex polygons, sequential impulse solver with Coulomb friction, restitution, Baumgarte positional bias, and sleeping (`awake`, `sleepTime`, `canSleep`, `wake()`); `World({gravity, iterations})`, `add`, `remove`, `step(dt)`; exposed as `window.BB_PHYS` for its headless verifier. It contains no `Math.random` (the one at line 1142 is the audio impulse, outside PHYS). Copy the whole IIFE into Doohickey as `PHYS`, then apply section 3.4 and add section 4's constraints and forces |
| A headless verifier that re-breaks what it guards | `satellites/burr-blast/check.mjs` (`--selftest`) and `satellites/conduit/test/mutants.js` | The self test that mutates a scratch copy and asserts the gate goes red. Doohickey's `test/mutants.mjs` (section 5) is this |
| Deterministic sin, cos, atan2 | `satellites/keepsies/src/core/dmath.js` (its header says why) | Copy the functions inline into the PHYS section (`dsin`, `dcos`, `datan2`, `len2`); the sim calls these and `Math.sqrt` only |
| Share by link | `satellites/blockspace/index.html` lines 1060 to 1080 | `b64u`, `copyLink`, `importFromHash`, `history.replaceState`, share sheet then clipboard then a text box. Doohickey uses `#m=` and its own binary pack (section 4) |
| Video export | `satellites/blockspace/index.html` lines 1090 to 1095 and 838 | `canvas.captureStream(30)` plus the audio track from `createMediaStreamDestination`, `MediaRecorder` with the mime fallback list, the Blob in `onstop` |
| Save or share a Blob on a phone | `satellites/attic/index.html` lines 1446 to 1466 | `File`, `canShare({files})`, `share`, else download |
| Undo and redo | `satellites/blockspace/index.html` line 310 (`UNDO_MAX`), 333 (`undo:[], redo:[]`) | Snapshot the parts array per edit op; 20 deep here |
| Pinch zoom and two finger pan | `satellites/abduct-a-chameleon/index.html` `tryStartPinch` at 1298, `pointers` Map, `blur` at 1264 | A second finger while a pan finger is live becomes a pinch; a third never fights it |
| Scaffold, RNG, page tests, `sim.js`, `sw.js`, manifest, icons, portal protocol, music hook, gate runner, browser gate shape, thumb and icon tools | as listed in `plans/fathom/HANDOFF-FATHOM.md` section 2 | Same files, `doohickey` in place of `fathom` |
| A level with an authored solution as the gate | `plans/fathom/HANDOFF-FATHOM.md` section 4, DATA | Each level carries `solution` (placed parts) and `sim.js --solve` runs it |

Not inherited, on purpose: Rapier (Keepsies vendors it for 3D; Doohickey is 2D and the design says custom), three.js, any
audio library.

---

## 3. CORRECTIONS TO THE DESIGN (binding; each forced by a measurement or a fleet law)

3.1 **Studio and deploy.** Sky Wolf Studio. Hostinger from `main`, pushed by Fable.

3.2 **Both orientations, levels designed landscape.** The design recommends it; taken. In portrait the scene letterboxes
to the width and the tray stacks below it; in landscape the tray is a dock along the bottom. Every level is authored for a
16:9 scene of 32 by 18 grid cells.

3.3 **Daily Doohickey is v1.1.** The design recommends it; taken. The date seed helper (`dailySeedFor`) ships unused.

3.4 **No transcendental `Math` in the sim.** The design's determinism law says "same run on every device". ECMAScript lets an
engine return a different last bit from `Math.sin`, `Math.cos`, `Math.atan2`, `Math.pow`, `Math.exp` and `Math.hypot`, and a
domino run is chaotic: one bit becomes a different fall. Burr Blast's PHYS uses `Math.cos` and `Math.sin` in `vrot` and in
polygon transforms; replace them with the Keepsies `dmath` functions when you copy it. `Math.sqrt`, `floor`, `abs`, `min`,
`max` are exact and allowed. TEST greps the SIM export for the forbidden names.

3.5 **The slice's eight parts are the first eight of the roster, and the pulley moves to v1.1.** Marble, plank, domino,
seesaw, fan, balloon, bell, bucket in the slice (P1 and P2); spring pad, switch and the cat in P3; rope and pulley are the
hardest constraint and no slice level needs them. Logged in DECISIONS.

3.6 **Snap grid is 24 world units and the scene is 768 by 432 world units.** 32 by 18 cells. A world unit is a CSS px at a
768 wide scene; the view scales. Parts snap their centre to cells and their rotation to 15 degree detents; free place is a
toggle in the editor, off by default.

3.7 **Overlap is a real test, not a bounding box.** The red ghost fires on a separating axis test between the ghost polygon
and every placed part and static segment; a marble ghost uses circle tests. Silent failure is the genre's scar and this is the
cure.

3.8 **Handles sit above the finger and are 48 px.** The selected part's rotate dial, flip, duplicate and delete are a row of
48 px buttons centred 72 px above the part's screen position (clamped inside the viewport), never under the thumb.

3.9 **GO to editing is one tap and under two seconds.** Tapping anywhere during RUN stops the run and restores the pre run
machine (the run never mutates the edit state; it copies it). No confirm.

3.10 **Stars are defined.** One: the goal fired. Two: the goal fired using at most par parts. Three: two, plus every bonus
star in the scene was touched by a moving body.

3.11 **Sleep and wake are asserted.** A body at rest sleeps after 0.5 s under 2 wu/s; a contact from an awake body wakes it;
the gate drops a marble on a sleeping domino row and asserts the cascade.

3.12 **Copy.** No dashes, no exclamation points. Level names are things ("The Bell on the Shelf"), never commands.

---

## 4. ARCHITECTURE LAW

Files (all inside `satellites/doohickey/`):

```
index.html            the game
sim.js                --test, --solve (every level's solution wins, the empty tray does not), --replay=N (N runs, one hash)
sw.js  manifest.webmanifest  icon-192.png  icon-512.png  icon-maskable-512.png
tools/check.js  tools/icons.mjs  tools/thumb.mjs  tools/shots.mjs
test/mutants.mjs  test/edit.mjs  test/run.mjs  test/share.mjs  test/film.mjs  test/layout.mjs
docs/DECISIONS.md  docs/shots/  docs/BUILD-NOTES.md  docs/ART_ASSETS.md
```

Layers: `CONFIG, RNG, DMATH, PHYS, PARTS, LEVELS, MACHINE, SIM, VIEW, EDITOR, AUDIO, SHARE, FILM, SAVE, TEST, BOOT`.
`SIM_EXPORT` markers wrap CONFIG through SIM.

**CONFIG (frozen):**

```
GAME_ID 'doohickey'  SAVE_KEY 'lw_doohickey_v1'  SAVE_V 1
SCENE_W 768  SCENE_H 432  CELL 24  ROT_DETENT_DEG 15
PHYS_HZ 120  ITERATIONS 10  GRAVITY 900 (wu/s^2)  SLEEP_V 2  SLEEP_S 0.5
BODY_MAX 120  CONSTRAINT_MAX 40  UNDO_MAX 20  RUN_MAX_S 45
MARBLE_R 9  MARBLE_MASS 1  MARBLE_REST 0.35  MARBLE_FRICTION 0.25
DOMINO_W 10  DOMINO_H 32  DOMINO_MASS 0.6  DOMINO_REST 0.05  DOMINO_FRICTION 0.45
PLANK_L 96  PLANK_T 8    SEESAW_L 144
FAN_RANGE 220  FAN_HALF_ANGLE_DEG 18  FAN_FORCE 2600 (wu/s^2 per unit mass at 1 wu, falls as 1/dist, floor at 20 wu)
BALLOON_R 14  BALLOON_LIFT 1.6 (times its weight, upward)  STRING_L 60
BUCKET_W 44  BUCKET_H 36  BELL_R 16  SPRING_REST 1.4
TAP_SLOP 10  PINCH_MIN_D 30  ZOOM [0.6, 2.2]
```

**DMATH.** The Keepsies functions, inline: `dsin`, `dcos`, `datan2`, `len2`, `clamp`. PHYS and every part's force code use
these only.

**PHYS.** Burr Blast's engine with 3.4 applied, plus:
- `PinJoint(bodyA, bodyB, anchorWorld)`: a point to point constraint solved by impulse each iteration with Baumgarte bias
  0.2; the seesaw is a plank pinned to a static anchor.
- `Rope(bodyA, bodyB, maxLen)`: an inequality distance constraint (only pulls when longer than `maxLen`); the balloon's
  string and the bucket's hanger.
- Forces applied before the step: gravity; `fanForce` for every awake body inside a fan's cone (direction along the fan's
  facing, magnitude `FAN_FORCE * mass / max(20, dist)`); balloon buoyancy (`-GRAVITY * BALLOON_LIFT * mass` while inflated).
- Iteration order: bodies sorted by `id`, contact pairs sorted by `(idA, idB)`, constraints by creation order. No `Map`
  iteration in the solver.
- `stateHash(world)`: FNV-1a 32 bit over every body's `pos`, `vel`, `angle`, `angVel` rounded to 1e-6, in id order.

**PARTS.** Each `{type, w, h or r, mass, rest, friction, static, draw, sound, make(world, x, y, rot)}`: marble, plank
(static), domino, seesaw (plank plus pin), fan (static, has a cone and an on flag), balloon (circle, buoyant, a rope to its
cargo, pops on contact with a `spike` flag), bell (static circle; the goal fires on any contact with speed over 40 wu/s;
rings), bucket (three static thin planks in a U on a rope; contents counted by containment). P3: spring pad (static plank
with `SPRING_REST`), switch (static plate that toggles fans when a body rests on it), cat (a box that sleeps until touched or
until a bell rings within 200 wu, then applies an impulse to the nearest marble and walks off screen over 2 s; render only
walk, the body is removed at the end).

**LEVELS.** Six in the slice, each `{name, scene:[static segments], fixed:[placed parts], tray:{type:count}, goal, par,
bonus:[{x,y}], solution:[placed parts]}`: (1) The Bell on the Shelf: marble, two planks, the bell; teaches drag, rotate, GO.
(2) A Row of Dominoes: planks and eight dominoes into the bell; the cascade. (3) The Seesaw: launch a marble over a wall.
(4) The Fan: blow a balloon's cargo onto the bell; the switch is fixed in the scene. (5) The Bucket: fill it so it pulls the
bell's string. (6) All Together: everything, par 9, two decoy parts in the tray.

**MACHINE.** The edit state: `parts: [{type, x, y, rot, flip}]`, the undo and redo stacks, selection. Serialisation for the
link: per part `type u8, x u16, y u16, rot u8 (detent index), flags u8`, 7 bytes, base64url; 120 parts fit in 1.2 KB.

**SIM.** `buildWorld(level, machine)` then `step` at `PHYS_HZ` with an accumulator, `RUN_MAX_S` cap, the goal test, the
bonus test, events (`contact`, `bell`, `pop`, `goal`) for VIEW and AUDIO. Pure over `(level, machine)`; two calls give the
same `stateHash` after `RUN_MAX_S`.

**VIEW.** Canvas 2D, DPR aware, the scene scaled into the viewport (letterbox in portrait). Cream paper `#F4EBD3` with a
faint grid, parts in saturated primaries with 3 px outlines, squash and stretch on bounces (render only), dust puffs,
motion lines over 300 wu/s. The camera on GO eases toward the kinetic energy weighted centre of moving bodies with a soft zoom
in `ZOOM`; in EDIT it is the whole scene. Reduced motion: no squash, no puffs, no camera zoom.

**EDITOR.** Section 3's rules: the tray dock, drag out with the ghost, snap, handles, undo and redo, bounds, two finger pan
and zoom, free place toggle, tap a part to select, drag a selected part to move, drag back to the tray to return it.

**AUDIO.** Web Audio, synthesised, behind the first pointerdown: marble tick on contact (pitch by speed), domino clack (each
domino in a cascade a step higher on a pentatonic ladder, reset after 1 s of silence), fan whirr while on, balloon squeak on
stretch and pop, bell ding, bucket thunk, spring boing, switch click, the cat's mrrp. A master limiter; `createMediaStreamDestination`
for FILM.

**SHARE.** `#m=` from MACHINE plus the level id; opening a link loads the level with the machine placed and offers RUN.

**FILM.** The Blockspace recorder, 30 s cap, the share sheet.

**SAVE.** `lw_doohickey_v1`: `{v, stars:[...6], sandbox:[3 machines], settings:{sound, motion, freePlace}, seen:{how}}`.
Read, modify, write.

**TEST.** Deepwell's harness; floor 60.

---

## 5. THE PHASES, WITH GATES

Every gate is watched to fail once before it counts; `test/mutants.mjs` makes that re-runnable.

### P0. The engine, deterministic, with a heartbeat (about 2.5 hours)

1. Scaffold. PHYS copied with DMATH applied; PinJoint, Rope, fan and buoyancy forces; PARTS for the eight; `stateHash`.
2. `sim.js --test`: a marble dropped on a static plank comes to rest and sleeps within 3 s; a marble rolling down a 20 degree
   plank reaches the bottom with speed within 5 percent of the frictionless value times a friction factor (record the value,
   assert it stays); a pinned plank with a marble on one end tips; a balloon with cargo rises until its rope is taut then lifts
   the cargo; a fan cone moves a balloon and not a plank; a sleeping domino woken by contact falls; **100 runs of a fixed 20
   part machine give one identical `stateHash`** (`--replay=100`); the SIM export contains no `Math.random`, `Math.sin`,
   `Math.cos`, `Math.atan2`, `Math.pow`, `Math.exp`, `Math.hypot`; serialisation round trips 50 random machines.
3. `test/mutants.mjs`: six mutants in a scratch copy (gravity zero, restitution 2, sleeping disabled, the rope inequality
   flipped, the fan cone widened to 180 degrees, a `Math.sin` reintroduced) each kill at least one assertion. A surviving
   mutant is a decorative test and is fixed before P1.
4. **The heartbeat.** `sim.js --test` also runs the domino gate: a row of 12 dominoes at spacings 0.55, 0.65 and 0.75 of
   `DOMINO_H`, each trial with a seeded plus or minus 2 percent jitter on spacing and 1 degree on lean, 100 trials per
   spacing, a marble rolled into the first: **every domino falls in every trial, and the last falls within 4 s.** If it is
   not 100 percent, tune `DOMINO_*` (the design says they may tip a little too easily) until it is, and record the numbers.
5. Watch the heartbeat fail: set `DOMINO_FRICTION` to 0.9 and spacing 0.75 goes red.

Ends with: the replay hash and the domino table in the ledger.

### P1. The scene you can watch and the editor you can trust (about 2.5 hours)

1. VIEW with a hardcoded scene: a marble down two planks into eight dominoes into the bell. **Stop and feel test.** Shoot
   `docs/shots/p1-cascade.png` mid fall at 667x375 and 375x667. Open them. The design says the cascade must be reliable and
   delightful; reliable is P0's job, delightful is the clack ladder and the squash, so if the strip reads as rectangles
   falling over, fix the outline weight and the squash before the editor.
2. EDITOR: the tray, drag out with the ghost, snap, select, handles, rotate detents, flip, duplicate, delete, undo and redo,
   bounds, pan and zoom, GO and STOP with the copy rule (3.9).
3. `test/edit.mjs` (browser, real pointers at 667x375 and 375x667): a real drag from the tray's plank tile to the scene places
   a plank whose centre is on a cell; a real tap on the rotate handle turns it one detent; a real drag onto an occupied cell
   shows the red ghost and places nothing; undo removes it and redo restores it; a drag off the scene edge returns the part
   to the tray (the tray count goes back up); two real fingers spreading zoom the view.
4. `test/layout.mjs`: every button 48 px in both orientations, `elementFromPoint` at centre; handles 48 px and above the
   part; the bottom left 120x120 empty in EDIT.

### P2. Parts, levels, winning (about 2.5 hours)

1. The remaining slice parts (seesaw, fan, balloon, bucket) in the editor with their handles; the goal system; the win flow
   (confetti, the slow replay of the last 3 s, stars, NEXT).
2. The six levels with their solutions; the level select; the sandbox with three slots.
3. `sim.js --solve`: every level's `solution` fires the goal within `RUN_MAX_S` and uses at most `par` parts; every level
   with an empty machine does NOT fire the goal (a level that wins by itself is broken); the bonus stars in every solution's
   run are all touched (so three stars are reachable). Watch it fail by moving level 3's wall one cell.
4. `test/run.mjs` (browser): load level 1, place its solution through the TEST hook, press the real GO button, and the bell
   event arrives within 10 s of wall time; press the real STOP mid run and the machine is unchanged (parts equal before and
   after).

Ends with `p2-win.png`, `p2-select.png`, `p2-sandbox.png`, `p2-portrait.png`.

### P3. Sound, links, film, the cat (about 2.5 hours; where a night stops, and the morning continues)

1. AUDIO with the clack ladder; the camera director; squash, puffs, motion lines.
2. SHARE links; `test/share.mjs`: a link from level 2 with its solution opens in a fresh context, places the same parts, and
   its RUN fires the bell.
3. FILM; `test/film.mjs`: a 5 s run while filming yields a Blob over 50 KB with a type from the mime list.
4. Spring pad, switch, then the cat, last, as the design orders. The cat's gate: a marble within 40 wu of a sleeping cat
   wakes it and the marble's speed after the bat exceeds 200 wu/s; a bell within 200 wu wakes it too.
5. `tools/shots.mjs` at 915x412, 667x375, 412x915, 375x667; `tools/thumb.mjs` (mid cascade, chrome hidden);
   `ART_ASSETS.md`, `BUILD-NOTES.md`, the morning report.

---

## 6. THE SCREENS (both orientations; 48 px rendered at 375 wide and at 667 wide)

- **Title.** PLAY (56 px), SANDBOX (48), HOW (48). The positioning line. Bottom left empty.
- **Level select.** Six cards 64 px tall, name and stars, locked past the last cleared plus one.
- **Build.** The scene; the tray dock (landscape: bottom, 72 px tall, part tiles 56 px with counts; portrait: below the
  letterboxed scene, two rows); GO (56 px) bottom right; undo and redo (48 px each) top left; menu (48 px) top right;
  the handle row above a selected part; a free place toggle inside the menu.
- **Run.** The scene under the camera; STOP (56 px) bottom right; a tap anywhere stops.
- **Win.** The slow replay behind a card: stars, "N parts, par M", NEXT (56), SHARE (48), FILM IT (48), MENU (48).
- **Sandbox.** Three slots, each a thumbnail and a name; the build screen with the full tray.
- **How.** Three lines: "Drag parts from the tray. Turn them with the dial." "Press GO and watch." "Tap to stop and fix it."
- **Settings (in the menu).** Sound, Motion, Free place, About: "Sky Wolf Studio".

One page; `ready` once.

---

## 7. ART (what Stephen can make this month; the game never waits on it)

The parts are drawn by code in the cartoon outline style and stay that way (a painted part would not squash). Three sheets
in `plans/doohickey/ART-PACK-DOOHICKEY.md` (a copy in 012Assets as `Doohickey — Art Pack`): a paper texture tile, a title
plate, and an icon mark.

| File | Used for | Delivered | In game |
|---|---|---|---|
| `paper.png` | the scene background, tiled at 25 percent under the drawn grid | 1:1 tile | `art/paper.jpg` 1024x1024 q75 |
| `title-plate.png` | behind the title | 16:9 | `art/title.jpg` 1600x900 q80 |
| `icon-mark.png` | PWA icon, if better than the drawn one | 1:1 | 512, 192, maskable 512 |

---

## 8. LISTING ON THE ARCADE (Fable does the portal edit)

```
{nm:"Doohickey", ds:"Drag ramps, dominoes, fans and balloons onto the page, press GO, and watch a marble set off beautiful chaos until the bell rings. Build something needlessly complicated. Watch it almost work.", cat:"puzzle", url:"/satellites/doohickey/?v=<stamp>", ic:"⚙️", thumb:"/portal-assets/thumbs/doohickey.png", beta:true, fresh:true}
```

Must be true first: thumb under 150 KB; the live URL answers with the stamp; ALL GATES PASSED including `mutants`; the
domino table in the ledger reads 100 percent at all three spacings; `test/edit.mjs` passed with real pointers; the shots
were opened.

---

## 9. PITFALLS (studio scars that apply here, learn them free)

- Everything in `plans/fathom/HANDOFF-FATHOM.md` section 9.
- A `Map` or an object iterated in the solver is insertion ordered in practice and unordered in law; sort by id.
- A body removed mid step (the balloon pop, the cat walking off) leaves a contact pointing at it; mark dead, remove after the
  step, and assert no contact references a dead body.
- Baumgarte bias with a large `dt` jitters stacks; 120 Hz with an accumulator, and never a variable step, even when the tab
  was hidden (drop the accumulated time past 0.25 s instead of simulating it).
- A domino row that works at one spacing and not another is not tuned; the heartbeat gate has three spacings for this.
- The editor's ghost must be the part's real polygon at its real rotation; a bounding box ghost says red where the part
  fits and green where it overlaps.
- `pointercancel` fires when the browser decides a drag is a scroll; `touch-action: none` on the whole build screen.
- A captured pointer that ends off the canvas still ends; handle `pointerup` on `window`.
- The camera director must never follow a sleeping body; use kinetic energy weights, and when everything sleeps for 2 s
  without a goal, the run ends as a fail with "It stopped. Try a nudge." (no exclamation point).
- A share link is data from a stranger; validate every part type and clamp every coordinate before building the world.
- The cat is last for a reason: it is the part most likely to eat an hour, and the game is complete without it.

---

## 10. DECISION RIGHTS AND OPEN QUESTIONS

The design's three open questions take these answers tonight:

1. **Name: DOOHICKEY.** Stephen's folder and title; Kerplunkt, Whirligig and Thingamajig stay in the morning report.
2. **Both orientations, levels designed landscape.** Section 3.2.
3. **Daily mode: v1.1.** Section 3.3.

Yours without asking: every physics number inside the ranges once the heartbeat is green, the level layouts inside the
teaching order, the look inside the palette, the sounds.

Stephen's, never guessed: price, store, the name, the classroom pack, anything with money.

---

## 11. STEPHEN ONLY

The phone, both ways round: build level 2 from scratch, break it, fix it, film it, send the link to the tester. The three art
sheets when the Midjourney month allows.

---

## 12. HONEST SIZING

One Opus on two cores. P0 about 2.5 h (the engine is copied, the constraints and the heartbeat tuning are the time), P1 about
2.5 h, P2 about 2.5 h, P3 about 2.5 h: **about 10 hours, the largest of the six.** Expect 5,000 to 6,500 lines. **Where a
single night stops well:** the end of P2 (six levels, stars, sandbox) is a real puzzle game; sound, links, film and the cat
are the morning's session. If the clock says P2 cannot finish, land levels 1 to 3 and `--solve` and leave the fan, balloon
and bucket for the next session; three honest levels beat six untested ones.

---

## 13. EVIDENCE LEDGER (fill in place, with commands and their real output, most recent last)

### P0 step 1, the gate that fails first (2026-09-06)

```
$ node tools/check.js
sim             FAIL  0s

--- sim (wanted: DOOHICKEY TEST OK) ---
Error: Cannot find module '/workspaces/lucid-winds/satellites/doohickey/sim.js'

1 GATE FAILED
```

### P0 steps 2 to 5, the engine with a heartbeat (2026-09-06)

```
$ node tools/check.js
sim             pass  10s
solve           pass  2s
replay          pass  3s
dominoes        pass  30s
mutants         pass  66s

ALL GATES PASSED
```

109 assertions. The replay hash, which is the determinism law as one line:

```
$ node sim.js --replay=100
100 runs of a 12 part machine
  b0550c3b  x100

DOOHICKEY REPLAY OK
```

The heartbeat, a hundred trials at each spacing, each trial with a seeded
jitter of two percent on the gap and a degree on the lean:

```
spacing   trials   all fell   worst last fall
  0.55        100        100            2.52s
  0.65        100        100            2.71s
  0.75        100        100            2.96s

DOOHICKEY DOMINO OK
```

Every level, won by its own solution, inside par, three stars, and none of them
winning with an empty tray:

```
level                    parts  par   goal at   stars  bonus
  The Bell on the Shelf       4    4     2.85s      3  1
  A Row of Dominoes          11   11     3.63s      3  1
  The Gap in the Floor        4    4     3.56s      3  1
  The Fan and the Balloon     1    3     4.04s      3  1
  The Bucket on the Post      6    6     3.77s      3  1
  All Together               12   12     4.24s      3  1,1

DOOHICKEY SOLVE OK
```

The seven mutants, each a single change to a scratch copy, each of which has to
turn the sim gate red:

```
$ node test/mutants.mjs
  ok    the unmutated game passes, so the mutants below mean something
  ok    the gate dies when gravity turned off: a marble dropped on the floor comes to rest on it   [expected about 409, got 120]
  ok    the gate dies when every contact made superelastic: a marble dropped on the floor comes to rest on it   [expected about 409, got 3759.4]
  ok    the gate dies when sleeping disabled: and it is asleep within three seconds
  ok    the gate dies when the rope made into a rod: a slack rope does nothing at all: it does not shove the cargo out to its full length (57.0 apart sideways, the rope is 60)
  ok    the gate dies when the fan cone opened to the whole room: and a balloon behind the fan is not pushed (281 from 250)
  ok    the gate dies when an unspecified sine put back in: the SIM calls no unspecified maths: Math.sin, Math.cos
  ok    the gate dies when the domino cascade broken by friction: and the last of them is down inside four seconds at 0.75 (4.16s)

MUTANTS OK
```

**Three of those mutants survived their first run, and each survival was a real
fault.**

- **The bouncy mutant.** `MARBLE_REST: 2` changed nothing, because the solver
  takes the MINIMUM restitution of the pair and the floor is 0.05. The mutant
  now targets the pair's own number, and a new assertion watches for energy
  being created: a dropped marble may not bounce back higher than it fell from.
  Nothing in the file had been watching for that at all.
- **The rope mutant, twice.** The inequality was written in TWO places, an early
  return and a clamp, so a mutation of either one left the other doing the job
  and no gate could see it. The clamp alone is a complete rope, so the early
  return is gone and the inequality now exists once. And the assertion that was
  meant to catch it ("never longer than its length") is true of a rod as well;
  it now tests the pair SIDEWAYS, where gravity does not act along the rope, so
  any separation that appears came from the constraint.

**Two numbers moved from the plan, both recorded here.**

- `DOMINO_W` 10 to 8. At the 0.55 spacing the plan's ten wide domino left a gap
  of 7.6 units and a leaning domino could not reach the next one: 67 of 100
  trials. At 8 it is 100 of 100 at all three spacings with the plan's friction
  untouched, and it is what a domino looks like.
- The balloon's cargo, 0.5 to 0.16. The cargo has to be lighter than the
  balloon's spare lift or the pair sinks, and close to it or the pair rises so
  fast the fan cannot steer it and the level is a formality.

**One bug the sim found that no gate would have.** The world takes gravity as a
NUMBER and makes the vector itself. Passed a vector it read `{x,y}` as a scalar
and every body integrated to NaN on the first step, silently: no error, no
warning, just a marble at NaN.

**Every level was laid out against the simulator, not by eye.** The first six
were placed by hand and five of them missed: a marble dropped at x=96 sails past
a plank that spans 134 to 226, and the whole board reads as "physics broken"
when it is only arithmetic. The heartbeat had the same fault, and read zero
dominoes for the same reason.


### P1, the board and the editor (2026-09-06)

```
$ node tools/check.js
sim             pass  11s
lint            pass  0s
solve           pass  2s
replay          pass  3s
dominoes        pass  27s
mutants         pass  69s
edit            pass  4s
layout          pass  6s

ALL GATES PASSED
```

`test/edit.mjs` drives real pointers at 667x375 and 375x667: a drag from the
tray places a plank whose centre is on a cell and takes the count down, the
handles are 48 px and 72 px ABOVE the part, a tap on the dial turns it exactly
one detent, a drop onto an occupied cell shows the red ghost and places nothing,
undo takes back the last thing done one step at a time and redo brings it back,
dragging a part off the sheet returns it to the tray, two fingers spreading
zoom, and stopping a run leaves the machine byte for byte as it was.

Three mutations watched to fail:

```
$ # the overlap test made impossible to trigger
FAIL  landscape: dropping onto an occupied cell shows the red ghost
FAIL  portrait: dropping onto an occupied cell shows the red ghost

$ # the handle row put under the finger instead of above it
FAIL  landscape: and the handles sit above the part, not under the thumb (-40 px above)

$ # the tray put back along the bottom in portrait
FAIL  375x667 the bottom left 120 by 120 is empty: tile out, tile
```

### The P1 shots, opened and read

**`p1-cascade-wide.png`** — the row caught mid fall, leaning progressively, the
marble at the left end where it started the chain, the bell next in line, dust
under the falling dominoes. It reads as a cascade. Three faults: the action is a
thin strip along the bottom sixth of the board and the whole upper half is empty
paper; the marble is small and dark against cream and is easy to lose beside the
dominoes; and the dust is so faint it needs looking for.

**`p1-editor-wide.png`** — the tray dock with five tiles and their counts, a
selected plank ringed in gold dashes with its four handles above it, GO in the
sky. Three faults: the part count runs under the undo button at the left edge;
the seesaw's pin dot reads as a smudge rather than a pivot; and the domino row
and the bell have a gap between them that makes the last link look accidental.

**`p1-ghost-wide.png`** — a domino ghost over an occupied cell, red, with the
cell it would land in outlined. Three faults: the red ghost and the red dominoes
are the same red, so at a glance the ghost reads as another domino; the cell
outline is thin enough to lose against the grid; and nothing says WHY it will
not fit.

**`p1-cascade-tall.png`** and the other portrait shots — the scene letterboxes
to a band in the middle with the tray wrapped below it. Three faults: the band
is 375 by 211 in a 667 tall window, which is a small stage; the top fifth is
empty paper doing nothing; and a player holding the phone upright has no hint
that turning it sideways doubles the board.


### P2 and P3, winning, sound, links, film and the cat (2026-09-06)

```
$ node tools/check.js
sim             pass  13s
lint            pass  0s
solve           pass  2s
replay          pass  3s
dominoes        pass  27s
mutants         pass  81s
edit            pass  4s
run             pass  5s
share           pass  6s
film            pass  7s
layout          pass  6s

ALL GATES PASSED
```

121 assertions. Seven more mutations watched to fail, each restored:

```
$ # level 2's far bank moved out of the seesaw's reach
1 LEVEL PROBLEM(S)

$ # the replay never starts
FAIL  and the last three seconds play behind it

$ # a spring pad that only gives back what it took
FAIL  a spring pad throws a marble back up higher than it fell from (rose to 204, dropped from 180)

$ # the cat's wake radius set to nothing
FAIL  a marble that comes within forty units wakes her

$ # the share link drops the rotation byte
FAIL  and every part is where it was: part 0 turned

$ # the film's blob read before onstop
FAIL  and a blob comes back from onstop, not from stop()

$ # the overlap test made impossible to trigger, and the handle row put under the finger
FAIL  landscape: dropping onto an occupied cell shows the red ghost
FAIL  landscape: and the handles sit above the part, not under the thumb (-40 px above)
```

**Three faults the gates found in the game rather than in themselves.**

- **The share format could not carry the board.** A link stores one byte of
  rotation as a 15 degree detent, and the levels hold 26, 24, 22, 20, 16, 10, 8
  and -10 degrees. The machine you sent was not the machine that arrived, and a
  domino run is chaotic enough to end differently. There is now ONE rotation
  grid for the whole game: 240 steps of 1.5 degrees, which fits in a byte and
  makes every 15 degree detent exact.
- **A spring pad cannot be built out of restitution.** The solver takes the
  MINIMUM restitution of the pair, so a pad of 1.4 under a marble of 0.35 is a
  0.35 bounce, the same as a plank. The pad pushes instead.
- **"The machine changed" was three lines repeated at eight call sites**, and two
  of them forgot to save the sandbox, so a table built through one path was kept
  and through another was lost.

### The P2 and P3 shots, opened and read

**`p2-win.png`** — three gold stars, "4 parts, par 4", the card on the left with
the board and its bell visible beside it, confetti falling. Three faults: at the
instant of the shot the confetti is all still in the top strip and reads as
debris rather than celebration; the replay behind the card had eased its camera
somewhere with nothing in it, so the right half is an empty shelf; and the card
covers the undo and redo buttons, which are greyed and useless at that moment
anyway but look broken.

**`p2-sandbox.png`** — a table with a marble, two ramps, a seesaw, a balloon on
its rope, four dominoes and the bell, and a seven tile tray. Three faults: the
balloon's cargo is a small purple square that reads as a dropped part rather
than as something hanging; the last domino and the bell have a gap that makes
the final link look accidental; and the tray runs off the right edge at 667 wide
with no sign that it scrolls.

**`p3-parts.png`** — the spring pad, the switch, the fan and its cone, and the
cat asleep. Three faults: the fan's cone is a large pale wedge that reads as a
torch beam rather than as moving air; the switch plate is a small gold sliver;
and the cat's paws sit on the bottom edge of her body rather than under it, so
she looks stuck to a wall.

**`docs/thumb.png`** — the portal tile: a marble, a cascade caught mid fall with
dust under it, and the bell. Three faults: the action is in the bottom third and
the top half is empty paper; the dominoes are small at tile size; and the gap
between the last domino and the bell is the same gap that bothers the sandbox
shot.

**`p1-cascade-wide.png`** — read at P1 and still the best picture of the game.
Three faults: the action is a thin strip along the bottom sixth of the board; the
marble is small and dark against cream; and the dust needs looking for.

---

### B7, 2026-09-15, Opus: T2.4, levels 14 to 20 (ids 13 to 19)

The row (HANDOFF-OPUS-SEP07-NIGHT T2.4): "seven levels authored against `sim.js --solve` with a tracer, each with
`teaches:` and a bonus star on a sampled point of the real path; at least two use the upper board and at least one
needs two parts to interact". The drawing pass on the same row is not in this change. Baseline first, under the
lock, on the tree as found (stamp `20260907c`): sim, lint, solve, replay, dominoes, mutants (90 s), edit, audio, run,
share, film, layout, ALL GATES PASSED, twelve of twelve. Stamp now `20260915a` (index.html five places, sw.js, the
portal row). DECISIONS, "T2.4, levels 13 to 19".
**The tracer, first proved on an existing level** (`tools/trace.cjs`, shipped; it builds the SIM from this page as
sim.js does): `--id=12` gave "goal rang at 4.43 s; stars 3; bonus 1 at 0.44; empty machine wins itself: false",
and `sim.js --solve` printed "The Cat on the Shelf 3 4 4.43s 3 1". Every level was then authored against it:
```
  Up to the Shelf             3    4     3.98s      3  1,1    teaches spring       without it: NEVER
  Dominoes Upstairs           8    8     4.22s      3  1,1    teaches domino       without it: NEVER
  Out From Under              2    3     8.19s      3  1,1    teaches balloon      without it: NEVER (and without the plank)
  Still Air                   3    4     4.13s      3  1,1    teaches switchPlate  without it: NEVER (the fan drifts the balloon 142 px)
  Across the Gap              2    3     1.63s      3  1,1    teaches cat          without it: NEVER
  A Breath to the Side        2    3     3.72s      3  1,1    teaches fan          without it: NEVER
  The Long Way Round          4    5     3.59s      3  1,1    teaches cat          without it: NEVER
```
Every bonus touched after the run begins (the first draft of Dominoes Upstairs had one "touched at 0.00", a domino
standing on it; moved). **Dropped, measured, written into the level block's header so nobody tries them again:** a
seesaw as a catapult (it swung from 350 to 371 degrees and the resting marble had already rolled off the low end
at 0.25 s); a fan deflecting a balloon from 200 px (x 200 to 196, four pixels, against a bell's reach of 32); a
bucket balanced on a post as a finale (its walls splayed from 692/738 to 674/749 in 0.4 s and it tipped off by
itself, "goal rang at 1.18 s" before the marble arrived at about 3 s).
**Proved in a scratch copy before the real file was touched:** the seven entries spliced into a copy gave `sim.js
--test` "PASSED 235 / FAILED 0", `--solve` the table above, `tools/lint.mjs` "no dash in anything a player reads (46
strings)", `test/mutants.mjs` MUTANTS OK (every mutant's anchor still unique). **On the real tree:** the same, and the
shipped tracer "goal rang at 3.98 s ... stars 3; bonus 1,1" on level 13 and "goal NEVER" with `--without=spring`.
**Watched red** (a scratch copy with level 13's spring moved from x 330 to 460, off the marble's fall line):
```
FAIL  "Up to the Shelf" is won by its own solution
FAIL  and every bonus in "Up to the Shelf" is touched by the solution (1,0)
FAIL  and three stars are reachable in "Up to the Shelf"   [expected 3, got 0]
PASSED 232 / FAILED 3   (total 235)
```
The laws a new level answers to already existed (`suiteLevels` walks every level: its id, its own solution winning,
par, not winning by itself, every bonus, three stars, the tray, the teaching); no gate counted thirteen, and `run` and
`layout` compare the cards with `levelCount()`. No new gate was needed and none was widened.
`node tools/check.js` under the lock on the tree with the seven levels in it: sim, lint, solve, replay, dominoes,
mutants (94 s), edit, audio, run, share, film, layout, ALL GATES PASSED, twelve of twelve.
**Shots opened** (`p4-level-13` to `p4-level-19` at 412x915 with the workbench up and each level's own solution laid,
30 to 37 KB; `tools/shots.mjs p4-`, a substring filter, and `git status` afterwards showed the eight new files and no
other shot touched): every level reads as its own machine at a glance, the job card naming it and the tray holding
what it is missing. Up to the Shelf: plank, pad, the shelf and bell high on the right, two stars on the arc.
Dominoes Upstairs: the four dominoes on the left shelf, one past the gap by the bell. Out From Under: the balloon
under the shelf with the plank slanted beneath it. Still Air: the fan's cone beside the balloon, the plate and
marble on the right shelf. Across the Gap: the cat asleep, her z drawn, the marble just to her right. A Breath to
the Side: the fan's cone and the balloon, the bell up and across. The Long Way Round: the launch at the left, the
cat on her short shelf, the far shelf and bell. **Five faults named and left:** the spring pad reads as a thin green
strip, a scuff (the thin list's item, not this row's); the apex bonus star in Up to the Shelf and Dominoes Upstairs
sits against the top edge of the board where a player may not look; Dominoes Upstairs' gap is 18 px and hard to see
until the marble drops through it; the switch plate in Still Air is a small yellow bar with nothing saying press;
The Long Way Round's short shelf under the cat is barely wider than she is. **And one fault of the shot itself:**
the first `p4-select-tall` was an empty screen, PICK ONE and BACK and nothing else, because the shot called
`showScreen('Select')` and the list is built by `renderLevelList()` on the way in through PLAY (`run.mjs` taps in
that way and counts the cards against `levelCount()`, so the game was never wrong). The shot now enters through PLAY.
Reshot (`p4-select-tall`, 50 KB) and opened: PICK ONE, The Bell on the Shelf open, every later card greyed on a fresh
save, and the list running past the fold with Up to the Shelf cut at the bottom as the fourteenth card of twenty.
Three faults named and left: on a fresh save the seven new levels are reached only by winning all thirteen before
them; nothing but a card sliced by the screen's edge says six more wait below; PICK ONE is small and nothing says how
many there are.

## 14. THE OVERNIGHT PROTOCOL

As `plans/fathom/HANDOFF-FATHOM.md` section 14, with `P0, P1, P2, P3` of this file and the browser gates `edit, run,
share, film, layout`.

---

## 15. THE MORNING REPORT

### Doohickey, built 2026-09-06

**Where it is.** P0, P1, P2 and P3 are done, committed and pushed on
`add-sproing-jumper`. `node satellites/doohickey/tools/check.js` prints ALL
GATES PASSED across eleven gates: `sim` (121 assertions), `lint`, `solve`,
`replay`, `dominoes`, `mutants`, `edit`, `run`, `share`, `film`, `layout`.
Seventeen mutations are in the ledger at section 13 with their real output, and
`test/mutants.mjs` makes seven of them re-runnable on demand.

**What it is.** Drag ramps, dominoes, a seesaw, a fan, a balloon, a bucket, a
spring pad, a switch and a cat onto a sheet of graph paper, press GO, and watch
a marble set the whole silly thing off into a bell. Six levels with authored
solutions, three stars each, a sandbox with three tables, a share link that is
seven bytes a part, and a film you can record off the canvas with the game's own
sound in it. Determinism is enforced twice: as a hundred replays landing on one
hash, and as a grep over the shipped file for every unspecified `Math` call.

**What I would look at first.** `docs/shots/p1-cascade-wide.png`, then
`docs/thumb.png`. The plan says the cascade has to be reliable and delightful;
reliable is 100 of 100 trials at three spacings, and those two pictures are my
case for delightful. Then `docs/shots/p1-editor-wide.png` for the editor, which
is the thing the genre usually gets wrong.

**What the gates found that no amount of looking would have.** The world takes
gravity as a number and silently produced NaN when handed a vector. The solver
takes the minimum restitution of a pair, which killed both the bouncy mutant and
the spring pad. The rope's inequality was written twice so neither half could be
tested. And the share format could not carry the angles the board holds.

**What the looking found that no gate would have.** A button in the bottom right
covers the bell in four levels out of six. A tray that scrolls along the bottom
scrolls into the fleet music chip's corner. Level 1's cascade ran BACKWARDS,
away from the bell, and the gate was perfectly happy because the marble rang the
bell on its own. And five of the first six levels had the marble missing the
first plank entirely, which reads as "the physics is broken" and is only
arithmetic.

**What is thin.** Three things.

1. **The levels use the bottom sixth of the board.** Every one of them is a ramp
   into something on the floor, because that is what I could verify quickly
   against the simulator. The board is 768 by 432 and the top half is empty in
   five levels out of six. This is the thing I would spend the next hour on.
2. **The portrait layout is a small stage.** The scene letterboxes to 375 by 211
   in a 667 tall window, with the tray wrapped below it. It works, it passes the
   layout gate at 320, 375 and 412, and it is a worse game than landscape. There
   is no hint to the player that turning the phone doubles the board.
3. **The cat is P3 and it shows.** She wakes, bats and walks off, and she is a
   purple box with a face. The design calls her the shareable moment; she is not
   one yet.

**What I did not do.** The daily Doohickey (the plan puts it at v1.1), the rope
and pulley part (the plan parks it), and the art pack sheets: the parts are drawn
by code and `ART_ASSETS.md` says what painted art would replace and the rules it
has to keep.

**For Fable, to check independently.** Four things.

- The eleven gates, run cold: `cd satellites/doohickey && node tools/check.js`.
- `node test/mutants.mjs`, which re-breaks seven things on purpose and asserts
  the sim gate dies each time. Two of those mutants survived their first run and
  each survival was a real hole in the assertions.
- The shots, opened rather than listed. Nineteen of them, all under 200 KB, all
  at the player's own pixels, in both orientations.
- `node sim.js --replay=100`. If that ever prints two hashes, every share link in
  the game is a lie.

**Next action if the night continues:** row 6 of the spine, Airworthy, starting
at its P0 step 1.


The template in `plans/fathom/HANDOFF-FATHOM.md` section 15, with this file's phases. Add one line: **the domino table**,
pasted.

### Three levels that use the height, and the gates that stopped counting to ten (2026-09-06 afternoon)

The three parts that shipped in P3 had no level. The spring pad, the switch
plate and the cat were reachable only in the sandbox, so the campaign never
taught them, and the ten levels all ran along the floor. These three are the
answer to both at once: each teaches one of those parts and each hangs its
machine off the top of the board.

```
$ node sim.js --solve
  level                    parts  par   goal at   stars  bonus
  The Bell on the Shelf       4    4     2.85s      3  1
  A Row of Dominoes          10   10     2.99s      3  1
  The Gap in the Floor        4    4     3.57s      3  1
  The Fan and the Balloon     1    3     4.04s      3  1
  The Bucket on the Post      6    6     3.74s      3  1
  All Together               12   12     4.15s      3  1,1
  Four Flights                5    5     3.18s      3  1,1
  Skyward                     1    3     3.93s      3  1
  The Zigzag                  5    5     6.25s      3  1,1
  The Slope                   9   10     2.31s      3  1
  The Spring in the Well      4    4     2.94s      3  1,1
  The Crosswind               3    4     3.92s      3  1,1
  The Cat on the Shelf        3    4     4.43s      3  1

DOOHICKEY SOLVE OK

$ node tools/check.js
sim             pass  17s      (179 assertions, was 121)
lint            pass  0s
solve           pass  3s
replay          pass  4s
dominoes        pass  39s
mutants         pass  111s
edit            pass  5s
run             pass  5s
share           pass  6s
film            pass  7s
layout          pass  8s

ALL GATES PASSED
```

**THE EMPTY TRAY CHECK CANNOT SEE A DECORATIVE PART.** `--solve` asks whether a
level wins with nothing placed. It cannot ask whether the level wins with
everything placed EXCEPT the one part the level exists for, because every other
part is still on the board and the marble still runs. So a level can teach the
spring pad while the spring pad does nothing. Levels now carry `teaches:` and
the suite takes that part back out of the solution and asserts the win stops.
Watched to fail by moving The Crosswind's bell into the balloon's drift, where
the balloon reaches it with the fan running and the switch is scenery:

```
FAIL  and "The Crosswind" stops winning when its switchPlate is taken out
PASSED 178 / FAILED 1   (total 179)
```

**THREE GATES WERE PINNING THE GAME RATHER THAN GUARDING IT**, and they were
widened BEFORE the levels went in, not after they went red. `T.eq('there are ten
levels', LEVELS.length, 10)` is a literal; the law is a floor plus an index, so
it is now `LEVELS.length >= 10` and `LEVELS[i].id === i` for every i (watched to
fail by setting The Crosswind's id to 99). `test/run.mjs` and `test/layout.mjs`
compared the card count to 10; they now read the count off the page through a
new `DOOHICKEY_TEST.levelCount()` and assert a card for every level. And the
save's `stars` array was ten zeroes typed out, so an eleventh level read
`undefined` stars and the twelfth would never have unlocked: it is built from
`LEVELS.length` and a save written before a level was added is padded on load.

Two more mutations watched to fail, each restored:

```
$ # the cat that never swings
FAIL  "The Cat on the Shelf" is won by its own solution
FAIL  and she bats it away hard (6 units a second)

$ # a spring pad that only gives back what it took
FAIL  "The Spring in the Well" is won by its own solution
FAIL  a spring pad throws a marble back up higher than it fell from (rose to 338, dropped from 180)
```

**Every one of the three was traced, not placed by eye.** The tracer loads the
SIM out of a scratch copy and prints every dynamic body's position and velocity
every fifteen hundredths of a second. The Cat on the Shelf, read off its trace:
the marble rolls down a plank onto the shelf, runs right and reaches the cat at
1.5 s, she wakes and bats it BACK to the left at 251 units a second, it runs off
the left end of the shelf at 3.0 s, falls, and rolls into the bell in the corner
at 4.43 s while she walks off the right side. The bonus stars in all three sit
on sampled points of the real path rather than on a guess about it.

The Crosswind's first draft was wrong in a way only the trace showed: the marble
missed the plate entirely and finished in the right corner, and the balloon rose
on its own to the ceiling and stalled there under a bell it could not reach. The
plate is now directly under a straight drop and the bell is directly above the
balloon's release, so the level is exactly the sentence it wants to be: the wind
pushes the balloon off the line to the bell, and a marble landing on the plate
cuts the wind.

### The three shots, opened and read (412x915, the Director's pixels)

**`l10-spring-tall-edit.png`** — the four part machine on the board, two ramps
into a spring pad on the floor and the bell high on the right. Three faults: the
board is a 412 by 230 band with MORE empty cream above and below it than there
is board, which is the morning report's second thin item and is the loudest
thing in the frame; the spring pad is a green dashed sliver about twenty screen
pixels wide that reads as a scuff on the paper, so the part the level exists to
teach is the least visible thing in it; and both bonus stars are cream on cream
and have to be hunted for.

**`l11-crosswind-tall-edit.png`** — the fan and its cone on the left, the balloon
on its string, the bell above it, the marble over the plate on the right. Three
faults: the fan's cone is a pale wedge that stops short of the balloon and does
not read as wind, and the balloon sits below its centreline, so the premise of
the level is invisible in the still; the switch plate is a small gold bar in the
bottom right that is the same colour and about the same size as the bell, so the
two things that matter most read as the same object; and nothing connects the
marble to the plate two hundred units below it.

**`l12-cat-tall-edit.png`** — the plank, the shelf, the cat, the bell in the
bottom left. Three faults: the cat reads as a purple crate with ears and does
not read as ASLEEP, which is the whole reason she is a puzzle; she overhangs the
right end of her shelf and looks about to fall off it; and the bell is jammed
into the corner where the floor meets the wall at the same size as a tray icon,
so the goal is the least readable thing on the board.

**A fault the shots found that the share gate could not.** The first pass shot
each level by loading its share link COLD, and every one of them came up on the
TITLE screen with no machine. Setting `location.hash` on an already open page
works, and that is the only path `test/share.mjs` ever takes, so the gate is
green and the link a stranger taps is not. This is the next action.
