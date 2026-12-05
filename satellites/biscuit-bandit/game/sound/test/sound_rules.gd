extends Node
## The SOUND lane's rule tests, run headless by test/sound-rules.mjs.
## bake:  every sound's every variant made, timed, measured (the engine's own
##        loudness) and written as WAV for the node checks and the sheet.
## paws:  the dog driven down the street at a walk, a trot and a gallop; paw
##        beats a second against her stride (beats a cycle x speed / stride).
## run:   five game minutes driven at random through the street, the corner and
##        the town: the most voices at once, and the frame time early and late.
## files: (a project copy WITH test files, test/sound-rules.mjs) a file named for a
##        sound wins; variants never repeat twice running; a broken file falls back to
##        the made sound; a long file streams and loops; nothing loaded at the start;
##        never over 12 voices; the made levels of the table.
## music: silent before the first touch; fades in to its level as a stream; off and
##        on; a crossfade between two places; a missing file is silence, not a crash;
##        the music folder is never packed.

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
	for c in ["steps10", "pitch", "mix8", "beds", "evening"]:
		if only.split(",").has(c):
			await call("case_" + c)
	if only.split(",").has("files"):
		await case_files()
	if only.split(",").has("music"):
		await case_music()
	SoundEngine.file_streams.clear()        # the loaded test files, let go before the engine quits
	SoundEngine.files.clear()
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
		print("SOUND " + JSON.stringify({"name": nm, "class": meta[0], "variants": meta[1], "gain": meta[2], "rate": meta[3], "loop": meta[4], "group": meta[6], "plain": meta[7], "target": SoundEngine.CLASS_DB[meta[0]], "us": SoundEngine.bake_us[nm], "turned": Levels.made_db(nm) - Levels.MADE_DB, "well_down": Levels.WELL_DOWN, "mended": SoundEngine.MEND.has(nm)}))
	# step 10: the old paws, for the sheet's old beside new (as the board plays them)
	for g in ["pavement", "cobble", "grass", "gravel", "wood", "carpet", "tile"]:
		var ow := SoundEngine.to_wav(SoundEngine.finish(SoundEngine.raw_old("paw_" + g, 1), 16000, float(SoundEngine.CLASS_DB["steps"]), false, ""), 16000, false)
		ow.save_to_wav(OUT + "old_paw_%s_1.wav" % g)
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
	# step 10: every mended sound's OLD version plays beside the new
	var old_silent := []
	for nm in b.old_names():
		var o0: int = b.old_played
		b.play_old(nm)
		if b.old_played == o0:
			old_silent.append(nm)
		b.eng.stop_all()
	b._show("old")
	var old_buttons: int = b.grid.get_child_count()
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
	emit({"case": "board", "pass": silent.is_empty() and old_silent.is_empty() and old_buttons == 2 + 2 * b.old_names().size() and loops_on == 2 and loops_after == 0 and n_played >= 38, "buttons": played.size(), "old_new_buttons": old_buttons, "old_silent": old_silent, "silent": silent, "loops_playing_at_1s": loops_on, "loops_playing_at_5s": loops_after, "trot_sounds": n_played})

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

# ---------------------------------------------------------------- step 10: the mix, recorded
## Start recording every play and gain (the runner sums them offline, as the browser sums them).
func _rec_start() -> void:
	SoundEngine.recording = true
	SoundEngine.rec_plays = []
	SoundEngine.rec_frames = []

func _rec_dump(path: String, extra := {}) -> void:
	SoundEngine.recording = false
	var d := {"plays": SoundEngine.rec_plays, "frames": SoundEngine.rec_frames}
	for k in extra:
		d[k] = extra[k]
	var f := FileAccess.open(path, FileAccess.WRITE)
	f.store_string(JSON.stringify(d))
	f.close()

