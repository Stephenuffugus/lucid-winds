extends Node3D
## neighbour.gd: Mrs Pennywhistle, the old lady next door. Code-built on a
## Skeleton3D, one skinned ArrayMesh (2 surfaces), driven by the same kit:
## breathing, weight shift with a counter-turned spine, blinks, a head that
## tracks the dog (look_at_driver), talking (mouth), and one gesture: the
## finger wag "Tut tut", with anticipation (a little wind-up back), overshoot on
## the raise (underdamped springs) and a settle.
## Faces -Z, feet on y = 0. alive = false freezes her in the rest pose.

const SkinnedBuilder := preload("res://kit/skinned_builder.gd")
const RigPose := preload("res://kit/rig_pose.gd")
const LookAtDriver := preload("res://kit/look_at_driver.gd")
const Breath := preload("res://kit/breath.gd")
const Spring := preload("res://kit/spring.gd")

const SKIN := Color(0.96, 0.78, 0.68)
const CHEEK := Color(0.95, 0.6, 0.58)
const CARDIGAN := Color(0.52, 0.27, 0.42)
const SKIRT := Color(0.42, 0.36, 0.3)
const APRON := Color(0.86, 0.9, 0.93)
const BLOUSE := Color(0.97, 0.95, 0.9)
const HAIR := Color(0.9, 0.9, 0.93)
const SHOE := Color(0.22, 0.13, 0.1)
const STOCKING := Color(0.78, 0.66, 0.6)
const DARK := Color(0.08, 0.06, 0.06)
const GLASSES := Color(0.75, 0.62, 0.35)
const BROW := Color(0.42, 0.4, 0.42)

const SLOTS := [
	{"rough": 0.8, "spec": 0.3, "rim": 0.2, "wrap": true},
	{"rough": 0.2, "spec": 0.8},
]

var alive := true
var tris := 0
var draws := 0
var visual: Node3D
var skeleton: Skeleton3D
var pose: RigPose
var look: LookAtDriver
var idle: Breath

var talking := 0.0      # 0..1 mouth moving
var stern := 0.0        # 0..1 the scolding face (set by tut_tut(), or by hand)
var soften := 0.0       # 0..1 she gives up: a small smile, brows up, head on one side
var head_scale := 1.2   # a caricature-big head reads better on a phone
var _b := {}
var _t := 0.0
var _gesture_t := -1.0
var _raise := Spring.Float.new(2.6, 0.38, 0.0)
var _bend := Spring.Float.new(2.8, 0.4, 0.0)
var _wag := Spring.Float.new(9.0, 0.35, 0.0)
var _lean := Spring.Float.new(2.0, 0.6, 0.0)
var _shake := Spring.Float.new(6.0, 0.5, 0.0)
var _stern := Spring.Float.new(3.0, 0.55, 0.0)
var _soften := Spring.Float.new(2.0, 0.6, 0.0)


static func bones() -> Array:
	var b: Array = [
		{"name": "root", "parent": "", "pos": Vector3.ZERO},
		{"name": "hips", "parent": "root", "pos": Vector3(0, 0.88, 0)},
		{"name": "spine", "parent": "hips", "pos": Vector3(0, 1.0, 0)},
		{"name": "chest", "parent": "spine", "pos": Vector3(0, 1.16, 0.0)},
		{"name": "ribs", "parent": "chest", "pos": Vector3(0, 1.13, -0.05)},
		{"name": "neck", "parent": "chest", "pos": Vector3(0, 1.32, -0.02)},
		{"name": "head", "parent": "neck", "pos": Vector3(0, 1.39, -0.04)},
		{"name": "mouth", "parent": "head", "pos": Vector3(0, 1.425, -0.134)},
		{"name": "glasses", "parent": "head", "pos": Vector3(0, 1.495, -0.158)},
	]
	for s in [-1.0, 1.0]:
		var sd := "L" if s < 0.0 else "R"
		b.append({"name": "eye_" + sd, "parent": "head", "pos": Vector3(0.036 * s, 1.495, -0.137)})
		b.append({"name": "lid_" + sd, "parent": "head", "pos": Vector3(0.036 * s, 1.495, -0.137)})
		b.append({"name": "brow_" + sd, "parent": "head", "pos": Vector3(0.04 * s, 1.535, -0.15)})
		b.append({"name": "upper_arm_" + sd, "parent": "chest", "pos": Vector3(0.17 * s, 1.29, 0.0)})
		b.append({"name": "forearm_" + sd, "parent": "upper_arm_" + sd, "pos": Vector3(0.2 * s, 1.05, 0.01)})
		b.append({"name": "hand_" + sd, "parent": "forearm_" + sd, "pos": Vector3(0.21 * s, 0.83, -0.01)})
		b.append({"name": "finger_" + sd, "parent": "hand_" + sd, "pos": Vector3(0.21 * s, 0.77, -0.025)})
		b.append({"name": "thigh_" + sd, "parent": "hips", "pos": Vector3(0.08 * s, 0.85, 0)})
		b.append({"name": "shin_" + sd, "parent": "thigh_" + sd, "pos": Vector3(0.085 * s, 0.47, 0)})
		b.append({"name": "foot_" + sd, "parent": "shin_" + sd, "pos": Vector3(0.085 * s, 0.08, 0)})
	return b


