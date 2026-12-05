extends Node
## Headless rule tests for the old lady's corner (STORY lane), through the
## bridge's own commands ("debug" to set up, "story" to read back) and the
## same stick the player has (the scene's `drive`), one fresh corner per case.
## Run: node test/story-rules.mjs [case,case]

const SCENE := "res://story/corner.tscn"
## (brief 131) the evening's rules run on HOME: the TOWN lane's HomeWorld with the story's brain
const HOME_SCENE := "res://story/home_evening.tscn"
var scene := SCENE
var s: Node
var only: Array = []
var results: Array = []

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7).split(",")
	_run.call_deferred()

func dbg(d: Dictionary) -> Dictionary:
	return Bridge._handlers["debug"].call(d)

func st() -> Dictionary:
	return Bridge._handlers["story"].call(null)

func wait(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

## A fresh corner. keep: keep what is saved (a reload); else clear it first.
func fresh(keep := false) -> void:
	if s:
		s.queue_free()
		await get_tree().process_frame
	if not keep:
		StorySave.new().clear()
	s = load(scene).instantiate()
	add_child(s)
	await wait(3)

func ok(name: String, pass_: bool, info := {}) -> void:
	info["case"] = name
	info["pass"] = pass_
	results.append(info)
	print("RESULT " + JSON.stringify(info))

func dpos() -> Vector3:
	return s.dog.global_position

## Steer the dog toward a point (the stick, in world terms) for up to n frames.
func steer_to(p: Vector3, n: int, run := false, stop := 0.25, walk := false) -> bool:
	for i in n:
		var d := Vector3(p.x - dpos().x, 0, p.z - dpos().z)
		if d.length() < stop:
			s.drive = Vector3.ZERO
			return true
		s.drive = d.normalized() * (0.45 if walk else 1.0)
		s.drive_run = run
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	s.drive_run = false
	return false

## (brief 139, item 5) THE CLUMSY PLAYER: set, the bot plays as a seven-year-old does: a wrong turn at each choice
## (0.6 to 1 s the wrong way first), every press a quarter second late, the jumps a little short or long, one bark at
## the cat. null: the tidy bot.
var clumsy: RandomNumberGenerator = null
var clumsy_log := []
func late() -> void:
	if clumsy != null:
		await wait(15)
func wrong_turn(p: Vector3) -> void:
	if clumsy == null:
		return
	var d := Vector3(p.x - dpos().x, 0, p.z - dpos().z)
	if d.length() < 0.8:
		return
	var side := d.normalized().cross(Vector3.UP) * (1.0 if clumsy.randf() < 0.5 else -1.0)
	var n := clumsy.randi_range(36, 60)
	for i in n:
		s.drive = (side * 0.8 + d.normalized() * 0.2).normalized()
		await get_tree().physics_frame
	s.drive = Vector3.ZERO

## Follow a list of points.
func route(pts: Array, n_each := 400, run := false, walk := false) -> bool:
	for p in pts:
		await wrong_turn(p)
		if not await steer_to(p, n_each, run, 0.3, walk):
			if clumsy != null:
				clumsy_log.append(["stuck", snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1), "to", p.x, p.z, ev()["step"] if s.get("evening") else ""])
			return false
	await wait(20)
	return true

## Turn on the spot to face a world direction (a tiny push of the stick).
func face(dir: Vector3) -> void:
	for i in 40:
		var want := atan2(-dir.x, -dir.z)
		if absf(wrapf(want - s.dog.heading, -PI, PI)) < 0.04:
			break
		s.drive = dir.normalized() * 0.12
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(8)

## (brief 131) Up the staircase to her window: facing it, Jump, Jump, Jump (the crate, the butt, the sill:
## each the DOG lane's assisted hop). Stops on her sill (or in her room).
func climb() -> int:
	await face(Vector3(-1, 0, 0))
	if clumsy != null:
		# a step too near or too far before the first jump (a little short or long)
		var push := clumsy.randf_range(-1.0, 1.0)
		for i in 10:
			s.drive = Vector3(-signf(push) * 0.35, 0, 0)
			await get_tree().physics_frame
		s.drive = Vector3.ZERO
		await face(Vector3(-1, 0, 0))
	var jumps := 0
	for k in (6 if clumsy != null else 4):
		if s.corner.on_sill(dpos()) or s.corner.in_room(dpos()):
			break
		await late()
		s.dog.jump()
		jumps += 1
		await wait(40)
	return jumps

## Face dir and press Jump: the dog's own assisted hop.
func hop(dir: Vector3) -> void:
	await face(dir)
	await late()
	s.dog.jump()
	await wait(40)

## Making friends is nose to nose (the dog's hello); a friend answers a soft bark
## with play: she bows, it crouches, pounces and runs rings round the lawn ahead
## of her, doubling back when she gets close; then it follows again.
func case_hello_play() -> void:
	dbg({"dog": [-0.5, 0.02, -2.8], "yaw": -PI * 0.5})
	await wait(5)
	await steer_to(Vector3(2.0, 0, -2.8), 300, false, 0.2, true)
	dbg({"sit": true})
	var hello_w := 0.0
	for i in 600:
		await get_tree().physics_frame
		hello_w = maxf(hello_w, float(s.dog.hello_w))
		if s.cat.mode == "follow":
			break
	await wait(40)
	var lv: int = s.level("cat")
	# out onto the lawn a little, stand still, a soft bark
	await steer_to(Vector3(0.5, 0, -1.2), 200, false, 0.25, true)
	await wait(60)
	s.dog.bark()
	await wait(2)
	var started: bool = s.cat.mode == "play"
	var bow := 0.0
	var path := 0.0
	var last: Vector3 = s.cat.p
	var chased := 0
	for i in 600:
		await get_tree().physics_frame
		bow = maxf(bow, float(s.dog.bow_w))
		path += Vector2(s.cat.p.x - last.x, s.cat.p.z - last.z).length()
		last = s.cat.p
		if s.cat.mode == "play" and s.cat.t > 1.6:
			# the player chases: straight at the cat
			var d: Vector3 = s.cat.p - dpos()
			s.drive = Vector3(d.x, 0, d.z).normalized()
			chased += 1
		elif s.cat.mode != "play":
			s.drive = Vector3.ZERO
			break
	s.drive = Vector3.ZERO
	var c: Dictionary = s.cat.counts
	ok("hello_play", hello_w > 0.3 and int(c.get("hellos", 0)) == 1 and lv >= 2 and started and bow > 0.3 and path > 8.0
		and int(c.get("plays", 0)) == 1 and s.cat.mode == "follow",
		{"hello_w": snappedf(hello_w, 0.01), "level": lv, "started": started, "bow": snappedf(bow, 0.01), "cat_path_m": snappedf(path, 0.1),
		"dodges": c.get("dodges", 0), "chased_frames": chased, "mode": s.cat.mode})

## The small things: each answers, and the old lady sees one only when she is
## looking out (from her table); the cat turns to look, and chatters at the birds.
func case_small_things() -> void:
	var T: StoryThings = s.things
	var log := {}
	# dig while she looks DOWN at her plate: nobody at the window says a word
	dbg({"dog": [3.45, 0.02, -6.0], "yaw": -PI * 0.5})
	await wait(5)
	s.lady.table_t = 4.0
	var w0: int = s.lady.window_lines
	s._grab()
	await wait(20)
	log["dig_unseen_lines"] = s.lady.window_lines - w0
	# dig again while she LOOKS OUT: a carrot comes up, she tuts from her table
	s.lady.table_t = 9.4
	s._grab()
	await wait(20)
	log["carrot"] = T.carrots == 1 and s.carries.any(func(c): return c.street_kind == "carrot")
	log["dig_seen_lines"] = s.lady.window_lines - w0
	log["lady_plan"] = s.lady.plan
	log["cat_notices"] = int(s.cat.counts.get("notices", 0))
	# drink from her watering can: it tips, a puddle
	dbg({"dog": [-2.4, 0.02, -3.5], "yaw": -PI * 0.5 + PI})
	await wait(5)
	await face(Vector3(-1, 0, 0))
	s._grab()
	await wait(40)
	log["can"] = T.can_tip
	log["drinks"] = T.drinks
	# ring the bell on her gate with the nose: she looks up and out at once
	dbg({"dog": [-1.86, 0.02, 1.95], "yaw": 0.0})
	await wait(5)
	s.lady.table_t = 4.0
	s._grab()
	await wait(3)
	log["rings"] = T.rings
	log["looks_out"] = s.lady.looking_out()
	# the birds at her bird bath: a bark sends them up; the cat on its wall chatters
	dbg({"dog": [-5.6, 0.02, -0.9], "yaw": 0.0})
	await wait(20)
	s.dog.bark()
	await wait(30)
	log["bird_fires"] = s.birds.fires
	log["cat_chatters"] = int(s.cat.counts.get("chatters", 0))
	log["cat_mode"] = s.cat.mode
	# the line by her back door is the town's line (poked: it answers)
	s.line.poke()
	await wait(5)
	log["line_fires"] = s.line.fires
	# her glove, brought back to her basket: "My glove!", her friendship up
	var lv0: int = s.level("old_lady")
	dbg({"dog": [CornerWorld.BASKET.x + 0.6, 0.02, CornerWorld.BASKET.z + 0.4], "yaw": 0.0})
	await wait(5)
	s.dog.grab(s.glove)
	await wait(5)
	s.dog.drop()
	await wait(10)
	log["glove_lv"] = [lv0, s.level("old_lady")]
	ok("small_things", log["dig_unseen_lines"] == 0 and log["carrot"] and log["dig_seen_lines"] >= 1 and log["lady_plan"] == "table"
		and log["cat_notices"] >= 1 and log["can"] > 0.8 and log["drinks"] == 1 and log["rings"] == 1 and log["looks_out"]
		and log["bird_fires"] >= 1 and log["cat_chatters"] >= 1 and log["line_fires"] >= 1 and log["glove_lv"][1] == lv0 + 1, log)

func _run() -> void:
	var cases := ["boot", "cat_run", "cat_bark", "cat_sit", "full_turn1", "seen", "shoo", "turn2", "turn3_small",
		"turn3_big", "turn2_time", "cat_levels", "door_pat", "intro", "keep", "stuck_cat", "stuck_room", "refill", "kind_acts", "hello_play", "small_things", "answers_each", "answers_10min",
		"hs_low", "hs_wrong", "hs_high", "hs_turned", "hs_turned_wrong", "hs_panel", "face",
		"hello_contract", "hello_cat", "hello_cat_play", "hello_cat_nap", "hello_lady", "hello_lady_give", "hello_lady_trick",
		"hello_worth", "lady_bench", "hs_bench_spot", "hs_found_two_shot", "bubble_kept", "lady_cast",
		"ball_kick", "ball_roses", "ball_bot", "ball_turns", "ball_home", "ball_hello",
		"clock_parts", "clock_moves", "clock_hold",
		"ev_second_one", "ev_prize_30", "ev_hint", "ev_bot_unseen", "ev_bot_caught", "ev_save", "ev_old_save", "ev_dream_touch", "ev_words", "ev_cat_back", "ev_joined", "ev_stairs", "ev_title_unseen", "ev_title_caught", "ev_title_continue", "ev_seen_cat", "ev_seen_gate", "ev_seen_door", "ev_tut_lens", "ev_one_meal", "ev_budget", "ev_clumsy"]
	# the long ones (minutes of game time) run only when named: node test/story-rules.mjs answers_10min
	var LONG := ["answers_10min", "ev_budget", "ev_clumsy", "ev_tut_lens"]
	for c in cases:
		if only.size() > 0 and not only.has(c):
			continue
		if only.size() == 0 and LONG.has(c):
			continue
		StoryEvening.ON = c.begins_with("ev_")     # step 10's evening layer: its own rules; the older rules test the corner alone
		scene = HOME_SCENE if c.begins_with("ev_") else SCENE
		await fresh()
		await call("case_" + c)
	StorySave.new().clear()
	print("DONE %d" % results.size())
	get_tree().quit()

# ---------------------------------------------------------------- cases
func case_boot() -> void:
	var a := st()
	var mouth: float = s.dog.mouth_pos().y - s.dog.global_position.y
	ok("boot", a["mission"]["step"] == "friend" and a["lady"]["plan"] == "table" and a["cat"]["mode"] == "wall"
		and a["lunch"]["state"] == "home" and a["window"] == "open" and not a["flap"] and a["panel"]["line"] == "",
		{"step": a["mission"]["step"], "lady": a["lady"]["plan"], "cat": a["cat"]["mode"], "mouth_h": snappedf(mouth, 0.01),
		"line": a["panel"]["line"], "met": a["met"]})

## A dog that runs at the cat sends it up and away; it is still a stranger.
func case_cat_run() -> void:
	dbg({"dog": [1.5, 0.02, -2.8], "yaw": -PI * 0.5})
	await wait(5)
	var fled := false
	for i in 120:
		s.drive = Vector3(1, 0, 0)
		s.drive_run = true
		await get_tree().physics_frame
		if s.cat.mode in ["puff", "flee", "away"]:
			fled = true
			break
	s.drive = Vector3.ZERO
	await wait(90)
	var a := st()
	ok("cat_run", fled and a["cat"]["mode"] in ["flee", "away"] and a["cat"]["level"] == 0,
		{"mode": a["cat"]["mode"], "level": a["cat"]["level"], "speed": a["dog"]["speed"]})

func case_cat_bark() -> void:
	dbg({"dog": [0.0, 0.02, -0.5], "yaw": -PI * 0.5})
	await wait(10)
	dbg({"bark": true})
	await wait(60)
	var a := st()
	ok("cat_bark", a["cat"]["mode"] in ["flee", "away"] and a["cat"]["counts"]["spooks"] == 1 and a["cat"]["level"] == 0,
		{"mode": a["cat"]["mode"], "counts": a["cat"]["counts"]})

## A dog that comes slowly and sits near it: the cat comes down, rubs along her, friends.
func case_cat_sit() -> void:
	dbg({"dog": [-0.5, 0.02, -2.8], "yaw": -PI * 0.5})
	await wait(5)
	await steer_to(Vector3(2.0, 0, -2.8), 300, false, 0.2, true)
	var lv1: int = s.level("cat")
	dbg({"sit": true})
	var came := false
	for i in 600:
		await get_tree().physics_frame
		if s.cat.mode in ["hop", "rub"]:
			came = true
		if s.cat.mode == "follow":
			break
	var a := st()
	ok("cat_sit", came and a["cat"]["mode"] == "follow" and a["cat"]["level"] == 2 and lv1 <= 1 and a["stamps"].has("cat_friend")
		and a["cat"]["counts"]["spooks"] == 0 and a["mission"]["step"] == "lead",
		{"mode": a["cat"]["mode"], "level": a["cat"]["level"], "lv_on_arrival": lv1, "step": a["mission"]["step"], "counts": a["cat"]["counts"]})

## The way in by the window, out the same way, home: the steps a player does.
func window_job() -> Dictionary:
	var log := {}
	# round the side, down the passage to the water butt
	log["passage"] = await route([Vector3(3.0, 0, -3.6), Vector3(3.0, 0, -5.4), Vector3(3.7, 0, -6.3)], 300, false)
	await steer_to(Vector3(3.6, 0, -6.3), 60, false, 0.1, true)
	await hop(Vector3(-1, 0, 0))
	log["on_butt"] = snappedf(dpos().y, 0.01)
	await hop(Vector3(-1, 0, 0))
	log["on_sill"] = snappedf(dpos().y, 0.01)
	# along the sill and DOWN TO THE FLOOR of her room
	for i in 60:
		s.drive = Vector3(-0.5, 0, 0)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(30)
	log["on_floor"] = snappedf(dpos().y, 0.01)
	# across to her table's east edge, face it, Grab: PAWS UP and take it off her plate
	await steer_to(Vector3(0.98, 0, CornerWorld.PLATE.z), 200, false, 0.08, true)
	await face(Vector3(-1, 0, 0))
	log["target"] = s.lunch.state == "home"
	log["room_cam"] = s.room_cam_on and s.room_cam.current
	var pc0: int = int(s.dog.paws_count)
	s._grab()
	var paws_seen := 0.0
	for i in 150:
		await get_tree().physics_frame
		paws_seen = maxf(paws_seen, float(s.dog.paws_w))
		if s.dog.carrying == s.lunch and s.dog.paws_t < 0.0:
			break
	log["paws"] = int(s.dog.paws_count) - pc0
	log["paws_w"] = snappedf(paws_seen, 0.01)
	log["carrying"] = s.dog.carrying == s.lunch
	# her footstool under the window, and up
	await steer_to(Vector3(0.7, 0, -6.7), 200, false, 0.1, true)
	await hop(Vector3(1, 0, 0))
	log["on_box"] = snappedf(dpos().y, 0.01)
	log["box_x"] = snappedf(dpos().x, 0.01)
	# back up onto the sill and out, down into the passage
	await hop(Vector3(1, 0, 0))
	log["back_on_sill"] = snappedf(dpos().y, 0.01)
	for i in 70:
		s.drive = Vector3(0.6, 0, 0)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(30)
	log["out"] = snappedf(dpos().y, 0.02)
	log["zone_out"] = s.corner.room_of(dpos())
	log["chase_cam_back"] = s.cam.current
	return log

## Home by the back: the back garden, the hole in the cat's wall, the dog's yard.
func go_home_back() -> bool:
	var pts := [Vector3(3.0, 0, -9.5), Vector3(3.2, 0, -10.67), Vector3(5.2, 0, -10.67), Vector3(5.4, 0, -7.0), Vector3(8.8, 0, -4.0)]
	for p in pts:
		if not await steer_to(p, 400, false, 0.3):
			print("ROUTE stuck before ", p, " at ", dpos())
			return false
	await wait(20)
	return true

func case_full_turn1() -> void:
	# 1. make friends: walk up slowly, sit, wait
	dbg({"dog": [-0.5, 0.02, -2.8], "yaw": -PI * 0.5})
	await steer_to(Vector3(2.0, 0, -2.8), 300, false, 0.2, true)
	dbg({"sit": true})
	for i in 600:
		await get_tree().physics_frame
		if s.cat.mode == "follow":
			break
	var friend: bool = s.cat.mode == "follow"
	# 2. lead the cat to her step: walk to the path in front of it, wait
	await route([Vector3(0.8, 0, -1.6), Vector3(-1.15, 0, -2.4)], 300, false, true)
	var out := false
	for i in 900:
		await get_tree().physics_frame
		if s.lady.plan == "fuss":
			out = true
			break
	var t_out: float = s.game_t
	var mid := st()
	# 3. the job, while she fusses over the cat
	var job := await window_job()
	var t_job: float = s.game_t - t_out
	# 4. away home with it
	var home := await go_home_back()
	await wait(30)
	var a := st()
	var g1: int = s.glances
	var again: bool = s.maybe_glance()
	ok("full_turn1", friend and out and job.get("carrying", false) and job.get("paws", 0) >= 1 and job.get("room_cam", false) and job.get("chase_cam_back", false) and a["flags"].get("lunch_eaten", false)
		and g1 == 1 and not again and s.glance_cam == null and s.cam.current
		and a["mission"]["done"] == 1 and not a["mission"]["running"] and a["stamps"].has("lunch") and a["lady"]["lines"]["tut"] == 0,
		{"glances": g1, "glance_again": again, "friend": friend, "out": out, "step_at_out": mid["mission"]["step"], "cat_at_out": mid["cat"]["mode"], "job": job,
		"job_s": snappedf(t_job, 0.1), "home": home, "done": a["mission"]["done"], "lady": a["lady"]["plan"], "lines": a["lady"]["lines"],
		"zone": a["zone"], "log": a["mission"]["log"]})
	# 5. she comes back to an empty plate: hands on hips, then she laughs
	var never := false
	for i in 1800:
		await get_tree().physics_frame
		if s.lady.plan == "empty":
			never = true
		if never and s.lady.plan == "table":
			break
	a = st()
	ok("empty_plate", never and a["lady"]["lines"]["never"] == 1 and a["lady"]["lines"]["laugh"] == 1 and a["lady"]["plan"] == "table"
		and a["lady"]["last_window"] > 20.0 and a["lady"]["last_window"] < 32.0,
		{"plan": a["lady"]["plan"], "lines": a["lady"]["lines"], "window_s": a["lady"]["last_window"]})

