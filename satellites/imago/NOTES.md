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
23. The ghost hand starts at second 6 even before the Usher arrives; it then aims at the far row of column 3, where the Usher will come.
24. `?speed=k` (1 to 8) exists only so scripted browser runs are quicker; it changes how many ticks a real second holds, never what a tick does.

## Tuning (part 5 and 6): every change and why
1. `n1.js`: the second and third Ushers moved from (1350, column 1) and (1800, column 5) to (1140, column 2) and (1800, column 3).
   Why: the bots showed that at the Usher's 103 units a tick only a column 3 Usher can reach the house before dawn; from columns 1 or 5
   the walk is 10 cells (6363 ticks). The handoff says every visitor is timed so it can reach the house by 230 s. Now all three can (the
   Sleeper is sat on three times). The cost: two Ushers inside the first minute (20 s and 38 s) instead of one.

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
