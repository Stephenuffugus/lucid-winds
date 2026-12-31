# Comeback: the look (one card per table)

## Card 1. Paint, the Van Gogh room
**One line:** you throw boomerangs across wet oil paint, on a night hill above a village, and your play finishes the picture.

**The structural change:** there is no table with a picture on it. The table IS the paint. Every surface is laid in strokes with real thickness, and the strokes run the way a throw runs there: long ones up the lanes, short stiff ones round the bumpers, big slow ones in the sky. The sky's curls are the curl of a throw. Only the subject is used (a night, a hill, a village, cypresses, wheat); every stroke comes from our own code, none from a museum photograph.

**Light:** one low warm lamp, upper left, about 29 degrees above the table, so every ridge of paint shows a lit side and a dark side. Lit colour `#ffd29a`. Shadows are blue violet from the sky fill `#aab8ea`, never grey or black. A thin wet highlight; no blur or glow over the screen.

**Colours (eight, two loud)**
| Use | Colour |
|---|---|
| Night sky, river | `#1d3f86` `#2f62ab` |
| Pale sky strokes | `#9fcbd0` |
| Wheat at night | `#a4822f` up to `#f0c552` |
| Hill and cypress | `#27503a` |
| Outline under everything thrown | `#0a1440` |
| Bare canvas | `#d2ba8e`, drawn on in charcoal `#1d1713`, worn thin by the weave |
| LOUD 1, lamp gold, at full strength only on what the thumb wants now (stars are pale straw and sunflowers a duller gold; in the stills the stars were too close to it) | `#ffc531` |
| LOUD 2, the boomerang on its way home, its trail and its ring | vermilion `#ff5426` |

**Boomerangs are the brightest things.** Each has its own colour AND its own shape: vermilion V, mint hook, ivory three blade. Each has a navy outline, a light and a dark edge, and trails wet paint of its own colour that dries out at the end. The game can have seven at once: these three shapes are drawn, pink and lime are chosen, and the other shapes are still to design.

**Line and shapes:** no line round the world, only strokes. Charcoal line only on canvas nobody has painted yet. Shapes are round, leaning and a little crooked; nothing is ruler straight but the lane walls.

**What each thing is**
- Pads: sunflowers. Open and gold with a thumb on, folded and dark without. The closing ring is one brush stroke in the boomerang's colour.
- Bumpers: turning stars; a hit throws rays of paint. Lock: the moon, with a socket each side for the boomerangs it holds.
- Doors: cottages; the windows light only when the job wants that door. Mover: a rowing boat. Slings: tied wheat. Mills: small windmills. Pins: small cypresses. Loot: drops of pigment.
- The river runs from the player up into the vortex.

**What lights:** exactly what `wants(device)` says, in lamp gold. The background gets busier only when a mission ends.

**Camera:** the game's own (34 m up, 8 m behind, tilt 1.24 upright and 1.0 sideways), so nothing about the feel moves. Upright, the table fills the screen with a strip of sky. Sideways, the whole hill shows. The chase drops low behind the boomerang, inside the paint.

**Landmarks:** player's end, the three sunflowers; middle, the river and boat; far end, the moon; outside, the tall cypress on the left (its shadow is kept short on purpose, so it never crosses the table).

**Finishing the picture:** the right side starts as bare canvas with the same place already on it in broad charcoal lines: the hills, the village, the church, the cypresses, the wheat and the turning sky. Few lines and wide ones, so they read at arm's length on a phone. Things on the country sheet are drawn tall and leaning outward, because the seat sees that ground very low; from the seat they stand straight. Each floor cleared paints more of it, over the lines. In the finale the sky turns and every star is a target.

**Must never look like:** a photo filter over a grey box; a flat Starry Night printed on a floor; purple neon pinball. Never in it: the ear, any self harm, any face of the painter.

**Finish to reach:** the modern Pinball FX tables, for depth and for objects you want to touch. Never copied. Our own floor is Lemon Coast.

**Beside our three closest games**
| Game | Light | Palette | Shape | Camera |
|---|---|---|---|---|
| Sumi | cool, even north window; here one low warm lamp | water, zinc, beech, one ink; here blue against gold | thin rings in flat water; here thick ridges | straight down; here up a long hill |
| Keepsies | one street lamp at dusk; here a whole sky of lamps | amber and indigo, quiet dirt; here colour everywhere, calmest on the wheat | real glass and chalk; here nothing but paint | low at marble height; here high, low only in the chase |
| Sixfold | moon behind black lacquer; here the light falls on things | near black, gold line, blood red; here no black | sharp ink cuts, figures side on; here round strokes, no figures | flat stage; here deep |

## How it runs in the game (`room/`)
Three.js, one lamp with shadows and a soft sky fill, normal maps, no after effects. Measured in a desktop browser with no graphics card, over two whole games:
- **At most 12 draws and about 89,000 triangles a frame,** against 145 and 292,000 in the still.
- **5.5 MB zipped for a first load,** 5.2 of it paint (0.3 more than before the charcoal, which is larger and sharper now). One ground, one country, one sharper patch round the moon, one sheet of strokes.
- Everything that moves is packed into a few meshes. The shadows of the country are drawn again only when more of it is painted.
- A slow phone gets fewer pixels, a step at a time (`room/pace.js`).
- Pictures of the real game have been taken and judged by the builder, upright and sideways, by software drawing on a computer. **Not known:** the frame rate on a phone.

## Making the pictures again (`look/`, code only)
`moment.js` plays a true run and saves one moment; `strokes.py` makes the stroke sheet; `paint.py` and `paint.c` lay about 43,000 strokes along the lanes; `charcoal.py` draws the bare canvas; `scene.js` builds the table from that moment; `hud.js` letters it; `render.mjs` takes the picture. In order, with `W` a scratch folder:
`FROM=2288 TO=2288 node look/moment.js W/moment.json`, then `CHASE=1 FROM=406 TO=406 node look/moment.js W/moment.json`, `python3 look/strokes.py W`, `python3 look/paint.py W table world lock`, `ROOM=1 python3 look/charcoal.py W` (for the room only, then `look/pack.py`), and the `render.mjs` line at the top of that file with `up`, `side` or `chase`, 20 passes, scale 2. The still and the chase are two different true runs.
