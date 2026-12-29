LEFT FOR THE TESTS: the last commit on this branch, 7 pictures, HOW.md
FAULTS LEFT: no real phone has run it; no person has listened to the sound; the frame timing tool gave no numbers; the pieces have not been photographed alone in the game's own renderer; seen from straight above, the wave and the igloo have the same round outline and only colour parts them; the crash held sideways has not been seen in a picture; small meteors far away read as speckled stones.

**The game in one sentence:** spin a small round world under falling lands, close a band right round it, and bury the other world until it drops into the star.

**Deepen, not redo.** The idea and the rules stand. The first pass was about the thumb, the cost of a frame and the framing. This one gives every land, meteor and rival a modelled shape.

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

## The art pass: each land is known by its shape
- The lands were small drawn cones and boxes, told apart by colour only. There are now 21 modelled pieces, three for each land, and each land keeps its own outline from the side in a grey picture 30 px wide.
- Meteor blocks looked like dark lands. They are now broken rock with fire inside, in two shapes, and the flying meteor is the same rock whole, with a tail that does not break up into dots.
- The four rivals differed by name only. Each now carries its own landmark on one block of its world.
- Pieces stay inside their own block, so a gap in a nearly full band stays open to the eye. Gold rings mark the last gaps.
- The lost world used to sink into the star whole. It now comes apart block by block and burns until nothing is left.
- In a two player match the meteor words stood over the towers. They now stand clear. The second Next piece is bigger.
- The result screen no longer greys the star out.
- Everything comes in one file, read once. If that file does not arrive the old drawn pieces stay and the game plays on (tried with the file taken away: no errors).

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

## The cost of a frame, read from the renderer (412x915)
| heavy moment | draws before the art | draws now | triangles before | triangles now |
|---|---|---|---|---|
| tall | 45 | 34 | 79k | 103k |
| giant | 52 | 41 | 108k | 143k |
| meteors | 50 | 36 | 60k | 87k |
| two players | 92 | 68 | 217k | 278k |

All the pieces on a world are one draw. These are counts, not speed: how fast it runs is for a real phone to say. The timing tool was tried twice on a busy computer and gave nothing.

What paid most: block shapes merged by symmetry, one mesh for the falling piece, buried blocks left out, all toppers of a world in one draw, and shadows from the player's own world only.

**Quality steps.** 14 steps of about 8 percent of the pixels, down only during a match, at most one back up between matches. In a simulation of the stepping alone, a fast screen stayed at 0, a slow 1200x900 screen settled between 9 and 12, and a screen held up by its processor got its pixels back at the next match. The first two versions wrongly gave up on the slow screen; the last step now decides.

**To read it on a phone:** add `?fps=1` for frames a second, the worst second, the quality step, draw calls, triangles and pixels. Add `&worst=tall`, `giant`, `meteors` or `two` to start in a heavy moment.

## Saves
One key, `deorbit.v1`: wins, sound, invert, rival, N, best, taught, firstBand. An old save was opened and kept its wins, size and sound. No look setting is saved, so nothing old can hide the new look.

## The sound
Open the page with `?sounds=1` and press the one button: it plays every sound in turn and names it. By meter all twelve sound and none clips; Step is very quiet. No person has listened yet.

## Addresses
`stalecheck: 0 styles, pictures or fonts and 0 scripts or data files changed under an old address (origin/main..this branch, satellites/deorbit)`
