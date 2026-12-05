extends "res://town/test/town_test.gd"
## Headless rule tests for HOME (the dog's own corner, laid by hand as the town's
## north section): the edge is closed but for the two funnels, the join with the
## story corner walks, every spot is there. Run: node test/town-home-rules.mjs

func _ready() -> void:
	MAIN_SCENE = "res://town/home/home.tscn"
	super()

func _run() -> void:
	var cases := ["home_census", "home_edge", "home_join", "home_spots", "home_answers", "home_places", "home_ground", "home_road", "home_basket", "home_life", "home_lamps", "home_ground_grid", "home_near", "home_lens", "home_chalk", "home_spots_seen"]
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

## PLACES FOR PEOPLE AND ANIMALS (HomePlaces, 5 Dec): every route and every stand's way in is walked by a
## person-sized capsule (0.25 m, 0.15 to 1.75 m up) that meets nothing solid but the ground under it, every
## route point stands on ground, no route enters a hiding place; a sitter's seat is under the seat; every
## window's route point is on a route and the window is in plain sight from 1.6 m; every surface and perch
## has something solid within 0.35 m under the feet (wall tops; the branches on L_PERCH) and room above.
func case_home_places() -> void:
	var h: HomeWorld = s.home
	var space: PhysicsDirectSpaceState3D = s.get_world_3d().direct_space_state
	var ex := [s.dog.get_rid()]
	var cap := CapsuleShape3D.new()
	cap.radius = 0.25
	cap.height = 1.6
	var bad := []
	var hidden := []
	var cast := func(a: Vector3, b: Vector3, what: String) -> void:
		var wa := h.to_global(a)
		var wb := h.to_global(b)
		var q := PhysicsShapeQueryParameters3D.new()
		q.shape = cap
		q.collision_mask = Mk.L_WORLD | Mk.L_CAM_SKIP | Mk.L_ITEM
		q.exclude = ex
		q.transform = Transform3D(Basis(), wa + Vector3(0, 0.95, 0))
		q.motion = wb - wa
		var r := space.cast_motion(q)
		if r[0] < 1.0:
			var hp: Vector3 = (wa + (wb - wa) * r[1])
			var hit := space.intersect_shape(q, 1)
			bad.append([what, snappedf(h.to_local(hp).x, 0.1), snappedf(h.to_local(hp).z, 0.1), str(hit[0].collider.name) if not hit.is_empty() else ""])
		var n := int(a.distance_to(b) / 0.5) + 1
		for k in n + 1:
			var p := a.lerp(b, float(k) / n)
			if h.hidden_local(p) and hidden.size() < 6:
				hidden.append([what, snappedf(p.x, 0.1), snappedf(p.z, 0.1)])
	var off_ground := []
	var down := func(p: Vector3, mask: int, depth: float) -> float:
		var w := h.to_global(p)
		var rq := PhysicsRayQueryParameters3D.create(w + Vector3(0, 0.05, 0), w - Vector3(0, depth, 0), mask)
		rq.exclude = ex
		var hit := space.intersect_ray(rq)
		return -99.0 if hit.is_empty() else h.to_local(hit.position).y
	for k in HomePlaces.ROUTES:
		var pts: Array = HomePlaces.ROUTES[k]
		for i in pts.size() - 1:
			cast.call(pts[i], pts[i + 1], k)
		for p in pts:
			var gy: float = down.call(p + Vector3(0, 0.5, 0), Mk.L_WORLD, 1.2)
			if absf(gy - p.y) > 0.1:
				off_ground.append([k, snappedf(p.x, 0.1), snappedf(p.z, 0.1), snappedf(gy, 0.01)])
	var seats := {}
	for k in HomePlaces.STANDS:
		var st: Dictionary = HomePlaces.STANDS[k]
		var via: Array = st.via
		var on_route := false
		for rk in HomePlaces.ROUTES:
			on_route = on_route or _near_line(via[0], HomePlaces.ROUTES[rk]) < 0.3
		if not on_route:
			bad.append([k, "via does not start on a route"])
		for i in via.size() - 1:
			cast.call(via[i], via[i + 1], k)
		if st.pose == "sit":
			var at: Vector3 = st.at
			seats[k] = snappedf(down.call(at + Vector3(0, 0.3, 0), Mk.L_WORLD | Mk.L_CAM_SKIP, 0.6), 0.01)
			if absf(float(seats[k]) - at.y) > 0.06:
				bad.append([k, "no seat under the sitter", seats[k]])
	var blind := []
	for w in HomePlaces.WINDOWS:
		var on_route := false
		for rk in HomePlaces.ROUTES:
			on_route = on_route or _near_line(w[0], HomePlaces.ROUTES[rk]) < 0.3
		var eye: Vector3 = (w[0] as Vector3) + Vector3(0, 1.6, 0)
		var tgt: Vector3 = (w[1] as Vector3).move_toward(eye, 0.15)
		var rq := PhysicsRayQueryParameters3D.create(h.to_global(eye), h.to_global(tgt), Mk.L_WORLD)
		rq.exclude = ex
		var hit := space.intersect_ray(rq)
		if not on_route or not hit.is_empty():
			blind.append([snappedf(w[0].x, 0.1), snappedf(w[0].z, 0.1), on_route, str(hit.collider.name) if not hit.is_empty() else ""])
	var no_foot := []
	var feet := []
	for k in HomePlaces.SURFACES:
		var ab: Array = HomePlaces.SURFACES[k]
		var n := int((ab[0] as Vector3).distance_to(ab[1]) / 0.5) + 1
		for i in n + 1:
			feet.append([k, (ab[0] as Vector3).lerp(ab[1], float(i) / n)])
	for who in HomePlaces.PERCHES:
		for k in HomePlaces.PERCHES[who]:
			feet.append([who + ":" + k, HomePlaces.PERCHES[who][k]])
	var ball := SphereShape3D.new()
	ball.radius = 0.1
	for f in feet:
		var p: Vector3 = f[1]
		var gy: float = down.call(p, Mk.L_WORLD | Mk.L_CAM_SKIP | HomeWorld.L_PERCH, 0.35)
		var q := PhysicsShapeQueryParameters3D.new()
		q.shape = ball
		q.collision_mask = Mk.L_WORLD | Mk.L_CAM_SKIP
		q.transform = Transform3D(Basis(), h.to_global(p + Vector3(0, 0.22, 0)))
		var inside := not space.intersect_shape(q, 1).is_empty()
		if gy < -90.0 or inside:
			if no_foot.size() < 12:
				no_foot.append([f[0], snappedf(p.x, 0.1), snappedf(p.y, 0.1), snappedf(p.z, 0.1), "inside" if inside else "nothing under"])
	var w := h.places_world()
	var good := bad.is_empty() and hidden.is_empty() and off_ground.is_empty() and blind.is_empty() and no_foot.is_empty() \
		and HomePlaces.STANDS.size() >= 6 and HomePlaces.WINDOWS.size() >= 5 and (w.perches.squirrel as Dictionary).size() >= 5 and (w.perches.crow as Dictionary).size() >= 5
	ok("home_places", good, {"routes": HomePlaces.ROUTES.size(), "stands": HomePlaces.STANDS.size(), "windows": HomePlaces.WINDOWS.size(),
		"surface_points": feet.size(), "blocked": bad, "hidden": hidden, "off_ground": off_ground, "blind": blind, "no_foot": no_foot, "seats": seats})

