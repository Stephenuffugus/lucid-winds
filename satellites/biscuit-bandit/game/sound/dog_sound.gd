extends Node
## The dog's sounds, read from what she is doing (her state, her channels, her
## body's stride), with no change to the dog's own files. Made by sfx.gd when the
## place has a dog. Paws fall when each leg's stride phase comes round to its
## touch-down (the body of shapes keeps `phase` and `offsets`; a body without
## them gets the same stride worked out here from her speed).

const FOOD := ["loaf", "sausages", "platter", "bun", "lunch", "sandwich", "fish", "treat", "bone", "biscuit", "cake", "pie", "orange", "peel"]
## The body of shapes' stride: metres a cycle and each leg's offset, by gait.
const STRIDE := {"walk": [0.55, [0.0, 0.5, 0.75, 0.25]], "trot": [0.95, [0.0, 0.5, 0.5, 0.0]], "gallop": [1.55, [0.0, 0.12, 0.55, 0.65]], "sprint": [1.55, [0.0, 0.12, 0.55, 0.65]]}

## Each gait's paw (step 10): [gain dB, pitch]. A walk is soft, a trot firmer, a run heavier
## (lower) with its four beats in two pairs, a sneak nearly nothing.
const PAW_GAIT := {"walk": [-5.0, 1.0], "trot": [-2.0, 1.0], "run": [0.0, 0.93], "sneak": [-17.0, 1.1]}

const SoundEngine := preload("res://sound/sound.gd")
var eng: Node                     # sound.gd
var dog: Node3D
var own_phase := 0.0
var _prev := [0.0, 0.0, 0.0, 0.0]
var _ground := "pavement"
var _ground_t := 0.0
var _tail_ph := 0.0
var _breath_t := 0.0
var _was := {}
var _carried = null
var _put_t := 9.0
var t := 0.0
var counts := {"beats": 0, "paws": 0, "jingle": 0, "pant": 0, "thump": 0, "scrabble": 0, "sniff": 0, "growl": 0, "chomp": 0, "gulp": 0, "thud": 0, "oof": 0, "shake": 0}
var by_ground := {}
var beat_log: Array = []          # [t, gait, speed] of the last beats (the tests read it)
var last_paw := {}                # the last paw played: gait, gain, pitch, ground (the tests read it)

func setup(e: Node, d: Node3D) -> void:
	eng = e
	dog = d

func _physics_process(dt: float) -> void:
	var w0 := Time.get_ticks_usec()
	_tick(dt)
	SoundEngine.work_us += Time.get_ticks_usec() - w0

