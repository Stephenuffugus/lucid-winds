# AIRWORTHY, decisions

Every line here is a call the plan left to the builder, taken in the smallest
reasonable way, with the reason. Dated 2026-09-06.

## The model

**The plan's model as written does not fly.** Every plane it names dives into the
floor inside a second and the phugoid the whole game is built on does not exist.
Section 5 of the plan says that if the Porpoise assertion fails the model is
wrong and not the test, so here is what changed. The full list with its numbers
is in the plan's section 13; these are the calls.

- **The pitch damping is integrated implicitly.** A paper plane's moment of
  inertia is about nine millionths, so that term alone is stiff at 120 Hz and
  explicit Euler turns the flight into Infinity inside a fifth of a second.
- **The stability term is MINUS the margin.** With a plus a stable plane
  diverges. Positive Cm is nose up, `margin = cp - cg`, and positive margin is
  stable, which is what the plan says in words and the opposite of its formula.
- **cp is 0.45 of the chord, not 0.25.** The plan's cp sits ahead of every cg the
  folds can produce, which makes every plane unstable including its Cruisers.
- **Cm0 is positive.** With the plan's minus 0.02 every plane trims to negative
  lift.
- **Positive elevator is the trailing edge UP and pitches the nose up.** This is
  what a child means by "bend the back up so it climbs", and it is the reading
  that makes the plan's own porpoise spec porpoise and its two bends of minus
  four fix it.
- **A stalled wing pushes its own nose down.** Without it a plane trimmed beyond
  its stall pitches up for ever and the porpoise is a slow loop instead of a
  swoop.
- **The drag is tripled.** The plan's numbers give a glide ratio over twenty and
  a thirty metre flight; paper is nearer seven and eight to twenty two metres,
  which is the size of a gym.
- **The wing area runs 80 to 380 square centimetres**, not 100 to 300. At the
  plan's spread a Floater flies exactly like a Cruiser and no classifier can
  tell them apart because there is nothing to tell.
- **The gentlest throw is 3 metres a second.** A wide winged floater trims below
  three, so a floor of four means every throw is at least half again its trim
  speed and it zooms and stalls.
- **The archetype thresholds come from the model.** The plan asks for a Lawn Dart
  at 35 degrees of descent and a Dart over 7 metres a second and this model
  produces neither for any fold. What separates the six is mean speed, pitch
  swing, airtime, and above all how far past the stall the nose gets: a porpoise
  reaches 62 degrees of angle of attack and a tumbler 77, while their pitch
  swings are the same to a tenth of a degree.

## The field

- **The camera scrolls sideways and holds its height.** Tracking the plane's y as
  well glues it to one spot in the frame and takes the floor out of shot, and
  then the swoop the whole game is about is invisible: six panels of a plane in
  the middle of a beige rectangle. It only rises to follow a plane about to
  leave the top, and never below the floor.
- **The gym starts you with the badly trimmed plane.** The first thing a player
  ever does is watch it porpoise and fix it, which is the design's own account
  of the sacred part.
- **A repeat throw is eight degrees at half power.** At that throw the starting
  plane porpoises and two bends of the elevator turn it into a keeper. A steeper
  throw re excites it, which is true to a real plane and is what the result
  card's line is for.
- **The flight is played back off the trace the sim already produced.** The sim
  runs the whole flight the moment you let go; the field plays it at real speed.
  A live integration would give the same answer and could drift from the trace
  that the result card and the ghost are built from.

## The workshop

- **Six creases, five of them a choice.** The last one is "press every crease
  flat", which carries only the precision bar: a real plane's last fold is not a
  decision, it is a thumbnail down a seam.
- **The precision of a plane is the MEAN of its creases**, so one bad fold does
  not ruin it and six good ones are worth something. A press in the middle of
  the bar scores one and a press at the edge scores near nothing.
- **The label on the precision bar sits above the marker's lane.** Behind it, a
  five pixel bar sweeping through a line of text makes both unreadable.
- **In landscape the workshop's chrome is a column down the side.** Stacked
  under the paper it takes 307 pixels of a 375 pixel screen and there is no
  paper left to fold. The plan calls the workshop portrait; this is what
  "landscape widens the same room" means for it.
- **The sheet is drawn top down with its creases**, and the "N of 6 creases
  pressed" label is centred over the PAPER rather than the window, because in
  landscape the window's middle is behind the chrome.
- **The preview names the archetype only after the first flight**, as the plan
  asks. Before that it shows mass, area and stability margin, which are facts
  rather than a spoiler.

