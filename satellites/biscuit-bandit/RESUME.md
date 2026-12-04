# RESUME.md (keep the top block true)

**State, 4 Dec 2026, about 05:15 UTC:** Part 1 (pipeline proof) DONE. Part 2 (a dog in a room)
BUILT as a greybox: dog, room, three foods, watcher, camera, touch/keyboard/gamepad. 21 headless
rule tests pass (`node test/rules.mjs`, about 10 s, no browser), including a full round that
carries all three foods home through the input actions. The browser play script by real touches
(`test/play.mjs`) is being made reliable at 2 to 4 frames a second. Pictures: `test/shots.mjs`.
Branch `biscuit-dec04`, worktree `/tmp/lw-biscuit`. Not pushed, not deployed.

Read `PIPELINE.md` first (how to build, serve, test, measure on this box), then `NOTES.md`
(canon numbers used and every decision), then `ENGINE.md` (version and checksums).

## Start here (a fresh box)
```
S=satellites/biscuit-bandit
$S/tools/get-godot.sh      # Godot 4.7.2 + the no-threads web template into /tmp/godot (seconds)
$S/tools/check.sh 1        # copy game/ to scratch, import, run headless: prints script errors
node $S/test/rules.mjs     # 21 rule tests in headless Godot, about 10 s (needs check.sh first)
$S/tools/build-web.sh      # export to /tmp/biscuit-scratch/web (about 15 s), prints sizes
$S/tools/serve.sh start    # http://127.0.0.1:8955/  (OUTSIDE the browser lock)
flock /tmp/batch-browser.lock timeout 230 node $S/test/play.mjs loaf      # then sausages, platter
flock /tmp/batch-browser.lock timeout 230 node $S/test/shots.mjs land     # and: upright
flock /tmp/batch-browser.lock timeout 230 node $S/test/measure.mjs
$S/tools/serve.sh stop
```

## Where things are
- `game/` the Godot project (text only). `game/scripts/`: `main.gd` (wiring, goal, bridge),
  `room.gd` (layout constants, the door gap, cover, nav), `dog.gd` + `dog_body.gd`, `item.gd`
  (loaf, sausages, platter, bun), `watcher.gd`, `follow_cam.gd`, `ui.gd` (touch + HUD),
  `sfx.gd` (synthesized sounds), `input_setup.gd`, `mk.gd` (shapes, mesh merging),
  `bridge.gd` (test bridge, autoload), `game_info.gd` (GAME_TITLE, VERSION: the one place).
- `game/test/rules_test.gd` the headless cases; `test/*.mjs` node runners and browser scripts.
- `web/` the page's privacy, manifest, icon; `game/web_shell/shell.html` the page itself.

## Next steps (in order)
1. Finish the browser touch play (three runs) and the six pictures; fix what the pictures show.
2. The owner plays it on his phone: needs a deploy line (not this brief).
3. Then the design team's step 2 (the neighbourhood proof block).
