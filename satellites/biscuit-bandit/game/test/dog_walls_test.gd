extends "res://town/test/town_test.gd"
## The DOG lane's camera wall test in HOME (step 10, brief 114 part 4): the dog is
## driven along and into the walls of the side passage, the back lane, the
## churchyard wall and the viaduct's face, at a trot and at a run, hugging each
## (the stick a little into it), then straight into it and away. On every frame:
## is the lens inside a solid? nearer her middle than LIMIT? inside her body?
## Run: node test/dog-walls.mjs  (TOWN's HOME scene, the dog lane's camera)

const LIMIT := 0.72

func _ready() -> void:
	MAIN_SCENE = "res://town/home/home.tscn"
	super()

func _run() -> void:
	await fresh()
	var only := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
	if only == "" or only.find("home_walls") >= 0:
		await case_home_walls()
	if only == "" or only.find("beat_walls") >= 0:
		await case_beat_walls()
	if only == "" or only.find("gate_through") >= 0:
		await case_gate_through()
	if only == "" or only.find("wall_slide") >= 0:
		await case_wall_slide()
	print("DONE %d" % results.size())
	get_tree().quit()

## Brief 136: THE BEAT LENS at the old lady's cottage: she performs "Tut tut" on her front step and at the
## foot of it, the dog 0.85 m from her at five angles round her (from along her front wall on one side to
## along it on the other); the beat lens is called as the STORY lane calls it (frame_two after perform).
## Every frame of every beat: the lens never inside a solid (the cottage's wall and door, the step, her
## fence, the rose arch, the cat's wall), and how often her head is 45 px tall and both heads are in the
## 844 x 390 frame (walls may force the lens in; the rule is only that it never goes through one).
func case_beat_walls() -> void:
	var probe := SphereShape3D.new()
	probe.radius = 0.08
	var VP := Vector2(844, 390)
	s.cam.beat_vp = VP
	s.cam.place_t = 30.0
	var lady: CastPerson = CastResidents.make("old_lady")
	s.add_child(lady)
	var spots := [["step", Vector2(-1.15, -3.72), 0.13], ["path", Vector2(-1.15, -3.15), 0.0]]
	var tot := {"beats": 0, "taken": 0, "frames": 0, "in_solid": 0, "head45_both": 0}
	var rows := {}
	var worst := []
	for sp in spots:
		for ang in ([0.0, 0.6] if OS.get_environment("BEAT_FEW") != "" else [-1.25, -0.6, 0.0, 0.6, 1.25]):
			var lp := W(sp[1].x, sp[1].y) + Vector3(0, float(sp[2]), 0)
			var out_dir := D(sin(ang), cos(ang))          # out from her door (+z local), swung
			var dp := lp + out_dir * 0.85
			dp.y = W(0, 0).y + 0.02
			await put(dp, -out_dir)
			for i in 20:
				await get_tree().physics_frame
			lady.global_position = lp
			lady.look_at(Vector3(dp.x, lp.y, dp.z), Vector3.UP)    # a cast person faces -Z
			for i in 4:
				await get_tree().physics_frame
			lady.perform("tut_tut", s.dog)
			s.cam.frame_two(lady, s.dog, 4.0)
			var taken: bool = s.cam.beat_on()
			var row := {"taken": taken, "frames": 0, "in_solid": 0, "head45_both": 0, "head_px_min": 999.0}
			for i in 250:
				await get_tree().physics_frame
				if not s.cam.beat_on() and i > 10:
					break
				var r := _check(probe)
				row["frames"] += 1
				if r[0]:
					row["in_solid"] += 1
					if worst.size() < 6:
						worst.append([sp[0], ang, i, _v(s.cam.global_position), _hit_name(probe)])
				if i >= 30:
					var c: Vector3 = lady.global_transform * lady.bone_global("head").origin
					var depth: float = -(s.cam.global_transform.affine_inverse() * c).z
					var hp := 0.0 if depth <= 0.01 else 2.0 * lady.hr * VP.y / (2.0 * depth * tan(deg_to_rad(float(s.cam.fov)) * 0.5))
					row["head_px_min"] = minf(row["head_px_min"], snappedf(hp, 0.1))
					var top: Vector3 = lady.frame_points()[0]
					var dh: Vector3 = s.dog.body.head.global_position
					var rr := Rect2(Vector2.ZERO, VP)
					var top_in: bool = not s.cam.is_position_behind(top) and rr.has_point(Dog.project(s.cam, VP, top))
					var dog_in: bool = not s.cam.is_position_behind(dh) and rr.has_point(Dog.project(s.cam, VP, dh))
					if hp >= 45.0 and top_in and dog_in:
						row["head45_both"] += 1
					if not top_in:
						row["top_out"] = int(row.get("top_out", 0)) + 1
						if not row.has("top_out_at"):
							row["top_out_at"] = [i, Dog.project(s.cam, VP, top).round(), s.cam.beat_lens.get("dist_m"), s.cam.beat_lens.get("free_m")]
					if not dog_in:
						row["dog_out"] = int(row.get("dog_out", 0)) + 1
						if not row.has("dog_out_at"):
							row["dog_out_at"] = [i, Dog.project(s.cam, VP, dh).round(), s.cam.beat_lens.get("dist_m"), s.cam.beat_lens.get("free_m")]
			row["ended_by"] = str(s.cam.beat_lens.get("ended_by", ""))
			rows["%s_%.2f" % [sp[0], ang]] = row
			tot["beats"] += 1
			tot["taken"] += 1 if taken else 0
			for k in ["frames", "in_solid", "head45_both"]:
				tot[k] += row[k]
			s.cam.end_two()
			for i in 30:
				await get_tree().physics_frame
	lady.queue_free()
	s.cam.beat_vp = Vector2.ZERO
	var good: bool = tot["in_solid"] == 0 and tot["taken"] == tot["beats"] and tot["frames"] > (300 if OS.get_environment("BEAT_FEW") != "" else 1500)
	ok("beat_walls", good, {"total": tot, "rows": rows, "in_solid_at": worst})

