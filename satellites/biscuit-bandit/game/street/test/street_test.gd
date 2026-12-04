extends Node
## Headless rule tests for the street, through the bridge's own commands
## ("debug" to set up, "state" to read back), one fresh street per case.
## Run: node test/street-rules.mjs [case,case]

const SCENE := "res://street/street.tscn"
var s: Node                      # the street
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
	return Bridge._handlers["state"].call(null)

func wait(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func fresh() -> void:
	if s:
		s.queue_free()
		await get_tree().process_frame
	s = load(SCENE).instantiate()
	add_child(s)
	await wait(3)

func ok(name: String, pass_: bool, info := {}) -> void:
	info["case"] = name
	info["pass"] = pass_
	results.append(info)
	print("RESULT " + JSON.stringify(info))

## Steer the dog toward a point for up to n frames (the stick, in world terms).
func steer_to(p: Vector3, n: int, run := false, stop := 0.3) -> bool:
	for i in n:
		var d := Vector3(p.x - s.dog.global_position.x, 0, p.z - s.dog.global_position.z)
		if d.length() < stop:
			s.drive = Vector3.ZERO
			return true
		s.drive = d.normalized()
		s.drive_run = run
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	s.drive_run = false
	return false

func hold(dir: Vector3, n: int, run := false) -> void:
	for i in n:
		s.drive = dir
		s.drive_run = run
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	s.drive_run = false

func park_all() -> void:
	dbg({"park": ["postman", "walker", "feeder", "shopkeeper"]})

func _run() -> void:
	var cases := ["bin", "crate", "line", "pigeons", "ball", "puddle", "dig", "cat", "postman",
		"prints_rise", "prints_fade_hidden", "prints_fade_sit", "caught", "pat", "two_prints"]
	for c in cases:
		if only.size() > 0 and not only.has(c):
			continue
		await fresh()
		await call("case_" + c)
	print("DONE %d" % results.size())
	get_tree().quit()

# ---------------------------------------------------------------- reactions
func case_bin() -> void:
	park_all()
	dbg({"dog": [2.35, 0.13, -11.6], "yaw": 0.0})
	await wait(2)
	await hold(Vector3(0, 0, -1), 80)
	await wait(60)
	var b: Dictionary = st()["reactors"]["bin_a"]
	# carry a piece of rubbish
	var picked := ""
	# the piece farthest from the bin, approached from the far side
	var it: StreetCarry = null
	var bp: Vector3 = s.reactors["bin_a"].rb.global_position
	for c in s.reactors["bin_a"].carries:
		if it == null or c.pos().distance_to(bp) > it.pos().distance_to(bp):
			it = c
	var tgt := ""
	if it:
		var p: Vector3 = it.pos()
		var away := Vector3(p.x - bp.x, 0, p.z - bp.z).normalized()
		var at := p + away * 0.55
		dbg({"dog": [at.x, 0.13, at.z], "yaw": atan2(away.x, away.z)})
		await wait(3)
		tgt = s.dog.target.street_kind if s.dog.target else ""
		s._grab()
		await wait(2)
		picked = s.dog.carrying.street_kind if s.dog.carrying else ""
	ok("bin", b["tipped"] and b["up"] < 0.3 and b["spilled"] and b["rubbish"] >= 3 and picked != "" and st()["stamps"].has("bin"),
		{"bin": b, "carried": picked, "target": tgt})

func case_crate() -> void:
	park_all()
	dbg({"dog": [9.4, 0.5, -8.1], "yaw": -PI * 0.5})
	await wait(2)
	await hold(Vector3(1, 0, 0), 70)
	await wait(240)
	var c: Dictionary = st()["reactors"]["crate"]
	ok("crate", c["burst"] and c["oranges"] == 10 and c["rolled_west"] >= 4 and c["below_forecourt"] >= 3, {"crate": c})

func case_line() -> void:
	park_all()
	var sheet: StreetCarry = s.reactors["line"].sheet
	var gp: Vector3 = sheet.grab_point()
	dbg({"dog": [gp.x + 0.75, 0.13, gp.z], "yaw": PI * 0.5})
	await wait(3)
	var target: String = s.dog.target.street_kind if s.dog.target else ""
	s._grab()
	await wait(2)
	var pegged: bool = sheet.pegged
	await hold(Vector3(1, 0, 0), 60)
	await wait(5)
	var l: Dictionary = st()["reactors"]["line"]
	ok("line", target == "sheet" and pegged and not l["pegged"] and l["worn"] and l["sheet_pegs"] == 0 and st()["stamps"].has("sheet"),
		{"target": target, "pegged_at_grab": pegged, "line": l})

func case_pigeons() -> void:
	park_all()
	var c: Vector3 = s.reactors["pigeons"].centre
	dbg({"dog": [c.x + 6.0, 0.13, c.z], "yaw": PI * 0.5})
	await wait(2)
	var before: Dictionary = st()["reactors"]["pigeons"]
	await hold(Vector3(-1, 0, 0), 70, true)
	await wait(10)
	var mid: Dictionary = st()["reactors"]["pigeons"]
	dbg({"dog": [-24.0, 0.13, 16.0]})
	await wait(60 * 16)
	var after: Dictionary = st()["reactors"]["pigeons"]
	ok("pigeons", before["ground"] == 6 and mid["fly"] + mid["perch"] >= 4 and after["ground"] >= 4 and st()["stamps"].has("pigeons"),
		{"before": before, "mid": mid, "after_16s": after})

func case_ball() -> void:
	park_all()
	var b: StreetCarry = s.reactors["ball"].ball
	var p: Vector3 = b.pos()
	dbg({"dog": [p.x + 0.6, 0.13, p.z], "yaw": PI * 0.5})
	await wait(3)
	s._grab()
	await wait(2)
	var carried: bool = s.dog.carrying == b
	await hold(Vector3(1, 0, 0), 40)
	s._grab()
	await wait(90)
	var r: Dictionary = st()["reactors"]["ball"]
	# kick: run through it (at rest first)
	b.rb.linear_velocity = Vector3.ZERO
	b.rb.angular_velocity = Vector3.ZERO
	await wait(10)
	var p2: Vector3 = b.pos()
	dbg({"dog": [p2.x + 2.0, 0.13, p2.z], "yaw": PI * 0.5})
	await wait(2)
	await hold(Vector3(-1, 0, 0), 90, true)  # merge fix (world lane): the dog now scrabbles before a sprint from a stand
	await wait(5)
	var moved: float = b.pos().distance_to(p2)
	ok("ball", carried and r["state"] == "dropped" and r["bounces"] >= 1 and moved > 0.8 and st()["stamps"].has("ball"),
		{"carried": carried, "ball": r, "kicked_m": snappedf(moved, 0.01)})

func case_puddle() -> void:
	park_all()
	var p := StreetWorld.PUDDLE
	dbg({"dog": [p.x, 0.13, p.z - 2.2], "yaw": PI})
	await wait(2)
	await hold(Vector3(0, 0, 1), 110)
	await wait(5)
	var a: Dictionary = st()["reactors"]["puddle"]
	await wait(60 * 11)
	var b: Dictionary = st()["reactors"]["puddle"]
	ok("puddle", a["splashes"] >= 1 and a["prints"] >= 4 and b["prints"] == 0 and st()["stamps"].has("splash"),
		{"after_run": a, "after_11s": b})

func case_dig() -> void:
	park_all()
	var c := StreetWorld.BED.get_center()
	dbg({"dog": [c.x, 0.13, c.y], "yaw": 0.0})
	await wait(3)
	for i in 3:
		s._grab()
		await wait(12)
	await wait(40)
	var d: Dictionary = st()["reactors"]["dig"]
	var bone: StreetCarry = s.reactors["dig"].bone
	var got := false
	if bone:
		var bp: Vector3 = bone.pos()
		dbg({"dog": [bp.x, 0.13, bp.z + 0.55], "yaw": 0.0})
		await wait(3)
		s._grab()
		await wait(2)
		got = s.dog.carrying == bone
	ok("dig", d["digs"] == 3 and d["bone"] != "" and got and st()["stamps"].has("bone"), {"dig": d, "carried_bone": got})

func case_cat() -> void:
	park_all()
	var c := StreetWorld.CAT_SPOT
	dbg({"dog": [c.x + 6.0, 0.13, c.z - 1.0], "yaw": PI * 0.5})
	await wait(2)
	var a: Dictionary = st()["reactors"]["cat"]
	await steer_to(Vector3(c.x + 1.5, 0.13, c.z - 0.8), 120)
	await wait(4)
	var b: Dictionary = st()["reactors"]["cat"]
	await wait(150)
	var e: Dictionary = st()["reactors"]["cat"]
	ok("cat", a["state"] == "sit" and b["state"] in ["puff", "run"] and e["state"] == "away" and st()["stamps"].has("cat"),
		{"before": a, "near": b, "later": e})

func case_postman() -> void:
	dbg({"park": ["walker", "feeder", "shopkeeper"]})
	dbg({"person": "postman", "at": [-6.0, -5.1], "pyaw": PI * 0.5, "pause": 30.0})
	dbg({"dog": [-8.5, 0.13, -5.1], "yaw": -PI * 0.5})
	await wait(3)
	dbg({"bark": true})
	await wait(20)
	var pm: StreetPerson = s.people[0]
	var a: Dictionary = pm.snapshot()
	var n_letters: int = pm.letters.size()
	await wait(70)
	var b: Dictionary = pm.snapshot()
	await wait(60 * 12)
	var c: Dictionary = pm.snapshot()
	ok("postman", n_letters == 3 and a["bubble"] == "Oh" and b["bubble"] in ["Ha ha", "Hm"] and c["state"] == "routine" and pm.letters.size() == 0 and st()["stamps"].has("letters"),
		{"letters": n_letters, "first": a["bubble"], "then": b["bubble"], "later": c["state"]})

# ---------------------------------------------------------------- paw prints
func case_prints_rise() -> void:
	dbg({"park": ["postman", "feeder", "shopkeeper"]})
	# the walker on the north pavement, looking east at the alley mouth
	dbg({"person": "walker", "at": [0.0, -5.1], "pyaw": -PI * 0.5, "pause": 60.0})
	dbg({"dog": [6.5, 0.13, -5.2], "yaw": -PI * 0.5})
	await wait(3)
	var h0: Dictionary = st()["heat"]
	dbg({"fire": {"stamp": "bin", "pos": [6.0, 0.4, -5.3], "heat": 10.0, "mood": "hey"}})
	await wait(2)
	var w: Dictionary = s.people[1].snapshot()
	await wait(80)
	var w2: Dictionary = s.people[1].snapshot()
	var h1: Dictionary = st()["heat"]
	ok("prints_rise", h0["tier"] == 0 and h1["tier"] == 1 and h1["prints"][0] == 1.0 and w["bubble"] == "Hey" and w2["state"] == "follow",
		{"heat_before": h0, "heat_after": h1, "walker_bubble": w["bubble"], "walker_then": w2["state"]})

func case_prints_fade_hidden() -> void:
	dbg({"park": ["postman", "feeder", "shopkeeper"]})
	dbg({"person": "walker", "at": [-12.0, 5.1], "pyaw": PI * 0.5, "pause": 60.0})
	dbg({"dog": [-16.5, 0.13, 5.2], "yaw": PI * 0.5})
	await wait(3)
	dbg({"fire": {"stamp": "bin", "pos": [-16.5, 0.4, 5.2], "heat": 15.0, "mood": "hey"}})
	await wait(80)
	var a: Dictionary = st()
	var follow_state: String = s.people[1].state
	# through the fence gap into the yard
	dbg({"dog": [-1.0, 0.13, 11.3], "yaw": -PI * 0.5})
	await wait(2)
	var hid: bool = st()["hidden"]
	var t0: float = st()["t"]
	var ended := -1.0
	for i in 60 * 10:
		await get_tree().physics_frame
		if s.heat.heat <= 0.0:
			ended = st()["t"] - t0
			break
	await wait(80)
	var b: Dictionary = st()
	ok("prints_fade_hidden", a["heat"]["tier"] == 1 and follow_state == "follow" and hid and ended > 0.0 and ended < 6.0 and s.people[1].state != "follow" and b["stamps"].has("getaway"),
		{"tier_before": a["heat"]["tier"], "walker": follow_state, "hidden": hid, "faded_in_s": snappedf(ended, 0.01), "walker_after": s.people[1].state, "stamps": b["stamps"]})

func case_prints_fade_sit() -> void:
	park_all()
	dbg({"dog": [-8.0, 0.13, -5.0], "yaw": 0.0, "heat": 12.0})
	await wait(2)
	var t0: float = st()["t"]
	dbg({"sit": true})
	var ended := -1.0
	for i in 60 * 10:
		await get_tree().physics_frame
		if s.heat.heat <= 0.0:
			ended = st()["t"] - t0
			break
	ok("prints_fade_sit", ended > 0.0 and ended < 5.0, {"faded_in_s": snappedf(ended, 0.01), "rate": StreetHeat.DRAIN_SIT})

func case_caught() -> void:
	dbg({"park": ["postman", "feeder", "shopkeeper"]})
	dbg({"person": "walker", "at": [-20.0, 9.0], "pyaw": PI * 0.5, "pause": 60.0})
	var sock: StreetCarry = s.reactors["line"].socks[0]
	var lx := StreetWorld.LINE_X
	dbg({"dog": [lx + 1.6, 0.13, 10.3], "yaw": PI * 0.5})
	await wait(2)
	dbg({"give": "line", "kind": "sock"})
	await wait(2)
	var had: String = s.dog.carrying.street_kind if s.dog.carrying else ""
	dbg({"fire": {"stamp": "sock", "pos": [lx + 1.6, 0.4, 10.3], "heat": 12.0, "mood": "hey"}})
	# the dog stays put: the walker comes
	await wait(60 * 6)
	var w: StreetPerson = s.people[1]
	var c: Dictionary = w.snapshot()
	await wait(150)
	ok("caught", had == "sock" and c["counts"]["catch"] == 1 and c["counts"]["tut"] == 1 and s.dog.carrying == null and sock.state == "home" and s.heat.heat == 0.0 and s.heat.caught_count == 1,
		{"had": had, "walker": c, "sock": sock.state, "heat": s.heat.snapshot()})

func case_pat() -> void:
	dbg({"park": ["postman", "walker", "shopkeeper"]})
	var f: StreetPerson = s.people[2]
	dbg({"dog": [f.global_position.x - 1.0, 0.13, f.global_position.z], "yaw": -PI * 0.5})
	await wait(2)
	dbg({"sit": true})
	await wait(60)
	var c: Dictionary = f.snapshot()
	ok("pat", c["counts"]["pat"] == 1 and st()["stamps"].has("pat"), {"feeder": c, "happy": s.dog.happy_t > 0.0})

func case_two_prints() -> void:
	dbg({"park": ["postman", "feeder"]})
	dbg({"person": "walker", "at": [10.0, -5.1], "pyaw": -PI * 0.5, "pause": 60.0})
	dbg({"dog": [14.0, 0.53, -7.5], "yaw": -PI * 0.5, "heat": 30.0})
	await wait(2)
	dbg({"fire": {"stamp": "oranges", "pos": [12.0, 0.8, -7.5], "heat": 15.0, "mood": "gasp"}})
	await wait(100)
	var sk: StreetPerson = s.people[3]
	ok("two_prints", s.heat.tier() == 2 and sk.state == "follow" and st()["heat"]["prints"][1] == 1.0,
		{"heat": s.heat.snapshot(), "shopkeeper": sk.snapshot()})
