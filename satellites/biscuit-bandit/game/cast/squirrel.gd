class_name CastSquirrel
extends CastRig
## THE SQUIRREL (CAST lane; the book's 3.8): small, quick, cheeky, a tail bigger
## than itself. One skinned mesh on the cast's rig, 1 draw call plus its shadow,
## under 1,500 triangles. A grey squirrel (grey-brown, a white belly, a pale ring
## round each eye, a tail with a silver fringe), SIZE times life so it reads on a
## wall top. No brain: move the node along wall and fence tops; under 0.6 m/s it
## walks, faster it bounds (front paws together, the hind feet landing past them).
##   set_pose(p)          "stand" "sit" (up on its haunches, paws at its chest)
##   set_channels(dict)   tail_up, tail_curl, tail_flick, look, ears, crouch, blink, mouth
##   act(name, s, at)     "freeze" "flick" "chatter" "nibble" "hold" "leap" "dig" "scratch"
##   air_k(), CastSquirrel.arc(a, b, k, h)   during "leap"
##   paws_socket()        a node between its front paws: a shiny thing, a conker
## Signals: chattered() at each burst of chatter, flicked() at each jerk of the tail.

signal chattered()
signal flicked()
signal hello_answered(answer: String)

const SIZE := 1.65
const C_FUR := Color(0.5, 0.47, 0.44)
const C_BROWN := Color(0.55, 0.4, 0.3)
const C_BELLY := Color(0.93, 0.91, 0.86)
const C_TAIL := Color(0.45, 0.43, 0.41)
const C_FRINGE := Color(0.86, 0.85, 0.82)
const ACTS := {"freeze": 1.6, "flick": 0.9, "chatter": 1.4, "nibble": 2.0, "hold": 2.2, "leap": 0.7, "dig": 1.6, "scratch": 1.2}
const AIR := {"leap": [0.2, 0.8]}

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
var _blink_t := 2.0
var _blink := 0.0
var _look := Vector2.ZERO
var _look_w := 0.0
var _sock: Node3D = null
var _sent := {}
var _twitch_t := 1.0
var _twitch := 0.0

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
	_sent.clear()
	return true

func stop_act() -> void:
	act_name = ""

func acting() -> String:
	return act_name

func act_k() -> float:
	return clampf(act_t / maxf(act_len, 0.01), 0.0, 1.0) if act_name != "" else -1.0

func air_k() -> float:
	if not AIR.has(act_name):
		return -1.0
	var r: Array = AIR[act_name]
	var k := act_k()
	if k < float(r[0]) or k > float(r[1]):
		return -1.0
	return (k - float(r[0])) / (float(r[1]) - float(r[0]))

static func arc(a: Vector3, b: Vector3, k: float, h := 0.3) -> Vector3:
	var p := a.lerp(b, k)
	var top := maxf(a.y, b.y) + h
	p.y = lerpf(a.y, b.y, k) + (top - lerpf(a.y, b.y, 0.5)) * 4.0 * k * (1.0 - k)
	return p

func paws_socket() -> Node3D:
	if _sock == null:
		_sock = Node3D.new()
		_sock.name = "Paws"
		add_child(_sock)
		_sock.transform = _paws_at()
	return _sock

func _paws_at() -> Transform3D:
	var l: Vector3 = (_G[B["fp_l"]] as Transform3D).origin
	var r: Vector3 = (_G[B["fp_r"]] as Transform3D).origin
	return Transform3D((_G[B["chest"]] as Transform3D).basis, (l + r) * 0.5 + Vector3(0, 0.006, -0.006) * SIZE)

func blob_radius() -> float:
	return 0.1 * SIZE

func _aabb() -> AABB:
	return AABB(Vector3(-0.5, -0.1, -0.5) * SIZE, Vector3(1.0, 0.8, 1.0) * SIZE)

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
	return to_global(Vector3(0, 0, -0.6))

func hello_kind() -> String:
	return "play"

## A first hello: it chatters at her (cheeky); a second, three flicks of the tail
## and a freeze; then a leap away (tag!).
func on_dog_hello(dog: Node) -> void:
	if not hello_enabled:
		return
	hello_n = hello_n + 1 if (_hello_last > -50.0 and t - _hello_last < HELLO_AGAIN) else 0
	_hello_last = t
	hello_answer = ["chatter", "flick", "leap"][mini(hello_n, 2)]
	act(hello_answer)
	if dog is Node3D:
		set_channels({"look": CastRig.dog_head_of(dog)})
		if dog.has_method("greet") and hello_n < 2:
			dog.call("greet", 1.6, global_position + Vector3(0, 0.1, 0))
	hello_answered.emit(hello_answer)