## The paws through the dog's own path (dog_sound._paw: gait shaping, ground, the engine, the mix),
## on two grounds, walking and sneaking, recorded: the runner measures each from the mixdown.
func case_steps10() -> void:
	Engine.max_fps = 60
	var place: Node = load("res://street/street.tscn").instantiate()
	add_child(place)
	await frames(30)
	var dog: Node3D = place.dog
	var ds: Node = place.sfx.dog_sound
	for g in ["paw_pavement", "paw_grass"]:
		SoundEngine.bake(g)
	var labels := []
	_rec_start()
	for g in ["pavement", "grass"]:
		for gait in ["walk", "sneak"]:
			for k in 6:
				ds._ground = g
				dog.sneaking = gait == "sneak"
				ds._paw(k % 2, "walk", 0.8, {"sneak": 1.0} if gait == "sneak" else {})
				labels.append([g, gait, str(ds.last_paw.get("gait", ""))])
				await frames(18)
	_rec_dump("/tmp/biscuit-scratch-sound/steps10.json", {"labels": labels})
	place.queue_free()
	await frames(5)
	emit({"case": "steps10", "pass": labels.size() == 24})

## Fifty plays of one sound of each group, recorded: the runner measures each play's pitch from
## the rendered sound itself (its length against the buffer's: a pitch p plays 1/p as long).
func case_pitch() -> void:
	Engine.max_fps = 60
	var e: Node = SoundEngine.new()
	add_child(e)
	await frames(2)
	var one := {"dog": "bark", "people": "laugh", "things": "bump", "air": "chirp", "screen": "pick"}
	for g in one:
		SoundEngine.bake(one[g])
	_rec_start()
	for g in one:
		for k in 50:
			e.play(one[g])
			await frames(2)
			e.stop_all()
	_rec_dump("/tmp/biscuit-scratch-sound/pitch.json", {"one": one})
	e.queue_free()
	emit({"case": "pitch", "pass": true, "spread": Levels.PITCH_SPREAD, "loud_db": Levels.LOUD_SPREAD_DB})

## Eight barks in one frame, flat: the limiter off ("before"), then on ("after").
func case_mix8() -> void:
	Engine.max_fps = 60
	SoundEngine.bake("bark")
	var out := {}
	for which in ["before", "after"]:
		var e: Node = SoundEngine.new()
		add_child(e)
		SoundEngine.limit_on = which == "after"
		SoundEngine.limit_db = 0.0
		SoundEngine.limit_stats = {"acts": 0, "min_db": 0.0}
		await frames(3)
		_rec_start()
		for i in 8:
			e.play("bark")
		await frames(90)
		_rec_dump("/tmp/biscuit-scratch-sound/mix8-%s.json" % which)
		out[which] = {"voices": e.stats["max_voices"], "limit_min_db": snappedf(SoundEngine.limit_stats["min_db"], 0.01), "acts": SoundEngine.limit_stats["acts"]}
		e.stop_all()
		e.queue_free()
		await frames(3)
	SoundEngine.limit_on = true
	SoundEngine.limit_db = 0.0
	emit({"case": "mix8", "pass": true, "engine": out})

