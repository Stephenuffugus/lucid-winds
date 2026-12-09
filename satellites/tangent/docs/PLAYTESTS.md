# Tangent playtests (the Director's own words, dated)

## 2026-09-02, Stephen, on his phone

> "tangent is getting fun but needs a lot more. you should be able to slide off the
> edge so you're kind of on a timer. there's almost no instructions. everything is
> very plain and boring."

Three asks, in order:

1. **Sliding off the edge ends the run.** Today the edge does not kill. He wants the edge
   to be a real fall so that every run is on a clock the player can feel. Design call:
   fall = instant loss of the run (Jimothy style, a "FLATTENED" beat), not a bounce.
2. **Instructions.** There are almost none. Needs a how-to card on first boot and a one
   line hint on the track for the first level (what the finger does, what the goal is).
3. **Skin it.** `ART_ASSETS.md` in the game folder is the list he generates from. Then
   tuning, then the fun pass.

Answered by: the ART_ASSETS.md list (this folder's parent), and a tuning task to be
briefed after he has played Deepwell and the Aug 16 sprint games too.

## 2026-12-03, the ten second rule (a stranger, by real touch)

Judged cold at 390 x 844 from a cleared save with real touch events. The first screen is clear enough: the
orange SPIN UP is the touch, and after it Vesper, the green predicted line and "release now: clears" show the
goal and the measure. But **a TAP on Launch threw every run away**. The release swaps the bottom strip in the
same pointer event, and the click that a tap makes afterwards landed on the full width "Rebuild deck" now under
the finger: phase back to build, no outcome, every time (a short press on the throttle did the same). Only a
press longer than the phone's long press time, which makes no click, ever flew. A stranger sees the deck snap
back and decides the game is broken.

Changed: `showUI` notes when the strip changed and "Rebuild deck" refuses a click inside half a second of
appearing. Nothing else. Proof: `node test/clumsy.js` (new; taps 20 to 30 percent off and late, odd runs tap
Launch, even runs give the throttle a short press) lands on Vesper ten of ten in 8 to 12 s with no run thrown away; the same hands on the old file
(`TANGENT_HTML=...`) had runs thrown away in both tries (1 of 2 spins, and 5 of 6), landing only when a
later tap happened to escape the click. `node test/smoke.js` 163 passed.

Still wrong: Vesper is named on the build screen ("land on Vesper", "Release when the line reaches Vesper") but
is not on it until SPIN UP; the six part buttons fill the bottom and invite building before the first spin;
a miss shows a card of numbers, not a picture of where the ball went.

## 2026-12-08, the first flight (second round of the ten second rule)

The three faults above, answered. Someone with no save on the device (`newHand`, marked `tutor.hand` in the save)
opens on the deck and Vesper in one picture with a dotted way between them, one part tile (Rail), an arrow on
SPIN UP, and then an arrow on LAUNCH. The gauge, Clear deck, Erase, the part chips and the two tracks come in with
the first part placed; one more part comes in with each system cleared (rail, brake, bumper, booster, vane). No
system needs a part, so this is an order to meet them in.

**The first flight points at Launch, not at holding.** Measured: on system one a ball let go from the idle orbit
lands every time (30 of 30), a held one only in windows about a third of a second long, roughly 13 releases in
100. So the first throw is a sure one, the line is green the whole time, and holding is taught on system two by
the coach beats that were already written; the first flight does not use them up.

**A miss is drawn:** the deck, the bodies, the way the ball went, and a red arrow from its closest pass to the
target, with the side in words ("The ball went by on the left of Vesper."). And it comes sooner: whether a shot
ever arrives is known at release (same arithmetic as the line), so a miss ends a beat after the first pass that is
about as close as it will get, and not after 22 s. 210 releases over seven systems, with and without: every result and score the same, the mean
flight 5 s and not 10.

**A save from before today** opens on the screen it knew: all six tools, the gauge, the old framing, pixel for
pixel. It does get the drawn miss and the shorter wait, and the throttle no longer says "Let go to launch" when
nobody is holding it.

## 2026-12-08, system two a person can win (third round)

**Was:** holding on "Behind you" won only in moments of 0.2 to 0.45 s, once every three seconds. A hand that lets go
a quarter of a second after the line turns green grazed Kell.

**Now:** while a held shot clears, the deck's clock slows so the green line stays about 1.1 s (`linger`, `spinPace`,
`greenLasts`). Only the clock slows: the physics, the line (D2) and the scores are the same arithmetic. A wider target
alone was tried first (90 sizes, places and weights): windows of 0.7 s came only when about half of every turn won,
which leaves nothing to aim. Kell did move a little (453 to 400 away, radius 28 to 44, 6.8e6 to 3.2e6, gate 66 to 72),
so that no shot wins by falling back 15 to 21 s later. The throttle says "Keep holding", then turns green and says
"Let go now"; before, it said "Let go to launch" the whole time.