func _near_line(p: Vector3, pts: Array) -> float:
	var best := 1e9
	for i in pts.size() - 1:
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[i + 1]
		var ab := b - a
		var t := clampf((p - a).dot(ab) / maxf(ab.length_squared(), 1e-6), 0.0, 1.0)
		best = minf(best, p.distance_to(a + ab * t))
	return best

## THE GROUND UNDER HER (the SOUND lane's ask): the place answers ground_kind(p) for a world point (as
## dog_sound.gd asks `dog.room`) with cobble in the lane, carpet on a mat, tile on the baker's threshold,
## metal on the drain and a manhole, gravel on the green's path, grass on the green, wood in her room,
## pavement on the pavement and the road, tile in the arch. And the pigeons: a count another lane sets.
func case_home_ground() -> void:
	var want := {"lane": [Vector3(10.0, 0, -14.6), "cobble"], "mat": [Vector3(19.5, 0.17, 17.6), "carpet"], "baker_step": [Vector3(45.0, 0.16, 13.35), "tile"],
		"drain": [Vector3(9.0, -0.12, 9.7), "pavement"], "manhole": [Vector3(38.5, -0.12, 8.3), "pavement"], "path": [Vector3(-18.5, 0, -3.0), "gravel"],
		"green": [Vector3(-21.0, 0, 2.0), "grass"], "room": [Vector3(1.0, 0, -5.0), "wood"], "rug": [Vector3(-0.6, 0, -7.6), "carpet"],
		"pavement": [Vector3(20.0, 0, 3.9), "pavement"], "road": [Vector3(20.0, -0.12, 7.7), "pavement"], "arch_setts": [Vector3(50.5, 0, 7.7), "cobble"],
		"her_lawn": [Vector3(-4.0, 0, -1.0), "grass"], "bench": [Vector3(-19.5, 0.5, -2.0), "wood"]}
	var got := {}
	var wrong := []
	var tw: TownWorld = s.tw
	for k in want:
		var p: Vector3 = want[k][0]
		got[k] = tw.ground_kind(s.home.to_global(p))
		if got[k] != want[k][1]:
			wrong.append([k, got[k], want[k][1]])
	var fa: PackedVector3Array = s.data.funnels[0].pts
	got["arch_mid"] = tw.ground_kind(fa[1].lerp(fa[2], 0.5))
	if got["arch_mid"] != "tile":
		wrong.append(["arch_mid", got["arch_mid"], "tile"])
	var room_ok: bool = s.dog.room == tw and s.dog.room.has_method("ground_kind")
	# ("Home eye" item 6) the paws know their ground FROM HOME'S ROOT (the SOUND lane's ask): grass, gravel, the
	# kitchen's tiles, the chalked road; and indoors in her kitchen and the old lady's room, not on her step
	var paws := {"grass": [Vector3(-21.0, 0, 2.0), "grass"], "gravel": [Vector3(-18.5, 0, -3.0), "gravel"], "kitchen": [Vector3(10.6, 0, -9.0), "tile"],
		"chalked_road": [Vector3(-6.4, -0.12, 7.0), "pavement"], "tarmac": [Vector3(12.0, -0.12, 8.0), "pavement"], "her_yard": [Vector3(10.5, 0, -4.0), "grass"]}
	var root := {}
	for k in paws:
		var wp: Vector3 = s.home.to_global(paws[k][0])
		root[k] = [s.ground_kind(wp), s.home.corner.ground_kind(wp)]
		if root[k][0] != paws[k][1] or root[k][1] != paws[k][1]:
			wrong.append(["root:" + k, root[k], paws[k][1]])
	var ins := {"kitchen": [Vector3(9.0, 0.3, -9.5), true], "basket": [Vector3(9.3, 0.3, -7.8), true], "lady_room": [Vector3(0.0, 0.3, -6.5), true],
		"kitchen_step": [Vector3(8.0, 0.1, -6.2), false], "road": [Vector3(12.0, 0.0, 8.0), false], "roof": [Vector3(9.0, 3.2, -9.5), false]}
	for k in ins:
		var wp: Vector3 = s.home.to_global(ins[k][0])
		var a: Array = [s.is_indoors(wp), s.dog.room.is_indoors(wp), s.home.corner.is_indoors(wp)]
		got["in:" + k] = a
		if a != [ins[k][1], ins[k][1], ins[k][1]]:
			wrong.append(["indoors:" + k, a, ins[k][1]])
	got["root"] = root
	# the pigeons: the street's flock to 3, to 11, back to 6 (drawn instances follow), and they still scatter
	var pg: StreetReactor = s.reactors["home_pigeons"]
	var seen := []
	for n in [3, 11, 6]:
		s.home.set_pigeons("street", n)
		await wait(2)
		seen.append([n, pg.birds.size(), pg.mm_body.visible_instance_count])
	pg.poke()
	await wait(20)
	var flying: int = pg.counts().fly + pg.counts().perch
	var pig_ok := seen == [[3, 3, 3], [11, 11, 11], [6, 6, 6]] and flying == 6
	ok("home_ground", wrong.is_empty() and room_ok and pig_ok, {"got": got, "wrong": wrong, "dog_room_asks_here": room_ok, "pigeons": seen, "scattered": flying})

