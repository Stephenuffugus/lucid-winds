class_name CastCat
extends CastRig
## THE CAT (CAST lane): one skinned mesh built in code on the cast's rig, one
## draw call plus its shadow. About two thirds of the dog: withers 0.29 m,
## nose to tail base 0.47 m, a big round head (the face reads from six metres:
## the eyes, the ears and the tail are the three things that talk).
##
## It has no brain. Whoever owns the cat (the STORY lane) moves the node and
## drives the body with the calls and channels of the table in NOTES-cast.md:
##   set_coat(n)            0 silver tabby, 1 black and white, 2 cream with dark points (never ginger)
##   set_pose(p)            "stand" "sit" "loaf" "crouch" "curl" (5 Dec: curled up ASLEEP: the body in a
##                          ring, the head on the flank, the tail round to the nose, eyes shut, slow breaths)
##   set_mood(m)            "calm" "friendly" "cross" "scared" "playful" "sleepy"
##   set_channels(dict)     any of the channels; missing keys fall back to the mood
##   act(name, seconds)     "wash" "call" "purr" "arch" "pounce" "play" "rub" "jump_up" "jump_down" "bolt"
##   stop_act()
##   air_k()                0..1 while a jump or pounce is in the air (-1 otherwise)
##   CastCat.hop(a, b, k, h) where to put the node along a jump
## The legs follow the node's own speed (walk, trot, run) unless set_gait()
## forces one. Local -Z is forward, the feet at y = 0.

const COATS := [
	{"name": "silver tabby", "base": Color(0.56, 0.565, 0.58), "dark": Color(0.22, 0.22, 0.24), "white": Color(0.96, 0.95, 0.91),
		"iris": Color(0.62, 0.82, 0.22), "stripes": true, "bib": true, "socks": true, "points": false, "nose": Color(0.86, 0.52, 0.55)},
	{"name": "black and white", "base": Color(0.13, 0.125, 0.15), "dark": Color(0.08, 0.075, 0.09), "white": Color(0.96, 0.95, 0.92),
		"iris": Color(0.9, 0.82, 0.2), "stripes": false, "bib": true, "socks": true, "points": false, "nose": Color(0.82, 0.48, 0.52), "muzzle": true},
	{"name": "cream with dark points", "base": Color(0.93, 0.885, 0.80), "dark": Color(0.30, 0.23, 0.20), "white": Color(0.97, 0.95, 0.9),
		"iris": Color(0.36, 0.62, 0.98), "stripes": false, "bib": false, "socks": false, "points": true, "nose": Color(0.36, 0.27, 0.26)},
]

const C_PINK := Color(0.9, 0.58, 0.6)
const C_MOUTH := Color(0.32, 0.1, 0.12)
const C_TONGUE := Color(0.93, 0.5, 0.55)
const C_PUPIL := Color(0.03, 0.03, 0.035)
const C_GLINT := Color(1, 1, 1)
const C_RIM := Color(0.06, 0.05, 0.05)
const C_WHISK := Color(0.97, 0.96, 0.92)

const MOODS := {
	"calm":     {"ear_l": 0.0, "ear_r": 0.0, "tail_up": 0.1, "tail_hook": 0.35, "tail_lash": 0.0, "tail_flick": 0.15, "eye_narrow": 0.12, "pupil": 0.55, "whisker": 0.0, "eye_slant": 0.0, "puff": 0.0, "crouch": 0.0, "mouth": 0.0},
	"friendly": {"ear_l": 0.35, "ear_r": 0.35, "tail_up": 1.0, "tail_hook": 0.85, "tail_lash": 0.0, "tail_flick": 0.3, "eye_narrow": 0.32, "pupil": 0.7, "whisker": 0.35, "eye_slant": -0.25, "puff": 0.0, "crouch": 0.0, "mouth": 0.0},
	"cross":    {"ear_l": -0.85, "ear_r": -0.85, "tail_up": -0.15, "tail_hook": 0.0, "tail_lash": 1.0, "tail_flick": 0.0, "eye_narrow": 0.5, "pupil": 0.0, "whisker": -0.7, "eye_slant": 1.0, "puff": 0.15, "crouch": 0.15, "mouth": 0.0},
	"scared":   {"ear_l": -1.0, "ear_r": -1.0, "tail_up": -0.7, "tail_hook": 0.0, "tail_lash": 0.0, "tail_flick": 0.0, "eye_narrow": 0.0, "pupil": 1.0, "whisker": -0.9, "eye_slant": 0.3, "puff": 0.4, "crouch": 0.45, "mouth": 0.0},
	"playful":  {"ear_l": 0.75, "ear_r": 0.75, "tail_up": 0.55, "tail_hook": 0.3, "tail_lash": 0.0, "tail_flick": 1.0, "eye_narrow": 0.0, "pupil": 1.0, "whisker": 0.8, "eye_slant": 0.0, "puff": 0.0, "crouch": 0.0, "mouth": 0.0},
	"sleepy":   {"ear_l": -0.1, "ear_r": -0.1, "tail_up": -0.2, "tail_hook": 0.2, "tail_lash": 0.0, "tail_flick": 0.0, "eye_narrow": 0.85, "pupil": 0.25, "whisker": -0.1, "eye_slant": -0.1, "puff": 0.0, "crouch": 0.0, "mouth": 0.0},
}
const ACTS := {"wash": 3.4, "call": 1.1, "purr": 4.0, "arch": 2.6, "pounce": 1.8, "play": 2.4, "rub": 3.0, "jump_up": 0.95, "jump_down": 0.8, "bolt": 1.6}
const WRAP_YAW := [0.0, 1.0, 0.9, 0.7, 0.45, 0.2, 0.25]
const AIR := {"jump_up": [0.34, 0.68], "jump_down": [0.2, 0.6], "pounce": [0.55, 0.77]}

var coat := 0
var mood := "calm"
var pose_name := "stand"
var gait := "auto"               # "auto" (from speed) or "stand" "walk" "trot" "run"
var ch := {}                     # this frame's channels from the owner
var act_name := ""
var act_t := 0.0
var act_len := 0.0
var act_count := {}
var gait_now := "stand"
var phase := 0.0
var sm := {}                     # smoothed channel values
var w_sit := 0.0
var w_loaf := 0.0
var w_arch := 0.0
var w_curl := 0.0
var _blink_t := 2.0
var _blink := 0.0
var _twitch_t := 3.0
var _twitch := 0.0
var _look := Vector2.ZERO
var _look_w := 0.0
var _rub_side := 1.0
## false: no blinks, ear twitches, breathing or idle sway (the rule tests)
var idle := true

func _init(c := 0) -> void:
	coat = c

func set_coat(n: int) -> void:
	# a coat is painted into the mesh: before the cat is made, or the cat is rebuilt
	n = clampi(n, 0, COATS.size() - 1)
	if n == coat and built:
		return
	coat = n
	if built:
		_rebuild()

