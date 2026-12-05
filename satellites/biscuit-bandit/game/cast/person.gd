class_name CastPerson
extends CastRig
## A PERSON (CAST lane): one skinned mesh built in code from a few numbers, on
## the cast's rig: 1 draw call plus its shadow (or a soft blob far away). The
## look is the cast's one look: big round heads (a face reads from six metres:
## big dark eyes, thick brows, a mouth that smiles, frowns, gasps and laughs),
## soft round bodies, plain strong colours, no outline.
##
## Made from a spec (every key optional):
##   height (m) 1.7 | build 0 slim .. 1 round | age "child" "grown" "old"
##   skin, hair, top, bottom, shoes, eyes (Color)
##   hair_style "short" "bun" "curly" "pony" "bald" | hat "" "cap" "sunhat" "beanie"
##   top_kind "shirt" "cardigan" "jacket" | bottom_kind "trousers" "skirt" "shorts"
##   glasses (bool), chain (bool), apron (Color or absent), bag "" "satchel" "handbag"
##   hand_r, hand_l "" "ball" "can" "letters" "cup" "sandwich" "pad" "trowel" | cheeks (bool)
##   hat_col, bag_col, cap_badge (bool)
## Driven like the cat (the contract in NOTES-cast.md): set_pose, set_mood,
## set_channels, act(name), the legs follow the node's own speed.

const MOODS := {
	"neutral":   {"smile": 0.12, "mouth_open": 0.0, "brow": 0.0, "worry": 0.0, "eye_open": 1.0, "eye_happy": 0.0},
	"kind":      {"smile": 0.6, "mouth_open": 0.0, "brow": 0.2, "worry": 0.0, "eye_open": 1.0, "eye_happy": 0.15},
	"happy":     {"smile": 0.95, "mouth_open": 0.15, "brow": 0.35, "worry": 0.0, "eye_open": 1.0, "eye_happy": 0.45},
	"cross":     {"smile": -0.75, "mouth_open": 0.0, "brow": -1.0, "worry": 0.0, "eye_open": 0.85, "eye_happy": 0.0},
	"worried":   {"smile": -0.35, "mouth_open": 0.0, "brow": 0.2, "worry": 1.0, "eye_open": 1.1, "eye_happy": 0.0},
	"surprised": {"smile": 0.0, "mouth_open": 0.55, "brow": 1.0, "worry": 0.0, "eye_open": 1.25, "eye_happy": 0.0},
	"nervous":   {"smile": -0.15, "mouth_open": 0.0, "brow": 0.1, "worry": 0.7, "eye_open": 1.15, "eye_happy": 0.0},
	"sleepy":    {"smile": 0.1, "mouth_open": 0.0, "brow": -0.1, "worry": 0.0, "eye_open": 0.45, "eye_happy": 0.0},
}
const ACTS := {"wave": 2.2, "point": 2.0, "tut": 2.2, "shoo": 2.0, "startle": 1.2, "laugh": 2.4, "eat": 2.6, "sip": 2.6,
	"pat": 3.0, "glance": 1.8, "bounce": 2.4, "water": 3.0, "shake_head": 2.6, "dig": 3.0}

var spec := {}
var role := ""                   # a resident's role ("old_lady" ...), "" for anyone
var signature_act := ""          # the one gesture that is theirs
var base_ch := {}                # the role's own standing channels (the shopkeeper's folded arms)
var mood := "neutral"
var pose_name := "stand"         # "stand" "sit" "kneel"
var gait := "auto"
var ch := {}
var act_name := ""
var act_t := 0.0
var act_len := 0.0
var act_count := {}
var act_at = null                # a world point for point / pat / water (Vector3 or null)
var gait_now := "stand"
var phase := 0.0
var sm := {}
var w_sit := 0.0
var w_kneel := 0.0
var idle := true
## Mood shows in how they stand (hands on hips, clasped, at the chest); false: arms at rest.
var stance_on := true
var _blink_t := 2.5
var _blink := 0.0
var _look := Vector2.ZERO
var _look_w := 0.0

# measures, set in _build from the spec
var H := 1.7
var s := 1.0
var hr := 0.13
var leg := 0.8
var thigh := 0.38
var shin := 0.36
var ankle := 0.06
var T := 0.59
var sw := 0.17
var hw := 0.09
var ua := 0.26
var fa := 0.24
var build := 0.3
var age := "grown"

func _init(sp := {}) -> void:
	spec = sp

func set_pose(p: String) -> void:
	pose_name = p

func set_mood(m: String) -> void:
	if MOODS.has(m):
		mood = m

func set_gait(g: String) -> void:
	gait = g

func set_channels(c: Dictionary) -> void:
	ch = c

## A gesture; `at` (a world point) aims point, pat and water. False for an unknown name.
func act(nm: String, seconds := 0.0, at = null) -> bool:
	if not ACTS.has(nm):
		return false
	act_name = nm
	act_t = 0.0
	act_len = seconds if seconds > 0.0 else float(ACTS[nm])
	act_at = at
	act_count[nm] = int(act_count.get(nm, 0)) + 1
	return true

func stop_act() -> void:
	act_name = ""

## The resident's own gesture (see CastResidents), aimed at `at` if it needs a point.
func signature(at = null) -> bool:
	return act(signature_act, 0.0, at) if signature_act != "" else false

func acting() -> String:
	return act_name

func act_k() -> float:
	return clampf(act_t / maxf(act_len, 0.01), 0.0, 1.0) if act_name != "" else -1.0

func blob_radius() -> float:
	return 0.32 * s * (1.0 + 0.3 * build)

func _aabb() -> AABB:
	return AABB(Vector3(-1.2, -0.2, -1.2), Vector3(2.4, 2.4, 2.4))

func _c(k: String, d: Color) -> Color:
	var v = spec.get(k, d)
	return v if v is Color else d

