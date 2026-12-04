extends Node
## Headless rule tests for sniff vision, run by test/snout-rules.mjs:
##   godot --headless --fixed-fps 60 --path <proj> res://snout/test/snout_test.tscn
## Each case gets a fresh garden and drives it through real input actions
## (InputEventAction for the sniff and main buttons, action strengths for the
## stick), reading the game back through the bridge's own handlers.
## Prints one "RESULT {json}" line per case and "DONE" at the end.

const GARDEN := preload("res://snout/garden.tscn")
var g: Node3D
var only = ""

func _ready() -> void:
	get_tree().create_timer(200.0, true, false, true).timeout.connect(func():
		print("RESULT " + JSON.stringify({"case": "watchdog", "pass": false}))
		print("DONE")
		get_tree().quit(2))
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
	InputSetup.ensure()
	await get_tree().process_frame
	if only == "census":
		await _fresh()
		print("CENSUS " + JSON.stringify(q("census")))
		act("snout", true)
		await frames(60)
		print("CENSUS_FP " + JSON.stringify(q("census")))
		get_tree().quit()
		return
	var cases = ["camera_states", "tap_to_stay", "fp_walk", "ribbons", "follow_food", "sausage", "decoy_bucket", "bone", "glove", "ten_seconds", "sound"]
	for c in cases:
		if only != "" and only.split(",").find(c) < 0:
			continue
		await _fresh()
		var r: Dictionary = await call("case_" + c)
		r["case"] = c
		print("RESULT " + JSON.stringify(r))
	print("DONE")
	get_tree().quit()

func _fresh() -> void:
	_release_all()
	if g:
		g.queue_free()
		await get_tree().process_frame
	g = GARDEN.instantiate()
	add_child(g)
	await frames(3)

