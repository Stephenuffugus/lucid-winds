# WARDIAN, decisions

Every line here is a call the plan left to the builder, taken in the smallest
reasonable way, with the reason. Dated 2026-09-05 unless it says otherwise.

## The ecosystem

- **A sealed jar is a closed water loop, and the glass is the reservoir.** The day
  lifts water off the soil onto the glass; the night runs it back down the SIDES,
  so it lands in the bottom row and has to be wicked up again. Gravity down is
  0.05 of the difference per tick and the wick up is 0.030, which is why the top
  of a jar goes dry while the bottom of it never does. Without this the first
  build evaporated the whole surface inside one day and nothing grew.
- **A lid is a lid, not a weld.** `SEAL_LEAK` takes a little water off the glass
  every tick. It is the only way water leaves, and it is what makes a mist mean
  something. Nothing dies of it: the plants curl and wait.
- **Plants have roots.** Growth and dormancy read the top three rows weighted
  0.5 / 0.3 / 0.2, not the single surface cell. An afternoon does not put a fern
  to sleep; a fortnight of neglect does.
- **A fern is a crown, not a mast.** `crown` species put their whole first ring
  up from the base at once. Each plant rolls its own crown count, fan, lean and
  scale from its seed, so two ferns in one jar never share a silhouette.
- **A shed leaf grows back as a LEAF.** The replacement carries `noBranch`. It
  used to carry the parent's generation, so every shed leaf grew a whole new
  limb and two ferns filled the 400 segment budget inside a month.
- **The segment budget is counted, not flagged.** A crown pushes five segments in
  one go, and a boolean tested once let the jar overshoot `SEG_MAX` by four.

## The clock

- **One clock on the page.** Everything asks `nowMs()`. The HUD used to read
  `Date.now()` while the jar's light came from the last tick, so the chip said
  night over a noon jar. The test hook moves `nowMs` and the whole picture
  follows, which is also how the shots are taken.
- **`applyClock` is shared** by the sim tick and the view, so the light follows
  the minute while the sim still ticks every ten.

## The picture

- **The hour is a VEIL, not added light.** Night takes light away and gives back
  one small cold glow near the lid. The first version added light at every hour
  and the night jar came out paler than the noon one.
- **The soil is a curve, not a shelf.** `soilY(x)` is the ground, and plants,
  moss, props, animals and litter all ask it where they are standing.
- **Scatter needs a hash.** `(i * 137) % 719` walks a constant step in x and a
  constant step in y, so grain lands in diagonal dashes and the soil looks
  hatched. `hash01(i, salt)` fixed the soil, the gravel and the condensation.
- **`mixHex` reads its own output.** It only parsed `#rrggbb`, so a colour mixed
  twice returned NaN, canvas kept the last fill, and the moss came out black.
- **No `destination-out` for the sheen.** It erases the jar underneath and leaves
  a black slab. The sheen is a radial gradient, which feathers on every side.
- **Moss is one path per run, not one ellipse per cell.** A cushion per covered
  column reads as a caterpillar. The underside follows the ground back so there
  is no flat green shelf under it.
- **Depth in a flat jar.** Each plant carries a `z`: further back means smaller,
  standing higher on the mound, and a little colour lost to the air between,
  with a heap of soil and a contact shadow so it still touches the ground.
- **No tails on the condensation.** A drop with a line above it reads as
  something swimming. The wet is a fog band under the lid and beads on the glass.

## Scope

- **Photo, journal entries, pouch buying, weather and tilt are P2 and P3.** The
  buttons exist and say so rather than doing nothing.

**D-PL1 (2026-09-07, Opus, the polish loop) — the seal is measured now, not promised.** `draw`
has carried this game's own law in a comment since it was written: everything inside the jar is
clipped to the jar, "which is a thing a sealed jar cannot do". Every layer that draws life does
clip itself, and nothing had ever checked. `WARDIAN_TEST.outsideInk` counts the pixels in a ring
just outside the glass that are brighter than the room behind it, with two pixels of slack for
the glass's own antialiased edge. It reads zero, and the brightest thing out there is the room at
38 to 69 of 255.
⛔⛔ AND THE ASSERTION COULD NOT FAIL FOR THREE ROUNDS, in three different ways, all mine:
1. **Nothing in the jar could leak.** Measured on whatever frame the gate happened to be on,
   there were no particles alive at all, so removing the clip left it green, and so did removing
   the clip AND making the particles drift seven hundred units sideways. The jar is misted first
   now, which is the one thing in this game that throws anything loose, and the gate asserts that
   twenty six motes exist before it asserts that none of them got out.
2. **The cooldown would not clear.** The hook set `MISTED_AT` to zero, but the cooldown is
   measured against `nowMs()`, which a few hundred milliseconds after a page loads is a small
   number, so `doMist` quietly returned false. It is a large negative number now.