func _rebuild() -> void:
	for c in [mesh_inst, blob]:
		if c:
			c.free()
	if _skel.is_valid():
		RenderingServer.free_rid(_skel)
		_skel = RID()
	B.clear(); bone_names.clear(); _parent.clear(); _rest.clear(); _rest_g.clear(); _rest_inv.clear(); _loc.clear(); _G.clear()
	_V = PackedVector3Array(); _N = PackedVector3Array(); _C = PackedColorArray(); _BI = PackedInt32Array(); _BW = PackedFloat32Array(); _I = PackedInt32Array()
	tri_log.clear(); _tri_at = 0
	built = false
	make()

func set_pose(p: String) -> void:
	pose_name = p

func set_mood(m: String) -> void:
	if MOODS.has(m):
		mood = m

func set_gait(g: String) -> void:
	gait = g

func set_channels(c: Dictionary) -> void:
	ch = c

## Start a one-shot (seconds 0: its own length). Returns false for an unknown name.
func act(nm: String, seconds := 0.0) -> bool:
	if not ACTS.has(nm):
		return false
	act_name = nm
	act_t = 0.0
	act_len = seconds if seconds > 0.0 else float(ACTS[nm])
	act_count[nm] = int(act_count.get(nm, 0)) + 1
	if nm == "rub":
		_rub_side = -_rub_side
	return true

func stop_act() -> void:
	act_name = ""
	act_t = 0.0

# ------------------------------------------------------------------ hello (BISCUIT-COMMON, 01:40 UTC 5 Dec)
## The cat is greetable: a first hello, it rubs along her, friendly (tail up and
## hooked); a second soon after, it purrs with slow blinks; then it washes (a cat's
## "that will do"). A story that drives the cat itself sets hello_enabled = false.
signal hello_answered(answer: String)
const HELLO_AGAIN := 25.0
var greetable := true
var hello_enabled := true
var hello_n := 0
var hello_answer := ""
var _hello_last := -100.0

func _enter_tree() -> void:
	if greetable:
		add_to_group("greetable")

func greet_spot() -> Vector3:
	return to_global(Vector3(0, 0, -0.45))

func hello_kind() -> String:
	return "pat"

func on_dog_hello(dog: Node) -> void:
	if not hello_enabled:
		return
	hello_n = hello_n + 1 if (_hello_last > -50.0 and t - _hello_last < HELLO_AGAIN) else 0
	_hello_last = t
	hello_answer = ["rub", "purr", "wash"][mini(hello_n, 2)]
	if hello_n < 2:
		set_mood("friendly")
	act(hello_answer)
	if dog is Node3D:
		set_channels({"look": CastRig.dog_head_of(dog)})
		if dog.has_method("greet"):
			dog.call("greet", 2.5, global_position + Vector3(0, 0.2, 0))
	hello_answered.emit(hello_answer)

func acting() -> String:
	return act_name

func act_k() -> float:
	return clampf(act_t / maxf(act_len, 0.01), 0.0, 1.0) if act_name != "" else -1.0

## 0..1 while in the air during a jump or a pounce, else -1: the owner moves
## the node along CastCat.hop(from, to, air_k(), height) in step with it.
func air_k() -> float:
	if not AIR.has(act_name):
		return -1.0
	var w: Array = AIR[act_name]
	var k := act_k()
	if k < float(w[0]) or k > float(w[1]):
		return -1.0
	return (k - float(w[0])) / (float(w[1]) - float(w[0]))

## A point along a jump from a to b at k (0..1): up and over, apex h above the higher end.
static func hop(a: Vector3, b: Vector3, k: float, h := 0.25) -> Vector3:
	k = clampf(k, 0.0, 1.0)
	var p := a.lerp(b, k)
	var top := maxf(a.y, b.y) + h
	# a parabola through a.y at 0, b.y at 1 with its peak near top
	var lin := lerpf(a.y, b.y, k)
	var lift := 4.0 * k * (1.0 - k) * (top - (a.y + b.y) * 0.5)
	p.y = lin + lift
	return p

func blob_radius() -> float:
	return 0.24

func _aabb() -> AABB:
	return AABB(Vector3(-0.5, -0.1, -0.6), Vector3(1.0, 1.0, 1.4))

# ------------------------------------------------------------------ the shapes
func _fur(p: Vector3, n: Vector3, c: Color, tag: String) -> Color:
	var C: Dictionary = COATS[coat]
	var base: Color = C["base"]
	var dark: Color = C["dark"]
	var white: Color = C["white"]
	match tag:
		"keep":
			return c
		"eye":
			# the iris, darkening to a thin dark rim round its edge
			var f := n.dot(_eye_fwd)
			return c.lerp(C_RIM, 1.0 - _ss(0.35, 0.7, f))
		"nose":
			return C["nose"]
		"ear_in":
			return C_PINK if not C["points"] else dark.lerp(C_PINK, 0.35)
	var col := base
	if tag == "tail":
		if C["stripes"]:
			var s := sin((p.z - 0.24) * 58.0)
			col = col.lerp(dark, _ss(0.1, 0.5, s) * 0.85)
			col = col.lerp(dark, _ss(0.47, 0.56, p.z))
		elif C["points"]:
			col = dark.lerp(base, 0.25 - 0.25 * _ss(0.3, 0.45, p.z))
		return col
	if C["stripes"]:
		if tag == "body":
			var s := sin(p.z * 68.0 + absf(p.x) * 18.0)
			var side := _ss(-0.35, 0.25, n.y)
			col = col.lerp(dark, _ss(0.25, 0.6, s) * side * 0.85)
			col = col.lerp(dark, _ss(0.78, 0.95, n.y) * 0.55)    # the dark line down the spine
		elif tag == "leg":
			var s := sin(p.y * 80.0)
			col = col.lerp(dark, _ss(0.4, 0.75, s) * _ss(0.12, 0.2, p.y) * 0.7 * _ss(-0.2, 0.4, absf(n.x)))
		elif tag == "head":
			# the M on the forehead and the stripes back over the crown
			var up := _ss(0.25, 0.65, n.y)
			var s := sin(p.x * 150.0)
			col = col.lerp(dark, _ss(0.3, 0.7, s) * up * 0.8)
			var cheek := _ss(0.55, 0.85, absf(n.x)) * _ss(-0.35, 0.05, n.y) * (1.0 - _ss(0.0, 0.3, n.y))
			col = col.lerp(dark, cheek * _ss(0.2, 0.6, sin(p.y * 210.0)) * 0.7)
		elif tag == "ear":
			col = col.lerp(dark, 0.45)
	if C["points"]:
		if tag == "head":
			col = col.lerp(dark, _ss(-0.35, -0.75, n.z) * 0.92)
		elif tag in ["white", "muzzle"]:
			return dark.lerp(base, 0.2)
		elif tag == "ear":
			return dark
		elif tag == "leg":
			col = col.lerp(dark, 1.0 - _ss(0.07, 0.19, p.y))
		elif tag == "paw":
			return dark
	if tag == "white" or (tag == "muzzle" and (C.get("muzzle", false) or C["stripes"])):
		return white
	if C["bib"] and tag in ["body", "neck", "ruff"]:
		var bib := _ss(-0.15, -0.6, n.z) * (1.0 - _ss(0.3, 0.75, n.y)) * _ss(-0.08, -0.15, p.z)
		var belly := _ss(-0.5, -0.85, n.y)
		col = col.lerp(white, clampf(maxf(bib, belly), 0.0, 1.0))
	if C["socks"] and tag in ["leg", "paw"]:
		col = col.lerp(white, 1.0 - _ss(0.05, 0.075, p.y))
	if tag == "muzzle":
		return col.lerp(white, 0.5)
	return col

