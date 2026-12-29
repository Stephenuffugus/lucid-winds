LEFT FOR THE TESTS: the commit that raised the stamp to 20261229c, 6 pictures and a five frame strip of the crash, HOW.md
FAULTS LEFT: no real phone has run it; the four heaviest moments and the sideways crash have not been seen in a picture; the cost numbers below are worked out from the code, not read from the renderer; the second Next piece is small; no person has listened to the sound.

**The game in one sentence:** spin a small round world under falling lands, close a band right round it, and bury the other world until it drops into the star.

**Deepen, not redo.** The idea and the rules stand. This pass is about the thumb, the cost of a frame, and five faults of framing.

## What was dull or wrong, and what it is now
- The planet turned a step after the finger. It now moves with the finger from the first pixels and settles on the outline.
- A press while a piece landed was lost. Turn, Hold and Drop are now kept for the next piece.
- A wide piece covered the rival, and sideways the rival was cut off. Every layout now keeps its own clear place for the rival.
- Falling blocks were plain. They now carry the land they will become, and the outline sits on the exact cells they will fill, on a slope block by block.
- After a few careless pieces no band could be closed any more. Each block of a piece now drops to the ground of its own column, so every gap can always be filled. In scripted play the best band had a gap nothing could reach on 24 percent of a beginner's boards before, and on none after.
- The outline turns gold when the drop will close a band.
- A piece that would be crushed gave no warning. Its outline is now red with a cross, with one short line of words.
- The crash was small, over an empty screen. The camera now flies to the star, the lost world goes once round it with a burning tail, and the winner stays whole at the upper left.
- Hold and Next now sit level.

## The thumb, measured by scripted touches (`node test/shots.mjs <dir> touch`), not by a hand
| What was tried | What happened |
|---|---|
| slow finger, 30 px in 30 frames | 1 step, never more than 0.7 degrees in one frame (a step is about 22) |
| let go | settled within 40 frames |
| quick swipe, 110 px in two moves | 3 steps |
| finger leaves just past half way | the step is kept |
| tap that slips 11 px | still turns the piece |
| out 18 px and back | no turn, no step |
| any drag | never turns the piece |
| Drop with the finger 47 percent into the next step | lands on the outline shown |
| Turn and Drop pressed while the last piece lands | both used on the next piece |
| 260 random drops, all 96 squares used | 0 landed off the outline |
| two thumbs at once, one lifted first | 2 steps each, no turns |

All these numbers live in `FEEL` in `game.js`.

## The cost of a frame, worked out by hand from the code
Not measured: the browser run that would have read these from the renderer was not made. Treat them as estimates.
| | before | after |
|---|---|---|
| draw calls, World | about 134 | about 55 to 61 |
| draw calls, Giant | about 170 | about 70 |
| draw calls, two players | about 268 | about 122 |
| block triangles, World six layers high | about 100k | about 34k |
| pixels, 412x915 phone at sharpness 2 | 1.51 million | 1.51 million |
| pixels, 1200x900 screen at sharpness 2 | 4.3 million | 1.6 million at most |

What paid most: block shapes merged by symmetry, one mesh for the falling piece, buried blocks left out, and shadows from the player's own world only.

**Quality steps.** 14 steps of about 8 percent of the pixels, down only during a match, at most one back up between matches. In a simulation of the stepping alone, a fast screen stayed at 0, a slow 1200x900 screen settled between 9 and 12, and a screen held up by its processor got its pixels back at the next match. The first two versions wrongly gave up on the slow screen; the last step now decides.

**To read it on a phone:** add `?fps=1` for frames a second, the worst second, the quality step, draw calls, triangles and pixels. Add `&worst=tall`, `giant`, `meteors` or `two` to start in a heavy moment.

## Saves
One key, `deorbit.v1`: wins, sound, invert, rival, N, best, taught, firstBand. An old save was opened and kept its wins, size and sound. No look setting is saved, so nothing old can hide the new look.

## Addresses
`stalecheck: 0 styles, pictures or fonts and 0 scripts or data files changed under an old address` (run on 335464133; only drawing and layout numbers changed after it, under the same new stamp, which no phone has seen).