## Seen: she comes back while the dog is still at her plate with her lunch.
func case_seen() -> void:
	dbg({"level": {"cat": 2, "old_lady": 2}, "lady": "fuss"})
	await wait(5)
	var job := await window_job_in_only()
	var lv0: int = s.level("old_lady")
	s.lady.pt = 999.0                  # her fuss ends now
	var tut := false
	var peak := 0.0
	for i in 600:
		await get_tree().physics_frame
		peak = maxf(peak, s.heat.heat)
		if s.lady.plan == "tut":
			tut = true
		if tut and s.lady.plan == "table":
			break
	await wait(120)
	var a := st()
	ok("seen", tut and a["lunch"]["state"] == "home" and peak >= 10.0 and a["mission"]["step"] == "lead"
		and a["mission"]["fails"] == 1 and s.level("old_lady") == lv0 - 1 and not s.corner.in_room(dpos()) and not s.corner.on_sill(dpos()),
		{"job": job, "lunch": a["lunch"]["state"], "heat_peak": peak, "step": a["mission"]["step"], "lv": [lv0, s.level("old_lady")],
		"zone": a["zone"], "lines": a["lady"]["lines"], "log": a["mission"]["log"]})

## In by the window and take the lunch (paws up at her table), and stay in her room.
func window_job_in_only() -> Dictionary:
	dbg({"dog": [3.6, 0.02, -6.3], "yaw": PI * 0.5})
	await wait(5)
	await climb()
	for i in 60:
		s.drive = Vector3(-0.5, 0, 0)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(30)
	await steer_to(Vector3(0.98, 0, CornerWorld.PLATE.z), 200, false, 0.08, true)
	await face(Vector3(-1, 0, 0))
	s._grab()
	for i in 150:
		await get_tree().physics_frame
		if s.dog.carrying == s.lunch and s.dog.paws_t < 0.0:
			break
	return {"carrying": s.dog.carrying == s.lunch, "y": snappedf(dpos().y, 0.01)}

## At her table she shoos a stranger off the sill; a friend gets a pat instead.
func case_shoo() -> void:
	dbg({"dog": [3.6, 0.02, -6.3], "yaw": PI * 0.5})
	await wait(5)
	await climb()
	var on_sill: bool = s.corner.on_sill(dpos())
	await wait(150)
	var a := st()
	var shooed: bool = a["lady"]["lines"]["shoo"] >= 1 and not s.corner.on_sill(dpos()) and not s.corner.in_room(dpos())
	# a friend: pats on the sill and lets the dog stay
	dbg({"level": {"old_lady": 2}})
	await climb()
	dbg({"sit": true})
	await wait(150)
	var b := st()
	ok("shoo", on_sill and shooed and b["lady"]["lines"]["pat_sill"] >= 1 and s.corner.on_sill(dpos()) and b["lunch"]["state"] == "home",
		{"on_sill": on_sill, "shoo_lines": a["lady"]["lines"], "zone_after_shoo": a["zone"], "pat": b["lady"]["lines"], "zone_friend": b["zone"],
		"lady_lv": s.level("old_lady")})

## Turn two: the window is nearly shut; the way in is the cat flap.
func case_turn2() -> void:
	dbg({"done": 1, "level": {"cat": 2}})
	await wait(5)
	var a0 := st()
	# the window will not let a dog through now
	dbg({"dog": [3.6, 0.02, -6.3], "yaw": PI * 0.5})
	await climb()
	for i in 60:
		s.drive = Vector3(-0.5, 0, 0)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(60)
	var blocked: bool = not s.corner.in_room(dpos())
	# she goes to the door (the cat has called); the dog goes in by the flap
	dbg({"lady": "fuss", "dog": [1.2, 0.02, -10.2], "yaw": 0.0})
	await wait(10)
	var thru := await steer_to(Vector3(1.2, 0, -8.2), 300, false, 0.2)
	var inside: bool = s.corner.in_room(dpos())
	# onto the box under the window (from the floor), nose to the plate
	await route([Vector3(1.3, 0, -7.6)], 200)
	await hop(Vector3(0, 0, 1))
	var up := snappedf(dpos().y, 0.01)
	await steer_to(Vector3(1.15, 0, -6.3), 120, false, 0.15, true)
	await face(Vector3(-1, 0, 0))
	for i in 30:
		if s.dog.target == s.lunch:
			break
		s.drive = Vector3(-0.15, 0, 0)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(3)
	s._grab()
	await wait(10)
	var got: bool = s.dog.carrying == s.lunch
	# down, out the flap, home by the back
	await route([Vector3(1.2, 0, -7.9), Vector3(1.2, 0, -8.4), Vector3(1.2, 0, -9.7)], 300)
	var out: bool = not s.corner.in_room(dpos())
	await go_home_back()
	await wait(30)
	var a := st()
	ok("turn2", a0["mission"]["turn"] == "flap" and a0["window"] == "crack" and a0["flap"] and blocked and thru and inside and got and out
		and a["mission"]["done"] == 2,
		{"turn": a0["mission"]["turn"], "say": a0["mission"]["say"], "blocked": blocked, "thru": thru, "inside": inside, "up": up, "got": got,
		"out": out, "done": a["mission"]["done"], "zone": a["zone"], "log": a["mission"]["log"]})

## Turn three, the kind way: the small plate on her step.
func case_turn3_small() -> void:
	dbg({"done": 2, "level": {"cat": 2, "old_lady": 2}})
	await wait(5)
	var a0 := st()
	dbg({"dog": [CornerWorld.SMALL_PLATE.x, 0.02, -2.4], "yaw": 0.0})
	await wait(5)
	await face(Vector3(0, 0, -1))
	for i in 60:
		if s.dog.target == s.treat:
			break
		s.drive = Vector3(0, 0, -0.3)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	s._grab()
	await wait(20)
	var a := st()
	ok("turn3_small", a0["mission"]["turn"] == "small_plate" and a0["treat"].get("state", "") == "home" and a["flags"].get("treat_eaten", false)
		and a["mission"]["done"] == 3 and s.level("old_lady") == 2 and a["stamps"].has("treat"),
		{"turn": a0["mission"]["turn"], "say": a0["mission"]["say"], "flags": a["flags"], "done": a["mission"]["done"], "lady_lv": s.level("old_lady")})

## Turn three, the cheeky way: the big plate anyway. Costs her friendship a little.
func case_turn3_big() -> void:
	dbg({"done": 2, "level": {"cat": 2, "old_lady": 2}, "lady": "fuss"})
	await wait(5)
	dbg({"dog": [1.2, 0.02, -10.2], "yaw": 0.0})
	await steer_to(Vector3(1.2, 0, -8.2), 300, false, 0.2)
	await route([Vector3(1.3, 0, -7.6)], 200)
	await hop(Vector3(0, 0, 1))
	await steer_to(Vector3(1.15, 0, -6.3), 120, false, 0.15, true)
	await face(Vector3(-1, 0, 0))
	for i in 30:
		if s.dog.target == s.lunch:
			break
		s.drive = Vector3(-0.15, 0, 0)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(3)
	s._grab()
	await wait(10)
	await route([Vector3(1.2, 0, -7.9), Vector3(1.2, 0, -8.4), Vector3(1.2, 0, -9.7)], 300)
	await go_home_back()
	await wait(30)
	var a := st()
	ok("turn3_big", a["mission"]["done"] == 3 and a["flags"].get("lunch_eaten", false) and s.level("old_lady") == 1,
		{"done": a["mission"]["done"], "flags": a["flags"], "lady_lv": s.level("old_lady"), "log": a["mission"]["log"]})

## Friendship rises, falls (never under "knows you"), and is there after a reload.
func case_keep() -> void:
	var r1: bool = s.raise("old_lady", "pat")
	var r2: bool = s.raise("old_lady", "pat")          # once a day
	var r3: bool = s.raise("old_lady", "wool")
	var r4: bool = s.raise("cat", "sit")
	var lv_before := [s.level("cat"), s.level("old_lady")]
	await fresh(true)                                 # the page loaded again: what was kept is there
	var lv_after := [s.level("cat"), s.level("old_lady")]
	var met: Array = st()["met"]
	s.lower("old_lady", "caught")
	var down1: int = s.level("old_lady")
	s.lower("old_lady", "caught")
	s.lower("old_lady", "caught")
	var floor_lv: int = s.level("old_lady")
	ok("keep", r1 and not r2 and r3 and r4 and lv_before == [2, 2] and lv_after == [2, 2] and down1 == 1 and floor_lv == 1 and met.has("cat"),
		{"raised": [r1, r2, r3, r4], "before": lv_before, "after": lv_after, "down": [down1, floor_lv], "met": met})

## The cat calling from her step with nobody coming goes home; it never stays there.
func case_stuck_cat() -> void:
	dbg({"level": {"cat": 2}})
	s.lunch.take_away()                # the plate is empty: she will not come for the cat
	dbg({"cat": [CornerWorld.CAT_CALL.x, CornerWorld.CAT_CALL.y, CornerWorld.CAT_CALL.z, "call"], "dog": [-3.0, 0.02, 1.5], "yaw": 0.0})
	var left := false
	var back_on_wall := false
	for i in 60 * 45:
		await get_tree().physics_frame
		if s.cat.mode == "home":
			left = true
		if left and s.cat.mode == "wall":
			back_on_wall = true
			break
	var a := st()
	ok("stuck_cat", left and back_on_wall and a["lady"]["plan"] == "table",
		{"mode": a["cat"]["mode"], "counts": a["cat"]["counts"], "frames": a["frames"]})

## A dog in her room can always get out, in every turn.
func case_stuck_room() -> void:
	var outs := []
	for done in [0, 1]:
		dbg({"done": done, "lady": "fuss"})
		await wait(3)
		dbg({"dog": [0.6, 0.02, -7.7], "yaw": 0.0})
		await wait(5)
		if done == 0:
			# floor -> box -> sill -> out
			await route([Vector3(1.35, 0, -7.7)], 200)
			await hop(Vector3(0, 0, 1))
			await face(Vector3(1, 0, 0))
			s.dog.jump()
			await wait(40)
			for i in 70:
				s.drive = Vector3(0.6, 0, 0)
				await get_tree().physics_frame
			s.drive = Vector3.ZERO
			await wait(40)
		else:
			await route([Vector3(1.2, 0, -8.3), Vector3(1.2, 0, -9.7)], 300)
		outs.append(not s.corner.in_room(dpos()) and not s.corner.on_sill(dpos()))
	# the window nearly shut and the flap latched with a dog inside: the flap opens
	dbg({"dog": [0.6, 0.02, -7.7]})
	s.corner.set_window("crack")
	s.corner.set_flap(false)
	await wait(5)
	var unstuck: bool = s.corner.flap_open
	ok("stuck_room", outs == [true, true] and unstuck, {"outs": outs, "unstuck": unstuck, "zone": st()["zone"]})

## After it is done, it comes round again: the plate fills, she sits, the turn moves on.
func case_refill() -> void:
	dbg({"level": {"cat": 2}, "lady": "fuss"})
	dbg({"give": "lunch"})
	dbg({"dog": [8.8, 0.02, -3.5]})
	await wait(30)
	var a := st()
	var done1: bool = a["mission"]["done"] == 1 and not a["mission"]["running"] and a["lunch"]["state"] == "fetched"
	dbg({"next": true})
	await wait(10)
	var b := st()
	ok("refill", done1 and b["mission"]["running"] and b["lunch"]["state"] == "home" and b["lady"]["plan"] == "table" and b["mission"]["turn"] == "flap"
		and b["panel"]["line"] != "Done for today",
		{"done1": done1, "after": [b["mission"]["running"], b["lunch"]["state"], b["lady"]["plan"], b["mission"]["turn"]], "line": b["panel"]["line"]})

## Kind acts: her wool brought back to her basket; a fish brought to the cat.
func case_kind_acts() -> void:
	dbg({"give": "wool", "dog": [-2.0, 0.02, -3.0], "yaw": 0.0})
	await wait(5)
	s._grab()
	await wait(10)
	var lv_lady: int = s.level("old_lady")
	dbg({"level": {"cat": 2}})
	dbg({"give": "fish", "dog": [3.3, 0.02, -2.8], "yaw": -PI * 0.5})
	await wait(5)
	s._grab()
	for i in 400:
		await get_tree().physics_frame
		if s.level("cat") == 3:
			break
	var a := st()
	ok("kind_acts", lv_lady == 1 and s.level("cat") == 3 and a["stamps"].has("wool") and a["stamps"].has("fish"),
		{"lady": lv_lady, "cat": s.level("cat"), "cat_mode": a["cat"]["mode"], "stamps": a["stamps"]})

## Turn two timed as a player would do it: from her step, round to the back, in by the flap,
## the lunch, out again, before she is back (her 21 s at the door).
func case_turn2_time() -> void:
	dbg({"done": 1, "level": {"cat": 2}})
	dbg({"lady": "fuss", "dog": [-1.15, 0.02, -2.4], "yaw": -PI * 0.5})
	await wait(5)
	var t0: float = s.game_t
	await route([Vector3(3.0, 0, -3.6), Vector3(3.0, 0, -9.5), Vector3(1.2, 0, -9.8), Vector3(1.2, 0, -8.2), Vector3(1.3, 0, -7.6)], 400)
	await hop(Vector3(0, 0, 1))
	await steer_to(Vector3(1.15, 0, -6.3), 120, false, 0.15, true)
	await face(Vector3(-1, 0, 0))
	for i in 30:
		if s.dog.target == s.lunch:
			break
		s.drive = Vector3(-0.15, 0, 0)
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	await wait(3)
	s._grab()
	await wait(10)
	var got: bool = s.dog.carrying == s.lunch
	await route([Vector3(1.2, 0, -7.9), Vector3(1.2, 0, -8.4), Vector3(1.2, 0, -9.7)], 300)
	var t_out: float = s.game_t - t0
	var a := st()
	ok("turn2_time", got and not s.corner.in_room(dpos()) and a["lady"]["lines"]["tut"] == 0 and t_out < 21.0,
		{"got": got, "out_s": snappedf(t_out, 0.1), "window_s": s.lady.fuss_for, "lady": a["lady"]["plan"], "zone": a["zone"]})

## What the cat's level changes: 1 lets a walking dog right up; 2 comes to a bark; 3 comes when near.
func case_cat_levels() -> void:
	var res := {}
	# level 1: walk right up to the wall foot, no sitting: it stays
	dbg({"level": {"cat": 1}, "dog": [1.5, 0.02, -2.8], "yaw": -PI * 0.5})
	await steer_to(Vector3(3.7, 0, -2.8), 300, false, 0.15, true)
	await wait(60)
	res["l1_walk_up"] = s.cat.mode
	# level 2: a bark from 9 m brings it down to the dog
	dbg({"cat_home": true, "level": {"cat": 2}, "dog": [-4.5, 0.02, -0.5], "yaw": -PI * 0.5})
	await wait(10)
	dbg({"bark": true})
	for i in 200:
		await get_tree().physics_frame
		if s.cat.mode in ["rub", "follow"]:
			break
	res["l2_bark"] = s.cat.mode
	# level 3: just come near, it comes down at once
	dbg({"cat_home": true, "level": {"cat": 3}, "dog": [1.0, 0.02, -2.8], "yaw": -PI * 0.5})
	await wait(5)
	await steer_to(Vector3(1.6, 0, -2.8), 200, false, 0.15, true)
	for i in 120:
		await get_tree().physics_frame
		if s.cat.mode in ["hop", "rub", "follow"]:
			break
	res["l3_near"] = s.cat.mode
	ok("cat_levels", res["l1_walk_up"] == "wall" and res["l2_bark"] in ["rub", "follow"] and res["l3_near"] in ["hop", "rub", "follow"], res)

## Sitting for a pat by her at her door raises her friendship (once a day); a friend pats on the sill.
func case_door_pat() -> void:
	dbg({"lady": "fuss", "dog": [-0.4, 0.02, -3.2], "yaw": 0.6})
	await wait(5)
	dbg({"sit": true})
	await wait(90)
	var lv1: int = s.level("old_lady")
	dbg({"sit": false})
	await wait(5)
	dbg({"sit": true})
	await wait(900)
	var lv2: int = s.level("old_lady")
	var a := st()
	ok("door_pat", lv1 == 1 and lv2 == 1 and a["lady"]["counts"]["pat"] >= 2 and a["stamps"].has("pat"), {"lv": [lv1, lv2], "counts": a["lady"]["counts"], "stamps": a["stamps"]})

## The opening look: it ends by itself and hands the camera back; a key press ends it at once.
func case_intro() -> void:
	var it := StoryIntro.new()
	it.setup(s)
	s.add_child(it)
	s.intro = it
	await wait(2)
	var on: bool = s.get_viewport().get_camera_3d() == it
	var n := int(it.length() * 60.0) + 30
	await wait(n)
	var back1: bool = s.get_viewport().get_camera_3d() == s.cam and not is_instance_valid(it)
	var it2 := StoryIntro.new()
	it2.setup(s)
	s.add_child(it2)
	await wait(3)
	var ev := InputEventKey.new()
	ev.pressed = true
	ev.keycode = KEY_W
	ev.physical_keycode = KEY_W
	Input.parse_input_event(ev)
	await wait(3)
	var ev2 := InputEventKey.new()
	ev2.pressed = false
	ev2.keycode = KEY_W
	ev2.physical_keycode = KEY_W
	Input.parse_input_event(ev2)
	await wait(2)
	var back2: bool = s.get_viewport().get_camera_3d() == s.cam
	ok("intro", on and back1 and back2, {"on": on, "ends_by_itself": back1, "key_skips": back2, "seconds": snappedf(it2.length() if is_instance_valid(it2) else 0.0, 0.1)})

# ---------------------------------------------------------------- third pass: small things worth doing twice
## Each of the ten small things, done three times: three DIFFERENT answers in turn; then a
## fourth time that comes round again; her line when she watches, the cat's when only it
## does, nobody's when neither; and the marks that stay.
func _id(T: StoryThings, k := "") -> String:
	return (T.said.get(k, T.last_key) as String).split(":")[1]

