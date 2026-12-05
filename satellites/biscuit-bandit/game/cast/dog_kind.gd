class_name CastDog
extends CastRig
## OTHER DOGS (CAST lane): a cheap dog on the cast's rig, one skinned mesh, one draw
## call plus its shadow, under 3,000 triangles (the dog herself is 8,000 to 10,000).
## KINDS are data over one body, so more kinds of dog cost a table entry:
##   "puppy"   the child's puppy (the book's 3.7): all paws and ears, a big head, a
##             tricolour coat (white, a black saddle, tan ears and face), never ginger
##   "scruffy" the scruffy dog next door, made cheap: a wiry pepper-grey terrier with
##             tan legs, a beard and bushy brows, folded ears, a red collar
## No brain: move the node; the legs walk, trot or bound by themselves from its speed.
##   set_mood(m)          "happy" "excited" "calm" "sad" "sleepy"
##   set_pose(p)          "stand" "sit" "lie"
##   set_channels(dict)   ear_l, ear_r, tail_wag, tail_up, look, mouth, tongue, blink, crouch, head_tilt, bow
##   act(name, s, at)     "bounce" "tumble" "bow" "tug" "sit" "yap" "spin" "shake"
##   mouth_socket()       a node in the mouth (a rope, a slipper)
## Local -Z is forward, the paws at y = 0.

signal hello_answered(answer: String)
signal yapped()

const KINDS := {
	"puppy": {"withers": 0.22, "body_len": 0.2, "chest_r": 0.088, "rump_r": 0.08, "neck_len": 0.045, "head_r": 0.076,
		"muzzle_len": 0.048, "muzzle_r": 0.032, "ear_len": 0.12, "ear_w": 0.065, "ears": "drop", "leg_r": 0.027, "paw_r": 0.036,
		"tail_len": 0.1, "tail_r": 0.016, "eye_r": 0.018, "coat": Color(0.97, 0.95, 0.9), "saddle": Color(0.12, 0.1, 0.09),
		"tan": Color(0.72, 0.45, 0.22), "nose": Color(0.1, 0.08, 0.08), "collar": Color(0.25, 0.65, 0.35), "wire": false, "bounce": 1.0},
	"scruffy": {"withers": 0.31, "body_len": 0.32, "chest_r": 0.1, "rump_r": 0.088, "neck_len": 0.07, "head_r": 0.066,
		"muzzle_len": 0.08, "muzzle_r": 0.036, "ear_len": 0.06, "ear_w": 0.048, "ears": "fold", "leg_r": 0.025, "paw_r": 0.03,
		"tail_len": 0.14, "tail_r": 0.018, "eye_r": 0.013, "coat": Color(0.45, 0.45, 0.46), "saddle": Color(0.24, 0.24, 0.26),
		"tan": Color(0.62, 0.48, 0.34), "nose": Color(0.08, 0.07, 0.07), "collar": Color(0.85, 0.16, 0.18), "wire": true, "bounce": 0.4},
}
const MOODS := {
	"happy":   {"ear_l": 0.15, "ear_r": 0.15, "tail_wag": 0.7, "tail_up": 0.45, "mouth": 0.35, "tongue": 0.5, "crouch": 0.0, "head_tilt": 0.0},
	"excited": {"ear_l": 0.55, "ear_r": 0.55, "tail_wag": 1.0, "tail_up": 0.7, "mouth": 0.5, "tongue": 0.7, "crouch": 0.0, "head_tilt": 0.0},
	"calm":    {"ear_l": 0.0, "ear_r": 0.0, "tail_wag": 0.2, "tail_up": 0.1, "mouth": 0.0, "tongue": 0.0, "crouch": 0.0, "head_tilt": 0.0},
	"sad":     {"ear_l": -0.6, "ear_r": -0.6, "tail_wag": 0.0, "tail_up": -0.6, "mouth": 0.0, "tongue": 0.0, "crouch": 0.25, "head_tilt": 0.0},
	"sleepy":  {"ear_l": -0.2, "ear_r": -0.2, "tail_wag": 0.05, "tail_up": -0.2, "mouth": 0.0, "tongue": 0.0, "crouch": 0.1, "head_tilt": 0.0},
}
const ACTS := {"bounce": 1.6, "tumble": 1.9, "bow": 1.6, "tug": 2.4, "sit": 1.1, "yap": 0.8, "spin": 1.4, "shake": 1.0}

var kind := "puppy"
var K: Dictionary = {}
var mood := "happy"
var pose_name := "stand"
var ch := {}
var act_name := ""
var act_t := 0.0
var act_len := 0.0
var act_at = null
var act_count := {}
var gait := "auto"
var gait_now := "stand"
var phase := 0.0
var sm := {}
var idle := true
var w_sit := 0.0
var w_lie := 0.0
var _blink_t := 2.0
var _blink := 0.0
var _look := Vector2.ZERO
var _look_w := 0.0
var _sock: Node3D = null
var _ear_v := [0.0, 0.0]
var _ear_p := [0.0, 0.0]
var _yaps := {}
# measures
var W := 0.25
var bl := 0.22
var cr := 0.07
var rr := 0.064
var hr := 0.07