## The hangar

- **A hangar card is a PLAN view, from above.** The gym draws the plane in
  profile, and in profile a wide wing and a narrow one are the same picture: a
  hangar of profiles is a row of identical grey arrowheads and the folds that
  make each plane different are exactly what you cannot see.
- **Delete asks twice** by turning into REALLY, rather than opening a dialog.
- **The names come from a list of twelve** and are handed out in order, so a
  hangar reads as a shelf of planes somebody named rather than "Plane 4".
- **A toast on a list screen comes from the top.** Anchored to the bottom it
  sits on the button at the end of the list.

## Scope

- **The wind tunnel, the courses, the medals and the rest of the sound are P3.**
  The buttons that lead to them say so rather than doing nothing.

## P3 step 1, the wind tunnel

- **A stalled wing is a barn door, and the tunnel is what found it.** Drawn
  against the same drag the plane flies on, the drag arrow SHRANK when the wing
  let go, because induced drag follows CL and CL falls in a stall. Added
  `CD_STALL` at 0.45 per radian past the stall. Swept 0.3, 0.45, 0.6, 1.2 against
  the archetype table: at 0.6 and above the starting plane tumbles instead of
  porpoising, at 0.45 every archetype still classifies and nothing that does not
  stall changes by a millimetre.
- **The starting plane's elevator came down from 6 to 4.** With post stall drag
  the swing runs deeper, and at 6 the plane the game hands you tumbles on a hard
  throw. At 4 it porpoises across the whole pull, from a timid throw to a full
  one, which is what the opening lesson needs.
- **The throw gate's bend moved from minus two to minus four** for the same
  reason. The assertion is unchanged: a trimmed porpoise becomes a keeper.
- **One sim assertion was replaced, not weakened.** "A tumbler stalls more often
  than a porpoise" tied at two against two once drag shortened both flights. The
  count never was the definition; the plan calls a tumbler two or more stalls.
  It is now two assertions: the tumbler stalls at least twice, and it pays more
  for it than a porpoise does. Both watched red.
- **The angle dial runs to 28 degrees, not the plan's 20.** The plan's own gate
  wants the lift arrow to collapse by at least half past the stall, and with the
  plan's own STALL_DROP of 2.5 the deepest stall reachable at 20 degrees is a 42
  percent drop. The dial is the cheap end to move; the coefficients are the end
  with seventy seven assertions on them.
- **The arrows are drawn against the most lift the wing can make at this wind,
  not against the plane's weight.** A tunnel run at eight metres a second makes
  a paper plane fifteen times its own weight in lift and every arrow pins at the
  top of the glass. Its weight is still marked, as a line to clear.
- **The streamlines carry a visual gain of 3.6.** A true bound vortex on a paper
  wing bends the flow about a tenth of the free stream, which on a phone is a
  picture of straight air. The gain is a magnifying glass on the real CL and the
  mapping stays monotonic, which is the plan's own law for this picture.
- Noted for later: the sim fixtures fly at 5 degrees while the field's default
  throw is 8. Both are honest, but the fixtures would describe the game the
  player plays a little better at 8.

## P3 step 2, the courses, the challenges and the medals

- **Every challenge prescribes its throw.** With a free throw the six collapse
  into two: any plane with the range throws softer until it lands on an accuracy
  mark, and a good glider wins distance and airtime both. Measured: one fold
  took gold in five of the six. With the throws set, the distance winner has a
  wing of 0.15 and the airtime winner a wing of 0.99, and no fold takes more
  than three. The sling stays free in the gym with no challenge selected.
- **A challenge's air never changes.** The plan wanted a gust seeded by the day.
  A medal earned on a still Tuesday and one earned into Friday's gust are not
  the same medal, and the thresholds in the file were measured once. The gust is
  seeded from the challenge id, so the tool and the thumb fly the same air.
- **Gold on an accuracy challenge means you hit the thing.** Taken from the
  percentile alone, gold on a desk two and a half metres wide was three and a
  half metres off it. Gold is capped at the zone's half width.
- **The marks moved to where planes actually land.** The desk was at 14.5 m and
  the middle of forty planes lands at 8.5 m from that throw. A mark nobody
  reaches is not a challenge, it is a wall. The test asserts the mark is within
  2.5 m of the median landing.
- **The ghost is your best flight on that challenge, not your last.** A ghost
  overwritten every throw is a mirror, and a mirror cannot be beaten.
- The thresholds are written by `node sim.js --medals --write` between the
  MEDALS markers. Hand editing one makes a medal mean nothing.

