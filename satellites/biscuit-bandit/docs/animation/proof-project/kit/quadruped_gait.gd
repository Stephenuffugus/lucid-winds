extends RefCounted
## quadruped_gait.gd: procedural walk, trot and run for a four-legged body.
##
## You move the character's root node however you like (a path, physics, a
## controller); the gait reads the root's motion and makes the legs and body
## follow it:
##  - Gait from speed: walk (lateral sequence), trot (diagonal pairs), run
##    (rotary gallop), blended smoothly. Each leg's phase offset and the duty
##    factor (time on the ground) come from the gait table.
##  - Stride from speed: cadence rises with speed, and is pushed up when the
##    stride would outreach the legs (small dogs scamper).
##  - Feet are PLANTED in world space while on the ground (no foot sliding),
##    swing on an arc to a landing point predicted from the velocity, and snap
##    to the ground (a plane at ground_y, or a physics ray if use_raycast).
##  - Each leg is solved with analytic two-bone IK (rig_pose.gd), knee toward
##    its pole; paws stay flat and curl while lifted.
##  - Body: bob, pitch and roll come from which legs are in the air; the body
##    is a mass on a spring behind the root (it lags when starting, overshoots
##    on a hard stop); it leans into turns from lateral acceleration and pitches
##    with forward acceleration.
##  - anticipate(): a crouch and lean back before a start. Hard braking starts a
##    SKID: feet slide, the body leans back, signal skid() fires for dust.
##  - sit: a sit pose (hips drop, chest up, hind legs fold).
##  - Idle: feet that are left out of place step back under the body, one at a time.
##
## API
##   var gait := QuadrupedGait.new(pose, root_node, legs, "hips", "spine", "chest")
##     legs: Array of {"upper","lower","paw": bone names, "front": bool,
##                     "contact": Vector3 (rest ground point under the paw, skeleton space)}
##     in the order FL, FR, HL, HR.
##   gait.anticipate(0.3); gait.sit = 1.0 / 0.0
##   gait.update(delta)        # after begin_frame, before the head and tail layers
##   signals: foot_planted(leg, world_pos, speed), skid(world_pos, strength)
##   read: gait.speed, gait.skidding, gait.gait_weights (walk, trot, run)

signal foot_planted(leg: int, at: Vector3, speed: float)
signal skid(at: Vector3, strength: float)

const Spring := preload("res://kit/spring.gd")
const RigPose := preload("res://kit/rig_pose.gd")

## Leg order FL, FR, HL, HR. offsets: a leg is on the ground while
## fposmod(phase + offset, 1) < duty, so it TOUCHES DOWN at phase = 1 - offset.
## Footfall order (designed beats; touchdown phase = 1 - offset):
##   walk: lateral sequence  LH 0.0, LF 0.25, RH 0.5, RF 0.75
##   trot: diagonal pairs    LF+RH 0.0, RF+LH 0.5
##   run:  rotary gallop     RH 0.0, LH 0.08, LF 0.46, RF 0.56 (the sequence
##         goes round the body: R, L hind, then L, R fore). With duty 0.28 the
##         extended flight is 0.36-0.46 and the gathered flight 0.84-1.0.
## Verified with the --trace footfall log (X_footfalls.csv) at 30 fps: at
## 3.4 m/s every stride lands HR, HL, FL, FR, each within one frame of its
## beat; trot lands in diagonal pairs. Swings are phase-locked (see update),
## because a free-running swing timer drifted and scrambled this order.
## (The first pass had LF/RF swapped, which is a horse's transverse gallop.)
const GAITS := {
	"walk": {"offsets": [0.75, 0.25, 0.0, 0.5], "duty": 0.62, "lift": 0.035, "bob": 0.006},
	"trot": {"offsets": [0.0, 0.5, 0.5, 0.0], "duty": 0.5, "lift": 0.05, "bob": 0.012},
	"run": {"offsets": [0.54, 0.44, 0.92, 0.0], "duty": 0.28, "lift": 0.06, "bob": 0.024},
}

