# 02 — Godot 4 animation and "juice": what exists, what changed 4.0 to 4.7.1, and what holds up in a WebGL2 phone build

Research note for the Biscuit Bandit animation playbook. Written 5 Dec 2026. All web sources were read on 5 Dec 2026 unless a different date is given.

## How this was checked

- **Real engines.** Three official Linux builds were run here: 4.4.1-stable, 4.7-stable and 4.7.1-stable. Class lists, properties and methods were dumped with `--doctool` and `ClassDB`, and diffed. Small test projects were run in the Compatibility renderer (`--rendering-driver opengl3`, software Mesa llvmpipe, OpenGL 4.5 core) under a virtual display.
- **Version of arrival.** For every class or property marked "added in 4.x", the class reference XML was fetched at each git tag (4.0-stable through 4.7-stable) from github.com/godotengine/godot and checked for presence. The tag commit dates were: 4.0 on 2023-03-01, 4.1 on 2023-07-05, 4.2 on 2023-11-29, 4.3 on 2024-08-15, 4.4 on 2025-03-03, 4.4.1 on 2025-03-26, 4.5 on 2025-09-15, 4.6 on 2026-01-25, 4.7 on 2026-06-17 and 4.7.1 on 2026-07-13.
- **Renderer internals.** Claims about how the Compatibility renderer skins meshes, applies blend shapes and runs GPU particles come from reading the engine source at tag 4.7.1-stable (`drivers/gles3/...`). Links are given where used.
- **Not tested here:** a real phone, a web export in a browser, Safari or iOS. The software-GPU desktop proves "renders correctly in Compatibility", not "is fast on a phone". Phone-speed claims below are cited or marked unverified.

## The short version (plain English for Stephen)

1. **Godot got much better at living characters between 4.3 and 4.6.** Ready-made nodes now give a tail and ears that flop and settle (4.4), a head that turns to look at things (4.4), and feet that plant on the ground (4.6). All run in the web build, because they are CPU maths, not graphics features.
2. **The shape-built characters don't need any of that.** For the crow, mole, otter and people, "alive" comes from blend shapes (blink, tilt), small springs on parts (ears, tails, scarves) in a few lines of GDScript, and Tweens for squash and stretch. Tested code is below.
3. **The world can move for almost nothing.** Grass, bunting, washing, curtains and leaves can sway on the graphics card with a vertex shader, at no CPU cost. A tested grass field (4,000 blades, one draw call, bending away from the dog and her trail) is in section 6, with a proof picture beside this file.
4. **On phones, the danger is the CPU, not the graphics.** The web build runs on one thread by default, so animation, physics and game code share one core, and animated skeletons are known to be slow in the OpenGL renderer. One skinned dog plus shape-built friends is fine on paper; measure on a real phone.
5. **Phone-friendly juice:** small, mostly rotational shake; a 60 to 100 ms hit-stop on the steal (world slows, UI and camera keep moving); a tiny FOV kick; a few dozen particles at most.

## The feature table

"Compat/web" means the Compatibility renderer (WebGL 2.0), which is the only renderer Godot's web export supports ([docs: Exporting for the Web, 4.7](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_for_web.html)). A "Yes, CPU" entry means the feature is engine logic that does not touch the renderer, so it runs on the web, but costs main-thread time.

| Feature | Version added (checked against git tags) | Works in Compat/web? | Use it for, in Biscuit Bandit |
|---|---|---|---|
| AnimationPlayer, AnimationLibrary, Animation tracks (incl. blend-shape tracks) | 4.0 | Yes, CPU | Meshy dog clips; keyframed property animation of shape-built bodies |
| AnimationMixer (shared base of Player and Tree), `deterministic`, root-motion API, manual process mode + `advance()` | 4.2 | Yes, CPU | Throttling off-screen animation; root motion for the steal lunge |
| AnimationTree: StateMachine, BlendSpace1D/2D, BlendTree, OneShot, Blend2/3, Add2/Add3, Sub2, TimeScale, TimeSeek, Transition, per-node track filters | 4.0 | Yes, CPU | Dog locomotion (sneak, trot, run), one-shots (sniff, bark, grab), additive ear twitch or breathing |
| `playback_auto_capture`, OneShot `break_loop_at_end`, `use_custom_timeline` | 4.3 | Yes, CPU | Smooth blends into a new clip from whatever pose she is in |
| Animation markers, AnimationNodeExtension (custom tree nodes in script) | 4.4 | Yes, CPU | Loop sub-regions of a clip (tail wag loop inside a "happy" clip) |
| StateMachinePlayback `state_started` / `state_finished` signals | 4.5 | Yes, CPU | Fire paw dust and sounds on state changes |
| OneShot `abort_on_reset` | 4.6 | Yes, CPU | Cancelling an interrupted one-shot cleanly |
| BlendSpace1D/2D `sync_mode` (cyclic constant and cyclic mutable) | 4.7 | Yes, CPU | Keeps sneak/trot/run foot cycles in step while blending |
| SkeletonModifier3D (base class), PhysicalBoneSimulator3D, SkeletonIK3D moved under it | 4.3 | Yes, CPU | Custom procedural layers on the Meshy dog |
| `_process_modification_with_delta`, Skeleton3D manual mode + `advance()` | 4.5 (`Skeleton3D.advance` absent in 4.4.1, present in 4.7.1, verified) | Yes, CPU | Time-correct procedural layers; throttling |
| LookAtModifier3D, SpringBoneSimulator3D, RetargetModifier3D | 4.4 | Yes, CPU | Head tracking the old lady; tail and ear jiggle |
| BoneConstraint3D, CopyTransformModifier3D, AimModifier3D, ConvertTransformModifier3D, ModifierBoneTarget3D | 4.5 | Yes, CPU | Ears copying a fraction of head turn; jaw driven by a bone |
| IKModifier3D family: TwoBoneIK3D, ChainIK3D, SplineIK3D, IterateIK3D, FABRIK3D, CCDIK3D, JacobianIK3D; JointLimitationCone3D; LimitAngularVelocityModifier3D; BoneTwistDisperser3D | 4.6 | Yes, CPU | Paws planting on steps and kerbs; smoothing IK snaps |
| SkeletonIK3D | old; marked deprecated in the class docs since 4.0, still shipped in 4.7.1 | Yes, CPU | Nothing new: use 4.6 IK instead |
| BoneAttachment3D | 4.0 | Yes, CPU | Sticking the stolen sandwich to the dog's jaw bone |
| BoneMap, SkeletonProfile, SkeletonProfileHumanoid | 4.0 | Import-time only | Humanoid retargeting; for a dog you need a custom profile (no quadruped preset exists) |
| Blend shapes on an ArrayMesh built in code | 4.0 | Yes, GPU (tested here) | Blink, head tilt, breathing, wing fold on the step-11 friends |
| Tween; Curve resources | 4.0 | Yes, CPU | All UI and object juice |
| `Tween.tween_subtween`, `Tween.set_ignore_time_scale`, `Timer.ignore_time_scale` | 4.4 | Yes, CPU | Hit-stop that leaves UI and camera running |
| `Tween.tween_await` (AwaitTweener) | 4.7 | Yes, CPU | Wait for a signal mid-sequence |
| GPUParticles3D | 4.0; in the Compatibility renderer from 4.2 | Yes, with limits: no trails, no sub-emitters, no `emit_particle()`, no SDF collision; disabled on Adreno 3xx | Chimney smoke, drifting leaves, ambient motes |
| CPUParticles3D | 4.0 | Yes, CPU | Paw dust and splashes as short one-shot bursts |
| MultiMesh with per-instance custom data (`INSTANCE_CUSTOM`) | 4.0 | Yes (tested here) | Grass, flowers, leaves on the ground, cobble debris |
| 3D physics interpolation | 4.4 (2D in 4.3) | Yes, CPU | Smooth motion if you drop the physics tick to 30 on phones |
| Jolt Physics | Built-in module 4.4 (experimental); default for new 3D projects from 4.6 | Present in builds; web speed unverified | Only if you use rigid bodies |
| Single-threaded web export (default), Web Audio "Sample" playback | 4.3 | Web only | The default you are probably already using |
| WebAssembly SIMD in web builds | 4.5 | Web only | Free speed-up; nothing to do |
| VirtualJoystick node | 4.7 | Yes | On-screen stick for phone play, if wanted |
| SpringArm3D, Camera3D | 4.0 | Yes, CPU (SpringArm does a physics ray or shape cast) | Camera that never goes through a wall |

