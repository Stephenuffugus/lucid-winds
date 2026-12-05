extends "res://world/test/world_loop_test.gd"
## THE BUDGET CENSUS (WORLD lane, step 10, brief 119), headless: what the player's camera would draw at each beat of
## the evening (the plan's part 2) at each part of the day, the cast present, the full look on. The browser on this
## box gives one view a run today (91 s to the first frame at load 16, the page closing itself at about 155 s), so
## the table is COUNTED here and CHECKED against the views the browser did measure (NOTES-world.md: the calibration).
## What is counted, per view (the follow camera after the beat is set up by the STORY lane's own debug steps):
##   main pass: every GeometryInstance3D visible in the tree, on a layer the camera sees, inside its visibility range
##     (distance from the lens to its box's middle), its box inside the camera's frustum: one draw per surface (a
##     MultiMesh too), its triangles (a MultiMesh: times its visible instances); shadows-only bodies are not drawn
##   shadow pass (the sun, when it casts): every caster inside the sun's shadow reach from the lens, its box swept
##     along the light 12 m, inside the frustum cut at that reach: one draw per surface per split
##   2D: every visible CanvasItem that draws (one draw each; the browser's counter has them)
## Run: node test/world-census.mjs [part,part]  ->  CENSUS {json} lines

const BEATS := {
	"b01": {"label": "1 second one", "steps": []},
	"b02": {"label": "2 the goal, the kitchen door", "steps": [{"ev_step": "out"}, {"dog": [8.0, 0.02, -6.75], "yaw": PI, "cam_off": 0, "cam_hold": -100}]},
	"b03": {"label": "3 out to Home, her gate", "steps": [{"dog": [8.3, 0.02, 3.4], "yaw": 2.2, "cam_off": 0, "cam_hold": -100}, {"ev_step": "hello"}]},
	"b04": {"label": "4 a hello (the child)", "steps": [{"ev_step": "hello"}, {"near_role": "child", "dx": 1.2, "dz": -0.9}, {"cam_hold": -100}, {"frames": 1}, {"paw": true}, {"frames": 100}]},
	"b05": {"label": "5 the cat on its wall", "steps": [{"ev_greet": ["child", "postman"]}, {"ev_step": "cat"}, {"dog": [-0.3, 0.02, -2.9], "yaw": -PI * 0.5, "cam_off": 0, "cam_hold": -100}, {"sit": true}]},
	"b06": {"label": "6a her window", "steps": [{"sit": false}, {"level": {"cat": 2}}, {"lady": "fuss"}, {"ev_step": "take"}, {"dog": [3.2, 0.02, -3.9], "yaw": 0.0, "cam_off": 0, "cam_hold": -100}]},
	"b07": {"label": "6b the steal", "steps": [{"lady": "fuss"}, {"dog": [0.98, 0.02, -6.1], "yaw": PI * 0.5, "cam_off": 0, "cam_hold": -100}, {"frames": 2}, {"grab": true}, {"frames": 2}]},
	"b08": {"label": "7a away unseen", "steps": [{"ev_end": "away"}, {"dog": [7.3, 0.02, -1.6], "yaw": 0.4, "cam_off": 0, "cam_hold": -100}]},
	"b09": {"label": "7b Tut tut", "steps": [{"lady": "fuss"}, {"dog": [-1.15, 0.02, -2.3], "yaw": 0.0, "cam_off": 0, "cam_hold": -100}, {"frames": 30}, {"ev_end": "tut"}, {"frames": 70}]},
	"b10": {"label": "8 back to the basket", "steps": [{"ev_step": "home"}, {"dog": [8.25, 0.02, -6.85], "yaw": -0.75, "cam_off": 0, "cam_hold": -100}]},
	"b11": {"label": "9a the nap", "steps": [{"dog": [9.0, 0.07, -7.75], "yaw": 2.36, "cam_off": 0, "cam_hold": -100}, {"ev_nap": true}, {"frames": 140}, {"ev_close": 0.6}]},
	"b12": {"label": "9b the dream", "steps": [{"ev_dream": true}, {"frames": 200}]},
	"b13": {"label": "10 woken, the next part", "steps": [{"ev_skip": true}, {"frames": 300}, {"ev_step": "free"}, {"dog": [8.1, 0.02, -5.2], "yaw": PI, "cam_off": 0, "cam_hold": -100}]},
	"b14": {"label": "x the street from the green end", "steps": [{"ev_step": "free"}, {"dog": [6.0, 0.02, 4.3], "yaw": 1.57, "cam_off": 0, "cam_hold": -100}]},
	"b15": {"label": "x worst: the arch", "steps": [{"dog": [49.0, 0.02, 7.7], "yaw": -PI * 0.5, "cam_off": 0, "cam_hold": -100}]},
	"b16": {"label": "x worst: the kitchen corner", "steps": [{"dog": [11.3, 0.02, -11.3], "yaw": 0.8, "cam_off": 0, "cam_hold": -100}]},
}