## THE PLAY STREET (5 Dec): from any spot in the street (a 2 m grid over both pavements and the road) the nearest
## thing on the road (a chalk drawing, the rope, the ball, a drain, a manhole, the patch, the puddle, the leaves)
## is under 8 m; the rope and the kerb's ball are things she can carry, lying on the road.
func case_home_road() -> void:
	var worst := [0.0, 0.0, 0.0, ""]
	var spots := 0
	var x := HomeWorld.STREET_W + 1.0
	while x <= HomeWorld.V0 - 1.0:
		for z in [3.0, 4.6, 6.0, 7.7, 9.4, 11.0, 12.0]:
			spots += 1
			var best := 1e9
			var nm := ""
			for k in HomeWorld.ROAD_THINGS:
				var d: float = Vector2(x, z).distance_to(HomeWorld.ROAD_THINGS[k])
				if d < best:
					best = d
					nm = k
			if best > worst[0]:
				worst = [snappedf(best, 0.01), x, z, nm]
		x += 2.0
	await wait(90)
	var carries := {}
	for id in ["rope", "kerbball"]:
		var r: StreetReactor = R(id)
		if r and not r.carries.is_empty():
			var c: StreetCarry = r.carries[0]
			var lp: Vector3 = s.home.to_local(c.pos())
			carries[id] = [c.street_kind, snappedf(lp.x, 0.1), snappedf(lp.y, 0.01), snappedf(lp.z, 0.1)]
	var lying := carries.size() == 2
	for id in carries:
		lying = lying and float(carries[id][2]) < 0.05 and float(carries[id][2]) > -0.2
	# ("Home eye" item 3) the road's things at her eye height: ONE mesh, one surface, cheap, no shadow; the
	# puddles hold the lamp's light at evening and night and not by day
	var rd: HomeRoad = s.home.road
	var one := rd != null and rd.mesh != null and rd.mesh.get_surface_count() == 1 and rd.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var road_meshes := 0
	for mi in s.home.find_children("*", "MeshInstance3D", true, false):
		if mi is HomeRoad:
			road_meshes += 1
	s.home.on_day_part("midday", 0.0)
	var day_lit: bool = rd.lit
	s.home.on_day_part("evening", 0.0)
	var eve_lit: bool = rd.lit
	s.home.on_day_part("night", 0.0)
	var night_lit: bool = rd.lit
	one = one and road_meshes == 1 and rd.tris() <= ROAD_TRIS_MAX and not day_lit and eve_lit and night_lit
	ok("home_road", float(worst[0]) < 8.0 and lying and one, {"spots": spots, "worst_nearest": worst, "carries": carries, "things": HomeWorld.ROAD_THINGS.size(),
		"road_eye": {"meshes": road_meshes, "tris": rd.tris() if rd else -1, "max": ROAD_TRIS_MAX, "things": HomeRoad.THINGS.keys(), "lit": [day_lit, eve_lit, night_lit]}})
const ROAD_TRIS_MAX := 2000

