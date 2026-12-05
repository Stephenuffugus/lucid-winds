extends Node
## The air of a place: birds that answer each other from where they sit, a
## breeze in the leaves now and then, bees by the flowers, her clock in her room,
## pigeons cooing on the roofs, a far train on the viaduct once in a while. All
## quiet, all at random gaps from several variants at a random pitch, so nothing
## comes round like a loop (the clock is the one sound meant to). The place may
## give its own spots (`sound_spots() -> {"birds": [...], "flowers": [...],
## "clock": Vector3, "roofs": [...], "train": Vector3}`); otherwise they are
## guessed round the camera. Switch it off with `enabled = false`.

const BIRD_SONGS := ["tweet", "teechu", "warble", "trill"]

## STEP 10: THE BED of each part of the day (STORY's clock: `on_day_part(part, fade)`), made of
## layers, mixed, never a loop the ear catches: each layer plays one of several takes at a random
## gap and a random pitch, from where it would be. A layer: "nm" the sounds it picks from, "gap"
## seconds between plays (min, max), "db" its level, "at" where it sits (bird: a bird's perch;
## flowers; roof; far: flat and soft, somewhere off; high: over the roofs; flat: everywhere;
## lamp: near), "swell" seconds a loop swells for, "first" seconds before its first play,
## "wake" (morning's birds) seconds over which the birds wake one after another, "drop" seconds
## over which a layer falls 6 dB (evening's breeze dropping), "steady" a loop that stays.
const BEDS := {
	"morning": [
		{"k": "birds", "nm": ["tweet", "teechu", "warble", "trill"], "gap": [3.0, 8.0], "db": 0.0, "at": "bird", "wake": 50.0, "first": 2.0},
		{"k": "cart", "nm": ["cart"], "gap": [35.0, 80.0], "db": 0.0, "at": "far", "first": 9.0},
		{"k": "breeze", "nm": ["breeze"], "gap": [10.0, 22.0], "db": -3.0, "at": "flat", "swell": [2.2, 3.4]},
	],
	"midday": [
		{"k": "sparrows", "nm": ["chirp"], "gap": [2.5, 7.0], "db": 0.0, "at": "bird", "first": 1.0},
		{"k": "birds", "nm": ["tweet", "warble"], "gap": [9.0, 20.0], "db": -3.0, "at": "bird"},
		{"k": "breeze", "nm": ["breeze"], "gap": [5.0, 12.0], "db": 0.0, "at": "flat", "swell": [2.2, 3.6]},
		{"k": "radio", "nm": ["radio"], "gap": [18.0, 40.0], "db": 0.0, "at": "far", "first": 6.0},
		{"k": "bees", "nm": ["bees"], "gap": [6.0, 15.0], "db": 0.0, "at": "flowers", "swell": [1.6, 2.8]},
		{"k": "coo", "nm": ["coo"], "gap": [10.0, 25.0], "db": 0.0, "at": "roof"},
	],
	"evening": [
		{"k": "swifts", "nm": ["swift"], "gap": [4.0, 12.0], "db": 0.0, "at": "high", "first": 2.0},
		{"k": "clatter", "nm": ["clatter"], "gap": [8.0, 20.0], "db": 0.0, "at": "far", "first": 5.0},
		{"k": "train", "nm": ["train"], "gap": [60.0, 120.0], "db": 0.0, "at": "flat", "swell": [7.0, 7.0], "first": 25.0},
		{"k": "breeze", "nm": ["breeze"], "gap": [14.0, 30.0], "db": -4.0, "at": "flat", "swell": [2.0, 3.0], "drop": 120.0},
		{"k": "birds", "nm": ["teechu"], "gap": [15.0, 35.0], "db": -6.0, "at": "bird"},
	],
	"night": [
		{"k": "owl", "nm": ["owl"], "gap": [25.0, 55.0], "db": 0.0, "at": "far", "first": 10.0},
		{"k": "cat", "nm": ["miaow"], "gap": [40.0, 90.0], "db": -10.0, "at": "far", "first": 30.0},
		{"k": "hum", "nm": ["hum"], "db": 0.0, "at": "lamp", "steady": true},
		{"k": "breeze", "nm": ["breeze"], "gap": [25.0, 50.0], "db": -8.0, "at": "flat", "swell": [2.0, 3.0]},
	],
}
const PARTS := ["morning", "midday", "evening", "night"]
## With no clock (a drawer place STORY does not run) the bed is midday's.
const DEFAULT_PART := "midday"
## Indoors (her kitchen): the outside is duller (lower, rarer, a little lower in pitch), the
## clock and the lamp near.
const INDOOR := {"db": -9.0, "gap": 1.6, "pitch": 0.9}
## Moments of near quiet: every LULL_EVERY seconds (min, max) nothing new starts for LULL_LEN
## seconds and the steady layers dip LULL_DIP dB.
const LULL_EVERY := [22.0, 50.0]
const LULL_LEN := [5.0, 10.0]
const LULL_DIP := -6.0