var _eye_fwd := Vector3.FORWARD

func _build() -> void:
	far_at = [12.0]                  # (brief 137) the cheap build beyond 12 m from the lens
	paint = _fur
	# ---- bones (rest: standing, figure frame; every rest rotation identity
	# except the eyes and the ears, set as they sit on the face)
	bone("root", "", Vector3.ZERO)
	bone("pelvis", "root", Vector3(0, 0.225, 0.14))
	bone("mid", "pelvis", Vector3(0, 0.004, -0.14))
	bone("chest", "mid", Vector3(0, 0.004, -0.13))
	bone("fur_p", "pelvis", Vector3.ZERO)          # the skin's own bones: puffing them scales nothing else
	bone("fur_m", "mid", Vector3.ZERO)
	bone("fur_c", "chest", Vector3.ZERO)
	bone("neck", "chest", Vector3(0, 0.05, -0.06))
	bone("head", "neck", Vector3(0, 0.075, -0.04))
	bone("jaw", "head", Vector3(0, -0.035, -0.04))
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		bone("eye_" + s[0], "head", Vector3(sx * 0.034, 0.008, -0.064), Vector3(0, -sx * 0.2, 0))
		bone("pupil_" + s[0], "eye_" + s[0], Vector3.ZERO)
		bone("ear_" + s[0], "head", Vector3(sx * 0.047, 0.052, 0.004), Vector3(0, 0, -sx * 0.32))
		bone("whisk_" + s[0], "head", Vector3(sx * 0.022, -0.03, -0.08))
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		bone("fl0_" + s[0], "chest", Vector3(sx * 0.05, -0.03, 0.0))
		bone("fl1_" + s[0], "fl0_" + s[0], Vector3(0, -0.095, 0.012))
		bone("fl2_" + s[0], "fl1_" + s[0], Vector3(0, -0.095, -0.006))
		bone("hl0_" + s[0], "pelvis", Vector3(sx * 0.05, -0.01, 0.01))
		bone("hl1_" + s[0], "hl0_" + s[0], Vector3(0, -0.085, -0.04))
		bone("hl2_" + s[0], "hl1_" + s[0], Vector3(0, -0.065, 0.05))
	bone("tail0", "pelvis", Vector3(0, 0.025, 0.085))
	for i in range(1, 7):
		bone("tail%d" % i, "tail%d" % (i - 1), Vector3(0, 0, 0.055))
	_shapes()

func _bw(z: float) -> Array:
	# the body's skin between its three fur bones by z
	if z >= 0.14:
		return ["fur_p", "fur_p", 0.0]
	if z >= 0.0:
		return ["fur_p", "fur_m", (0.14 - z) / 0.14]
	if z >= -0.13:
		return ["fur_m", "fur_c", -z / 0.13]
	return ["fur_c", "fur_c", 0.0]

