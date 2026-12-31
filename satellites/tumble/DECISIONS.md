# TUMBLE: decisions log

Every call made where `DESIGN.md` or `docs/OPUS_PROMPT.md` was silent, ambiguous, or impossible as written.
Newest calls are appended at the bottom of each section. "Why" is always given.

## Pinned versions

| Library | Version | URL |
|---|---|---|
| three.js | 0.186.0 | `https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.module.js` (+ `examples/jsm/` addons) |
| Rapier (compat, inlined WASM) | 0.20.0 | `https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.20.0/dist/rapier.mjs` |
| Fonts | Fraunces 500/700, Nunito 500/700/800 | Google Fonts, `display=swap` |

Both were the latest on npm on 2026-09-17. The Node tests use the same Rapier version from `node_modules`
(`npm install` in this folder; `node_modules/` is gitignored).

## Where the game lives

- **Folder, not a new repo.** The brief assumes "this repo" holds `DESIGN.md`. No such repo existed, so the game
  lives at `satellites/tumble/` inside `lucid-winds` (the studio's home for every web game), with the
  `DESIGN.md §13.5` layout reproduced inside that folder. Creating a new GitHub repo overnight without the Director
  was judged too outward-facing.
- **Deployed on Sep 17 14:05 UTC at Stephen's request**, behind the workbench gate. Before that it was committed to
  the working branch only.
- **(Overnight, before that request:) Committed to the working branch, NOT deployed.** Hostinger deploys `main`. The brief says a reviewer checks the
  work in the morning, and Jumping Jimothy releases on Steam on Sep 18, so nothing was pushed to `main`. If the branch
  is deployed for another reason, `index.html` loads the studio's workbench gate (`/dev-gate.js`) only on
  `lucidwinds.com`, so a stranger never lands on an unfinished build.

## Deviations from the brief

- **`file://` cannot work.** The brief asks for ES modules through an import map AND for everything to run from
  `file://`. Chromium and Firefox refuse to load module scripts from a `file://` page (the page's origin is opaque,
  so sibling module fetches fail CORS). Without a build step the two rules cannot both hold. ES modules won (the brief
  is explicit about them and every Node test imports the same files). Opening `index.html` from disk shows a short
  notice with the one line to serve the folder. Service workers also require http(s).
- **Brand name.** DESIGN says "Lucid Winds / Sky Walk Studio". The studio's registered name is **Sky Wolf Studio**
  (singular); that is used in any player-facing credit.
- **No dashes in player copy.** Studio rule: commas and semicolons only in anything a player reads. Hero names in
  DESIGN §8 that carry hyphens are written without them ("Two Stripe Tube", "Inside Out Permanently").

## Physics (step 1)

- **Aggressive sleeping is a freeze, not `rb.sleep()`.** Measured: Rapier 0.20's `sleep()` called by hand marks the
  body asleep but keeps integrating gravity; a slept sock sank through the 10 cm table top while `isSleeping()`
  reported true. A body that has been at rest for 0.5 s (DESIGN 13.1) becomes a **fixed** body instead, which costs
  nothing to simulate and is still solid. It thaws when a moving body (> 0.2 m/s) or a held sock touches it
  (`world.contactPairsWith`; sock colliders enable DEFAULT | KINEMATIC_FIXED so kinematic-vs-fixed pairs are reported).
- **Rest is drift, not speed.** A sock wedged in the pile spun in place at 5 rad/s for seconds without moving. "At
  rest" = moved less than 4 mm and turned less than 3 degrees since the rest clock started.
- **The dump is a heightfield drop.** Falling clouds and strict layers both failed the "200 socks settle in under
  2 s" bar (a 200 sock avalanche ran 3 to 5 s; strict layers stacked 27 deep). Each sock is placed flat at the lowest
  of 28 candidate spots on a 2 cm heightfield, dropped a few millimetres, and the whole pile freezes together once
  every sock has been still for 0.25 s. Measured in Node: 43 socks 0.8 to 1.2 s, 100 socks 1.2 to 1.3 s, 200 socks
  1.4 to 1.5 s of simulated time. The tumble out of the dryer is drawn by the renderer as an arc onto each sock's
  landing spot, bottom of the pile first, then the recorded settle plays back (DESIGN 13.2 "pre-simulated
  offscreen").
- **"Compound capsule" is a raft.** A flat sock is about 7.5 cm wide and 2.7 cm thick; one capsule per segment is
  either too thin or too thick. Each segment is two parallel capsules (radius = half the thickness). Ankle and baby
  are one segment, crew, knee, dress, novelty and slipper are two segments in an L, and the toe sock is one segment
  plus a flattened box (DESIGN 13.2). Colliders never use the visual mesh.
- **Dump damping.** While the dryer pre-simulates, socks carry extra damping (2.6 linear, 6 angular); play values
  (0.9, 2.4) return when the pile is handed to the player.
- **Invisible glass** walls 1.4 m tall and a ceiling keep every flick on the table (DESIGN 3.3 "misses stay on
  table"). Anything that still escapes is returned to the middle of the table.

## Rendering (step 1)

- One `InstancedMesh` per silhouette for table socks, plus one small non-shadow-casting `InstancedMesh` per
  silhouette for held socks (a sock held toward the camera would otherwise throw a giant shadow over the table).
  Balls have the same pair of pools. Draw calls for socks stay at 8 on the table.
- **Held sock size.** A held sock is placed on the finger's ray at `tableDistance / 1.55` from the camera, so it reads
  1.55 times larger than on the table (Warm hands: 1.95). It stands like a sock on a clothesline (cuff up, foot to
  the right, face to the camera) and floats 96 px above the thumb so the thumb never covers it.
- **Camera fitting is searched.** The table's front corners must fit the width, the basket and dryer door must fit
  the height, and the top band stays clear for the HUD. `Renderer._fitTable` searches distance and target for the
  current aspect instead of hard-coding a pose.
- Tone mapping is three's Neutral (Khronos PBR Neutral) so sock colours stay close to the palette the contrast floor
  was computed on.

## sockgen and the atlas (step 2)

- **Seeds are SHA-256 hex** (the Lucid Winds plant engine's currency). `decode()` reads the DESIGN 7 fields
  MSB first from the first 37 bits; the pair id is hex 40..56. A decoy is the same hex plus a mutation suffix
  (`<hex>~palette.137`), so every decoy has a permanent, shareable seed. Hero socks are `hero:<id>`.
- **Painting is pure JS with signed distance fields and analytic anti-aliasing**, not canvas 2D, so the same seed
  paints the same bytes in Node and in the browser (DESIGN 15.4; `tests/golden.json` pins the 64-seed atlas).
  About 25 ms a tile once warm; tiles are painted in up to three module workers and cached by seed and colour mode.
- **Patterns are laid out in centimetres**, with repeat counts that divide the circumference exactly, so U wraps
  without a seam and circles stay round on the mesh even though the tile is square.
- **`patternFamily` is 4 bits for 10 families**: `value % 10`, so solid to chevron are slightly more common
  than fair isle to plaid (2/16 vs 1/16). The Load generator does not rely on the distribution.
- **Palette = scheme (2 bits) + hue (6 bits, 5.625 degrees a step).** A hue shift decoy moves only the hue bits.
- **The contrast floor is CIEDE2000 >= 7 between body colours, checked for all four viewers at once**
  (standard, deuteranopia, protanopia, tritanopia, the last three through the Machado 2009 simulation). A decoy
  that fails in any mode takes a bigger hue step. So a Load is identical whichever colour mode is on, and
  distinct in every one (important for the Daily). In a colour vision mode the hue circle is replaced by a loop
  that viewer can see (lightness with blue to yellow, or lightness with red to teal). Deuteranopia and
  protanopia share one remapped table; each is still checked in its own simulation.
- **Kid size** is the 1-bit `size` field; the Load generator keeps about 12% of socks kid sized (rendered at 0.82).
  "Nothing gets smaller to make a level harder" is respected: size never changes with tier and is never a decoy field.
- **`condition`** = plain, lint, hole, pilled. It is part of a design's identity (both socks of a pair share it).
  **Inside out is a per-sock state**, not a spec field: matching ignores it, the shader mutes it, a double tap flips
  it, and an unflipped inside out sock only costs the Spotless rating.
- **Hero socks are recipes, not PNGs.** No art exists yet and 40 PNGs would break the 2 MB budget. Each hero in
  `data/hero-socks.json` is a recipe (colours, base pattern, layers of shapes and stroke-font text) painted by the same
  engine. `"tile": "proc"` marks a recipe; a real PNG path can replace it later.
- **Flat sock pictures** (`engine/flat.js`) wrap a tile onto the silhouette the way a held sock shows it. The Drawer,
  results cards, share card, the hero preview sheet, the clothesline and the app icons all use it.

## Load generator (steps 3 and 4)

- **Decoy ratio = share of the Load's pairs that are decoy pairs.** A decoy is a whole pair (two socks) whose spec
  is one field away from a pair already in the Load. Decoys may imitate other decoys, which is the only way tier 9
  reaches 90% (with 90% decoys only two original pairs exist).
- **No two designs in a Load may look alike.** `visualSignature()` lists only the fields a viewer can see for that
  family (a solid sock's stripe rhythm is invisible). Signatures are unique per Load, and designs that differ only
  in colour must clear the floor. Decoy fields are only used where they are visible (rhythm only on rhythm
  families, mirrored motif only on asymmetric shapes).
- **Tier ladder** (Loads completed in that mode): 0, 2, 4, 7, 10, 14, 19, 25, 32, 40 for tiers 0 to 9, capped at
  Eyes pegs + 2. Six pegs are marked Eyes (Warm hands, Second look, Good toss, Sorting by feel, Odd eye, Knows the
  drawer), so tier 9 waits for a post launch Eyes peg; tier 8 is the current ceiling.
- **Hue steps by tier** (retuned 2026-09-17 after Stephen's Load with "4 pairs of white and green socks"): 12 steps
  (67.5 degrees) at tiers 1 to 3, 8 (45) at 4 to 6, then 5, 4, 3 (28, 22.5, 16.9 degrees; the floor may widen it). A
  colour decoy at low tiers is a clearly different colour, green against yellow or blue, not a neighbour; the hard
  tiers close in. DESIGN 5's "at least 30 degrees" for tiers 1 to 3 is met either way.
- **Base designs spread across families and the hue wheel** (2026-09-17, same note). The base pairs of a Load (and its
  odd socks, and any fill) are drawn so that no two share a pattern within 67 degrees of hue (motif scatter with
  different shapes counts as different patterns), one colour scheme keeps at most three designs inside any 67 degree
  slice, and no family takes more than a fifth of the base pairs. The rule relaxes in two steps when a Load cannot
  spread further (first the family and slice caps, last the same sock rule), so every size at every tier still fills.
  Before this the base pairs were plain random draws, and a Regular Load at tier 0 to 3 held two, three or four
  near identical colour and pattern pairs on top of its decoys. `tests/variety.test.mjs` holds the rule (it read 1 of 18
  on the old generator).
- **Pattern first at tiers 1 to 3** (colour only decoys): those tiers use stripe rhythm decoys instead, the only
  pattern field that keeps "exactly one field mutated".
- **Heroes**: owning a pack puts about one pair in ten from that pack into a Load. Odd rarity heroes only arrive as
  odd socks. Reunion and portal heroes never spawn in a Load.
- **Daily Load**: seed = SHA-256 of "tumble-daily|YYYY-MM-DD" (local date), Regular size, tier 3 to 6 from the hash,
  no Odd Bin reunions and no hero packs, so it is the same for everyone.

## Handling (step 3)

- **Tap to pick up is always on.** DESIGN lists tap sock then tap basket as an accessibility alternative. A tap
  with no movement had no other meaning, so a tap puts a sock (or ball) in the hand, shown large at the bottom of
  the screen; a tap on another sock brings it over to match. Hold and tap with a second finger works exactly as
  DESIGN describes. Drag and flick are unchanged. This makes one thumb play possible without two fingers.
- **Tap the basket** lobs the ball in on a computed arc (it always goes in). It counts as a made shot, never as a
  long shot. Flicks get a gentle aim assist: within 9 degrees of the basket, 60% of the gap is closed.
- **Tap the Odd Bin** sends the sock in hand there. A sock that still has a twin in the Load is refused and pops
  back out (Laundry Day: no cost; Rush: breaks the streak). A sock flicked into the Bin by hand counts the same way.
  A lone sock that lands in the basket pops out.
- **Reunion**: a sock in the Load whose mate waits in the Odd Bin (the 30% case) can simply be binned; it meets its
  mate there and the Results screen plays the meeting.
- **Double tap flips**; a single tap on the sock already in the hand flips it too.
- **A release off a quick flick** starts from where the finger lifted the sock (the finger plane), even if the body
  had not caught up yet, so a 100 ms flick on a slow frame still flies.
- **Two finger swipe shakes the pile.** A round arrows button does the same for mice and for one handed play.
- **Hold and tap with a still thumb.** A thumb resting on a sock has not moved past the 9 px slop, so the sock is lifted
  the moment a second finger lands (not on movement), and such a press always ends as a release, never as a tap.
- **The pocket sits at 85% of the screen height and a table sock beside the held one wins the tap** (Stephen's phone
  note, 2026-09-17, 20260917i: "when i pick up a sock, sometimes its in the way of its match and i cant click on it").
  The held sock used to sit at 80% and any tap within 96 px of its middle flipped it; now only a tap within 44 px of the
  middle, or one that lands on no table sock, means the held sock. Everything else in that circle picks what the finger
  is on.
- **A dragged ball is drawn under the thumb; a dragged sock keeps its 96 px lift** (his note: "the ball is actually above
  where im touching, it should be in the middle"). A ball has no pattern to read, so the thumb may cover it; the throw
  starts where the finger is.
- **Binning is one motion** (his note: "should be a little more fluid"). The Bin's answer never depended on the flight,
  so it is asked when the sock leaves the hand: an odd sock folds itself into the Bin in one 0.45 s arc; a sock that still
  has a twin flies up, says so and pops back out, as before.
- **A still second finger is the hold and tap however long it pressed** (his note: "i should be able to hold the sock with
  one thumb and click its match with the other"). The second finger's tap had the same 320 ms limit as the thumb's; a
  firm press with the other hand is often longer. A second finger that swiped with the thumb is still a shake.
- **A still press of any length is a tap** (Fable review, 2026-09-17, shipped 20260917h). Until then a press that never
  moved and never lifted anything counted as a tap only under 320 ms; a 321 ms press on a sock did nothing at all
  (proven in `tests/input.test.mjs`). A thumb that rests on a sock for half a second still means "this one". A slow press
  never opens a double tap, and hold and tap is unchanged (a press that lifted a sock still ends as a release).
- **A tap on a table sock while holding one waits 0.34 s** before fetching it, in case it is the first half of a double
  tap (which flips that table sock instead, with no mismatch). A double tap on a sock with an empty hand picks it up and
  flips it in the hand.
- **Letting go while a pair rolls into a ball** sends the ball to the pocket instead of dropping a half rolled sock.
- **The Sweep takes taps**: a tap near a stray pops it in before the automatic sweep (DESIGN 3.3); nothing else is live
  after the clock.
- **Removing a body during a Load disables it** (body and colliders) and the world is freed at the next Load. Measured:
  Rapier 0.20 `removeRigidBody` right after a fixed/dynamic switch, while another collider is disabled, panics inside
  the next step in 9 of 60 seeds. The game loop also catches a step panic, puts the Load away and says so.

## Rules, economy and save (step 4)

- **Tidy rating**: Spotless = no missed shots and every inside out sock flipped; Tidy = one of the two;
  Lived in = neither. Misses never cost Lint.
- **Clean Load** = no stray balls left when the Sweep starts (both modes). Quarters: Clean Load 1, Spotless Tidy 1
  (Laundry Day only).
- **Lint** = 2.2 per pair + 1 per made shot + a tidy bonus (Spotless 30%, Tidy 12% of the pair Lint) in Laundry Day,
  or + rush points / 180 in Rush. `tests/economy.test.mjs` holds the calibration against a written down "relaxed
  player": Laundry Day pays 66.6 Lint and 0.90 Quarters a Regular Load (DESIGN: about 200 Lint and 3 Quarters for
  three Loads). **DESIGN gives no Rush Quarter figure**; a Clean Load in Rush is a skill bonus, so the relaxed Rush
  player earns about 0.01 Quarters a Load. The test only requires Rush to pay the same Lint and no more Quarters.
- **Rush Timed**: 6 s a pair minus 0.3 s a tier, floor 3 s, applied to every Load size, plus 3 s per odd sock.
  **Streak**: +1 multiplier per 3 consecutive correct pairs, up to x5; a mismatch, a wrong bin or any missed shot
  resets it. **Power dots**: 1 per 5 consecutive pairs, 8 at most. Costs: Static Cling 2, Dryer Sheet 2, Spin Cycle 3,
  Sock Puppet 4. **Long shot**: launched from 0.75 m or more from the basket (three basket widths), +25% points. DESIGN says
  "beyond one basket length", but the nearest spot on the table is already 0.3 m (more than one basket) away, so read
  literally every flick would be a long shot.
- **The Static peg** is the first x5 streak (12 pairs in a row), as DESIGN 9.4 says; the content pass had written 15.
- **Save**: IndexedDB with a localStorage mirror and fallback. Version 2 adds equipment, extra counters, the Daily
  history and one-time notes to the DESIGN 13.6 shape (version 1); `migrate()` upgrades a v1 save.
- **Odd socks go into the Drawer** as "missing a mate" entries; the Drawer filter shows them.
- **Daily Loads never feed the Odd Bin** (their odd socks are the same for everyone, and replaying the Laundry Daily
  would otherwise farm Reunions). The Daily is always generated pattern first, so the accessibility toggle cannot make
  two players' Dailies differ.
- **An odd sock whose twin already waits in the Bin is a Reunion however it arrived** (the 30% roll, an odd hero from a
  pack, or the portal stranger). Portal Loads keep the stranger in slot 0 and roll the Reunion into another slot, so the
  30% rate holds.
- **Power dots count their own run** (one per 5 correct pairs since the last dot), so a basket settle (which costs a
  streak point) can never pay a dot twice. A basket tip takes back the points of the balls it spills.
- **Night play** for the Rainy day peg is 8 pm to 5 am local.
- **Start over keeps settings** (colour vision, pattern first, sound): they describe the player, not the progress. It
  ends a Load in progress without results and lands in the room.
- **An imported save is untrusted**: drawer, Odd Bin, peg, unlock, lore and Daily entries are filtered to well formed
  ids and numbers before anything reaches the page.
- **The wall calendar circles every Daily** finished this month, Laundry and Rush (`dailyDays`), laid out as a real
  month grid. Dates shown to players are written out ("September 17, 2026"); the ISO date is only a key.
- **Room spots have capacities**: one rug, window, clock, garland, calendar and cat; four frames and plants; three
  posters, lamps and shelves; five mugs. Placing past the capacity takes the oldest item of that kind down.
- **Reunion gifts appear on their own** once earned: the Odd Eye Lamp on the dresser, the lint frame from page 12 on
  the wall, and the three portal gifts (glowing lint on the dresser, a postcard by the door, a tiny mat on the floor).
- **How to play can be closed** without starting (the first Load still waits for it).
- **Basket Balance settles with a one finger tap** on the basket (DESIGN says a two finger tap): one thumb play, and a
  tap on the basket with an empty hand had no other meaning. With a ball in hand the tap still lobs it.
- **The Daily Rush board is this device's five best Dailies** (DESIGN 9.7 "client side leaderboard"), shown on the
  Daily Rush result with today marked. There is no shared leaderboard (no server, no analytics).
- **The Drawer's "spin in 3D"** is a card that turns between the sock's two faces (CSS 3D), not a second WebGL
  context. **Rarity glow** marks uncommon and rare hero socks.
- **The Sweep banner** (DESIGN 10.4) shows shots made and missed and either the Clean Load bonus or the strays left.
- **Flick tuning (revised in the review pass)**: a flicked ball takes its direction from the finger's path on the table
  plane and its strength from the finger's speed on screen: launch m/s = (px/s / screen height px) x 2.3, so 1200 px/s
  on an 844 px tall phone is 3.3 m/s. Slower than 0.55 m/s sets the ball down. The first version used the speed on the
  table plane x 1.35, tuned on gate flicks whose timing the headless harness had stretched; with real timing a brisk
  1485 px/s flick flew two metres past the basket, and the same flick measured 3.3 or 5.1 m/s depending on where on
  the screen it started (the plane is foreshortened toward the back of the table). A flick aimed within 9 degrees
  of the basket gets 60% of its aim error and, if its strength is between 0.55x and 1.8x of the ideal speed for that
  distance (`idealSpeed()` in physics.js, damping included), 70% of its strength error removed. Measured in the
  physics world: the ideal speed lands from six spots on the table; 25% too hard misses unassisted and goes in after
  the nudge. On an 844 px tall phone that should land flicks of roughly 1000 to 1500 px/s. **Still needs a
  thumb on a real phone**: `?debug=1` prints the last flick (px/s, raw, ideal, launch) and `?shotgain=`,
  `?rangeassist=`, `?assist=` override the numbers without a code change.

## The motif bank is 32 shapes (2026-09-17, Stephen: "a really nice wide assortment of patterns and characters")

- **Bit layout of the 8 bit motif field:** shape = bits 0 to 3 plus bit 7 as the fifth bit (so every seed with bit 7
  clear keeps the shape it had), mirror = bit 4 (unchanged; a mirror decoy still flips bit 4), density = bits 5 and
  6 (four levels; before, bits 5 to 7 gave eight and bit 7 also swapped the two accent colours). Helpers `motifIndex`,
  `motifMirror`, `motifDensity` in `engine/sockgen.js` are the only readers.
- **The 16 new shapes** (indices 16 to 31): ghost, duck, bear, skull, sun, snowflake, anchor, paw, pizza, rocket, planet,
  dinosaur, crown, apple, umbrella, sailboat. Asymmetric (mirror decoys): duck, planet, dinosaur, apple, umbrella,
  sailboat. Display words follow the shape name ("Paw Print", "Pizza Slice"). Dropped after looking: bee (needs a second
  colour for its stripes), donut (a plain ring), frog face (a blob at 28 px), pineapple, pretzel, teapot.
- **Looked at** on three sheets (`tools/motif-sheet.mjs large|small|socks`): 160 px, 28 px (the size a sock paints
  them) and 32 real 256 px tiles. Three shapes were redrawn after the first look (the ellipse distance stretched their
  outlines: planet ring, apple leaf, dinosaur head; a closer ellipse distance `sdEllipseX` is used by the new shapes
  only, so the first sixteen and every hero recipe keep their bytes). The rocket's fins were widened to survive 28 px.
- **A seed with bit 7 set now paints a different shape** (one of the new sixteen) instead of the old shape with its
  accent colours swapped. Drawer entries from the first day of testing may change look; heroes do not (their recipes
  name their shapes). `tests/golden.json` was regenerated (`node tests/atlas.test.mjs --update`).

## Hints read at a new player's pace (the tester's first note, 2026-09-17, 20260917n)

- The tester (a new player): "the instructions move too fast and she didnt get to read them as they popped up, she wants a
  click to continue on those." Hints were timed (2.6 s default, 4.2 s for the first one) and could not be held or
  dismissed.
- **Teaching hints are sticky**: the first tap hint, the first missed shot hint and the first lint fog hint stay until
  their Got it button (48 px) or the hint itself is tapped. Nothing else waits on them; the pile is live underneath.
- **Every timed hint lasts at least 1.8 s plus 55 ms a character** (a 45 character line reads for 4.3 s, a 90
  character line for 6.7 s) and dismisses on a tap. The Sweep hint keeps its exact 2.8 s because the Sweep itself ends
  in 3 s. A sheet opening, or leaving to the room, clears any hint.
- Gate: `dev/gate-hints.mjs` (red on the old code: no button, gone before a slow reader finished, not tappable).

## The web manifest is `manifest.webmanifest` (Fable, 2026-09-17)

- DESIGN 13.5 and the brief say `manifest.json`; the studio's Play readiness gate (`scripts/twa_ready.mjs`, the road
  Flock the World took to Google Play) and every other listed game use `manifest.webmanifest`, and the host already
  serves that type. Renamed for the Play listing; `index.html`, the worker's precache and the TWA manifest follow.

## Real music behind the radio (Fable, 2026-09-17, for Stephen's beats)

- **A radio station plays a real file when its unlock item carries one.** `data/unlocks.json`, a `radio` item's
  `look` gains `"url": "/music/v1/tumble/<file>.mp3"` (audio never lives in this repo; the private `lucid-winds-music`
  repo deploys into `/music`). `src/audio.js` then runs a `Track` (an `<audio>` element routed through the music bus,
  looped) instead of the generated `Station`; the music switch, the Results duck and the Rainy day bed behave the same.
  A station without a file, or whose file cannot load or play, plays the generated loop. The station picked before the
  first touch (the room at boot) now starts once the audio context exists; before, it stayed silent until changed.
  Gate: `dev/gate-radio.mjs` with a generated silent WAV.

## The Meshy drop-in path (Fable, 2026-09-17)

- **The GLB loader is gated with real files before any Meshy file exists.** `tools/make-test-glb.mjs` writes glTF 2.0
  binaries (positions, normals, UVs, indices, nothing else, as a Blender export would) and mask PNGs from the
  placeholders into `dev/glbtest/`, and `dev/gate-glb.mjs` loads them through `src/geo.js` with `?base=dev/glbtest/`
  (production keeps its own manifest). Watched red with a manifest naming files that are not there. Two things to do
  when real GLBs ship: list `three/addons/loaders/GLTFLoader.js` in `sw.js` CDN_PRECACHE and the `.glb` and mask files in
  PRECACHE (offline second launch), and bump the version. A GLB carries no `shade` attribute, so a GLB sock has no
  wrinkle shading; its shape comes from its normals, which is the point of the Meshy pass.

## Rendering and offline (review pass)

- **Atlas memory is bounded**: about 96 painted tiles (25 MB) are kept, tiles on screen never leave, a new Load drops
  older Loads' tiles first. A changed tile or two upload row by row (`updateRanges`); more than eight upload the whole
  texture. Mipmaps are rebuilt on the GPU either way.
- **The basket never fills up.** A real basket holds about twenty balls and a Mountain Load has fifty pairs, so only
  the three newest basketed balls stay physical; older ones leave the physics world and are drawn packed in the basket
  in rings. A Basket Balance tip makes them physical again so they spill. With six kept physical, 17 of 50 tap lobs in
  a Mountain Load bounced off the heap (`dev/gate-basket.mjs`).
- **Endless keeps the tiles you can see**: the three physical balls in the basket keep theirs; a packed ball deep in the
  basket may give its tile up when the atlas is full and borrows a visible ball's look. With 63 designs in view the
  dryer waits.
- **Ball textures sample with explicit gradients** taken before the wrap, so the ball's repeated leg and cuff do not
  draw seam lines.
- **The service worker precaches the pinned CDN modules at install**, so a second launch works offline even though the
  first visit fetched them before the worker existed. If the CDN cannot be reached at all, the boot screen says so and
  offers a retry instead of spinning.

## Polish pass (2026-09-17 afternoon, after "polish the game and everything")

A 51 shot tour at a Pixel 9's size (`tools/tour.mjs`) and six critics (copy, feel, access, table, room, sheets), each
checked by a skeptic, fed about 90 changes. The calls worth knowing:

- **US spelling** in player copy (Color vision, recognizes), matching DESIGN.
- **Generated sock names** read "Soft Teal Striped Crew Sock": a pattern adjective and a shape that reads as a sock.
  Two designs that share a name are numbered in the Drawer ("No. 2") in the order they were found.
- **Impacts are heard when they happen** (basket, rim, table), from a velocity jump on the shot, not when the ball
  settles. The miss thud is gone from the settle; a made shot still waits for the settle to be scored.
- **The held sock eases up from the pile** (0.12 s) instead of jumping to the thumb; a tapped twin hops and plays the
  grab sound at once while the fetch waits out the double tap window.
- **The hand glow is a sprite in the scene behind the held item**; the DOM glow painted over the sock's pattern.
- **The glow on socks and balls is mostly a rim**, so a glowing sock keeps its colours.
- **The dryer has no tag in the room**: the big dock button already says Open the dryer; the hotspot stays.
- **Reduce motion defaults to the phone's own setting**, cuts the camera, fades Spin Cycle in place and calms menus.
- **Sheets are modal for real**: focus moves in and back, Escape closes a dismissable one (or pauses a Load), and
  everything behind is inert while one is open. The shop and Drawer open at full height.
- **Unaffordable items stay tappable** and say why; Reunion gifts say how many Reunions are left, and earned ones
  say where they are (a lore page opens from its row).
- **The rarest three socks on the share card never repeat a name.**

## Content (written by agents, reviewed and merged)

- 43 hero socks (`data/heroes/*.json`, merged into `data/hero-socks.json` by `node tools/build-heroes.mjs`), each
  rendered and looked at, checked in all colour modes. **Renames under the IP rule** (DESIGN 6, parody categories only):
  "Bass Pro Shade" -> **Bait Shop Shades** (a real retailer); "Tour '94 for The Dampness" -> **Tour '94 for Damp Towel**
  (one word from the real band The Darkness); "Muncie Comets Little League" -> **Muncie Comets Tee Ball** (Little League
  is a registered mark); "Dave's Discount Tire" -> **Dave's Reasonable Tires** (a real tyre retailer). DESIGN 8 still
  lists the old names.
- The lava lamps are **Blob Lamps** ("Lava" is a registered mark). The clothesline dryer is the **Backyard Clothesline**
  (it would read as the Clothesline progression screen otherwise).
- The three impossible socks (10, 30 and 75 Reunions): Somehow Still Clean, and two more in `data/heroes/impossible.json`.
- Lore (`data/lore.json`) follows DESIGN 9.6 beat for beat; page 7 unlocks the portal dryer purchase, page 8 portal
  Loads, page 12 the third impossible sock and a frame for the room.
- `data/unlocks.json`: 120 items (12 baskets, 5 dryers, 66 decor, 6 radio stations, 4 ball styles, 3 trails, 4 hero
  packs, 20 Reunion gifts) at the DESIGN 9.5 prices. `data/clothesline.json`: 16 pegs and 4 empty ones, 6 marked Eyes,
  4 marked Rush and hung at the far end.

## Pocket change, Build 2 phase 0 and 1 (Opus, 2026-09-21, `20260921h`)

Calls made where `plans/tumble/exp1/DESIGN-T2.md` was silent, or where its own numbers disagreed.

- **A draw is worth 5.75 cents, not the 6.5 the design states.** Its own odds (penny 50, nickel 25, dime 15,
  quarter 10) give 0.5 + 1.25 + 1.5 + 2.5. The odds are the specific thing and they are kept; the 6.5 was a slip.
- **The coin table is kept exactly as written and the test window moved, not the other way round.** The design asks
  for 45 to 55 cents a Regular Load and its own table pays 57.0. 45 to 55 is what a Load with NO inside out socks
  pays (46 to 48 at tiers 0 and 1); the `flip` and `allFlipped` moments add about ten cents from tier 2 up. The
  table is where coins come from and how many ping off the drum lip, so it is the felt thing; the window was a
  rounded estimate. Every consequence the design rests on is asserted instead (2.28 Quarters a Load, the first
  dryer inside 2 days, all 95 in 14 days, a dryer in 4 weeks at one Load a week, a 23 cent floor for a careless
  player). Trimming a ladder to reach 50 is a design call and is flagged for the Director.
- **`clean` and `spotless` REPLACE the old direct Quarter award.** `quartersFor()` is gone. A Clean Load and a
  Spotless one pay a quarter COIN into the jar, so there is exactly one source of Quarters and nothing pays twice.
  `out.quarters` on the results sheet now means "Quarters the jar rolled this Load".
- **A draw is indexed, not streamed.** `coinAt(loadSeed, moment, index)` is a pure hash, so two players on the same
  Daily who flip their socks in the opposite order find the same coins. A shared RNG stream would have made the
  Daily's payout depend on play order.
- **A cap counts coins PAID, not tries.** "35 percent a flip, at most 2 a Load" means ten flips are ten chances at
  the same two coins, not two chances.
- **The dryer has a top now.** "A glass jar on the dryer top" presupposes a surface the model did not have: the
  front is a plate flush with the wall. A shallow enamel slab, flush with the face, above the door where no ball's
  arc reaches. Leaving the jar stuck to the wallpaper was the worse of the two.
- **The jar is squat and brass banded, and stands left of centre.** The shelf above already holds a TALL NARROW
  glass jar of clothespins; two jars sharing a silhouette in one frame is the sloppy fault.
- **OPEN, for Fable: the jar lands inside the room title's band** (127,44 of 412x915). The dryer's top is that high
  in the room camera. The jar was made 30 percent bigger so it reads anyway; moving it off the machine, or moving
  the title, is a design call.
- **The sound of a coin happens where the coin is found; the flight waits for the pill.** The dryer door pays
  before the spill, while the HUD is off screen, so a coin that flew then flew to nothing.
- **`genVersion: 2` is in save v3 although nothing reads it until phase 5.1.** The design asks for one migration for
  the whole build and no fourth version later, so the field goes in now.
- **A Daily writes nothing down at the dryer door.** `profile.lastSize` was written for every pick and a Daily is
  always Regular, so playing either Daily set a Heavy player back to Regular. Her size and mood are now recorded
  only from a real Load.
- **"Nothing promises a streak" is scoped to the shop.** Rush really has a streak (DESIGN 4.2) and the Static peg's
  hint says so correctly. Only things she BUYS may not promise one, which is what the calendar's rename was about.

- **8 Oct, song prices (Stephen: "songs are 1, 2, 3, and 4 quarters. i thought they were supposed to be a little more"; 7 Oct: "songs, can cost 5 and 10 quarters"):** Perfect Pair stays a single Quarter (the 24 Sep "ooh cool" one); Sole Mates 5, Toe to Toe 5, Spin Cycle 8, Hamper Jam 8, Heel Yeah 10, Double Trouble 10. `tests/radio.test.mjs` holds the ladder (exactly one at 1, six at 5 or more). A Load pays about 2.28 Quarters, so the dearest song is four or five Loads.
