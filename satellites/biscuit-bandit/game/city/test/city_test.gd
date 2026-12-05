extends Node
## Headless rule tests and the native timer for the CITY lane.
##   node test/city-rules.mjs [case,case]      (rules)
##   node test/city-rules.mjs timer_lift        (the timer: ten rides each way and a plain street walk)
## A case: she enters, rides up, walks the roof, comes down; boards, crosses, lands, returns; she is
## never left in the water or on a shore with no boat for more than a minute; nothing of a chunk she
## has left is alive; every far shape is inside its cap.

const SCENE := "res://city/city.tscn"
var s: CityMain
var only: Array = []
var results: Array = []

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7).split(",")
	_run.call_deferred()

func _run() -> void:
	var cases := ["census", "edges", "lift_round", "ferry_round", "water", "stranded", "people", "roof", "statue", "boat", "doors"]
	if only.size() > 0 and (str(only[0]).begins_with("timer") or str(only[0]) == "dump" or str(only[0]).begins_with("drawn")):
		cases = only
	for c in cases:
		if only.size() > 0 and not only.has(c):
			continue
		await fresh("quay" if c in ["ferry_round", "water", "timer_ferry"] else ("island" if c == "stranded" else ("roof" if c == "roof" else ("quay" if c in ["statue", "boat", "doors"] else "street"))))
		await call("case_" + c)
	print("DONE %d" % results.size())
	get_tree().quit()

func fresh(open: String) -> void:
	if s:
		s.queue_free()
		await get_tree().process_frame
	CityMain.test_args = {"open": open}
	s = load(SCENE).instantiate()
	add_child(s)
	await wait(3)

func wait(n: int) -> void:
	for i in n:
		await get_tree().physics_frame

func ok(name: String, pass_: bool, info := {}) -> void:
	info["case"] = name
	info["pass"] = pass_
	results.append(info)
	print("RESULT " + JSON.stringify(info))

func dog() -> Dog:
	return s.dog

## Steer her to a point like a stick would; true if she got there.
func go(to: Vector3, max_frames := 900, run := false) -> bool:
	for i in max_frames:
		var d := to - dog().global_position
		d.y = 0
		if d.length() < 0.45:
			s.drive = Vector3.ZERO
			await wait(2)
			return true
		s.drive = d.normalized()
		s.drive_run = run
		await get_tree().physics_frame
	s.drive = Vector3.ZERO
	return false

func until(cond: Callable, max_frames: int) -> int:
	for i in max_frames:
		if cond.call():
			return i
		await get_tree().physics_frame
	return -1

func V(v: Vector3) -> Array:
	return [snappedf(v.x, 0.1), snappedf(v.y, 0.1), snappedf(v.z, 0.1)]