func xf() -> Transform3D:
	return s.data.home_xf()

func W(x: float, z: float) -> Vector3:
	return xf() * Vector3(x, 0, z)

func D(x: float, z: float) -> Vector3:
	return (xf().basis * Vector3(x, 0, z)).normalized()

func case_home_walls() -> void:
	var V0 := HomeWorld.V0
	var LN: Vector2 = HomeWorld.LANE
	# [name, start (local x, z), along (local), into the wall (local), frames, run]
	var legs := [
		["passage_in", Vector2(3.25, -4.6), Vector2(0, -1), Vector2(0, 0), 150, false],
		["passage_west", Vector2(2.45, -8.6), Vector2(0, 1), Vector2(-1, 0), 150, false],
		["passage_east", Vector2(4.05, -4.8), Vector2(0, -1), Vector2(1, 0), 150, false],
		["passage_run", Vector2(3.25, -4.4), Vector2(0, -1), Vector2(0, 0), 90, true],
		["lane_north", Vector2(0.0, LN.x + 0.6), Vector2(1, 0), Vector2(0, -1), 180, false],
		["lane_south", Vector2(20.0, LN.y - 0.6), Vector2(-1, 0), Vector2(0, 1), 180, false],
		["lane_run", Vector2(-10.0, (LN.x + LN.y) * 0.5), Vector2(1, 0), Vector2(0, -0.3), 150, true],
		["viaduct_n", Vector2(V0 - 0.7, -2.0), Vector2(0, -1), Vector2(1, 0), 180, false],
		["viaduct_s", Vector2(V0 - 0.7, 0.0), Vector2(0, 1), Vector2(1, 0), 180, false],
		["viaduct_run", Vector2(V0 - 6.0, 2.0), Vector2(1, 0), Vector2(0, 0), 90, true],
		["churchyard", Vector2(HomeWorld.WEST + 0.6, -6.0), Vector2(0, 1), Vector2(-1, 0), 180, false],
	]
	var probe := SphereShape3D.new()
	probe.radius = 0.08
	var per := {}
	var tot := {"frames": 0, "in_solid": 0, "near": 0, "inside_her": 0}
	var worst := []
	var nearest := 99.0
	for lg in legs:
		var a: Vector2 = lg[2]
		var b: Vector2 = lg[3]
		await put(W(lg[1].x, lg[1].y), D(a.x, a.y))
		var row := {"frames": 0, "in_solid": 0, "near": 0, "inside_her": 0, "nearest": 99.0}
		for phase in 2:
			var n: int = lg[4] if phase == 0 else 50
			var dir := D(a.x + b.x * 0.35, a.y + b.y * 0.35) if phase == 0 else (D(b.x, b.y) if b.length() > 0.01 else D(a.x, a.y))
			for i in n:
				s.drive = dir
				s.drive_run = lg[5]
				await get_tree().physics_frame
				var r := _check(probe)
				row["frames"] += 1
				if r[0]:
					row["in_solid"] += 1
					if worst.size() < 8:
						var hit: Array = _hit_name(probe)
						worst.append([lg[0], i, _v(s.dog.global_position), _v(s.cam.global_position), s.cam.snapshot(), hit])
				if float(r[1]) < LIMIT:
					row["near"] += 1
				if float(r[2]) < 0.22:
					row["inside_her"] += 1
				row["nearest"] = minf(row["nearest"], snappedf(float(r[1]), 0.01))
		s.drive = Vector3.ZERO
		s.drive_run = false
		per[lg[0]] = row
		for k in ["frames", "in_solid", "near", "inside_her"]:
			tot[k] += row[k]
		nearest = minf(nearest, float(row["nearest"]))
	var good: bool = tot["in_solid"] == 0 and tot["near"] == 0 and tot["inside_her"] == 0 and tot["frames"] > 1000
	ok("home_walls", good, {"total": tot, "nearest_m": snappedf(nearest, 0.01), "legs": per, "in_solid_at": worst})

