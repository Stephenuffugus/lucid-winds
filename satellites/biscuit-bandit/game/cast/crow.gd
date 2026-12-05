class_name CastCrow
extends CastRig
## THE CROW (CAST lane; the owner, 22:55 UTC 4 Dec: the first animal friend who
## HELPS, "a crow to help you solve puzzles to get you in places"). One skinned
## mesh on the cast's rig, 1 draw call plus its shadow, under 1,500 triangles.
## Glossy blue-black, a bright eye with a pale ring, a thick beak, the fingered
## wing tips of a crow. Bigger than life (SIZE) so it reads on a wall top from
## eight metres. What it does in the game is being designed: this is its body.
##
## It has no brain. Whoever owns it moves the node; the legs walk (under 0.7 m/s)
## or hop (faster) by themselves from the node's own speed. Local -Z is forward,
## the feet at y = 0 (stand it on a wall top, a gutter, a branch).
##   set_mood(m)          "calm" "curious" "pleased" "wary"
##   set_channels(dict)   head_tilt, look, beak, wings, flap, tail_fan, tail_up, crouch, puff, blink
##   act(name, s, at)     "hop" "caw" "fly" "land" "pick" "drop" "peck" "tug" "strut" "tilt" "bob"
##   air_k()              0..1 while "hop" or "fly" is in the air; move the node along
##                        CastCrow.arc(from, to, air_k(), height)
##   beak_socket()        a node at the beak's tip: a small thing it carries goes there
## Signals: picked(at) when the beak closes on a thing, dropped() when it lets go,
## pecked(at) at each peck, tugged(at) at each pull, cawed() at each caw.

signal picked(at: Vector3)
signal dropped()
signal pecked(at: Vector3)
signal tugged(at: Vector3)
signal cawed()
signal hello_answered(answer: String)

const SIZE := 1.75
const C_BLACK := Color(0.075, 0.075, 0.095)
const C_SHEEN := Color(0.24, 0.26, 0.4)
const C_BEAK := Color(0.11, 0.11, 0.12)
const C_LEG := Color(0.16, 0.16, 0.17)
const C_EYE := Color(0.14, 0.08, 0.05)
const C_RING := Color(0.62, 0.64, 0.7)

const MOODS := {
	"calm":    {"head_tilt": 0.0, "beak": 0.0, "wings": 0.0, "flap": 0.0, "tail_fan": 0.1, "tail_up": 0.0, "crouch": 0.0, "puff": 0.1},
	"curious": {"head_tilt": 0.45, "beak": 0.0, "wings": 0.0, "flap": 0.0, "tail_fan": 0.15, "tail_up": 0.15, "crouch": 0.1, "puff": 0.0},
	"pleased": {"head_tilt": 0.1, "beak": 0.0, "wings": 0.08, "flap": 0.0, "tail_fan": 0.45, "tail_up": 0.35, "crouch": 0.0, "puff": 0.45},
	"wary":    {"head_tilt": 0.0, "beak": 0.0, "wings": 0.05, "flap": 0.0, "tail_fan": 0.0, "tail_up": -0.25, "crouch": 0.35, "puff": 0.0},
}
const ACTS := {"hop": 0.45, "caw": 1.5, "fly": 1.6, "land": 0.8, "pick": 1.0, "drop": 0.6, "peck": 1.2, "tug": 1.6, "strut": 2.4, "tilt": 1.6, "bob": 1.0}
const AIR := {"hop": [0.18, 0.78], "fly": [0.14, 0.86]}

var mood := "calm"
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
var _blink_t := 2.0
var _blink := 0.0
var _look := Vector2.ZERO
var _look_w := 0.0
var _sock: Node3D = null
var _sent := {}
var _idle_t := 3.0
var _idle_tilt := 0.0

func set_mood(m: String) -> void:
	if MOODS.has(m):
		mood = m

func set_gait(g: String) -> void:
	gait = g

