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
	await case_home_walls()
	print("DONE %d" % results.size())
	get_tree().quit()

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