# ------------------------------------------------------------------ the shapes
func _build() -> void:
	age = str(spec.get("age", "grown"))
	H = float(spec.get("height", 1.15 if age == "child" else (1.6 if age == "old" else 1.72)))
	build = float(spec.get("build", 0.3))
	s = H / 1.7
	hr = (0.16 if age == "old" else 0.165) * s
	if age == "child":
		hr = 0.15
	var legk := 0.38 if age == "child" else (0.41 if age == "old" else 0.43)
	leg = H * legk
	ankle = 0.06 * s
	thigh = (leg - ankle) * 0.51
	shin = (leg - ankle) * 0.49
	var neck_l := 0.05 * s
	T = H - leg - neck_l - hr * 1.9
	sw = (0.165 + 0.05 * build) * s * (0.95 if age == "child" else 1.0)
	hw = (0.09 + 0.035 * build) * s
	ua = 0.29 * T / 0.59 * (1.0 if age != "child" else 1.05)
	fa = 0.26 * T / 0.59 * (1.0 if age != "child" else 1.05)
	# ---- bones
	bone("root", "", Vector3.ZERO)
	bone("hips", "root", Vector3(0, leg, 0))
	bone("spine", "hips", Vector3(0, T * 0.28, 0))
	bone("chest", "spine", Vector3(0, T * 0.34, 0))
	bone("neck", "chest", Vector3(0, T * 0.38, 0))
	bone("head", "neck", Vector3(0, neck_l + hr * 0.92, 0))
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("eye_" + e[0], "head", Vector3(sx * 0.36 * hr, 0.06 * hr, -0.83 * hr), Vector3(0, -sx * 0.25, 0))
		bone("iris_" + e[0], "eye_" + e[0], Vector3.ZERO)
		bone("brow_" + e[0], "head", Vector3(sx * 0.37 * hr, 0.42 * hr, -0.83 * hr), Vector3(0, -sx * 0.3, 0))
	bone("mouth_l", "head", Vector3(-0.3 * hr, -0.43 * hr, -0.82 * hr))
	bone("mouth_c", "head", Vector3(0, -0.46 * hr, -0.9 * hr))
	bone("mouth_r", "head", Vector3(0.3 * hr, -0.43 * hr, -0.82 * hr))
	bone("mouth_o", "head", Vector3(0, -0.47 * hr, -0.87 * hr))
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("arm0_" + e[0], "chest", Vector3(sx * sw, T * 0.32, 0))
		bone("arm1_" + e[0], "arm0_" + e[0], Vector3(0, -ua, 0))
		bone("hand_" + e[0], "arm1_" + e[0], Vector3(0, -fa, 0))
		bone("finger_" + e[0], "hand_" + e[0], Vector3(0, -0.055 * s, -0.012 * s))
		bone("leg0_" + e[0], "hips", Vector3(sx * hw, 0, 0))
		bone("leg1_" + e[0], "leg0_" + e[0], Vector3(0, -thigh, 0))
		bone("foot_" + e[0], "leg1_" + e[0], Vector3(0, -shin, 0))
	_shapes()

