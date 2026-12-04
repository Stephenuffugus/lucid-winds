# NOTES-town.md: the TOWN lane (how big a town can a phone browser hold)

**State, 4 Dec 2026 09:05 UTC:** the town is data (5 by 5 table + seed), one function builds one
block at three levels, a streamer keeps the dog's 3 by 3 whole, the next ring as one-mesh shells
and the rest as one merged skyline. Headless run at sprint speed passes. Browser counters next.

Branch `biscuit-town-dec04` (cut from `biscuit-street-dec04` 6504d7b8f), worktree `/tmp/lw-biscuit-town`,
scratch `/tmp/biscuit-scratch-town/` (`BB_SCRATCH`), port 8960, start scene `res://town/town.tscn` (`BB_SCENE`).
Everything of this lane: `game/town/`, `test/town-*.mjs`, this file.

## Shared changes
None. The street's pieces (StreetGeo, StreetWorld's room interface, r_bin, street_ui, street_sfx)
are used as they stand: `TownGeo extends StreetGeo`, `TownWorld extends StreetWorld`.

## Asked of the dog lane
1. `follow_cam.gd` sets `far = 40` in `_ready()`; the town sets 700 after adding it.
2. The camera still asks the room for a table (`TABLE_CENTER` ...); the town answers with the street's dummy.
