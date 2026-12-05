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
var counts := {"bird": 0, "answer": 0, "breeze": 0, "bees": 0, "coo": 0, "train": 0, "clock": 0}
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

func setup(e: Node, h: Node) -> void:
	eng = e
	host = h
	add_to_group("day_listener")

## STORY's clock: a new part of the day may bring its own bed.
func on_day_part(part: String, fade_seconds: float) -> void:
	day_part = part
	bed_rate = 1.0 / maxf(fade_seconds, 0.2)
	_bed_poll = 0.0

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
		bed.volume_db = float(bed.get_meta("gain_db", 0.0)) + Levels.AIR_BED_DB + linear_to_db(maxf(bed_lin, 0.001))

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
	# her clock, ticking where it hangs (needs the corner's camera to be near to hear it)
	if clock_at != null and (clock_p == null or not clock_p.playing):
		clock_p = eng.play("clock", 0.0, clock_at)
		if clock_p:
			counts["clock"] += 1
	# birds, and birds answering
	if not birds.is_empty() and timers["bird"] <= 0.0:
		timers["bird"] = rng.randf_range(3.0, 9.0) * (2.5 if kind == "room" else 1.0)
		var i := rng.randi_range(0, birds.size() - 1)
		_sing(i, -6.0 if kind == "room" else 0.0)
		counts["bird"] += 1
		if rng.randf() < 0.6 and birds.size() > 1:
			var j := (i + 1 + rng.randi_range(0, birds.size() - 2)) % birds.size()
			_answers.append([rng.randf_range(0.5, 1.4), j])
	var a := _answers.size() - 1
	while a >= 0:
		_answers[a][0] -= dt
		if _answers[a][0] <= 0.0:
			_sing(_answers[a][1], 0.0)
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
			var env := pow(sin(PI * k), 1.5)
			p.volume_db = sh["db"] + 20.0 * log(maxf(env, 0.001)) / log(10.0)
			p.pitch_scale = lerpf(sh["p0"], sh["p1"], sin(PI * k)) * (1.0 + sh["wob"] * sin(sh["t"] * 9.0))
		si -= 1
	# a breeze in the leaves (flat: it is everywhere)
	if timers["breeze"] <= 0.0 and kind != "room":
		timers["breeze"] = rng.randf_range(5.0, 14.0)
		_swell("breeze", rng.randf_range(-4.0, 0.0), null, rng.randf_range(2.2, 3.6), rng.randf_range(0.85, 0.95), rng.randf_range(1.05, 1.2), 0.0)
	# bees by the flowers
	if timers["bees"] <= 0.0 and not flowers.is_empty():
		timers["bees"] = rng.randf_range(6.0, 15.0)
		var f: Vector3 = flowers[rng.randi_range(0, flowers.size() - 1)]
		_swell("bees", 0.0, f + Vector3(rng.randf_range(-0.6, 0.6), 0.3, rng.randf_range(-0.6, 0.6)), rng.randf_range(1.6, 2.8), 0.97, rng.randf_range(1.0, 1.06), 0.035)
	# pigeons on the roofs of the street and the town
	if timers["coo"] <= 0.0 and (kind == "street" or kind == "town"):
		timers["coo"] = rng.randf_range(10.0, 25.0)
		var at: Vector3
		if roofs.is_empty():
			var c := _cam_pos()
			var an := rng.randf() * TAU
			at = Vector3(c.x + cos(an) * 10.0, 6.0, c.z + sin(an) * 10.0)
		else:
			at = roofs[rng.randi_range(0, roofs.size() - 1)]
		eng.play("coo", 0.0, at)
		counts["coo"] += 1
	# a far train on the viaduct, now and then (flat and quiet: it is far)
	if timers["train"] <= 0.0 and (kind == "town" or kind == "corner" or kind == "street"):
		timers["train"] = rng.randf_range(80.0, 170.0)
		_swell("train", 0.0, null, 7.0, 0.98, 1.0, 0.0)

func _swell(nm: String, db: float, at, dur: float, p0: float, p1: float, wob: float) -> void:
	var p = eng.play(nm, db - 60.0, at, p0)
	if p == null:
		return
	counts[nm] += 1
	var base: float = float(p.get_meta("gain_db", SoundEngine.R[nm][2])) + db   # a file plays at its own level
	shaped.append({"p": p, "t": 0.0, "dur": dur, "db": base, "p0": p0, "p1": p1, "wob": wob})

func _sing(i: int, vol: float) -> void:
	var b: Dictionary = birds[i]
	eng.play(b["song"], vol, _bird_pos(b), 1.0 + (i - 1.5) * 0.04)