## A minute of each part's bed (and the evening indoors), recorded, on a quiet test host.
func case_beds() -> void:
	Engine.max_fps = 60
	var secs := 60.0
	var host := Node3D.new()
	add_child(host)
	var cam := Camera3D.new()
	host.add_child(cam)
	cam.current = true
	var e: Node = SoundEngine.new()
	host.add_child(e)
	await frames(2)
	for nm in SoundEngine.R:
		if SoundEngine.R[nm][0] == "air" or nm == "miaow" or nm == "clock":
			SoundEngine.bake(nm)
	var out := {}
	# a lamp 4 m off (the night's hum comes from it; with none near there is no hum)
	var lamp := Node3D.new()
	host.add_child(lamp)
	lamp.position = Vector3(3.0, 3.0, -2.6)
	lamp.add_to_group("lamp")
	var only_parts := OS.get_environment("BB_BED_PARTS")
	for pt in ["morning", "midday", "evening", "night", "evening_indoors"]:
		if only_parts != "" and not only_parts.split(",").has(pt):
			continue
		var air: Node = preload("res://sound/air.gd").new()
		air.setup(e, host)
		host.add_child(air)
		await frames(1)
		air.kind = "room" if pt == "evening_indoors" else "home"
		air.flowers = [Vector3(2.0, 0.3, -3.0), Vector3(-3.0, 0.3, -2.0)]
		air.clock_at = null              # outdoors there is no clock; indoors (kind "room") it is near by itself
		air.lull_next = 25.0
		_rec_start()
		air.on_day_part(pt.trim_suffix("_indoors"), 0.0)
		await frames(int(secs * 60.0))
		_rec_dump("/tmp/biscuit-scratch-sound/bed-%s.json" % pt, {"layers": air.layer_counts, "lulls": air.counts.get("lull", 0)})
		out[pt] = {"layers": air.layer_counts.duplicate(), "lulls": air.counts.get("lull", 0), "clock": air.counts["clock"], "max_voices": e.stats["max_voices"]}
		air.queue_free()
		e.stop_all()
		await frames(2)
	# the cross-fade: from evening to night over 4 s, the weights at the half
	var air2: Node = preload("res://sound/air.gd").new()
	air2.setup(e, host)
	host.add_child(air2)
	await frames(1)
	air2.on_day_part("evening", 0.0)
	await frames(30)
	air2.on_day_part("night", 4.0)
	await frames(120)
	var half := {"evening": snappedf(air2.w["evening"], 0.01), "night": snappedf(air2.w["night"], 0.01)}
	await frames(150)
	var done := {"evening": snappedf(air2.w["evening"], 0.01), "night": snappedf(air2.w["night"], 0.01)}
	host.queue_free()
	var ok := true
	for pt in ["morning", "midday", "evening", "night"]:
		if out.has(pt):
			ok = ok and (out[pt]["layers"] as Dictionary).size() >= 3
	ok = ok and half["evening"] > 0.3 and half["evening"] < 0.7 and half["night"] > 0.3 and done["night"] == 1.0 and done["evening"] == 0.0
	emit({"case": "beds", "pass": ok, "parts": out, "crossfade_half": half, "crossfade_done": done})

## Five real minutes of the evening at Home, driven at random (as the run), recorded.
func case_evening() -> void:
	Engine.max_fps = 60
	var secs := float(OS.get_environment("BB_EVENING_S")) if OS.get_environment("BB_EVENING_S") != "" else 300.0
	var place: Node = load("res://town/home/home.tscn").instantiate()
	add_child(place)
	await frames(30)
	get_tree().call_group("day_listener", "on_day_part", "evening", 0.0)
	var eng: Node = place.sfx.engine
	var cam: Node = place.get("cam")
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	_rec_start()
	var t0 := Time.get_ticks_msec()
	var maxv := 0
	var change := 0
	var dir := Vector3(1, 0, 0)
	var mag := 0.8
	var f := 0
	while (Time.get_ticks_msec() - t0) / 1000.0 < secs:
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
			var act := "bark" if r < 0.2 else ("jump" if r < 0.3 else ("sit" if r < 0.36 else ""))
			if act != "":
				Input.action_press(act)
				await frames(1)
				f += 1
				Input.action_release(act)
		if cam != null and mag > 0.0:
			_hold(dir, mag, cam)
		elif mag == 0.0:
			for a2 in ["move_left", "move_right", "move_forward", "move_back"]:
				Input.action_release(a2)
		await frames(1)
		f += 1
		maxv = maxi(maxv, eng.voices())
	_release()
	var ds: Node = place.sfx.dog_sound
	_rec_dump("/tmp/biscuit-scratch-sound/evening.json", {"secs": secs})
	emit({"case": "evening", "pass": maxv <= 12 and eng.stats["played"] > 100, "seconds": secs, "frames": f, "max_voices": maxv, "played": eng.stats["played"], "stolen": eng.stats["stolen"], "dropped": eng.stats["dropped"],
		"limit": SoundEngine.limit_stats, "grounds": ds.by_ground if ds else {}, "air": place.sfx.air.layer_counts if place.sfx.air else {}})
	place.queue_free()