func _init(k := "puppy") -> void:
	kind = k if KINDS.has(k) else "puppy"
	K = KINDS[kind]
	mood = "excited" if kind == "puppy" else "happy"

func set_mood(m: String) -> void:
	if MOODS.has(m):
		mood = m

func set_pose(p: String) -> void:
	pose_name = p

func set_gait(g: String) -> void:
	gait = g

func set_channels(c: Dictionary) -> void:
	ch = c

func act(nm: String, seconds := 0.0, at = null) -> bool:
	if not ACTS.has(nm):
		return false
	act_name = nm
	act_t = 0.0
	act_len = seconds if seconds > 0.0 else float(ACTS[nm])
	act_at = at
	act_count[nm] = int(act_count.get(nm, 0)) + 1
	_yaps.clear()
	return true

func stop_act() -> void:
	act_name = ""

func acting() -> String:
	return act_name

func act_k() -> float:
	return clampf(act_t / maxf(act_len, 0.01), 0.0, 1.0) if act_name != "" else -1.0

func mouth_socket() -> Node3D:
	if _sock == null:
		_sock = Node3D.new()
		_sock.name = "Mouth"
		add_child(_sock)
		_sock.transform = _mouth_at()
	return _sock

func _mouth_at() -> Transform3D:
	return (_G[B["head"]] as Transform3D) * Transform3D(Basis(), Vector3(0, -0.35 * hr, -0.95 * hr - float(K["muzzle_len"]) * 0.8))

func blob_radius() -> float:
	return W * 0.9

func _aabb() -> AABB:
	return AABB(Vector3(-0.8, -0.1, -0.8) * W * 4.0, Vector3(1.6, 1.4, 1.6) * W * 4.0)

# ------------------------------------------------------------------ hello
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
	return to_global(Vector3(0, 0, -(bl + hr * 2.0 + 0.3)))

func hello_kind() -> String:
	return "play"

## The puppy: a first hello, a bounce and a play bow; a second, he falls over his own
## feet; then a yap. The scruffy dog: a play bow, then a spin and a yap, then a shake.
func on_dog_hello(dog: Node) -> void:
	if not hello_enabled:
		return
	hello_n = hello_n + 1 if (_hello_last > -50.0 and t - _hello_last < HELLO_AGAIN) else 0
	_hello_last = t
	var seq: Array = ["bounce", "tumble", "yap"] if kind == "puppy" else ["bow", "spin", "shake"]
	hello_answer = str(seq[mini(hello_n, 2)])
	act(hello_answer)
	if dog is Node3D:
		set_channels({"look": CastRig.dog_head_of(dog)})
		if dog.has_method("play_bow") and hello_answer in ["bounce", "bow"]:
			dog.call("play_bow", 1.6, global_position)
	hello_answered.emit(hello_answer)

# ------------------------------------------------------------------ the shapes
func _paint(p: Vector3, n: Vector3, c: Color, tag: String) -> Color:
	var coat: Color = K["coat"]
	var sad: Color = K["saddle"]
	var tan: Color = K["tan"]
	if kind == "puppy":
		match tag:
			"body":
				# a black saddle over the back, white below
				return sad if (n.y > 0.35 and p.z > -bl * 0.35 and p.z < bl * 0.55) else coat
			"head":
				# tan over the head and cheeks, a white blaze down the middle, a white muzzle
				var hl: Vector3 = _rest_inv[B["head"]] * p
				if hl.z < -hr * 0.75 or absf(hl.x) < hr * 0.16 or hl.y < -hr * 0.45:
					return coat
				return tan
			"tail":
				return coat if p.z > (_rest_g[B["tail3"]] as Transform3D).origin.z - 0.01 else sad
		return c
	# scruffy: pepper-grey, darker over the back, tan legs and a pale beard
	var rng := sin(p.x * 431.0 + p.y * 289.0 + p.z * 173.0) * 0.06
	match tag:
		"body":
			var b := coat.lerp(sad, clampf(n.y, 0.0, 1.0) * 0.8)
			return Color(b.r + rng, b.g + rng, b.b + rng)
		"leg":
			return tan.lerp(coat, clampf((p.y - W * 0.35) / (W * 0.3), 0.0, 1.0))
		"head":
			var hl2: Vector3 = _rest_inv[B["head"]] * p
			var b2 := coat.lerp(sad, clampf(n.y, 0.0, 1.0) * 0.6)
			if hl2.z < -hr * 0.6 and hl2.y < -hr * 0.1:
				b2 = Color(0.78, 0.76, 0.7)
			return Color(b2.r + rng, b2.g + rng, b2.b + rng)
	return c