func frames(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func q(cmd: String, arg = null):
	return Bridge._handlers[cmd].call(arg)

func act(name: String, pressed: bool) -> void:
	var e = InputEventAction.new()
	e.action = name
	e.pressed = pressed
	Input.parse_input_event(e)

func tap(name: String) -> void:
	act(name, true)
	await frames(1)
	act(name, false)
	await frames(1)

## Hold the sniff button for real time ms (tap or hold is decided by time).
func hold_snout(ms: int) -> void:
	act("snout", true)
	await frames(2)
	OS.delay_msec(ms)
	await frames(1)

func _release_all() -> void:
	for a in ["move_left", "move_right", "move_forward", "move_back", "sprint"]:
		Input.action_release(a)

## First person steering by the stick: turn toward target, walk when facing it.
func steer_fp(target: Vector3, fwd := 1.0) -> float:
	var d = target - g.dog.global_position
	d.y = 0
	var want = atan2(-d.x, -d.z)
	var delta = wrapf(want - g.dog.heading, -PI, PI)
	var turn = clampf(-delta * 3.0, -1.0, 1.0)
	_release_all()
	if turn > 0.05:
		Input.action_press("move_right", turn)
	elif turn < -0.05:
		Input.action_press("move_left", -turn)
	Input.action_press("move_forward", fwd if absf(delta) < 0.5 else 0.15)
	return d.length()

## Third person steering, relative to the follow camera, as a thumb does.
func steer_tp(target: Vector3, mag := 1.0) -> float:
	var d = target - g.dog.global_position
	d.y = 0
	var cy: float = g.cam.cam_yaw
	var fwd = Vector3(-sin(cy), 0, -cos(cy))
	var right = Vector3(cos(cy), 0, -sin(cy))
	var n = d.normalized()
	var vx = n.dot(right) * mag
	var vy = -n.dot(fwd) * mag
	_release_all()
	if vx > 0: Input.action_press("move_right", vx)
	else: Input.action_press("move_left", -vx)
	if vy > 0: Input.action_press("move_back", vy)
	else: Input.action_press("move_forward", -vy)
	return d.length()

func drive_tp(target: Vector3, tol := 0.3, max_f := 900) -> bool:
	for i in max_f:
		if steer_tp(target, 1.0 if (target - g.dog.global_position).length() > 1.0 else 0.5) < tol:
			_release_all()
			await frames(20)
			return true
		await frames(1)
	_release_all()
	return false

## Walk a ribbon in sniff vision from its old end to its source.
func follow_ribbon(name: String, max_f := 1400) -> Dictionary:
	var r = g.ribbons[name]
	var trace = []
	for i in max_f:
		var n: Vector3 = g.nose_pos()
		var ns: Array = g.scent.nearest(r, n)
		var idx = 0
		var best = 1e9
		for j in r.pts.size():
			var dd = Vector2(r.pts[j].x - n.x, r.pts[j].z - n.z).length()
			if dd < best:
				best = dd
				idx = j
		var tgt: Vector3 = r.pts[maxi(idx - 5, 0)]
		if idx <= 5:
			tgt = r.source
		steer_fp(tgt, 1.0)
		if i % 20 == 0:
			trace.append([snappedf(g.strength[name], 0.01), snappedf(g.scent.bright[name], 0.01), snappedf(g.sniff_rate, 0.01), snappedf(ns[1], 0.01)])
		await frames(1)
		if g.point_kind != "":
			break
	_release_all()
	return {"trace": trace, "point": g.point_kind}

func start_on(at: Vector3, yaw: float) -> void:
	q("debug", {"dog": [at.x, 0.02, at.z], "yaw": yaw})
	await frames(10)

func yaw_to(from: Vector3, to: Vector3) -> float:
	var d = to - from
	return atan2(-d.x, -d.z)

# ------------------------------------------------------------------ cases
func case_camera_states() -> Dictionary:
	await frames(30)
	var c0: Dictionary = q("state")["cam"]
	var same0: bool = g.scam.global_position.distance_to(g.cam.global_position) < 0.001 and absf(g.scam.fov - g.cam.fov) < 0.01
	g.scam.glide_log.clear()
	act("snout", true)
	var f_in = 0
	for i in 120:
		await frames(1)
		f_in += 1
		if g.scam.k >= 1.0:
			break
	var log_in: Array = g.scam.glide_log.duplicate()
	var eye: Vector3 = g.scam.global_position
	var dogp: Vector3 = g.dog.global_position
	var vs: Vector2 = g.get_viewport().get_visible_rect().size
	var hfov = rad_to_deg(2.0 * atan(tan(deg_to_rad(g.scam.fov) * 0.5) * vs.x / vs.y)) if g.scam.keep_aspect == Camera3D.KEEP_HEIGHT else g.scam.fov
	var fwd_off = (eye - dogp).dot(g.dog.forward())
	var muz: bool = g.scam.muzzle.visible
	var body_hidden: bool = not g.dog.body.visible
	OS.delay_msec(320)
	act("snout", false)
	g.scam.glide_log.clear()
	var f_out = 0
	for i in 120:
		await frames(1)
		f_out += 1
		if g.scam.k <= 0.0:
			break
	var log_out: Array = g.scam.glide_log.duplicate()
	await frames(2)
	var same1: bool = g.scam.global_position.distance_to(g.cam.global_position) < 0.001
	var max_step = 0.0
	var mono = true
	for lg in [log_in, log_out]:
		for i in range(1, lg.size()):
			max_step = maxf(max_step, (lg[i][1] as Vector3).distance_to(lg[i - 1][1]))
	for i in range(1, log_in.size()):
		if log_in[i][0] < log_in[i - 1][0]:
			mono = false
	var first_jump: float = (log_in[0][1] as Vector3).distance_to(Vector3(c0["pos"][0], c0["pos"][1], c0["pos"][2])) if log_in.size() > 0 else 9.0
	var ok = same0 and same1 and absf(eye.y - 0.32) < 0.02 and absf(fwd_off - 0.4) < 0.03 and absf(hfov - 92.0) < 0.6 \
		and f_in >= 34 and f_in <= 40 and f_out >= 34 and f_out <= 40 and max_step < 0.2 and mono and muz and body_hidden and g.dog.body.visible and first_jump < 0.2
	return {"pass": ok, "third_equals_follow": same0, "back_equals_follow": same1, "eye_h": snappedf(eye.y, 0.001), "eye_fwd": snappedf(fwd_off, 0.001),
		"hfov": snappedf(hfov, 0.1), "frames_in": f_in, "frames_out": f_out, "max_step_m": snappedf(max_step, 0.001), "first_step_m": snappedf(first_jump, 0.001),
		"monotonic": mono, "muzzle": muz, "body_hidden_in_fp": body_hidden, "glide_samples": log_in.size()}

func case_tap_to_stay() -> Dictionary:
	await tap("snout")
	await frames(60)
	var on1: bool = g.snout and g.stay and g.scam.k >= 1.0
	await frames(120)
	var still: bool = g.snout
	await tap("snout")
	await frames(60)
	var off: bool = not g.snout and g.scam.k <= 0.0
	# and a hold: on while held, off on release
	act("snout", true)
	await frames(40)
	var held_on: bool = g.snout
	OS.delay_msec(320)
	act("snout", false)
	await frames(45)
	var held_off: bool = not g.snout and not g.stay and g.scam.k <= 0.0
	return {"pass": on1 and still and off and held_on and held_off, "tap_stays": on1, "still_on_after_2s": still, "tap_again_off": off, "hold_on": held_on, "release_off": held_off}

func case_fp_walk() -> Dictionary:
	await start_on(Vector3(0, 0, 3.0), 0.0)
	act("snout", true)
	await frames(45)
	Input.action_press("move_forward", 1.0)
	await frames(60)
	var p0: Vector3 = g.dog.global_position
	var ys = []
	for i in 60:
		await frames(1)
		ys.append(g.scam.global_position.y)
	var p1: Vector3 = g.dog.global_position
	var spd = Vector2(p1.x - p0.x, p1.z - p0.z).length()
	_release_all()
	await frames(30)
	var h0: float = g.dog.heading
	Input.action_press("move_right", 1.0)
	await frames(60)
	var h1: float = g.dog.heading
	_release_all()
	var turned = absf(wrapf(h1 - h0, -PI, PI))
	var bob: float = ys.max() - ys.min()
	OS.delay_msec(320)
	act("snout", false)
	await frames(5)
	return {"pass": spd > 0.9 and spd < 1.3 and turned > 0.6 and turned <= deg_to_rad(70.0) + 0.01 and bob < 0.005 and h1 < h0,
		"speed_mps": snappedf(spd, 0.01), "turn_deg_in_1s": snappedf(rad_to_deg(turned), 0.1), "eye_bob_m": snappedf(bob, 0.0001), "right_turns_clockwise": h1 < h0}

func case_ribbons() -> Dictionary:
	var L: Dictionary = q("layout")
	var out = {}
	var ok = true
	var pats = {}
	var cols = {}
	for k in g.ribbons:
		var r = g.ribbons[k]
		var p0: Vector3 = r.pts[0]
		var pe: Vector3 = r.pts[r.pts.size() - 1]
		var src: Vector3 = r.source
		var lead_d = Vector2(p0.x - src.x, p0.z - src.z).length()
		var wind: Vector3 = g.scent.WIND.normalized()
		var downwind = (pe - p0).dot(wind)
		var row = {"pattern": L["ribbons"][k]["pattern"], "col": L["ribbons"][k]["col"], "length_m": snappedf(r.length, 0.01), "start_to_source_m": snappedf(lead_d, 0.01), "tail_downwind_m": snappedf(downwind, 0.01)}
		pats[row["pattern"]] = k
		cols[row["col"]] = k
		match k:
			"food", "buried":
				ok = ok and lead_d < 0.3 and downwind > 2.0
			"person":
				var gate: Vector3 = g.garden.GATE
				row["start_to_gate_m"] = snappedf(Vector2(p0.x - gate.x, p0.z - gate.z).length(), 0.01)
				row["end_to_glove_m"] = snappedf(Vector2(pe.x - src.x, pe.z - src.z).length(), 0.01)
				ok = ok and row["start_to_gate_m"] < 0.5 and row["end_to_glove_m"] < 0.3
			"animal":
				ok = ok and lead_d < 0.4
		out[k] = row
	# each kind one mesh, one material: four draw calls at most
	var meshes: int = g.scent.meshes.size()
	ok = ok and pats.size() == 4 and cols.size() == 4 and meshes == 4
	# visible only in sniff vision (and the early tease / pins)
	await frames(2)
	var hidden_tp = true
	for k in g.scent.meshes:
		if g.scent.meshes[k].visible:
			hidden_tp = false
	act("snout", true)
	await frames(60)
	var shown = 0
	for k in g.scent.meshes:
		if g.scent.meshes[k].visible:
			shown += 1
	var s_before = 0.0
	var s_after = 0.0
	for e in g.desat:
		s_before += (e[1] as Color).s
		s_after += (e[0] as StandardMaterial3D).albedo_color.s
	s_before /= g.desat.size()
	s_after /= g.desat.size()
	ok = ok and hidden_tp and shown == 4 and s_after < s_before * 0.5
	return {"pass": ok, "ribbons": out, "meshes": meshes, "tris": g.scent.tris, "hidden_in_third_person": hidden_tp, "shown_in_sniff": shown,
		"mean_saturation_before_after": [snappedf(s_before, 0.01), snappedf(s_after, 0.01)], "materials": g.desat.size()}

func case_follow_food() -> Dictionary:
	var r = g.ribbons["food"]
	var tail: Vector3 = r.pts[r.pts.size() - 4]
	await start_on(tail, yaw_to(tail, r.pts[r.pts.size() - 12]))
	act("snout", true)
	await frames(45)
	var res: Dictionary = await follow_ribbon("food")
	var tr: Array = res["trace"]
	# a child keeps the stick pushed: the point must hold all the same
	Input.action_press("move_forward", 1.0)
	await frames(30)
	var held_point: bool = g.point_kind == "food" and g.dog.ground_speed < 0.2
	_release_all()
	var b = g.dog.body
	var pose = {"tail0": snappedf(b.tail[0].rotation.x, 0.01), "knee0": snappedf(b.knees[0].rotation.x, 0.01), "wag": snappedf(b.tail[1].rotation.y, 0.01)}
	var out_of_fp: bool = not g.snout
	await frames(30)
	var side = absf(wrapf(g.cam.cam_yaw - g.dog.heading, -PI, PI))
	var first: Array = tr[0] if tr.size() > 0 else [0, 0, 0, 1]
	var last: Array = tr[tr.size() - 1] if tr.size() > 0 else [0, 0, 0, 1]
	OS.delay_msec(320)
	act("snout", false)
	var ok: bool = res["point"] == "food" and held_point and last[1] > first[1] + 0.3 and last[2] > first[2] + 1.0 and out_of_fp and absf(pose["tail0"] - 0.05) < 0.05 and pose["knee0"] < -1.6 and absf(pose["wag"]) < 0.05 and side > 0.6
	return {"pass": ok, "point": res["point"], "point_holds_with_stick_pushed": held_point, "start": first, "end": last, "samples": tr.size(), "pose": pose, "view_left_fp": out_of_fp, "side_view_rad": snappedf(side, 0.01), "verb_after": g.context()}

func case_sausage() -> Dictionary:
	var B: Vector3 = g.garden.BASKET
	var at = B + Vector3(-0.5, 0, 0.75)
	await start_on(at, yaw_to(at, B))
	var verb0: String = g.context()
	var hidden0: bool = not g.items["sausage"].revealed
	await tap("grab")
	await frames(50)
	var tipped: bool = g.tipped["basket"]
	var shown: bool = g.items["sausage"].revealed
	# step in toward the sausage and take it
	for i in 40:
		if g.dog.target == g.items["sausage"]:
			break
		steer_tp(B, 0.35)
		await frames(1)
	_release_all()
	await frames(5)
	var tgt: String = g.dog.target.kind if g.dog.target else ""
	await tap("grab")
	await frames(80)
	var ok: bool = verb0 == "Nudge" and hidden0 and tipped and shown and tgt == "sausage" and g.finds["sausage"] and g.items["sausage"].state == "eaten" and g.dog.carrying == null
	return {"pass": ok, "verb": verb0, "hidden_first": hidden0, "basket_tipped": tipped, "revealed": shown, "target": tgt, "found": g.finds["sausage"], "state": g.items["sausage"].state}

func case_decoy_bucket() -> Dictionary:
	var K: Vector3 = g.garden.BUCKET
	var at = K + Vector3(0.0, 0, 0.75)
	await start_on(at, yaw_to(at, K))
	var verb0: String = g.context()
	await tap("grab")
	await frames(50)
	var ok: bool = verb0 == "Nudge" and g.tipped["bucket"] and not g.finds["sausage"] and not g.finds["bone"] and g.audio.played.get("puff", 0) == 1
	return {"pass": ok, "verb": verb0, "tipped": g.tipped["bucket"], "puff": g.audio.played.get("puff", 0)}

func case_bone() -> Dictionary:
	var bone: Vector3 = g.garden.BONE
	# first a wrong spot, 1.4 m north of the bone
	var wrong = bone + Vector3(0, 0, -1.4)
	var at = wrong + Vector3(-0.5, 0, 0)
	await start_on(at, yaw_to(at, wrong))
	var verb0: String = g.context()
	await tap("grab")
	await frames(60)
	var miss: bool = g.digs.size() == 1 and not g.digs[0][1] and not g.finds["bone"]
	var at2 = bone + Vector3(-0.5, 0, 0)
	await start_on(at2, yaw_to(at2, bone))
	var verb1: String = g.context()
	await tap("grab")
	await frames(60)
	var hit: bool = g.digs.size() == 2 and g.digs[1][1] and g.finds["bone"] and g.items["bone"].revealed
	return {"pass": verb0 == "Dig" and verb1 == "Dig" and miss and hit, "verb": verb1, "miss_first": miss, "found": hit, "digs": g.digs}

func case_glove() -> Dictionary:
	var gl: Vector3 = g.garden.GLOVE
	var at = gl + Vector3(0.55, 0, 0.0)
	await start_on(at, yaw_to(at, gl))
	await frames(5)
	var tgt: String = g.dog.target.kind if g.dog.target else ""
	await tap("grab")
	await frames(10)
	var carrying: String = g.dog.carrying.kind if g.dog.carrying else ""
	await frames(30)
	var pinned: float = g.scent.vis["person"]
	var gate: Vector3 = g.garden.GATE
	var arrived: bool = await drive_tp(gate + Vector3(-0.75, 0, 0), 0.3, 1500)
	# face the gate
	for i in 30:
		steer_tp(gate + Vector3(1.0, 0, 0), 0.25)
		await frames(1)
	_release_all()
	await frames(15)
	var verb: String = g.context()
	await tap("grab")
	await frames(110)
	var said: String = g.say_text
	var person_vis: bool = g.person.visible
	await frames(240)
	var ok: bool = tgt == "glove" and carrying == "glove" and pinned > 0.3 and arrived and verb == "Give" and said != "" and person_vis and g.finds["glove"] and g.ended and g.items["glove"].state == "fetched"
	return {"pass": ok, "target": tgt, "carrying": carrying, "trail_shown_while_carrying": snappedf(pinned, 0.01), "reached_gate": arrived, "verb": verb, "said": said, "ended": g.ended, "glove": g.items["glove"].state}

func case_ten_seconds() -> Dictionary:
	await frames(57)
	var hint1: bool = g.sui.hint
	await frames(543)
	var t: float = g.first_ribbon_t
	return {"pass": hint1 and t > 0.0 and t <= 10.0, "hint_at_1s": hint1, "first_ribbon_s": snappedf(t, 0.01), "no_input": true}

func case_sound() -> Dictionary:
	var A: Dictionary = q("audio")
	var peaks: Dictionary = A["peaks"]
	var maxp = 0.0
	for k in peaks:
		maxp = maxf(maxp, peaks[k])
	var r = g.ribbons["food"]
	var mid: Vector3 = r.pts[30]
	await start_on(mid, yaw_to(mid, r.pts[22]))
	act("snout", true)
	await frames(45)
	var n0: int = g.audio.sniff_count
	await frames(120)
	var n1: int = g.audio.sniff_count
	var mix: float = g.audio.mix
	var gdb: float = g.audio.garden.volume_db
	var mdb: float = g.audio.muffled.volume_db
	OS.delay_msec(320)
	act("snout", false)
	await frames(45)
	var n2: int = g.audio.sniff_count
	await frames(60)
	var n3: int = g.audio.sniff_count
	return {"pass": maxp < 0.98 and n1 - n0 >= 3 and mix > 0.99 and mdb > gdb and n3 == n2, "max_peak": maxp, "sniffs_in_2s": n1 - n0,
		"garden_db": snappedf(gdb, 0.1), "muffled_db": snappedf(mdb, 0.1), "silent_after_exit": n3 == n2, "peaks": peaks}
