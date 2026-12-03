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
