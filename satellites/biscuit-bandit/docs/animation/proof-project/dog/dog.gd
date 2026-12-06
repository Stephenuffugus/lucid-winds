extends Node3D
## dog.gd: Biscuit, a code-built dog on a Skeleton3D, every bone driven by the
## life kit. This node is the ROOT: move and turn it (a path, a controller);
## the layers below make her body, legs, head, ears and tail follow.
##
## Layer order each frame (rig_pose.gd buffer, pushed to the skeleton once):
##   1. quadruped_gait   body lag, bob, lean, sit, legs IK
##   2. breath           breathing, weight shift, panting jaw, blinks
##   3. look_at_driver   eyes, head, neck (plus sniff and curious tilt)
##   4. face             brows (lift, drop, tilt with the head), tongue out
##                       when panting, a gulp that shuts the mouth
##   5. spring_chain     ears and tail (they see everything above; a gust from
##                       the shared wind blows the ears back and flutters them)
##   6. squash           on the Visual node (volume-preserving, pivot at the paws)
## alive = false skips every layer: the rest pose slides along as a rigid puppet.

const SkinnedBuilder := preload("res://kit/skinned_builder.gd")
const RigPose := preload("res://kit/rig_pose.gd")
const QuadrupedGait := preload("res://kit/quadruped_gait.gd")
const LookAtDriver := preload("res://kit/look_at_driver.gd")
const SpringChain := preload("res://kit/spring_chain.gd")
const Breath := preload("res://kit/breath.gd")
const Squash := preload("res://kit/squash.gd")
const DogBody := preload("res://dog/dog_body.gd")
const Spring := preload("res://kit/spring.gd")

signal stepped(at: Vector3, strength: float)
signal skidded(at: Vector3, strength: float)

var alive := true
var tris := 0
var draws := 0

var visual: Node3D
var skeleton: Skeleton3D
var pose: RigPose
var gait: QuadrupedGait
var look: LookAtDriver
var tail: SpringChain
var ear_l: SpringChain
var ear_r: SpringChain
var idle: Breath
var squash: Squash

## Life inputs (set by a controller or a director).
var happiness := 0.6      # tail wag amount and speed
var ear_perk := 0.0       # -1 flat back .. 1 pricked forward
var excite := 0.0         # out of breath after running
var head_tilt := 0.0      # radians
var brow_lift := 0.0      # -1 frown/squint .. 1 raised, inner ends up (pleading)
var gulp := 0.0           # 1 = mouth shut for a beat (caught!), springs back
var wind_gust := 0.0      # the shared wind's gust at her position (set.wind.gust_at)

var _b := {}
var _brow_l := Spring.Float.new(3.2, 0.45, 0.0)
var _brow_r := Spring.Float.new(3.2, 0.45, 0.0)
var _gulp := Spring.Float.new(5.0, 0.7, 0.0)
var _tongue := Spring.Float.new(2.2, 0.5, 0.0)
var _gust := Spring.Float.new(1.8, 0.6, 0.0)
var _t := 0.0
var _prev_pos := Vector3.ZERO
var _vel_local := Vector3.ZERO


func _ready() -> void:
	visual = Node3D.new()
	visual.name = "Visual"
	add_child(visual)
	var built := SkinnedBuilder.build(DogBody.bones(), DogBody.parts(), DogBody.SLOTS)
	skeleton = built["skeleton"]
	tris = built["tris"]
	draws = built["draws"]
	visual.add_child(skeleton)
	pose = RigPose.new(skeleton)
	for n in ["hips", "spine", "chest", "ribs", "neck", "head", "jaw", "tongue", "lid_L", "lid_R", "brow_L", "brow_R"]:
		_b[n] = pose.find(n)
	var legs: Array = []
	for row in [["FL", true, -1.0], ["FR", true, 1.0], ["HL", false, -1.0], ["HR", false, 1.0]]:
		var id: String = row[0]
		var contact: Vector3 = DogBody.FRONT_CONTACT if bool(row[1]) else DogBody.HIND_CONTACT
		legs.append({"upper": "upper_" + id, "lower": "lower_" + id, "paw": "paw_" + id,
			"front": row[1], "contact": DogBody.mirror(contact, float(row[2]))})
	gait = QuadrupedGait.new(pose, self, legs, "hips", "spine", "chest")
	gait.foot_planted.connect(_on_foot_planted)
	gait.skid.connect(func(at: Vector3, s: float) -> void: skidded.emit(at, s))
	look = LookAtDriver.new(pose, "chest", "neck", "head", ["eye_L", "eye_R"], 11)
	look.neck_share = 0.4
	look.yaw_limit_deg = 95.0
	var t: Array = DogBody.TAIL
	tail = SpringChain.new(pose, ["tail1", "tail2", "tail3", "tail4", "tail5"], (t[5] as Vector3) - (t[4] as Vector3))
	tail.f = 2.6
	tail.zeta = 0.28
	tail.falloff = 0.12
	tail.limit_deg = 60.0
	tail.gravity = 0.12
	tail.wag_axis = Vector3.UP
	tail.wag_spread = 0.75
	ear_l = _make_ear("L")
	ear_r = _make_ear("R")
	idle = Breath.new(5)
	idle.rate = 0.45
	idle.shift_amount = 0.006
	squash = Squash.new()
	squash.stretch_per_speed = 0.012
	squash.max_stretch = 0.045
	_prev_pos = global_position


func _make_ear(side: String) -> SpringChain:
	var tip := DogBody.mirror(DogBody.EAR_TIP - DogBody.EAR_MID, -1.0 if side == "L" else 1.0)
	var c := SpringChain.new(pose, ["ear_%s1" % side, "ear_%s2" % side], tip)
	c.f = 3.6
	c.zeta = 0.22
	c.falloff = 0.25
	c.limit_deg = 45.0
	c.gravity = 0.05
	return c


