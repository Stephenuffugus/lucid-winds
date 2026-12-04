# NOTES-snout.md: the SNIFF lane (sniff vision), 4 Dec 2026

## Shared changes (for the morning merge)
- `tools/build-web.sh`: scratch from `BB_SCRATCH` (falls back to `BISCUIT_SCRATCH`, then `/tmp/biscuit-scratch`); if `BB_SCENE` is set, the SCRATCH copy's `run/main_scene` is rewritten to it (the repo's `project.godot` is never changed).
- `tools/serve.sh`, `tools/check.sh`: scratch from `BB_SCRATCH` the same way (one line each).
- `test/harness.mjs`: `SHOTS` falls back to `$BB_SCRATCH/shots` when `BB_SHOTS` is unset (one line).
- No change to `project.godot`, `export_presets.cfg`, `game_info.gd`, the bridge, the input setup or the page shell. The sniff input actions (`snout`: Tab, right mouse, left trigger; `dig`: F) are added at run time by `game/snout/garden_main.gd`, not in `input_setup.gd`.

## Asked of the dog lane
(filled in below as found)

## How to run (this lane)
```
export BB_SCRATCH=/tmp/biscuit-scratch-snout
tools/check.sh 1 res://snout/garden.tscn          # copy + import (and a quick headless run)
node test/snout-rules.mjs                         # headless rule tests, about 10 s
BB_SCENE=res://snout/garden.tscn tools/build-web.sh
BB_PORT=8957 tools/serve.sh start                 # OUTSIDE the browser lock
BB_URL=http://127.0.0.1:8957/ flock /tmp/batch-browser.lock timeout 230 node test/snout-play.mjs
BB_PORT=8957 tools/serve.sh stop
```