func _tick(dt: float) -> void:
	if dog == null or not is_instance_valid(dog) or not dog.is_inside_tree() or dog.body == null:
		return
	t += dt
	var body: Node3D = dog.body
	var ch: Dictionary = dog.channels if dog.get("channels") is Dictionary else {}
	var spd: float = dog.ground_speed
	var on_floor: bool = dog.is_on_floor()
	_ground_t -= dt
	if _ground_t <= 0.0:
		_ground_t = 0.25
		_ground = ground_under()
	# ---- paws
	var gait: String = body.gait
	var phase := 0.0
	var offs: Array
	if body.get("phase") != null and body.get("offsets") != null:
		phase = body.phase
		offs = body.offsets
	else:
		var sd: Array = STRIDE.get(gait, STRIDE["walk"])
		own_phase = fposmod(own_phase + dt * spd / float(sd[0]), 1.0)
		phase = own_phase
		offs = sd[1]
	var fell := 0
	for i in 4:
		var p := fposmod(phase + float(offs[i]), 1.0)
		if p < _prev[i] - 0.5 and spd > 0.25 and on_floor and not dog.sitting and gait != "stand":
			fell += 1
			if fell == 1:
				_paw(i, gait, spd, ch)
		_prev[i] = p
	# ---- scrabble and skid
	var scr := float(ch.get("scrabble", 0.0)) > 0.5
	if scr and not _was.get("scr", false):
		counts["scrabble"] += 1
		eng.play("scrabble", -1.0, dog.global_position)
	_was["scr"] = scr
	var sk := absf(float(ch.get("skid", 0.0))) > 0.4
	if sk and not _was.get("skid", false):
		counts["scrabble"] += 1
		eng.play("scrabble", -5.0, dog.global_position, 0.85)
	_was["skid"] = sk
	# ---- panting after a run, settling
	var pant := float(ch.get("pant", 0.0)) > 0.5
	if pant:
		var left: float = dog.mood.pant_t if dog.get("mood") != null else 2.0
		var k := clampf(left / 4.0, 0.0, 1.0)
		_breath_t -= dt
		if _breath_t <= 0.0:
			_breath_t = 1.0 / lerpf(1.7, 3.2, k)
			counts["pant"] += 1
			eng.play("pant", lerpf(-9.0, -2.0, k), _head(), lerpf(0.94, 1.04, k))
	else:
		_breath_t = 0.0
	# ---- the hello sniff, the bow's growl, the shake
	_edge("hello", float(ch.get("hello", 0.0)) > 0.3, func(): counts["sniff"] += 1; eng.play("sniff", 0.0, _head()))
	_edge("bow", float(ch.get("bow", 0.0)) > 0.3, func(): counts["growl"] += 1; eng.play("growl", 0.0, _head()))
	_edge("shake", float(ch.get("shake", 0.0)) > 0.3, func(): counts["shake"] += 1; eng.play("shake", 0.0, dog.global_position))
	# ---- the tail thumping the floor while she sits pleased
	var wag := float(ch.get("tail_wag", 0.0))
	if dog.sitting and on_floor and wag >= 0.45 and float(ch.get("tail_height", 0.0)) < 0.5 and float(ch.get("lie", 0.0)) < 0.5:
		var rate := clampf(float(ch.get("tail_rate", 2.5)), 1.0, 4.0)
		var before := _tail_ph
		_tail_ph = fposmod(_tail_ph + dt * rate, 1.0)
		if _tail_ph < before:
			counts["thump"] += 1
			eng.play("thump", lerpf(-8.0, -1.0, clampf((wag - 0.45) / 0.5, 0.0, 1.0)), dog.global_position + dog.global_transform.basis.z * 0.5)
	else:
		_tail_ph = 0.0
	# ---- food: a chomp when she takes it (see voice), a gulp when it is gone
	_put_t += dt
	var c = dog.carrying
	if _carried != null and c != _carried:
		var gone: bool = not is_instance_valid(_carried) or not _carried.is_inside_tree() or not _carried.visible
		if gone and _put_t > 0.5 and _is_food(_carried if is_instance_valid(_carried) else null, true):
			counts["gulp"] += 1
			eng.play("gulp", 0.0, _head())
		_carried = null
	if c != null and is_instance_valid(c) and _is_food(c):
		_carried = c

func _edge(key: String, on: bool, fn: Callable) -> void:
	if on and not _was.get(key, false):
		fn.call()
	_was[key] = on

func _head():
	var h = dog.body.get("head")
	return h if h is Node3D and h.is_inside_tree() else dog

func _is_food(it, assume := false) -> bool:
	if it == null:
		return assume
	var k := str(it.get("kind")) + " " + str(it.get("street_kind"))
	for f in FOOD:
		if k.contains(f):
			return true
	return false

