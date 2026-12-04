# NOTES-snout.md: the SNIFF lane (sniff vision), 4 Dec 2026

## Shared changes (for the morning merge)
- `tools/build-web.sh`: scratch from `BB_SCRATCH` (falls back to `BISCUIT_SCRATCH`, then `/tmp/biscuit-scratch`); if `BB_SCENE` is set, the SCRATCH copy's `run/main_scene` is rewritten to it (the repo's `project.godot` is never changed).
- `tools/serve.sh`, `tools/check.sh`: scratch from `BB_SCRATCH` the same way (one line each).
- `test/harness.mjs`: `SHOTS` falls back to `$BB_SCRATCH/shots` when `BB_SHOTS` is unset (one line).
- No change to `project.godot`, `export_presets.cfg`, `game_info.gd`, the bridge, the input setup or the page shell. The sniff input actions (`snout`: Tab, right mouse, left trigger; `dig`: F) are added at run time by `game/snout/garden_main.gd`, not in `input_setup.gd`.

## Asked of the dog lane
1. **Floor pickup.** The mouth sits about 0.52 m up and `_pick_target` allows 0.32 m of height difference, so nothing lying on the ground can be grabbed. My three finds raise their grab point 0.2 m (`find_item.gd`). The dog should lower its head to the ground to pick up (canon head-low eyes 0.32 m).
2. **The bridge hands JavaScript objects, not Dictionaries.** `main.gd`'s `debug` silently does nothing in the browser. My handler takes JSON text; better: convert in `bridge.gd` (`JSON.parse_string(JSON.stringify(arg))` on the JS side or a `JSON.stringify` in the shell's `bbQuery`).
3. **A word on the main button from outside.** I draw Nudge, Dig and Give over the Grab button from my own layer. A `ui.grab_label`/icon hook would be cleaner.
4. **Hide or replace the room's goal tracker.** It always draws loaf/sausages/platter; I cover it with an opaque finds bar.
5. **Pose hooks on the dog body.** Nose low, the point (tail straight, left fore paw up), digging and chewing are written onto the bones AFTER `animate()` each frame (`garden_main.gd` `_pose`). An `animate()` input for these would keep it in one place.
6. **Draw calls.** The dog is 26 meshes, each drawn again in the shadow pass (about half of all 3D draws in third person). The touch controls are 67 to 81 canvas draws. Merge the dog's meshes per material across the body, batch the control drawing.
7. **A home for the Sniff button** in the main cluster. On screens under 340 px high there is no free place on the right; I use the left of Run and Jump there (where Turn would show with a long item).
8. The dog's `heading` is never wrapped (12.7 rad seen in a play run). Harmless, but every reader must wrap it.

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

## What is built (4 Dec 2026, SNIFF lane)
A back garden (`game/snout/`), start scene `res://snout/garden.tscn`, using the dog, the follow camera, the touch controls and the dog's sounds as they stand.
1. **In and out.** Hold Sniff (touch), Tab, right mouse or the left trigger: the view glides (0.6 s, eased, a small arc over the back) from the follow camera into the dog's eyes, 0.32 m up and 0.40 m ahead of its centre, 92 degrees across the screen. A press under 250 ms is a tap: sniff vision stays on until the next tap. In first person the dog walks at 1.2 m/s and turns at most 70 degrees a second, eased in; no head bob; a soft dark edge; the dog's own muzzle, nose and whiskers at the bottom; the nose twitches with the sniff rate.
2. **What a smell looks like.** Colour drains from the world (materials recoloured, the baked garden through one shader value; no screen copy). Four ribbons, one mesh and one material per kind: food gold WAVY, person pale blue DOTS, animal green ZIGZAG, buried turquoise short DASHES. Each faces the eye, sways with the breeze (more at the old end), tapers and fades with age, and its pattern moves toward what it leads to. A soft coloured mist band carries the pattern line.
3. **Following.** The nose within 1 m of a ribbon brightens it, more as it nears the source; sniffs (a breathy pair) speed up from 0.9 to 4.5 a second. The garden loop crossfades to a duller, lower loop (no filter: the web sound mode has no effects). At a source the dog points: tail straight, left fore paw up, nose forward; the view glides out to a side view to show it.
4. **Three finds.** Sausage under the upturned washing basket (Nudge tips it, Grab eats it); an upturned bucket nearby is empty. Bone in the flower bed (Dig where the dashes rise thickest; two faint old wisps elsewhere; a wrong dig leaves a hole). A red glove by the bench: point, grab, the dotted trail stays in sight while carried, Give at the side gate: the owner comes, takes it and says "Oh, my glove. Thank you." The scene ends there with the three finds shown ("Keep sniffing" if one is missing). A fourth smell, a sleeping hedgehog by the shed, can be followed and pointed at; it is not a find.
5. **Ten second rule.** Second one: the dog on the patio, the Sniff button pulsing with "Hold to sniff" and a pressing thumb. If nobody sniffs by 5 s, the gold ribbon shows itself across the lawn for 6 s (the dog lifts its nose). Measured: first ribbon on screen at 5.2 s with no input.

