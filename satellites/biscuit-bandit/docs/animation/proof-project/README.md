# Biscuit Bandit: life proof

A small Godot 4 project that tests whether code-built characters can feel alive
without any keyframed animation. Everything here is built from code: the dog,
the neighbour, the set, and every bit of motion. It runs on the Compatibility
renderer at 844x390 and is aimed at phones held sideways in a WebGL2 export.

The scene is a fixed 13.2-second sequence, cut as five shots:

1. **Two-shot (0 to 3.3 s).** Idle. The lady says "Biscuit!" while the first
   gust reaches the washing. The dog sniffs and crouches in anticipation.
2. **Follow (3.3 to 5.9 s).** A cut on the launch. She trots a curved path
   across the lawn, parting the grass and leaving a trampled trail, then breaks
   into a gallop.
3. **Side tracking (5.9 to 8.2 s).** A low dolly beside her: the rotary gallop,
   then a skid that flushes the sparrows off the washing line. The camera tilts
   up to catch them. She sits at the lady's feet.
4. **Dog's-eye POV (8.2 to 9.3 s).** "Tut tut!": brows down, pursed mouth,
   finger wag, a 0.2 s hit-stop on the dog.
5. **Closing two-shot (9.3 to 13.2 s).** Low, from behind the dog's shoulder.
   The dog gulps, glances to camera with a quizzical tilt, looks back at the
   lady; the lady gives up, softens and looks to camera; a beat later so does
   the dog.

The same sequence can play in "still" mode, with every life layer turned off,
so you can compare before and after.

## What changed in v2

Feedback on v1 was "everything looks still". v2 is about motion you can see
at phone size, and about the shots showing it.

