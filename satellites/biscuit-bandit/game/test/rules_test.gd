extends Node
## Headless rule tests for the carry rules and the watcher. Run by
## test/rules.mjs:  godot --headless --fixed-fps 60 --path <proj> res://test/rules_test.tscn
## Each case gets a fresh copy of the real game scene and drives it through the
## real input actions (Input.action_press / parse_input_event), counted in frames.
## Prints one "RESULT {json}" line per case and "DONE" at the end.

const MAIN := preload("res://main.tscn")
var g: Node3D          # the game (main.gd)
var only := ""

func _ready() -> void:
	# a watchdog: never hang a box
	get_tree().create_timer(900.0, true, false, true).timeout.connect(func():
		print("RESULT " + JSON.stringify({"case": "watchdog", "pass": false}))
		print("DONE")
		get_tree().quit(2))
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
	await get_tree().process_frame
	var cases := ["speeds", "one_mouth", "loaf_gap_blocked", "loaf_gap_turned", "empty_gap", "platter_gap", "sausages_dangle",
		"sausages_snag", "platter_slow", "platter_sprint_spill", "deliver", "sofa_jump", "stool_loaf",
		"seen_taking", "seen_carrying", "full_round", "hop_coarse", "seen_empty", "under_table", "bark_look", "camera_under_table", "sound",
		"mood_call", "mood_reactions", "idle_chain", "ears_spring", "moves_cute", "eyes_mouth", "front_portrait", "dog_share", "controls_clear", "kerb_hop", "dig_shake", "debug_text",
		"quiet_walk", "step_hop", "paws_up", "hello_bow", "camera_tight", "camera_perch", "camera_handback", "give", "tug", "nose", "wear", "come_on", "shake_wave", "hello_button",
		"lens_rests", "hello_asks", "take_from", "paw_her_front", "sausages_after", "lens_up", "screen_layout", "gait_sneak", "press_motion", "feel", "shadow_standin", "steal_caught", "wake_up", "faces_away", "camera_walls", "frame_two", "hand_two_shot", "frame_share", "beat_lens", "dog_hello_held", "asleep_breathes", "dust_by_hour", "seen_from_behind", "fade_mesh"]
	for c in cases:
		if only != "" and only.split(",").find(c) < 0:
			continue
		await _fresh()
		var r: Dictionary = {}
		match c:
			"speeds": r = await case_speeds()
			"one_mouth": r = await case_one_mouth()
			"loaf_gap_blocked": r = await case_loaf_gap_blocked()
			"loaf_gap_turned": r = await case_loaf_gap_turned()
			"empty_gap": r = await case_empty_gap()
			"platter_gap": r = await case_platter_gap()
			"sausages_dangle": r = await case_sausages_dangle()
			"sausages_snag": r = await case_sausages_snag()
			"platter_slow": r = await case_platter_slow()
			"platter_sprint_spill": r = await case_platter_sprint_spill()
			"deliver": r = await case_deliver()
			"sofa_jump": r = await case_sofa_jump()
			"stool_loaf": r = await case_stool_loaf()
			"seen_taking": r = await case_seen_taking()
			"seen_carrying": r = await case_seen_carrying()
			"seen_empty": r = await case_seen_empty()
			"under_table": r = await case_under_table()
			"bark_look": r = await case_bark_look()
			"camera_under_table": r = await case_camera_under_table()
			"sound": r = await case_sound()
			"full_round": r = await case_full_round()
			"hop_coarse": r = await case_hop_coarse()
			"mood_call": r = await case_mood_call()
			"mood_reactions": r = await case_mood_reactions()
			"idle_chain": r = await case_idle_chain()
			"ears_spring": r = await case_ears_spring()
			"moves_cute": r = await case_moves_cute()
			"eyes_mouth": r = await case_eyes_mouth()
			"front_portrait": r = await case_front_portrait()
			"dog_share": r = await case_dog_share()
			"controls_clear": r = await case_controls_clear()
			"kerb_hop": r = await case_kerb_hop()
			"dig_shake": r = await case_dig_shake()
			"debug_text": r = await case_debug_text()
			"quiet_walk": r = await case_quiet_walk()
			"step_hop": r = await case_step_hop()
			"paws_up": r = await case_paws_up()
			"hello_bow": r = await case_hello_bow()
			"camera_tight": r = await case_camera_tight()
			"camera_perch": r = await case_camera_perch()
			"camera_handback": r = await case_camera_handback()
			"give": r = await case_give()
			"tug": r = await case_tug()
			"nose": r = await case_nose()
			"wear": r = await case_wear()
			"come_on": r = await case_come_on()
			"shake_wave": r = await case_shake_wave()
			"hello_button": r = await case_hello_button()
			"lens_rests": r = await case_lens_rests()
			"hello_asks": r = await case_hello_asks()
			"take_from": r = await case_take_from()
			"paw_her_front": r = await case_paw_her_front()
			"sausages_after": r = await case_sausages_after()
			"lens_up": r = await case_lens_up()
			"screen_layout": r = await case_screen_layout()
			"gait_sneak": r = await case_gait_sneak()
			"press_motion": r = await case_press_motion()
			"feel": r = await case_feel()
			"shadow_standin": r = await case_shadow_standin()
			"steal_caught": r = await case_steal_caught()
			"wake_up": r = await case_wake_up()
			"faces_away": r = await case_faces_away()
			"camera_walls": r = await case_camera_walls()
			"frame_two": r = await case_frame_two()
			"beat_lens": r = await case_beat_lens()
			"dog_hello_held": r = await case_dog_hello_held()
			"asleep_breathes": r = await case_asleep_breathes()
			"dust_by_hour": r = await case_dust_by_hour()
			"seen_from_behind": r = await case_seen_from_behind()
			"fade_mesh": r = await case_fade_mesh()
			"hand_two_shot": r = await case_hand_two_shot()
			"frame_share": r = await case_frame_share()
		r["case"] = c
		print("RESULT " + JSON.stringify(r))
		_release_all()
	print("DONE")
	get_tree().quit()

func _fresh() -> void:
	if g:
		g.queue_free()
		await get_tree().process_frame
	g = MAIN.instantiate()
	add_child(g)
	for i in 3:
		await get_tree().physics_frame
	# park the watcher facing the counter unless a case says otherwise
	g.watcher.step = 1
	g.watcher.step_t = -1000.0

