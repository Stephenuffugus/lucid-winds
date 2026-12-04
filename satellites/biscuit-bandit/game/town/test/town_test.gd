extends Node
## Headless rule tests for the town's mischief (the street lane's reactions as
## a kit, placed by each block's seed). One fresh 5 by 5 town per case; the dog
## is put next to a reaction in a WHOLE block and does the mischief by steering
## (as a stick would), barking or pressing Grab. Run: node test/town-rules.mjs

const SCENE := "res://town/town.tscn"
var s: Node                      # TownMain
var only: Array = []
var results: Array = []

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7).split(",")
	_run.call_deferred()

func wait(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func fresh() -> void:
	if s:
		s.queue_free()
		await get_tree().process_frame
	s = load(SCENE).instantiate()
	add_child(s)
	await wait(2)
	s.stream.budget_us = 1 << 30
	await settle()

func settle() -> void:
	for i in 40:
		await get_tree().process_frame
		if s.stream.settled():
			break
	await wait(2)

func ok(name: String, pass_: bool, info := {}) -> void:
	info["case"] = name
	info["pass"] = pass_
	results.append(info)
	print("RESULT " + JSON.stringify(info))

## The dog stands at p facing direction d (world), the ring round it built.
func put(p: Vector3, d := Vector3(0, 0, -1)) -> void:
	var dog: Dog = s.dog
	dog.global_position = Vector3(p.x, 0.12, p.z)
	dog.velocity = Vector3.ZERO
	dog.speed = 0.0
	dog.heading = atan2(-d.x, -d.z)
	dog.rotation.y = dog.heading
	s.cam.cam_yaw = dog.heading
	s.cam.snap()
	s.stream.update(dog.global_position)
	await settle()
	await wait(12)

func hold(dir: Vector3, n: int, run := false) -> void:
	for i in n:
		s.drive = dir
		s.drive_run = run
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	s.drive_run = false

## The first reaction whose id ends with `suffix` in a block of `kind` (the dog goes there first).
func find(kind: String, suffix: String) -> StreetReactor:
	for j in s.data.n:
		for i in s.data.n:
			if s.data.kind(i, j) != kind:
				continue
			await put(s.data.centre(i, j) + Vector3(0, 0, 0.5 if kind != "market" else 6.0))
			for k in s.reactors:
				if (k as String).begins_with(kind.substr(0, 2) + "_%d_%d_" % [i, j]) and (k as String).ends_with(suffix):
					return s.reactors[k]
	return null

func stamp(id: String) -> bool:
	return s.stamps.has(id) and (s.ui.stamps as Dictionary).has(id)

func _run() -> void:
	var cases := ["kit", "same_seed", "bin", "crate", "line", "bed", "cat", "pigeons", "stall", "ball", "puddle", "gulls",
		"stack", "hide", "forget", "one_book"]
	for c in cases:
		if only.size() > 0 and not only.has(c):
			continue
		await fresh()
		await call("case_" + c)
	print("DONE %d" % results.size())
	get_tree().quit()

# ---------------------------------------------------------------- the kit in the town
func case_kit() -> void:
	# every whole block has its mischief; count reactions per block kind across the town
	var per := {}
	var blocks := 0
	for j in s.data.n:
		for i in s.data.n:
			await put(s.data.centre(i, j) + Vector3(0, 0, 0.5))
			var kind: String = s.data.kind(i, j)
			var tag := kind.substr(0, 2) + "_%d_%d_" % [i, j]
			var n := 0
			for k in s.reactors:
				if (k as String).begins_with(tag):
					n += 1
			if not per.has(kind):
				per[kind] = []
			per[kind].append(n)
			blocks += 1
	var total := 0
	var all_have := true
	for kind in per:
		for n in per[kind]:
			total += n
			if n < 2:
				all_have = false
	var live: int = s.reactors.size()
	ok("kit", all_have and live >= 9 and live <= 60, {"per_kind": per, "mean_per_block": snappedf(total / float(blocks), 0.01), "live_now": live})

func case_same_seed() -> void:
	var a := TownMischief.plan("homes", 0, 0, Vector3.ZERO, 777)
	var b := TownMischief.plan("homes", 0, 0, Vector3.ZERO, 777)
	var c := TownMischief.plan("homes", 0, 0, Vector3.ZERO, 778)
	var same := a.size() == b.size()
	var diff := false
	for k in a.size():
		if a[k].at != b[k].at or a[k].id != b[k].id:
			same = false
		if k < c.size() and a[k].at != c[k].at:
			diff = true
	ok("same_seed", same and diff, {"n": a.size()})

# ---------------------------------------------------------------- each reaction fires, placed in a town block
func case_bin() -> void:
	var r = await find("homes", "_bin0")
	if r == null:
		ok("bin", false, {"error": "no bin"})
		return
	var c: Vector3 = r.rb.global_position
	await put(c + Vector3(1.6, 0, 0), Vector3(-1, 0, 0))
	await hold(Vector3(-1, 0, 0), 80)
	await wait(60)
	var b: Dictionary = r.snapshot()
	ok("bin", b["tipped"] and b["spilled"] and stamp("bin"), {"bin": b, "id": r.rid})

func case_crate() -> void:
	var r = await find("shops", "_crate")
	if r == null:
		ok("crate", false, {"error": "no crate"})
		return
	var out: Vector3 = r.frame.basis * Vector3(-1, 0, 0)     # oranges roll out to the road
	var side := Vector3(-out.z, 0, out.x)
	await put(r.at + side * 1.4, -side)
	await hold(-side, 70)
	await wait(120)
	var c: Dictionary = r.snapshot()
	var rolled := 0
	for o in r.carries:
		if (o.pos() - r.at).dot(out) > 0.3:
			rolled += 1
	ok("crate", c["burst"] and c["oranges"] == 10 and rolled >= 4 and stamp("oranges"), {"crate": {"burst": c["burst"], "oranges": c["oranges"]}, "rolled_out": rolled, "id": r.rid})

func case_line() -> void:
	var r = await find("homes", "_line")
	var sheet: StreetCarry = r.sheet
	var gp: Vector3 = sheet.grab_point()
	var along: Vector3 = r.F.basis * Vector3(0, 0, 1)
	var across := Vector3(-along.z, 0, along.x)
	await put(gp - across * 0.75, across)
	await wait(3)
	var target: String = s.dog.target.street_kind if s.dog.target else ""
	if target != "sheet":
		await put(gp + across * 0.75, -across)
		await wait(3)
		target = s.dog.target.street_kind if s.dog.target else ""
	s._grab()
	await wait(2)
	var pegged: bool = sheet.pegged
	await hold(-s.dog.forward(), 50)
	await wait(5)
	var l: Dictionary = r.snapshot()
	ok("line", target == "sheet" and pegged and not l["pegged"] and l["worn"] and stamp("sheet"), {"target": target, "pegged_at_grab": pegged, "line": l, "id": r.rid})

func case_bed() -> void:
	var r = await find("homes", "_bed")
	var c: Vector2 = r.bed.get_center()
	await put(Vector3(c.x, 0, c.y), Vector3(1, 0, 0))
	var why := []
	for i in 3:
		why.append([s.dog.target.street_kind if s.dog.target else "", s.dog.is_on_floor(), r.in_bed(s.dog.global_position)])
		s._grab()
		await wait(12)
	await wait(30)
	var d: Dictionary = r.snapshot()
	d["why"] = why
	ok("bed", d["digs"] == 3 and d["bone"] != "" and stamp("bone") and s.dug_press == 3, {"dig": d, "id": r.rid})

func case_cat() -> void:
	var r = await find("homes", "_cat")
	var sp: Vector3 = r.spot
	var bc: Vector3 = s.data.centre(s.data.block_at(sp).x, s.data.block_at(sp).y)
	var out := Vector3(0, 0, signf(sp.z - bc.z))
	await put(Vector3(sp.x, 0, sp.z) + out * 4.0, -out)
	var before: Dictionary = r.snapshot()
	await hold(-out, 60)
	await wait(5)
	var near: Dictionary = r.snapshot()
	await wait(150)
	var later: Dictionary = r.snapshot()
	ok("cat", before["state"] == "sit" and near["spooks"] == 1 and (later["state"] == "away" or later["state"] == "run") and stamp("cat"),
		{"before": before, "near": near, "later": later, "id": r.rid})

func case_pigeons() -> void:
	var r = await find("park", "_pigeons")
	var c: Vector3 = r.centre
	await put(c + Vector3(6.0, 0, 0), Vector3(-1, 0, 0))
	var before: Dictionary = r.snapshot()
	await hold(Vector3(-1, 0, 0), 70, true)
	await wait(10)
	var mid: Dictionary = r.snapshot()
	ok("pigeons", before["ground"] == 6 and mid["fly"] + mid["perch"] >= 4 and mid["highest"] > 1.0 and stamp("pigeons"), {"before": before, "mid": mid, "id": r.rid})

func case_stall() -> void:
	var r = await find("market", "_stall")
	var out: Vector3 = r.frame.basis * Vector3(-1, 0, 0)       # away from the tower
	await put(r.at + out * 1.6 - Vector3(0, r.at.y, 0), -out)
	var d0: float = r.dog_dist(r.at)
	await hold(-out, 80)
	var d1: float = r.dog_dist(r.at)
	await wait(90)
	var c: Dictionary = r.snapshot()
	c["d0"] = snappedf(d0, 0.01)
	c["d1"] = snappedf(d1, 0.01)
	ok("stall", c["burst"] and c["oranges"] == 10 and stamp("stall"), {"crate": c, "id": r.rid})

func case_ball() -> void:
	var r = await find("park", "_ball")
	var b: StreetCarry = r.ball
	var p2: Vector3 = b.pos()
	await put(p2 + Vector3(2.0, 0, 0), Vector3(-1, 0, 0))
	await hold(Vector3(-1, 0, 0), 40, true)
	await wait(5)
	var moved: float = b.pos().distance_to(p2)
	await wait(150)
	b.rb.linear_velocity = Vector3.ZERO
	b.rb.angular_velocity = Vector3.ZERO
	var p3: Vector3 = b.pos()
	await put(p3 + Vector3(0.6, 0, 0), Vector3(-1, 0, 0))
	await wait(3)
	s._grab()
	await wait(3)
	var carried: bool = s.dog.carrying == b
	ok("ball", moved > 0.8 and carried and stamp("ball"), {"kicked_m": snappedf(moved, 0.01), "carried": carried, "id": r.rid})

func case_puddle() -> void:
	var r = await find("park", "_puddle")
	var p: Vector3 = r.at
	await put(p + Vector3(-2.2, 0, 0), Vector3(1, 0, 0))
	await hold(Vector3(1, 0, 0), 110)
	await wait(5)
	var a: Dictionary = r.snapshot()
	ok("puddle", a["splashes"] >= 1 and a["prints"] >= 4 and stamp("splash"), {"after_run": a, "id": r.rid})

func case_gulls() -> void:
	var r = await find("harbour", "_gulls")
	var c: Vector3 = r.centre
	await put(c + Vector3(4.0, 0, 0), Vector3(-1, 0, 0))
	var before: Dictionary = r.snapshot()
	s.dog.bark_cd = 0.0
	s.dog.bark()
	await wait(40)
	var mid: Dictionary = r.snapshot()
	ok("gulls", r.gull and before["ground"] == 6 and mid["fly"] + mid["perch"] >= 4 and stamp("gulls"), {"before": before, "mid": mid, "id": r.rid})

func case_stack() -> void:
	var r = await find("harbour", "_stack")
	await put(r.at + Vector3(0, 0, 2.5), Vector3(0, 0, -1))
	await hold(Vector3(0, 0, -1), 60, true)
	await wait(120)
	var c: Dictionary = r.snapshot()
	r.tidy()
	var t: Dictionary = r.snapshot()
	ok("stack", c["down"] and c["on_ground"] >= 4 and c["spread"] > 0.8 and not t["down"] and stamp("crates"), {"tumbled": c, "tidied": t, "id": r.rid})

# ---------------------------------------------------------------- the meter, hiding, forgetting
func case_hide() -> void:
	var lane := Vector2i(-1, -1)
	for j in s.data.n:
		for i in s.data.n:
			if lane.x < 0 and s.data.kind(i, j) == "lanes":
				lane = Vector2i(i, j)
	var c: Vector3 = s.data.centre(lane.x, lane.y)
	await put(c + Vector3(3.0, 0, 0.0), Vector3(1, 0, 0))
	var hid: bool = s.world.hidden(s.dog.global_position)
	var open_road: bool = s.world.hidden(c + Vector3(0, 0, -17.0))
	s.heat.heat = 20.0
	s.heat.peak = 20.0
	var t0: float = s.game_t
	var t_out := -1.0
	for i in 600:
		await wait(1)
		if s.heat.heat <= 0.0:
			t_out = s.game_t - t0
			break
	ok("hide", hid and not open_road and t_out > 0.0 and t_out < 5.0 and stamp("getaway"), {"hidden": hid, "faded_in_s": snappedf(t_out, 0.01)})

func case_forget() -> void:
	# carry the ball out of the park, run far away: the park drops a level, its
	# mischief is forgotten, the ball in the dog's mouth stays with the dog
	var r = await find("park", "_ball")
	var id: String = r.rid
	var b: StreetCarry = r.ball
	await put(b.pos() + Vector3(0.6, 0, 0), Vector3(-1, 0, 0))
	await wait(3)
	s._grab()
	await wait(3)
	var had: bool = s.dog.carrying == b
	var bi: Vector2i = s.data.block_at(b.pos())
	var far := Vector2i((bi.x + 3) % s.data.n, (bi.y + 3) % s.data.n)
	if absi(far.x - bi.x) < 2:
		far.x = 0 if bi.x > 2 else s.data.n - 1
	await put(s.data.centre(far.x, far.y), Vector3(0, 0, -1))
	await wait(5)
	var gone: bool = not s.reactors.has(id)
	var still: bool = is_instance_valid(b) and s.dog.carrying == b
	var others_gone := true
	for k in s.reactors:
		if (k as String).begins_with("pa_%d_%d_" % [bi.x, bi.y]):
			others_gone = false
	ok("forget", had and gone and others_gone and still, {"had": had, "gone": gone, "kept_in_mouth": still, "reactors_now": s.reactors.size()})

func case_one_book() -> void:
	# two kinds of mischief in two different blocks land in the same book and the same meter
	var a = await find("harbour", "_stack")
	a.poke()
	await wait(5)
	var b = await find("homes", "_bin0")
	b.poke()
	await wait(30)
	var books: int = s.stamps.size()
	ok("one_book", stamp("crates") and stamp("bin") and books >= 2 and s.ui.stamp_list.size() == 15 and s.heat.events >= 0,
		{"stamps": s.stamp_log, "book_size": s.ui.stamp_list.size()})
