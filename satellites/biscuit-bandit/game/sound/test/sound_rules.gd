extends Node
## The SOUND lane's rule tests, run headless by test/sound-rules.mjs.
## bake:  every sound's every variant made, timed, measured (the engine's own
##        loudness) and written as WAV for the node checks and the sheet.
## paws:  the dog driven down the street at a walk, a trot and a gallop; paw
##        beats a second against her stride (beats a cycle x speed / stride).
## run:   five game minutes driven at random through the street, the corner and
##        the town: the most voices at once, and the frame time early and late.

const SoundEngine := preload("res://sound/sound.gd")
const OUT := "/tmp/biscuit-scratch-sound/wav/"
var only := ""

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
	await get_tree().process_frame
	if only == "gains":
		case_gains()
	if _want("bake"):
		case_bake()
	if _want("paws"):
		await case_paws()
	if _want("board"):
		await case_board()
	if _want("run"):
		await case_run()
	print("DONE")
	get_tree().quit()

func _want(c: String) -> bool:
	return only == "" or only.split(",").has(c)

func emit(d: Dictionary) -> void:
	print("RESULT " + JSON.stringify(d))

func frames(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

# ---------------------------------------------------------------- bake
func case_bake() -> void:
	DirAccess.make_dir_recursive_absolute(OUT)
	# the engine's own path, timed, from nothing
	SoundEngine.cache.clear()
	SoundEngine.bake_us.clear()
	SoundEngine.bake_max_us = 0
	var t0 := Time.get_ticks_usec()
	SoundEngine.bake_all()
	var total := Time.get_ticks_usec() - t0
	for nm in SoundEngine.R:
		var meta: Array = SoundEngine.R[nm]
		var vars: Array = SoundEngine.cache[nm]
		for v in vars.size():
			var w: AudioStreamWAV = vars[v]
			var keep := w.loop_mode
			w.loop_mode = AudioStreamWAV.LOOP_DISABLED
			w.save_to_wav(OUT + "%s_%d.wav" % [nm, v + 1])
			w.loop_mode = keep
		print("SOUND " + JSON.stringify({"name": nm, "class": meta[0], "variants": meta[1], "gain": meta[2], "rate": meta[3], "loop": meta[4], "group": meta[6], "plain": meta[7], "target": SoundEngine.CLASS_DB[meta[0]], "us": SoundEngine.bake_us[nm]}))
	# the background baker's worst single stage: run it from nothing on a fresh engine
	SoundEngine.cache.clear()
	SoundEngine.stage_max_us = 0
	var e: Node = SoundEngine.new()
	add_child(e)
	while not e.queue.is_empty() or not e.job.is_empty():
		e._tick(0.016)
	var stage_ms: float = SoundEngine.stage_max_us / 1000.0
	e.queue_free()
	var dog_first := 0
	for nm in ["paw_pavement", "paw_grass", "paw_wood", "paw_gravel", "jingle", "bark", "hop", "thud"]:
		dog_first += SoundEngine.bake_us[nm]
	emit({"case": "bake", "pass": true, "sounds": SoundEngine.R.size(), "total_ms": snappedf(total / 1000.0, 0.1), "dog_first_ms": snappedf(dog_first / 1000.0, 0.1), "at_load_ms": 0, "budget_ms_a_frame": SoundEngine.BUDGET_MS, "worst_single_variant_ms": snappedf(SoundEngine.bake_max_us / 1000.0, 0.1), "worst_background_stage_ms": snappedf(stage_ms, 0.1)})

## Measure every variant's gain to its class once, and write it as data (gains.gd).
func case_gains() -> void:
	var lines := PackedStringArray()
	for nm in SoundEngine.R:
		var meta: Array = SoundEngine.R[nm]
		for v in int(meta[1]):
			SoundEngine.finish(SoundEngine.raw(nm, v + 1), int(meta[3]), float(SoundEngine.CLASS_DB[meta[0]]), bool(meta[4]), "")
			lines.append('\t"%s_%d": %.5f,' % [nm, v + 1, SoundEngine.last_gain])
	var f := FileAccess.open("/tmp/biscuit-scratch-sound/gains.gd", FileAccess.WRITE)
	f.store_string("extends RefCounted\n## Each sound variant's gain to its class loudness, measured once by the rule test\n## (node test/sound-rules.mjs gains, then copy /tmp/biscuit-scratch-sound/gains.gd here).\n## A missing key is measured at bake time instead.\nconst G := {\n" + "\n".join(lines) + "\n}\n")
	f.close()
	emit({"case": "gains", "pass": true, "entries": lines.size()})

# ---------------------------------------------------------------- paws
func _hold(dir: Vector3, mag: float, cam: Node) -> void:
	var cy: float = cam.cam_yaw
	var fwd := Vector3(-sin(cy), 0, -cos(cy))
	var right := Vector3(cos(cy), 0, -sin(cy))
	var d := Vector3(dir.x, 0, dir.z).normalized() * mag
	var vx := d.dot(right)
	var vy := -d.dot(fwd)
	for a in ["move_left", "move_right", "move_forward", "move_back"]:
		Input.action_release(a)
	if vx > 0.0: Input.action_press("move_right", vx)
	if vx < 0.0: Input.action_press("move_left", -vx)
	if vy < 0.0: Input.action_press("move_forward", -vy)
	if vy > 0.0: Input.action_press("move_back", vy)

func _release() -> void:
	for a in ["move_left", "move_right", "move_forward", "move_back", "sprint", "walk"]:
		Input.action_release(a)

func case_paws() -> void:
	var place: Node = load("res://street/street.tscn").instantiate()
	add_child(place)
	await frames(30)
	var dog: Node3D = place.dog
	var ds: Node = place.sfx.dog_sound
	var out := {}
	var ok := ds != null
	# [gait wanted, stick, sprint, beats a cycle, stride m]
	for spec in [["walk", 0.42, false, 4, 0.55], ["trot", 0.9, false, 2, 0.95], ["gallop", 1.0, true, 4, 1.55]]:
		place._debug({"dog": [-60.0, 0.02, 0.0], "yaw": -PI * 0.5})
		_release()
		await frames(20)
		if spec[2]:
			Input.action_press("sprint")
		for i in 90:
			_hold(Vector3(1, 0, 0), spec[1], place.cam)
			await frames(1)
		var b0: int = ds.counts["beats"]
		var sp := 0.0
		var n := 0
		var gaits := {}
		for i in 180:
			_hold(Vector3(1, 0, 0), spec[1], place.cam)
			await frames(1)
			sp += dog.ground_speed
			n += 1
			gaits[dog.body.gait] = gaits.get(dog.body.gait, 0) + 1
		var beats: int = ds.counts["beats"] - b0
		var v := sp / n
		var want := float(spec[3]) * v / float(spec[4])
		var got := beats / 3.0
		var good: bool = absf(got - want) <= want * 0.12 and gaits.get(spec[0], 0) > 150
		ok = ok and good
		out[spec[0]] = {"speed": snappedf(v, 0.01), "beats_s": snappedf(got, 0.01), "stride_s": snappedf(want, 0.01), "gaits": gaits, "ok": good}
		_release()
	out["ground"] = ds.by_ground
	out["jingle"] = ds.counts["jingle"]
	place.queue_free()
	await frames(5)
	emit({"case": "paws", "pass": ok, "gaits": out})

# ---------------------------------------------------------------- the board
## Every button plays; a loop stops by itself; the trot plays four grounds in step.
func case_board() -> void:
	var b: Control = load("res://sound/board.tscn").instantiate()
	add_child(b)
	await frames(5)
	SoundEngine.bake_all()
	var played := {}
	for nm in SoundEngine.R:
		var before: int = b.eng.stats["played"]
		b._play(nm)
		played[nm] = b.eng.stats["played"] > before
		b.eng.stop_all()
		b.swells.clear()
	b._play("breeze")
	b._play("clock")
	await frames(60)
	var loops_on: int = b.eng.voices()
	await frames(260)
	var loops_after: int = b.eng.voices()
	b.trot_four()
	var paws := 0
	var jingles := 0
	var t0: int = b.eng.stats["played"]
	await frames(360)
	var n_played: int = b.eng.stats["played"] - t0
	var silent := []
	for k in played:
		if not played[k]:
			silent.append(k)
	b.queue_free()
	emit({"case": "board", "pass": silent.is_empty() and loops_on == 2 and loops_after == 0 and n_played >= 38, "buttons": played.size(), "silent": silent, "loops_playing_at_1s": loops_on, "loops_playing_at_5s": loops_after, "trot_sounds": n_played})

# ---------------------------------------------------------------- the driven run
func case_run() -> void:
	# real time (the runner gives no --fixed-fps for this case): a sound lasts as
	# long in game time as it does to the ear, so the voice count is honest
	Engine.max_fps = 60
	var places := [["street", "res://street/street.tscn"], ["corner", "res://story/corner.tscn"], ["town", "res://town/town.tscn"]]
	var secs := 100.0
	var all_ok := true
	var report := {}
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for pl in places:
		if not ResourceLoader.exists(pl[1]):
			report[pl[0]] = "missing"
			continue
		var place: Node = load(pl[1]).instantiate()
		add_child(place)
		await frames(30)
		var eng: Node = place.sfx.engine
		var ds: Node = place.sfx.dog_sound
		var cam: Node = place.get("cam")
		var maxv := 0
		var ft: Array = []
		var sw: Array = []
		var nf := int(secs * 60.0)
		var change := 0
		var dir := Vector3(1, 0, 0)
		var mag := 0.8
		var w_last: int = SoundEngine.work_us
		var t_start := Time.get_ticks_msec()
		for f in nf:
			if f >= change:
				change = f + rng.randi_range(30, 180)
				var a := rng.randf() * TAU
				dir = Vector3(cos(a), 0, sin(a))
				mag = [0.0, 0.35, 0.8, 1.0, 1.0][rng.randi_range(0, 4)]
				if mag >= 1.0 and rng.randf() < 0.6:
					Input.action_press("sprint")
				else:
					Input.action_release("sprint")
				var r := rng.randf()
				var act := ""
				if r < 0.18:
					act = "bark"
				elif r < 0.26:
					act = "sit"
				elif r < 0.36:
					act = "jump"
				elif r < 0.42:
					act = "grab"
				if act != "":
					Input.action_press(act)
					await frames(1)
					Input.action_release(act)
			if cam != null and mag > 0.0:
				_hold(dir, mag, cam)
			elif mag == 0.0:
				for a2 in ["move_left", "move_right", "move_forward", "move_back"]:
					Input.action_release(a2)
			await frames(1)
			ft.append((Performance.get_monitor(Performance.TIME_PROCESS) + Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS)) * 1000.0)
			sw.append((SoundEngine.work_us - w_last) / 1000.0)
			w_last = SoundEngine.work_us
			maxv = maxi(maxv, eng.voices())
		_release()
		var early := _mean(ft.slice(60, 60 + 1200))
		var late := _mean(ft.slice(ft.size() - 1200))
		var s_early := _mean(sw.slice(60, 60 + 1200))
		var s_late := _mean(sw.slice(sw.size() - 1200))
		var grew := s_late > s_early * 1.5 + 0.2
		var good: bool = maxv <= 12 and not grew and eng.stats["played"] > 50
		all_ok = all_ok and good
		report[pl[0]] = {"max_voices": maxv, "played": eng.stats["played"], "dropped": eng.stats["dropped"], "stolen": eng.stats["stolen"], "wall_s": (Time.get_ticks_msec() - t_start) / 1000.0,
			"sound_ms_a_frame_first_20s": snappedf(s_early, 0.001), "sound_ms_a_frame_last_20s": snappedf(s_late, 0.001), "sound_ms_max": snappedf(sw.max(), 0.01),
			"frame_ms_first_20s": snappedf(early, 0.01), "frame_ms_last_20s": snappedf(late, 0.01), "dog": ds.counts if ds else {}, "grounds": ds.by_ground if ds else {},
			"air": place.sfx.air.counts if place.sfx.air else {}, "cast": place.sfx.cast.counts if place.sfx.cast else {}, "ok": good}
		place.queue_free()
		await frames(10)
	emit({"case": "run", "pass": all_ok, "game_seconds": secs * places.size(), "places": report})

func _mean(a: Array) -> float:
	if a.is_empty():
		return 0.0
	var s := 0.0
	for x in a:
		s += x
	return s / a.size()
