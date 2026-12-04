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
var jaw_bend := 0.0          # radians; the mouth was never cut, so this only bends the muzzle (lab pictures only)
var frozen := false
var self_run := true         # step from _process (the lab); a body worn by the dog is stepped by animate()
var ch := {}                 # the body contract's channels (set_channels), any key may be missing
var guilty_w := 0.0
var air_w := 0.0
var squash := 0.0
var bark_t := 0.0
var lean := 0.0              # into a turn, from the measured turn rate
var heavy_w := 0.0
var extra := Vector3.ZERO    # head_extra: pitch, yaw, roll added by the dog
var alert_w := 1.0
var ear_base := Vector2.ZERO # ear_l, ear_r
var tilt_c := 0.0
var spin_ph := 0.0
var wag_ph := 0.0
var lie_w := 0.0
var shake_ph := 0.0
var sit_style := "low"          # chosen 4 Dec by pictures from behind (NOTES-hero.md)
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
var fix_neck := 0.0          # the share of the head's fix the neck takes, so the head comes back over the centreline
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
	_shadow_proxy()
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
	# The neck turns about its root until the head joint is on the centreline (x = 0); the head turns
	# the rest. (Until 4 Dec 08:20 the head was turned the WRONG way: -fix_head doubled the baked turn.)
	var nr: Vector3 = skel.get_bone_global_rest(bi["neck"]).origin
	var hv: Vector3 = skel.get_bone_global_rest(bi["head"]).origin - nr
	var rr := Vector2(hv.x, hv.z).length()
	if rr > 0.01 and absf(nr.x / rr) < 1.0:
		var phi := atan2(hv.z, hv.x)
		var c := acos(clampf(-nr.x / rr, -1.0, 1.0))
		var t1 := wrapf(phi + c, -PI, PI)
		var t2 := wrapf(phi - c, -PI, PI)
		fix_neck = t1 if absf(t1) < absf(t2) else t2
		fix_neck = clampf(fix_neck, -0.6, 0.6)
	head_lat = head_dir.cross(UP).normalized()
	_solve_sit()
	ready_ok = true
	step(0.0)

## Sit styles (chosen by pictures from behind, see NOTES-hero.md). pitch: the body tips up about the
## hips joint; drop: the hips joint moves; hock: how far behind the hip the hock lands; abd: the thighs
## swing out (radians, each side, + = outward); side: the hind feet go to one side (puppy sit), roll:
## the pelvis rolls toward that side.
const SIT_STYLES := {
	"tight": {"pitch": 0.5, "drop": Vector3(0, -0.215, 0.02), "hock": 0.07, "abd": 0.0, "side": 0.0, "roll": 0.0},
	"puppy": {"pitch": 0.44, "drop": Vector3(0, -0.2, 0.0), "hock": 0.03, "abd": 0.25, "side": 0.07, "roll": 0.14},
	"half": {"pitch": 0.3, "drop": Vector3(0, -0.13, 0.02), "hock": 0.12, "abd": 0.12, "side": 0.0, "roll": 0.0},
	"wide": {"pitch": 0.5, "drop": Vector3(0, -0.2, 0.01), "hock": 0.04, "abd": 0.38, "side": 0.0, "roll": 0.0},
	"low": {"pitch": 0.4, "drop": Vector3(0, -0.17, 0.02), "hock": 0.09, "abd": 0.18, "side": 0.0, "roll": 0.0},
}
var sit_tail_side := 1.0     # in a sit or lying down, the tail sweeps round to the dog's right on the floor
const LIE := {"pitch": 0.04, "drop": Vector3(0, -0.25, 0.03), "hock": 0.16, "abd": 0.3, "side": 0.06, "roll": 0.1}
const FWD := Vector3(0, 0, -1)
var SIT_PITCH := 0.5                       # of the chosen style
var SIT_DROP := Vector3(0, -0.215, 0.02)
var sit_p: Dictionary = SIT_STYLES["tight"]
var sit_ang := {}                          # "L"/"R" -> [thigh, shin, paw] local angles at full sit
var lie_ang := {}

## 2D angle (about +X, right hand) from a to b in the dog's side plane (y, z).
func _ang_x(a: Vector3, b: Vector3) -> float:
	return wrapf(atan2(b.z, b.y) - atan2(a.z, a.y), -PI, PI)