func case_answers_each() -> void:
	var T: StoryThings = s.things
	var got := {}
	var log := {}
	var cat_spot: Vector3 = s.cat.p
	# the things done at a spot: the dog put there, the real verb
	var at := {"dig": [Vector3(3.45, 0.02, -6.0), func(): T._dig()],
		"drink": [Vector3(-2.45, 0.02, -3.5), func(): T._drink()],
		"bell": [Vector3(-1.86, 0.02, 1.95), func(): T._ring()],
		"bath": [Vector3(-3.95, 0.02, -1.1), func(): T._bath()],
		"hose": [Vector3(3.2, 0.02, -6.9), func(): T._hose()]}
	s.lady.table_t = 4.0                       # she looks down at her plate: the cat answers
	for k in at:
		got[k] = []
		for i in 4:
			dbg({"dog": [at[k][0].x, at[k][0].y, at[k][0].z], "yaw": 0.0})
			await wait(4)
			if k == "drink":
				dbg({"dog": [T.can_at.x + 0.7, 0.02, T.can_at.z], "yaw": 0.0})
				await wait(2)
			(at[k][1] as Callable).call()
			got[k].append(_id(T, k))
			await wait(260)                    # the can stands up again, the swing dies
	# the town's birds and line, answered (their own fire is the kit's)
	for k in ["birds", "line"]:
		got[k] = []
		for i in 4:
			if k == "birds":
				T.birds_up({"pos": StoryThings.BATH})
			else:
				T.line_pulled({"pos": Vector3(-1.6, 0.0, -11.35)})
			got[k].append(_id(T, k))
			await wait(30)
	# carried things: slippers (to the mat, then away), the wool, the lost glove/hat/trowel
	got["slipper"] = []
	for i in 3:
		var sl: StoryCarry = s.slippers[i % 2]
		var to: Vector3 = StoryThings.MAT + Vector3(0, -0.12, 0.3) if i == 0 else Vector3(1.0 + i, 0.02, -1.0)
		dbg({"dog": [to.x, 0.02, to.z], "yaw": 0.0})
		await wait(3)
		s.dog.grab(sl)
		await wait(10)
		s.dog.drop()
		await wait(20)
		got["slipper"].append(_id(T, "slipper"))
	got["wool"] = []
	for i in 3:
		dbg({"dog": [-3.2, 0.02, -1.0], "yaw": 0.0})
		await wait(3)
		s.dog.grab(s.wool)
		await steer_to(Vector3(-1.5, 0, 0.5), 200)
		got["wool"].append(_id(T, "wool"))
		s.dog.drop()
		await wait(10)
	got["lost"] = []
	for i in 3:
		var it: StoryCarry = s.lost[s.lost_i]
		if it.state != "home":
			it.return_home()
		dbg({"dog": [CornerWorld.BASKET.x + 0.6, 0.02, CornerWorld.BASKET.z + 0.4], "yaw": 0.0})
		await wait(3)
		s.dog.grab(it)
		await wait(5)
		s.dog.drop()
		await wait(10)
		got["lost"].append(_id(T, "lost"))
	# three different answers in turn for every thing; the fourth comes round to the first
	var three := true
	for k in got:
		var g: Array = got[k]
		if g.size() < 3 or g[0] == g[1] or g[1] == g[2] or g[0] == g[2]:
			three = false
		if g.size() >= 4 and g[3] != g[0]:
			three = false
	# who answers: the lady looking out, the cat on its wall, nobody
	dbg({"dog": [3.45, 0.02, -6.0], "yaw": 0.0})
	await wait(4)
	s.lady.table_t = 9.4
	T._dig()
	log["who_lady"] = (T.said["dig"] as String).split(":")[2]
	await wait(5)
	s.lady.table_t = 4.0
	T._dig()
	log["who_cat"] = (T.said["dig"] as String).split(":")[2]
	s.cat.pose_at(Vector3(9.0, 0.0, -4.0), "follow")
	await wait(5)
	T._dig()
	log["who_none"] = (T.said["dig"] as String).split(":")[2]
	var sn := T.snapshot()
	log["marks"] = {"holes": sn["holes"], "prints": sn["prints"], "trail": sn["trail"], "crook": sn["crook"], "feathers": sn["feathers"],
		"sock": sn["sock"], "hose": sn["hose"], "hat": sn["hat"], "boot": T.boot != null, "pegs": T.pegs != null, "trowel": T.trowel != null}
	log["got"] = got
	log["repeats"] = T.repeats
	var m: Dictionary = log["marks"]
	ok("answers_each", three and T.repeats == 0 and log["who_lady"] == "lady" and log["who_cat"] == "cat" and log["who_none"] == ""
		and m["holes"] == 3 and m["prints"] > 4 and m["trail"] > 3 and m["crook"] > 0.3 and m["feathers"] >= 1 and m["sock"]
		and m["hose"] > 1.0 and m["hat"] and m["boot"] and m["pegs"] and m["trowel"], log)

## TEN MINUTES of a dog driven with the stick doing only small things, in a shuffled order and
## often the same thing twice running: never the same answer twice in a row.
func case_answers_10min() -> void:
	var T: StoryThings = s.things
	var rng := RandomNumberGenerator.new()
	rng.seed = 105
	var f0 := Engine.get_physics_frames()
	var done := {}
	var stuck := 0
	var prev := ""
	var bag: Array = []
	var twice := 0
	while Engine.get_physics_frames() - f0 < 36000:
		if bag.is_empty():
			bag = ["dig", "drink", "bell", "bath", "hose", "birds", "slipper", "wool", "lost"]
			for i in range(bag.size() - 1, 0, -1):
				var j := rng.randi_range(0, i)
				var t = bag[i]
				bag[i] = bag[j]
				bag[j] = t
		var k: String = prev if prev != "" and rng.randf() < 0.35 and twice == 0 else bag.pop_back()
		twice = 1 if k == prev else 0
		prev = k
		var n0 := T.answer_log.size()
		if not await _do_thing(k):
			stuck += 1
		if T.answer_log.size() > n0:
			done[k] = int(done.get(k, 0)) + 1
		await wait(rng.randi_range(60, 200))
	ok("answers_10min", T.repeats == 0 and T.answer_log.size() >= 60 and done.size() >= 8,
		{"answers": T.answer_log.size(), "repeats": T.repeats, "per_thing": done, "stuck": stuck,
		"game_s": snappedf((Engine.get_physics_frames() - f0) / 60.0, 0.1), "last": T.answer_log.slice(T.answer_log.size() - 6)})

## Go to a small thing with the stick and do it. False if the dog could not get there
## (she is then put there, so the ten minutes go on).
func _go(p: Vector3, via := []) -> bool:
	var ok_ := true
	for q in via:
		if not await steer_to(q, 360, false, 0.35):
			ok_ = false
			break
	if ok_ and not await steer_to(p, 360, false, 0.2):
		ok_ = false
	if not ok_:
		dbg({"dog": [p.x, 0.02, p.z]})
		await wait(3)
	return ok_

func _passage(p: Vector3) -> Array:
	# into the passage by its mouth when she is out on the lawn, out again the same way
	return [Vector3(3.3, 0, -3.2)] if (dpos().z > -4.2) != (p.z > -4.2) else []

func _do_thing(k: String) -> bool:
	var T: StoryThings = s.things
	var r := true
	match k:
		"dig":
			r = await _go(Vector3(3.45, 0, -6.0), _passage(Vector3(0, 0, -6)))
			await face(Vector3(1, 0, 0))
			s._grab()
		"hose":
			r = await _go(Vector3(3.25, 0, -6.95), _passage(Vector3(0, 0, -6)))
			await face(Vector3(0.3, 0, -0.7))
			s._grab()
		"drink":
			r = await _go(T.can_at + Vector3(0.75, 0, 0), _passage(Vector3(0, 0, 0)))
			await face(Vector3(-1, 0, 0))
			s._grab()
		"bell":
			r = await _go(Vector3(-1.86, 0, 1.95), _passage(Vector3(0, 0, 0)))
			await face(Vector3(0, 0, 1))
			s._grab()
		"bath":
			r = await _go(Vector3(-3.9, 0, -1.1), _passage(Vector3(0, 0, 0)))
			await face(Vector3(-1, 0, 0))
			s._grab()
		"birds":
			r = await _go(Vector3(-3.4, 0, -0.2), _passage(Vector3(0, 0, 0)))
			s.dog.bark_cd = 0.0
			s.dog.bark()
		"slipper":
			var sl: StoryCarry = s.slippers[0] if s.slippers[0].pos().distance_to(dpos()) < s.slippers[1].pos().distance_to(dpos()) else s.slippers[1]
			r = await _go(sl.pos() + (dpos() - sl.pos()).normalized() * 0.55, _passage(Vector3(0, 0, 0)))
			s.dog.grab(sl)
			await wait(5)
			var to: Vector3 = StoryThings.MAT + Vector3(0, 0, 0.45) if s.things.n.get("slipper", 0) % 2 == 0 else Vector3(-2.5 + randf() * 5.0, 0, -0.5 + randf())
			await steer_to(to, 300)
			s.dog.drop()
		"wool":
			r = await _go(s.wool.pos() + (dpos() - s.wool.pos()).normalized() * 0.5, _passage(Vector3(0, 0, 0)))
			s.dog.grab(s.wool)
			await wait(5)
			await steer_to(CornerWorld.BASKET + Vector3(0.5, 0, 0.6), 400)
			s.dog.drop()
		"lost":
			var it: StoryCarry = s.lost[s.lost_i]
			if it.state != "home" and it.state != "dropped":
				return true                    # the next lost thing has not turned up yet
			r = await _go(it.pos() + (dpos() - it.pos()).normalized() * 0.5, _passage(Vector3(0, 0, 0)))
			s.dog.grab(it)
			await wait(5)
			await steer_to(CornerWorld.BASKET + Vector3(0.5, 0, 0.6), 400)
			s.dog.drop()
	await wait(10)
	return r

# ---------------------------------------------------------------- hide and seek with the cat (the book's M12)
## Ask for the game: a friend cat, the dog standing still at the foot of its wall, a soft bark.
func _hs_ask(done_before := 0) -> bool:
	s.save_file.mission("hide_seek")["done"] = done_before
	s.save_file.mission("hide_seek")["done_at"] = 0.0
	s.hs_mission.running = false
	s._begin_hide()
	dbg({"level": {"cat": 2}})
	dbg({"dog": [StoryHide.WALL_FOOT.x - 0.3, 0.02, StoryHide.WALL_FOOT.z], "yaw": -PI * 0.5})
	await wait(20)
	s.dog.bark_cd = 0.0
	s.dog.bark()
	await wait(2)
	return s.hide.state in ["count", "cat_count"]

func _hs_until(states: Array, n: int) -> void:
	for i in n:
		if s.hide.state in states:
			return
		await get_tree().physics_frame

## Go near where the cat hid (as a player who followed the ribbon would) and sit.
func _hs_find() -> bool:
	var at: Vector3 = StoryHide.SPOTS[s.hide.spot_id]["at"]
	for i in 900:
		if s.hide.path_i >= s.hide.path.size() - 1:
			break
		await get_tree().physics_frame
	var from := Vector3(at.x, 0, at.z) + (StoryHide.WALL_FOOT - Vector3(at.x, 0, at.z)).normalized() * 1.1
	dbg({"dog": [from.x, 0.02, from.z]})
	await wait(10)
	s.dog.sitting = true
	await wait(4)
	s.dog.sitting = false
	return s.hide.state == "found"

func case_hs_low() -> void:
	var log := {}
	log["asked"] = await _hs_ask(0)
	log["turn"] = s.hide.turn_id
	log["count_shot"] = s.cam.shot != null
	log["count_label"] = s.hide.count_label.visible
	log["panel_count"] = s.ui.mission_line
	await wait(int(StoryHide.COUNT_S * 60) + 10)
	log["seek"] = s.hide.state
	log["shot_after"] = s.cam.shot == null
	log["panel_seek"] = s.ui.mission_line
	log["ribbon"] = s.hide.ribbon_on
	# the sniff view: the button glides into her eyes; the cat's ribbon shows
	s._on_ui("sniff")
	await wait(50)
	log["sniff_k"] = snappedf(s.hide.scam.k, 0.01)
	log["ribbon_vis"] = snappedf(float(s.hide.scent.vis.get("animal", 0.0)), 0.01)
	log["sniff_cam"] = get_viewport().get_camera_3d() == s.hide.scam
	s._on_ui("sniff")
	await wait(50)
	log["back_cam"] = get_viewport().get_camera_3d() == s.cam
	var spots := []
	var found := 0
	var low := true
	for r in 3:
		spots.append(s.hide.spot_id)
		if float((StoryHide.SPOTS[s.hide.spot_id]["at"] as Vector3).y) > 0.4 and s.hide.spot_id != "veg":
			low = false
		if await _hs_find():
			found += 1
		await _hs_until(["between", "done"], 900)
		if r < 2:
			log["between_%d" % r] = s.hide.state
			dbg({"dog": [StoryHide.WALL_FOOT.x - 0.3, 0.02, StoryHide.WALL_FOOT.z]})
			await wait(10)
			log["again_%d" % r] = s.hide.state
			await _hs_until(["seek"], 400)
	await wait(30)
	var a := st()
	log["spots"] = spots
	log["found"] = found
	log["won"] = s.hide.won
	log["done"] = a["hs"]["done"]
	log["cat_lv"] = s.level("cat")
	log["stamp"] = s.stamp_log.has("found_you")
	var fresh: bool = spots.size() == 3 and spots[0] != spots[1] and spots[1] != spots[2]
	ok("hs_low", log["asked"] and log["turn"] == "low" and log["count_shot"] and log["count_label"] and log["seek"] == "seek"
		and log["shot_after"] and log["ribbon"] and log["sniff_k"] > 0.95 and log["ribbon_vis"] > 0.9 and log["sniff_cam"] and log["back_cam"]
		and found == 3 and fresh and low and log["won"] and log["done"] == 1 and log["cat_lv"] == 3 and log["stamp"]
		and log["between_0"] == "between" and log["again_0"] == "count", log)

## The way it goes wrong: a run near its spot or a loud bark sends it to another spot; a
## soft bark too far away finds nothing; nobody coming for a long while: it gives up.
func case_hs_wrong() -> void:
	var log := {}
	await _hs_ask(0)
	await wait(int(StoryHide.COUNT_S * 60) + 10)
	for i in 900:
		if s.hide.path_i >= s.hide.path.size() - 1:
			break
		await get_tree().physics_frame
	var sp0: String = s.hide.spot_id
	var at: Vector3 = StoryHide.SPOTS[sp0]["at"]
	# a sprint toward it along its own way there (always open ground)
	var via0: Array = StoryHide.SPOTS[sp0]["via"]
	var from: Vector3 = via0[via0.size() - 1]
	if from.y > 0.5:
		from = via0[0]
	# far enough back along that way to be at a full run inside 3.5 m (the kennel's last
	# point is 0.8 m from it: she never got past a trot there)
	var k0 := via0.size() - 1
	for k in range(via0.size() - 1, -1, -1):
		var v: Vector3 = via0[k]
		var dv := Vector2(v.x - at.x, v.z - at.z).length()
		if v.y < 0.5 and dv >= 2.5:
			from = v
			k0 = k
			break
	dbg({"dog": [from.x, 0.02, from.z]})
	await wait(5)
	# at a run along the rest of its way (the way is open ground), then at the spot
	for k in range(k0 + 1, via0.size()):
		var v: Vector3 = via0[k]
		if v.y < 0.5:
			await steer_to(Vector3(v.x, 0, v.z), 90, true, 0.4)
	await steer_to(Vector3(at.x, 0, at.z), 60, true, 0.2)
	s.drive = Vector3.ZERO
	await wait(10)
	log["slip_run"] = [sp0, s.hide.spot_id, s.hide.slips]
	# a loud bark near it (running, so not soft)
	for i in 900:
		if s.hide.path_i >= s.hide.path.size() - 1:
			break
		await get_tree().physics_frame
	var sp1: String = s.hide.spot_id
	var via1: Array = StoryHide.SPOTS[sp1]["via"]
	var from1: Vector3 = via1[via1.size() - 1]
	if from1.y > 0.5:
		from1 = via1[0]
	dbg({"dog": [from1.x, 0.02, from1.z]})
	await wait(5)
	s.drive = (StoryHide.WALL_FOOT - from1).normalized() * 0.5
	await wait(20)
	s.dog.bark_cd = 0.0
	s.dog.bark()
	s.drive = Vector3.ZERO
	await wait(10)
	log["slip_bark"] = [sp1, s.hide.spot_id, s.hide.slips]
	# a soft bark far from it: nothing
	dbg({"dog": [StoryHide.WALL_FOOT.x - 3.0, 0.02, StoryHide.WALL_FOOT.z + 2.0]})
	await wait(30)
	s.dog.bark_cd = 0.0
	s.dog.bark()
	await wait(10)
	log["far_soft"] = s.hide.state
	# nobody comes: bored, back up its wall; the mission goes back to asking
	s.hide.t = StoryHide.BORED_S + 1.0
	await wait(10)
	log["bored"] = s.hide.state
	await wait(30)
	log["step_after"] = st()["hs"]["step"]
	log["cat_mode"] = s.cat.mode
	ok("hs_wrong", log["slip_run"][2] >= 1 and log["slip_run"][0] != log["slip_run"][1] and log["slip_bark"][2] >= 2
		and log["slip_bark"][0] != log["slip_bark"][1] and log["far_soft"] == "seek" and log["bored"] == "idle"
		and log["step_after"] == "ask" and log["cat_mode"] == "wall", log)

## The second time: it hides UP HIGH, and the ribbon climbs to it.
func case_hs_high() -> void:
	var log := {}
	log["asked"] = await _hs_ask(1)
	log["turn"] = s.hide.turn_id
	await wait(int(StoryHide.COUNT_S * 60) + 10)
	var high := 0
	var found := 0
	for r in 3:
		if float((StoryHide.SPOTS[s.hide.spot_id]["at"] as Vector3).y) > 0.4:
			high += 1
		var top := 0.0
		for p in (s.hide.scent.ribbons[0].pts as PackedVector3Array):
			top = maxf(top, p.y)
		log["ribbon_top_%d" % r] = snappedf(top, 0.01)
		if await _hs_find():
			found += 1
		await _hs_until(["between", "done"], 900)
		if r < 2:
			dbg({"dog": [StoryHide.WALL_FOOT.x - 0.3, 0.02, StoryHide.WALL_FOOT.z]})
			await wait(10)
			await _hs_until(["seek"], 400)
	await wait(30)
	log["high"] = high
	log["found"] = found
	log["won"] = s.hide.won
	log["say"] = StoryData.MISSIONS["hide_seek"]["steps"][3]["say_turn"]["high"]
	ok("hs_high", log["asked"] and log["turn"] == "high" and high == 3 and found == 3 and log["won"] and log["ribbon_top_0"] > 0.5, log)

## Turned round (the third time): the cat counts on its wall; the dog hides behind the
## water butt and keeps still for 20 s: she wins, and the cat comes to her.
func case_hs_turned() -> void:
	var log := {}
	log["asked"] = await _hs_ask(2)
	log["turn"] = s.hide.turn_id
	log["state"] = s.hide.state
	log["panel"] = s.ui.mission_line
	# hide: into the passage behind the butt, with the stick, walking
	await route([Vector3(3.3, 0, -3.8), Vector3(3.3, 0, -6.4), StoryHide.DOG_HIDES[0]], 400, false, true)
	log["hid_at"] = s.hide.hiding_spot()
	await wait(int(StoryHide.CAT_COUNT_S * 60))
	log["seeking"] = s.hide.state
	var t0 := Engine.get_physics_frames()
	for i in int((StoryHide.HOLD_S + 3.0) * 60):
		await get_tree().physics_frame
		if s.hide.won:
			break
	log["held_s"] = snappedf(s.hide.hold_t, 0.1)
	log["won"] = s.hide.won
	await wait(30)
	log["done"] = st()["hs"]["done"]
	ok("hs_turned", log["asked"] and log["turn"] == "turned" and log["state"] == "cat_count" and log["hid_at"] == 0
		and log["seeking"] == "cat_seek" and log["won"] and log["held_s"] >= StoryHide.HOLD_S - 0.5 and log["done"] == 3, log)

## Turned round, going wrong: out in the open when it opens its eyes ("Mew!", found, ask
## again); hidden but barking while it is near: found.
func case_hs_turned_wrong() -> void:
	var log := {}
	await _hs_ask(2)
	dbg({"dog": [0.0, 0.02, -1.0]})
	await wait(int((StoryHide.CAT_COUNT_S + 3.5) * 60))
	log["open"] = [s.hide.state, s.hide.caught_by_cat]
	await wait(30)
	log["step_after"] = st()["hs"]["step"]
	await _hs_ask(2)
	dbg({"dog": [StoryHide.DOG_HIDES[0].x, 0.02, StoryHide.DOG_HIDES[0].z]})
	await wait(int(StoryHide.CAT_COUNT_S * 60) + 10)
	# let the cat come near, then bark
	for i in 900:
		await get_tree().physics_frame
		if Vector2(s.cat.p.x - dpos().x, s.cat.p.z - dpos().z).length() < 4.5:
			break
	s.dog.bark_cd = 0.0
	s.dog.bark()
	await wait(5)
	log["bark"] = [s.hide.state, s.hide.caught_by_cat]
	ok("hs_turned_wrong", log["open"][0] == "idle" and log["open"][1] == 1 and log["step_after"] == "ask"
		and log["bark"][0] == "idle" and log["bark"][1] == 2, log)