func _shapes() -> void:
	var skin := _c("skin", Color(0.94, 0.76, 0.62))
	var hair := _c("hair", Color(0.28, 0.18, 0.12))
	var top := _c("top", Color(0.3, 0.45, 0.7))
	var bottom := _c("bottom", Color(0.28, 0.3, 0.38))
	var shoes := _c("shoes", Color(0.2, 0.15, 0.12))
	var eyes := _c("eyes", Color(0.2, 0.12, 0.07))
	var lips := skin.lerp(Color(0.45, 0.12, 0.12), 0.75)
	var bottom_kind := str(spec.get("bottom_kind", "trousers"))
	var top_kind := str(spec.get("top_kind", "shirt"))
	var bk := build
	# ---- legs: thigh to knee to ankle; trousers to the ankle, a skirt or shorts show skin
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var x := sx * hw
		var lc := bottom if bottom_kind == "trousers" else skin
		var r0 := (0.088 + 0.03 * bk) * s
		var cols := [bottom, bottom, lc if bottom_kind != "skirt" else skin, lc, lc]
		if bottom_kind == "shorts":
			cols = [bottom, bottom, skin, skin, skin]
		tube([Vector3(x, leg + 0.02, 0), Vector3(x, leg - thigh * 0.45, 0), Vector3(x, leg - thigh, 0), Vector3(x, leg - thigh - shin * 0.5, 0), Vector3(x, ankle + 0.01, 0)],
			[r0, r0 * 0.82, r0 * 0.62, r0 * 0.55, r0 * 0.42],
			[["leg0_" + e[0], "leg0_" + e[0], 0.0], ["leg0_" + e[0], "leg0_" + e[0], 0.0], ["leg0_" + e[0], "leg1_" + e[0], 0.5], ["leg1_" + e[0], "leg1_" + e[0], 0.0], ["leg1_" + e[0], "foot_" + e[0], 0.5]],
			cols, 8, false, false)
		sph("foot_" + e[0], 0.064 * s, Vector3(0, -ankle * 0.4, -0.05 * s), shoes, Vector3(0.9, 0.65, 1.6), 7, 3)
	mark("legs")
	# ---- the body: hips to shoulders, round with build; the top over the bottom
	var rings := [[0.0, 0.85, 0.9, bottom], [0.12, 1.0, 1.0, bottom], [0.235, 1.0 + 0.1 * bk, 1.02 + 0.22 * bk, bottom], [0.265, 1.0 + 0.11 * bk, 1.03 + 0.24 * bk, top],
		[0.45, 0.97 + 0.15 * bk, 1.02 + 0.3 * bk, top], [0.66, 1.0 + 0.05 * bk, 0.98 + 0.12 * bk, top], [0.84, 0.98, 0.9, top], [0.95, 0.78, 0.72, top], [1.0, 0.45, 0.45, top]]
	if age == "old":
		rings[5][2] = float(rings[5][2]) + 0.14      # a soft round bosom or a round chest
	var path := []
	var rad := []
	var wts := []
	var cols2 := []
	var hy := leg
	for r in rings:
		var y: float = hy - 0.04 * s + float(r[0]) * (T + 0.04 * s)
		path.append(Vector3(0, y, 0.0))
		var wx := (0.165 + 0.05 * bk) * s * float(r[1])
		var wz := (0.115 + 0.045 * bk) * s * float(r[2])
		if float(r[0]) > 0.6:
			wx = maxf(wx, sw * float(r[1]) * 0.98)
		rad.append(Vector2(wx, wz))
		var yl := y - hy
		var w: Array
		if yl < T * 0.28:
			w = ["hips", "spine", clampf(yl / (T * 0.28), 0.0, 1.0)]
		elif yl < T * 0.62:
			w = ["spine", "chest", clampf((yl - T * 0.28) / (T * 0.34), 0.0, 1.0)]
		else:
			w = ["chest", "chest", 0.0]
		wts.append(w)
		cols2.append(r[3])
	tube(path, rad, wts, cols2, 10, true, true, Vector3(0, 0, -1))
	if bottom_kind == "skirt":
		cone("hips", (0.23 + 0.05 * bk) * s, thigh * 0.95, Vector3(0, -thigh * 0.95, 0), bottom, Vector3.ZERO, Vector3(1.0, 1.0, 0.85), 10, (0.17 + 0.05 * bk) * s)
	if top_kind == "cardigan":
		# an open cardigan: the blouse down the front, three buttons
		var fz := -(0.115 + 0.045 * bk) * s * (1.02 + 0.3 * bk) - 0.002
		boxm("spine", Vector3(0.055 * s, T * 0.46, 0.012), Vector3(0, T * 0.14, fz), top.lerp(Color(0.95, 0.9, 0.86), 0.7))
		for k in 3:
			sph("spine", 0.012 * s, Vector3(0.045 * s, T * (0.02 + 0.13 * k), fz - 0.004), top.darkened(0.45), Vector3(1, 1, 0.5), 4, 2)
	if top_kind == "jacket":
		boxm("chest", Vector3(0.025 * s, T * 0.5, 0.012), Vector3(0, -T * 0.1, -(0.115 + 0.045 * bk) * s * (1.0 + 0.2 * bk) - 0.002), top.darkened(0.35))
	if spec.has("apron"):
		var ac: Color = spec["apron"]
		var az := -(0.115 + 0.045 * bk) * s * (1.02 + 0.3 * bk) - 0.004
		boxm("spine", Vector3(0.3 * s * (1.0 + 0.3 * bk), T * 0.62, 0.014), Vector3(0, -T * 0.12, az), ac)
		boxm("chest", Vector3(0.22 * s, T * 0.3, 0.014), Vector3(0, T * 0.06, -(0.115 + 0.045 * bk) * s * (0.98 + 0.12 * bk) - 0.004), ac)
		boxm("spine", Vector3(0.14 * s, 0.08 * s, 0.01), Vector3(0, -T * 0.08, az - 0.008), ac.darkened(0.08))   # its pocket
	mark("body")
	# ---- arms: sleeves of the top to the wrist (shorts-and-shirt children show the forearm)
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var ax := sx * sw
		var ay := leg + T * 0.28 + T * 0.34 + T * 0.32
		var r0 := (0.06 + 0.02 * bk) * s
		var sleeve := top
		var fore := top if (top_kind != "shirt" or age == "old") else skin
		tube([Vector3(ax, ay + 0.02 * s, 0), Vector3(ax, ay - ua * 0.5, 0), Vector3(ax, ay - ua, 0), Vector3(ax, ay - ua - fa * 0.5, 0), Vector3(ax, ay - ua - fa + 0.01, 0)],
			[r0, r0 * 0.9, r0 * 0.78, r0 * 0.7, r0 * 0.6],
			[["arm0_" + e[0], "arm0_" + e[0], 0.0], ["arm0_" + e[0], "arm0_" + e[0], 0.0], ["arm0_" + e[0], "arm1_" + e[0], 0.5], ["arm1_" + e[0], "arm1_" + e[0], 0.0], ["arm1_" + e[0], "arm1_" + e[0], 0.0]],
			[sleeve, sleeve, sleeve if fore == top else skin, fore, fore], 8, false, false)
		sph("arm0_" + e[0], r0 * 1.12, Vector3(0, -0.01 * s, 0), sleeve, Vector3(1.0, 0.9, 1.0), 6, 3)    # a round shoulder
		sph("hand_" + e[0], 0.05 * s, Vector3(0, -0.035 * s, 0), skin, Vector3(0.85, 1.1, 0.7), 6, 4)
		sph("hand_" + e[0], 0.018 * s, Vector3(-sx * 0.03 * s, -0.022 * s, -0.012 * s), skin, Vector3(1, 1.4, 1), 4, 2)    # the thumb
		var fb: String = "finger_" + e[0]
		var fg := CapsuleMesh.new()
		fg.radius = 0.011 * s
		fg.height = 0.06 * s
		fg.radial_segments = 4
		fg.rings = 1
		prim(fb, fg, Transform3D(Basis(), Vector3(0, -0.02 * s, 0)), skin)
	mark("arms")
	# ---- the neck and the head
	tube([Vector3(0, leg + T * 0.94, 0), Vector3(0, leg + T + 0.05 * s, 0), Vector3(0, leg + T + 0.05 * s + hr * 0.4, 0)],
		[0.065 * s, 0.058 * s, 0.055 * s], [["chest", "chest", 0.0], ["neck", "neck", 0.0], ["head", "head", 0.0]], skin, 8, false, false)
	sph("head", hr, Vector3.ZERO, skin, Vector3(1.0, 1.04, 0.95), 12, 7)
	for sx in [-1.0, 1.0]:
		sph("head", 0.2 * hr, Vector3(sx * 0.97 * hr, -0.02 * hr, 0.02 * hr), skin.darkened(0.04), Vector3(0.6, 1.0, 0.85), 5, 3)    # ears
	sph("head", 0.17 * hr, Vector3(0, -0.15 * hr, -0.95 * hr), skin.darkened(0.06), Vector3(0.9, 1.0, 0.9), 6, 3)   # the nose
	if bool(spec.get("cheeks", age != "grown")):
		for sx in [-1.0, 1.0]:
			sph("head", 0.2 * hr, Vector3(sx * 0.5 * hr, -0.26 * hr, -0.76 * hr), skin.lerp(Color(0.95, 0.5, 0.48), 0.5), Vector3(1.0, 0.75, 0.45), 6, 3)
	mark("head")
	# ---- the face: big dark eyes with a white catch-light, thick brows, the mouth
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		sph("eye_" + e[0], 0.2 * hr, Vector3.ZERO, Color(0.98, 0.97, 0.94), Vector3(0.9, 1.1, 0.45), 7, 3)
		sph("iris_" + e[0], 0.155 * hr, Vector3(0, -0.01 * hr, -0.06 * hr), eyes, Vector3(0.9, 1.05, 0.4), 7, 3)
		sph("iris_" + e[0], 0.045 * hr, Vector3(0.05 * hr, 0.06 * hr, -0.12 * hr), Color(1, 1, 1), Vector3(1, 1, 0.5), 4, 2)
		var bc := hair.darkened(0.15) if age != "old" else Color(0.55, 0.52, 0.5)
		var cm := CapsuleMesh.new()
		cm.radius = 0.06 * hr
		cm.height = 0.5 * hr
		cm.radial_segments = 4
		cm.rings = 1
		prim("brow_" + e[0], cm, Transform3D(Basis(Vector3(0, 0, 1), PI * 0.5).scaled(Vector3(1, 1, 0.6)), Vector3.ZERO), bc)
	# the mouth: a soft dark line whose corners and middle move
	var hg: Transform3D = _rest_g[B["head"]]
	tube([hg * Vector3(-0.3 * hr, -0.43 * hr, -0.85 * hr), hg * Vector3(-0.15 * hr, -0.455 * hr, -0.9 * hr), hg * Vector3(0, -0.46 * hr, -0.92 * hr), hg * Vector3(0.15 * hr, -0.455 * hr, -0.9 * hr), hg * Vector3(0.3 * hr, -0.43 * hr, -0.85 * hr)],
		[0.06 * hr, 0.07 * hr, 0.072 * hr, 0.07 * hr, 0.06 * hr],
		[["mouth_l", "mouth_l", 0.0], ["mouth_l", "mouth_c", 0.5], ["mouth_c", "mouth_c", 0.0], ["mouth_c", "mouth_r", 0.5], ["mouth_r", "mouth_r", 0.0]],
		lips, 5, true, true, Vector3(0, 0, -1))
	# the open mouth (hidden when shut): dark, with the top teeth
	sph("mouth_o", 0.2 * hr, Vector3.ZERO, Color(0.28, 0.06, 0.07), Vector3(1.15, 0.85, 0.3), 7, 3)
	boxm("mouth_o", Vector3(0.24 * hr, 0.06 * hr, 0.04 * hr), Vector3(0, 0.11 * hr, -0.04 * hr), Color(0.98, 0.97, 0.93))
	mark("face")
	# ---- hair and hats
	var style := str(spec.get("hair_style", "short"))
	var hat := str(spec.get("hat", ""))
	if style != "bald" and hat != "beanie":
		sph("head", hr * 0.96, Vector3(0, 0.2 * hr, 0.16 * hr), hair, Vector3(1.06, 1.0, 1.0), 10, 6)
	match style:
		"short":
			sph("head", hr * 0.42, Vector3(0.12 * hr, 0.66 * hr, -0.5 * hr), hair, Vector3(1.6, 0.6, 1.0), 8, 4, Vector3(0.3, 0, -0.15))
		"bun":
			sph("head", hr * 0.4, Vector3(0, 0.78 * hr, 0.5 * hr), hair, Vector3.ONE, 7, 4)
			for sx in [-1.0, 1.0]:
				sph("head", hr * 0.3, Vector3(sx * 0.78 * hr, 0.3 * hr, -0.15 * hr), hair, Vector3(0.7, 1.0, 1.0), 5, 3)
		"curly":
			for k in 5:
				var a := TAU * (k + 0.5) / 5.0
				sph("head", hr * 0.38, Vector3(cos(a) * 0.8 * hr, 0.5 * hr + sin(a * 2.0) * 0.1 * hr, sin(a) * 0.55 * hr + 0.22 * hr), hair, Vector3.ONE, 6, 3)
		"pony":
			tube([Vector3(0, leg + T + 0.05 * s + hr * 0.92 + hr * 0.55, hr * 0.85), Vector3(0, leg + T + 0.05 * s + hr * 0.92 + hr * 0.1, hr * 1.15), Vector3(0, leg + T + 0.05 * s + hr * 0.92 - hr * 0.45, hr * 1.1)],
				[hr * 0.24, hr * 0.22, hr * 0.14], [["head", "head", 0.0], ["head", "head", 0.0], ["head", "head", 0.0]], hair, 6, false, true, Vector3(0, 0, -1))
		"bald":
			for sx in [-1.0, 1.0]:
				sph("head", hr * 0.32, Vector3(sx * 0.82 * hr, 0.05 * hr, 0.35 * hr), hair, Vector3(0.6, 1.0, 1.4), 6, 4)
	var hc := _c("hat_col", Color(0.2, 0.25, 0.45))
	match hat:
		"cap":
			cone("head", hr * 1.04, hr * 0.6, Vector3(0, 0.5 * hr, 0.05 * hr), hc, Vector3(-0.12, 0, 0), Vector3(1, 1, 1.02), 12, hr * 0.95)
			cone("head", hr * 0.62, hr * 0.05, Vector3(0, 0.6 * hr, -0.78 * hr), hc.darkened(0.3), Vector3(-0.2, 0, 0), Vector3(1.0, 1.0, 0.75), 10, hr * 0.62)
			if bool(spec.get("cap_badge", false)):
				sph("head", hr * 0.12, Vector3(0, 0.78 * hr, -0.9 * hr), Color(0.95, 0.78, 0.25), Vector3(1, 1, 0.4), 5, 3)
		"sunhat":
			cone("head", hr * 1.9, hr * 0.04, Vector3(0, 0.55 * hr, 0.05 * hr), hc, Vector3(-0.08, 0, 0), Vector3.ONE, 14, hr * 1.85)
			cone("head", hr * 0.98, hr * 0.6, Vector3(0, 0.55 * hr, 0.08 * hr), hc, Vector3(-0.08, 0, 0), Vector3.ONE, 12, hr * 0.85)
			cone("head", hr * 0.97, hr * 0.12, Vector3(0, 0.6 * hr, 0.08 * hr), hc.darkened(0.35), Vector3(-0.08, 0, 0), Vector3.ONE, 12, hr * 0.96)
		"beanie":
			sph("head", hr * 1.03, Vector3(0, 0.28 * hr, 0.08 * hr), hc, Vector3(1.0, 0.85, 1.0), 12, 6)
			sph("head", hr * 0.22, Vector3(0, 1.08 * hr, 0.1 * hr), hc.lightened(0.3), Vector3.ONE, 6, 3)
	mark("hair")
	# ---- glasses (and their chain), a bag, things in the hands
	if bool(spec.get("glasses", false)):
		var gc := Color(0.35, 0.28, 0.22)
		for sx in [-1.0, 1.0]:
			var c := Vector3(sx * 0.36 * hr, 0.05 * hr, -0.9 * hr)
			var ring := []
			var rr := []
			var ww := []
			for k in 7:
				var a := TAU * k / 6.0
				ring.append(Vector3(c.x + cos(a) * 0.25 * hr, c.y + sin(a) * 0.22 * hr, c.z - 0.02 * hr + absf(cos(a)) * 0.04 * hr))
				rr.append(0.028 * hr)
				ww.append(["head", "head", 0.0])
			_rel_tube("head", ring, rr, gc)
		strand("head", Vector3(-0.11 * hr, 0.07 * hr, -0.96 * hr), Vector3(0.11 * hr, 0.07 * hr, -0.96 * hr), 0.025 * hr, gc)
		if bool(spec.get("chain", false)):
			for sx in [-1.0, 1.0]:
				strand("head", Vector3(sx * 0.62 * hr, 0.05 * hr, -0.78 * hr), Vector3(sx * 0.35 * hr, -1.35 * hr, -0.55 * hr), 0.03 * hr, Color(0.85, 0.7, 0.3))
	var bag := str(spec.get("bag", ""))
	var bc2 := _c("bag_col", Color(0.45, 0.28, 0.14))
	if bag == "satchel":
		boxm("hips", Vector3(0.09 * s, 0.24 * s, 0.3 * s), Vector3(0.2 * s * (1.0 + 0.3 * build) + 0.05 * s, 0.02 * s, 0.02 * s), bc2)
		boxm("hips", Vector3(0.095 * s, 0.1 * s, 0.31 * s), Vector3(0.2 * s * (1.0 + 0.3 * build) + 0.05 * s, 0.1 * s, 0.02 * s), bc2.darkened(0.25))
		# the strap, across the chest from the left shoulder
		var a2 := Vector3(-sw * 0.8, T * 0.32, -0.02 * s)
		var b2 := Vector3(sw * 0.9, -T * 0.45, -0.13 * s * (1.0 + 0.3 * build))
		var m := (a2 + b2) * 0.5
		var d := b2 - a2
		boxm("chest", Vector3(0.05 * s, d.length(), 0.012), m + Vector3(0, 0, -0.1 * s * (1.0 + 0.25 * build)), bc2.darkened(0.15), Vector3(0, 0, atan2(d.x, -d.y)))
	elif bag == "handbag":
		boxm("hand_l", Vector3(0.18 * s, 0.13 * s, 0.07 * s), Vector3(0, -0.16 * s, 0), bc2)
		strand("hand_l", Vector3(-0.06 * s, -0.1 * s, 0), Vector3(0, -0.01 * s, 0), 0.008 * s, bc2.darkened(0.3))
		strand("hand_l", Vector3(0.06 * s, -0.1 * s, 0), Vector3(0, -0.01 * s, 0), 0.008 * s, bc2.darkened(0.3))
	for e in [["r", "hand_r"], ["l", "hand_l"]]:
		_item("hand_" + e[0], str(spec.get(e[1], "")))
	mark("things")