# ------------------------------------------------------------------ the shapes
func _fur(p: Vector3, n: Vector3, c: Color, tag: String) -> Color:
	match tag:
		"body":
			# grey-brown above (a brownish flank), a white belly
			if n.y < -0.35:
				return C_BELLY
			return C_FUR.lerp(C_BROWN, clampf(-n.y * 0.6 + absf(n.x) * 0.5, 0.0, 0.6))
		"tail":
			# the tail's silver fringe: the outer edges pale
			return c.lerp(C_FRINGE, clampf(absf(n.x) * 1.3 - 0.45, 0.0, 0.85))
		"head":
			var hl: Vector3 = _rest_inv[B["head"]] * p
			if hl.y < -0.008 * SIZE and hl.z < 0.0:
				return C_BELLY
			return C_FUR.lerp(C_BROWN, 0.25)
	return c

func _build() -> void:
	far_at = [12.0]                  # (brief 137) the cheap build beyond 12 m from the lens
	var S := SIZE
	bone("root", "", Vector3.ZERO)
	bone("hips", "root", Vector3(0, 0.06, 0.04) * S)
	bone("chest", "hips", Vector3(0, 0.012, -0.072) * S)
	bone("neck", "chest", Vector3(0, 0.025, -0.03) * S)
	bone("head", "neck", Vector3(0, 0.025, -0.02) * S)
	bone("jaw", "head", Vector3(0, -0.014, -0.025) * S)
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("eye_" + e[0], "head", Vector3(sx * 0.017, 0.008, -0.012) * S, Vector3(0, -sx * 0.9, 0))
		bone("ear_" + e[0], "head", Vector3(sx * 0.014, 0.026, 0.008) * S)
		bone("fa_" + e[0], "chest", Vector3(sx * 0.02, -0.02, -0.012) * S)
		bone("fb_" + e[0], "fa_" + e[0], Vector3(0, -0.025, 0.004) * S)
		bone("fp_" + e[0], "fb_" + e[0], Vector3(0, -0.022, -0.004) * S)
		bone("ha_" + e[0], "hips", Vector3(sx * 0.03, -0.01, 0.0) * S)
		bone("hb_" + e[0], "ha_" + e[0], Vector3(0, -0.03, -0.022) * S)
		bone("hp_" + e[0], "hb_" + e[0], Vector3(0, -0.022, 0.016) * S)
	bone("tail0", "hips", Vector3(0, 0.01, 0.038) * S)
	for i in range(1, 6):
		bone("tail%d" % i, "tail%d" % (i - 1), Vector3(0, 0, 0.042) * S)
	paint = _fur
	# ---- the body: plump hips, a smaller chest
	paint_tag = "body"
	var hg: Vector3 = _rest_g[B["hips"]].origin
	var cg: Vector3 = _rest_g[B["chest"]].origin
	tube([cg + Vector3(0, 0.004, -0.03) * S, cg, hg.lerp(cg, 0.5), hg, hg + Vector3(0, -0.004, 0.035) * S],
		[Vector2(0.02, 0.022) * S, Vector2(0.034, 0.038) * S, Vector2(0.038, 0.042) * S, Vector2(0.044, 0.046) * S, Vector2(0.024, 0.024) * S],
		[["chest", "chest", 0.0], ["chest", "chest", 0.0], ["chest", "hips", 0.5], ["hips", "hips", 0.0], ["hips", "hips", 0.0]], C_FUR, 9, true, true)
	var ng: Vector3 = _rest_g[B["neck"]].origin
	var hd: Vector3 = _rest_g[B["head"]].origin
	tube([cg + Vector3(0, 0.01, -0.02) * S, ng, hd + Vector3(0, -0.008, 0.006) * S], [0.022 * S, 0.02 * S, 0.021 * S],
		[["chest", "chest", 0.0], ["neck", "neck", 0.0], ["head", "head", 0.0]], C_FUR, 7, false, false)
	mark("body")
	# ---- the head: round, a blunt snout, a dark nose, small rounded ears with tufts
	paint_tag = "head"
	sph("head", 0.026 * S, Vector3.ZERO, C_FUR, Vector3(0.92, 0.95, 1.05), 10, 6)
	sph("head", 0.015 * S, Vector3(0, -0.006, -0.024) * S, C_FUR, Vector3(1.0, 0.9, 1.15), 7, 4)
	paint_tag = ""
	sph("head", 0.005 * S, Vector3(0, -0.002, -0.041) * S, Color(0.18, 0.12, 0.12), Vector3(1.2, 0.9, 0.8), 5, 2)
	sph("jaw", 0.009 * S, Vector3(0, -0.002, -0.01) * S, C_BELLY, Vector3(1.0, 0.6, 1.2), 5, 3)
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		cone("ear_" + e[0], 0.009 * S, 0.018 * S, Vector3.ZERO, C_FUR.lerp(C_BROWN, 0.5), Vector3(-0.15, 0, -sx * 0.3), Vector3(1.0, 1.0, 0.5), 6, 0.0)
		var er := 0.0072 * S
		sph("eye_" + e[0], er * 1.35, Vector3(0, 0, 0.002 * S), C_BELLY, Vector3(1.1, 1.0, 0.45), 6, 3)
		sph("eye_" + e[0], er, Vector3(0, 0, -0.001 * S), Color(0.05, 0.04, 0.035), Vector3(1, 1, 0.6), 6, 3)
		sph("eye_" + e[0], er * 0.32, Vector3(er * 0.35, er * 0.4, -er * 0.55), Color(1, 1, 1), Vector3(1, 1, 0.5), 4, 2)
	mark("head")
	# ---- the legs: small arms with hands that hold, big hind thighs and long feet
	paint_tag = "body"
	for e in [["l", -1.0], ["r", 1.0]]:
		var a0: Vector3 = _rest_g[B["fa_" + e[0]]].origin
		var a1: Vector3 = _rest_g[B["fb_" + e[0]]].origin
		var a2: Vector3 = _rest_g[B["fp_" + e[0]]].origin
		tube([a0, a1, a2], [0.008 * S, 0.0065 * S, 0.005 * S], [["fa_" + e[0], "fa_" + e[0], 0.0], ["fa_" + e[0], "fb_" + e[0], 0.5], ["fb_" + e[0], "fp_" + e[0], 0.3]], C_FUR, 6, false, false)
		sph("fp_" + e[0], 0.006 * S, Vector3(0, -0.002, -0.002) * S, C_BROWN.darkened(0.2), Vector3(1.0, 0.7, 1.3), 5, 2)
		var b0: Vector3 = _rest_g[B["ha_" + e[0]]].origin
		var b1: Vector3 = _rest_g[B["hb_" + e[0]]].origin
		var b2: Vector3 = _rest_g[B["hp_" + e[0]]].origin
		sph("ha_" + e[0], 0.02 * S, Vector3(0, -0.012, -0.008) * S, C_FUR, Vector3(0.8, 1.0, 1.15), 7, 4)
		tube([b1, b2], [0.006 * S, 0.005 * S], [["hb_" + e[0], "hb_" + e[0], 0.0], ["hp_" + e[0], "hp_" + e[0], 0.0]], C_FUR, 5, false, false)
		sph("hp_" + e[0], 0.007 * S, Vector3(0, -0.002, -0.014) * S, C_BROWN.darkened(0.2), Vector3(0.8, 0.5, 2.4), 5, 2)
	paint_tag = ""
	mark("legs")
	# ---- the tail: bigger than the squirrel, bushy, with a silver fringe
	paint_tag = "tail"
	var tp := []
	var tr := []
	var tw := []
	var radii := [0.014, 0.03, 0.04, 0.045, 0.044, 0.036]
	for i in 6:
		tp.append(_rest_g[B["tail%d" % i]].origin)
		tr.append(Vector2(float(radii[i]) * 1.15, float(radii[i]) * 0.75) * S)
		tw.append(["tail%d" % i, "tail%d" % i, 0.0])
	tp.append((tp[5] as Vector3) + Vector3(0, 0, 0.035) * S)
	tr.append(Vector2(0.02, 0.014) * S)
	tw.append(["tail5", "tail5", 0.0])
	tube(tp, tr, tw, C_TAIL, 10, true, true, Vector3(0, 1, 0))
	paint_tag = ""
	mark("tail")
	paint = Callable()