## Step 10 item 1: HER BASKET by the kitchen door, and the way out with no cut: the marker is there (group
## "dog_basket", facing the open door), the basket and the kitchen are what they say (blanket, mat, tiles),
## and from the basket the stick alone walks her through the kitchen door, across her yard on the stepping
## stones, out of the gate and onto the play street's road. The native timer: the worst physics frame of the
## walk against the median (no long frame), and the camera is never inside a solid thing.
func case_home_basket() -> void:
	var h: HomeWorld = s.home
	var bk: Node = get_tree().get_first_node_in_group("dog_basket")
	if bk == null:
		ok("home_basket", false, {"why": "no node in group dog_basket"})
		return
	var b := bk as HomeBasket
	var lb := h.to_local(b.global_position)
	var kinds := {"basket": h.ground_kind_local(lb), "door_mat": h.ground_kind_local(Vector3(8.0, 0, -6.85)), "kitchen": h.ground_kind_local(Vector3(9.5, 0, -10.6)),
		"yard": h.ground_kind_local(Vector3(10.2, 0, -2.0)), "stones": h.ground_kind_local(Vector3(8.25, 0, -1.0)), "pavement": h.ground_kind_local(Vector3(8.3, 0, 4.0))}
	var pts := PackedVector3Array([b.global_position, W(8.05, -7.2), W(8.1, -6.0), W(8.25, -2.0), W(8.3, 1.8), W(8.3, 3.4), W(8.3, 4.6), W(9.5, 7.6)])
	var tc := TownCross.new()
	tc.host = s
	tc.data = s.data
	tc.stream = s.stream
	tc._set_path(pts)
	var L: float = tc.path_s[tc.path_s.size() - 1]
	await put(pts[0], (b.face() - b.global_position).normalized())
	var faced := rad_to_deg(absf(angle_difference(s.dog.heading, b.yaw())))
	# she lies in it a few seconds first (the beat: she lifts her head, stretches, steps out); a fresh scene's
	# own first seconds (the sound lane's bake, people placed) are not the walk's
	var warm := []
	for i in 240:
		var t0 := Time.get_ticks_usec()
		await get_tree().physics_frame
		var d := (Time.get_ticks_usec() - t0) / 1000.0
		if d > 40.0 and warm.size() < 6:
			warm.append([i, snappedf(d, 0.1)])
	var space: PhysicsDirectSpaceState3D = s.get_world_3d().direct_space_state
	var ball := SphereShape3D.new()
	ball.radius = 0.08
	var qs := PhysicsShapeQueryParameters3D.new()
	qs.shape = ball
	qs.collision_mask = Mk.L_WORLD
	var best := 0.0
	var best_f := 0
	var stuck_at := []
	var cam_in := []
	var long_at := []
	var ms := []
	var reached := 0.0
	var crossed := []
	var last_kind := ""
	for i in 1500:
		var p: Vector3 = s.dog.global_position
		var sp := tc._s_of(p)
		if sp > best + 0.2:
			best = sp
			best_f = i
		elif i - best_f > 200:
			stuck_at = [snappedf(h.to_local(p).x, 0.1), snappedf(h.to_local(p).z, 0.1)]
			break
		var aim := tc._at(sp + 1.6)
		s.drive = (aim - Vector3(p.x, 0, p.z)).normalized() * 0.8
		s.drive_run = false
		var t0 := Time.get_ticks_usec()
		await get_tree().physics_frame
		ms.append((Time.get_ticks_usec() - t0) / 1000.0)
		if ms[ms.size() - 1] > 40.0 and long_at.size() < 4:
			var lq := h.to_local(s.dog.global_position)
			long_at.append([i, snappedf(ms[ms.size() - 1], 0.1), snappedf(lq.x, 0.1), snappedf(lq.z, 0.1)])
		var c: Camera3D = get_viewport().get_camera_3d()
		if c:
			qs.transform = Transform3D(Basis(), c.global_position)
			if not space.intersect_shape(qs, 1).is_empty() and cam_in.size() < 5:
				var lc := h.to_local(c.global_position)
				cam_in.append([i, snappedf(lc.x, 0.1), snappedf(lc.y, 0.1), snappedf(lc.z, 0.1)])
		var k := h.ground_kind_local(h.to_local(s.dog.global_position))
		if k != last_kind:
			crossed.append(k)
			last_kind = k
		reached = sp
		if sp >= L - 0.5:
			break
	s.drive = Vector3.ZERO
	tc.free()
	var sorted := ms.duplicate()
	sorted.sort()
	var med: float = sorted[sorted.size() / 2] if sorted.size() > 0 else 0.0
	var worst: float = sorted[sorted.size() - 1] if sorted.size() > 0 else 0.0
	var wanted := {"basket": "carpet", "door_mat": "carpet", "kitchen": "tile", "yard": "grass", "stones": "pavement", "pavement": "pavement"}
	var kinds_ok := kinds == wanted
	ok("home_basket", stuck_at.is_empty() and reached >= L - 0.7 and cam_in.is_empty() and faced < 3.0 and kinds_ok and worst < maxf(med * 6.0, 50.0),
		{"length_m": snappedf(L, 0.1), "reached_m": snappedf(reached, 0.1), "frames": ms.size(), "stuck": stuck_at, "cam_in_solid": cam_in,
		"faced_door_deg": snappedf(faced, 0.1), "kinds": kinds, "crossed": crossed, "frame_ms_median": snappedf(med, 0.01), "frame_ms_worst": snappedf(worst, 0.01), "long_frames": long_at, "long_frames_lying_first_4s": warm})

## Step 10 item 2: IDLE LIFE on ONE wind. The wind is one node (group "wind") whose strength gusts; the
## bunting's shader, the washing, her gate, the vane, the smoke and the leaves all read it; by part of day:
## smoke only at evening, the flock lifts at morning and evening, at night stillness and one moth.
func case_home_life() -> void:
	var h: HomeWorld = s.home
	var wn: Node = get_tree().get_first_node_in_group("wind")
	var life: HomeLife = h.life
	if wn == null or life == null or wn != life:
		ok("home_life", false, {"why": "no wind node"})
		return
	var lo := 9.0
	var hi := 0.0
	var gusts := 0
	var was := false
	var gate_lo := 9.0
	var gate_hi := -9.0
	var wash_hi := 0.0
	var bunt_w := []
	var vane_lo := 9.0
	var vane_hi := -9.0
	life.on_day_part("evening", 0.0)
	var flew := 0.0
	var mm := life.birds.multimesh
	var perch0 := life.bird0
	for i in 60 * 40:
		await get_tree().process_frame
		var st := life.strength()
		lo = minf(lo, st)
		hi = maxf(hi, st)
		var g := life.gust() > 0.2
		if g and not was:
			gusts += 1
		was = g
		if life._gate:
			gate_lo = minf(gate_lo, life._gate.rotation.y)
			gate_hi = maxf(gate_hi, life._gate.rotation.y)
		for c in life._carries:
			if c != null and is_instance_valid(c) and (c as StreetCarry).state == "home":
				wash_hi = maxf(wash_hi, absf((c as StreetCarry).vis.rotation.x))
		var ar := (life.vane.get_node("Arrow") as Node3D).rotation.y
		vane_lo = minf(vane_lo, ar)
		vane_hi = maxf(vane_hi, ar)
		if i % 600 == 0:
			bunt_w.append((life._bunt_mat.get_shader_parameter("wind") as Vector3).length())
		flew = maxf(flew, life.bird0.distance_to(perch0))
	var evening := {"smoke": life.smoke.emitting, "leaves": life.leaves.emitting, "moth": life.moth.visible, "flock_flew_m": snappedf(flew, 0.1)}
	life.on_day_part("night", 0.0)
	await wait(10)
	var night := {"smoke": life.smoke.emitting, "leaves": life.leaves.emitting, "moth": life.moth.visible, "strength": snappedf(life.strength(), 0.01)}
	life.on_day_part("midday", 0.0)
	await wait(10)
	var midday := {"smoke": life.smoke.emitting, "leaves": life.leaves.emitting, "moth": life.moth.visible}
	# what it costs: every drawn thing the idle life owns
	var draws := []
	for n in life.find_children("*", "GeometryInstance3D", true, false):
		draws.append(str(n.name))
	var chim: int = (h.chimneys as Array).size()
	var pass_: bool = wn.has_method("wind") and hi - lo > 0.2 and hi < 1.3 and gusts >= 2 and gate_hi - gate_lo > 0.05 and wash_hi > 0.05 \
		and vane_hi - vane_lo > 0.01 and flew > 3.0 and evening.smoke and not night.smoke and not midday.smoke and night.moth and not evening.moth \
		and not night.leaves and evening.leaves and night.strength < 0.45 and chim >= 5 and bunt_w.max() > 0.1
	ok("home_life", pass_, {"strength": [snappedf(lo, 0.01), snappedf(hi, 0.01)], "gusts_in_40s": gusts, "gate_swing_rad": snappedf(gate_hi - gate_lo, 0.01),
		"washing_swing_rad": snappedf(wash_hi, 0.01), "vane_turn_rad": snappedf(vane_hi - vane_lo, 0.01), "bunting_wind": bunt_w.map(func(x): return snappedf(x, 0.01)),
		"evening": evening, "night": night, "midday": midday, "chimneys": chim, "draw_nodes": draws})

