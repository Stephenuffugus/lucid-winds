extends RefCounted
## skinned_builder.gd: builds a "body of shapes" as ONE skinned ArrayMesh on a
## Skeleton3D, from plain tables (the same PARTS idea as step 11's friends,
## plus a bone column). One surface per material slot, so 1 slot = 1 draw.
##
##   var built := SkinnedBuilder.build(BONES, PARTS, SLOTS)
##   add_child(built.skeleton)     # MeshInstance3D is already its child
##   built.tris                    # triangle count, for the budget
##
## BONES rows: {"name": "head", "parent": "neck", "pos": Vector3}  (pos is the
## joint in skeleton space at rest; every rest basis is identity, so a bone's
## direction is simply the offset to its child).
##
## PARTS rows, common keys: "mat" (slot), "col" (Color), and either "bone"
## (rigid) or "skin" (an Array of bone names: weights blend smoothly along that
## chain, so a body ellipsoid bends with hips, spine and chest).
##   sphere: "size" (diameters), "pos", "rot" (degrees, YXZ), "seg" Vector2i
##   tube:   "points" (Array of Vector3), "radii" (float or Vector2(side, up)
##           per point), "ring_bones" (per point: a bone name or {name: weight}),
##           "sides", "cols" (per point, optional), "side" (reference vector for
##           the flat side of an elliptic tube), "round_start", "round_end"
##   torus:  "pos", "rot", "inner", "outer", "seg"
##   box:    "size", "pos", "rot"
## SLOTS rows: {"rough", "spec", "rim", "wrap"} or {"unshaded": true} (glints);
## vertex colours carry albedo.

static func build(bones: Array, parts: Array, slots: Array) -> Dictionary:
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	var idx := {}
	var gpos := {}
	for row in bones:
		var bd: Dictionary = row
		var bname: String = bd["name"]
		var pos: Vector3 = bd["pos"]
		var i := skel.get_bone_count()
		skel.add_bone(bname)
		idx[bname] = i
		gpos[bname] = pos
		var local := pos
		var pname: String = bd.get("parent", "")
		if pname != "":
			skel.set_bone_parent(i, int(idx[pname]))
			local = pos - (gpos[pname] as Vector3)
		skel.set_bone_rest(i, Transform3D(Basis.IDENTITY, local))
	skel.reset_bone_poses()

	var mesh := ArrayMesh.new()
	var tris := 0
	var ctx := {"idx": idx, "gpos": gpos}
	for slot in slots.size():
		var acc := _new_acc()
		for row in parts:
			var part: Dictionary = row
			if int(part.get("mat", 0)) != slot:
				continue
			match String(part.get("shape", "sphere")):
				"tube":
					_add_tube(acc, part, ctx)
				_:
					_add_prim(acc, part, ctx)
		if acc.v.is_empty():
			continue
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = acc.v
		arrays[Mesh.ARRAY_NORMAL] = acc.n
		arrays[Mesh.ARRAY_COLOR] = acc.c
		arrays[Mesh.ARRAY_BONES] = acc.b
		arrays[Mesh.ARRAY_WEIGHTS] = acc.w
		arrays[Mesh.ARRAY_INDEX] = acc.i
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		var sd: Dictionary = slots[slot]
		mesh.surface_set_material(mesh.get_surface_count() - 1, make_material(sd))
		tris += acc.i.size() / 3

	var skin := Skin.new()
	for row in bones:
		var bd: Dictionary = row
		skin.add_named_bind(String(bd["name"]), Transform3D(Basis.IDENTITY, -(bd["pos"] as Vector3)))
	var mi := MeshInstance3D.new()
	mi.name = "Body"
	mi.mesh = mesh
	mi.skin = skin
	skel.add_child(mi)
	mi.skeleton = NodePath("..")
	return {"skeleton": skel, "mesh": mi, "tris": tris, "draws": mesh.get_surface_count(), "bone": idx}


static func make_material(sd: Dictionary) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.albedo_color = Color.WHITE
	if bool(sd.get("unshaded", false)):
		# Eye glints, painted highlights: no lighting, no fog wash.
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		if "disable_fog" in m:
			m.set("disable_fog", true)
		return m
	m.roughness = float(sd.get("rough", 0.8))
	m.metallic_specular = float(sd.get("spec", 0.4))
	var rim := float(sd.get("rim", 0.0))
	if rim > 0.0:
		m.rim_enabled = true
		m.rim = rim
		m.rim_tint = 0.6
	if bool(sd.get("wrap", false)):
		m.diffuse_mode = BaseMaterial3D.DIFFUSE_LAMBERT_WRAP
	return m


