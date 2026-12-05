# NOTES-city.md: the CITY lane (brief 112+: a street of big buildings; the lift and the ferry as funnels; the statue)

**RESUME (keep this block true after every commit)**
- Branch `biscuit-city-dec05`, worktree `/tmp/lw-biscuit-city`, port 8964, scratch `/tmp/biscuit-scratch-city/`
  (and `/tmp/biscuit-scratch-city2/`: build there, then `rsync -a .../city2/web/ .../city/web/` when no city browser
  run is going, so a queued run never loads half a build).
- Owns `game/city/`, `test/city-*`, `NOTES-city.md`. No shared file changed.
- DONE: 1 the street chunk; 2 the skyline and far shapes; 3 the lift (funnel) and the roof chunk; 4 the crossing
  (funnel) and the island chunk, grey boxes first; 5 the statue (21 m, 4,740 triangles, far 277) and the toy ferry;
  6 the asks (WORLD: two drawer places). Both native timers: bar met. Rules 6/6 (`node test/city-rules.mjs`).
- NEXT: the browser budget table (runs C, D, E queued under the lock at 03:31 to 03:40: shots and numbers land in
  `/tmp/biscuit-scratch-city/shots/` and `city-perf.json`), the sheet `sheets/city-first.png`, what is wrong in it.
- The browser on this box draws a frame in 1 to 4 s (load 12 on 2 cores): a look run holds 4 to 6 views at most.

## Run it
```
SAT=/tmp/lw-biscuit-city/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-city BB_PORT=8964
node $SAT/test/city-rules.mjs                 # rules (census, lift_round, ferry_round, water, stranded)
node $SAT/test/city-rules.mjs timer_lift      # the native timer: a street walk, then ten rides each way
node $SAT/test/city-rules.mjs timer_ferry     # the same for the crossing
BB_SCENE=res://city/city.tscn $SAT/tools/build-web.sh; $SAT/tools/serve.sh start
#   page: http://127.0.0.1:8964/?open=street (or open=quay); views: bbQuery('view', 'street1'|'cross'|'up'|...)
```

## The timers (native, headless, `--fixed-fps 60`, on this box loaded 10 to 13 times over its 2 cores)
Every frame's own time is kept two ways: the wall clock between frames (everything the engine did, plus the box's
load) and the main thread's own CPU clock (`TownStream.cpu_ns()`: the load is not in it). The bar: the worst frame
during a ride (from the doors shutting to the doors open) or a crossing (from casting off to tied up at the other side)
is no worse than the worst frame of a plain walk in the street (her trotting to and fro along the avenue with the eight
people and three dogs about). Build budget in a funnel: 700 us a frame plus one job.

| Run | Frames | Worst (wall) | p99 (wall) | Worst (CPU) | p99 (CPU) | Worst build slice (wall) | Mean ride |
|---|---|---|---|---|---|---|---|
| The street, plain (lift run) | 3,695 | 163.5 ms | 49.2 ms | **42.5 ms** | 14.1 ms | | |
| The lift UP x10 (street let go, roof built) | 9,209 | 64.4 ms | 22.8 ms | **4.1 ms** | 3.0 ms | 5.2 ms | 15.3 s |
| The lift DOWN x10 (roof let go, street built) | 9,210 | 121.3 ms | 28.3 ms | **5.1 ms** | 3.8 ms | 17.7 ms | 15.3 s |
| The street, plain (ferry run) | 3,625 | 148.9 ms | 38.3 ms | **41.0 ms** | 14.1 ms | | |
| The ferry OUT x10 (street let go, island built) | 21,730 | 126.9 ms | 33.0 ms | **5.8 ms** | 3.6 ms | 22.1 ms | 36.2 s |
| The ferry BACK x10 (island let go, street built) | 21,730 | 101.9 ms | 35.7 ms | **7.3 ms** | 3.9 ms | 21.5 ms | 36.2 s |
| *Again on the final code (12 m pieces, 04:25):* | | | | | | | |
| The street, plain (lift run) | 3,695 | 70.8 ms | 28.6 ms | **41.9 ms** | 13.5 ms | | |
| The lift UP x10 | 9,209 | 31.9 ms | 13.1 ms | **5.3 ms** | 2.8 ms | 18.5 ms | 15.3 s |
| The lift DOWN x10 | 9,210 | 43.8 ms | 15.7 ms | **6.6 ms** | 3.8 ms | 22.9 ms | 15.3 s |
| The street, plain (ferry run) | 3,637 | 89.2 ms | 28.9 ms | **43.6 ms** | 13.9 ms | | |
| The ferry OUT x10 | 21,730 | 61.3 ms | 16.0 ms | **4.7 ms** | 2.7 ms | 9.3 ms | 36.2 s |
| The ferry BACK x10 | 21,730 | 46.5 ms | 15.5 ms | **5.6 ms** | 3.1 ms | 11.7 ms | 36.2 s |

Bar met, both clocks: every ride's and every crossing's worst frame is under the street's worst, and by the CPU clock
under the street's p99. The street's frames are dearer because eight people and three dogs pose there every frame; in
a funnel nobody of the chunk left behind is alive and the figures of the chunk ahead are only lent from the pool. All
ten rides each way and all ten crossings each way arrived (no held frame: the chunk ahead was always ready in time).
The wall-clock worst numbers are the box's load (a 120 ms frame with a 5 ms CPU frame is the scheduler, not the game).

## What the pictures showed, and what was changed (the browser, 844 x 390, the player's camera)
Seen (opened) and mended before the sheet, in the order found:
1. The quay at second one: the water glared cyan; the ferry was seen end-on (it read as a little house) and hid the
   statue exactly behind it. Water darker and rougher; the quay opening moved north of the berth (the boat side-on).
