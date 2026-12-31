# HANDOFF ASTERISM, the build plan for one Opus night

**Written:** 2026-09-05 evening, by Fable, from `docs/handoffs-uploaded/six-20260905/6handoffs/HANDOFF-ASTERISM.md`
(Stephen's design, read in full) plus the fleet on branch `add-sproing-jumper` tonight.
**Reads before this one:** `HANDOFF-OPUS-NIGHT-SEP05.md` (the spine), then this file, then the design. Where the design and
this file differ, this file wins; every difference is in section 3 with its reason.
**Game folder:** `satellites/asterism/` (slug free, checked 2026-09-05). **Live URL when Fable lists it:**
`lucidwinds.com/satellites/asterism/`.
**Data already prepared for you:** `plans/asterism/hyg-asterism.json`, the packed star catalogue (section 2). You copy it into
the game folder; you do not fetch anything from the network at night.

---

## SESSION STATE (the builder updates this at the end of every session; the morning reader starts here)

- 2026-09-08 (UTC), Fable's reviewer: **REVIEWED T2.10 (the river and the planets), PASS WITH TWO LAWS ADDED,
  stamp `20260908d`** in all seven places (the game's drawing is untouched; the stamp moved because the
  served file carries the new assertions). Fence: 2cf036bd and 8e450245 touch only `satellites/asterism/**`
  and this plan; `data/` has no diff since 1d7b5afd, the HYG licence rides in the catalogue's own `source`
  field and the credit line (index.html 306, the poster's 3458) is unchanged. `node tools/check.js` under
  the lock on the builder's final tree: ALL GATES PASSED, eleven of eleven, reproduced; then again on mine
  (astro 246). dupkeys 0. Copy: no dashes, no exclamation points, Sky Wolf Studio singular in the new
  About paragraphs, the PLANET_HOOK lines and the planets' lines.
  **Seen, not taken on trust:** `p1-sky-tall` and `-mid` (July) read as a river with a dark lane down its
  middle from Aquila to the bulge at the treeline, not a wash; `p3-winter-tall` (2026 Jan 10) has Jupiter
  a cream disc with no glint beside the Twins, the winter road faint through Auriga as the anticentre
  should be; `p3-planet-tall` (2025 Jan 16) has Mars red beside Pollux and the picked Jupiter labelled.
  Named: the river is cut by the top left screen edge with no fade (the builder named it, left); the
  right bank's edge near the bulge is the hardest edge in the frame; the long planet label crosses a
  star at the right clamp (named, left). Nothing small enough to fix by hand without a reshoot round.
  **The builder's mutations hold:** P1 (Jupiter's mean motion given Saturn's) 2 red in the sim; the Rift
  removed (`w: 0`) 3 red in the sim AND 3 red in `sky.mjs` (the lane brighter than its banks at every
  cut, Cygnus, the ceiling at 57.4), so the river gate is a differential and not a memory; B1 (planets
  twinkle) 1 red in the browser. Independent check of the table: Saturn Dec minus 3.0 on 2025 Sep 21,
  Venus 8.65 north at its 2025 conjunction, Mars plus 25.2 beside Pollux, and the app's own sun is 0.36
  degrees from the elements' sun (J2000 against the equinox of date), inside the "few tenths" the About
  sheet claims. The network log of one run (boot, a drag, a tap): six requests, all to the gate's own
  server, none foreign.
  ⛔ **TWO GAPS FOUND BY PLANTING, both closed:** (L1) the geocentric ecliptic latitude's sign flipped and
  (I1) sin I flipped in `helio`, so every planet was mirrored across the ecliptic, Mars eight degrees
  south of Pollux, and ALL 243 ASSERTIONS STAYED GREEN: the premises bound the size of the latitude and
  the longitude and never the side. Added to `suitePlanets`: the ascending node is by definition where a
  planet crosses to the north (heliocentric latitude north between the node and the point opposite, from
  the position, 1193 samples over two years), and two remembered sights, Venus eight degrees NORTH of the
  sun at its 2025 conjunction and Mars north of the ecliptic beside Pollux at its 2025 opposition. Watched:
  L1 2 red, I1 3 red, the node premise mirrored 1 red, clean 246 green. (D1) the planets drawn thirty
  degrees of azimuth from their maths (`p.az + 30` in drawPlanets alone) and `planets.mjs` was GREEN on
  every line, because it reads the set and the pixel and never where the disc stands among the stars.
  Added: Mars's disc is beside Pollux where the sky had it, 3.6 degrees, measured between the star layer's
  spot and the planet's own: D1 red (34 px), clean 15 px, bound 8 to 22. The bound's resolution
  is about 1.7 degrees at this field; a smaller drift than that still passes, which is said here so
  nobody reads the line as an ephemeris.
  **Not done, on purpose:** the sun and moon frames were not unified (0.36 degrees, growing 0.014 a year,
  inside the claim); the label rule's edge clamp was not touched; no phone; nothing to main.

- 2026-09-08 (UTC), Fable's builder: **DONE, T2.10 SECOND HALF: THE FIVE PLANETS.** Stamp `20260908c`
  in all seven places. `node tools/check.js` under the lock: ALL GATES PASSED, eleven of eleven (lint,
  astro 243 with the new `planets` suite, myth 5000 with a fifth shape that has Mars in it, boot with a
  network line, draw, sky, **planets (new, 27 lines)**, almanac, audio, layout, thumb), run on the final
  tree. D-T2.10b in `docs/DECISIONS.md` has the whole rule.
  **What it is:** Mercury, Venus, Mars, Jupiter and Saturn from the JPL mean elements (Meeus style,
  1800 to 2050), magnitudes by the Almanac's phase formulae, Saturn's rings by the real tilt (they are
  edge on through 2025 and 2026), all on `jd(G.whenMs)`, ONE clock, nothing from the network. Steady
  discs in their tints, sized by brightness, skipped by the twinkle loop, named on a tap with a line
  ("Mars, the red one"). **A planet may be a star of a chain: decided yes**, the sky allows it; it rides
  under a pseudo Hipparcos number (minus its index minus one) so an entry and a link hold it, `starsOf`
  takes the entry's time and puts the wanderer back where it was, its region is the nearest star's, the
  brightest STAR of a shape is never the planet, and the myth gets a wanderer line from PLANET_HOOK
  whenever a shape has one and never otherwise. The About sheet says the accuracy of the planets, the
  river and the showers in plain words.
  ⛔ **TWO OF THE PROMPT'S PREMISES WERE WRONG ABOUT THE SKY, laws set where the sky is:** Venus reaches
  47.2 degrees from the sun (2025 Jan 10; 46.9 in 2026, so 47 was green by the luck of the year), the law
  is 47.5 for the year and 48 over eight; Jupiter moves 1.55 degrees a week at conjunction, so "under one"
  is false, the law is 1.8 (Saturn 1.0, and the ordering). Mercury's 28 holds at 27.8.
  **Four remembered events** (Jupiter's opposition 2026 Jan 10, Mars's 2025 Jan 16, Saturn's 2025 Sep 21,
  Venus's inferior conjunction 2025 Mar 23) land on the day, every one.
  **Watched red, each planted and reverted, `cmp` clean after every one:** (P1) Jupiter's mean motion
  swapped for Saturn's: 2 red; (P2) Venus's inclination doubled: 2 red (14.8, 16.5); (P3) the ring term
  dropped: 1 red; (P4) the brightest star allowed to be the planet: 1 red ("expected Pollux, got Mars");
  (P5) the wanderer line never pushed: `--myth=2000` red on every Mars seed; (P6) Kepler solved with the
  wrong sign: 6 red, every anchor off by days; (B1) the planets twinkling: 1 red (1.7 swing); (B2) Mars
  in Jupiter's cream: 1 red; (B3) a planet unpickable: 5 red; (B4) one image from the network: 1 red.
  ⛔ **THE GATE'S OWN THREE FAULTS, found by running it:** the twinkle comparison star was outside the
  sixty the page twinkles (swing 2), then a catalogue row with no Hipparcos number, a duplicate, with
  two discs on its pixel at 219 of 255 (swing 2 again); the page now records which stars it twinkled
  and the probe takes a real, isolated one (swing 7.3). And a thumb eight pixels right of Mars picks
  kappa Geminorum, two degrees off that night, so the miss is searched round the compass as draw.mjs
  does. And "chain" was my premise wrong: Mars, Pollux and Castor span seven degrees and the rule calls
  that compact; the gate asks for an open shape.
  **Shots opened, six:** `p3-winter-tall` and `-mid` (2026 Jan 10, Jupiter at opposition: a cream disc
  with no glint among the crossed stars, Orion right, the winter road faint through Auriga as the
  anticentre should be), `p3-planet-tall` and `-mid` (2025 Jan 16, a real tap on Jupiter, the label
  "Jupiter, the big one, slow", Mars red beside the Twins, the picked planet with the gold glow),
  `p1-sky-tall` and `-mid` again after the full walk (17 shots, all under 200 KB at the new scale).
  **Named:** the halo under the bright planets was too wide and read out of focus beside the crisp
  stars (fixed, 3.6 radii to 2.6, reshot); the long label hits the right edge clamp and runs across a
  star, the label rule's known limit on a line longer than a name (left); before a tap only the
  missing glint tells a planet from a star, which is the design (left). The prompt card still sits in
  the top band over the sky on a first night (pre existing).
  **NOT done, on purpose:** the sun is not drawn; the moon does not occult anything; a planet's phase
  (Venus's crescent) is not drawn, a disc is the accuracy claimed; `drawMilkyWayWash` still in the
  file for the red run, delete with the next stamp; the official 88 lines are a licence call (plan
  3.4) and are not built here. Nothing outside `satellites/asterism/` and this plan was touched.
  Nothing pushed to main.

- 2026-09-08 (UTC), Fable's builder: **DONE, T2.10 FIRST HALF: THE MILKY WAY IS A RIVER.** Stamp
  `20260908b` in all seven places. `node tools/check.js` under the lock: ALL GATES PASSED, ten of ten
  (lint, astro 207 with the new `river` suite, myth 5000, boot, draw, **sky (new, 17 lines)**, almanac,
  audio, layout, thumb). D-T2.10a in `docs/DECISIONS.md` has the whole rule.
  **What it is:** `mwIntensity(l, b)`, pure, in the ASTRO export: the profile toward the centre, the named
  reaches as knots (Sagittarius, Scutum, Cygnus, Norma, Carina, Crux, Vela, a little Cassiopeia), the
  Great Rift as a lane on a table of course knots from the Pipe down through Aquila and up the northern
  side of Cygnus, the Coalsack, a band wide at the bulge and thin at the anticentre, and a three octave
  lattice noise with a FIXED seed on top, so it is the same river every night. Rasterised in screen
  space (a 4 css px cell tile through ONE matrix, `mwFrame` and `mwCellGal`, three times coarser while a
  finger drags) because blobs cannot hold a two degree lane; 61 ms fine, 7 coarse on this box.
  **The ceiling, stated as the law:** a magnitude four star is a one pixel disc at alpha 0.32 and paints
  itself at about 106 of 255 over a sky at 45, so the mean along the plane stays UNDER 48 and the
  brightest point under 90; it measured 40 and 67.
  **Watched red, each planted and reverted, `cmp` against a clean copy after every one:** (M1) the old
  wash put back: `sky.mjs` 6 red, and the finding of the night: the plane read **15.9 over a sky of
  14.3**, the old road was one and a half levels; (M2) `MW_GAIN` four times over: 3 red (the plane at
  115, the peak at 197); (M3) `MW_GAIN` nought: 5 red; (M4) the Rift's depth nought: `sim --test` 1 red
  (2.99 at l 82); (M5) every reach removed: 4 red once the Carina bar was raised to 2.3, because at 1.8
  the base profile alone gave 1.9 and that line was green over the mutation; (M6) an unseeded lattice:
  4 red (the same river twice, the seam, the Rift, purity); (M7) `eqToGal` mirrored: the round trip red
  at 175 degrees.
  ⛔ **THE FIRST PROBE READ EVERY SAMPLE FROM THE WRONG VIEW**: `milkyWayProbe` restored the app's view
  before projecting the sample points, so the lane read brighter than its banks over a correct tile. A
  dumped tile with the plane and the lane marked (opened with the Read tool) was what said so.
  **Shots opened:** `p1-sky-tall` and `p1-sky-mid`, two rounds. Round one named: the Rift as one clean
  brush stroke of even width; 26 degrees of glow across Aquila where the sky gives twelve; the bulge
  brown, a sandstorm over indigo. Fixed all three (ragged lane on the coarse octave, width 4.5 plus
  6 c to the three halves, a cream tint). Round two, shipped, still named: Cygnus's star cloud does not
  stand out from Aquila in the frame; the river is cut by the top left screen edge with no fade; the
  brightest reach sits half under the treeline, which is July's geometry. The mottle is entropy a PNG
  cannot fold, so the shot scales are 1.2x tall and 1.3x mid now; the six other tall and mid shots are
  the committed ones until the end of the second half reshoots them at the new scale.
  **NOT done:** the planets (second half, next entry); `drawMilkyWayWash` stays in the file for one
  stamp so the red run can be repeated; the About sheet says nothing about the river yet (it will say
  the planets' accuracy in the second half and the reaches' with it).

- 2026-09-08 (UTC), Fable's reviewer: **REVIEWED his line 27, PASS, one gate added.** Stamp stays `20260908a`:
  the game file is untouched by this review (lint run: the stamp is the same string in all seven places).
  Fence: 1d7b5afd's 28 files are all under `satellites/asterism/` and this plan. The fix does what his
  words ask (A, B, C, A now draws the third line, features() says loop, the myth draws from SHAPE.loop,
  the almanac entry holds three lines), and his sort answer ("have a full sequence connect at the end")
  is the same thing. **Seven mutations of my own, each watched red and reverted, `cmp` against a clean
  copy after every one:** (M1) the close branch disabled: `sim.js --test` 157/3 ("a fourth tap on the
  first star closes the shape: expected close, got move", "with a third line: expected 3, got 2", the pen
  suite dying on edges[2]); (M2) drawUndo treating a closing line as a star: 185/2 ("undo again takes
  the closing line and keeps the stars", "and undo again takes the last star with its line"); (M3) the
  duplicate line guard removed: 182/5 (two stars tapped back on the first "expected move, got close",
  "keep their one line: expected 1, got 2", the next star from the first, the second star only moving
  the pen, the diagonal); (M4) `CLOSE_PULSE_MS` 900 to 90000: `draw.mjs` 1 red ("the pulse is over a
  second and a bit later"); (M5) the label's screen clamp removed: `draw.mjs` DRAW OK, 53 green, **which
  is a finding**: "the label is on the screen at both ends" is green by Vega's luck at Columbus 10:28 pm
  and does not pin the clamp; (M5b) the label shoved 400 px right: 1 red ("570 to 687 of 375"), so the
  line can fail, it needs a star at the screen's edge to pin the clamp; (M6) **NEW in `draw.mjs`: "no
  line of the shape runs through the label"**, every line of the shape clipped against the label's box
  (Liang and Barsky), because the round one fault of the night was exactly that and only an opened shot
  caught it. Planted red by forcing the label to the LEFT seat, where both of Vega's lines arrive: "box
  25 187 142 202, crossed by [[0,1],[1,2]]", 1 red; reverted, green. `draw` is 54 lines now.
  **Full suite under the lock on the clean tree:** lint, astro, myth, boot, draw, almanac, audio, layout,
  thumb, ALL GATES PASSED, nine of nine. **Shots opened, eight:** `p1-closing-tall` and `-mid` (the closing
  line mid ease reads as a thick cream bar next to the chalk, a highlighter more than a glow at three
  frames in; it is the tell and it is gone in 900 ms; the label right of Vega clear of both lines and
  the edge; the bottom left 120 by 120 empty), `p1-closed-tall` and `-mid` (three lines one weight, the
  label still up at 1.2 s, nothing across it), `p0-how-tall` and `-mid` (four lines, one line each, GOT
  IT on the screen with air), `p2-myth` (a fox in the bread oven, the creature register reached from a
  real tap chain), `p1-draw-tall` ("Altair" below its star, clear of the line from above). **NOT done:**
  a gate that drags a star to the screen's edge and taps it, which is what would pin the clamp (one drag,
  one tap, one more `draw.mjs` line); the pulse's weight at three frames is a taste call for Stephen,
  not a fault; T2.10 untouched; the stale blame at the old ledger line ("the shot did not" tap back) is
  history and stays as written, the sort above corrects it. Nothing pushed to main.

- 2026-09-08 (UTC), Fable's builder: **DONE, HIS LINE 27: THE PEN CLOSES A LOOP.** Stamp `20260908a`
  in all seven places (four `?v=` in the head, `var STAMP`, `sw.js` SHELL_VERSION and its data asset).
  `node tools/check.js` under the lock: ALL GATES PASSED, nine of nine (lint, astro 187 assertions with the new `pen` suite, myth 5000, boot, draw 53 lines, almanac, audio, layout with six new lines across three widths, thumb), run on the final tree after the last edit. D-P27 in `docs/DECISIONS.md` has the rule.
  **The rule lives in `drawTap` (index.html, ASTRO export, after `archetype`)**, pure, so `sim.js` taps
  the same code the thumb does. The pen stands on the last star, or on `from` once a tap has moved it.
  A tap on a star already in the chain draws a line from the pen to it if there is not one (a close)
  and the next new star leaves from it (a branch): both halves of his design line. **Two stars tapped
  back on the first only move the pen**: two stars and one line are not a loop, and nothing is drawn
  twice. Tapping the star the pen stands on at the end of the chain is still undo. **Undo is per thing
  done** (`acts`): UNDO after a close takes the closing line and keeps the stars, UNDO again takes the
  star. The old undo would have eaten the third star of a closed triangle, lines and all.
  **The tell:** the closing line eases in like any other and wears a wider, brighter glow for
  `CLOSE_PULSE_MS` (900); the label reads "Vega, and it closes" and is clamped to the screen now (it
  used to be able to run off the edge on a star near it); `AUDIO.close` rings the star's note and the
  fifth above it 90 ms later, each voice starting when its envelope starts. The ear gate's loudest
  minute now has a close every 1.5 s: peak 0.369, rms 0.0545, 0.39 percent above 3 kHz.
  **Copy:** a fourth how screen line, "Tap your first star again to close the shape." GOT IT is on the
  screen with no scroll at every width (643 of 667, 544 of 568, 891 of 915), asserted in `layout.mjs`
  BEFORE `centre()` scrolls it into view.
  **Watched red, each planted and reverted (`cmp` against a clean copy after every revert):**
  (1) the closing edge push commented out: `sim.js --test` 158/2 red ("with a third line: expected 3,
  got 2" and the pen suite dying on `edges[2]`), `draw.mjs` 13 red (3 stars 2 lines, kind "chain",
  no pulse, 4 stars 3 lines, both UNDOs, the myth with no SHAPE.loop line, the almanac entry with 1
  line); (2) `shapeKey` forced to chain: `sim.js --test` 2 red (the SHAPE.loop line, none from chain)
  and `--myth=2000` red on every closed triangle seed; (3) the pulse and the label suffix removed:
  `draw.mjs` 2 red ("pulsing", label "Vega"); (4) the close voice's second note started at t0 with its
  envelope 90 ms late: the ear gate read 1.200 peak and 0.1648 rms, 2 red; (5) the fourth how line
  replaced by twelve filler lines: `layout.mjs` 5 red (GOT IT at 760 of 667 and of 568, the close line
  missing at all three widths; the tall phone fits twelve lines, which is the honest answer);
  (6) the capital removed from the shape sentence: `--myth=2000` red on seeds 0, 1, 9.
  **Found on the way, fixed:** a SHAPE fragment that starts with `{N}` or carries one after a full
  stop opened a sentence lowercase in shipping myths ("It shuts. three stars, and no way out of it.").
  Every sentence in the fragment opens with a capital; the corpus gate refuses a lowercase opener
  anywhere in a myth; a case sensitive `indexOf('three')` in suiteMyth is `/\bthree\b/i` now.
  Also fixed assertion 5 of draw.mjs, which counted stars and never lines (the reason the gate was
  green over the fault since P1).
  **Looked at:** `docs/shots/p1-closing-tall.png` and `p1-closing-mid.png` (the fourth tap, three frames
  in), `p1-closed-tall.png` and `p1-closed-mid.png` (settled), `p0-how-tall.png` and `p0-how-mid.png`, all
  opened with the Read tool, three rounds. **Round one named:** the label "Vega, and it closes" sat under
  Vega with the closing line's end running through the word "closes"; the 9 px, 50 percent pulse read
  like a marker pen next to the 1.5 px chalk; the how screen's third line wrapped to a one word widow,
  "story."; and three tall shots were over 200 KB. **Round two:** the label flipped above Vega landed on
  the Deneb line instead, because both of Vega's lines come in from the left. **Round three, shipped:**
  the label goes to the side of the star with the widest gap between the lines on it (right, here), the
  pulse is 7 px at 42 percent, the how lines are 320 px wide and the widow is gone, the tall shots are
  1.4x and every shot is under 200 KB. Still there and named: the pulse's cream core against the gold
  line is a brief colour shift (it is the tell); the triangle and label fill the upper left with two
  thirds of the sky empty below, which is where July puts the Summer Triangle over Columbus at 10:28 pm;
  the label's 14 px gap from the star is tight on the tall phone.
  **NOT done, on purpose:** T2.10 (planets, the Milky Way river) is a separate build. The undo model is
  mine (per thing done); if he wants UNDO to always take a star, it is one branch in `drawUndo`.
  Nothing outside `satellites/asterism/` and this plan was touched.

- 2026-09-08 00:40 UTC, Fable: **THE SORT of his Sep 07 notes** (verified by one read-only agent per game and a
  second reader who tried to refute every fault; nothing built yet, he sees this first). Taste and new
  work are in `docs/DIRECTOR-CALLS-SEP06.md` section I with a recommendation and a cost each.
  **27 FAULT, confirmed by lifting tapSky into node:** the pen has NO path that closes a loop. tapSky (`:1714-1741`): a tap on a star already in the chain undoes only if it is the last, otherwise sets `G.draw.from` and chimes and draws NOTHING; the only edges.push (`:1732`) runs for a NEW star. A, B, C, A leaves 3 stars and 2 edges; features' loop rule (`:1062`, edges >= n) is unreachable from a phone. The plan (`:269-270`), his design ("tap an existing star to branch or close a loop"), the prompts ("Draw a shape that has to close"), and the whole SHAPE.loop myth branch (creature or vessel) promise it; it was never built, since P1 (2bbe7198). The chime made it feel deliberate, hence "maybe intentional". Not a thumb problem: pick radius 28 px, nothing eats the tap. Gate: draw.mjs:127-138 taps a chained star and asserts hips.length === 3, never an edge; plan line 742 blamed the shot for not tapping back when the code would not have closed it. An hour: push [last, at] when a chained non last star is tapped, keep from = at, one draw.mjs assertion, one myth assertion, plus a tell on close (nothing fills today) and a line of copy, because the rule is otherwise undiscoverable. 28 KNOWN T2.10 (planets, the river) not started; the ghosted 88 lines are a licence call (plan 3.4); call 18 if he meant the words. 29 UNCLEAR: "Oh"; what was on the screen.

- 2026-09-07 (UTC, his evening Sep 07 EDT), Fable: **STEPHEN'S NOTES FROM THE PHONE TEST, VERBATIM.**
  Recorded here before anything was decided about them, per HANDOFF-FABLE-SEP06-EVENING.md section 1.
  Numbers are the master transcript's (35 lines across Gerplunk, Inkswing, Airworthy, Fathom, Asterism,
  Burrow Bowl, Updraft). Dictation typos are his and are kept. The sort (fault / taste / known) is the
  next entry above this one once he has seen it.
  27. "Asterism is pretty cool but I can't complete like a loop. If I'm doing a loop and maybe intentional I don't know."
  28. "There's got to be some ways we can add more detail depth"
  29. "Oh"

- 2026-09-07 night, Opus (lead): **EIGHT METEOR SHOWERS.** Stamp `20260907d`, ALL GATES PASSED,
  nine of nine. The almanac is the reason to open this app on a NIGHT rather than on any night, and
  "tonight the Perseids fall" is the only thing it can say that is true of that evening. On a
  shower night the prompt is the shower and the sky has meteors falling from its radiant.
  **The dates and radiants are FROM MEMORY of the standard almanac tables**, not from a source
  fetched for this build, and DECISIONS says so. Good to about a degree.
  **A meteor is the subject, not atmosphere**: they come from the radiant and nowhere else, there
  are none on any other night of the year, and they fall only while the radiant is above the
  horizon, because a Perseid drawn while Perseus is down is a lie about the sky.
  ⛔ **The prompt read `nowMs()` and the sky read `G.whenMs`**, so a player scrubbing the time would
  watch meteors fall while the card talked about something else. One clock.
  ⛔⛔ **MY FIRST FOUR PROBES ALL READ THE SAME WRONG NIGHT.** Passing the date on the base url put
  it in the PATH and the harness appended its own fixed `t=2026-07-15` after it, so every run
  measured a night with no shower on it, **which is exactly the answer a broken feature would
  give**. The harness has a `query` option and that is what it is for.
  **The assertions are PREMISES, never positions**: every radiant on the sky, every window one a
  person could miss but not by much, no two showers on the same night, every shower found on its own
  peak, and most nights of the year with none. Three sim mutations and two browser ones watched red.
  **Looked at:** the sky at 412x915 on 2026-08-12 and on an ordinary night.
  **Queued from the look:** streaks are drawn only while the radiant is ON SCREEN, so a player
  looking the other way sees none, where a real shower puts meteors all over the sky. That is a
  limitation rather than a lie and it is worth half a day.
  **Next action:** planets and the Milky Way as a mottled river (T2.10) are not started. The six
  anchor myths and the serif are still his.

- 2026-09-05 Fable: plan written, catalogue packed and checked. Nothing built.
- 2026-09-05 Opus: P0 step 1, the gate red with no `sim.js` to run, pasted in section 13.
- 2026-09-05 Opus: **DONE P3.** P0, P1, P2 and P3 built and green. Eight gates in `tools/check.js`, every one watched to
  fail, output in section 13. Thirteen screenshots opened with the Read tool and three faults named in each. The app is
  playable end to end by a real thumb: the real sky for a place and a time, the pen, the myth, the almanac, three poster
  layouts exporting a 2048x2560 PNG, a share link that a fresh browser opens into the same sky, Birth Sky, the moon with
  its phase, the Milky Way, the time scrubber and a prompt a night.
  **NOT BUILT, on purpose:** the official 88 lines (plan 3.4, a licence question of its own), the six anchor myths
  (`data/anchors.json` is Stephen and the other tester's and it is empty), planets, meteor showers, the family almanac, an embedded
  serif, and the four art sheets, none of which the app waits on.
  **Next action for whoever opens this:** nothing is half finished. The open questions are in the morning report and two
  of them are Stephen's: the CC BY SA licence read before a paid store, and whether the system serif holds up with a
  printed poster in his hand.

- 2026-09-07 Opus (lead): **C10 IS DONE. THE POSTER PREVIEW IS ITS OWN LAYOUT.** Stamp
  `20260907c` in three places. `node tools/check.js` ALL GATES PASSED over the nine.
  The preview's smallest type was 5.0 CSS px at 412x915 and 3.56 at the short sizes, under the
  0.7 rem law, and neither lint could see it because the size is computed and the scale is a CSS
  rule in another file. ⛔ FLOORING THE TYPE ALONE WAS TRIED FIRST AND SHIPPED WORSE, and it was
  reverted the same afternoon: every box is sized from the same fractions the type is, so the
  myth overran its box, the foot landed on the myth and the credit ran off both edges. A floor is
  not a layout. The reflow: the myth's leading follows the type and its line count is whatever
  fits, the foot has a band of its own and its lines wrap and walk a cursor, and the chart gives
  way from 58 percent of the height to 44 because something had to. The export passes no floor
  and is the same code it was, to the pixel. D-C10.
  **Three assertions, because the fault had three shapes** (D-C10b): the type is 0.7 rem on the
  screen; nothing overlaps or is clipped, measured as clear rows between the blocks; and the
  preview STILL SHOWS A MYTH, because with the chart left alone the sum says no line fits and a
  title with no words passes every overlap check ever written. Each watched to fail under its own
  mutation.
  **Also today:** C1, the treeline and the fence, and the ear gate that found the swell was
  clipping at 1.907.
  **Next action:** the six anchor myths (call D18) and the serif (D19) are Stephen's. Nothing
  here is half built.

---

## 0. RULES OF ENGAGEMENT

1. **The fence.** `satellites/asterism/**` and this plan's ledger (section 12 of `plans/asterism/HANDOFF-ASTERISM.md`).
   Nothing else. Not another satellite, not `portal/index.html`, not `scripts/`, not `music-unlocks.js`, not any other game's
   `sw.js`, not `art-asset-lists/`, not memory. A fix that seems to need a file outside the fence goes in the morning report as
   a request to Fable and the game works around it tonight.
2. **Git.** `git pull --rebase --autostash origin add-sproing-jumper` before the first edit and before every push. Stage with
   `git add satellites/asterism plans/asterism/HANDOFF-ASTERISM.md`, never `-A`, never `.` (a second builder shares this
   tree). Commit after every green subsystem, push the branch. **Never push to main.** Fable deploys.
3. **Studio laws.** No dashes and no exclamation points in anything a player reads, including every generated myth and every
   generated name (the myth gate greps for them). 48 px rendered touch targets at 375x667 proved by `elementFromPoint`. The
   brand is **Sky Wolf Studio**, singular (the design's Sky Walk Studio is a typo). Runtime modules `.js`, never `.mjs`. Every
   loaded URL carries `?v=<stamp>`; `sw.js` `SHELL_VERSION` and the registration `?v=` move together. Text 0.7 rem or larger.
   Portrait, one hand. **LOOKING IS PART OF THE JOB**: a visual change is done when you have opened the shot with the Read
   tool and named three faults.
4. **Never wait on a human.** Section 13. The open questions in section 9 take the answers written there.
5. **No fonts from the network, no data from the network.** The catalogue is in the repo; the serif is the system stack.

---

## 1. WHAT ASTERISM IS, AND WHY IT IS WORTH A NIGHT

From the design: *"The actual night sky, real stars, correctly placed for your location, right now, rendered as a quiet,
scrollable dome. Tap stars to connect them into your own constellation. Name it. The app studies the shape you drew and writes
its myth: a short, strange, beautiful origin story that references what you actually made. Your constellations live in a
personal Almanac and stay pinned to the real sky."* Positioning line: **"The sky is still hiring gods."** Tone: planetarium
hush; a nine year old's Space Dog gets the gravity Ptolemy gave Lyra.

Why it is worth a night: the design's market read holds (I checked it before writing this: neal.fun's Constellation Draw is a
toy with no real sky; the itch and iOS entries either fake the stars or teach the official 88; the star map poster category is a
real print on demand market). Nobody combines a real sky, your own constellations, a generated myth and a keepsake export. The
astronomy is small and provable (section 5, P0 has the numbers), the render is a few thousand dots, and the myth engine is
text, which this studio already knows how to gate (the haiku engine and Keepsies' words gate). It goes second because its first
hour is pure math with known answers, which is the safest possible start for an unattended run.

---

## 2. STATE OF THE INHERITANCE (verified by Fable 2026-09-05; trust this over any doc)

| Need | Copy from | What to take |
|---|---|---|
| **The star catalogue** | `plans/asterism/hyg-asterism.json` (88 KB) | Copy to `satellites/asterism/data/hyg-asterism.json`. 1,792 stars: every star of magnitude 5.0 or brighter (1,637) plus every fainter star that has a proper name (155 more), the Sun removed. Fields per star: `[ra_hours, dec_deg, mag, ci, proper, con, bayer, hip]`, epoch J2000. 548 have proper names, all 88 constellation codes are present. Source HYG v4.4 by David Nash, `codeberg.org/astronexus/hyg`, sha256 of the source gz `00b349893b9a53106dd488d8371e8d2fa586043e500bb3cdb8bff3931682197d`. **Licence CC BY-SA 4.0**, section 3.2 |
| Single file layer order, marker comments, seeded RNG, page test harness | `satellites/deepwell/index.html` lines 548 to 575, `seedFromString` (687), `mixSeed` (694), `dailySeedFor` (700), `var TEST` from 1548 | Same names. Asterism's layers: `CONFIG, DATA, ASTRO, SKY, DRAW, MYTH, ALMANAC, POSTER, SHARE, AUDIO, INPUT, TEST, BOOT`. `ASTRO_EXPORT` markers wrap CONFIG through ASTRO plus the MYTH grammar so `sim.js` runs them headless |
| Headless runner | `satellites/deepwell/sim.js` | The marker extractor and the `--test` shape. Asterism's `sim.js` has `--test`, `--myth=N` (print N myths for reading), `--sky=<lat>,<lon>,<iso>` (print the 20 brightest stars above the horizon with alt and az, for a human to check against any planetarium app) |
| Service worker, manifest, icons, portal frame protocol, music hook, gate runner, browser gate shape, headless flags, thumb and icon tools | exactly as listed in `plans/fathom/HANDOFF-FATHOM.md` section 2 | Same files, `asterism` in place of `fathom`. Add `./data/hyg-asterism.json?v=<stamp>` to `SHELL_ASSETS` so the sky works offline after the first load |
| Pinch zoom on a canvas | `satellites/abduct-a-chameleon/index.html` `tryStartPinch` at 1298 and the `pinch` state at 1039 | A second finger while a pan finger is live becomes a pinch; `d0` is the starting distance; the zoom scales `vz0 * d / d0`; a third finger never fights a pinch |
| Share by link, no backend | `satellites/blockspace/index.html` lines 1060 to 1080: `b64u`, `packJSON`, `unpackJSON`, `copyLink`, `importFromHash` | Base64url of the JSON in `location.hash`, `history.replaceState` after import, `navigator.share({title, url})` first, clipboard second, a visible text box third. Asterism uses `#c=`; with at most 60 stars per constellation the JSON is small enough to skip the deflate step, so no `CompressionStream` dependency |
| Export a canvas as a PNG the phone can keep | `satellites/attic/index.html` lines 1446 to 1466 | `toBlob`, `new File([...], name, {type:'image/png'})`, `navigator.canShare({files})` before `navigator.share`, then a plain download as the fallback |
| Geolocation that never soft locks | memory `feedback_ios_gps_softlock` (Fable's note in 3.6) | Never gate a tap on a position that may still be null; a fallback place is always set; a 6 s timeout; a visible state while waiting |
| A gate on generated words | `satellites/keepsies/test/words.mjs` | Its three rules: every fragment reachable, no fragment swallows the output, the ladder is monotonic. Asterism's `test/myth.mjs` in section 5 |
| Voice rules for the corpus | `HAIKU_PRINCIPLES.md` at the repo root | Concrete images over morals, no absolutes as a crutch (always, never, forever), a gnomic line as a minority voice only, personification only of real things doing observable things |

Not inherited, on purpose: no three.js (a 2D stereographic dome is a few lines), no map library, no font files.

---

## 3. CORRECTIONS TO THE DESIGN (binding; each one forced by a measurement, a licence or a fleet law)

3.1 **Studio and deploy.** Sky Wolf Studio. Hostinger from `main`, pushed by Fable. No Firebase Hosting.

3.2 **The catalogue is CC BY-SA 4.0, not public domain, and it ships as its own file.** The design says HYG is a public domain
compilation; the repository README says every version since 4.0 is Creative Commons Attribution ShareAlike 4.0. Two
consequences. First, an attribution line appears in the About sheet and in the small credit on every exported poster: `Star data
from the HYG database by David Nash, astronexus.com, CC BY-SA 4.0`. Second, the packed catalogue stays a separate file,
`data/hyg-asterism.json`, with the licence written inside it, rather than the design's base64 blob inside `index.html`; the
share alike obligation then attaches to the data file, which is what we want. Whether that is enough is Stephen's question
(section 10); tonight you build it this way.

3.3 **The astronomy has known answers and the gate uses them.** Section 5, P0, lists constants that are published (not
computed by us) and geometric identities, with the numbers. No pixels until they pass.

3.4 **The official 88 constellation lines are not built.** The design recommends off by default; the line data would need its
own licence check, so it is out of the slice entirely. The catalogue's `con` field is used instead: every star knows its
region, and the myth may say "in the region the old charts call the Lyre". A table of the 88 codes to English names lives in
DATA; TEST asserts every code in the catalogue has one.

3.5 **Stars are picked by nearest within 28 CSS px, and the pick is named.** A star is a 2 to 4 px dot and the 48 px law is
for buttons, not for stars. The rule: a tap picks the nearest star within 28 px of the finger; nothing within 28 px is a miss
(no chime); after a pick a small label under the star shows its proper name, else its Bayer letter and region, for 1.2 s, so the
player knows which star they got. Pinch zoom (30 to 120 degrees of field) is how close pairs are separated.

3.6 **Place and time never block on the network or on GPS.** Boot uses the device clock and the saved place; the first ever
boot uses **Columbus, Ohio, 39.96 N 83.00 W** (the design's nod to Ohio), shown by name in the place chip so it is never a
secret. "Use my location" is a button in the place sheet with a 6 s timeout and a visible waiting state; it is never called on
boot. A manual city list of at least 120 cities (name, country, lat, lon) and a lat and lon field are always available.

3.7 **Local time at a chosen place is longitude time.** For Birth Sky at a manual place the app has no time zone table.
`UT = local - lon / 15` hours. An hour of error moves nothing a poster can show and the almanac says "about 9 in the evening",
never a minute. Logged in DECISIONS.

3.8 **Fonts: the system serif stack, no files.** `Georgia, "Iowan Old Style", "Palatino Linotype", "Book Antiqua",
"Times New Roman", serif`, small caps by `font-variant: small-caps`, letter spacing 0.08 em on names. The design's "subset one
embedded serif if the look demands it" is a morning question for Stephen with a poster in hand.

3.9 **Twinkle is information, so it is allowed, and it is cheap.** Only stars brighter than magnitude 3 twinkle, alpha noise
amplitude 0.15, off under reduced motion and off by a setting. The star layer is drawn once to an offscreen canvas on any
view or time change; the per frame composite is that layer plus at most 60 twinkling stars plus the UI.

3.10 **Poster sizes and the host.** Posters export at 2048x2560 (4:5). Any image the game ships (the Plate frame, section 7)
is delivered at 1200x1500 because the host resizes anything over 1600 px on a side, and is drawn scaled up at export time.

3.11 **Share links carry HIP numbers, not indices.** A constellation is `{v:1, s:[hip...], e:[[i,j]...], n:name, m:mythSeed,
t:createdIso, p:[lat,lon], d:skyIso}`; edges index into `s`. HIP numbers survive a catalogue update; row indices do not. A star
with no HIP (a handful of named faint stars) is skipped from picking entirely (TEST asserts every pickable star has `hip > 0`).

3.12 **The myth corpus is written tonight in the studio voice, and the six anchors are Stephen's.** The design wants six hand
written myths from Stephen and the other tester first; that did not happen before this night. You write the grammar and a seed corpus
(section 4) under `HAIKU_PRINCIPLES.md` rules, and `data/anchors.json` ships empty with a comment saying whose it is. The
morning report asks for the six.

3.13 **Re-roll keeps three.** "Another" advances the seed; the sheet holds up to three alternates and the player keeps one.
After three, "Another" reads "Keep one of these" and stops. The design says the same; this makes the cap a rule.

3.14 **Portal music is left alone.** Asterism has an air tone and chimes, no music of its own, so it does not post
`game-music`. The player's portal music choice stands (Fathom is the one that silences the portal, because sound is its play).

3.15 **Copy.** No dashes, no exclamation points, in myths, names, prompts and UI. The myth gate fails the build if a fragment
contains either, or the words always, never, forever.

---

## 4. ARCHITECTURE LAW

Files (all inside `satellites/asterism/`):

```
index.html                       the app, one file
data/hyg-asterism.json           the catalogue, licence inside, loaded with ?v=
sim.js                           --test, --myth=N, --sky=lat,lon,iso
sw.js  manifest.webmanifest  icon-192.png  icon-512.png  icon-maskable-512.png
tools/check.js  tools/icons.mjs  tools/thumb.mjs  tools/shots.mjs
test/boot.mjs  test/draw.mjs  test/almanac.mjs  test/layout.mjs
docs/DECISIONS.md  docs/shots/  BUILD-NOTES.md  ART_ASSETS.md  data/anchors.json
```

**CONFIG (frozen):**

```
GAME_ID 'asterism'  SAVE_KEY 'lw_asterism_v1'  SAVE_V 1
FALLBACK_PLACE {name:'Columbus, Ohio', lat:39.96, lon:-83.00}
FOV_MIN 30  FOV_MAX 120  FOV_DEFAULT 90       (degrees across the short axis)
PICK_PX 28  MAX_STARS_PER 60  LABEL_MS 1200
TWINKLE_MAG 3.0  TWINKLE_AMP 0.15  TWINKLE_MAX 60
MAG_LIMIT_DARK 5.0  MAG_LIMIT_DUSK 2.0  MAG_LIMIT_TWILIGHT 3.5
SUN_DARK -18  SUN_DUSK -6                 (sun altitude thresholds, degrees)
TYPE_CPS 30  REROLL_MAX 3
POSTER_W 2048  POSTER_H 2560
GEO_TIMEOUT_MS 6000
```

**ASTRO (pure functions, no DOM, the part `sim.js --test` runs):**

- `jd(dateUtcMs)`: Julian Day from a UTC millisecond timestamp: `ms / 86400000 + 2440587.5`.
- `gmstHours(JD)`: `(18.697374558 + 24.06570982441908 * (JD - 2451545.0)) mod 24`.
- `lstHours(JD, lonDeg)`: `gmst + lon / 15`, mod 24 (east positive).
- `altAz(raH, decDeg, latDeg, lonDeg, JD)`: hour angle `H = (lst - ra) * 15` degrees; `sin alt = sin dec sin lat + cos dec cos
  lat cos H`; `az = atan2(-sin H cos dec, cos lat sin dec - sin lat cos dec cos H)`, normalised to 0..360 with north 0 and
  east 90.
- `sunRaDec(JD)` (USNO low precision): `n = JD - 2451545.0`; `L = 280.460 + 0.9856474 n`; `g = 357.528 + 0.9856003 n`
  (degrees, mod 360); `lambda = L + 1.915 sin g + 0.020 sin 2g`; `eps = 23.439 - 0.0000004 n`; `ra = atan2(cos eps sin
  lambda, cos lambda)`, `dec = asin(sin eps sin lambda)`. Used only for the sky palette and the magnitude limit.
- `moon(JD)`: phase from `((JD - 2451550.1) / 29.530588853) mod 1` (0 new, 0.5 full); position, low precision, `d = JD -
  2451545.0`: `L = 218.316 + 13.176396 d`, `M = 134.963 + 13.064993 d`, `F = 93.272 + 13.229350 d`; `lon = L + 6.289 sin M`,
  `lat = 5.128 sin F`; to RA and Dec through the obliquity above. A degree of error is fine for a disc in the sky.
- `project(alt, az, viewAlt, viewAz, fovDeg, w, h)`: stereographic projection about the view centre; returns screen x, y and
  a flag for behind the view cap (angular distance from the view centre over 100 degrees at the widest field).
- `unproject(x, y, ...)`: the inverse, for picking and for the drag to pan.
- `galacticBand(raH, decDeg)`: angular distance from the galactic north pole (RA 12.857 h, Dec 27.13) minus 90 degrees, so the
  Milky Way brightness is `exp(-(d / 12)^2)` times a seeded noise along the band.
- `wellPlacedMonth(raH, lonDeg)`: the month in which the constellation's mean RA transits at 21:00 local time: evaluate
  `lst(21:00 local)` for the 15th of each month and pick the month whose LST is nearest the RA. Returns a month name.

**DATA.** The catalogue loader (fetch with `?v=`, then typed arrays: `Float32Array` ra, dec, mag, ci; a names table; a
`hip` `Int32Array`; a spatial index by 1 hour RA bands for picking). The 88 code to name table. The city list (120 or more:
name, country, lat, lon; hand written; every major world city and every US state capital, at least). The grammar corpus.

**SKY.** The offscreen star layer (redrawn on view or time change), colour by `ci` (blue white below 0.0, white to 0.6, yellow
to 1.0, amber to 1.5, red above), size by magnitude (mag -1: 4.5 px, mag 5: 1.2 px, at DPR 1), a cross glint on stars brighter
than 1.0, the ground silhouette (rolling hills, drawn by code, a painted strip later if delivered), the palette from the sun's
altitude (dusk deep blue, true dark near black indigo `#070A1A`, pre dawn indigo), the moon disc with its phase, the Milky Way
band.

**DRAW.** The constellation being drawn: `stars` (hip list), `edges`, the last picked star for undo, branch on tapping any
star already in the chain, close a loop by tapping the first star. Lines are chalk gold `#E8C97A`, 1.5 px, with a 1 px waver
from a seeded noise along the segment, drawn with an ease out over 350 ms on creation.

**MYTH.** `features(constellation, sky)`: star count, kind (`chain`, `branched`, `loop`), aspect (`long`, `tall`, `compact`),
symmetry score, largest interior angle, brightest star (proper name if any), faintest star, region (most common `con`), near the
Milky Way (mean `galacticBand` under 15 degrees), near the horizon at creation (mean altitude under 20 degrees), season of
creation, hour of creation. `archetype(features)`: `loop` → creature or vessel; `chain` of 5 or more → journey, river,
serpent; `branched` → tree, antlered thing, family; `compact` → seed, eye, ember. The grammar: three beats, ORIGIN, DEED, OMEN,
each a template with slots filled from lists keyed by archetype, seeded by `mixSeed(mythSeed, beat)`. Slots and minimum counts
tonight: ORIGIN_OPEN 20, ARCHETYPE_NOUN 12 per archetype (48), DEED 10 per archetype (40), FALL 12, PLACED 12, OMEN 30 (every
one gentle: found keys, good bread, a brave first day, rain on the right field), STAR_HOOK 8 templates that take the brightest
star's real name, REGION_HOOK 6 that take the region name, NAME_ADJ 40 and NAME_NOUN 40 for the dice. About 270 fragments,
each a concrete image. The typewriter reveals at `TYPE_CPS` with a soft scratch per word; tapping the sheet completes it.

**ALMANAC.** Save `lw_asterism_v1`: `{v, place, entries:[constellation...], settings:{sound, twinkle, motion}, seen:{how}}`.
Read, modify, write; `storage` event reloads; entries are merged by id, never replaced wholesale. Export and import as a text
string in Settings.

**POSTER.** A 2048x2560 canvas: `Chart` (indigo, the sky around the constellation at 60 degrees of field, the constellation in
gold, the myth beneath in the serif, name in small caps, footer with date, place and the credit), `Minimal` (black, the stars,
one line of the myth), `Plate` (the Chart inside an engraved border: the delivered frame if `art/plate-frame.png` exists, else
a drawn double rule with corner ornaments). The credit on every layout: `charted with Asterism, lucidwinds.com` and the HYG
line from 3.2 in 18 px at 2048 wide.

**SHARE.** Section 3.11. Opening a link with `#c=` draws that constellation into the live sky at the link's `d` time and place,
types its myth, and offers "Save to my almanac".

**AUDIO.** Web Audio, synthesised, behind the first pointerdown: air tone (filtered noise, gain 0.02), star chime (sine, pitch
by magnitude, bright is deeper: mag -1 → 330 Hz, mag 5 → 880 Hz, 400 ms decay), pen scratch on a line (short noise burst
through a 2 kHz bandpass), the myth swell (a low triad rising over 1.5 s at completion). Mute in settings.

**INPUT.** Pointer events, `touch-action: none` on the canvas. One finger drag pans (view altitude and azimuth), a tap without
slop picks (3.5), two fingers pinch the field of view. A drag never picks; the slop is 10 px.

**TEST.** Deepwell's harness; assertion floor 60; `sim.js` exits 3 if the count ever drops below it.

---

## 5. THE PHASES, WITH GATES

Every gate is watched to fail once before it counts: change the number or the code it guards, see red, put it back, see green,
paste both lines into the ledger.

### P0. The astronomy, headless, with known answers (about 1.5 hours)

1. Scaffold (layers, CONFIG, DATA loader, `sim.js`, `sw.js`, manifest, icons, `tools/check.js`, `test/boot.mjs`).
2. ASTRO as in section 4. `sim.js --test` asserts, in this order:
   - `gmstHours(jd of 2000-01-01 00:00 UT)` is **6.6645** within 0.001 (published value 6h 39m 52s).
   - `gmstHours(2451545.0)` is **18.6974** within 0.001 (the published J2000.0 constant).
   - Transit identity: for Sirius (RA 6.7525 h, Dec -16.716) at latitude 40, at the minute when LST equals its RA, altitude is
     `90 - |40 - (-16.716)|` = **33.28** within 0.05 and azimuth is 180 within 0.5.
   - Polaris (RA 2.5297, Dec 89.264) from five random northern places and times has altitude within 1.0 of the latitude.
   - Vega (RA 18.6156, Dec 38.784) from 40 N, 83 W at 2026-07-15 04:00 UT (midnight in Ohio): altitude **82.78**, azimuth
     **96.75**, LST **18.002** h, each within 0.05. (Fable computed these with the same standard formulas on 2026-09-05; the two
     published constants above are the independent anchors, the transit identity is geometry, and this one pins the sign
     conventions: east positive longitude, azimuth from north through east.)
   - The catalogue loads 1,792 stars; Vega's row has mag 0.03 and hip 91262; every `con` code has an English name; every star
     with mag 5.0 or brighter has `hip > 0` or is excluded from picking.
   - `project` then `unproject` round trips 200 random points inside the visible cap within 0.01 degrees; a point 100 degrees
     from the view centre is flagged behind.
   - `wellPlacedMonth(5.5, -83)` (Orion) is January or February; `wellPlacedMonth(18.6, -83)` (Vega) is July or August;
     `wellPlacedMonth(16.5, -83)` (Scorpius) is June or July.
   - `moon` phase at 2000-01-06 18:14 UT is within 0.02 of 0 and at 2000-01-21 04:40 UT within 0.03 of 0.5.
   - Same seed, same myth text (once MYTH exists; add then).
3. `test/boot.mjs`: page loads over the static server, `ready` posted, the catalogue fetched with a `?v=`, and the number of
   stars the renderer drew equals the number ASTRO says are above the horizon at the fallback place and the frozen test time
   (`?t=2026-07-15T04:00:00Z` freezes the clock in TEST mode; a real boot uses the device clock).
4. Watch them fail: flip the sign of the longitude term and the Vega line goes red; return 0 from `altAz` and the boot count
   goes red.

Ends with: no shot yet, only `sim.js --sky=39.96,-83,2026-07-15T04:00:00Z` pasted into the ledger: twenty stars with alt and
az that a human can check against any planetarium app in the morning.

### P1. The sky and the pen (about 2.5 hours)

1. SKY: stars by magnitude and colour, the glint, drag to pan, pinch to zoom, the ground, the palette by sun altitude, the
   place and time chip. **Stop and feel test: shoot `docs/shots/p1-sky.png` at 375x667 from Columbus at the frozen time.** Open
   it. Vega should be almost overhead, the Summer Triangle obvious, the Milky Way not yet drawn. If it reads as random dots, the
   magnitude to size curve is wrong; fix it before the pen.
2. DRAW: pick within 28 px with the label, connect, branch, close, undo by tapping the last star, chime and scratch, the line
   ease and waver. DONE opens the name sheet: a text field, the dice, SAVE.
3. ALMANAC save of the constellation (no myth yet), the list screen with chart thumbnails.
4. `test/draw.mjs` (browser, real pointers at 375x667, frozen time and place): ASTRO gives the screen positions of Vega, Deneb
   and Altair at the default view; three real taps produce a constellation of 3 stars and 2 edges; a fourth tap on Altair again
   undoes one; a real drag of 80 px changes the view azimuth and the star positions move the same direction; DONE, a typed name
   through the real input, SAVE, and the save holds one entry whose `s` is `[91262, 102098, 97649]` in some order.
5. `test/layout.mjs`: every button on every screen 48 px rendered, `elementFromPoint` at its centre; the bottom left 120x120
   of the sky screen has no Asterism element (the music pill's seat).

Ends with: `p1-sky.png`, `p1-draw.png` (three stars joined, a label showing), `p1-name.png`.

### P2. The myth, the almanac, the poster, the link (about 2.5 hours)

1. MYTH: features, archetype, the grammar and the corpus (section 4 counts), the typewriter, re-roll with three kept, the dice
   names. The myth sheet on parchment (CSS, no image) under the name.
2. ALMANAC spread: chart, name, myth, date and place, "well placed in <month> evenings", SHOW ON SKY, POSTER, SHARE, DELETE with
   a confirm.
3. POSTER: Chart and Minimal, export through the Attic pattern.
4. SHARE: the `#c=` link, import on boot, "Save to my almanac".
5. `test/myth.mjs` (node, through `sim.js`): every fragment in every list is reachable across 5,000 seeds; no list's single
   fragment appears in more than 60 percent of outputs for its slot; 5,000 seeds over one fixed constellation give at least 4,000
   distinct myths; every myth for a constellation whose brightest star has a proper name contains that name; every myth is 60
   to 140 words; no myth or name contains a dash, an exclamation point, or the words always, never, forever; same seed same
   text. Watch it fail by adding a dash to one fragment.
6. `test/almanac.mjs` (browser): from a saved entry, SHARE produces a link; a fresh browser context opening that link draws
   the same 3 stars and 2 edges and shows the same name; POSTER Chart produces a PNG blob of 2048x2560 (read back in page as an
   Image) whose bottom 120 rows are not uniform (the credit and footer were drawn).

Ends with: `p2-myth.png` (mid typewriter), `p2-almanac.png`, `p2-poster-chart.png` (the exported poster itself, scaled down to
512 wide for the repo), `p2-share.png`.

### P3. Birth Sky, the wanderers, the plate (about 2 hours; where a night may stop)

1. Birth Sky: date input, place sheet (city list with search, lat and lon, Use my location with the timeout), GO, the same
   pipeline; the almanac entry records `d` and `p`; the poster footer says the date and place.
2. The moon disc and phase, the Milky Way band, twinkle, reduced motion, the time scrubber on Tonight (sweep the night by
   dragging the chip).
3. Prompt of the Night: 30 prompts in DATA, `dailySeedFor` picks one, shown as a card on the sky screen once a day, dismissable.
4. Plate poster with the drawn ornament (or the delivered frame if present).
5. `tools/shots.mjs` at 412x915, 375x667, 320x568 for the sky, the draw, the myth and the almanac. Open all twelve.
6. `tools/thumb.mjs` to `docs/thumb.png` under 150 KB, `ART_ASSETS.md`, `BUILD-NOTES.md`, the morning report.

---

## 6. THE SCREENS (portrait, one hand, 48 px rendered at 375 wide)

- **Sky (home).** Full bleed canvas. Top left: the place and time chip (48 px tall, "Columbus, Ohio, tonight 11:42 pm"), tap
  opens the place and time sheet. Top right: menu (48 px): Almanac, Birth Sky, Prompt of the night, Settings, About. Bottom
  right: DRAW (56 px round, becomes DONE once a star is picked); UNDO (48 px) appears to its left while drawing. Bottom left
  empty. The first ever boot shows three lines over the sky: "This is your sky, right now." "Tap a star, then another." "Name
  what you made and the sky will tell you its story." and a GOT IT.
- **Name sheet.** Slides up over the sky: the name field (system keyboard), the dice (48 px), SAVE (56 px). After SAVE the
  parchment grows under it and the myth types. ANOTHER (48 px, up to three) and KEEP (56 px).
- **Almanac.** A list of spreads, each 88 px tall: chart thumbnail, name in small caps, date and place, the well placed month.
  Tap opens the spread: the myth, SHOW ON SKY, POSTER, SHARE, DELETE.
- **Poster.** Three layout cards (Plate says Soon until P3 lands) and EXPORT (56 px).
- **Place and time.** Tonight: a scrubber for the hour. Birth Sky: the date, the place (search over the city list, lat and lon
  fields, Use my location), GO.
- **Settings.** Sound, Twinkle, Motion, Export almanac, Import almanac. **About.** The positioning line, the studio line
  ("Sky Wolf Studio"), the HYG credit from 3.2.

Every framed page posts `ready`; there is one page.

---

## 7. ART (what Stephen can make this month; the app never waits on it)

Four sheets, paste ready prompts in `plans/asterism/ART-PACK-ASTERISM.md` (Fable puts a copy in 012Assets as
`Asterism — Art Pack`). Only the plate frame changes what a player sees at export; the rest are quiet upgrades.

| File Stephen delivers | Used for | Delivered | In game |
|---|---|---|---|
| `plate-frame.png` | the Plate poster border, empty centre | 4:5 | `art/plate-frame.png` 1200x1500 (host resizes over 1600), drawn at 2048x2560 |
| `parchment.png` | the myth sheet and the almanac spread, tiled at 20 percent | 1:1 | `art/parchment.jpg` 1024x1024 q75 |
| `hills.png` | the ground silhouette strip, keyed from white | wide | `art/hills.png` 1600x400 with alpha, made by Fable from the drop |
| `icon-mark.png` | PWA icon and favicon, if better than the drawn one | 1:1 | 512, 192, maskable 512 |

`ART_ASSETS.md` in the game folder lists the four paths the code reads (each behind an `onerror` that leaves the drawn
version alone).

---

## 8. LISTING ON THE ARCADE (Fable does the portal edit; the night makes every line true first)

```
{nm:"Asterism", ds:"The real night sky over your head, right now. Join the stars into a shape of your own, name it, and read the myth the sky writes for it.", cat:"creative", url:"/satellites/asterism/?v=<stamp>", ic:"✨", thumb:"/portal-assets/thumbs/asterism.png", beta:true, fresh:true}
```

Must be true first: `docs/thumb.png` under 150 KB; the live URL answers with the stamp; `tools/check.js` prints ALL GATES
PASSED; `test/draw.mjs` passed with real pointers; the About sheet carries the HYG credit; the shots were opened.

---

## 9. PITFALLS (studio scars that apply here, learn them free)

- Everything in `plans/fathom/HANDOFF-FATHOM.md` section 9 applies (probes that cannot fail, `el.click()`, `canvas.width =`,
  two tabs, bounded loops, `pointercancel`, headless taps, contention, `?v=` on imports, born hidden classes, seeing art,
  disk).
- A sign error in the hour angle puts the whole sky mirrored east to west and every star still looks plausible. The Vega
  azimuth assertion (96.75, east of south) exists for this.
- `Date` in a browser is local; every ASTRO call takes UTC milliseconds. Build the JD from `Date.UTC` or `getTime()`, never
  from `getHours()`.
- `atan2` argument order. The azimuth formula in section 4 is written with `y` first.
- Degrees and radians: keep ASTRO in degrees at its edges and radians only inside a function, and assert Polaris every time
  you touch it.
- The typewriter and the twinkle are both timers; a re-render storm comes from either calling the other. The star layer is
  redrawn on view or time change only; the typewriter touches DOM text only.
- The design says stories are "a gift from the app, not homework". A myth that names the wrong star, or names "the brightest
  star" without its name when it has one, breaks the gift. The gate asserts the name.
- A generated name like "The Door Ajar" is the design's taste. "Space Dog" typed by a nine year old is the player's. The name
  field never rejects, never title cases, never trims to fit; the poster wraps.
- Nothing personal in a share link but what the player put there. The link carries the place at city precision (two decimals)
  and never the device's raw GPS reading.

---

## 10. DECISION RIGHTS AND OPEN QUESTIONS

The design's four open questions take these answers tonight:

1. **Name: ASTERISM.** Stephen's folder and title. Skywright, Starlore and The Almanac stay in the morning report as his call.
2. **Ghosted official 88: off, and not built.** Section 3.4.
3. **Font: the system stack.** Section 3.8. Stephen decides with a poster in hand.
4. **The six anchor myths: Stephen and the other tester's, later.** Section 3.12. The corpus is yours tonight.

Yours without asking: the colours inside the palette, the exact size curve, the grammar's structure inside the counts, the city
list, the 30 prompts, the drawn ornament.

Stephen's, never guessed: price, store, any name change, the licence question in 3.2 (whether the separate data file satisfies
share alike, or whether he wants a lawyer's read before a paid store), the poster print on demand link, anything with money.

---

## 11. STEPHEN ONLY

The six anchor myths with the other tester (any time; they drop into `data/anchors.json` and the grammar prefers them). The licence read
(3.2) before Asterism goes on a paid store. The four art sheets. The phone test after listing: draw the Summer Triangle from the
porch, name it, read the myth, export a poster, open the share link on the tester's phone.

---

## 12. HONEST SIZING

One Opus on two cores. P0 about 1.5 h, P1 about 2.5 h, P2 about 2.5 h, P3 about 2 h: about 8.5 hours to the end of P3, so a
full night and a bit. Expect 4,500 to 5,500 lines plus the corpus. **Where a single night stops well:** the end of P2 step 4 is
a complete product (a real sky, your constellations, a myth, an almanac, a poster, a link); Birth Sky, the moon and the plate are
gifts on top. If the clock says P2 cannot finish, finish P2 steps 1 and 2 (the myth and the almanac) and the myth gate, and leave
the poster and the link for the next session; a sky with a myth and no poster is honest, a poster with no myth is a toy.

---

## 13. EVIDENCE LEDGER (fill in place, with commands and their real output, most recent last)

### P0 step 1, the gate that fails (2026-09-05)

```
$ node satellites/asterism/tools/check.js
astro           FAIL  0s

================================================================

--- astro (wanted: ASTERISM TEST OK) ---

Error: Cannot find module '/workspaces/lucid-winds/satellites/asterism/sim.js'
    at Module._resolveFilename (node:internal/modules/cjs/loader:1456:15)

1 GATE FAILED
```


---

### P0 steps 2 and 4, the astronomy with published answers (2026-09-05)

```
$ node satellites/asterism/tools/check.js
astro           pass  0s
myth            pass  3s

ALL GATES PASSED

$ node sim.js --test
PASSED 97 / FAILED 0   (total 97)
ASTERISM TEST OK

$ node sim.js --myth=5000
5000 myths: 5000 distinct, 67 to 116 words
ASTERISM MYTH OK
```

**Both watched to fail.**

```
$ (the sign of the longitude term flipped in lstHours)
FAIL  local sidereal time is Greenwich plus the longitude in hours   [expected about 13.164, got 0.2307]
FAIL  and east of Greenwich it runs ahead   [expected about 19.697375, got 17.697375]
FAIL  local sidereal time at Columbus on 2026-07-15 04:00 UT   [expected about 18.002, got 5.0684]
FAIL  Vega is 82.78 degrees up   [expected about 82.78, got -8.406]
FAIL  and 96.75 degrees round from north, east of south   [expected about 96.75, got 341.91]
FAIL  which puts it east of the meridian, not west

$ (a dash put into one ORIGIN_OPEN fragment)
FAIL  no dash, no exclamation point and no always, never or forever in the corpus
      [dash in ORIGIN_OPEN: Long before the lighthouse - before any of it,]
```

**What the gates caught before any of it was drawn.**

1. `unproject` was out by 38 degrees at the edge of a 90 degree field. The forward map uses
   `k = 1 / (1 + cos c)`, which is the standard `2R` stereographic form with R a half, so the inverse
   is `c = 2 atan(rho)`; the textbook R = 1 version, `c = 2 atan(rho / 2)`, was in there. Nothing else
   would have shown it: every star still lands somewhere plausible, and only a tap would have been
   wrong, silently, forever.
2. Four whole SHAPE lists read as unreachable because the myth gate matched a fragment by the text
   before its first slot, and those fragments START with `{N}`. The gate matches the longest literal
   run now. A gate that says a correct corpus is broken teaches you to ignore it just as fast as one
   that cannot fail.
3. Reading the myths, not the counters, found two things no counter would: a copper kettle that kept
   the mice honest for eleven years (a loop drew its noun from creatures and its deed from vessels,
   so the two are now separate archetypes with separate deeds), and star counts printed as digits,
   which reads as a receipt rather than as a myth.
4. The reachability check is now SKIPPED below 2000 seeds and says so. At 300 seeds a twelve fragment
   list legitimately misses one and the gate went red on correct code.

### The sky, for a human to check against a planetarium app

```
$ node sim.js --sky=39.96,-83,2026-07-15T04:00:00Z
the sky from 39.96, -83.00 at 2026-07-15T04:00:00Z
JD 2461236.66667   LST 18.0018 h   sun altitude -24.4
moon: phase 0.029 (1 percent lit)  alt -19.4  az 324.5

869 stars above the horizon. The twenty brightest:
  name                 mag     alt      az
  Arcturus             -0.05    37.9   263.7
  Vega                  0.03    82.8    96.4
  Altair                0.76    50.3   134.0
  Spica                 0.98     8.5   247.6
  Antares               1.06    20.3   201.6
  Deneb                 1.25    60.2    66.3
  Shaula                1.62    12.7   185.4
  Alioth                1.76    39.2   315.4
  Mirfak                1.79     6.1    24.1
  Kaus Australis        1.79    15.4   174.9
  Dubhe                 1.81    28.5   328.5
  Alkaid                1.85    45.5   304.0
  Sargas                1.86     6.9   184.2
  Polaris               1.97    39.5     0.8
  Nunki                 2.05    22.5   166.6
  Alpheratz             2.07    16.7    65.8
  Mirach                2.07    10.8    52.2
  Kochab                2.07    49.4   342.0
  Rasalhague            2.08    62.0   193.2
  Almach                2.10     8.1    39.8
```

Read it by eye: Polaris stands due north at 39.5 degrees, which is the latitude. Vega is 82.8 degrees
up, near the zenith, in the middle of July at midnight. Arcturus is going down in the west, Antares is
low in the south, Deneb is climbing in the north east, and the moon is a day old and below the
horizon. That is the sky over Columbus on that night.

### The whole suite, green (2026-09-05, end of the run)

```
$ node satellites/asterism/tools/check.js
lint            pass  0s
astro           pass  0s
myth            pass  1s
boot            pass  2s
draw            pass  15s
almanac         pass  30s
layout          pass  52s
thumb           pass  3s

ALL GATES PASSED

$ node sim.js --test
PASSED 105 / FAILED 0   (total 105)

$ node sim.js --myth=5000
5000 myths: 5000 distinct, 67 to 116 words
ASTERISM MYTH OK
```

### Every gate watched to fail

```
$ (the sign of the longitude term flipped)          6 red lines, including
FAIL  Vega is 82.78 degrees up   [expected about 82.78, got -8.406]
FAIL  and 96.75 degrees round from north, east of south   [expected about 96.75, got 341.91]

$ (a dash in one ORIGIN_OPEN fragment)
FAIL  no dash, no exclamation point and no always, never or forever in the corpus

$ (PICK_PX at 2)
FAIL  three real taps made three stars (0)
FAIL  and they are Vega, Deneb and Altair: []

$ (the prompt card taking pointer events again)
FAIL  a tap on Deneb lands on the sky and not on the card (promptCard)

$ (.btn.small at 40 px)                             90 red lines across three widths

$ (the .row rule removed)
FAIL  375x667  nothing hangs off the side of its sheet: btnLayMin by 318 px

$ (the city list back to a max height only)
FAIL  320x568  a city in the list is 48 px tall and reachable

$ (the share link carrying a raw GPS reading)
FAIL  and the place at city precision: [39.960371,-83.000229]
FAIL  and no reading sharper than two decimals of a degree: 39.960371, -83.000229

$ (the poster at half size)
FAIL  at 2048 by 2560: 1024 by 1280
```

### Nine things the gates caught that a green run would have hidden

```
1. unproject was out by 38 degrees at the edge of a 90 degree field. The forward
   map is the 2R stereographic form with R a half, so the inverse is
   c = 2 atan(rho); the textbook R = 1 version was in there. Every star still
   lands somewhere plausible; only a TAP would have been wrong, silently.
2. Four whole SHAPE lists read as unreachable because the myth gate matched a
   fragment by the text before its first slot, and they START with {N}.
3. The Prompt of the Night card ate star taps: its GOT IT button sat exactly on
   Vega at 375 wide on a first ever night.
4. The city list collapsed to two pixels at 320 wide inside a flex column.
5. SHARE hung half off the right edge of the myth sheet, and THREE checks were
   blind to it: the page level scroll width, elementFromPoint after
   scrollIntoView, and my own eye until the shot was opened.
6. The draw gate tapped stars pixel perfect, so PICK_PX at 2 stayed green.
7. The draw gate tapped "empty sky" onto HIP 80883, because with five hundred
   stars on a phone a point chosen by eye is inside the pick radius of one.
8. One almanac assertion ended in `|| true`.
9. The shots tool's single shot filter skipped its own setup, so p2-myth
   photographed an empty sky.
```

### And three the eye caught that no counter would

```
1. A copper kettle that kept the mice honest for eleven years: a loop drew its
   noun from creatures and its deed from vessels. Five archetypes now.
2. Star counts printed as digits. "3 stars" is a receipt, "three stars" is a myth.
3. A sky that passed every assertion and read as five hundred pieces of
   confetti, because the magnitude to size curve was linear and almost the whole
   catalogue sits between magnitude three and five.
```

### The sky, for a human to check against a planetarium app

```
$ node sim.js --sky=39.96,-83,2026-07-15T04:00:00Z
JD 2461236.66667   LST 18.0018 h   sun altitude -24.4
moon: phase 0.029 (1 percent lit)  alt -19.4  az 324.5
869 stars above the horizon. The twenty brightest:
  Arcturus  -0.05  alt 37.9  az 263.7      Vega   0.03  alt 82.8  az  96.4
  Altair     0.76  alt 50.3  az 134.0      Spica  0.98  alt  8.5  az 247.6
  Antares    1.06  alt 20.3  az 201.6      Deneb  1.25  alt 60.2  az  66.3
  Polaris    1.97  alt 39.5  az   0.8      (the full twenty are above)
```

Polaris stands due north at 39.5 degrees, which is the latitude. Vega is near the zenith at midnight
in July. Arcturus is going down in the west, Antares is low in the south, and the moon is a day old
and below the horizon. That is the sky over Columbus on that night.

## 14. THE OVERNIGHT PROTOCOL

As `plans/fathom/HANDOFF-FATHOM.md` section 14, with `P0, P1, P2, P3` of this file and the browser gates `boot, draw,
almanac, layout`. Unchanged otherwise: never wait on a human; three honest attempts then BLOCKED, never a weakened gate; gates
one at a time, browser gates alone twice on a flake; commit and push after every green subsystem; finish the subsystem in hand
when context runs long and write SESSION STATE with file, function and step; shoot and look at night; the design is not edited,
CONFIG and DECISIONS are; nothing leaves the fence; disk.

---

## 15. THE MORNING REPORT

### Morning report, 2026-09-05

**Phases:** P0 done (`9b2b32e8`, `7356b456`), P1 done (`2bbe7198`), P2 and P3 done (`80a78bba` and the commit this
report is in). Asterism is **DONE P3**.

**Gates:** `ALL GATES PASSED`, eight of them, none skipped. `lint astro myth boot draw almanac layout thumb`. 105
assertions in `sim.js --test`, 5000 myths in `sim.js --myth`. Every gate was watched to fail and both columns are in
section 13.

**Play it:** `satellites/asterism/index.html`. It opens on the real sky over Columbus, tonight, with a prompt. Tap two
stars or more, DONE, name it or roll the dice, and the myth types itself. Menu for the almanac, Birth Sky, settings and
the About sheet with the HYG credit. From a spread: SHOW ON SKY, MAKE A POSTER, SHARE A LINK. `?t=<iso>` freezes the
clock for a gate or a shot; `?test=1` runs the assertion harness into a panel.

**The `--sky` listing** is in section 13, pasted so you can hold a phone with a planetarium app next to it. It is right.

**Look at:** these five first.
1. `docs/shots/p1-sky-mid.png` — the sky. **Wrong with it:** the Milky Way still reads as a smooth diagonal wash rather
   than a mottled river; it and the skyglow merge into one brightening across the lower half; the faint stars are all
   within a quarter pixel of each other in size, which is true and still reads slightly as texture.
2. `docs/shots/p1-draw.png` — the Summer Triangle joined. **Wrong with it:** the shape is a chain and not a closed
   triangle, because closing a loop needs a tap back on the first star and the shot did not; the star label is a gold
   caption that does not match the rest of the type; the picked stars glow the same gold as the line, so the shape reads
   as one object rather than as stars with a line between them.
3. `docs/shots/p2-myth.png` — the parchment. **Wrong with it:** the constellation is squeezed into the top third and on
   a shorter phone the sheet would cover it entirely; small caps at 1.1 rem makes a violent size jump on the first
   letter of each word; the paper's inset shadow is heavy enough to read as a drop shadow.
4. `docs/shots/p2-poster.png` — the poster preview. **Wrong with it:** at 256 px wide the myth is four pixel type, so
   the preview shows a layout rather than a poster; the toast sits under the buttons in the shot; the chart's field now
   fits the shape, which leaves the sky around it sparse.
5. `docs/thumb.png` — the arcade tile. **Wrong with it:** centring the shape pulled the horizon high, so the two dark
   hills flank it like a canyon; the Milky Way is out of frame; the upper half is empty.

**Decided without you** (all of `docs/DECISIONS.md`, these three matter most):
- *"the magnitude curve: size and brightness both fall off, hard, with a floor."* The plan's linear curve put almost the
  whole catalogue inside one pixel of size and the Summer Triangle was three more pieces of confetti.
- *"the myth corpus is 290 fragments across FIVE archetypes, not four."* A loop drew its noun from creatures and its
  deed from vessels, and a copper kettle kept the mice honest for eleven years.
- *"`unproject` uses c = 2 atan(rho)."* Out by 38 degrees at the edge of the field, and only a tap would ever have been
  wrong.

**Blocked:** none.

**For Fable:** nothing outside the fence was touched. To list it: `docs/thumb.png` goes to
`portal-assets/thumbs/asterism.png` and the card is in section 8 of this plan; every line of it is true now. Two files
were created by mistake outside the fence during the run, `test/almanac.mjs` at the repo root and (in the Fathom leg)
`test/harness.mjs` and `tools/thumb.mjs`, and all three were moved or removed the moment they were noticed.

**For Stephen:**
- **The licence.** HYG v4.4 is CC BY SA 4.0, not public domain as the design says. The catalogue ships as its own file
  with the licence inside it and the credit is in the About sheet and on every exported poster, which is the strongest
  form of the argument that the share alike attaches to the data and not to the app. Before Asterism goes on a paid
  store that wants a lawyer's read, this is the thing to read.
- **The name.** ASTERISM is what the folder and the title say. Skywright, Starlore and The Almanac are still yours.
- **The serif.** The system stack ships. The plan says the poster decides; you decide with one in your hand.
- **The six anchor myths** with the other tester. `data/anchors.json` is empty and it is labelled as theirs. The generated corpus is
  290 fragments in the studio voice and it is decent, but six by hand would change the whole register.
- **The phone checklist** once Fable lists it: draw the Summer Triangle from the porch, name it, read the myth, roll
  ANOTHER twice, export a poster, and open the share link on the tester's phone.

**Next action:** nothing in Asterism is half finished. The next session takes the next row of section 5 of the spine.


The template in `plans/fathom/HANDOFF-FATHOM.md` section 15, with this file's phases. Add one line: **the `--sky` listing**
pasted, so the morning reader can hold a phone with a planetarium app next to it.