func _shapes() -> void:
	var C: Dictionary = COATS[coat]
	var base: Color = C["base"]
	# ---- the body: one smooth skin from the rump to the chest
	var rings := [[0.238, 0.237, 0.026, 0.03], [0.222, 0.234, 0.056, 0.062], [0.196, 0.231, 0.074, 0.08], [0.163, 0.228, 0.082, 0.088],
		[0.128, 0.225, 0.081, 0.087], [0.093, 0.222, 0.076, 0.082], [0.058, 0.22, 0.071, 0.078], [0.023, 0.219, 0.068, 0.077],
		[-0.012, 0.22, 0.068, 0.078], [-0.047, 0.223, 0.07, 0.081], [-0.082, 0.227, 0.073, 0.085], [-0.117, 0.231, 0.075, 0.088],
		[-0.15, 0.237, 0.073, 0.086], [-0.18, 0.243, 0.064, 0.078], [-0.205, 0.249, 0.046, 0.06], [-0.219, 0.253, 0.022, 0.032]]
	var path := []
	var rad := []
	var wts := []
	for r in rings:
		path.append(Vector3(0, r[1], r[0]))
		rad.append(Vector2(r[2], r[3]))
		wts.append(_bw(r[0]))
	paint_tag = "body"
	tube(path, rad, wts, base, 12, true, true)
	mark("body")
	# ---- the neck and the ruff
	paint_tag = "neck"
	tube([Vector3(0, 0.247, -0.15), Vector3(0, 0.28, -0.188), Vector3(0, 0.315, -0.212), Vector3(0, 0.347, -0.228)],
		[Vector2(0.06, 0.066), Vector2(0.054, 0.056), Vector2(0.05, 0.05), Vector2(0.046, 0.046)],
		[["fur_c", "fur_c", 0.0], ["neck", "neck", 0.0], ["neck", "head", 0.5], ["head", "head", 0.0]], base, 10, false, false)
	mark("neck")
	# ---- the head: round, wide at the cheeks
	paint_tag = "head"
	sph("head", 0.082, Vector3(0, 0, 0), base, Vector3(1.08, 0.9, 0.93), 12, 8)
	for sx in [-1.0, 1.0]:
		sph("head", 0.04, Vector3(sx * 0.05, -0.028, -0.024), base, Vector3(1.0, 0.82, 0.92), 7, 4)
		tuft("head", Vector3(sx * 0.07, -0.036, -0.004), Vector3(sx, -0.7, 0.3), 0.024, 0.017, base, base, Vector3(0, -0.3, 0.1), 0.6, 5)
	paint_tag = "head"
	sph("head", 0.018, Vector3(0, -0.004, -0.071), base, Vector3(0.85, 0.7, 0.9), 6, 4)       # the bridge of the nose
	mark("head")
	paint_tag = "muzzle"
	for sx in [-1.0, 1.0]:
		sph("head", 0.021, Vector3(sx * 0.0165, -0.031, -0.069), base, Vector3(1.1, 0.88, 0.95), 7, 4)
	paint_tag = "keep"
	sph("head", 0.019, Vector3(0, -0.044, -0.058), C_MOUTH, Vector3(1.05, 0.6, 1.0), 6, 4)   # the mouth's inside, seen when it opens
	paint_tag = "nose"
	sph("head", 0.0095, Vector3(0, -0.016, -0.086), base, Vector3(1.45, 0.85, 0.8), 6, 4)
	paint_tag = "muzzle"
	sph("jaw", 0.019, Vector3(0, -0.006, -0.026), base, Vector3(1.1, 0.72, 1.0), 6, 3)       # the chin
	paint_tag = "keep"
	sph("jaw", 0.012, Vector3(0, 0.004, -0.024), C_TONGUE, Vector3(1.0, 0.42, 1.3), 6, 3)
	mark("muzzle")
	# ---- the eyes: big, an iris with a dark rim, a slit or round pupil, a catch-light
	for s in [["l", -1.0], ["r", 1.0]]:
		var e: String = "eye_" + s[0]
		_eye_fwd = (_rest_g[B[e]] as Transform3D).basis * Vector3.FORWARD
		paint_tag = "eye"
		sph(e, 0.025, Vector3.ZERO, C["iris"], Vector3(1.0, 1.0, 0.55), 10, 6)
		paint_tag = "keep"
		sph("pupil_" + s[0], 0.0165, Vector3(0, 0, -0.0118), C_PUPIL, Vector3(0.3, 0.95, 0.34), 6, 4)
		sph(e, 0.0058, Vector3(0.008, 0.009, -0.0142), C_GLINT, Vector3(1, 1, 0.5), 5, 3)
		sph(e, 0.0028, Vector3(-0.007, -0.009, -0.0135), C_GLINT, Vector3(1, 1, 0.5), 4, 2)
	mark("eyes")
	# ---- the ears: tall, a pink inside
	for s in [["l", -1.0], ["r", 1.0]]:
		paint_tag = "ear"
		cone("ear_" + s[0], 0.031, 0.06, Vector3.ZERO, base, Vector3(-0.12, 0, 0), Vector3(1, 1, 0.42), 6)
		paint_tag = "ear_in"
		cone("ear_" + s[0], 0.021, 0.045, Vector3(0, 0.004, -0.008), base, Vector3(-0.12, 0, 0), Vector3(1, 1, 0.3), 6)
	mark("ears")
	# ---- whiskers, three a side, fanned
	paint_tag = "keep"
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		for k in 3:
			var d := Vector3(sx, 0.12 - k * 0.11, -0.12 + k * 0.1).normalized()
			strand("whisk_" + s[0], Vector3(sx * 0.008, 0.002 - k * 0.004, 0), Vector3(sx * 0.008, 0.002 - k * 0.004, 0) + d * 0.085, 0.0019, C_WHISK)
	mark("whiskers")
	# ---- the legs
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		var x := sx * 0.05
		paint_tag = "leg"
		tube([Vector3(x, 0.233, -0.128), Vector3(x, 0.17, -0.126), Vector3(x, 0.11, -0.118), Vector3(x, 0.065, -0.12), Vector3(x, 0.02, -0.124)],
			[0.037, 0.031, 0.026, 0.022, 0.02],
			[["fl0_" + s[0], "fl0_" + s[0], 0.0], ["fl0_" + s[0], "fl0_" + s[0], 0.0], ["fl0_" + s[0], "fl1_" + s[0], 0.5], ["fl1_" + s[0], "fl1_" + s[0], 0.0], ["fl1_" + s[0], "fl2_" + s[0], 0.6]],
			base, 8, false, false)
		paint_tag = "paw"
		sph("fl2_" + s[0], 0.025, Vector3(0, -0.005, -0.012), base, Vector3(1.0, 0.62, 1.3), 6, 3)
		# the hind leg: a round haunch, a shin back to the hock, the foot down
		paint_tag = "body"
		sph("hl0_" + s[0], 0.052, Vector3(sx * 0.006, -0.034, -0.01), base, Vector3(0.64, 1.1, 1.05), 8, 5, Vector3(-0.35, 0, 0))
		paint_tag = "leg"
		tube([Vector3(x, 0.18, 0.135), Vector3(x, 0.13, 0.11), Vector3(x, 0.097, 0.135), Vector3(x, 0.065, 0.16), Vector3(x, 0.03, 0.153)],
			[0.034, 0.028, 0.023, 0.019, 0.018],
			[["hl0_" + s[0], "hl0_" + s[0], 0.0], ["hl0_" + s[0], "hl1_" + s[0], 0.5], ["hl1_" + s[0], "hl1_" + s[0], 0.0], ["hl1_" + s[0], "hl2_" + s[0], 0.5], ["hl2_" + s[0], "hl2_" + s[0], 0.0]],
			base, 8, false, false)
		paint_tag = "paw"
		sph("hl2_" + s[0], 0.025, Vector3(0, -0.042, -0.02), base, Vector3(1.0, 0.6, 1.35), 6, 3)
	mark("legs")
	# ---- the tail: one soft tube along seven bones, thick at the root
	var tp := []
	var tr := []
	var tw := []
	var n := 14
	for k in n:
		var z := 0.225 + k * 0.0254
		var f := clampf((z - 0.225) / 0.055, 0.0, 5.999)
		var i0 := int(floor(f))
		tp.append(Vector3(0, 0.25, z))
		tr.append(lerpf(0.026, 0.0175, float(k) / (n - 1)))
		tw.append(["tail%d" % i0, "tail%d" % mini(i0 + 1, 6), f - i0])
	paint_tag = "tail"
	tube(tp, tr, tw, base, 8, false, true)
	mark("tail")
	paint_tag = ""

# ------------------------------------------------------------------ the pose
func _cv(k: String) -> float:
	# a channel's target: the owner's value if given, else its trust's tail, else the mood's
	if ch.has(k):
		return float(ch[k])
	if trust >= 0 and (TRUST_TAIL[trust] as Dictionary).has(k):
		return float(TRUST_TAIL[trust][k])
	return float((MOODS[mood] as Dictionary).get(k, 0.0))

## (step 10, brief 116 item 4) ITS TRUST IN THE TAIL, read from eight metres: 0 a stranger's
## tail held low with a twitch, 1 level, 2 up, 3 straight up with the question-mark hook and a
## slow happy quiver. The owner's channels still win; -1: the mood's tail.
var trust := -1
const TRUST_TAIL := [
	{"tail_up": -0.55, "tail_hook": 0.0, "tail_lash": 0.35, "tail_flick": 0.0},
	{"tail_up": 0.1, "tail_hook": 0.15, "tail_lash": 0.0, "tail_flick": 0.1},
	{"tail_up": 0.55, "tail_hook": 0.3, "tail_lash": 0.0, "tail_flick": 0.25},
	{"tail_up": 1.0, "tail_hook": 0.75, "tail_lash": 0.0, "tail_flick": 0.55},
]
func set_trust(level: int) -> void:
	trust = clampi(level, -1, 3)

func _sm(k: String, target: float, rate: float, dt: float) -> float:
	var v: float = sm.get(k, target)
	v = lerpf(v, target, minf(1.0, dt * rate))
	sm[k] = v
	return v

