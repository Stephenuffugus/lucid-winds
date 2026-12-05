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
- Nothing yet: the city does not use TownData/TownStream (a city chunk is laid by hand, not a grid of blocks); it
  reads `TownStream.cpu_ns()` for the timer.

## Asked of the WORLD lane
- (step 6, below)

## Shared changes
- none