func _run() -> void:
	var parts := ["evening", "night", "morning", "midday"]
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--parts="):
			parts = Array(a.substr(8).split(","))
	# the phone's frame on its side (the headless window is the project's 1280 x 720: a narrower view than a phone's)
	get_tree().root.size = Vector2i(844, 390)
	await get_tree().process_frame
	print("CENSUS_VIEWPORT %s" % str(get_viewport().get_visible_rect().size))
	for part in parts:
		StorySave.new().clear()
		StoryEvening.ON = true
		await page_open()
		if part == "evening":
			# the title itself (her asleep, the title's lens)
			print("CENSUS " + JSON.stringify(census("b00", "0 the title", part)))
		await play(true)
		await wait(60)
		for b in BEATS:
			if part != "evening" and b in ["b12", "b13"]:
				continue                               # the dream and the wake are the nap's: once, at evening -> night
			var B: Dictionary = BEATS[b]
			for st in B["steps"]:
				if (st as Dictionary).has("frames"):
					await wait(int(st["frames"]))
					continue
				dbg(st)
				await wait(2)
			if b != "b12" and b != "b13" and s.clock.part != part:
				dbg({"ev_part": part})
			await wait(8)
			print("CENSUS " + JSON.stringify(census(b, B["label"], part)))
		await title_close()
	print("DONE")
	get_tree().quit()