func _build() -> void:
	far_at = [12.0]                  # (brief 137) the cheap build beyond 12 m from the lens
	W = float(K["withers"])
	bl = float(K["body_len"])
	cr = float(K["chest_r"])
	rr = float(K["rump_r"])
	hr = float(K["head_r"])
	var nl := float(K["neck_len"])
	var ml := float(K["muzzle_len"])
	var mr := float(K["muzzle_r"])
	var lr := float(K["leg_r"])
	var pr := float(K["paw_r"])
	var el := float(K["ear_len"])
	var ew := float(K["ear_w"])
	var tl := float(K["tail_len"])
	var paw_y := pr * 0.6
	# ---- bones
	bone("root", "", Vector3.ZERO)
	bone("pelvis", "root", Vector3(0, W - rr * 0.15, bl * 0.5))
	bone("chest", "pelvis", Vector3(0, rr * 0.15 + 0.01, -bl))
	bone("neck", "chest", Vector3(0, cr * 0.55, -cr * 0.55))
	bone("head", "neck", Vector3(0, nl * 0.95, -nl * 0.45))
	bone("jaw", "head", Vector3(0, -hr * 0.42, -hr * 0.55))
	bone("tongue", "jaw", Vector3(0, 0.004, -ml * 0.5))
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("eye_" + e[0], "head", Vector3(sx * hr * 0.42, hr * 0.14, -hr * 0.8), Vector3(0, -sx * 0.35, 0))
		bone("ear_" + e[0], "head", Vector3(sx * hr * 0.72, hr * 0.48, hr * 0.02))
		bone("ear2_" + e[0], "ear_" + e[0], Vector3(sx * 0.008, -el * 0.55, 0.0))
	var sh_y := W - cr * 0.35
	var up := (sh_y - paw_y) * 0.5
	var hp_y := W - rr * 0.45
	var hh := (hp_y - paw_y) * 0.5
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("fl0_" + e[0], "chest", Vector3(sx * cr * 0.6, -cr * 0.35 - 0.01, -cr * 0.1))
		bone("fl1_" + e[0], "fl0_" + e[0], Vector3(0, -up, 0.012))
		bone("fl2_" + e[0], "fl1_" + e[0], Vector3(0, -up, -0.008))
		bone("hl0_" + e[0], "pelvis", Vector3(sx * rr * 0.6, -rr * 0.3, 0.01))
		bone("hl1_" + e[0], "hl0_" + e[0], Vector3(0, -hh, -0.035))
		bone("hl2_" + e[0], "hl1_" + e[0], Vector3(0, -hh, 0.04))
	bone("tail0", "pelvis", Vector3(0, rr * 0.55, rr * 0.85))
	for i in range(1, 4):
		bone("tail%d" % i, "tail%d" % (i - 1), Vector3(0, 0, tl / 3.0))
	paint = _paint
	var coat: Color = K["coat"]
	var tan: Color = K["tan"]
	# ---- the body: chest, a tucked belly, the rump
	var pz: float = _rest_g[B["pelvis"]].origin.z
	var cz: float = _rest_g[B["chest"]].origin.z
	var py: float = _rest_g[B["pelvis"]].origin.y
	var cy: float = _rest_g[B["chest"]].origin.y
	paint_tag = "body"
	tube([Vector3(0, cy + 0.01, cz - cr * 0.85), Vector3(0, cy, cz - cr * 0.2), Vector3(0, lerpf(cy, py, 0.5) + 0.005, lerpf(cz, pz, 0.5)), Vector3(0, py, pz + rr * 0.1), Vector3(0, py - 0.005, pz + rr * 0.8)],
		[Vector2(cr * 0.6, cr * 0.62), Vector2(cr * 0.88, cr * 1.0), Vector2(cr * 0.78, cr * 0.82), Vector2(rr * 0.9, rr * 0.95), Vector2(rr * 0.55, rr * 0.55)],
		[["chest", "chest", 0.0], ["chest", "chest", 0.0], ["chest", "pelvis", 0.5], ["pelvis", "pelvis", 0.0], ["pelvis", "pelvis", 0.0]], coat, 10, true, true)
	mark("body")
	# ---- the neck and the head: a big round head (a puppy's), the muzzle, the nose, the jaw
	var ng: Vector3 = _rest_g[B["neck"]].origin
	var hg: Vector3 = _rest_g[B["head"]].origin
	tube([ng + Vector3(0, -cr * 0.25, cr * 0.25), ng + Vector3(0, nl * 0.4, -nl * 0.15), hg + Vector3(0, -hr * 0.3, hr * 0.15)],
		[cr * 0.62, cr * 0.52, hr * 0.62], [["chest", "chest", 0.0], ["neck", "neck", 0.0], ["head", "head", 0.0]], coat, 8, false, false)
	paint_tag = "head"
	sph("head", hr, Vector3.ZERO, tan, Vector3(0.92, 0.88, 1.0), 12, 7)
	sph("head", mr, Vector3(0, -hr * 0.28, -hr * 0.78 - ml * 0.35), coat, Vector3(1.0, 0.82, (ml * 0.9 + mr) / (2.0 * mr)), 8, 5)
	paint_tag = ""
	sph("head", mr * 0.42, Vector3(0, -hr * 0.18, -hr * 0.8 - ml * 0.95), K["nose"], Vector3(1.25, 0.85, 0.9), 6, 3)
	paint_tag = "head"
	sph("jaw", mr * 0.8, Vector3(0, -0.004, -ml * 0.35), coat, Vector3(0.95, 0.5, (ml * 0.75) / (1.6 * mr * 0.8)), 6, 3)
	paint_tag = ""
	sph("tongue", mr * 0.5, Vector3(0, 0.0, -ml * 0.1), Color(0.93, 0.48, 0.55), Vector3(0.9, 0.3, 1.4), 6, 2)
	mark("head")
	# eyes: big and dark with a glint (a puppy's), set on the face
	for e in [["l", -1.0], ["r", 1.0]]:
		var er := float(K["eye_r"])
		sph("eye_" + e[0], er, Vector3.ZERO, Color(0.07, 0.05, 0.04), Vector3(1, 1, 0.6), 8, 4)
		sph("eye_" + e[0], er * 0.33, Vector3(er * 0.3, er * 0.35, -er * 0.5), Color(1, 1, 1), Vector3(1, 1, 0.5), 4, 2)
	mark("eyes")
	# ears: long soft flaps hanging by the cheeks (a puppy's), or small folded ones
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var a0: Vector3 = _rest_g[B["ear_" + e[0]]].origin
		var a1: Vector3 = _rest_g[B["ear2_" + e[0]]].origin
		var ec: Color = tan if kind == "puppy" else (K["saddle"] as Color)
		if str(K["ears"]) == "drop":
			tube([a0 + Vector3(0, 0.01, 0), a0.lerp(a1, 0.5) + Vector3(sx * 0.004, 0, 0), a1, a1 + Vector3(sx * 0.004, -el * 0.4, 0.004)],
				[Vector2(0.008, ew * 0.4), Vector2(0.009, ew * 0.55), Vector2(0.008, ew * 0.5), Vector2(0.006, ew * 0.25)],
				[["ear_" + e[0], "ear_" + e[0], 0.0], ["ear_" + e[0], "ear2_" + e[0], 0.5], ["ear2_" + e[0], "ear2_" + e[0], 0.0], ["ear2_" + e[0], "ear2_" + e[0], 0.0]],
				ec.darkened(0.08), 6, false, true, Vector3(0, 0, -1))
		else:
			tube([a0, a0 + Vector3(sx * 0.012, 0.025, -0.01), a0 + Vector3(sx * 0.02, 0.01, -0.035)],
				[Vector2(0.006, ew * 0.45), Vector2(0.006, ew * 0.5), Vector2(0.004, ew * 0.2)],
				[["ear_" + e[0], "ear_" + e[0], 0.0], ["ear_" + e[0], "ear2_" + e[0], 0.5], ["ear2_" + e[0], "ear2_" + e[0], 0.0]], ec, 6, false, true, Vector3(0, 0, -1))
	mark("ears")
	# ---- legs: thick at the top, big round paws
	paint_tag = "leg"
	for e in [["l", -1.0], ["r", 1.0]]:
		for fr in [true, false]:
			var b0: String = ("fl0_" if fr else "hl0_") + e[0]
			var b1: String = ("fl1_" if fr else "hl1_") + e[0]
			var b2: String = ("fl2_" if fr else "hl2_") + e[0]
			var g0: Vector3 = _rest_g[B[b0]].origin
			var g1: Vector3 = _rest_g[B[b1]].origin
			var g2: Vector3 = _rest_g[B[b2]].origin
			var top_r := lr * (1.6 if fr else 2.0)
			tube([g0 + Vector3(0, 0.02, 0), g0.lerp(g1, 0.5), g1, g1.lerp(g2, 0.6), g2 + Vector3(0, pr * 0.3, 0)],
				[top_r, lr * (1.25 if fr else 1.4), lr * 1.0, lr * 0.85, lr * 0.85],
				[[b0, b0, 0.0], [b0, b0, 0.0], [b0, b1, 0.5], [b1, b1, 0.0], [b1, b2, 0.3]], coat if kind == "puppy" else tan, 8, false, false)
			sph(b2, pr, Vector3(0, -paw_y + pr * 0.62, -pr * 0.35), coat if kind == "puppy" else tan, Vector3(1.0, 0.62, 1.3), 8, 4)
	paint_tag = ""
	mark("legs")
	# ---- the tail
	paint_tag = "tail" if kind == "puppy" else "body"
	var tp := []
	var trr := []
	var tw := []
	for i in 4:
		tp.append(_rest_g[B["tail%d" % i]].origin + Vector3(0, 0, 0.0))
		trr.append(float(K["tail_r"]) * (1.0 - 0.18 * i))
		tw.append(["tail%d" % i, "tail%d" % i, 0.0])
	tp.append((tp[3] as Vector3) + Vector3(0, 0, tl / 3.0))
	trr.append(float(K["tail_r"]) * 0.35)
	tw.append(["tail3", "tail3", 0.0])
	tube(tp, trr, tw, coat, 6, false, true)
	paint_tag = ""
	mark("tail")
	# ---- the collar and its tag
	var cc: Color = K["collar"]
	var ring := []
	var rad := []
	var wts := []
	var cn: Vector3 = ng + Vector3(0, nl * 0.15, -nl * 0.05)
	var ndir := (hg - ng).normalized()
	var cu := Vector3.RIGHT
	var cv := ndir.cross(cu).normalized()
	for k in 9:
		var a := TAU * k / 8.0
		ring.append(cn + cu * cos(a) * cr * 0.62 + cv * sin(a) * cr * 0.6)
		rad.append(0.008)
		wts.append(["neck", "neck", 0.0])
	tube(ring, rad, wts, cc, 4, false, false, Vector3(0, 0, -1))
	sph("neck", 0.012, cn - _rest_g[B["neck"]].origin + cv * cr * 0.64 * (-1.0 if cv.z > 0.0 else 1.0) + Vector3(0, -0.01, 0), Color(0.95, 0.8, 0.3), Vector3(1, 1, 0.4), 5, 2)
	mark("collar")
	# ---- the scruffy dog's wire coat: a beard, bushy brows, a rough crest
	if bool(K["wire"]):
		var gr: Color = K["coat"]
		var pale := Color(0.82, 0.8, 0.74)
		tuft("head", Vector3(0, -hr * 0.55, -hr * 0.85 - ml * 0.5), Vector3(0, -1.0, -0.4), 0.05, 0.026, gr.lightened(0.25), pale, Vector3(0, 0, 0.25), 0.7, 5)
		for sx in [-1.0, 1.0]:
			tuft("head", Vector3(sx * hr * 0.35, -hr * 0.45, -hr * 0.8 - ml * 0.4), Vector3(sx * 0.8, -0.7, -0.2), 0.035, 0.02, gr, pale, Vector3(0, -0.2, 0.1), 0.6, 5)
			tuft("head", Vector3(sx * hr * 0.4, hr * 0.35, -hr * 0.75), Vector3(sx * 0.3, 0.2, -1.0), 0.04, 0.018, gr.lightened(0.1), pale.darkened(0.1), Vector3(0, -0.35, 0), 0.5, 5)
		for k in 3:
			tuft("pelvis" if k == 2 else "chest", Vector3(0, cr * 0.8, cr * 0.2) if k < 2 else Vector3(0, rr * 0.8, -rr * 0.3), Vector3(0.3 * (k % 2 * 2 - 1), 0.5, 1.0), 0.06, 0.028, K["saddle"], gr, Vector3(0, -0.2, 0.2), 0.55, 5)
		mark("scruff")
	paint = Callable()