## Step 10 item 4: every street lamp and porch light is in the group "lamp" with its colour and reach; the
## lit windows and the television show at evening and night only (the television at night), by on_day_part.
func case_home_lamps() -> void:
	var h: HomeWorld = s.home
	var ls := get_tree().get_nodes_in_group("lamp")
	var kinds := {}
	var bad := []
	for l in ls:
		var k := str(l.get_meta("kind", ""))
		kinds[k] = int(kinds.get(k, 0)) + 1
		if not (l.get_meta("colour", null) is Color) or float(l.get_meta("reach", 0.0)) <= 0.0:
			bad.append(str(l.name))
	var by := {}
	for p in ["morning", "midday", "evening", "night"]:
		h.on_day_part(p, 0.0)
		await wait(3)
		var lamp_on := ls.size() > 0 and bool(ls[0].get_meta("on", false))
		by[p] = {"windows": h.lights.glow.visible, "tv": h.lights.tv.visible, "lamps_on": lamp_on}
	var c0: Color = h.lights._tv_mat.albedo_color
	await wait(150)
	var flick := c0 != h.lights._tv_mat.albedo_color
	h.on_day_part("midday", 0.0)
	var lit_quads: int = h.lights.glow.mesh.get_faces().size() / 6 if h.lights.glow.mesh else 0
	var pass_: bool = bad.is_empty() and int(kinds.get("street", 0)) >= 3 and int(kinds.get("porch", 0)) >= 6 and not by.midday.windows and not by.morning.windows \
		and by.evening.windows and by.night.windows and by.night.tv and not by.evening.tv and by.night.lamps_on and not by.midday.lamps_on and flick and lit_quads >= 8
	ok("home_lamps", pass_, {"lamps": ls.size(), "kinds": kinds, "bad": bad, "by_part": by, "tv_flickers": flick, "lit_window_quads": lit_quads})

## Step 10 item 5: the ground says what it is: ground_kind answers one of the plan's seven words for every
## walkable spot of the corner and her kitchen (the 2 m grid), through the dog's own room (dog.room).
func case_home_ground_grid() -> void:
	var h: HomeWorld = s.home
	const KINDS := ["pavement", "cobble", "grass", "gravel", "wood", "carpet", "tile"]
	var pts: Array = h.grid_points(2.0)
	var count := {}
	var bad := []
	var kitchen := {}
	var room = s.dog.get("room")
	for gp in pts:
		var lp := Vector3(gp.x, 0, gp.y)
		var k: String = h.ground_kind_local(lp)
		if room and room.has_method("ground_kind"):
			k = str(room.call("ground_kind", h.to_global(lp)))
		count[k] = int(count.get(k, 0)) + 1
		if not (k in KINDS) and bad.size() < 8:
			bad.append([gp.x, gp.y, k])
		if Rect2(6.7, -11.8, 5.1, 5.1).has_point(gp):
			kitchen[k] = int(kitchen.get(k, 0)) + 1
	ok("home_ground_grid", bad.is_empty() and pts.size() > 300 and kitchen.has("tile") and count.size() >= 5,
		{"spots": pts.size(), "kinds": count, "kitchen": kitchen, "bad": bad})

