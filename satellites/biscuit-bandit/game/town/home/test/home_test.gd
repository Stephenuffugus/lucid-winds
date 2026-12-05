extends "res://town/test/town_test.gd"
## Headless rule tests for HOME (the dog's own corner, laid by hand as the town's
## north section): the edge is closed but for the two funnels, the join with the
## story corner walks, every spot is there. Run: node test/town-home-rules.mjs

func _ready() -> void:
	MAIN_SCENE = "res://town/home/home.tscn"
	super()

func _run() -> void:
	var cases := ["home_census", "home_edge", "home_join", "home_spots", "home_answers"]
	for c in cases:
		if only.size() > 0 and not only.has(c):
			continue
		await fresh()
		await call("case_" + c)
	print("DONE %d" % results.size())
	get_tree().quit()

func xf() -> Transform3D:
	return s.data.home_xf()

func W(x: float, z: float) -> Vector3:
	return xf() * Vector3(x, 0, z)

## What was built: the corner in place, the funnels where home's street and lane end, no town block north.
func case_home_census() -> void:
	var d: TownData = s.data
	var h: HomeWorld = s.home
	var fa: PackedVector3Array = d.funnels[0].pts
	var fg: PackedVector3Array = d.funnels[1].pts
	var arch_l := h.to_local(fa[0])
	var gap_l := h.to_local(fg[0])
	var north := 0
	for b in s.stream.blocks:
		if b.sec == 0:
			north += 1
	var spots := {}
	for k in HomeWorld.SPOTS:
		spots[k] = (h.spot_meshes.get(k, []) as Array).size()
	var reacts := 0
	for k in s.reactors:
		if (k as String).begins_with("home_"):
			reacts += 1
	var good := h.corner != null and north == 0 and absf(arch_l.x - HomeWorld.V0) < 0.05 and absf(arch_l.z - 7.7) < 0.05 \
		and absf(gap_l.x - HomeWorld.V0) < 0.05 and absf(gap_l.z - (HomeWorld.LANE.x + HomeWorld.LANE.y) * 0.5) < 0.05 and reacts >= 15
	ok("home_census", good, {"arch_local": [snappedf(arch_l.x, 0.01), snappedf(arch_l.z, 0.01)], "gap_local": [snappedf(gap_l.x, 0.01), snappedf(gap_l.z, 0.01)],
		"north_blocks": north, "reactions": reacts, "spot_meshes": spots, "tris": h.tris, "build_ms": snappedf(h.build_ms, 0.1), "build_cpu_ms": snappedf(h.build_cpu_ms, 0.1)})

## THE EDGE WALK: every closing line of HOME (the lane's north wall, the churchyard wall, the south
## houses and their walls, the green's south end, the viaduct) stops a ray at the dog's height, at
## the top of her jump and above it, every metre; the only openings are the arch and the gap. And a
## dog sprinting straight at it in twelve places stays inside.
func case_home_edge() -> void:
	var space: PhysicsDirectSpaceState3D = s.get_world_3d().direct_space_state
	var V0 := HomeWorld.V0
	var edges := [
		["north", Vector2(HomeWorld.WEST + 0.5, V0 - 0.5), func(t): return [Vector3(t, 0, -15.2), Vector3(t, 0, -18.2)]],
		["west", Vector2(HomeWorld.LANE.x + 0.5, HomeWorld.BACK_S - 0.5), func(t): return [Vector3(-23.0, 0, t), Vector3(-26.5, 0, t)]],
		["green_south", Vector2(HomeWorld.WEST + 0.5, HomeWorld.STREET_W - 1.0), func(t): return [Vector3(t, 0, 23.0), Vector3(t, 0, 26.0)]],
		["fronts", Vector2(HomeWorld.STREET_W + 0.5, 37.9), func(t): return [Vector3(t, 0, 17.0), Vector3(t, 0, 20.0)]],
		["baker", Vector2(38.2, V0 - 0.3), func(t): return [Vector3(t, 0, 12.8), Vector3(t, 0, 16.0)]],
		["viaduct", Vector2(HomeWorld.LANE.x + 0.3, 13.4), func(t): return [Vector3(V0 - 1.0, 0, t), Vector3(V0 + 2.5, 0, t)]],
	]
	var open := []
	var n := 0
	for e in edges:
		var r: Vector2 = e[1]
		var t := r.x
		while t <= r.y:
			var ab: Array = (e[2] as Callable).call(t)
			for y in [0.3, 0.9, 1.6]:
				var q := PhysicsRayQueryParameters3D.create(xf() * (ab[0] + Vector3(0, y, 0)), xf() * (ab[1] + Vector3(0, y, 0)), Mk.L_WORLD)
				n += 1
				if space.intersect_ray(q).is_empty():
					open.append([e[0], snappedf(t, 0.1), y])
			t += 1.0
	# the openings found must be the arch (street, z 6.2..9.2) and the gap (lane), nothing else
	var ways := {}
	var bad := []
	for o in open:
		if o[0] == "viaduct" and o[1] >= 6.0 and o[1] <= 9.4:
			ways["arch"] = true
		elif o[0] == "viaduct" and o[1] >= -15.3 and o[1] <= -12.9 and o[2] <= 0.9:
			ways["gap"] = true
		else:
			bad.append(o)
	# sprinting at the edge
	var tries := []
	var out := 0
	for st in [[-20.0, -14.0, 0, -1], [10.0, -14.0, 0, -1], [40.0, -14.0, 0, -1], [-22.0, 0.0, -1, 0], [-22.0, 20.0, -1, 0], [-20.0, 22.0, 0, 1],
			[-10.0, 16.0, 0, 1], [12.0, 16.0, 0, 1], [30.0, 16.0, 0, 1], [45.0, 12.0, 0, 1], [50.0, 0.0, 1, 0], [50.0, 11.5, 1, 0]]:
		var dl := Vector3(st[2], 0, st[3])
		await put(W(st[0], st[1]), xf().basis * dl)
		await hold(xf().basis * dl, 100, true)
		var lp: Vector3 = s.home.to_local(s.dog.global_position)
		var inside := lp.x > HomeWorld.WEST and lp.x < V0 and lp.z > HomeWorld.LANE.x - 0.4 and lp.z < HomeWorld.BACK_S
		tries.append([st[0], st[1], snappedf(lp.x, 0.1), snappedf(lp.z, 0.1)])
		if not inside:
			out += 1
	ok("home_edge", bad.is_empty() and ways.has("arch") and ways.has("gap") and out == 0,
		{"rays": n, "ways": ways.keys(), "open_elsewhere": bad.slice(0, 12), "sprints": tries, "got_out": out})