**D-A5 (2026-09-07, Opus) — the gust whistle is a CALL, not a control.** Design item 6, taken
out of the build slice (plan 3.4) and built now. `docs/REFERENCE.md` is the note behind it and
its finding is the reason for every rule here: almost every paper plane game in the world lets
you steer the whole flight, and in none of them does the shape of the plane survive contact with
a boost button. Airworthy's bet is that the FOLD is the game. So: one tap, once in a flight,
half a second of rising air under the plane, and nothing else. It does not steer, it adds no
speed, and it cannot rescue a wing that has already let go, because a separated wing is a barn
door and does not care what the air under it is doing. That last one is physics rather than a
rule, which is the best kind, and the lawn dart is the plane that proves it in the sim.
- **Earned:** the first silver in the gym, read off the medals rather than a flag, so a save
  carried in from before tonight opens it the moment it should.
- **Never in a challenge.** The challenges hand you the throw so that six of them ask for six
  planes (call C8), and the medal tables were measured by a tool that never whistled.
- **The sim owns it.** `fly()` takes `nudge: {t, up}` and appends a `whistle` field to a COPY of
  the air, so there is still ONE implementation of the wind and the whole flight is still a
  deterministic function of the plane, the throw, the air and the call. The page re flies from
  the moment of the tap, and every step before it is bit for bit the flight that was already on
  the screen, so the plane does not jump. That is asserted.

**D-A5b (2026-09-07, Opus) — WHISTLE_UP is 0.6 and it was MEASURED, not picked.** At the first
number, 1.5, a whistled cruiser flew 13.7 percent further, which is two and a half metres on a
seventeen metre flight and is a save rather than a nudge. Walking it: 0.4 gives 3.2 percent, 0.6
gives 5.0, 0.8 gives 6.8, 1.0 gives 8.6, 1.2 gives 10.6. Five percent is the difference between
a good throw and a very good one, which is what the reference note says it has to be. The band
asserted around it goes red in both directions, and if Stephen wants it to matter more it is one
constant and it is his.

**D-A5c (2026-09-07, Opus) — THROW IT had been sitting in the music chip's corner since it was
built, and no gate could see it.** A 190 px button centred on a 412 phone runs from 111 to 301,
and the bottom left 120 by 120 belongs to the fleet's chip. Two separate reasons nobody caught
it: the corner check scanned `#chrome button, #resultCard button, #scrTrim button` and THROW IT
is a SIBLING of the chrome rather than a child of it; and even after the selector was widened to
every button on the page the mutation stayed green, because THROW IT is only up inside a
challenge and the scan was running on a gym field where neither big button exists. The selector
is the law now and the STATE is set twice, once with THROW IT up and once with the plane in the
air. Both buttons centre in the band that starts where the chip's corner ends.

**The ladder adds folds, it never takes one away.** 2026-09-07, Director call 34,
and the shape of it is the whole decision. Every part in this workshop was already available, so a
ladder gated by medals could only work by LOCKING something a player can use today; and the
challenges are measured against reference folds that use those very parts (`nose: 'locked'`,
`wing: 0.99`, `fins: 'up'`), so locking the wrong one makes the first medal unreachable and the
ladder becomes a door with its own key behind it. **There is an assertion for exactly that**, and
it goes red naming the challenge: "gym-desk needs fins up".
Four rungs, each **flown before it was written** with `node sim.js --fly`, against the same crease
at its base value: `fins both` (yaw 1.4 against 1.0, and the most drag of any fin), `wing 0.05`
(13.45 m against 12.54, stalling a degree sooner), `noseFolds 4` (6.60 g against 5.90, margin 16.5
percent against 12.5, and ZERO stalls where three folds still had one), `dihedral 1.4` (veer 0.012
against 0.014, the straightest line in the game). A rung that flies the same as the fold above it
is a menu entry, not a part.
**A locked fold is SHOWN, not hidden**, in its own crease, at its own size, saying the feat, and a
tap on it says the feat again. A part you cannot see is not something to work towards, and a crease
that reflows the day a fold opens teaches nothing.
**A gold counts as a silver counts as a bronze.** A ladder that asked for three bronze exactly
would lock a good player out of its own rungs.
⛔ **`FOLDS` and `medalsAtLeast` both moved to where the rules are.** `FOLDS` was page data, so the
assertion that no rung steals a fold could not be written in the sim; `medalsAtLeast` read `SAVE`
directly, so what a gold is worth could not be asserted either. A count over a record is a pure
function of that record.
⛔ **`tools/dupkeys.mjs` caught me inside a minute**, twice: a second `medals` hook and a second
`shopRender` hook on `AIRWORTHY_TEST`, both legal JavaScript, both silently overriding.
⛔ **And two counts went red over a working game**: the fold gate asked each crease for exactly its
own choice count, which stopped being the number of chips the day the ladder hung an earned fold on
four of them.

