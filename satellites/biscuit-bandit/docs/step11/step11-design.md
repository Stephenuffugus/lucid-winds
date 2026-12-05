# Biscuit Bandit step 11: "friends below and above" (design)

Written 5 Dec 2026 by Claude in Duet (Fable plans, Opus builds), from Stephen's two Drive docs of 4 Dec ("The dog's first neighbourhood" and "The dog's animal friends and three layers"), the box director's STEP10-PLAN.md and briefs 113 to 119, and the Quality Bar doc.

**Line one, as the director asks:** Stephen has not answered the five animal questions. Every line marked **[PICK]** below is the designer's own recommendation from his doc, not his answer. Each one is a single constant or a single table row, so his real answer costs a line.

## The five questions, and what step 11 builds on
| Question | His answer | Step 11 builds |
|---|---|---|
| What does she collect? | none yet | **[PICK]** Lost balls: 24 in the whole corner, no two alike. Step 11 hides the first 8. Each goes into a tin bath by her kennel; when it is full the whole street plays. |
| A friend anywhere, or only at home? | none yet | **[PICK]** The crow comes anywhere outdoors; the mole, the otter and the frog only where they live. |
| Underground seen from the side? | none yet | **[PICK]** Yes. Going below turns the camera to a side-on cutaway, like an ant farm. |
| A brook for the otter? | none yet | **[PICK]** Yes, a new brook in the lock-up yard that runs under the street in an old brick tunnel. |
| A crow instead of the squirrel? | none yet | **[PICK]** Yes. The squirrel leaves the cast; the crow takes its place on the chimney. |

## The job of step 11
Step 10 gives one evening you can live in. Step 11 makes the corner deeper, not wider: the same street, now with a floor under it and a sky over it, and three animal friends who open them up. Nothing new on the map except the brook and what is below.

At the end of step 11 a player can:
1. Meet the crow on its chimney, win it over, and Bark to call it down to knock a ball out of a gutter.
2. Find a molehill on the green, win the mole, and follow its tunnel from molehill to molehill, seen from the side, up into the jam cellar and out through the coal hatch wearing the lid.
3. Find the otter in the new brook, win it with a splash game, and swim through the brick tunnel under the street, where the child's face looks down through the drain grate.
4. Bring the first 8 lost balls home to the tin bath.

## The three friends

### The crow (first to build, as his doc says)
- **Who:** a jackdaw-sized crow with one white feather in its wing. Lives on the old lady's chimney; roosts there at night.
- **Look in code:** a teardrop body, a wedge beak, two flat wing plates that fold, a fan tail, two bead eyes with a white glint, the one white feather as a separate plate. About 900 triangles, 2 draw calls (body and the white feather). Hops, never walks. Head tilts toward her every 2 to 4 seconds. Its wings flick when she barks.
- **Its help:** pulls balls out of gutters and slides the bolts at the top of doors. When she Barks outdoors, it flies to her if it can help within 15 metres; its face shows on screen only then.
- **Winning it (four steps, shown in the world):**
  1. Stranger: it watches from the chimney and caws if she comes near.
  2. Share her water bowl: she leaves it be while the crow drinks (it lands on the rim). A black feather appears in her basket.
  3. Tug when it pulls her tail: it tugs; she plays back with the paw button (`hello_kind()` returns `play`).
  4. Catch what it drops: it drops a bottle top from the gutter; she catches it before it lands. Best friend: the crow brings her a shiny thing each morning and leaves it on the kitchen step.
- **Its moment in step 11:** the ball rattles down the roof tiles, bounces off the water butt and lands at her paws, with a tile click per bounce rising in pitch.
- **By the time of day:** morning on the washing line, midday on the gutter, evening on the chimney, night asleep with its head under its wing (no help at night).

### The mole
- **Who:** a velvet mole with big pink hands. Lives under the green.
- **Look in code:** a squashed sphere body, a pink star nose, two spade hands, no visible eyes, a tiny tail. About 700 triangles, 2 draws (velvet and pink).
- **Its help:** tunnels from molehill to molehill. A molehill she has been taught becomes a door to below.
- **Winning it:**
  1. Stranger: a fresh molehill on the green, earth twitching.
  2. Lie nose to nose at its molehill (the paw button: `hello_kind()` returns `ask`, she lies down). The mole's nose pops out and sniffs hers.
  3. Never dig its molehill: the game remembers. If she digs one, the mole sulks for a day (no fail, just a closed molehill and a cross little puff of earth).
  4. Best friend: a ring of daisies grows round its molehill, and it digs her a new hill by the kennel.
- **Its moment in step 11:** below, through the jam cellar (shelves of jars, one fallen), and up through the coal hatch, popping out into the back lane with the round iron lid on her head like a hat. She keeps the hat until she shakes.
- **By the time of day:** busiest at night and early morning; at midday only the hills twitch.