# ------------------------------------------------------------------ the pose
func _cv(k: String) -> float:
	if ch.has(k) and not (ch[k] is Vector3):
		return float(ch[k])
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
		g = "stand" if spd < 0.08 else ("walk" if spd < 0.8 else ("trot" if spd < 2.0 else "bound"))
	gait_now = g
	var moving := g != "stand" and a not in ["tumble", "spin"]
	var ears := [_cv("ear_l"), _cv("ear_r")]
	var wag := _cv("tail_wag")
	var tail_up := _cv("tail_up")
	var mouth := _cv("mouth")
	var tongue := _cv("tongue")
	var crouch := _cv("crouch")
	var tilt := _cv("head_tilt")
	var bow := _cv("bow")
	var bnc := float(K["bounce"])
	if idle:
		_blink_t -= dt
		if _blink_t <= 0.0:
			_blink_t = randf_range(1.8, 4.5)
			_blink = 1.0
	_blink = maxf(0.0, _blink - dt * 8.0)
	var blink := maxf(sin(PI * _blink) if _blink > 0.0 else 0.0, _cv("blink"))
	var root_y := 0.0
	var root_z := 0.0
	var root_yaw := 0.0
	var root_roll := 0.0
	var pel_p := 0.0             # the pelvis' pitch: + the front up
	var pel_dy := 0.0
	var pel_yaw := 0.0
	var ch_p := 0.0
	var nk_p := 0.0
	var hd_p := 0.0
	var hd_y := 0.0
	var front_lift := [0.0, 0.0]  # the front paws lifted (bounce, yap)
	var paddle := 0.0             # on its side, the legs paddling (tumble)
	var sit_t := 1.0 if (pose_name == "sit" and not moving) else 0.0
	var lie_t := 1.0 if (pose_name == "lie" and not moving) else 0.0
	var wag_rate := 9.0 + 5.0 * wag
	match a:
		"bounce":
			var up := _ss(0.0, 0.1, k) * (1.0 - _ss(0.88, 1.0, k))
			var hop := absf(sin(act_t * 9.5))
			front_lift = [hop * up, hop * up]
			pel_p += 0.22 * hop * up
			root_y += 0.025 * W * 4.0 * hop * up * 0.3
			wag = 1.0
			ears = [0.6, 0.6]
			mouth = maxf(mouth, 0.5)
			tongue = maxf(tongue, 0.7)
		"tumble":
			# runs into a stop, the front paws fold, over onto his side, legs going, up again with a shake
			var buckle := _ss(0.0, 0.2, k) * (1.0 - _ss(0.7, 0.8, k))
			var roll := _ss(0.18, 0.38, k) * (1.0 - _ss(0.6, 0.74, k))
			pel_p += -0.45 * buckle * (1.0 - roll)
			root_y += -0.25 * W * buckle
			root_roll = 1.35 * roll
			# rolled about the root (at the ground), the body would sink: lift it so its side rests on the ground
			root_y += (cr * 1.05 - W * cos(root_roll)) * roll + 0.25 * W * buckle * roll
			paddle = roll
			hd_y += 0.4 * sin(act_t * 22.0) * _ss(0.78, 0.84, k) * (1.0 - _ss(0.92, 1.0, k))
			ears = [0.5 * sin(act_t * 22.0), -0.5 * sin(act_t * 22.0)] if k > 0.78 else [0.3, 0.3]
			wag = maxf(wag, 0.6)
			mouth = maxf(mouth, 0.4 * roll)
		"bow":
			bow = maxf(bow, _ss(0.0, 0.18, k) * (1.0 - _ss(0.82, 1.0, k)))
			wag = 1.0
		"tug":
			var grip := _ss(0.0, 0.15, k) * (1.0 - _ss(0.88, 1.0, k))
			var shake := sin(act_t * 13.0)
			crouch = maxf(crouch, 0.55 * grip)
			pel_p += 0.18 * grip
			root_z += 0.05 * W * 4.0 * maxf(0.0, sin(act_t * 4.0)) * grip * 0.35
			hd_y += 0.45 * shake * grip
			hd_p += -0.25 * grip
			nk_p += -0.3 * grip
			mouth = maxf(mouth, 0.35 * grip)
			wag = maxf(wag, 0.8)
		"sit":
			sit_t = maxf(sit_t, _ss(0.0, 0.25, k) * (1.0 - _ss(0.62, 0.8, k)))
			ears = [0.4, 0.4]
		"yap":
			var y2 := fmod(k * 2.0, 1.0)
			var on := _ss(0.0, 0.15, y2) * (1.0 - _ss(0.35, 0.55, y2))
			mouth = maxf(mouth, 0.9 * on)
			hd_p += 0.25 * on
			front_lift = [0.6 * on, 0.6 * on]
			ears = [0.7, 0.7]
			var n2 := int(k * 2.0)
			if on > 0.6 and not _yaps.has(n2):
				_yaps[n2] = true
				yapped.emit()
		"spin":
			root_yaw = TAU * _ss(0.0, 1.0, k)
			pel_yaw += 0.5 * sin(PI * k)
			hd_y += -0.6 * sin(PI * k)
			wag = 1.0
		"shake":
			var sh := sin(act_t * 26.0) * sin(PI * k)
			root_roll += 0.25 * sh
			hd_y += 0.5 * sh
			ears = [1.0 * sh, -1.0 * sh]
	# ---- poses: sit (rump down, front up), lie, a crouch, the bow (front down, rump up)
	w_sit = lerpf(w_sit, sit_t, minf(1.0, dt * 9.0))
	w_lie = lerpf(w_lie, lie_t, minf(1.0, dt * 5.0))
	bow = _sm("bow", bow, 8.0, dt)
	crouch = _sm("crouch", crouch, 8.0, dt)
	var sit_drop := W - 1.15 * rr
	pel_p += asin(clampf(sit_drop / bl, 0.0, 0.95)) * 0.85 * w_sit - 0.42 * bow
	pel_dy += -sit_drop * w_sit + 0.04 * W * bow - 0.2 * W * crouch
	root_y += -(W - cr * 0.95) * w_lie
	ch_p += -0.6 * w_sit + 0.25 * bow
	hd_p += 0.2 * bow + 0.1 * w_sit
	tail_up = lerpf(tail_up, 0.9, bow)
	# ---- moving: walk, trot, a bound; a puppy bounces and wiggles
	var duty := 0.6
	var stride := 0.0
	var lift := 0.0
	var offs := [0.0, 0.5, 0.75, 0.25]
	if moving and a == "":
		match g:
			"walk":
				stride = 0.55 * W
				lift = 0.12 * W
				duty = 0.62
			"trot":
				stride = 1.0 * W
				lift = 0.2 * W
				duty = 0.45
				offs = [0.0, 0.5, 0.5, 0.0]
			_:
				stride = 1.6 * W
				lift = 0.3 * W
				duty = 0.35
				offs = [0.0, 0.06, 0.5, 0.56]
		phase = fmod(phase + dt * maxf(spd, 0.3) / maxf(stride * 2.0, 0.05), 1.0)
		var th := TAU * phase
		root_y += (0.03 + 0.05 * bnc) * W * absf(sin(th * (1.0 if g == "bound" else 2.0)))
		pel_yaw += 0.12 * bnc * sin(th)
		if g == "bound":
			pel_p += 0.18 * sin(th)
		wag = maxf(wag, 0.5)
	# ---- tail, ears, look
	wag = _sm("wag", wag, 6.0, dt)
	tail_up = _sm("tail_up", tail_up, 6.0, dt)
	mouth = _sm("mouth", maxf(mouth, 0.35 * tongue), 14.0, dt)
	tongue = _sm("tongue", tongue, 6.0, dt)
	tilt = _sm("tilt", tilt, 6.0, dt)
	reset_pose()
	pose("root", Vector3(0, root_yaw, root_roll), Vector3(0, root_y, root_z))
	pose("pelvis", Vector3(pel_p, pel_yaw, 0), Vector3(0, pel_dy, 0))
	pose("chest", Vector3(ch_p - 0.2 * crouch, -pel_yaw * 1.5, 0))
	var look_on := ch.has("look") and ch["look"] is Vector3
	if look_on:
		_compute()
		var av := aim("neck", ch["look"])
		_look = _look.lerp(Vector2(clampf(av.x, -1.2, 1.2), clampf(av.y, -0.7, 0.7)), 0.2)
	_look_w = lerpf(_look_w, 1.0 if look_on else 0.0, minf(1.0, dt * 4.0))
	var ly := _look.x * _look_w
	var lp := _look.y * _look_w
	pose("neck", Vector3(nk_p + lp * 0.4 - (pel_p + ch_p) * 0.5, ly * 0.4, 0))
	pose("head", Vector3(hd_p + lp * 0.6 - (pel_p + ch_p) * 0.4, ly * 0.6 + hd_y, tilt * 0.5))
	pose("jaw", Vector3(0.5 * mouth, 0, 0))
	pose("tongue", Vector3(0.3 * tongue * mouth, 0, 0), Vector3(0, -0.006 * tongue, -0.025 * tongue * mouth))
	for i in 2:
		var e := "l" if i == 0 else "r"
		var sx := -1.0 if i == 0 else 1.0
		pose("eye_" + e, Vector3.ZERO, Vector3.ZERO, Vector3(1.0, maxf(0.08, 1.0 - 0.95 * blink), 1.0))
		# the ear: lifted by the channel, and flopping on a spring as the head bobs
		var e_target := float(ears[i])
		var acc := (e_target - float(_ear_p[i])) * 120.0 - float(_ear_v[i]) * 9.0
		if moving or a in ["bounce", "tumble", "shake"]:
			acc += sin(t * (14.0 + 3.0 * i)) * 40.0 * bnc
		_ear_v[i] = float(_ear_v[i]) + acc * dt
		_ear_p[i] = clampf(float(_ear_p[i]) + float(_ear_v[i]) * dt, -1.3, 1.3)
		var ep: float = _ear_p[i]
		if str(K["ears"]) == "drop":
			pose("ear_" + e, Vector3(0.35 * minf(ep, 0.0), 0, sx * (0.15 + 0.8 * maxf(ep, 0.0))))
			pose("ear2_" + e, Vector3(0, 0, sx * 0.35 * maxf(ep, 0.0) - sx * 0.2 * float(_ear_v[i]) * 0.02))
		else:
			pose("ear_" + e, Vector3(-0.5 * minf(ep, 0.0) + 0.3 * maxf(ep, 0.0), 0, sx * 0.3 * ep))
	# sitting, the tail lies back along the ground (the pelvis' tilt taken back out of it)
	pose("tail0", Vector3(0.9 - 1.3 * tail_up - pel_p * w_sit - 0.6 * w_sit, sin(t * wag_rate) * 0.5 * wag, 0))
	for i in range(1, 4):
		pose("tail%d" % i, Vector3(-0.12 * tail_up, sin(t * wag_rate - 0.6 * i) * 0.35 * wag, 0))
	_compute()
	_legs(g if moving else "stand", duty, stride, lift, offs, moving and a == "", front_lift, paddle, bow, crouch)
	_compute()
	if _sock != null:
		_sock.transform = _mouth_at()