## (5 Dec) The panel names ONLY the mission the player is in, or nothing: at the start
## nothing (the hearts only); walking the cat to her step, "Her lunch"; the cat counting,
## "Hide and seek with the cat"; never a second title beside it. Asking for the game is
## still refused with something in her mouth.
func case_hs_panel() -> void:
	var log := {}
	await wait(5)
	log["start"] = [s.ui.mission_title, s.ui.mission_line, s.ui.mission_other]
	s.mission.step = 2
	s._panel()
	log["lunch_in"] = [s.ui.mission_title, s.ui.mission_other]
	s.mission.step = 0
	log["asked"] = await _hs_ask(0)
	await wait(3)
	log["hs_in"] = [s.ui.mission_title, s.ui.mission_other, s.ui.mission_line]
	await fresh()
	dbg({"level": {"cat": 2}})
	dbg({"dog": [StoryHide.WALL_FOOT.x - 0.3, 0.02, StoryHide.WALL_FOOT.z], "give": "wool"})
	await wait(10)
	s.dog.bark_cd = 0.0
	s.dog.bark()
	await wait(3)
	log["with_wool"] = s.hide.state
	ok("hs_panel", log["start"][0] == "" and log["start"][1] == "" and log["start"][2] == ""
		and log["lunch_in"][0] == "Her lunch" and log["lunch_in"][1] == ""
		and log["hs_in"][0] == "Hide and seek with the cat" and log["hs_in"][1] == "" and log["with_wool"] == "idle", log)

## (5 Dec) A bubble is never cut by the screen's edge and never huge: on her sill, the
## lens close behind the dog, "Oh! Hello, you" over her head stays inside the picture,
## under the HUD's pill and paw prints (56 px), at a line of 30 px or less (of 390).
func case_bubble_kept() -> void:
	get_tree().root.size = Vector2i(844, 390)
	dbg({"dog": [2.0, CornerWorld.SILL_Y + 0.02, -6.3], "yaw": PI * 0.5})
	await wait(30)
	s.lady.say("Oh! Hello, you", 3.0)
	await wait(6)
	var k: Dictionary = s.bubbles.last
	var r: Array = k.get("rect", [0, 0, 0, 0])
	var v: Array = k.get("view", [0, 0])
	var inside: bool = r[0] >= 0.0 and r[1] >= 55.0 and r[0] + r[2] <= v[0] + 0.5 and r[1] + r[3] <= v[1] + 0.5
	get_tree().root.size = Vector2i(64, 64)
	ok("bubble_kept", k.get("text", "") == "Oh! Hello, you" and inside and float(k.get("px", 99)) <= 30.0 * float(v[1]) / 390.0 + 0.1
		and float(v[1]) == 390.0, {"kept": k, "clamped_frames": s.bubbles.clamped})

## (5 Dec) The old lady wears the CAST lane's body (OLD LADY READY): the street figure is
## hidden; at her table she sits; at her door she stands and pats the cat; a hello on her
## bench is a pat, a held-out hand for a thing, a biscuit held up for Up; she is never
## greeted twice (the cast body stays out of the group); she shows her friendship look.
func case_lady_cast() -> void:
	var L = s.lady
	var log := {}
	await wait(20)
	var b = L.cast_body.body if L.cast_body != null else null
	log["worn"] = b != null and not L.model.visible
	log["greetables"] = get_tree().get_nodes_in_group("greetable").filter(func(n): return n == b).size()
	log["table"] = [b.pose_name if b else "", snappedf(float(b.w_sit) if b else 0.0, 0.01)]
	dbg({"lady": "fuss", "level": {"old_lady": 2}})
	await wait(80)
	log["fuss"] = [b.pose_name, b.acting(), b.friend]
	dbg({"lady": "table"})
	L._sit_on_bench()
	dbg({"dog": [L.greet_spot().x, 0.02, L.greet_spot().z], "yaw": 0.0})
	await wait(20)
	L.on_dog_hello(s.dog)
	await wait(10)
	log["pat"] = [b.pose_name, b.acting(), L.greet_as]
	await wait(150)
	L.trick_i = 2
	L._greet("hold", 6.0)
	await wait(30)
	var hand: Vector3 = L.cast_body.hand_point()
	log["up_hand_y"] = snappedf(hand.y, 0.01)
	log["up_act"] = b.acting()
	log["up_pose"] = [b.pose_name, snappedf(float(b.w_sit), 0.01), L.plan, snappedf(float(L.sit_w), 0.01), L.state]
	# the trick the player starts (the bridge's "trick", as the picture did)
	L.trick_i = -1
	L.greet_left = 0.0
	await wait(10)
	s._debug({"trick": true})
	await wait(60)
	log["trick_pose"] = [b.pose_name, snappedf(float(b.w_sit), 0.01), L.plan, snappedf(float(L.sit_w), 0.01), L.state, L.trick_name()]
	var far = L.cast_body.far
	log["far"] = [int(far.cost().get("tris", 0)) if far else 0, far.pose_name if far else ""]
	ok("lady_cast", log["worn"] and log["greetables"] == 0 and log["far"][0] > 0 and log["far"][0] < 1200 and log["far"][1] == "sit" and log["table"][0] == "sit" and log["table"][1] > 0.8
		and log["fuss"][0] == "stand" and log["fuss"][1] == "pat" and log["fuss"][2] == 2
		and log["pat"][1] == "pat" and log["up_act"] == "give" and log["up_hand_y"] > 1.15, log)



## Her face: it smiles, and is surprised (an O) when she says something surprised. Since
## 5 Dec she wears the CAST lane's face (its mood "surprised"); StoryFace when the switch is off.
func case_face() -> void:
	await wait(10)
	var a := st()
	var on: bool = a["face"]["on"]
	var o0: bool = a["face"]["o"]
	s.lady.say("Well I never", 1.0)
	await wait(3)
	var o1: bool = st()["face"]["o"]
	await wait(80)
	var o2: bool = st()["face"]["o"]
	ok("face", on and not o0 and o1 and not o2, {"on": on, "o": [o0, o1, o2], "cast": s.lady.cast_body != null})

# ---------------------------------------------------------------- THE HELLO (contract of 01:40 UTC 5 Dec)
const CAT_FOOT := [3.2, 0.02, -3.2]          # 0.85 m from the foot of the cat's wall, under its sunny spot
const BENCH_FRONT := [-4.2, 0.02, -1.9]      # on her lawn, in front of her bench (she faces south)

func _hello() -> void:
	dbg({"paw": true})
	await wait(2)

func _answers(who: Node) -> Array:
	return who.hello_log.duplicate()

## The three residents (the cat, the old lady, since 5 Dec the child) are greetable with the contract's
## methods; the cast bodies the cat and the old lady wear are not;
## the corner's own paw shows only for one in front of her nose (and steps aside for the DOG lane's).
func case_hello_contract() -> void:
	var g: Array = get_tree().get_nodes_in_group("greetable")
	var names := []
	var methods := true
	for n in g:
		names.append(str(n.name))
		methods = methods and n.has_method("on_dog_hello") and n.has_method("greet_spot") and n.has_method("hello_kind") \
			and str(n.hello_kind()) in ["pat", "play", "give", "ask"]
	dbg({"dog": CAT_FOOT, "yaw": -PI * 0.5})
	await wait(4)
	var facing_cat: Node = s.nearest_greetable()
	var btn: bool = s.ui.hello_on
	dbg({"dog": CAT_FOOT, "yaw": PI * 0.5})              # her back to it
	await wait(4)
	var away: Node = s.nearest_greetable()
	var btn_away: bool = s.ui.hello_on
	var dog_btn: bool = s.dog_has_hello()
	ok("hello_contract", g.has(s.cat) and g.has(s.lady) and g.has(s.ball_game.child) and g.size() == 3 and methods and facing_cat == s.cat
		and btn and dog_btn and away == null and not btn_away,
		{"greetable": names, "methods": methods, "facing": str(facing_cat.name) if facing_cat else "", "button": btn,
		"away": str(away.name) if away else "", "dog_lane_button": dog_btn})

## The cat's first thing (and what a hello is worth to it): a stranger on its wall gives her
## the slow blink and knows her; a second hello soon after brings it down nose to nose, it
## rubs along her and follows: a friend.
func case_hello_cat() -> void:
	dbg({"dog": CAT_FOOT, "yaw": -PI * 0.5})
	await wait(8)
	var lv0: int = s.level("cat")
	await _hello()
	var blink: bool = s.cat.blink_t > 0.0
	var lv1: int = s.level("cat")
	var mode1: String = s.cat.mode
	await wait(40)
	await _hello()
	var came := false
	for i in 500:
		await get_tree().physics_frame
		if s.cat.mode in ["hop", "rub"]:
			came = true
		if s.cat.mode == "follow":
			break
	var a := st()
	ok("hello_cat", lv0 == 0 and blink and lv1 == 1 and mode1 == "wall" and came and a["cat"]["mode"] == "follow"
		and a["cat"]["level"] == 2 and int(a["cat"]["counts"].get("hellos", 0)) == 1 and a["cat"]["counts"]["spooks"] == 0,
		{"lv": [lv0, lv1, a["cat"]["level"]], "blink": blink, "answers": _answers(s.cat), "mode": a["cat"]["mode"],
		"counts": a["cat"]["counts"]})

## A friend cat that follows her down onto the lawn.
func _cat_following() -> bool:
	dbg({"level": {"cat": 2}})
	dbg({"dog": CAT_FOOT, "yaw": -PI * 0.5})
	await wait(5)
	await _hello()
	for i in 500:
		await get_tree().physics_frame
		if s.cat.mode == "follow":
			break
	await steer_to(Vector3(0.5, 0, -1.2), 300, false, 0.25, true)
	return s.cat.mode == "follow"

## The second thing: following her, when she stands still it crouches and wiggles at her
## (the invite, the button shows a ball); a hello: a play bow and the chase round the lawn.
func case_hello_cat_play() -> void:
	var fol := await _cat_following()
	var invited := false
	var kind := ""
	var in_view := false
	for i in 480:
		await get_tree().physics_frame
		if s.cat.invite_t > 0.0:
			invited = true
		if invited and s.cat.inviting_front:
			kind = s.cat.hello_kind()
			in_view = s.ui.hello_on and s.dog.greet_near == s.cat
			break
	await _hello()
	var started: bool = s.cat.mode == "play"
	var bow := 0.0
	for i in 600:
		await get_tree().physics_frame
		bow = maxf(bow, float(s.dog.bow_w))
		if s.cat.mode != "play":
			break
	ok("hello_cat_play", fol and invited and in_view and kind == "play" and started and bow > 0.3 and s.cat.mode == "follow"
		and _answers(s.cat).has("play"),
		{"following": fol, "invited": invited, "paw_shows": in_view, "kind": kind, "started": started, "bow": snappedf(bow, 0.01),
		"mode": s.cat.mode, "answers": _answers(s.cat), "invites": s.cat.counts.get("invites", 0)})

## The third thing: she sits: it comes round and sits against her and purrs; she keeps
## sitting: it curls up asleep; a hello opens one eye; she gets up: it stretches and follows.
func case_hello_cat_nap() -> void:
	var fol := await _cat_following()
	dbg({"sit": true})
	var leaned := false
	var near := 9.0
	for i in 200:
		await get_tree().physics_frame
		if s.cat.mode == "lean":
			leaned = true
		if s.cat.mode == "lean" and s.cat.lean_t > 0.2:
			near = Vector2(s.cat.p.x - dpos().x, s.cat.p.z - dpos().z).length()
			break
	var napped := false
	for i in int((StoryCat.NAP_AFTER + 2.0) * 60):
		await get_tree().physics_frame
		if s.cat.mode == "nap":
			napped = true
			break
	await wait(30)
	await _hello()
	await wait(40)
	var still_nap: bool = s.cat.mode == "nap"
	dbg({"sit": false})
	s.drive = Vector3(0, 0, 1)                         # she walks off
	await wait(30)
	s.drive = Vector3.ZERO
	var woke := false
	for i in 120:
		await get_tree().physics_frame
		if s.cat.mode == "wake":
			woke = true
		if s.cat.mode == "follow":
			break
	ok("hello_cat_nap", fol and leaned and near < 0.9 and napped and still_nap and woke and s.cat.mode == "follow"
		and _answers(s.cat).back() == "one_eye",
		{"following": fol, "leaned": leaned, "near_m": snappedf(near, 0.01), "napped": napped, "hello_in_nap": still_nap,
		"woke": woke, "mode": s.cat.mode, "answers": _answers(s.cat)})

## Her first thing: on her bench (after lunch) a hello: she bends, a pat, one heart; a
## second hello soon after is a scratch under the chin (different), no second heart, and
## then a biscuit comes out of her pinny (the third thing's tell).
func case_hello_lady() -> void:
	dbg({"lady_bench": true})
	dbg({"dog": BENCH_FRONT, "yaw": 0.0})
	await wait(10)
	var target: Node = s.nearest_greetable()
	var lv0: int = s.level("old_lady")
	await _hello()
	var bent := 0.0
	for i in 40:
		await get_tree().physics_frame
		bent = maxf(bent, s.lady.greet_k)
	var lv1: int = s.level("old_lady")
	var say1: String = s.lady.bubble.text
	await wait(60)
	await _hello()
	var say2: String = s.lady.bubble.text
	var lv2: int = s.level("old_lady")
	var asked := false
	for i in 200:
		await get_tree().physics_frame
		if s.lady.trick_i >= 0:
			asked = true
			break
	var a := st()
	var ans: Array = _answers(s.lady)
	ok("hello_lady", target == s.lady and lv0 == 0 and bent > 0.8 and lv1 == 1 and lv2 == 1 and ans.slice(0, 3) == ["pat", "chin", "ask_sit"]
		and say1 != say2 and asked and s.lady.biscuit != null and s.lady.biscuit.visible and a["lady"]["plan"] == "bench",
		{"target": str(target.name) if target else "", "lv": [lv0, lv1, lv2], "bent": snappedf(bent, 0.01), "says": [say1, say2],
		"answers": ans, "biscuit": s.lady.biscuit != null and s.lady.biscuit.visible, "plan": a["lady"]["plan"]})

## Her second thing: anything in the dog's mouth near her: her hand comes out (the button
## shows a hand); a hello gives it: her glove (thanks, a heart), her wool, a carrot ("For my
## soup"), and her own lunch, a friend: a laugh, no Tut tut, no paw print, no fall.
func case_hello_lady_give() -> void:
	dbg({"lady_bench": true})
	dbg({"level": {"old_lady": 1}})
	dbg({"dog": BENCH_FRONT, "yaw": 0.0})
	await wait(5)
	var log := {}
	# the glove
	dbg({"give_lost": true})
	await wait(40)
	log["hand_glove"] = snappedf(s.lady.hand_out, 0.01)
	log["kind_glove"] = s.lady.hello_kind()
	var lv_a: int = s.level("old_lady")
	var thanks_a: int = s.lady.lines["thanks"]
	await _hello()
	await wait(150)
	log["glove"] = [s.dog.carrying == null, int(s.lady.lines["thanks"]) - thanks_a, s.level("old_lady") - lv_a]
	# a carrot from her bed
	var car: StoryCarry = s.spawn_thing("carrot", Transform3D(Basis(), dpos() + Vector3(0.3, 0.06, 0)))
	await wait(2)
	s.dog.grab(car)
	await wait(30)
	await _hello()
	await wait(150)
	log["carrot"] = [s.dog.carrying == null, s.lady.bubble.text, car.state]
	# her lunch, as a friend
	dbg({"level": {"old_lady": 2}})
	dbg({"dog": BENCH_FRONT, "yaw": 0.0})
	dbg({"give_lunch": true})
	await wait(40)
	log["hand_lunch"] = snappedf(s.lady.hand_out, 0.01)
	var tut0: int = s.lady.lines["tut"]
	await _hello()
	await wait(150)
	var a := st()
	log["lunch"] = [a["lunch"]["state"], s.level("old_lady"), int(s.lady.lines["tut"]) - tut0, snappedf(float(a["heat"]["heat"]), 0.1)]
	var ans: Array = _answers(s.lady)
	ok("hello_lady_give", log["hand_glove"] > 0.8 and log["kind_glove"] == "give" and log["glove"] == [true, 1, 1]
		and log["carrot"][0] and str(log["carrot"][1]).begins_with("For my soup") and log["hand_lunch"] > 0.8
		and log["lunch"][0] == "home" and log["lunch"][1] == 2 and log["lunch"][2] == 0 and log["lunch"][3] < 10.0
		and ans.has("give_glove") and ans.has("give_carrot") and ans.has("give_lunch"),
		{"log": log, "answers": ans})

## Her third thing: a biscuit held up: "Sit!" (a jump first: "Ha ha, no"), then "Speak!" (a
## bark), then "Up!" (a jump); nobody doing it: she eats it herself; three a day, then none.
func case_hello_lady_trick() -> void:
	dbg({"lady_bench": true})
	dbg({"level": {"old_lady": 2}})
	dbg({"dog": BENCH_FRONT, "yaw": 0.0})
	await wait(5)
	var log := {}
	# ignored: she eats it
	await _hello()
	await wait(200)
	log["asked0"] = s.lady.trick_name()
	await wait(1000)
	log["ignored"] = _answers(s.lady).back()
	s.lady.new_day()
	# Sit (a jump first is wrong)
	await wait(400)
	await _hello()
	for i in 200:
		await get_tree().physics_frame
		if s.lady.trick_i >= 0:
			break
	log["asked1"] = s.lady.trick_name()
	s.dog.jump()
	await wait(50)
	dbg({"sit": true})
	await wait(40)
	# Speak: the next biscuit comes straight out after a good Sit
	for i in 300:
		await get_tree().physics_frame
		if s.lady.trick_i >= 0:
			break
	log["asked2"] = s.lady.trick_name()
	await wait(40)
	s.dog.bark_cd = 0.0
	s.dog.bark()
	await wait(40)
	dbg({"sit": false})
	await wait(30)
	# Up
	for i in 300:
		await get_tree().physics_frame
		if s.lady.trick_i >= 0:
			break
	log["asked3"] = s.lady.trick_name()
	await wait(30)
	s.dog.jump()
	await wait(60)
	log["biscuits"] = s.lady.biscuits
	# her tin is empty: a hello is a chin scratch and nothing more
	await wait(30)
	await _hello()
	await wait(200)
	log["after"] = s.lady.trick_i
	var ans: Array = _answers(s.lady)
	ok("hello_lady_trick", log["asked0"] == "sit" and log["ignored"] == "ate_sit" and log["asked1"] == "sit"
		and ans.has("wrong_jump") and ans.has("biscuit_sit") and log["asked2"] == "speak" and ans.has("biscuit_speak")
		and log["asked3"] == "up" and ans.has("biscuit_up") and log["biscuits"] == 0 and log["after"] == -1
		and s.level("old_lady") == 2,
		{"log": log, "answers": ans, "lv": s.level("old_lady")})

## What a hello is worth: the old lady one heart a day and never past friend on hellos;
## the cat "knows you" for a hello on its wall; a hello never lowers anyone.
func case_hello_worth() -> void:
	dbg({"lady_bench": true})
	dbg({"dog": BENCH_FRONT, "yaw": 0.0})
	await wait(5)
	var lv := []
	for day in 3:
		for k in 2:
			await _hello()
			await wait(int(StoryData.HELLO_AGAIN_S * 60) + 30)      # each a FIRST hello, not a second
		lv.append(s.level("old_lady"))
		s.save_file.data["today"] = {}                              # a new day
		s.lady.new_day()
	# the cat: a stranger on its wall knows her after a hello; never higher than the hello's own worth
	dbg({"dog": CAT_FOOT, "yaw": -PI * 0.5})
	await wait(5)
	var c0: int = s.level("cat")
	await _hello()
	var c1: int = s.level("cat")
	ok("hello_worth", lv == [1, 2, 2] and c0 == 0 and c1 == 1, {"lady_by_day": lv, "cat": [c0, c1], "answers": _answers(s.lady)})