func pose_frame(dt: float) -> void:
	if act_name != "":
		act_t += dt
		if act_t >= act_len:
			act_name = ""
			act_t = 0.0
	var a := act_name
	var k := act_k()
	var spd := speed
	if a == "bolt" and spd < 0.5:
		spd = 4.0
	var g := gait
	if g == "auto":
		g = "stand" if spd < 0.08 else ("walk" if spd < 1.0 else ("trot" if spd < 2.4 else "run"))
	if a == "bolt":
		g = "run"
	gait_now = g
	var moving := 0.0 if g == "stand" else 1.0
	# ---- channels toward their targets
	var md: Dictionary = MOODS["scared"] if a == "bolt" else MOODS[mood]
	var tgt := {}
	for key in md:
		tgt[key] = float(ch[key]) if ch.has(key) else float(md[key])
		# its trust shows in the tail (the owner's channels and a fright still win)
		if trust >= 0 and not ch.has(key) and a != "bolt" and (TRUST_TAIL[trust] as Dictionary).has(key):
			tgt[key] = float(TRUST_TAIL[trust][key])
	var wrap_want := 0.0
	# acts lay their own wishes over the mood
	match a:
		"call":
			tgt["mouth"] = sin(PI * k) * 0.95
			tgt["ear_l"] = 0.45; tgt["ear_r"] = 0.45
			tgt["eye_narrow"] = 0.15
		"purr":
			tgt["eye_narrow"] = 0.62 + 0.36 * _ss(0.4, 0.9, 0.5 + 0.5 * sin(t * 2.2))
			tgt["ear_l"] = 0.1; tgt["ear_r"] = 0.1
			tgt["whisker"] = 0.25
			tgt["tail_flick"] = 0.6
			tgt["eye_slant"] = -0.3
		"arch":
			tgt["puff"] = 1.0; tgt["ear_l"] = -1.0; tgt["ear_r"] = -1.0
			tgt["mouth"] = 0.5 * _ss(0.1, 0.25, k); tgt["pupil"] = 1.0; tgt["tail_up"] = 1.0
			tgt["tail_hook"] = 0.0; tgt["tail_lash"] = 0.0; tgt["eye_slant"] = 0.8; tgt["whisker"] = -0.8; tgt["crouch"] = 0.0
		"pounce", "play":
			tgt["pupil"] = 1.0; tgt["ear_l"] = 0.8; tgt["ear_r"] = 0.8; tgt["whisker"] = 0.9
			tgt["tail_flick"] = 1.0; tgt["eye_narrow"] = 0.0; tgt["tail_up"] = -0.1 if a == "pounce" else 0.4
		"rub":
			tgt["eye_narrow"] = 0.6; tgt["tail_up"] = 1.0; tgt["tail_hook"] = 0.5; tgt["tail_flick"] = 0.8
			tgt["ear_l"] = 0.0; tgt["ear_r"] = 0.0; tgt["eye_slant"] = -0.3
		"wash":
			tgt["eye_narrow"] = 0.55; tgt["mouth"] = 0.22 if (k > 0.15 and k < 0.6) else 0.0
	var e_l := _sm("ear_l", lerpf(tgt["ear_l"], -0.25, w_curl), 9.0, dt)
	var e_r := _sm("ear_r", lerpf(tgt["ear_r"], -0.25, w_curl), 9.0, dt)
	var e_turn := _sm("ear_turn", _cv("ear_turn"), 6.0, dt)
	var t_up := _sm("tail_up", tgt["tail_up"], 3.5, dt)
	var t_hook := _sm("tail_hook", tgt["tail_hook"], 3.0, dt)
	var t_lash := _sm("tail_lash", tgt["tail_lash"], 4.0, dt)
	var t_flick := _sm("tail_flick", tgt["tail_flick"], 4.0, dt)
	var narrow := _sm("eye_narrow", tgt["eye_narrow"], 6.0, dt)
	var pupil := _sm("pupil", tgt["pupil"], 5.0, dt)
	var mouth := _sm("mouth", tgt["mouth"], 14.0, dt)
	var whisk := _sm("whisker", tgt["whisker"], 6.0, dt)
	var slant := _sm("eye_slant", tgt["eye_slant"], 5.0, dt)
	var puff := _sm("puff", tgt["puff"], 6.0, dt)
	var crouch := _sm("crouch", tgt["crouch"], 6.0, dt)
	# ---- the body's pose weights
	var want_sit := 1.0 if (pose_name == "sit" or a == "wash") else 0.0
	var want_loaf := 1.0 if pose_name in ["loaf", "curl"] else 0.0
	var want_curl := 1.0 if pose_name == "curl" else 0.0
	if pose_name == "crouch":
		crouch = _sm("crouch_p", 1.0, 6.0, dt)
	else:
		sm["crouch_p"] = lerpf(float(sm.get("crouch_p", 0.0)), 0.0, minf(1.0, dt * 6.0))
		crouch = maxf(crouch, float(sm["crouch_p"]))
	if moving > 0.0 or a in ["arch", "pounce", "jump_up", "jump_down", "bolt", "rub"]:
		want_sit = 0.0
		want_loaf = 0.0
		want_curl = 0.0
	w_curl = lerpf(w_curl, want_curl, minf(1.0, dt * 3.0))
	w_sit = lerpf(w_sit, want_sit, minf(1.0, dt * 5.0))
	w_loaf = lerpf(w_loaf, want_loaf, minf(1.0, dt * 4.0))
	w_arch = lerpf(w_arch, 1.0 if a == "arch" else 0.0, minf(1.0, dt * 8.0))
	if ch.has("tail_wrap"):
		wrap_want = float(ch["tail_wrap"])
	elif t_up < 0.45 and t_lash < 0.3:
		wrap_want = maxf(w_sit, w_loaf)
	wrap_want = maxf(wrap_want, w_curl)
	var wrap := _sm("tail_wrap", wrap_want, 3.0, dt)
	# ---- autonomic: blinks and ear twitches
	_blink_t -= dt if idle else 0.0
	if _blink_t <= 0.0:
		_blink_t = randf_range(2.0, 5.5)
		_blink = 1.0
	_blink = maxf(0.0, _blink - dt * 7.0)
	var blink := maxf(maxf(sin(PI * _blink) if _blink > 0.0 else 0.0, _cv("blink")), _ss(0.3, 0.8, w_curl))
	_twitch_t -= dt if idle else 0.0
	if _twitch_t <= 0.0:
		_twitch_t = randf_range(2.5, 6.0)
		_twitch = 1.0 if randf() < 0.5 else -1.0
	var tw := signf(_twitch) * maxf(0.0, absf(_twitch))
	_twitch = move_toward(_twitch, 0.0, dt * 4.0)
	# ---- the gait
	var stride := 0.3
	var duty := 0.64
	var lift := 0.035
	var offs := [0.25, 0.75, 0.0, 0.5]          # fl_l, fl_r, hl_l, hl_r: the walk
	if g == "trot":
		stride = 0.48; duty = 0.5; lift = 0.05; offs = [0.0, 0.5, 0.5, 0.0]
	elif g == "run":
		stride = 0.85; duty = 0.36; lift = 0.07; offs = [0.0, 0.1, 0.5, 0.6]
	if moving > 0.0:
		phase = fmod(phase + dt * maxf(spd, 0.3) / stride, 1.0)
	# ---- the spine
	reset_pose()
	var body_y := 0.0
	var p_pitch := 0.0
	var m_pitch := 0.0
	var c_pitch := 0.0
	var mid_up := 0.0
	var roll := 0.0
	var yaw_w := 0.0
	var n_pitch := 0.0
	var h_pitch := 0.0
	var h_roll := 0.0
	var h_yaw := 0.0
	# sit: the rump down, the front up; loaf: everything down on the ground
	body_y += -0.148 * w_sit - 0.145 * w_loaf - 0.075 * crouch * (1.0 - w_sit)
	p_pitch += 0.66 * w_sit
	m_pitch += 0.14 * w_sit
	c_pitch += 0.05 * w_sit - 0.04 * w_loaf
	n_pitch += -0.5 * w_sit + 0.18 * w_loaf - 0.2 * crouch
	h_pitch += -0.42 * w_sit - 0.12 * w_loaf + 0.12 * crouch
	# curled up asleep: the spine bent round to the left into a ring, a little onto its side,
	# the head brought round and laid down on the flank, the nose to the tail
	var curl_y := 1.0 * w_curl
	roll += -0.3 * w_curl
	body_y += -0.015 * w_curl
	n_pitch += -1.25 * w_curl          # (a positive pitch lifts the nose: down is negative)
	h_pitch += -0.3 * w_curl
	h_yaw += 0.9 * w_curl
	h_roll += -0.5 * w_curl
	# arch: the middle up, both ends down, tall on stiff legs
	# (the pelvis tips its front up, the middle bends the chest back down: an
	# upside-down U with the shoulders and the hips at their standing height)
	p_pitch += 0.5 * w_arch
	m_pitch += -1.0 * w_arch
	c_pitch += 0.28 * w_arch
	body_y += 0.035 * w_arch
	n_pitch += 0.2 * w_arch
	h_pitch += 0.08 * w_arch
	# the gait's bob and the run's flexing back
	if moving > 0.0:
		var bob := sin(TAU * phase * (2.0 if g != "run" else 1.0))
		body_y += (0.006 if g == "walk" else 0.012) * bob
		if g == "run":
			var flex := sin(TAU * phase)
			m_pitch += 0.16 * flex
			p_pitch += -0.1 * flex
			c_pitch += -0.06 * flex
			body_y -= 0.03
			n_pitch -= 0.15
		roll += 0.03 * sin(TAU * phase) * (1.0 if g == "walk" else 0.5)
		# lean into a turn
		roll += clampf(yaw_rate * 0.05, -0.15, 0.15)
	# acts on the spine
	var reach := Vector3.ZERO          # a front paw's own target (wash, play), and which
	var reach_leg := ""
	var front_air := 0.0               # 0 standing, 1 front legs flung forward (a leap)
	var hind_air := 0.0
	match a:
		"wash":
			var lick := _ss(0.08, 0.18, k) * (1.0 - _ss(0.86, 0.97, k))
			var wipe := _ss(0.6, 0.66, k) * (1.0 - _ss(0.84, 0.9, k))
			h_pitch += 0.38 * lick * (1.0 - wipe) + 0.12 * sin(t * 11.0) * lick * (1.0 - wipe)
			n_pitch += 0.12 * lick
			h_roll += 0.45 * wipe
			h_yaw += 0.25 * wipe
			reach_leg = "l"
		"play":
			reach_leg = "l" if fmod(act_t, 0.8) < 0.4 else "r"
			n_pitch -= 0.15
			h_pitch += 0.15
		"pounce":
			var wind := _ss(0.0, 0.2, k) * (1.0 - _ss(0.5, 0.58, k))
			crouch = maxf(crouch, wind)
			body_y += -0.085 * wind
			yaw_w = 0.13 * sin(act_t * 40.0) * _ss(0.25, 0.35, k) * (1.0 - _ss(0.5, 0.55, k))
			var fly := _ss(0.53, 0.6, k) * (1.0 - _ss(0.76, 0.84, k))
			front_air = fly
			hind_air = fly * (1.0 - _ss(0.66, 0.76, k))
			p_pitch += -0.12 * fly
			c_pitch += 0.18 * fly
			var land := _ss(0.76, 0.82, k) * (1.0 - _ss(0.9, 1.0, k))
			body_y += -0.05 * land
			c_pitch += -0.2 * land
			n_pitch += 0.15 * wind
			h_pitch += 0.05 * wind
		"jump_up":
			var wind := _ss(0.0, 0.15, k) * (1.0 - _ss(0.3, 0.36, k))
			body_y += -0.07 * wind
			h_pitch += 0.35 * wind
			var fly := _ss(0.32, 0.4, k) * (1.0 - _ss(0.64, 0.72, k))
			c_pitch += 0.55 * fly
			p_pitch += 0.2 * fly
			front_air = fly
			hind_air = fly * (1.0 - _ss(0.55, 0.68, k))
			var land := _ss(0.68, 0.74, k) * (1.0 - _ss(0.86, 1.0, k))
			body_y += -0.045 * land
		"jump_down":
			var peek := _ss(0.0, 0.12, k) * (1.0 - _ss(0.2, 0.28, k))
			c_pitch += -0.3 * peek
			h_pitch += -0.35 * peek
			body_y += -0.03 * peek
			var fly := _ss(0.18, 0.26, k) * (1.0 - _ss(0.56, 0.64, k))
			c_pitch += -0.42 * fly
			p_pitch += -0.15 * fly
			front_air = fly
			hind_air = fly * 0.6
			var land := _ss(0.58, 0.64, k) * (1.0 - _ss(0.8, 1.0, k))
			body_y += -0.06 * land
			c_pitch += -0.15 * land
		"rub":
			roll += 0.2 * _rub_side
			h_roll += 0.35 * _rub_side
			h_yaw += 0.35 * _rub_side
			n_pitch += 0.05
		"call":
			h_pitch += 0.3 * sin(PI * k)
			n_pitch += 0.1 * sin(PI * k)
	# breathing
	var breath := 1.0 + (lerpf(0.012 * sin(t * (2.0 if a != "purr" else 4.5)), 0.028 * sin(t * 1.5), w_curl) if idle else 0.0)
	pose("root", Vector3.ZERO, Vector3(0, body_y, 0))
	pose("pelvis", Vector3(p_pitch, yaw_w + curl_y * 0.55, roll))
	pose("mid", Vector3(m_pitch, -yaw_w * 0.5 + curl_y, 0), Vector3(0, mid_up, 0))
	pose("chest", Vector3(c_pitch, -yaw_w * 0.5 + curl_y, -roll * 0.5))
	var pf := 1.0 + 0.2 * puff
	pose("fur_p", Vector3.ZERO, Vector3.ZERO, Vector3(pf, pf, pf * 0.98))
	pose("fur_m", Vector3.ZERO, Vector3.ZERO, Vector3(pf, pf * breath * (1.0 + 0.05 * w_arch), pf))
	pose("fur_c", Vector3.ZERO, Vector3.ZERO, Vector3(pf, pf * breath, pf))
	# ---- the head: look first (eyes, then the head), then the acts' own moves
	_compute()
	var look_on := ch.has("look") and ch["look"] is Vector3 and w_curl < 0.3
	_look_w = lerpf(_look_w, 1.0 if look_on else 0.0, minf(1.0, dt * 4.0))
	if look_on:
		var aimv := aim("neck", ch["look"])
		var body_pitch := pitch_of("chest")
		var want := Vector2(clampf(aimv.x, -1.3, 1.3), clampf(aimv.y - body_pitch - n_pitch - h_pitch, -0.7, 0.8))
		_look = _look.lerp(want, minf(1.0, dt * 6.0))
	var ly := _look.x * _look_w
	var lp := _look.y * _look_w
	pose("neck", Vector3(n_pitch + lp * 0.4, ly * 0.4 + h_yaw * 0.3, 0))
	pose("head", Vector3(h_pitch + lp * 0.6 + (0.03 * sin(t * 0.9) if idle else 0.0), ly * 0.6 + h_yaw * 0.7, h_roll + e_turn * 0.0))
	pose("jaw", Vector3(-0.75 * mouth, 0, 0))
	# the eyes: open, narrowed (content or cross), a blink; slit or round pupils
	var eo := lerpf(1.0, 0.36, narrow) * (1.0 - 0.9 * blink)
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		pose("eye_" + s[0], Vector3(0, 0, sx * 0.3 * slant), Vector3.ZERO, Vector3(1.0, eo, 1.0))
		var gaze := Vector3(clampf(-(_look.x * _look_w - ly) * 0.0, -1, 1), 0, 0)
		pose("pupil_" + s[0], Vector3.ZERO, Vector3(clampf(-ly * 0.004, -0.004, 0.004), clampf(lp * 0.004, -0.003, 0.003), 0) + gaze, Vector3(lerpf(1.0, 2.75, pupil), 1.0, 1.0))
	# the ears: up and forward when keen, flat and out ("aeroplane") when cross or afraid
	for s in [["l", -1.0, e_l], ["r", 1.0, e_r]]:
		var sx: float = s[1]
		var e: float = s[2]
		var tws := tw * (0.5 + 0.5 * sx) if tw > 0.0 else -tw * (0.5 - 0.5 * sx)
		var fwd := maxf(e, 0.0)
		var flat := maxf(-e, 0.0)
		pose("ear_" + s[0], Vector3(-0.28 * fwd + 0.55 * flat + 0.25 * tws, -sx * (0.5 * e_turn) - sx * 0.35 * flat + sx * 0.4 * tws * 0.0, -sx * 1.0 * flat))
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		pose("whisk_" + s[0], Vector3(0, -sx * 0.45 * whisk, 0))
	# ---- the tail
	_tail(dt, t_up, t_hook, t_lash, t_flick, wrap, puff, moving, g)
	# ---- the legs, planted by IK
	_compute()
	_legs(g, duty, stride, lift, offs, moving, crouch, reach_leg, k, a, front_air, hind_air)
	_compute()
	# sitting: if the front paws cannot reach the ground, the whole cat settles
	# down until they do (the rump sinks a little into its own fur)
	var w_down := maxf(w_sit, w_loaf)
	if w_down > 0.05 and reach_leg == "":
		var up := minf((_G[B["fl2_l"]] as Transform3D).origin.y, (_G[B["fl2_r"]] as Transform3D).origin.y) - 0.03
		if up > 0.002:
			pose("root", Vector3.ZERO, Vector3(0, body_y - up * w_down, 0))
			_compute()
			_legs(g, duty, stride, lift, offs, moving, crouch, reach_leg, k, a, front_air, hind_air)
			_compute()

