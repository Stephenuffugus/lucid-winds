# 01 — Craft and procedural animation: making a small dog (and her neighbours) read as alive

Research for the Biscuit Bandit animation playbook. Written 5 Dec 2026. All sources were read on 5 Dec 2026 unless marked otherwise; the full list with URLs is at the end. Where a number is a craft starting point of mine rather than a measured fact, it says so. Where I am relying on memory of a talk I could not re-watch today, it says "unverified".

---

## 0. The short version (for Stephen)

"Everything looks still" almost never means "we need better models". It means three things are missing:

1. **Nothing is ever fully at rest.** Real animals breathe, blink, shift weight, flick an ear. A body that is perfectly still for even half a second reads as a statue. Animators call the fix a *moving hold*.
2. **Parts move together instead of one after another.** In life the eyes go first, then the head, then the neck, then the body; the tail and ears arrive late and overshoot. When every part starts and stops on the same frame, it looks like a toy on a stick. Animators call the fix *overlap* and *follow-through*.
3. **Nothing reacts to forces.** Stopping should make her skid and pitch forward; landing should squash her and flop her ears; turning should lean her in. These come from springs: tiny bits of maths that make a part chase a target and overshoot a little.

The good news for a code-built game: all three are cheap, need no new art, and are mostly the same small piece of maths (a damped spring) used thirty times with different settings. That is the core of this document. A musician's way to think about it: every part of the dog is an instrument with its own tempo and its own decay; the life comes from them not all hitting on the same beat.

---

## 1. The principles that matter in a game, made concrete for a small dog

The classic "12 principles" come from Disney's *The Illusion of Life*. Jonathan Cooper's game-specific reading of them (excerpt from *Game Anim*, republished on Game Developer, 13 May 2019) makes the key game point: anticipation fights responsiveness. Designers want as little as possible, animators want more; too little and nothing has weight, too much and the player feels ignored. NPC moves can afford long anticipation; the player's own moves cannot. He also notes engines often avoid bone scaling, so stretch is faked with limb extension, and that follow-through can be layered on and allowed to play out after control returns to the player.

All timings below are at **60 fps** (1 frame = 16.7 ms). The dog is assumed to be roughly a small terrier: about 0.3 m at the shoulder in world units. Scale numbers if she is bigger.

### 1.1 Anticipation (without input lag)

- **What it is:** a small move the opposite way before the main move. Crouch before a jump, rock back before a dash.
- **On our dog:** on start, the hips dip 1–2 cm and the body pitches nose-up 3–6° for **3–6 frames** (50–100 ms) while she pushes off. On a jump, a 4–8 frame crouch (squash 10–15%).
- **The game rule:** the project brief demands every tap answers within 50 ms. So **never delay the movement itself**. Start moving the root on the first frame and play anticipation as an *overlay* on the visible body: the body lags behind the root through a spring for the first few frames, which reads as a push-off. For jumps, either leave the ground on frame 1 with a squash-then-stretch, or accept a crouch of at most 3 frames.
- **A free trick:** the second-order dynamics model (section 2.3) has a "response" parameter `r`. A negative `r` makes the output dip the wrong way before heading to the target, which is anticipation for free on any spring-driven part.

### 1.2 Follow-through and overlapping action

- **What it is:** parts don't stop at the same time. Loose parts (ears, tail, jowls, a scarf) keep going and settle later; each joint down a chain is a little later than its parent.
- **On our dog:** when she stops, the body stops first, the head nods forward 3–5 frames later, ears swing forward 4–8 frames later and bounce 2–3 times over about 0.5–0.8 s, the tail tip arrives last.
- **Cheap version:** put every loose part on its own spring with lower frequency and lower damping the further it is from the body's core. That alone produces overlap automatically.
- Little Kitty, Big City's animator (Micah Breitweiser, Game Developer, 30 May 2024) framed the tail question as "If the cat's body goes left, where does the tail go?" — answer: the other way first, then follows.

### 1.3 Squash and stretch (with volume preservation)

- **What it is:** a body flattens when it hits and lengthens when it moves fast. The rule is that volume stays the same: if it gets 20% shorter it must get wider.
- **The maths:** for a stretch factor `s` along one axis, scale the other two by `1/sqrt(s)`. So `scale = Vector3(1/sqrt(s), s, 1/sqrt(s))` for a vertical stretch. Volume = `s × (1/sqrt(s))² = 1`.
- **On our dog (cartoon, cozy):** landing squash 10–25% for 4–8 frames, then overshoot to 5–8% stretch and settle (a spring with frequency 4–6 Hz, damping ratio 0.35–0.5 does exactly this). Run stretch along the direction of travel 3–8%. Never squash the head as much as the body; heads hold their shape, which keeps her readable and appealing.
- **Cheap on primitives:** our characters are built from primitive meshes, so scaling a body node is free and doesn't need a skeleton. Squash the torso node; keep head and paws unscaled.

### 1.4 Arcs

- **What it is:** living things move along curves, not straight lines. A paw lifts in an arc, a head turns in an arc (it dips slightly in the middle of a big turn), the tail tip draws a figure-of-eight.
- **On our dog:** the paw swing path is a lifted curve (section 2.7), not a straight slide. A head turn of more than ~45° should dip 3–8° in the middle of the turn (a "head dip"), which is what separates an animal look from a turret.
- **Cooper's warning:** arcs that are too clean look floaty. Deliberate breaks (a quick head snap toward a sound) add life.

### 1.5 Easing and timing (slow in, slow out)

- **What it is:** speed changes gradually; how long something takes tells the viewer how heavy it is.
- **On our dog:** she is small and light, so she is fast in, quick to settle. A head turn to a sound: 8–14 frames. A full-body turn-around on the spot: 14–22 frames. Ear flick: 4–6 frames out, 8–12 frames back.
- **Neighbours** are heavier and older (the old lady especially): 1.5–2× the frames for the same move, softer ease-outs, less overshoot.
- **Asymmetric easing reads more alive than symmetric.** A paw lift is fast up, slow down. Use Inigo Quilez's `pcurve(x, a, b) = k·x^a·(1−x)^b` (with `k = (a+b)^(a+b) / (a^a·b^b)` so the peak is 1) to make lopsided bumps: `a=0.6, b=1.4` peaks early.

### 1.6 Secondary motion

- **What it is:** motion caused by the main motion, not chosen by the character: ear bounce, tail swing, belly jiggle, the old lady's handbag swinging, a scarf.
- **Rule of thumb:** every character should have at least **two** secondary parts on springs. The crow: head bob and tail feathers. The otter: whiskers and tail. The mole: nose wiggle and paws. Neighbours: hair/hat, bag, sleeves or apron.

### 1.7 Moving holds (never fully still)

- **What it is:** when a character "holds" a pose it still drifts a tiny amount. Traditional animators keep a held drawing alive with a slow drift so it doesn't die on screen.
- **On our dog, standing idle**, at the same time:
  - Breathing: chest scale ±1.5–3% (stylised; real is smaller) at the dog's resting rate. A healthy dog's normal resting rate is 15–35 breaths per minute (PDSA, read 5 Dec 2026), so **0.25–0.6 Hz**; use ~0.4 Hz idle, ~0.6 Hz after running, and switch to a panting cycle (fast, mouth open, tongue bob) after a sprint. Panting rates are far higher; I couldn't find a reliable primary number today, so stylise it at roughly 3–4 Hz.
  - Weight shift: hips sway sideways 0.5–1 cm over 3–6 s, from noise, not a sine.
  - Head drift: ±1–3° yaw/pitch, noise-driven, 0.1–0.3 Hz.
  - Ears: tiny independent drift plus an occasional flick.
  - Blink: see 1.10.
  - Tail: slow, small wag or sway even when "still" (her mood sets the speed, section 1.10).