class Leg:
	extends RefCounted
	var upper := -1
	var lower := -1
	var paw := -1
	var front := true
	var contact := Vector3.ZERO
	var paw_from_contact := Vector3.ZERO
	var foot := Vector3.ZERO
	var swing := false
	var locked := false     # swing timed by the gait phase (lands exactly on its beat)
	var swing_t := 0.0
	var swing_dur := 0.2
	var lift_from := Vector3.ZERO
	var lift_h := 0.04
	var stance_time := 1.0
	var prev_phase := 0.0
	var skid_clock := 0.0

var pose: RigPose
var root: Node3D
var hips := -1
var spine := -1
var chest := -1
var legs: Array[Leg] = []

var ground_y := 0.0
var use_raycast := false
var ray_mask := 1
var enabled := true

# Feel.
var walk_speed := 0.7
var trot_speed := 1.0
var run_speed := 2.4
var max_stride := 0.2         # walk and trot
var max_stride_run := 0.26    # the gallop reaches further (more flight, fewer strides a second)
var crouch_at_run := 0.02
var turn_lean := 0.6
var accel_pitch := 0.022
var skid_decel := 6.0
var skid_slide := 0.9
var idle_step_error := 0.035
var body_lag_max := 0.08
var sit := 0.0

# Read-only state.
var speed := 0.0
var velocity := Vector3.ZERO
var skidding := false
var phase := 0.0
var gait_weights := Vector3(1, 0, 0)
var duty := 0.6

var _body := Spring.Vec3.new(2.8, 0.4, 1.0)
var _accel := Spring.Float.new(3.0, 0.9, 0.0)
var _turn := Spring.Float.new(2.5, 0.7, 0.0)
var _load := Spring.Float.new(4.5, 0.38, 0.0)
var _sit := Spring.Float.new(2.2, 0.62, 0.0)
var _bob := Spring.Float.new(8.0, 0.7, 0.0)
var _pitch_bob := Spring.Float.new(8.0, 0.7, 0.0)
var _antic := 0.0
var _prev_pos := Vector3.ZERO
var _prev_yaw := 0.0
var _prev_vf := 0.0
var _fresh := true
var _offsets := [0.0, 0.0, 0.0, 0.0]
var _lift := 0.04
var _bob_amp := 0.01
var _space_node: Node3D


func _init(p: RigPose, root_node: Node3D, leg_defs: Array, hips_name: String, spine_name: String, chest_name: String) -> void:
	pose = p
	root = root_node
	_space_node = root_node
	hips = p.find(hips_name)
	spine = p.find(spine_name)
	chest = p.find(chest_name)
	for row in leg_defs:
		var d: Dictionary = row
		var leg := Leg.new()
		leg.upper = p.find(String(d["upper"]))
		leg.lower = p.find(String(d["lower"]))
		leg.paw = p.find(String(d["paw"]))
		leg.front = bool(d.get("front", true))
		leg.contact = d["contact"]
		legs.append(leg)


func anticipate(seconds := 0.3) -> void:
	_antic = seconds


## Snap feet under the body (after a teleport).
func reset() -> void:
	_fresh = true


func _ground(p: Vector3) -> Vector3:
	if use_raycast and _space_node != null and _space_node.is_inside_tree():
		var space := _space_node.get_world_3d().direct_space_state
		var q := PhysicsRayQueryParameters3D.create(p + Vector3.UP * 0.4, p + Vector3.DOWN * 0.6, ray_mask)
		var hit := space.intersect_ray(q)
		if not hit.is_empty():
			return hit["position"]
	return Vector3(p.x, ground_y, p.z)


func _home(leg: Leg) -> Vector3:
	# Where this paw stands at rest, under the moving root (not the swaying body).
	return root.global_transform * leg.contact