2. The second quay opening: a striped ticket hut filled half the frame. Moved clear of it.
3. The street at second one: **72,674 triangles (over)**; looking up: 61,924 (over). The small things (shop goods,
   flowers, lamps' heads) were drawn within 30 m of their 24 m piece's middle: now 16 m; fewer goods on the upper
   shelves; lighter trees; eight-sided wheels. (Measured again in run F.)
4. Looking up did not look up: the follow camera's lens drops below her when it tilts up and its full boom meets the
   pavement, so the picture stays level. Looking up is shot with the boom pulled in to 1.3 m (asked of the DOG lane).
5. The roof view looked down at a flower bed of giant pastel balls: flowers made small, the view turned to look out
   east over the water.
6. From the lawn her head and torch were above the frame: the statue moved 8 m further east (x 200) and the lawn view
   tilts up a little; now she should stand whole in one frame (run G).
7. The ferry's fore-deck benches framed the deck view like two dark walls, and the deck's plank lines flickered: the
   benches lower and pale, no plank lines.
8. Over the quay's edge: the lifebuoy on its post was drawn as eight loose blocks (it read as debris in the water):
   now a ring (the boat's two as well).
9. In every held view she turned round to the lens (the dog's own idle look): a held view now keeps her facing its way.
10. The lawn and the paths glared (neon green, near white), the pavements and the quay read near white, the skyline
   read as white blobs: all a shade darker; the sun and the sky's light a little lower.

## Asked of the TOWN lane
- Nothing blocks the city. What the city took from the town is the METHOD, not the classes (TownStream and TownData are
  a grid of blocks; a city chunk is laid by hand): build in small jobs under a per-frame budget (700 us in a funnel, the
  town's number), keep what is being built hidden until whole, let the chunk behind go one piece a frame, time every
  frame by the thread's own CPU clock (`TownStream.cpu_ns()`, read only). If Home's arch ever leads into a city chunk,
  `game/city/city_chunk.gd` (a root, a job list, `want()`, `drop()`, `step(budget)`, `alive()`) is small enough to share:
  say if you want it moved somewhere both lanes own.

## Asked of the CAST lane
- People far off: a person is 1,900 to 2,400 triangles at any distance. The city shows a 120-triangle stand-in in the
  person's own colours past 24 m (`CityWalker.far_person_mesh`); a far version from the person kit itself would read better.
- Dogs in the world: the scruffy dog is the dog's own 8,103-triangle body. The city shows three of them, each a
  150-triangle stand-in past 14 m. A cheaper dog body (2,000 to 3,000 triangles) would let a street hold more dogs.

## Asked of the DOG lane
- Looking up: the follow camera's pitch stops at +0.5 rad. From the foot of the 98 m tower the top is out of reach
  (the top of the frame is about 64 degrees up). Could a drag up go to about +0.9 when the dog stands still?

## Asked of the KINDS lane
- The three dogs in the city are the CAST lane's scruffy dog. When kinds exist, `CityMain._street_people()` names
  three dogs ("d_south", "d_quay", "d_cafe"): give them kinds there.

## Asked of the WORLD lane
- Two places in the In development drawer (step 6 of brief 112+):
  - **"The city"**: `res://city/city.tscn` (opens on the avenue's south pavement at the west end, looking east down the
    avenue: towers either side, the water and the statue at its end). `"painted": true` should be fine (the dog is the
    dog lane's). It builds the street chunk and makes its 15 people and dogs once at load (about 0.5 to 1 s natively on
    this loaded box): `"prebuild": false` is safer.
  - **"The ferry"**: `res://city/ferry.tscn` (the same scene opening on the quay with the boat in at the berth and the
    statue across the water). The same notes.
  - Both scenes share the budget rules of every place (150 draw calls, 60,000 triangles; numbers below). The city keeps
    its people's figures in a pool across tree exits (freed only when the scene is deleted).
- The horn: `sfx.play("horn")` is called when the ferry leaves and when she barks near it; there is no "horn" sound yet
  (nothing is made in code, as the owner asked). For the SOUND lane: a short low ship's horn, two notes.

## Shared changes
- none

## Decisions made alone
- Toy scale: a floor is 3.2 m, the shops' floor 4.5 m; the tower 30 floors (97.8 m to its roof garden); the statue 21 m
  (star base 2.4, pedestal 8.0, figure 10.6 heel to flame); the island 130 m off the quay (a crossing of 37.5 s).
- Windows are a PATTERN in one shader on every wall (no window is a triangle): 4,473 windows on 122 floors of 8 buildings.
- The tall buildings cast no sun shadow (the sun's shadows reach 12 m; a 98 m tower's shadow would pop in near the dog).
- The lift: she is held to the car's floor while it rides (a static floor moved 0.2 m a frame let her slip through it in
  the first test); her body is posed by the lift then (ears lift as it starts, she watches the numbers).
- The ferry is double-ended in effect: it lies bow-in at both ends, backs out, turns round in 5 s, crosses.
- The people and dogs are made once at load and lent to the chunk (a scruffy dog's body took 128 ms to build in one
  job: never inside a funnel). A chunk that is let go gives them back (out of the scene: nothing drawn, nothing ticking).
- A dog farther than 14 m from the camera is a 150-triangle stand-in (the scruffy body is 8,103 triangles).
- No real building, shop, brand, street name or flag: every sign is a picture (a loaf, a bone, books, a cup).
- The city is not her real city: nothing says which city it is (the owner has not said).