func _mean(a: Array) -> float:
	if a.is_empty():
		return 0.0
	var s := 0.0
	for x in a:
		s += x
	return s / a.size()

# ---------------------------------------------------------------- files (brief 109)
const Levels := preload("res://sound/levels.gd")

func case_files() -> void:
	SoundEngine.files_found = false
	SoundEngine.find_files()
	var found := {}
	for k in SoundEngine.files:
		found[k] = (SoundEngine.files[k] as Array).size()
	var eng: Node = SoundEngine.new()
	add_child(eng)
	await frames(2)
	var loaded_at_start: int = SoundEngine.file_stats["loaded"]
	SoundEngine.armed = true
	var out := {"found": found, "loaded_at_start": loaded_at_start}
	# a file wins (in the world, 1 m away)
	var paw := []
	for i in 6:
		var p = eng.play("paw_pavement", 0.0, Vector3(1, 0, 0))
		paw.append(str(p.get_meta("src")) if p else "none")
		await frames(2)
	out["paw"] = paw
	eng.stop_all()
	# three variants rotate, never the same one twice running
	var seq := []
	for i in 30:
		var p = eng.play("bark")
		seq.append(p.stream.resource_path.get_file() if p else "none")
		eng.stop_all()
	var rep := 0
	for i in range(1, seq.size()):
		if seq[i] == seq[i - 1]:
			rep += 1
	var used := {}
	for x in seq:
		used[x] = true
	out["bark_variants_used"] = used.keys()
	out["bark_repeats"] = rep
	# a broken file (growl.ogg is text) falls back to the made growl, and never throws
	var g = eng.play("growl")
	out["growl_broken_plays"] = str(g.get_meta("src")) if g else "none"
	out["growl_source_after"] = SoundEngine.source("growl")
	var g2 = eng.play("growl")
	out["growl_again"] = str(g2.get_meta("src")) if g2 else "none"
	# no file: the made sound, at the table's level
	var y = eng.play("paw_grass", 0.0, Vector3(1, 0, 0))
	out["paw_grass_src"] = str(y.get_meta("src")) if y else "none"
	out["paw_grass_gain"] = snappedf(float(y.get_meta("gain_db")), 0.01) if y else 0.0
	out["paw_grass_gain_want"] = snappedf(float(SoundEngine.R["paw_grass"][2]) + Levels.made_db("paw_grass"), 0.01)
	eng.stop_all()
	# a long file streams, and a loop sound's file loops
	var br = eng.play("breeze")
	out["breeze"] = {"src": str(br.get_meta("src")) if br else "none", "stream": br != null and br.playback_type == AudioServer.PLAYBACK_TYPE_STREAM,
		"loops": br != null and bool(br.stream.get("loop") if "loop" in br.stream else br.stream.loop_mode != 0), "len": snappedf(br.stream.get_length(), 0.1) if br else 0.0}
	eng.stop_all()
	# the pool: forty asked for at once never sound more than twelve
	var most := 0
	for i in 40:
		eng.play(["bark", "paw_pavement", "yip", "bark_soft"][i % 4], 0.0, Vector3(0.1 * i, 0, 0))
		most = maxi(most, eng.voices())
	await frames(20)                  # some end; forty more in one frame reuse their players at once
	for i in 40:
		eng.play(["bark", "paw_pavement", "yip", "bark_soft"][i % 4], 0.0, null if i % 2 else Vector3(0.1 * i, 0, 0))
		most = maxi(most, eng.voices())
	var sounding := 0
	for pl in eng.p2 + eng.p3:
		if pl.playing:
			sounding += 1
	out["most_voices"] = most
	out["engine_max_voices"] = eng.stats["max_voices"]
	out["players_sounding"] = sounding
	out["file_stats"] = SoundEngine.file_stats.duplicate()
	eng.stop_all()
	# the bed: a file air_<place> loops under the place (this scene is the place "sound_rules")
	var air: Node = preload("res://sound/air.gd").new()
	air.setup(eng, self)
	add_child(air)
	await frames(90)
	out["bed"] = {"name": air.bed_name, "playing": air.bed != null and air.bed.playing, "stream": air.bed != null and air.bed.playback_type == AudioServer.PLAYBACK_TYPE_STREAM, "db": snappedf(air.bed.volume_db, 0.1) if air.bed else -99.0}
	air.queue_free()
	eng.stop_all()
	eng.queue_free()
	# the board marks what is real: paw_pavement, bark, breeze, air_sound_rules (growl's file was broken)
	var bd: Control = load("res://sound/board.tscn").instantiate()
	add_child(bd)
	await frames(3)
	out["board_real"] = bd.real_count()
	var marks := {}
	for c in bd.grid.get_children():
		if c.has_meta("real"):
			marks[(c as Button).text.get_slice("\n", 0)] = c.get_meta("real")
	out["board_marks"] = {"Paw on pavement": marks.get("Paw on pavement"), "Paw on grass": marks.get("Paw on grass"), "Bark": marks.get("Bark"), "Play growl": marks.get("Play growl")}
	bd.queue_free()
	var ok: bool = loaded_at_start == 0 and found.get("bark", 0) == 3 and found.get("paw_pavement", 0) == 1 \
		and paw.count("file") == 6 and used.size() == 3 and rep == 0 \
		and out["growl_broken_plays"] == "made" and out["growl_source_after"] == "made" and out["growl_again"] == "made" \
		and out["paw_grass_src"] == "made" and is_equal_approx(out["paw_grass_gain"], out["paw_grass_gain_want"]) \
		and out["breeze"]["src"] == "file" and out["breeze"]["stream"] and out["breeze"]["loops"] and most <= 12 and out["engine_max_voices"] <= 12 and out["players_sounding"] <= 12 \
		and SoundEngine.file_stats["broken"] == 1 \
		and out["bed"]["name"] == "air_sound_rules" and out["bed"]["playing"] and out["bed"]["stream"] \
		and out["board_real"] == [4, SoundEngine.R.size() + 1] and out["board_marks"]["Paw on pavement"] == true and out["board_marks"]["Bark"] == true \
		and out["board_marks"]["Paw on grass"] == false and out["board_marks"]["Play growl"] == false
	out["case"] = "files"
	out["pass"] = ok
	emit(out)