static func _circ_mix(vals: Array, w: Vector3) -> float:
	# Weighted circular mean of three phases.
	var v := Vector2.ZERO
	for i in 3:
		var a := float(vals[i]) * TAU
		v += Vector2(cos(a), sin(a)) * w[i]
	return fposmod(atan2(v.y, v.x) / TAU, 1.0)


func _start_swing(leg: Leg, seconds: float) -> void:
	leg.swing = true
	leg.locked = false
	leg.swing_t = 0.0
	leg.swing_dur = maxf(seconds, 0.08)
	leg.lift_from = leg.foot
	leg.lift_h = _lift


func update(dt: float) -> void:
	if not enabled or dt <= 0.0:
		return
	var rx := root.global_transform
	var pos := rx.origin
	var fwd := -rx.basis.z
	fwd.y = 0.0
	fwd = fwd.normalized()
	var side := Vector3(-fwd.z, 0.0, fwd.x)
	var yaw := atan2(-fwd.x, -fwd.z)
	if _fresh:
		_fresh = false
		_prev_pos = pos
		_prev_yaw = yaw
		_body.reset(pos)
		for leg in legs:
			leg.paw_from_contact = pose.rest_global_origin(leg.paw) - leg.contact
			leg.foot = _ground(_home(leg))
			leg.swing = false
	# Root motion.
	var v := (pos - _prev_pos) / dt
	v.y = 0.0
	_prev_pos = pos
	velocity = v
	var yaw_rate := wrapf(yaw - _prev_yaw, -PI, PI) / dt
	_prev_yaw = yaw
	var vf := v.dot(fwd)
	speed = v.length()
	var a_fwd := (vf - _prev_vf) / dt
	_prev_vf = vf
	var af := _accel.update(dt, a_fwd)
	var turn := _turn.update(dt, clampf(atan(speed * yaw_rate / 9.8) * turn_lean, -0.4, 0.4))

	# Skid: hard braking at speed.
	if not skidding and a_fwd < -skid_decel and speed > 0.9:
		skidding = true
		for i in legs.size():
			var leg := legs[i]
			if leg.swing:
				leg.swing = false
				var ahead := fwd * (0.05 if leg.front else 0.0)
				leg.foot = _ground(_home(leg) + ahead)
			leg.skid_clock = 0.0
	if skidding and speed < 0.12:
		skidding = false

	# Gait blend from speed.
	var w_walk := 1.0 - smoothstep(walk_speed, trot_speed, speed)
	var w_run := smoothstep(trot_speed * 1.6, run_speed, speed)
	var w_trot := maxf(0.0, 1.0 - w_walk - w_run)
	gait_weights = Vector3(w_walk, w_trot, w_run)
	var gw := GAITS["walk"] as Dictionary
	var gt := GAITS["trot"] as Dictionary
	var gr := GAITS["run"] as Dictionary
	duty = float(gw["duty"]) * w_walk + float(gt["duty"]) * w_trot + float(gr["duty"]) * w_run
	_lift = float(gw["lift"]) * w_walk + float(gt["lift"]) * w_trot + float(gr["lift"]) * w_run
	_bob_amp = float(gw["bob"]) * w_walk + float(gt["bob"]) * w_trot + float(gr["bob"]) * w_run
	for i in 4:
		_offsets[i] = _circ_mix([(gw["offsets"] as Array)[i], (gt["offsets"] as Array)[i], (gr["offsets"] as Array)[i]], gait_weights)

	# Cadence: rises with speed; stride never longer than max_stride.
	var cadence := 1.4 + 0.9 * minf(speed, 4.0) - 0.07 * minf(speed, 4.0) * minf(speed, 4.0)
	var stride_cap := lerpf(max_stride, max_stride_run, w_run)
	cadence = maxf(cadence, speed * duty / stride_cap)
	var moving := speed > 0.1 and not skidding
	if moving:
		phase = fposmod(phase + cadence * dt, 1.0)
	var stance_dur := duty / cadence
	var swing_dur := (1.0 - duty) / cadence

	# Swing triggers.
	var swinging := 0
	for leg in legs:
		if leg.swing:
			swinging += 1
	for i in legs.size():
		var leg := legs[i]
		var lp := fposmod(phase + float(_offsets[i]), 1.0)
		if moving and not leg.swing and sit < 0.5:
			# Phase-locked: a leg is in the air exactly while its phase is past
			# the duty factor, so footfalls land on the gait table's beats (a
			# free-running timer drifted a frame per stride and scrambled the
			# gallop order at 30 fps).
			var in_air := lp >= duty and leg.stance_time > 0.0
			# A foot that fell far behind steps anyway (sharp turns, gait changes).
			var behind := leg.stance_time > 0.05 and leg.foot.distance_to(_ground(_home(leg))) > stride_cap * 1.3
			if in_air:
				_start_swing(leg, swing_dur)
				leg.locked = true
				swinging += 1
			elif behind:
				_start_swing(leg, swing_dur)
				swinging += 1
		leg.prev_phase = lp
	# Idle: one foot at a time steps back under the body.
	if not moving and not skidding and swinging == 0:
		var worst := -1
		var worst_err := idle_step_error
		for i in legs.size():
			var leg := legs[i]
			if not leg.front and sit > 0.3:
				continue
			var e := Vector2(leg.foot.x - _home(leg).x, leg.foot.z - _home(leg).z).length()
			if e > worst_err and leg.stance_time > 0.12:
				worst_err = e
				worst = i
		if worst >= 0:
			_start_swing(legs[worst], 0.17)
			legs[worst].lift_h = 0.03

	# Move the feet.
	for i in legs.size():
		var leg := legs[i]
		if leg.swing:
			if leg.locked and moving:
				var lp := leg.prev_phase
				leg.swing_t = (lp - duty) / maxf(1.0 - duty, 0.01) if lp >= duty else 1.0
				leg.swing_t = maxf(leg.swing_t, 0.0)
			else:
				leg.locked = false
				leg.swing_t += dt / leg.swing_dur
			var remaining := maxf(0.0, 1.0 - leg.swing_t) * (swing_dur if leg.locked else leg.swing_dur)
			var land := _home(leg) + v * (remaining + stance_dur * 0.5 if moving else 0.0)
			land = _ground(land)
			var s := clampf(leg.swing_t, 0.0, 1.0)
			var e := s * s * (3.0 - 2.0 * s)
			leg.foot = leg.lift_from.lerp(land, e)
			leg.foot.y = land.y * e + leg.lift_from.y * (1.0 - e) + leg.lift_h * sin(PI * s)
			if leg.swing_t >= 1.0:
				leg.swing = false
				leg.locked = false
				leg.foot = land
				leg.stance_time = 0.0
				foot_planted.emit(i, land, speed)
		else:
			leg.stance_time += dt
			if skidding:
				leg.foot += v * dt * skid_slide
				leg.skid_clock -= dt
				if leg.skid_clock <= 0.0 and speed > 0.5:
					leg.skid_clock = 0.05
					skid.emit(leg.foot, clampf(speed / 3.0, 0.2, 1.0) * (1.0 if leg.front else 0.6))

	# Body: a mass on a spring behind the root.
	var body_w := _body.update(dt, pos)
	var lag := body_w - pos
	lag.y = 0.0
	if lag.length() > body_lag_max:
		lag = lag.normalized() * body_lag_max
	var lag_s := pose.dir_to_skel(lag)

	# Bob and pitch from which legs are in the air.
	var lift_f := 0.0
	var lift_h := 0.0
	var lift_l := 0.0
	var lift_r := 0.0
	for i in legs.size():
		var leg := legs[i]
		var l := sin(PI * clampf(leg.swing_t, 0.0, 1.0)) if leg.swing else 0.0
		if leg.front:
			lift_f += l * 0.5
		else:
			lift_h += l * 0.5
		if i % 2 == 0:
			lift_l += l * 0.5
		else:
			lift_r += l * 0.5
	var run_w := gait_weights.z
	var bob := _bob.update(dt, (lift_f + lift_h) * 0.5 * _bob_amp * minf(speed * 1.5, 1.0) - _bob_amp * 0.3)
	var pitch_b := _pitch_bob.update(dt, (lift_h - lift_f) * _bob_amp * 3.5 * (0.3 + run_w))

	# Anticipation and sit springs.
	var load_target := 0.0
	if _antic > 0.0:
		_antic -= dt
		load_target = 1.0
	var load := _load.update(dt, load_target)
	var sit_v := _sit.update(dt, sit)

	# Assemble the body pose.
	var crouch := -crouch_at_run * smoothstep(0.5, run_speed, speed)
	var drop := crouch + bob - 0.028 * load - 0.13 * sit_v
	var back := 0.022 * load + 0.035 * sit_v
	pose.translate_global(hips, lag_s + Vector3(0.0, drop, back))
	var pitch := clampf(-af * accel_pitch, -0.22, 0.3) + pitch_b + 0.12 * load + 0.62 * sit_v
	var roll := turn + (lift_r - lift_l) * 0.03 * gait_weights.x
	# Pitch about the middle of the body (the sit pitches about the hips).
	var hip_o := pose.global_pose(hips).origin
	var mid := pose.global_pose(spine).origin.lerp(hip_o, sit_v)
	var q := Quaternion(Vector3.BACK, roll) * Quaternion(Vector3.RIGHT, pitch)
	pose.rotate_global(hips, q)
	var moved := hip_o + (Basis(q) * (mid - hip_o))
	pose.translate_global(hips, mid - moved)
	# Spine flex in the run (gallop gather and stretch), counter-pitch in the sit.
	# Rounded (negative) in the gathered flight at phase ~0.94, extended
	# (positive) in the extended flight at ~0.43.
	var flex := -run_w * 0.2 * cos(TAU * (phase - 0.94)) * minf(speed / run_speed, 1.0)
	if spine >= 0:
		pose.rotate_local(spine, Quaternion(Vector3.RIGHT, flex * 0.5 - 0.05 * load))
	if chest >= 0:
		pose.rotate_local(chest, Quaternion(Vector3.RIGHT, flex * 0.5 - 0.25 * sit_v))

	# Legs: IK to the feet, paws flat, toes curl while lifted.
	for i in legs.size():
		var leg := legs[i]
		var foot_s := pose.to_skel(leg.foot)
		var target := foot_s + leg.paw_from_contact
		var pole := Vector3(0, 0.0, 1.0) if leg.front else Vector3(0, 0.15, -1.0)
		var paw_rot := Quaternion.IDENTITY
		if not leg.front and sit_v > 0.01:
			# Sitting: the hock lies down behind the paw.
			var hock_flat := foot_s + Vector3(0, 0.03, leg.paw_from_contact.length() * 0.9)
			target = target.lerp(hock_flat, clampf(sit_v, 0.0, 1.0))
			paw_rot = Quaternion(Vector3.RIGHT, deg_to_rad(80.0) * clampf(sit_v, 0.0, 1.0))
			pole = pole.lerp(Vector3(0, 1.0, -0.6), clampf(sit_v, 0.0, 1.0))
		pose.two_bone_ik(leg.upper, leg.lower, leg.paw, target, pole)
		var curl := 0.0
		if leg.swing:
			# Wrist and hock flex: the paw folds back while it is in the air.
			curl = -sin(PI * clampf(leg.swing_t, 0.0, 1.0)) * (0.9 if leg.front else 0.5)
		pose.set_global_basis(leg.paw, Basis(paw_rot * Quaternion(Vector3.RIGHT, curl)))