func set_channels(c: Dictionary) -> void:
	ch = c

## One gesture; `at` (a world point) aims pick, peck, tug and the eye of tilt. False for an unknown name.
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

## 0..1 across the part of a hop or a flight in the air, else -1.
func air_k() -> float:
	if not AIR.has(act_name):
		return -1.0
	var r: Array = AIR[act_name]
	var k := act_k()
	if k < float(r[0]) or k > float(r[1]):
		return -1.0
	return (k - float(r[0])) / (float(r[1]) - float(r[0]))

## A point on a hop or a short flight from a to b (where the feet stand) at k, peaking h above the higher end.
static func arc(a: Vector3, b: Vector3, k: float, h := 0.6) -> Vector3:
	var p := a.lerp(b, k)
	var top := maxf(a.y, b.y) + h
	var base := lerpf(a.y, b.y, k)
	p.y = base + (top - lerpf(a.y, b.y, 0.5)) * 4.0 * k * (1.0 - k)
	return p

## A node at the beak's tip: what the crow carries goes here (reparent it with identity).
func beak_socket() -> Node3D:
	if _sock == null:
		_sock = Node3D.new()
		_sock.name = "Beak"
		add_child(_sock)
		_sock.transform = _beak_tip()
	return _sock

func _beak_tip() -> Transform3D:
	return (_G[B["head"]] as Transform3D) * Transform3D(Basis(), Vector3(0, -0.012, -0.085) * SIZE)

func blob_radius() -> float:
	return 0.13 * SIZE

func _aabb() -> AABB:
	return AABB(Vector3(-0.6, -0.1, -0.6) * SIZE, Vector3(1.2, 1.0, 1.2) * SIZE)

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
	return to_global(Vector3(0, 0, -0.7))

func hello_kind() -> String:
	return "ask"

## A first hello: the clever tilt at her and a soft caw; a second soon after, a bob
## and a hop toward her; then a caw (enough for now).
func on_dog_hello(dog: Node) -> void:
	if not hello_enabled:
		return
	hello_n = hello_n + 1 if (_hello_last > -50.0 and t - _hello_last < HELLO_AGAIN) else 0
	_hello_last = t
	hello_answer = ["tilt", "bob", "caw"][mini(hello_n, 2)]
	var at = CastRig.dog_head_of(dog) if dog is Node3D else null
	act(hello_answer, 0.0, at)
	if at is Vector3:
		set_channels({"look": at})
	if dog is Node3D and dog.has_method("greet"):
		dog.call("greet", 2.0, global_position + Vector3(0, 0.25 * SIZE, 0))
	hello_answered.emit(hello_answer)

# ------------------------------------------------------------------ the shapes
func _sheen(p: Vector3, n: Vector3, c: Color, tag: String) -> Color:
	if tag != "feather":
		return c
	# glossy blue-black: the upward and the sunward faces catch a blue-purple sheen
	var k := clampf((n.y - 0.25) * 1.2 + 0.15 * n.x, 0.0, 1.0)
	return c.lerp(C_SHEEN, k * 0.4)