# ------------------------------------------------------------------ the pose
func _cv(k: String, d := 0.0) -> float:
	if ch.has(k) and not (ch[k] is Vector3):
		return float(ch[k])
	return d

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
		g = "stand" if spd < 0.05 else ("walk" if spd < 0.6 else "bound")
	gait_now = g
	var moving := g != "stand" and a not in ["leap", "freeze"]
	var tail_up := _cv("tail_up", 0.75)
	var curl := _cv("tail_curl", 0.6)
	var flick := _cv("tail_flick", 0.0)
	var ears := _cv("ears", 0.3)
	var crouch := _cv("crouch", 0.0)
	var mouth := _cv("mouth", 0.0)
	var frozen := a == "freeze"
	if idle and not frozen:
		_blink_t -= dt
		if _blink_t <= 0.0:
			_blink_t = randf_range(1.5, 4.0)
			_blink = 1.0
		_twitch_t -= dt
		if _twitch_t <= 0.0:
			_twitch_t = randf_range(0.6, 2.2)
			_twitch = 1.0
	_blink = maxf(0.0, _blink - dt * 9.0)
	_twitch = maxf(0.0, _twitch - dt * 6.0)
	var blink := maxf(sin(PI * _blink) if _blink > 0.0 else 0.0, _cv("blink"))
	var sit_t := 1.0 if (pose_name == "sit" and not moving) else 0.0
	var root_y := 0.0
	var hip_p := 0.0
	var ch_p := 0.0
	var nk_p := 0.0
	var hd_p := 0.0
	var hd_y := 0.0
	var paws_up := 0.0        # front paws up at the chest (sit, hold, nibble)
	var dig := 0.0
	var scratch := 0.0
	var tail_jerk := 0.0
	var tail_wave := 0.0
	var leap_air := -1.0
	match a:
		"freeze":
			sit_t = 1.0
			ears = 1.0
			tail_up = 1.0
			curl = 0.9
		"flick":
			# three quick jerks of the tail (the book's gesture)
			var f3 := fmod(k * 3.0, 1.0)
			tail_jerk = sin(PI * clampf(f3 / 0.45, 0.0, 1.0)) * float(f3 < 0.45)
			var n := int(k * 3.0)
			if f3 > 0.15 and not _sent.has("f%d" % n):
				_sent["f%d" % n] = true
				flicked.emit()
		"chatter":
			mouth = maxf(mouth, 0.6 * absf(sin(act_t * 34.0)) * (1.0 - _ss(0.85, 1.0, k)))
			tail_wave = 1.0
			sit_t = maxf(sit_t, 0.6)
			hd_p += 0.1
			ears = 1.0
			var n2 := int(k * 3.0)
			if not _sent.has("c%d" % n2):
				_sent["c%d" % n2] = true
				chattered.emit()
		"nibble", "hold":
			sit_t = 1.0
			paws_up = _ss(0.0, 0.15, k) * (1.0 - _ss(0.88, 1.0, k))
			if a == "nibble":
				mouth = maxf(mouth, 0.4 * absf(sin(act_t * 26.0)) * paws_up)
				hd_p += -0.25 * paws_up
			else:
				hd_p += 0.15 * paws_up
				hd_y += 0.25 * sin(act_t * 3.0) * paws_up
		"leap":
			leap_air = air_k()
			var squat := _ss(0.0, 0.15, k) * (1.0 - _ss(0.15, 0.22, k)) + _ss(0.78, 0.86, k) * (1.0 - _ss(0.86, 1.0, k))
			crouch = maxf(crouch, squat)
			tail_up = lerpf(tail_up, 0.1, sin(PI * clampf(leap_air, 0.0, 1.0)))
		"dig":
			dig = _ss(0.0, 0.1, k) * (1.0 - _ss(0.9, 1.0, k))
			crouch = maxf(crouch, 0.3 * dig)
			hd_p += -0.35 * dig
		"scratch":
			scratch = _ss(0.0, 0.12, k) * (1.0 - _ss(0.88, 1.0, k))
			sit_t = maxf(sit_t, 0.7)
	paws_up = maxf(paws_up, 0.85 * sit_t if a == "" else paws_up)
	w_sit = lerpf(w_sit, sit_t, minf(1.0, dt * 10.0))
	crouch = _sm("crouch", crouch, 12.0, dt)
	tail_up = _sm("tail_up", tail_up, 8.0, dt)
	curl = _sm("curl", curl, 6.0, dt)
	ears = _sm("ears", ears, 10.0, dt)
	# moving: a walk, or the bound (front paws together, the hind feet past them)
	var legs := [[0.0, 0.0], [0.0, 0.0], [0.0, 0.0], [0.0, 0.0]]   # fl fr hl hr: [lift, reach]
	if moving and a == "":
		var stride := (0.06 if g == "walk" else 0.18) * SIZE
		phase = fmod(phase + dt * maxf(spd, 0.2) / maxf(stride * 2.0, 0.05), 1.0)
		var th := TAU * phase
		if g == "walk":
			var offs := [0.0, 0.5, 0.75, 0.25]
			for i in 4:
				var s2 := sin(th + TAU * float(offs[i]))
				legs[i] = [maxf(0.0, s2) * 0.5, cos(th + TAU * float(offs[i])) * 0.5]
		else:
			var front := sin(th)
			for i in 4:
				var s3 := front if i < 2 else -front
				legs[i] = [maxf(0.0, s3) * 0.8, s3 * 0.9]
			hip_p += 0.25 * sin(th)
			root_y += 0.03 * SIZE * maxf(0.0, sin(th + 0.5))
			tail_wave = 0.6
		tail_up = minf(tail_up, 0.45)
	# ---- write the bones
	reset_pose()
	pose("root", Vector3.ZERO, Vector3(0, root_y - 0.018 * SIZE * crouch + 0.01 * SIZE * w_sit, 0))
	# sitting up: the hips tip back, the chest rises above them
	pose("hips", Vector3(hip_p + 1.05 * w_sit + 0.1 * crouch, 0, 0), Vector3(0, -0.012 * SIZE * w_sit, 0.012 * SIZE * w_sit))
	pose("chest", Vector3(ch_p - 0.2 * w_sit - 0.1 * crouch, 0, 0))
	var look_on := ch.has("look") and ch["look"] is Vector3
	if look_on:
		_compute()
		var av := aim("neck", ch["look"])
		_look = _look.lerp(Vector2(clampf(av.x, -1.3, 1.3), clampf(av.y, -0.8, 0.8)), 0.25)
	_look_w = lerpf(_look_w, 1.0 if look_on else 0.0, minf(1.0, dt * 6.0))
	var ly := _look.x * _look_w
	var lp := _look.y * _look_w
	var jitter := 0.0 if frozen else 0.12 * _twitch * sin(t * 40.0)
	pose("neck", Vector3(nk_p - 0.75 * w_sit + lp * 0.4, ly * 0.4, 0))
	pose("head", Vector3(hd_p + 0.1 * w_sit + lp * 0.6 + jitter, ly * 0.6 + hd_y, 0))
	pose("jaw", Vector3(0.5 * mouth, 0, 0))
	for e in ["l", "r"]:
		pose("eye_" + e, Vector3.ZERO, Vector3.ZERO, Vector3(1.0, maxf(0.08, 1.0 - 0.95 * blink), 1.0))
		pose("ear_" + e, Vector3(-0.3 * (1.0 - ears), 0, 0))
	# the arms: at the chest when sitting (holding), reaching down to walk or dig
	for i in 2:
		var e := "l" if i == 0 else "r"
		var sx := -1.0 if i == 0 else 1.0
		var L: Array = legs[i]
		var dg := dig * sin(act_t * 18.0 + i * PI)
		pose("fa_" + e, Vector3(-0.4 * float(L[1]) + 0.9 * paws_up + 0.5 * dg, 0, -sx * 0.25 * paws_up))
		pose("fb_" + e, Vector3(0.5 * float(L[0]) + 1.4 * paws_up + 0.6 * absf(dg), 0, 0))
		pose("fp_" + e, Vector3(-0.4 * float(L[0]) + 0.5 * paws_up, 0, 0))
	for i in 2:
		var e := "l" if i == 0 else "r"
		var L: Array = legs[2 + i]
		var sc := scratch * sin(act_t * 30.0) * float(i == 1)
		pose("ha_" + e, Vector3(-0.5 * float(L[1]) - 1.1 * w_sit - 0.6 * crouch + 0.6 * sc, 0, 0))
		pose("hb_" + e, Vector3(0.8 * float(L[0]) + 0.9 * w_sit + 0.9 * crouch + 0.8 * absf(sc), 0, 0))
		pose("hp_" + e, Vector3(-0.3 * float(L[0]) - 0.2 * w_sit - 0.3 * crouch, 0, 0))
	# the tail: up and curled over its back like a question mark, trailing when it runs;
	# flicks (jerks), a wave while it chatters, never quite still
	var wv := tail_wave * sin(t * 14.0)
	for i in 6:
		var up := -0.95 * tail_up * float(i == 0) - 0.55 * tail_up * float(i == 1) + curl * tail_up * (0.3 + 0.06 * i) * float(i >= 2)
		var jerk := -0.5 * tail_jerk * float(i <= 1) + 0.35 * tail_jerk * float(i >= 3)
		var fl := flick * 0.3 * sin(t * 20.0 - i) + (0.05 * sin(t * 2.3 - 0.7 * i) if (idle and not frozen) else 0.0)
		# sitting up, the hips tip back: the tail's root takes that back out so it rises behind
		pose("tail%d" % i, Vector3(up + jerk - 1.2 * w_sit * float(i == 0) + 0.25 * w_sit * float(i == 1), fl + 0.15 * wv * float(i >= 2), 0))
	_compute()
	# feet on the ground in a crouch or a sit: the root rides down by the shins' fold (kept simple)
	if _sock != null:
		_sock.transform = _paws_at()