## Her front bench: when her lunch is done for today she goes out to knit; when it comes
## round she goes back in (not while the dog is busy with her) and the round begins.
func case_lady_bench() -> void:
	dbg({"dog": [6.0, 0.02, -1.0], "yaw": 0.0})
	await wait(5)
	s.mission._finish()
	var out := false
	for i in 1500:
		await get_tree().physics_frame
		if s.lady.plan == "bench":
			out = true
			break
	var at: float = s.lady.global_position.distance_to(StoryLady.BENCH_SIT)
	var door_closed: bool = s.corner.door_want == 0.0
	# the dog busy with her: it comes round but she stays out
	dbg({"dog": BENCH_FRONT, "yaw": 0.0})
	await wait(5)
	await _hello()
	s.save_file.mission("her_lunch")["done_at"] = 0.0
	await wait(300)
	var stayed: bool = s.lady.plan == "bench" and not s.mission.running
	# the dog goes off: she goes in, the round begins with her at her table
	dbg({"dog": [6.0, 0.02, -1.0], "yaw": 0.0})
	var back := false
	for i in 2400:
		await get_tree().physics_frame
		if s.mission.running and s.lady.plan == "table":
			back = true
			break
	ok("lady_bench", out and at < 0.1 and door_closed and stayed and back,
		{"out": out, "at_m": snappedf(at, 0.01), "door_closed": door_closed, "stayed": stayed, "back": back,
		"plan": s.lady.plan, "running": s.mission.running})

## Hide and seek never sends the cat under her bench while she sits on it (it hid inside her skirt).
func case_hs_bench_spot() -> void:
	dbg({"lady_bench": true})
	await wait(3)
	var picks := {}
	s.hide.turn_id = "low"
	for i in 60:
		s.hide._choose_spot()
		picks[s.hide.spot_id] = int(picks.get(s.hide.spot_id, 0)) + 1
	var a := st()
	ok("hs_bench_spot", not picks.has("bench") and picks.size() >= 4 and a["lady"]["plan"] == "bench", {"picks": picks})

## Found, the cat stays at her nose 1.6 s and the dog's hello pose takes (so the dog lane's lens swings to her
## side and the player sees them both: from straight behind, her head hid the cat).
func case_hs_found_two_shot() -> void:
	dbg({"level": {"cat": 2}})
	dbg({"hs_spot": "butt"})
	for i in 400:
		await get_tree().physics_frame
		if s.hide.path_i >= s.hide.path.size() - 1:
			break
	var at: Vector3 = StoryHide.SPOTS["butt"]["at"]
	dbg({"dog": [at.x + 0.55, 0.02, at.z + 0.9], "yaw": atan2(0.55, 0.9), "cam_hold": 0})
	await wait(5)
	dbg({"sit": true})
	var found := false
	var hw := 0.0
	var tw := 0.0
	var nose_s := 0.0
	for i in 240:
		await get_tree().physics_frame
		if s.hide.state == "found":
			found = true
			hw = maxf(hw, float(s.dog.hello_w))
			tw = maxf(tw, float(s.cam.get("two_w")) if s.cam.get("two_w") != null else 0.0)
			if s.hide.path_i == 1:
				nose_s += 1.0 / 60.0
	ok("hs_found_two_shot", found and hw > 0.3 and nose_s >= StoryHide.NOSE_S - 0.1 and (tw > 0.3 or s.cam.get("two_w") == null),
		{"found": found, "hello_w": snappedf(hw, 0.01), "two_w": snappedf(tw, 0.01), "nose_s": snappedf(nose_s, 0.01)})


# ---------------------------------------------------------------- THE BALL OVER THE WALL (the book's M4)
const STREET_IN := [Vector3(-1.15, 0, 3.75), Vector3(-1.15, 0, 1.9), Vector3(3.0, 0, -1.2), Vector3(3.0, 0, -9.5)]

func B() -> StoryBall:
	return s.ball_game

## Near the child on the pavement until she throws and the ball lands.
func _ball_start(done_before := 0) -> bool:
	s.save_file.mission("ball")["done"] = done_before
	s.save_file.mission("ball")["done_at"] = 0.0
	dbg({"dog": [4.4, 0.02, 4.5], "yaw": -PI * 0.5})
	for i in 420:
		await get_tree().physics_frame
		if B().landed_over:
			return true
	return false

## Steer to the ball and take it with the player's Grab (paws up where it lies on a top).
func _take_ball(n := 400) -> bool:
	var bp: Vector3 = B().ball.pos()
	await steer_to(bp, n, false, 0.5)
	await face(Vector3(bp.x - dpos().x, 0, bp.z - dpos().z))
	s._grab()
	await wait(100)
	return s.dog.carrying == B().ball

## Bring it to her and drop it at her feet.
func _drop_at_child() -> void:
	var cp: Vector3 = B().child.global_position
	await steer_to(cp, 600, false, 0.95)
	s.dog.drop()
	await wait(80)

## The hook: near her she throws; the ball sails over the cat's wall into the roses; she
## goes on tiptoe at the wall, "Oh no!"; the panel still names nothing until the dog goes after it.
func case_ball_kick() -> void:
	var log := {}
	log["landed"] = await _ball_start(0)
	var near_box := 9.0
	for i in 330:
		await get_tree().physics_frame
		near_box = minf(near_box, Vector2(B().child.global_position.x - 5.4, B().child.global_position.z - 3.3).length())
	log["postbox_clear_m"] = snappedf(near_box, 0.01)
	var b := B().snapshot()
	var bp: Vector3 = B().ball.pos()
	log["ball"] = Item._v(bp)
	log["in_roses"] = StoryBall.ROSES.grow(0.2).has_point(Vector2(bp.x, bp.z))
	log["plan"] = b["plan"]
	log["step"] = b["mission"]["step"]
	log["said"] = b["say"]
	log["panel"] = s.ui.mission_title
	log["child_at_wall"] = B().child.global_position.distance_to(StoryBall.CHILD_WALL) < 0.3
	ok("ball_kick", log["landed"] and log["in_roses"] and log["plan"] == "wall" and log["step"] == "find" and log["panel"] == ""
		and log["child_at_wall"] and log["postbox_clear_m"] > 0.5, log)

## The roses: walked through softly they bend and spring back; trotted through, flattened.
func case_ball_roses() -> void:
	var log := {}
	var R := StoryBall.ROSES
	dbg({"dog": [R.position.x - 0.5, 0.02, R.get_center().y], "yaw": -PI * 0.5})
	await wait(10)
	await steer_to(Vector3(R.end.x + 0.6, 0, R.get_center().y), 400, false, 0.2, true)
	log["walk"] = [B().bent, B().flattened]
	await wait(120)
	var back := 0.0
	for b in B().bushes:
		back = maxf(back, absf((b as Node3D).basis.get_euler().length()))
	log["sprung_back"] = snappedf(back, 0.01)
	await steer_to(Vector3(R.position.x - 0.6, 0, R.get_center().y), 400, true, 0.2)
	log["trot"] = [B().bent, B().flattened]
	ok("ball_roses", log["walk"][0] >= 1 and log["walk"][1] == 0 and log["sprung_back"] < 0.05 and log["trot"][1] >= 1, log)

## THE BOT: the whole mission, turn one. In by her gate and the side passage, the ball out of
## the roses, back to her, dropped at her feet; three throws of fetch; the stamp; a friend.
func case_ball_bot() -> void:
	var log := {}
	log["landed"] = await _ball_start(0)
	await route(STREET_IN, 500)
	log["in_panel"] = s.ui.mission_title
	log["took"] = await _take_ball()
	var back := STREET_IN.duplicate()
	back.reverse()
	await route(back, 500)
	await _drop_at_child()
	log["given"] = B().given
	log["step_after_give"] = B().mission.snapshot()["step"]
	for k in 3:
		for i in 300:
			await get_tree().physics_frame
			if B().fetch_out and B().fly_t < 0.0 and B().ball.state == "dropped":
				break
		log["throw_%d" % k] = Item._v(B().ball.pos())
		var t: bool = await _take_ball(500)
		await _drop_at_child()
		log["fetch_%d" % k] = [t, B().fetches]
	await wait(30)
	log["done"] = B().mission.done_count()
	log["stamp"] = s.stamp_log.has("over_wall")
	log["child_level"] = s.level("child")
	log["log"] = B().log
	ok("ball_bot", log["landed"] and log["took"] and log["given"] and B().fetches >= 3 and log["done"] == 1 and log["stamp"]
		and log["child_level"] >= 2 and log["in_panel"] == "The ball over the wall", log)

## Turns two and three: on the coal bunker's lid, in the water butt: paws up and take it.
func case_ball_turns() -> void:
	var log := {}
	log["landed2"] = await _ball_start(1)
	log["turn2"] = B().turn_id
	log["lid"] = Item._v(B().ball.pos())
	dbg({"dog": [-2.62, 0.02, -10.0], "yaw": PI * 0.5})
	await wait(10)
	log["took2"] = await _take_ball(100)
	log["paws2"] = s.dog.paws_count
	await fresh()
	log["landed3"] = await _ball_start(2)
	log["turn3"] = B().turn_id
	log["butt"] = Item._v(B().ball.pos())
	dbg({"dog": [3.35, 0.02, -6.3], "yaw": PI * 0.5})
	await wait(10)
	log["took3"] = await _take_ball(100)
	log["dug"] = int(s.things.n.get("dig", 0))
	ok("ball_turns", log["landed2"] and log["turn2"] == "bunker" and log["took2"] and log["landed3"] and log["turn3"] == "butt"
		and log["took3"] and log["dug"] == 0, log)

## Run home with it: she stamps her foot and waits sadly at the gap in the dog's fence;
## a hello there gives it back (the cast's give) and the game goes on.
func case_ball_home() -> void:
	var log := {}
	log["landed"] = await _ball_start(0)
	dbg({"dog": [8.6, 0.02, -3.0], "yaw": 0.0, "give": "ball"})
	await wait(20)
	log["carrying"] = s.dog.carrying == B().ball
	for i in 300:
		await get_tree().physics_frame
		if B().plan == "sad" and B().walk_to == null:
			break
	log["plan"] = B().plan
	log["at_gate"] = B().child.global_position.distance_to(StoryBall.CHILD_GATE) < 0.4
	await steer_to(Vector3(8.3, 0, 2.3), 400, false, 0.3)
	await steer_to(B().child.global_position, 300, false, 1.0)
	await wait(40)
	s.dog.say_hello(B().child)
	for i in 400:
		await get_tree().physics_frame
		if B().given:
			break
	log["given"] = B().given
	log["plan_after"] = B().plan
	ok("ball_home", log["landed"] and log["carrying"] and log["plan"] == "sad" and log["at_gate"] and log["given"]
		and log["plan_after"] == "fetch", log)

## Three things with the child, found without a word: a hello (a pat, then she throws her
## ball: a REAL fetch, the corner's ball); with her ball over the wall, a hello: she points to it.
func case_ball_hello() -> void:
	var log := {}
	s.save_file.mission("ball")["done"] = 1
	s.save_file.mission("ball")["done_at"] = Time.get_unix_time_from_system()     # not due: no hook
	var c: Node3D = B().child
	dbg({"dog": [c.global_position.x - 0.9, 0.02, c.global_position.z - 0.3], "yaw": -PI * 0.5})
	await wait(60)
	s.dog.say_hello(c)
	for i in 500:
		await get_tree().physics_frame
		if B().ball.state == "dropped" and B().fly_t < 0.0:
			break
	log["thrown"] = Item._v(B().ball.pos())
	log["out"] = B().ball.state
	log["level"] = s.level("child")
	log["took"] = await _take_ball(400)
	await _drop_at_child()
	log["back"] = B().has_ball
	# (budget) past 9 m she is the cheap build: about 800 triangles instead of 2,868
	var far_tris := 0
	if B().child_far != null:
		far_tris = int(B().child_far.cost().get("tris", 0))
	log["far_tris"] = far_tris
	ok("ball_hello", log["out"] == "dropped" and log["took"] and log["back"] and log["level"] >= 1 and far_tris > 0 and far_tris < 1200, log)

# ---------------------------------------------------------------- STEP 10: the clock
## A listener the rules hang in the group day_listener: what it was told.
class DayEar extends Node:
	var heard: Array = []
	func _ready() -> void:
		add_to_group("day_listener")
	func on_day_part(part: String, fade: float) -> void:
		heard.append([part, fade])

## A fresh save starts at evening; set_part tells every day_listener (part and fade) and the
## WORLD lane's light; a nap moves it on; a night's nap is a new morning, a new day, and her
## lunch (done today) comes round again.
func case_clock_parts() -> void:
	var ear := DayEar.new()
	add_child(ear)
	await wait(3)
	var c: StoryClock = s.clock
	var start: String = c.part
	c.set_part("night", 1.5, "rule")
	await wait(2)
	var told: bool = ear.heard.size() > 0 and ear.heard[-1] == ["night", 1.5]
	var lit: String = str(s.own_light.get("which")) if s.own_light != null else ""
	s.save_file.mission("her_lunch")["done_at"] = 1.0
	s.save_file.mission("her_lunch")["done_day"] = c.day
	var due_before: bool = s.mission.due()
	var d0: int = c.day
	c.advance(0.5, "rule")
	await wait(2)
	ok("clock_parts", start == "evening" and told and lit == "night" and c.part == "morning" and c.day == d0 + 1
		and StoryClock.today == d0 + 1 and not due_before and s.mission.due() and ear.heard[-1][0] == "morning",
		{"start": start, "heard": ear.heard, "lit": lit, "part": c.part, "day": c.day, "due_before": due_before})
	ear.queue_free()

## The day moves by itself (one number for its length; one switch to stop it).
func case_clock_moves() -> void:
	var c: StoryClock = s.clock
	var keep := StoryClock.DAY_MINUTES
	StoryClock.DAY_MINUTES = 0.08              # a 4.8 s day: evening lasts 1.2 s
	s.mission.step = 0
	await wait(100)
	var moved: String = c.part
	StoryClock.AUTO = false
	c.set_part("evening", 0.0, "rule")
	await wait(150)
	var still: String = c.part
	StoryClock.AUTO = true
	StoryClock.DAY_MINUTES = keep
	ok("clock_moves", moved == "night" and still == "evening", {"moved": moved, "still": still, "log": c.log})

## The part NEVER changes while a mission is under way: it waits, then moves when the mission ends.
func case_clock_hold() -> void:
	var c: StoryClock = s.clock
	var keep := StoryClock.DAY_MINUTES
	dbg({"dog": [3.2, 0.02, -9.0], "yaw": 0.0})   # in her side passage, out of her sight
	await wait(5)
	s.dog.grab(s.lunch)                        # her sausages in the dog's mouth: "take it home" is under way
	await wait(5)
	var under: bool = s.in_mission() != null
	StoryClock.DAY_MINUTES = 0.08
	await wait(200)
	var held_part: String = c.part
	var held: bool = c.held
	s.dog.drop(true)
	s.lunch.return_home()                       # back on her plate: the try is over, nothing under way
	await wait(20)
	var after: String = c.part
	StoryClock.DAY_MINUTES = keep
	ok("clock_hold", under and held_part == "evening" and held and after == "night",
		{"under": under, "held_part": held_part, "held": held, "after": after, "step": s.mission.snapshot()["step"]})

# ---------------------------------------------------------------- STEP 10: the evening, from a fresh save
func ev() -> Dictionary:
	return s.evening.snapshot()

func cam_now() -> Camera3D:
	return get_viewport().get_camera_3d()

## Second one: in her basket by the kitchen door, the lens BEHIND her (she faces away from it), at
## evening; the goal line is on screen by second five and says where to go.
func case_ev_second_one() -> void:
	await wait(2)
	var c := cam_now()
	var cf := -c.global_basis.z
	cf.y = 0.0
	var df: Vector3 = s.dog.forward()
	df.y = 0.0
	var away := cf.normalized().dot(df.normalized())
	var head_far: float = s.dog.mouth_pos().distance_to(c.global_position) - s.dog.global_position.distance_to(c.global_position)
	var bk: Vector3 = s.evening.basket_at()
	var in_basket: float = Vector2(dpos().x - bk.x, dpos().z - bk.z).length()
	# (brief 131) the start is the TOWN lane's basket in HOME (HomeBasket, group dog_basket, inside her kitchen)
	var town_basket: bool = s.basket != null and s.basket.get_script() != null and str(s.basket.get_script().get_global_name()) == "HomeBasket" \
		and s.basket.is_in_group("dog_basket") and s.home.is_ancestor_of(s.basket) and StoryEvening.KITCHEN_X.x < bk.x and bk.x < StoryEvening.KITCHEN_X.y
	var line0: String = s.ui.goal_text
	await wait(298)
	var a := st()
	ok("ev_second_one", away > 0.75 and head_far > 0.15 and in_basket < 0.35 and a["clock"]["part"] == "evening" and c == s.cam
		and town_basket and line0 != "" and a["goal"] != "" and a["evening"]["step"] == "out" and a["goal"].find("Out the") >= 0,
		{"away_dot": snappedf(away, 0.01), "head_far": snappedf(head_far, 0.01), "in_basket": snappedf(in_basket, 0.02), "town_basket": town_basket,
		"basket": [snappedf(bk.x, 0.01), snappedf(bk.z, 0.01)], "line_frame2": line0, "line_5s": a["goal"], "step": a["evening"]["step"], "part": a["clock"]["part"]})

## The plan's question: at second thirty, does the line on screen name the evening's prize? Asked
## twice: a player who sat still, and one who went straight out of the gate onto the street.
func case_ev_prize_30() -> void:
	await wait(1800)
	var still: String = s.ui.goal_text
	await fresh()
	await route([Vector3(8.1, 0, -6.95), Vector3(8.0, 0, -5.8), Vector3(7.6, 0, -2.0), Vector3(8.3, 0, 1.8), Vector3(8.3, 0, 3.9), Vector3(6.0, 0, 4.4)], 400)
	var t_out: float = s.game_t
	while s.game_t < 30.0:
		await get_tree().physics_frame
	var went: String = s.ui.goal_text
	ok("ev_prize_30", still.to_lower().find("sausage") >= 0 and went.to_lower().find("sausage") >= 0,
		{"sat_still_30s": still, "went_out_30s": went, "out_at_s": snappedf(t_out, 0.1)})

## Twenty seconds without getting on: a soft pulse of paw prints IN THE WORLD toward the next thing
## (the yard's gate from her basket); never anything stuck to the screen.
func case_ev_hint() -> void:
	for i in 400:
		await get_tree().physics_frame
		if s.evening.step == "out":
			break
	await wait(60 * 18)
	var early: bool = s.evening.hint_on
	await wait(60 * 3)
	var on: bool = s.evening.hint_on
	var h: MeshInstance3D = s.evening.hint
	var toward := -1.0
	if h != null:
		var aabb := h.get_aabb()
		var mid := h.global_transform * aabb.get_center()
		# (brief 131) toward the walk's next point: in HOME's kitchen that is the kitchen door (then her gate);
		# the TOWN lane's basket now faces the sink window with the door at her right shoulder (970708c80)
		var way: Vector3 = s.evening._waypoint(dpos(), s.evening.GATE_OUT)
		toward = Vector2(mid.x - dpos().x, mid.z - dpos().z).normalized().dot(Vector2(way.x - dpos().x, way.z - dpos().z).normalized())
	s.drive = Vector3(0.3, 0, 1.0)              # she gets on: they go
	await wait(40)
	s.drive = Vector3.ZERO
	await wait(5)
	ok("ev_hint", not early and on and h != null and h.get_parent() != null and toward > 0.8,
		{"early": early, "on": on, "toward": snappedf(toward, 0.02), "after_move": s.evening.hint_on, "hints": s.evening.hints})

