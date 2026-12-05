# Biscuit Bandit: the animation playbook

For every Claude Code builder session working on Biscuit Bandit. Read this before each step, and run its checklist (section 9) before you call a step done.

Written 5 Dec 2026 by Claude in Duet from five research reports and two Godot proofs that were actually run, all in this folder:

| File | What it holds |
|---|---|
| `research/01-craft-procedural.md` | The craft: principles made concrete for a small dog, the spring maths, gait, look-at, breathing, 24 "feels alive" moments, 21 mistakes |
| `research/02-godot-tech.md` | Godot 4.0 to 4.7.1: what exists in which version (checked against real binaries), what holds up in a WebGL2 phone build, tested shaders and camera code |
| `research/03-pipelines-costs.md` | Meshy, Mixamo, CC0 packs, Blender, video mocap: prices and licences read 5 Dec 2026 |
| `research/04-case-studies.md` | How Little Kitty Big City, Stray, Goose, Lil Gator, DogWalk (a Godot dog game), Trico, Rain World and others made it feel alive |
| `research/05-astra-2d-route.md` | What Astra (ChatGPT images) is good for, with 9 prompt templates, and where it fails |
| `proof-project/` (+ `.zip`) | A Godot project: a code-built skinned dog, an old lady, a yard. 12 s scripted scene. Runs clean on 4.4.1 and 4.7.1. Its `kit/` is the reusable life kit this playbook refers to |
| `renders/` | `alive.mp4`, `still.mp4`, `before-after.mp4`, `alive.gif`, `contact-sheet.png`, hero stills |
| `step11-check/` | The step 11 drop-in run in real Godot for the first time: 3 fixes (`FIXES.md`), a life layer for the crow, mole and otter, `friends-alive.mp4` vs `friends-still.mp4` |

The proof numbers: the whole alive scene (dog, lady, 4,000 grass blades, washing, bunting, six sparrows, smoke) averages **14 draw calls and 18k triangles** (max 23 and 27k), and all the life scripts take about **1.2 ms per frame on a desktop CPU**. Expect several times that in WebAssembly on a phone: measure it there.

---

## 1. The route (decided)

**Life comes from code layered on a skeleton, not from more art or more clips.** Stephen's "everything looks still" is three missing things, all cheap:

1. **Nothing is ever fully at rest.** No breathing, blinking, weight shift, ear flick.
2. **Parts move together.** In life the eyes go first, then ears, head, neck, body; tail and ears arrive late and overshoot.
3. **Nothing reacts to forces or to her.** No skid, no squash on landing, no lean in turns, no neighbour glancing up, no birds lifting.

So, in order:

| Who | Route | Why |
|---|---|---|
| **The dog** | Rebuild the "body of shapes" as **one skinned ArrayMesh on a Skeleton3D** (as `proof-project/dog/` does: 33 bones, ~3,200 triangles, 3 draws), driven by the life kit: procedural gait, springs, look-at, breathing, squash. | One mesh instead of a pile of pivots saves draw calls, joints bend instead of gapping, and the same layer can later sit on a Meshy-rigged dog unchanged. |
| **Crow, mole, otter (and the cat)** | Keep the step 11 ArrayMesh + blend shapes. Add `step11-check/patched/game/friends/life/friend_life.gd`. | Proven in Godot: same 2 draws, same triangles, clearly livelier. No library has a stylized mole or otter anyway. |
| **People** | Code-built on a small Skeleton3D (hips, spine, chest, neck, head, arms, legs), as `proof-project/neighbour/`. Breath, blinks, weight shift, head tracks the dog, gestures with anticipation and overshoot. | Matches the town's look, costs 2 draws each. |
| **The world** | One shared wind (global shader uniforms) driving grass, bunting, washing, curtains, leaves and smoke in vertex shaders; MultiMesh grass that parts around her; a sparrow flock that reacts; lamp flicker. | Nearly free in draw calls; this is what makes the corner stop looking like a photo. |
| **Astra (Stephen's art)** | Still pictures only: a style frame, colour ramps and matcaps, painted textures (fur, brick, cobbles), flat world dressing (bunting, washing, leaves, smoke puffs). Never animation frames. | It drifts and swaps legs between images; code does the motion. |
| **Meshy** | Optional later upgrade for the dog's base gait only: rig the painted dog as a quadruped and use its dog clips, with this same life layer on top. **Only with Stephen's yes. Spend no credits on your own.** | Library clips are the floor, not the ceiling; the lean, skid, ears, tail and reactions are still code. |

Not on the route: Spine, Rive, Live2D or DragonBones (web exports break or need GDExtension headers), video-model sprite sheets (leg swaps, loop snaps, licence trouble), Mixamo for animals (humans only), Synty packs (licence forbids AI tools). Stop comparing against Red Dead 2 or The Last of Us dogs: that is motion capture plus thousands of clips.

---

## 2. Ten rules

1. **Every visible character is never fully still.** Breathing at minimum; blinks; a weight shift or ear flick every few seconds.
2. **Nothing moves on the same beat.** Different spring frequencies per part, decreasing outward (body > head > ears > tail tip). Like a band: the life is in them not all hitting at once.
3. **Eyes lead, tail follows.** Eyes, ears, head, neck, body, then tail and ears settle last.
4. **Springs, not lerps.** Never `lerp(a, b, 0.1)` per frame (frame-rate dependent). Use `kit/spring.gd` (frequency f, damping zeta, response r) or `1 - exp(-rate * dt)`.
5. **Loose parts are underdamped (zeta 0.2 to 0.5); the core is not (zeta 0.7 to 1.0).** Both bouncy = jelly dog; both stiff = statue.
6. **Anticipation never delays input.** The root moves on frame one; the crouch, lean-back and wind-up are a visual overlay. Every tap still answers within 50 ms.
7. **Squash keeps volume:** stretch `s` along one axis, `1 / sqrt(s)` on the other two.
8. **Gait is driven by distance, not time,** and stance feet are pinned in world space. No foot skate.
9. **Reactions beat loops.** The world answers her: neighbours glance (notice, pause, act), birds lift with staggered delays, objects wobble when bumped, the grass parts. Players remember cause and effect.
10. **Hold strong poses briefly.** After a big action, hold the pose (with tiny drift) so it reads. Constant motion is as tiring as none.

---

## 3. The life stack: order of operations each frame

Per character, every frame, in this order (the proof's `dog.gd update_life`):

1. `pose.begin_frame()`: reset the pose buffer to rest (or to the AnimationPlayer pose if clips are used: `reset_from_skeleton()`).
2. **Locomotion**: `gait.update()`: body spring, foot plant, leg IK, bob, pitch, roll, lean, skid, sit.
3. **Idle**: `idle.apply_to()`: breathing, blinks, weight shift, panting.
4. **Attention**: `look.update()`: eyes, then head, then neck; sniff pitch; curious tilt.
5. **Secondary**: tail and ear `SpringChain.update()`, fed by wag, mood and body acceleration.
6. `pose.apply()`: push all bone poses once.
7. **Squash** on the visual node (origin at the feet).

During a hit-stop (`juice.dt()` returns 0), **skip the whole update** so she holds her last pose. Rebuilding from rest with dt = 0 made her pop to standing in the first proof.

Why a pose buffer and not `SkeletonModifier3D`: the modifier's virtual method changed (`_process_modification()` in 4.4, `_process_modification_with_delta(delta)` in 4.5+). The buffer behaves the same on every 4.x. If the project is on 4.6+, the built-in `SpringBoneSimulator3D`, `LookAtModifier3D` and `TwoBoneIK3D` are fine alternatives on an imported rig (section 7).

---

## 4. Recipes

All code is in `proof-project/kit/` (tested on 4.4.1 and 4.7.1, typed GDScript, tabs, `preload`, no `class_name` needed). Copy the kit into the game as `game/life/` (a new folder no lane owns). Snippets below show the shape; read the file headers for the full API.

### 4.1 The spring (use it everywhere)

```gdscript
const Spring := preload("res://game/life/spring.gd")
# f = speed in Hz, zeta = damping (0.3 bouncy, 1 no overshoot), r = response (<0 winds up first, >1 overshoots at start)
var head_yaw := Spring.Angle.new(3.0, 0.6, 0.0)
var body := Spring.Vec3.new(2.8, 0.4, 1.0, global_position)

func _process(dt: float) -> void:
	var y := head_yaw.update(dt, target_yaw)	# takes the short way round
	visual.position = body.update(dt, root_position)
```

Variants: `Spring.Float`, `Spring.Angle`, `Spring.Vec3`, `Spring.Rot` (quaternion, never flips). Each has `update(dt, x)`, `reset(x)`, `set_params(f, zeta, r)`, and public `y` / `yd` you can kick (`yd += impulse`) for twitches.

### 4.2 Starting presets (tune by eye on a phone)

| Part | f (Hz) | zeta | r | Notes |
|---|---|---|---|---|
| Body follow (gait) | 2.8 | 0.4 | 1.0 | r = 1: no lag at steady speed, overshoots on a hard stop |
| Bob / pitch from legs | 8.0 | 0.7 | 0 | |
| Turn lean | 2.5 | 0.7 | 0 | roll ∝ turn rate × speed, cap ~12° |
| Head yaw/pitch | 3 to 4 | 0.6 | 0 | eyes 14 Hz, 0.9 |
| Tail chain (5 bones) | 2.6 | 0.28 | | falloff 0.12, limit 60°, gravity 0.12 |
| Ears (2 bones) | 3.6 | 0.22 | | falloff 0.25, limit 45° |
| Brows | 3.2 | 0.45 | 0 | |
| Squash bounce | 3.2 | 0.32 | 0 | stretch 4.0 / 0.8 |
| Camera position | 1.1 | 0.95 | 0.4 | look target 1.4 / 0.9 / 0.3 |
| Neighbour gesture arm | 2.6 | 0.38 | 0 | finger wag 9 Hz / 0.35 |

Keep every preset in one tuning resource or const table at the top of the file, with global exaggeration multipliers, so the whole cast stays consistent.

### 4.3 Tail and ears: spring chains

```gdscript
var tail := SpringChain.new(pose, ["tail1","tail2","tail3","tail4","tail5"], tip_offset)
tail.f = 2.6; tail.zeta = 0.28; tail.falloff = 0.12; tail.limit_deg = 60.0
tail.wag_axis = Vector3.UP; tail.wag_spread = 0.75
# each frame
tail.wag_amount = lerpf(0.2, 1.0, happiness)
tail.wag_freq = lerpf(1.5, 3.5, excitement)	# real dogs ~1.8 Hz; faster near a friend
tail.bias = 0.1	# wags lean to the dog's right for happy things
tail.update(dt)
ear_l.kick(1, outward * 0.8 + Vector3.UP * 0.6)	# an ear twitch
```

The chain reads body acceleration, so stops flop the ears forward and starts make them lag for free.

### 4.4 Look-at: eyes, then head, then neck

```gdscript
var look := LookAtDriver.new(pose, "chest", "neck", "head", ["eye_L","eye_R"], seed)
look.neck_share = 0.4; look.yaw_limit_deg = 95.0
look.set_target(lady.head_world())
look.notice(0.3)	# a sound: quick snap with overshoot, then settle
look.tilt = 0.25	# curious head roll
if look.big_shift: idle.blink_now()	# blink on big turns, as real eyes do
```

Clamp, then spring (never spring then clamp). Hold the head until the target drifts past `hold_deg`; micro-saccades on the eyes come from a seeded RNG.

### 4.5 Gait: walk, trot, gallop

```gdscript
var gait := QuadrupedGait.new(pose, self, legs, "hips", "spine", "chest")
gait.foot_planted.connect(func(leg, at, spd): dust.puff(at, -velocity, spd); sfx.step(ground_kind(at)))
gait.skid.connect(func(at, s): juice.add_trauma(0.25 * s); dust.puff(at, -velocity, s))
# you move the root however you like; the gait follows
gait.anticipate(0.12)	# on start: crouch + lean back, visual only
```

Inside: phase advances by distance (`phase += speed * dt / stride`); a gait table of phase offsets and duty factors blends walk (lateral sequence) → trot (diagonal pairs) → rotary gallop (measured in the proof: hind-right, hind-left, fore-left, fore-right within one frame of design); a leg swings only while its phase is past the duty factor, landing on a predicted point; analytic two-bone IK with a fixed pole per leg; body bob, pitch and roll from which legs are in the air. **Sneak** = lower body 20 to 30 %, longer stance, slow paw lifts with a hold at the top, head low and steady, tail low and still. The contrast sells both.

### 4.6 Breathing and idle life

```gdscript
var idle := Breath.new(seed)
idle.rate = 0.45	# breaths per second at rest; raise excite after a sprint to pant
idle.apply_to(pose, {"ribs": "ribs", "chest": "chest", "hips": "hips", "jaw": "jaw", "lids": "lids"})
idle.start_sniff(1.2)	# every 6 to 12 s idle near something interesting
```

Idle noise stays below ~0.5 Hz; only twitches (nose, ear flick) go fast, and only briefly. Layered sines at odd ratios or value noise, never one pure sine.

### 4.7 Squash and stretch

```gdscript
var squash := Squash.new()
squash.stretch_per_speed = 0.012; squash.max_stretch = 0.045
squash.impact(0.6)	# on landing, on the sit, on a bump
visual.basis = squash.update(dt, local_velocity)	# volume kept
```

Small on the dog (a few percent); bigger on the crow's hops and the mole's pop.

### 4.8 Blend-shape life for the code-built friends

Use `step11-check/patched/game/friends/life/friend_life.gd`. The friend's brain decides what it does; the `Life` child (`process_priority` 10) owns how it looks: the visual transform (hop squash, the mole's pop, the otter's bob and roll, breathing) and blend-shape weights (look-left/right, blinks, wing, tail, ear and whisker springs, sniffs). Adding blend shapes: `add_blend_shape()` before `add_surface_from_arrays()`; **keep idle weights at exactly 0** (the GPU only pays while a weight is non-zero and changing). On a narrow perch set meta `hop_range` = 0.

### 4.9 One wind for the whole corner

`kit/wind.gd` writes two global shader uniforms each frame (declare them in `project.godot` under `[shader_globals]`): `wind` (direction, base strength) and `gust` (a front that rolls across the corner at ~2.6 m/s every 6 to 12 s). Every sway shader `#include "res://game/life/wind.gdshaderinc"` and calls `wind_dir()` and `wind_gust(xz)`; scripts call `gust_at(world_pos)` so the dog's ears take the same gust. **Synchrony is what reads as weather instead of jiggle.**

```glsl
// in any spatial shader (wind_sway.gdshader is the full version)
#include "res://game/life/wind.gdshaderinc"
void vertex() {
	vec3 wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float free = UV.y;	// 0 pinned edge, 1 free edge
	float g = wind_gust(wp.xz);
	VERTEX.xz += wind_dir() * free * (0.03 + 0.12 * g) * sin(TIME * 2.3 + dot(wp.xz, vec2(0.7, 0.4)));
}
```

### 4.10 Grass that parts around her

`kit/grass_wind.gdshader` on one MultiMesh (4,000 three-triangle blades = 12k triangles, **1 draw**). Feed `pushers[24]` (x, z, radius, strength) from the dog, the people and a trail of recent paw positions that springs back over ~1.5 s; tanh clamping so overlaps never explode; trampled blades go paler. Set `use_custom_data` before `instance_count`, and add `extra_cull_margin` because the shader moves vertices.

### 4.11 Juice: hit-stop, shake, punch

```gdscript
juice.hit_stop(0.08, ["dog", "lady"])	# the steal: 60 to 100 ms; wind, camera, UI keep moving
var d := juice.dt(delta, "dog")	# use this delta in the dog's update
juice.add_trauma(0.3)	# shake = trauma², smooth noise, mostly rotational on phones
Juice.punch_scale(lunch_plate, 0.15, 0.25)	# a Node3D; for UI buttons use the same elastic Tween on Control.scale
```

Prefer this local hit-stop to `Engine.time_scale`. If you do use time scale, the UI, camera and restore timer must ignore it (`Tween.set_ignore_time_scale`, 4.4+).

### 4.12 Camera

`kit/follow_cam.gd`: offset in her heading frame, look-ahead (seconds of velocity), heading follow, shake from `juice`, and `shot_pos` / `shot_look` / `shot_weight` for framed moments. Cut on action rather than slow-blend through a wall. Keep a SpringArm3D (or a ray) so it never enters a wall (step 10 rule test).

### 4.13 Dust and particles

`kit/dust.gd`: a pool of one-shot **CPUParticles3D** for paw dust and splashes (each live puff is 1 draw for ~0.6 s). GPUParticles3D in the Compatibility renderer has no `emit_particle()`, trails or sub-emitters: use it only for continuous things (chimney smoke, drifting leaves, motes). Pre-warm every particle and shader material behind the loading screen.

### 4.14 The world answers back

- **Sparrows** (`proof-project/set/sparrows.gd`): one MultiMesh, 6 birds, **1 draw**, 2,844 triangles. Hop, peck, tail flick; `startle(from)` lifts them nearest-first with 0 to 0.3 s staggered delays, a lap, and back to perch. Trigger on bark, skid, sprint nearby, the train.
- **Neighbours notice**: when she comes within a few metres, look-at (slower, heavier springs than hers), a pause, then back to their routine.
- **Bumps**: a lamp post or bin wobbles on its own spring pivoted at its base; her head and ears kick sideways; a head-shake after.
- **Lamps and windows**: 0.5 Hz noise on emission plus a rare quick dip. 0 draws.
- **The three-speeds rule**: at any moment, at least three things move at different speeds on screen (fast: a flag or bird; medium: smoke or washing; slow: clouds, light, a neighbour's routine), plus her breathing.

### 4.15 Building a skinned body from tables

`kit/skinned_builder.gd`: `SkinnedBuilder.build(BONES, PARTS, SLOTS)` turns plain tables (spheres, tubes, tori, boxes; rigid `bone` or smooth `skin` weights) into one skinned ArrayMesh on a Skeleton3D, one surface per material slot. See `proof-project/dog/dog_body.gd` for the dog's tables. Set `MeshInstance3D.skeleton` explicitly (the default changed in 4.6). Rig conventions: face -Z, feet at y = 0, left is -X, every bone's rest basis is identity.

---

## 5. The 24 moments that make her feel alive

Build these one per commit after locomotion, each judged on a phone. Details and numbers in `research/01-craft-procedural.md` section 4.

1. Ears first, then head, to a sound. 2. Tail speeds up near a friend. 3. Whole-body wiggle when greeting. 4. Skid with dust on a hard stop. 5. Ears flop on landing. 6. Sniff when idle. 7. Look at the lunch (the gaze is the hint). 8. Steal hit-stop, then ears and tail snap. 9. Lean and head-lead in turns. 10. Anticipation crouch before a jump, stretch in the air, squash on landing. 11. Shake off after a splash. 12. Pant after a sprint, decaying. 13. Blinks, sometimes doubled; a slow blink when content. 14. Weight shifts and a paw reset when standing. 15. Circle before lying down after a long idle. 16. Head steadier than the body when trotting. 17. A body dip and a ground-specific sound per footfall. 18. Neighbours notice her. 19. The crow flinches and lifts off. 20. Gusts that roll down the street. 21. Bump reactions and a head-shake. 22. Startle hop on an unexpected sound. 23. Sneak that looks different from the trot. 24. One mood value driving tail, ears and head at rest.

The first three worth building after locomotion (what players single out in reviews): the bump and head-shake, the bark the world answers, and a comic stuck or tumble moment, plus the old lady's reaction ladder for the lunch heist.

---

## 6. Common mistakes (catch these in review)

Frame-rate-dependent lerps; everything on one tempo; everything critically damped (dead) or everything bouncy (jelly); pure sine idles; all parts starting together; foot skate from time-driven phase; a body that glides while legs paddle; IK knee flips (fixed pole, never full reach); squash without volume; anticipation that delays input; spinning the long way round (use `Spring.Angle`); look-at jitter at the limit (clamp then spring); high-frequency idle noise; low gravity for "big" jumps (floaty); springs exploding on a hitch (clamp dt to 1/30, sub-step); different exaggeration per character; nothing ever holds; mushy cross-fades between clips. Full list with fixes: `research/01-craft-procedural.md` section 5.

---

## 7. Godot version gates

**First, read `config/features` in the game's `project.godot`** and write the version in your release note. The kit and the step 11 life layer run on 4.4.1 and 4.7.1. Built-in nodes, if you want them on an imported rig:

| Need | Node | From |
|---|---|---|
| Head turn on a skeleton | `LookAtModifier3D` | 4.4 |
| Tail and ear jiggle on a skeleton | `SpringBoneSimulator3D` | 4.4 |
| Ears copying part of the head turn | `CopyTransformModifier3D`, `BoneConstraint3D` | 4.5 |
| Paws planting on kerbs and steps | `TwoBoneIK3D` (and other IK3D nodes); `LimitAngularVelocityModifier3D` to smooth snaps | 4.6 |
| Sneak/trot/run cycles kept in step while blending | BlendSpace1D/2D `sync_mode` | 4.7 |
| Hit-stop that leaves UI running | `Tween.set_ignore_time_scale` | 4.4 |

Do not use `SkeletonIK3D` (deprecated). If you write a custom `SkeletonModifier3D` and the version is unknown, define both entry points; each version calls only its own. Read modified bone poses in `modification_processed` / `skeleton_updated`, not `_process`.

---

## 8. Phone and web rules

- The web build is single-threaded by default: **CPU is the danger, not the GPU.** Animation, physics and game code share one core.
- Skinned meshes are expensive in the Compatibility renderer: **one skinned dog plus skinned people near the camera is the limit**; the friends stay blend-shape meshes. Throttle or stop the life update for anything off-screen or far away (update at 15 to 30 Hz beyond ~15 m, nothing when culled).
- Budget per view with the cast: under **150 draws, 60k triangles**. Grass is 1 draw per MultiMesh; bunting and washing merged into one mesh each; sparrows one MultiMesh; contact shadows as blob quads in one MultiMesh instead of sun shadows where shadows cost too much.
- Blend-shape idle weights exactly 0 when unused.
- A Label3D costs draw calls per glyph in Compatibility (a 13-character label cost ~23 draws in the step 11 check): use one 2D overlay for text.
- Measure on a real phone at 4x CPU throttle before trusting any number here. Desktop proof numbers are a ceiling, not a promise.

---

## 9. The checklist every step must pass

Copy this into your release note with each box ticked or the reason it is open.

**Alive**
- [ ] Every character on screen breathes and blinks; nothing visible is frozen for more than ~1 s (a 5-second idle capture shows motion on dog, every neighbour, every friend).
- [ ] At least three world things move at different speeds in every view, driven by the one shared wind.
- [ ] Parts are staggered: eyes before head, tail and ears settle after the body (check 8 consecutive frames after a start and a stop).
- [ ] Hard stop: skid, dust, body overshoot, ears forward. Start: anticipation overlay with no input delay (tap-to-motion under 50 ms).
- [ ] Turns lean; landing squashes with volume kept.
- [ ] At least one new "world answers back" reaction for this step's content (neighbour notices, birds lift, object wobbles).

**Correct**
- [ ] No foot skate in stance (trace or zoomed side frames); no pops when a hit-stop starts or ends; no IK knee flip.
- [ ] Springs are frame-rate independent: same look at 30 and 60 fps (render both).
- [ ] Runs with no errors or warnings in the Output panel on the project's Godot version.

**Cheap**
- [ ] Budget table for the busiest view with the cast: draws < 150, triangles < 60k.
- [ ] Life scripts' ms per frame measured (Time.get_ticks_usec around the updates), and on a phone if the box has one wired up.
- [ ] Off-screen and far characters throttled.

**Proven**
- [ ] A before/after capture: the same scripted beat with the life layers off and on (`--still` switch), as `renders/before-after.mp4` does.
- [ ] An 844 x 390 contact sheet of the step's key beats, including one 8-frame strip of consecutive frames for motion.
- [ ] Compared against `art/style/target.png` once Stephen has made one (section 11).

---

## 10. How to capture proof on the box

Godot's movie maker gives deterministic frames regardless of speed:

```
xvfb-run -a -s "-screen 0 1280x720x24" <godot> --path <project> --rendering-driver opengl3 \
	--resolution 844x390 --write-movie /tmp/out/f.png --fixed-fps 30 -- --seconds=12
ffmpeg -framerate 30 -i /tmp/out/f%08d.png -c:v libx264 -pix_fmt yuv420p -crf 20 alive.mp4
```

`proof-project/tools/capture.sh` wraps this. Give every scene a `--still` user argument that turns all life layers off, and a `--seconds=N` that quits, so before/after is one command each. Strip 8 consecutive frames into one tile (`ffmpeg -ss T -i clip.mp4 -vf "crop=...,scale=...,tile=4x2" -frames:v 1 strip.png`) to judge motion, not just poses.

---

## 11. Fitting it into step 10 and step 11

### Step 10 ("one corner you can live in")

| Step 10 asks | Do it with |
|---|---|
| Anticipation on start, lean into turns, skid on hard stops | `quadruped_gait.gd` (`anticipate`, turn lean, `skid` signal) on the skinned dog (4.5) |
| Ears and tail that lag and bounce | `spring_chain.gd` (4.3) |
| Paw dust and splash | `dust.gd` on `foot_planted` and `skid`, by `ground_kind()` (4.13) |
| Trot, run, sneak | gait table blend by speed; sneak overrides (4.5) |
| Bunting, washing, curtains sway; leaves; smoke | one wind + `wind_sway.gdshader`; GPU particles for smoke and leaves (4.9, 4.13) |
| Birds lift off the viaduct when a train passes | `sparrows.gd` `startle()` on the train event (4.14) |
| "Nothing on screen is frozen" | rules 1 and 9; checklist "Alive" |
| Camera behind her with look-ahead, never through a wall | `follow_cam.gd` + SpringArm3D (4.12) |
| Steal hit-stop, gulp, phone buzz | `juice.hit_stop(0.08, ...)`, gulp spring in `dog.gd`, punch-scale on UI (4.11) |
| "Tut tut": lady wags a finger, dog does a sheepish sit | `proof-project/neighbour/neighbour.gd` tut-tut gesture; gait `sit` + head tilt + ears back |
| Budget holds | section 8 |

**Lane order for step 10:** DOG swaps the body of shapes for the skinned dog and the kit first (it touches only DOG's own files plus a new `game/life/`); WORLD adds the wind globals and sway shaders; CAST gives each neighbour the neighbour rig, idle and notice; SOUND hooks `foot_planted`, `skid`, bark and sniff events. The DOG lane keeps the dog's existing public contract (signals, `hello_kind()`, etc.) unchanged.

### Step 11 ("friends below and above")

1. **Apply the three fixes** in `step11-check/FIXES.md` (look_test.gd shadowed `basis`, `AO_WALLS.duplicate()`, the dream `await` leak on 4.4). With them, all drop-in scripts and scenes run clean on 4.4.1 and 4.7.1 and every README contract passed a smoke test.
2. **Add the friends' life layer**: copy `step11-check/patched/game/friends/life/` and the patched `friend.gd`, `crow.gd`, `mole.gd`, `otter.gd` (or apply the friend parts of `CHANGES.diff` by hand). Same 2 draws and triangles each; blend shapes go from 4/3/3 to 7/5/7.
3. **Known weak spots to improve in the lane:** the crow's wing flick is only ~2 frames (lengthen to 5 to 8 with a spring); the otter's ear and whisker lag is invisible at game distance (exaggerate or drop); the mole should come up out of a hole, not on top of its hill; head turns made from blend shapes shorten the head mid-turn (keep angles under ~30°).
4. **The look test in real Godot** is close in mood to the proof render but not a match: the midday sky washes to white (`fog_sky_affect` 0.2 fixes it), bunting pale, night lamp halos smaller, the dog darker and more orange, distant brick and cobble shimmer, and the full look costs 68 to 84 draws, not ~40. Compare `step11-check/look/look-godot-vs-proof.png` and tune on a phone.
5. **Going below**: the 0.4 s iris gets anticipation (she noses the hill, 4 to 6 frames), and she is already mid-stride when the side view opens. The side camera is where the gait reads best: check footfalls there.

---

## 12. Astra and Meshy: when and how

**Astra jobs** (prompt templates A to I in `research/05-astra-2d-route.md`):
1. A style frame (template H) saved as `art/style/target.png`: every step compares its screenshots against it.
2. Palette, colour ramps and matcaps (template F) for one toon `light()` shader on lamp-lit things and a matcap for small props. Biggest visual change per hour.
3. Painted materials (templates D, E): brick, cobbles, plaster, chalk, fur via triplanar projection on the existing shapes.
4. Flat world dressing (template I): bunting, washing, leaves, smoke puffs, dust. Ask for a solid magenta background (ChatGPT transparency is unreliable); the builder keys it out in code, packs one atlas per family, and sways it with the wind shader.
Never ask Astra for animation frames of a character.

**Meshy (only with Stephen's yes):** Meshy added quadruped rigging on 18 Nov 2026, with 10 dog clips (walk, run, four idles, wag, eat, two petted) and borrowable fox and cat clips. Web app rigging and presets are listed at 0 credits on a paid plan; the API is 5 credits per rig and 3 per clip. If used: check the bone list for ear and tail bones first; import the clips as an AnimationLibrary in place (strip root motion); BlendSpace1D by speed; then run this same life stack with `pose.reset_from_skeleton()` as step 1 so the springs, look-at, lean, skid and squash layer on top. Judge it side by side with the code-built dog before replacing anything.

---

## 13. Where things live

```
biscuit-bandit/animation/
	ANIMATION-PLAYBOOK.md        this file
	FOR-STEPHEN.md               the plain-English summary
	BUILDER-NOTE.md              the paste note for the codespace
	research/01..05 + CONTEXT    the research
	proof-project/ (+ .zip)      the life kit and the dog/lady proof (Godot 4.4.1+)
	renders/                     alive / still / before-after / gif / contact sheet
	step11-check/                fixes, friends life layer, friends renders, look comparison
```