func shown() -> Dictionary:
	return sm.duplicate()

# ------------------------------------------------------------------ the far build (brief 137)
## Beyond 12 m from the lens: about 190 triangles: the grey body with its pale belly, the head and
## snout, the ears, four legs and the big tail (what reads at that size is the tail's curl).
func _far_shapes(_level: int) -> void:
	var S := SIZE
	var hg: Vector3 = rest_at("hips")
	var cg: Vector3 = rest_at("chest")
	paint = func(_p: Vector3, n: Vector3, c: Color, _tag: String) -> Color:
		return C_BELLY if n.y < -0.55 else c
	tube([cg + Vector3(0, 0.004, -0.03) * S, cg, hg.lerp(cg, 0.5), hg, hg + Vector3(0, -0.004, 0.035) * S],
		[Vector2(0.02, 0.022) * S, Vector2(0.034, 0.038) * S, Vector2(0.038, 0.042) * S, Vector2(0.044, 0.046) * S, Vector2(0.024, 0.024) * S],
		[["chest", "chest", 0.0], ["chest", "chest", 0.0], ["chest", "hips", 0.5], ["hips", "hips", 0.0], ["hips", "hips", 0.0]], C_FUR, 4, true, true)
	paint = Callable()
	far_chain(["chest", "neck", "head"], [0.022 * S, 0.02 * S, 0.02 * S], C_FUR, 3)
	far_ball("head", Vector3.ZERO, Vector3(0.92, 0.95, 1.05) * 0.026 * S, 5, 3, func(_d): return C_FUR)
	far_ball("head", Vector3(0, -0.006, -0.026) * S, Vector3(1.0, 0.9, 1.2) * 0.014 * S, 4, 2, func(d): return C_BELLY if d.y < -0.3 else C_FUR)
	for e in ["l", "r"]:
		far_ball("ear_" + e, Vector3(0, 0.008, 0) * S, Vector3(0.008, 0.012, 0.004) * S, 3, 2, func(_d): return C_FUR.lerp(C_BROWN, 0.5))
		far_chain(["fa_" + e, "fb_" + e, "fp_" + e], [0.01 * S, 0.007 * S, 0.006 * S], C_FUR, 3)
		far_chain(["ha_" + e, "hb_" + e, "hp_" + e], [0.018 * S, 0.01 * S, 0.007 * S], C_FUR, 3, Vector3(0, 0, -0.02) * S)
	var tn := []
	var tr := []
	for i in 6:
		tn.append("tail%d" % i)
		tr.append((0.022 + 0.02 * sin(PI * (i + 0.5) / 6.0)) * S)
	far_chain(tn, tr, C_TAIL, 4, Vector3.ZERO, true)