func _legs(g: String, duty: float, stride: float, lift: float, offs: Array, moving: bool, front_lift: Array, paddle: float, bow: float, crouch: float) -> void:
	var pr := float(K["paw_r"])
	for li in 4:
		var front := li < 2
		var s := "l" if li % 2 == 0 else "r"
		var sx := -1.0 if s == "l" else 1.0
		var b0 := ("fl0_" if front else "hl0_") + s
		var b1 := ("fl1_" if front else "hl1_") + s
		var b2 := ("fl2_" if front else "hl2_") + s
		var top: Transform3D = _G[_parent[B[b0]]] * _loc[B[b0]]
		var hip := top.origin
		var root_g: Transform3D = _G[B["root"]]
		var rest_paw: Vector3 = (_rest_g[B[b2]] as Transform3D).origin
		var paw := root_g * Vector3(sx * absf(rest_paw.x), 0.0, rest_paw.z)
		paw.y = pr * 0.6
		if front:
			paw.z += -0.9 * W * bow - 0.15 * W * w_sit
		else:
			paw.z += -0.55 * W * w_sit - 0.1 * W * crouch
		if moving:
			var pl := fmod(phase + float(offs[li]), 1.0)
			if pl < duty:
				paw.z += stride * (pl / duty - 0.5) * 0.9
			else:
				var u := (pl - duty) / (1.0 - duty)
				paw.z += stride * (0.5 - _ss(0.0, 1.0, u)) * 0.9
				paw.y += lift * sin(PI * u)
		if front:
			var fl := float(front_lift[li])
			if fl > 0.0:
				paw = paw.lerp(Vector3(paw.x, hip.y - 0.35 * W, hip.z - 0.3 * W), fl)
		if paddle > 0.0:
			var pd := sin(t * 16.0 + li * 1.7)
			paw = paw.lerp(hip + Vector3(sx * 0.1 * W, -0.6 * W, (-0.4 if front else 0.4) * W + 0.2 * W * pd), paddle)
		var r: Array = ik2(b0, b1, b2, paw, not front)
		var parent_p := pitch_of(_parent_name(b0))
		pose(b2, Vector3(-(parent_p + float(r[0]) + float(r[1])), 0, 0))
		_compute()