3. **⛔ A DUPLICATE KEY IN AN OBJECT LITERAL SILENTLY WINS.** `WARDIAN_TEST` already had a `mist`
   key below the one I added, so my hook was never called at all: `T.mist()` ran the old one,
   which only raises humidity, and the gate reported nought motes three times while looking like
   the game was at fault. Nothing in the file, the lint or the console says a word about it. The
   hook is `mistPuff` now.
With a real leak (unclipped, and a mote that drifts) it goes red at all three sizes, 47, 26 and
2 bright pixels.

**A master gain, and it is 1.0 on purpose.** 2026-09-07. Every voice in this jar
connected straight to `ac.destination`, so if an ear ever said the jar was loud there was no
number to move (Director call 41). `SFX.MASTER` is that number now. It ships at 1.0, which
changes nothing: a master that arrives together with a level change means neither can be judged.
Measured before and after, unchanged: peak 0.155, rms 0.0154, 8.1 percent above 3 kHz.
**Why the gate could not have caught it:** no measurement of ONE render can see a voice that goes
round the bus, because it sounds exactly like a voice that goes through it. `test/audio.mjs`
renders the same loudest minute TWICE, at master 1.0 and 0.5, and requires the level to halve.
Watched red both ways: with the mist and the tonk bypassing, ratio 0.936; with only the chime
bypassing, which is six events in sixty seconds and the quietest voice in the game, 0.611.

**T2.9, two animals and two found things.** 2026-09-15, Opus (HANDOFF-OPUS-SEP15 lane B7). The row
asked for a snail that leaves a drying trail on the inside of the glass, a moth that only comes out
after dusk and rests on the lid, a stone that holds the day's warmth and a shell the pillbug hides
under. The vine and the dew sprout named in the same row were already built in P2.
- **Names: Snail and Moth**, plain, as Pillbug and Glowbeetle are. The row did not name them, and a
  longer name would be a naming call.
- **The snail arrives** once the springtails have, after eight nights, on a damp floor (surface
  moisture over 0.30), so a jar nobody mists does not get one. Measured on five seeds: day 8 misted
  daily, day 9 misted every other day, none in thirty days of a weekly mist (no springtails come to
  that jar either). **She climbs** when the air is at the dew sprout's 0.70 and comes down when it is
  not, half a unit a tick. **The trail** is her last positions stamped with the tick and dropped at
  18 ticks, three hours, drawn fading, so a catch up dries it exactly as the live jar does. A knock
  on the glass does not skip her sideways.
- **The moth arrives** after the glowbeetle, on the tenth night, in the dark: a moth comes to a light.
  Day 10 on every seed misted daily or every other day. It is up in `night` only while the beetle keeps
  `dusk` and `night`; `wakes` is explicit on both now, and the view reads it from the phase at draw
  time (the beetle that glowed at four in the afternoon). At night it goes to the first beetle that is
  awake; by day it does not move and is drawn flat under the lid.
- **⛔ Found, and not changed:** a jar nobody mists gets a glowbeetle on day 4 on two seeds of five
  (4243 and 1; the clean tree before this change does the same), and so now a moth on day 10. The no
  visitors law runs seed 4242 alone. The beetle's rule is moss cover and nights, not moisture, and
  whether an unmisted jar should have one is not a builder's call.
- **The found things are not sold.** No spores, nothing in `SEED_COST`, and a law that says so. The
  stone is listed in the pouch after seven nights, the shell once a pillbug has come; TAKE puts it in
  the jar, where it moves like everything else. A fresh jar still starts with its three.
- **The warm stone** is dressing with a rule behind it: `warmthAt(hour, season)` fills through the
  light, is full at dusk and gives it back over four hours of dark, with the season moving the edges
  as `phaseOf` does. The view draws a glow and a flush from it once the light has gone. Nothing else in
  the jar reads it.
- **The shell** changes the pillbug: by day she walks to it and hides under it (two feelers show at its
  mouth), follows it when it is moved, and comes out after dark. A jar without one keeps her out.
- **Three counts became laws:** the sim's "three fauna" is "the fauna order lists every animal
  exactly once"; the layout gate's "eleven pages" is "a page for every living thing the page lists";
  and the journal gate gained "every living thing has a tell", which is how a new page cannot go
  unchecked.
- **What the shots changed, each a fault seen and not a gate's:** the resting moth was first a flat
  triangle that read as a down arrow on the glass, and is two wing lobes, a body and feelers now; the
  stone's glow at 0.34 could not be found an hour and a half after dusk, and is 0.55 with a wider
  radius, held by a boot law that is a DIFFERENTIAL (the same stone at the same hour, warm and with
  its warmth set aside: 44.5 against 26.6 red over blue an hour after dusk, equal by two in the
  morning); and the found things' lines were shortened so IN THE JAR stays on one line.