**Proof:** `node test/hold.js` turns the game's own frame loop and reads the player's seconds: 80 green moments at 60
and 30 fps and 32 waits before the hold, 0.95 to 1.17 s; a tap on Launch 0 of 30; a holder up to 0.4 s late 60 of 60
inside three tries; up to 0.4 s early OR late 54 of 60 (9 of the first 10). `sweep.js` and `solve.js` still count deck time.

**Whoever cleared the first system two keeps it** (`FIRST_MADE`, `levelAt`): a save with system two cleared (or the v3
key with 2000 or more on it, which only a clear scores) and no `tutor.two` mark opens the old one, with its record. The
mark is written with the first clear of the new one. "Start over" wipes the save and gives the new one.

Words for everyone: Rail "turns it" (was "deflects"), "Distance from the middle" and "Launch speed" on the card, and
"now: lands, gate left", which fits its panel ("release now: ..." ran out of it).

## 2026-12-09, systems three, four and five a person can win (fourth round)

**Was:** with system two mended, the wall moved to three. Held, the green line lasted 0.10 s in the middle on three, 0.13 s on four and 0.23 s on five, and some green moments won only by falling back 9 to 22 s later.

**Now:** the same `linger:1.1` on three, four and five, so the deck slows while a held shot clears. Only what had to move moved:
- **Three:** the gate went further along the held ball's own track (r 50, a -0.55 to r 82, a -1.75), so it opens once the ball is fast. The slow early shots that fell back were behind it. Ash and Orin did not move.
- **Four:** Bell 3.4e6 to 2.9e6, Wren 5.7e6 to 2.2e6, radius 28 to 40, from (-580, 170) to (-560, 80); gate r 70, a -1.15 to r 88, a -1.95. Together the two held on to nearly every ball, so shots thrown up and away came home and won. Both ways stay: the wide one under Bell, bent by it, and the tight one around it.
- **Five:** nothing moved; every shot there was already a quick one. Its line now says "Two small worlds pull from each side. Fly between them to Halo."
A crash on a slowing system says "You want Orin, not Ash. Hold until the line is green, then let go."

**Proof:** `node test/hold.js` (3, 4, 5 and 2): every green moment at 60 and 30 fps lasts 0.73 to 2.07 s, the middle one 1.10 on each; a tap on Launch 0 of 30 on each; a holder up to 0.4 s late wins inside three tries 20 of 20; up to 0.4 s early or late 54, 53 and 53 of 60 (the old build: 49, 27 and 36). The test now keeps the last half second before the first green and lets go from the frame the hand chose, instead of playing each try twice. System two reads as before: 80 moments, 0.95 to 1.17 s, 54 of 60.

**Whoever cleared the first three, four or five keeps it** (`FIRST_MADE`, marks `three`, `four`, `five`), with its record, its places and its ghost; smoke [25]. A save in the middle of three gets the new one.

**Six is left.** Its line never turns green: it stops at the Maw, because the far side is not predicted (D2). Flown for real, its winning moments are 0.07 to 0.63 s (middle 0.33). It would need the line, or only the word "clears", to look through the hole, which is the owner's call.