const FLIP_TUBES := false


class Acc:
	extends RefCounted
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var c := PackedColorArray()
	var b := PackedInt32Array()
	var w := PackedFloat32Array()
	var i := PackedInt32Array()


static func _new_acc() -> Acc:
	return Acc.new()


static func _push(acc: Acc, v: Vector3, n: Vector3, c: Color, bw: Array) -> void:
	acc.v.append(v)
	acc.n.append(n)
	acc.c.append(c)
	for k in 4:
		if k < bw.size():
			var pair: Vector2 = bw[k]
			acc.b.append(int(pair.x))
			acc.w.append(pair.y)
		else:
			acc.b.append(0)
			acc.w.append(0.0)


## Weights of a point: rigid "bone", or smooth along a "skin" chain.
static func _weights_for(p: Vector3, part: Dictionary, ctx: Dictionary) -> Array:
	var idx: Dictionary = ctx["idx"]
	var gpos: Dictionary = ctx["gpos"]
	if part.has("skin"):
		var chain: Array = part["skin"]
		if chain.size() == 1:
			return [Vector2(float(idx[chain[0]]), 1.0)]
		var best_d := INF
		var best: Array = []
		for s in chain.size() - 1:
			var a: Vector3 = gpos[chain[s]]
			var b: Vector3 = gpos[chain[s + 1]]
			var ab := b - a
			var t := clampf((p - a).dot(ab) / maxf(ab.length_squared(), 0.000001), 0.0, 1.0)
			var d := p.distance_squared_to(a + ab * t)
			if d < best_d:
				best_d = d
				var ts := t * t * (3.0 - 2.0 * t)
				best = [Vector2(float(idx[chain[s]]), 1.0 - ts), Vector2(float(idx[chain[s + 1]]), ts)]
		return best
	return [Vector2(float(idx[String(part.get("bone", "root"))]), 1.0)]


static func _ring_weights(spec: Variant, idx: Dictionary) -> Array:
	if spec is String or spec is StringName:
		return [Vector2(float(idx[String(spec)]), 1.0)]
	var out: Array = []
	var dct: Dictionary = spec
	for k in dct.keys():
		out.append(Vector2(float(idx[String(k)]), float(dct[k])))
	return out


static func _part_xform(part: Dictionary) -> Transform3D:
	var rot: Vector3 = part.get("rot", Vector3.ZERO)
	var size: Vector3 = part.get("size", Vector3.ONE)
	var b := Basis.from_euler(Vector3(deg_to_rad(rot.x), deg_to_rad(rot.y), deg_to_rad(rot.z))) * Basis.from_scale(size)
	return Transform3D(b, part.get("pos", Vector3.ZERO))


static func _add_prim(acc: Acc, part: Dictionary, ctx: Dictionary) -> void:
	var shape: String = part.get("shape", "sphere")
	var seg: Vector2i = part.get("seg", Vector2i(10, 5))
	var prim: PrimitiveMesh
	var xf := _part_xform(part)
	match shape:
		"sphere":
			var s := SphereMesh.new()
			s.radius = 0.5
			s.height = 1.0
			s.radial_segments = seg.x
			s.rings = seg.y
			prim = s
		"torus":
			var t := TorusMesh.new()
			t.inner_radius = float(part.get("inner", 0.4))
			t.outer_radius = float(part.get("outer", 0.5))
			t.rings = seg.x
			t.ring_segments = seg.y
			prim = t
			var rot: Vector3 = part.get("rot", Vector3.ZERO)
			xf = Transform3D(Basis.from_euler(Vector3(deg_to_rad(rot.x), deg_to_rad(rot.y), deg_to_rad(rot.z))), part.get("pos", Vector3.ZERO))
		_:
			var bx := BoxMesh.new()
			prim = bx
	var arrays := prim.get_mesh_arrays()
	var pv: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var pn: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
	var pi: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
	var nb := xf.basis.inverse().transposed()
	var col: Color = part.get("col", Color.WHITE)
	var first := acc.v.size()
	var rigid: Array = []
	if not part.has("skin"):
		rigid = _weights_for(Vector3.ZERO, part, ctx)
	for k in pv.size():
		var p := xf * pv[k]
		var bw := rigid if not rigid.is_empty() else _weights_for(p, part, ctx)
		_push(acc, p, (nb * pn[k]).normalized(), col, bw)
	for k in pi.size():
		acc.i.append(first + pi[k])