### The otter
- **Who:** a sleek brown otter with a pale chin. Lives in the new brook in the lock-up yard.
- **Look in code:** a long capsule body, a flat wide tail, small round ears, whiskers as thin lines, a pale chin plate. About 1,100 triangles, 2 draws. On land it humps along; in water it rolls on its back.
- **Its help:** dives and swims. She can ride its wake through the brick tunnel under the street.
- **Winning it:**
  1. Stranger: it slips into the water when she comes near.
  2. Splash games: she jumps into the shallows when it surfaces; three good splashes in a row.
  3. Its mud slide: she slides down the bank after it (a new move only here).
  4. Best friend: it leaves a smooth stone on her kennel roof, and waits at the bank when she comes.
- **Its moment in step 11:** in the brook tunnel, light comes down in bars through the drain grate and the child's face looks down through it and laughs.
- **By the time of day:** evening and morning in the brook; midday asleep on the bank in the sun; night not seen.

### The frog and the puppy (step 12, written here so step 11 leaves room)
- The frog in the pond pushes floating and sunk things to her paws; won by answering its croak.
- The puppy holds a door or a plank; won by tug. The "puppy holds the plank while the crow knocks a ball off the viaduct as a train passes" moment needs both, so it is step 12.

## The three layers
| Layer | Where | How she gets there | Camera | In step 11 |
|---|---|---|---|---|
| Below | Mole tunnels, the jam cellar, the old brook tunnel, pond and brook bottoms | A taught molehill, the coal hatch from below, the brook with the otter | Side-on cutaway: the ground is cut like a cake, earth bands, roots, stones, a worm. The dog runs left and right, up and down slopes. | Mole tunnels (3 hills), jam cellar, brook tunnel |
| Ground | The corner as in step 10 | | Behind her, as now | No change, plus the brook and the tin bath |
| Above | The cat's wall, the sheds and lock-up roofs (hers to walk); roofs, gutters, washing lines and branches (the crow's and the cat's) | Up the water butt and the shed, along the cat's wall | Behind her, a little higher, wider look-ahead | Shed and lock-up roofs walkable; the crow reaches the rest |

**Going below** is the one big new feel of step 11. It has to feel like a little magic trick each time: she noses the molehill, the earth closes over the camera in a soft iris (0.4 s), and the world opens again side-on with her already running. Coming up is the same in reverse, with a puff of earth. The side view keeps the street's grade and part of day: at night the tunnels are lit by glow-worms and the cellar by the light under the kitchen door.

## How it plugs into step 10 (new contracts)
Guard every cross-lane call with `has_method` / `has_signal`, as in step 10.
- **Friends:** each animal friend is in group `friend` and has `kind() -> String` (`crow`, `mole`, `otter`), `can_help_at(p: Vector3) -> bool`, `help(target: Node) -> void`, `friend_step() -> int` (0 to 3), and the step 10 `hello_kind()`, `on_day_part()`, `save_state()` / `load_state()`.
- **Calling:** DOG's Bark emits `barked(position: Vector3)`. The friends' director (game/friends/friends.gd) listens, asks each friend `can_help_at`, sends the best one, and tells STORY to show its face.
- **Helpable things:** a ball stuck in a gutter, a bolted door and a molehill are in group `helpable` with `help_kind() -> String` (`fetch`, `unbolt`, `tunnel`, `swim`).
- **Lost balls:** each is in group `lost_ball` with a fixed `ball_id` (one of 24) and joins `remembers`. The tin bath counts them.
- **Layers:** a new autoload-free node, game/layers/layers.gd, owns `current_layer() -> String` (`below`, `ground`, `above`) and the signal `layer_changed(layer: String)`. The camera listens and switches to the side-on rig below.
- **Ground kinds:** TOWN's `ground_kind()` gains `earth`, `water`, `slate` and `brick` for the new places; SOUND and DOG already pick by it.

## Files (all new, owned by no step 9 or 10 lane)
- game/friends/: friends.gd (the director), friend.gd (shared base), crow.gd, mole.gd, otter.gd, and their sounds as calls into sfx.gd by name.
- game/layers/: layers.gd, below_mole.tscn, below_cellar.tscn, below_brook.tscn, side_cam.gd.
- game/look/: the grade, lamp and dream shaders proven in step11/look-test/ (WORLD adopts them; nobody else edits them).
- test/friends-*.mjs, test/layers-*.mjs.

## Budget
| View | Draws | Triangles |
|---|---|---|
| The street with the cast and the crow | 150 at most (step 10 budget, crow adds 2) | 60,000 at most (crow adds about 900) |
| Below, side-on, mole tunnels | 60 at most | 20,000 at most |
| Below, brook tunnel with the otter and water | 70 at most | 25,000 at most |
If the street goes over with the crow, the squirrel's removal pays for it.

## Sound
Each friend gets 3 sounds, varied 5 to 10% in pitch: the crow (caw, wing flap, tile click), the mole (snuffle, earth patter, pop), the otter (chirp, splash, slide). Below has its own bed: drip, muffled street above, a distant train through the earth. The drain grate lets the street's sound in as she passes under it.

## Not in step 11
The frog, the puppy, the rest of the 24 balls, the whole street playing at the end, any other neighbourhood. No Meshy spend unless Stephen says yes (the prompts are ready in MESHY-PROMPTS-STEP11.md). No deploy, no push to main.
