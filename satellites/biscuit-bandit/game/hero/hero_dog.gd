extends Node3D
## The generated dog, rigged by tools/hero/rig.py, driven bone by bone from code.
## Local -Z is forward, +X the dog's right, +Y up (as the dog lane's body). The gait (phase,
## per-leg offsets, stance share, swing lift) is borrowed from scripts/dog_body.gd as it stood
## at this branch point; that file is not touched.
## Every rotation is given about an axis in the dog's own frame AT REST and turned into the
## bone's local frame once, from the bone's rest pose. Animation advances only through step(dt),
## so a test can run a fixed number of fixed steps and freeze (pictures that do not depend on
## how fast the box draws).

const RIG_PATH := "res://hero/assets/dog_rigged.glb"
const TEX_PATH := "res://hero/assets/dog_albedo.png"
const LAT := Vector3(1, 0, 0)
const UP := Vector3(0, 1, 0)
const LEGS := ["FL", "FR", "HL", "HR"]

var skel: Skeleton3D
var mesh: MeshInstance3D
var bi := {}
var rest_q := {}
var rest_p := {}
var rest_g := {}
var delta := {}
var ready_ok := false
var err := ""

# what the game asks for
var speed := 0.0
var want_sit := false
var look_yaw := 0.0          # radians, + = to the dog's left
var look_pitch := 0.0        # radians, + = up
var pleased := 0.6
var straighten := true       # undo the turned head and swung tail baked into the model
var jaw_open := 0.0          # radians; the mouth was never cut, so this only bends the muzzle
var frozen := false
# state
var t := 0.0
var phase := 0.0
var gait := "stand"
var offsets := [0.0, 0.5, 0.75, 0.25]   # FL, FR, HL, HR (dog_body.gd: LF, RF, LH, RH)
var sit_w := 0.0
var yaw_c := 0.0
var pitch_c := 0.0
var wag := 0.6
var ears := {"L": {"a": Vector2.ZERO, "v": Vector2.ZERO}, "R": {"a": Vector2.ZERO, "v": Vector2.ZERO}}
var head_prev_basis := Basis()
var head_prev_pos := Vector3.ZERO
var head_prev_vel := Vector3.ZERO
var head_prev_w := Vector3.ZERO
var have_prev := false
var fix_head := 0.0
var fix_tail := 0.0
var head_dir := Vector3.FORWARD
var head_lat := Vector3.RIGHT
var bob_y := 0.0

func _ready() -> void:
	var ps = load(RIG_PATH)
	if ps == null:
		err = "rigged dog not found: build with tools/hero/build-hero.sh"
		push_error(err)
		return
	var inst: Node = ps.instantiate()
	add_child(inst)
	skel = _find(inst, "Skeleton3D") as Skeleton3D
	mesh = _find(inst, "MeshInstance3D") as MeshInstance3D
	if skel == null or mesh == null:
		err = "no skeleton or mesh in the rigged dog"
		push_error(err)
		return
	var m := StandardMaterial3D.new()
	m.albedo_texture = load(TEX_PATH)
	m.roughness = 0.92
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	mesh.material_override = m
	for i in skel.get_bone_count():
		bi[skel.get_bone_name(i)] = i
		var r: Transform3D = skel.get_bone_rest(i)
		rest_q[i] = r.basis.get_rotation_quaternion()
		rest_p[i] = r.origin
		rest_g[i] = skel.get_bone_global_rest(i).basis.orthonormalized()
	# the model was made looking at the camera: measure how far the head and tail are turned
	var hd: Vector3 = rest_g[bi["head"]].y
	fix_head = atan2(hd.x, -hd.z)
	var td: Vector3 = (skel.get_bone_global_rest(bi["tail_4"]).origin - skel.get_bone_global_rest(bi["tail_1"]).origin)
	fix_tail = atan2(-td.x, td.z)
	head_dir = hd.normalized()
	head_lat = head_dir.cross(UP).normalized()
	_solve_sit()
	ready_ok = true
	step(0.0)

const SIT_PITCH := 0.5                    # the body tips up this much (radians) about the hips joint
const SIT_DROP := Vector3(0, -0.215, 0.02)  # and the hips joint drops this far
var sit_ang := {}                          # "L"/"R" -> [thigh, shin, paw] local angles at full sit