- **Plus an idle-action scheduler:** every 4–10 s (random), pick a micro-action: sniff the ground, look at something nearby, scratch, shake off, yawn, sit, lie down after ~20 s of no input. This is what players actually notice.

### 1.8 Weight and contact

- **What it is:** the feet must stick to the ground while they carry weight (no "foot skate"), and the body must react to each footfall.
- **On our dog:** feet lock in world space while in stance; the body dips slightly each time weight lands (see the gait bob in 2.7); on landing from a jump the front legs absorb first (they bend), then the body squashes. Hard stops make the front paws plant forward and skid with dust.

### 1.9 Exaggeration

- **What it is:** push poses past real so they read at small size on a phone.
- **On our dog:** the dog is perhaps 80–120 px tall on an 844×390 landscape phone screen. At that size, a realistic 2° head tilt is invisible. Typical exaggeration factors for this screen size (my starting point): head tilts 15–25°, ear swings 30–60°, lean in turns up to 15–20°, tail wag ±35–50°.
- **Keep exaggeration consistent across the cast** (Cooper's point: one lead owns the level). Put all amplitude multipliers in one shared resource so they can be tuned together.

### 1.10 Real-dog numbers worth using

| What | Real data | Source / status | Use in game |
|---|---|---|---|
| Resting breathing | 15–35 breaths/min | PDSA (verified) | 0.25–0.6 Hz chest scale |
| Tail wag frequency | ~1.8 ± 0.1 Hz in one measured clip, "around 2 Hz" | Martin et al., ACI 2024 (verified) | 1.5–2 Hz relaxed; 3–4 Hz excited (stylised, unverified) |
| Tail wag amplitude | about ±0.75 × tail length at the tip | Martin et al., ACI 2024 (verified) | ±35–50° at root, more at tip via chain |
| Wag speed vs mood | wagging slows under stress, speeds up when at ease or excited | Reimchen & Leaver 2008, via Wikipedia (secondary) | Map "friendliness" to wag speed |
| Wag left/right bias | right-biased wag for positive stimuli (e.g. owner), left-biased for withdrawal (e.g. unfamiliar dominant dog) | Leonetti et al., Biology Letters 2024 review (verified) | +5–10° offset toward her right near friends; toward her left near the scary thing. A lovely nerdy detail. |
| Tail height | high = confident/excited, mid = interested, low/tucked = fear | Coren 2011 via Wikipedia (secondary) | Tail rest angle follows mood |
| Ears lead a look | in cats, ears move first when looking to the side | Breitweiser, LKBC deep dive (verified for cats; applies well to dogs) | Ears turn 3–5 frames before the head |
| Eyes lead head | in humans the head lags the eyes; head onset ≈ 20–30 ms after the saccade | Lefèvre et al. 2008 (my reading of their regression) | Stylise to 2–6 frames so it reads |
| Blink | I found no measured dog blink rate today | unverified | Every 2–6 s at random, 15% chance of a double blink; close 2–3 frames, closed 1–2, open 3–5 frames |
| Gallop stride frequency | 2.7–2.8 Hz in sled dogs at ~7 m/s | Ding et al. 2025 (verified) | See gait section |

---

## 2. Procedural techniques with the maths

### 2.0 Two ground rules for every technique below

1. **Use real time, not frames.** Everything takes `delta`. Plain `lerp(a, b, 0.1)` every frame behaves differently at 30 fps and 60 fps; this is the most common bug in hobby procedural animation (Freya Holmér's talk "Lerp smoothing is broken", 2024, made this famous). The frame-rate-independent version is:
   ```gdscript
   # decay: higher = snappier. 1 = lazy, 10 = quick, 25 = nearly instant.
   a = b + (a - b) * exp(-decay * delta)
   ```
   Daniel Holden writes the same thing with a half-life `h` (the time to close half the gap): `x = lerp(x, goal, 1.0 - pow(2.0, -delta / h))`. Half-life is the most intuitive dial: "the ear gets halfway to where it's going in 0.08 s".
2. **Clamp and sub-step.** Phones hitch. If `delta` jumps to 0.2 s, spring maths can blow up. Clamp `delta` to at most 1/30 s, and for chains (tails) run a fixed 60 Hz inner step with an accumulator, at most 2–3 sub-steps per frame.

### 2.1 The critically damped spring (the workhorse)

A spring that reaches its target as fast as possible **without** overshooting. Use it for things that should feel smooth and controlled: camera, body position following the physics root, head look.

Daniel Holden's "Spring-It-On: The Game Developer's Spring-Roll-Call" gives an exact, stable version (exact means it doesn't drift or explode with big `delta`):

```gdscript
# Exact critically damped spring. x = value, v = velocity, goal = target.
# halflife in seconds (0.05 snappy, 0.15 relaxed, 0.4 lazy).
static func crit_spring(x: float, v: float, goal: float, halflife: float, dt: float) -> Vector2:
	var y: float = (4.0 * log(2.0) / (halflife + 0.00001)) * 0.5
	var j0: float = x - goal
	var j1: float = v + j0 * y
	var e: float = exp(-y * dt)
	return Vector2(e * (j0 + j1 * dt) + goal, e * (v - j1 * y * dt))  # (new x, new v)
```

Holden's useful conversions: stiffness from frequency `s = (2πf)²`; damping ratio `ζ = d / (2·sqrt(s))`; damping from half-life `d = 4·ln2 / h`. He recommends critical damping as the default for games, the exact solution over naive integration, and shows the same decay spring used for **inertialization** (blending between two animations by decaying the offset instead of cross-fading).

### 2.2 The underdamped spring (where life comes from)

Critically damped never overshoots, so it never wobbles. Ears, tails, jowls, bellies, hats and bunting **should** overshoot. That needs a damping ratio below 1. Rather than hand-write each case, use one general model:

### 2.3 Second-order dynamics: the frequency / damping / response model (t3ssel8r)

t3ssel8r's video "Giving Personality to Procedural Animations using Math" (YouTube, 2022; described by Hackaday 30 Jun 2022) turns any "follow this target" into a spring with three artist-friendly dials:

- **f (frequency, Hz):** how fast it responds and how fast it wobbles. Bigger = snappier.
- **ζ (zeta, damping):** 0 = wobbles forever, 0–1 = bouncy settle, 1 = no overshoot, >1 = sluggish.
- **r (response):** 0 = eases in from rest (lags), 1 = reacts immediately, >1 = overshoots at the start, <0 = goes the wrong way first (anticipation).

The system solved is `y + k1·y' + k2·y'' = x + k3·x'` with `k1 = ζ/(πf)`, `k2 = 1/(2πf)²`, `k3 = r·ζ/(2πf)` (formulas confirmed against a public implementation gist). Semi-implicit Euler with a stability clamp keeps it safe at large time steps. The version below includes the "pole-matching" refinement the video derives for when `ω·dt` is large; I wrote that branch from memory of the video, so test it (the clamp-only branch is confirmed by the gist).

```gdscript
class_name SecondOrder3
extends RefCounted
## Spring-follow with personality. f Hz, z damping ratio, r response.

var y: Vector3            # output (use this)
var _yd: Vector3 = Vector3.ZERO
var _xp: Vector3          # previous input
var _w: float
var _z: float
var _d: float
var _k1: float
var _k2: float
var _k3: float

func _init(f: float, z: float, r: float, x0: Vector3) -> void:
	set_params(f, z, r)
	_xp = x0
	y = x0

func set_params(f: float, z: float, r: float) -> void:
	f = maxf(f, 0.01)
	_w = TAU * f
	_z = z
	_d = _w * sqrt(absf(z * z - 1.0))
	_k1 = z / (PI * f)
	_k2 = 1.0 / (_w * _w)
	_k3 = r * z / _w

func update(dt: float, x: Vector3) -> Vector3:
	if dt <= 0.0:
		return y
	var xd: Vector3 = (x - _xp) / dt
	_xp = x
	var k1s: float
	var k2s: float
	if _w * dt < _z:
		k1s = _k1
		k2s = maxf(_k2, maxf(dt * dt * 0.5 + dt * _k1 * 0.5, dt * _k1))
	else:  # pole matching (from the video, verify)
		var t1: float = exp(-_z * _w * dt)
		var alpha: float = 2.0 * t1 * (cos(dt * _d) if _z <= 1.0 else cosh(dt * _d))
		var beta: float = t1 * t1
		var t2: float = dt / (1.0 + beta - alpha)
		k1s = (1.0 - beta) * t2
		k2s = dt * t2
	y += dt * _yd
	_yd += dt * (x + _k3 * xd - y - k1s * _yd) / k2s
	return y

func kick(impulse: Vector3) -> void:
	_yd += impulse   # for landings, bumps, sneezes
```

The `kick()` method is important: it lets gameplay events (landing, bumping a lamp post, the hit-stop on the steal) inject energy into a spring without moving its target.

**Starting presets for Biscuit Bandit** (my craft starting points; tune by eye):

| Part | f (Hz) | ζ | r | Feel |
|---|---|---|---|---|
| Visible body following the physics root | 4–6 | 0.7–0.9 | 0–0.5 | slight lag on start = push-off |
| Head look | 2.5–3.5 | 0.75–0.9 | 0.5–1 | quick, tiny overshoot |
| Neck / chest follow head | 1.5–2.5 | 0.9–1.0 | 0 | trails the head |
| Floppy ears | 2.5–3.5 | 0.25–0.4 | 0 | lag, 2–3 bounces |
| Pricked ears | 5–7 | 0.5–0.6 | 0 | small quick flutter |
| Tail base | 3–4 | 0.3–0.4 | 0 | whip |
| Body squash (landing) | 4–6 | 0.35–0.5 | 0 | squash, overshoot, settle |
| Lean into turns | 2–3 | 0.7 | 0 | smooth bank |
| Crow head bob | 8–10 | 0.6 | 1.5 | birdy snap |
| Old lady's handbag / hat | 1–1.5 | 0.2–0.3 | 0 | slow heavy swing |
| Bunting, washing line | 0.6–1.2 | 0.1–0.2 | 0 | driven by wind noise |
| Camera follow | 1–1.5 | 1.0 | 0 | never bounces (nausea) |

**Springs on rotations.** For ears, tails and leans the angles are small, so springing each Euler angle (or a direction vector) separately works fine. Two traps: (1) when springing a yaw angle, always feed the *wrapped* difference (`wrapf(target - current, -PI, PI)` added to current) or it will spin the long way round; (2) for large 3D rotations, spring a direction vector (e.g. where the head points) and build the rotation from it with `looking_at`, or use Holden's quaternion approach (spring in the space of `log(q · goal⁻¹)`).

### 2.4 Spring chains for tails and ears

A tail is a chain of 4–6 segments; each lags its parent. Two ways:

**A. Per-joint springs (simplest, very stable).** Each segment's rotation springs toward its *parent's* rotation plus its rest offset. Lower `f` toward the tip. Because each segment chases a moving target, the wave travels down the tail automatically. Driving the root with a sine (the wag) produces a natural whip.

```gdscript
# tail_segs: Array[Node3D], each a child of the previous (works on primitive pivots or bones)
# yaw_springs: Array[SecondOrder3] set up with f decreasing toward the tip (e.g. 4.0, 3.4, 2.9, 2.5)
func update_tail(dt: float, wag_amp: float, wag_hz: float, mood_bias: float) -> void:
	_wag_t += dt
	var target_yaw: float = wag_amp * sin(TAU * wag_hz * _wag_t) + mood_bias
	var parent_total: float = 0.0
	for i in tail_segs.size():
		# each segment chases (a slightly amplified copy of) its parent's total yaw, so it lags
		var total: float = yaw_springs[i].update(dt, Vector3(0.0, target_yaw, 0.0)).y
		tail_segs[i].rotation.y = total - parent_total   # local = total minus what the parents already turned
		parent_total = total
		target_yaw = total * 1.15                        # >1 makes the tip whip further than the root
```

Each segment is a child of the previous one, so local rotations add up; that's why the code subtracts the parent's total. Tune the 1.15 so the tip travels about 1.5–2× the root angle.

**B. Verlet point chain (best for floppy ears and a fluffy tail that should hang with gravity).** Store each joint's position and previous position; velocity is implicit.

```gdscript
# pts[0] is pinned to the body each frame. rest_dir[i] = rest direction of segment i in body space.
func step_chain(h: float, body: Transform3D) -> void:   # h = fixed 1/60
	pts[0] = body * root_local
	for i in range(1, pts.size()):
		var p: Vector3 = pts[i]
		var vel: Vector3 = (p - prev[i]) * (1.0 - drag)          # drag 0.05–0.2
		prev[i] = p
		var rest: Vector3 = pts[i - 1] + body.basis * rest_dir[i] * seg_len
		p += vel + (rest - p) * stiffness + gravity * h * h        # stiffness 0.05–0.3 per step
		p = pts[i - 1] + (p - pts[i - 1]).normalized() * seg_len   # keep length
		pts[i] = p
	# then aim each segment node from pts[i-1] toward pts[i]
```

This is essentially the "spring bone" model used by VRM avatars: inertia, a pull back to the rest direction (stiffness), drag and gravity, then a length constraint. Godot's built-in **SpringBoneSimulator3D** does the same for skinned skeletons, with per-joint stiffness, drag and gravity, optional curves along the chain, and its own lightweight collision shapes (Godot class reference, master branch, read 5 Dec 2026). It is described as wiggling "hair, cloth, and tails" and it "attempts to return the original pose". It does not support branched chains, and the docs warn it misbehaves if the skeleton is scaled. Godot's blog dates it to the 4.4–4.5 era. **Use it on the Meshy dog if she is rigged; use the GDScript chain above on primitive-built characters.**

### 2.5 Look-at with limits and the eye → head → neck → body cascade

The single biggest "alive" signal is a character noticing something. Order matters:

1. **Eyes** snap to the target over 2–3 frames (eyes are fast). If the eyes are painted or blend-shaped, shift pupils or texture offset.
2. **Ears** swivel toward a sound 3–5 frames before the head moves (from the LKBC reference study; also true of real dogs).
3. **Head** starts 2–6 frames after the eyes, turns over 8–14 frames, with an `f≈3, ζ≈0.8` spring. Limit: yaw ±60–70°, pitch −30°/+35° (craft limits for a dog, unverified).
4. **Neck/chest** take 30–50% of whatever the head can't reach, lagging further (`f≈2, ζ≈1`).
5. **Body** turns only if the target is beyond ~70–90° and stays there for more than ~0.5 s. Add hysteresis: start turning at 90°, stop considering it at 60°, so she doesn't flip-flop.

```gdscript
func update_look(dt: float, target_world: Vector3) -> void:
	var to_t: Vector3 = (target_world - head_pivot.global_position)
	var local: Vector3 = body.global_transform.basis.inverse() * to_t
	var yaw: float = atan2(local.x, -local.z)            # Godot forward is -Z
	var pitch: float = atan2(local.y, Vector2(local.x, local.z).length())
	var total_yaw: float = clampf(yaw, -(HEAD_YAW_MAX + NECK_YAW_MAX), HEAD_YAW_MAX + NECK_YAW_MAX)
	# neck takes ~40% of the turn (within its limit); the head does the rest
	var neck_yaw: float = clampf(total_yaw * 0.4, -NECK_YAW_MAX, NECK_YAW_MAX)
	var n: float = neck_spring.update(dt, Vector3(0.0, neck_yaw, 0.0)).y      # slow: f≈2, ζ≈1
	var tgt := Vector3(clampf(pitch, -0.5, 0.6), total_yaw, 0.0)
	# head dip in the middle of big turns: an arc, not a turret
	var still_to_turn: float = absf(total_yaw - head_spring.y.y)
	tgt.x -= 0.12 * sin(clampf(still_to_turn / 1.2, 0.0, 1.0) * PI)
	var h: Vector3 = head_spring.update(dt, tgt)                               # quick: f≈3, ζ≈0.8
	neck_pivot.rotation.y = n
	head_pivot.rotation = Vector3(h.x, clampf(h.y - n, -HEAD_YAW_MAX, HEAD_YAW_MAX), 0.0)  # head is a child of neck
	# body turn (with hysteresis) is triggered elsewhere when |yaw| stays beyond ~90° for 0.5 s
	# head tilt (the curious dog tilt) on a separate slow spring, triggered by sounds/novelty
```

Trico in *The Last Guardian* is the reference here. Famitsu's report of Masanobu Tanaka's CEDEC 2017 talk (1 Sep 2017) says early look-at tests looked mechanical, so they switched to a "lion dance" style where the head moves with its rotation pivot near the **nose**, and they avoid gazes that would pass through walls. Pivoting near the nose (rather than the neck base) makes the head swing in an arc and look like a creature, not a camera.

Godot's built-in **LookAtModifier3D** (4.4+) does single-bone look-at on skinned skeletons; the docs note parent-bone modifiers must come before child-bone ones. For a cascade you can stack several, but the GDScript version above is simpler to tune and works on primitive pivots.

### 2.6 Procedural quadruped gait

This is the biggest piece. Here is the whole idea in plain terms: one clock (the gait phase) goes round once per stride; each leg reads the clock with its own offset; when its reading is in the "stance" part, the foot is glued to the ground; in the "swing" part, the foot flies in an arc to the next spot; the body bobs and tilts according to where the feet are.

#### 2.6.1 The clock: drive it by distance, not time (the surveyor wheel)

David Rosen's GDC 2014 talk (Overgrowth) calls this the "stride wheel" or "surveyor wheel" technique (slide at about 5:30, per a Unity forum thread that rebuilt it): imagine a wheel rolling along under the character; the run cycle's phase is how far the wheel has turned. Because phase comes from **distance travelled**, feet can't skate, at any speed.

```gdscript
var phase: float = 0.0   # 0..1 per full stride
func advance_phase(dt: float, ground_speed: float) -> void:
	var stride_len: float = stride_length_for_speed(ground_speed)
	phase = fposmod(phase + ground_speed * dt / stride_len, 1.0)
```

#### 2.6.2 Stride length versus speed

Animals of different sizes move alike at equal **Froude number** `Fr = v² / (g·h)` (h = hip height). This is Alexander & Jayes' 1983 dynamic similarity hypothesis (abstract read). The commonly cited fits from Alexander's work, which I could not confirm in a primary source today (treat as approximate), are:

- relative stride length `λ / h ≈ 2.3 · Fr^0.3`
- walk → trot transition around `Fr ≈ 0.5`; trot → gallop around `Fr ≈ 2–3`.

For a 0.3 m-tall dog (`h = 0.3`, `g = 9.81`):

| Speed (m/s) | Fr | Stride λ (m) | Strides per second | Gait |
|---|---|---|---|---|
| 0.8 | 0.22 | 0.44 | 1.8 | walk |
| 1.2 | 0.49 | 0.56 | 2.2 | walk/trot edge |
| 2.0 | 1.36 | 0.76 | 2.6 | trot |
| 3.0 | 3.06 | 0.96 | 3.1 | trot/gallop edge |
| 4.0 | 5.44 | 1.15 | 3.5 | gallop |

Sanity check against measured data: sled dogs (bigger, hip ~0.6 m) galloping at ~7 m/s had stride frequencies of 2.72–2.81 Hz (Ding et al., arXiv 2025); the same formula gives ~2.7 Hz for them. Good enough for a game.

Stylised game speeds are often faster than the real dog would run; that's fine, but **clamp stride frequency to ~4 Hz** or the legs blur into a buzz, and let the stride length grow instead. Also note cartoon small dogs often *read* better with a slightly too-fast step rate (scurry); try `λ × 0.85` for comedy.

#### 2.6.3 Gait table: phase offsets and duty factor

Duty factor β = fraction of the stride each foot is on the ground.

| Gait | LF | RF | LH | RH | β | Notes |
|---|---|---|---|---|---|---|
| Walk (lateral sequence) | 0.00 | 0.50 | 0.75 | 0.25 | 0.65–0.75 | footfall order LH → LF → RH → RF, typical of dogs (standard biomechanics; unverified today) |
| Trot | 0.00 | 0.50 | 0.50 | 0.00 | 0.45–0.5 | diagonal pairs move together (matches the arXiv multi-gait paper's trot table) |
| Sneak | walk offsets | | | | 0.8 | slow, low, long hold on each paw, head low |
| Gallop (stylised rotary) | 0.55 | 0.45 | 0.08 | 0.00 | 0.25–0.35 | hinds together-ish, then fronts; sled dogs' measured stance ~0.085 s vs swing ~0.27–0.28 s → β ≈ 0.23–0.25 (my calculation from Ding et al.) |

Blend between gaits by blending the offsets and β continuously with speed (lerp the table rows), rather than switching, and only switch the *bob* pattern when the blend passes 50%.

#### 2.6.4 Each foot: stance and swing

```gdscript
# For each leg: offset, hip node, foot target (world), planted position (world).
func update_leg(leg: Leg, vel: Vector3, dt: float) -> void:
	var p: float = fposmod(phase + leg.offset, 1.0)
	if p < duty:
		# STANCE: foot stays where it was planted (world space). This is what kills foot skate.
		if not leg.planted:
			leg.planted = true
			leg.plant_pos = leg.swing_end
			emit_footstep(leg)            # dust puff, sound, tiny body dip
		leg.foot = leg.plant_pos
	else:
		# SWING: fly from lift point to a predicted landing point.
		if leg.planted:
			leg.planted = false
			leg.swing_start = leg.foot
		var s: float = (p - duty) / (1.0 - duty)                   # 0..1 through swing
		var stance_time: float = duty / stride_hz
		var land: Vector3 = leg.hip_ground_point() + vel * (stance_time * 0.5)  # Raibert-style
		land = snap_to_ground(land)                                 # one raycast, cached
		leg.swing_end = land
		var e: float = s * s * (3.0 - 2.0 * s)                      # smoothstep along ground
		var lift: float = lift_height * pcurve(s, 0.7, 1.3)          # up fast, down slower
		leg.foot = leg.swing_start.lerp(land, e) + Vector3.UP * lift
```

The two shaping helpers used above and elsewhere (from Inigo Quilez's "Useful little functions"):

```gdscript
static func pcurve(x: float, a: float, b: float) -> float:   # lopsided bump, peak = 1
	var k: float = pow(a + b, a + b) / (pow(a, a) * pow(b, b))
	return k * pow(x, a) * pow(1.0 - x, b)

static func exp_impulse(x: float, k: float) -> float:          # fast rise, slow decay; peak 1 at x = 1/k
	var h: float = k * x
	return h * exp(1.0 - h)
```

Notes:

- **Landing point prediction** `hip + velocity × stance_time / 2` means the foot lands so that the hip passes over it mid-stance. This is the standard trick from legged-robot control (Raibert); it keeps feet under the body at every speed.
- **Lift height scales with leg length, not stride.** Rune Skovbo Johansen (runevision blog, 10 Jan 2025) found that across walk, trot and gallop, how high a foot lifts stays roughly constant relative to leg length. Start at 15–25% of leg length; sneak 8%; gallop 25–35%.
- **At speed, feet must leave the ground early.** The same post: his procedural creature looked wrong at high speed because feet stayed planted too long and the hips dragged down to reach them. Lower β as speed rises.
- **Bend the paw in swing.** Johansen notes static lifted feet looked stiff; curling the paw/lower leg during swing (rotate the paw node 30–60° in the middle of swing) helps a lot.
- **Feet on cobbles:** one downward raycast per foot at plant time only, not every frame. Cache it.

#### 2.6.5 Two-bone analytical IK (law of cosines)

Given hip position H, foot target T, upper length a, lower length b:

```
d = clamp(|T − H|, |a − b| + ε, a + b − ε)        # keep reachable, never fully straight
angle_at_hip  = acos((a² + d² − b²) / (2·a·d))     # between hip→target and the upper bone
angle_at_knee = acos((a² + b² − d²) / (2·a·b))     # interior knee angle; bend = π − this
```

Build the leg in the plane containing H, T and a **pole** direction (which way the knee points). For a stylised dog: front legs' visible joint (the wrist) folds the paw backward, so its pole points **forward**; hind legs' visible joint (the hock) points **backward**. Keep the pole fixed relative to the body so the knee never flips sides (knee "popping" is the classic IK glitch; Johansen calls out snapping between solutions in his own system).

```gdscript
func solve_two_bone(hip: Vector3, target: Vector3, pole: Vector3, a: float, b: float) -> Array[Vector3]:
	var to_t: Vector3 = target - hip
	var d: float = clampf(to_t.length(), absf(a - b) + 0.001, a + b - 0.001)
	var dir: Vector3 = to_t.normalized()
	var cos_h: float = clampf((a * a + d * d - b * b) / (2.0 * a * d), -1.0, 1.0)
	var bend_axis: Vector3 = dir.cross(pole).normalized()
	var upper_dir: Vector3 = dir.rotated(bend_axis, -acos(cos_h))   # sign depends on pole side
	var knee: Vector3 = hip + upper_dir * a
	var foot: Vector3 = hip + dir * d
	return [knee, foot]     # aim the upper segment at knee, the lower at foot
```

Godot 4.6 added built-in IK nodes, including **TwoBoneIK3D** (deterministic, needs a pole target, "intersection of two circles"), plus chain solvers (FABRIK3D, CCDIK3D and others) and **LimitAngularVelocityModifier3D** to smooth jerky IK rotations (Godot blog, 16 Dec 2025). If the project is on 4.6+ and the dog is rigged, use them; on primitive-built legs, the 15 lines above are enough.

#### 2.6.6 The body follows the feet

The body should be a consequence of the legs:

- **Bob.** In a trot the body rises and falls **twice per stride** (once per diagonal push). Walk also bobs twice per stride but less. Gallop bobs **once** per stride, big, with pitch.
  `bob_y = A · cos(2π · n · phase)` where n = 2 (walk/trot) or 1 (gallop). A ≈ 2–4% of hip height walking, 4–7% trotting, 10–15% galloping (stylised starting points).
- **Pitch from the feet** (better than a sine): `pitch = atan2(avg_front_foot_y − avg_hind_foot_y, body_length)` plus, in a gallop, ±8–12° rocking in phase with the front/hind pushes.
- **Roll** in a walk: 1–3° toward the side whose legs are in stance.
- **Head counter-bob:** the head bobs *less* than the body and slightly later (spring it to a target that only takes 40–60% of the body bob). This is the "steady head" that animals have and that makes a cycle look organic.
- **Lean into turns from lateral acceleration.** With speed v and turn rate ω, lateral acceleration is `a_lat = v·ω`. The physically motivated lean is `atan(a_lat / g)`; multiply by 1.5–2 for cartoon, clamp to 15–20°, and pass it through a spring (`f≈2.5, ζ≈0.7`). Lean the head a little *more* and *earlier* than the body (it leads the turn), and swing the tail *outward* (it lags).
- **Spine curl in a gallop:** compress then extend the torso length 5–10% in time with the bob (squash and stretch from 1.3 applied along the spine).

#### 2.6.7 Starts, stops and skids

- **Start:** the root moves at once; the visible body lags via its spring (push-off reads), the front feet get an extra-early lift, and the first stride is shorter.
- **Hard stop (the skid):** detect deceleration above a threshold. Freeze the gait phase; place both front paws forward of the shoulders (+30–50% of a stride) and lock them; slide them along the ground 10–20 cm with friction while the body pitches forward 8–15° and the hips squash 10%; emit dust from each sliding paw every 3–4 frames; ears and tail fling forward (kick their springs). Then a spring returns pitch with a little overshoot (`ζ≈0.4`). Total 10–18 frames.
- **Turn on the spot:** step the feet in small lifts in order (front first), don't rotate a planted body.

### 2.7 Breathing and idle noise

Use **several slow signals at unrelated frequencies**, not one sine. One sine repeats visibly within seconds; three sines at non-integer ratios, or noise, never visibly repeat.

```gdscript
var noise := FastNoiseLite.new()   # Godot built-in; set noise_type = TYPE_SIMPLEX_SMOOTH, frequency ≈ 1.0
var t: float = 0.0
func idle_life(dt: float, energy: float) -> void:
	t += dt
	var breath_hz: float = lerpf(0.35, 0.6, energy)
	var breath: float = sin(TAU * breath_hz * t)
	breath = breath * 0.5 + 0.5 * breath * absf(breath)    # inhale sharper than exhale
	chest.scale = Vector3(1.0 + 0.02 * breath, 1.0 + 0.015 * breath, 1.0 + 0.025 * breath)
	head_offset.x = 0.04 * noise.get_noise_1d(t * 0.2)        # ~±2° drift
	head_offset.y = 0.05 * noise.get_noise_1d(t * 0.15 + 100.0)
	hip_sway = 0.008 * noise.get_noise_1d(t * 0.12 + 200.0)   # metres
	ear_l_offset = 0.05 * noise.get_noise_1d(t * 0.5 + 300.0)
	ear_r_offset = 0.05 * noise.get_noise_1d(t * 0.47 + 400.0)
```

Feed these offsets into the **targets** of the springs (not straight onto nodes), so idle drift gets the same organic smoothing as everything else.

Breathing should also move other things a little: shoulders rise 0.3–0.5 cm, head 0.5° up on inhale. A breath that only scales the chest looks like a balloon.

**Neighbours and the world** use the same tool: bunting and washing driven by a shared "wind" noise sampled at each item's position (`noise.get_noise_2d(x * 0.1 + t * 0.3, z * 0.1)`), so gusts visibly travel down the street rather than everything swaying in sync. Curtains: a slow spring kicked by the same gust. Smoke: particles, outside this document.

### 2.8 Squash and stretch driven by velocity and landing

```gdscript
var squash: SecondOrder3 = SecondOrder3.new(5.0, 0.4, 0.0, Vector3.ZERO)
func update_squash(dt: float, vel: Vector3, just_landed: bool, impact_speed: float) -> void:
	if just_landed:
		squash.kick(Vector3(0.0, -clampf(impact_speed * 0.6, 0.0, 4.0), 0.0))  # energy in
	var stretch_target: float = clampf(absf(vel.y) * 0.03, 0.0, 0.15)           # stretch in the air
	var s_out: float = squash.update(dt, Vector3(0.0, stretch_target, 0.0)).y
	var s: float = clampf(1.0 + s_out, 0.7, 1.3)
	var w: float = 1.0 / sqrt(s)                                                 # keep volume
	torso.scale = Vector3(w, s, w)
	# also offset the torso so its feet stay on the ground: torso.position.y = base_y * s
```

Also: on landing, kick the ear and tail springs downward (ears flop), and kick the head spring down a little (the head nods into the landing a few frames later = follow-through).

### 2.9 Blending keyed clips with procedural layers

If the Meshy dog gets rigged and some clips are bought or keyed, procedural layers go **on top**, not instead. Recommended per-frame order (the same order Trico used: AI, animation, procedural, physics, fur, render — per the CEDEC 2017 report):

1. **Gameplay:** velocity, turn rate, targets, mood.
2. **Base pose:** a keyed clip (idle, sniff, sit, scratch) *or* the procedural gait. Cross-fade with an inertialization offset (Holden) or a short blend.
3. **Additive layers:** breathing, look-at, lean, bob, anticipation/skid overlays. Additive means "add the difference from a neutral pose", so it works on top of any clip.
4. **Secondary:** springs on ears, tail, jowls.
5. **Contacts:** foot IK last, so feet stick whatever the layers did.
6. **Root squash/stretch.**
7. **Face:** blinks and blend shapes.

In Godot terms: an **AnimationTree** handles step 2 (and can do masks with Blend2 filters and additive layers with Add2); **SkeletonModifier3D** nodes run after the AnimationMixer (Godot docs), in tree order, each with an `influence` from 0 to 1, which is how you fade a layer in or out. Custom procedural layers can be written as your own SkeletonModifier3D overriding `_process_modification_with_delta` (current docs; the older `_process_modification` is deprecated).

**DOGWALK** (Blender Studio's Godot dog game; blog 3 Apr 2025) is the nearest real example: the dog was keyframed, sorted into LOOP / ACTN / CINE / SYNC clips, animated on 2s–4s for a stop-motion feel (which also made state changes easier to hide), and needed extra bones so a bark could override just part of the body without snapping the rest to neutral. That last point is exactly the "mask" idea.

For **primitive-built characters** (neighbours, crow, mole, otter) there is no skeleton: write the same stack as plain GDScript on Node3D pivots, plus blend shapes (tilt, blink, wings) as the CONTEXT file already says. The springs and noise code above work unchanged on pivots.

### 2.10 Cost on phones

All of the above is a few hundred float operations per character per frame: per dog, roughly 15–25 springs, 4 two-bone solves, one 5-point chain, 4 cached raycasts at plant time. That should be well under a millisecond in GDScript even at 4× CPU throttle (my estimate, not measured; profile it). Rules: no allocation inside `_process` (pre-make arrays, reuse `Vector3`s), update off-screen or distant characters at 20–30 Hz, freeze springs of characters the camera can't see.

---

## 3. Talks and writeups worth mining

**David Rosen — "Animation Bootcamp: An Indie Approach to Procedural Animation", GDC 2014 (Wolfire, Overgrowth).** GDC Vault describes it as simple procedural techniques for "interactive and fluid animation with very few keyframes", with examples from Overgrowth, Receiver and Black Shades. A forum summary says the Overgrowth character used "only 13 keyframes in total for everything". Confirmed technique: the stride/surveyor wheel that drives cycle phase by distance (section 2.6.1). From my memory of the talk (unverified today): physics/control is built first like a vehicle and animation layered on top; walk and run cycles are just a couple of poses interpolated with smooth curves; blending between gaits by speed; leaning from acceleration. Wolfire also wrote about **angular vs linear keyframe blending**: interpolating rotations down the skeleton from the pelvis looks far better than lerping positions when you only have a few keys (ModDB/IndieDB post). **Takeaway:** a handful of strong poses plus good interpolation plus physics-driven layers beats a large clip library. This is the closest model for Biscuit Bandit.

**Joar Jakobsson & James Therrien — "The Rain World Animation Process", GDC 2016 Animation Bootcamp** (free on GDC's YouTube; Game Developer write-up 17 Jul 2017). Unity's 2025 blog on Rain World confirms the core idea: the slugcat is two physics circles locked at a distance, and limbs and tail are cosmetic, drawn on top and animated procedurally from that body; creatures are coded individually because legs, fins, tentacles and wings each need their own code. Joar says he didn't set out to do procedural animation; he needed limbs to move and code was what moved things. **Takeaway:** a simple physics body plus a "puppet" drawn over it makes creatures that respond to the world. Our crow, mole and otter can be a sphere or two with code-placed parts.

**t3ssel8r — "Giving Personality to Procedural Animations using Math" (YouTube, 2022).** The f / ζ / r spring model (section 2.3), how to keep it stable at big time steps (eigenvalue-based limits per Hackaday's summary), and a "plant and replace" leg method rather than full IK. **Takeaway:** one tiny class, tuned per part, gives every part its own personality. Build this first.

**Daniel Holden (Orange Duck) — "Spring-It-On: The Game Developer's Spring-Roll-Call".** Exact spring solutions, half-life parameters, damping ratio maths, velocity springs, inertialization, and using springs to predict trajectories. **Takeaway:** use exact solutions, think in half-lives, and use the decay spring for transitions between clips.

**Inigo Quilez — "Useful little functions".** `expImpulse` (fast rise, slow decay, for flicks and twitches), `cubicPulse`, `gain`, `parabola`, `pcurve` (asymmetric bumps), `sinc` (bounces). **Takeaway:** a shelf of shaping curves for paw lifts, ear flicks and sniffs that don't need a spring.

**The Last Guardian, Trico — Masanobu Tanaka, CEDEC 2017** (Famitsu report, 1 Sep 2017). Frame order AI → animation → procedural → physics → fur. Procedural animation "adjusts existing animation" rather than replacing it: gait and posture follow a spine curve; feet adapt to obstacles, slopes and ceilings; look-at redone as "lion dance" with the pivot near the nose; feathers as strips that stand up in wind. Gen Design's staff interview stresses animal (not human) movement and that Trico shows the way with its gaze instead of words. **Takeaway:** the gaze is a storytelling tool. Her looking at the old lady's lunch tells the player what to do.

**Little Kitty, Big City — Micah Breitweiser, Game Developer deep dive, 30 May 2024.** Hand-keyed, minimal rig with foot IK, blend-shape faces limited to four emotions ("Kitty doesn't do complex emotions"); poses built around a smooth "line of action" from nose to tail; ears lead head turns; and the paradox that adding cartoon abstraction made Kitty feel *more* real. **Takeaway:** simple, clear silhouettes with one flowing curve per pose; limited, readable emotions.

**Stray — Unreal developer interview "28 people and two cats".** Very little public technical detail; it says an animator and a programmer spent years iterating basic cat movement, and that movement was made "super efficient" rather than precise platforming. **Takeaway:** movement *feel* is where the time goes; make traversal forgiving.

**Untitled Goose Game — House House.** Interviews (Game Developer 2019 and 2020) say modelling and animation were done in Blender and that controlling the goose is deliberately physical: "It's like 1 percent QWOP" (Nico Disseldorp). No public breakdown of the animation tech that I could find. **Takeaway:** give the player a few direct body verbs (honk, flap, crouch/neck reach) whose animation *is* the feedback. For us: a bark, a pounce, a sniff, a grab-with-mouth.

**DOGWALK — Blender Studio, 2025.** A real Godot dog game: clip naming by purpose, stepped timing, extra override bones for partial actions, glTF pipeline into Godot. **Takeaway:** proof the keyed + override approach works in Godot; stepped timing is a valid style that hides transitions.

**Rune Skovbo Johansen — "Procedural creature progress 2021–2024" (10 Jan 2025).** Honest notes on what goes wrong: stiffness, torso drag at speed, needing manual per-gait leg timing (a dog with automatic timing looked like a "jumping dog"), IK snapping. **Takeaway:** hand-tune the gait table; don't trust a generic solver.

**Other Animation Bootcamp / quadruped talks:** Gwen Frey, "Animating Quadruped Characters in The Flame in the Flood" (GDC 2017; procedural spine on the wolf, locomotion without transition clips, and the foot-sliding trade-off). Tobias Karlsson, "How to create realistic motion for animal companions" (GDC 2016; why human shortcuts don't hold for dogs). Both free on GDC's YouTube; I read only the summaries today.

**Gibbon: Beyond the Trees — Hemisphere Games (19 Mar 2022).** Physics-planned swings mapped through rigs of increasing detail; life comes from conserved momentum and poses that adapt in the air. **Takeaway:** if a motion conserves momentum, it reads as alive even with simple shapes.

---

## 4. The "feels alive" list: 24 moments and how to do each cheaply

1. **Ears first, then head, to a sound.** On any sound event within ~8 m, ears swivel toward it (spring, 3–5 frames), head follows 3–5 frames later, a curious tilt of 10–20° if it's new. Cost: one event, two spring targets.
2. **Tail speeds up near a friend.** Map distance to the nearest friend to wag frequency (1.5 Hz → 3.5 Hz) and amplitude; add a 5–10° bias to her right (the real dog asymmetry).
3. **Whole-body wag when greeting.** At top excitement, let the wag spread into the hips: hips yaw ±5–8° in counter-phase to the tail. This is the "wiggle butt" every dog owner recognises.
4. **Paws skid and dust on a hard stop.** Section 2.6.7. Dust: 3–5 particles per sliding paw.
5. **Ears flop on landing.** Kick ear springs down on landing; low damping gives 2–3 flops.
6. **Sniff when idle.** Every 6–12 s idle near an interesting spot: head down, nose twitches (nose scale 3 quick `expImpulse` pulses at ~8 Hz), small forward steps.
7. **Look at the lunch.** The head and eyes track the stealable object when in range; the gaze is the hint.
8. **Steal hit-stop.** Freeze all motion for 3–6 frames (50–100 ms) on the grab, then release springs with a kick; the ears and tail snap after the pause. (Standard game-feel practice; duration is my starting point.)
9. **Lean and head-lead in turns.** Section 2.6.6.
10. **Anticipation crouch before a jump/pounce** (3–6 frames, never delaying input), stretch in the air, squash on landing.
11. **Shake off after splash.** After water: a 0.6–0.8 s shake, a fast yaw oscillation (6–8 Hz) travelling from head to tail with growing amplitude, plus droplet particles. One noise-free sine with a phase delay per segment.
12. **Breathing that changes with effort.** Calm 0.4 Hz → after a sprint, pant (mouth open blend shape, tongue bob ~3–4 Hz) for 3–5 s, decaying.
13. **Blinks, sometimes doubled**, and a slow blink when content (eyes close 6–10 frames).
14. **Weight shifts when standing**: hips drift, one paw occasionally lifts and resets (every 8–15 s).
15. **Sit/lie down after long idle**, with a circling turn before lying down.
16. **Head steadiness while trotting**: head bobs half as much as the body (section 2.6.6).
17. **Footstep body dip**: each footfall dips the body a few mm and fires a tiny dust puff on dirt, a splash in puddles, a click on cobbles (sound is half the feel).
18. **Neighbours notice her.** When she comes near, a neighbour's head turns (eyes, then head), they pause what they're doing, then return. Same look-at code, different springs (slower, heavier).
19. **The crow flinches and lifts off** when she runs close or a train passes: anticipation hop (4 frames), wings (blend shape) flapping at ~6–8 Hz, slight overshoot on take-off.
20. **Wind gusts travel down the street**: bunting, washing, curtains, leaves driven by the same noise field sampled by position, so motion visibly rolls past.
21. **Bump reactions**: bumping a lamp post or bin kicks her head and ears springs sideways and wobbles the object (its own spring, rotation pivot at its base).
22. **Startle**: an unexpected sound gives a 2-frame "hop" (squash then stretch), ears up, tail low, then recovery.
23. **Sneak**: lower body 20–30%, long stance (β 0.8), slow paw lifts with a hold at the top, head low and steady, tail low and still. The contrast with the trot sells both.
24. **Mood in the tail and ears at rest**: happy = tail up and wagging, ears soft; worried = tail low, ears back; curious = ears forward, head tilt. A single "mood" float can drive all three targets.

---

## 5. Common mistakes that make procedural animation look robotic or floaty

1. **Frame-rate-dependent smoothing** (`lerp(a, b, 0.1)` per frame). Looks fine on the dev machine, different on phones. Fix: `exp(-k·dt)` or half-life forms (2.0).
2. **Everything on the same rhythm.** Same frequency everywhere = mechanical, like a metronome. Fix: different f per part, decreasing outward; incommensurate noise frequencies.
3. **Everything critically damped.** Smooth but dead; nothing overshoots. Fix: ζ 0.25–0.5 on loose parts.
4. **Everything underdamped.** Jelly-dog; also floaty. Fix: core body ζ ≥ 0.7, only extremities bouncy.
5. **Pure sine idles.** The loop becomes obvious within seconds. Fix: noise, layered sines at odd ratios, plus scheduled micro-actions.
6. **All parts start and stop together.** Fix: the eye → ear → head → neck → body cascade; springs with increasing lag down chains.
7. **Foot skate.** Phase driven by time while speed varies. Fix: drive phase by distance (surveyor wheel), lock stance feet in world space.
8. **Feet planted too long at speed / torso dragged down.** Fix: lower duty factor and raise lift height as speed rises (Johansen).
9. **Body not driven by legs.** A body that glides at a constant height while legs paddle underneath. Fix: bob and pitch from leg phases and foot heights.
10. **IK knee flipping.** Fix: fixed pole per leg relative to body; never let d reach a+b exactly; smooth fast rotations (Godot's LimitAngularVelocityModifier3D on 4.6+).
11. **Squash without volume preservation.** She inflates and deflates. Fix: `1/sqrt(s)` on the other axes.
12. **Anticipation that delays input.** Feels laggy, breaks the 50 ms rule. Fix: anticipation as a visual overlay; root moves on frame 1.
13. **Symmetric, same easing on everything.** Fix: asymmetric curves (`pcurve`), fast-out for light things, slow-in for heavy ones.
14. **Angle wrap bugs.** Springs that spin 350° the wrong way. Fix: wrapped differences, or spring directions not angles.
15. **Look-at snapping or jittering** when the target crosses behind or sits on the limit. Fix: clamp, hysteresis, and a spring after the clamp, not before.
16. **High-frequency noise.** Reads as jitter, not life. Fix: idle noise below ~0.5 Hz; only twitches (nose, ear flick) go fast, and only briefly.
17. **Too-low gravity on jumps** to make them "feel big". Reads as floaty. Fix: real-ish gravity (or more) on the way down, hang slightly at the apex via a brief time scale, not low gravity.
18. **Exploding springs on hitches.** Fix: clamp dt to 1/30 s, sub-step chains at fixed 60 Hz.
19. **Inconsistent exaggeration between characters.** Fix: one shared tuning resource with global multipliers.
20. **Nothing ever holds.** Constant motion is as tiring as none. Fix: clear holds (with tiny drift) after big actions so the pose reads; Cooper's "hold strong poses during follow-through".
21. **Cross-fading between keyed clips causing a mushy middle.** Fix: inertialization (Holden) or short blends with stepped timing (DOGWALK).

---

## 6. Suggested build order for the builder sessions

1. A `Springs.gd` module: `SecondOrder1/3` (section 2.3), exact critical spring (2.1), exp-decay helpers, `pcurve`, `expImpulse`. Unit-test with a graph in a debug scene.
2. A shared `AnimTuning` resource holding every f/ζ/r preset and global exaggeration multipliers.
3. Dog procedural stack on pivots: gait clock + gait table + leg stance/swing + 2-bone IK (2.6), body bob/pitch/roll/lean, then skid/start overlays.
4. Secondary: ears and tail (2.4), squash/stretch (2.8), look-at cascade (2.5).
5. Idle life: breathing, noise drift, micro-action scheduler (2.7, 1.7).
6. The feel list (section 4), one item per commit, each judged on a phone.
7. Then decide, with eyes on the result, whether keyed clips (Meshy, or hand-keyed in Blender later) are needed on top. Procedural layers should be built so a keyed base pose can slot in at step 2 of the layer order (2.9).

---

## Sources (all read 5 Dec 2026 unless noted)

- Jonathan Cooper (excerpt of *Game Anim*), "The 12 principles of animation in video games", Game Developer, 13 May 2019 — https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games
- Daniel Holden, "Spring-It-On: The Game Developer's Spring-Roll-Call" — https://theorangeduck.com/page/spring-roll-call
- t3ssel8r, "Giving Personality to Procedural Animations using Math" (video) — https://www.youtube.com/watch?v=KPoeNZZ6H4s (not watched today; described via Hackaday and the gist below)
- Hackaday, "A Math Based Personality For Games", 30 Jun 2022 — https://hackaday.com/2022/06/30/a-math-based-personality-for-games
- Andicraft, second-order dynamics implementation gist — https://gist.github.com/Andicraft/ab605dda924a0321e755abf8f573ebd7
- chemicalcrux, second-order dynamics docs (f, ζ, r behaviour) — https://chemicalcrux.github.io/vrc-docs/docs/code/best.crux.animator-dynamics/sources/second-order-dynamics
- GDC Vault, "Animation Bootcamp: An Indie Approach to Procedural Animation" (David Rosen, GDC 2014) — https://gdcvault.com/play/1020049/Animation-Bootcamp-An-Indie-Approach
- Unity Discussions, "An Indie Approach to Procedural Animation – GDC Video talk" (13 keyframes) — https://discussions.unity.com/t/an-indie-approach-to-procedural-animation-gdc-video-talk/538228
- Unity Discussions, "Surveyor wheel technique" — https://discussions.unity.com/t/surveyor-wheel-technique/540745
- GameAnim, "An Indie Approach To Procedural Animation", 4 Mar 2018 — https://www.gameanim.com/2018/03/04/indie-approach-procedural-animation/
- ModDB (Wolfire/Overgrowth), "Angular and linear keyframe blending" (undated) — https://www.moddb.com/news/angular-and-linear-keyframe-blending
- Game Developer, "Video: Animating Rain World and its many squishy, stretchy creatures", 17 Jul 2017 — https://gamedeveloper.com/art/video-animating-i-rain-world-i-and-its-many-squishy-stretchy-creatures ; talk video https://www.youtube.com/watch?v=sVntwsrjNe4
- Unity Blog, "Exploring procedural design in Rain World: The Watcher", 25 Sep 2025 — https://unity.com/blog/exploring-procedural-design-rain-world
- Famitsu, CEDEC 2017 report on Trico's procedural animation, 1 Sep 2017 — https://www.famitsu.com/news/201709/01140918.html
- genDESIGN staff symposium (The Last Guardian) — https://gendesign.co.jp/qa_01/interview02en.html
- Micah Breitweiser, "Deep Dive: How the animation of Little Kitty, Big City rejects realism to achieve authenticity", Game Developer, 30 May 2024 — https://gamedeveloper.com/art/deep-dive-how-little-kitty-big-city-rejects-realism-to-achieve-authenticity
- Unreal Engine, "28 people and two cats: inside the making of Stray" — https://www.unrealengine.com/en-US/developer-interviews/28-people-and-two-cats-inside-the-making-of-stray
- Game Developer, "Behind the honk: an Untitled Goose Game Q&A", 9 Oct 2019 — https://gamedeveloper.com/design/behind-the-honk-an-i-untitled-goose-game-i-q-a
- Game Developer, "Road to the IGF: House House's Untitled Goose Game", 17 Feb 2020 — https://gamedeveloper.com/disciplines/road-to-the-igf-house-house-s-i-untitled-goose-game-i-
- Blender Studio, "Animations for DOGWALK", 3 Apr 2025 — https://studio.blender.org/blog/animations-for-dogwalk/
- Rune Skovbo Johansen, "Procedural creature progress 2021–2024", 10 Jan 2025 — https://blog.runevision.com/2025/01/procedural-creature-progress-2021-2024.html
- Game Developer, "Video: Animating pups, boars and other quadrupeds in The Flame in the Flood", 24 Jul 2017 — https://gamedeveloper.com/art/video-animating-pups-boars-other-quadrupeds-in-i-the-flame-in-the-flood-i- ; video https://www.youtube.com/watch?v=t8UFJ3obm-Q
- Game Developer, "Video: How to create realistic motion for animal companions" (Tobias Karlsson, GDC 2016), 8 Jun 2018 — https://gamedeveloper.com/programming/video-how-to-create-realistic-motion-for-animal-companions ; video https://www.youtube.com/watch?v=9Su5es3mL7c
- Hemisphere Games, "Physics-Based Animation in Gibbon: Beyond the Trees", 19 Mar 2022 — https://www.hemispheregames.com/2022/03/19/physics-based-animation-in-gibbon-beyond-the-trees/
- Inigo Quilez, "Useful little functions" — https://iquilezles.org/articles/functions
- Freya Holmér, "Lerp smoothing is broken", 30 May 2024 — https://acegikmo.substack.com/p/lerp-smoothing-is-broken
- Godot blog, "Inverse kinematics returns to Godot 4.6", 16 Dec 2025 — https://godotengine.org/article/inverse-kinematics-returns-to-godot-4-6/
- Godot class reference (master branch XML): SpringBoneSimulator3D, TwoBoneIK3D, LookAtModifier3D, SkeletonModifier3D — https://github.com/godotengine/godot/tree/master/doc/classes ; rendered: https://docs.godotengine.org/en/stable/classes/class_springbonesimulator3d.html
- Godot 4.4 class reference, SkeletonModifier3D (inheriting classes) — https://docs.godotengine.org/en/4.4/classes/class_skeletonmodifier3d.html
- PDSA, "How to: Record a resting respiratory rate" — https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub/other-veterinary-advice/how-to-record-a-resting-respiratory-rate
- Leonetti, Cimarelli, Hersh, Ravignani, "Why do dogs wag their tails?", Biology Letters 2024 — https://pmc.ncbi.nlm.nih.gov/articles/PMC10792393
- Martin et al., tail-tracking computer vision paper (ACI 2024; 1.8 Hz wag, ±0.75 tail-length amplitude) — https://par.nsf.gov/servlets/purl/10561059
- Ren, Wei, Yu, Zhang, "Left-right asymmetry and attractor-like dynamics of dog's tail wagging…", iScience 2022 — https://pmc.ncbi.nlm.nih.gov/articles/PMC9356099
- Wikipedia, "Tail wagging by dogs" (secondary, for Reimchen & Leaver 2008; Coren 2011; Siniscalchi 2013) — https://en.wikipedia.org/wiki/Tail_wagging_by_dogs
- Lefèvre et al., "Differential influence of attention on gaze and head movements", J. Neurophysiology 2008/09 — https://pmc.ncbi.nlm.nih.gov/articles/PMC2637015
- Ding et al., "Gait Transitions in Load-Pulling Quadrupeds: Insights from Sled Dogs and a Minimal SLIP Model", arXiv 2025 — https://arxiv.org/pdf/2507.14727
- "A Novel Multi-Gait Strategy for Stable and Efficient Quadruped Robot Locomotion", arXiv 2024 (gait phase/duty tables) — https://arxiv.org/pdf/2410.09336
- Alexander & Jayes, "A dynamic similarity hypothesis for the gaits of quadrupedal mammals", 1983 (abstract only) — https://scilit.com/publications/dc3ca3a8889beee2adc0bfd2c6593882

**Unverified today and flagged in the text:** exact Froude transition values and the `2.3·Fr^0.3` stride fit; lateral-sequence walk offsets; dog blink timing; panting rate; the content of Rosen's talk beyond the stride wheel and keyframe count; the pole-matching branch of the second-order code; all f/ζ/r presets and amplitude ranges (craft starting points, tune by eye); the performance estimate.