static func parts() -> Array:
	var p: Array = [
		# Skirt (a flared tube) and apron.
		{"shape": "tube", "points": [Vector3(0, 0.98, 0), Vector3(0, 0.8, 0), Vector3(0, 0.55, 0), Vector3(0, 0.33, 0)],
			"radii": [Vector2(0.15, 0.12), Vector2(0.19, 0.155), Vector2(0.23, 0.19), Vector2(0.255, 0.215)],
			"ring_bones": ["spine", "hips", "hips", "hips"], "sides": 14, "side": Vector3.RIGHT, "col": SKIRT},
		{"shape": "tube", "points": [Vector3(0, 0.96, -0.135), Vector3(0, 0.75, -0.172), Vector3(0, 0.5, -0.207), Vector3(0, 0.44, -0.214)],
			"radii": [Vector2(0.115, 0.012), Vector2(0.13, 0.012), Vector2(0.14, 0.012), Vector2(0.13, 0.01)],
			"ring_bones": ["hips", "hips", "hips", "hips"], "sides": 8, "side": Vector3.RIGHT, "col": APRON},
		# Cardigan body, bust, collar.
		{"shape": "sphere", "size": Vector3(0.34, 0.46, 0.25), "pos": Vector3(0, 1.1, 0.0), "skin": ["hips", "spine", "chest"], "col": CARDIGAN, "seg": Vector2i(14, 8)},
		{"shape": "sphere", "size": Vector3(0.29, 0.18, 0.17), "pos": Vector3(0, 1.15, -0.06), "bone": "ribs", "col": CARDIGAN, "seg": Vector2i(10, 5)},
		{"shape": "sphere", "size": Vector3(0.16, 0.07, 0.12), "pos": Vector3(0, 1.3, -0.04), "bone": "chest", "col": BLOUSE, "seg": Vector2i(10, 4)},
		{"shape": "tube", "points": [Vector3(0, 1.28, -0.02), Vector3(0, 1.35, -0.035), Vector3(0, 1.42, -0.05)],
			"radii": [0.05, 0.045, 0.045], "ring_bones": ["chest", "neck", "head"], "sides": 8, "col": SKIN},
		# Head: face, nose, cheeks, ears, hair, bun.
		{"shape": "sphere", "size": Vector3(0.2, 0.23, 0.2), "pos": Vector3(0, 1.49, -0.045), "bone": "head", "col": SKIN, "seg": Vector2i(14, 8)},
		{"shape": "sphere", "size": Vector3(0.045, 0.05, 0.05), "pos": Vector3(0, 1.465, -0.158), "bone": "head", "col": Color(0.95, 0.7, 0.62), "seg": Vector2i(8, 4)},
		{"shape": "sphere", "size": Vector3(0.05, 0.035, 0.03), "pos": Vector3(-0.06, 1.44, -0.12), "bone": "head", "col": CHEEK, "seg": Vector2i(6, 3)},
		{"shape": "sphere", "size": Vector3(0.05, 0.035, 0.03), "pos": Vector3(0.06, 1.44, -0.12), "bone": "head", "col": CHEEK, "seg": Vector2i(6, 3)},
		{"shape": "sphere", "size": Vector3(0.03, 0.05, 0.035), "pos": Vector3(-0.1, 1.48, -0.035), "bone": "head", "col": SKIN, "seg": Vector2i(6, 3)},
		{"shape": "sphere", "size": Vector3(0.03, 0.05, 0.035), "pos": Vector3(0.1, 1.48, -0.035), "bone": "head", "col": SKIN, "seg": Vector2i(6, 3)},
		{"shape": "sphere", "size": Vector3(0.222, 0.16, 0.21), "pos": Vector3(0, 1.582, -0.005), "rot": Vector3(18, 0, 0), "bone": "head", "col": HAIR, "seg": Vector2i(14, 6)},
		{"shape": "sphere", "size": Vector3(0.11, 0.1, 0.1), "pos": Vector3(0, 1.635, 0.06), "bone": "head", "col": HAIR, "seg": Vector2i(10, 5)},
		{"shape": "sphere", "size": Vector3(0.05, 0.016, 0.02), "pos": Vector3(0, 1.425, -0.134), "bone": "mouth", "col": Color(0.45, 0.15, 0.15), "seg": Vector2i(8, 3)},
		# Brows: thick enough to read at phone size; they carry the "tut tut".
		{"shape": "sphere", "size": Vector3(0.05, 0.014, 0.016), "pos": Vector3(-0.04, 1.535, -0.15), "rot": Vector3(0, 0, -8), "bone": "brow_L", "col": BROW, "seg": Vector2i(8, 3)},
		{"shape": "sphere", "size": Vector3(0.05, 0.014, 0.016), "pos": Vector3(0.04, 1.535, -0.15), "rot": Vector3(0, 0, 8), "bone": "brow_R", "col": BROW, "seg": Vector2i(8, 3)},
		# Glasses: two gold rims and a bridge, on their own bone (they slide).
		{"shape": "torus", "pos": Vector3(-0.038, 1.495, -0.158), "rot": Vector3(90, 0, 0), "inner": 0.022, "outer": 0.03, "seg": Vector2i(12, 4), "bone": "glasses", "col": GLASSES, "mat": 1},
		{"shape": "torus", "pos": Vector3(0.038, 1.495, -0.158), "rot": Vector3(90, 0, 0), "inner": 0.022, "outer": 0.03, "seg": Vector2i(12, 4), "bone": "glasses", "col": GLASSES, "mat": 1},
		{"shape": "box", "size": Vector3(0.02, 0.006, 0.006), "pos": Vector3(0, 1.5, -0.16), "bone": "glasses", "col": GLASSES, "mat": 1},
	]
	for s in [-1.0, 1.0]:
		var sd := "L" if s < 0.0 else "R"
		p.append({"shape": "sphere", "size": Vector3(0.022, 0.026, 0.016), "pos": Vector3(0.036 * s, 1.495, -0.137), "bone": "eye_" + sd, "col": DARK, "mat": 1, "seg": Vector2i(8, 4)})
		p.append({"shape": "sphere", "size": Vector3(0.03, 0.032, 0.024), "pos": Vector3(0.036 * s, 1.495, -0.138), "bone": "lid_" + sd, "col": SKIN, "seg": Vector2i(8, 4)})
		var u := "upper_arm_" + sd
		var f := "forearm_" + sd
		var h := "hand_" + sd
		p.append({"shape": "tube", "points": [Vector3(0.13 * s, 1.3, 0.0), Vector3(0.17 * s, 1.29, 0.0), Vector3(0.19 * s, 1.17, 0.005), Vector3(0.2 * s, 1.05, 0.01), Vector3(0.205 * s, 0.94, 0.0), Vector3(0.21 * s, 0.86, -0.008)],
			"radii": [0.06, 0.058, 0.05, 0.045, 0.042, 0.038], "ring_bones": [u, u, u, {u: 0.5, f: 0.5}, f, f], "sides": 8, "col": CARDIGAN, "round_start": true})
		p.append({"shape": "sphere", "size": Vector3(0.05, 0.075, 0.035), "pos": Vector3(0.21 * s, 0.8, -0.015), "bone": h, "col": SKIN, "seg": Vector2i(8, 4)})
		p.append({"shape": "tube", "points": [Vector3(0.21 * s, 0.78, -0.025), Vector3(0.21 * s, 0.74, -0.027), Vector3(0.21 * s, 0.715, -0.028)],
			"radii": [0.011, 0.01, 0.009], "ring_bones": ["finger_" + sd, "finger_" + sd, "finger_" + sd], "sides": 6, "col": SKIN, "round_end": true})
		p.append({"shape": "tube", "points": [Vector3(0.085 * s, 0.4, 0), Vector3(0.085 * s, 0.24, 0), Vector3(0.085 * s, 0.09, 0)],
			"radii": [0.05, 0.042, 0.035], "ring_bones": ["shin_" + sd, "shin_" + sd, "shin_" + sd], "sides": 8, "col": STOCKING})
		p.append({"shape": "sphere", "size": Vector3(0.085, 0.07, 0.17), "pos": Vector3(0.085 * s, 0.035, -0.035), "bone": "foot_" + sd, "col": SHOE, "mat": 1, "seg": Vector2i(10, 4)})
	return p