const SoundEngine := preload("res://sound/sound.gd")
const Levels := preload("res://sound/levels.gd")
const MusicScript := preload("res://sound/music.gd")
var eng: Node
var host: Node
var kind := "outdoors"            # "room" "street" "garden" "corner" "town" "board" "outdoors"
var enabled := true
var rng := RandomNumberGenerator.new()
var birds: Array = []             # [{"at": Vector3, "song": String}]
var flowers: Array = []
var roofs: Array = []
var clock_at = null
var clock_p: Node = null
var timers := {"bird": 2.0, "breeze": 3.0, "bees": 4.0, "coo": 8.0, "train": 40.0}
var counts := {"bird": 0, "answer": 0, "breeze": 0, "bees": 0, "coo": 0, "train": 0, "clock": 0, "lull": 0}
var _answers: Array = []          # [time left, bird index]
var shaped: Array = []            # loops played as a swell: {p, t, dur, db, p0, p1, wob}
## The bed (brief 109): a FILE named air_<place> (or air_<place>_<part of day>) loops quietly
## under everything; with no such file nothing changes. <place> is the drawer's (home, street...).
var bed: Node = null
var bed_name := ""
var bed_lin := 0.0
var bed_rate := 0.33
var day_part := ""                # STORY's part of the day (the day_listener group)
var _bed_poll := 0.0
## Step 10's layered bed
var w := {"morning": 0.0, "midday": 0.0, "evening": 0.0, "night": 0.0}   # each part's weight (the cross-fade)
var since := {}                   # part -> seconds since it last became the part
var fade_s := 0.0                 # the cross-fade's length (STORY's fade seconds)
var lt := {}                      # "part/k" -> seconds to its next play
var steady := {}                  # "part/k" -> the steady loop's player
var indoor := 0.0                 # 0 outside, 1 indoors (smoothed)
var lull := 0.0                   # seconds left of a lull (0: none)
var lull_next := 30.0
var layer_counts := {}            # "part/k" -> plays (the tests read it)
var _in_poll := 0.0
var indoor_target := 0.0

func setup(e: Node, h: Node) -> void:
	eng = e
	host = h
	add_to_group("day_listener")

## STORY's clock: a new part of the day may bring its own bed.
func on_day_part(part: String, fade_seconds: float) -> void:
	if not PARTS.has(part):
		return                    # "dream" and the like: the bed holds
	if part != day_part:
		since[part] = 0.0
	day_part = part
	fade_s = maxf(fade_seconds, 0.0)
	bed_rate = 1.0 / maxf(fade_seconds, 0.2)
	_bed_poll = 0.0

func part() -> String:
	return day_part if PARTS.has(day_part) else DEFAULT_PART

func _bed_name() -> String:
	var pl := MusicScript.place_of(host)
	for nm in (["air_%s_%s" % [pl, day_part]] if day_part != "" else []) + ["air_" + pl]:
		if SoundEngine.source(nm) == "file":
			return nm
	return ""

