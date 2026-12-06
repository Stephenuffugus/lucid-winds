extends RefCounted
## look_at_driver.gd: eyes first, then head, then neck, like a real animal.
##
## The eyes jump to a new target at once (a saccade), the head follows with a
## spring and then HOLDS until the target drifts past hold_deg, so the head is
## never glued to the target. Small random eye saccades keep a held gaze alive.
## notice() gives a quick snap with overshoot (the "huh?" when someone speaks).
## tilt is a curious head roll. All angles are measured in the frame of a
## reference bone (the chest), so the look works while the body bobs and leans.
##
## API
##   var look := LookAtDriver.new(pose, "chest", "neck", "head", ["eye_L", "eye_R"])
##   look.set_target(world_pos)  / look.clear_target()
##   look.weight = 1.0            # 0 = straight ahead
##   look.tilt = 0.3              # radians of head roll (curious tilt)
##   look.pitch_offset = -0.2     # extra nod (sniffing down)
##   look.notice()                # snap toward the target, overshoot, settle
##   look.update(delta)           # after the body layers, before ears and tail
##   look.big_shift               # true on the frame the head starts a big turn (blink then)
## Limits: yaw_limit_deg, pitch_up_deg, pitch_down_deg, eye_yaw_deg, eye_pitch_deg,
## neck_share (0..1 of the head turn taken by the neck), hold_deg.

const Spring := preload("res://kit/spring.gd")
const RigPose := preload("res://kit/rig_pose.gd")

var pose: RigPose
var ref_bone := -1
var neck := -1
var head := -1
var eyes := PackedInt32Array()

var yaw_limit_deg := 85.0
var pitch_up_deg := 40.0
var pitch_down_deg := 35.0
var eye_yaw_deg := 22.0
var eye_pitch_deg := 14.0
var neck_share := 0.45
var hold_deg := 9.0
var max_hold := 2.5
var weight := 1.0
var tilt := 0.0
var pitch_offset := 0.0
var saccades := true
var enabled := true
var big_shift := false

var head_f := 2.4
var head_zeta := 0.8

var _target := Vector3.ZERO
var _has_target := false
var _goal := Vector2.ZERO
var _hold := 0.0
var _yaw: Spring.Float
var _pitch: Spring.Float
var _roll: Spring.Float
var _w: Spring.Float
var _eye_yaw: Spring.Float
var _eye_pitch: Spring.Float
var _notice := 0.0
var _sacc := Vector2.ZERO
var _sacc_clock := 0.6
var _rng := RandomNumberGenerator.new()


func _init(p: RigPose, ref_name: String, neck_name: String, head_name: String, eye_names: Array = [], seed_value := 7) -> void:
	pose = p
	ref_bone = p.find(ref_name)
	neck = p.find(neck_name)
	head = p.find(head_name)
	for n in eye_names:
		var b := p.find(String(n))
		if b >= 0:
			eyes.append(b)
	_rng.seed = seed_value
	_yaw = Spring.Float.new(head_f, head_zeta, 0.0)
	_pitch = Spring.Float.new(head_f, head_zeta, 0.0)
	_roll = Spring.Float.new(2.0, 0.55, 0.0)
	_w = Spring.Float.new(2.0, 1.0, 0.0, 1.0)
	_eye_yaw = Spring.Float.new(14.0, 0.9, 0.0)
	_eye_pitch = Spring.Float.new(14.0, 0.9, 0.0)


func set_target(world_pos: Vector3) -> void:
	_target = world_pos
	_has_target = true


func clear_target() -> void:
	_has_target = false


func has_target() -> bool:
	return _has_target


## A quick snap toward the target with overshoot, then the normal follow.
func notice(seconds := 0.45) -> void:
	_notice = seconds
	_hold = 0.0
	_yaw.set_params(4.5, 0.42, 1.8)
	_pitch.set_params(4.5, 0.42, 1.8)


## Rotation q expressed in frame b (skeleton space) about the bone's own origin.
static func in_frame(b: Basis, yaw: float, pitch: float, roll: float) -> Quaternion:
	var local := Quaternion(Vector3.UP, yaw) * Quaternion(Vector3.RIGHT, pitch) * Quaternion(Vector3.BACK, roll)
	var bq := b.orthonormalized().get_rotation_quaternion()
	return bq * local * bq.inverse()


func update(dt: float) -> void:
	big_shift = false
	if not enabled or head < 0:
		return
	if _notice > 0.0:
		_notice -= dt
		if _notice <= 0.0:
			_yaw.set_params(head_f, head_zeta, 0.0)
			_pitch.set_params(head_f, head_zeta, 0.0)
	var ref_b := pose.global_pose(ref_bone).basis if ref_bone >= 0 else Basis.IDENTITY
	var want := Vector2.ZERO
	if _has_target:
		var o := pose.world_origin(head)
		var d_s := pose.dir_to_skel(_target - o)
		var d := ref_b.orthonormalized().inverse() * d_s
		var yaw := atan2(-d.x, -d.z)
		var pitch := atan2(d.y, Vector2(d.x, d.z).length())
		want = Vector2(clampf(yaw, -deg_to_rad(yaw_limit_deg), deg_to_rad(yaw_limit_deg)),
			clampf(pitch, -deg_to_rad(pitch_down_deg), deg_to_rad(pitch_up_deg)))
	var w := _w.update(dt, weight if _has_target else 0.0)
	# Head holds its goal until the gaze error passes hold_deg (or it held too long).
	_hold += dt
	var err := (want - _goal).length()
	if err > deg_to_rad(hold_deg) or (_hold > max_hold and err > deg_to_rad(2.0)) or not _has_target:
		if err > deg_to_rad(25.0):
			big_shift = true
		_goal = want
		_hold = 0.0
	var hy := _yaw.update(dt, _goal.x * w)
	var hp := _pitch.update(dt, _goal.y * w + pitch_offset)
	var hr := _roll.update(dt, tilt)
	# Eyes: the rest of the error, clamped, plus small saccades.
	if saccades:
		_sacc_clock -= dt
		if _sacc_clock <= 0.0:
			_sacc_clock = _rng.randf_range(0.35, 1.4)
			_sacc = Vector2(_rng.randf_range(-1.0, 1.0) * 0.07, _rng.randf_range(-1.0, 1.0) * 0.04)
	var ey := clampf((want.x * w - hy) + _sacc.x, -deg_to_rad(eye_yaw_deg), deg_to_rad(eye_yaw_deg))
	var ep := clampf((want.y * w - (hp - pitch_offset)) + _sacc.y, -deg_to_rad(eye_pitch_deg), deg_to_rad(eye_pitch_deg))
	ey = _eye_yaw.update(dt, ey)
	ep = _eye_pitch.update(dt, ep)
	if neck >= 0:
		pose.rotate_global(neck, in_frame(ref_b, hy * neck_share, hp * neck_share, 0.0))
	pose.rotate_global(head, in_frame(ref_b, hy * (1.0 - neck_share), hp * (1.0 - neck_share), hr))
	if not eyes.is_empty():
		var hb := pose.global_pose(head).basis
		var q := in_frame(hb, ey, ep, 0.0)
		for e in eyes:
			pose.rotate_global(e, q)