func _ready() -> void:
	visual = Node3D.new()
	visual.name = "Visual"
	add_child(visual)
	var built := SkinnedBuilder.build(bones(), parts(), SLOTS)
	skeleton = built["skeleton"]
	tris = built["tris"]
	draws = built["draws"]
	visual.add_child(skeleton)
	pose = RigPose.new(skeleton)
	for n in ["hips", "spine", "chest", "ribs", "neck", "head", "mouth", "glasses", "lid_L", "lid_R", "brow_L", "brow_R",
			"upper_arm_L", "forearm_L", "hand_L", "upper_arm_R", "forearm_R", "hand_R", "finger_R"]:
		_b[n] = pose.find(n)
	look = LookAtDriver.new(pose, "chest", "neck", "head", ["eye_L", "eye_R"], 23)
	look.neck_share = 0.35
	look.yaw_limit_deg = 70.0
	look.pitch_down_deg = 45.0
	look.head_f = 1.8
	look.hold_deg = 7.0
	idle = Breath.new(9)
	idle.rate = 0.24
	idle.shift_amount = 0.014
	idle.shift_speed = 0.22


## Starts the finger wag: wind-up, raise (overshoots), wag, lower.
func tut_tut() -> void:
	_gesture_t = 0.0


func _q(axis: Vector3, angle: float) -> Quaternion:
	return Quaternion(axis, angle)