## A swept tube through points, elliptic cross-section, weights per ring.
static func _add_tube(acc: Acc, part: Dictionary, ctx: Dictionary) -> void:
	var idx: Dictionary = ctx["idx"]
	var pts: Array = (part["points"] as Array).duplicate()
	var radii: Array = (part["radii"] as Array).duplicate()
	var rb: Array = (part["ring_bones"] as Array).duplicate()
	var cols: Array = (part.get("cols", []) as Array).duplicate()
	var base_col: Color = part.get("col", Color.WHITE)
	while cols.size() < pts.size():
		cols.append(base_col)
	var sides := int(part.get("sides", 8))
	var side_ref: Vector3 = part.get("side", Vector3.RIGHT)
	# Optional rounded ends: two extra rings that close the tube smoothly.
	if bool(part.get("round_end", false)):
		var n := pts.size()
		var dir: Vector3 = ((pts[n - 1] as Vector3) - (pts[n - 2] as Vector3)).normalized()
		var r := _rad(radii[n - 1])
		var rr := maxf(r.x, r.y)
		pts.append((pts[n - 1] as Vector3) + dir * rr * 0.6)
		radii.append(r * 0.8)
		rb.append(rb[n - 1])
		cols.append(cols[n - 1])
		pts.append((pts[n - 1] as Vector3) + dir * rr * 0.95)
		radii.append(r * 0.05)
		rb.append(rb[n - 1])
		cols.append(cols[n - 1])
	if bool(part.get("round_start", false)):
		var dir0: Vector3 = ((pts[0] as Vector3) - (pts[1] as Vector3)).normalized()
		var r0 := _rad(radii[0])
		var rr0 := maxf(r0.x, r0.y)
		var p0: Vector3 = pts[0]
		pts.insert(0, p0 + dir0 * rr0 * 0.6)
		radii.insert(0, r0 * 0.8)
		rb.insert(0, rb[0])
		cols.insert(0, cols[0])
		pts.insert(0, p0 + dir0 * rr0 * 0.95)
		radii.insert(0, r0 * 0.05)
		rb.insert(0, rb[0])
		cols.insert(0, cols[0])
	var n_pts := pts.size()
	var first := acc.v.size()
	for i in n_pts:
		var p: Vector3 = pts[i]
		var prev: Vector3 = pts[maxi(i - 1, 0)]
		var nxt: Vector3 = pts[mini(i + 1, n_pts - 1)]
		var t := (nxt - prev).normalized()
		var sv := (side_ref - t * t.dot(side_ref)).normalized()
		var uv := t.cross(sv).normalized()
		var r := _rad(radii[i])
		var bw := _ring_weights(rb[i], idx)
		var c: Color = cols[i]
		for s in sides:
			var a := TAU * float(s) / float(sides)
			var ca := cos(a)
			var sa := sin(a)
			var pos := p + sv * (ca * r.x) + uv * (sa * r.y)
			var nrm := (sv * (ca / maxf(r.x, 0.0001)) + uv * (sa / maxf(r.y, 0.0001))).normalized()
			_push(acc, pos, nrm, c, bw)
	var flip := FLIP_TUBES
	for i in n_pts - 1:
		for s in sides:
			var a0 := first + i * sides + s
			var a1 := first + i * sides + (s + 1) % sides
			var b0 := a0 + sides
			var b1 := a1 + sides
			if flip:
				acc.i.append(a0)
				acc.i.append(a1)
				acc.i.append(b0)
				acc.i.append(a1)
				acc.i.append(b1)
				acc.i.append(b0)
			else:
				acc.i.append(a0)
				acc.i.append(b0)
				acc.i.append(a1)
				acc.i.append(a1)
				acc.i.append(b0)
				acc.i.append(b1)


static func _rad(v: Variant) -> Vector2:
	if v is Vector2:
		return v
	return Vector2(float(v), float(v))