func _paw(i: int, gait: String, spd: float, ch: Dictionary) -> void:
	counts["beats"] += 1
	counts["paws"] += 1
	beat_log.append([snappedf(t, 0.001), gait, snappedf(spd, 0.01)])
	if beat_log.size() > 400:
		beat_log.pop_front()
	var g := _ground
	var gk := paw_gait(gait, float(ch.get("sneak", 0.0)) > 0.5 or dog.get("sneaking") == true)
	var sh: Array = PAW_GAIT[gk]
	var gain: float = sh[0]
	var pitch: float = sh[1]
	# a run's four beats: each pair is a lead foot and a lighter second (da-da ... da-da)
	if gk == "run" and (i == 1 or i == 3):
		gain -= 3.0
		pitch *= 1.04
	elif gk != "run" and i >= 2:
		gain -= 1.0
	last_paw = {"gait": gk, "gain": gain, "pitch": pitch, "ground": g}
	# the seven grounds STEP10 names (pavement, cobble, grass, gravel, wood, carpet, tile), each
	# made (and a file paw_<ground> wins the day it comes); a rug is carpet; anything else pavement
	if g == "rug":
		g = "carpet"
	if not eng.has_sound("paw_" + g):
		g = "pavement"
	by_ground[g] = by_ground.get(g, 0) + 1
	eng.play("paw_" + g, gain, dog.global_position, pitch)
	# the collar tag: once a stride at a trot, now and then at a walk or a gallop
	if i == 0:
		var chance: float = {"walk": 0.12, "trot": 0.85, "gallop": 0.5, "sprint": 0.5}.get(gait, 0.0)
		if float(ch.get("sneak", 0.0)) > 0.5:
			chance = 0.0
		if randf() < chance:
			counts["jingle"] += 1
			eng.play("jingle", -1.0 if gait == "trot" else -4.0, _head())

## The paw's gait: walk, trot, run (a gallop or a sprint) or sneak.
static func paw_gait(gait: String, sneaking: bool) -> String:
	if sneaking:
		return "sneak"
	match gait:
		"trot":
			return "trot"
		"gallop", "sprint", "run":
			return "run"
	return "walk"

## A voice the dog asked for (her `sound` signal, through sfx.gd). True if played here.
func voice(nm: String, vol_db: float) -> bool:
	match nm:
		"bark", "bark_soft", "bark_muffled", "yip", "whine", "yawn", "hop", "shake":
			eng.play(nm, vol_db, _head())
			return true
		"huff":
			var curious: bool = dog.get("mood") != null and (dog.mood.held == "curious" or dog.mood.flash == "curious")
			if curious:
				counts["sniff"] += 1
			eng.play("sniff" if curious else "huff", vol_db, _head())
			return true
		"land":
			var s := 0.6
			var sq = dog.body.get("squash")
			if sq != null:
				s = clampf(float(sq), 0.0, 1.0)
			counts["thud"] += 1
			eng.play("thud", vol_db + lerpf(-8.0, 0.0, s), dog.global_position)
			if s > 0.55:
				counts["oof"] += 1
				get_tree().create_timer(0.06).timeout.connect(func(): if is_instance_valid(dog): eng.play("oof", vol_db, _head()))
			return true
		"pick":
			if dog.carrying != null and _is_food(dog.carrying):
				counts["chomp"] += 1
				_carried = dog.carrying
				eng.play("chomp", vol_db, _head())
				return true
			return false
		"drop", "deliver":
			_put_t = 0.0
			_carried = null
			return false
	return false

## The ground under her: asked of the place first (`ground_kind(p)`), then of the
## thing she stands on (meta "ground"), then guessed from the kind of place.
func ground_under() -> String:
	var p := dog.global_position
	var room = dog.get("room")
	if room != null and is_instance_valid(room):
		if room.has_method("ground_kind"):
			return str(room.ground_kind(p))
	var w := dog.get_world_3d()
	if w:
		var q := PhysicsRayQueryParameters3D.create(p + Vector3(0, 0.3, 0), p - Vector3(0, 0.4, 0), dog.collision_mask)
		q.exclude = [dog.get_rid()]
		var hit := w.direct_space_state.intersect_ray(q)
		if hit and hit["collider"] is Object:
			var o: Object = hit["collider"]
			if o.has_meta("ground"):
				return str(o.get_meta("ground"))
			if p.y > 0.25 and room != null and room.has_method("is_rug"):
				return "wood"
	if room != null and is_instance_valid(room):
		if room.has_method("is_rug"):
			return "rug" if room.is_rug(p) else "wood"
		if room.has_method("room_of"):
			var k := str(room.room_of(p))
			if k in ["garden", "green", "lawn", "yard", "park"]:
				return "grass"
			return "pavement"
		var path := str(room.get_script().resource_path) if room.get_script() else ""
		if path.contains("garden"):
			return "grass"
	return "pavement"