func _build() -> void:
	far_at = [12.0]                  # (brief 137) the cheap build beyond 12 m from the lens
	var S := SIZE
	bone("root", "", Vector3.ZERO)
	bone("body", "root", Vector3(0, 0.15, 0) * S, Vector3(0.0, 0, 0))
	bone("neck", "body", Vector3(0, 0.045, -0.06) * S)
	bone("head", "neck", Vector3(0, 0.045, -0.02) * S)
	bone("jaw", "head", Vector3(0, -0.014, -0.028) * S)
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("eye_" + e[0], "head", Vector3(sx * 0.031, 0.008, -0.014) * S, Vector3(0, -sx * 1.25, 0))
		bone("wing_" + e[0], "body", Vector3(sx * 0.05, 0.035, -0.045) * S)
		bone("wing1_" + e[0], "wing_" + e[0], Vector3(0, -0.012, 0.1) * S)
		bone("wing2_" + e[0], "wing1_" + e[0], Vector3(0, -0.012, 0.085) * S)
		bone("leg_" + e[0], "body", Vector3(sx * 0.025, -0.045, 0.012) * S)
		bone("shin_" + e[0], "leg_" + e[0], Vector3(0, -0.042, 0.008) * S)
		bone("foot_" + e[0], "shin_" + e[0], Vector3(0, -0.057, -0.012) * S)
	bone("tail", "body", Vector3(0, -0.025, 0.085) * S)
	paint = _sheen
	paint_tag = "feather"
	var bk := C_BLACK
	# the body: a breast, the back, tapering to the vent; the neck into the head
	tube([Vector3(0, 0.178, -0.088) * S, Vector3(0, 0.168, -0.058) * S, Vector3(0, 0.152, -0.005) * S, Vector3(0, 0.138, 0.052) * S, Vector3(0, 0.124, 0.098) * S],
		[Vector2(0.03, 0.03) * S, Vector2(0.052, 0.058) * S, Vector2(0.056, 0.062) * S, Vector2(0.044, 0.047) * S, Vector2(0.02, 0.018) * S],
		[["neck", "body", 0.6], ["body", "body", 0.0], ["body", "body", 0.0], ["body", "body", 0.0], ["body", "tail", 0.3]], bk, 10, true, true)
	tube([Vector3(0, 0.17, -0.072) * S, Vector3(0, 0.205, -0.08) * S, Vector3(0, 0.232, -0.083) * S],
		[0.032 * S, 0.029 * S, 0.03 * S], [["body", "neck", 0.5], ["neck", "neck", 0.0], ["head", "head", 0.0]], bk, 8, false, false)
	mark("body")
	# the head: round, a flat brow; the thick beak, a little hooked; throat hackles
	sph("head", 0.041 * S, Vector3(0, -0.002, 0.004) * S, bk, Vector3(0.92, 0.9, 1.15), 12, 7)
	cone("head", 0.019 * S, 0.08 * S, Vector3(0, -0.004, -0.028) * S, C_BEAK, Vector3(-PI * 0.5 - 0.1, 0, 0), Vector3(0.82, 1.0, 1.2), 8, 0.0)
	cone("jaw", 0.012 * S, 0.055 * S, Vector3(0, -0.001, 0.0) * S, C_BEAK.lightened(0.05), Vector3(-PI * 0.5 + 0.08, 0, 0), Vector3(0.85, 1.0, 0.7), 6, 0.0)
	sph("head", 0.022 * S, Vector3(0, -0.026, -0.018) * S, bk, Vector3(1.0, 0.8, 1.2), 6, 3)
	mark("head")
	paint_tag = ""
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var en: String = "eye_" + e[0]
		sph(en, 0.0125 * S, Vector3(0, 0, 0.002 * S), C_RING, Vector3(1, 1, 0.5), 7, 3)
		sph(en, 0.0105 * S, Vector3(0, 0, -0.002 * S), C_EYE, Vector3(1, 1, 0.55), 7, 3)
		sph(en, 0.0042 * S, Vector3(0.003 * S, 0.004 * S, -0.0075 * S), Color(1, 1, 1), Vector3(1, 1, 0.5), 4, 2)
	mark("eyes")
	paint_tag = "feather"
	# the wings: a flat panel each (folded along the side, broad face out), the four
	# fingered primaries at the tip that spread in flight
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var w0: String = "wing_" + e[0]
		var w1: String = "wing1_" + e[0]
		var w2: String = "wing2_" + e[0]
		var g0: Vector3 = _rest_g[B[w0]].origin
		var g1: Vector3 = _rest_g[B[w1]].origin
		var g2: Vector3 = _rest_g[B[w2]].origin
		var tip := g2 + Vector3(0, -0.008, 0.06) * S
		var side := Vector3(sx * 0.004 * S, 0, 0)
		tube([g0 + side, g0.lerp(g1, 0.5) + side, g1 + side, g2 + side, tip + side],
			[Vector2(0.007, 0.04) * S, Vector2(0.007, 0.05) * S, Vector2(0.006, 0.048) * S, Vector2(0.005, 0.034) * S, Vector2(0.002, 0.012) * S],
			[[w0, w0, 0.0], [w0, w1, 0.5], [w1, w1, 0.0], [w2, w2, 0.0], [w2, w2, 0.0]], bk, 6, true, true, Vector3(0, 1, 0))
		var l2: Transform3D = _rest_g[B[w2]].affine_inverse()
		for f in 4:
			var off := Vector3(0, (0.012 - 0.008 * f) * S, (0.02 + 0.012 * f) * S)
			boxm(w2, Vector3(0.003 * S, 0.011 * S, 0.075 * S), l2 * (g2 + off + Vector3(0, 0, 0.035 * S)), bk.lightened(0.02 * f), Vector3(0.12 * f, 0, 0))
	mark("wings")
	# the tail: a long flat fan, square at the end
	var tg: Vector3 = _rest_g[B["tail"]].origin
	tube([tg, tg + Vector3(0, -0.018, 0.08) * S, tg + Vector3(0, -0.035, 0.165) * S],
		[Vector2(0.03, 0.009) * S, Vector2(0.042, 0.006) * S, Vector2(0.05, 0.005) * S], [["tail", "tail", 0.0], ["tail", "tail", 0.0], ["tail", "tail", 0.0]], bk, 6, false, true, Vector3(0, 1, 0))
	mark("tail")
	paint_tag = ""
	# the legs: feathered thighs, thin dark shanks, three toes forward and one back
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var lg: String = "leg_" + e[0]
		var sh: String = "shin_" + e[0]
		var ft: String = "foot_" + e[0]
		var a: Vector3 = _rest_g[B[lg]].origin
		var b: Vector3 = _rest_g[B[sh]].origin
		var c: Vector3 = _rest_g[B[ft]].origin
		tube([a, b], [0.018 * S, 0.011 * S], [[lg, lg, 0.0], [lg, sh, 0.3]], bk, 6, false, true)
		tube([b, b.lerp(c, 0.5), c + Vector3(0, 0.004, 0) * S], [0.0055 * S, 0.0048 * S, 0.0045 * S], [[sh, sh, 0.0], [sh, sh, 0.0], [ft, ft, 0.0]], C_LEG, 4, false, false)
		for toe in [[-0.35, -1.0], [0.0, -1.0], [0.35, -1.0], [0.0, 1.0]]:
			var ang: float = toe[0]
			var back: float = toe[1]
			var d := Vector3(sin(ang) * -back, 0, back * cos(ang)) * (0.032 if back < 0 else 0.022) * S
			strand(ft, Vector3(0, 0.002 * S, 0), Vector3(0, 0.002 * S, 0) + _rest_g[B[ft]].basis.inverse() * d, 0.0042 * S, C_LEG)
	mark("legs")
	paint = Callable()