func update_life(dt: float) -> void:
	_t += dt
	pose.begin_frame()
	if not alive:
		pose.apply()
		return
	idle.update(dt)
	# Weight shift: hips slide and roll, the spine counter-rolls so the head stays steady.
	var hip := int(_b["hips"])
	pose.translate_global(hip, idle.shift + Vector3(0, 0.004 * idle.breath, 0))
	var roll := -idle.shift.x * 2.5
	pose.rotate_global(hip, _q(Vector3.BACK, roll))
	pose.rotate_local(int(_b["spine"]), _q(Vector3.BACK, -roll * 1.4))
	idle.apply_to(pose, {"ribs": _b["ribs"], "chest": _b["chest"], "lids": [_b["lid_L"], _b["lid_R"]]})

	# Gesture timeline.
	var raise_goal := 0.0
	var bend_goal := 0.0
	var wag_goal := 0.0
	var lean_goal := 0.0
	var shake_goal := 0.0
	var stern_goal := stern
	if _gesture_t >= 0.0:
		_gesture_t += dt
		var g := _gesture_t
		# The face goes first (a beat before the finger), and lingers.
		if g < 3.3:
			stern_goal = 1.0
		if g < 0.22:
			raise_goal = -0.25     # wind-up: the arm draws back first
			bend_goal = 0.35
			lean_goal = -0.05
		elif g < 2.3:
			raise_goal = 0.62
			bend_goal = 2.25
			lean_goal = 0.2
			if g > 0.5 and g < 2.1:
				wag_goal = 0.42 * sin((g - 0.5) * TAU * 2.6)
				shake_goal = -0.09 * sin((g - 0.5) * TAU * 1.3)
		elif g < 3.6:
			raise_goal = 0.0
			bend_goal = 0.2
		else:
			_gesture_t = -1.0
	var raise := _raise.update(dt, raise_goal)
	var bend := _bend.update(dt, bend_goal)
	var wag := _wag.update(dt, wag_goal)
	var lean := _lean.update(dt, lean_goal)
	var shake := _shake.update(dt, shake_goal)
	var st := _stern.update(dt, stern_goal)
	var sf := _soften.update(dt, soften)
	pose.rotate_local(int(_b["spine"]), _q(Vector3.RIGHT, -lean))

	# Resting arms: left hand on her hip, right arm relaxed (or scolding).
	pose.rotate_global(int(_b["upper_arm_L"]), _q(Vector3.BACK, -0.55) * _q(Vector3.RIGHT, -0.15))
	pose.rotate_global(int(_b["forearm_L"]), _q(Vector3.BACK, 1.65) * _q(Vector3.RIGHT, 0.35))
	pose.rotate_global(int(_b["hand_L"]), _q(Vector3.BACK, 0.4))
	var r_up := int(_b["upper_arm_R"])
	var r_fore := int(_b["forearm_R"])
	pose.rotate_global(r_up, _q(Vector3.RIGHT, raise) * _q(Vector3.BACK, 0.12 + 0.15 * raise))
	pose.rotate_global(r_fore, _q(Vector3.RIGHT, bend + 0.08 * idle.sway) * _q(Vector3.UP, -0.25 * minf(bend, 1.0)))
	pose.rotate_global(int(_b["hand_R"]), _q(Vector3.BACK, wag) * _q(Vector3.RIGHT, 0.15 * minf(bend, 1.0)))
	# Head: look at the dog, shake while scolding, talk.
	look.tilt = shake * 0.6 + 0.14 * sf
	# Stern: chin tucked, so she looks at the dog over her spectacles.
	look.pitch_offset = -0.2 * st
	look.update(dt)
	if look.big_shift:
		idle.blink_now()
	pose.rotate_global(int(_b["head"]), _q(Vector3.UP, shake))
	pose.set_scale(int(_b["head"]), Vector3.ONE * head_scale)
	_apply_face(st, sf)
	pose.apply()