func _on_foot_planted(leg: int, at: Vector3, spd: float) -> void:
	if spd > 0.3:
		stepped.emit(at, clampf(spd / 3.5, 0.15, 1.0) * (1.0 if leg >= 2 else 0.7))


## Twitch one ear (a fly, a sound).
func ear_twitch(left: bool, strength := 1.0) -> void:
	var c := ear_l if left else ear_r
	var outward := -global_transform.basis.x if left else global_transform.basis.x
	c.kick(1, (outward * 0.8 + Vector3.UP * 0.6) * strength)
	c.kick(0, (outward * 0.3) * strength)


## World position of the nose (for the camera and the neighbour's gaze).
func head_world() -> Vector3:
	if pose == null:
		return global_position + Vector3(0, 0.4, 0)
	return pose.world_origin(int(_b["head"])) + global_transform.basis * Vector3(0, 0.02, -0.05)


func update_life(dt: float) -> void:
	# dt == 0 is a hit-stop: hold the last pose exactly (the skeleton keeps it).
	if dt <= 0.0 and alive:
		return
	var p := global_position
	var v := (p - _prev_pos) / maxf(dt, 0.0001)
	_prev_pos = p
	_vel_local = global_transform.basis.inverse() * v
	pose.begin_frame()
	if not alive:
		pose.apply()
		visual.basis = Basis.IDENTITY
		return
	# 1. Body and legs.
	gait.update(dt)
	# 2. Idle life on top: breathing (faster and shallower when excited), blinks, panting.
	idle.excite = excite
	idle.update(dt)
	_t += dt
	# A gulp (caught!) shuts the panting mouth for a beat.
	var g := _gulp.update(dt, gulp)
	gulp = move_toward(gulp, 0.0, dt * 0.8)
	idle.pant *= clampf(1.0 - g, 0.0, 1.0)
	var idle_bones := {"ribs": _b["ribs"], "chest": _b["chest"], "jaw": _b["jaw"], "lids": [_b["lid_L"], _b["lid_R"]]}
	if gait.speed < 0.1 and gait.sit < 0.5:
		idle_bones["hips"] = _b["hips"]
	idle.apply_to(pose, idle_bones)
	# 3. Head: look target, sniff nods, curious tilt; a big glance gets a blink.
	look.pitch_offset = -idle.sniff * 1.0
	look.tilt = head_tilt
	look.update(dt)
	if look.big_shift:
		idle.blink_now()
	if idle.sniff > 0.0:
		pose.rotate_local(int(_b["jaw"]), Quaternion(Vector3.RIGHT, -idle.sniff * 0.6))
	# 4. Face. Brows: both lift with brow_lift (inner ends up, the pleading
	# look), and the head tilt makes them quizzical: the brow on the high side
	# lifts, the low one drops into a squint.
	var tilt_k := clampf(head_tilt / 0.42, -1.0, 1.0)
	var bl := _brow_l.update(dt, brow_lift - 0.9 * tilt_k)
	var br := _brow_r.update(dt, brow_lift + 0.9 * tilt_k)
	var head_b := pose.global_pose(int(_b["head"])).basis.orthonormalized()
	for side in [[int(_b["brow_L"]), bl, -1.0], [int(_b["brow_R"]), br, 1.0]]:
		var amt: float = side[1]
		var sgn: float = side[2]
		pose.translate_global(int(side[0]), head_b * Vector3(0.0, 0.0085 * amt, -0.002 * absf(amt)))
		# Inner end up when raised, down (a frown) when lowered.
		pose.rotate_local(int(side[0]), Quaternion(Vector3.BACK, -sgn * 0.32 * amt))
	# Tongue out while panting (it follows the jaw, a little late).
	var tg := _tongue.update(dt, smoothstep(0.12, 0.55, idle.pant))
	var tb := int(_b["tongue"])
	pose.translate_global(tb, head_b * Vector3(0.0, -0.007 * tg, -0.026 * tg))
	pose.rotate_local(tb, Quaternion(Vector3.RIGHT, -0.45 * tg + 0.06 * tg * sin(_t * 15.0)))
	pose.set_scale(tb, Vector3(1.0 + 0.15 * tg, 1.0, 1.0 + 0.5 * tg))
	# 5. Ears and tail: wag from happiness, perk from attention.
	var run := gait.gait_weights.z * clampf(gait.speed / 3.0, 0.0, 1.0)
	tail.wag_amount = lerpf(0.0, 0.55, happiness) * (1.0 - run * 0.8)
	tail.wag_freq = lerpf(1.5, 4.2, happiness)
	tail.bias = Quaternion(Vector3.RIGHT, -0.35 * run + 0.25 * (happiness - 0.5))
	tail.update(dt)
	# The yard gust blows the ears back and makes them flutter.
	var gust := _gust.update(dt, wind_gust)
	var flut := gust * 0.18 * sin(_t * 17.0)
	var perk := Quaternion(Vector3.RIGHT, -0.25 * ear_perk + 0.3 * gust) * Quaternion(Vector3.BACK, 0.0)
	ear_l.bias = perk * Quaternion(Vector3.BACK, 0.12 * ear_perk + 0.25 * run + flut)
	ear_r.bias = perk * Quaternion(Vector3.BACK, -0.12 * ear_perk - 0.25 * run - flut * 0.8)
	ear_l.update(dt)
	ear_r.update(dt)
	pose.apply()
	# 6. Squash and stretch on the visual node.
	squash.update(dt, _vel_local)
	squash.apply(visual)