Sources for the table: release pages for [4.3](https://godotengine.org/releases/4.3/), [4.4](https://godotengine.org/releases/4.4/), [4.5](https://godotengine.org/releases/4.5/), [4.6](https://godotengine.org/releases/4.6/) and [4.7](https://godotengine.org/releases/4.7/); [Godot 4.2 arrives in style](https://godotengine.org/article/godot-4-2-arrives-in-style/) (30 Nov 2023); [Inverse kinematics returns to Godot 4.6](https://godotengine.org/article/inverse-kinematics-returns-to-godot-4-6/) (16 Dec 2025); [class reference XML](https://github.com/godotengine/godot/tree/4.7.1-stable/doc/classes) at each tag. (A secondary summary dated SpringBoneSimulator3D to 4.5; the 4.4 release page, the 4.4-stable tag and the 4.4.1 binary all show **4.4**.)

---

## 1. AnimationPlayer, AnimationTree, AnimationMixer, AnimationLibrary, root motion, retargeting

### What each piece is

- **AnimationPlayer** plays keyframed clips. Clips live in **AnimationLibrary** resources, addressed as `"library/clip"` (the default library has an empty name). A track can animate any property, so a shape-built body can be keyframed: `Ears:rotation`, `Body:scale`, a shader parameter, or a blend-shape weight (the `Animation.TYPE_BLEND_SHAPE` track type exists in 4.0 and later; constant value 4, checked in both binaries).
- **AnimationMixer** is the shared base of AnimationPlayer and AnimationTree, added in 4.2 to bring them to parity ([4.2 release article](https://godotengine.org/article/godot-4-2-arrives-in-style/)). It owns the root-motion API (`root_motion_track`, `get_root_motion_position()`, `root_motion_local`), `deterministic` blending and `callback_mode_process`. `ANIMATION_CALLBACK_MODE_PROCESS_MANUAL` plus `advance(delta)` lets you tick a mixer yourself. That is the main tool for throttling animation on phones (section 8).
- **AnimationTree** blends clips. Its root can be:
  - an **AnimationNodeStateMachine**, with transitions of type Immediate, Sync or At End, advance conditions and expressions, and `travel()` from code ([docs: Using AnimationTree, 4.7](https://docs.godotengine.org/en/4.7/tutorials/animation/animation_tree.html));
  - an **AnimationNodeBlendSpace1D or 2D**, which blends by a parameter such as speed;
  - an **AnimationNodeBlendTree**, a graph of Blend2/3, Add2/3, Sub2, OneShot, TimeScale, TimeSeek and Transition nodes.
- **Filters.** Blend nodes can filter which tracks they affect. The docs say this "can be useful for layering animations on top of each other" ([animation_tree docs](https://docs.godotengine.org/en/4.7/tutorials/animation/animation_tree.html)). This is how you add an ear-twitch or breathing clip with Add2 to the ear or chest bones only, on top of locomotion.
- **OneShot** is driven from code with `animation_tree.set("parameters/OneShot/request", AnimationNodeOneShot.ONE_SHOT_REQUEST_FIRE)` (same page).

### What changed by version (verified at tags)

| Version | Changes |
|---|---|
| 4.2 | AnimationMixer; `deterministic`; manual process mode; `GPUParticles3D.interp_to_end` |
| 4.3 | `AnimationPlayer.playback_auto_capture`; OneShot `break_loop_at_end`; `AnimationNodeAnimation.use_custom_timeline` |
| 4.4 | Animation markers ("subregions of an animation that can be jumped to or looped", [4.4 release](https://godotengine.org/releases/4.4/)); AnimationNodeExtension |
| 4.5 | `state_started` and `state_finished` signals on the state machine playback |
| 4.6 | OneShot `abort_on_reset` |
| 4.7 | BlendSpace `sync_mode` |

**What 4.7's `sync_mode` does.** It has four options:
- **None:** inactive clips freeze.
- **Independent:** equivalent to the old `sync = true`.
- **Cyclic constant:** every clip is time-scaled to one `cyclic_length`.
- **Cyclic mutable:** the cycle length is computed from the active blend weights. The class docs call it "self-normalizing: a solo animation plays at normal speed".

For a dog blending sneak, trot and run of different lengths, cyclic mutable is what keeps paws from sliding mid-blend. It only exists in 4.7 or later. Source: class reference `AnimationNodeBlendSpace1D.xml` at 4.7.1-stable.

### Root motion

For a code-driven dog, the usual pattern is the reverse of root motion: move her by code and drive the BlendSpace1D and a TimeScale node from her real speed, so feet match the ground. Keep root motion for authored moves whose distance matters, like the lunge on the steal.

### Retargeting and quadrupeds

- **BoneMap** maps your skeleton's bone names onto a **SkeletonProfile**.
- **SkeletonProfileHumanoid** is the only built-in preset: 56 bones in a T-pose (class reference).
- **RetargetModifier3D** (4.4) transfers poses at runtime between skeletons with different rests.
- **There is no quadruped profile** in 4.7.1. The class list in the binary has only SkeletonProfile and SkeletonProfileHumanoid. The retargeting docs say that if you need a different profile, "you can export a SkeletonProfile from the editor by selecting a Skeleton3D and using the Skeleton3D menu" ([docs: Retargeting 3D skeletons](https://docs.godotengine.org/en/4.7/tutorials/assets_pipeline/retargeting_3d_skeletons.html)).

**Upshot:** if Meshy makes both the dog's rig and its clips, no retargeting is needed.

---

## 2. SkeletonModifier3D and its children

### What the system is

SkeletonModifier3D arrived in 4.3 ("The AnimationMixer grew new bones", [4.3 release](https://godotengine.org/releases/4.3/)). Modifiers are children of a Skeleton3D. In the class doc's words, "if there is an AnimationMixer, a modification always performs after playback process of the AnimationMixer."

The designer's write-up ([Design of the Skeleton Modifier 3D](https://godotengine.org/article/design-of-the-skeleton-modifier-3d/), Silc Renew, 12 Aug 2024) explains the rules:
- "The processing order between modifiers is guaranteed to be the same as the order of the children."
- The update is a deferred call, run once per frame.
- Modifications are temporary: they are "immediately discarded after it is applied to the skin."

### Processing order, verified here

The test made a Skeleton3D in code with two modifiers in this child order: a custom wag modifier, then a SpringBoneSimulator3D. Logging their `modification_processed` signals and `Skeleton3D.skeleton_updated` gave the order **wag, then spring, then skeleton_updated**, in both 4.4.1 and 4.7.1.

That matches the rule: **AnimationMixer, then each modifier in child order, then the skin update.**

The test also confirmed the "temporary" rule: the tail tip read `(0, 0, 0, 1)` in `_process` but `(0, -0.0527, 0, 0.9986)` inside the spring's `modification_processed`. So **read modified poses in `modification_processed` or `skeleton_updated`**, never in `_process`.

### The children, by version (all verified as classes in the 4.7.1 binary; arrival checked at git tags)

| Version | Class | What it does |
|---|---|---|
| 4.3 | PhysicalBoneSimulator3D | Parent of PhysicalBone3D nodes; ragdolls. Overkill here. |
| 4.4 | LookAtModifier3D | Rotates one bone to face a target. Has `use_angle_limitation`, `primary_limit_angle` and `primary_damp_threshold` ("feel more resistance the more it rotate to the edge limit"), and time-based smoothing via `duration`, `transition_type` and `ease_type` (the same enums as Tween). `relative` was added in 4.6. **Use: the dog's head (and then eyes) track the sandwich or the old lady.** |
| 4.4 | SpringBoneSimulator3D | "Can be used to wiggle hair, cloth, and tails"; "attempts to return the original pose after modification". See details below. |
| 4.4 | RetargetModifier3D | Runtime pose transfer between skeletons with different rests. |
| 4.5 | BoneConstraint3D (base), CopyTransformModifier3D, AimModifier3D, ConvertTransformModifier3D | Make a bone follow another bone or a node. In 4.6 the reference can be a Node3D ([IK article](https://godotengine.org/article/inverse-kinematics-returns-to-godot-4-6/)). **Use: ears copy 30% of the head's turn; the tail base copies a little of hip sway.** |
| 4.5 | ModifierBoneTarget3D | Like BoneAttachment3D, but runs inside the modifier cycle, so it is a correct target for other modifiers. |
| 4.6 | IKModifier3D (base) | Base of the IK solvers below. |
| 4.6 | TwoBoneIK3D | "Requires a pole target. It provides deterministic results". **Use: one per leg to plant paws on kerbs and steps.** |
| 4.6 | ChainIK3D (base), SplineIK3D, IterateIK3D (base) with FABRIK3D, CCDIK3D and JacobianIK3D | Longer chains. Iterative solvers have `max_iterations`, `min_distance`, `deterministic` and per-joint limits (`JointLimitationCone3D`). The IK article warns that with deterministic mode on and few iterations, "the end bone may never reach its goal". |
| 4.6 | LimitAngularVelocityModifier3D | Caps how fast bones may rotate. The article: deterministic IK "cannot avoid causing rotation with large angular velocities by its design". Put this after IK to stop snaps. |
| 4.6 | BoneTwistDisperser3D | Spreads a twist down a chain (a neck turning smoothly rather than at one joint). |
| (old) | SkeletonIK3D | Docs mark it deprecated (`deprecated=""` on the class in 4.7.1; `is_deprecated="true"` already in 4.0). Its `interpolation` is deprecated in favour of `SkeletonModifier3D.influence`. **Don't use it.** Note: the official `3d/ik` demo in godot-demo-projects (checked at commit 281a99f, 25 Nov 2026) still uses SkeletonIK3D plus a script FABRIK, so it is out of date as a model. |
| 4.0 | BoneAttachment3D | Not a modifier. Copies (or overrides) a bone's transform onto a Node3D. Use it to carry the stolen lunch in the jaw. |

### SpringBoneSimulator3D in more detail

Use it for **dog tail and ears, the crow's tail feathers, scarves.** Facts from the class doc:
- It does not support Y-shaped chains.
- Each joint gets stiffness, drag and gravity, and these can be set by a Curve.
- It has self-standing collision shapes (`SpringBoneCollisionSphere3D`, `Capsule3D`, `Plane3D`) that are separate from the physics server, so they are cheap.
- Scaling the skeleton breaks it.
- `external_force` (4.5) is "useful for effects such as wind". **Use: hook it to the same wind value as the grass shader.**
- `reset()` should be called after a hard animation cut to stop a violent swing.

### All of these are CPU work

None of these nodes touch the renderer, so they run in Compatibility and on the web (SpringBoneSimulator3D and a custom modifier were tested on a code-built 4-bone tail with `opengl3`, in 4.4.1 and 4.7.1). They cost main-thread CPU, the scarce resource on a single-threaded web build. No benchmarks are published, so **profile on a phone before stacking modifiers.**

### Writing a custom modifier in GDScript (tested on 4.4.1 and 4.7.1)

**The entry point changed in 4.5:**
- 4.3 and 4.4 call `_process_modification()`.
- 4.5 added `_process_modification_with_delta(delta)`. In 4.7.1 the class docs mark the old one deprecated ("Use `_process_modification_with_delta` instead").

**Tested behaviour when a script defines both:**
- 4.7.1 called only `_with_delta` (20 calls, 0 old calls).
- 4.4.1 called only the old one (21 calls).

So the pattern below works on every 4.3+ version without double-running.

```gdscript
class_name TailWagModifier
extends SkeletonModifier3D
## Procedural wag spread along a bone chain. Runs after the AnimationPlayer/Tree,
## and before any modifier placed below it (child order = processing order).

@export var bone_names: PackedStringArray = []
@export var wag_degrees: float = 25.0
@export var wag_hz: float = 2.5
var _t: float = 0.0

# Godot 4.5+ calls this one (delta comes from the Skeleton3D).
func _process_modification_with_delta(delta: float) -> void:
	_t += delta
	var skel: Skeleton3D = get_skeleton()
	if skel == null:
		return
	var angle: float = deg_to_rad(wag_degrees) * sin(_t * TAU * wag_hz)
	for n in bone_names:
		var i: int = skel.find_bone(n)
		if i < 0:
			continue
		var pose_rot: Quaternion = skel.get_bone_pose_rotation(i)
		skel.set_bone_pose_rotation(i, pose_rot * Quaternion(Vector3.UP, angle / float(bone_names.size())))

# Godot 4.3/4.4 call this one instead. Never both (verified).
func _process_modification() -> void:
	_process_modification_with_delta(get_process_delta_time())
```

**Rules for custom modifiers:**
- Always apply 100% of your effect; Skeleton3D blends `influence` for you (class doc).
- Put it **above** SpringBoneSimulator3D in the child list if the spring should react to it.
- If inputs come from physics, set `Skeleton3D.modifier_callback_mode_process` to Physics ([design article](https://godotengine.org/article/design-of-the-skeleton-modifier-3d/)).
- **Headless pitfall:** on a fresh checkout with no editor import, `class_name` types are unknown (`Could not find type "TailWagModifier"`). Use `preload("res://tail_wag_modifier.gd")`.
- **4.6 change:** `MeshInstance3D.skeleton` no longer defaults to `..` (setting `animation/compatibility/default_parent_skeleton_in_mesh_instance_3d`, ProjectSettings reference 4.7.1). Code-built skinned meshes must set `mesh_instance.skeleton = mesh_instance.get_path_to(skeleton)`.

### For shape-built characters: secondary motion without a skeleton (tested)

The crow, mole, otter and people are Node3D trees of primitives, or one ArrayMesh, with no Skeleton3D, so SkeletonModifier3D does not apply to them. Ears, tails, beaks and scarves can lag and settle with a damped spring on a pivot Node3D. Tested on 4.4.1 and 4.7.1: after a sudden +X start, the ear tip tilted to x = -0.042 (it lagged behind) and returned to rest.

```gdscript
extends Node3D
## Put on a pivot Node3D (ear, tail, scarf end). The part points up +Y at rest.
## It swings opposite to how its parent accelerates, then settles.

@export var stiffness: float = 120.0   # higher = snappier return
@export var damping: float = 9.0       # higher = less wobble
@export var max_angle_deg: float = 35.0
@export var gain: float = 0.06         # how much body acceleration becomes swing

var _angle := Vector2.ZERO   # x = pitch, y = roll (radians)
var _vel := Vector2.ZERO
var _prev_pos := Vector3.ZERO
var _prev_vel := Vector3.ZERO
var _rest: Basis

func _ready() -> void:
	_rest = transform.basis
	_prev_pos = global_position

func _process(delta: float) -> void:
	if delta <= 0.0:
		return
	var v: Vector3 = (global_position - _prev_pos) / delta
	var a: Vector3 = (v - _prev_vel) / delta
	_prev_pos = global_position
	_prev_vel = v
	var local_a: Vector3 = get_parent_node_3d().global_basis.inverse() * a if get_parent_node_3d() else a
	var target := Vector2(-local_a.z, local_a.x) * gain  # lag opposite to acceleration
	var lim: float = deg_to_rad(max_angle_deg)
	target = target.clamp(Vector2(-lim, -lim), Vector2(lim, lim))
	_vel += ((target - _angle) * stiffness - _vel * damping) * delta
	_angle += _vel * delta
	transform.basis = _rest * Basis.from_euler(Vector3(_angle.x, 0.0, _angle.y))
```

The values are untuned starting points. A first draft had the lag sign backwards (the ear leaned into the motion); only the test caught it, so check motion by eye or with a print.

---

## 3. Blend shapes (morph targets) on an ArrayMesh built in code

### How to add them (tested)

Blend shapes on an ArrayMesh built in code were tested in the Compatibility renderer, in 4.4.1 and 4.7.1. Setting the weight from 0 to 1 changed 342 sampled pixels on screen.

```gdscript
var m := ArrayMesh.new()
m.blend_shape_mode = Mesh.BLEND_SHAPE_MODE_NORMALIZED
m.add_blend_shape("blink")              # must come BEFORE add_surface_from_arrays
# `shape` is an Array sized Mesh.ARRAY_MAX holding ONLY ARRAY_VERTEX (+ ARRAY_NORMAL / ARRAY_TANGENT if the base has them),
# same vertex count and order as the base surface.
m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, base_arrays, [shape])
mesh_instance.mesh = m
mesh_instance.set_blend_shape_value(0, 1.0)            # or find_blend_shape_by_name("blink")
# Animate by Tween: tween_property(mesh_instance, "blend_shapes/blink", 1.0, 0.06)
# or by an Animation track of type TYPE_BLEND_SHAPE.
```

### How the Compatibility renderer pays for them (read from the 4.7.1 source)

Blend shapes and skinning are both done **on the GPU with a transform-feedback pass** that writes a deformed copy of the vertices into a per-instance buffer ([mesh_storage.cpp `update_mesh_instances`](https://github.com/godotengine/godot/blob/4.7.1-stable/drivers/gles3/storage/mesh_storage.cpp), [skeleton.glsl](https://github.com/godotengine/godot/blob/4.7.1-stable/drivers/gles3/shaders/skeleton.glsl)). The details:

- **The pass runs only when the instance is dirty.** That means a blend weight changed or the skeleton's version changed (`mesh_instance_check_for_update`). A friend whose blink weight sits at 0 between blinks costs nothing extra on those frames.
- **When it does run, each blend shape with a non-zero weight costs one extra pass over all vertices.** The loop skips shapes where `Math::is_zero_approx(weight)`. The last shape is always folded into the final pass, which also applies the skeleton if there is one.
- **The mesh keeps its draw calls**, but each surface of a blend-shaped mesh carries extra vertex buffers (one per shape, plus two working buffers per instance).

### What this means for step 11's friends

Each friend is ~700 to 1,100 triangles (likely 500 to 1,500 vertices) with 3 or 4 shapes. Animating all shapes every frame costs about 4 tiny GPU passes per friend: negligible next to the 60k-triangle budget.

**Two practical rules:**
1. Leave weights at exactly 0 when idle, so the pass is skipped.
2. Prefer one shape per expression to many small combined ones.

### Limits and pitfalls

- **No fixed maximum count** of blend shapes was found in the GLES3 code; the shader is run once per active shape. Memory is roughly one extra vertex buffer per shape. *Unverified: practical limits on low-memory phones.*
- **Pitfall:** the arrays passed for each shape may only hold vertex, normal and tangent data, matching the base surface's format.
- Blend shapes also work on skinned meshes, and the renderer applies them first ("Always process blend shapes first").

---

## 4. Tweens and Curves: snappy UI and object juice

### Tween basics (class reference 4.7.1)

- Create tweens with `create_tween()` on a node or on the SceneTree. `Tween.new()` is invalid.
- Tweeners run in sequence by default. `parallel()` makes the next tweener run at the same time as the previous one. `set_parallel(true)` makes all following tweeners parallel, and `chain()` returns to sequence.
- `set_trans()` and `set_ease()` set the curve. The defaults are `TRANS_LINEAR` and `EASE_IN_OUT`.
- `bind_node()` stops a tween when its node leaves the tree, and kills it when the node is freed. **Always bind, or use `node.create_tween()`, which binds automatically**, so a tween never animates a freed object.
- New in 4.4: `tween_subtween()` (nest a reusable mini-sequence) and `set_ignore_time_scale(true)` (run in real time).
- New in 4.7: `tween_await(signal)`, which waits for a signal mid-sequence; `has_tweeners()`.

### Hit-stop test (4.4.1 and 4.7.1)

With `Engine.time_scale = 0.05`, two 0.25 s tweens were started. After 20 frames:
- the tween with `set_ignore_time_scale(true)` had **finished** (x = 1.0);
- the normal one had barely moved (y = 0.13).

This is the mechanism for a hit-stop that freezes the world but keeps UI and camera alive. `SceneTree.create_timer(time, process_always, process_in_physics, ignore_time_scale)` has had the `ignore_time_scale` parameter since 4.0, so the timer that ends the freeze can run in real time too.

Per the Engine class reference, **`Engine.time_scale` does not slow audio**. Use `AudioServer.playback_speed_scale` for that. *Unverified: whether that works under the web's Sample playback mode.*

### Recipes that feel good (craft guidance, not engine facts; tune by eye)

- **Button press (the 50 ms rule):** on the input event, in the same frame, scale the button to 0.92 over 0.05 s with `TRANS_QUAD`/`EASE_OUT`, then back to 1.0 over 0.18 s with `TRANS_BACK`/`EASE_OUT`. Start the visual response in the same input callback. Don't wait for game logic.
- **Squash and stretch on landing or stopping:**
  ```gdscript
  var tw := body.create_tween()
  tw.tween_property(body, "scale", Vector3(1.15, 0.85, 1.15), 0.06).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
  tw.tween_property(body, "scale", Vector3.ONE, 0.25).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)
  ```
  Keep the volume roughly constant (x·y·z ≈ 1).
- **Anticipation before a start:** 0.08 s lean back plus a slight squash, then the move.
- **Kill before restart.** Keep a reference and call `kill()` on the old tween before starting a new one on the same property, or tweens fight.
- **Curves.** A `Curve` resource, sampled with `curve.sample(t)`, gives hand-drawn timing for things like ear flop strength against speed, or the shape of a sniff. SpringBoneSimulator3D also takes Curves for per-joint stiffness and drag.
- **Prefer tweens over AnimationPlayer** for values decided at runtime. The class doc says interpolating "a dynamically-chosen camera zoom value is best done with a Tween". Prefer AnimationPlayer for authored, multi-track moments.

The official `2d/tween` demo uses the Compatibility renderer and shows every transition type ([godot-demo-projects](https://github.com/godotengine/godot-demo-projects), README checked at commit 281a99f).

---

## 5. Particles in Compatibility and on the web

### Facts

- **GPU particles in the Compatibility renderer since 4.2.** The 4.2 release article says "GPU particles are supported by all rendering backends in Godot 4" ([30 Nov 2023](https://godotengine.org/article/godot-4-2-arrives-in-style/)).
- **How they run.** In the GLES3 driver, GPU particles are simulated with transform feedback ([particles_storage.cpp at 4.7.1](https://github.com/godotengine/godot/blob/4.7.1-stable/drivers/gles3/storage/particles_storage.cpp)).
- **What the Compatibility renderer refuses** (from warnings in that file):
  - "The Compatibility renderer does not support particle trails."
  - "...does not support particle sub-emitters."
  - "...does not support manually emitting particles" (`emit_particle()`).
  - "SDF Particle Colliders are not available in the Compatibility renderer."
  - "Due to driver bugs, GPUParticles are not supported on Adreno 3XX devices. Please use CPUParticles instead."
- **What is supported:** box and sphere attractors and colliders, and height-field collision (same file). Vector-field attractors are handled by the same attractor code path, but were not tested.
- The renderer comparison table agrees: particle trails and particle SDF collision are "Not supported" in Compatibility ([docs: Overview of renderers, 4.7](https://docs.godotengine.org/en/4.7/tutorials/rendering/renderers.html)).
- **CPU particles** "work on a wider range of hardware and provide better support for older devices and mobile phones", but "are not as performant" and "can't render as many individual particles" ([docs: 3D particles index, 4.7](https://docs.godotengine.org/en/4.7/tutorials/3d/particles/index.html)).
- **Tested here:** both GPUParticles3D and CPUParticles3D emitted and rendered in the Compatibility renderer in 4.4.1 and 4.7.1.
- **First-use stutter.** Each particle material compiles a shader the first time it appears, which stalls the render thread in Compatibility ([issue #86731](https://github.com/godotengine/godot/issues/86731)). Calinou's advice (forum, Dec 2023): "Show all effects behind a solid wall or sprite for 1 frame when the game loads" ([thread](https://forum.godotengine.org/t/handling-particle-shader-compilation-lag-in-godot-4-web-compatibility-renderer/36170)).

### Choice per effect (recommendation)

| Effect | Pick | Why and how |
|---|---|---|
| **Paw dust** (per step, per skid) | CPUParticles3D, `one_shot`, 4 to 8 particles, lifetime 0.3 to 0.5 s, a pool of 3 or 4 emitters used round-robin | GPU `emit_particle()` is not available in Compatibility, so "puff exactly here, now" means restarting a whole emitter. A small CPU pool is predictable, avoids the Adreno 3xx hole, and costs little CPU at this size. Fire from `state_started` signals or footfall method tracks. |
| **Splashes** (puddles, trough) | Same pool pattern, plus an expanding ring on a flat quad driven by a Tween on scale and alpha | Decals are "Not supported" in Compatibility (renderers table), so draw the ring as a quad. |
| **Drifting leaves** | GPUParticles3D, continuous, 10 to 20 particles, long lifetime, gentle turbulence. Or skip particles: a MultiMesh of leaves whose fall-and-wrap loop lives in a vertex shader | Ambient and continuous, so GPU particles suit. The shader version costs zero CPU and zero particle-system overhead. |
| **Chimney smoke** | GPUParticles3D, continuous, 8 to 16 soft billboard quads, rising, growing, fading | On phones, the cost is overdraw from large transparent quads, not particle count. Keep quads few and not too big on screen. |
| **The "steal" burst** (crumbs, stars) | CPUParticles3D one-shot, 20 to 30 particles | One-off; fits in the hit-stop. |

Each particle system is at least one draw call per draw pass. Five emitters on screen is five draw calls against the 150 budget. *Unverified: the actual frame cost of GPUParticles3D against CPUParticles3D on a WebGL2 phone. No primary benchmark was found.*

---

## 6. Shaders for idle life: grass, bunting, washing, curtains, leaves

### The tested grass field

Proof image: `02-grass-proof.png`, beside this file. It has three stacked 844×390 frames:
1. Wind only.
2. The dog (orange capsule) in the grass, with her trail running to the right.
3. The same frame with `debug_push` on, which tints pushed blades red.

**How it was rendered:** Godot 4.7.1, Compatibility renderer (`gl_compatibility` / `opengl3`), with `--fixed-fps 60`. The same project rendered identically in 4.4.1. The renderer reported **3 draw calls and 23,458 primitives** for that view (ground, 4,000 grass blades as one MultiMesh, dog). An earlier camera angle with nine bunting flags in view reported 12 draw calls: **each separate flag MeshInstance3D costs a draw call** (see the bunting note below).

#### The shader: `grass.gdshader` (spatial, Compatibility-safe, no textures)

```glsl
// Wind + push grass for the Compatibility renderer (WebGL2).
// Blade mesh: COLOR.r = bend weight (0 at root = pinned, 1 at tip).
// MultiMesh custom data (INSTANCE_CUSTOM): r = phase 0..1, g = stiffness 0..1, b = tint 0..1.
shader_type spatial;
render_mode cull_disabled, world_vertex_coords, specular_disabled, diffuse_lambert;

uniform vec3 base_color : source_color = vec3(0.18, 0.36, 0.10);
uniform vec3 tip_color : source_color = vec3(0.70, 0.85, 0.35);
uniform vec2 wind_dir = vec2(1.0, 0.35);
uniform float wind_strength = 0.18;   // everyday sway, metres at tip
uniform float wind_speed = 0.6;       // how fast the noise field scrolls
uniform float gust_strength = 0.35;   // extra push when a gust band passes
uniform float gust_spacing = 9.0;     // metres between gust bands
uniform float gust_speed = 4.0;       // metres per second the bands travel
uniform vec3 push_pos = vec3(10000.0, 0.0, 10000.0); // the dog, world space (far away = off)
uniform float push_radius = 0.9;
uniform float push_strength = 0.75;
uniform vec4 trail[8];                // xyz = old dog positions, w = 0..1 strength (fades as it ages)
uniform bool debug_push = false;      // tint pushed blades red while tuning

varying float v_tip;
varying float v_tint;
varying float v_pressed;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float value_noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	float a = hash21(i);
	float b = hash21(i + vec2(1.0, 0.0));
	float c = hash21(i + vec2(0.0, 1.0));
	float d = hash21(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec2 push_from(vec2 blade_xz, vec3 source, float radius, float strength) {
	vec2 away = blade_xz - source.xz;
	float d = length(away);
	float f = (1.0 - smoothstep(0.0, radius, d)) * strength;
	return (d > 0.0001 ? away / d : vec2(0.0)) * f;
}

void vertex() {
	float bend = COLOR.r;               // 0 root, 1 tip
	float bend2 = bend * bend;          // curve: root stays planted
	vec2 dir = normalize(wind_dir);
	vec2 root_xz = MODEL_MATRIX[3].xz;  // this blade's instance origin, world space
	float phase = INSTANCE_CUSTOM.r * 6.2831;
	float stiff = mix(0.6, 1.2, INSTANCE_CUSTOM.g);

	// 1) Ambient sway: scrolling world-space noise + a small per-blade flutter.
	float n = value_noise(root_xz * 0.35 - dir * TIME * wind_speed);
	float flutter = sin(TIME * 3.1 + phase) * 0.25;
	float sway = (n * 2.0 - 1.0 + flutter) * wind_strength;

	// 2) Gusts: bands travelling along the wind direction, sharpened with pow.
	float g = sin((dot(root_xz, dir) - TIME * gust_speed) * 6.2831 / gust_spacing);
	sway += pow(max(g, 0.0), 6.0) * gust_strength;

	vec2 offset = dir * sway / stiff;

	// 3) Interaction: bend away from the dog and from her recent trail.
	vec2 push = push_from(root_xz, push_pos, push_radius, push_strength);
	for (int i = 0; i < 8; i++) {
		push += push_from(root_xz, trail[i].xyz, push_radius * 0.8, push_strength * trail[i].w);
	}
	offset += push;

	float amount = length(offset);
	float pressed = clamp(length(push), 0.0, 1.0);
	VERTEX.xz += offset * bend2;
	VERTEX.y -= amount * amount * 0.5 * bend2; // keep blade length roughly constant
	VERTEX.y -= pressed * 0.35 * bend;         // trampled blades also lie down
	// Light every blade like the ground it grows from: a cheap, soft "field" look.
	NORMAL = normalize(vec3(offset.x * bend, 1.0, offset.y * bend));
	v_tip = bend;
	v_tint = INSTANCE_CUSTOM.b;
	v_pressed = pressed;
}

void fragment() {
	vec3 col = mix(base_color, tip_color, v_tip);
	col *= mix(0.8, 1.15, v_tint);
	col = mix(col, col * 1.35 + vec3(0.05, 0.04, 0.0), v_pressed * 0.6); // flattened grass shows its paler side
	if (debug_push) {
		col = mix(col, vec3(1.0, 0.0, 0.0), v_pressed);
	}
	ALBEDO = col;
	ROUGHNESS = 1.0;
}
```

#### The GDScript side (the parts that matter)

```gdscript
const BLADES: int = 4000   # proof value; see budget note below
const FIELD: float = 14.0

func _blade_mesh() -> ArrayMesh:
	# 3 segments, 7 vertices, 5 triangles. COLOR.r = bend weight (0 root, 1 tip).
	var w: float = 0.05
	var h: float = 0.55
	var verts := PackedVector3Array()
	var cols := PackedColorArray()
	var norms := PackedVector3Array()
	for s in 3:
		var t: float = float(s) / 3.0
		var half: float = w * (1.0 - t * 0.75)
		verts.append(Vector3(-half, h * t, 0.0))
		verts.append(Vector3(half, h * t, 0.0))
		cols.append(Color(t, 0, 0))
		cols.append(Color(t, 0, 0))
	verts.append(Vector3(0.0, h, 0.0))
	cols.append(Color(1, 0, 0))
	for i in verts.size():
		norms.append(Vector3(0, 0, 1))
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_COLOR] = cols
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4, 4, 5, 6])
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return m

func _build_grass() -> void:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true            # must be set BEFORE instance_count (class doc)
	mm.mesh = _blade_mesh()
	mm.instance_count = BLADES
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in BLADES:
		var p := Vector3(rng.randf_range(-FIELD * 0.5, FIELD * 0.5), 0.0, rng.randf_range(-FIELD * 0.5, 1.8))
		var b := Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(0.7, 1.3))
		mm.set_instance_transform(i, Transform3D(b, p))
		mm.set_instance_custom_data(i, Color(rng.randf(), rng.randf(), rng.randf(), 0.0))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	grass_mat = ShaderMaterial.new()
	grass_mat.shader = load("res://grass.gdshader")
	mmi.material_override = grass_mat
	mmi.extra_cull_margin = 1.0          # blades move outside the static AABB
	add_child(mmi)

# Each frame, from the dog controller:
#   grass_mat.set_shader_parameter("push_pos", dog.global_position)
#   grass_mat.set_shader_parameter("trail", trail)  # Array[Vector4] of 8, w fades 1 -> 0 over ~1.5 s
# Both a typed Array[Vector4] and a PackedVector4Array were accepted for `uniform vec4 trail[8]` (tested in 4.7.1).
```

#### Notes from making it work

- **"Off" must be far away in X and Z.** The push ignores height. In the first draft, "off" was `push_pos = (0, -100, 0)`, which still pushed at the world origin. The debug tint showed it. Use `(10000, 0, 10000)`.
- **Uniform array rather than a trail texture.** One dog and 8 to 16 trail points cost a few dozen ALU operations per vertex and no extra pass. A top-down SubViewport footprint texture scales to many actors but adds a render pass and a texture fetch per vertex (SimpleGrassTextured takes that route, with distance and blur shaders).
- **`world_vertex_coords`** makes `VERTEX` world-space, simplest for world-anchored wind; `MODEL_MATRIX[3].xz` is each blade's root, so it bends as one piece.
- **Up-facing normals** make blades light like the ground and avoid black back-faces with `cull_disabled` (a common trick; judge by eye).
- **Pinning:** vertex colour R runs 0 at the root to 1 at the tip, squared, so roots never slide. `UV.y` works the same way (flutter shader below).

#### Budget for the phone target

- 4,000 blades × 5 triangles = 20,000 triangles, a third of the 60k view budget. For the real game, use 1,500 to 2,500 blades of 3 triangles each, densest near the camera and the dog's path.
- Draw calls stay at one per MultiMeshInstance3D.
- Split a big lawn into a few MultiMesh chunks so off-screen chunks are culled.
- `MultiMesh.visible_instance_count` can thin the far ones without touching buffers.
- Vertex cost: 4,000 × 7 = 28,000 vertex-shader runs, each with one 4-tap value noise and a 9-iteration push loop. That is modest for a GPU, but **phone speed was not measured** (software GPU here).
- Solid geometry blades avoid `discard` / alpha-scissor. Alpha-tested cards are widely reported to be costly on tile-based mobile GPUs; this is general GPU guidance, not verified here.

### Bunting, washing and curtains: `flutter.gdshader` (compiled and rendered in the test project, 4.4.1 and 4.7.1)

```glsl
// Top edge pinned with UV.y (0 = pinned edge, 1 = free edge).
shader_type spatial;
render_mode cull_disabled, specular_disabled;

uniform vec3 cloth_color : source_color = vec3(0.85, 0.2, 0.2);
uniform float amplitude = 0.08;
uniform float frequency = 2.5;
uniform float speed = 3.0;
uniform vec3 wind_local = vec3(0.0, 0.0, 1.0); // push direction in the mesh's local space
uniform float phase = 0.0;

void vertex() {
	float pin = UV.y * UV.y;
	vec3 world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float wave = sin(world.x * frequency - TIME * speed + phase) + 0.5 * sin(world.x * frequency * 2.3 - TIME * speed * 1.7);
	VERTEX += wind_local * (wave * amplitude + amplitude) * pin;
}

void fragment() {
	ALBEDO = cloth_color;
	ROUGHNESS = 0.9;
}
```

**How to use it per item:**
- **Bunting.** Not one MeshInstance3D per flag, as the proof did (nine flags, nine draw calls). Build the string as **one ArrayMesh** with colour in vertex colour; the wave already phases each flag by world X. One draw call.
- **Washing:** the same `UV.y` pin, with a different `phase` or stiffness per item.
- **Curtains:** pin the top, small amplitude, slow speed. For a rare breeze, drive `amplitude` from the grass's gust formula mirrored in GDScript, so one gust reaches grass, bunting, washing and the dog's SpringBone `external_force` together.
- **Tree canopies, hedges, baskets:** world-space noise sway, phased by `MODEL_MATRIX[3]`, weighted by height so the trunk stays still, plus a faster small "shimmer" term.

### Cost of idle-life shaders on phones

The work is vertex-shader arithmetic only:
- no textures in the examples;
- no CPU per frame, except setting a few uniforms;
- no extra draw calls if meshes are merged.

Each distinct shader is one more program to compile on first sight, so pre-warm them on the loading screen as with particles. *Unverified on a device:* actual milliseconds on a mid-range phone.

---

## 7. Camera feel on a phone

### What Godot gives you

- **SpringArm3D** "casts a ray or a shape along its Z axis and moves all its direct children to the collision point, with an optional margin"; you "may need to exclude the player's collider" (class reference). It does no smoothing, so smoothing, look-ahead and shake belong in your own rig.
- **Physics interpolation:** with a lowered tick and interpolation on (3D since 4.4), the docs recommend moving the camera manually every frame, because "viewers are very sensitive to camera movement" ([Advanced physics interpolation, 4.7](https://docs.godotengine.org/en/4.7/tutorials/physics/interpolation/advanced_physics_interpolation.html)).

### The trauma model

Trauma-based shake comes from Squirrel Eiserloh's GDC 2016 talk "Math for Game Programmers: Juicing Your Cameras With Math" ([GDC Vault](https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing); only the listing was read, not the talk). KidsCanCode's Godot recipe ([Screen Shake, 3.x](https://kidscancode.org/godot_recipes/3.x/2d/screen_shake/)) emulates it: trauma 0 to 1 with `decay = 0.8`, shake `pow(trauma, trauma_power)` with `trauma_power = 2` ("Use [2, 3]"), smooth noise rather than random jitter, and `max_roll = 0.1` radians ("use sparingly").

### The tested rig (4.4.1 and 4.7.1)

Tree: FollowCam (Node3D, this script) → Camera3D. In the test, a 0.1 s hit-stop set `time_scale` to 0.02, restored it to 1.0, and the rig kept following during the freeze.

```gdscript
extends Node3D
## Camera rig: smooth follow with look-ahead, trauma shake, FOV kick, hit-stop.

@export var target: Node3D
@export var offset := Vector3(0.0, 2.2, 4.0)  # behind and above, in target space (target faces -Z)
@export var follow_rate: float = 6.0           # 1/s; higher = tighter
@export var look_ahead: float = 1.2            # metres ahead at full speed
@export var look_ahead_rate: float = 2.5
@export var max_speed: float = 6.0
@export var max_shake_offset: float = 0.18     # metres at trauma 1
@export var max_shake_roll_deg: float = 2.5
@export var trauma_decay: float = 1.6          # per second
@export var base_fov: float = 60.0

@onready var cam: Camera3D = $Camera3D
var trauma: float = 0.0
var _ahead := Vector3.ZERO
var _prev_target := Vector3.ZERO
var _noise := FastNoiseLite.new()
var _t: float = 0.0
var _fov_kick: float = 0.0

func _ready() -> void:
	_noise.frequency = 0.9
	if target:
		_prev_target = target.global_position
		global_position = target.global_transform * offset

func add_trauma(amount: float) -> void:
	trauma = clampf(trauma + amount, 0.0, 1.0)

func fov_kick(degrees: float, seconds: float = 0.25) -> void:
	_fov_kick = degrees
	var tw := create_tween().set_ignore_time_scale(true).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)
	tw.tween_property(self, "_fov_kick", 0.0, seconds)

## Freeze the world for a moment (the steal). UI tweens and this rig keep running.
func hit_stop(seconds: float = 0.08, slow: float = 0.02) -> void:
	Engine.time_scale = slow
	await get_tree().create_timer(seconds, true, false, true).timeout   # ignore_time_scale = true
	Engine.time_scale = 1.0

func _process(_delta: float) -> void:
	if target == null:
		return
	# Real time, so the camera stays smooth during hit-stop.
	var dt: float = minf(get_process_delta_time() / maxf(Engine.time_scale, 0.0001), 0.1)
	_t += dt
	var vel: Vector3 = (target.global_position - _prev_target) / maxf(dt, 0.0001)
	_prev_target = target.global_position
	var flat := Vector3(vel.x, 0.0, vel.z)
	var want_ahead: Vector3 = flat.limit_length(max_speed) / max_speed * look_ahead
	_ahead = _ahead.lerp(want_ahead, 1.0 - exp(-look_ahead_rate * dt))   # frame-rate independent smoothing
	var desired: Vector3 = target.global_transform * offset + _ahead
	global_position = global_position.lerp(desired, 1.0 - exp(-follow_rate * dt))
	look_at(target.global_position + _ahead + Vector3.UP * 0.4, Vector3.UP)
	trauma = maxf(trauma - trauma_decay * dt, 0.0)
	var s: float = trauma * trauma
	cam.position = Vector3(_noise.get_noise_2d(_t * 25.0, 1.0), _noise.get_noise_2d(_t * 25.0, 50.0), 0.0) * max_shake_offset * s
	cam.rotation.z = deg_to_rad(max_shake_roll_deg) * s * _noise.get_noise_2d(_t * 25.0, 100.0)
	cam.fov = base_fov + _fov_kick
```

To stop the camera clipping walls, put a SpringArm3D between rig and Camera3D (excluding the dog's collider).

### Phone-specific guidance (craft judgement, not measured; tune on the device)

- **Small screen, held close:** shake reads strong. Favour small roll (1 to 3 degrees) over translation, decay fast (1.5 to 2.5 per second), and offer a "reduce shake" toggle.
- **Hit-stop on the steal:** 60 to 100 ms at `time_scale` 0.02 to 0.05, then a squash tween on the dog and a 4 to 8 degree FOV kick. Keep the UI responsive with `set_ignore_time_scale(true)` tweens.
- **Look-ahead:** about 1 metre at trot speed, eased in over about 0.4 s (`look_ahead_rate` 2 to 3), so turning doesn't swing the view.
- **`1.0 - exp(-rate * dt)`** smoothing feels the same at 30 or 60 fps; plain `lerp(a, b, 0.1)` does not.

---

## 8. Web export performance facts for animation

### Renderer and threads

- **The web uses WebGL 2.0 only, through the Compatibility renderer.** WebGPU is not supported ([docs: Exporting for the Web, 4.7](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_for_web.html)). The same page notes "Safari has several issues with WebGL 2.0 support that other browsers don't have".
- **Single-threaded by default since 4.3.** The docs call it "the preferred and now default way to export your games on the Web", noting it "cannot use threads, and is not as performant as the multi-threaded export". In the 4.7.1 source, the export option `variant/thread_support` defaults to `false` ([export_plugin.cpp line 375](https://github.com/godotengine/godot/blob/4.7.1-stable/platform/web/export/export_plugin.cpp)).
- **Why threads are hard on the web.** Threaded builds need `SharedArrayBuffer`, which needs cross-origin isolation headers (COOP/COEP). That rules out many third-party integrations and was long troublesome on Apple devices ([Web Export in 4.3](https://godotengine.org/article/progress-report-web-export-in-4-3/), Adam Scott, 15 May 2024). The PWA option `progressive_web_app/ensure_cross_origin_isolation_headers` can inject the headers with a service worker.
- **Consequence for animation:** in the default build, AnimationTree blending, SkeletonModifier3D work, physics, GDScript and the GL command stream all share **one** thread. Every animation feature in sections 1 and 2 competes with game code.
- **WebAssembly SIMD (4.5):** "you can expect your Web games to run a bit more smoothly", but "not a silver bullet" ([4.5 release](https://godotengine.org/releases/4.5/)).

### Skinning (GPU vs CPU) in the Compatibility renderer, read from the 4.7.1 source

- **Deformation is on the GPU.** Vertices are skinned by a transform-feedback pass (`glBeginTransformFeedback`), with `GL_RASTERIZER_DISCARD` enabled, into a per-instance vertex buffer, once per frame the skeleton changes. Rendering then reads the deformed buffer ([mesh_storage.cpp](https://github.com/godotengine/godot/blob/4.7.1-stable/drivers/gles3/storage/mesh_storage.cpp)).
- **Bone matrices** are uploaded each frame into an `RGBA32F` texture **256 texels wide**, 3 texels per 3D bone. Height is `ceil(bones × 3 / 256)` (`skeleton_allocate_data`), so there is **no small fixed bone limit**: about 85 bones per texture row. Vertices take 4 bone weights, or 8 with the `USE_EIGHT_WEIGHTS` flag (skeleton.glsl).
- **The CPU side** is animation blending, modifiers, the bone texture upload and the transform-feedback dispatch. All of it happens on the main thread.
- **Real-world evidence it can be slow.** [Issue #88954 "Skeleton3D Animation performance is terrible on OpenGL"](https://github.com/godotengine/godot/issues/88954) reports:
  - about 20 fps with around 100 animated skeletons on the OpenGL (Compatibility) renderer, against over 100 fps on Vulkan;
  - about 50% of frame time in a single OpenGL function;
  - a macOS report on 4.4.1 of 5 fps with animations playing against 300 fps when paused.

  Calinou's suggested workarounds are to spread animation updates across frames or pause distant characters. The docs say the same: "Animation and vertex animation such as skinning and morphing can be very expensive on some platforms... reduce the animation rate for distant or occluded meshes, or pause the animation entirely", using VisibleOnScreenEnabler3D or VisibleOnScreenNotifier3D ([docs: Optimizing 3D performance, 4.7](https://docs.godotengine.org/en/4.7/tutorials/performance/optimizing_3d_performance.html)).

**Recommended limits (judgement, based on the above):**
- One skinned, animated character on screen (the Meshy dog), 20 to 40 bones, 4 weights per vertex, one mesh surface.
- Everything else shape-built, animated by Tweens, blend shapes and node springs.
- For any extra skinned NPC, set `callback_mode_process` to Manual and call `advance()` at 15 to 30 Hz when it is far away; pause it entirely when off screen.

### Other costs and pitfalls

- **Physics** also runs on the main thread. Jolt is "generally faster and more reliable than GodotPhysics3D" and the default for projects created from 4.6 (ProjectSettings `physics/3d/physics_engine`, 4.7.1; [4.6 release](https://godotengine.org/releases/4.6/)). A game using only CharacterBody3D, Area3D and a few raycasts spends little here. If CPU is short, drop `physics/common/physics_ticks_per_second` to 30 with physics interpolation on; the docs warn rates "usually below 30" break physics. *Unverified:* Jolt speed in WebAssembly.
- **Audio latency.**
  - Since 4.3, web audio uses Web Audio "Sample" playback by default (`audio/general/default_playback_type.web` = Sample). It gives low latency without threads, but "AudioEffects are not supported", reverb and doppler are not supported, procedural audio is not supported, and "positional audio may not always work correctly" ([web export docs](https://docs.godotengine.org/en/4.7/tutorials/export/exporting_for_web.html)).
  - Forcing Stream on the web "may cause high audio latency and crackling" (ProjectSettings doc).
  - Browsers block autoplay, so start audio on the first tap.
  - Register samples while loading to avoid spikes on low-end devices ([Web Export in 4.3](https://godotengine.org/article/progress-report-web-export-in-4-3/)).
- **Shader compile stutter.** The Compatibility renderer compiles on the render thread, and there is no shader cache on the web. Show every material, particle system and shader variant once behind the loading screen ([issue #86731](https://github.com/godotengine/godot/issues/86731); [forum advice](https://forum.godotengine.org/t/handling-particle-shader-compilation-lag-in-godot-4-web-compatibility-renderer/36170)).
- **Renderer settings worth lowering on the web:**
  - `rendering/limits/opengl/max_renderable_elements` (default 65536): the ProjectSettings doc says "consider lowering as much as possible on web export".
  - `rendering/limits/opengl/max_lights_per_object` (default 8): lowering it "may decrease shader compile times, and may result in faster rendering on low-end, mobile, or web devices".
- **iOS memory.** A forum thread (Sep to Dec 2024, Godot 4.3) reports "WebGL context loss" crashes on iOS 18, suspected memory, no confirmed fix ([forum](https://forum.godotengine.org/t/webgl-context-loss-and-app-crash-in-godot-4-3-exported-web-on-ios-browsers/81024)). Keep textures and blend-shape buffers lean.
- **Compatibility renderer limits relevant to juice** ([renderers table](https://docs.godotengine.org/en/4.7/tutorials/rendering/renderers.html)):
  - Not supported: decals, depth-of-field blur, FXAA, SMAA, TAA, particle trails, particle SDF collision, compute shaders, CompositorEffects.
  - Supported: glow, SSAO, fog, MSAA 3D, screen and depth textures, and custom full-screen-quad post-processing.
  - Colour is RGBA8 low dynamic range.

---

## 9. Community resources

| Resource | What it is | Licence | Last activity (commit date read 5 Dec 2026) | Use for this game? |
|---|---|---|---|---|
| [godotengine/godot-demo-projects](https://github.com/godotengine/godot-demo-projects) | Official demos. Relevant ones: `2d/tween` (Compatibility), `3d/physics_interpolation` (third-person camera modes), `3d/particles`, `3d/platformer`, `3d/ik` (outdated: still SkeletonIK3D), `3d/ragdoll_physics` | MIT | 2026-11-25 | Yes, as references; check each README's "Renderer:" line |
| [ramokz/phantom-camera](https://github.com/ramokz/phantom-camera) | Cinemachine-style camera addon: follow modes incl. Third Person, damping, look-at modes, priority switching, tweened camera changes. The repo includes 3D noise (shake) emitter scenes | MIT | 2026-12-03 (plugin.cfg version 0.12.1.1; README badge says Godot 4.4+) | Optional. The 60-line rig above may be all you need; Phantom Camera helps if you want many authored camera shots |
| [IcterusGames/SimpleGrassTextured](https://github.com/IcterusGames/SimpleGrassTextured) | Paint grass on terrain; interactive mode that reacts to a player position | MIT | 2026-10-31 (v2.1.1) | Possible, but its interaction uses extra distance and blur passes. The tested shader above is lighter for a single dog. *Compatibility/web support not stated in its README.* |
| [HungryProton/scatter](https://github.com/HungryProton/scatter) (ProtonScatter) | Procedural, non-destructive prop and plant scattering in the editor | MIT | 2026-09-27 (v4.2.0) | Useful for placing flowers and pebbles; scattered output should be MultiMesh-based to keep draw calls low (*check the option when using*) |
| [dreadpon/godot_spatial_gardener](https://github.com/dreadpon/godot_spatial_gardener) | Paint foliage with LOD | MIT | 2025-03-05 | Older; *4.7 compatibility unverified* |
| [monxa/GodotIK](https://github.com/monxa/GodotIK) | 3D IK addon (FABRIK-style, scriptable constraints, multiple chains), Godot 4.3+ ([asset page](https://godotengine.org/asset-library/asset/3694)) | MIT | 2025-06-09 | Superseded for most uses by the built-in 4.6 IK nodes |
| [V-Sekai/godot-vrm](https://github.com/V-Sekai/godot-vrm) | VRM avatar importer; SpringBoneSimulator3D was "refined" from MIT-licensed VRM spring-bone code ([4.4 release](https://godotengine.org/releases/4.4/)) | MIT, with separate licences on sample models | 2026-07-08 | Not needed; built-in SpringBoneSimulator3D covers it |

---

## Builder checklist (pitfalls found or confirmed here)

1. Read modified bone poses in `modification_processed` or `skeleton_updated`, not `_process` (tested).
2. Define both modifier entry points if the Godot version is unknown; each version calls only its own (tested).
3. Set `MeshInstance3D.skeleton` explicitly for code-built skinned meshes (default changed in 4.6).
4. `add_blend_shape()` before `add_surface_from_arrays()`; keep idle weights at exactly 0.
5. MultiMesh: `use_custom_data` before `instance_count`; add `extra_cull_margin` when a shader moves vertices.
6. Grass push "off" must be far in X and Z, not just Y.
7. Merge bunting, washing and similar into one mesh: one draw call per MeshInstance3D.
8. No `emit_particle()`, trails or sub-emitters for GPU particles in Compatibility; pool one-shot CPUParticles3D.
9. Pre-warm every shader and particle material behind the loading screen.
10. Hit-stop with `Engine.time_scale`; UI, camera and the restore timer ignore time scale. Audio is not slowed.
11. Smooth with `1 - exp(-rate * dt)`, never a fixed lerp factor.
12. Use `preload()`, not `class_name` lookups, in headless runs on fresh checkouts.
13. Use the 4.6+ IK nodes, not SkeletonIK3D or the official `3d/ik` demo's approach.
14. Check the project's version first (`config/features` in `project.godot`): no `sync_mode` before 4.7, no IK nodes before 4.6, no SpringBone or LookAt before 4.4.

## Claims I could not verify

- **Phone speed of everything.** No real phone or browser was used. The grass, particles, skinning and modifier costs on a mid-range phone at 4× CPU throttle are unmeasured.
- **GPUParticles3D against CPUParticles3D frame cost on WebGL2 phones:** no primary benchmark found.
- **Jolt against GodotPhysics speed in a WebAssembly single-threaded build.**
- **`AudioServer.playback_speed_scale` under the web's Sample playback mode.**
- **Whether vector-field attractors work in Compatibility.** The code path exists; untested.
- **Practical blend-shape count or memory limits on low-memory phones (iOS context-loss risk).**
- **That alpha-scissor foliage is slower than geometry blades on tile-based mobile GPUs:** general industry guidance, not tested here.
- **Compatibility and web support of the listed addons** (SimpleGrassTextured, ProtonScatter, Spatial Gardener, Phantom Camera). Their READMEs don't state it; not run here.
- **The exact public release dates of 4.5, 4.6 and 4.7.** The dates above are the git tag commit dates. The 4.7.1 announcement is dated 14 Jul 2026, one day after its tag.
- **Feel numbers** (shake size, hit-stop length, FOV kick, spring constants) are craft starting points, not measured facts.
- **The GDC camera talk itself** was not watched; trauma-squared shake is cited via the KidsCanCode recipe that emulates it.

## Sources

Every source is linked where it is used, and all were read on 5 Dec 2026. Primary sources were preferred throughout: Godot release pages and blog articles, the godot-docs `4.7` branch (commit 9adca4c, 21 Sep 2026, rendered at docs.godotengine.org/en/4.7), class reference XML at each tag from 4.0-stable to 4.7.1-stable, and engine source at 4.7.1-stable. Secondary sources (forum threads, GitHub issues, talks, the KidsCanCode recipe, addon READMEs) are named as such where used.