func set_sit_style(name: String) -> void:
	if not SIT_STYLES.has(name):
		return
	sit_style = name
	sit_p = SIT_STYLES[name]
	SIT_PITCH = sit_p["pitch"]
	SIT_DROP = sit_p["drop"]
	if ready_ok or skel != null:
		sit_ang = _solve_fold(sit_p)

func _solve_sit() -> void:
	set_sit_style(sit_style)
	sit_ang = _solve_fold(sit_p)
	lie_ang = _solve_fold(LIE)

## The hind legs folded, by a two-bone solve in the side plane: hock on the floor behind the hip,
## the metatarsus flat forward along the floor, the knee forward. (Abduction is added on top.)
func _solve_fold(p: Dictionary) -> Dictionary:
	var out := {}
	var hp: Vector3 = skel.get_bone_global_rest(bi["hips"]).origin
	var pitch: float = p["pitch"]
	var drop: Vector3 = p["drop"]
	var rb := Basis(LAT, pitch)
	for sd in ["L", "R"]:
		var hip: Vector3 = skel.get_bone_global_rest(bi["thigh_" + sd]).origin
		var knee: Vector3 = skel.get_bone_global_rest(bi["shin_" + sd]).origin
		var hock: Vector3 = skel.get_bone_global_rest(bi["hpaw_" + sd]).origin
		var pdir: Vector3 = rest_g[bi["hpaw_" + sd]].y.normalized()
		var l3 := (hock.y - 0.012) / maxf(0.2, -pdir.y)
		var toe := hock + pdir * l3
		var l1 := hip.distance_to(knee)
		var l2 := knee.distance_to(hock)
		var P := hp + drop + rb * (hip - hp)
		var T := Vector3(hock.x, 0.035, P.z + float(p["hock"]))
		var d2 := Vector2(T.y - P.y, T.z - P.z)
		var d := clampf(d2.length(), 0.05, l1 + l2 - 0.002)
		var a := acos(clampf((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0))
		var base := atan2(d2.y, d2.x)
		var k1 := Vector2(cos(base + a), sin(base + a)) * l1
		var k2 := Vector2(cos(base - a), sin(base - a)) * l1
		var kv := k1 if k1.y < k2.y else k2
		var K := Vector3(P.x, P.y + kv.x, P.z + kv.y)
		var toe_t := T + Vector3(0, -0.02, -l3 * 0.97)
		var g_th := _ang_x(knee - hip, K - P)
		var g_sh := _ang_x(hock - knee, T - K)
		var g_pw := _ang_x(toe - hock, toe_t - T)
		out[sd] = [g_th - pitch, g_sh - g_th, g_pw - g_sh]
	return out

const SHADOW_PATH := "res://hero/assets/dog_shadow.glb"
var shadow_mesh: MeshInstance3D

## The dog's shadow is drawn from a low-detail copy (2,500 triangles, same armature, made by rig.py) bound
## to THIS skeleton; the full mesh then casts none. Saves 7,500 triangles in every view with a shadow.
## Skipped (full mesh casts as before) if the copy is missing or its bones do not match.
func _shadow_proxy() -> void:
	if not ResourceLoader.exists(SHADOW_PATH):
		return
	var ps = load(SHADOW_PATH)
	if ps == null:
		return
	var inst: Node = ps.instantiate()
	var sk2 := _find(inst, "Skeleton3D") as Skeleton3D
	var mi2 := _find(inst, "MeshInstance3D") as MeshInstance3D
	if sk2 == null or mi2 == null or mi2.skin == null or sk2.get_bone_count() != skel.get_bone_count():
		inst.free()
		return
	for i in skel.get_bone_count():
		if sk2.get_bone_name(i) != skel.get_bone_name(i):
			inst.free()
			return
	shadow_mesh = MeshInstance3D.new()
	shadow_mesh.name = "ShadowMesh"
	shadow_mesh.mesh = mi2.mesh
	shadow_mesh.skin = mi2.skin
	shadow_mesh.transform = mi2.transform
	shadow_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
	inst.free()
	skel.add_child(shadow_mesh)
	shadow_mesh.skeleton = NodePath("..")
	mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func _find(n: Node, cls: String) -> Node:
	if n.is_class(cls):
		return n
	for c in n.get_children():
		var f := _find(c, cls)
		if f:
			return f
	return null

func _process(dt: float) -> void:
	if ready_ok and not frozen and self_run:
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

func _c(k: String, dflt: float) -> float:
	var v = ch.get(k, dflt)
	if v is float or v is int:
		return float(v)
	return dflt

func step(dt: float) -> void:
	if not ready_ok:
		return
	t += dt
	for i in skel.get_bone_count():
		delta[i] = Quaternion()
	var k_dt := minf(1.0, dt * 6.0)
	var lie_t := clampf(_c("lie", 0.0), 0.0, 1.0)
	lie_w = move_toward(lie_w, lie_t, dt * 1.5)
	var mv := 0.0 if (want_sit or lie_t > 0.5) else speed
	var scrab := clampf(_c("scrabble", 0.0), 0.0, 1.0)
	# ---- gait (dog_body.gd numbers and names, amplitudes a little smaller for a skinned body) ----
	var target_off: Array = offsets
	var stride := 0.5
	var amp := 0.34
	var duty := 0.65
	var pitch_rock := 0.0
	if mv < 0.08 and scrab < 0.05:
		gait = "stand"
	elif mv < 2.3 and scrab < 0.05:
		gait = "walk"
		target_off = [0.0, 0.5, 0.75, 0.25]
		stride = 0.55
		amp = 0.36
	elif mv < 4.6 and scrab < 0.05:
		gait = "trot"
		target_off = [0.0, 0.5, 0.5, 0.0]
		stride = 0.95
		amp = 0.46
		duty = 0.5
	else:
		gait = "gallop" if mv >= 4.6 else "stand"
		target_off = [0.0, 0.12, 0.55, 0.65]
		stride = 1.55
		amp = 0.56
		duty = 0.4
	for i in 4:
		offsets[i] = lerpf(offsets[i], target_off[i], minf(1.0, dt * 8.0))
	if mv >= 0.08:
		phase = fposmod(phase + dt * mv / stride, 1.0)
	if scrab > 0.0:
		phase = fposmod(phase + dt * scrab * 5.5, 1.0)
	var moving := maxf(clampf(mv / 0.6, 0.0, 1.0), scrab)
	if gait == "gallop" or scrab > 0.05:
		pitch_rock = sin(phase * TAU + 0.6) * 0.07 * moving
	sit_w = move_toward(sit_w, 1.0 if (want_sit and lie_t < 0.5) else 0.0, dt * 2.5)
	var s := sit_w * sit_w * (3.0 - 2.0 * sit_w)
	var lw := lie_w * lie_w * (3.0 - 2.0 * lie_w)
	s *= (1.0 - lw)
	var fold_pitch := s * SIT_PITCH + lw * float(LIE["pitch"])
	var a_air := air_w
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
		# in the air: fore legs reach forward, hind legs back, all a little tucked
		a = lerpf(a, 0.45 if i < 2 else -0.5, a_air)
		k = lerpf(k, 0.5, a_air)
		var sd: String = LEGS[i][1]
		var out_sign := 1.0 if sd == "L" else -1.0
		if i < 2:
			_rot("arm_" + sd, LAT, a - fold_pitch - pitch_rock + lw * 1.25)
			_rot("forearm_" + sd, LAT, -k * 0.85 + lw * 0.1)
			_rot("fpaw_" + sd, LAT, -a * (1.0 - k) * 0.7 - k * 0.6 + lw * 0.25)
		else:
			var sa: Array = sit_ang[sd]
			var la: Array = lie_ang[sd]
			var abd := float(sit_p["abd"]) * s + float(LIE["abd"]) * lw
			var side := float(sit_p["side"]) * s + float(LIE["side"]) * lw
			# the puppy sit: both feet to the dog's right (+x), so the left thigh swings in less
			_rot("thigh_" + sd, FWD, out_sign * abd - side * 2.2)
			_rot("thigh_" + sd, LAT, a + pitch_rock + s * sa[0] + lw * la[0])
			_rot("shin_" + sd, LAT, -k * 0.55 + s * sa[1] + lw * la[1])
			_rot("hpaw_" + sd, LAT, -a * (1.0 - k) * 0.6 + k * 0.8 + s * sa[2] + lw * la[2])
	# ---- body: bob, sit, lie, skid, lean, shake, landing squash ----
	if gait == "trot":
		bob_y = absf(sin(phase * TAU * 2.0)) * 0.014 * moving
	elif gait == "walk":
		bob_y = sin(phase * TAU * 2.0) * 0.006
	elif gait == "gallop":
		bob_y = sin(phase * TAU) * 0.025 * moving
	else:
		bob_y = 0.0
	squash = move_toward(squash, 0.0, dt * 4.0)
	var skid := clampf(_c("skid", 0.0), -1.0, 1.0)
	var shake := clampf(_c("shake", 0.0), 0.0, 1.0)
	shake_ph += dt * TAU * 4.5
	var roll := float(sit_p["roll"]) * s + float(LIE["roll"]) * lw
	var hips: int = bi["hips"]
	_rot("hips", UP, skid * 0.32)
	_rot("hips", FWD, -roll + sin(shake_ph - 1.2) * 0.16 * shake + lean * 0.5)
	_rot("hips", LAT, fold_pitch + pitch_rock)
	skel.set_bone_pose_position(hips, rest_p[hips] + Vector3(skid * 0.03, bob_y - squash * 0.05, 0) + SIT_DROP * s + LIE["drop"] * lw)
	# the front bends into a turn (lean comes from the measured turn rate, + = turning left)
	_rot("spine", UP, -skid * 0.2 + lean * 0.55)
	_rot("spine", FWD, roll * 0.6 + sin(shake_ph - 0.6) * 0.2 * shake)
	_rot("spine", LAT, -s * 0.05 - pitch_rock * 0.5)
	_rot("chest", UP, -skid * 0.12 + lean * 0.6)
	_rot("chest", FWD, sin(shake_ph) * 0.22 * shake - lean * 0.3)
	_rot("chest", LAT, -s * 0.05 - lw * 0.04 - pitch_rock * 0.5)
	# ---- head: straighten what the model baked in, then look, tilt, heavy, guilt, bark ----
	var lyaw := look_yaw
	var lpitch := look_pitch
	var lk = ch.get("look", null)
	if lk is Vector3:
		var hp: Vector3 = to_local(lk)
		var hl := Vector3(0, 0.6, -0.36)
		var dv := hp - hl
		lyaw = clampf(atan2(-dv.x, -dv.z), -1.3, 1.3)
		lpitch = clampf(atan2(dv.y, Vector2(dv.x, dv.z).length()), -0.6, 0.7)
	bark_t = maxf(0.0, bark_t - dt)
	var bark_k := sin(clampf(bark_t / 0.35, 0.0, 1.0) * PI)
	lyaw += extra.y + lean * 1.2
	lpitch += extra.x + bark_k * 0.22 - guilty_w * 0.3 - heavy_w * 0.22 - lw * 0.15
	yaw_c = lerpf(yaw_c, lyaw, k_dt)
	pitch_c = lerpf(pitch_c, lpitch, k_dt)
	tilt_c = lerpf(tilt_c, clampf(_c("head_tilt", 0.0), -0.6, 0.6) + extra.z, minf(1.0, dt * 5.0))
	var fn := fix_neck if straighten else 0.0
	var fh := (fix_head - fix_neck) if straighten else 0.0
	_rot("neck", UP, fn + yaw_c * 0.4)
	_rot("head", UP, fh + yaw_c * 0.6)
	_rot("neck", LAT, -s * 0.35 + pitch_c * 0.4 - heavy_w * 0.12 + lw * 0.25)
	_rot("head", head_lat, pitch_c * 0.6 - s * 0.1 + sin(t * 0.7) * 0.03 * (1.0 - moving))
	_rot("head", head_dir, -tilt_c + sin(shake_ph + 0.6) * 0.45 * shake)
	_rot("jaw", head_lat, -maxf(jaw_bend, bark_k * 0.12))
	# ---- tail: straighten, height, wag (width, rate), spin, tuck ----
	wag = lerpf(wag, pleased, minf(1.0, dt * 3.0))
	var w_amt := _c("tail_wag", wag)
	var w_rate := _c("tail_rate", 1.5 + 6.0 * wag)
	var t_h := _c("tail_height", wag * 0.5 - 0.05)
	t_h = lerpf(t_h, -1.0, guilty_w)
	var spin := clampf(_c("tail_spin", 0.0), 0.0, 1.0)
	wag_ph += dt * TAU * w_rate
	spin_ph += dt * TAU * 3.2
	var amp_w := (0.1 + 0.5 * w_amt) * (1.0 - spin) * (1.0 - 0.7 * maxf(0.0, -t_h))
	_rot("tail_1", UP, fix_tail if straighten else 0.0)
	# + about LAT is down; high: -0.95; tucked: down 1.25 and the tip curls under
	var t_pitch := -t_h * (0.95 if t_h > 0.0 else 1.25) + s * 0.6 * (1.0 - maxf(0.0, -t_h)) + lw * 0.5
	_rot("tail_1", LAT, t_pitch - spin * 0.5)
	if spin > 0.0:
		_rot("tail_1", UP, sin(spin_ph) * 0.75 * spin)
		_rot("tail_1", LAT, cos(spin_ph) * 0.6 * spin)
	var sweep := (s + lw) * sit_tail_side
	if sweep != 0.0:
		_rot("tail_1", UP, sweep * 0.75)
	for i in 4:
		_rot("tail_%d" % (i + 1), UP, sin(wag_ph - i * 0.7) * amp_w * (0.5 + 0.2 * i) + (sweep * 0.3 if i > 0 else 0.0))
		if i > 0:
			_rot("tail_%d" % (i + 1), LAT, maxf(0.0, -t_h) * 0.3 + spin * 0.08)
	# ---- ears: base channels, the alert ear, springs driven by the head's motion ----
	alert_w = lerpf(alert_w, clampf(_c("ear_alert", 1.0), 0.0, 1.0), minf(1.0, dt * 9.0))
	ear_base = ear_base.lerp(Vector2(clampf(_c("ear_l", 0.0) - guilty_w, -1.0, 1.0), clampf(_c("ear_r", 0.0) - guilty_w, -1.0, 1.0)), minf(1.0, dt * 7.0))
	if shake > 0.3:
		kick_ears(Vector2(0, sin(shake_ph) * shake * 1.2))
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
	var mv := clampf(speed / 0.6, 0.0, 1.0) * (1.0 - sit_w)
	var flap := (0.28 if gait == "trot" or gait == "gallop" else 0.12) * mv
	eL += Vector2(sin(phase * TAU * 2.0 + 1.0) * flap * 0.5, maxf(0.0, sin(phase * TAU * 2.0)) * flap * 1.6)
	eR += Vector2(sin(phase * TAU * 2.0 + 1.3) * flap * 0.15, 0.0)
	# base: -1 flat back (swing back), +1 lifted (out and up). The dark ear is fused to the cheek, so
	# "back" is all it can do well; "lifted" swings its free end out.
	var bl := ear_base.x
	var br := ear_base.y
	_rot("ear_L1", lat, eL.x * 0.6 + maxf(0.0, -bl) * 0.35)
	_rot("ear_L2", lat, eL.x * 0.5 + maxf(0.0, -bl) * 0.3)
	_rot("ear_L1", fwd, eL.y * 0.6 + sit_w * 0.05 + maxf(0.0, bl) * 0.3)
	_rot("ear_L2", fwd, eL.y * 0.5 + maxf(0.0, bl) * 0.35)
	# the pricked (ALERT) ear: up on ear_alert, else the tip folds forward and the ear leans out
	var fold := 1.0 - alert_w
	_rot("ear_R1", lat, eR.x * 0.3 - fold * 0.15 + maxf(0.0, -br) * 0.55)
	_rot("ear_R1", fwd, fold * 0.55 + maxf(0.0, -br) * 0.25 + maxf(0.0, br) * 0.15)
	_rot("ear_R2", lat, eR.x * 0.7 - fold * 1.4)
	_rot("ear_R2", fwd, eR.y * 0.7 + fold * 0.2)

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
	return {"ok": true, "bones": skel.get_bone_count(), "tris": tris, "shadow_proxy": shadow_mesh != null, "gait": gait, "phase": phase, "sit": sit_w,
		"t": t, "fix_head_deg": rad_to_deg(fix_head), "fix_neck_deg": rad_to_deg(fix_neck), "fix_tail_deg": rad_to_deg(fix_tail),
		"earL": [ears["L"]["a"].x, ears["L"]["a"].y], "earR": [ears["R"]["a"].x, ears["R"]["a"].y],
		"head_dir": [head_dir.x, head_dir.y, head_dir.z], "head_pos": [head_prev_pos.x, head_prev_pos.y, head_prev_pos.z], "bob": bob_y, "sit_ang": sit_ang}
