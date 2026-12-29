LEFT FOR THE TESTS: the last commit on this branch, 7 pictures, HOW.md
FAULTS LEFT: a drawn frame asks about a quarter more work of the processor than before in a software renderer (459 against 373 ms, fewer draws), and no real phone has run it; no person has listened to the sound; bright cracks look grainy right at the rim of the core; the flame tongues on the star look thin up close; a pale patch of gas sits low at the right edge upright; the big tree on a far world looks large for it.

**The game in one sentence:** spin a small round world under falling lands, close a band right round it, and bury the other world until it drops into the star.

**Deepen, not redo.** The idea and the rules stand. The first pass was about the thumb, the cost of a frame and the framing, the second gave every land, meteor and rival a modelled shape. This third one makes the planet a world, not a grid with toys on it. The rules were not touched.

## The world pass: what was dull or wrong, and what it is now
- Every block stood alone, so a full planet read as tiles. Blocks of one land now grow into one country with a shared edge, a beach or lip where it ends, and a dark groove where another land begins. A cell can still be counted at the landing place and in a band nearly full.
- The bare core was a flat glowing grid. It is now dark cooled plates with molten cracks between them, so an empty cell is the darkest thing on the ball and a gap reads in one look.
- There was no air. A few slow clouds now drift above the tallest land with soft shadows under them. They fade out over the landing place.
- Everything was lit apart. One light now falls on blocks, pieces, core and rivals alike.
- The star was a soft ball. It is now alight plates with short tongues of flame, and it boils when the camera comes close. A lost world leaves a wound in it, above the result.
- The sky was empty upright. A river of gas lies behind the worlds, dim behind the words.
- In a two player match the lower planet covered Next and Hold, and sideways the peaks touched the dial. Both now stand clear.
- A piece low over a hill hid its own outline. The outline now shows through.
- Sideways the star was egg shaped. It is round.
- A rival far away was a jumble of tiny pieces. It now shows its lands as colours and a few large shapes.
- The wave and the igloo had one outline from above. The igloo is now a leaning iceberg.
- Far meteors were speckled stones. They are now dark rock with a hot face.
- A line of the lesson could speak while the outline was already gold. It now waits (0 of 200 tries).
- The Step sound was the quietest of all. It is now level with the bump.

## The first pass: what was dull or wrong, and what it became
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
| heavy moment | draws, last build | draws now | triangles, last build | triangles now |
|---|---|---|---|---|
| tall | 34 | 29 | 104k | 113k |
| giant | 41 | 29 | 144k | 153k |
| meteors | 36 | 31 | 86k | 91k |
| two players | 68 | 56 | 278k | 252k |

These are counts, not speed. The work inside a pixel went up: in a software renderer on a computer, a tall planet asked 459 ms of processor a frame against 373 before, mostly in the ground shader. Baking the ground's pattern into a picture and a simpler shadow were both tried and gave nothing there, so they were left out. A phone's graphics chip is a different thing; only a real phone can say. The quality steps below take pixels away if it struggles.

All the pieces on a world are one draw, and so are all its blocks.

**Quality steps.** 14 steps of about 8 percent of the pixels, down only during a match, at most one back up between matches. In a simulation of the stepping alone, a fast screen stayed at 0, a slow 1200x900 screen settled between 9 and 12, and a screen held up by its processor got its pixels back at the next match. The first two versions wrongly gave up on the slow screen; the last step now decides.

**To read it on a phone:** add `?fps=1` for frames a second, the worst second, the quality step, draw calls, triangles and pixels. Add `&worst=tall`, `giant`, `meteors` or `two` to start in a heavy moment.

## Saves
One key, `deorbit.v1`: wins, sound, invert, rival, N, best, taught, firstBand. An old save was opened and kept its wins, size and sound. No look setting is saved, so nothing old can hide the new look.

## The sound
Open the page with `?sounds=1` and press the one button: it plays every sound in turn and names it. No person has listened yet. By meter, loudest point in dB:

| step | turn | bump | hold | warn | band | orbit | land | meteor | crash |
|---|---|---|---|---|---|---|---|---|---|
| -22.8 (was -28.7) | -23.6 | -22.8 | -23.4 | -21.0 | -14.6 | -12.7 | -12.1 | -12.1 | -5.6 |

None clips.

## Addresses
`stalecheck: 0 styles, pictures or fonts and 0 scripts or data files changed under an old address (origin/main..this branch, satellites/deorbit)`