- **⛔ The journal's animal plates were blank paper, and had been since the first journal shot of
  Sep 05.** The plate is drawn from a sample jar grown for 900 ticks and framed on cell 12, and an
  animal is wherever it wandered, so springtail, pillbug and beetle drew outside the frame. Every
  animal is now posed for its own page, and only its own species (the sample jar is misted, so the
  others arrive in it too, and the first pose stacked four species on one plate). `test/layout.mjs`
  asks every plate for ink against its own empty corner; with the pose taken out it went red at all
  three sizes naming exactly those three.
- **⛔ The audio gate's peak law was a coin toss, and it is fixed at the premise, not loosened.** Red
  inside the suite on the clean tree before this change (0.175 to 0.097) and after it (0.164 to
  0.114, 0.175 to 0.101, 0.173 to 0.104), then red ALONE too (0.174 to 0.105) between passes. The
  law is a differential (one loud minute at master 1.0 and again at 0.5, the peak must halve), and a
  differential has to hold everything else the same, but the mist is white noise from `Math.random`,
  so the two renders played two different mists and compared two unrelated peaks; the rms law beside
  it averaged the noise away and read 0.500 every time, which is why only the peak flickered. The
  render now hands the mist a seeded noise (`SFX.noise = makeRNG(97)` for the render, null after), so
  both passes hear the same mist. The game's own mist is still `Math.random`. The threshold did not
  move.

## The first mist shows itself (2026-12-03, the ten second rule, paper four)

- **What a stranger met.** From a cleared save at 390x844 (at night, by the real clock): a quiet dark jar, two tufts a few
  pixels high, and a line of text. A tap did nothing visible, a sideways swipe did nothing, a swipe down made a small cluster
  of dots for a second, and twelve and thirty seconds later the plants had grown 0.00, because a tick is ten minutes.
- **A drawn hand.** `#mistHand`, a small SVG fist with one finger down in the jar's cream and ink, swipes down over the top of
  the jar on a loop from 1.2 s, with the instruction line (now also from 1.2 s, was 3.4). Both go with the first mist. It
  rides on the save's own `fresh` flag, so a jar that has been misted never shows it and nothing new is stored.
- **The first drink.** `firstDrink` / `stepDrink` / `drinkCrown`: the mist that clears `fresh` rains across the whole glass,
  each starting fern finishes its stem over 1.5 s and puts up its first ring of fronds (the same crown push `growPlant` makes
  when a stem finishes, from a seeded die of its own, `mixSeed(seed, 61)`, so `rngState` is not drawn from), and the fronds
  rise to growth 0.85 and unroll to curl 0.45 over 3 s. Real growth in the save, once per jar. The SIM block is unchanged and
  `sim.js` does not see it (it calls `mist`, not `doMist`).
- **SWIPE_PX 90 to 70.** A clumsy swipe of three quarters of the hand's length is 97 px down; with lean and a late start some
  came under 90. Seventy is still far past the 12 px a tap may wander.
- **The gate.** `test/firstminute.mjs`: ten clumsy strangers copy the hand (start 20 to 30 percent of the swipe off, length 20
  to 30 percent off, leaning up to 25 degrees, late), and each must see the hand inside ten seconds, mist on that swipe, and
  see the stems' summed growth rise by 0.4 per plant inside five seconds.

## What the jar is for (2026-12-08)

- **The line.** A fresh jar says "Keep the jar damp and new life moves in." from the first moment, and "Swipe down to mist
  it." with the drawn hand at 1.2 s. Both ride on the save's own `fresh` flag, so a jar that has been misted never shows them.
- **The count.** `#findChip`, under the day chip: "Journal: 2 of 13 met", and the next thing to look for with its pencil
  drawing and what brings it (`WORDS.next`, `nextFind`). A tap opens the journal, whose page for that thing says the same. It is
  part of the glass and not teaching, so an old jar has it too. Nothing about WHEN anything arrives changed. The two that
  keep a season are offered in it, and otherwise last.
- **The first guest.** The first mist is what brings the springtails, but a tick is ten minutes and nobody saw them come.
  When the first drink ends the jar's own `arrivals` rule is asked once, with a die of its own (`mixSeed(seed, 67)`), so the
  count goes from 2 to 3 inside the first minute. 500 fresh jars of 500. A jar left dry for a day first gets them later, as before.
- **The new ferns were dim at night and small.** The first drink brings each one to scale 1.35 and near the glass (z 0.15),
  eased, for jars misted the first time from now on (the rules read neither number), and the fronds open further (curl 0.28).
  On a jar's first sitting the starting ferns catch a little light (`LIT`), strongest at night, gone 80 s after the mist. Never saved.