- **Gallop footfalls fixed and verified.** v1's run was a transverse gallop
  (a horse's), and the walk was a diagonal sequence. The table now gives a
  lateral-sequence walk, diagonal trot and rotary gallop (RH, LH, LF, RF).
  The order also drifted in practice: swings were timed by a free-running
  clock and landed up to a frame late at 30 fps, which scrambled the order.
  Swings are now phase-locked to the gait clock. See "Checking the gallop".
- **Side tracking shot** of the gallop and skid (about 2.3 s), at the dog's
  eye height. The grass between the lens and the dog sinks into the lawn
  during this shot only (`near_cull`), otherwise it hides her paws.
- **Grass parting you can see.** Wider soft-falloff pushers, smoothly
  clamped so overlaps never explode, a per-blade stiffness, and a trail of up
  to 21 recent positions that springs back over about 1.5 s with a small
  overshoot (a damped spring, not a fade). Flattened blades turn paler, the
  way trampled grass catches the light.
- **One shared wind** (`kit/wind.gd`). Two global shader uniforms, `wind` and
  `gust`, drive the grass, washing, bunting and chimney smoke, so a gust is
  one front that crosses the yard and moves all of them in turn. Gusts come
  every 6 to 12 s (seeded). The first front starts upwind at 0.8 s and reaches
  the washing at about 2 s; I measured that one. I did not check by eye where
  the second one falls in the 13.2 s sequence. The dog's ears blow back in
  the same gust.
- **Faces.** Dog: two eye glints per eye (one unshaded material, +1 draw),
  brows that lift and go quizzical with the head tilt, a mouth interior and
  tongue that pants after the run, and a gulp. Lady: stern brows, a lid
  squint, a pursed mouth and glasses slipping down on "Tut tut!", then a
  softened smile; she is cheated toward camera and her head is 1.2x.
- **Six sparrows** on the washing line in one MultiMesh. They hop, peck and
  flick their tails; the skid flushes them nearest-first with 0 to 0.3 s
  staggered delays; they flap and glide a lap and land back with a flare.
- **Lamp and window flicker, chimney smoke** (one billboard, leans with the
  wind).
- **Editing.** A cut on the launch (a slow blend from the opening two-shot
  let the dog run straight into the lens), the side shot, a POV for "Tut tut!" (her face is about 120 px
  tall), and a low closing two-shot where her face is frontal at about 65 px
  and the dog turns her face to camera for the last beat.

## Run it

- **Editor:** open the folder in Godot 4.4.1 or later and press F5. The project was made for 4.4.1. Opening it in 4.7.1 works, and the editor may offer to upgrade the project file.
- **Command line:** put user arguments after a `--`.
  - `--still`: turns every life layer off (the "before").
  - `--seconds=12`: sets the length, then the app quits.
  - `--stats=/path/stats.json`: writes the measurements below.
  - `--trace=/path/trace.csv`: writes bone world positions each frame. Use it to check for pops and foot slip. It also writes `/path/trace_footfalls.csv`: one row per touchdown (time, leg, speed, gait phase).
  - `--side`, `--lady`: debug cameras, one beside the dog and one on the lady's face.

## Capture

Godot's movie maker gives a deterministic 30 fps frame sequence:

```
tools/capture.sh <godot binary> <out dir> [alive|still|side|lady] [seconds]
# example (headless Linux, uses xvfb-run and llvmpipe):
tools/capture.sh ~/godot/Godot_v4.7.1-stable_linux.x86_64 /tmp/out alive 13.2
```

This writes `<out>/frames_<mode>/fNNNNNNNN.png` and `<out>/stats_<mode>.json`.
The renders in `../renders/` were encoded from those frames with ffmpeg:

- MP4s: libx264, yuv420p, crf 20. `before-after.mp4` stacks v1 (top) over
  v2 at 844x780; v1 is shorter and holds its last frame.
- GIF: 5 s from 5.9 s (gallop, skid, sparrows, "Tut tut!"), 20 fps, 480 px
  wide, 128-colour palette, 2.8 MB.

`tools/look_dog.tscn` renders the dog at rest from 4 angles into one PNG
(`-- --out=/tmp/dog.png`). It was used for modelling checks.

## Godot versions

| Version | Result |
|---|---|
| 4.4.1-stable (official) | Imports and runs. No errors or warnings from the project in alive or still mode. All 19 scripts pass `--check-only`. |
| 4.7.1-stable (official) | Same. |

Both were run with the opengl3 driver on Mesa llvmpipe under xvfb. The global
shader uniforms (`[shader_globals]` in project.godot) work on both.

The only warning either version printed was this one, which comes from the
virtual X server and not from the project:

```
WARNING: Could not set V-Sync mode, as changing V-Sync mode is not supported by the graphics driver.
     at: set_use_vsync (platform/linuxbsd/x11/gl_manager_x11.cpp:360)
```

Frames from the two versions match apart from the grass: the mean per-pixel
difference was 0.7 to 0.8 out of 255 on most sampled frames and 1.6 to 2.5 on
lawn-heavy frames, because the blades' sway phase (shader `TIME`) advances
slightly differently between the versions. Draw calls and triangle counts are
identical.

## Measurements

The numbers come from RenderingServer `get_rendering_info` (draw calls,
primitives) and from `Time.get_ticks_usec()` around the life scripts. Each run
is 397 frames at a fixed 30 fps.

| | Alive 4.7.1 | Still 4.7.1 | Alive 4.4.1 | Still 4.4.1 |
|---|---|---|---|---|
| Draw calls, avg / max | 13.9 / 23 | 13.2 / 16 | 13.9 / 23 | 13.2 / 16 |
| Triangles, avg / max | 18.2k / 27.3k | 18.2k / 24.6k | 18.2k / 27.3k | 18.2k / 24.6k |
| All life scripts, ms per frame, avg / p95 / max | 1.17 / 1.44 / 2.4 | 0.40 / 0.51 / 2.7 | 1.29 / 1.61 / 4.0 | 0.43 / 0.56 / 0.94 |
| Dog update, ms avg / p95 | 0.58 / 0.75 | 0.06 / 0.09 | 0.63 / 0.83 | 0.07 / 0.10 |
| Lady update, ms avg / p95 | 0.20 / 0.28 | 0.06 / 0.08 | 0.21 / 0.32 | 0.06 / 0.10 |

(v1, for comparison: 13.2 / 19 draws, 21.3k / 23.8k triangles, 0.94 ms life
scripts on 4.7.1. v2's average triangle count is lower because the shots are
tighter and frame out more of the set.)

Both stay well inside the 150 draw call and 60k triangle budget. "Life
scripts" now also includes the wind, the grass pushers, the flicker and the
sparrows.

- **Dog:** 3,246 triangles in 3 draws (fur, glossy, unshaded glints), 36 bones, one skinned ArrayMesh. The glints, mouth, tongue and brows cost 412 triangles and 1 draw.
- **Neighbour:** 2,936 triangles in 2 draws.
- **Grass:** 4,000 blades of 3 triangles, 12,000 triangles in 1 draw (one MultiMesh). The pushers are a fixed 24-entry uniform array, so the trail costs shader ALU, not draws.
- **Sparrows:** 6 birds, 2,844 triangles (474 each), 1 draw (one MultiMesh; flap, fold and tail run in the vertex shader from per-instance custom data). Measured by hiding the flock: draws fell by exactly 1.0 on average and triangles by 2,844. No shadows.
- **Smoke:** 1 quad, 1 draw. **Lamp and window flicker:** no extra draws.
- **Dust:** each puff adds 1 draw while it lives (about 0.6 s). That is where the alive maximum of 23 draws comes from, at the skid.
- **Shadows:** sun shadows are off. Contact shadows are blob quads in one MultiMesh (1 draw).

**Caveats on the timings:**

- Script times were measured on a desktop CPU running native GDScript. A WebGL2 export runs GDScript in WebAssembly, which is usually slower. Expect several times these numbers on a mid-range phone. Measure on the device before trusting them.
- llvmpipe frame time is not representative of a phone GPU. Software rendering took about 80 ms per frame here. The movie maker records at a fixed 30 fps no matter how long a frame takes.
- Script time is the cost of the life layers on the CPU only. The dog's skinning, the grass and the sparrow flapping run on the GPU.
- The occasional 2.4 to 4 ms maximum is a single frame (p95 is 1.4 to 1.6 ms); I did not track down which frame.

## Checking the gallop

Footfall order was checked from the touchdown log, not by eye alone:

```
<godot> --path . --rendering-driver opengl3 --resolution 844x390 --fixed-fps 30 -- --seconds=8 --trace=/tmp/tr.csv
# then read /tmp/tr_footfalls.csv
```

At full speed (3.4 m/s, 5.2 to 7.0 s) every stride lands HR, HL, FL, FR, at
gait phases of about 0.03, 0.15, 0.52, 0.64 (the beats are 0.0, 0.08, 0.46,
0.56; the logged phase is the first frame after touchdown, so it trails by up
to one frame, 0.12 of a stride at this cadence). That is a rotary gallop. At
trot speed the log shows diagonal pairs (FL with HR, FR with HL) landing on
the same frame. Before the phase lock, the same log showed the order changing
from stride to stride.

At 30 fps a gallop stride is only about 8 frames, so two legs sometimes land
on the same frame in the log; that is sampling, not the gait. In the side shot
frames 185 to 194 show extended flight, then the hinds landing under the body,
then the fores reaching: it reads as a gallop at full size. At phone size the
legs are a blur, which is also true of real dogs.

## Why not SkeletonModifier3D

The modifier's virtual method changed between versions.

- In 4.4 it is `_process_modification()`.
- In 4.6 and later it is `_process_modification_with_delta(delta)`.

A modifier written for one version silently misses, or warns, on the other.

Instead, every layer writes into a plain pose buffer (`kit/rig_pose.gd`). The
buffer pushes the result with `set_bone_pose_position/rotation/scale` once per
frame. This behaves identically on 4.4.1 and 4.7.1.

The buffer only uses bone positions, never bone axes. So the same layers should
also drive an imported or auto-rigged skeleton, but that has not been tested
here. `reset_from_skeleton()` lets the layers sit on top of an
AnimationPlayer pose instead of the rest pose.

## Layout

```
project.godot, main.tscn, main.gd   sequence director, cameras, measurements
kit/          the life kit (independent scripts, preload them; no class_name)
dog/          dog_body.gd (bones + shape table), dog.gd (wires the kit to her bones, face layer)
neighbour/    neighbour.gd (Mrs Pennywhistle: body table, idle, tut-tut gesture, face)
set/          set.gd (yard, light, grass + trail, washing, bunting, chimney, flicker, blob shadows)
              sparrows.gd + sparrow.gdshader (the flock), smoke.gdshader
tools/        capture.sh, look_dog.*
```

Rig conventions, used by the builder and the kit:

- Characters face -Z, with feet at y = 0.
- Left is -X.
- Every bone's rest basis is identity, so a bone's direction is the offset to its child.

### Per-frame order (dog.gd `update_life`)

1. `pose.begin_frame()`: resets to the rest pose.
2. `gait.update()`: body springs, foot plant, leg IK and sit.
3. `idle.apply_to()`: breathing, blinks and panting.
4. `look.update()`: eyes, then head, then neck, plus sniff pitch and tilt. It blinks on big turns.
5. Tail and ears: `SpringChain.update()`, fed by wag, perk and run bias.
6. `pose.apply()`.
7. Squash on the visual node.

When `juice.dt()` returns 0 (hit-stop), the dog skips the whole update and the
skeleton keeps its last pose. This matters: rebuilding from rest with dt = 0
made the dog pop to standing during a freeze.

## The kit

Each script is self-contained apart from `spring.gd` and `rig_pose.gd`, which
the others preload. The full docs are in the comment header of each file.

### spring.gd: second-order dynamics

This is t3ssel8r's model: `f` is speed in Hz, `zeta` is damping, and `r` is initial response.

- **Classes:**
  - `Spring.Float`
  - `Spring.Angle`, which wraps at PI
  - `Spring.Vec3`
  - `Spring.Rot`, which works on quaternions through log/exp maps and never flips
- **Constructor:** `new(f, zeta, r, x0)`.
- **Methods:** `update(dt, x)`, `update_v(dt, x, xd)` (not on Rot), `reset(x)`, `set_params(f, zeta, r)`.
- **State:** public `y` and `yd`.
- **Stability:** k2 is clamped and long frames are split into sub-steps.

### rig_pose.gd: the pose buffer

- `begin_frame()`, `reset_from_skeleton()`, `find(name)`
- `global_pose`, `world_pose`, `world_origin`
- `rotate_local`, `rotate_global`, `rotate_world`
- `set_global_basis`, `translate_global`, `set_scale`
- `two_bone_ik(upper, lower, end, target, pole, soft)`: analytic, with soft reach.
- `to_skel`, `to_world`, `dir_to_skel`
- `apply()`

### skinned_builder.gd: builds the body

`SkinnedBuilder.build(BONES, PARTS, SLOTS)` turns plain tables into one skinned
ArrayMesh on a Skeleton3D. It returns `skeleton`, `mesh`, `tris` and `draws`.

- **Shapes:** sphere, tube, torus and box.
- **Weighting:** rigid with `bone`, or smooth along a chain with `skin`. Tubes can weight each ring.
- **Draws:** one surface per material slot.

### spring_chain.gd: tails, ears and scarves

`SpringChain.new(pose, names, tip_offset)`. Each link's tip is a spring mass chasing the posed tip.

- **Tunables:** `f`, `zeta`, `response`, `falloff`, `limit_deg`, `gravity`, `gravity_dir`, `bias`.
- **Wag:** `wag_amount`, `wag_freq`, `wag_axis`, `wag_spread`.
- **Methods:** `kick(i, world_vel)` (an ear twitch), `reset()`, `update(dt)`.

### look_at_driver.gd: eyes, then head, then neck

`LookAtDriver.new(pose, ref, neck, head, eyes, seed)`.

- **Targeting:** `set_target(world)`, `clear_target()`, `has_target()`.
- **Reactions:**
  - `notice(seconds)`: a fast snap with overshoot.
  - `tilt`: a curious head roll.
  - `pitch_offset`: an extra nod, used for sniffing.
  - `weight`.
- **Holding:** the head holds until the target drifts past `hold_deg` (or `max_hold`). Eye micro-saccades come from a seeded RNG.
- **Limits:** `yaw_limit_deg`, `pitch_up_deg`, `pitch_down_deg`, eye limits, `neck_share`.
- **Read-out:** `big_shift` is true on the frame a big turn starts, which is a cue to blink.

### breath.gd: the idle layer

`Breath.new(seed)`, then `update(dt)`.

- **Outputs:** `breath`, `blink`, `shift` (weight shift), `sway`, `sniff`, `pant`.
- **Inputs:** `rate`, `depth`, `excite` (out of breath), `blink_min/max`, `shift_amount/speed`.
- **Methods:**
  - `blink_now()`
  - `start_sniff(s)`
  - `apply_to(pose, {"ribs","chest","hips","jaw","lids"})`
- **Static helpers:** `Breath.noise1(x, seed)` and `Breath.layered(x, seed, octaves)` give smooth value noise.

### quadruped_gait.gd: walk, trot and run

`QuadrupedGait.new(pose, root, legs, hips, spine, chest)`. Legs are FL, FR, HL, HR, each `{upper, lower, paw, front, contact}`.

You move the root however you like, and the gait follows:

- **Gaits:**
  - Lateral-sequence walk, diagonal trot and rotary gallop, blended by speed from a table of phase offsets and duty factors.
  - Cadence rises with speed, with a stride clamp that is longer in the gallop (so a stride is about 8 frames at 30 fps, not 5).
- **Feet:**
  - Feet are planted in world space. While moving, a leg swings exactly while its phase is past the duty factor (phase-locked), on an arc to a predicted landing point; timed swings are kept for idle corrective steps and for a foot that falls far behind.
  - `use_raycast` snaps feet to physics ground; otherwise they land on a plane at `ground_y`.
  - Two-bone IK with a pole per leg. Paws curl in the swing.
  - Idle corrective steps put feet back under the body.
- **Body:**
  - A mass on a spring with r = 1, so there is no lag at steady speed and it overshoots on a hard stop.
  - Bob, pitch and roll come from which legs are in the air.
  - It leans into turns and pitches with acceleration.
- **Actions:**
  - `anticipate(s)`: a crouch and lean back before a start.
  - Skid on hard deceleration: feet slide, the body leans back and the `skid` signal fires.
  - `sit` (0..1).
- **Signals:** `foot_planted(leg, at, speed)` and `skid(at, strength)`.
- **Read-outs:** `speed`, `velocity`, `skidding`, `gait_weights`.

### squash.gd: volume-preserving squash and stretch

- `impact(strength)` starts a bouncy squash.
- `update(dt, local_velocity) -> Basis` combines stretch along velocity with the squash.
- `apply(node)`.
- `Squash.along(dir, s)`.
- Put it on a visual node whose origin is at the feet.

### juice.gd: game feel

- **Local hit-stop:**
  - `hit_stop(seconds, groups)`, `dt(delta, group)`, `is_stopped(group)`.
  - Only the named groups freeze. Wind, camera and particles keep moving.
- **Trauma shake:** `add_trauma(x)`, `shake_offset()`, `shake_roll()`. The shake is trauma² driven by smooth noise.
- **Punch scale:** `Juice.punch_scale(node, amount, seconds)` uses an elastic Tween.

### follow_cam.gd: follow camera (Camera3D)

- **Framing:** `offset` (right, up, back in the heading frame), `look_height`, `lookahead` (seconds of velocity), `heading_follow`, `base_yaw`.
- **Shot blend:** `shot_pos`, `shot_look`, `shot_weight`, for framed shots.
- **Modes:** `alive = false` gives a rigid follow.
- **Methods:** `step(delta)`, `snap()`.

### dust.gd: dust puffs (Node3D)

A pool of one-shot CPUParticles3D. `puff(world_pos, direction, strength)`.

### wind.gd + wind.gdshaderinc: one wind for everything

`Wind.new()`, then `update(dt)` each frame. It writes two global shader
uniforms, declared in project.godot under `[shader_globals]`:

- `wind` = (dir.x, dir.z, base strength, unused)
- `gust` = (front position along dir, amplitude, lead width, tail width)

A gust is a front that travels across the yard at `speed` (2.6 m/s) with a
sharp leading edge and a long tail, broken up by noise so it is not a straight
line. Shaders include `res://kit/wind.gdshaderinc` and call `wind_dir()` and
`wind_gust(xz)`; scripts call `gust_at(world_pos)`, which uses the same
formula. Tunables: `dir`, `base_strength`, `first_gust_at`, `gap_min/max`
(6 to 12 s), `amp_min/max`, `enabled`.

### wind_sway.gdshader: world-space wind

For cloth, bunting and leaves.

- **Pinning:** `UV.y` 0 is pinned and 1 is free, or use `pin_from_color` to read COLOR.a.
- **Motion:** sway, ripples and the shared gust, plus flutter along the normal. Panels side-on to the wind move less.
- **Colour:** vertex colours are the albedo.

### grass_wind.gdshader: the grass variant

For a MultiMesh of blades.

- **Pinning:** the root is pinned (`UV.y` = 1 at the base), and bending grows with height squared; blades drop to keep their length.
- **Pushers:** `pushers[24]` (x, z, radius, strength) and `push_count`. The push has a soft falloff and is clamped with tanh, so overlapping pushers never explode; a press term lays blades down along the track. `set.gd` feeds the live dog, the lady and the trail.
- **Colour:** a root-to-tip gradient times the instance colour, plus gust and trample brightening.
- **`near_cull`:** blades closer to the camera than this sink into the ground. Used only for low tracking shots.

### sparrows.gd: a cheap flock

`setup(perches, wind)`, `startle(from)`, `update(dt)`, `count()`, `alive`. One
MultiMesh; per-instance custom data carries wing angle, spread and tail pitch
for `sparrow.gdshader`. Flights are Hermite splines planned at the startle:
take-off, one lap, approach, hover and perch.

## What doesn't work yet, or looks weak

Checked by looking at full-resolution frames and 8-frame tiles of consecutive
frames, and with the trace logs. I could not watch the clips play in real
time, so timing feel (how a beat lands) is judged from frame spacing only.

- **Sparrows are on screen for less than a second in flight.** You see them
  burst off the line at the top of the side shot (7.0 to 7.6 s). Their lap and
  landing happen out of every shot; they are back on the line by the end, but
  no shot shows the landing. In the opening shot one perched bird reads only
  as a small back-lit silhouette.
- **The closing shot is a compromise.** A two-shot at 844x390 cannot give
  her face more than about 65 px without losing the dog. Her softened smile at
  the end is small; the stern face before it reads better. The low angle makes
  her apron and legs big.
- **Her finger hand stays out** through the closing shot after the wag,
  hanging at her side in a half-point. It reads as a limp hand.
- **The grass trail is visible in the follow shot** as a paler flattened
  swath, but the spring-back happens after the camera has moved on, so you
  mostly see the trail form, not recover.
- **Gusts are visible but not dramatic.** On the washing, frame-to-frame
  motion rises about 6x when the front passes (2.0 to 2.7 s); the grass
  brightens as a band crosses it. Stronger looked like a storm.
- **The side shot crops the lady at the knees** when the dog skids up to her.
  The grass `near_cull` is a cheat: in the side shot the near lawn is bare.
  It reads as a mown edge, but it is there.
- **The dog's tongue and pant** show in the side and closing shots but are
  small at phone size. The eye glints read best, in the closing shot.
- **Gait:** foot slip during stance was not re-measured after the phase lock;
  in the zoomed side frames the planted paws stay put. The skid slides on
  purpose.
- **Script timings are desktop numbers.** A WebAssembly build on a phone has
  not been measured.