# ------------------------------------------------------------------ the pose
func _cv(k: String, d := 0.0) -> float:
	if ch.has(k) and not (ch[k] is Vector3):
		return float(ch[k])
	return float((MOODS[mood] as Dictionary).get(k, d))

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
		g = "stand" if spd < 0.05 else ("walk" if spd < 0.7 else "hop")
	gait_now = g
	var moving := g != "stand" and a != "fly"
	var tilt := _cv("head_tilt")
	var beak := _cv("beak")
	var wings := _cv("wings")
	var flap := _cv("flap")
	var fan := _cv("tail_fan")
	var tail_up := _cv("tail_up")
	var crouch := _cv("crouch")
	var puff := _cv("puff")
	# idle: blinks, and the clever tilt now and then by itself
	if idle:
		_blink_t -= dt
		if _blink_t <= 0.0:
			_blink_t = randf_range(1.5, 4.5)
			_blink = 1.0
		_idle_t -= dt
		if _idle_t <= 0.0:
			_idle_t = randf_range(2.5, 6.0)
			_idle_tilt = randf_range(-0.5, 0.5) if randf() < 0.7 else 0.0
		tilt += _idle_tilt
	_blink = maxf(0.0, _blink - dt * 8.0)
	var blink := maxf(sin(PI * _blink) if _blink > 0.0 else 0.0, _cv("blink"))
	var root_y := 0.0
	var root_z := 0.0
	var bd_p := 0.0               # the body's pitch from its rest tilt: + nose down
	var nk_p := 0.0
	var hd_p := 0.0
	var hd_y := 0.0
	var hd_z := 0.0
	var nk_z := 0.0               # the neck reaching forward (pecks, caws)
	var legs := [[0.0, 0.0], [0.0, 0.0]]     # [lift, forward] per leg
	var flap_amp := 0.0
	var flap_rate := 9.0
	var bob := 0.0
	# ---- the acts
	match a:
		"hop":
			var air := air_k()
			var squat := _ss(0.0, 0.18, k) * (1.0 - _ss(0.18, 0.3, k)) + _ss(0.75, 0.85, k) * (1.0 - _ss(0.85, 1.0, k))
			crouch = maxf(crouch, squat * 0.8)
			wings = maxf(wings, 0.25 * sin(PI * clampf(air, 0.0, 1.0)))
			if air >= 0.0:
				for i in 2:
					legs[i][0] = 0.5
			tail_up += 0.3 * squat
		"caw":
			var c3 := fmod(k * 3.0, 1.0)
			var on := _ss(0.0, 0.15, c3) * (1.0 - _ss(0.45, 0.7, c3))
			beak = maxf(beak, 0.9 * on)
			nk_z += 0.35 * on
			hd_p += -0.25 * on
			bd_p += 0.12 * on
			tail_up += 0.5 * on
			fan = maxf(fan, 0.4 * on)
			wings = maxf(wings, 0.1 * on)
			puff = maxf(puff, 0.3 * on)
			var n := int(k * 3.0)
			if on > 0.5 and not _sent.has("caw%d" % n):
				_sent["caw%d" % n] = true
				cawed.emit()
		"fly":
			var air := air_k()
			var spring := _ss(0.0, 0.1, k) * (1.0 - _ss(0.1, 0.16, k))
			crouch = maxf(crouch, spring * 0.9)
			var open := _ss(0.08, 0.2, k) * (1.0 - _ss(0.86, 0.98, k))
			wings = maxf(wings, open)
			flap_amp = 0.9 * open * (1.0 - 0.5 * _ss(0.4, 0.75, k)) + 0.4 * _ss(0.78, 0.86, k) * (1.0 - _ss(0.9, 0.98, k))
			flap_rate = 11.0
			fan = maxf(fan, open * (0.6 + 0.4 * _ss(0.7, 0.86, k)))
			bd_p = lerpf(bd_p, 0.35, open)       # level in the air
			hd_p += 0.25 * open
			if air >= 0.0:
				for i in 2:
					legs[i][0] = 0.8 * (1.0 - _ss(0.75, 1.0, air))
					legs[i][1] = -0.4 + 0.9 * _ss(0.7, 1.0, air)
		"land":
			var open2 := 1.0 - _ss(0.4, 0.95, k)
			wings = maxf(wings, open2)
			flap_amp = 0.6 * open2
			flap_rate = 13.0
			fan = maxf(fan, 0.8 * open2)
			crouch = maxf(crouch, 0.5 * (1.0 - _ss(0.2, 0.7, k)))
			tail_up += 0.4 * open2
		"pick", "drop", "peck", "tug":
			var tgt_l := Vector3(0, 0, -0.16 * SIZE)
			if act_at is Vector3:
				tgt_l = global_transform.affine_inverse() * (act_at as Vector3)
			var reach := clampf(-tgt_l.z / (0.16 * SIZE), 0.3, 1.6)
			var low := clampf(1.0 - tgt_l.y / (0.22 * SIZE), 0.0, 1.4)
			var down := 0.0
			match a:
				"pick":
					down = _ss(0.0, 0.35, k) * (1.0 - _ss(0.65, 1.0, k))
					beak = maxf(beak, 0.7 * _ss(0.15, 0.35, k) * (1.0 - _ss(0.45, 0.52, k)))
					if k >= 0.5 and not _sent.has("pick"):
						_sent["pick"] = true
						picked.emit(act_at if act_at is Vector3 else to_global(tgt_l))
				"drop":
					down = 0.3 * sin(PI * k)
					beak = maxf(beak, 0.8 * _ss(0.25, 0.45, k))
					hd_y += 0.3 * sin(k * TAU * 2.0)
					if k >= 0.4 and not _sent.has("drop"):
						_sent["drop"] = true
						dropped.emit()
				"peck":
					var p3 := fmod(k * 3.0, 1.0)
					down = 0.55 + 0.45 * sin(PI * clampf(p3 / 0.5, 0.0, 1.0)) * float(p3 < 0.5)
					down *= _ss(0.0, 0.1, k) * (1.0 - _ss(0.9, 1.0, k))
					var n3 := int(k * 3.0)
					if p3 > 0.22 and not _sent.has("peck%d" % n3):
						_sent["peck%d" % n3] = true
						pecked.emit(act_at if act_at is Vector3 else to_global(tgt_l))
				"tug":
					var grab := _ss(0.0, 0.25, k) * (1.0 - _ss(0.88, 1.0, k))
					var pull := maxf(0.0, sin((k - 0.25) * TAU * 1.6)) * float(k > 0.25)
					down = grab * (1.0 - 0.35 * pull)
					root_z += 0.06 * SIZE * pull * grab
					bd_p += -0.3 * pull * grab
					wings = maxf(wings, 0.35 * grab)
					flap_amp = 0.25 * pull * grab
					beak = maxf(beak, 0.6 * _ss(0.1, 0.22, k) * (1.0 - _ss(0.24, 0.3, k)))
					var n2 := int((k - 0.25) * 1.6)
					if pull > 0.8 and not _sent.has("tug%d" % n2):
						_sent["tug%d" % n2] = true
						tugged.emit(act_at if act_at is Vector3 else to_global(tgt_l))
			bd_p += (0.55 * low) * down
			nk_p += (-0.9 * low - 0.2) * down
			hd_p += (-0.5 * low) * down
			nk_z += 0.4 * reach * down
			crouch = maxf(crouch, 0.25 * down * low)
			tail_up += 0.5 * down
		"strut":
			var st := _ss(0.0, 0.1, k) * (1.0 - _ss(0.9, 1.0, k))
			puff = maxf(puff, 0.6 * st)
			tail_up += 0.45 * st
			fan = maxf(fan, 0.6 * st)
			bd_p += -0.15 * st
			hd_p += 0.15 * st
			var sp := fmod(k * 6.0, 1.0)
			var leg_i := int(k * 6.0) % 2
			legs[leg_i][0] = 0.6 * sin(PI * sp) * st
			legs[leg_i][1] = 0.5 * (sp - 0.5) * st
			bob = sin(TAU * k * 6.0) * st
			wings = maxf(wings, 0.08 * st)
		"tilt":
			var s1 := _ss(0.0, 0.2, k) * (1.0 - _ss(0.45, 0.55, k))
			var s2 := _ss(0.5, 0.65, k) * (1.0 - _ss(0.88, 1.0, k))
			tilt += 0.75 * s1 - 0.75 * s2
			hd_y += 0.35 * s1 - 0.35 * s2
		"bob":
			var b2 := sin(PI * clampf(k * 2.0, 0.0, 1.0)) + sin(PI * clampf(k * 2.0 - 1.0, 0.0, 1.0))
			bd_p += 0.35 * b2
			nk_p += -0.3 * b2
			tail_up += 0.5 * b2
	# ---- walking and hopping by its own speed
	if moving and a == "":
		if g == "walk":
			phase = fmod(phase + dt * maxf(spd, 0.15) / (0.16 * SIZE), 1.0)
			var th := TAU * phase
			for i in 2:
				var sg := 1.0 if i == 0 else -1.0
				legs[i][0] = 0.5 * maxf(0.0, sin(th) * sg)
				legs[i][1] = 0.5 * cos(th) * sg
			bob = sin(th * 2.0)
			root_y += 0.006 * SIZE * absf(sin(th))
		else:
			phase = fmod(phase + dt * maxf(spd, 0.5) / (0.35 * SIZE), 1.0)
			var hp := sin(PI * phase)
			root_y += 0.06 * SIZE * hp
			for i in 2:
				legs[i][0] = 0.45 * hp
			wings = maxf(wings, 0.15 * hp)
			tail_up += 0.3 * (1.0 - hp)
	# ---- smoothing the channels that hold a pose
	tilt = _sm("tilt", tilt, 7.0, dt)
	beak = _sm("beak", beak, 22.0, dt)
	wings = _sm("wings", wings, 9.0, dt)
	fan = _sm("fan", fan, 8.0, dt)
	tail_up = _sm("tail_up", tail_up, 9.0, dt)
	crouch = _sm("crouch", crouch, 10.0, dt)
	puff = _sm("puff", puff, 5.0, dt)
	flap_amp = maxf(flap_amp, flap * 0.9)
	# ---- write the bones
	reset_pose()
	var cr := crouch
	root_y += -0.04 * SIZE * cr
	pose("root", Vector3.ZERO, Vector3(0, root_y, root_z))
	pose("body", Vector3(-bd_p - 0.1 * cr, 0, 0), Vector3(0, 0, 0), Vector3.ONE * (1.0 + 0.12 * puff))
	# the look: the neck and head turn to a point; a crow looks with one eye, so it tilts
	var look_on := ch.has("look") and ch["look"] is Vector3
	if look_on or (act_at is Vector3 and a in ["tilt"]):
		_compute()
		var lp: Vector3 = ch["look"] if look_on else act_at
		var av := aim("neck", lp)
		_look = _look.lerp(Vector2(clampf(av.x, -1.6, 1.6), clampf(av.y, -0.8, 0.8)), 0.2)
	_look_w = lerpf(_look_w, 1.0 if (look_on or a == "tilt") else 0.0, minf(1.0, dt * 5.0))
	var ly := _look.x * _look_w
	var lpt := _look.y * _look_w
	pose("neck", Vector3(nk_p - 0.1 * cr - lpt * 0.4 + 0.12 * bob, ly * 0.45, 0), Vector3(0, -0.012 * SIZE * nk_z, -0.05 * SIZE * nk_z + 0.012 * SIZE * bob))
	pose("head", Vector3(hd_p - lpt * 0.4 + bd_p * 0.5, ly * 0.55 + hd_y, tilt * 0.7 + hd_z), Vector3.ZERO, Vector3.ONE * (1.0 + 0.05 * puff))
	pose("jaw", Vector3(0.55 * beak, 0, 0))
	for e in ["l", "r"]:
		pose("eye_" + e, Vector3.ZERO, Vector3.ZERO, Vector3(1.0, maxf(0.08, 1.0 - 0.95 * blink), 1.0))
	# the wings: folded along the sides, or rolled flat and swept out to fly; the flap
	for i in 2:
		var e := "l" if i == 0 else "r"
		var sx := -1.0 if i == 0 else 1.0
		var flap_now := flap_amp * sin(t * flap_rate + float(i) * 0.0)
		var roll := sx * PI * 0.5 * wings
		var sweep := sx * PI * 0.47 * wings
		var lift := sx * (0.25 * wings * wings + flap_now * maxf(wings, 0.3)) + sx * 0.05 * puff
		pose_b("wing_" + e, Basis(Vector3(0, 0, 1), lift) * Basis(Vector3.UP, sweep) * Basis(Vector3(0, 0, 1), roll) * Basis(Vector3.RIGHT, -0.15 * wings))
		pose("wing1_" + e, Vector3(0, -sx * 0.25 * (1.0 - wings) * 0.0, 0))
		pose("wing2_" + e, Vector3(0, 0, -sx * 0.4 * flap_now * wings), Vector3.ZERO, Vector3(1.0 + 0.6 * wings, 1.0, 1.0))
	# the tail: up or down, fanned
	pose("tail", Vector3(-0.5 * tail_up + 0.2 * cr, 0, 0), Vector3.ZERO, Vector3(1.0 + 1.1 * fan, 1.0, 1.0))
	# the legs: a crouch bends them, a step lifts one
	for i in 2:
		var e := "l" if i == 0 else "r"
		var L: Array = legs[i]
		pose("leg_" + e, Vector3(-0.35 * cr - 0.6 * float(L[0]) + float(L[1]) * 0.6 + bd_p + 0.1 * cr, 0, 0))
		pose("shin_" + e, Vector3(0.7 * cr + 1.1 * float(L[0]), 0, 0))
		pose("foot_" + e, Vector3(-0.35 * cr - 0.5 * float(L[0]) - float(L[1]) * 0.6, 0, 0))
	_compute()
	if _sock != null:
		_sock.transform = _beak_tip()