## Proof
- `node test/snout-rules.mjs`: 11/11 headless (camera states and glide, tap-to-stay and hold, first-person walk, every ribbon's source and drift, following to the point, sausage, decoy bucket, bone, glove, ten seconds, sound levels). About 10 s.
- `test/snout-play.mjs 480x222 16`: all three finds by real touch (stick, Sniff, main button), steering by published state only. 77 s of game, 89 s wall, 3 sniff holds, 5 taps.
- `test/snout-look.mjs`: the pictures and numbers. `python3 test/snout-sheet.py SHOTS OUT`: the contact sheet (Pillow from the user site, so no `-I`).
- Contact sheet: `/home/codespace/lw-drafts/drops-dec04/biscuit/sheets/sniff-vision.png` (160 KB).

## Numbers (headless Chrome, 844 x 390; draw calls split by pass with Viewport.get_render_info)
| View | All draws | 3D draws | 2D controls | Triangles (drawn + shadow) |
|---|---|---|---|---|
| Third person, start | 140 to 146 | 66 to 69 | 71 to 77 | 29k to 33k |
| Mid-glide | 141 | 69 | 72 | 32k |
| First person, two ribbons crossing | 87 | 15 | 72 | 11k |
| First person, nose to a fence (worst) | 80 to 86 | 8 | 72 to 78 | 12k |
| The point at the basket | 144 | 70 | 74 | 33k |
| The dig | 136 | 65 | 71 | 32k |
| The gate, owner in view (busiest) | 148 | 73 | 75 | 39k |
- Under 150 draw calls and 60,000 triangles in every view measured. Half the 3D draws are the dog (26 meshes, each also in the shadow pass); the 2D controls are about half of everything.
- Sniff vision itself: 4 ribbon meshes, 252 triangles, 4 draw calls; muzzle 4. The whole static garden: 1 draw call.
- index.pck 205 KB (197 KB gzip). First frame 8 to 12 s on this box (the 40 MB engine).
- Sound: loudest sample 0.45 (the muffled loop); 6 sniffs in 2 s on a ribbon; none after leaving.

## What I saw wrong in the pictures
- First person near the basket: the gold wavy ribbon climbed steeply and read like a lightning bolt, a scribble. Gentler climb since (0.32 m over the first third): it now reads as a wavy plume for most of its length; its near end still smears past the lens. The dots read as a trail; the zigzag and the dashes read.
- The Sniff button sits top right over the sky, about 350 px from the thumb's corner on a phone: a stretch for a small hand.
- The dig is small from the follow camera: the hole and the bone are a few pixels.
- The owner at the gate is small (head and shoulders over the gate); the glove in their hand cannot be seen.
- Mid-glide the camera passes the tail: a big white tail tip in the lower left.
- Washing hangs as flat cards; flowers are blocky close to the nose.
- Worst angle, nose to a fence corner: no smell in view. Fixed: chevrons in the nearest smell's colour pulse at the screen edge that way.


## Decisions made alone
- Patterns follow the brief (animal zigzag, buried dashes), not canon C 10 (animals dashed, secrets spiral, danger zigzag). Colours follow canon. There is no danger channel tonight.
- Glide 0.6 s, not the canon's about 0.45 s: gentler for a child's stomach.
- "92 degrees" read as across the screen. On a phone held sideways that is about 51 degrees top to bottom; the follow camera shows about 113 across, so going in feels like leaning closer.
- One button does both: tap to stay, hold to peek. This takes the canon's "tap = Quick Sniff", which is not built.
- Every ribbon's pattern flows toward what it leads to (food and bone: the source; the glove's trail: the gate where the person went).
- Drifting smells lift off their source, then settle to 0.15 m, so a dog following looks DOWN along them like a path (seen end-on at nose height they turned into lightning bolts).
- At a point the view leaves first person by itself (the pose cannot be seen from inside the head); the hold is spent; the stick is ignored until it is let go once, or a held stick would walk the dog off at once.
- The static garden is ONE baked mesh (colours in its vertices, one shader): one draw call.
- Stick down does nothing in first person (the dog cannot walk backwards).
- Sniff button: top right over the sky on phone heights (340 px and up); left of Run and Jump on shorter screens.
- Give zone: within 1.6 m of the gate, 1.2 m along it. Dig finds the bone within 0.6 m. Points: basket 0.85 m, bone 0.5 m, glove 0.7 m, hedgehog 0.75 m (nose to source).
- In sniff vision Jump and Bark do nothing (canon: no bark or jump in Snout Mode).

## What first person at dog height does badly (for the owner)
- It sees very little: from 0.32 m the near lawn fills half the picture and anything taller than a bucket is a wall. You cannot see over the bench or the bed's flowers.
- You cannot see the dog, so its best moments (the point, the dig, the wag) need the camera to come back out.
- Trails seen end-on are thin; they only read when the dog looks down along them.
- Turning is the stomach risk: kept slow, eased and bob-free, with the muzzle as a still reference. A seven-year-old may still spin; needs a real child on a real phone.
- Simple shapes look blocky up close.