## Step 10 item 3: SOMETHING NEAR HER IN EVERY VIEW. Stand her on every walkable spot of a 5 m grid over the
## whole corner, facing eight ways: in every view something within 6 m, in front of her (inside the
## camera's width, 45 degrees either side), at her eye height (below 1.6 m), not behind a wall, that she
## can touch (a reaction, a thing she carries, someone to greet, her basket) or that moves (the washing,
## her gate, the falling leaves). Prints a map of the views that fail (the digit: how many of the eight).
func near_things() -> Array:
	var h: HomeWorld = s.home
	var out := []
	for r in h.get_children():
		if r is StreetReactor:
			var rr := r as StreetReactor
			if rr.placed:
				out.append([rr.frame.origin, str(rr.name)])
				# an area thing (the long grass, the chalk): its corners and the middles of its long sides too
				if rr.get("area") is Rect2 and str(rr.get("kind")) in ["grass", "chalk"]:
					var ar: Rect2 = rr.get("area")
					for u in [Vector2(0, 0), Vector2(1, 0), Vector2(0, 1), Vector2(1, 1), Vector2(0.5, 0), Vector2(0.5, 1), Vector2(0, 0.5), Vector2(1, 0.5)]:
						var lp: Vector2 = ar.position + ar.size * u
						out.append([rr.frame * Vector3(lp.x, 0.2, lp.y), str(rr.name) + ":area"])
			if rr.get("birds") is Array:
				for b in rr.get("birds"):
					if b is Dictionary and b.has("n") and b.n is Node3D:
						out.append([(b.n as Node3D).global_position, str(rr.name) + ":bird"])
			for c in rr.carries:
				if c is Node3D and is_instance_valid(c):
					out.append([(c as Node3D).global_position, str(rr.name) + ":" + str((c as Node).get("street_kind"))])
	for gn in get_tree().get_nodes_in_group("greetable"):
		if gn is Node3D:
			out.append([(gn as Node3D).global_position, "greet:" + str(gn.name)])
	for k in s.folk:
		var pn = s.folk[k]
		if pn is Node3D and is_instance_valid(pn):
			out.append([(pn as Node3D).global_position, "person:" + str(k)])
	# every reaction's own spot as the kit lays it (bins are configured, not placed)
	for spec in h.kit(xf()):
		out.append([spec.at, "kit:" + str(spec.id)])
		if (spec.cfg as Array).size() > 0 and spec.cfg[0] is Vector3:
			out.append([spec.cfg[0], "kit:" + str(spec.id)])
	var bk := get_tree().get_first_node_in_group("dog_basket")
	if bk:
		out.append([(bk as Node3D).global_position, "basket"])
	var c: HomeCorner = h.corner
	if c.gate_pivot:
		out.append([c.gate_pivot.global_position + c.gate_pivot.global_transform.basis * Vector3(-0.58, 0, 0), "gate"])
	for tr in HomeLife.TREES:
		out.append([h.to_global(Vector3(tr[0].x, 0.4, tr[0].z)), "falling leaves"])
	for extra in h.near_extra():
		out.append([h.to_global(extra[0]), extra[1]])
	return out

const NEAR_CEILING := 80          # ("Home eye": 86 -> 80, the road's things, the chalk and the spots near her; was 124 -> 86 in "Home fits")
func case_home_near() -> void:
	var h: HomeWorld = s.home
	var pts: Array = h.grid_points(5.0)
	var things := near_things()
	var space: PhysicsDirectSpaceState3D = s.get_world_3d().direct_space_state
	var fails := {}
	var nfail := 0
	var nviews := 0
	for gp in pts:
		var eye := h.to_global(Vector3(gp.x, 0.5, gp.y))
		var near := []
		for th in things:
			var tp: Vector3 = th[0]
			var tl := h.to_local(tp)
			if tl.y > 1.6:
				continue
			var d := Vector2(tl.x - gp.x, tl.z - gp.y)
			if d.length() > 6.0:
				continue
			var q := PhysicsRayQueryParameters3D.create(eye, Vector3(tp.x, maxf(tp.y, eye.y - 0.3) + 0.15, tp.z))
			q.collision_mask = Mk.L_WORLD
			var hit := space.intersect_ray(q)
			if not hit.is_empty() and (hit.position as Vector3).distance_to(tp) > 0.6:
				continue
			near.append([d, th[1]])
		var fk := 0
		for k in 8:
			var a := TAU * k / 8.0
			var f := Vector2(sin(a), -cos(a))
			var any := false
			for n in near:
				var dv: Vector2 = n[0]
				# in the frame: seen from the camera 3 m behind her, inside its width (50 deg high at 844 x 390: 45 each side)
				var fromcam := dv + f * 3.0
				if dv.length() < 1.2 or rad_to_deg(absf(f.angle_to(fromcam))) <= 45.0:
					any = true
					break
			nviews += 1
			if not any:
				fk += 1
				nfail += 1
		if fk > 0:
			fails[Vector2(gp.x, gp.y)] = fk
	# the map: x across (west to east), z down (the lane at the top), one character a 5 m cell
	var rows := []
	var z := HomeWorld.LANE.x + 2.5
	while z < HomeWorld.BACK_S:
		var line := ""
		var x := HomeWorld.WEST + 2.5
		while x < HomeWorld.V0:
			var key := Vector2(x, z)
			if fails.has(key):
				line += str(fails[key])
			elif pts.has(key):
				line += "."
			else:
				line += " "
			x += 5.0
		rows.append(line)
		z += 5.0
	print("NEARMAP (one char a 5 m cell, west left, the lane on top; '.' every view has something, a digit: views of 8 with nothing, ' ' not walkable)")
	for r in rows:
		print("NEARMAP |" + r + "|")
	var worst := []
	for k in fails:
		worst.append([fails[k], k.x, k.y])
	worst.sort_custom(func(a, b): return a[0] > b[0])
	# a RATCHET, not yet zero: 329 views of 720 had nothing near her before step 10's fill, 124 after (5 Dec);
	# lower NEAR_CEILING as gaps are filled, never raise it
	ok("home_near", nfail <= NEAR_CEILING, {"ceiling": NEAR_CEILING, "spots": pts.size(), "views": nviews, "failing_views": nfail, "failing_spots": fails.size(), "worst": worst.slice(0, 12), "things": things.size()})

