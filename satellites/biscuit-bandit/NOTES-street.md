# NOTES-street.md: the STREET lane (one open block where things react)

**Afternoon 4 Dec (the TOWN lane owns `game/street/` now, branch `biscuit-town-dec04`):** the street's
reactions are a kit the town places (`StreetReactor.place(at, yaw, seed)`, `vis_range`, `forget()`);
the paw prints, the book, the people and the loose things moved into ONE host class,
`mischief_host.gd` (`MischiefHost`), which `StreetMain` and `TownMain` both extend. The street block
itself is built exactly as before and keeps its 15 rule tests (15/15). New pieces of the kit:
`r_stack.gd` (fish crates), `r_treat.gd` (fish, loaves), gulls (`r_pigeons.gd config(..., "gull")`),
the stall and ground crates (`r_crate.gd config("stall" | "ground")`); carry kinds fish and loaf;
people roles washer and child; book icons stall, gulls, crates, fish, loaf. See `NOTES-town.md`.

**State, 4 Dec 2026 08:45 UTC:** built and committed. 9 of 9 reactions, people, paw prints (two
tiers), mischief book (12 stamps). 15/15 headless rule tests; the real-input play passes (5 stamps);
busiest view 146 draw calls / 56k triangles. Contact sheet:
`/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/street-block.png`. Next: see "Still wrong".

Branch `biscuit-street-dec04`, worktree `/tmp/lw-biscuit-street`, scratch `/tmp/biscuit-scratch-street/`,
port 8956. Everything of this lane is in `game/street/`, `test/street-*.mjs`, `tools/street-sheet.py`
and this file. Start scene: `res://street/street.tscn` (the project's main scene is unchanged).

## Shared changes (all adding; the morning merge is mechanical)
1. `tools/build-web.sh`: scratch from `BB_SCRATCH` (falls back to the old `BISCUIT_SCRATCH`, then
   `/tmp/biscuit-scratch`); if `BB_SCENE` is set, the SCRATCH COPY's `run/main_scene` is rewritten
   to it (git keeps `main.tscn`). Two lines.
2. `tools/check.sh`, `tools/serve.sh`: the same `BB_SCRATCH` line (serve already read `BB_PORT`).
3. `test/harness.mjs`: `BASE` uses `BB_PORT` when `BB_URL` is not set; `SHOTS` defaults under
   `BB_SCRATCH`. Two lines.
Nothing else outside this lane's folders was touched (no input action, no autoload line).

## Asked of the dog lane
1. **The dog costs 35 draw calls (70 with its shadow).** In the street it casts no real shadow:
   `street_main.gd _thin_dog_shadows()` switches its parts' shadows off at runtime and puts one
   blob under it (also shows where a jump lands). If the dog's parts were merged (as the room's
   furniture was), the real shadow could come back here.
2. **No auto-hop up a kerb.** Kerbs here are bevelled slopes (25 degrees) so the dog walks up
   them; a real 0.12 m step would stop it (canon: auto-hop < 0.35 m).
3. **The test bridge's `debug` argument arrives as a JavaScriptObject when a test passes a JS
   object** (the dog lane found this too, after my branch point). The street's `_debug` accepts
   JSON text; the room's at my branch point does not.
4. **A dig/nose action.** Digging is the Grab button with nothing in reach (in `street_main._grab`,
   before `dog.act()`); a head-down pose while digging would sell it (the dog only squashes).
5. A **shake** pose: after being caught the street wiggles `dog.body.rotation.z` for 0.8 s.
6. `follow_cam.gd` asks its room for `table_top_mat`, `TABLE_CENTER`, `TABLE_SIZE`; the street
   answers with a dummy far away. A camera that does not assume a table would be cleaner.

## Run it
```
BB=/tmp/lw-biscuit-street/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-street BB_PORT=8956
$BB/tools/get-godot.sh
BB_SCENE=res://street/street.tscn $BB/tools/build-web.sh        # export, about 25 s
$BB/tools/check.sh 1 res://street/street.tscn && node $BB/test/street-rules.mjs   # 15 headless rule tests, 17 s
$BB/tools/serve.sh start                                         # OUTSIDE the lock
flock /tmp/batch-browser.lock timeout 235 node $BB/test/street-look.mjs street,alley,sheet   # pictures + draw calls
flock /tmp/batch-browser.lock timeout 230 node $BB/test/street-budget.mjs '{"start":null}'  # what each group costs
flock /tmp/batch-browser.lock timeout 235 node $BB/test/street-play.mjs   # real touches, five stamps
$BB/tools/serve.sh stop
```