## 2D angle (about +X, right hand) from a to b in the dog's side plane (y, z).
func _ang_x(a: Vector3, b: Vector3) -> float:
	return wrapf(atan2(b.z, b.y) - atan2(a.z, a.y), -PI, PI)

## The hind legs in a sit, by a two-bone solve: hock on the floor just behind the hip, the
## metatarsus flat forward along the floor, the knee forward. Front legs simply stay upright.
func _solve_sit() -> void:
	var hp: Vector3 = skel.get_bone_global_rest(bi["hips"]).origin
	var rb := Basis(LAT, SIT_PITCH)
	for sd in ["L", "R"]:
		var hip: Vector3 = skel.get_bone_global_rest(bi["thigh_" + sd]).origin
		var knee: Vector3 = skel.get_bone_global_rest(bi["shin_" + sd]).origin
		var hock: Vector3 = skel.get_bone_global_rest(bi["hpaw_" + sd]).origin
		var pdir: Vector3 = rest_g[bi["hpaw_" + sd]].y.normalized()
		var l3 := (hock.y - 0.012) / maxf(0.2, -pdir.y)
		var toe := hock + pdir * l3
		var l1 := hip.distance_to(knee)
		var l2 := knee.distance_to(hock)
		var P := hp + SIT_DROP + rb * (hip - hp)
		var T := Vector3(hock.x, 0.035, P.z + 0.07)
		var d2 := Vector2(T.y - P.y, T.z - P.z)
		var d := clampf(d2.length(), 0.05, l1 + l2 - 0.002)
		var a := acos(clampf((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0))
		var base := atan2(d2.y, d2.x)
		# two knee choices; take the one further forward (more -z)
		var k1 := Vector2(cos(base + a), sin(base + a)) * l1
		var k2 := Vector2(cos(base - a), sin(base - a)) * l1
		var kv := k1 if k1.y < k2.y else k2
		var K := Vector3(P.x, P.y + kv.x, P.z + kv.y)
		var toe_t := T + Vector3(0, -0.02, -l3 * 0.97)
		var g_th := _ang_x(knee - hip, K - P)
		var g_sh := _ang_x(hock - knee, T - K)
		var g_pw := _ang_x(toe - hock, toe_t - T)
		sit_ang[sd] = [g_th - SIT_PITCH, g_sh - g_th, g_pw - g_sh]

func _find(n: Node, cls: String) -> Node:
	if n.is_class(cls):
		return n
	for c in n.get_children():
		var f := _find(c, cls)
		if f:
			return f
	return null

func _process(dt: float) -> void:
	if ready_ok and not frozen:
		step(minf(dt, 0.05))

## Run n fixed steps of 1/60 s (deterministic), used by tests before a picture.
func simulate(seconds: float) -> void:
	var n := int(round(seconds * 60.0))
	for i in n:
		step(1.0 / 60.0)

func _rot(bone: String, axis_rest_model: Vector3, ang: float) -> void:
	if ang == 0.0:
		return
	var i: int = bi[bone]
	var ax: Vector3 = (rest_g[i].inverse() * axis_rest_model).normalized()
	delta[i] = delta[i] * Quaternion(ax, ang)

func step(dt: float) -> void:
	if not ready_ok:
		return
	t += dt
	for i in skel.get_bone_count():
		delta[i] = Quaternion()
	var mv := 0.0 if want_sit else speed
	# ---- gait (dog_body.gd numbers, amplitudes a little smaller for a skinned body) ----
	var target_off: Array = offsets
	var stride := 0.5
	var amp := 0.34
	var duty := 0.65
	if mv < 0.08:
		gait = "sit" if want_sit else "stand"
	elif mv < 2.3:
		gait = "walk"
		target_off = [0.0, 0.5, 0.75, 0.25]
		stride = 0.55
		amp = 0.36
	else:
		gait = "trot"
		target_off = [0.0, 0.5, 0.5, 0.0]
		stride = 0.95
		amp = 0.46
		duty = 0.5
	for i in 4:
		offsets[i] = lerpf(offsets[i], target_off[i], minf(1.0, dt * 8.0))
	if mv >= 0.08:
		phase = fposmod(phase + dt * mv / stride, 1.0)
	var moving := clampf(mv / 0.6, 0.0, 1.0)
	sit_w = move_toward(sit_w, 1.0 if want_sit else 0.0, dt * 2.5)
	var s := sit_w * sit_w * (3.0 - 2.0 * sit_w)
	for i in 4:
		var p := fposmod(phase + offsets[i], 1.0)
		var a: float
		var k := 0.0
		if p < duty:
			a = lerpf(amp, -amp, p / duty)
		else:
			var q := (p - duty) / (1.0 - duty)
			a = lerpf(-amp, amp, (1.0 - cos(q * PI)) * 0.5)
			k = sin(q * PI)
		a *= moving
		k *= moving
		var sd: String = LEGS[i][1]
		if i < 2:
			_rot("arm_" + sd, LAT, a - s * SIT_PITCH)
			_rot("forearm_" + sd, LAT, -k * 0.85)
			_rot("fpaw_" + sd, LAT, -a * (1.0 - k) * 0.7 - k * 0.6)
		else:
			var sa: Array = sit_ang[sd]
			_rot("thigh_" + sd, LAT, a + s * sa[0])
			_rot("shin_" + sd, LAT, -k * 0.55 + s * sa[1])
			_rot("hpaw_" + sd, LAT, -a * (1.0 - k) * 0.6 + k * 0.8 + s * sa[2])
	# ---- body: bob, sit ----
	if gait == "trot":
		bob_y = absf(sin(phase * TAU * 2.0)) * 0.014 * moving
	elif gait == "walk":
		bob_y = sin(phase * TAU * 2.0) * 0.006
	else:
		bob_y = 0.0
	var hips: int = bi["hips"]
	_rot("hips", LAT, s * SIT_PITCH)
	skel.set_bone_pose_position(hips, rest_p[hips] + Vector3(0, bob_y, 0) + SIT_DROP * s)
	_rot("spine", LAT, -s * 0.05)
	_rot("chest", LAT, -s * 0.05)
	# ---- head: straighten what the model baked in, then look ----
	yaw_c = lerpf(yaw_c, look_yaw, minf(1.0, dt * 6.0))
	pitch_c = lerpf(pitch_c, look_pitch, minf(1.0, dt * 6.0))
	var fh := -fix_head if straighten else 0.0
	_rot("neck", UP, fh * 0.45 + yaw_c * 0.4)
	_rot("head", UP, fh * 0.55 + yaw_c * 0.6)
	_rot("neck", LAT, -s * 0.35 + pitch_c * 0.4)
	_rot("head", head_lat, pitch_c * 0.6 - s * 0.1 + sin(t * 0.7) * 0.03 * (1.0 - moving))
	_rot("jaw", head_lat, -jaw_open)
	# ---- tail: straighten, raise with pleasure, wag ----
	wag = lerpf(wag, pleased, minf(1.0, dt * 3.0))
	var freq := 1.5 + 6.0 * wag
	var amp_w := 0.12 + 0.5 * wag
	_rot("tail_1", UP, fix_tail if straighten else 0.0)
	_rot("tail_1", LAT, -wag * 0.35 + s * 0.6)
	for i in 4:
		_rot("tail_%d" % (i + 1), UP, sin(t * TAU * freq - i * 0.7) * amp_w * (0.5 + 0.2 * i))
	# ---- ears: springs driven by the head's motion (a frame late, from the last pose) ----
	_ears(dt)
	for i in skel.get_bone_count():
		skel.set_bone_pose_rotation(i, rest_q[i] * delta[i])

func _ears(dt: float) -> void:
	var hi: int = bi["head"]
	skel.force_update_all_bone_transforms()
	var g: Transform3D = skel.global_transform * skel.get_bone_global_pose(hi)
	var hb := g.basis.orthonormalized()
	if dt > 0.0 and have_prev:
		var vel := (g.origin - head_prev_pos) / dt
		var acc := (vel - head_prev_vel) / dt
		var rq := (hb * head_prev_basis.inverse()).get_rotation_quaternion()
		var w := rq.get_axis() * rq.get_angle() / dt if rq.get_angle() > 1e-5 else Vector3.ZERO
		var wdot := (w - head_prev_w) / dt
		# back into the head's REST frame, where head_dir / head_lat / UP mean forward / right / up
		var to_rest: Basis = (hb * rest_g[hi].inverse()).inverse()
		var ar: Vector3 = to_rest * acc
		var wr: Vector3 = to_rest * wdot
		var a_fwd := ar.dot(head_dir)
		var a_up := ar.dot(UP)
		var a_side := ar.dot(head_lat)
		var yaw_acc := wr.dot(UP)
		var pitch_acc := wr.dot(head_lat)
		for side in ["L", "R"]:
			var e: Dictionary = ears[side]
			var floppy: bool = side == "L"
			var kk := 70.0 if floppy else 300.0
			var dd := 5.0 if floppy else 18.0
			var gain := 1.0 if floppy else 0.25
			var out_sign := 1.0 if floppy else -1.0   # the left ear's "out" is the dog's left
			# a.x: swing forward (+) / back about the head's side axis; a.y: flop OUT (+) / in about its long axis
			var drive := Vector2(-a_fwd * 2.0 + pitch_acc * 0.3, -a_up * 1.5 + out_sign * (a_side * 2.0 + yaw_acc * 0.35)) * gain
			var acc_e: Vector2 = drive - e["a"] * kk - e["v"] * dd
			e["v"] = e["v"] + acc_e * dt
			# inward is into the skull (the floppy ear is fused to the cheek): allow very little
			e["a"] = (e["a"] + e["v"] * dt).clamp(Vector2(-0.8, -0.12), Vector2(0.8, 0.9))
		head_prev_vel = vel
		head_prev_w = w
	head_prev_pos = g.origin
	head_prev_basis = hb
	have_prev = dt > 0.0 or have_prev
	var fwd := head_dir
	var lat := head_lat
	var eL: Vector2 = ears["L"]["a"]
	var eR: Vector2 = ears["R"]["a"]
	# the bounce of a trot is far faster than the ear's own swing, so the spring alone hardly moves it:
	# add a flap timed to the gait (as dog_body.gd does), bigger at the trot
	var mv := clampf(speed / 0.6, 0.0, 1.0) * (1.0 - sit_w)
	var flap := (0.28 if gait == "trot" else 0.12) * mv
	eL += Vector2(sin(phase * TAU * 2.0 + 1.0) * flap * 0.5, maxf(0.0, sin(phase * TAU * 2.0)) * flap * 1.6)
	eR += Vector2(sin(phase * TAU * 2.0 + 1.3) * flap * 0.15, 0.0)
	# rotation about the forward axis by +x moves a hanging tip toward -X (the dog's left): out for the left ear
	_rot("ear_L1", lat, eL.x * 0.6)
	_rot("ear_L2", lat, eL.x * 0.5)
	_rot("ear_L1", fwd, eL.y * 0.6 + sit_w * 0.05)
	_rot("ear_L2", fwd, eL.y * 0.5)
	_rot("ear_R1", lat, eR.x * 0.3)
	_rot("ear_R2", lat, eR.x * 0.7)
	_rot("ear_R2", fwd, eR.y * 0.7)

## A push on the ears (a shake), for tests: radians per second.
func kick_ears(v: Vector2) -> void:
	ears["L"]["v"] = ears["L"]["v"] + v
	ears["R"]["v"] = ears["R"]["v"] + v * 0.4

func state() -> Dictionary:
	if not ready_ok:
		return {"ok": false, "err": err}
	var tris := 0
	var am: ArrayMesh = mesh.mesh as ArrayMesh
	for si in am.get_surface_count():
		var arr: Array = am.surface_get_arrays(si)
		tris += (arr[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
	return {"ok": true, "bones": skel.get_bone_count(), "tris": tris, "gait": gait, "phase": phase, "sit": sit_w,
		"t": t, "fix_head_deg": rad_to_deg(fix_head), "fix_tail_deg": rad_to_deg(fix_tail),
		"earL": [ears["L"]["a"].x, ears["L"]["a"].y], "earR": [ears["R"]["a"].x, ears["R"]["a"].y],
		"head_dir": [head_dir.x, head_dir.y, head_dir.z], "head_pos": [head_prev_pos.x, head_prev_pos.y, head_prev_pos.z], "bob": bob_y, "sit_ang": sit_ang}