func shown() -> Dictionary:
	return sm.duplicate()

# ------------------------------------------------------------------ the far build (brief 137)
## Beyond 12 m from the lens: about 130 triangles: the black body, head and beak, the wings
## folded or spread, the legs and the tail. (A crow at 12 m is a dark shape; the wings read.)
func _far_shapes(_level: int) -> void:
	var S := SIZE
	var bk := C_BLACK
	tube([Vector3(0, 0.178, -0.088) * S, Vector3(0, 0.16, -0.03) * S, Vector3(0, 0.138, 0.052) * S, Vector3(0, 0.124, 0.098) * S],
		[Vector2(0.03, 0.03) * S, Vector2(0.055, 0.06) * S, Vector2(0.044, 0.047) * S, Vector2(0.02, 0.018) * S],
		[["neck", "body", 0.6], ["body", "body", 0.0], ["body", "body", 0.0], ["body", "tail", 0.3]], bk, 5, true, true)
	far_ball("head", Vector3(0, -0.002, 0.004) * S, Vector3(0.92, 0.9, 1.15) * 0.041 * S, 5, 3, func(_d): return bk)
	cone("head", 0.017 * S, 0.075 * S, Vector3(0, -0.006, -0.03) * S, C_BEAK, Vector3(-PI * 0.5 - 0.1, 0, 0), Vector3(0.82, 1.0, 1.0), 4, 0.0)
	for e in ["l", "r"]:
		far_chain(["wing_" + e, "wing1_" + e, "wing2_" + e], [Vector2(0.006, 0.03) * S, Vector2(0.005, 0.03) * S, Vector2(0.004, 0.018) * S], bk, 3, Vector3(0, 0, 0.06) * S)
		far_chain(["leg_" + e, "shin_" + e, "foot_" + e], [0.009 * S, 0.004 * S, 0.004 * S], C_LEG, 3)
	far_chain(["tail"], [Vector2(0.03, 0.006) * S, Vector2(0.036, 0.004) * S], bk, 3, Vector3(0, -0.01, 0.1) * S)