## THE JOIN: the dog trots from the old lady's front gate along the street, through the arch into the
## town, along its pavement, back through the gap and up the lane, through the lock-up yard and
## along the street to her gate, without leaving the ground (no fall, nothing climbed) or touching an
## unbuilt place (home, a funnel, or a WHOLE block of the town under her every frame).
func case_home_join() -> void:
	var d: TownData = s.data
	var fa: PackedVector3Array = d.funnels[0].pts
	var fg: PackedVector3Array = d.funnels[1].pts
	var z := d.line_z()
	var hw := TownData.LINE_HALF
	var V0 := HomeWorld.V0
	var lane := (HomeWorld.LANE.x + HomeWorld.LANE.y) * 0.5
	# out of the arch's south mouth, down the town's street, round the market's corner cafe, across the
	# square's north edge to the gap's south mouth
	var pts := PackedVector3Array([W(-1.15, 3.9), W(-1.15, 7.0), W(V0 - 3.0, 7.7), fa[1], fa[2], Vector3(fa[3].x, 0, z + hw + 2.0),
		Vector3(fa[3].x, 0, z + hw + 11.0), Vector3(fg[3].x, 0, z + hw + 11.0), Vector3(fg[3].x, 0, z + hw + 2.0)])
	var inner := TownLine.gap_inner(fg[0].x, fg[3].x, z)
	inner.reverse()
	pts.append_array(inner)
	pts.append_array([Vector3(fg[0].x, 0, z - hw - 2.0), W(50.5, lane), W(50.5, -6.0), W(42.0, -1.0), W(42.0, 4.0), W(-1.15, 4.0), W(-1.15, 3.6)])
	var tc := TownCross.new()
	tc.host = s
	tc.data = d
	tc.stream = s.stream
	tc._set_path(pts)
	var L: float = tc.path_s[tc.path_s.size() - 1]
	await put(pts[0], (pts[1] - pts[0]).normalized())
	s.stream.budget_us = 3000
	var air := 0
	var air_max := 0
	var y_max := 0.0
	var unbuilt := []
	var stuck_at := []
	var best := 0.0
	var best_f := 0
	var frames := 0
	var reached := 0.0
	for i in 7000:
		var p: Vector3 = s.dog.global_position
		var sp := tc._s_of(p)
		if sp > best + 0.3:
			best = sp
			best_f = i
		elif i - best_f > 240:
			stuck_at = [snappedf(p.x, 0.1), snappedf(p.z, 0.1), snappedf(best, 0.1)]
			break
		var aim := tc._at(sp + 2.2)
		var dv := aim - Vector3(p.x, 0, p.z)
		s.drive = dv.normalized() * 0.9
		s.drive_run = false
		await get_tree().physics_frame
		frames += 1
		var dog: Dog = s.dog
		if dog.is_on_floor():
			air = 0
		else:
			air += 1
			air_max = maxi(air_max, air)
		y_max = maxf(y_max, dog.global_position.y)
		var q: Vector3 = dog.global_position
		var where := ""
		if int(d.funnel_at(q)[0]) >= 0:
			where = "funnel"
		elif d.section_at(q) == 0:
			var lq: Vector3 = s.home.to_local(q)
			where = "home" if lq.x > HomeWorld.WEST and lq.x < V0 and lq.z > HomeWorld.LANE.x - 0.4 and lq.z < HomeWorld.BACK_S else ""
		else:
			var bi := d.block_at(q)
			for b in s.stream.blocks:
				if b.i == bi.x and b.j == bi.y and b.whole_ok:
					where = "town"
			if absf(q.z - z - hw) < 6.0 and where == "":
				# the pavement at the viaduct's foot: between two blocks' plates; whole if the blocks either side are
				for b in s.stream.blocks:
					if b.whole_ok and absf(b.at.x - q.x) < 30.0 and b.sec == 1 and b.j == d.cut:
						where = "town"
		if where == "" and unbuilt.size() < 6:
			unbuilt.append([frames, snappedf(q.x, 0.1), snappedf(q.z, 0.1)])
		reached = sp
		if sp >= L - 0.6:
			break
	s.drive = Vector3.ZERO
	tc.free()
	ok("home_join", stuck_at.is_empty() and unbuilt.is_empty() and air_max < 30 and y_max < 0.75 and reached >= L - 0.8,
		{"length_m": snappedf(L, 0.1), "reached_m": snappedf(reached, 0.1), "frames": frames, "stuck": stuck_at, "unbuilt": unbuilt, "air_frames_max": air_max, "y_max": snappedf(y_max, 0.01)})