# ---------------------------------------------------------------- cases
## (not a rule) What the player's camera would draw at second one: every visible mesh whose box meets the
## view and is inside its draw distance, its triangles (the colour pass only; shadows not counted).
func case_drawn() -> void:
	await wait(60)
	var c := get_viewport().get_camera_3d()
	var planes := c.get_frustum()
	var rows := []
	var total := 0
	for mi in s.find_children("*", "GeometryInstance3D", true, false):
		var gi := mi as GeometryInstance3D
		if not gi.is_visible_in_tree():
			continue
		var aabb: AABB = gi.global_transform * gi.get_aabb()
		var inside := true
		for pl in planes:
			var pp: Plane = pl
			var far_pt := aabb.position + Vector3(aabb.size.x if pp.normal.x < 0 else 0.0, aabb.size.y if pp.normal.y < 0 else 0.0, aabb.size.z if pp.normal.z < 0 else 0.0)
			if pp.distance_to(far_pt) > 0.0:
				inside = false
				break
		if not inside:
			continue
		if gi.visibility_range_end > 0.0 and c.global_position.distance_to(aabb.get_center()) > gi.visibility_range_end:
			continue
		var t := 0
		if gi is MeshInstance3D and (gi as MeshInstance3D).mesh:
			var m: Mesh = (gi as MeshInstance3D).mesh
			for k in m.get_surface_count():
				var arr := m.surface_get_arrays(k)
				var ix = arr[Mesh.ARRAY_INDEX]
				t += (ix as PackedInt32Array).size() / 3 if ix != null and (ix as PackedInt32Array).size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
		elif gi is MultiMeshInstance3D:
			var mm := (gi as MultiMeshInstance3D).multimesh
			if mm and mm.mesh:
				var arr2 := mm.mesh.surface_get_arrays(0)
				var ix2 = arr2[Mesh.ARRAY_INDEX]
				t = mm.instance_count * ((ix2 as PackedInt32Array).size() / 3 if ix2 != null else (arr2[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3)
		total += t
		rows.append([str(gi.get_parent().name) + "/" + str(gi.name), t, gi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF])
	rows.sort_custom(func(a, b): return a[1] > b[1])
	ok("drawn", true, {"total": total, "n": rows.size(), "rows": rows.slice(0, 40)})

## The roof (5 Dec, second shift): the city below is there (and only from the roof); the telescope:
## Grab in front of it puts her paws up on its rest and the view goes into the eyepiece, the statue
## close and whole in it, then back; stopping in front of it does the same with no button.
func _on_screen(c: Camera3D, p: Vector3) -> Vector2:
	var vp := c.get_viewport().get_visible_rect().size
	var q := c.unproject_position(p)
	return Vector2(q.x / vp.x, q.y / vp.y)

func case_roof() -> void:
	var res := {}
	res["below_on_roof"] = s.below.visible
	res["below_tris"] = s.below.tris
	res["dots"] = s.below.N_DOTS
	var sc: CityScope = s.scope
	var R := CityStreet.roof_y()
	s._put(Vector3(29.85, R, -15.35), Vector3(1, 0, 0.1))
	await wait(10)
	res["at_it"] = sc.at_it(dog())
	s._grab_or_scope()
	var up := dog().paws_t >= 0.0
	var f := await until(func(): return sc.looking(), 150)
	res["paws_up"] = up
	res["look_frames"] = f
	var c := get_viewport().get_camera_3d()
	res["through_eyepiece"] = c == sc.cam
	# the lens must stand past the tube's far end (behind the eyepiece it saw the tube's own inside: 5 Dec)
	res["lens_past_tube"] = sc.cam.global_position.distance_to(sc.foot + Vector3(0, CityScope.REST_H + 0.45, 0)) > 0.75
	await wait(30)
	var S := CityIsland.STATUE_AT
	var torch := _on_screen(sc.cam, S + Vector3(0, CityStatue.height(), 0))
	var heel := _on_screen(sc.cam, S + Vector3(0, (CityStatue.BASE_H + CityStatue.PED_H) * CityStatue.S, 0))
	res["torch_y"] = snappedf(torch.y, 0.01)
	res["heel_y"] = snappedf(heel.y, 0.01)
	res["near_statue_shown"] = s.scope_statue.visible and not s.cw.far["statue"].visible
	var back := await until(func(): return not sc.looking(), 400)
	res["back_frames"] = back
	res["cam_back"] = get_viewport().get_camera_3d() == s.cam
	# no button: walk away, come back and stop in front of it
	await go(Vector3(26.5, R, -16.5), 300)
	await go(Vector3(29.85, R, -15.35), 300)
	s.drive = Vector3(1, 0, 0.1)
	await wait(2)
	s.drive = Vector3.ZERO
	var f2 := await until(func(): return sc.looking(), 200)
	res["again_by_stopping"] = f2
	res["looks"] = sc.looks
	await until(func(): return not sc.looking(), 400)
	# the city below is not drawn from the street
	s.view("street1")
	await wait(3)
	res["below_in_street"] = s.below.visible
	var fig_h: float = heel.y - torch.y
	var good: bool = bool(res.below_on_roof) and not bool(res.below_in_street) and up and f >= 0 and bool(res.through_eyepiece) and fig_h > 0.3 \
		and torch.y > 0.08 and heel.y < 0.92 and absf(torch.x - 0.5) < 0.3 and bool(res.near_statue_shown) and bool(res.lens_past_tube) and back > 0 and bool(res.cam_back) and f2 >= 0 and int(res.looks) == 2
	ok("roof", good, res)

## The statue has presence (5 Dec, second shift): from the quay's start spot at second one she is in
## the player's frame and tall in it (a figure, the torch up); through a crossing she stays ahead of the
## boat and grows all the way; at the lookout on the island the camera turns and tilts up by itself and
## she fills the upper half of the frame, towering over the dog; the torch has its glow; her copper is green.
func _statue_px(c: Camera3D) -> Dictionary:
	var S := CityIsland.STATUE_AT
	var top := _on_screen(c, CityStatue.torch_point(S, CityIsland.STATUE_YAW) + Vector3(0, 1.0, 0))
	var foot := _on_screen(c, S)
	var vis := c.is_position_in_frustum(S + Vector3(0, CityStatue.height() * 0.6, 0))
	return {"top_y": snappedf(top.y, 0.01), "foot_y": snappedf(foot.y, 0.01), "x": snappedf(top.x, 0.01), "h": snappedf(foot.y - top.y, 0.01), "in": vis}

func case_statue() -> void:
	var res := {}
	await wait(60)
	var c0 := get_viewport().get_camera_3d()
	res["quay_second_one"] = _statue_px(c0)
	res["glow"] = s.cw.far.has("torch_glow") and s.cw.far["torch_glow"].visible
	res["copper_green"] = CityStatue.C_COPPER.g > CityStatue.C_COPPER.r * 1.8 and CityStatue.C_COPPER.g > CityStatue.C_COPPER.b * 1.1
	# a crossing: the statue's bearing from the boat's bow and her size in degrees, every 2 s once under way
	var P := CityStreet.PAV
	await go(Vector3(46.5, P, 0.0))
	await go(Vector3(52.0, P, 0.0))
	await until(func(): return s.ferry.state == "sailing", 60 * 20)
	var samples := []
	var worst_bearing := 0.0
	var grows := true
	var last := 0.0
	while s.ferry.state == "sailing":
		var fp: Vector3 = s.ferry.global_position
		var fwd: Vector3 = -s.ferry.global_basis.z
		var to := CityIsland.STATUE_AT - fp
		var bearing := absf(Vector2(fwd.x, fwd.z).angle_to(Vector2(to.x, to.z)))
		var deg := rad_to_deg(atan2(CityStatue.height(), Vector2(to.x, to.z).length()))
		samples.append([snappedf(bearing, 0.01), snappedf(deg, 0.1)])
		worst_bearing = maxf(worst_bearing, bearing)
		if deg < last - 0.05:
			grows = false
		last = deg
		await wait(120)
	res["crossing"] = {"samples": samples.size(), "worst_bearing": snappedf(worst_bearing, 0.01), "first_deg": samples[0][1] if samples.size() else 0, "last_deg": last, "grows": grows}
	# the lookout
	await until(func(): return s.chunks["island"].state == "ready" and s.ferry.state == "docked", 60 * 30)
	s._put(CityIsland.LOOKOUT + Vector3(-1.5, 0.06, 0.8), Vector3(1, 0, -0.3))
	await wait(4)
	await go(CityIsland.LOOKOUT + Vector3(0, 0, 0.2), 300)
	await wait(240)
	var cl := get_viewport().get_camera_3d()
	var sp := _statue_px(cl)
	var dh := _on_screen(cl, CastRig.dog_head_of(dog()))
	var df := _on_screen(cl, dog().global_position)
	sp["dog_h"] = snappedf(df.y - dh.y, 0.01)
	sp["dog_head_y"] = snappedf(dh.y, 0.01)
	sp["pitch"] = snappedf(s.cam.user_pitch, 0.01)
	res["lookout"] = sp
	var q: Dictionary = res.quay_second_one
	var good: bool = bool(q["in"]) and float(q["h"]) > 0.15 and float(q["x"]) > 0.05 and float(q["x"]) < 0.95 and bool(res.glow) and bool(res.copper_green) \
		and samples.size() >= 8 and worst_bearing < 0.45 and grows and last > 1.8 * float(samples[0][1]) \
		and bool(sp["in"]) and float(sp["top_y"]) < 0.25 and float(sp["top_y"]) > -0.02 and float(sp["foot_y"]) > 0.5 and float(sp["h"]) > 2.2 * float(sp["dog_h"]) and float(sp["top_y"]) < float(sp["dog_head_y"])
	ok("statue", good, res)

## The boat is wanted (5 Dec, second shift): from the quay's start spot at second one the whole boat is in
## the player's frame: the bow, the stern, the hull's portholes over the quay's edge (not hidden by it), the
## funnel and the skipper; the boat greets her (the horn by its name, a ring of steam, the skipper waves);
## her bark gets the same answer.
func _clear_of_quay(c: Vector3, q: Vector3) -> bool:
	# where the sight line crosses the quay's coping and edge it must pass over them
	for x: float in [CityStreet.X1 - 0.6, CityStreet.X1]:
		if (c.x - x) * (q.x - x) < 0.0:
			var k := (x - c.x) / (q.x - c.x)
			if c.y + (q.y - c.y) * k < CityStreet.PAV + 0.12:
				return false
	return true

func case_boat() -> void:
	var f: CityFerry = s.ferry
	var waved := false
	var puffed := false
	for i in 120:
		await get_tree().physics_frame
		if f.skipper and f.skipper.act_name == "wave":
			waved = true
		if f.puff.visible:
			puffed = true
	var c := get_viewport().get_camera_3d()
	var X := f.global_transform
	var hw := CityFerry.BEAM * 0.5
	var pts := {
		"bow": X * Vector3(0, CityFerry.P + 1.0, -CityFerry.L * 0.5),
		"stern": X * Vector3(0, CityFerry.P + 1.0, CityFerry.L * 0.5),
		"hull_fore": X * Vector3(hw, -0.55, -2.0),
		"hull_mid": X * Vector3(hw, -0.55, 0.0),
		"hull_aft": X * Vector3(hw, -0.55, 4.0),
		"funnel": X * Vector3(0, CityFerry.P + 3.9, 3.55),
		"skipper": f.skipper.global_position + Vector3(0, 1.0, 0),
	}
	var res := {}
	var all_ok := true
	for k in pts:
		var q: Vector3 = pts[k]
		var sp := _on_screen(c, q)
		var inside := c.is_position_in_frustum(q) and sp.x > 0.03 and sp.x < 0.97 and sp.y > 0.03 and sp.y < 0.97
		var clear := _clear_of_quay(c.global_position, q)
		res[k] = [snappedf(sp.x, 0.01), snappedf(sp.y, 0.01), inside, clear]
		if not (inside and clear):
			all_ok = false
	var horns0: int = int(s.sfx.played.get("ferry_horn", 0))
	res["greeted"] = {"greets": f.greets, "waved": waved, "puffed": puffed, "ferry_horn": horns0}
	# her bark: the horn answers (after its cooldown)
	await wait(180)
	dog().bark()
	await wait(60)
	res["bark_answered"] = int(s.sfx.played.get("ferry_horn", 0)) > horns0
	var good: bool = all_ok and f.greets >= 1 and waved and puffed and horns0 >= 1 and bool(res.bark_answered)
	ok("boat", good, res)

## A tower's top from its foot (5 Dec, second shift): at every shop's door the view straight up is clear of
## awnings and signs: a vertical segment from 2 m to 40 m, 0.9 m out in front of each door, meets no
## triangle of the street's meshes (the buildings' own wall setbacks are behind it).
func _seg_hits_tri(o: Vector3, d: Vector3, a: Vector3, b: Vector3, c: Vector3) -> bool:
	var e1 := b - a
	var e2 := c - a
	var h := d.cross(e2)
	var det := e1.dot(h)
	if absf(det) < 1e-9:
		return false
	var f := 1.0 / det
	var sv := o - a
	var u := f * sv.dot(h)
	if u < 0.0 or u > 1.0:
		return false
	var q := sv.cross(e1)
	var v := f * d.dot(q)
	if v < 0.0 or u + v > 1.0:
		return false
	var t := f * e2.dot(q)
	return t > 0.0 and t < 1.0

func case_doors() -> void:
	var st: CityChunk = s.chunks["street"]
	var tris := []
	for mi in st.root.find_children("*", "MeshInstance3D", false, false):
		var nm := str(mi.name)
		if not (nm.begins_with("build") or nm.begins_with("detail") or nm.begins_with("upper")):
			continue
		var m: Mesh = (mi as MeshInstance3D).mesh
		for k in m.get_surface_count():
			var arr := m.surface_get_arrays(k)
			var V: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
			var I = arr[Mesh.ARRAY_INDEX]
			var xf := (mi as MeshInstance3D).global_transform
			if I != null and (I as PackedInt32Array).size() > 0:
				for i in range(0, (I as PackedInt32Array).size(), 3):
					tris.append([xf * V[I[i]], xf * V[I[i + 1]], xf * V[I[i + 2]]])
			else:
				for i in range(0, V.size(), 3):
					tris.append([xf * V[i], xf * V[i + 1], xf * V[i + 2]])
	var blocked := []
	var doors := CityStreet.door_points()
	for dp in doors:
		var p: Vector3 = dp[1]
		var o := Vector3(p.x, 2.0, p.z)
		var d := Vector3(0, 38.0, 0)
		for t in tris:
			var a: Vector3 = t[0]
			var b: Vector3 = t[1]
			var c: Vector3 = t[2]
			if minf(a.x, minf(b.x, c.x)) > p.x or maxf(a.x, maxf(b.x, c.x)) < p.x or minf(a.z, minf(b.z, c.z)) > p.z or maxf(a.z, maxf(b.z, c.z)) < p.z:
				continue
			if _seg_hits_tri(o, d, a, b, c):
				blocked.append([dp[0], V(p), snappedf(maxf(a.y, maxf(b.y, c.y)), 0.1)])
				break
	ok("doors", blocked.is_empty() and doors.size() >= 16, {"doors": doors.size(), "tris": tris.size(), "blocked": blocked})

## The street's people (5 Dec, second shift): at second one the player's camera sees five people
## or more; the two crowds walk and stop at windows; a person she comes near turns the head to her
## (the doorman, a crowd's extra, a seated one); a dog near her looks at her; the doorman answers a
## hello with his own answer (down to her, a fuss, then the cap).
func _head_err(p: CastRig) -> float:
	var hd: Transform3D = p.global_transform * p.bone_global("head")
	var to := CastRig.dog_head_of(dog()) - hd.origin
	var fw := -hd.basis.z
	return absf(Vector2(fw.x, fw.z).angle_to(Vector2(to.x, to.z)))

func _walker(id: String) -> CityWalker:
	for m in s.chunks["street"].movers:
		if is_instance_valid(m) and m.name == id:
			return m
	return null

func case_people() -> void:
	await wait(60)
	var seen: Dictionary = s.people_seen(s.cam)
	var res := {"second_one": seen}
	# the crowds walk (every extra moved or is stopped at a window) and some stop at windows
	var cn: CityCrowd = s.crowds["n"]
	var cs: CityCrowd = s.crowds["s"]
	var p0: Array = cn.figs.map(func(f): return (f as Node3D).global_position)
	var stops := 0
	for i in 600:
		await get_tree().physics_frame
		for c in [cn, cs]:
			for e in (c as CityCrowd).st:
				if int(e["win"]) >= 0:
					stops += 1
	var moved := 0
	for k in cn.figs.size():
		if (cn.figs[k] as Node3D).global_position.distance_to(p0[k]) > 1.0:
			moved += 1
	res["crowd_moved_n"] = moved
	res["window_frames"] = stops
	res["windows"] = [cn.windows.size(), cs.windows.size()]
	# heads turn: the doorman, a seated one, a crowd's extra; a dog looks
	var turns := {}
	var door := _walker("p_door")
	s._put(door.global_position + Vector3(0.6, 0, 2.6), Vector3(0, 0, -1))
	await wait(90)
	turns["doorman"] = snappedf(_head_err(door.figure), 0.01)
	var bench := _walker("p_bench")
	s._put(bench.global_position + Vector3(1.4, 0, 2.4), Vector3(0, 0, -1))
	await wait(90)
	turns["bench"] = snappedf(_head_err(bench.figure), 0.01)
	var ex: CastPerson = cn.figs[4]
	s._put(ex.global_position + Vector3(0, 0, 2.2), Vector3(0, 0, -1))
	await wait(4)
	s._put(ex.global_position + Vector3(0, 0, 2.2), Vector3(0, 0, -1))
	await wait(40)
	turns["extra"] = snappedf(_head_err(ex), 0.01)
	var to_her := dog().global_position - ex.global_position
	var bf := -ex.global_basis.z
	turns["extra_body"] = snappedf(absf(Vector2(bf.x, bf.z).angle_to(Vector2(to_her.x, to_her.z))), 0.01)
	var dn := _walker("d_n")
	s._put(dn.global_position + Vector3(0.5, 0, 2.0), Vector3(0, 0, -1))
	await wait(20)
	turns["dog_looks"] = (dn.figure as CastDog).ch.has("look")
	turns["dog_cheap_tris"] = (dn.figure as CastRig).tris
	res["turns"] = turns
	# the doorman answers a hello: he comes down to her, a fuss, then tips his cap
	s._put(door.global_position + Vector3(0, 0, 1.6), Vector3(0, 0, -1))
	await wait(10)
	var dm: CastPerson = door.figure
	dm.on_dog_hello(dog())
	var steps := {}
	for i in 420:
		await get_tree().physics_frame
		if dm.hello_step != "":
			steps[dm.hello_step] = true
	res["doorman"] = {"answer": dm.hello_answer, "steps": steps.keys(), "greetable": dm.is_in_group("greetable")}
	var greet := 0
	for n in get_tree().get_nodes_in_group("greetable"):
		if s.chunks["street"].root.is_ancestor_of(n):
			greet += 1
	res["greetable"] = greet
	var good: bool = int(seen.people) >= 5 and moved >= 4 and stops > 0 and float(turns.doorman) < 0.35 and float(turns.bench) < 0.45 \
		and float(turns.extra) < float(turns.extra_body) - 0.35 and turns.dog_looks and int(turns.dog_cheap_tris) < 3000 and dm.hello_answer == "tip_cap" and steps.has("down") and steps.has("own") and greet >= 22
	ok("people", good, res)

func case_census() -> void:
	var st: CityChunk = s.chunks["street"]
	var c := st.cost()
	var sky := CityFar.tris_of(s.cw.far["skyline"])
	var sf := CityFar.tris_of(s.cw.far["statue"])
	var shells := CityFar.tris_of(s.cw.far["shells"])
	var selfb := CityFar.tris_of(s.cw.far["self_body"])
	# the island's statue, near
	s.chunks["island"].build_now()
	var near := 0
	var parts := 0
	for mi in s.chunks["island"].root.find_children("statue_*", "MeshInstance3D", true, false):
		near += CityFar.tris_of(mi)
		parts += 1
	var meshes: Array = []
	for mi in st.root.find_children("*", "MeshInstance3D", true, false):
		if (mi as MeshInstance3D).mesh is ArrayMesh and str(mi.name).contains("|") == false and not (mi.get_parent() is CityWalker):
			meshes.append([str(mi.name), CityFar.tris_of(mi)])
	meshes.sort_custom(func(a, b): return a[1] > b[1])
	var wc := CityStreet.window_count()
	var top: Array = []
	for i in st.slices.size():
		top.append([st.slices[i], i])
	top.sort_custom(func(a, b): return a[0] > b[0])
	var movers := 0
	for m in st.movers:
		if is_instance_valid(m):
			movers += 1
	var good: bool = st.state == "ready" and sky < CityFar.SKY_CAP and sf < CityFar.STATUE_CAP and near < 12000 and near > 0 and movers == 12 and s.crowds.size() == 2
	ok("census", good, {"street_meshes": c[0], "street_tris": c[1], "jobs_ms": snappedf(st.build_us / 1000.0, 0.1), "job_max_ms": snappedf(st.job_max_us / 1000.0, 0.1), "job_max": st.job_max_name,
		"skyline_tris": sky, "skyline_towers": s.cw.far["skyline"].get_meta("towers"), "statue_far_tris": sf, "statue_near_tris": near, "statue_parts": parts, "statue_h": CityStatue.height(),
		"shells_tris": shells, "self_far_tris": selfb, "windows": wc, "movers": movers, "crowd_tris": s.crowds.values().map(func(c): return c.tris), "meshes": meshes.slice(0, 60), "top_jobs": top.slice(0, 8).map(func(t): return [t[1], snappedf(t[0] / 1000.0, 0.1)])})

## In by the held-open side door, across the lobby, into the lift; up; out onto the roof and round
## it; back in; down; out to the street. The chunk left behind is dead each time.
func case_lift_round() -> void:
	var P := CityStreet.PAV
	var R := CityStreet.roof_y()
	s._put(Vector3(26.9, P, -8.4), Vector3(0, 0, -1))
	await wait(5)
	var log := {}
	log["in_door"] = await go(Vector3(26.9, P, -12.6))
	log["to_lift"] = await go(Vector3(21.5, P, -14.5)) and await go(Vector3(21.5, P, -20.6))
	log["in_car"] = await go(Vector3(21.5, P, -23.4))
	var up := await until(func(): return s.lift.state == "open" and s.lift.at_top, 60 * 40)
	await wait(2)
	var street_left: Dictionary = s.chunks["street"].alive()
	log["up_frames"] = up
	log["roof_ready"] = s.chunks["roof"].state == "ready"
	log["dog_up"] = V(dog().global_position)
	log["out_roof"] = await go(Vector3(21.5, R, -18.0))
	log["walk_roof"] = await go(Vector3(26.0, R, -16.0)) and await go(Vector3(16.0, R, -16.5))
	log["on_roof"] = absf(dog().global_position.y - R) < 0.3
	log["back_in"] = await go(Vector3(21.5, R, -19.5)) and await go(Vector3(21.5, R, -23.4))
	var down := await until(func(): return s.lift.state == "open" and not s.lift.at_top, 60 * 40)
	await wait(2)
	var roof_left: Dictionary = s.chunks["roof"].alive()
	log["down_frames"] = down
	log["out_lobby"] = await go(Vector3(21.5, P, -14.5)) and await go(Vector3(26.9, P, -12.6)) and await go(Vector3(26.9, P, -8.4))
	log["street_after"] = s.chunks["street"].state
	var dead_s: bool = street_left.nodes == 0 and street_left.shapes == 0 and street_left.movers == 0
	var dead_r: bool = roof_left.nodes == 0 and roof_left.shapes == 0 and roof_left.movers == 0
	var good: bool = log.in_door and log.to_lift and log.in_car and up > 0 and log.roof_ready and log.out_roof and log.walk_roof and log.on_roof and log.back_in and down > 0 and log.out_lobby and dead_s and dead_r and s.lift.rides == 2
	log["street_left_alive"] = street_left
	log["roof_left_alive"] = roof_left
	log["held_frames"] = s.lift.held_frames
	ok("lift_round", good, log)

## From the quay onto the boat; it leaves; it crosses; she steps off onto the island's stage and the
## lawn; back aboard; back across; off onto the quay. Never stranded, never in the water.
func case_ferry_round() -> void:
	var P := CityStreet.PAV
	var log := {}
	log["board"] = await go(Vector3(46.5, P, 0.0)) and await go(Vector3(52.0, P, 0.0))
	var t0 := Time.get_ticks_msec()
	var f0 := Engine.get_physics_frames()
	var arrived := await until(func(): return s.ferry.state == "docked" and s.ferry.side == "isle", 60 * 70)
	log["out_frames"] = arrived
	log["out_s"] = snappedf((Engine.get_physics_frames() - f0) / 60.0, 0.1)
	var street_left: Dictionary = s.chunks["street"].alive()
	log["island_ready"] = s.chunks["island"].state == "ready"
	log["dog_at_isle"] = V(dog().global_position)
	log["land"] = await go(Vector3(152.0, P, 0.0)) and await go(Vector3(165.0, CityIsland.PAV, 0.4))
	log["on_lawn"] = s.place_of(dog().global_position) == "island"
	await wait(30)
	log["reboard"] = await go(Vector3(150.5, P, 0.0)) and await go(Vector3(145.0, P, 0.0))
	var back := await until(func(): return s.ferry.state == "docked" and s.ferry.side == "quay", 60 * 70)
	log["back_frames"] = back
	var isl_left: Dictionary = s.chunks["island"].alive()
	log["ashore"] = await go(Vector3(46.0, P, 0.0)) and await go(Vector3(42.0, P, 0.5))
	log["place"] = s.place_of(dog().global_position)
	log["crossings"] = s.ferry.crossings
	log["worst_without_boat_s"] = snappedf(s.ferry.worst_ashore_without, 0.1)
	log["rescues"] = s.rescues
	log["held_frames"] = s.ferry.held_frames
	var dead_s: bool = street_left.nodes == 0 and street_left.shapes == 0 and street_left.movers == 0
	var dead_i: bool = isl_left.nodes == 0 and isl_left.shapes == 0 and isl_left.movers == 0
	log["street_left_alive"] = street_left
	log["island_left_alive"] = isl_left
	var good: bool = log.board and arrived > 0 and log.island_ready and log.land and log.on_lawn and log.reboard and back > 0 and log.ashore and log.place == "quay" \
		and s.ferry.crossings == 2 and s.ferry.worst_ashore_without < 60.0 and s.rescues == 0 and dead_s and dead_i
	ok("ferry_round", good, log)

## If she ever gets into the water she paddles to the steps, climbs out and shakes: under a minute.
func case_water() -> void:
	dog().global_position = Vector3(56.0, CityStreet.WATER_Y + 0.2, 12.0)
	dog().velocity = Vector3.ZERO
	var out := await until(func(): return s.rescues > 0 and not s.rescuing, 60 * 60)
	await wait(10)
	var p := dog().global_position
	var good: bool = out > 0 and s.place_of(p) == "quay" and absf(p.y - CityStreet.PAV) < 0.3 and s.worst_water_t < 60.0
	ok("water", good, {"frames": out, "s": snappedf(out / 60.0, 0.1), "dog": V(p), "place": s.place_of(p), "worst_water_s": snappedf(s.worst_water_t, 0.1)})

## She is on the island and the boat lies at the quay with nobody aboard: it comes for her in under a minute.
func case_stranded() -> void:
	var f := s.ferry
	f.side = "quay"
	f.state = "docked"
	f._place(CityFerry.DOCK_QUAY, CityFerry.YAW_QUAY)
	f._gate(true)
	f.worst_ashore_without = 0.0
	var came := await until(func(): return f.state == "docked" and f.side == "isle", 60 * 75)
	var good: bool = came > 0 and came < 60 * 60 and f.worst_ashore_without < 60.0
	ok("stranded", good, {"frames": came, "s": snappedf(came / 60.0, 0.1), "worst_without_boat_s": snappedf(f.worst_ashore_without, 0.1), "empty_runs": f.empty_runs})

## THE EDGES: with the boat away (both berths' gates shut), a ray at her height (0.3 m) and at the top of her
## jump (0.95 m) every metre across every closing line is stopped: the avenue's hoarding, the park railing,
## the south hoarding, the quay's two gates and its water's edge, the island's railing all round, the roof's
## railing all round. Openings counted (none wanted).
func case_edges() -> void:
	var f := s.ferry
	f.state = "sailing"
	f.side = "isle"
	f._place(Vector3(98.0, 0, 0), CityFerry.YAW_ISLE)
	f._gate(false)
	s._freeze_ferry = true
	s.chunks["island"].build_now()
	s.chunks["roof"].build_now()
	await wait(3)
	var space := s.get_world_3d().direct_space_state
	var mask := Mk.L_WORLD | Mk.L_CAM_SKIP
	var lines := []
	# [name, from-a, from-b, outward step]
	lines.append(["west_hoarding", Vector3(-45.5, 0, -10.8), Vector3(-45.5, 0, 10.8), Vector3(-3.5, 0, 0)])
	lines.append(["north_railing", Vector3(-21.8, 0, -26.0), Vector3(-6.2, 0, -26.0), Vector3(0, 0, -3.5)])
	lines.append(["south_hoarding", Vector3(-21.8, 0, 26.0), Vector3(-6.2, 0, 26.0), Vector3(0, 0, 3.5)])
	lines.append(["quay_north_gate", Vector3(35.6, 0, -26.0), Vector3(46.8, 0, -26.0), Vector3(0, 0, -3.5)])
	lines.append(["quay_south_gate", Vector3(35.6, 0, 26.0), Vector3(46.8, 0, 26.0), Vector3(0, 0, 3.5)])
	lines.append(["quay_water", Vector3(45.6, 0, -27.4), Vector3(45.6, 0, 27.4), Vector3(3.5, 0, 0)])
	var I := CityIsland.GROUND
	# the island's west wall, but for the landing stage's mouth (the stage is walled by its own rails and its end's gate)
	lines.append(["island_west_n", Vector3(I.position.x + 1.6, 0, I.position.y + 0.8), Vector3(I.position.x + 1.6, 0, CityIsland.STAGE.position.y - 0.3), Vector3(-3.5, 0, 0)])
	lines.append(["island_west_s", Vector3(I.position.x + 1.6, 0, CityIsland.STAGE.end.y + 0.3), Vector3(I.position.x + 1.6, 0, I.end.y - 0.8), Vector3(-3.5, 0, 0)])
	var S := CityIsland.STAGE
	lines.append(["stage_north", Vector3(S.position.x + 1.0, 0, S.get_center().y), Vector3(S.end.x - 0.5, 0, S.get_center().y), Vector3(0, 0, -3.5)])
	lines.append(["stage_south", Vector3(S.position.x + 1.0, 0, S.get_center().y), Vector3(S.end.x - 0.5, 0, S.get_center().y), Vector3(0, 0, 3.5)])
	lines.append(["island_east", Vector3(I.end.x - 1.6, 0, I.position.y + 0.8), Vector3(I.end.x - 1.6, 0, I.end.y - 0.8), Vector3(3.5, 0, 0)])
	lines.append(["island_north", Vector3(I.position.x + 0.8, 0, I.position.y + 1.6), Vector3(I.end.x - 0.8, 0, I.position.y + 1.6), Vector3(0, 0, -3.5)])
	lines.append(["island_south", Vector3(I.position.x + 0.8, 0, I.end.y - 1.6), Vector3(I.end.x - 0.8, 0, I.end.y - 1.6), Vector3(0, 0, 3.5)])
	lines.append(["stage_end", Vector3(CityIsland.STAGE.position.x + 1.2, 0, CityIsland.STAGE.position.y + 0.4), Vector3(CityIsland.STAGE.position.x + 1.2, 0, CityIsland.STAGE.end.y - 0.4), Vector3(-3.0, 0, 0)])
	var R := CityStreet.roof_y()
	var T := CityStreet.TOP
	lines.append(["roof_south", Vector3(T.position.x + 0.8, R, T.end.y - 1.2), Vector3(T.end.x - 0.8, R, T.end.y - 1.2), Vector3(0, 0, 3.0)])
	lines.append(["roof_east", Vector3(T.end.x - 1.2, R, T.position.y + 0.8), Vector3(T.end.x - 1.2, R, T.end.y - 0.8), Vector3(3.0, 0, 0)])
	lines.append(["roof_west", Vector3(T.position.x + 1.2, R, T.position.y + 0.8), Vector3(T.position.x + 1.2, R, T.end.y - 0.8), Vector3(-3.0, 0, 0)])
	lines.append(["roof_north", Vector3(T.position.x + 0.8, R, T.position.y + 1.2), Vector3(T.end.x - 0.8, R, T.position.y + 1.2), Vector3(0, 0, -3.0)])
	var rays := 0
	var open_at := []
	for ln in lines:
		var a: Vector3 = ln[1]
		var b: Vector3 = ln[2]
		var n := int(a.distance_to(b))
		for i in n + 1:
			var p := a.lerp(b, float(i) / maxf(n, 1))
			for h: float in [0.3, 0.95]:
				var from := p + Vector3(0, CityStreet.PAV + h, 0)
				var q := PhysicsRayQueryParameters3D.create(from, from + ln[3], mask)
				rays += 1
				if space.intersect_ray(q).is_empty():
					open_at.append([ln[0], V(p), h])
	s._freeze_ferry = false
	ok("edges", open_at.is_empty(), {"lines": lines.size(), "rays": rays, "openings": open_at.slice(0, 12), "n_open": open_at.size()})

## Not a rule: the statue's and the boat's triangles to a file, for a look without the browser (test/city-shape.py).
func case_dump() -> void:
	s.chunks["island"].build_now()
	var out := {}
	var V := []
	var Cc := []
	for mi in s.chunks["island"].root.find_children("statue_*", "MeshInstance3D", true, false):
		var arr := (mi as MeshInstance3D).mesh.surface_get_arrays(0)
		for v in (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array):
			var l := v - CityIsland.STATUE_AT
			V.append([snappedf(l.x, 0.001), snappedf(l.y, 0.001), snappedf(l.z, 0.001)])
		for c in (arr[Mesh.ARRAY_COLOR] as PackedColorArray):
			Cc.append([snappedf(c.r, 0.01), snappedf(c.g, 0.01), snappedf(c.b, 0.01)])
	out["statue"] = {"v": V, "c": Cc}
	var bV := []
	var bC := []
	var arr2 := s.ferry.hull.mesh.surface_get_arrays(0)
	for v in (arr2[Mesh.ARRAY_VERTEX] as PackedVector3Array):
		bV.append([snappedf(v.x, 0.001), snappedf(v.y, 0.001), snappedf(v.z, 0.001)])
	for c in (arr2[Mesh.ARRAY_COLOR] as PackedColorArray):
		bC.append([snappedf(c.r, 0.01), snappedf(c.g, 0.01), snappedf(c.b, 0.01)])
	out["boat"] = {"v": bV, "c": bC}
	var f := FileAccess.open("/tmp/biscuit-scratch-city/shape.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	ok("dump", true, {"statue_verts": V.size(), "boat_verts": bV.size()})

# ---------------------------------------------------------------- the native timer
## A plain walk in the street (the bar: its worst frame), then ten rides each way.
func case_timer_lift() -> void:
	var P := CityStreet.PAV
	var R := CityStreet.roof_y()
	s.log_frames = true
	# the bar: the street, her trotting to and fro along the avenue, everyone about
	for lap in 3:
		await go(Vector3(-30.0, P, 8.6), 1200)
		await go(Vector3(30.0, P, 8.6), 1200)
	var plain := s.frame_log.duplicate()
	s.frame_log.clear()
	await go(Vector3(26.9, P, -8.4))
	await go(Vector3(26.9, P, -12.6))
	await go(Vector3(21.5, P, -14.5))
	await go(Vector3(21.5, P, -20.6))
	var rides: Array = []
	for k in 10:
		for dir in [1, -1]:
			var y := P if dir > 0 else R
			await go(Vector3(21.5, y, -23.4))
			s.frame_log.clear()
			var n := await until(func(): return s.lift.state == "open" and s.lift.at_top == (dir > 0) and s.lift.door_k >= 1.0, 60 * 40)
			rides.append({"dir": dir, "frames": s.frame_log.duplicate(), "ok": n > 0, "slices": (s.chunks["roof" if dir > 0 else "street"] as CityChunk).slices.duplicate()})
			await go(Vector3(21.5, y + (R - P if dir > 0 else P - R), -19.5))
	_report("lift", plain, rides)

func case_timer_ferry() -> void:
	var P := CityStreet.PAV
	s.log_frames = true
	for lap in 2:
		await go(Vector3(-30.0, P, 8.6), 1200)
		await go(Vector3(30.0, P, 8.6), 1200)
	var plain := s.frame_log.duplicate()
	await go(Vector3(44.0, P, 0.0), 900)
	var trips: Array = []
	for k in 10:
		for side in ["isle", "quay"]:
			if side == "isle":
				await go(Vector3(46.5, P, 0.0))
				await go(Vector3(52.0, P, 0.0))
			else:
				await go(Vector3(150.5, P, 0.0))
				await go(Vector3(145.0, P, 0.0))
			await until(func(): return s.ferry.state != "docked", 600)
			s.frame_log.clear()
			var n := await until(func(): return s.ferry.state == "docked" and s.ferry.side == side, 60 * 70)
			trips.append({"dir": 1 if side == "isle" else -1, "frames": s.frame_log.duplicate(), "ok": n > 0, "s": n / 60.0, "slices": (s.chunks["island" if side == "isle" else "street"] as CityChunk).slices.duplicate()})
			if side == "isle":
				await go(Vector3(152.0, P, 0.0))
			else:
				await go(Vector3(46.0, P, 0.0))
	_report("ferry", plain, trips)

static func _pct(a: Array, q: float) -> float:
	if a.is_empty():
		return 0.0
	var b := a.duplicate()
	b.sort()
	return b[clampi(int(q * (b.size() - 1)), 0, b.size() - 1)]

func _report(kind: String, plain: Array, runs: Array) -> void:
	var pw: Array = plain.map(func(f): return f[0])
	var pc: Array = plain.map(func(f): return f[1])
	var out := {"kind": kind, "plain": {"frames": pw.size(), "worst_ms": snappedf(_pct(pw, 1.0) / 1000.0, 0.01), "p99_ms": snappedf(_pct(pw, 0.99) / 1000.0, 0.01),
		"median_ms": snappedf(_pct(pw, 0.5) / 1000.0, 0.01), "cpu_worst_ms": snappedf(_pct(pc, 1.0) / 1000.0, 0.01), "cpu_p99_ms": snappedf(_pct(pc, 0.99) / 1000.0, 0.01)}}
	for dir in [1, -1]:
		var w: Array = []
		var c: Array = []
		var sl: Array = []
		var n := 0
		var good := 0
		var secs: Array = []
		for r in runs:
			if r.dir != dir:
				continue
			n += 1
			good += 1 if r.ok else 0
			secs.append((r.frames as Array).size() / 60.0)
			for f in r.frames:
				w.append(f[0])
				c.append(f[1])
			sl.append_array(r.slices)
		out["up" if dir > 0 else "down"] = {"runs": n, "ok": good, "frames": w.size(), "worst_ms": snappedf(_pct(w, 1.0) / 1000.0, 0.01), "p99_ms": snappedf(_pct(w, 0.99) / 1000.0, 0.01),
			"median_ms": snappedf(_pct(w, 0.5) / 1000.0, 0.01), "cpu_worst_ms": snappedf(_pct(c, 1.0) / 1000.0, 0.01), "cpu_p99_ms": snappedf(_pct(c, 0.99) / 1000.0, 0.01),
			"slice_worst_ms": snappedf(_pct(sl, 1.0) / 1000.0, 0.01), "ride_s_mean": snappedf(secs.reduce(func(a, b): return a + b, 0.0) / maxf(secs.size(), 1), 0.1)}
	print("TIMER " + JSON.stringify(out))
	ok("timer_" + kind, true, out)