func _bed(dt: float) -> void:
	_bed_poll -= dt
	if _bed_poll <= 0.0:
		_bed_poll = 1.0
		var want := _bed_name() if enabled or kind == "board" else ""
		if want != bed_name or (want != "" and (bed == null or not is_instance_valid(bed) or not bed.playing)):
			if bed != null and is_instance_valid(bed) and bed.playing and want != bed_name:
				bed.stop()
			bed = eng.play(want, -60.0) if want != "" else null
			bed_name = want if bed != null else ""
			bed_lin = 0.0
	if bed != null and is_instance_valid(bed) and bed.playing:
		bed_lin = move_toward(bed_lin, 1.0, bed_rate * dt)
		eng.set_level(bed, float(bed.get_meta("gain_db", 0.0)) + Levels.AIR_BED_DB + linear_to_db(maxf(bed_lin, 0.001)))

func _ready() -> void:
	rng.randomize()
	var path := ""
	if host and host.get_script():
		path = str(host.get_script().resource_path)
	if path.ends_with("scripts/main.gd"):
		kind = "room"
	elif path.contains("street_main"):
		kind = "street"
	elif path.contains("garden_main"):
		kind = "garden"
	elif path.contains("story_main"):
		kind = "corner"
	elif path.contains("town_main"):
		kind = "town"
	elif path.contains("home_main"):
		kind = "home"
	elif path.contains("board"):
		kind = "board"
		enabled = false
	var spots := {}
	if host and host.has_method("sound_spots"):
		spots = host.sound_spots()
	if kind == "corner":
		# the corner: her room's clock by her table, flowers in her front garden, the cat's wall
		spots = _merge({"clock": Vector3(-0.6, 1.7, -6.9), "flowers": [Vector3(-2.6, 0.3, -2.4), Vector3(2.2, 0.3, -1.4), Vector3(-3.5, 0.3, -0.6)],
			"birds": [Vector3(6.0, 4.5, -8.0), Vector3(-7.0, 5.0, -3.0), Vector3(3.0, 5.5, 6.0), Vector3(-4.0, 4.0, 9.0)]}, spots)
	if kind == "garden":
		spots = _merge({"flowers": [Vector3(-3.0, 0.3, -2.0), Vector3(3.0, 0.3, -4.0)]}, spots)
	birds.clear()
	var bp: Array = spots.get("birds", [])
	if bp.is_empty() and kind != "room" and kind != "board":
		for k in 4:
			var a := TAU * k / 4.0 + rng.randf_range(-0.4, 0.4)
			bp.append(Vector3(cos(a), 0.0, sin(a)) * rng.randf_range(9.0, 16.0) + Vector3(0, rng.randf_range(4.0, 7.0), 0))
	for k in bp.size():
		birds.append({"at": bp[k], "song": BIRD_SONGS[(k + rng.randi()) % BIRD_SONGS.size()], "rel": spots.get("birds", []).is_empty()})
	flowers = spots.get("flowers", [])
	roofs = spots.get("roofs", [])
	clock_at = spots.get("clock", null)
	if kind == "room":
		timers["bird"] = 6.0

func _merge(a: Dictionary, b: Dictionary) -> Dictionary:
	var o := a.duplicate()
	for k in b:
		o[k] = b[k]
	return o

func _cam_pos() -> Vector3:
	var vp := get_viewport()
	var cam := vp.get_camera_3d() if vp else null
	return cam.global_position if cam else Vector3.ZERO

func _bird_pos(b: Dictionary) -> Vector3:
	# birds guessed round the camera sit round wherever the camera is now
	if b["rel"]:
		var c := _cam_pos()
		return Vector3(c.x, 0.0, c.z) + b["at"]
	return b["at"]

func _process(dt: float) -> void:
	var w0 := Time.get_ticks_usec()
	if eng != null:
		_bed(dt)
	_tick(dt)
	SoundEngine.work_us += Time.get_ticks_usec() - w0

