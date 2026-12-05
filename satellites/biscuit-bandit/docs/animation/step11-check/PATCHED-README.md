# Step 11 drop-in: patched copy + the friends' life layer

Only the files that changed are here, plus the test project bits. Everything
else in `step11/drop-in/game/` is used as it ships. `CHANGES.diff` is the full
diff against the shipped drop-in (`diff -ruN drop-in/game patched/game`).

## What changed

| File | Change |
|---|---|
| `game/look/look_test.gd` | line 362-364: local `basis` renamed `part_basis` (default-on "shadowed variable" warning, both versions). line 427: `AO_WALLS.duplicate()` (4.4.1 printed 10x "Array is in read-only state" at exit). |
| `game/look/look_director.gd` | `dream()` / `skip_dream()`: tween `finished.connect(_end_dream)` instead of `await`, and a method `_set_dream_time()` instead of a lambda holding the material (4.4.1 leaked a Shader/Material/the director script at exit when the game quit mid-dream). |
| `game/friends/friend.gd` | `@export var life_enabled := true`; `_ready()` adds `game/friends/life/friend_life.gd` as a child named `Life` if that file exists; the old breathing scale in `_idle_life()` only runs when there is no life layer. |
| `game/friends/crow.gd` | tail part gets `"rig": "tail"`; RIG adds `look_l`, `look_r` (head turn +-40 deg) and `tail` (tail flick). |
| `game/friends/mole.gd` | RIG adds `look_l`, `look_r` (snout turn +-32 deg). |
| `game/friends/otter.gd` | ears get `"rig": "ear"`, whiskers `"rig": "whisker"` (and both join `tilt`); RIG adds `look_l`, `look_r` (+-35 deg), `ears` (flick), `whisk` (whiskers swept back, mirrored). |
| `game/friends/life/*` | new: `friend_life.gd` and its kit (`spring.gd`, `squash.gd`, `breath.gd`, copied from the animation proof-project kit and trimmed). |

No new meshes, materials or nodes that draw. Each friend is still one
MeshInstance3D with 2 surfaces (2 draw calls in the colour pass) and the same
triangles (crow 896, mole 712, otter 1,120). Blend shapes go from 4/3/3 to
7/5/7 (crow/mole/otter).

## Adding the life layer to the real friends (builder steps)

1. Copy `game/friends/life/` into the game at the same path.
2. Replace `game/friends/friend.gd`, `crow.gd`, `mole.gd`, `otter.gd` with these
   (or apply the friend parts of `CHANGES.diff` by hand if they have moved on:
   the life layer needs the extra RIG rows and part `rig` names, nothing else).
3. That is all: every friend adds the `Life` child in `_ready()`. To switch it
   off for one friend, set `life_enabled = false` before it enters the tree
   (an exported property, so the Inspector works too).
4. Crow on a narrow perch (chimney pot, gutter, washing line): set meta
   `hop_range` = 0 on that `friend_spot` Marker3D (or on the crow). It then hops
   on the spot (a little turn-hop) instead of hopping up to 0.32 m about.
   On the ground leave it unset.
5. The life layer listens to the dog's `barked(position)` signal if the dog has
   it (the step 10 contract). No other hookup.

How it works, in one line: the brain (crow.gd etc.) still decides what the
friend does; the `Life` node runs after it every frame (`process_priority`
10, child of the friend) and owns the look of it: the `Visual` node's
transform (squash and stretch, the mole's pop, the otter's bob and roll,
breathing) and the blend shape weights (look-at, blinks, wing/tail/ear/whisker
springs, sniffs).

Tuning lives at the top of `friend_life.gd` (`PROFILES` per friend, then the
crow, mole and otter constants). Springs are second-order (frequency, damping,
response), as in the proof-project kit.

## Test project

`test/` + `project.godot` make a minimal host: copy `step11/drop-in/game/`,
then these patched files on top, then `test/`. Stubs: `stub_dog.gd` (group
`player_dog`, signals `barked` / `jumped` / `dug`, walks a path), `stub_sfx.gd`,
`stub_story.gd` (`show_friend_face` etc.), `stub_helpable.gd`.

* `test/smoke.tscn` - every contract the drop-in README lists, printed as SMOKE lines.
* `test/friends_alive.tscn` - the clip scene. Args after `--`: `--still`
  (life off), `--nofriends`, `--light`, `--only=crow|mole|otter`,
  `--seconds=N`, `--nocaption`.
* `test/crow_perch.tscn` - headless: crow teleported to a 4 m-high perch;
  checks it never hops off it (`--range0` for the hop_range = 0 case).
* `test/look_capture.tscn` - opens `look_test.tscn` at a part of day
  (`--part=`, `--dream`, `--light`, `--skip`).
* `tools/` - the shell scripts used (paths are this machine's).