func _parent_name(b: String) -> String:
	return bone_names[_parent[B[b]]]

func shown() -> Dictionary:
	return sm.duplicate()

# ------------------------------------------------------------------ the far build (brief 137)
## Beyond 12 m from the lens: under 200 triangles in the kind's colours: the body with its saddle,
## the head, muzzle and ears, four legs with their paws, the tail that wags.
func _far_shapes(_level: int) -> void:
	var coat: Color = K["coat"]
	var saddle: Color = K.get("saddle", coat)
	var tan: Color = K.get("tan", coat)
	var lr := float(K["leg_r"])
	var pg := rest_at("pelvis")
	var cg := rest_at("chest")
	paint = func(_p: Vector3, n: Vector3, c: Color, _tag: String) -> Color:
		return saddle if n.y > 0.45 else c
	tube([pg + Vector3(0, 0, rr * 0.9), pg, pg.lerp(cg, 0.5), cg, cg + Vector3(0, 0.01, -cr * 0.8)],
		[Vector2(rr, rr) * 0.45, Vector2(rr, rr), Vector2(cr, cr) * 0.92, Vector2(cr, cr), Vector2(cr, cr) * 0.55],
		[["pelvis", "pelvis", 0.0], ["pelvis", "pelvis", 0.0], ["pelvis", "chest", 0.5], ["chest", "chest", 0.0], ["chest", "chest", 0.0]], coat, 5, true, true)
	paint = Callable()
	far_chain(["chest", "neck", "head"], [cr * 0.6, cr * 0.5, hr * 0.6], coat, 3)
	far_ball("head", Vector3.ZERO, Vector3(hr, hr * 0.95, hr), 5, 3, func(d): return saddle if d.y > 0.5 and d.z > -0.3 else coat)
	var ml := float(K["muzzle_len"])
	var mr := float(K["muzzle_r"])
	far_ball("head", Vector3(0, -hr * 0.3, -hr * 0.8 - ml * 0.4), Vector3(mr, mr * 0.9, ml * 0.6 + mr * 0.4), 4, 2, func(d): return K["nose"] if d.z < -0.7 else tan.lerp(coat, 0.5))
	var el := float(K["ear_len"])
	var ew := float(K["ear_w"])
	for e in ["l", "r"]:
		far_ball("ear2_" + e, Vector3(0, el * 0.05, 0), Vector3(ew * 0.12, el * 0.55, ew * 0.5), 4, 2, func(_d): return saddle)
		far_chain(["fl0_" + e, "fl1_" + e, "fl2_" + e], [lr * 1.3, lr, lr * 1.1], [coat, coat, tan], 3)
		far_chain(["hl0_" + e, "hl1_" + e, "hl2_" + e], [lr * 1.6, lr, lr * 1.1], [coat, coat, tan], 3)
	far_chain(["tail0", "tail1", "tail2", "tail3"], [float(K["tail_r"]) * 1.4, float(K["tail_r"]), float(K["tail_r"]), float(K["tail_r"]) * 0.6], coat, 3)