## Steer to someone and say hello with the paw (the DOG lane's say_hello, as the button does).
func hello_to(n: Node3D) -> bool:
	var g: Vector3 = n.call("greet_spot") if n.has_method("greet_spot") else n.global_position
	g.y = 0.0
	var at := g + (dpos() - g).normalized() * 0.35
	await steer_to(Vector3(at.x, 0, at.z), 500, false, 0.25)
	await face(Vector3(n.global_position.x - dpos().x, 0, n.global_position.z - dpos().z))
	await wait(5)
	await late()
	var ok_ := bool(s.say_hello())
	await wait(200)
	return ok_

## THE BOT: the evening from a fresh save with no drawer, as a player does it. caught: she is seen
## with the sausages in her mouth (the "Tut tut" beat), else she gets away unseen.
func ev_bot(caught: bool) -> Dictionary:
	var t0 := Time.get_ticks_msec()
	var g0: float = s.game_t
	var log := {}
	var empties := 0
	var cat_modes := []
	var watch := func():
		if cat_modes.is_empty() or cat_modes[-1][1] != s.cat.mode:
			cat_modes.append([snappedf(s.game_t, 0.1), s.cat.mode, snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1), snappedf(s.dog.ground_speed, 0.1)])
	get_tree().physics_frame.connect(watch)
	await wait(200)                                         # she wakes (the stand-in until the DOG lane's wake_up)
	log["wake"] = ev()["step"]
	# out of her yard by its gate, onto the play street
	log["out"] = await route([Vector3(8.1, 0, -6.95), Vector3(8.0, 0, -5.8), Vector3(7.6, 0, -2.0), Vector3(8.3, 0, 1.8), Vector3(8.3, 0, 3.9)], 400)
	await wait(10)
	log["after_out"] = ev()["step"]
	# two hellos: the child by her gate, the postman at the pillar box
	log["hello_child"] = await hello_to(s.neighbours.figure("child"))
	log["hello_postman"] = await hello_to(s.neighbours.figure("postman"))
	log["greeted"] = ev()["greeted"]
	log["after_hellos"] = ev()["step"]
	if s.ui.goal_text == "":
		empties += 1
	# along the pavement to the old lady's gate, in, and to the cat: walk up slowly, sit
	await route([Vector3(2.0, 0, 3.9), Vector3(-1.15, 0, 3.7), Vector3(-1.15, 0, 1.0)], 500)
	# "Sit quietly by the cat": the last of the way at a walk (a trot at it sends a stranger cat off its wall);
	# if it has gone off, wait for it to come back to its wall first (as the goal line's player would)
	await route([Vector3(-0.5, 0, -2.8)], 900, false, true)
	if clumsy != null:
		s.dog.bark()                                     # a bark at the cat, once (a child tries it)
		log["barked_at_cat"] = s.cat.mode
		await wait(30)
	for i in 1800:
		if s.cat.mode == "wall":
			break
		await get_tree().physics_frame
	await steer_to(Vector3(2.0, 0, -2.8), 400, false, 0.2, true)
	await wait(20)
	await late()
	if not s.dog.sitting:
		dbg({"sit": true})
	for i in 1200:
		await get_tree().physics_frame
		if s.cat.mode == "follow":
			break
	log["cat"] = s.cat.mode
	log["after_cat"] = ev()["step"]
	dbg({"sit": false})
	# lead the cat to her step; she comes out to fuss over it
	await route([Vector3(0.8, 0, -1.6), Vector3(-1.15, 0, -2.4)], 300, false, true)
	for i in 900:
		await get_tree().physics_frame
		if s.lady.plan == "fuss":
			break
	log["lady"] = s.lady.plan
	log["at_take"] = ev()["step"]
	log["line_take"] = s.ui.goal_text
	# in at the window, take the sausages
	if caught:
		var job := await window_job_in_only()
		log["took"] = job
		s.lady.pt = 999.0                                    # her fuss ends now: she comes back and sees her
		for i in 900:
			await get_tree().physics_frame
			if ev()["ending"] == "tut":
				break
		log["tut_beat"] = s.evening.tut_t
		log["held"] = s.evening.holds_controls()
		for i in 400:
			await get_tree().physics_frame
			if not s.evening.holds_controls():
				break
		log["controls_back_s"] = snappedf(s.evening.tuts * 0.0 + (Time.get_ticks_msec() - t0) * 0.0, 0.1)
		log["after_tut"] = ev()["step"]
		for i in 400:
			await get_tree().physics_frame
			if ev()["step"] == "home":
				break
		await wait(60)
		log["outside"] = s.corner.room_of(dpos())
	else:
		# round the side to the butt, up, in, the paw at her plate
		await route([Vector3(3.0, 0, -3.6), Vector3(3.0, 0, -5.4), Vector3(3.7, 0, -6.3)], 300, false)
		await steer_to(Vector3(3.6, 0, -6.3), 60, false, 0.1, true)
		await climb()
		for i in 60:
			s.drive = Vector3(-0.5, 0, 0)
			await get_tree().physics_frame
		s.drive = Vector3.ZERO
		await wait(30)
		await steer_to(Vector3(0.98, 0, CornerWorld.PLATE.z), 200, false, 0.08, true)
		await face(Vector3(-1, 0, 0))
		log["line_in"] = s.ui.goal_text
		log["paw_kind"] = s.dog.greet_kind(s.plate_paw) if s.dog.has_method("greet_kind") else ""
		await late()
		log["paw"] = s.say_hello()
		for i in 200:
			await get_tree().physics_frame
			if s.dog.carrying == s.lunch and s.dog.paws_t < 0.0:
				break
		log["carrying"] = s.dog.carrying == s.lunch
		log["took"] = ev()["took"]
		# out by her footstool and the sill, into the passage
		await steer_to(Vector3(0.7, 0, -6.7), 200, false, 0.1, true)
		await hop(Vector3(1, 0, 0))
		await hop(Vector3(1, 0, 0))
		for i in 70:
			s.drive = Vector3(0.6, 0, 0)
			await get_tree().physics_frame
		s.drive = Vector3.ZERO
		await wait(30)
		log["line_away"] = s.ui.goal_text
	# home by the back: through the hole in the cat's wall into her own side path
	log["home_back"] = await go_home_back()
	for i in 300:
		await get_tree().physics_frame
		if ev()["step"] == "home":
			break
	log["ending"] = ev()["ending"]
	log["line_home"] = s.ui.goal_text
	log["eaten"] = bool(s.round_flags.get("lunch_eaten", false))
	# to her basket, the paw: a nap
	var bk: Vector3 = s.evening.basket_at()
	await route([Vector3(8.0, 0, -5.8), Vector3(8.1, 0, -6.95)], 400)
	await steer_to(bk + Vector3(-0.75, 0, 0.6), 400, false, 0.2)
	await face(bk - dpos())
	await wait(5)
	log["nap_paw"] = s.dog.greet_kind(s.basket) if s.dog.has_method("greet_kind") else ""
	await late()
	log["nap"] = s.say_hello()
	var part0: String = s.clock.part
	var dream_s := 0.0
	for i in 60 * 20:
		await get_tree().physics_frame
		if s.evening.nap_state == "dream":
			dream_s += 1.0 / 60.0
		if s.ui.goal_text == "":
			empties += 1
		if ev()["step"] == "free":
			break
	log["dream_s"] = snappedf(dream_s, 0.1)
	log["part"] = [part0, s.clock.part]
	log["after_nap"] = ev()["step"]
	log["line_after"] = s.ui.goal_text
	log["empties"] = empties
	log["real_s"] = snappedf((Time.get_ticks_msec() - t0) / 1000.0, 0.1)
	log["game_s"] = snappedf(s.game_t - g0, 0.1)
	log["lines"] = ev()["lines"]
	log["joins"] = {"bites": ev()["bites"], "two_shots": ev()["two_shots"], "performs": ev()["performs"], "world_dreams": ev()["world_dreams"],
		"lady_performs": s.lady.performs, "cat_way": s.cat.way_steps, "reacts": s.neighbours.reacts,
		"meal_takes": s.meal_takes if "meal_takes" in s else -1, "steals": s.dog.steals if "steals" in s.dog else -1}
	log["cat_modes"] = cat_modes.slice(0, 14)
	log["cat_counts"] = s.cat.counts
	get_tree().physics_frame.disconnect(watch)
	return log

func case_ev_bot_unseen() -> void:
	var L := await ev_bot(false)
	ok("ev_bot_unseen", L["after_out"] == "hello" and L["greeted"].size() >= 2 and L["cat"] == "follow" and L["lady"] == "fuss"
		and L.get("carrying", false) and L.get("took", false) and L["ending"] == "away" and L["eaten"] and L["nap"]
		and L["part"] == ["evening", "night"] and L["after_nap"] == "free" and L["empties"] == 0 and L["dream_s"] > 8.0 and L["dream_s"] < 12.0
		and s.lady.lines["tut"] == 0, L)

func case_ev_bot_caught() -> void:
	var L := await ev_bot(true)
	ok("ev_bot_caught", L["greeted"].size() >= 2 and L["cat"] == "follow" and L["lady"] == "fuss" and L["took"].get("carrying", false)
		and L["ending"] == "tut" and L["held"] and L["after_tut"] in ["ending", "home"] and L["nap"]
		and L["part"] == ["evening", "night"] and L["after_nap"] == "free" and L["empties"] == 0 and s.lady.lines["tut"] >= 1, L)

## Save and Continue round-trip at five points of the loop (and what she moved stays where she left it).
func reload() -> void:
	s.save_now()
	await fresh(true)

func case_ev_save() -> void:
	var R := {}
	# 1. second one
	await reload()
	var bk: Vector3 = s.evening.basket_at()
	R["1_basket"] = [ev()["step"], snappedf(Vector2(dpos().x - bk.x, dpos().z - bk.z).length(), 0.02), s.clock.part]
	# 2. out on the street
	dbg({"dog": [5.0, 0.02, 4.3], "yaw": 1.2})
	await wait(20)
	await reload()
	R["2_street"] = [ev()["step"], snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1), snappedf(s.dog.heading, 0.05)]
	# 3. two hellos said, the wool moved onto the pavement
	s.evening.on_hello(s.neighbours.figure("child"))
	s.evening.on_hello(s.neighbours.figure("postman"))
	s.wool.on_dropped(Vector3(1.0, 0.0, 4.4), 0.0)
	await wait(10)
	await reload()
	R["3_hellos"] = [ev()["greeted"].size(), s.level("child"), s.level("postman"), ev()["step"], s.wool.state, snappedf(s.wool.pos().x, 0.1)]
	# 4. the plate empty (eaten, got away)
	s.lunch.take_away()
	s.round_flags["lunch_eaten"] = true
	s.mission._finish()
	s.evening.on_eaten()
	await wait(10)
	await reload()
	R["4_plate"] = [s.lunch.state, ev()["step"], s.mission.running, s.mission.done_count()]
	# 5. after the nap: night
	s.clock.advance(0.0, "rule")
	s.evening.step = "free"
	await wait(5)
	await reload()
	R["5_night"] = [s.clock.part, ev()["step"], s.lunch.state]
	var ok1: bool = R["1_basket"][0] in ["out", "wake"] and R["1_basket"][1] < 0.4 and R["1_basket"][2] == "evening"
	var ok2: bool = R["2_street"][0] == "hello" and absf(R["2_street"][1] - 5.0) < 0.3 and absf(R["2_street"][2] - 4.3) < 0.3
	var ok3: bool = R["3_hellos"][0] == 2 and R["3_hellos"][1] >= 1 and R["3_hellos"][2] >= 1 and R["3_hellos"][3] in ["cat", "lead"] and R["3_hellos"][4] == "dropped" and absf(R["3_hellos"][5] - 1.0) < 0.2
	var ok4: bool = R["4_plate"][0] != "home" and R["4_plate"][1] in ["ending", "home"] and R["4_plate"][3] == 1
	var ok5: bool = R["5_night"][0] == "night" and R["5_night"][1] == "free" and R["5_night"][2] != "home"
	ok("ev_save", ok1 and ok2 and ok3 and ok4 and ok5, R)

## A save from an older build never breaks the game: it starts fresh, quietly.
func case_ev_old_save() -> void:
	var f := FileAccess.open(StorySave.PATH, FileAccess.WRITE)
	f.store_string(JSON.stringify({"v": 1, "missions": {"her_lunch": {"done": 3, "done_at": 5.0}}, "friends": {"cat": 3}, "met": ["cat"], "today": {}}))
	f.close()
	var f2 := FileAccess.open("user://story_bad.json", FileAccess.WRITE)
	f2.close()
	await fresh(true)
	await wait(30)
	var a := st()
	ok("ev_old_save", a["evening"]["step"] in ["wake", "out"] and s.level("cat") == 0 and a["mission"]["done"] == 0 and a["clock"]["part"] == "evening"
		and Vector2(dpos().x - s.evening.basket_at().x, dpos().z - s.evening.basket_at().z).length() < 0.5 and not StorySave.title("has_save") == null,
		{"step": a["evening"]["step"], "cat": s.level("cat"), "done": a["mission"]["done"], "part": a["clock"]["part"]})

## The dream ends at a touch (and she wakes at the next part of the day).
func case_ev_dream_touch() -> void:
	await wait(240)
	s.evening.step = "home"
	await wait(2)
	var napped: bool = s.evening.nap()
	for i in 300:
		await get_tree().physics_frame
		if s.evening.nap_state == "dream":
			break
	await wait(90)
	var in_dream: bool = s.evening.nap_state == "dream"
	var ev_ := InputEventScreenTouch.new()
	ev_.pressed = true
	ev_.position = Vector2(400, 200)
	Input.parse_input_event(ev_)
	var frames := 0
	for i in 60:
		await get_tree().physics_frame
		frames += 1
		if s.evening.nap_state != "dream":
			break
	await wait(90)
	ok("ev_dream_touch", napped and in_dream and frames < 20 and s.clock.part == "night" and s.evening.step == "free" and s.ui.lids == 0.0,
		{"napped": napped, "in_dream": in_dream, "frames_to_end": frames, "part": s.clock.part, "step": s.evening.step})

## Every goal line six words at most; every line before the steal names the prize.
func case_ev_words() -> void:
	var bad := []
	for k in StoryWords.GOAL:
		var w := StoryWords.words(StoryWords.goal(k))
		if w > 6 or w == 0 or StoryWords.goal(k).strip_edges().ends_with("..."):
			bad.append([k, w])                   # six words at most, never ending in three dots (the director, brief 131)
	var prize := []
	for k in ["wake", "out", "hello"]:
		if StoryWords.goal(k).to_lower().find("sausage") < 0:
			prize.append(k)
	# every bubble four words at most (the director, 5 Dec): what people say in the story's files
	var long := []
	var res := [RegEx.create_from_string('(?:say|_say)\\("([^"]+)"'), RegEx.create_from_string('"(?:lady|later|kind)": "([^"]+)"')]
	for f in DirAccess.get_files_at("res://story"):
		if not f.ends_with(".gd"):
			continue
		var txt := FileAccess.get_file_as_string("res://story/" + f)
		for re in res:
			for m in re.search_all(txt):
				if StoryWords.words(m.get_string(1)) > 4:
					long.append(m.get_string(1))
	for k in StoryData.GIVE_LINES:
		for l in StoryData.GIVE_LINES[k]:
			if StoryWords.words(str(l)) > 4:
				long.append(l)
	for l in StoryWords.all_lines():
		if StoryWords.words(str(l)) > 4:
			long.append(l)
	# (brief 131) one table: the CAST lane's lines are in it, and her tut is the same words on both sides
	var cast_n := StoryWords.cast_lines().size()
	if cast_n < 20 or StoryWords.cast_say("old_lady", "tut_tut").to_lower().find("tut tut") < 0:
		long.append("CAST table missing: %d lines" % cast_n)
	# every line said in this run's earlier rules was in the one table (dynamic fragments aside)
	var miss := StoryWords.missing.filter(func(x): return not str(x).begins_with("Ha ha, no"))
	ok("ev_words", bad.is_empty() and prize.is_empty() and long.is_empty() and miss.is_empty() and StoryWords.SAY.size() > 80,
		{"over_six": bad, "no_prize": prize, "bubbles_over_four": long, "not_in_table": miss, "table": StoryWords.SAY.size(), "cast_lines": StoryWords.cast_lines().size()})

## (brief 131) A cat that runs from a running dog: "Slowly!" on the goal line the moment it bolts, and
## back on its wall about eight seconds later (not twenty), on HOME, with her standing off.
func case_ev_cat_back() -> void:
	await wait(240)
	dbg({"dog": [5.5, 0.02, -2.8], "yaw": PI * 0.5})
	await wait(5)
	var bolt_t := -1.0
	var line_at_bolt := ""
	for i in 150:
		s.drive = Vector3(-1, 0, 0)
		s.drive_run = true
		await get_tree().physics_frame
		if s.cat.mode in ["puff", "flee", "away"]:
			bolt_t = s.game_t
			break
	s.drive = Vector3.ZERO
	s.drive_run = false
	await wait(2)
	line_at_bolt = s.ui.goal_text
	dbg({"dog": [6.0, 0.02, 2.4], "yaw": 0.0})       # she stands off, in her own yard by its gate
	var back_t := -1.0
	for i in 60 * 14:
		await get_tree().physics_frame
		if bolt_t >= 0.0 and s.cat.mode == "wall":
			back_t = s.game_t - bolt_t
			break
	ok("ev_cat_back", bolt_t >= 0.0 and line_at_bolt.begins_with("Slowly") and back_t > 0.0 and back_t <= 8.5,
		{"bolted": bolt_t >= 0.0, "line_at_bolt": line_at_bolt, "back_s": snappedf(back_t, 0.1), "mode": s.cat.mode})

## (brief 131) Every call the evening makes into another lane's code: the other side still has it. A lane
## that renames or drops one fails this rule (each is guarded in the game, so it would fail quietly there).
func _has(path: String, m: String) -> bool:
	if not ResourceLoader.exists(path):
		return false
	var sc := load(path) as Script
	while sc != null:
		for d in sc.get_script_method_list():
			if str(d["name"]) == m:
				return true
		sc = sc.get_base_script()
	return false

func _has_sig(path: String, sg: String) -> bool:
	if not ResourceLoader.exists(path):
		return false
	for d in (load(path) as Script).get_script_signal_list():
		if str(d["name"]) == sg:
			return true
	return false

func case_ev_joined() -> void:
	await wait(30)
	var J := {
		"dog.wake_up": _has("res://scripts/dog.gd", "wake_up"), "dog.nap": _has("res://scripts/dog.gd", "nap"),
		"dog.steal_beat": _has("res://scripts/dog.gd", "steal_beat"), "dog.set_mood": _has("res://scripts/dog.gd", "set_mood"),
		"dog.said_hello": _has_sig("res://scripts/dog.gd", "said_hello"), "dog.greet_kind": _has("res://scripts/dog.gd", "greet_kind"),
		"cam.frame_two": _has("res://scripts/follow_cam.gd", "frame_two"), "ui.add_action": _has("res://scripts/ui.gd", "add_action"),
		"cast.perform": _has("res://cast/person.gd", "perform"), "cast.set_friend": _has("res://cast/person.gd", "set_friend"),
		"cast.react": _has("res://cast/person.gd", "react"), "cast.rounds": _has("res://cast/rounds.gd", "populate") and _has("res://cast/rounds.gd", "settle"),
		"cast.cat_way": _has("res://cast/cat_way.gd", "next"), "cast.meal": _has("res://cast/meal.gd", "take") and _has("res://cast/meal.gd", "is_full") and _has("res://cast/meal.gd", "load_state"),
		"cast.words": StoryWords.cast_lines().size() >= 20,
		"cast.marks": _has("res://cast/friend_marks.gd", "watch_rounds") and _has("res://cast/friend_marks.gd", "set_step") and _has("res://cast/friend_marks.gd", "watch"),
		"town.home": _has("res://town/home/home_world.gd", "kit") and _has("res://town/home/home_world.gd", "ground_kind_local"),
		"town.basket": _has("res://town/home/h_basket.gd", "yaw") and _has_sig("res://town/home/h_basket.gd", "nap_asked"),
		"world.dream": _has("res://world/world_look.gd", "dream"), "world.day": _has("res://world/world_look.gd", "on_day_part"),
		"world.title": _has("res://world/world_title.gd", "play") and FileAccess.get_file_as_string("res://world/world_title.gd").find("start_evening") >= 0,
	}
	# and in HOME they are the ones in use: her basket, the rounds' people wearing their steps, the supper
	var inuse := {"basket": s.basket != null and s.basket.is_in_group("dog_basket"), "rounds": s.cast_rounds != null and (s.cast_rounds.get("members") as Dictionary).size() >= 4,
		"supper": s.meal != null and bool(s.meal.call("is_full")), "one_meal": (s.lunch.get("vis") as Node3D).is_visible_in_tree(), "story_loop": s.is_in_group("story_loop"),
		"ground": s.dog.ground_kind() != "", "sniff_in_panel": s.ui.actions.any(func(a): return a["id"] == "sniff"),
		"friend_marks": s.get("marks") != null and (s.marks.get("_who") as Array).size() >= 7}
	var missing := []
	for k in J:
		if not J[k]:
			missing.append(k)
	for k in inuse:
		if not inuse[k]:
			missing.append("in use: " + k)
	ok("ev_joined", missing.is_empty(), {"missing": missing, "ground": s.dog.ground_kind(), "rounds": (s.cast_rounds.get("members") as Dictionary).keys() if s.cast_rounds != null else []})