func frames(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func press(action: String) -> void:
	var e := InputEventAction.new()
	e.action = action
	e.pressed = true
	Input.parse_input_event(e)
	await get_tree().physics_frame
	var r := InputEventAction.new()
	r.action = action
	r.pressed = false
	Input.parse_input_event(r)
	await get_tree().physics_frame

func _release_all() -> void:
	_release_move()
	for a in ["sprint", "walk"]:
		Input.action_release(a)

func _release_move() -> void:
	for a in ["move_left", "move_right", "move_forward", "move_back"]:
		Input.action_release(a)

## Hold the stick toward a world direction, relative to the live camera.
func stick(dir: Vector3, mag := 1.0) -> void:
	var cy: float = g.cam.cam_yaw
	var fwd := Vector3(-sin(cy), 0, -cos(cy))
	var right := Vector3(cos(cy), 0, -sin(cy))
	var d := Vector3(dir.x, 0, dir.z).normalized() * mag
	var vx := d.dot(right)
	var vy := -d.dot(fwd)
	_release_move()
	if vx > 0.0: Input.action_press("move_right", vx)
	if vx < 0.0: Input.action_press("move_left", -vx)
	if vy > 0.0: Input.action_press("move_back", vy)
	if vy < 0.0: Input.action_press("move_forward", -vy)

## Steer to a point; returns true if reached within tol before max frames.
func go_to(p: Vector3, tol := 0.15, max_f := 600, mag := 1.0, sprint := false) -> bool:
	if sprint:
		Input.action_press("sprint")
	for i in max_f:
		var d: Vector3 = p - g.dog.global_position
		d.y = 0
		if d.length() < tol:
			_release_all()
			return true
		stick(d, mag if d.length() > 0.6 else maxf(0.4, mag * d.length() / 0.6))
		await get_tree().physics_frame
	_release_all()
	return false

func place(p: Vector3, yaw: float) -> void:
	g._debug({"dog": [p.x, p.y, p.z], "yaw": yaw})
	await frames(2)

func give(k: String) -> void:
	g._debug({"give": k})
	await frames(2)

func st() -> Dictionary:
	return g.state()

# ------------------------------------------------------------------ cases
func case_speeds() -> Dictionary:
	await place(Vector3(-3.5, 0.02, 0.0), -PI * 0.5)      # facing east across the living room
	var out := {}
	Input.action_press("walk")
	stick(Vector3(1, 0, 0))
	await frames(50)
	out["walk"] = [g.dog.ground_speed, g.dog.gait()]
	_release_all()
	await frames(60)
	await place(Vector3(-4.0, 0.02, 0.6), -PI * 0.5)
	stick(Vector3(1, 0, 0))
	await frames(45)
	out["trot"] = [g.dog.ground_speed, g.dog.gait()]
	_release_all()
	await frames(5)
	# stopping has weight: frames from trot to standing still
	var stop_f := 0
	while g.dog.ground_speed > 0.05 and stop_f < 120:
		await frames(1)
		stop_f += 1
	out["stop_frames"] = stop_f
	await place(Vector3(-4.2, 0.02, 1.0), -PI * 0.5)
	Input.action_press("sprint")
	stick(Vector3(1, 0, 0))
	var sf0: int = g.dog.slide_frames
	var ff0: int = g.dog.funnel_frames
	await frames(55)
	out["sprint"] = [g.dog.ground_speed, g.dog.gait()]
	out["sprint_slide_funnel_f"] = [g.dog.slide_frames - sf0, g.dog.funnel_frames - ff0]
	_release_all()
	var ok: bool = absf(out["walk"][0] - 1.6) < 0.15 and out["walk"][1] == "walk" and absf(out["trot"][0] - 3.6) < 0.2 \
		and out["trot"][1] == "trot" and out["sprint"][0] > 6.3 and out["sprint"][1] == "gallop" and stop_f > 15 and stop_f < 50
	out["pass"] = ok
	return out

func case_one_mouth() -> Dictionary:
	# carrying the loaf next to the sausages: the button puts the loaf down first
	var sp: Vector3 = g.items["sausages"].grab_point()
	await place(Vector3(sp.x - 0.62, 0.02, sp.z), -PI * 0.5)
	await give("loaf")
	var before: String = st()["dog"]["carrying"]
	await press("grab")
	var after_drop: Dictionary = st()
	await frames(3)
	await press("grab")
	var after_grab: Dictionary = st()
	var ok: bool = before == "loaf" and after_drop["dog"]["carrying"] == "" and after_drop["items"]["loaf"]["state"] == "dropped" \
		and after_grab["dog"]["carrying"] != "" and after_grab["dog"]["carrying"] != "loaf"
	return {"pass": ok, "before": before, "after_drop": after_drop["dog"]["carrying"], "loaf": after_drop["items"]["loaf"]["state"], "after_grab": after_grab["dog"]["carrying"]}

func _gap_run(turn: bool, item: String, from_kitchen := false) -> Dictionary:
	var u: Vector3 = g.room.gap_dir
	if from_kitchen:
		u = -u
	var start: Vector3 = g.room.gap_mid - u * 1.1
	start.y = 0.02
	await place(start, atan2(-u.x, -u.z))
	if item != "":
		await give(item)
	if turn:
		await press("turn")
	var prompt_seen := false
	var bumps := [0]
	g.dog.bumped.connect(func(k): bumps[0] += 1)
	for i in 240:
		stick(u)
		await frames(1)
		prompt_seen = prompt_seen or g.dog.turn_prompt > 0.0
	_release_all()
	var p: Vector3 = g.dog.global_position
	var through: float = (p - g.room.gap_mid).dot(u)
	return {"through_m": snappedf(through, 0.01), "kitchen": p.x > 0.15, "prompt": prompt_seen, "end": Item._v(p),
		"gap_width": snappedf(g.room.gap_width, 0.001), "orient": st()["dog"]["orient"], "bumps_n": bumps[0]}

func case_loaf_gap_blocked() -> Dictionary:
	var r := await _gap_run(false, "loaf")
	# stuck crosswise, pressed into the gap: Turn, and on through
	await press("turn")
	var u: Vector3 = g.room.gap_dir
	for i in 120:
		stick(u)
		await frames(1)
	_release_all()
	var through2: float = (g.dog.global_position - g.room.gap_mid).dot(u)
	r["after_turn_through_m"] = snappedf(through2, 0.01)
	r["pass"] = not r["kitchen"] and r["through_m"] < 0.0 and r["prompt"] and r["bumps_n"] >= 1 and through2 > 0.5
	return r

func case_loaf_gap_turned() -> Dictionary:
	var r := await _gap_run(true, "loaf")
	r["pass"] = r["kitchen"] and r["through_m"] > 0.5 and r["orient"] == "end"
	return r

func case_platter_gap() -> Dictionary:
	# the round platter (0.42 m) fits the 0.51 m gap both ways at a walk
	var a := await _gap_run(false, "platter")
	await _fresh()
	var b := await _gap_run(false, "platter", true)
	return {"pass": a["through_m"] > 0.5 and b["through_m"] > 0.5, "in": a, "out": b}

func case_empty_gap() -> Dictionary:
	var r := await _gap_run(false, "")
	r["pass"] = r["kitchen"] and r["through_m"] > 0.5
	return r

func case_sausages_dangle() -> Dictionary:
	await place(Vector3(-3.5, 0.02, 0.6), -PI * 0.5)
	await give("sausages")
	stick(Vector3(1, 0, 0))
	await frames(40)
	# the most links on the floor at any frame of the trot (one frame alone is chance)
	var mid: Dictionary = {"floor_links": 0}
	for i in 40:
		await frames(1)
		var fl: int = st()["items"]["sausages"]["floor_links"]
		if fl > mid["floor_links"]:
			mid["floor_links"] = fl
	var mouth_y: float = g.dog.mouth_pos().y
	# a hard turn: the string swings out
	stick(Vector3(-1, 0, 0.2))
	await frames(40)
	_release_all()
	await frames(20)
	var s: Dictionary = st()["items"]["sausages"]
	var ok: bool = mid["floor_links"] >= 1 and s["max_swing"] > 0.25 and g.dog.carrying != null
	return {"pass": ok, "floor_links_trotting": mid["floor_links"], "max_swing": s["max_swing"], "stretch": s["stretch"], "mouth_y": snappedf(mouth_y, 0.001)}

func case_sausages_snag() -> Dictionary:
	# trot a tight circle round the coat stand with the string trailing: it catches, yanks, lets go
	# trot north past the coat stand (it is on the dog's left), then turn hard
	# right: the trailing string swings out to the left, across the post
	var c: Vector3 = g.room.COAT_STAND
	await place(c + Vector3(0.3, 0.02, 1.2), 0.0)
	await give("sausages")
	var snags := [0]
	g.items["sausages"].snagged.connect(func(_i): snags[0] += 1)
	var min_d := 9.0
	var trace := []
	for i in 150:
		if g.dog.global_position.z > c.z - 0.15:
			stick(Vector3(0, 0, -1))
		else:
			stick(Vector3(1, 0, 0.35))
		await frames(1)
		var it: Item = g.items["sausages"]
		for k in range(2, it.LINKS + 1):
			var pp: Vector3 = it.pts[k]
			min_d = minf(min_d, Vector2(pp.x - c.x, pp.z - c.z).length())
		if i % 15 == 0:
			trace.append([snappedf(g.dog.global_position.x - c.x, 0.01), snappedf(g.dog.global_position.z - c.z, 0.01), snappedf(it.pts[6].x - c.x, 0.01), snappedf(it.pts[6].z - c.z, 0.01), snappedf(it.pts[6].y, 0.01)])
	_release_all()
	await frames(10)
	return {"pass": snags[0] >= 1 and g.dog.carrying != null and g.dog.carrying.kind == "sausages", "snags": snags[0], "yanks_seen": g.dog.yank_count, "min_d": snappedf(min_d, 0.01), "trace": trace}

func case_platter_slow() -> Dictionary:
	await place(Vector3(-4.0, 0.02, 0.6), -PI * 0.5)
	await give("platter")
	var j0: int = g.dog.jump_count
	stick(Vector3(1, 0, 0))
	await frames(90)
	var sp: float = g.dog.ground_speed
	await press("jump")
	await frames(20)
	# turn round at a trot: the buns hold
	stick(Vector3(-1, 0, 0))
	await frames(90)
	_release_all()
	await frames(40)
	var buns: int = g.items["platter"].buns_aboard()
	return {"pass": sp < 1.9 and sp > 1.6 and g.dog.jump_count == j0 and buns == 3, "trot_speed": snappedf(sp, 0.01), "jumped": g.dog.jump_count - j0, "buns": buns}

func case_platter_sprint_spill() -> Dictionary:
	await place(Vector3(-4.0, 0.02, 0.6), -PI * 0.5)
	await give("platter")
	Input.action_press("sprint")
	var dirs := [Vector3(1, 0, 0), Vector3(1, 0, -1), Vector3(-1, 0, -0.3), Vector3(1, 0, 0.6)]
	for d in dirs:
		stick(d)
		await frames(45)
	_release_all()
	await frames(30)
	var buns: int = g.items["platter"].buns_aboard()
	var fallen := 0
	for k in g.items:
		if k.begins_with("bun"):
			fallen += 1
	return {"pass": buns < 3 and fallen == 3 - buns, "buns_left": buns, "fallen": fallen}

func case_deliver() -> Dictionary:
	var bed: Vector3 = g.room.BED_CENTER
	await place(bed + Vector3(0.9, 0.02, 0.5), atan2(0.9, 0.5))
	await give("loaf")
	var ok_go := await go_to(bed + Vector3(0.05, 0, 0.35), 0.15, 300, 0.6)
	await press("grab")
	await frames(5)
	var s := st()
	return {"pass": ok_go and s["items"]["loaf"]["state"] == "delivered" and s["dog"]["carrying"] == "", "reached": ok_go, "loaf": s["items"]["loaf"]["state"], "pos": s["dog"]["pos"]}

func case_sofa_jump() -> Dictionary:
	await place(Vector3(-3.0, 0.02, -0.6), PI * 0.5)    # facing west, at the sofa
	stick(Vector3(-1, 0, 0), 0.5)
	await frames(10)
	await press("jump")
	await frames(50)
	_release_all()
	await frames(30)
	var y: float = g.dog.global_position.y
	return {"pass": y > 0.4 and y < 0.55 and g.dog.is_on_floor(), "y": snappedf(y, 0.01)}

func case_stool_loaf() -> Dictionary:
	var stool: Vector3 = g.room.STOOL_POS
	# from the floor beside the counter the loaf is out of reach
	await place(Vector3(stool.x, 0.02, stool.z - 0.55), -PI * 0.5)
	await frames(5)
	var floor_target: String = st()["dog"]["target"]
	# hop up on the stool: then it is in reach
	await place(Vector3(stool.x - 0.9, 0.02, stool.z), -PI * 0.5)
	stick(Vector3(1, 0, 0), 0.5)
	await frames(18)
	await press("jump")
	for i in 60:
		var d: Vector3 = stool - g.dog.global_position
		stick(Vector3(d.x, 0, d.z) if d.length() > 0.1 else Vector3(1, 0, 0), 0.5 if d.length() > 0.1 else 0.2)
		await frames(1)
	# face the counter (a player pushes toward the loaf)
	stick(Vector3(1, 0, 0), 0.3)
	await frames(25)
	_release_all()
	await frames(20)
	var s := st()
	return {"pass": floor_target != "loaf" and s["dog"]["target"] == "loaf" and s["dog"]["pos"][1] > 0.55, "floor_target": floor_target, "stool_target": s["dog"]["target"], "dog": s["dog"]["pos"], "yaw": s["dog"]["yaw"], "mouth": s["dog"]["mouth"], "loaf": s["items"]["loaf"]["pos"]}

func _face_room() -> void:
	# the watcher turns round to look over the kitchen (yaw PI/2 faces west)
	g.watcher.step = 3
	g.watcher.step_t = -1000.0
	g.watcher.yaw = PI * 0.5
	g.watcher.head_yaw = 0.0

func case_seen_taking() -> Dictionary:
	# taking food in plain view: instant "Hey" (canon C§6.1)
	_face_room()
	await frames(60)
	var pp: Vector3 = g.room.PLATTER_HOME
	await place(Vector3(pp.x, 0.02, pp.z + 0.68), 0.0)
	await frames(5)
	var seen: bool = g.watcher.sees_dog
	var tgt: String = st()["dog"]["target"]
	await press("grab")
	await frames(2)
	return {"pass": seen and tgt == "platter" and g.watcher.hey_count == 1 and g.items["platter"].state == "dropped", "seen_before": seen, "target": tgt, "hey": g.watcher.hey_count, "platter": g.items["platter"].state}

func case_seen_carrying() -> Dictionary:
	# picked up out of sight, then the watcher turns round: awareness fills, "Hey"
	await place(Vector3(2.0, 0.02, 1.6), -PI * 0.5)
	await give("loaf")
	_face_room()
	g.watcher.yaw = -PI * 0.5
	var t0 := 0
	while g.watcher.hey_count == 0 and t0 < 300:
		await frames(1)
		t0 += 1
	var dropped: String = st()["items"]["loaf"]["state"]
	var home_f := 0
	while g.items["loaf"].state != "home" and home_f < 1500:
		await frames(1)
		home_f += 1
	return {"pass": g.watcher.hey_count == 1 and t0 > 60 and t0 < 260 and dropped == "dropped" and g.items["loaf"].state == "home",
		"frames_to_hey": t0, "after_hey": dropped, "frames_to_home": home_f, "loaf": g.items["loaf"].state, "watcher": g.watcher.state}

func case_seen_empty() -> Dictionary:
	_face_room()
	await place(Vector3(2.0, 0.02, 1.6), -PI * 0.5)
	var seen := 0
	for i in 300:
		await frames(1)
		if g.watcher.sees_dog:
			seen += 1
	return {"pass": seen > 200 and g.watcher.hey_count == 0 and g.watcher.awareness < 1.0, "frames_seen": seen, "hey": g.watcher.hey_count}

func case_under_table() -> Dictionary:
	_face_room()
	var tc: Vector3 = g.room.TABLE_CENTER
	await place(Vector3(tc.x, 0.02, tc.z), -PI * 0.5)
	await give("loaf")
	var max_aw := 0.0
	for i in 300:
		await frames(1)
		max_aw = maxf(max_aw, g.watcher.awareness)
	# and the moment it steps out into view, the watcher notices
	var out_f := 0
	var path := [Vector3(1.3, 0, -0.1), Vector3(1.3, 0, 1.5)]
	for wp in path:
		while g.watcher.hey_count == 0 and out_f < 400:
			var dd: Vector3 = wp - g.dog.global_position
			dd.y = 0
			if dd.length() < 0.2:
				break
			stick(dd, 0.48)     # step 10: the same pace as the old 0.6 under the new reach
			await frames(1)
			out_f += 1
	_release_all()
	while g.watcher.hey_count == 0 and out_f < 700:
		await frames(1)
		out_f += 1
	_release_all()
	return {"pass": max_aw == 0.0 and g.dog.in_cover() == false and g.watcher.hey_count == 1, "max_awareness_under": max_aw, "frames_after_leaving": out_f}

func case_bark_look() -> Dictionary:
	# watcher at work facing the counter; the dog barks from the door
	await place(Vector3(0.8, 0.02, 0.4), -PI * 0.5)
	var yaw0: float = g.watcher.yaw + g.watcher.head_yaw
	await press("bark")
	await frames(70)
	var w: Watcher = g.watcher
	var to_bark: Vector3 = g.dog.global_position - w.global_position
	var want := atan2(-to_bark.x, -to_bark.z)
	var err := absf(wrapf(w.yaw - want, -PI, PI))
	var st0: String = w.state
	await frames(200)
	return {"pass": st0 == "look_at" and err < 0.35 and w.state == "routine", "state_after_bark": st0, "yaw_error_deg": snappedf(rad_to_deg(err), 0.1),
		"yaw_before": snappedf(yaw0, 0.01), "back_to_routine": w.state}

func case_camera_under_table() -> Dictionary:
	var tc: Vector3 = g.room.TABLE_CENTER
	await place(Vector3(tc.x - 1.6, 0.02, tc.z), -PI * 0.5)
	var ok_go := await go_to(Vector3(tc.x, 0, tc.z), 0.2, 300, 0.6)
	var seen := 0
	var frames_n := 0
	for i in 90:
		stick(Vector3(1, 0, 0), 0.3)
		await frames(1)
		var c: Dictionary = g.cam.snapshot()
		frames_n += 1
		if c["on_screen"] >= 1 and c["clear"] >= 1:
			seen += 1
	_release_all()
	var c2: Dictionary = g.cam.snapshot()
	return {"pass": ok_go and c2["mode"] == "table" and seen >= 85, "reached": ok_go, "mode": c2["mode"], "frames_dog_visible": seen, "of": frames_n, "boom": c2["boom"], "cam_pos": c2["pos"], "table_alpha": c2["table_alpha"]}

func case_sound() -> Dictionary:
	# record the master bus while the dog barks, drops and delivers: nothing clips
	var rec := AudioEffectRecord.new()
	AudioServer.add_bus_effect(0, rec)
	rec.set_recording_active(true)
	await place(Vector3(-2.0, 0.02, 0.6), -PI * 0.5)
	await press("bark")
	await frames(30)
	await give("loaf")
	await press("bark")
	await frames(30)
	await press("grab")
	await frames(40)
	g.sfx.play("win")
	await frames(60)
	rec.set_recording_active(false)
	var w := rec.get_recording()
	AudioServer.remove_bus_effect(0, AudioServer.get_bus_effect_count(0) - 1)
	if w == null:
		return {"pass": false, "error": "no recording"}
	var data := w.data
	var peak := 0
	var n := data.size() / 2
	var sum := 0.0
	for i in range(0, n):
		var v := absi(data.decode_s16(i * 2))
		peak = maxi(peak, v)
		sum += float(v) * v
	var rms := sqrt(sum / maxi(n, 1)) / 32768.0
	w.save_to_wav("/tmp/biscuit-scratch/rules-sound.wav")
	var pk := peak / 32768.0
	return {"pass": pk > 0.05 and pk < 0.99, "peak": snappedf(pk, 0.001), "rms": snappedf(rms, 0.0001), "seconds": snappedf(n / 2.0 / AudioServer.get_mix_rate(), 0.01), "wav": "/tmp/biscuit-scratch/rules-sound.wav"}


## The same route the browser play script drives by touch, here by the input
## actions: all three foods home, waiting for the watcher to face the counter.
func _window(need: float, steps := [1, 5]) -> void:
	var dur := {1: 7.0, 5: 6.0}
	var n := 0
	while n < 3000:
		var w: Watcher = g.watcher
		if w.state == "routine" and steps.has(w.step) and dur.has(w.step) and dur[w.step] - w.step_t >= need and absf(w.yaw + PI * 0.5) < 0.15:
			return
		await frames(1)
		n += 1

func _path(pts: Array, tol := 0.3, mag := 1.0) -> bool:
	for p in pts:
		if not await go_to(p, tol, 600, mag):
			print("PATHFAIL to ", p, " dog at ", g.dog.global_position, " carrying ", g.dog.carrying.kind if g.dog.carrying else "", " ", g.dog.carrying.orient if g.dog.carrying else "", " speed ", g.dog.ground_speed, " cmd ", g.dog.speed)
			return false
	return true

func _face(dir: Vector3, n := 12) -> void:
	stick(dir, 0.3)
	await frames(n)
	_release_all()
	await frames(2)

func case_full_round() -> Dictionary:
	g.watcher.step = 0
	g.watcher.step_t = 0.0
	var room = g.room
	var gm: Vector3 = room.gap_mid
	var gu: Vector3 = room.gap_dir
	var G1 := gm - gu * 0.9
	var G2 := gm + gu * 0.9
	var bed: Vector3 = room.BED_CENTER
	var BA := Vector3(bed.x, 0, bed.z + 0.75)
	var L1 := Vector3(-1.4, 0, 0.5)      # west of the coat stand, clear of the wall for a long loaf
	var K1 := Vector3(2.6, 0, 1.35)
	var K2 := Vector3(1.25, 0, 0.95)
	var stool: Vector3 = room.STOOL_POS
	var SA := Vector3(stool.x - 0.75, 0, stool.z)
	var sp: Vector3 = g.items["sausages"].grab_point()
	var SS := Vector3(sp.x - 0.62, 0, sp.z)
	var pp: Vector3 = room.PLATTER_HOME
	var PA := Vector3(pp.x, 0, pp.z + 0.7)
	var log := []
	var t0: float = g.game_t
	var ok := await _path([G1, G2, K2, K1])
	log.append(["kitchen", ok, Item._v(g.dog.global_position)])
	ok = ok and await go_to(SA, 0.15, 600, 0.7)
	await _face(Vector3(1, 0, 0), 8)
	stick(Vector3(1, 0, 0), 0.5)
	await frames(2)
	await press("jump")
	for i in 50:
		var d: Vector3 = stool - g.dog.global_position
		d.y = 0
		stick(d if d.length() > 0.12 else Vector3(1, 0, 0), 0.45 if d.length() > 0.12 else 0.2)
		await frames(1)
	await _face(Vector3(1, 0, 0), 20)
	log.append(["stool", g.dog.global_position.y, g.dog.target.kind if g.dog.target else ""])
	# right beside the cook the loaf is in plain view: take it while they are at the sink
	await _window(4.5, [5])
	log.append(["before grab", g.watcher.snapshot(), g.dog.target.kind if g.dog.target else "", Item._v(g.dog.global_position), Item._v(g.dog.mouth_pos())])
	await press("grab")
	log.append(["grab", g.dog.carrying.kind if g.dog.carrying else ""])
	ok = ok and await _path([SA, K1, K2, G2])
	log.append(["back at gap", ok])
	var bumped := false
	for i in 120:
		stick(-gu, 0.8)
		await frames(1)
		if g.dog.turn_prompt > 0.0:
			bumped = true
			break
	_release_all()
	await press("turn")
	log.append(["gap", bumped, g.dog.carrying.orient if g.dog.carrying else ""])
	ok = ok and await _path([G1, L1])
	log.append(["living", ok, Item._v(g.dog.global_position)])
	ok = ok and await go_to(BA, 0.18, 600, 0.8)
	await _face(Vector3(0, 0, -1), 14)
	await press("grab")
	log.append(["loaf", g.items["loaf"].state, snappedf(g.game_t - t0, 0.1)])
	ok = ok and await _path([L1, G1, G2])
	ok = ok and await go_to(SS, 0.12, 600, 0.6)
	await _face(Vector3(1, 0, 0), 12)
	await _window(3.5)
	await press("grab")
	log.append(["grab", g.dog.carrying.kind if g.dog.carrying else "", Item._v(g.dog.global_position)])
	ok = ok and await _path([G2, G1, L1])
	ok = ok and await go_to(BA, 0.18, 600, 0.8)
	await _face(Vector3(0, 0, -1), 14)
	await press("grab")
	log.append(["sausages", g.items["sausages"].state, snappedf(g.game_t - t0, 0.1)])
	ok = ok and await _path([L1, G1, G2])
	ok = ok and await go_to(PA, 0.12, 600, 0.6)
	await _face(Vector3(0, 0, -1), 12)
	# the platter is slow and fiddly at the gap: wait for the long window at the counter
	await _window(6.0, [1])
	await press("grab")
	log.append(["grab", g.dog.carrying.kind if g.dog.carrying else ""])
	ok = ok and await _path([G2, G1, L1])
	ok = ok and await go_to(BA, 0.18, 600, 0.8)
	await _face(Vector3(0, 0, -1), 14)
	await press("grab")
	await frames(5)
	log.append(["platter", g.items["platter"].state, g._platter_count(), snappedf(g.game_t - t0, 0.1)])
	return {"pass": ok and g.won and g.watcher.hey_count == 0, "won": g.won, "hey": g.watcher.hey_count, "last_hey": g.watcher.last_hey, "game_s": snappedf(g.game_t - t0, 0.1), "log": log}


## The stool hop with the browser test's coarse thumb: the stick changes only
## every 4 physics steps, like the software-drawn browser at 2 steps a frame.
func case_hop_coarse() -> Dictionary:
	var stool: Vector3 = g.room.STOOL_POS
	await place(Vector3(stool.x - 1.3, 0.02, stool.z), -PI * 0.5)
	var jumped := false
	var trace := []
	for i in 60:
		var p: Vector3 = g.dog.global_position
		if not jumped and p.x > stool.x - 0.72:
			await press("jump")
			jumped = true
		var d: Vector3 = stool - p
		d.y = 0
		stick(d if d.length() > 0.1 else Vector3(1, 0, 0), 0.3 if jumped else 0.5)
		await frames(4)
		if i % 3 == 0:
			trace.append([snappedf(p.x, 0.01), snappedf(p.y, 0.01), snappedf(p.z, 0.01), g.dog.is_on_floor()])
	_release_all()
	await frames(10)
	return {"pass": g.dog.global_position.y > 0.55, "end": Item._v(g.dog.global_position), "trace": trace}


# ------------------------------------------------------------ the dog's feelings (DOG lane)
func chn() -> Dictionary:
	return g.dog.channels

func mood() -> DogMood:
	return g.dog.mood

## Hold the stick and count frames until the dog moves: control never waits
## longer than DogMood.CONTROL_MAX (0.5 s = 30 frames).
func control_frames(dir: Vector3) -> int:
	stick(dir)
	for i in 60:
		await frames(1)
		if g.dog.ground_speed > 0.3:
			_release_all()
			return i + 1
	_release_all()
	return 99

func case_mood_call() -> Dictionary:
	# each mood, held, shows in the tail, the ears and the eyes from one call
	await place(Vector3(-2.3, 0.02, -0.3), PI)
	var out := {}
	var rules := {
		"pleased": func(c): return c["tail_wag"] > 0.6 and c["eye_happy"] > 0.5 and c["tail_spin"] < 0.1,
		"excited": func(c): return c["tail_spin"] > 0.8 and c["ear_l"] > 0.3,
		"proud": func(c): return c["tail_height"] > 0.85 and c["tail_wag"] < 0.3 and c["tail_rate"] > 5.0,
		"curious": func(c): return c["ear_alert"] > 0.8 and c["tail_wag"] < 0.1 and absf(c["tail_height"]) < 0.15 and absf(c["head_tilt"]) > 0.15,
		"guilty": func(c): return c["tail_height"] < -0.85 and c["ear_l"] < -0.8 and c["ear_r"] < -0.8 and c["brow"] < -0.8,
		"sleepy": func(c): return c["blink"] >= 0.5 and c["tail_height"] < -0.2,
	}
	var ok := true
	for m in rules:
		g.dog.set_mood(m)
		await frames(40)
		var c := chn()
		var pass_m: bool = rules[m].call(c)
		out[m] = [pass_m, snappedf(c["tail_height"], 0.01), snappedf(c["tail_wag"], 0.01), snappedf(c["tail_spin"], 0.01), snappedf(c["ear_l"], 0.01), snappedf(c["ear_alert"], 0.01)]
		ok = ok and pass_m
	# a timed mood shows over the held one, then gives way to it
	g.dog.set_mood("pleased")
	await frames(30)
	g.dog.set_mood("excited", 1.0, 0.5)
	await frames(15)
	var during: float = chn()["tail_spin"]
	await frames(60)
	var after: float = chn()["tail_spin"]
	var back: String = mood().mood_name()
	# an unknown name is ignored, never an error
	g.dog.set_mood("grumpy")
	await frames(2)
	ok = ok and during > 0.6 and after < 0.1 and back == "pleased" and mood().mood_name() == "pleased"
	out["timed"] = [snappedf(during, 0.01), snappedf(after, 0.01), back]
	# the body of shapes takes any dictionary: missing and unknown keys
	g.dog.body.set_channels({"no_such_channel": 3, "look": "not a point"})
	await frames(2)
	return {"pass": ok, "moods": out}

func case_mood_reactions() -> Dictionary:
	var out := {}
	# a food brought home: excited (the helicopter) and zoomies
	var bed: Vector3 = g.room.BED_CENTER
	await place(bed + Vector3(0.05, 0.02, 0.35), 0.0)
	await give("loaf")
	await press("grab")
	await frames(12)
	out["home"] = [mood().mood_name(), snappedf(chn()["tail_spin"], 0.01), mood().zoom_t > 0.0, snappedf(g.dog.ground_speed, 0.01)]
	var ok_home: bool = g.items["loaf"].state == "delivered" and mood().mood_name() == "excited" and chn()["tail_spin"] > 0.5 and g.dog.ground_speed > 0.5
	# the thumb takes over at once
	var cf := await control_frames(Vector3(1, 0, 0.5))
	out["zoom_control_frames"] = cf
	ok_home = ok_home and cf <= 30 and mood().zoom_t == 0.0
	# the watcher's "Hey": guilty, eyes wide, ears flat, tail tucked
	await frames(30)
	g.dog.caught()
	await frames(3)
	var wide: float = chn()["eye_wide"]
	await frames(25)
	var c := chn()
	out["caught"] = [mood().mood_name(), snappedf(wide, 0.01), snappedf(c["tail_height"], 0.01), snappedf(c["ear_l"], 0.01)]
	var ok_caught: bool = mood().mood_name() == "guilty" and wide > 0.6 and c["tail_height"] < -0.6 and c["ear_l"] < -0.6
	await frames(150)
	# a bark the watcher answers: pleased (a loose wag)
	await place(Vector3(3.0, 0.02, 1.6), -PI * 0.5)
	await press("bark")
	await frames(30)
	out["bark"] = [g.last_bark.get("heard", false), mood().mood_name(), snappedf(chn()["tail_wag"], 0.01)]
	var ok_bark: bool = g.last_bark.get("heard", false) and mood().mood_name() == "pleased" and chn()["tail_wag"] > 0.6
	await frames(150)
	# a person talks ("Hm"): the head tilts, the alert ear pops up, the ears lift
	g.watcher.said.emit("Hm")
	await frames(25)
	c = chn()
	out["hm"] = [mood().mood_name(), snappedf(c["head_tilt"], 0.01), snappedf(c["ear_alert"], 0.01), snappedf(c["ear_l"], 0.01)]
	var ok_hm: bool = absf(c["head_tilt"]) > 0.2 and c["ear_alert"] > 0.7 and c["ear_l"] > 0.3
	# "Hey" is not talk to tilt at (it comes with the guilty look)
	await frames(120)
	var tilts: int = mood().counts["tilt"]
	g.watcher.said.emit("Hey")
	await frames(5)
	ok_hm = ok_hm and mood().counts["tilt"] == tilts
	# too far away to hear: nothing
	await place(Vector3(-4.0, 0.02, 2.0), 0.0)
	await frames(100)
	g.watcher.said.emit("Hm")
	await frames(5)
	ok_hm = ok_hm and mood().counts["tilt"] == tilts
	return {"pass": ok_home and ok_caught and ok_bark and ok_hm, "out": out}

func case_idle_chain() -> Dictionary:
	# left alone: scratch an ear (6 s), chase the tail and fall over (10 s),
	# lie down (16 s), asleep (22 s); the first touch has the dog moving at once
	await place(Vector3(-2.3, 0.02, -0.3), PI * 0.5)
	var seen := {"scratch": 0.0, "lie": 0.0, "roll": 0.0, "flip": 0.0, "shake": 0.0, "blink_shut": 0}
	var yaw0: float = g.dog.heading
	var spun := 0.0
	var last_yaw := yaw0
	var start: Vector3 = g.dog.global_position
	for i in 23 * 60:
		await frames(1)
		var c := chn()
		seen["scratch"] = maxf(seen["scratch"], c["scratch"])
		seen["roll"] = maxf(seen["roll"], c["roll"])
		seen["flip"] = maxf(seen["flip"], c["ear_flip"])
		seen["shake"] = maxf(seen["shake"], c["shake"])
		seen["lie"] = maxf(seen["lie"], c["lie"])
		spun += absf(wrapf(g.dog.heading - last_yaw, -PI, PI))
		last_yaw = g.dog.heading
	var asleep: float = chn()["blink"]
	var counts: Dictionary = mood().counts.duplicate()
	var drift: float = g.dog.global_position.distance_to(start)
	var cf := await control_frames(Vector3(1, 0, 0))
	await frames(30)
	var lie_after: float = chn()["lie"]
	var ok: bool = counts["scratch"] == 1 and counts["chase"] == 1 and seen["scratch"] > 0.8 and spun > TAU and seen["roll"] > 0.8 \
		and seen["lie"] > 0.95 and asleep >= 1.0 and cf <= 30 and lie_after < 0.2 and drift < 0.3
	return {"pass": ok, "counts": counts, "seen": seen, "spun_turns": snappedf(spun / TAU, 0.01), "asleep_blink": asleep, "control_frames": cf, "lie_after": snappedf(lie_after, 0.01), "drift_m": snappedf(drift, 0.01)}

func case_ears_spring() -> Dictionary:
	if not g.dog.body.has_method("ear_state"):
		return {"pass": true, "skipped": "body has no ear_state"}
	await place(Vector3(-3.6, 0.02, -0.3), -PI * 0.5)
	await frames(60)
	var rest: Dictionary = g.dog.body.ear_state()
	# a sprint start: the ears stream back
	Input.action_press("sprint")
	stick(Vector3(1, 0, 0))
	var back := 0.0
	for i in 40:
		await frames(1)
		var e: Dictionary = g.dog.body.ear_state()
		back = minf(back, minf(e["l"][0], e["r"][0]) - rest["l"][0])
	# a hard turn at speed: the ears swing apart (outside ear out)
	stick(Vector3(0, 0, 1))
	var spread := 0.0
	for i in 25:
		await frames(1)
		var e: Dictionary = g.dog.body.ear_state()
		spread = maxf(spread, absf(e["l"][1] - e["r"][1]))
	_release_all()
	await frames(90)
	# the alert ear: half lifts when curious (out to the side, not a horn), flops back after
	g.dog.set_mood("curious", 1.0, 1.0)
	await frames(40)
	var up: Dictionary = g.dog.body.ear_state()
	await frames(120)
	var down: Dictionary = g.dog.body.ear_state()
	# guilty: both flat back
	g.dog.set_mood("guilty", 1.0, 1.0)
	await frames(40)
	var flat: Dictionary = g.dog.body.ear_state()
	var ok: bool = back < -0.25 and spread > 0.2 and up["r"][1] > 1.0 and up["r"][1] < 1.9 and up["l"][1] < 1.0 and down["r"][1] < 1.0 and flat["l"][0] < -0.6 and flat["r"][0] < -0.6
	return {"pass": ok, "kerb_hops": g.dog.get("kerb_hops"), "counts": mood().counts, "pos": Item._v(g.dog.global_position), "rest": rest, "stream_back": snappedf(back, 0.01), "turn_spread": snappedf(spread, 0.01), "alert_up": up, "alert_after": down, "guilty": flat}

func case_moves_cute() -> Dictionary:
	var out := {}
	# a sprint from a stand on the kitchen tiles: the paws scrabble first (slow for <= 0.35 s)
	await place(Vector3(1.2, 0.02, -1.6), -PI * 0.5)
	Input.action_press("sprint")
	stick(Vector3(1, 0, 0))
	await frames(12)
	var tile_v: float = g.dog.ground_speed
	var scr: bool = mood().scrabble_t > 0.0
	await frames(30)
	var tile_v2: float = g.dog.ground_speed
	_release_all()
	await frames(80)
	# the same on the rug: grip at once
	await place(Vector3(-3.4, 0.02, -0.3), -PI * 0.5)
	var n0: int = mood().counts["scrabble"]
	Input.action_press("sprint")
	stick(Vector3(1, 0, 0))
	await frames(12)
	var rug_v: float = g.dog.ground_speed
	var rug_scr: bool = mood().counts["scrabble"] > n0
	out["scrabble"] = [scr, snappedf(tile_v, 0.01), snappedf(rug_v, 0.01), rug_scr, snappedf(tile_v2, 0.01)]
	# step 10: the scrabble no longer costs her the start (she leaves at full grip,
	# only the run's kick past a trot is late): as quick off the mark as on the rug
	var ok_scr: bool = scr and tile_v >= rug_v * 0.9 and not rug_scr and tile_v2 > 3.0
	# a tight turn at a sprint: the back end swings wide, for less than half a second
	await frames(30)
	stick(Vector3(-0.3, 0, 1))
	var skid_max := 0.0
	var skid_frames := 0
	var swing_max := 0.0
	var has_pose: bool = g.dog.body.has_method("bone_pose")
	for i in 40:
		await frames(1)
		var sk: float = chn()["skid"]
		skid_max = maxf(skid_max, absf(sk))
		if absf(sk) > 0.02:
			skid_frames += 1
		if has_pose:
			swing_max = maxf(swing_max, absf(g.dog.body.bone_pose("root").basis.get_euler().y))
	out["skid"] = [snappedf(skid_max, 0.01), skid_frames, mood().counts["skid"], snappedf(swing_max, 0.01)]
	# bold: the back end swings at least 0.45 rad (26 degrees) in the body
	# step 10: a skid slides longer on smooth ground (here the kitchen's tile, 1.7 x)
	var ok_skid: bool = skid_max > 0.5 and skid_frames <= int(ceil(30.0 * g.dog.skid_slip())) and (swing_max > 0.45 or not has_pose)
	# let go at a sprint: it slides and sits down too late; the thumb still rules
	await frames(20)
	_release_all()
	var b0: int = mood().counts["brake_sit"]
	for i in 60:
		await frames(1)
		if mood().brake_t > 0.0:
			break
	var braking: bool = mood().counts["brake_sit"] > b0
	var cf := await control_frames(Vector3(0, 0, -1))
	out["brake"] = [braking, cf]
	var ok_brake: bool = braking and cf <= 30
	_release_all()
	# the zoomies: the tight fast loop leans the body into it (a bold lean) and
	# swings the back end out
	await place(Vector3(-2.6, 0.02, -0.2), -PI * 0.5)
	await frames(30)
	mood().on_delivered()
	var lean_max := 0.0
	var zswing := 0.0
	for i in 120:
		await frames(1)
		if has_pose:
			var e: Vector3 = g.dog.body.bone_pose("root").basis.get_euler()
			lean_max = maxf(lean_max, absf(e.z))
			zswing = maxf(zswing, absf(e.y))
	out["zoomies"] = [snappedf(lean_max, 0.01), snappedf(zswing, 0.01), snappedf(g.dog.body.get("turn_rate") if has_pose else 0.0, 0.01)]
	var ok_zoom: bool = (lean_max > 0.3 and zswing > 0.2) or not has_pose
	return {"pass": ok_scr and ok_skid and ok_brake and ok_zoom, "out": out}

func case_eyes_mouth() -> Dictionary:
	var out := {}
	# blinking: every few seconds
	await place(Vector3(-2.3, 0.02, -0.3), PI * 0.5)
	var b0: int = mood().counts["blink"]
	await frames(5 * 60)
	var blinks: int = mood().counts["blink"] - b0
	# eyes on food in reach
	await place(g.items["platter"].grab_point() + Vector3(0, -0.42, 0.62), 0.0)
	await frames(10)
	var lk = chn().get("look", null)
	var on_food: bool = g.dog.target != null and lk is Vector3 and (lk as Vector3).distance_to(g.dog.target.grab_point()) < 0.01
	# panting after a run (not with food in the mouth)
	await place(Vector3(-3.6, 0.02, -0.3), -PI * 0.5)
	stick(Vector3(1, 0, 0))
	await frames(60)
	stick(Vector3(0, 0, 1))
	await frames(55)
	_release_all()
	await frames(60)
	var pant: float = chn()["pant"]
	await give("loaf")
	await frames(5)
	var pant_loaf: float = chn()["pant"]
	out = {"blinks_5s": blinks, "look_on_food": on_food, "pant": pant, "pant_with_loaf": pant_loaf, "jaw": snappedf(g.dog.body.jaw_open, 0.01)}
	return {"pass": blinks >= 1 and blinks <= 3 and on_food and pant >= 1.0 and pant_loaf == 0.0, "out": out}

func case_front_portrait() -> Dictionary:
	# eight still seconds (5 Dec: was five) in a place older than 20 s with no goal
	# waiting: the camera drifts round to the face and the dog looks into the lens;
	# the first touch: the dog moves at once, the camera swings back
	await place(Vector3(-2.3, 0.02, -0.3), -PI * 0.5)
	g.cam.opening = false
	g.cam.idle_t = 10.0
	g.cam.place_t = 30.0
	g.cam.goal_waiting = false
	await frames(int(7.5 * 60))
	var early: float = g.cam.front_w
	await frames(int(4.5 * 60))
	var f: Vector3 = g.dog.forward()
	var to_cam: Vector3 = g.cam.global_position - g.dog.global_position
	to_cam.y = 0
	var in_front: float = to_cam.normalized().dot(f)
	var lk = g.dog.channels.get("look", null)
	var at_lens: bool = lk is Vector3 and (lk as Vector3).distance_to(g.cam.global_position) < 0.3
	var w: float = g.cam.front_w
	var cf := await control_frames(-f)
	# the thumb stays up on the stick (a screen direction, as a player holds it):
	# the lens went back behind her at once and she runs on away from it
	Input.action_press("move_forward")
	await frames(150)
	_release_all()
	var to_cam2: Vector3 = g.cam.global_position - g.dog.global_position
	to_cam2.y = 0
	var behind: float = to_cam2.normalized().dot(g.dog.forward())
	var ok: bool = early < 0.05 and w > 0.9 and in_front > 0.8 and at_lens and cf <= 30 and g.cam.front_w < 0.05 and behind < -0.8
	return {"pass": ok, "before_8s": snappedf(early, 0.01), "front_w": snappedf(w, 0.01), "cam_in_front": snappedf(in_front, 0.01), "eyes_on_lens": at_lens, "control_frames": cf, "cam_behind_after": snappedf(behind, 0.01)}

## The dog fills its share of the screen (844 x 390, a phone on its side): its
## drawn height (the posed body projected through the live camera) is at least
## 30 % of the screen standing still with the camera at rest, at least 22 % at a
## full sprint. Measured on open ground far below the room (a street has no
## walls to pull the boom in), then a lap of the kitchen checks the camera never
## sits inside the furniture.
func case_dog_share() -> Dictionary:
	var VP := {"w": 844, "h": 390}
	var ground := StaticBody3D.new()
	ground.collision_layer = Mk.L_WORLD
	var cs := CollisionShape3D.new()
	var bx := BoxShape3D.new()
	bx.size = Vector3(400, 1, 400)
	cs.shape = bx
	ground.add_child(cs)
	ground.position = Vector3(0, -50.5, 0)
	g.add_child(ground)
	g.cam.opening = false
	await place(Vector3(0, -49.98, 0), 0.0)
	g.cam.idle_t = 10.0
	await frames(240)
	var stand: Dictionary = g.dog.screen_box(VP)
	# a walk and a trot, straight (brief 79: a quarter of the height at every pace)
	var paces := {}
	for pace in [["walk", 0.45], ["trot", 1.0]]:
		var plo := 9.0
		for i in 200:
			stick(g.dog.forward(), pace[1])
			await frames(1)
			if i >= 100:
				plo = minf(plo, g.dog.screen_box(VP)["h"])
		paces[pace[0]] = [snappedf(plo, 0.001), g.dog.ground_speed]
	_release_all()
	await frames(60)
	# a full sprint, straight, long enough for the camera to settle into it
	Input.action_press("sprint")
	var lo := 9.0
	var mode := ""
	var spd := 0.0
	var steps := 0.0
	var last_h := -1.0
	var spd_fov := 0.0
	for i in 300:
		stick(g.dog.forward(), 1.0)
		await frames(1)
		var b: Dictionary = g.dog.screen_box(VP)
		# the lens eases: per frame the boom moves 3 cm at most and the lens 0.5 degree
		if last_h >= 0.0:
			steps = maxf(steps, maxf(absf(g.cam.cur_boom - last_h) / 0.03, absf(g.cam.fov - spd_fov) / 0.5))
		last_h = g.cam.cur_boom
		spd_fov = g.cam.fov
		if i >= 150:
			lo = minf(lo, b["h"])
			mode = b["cam"]
			spd = b["speed"]
	_release_all()
	ground.queue_free()
	await frames(2)
	# a lap of the kitchen round the table: the lens never inside furniture
	var tc: Vector3 = g.room.TABLE_CENTER
	await place(Vector3(tc.x - 1.4, 0.02, tc.z + 1.0), -PI * 0.5)
	g.cam.idle_t = 10.0
	var inside := 0
	var lap_f := 0
	var probe := SphereShape3D.new()
	probe.radius = 0.05
	var pts := [Vector3(tc.x + 1.3, 0, tc.z + 1.0), Vector3(tc.x + 1.3, 0, tc.z - 0.9), Vector3(tc.x - 1.4, 0, tc.z - 0.9), Vector3(tc.x - 1.4, 0, tc.z + 1.0)]
	for p in pts:
		for i in 240:
			var d: Vector3 = p - g.dog.global_position
			d.y = 0
			if d.length() < 0.25:
				break
			stick(d, 0.8)
			await frames(1)
			lap_f += 1
			var qp := PhysicsShapeQueryParameters3D.new()
			qp.shape = probe
			qp.transform = Transform3D(Basis(), g.cam.global_position)
			qp.collision_mask = Mk.L_WORLD
			if not g.get_world_3d().direct_space_state.intersect_shape(qp, 1).is_empty():
				inside += 1
	_release_all()
	var ok: bool = stand["h"] >= 0.30 and lo >= 0.28 and mode == "sprint" and spd > 6.0 and inside == 0 and lap_f > 100
	# every pace at least a quarter of the height, and the change into the sprint
	# eases (steps: the largest per-frame move of the boom over 3 cm or of the lens
	# over half a degree; 1 or under is no snap)
	ok = ok and paces["walk"][0] >= 0.25 and paces["trot"][0] >= 0.25 and steps <= 1.0
	# the body of shapes: one mesh, one surface, 9,000 triangles at most (another
	# body worn over the contract, the painted dog, is not checked here)
	var mine: bool = "tris" in g.dog.body and "mesh_inst" in g.dog.body
	var bt: int = int(g.dog.body.get("tris")) if mine else 0
	var mi = g.dog.body.get("mesh_inst") if mine else null
	var surf: int = (mi as MeshInstance3D).mesh.get_surface_count() if mi is MeshInstance3D else -1
	if mine and mi is MeshInstance3D:
		ok = ok and bt <= 9000 and surf == 1
	return {"pass": ok, "dog_tris": bt, "dog_surfaces": surf, "body_checked": mine and mi is MeshInstance3D, "stand_h": stand["h"], "stand_box": stand["box"], "sprint_h_min": snappedf(lo, 0.001), "paces_h_min": paces, "sprint_ease_step": snappedf(steps, 0.001), "sprint_mode": mode, "sprint_speed": spd, "kitchen_lap_frames": lap_f, "lens_inside_furniture": inside}

## The light controls on three phones on their side (844 x 390, 667 x 375,
## 568 x 320): every button whole on screen (Sit too), every touch area at least
## 48 px across, no two touch areas overlapping, and none of them (nor the stick)
## over the dog standing still or running, as drawn through the live camera.
func case_controls_clear() -> Dictionary:
	var ground := StaticBody3D.new()
	ground.collision_layer = Mk.L_WORLD
	var cs := CollisionShape3D.new()
	var bx := BoxShape3D.new()
	bx.size = Vector3(400, 1, 400)
	cs.shape = bx
	ground.add_child(cs)
	ground.position = Vector3(0, -50.5, 0)
	g.add_child(ground)
	g.cam.opening = false
	await place(Vector3(0, -49.98, 0), 0.0)
	g.cam.idle_t = 10.0
	await frames(240)
	var sizes := [Vector2(844, 390), Vector2(667, 375), Vector2(568, 320)]
	var boxes := []
	for sz in sizes:
		boxes.append(g.dog.screen_box({"w": sz.x, "h": sz.y}))
	# and at a run
	Input.action_press("sprint")
	for i in 150:
		stick(g.dog.forward(), 1.0)
		await frames(1)
	var run_boxes := []
	for sz in sizes:
		run_boxes.append(g.dog.screen_box({"w": sz.x, "h": sz.y}))
	_release_all()
	ground.queue_free()
	var out := {}
	var ok := true
	for k in sizes.size():
		var sz: Vector2 = sizes[k]
		var L: Dictionary = g.ui.layout_for(sz.x, sz.y)
		var bad := []
		var hits := {}
		for id in L["buttons"]:
			var c: Vector2 = L["buttons"][id][0]
			var r: float = L["buttons"][id][1]
			var hr := maxf(r + 8.0, 26.0)
			hits[id] = [c, hr]
			if c.x - r < 0 or c.y - r < 0 or c.x + r > sz.x or c.y + r > sz.y:
				bad.append(id + " off screen")
			if hr * 2.0 < 48.0:
				bad.append(id + " small")
		var ids: Array = hits.keys()
		for a in ids.size():
			for b in range(a + 1, ids.size()):
				if g.ui.SHARED.has([ids[a], ids[b]]) or g.ui.SHARED.has([ids[b], ids[a]]):
					continue      # one place, never shown together (Turn and the hello paw)
				var ha: Array = hits[ids[a]]
				var hb: Array = hits[ids[b]]
				if (ha[0] as Vector2).distance_to(hb[0]) < float(ha[1]) + float(hb[1]):
					bad.append(ids[a] + "/" + ids[b] + " overlap")
		hits["stick"] = [L["stick"], float(L["stick_r"])]
		for bb in [boxes[k], run_boxes[k]]:
			var bxr := Rect2(bb["box"][0], bb["box"][1], bb["box"][2], bb["box"][3])
			for id in hits:
				var c2: Vector2 = hits[id][0]
				var near := Vector2(clampf(c2.x, bxr.position.x, bxr.end.x), clampf(c2.y, bxr.position.y, bxr.end.y))
				if near.distance_to(c2) < float(hits[id][1]):
					bad.append(id + " over the dog")
		out["%dx%d" % [sz.x, sz.y]] = {"bad": bad, "dog": boxes[k]["box"], "dog_run": run_boxes[k]["box"], "jump": [L["buttons"]["jump"][0].x, L["buttons"]["jump"][0].y]}
		ok = ok and bad.is_empty()
	out["pass"] = ok
	return out

## A kerb (0.14 m) in the way at a trot: the dog hops up it by itself. A low
## wall (0.45 m): it does not (that needs the jump button).
func case_kerb_hop() -> Dictionary:
	var out := {}
	var ok := true
	for hgt in [0.14, 0.45, 0.7]:
		var root := Node3D.new()
		g.add_child(root)
		for spec in [[Vector3(400, 1, 400), Vector3(0, -50.5, 0)], [Vector3(6, hgt, 6), Vector3(0, -50.0 + hgt * 0.5, -4.0)]]:
			var sb := StaticBody3D.new()
			sb.collision_layer = Mk.L_WORLD
			var cs := CollisionShape3D.new()
			var bx := BoxShape3D.new()
			bx.size = spec[0]
			cs.shape = bx
			sb.add_child(cs)
			sb.position = spec[1]
			root.add_child(sb)
		await place(Vector3(0, -49.98, 0), 0.0)
		var h0: int = g.dog.kerb_hops
		var top := -1000.0
		for i in 150:
			stick(Vector3(0, 0, -1), 0.9)
			await frames(1)
			if g.dog.global_position.z < -1.2 and g.dog.is_on_floor():
				top = maxf(top, g.dog.global_position.y)
		_release_all()
		var up: bool = top > -50.0 + hgt - 0.03 and top < -40.0
		out["%.2f" % hgt] = {"on_top": up, "y": snappedf(top + 50.0, 0.01), "hops": g.dog.kerb_hops - h0, "end": Item._v(g.dog.global_position + Vector3(0, 50, 0))}
		ok = ok and (up if hgt < 0.6 else not up)
		root.queue_free()
		await frames(2)
	out["pass"] = ok
	return out

## The street lane's asks: digging (dog.dig, the channel "dig") puts the nose
## down and scrapes the front paws in turn; dog.shake_off() shakes the whole
## body, a wave from the head to the tail, then stops by itself.
func case_dig_shake() -> Dictionary:
	await place(Vector3(-2.4, 0.02, -0.4), -PI * 0.5)
	await frames(20)
	var has_pose: bool = g.dog.body.has_method("bone_pose")
	g.dog.dig = 1.0
	var head_min := 9.0
	var hip_lo := 9.0
	var hip_hi := -9.0
	for i in 60:
		await frames(1)
		if has_pose:
			head_min = minf(head_min, g.dog.body.bone_pose("head").basis.get_euler().x)
			var e: float = g.dog.body.hips[0].rotation.x
			hip_lo = minf(hip_lo, e)
			hip_hi = maxf(hip_hi, e)
	var sent: bool = float(g.dog.channels.get("dig", 0.0)) > 0.9
	g.dog.dig = 0.0
	await frames(30)
	g.dog.shake_off(0.8)
	var roll_max := 0.0
	var shook := 0
	for i in 70:
		await frames(1)
		if float(g.dog.channels.get("shake", 0.0)) > 0.5:
			shook += 1
		if has_pose:
			roll_max = maxf(roll_max, absf(g.dog.body.bone_pose("root").basis.get_euler().z))
	var after: float = float(g.dog.channels.get("shake", 0.0))
	var ok: bool = sent and shook >= 40 and shook <= 55 and after == 0.0
	if has_pose:
		ok = ok and head_min < -0.4 and hip_hi - hip_lo > 0.8 and roll_max > 0.2
	return {"pass": ok, "dig_sent": sent, "head_pitch": snappedf(head_min, 0.01), "paw_swing": snappedf(hip_hi - hip_lo, 0.01), "shake_frames": shook, "roll_max": snappedf(roll_max, 0.01), "shake_after": after}

## The street lane's ask: the bridge and the debug command take plain text.
## JSON text reads as what it says; other text stays text; nothing errors.
func case_debug_text() -> Dictionary:
	var BR := preload("res://scripts/bridge.gd")
	var a = BR.parse_text('{"mood": ["curious"]}')
	var b = BR.parse_text("hello")
	var c = BR.parse_text("")
	g._debug('{"mood": ["guilty", 1.0, 0.0]}')
	await frames(2)
	var m: String = g.dog.mood.mood_name()
	g._debug("not json")
	await frames(1)
	var ok: bool = a is Dictionary and b == "hello" and c == null and m == "guilty"
	return {"pass": ok, "json": a is Dictionary, "text": b, "empty": c == null, "mood_from_text": m}

## A wide floor far below the room (open ground, no walls) for the dog's verbs.
func _far_floor(extra := []) -> Node3D:
	var root := Node3D.new()
	g.add_child(root)
	for spec in [[Vector3(400, 1, 400), Vector3(0, -50.5, 0)]] + extra:
		var sb := StaticBody3D.new()
		sb.collision_layer = Mk.L_WORLD
		var cs := CollisionShape3D.new()
		var bx := BoxShape3D.new()
		bx.size = spec[0]
		cs.shape = bx
		sb.add_child(cs)
		sb.position = spec[1]
		root.add_child(sb)
	return root

func _nose_y() -> float:
	if not g.dog.body.has_method("bone_pose"):
		return 0.0
	return (g.dog.body.bone_pose("head") * Vector3(0, -0.022, -0.214)).y

## The quiet walk (4 Dec evening): the stick part way is a soft-footed walk (gait
## walk, the channel sneak, the nose lower than at a trot) and dog.quiet holds the
## whole way; the stick pushed fully is the trot, never quiet; standing still is
## quiet again; a bark standing still is the soft bark (bark_soft) and keeps the
## quiet; a bark at a trot is the full one and is not quiet.
func case_quiet_walk() -> Dictionary:
	var fl := _far_floor()
	await place(Vector3(0, -49.98, 0), 0.0)
	await frames(30)
	var still_quiet: bool = g.dog.quiet
	var q := 0
	var sneak_max := 0.0
	var spd := 0.0
	var nose_s := 0.0
	for i in 120:
		stick(Vector3(0, 0, -1), 0.4)
		await frames(1)
		if i >= 40:
			q += 1 if g.dog.quiet else 0
			sneak_max = maxf(sneak_max, float(chn().get("sneak", 0.0)))
			spd = maxf(spd, g.dog.ground_speed)
			nose_s += _nose_y() / 80.0
	var gait_s: String = g.dog.gait()
	var loud := 0
	var nose_t := 0.0
	for i in 100:
		stick(Vector3(0, 0, -1), 1.0)
		await frames(1)
		if i >= 50:
			loud += 0 if g.dog.quiet else 1
			nose_t += _nose_y() / 50.0
	var gait_t: String = g.dog.gait()
	var sneak_t := float(chn().get("sneak", 0.0))
	_release_all()
	await frames(60)
	var stop_quiet: bool = g.dog.quiet
	await press("bark")
	await frames(3)
	var bark_quiet: bool = g.dog.quiet
	await frames(70)
	var after_quiet: bool = g.dog.quiet
	var soft_still: bool = g.dog.bark_soft
	# a bark at a trot is the full one
	await frames(70)
	for i in 30:
		stick(Vector3(0, 0, -1), 1.0)
		await frames(1)
	await press("bark")
	var soft_moving: bool = g.dog.bark_soft
	var loud_bark_quiet: bool = g.dog.quiet
	_release_all()
	fl.queue_free()
	await frames(2)
	var ok: bool = still_quiet and q == 80 and sneak_max > 0.3 and sneak_max < 0.5 and gait_s == "walk" and spd <= 1.75 and loud == 50 and gait_t == "trot" and sneak_t < 0.1 and stop_quiet and bark_quiet and after_quiet and soft_still and not soft_moving and not loud_bark_quiet
	if g.dog.body.has_method("bone_pose"):
		ok = ok and nose_s < nose_t - 0.04
	return {"pass": ok, "still_quiet": still_quiet, "quiet_frames_of_80": q, "sneak": snappedf(sneak_max, 0.01), "walk_gait": gait_s, "walk_speed": snappedf(spd, 0.01),
		"nose_sneak": snappedf(nose_s + 50.0, 0.01), "nose_trot": snappedf(nose_t + 50.0, 0.01), "trot_loud_frames_of_50": loud, "trot_gait": gait_t, "stop_quiet": stop_quiet, "bark_quiet": bark_quiet, "after_quiet": after_quiet, "bark_soft_still": soft_still, "bark_soft_moving": soft_moving}

## Up by a step (4 Dec evening): the stick held forward, no button. From the
## ground she hops onto a 0.45 m crate, from the crate onto a sill 0.45 m higher,
## walks on through the open window, drops inside and lands. A 0.7 m block is no
## step. A 0.45 m shelf too shallow to stand on (a wall behind it) is refused, and
## so is a top with no head room (under a shelf): never a hop onto something she
## cannot stand on or leave.
func case_step_hop() -> Dictionary:
	var Y := -50.0
	var fl := _far_floor([
		[Vector3(1.2, 0.45, 1.0), Vector3(0, Y + 0.225, -1.5)],          # the crate
		[Vector3(2.4, 0.9, 0.25), Vector3(0, Y + 0.45, -2.125)],         # the wall under the sill
		[Vector3(0.8, 0.7, 0.25), Vector3(-0.8, Y + 1.25, -2.125)],      # the window's sides
		[Vector3(0.8, 0.7, 0.25), Vector3(0.8, Y + 1.25, -2.125)],
		[Vector3(2.4, 0.3, 0.25), Vector3(0, Y + 1.75, -2.125)],         # over the window
		[Vector3(1.2, 0.7, 1.0), Vector3(6, Y + 0.35, -1.5)],            # a 0.7 m block
		[Vector3(1.2, 0.45, 0.22), Vector3(12, Y + 0.225, -1.11)],       # a shallow shelf...
		[Vector3(2.0, 2.0, 0.3), Vector3(12, Y + 1.0, -1.37)],           # ...against a wall
		[Vector3(1.2, 0.45, 1.0), Vector3(18, Y + 0.225, -1.5)],         # a crate...
		[Vector3(1.4, 0.1, 1.4), Vector3(18, Y + 0.45 + 0.3 + 0.05, -1.5)],   # ...under a shelf 0.3 above it
	])
	var lands := [0]
	var cb := func(nm): if nm == "land": lands[0] += 1
	g.dog.sound.connect(cb)
	await place(Vector3(0, Y + 0.02, 0), 0.0)
	var h0: int = g.dog.step_hops
	var on_crate := false
	var on_sill := false
	var trace := []
	for i in 360:
		stick(Vector3(0, 0, -1), 0.9)
		await frames(1)
		var p: Vector3 = g.dog.global_position
		if g.dog.is_on_floor() and absf(p.y - (Y + 0.45)) < 0.05:
			on_crate = true
		if g.dog.is_on_floor() and absf(p.y - (Y + 0.9)) < 0.05:
			on_sill = true
		if i % 30 == 0:
			trace.append([snappedf(p.z, 0.01), snappedf(p.y - Y, 0.01), g.dog.step_hops - h0])
		if p.z < -2.9 and g.dog.is_on_floor():
			break
	_release_all()
	await frames(10)
	var endp: Vector3 = g.dog.global_position
	var inside: bool = endp.z < -2.4 and absf(endp.y - Y) < 0.05 and g.dog.is_on_floor()
	var hops: int = g.dog.step_hops - h0
	var landed: int = lands[0]
	# the tall block, the shallow shelf, the top with no head room: no hop
	var refused := {}
	for spec in [["tall", 6.0], ["shallow", 12.0], ["no_head_room", 18.0]]:
		await place(Vector3(spec[1], Y + 0.02, 0), 0.0)
		var hb: int = g.dog.step_hops
		var top := -100.0
		for i in 150:
			stick(Vector3(0, 0, -1), 0.9)
			await frames(1)
			if g.dog.is_on_floor():
				top = maxf(top, g.dog.global_position.y - Y)
		_release_all()
		refused[spec[0]] = [g.dog.step_hops - hb, snappedf(top, 0.01)]
	g.dog.sound.disconnect(cb)
	fl.queue_free()
	await frames(2)
	var ok: bool = on_crate and on_sill and inside and hops == 2 and landed >= 1
	for k in refused:
		ok = ok and refused[k][0] == 0 and refused[k][1] < 0.1
	return {"pass": ok, "on_crate": on_crate, "on_sill": on_sill, "inside": inside, "hops": hops, "landings": landed, "end": Item._v(endp - Vector3(0, Y, 0)), "refused": refused, "trace": trace}

## Paws up (4 Dec evening): at a 0.75 m table with a bun on a plate 0.14 m in
## from the edge, Grab: she steps to the edge, rears (paws_up over 0.9, her mouth
## up over the top), takes the bun and comes down with it, all in under 1.6 s.
## The same at a 0.9 m counter. A bun 0.6 m in from the edge is out of reach:
## Grab does nothing. Food on the table is never taken by a stretch from the floor.
func case_paws_up() -> Dictionary:
	var Y := -50.0
	var fl := _far_floor([
		[Vector3(1.2, 0.75, 0.8), Vector3(0, Y + 0.375, -1.4)],      # a table top's height, solid
		[Vector3(1.2, 0.9, 0.8), Vector3(6, Y + 0.45, -1.4)],       # a counter
		[Vector3(1.2, 0.75, 1.4), Vector3(12, Y + 0.375, -1.7)],     # a deep table
	])
	var out := {}
	var ok := true
	for spec in [["table", 0.0, 0.75, 0.14, true], ["counter", 6.0, 0.9, 0.1, true], ["too_far", 12.0, 0.75, 0.6, false]]:
		var bun := Item.new()
		bun.name = "test_bun"
		var hp := Vector3(spec[1], Y + float(spec[2]) + 0.03, -1.0 - float(spec[3]))
		bun.setup("bun", Transform3D(Basis(), hp), Transform3D(Basis(), hp))
		fl.add_child(bun)
		await frames(1)
		g.dog.items.append(bun)
		await place(Vector3(spec[1], Y + 0.02, -0.25), 0.0)
		await frames(20)
		var floor_target: String = g.dog.target.kind if g.dog.target else ""
		var c0: int = g.dog.paws_count
		await press("grab")
		var w_max := 0.0
		var mouth_max := -100.0
		var took_f := -1
		var down_f := -1
		for i in 150:
			await frames(1)
			w_max = maxf(w_max, g.dog.paws_w)
			mouth_max = maxf(mouth_max, g.dog.mouth_pos().y - Y)
			if took_f < 0 and g.dog.carrying == bun:
				took_f = i
			if down_f < 0 and g.dog.paws_count > c0 and g.dog.paws_t < 0.0:
				down_f = i
				break
		await frames(10)
		var carried: bool = g.dog.carrying == bun
		var r := {"floor_target": floor_target, "paws_max": snappedf(w_max, 0.01), "mouth_top": snappedf(mouth_max, 0.01), "took_frame": took_f, "down_frame": down_f,
			"carrying": carried, "on_floor": g.dog.is_on_floor(), "dog_y": snappedf(g.dog.global_position.y - Y, 0.01), "ch_paws": g.dog.channels.has("paws_up")}
		if spec[4]:
			ok = ok and floor_target == "" and w_max > 0.9 and mouth_max > float(spec[2]) and took_f > 0 and down_f > 0 and down_f < 96 and carried and g.dog.is_on_floor()
		else:
			ok = ok and w_max == 0.0 and not carried and g.dog.paws_count == c0
		out[spec[0]] = r
		if g.dog.carrying:
			g.dog.drop(true)
		g.dog.items.erase(bun)
		bun.queue_free()
		await frames(2)
	fl.queue_free()
	await frames(2)
	# paws_up(at) (the STORY lane's call): a table solid to the dog up to 1.32 m whose plate
	# is at 0.78; no Item there: the signal paws_reached fires at the plate; too far: false
	var fl2 := _far_floor([[Vector3(1.2, 1.32, 0.8), Vector3(24, -50.0 + 0.66, -1.4)]])
	await place(Vector3(24, -49.98, -0.3), 0.0)
	await frames(10)
	var reached := [Vector3.ZERO, 0]
	var rcb := func(p): reached[0] = p; reached[1] += 1
	g.dog.paws_reached.connect(rcb)
	var plate := Vector3(24, -50.0 + 0.78, -1.12)
	var far_ok: bool = g.dog.paws_up(Vector3(24, -50.0 + 0.78, -2.6))
	var at_ok: bool = g.dog.paws_up(plate)
	var at_max := 0.0
	for i in 100:
		await frames(1)
		at_max = maxf(at_max, g.dog.paws_w)
	g.dog.paws_reached.disconnect(rcb)
	var at_good: bool = at_ok and not far_ok and reached[1] == 1 and (reached[0] as Vector3).distance_to(plate) < 0.01 and at_max > 0.9 and g.dog.paws_t < 0.0
	out["paws_up_at"] = {"accepted": at_ok, "far_refused": not far_ok, "reached": reached[1], "paws_max": snappedf(at_max, 0.01)}
	ok = ok and at_good
	fl2.queue_free()
	await frames(2)
	# the room's own kitchen table (furniture is on the camera-skip layer): a bun at its end
	var tc: Vector3 = g.room.TABLE_CENTER
	var ts: Vector3 = g.room.TABLE_SIZE
	var kb := Item.new()
	var kp := Vector3(tc.x + ts.x * 0.5 - 0.13, ts.y + 0.03, tc.z)
	kb.setup("bun", Transform3D(Basis(), kp), Transform3D(Basis(), kp))
	g.add_child(kb)
	await frames(1)
	g.dog.items.append(kb)
	g.watcher.process_mode = Node.PROCESS_MODE_DISABLED
	await place(Vector3(tc.x + ts.x * 0.5 + 0.45, 0.02, tc.z), PI * 0.5)
	await frames(20)
	await press("grab")
	await frames(100)
	var kitchen_ok: bool = g.dog.carrying == kb and g.dog.paws_count > 0
	out["kitchen_table"] = {"carrying": g.dog.carrying.kind if g.dog.carrying else "", "paws_count": g.dog.paws_count}
	ok = ok and kitchen_ok
	if g.dog.carrying:
		g.dog.drop(true)
	g.dog.items.erase(kb)
	kb.queue_free()
	g.watcher.process_mode = Node.PROCESS_MODE_INHERIT
	await frames(2)
	out["pass"] = ok
	return out

## A friendly hello (4 Dec evening; the story decides when): standing still 0.8 m
## from a cat, dog.hello(point) is accepted, the channel hello comes up slowly,
## her nose goes toward it, the look is on it, the wag is soft and low, and it
## ends by itself. Too far (2 m), or moving: refused. dog.play_bow(): the front
## goes down (the body pitched nose-down), tail high; it ends by itself.
func case_hello_bow() -> Dictionary:
	var Y := -50.0
	var fl := _far_floor()
	await place(Vector3(0, Y + 0.02, 0), 0.0)
	await frames(30)
	var cat := Vector3(0.15, Y + 0.1, -0.8)
	var far_ok: bool = g.dog.hello(Vector3(0, Y, -2.0))
	var nose0: float = g.dog.body.head.global_position.distance_to(cat)
	var ok_call: bool = g.dog.hello(cat, 2.0)
	await frames(15)
	var early := float(chn().get("hello", 0.0))
	await frames(45)
	var w := float(chn().get("hello", 0.0))
	var look_ok: bool = chn().get("look", null) is Vector3
	var wag := float(chn().get("tail_wag", 1.0))
	var rate := float(chn().get("tail_rate", 9.0))
	var th := float(chn().get("tail_height", 1.0))
	var nose1: float = g.dog.body.head.global_position.distance_to(cat)
	var st_hello: float = g.dog.snapshot()["hello"]
	await frames(150)
	var after := float(chn().get("hello", 0.0))
	# moving: refused
	stick(Vector3(0, 0, -1), 0.8)
	await frames(20)
	var moving_ok: bool = g.dog.hello(g.dog.global_position + Vector3(0, 0, -0.6))
	_release_all()
	await frames(60)
	# the play bow
	var bow_ok: bool = g.dog.play_bow(1.2)
	await frames(30)
	var bw := float(chn().get("bow", 0.0))
	var pitch := 0.0
	if g.dog.body.has_method("bone_pose"):
		pitch = g.dog.body.bone_pose("root").basis.get_euler().x
	var bth := float(chn().get("tail_height", 0.0))
	await frames(90)
	var bow_after := float(chn().get("bow", 0.0))
	await frames(30)
	# greet (the STORY lane's call): a happy face and the hello pose, ahead of her nose
	var greet_ok: bool = g.dog.greet(1.5)
	await frames(60)
	var gw := float(chn().get("hello", 0.0))
	var ghappy: float = g.dog.happy_t
	fl.queue_free()
	await frames(2)
	var ok: bool = greet_ok and gw > 0.9 and ghappy > 0.0 and not far_ok and ok_call and early < 0.6 and w > 0.95 and look_ok and wag <= 0.6 and rate <= 3.0 and th < 0.3 and nose1 < nose0 - 0.04 and st_hello > 0.95 and after == 0.0 and not moving_ok and bow_ok and bw > 0.95 and bth > 0.7 and bow_after == 0.0
	if g.dog.body.has_method("bone_pose"):
		ok = ok and pitch < -0.3
	return {"pass": ok, "far_refused": not far_ok, "accepted": ok_call, "hello_at_quarter_s": snappedf(early, 0.01), "hello": snappedf(w, 0.01), "look": look_ok, "wag": snappedf(wag, 0.01), "rate": snappedf(rate, 0.01),
		"tail_h": snappedf(th, 0.01), "head_to_cat": [snappedf(nose0, 0.01), snappedf(nose1, 0.01)], "after": after, "moving_refused": not moving_ok, "bow": snappedf(bw, 0.01), "bow_pitch": snappedf(pitch, 0.01), "bow_tail": snappedf(bth, 0.01), "bow_after": bow_after, "greet": greet_ok, "greet_hello": snappedf(gw, 0.01)}

## Brief 79, the camera in a tight place (funnel.png picture 7: squeezing out under
## the lock-up's boards the lens slid in onto her back, which filled half the
## screen). A lock-up made of boxes: boards across with a 0.62 m gap at the foot,
## she half way out under them, and inside behind her a pile of junk 1.4 m back.
## The lens must stand at least her length (0.9 m) from her middle, outside every
## solid thing, above her (looking down over her), and she fills under 60 % of
## the height at 844 x 390. Then the same squeezing walk, frame by frame.
func case_camera_tight() -> Dictionary:
	var VP := {"w": 844, "h": 390}
	var fl := _far_floor([
		[Vector3(8, 3.0, 0.08), Vector3(0, -50.0 + 0.62 + 1.5, 0)],      # the boards, the gap under them
		[Vector3(8, 0.9, 1.2), Vector3(0, -50.0 + 0.45, 1.4 + 0.6)],     # the junk inside, 1.4 m behind her
		[Vector3(8, 0.2, 6), Vector3(0, -50.0 + 3.5, 3.0)],              # the lock-up's roof
		[Vector3(0.2, 3.5, 6), Vector3(-1.6, -50.0 + 1.75, 3.0)],        # its two side walls
		[Vector3(0.2, 3.5, 6), Vector3(1.6, -50.0 + 1.75, 3.0)]])
	g.cam.opening = false
	await place(Vector3(0, -49.98, 0.05), 0.0)      # heading 0: she faces -z, out under the boards
	g.cam.cam_yaw = 0.0
	g.cam.idle_t = 10.0
	g.cam.snap()
	await frames(150)
	var ss: PhysicsDirectSpaceState3D = g.get_world_3d().direct_space_state
	var probe := SphereShape3D.new()
	probe.radius = 0.05
	var inside_f := 0
	var near_f := 0
	var min_d := 99.0
	var big := 0.0
	var at_rest := {}
	var worst := []
	var big_f := 0
	var dmid: Vector3 = g.dog.global_position + Vector3(0, 0.3, 0)
	var cd: float = g.cam.global_position.distance_to(dmid)
	var rest_box: Dictionary = g.dog.screen_box(VP)
	at_rest = {"cam_dist": snappedf(cd, 0.01), "cam_above": snappedf(g.cam.global_position.y - g.dog.global_position.y, 0.01), "h": rest_box["h"], "tight": g.cam.tight_i, "cam": g.cam.snapshot(), "dog": Item._v(g.dog.global_position)}
	# and walking out under the boards and back in, frame by frame
	for leg in [[Vector3(0, 0, -1.2), 0.38], [Vector3(0, 0, 0.3), 0.38]]:    # a walk (step 10: the walk ends at reach 0.42)
		for i in 150:
			var d: Vector3 = (leg[0] + Vector3(0, -50, 0)) - g.dog.global_position
			d.y = 0
			if d.length() < 0.15:
				break
			stick(d, leg[1])
			await frames(1)
			var dm: Vector3 = g.dog.global_position + Vector3(0, 0.3, 0)
			var dist: float = g.cam.global_position.distance_to(dm)
			min_d = minf(min_d, dist)
			if dist < 0.72:
				near_f += 1
			var qp := PhysicsShapeQueryParameters3D.new()
			qp.shape = probe
			qp.transform = Transform3D(Basis(), g.cam.global_position)
			qp.collision_mask = Mk.L_WORLD
			if not ss.intersect_shape(qp, 1).is_empty():
				inside_f += 1
			var bh: float = g.dog.screen_box(VP)["h"]
			if bh > big or dist < 0.72:
				worst = [Item._v(g.dog.global_position), Item._v(g.cam.global_position), g.cam.tight_i, snappedf(g.cam.rise, 0.01), snappedf(g.cam.cur_boom, 0.01), snappedf(bh, 0.01)]
			big = maxf(big, bh)
			if bh > 0.62:
				big_f += 1
	_release_all()
	fl.queue_free()
	# brief 127: in a tight place the lens may come in LOW behind her shoulder (tight 7) instead of rising, if it
	# stands 1.2 m back or more; otherwise it rises over her as before
	var rest_ok: bool = at_rest["cam_above"] >= 0.9 or (int(at_rest["tight"]) == 7 and float(at_rest["cam_dist"]) >= 1.2)
	var ok: bool = at_rest["cam_dist"] >= 0.9 and rest_ok and at_rest["h"] < 0.6 and inside_f == 0 and near_f == 0 and big_f <= 8      # step 10: was 4; the part-way walk no longer crouches belly low (Sneak does), she stands taller
	return {"pass": ok, "at_rest": at_rest, "walk_min_dist": snappedf(min_d, 0.01), "walk_frames_closer_than_0_72": near_f, "walk_frames_lens_in_solid": inside_f, "walk_h_max": snappedf(big, 0.001), "walk_frames_over_62pc": big_f, "worst": worst}

## Brief 79, standing on something (asked by the STORY lane): on a crate 0.7 m up
## with the lunch 0.45 m past her nose, the lens rises (at least 1.2 m over her
## paws, against 0.8 on the ground) and looks down over her, so the plate is not
## hidden by her own head (its line of sight passes 0.16 m or more from her
## head's middle) and she and the plate are both on screen at 844 x 390.
func case_camera_perch() -> Dictionary:
	var VP := Vector2(844, 390)
	# a crate 0.9 m across and 0.7 m high, a table just in front of it (top 0.74 m)
	var fl := _far_floor([[Vector3(0.9, 0.7, 0.9), Vector3(0, -50.0 + 0.35, 0.0)], [Vector3(1.2, 0.74, 1.2), Vector3(0, -50.0 + 0.37, -1.05)]])
	g.cam.opening = false
	await place(Vector3(0, -50.0 + 0.72, 0.0), 0.0)
	g.cam.cam_yaw = 0.0
	g.cam.idle_t = 2.0
	g.cam.snap()
	await frames(150)
	var c: Vector3 = g.cam.global_position
	var head: Vector3 = g.dog.body.head.global_position
	var plate: Vector3 = g.dog.global_position + g.dog.forward() * 0.95 + Vector3(0, 0.06, 0)
	var seg := plate - c
	var tt := clampf((head - c).dot(seg) / seg.length_squared(), 0.0, 1.0)
	var miss := (c + seg * tt).distance_to(head)
	var pp := Dog.project(g.cam, VP, plate)
	var box: Dictionary = g.dog.screen_box({"w": VP.x, "h": VP.y})
	var b: Array = box["box"]
	var on: bool = pp.x > 0 and pp.y > 0 and pp.x < VP.x and pp.y < VP.y and b[0] >= 0 and b[1] >= 0 and b[0] + b[2] <= VP.x and b[1] + b[3] <= VP.y
	var above: float = c.y - g.dog.global_position.y
	var snap := {"perch": g.cam.perch, "perch_h": snappedf(g.cam.perch_h, 0.01)}
	# and on the ground beside the crate, for contrast: the lens stays low
	await place(Vector3(40.0, -49.98, 0.0), 0.0)
	g.cam.idle_t = 2.0
	g.cam.snap()
	await frames(120)
	var ground_above: float = g.cam.global_position.y - g.dog.global_position.y
	var gsnap: Dictionary = g.cam.snapshot()
	fl.queue_free()
	var ok: bool = above >= 1.2 and miss >= 0.16 and on and ground_above < 1.0 and g.cam.perch < 0.05
	return {"pass": ok, "lens_above_paws": snappedf(above, 0.01), "plate_line_from_head": snappedf(miss, 0.01), "plate_px": [roundi(pp.x), roundi(pp.y)], "dog_box": b, "both_on_screen": on, "on_crate": snap, "ground_lens_above": snappedf(ground_above, 0.01), "ground_cam": gsnap}

## Brief 79, the hand back (world-step7.png, "Her lunch at Night": the dog was
## left under the right-hand buttons as the opening look gave the picture back).
## Another camera frames something else with her small at the bottom right, under
## the buttons; it hands back with cam.take_back(it, 1.0). From the first frame
## of the hand back her middle is inside the clear part of the screen (ui.clear_rect:
## clear of the stick, every button and the strips along the top), and at rest
## afterwards her whole box is, on three phones on their side.
func case_camera_handback() -> Dictionary:
	var fl := _far_floor()
	g.cam.opening = false
	await place(Vector3(0, -49.98, 0), 0.0)
	g.cam.idle_t = 2.0
	g.cam.snap()
	await frames(30)
	var other := Camera3D.new()
	g.add_child(other)
	other.fov = 48.0
	# the opening look's last key: up and off to the side, looking past her
	other.global_position = g.dog.global_position + Vector3(-1.6, 1.5, 2.6)
	other.look_at(g.dog.global_position + Vector3(-1.9, 0.6, -1.5), Vector3.UP)
	other.current = true
	await frames(10)
	var VP := Vector2(844, 390)
	var before: Dictionary = g.dog.screen_box({"w": VP.x, "h": VP.y})
	var cr: Rect2 = g.ui.clear_rect(VP.x, VP.y)
	var bb0: Array = before["box"]
	var before_clear: bool = cr.has_point(Vector2(bb0[0] + bb0[2] * 0.5, bb0[1] + bb0[3] * 0.5))
	g.cam.idle_t = 2.0
	g.cam.take_back(other, 1.0)
	var out_f := 0
	var n := 0
	for i in 60:
		await frames(1)
		var b: Dictionary = g.dog.screen_box({"w": VP.x, "h": VP.y})
		var bx: Array = b["box"]
		n += 1
		if not cr.has_point(Vector2(bx[0] + bx[2] * 0.5, bx[1] + bx[3] * 0.5)):
			out_f += 1
	await frames(90)
	var rest := {}
	var ok: bool = out_f == 0 and g.cam.handback() >= 1.0 and g.get_viewport().get_camera_3d() == g.cam and not before_clear
	for sz in [Vector2(844, 390), Vector2(667, 375), Vector2(568, 320)]:
		var b2: Dictionary = g.dog.screen_box({"w": sz.x, "h": sz.y})
		var bx2: Array = b2["box"]
		var r2: Rect2 = g.ui.clear_rect(sz.x, sz.y)
		var inside: bool = r2.encloses(Rect2(bx2[0], bx2[1], bx2[2], bx2[3]))
		rest["%dx%d" % [sz.x, sz.y]] = {"dog": bx2, "clear": [roundi(r2.position.x), roundi(r2.position.y), roundi(r2.size.x), roundi(r2.size.y)], "inside": inside}
		ok = ok and inside
	other.queue_free()
	fl.queue_free()
	return {"pass": ok, "before_handback_dog_box": bb0, "before_in_clear": before_clear, "frames_middle_out_of_clear": out_f, "of": n, "at_rest": rest}

## Brief 79, Give: carrying the bun, still, a person 1.1 m ahead and a little to
## her left: she sits, turns to them, offers it up (channel give reaches 1, her
## nose comes up, the tail sweeps wide, the signal offered fires once), and the
## story's hand_over() takes it from her (she carries nothing, is proud, gives 1).
## Refused: with nothing in her mouth, too far away, or on the move.
func case_give() -> Dictionary:
	var fl := _far_floor()
	await place(Vector3(0, -49.98, 0), 0.0)
	var person: Vector3 = g.dog.global_position + Vector3(-0.5, 0.55, -1.0)
	var empty_refused: bool = not g.dog.give(person)
	await give("sausages")
	var far_refused: bool = not g.dog.give(g.dog.global_position + Vector3(0, 0.5, -3.0))
	stick(Vector3(0, 0, -1), 1.0)
	await frames(20)
	var moving_refused: bool = not g.dog.give(person)
	_release_all()
	await frames(50)
	var heard := []
	g.dog.offered.connect(func(at, it): heard.append(it.kind))
	var nose0: float = g.dog.body.head.global_position.y
	var accepted: bool = g.dog.give(person, 4.0)
	await frames(60)
	var c := chn()
	var stt: Dictionary = st()["dog"]
	var face: Vector3 = person - g.dog.global_position
	var facing: float = g.dog.forward().dot(Vector3(face.x, 0, face.z).normalized())
	var nose1: float = g.dog.body.head.global_position.y
	await frames(60)
	var side_yaw: float = absf(wrapf(g.cam.cam_yaw - g.dog.heading, -PI, PI))
	var it = g.dog.hand_over()
	await frames(30)
	var after: Dictionary = st()["dog"]
	fl.queue_free()
	var ok: bool = empty_refused and far_refused and moving_refused and accepted and float(c.get("give", 0.0)) >= 0.99 \
		and stt["sitting"] and stt["giving"] and heard == ["sausages"] and float(c.get("tail_wag", 0.0)) >= 0.9 and facing > 0.9 \
		and it != null and after["carrying"] == "" and after["gives"] == 1 and g.dog.mood.mood_name() == "proud" and side_yaw > 0.7
	return {"pass": ok, "refused": {"empty": empty_refused, "far": far_refused, "moving": moving_refused}, "accepted": accepted,
		"give": c.get("give", 0.0), "sitting": stt["sitting"], "offered": heard, "facing": snappedf(facing, 0.01),
		"head_y_rise": snappedf(nose1 - nose0, 0.001), "camera_round_to_her_side": snappedf(side_yaw, 0.01), "wag": c.get("tail_wag", 0.0), "after": {"carrying": after["carrying"], "gives": after["gives"], "mood": g.dog.mood.mood_name()}}

## Brief 79, Tug: the puppy holds the other end 0.9 m ahead. dog.tug(anchor): she
## plants herself a mouth's length off, front low (the body pitched nose down),
## faces it and shakes in bursts; the thumb pulled away from it pulls harder
## (tug_force rises over 0.85) and she sways back but never walks off (stays within
## 0.15 m of her mark); Grab lets go (no tumble). Again, and the puppy lets go
## (tug_release): she tumbles back at least 0.15 m, bottom down, eyes wide, then is
## pleased. Refused while carrying.
func case_tug() -> Dictionary:
	var fl := _far_floor()
	await place(Vector3(0, -49.98, 0), 0.0)
	var anchor: Vector3 = g.dog.global_position + Vector3(0.2, 0.25, -0.9)
	await give("sausages")
	var carry_refused: bool = not g.dog.tug(anchor)
	g.dog.drop(true)
	await frames(10)
	var ok1: bool = g.dog.tug(anchor)
	await frames(60)
	var c := chn()
	var calm_force: float = g.dog.tug_force
	var dir: Vector3 = anchor - g.dog.global_position
	dir.y = 0
	var facing: float = g.dog.forward().dot(dir.normalized())
	var dist0: float = dir.length()
	stick(-dir.normalized(), 1.0)
	var drift := 0.0
	var pitch_min := 0.0
	for i in 90:
		await frames(1)
		var dd: Vector3 = anchor - g.dog.global_position
		dd.y = 0
		drift = maxf(drift, absf(dd.length() - dist0))
		pitch_min = minf(pitch_min, g.dog.body.tug_a)
	var hard_force: float = g.dog.tug_force
	var shakes: int = g.dog.tug_shakes
	_release_all()
	await press("grab")
	await frames(30)
	var let_go: bool = not g.dog.tugging and g.dog.tumbles == 0
	# again, and the puppy lets go
	await frames(30)
	var ok2: bool = g.dog.tug(anchor)
	await frames(40)
	var p0: Vector3 = g.dog.global_position
	g.dog.tug_release()
	var tmax := 0.0
	var wide := 0.0
	for i in 30:
		await frames(1)
		tmax = maxf(tmax, float(chn().get("tumble", 0.0)))
		wide = maxf(wide, float(chn().get("eye_wide", 0.0)))
	await frames(60)
	var back: float = (g.dog.global_position - p0).dot(-g.dog.forward())
	fl.queue_free()
	var ok: bool = carry_refused and ok1 and float(c.get("tug", 0.0)) >= 0.99 and facing > 0.9 and calm_force < 0.5 \
		and hard_force > 0.85 and drift < 0.15 and pitch_min < -0.2 and shakes >= 1 and let_go and ok2 \
		and tmax > 0.9 and wide > 0.9 and back > 0.15 and g.dog.tumbles == 1 and not g.dog.tugging
	return {"pass": ok, "carry_refused": carry_refused, "tug": c.get("tug", 0.0), "facing": snappedf(facing, 0.01), "force_calm": snappedf(calm_force, 0.01),
		"force_pulling": snappedf(hard_force, 0.01), "drift": snappedf(drift, 0.01), "body_pitch": snappedf(pitch_min, 0.01), "shake_bursts": shakes,
		"grab_lets_go": let_go, "tumble": snappedf(tmax, 0.01), "eye_wide": snappedf(wide, 0.01), "tumbled_back": snappedf(back, 0.01), "tumbles": g.dog.tumbles}

## Brief 79, Nose: a latch 0.6 m ahead, 0.45 m up, named by the story. Grab with
## nothing in reach: she pushes it with her nose (channel nose reaches 0.9, her
## head moves toward it), the signal nosed("latch") fires once, and she is proud.
## A bell BEHIND her is not nosed by Grab; dog.nose() on a point 2 m off is refused.
func case_nose() -> Dictionary:
	var fl := _far_floor()
	await place(Vector3(0, -49.98, 0), 0.0)
	var latch: Vector3 = g.dog.global_position + Vector3(0.1, 0.45, -0.6)
	g.dog.add_nose_target("latch", latch)
	g.dog.add_nose_target("bell", g.dog.global_position + Vector3(0, 0.5, 0.7))
	var heard := []
	g.dog.nosed.connect(func(id, at): heard.append(id))
	var h0: Vector3 = g.dog.body.head.global_position
	await press("grab")
	var peak := 0.0
	var closest := 9.0
	for i in 40:
		await frames(1)
		peak = maxf(peak, float(chn().get("nose", 0.0)))
		closest = minf(closest, g.dog.body.head.global_position.distance_to(latch))
	var proud: bool = g.dog.mood.mood_name() == "proud"
	await frames(30)
	g.dog.remove_nose_target("latch")
	await press("grab")
	await frames(40)
	var far_refused: bool = not g.dog.nose(g.dog.global_position + Vector3(0, 0.4, -2.0))
	fl.queue_free()
	var ok: bool = peak >= 0.9 and heard == ["latch"] and proud and far_refused and closest < h0.distance_to(latch) - 0.08 and g.dog.noses == 1
	return {"pass": ok, "nose_peak": snappedf(peak, 0.01), "heard": heard, "proud": proud, "head_closer_by": snappedf(h0.distance_to(latch) - closest, 0.001), "far_refused": far_refused, "noses": g.dog.noses}

## Brief 79, Wear: a sheet (a box mesh) put on her with dog.wear(sheet, 3.5). It
## hangs from the body's socket `wear` and goes with her as she trots 1.5 m
## (stays within 0.25 m of her shoulders); channel wear reaches 1 and she peeps
## out at least once (peep over 0.9); after 3.5 s it slips off by itself onto
## the ground beside her (unworn fires, it is no longer on her). Again: a shake
## (dog.shake_off()) takes it off within half a second.
func case_wear() -> Dictionary:
	var fl := _far_floor()
	await place(Vector3(0, -49.98, 0), 0.0)
	var sheet := MeshInstance3D.new()
	sheet.name = "Sheet"
	var bm := BoxMesh.new()
	bm.size = Vector3(0.5, 0.1, 0.8)
	sheet.mesh = bm
	g.add_child(sheet)
	var heard := []
	g.dog.unworn.connect(func(th): heard.append(str(th.name)))
	var put: bool = g.dog.wear(sheet, 3.5)
	var on_socket: bool = sheet.get_parent() == g.dog.body.get("wear")
	var start: Vector3 = g.dog.global_position
	var follow := 0.0
	for i in 60:
		stick(Vector3(0, 0, -1), 1.0)
		await frames(1)
		var sh: Vector3 = g.dog.global_position + Vector3(0, 0.5, 0)
		follow = maxf(follow, Vector2(sheet.global_position.x - sh.x, sheet.global_position.z - sh.z).length())
	_release_all()
	var moved: float = (g.dog.global_position - start).length()
	var wear_c := float(chn().get("wear", 0.0))
	var peep := 0.0
	var off_at := -1
	for i in 200:
		await frames(1)
		peep = maxf(peep, float(chn().get("peep", 0.0)))
		if off_at < 0 and g.dog.wearing == null:
			off_at = i
	var on_ground: bool = sheet.get_parent() != g.dog.body.get("wear") and sheet.global_position.y < g.dog.global_position.y + 0.2
	await frames(10)
	var put2: bool = g.dog.wear(sheet, 30.0)
	await frames(30)
	g.dog.shake_off(0.8)
	var shook_off := -1
	for i in 30:
		await frames(1)
		if g.dog.wearing == null:
			shook_off = i
			break
	sheet.queue_free()
	fl.queue_free()
	var ok: bool = put and on_socket and moved > 1.2 and follow < 0.25 and wear_c > 0.99 and peep > 0.9 and off_at >= 0 \
		and on_ground and heard.size() == 2 and put2 and shook_off >= 0 and shook_off < 30
	return {"pass": ok, "put": put, "on_socket": on_socket, "trotted": snappedf(moved, 0.01), "sheet_from_shoulders_max": snappedf(follow, 0.01),
		"wear": wear_c, "peep_max": snappedf(peep, 0.01), "slipped_off_after_frames": off_at, "on_ground": on_ground, "unworn": heard, "shaken_off_in_frames": shook_off}

## Brief 79, Come on: with no follower, Bark is a plain bark (no call). The story
## sets dog.follower 3 m behind her and to her left: Bark is "come on": the signal
## called(at) fires, the bark is soft, channel come_on reaches 0.9 with
## come_on_side +1 (over her left shoulder), and her head turns round toward it
## (the head's nose direction points more toward the follower than her body's).
## A follower out ahead of her: Bark is a plain bark again.
func case_come_on() -> Dictionary:
	var fl := _far_floor()
	await place(Vector3(0, -49.98, 0), 0.0)
	var heard := []
	g.dog.called.connect(func(at): heard.append(at))
	await press("bark")
	await frames(10)
	var plain: bool = heard.is_empty() and g.dog.calls == 0
	await frames(130)
	var pt: Vector3 = g.dog.global_position + Vector3(-1.4, 0, 2.6)    # behind her, to her left (she faces -z)
	g.dog.follower = pt
	await press("bark")
	var peak := 0.0
	var side := 0.0
	var head_dot := -2.0
	var to: Vector3 = (pt - g.dog.global_position)
	to.y = 0
	to = to.normalized()
	for i in 40:
		await frames(1)
		var c := chn()
		if float(c.get("come_on", 0.0)) > peak:
			peak = float(c.get("come_on", 0.0))
			side = float(c.get("come_on_side", 0.0))
		var hb: Basis = g.dog.body.head.global_transform.basis
		var nz: Vector3 = -hb.z
		nz.y = 0
		head_dot = maxf(head_dot, nz.normalized().dot(to))
	var body_dot: float = g.dog.forward().dot(to)
	var soft: bool = g.dog.bark_soft
	await frames(130)
	g.dog.follower = g.dog.global_position + Vector3(0, 0, -3.0)
	await press("bark")
	await frames(10)
	var ahead_plain: bool = heard.size() == 1
	g.dog.follower = null
	fl.queue_free()
	var ok: bool = plain and heard.size() == 1 and peak >= 0.9 and side > 0 and head_dot > body_dot + 0.6 and soft and ahead_plain
	return {"pass": ok, "plain_bark_no_call": plain, "calls": heard.size(), "come_on": snappedf(peak, 0.01), "side": side,
		"head_toward": snappedf(head_dot, 0.01), "body_toward": snappedf(body_dot, 0.01), "soft": soft, "ahead_plain": ahead_plain}

## Brief 79, Shake: dog.shake_off(1.2) is the whole-body shake from nose to tail:
## the contract's shake channel is 1 throughout, shake_wave runs 0 to 1, the
## head shakes hardest first and the tail last (the frame of the head's fastest
## roll comes at least 0.3 s before the tail's fastest swing), the legs brace
## wide, her eyes squeeze; after it she is pleased (a happy face).
func case_shake_wave() -> Dictionary:
	var fl := _far_floor()
	await place(Vector3(0, -49.98, 0), 0.0)
	await frames(30)
	g.dog.shake_off(1.2)
	var head_peak := [0.0, -1]
	var tail_peak := [0.0, -1]
	var last_h := 0.0
	var last_t := 0.0
	var waves := []
	var all_shake := true
	var blink := 0.0
	for i in 72:
		await frames(1)
		var c := chn()
		if i < 66 and float(c.get("shake", 0.0)) < 1.0:
			all_shake = false
		waves.append(float(c.get("shake_wave", 0.0)))
		blink = maxf(blink, float(c.get("blink", 0.0)))
		var hr: float = g.dog.body.bone_pose("head").basis.get_euler().z
		var tr: float = g.dog.body.bone_pose("tail3").basis.get_euler().y
		if i > 0:
			if absf(hr - last_h) > head_peak[0]:
				head_peak = [absf(hr - last_h), i]
			if absf(tr - last_t) > tail_peak[0]:
				tail_peak = [absf(tr - last_t), i]
		last_h = hr
		last_t = tr
	var rising := true
	for k in range(1, waves.size()):
		if waves[k] + 0.001 < waves[k - 1] and waves[k - 1] < 0.99:
			rising = false
	await frames(20)
	var happy := float(chn().get("eye_happy", 0.0))
	var pleased: bool = g.dog.mood.mood_name() == "pleased"
	fl.queue_free()
	var ok: bool = all_shake and rising and waves.max() > 0.95 and head_peak[1] >= 0 and tail_peak[1] - head_peak[1] >= 18 and blink > 0.6 and pleased and g.dog.shakes == 1
	return {"pass": ok, "shake_all_along": all_shake, "wave_rises": rising, "wave_max": snappedf(waves.max(), 0.01), "head_fastest_frame": head_peak[1], "tail_fastest_frame": tail_peak[1],
		"blink": snappedf(blink, 0.01), "after_pleased": pleased, "eye_happy_after": snappedf(happy, 0.01), "shakes": g.dog.shakes}

## The hello contract (BISCUIT-COMMON.md, 01:40 UTC 5 Dec), the DOG lane's side:
## ONE paw button while someone greetable is within 2.2 m and 70 degrees of her
## nose, gone when she leaves (behind her, 2.7 m off, 80 degrees off: none; one
## already chosen is kept to 2.5 m so it does not flicker). A real touch on the
## paw turns her to them (within 15 degrees), calls on_dog_hello(dog) once and
## emits said_hello(node); a second tap at once does nothing (0.6 s). The E key
## says hello while the paw is up and the event goes no further (carrying the
## sausages beside them, E is a give: she sits and offers, and does NOT drop
## them); with no one in reach E is still Grab (she drops them). The paw shares
## Turn's place and they never show together; the stuck-at-the-gap Turn wins.
func case_hello_button() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(10)
	var heard := []
	g.dog.said_hello.connect(func(n): heard.append(str(n.name)))
	var no_one: bool = not g.ui.button_visible("hello")
	var gs: GreeterStub = preload("res://scripts/greeter_stub.gd").new()
	gs.name = "Neighbour"
	gs.kind = "play"
	g.add_child(gs)
	var spots := {}
	for k in [["ahead45", 1.6, 45.0], ["behind", 1.5, 180.0], ["far", 2.7, 0.0], ["wide80", 1.5, 80.0], ["ahead", 1.6, 30.0], ["kept", 2.28, 30.0], ["left", 2.7, 30.0]]:
		var a: float = deg_to_rad(k[2])
		gs.global_position = Vector3(sin(a) * k[1], Y, -cos(a) * k[1])
		await frames(3)
		spots[k[0]] = g.ui.button_visible("hello")
	var shown: bool = spots["ahead45"] and spots["ahead"] and spots["kept"] and not spots["behind"] and not spots["far"] and not spots["wide80"] and not spots["left"]
	# the paw by a real touch, the neighbour 45 degrees off her nose
	var a45 := deg_to_rad(45.0)
	gs.global_position = Vector3(sin(a45) * 1.6, Y, -cos(a45) * 1.6)
	await frames(3)
	var kind_seen: String = g.ui.hello_kind
	var near_name: String = st()["dog"]["greet_near"]
	g.ui.touch_mode = true
	var c: Vector2 = g.ui.buttons["hello"]["c"]
	var tch := InputEventScreenTouch.new()
	tch.index = 3
	tch.position = c
	tch.pressed = true
	Input.parse_input_event(tch)
	await frames(1)
	var tch2 := tch.duplicate()
	tch2.pressed = false
	Input.parse_input_event(tch2)
	await frames(1)
	var told1 := gs.told
	Input.parse_input_event(tch)
	await frames(1)
	Input.parse_input_event(tch2)
	var told_again := gs.told
	await frames(40)
	var to: Vector3 = gs.greet_spot() - g.dog.global_position
	var off: float = g.dog.forward().angle_to(Vector3(to.x, 0, to.z).normalized())
	var pose := maxf(float(chn().get("hello", 0.0)), float(chn().get("bow", 0.0)))
	var bowed := float(chn().get("bow", 0.0)) > 0.5      # the neighbour's kind is play: a play bow
	var by_dog: bool = gs.told_by == g.dog
	await frames(60)
	# the player is not holding the camera: the lens has swung round to her side
	var side_yaw: float = absf(wrapf(g.cam.cam_yaw - g.dog.heading, -PI, PI))
	# and both on screen: her box and the neighbour's head inside the picture
	var vp := Vector2(844, 390)
	var dbox: Dictionary = g.dog.screen_box({"w": vp.x, "h": vp.y})
	var hp: Vector2 = Dog.project(g.cam, vp, gs.global_position + Vector3(0, 1.6, 0))
	var two_shot: bool = Rect2(Vector2(20, 10), vp - Vector2(40, 20)).has_point(hp) and float(dbox["h"]) > 0.2
	var cam_at: Dictionary = g.cam.snapshot()
	cam_at["dog_to_lens"] = snappedf(g.cam.global_position.distance_to(g.dog.global_position), 0.01)
	cam_at["gs"] = Item._v(gs.global_position)
	cam_at["dogp"] = Item._v(g.dog.global_position)
	# a thumb left on the stick: walking past the neighbour, E stops her for a beat
	# (she turns to them and greets), then the stick walks her on
	gs.kind = "pat"
	await place(Vector3(0, Y, 0), 0.0)
	gs.global_position = Vector3(-1.0, Y, -2.6)
	stick(Vector3(0, 0, -1), 0.7)
	var walk_seen := 0.0
	for i in 90:
		await frames(1)
		walk_seen = maxf(walk_seen, g.dog.ground_speed)
		if g.dog.greet_near != null and i > 20:
			break
	await _key_e()
	await frames(22)
	var held_speed: float = g.dog.ground_speed
	await frames(25)
	var to2: Vector3 = gs.greet_spot() - g.dog.global_position
	var off_walk: float = g.dog.forward().angle_to(Vector3(to2.x, 0, to2.z).normalized())
	var told_walk := gs.told
	await frames(60)
	var walks_on: float = g.dog.ground_speed
	_release_all()
	await frames(40)
	var stop_ok: bool = walk_seen > 1.0 and held_speed < 0.4 and off_walk < deg_to_rad(20.0) and told_walk == 2 and walks_on > 0.5
	# E with the sausages in her mouth: away from the neighbour, E drops them (Grab)
	g.ui.touch_mode = false
	gs.global_position = Vector3(0, Y, 6.0)
	await frames(3)
	await give("sausages")
	await frames(10)
	await _key_e()
	await frames(10)
	var e_dropped: bool = st()["dog"]["carrying"] == ""
	await give("sausages")
	await frames(30)
	gs.global_position = g.dog.global_position + g.dog.forward() * 1.1
	await frames(5)
	var kind_carry: String = g.ui.hello_kind
	await frames(40)
	await _key_e()
	await frames(40)
	var sd: Dictionary = st()["dog"]
	var e_gave: bool = sd["carrying"] == "sausages" and sd["giving"] and sd["sitting"] and gs.told == 3
	# shared place: Turn and the paw never both
	g.ui.hello_on = true
	g.ui.can_turn = true
	g.ui.turn_prompt = false
	var share1: bool = g.ui.button_visible("hello") and not g.ui.button_visible("turn")
	g.ui.turn_prompt = true
	var share2: bool = not g.ui.button_visible("hello") and g.ui.button_visible("turn")
	g.ui.can_turn = false
	g.ui.turn_prompt = false
	var place_ok := true
	for sz in [Vector2(844, 390), Vector2(568, 320), Vector2(390, 844)]:
		var L: Dictionary = g.ui.layout_for(sz.x, sz.y)
		var hb: Array = L["buttons"]["hello"]
		var hc: Vector2 = hb[0]
		var hr: float = hb[1]
		place_ok = place_ok and hc == L["buttons"]["turn"][0] and hc.x - hr >= 0 and hc.y - hr >= 0 and hc.x + hr <= sz.x and hc.y + hr <= sz.y and (hr + 8.0) * 2.0 >= 48.0
	var told_n := gs.told
	gs.queue_free()
	fl.queue_free()
	await frames(2)
	var ok: bool = no_one and shown and kind_seen == "play" and near_name == "Neighbour" and told1 == 1 and told_again == 1 and heard.size() >= 1 and heard[0] == "Neighbour" \
		and off < deg_to_rad(15.0) and pose > 0.5 and bowed and by_dog and side_yaw > 0.6 and two_shot and e_dropped and stop_ok and kind_carry == "give" and e_gave and heard.size() == 3 and share1 and share2 and place_ok
	return {"pass": ok, "no_one": no_one, "paw_at": spots, "kind": kind_seen, "near": near_name, "told_by_touch": told1, "second_tap_at_once": told_again,
		"said_hello": heard, "facing_off_deg": snappedf(rad_to_deg(off), 0.1), "hello_pose": snappedf(pose, 0.01), "play_bow": bowed, "told_by_dog": by_dog, "camera_round_to_her_side": snappedf(side_yaw, 0.01),
		"two_shot": {"head_px": [roundi(hp.x), roundi(hp.y)], "dog_h": dbox["h"], "dog_box": dbox["box"], "ok": two_shot, "cam": cam_at}, "stick_held": {"walking": snappedf(walk_seen, 0.01), "speed_after_E": snappedf(held_speed, 0.01), "facing_off_deg": snappedf(rad_to_deg(off_walk), 0.1), "walks_on": snappedf(walks_on, 0.01), "ok": stop_ok},
		"E_far_drops": e_dropped, "kind_carrying": kind_carry, "E_near_gives": e_gave, "giving": sd["giving"], "told": told_n, "shared_place": [share1, share2], "place_ok": place_ok}

func _key_e() -> void:
	var k := InputEventKey.new()
	k.physical_keycode = KEY_E
	k.keycode = KEY_E
	k.pressed = true
	Input.parse_input_event(k)
	await frames(1)
	var k2 := k.duplicate()
	k2.pressed = false
	Input.parse_input_event(k2)
	await frames(1)

## How far round from behind her the lens stands: -1 straight behind, +1 in front.
func _lens_dot() -> float:
	var to_cam: Vector3 = g.cam.global_position - g.dog.global_position
	to_cam.y = 0
	return to_cam.normalized().dot(g.dog.forward())

## 5 Dec, the lens rests BEHIND her (the director: "a face is a treat, not the
## resting view"). At second one of a place she is seen from behind. Standing still
## and untouched for 12 s inside the place's first 20 s: still behind. Past 20 s,
## still 8 s and more, but the room's goal waits (a food not home): still behind.
## With no goal waiting the drift comes (the treat). The stick moves: behind her
## within a third of a second, the lens never nearer her middle than her length on
## the way (it orbits round her, never through her). The switch off: never. Five
## seconds after a hello (the lens had swung to her side for the two-shot): behind.
func case_lens_rests() -> Dictionary:
	# second one of the room (the fresh scene, its own opening)
	await frames(57)
	var first := _lens_dot()
	var first_front: float = g.cam.front_w
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	g.cam.opening = false
	g.cam.place_t = 0.0
	g.cam.idle_t = 0.0
	var worst_early := -1.0
	var front_early := 0.0
	var spun := 0
	for i in 12 * 6:
		await frames(10)
		front_early = maxf(front_early, g.cam.front_w)
		# her tail chase spins HER (two turns in 1.5 s), not the lens: not counted
		if mood().chase_t > 0.0 or mood().fall_t > 0.0:
			spun += 1
			continue
		worst_early = maxf(worst_early, _lens_dot())
	var still12: float = g.dog.still_time()
	# past the place's 20 s, the goal waiting (the room's foods are not home)
	g.cam.place_t = 21.0
	var goal_seen: bool = g.cam.goal_wait()
	var front_goal := 0.0
	for i in 3 * 6:
		await frames(10)
		front_goal = maxf(front_goal, g.cam.front_w)
	var dot_goal := _lens_dot()
	# no goal: the treat comes
	g.cam.goal_waiting = false
	await frames(int(3.2 * 60))
	var treat: float = g.cam.front_w
	var dot_treat := _lens_dot()
	# the stick moves (held up): behind her within 20 frames, never through her
	var h0: float = g.dog.heading
	Input.action_press("move_forward")
	var nearest := 99.0
	var yaw_at_once := 0.0
	for i in 20:
		await frames(1)
		if i == 0:
			yaw_at_once = absf(wrapf(g.cam.cam_yaw - g.dog.heading, -PI, PI))
		nearest = minf(nearest, g.cam.global_position.distance_to(g.dog.global_position + Vector3(0, 0.42, 0)))
	var dot_back := _lens_dot()
	var turned: float = absf(wrapf(g.dog.heading - h0, -PI, PI))
	_release_all()
	await frames(30)
	# the switch off: still and untouched for 10 s in a calm place, no drift
	g.cam.front_drift = false
	await place(Vector3(0, Y, 0), 0.0)
	g.cam.place_t = 30.0
	g.cam.idle_t = 10.0
	var front_off := 0.0
	for i in 10 * 6:
		await frames(10)
		front_off = maxf(front_off, g.cam.front_w)
	g.cam.front_drift = true
	# a hello 50 degrees off her nose: the two-shot swings the lens to her side;
	# five seconds after the hello it is behind her again (the drift is allowed:
	# a calm place, no goal, the drift switch on)
	await place(Vector3(0, Y, 0), 0.0)
	g.cam.place_t = 30.0
	g.cam.idle_t = 10.0
	var gs: GreeterStub = preload("res://scripts/greeter_stub.gd").new()
	gs.name = "Neighbour"
	g.add_child(gs)
	var a := deg_to_rad(50.0)
	gs.global_position = Vector3(sin(a) * 1.5, Y, -cos(a) * 1.5)
	await frames(3)
	await _key_e()
	var side := 0.0
	for i in 5 * 6:
		await frames(10)
		side = maxf(side, absf(wrapf(g.cam.cam_yaw - g.dog.heading, -PI, PI)))
	var told := gs.told
	var dot_hello := _lens_dot()
	var front_hello: float = g.cam.front_w
	gs.queue_free()
	fl.queue_free()
	g.cam.goal_waiting = null
	await frames(2)
	var ok: bool = first < -0.8 and first_front == 0.0 and worst_early < -0.8 and front_early == 0.0 and still12 > 11.0 \
		and goal_seen and front_goal == 0.0 and dot_goal < -0.8 and treat > 0.9 and dot_treat > 0.8 \
		and dot_back < -0.8 and nearest >= 0.9 and yaw_at_once < 0.2 and turned < 0.5 and front_off == 0.0 \
		and told == 1 and side > 0.6 and dot_hello < -0.8 and front_hello == 0.0
	return {"pass": ok, "second_one": snappedf(first, 0.01), "first_20s_worst": snappedf(worst_early, 0.01), "front_first_20s": front_early, "spinning_samples_skipped": spun, "still_s": snappedf(still12, 0.1),
		"goal_waiting": goal_seen, "front_goal": front_goal, "dot_goal": snappedf(dot_goal, 0.01), "treat_front": snappedf(treat, 0.01), "treat_dot": snappedf(dot_treat, 0.01),
		"stick": {"dot_after_20f": snappedf(dot_back, 0.01), "nearest_m": snappedf(nearest, 0.01), "yaw_off_at_once": snappedf(yaw_at_once, 0.01), "her_turn": snappedf(turned, 0.01)},
		"switch_off_front": front_off, "hello": {"told": told, "side_max": snappedf(side, 0.01), "dot_5s_after": snappedf(dot_hello, 0.01), "front": front_hello}}

## 5 Dec, what the STORY lane asked of the hello: (1) the paw goes the moment its
## someone leaves the hello list (a cat that hides takes itself out of the group
## `greetable`; it kept the paw lit), and comes back when it rejoins; (2) a hello
## given sitting stays sitting: the paw with a pat, the paw with a play sign (a
## seated wag, no bow), the story's own greet() and hello() (a cat leaning on her).
## Standing, the play sign is still a play bow.
func case_hello_asks() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(5)
	var gs: GreeterStub = preload("res://scripts/greeter_stub.gd").new()
	gs.name = "Cat"
	g.add_child(gs)
	gs.global_position = Vector3(0.3, Y, -1.3)
	await frames(3)
	var lit: bool = g.ui.button_visible("hello")
	gs.remove_from_group("greetable")
	await frames(2)
	var gone: bool = not g.ui.button_visible("hello") and g.dog.greet_near == null
	gs.add_to_group("greetable")
	await frames(2)
	var back: bool = g.ui.button_visible("hello")
	# sitting: the paw (pat)
	await press("sit")
	await frames(20)
	var sat: bool = g.dog.sitting
	await _key_e()
	await frames(50)
	var pat_sits: bool = g.dog.sitting
	var pat_pose: float = float(chn().get("hello", 0.0))
	var told1 := gs.told
	await frames(90)
	# sitting: the paw with a play sign: a seated wag, no bow
	gs.kind = "play"
	await _key_e()
	var bow_max := 0.0
	var hello_max := 0.0
	var play_sits := true
	for i in 50:
		await frames(1)
		bow_max = maxf(bow_max, float(chn().get("bow", 0.0)))
		hello_max = maxf(hello_max, float(chn().get("hello", 0.0)))
		play_sits = play_sits and g.dog.sitting
	var told2 := gs.told
	await frames(90)
	# sitting: the story's greet() with a point (the cat leaning on her)
	var greeted: bool = g.dog.greet(2.0, g.dog.global_position + g.dog.forward() * 0.6 + Vector3(0, 0.3, 0))
	await frames(40)
	var greet_sits: bool = g.dog.sitting and float(chn().get("hello", 0.0)) > 0.3
	await frames(150)
	# standing, the play sign is still a play bow
	await press("sit")
	await frames(30)
	var stood: bool = not g.dog.sitting
	await _key_e()
	await frames(30)
	var bow_standing: float = float(chn().get("bow", 0.0))
	gs.queue_free()
	fl.queue_free()
	await frames(2)
	var ok: bool = lit and gone and back and sat and pat_sits and pat_pose > 0.5 and told1 == 1 and play_sits and bow_max < 0.05 and hello_max > 0.5 \
		and told2 == 2 and greeted and greet_sits and stood and bow_standing > 0.5
	return {"pass": ok, "paw": {"lit": lit, "gone_when_left_list": gone, "back_when_rejoined": back}, "sitting": {"sat": sat, "pat_stays": pat_sits, "pat_pose": snappedf(pat_pose, 0.01),
		"play_stays": play_sits, "play_bow_max": snappedf(bow_max, 0.01), "play_hello_max": snappedf(hello_max, 0.01), "greet_stays": greet_sits, "greet_ok": greeted}, "told": [told1, told2],
		"standing_play_bow": snappedf(bow_standing, 0.01)}

## 5 Dec, asked by the CAST lane: one call puts an offered thing from a person's
## hand into her mouth, the mirror of Give. A stand-in hand holds a crust out 0.95 m
## ahead of her, 40 degrees off her nose, at her mouth's height. dog.take_from(crust):
## she LOOKS at it first (eyes on the crust while it is still in the hand), turns to
## face it, reaches (channel take), and at 0.9 s it glides into her jaws (no pop: the
## first frame it is where the hand held it, a quarter second later at her mouth);
## she does not lunge (her middle moves under 0.12 m); signal took once; she carries
## it (kind "held", not food) for a walk; Grab puts it down. Too far, already
## carrying: refused. The thumb moving before the take: called off, it stays in the hand.
func case_take_from() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(5)
	var hand := Node3D.new()
	hand.name = "Hand"
	g.add_child(hand)
	var a := deg_to_rad(40.0)
	hand.global_position = Vector3(sin(a) * 0.95, Y + 0.45, -cos(a) * 0.95)
	var crust := MeshInstance3D.new()
	crust.name = "Crust"
	var bm := BoxMesh.new()
	bm.size = Vector3(0.09, 0.03, 0.05)
	crust.mesh = bm
	hand.add_child(crust)
	await frames(2)
	var heard := []
	g.dog.took.connect(func(t, it): heard.append(str(t.name)))
	# refused: too far
	hand.global_position = Vector3(0, Y + 0.45, -2.4)
	var far_refused: bool = not g.dog.take_from(crust)
	hand.global_position = Vector3(sin(a) * 0.95, Y + 0.45, -cos(a) * 0.95)
	var p0: Vector3 = g.dog.global_position
	var started: bool = g.dog.take_from(crust)
	await frames(18)
	var lk = chn().get("look", null)
	var looks_first: bool = lk is Vector3 and (lk as Vector3).distance_to(crust.global_position) < 0.1 and crust.get_parent() == hand
	await frames(14)
	var take_ch: float = float(chn().get("take", 0.0))
	var at_hand := Vector3.ZERO
	var first_after := Vector3.ZERO
	var taken_f := -1
	for i in 40:
		at_hand = crust.global_position
		await frames(1)
		if heard.size() > 0:
			taken_f = i
			first_after = crust.global_position
			break
	var to: Vector3 = hand.global_position - g.dog.global_position
	var face_off: float = rad_to_deg(g.dog.forward().angle_to(Vector3(to.x, 0, to.z).normalized()))
	var no_pop: float = first_after.distance_to(at_hand)
	await frames(18)
	var in_mouth: float = crust.global_position.distance_to(g.dog.body.mouth.global_position)
	var lunge: float = Vector2(g.dog.global_position.x - p0.x, g.dog.global_position.z - p0.z).length()
	var carried: Item = g.dog.carrying
	var kind: String = carried.kind if carried else ""
	var mouth_anc: bool = g.dog.body.mouth.is_ancestor_of(crust)
	var not_food: bool = carried != null and not carried.is_food()
	var again_refused: bool = not g.dog.take_from(hand)
	# a walk with it
	stick(Vector3(0, 0, -1), 0.6)
	await frames(90)
	_release_all()
	await frames(20)
	var still_has: bool = g.dog.carrying == carried and g.dog.body.mouth.is_ancestor_of(crust)
	# Grab: put down
	await press("grab")
	await frames(10)
	var put_down: bool = g.dog.carrying == null and carried.state == "dropped"
	# called off: the thumb moves before the take
	var hand2 := Node3D.new()
	g.add_child(hand2)
	var letter := MeshInstance3D.new()
	letter.name = "Letter"
	var lm := BoxMesh.new()
	lm.size = Vector3(0.1, 0.005, 0.07)
	letter.mesh = lm
	hand2.add_child(letter)
	hand2.global_position = g.dog.global_position + g.dog.forward() * 0.9 + Vector3(0, 0.45, 0)
	await frames(2)
	var offs := []
	g.dog.take_refused.connect(func(t): offs.append(t))
	var started2: bool = g.dog.take_from(letter)
	await frames(20)
	stick(Vector3(1, 0, 0), 0.8)
	await frames(40)
	_release_all()
	await frames(10)
	var called_off: bool = started2 and offs.size() == 1 and letter.get_parent() == hand2 and g.dog.carrying == null and heard.size() == 1
	hand.queue_free()
	hand2.queue_free()
	if is_instance_valid(carried):
		carried.queue_free()
	fl.queue_free()
	await frames(2)
	var ok: bool = far_refused and started and looks_first and take_ch > 0.5 and taken_f >= 0 and heard == ["Crust"] and face_off < 15.0 \
		and no_pop < 0.03 and in_mouth < 0.08 and lunge < 0.12 and kind == "held" and mouth_anc and not_food and again_refused and still_has and put_down and called_off
	return {"pass": ok, "far_refused": far_refused, "started": started, "looks_first": looks_first, "take_channel": snappedf(take_ch, 0.01), "taken_at_frame": 32 + taken_f,
		"took": heard, "facing_off_deg": snappedf(face_off, 0.1), "glide_first_frame_m": snappedf(no_pop, 0.001), "crust_to_mouth_m": snappedf(in_mouth, 0.001), "lunge_m": snappedf(lunge, 0.01),
		"kind": kind, "in_mouth_socket": mouth_anc, "not_food": not_food, "second_refused": again_refused, "carried_on_walk": still_has, "grab_puts_down": put_down, "called_off": called_off}

## 5 Dec, the director: the paw only for someone in front of HER (2.2 m, 70 degrees
## of her nose), whatever the lens is doing. Five places round her, each seen with
## the lens behind her, at each side, in front of her (the player holding it round,
## as in the sheet's worst frame), and in the portrait drift: the paw is up for the
## two inside her cone and down for the three outside, the same at every lens. Then
## the edge: chosen at 60 degrees it holds to 74 and goes by 77; chosen at 2.0 m it
## holds to 2.28 m and goes by 2.36 m.
func case_paw_her_front() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(5)
	var gs: GreeterStub = preload("res://scripts/greeter_stub.gd").new()
	gs.name = "Someone"
	g.add_child(gs)
	var spots := {"ahead": [1.5, 0.0, true], "edge68": [1.93, 68.0, true], "wide76": [1.5, 76.0, false], "far": [2.35, 0.0, false], "behind_her": [1.2, 180.0, false]}
	var lenses := {"behind": 0.0, "left": PI * 0.5, "right": -PI * 0.5, "front": PI, "front_off": PI - 0.5}
	var table := {}
	var wrong := []
	for sk in spots:
		var sp: Array = spots[sk]
		var a: float = deg_to_rad(float(sp[1]))
		var row := {}
		for lk in lenses:
			# a fresh scan for each: the greeter is taken away and put back
			gs.global_position = Vector3(0, Y, 40.0)
			await frames(2)
			g.cam.cam_yaw = g.dog.heading + float(lenses[lk])
			g.cam.idle_t = -6.0
			await frames(6)
			gs.global_position = _around(float(sp[0]), float(sp[1]))
			await frames(4)
			var on: bool = g.ui.button_visible("hello")
			row[lk] = on
			if on != bool(sp[2]):
				wrong.append(sk + "@" + lk)
		table[sk] = row
	# the portrait drift (a calm place, no goal, 8 s untouched): the lens at her face
	g.cam.cam_yaw = g.dog.heading
	g.cam.idle_t = 10.0
	g.cam.place_t = 30.0
	g.cam.goal_waiting = false
	g.cam.opening = false
	gs.global_position = Vector3(0, Y, 40.0)
	await frames(int(11.5 * 60))
	var portrait: float = g.cam.front_w
	var drift := {}
	for sk in ["edge68", "wide76", "behind_her"]:
		var sp: Array = spots[sk]
		var a: float = deg_to_rad(float(sp[1]))
		gs.global_position = Vector3(0, Y, 40.0)
		await frames(2)
		gs.global_position = _around(float(sp[0]), float(sp[1]))
		await frames(4)
		drift[sk] = g.ui.button_visible("hello")
		if drift[sk] != bool(sp[2]):
			wrong.append(sk + "@portrait")
	g.cam.goal_waiting = null
	# the edge: the margin is small
	var edge := {}
	for k in [["a60", 1.5, 60.0], ["a74", 1.5, 74.0], ["a77", 1.5, 77.0]]:
		var a: float = deg_to_rad(k[2])
		gs.global_position = _around(float(k[1]), float(k[2]))
		await frames(3)
		edge[k[0]] = g.ui.button_visible("hello")
	gs.global_position = Vector3(0, Y, 40.0)
	await frames(2)
	for k in [["d20", 2.0], ["d228", 2.28], ["d236", 2.36]]:
		gs.global_position = _around(float(k[1]), 0.0)
		await frames(3)
		edge[k[0]] = g.ui.button_visible("hello")
	var edge_ok: bool = edge["a60"] and edge["a74"] and not edge["a77"] and edge["d20"] and edge["d228"] and not edge["d236"]
	gs.queue_free()
	fl.queue_free()
	await frames(2)
	var ok: bool = wrong.is_empty() and portrait > 0.9 and edge_ok
	return {"pass": ok, "wrong": wrong, "by_lens": table, "portrait_front_w": snappedf(portrait, 0.01), "in_portrait": drift, "edge": edge}

## A point on the ground r metres from her middle, deg degrees round from her nose
## (her live heading: her tail chase turns her a little).
func _around(r: float, deg: float) -> Vector3:
	var h: float = g.dog.heading - deg_to_rad(deg)
	return g.dog.global_position + Vector3(-sin(h), 0, -cos(h)) * r

## 5 Dec, the director: "after a hand-over the sausages stand on end like a post".
## Handed over and not taken, the string falls and lies along the ground within a
## second (no link over 8 cm up). Taken into a hand, it hangs below the hand, and
## when the hand moves 0.4 m sideways the bottom lags (it swings, more than 8 cm
## off the plumb line), then settles under the hand again.
func case_sausages_after() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await give("sausages")
	await frames(40)
	var it: Item = g.dog.carrying
	var ok_give: bool = g.dog.give(g.dog.global_position + g.dog.forward() * 1.0 + Vector3(0, 0.6, 0))
	await frames(40)
	g.dog.hand_over()
	await frames(60)
	var top := -99.0
	for p in it.pts:
		top = maxf(top, p.y - (Y - 0.02))
	var lying: bool = it.state == "dropped" and top < 0.08
	# into a hand
	var hand := Node3D.new()
	g.add_child(hand)
	hand.global_position = g.dog.global_position + g.dog.forward() * 0.8 + Vector3(0, 0.85, 0)
	it.on_fetched(hand)
	await frames(180)
	var hang0: float = Vector2(it.pts[it.LINKS].x - hand.global_position.x, it.pts[it.LINKS].z - hand.global_position.z).length()
	var below: float = hand.global_position.y - it.pts[it.LINKS].y
	for i in 6:
		hand.global_position += Vector3(0.4 / 6.0, 0, 0)
		await frames(1)
	await frames(6)
	var swing: float = Vector2(it.pts[it.LINKS].x - hand.global_position.x, it.pts[it.LINKS].z - hand.global_position.z).length()
	await frames(240)
	var settled: float = Vector2(it.pts[it.LINKS].x - hand.global_position.x, it.pts[it.LINKS].z - hand.global_position.z).length()
	it.return_home()
	hand.queue_free()
	fl.queue_free()
	await frames(2)
	var ok: bool = ok_give and lying and hang0 < 0.03 and below > 0.5 and swing > 0.08 and settled < 0.03
	return {"pass": ok, "gave": ok_give, "dropped_top_m": snappedf(top, 0.001), "lying": lying, "in_hand": {"plumb_off_m": snappedf(hang0, 0.001), "hangs_m": snappedf(below, 0.01), "swing_m": snappedf(swing, 0.01), "settled_m": snappedf(settled, 0.001)}}

## The aim's elevation above level, in degrees (+ up).
func _aim_deg() -> float:
	var f: Vector3 = -g.cam.global_transform.basis.z
	return rad_to_deg(asin(clampf(f.y, -1.0, 1.0)))

## 5 Dec, asked by the CITY lane: the lens can LOOK UP. A real drag upward on the
## free right half of the screen tilts the view up to about 55 degrees (never past
## 56), the lens itself staying above the ground and clear of her; standing still,
## the tilt stays; when she runs it eases back to within 12 degrees of the usual
## pitch inside a second. The hook: a tall thing (top 18 m up) 4 m from her, she
## stands still: the lens turns toward it and rises until its top is in the picture;
## the stick: back level inside a second. Out of its reach: no rise.
func case_lens_up() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	g.cam.opening = false
	await frames(30)
	var level := _aim_deg()
	var vs: Vector2 = g.get_viewport().get_visible_rect().size
	var start := Vector2(vs.x * 0.72, vs.y * 0.7)
	var t := InputEventScreenTouch.new()
	t.index = 4
	t.position = start
	t.pressed = true
	Input.parse_input_event(t)
	await frames(1)
	var pos := start
	var lowest := 99.0
	var nearest := 99.0
	var top_deg := -99.0
	for i in 30:
		var dr := InputEventScreenDrag.new()
		dr.index = 4
		dr.relative = Vector2(0, -14)
		pos += dr.relative
		dr.position = pos
		Input.parse_input_event(dr)
		await frames(1)
		top_deg = maxf(top_deg, _aim_deg())
		lowest = minf(lowest, g.cam.global_position.y - Y)
		nearest = minf(nearest, g.cam.global_position.distance_to(g.dog.global_position + Vector3(0, 0.4, 0)))
	var t2 := t.duplicate()
	t2.pressed = false
	t2.position = pos
	Input.parse_input_event(t2)
	await frames(20)
	var up := _aim_deg()
	await frames(150)
	var still_up := _aim_deg()
	lowest = minf(lowest, g.cam.global_position.y - Y)
	# she runs: back level
	Input.action_press("move_forward")
	await frames(60)
	var after_run := _aim_deg()
	_release_all()
	await frames(30)
	# the hook: something tall 4 m ahead-left of her, its top 18 m up
	await place(Vector3(0, Y, 0), 0.0)
	g.cam.idle_t = 5.0
	var foot := Vector3(-2.0, Y, -3.5)
	g.cam.add_tall("tower", foot, Y + 18.0, 8.0)
	await frames(60)
	var before_rise := _aim_deg()
	await frames(240)
	var risen := _aim_deg()
	var topp := Vector3(foot.x, Y + 18.0, foot.z)
	var tp: Vector2 = g.cam.unproject_position(topp)
	# its top in the upper half of the picture, near the middle across
	var top_in: bool = not g.cam.is_position_behind(topp) and tp.y >= 0.0 and tp.y <= vs.y * 0.5 and absf(tp.x - vs.x * 0.5) <= vs.x * 0.25
	var tall_lowest: float = g.cam.global_position.y - Y
	var dd := Vector2(foot.x - g.dog.global_position.x, foot.z - g.dog.global_position.z)
	var yaw_off: float = rad_to_deg(absf(wrapf(atan2(-dd.x, -dd.y) - g.cam.cam_yaw, -PI, PI)))
	Input.action_press("move_forward")
	await frames(60)
	var tall_after := _aim_deg()
	_release_all()
	await frames(20)
	# out of reach: no rise
	await place(Vector3(0, Y, 0), 0.0)
	g.cam.idle_t = 5.0
	g.cam.remove_tall("tower")
	g.cam.add_tall("far", Vector3(0, Y, -12.0), Y + 18.0, 8.0)
	await frames(240)
	var far_deg := _aim_deg()
	g.cam.remove_tall("far")
	fl.queue_free()
	await frames(2)
	var ok: bool = top_deg >= 45.0 and top_deg <= 56.0 and up >= 45.0 and still_up >= 45.0 and lowest > 0.1 and nearest > 0.5 \
		and absf(after_run - level) < 12.0 and before_rise < level + 6.0 and risen > 30.0 and top_in and tall_lowest > 0.1 and yaw_off < 10.0 \
		and absf(tall_after - level) < 12.0 and absf(far_deg - level) < 6.0
	return {"pass": ok, "level_deg": snappedf(level, 0.1), "drag_top_deg": snappedf(top_deg, 0.1), "after_drag_deg": snappedf(up, 0.1), "standing_2_5s_deg": snappedf(still_up, 0.1),
		"lens_lowest_m": snappedf(lowest, 0.01), "lens_nearest_her_m": snappedf(nearest, 0.01), "after_1s_run_deg": snappedf(after_run, 0.1),
		"tall": {"before_deg": snappedf(before_rise, 0.1), "risen_deg": snappedf(risen, 0.1), "top_in_picture": top_in, "top_px": [roundi(tp.x), roundi(tp.y)], "lens_y": snappedf(tall_lowest, 0.01), "yaw_off_deg": snappedf(yaw_off, 0.1), "page": [vs.x, vs.y], "after_1s_stick_deg": snappedf(tall_after, 0.1)},
		"out_of_reach_deg": snappedf(far_deg, 0.1)}

## Step 10, the screen as the owner ordered it: the stick on the left, Bark and Jump
## on the right, the paw above them only while something is in reach (a someone, a
## food), one small Actions button in a top corner; every button 48 CSS px or more as
## drawn, at a side edge, clear of the notch and the corners (SAFE_SIDE, SAFE_BOTTOM);
## nothing above GOAL_STRIP px between a quarter and three quarters of the width. The
## Actions panel pauses the game, its buttons are big, a touch outside closes it, a
## lane's add_action() shows and answers.
func case_screen_layout() -> Dictionary:
	var out := {}
	var bad := []
	var U = g.ui
	var sizes := [Vector2(844, 390), Vector2(667, 375), Vector2(568, 320), Vector2(1024, 768), Vector2(1180, 820), Vector2(390, 844), Vector2(768, 1024)]
	for sz in sizes:
		var L: Dictionary = U.layout_for(sz.x, sz.y)
		var up: bool = sz.y > sz.x
		var side: float = U.SAFE_SIDE_UP if up else U.SAFE_SIDE
		var bot: float = U.SAFE_BOTTOM_UP if up else U.SAFE_BOTTOM
		var ids: Array = (L["buttons"] as Dictionary).keys()
		var have := ["jump", "bark", "hello", "actions"]
		for id in have:
			if not ids.has(id):
				bad.append("%s missing at %s" % [id, sz])
		for id in ["grab", "run", "sit"]:
			if ids.has(id):
				bad.append("%s still on screen at %s" % [id, sz])
		var items := []
		for id in ids:
			items.append([id, L["buttons"][id][0], float(L["buttons"][id][1])])
		items.append(["stick", L["stick"], float(L["stick_r"])])
		for it in items:
			var c: Vector2 = it[1]
			var r: float = it[2]
			if r * 2.0 < 48.0:
				bad.append("%s %.0f px at %s" % [it[0], r * 2.0, sz])
			if c.x - r < side - 0.5 or c.x + r > sz.x - side + 0.5 or c.y + r > sz.y - bot + 0.5 or c.y - r < 0.0:
				bad.append("%s in the unsafe edge at %s" % [it[0], sz])
			if it[0] != "stick" and c.x > sz.x * 0.37 and c.x < sz.x * 0.63:
				bad.append("%s not at a side edge at %s" % [it[0], sz])
			# the goal line's strip: no control (its touch area) above GOAL_STRIP in the middle half
			var hr: float = r + 8.0
			if c.y - hr < U.GOAL_STRIP and c.x + hr > sz.x * 0.25 and c.x - hr < sz.x * 0.75:
				bad.append("%s in the goal strip at %s" % [it[0], sz])
		if L["stick"].x > sz.x * 0.3:
			bad.append("stick not on the left at %s" % sz)
		for id in ["jump", "bark", "hello"]:
			if (L["buttons"][id][0] as Vector2).x < sz.x * 0.6:
				bad.append("%s not on the right at %s" % [id, sz])
		var hy: float = (L["buttons"]["hello"][0] as Vector2).y
		if hy >= (L["buttons"]["jump"][0] as Vector2).y or hy >= (L["buttons"]["bark"][0] as Vector2).y:
			bad.append("the paw is not above Jump and Bark at %s" % sz)
	out["layout_bad"] = bad
	# the paw appears and goes: nothing near, a someone ahead, gone when she turns away; a food ahead
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(6)
	var paw := {"none": U.button_visible("hello")}
	var gs: GreeterStub = preload("res://scripts/greeter_stub.gd").new()
	gs.name = "Neighbour"
	gs.kind = "pat"
	g.add_child(gs)
	gs.global_position = Vector3(0, Y, -1.5)
	await frames(3)
	paw["someone"] = U.button_visible("hello")
	paw["word"] = U._paw_word()
	gs.global_position = Vector3(0, Y, 6.0)
	await frames(3)
	paw["gone"] = U.button_visible("hello")
	gs.queue_free()
	await frames(2)
	# a food in reach: the sausages put down under her nose; the paw says Take and takes them through Grab
	var sp: Vector3 = g.items["sausages"].grab_point()
	await place(Vector3(sp.x - 0.62, 0.02, sp.z), -PI * 0.5)
	await frames(4)
	paw["food_seen"] = U.button_visible("hello") and U.paw_item
	paw["target"] = st()["dog"]["target"]
	paw["carry0"] = st()["dog"]["carrying"]
	paw["food_word"] = U._paw_word()
	U.touch_mode = true
	await _tap(U.buttons["hello"]["c"])
	await frames(3)
	paw["food_taken"] = st()["dog"]["carrying"]
	out["paw"] = paw
	var paw_ok: bool = not paw["none"] and paw["someone"] and paw["word"] == "Hello" and not paw["gone"]
	# the Actions panel: opened by a real touch on its button, the game pauses
	await place(Vector3(0, Y, 0), 0.0)
	await frames(4)
	U.touch_mode = true
	var ac: Vector2 = U.buttons["actions"]["c"]
	await _tap(ac)
	await frames(2)
	var opened: bool = U.actions_open and get_tree().paused
	var p0: Vector3 = g.dog.global_position
	Input.action_press("move_forward")
	await frames(20)
	var still_paused: bool = g.dog.global_position.distance_to(p0) < 0.01
	Input.action_release("move_forward")
	var rects: Dictionary = U._act_rects
	var small := []
	for id in rects:
		var r: Rect2 = rects[id]
		if minf(r.size.x, r.size.y) / U.u < 48.0:
			small.append(id)
	var listed := []
	for a in U.action_list():
		listed.append(a[0])
	# the Sneak button: the panel closes, the game goes on, she sneaks
	var sr: Rect2 = rects.get("sneak", Rect2())
	await _tap(sr.get_center())
	await frames(3)
	var sneak_ok: bool = not U.actions_open and not get_tree().paused and g.dog.is_sneaking()
	# a touch outside the card closes it; a lane's own action answers
	var called := [0]
	U.add_action("lane_thing", "Lane thing", "star", func(): called[0] += 1)
	await _tap(ac)
	await frames(2)
	var listed2 := []
	for a in U.action_list():
		listed2.append(a[0])
	var vs: Vector2 = U.canvas.get_viewport_rect().size
	await _tap(Vector2(6, vs.y - 6))
	await frames(2)
	var outside_closes: bool = not U.actions_open and not get_tree().paused
	await _tap(ac)
	await frames(2)
	var lr: Rect2 = U._act_rects.get("lane_thing", Rect2())
	await _tap(lr.get_center())
	await frames(2)
	U.remove_action("lane_thing")
	# the keyboard: Tab opens, Escape closes
	var k1 := InputEventKey.new()
	k1.physical_keycode = KEY_TAB
	k1.pressed = true
	Input.parse_input_event(k1)
	await frames(2)
	var tab_opens: bool = U.actions_open
	var k2 := InputEventKey.new()
	k2.physical_keycode = KEY_ESCAPE
	k2.pressed = true
	Input.parse_input_event(k2)
	await frames(2)
	var esc_closes: bool = not U.actions_open and not get_tree().paused
	g.dog.set_sneak(false)
	fl.queue_free()
	out["panel"] = {"opened": opened, "paused_holds_her": still_paused, "small": small, "listed": listed, "sneak_ok": sneak_ok,
		"lane_listed": listed2.has("lane_thing"), "outside_closes": outside_closes, "lane_called": called[0], "tab_opens": tab_opens, "esc_closes": esc_closes}
	var panel_ok: bool = opened and still_paused and small.is_empty() and listed.slice(0, 5) == ["sit", "lie", "shake", "sneak", "grab"] \
		and sneak_ok and listed2.has("lane_thing") and outside_closes and called[0] == 1 and tab_opens and esc_closes
	out["pass"] = bad.is_empty() and paw_ok and panel_ok and paw.get("food_seen", false) and paw.get("food_word", "") == "Take" and paw.get("food_taken", "") == "sausages"
	return out

func _tap(p: Vector2) -> void:
	var t := InputEventScreenTouch.new()
	t.index = 5
	t.position = p
	t.pressed = true
	Input.parse_input_event(t)
	await frames(1)
	var t2 := t.duplicate()
	t2.pressed = false
	Input.parse_input_event(t2)
	await frames(1)

## Step 10: the gait is the stick's reach (a real touch drag on the screen stick):
## a small push walks, half trots, full runs. Sneak (the panel's toggle): belly low,
## slow, quiet, a mark on screen; is_sneaking() and heard_r for the other lanes,
## and sneaking shrinks how far she is heard.
func case_gait_sneak() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(10)
	var U = g.ui
	var size0: Vector2i = get_tree().root.size
	get_tree().root.size = Vector2i(844, 390)     # headless is 64 x 64: a phone on its side for the stick
	await frames(2)
	U._layout()
	U.touch_mode = true
	var o: Vector2 = U.stick_home
	var rr: float = U.stick_r
	var out := {}
	var heard := {}
	for k in [["walk", 0.3], ["trot", 0.65], ["run", 1.0]]:
		await place(Vector3(0, Y, 0), 0.0)
		await frames(3)
		var t := InputEventScreenTouch.new()
		t.index = 2
		t.position = o
		t.pressed = true
		Input.parse_input_event(t)
		await frames(1)
		var spd := 0.0
		for i in 90:
			var dr := InputEventScreenDrag.new()
			dr.index = 2
			dr.position = o + Vector2(0, -rr * float(k[1]))
			Input.parse_input_event(dr)
			await frames(1)
			if i > 60:
				spd = maxf(spd, g.dog.ground_speed)
		out[k[0]] = {"gait": g.dog.gait(), "speed": snappedf(spd, 0.01), "run_on": U.run_on, "idx": U.stick_idx, "mv": [U.move_vec.x, U.move_vec.y], "o": [o.x, o.y], "vs": [U.canvas.get_viewport_rect().size.x, U.canvas.get_viewport_rect().size.y]}
		heard[k[0]] = snappedf(g.dog.heard_r, 0.01)
		var t2 := t.duplicate()
		t2.pressed = false
		Input.parse_input_event(t2)
		await frames(40)
	var gaits_ok: bool = out["walk"]["gait"] == "walk" and out["trot"]["gait"] == "trot" and out["run"]["gait"] in ["sprint", "gallop"] \
		and out["walk"]["speed"] <= 1.75 and out["trot"]["speed"] > 2.4 and out["run"]["speed"] > 5.5 and not out["trot"]["run_on"]
	# Sneak: by the panel's own call, then a full stick: slow, belly low, quiet, heard close
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	U.do_action("sneak")
	await frames(2)
	var mark: bool = U.sneak_on
	var spd_s := 0.0
	var q := 0
	var sneak_ch := 0.0
	for i in 90:
		stick(Vector3(0, 0, -1), 1.0)
		Input.action_press("sprint")
		await frames(1)
		if i > 45:
			spd_s = maxf(spd_s, g.dog.ground_speed)
			q += 1 if g.dog.quiet else 0
			sneak_ch = maxf(sneak_ch, float(chn().get("sneak", 0.0)))
	heard["sneak"] = snappedf(g.dog.heard_r, 0.01)
	var is_s: bool = g.dog.is_sneaking()
	_release_all()
	await frames(20)
	var still_low := float(chn().get("sneak", 0.0))
	U.do_action("sneak")
	await frames(30)
	var off: bool = not g.dog.is_sneaking() and not U.sneak_on and float(chn().get("sneak", 0.0)) < 0.2
	fl.queue_free()
	get_tree().root.size = size0
	out["sneak"] = {"mark": mark, "speed": snappedf(spd_s, 0.01), "quiet_frames_of_44": q, "belly_low": snappedf(sneak_ch, 0.01), "standing_low": snappedf(still_low, 0.01), "is_sneaking": is_s, "off": off}
	out["heard"] = heard
	var sneak_ok: bool = mark and spd_s <= g.dog.SNEAK_SPEED + 0.05 and spd_s > 0.6 and q == 44 and sneak_ch > 0.9 and still_low > 0.9 and is_s and off
	var heard_ok: bool = float(heard["sneak"]) < 1.6 and float(heard["sneak"]) < float(heard["walk"]) and float(heard["walk"]) < float(heard["trot"]) and float(heard["trot"]) < float(heard["run"])
	out["pass"] = gaits_ok and sneak_ok and heard_ok
	return out

## Step 10: press to motion, in physics frames at 60 a second (16.7 ms each), on a
## flat floor through the real input actions: JUMP (press to her paws 1 cm off the
## ground), START (stick from still to 5 cm/s), STOP (stick let go at a trot to her
## speed falling), TURN (the stick swung 90 degrees at a trot to her heading moving),
## RUN START (full stick + Run from still to 0.5 m/s). Limits: jump 120 ms, turn on
## the frame the stick moves (1 frame), start and stop 2 frames, run start 4 frames.
func case_press_motion() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	var res := {}
	# jump from a stand
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	var y0: float = g.dog.global_position.y
	var e := InputEventAction.new()
	e.action = "jump"
	e.pressed = true
	Input.parse_input_event(e)
	var f := 0
	while f < 30:
		await frames(1)
		f += 1
		if g.dog.global_position.y > y0 + 0.01:
			break
	var r := InputEventAction.new()
	r.action = "jump"
	r.pressed = false
	Input.parse_input_event(r)
	res["jump"] = f
	await frames(60)
	# start from a stand
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	f = 0
	var p0: Vector3 = g.dog.global_position
	while f < 30:
		stick(Vector3(0, 0, -1), 0.7)
		await frames(1)
		f += 1
		if g.dog.ground_speed > 0.05:
			break
	res["start"] = f
	# trot on, then the turn: swing the stick 90 degrees
	for i in 60:
		stick(Vector3(0, 0, -1), 0.7)
		await frames(1)
	var h0: float = g.dog.heading
	f = 0
	while f < 30:
		stick(Vector3(-1, 0, 0), 0.7)
		await frames(1)
		f += 1
		if absf(wrapf(g.dog.heading - h0, -PI, PI)) > deg_to_rad(0.5):
			break
	res["turn"] = f
	for i in 40:
		stick(Vector3(-1, 0, 0), 0.7)
		await frames(1)
	# stop: let go at a trot
	var v0: float = g.dog.ground_speed
	_release_all()
	f = 0
	while f < 30:
		await frames(1)
		f += 1
		if g.dog.ground_speed < v0 - 0.05:
			break
	res["stop"] = f
	await frames(90)
	# a run from a stand (the scrabble and the dig-in must not hold her)
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	f = 0
	while f < 30:
		stick(Vector3(0, 0, -1), 1.0)
		Input.action_press("sprint")
		await frames(1)
		f += 1
		if g.dog.ground_speed > 0.5:
			break
	res["run_start"] = f
	_release_all()
	fl.queue_free()
	var ms := {}
	for k in res:
		ms[k] = snappedf(res[k] * 1000.0 / 60.0, 0.1)
	var ok: bool = ms["jump"] <= 120.0 and res["turn"] <= 1 and res["start"] <= 2 and res["stop"] <= 2 and res["run_start"] <= 4
	print("PRESS_TABLE " + JSON.stringify({"frames": res, "ms": ms}))
	return {"pass": ok, "frames": res, "ms": ms}

## Step 10, the feel, none of it costing a response (press_motion holds the times):
## a crouch before the spring (the body squashes while she is still down), a lean
## into a turn at a trot, a skid that slides longer on smooth ground (tile) than on
## carpet, a tail that lags a sharp turn and settles, paw dust at a scrabble and a
## skid on tile (all of it ONE MultiMesh), none while sneaking.
func case_feel() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	var out := {}
	await place(Vector3(0, Y, 0), 0.0)
	await frames(20)
	# the crouch: pressed, still on the ground, squashed
	var y0: float = g.dog.global_position.y
	await press("jump")
	var crouched: bool = g.dog.body.squash > 0.3 and g.dog.global_position.y < y0 + 0.005
	await frames(40)
	out["crouch"] = crouched
	# the lean at a trot round a turn
	await place(Vector3(0, Y, 0), 0.0)
	for i in 50:
		stick(Vector3(0, 0, -1), 0.7)
		await frames(1)
	var lean_max := 0.0
	var tl_max := 0.0
	for i in 30:
		stick(Vector3(-1, 0, 0), 0.7)
		await frames(1)
		lean_max = maxf(lean_max, absf(g.dog.body.turn_rate * g.dog.ground_speed * 0.04))
		tl_max = maxf(tl_max, absf(g.dog.body.tail_lag.y))
	for i in 60:
		stick(Vector3(-1, 0, 0), 0.7)
		await frames(1)
	var tl_after: float = absf(g.dog.body.tail_lag.y)
	_release_all()
	out["lean"] = snappedf(lean_max, 0.01)
	out["tail_lag"] = [snappedf(tl_max, 0.01), snappedf(tl_after, 0.01)]
	# the skid by ground: tile (the kitchen's x > 0) and the living room's carpet faked by the slip
	var skids := {}
	for gk in ["tile", "carpet"]:
		await place(Vector3(0, Y, 0), 0.0)
		g.dog._gk = gk
		g.dog._gk_t = 999.0
		var d0: int = g.dog.dust.spawned
		Input.action_press("sprint")
		for i in 80:
			stick(Vector3(0, 0, -1), 1.0)
			await frames(1)
		var len_s := 0.0
		for i in 40:
			stick(Vector3(0, 0, 1), 1.0)
			Input.action_press("sprint")
			await frames(1)
			len_s = maxf(len_s, g.dog.mood.skid_len if g.dog.mood.skid_t > 0.0 else 0.0)
		_release_all()
		skids[gk] = {"skid_s": snappedf(len_s, 0.01), "dust": g.dog.dust.spawned - d0}
		await frames(30)
	g.dog._gk_t = 0.0
	out["skid"] = skids
	# sneaking: no dust
	await place(Vector3(0, Y, 0), 0.0)
	g.dog.set_sneak(true)
	var d1: int = g.dog.dust.spawned
	for i in 60:
		stick(Vector3(0, 0, -1), 1.0)
		await frames(1)
	var sneak_dust: int = g.dog.dust.spawned - d1
	g.dog.set_sneak(false)
	_release_all()
	# one draw call: the dust is one MultiMesh, never more than N quads
	var mmi := 0
	for c in g.dog.get_children():
		if c is MultiMeshInstance3D:
			mmi += 1
	out["sneak_dust"] = sneak_dust
	out["dust_nodes"] = mmi
	fl.queue_free()
	out["pass"] = crouched and lean_max > 0.15 and tl_max > 0.12 and tl_after < tl_max * 0.5 \
		and float(skids["tile"]["skid_s"]) > float(skids["carpet"]["skid_s"]) * 2.0 and int(skids["tile"]["dust"]) > 5 and int(skids["carpet"]["dust"]) == 0 \
		and sneak_dust == 0 and mmi == 1
	return out

## Step 10 (7a): her shadow's cheap stand-in is on her own body from the start (no
## lane has to dress her): a ShadowProxy beside DogMesh that casts the shadow only,
## a few hundred triangles; her own 7,800-triangle mesh casts none. (Headless has no
## skeleton RID, so the binding itself is seen only in a browser.)
func case_shadow_standin() -> Dictionary:
	var b = g.dog.body
	var mi: MeshInstance3D = b.get("mesh_inst")
	var pr: MeshInstance3D = mi.get_parent().get_node_or_null("ShadowProxy") if mi else null
	var ptris := 0
	if pr and pr.mesh:
		ptris = pr.mesh.surface_get_array_index_len(0) / 3
	var ok: bool = mi != null and pr != null and pr.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY \
		and mi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF and ptris > 100 and ptris < 800
	return {"pass": ok, "proxy": pr != null, "proxy_tris": ptris, "dog_tris": b.get("tris"), "mesh_casts": mi.cast_shadow if mi else -1}

## Step 10 (5): the steal beat and the caught look. steal_beat(item): the picture
## holds about a tenth of a second (her pose and the lens do not change while the
## game's frames run on), the jaw snaps, the food glides into her mouth, a gulp
## (hidden, ate(item)), the tail spins, one buzz; she can walk again soon after.
## set_mood("guilty", 1, 4): ears flat, eyes wide, tail low, a cower; at the end one
## hopeful wag with the ears half up.
func case_steal_caught() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	var food := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(0.14, 0.05, 0.1)
	food.mesh = bm
	food.name = "Meal"
	g.add_child(food)
	food.global_position = Vector3(0, Y + 0.45, -0.75)
	var ate := []
	g.dog.ate.connect(func(it): ate.append(str(it.name)))
	var b = g.dog.body
	var head_before: Vector3 = g.dog.mouth_pos()
	var cam0: Transform3D = g.cam.global_transform
	var cam_d0: float = g.cam.global_position.distance_to(g.dog.global_position)
	var ok_start: bool = g.dog.steal_beat(food)
	# brief 127: the held picture IS the lunge (posed at once): the head shot out
	var pose0: Transform3D = b.bone_pose("head") if b.has_method("bone_pose") else Transform3D()
	var lunge_m: float = g.dog.mouth_pos().distance_to(head_before)
	var held_frames := 0
	var still_pose := true
	var still_cam := true
	for i in 12:
		await frames(1)
		if g.dog.held_picture():
			held_frames += 1
			if b.has_method("bone_pose") and not b.bone_pose("head").is_equal_approx(pose0):
				still_pose = false
			if not g.cam.global_transform.is_equal_approx(cam0):
				still_cam = false
	var near_mouth := 9.0
	var spin_max := 0.0
	var jaw_max := 0.0
	var cam_dmin := 99.0
	var gulp_seen := false
	for i in 60:
		await frames(1)
		cam_dmin = minf(cam_dmin, g.cam.global_position.distance_to(g.dog.global_position))
		gulp_seen = gulp_seen or chn().has("gulp")
		if food.visible:
			near_mouth = minf(near_mouth, food.global_position.distance_to(g.dog.mouth_pos()))
		spin_max = maxf(spin_max, float(chn().get("tail_spin", 0.0)))
		jaw_max = maxf(jaw_max, b.jaw_open)
	var gone: bool = not food.visible and ate == ["Meal"]
	# she walks again
	for i in 40:
		stick(Vector3(0, 0, -1), 0.7)
		await frames(1)
	var walks: bool = g.dog.ground_speed > 1.0
	_release_all()
	await frames(80)
	var steal := {"started": ok_start, "held_frames": held_frames, "held_ms": snappedf(held_frames * 1000.0 / 60.0, 0.1), "pose_still": still_pose, "lens_still": still_cam,
		"to_mouth_m": snappedf(near_mouth, 0.01), "gone": gone, "lunge_m": snappedf(lunge_m, 0.01), "push_in": snappedf(1.0 - cam_dmin / cam_d0, 0.02), "gulp": gulp_seen, "tail_spin": snappedf(spin_max, 0.01), "buzzes": g.dog.buzzes, "walks_after": walks, "null_refused": not g.dog.steal_beat(null)}
	var steal_ok: bool = ok_start and held_frames >= 5 and held_frames <= 8 and still_pose and still_cam and near_mouth < 0.06 and gone and spin_max > 0.6 and g.dog.buzzes == 1 and walks \
		and lunge_m > 0.06 and cam_dmin < cam_d0 * 0.85 and gulp_seen
	food.queue_free()
	# the caught look
	g.dog.set_mood("guilty", 1.0, 4.0)
	var early := {}
	var late_wag := 0.0
	var late_ear := -1.0
	var moved_early := false
	var p0: Vector3 = g.dog.global_position
	for i in 240:
		if i < 30:
			stick(Vector3(0, 0, -1), 1.0)
		else:
			_release_all()
		await frames(1)
		if i == 29:
			moved_early = g.dog.global_position.distance_to(p0) > 0.05
		if i == 20:
			early = {"ear": snappedf(float(chn().get("ear_l", 0.0)), 0.01), "eye_wide": snappedf(float(chn().get("eye_wide", 0.0)), 0.01),
				"tail": snappedf(float(chn().get("tail_height", 0.0)), 0.01), "cower": snappedf(b.get("guilty_w") if b.get("guilty_w") != null else -1.0, 0.01)}
		if i > 240 - 54:
			late_wag = maxf(late_wag, float(chn().get("tail_wag", 0.0)))
			late_ear = maxf(late_ear, float(chn().get("ear_l", -1.0)))
	_release_all()
	fl.queue_free()
	var caught := {"early": early, "late_wag": snappedf(late_wag, 0.01), "late_ear": snappedf(late_ear, 0.01), "moved_in_first_half_s": moved_early}
	var caught_ok: bool = float(early["ear"]) < -0.85 and float(early["eye_wide"]) > 0.8 and float(early["tail"]) < -0.6 and late_wag > 0.4 and late_ear > -0.5 and not moved_early
	return {"pass": steal_ok and caught_ok, "steal": steal, "caught": caught}

## Step 10 (6): dog.nap() then dog.wake_up(): the head lifts, a yawn, a long
## stretch, a shake, she steps out; all under three seconds; and a touch on the
## stick part way through cuts it short at once (she walks off).
func case_wake_up() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(10)
	g.dog.nap()
	await frames(60)
	var asleep := float(chn().get("lie", 0.0))
	var shut := float(chn().get("blink", 0.0))
	var p0: Vector3 = g.dog.global_position
	var sh0: int = g.dog.shakes
	var woke := [0]
	g.dog.woke.connect(func(): woke[0] += 1)
	g.dog.wake_up()
	var seen := {"lift": false, "yawn": 0.0, "stretch": 0.0, "lie_at_1s": -1.0}
	var f := 0
	while f < 240 and woke[0] == 0:
		await frames(1)
		f += 1
		var l := float(chn().get("lie", 0.0))
		if f == 20 and l < 0.95 and l > 0.6:
			seen["lift"] = true
		seen["yawn"] = maxf(seen["yawn"], g.dog.body.jaw_open)
		seen["stretch"] = maxf(seen["stretch"], float(chn().get("bow", 0.0)))
	var secs := f / 60.0
	var woke_first: int = woke[0]
	var stepped: float = Vector2(g.dog.global_position.x - p0.x, g.dog.global_position.z - p0.z).length()
	var shook: bool = g.dog.shakes > sh0
	var up := float(chn().get("lie", 1.0)) < 0.05
	# cut short: asleep again, woken, the stick at 0.6 s
	await place(Vector3(0, Y, 0), 0.0)
	g.dog.nap()
	await frames(30)
	g.dog.wake_up()
	await frames(36)
	var f2 := 0
	while f2 < 30:
		stick(Vector3(0, 0, -1), 0.7)
		await frames(1)
		f2 += 1
		if g.dog.ground_speed > 0.05:
			break
	var cut_short: bool = not g.dog.waking() and f2 <= 2
	_release_all()
	# the stick on a sleeping dog: up and away
	await place(Vector3(0, Y, 0), 0.0)
	g.dog.nap()
	await frames(30)
	var f3 := 0
	while f3 < 30:
		stick(Vector3(0, 0, -1), 0.7)
		await frames(1)
		f3 += 1
		if g.dog.ground_speed > 0.05:
			break
	_release_all()
	fl.queue_free()
	var out := {"asleep_lie": snappedf(asleep, 0.01), "asleep_eyes": snappedf(shut, 0.01), "seconds": snappedf(secs, 0.01), "lift": seen["lift"],
		"yawn_jaw": snappedf(seen["yawn"], 0.01), "stretch": snappedf(seen["stretch"], 0.01), "shook": shook, "stepped_m": snappedf(stepped, 0.01), "up": up,
		"woke": woke_first, "cut_short_frames": f2, "cut_short": cut_short, "stick_on_sleeper_frames": f3}
	out["pass"] = asleep > 0.95 and shut > 0.95 and woke_first == 1 and secs < 3.0 and seen["lift"] and seen["yawn"] > 0.4 and seen["stretch"] > 0.6 \
		and shook and stepped > 0.15 and up and cut_short and f3 <= 2
	return out

## Step 10 (8): at second one of this scene she faces AWAY from the lens: the lens
## is behind her (the flat dot of her nose and the way to the lens under -0.7), her
## head is farther from the lens than her middle, and the head is drawn above and
## beyond her rump on screen (the player sees the back of her head, not her face).
func case_faces_away() -> Dictionary:
	await frames(57)
	var dot := _lens_dot()
	var cp: Vector3 = g.cam.global_position
	var head_d: float = g.dog.body.head.global_position.distance_to(cp)
	var mid_d: float = (g.dog.global_position + Vector3(0, 0.35, 0)).distance_to(cp)
	var cam: Camera3D = g.cam
	var behind: bool = cam.is_position_behind(g.dog.body.head.global_position)
	var ok: bool = dot < -0.7 and head_d > mid_d + 0.15 and not behind
	return {"pass": ok, "lens_dot": snappedf(dot, 0.01), "head_farther_m": snappedf(head_d - mid_d, 0.01)}

## The lens checked on one frame: inside a solid? nearer her middle than LIMIT? inside her?
const CAM_LIMIT := 0.72
func _cam_bad(probe: SphereShape3D) -> Array:
	var cp: Vector3 = g.cam.global_position
	var ss := g.get_world_3d().direct_space_state
	var qp := PhysicsShapeQueryParameters3D.new()
	qp.shape = probe
	qp.transform = Transform3D(Basis(), cp)
	qp.collision_mask = Mk.L_WORLD
	var inside := not ss.intersect_shape(qp, 1).is_empty()
	var mid: Vector3 = g.dog.global_position + Vector3(0, 0.35, 0)
	var f: Vector3 = g.dog.forward()
	var seg := Geometry3D.get_closest_point_to_segment(cp, mid - f * 0.4, mid + f * 0.45)
	return [inside, cp.distance_to(mid), cp.distance_to(seg)]

## Step 10 (4): the lens never in a wall, never in her. She is driven round every
## wall of the room (the living room and the kitchen) at a trot, hugging each wall
## (the stick a little into it), and into each corner: on no frame is the lens
## inside anything, nearer her middle than CAM_LIMIT, or inside her body.
func case_camera_walls() -> Dictionary:
	_face_room()
	var probe := SphereShape3D.new()
	probe.radius = 0.08
	var R = g.room
	var m := 0.55
	# legs: [start, along, into the wall]; the living room then the kitchen, clockwise
	var legs := [
		[Vector3(R.X_MIN + m, 0.02, R.Z_MIN + m), Vector3(1, 0, 0), Vector3(0, 0, -1)],
		[Vector3(-0.5, 0.02, R.Z_MIN + m), Vector3(0, 0, 1), Vector3(1, 0, 0)],
		[Vector3(R.X_MIN + m, 0.02, R.Z_MAX - m), Vector3(1, 0, 0), Vector3(0, 0, 1)],
		[Vector3(R.X_MIN + m, 0.02, R.Z_MAX - m), Vector3(0, 0, -1), Vector3(-1, 0, 0)],
		[Vector3(0.6, 0.02, R.Z_MIN + m), Vector3(1, 0, 0), Vector3(0, 0, -1)],
		[Vector3(R.X_MAX - m, 0.02, R.Z_MIN + m), Vector3(0, 0, 1), Vector3(1, 0, 0)],
		[Vector3(R.X_MAX - m - 0.6, 0.02, R.Z_MAX - m), Vector3(-1, 0, 0), Vector3(0, 0, 1)],   # (brief 140) 0.6 m west: at X_MAX - m her body stood inside the fridge's box and sank through the floor (old dog too)
		[Vector3(0.6, 0.02, R.Z_MAX - m), Vector3(0, 0, -1), Vector3(-1, 0, 0)],
	]
	var frames_n := 0
	var bad_in := 0
	var bad_near := 0
	var bad_her := 0
	var nearest := 99.0
	var worst := []
	var worst_in := []
	var first_near := 99.0
	for lg in legs:
		await place(lg[0], atan2(-lg[1].x, -lg[1].z))
		g.cam.cam_yaw = g.dog.heading
		g.cam.snap()
		await frames(3)
		for i in 150:
			stick((lg[1] as Vector3) + (lg[2] as Vector3) * 0.35, 0.7)
			await frames(1)
			var b := _cam_bad(probe)
			frames_n += 1
			if b[0]:
				bad_in += 1
				if worst_in.size() < 6:
					worst_in.append([legs.find(lg), i, Item._v(g.dog.global_position), Item._v(g.cam.global_position), g.cam.tight_i, snappedf(g.cam.cur_boom, 0.01)])
			if i < 8:
				# the first frames after the test TELEPORTS her into a corner (the lens's snap
				# settling): not a place a player can be in; counted apart, never in a solid
				first_near = minf(first_near, float(b[1]))
				continue
			if float(b[1]) < CAM_LIMIT:
				bad_near += 1
			if float(b[2]) < 0.22:
				bad_her += 1
			if float(b[1]) < nearest:
				nearest = float(b[1])
				worst = [Item._v(g.dog.global_position), Item._v(g.cam.global_position), legs.find(lg), i, g.cam.tight_i, snappedf(g.cam.dodge, 0.01), snappedf(g.cam.cur_boom, 0.01), snappedf(g.cam.rise, 0.01), snappedf(g.cam.perch, 0.01), snappedf(g.cam.verb_back, 0.01)]
		# and straight into the wall ahead, then turn away (the lens must not cut through)
		for i in 40:
			stick(lg[1], 1.0)
			await frames(1)
			var b2 := _cam_bad(probe)
			frames_n += 1
			bad_in += 1 if b2[0] else 0
			if b2[0] and worst_in.size() < 12:
				worst_in.append([legs.find(lg), "into", i, Item._v(g.dog.global_position), Item._v(g.cam.global_position), g.cam.tight_i, snappedf(g.cam.cur_boom, 0.01)])
			bad_near += 1 if float(b2[1]) < CAM_LIMIT else 0
			bad_her += 1 if float(b2[2]) < 0.22 else 0
			nearest = minf(nearest, float(b2[1]))
		_release_all()
	return {"pass": bad_in == 0 and bad_near == 0 and bad_her == 0, "frames": frames_n, "lens_in_solid": bad_in, "nearer_than_limit": bad_near,
		"inside_her": bad_her, "nearest_m": snappedf(nearest, 0.01), "after_teleport_nearest_m": snappedf(first_near, 0.01), "worst": worst, "in_solid_at": worst_in}

## Step 10 (4): cam.frame_two(a, b, s) frames two characters (the "Tut tut"): both
## whole in the picture, the lens in no wall; then the hand back is a glide with no
## jerk (the turn of the view per frame stays small) and she is seen from behind
## again. And the look-ahead: at a trot the aim leads where she goes.
func case_frame_two() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	var gs: GreeterStub = preload("res://scripts/greeter_stub.gd").new()
	gs.name = "Lady"
	g.add_child(gs)
	gs.global_position = Vector3(1.6, Y, -1.4)
	await frames(3)
	var cam: Camera3D = g.cam
	g.cam.frame_two(gs, g.dog, 2.0)
	var both := 0
	var seen := 0
	var max_turn := 0.0
	var b0: Basis = cam.global_transform.basis
	var vp := Rect2(Vector2.ZERO, Vector2(g.get_viewport().get_visible_rect().size))
	for i in 120:
		await frames(1)
		var bb: Basis = cam.global_transform.basis
		max_turn = maxf(max_turn, (b0.get_rotation_quaternion().angle_to(bb.get_rotation_quaternion())))
		b0 = bb
		if i > 40:
			seen += 1
			var ph: Vector3 = gs.greet_spot()
			var pd: Vector3 = g.dog.body.head.global_position
			if not cam.is_position_behind(ph) and not cam.is_position_behind(pd) and vp.has_point(cam.unproject_position(ph)) and vp.has_point(cam.unproject_position(pd)) \
				and vp.has_point(cam.unproject_position(g.dog.global_position)) and vp.has_point(cam.unproject_position(gs.global_position)):
				both += 1
	var during_on: bool = g.cam.two_shot_on()
	var back_turn := 0.0
	for i in 70:
		await frames(1)
		var bb2: Basis = cam.global_transform.basis
		back_turn = maxf(back_turn, b0.get_rotation_quaternion().angle_to(bb2.get_rotation_quaternion()))
		b0 = bb2
	var after_dot := _lens_dot()
	gs.queue_free()
	# the look-ahead at a trot
	await place(Vector3(0, Y, 0), 0.0)
	for i in 80:
		stick(Vector3(0, 0, -1), 0.7)
		await frames(1)
	var ahead: float = g.cam.ahead.length()
	_release_all()
	for i in 90:
		await frames(1)
	var ahead_still: float = g.cam.ahead.length()
	fl.queue_free()
	var out := {"both_in_frame": [both, seen], "max_turn_per_frame_deg": snappedf(rad_to_deg(max_turn), 0.1), "back_turn_per_frame_deg": snappedf(rad_to_deg(back_turn), 0.1),
		"ended": not g.cam.two_shot_on(), "after_lens_dot": snappedf(after_dot, 0.01), "ahead_trot_m": snappedf(ahead, 0.01), "ahead_still_m": snappedf(ahead_still, 0.01)}
	out["pass"] = both == seen and rad_to_deg(max_turn) < 6.0 and rad_to_deg(back_turn) < 6.0 and not g.cam.two_shot_on() and after_dot < -0.5 and ahead > 0.4 and ahead_still < 0.1
	return out

## Step 10 (7b): her body must not hide the person at a hand-over. A person who
## answers her hello by holding a biscuit to her mouth (the CAST lane's signal
## offers(what, at)): she takes it (eyes on it, nose up, the jaw closes on it, a
## gulp) and the lens swings round to her side for it (at least 0.7 rad), so both
## show; then back behind her. A crust held out for take_from() swings it too.
func case_hand_two_shot() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	var sc := GDScript.new()
	sc.source_code = "extends Node3D\nsignal offers(what: String, at: Vector3)\nvar told := 0\nfunc _ready():\n\tadd_to_group(\"greetable\")\nfunc hello_kind():\n\treturn \"pat\"\nfunc greet_spot():\n\treturn global_position + Vector3(0, 0.9, 0)\nfunc on_dog_hello(d):\n\ttold += 1\n"
	sc.reload()
	var p: Node3D = Node3D.new()
	p.set_script(sc)
	p.name = "Hand"
	g.add_child(p)
	p.global_position = Vector3(0, Y, -1.3)
	await frames(3)
	var said: bool = g.dog.say_hello()
	await frames(20)
	var mouth: Vector3 = g.dog.mouth_pos() + Vector3(0, 0.05, -0.15)
	p.emit_signal("offers", "biscuit", mouth)
	var round_max := 0.0
	var jaw_max := 0.0
	var eat_happy := 0.0
	for i in 110:
		await frames(1)
		round_max = maxf(round_max, absf(wrapf(g.cam.cam_yaw - g.dog.heading, -PI, PI)))
		jaw_max = maxf(jaw_max, g.dog.body.jaw_open)
		eat_happy = maxf(eat_happy, float(chn().get("eye_happy", 0.0)))
	var treats: int = g.dog.treats
	for i in 300:
		await frames(1)
	var back_dot := _lens_dot()
	p.queue_free()
	fl.queue_free()
	var out := {"said": said, "treats": treats, "jaw_max": snappedf(jaw_max, 0.01), "happy": snappedf(eat_happy, 0.01), "round_rad": snappedf(round_max, 0.01), "back_behind_dot": snappedf(back_dot, 0.01)}
	out["pass"] = said and treats == 1 and jaw_max > 0.2 and eat_happy > 0.9 and round_max > 0.7 and back_dot < -0.7
	return out

## Step 10 (9): her scripts' share of a frame on this box (headless, one core of a
## shared 2-core machine): 600 frames of trotting, turning, a run and a skid with
## dust; microseconds a frame for the brain (dog.gd without the body and dust), the
## body's animate, the dust, the camera; and what a phone four times slower pays.
## The rule: the four together under 2 ms here (8 ms on that phone, half a 60 Hz
## frame) . The numbers are printed as PROF_TABLE.
func case_frame_share() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(20)
	g.dog.prof = {}
	g.dog.prof_on = true
	for i in 600:
		var a := float(i) * 0.02
		var run := (i / 150) % 2 == 1
		if run:
			Input.action_press("sprint")
		else:
			Input.action_release("sprint")
		stick(Vector3(sin(a * (2.5 if i % 150 < 120 else 9.0)), 0, -cos(a * (2.5 if i % 150 < 120 else 9.0))), 0.8)
		await frames(1)
	_release_all()
	g.dog.prof_on = false
	fl.queue_free()
	var P: Dictionary = g.dog.prof
	var per := {}
	for k in P:
		per[k] = float(P[k][0]) / maxf(1.0, float(P[k][1]))
	var brain: float = float(per.get("dog", 0.0)) - float(per.get("body", 0.0)) - float(per.get("dust", 0.0))
	var tab := {"brain_us": snappedf(brain, 0.1), "body_us": snappedf(float(per.get("body", 0.0)), 0.1), "dust_us": snappedf(float(per.get("dust", 0.0)), 0.1),
		"camera_us": snappedf(float(per.get("camera", 0.0)), 0.1)}
	var total: float = brain + float(per.get("body", 0.0)) + float(per.get("dust", 0.0)) + float(per.get("camera", 0.0))
	tab["total_us"] = snappedf(total, 0.1)
	tab["phone_x4_ms"] = snappedf(total * 4.0 / 1000.0, 0.01)
	tab["share_of_16_7ms_on_that_phone"] = snappedf(total * 4.0 / 16667.0, 0.001)
	tab["frames"] = int(P.get("dog", [0, 0])[1])
	print("PROF_TABLE " + JSON.stringify(tab))
	tab["pass"] = total > 0.0 and total < 2000.0
	return tab

## Brief 136, THE BEAT LENS: the old lady performs "Tut tut" at the dog and the STORY lane's own
## call (frame_two(lady, dog, 4)) takes the beat lens. While it holds (after its 0.4 s ease in):
## her head at least 45 px tall at 844 x 390, her head and the dog's both inside the frame, the
## lens between 1.3 and 2.6 m from them; a wall on one side: the lens takes the other side and is
## never inside it; the turn of the view per frame stays small (eased); it ends with her beat and
## is behind the dog again within 0.3 s and a little more. A second beat: a push of the stick
## ends it at once. In a place's first 20 s it declines (the chase lens stays).
func case_beat_lens() -> Dictionary:
	var VP := Vector2(844, 390)
	var Y := -49.98
	# a wall 1.1 m to the dog's right, 4 m long: the lens must take the other side
	var fl := _far_floor([[Vector3(0.3, 3.0, 4.0), Vector3(1.25, -48.5, -0.4)]])
	await place(Vector3(0, Y, 0), 0.0)
	await frames(30)
	var cam: Camera3D = g.cam
	cam.place_t = 30.0
	cam.beat_vp = VP
	var lady: CastPerson = CastResidents.make("old_lady")
	g.add_child(lady)
	var f: Vector3 = g.dog.forward()
	lady.global_position = g.dog.global_position + f * 0.85
	lady.look_at(Vector3(g.dog.global_position.x, lady.global_position.y, g.dog.global_position.z), Vector3.UP)    # a cast person faces -Z
	await frames(10)
	var old_px := _beat_head_px(lady, VP)
	var played := lady.perform("tut_tut", g.dog)
	cam.frame_two(lady, g.dog, 4.0)
	var beat_taken: bool = cam.beat_on()
	var n := 0
	var ok_head := 0
	var ok_both := 0
	var min_px := 999.0
	var max_px := 0.0
	var min_d := 9.0
	var max_d := 0.0
	var in_wall := 0
	var max_turn := 0.0
	var b0: Basis = cam.global_transform.basis
	var frames_on := 0
	var face_on := 0
	var low_at := []
	for i in 300:
		await frames(1)
		var bb: Basis = cam.global_transform.basis
		max_turn = maxf(max_turn, b0.get_rotation_quaternion().angle_to(bb.get_rotation_quaternion()))
		b0 = bb
		if cam.global_position.x > 1.08 and absf(cam.global_position.z + 0.4) < 2.1:
			in_wall += 1
		if not cam.beat_on():
			break
		frames_on += 1
		if frames_on < 30:
			continue
		n += 1
		var hp := _beat_head_px(lady, VP)
		min_px = minf(min_px, hp)
		max_px = maxf(max_px, hp)
		if hp >= 45.0:
			ok_head += 1
		elif low_at.size() < 14:
			low_at.append([frames_on, snappedf(hp, 0.1), cam.beat_lens.get("dist_m"), cam.beat_lens.get("free_m"), snappedf(cam.global_position.distance_to(lady.global_transform * lady.bone_global("head").origin), 0.01)])
		var top: Vector3 = lady.frame_points()[0]
		var dh: Vector3 = g.dog.body.head.global_position
		var r := Rect2(Vector2.ZERO, VP)
		if not cam.is_position_behind(top) and not cam.is_position_behind(dh) and r.has_point(Dog.project(cam, VP, top)) and r.has_point(Dog.project(cam, VP, dh)):
			ok_both += 1
		# her FACE toward the lens (a cast person faces -Z): not her back
		var lf: Vector3 = -lady.global_transform.basis.z
		var tc: Vector3 = cam.global_position - lady.global_position
		if Vector2(lf.x, lf.z).normalized().dot(Vector2(tc.x, tc.z).normalized()) > 0.0:
			face_on += 1
		var mid: Vector3 = (top + g.dog.global_position) * 0.5
		var dd := Vector2(cam.global_position.x - mid.x, cam.global_position.z - mid.z).length()
		min_d = minf(min_d, dd)
		max_d = maxf(max_d, dd)
	var ended_by := str(cam.beat_lens.get("ended_by", ""))
	var back_turn := 0.0
	for i in 22:
		await frames(1)
		var bb2: Basis = cam.global_transform.basis
		back_turn = maxf(back_turn, b0.get_rotation_quaternion().angle_to(bb2.get_rotation_quaternion()))
		b0 = bb2
	var behind_after := _lens_dot()
	# a second beat: the stick ends it at once
	await frames(30)
	lady.perform("tut_tut", g.dog)
	cam.frame_two(lady, g.dog, 4.0)
	await frames(40)
	var on_before_stick: bool = cam.beat_on()
	stick(-f, 0.8)
	await frames(2)
	var stick_ended: bool = not cam.beat_on() and str(cam.beat_lens.get("ended_by", "")) == "stick"
	_release_all()
	await frames(40)
	# the two apart (the story moved her off, she went out of a window): the chase lens again
	lady.perform("tut_tut", g.dog)
	cam.frame_two(lady, g.dog, 4.0)
	await frames(30)
	await place(Vector3(0, Y, 4.5), 0.0)
	await frames(4)
	var apart_ended: bool = not cam.beat_on() and str(cam.beat_lens.get("ended_by", "")) == "apart"
	await place(Vector3(0, Y, 0), 0.0)
	await frames(40)
	# a place's first 20 s: declined
	cam.place_t = 3.0
	lady.perform("tut_tut", g.dog)
	cam.frame_two(lady, g.dog, 4.0)
	var calm_declined: bool = not cam.beat_on()
	cam.end_two()
	await frames(10)
	cam.place_t = 30.0
	cam.beat_vp = Vector2.ZERO
	lady.queue_free()
	fl.queue_free()
	await frames(2)
	var out := {"performed": played, "beat_taken": beat_taken, "frames_held": frames_on, "ended_by": ended_by,
		"head_px_chase_before": snappedf(old_px, 0.1), "head_px_min": snappedf(min_px, 0.1), "head_px_max": snappedf(max_px, 0.1),
		"head_45": [ok_head, n], "both_heads_in": [ok_both, n], "dist_m": [snappedf(min_d, 0.01), snappedf(max_d, 0.01)],
		"lens_in_wall_frames": in_wall, "max_turn_per_frame_deg": snappedf(rad_to_deg(max_turn), 0.1),
		"back_turn_per_frame_deg": snappedf(rad_to_deg(back_turn), 0.1), "behind_after_0.37s": snappedf(behind_after, 0.01),
		"stick_ends_at_once": stick_ended, "on_before_stick": on_before_stick, "first_20s_declined": calm_declined, "apart_ends": apart_ended, "her_face_to_lens": [face_on, n], "low_at": low_at}
	out["pass"] = played and beat_taken and n > 120 and ok_head == n and ok_both == n and in_wall == 0 and ended_by in ["beat", "time"] \
		and rad_to_deg(max_turn) < 8.0 and behind_after < -0.5 and on_before_stick and stick_ended and calm_declined and apart_ended and face_on == n
	return out

## Her head's height on a 844 x 390 screen through the live lens (twice the half-height `hr`).
func _beat_head_px(p: CastPerson, vp: Vector2) -> float:
	var c: Vector3 = p.global_transform * p.bone_global("head").origin
	var depth: float = -(g.cam.global_transform.affine_inverse() * c).z
	if depth <= 0.01:
		return 0.0
	return 2.0 * p.hr * vp.y / (2.0 * depth * tan(deg_to_rad(float(g.cam.fov)) * 0.5))

## Brief 136 (asked by KINDS): her paw's hello to ANOTHER DOG is a dog-sized two-shot from the side that
## holds until the other dog's circle and bow end (2.2 s + 1.2 s here, past the 2.4 s it asks), both whole
## dogs in the 844 x 390 frame, the lens never under 0.45 m off the ground nor nearer than 0.9 m to either
## dog; then back behind her. The same beside an old dog LYING down (its head 0.2 m up). And the goal
## strip's switch: `ui.goals_visible = false` draws no strip.
func case_dog_hello_held() -> Dictionary:
	var VP := Vector2(844, 390)
	var fl := _far_floor()
	var Y := -49.98
	var sc := GDScript.new()
	sc.source_code = "extends Node3D\nvar state := \"stand\"\nvar state_t := 0.0\nvar greet_t := 0.0\nvar lying := false\nvar head: Node3D\nfunc _ready():\n\tadd_to_group(\"greetable\")\n\tadd_to_group(\"town_dog\")\n\thead = Node3D.new()\n\tadd_child(head)\n\thead.position = Vector3(0, 0.2, -0.45) if lying else Vector3(0, 0.5, -0.38)\nfunc hello_kind():\n\treturn \"play\"\nfunc greet_spot():\n\treturn head.global_position\nfunc on_dog_hello(d):\n\tgreet_t = 9.0\n\tstate = \"circle\"\n\tstate_t = 2.2\nfunc _physics_process(dt):\n\tgreet_t = maxf(0.0, greet_t - dt)\n\tstate_t -= dt\n\tif state == \"circle\" and state_t <= 0.0:\n\t\tstate = \"thump\" if lying else \"bow\"\n\t\tstate_t = 1.2\n\telif (state == \"bow\" or state == \"thump\") and state_t <= 0.0:\n\t\tstate = \"run\"\n"
	sc.reload()
	var out := {}
	var ok := true
	for lying in [false, true]:
		await place(Vector3(0, Y, 0), 0.0)
		await frames(40)
		g.cam.beat_vp = VP
		var o: Node3D = Node3D.new()
		o.set_script(sc)
		o.set("lying", lying)
		g.add_child(o)
		var f: Vector3 = g.dog.forward()
		o.global_position = g.dog.global_position + f * 1.0 + Vector3(0.15, 0, 0)
		o.look_at(g.dog.global_position, Vector3.UP)
		await frames(6)
		g.dog.say_hello()
		await frames(1)
		var started: bool = g.cam.two_shot_on()
		var on_f := 0
		var n := 0
		var both := 0
		var low := 9.0
		var near := 9.0
		var ended_state := ""
		for i in 420:
			await frames(1)
			if not g.cam.two_shot_on():
				ended_state = str(o.get("state"))
				break
			on_f += 1
			if on_f < 36:
				continue
			n += 1
			var cam: Camera3D = g.cam
			low = minf(low, cam.global_position.y - maxf(g.dog.global_position.y, o.global_position.y))
			for p in [g.dog.global_position, o.global_position]:
				near = minf(near, Vector2(cam.global_position.x - p.x, cam.global_position.z - p.z).length())
			var r := Rect2(Vector2.ZERO, VP)
			var inside := true
			for p in [g.dog.body.head.global_position, g.dog.global_position, (o.get("head") as Node3D).global_position, o.global_position]:
				if cam.is_position_behind(p) or not r.has_point(Dog.project(cam, VP, p)):
					inside = false
			if inside:
				both += 1
		for i in 60:
			await frames(1)
		var behind := _lens_dot()
		var key := "lying" if lying else "standing"
		out[key] = {"started": started, "held_s": snappedf(on_f / 60.0, 0.01), "ended_in": ended_state, "both_whole": [both, n],
			"lens_low_m": snappedf(low, 0.01), "lens_nearest_m": snappedf(near, 0.01), "behind_after": snappedf(behind, 0.01)}
		ok = ok and started and on_f / 60.0 > 3.3 and on_f / 60.0 < 4.2 and ended_state == "run" and both == n and n > 100 \
			and low >= 0.44 and near >= 0.88 and behind < -0.5
		g.cam.beat_vp = Vector2.ZERO
		o.queue_free()
		await frames(2)
	# the goal strip's switch
	g.ui.goals_visible = false
	var d0: int = g.ui.goals_drawn
	for i in 6:
		g.ui.canvas.queue_redraw()
		await frames(1)
	var tris_off: int = g.ui.goals_drawn - d0
	g.ui.goals_visible = true
	d0 = g.ui.goals_drawn
	for i in 6:
		g.ui.canvas.queue_redraw()
		await frames(1)
	var tris_on: int = g.ui.goals_drawn - d0
	out["goal_strip_drawn_off_on"] = [tris_off, tris_on]
	ok = ok and tris_off == 0 and tris_on > 0
	fl.queue_free()
	out["pass"] = ok
	return out

## Brief 136 (asked by WORLD): asleep, she BREATHES: over 12 s of a nap the top of her back rises and
## falls at least 2 cm (at least 3 px seen from two metres at 844 x 390), about 19 breaths a minute;
## an ear twitches at least once; a paw runs in a dream at least once; she stays lying with her eyes
## shut all the while; the stick still wakes her at once.
func case_asleep_breathes() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(20)
	g.dog.nap()
	var lo := 9.0
	var hi := -9.0
	var wide := 0.0
	var tops := 0
	var last := 0.0
	var rising := false
	var ears := 0
	var dream := 0.0
	var lie_min := 9.0
	var blink_min := 9.0
	var paw_swing := 0.0
	var hip0 := 9.0
	var hip1 := -9.0
	for i in 720:
		await frames(1)
		var sh: Vector3 = g.dog.body.breath_shift()
		var side: Vector3 = g.dog.body.breath_shift(Vector3(0.13, 0.33, -0.05))
		lo = minf(lo, sh.y)
		hi = maxf(hi, sh.y)
		wide = maxf(wide, side.x)
		var b := float(g.dog.channels.get("breath", 0.0))
		if rising and b < last:
			tops += 1
		rising = b > last
		last = b
		dream = maxf(dream, float(g.dog.channels.get("dream_run", 0.0)))
		lie_min = minf(lie_min, float(g.dog.channels.get("lie", 0.0)))
		blink_min = minf(blink_min, float(g.dog.channels.get("blink", 0.0)))
		var l0 = g.dog.body.get("_leg")
		if l0 is Array:
			hip0 = minf(hip0, (l0[0] as Vector3).x)
			hip1 = maxf(hip1, (l0[0] as Vector3).x)
	ears = int(g.dog.nap_twitches)
	var px_per_m := 390.0 / (2.0 * tan(deg_to_rad(58.0) * 0.5) * 2.0)
	# the stick wakes her at once
	stick(Vector3(0, 0, -1), 0.8)
	await frames(3)
	var woke: bool = not g.dog.napping
	_release_all()
	await frames(30)
	fl.queue_free()
	var rise := hi - lo
	var out := {"back_rise_m": snappedf(rise, 0.001), "back_rise_px_at_2m": snappedf(rise * px_per_m, 0.1), "flank_out_m": snappedf(wide, 0.001),
		"breaths_in_12s": tops, "ear_twitches": ears, "dreams": int(g.dog.nap_dreams), "dream_max": snappedf(dream, 0.01),
		"hip0_swing_rad": snappedf(hip1 - hip0, 0.01), "lie_min": lie_min, "eyes_shut_min": blink_min, "stick_wakes": woke}
	out["pass"] = rise >= 0.02 and rise * px_per_m >= 3.0 and tops >= 3 and tops <= 5 and ears >= 1 and dream > 0.9 and lie_min >= 1.0 and blink_min >= 1.0 and woke and hip1 - hip0 > 0.4
	return out

## Brief 136 (asked by WORLD): dust that BELONGS TO THE HOUR. The same pavement puff at midday, at night
## out of any pool, and at night at the foot of a lamp (group lamp, on, warm, reach 5 m): at night it is
## at most a third as bright as at midday (no white blob); in the pool it is at least twice as bright as
## out of it and warm (red over blue); the part of day fades in over its seconds; still ONE MultiMesh.
func case_dust_by_hour() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	await place(Vector3(0, Y, 0), 0.0)
	await frames(10)
	var du: DogDust = g.dog.dust
	var lamp := Marker3D.new()
	lamp.add_to_group("lamp")
	lamp.set_meta("colour", Color(1.0, 0.82, 0.5))
	lamp.set_meta("reach", 5.0)
	lamp.set_meta("on", false)
	g.add_child(lamp)
	lamp.global_position = Vector3(6.0, Y + 4.0, 0.0)
	var col: Color = DogDust.GROUND["pavement"]
	var res := {}
	for shot in [["midday", Vector3(0, Y, 0), false], ["night", Vector3(0, Y, 0), true], ["night_pool", Vector3(5.6, Y, 0.3), true], ["evening", Vector3(0, Y, 0), true]]:
		var pt: String = shot[0].split("_")[0]
		lamp.set_meta("on", shot[2])
		du.on_day_part(pt, 0.0)
		du.ps.clear()
		du.puff(shot[1], Vector3.ZERO, 0.2, col, 0.9, 0.0)
		du.tick(0.05)
		var c: Color = du.ps[0][5]          # the colour the quad is drawn in (headless has no instance buffer to read)
		res[shot[0]] = [snappedf(c.r, 0.01), snappedf(c.g, 0.01), snappedf(c.b, 0.01), snappedf(c.get_luminance(), 0.01)]
	# the fade: from night to morning over 2 s, half way it is between
	du.on_day_part("night", 0.0)
	du.on_day_part("morning", 2.0)
	du.tick(1.0)
	var half: float = du.light_now.get_luminance()
	du.on_day_part("midday", 0.0)
	lamp.queue_free()
	var mmi := 0
	for n in g.dog.find_children("*", "MultiMeshInstance3D", true, false):
		mmi += 1
	fl.queue_free()
	var mid: float = res["midday"][3]
	var night: float = res["night"][3]
	var pool: float = res["night_pool"][3]
	var out := {"pavement_puff_rgbl": res, "fade_half_lum": snappedf(half, 0.01), "dust_multimeshes": mmi}
	out["pass"] = night <= mid / 3.0 and pool >= night * 2.0 and float(res["night_pool"][0]) > float(res["night_pool"][2]) * 1.2 \
		and half > night and half < 0.9 and mmi == 1 and res["evening"][3] < mid and res["evening"][3] > night
	return out

## Brief 136 (5), what a stranger could not name from behind: (a) CAUGHT: with the lens behind and a
## little to her left, her head turns at least 0.5 rad toward the lens and the paw she lifts is the
## LEFT front one; to her right: the right one; (b) THE GULP: the throat swells at least 1.5 x its girth
## and a lick of the lips follows; (c) THE LEAN: in a turn at a trot the head leads INTO the turn (at
## least 0.2 rad of yaw that way) while the tail streams OUT (its segments' yaw summed at least 0.35 rad
## the other way) and the body rolls in.
func case_seen_from_behind() -> Dictionary:
	var fl := _far_floor()
	var Y := -49.98
	var b = g.dog.body
	var out := {}
	var ok := true
	for side in [-1.0, 1.0]:
		await place(Vector3(0, Y, 0), 0.0)
		await frames(20)
		g.cam.shot = {"yaw_off": 0.35 * side, "boom": 2.0, "h": 0.6, "look_h": 0.3}
		await frames(3)
		g.dog.set_mood("guilty", 1.0, 4.0)
		var turn := 0.0
		var lifted := -1
		for i in 70:
			await frames(1)
			turn = maxf(turn, -b.head.rotation.y * side)
			var l: Array = b._leg
			if i == 60:
				lifted = 0 if (l[0] as Vector3).y < -1.5 else (1 if (l[1] as Vector3).y < -1.5 else -1)
		g.cam.shot = null
		g.dog.set_mood("", 1.0, 0.0)
		var want := 1 if side > 0.0 else 0
		out["caught_lens_" + ("right" if side > 0.0 else "left")] = {"side_said": g.dog.channels.get("caught_side", 0.0), "head_turn_rad": snappedf(turn, 0.01), "paw_lifted": lifted}
		ok = ok and turn >= 0.5 and lifted == want
		await frames(30)
	# the gulp and the lick
	await place(Vector3(0, Y, 0), 0.0)
	await frames(20)
	var food := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(0.14, 0.05, 0.1)
	food.mesh = bm
	g.add_child(food)
	food.global_position = Vector3(0, Y + 0.45, -0.75)
	g.dog.steal_beat(food)
	var girth := 1.0
	var lick := 0.0
	var tongue_out := 0.0
	for i in 150:
		await frames(1)
		var nl = b._bone_local.get(b.B["neck"], null)
		if nl is Transform3D:
			girth = maxf(girth, (nl as Transform3D).basis.get_scale().x)
		lick = maxf(lick, float(g.dog.channels.get("lick", 0.0)))
		var tl = b._bone_local.get(b.B["tongue"], null)
		if tl is Transform3D:
			tongue_out = maxf(tongue_out, -(tl as Transform3D).origin.z)
	out["gulp"] = {"throat_girth_x": snappedf(girth, 0.01), "lick_max": snappedf(lick, 0.01), "tongue_out_m": snappedf(tongue_out, 0.003)}
	ok = ok and girth >= 1.5 and lick > 0.9 and tongue_out > 0.03
	food.queue_free()
	await frames(60)
	# the lean: a trot, then a hard turn to her right
	await place(Vector3(0, Y, 0), 0.0)
	await frames(20)
	for i in 70:
		stick(Vector3(0, 0, -1), 1.0)
		await frames(1)
	var lead := 0.0
	var stream := 0.0
	var roll := 0.0
	var lean_max := 0.0
	for i in 50:
		stick(Vector3(1, 0, 0), 1.0)
		await frames(1)
		var lsg := signf(b.lean_now)
		if absf(b.lean_now) < 0.15:
			continue
		lean_max = maxf(lean_max, absf(b.lean_now))
		lead = maxf(lead, b.head.rotation.y * lsg)
		var ty := 0.0
		for tn in b.tail:
			ty += (tn as Node3D).basis.get_euler().y
		stream = maxf(stream, ty * lsg)
		roll = maxf(roll, b.model.rotation.z * lsg)
	_release_all()
	await frames(40)
	fl.queue_free()
	out["lean"] = {"lean_max": snappedf(lean_max, 0.01), "head_into_rad": snappedf(lead, 0.01), "tail_out_rad": snappedf(stream, 0.01), "roll_in_rad": snappedf(roll, 0.01)}
	ok = ok and lead >= 0.2 and stream >= 0.35 and roll > 0.1
	out["pass"] = ok
	return out


## Brief 140 FADE DOES NOT STOP THE LENS: a MeshInstance3D in the group "cam_fade" (a post 1.4 m tall, the way
## the TOWN and STORY lanes add a rose bush or a gate) stood between the lens and the dog fades (transparency
## past 0.5 inside half a second), and the lens step goes on: an orbit of the lens (0.6 rad) moves it at least
## 0.4 m in half a second, and the post fades back when it no longer stands between.
func case_fade_mesh() -> Dictionary:
	_face_room()
	await place(Vector3(0.5, 0.02, 0.0), PI * 0.5)
	g.cam.cam_yaw = g.dog.heading
	g.cam.snap()
	await frames(20)
	var cp: Vector3 = g.cam.global_position
	var dp: Vector3 = g.dog.global_position + Vector3(0, 0.35, 0)
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(0.12, 1.4, 0.12)
	mi.mesh = bm
	g.add_child(mi)
	var mid := cp.lerp(dp, 0.5)
	mi.global_position = Vector3(mid.x, 0.7, mid.z)
	mi.add_to_group("cam_fade")
	await frames(30)
	var faded := mi.transparency
	var c0: Vector3 = g.cam.global_position
	g.cam.orbit(0.6, 0.0)
	await frames(30)
	var moved: float = g.cam.global_position.distance_to(c0)
	await frames(60)
	var after := mi.transparency
	var between_after := AABB(mi.global_position - bm.size * 0.5, bm.size).grow(0.05).intersects_segment(g.cam.global_position, g.dog.global_position + Vector3(0, 0.35, 0)) != null
	mi.queue_free()
	return {"pass": faded >= 0.5 and moved >= 0.4 and (between_after or after < faded), "faded": snappedf(faded, 0.01),
		"lens_moved_m": snappedf(moved, 0.01), "after": snappedf(after, 0.01), "still_between": between_after}
