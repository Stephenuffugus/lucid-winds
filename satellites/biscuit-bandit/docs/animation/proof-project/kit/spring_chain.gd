extends RefCounted
## spring_chain.gd: makes a chain of bones (a tail, an ear, a scarf) lag, bounce,
## droop and wag, on top of whatever pose the bones already have.
##
## How it works: each bone's tip is a little mass on a spring (spring.gd, in
## world space). The spring chases where the tip would be with no physics, so
## when the body moves or turns, the tip trails behind and swings back. The bone
## is then turned to point at its mass, clamped to an angle limit. Bones further
## out are softer, so motion whips down the chain. Gravity bends the rest
## direction toward the ground; a wag is fed in at the base and travels out.
##
## API
##   var tail := SpringChain.new(pose, ["tail1", ..., "tail5"], tip_offset)
##   tail.f = 2.6; tail.zeta = 0.3; tail.falloff = 0.12   # feel
##   tail.limit_deg = 55.0; tail.gravity = 0.15
##   tail.wag_amount = 0.5 (radians); tail.wag_freq = 3.0 (Hz); tail.wag_axis = Vector3.UP
##   tail.bias = Quaternion(...)     # extra pose on the first bone (perk, tuck)
##   tail.kick(i, world_velocity)    # flick one link (an ear twitch)
##   tail.update(delta)              # after the bones above it are posed
##   tail.reset()                    # snap to the current pose (after a teleport)

const Spring := preload("res://kit/spring.gd")
const RigPose := preload("res://kit/rig_pose.gd")

var pose: RigPose
var bones := PackedInt32Array()
var offsets: Array[Vector3] = []
var f := 3.0
var zeta := 0.35
var response := 0.0
var falloff := 0.15
var limit_deg := 50.0
var gravity := 0.0
var gravity_dir := Vector3.DOWN
var wag_amount := 0.0
var wag_freq := 2.5
var wag_axis := Vector3.UP
var wag_spread := 0.6
var bias := Quaternion.IDENTITY
var enabled := true

var _springs: Array = []
var _wag_phase := 0.0
var _fresh := true


func _init(p: RigPose, names: Array, tip_offset := Vector3(0, 0.05, 0)) -> void:
	pose = p
	for n in names:
		var b := p.find(String(n))
		if b < 0:
			push_warning("spring_chain: no bone %s" % n)
			continue
		bones.append(b)
	for i in bones.size():
		if i + 1 < bones.size():
			offsets.append(p.rest[bones[i + 1]].origin)
		else:
			offsets.append(tip_offset)
		_springs.append(Spring.Vec3.new(f, zeta, response, Vector3.ZERO))


func reset() -> void:
	_fresh = true


func kick(i: int, world_velocity: Vector3) -> void:
	if i >= 0 and i < _springs.size():
		var s: Spring.Vec3 = _springs[i]
		s.yd += world_velocity


func update(dt: float) -> void:
	if not enabled or bones.is_empty():
		return
	_wag_phase = fposmod(_wag_phase + wag_freq * dt, 1.0)
	var wag := sin(_wag_phase * TAU) * wag_amount
	for i in bones.size():
		var b := bones[i]
		# The input pose: rest (plus bias and wag), relative to the moved parent.
		if i == 0 and bias != Quaternion.IDENTITY:
			pose.rotate_local(b, bias)
		if wag_amount != 0.0:
			var share := pow(wag_spread, float(i))
			pose.rotate_local(b, Quaternion(wag_axis, wag * share * (1.0 - wag_spread * 0.5)))
		var g := pose.global_pose(b)
		var origin_w := pose.xform * g.origin
		var dir_s := g.basis * offsets[i]
		var dir_w := pose.xform.basis * dir_s
		var len_w := dir_w.length()
		if len_w < 0.00001:
			continue
		var want_dir := dir_w / len_w
		if gravity != 0.0:
			want_dir = (want_dir + gravity_dir * gravity).normalized()
		var target_w := origin_w + want_dir * len_w
		var sp: Spring.Vec3 = _springs[i]
		var fi := f * maxf(0.25, 1.0 - falloff * float(i))
		sp.set_params(fi, zeta, response)
		if _fresh:
			sp.reset(target_w)
		var tip := sp.update(dt, target_w)
		var sim := tip - origin_w
		if sim.length_squared() < 0.0000001:
			sim = dir_w
		# Clamp the swing away from the input pose.
		var lim := deg_to_rad(limit_deg)
		var ang := dir_w.angle_to(sim)
		if ang > lim:
			sim = dir_w.normalized().slerp(sim.normalized(), lim / ang)
		var sim_n := sim.normalized()
		# Keep the mass on its bone: no stretch, no radial velocity.
		sp.y = origin_w + sim_n * len_w
		sp.yd -= sim_n * sim_n.dot(sp.yd)
		var from_s := dir_s.normalized()
		var to_s := pose.dir_to_skel(sim_n).normalized()
		if from_s.dot(to_s) < 0.99999 and from_s.dot(to_s) > -0.9999:
			pose.rotate_global(b, Quaternion(from_s, to_s))
	_fresh = false