func case_music() -> void:
	var M := preload("res://sound/music.gd")
	var m: Node = M.ensure(get_tree())
	await frames(3)
	var songs := []
	for f in DirAccess.get_files_at("res://sound/music"):
		if f.get_extension() in ["ogg", "mp3", "wav"]:
			songs.append(f)
	songs.sort()
	var out := {"songs": songs, "packed": ResourceLoader.exists("res://sound/music/" + (songs[0] if songs.size() else "x"))}
	SoundEngine.armed = false
	m.table = {"one": {"files": [songs[0]], "order": "in order"}, "two": {"files": [songs[1]], "order": "in order"}, "three": {"files": ["missing.ogg"], "order": "in order"}}
	m.place_override = "one"
	await frames(30)
	out["before_touch"] = {"playing": m.a.playing or m.b.playing, "file": m.playing_file}
	SoundEngine.armed = true
	await frames(30)                                           # half a second into its fade
	out["half_s"] = {"file": m.playing_file, "db": snappedf(m.cur.volume_db, 0.1) if m.cur else -99.0, "stream": m.cur != null and m.cur.playback_type == AudioServer.PLAYBACK_TYPE_STREAM}
	await frames(int(60 * (Levels.MUSIC_FADE_IN_S + 0.2)))
	out["faded_in_db"] = snappedf(m.cur.volume_db, 0.1) if m.cur else -99.0
	# step 10: music keeps its place: the air drops under it, and the music stays under the dog
	var e10: Node = SoundEngine.new()
	add_child(e10)
	await frames(2)
	SoundEngine.bake("breeze")
	SoundEngine.bake("bark")
	var music_flag := SoundEngine.music_on
	var air_with: float = e10._mix_db("air")
	SoundEngine.music_on = false
	var air_without: float = e10._mix_db("air")
	SoundEngine.music_on = music_flag
	var bk = e10.play("bark", 0.0)
	await frames(12)
	var m_ducked: float = m.cur.volume_db if m.cur else 0.0
	var bark_db: float = bk.volume_db if bk else -99.0
	e10.stop_all()
	e10.queue_free()
	await frames(2)
	# a real song is taken as -10 dBFS loud (its loudest 0.1 s; a loud master), at the music's level,
	# against a bark played flat at full (the board's level; in the game her bark sits lower still)
	var song_loud := -10.0
	out["music_place"] = {"music_on": music_flag, "air_drop_db": snappedf(air_with - air_without, 0.01), "music_db": snappedf(Levels.MUSIC_DB + Levels.MASTER_DB, 0.1), "music_ducked_db": snappedf(m_ducked, 0.1),
		"bark_db": snappedf(bark_db, 0.1), "music_under_bark_db": snappedf((bark_db + SoundEngine.CLASS_DB["voice"]) - (Levels.MUSIC_DB + Levels.MASTER_DB + song_loud), 0.1),
		"music_under_bark_while_ducked_db": snappedf((bark_db + SoundEngine.CLASS_DB["voice"]) - (m_ducked + song_loud), 0.1)}
	M.set_on(false)
	await frames(80)
	out["off"] = {"playing": m.a.playing or m.b.playing}
	M.set_on(true)
	await frames(20)
	out["on_again"] = {"playing": m.cur != null and m.cur.playing, "file": m.playing_file}
	await frames(int(60 * Levels.MUSIC_FADE_IN_S) + 10)
	# a crossfade to the next place's song
	var old: AudioStreamPlayer = m.cur
	m.place_override = "two"
	await frames(int(60 * Levels.MUSIC_CROSS_S * 0.5))
	out["cross_half"] = {"file": m.playing_file, "old_db": snappedf(old.volume_db, 0.1), "new_db": snappedf(m.cur.volume_db, 0.1), "both": old.playing and m.cur.playing and old != m.cur}
	await frames(int(60 * Levels.MUSIC_CROSS_S) + 20)
	out["cross_done"] = {"old_playing": old.playing, "new_db": snappedf(m.cur.volume_db, 0.1)}
	# a missing file: silence, no crash
	m.place_override = "three"
	await frames(int(60 * Levels.MUSIC_CROSS_S) + 30)
	out["missing"] = {"playing": m.a.playing or m.b.playing, "failed": m.failed.keys(), "info": m.info(), "lin": m.lin.values(), "target": m.target.values()}
	m.place_override = ""
	m.table = {}
	out["stats"] = m.stats.duplicate()
	var md := Levels.MUSIC_DB + Levels.MASTER_DB
	var ok: bool = songs.size() >= 2 and not out["packed"] and not out["before_touch"]["playing"] \
		and out["half_s"]["file"] == songs[0] and out["half_s"]["stream"] and out["half_s"]["db"] < md - 3.0 \
		and absf(out["faded_in_db"] - md) < 0.6 and not out["off"]["playing"] and out["on_again"]["playing"] \
		and out["cross_half"]["file"] == songs[1] and out["cross_half"]["both"] and out["cross_done"]["old_playing"] == false \
		and absf(out["cross_done"]["new_db"] - md) < 0.6 and not out["missing"]["playing"] and out["missing"]["failed"].has("missing.ogg") \
		and out["music_place"]["music_on"] and out["music_place"]["air_drop_db"] <= Levels.AIR_UNDER_MUSIC_DB + 0.5 and out["music_place"]["music_under_bark_db"] >= 3.0 and out["music_place"]["music_under_bark_while_ducked_db"] >= 6.0
	out["case"] = "music"
	out["pass"] = ok
	emit(out)