**D-A6 (2026-09-08, Fable's builder) — THE DOODADS SHELF: the paperclip generalised, and the joke is
a law.** Stephen, Sep 08: "one of those little finger puppets on it or a chip clip or a bouncy ball or
other fun cool little toy gadgets, doodads, fidget, spinner ... and of course like a fidget spinner would
just wreck the plane." Design note `docs/GEAR-DOODADS-SEP08.md`. Eight rows in `DOODADS`, each
`{mass, cd0, at: {place: {cg, cm}}, line, feat}` and `derive` reads the row for the place the doodad is
at, where `CLIP_MASS`, `CLIP_CG` and `CLIP_CM` were. **The paperclip is row one with its exact old
numbers** (1 g, 0.10 chord, 0.028 nose down) and `spec.clip` kept its name for the PLACE, so a record
from before the shelf, which has no `doodad` field, reads as a paperclip and nothing anybody has flown
changes; the medal bank carries only paperclips and the read only `--medals` run matched the file's
thresholds line for line, so `--write` was not run and no reference fold moved.
**Every row was flown before its line was written** (`node sim.js --doodads`, the table is in the plan's
SESSION STATE): the penny on the nose turns the starter's Porpoise into a 12.0 m Cruiser and the Dart
into a 10.1 m Lawn Dart; the chip clip lawn darts on the nose (8.1 and 7.3 m) and tumbles on the tail;
the puppet on the tail turns the Dart into a stalling Porpoise; the ball bounces at 6.9 m and lands at
8.5 and 10.6 m; the googly eyes cost half a metre. A row that flew the same as nothing would be a
sticker and there is an assertion that says so.
**The wing cannot carry the spinner, as a number, not a flag.** `PAPER_HOLD` says how many newtons the
paper at each place can pass over the hand's half metre of travel, so a doodad has a launch speed cap
of sqrt(2 · travel · hold / mass): nothing on the shelf reaches its cap but the spinner, which leaves
the hand at 2.4 m/s with a `fold` event at t = 0 and the card saying the wing folded. At `wing: 0.4`
the Brick came down at 1.85 to 1.93 m against a two metre law, seven centimetres of margin on the worst
challenge, a gate green by luck; at 0.25 it is 1.26 to 1.48 m everywhere. **The Brick is the seventh
archetype**: inside two metres AND the wing never made half the plane's weight in lift (a cruiser
lobbed at the floor lands as close but its wing carried it, and it is not a Brick), and the first one
earns a badge line because everyone tapes the spinner on once.
**The ball's second landing is the one new mechanic**: a ground contact with a ball on the nose and a
real downward speed is a bounce at the ball's restitution (the floor keeps 0.6 of the forward speed),
once, and the second landing is the distance. The card says both.
**Unlocks are feats, never a price**: googly eyes on the first flight, band and penny at one bronze,
puppet at three, chip clip at one silver, ball at three, spinner at one gold; a gold counts as a silver
counts as a bronze. **One doodad per plane.** Where it can go is drawn on the plane as rings and a tap
on a ring moves it. **A locked doodad is a silhouette that says its feat**, like the ladder's, and its
tap says the feat again and tapes nothing on. **A shared link carries the fold; a doodad the recipient
has not earned arrives as nothing taped on**, because the shelf is the only door onto it.
⛔ **`cloneSpec` is a whitelist and it dropped the doodad** until the field was added; the round trip
gate in `test/doodads.mjs` writes a record from before the shelf into localStorage, reloads, flies,
tapes a penny on in the middle, reloads again and reads it back through the hangar's own writer.
⛔ **THROW IT on the trim sheet sat in the music chip's corner from the day the paperclip row was
built**, and so did NONE: no scan had ever run with the sheet up. `#btnTrimDone` keeps its left 106 px
clear in portrait and the layout gate now scans the corner with the sheet open.

## Call 69, the workshop pass (2026-09-15, Opus)

Fable's call: "the paper takes 540 of 915 px for one crease while the bar the thumb needs is a 60 px strip at
the bottom; '0 of 6 creases pressed' on the canvas and 'CREASE 1 OF 6' on the panel say the same thing 580 px
apart; the Locked chip's subtitle wraps to two lines while its siblings do not. One pass, half a day."

