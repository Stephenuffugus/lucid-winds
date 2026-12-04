# NOTES-town.md: the TOWN lane (how big a town can a phone browser hold)

**State, 4 Dec 2026 09:35 UTC:** parts 1 to 4 built and committed (the town is data; only
what is near is real; measured along a corner-to-corner run; landmark, bending streets, kinds,
kind edges). Part 5 (roofs to run on) not started. Numbers below; pictures in
`/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/town-run.png`.

Branch `biscuit-town-dec04` (cut from `biscuit-street-dec04` 6504d7b8f), worktree `/tmp/lw-biscuit-town`,
scratch `/tmp/biscuit-scratch-town/` (`BB_SCRATCH`), port 8960, start scene `res://town/town.tscn` (`BB_SCENE`).
Everything of this lane: `game/town/`, `test/town-*.mjs`, this file.

## Shared changes
None. The street's pieces are used as they stand: `TownGeo extends StreetGeo` (one mesh per
block per group instead of one per 20 m cell), `TownWorld extends StreetWorld` (only for the room
interface the dog and the camera ask for; none of the street block is built), the street's
`r_bin.gd` bins, `street_ui.gd` (controls + HUD), `street_sfx.gd`.

## Asked of the dog lane
1. `follow_cam.gd` sets `far = 40` in `_ready()`; the town sets 700 after adding it.
2. The camera still asks the room for a table (`TABLE_CENTER` ...); the town answers with the street's dummy.
3. The dog costs about 35 draw calls in every view (the street lane measured it); in a town that
   is a quarter of the budget. Merging its parts would buy room for people.

## Run it
```
BB=/tmp/lw-biscuit-town/satellites/biscuit-bandit; export BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960
$BB/tools/check.sh 20000 res://town/town.tscn -- n=9 run=real     # headless sprint run, prints TOWNRUN {json}
BB_SCENE=res://town/town.tscn $BB/tools/build-web.sh                 # export, about 30 s
$BB/tools/serve.sh start                                             # OUTSIDE the lock
flock /tmp/batch-browser.lock timeout 230 node $BB/test/town-run.mjs 5 0 130 45 320x148   # counters, samples 0..130
flock /tmp/batch-browser.lock timeout 230 node $BB/test/town-run.mjs 5 130 260 45 320x148
node $BB/test/town-run.mjs 5 sum                                     # merged summary
flock /tmp/batch-browser.lock timeout 230 node $BB/test/town-look.mjs first,map,homes,shops,market,harbour,edge,join 5
$BB/tools/serve.sh stop
```
Page options: `?n=7&seed=4122&test=1&run=1&k0=0&k1=45&budget=3000`.

## The method (what a later builder follows)
1. **The town is a table**: `TownData` holds an n by n grid of letters (H homes, S shops, M market,
   P park, B harbour, L lanes) and a seed. The 5 by 5 is written by hand; bigger towns grow by rule
   (harbour row south, market in the middle, shops round it). 68 bytes for 5 by 5, 136 for 9 by 9.
2. **One function builds one block** (`TownKinds.pieces(kind, lod, g, rng)`) as a list of small jobs
   (a house, a row of trees), at three levels: WHOLE (every shape, colliders, bins), SHELL (walls,
   roofs, awnings, the big ground colours; one mesh, no colliders), FAR (a box and a roof per mass).
3. **Rings round the dog** (`TownStream`): its block and the 8 around it WHOLE; the next ring SHELL;
   the rest FAR, merged into skyline chunks of 3 by 3 blocks (one mesh each). Ground, roads, the
   edges, the clock tower and the lighthouse are two always-there meshes.
4. **A little each frame**: jobs run until 3 ms of the frame is spent; a level is swapped in only
   when the new one is finished, so nothing ever goes missing; the old whole block is freed when
   its shell or skyline is ready. A replan throws away half-built work that is no longer wanted.

## Decisions made alone
1. Blocks are 52 x 36 m on a 60 x 44 m grid (8 m roads): the street lane's block is 59 x 38.
2. The town is flat (kerbs painted, not stepped): the dog has no auto-hop (street lane note 2).
3. Rows slide 5 to 9 m east or west of each other, so every north-south street bends at each
   crossing and ends on a building. East-west streets run straight to the river or the hedge.
4. The edge: the sea and a quay railing south, the river east (stone banks, a railing, a bridge
   under repair with a striped barrier, scaffolding and a gap), a tall hedge north and west with a
   closed gate, an orange flag and a board with a paw (no words), fields and hills beyond.
5. Landmark: a clock tower in the market (35 m), drawn always; a lighthouse at the end of the
   harbour wall as the second mark.
6. Whole blocks get only the street's bins (2 per homes and lanes block, 1 per shops block); no
   people tonight (they need the street's path graph). Bins are not tidied; a block rebuilt after
   the dog has left gets fresh bins.
7. Shells and the skyline cast no shadow (the sun's shadow reaches 18 m, as in the street).
8. First plan: the dog's 3 by 3 first, then the whole town as skyline, then the shells.
9. The `.gd.uid` files Godot writes on import are not committed (the import runs in scratch);
   the import re-creates them with a warning.