func _apply_face(st: float, sf: float) -> void:
	var head_b := pose.global_pose(int(_b["head"])).basis.orthonormalized()
	# Mouth: talking opens it; stern purses it into a tight little "o".
	var m := talking * (0.5 + 0.5 * sin(_t * 15.0) * Breath.noise1(_t * 4.0, 3))
	var open := Vector3(1.0 - 0.2 * m, 1.0 + 2.8 * maxf(m, 0.0), 1.0)
	var purse := Vector3(0.45, 1.5 + 1.2 * maxf(m, 0.0), 1.3)
	var smile := Vector3(1.35, 0.75, 1.0)
	pose.set_scale(int(_b["mouth"]), open.lerp(purse, clampf(st, 0.0, 1.0)).lerp(smile, clampf(sf * (1.0 - st), 0.0, 1.0)))
	pose.translate_global(int(_b["mouth"]), head_b * Vector3(0.0, 0.002 * st + 0.003 * sf, -0.006 * st))
	# Brows drawn down and in, inner ends lowest (L is -X: its inner end is +X).
	for side in [[int(_b["brow_L"]), -1.0], [int(_b["brow_R"]), 1.0]]:
		var sgn: float = side[1]
		pose.translate_global(int(side[0]), head_b * Vector3(-sgn * 0.006 * st, -0.008 * st + 0.005 * sf, -0.002 * st))
		pose.rotate_local(int(side[0]), _q(Vector3.BACK, sgn * 0.42 * st - sgn * 0.18 * sf))
	# Eyes narrowed: the lids come down from the top (moved up, half closed),
	# unless a blink is closing them fully.
	for l in [int(_b["lid_L"]), int(_b["lid_R"])]:
		var blink := idle.blink
		var sq := 0.55 * st * (1.0 - blink)
		if sq > 0.03:
			pose.set_scale(l, Vector3(1.0, maxf(lerpf(0.02, 1.0, blink), sq), 1.0))
			pose.translate_global(l, head_b * Vector3(0.0, 0.0105 * sq / 0.55, 0.0))
	# Spectacles slide down her nose.
	pose.translate_global(int(_b["glasses"]), head_b * Vector3(0.0, -0.013 * st, -0.004 * st))