## The block (x east, z south, metres; `world.gd` holds every number)
- North: four terraced house fronts (x -28.5..1.5) behind front gardens with low brick walls;
  gates of houses 1 and 3 swung open. House 3's door stands ajar with a glowing paw on the mat
  and one bobbing above it: the ROOM lane's room goes behind it (an invisible wall 0.9 m in).
  The alley (x 1.5..5) with three bins. The corner shop (x 5..22) on a raised forecourt (+0.4 m)
  with a ramp down to the west; the orange crate stands at the top of the ramp.
- The road (z -3.5..3.5) is a play street: closed at both ends by planters and a striped barrier,
  bunting across it, a hopscotch painted on it. Kerbs are bevelled. A parked van.
- South: the drying green (bench facing the path, a tree, a puddle on the path, the washing
  line, a low wall with a cat on it), a wooden fence with a dog-sized gap (0.6 x 0.5 m, a marked
  paw-dent in front) into a yard nobody tidies (shed, tyre, pallet), a row of garages.
- Edges: hedges and walls, plus invisible walls round the whole block; the land runs on under
  everything to 140 m. Horizon: rows of roofs north and south, the road continuing between more
  houses east and west, trees, two hills, a spire. A sky dome (one draw call).

## The pattern every reaction follows (`reactor.gd`)
A reaction is `r_<name>.gd`, `extends StreetReactor`: build its shapes in `build()`, react in
`tick(dt)` / `on_bark()` / `on_grab_press()` / `on_taken()`, and call
`fire("<stamp>", where, heat, mood)` for mischief. People who can see `where` react ("hey",
"gasp", "laugh"), heat adds paw prints, the first time earns the stamp. Things it lets the dog
carry: `make_carry(kind, transform)`. `tidy()` puts it all back `reset_after` seconds after the
last mischief once the dog is 14 m away. Add one line to `REACTORS` in `street_main.gd` and the
stamp id to `STAMPS` in `street_ui.gd`.

## Decisions made alone
1. **Where the brief and canon pull apart, the brief wins:** a follower gives up after 30 s
   (canon tier 1: 10 s). Prints: canon heat numbers (tiers at 10 and 35), but EVERY seen mischief
   that should chase is worth at least 10 (bin 10, sheet 12, oranges 15, bone 10, sock 6, cat 6,
   letters 8, pigeons 4, ball and splash 0 unless splashing someone: 6), so one seen act lights a
   print (canon knock-over is 3). Heat caps at 69 tonight (two prints); prints 3 to 5 are drawn
   faint and locked.
2. **Fading:** 2 heat/s when no follower sees the dog; 5/s out of sight (alley, under the bench,
   the yard); 3/s sitting, even when seen. A 3 s hold after each seen act (the witness turns
   first). Followers do not go into the alley, under the bench or through the fence gap.
3. **Caught** = the person reaches the dog: what it carries vanishes into their hand and goes
   home 1.6 s later, "Tut tut", the dog's guilty pose (the room's `caught()`), then a shake;
   heat 0, other followers give up. Two prints: the shopkeeper comes out with a broom too.
4. **Pat:** sitting within 1.8 m of a person who can see the dog, empty mouth, no print lit:
   "Good dog", the dog's happy wag, the "pat" stamp; 12 s per person.
5. **Getaway stamp** when the prints run out after at least one print was lit and nobody caught
   the dog. The book has 12 stamps: bin, oranges, sheet, sock, pigeons, ball, splash, bone, cat,
   letters, pat, getaway (rubbish carried is part of "bin").
6. **Digging** is the Grab button with nothing in reach while standing in the flower bed; three
   digs turn up the bone. No new input action (shared files untouched).
7. **The dog casts a blob shadow here**, not its real one (draw calls; see "Asked").
8. **Bins fall by a 0.4 s scripted turn about their base edge**, then physics takes over (a
   physics shove only slid them). The round dustbin rolls; its lid comes off and rolls away.