func _tick(dt: float) -> void:
	if not enabled or eng == null:
		return
	for k in timers:
		timers[k] -= dt
	# her clock, ticking where it hangs (needs the corner's camera to be near to hear it);
	# indoors (her kitchen) it is near: flat, in every part of the day
	var near_clock := indoor > 0.5
	if (clock_at != null or near_clock) and (clock_p == null or not clock_p.playing):
		clock_p = eng.play("clock", -2.0 if near_clock else 0.0, null if near_clock else clock_at)
		if clock_p:
			counts["clock"] += 1
	# step 10: the bed of the part of the day, cross-faded
	_bed_layers(dt)
	var a := _answers.size() - 1
	while a >= 0:
		_answers[a][0] -= dt
		if _answers[a][0] <= 0.0:
			_sing(_answers[a][1], _answers[a][2], "", _answers[a][3])
			counts["answer"] += 1
			_answers.remove_at(a)
		a -= 1
	# the swells: each loop's loudness and pitch moved along its own curve, then stopped
	var si := shaped.size() - 1
	while si >= 0:
		var sh: Dictionary = shaped[si]
		sh["t"] += dt
		var p = sh["p"]
		var k: float = sh["t"] / sh["dur"]
		if k >= 1.0 or not is_instance_valid(p) or not p.playing:
			if is_instance_valid(p):
				p.stop()
			shaped.remove_at(si)
		else:
			var env := pow(sin(PI * k), 1.5) * float(w.get(sh.get("part", ""), 1.0))
			eng.set_level(p, sh["db"] + 20.0 * log(maxf(env, 0.001)) / log(10.0))
			p.pitch_scale = lerpf(sh["p0"], sh["p1"], sin(PI * k)) * (1.0 + sh["wob"] * sin(sh["t"] * 9.0))
		si -= 1

func _indoors() -> bool:
	if kind == "room":
		return true
	if host != null and host.has_method("is_indoors"):
		var d = host.get("dog")
		var at: Vector3 = (d as Node3D).global_position if d is Node3D else _cam_pos()
		return bool(host.is_indoors(at))
	return false

func _bed_layers(dt: float) -> void:
	var cur := part()
	if not since.has(cur):
		since[cur] = 0.0
	for pt in PARTS:
		var want := 1.0 if pt == cur else 0.0
		w[pt] = want if fade_s <= 0.0 else move_toward(float(w[pt]), want, dt / fade_s)
		if since.has(pt):
			since[pt] += dt
	_in_poll -= dt
	if _in_poll <= 0.0:
		_in_poll = 0.5
		indoor_target = 1.0 if _indoors() else 0.0
	indoor = move_toward(indoor, indoor_target, dt / 1.5)
	# a lull: nothing new starts, the steady ones dip
	if lull > 0.0:
		lull -= dt
	else:
		lull_next -= dt
		if lull_next <= 0.0:
			lull = rng.randf_range(LULL_LEN[0], LULL_LEN[1])
			lull_next = rng.randf_range(LULL_EVERY[0], LULL_EVERY[1])
			counts["lull"] = counts.get("lull", 0) + 1
	var made_down := Levels.AIR_MADE_UNDER_FILE_DB if bed != null and is_instance_valid(bed) and bed.playing else 0.0
	for pt in PARTS:
		var wt: float = w[pt]
		for L in BEDS[pt]:
			var key: String = pt + "/" + str(L["k"])
			var db: float = float(L["db"]) + made_down + 20.0 * log(maxf(wt, 0.001)) / log(10.0)
			if L.has("drop"):
				db -= 6.0 * clampf(float(since.get(pt, 0.0)) / float(L["drop"]), 0.0, 1.0)
			var outside: bool = L["at"] != "lamp"
			if outside:
				db += INDOOR["db"] * indoor
			if L.get("steady", false):
				var sp = steady.get(key)
				var on := wt > 0.01
				# the lamp's hum is only where a lamp is near (TOWN's group "lamp") or indoors: never
				# a buzz over the whole night; it falls 6 dB each doubling past 2 m, gone past LAMP_FAR
				if L["at"] == "lamp" and indoor < 0.5:
					var ld := _nearest_lamp()
					on = on and ld < LAMP_FAR
					db += -20.0 * log(maxf(ld, 2.0) / 2.0) / log(10.0)
				if on and (sp == null or not is_instance_valid(sp) or not sp.playing):
					sp = eng.play(L["nm"][0], -60.0, null)
					steady[key] = sp
					if sp:
						layer_counts[key] = layer_counts.get(key, 0) + 1
				if sp != null and is_instance_valid(sp) and sp.playing:
					if not on:
						sp.stop()
						steady.erase(key)
					else:
						var dip := LULL_DIP if lull > 0.0 else 0.0
						eng.set_level(sp, move_toward(eng.level_of(sp), float(sp.get_meta("gain_db", 0.0)) + db + dip, dt * 8.0))
				continue
			if wt < 0.05:
				lt.erase(key)
				continue
			if not lt.has(key):
				lt[key] = float(L.get("first", rng.randf_range(L["gap"][0], L["gap"][1]) * 0.5))
			lt[key] -= dt
			if lt[key] > 0.0 or lull > 0.0:
				continue
			var gs := 1.0 + (INDOOR["gap"] - 1.0) * indoor if outside else 1.0
			if L.has("wake"):
				gs *= lerpf(3.0, 1.0, clampf(float(since.get(pt, 0.0)) / float(L["wake"]), 0.0, 1.0))
			lt[key] = rng.randf_range(L["gap"][0], L["gap"][1]) * gs
			var pitch := 1.0 + (INDOOR["pitch"] - 1.0) * indoor if outside else 1.0
			_layer_play(pt, L, db, pitch)
			layer_counts[key] = layer_counts.get(key, 0) + 1