- **The bar grows with a tall screen; the paper gives up exactly that.** `#shopBar` is a tenth of the screen's
  height, from 60 to 96 px (`clamp(60px,10vh,96px)`), instead of 60 everywhere. `drawSheet` already sizes the
  paper from the panel's live top, so nothing else moves. Short phones (568 tall) and landscape stay at 60.
  The paper measured 530 px at 412 by 915 before (the "540"); the size after is in the plan's ledger. The bar's
  zone and marker stretch with it (their tops are fixed under the label, their bottoms follow the bar), so the
  marker is a taller mark to see at the press. The precision mechanic itself is untouched (his 19, taste).
- **Progress is said once, on the panel.** The canvas label "N of 6 creases pressed" is gone; it sat 575 px
  above "CREASE N OF 6" and counted something slightly different (presses, against the crease you are on).
  The panel keeps the crease number beside its question, and the bar already says when a crease is pressed
  ("pressed, 83 out of a hundred").
- **A row of chips reads as one shape.** The Locked chip's "heavier, and it stays" still wraps in a 110 px chip:
  it is not shortened (the copy is Stephen's) and not cut with an ellipsis (a cut word is worse than a wrap).
  Instead every label and every subtitle in a visual row takes the height of the tallest one in that row
  (`shopEvenChips`, after each render and on a width change), so the words start at one height across the
  row and a wrap reads as a two line row. Before, centred, the wrapped chip's label sat higher than its
  siblings'. The same holds for "Turned down" wrapping its label on crease 4.
- **Found and left, for Stephen: the menu glyph in the workshop.** `showScreen` sets `#btnMenu.hidden` off the
  field, but `.btn.icon{display:flex}` beats the hidden attribute (there is no `[hidden]` rule), so the glyph
  shows in the workshop and opens the menu. That menu holds STEADY HANDS, the one setting that matters while
  folding, so hiding it for real would take Steady Hands away from the only screen it is for. Left visible;
  whether the code's intent or the page's behaviour is right is his call.
- **Not changed:** the row's BACK duplicating the top left arrow (a call from Sep 08, still his).

## Call 61, part one: the course picker on TO THE GYM (2026-09-15, Opus)

Fable's call, in order: "a course picker on TO THE GYM (half a day); a weights crease in the workshop, coin and
a second clip, with a sim pass because CLIP_CM is what makes the lawn dart (half a day); paper stock as mass
and stiffness with every medal threshold re measured (one to two days)." This is the first of the three, built
because it is half a day and touches no price, name or saved record.

- **A row of the four courses under the big button, and the button says where it goes.** `#coursePick` holds
  one 48 px button per course in `COURSE_ORDER` (GYM, BACKYARD, CANYON, STADIUM, the course names without
  "The"); the pressed one is filled. The big button's words are built from the course's own name, so the cold
  open still reads TO THE GYM, letter for letter, and a pick reads TO THE CANYON. One row, not two: at 320 by
  568 the title had 63 px spare, and a second row would push HOW off the phone. At 320 each word gets 66 px,
  so the row closes its letter spacing (.72 rem, over the .7 floor) rather than wrapping.
- **Every free way onto the field honours the pick** (the big button, FLY THIS ONE in the hangar, FLY IT in the
  tunnel, a fold saved out of the workshop). A challenge still flies its own course.
- **The pick is kept for the visit and not saved.** A saved field is a change to the record, and "the gym on a
  cold open" is what the button has always promised. One line to reverse: write `G.pickCourse` into
  `SETTINGS` and read it back in `loadSave`.
- **Free air stays free.** A free throw on a course flies that course's own fields and no challenge gust
  (`courseAir(course, null)`, as the whistle already did), so the stadium's swirl is there and nothing else.
- **Found on the way and fixed:** the line under a flight said "the banners" for every course but the yard,
  so a canyon throw would have gone "through all of the banners". Each course now names its gates in the
  SIM (`gates: 'the arches'`, `'the rings'`), and the sim asserts every course names its own.
- **Not built here:** the weights crease (next) and paper stock (after B1 to B5).

## Call 61, part two: the weight crease (2026-09-15, Opus)

Fable's call: "a weights crease in the workshop, coin and a second clip, with a sim pass because CLIP_CM is what
makes the lawn dart (half a day)". Written before the Sep 08 doodads shelf, which since carries the Paperclip and
the Penny ("a heavier clip", docs/GEAR-DOODADS-SEP08.md) on the TRIM sheet after a throw. Built as the smallest
reading of the call on top of what exists:

- **The weight is chosen on the last crease, not a seventh one.** "Press every crease flat" becomes "Anything on
  the nose? Then press it all flat.", with Nothing, A paperclip and A penny. A seventh crease would add a
  seventh precision press (the plane's precision is the average of the presses, so every plane folded after
  would fly a little differently) and move every "of 6" in the game and its gates. One line to reverse: take
  `weight`, `choices` and `earned` off the `press` entry.
- **The coin and the second clip are the shelf's Penny and Paperclip,** the same rows, the same numbers, the
  same feat (the penny opens on a bronze, a locked silhouette until then, as the ladder does). No new doodad row,
  so no bank re measure: the reference folds carry `clip: 'none'` and the medals are untouched.
- **It writes the two fields the shelf writes** (`doodad`, `clip`) through `weightOnto`, and starts on Nothing so
  it never stands between a fold and SAVE IT. A plane arriving by link with a doodad the workshop does not offer
  (a ball, a puppet on the tail) is left as it came (`weightOf` answers null).
- **The sim pass, flown before a law was written** (`node sim.js --fly`, angle 8, power 0.5): the starter is a
  Porpoise bare (margin 4.8) and with the paperclip (14.8), a Cruiser with the penny (18.8); a pointed twice
  folded plane is a Porpoise bare and a Lawn Dart with the paperclip alone (Cm 0.028, the CLIP_CM line), and with
  the penny. The suite asserts the order of the margins and both lessons.
- **A count law moved with the shape:** `test/fold.mjs` "five of them are a choice" is six now; the reason is
  written beside it.

## The workshop points at the next thing to touch (2026-12-03, the ten second rule, paper four)

- **What a stranger met.** From a cleared save at 390x844 the main road passes: TO THE GYM is the big blue button,
  the gym opens on a starter plane with the dashed pull coach drawn at it, a clumsy pull flies 11 m about five seconds
  in, and the card names the flight and says how to trim it. No change there. The Workshop road failed: on crease 1
  the blue NEXT looked like the thing to press, a stranger who pressed the crease bar and then NEXT got "Pick one, then
  press the crease." and stayed on crease 1 for fifty seconds (the bar stops after one press, the choice was never
  made, and nothing said which).