9. **The worn sheet** is a drape with two eye holes over the dog: a ghost. Picked up again
   from the ground, it is worn again at once (no pegs).
10. **Loose things** (rubbish, oranges, ball, bone, letters) are small rigid bodies the dog runs
    THROUGH and kicks (they are not solid to it); bins and the crate are solid to it.
11. **Tidy-up:** bins, crate, washing and ball put themselves back 60 to 90 s after the last
    mischief once the dog is 14 m away (so the toy can be played again). The flower bed's hole
    and the cat's return are their own (the cat strolls back after 22 s).
12. **People walk without physics** along a small path graph (pavements, crossings, the green's
    path, the shop door); they go straight at the dog only when nothing low or tall is between.
13. **Look:** a play street (closed with planters, bunting, a hopscotch) explains why no traffic;
    a sky dome instead of the procedural sky (14 draw calls saved); the palette was darkened
    twice after the first pictures glared.
14. **Postman:** first drop he laughs, the next he sighs; he picks up every letter still on the
    ground (one the dog carries off is lost to him).

## Numbers (draw calls / triangles, 844 x 390, measured in the web build)
| View | Draw calls | Triangles |
|---|---|---|
| Start (from behind the dog) | 124 | 47.3k |
| The flower bed, "Hey" (busiest) | 146 | 56.0k |
| The green with the sheet worn | 137 | 50.1k |
| The green by the bench | 128 | 47.1k |
| The alley after the bins | 108-117 | 30-34k |
| The shop after the crate | 118 | 34.1k |
| From above (no HUD) | 86 | 38.6k |
Of each view, the shared touch controls are about 37 draw calls, the dog about 35, the street's
HUD (prints and book) 1 (it was 41 drawn shape by shape; now one triangle list). Start of the
lane: 241 calls and 76k triangles at the start view.
Export: index.pck about 240 KB (the engine files are unchanged by this lane).

## Proof
- `node test/street-rules.mjs`: **15/15** headless rule tests in 17 s (bin, crate, line, pigeons,
  ball, puddle, dig, cat, postman, prints_rise, prints_fade_hidden (2.98 s in the yard),
  prints_fade_sit (3.98 s), caught, pat, two_prints).
- `test/street-play.mjs` **passed** (4 Dec, 560 x 260, 197 s wall, 28.6 s game time): five
  stamps by real input from the start: letters (Bark at the postman), cat + pigeons (one Bark at
  the kerb by the green), splash (through the puddle), pat (Sit beside the person on the bench).
  Input: real touches on the stick, Bark and Run through Chrome's input system, and the R key
  for Sit (at 260 px tall the shared Sit button is above the screen). Honest caveat: the camera
  is held still through the test bridge for each leg (`cam_hold`), because on this box the view
  is drawn about 4 times a second and an auto-following camera turns under a stick that only
  updates that often (the dog circled). `node test/street-play.mjs long` takes the long way
  (bin by running into it, oranges by running into the crate, both earned by touches in an
  earlier run) but the page dies about there.

## The headless browser dies here (important for every lane)
On this box the Chrome tab running the game closes itself ("Target closed") after roughly
150 to 210 s of page life, or sooner under many bridge calls: 600 to 900 back-to-back `perf`
queries, fewer than 300 `pose` queries. No console error, no growth of the renderer's memory
measured before it. Not explained tonight. What works: one browser per picture, waits that
count `requestAnimationFrame` in the page instead of polling the bridge
(`test/street-frames.mjs`), a tiny steering answer (`p`, about 60 bytes), and runs under 150 s.

## What I saw wrong in the pictures (and what is still wrong)
- Fixed: glare (pavements and grass near white), the stamp pop covering the person speaking,
  the book under the "In development" line, a blank grey alley wall, every bubble present.
- Still wrong: from above the green and the yard look empty and the shop roof is a blank white
  slab; the washing line itself is too thin to read from the dog's height; a big flat house wall
  fills a quarter of the frame in the flower bed view; at 296 px tall the shared Sit button is
  off the top of the screen (dog lane's layout, landscape `sit` at h - 318); the dog's real
  shadow is gone (blob instead).
