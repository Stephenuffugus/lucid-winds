# NOTES-city.md: the CITY lane (brief 112+: a street of big buildings; the lift and the ferry as funnels; the statue)

**RESUME (keep this block true after every commit)**
- Branch `biscuit-city-dec05`, worktree `/tmp/lw-biscuit-city`, port 8964, scratch `/tmp/biscuit-scratch-city/`.
- Owns `game/city/`, `test/city-*`, `NOTES-city.md`. No shared file changed. Uses the TOWN lane's `TownStream.cpu_ns()`
  (read only), the street lane's dog wiring (MischiefHost, street_ui, street_sfx), the CAST lane's people and scruffy dog.
- DONE (commit 1): the street chunk (`city_street.gd`), the skyline and far shapes (`city_far.gd`), the lift funnel and
  the roof chunk (`city_lift.gd`, `city_roof.gd`), the crossing funnel and the island chunk (`city_ferry.gd`,
  `city_island.gd`; the statue and the boat still GREY BOXES behind `?grey=1`... see below). Rules 5/5.
- NEXT: the browser budget table (views below), the native timers (lift, ferry), the statue's and the boat's shapes,
  the sheet `sheets/city-first.png`, the asks.

## Run it
```
SAT=/tmp/lw-biscuit-city/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-city BB_PORT=8964
node $SAT/test/city-rules.mjs                 # rules (census, lift_round, ferry_round, water, stranded)
node $SAT/test/city-rules.mjs timer_lift      # the native timer: a street walk, then ten rides each way
node $SAT/test/city-rules.mjs timer_ferry     # the same for the crossing
BB_SCENE=res://city/city.tscn $SAT/tools/build-web.sh; $SAT/tools/serve.sh start
#   page: http://127.0.0.1:8964/?open=street (or open=quay); views: bbQuery('view', 'street1'|'cross'|'up'|...)
```

## Asked of the TOWN lane
- Nothing blocks the city. What the city took from the town is the METHOD, not the classes (TownStream and TownData are
  a grid of blocks; a city chunk is laid by hand): build in small jobs under a per-frame budget (700 us in a funnel, the
  town's number), keep what is being built hidden until whole, let the chunk behind go one piece a frame, time every
  frame by the thread's own CPU clock (`TownStream.cpu_ns()`, read only). If Home's arch ever leads into a city chunk,
  `game/city/city_chunk.gd` (a root, a job list, `want()`, `drop()`, `step(budget)`, `alive()`) is small enough to share:
  say if you want it moved somewhere both lanes own.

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