- **The change.** In `shopRender`: while a crease has choices and none is picked, the choice chips pulse
  (`#shopChips.want`); once picked, the bar pulses until it is pressed (`#shopBar.want`); NEXT stays plain paper
  (`#btnShopNext.wait`) until `shopReady()`. Reduced motion gets a still ring. Nothing about the folds, the scoring or
  the save moved. This is the director's guess ("point at the first fold") in the Workshop only: the gym needed no
  change, and the plane already flies at the end of a badly folded workshop (8.6 to 23.2 m in the gate below).
- **The gate.** `test/firstminute.mjs`: ten clumsy strangers from a cleared save go to THE WORKSHOP, touch whatever
  glows 20 to 30 percent off its centre, press each crease 20 to 30 percent of the bar off the middle, pull back 20 to
  30 percent off the coach, and must fly more than three metres inside sixty seconds. First run: ten of ten, landed at
  11.6 to 14.1 s, 8.6 to 23.2 m.
- **Still weak, not changed:** the title is a menu of seven buttons with no plane on it; the goal (a plane that flies
  far) is shown one tap later, in the gym.

## Plain words before the Workshop (2026-12-09, the tester's first corner throw)

The tester's first throw as a corner game: "a pull-back-and-let-go throw flew 12.1 m and gave a clear result card.
Good first throw", and one fault: "the top line reads 'elev 4 up · 4.5 g' and the result says 'glide 8 degrees'".

- **What a new player is shown before the Workshop** (cleared save, by touch at 390x844 and 360x640, three throws of
  the starting plane; the words as the page said them):
  - the top line, on every field screen: `Not flown yet / pull back and let go · elev 4 up · 4.5 g`; in the air
    `In the air / 1.6 m out, 1.6 m up · elev 4 up · 4.5 g`; landed `The Tumbler / best 11.9 m · elev 4 up · 4.5 g`.
    "elev" is an abbreviation and a flying word, "4 up" is an angle in degrees, "g" is a unit abbreviation. At both
    sizes the line wraps to a third row that begins with a dot.
  - the result card: `It stalls, drops, catches, stalls again. Too much wing behind the weight.` (a flying word),
    `Up, over, down, up again. Bend the elevators down a hair.` (a flying word), and under it
    `11.9 m in 4.2 s, 2 stalls, glide 8 degrees` (units, a flying word, an angle). With the bouncy ball:
    `Down at 3.2 m, up, and down again at 5.4 m.` (two numbers).
  - in a challenge the top line carries the same `elev · g`, and the card the challenge's own score (`3.2 s`,
    `0.42 m from the middle`, `Bronze wants 8 m`), which is the challenge and is left as it is.