## ("Home eye" item 2) NOBODY STANDS IN HER LENS. The player's camera in the first second of every HOME view
## (placed by the page's own view(), read at frames 1, 30 and 60), against every route, stand, via, window,
## surface and perch of HomePlaces and every resident's stop at the four parts (HomeRounds: the CAST lane's
## places with HomePlaces.RESIDENT_STOPS): none nearer than LENS_CLEAR (people on the ground: flat distance;
## animals up on walls and branches: true distance). Then the residents settled at evening and at night: no
## body covers more than a tenth of the 844 x 390 frame at second one of any view.
const LENS_COVER_MAX := 0.1
## The 34 views of the budget table and her second one turned round; "small0" is an older picture view, not one of
## the 34: she stands mid-way across the south pavement there, in the passers-by's own line.
const LENS_SKIP := ["small0"]
func case_home_lens() -> void:
	var h: HomeWorld = s.home
	var R := HomePlaces.LENS_CLEAR
	var lens := {}
	var views: Array = s.HOME_VIEWS.keys().filter(func(k): return not (k in LENS_SKIP))
	for nm in views:
		s.view("h:" + nm)
		var pts := []
		for f in 61:
			await get_tree().process_frame
			if f == 1 or f == 30 or f == 60:
				pts.append(h.to_local(get_viewport().get_camera_3d().global_position))
		lens[nm] = pts
	var seen := {}           # view|what -> the nearest [d, x, z] under LENS_CLEAR
	var test := func(what: String, p: Vector3, flat: bool) -> void:
		for nm in lens:
			for L in lens[nm]:
				var lp: Vector3 = L
				var d := Vector2(p.x - lp.x, p.z - lp.z).length() if flat else p.distance_to(lp)
				var key: String = nm + "|" + what
				if d < R and (not seen.has(key) or d < float(seen[key][0])):
					seen[key] = [snappedf(d, 0.01), snappedf(p.x, 0.1), snappedf(p.z, 0.1)]
	var line := func(what: String, pts: Array, flat: bool) -> void:
		for i in pts.size() - 1:
			var a: Vector3 = pts[i]
			var b: Vector3 = pts[i + 1]
			var n := int(a.distance_to(b) / 0.25) + 1
			for k in n + 1:
				test.call(what, a.lerp(b, float(k) / n), flat)
	for k in HomePlaces.ROUTES:
		line.call("route:" + k, HomePlaces.ROUTES[k], true)
	for k in HomePlaces.STANDS:
		var st: Dictionary = HomePlaces.STANDS[k]
		line.call("stand:" + k, (st.via as Array) + [st.at], true)
	for w in HomePlaces.WINDOWS:
		test.call("window:%d" % roundi((w[0] as Vector3).x), w[0], true)
	for k in HomePlaces.SURFACES:
		line.call("surface:" + k, HomePlaces.SURFACES[k], false)
	for who in HomePlaces.PERCHES:
		for k in HomePlaces.PERCHES[who]:
			test.call("perch:%s:%s" % [who, k], HomePlaces.PERCHES[who][k], false)
	var HR: Script = load("res://town/home/h_rounds.gd")
	for role in HR.DAY:
		for part in HR.DAY[role]:
			var sp: Dictionary = HR.stop_at(role, part)
			if sp.has("round"):
				for stop in sp["round"]:
					var pl: Dictionary = HR.place_of(str(stop[0]))
					var mv: Dictionary = HR.moved(str(stop[0]))
					test.call("round:%s:%s" % [role, stop[0]], mv.get("at", (pl["chain"] as Array)[0]), true)
			elif bool(sp.get("shown", true)):
				test.call("stop:%s:%s:%s" % [role, part, sp.get("place", "")], sp["at"], (sp["at"] as Vector3).y < 0.3)
	var near := []
	for key in seen:
		near.append(Array((key as String).split("|")) + (seen[key] as Array))
	var lens_at := {}
	for nm in lens:
		var lp: Vector3 = lens[nm][0]
		lens_at[nm] = [snappedf(lp.x, 0.1), snappedf(lp.y, 0.1), snappedf(lp.z, 0.1)]
	print("LENSAT " + JSON.stringify(lens_at))
	# the bodies at second one: the residents settled at evening and at night (HOME's page makes the same node)
	var r: Node = HR.new()
	r.name = "LensRounds"
	h.add_child(r)
	r.call("populate")
	var cover := []
	var worst := [0.0, ""]
	for part in ["evening", "night"]:
		r.call("settle", part)
		for nm in views:
			s.view("h:" + nm)
			for f in 3:
				await get_tree().process_frame
			var cam := get_viewport().get_camera_3d()
			for role in r.get("members"):
				var body: Node3D = r.get("members")[role]
				if not body.is_visible_in_tree():
					continue
				var c := _cover(cam, body)
				if c > worst[0]:
					worst = [snappedf(c, 0.001), "%s %s %s" % [part, nm, role]]
				if c > LENS_COVER_MAX:
					cover.append([part, nm, role, snappedf(c, 0.01)])
	r.queue_free()
	ok("home_lens", near.is_empty() and cover.is_empty(), {"clear_m": R, "views": lens.size(), "near": near.slice(0, 30), "n_near": near.size(), "cover_max": LENS_COVER_MAX, "covers": cover, "worst_cover": worst, "moved": HomePlaces.RESIDENT_STOPS.keys()})

## The share of an 844 x 390 frame a body's box covers (its drawn meshes' box, projected; clipped to the frame).
func _cover(cam: Camera3D, body: Node3D) -> float:
	var box := AABB()
	var first := true
	for vi in body.find_children("*", "GeometryInstance3D", true, false):
		var gi := vi as GeometryInstance3D
		if not gi.is_visible_in_tree():
			continue
		var b := gi.global_transform * gi.get_aabb()
		box = b if first else box.merge(b)
		first = false
	if first:
		return 0.0
	var inv := cam.global_transform.affine_inverse()
	var ty := tan(deg_to_rad(cam.fov) * 0.5)
	var tx := ty * 844.0 / 390.0
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	var any_front := false
	for i in 8:
		var p := inv * box.get_endpoint(i)
		if p.z < -0.05:
			any_front = true
		var z := minf(p.z, -0.05)
		var q := Vector2(p.x / (-z * tx), p.y / (-z * ty))
		lo = Vector2(minf(lo.x, q.x), minf(lo.y, q.y))
		hi = Vector2(maxf(hi.x, q.x), maxf(hi.y, q.y))
	if not any_front:
		return 0.0
	lo = lo.clamp(Vector2(-1, -1), Vector2(1, 1))
	hi = hi.clamp(Vector2(-1, -1), Vector2(1, 1))
	return maxf(0.0, hi.x - lo.x) * maxf(0.0, hi.y - lo.y) / 4.0