## Every spot of the book that is built has at least three things that answer the dog (the kit's
## reactions, placed where the book puts them).
func case_home_spots() -> void:
	var per := {}
	for k in s.reactors:
		var r: StreetReactor = s.reactors[k]
		if r.has_meta("spot"):
			var sp: String = r.get_meta("spot")
			per[sp] = int(per.get(sp, 0)) + 1
	var short := []
	for sp in ["street", "child", "green", "postman", "lane", "gardener", "lockup", "baker", "small"]:
		if int(per.get(sp, 0)) < 3:
			short.append(sp)
	ok("home_spots", short.is_empty(), {"per_spot": per, "short": short})

func R(id: String) -> StreetReactor:
	return s.reactors.get("home_" + id)

## HOME's own new answers, done as a dog would: she walks through the chalk (prints follow her), barks
## under the big tree (conkers fall, one off her head), shoves the swing (it swings), jumps at the
## baker's bell pull (it rings).
func case_home_answers() -> void:
	var out := {}
	# chalk: from the west end of the drawing, trot east along it
	var ch := R("chalk")
	await put(W(8.0, 11.3), xf().basis * Vector3(1, 0, 0))
	await hold(xf().basis * Vector3(1, 0, 0), 150)
	out["chalk"] = ch.snapshot()
	# conkers: under the tree, bark
	var co := R("conkers")
	await put(W(-18.6, -8.0), xf().basis * Vector3(-1, 0, 0))
	s.dog.bark_cd = 0.0
	s.dog.bark()
	await wait(30)
	out["conkers"] = co.snapshot()
	# the swing: stand behind the seat and shove it
	var sw := R("swing")
	await put(W(6.35, 13.4), xf().basis * Vector3(0, 0, 1))
	var most := 0.0
	for i in 80:
		s.drive = xf().basis * Vector3(0, 0, 1)
		await get_tree().physics_frame
		most = maxf(most, absf(sw.swing_a))
	s.drive = Vector3.ZERO
	out["swing"] = sw.snapshot()
	out["swing"]["most"] = snappedf(most, 0.01)
	# the bell: under the pull, jump
	var be := R("bell")
	var pull := be.wp(Vector3(0.75, 0, 0))
	await put(Vector3(pull.x, 0, pull.z) + (xf().basis * Vector3(0, 0, -0.3)), xf().basis * Vector3(0, 0, 1))
	s.dog.jump()
	await wait(40)
	out["bell"] = be.snapshot()
	# the leaf heap (5 Dec): trot west into it from the gravel path; it bursts, leaves fly and land off the heap
	var lv := R("leaves")
	await put(W(-18.4, -6.8), xf().basis * Vector3(-1, 0, 0))
	await hold(xf().basis * Vector3(-1, 0, 0), 70)
	await wait(300)
	out["leaves"] = lv.snapshot()
	# the long grass (5 Dec): walk west into it toward the churchyard wall; the tufts round her lean away
	var gs := R("grass")
	await put(W(-20.6, -1.0), xf().basis * Vector3(-1, 0, 0))
	await hold(xf().basis * Vector3(-1, 0, 0), 55)
	out["grass"] = gs.snapshot()
	out["grass"]["hidden"] = s.home.hidden_local(s.home.to_local(s.dog.global_position))
	var good: bool = int(out.chalk.chalk_prints) >= 4 and int(out.chalk.visits) >= 1 and int(out.conkers.visits) >= 1 \
		and int(out.swing.pushes) >= 1 and float(out.swing.most) > 0.1 and int(out.bell.rung) >= 1 \
		and int(out.leaves.bursts) >= 1 and int(out.leaves.off_heap) >= 20 and int(out.leaves.flying) == 0 \
		and int(out.grass.entered) >= 1 and int(out.grass.most_bent) >= 3 and bool(out.grass.hidden)
	ok("home_answers", good, out)