- **Met before the Workshop but not in the two places, so left as they are:** the aim line's label while the thumb
  pulls (`23 degrees`, the throw); the result card's TRIM button and the trim sheet behind it (`Elevator 4 up`,
  `Aileron straight`); HOW behind MORE (`Bend the elevators a hair`); the wind tunnel behind MORE (rows of the form `Glide 4.1 to 1`,
  `Stalls at 14.2 deg`, `Loading 4 g`, and `TRIMMED ANGLE`); the floor's ruler (`5 m`).
- **The change.** Until the Workshop has been opened once, the top line is the plane in words on a row of its own
  (`Not flown yet / pull back and let go / nose a little up · light paper`) and a free flight's card keeps one number,
  the distance (`11.8 m, in the air a good while. A gentle glide down, with dips on the way.`). The porpoise line is
  `Up, over, down, up again. Tap TRIM and bend the back of the wings down a hair.` and the tumbler's
  `It hangs, drops, catches, hangs again. Too much wing behind the weight.`; the ball says
  `It hit the floor, bounced up, and came down again.` The names (The Porpoise, The Tumbler) stay.
- **What "opened" means.** `SAVE.seen.shop`, set the first time `shopStart` runs (THE WORKSHOP, or a shared plane's
  link, which opens it). A save from before today has no such flag, so a save that holds a plane on the shelf, or
  whose shelf counter is past one (a plane was folded and later deleted), counts as opened: a returning player who
  has folded a plane sees exactly the old lines. A returning player who opened the Workshop and never finished a plane
  sees the plain words until the next time they open it. No version step: `seen` has always been a free bag.
