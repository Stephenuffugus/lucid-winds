extends Node
## Where a HOME view's triangles go (TOWN lane budget tool, headless, no browser; measuring only).
## The engine's own counter is the truth (the page); this names the parts. For a named view it lists
## every drawn thing the camera's frustum holds (visibility ranges and hidden nodes honoured), its
## triangles, and whether it is also drawn in the sun's shadow pass (casts, and within the sun's
## shadow reach of the camera). Sums by owner (the corner, HOME's spots, the town's base, people, dog).
## Run: godot --headless --path proj res://town/home/test/home_tris.tscn -- view=green_street [top=40]
var s: Node
var _skipped := {}

func _ready() -> void:
	var a := {}
	for x in OS.get_cmdline_user_args():
		var kv := (x as String).trim_prefix("--").split("=")
		a[kv[0]] = kv[1] if kv.size() > 1 else "1"
	StreetGeo.count_prims = a.has("census")
	get_tree().root.size = Vector2i(844, 390)      # the page's frustum (a phone on its side), not the headless window's
	s = load("res://town/home/home.tscn").instantiate()
	add_child(s)
	for i in 3:
		await get_tree().process_frame
	s.stream.budget_us = 1 << 30
	for i in 60:
		await get_tree().process_frame
		if s.stream.settled():
			break
	if a.has("sun"):      # the sun of a part of the day (the WORLD lane's light on the page), e.g. sun=-17,-68
		var sr := (a["sun"] as String).split(",")
		s.sun.rotation_degrees = Vector3(float(sr[0]), float(sr[1]), 0.0)
	var vl: Array = Array((a.get("view", "green_street") as String).split(","))
	if vl == ["all"]:
		vl = s.HOME_VIEWS.keys()
	for i in 30:
		await get_tree().process_frame      # the passers-by (extras) are put on the pavement deferred
	# experiments (measuring only): far=<name prefix>:<metres>,... sets the draw distance of every matching mesh
	for spec in (a.get("far", "") as String).split(",", false):
		var kv2 := spec.split(":")
		for n in s.find_children(kv2[0] + "*", "GeometryInstance3D", true, false):
			(n as GeometryInstance3D).visibility_range_end = float(kv2[1])
	for v in vl:
		s.view("h:" + v)
		for i in 8:
			await get_tree().process_frame
		_count(v, int(a.get("top", "40")))
	if a.has("listline"):
		var inv: Transform3D = s.home.global_transform.affine_inverse()
		for n in s.find_children(a["listline"] if a["listline"] != "1" else "Line_*", "GeometryInstance3D", true, false):
			var gi := n as GeometryInstance3D
			var b: AABB = inv * (gi.global_transform * gi.get_aabb())
			print("LINE %-24s tris %5d x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f vis %s far %.0f" % [gi.name, _tris(gi), b.position.x, b.end.x, b.position.y, b.end.y, b.position.z, b.end.z, gi.is_visible_in_tree(), gi.visibility_range_end])
	if a.has("census"):
		var rows := []
		for k in StreetGeo.prim_count:
			var arr: Array = StreetGeo._prims[k]
			var idx = arr[Mesh.ARRAY_INDEX]
			var t: int = (idx.size() if idx != null and idx.size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
			rows.append([t * int(StreetGeo.prim_count[k]), k, StreetGeo.prim_count[k], t])
		rows.sort_custom(func(x, y): return x[0] > y[0])
		for r in rows.slice(0, 25):
			print("PRIM %7d tris  %-22s x%5d  (%d each)" % r)
	if a.has("kids"):
		_kids()
	get_tree().quit()

## Every child of the corner and of HOME with its triangles (all of it, no culling) and its draw distance.
func _kids() -> void:
	for root in [s.home.corner, s.home]:
		for ch in root.get_children():
			var t := 0
			var c := 0
			var far := 0.0
			var nodes: Array = ch.find_children("*", "GeometryInstance3D", true, false)
			if ch is GeometryInstance3D:
				nodes.append(ch)
			for n in nodes:
				if (n as GeometryInstance3D).is_visible_in_tree():
					t += _tris(n)
					c += 1
					far = maxf(far, (n as GeometryInstance3D).visibility_range_end)
			if t > 150:
				print("  KID %-6s %6d tris %3d meshes far %4.0f %s" % ["corner" if root == s.home.corner else "home", t, c, far, ch.name])

func _tris(n: GeometryInstance3D) -> int:
	var m: Mesh = null
	var k := 1
	if n is MeshInstance3D:
		m = n.mesh
	elif n is MultiMeshInstance3D and n.multimesh:
		m = n.multimesh.mesh
		k = n.multimesh.visible_instance_count if n.multimesh.visible_instance_count >= 0 else n.multimesh.instance_count
	elif n is CPUParticles3D:
		m = n.mesh
		k = n.amount
	elif n is SpriteBase3D or n is Label3D:
		return 2
	if m == null:
		_skipped[n.get_class()] = int(_skipped.get(n.get_class(), 0)) + 1
		return 0
	if m is PrimitiveMesh or m is ArrayMesh:
		var t := 0
		for si in m.get_surface_count():
			var arr: Array = m.surface_get_arrays(si)
			var idx = arr[Mesh.ARRAY_INDEX]
			t += (idx.size() if idx != null and idx.size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
		return t * k
	return 0

func _owner(p: String) -> String:
	if p.find("Corner") >= 0:
		return "corner"
	if p.find("Home/") >= 0 or p.ends_with("Home"):
		var parts := p.split("/")
		var i := parts.find("Home")
		return "home:" + (parts[i + 1].get_slice("|", 0) if i >= 0 and i + 1 < parts.size() else "?")
	if p.find("Dog") >= 0:
		return "dog"
	if p.find("People") >= 0 or p.find("Person") >= 0:
		return "people"
	return "town:" + p.get_slice("/", 1)

func _count(v: String, top: int) -> void:
	var cam: Camera3D = get_viewport().get_camera_3d()
	var planes := cam.get_frustum()
	var cp := cam.global_position
	var sun_far: float = s.sun.directional_shadow_max_distance
	# the shadow pass (orthogonal): casters whose box, seen along the sun, overlaps the region the shadow covers
	# (the camera's frustum from the lens to the shadow reach) and is not wholly beyond it, away from the sun
	var sun_b: Basis = s.sun.global_transform.basis
	var reg := [INF, -INF, INF, -INF, INF, -INF]
	var vs := get_viewport().get_visible_rect().size
	for sp in [Vector2(0, 0), Vector2(vs.x, 0), Vector2(0, vs.y), vs]:
		for dd in [cam.near, sun_far]:
			var wp := cam.project_position(sp, dd)
			var lp := Vector3(wp.dot(sun_b.x), wp.dot(sun_b.y), wp.dot(sun_b.z))
			reg = [minf(reg[0], lp.x), maxf(reg[1], lp.x), minf(reg[2], lp.y), maxf(reg[3], lp.y), minf(reg[4], lp.z), maxf(reg[5], lp.z)]
	var rows: Array = []
	var by := {}
	var lit2 := [0, 0]
	var tot := [0, 0, 0, 0]   # main tris, shadow tris, main calls, shadow calls
	for n in s.find_children("*", "GeometryInstance3D", true, false):
		var g := n as GeometryInstance3D
		if not g.is_visible_in_tree():
			continue
		var t := _tris(g)
		if t == 0:
			continue
		var box := g.global_transform * g.get_aabb()
		var c := box.get_center()
		var d := cp.distance_to(c)
		if g.visibility_range_end > 0.0 and d > g.visibility_range_end + g.visibility_range_end_margin:
			continue
		if d < g.visibility_range_begin:
			continue      # (the viaduct's far face from inside HOME: its draw range's start)
		var inside := true
		for pl in planes:
			# the box is outside if every corner is in front of a plane
			var out := true
			for i in 8:
				if not pl.is_point_over(box.get_endpoint(i)):
					out = false
					break
			if out:
				inside = false
				break
		var sh := false
		if g.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
			var cb := [INF, -INF, INF, -INF, INF, -INF]
			for i in 8:
				var wp := box.get_endpoint(i)
				var lp := Vector3(wp.dot(sun_b.x), wp.dot(sun_b.y), wp.dot(sun_b.z))
				cb = [minf(cb[0], lp.x), maxf(cb[1], lp.x), minf(cb[2], lp.y), maxf(cb[3], lp.y), minf(cb[4], lp.z), maxf(cb[5], lp.z)]
			sh = cb[1] >= reg[0] and cb[0] <= reg[1] and cb[3] >= reg[2] and cb[2] <= reg[3] and cb[5] >= reg[4]
		if g.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
			inside = false
		if not inside and not sh:
			continue
		var p := str(s.get_path_to(g))
		if p.contains("Rounds/"):      # which resident (its script, its role)
			var pn := g.get_parent()
			var sc: Script = pn.get_script() if pn else null
			p += " <%s %s>" % [sc.resource_path.get_file() if sc else "?", str(pn.get("role")) if pn and "role" in pn else ""]
		var o := _owner(p)
		if not by.has(o):
			by[o] = [0, 0, 0]
		if inside and box.grow(sun_far).has_point(cp):
			lit2[0] += t; lit2[1] += 1
		if inside:
			tot[0] += t; tot[2] += 1; by[o][0] += t; by[o][2] += 1
		if sh:
			tot[1] += t; tot[3] += 1; by[o][1] += t
		rows.append([t * (int(inside) + int(sh)), t, inside, sh, p, d])
	rows.sort_custom(func(x, y): return x[0] > y[0])
	print("VIEW %s cam %s: main %d calls %d tris; shadow %d calls %d tris; total %d" % [v, cp.snapped(Vector3.ONE * 0.1), tot[2], tot[0], tot[3], tot[1], tot[0] + tot[1]])
	print("ROW %-14s calls %4d tris %6d (main %6d shadow %6d) culled %d (%.2f ms; list %d made in %.2f ms)" % [v, tot[2] + tot[3], tot[0] + tot[1], tot[0], tot[1], s.home.cull_hidden_n, s.home.cull_ms, s.home._kc_list.size(), s.home.cull_list_ms])
	if top <= 0:
		return
	print("  IN_SUN_REACH main tris %d calls %d" % lit2)
	var lights := []
	for l in s.find_children("*", "Light3D", true, false):
		if (l as Light3D).is_visible_in_tree():
			lights.append("%s %s sh=%s" % [l.get_class(), str(s.get_path_to(l)).right(40), (l as Light3D).shadow_enabled])
	print("  LIGHTS %d " % lights.size(), lights.slice(0, 12))
	var ks := by.keys()
	ks.sort_custom(func(x, y): return by[x][0] + by[x][1] > by[y][0] + by[y][1])
	for k in ks:
		print("  OWNER %-22s main %6d shadow %6d meshes %d" % [k, by[k][0], by[k][1], by[k][2]])
	print("  SKIPPED ", _skipped)
	for r in rows.slice(0, top):
		print("  TRI %6d %s%s %5.1fm %s" % [r[1], "M" if r[2] else " ", "S" if r[3] else " ", r[5], r[4]])