func _tail(dt: float, up: float, hook: float, lash: float, flick: float, wrap: float, puff: float, moving: float, g: String) -> void:
	var pp := pitch_of("pelvis")
	# elevation of the root in the world: down (-1), out behind and a little low (0), straight up (+1)
	var base := lerpf(-1.25, -0.3, _ss(-1.0, 0.0, up)) if up < 0.0 else lerpf(-0.3, 1.5, up)
	if g == "run":
		base = lerpf(base, -0.1, 0.6)
	var ph := t * 3.0
	var lash_a := lash * 0.32
	var fk := flick * 0.5
	var stiff := 1.0 - 0.8 * puff
	for i in 7:
		var el := 0.0                 # this joint's rise (+ curls the tail up, then forward)
		var ry := 0.0
		if i == 0:
			el = base * (1.0 - wrap) + wrap * -0.15
		else:
			# a gentle J when low, a hook at the tip when high
			var low := (1.0 - _ss(0.2, 0.8, up)) * 0.12
			var hk := hook * (0.0 if i < 4 else 0.62) * _ss(0.3, 0.9, up)
			el = (low + hk + (0.04 if up > 0.5 else 0.0)) * stiff * (1.0 - wrap)
			if i == 1:
				el += wrap * 0.15
			# round the haunch and forward along the side, the tip curling in
			ry += wrap * float(WRAP_YAW[i]) * (1.0 - 2.0 * w_curl) * (1.0 + 0.35 * w_curl)     # curled: round the other side, to the nose
		# lashing: a travelling wave, bigger toward the tip
		ry += lash_a * (0.6 + i * 0.25) * sin(ph * 2.2 - i * 0.7) * (1.0 - wrap * 0.7)
		# the flick of an interested tip, a sway at the walk
		if i >= 4:
			ry += fk * 0.35 * sin(t * 9.0 - i) * (0.6 + 0.4 * sin(t * 1.3))
		if moving > 0.0:
			ry += 0.06 * sin(TAU * phase - i * 0.5)
		var sc := Vector3.ONE
		if i == 0 and puff > 0.01:
			sc = Vector3(1.0 + 0.5 * puff, 1.0 + 0.5 * puff, 1.0)
		var rx := -el - (pp if i == 0 else 0.0)
		# pitch, then the sideways swing in the joint's own frame (so a raised
		# tail lashes side to side and a wrapped one curls along the ground)
		pose_b("tail%d" % i, Basis(Vector3.RIGHT, rx) * Basis(Vector3.UP, ry) * Basis.from_scale(sc))