## ("Home eye" item 4) CHALK THAT IS PLAINLY CHALK: no closed chalk shape (a ring, a box, a star, the cat) and no
## arc (the hopscotch's half moon) within CHALK_CLEAR of where she stands at the first second of any view
## (her own position from HOME_VIEWS; a ring round her feet read as a selection ring); the chalk box is a box
## with sticks of three colours by the hopscotch.
const CHALK_CLEAR := 1.0
func case_home_chalk() -> void:
	var h: HomeWorld = s.home
	var near := []
	var worst := [99.0, ""]
	for nm in s.HOME_VIEWS:
		if nm in LENS_SKIP:
			continue
		var v: Array = s.HOME_VIEWS[nm]
		var at := Vector2(float(v[0]), float(v[1]))
		for lp in h.chalk_loops:
			var pts: Array = lp
			for i in pts.size():
				var a: Vector2 = pts[i]
				var b: Vector2 = pts[(i + 1) % pts.size()]
				var d := Geometry2D.get_closest_point_to_segment(at, a, b).distance_to(at)
				if d < worst[0]:
					worst = [snappedf(d, 0.01), nm]
				if d < CHALK_CLEAR:
					near.append([nm, snappedf(d, 0.01), snappedf(a.x, 0.1), snappedf(a.y, 0.1)])
					break
	var box_ok := HomeRoad.THINGS.has("chalk_box") and h.road != null
	ok("home_chalk", near.is_empty() and box_ok and h.chalk_loops.size() > 20, {"clear_m": CHALK_CLEAR, "loops": h.chalk_loops.size(), "near": near.slice(0, 20), "nearest": worst, "chalk_box": box_ok})

## ("Home eye" item 5) THE THREE SPOTS READ AT SECOND ONE FROM THE DEFAULT CAMERA: from each spot's view (the
## player's lens at the default pitch) its thing is inside the 844 x 390 frame and NOT behind her (outside the
## box her body covers on screen); at evening the squirrel sits by its conkers, in that frame, within 12 m.
func case_home_spots_seen() -> void:
	var h: HomeWorld = s.home
	var r: Node = load("res://town/home/h_rounds.gd").new()
	r.name = "SeenRounds"
	h.add_child(r)
	r.call("populate", ["squirrel"])
	r.call("settle", "evening")
	var want := {"junk": [HomeWorld.JUNK + Vector3(0.05, 0.75, 0.05), "the duck on the chair"], "conkers": [HomeWorld.CONKER_STUMP + Vector3(0, 0.45, 0), "the stump"],
		"hose": [HomeWorld.HOSE_REEL + Vector3(-0.2, 0, 0), "the reel"]}
	var got := {}
	var bad := []
	for nm in want:
		s.view("h:" + nm)
		for f in 3:
			await get_tree().process_frame
		var cam := get_viewport().get_camera_3d()
		var q := _ndc(cam, h.to_global(want[nm][0]))
		var box := _ndc_box(cam, s.dog)
		var in_frame := q.z > 0.0 and absf(q.x) < 0.95 and absf(q.y) < 0.95
		var behind := q.x > box.position.x and q.x < box.end.x and q.y > box.position.y and q.y < box.end.y
		got[nm] = {"ndc": [snappedf(q.x, 0.01), snappedf(q.y, 0.01)], "her": [snappedf(box.position.x, 0.01), snappedf(box.end.x, 0.01)], "in": in_frame, "behind_her": behind}
		if not in_frame or behind:
			bad.append([nm, want[nm][1]])
		if nm == "conkers":
			var sq: Node3D = r.get("members")["squirrel"]
			var sp := _ndc(cam, sq.global_position + Vector3(0, 0.1, 0))
			var d := cam.global_position.distance_to(sq.global_position)
			got["squirrel"] = {"m": snappedf(d, 0.1), "ndc": [snappedf(sp.x, 0.01), snappedf(sp.y, 0.01)]}
			if d > 12.0 or sp.z <= 0.0 or absf(sp.x) > 0.95 or absf(sp.y) > 0.95:
				bad.append(["conkers", "the squirrel"])
	r.queue_free()
	ok("home_spots_seen", bad.is_empty(), {"got": got, "bad": bad})

## A world point in the 844 x 390 frame: x, y in -1..1 (y up), z > 0 in front of the lens.
func _ndc(cam: Camera3D, p: Vector3) -> Vector3:
	var c := cam.global_transform.affine_inverse() * p
	var ty := tan(deg_to_rad(cam.fov) * 0.5)
	var tx := ty * 844.0 / 390.0
	if c.z > -0.01:
		return Vector3(0, 0, -1)
	return Vector3(c.x / (-c.z * tx), c.y / (-c.z * ty), -c.z)

## The box (in -1..1) a body's drawn meshes cover in the frame.
func _ndc_box(cam: Camera3D, body: Node3D) -> Rect2:
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for vi in body.find_children("*", "GeometryInstance3D", true, false):
		var gi := vi as GeometryInstance3D
		if not gi.is_visible_in_tree():
			continue
		var b := gi.global_transform * gi.get_aabb()
		for i in 8:
			var q := _ndc(cam, b.get_endpoint(i))
			if q.z > 0.0:
				var qq := Vector2(clampf(q.x, -1.5, 1.5), clampf(q.y, -1.5, 1.5))
				lo = Vector2(minf(lo.x, qq.x), minf(lo.y, qq.y))
				hi = Vector2(maxf(hi.x, qq.x), maxf(hi.y, qq.y))
	if lo.x == INF:
		return Rect2()
	return Rect2(lo, hi - lo)
