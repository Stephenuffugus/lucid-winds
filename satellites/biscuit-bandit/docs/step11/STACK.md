# Biscuit Bandit: what it is really built with (checked 5 Dec 2026)

Read from the box director's own files (STEP8-LOOK.md, STEP10-PLAN.md, briefs 108 to 119, BISCUIT-COMMON.md as quoted in them, MESHY-PLAN-DEC.md) and the live build at lucidwinds.com/satellites/dog-dev/. GitHub is not connected to Duet, so the repo itself was not read.

| Part | What it is | Notes |
|---|---|---|
| Engine | Godot 4, web export | Needs WebGL2, so the Compatibility renderer. Exact 4.x version not seen; the engine is fetched to /tmp/godot/ under a lock after every box restart. |
| Code | GDScript | game/scripts/ (dog brain, body of shapes, camera, screen controls), game/story/, game/world/, game/town/, game/street/, game/sound/, game/city/. One file per lane is shared by name (game/scripts/sfx.gd). |
| Art | Shapes built in code | Every person, animal, house and lamp is built from primitives in GDScript ("the body of shapes"). Nothing is modelled in an outside tool today. |
| Meshy | One painted dog so far | Raw files in /tmp/biscuit-art/raw/ on the box; plan in lw-drafts/drops-dec04/biscuit/MESHY-PLAN-DEC.md. Batch 1 (6 credits, 21 at most) waits on Stephen's yes. |
| Blender | Not in use | No Blender file, script or export was found in any brief or note. It would only be needed to fix or re-rig a Meshy model. |
| Tests | Node scripts, test/*.mjs | Each lane has rule tests that must stay green at every commit. Proof sheets come from a headless browser on the box (under /tmp/batch-browser.lock). |
| Release | tools/release-web.sh | Page shell plus a service worker (sw.js). Deployed to lucidwinds.com/satellites/dog-dev/ only when Stephen sends the deploy line. |
| Budgets | Under 150 draw calls, 60,000 triangles per view with the cast | Phone view 844 by 390, held sideways. 60 fps at 4x CPU throttle (Quality Bar). |
| Lanes | STORY, DOG, WORLD, TOWN, CAST, SOUND, CITY, kinds of dog | Each has its own branch, worktree in /tmp and port (WORLD: /tmp/lw-biscuit-world, biscuit-world-dec04, port 8959). |

## What this means for step 11
- New animals should be built in code like the rest, at first. A Meshy model is a later swap, done only where code shapes look poor (the crow in flight, the otter swimming).
- New code goes in folders no lane owns yet (game/friends/, game/layers/), so steps 9 and 10 never collide with it.
- Anything that changes with the time of day joins `day_listener`; anything remembered joins `remembers` (step 10 contracts).
