# DOOHICKEY, decisions

Every line here is a call the plan left to the builder, taken in the smallest
reasonable way, with the reason. Dated 2026-09-06 unless it says otherwise.

## The engine

- **The engine is Burr Blast's, copied whole.** The only change on the way in
  was the plan's section 3.4: `vrot` is the one place it reached for a
  transcendental, and it now goes through the Keepsies deterministic maths.
  Everything else added (a pin joint, a rope, a fan cone, buoyancy, a state
  hash) sits below it and does not touch the solver.
- **The rope's inequality is written ONCE.** An early return and a clamp say the
  same thing, and with it written twice a mutation of either half changes
  nothing and no gate can see it. The clamp alone is a complete rope.
- **`stateHash` sorts by body id.** Two players who built the same machine in a
  different order must land on the same bytes.
- **The world takes gravity as a NUMBER.** Passed a vector it reads `{x,y}` as a
  scalar and every body integrates to NaN on the first step, silently.

## The numbers that moved from the plan

- **`DOMINO_W` 10 to 8.** At the 0.55 spacing the plan's ten wide domino left a
  gap of 7.6 units and a leaning domino could not reach the next one: 67 of 100
  trials. At 8 it is 100 of 100 at all three spacings with the plan's friction
  untouched. It is also what a domino looks like.
- **The balloon's cargo, 0.5 to 0.16.** It has to be lighter than the balloon's
  spare lift, which is `(LIFT - 1) x balloonMass = 0.18`, or the pair sinks. And
  close to it, or the pair rises so fast the fan cannot steer it and the level is
  a formality.
- **"Fallen" is 20 degrees off upright, not lying flat.** In a tight row a domino
  topples onto the next one and rests at about `asin(gap / height)`, which at the
  0.55 spacing is 33 degrees. Measuring for 51 called a perfectly good cascade a
  failure.

## The levels

- **Every level was laid out against the simulator, not by eye.** The first six
  were placed by hand and five missed: a marble dropped at x=96 sails past a
  plank that spans 134 to 226. Every coordinate in `LEVELS` is where it is
  because `sim.js --solve` says the marble arrives.
- **Level 1's cascade used to run backwards.** The ramp ended high, the marble
  sailed over the row, landed in the middle of it, and the dominoes fell away
  from the bell. The marble now arrives on the floor and meets the first domino.
- **Level 2 is a seesaw BRIDGE, not a catapult.** A pinned plank in this engine
  tips and the marble rides down it; it does not fling a second marble, because
  the launch marble slides off the end rather than being thrown. A bridge over a
  pit is what the part actually does, and the pit is wider than a plank so the
  seesaw is the only way across.
- **Level 3 has no ceiling.** A balloon pressed into one loses more to friction
  than the plan's fan can push, so the level is open air: the balloon rises
  slowly and the fan blows it sideways, and where you let it go decides whether
  it reaches the bell.
- **Level 4's bell sits at the foot of the post.** With it anywhere else the
  marbles reach it on their own and the bucket is decoration. There, only the
  toppling bucket gets to it.

## The screens

- **GO stands off the board, STOP is in the top centre.** (9 Dec; GO was in the top
  centre too.) The top centre is not sky in every level: it holds the bell of The
  Fan and the Balloon, Skyward and A Breath to the Side, three bonus stars, and
  any part a player sets high. With the phone on its side the dock takes height off
  the board, so a strip of 67 px or more is free on each side of it: GO stands in
  the right one, just above the dock, 120 by 56 where that fits and narrow and
  tall where it does not. Upright it is on the drawer's front. Where there is no
  strip (a tablet, a 16:10 window), and on a zoomed board, GO steps along the edge
  when something lies under it, and only once every finger is up (`placeGo`).
  STOP stays up there: a run has no dock, so it has no strip either.
- **The tray is a dock in landscape and a wrapped block above the corner in
  portrait.** A scrolling row along the bottom scrolls straight into the bottom
  left 120 by 120, which belongs to the fleet's music chip.
- **The handles are 72 px above the part, inside the screen.** Under the
  finger is under the thumb, and a thumb hides what it is pressing. Where that
  place is taken (GO, undo, redo, the menu, a bonus star) they stand in the
  nearest clear place round the part (`handleSpot`).
- **The ghost's overlap test runs through the engine's own `collide`.** A
  bounding box says a tilted plank overlaps things it does not touch, and a
  player who is shown a red that is not true stops believing the red. Touching
  is not overlapping: the test allows 1.5 units of penetration, because a domino
  STANDS on the floor.

## Scope

- **Sound, share links, film, the sandbox, the spring pad, the switch and the
  cat are P2 and P3.** The buttons that lead to them say so rather than doing
  nothing.

**D-A4 (2026-09-07, Opus) — the portrait screen is a WORKBENCH, and the board did not pay for
it.** The levels are designed landscape and the scene is 768 by 432, so on a 412 by 915 phone
the board can only ever be a 412 by 232 band. It was a strip floating in cream: 130 px of
nothing above it, 230 below it, and 70 more under the tray. The band cannot grow. What it sits
in can, and now there are three objects instead of three margins.
- **The job card** carries the level's name, what it is for, and the part count, on the bench
  above the paper. In landscape the same element is nothing but the part count, in the same
  place it always was, so the DOM does not change shape when the phone turns.
- **The page.** The board is not a strip of graph paper in cream; it is a page lying on the
  bench with the machine's frame drawn on it. The page is full width and the grid runs across
  ALL of it, so the two blank margins above and below the board became the rest of the sheet.