func _check(probe: SphereShape3D) -> Array:
	var cp: Vector3 = s.cam.global_position
	var ss: PhysicsDirectSpaceState3D = s.get_world_3d().direct_space_state
	var qp := PhysicsShapeQueryParameters3D.new()
	qp.shape = probe
	qp.transform = Transform3D(Basis(), cp)
	qp.collision_mask = Mk.L_WORLD
	var inside: bool = not ss.intersect_shape(qp, 1).is_empty()
	var dog: Dog = s.dog
	var mid: Vector3 = dog.global_position + Vector3(0, 0.35, 0)
	var f: Vector3 = dog.forward()
	var seg := Geometry3D.get_closest_point_to_segment(cp, mid - f * 0.4, mid + f * 0.45)
	return [inside, cp.distance_to(mid), cp.distance_to(seg)]

func _hit_name(probe: SphereShape3D) -> Array:
	var ss: PhysicsDirectSpaceState3D = s.get_world_3d().direct_space_state
	var qp := PhysicsShapeQueryParameters3D.new()
	qp.shape = probe
	qp.transform = Transform3D(Basis(), s.cam.global_position)
	qp.collision_mask = Mk.L_WORLD
	var out := []
	for h in ss.intersect_shape(qp, 3):
		var c = h.get("collider")
		out.append(str(c.name) + "<" + str(c.get_parent().name if c and c.get_parent() else "") + ">" if c else "?")
	return out

func _v(p: Vector3) -> Array:
	return [snappedf(p.x, 0.01), snappedf(p.y, 0.01), snappedf(p.z, 0.01)]


