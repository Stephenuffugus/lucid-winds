> **Merged copy (5 Dec, about 22:00 UTC).** This drop-in already has the animation check's patches applied: the three fixes in docs/animation/step11-check/FIXES.md, and the friends' life layer (game/friends/life/ plus the patched friend.gd, crow.gd, mole.gd, otter.gd). How the life layer works and how to switch it off per friend: docs/animation/step11-check/PATCHED-README.md. The test project is test/ + project.godot (copy game/, then test/, then project.godot into an empty folder); tools/ has the shell scripts the check used (their paths are the check machine's: edit them for the box). Ran clean on Godot 4.4.1 and 4.7.1; not yet on a phone or inside the game.

# Biscuit Bandit step 11: drop-in friends and layers

Written 5 Dec 2026 from step11/step11-design.md and step11/STACK.md. GDScript for Godot 4.x (Compatibility renderer, web export), tabs, typed, no autoloads, nothing in project.godot changes.

**Line one:** this code has never been run. Godot could not be run where it was written, so every file is checked by reading only. Open the project once and read the Output panel before anything else (see "Untested" below). The friends' look was checked with a proof render built from the same PARTS tables: step11/proofs/friends-sheet.png and step11/proofs/friends-poses.png.

The [PICK] answers from the design are single constants, so Stephen's real answer costs one line (see "Where the [PICK]s live").

## Files

Copy `drop-in/game/` over the repo's `game/`. Every file is new; none belongs to a step 9 or 10 lane.

| File | What it is | Contract |
|---|---|---|
| game/friends/friend.gd | `class_name BBFriend extends Node3D`, the shared base | Groups `friend`, `day_listener`, `remembers`. `kind()`, `can_help_at(p)`, `help(target)`, `friend_step()` 0..3, `hello_kind()`, `on_hello(dog)`, `heard_bark(p)`, `on_day_part(part, fade_seconds)`, `save_state()`, `load_state(d)`, `save_key()`, `set_rim(strength)`, `best_target_for(p)`. Signals `step_changed(kind, step)`, `gift_left(kind, what, at)`, `help_done(kind, target)` |
| game/friends/crow.gd | The crow (extends BBFriend) | `kind()` = `crow`; helps `fetch`, `unbolt` within 15 m, anywhere outdoors, not at night |
| game/friends/mole.gd | The mole | `kind()` = `mole`; helps `tunnel` within 8 m of the Bark and 30 m of its home hill; `hello_kind()` = `ask`; `on_hill_dug(hill)`; `taught_hills()` |
| game/friends/otter.gd | The otter | `kind()` = `otter`; helps `swim` within 10 m, not at night |
| game/friends/friends.gd | The director (extends Node) | Hears DOG's `barked(position)`, calls `heard_bark` on every friend, sends the nearest friend whose `can_help_at` is true, calls STORY `show_friend_face(kind)` and later `hide_friend_face(kind)`. Also `call_for_help(p)`, `pick_helper(p)`, `steps()`; signal `friend_sent(kind, target)` |
| game/layers/layers.gd | The three layers (extends Node, group `layers`) | `current_layer()` returns `below`, `ground` or `above`; signal `layer_changed(layer)`; `go_below(entry)`, `come_up(exit)` with the 0.4 s earth iris each way; `set_layer(layer)` with no iris (for roofs); signal `iris_closed(going)` |
| game/layers/earth_iris.gdshader | The iris: a wobbly circle round the dog, crumbly earth outside | uniforms `radius`, `center`, `aspect`, `softness`, `earth`, `earth_dark` |
| game/layers/side_cam.gd | The side-on cutaway camera (extends Camera3D, group `side_cam`) | Takes over on `layer_changed("below")`, hands back to the previous camera otherwise. `set_limits(min, max)`, `snap()`, exports for distance, lead and the cut face |
| step11/tools/render_friends.py | The proof render (numpy + Pillow) | Reads PARTS, SLOTS, DETAIL, RIG straight from the .gd files. `python3 tools/render_friends.py` writes the sheet; add `--poses` for the blend shape sheet |

Not written here (the design lists them; they are scene and art work for the LAYERS lane): below_mole.tscn, below_cellar.tscn, below_brook.tscn, game/look/, and the test/*.mjs rule tests.

## Cost

Each friend is one MeshInstance3D with one ArrayMesh, one surface per material slot: **2 draw calls** each (plus its shadow pass if it casts shadows). Idle life (breathing, head tilt, blinks, wings, sniff, tail) uses blend shapes on that same mesh, so it adds no draw calls.

| Friend | Triangles | Draws | Slots |
|---|---|---|---|
| Crow | 896 | 2 | black plumage; the white feather and eye glints |
| Mole | 712 | 2 | velvet; pink nose, hands, feet and tail |
| Otter | 1,120 | 2 | brown fur; pale chin, throat and whiskers |

Triangle counts are what Godot 4's primitive generators submit at the `radial_segments` / `rings` in each file, pole slivers included:
- SphereMesh: 2 × radial_segments × (rings + 1)
- CapsuleMesh: 6 × radial_segments × (rings + 1)
- CylinderMesh: 2 × radial_segments × (rings + 1), plus radial_segments per cap
- BoxMesh: 12
- PrismMesh: 8

The render script builds the same loops and asserts its counts match these formulas part by part; run it to see the table by part.

One assumption: Godot 4 skips a cylinder cap whose radius is 0 (a cone point). If your Godot version still builds that cap, add 4 to 8 triangles per cone: the crow becomes 908 and the mole 772. The otter has no cones.

Keepsakes are one draw each:

| Keepsake | Triangles |
|---|---|
| Feather | 36 |
| Shiny thing | 40 |
| Bottle top | 32 |
| Stone | 36 |
| Molehill by the kennel | 64 |
| Ring of 8 daisies | 256 |

The daisies are over the asset list's 96. Swap them for a MultiMesh of crossed quads if the street is tight.

Earth puffs are CPUParticles3D, 12 to 16 spheres of 36 triangles each, alive for about 1.5 s. The iris is one full-screen quad, shown only for the 0.8 s of the iris.

## Untested (read the Output panel for these first)

- **Not run at all.** Expect a typo-level error or two on first open; the structure and the API names are what I am confident of.
- **Blend shapes in the Compatibility renderer.** The friends' idle life depends on ArrayMesh blend shapes working on WebGL2. I believe Godot 4's GLES3 backend supports them.
  - Morph targets are stored as absolute positions with `blend_shape_mode = NORMALIZED`. Godot then draws base × (1 − Σw) + Σ(w × shape), so shapes add up.
  - If heads or wings fly off when two shapes mix (for example tilt + blink), switch to RELATIVE and store the targets as offsets (shape − base). That is one change in `_build_body`.
  - If blend shapes do not work on the web at all, the bodies still draw. Only the tilt, blink, flap, sniff and tail stand still; breathing, hops, flight and rolling are node transforms and still move.
- **Normals are transformed by hand.** In `_bake`, by the inverse transpose, instead of `SurfaceTool.append_from`. append_from carries normals through the plain basis, which shades squashed spheres wrongly. It uses only `PrimitiveMesh.get_mesh_arrays()` and `ArrayMesh.add_surface_from_arrays()`.
- **`add_surface_from_arrays` with blend shapes.** It is passed an `Array[Array]` (a plain Array is refused for that typed parameter).
- **Iris centring.** `CanvasLayer` + `ColorRect` with the full-rect anchors preset. UV is assumed to run 0..1 with the origin at the top-left, matching `Camera3D.unproject_position`.
- **The step logic was not played.** It has only been read: the splash window, the slide follow and the bottle-top catch. Each is a few named constants at the top of its file, ready to tune.
- **Dog facing.** "Behind the dog" (the crow's tug) uses the dog's +Z as her back, the Godot convention. If DOG's body faces +Z, flip `_behind_dog` in crow.gd.

## Scene setup (whoever owns the main scene)

1. Add a `Node` named Friends with game/friends/friends.gd.
2. Add a `Node` named Layers with game/layers/layers.gd.
3. Add a `Camera3D` named SideCam with game/layers/side_cam.gd. It starts not current.
4. Add three `Node3D`s with crow.gd, mole.gd and otter.gd, each placed at its home: the crow on the old lady's chimney, the mole on its home molehill on the green, the otter on the brook surface.
5. Add `Marker3D` spots in group `friend_spot`, named as below. A friend looks for `<kind>_<spot>` first, then `<spot>`, then the first node in a group named `<spot>`. A missing spot never breaks anything: the friend stays where it is, or that step's game simply does not start.

| Friend | Spots it uses |
|---|---|
| Crow | `crow_washing_line`, `crow_gutter`, `crow_chimney`, `water_bowl` (or the bowl in group `water_bowl`), `basket`, `kitchen_step`, `water_butt` |
| Mole | `mole_home`, `mole_hill_2`, `mole_hill_3`, `kennel_hill` |
| Otter | `otter_brook` (on the water surface), `otter_brook_2`, `otter_brook_3`, `otter_bank`, `otter_slide_top`, `otter_slide_bottom`, `kennel_roof` |

Keepsakes are added as children of their spot (`basket`, `kitchen_step`, `mole_home`, `kennel_hill`, `kennel_roof`) and are respawned from the save.

## Wiring, lane by lane

**DOG.**
- **Bark.** Emit `signal barked(position: Vector3)` on the Bark; the director connects to it by itself.
- **Paw button.** Near a friend (group `friend`, within about 2 m), read `hello_kind()` to pick her move: `play` means tug back, `ask` means lie down nose to nose, and anything else is the usual greet. Then call `on_hello(self)` on that friend.
- **Optional signals.** Emit `jumped` when she jumps; the otter's splash game uses it, and without it the otter guesses from her height. Emit `dug(position: Vector3)` when she digs; the mole sulks if it is one of its hills.
- **Optional methods.** Offer `teleport_to(xform: Transform3D)` and `set_side_on(on: bool)`, used by Layers to place her below and keep her in the X-Y plane there. Offer `is_indoors() -> bool`, which keeps the crow outdoors.
- **Above.** When she steps onto a walkable roof, call Layers `set_layer("above")`, and `set_layer("ground")` when she comes down.
- **Facing.** She is assumed to face -Z.

**TOWN.**
- **Helpable things.** Put every helpable thing in group `helpable` with `help_kind() -> String`: `fetch` (the ball in a gutter), `unbolt` (a door bolt), `tunnel` (a molehill), `swim` (the brook tunnel mouth). Add `on_helped(friend: Node)` to mark it done, and `is_helped() -> bool` so no friend comes twice.
- **Optional, per kind.**
  - A gutter ball may give `get_ball() -> Node3D` and `bounce_points() -> PackedVector3Array` (otherwise the crow rattles it down the roof, off the `water_butt` spot, to her paws).
  - A door may give `perch_point() -> Vector3`.
  - The tunnel mouth may give `swim_path() -> PackedVector3Array` and `on_wake_start(otter)`, which is the moment she can follow; call Layers `go_below` there.
  - Molehills may give `twitch()` and `set_closed(closed: bool)`. A taught molehill calls Layers `go_below(entry)` when she noses it. The mole lists the hills it opened in `taught_hills()`.
- **Gifts.** `gift_left("mole", "hill", at)` is the moment to make the kennel hill a real door.
- **Places.** Place the `friend_spot` markers above.

**STORY.**
- Add `show_friend_face(kind: String)` and `hide_friend_face(kind: String)` for the friend's face while it helps.
- Optionally add `on_friend_step(kind: String, step: int)` to show the four steps on the face, as for the neighbours.
- STORY can also call the director's `call_for_help(p)` for a scripted moment.

**SOUND.**
- Add these names to sfx.gd's `play_named(name)`. Each list lives in one const at the top of its file.
  - Crow: `crow_caw`, `crow_wing_flap`, `crow_tile_click`.
  - Mole: `mole_snuffle`, `mole_earth_patter`, `mole_pop`.
  - Otter: `otter_chirp`, `otter_splash`, `otter_slide`.
  - Layers: `layer_earth_close`, `layer_earth_pop`.
- If sfx.gd also offers `play_named_pitch(name, pitch)`, the friends use it with 5 to 10% variation and the tile click rises in pitch per bounce. Without it they fall back to `play_named`.

**WORLD (and the street camera's owner).**
- **Day parts.** The day system already calls `on_day_part(part, fade_seconds)` on group `day_listener`, and the friends are in it.
- **Rim light.** Call `set_rim(strength)` on each friend from the grade, for example 0.3 at night. The mole's velvet and the otter's wet fur keep a small built-in sheen even at 0.
- **Street camera.** It should listen to Layers `layer_changed` and snap behind her when it becomes current again after `come_up`. The side camera hands back with `make_current()` on whatever camera was current before.

**SAVE (step 10's saver).**
- The friends are in group `remembers`.
- Store `save_state()` under `save_key()` (`friend_crow` etc.) and pass it back to `load_state(d)`.
- The state holds only ints, bools, strings and arrays of them, so it is safe for JSON.

**LAYERS (the below sets).**
- Build each set in the X-Y plane with its cut face at one z.
- Give each entry Marker3D the metadata `cam_min`, `cam_max` (Vector2 frame limits on the cut face) and `cut_z` (float). Layers passes them to the side camera before it takes over, and the camera never comes nearer the face than `min_gap`.
- Load or show the set on `iris_closed("below")`, while the screen is all earth.

## Where the [PICK]s live

- **Crow anywhere outdoors.** crow.gd `_awake_here()`.
- **Mole and otter only where they live.**
  - Mole: `HOME_RANGE` in mole.gd.
  - Otter: its spots, and `HELP_REACH` in otter.gd.
- **The squirrel leaves.** Not in this code. CAST removes it, and that pays for the crow's 896 triangles and 2 draws.
- **Underground seen from the side.** side_cam.gd and Layers.
- **Help from which step.** The export `help_from_step` on each friend (default 1, after the first win).
- **Mole and otter win steps not spelled out in the design.**
  - Mole step 2: a clean day since step 1.
  - Mole step 3: nose to nose again.
  - Otter step 3: following its swim through the tunnel.
  - Each is a few lines in `_on_part_changed`, `on_hello` or `_do_help`.

## Proof

```
python3 step11/tools/render_friends.py            # step11/proofs/friends-sheet.png (1688 x 780)
python3 step11/tools/render_friends.py --poses    # step11/proofs/friends-poses.png
```

---

# The corner look test (game/look/)

A scene of its own that proves the step 10 "one look" in the game's engine without touching any lane's files. Copy `game/look/` into the repo, open `game/look/look_test.tscn` and press F6. Keys: 1 to 4 for morning, midday, evening, night (a 2 s fade), D for the nap dream (any key or touch skips it), L for "Look: full / light". A label shows draw calls, triangles and fps. If `game/friends/` is in the repo too, the crow hops on the cobbles near her.

| File | What it is | Contract |
|---|---|---|
| look_director.gd | `class_name BBLookDirector`. The LOOK table (one row of numbers per part of day, every value a [PICK]), the fade between parts, the dream, the light switch. | Group `day_listener`, `on_day_part(part, fade_seconds)`; drives group `lamp` (`set_lit(amount)` or a Light3D) and group `rim_hook` (`set_rim(strength)`); `set_full_look(on)`; `dream()`, `skip_dream()`, signal `dream_finished`. |
| grade.gdshader | The full-screen grade: lift, gamma, gain, saturation, contrast, split tone, vignette, and the dream (melting drips, sway, pastel, her lunch floating by as a sandwich, a teacup and a biscuit). | A ColorRect in a CanvasLayer (layer 90, under the UI). |
| corner_surface.gdshader | Brick, cobble and paving patterns, light shade at the foot of walls and along kerbs (AO from up to 8 wall segments), the chalk hopscotch. | One material per surface kind, so one draw call each for the whole corner. |
| lamp_pool.gdshader | The pools of lamplight on the cobbles. | All pools in one MultiMeshInstance3D: one draw call. |
| contact_shadow.gdshader | The soft dark under her, the pots, the ball, the bowl. | All in one MultiMeshInstance3D: one draw call. |
| rim_fur.gdshader | Her coat with a warm edge glow. StandardMaterial3D's rim only brightens what a light already lights, so under a weak moon it vanishes; this one does not. | The DOG lane's body can use it, or copy its three lines. |
| look_test.gd / .tscn | Builds a stand-in corner from the CORNER table, the camera at her height, the light, the pools, the halos, the grade. | Nothing else loads it. |

**Cost of the look test view** (estimate, not measured): about 22 draw calls (13 surface kinds, dog, cat, crow 2, pools, shadows, halos, grade, sky) plus the sun's shadow pass, so about 40 in all; about 5,400 triangles (corner 2,792, dog stand-in 1,544, cat 200, crow 896). The look itself adds 4 draw calls and almost no triangles to a real view: pools, contact shadows, halos and the grade.

**Untested in Godot** (nothing here has run; check these first):
- `hint_screen_texture` in a canvas_item shader on the Compatibility renderer: it should work, but if the screen comes out black, move the grade into a SubViewport.
- SCREEN_UV's y direction in canvas_item: the dream's drips assume y = 0 at the top. If they drip upward, flip `uv.y` in `dream_warp`.
- Billboard StandardMaterial3D on a MultiMesh (the lamp halos): if they do not face the camera, give each halo its own MeshInstance3D (5 more draws) or a tiny billboard shader.
- Directional shadows and fog on Compatibility need Godot 4.2 or later (fog 4.3 or later). If the box's engine is older, "Look: light" is the look.
- In the Compatibility renderer the screen texture is already tone-mapped, so grade.gdshader works in display colour, as the proof script does.

**Proof:** `tools/render_look.py` reads look_test.gd, look_director.gd and crow.gd and renders the same scene with numpy (the same surface, pool, shadow, rim, filmic tonemap, grade, vignette and dream maths, line for line). Frames in `proofs/look-*.png` at 844 by 390 and `proofs/look-sheet.png`. It is a sketch, not Godot: plain shadow map, flat ambient, no bloom.