- **The drawer**, sized from what is IN it: the rows are counted from the tile size and the
  width, and if the rows a drawer wants would push the board off its width bound, the drawer
  takes fewer rows and scrolls. **GO and STOP moved onto the drawer's front**, because on a 915
  tall phone the top right corner is the hardest place on the screen to reach and it was where
  the one button that starts the machine was sitting.
⛔ THE BOARD IS EXACTLY AS BIG AS THE WIDTH ALLOWS AT ALL THREE PORTRAIT SIZES, asserted, and
watched to fail with the scale multiplied by 0.82. A bench built by shrinking the thing it is a
bench for is not a bench.

**D-A4b (2026-09-07, Opus) — the drawer's front is 124 px because the music chip's corner is
120.** Scaled with the height it came out at 90 on a 667 phone and the first tile sat in the
bottom left 120 by 120 the fleet keeps for the chip, which the gate caught. The front is that
rule, not a proportion, and GO lives in it.

**D-A4c (2026-09-07, Opus) — the marble carries a ring.** It is the one thing the player is
following and it is nine pixels across on a phone, on a page full of drawn lines. The ring and
its soft halo are drawn on the PAPER, under the marble, so the eye has something bigger to
catch without the marble itself changing size, which would change the physics.

⛔ Two things the first drafts got wrong, both found by looking rather than by a gate: the first
bench was three creams four percent apart and read as one flat field, and the first page was
inset eight pixels each side so it was NARROWER than the board it was carrying and the board's
ink border ran off both edges of its own sheet.

**The cat looks asleep now, which is the level's one idea.** 2026-09-07. She was a
purple box with two ears, two FLAT eye lines, a nose and whiskers, and at the size a phone draws
her those lines read as a MOUTH: a still frame of The Cat on the Shelf said nothing about sleep at
all, and the level is entirely about her being a thing you must not wake. The thin list had said so
since Sep 06 and no gate could see it.
A sleeping cat is a CURL. Rounded body, head tucked into it, tail wrapped round the outside, eyes
closed as curves that bow the right way, a breath that is drawn and never simulated and holds still
when MOTION is off, and two z's, which is the one thing that says asleep in a still frame in a
language a six year old already reads. Awake she straightens, the eyes open, the tail lifts and the
z's go: **two silhouettes rather than two eye shapes.**
**The gate is a DIFFERENTIAL over her own patch, not a check for a curl or a z.** A gate that names
the shapes freezes the drawing; one that asks whether the two states LOOK different lets anybody
redraw her any way they like so long as sleep still reads. Asleep against awake differs over 4.7
percent of her patch; drawn identically it is 0.3.
⛔ **A floor of 6 was tried first and was ABOVE the real number**, which is a gate that goes red on
working code. It is 2.5, which sits between the two measurements.
⛔ **And two of my own probes were wrong first:** one built its own copy of the page's screen
transform out of a field that does not exist (`V.s`) and reported that the cat could not be found,
and one started the level without laying the solution, so there was no cat on the board at all: she
is a PART in the tray, not scenery. ⛔ The canvas font lint caught the z at 11 px, under the 0.7
rem law, before it ever reached a screenshot.

## T2.4, levels 13 to 19 (2026-09-15, Opus, HANDOFF-OPUS-SEP15 lane B7)

The row: "seven levels authored against `sim.js --solve` with a tracer, each with `teaches:` and a bonus star on a
sampled point of the real path; at least two use the upper board and at least one needs two parts to interact".
The drawing pass that came before the levels on the same row is not in this change (the cat was drawn Sep 07; the
spring pad, the fan's cone and the bell are still the thin list's).

- **The tracer ships** as `tools/trace.cjs`: every moving body's path, when the bell rang, each bonus touched and
  when, stars, whether an empty machine wins, and `--without=TYPE` for the teaching law. It asserts nothing;
  `sim.js --test` and `--solve` are the laws.
- **The seven, each teaching the part whose removal stops it winning:** Up to the Shelf (spring), Dominoes
  Upstairs (domino), Out From Under (balloon), Still Air (switch plate), Across the Gap (cat), A Breath to the Side
  (fan), The Long Way Round (cat again, the last, a spring's throw into the cat's bat). Six of seven use the upper
  board; every one needs two parts to interact (the spring and the plank; the spring and the dominoes; the balloon
  and the plank as a ceiling; the switch and the fan; the cat and the gap; the fan and the balloon; the spring and
  the cat). Every bonus is a point the run passes after it begins, never one a part stands on at the start.
- **Three mechanisms tried and dropped, measured, so nobody tries them again:** a seesaw as a catapult (it swings
  about twenty degrees before the floor stops it, and the resting marble rolls off the low end first); a fan
  deflecting a balloon from two hundred pixels (four pixels of drift against a bell's reach of thirty two); a
  bucket balanced on a post as a finale (its walls settle outward and it tips off by itself, the bell rang at 1.18 s
  before the marble arrived).
- **Two levels teach the cat.** The row asks each level to teach something and nothing forbids a repeat; the finale
  is the one that combines two earlier lessons, and the cat is the part that makes the spring's throw go anywhere.
  One line to reverse: take `teaches` off level 19 and it still wins.
- **Names are working names** in the voice of the first thirteen ("Up to the Shelf", "Still Air"). A name is
  Stephen's to change; the ids and the saved stars do not depend on them.