func _legs(g: String, duty: float, stride: float, lift: float, offs: Array, moving: float, crouch: float, reach_leg: String, k: float, a: String, front_air: float, hind_air: float) -> void:
	var names := ["l", "r"]
	for li in 4:
		var front := li < 2
		var s: String = names[li % 2]
		var sx := -1.0 if s == "l" else 1.0
		var b0 := ("fl0_" if front else "hl0_") + s
		var b1 := ("fl1_" if front else "hl1_") + s
		var b2 := ("fl2_" if front else "hl2_") + s
		var top: Transform3D = _G[_parent[B[b0]]] * _loc[B[b0]]
		var hip := top.origin
		# the paw's home: under the shoulder or the hip, on the ground
		var home := Vector3(lerpf(sx * 0.05, hip.x + sx * 0.035, w_curl), 0.0, hip.z + (0.0 if front else 0.0))
		var foot_pitch := 0.0
		if front:
			home.z = lerpf(-0.124, hip.z - 0.01, maxf(w_sit, w_loaf))
			home.z += -0.03 * crouch
		else:
			home.z = lerpf(0.15, hip.z - 0.055, w_sit)
			home.z = lerpf(home.z, hip.z - 0.07, w_loaf)
			home.z += -0.015 * crouch
			foot_pitch = 1.45 * maxf(w_sit, w_loaf) + 0.5 * crouch * (1.0 - w_sit)
		if w_loaf > 0.01 and front:
			home.z = lerpf(home.z, hip.z + 0.02, w_loaf)
		var paw := home
		paw.y = 0.03 if front else 0.02
		if w_arch > 0.01:
			paw.z = lerpf(paw.z, hip.z + (0.02 if front else -0.02), w_arch)
		if moving > 0.0:
			var pl := fmod(phase + float(offs[li]), 1.0)
			if pl < duty:
				paw.z += stride * (pl / duty - 0.5) * 0.9
			else:
				var u := (pl - duty) / (1.0 - duty)
				paw.z += stride * (0.5 - _ss(0.0, 1.0, u)) * 0.9
				paw.y += lift * sin(PI * u)
				if not front:
					foot_pitch += 0.6 * sin(PI * u)
		# leaps: the front legs flung forward, the hind legs out behind
		if front and front_air > 0.0:
			paw = paw.lerp(Vector3(sx * 0.045, hip.y - 0.12, hip.z - 0.17), front_air)
		if not front and hind_air > 0.0:
			paw = paw.lerp(Vector3(sx * 0.05, hip.y - 0.17, hip.z + 0.2), hind_air)
			foot_pitch = lerpf(foot_pitch, -0.9, hind_air)
		# kneading (purr), the wash, play: one front paw lifted to its own point
		if front and a == "purr" and maxf(w_loaf, 0.0) < 0.5:
			var kn := maxf(0.0, sin(t * 8.5 + (0.0 if s == "l" else PI)))
			paw.y += 0.022 * kn
			paw.z -= 0.006 * kn
		if front and s == reach_leg:
			var hd: Transform3D = _G[B["head"]]
			var tgt := paw
			if a == "wash":
				var up := _ss(0.0, 0.1, k) * (1.0 - _ss(0.9, 1.0, k))
				var wipe := _ss(0.6, 0.66, k) * (1.0 - _ss(0.84, 0.9, k))
				var mouth_at := hd * Vector3(sx * 0.012, -0.075, -0.085)
				var ear_at := hd * Vector3(sx * 0.03, 0.03, -0.07)
				tgt = paw.lerp(mouth_at.lerp(ear_at, wipe * (0.5 + 0.5 * sin(t * 6.0))), up)
			elif a == "play":
				var sw := fmod(act_t, 0.4) / 0.4
				tgt = Vector3(sx * 0.02 - sx * 0.05 * sin(PI * sw), 0.05 + 0.1 * sin(PI * sw), hip.z - 0.12 - 0.08 * sin(PI * sw))
			paw = tgt
		if front:
			var r: Array = ik2(b0, b1, b2, paw, false)
			var cp := pitch_of("chest")
			var curl := 0.0
			if s == reach_leg or (a == "purr" and w_loaf < 0.5):
				curl = 0.9 if s == reach_leg else 0.0
			pose(b2, Vector3(-(cp + float(r[0]) + float(r[1])) + curl, 0, 0))
		else:
			var fv := Vector3(0, -0.045, -0.01).rotated(Vector3.RIGHT, foot_pitch)
			var hock := paw - fv
			var r: Array = ik2(b0, b1, b2, hock, true)
			var pp := pitch_of("pelvis")
			pose(b2, Vector3(foot_pitch - pp - float(r[0]) - float(r[1]), 0, 0))