## A closed loop tube (glasses' rims) on one bone.
func _rel_tube(bn: String, ring: Array, rr: Array, col: Color) -> void:
	var g: Transform3D = _rest_g[B[bn]]
	var p := []
	var w := []
	for q in ring:
		p.append(g * (q as Vector3))
		w.append([bn, bn, 0.0])
	tube(p, rr, w, col, 4, false, false, Vector3(0, 0, -1))

func _item(hb: String, it: String) -> void:
	var y := -0.07 * s
	match it:
		"ball":
			sph(hb, 0.1 * s, Vector3(0, y - 0.07 * s, -0.04 * s), Color(0.9, 0.2, 0.2), Vector3.ONE, 9, 5)
			sph(hb, 0.101 * s, Vector3(0, y - 0.07 * s, -0.04 * s), Color(0.98, 0.9, 0.3), Vector3(1.0, 0.22, 1.0), 9, 2)
		"can":
			var gc := Color(0.25, 0.55, 0.35)
			cone(hb, 0.075 * s, 0.15 * s, Vector3(0, y - 0.2 * s, 0.0), gc, Vector3.ZERO, Vector3.ONE, 10, 0.065 * s)
			cone(hb, 0.016 * s, 0.22 * s, Vector3(0, y - 0.16 * s, -0.05 * s), gc, Vector3(-1.0, 0, 0), Vector3.ONE, 5, 0.012 * s)
			sph(hb, 0.03 * s, Vector3(0, y - 0.04 * s, -0.24 * s), gc.darkened(0.2), Vector3(1, 1, 0.5), 6, 3)
			boxm(hb, Vector3(0.02 * s, 0.1 * s, 0.03 * s), Vector3(0, y - 0.01 * s, 0.03 * s), gc.darkened(0.25))
		"letters":
			boxm(hb, Vector3(0.03 * s, 0.13 * s, 0.17 * s), Vector3(0, y - 0.04 * s, -0.03 * s), Color(0.97, 0.95, 0.88))
			boxm(hb, Vector3(0.033 * s, 0.135 * s, 0.025 * s), Vector3(0, y - 0.04 * s, -0.03 * s), Color(0.85, 0.2, 0.2))
		"cup":
			cone(hb, 0.04 * s, 0.07 * s, Vector3(0, y - 0.02 * s, -0.05 * s), Color(0.95, 0.95, 0.98), Vector3.ZERO, Vector3.ONE, 8, 0.046 * s)
			cone(hb, 0.07 * s, 0.01 * s, Vector3(0, y - 0.03 * s, -0.05 * s), Color(0.6, 0.75, 0.9), Vector3.ZERO, Vector3.ONE, 8, 0.07 * s)
		"sandwich":
			boxm(hb, Vector3(0.12 * s, 0.025 * s, 0.1 * s), Vector3(0, y - 0.01 * s, -0.06 * s), Color(0.93, 0.8, 0.55))
			boxm(hb, Vector3(0.125 * s, 0.015 * s, 0.105 * s), Vector3(0, y + 0.01 * s, -0.06 * s), Color(0.45, 0.7, 0.3))
			boxm(hb, Vector3(0.12 * s, 0.025 * s, 0.1 * s), Vector3(0, y + 0.03 * s, -0.06 * s), Color(0.93, 0.8, 0.55))
		"pad":
			boxm(hb, Vector3(0.05 * s, 0.32 * s, 0.22 * s), Vector3(0, y - 0.12 * s, 0.0), Color(0.35, 0.6, 0.3))
		"trowel":
			boxm(hb, Vector3(0.03 * s, 0.09 * s, 0.03 * s), Vector3(0, y + 0.02 * s, 0), Color(0.5, 0.32, 0.18))
			boxm(hb, Vector3(0.06 * s, 0.1 * s, 0.008 * s), Vector3(0, y - 0.08 * s, -0.01 * s), Color(0.72, 0.74, 0.78))