- **The bands** (each word is one number's, fixed, written in `noseWords`, `weightWords`, `airWords`, `glideWords`,
  `dipWords`, picked off the sim's own flights of the starting plane and the six archetype folds, 1,463 throws):

  | Number | Band | Words |
  |---|---|---|
  | elevator, as the trim sheet sets it | 0 / 1 to 2 / 3 to 5 / 6 to 8 / 9 to 12, up or down | nose level / a hair / a little / (none) / way, then up or down: `nose a little up` |
  | weight, grams | under 5.5 / 5.5 to 8 / 8 to 15 / 15 and over | light paper / a bit heavy / heavy / very heavy |
  | seconds in the air | under 1.5 / 1.5 to 3 / 3 to 4.5 / 4.5 and over | down in a blink / in the air a short while / a good while / a long, long while |
  | the whole flight's slope, degrees | under 6 / 6 to 10 / 10 to 15 / 15 to 25 / 25 and over | a long flat glide / a gentle glide down / a steep glide down / a dive for the floor / a steep drop to the floor |
  | stalls | 0 / 1 / 2 to 3 / 4 and over | (nothing) / with a dip on the way / with dips on the way / dipping all the way |

  Why these: a bare sheet with one nose fold is 4.5 g and folds and a locked nose reach 6.5, a doodad up to 49.5; the
  lawn dart is down in about 1.1 s, a cruiser about 2.6, a floater 4.4; the slope is measured from a hand at 1.6 m
  to the floor, so 6 degrees is about 15 m and 25 degrees about 3.4 m, and flatter is always farther; the starting
  plane stalls once or twice on almost every throw, which is why the dip words have three rungs above none.
- **"A better throw never reads worse", per thing said.** Farther (a flatter slope) never reads a worse glide word,
  longer in the air never a shorter time word, fewer stalls never more dips. A throw that went farther and stalled
  more says both, because both are true and the stalls are the thing the trim fixes. `test/throw.mjs` walks each
  ladder end to end through the page and fails if a rung is skipped, unknown or out of order, and throws the same
  throw twice and wants the same card word for word.
- **Left as it was, on purpose:** the live readout in the air (`3.9 m out, 3.3 m up`) is how far and how high, in
  metres like the card's one number; challenge cards and the challenge's line on top (`gold at 12 m`) are the
  challenge's score; the aim line's `23 degrees` is the throw. These were not mine to change and are the owner's
  call (NOTES of job 311).

## Three rows, no lone word, no angle (2026-12-09, job 320, the director's ruling on job 311)

- **The top line is never taller than it was.** Job 311's plain top line was four rows (`The Tumbler / best 11.9 m /
  nose a little up · / light paper`) where main's was three, and at 390 x 844 "light paper" sat on the gym's roof line.
  Before the Workshop the paper's weight is now not said at all (a new player has one paper; "light paper" told them
  nothing), so the plain top line is three fixed rows: the name, the line, the nose (`The Tumbler / best 11.9 m /
  nose a little up`). `weightWords` is gone. Once the Workshop has been opened the line is main's, `elev 4 up · 4.5 g`.
- **The roof never cuts the readout.** At 360 x 640 the gym's roof line is drawn at about 60 px and the readout's
  third row runs from 57 to 77, so the line went through its letters, on main as well. `fitCanvas` now measures the
  bottom of the readout's third row once per fit (portrait only) and the roof is drawn no higher than 4 px under it.
  At 390 x 844 the roof was already under the third row and does not move; in landscape nothing changes.
- **No card ends on one word alone.** "A steep drop to the floor, with a dip on the way." was 312 px of the 311 px
  card at 390 and left "way." alone on its last row. The rungs are shorter now, same bands, same order:
  slope `a long flat glide / a gentle glide down / a steep glide down / a dive for the floor / a steep drop`;
  stalls `(nothing) / with one dip / with some dips / with lots of dips`; the ball `It bounced on the floor, then
  landed.` (it can bounce more than once, so no "once"). The longest sentence the two ladders make is about 250 px in
  the widest font a test box draws, and the card holds 285 at 360. Belt and braces: before the Workshop every
  sentence the card says (the archetype line too) holds its last two words together with a no-break space
  (`keepTwo`), so a phone with a wider font breaks one word earlier instead of leaving one alone. Every combination
  was walked on the page at 360 and 390 (job 320 NOTES). A returning player's card is main's, unchanged.
- **The two places job 311 left, the director's ruling, both only until the Workshop has been opened once.**
  (a) While pulling back the aim line under the meter said `23 degrees`; now it says how the throw points, from fixed
  bands of the same rounded angle (the arm reaches 10 down to 40 up): 3 or more down `aimed low`, 2 down to 4 up
  `aimed level`, 5 to 24 up `aimed up`, 25 and over `aimed high` (`aimWords`). The arrow is unchanged.
  (b) The trim sheet's labels say what is bent and what it does: `Elevator` is `Back of the wings`, `Aileron` is
  `Turn`. The values keep their number with up or down (left or right), `4 up`, `straight`, because that number is
  what the thumb moves. A returning player (a plane on the shelf, or the Workshop opened) sees `23 degrees`,
  `Elevator` and `Aileron` as on main. The Workshop's own dials are not touched.

## The plane first (2026-12-10, job 348, a stranger's first ten seconds)

- **The title shows the plane and says the game.** A stranger saw "AIRWORTHY / Every crease counts." over pale rays
  and three buttons, and no plane. The title now draws the starting plane with the game's own plan view
  (`drawTitlePlane` calls `drawPlanView`: its ink, paper and crease blue), still, 200 x 120, and says
  "Fold a paper plane and throw it far." in ink (eight words). "Every crease counts." stays under it. Nothing moves.
- **The gym's plane wears an ink rim until the first pull** (`planeHint`, passed to `drawPlaneAt` as `bold`): a slow
  breath of about three seconds, or a steady rim under Reduce motion. Never once a plane has flown, never in a
  challenge, gone at the first pull. Only the home plane before a first pull takes the branch.
- **Before any plane has flown the top line says only "Pull back and let go"**, one row, in ink (10.7 to 1).
  `SAVE.seen.flown` decides, so a returning player sees the three rows of job 320 as before.
- **The challenges' BACK is at the top on a sticky paper band** (was at the foot of eleven cards); each card's lines
  are 13 px (were 11.8), pencil on the card at 5.1 to 1.
- **The result card says "Your best throw yet." when a throw beats the last best, and only then.** A free throw beats
  the best at this place this visit (the first throw there beats nothing); a challenge beats its saved score.
- **Not done: "How to play" on the title.** `test/layout.mjs` asserts the title holds three doors and MORE and fits
  320 x 568; a fifth button fails both, and that test is not one of the files this branch may change. How stays under
  MORE. A later pass that may touch layout.mjs can add it (and must find 4 px at 320 x 568).