## The STORY lane's cat modes (story_cat.gd), mapped onto this body: call it
## every tick with the cat's `mode`; it acts only when the mode changes. For
## "hop" give the rise (hop_b.y - hop_a.y): up is a jump up, down a jump down.
var story_last := ""
func story_mode(m: String, rise := 0.0) -> void:
	if m == story_last:
		return
	story_last = m
	match m:
		"wall":
			set_pose("loaf"); set_mood("calm")
		"puff":
			set_pose("stand"); act("arch")
		"flee", "away", "home":
			set_pose("stand"); set_mood("scared")
		"back", "down":
			set_pose("stand"); act("jump_down")
		"up":
			set_pose("stand"); act("jump_up")
		"hop":
			set_pose("stand"); act("jump_up" if rise >= 0.0 else "jump_down")
		"rub":
			set_pose("stand"); set_mood("friendly"); act("rub")
		"follow", "to_step", "to_fish":
			set_pose("stand"); set_mood("friendly")
		"call":
			set_pose("sit"); set_mood("friendly"); act("call")
		"fussed":
			set_pose("sit"); set_mood("friendly"); act("purr", 8.0)
		"eat":
			set_pose("crouch"); set_mood("playful")
		_:
			set_pose("stand")

## For tests: the channel values as the body shows them now.
func shown() -> Dictionary:
	return sm.duplicate()

# ------------------------------------------------------------------ the far build (brief 137)
## Beyond 12 m from the lens: about 180 triangles in the coat's colours: the body (its bib white,
## a pointed coat's face, feet and tail dark), the head with its two pointed ears, four legs, the tail.
func _far_shapes(_level: int) -> void:
	var C: Dictionary = COATS[coat]
	var base: Color = C["base"]
	var white: Color = C["white"] if bool(C["bib"]) else base
	var dark: Color = C["dark"] if bool(C["points"]) else base
	var sock: Color = C["white"] if bool(C["socks"]) else dark
	paint = func(_p: Vector3, n: Vector3, c: Color, _tag: String) -> Color:
		return white if n.y < -0.55 or (n.z < -0.6 and n.y < 0.2) else c
	var rings := [[0.238, 0.237, 0.03, 0.034], [0.163, 0.228, 0.082, 0.088], [0.023, 0.219, 0.068, 0.077], [-0.117, 0.231, 0.075, 0.088], [-0.219, 0.253, 0.022, 0.032]]
	var path := []
	var rad := []
	var wts := []
	for r in rings:
		path.append(Vector3(0, r[1], r[0]))
		rad.append(Vector2(r[2], r[3]))
		wts.append(_bw(r[0]))
	tube(path, rad, wts, base, 5, true, true)
	paint = Callable()
	far_chain(["chest", "neck", "head"], [0.05, 0.045, 0.04], base, 3)
	far_ball("head", Vector3(0, 0, -0.01), Vector3(0.068, 0.06, 0.066), 5, 3, func(d): return dark if (d.z < -0.5 and bool(C["points"])) else (white if d.z < -0.6 and d.y < -0.2 else base))
	for e in ["l", "r"]:
		far_ball("ear_" + e, Vector3(0, 0.022, 0), Vector3(0.022, 0.032, 0.009), 3, 2, func(_d): return dark)
		far_chain(["fl0_" + e, "fl1_" + e, "fl2_" + e], [0.026, 0.02, 0.018], [base, sock, sock], 3, Vector3(0, -0.02, -0.01))
		far_chain(["hl0_" + e, "hl1_" + e, "hl2_" + e], [0.034, 0.022, 0.018], [base, base, sock], 3, Vector3(0, -0.028, 0.0))
	var tn := []
	for i in [0, 2, 4, 6]:
		tn.append("tail%d" % i)
	far_chain(tn, [0.02, 0.018, 0.016, 0.014], [base, base, dark, dark], 3, Vector3.ZERO, true)