# ------------------------------------------------------------------ the pose
func _cv(k: String) -> float:
	if ch.has(k):
		return float(ch[k])
	if base_ch.has(k):
		return float(base_ch[k])
	return float((MOODS[mood] as Dictionary).get(k, 0.0))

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
	var a := act_name
	var k := act_k()
	var spd := speed
	var g := gait
	if g == "auto":
		g = "stand" if spd < 0.1 else ("walk" if spd < 2.2 else "run")
	gait_now = g
	var moving := g != "stand"
	# ---- the face's wishes: the mood, the owner's channels, the act's
	var tg := {}
	for key in MOODS["neutral"]:
		tg[key] = _cv(key)
	var carry := _cv("carry")
	var fold := _cv("fold")
	var shake := 0.0
	match a:
		"laugh":
			tg["smile"] = 1.0; tg["mouth_open"] = 0.55 + 0.35 * absf(sin(act_t * 9.0)); tg["eye_happy"] = 1.0; tg["brow"] = 0.5
		"startle":
			tg["mouth_open"] = 0.75 * (1.0 - _ss(0.6, 1.0, k)); tg["brow"] = 1.0; tg["eye_open"] = 1.3; tg["smile"] = 0.0; tg["worry"] = 0.0
		"tut":
			tg["smile"] = -0.7; tg["brow"] = -0.8; tg["eye_open"] = 0.9
		"shoo":
			tg["smile"] = -0.5; tg["brow"] = -0.9; tg["mouth_open"] = 0.3 * absf(sin(act_t * 4.0))
		"wave", "pat":
			tg["smile"] = maxf(tg["smile"], 0.85); tg["eye_happy"] = maxf(tg["eye_happy"], 0.35); tg["brow"] = maxf(tg["brow"], 0.3)
		"eat", "sip":
			var bite := _ss(0.2, 0.3, fmod(k * 2.0, 1.0)) * (1.0 - _ss(0.45, 0.6, fmod(k * 2.0, 1.0)))
			tg["mouth_open"] = 0.35 * bite + 0.15 * absf(sin(act_t * 10.0)) * (1.0 - bite) * float(a == "eat")
			tg["eye_happy"] = 0.3; tg["smile"] = maxf(tg["smile"], 0.3)
		"glance":
			tg["eye_open"] = 1.3; tg["worry"] = 1.0; tg["smile"] = -0.3
		"shake_head":
			tg["smile"] = -0.25; tg["brow"] = -0.3; tg["eye_open"] = 0.75
			shake = sin(act_t * 3.6) * 0.32 * (1.0 - _ss(0.85, 1.0, k))
			fold = maxf(fold, 1.0)
		"bounce":
			tg["smile"] = 1.0; tg["eye_happy"] = 0.5; tg["mouth_open"] = 0.25
		"point":
			tg["brow"] = maxf(tg["brow"], 0.4); tg["mouth_open"] = 0.2
	var smile := _sm("smile", tg["smile"], 8.0, dt)
	var mo := _sm("mouth_open", tg["mouth_open"], 14.0, dt)
	var brow := _sm("brow", tg["brow"], 8.0, dt)
	var worry := _sm("worry", tg["worry"], 8.0, dt)
	var eo := _sm("eye_open", tg["eye_open"], 10.0, dt)
	var happy := _sm("eye_happy", tg["eye_happy"], 8.0, dt)
	carry = _sm("carry", carry, 6.0, dt)
	fold = _sm("fold", fold, 5.0, dt)
	# ---- poses
	w_sit = lerpf(w_sit, 1.0 if (pose_name == "sit" and not moving) else 0.0, minf(1.0, dt * 5.0))
	w_kneel = lerpf(w_kneel, 1.0 if ((pose_name == "kneel" or a == "dig") and not moving) else 0.0, minf(1.0, dt * 4.0))
	# ---- blinks
	_blink_t -= dt if idle else 0.0
	if _blink_t <= 0.0:
		_blink_t = randf_range(2.0, 5.0)
		_blink = 1.0
	_blink = maxf(0.0, _blink - dt * 7.0)
	var blink := maxf(sin(PI * _blink) if _blink > 0.0 else 0.0, _cv("blink"))
	reset_pose()
	var old := age == "old"
	var root_y := 0.0
	var hip_p := 0.0
	var sp_p := -0.08 if old else 0.0
	var ch_p := -0.12 if old else 0.0
	var ch_r := 0.0
	var ch_y := 0.0
	var nk_p := 0.1 if old else 0.0
	var hd_p := 0.0
	var hd_y := 0.0
	var hd_r := 0.0
	var legs := [[0.0, 0.0, 0.0], [0.0, 0.0, 0.0]]      # [thigh, knee, foot] per side
	var arms := [[0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0]]   # [fwd, out, twist, elbow, hand twist]
	var finger := [0.0, 0.0]
	var pour := 0.0
	var chest_up := 0.0
	# rest: arms a little out and the elbows soft
	for i in 2:
		arms[i][1] = 0.1
		arms[i][3] = 0.15
	if moving:
		var stride := (1.25 if g == "walk" else 2.4) * s * (0.75 if old else 1.0)
		phase = fmod(phase + dt * maxf(spd, 0.4) / stride, 1.0)
		var th := TAU * phase
		var amp := (0.42 if g == "walk" else 0.75) * (0.75 if old else 1.0)
		for i in 2:
			var sgn := 1.0 if i == 0 else -1.0
			var sv := sin(th) * sgn
			legs[i][0] = amp * sv
			legs[i][1] = -(0.75 if g == "walk" else 1.4) * maxf(0.0, sin(th * sgn + (0.0 if i == 0 else PI) + 1.3))
			arms[i][0] = -0.5 * amp * sv
			arms[i][3] += 0.2 + (0.6 if g == "run" else 0.0)
		root_y += 0.025 * s * absf(cos(th)) - 0.02 * s
		ch_y += 0.08 * sin(th)
		if g == "run":
			sp_p -= 0.15
	# sit: on a seat at hip height `seat` (m, default knee height)
	var seat := float(ch.get("seat", (thigh * 0.0 + shin + ankle) * 1.02))
	if w_sit > 0.001:
		root_y += (seat - leg) * w_sit
		for i in 2:
			legs[i][0] += 1.5 * w_sit
			legs[i][1] += -1.5 * w_sit
			arms[i][0] += 0.35 * w_sit
			arms[i][3] += 0.9 * w_sit
	if w_kneel > 0.001:
		root_y += (0.06 * s - shin - ankle) * w_kneel
		for i in 2:
			legs[i][0] += 0.1 * w_kneel
			legs[i][1] += -1.5 * w_kneel
			legs[i][2] += 0.9 * w_kneel
		sp_p += -0.3 * w_kneel
	# ---- the acts' bodies
	var reach = null                 # [side, world target]
	match a:
		"wave":
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.88, 1.0, k))
			arms[1][1] += 2.5 * up
			arms[1][0] += 0.2 * up
			arms[1][3] += 0.4 * up
			arms[1][2] += 0.45 * sin(act_t * 8.0) * up
			hd_r += 0.08 * up
		"point":
			var up := _ss(0.0, 0.15, k) * (1.0 - _ss(0.85, 1.0, k))
			finger[1] = up
			if act_at is Vector3:
				var av := aim("arm0_r", act_at)
				arms[1][0] += clampf(PI * 0.5 + av.y, 0.0, 2.6) * up
				arms[1][1] += clampf(-av.x, -0.6, 1.3) * up
				arms[1][3] = lerpf(arms[1][3], 0.05, up)
				_look_at_point(act_at)
			else:
				arms[1][0] += 1.4 * up
				arms[1][3] = lerpf(arms[1][3], 0.05, up)
		"tut":
			var up := _ss(0.0, 0.15, k) * (1.0 - _ss(0.85, 1.0, k))
			finger[1] = up
			arms[1][0] += 0.45 * up
			arms[1][1] += -0.05 * up
			arms[1][3] += 1.9 * up
			arms[1][2] += 0.45 * sin(act_t * 11.0) * up
			hd_y += 0.1 * sin(act_t * 5.5) * up
			hd_p += -0.08 * up
			sp_p += -0.05 * up
		"shoo":
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.88, 1.0, k))
			for i in 2:
				arms[i][0] += (0.9 + 0.5 * maxf(0.0, sin(act_t * 10.0 + i * 0.6))) * up
				arms[i][3] += (0.25 + 0.6 * maxf(0.0, sin(act_t * 10.0 + 1.2 + i * 0.6))) * up
			sp_p += 0.06 * up
			hd_p += -0.1 * up
		"startle":
			var jump := sin(PI * clampf(k / 0.25, 0.0, 1.0))
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.6, 1.0, k))
			root_y += 0.06 * s * jump
			sp_p += 0.18 * up
			hd_p += 0.12 * up
			for i in 2:
				arms[i][0] += 1.0 * up
				arms[i][1] += 0.5 * up
				arms[i][3] += 1.5 * up
		"laugh":
			var big := float(spec.get("laugh_whole", 0.0))
			var up := _ss(0.0, 0.1, k) * (1.0 - _ss(0.85, 1.0, k))
			var bob := absf(sin(act_t * 9.0))
			chest_up += (0.012 + 0.02 * big) * s * bob * up
			hd_p += (0.25 - 0.45 * big * _ss(0.3, 0.6, k)) * up
			sp_p += -0.35 * big * _ss(0.3, 0.6, k) * up
			root_y += -0.04 * big * s * bob * up
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				arms[i][0] += 0.3 * up
				arms[i][1] += (-0.1 + 0.15 * bob) * up
				arms[i][3] += 1.45 * up
				arms[i][4] += 0.9 * sx * up          # both hands on the belly
			if big > 0.0:
				arms[1][0] += 0.35 * up        # one hand up to her chest
				arms[1][3] += 0.35 * up
			legs[0][1] += -0.15 * big * bob * up
			legs[1][1] += -0.15 * big * bob * up
			legs[0][0] += 0.08 * big * bob * up
			legs[1][0] += 0.08 * big * bob * up
		"eat", "sip":
			var hb := fmod(k * 2.0, 1.0)
			var up := _ss(0.05, 0.25, hb) * (1.0 - _ss(0.6, 0.85, hb))
			reach = ["r", null, up]
			arms[0][0] += 0.35
			arms[0][3] += 1.2
		"pat":
			var down := _ss(0.0, 0.25, k) * (1.0 - _ss(0.82, 1.0, k))
			sp_p += -0.55 * down
			ch_p += -0.25 * down
			root_y += -0.12 * s * down
			for i in 2:
				legs[i][0] += 0.55 * down
				legs[i][1] += -0.95 * down
				legs[i][2] += 0.4 * down
			nk_p += 0.25 * down
			reach = ["r", act_at if act_at is Vector3 else to_global(Vector3(0.12 * s, 0.42 * s, -0.55 * s)), down]
		"glance":
			var turn := _ss(0.0, 0.2, k) * (1.0 - _ss(0.7, 0.95, k))
			hd_y += -1.15 * turn
			ch_y += -0.4 * turn
			sp_p += -0.1 * turn
			for i in 2:
				arms[i][3] += 0.4 * turn
			arms[0][0] += 0.25 * turn
		"bounce":
			var b := absf(sin(act_t * 7.0))
			root_y += 0.045 * s * b
			for i in 2:
				legs[i][2] += -0.45 * b
				arms[i][1] += 0.25 * b
			hd_r += 0.06 * sin(act_t * 3.5)
		"water":
			var up := _ss(0.0, 0.2, k) * (1.0 - _ss(0.85, 1.0, k))
			arms[1][0] += 1.05 * up
			arms[1][3] += 0.2 * up
			pour = _ss(0.25, 0.4, k) * (1.0 - _ss(0.75, 0.9, k))
			sp_p += -0.12 * up
			nk_p += 0.25 * up
		"dig":
			var up := _ss(0.0, 0.2, k) * (1.0 - _ss(0.85, 1.0, k))
			arms[1][0] += (1.0 + 0.35 * sin(act_t * 6.0)) * up
			arms[1][3] += (0.6 + 0.3 * sin(act_t * 6.0 + 1.0)) * up
			arms[0][0] += 0.8 * up
			arms[0][3] += 0.4 * up
			nk_p += 0.35 * up
	# a standing posture by mood, so kind and cross read from a distance with no
	# gesture playing: cross, hands on the hips and the chin up; kind or happy,
	# hands clasped in front and the head on one side; worried or nervous, hands
	# together at the chest, the shoulders up. Off while acting, moving, sitting,
	# kneeling, folding or carrying (and the clasp only with empty hands).
	var empty := str(spec.get("hand_r", "")) == "" and str(spec.get("hand_l", "")) == "" and str(spec.get("bag", "")) != "handbag"
	var busy := a != "" or moving or w_sit > 0.5 or w_kneel > 0.5 or fold > 0.3 or carry > 0.3
	var st := _sm("stance", 0.0 if (busy or not stance_on) else 1.0, 5.0, dt)
	if st > 0.001:
		for i in 2:
			var sx := -1.0 if i == 0 else 1.0
			match mood:
				"cross":
					arms[i][0] += -0.22 * st
					arms[i][1] += 0.62 * st
					arms[i][3] += 1.35 * st
					arms[i][4] += 1.3 * sx * st
				"kind", "happy":
					if empty:
						arms[i][0] += 0.3 * st
						arms[i][1] += -0.12 * st
						arms[i][3] += 1.0 * st
						arms[i][4] += 0.95 * sx * st
				"worried", "nervous":
					if empty:
						arms[i][0] += 0.42 * st
						arms[i][3] += 1.7 * st
						arms[i][4] += 1.1 * sx * st
		match mood:
			"cross":
				hd_p += 0.08 * st
				sp_p += 0.05 * st
			"kind", "happy":
				hd_r += 0.1 * st
			"worried", "nervous":
				chest_up += 0.015 * s * st
				hd_p += -0.08 * st
	# folded arms (the shopkeeper) and carrying
	if fold > 0.001:
		for i in 2:
			var sx := -1.0 if i == 0 else 1.0
			arms[i][0] = lerpf(arms[i][0], 0.32, fold)
			arms[i][1] = lerpf(arms[i][1], -0.12, fold)
			arms[i][3] = lerpf(arms[i][3], 1.75, fold)
			arms[i][4] = lerpf(arms[i][4], 1.25 * sx, fold)
	if carry > 0.001:
		for i in 2:
			arms[i][0] = lerpf(arms[i][0], 0.35, carry)
			arms[i][1] = lerpf(arms[i][1], -0.05, carry)
			arms[i][3] = lerpf(arms[i][3], 1.25, carry)
	# ---- write the spine and the head
	pose("root", Vector3.ZERO, Vector3(0, root_y, 0))
	pose("hips", Vector3(hip_p, ch_y * 0.5, 0))
	pose("spine", Vector3(sp_p, 0, 0))
	pose("chest", Vector3(ch_p, -ch_y + ch_y * 0.5, ch_r), Vector3(0, chest_up, 0))
	_compute()
	var look_on := ch.has("look") and ch["look"] is Vector3
	if look_on:
		_look_at_point(ch["look"])
	_look_w = lerpf(_look_w, 1.0 if (look_on or (a == "point" and act_at is Vector3)) else 0.0, minf(1.0, dt * 4.0))
	var ly := _look.x * _look_w
	var lp := _look.y * _look_w
	pose("neck", Vector3(nk_p + lp * 0.35, ly * 0.35 + hd_y * 0.3, 0))
	pose("head", Vector3(hd_p + lp * 0.65 + (0.02 * sin(t * 0.8) if idle else 0.0), ly * 0.65 + hd_y * 0.7 + shake, hd_r))
	# the face
	var hap := happy
	var open_y := clampf(eo * (1.0 - 0.92 * blink) * (1.0 - 0.72 * hap), 0.05, 1.4)
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		pose("eye_" + e[0], Vector3.ZERO, Vector3(0, 0.03 * hr * hap, 0), Vector3(1.0, open_y, 1.0))
		pose("iris_" + e[0], Vector3.ZERO, Vector3(clampf(-ly * 0.03, -0.03, 0.03) * hr, clampf(lp * 0.03, -0.03, 0.03) * hr, 0))
		# brows: up when raised or glad, the inner ends down when cross, up when worried
		pose("brow_" + e[0], Vector3(0, 0, sx * 0.4 * maxf(-brow, 0.0) - sx * 0.35 * worry), Vector3(0, hr * (0.12 * maxf(brow, 0.0) - 0.06 * maxf(-brow, 0.0) + 0.05 * worry), 0))
	# the mouth: corners up (smile) or down (frown), the middle drops as it opens
	var cy := 0.13 * hr * smile
	var cx := 0.05 * hr * maxf(smile, 0.0) - 0.07 * hr * mo * (1.0 - maxf(smile, 0.0))
	pose("mouth_l", Vector3.ZERO, Vector3(-cx, cy + 0.04 * hr * mo, 0))
	pose("mouth_r", Vector3.ZERO, Vector3(cx, cy + 0.04 * hr * mo, 0))
	pose("mouth_c", Vector3.ZERO, Vector3(0, -0.04 * hr * maxf(smile, 0.0) - 0.2 * hr * mo + 0.02 * hr * maxf(-smile, 0.0), 0))
	var ow := 0.04 + 0.96 * mo
	pose("mouth_o", Vector3.ZERO, Vector3(0, -0.06 * hr * mo, 0), Vector3(ow * (1.0 + 0.35 * maxf(smile, 0.0)), ow, 1.0))
	# ---- the arms and the legs
	for i in 2:
		var e := "l" if i == 0 else "r"
		var sx := -1.0 if i == 0 else 1.0
		var A: Array = arms[i]
		pose("arm0_" + e, Vector3(float(A[0]), float(A[2]) * 0.0, sx * float(A[1])))
		pose("arm1_" + e, Vector3(float(A[3]), float(A[4]), sx * float(A[2]) * 0.6))
		pose("hand_" + e, Vector3(-0.9 * pour * float(i == 1), 0, sx * float(A[2]) * 0.4))
		pose("finger_" + e, Vector3(0.3 * (1.0 - finger[i]), 0, 0), Vector3.ZERO, Vector3.ONE * maxf(0.001, finger[i]))
		var L: Array = legs[i]
		pose("leg0_" + e, Vector3(float(L[0]), 0, sx * 0.02))
		pose("leg1_" + e, Vector3(float(L[1]), 0, 0))
		pose("foot_" + e, Vector3(float(L[2]) - float(L[0]) - float(L[1]) - (sp_p * 0.0), 0, 0))
	if reach != null and float(reach[2]) > 0.001:
		_compute()
		var e: String = reach[0]
		var tgt: Vector3
		if reach[1] is Vector3:
			tgt = global_transform.affine_inverse() * (reach[1] as Vector3)
			tgt.y += 0.03 * sin(t * 9.0) * float(reach[2])
		else:
			tgt = (_G[B["head"]] as Transform3D) * Vector3(0.05 * hr, -0.55 * hr, -1.35 * hr)
		var hand_now: Vector3 = (_G[B["hand_" + e]] as Transform3D).origin
		ik2("arm0_" + e, "arm1_" + e, "hand_" + e, hand_now.lerp(tgt, float(reach[2])), false, (0.35 if e == "r" else -0.35) * float(reach[2]) * (0.0 if reach[1] is Vector3 else 1.0))
	_compute()

func _look_at_point(p: Vector3) -> void:
	var av := aim("neck", p)
	var want := Vector2(clampf(av.x, -1.2, 1.2), clampf(av.y, -0.7, 0.6))
	_look = _look.lerp(want, 0.15)

func shown() -> Dictionary:
	return sm.duplicate()