func _any_visible(n: Node) -> bool:
	for g in n.find_children("*", "GeometryInstance3D", true, false):
		if (g as GeometryInstance3D).visible:
			return true
	return false

# ---------------------------------------------------------------- (brief 131) THROUGH THE TITLE
## The WORLD lane's page as a phone opens it (world_main.gd, its title world_title.gd), its "home" place
## opened on the story's HOME evening (the one line asked of the WORLD lane, made here at run time), the
## title up, then Play (fresh) or Continue: no drawer, no bridge call into the story to start it.
var wnode: Node = null
func title_open() -> Dictionary:
	if s:
		s.queue_free()
		s = null
		await get_tree().process_frame
	get_tree().current_scene = null              # the page's world swaps places as current scene: never this runner
	wnode = (load("res://world/world_main.gd") as Script).new()
	get_tree().root.add_child(wnode)
	var pl: Array = wnode.get("places")
	for i in pl.size():
		if pl[i]["id"] == "home":
			var d: Dictionary = (pl[i] as Dictionary).duplicate()
			d["scene"] = HOME_SCENE                  # (the PLACES entries are the WORLD lane's consts: a copy)
			pl[i] = d
	for i in 600:
		await get_tree().process_frame
		if str(wnode.get("current")) != "":
			break
	var a: Dictionary = Bridge._handlers["title"].call({"on": true})
	await wait(20)
	s = get_tree().current_scene
	return a

func title_close() -> void:
	var built = wnode.get("_built") if wnode != null else null
	if built is Dictionary:
		for k in built:
			var n = built[k]
			if n is Node and is_instance_valid(n) and n != wnode:
				(n as Node).queue_free()
	if s != null and is_instance_valid(s):
		s.queue_free()
	if wnode != null and is_instance_valid(wnode):
		wnode.queue_free()
	wnode = null
	s = null
	await get_tree().process_frame
	await get_tree().process_frame

func title_bot(caught: bool) -> Dictionary:
	StorySave.new().clear()
	var a := await title_open()
	var R := {"title_has_save": a.get("has_save"), "title_story": a.get("story"), "place": a.get("place"),
		"held_under_title": s != null and bool(s.get("held")), "napping": s != null and bool(s.dog.get("napping"))}
	var p: Dictionary = Bridge._handlers["title"].call({"play": true})
	await wait(3)
	R["after_play"] = {"on": p.get("on"), "held": bool(s.get("held")), "started": s.get("started"), "step": ev()["step"],
		"in_basket": snappedf(Vector2(dpos().x - s.evening.basket_at().x, dpos().z - s.evening.basket_at().z).length(), 0.02)}
	var L := await ev_bot(caught)
	R["bot"] = L
	R["a_sum"] = {"ending": L["ending"], "game_s": L["game_s"], "real_s": L["real_s"], "dream_s": L["dream_s"], "part": L["part"],
		"greeted": L["greeted"], "joins": L["joins"], "spooks": L["cat_counts"]["spooks"]}
	await title_close()
	return R

func case_ev_title_unseen() -> void:
	var R := await title_bot(false)
	var L: Dictionary = R["bot"]
	ok("ev_title_unseen", R["title_has_save"] == false and R["held_under_title"] and R["after_play"]["started"] == 1
		and R["after_play"]["in_basket"] < 0.5 and L["ending"] == "away" and L["eaten"] and L["nap"] and L["part"] == ["evening", "night"]
		and L["after_nap"] == "free" and L["empties"] == 0 and L["joins"]["bites"] >= 1 and L["joins"]["meal_takes"] >= 1
		and L["joins"]["world_dreams"] >= 2, R)

func case_ev_title_caught() -> void:
	var R := await title_bot(true)
	var L: Dictionary = R["bot"]
	ok("ev_title_caught", R["title_has_save"] == false and R["held_under_title"] and L["ending"] == "tut" and L["held"] and L["nap"]
		and L["part"] == ["evening", "night"] and L["joins"]["performs"] >= 1 and L["joins"]["two_shots"] >= 1, R)

## Continue from the middle: the page closed after the hellos, opened again; the title offers Continue,
## and she is where she was, with her hellos and the part of the day.
func case_ev_title_continue() -> void:
	StorySave.new().clear()
	await title_open()
	Bridge._handlers["title"].call({"play": true})
	await wait(200)
	await route([Vector3(8.1, 0, -6.95), Vector3(8.0, 0, -5.8), Vector3(7.6, 0, -2.0), Vector3(8.3, 0, 1.8), Vector3(8.3, 0, 3.9)], 400)
	await hello_to(s.neighbours.figure("child"))
	await steer_to(Vector3(5.0, 0, 4.2), 300)
	await wait(10)
	var was := {"at": [snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1)], "step": ev()["step"], "greeted": ev()["greeted"], "part": s.clock.part}
	s.save_now()
	await title_close()
	var a := await title_open()
	var held: bool = s != null and bool(s.get("held"))
	Bridge._handlers["title"].call({"continue": true})
	await wait(10)
	var now := {"at": [snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1)], "step": ev()["step"], "greeted": ev()["greeted"], "part": s.clock.part}
	await title_close()
	ok("ev_title_continue", a.get("has_save") == true and held and Vector2(now["at"][0] - was["at"][0], now["at"][1] - was["at"][1]).length() < 0.6
		and now["step"] == was["step"] and now["greeted"].size() == was["greeted"].size() and now["part"] == was["part"],
		{"has_save": a.get("has_save"), "held": held, "was": was, "now": now})

## (brief 131) The way in is ONE staircase a child sees: ten seconds trying by the butt and the paw prints
## glow up it; then she climbs it with plain hops: the crate, the butt, her sill (on HOME).
func case_ev_stairs() -> void:
	await wait(240)
	dbg({"level": {"cat": 2}, "lady": "fuss", "ev_step": "take"})
	s.corner.set_window("open")
	dbg({"dog": [4.0, 0.02, -6.9], "yaw": PI * 0.5})
	await wait(60 * 11)
	var lit: bool = s.evening.stair != null and s.evening.stairs >= 1
	var line0: String = s.ui.goal_text
	dbg({"dog": [3.6, 0.02, -6.3], "yaw": PI * 0.5})
	await wait(10)
	# a child's way: facing the window, Jump at each step
	await face(Vector3(-1, 0, 0))
	s.dog.jump()
	await wait(40)
	var on_crate := dpos().y > 0.25 and dpos().y < 0.5
	await wait(2)
	var line1: String = s.ui.goal_text
	s.dog.jump()
	await wait(40)
	var on_butt := dpos().y > 0.55
	s.dog.jump()
	await wait(40)
	var frames := 0
	var on_sill: bool = s.corner.on_sill(dpos()) or s.corner.in_room(dpos())
	ok("ev_stairs", lit and on_crate and on_butt and on_sill and line0.begins_with("Jump up crate") and line1.begins_with("Jump! Onto"),
		{"lit": lit, "line0": line0, "line1": line1, "on_crate": on_crate, "on_butt": on_butt, "on_sill": on_sill, "frames": frames, "at": [snappedf(dpos().x, 0.01), snappedf(dpos().y, 0.01), snappedf(dpos().z, 0.01)]})

# ---------------------------------------------------------------- (brief 139) SEEN: the framing rule
## What the player sees from the chase lens at 844 x 390, measured with rays against the REAL meshes of the
## scene (headless draws nothing): every drawn MeshInstance3D / MultiMeshInstance3D near the dog becomes a
## test-only collider (layer 20, nothing else touches it). Faded things (the lens's `cam_fade`, transparency
## 0.5 or more) and things not drawn at that range are left out, as the player's eye leaves them out.
const SEEN_VP := Vector2(844, 390)
const SEEN_LAYER := 1 << 19
var _occ_root: Node3D = null
var _occ_of := {}                 # RID -> GeometryInstance3D
func _occ_skip(n: Node) -> bool:
	for k in [s.dog, s.cat, s.lady, s.get("neighbours"), s.get("cast_rounds"), s.get("ui"), s.get("marks"), s.get("lunch"), s.get("meal")]:
		if k is Node and is_instance_valid(k) and (k == n or (k as Node).is_ancestor_of(n)):
			return true
	return false

func occ_build(around: Vector3, reach := 26.0) -> int:
	if _occ_root != null and is_instance_valid(_occ_root):
		_occ_root.queue_free()
	_occ_root = Node3D.new()
	_occ_root.name = "SeenOccluders"
	add_child(_occ_root)
	_occ_of.clear()
	var tris := 0
	for gi in s.find_children("*", "GeometryInstance3D", true, false):
		if not (gi is MeshInstance3D or gi is MultiMeshInstance3D) or _occ_skip(gi):
			continue
		var g3 := gi as GeometryInstance3D
		var bb: AABB = g3.global_transform * g3.get_aabb()
		var dd := Vector2(clampf(around.x, bb.position.x, bb.end.x) - around.x, clampf(around.z, bb.position.z, bb.end.z) - around.z).length()
		if dd > reach:
			continue
		var faces := PackedVector3Array()
		if _glass(g3):
			continue
		if gi is MeshInstance3D:
			var m: Mesh = (gi as MeshInstance3D).mesh
			if m == null:
				continue
			var f0 := m.get_faces()
			var xf := g3.global_transform
			faces.resize(f0.size())
			for i in f0.size():
				faces[i] = xf * f0[i]
		else:
			var mm: MultiMesh = (gi as MultiMeshInstance3D).multimesh
			if mm == null or mm.mesh == null:
				continue
			var f1 := mm.mesh.get_faces()
			var n := mm.visible_instance_count if mm.visible_instance_count >= 0 else mm.instance_count
			for k in n:
				var xk: Transform3D = g3.global_transform * mm.get_instance_transform(k)
				if Vector2(xk.origin.x - around.x, xk.origin.z - around.z).length() > reach:
					continue
				for v in f1:
					faces.append(xk * v)
		if faces.is_empty():
			continue
		var body := StaticBody3D.new()
		body.collision_layer = SEEN_LAYER
		body.collision_mask = 0
		var cs := CollisionShape3D.new()
		var sh := ConcavePolygonShape3D.new()
		sh.backface_collision = true
		sh.set_faces(faces)
		cs.shape = sh
		body.add_child(cs)
		_occ_root.add_child(body)
		_occ_of[body.get_rid()] = g3
		tris += faces.size() / 3
	return tris

## Glass (a see-through material: her window's pane) is not a cover.
func _glass(g3: GeometryInstance3D) -> bool:
	var mats: Array = [g3.material_override]
	if g3 is MeshInstance3D and (g3 as MeshInstance3D).mesh != null:
		for si in (g3 as MeshInstance3D).mesh.get_surface_count():
			mats.append((g3 as MeshInstance3D).get_active_material(si))
	for m in mats:
		if m is BaseMaterial3D and (m as BaseMaterial3D).transparency != BaseMaterial3D.TRANSPARENCY_DISABLED and (m as BaseMaterial3D).albedo_color.a < 0.6:
			return true
	return false

## The occluders the eye does not see right now (faded by the lens, hidden, or past their drawing range).
func _occ_ex(cam: Camera3D) -> Array:
	var ex: Array[RID] = []
	for rid in _occ_of:
		var g3: GeometryInstance3D = _occ_of[rid]
		if not is_instance_valid(g3) or not g3.is_visible_in_tree() or g3.transparency >= 0.5:
			ex.append(rid)
			continue
		if g3.visibility_range_end > 0.0:
			var c: Vector3 = (g3.global_transform * g3.get_aabb()).get_center()
			if c.distance_to(cam.global_position) > g3.visibility_range_end:
				ex.append(rid)
	return ex

func _ray(cam: Camera3D, to: Vector3, ex: Array) -> Dictionary:
	var q := PhysicsRayQueryParameters3D.create(cam.global_position, to, SEEN_LAYER, ex)
	q.hit_back_faces = true
	return s.get_world_3d().direct_space_state.intersect_ray(q)

## One look through the player's lens: are the subjects (points: [name, [world points]]) in the frame, how much
## of each is hidden, and how much of the FRAME is taken by things nearer the lens than the nearest subject
## (the floor she stands on is not a cover). Returns {in, hid, cover, by}.
func seen_look(subjects: Array) -> Dictionary:
	var cam: Camera3D = s.cam
	var ex := _occ_ex(cam)
	var r := Rect2(Vector2.ZERO, SEEN_VP)
	var all_in := true
	var outs := []
	var hid := {}
	var near_d := 99.0
	for sb in subjects:
		var pts: Array = sb[1]
		var blocked := 0
		for p in pts:
			var pp: Vector3 = p
			near_d = minf(near_d, cam.global_position.distance_to(pp))
			if cam.is_position_behind(pp) or not r.has_point(Dog.project(cam, SEEN_VP, pp)):
				all_in = false
				outs.append([sb[0], Dog.project(cam, SEEN_VP, pp).round()])
			var h := _ray(cam, pp, ex)
			if not h.is_empty() and (h.position as Vector3).distance_to(pp) > 0.06:
				blocked += 1
		hid[sb[0]] = snappedf(float(blocked) / maxf(1.0, pts.size()), 0.01)
	# the frame: a 24 x 12 grid of rays; a cover is a hit nearer than the nearest subject by 0.3 m, not a floor
	var t := tan(deg_to_rad(cam.fov) * 0.5)
	var tx := t * SEEN_VP.x / SEEN_VP.y
	var ty := t
	var cov := 0
	var by := {}
	var dfeet: float = s.dog.global_position.y
	for iy in 12:
		for ix in 24:
			var u := (ix + 0.5) / 24.0
			var v := (iy + 0.5) / 12.0
			var dl := Vector3((u - 0.5) * 2.0 * tx, (0.5 - v) * 2.0 * ty, -1.0).normalized()
			var dw: Vector3 = cam.global_basis * dl
			var h := _ray(cam, cam.global_position + dw * (near_d + 2.0), ex)
			if h.is_empty():
				continue
			var hp: Vector3 = h.position
			if cam.global_position.distance_to(hp) > near_d - 0.3:
				continue
			var nrm: Vector3 = h.normal
			if absf(nrm.y) > 0.7 and hp.y < dfeet + 0.25:
				continue
			cov += 1
			var g3 = _occ_of.get((h.collider as CollisionObject3D).get_rid())
			var nm := str(g3.name) if g3 != null else "?"
			by[nm] = int(by.get(nm, 0)) + 1
			if g3 != null and not by.has(nm + "@"):
				var gb: AABB = g3.global_transform * g3.get_aabb()
				by[nm + "@"] = [snappedf(gb.position.x, 0.1), snappedf(gb.position.y, 0.1), snappedf(gb.position.z, 0.1), snappedf(gb.end.x, 0.1), snappedf(gb.end.y, 0.1), snappedf(gb.end.z, 0.1)]
	# the box round the subjects on screen (grown a third): how much of it is taken by things nearer than them
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for sb in subjects:
		for p in sb[1]:
			var q := Dog.project(cam, SEEN_VP, p)
			lo = Vector2(minf(lo.x, q.x), minf(lo.y, q.y))
			hi = Vector2(maxf(hi.x, q.x), maxf(hi.y, q.y))
	var mid2 := (lo + hi) * 0.5
	var half := (hi - lo) * 0.5 * 1.33 + Vector2(12, 12)
	var bcov := 0
	for iy in 8:
		for ix in 8:
			var sp := mid2 + Vector2((ix + 0.5) / 8.0 * 2.0 - 1.0, (iy + 0.5) / 8.0 * 2.0 - 1.0) * half
			var dl2 := Vector3((sp.x / SEEN_VP.x - 0.5) * 2.0 * tx, (0.5 - sp.y / SEEN_VP.y) * 2.0 * ty, -1.0).normalized()
			var h2 := _ray(cam, cam.global_position + (cam.global_basis * dl2) * (near_d + 2.0), ex)
			if h2.is_empty() or cam.global_position.distance_to(h2.position) > near_d - 0.3:
				continue
			if absf((h2.normal as Vector3).y) > 0.7 and (h2.position as Vector3).y < dfeet + 0.25:
				continue
			bcov += 1
	var cp: Vector3 = cam.global_position
	return {"in": all_in, "outs": outs.slice(0, 2), "hid": hid, "cover": snappedf(cov / 288.0, 0.01), "box": snappedf(bcov / 64.0, 0.01), "by": by, "near": snappedf(near_d, 0.01),
		"mode": str(cam.get("mode")) + ("/two" if cam.has_method("two_shot_on") and cam.two_shot_on() else "") + ("/beat" if cam.has_method("beat_on") and cam.beat_on() else ""),
		"cam": [snappedf(cp.x, 0.01), snappedf(cp.y, 0.01), snappedf(cp.z, 0.01)], "dog": [snappedf(dpos().x, 0.01), snappedf(dpos().z, 0.01)]}

## The dog's head (the head node and four points round it, 7 cm off, across the lens).
func head_pts() -> Array:
	var c: Vector3 = s.dog.body.head.global_position
	var cam: Camera3D = s.cam
	var rt: Vector3 = cam.global_basis.x * 0.07
	var up: Vector3 = cam.global_basis.y * 0.07
	return [c, c + rt, c - rt, c + up, c - up]

## The whole cat: the middle and the corners (pulled in a quarter) of the box of its drawn body.
func cat_pts() -> Array:
	var bb := AABB()
	var first := true
	var root: Node3D = s.cat.model if s.cat.model != null else s.cat.cat
	if root == null:
		return [s.cat.p + Vector3(0, 0.2, 0)]
	for gi in root.find_children("*", "GeometryInstance3D", true, false):
		var g3 := gi as GeometryInstance3D
		if not g3.is_visible_in_tree():
			continue
		var b: AABB = g3.global_transform * g3.get_aabb()
		bb = b if first else bb.merge(b)
		first = false
	if first:
		return [s.cat.p + Vector3(0, 0.2, 0)]
	var c := bb.get_center()
	var out := [c]
	for k in 8:
		out.append(c.lerp(bb.get_endpoint(k), 0.75))
	return out

## A beat seen through: n looks (every `every` frames) of the subjects; the worst of each.
func seen_track(label: String, worst: Dictionary, look: Dictionary) -> void:
	worst["looks"] = int(worst.get("looks", 0)) + 1
	if not look["in"]:
		worst["out"] = int(worst.get("out", 0)) + 1
	for k in look["hid"]:
		worst["hid_" + k] = maxf(float(worst.get("hid_" + k, 0.0)), float(look["hid"][k]))
	if float(look["cover"]) > float(worst.get("cover", 0.0)):
		worst["cover"] = look["cover"]
		worst["cover_by"] = look["by"]
		worst["cover_at"] = label
		worst["cover_cam"] = look["cam"]
		worst["cover_mode"] = look["mode"]
		worst["cover_dog"] = look["dog"]
	worst["box"] = maxf(float(worst.get("box", 0.0)), float(look["box"]))
	if not look["in"] and not worst.has("out_at"):
		worst["out_at"] = [label, look["cam"], look["dog"], look["outs"], look["mode"]]