## Brief 140 NO STICK AT GATES (1): from twelve start points and angles along HOME's pavement (west and east
## of her gate, by the wall and out by the kerb, facing along the pavement either way or at the wall), the
## stick held full toward her door, re-aimed every frame as a child aims at what she wants: her middle is
## through her gate (0.3 m inside the wall's line, between the posts) inside four seconds, every time.
func case_gate_through() -> void:
	var door := Vector2(-1.15, -3.4)
	var starts := [
		[-6.0, 3.2, 1, 0], [-5.0, 4.6, 1, 0], [-4.0, 3.1, 0, -1], [-3.2, 3.9, 1, -1], [-2.6, 3.05, 1, 0], [-1.15, 4.8, 0, -1],
		[0.2, 3.05, -1, 0], [0.9, 3.9, -1, -1], [1.6, 3.1, 0, -1], [2.5, 4.5, -1, 0], [3.3, 3.2, -1, 0], [4.0, 4.2, 1, 0]]
	var rows := []
	var good := 0
	var worst := 0.0
	for st in starts:
		await put(W(st[0], st[1]), D(st[2], st[3]))
		var dog: Dog = s.dog
		var f0: int = dog.slide_frames
		var g0: int = dog.funnel_frames
		var t := -1.0
		var x_at := 0.0
		for i in 300:
			var p := dog.global_position
			var tgt := W(door.x, door.y)
			s.drive = Vector3(tgt.x - p.x, 0, tgt.z - p.z).normalized()
			await get_tree().physics_frame
			var lp := xf().affine_inverse() * dog.global_position
			if OS.get_environment("GATE_DBG") != "" and i % 10 == 0:
				var cols := []
				for ci in dog.get_slide_collision_count():
					var cc := dog.get_slide_collision(ci)
					cols.append([str(cc.get_collider().get_parent().name if cc.get_collider() else ""), str(cc.get_collider().name if cc.get_collider() else ""), cc.get_normal().snapped(Vector3.ONE * 0.01), (xf().affine_inverse() * cc.get_position()).snapped(Vector3.ONE * 0.01)])
				print("GDBG ", i, " ", lp.snapped(Vector3.ONE * 0.01), " h=", snappedf(dog.heading, 0.01), " won=", dog.wall_on, " wn=", dog.wall_n.snapped(Vector3.ONE * 0.01), " sl=", dog.wall_slide.snapped(Vector3.ONE * 0.01), " fun=", snappedf(dog.funnel_deg, 0.1), " fpt=", dog._fun_pt, " peels=", dog.peels, " cols=", cols)
			if lp.z < CornerWorld.FRONT_WALL_Z - 0.3:
				t = (i + 1) / 60.0
				x_at = lp.x
				break
		s.drive = Vector3.ZERO
		var lp2 := xf().affine_inverse() * dog.global_position
		var ok_one := t > 0.0 and t <= 4.0 and x_at > CornerWorld.GATE_X.x - 0.1 and x_at < CornerWorld.GATE_X.y + 0.1
		if ok_one:
			good += 1
		worst = maxf(worst, t if t > 0.0 else 99.0)
		rows.append([st[0], st[1], snappedf(t, 0.01), snappedf(x_at, 0.01), dog.slide_frames - f0, dog.funnel_frames - g0,
			[snappedf(lp2.x, 0.01), snappedf(lp2.z, 0.01)]])
		await wait(10)
	ok("gate_through", good == starts.size(), {"good": good, "of": starts.size(), "worst_s": snappedf(worst, 0.01),
		"rows [x, z, s, x_through, slide_f, funnel_f, end]": rows})

## Brief 140 (1): along the plain low front wall (no opening near): straight on she stops; a push 30 degrees to
## either side frees her within a quarter second; held at 12, 30, 60 and 80 degrees off straight on she slides
## along it at no less than six tenths of her open-ground pace (TROT at a full stick), her body turned the way
## she slides (within 25 degrees of the wall's line after half a second).
func case_wall_slide() -> void:
	var dog: Dog = s.dog
	var rows := []
	var good := true
	var n_in := D(0, -1)                     # into the front wall from the pavement
	for side in [1.0, -1.0]:
		var x0 := -6.4 if side > 0.0 else -3.1
		# straight on: she stops
		await put(W(x0, 3.4), n_in)
		for i in 60:
			s.drive = n_in
			await get_tree().physics_frame
		var p0 := dog.global_position
		for i in 20:
			s.drive = n_in
			await get_tree().physics_frame
		var still := Vector2(dog.global_position.x - p0.x, dog.global_position.z - p0.z).length()
		# a push 30 degrees to the side: free within 15 frames
		var push := n_in.rotated(Vector3.UP, -side * deg_to_rad(30.0))
		var p1 := dog.global_position
		var freed := -1
		for i in 30:
			s.drive = push
			await get_tree().physics_frame
			if freed < 0 and Vector2(dog.global_position.x - p1.x, dog.global_position.z - p1.z).length() > 0.08 and dog.ground_speed > 0.5:
				freed = i + 1
		var row := {"side": side, "still_m": snappedf(still, 0.001), "freed_f": freed}
		good = good and still < 0.02 and freed > 0 and freed <= 15
		for deg in [12.0, 30.0, 60.0, 80.0]:
			await put(W(x0, 3.3), n_in)
			var stick := n_in.rotated(Vector3.UP, -side * deg_to_rad(deg))
			for i in 18:
				s.drive = stick
				await get_tree().physics_frame
			var q0 := dog.global_position
			for i in 24:
				s.drive = stick
				await get_tree().physics_frame
			var along := (dog.global_position - q0).dot(D(side, 0)) / 0.4
			var face := rad_to_deg(absf(wrapf(dog.heading - atan2(-D(side, 0).x, -D(side, 0).z), -PI, PI)))
			row[str(int(deg))] = [snappedf(along / Dog.TROT, 0.01), snappedf(face, 0.1)]
			good = good and along >= 0.6 * Dog.TROT and face <= 25.0
		rows.append(row)
	s.drive = Vector3.ZERO
	ok("wall_slide", good, {"rows (deg: [share of TROT along, body off the wall line deg])": rows})