const LAMP_FAR := 14.0

## How far the nearest lamp is from the listener (metres; INF with none).
func _nearest_lamp() -> float:
	var c := _cam_pos()
	var best := INF
	for n in get_tree().get_nodes_in_group("lamp"):
		if n is Node3D and (n as Node3D).is_inside_tree():
			best = minf(best, c.distance_to((n as Node3D).global_position))
	return best

## One play of a layer, from where it sits.
func _layer_play(pt: String, L: Dictionary, db: float, pitch: float) -> void:
	var names: Array = L["nm"]
	var nm: String = names[rng.randi_range(0, names.size() - 1)]
	var at = null
	match str(L["at"]):
		"bird":
			if birds.is_empty():
				return
			var n := birds.size()
			if L.has("wake"):
				n = clampi(1 + int(float(since.get(pt, 0.0)) / float(L["wake"]) * (birds.size() - 1)), 1, birds.size())
			var i := rng.randi_range(0, n - 1)
			_sing(i, db, nm, pitch)
			counts["bird"] += 1
			if rng.randf() < 0.5 and n > 1:
				var j := (i + 1 + rng.randi_range(0, n - 2)) % n
				_answers.append([rng.randf_range(0.5, 1.4), j, db, pitch])
			return
		"flowers":
			if flowers.is_empty():
				return
			var f: Vector3 = flowers[rng.randi_range(0, flowers.size() - 1)]
			at = f + Vector3(rng.randf_range(-0.6, 0.6), 0.3, rng.randf_range(-0.6, 0.6))
		"roof":
			if kind != "street" and kind != "town" and kind != "home" and roofs.is_empty():
				return
			if roofs.is_empty():
				var c := _cam_pos()
				var an := rng.randf() * TAU
				at = Vector3(c.x + cos(an) * 10.0, 6.0, c.z + sin(an) * 10.0)
			else:
				at = roofs[rng.randi_range(0, roofs.size() - 1)]
	if counts.has(nm):
		counts[nm] += 1
	if L.has("swell"):
		var sw: Array = L["swell"]
		_swell(nm, db, at, rng.randf_range(sw[0], sw[1]), rng.randf_range(0.85, 0.95) * pitch, rng.randf_range(1.0, 1.15) * pitch, 0.035 if nm == "bees" else 0.0, pt)
	else:
		eng.play(nm, db, at, pitch * rng.randf_range(0.96, 1.04))

func _swell(nm: String, db: float, at, dur: float, p0: float, p1: float, wob: float, pt := "") -> void:
	var p = eng.play(nm, db - 60.0, at, p0)
	if p == null:
		return
	counts[nm] = counts.get(nm, 0) + 1
	var base: float = float(p.get_meta("gain_db", SoundEngine.R[nm][2])) + db   # a file plays at its own level
	shaped.append({"p": p, "t": 0.0, "dur": dur, "db": base, "p0": p0, "p1": p1, "wob": wob, "part": pt})

## A bird sings its own song (or the layer's), from its perch.
func _sing(i: int, vol: float, song := "", pitch := 1.0) -> void:
	var b: Dictionary = birds[i]
	eng.play(song if song != "" else b["song"], vol, _bird_pos(b), pitch * (1.0 + (i - 1.5) * 0.04))