## The dog's body box (its drawn meshes): how near the lens comes to it (near enough and the lens is IN her).
func dog_near() -> float:
	var cam: Camera3D = s.cam
	var best := 99.0
	for gi in s.dog.body.find_children("*", "GeometryInstance3D", true, false):
		var g3 := gi as GeometryInstance3D
		if not g3.is_visible_in_tree():
			continue
		var b: AABB = g3.global_transform * g3.get_aabb()
		var cp := cam.global_position
		var q := Vector3(clampf(cp.x, b.position.x, b.end.x), clampf(cp.y, b.position.y, b.end.y), clampf(cp.z, b.position.z, b.end.z))
		best = minf(best, cp.distance_to(q))
	return best

## (brief 139, item 1) THE CAT SEEN: at the cat's wall, from the chase lens at 844 x 390, the dog's head and the
## whole cat in the frame and no shrub, wall or post over a fifth of the frame (nor of either of them), for the
## whole beat: the walk up from her path, the sit, the wait, the cat's answer (it comes down to her).
func case_ev_seen_cat() -> void:
	get_tree().root.size = Vector2i(844, 390)
	await wait(240)
	dbg({"ev_step": "cat"})
	# in at her gate as the bot comes (from the street, heading in), up her path; the beat starts when she turns
	# toward the wall: the walk up (at a walk, as the goal line asks), the sit, the wait, the cat's answer
	dbg({"dog": [-1.15, 0.02, 3.4], "yaw": 0.0})
	await wait(90)
	await route([Vector3(-1.15, 0, 1.0), Vector3(-0.5, 0, -2.8)], 900, false, true)
	occ_build(Vector3(1.5, 0, -2.0))
	var w := {}
	var phase := "walk"
	var tick := func():
		if Engine.get_physics_frames() % 6 == 0:
			seen_track(phase, w, seen_look([["dog", head_pts()], ["cat", cat_pts()]]))
	await face(Vector3(1, 0, 0))
	await wait(45)
	get_tree().physics_frame.connect(tick)
	await steer_to(Vector3(2.0, 0, -2.8), 400, false, 0.2, true)
	await wait(20)
	phase = "sit"
	if not s.dog.sitting:
		dbg({"sit": true})
	var came := -1.0
	var t0: float = s.game_t
	for i in 1200:
		await get_tree().physics_frame
		if i == 120:
			phase = "wait"
		if s.cat.mode in ["down", "rub", "follow"] and phase != "answer":
			phase = "answer"
		if s.cat.mode == "follow":
			came = s.game_t - t0
			break
	await wait(60)
	get_tree().physics_frame.disconnect(tick)
	dbg({"sit": false})
	var pass_ := came > 0.0 and int(w.get("out", 0)) == 0 and float(w.get("cover", 1.0)) <= 0.2 \
		and float(w.get("hid_dog", 1.0)) <= 0.2 and float(w.get("hid_cat", 1.0)) <= 0.2 and int(w.get("looks", 0)) > 40
	w["came_s"] = snappedf(came, 0.1)
	w["mode"] = s.cat.mode
	ok("ev_seen_cat", pass_, w)

## (brief 139, item 1) Her gate's first second: out of her yard onto the play street, the lens behind her; the
## head in the frame and no post over a fifth of the frame (the second before the gate and the second after).
func case_ev_seen_gate() -> void:
	get_tree().root.size = Vector2i(844, 390)
	await wait(200)
	var trace := [[snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1), ev()["step"]]]
	var r1 := await route([Vector3(8.1, 0, -6.95), Vector3(8.0, 0, -5.8), Vector3(7.6, 0, -2.0)], 400)
	trace.append([snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1), r1])
	occ_build(Vector3(8.3, 0, 2.6))
	var w := {}
	var tick := func():
		if Engine.get_physics_frames() % 4 == 0:
			var z: float = dpos().z
			if z > CornerWorld.FRONT_WALL_Z - 2.2 and z < CornerWorld.FRONT_WALL_Z + 2.4:
				seen_track("gate z %.1f" % z, w, seen_look([["dog", head_pts()]]))
				w["near_min"] = minf(float(w.get("near_min", 9.0)), dog_near())
	get_tree().physics_frame.connect(tick)
	var r2 := await route([Vector3(8.3, 0, 1.8), Vector3(8.3, 0, 3.9), Vector3(8.3, 0, 5.2)], 400)
	trace.append([snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1), r2])
	w["trace"] = trace
	get_tree().physics_frame.disconnect(tick)
	ok("ev_seen_gate", int(w.get("looks", 0)) > 10 and int(w.get("out", 0)) == 0 and float(w.get("cover", 1.0)) <= 0.2
		and float(w.get("hid_dog", 1.0)) <= 0.2 and float(w.get("near_min", 0.0)) >= 0.3, w)

## (brief 139, item 1) Her doorway: from her basket out of the kitchen door, the lens close behind her; the head
## in the frame, nothing over a fifth, and the lens never IN her (the see-through dog): 0.3 m off her at least.
func case_ev_seen_door() -> void:
	get_tree().root.size = Vector2i(844, 390)
	await wait(200)
	occ_build(Vector3(8.0, 0, -6.4))
	var w := {}
	var tick := func():
		if Engine.get_physics_frames() % 4 == 0:
			var z: float = dpos().z
			if z > -7.4 and z < -5.2:
				seen_track("door z %.1f" % z, w, seen_look([["dog", head_pts()]]))
				w["near_min"] = minf(float(w.get("near_min", 9.0)), dog_near())
	get_tree().physics_frame.connect(tick)
	await route([Vector3(8.1, 0, -6.95), Vector3(8.0, 0, -5.8), Vector3(7.6, 0, -4.0)], 400)
	get_tree().physics_frame.disconnect(tick)
	# (the doorway frames her on purpose: the director's "frame to be proud of"; its walls are round the frame,
	# never across HER: the box round her on screen is what must stay clear, and the lens never in her)
	var op := 0.0
	for gi in s.dog.body.find_children("*", "GeometryInstance3D", true, false):
		op = maxf(op, (gi as GeometryInstance3D).transparency)
	w["dog_transparency"] = op
	ok("ev_seen_door", int(w.get("looks", 0)) > 10 and int(w.get("out", 0)) == 0 and float(w.get("box", 1.0)) <= 0.2
		and float(w.get("hid_dog", 1.0)) <= 0.2 and float(w.get("near_min", 0.0)) >= 0.3 and op < 0.05, w)


## (brief 139, item 4) THE "TUT TUT" AS THE PLAYER SEES IT: she catches the dog with her sausages; the evening asks
## the DOG lane's beat lens (cam.frame_beat); her face (the top of her head) and the dog's head are both in the
## 844 x 390 frame for the whole beat, and nothing nearer than them covers a fifth of the box round them.
func case_ev_tut_lens() -> void:
	get_tree().root.size = Vector2i(844, 390)
	await wait(240)
	dbg({"level": {"cat": 2}, "lady": "fuss", "ev_step": "take"})
	s.corner.set_window("open")
	s.cam.place_t = 30.0
	var job := await window_job_in_only()
	occ_build(dpos())
	s.lady.pt = 999.0                                    # her fuss ends now: she comes back and sees her
	var w := {}
	var started := -1
	var lady_n: Node3D = s.cam.beat_person(s.lady) if s.cam.has_method("beat_person") else null
	var ring := []
	var lb: Node3D = s.cam.beat_person(s.lady)
	for i in 900:
		await get_tree().physics_frame
		if started < 0 and lb != null:
			ring.append(str(i) + ":" + str(lb.get("act_name")) + "/" + str(lb.get("performing")) + "/" + str(s.lady.plan) + "/" + str(s.evening.performs))
			if ring.size() > 6:
				ring.pop_front()
		if s.evening.tut_t > 0.0 and started < 0:
			w["before"] = ring.duplicate()
			started = i
			lady_n = s.cam.beat_person(s.lady)
		if started >= 0 and i - started > 24 and s.evening.tut_t > 0.0 and i % 4 == 0 and lady_n != null:
			var fp: Array = lady_n.frame_points()
			seen_track("tut", w, seen_look([["her", [fp[0]]], ["dog", head_pts()]]))
			# in the frame as the DOG lane's own beat_lens rule asks it: her head's top and the dog's head (centres)
			var rr := Rect2(Vector2.ZERO, SEEN_VP)
			var hp2 := Dog.project(s.cam, SEEN_VP, fp[0])
			var dp2 := Dog.project(s.cam, SEEN_VP, s.dog.body.head.global_position)
			if not rr.has_point(hp2) or not rr.has_point(dp2):
				w["out_c"] = int(w.get("out_c", 0)) + 1
			w["dog_y_max"] = maxf(float(w.get("dog_y_max", 0.0)), roundf(dp2.y))
			w["her_y_min"] = minf(float(w.get("her_y_min", 999.0)), roundf(hp2.y))
		if started >= 0 and lady_n != null:
			if s.cam.beat_on():
				w["beat_frames"] = int(w.get("beat_frames", 0)) + 1
			if str(lady_n.get("performing")) == "" and not w.has("perf_end"):
				w["perf_end"] = [i - started, str(lady_n.get("pose")) if "pose" in lady_n else ""]
		if started >= 0 and s.evening.tut_t <= 0.0:
			break
	w["took"] = job
	w["lens"] = s.cam.beat_lens.duplicate() if "beat_lens" in s.cam else {}
	w["beat_lenses"] = s.evening.beat_lenses
	ok("ev_tut_lens", started >= 0 and s.evening.beat_lenses == 1 and int(w.get("looks", 0)) >= 20 and int(w.get("out_c", 0)) == 0
		and int(w.get("beat_frames", 0)) >= 200
		and float(w.get("box", 1.0)) <= 0.2 and float(w.get("hid_her", 1.0)) <= 0.2 and float(w.get("hid_dog", 1.0)) <= 0.2, w)


## (brief 139, item 3) ONE MEAL: what lies on her plate, what the dog carries and what is gone from the plate are the
## same pink string of four (12 cm each): on the plate it is drawn (the CAST plate shows only its mash under it, no
## brown sausage); in the mouth two lie across it (24 cm) and one hangs each side; taken, the plate is empty.
func case_ev_one_meal() -> void:
	get_tree().root.size = Vector2i(844, 390)
	await wait(240)
	var L: StoryCarry = s.lunch
	var meal: Node3D = s.get("meal")
	var brown := 0
	var food: MeshInstance3D = meal.get("food") if meal != null else null
	if food != null and food.mesh != null:
		for si in food.mesh.get_surface_count():
			var cols = food.mesh.surface_get_arrays(si)[Mesh.ARRAY_COLOR]
			if cols != null:
				for c in cols:
					if absf(c.r - 0.62) < 0.12 and absf(c.g - 0.3) < 0.1 and absf(c.b - 0.18) < 0.1:
						brown += 1
	var on_plate: bool = L.vis.is_visible_in_tree() and L.links != null and L.links.visible and L.state == "home"
	var links: int = L.links.multimesh.instance_count + 2 if L.links != null else 0
	dbg({"level": {"cat": 2}, "lady": "fuss", "ev_step": "take"})
	s.corner.set_window("open")
	var job := await window_job_in_only()
	await wait(30)
	var across: float = (L.vis.global_transform * Vector3(-StoryCarry.LINK - StoryCarry.SAUS_R, 0, 0)).distance_to(L.vis.global_transform * Vector3(StoryCarry.LINK + StoryCarry.SAUS_R, 0, 0))
	var cam: Camera3D = s.cam
	var a := Dog.project(cam, SEEN_VP, L.vis.global_transform * Vector3(-StoryCarry.LINK, 0, 0))
	var b := Dog.project(cam, SEEN_VP, L.vis.global_transform * Vector3(StoryCarry.LINK, 0, 0))
	var full_after: bool = bool(meal.call("is_full")) if meal != null else true
	var info := {"brown_verts": brown, "on_plate_drawn": on_plate, "links": links, "carrying": job["carrying"], "across_m": snappedf(across, 0.01),
		"mouth_px": snappedf(a.distance_to(b), 0.1), "plate_full_after": full_after, "colour": StoryCarry.SAUS.to_html(false)}
	ok("ev_one_meal", brown == 0 and on_plate and links == 4 and job["carrying"] and across >= 0.2 and not full_after, info)


# ---------------------------------------------------------------- (brief 139, item 2) the budget at each beat
## An estimate, headless, of what the engine draws from the player's lens at 844 x 390 (the TOWN lane's home_tris
## way): every drawn thing whose box is in the frustum and within its draw range (main pass), plus every shadow
## caster whose box, seen along the sun, overlaps the shadow's region (shadow pass). The page's own counter is the
## truth (the picture script writes it beside each picture); this names the parts. Returns [calls, tris, top rows].
func _tri_n(g3: GeometryInstance3D) -> int:
	var m: Mesh = null
	var k := 1
	if g3 is MeshInstance3D:
		m = (g3 as MeshInstance3D).mesh
	elif g3 is MultiMeshInstance3D and (g3 as MultiMeshInstance3D).multimesh:
		var mm: MultiMesh = (g3 as MultiMeshInstance3D).multimesh
		m = mm.mesh
		k = mm.visible_instance_count if mm.visible_instance_count >= 0 else mm.instance_count
	elif g3 is CPUParticles3D:
		m = (g3 as CPUParticles3D).mesh
		k = (g3 as CPUParticles3D).amount
	elif g3 is SpriteBase3D or g3 is Label3D:
		return 2
	if m == null:
		return 0
	var t := 0
	for si in m.get_surface_count():
		var arr: Array = m.surface_get_arrays(si)
		var idx = arr[Mesh.ARRAY_INDEX]
		t += (idx.size() if idx != null and idx.size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
	return t * k

func budget_est(top := 12) -> Array:
	var cam: Camera3D = s.cam
	var planes := cam.get_frustum()
	var cp := cam.global_position
	var sun: DirectionalLight3D = s.get("sun")
	var sun_far: float = sun.directional_shadow_max_distance if sun != null and sun.shadow_enabled and sun.visible else 0.0
	var sun_b: Basis = sun.global_transform.basis if sun != null else Basis()
	var reg := [INF, -INF, INF, -INF, INF, -INF]
	for sp in [Vector2(0, 0), Vector2(SEEN_VP.x, 0), Vector2(0, SEEN_VP.y), SEEN_VP]:
		for dd in [cam.near, maxf(sun_far, cam.near + 0.01)]:
			var wp := cam.project_position(sp * Vector2(get_viewport().get_visible_rect().size) / SEEN_VP, dd)
			var lp := Vector3(wp.dot(sun_b.x), wp.dot(sun_b.y), wp.dot(sun_b.z))
			reg = [minf(reg[0], lp.x), maxf(reg[1], lp.x), minf(reg[2], lp.y), maxf(reg[3], lp.y), minf(reg[4], lp.z), maxf(reg[5], lp.z)]
	var calls := 0
	var tris := 0
	var rows := []
	for n in s.get_tree().root.find_children("*", "GeometryInstance3D", true, false):
		var g3 := n as GeometryInstance3D
		if not g3.is_visible_in_tree() or g3 == null:
			continue
		var t := _tri_n(g3)
		if t == 0:
			continue
		var box: AABB = g3.global_transform * g3.get_aabb()
		var d := cp.distance_to(box.get_center())
		if g3.visibility_range_end > 0.0 and d > g3.visibility_range_end + g3.visibility_range_end_margin:
			continue
		var inside := true
		for pl in planes:
			var out := true
			for i in 8:
				if not pl.is_point_over(box.get_endpoint(i)):
					out = false
					break
			if out:
				inside = false
				break
		var sh := false
		if sun_far > 0.0 and g3.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
			var cb := [INF, -INF, INF, -INF, INF, -INF]
			for i in 8:
				var wp := box.get_endpoint(i)
				var lp := Vector3(wp.dot(sun_b.x), wp.dot(sun_b.y), wp.dot(sun_b.z))
				cb = [minf(cb[0], lp.x), maxf(cb[1], lp.x), minf(cb[2], lp.y), maxf(cb[3], lp.y), minf(cb[4], lp.z), maxf(cb[5], lp.z)]
			sh = cb[1] >= reg[0] and cb[0] <= reg[1] and cb[3] >= reg[2] and cb[2] <= reg[3] and cb[5] >= reg[4]
		if g3.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
			inside = false
		if not inside and not sh:
			continue
		calls += int(inside) + int(sh)
		tris += t * (int(inside) + int(sh))
		rows.append([t * (int(inside) + int(sh)), str(g3.get_path()).replace("/root/StoryTest/", "").right(70), int(inside), int(sh), snappedf(d, 0.1)])
	rows.sort_custom(func(x, y): return x[0] > y[0])
	return [calls, tris, rows.slice(0, top)]

## The beats a picture shows (the picture script's own places), at evening and at night: the estimate at each.
const BUDGET_BEATS := {
	"plate": [[0.98, 0.02, -6.1], PI * 0.5],
	"tut": [[-1.15, 0.02, -2.3], 0.0],
	"kitchen_door": [[8.0, 0.02, -6.75], PI],
	"night_yard": [[8.1, 0.02, -5.2], PI],
	"street": [[8.3, 0.02, 3.4], 2.2],
	"cat": [[2.0, 0.02, -2.8], -PI * 0.5],
}
func case_ev_budget() -> void:
	get_tree().root.size = Vector2i(844, 390)
	await wait(120)
	var out := {}
	var worst := 0
	for part in ["evening", "night"]:
		s.clock.set_part(part, 0.0, "test")
		await wait(30)
		for k in BUDGET_BEATS:
			var b: Array = BUDGET_BEATS[k]
			dbg({"dog": b[0], "yaw": b[1]})
			await wait(90)
			var e := budget_est(10 if OS.get_cmdline_user_args().has("--budget-rows") else 0)
			out[part + ":" + k] = [e[0], e[1]]
			worst = maxi(worst, int(e[1]))
			for r in e[2]:
				print("BUDGET ", part, " ", k, " ", r)
	out["part_now"] = s.clock.part
	ok("ev_budget", worst > 0 and worst <= 58000, out)


## (brief 139, item 5) The clumsy player plays the evening ten times (five away unseen, five caught), each with its
## own dice: it must finish (back in her basket, the nap, the next part of the day) eight times in ten, each inside
## four minutes of game time. Where it sticks is written down (the step and the place).
func case_ev_clumsy() -> void:
	var runs := []
	var good := 0
	var n := int(OS.get_environment("CLUMSY_N")) if OS.get_environment("CLUMSY_N") != "" else 10
	for k in n:
		if k > 0:
			await fresh()
		clumsy = RandomNumberGenerator.new()
		clumsy.seed = 1000 + k
		clumsy_log = []
		var caught := k % 2 == 1
		var g0: float = s.game_t
		var log := await ev_bot(caught)
		var done: bool = log.get("after_nap", "") == "free" and log.get("ending", "") == ("tut" if caught else "away") and float(log.get("game_s", 999.0)) <= 240.0
		if done:
			good += 1
		runs.append({"k": k, "caught": caught, "done": done, "game_s": log.get("game_s"), "ending": log.get("ending"), "after_nap": log.get("after_nap"),
			"cat": log.get("cat"), "barked": log.get("barked_at_cat"), "home_back": log.get("home_back"), "stuck": clumsy_log.slice(0, 3),
			"took": log.get("took"), "lady": log.get("lady"), "after_cat": log.get("after_cat"), "at_take": log.get("at_take")})
		print("CLUMSY " + JSON.stringify(runs[-1]))           # each run as it ends (a long batch may be cut off)
		clumsy = null
	ok("ev_clumsy", good * 10 >= n * 8, {"good": good, "of": n, "runs": runs})