func census(id: String, label: String, part: String) -> Dictionary:
	var cam := get_viewport().get_camera_3d()
	var R := {"id": id, "label": label, "part": part, "clock": str(s.clock.part) if s != null else "", "cam": str(cam.name) if cam else ""}
	if cam == null:
		return R
	var at := cam.global_position
	var planes := cam.get_frustum()
	var draws := 0
	var tris := 0
	var sh_draws := 0
	var sh_tris := 0
	var sun: DirectionalLight3D = null
	for l in get_tree().root.find_children("*", "DirectionalLight3D", true, false):
		var dl := l as DirectionalLight3D
		if dl.is_visible_in_tree() and dl.shadow_enabled and dl.light_energy > 0.0:
			if sun == null or dl.light_energy > sun.light_energy:
				sun = dl
	var reach := sun.directional_shadow_max_distance if sun != null else 0.0
	var splits := 1
	if sun != null:
		match sun.directional_shadow_mode:
			DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS:
				splits = 2
			DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS:
				splits = 4
	var down := (-sun.global_basis.z).normalized() if sun != null else Vector3.DOWN
	var near_planes: Array[Plane] = []
	for i in planes.size():
		near_planes.append(planes[i])
	# the shadow's frustum: the camera's, its far side at the sun's reach
	var fwd := -cam.global_basis.z
	var far_cut := Plane(fwd, at + fwd * reach)
	var sun_inv := sun.global_transform.affine_inverse() if sun != null else Transform3D()
	var light_box := AABB()
	if sun != null and reach > 0.0:
		var pts: Array = []
		var vs := get_viewport().get_visible_rect().size
		for cx in [0.0, vs.x]:
			for cy in [0.0, vs.y]:
				pts.append(cam.project_position(Vector2(cx, cy), cam.near))
				pts.append(cam.project_position(Vector2(cx, cy), reach))
		light_box = _light_space(pts, sun_inv)
		light_box = light_box.merge(AABB(light_box.position + Vector3(0, 0, 60.0), light_box.size))   # toward the light (+z)
	var counted := {}
	var big := []
	for n in get_tree().root.find_children("*", "GeometryInstance3D", true, false):
		var gi := n as GeometryInstance3D
		if not gi.is_visible_in_tree() or counted.has(gi.get_instance_id()):
			continue
		counted[gi.get_instance_id()] = true
		var surf := 0
		var t := 0
		if gi is MeshInstance3D and (gi as MeshInstance3D).mesh != null:
			var m := (gi as MeshInstance3D).mesh
			surf = m.get_surface_count()
			t = _mesh_tris(m)
		elif gi is MultiMeshInstance3D and (gi as MultiMeshInstance3D).multimesh != null and (gi as MultiMeshInstance3D).multimesh.mesh != null:
			var mm := (gi as MultiMeshInstance3D).multimesh
			surf = mm.mesh.get_surface_count()
			var cnt := mm.visible_instance_count if mm.visible_instance_count >= 0 else mm.instance_count
			t = _mesh_tris(mm.mesh) * cnt
		elif gi is CPUParticles3D and (gi as CPUParticles3D).mesh != null:
			var cp := gi as CPUParticles3D
			surf = cp.mesh.get_surface_count()
			t = _mesh_tris(cp.mesh) * cp.amount
		elif gi is Label3D:
			var lb3 := gi as Label3D
			surf = 1
			t = maxi(2, lb3.text.length() * 2) * (2 if lb3.outline_size > 0 else 1)
			if lb3.outline_size > 0:
				surf = 2
		elif gi is SpriteBase3D:
			surf = 1
			t = 2
		else:
			continue
		if surf == 0 or t == 0:
			continue
		if (gi.layers & cam.cull_mask) == 0:
			continue
		var bb := gi.global_transform * gi.get_aabb()
		bb = bb.grow(gi.extra_cull_margin)
		var mid := bb.get_center()
		if gi.visibility_range_end > 0.0 and at.distance_to(mid) > gi.visibility_range_end + gi.visibility_range_end_margin:
			continue
		if gi.visibility_range_begin > 0.0 and at.distance_to(mid) < gi.visibility_range_begin:
			continue
		if gi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY and _in(bb, near_planes, null):
			draws += surf
			tris += t
			if t > 1500:
				big.append([t, str(gi.name)])
		if sun != null and gi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF and reach > 0.0:
			# the light's box (as the engine fits it): the camera's frustum from the lens to the shadow's reach, in the
			# light's own space, stretched back toward the light; every caster whose box meets it is drawn into the map
			var lb := _light_space(gi_box_corners(bb), sun_inv)
			if lb.intersects(light_box):
				sh_draws += surf * splits
				sh_tris += t * splits
	# 2D: canvas items that draw something
	var c2 := 0
	for ci in get_tree().root.find_children("*", "CanvasItem", true, false):
		var c := ci as CanvasItem
		if c.is_visible_in_tree() and not (c is Container) and (c is Control or c is Node2D):
			if c is Control and ((c as Control).size.x < 1 or (c as Control).size.y < 1):
				continue
			if c.get_class() in ["Control", "CanvasLayer"] and not c.has_method("_draw"):
				continue
			c2 += 1
	big.sort_custom(func(a, b): return a[0] > b[0])
	R.merge({"draws_3d": draws, "tris_3d": tris, "sh_draws": sh_draws, "sh_tris": sh_tris, "items_2d": c2,
		"draw_calls": draws + sh_draws + c2, "triangles": tris + sh_tris, "splits": splits, "reach": snappedf(reach, 0.1), "mode": sun.directional_shadow_mode if sun != null else -1,
		"biggest": big.slice(0, 6), "goal": str(s.ui.goal_text) if s != null else ""})
	return R

func gi_box_corners(bb: AABB) -> Array:
	var a: Array = []
	for i in 8:
		a.append(bb.get_endpoint(i))
	return a

func _light_space(pts: Array, inv: Transform3D) -> AABB:
	var b := AABB(inv * (pts[0] as Vector3), Vector3.ZERO)
	for p in pts:
		b = b.expand(inv * (p as Vector3))
	return b

var _tri_cache := {}
func _mesh_tris(m: Mesh) -> int:
	if _tri_cache.has(m.get_rid()):
		return _tri_cache[m.get_rid()]
	var t := _count_tris(m)
	_tri_cache[m.get_rid()] = t
	return t

func _count_tris(m: Mesh) -> int:
	var t := 0
	for si in m.get_surface_count():
		var a: Array = m.surface_get_arrays(si)
		var idx = a[Mesh.ARRAY_INDEX]
		t += (idx.size() if idx != null and (idx as PackedInt32Array).size() > 0 else (a[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
	return t

## A box against planes (normals out of the frustum): outside when all eight corners lie in front of any one plane.
func _in(bb: AABB, planes: Array[Plane], extra) -> bool:
	var ps: Array = planes.duplicate()
	if extra != null:
		ps.append(extra)
	for p in ps:
		var pl := p as Plane
		var out := true
		for i in 8:
			if pl.distance_to(bb.get_endpoint(i)) <= 0.0:
				out = false
				break
		if out:
			return false
	return true
