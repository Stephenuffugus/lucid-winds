class_name HomeGeo
extends TownGeo
## HOME's baker: as the town's (one mesh per group), with one rule for the
## budget (the book, 2.3): every SMALL thing (no side longer than 1.5 m: a
## bin, a bench, a pot, a step, a lamp's head) goes into its spot's detail
## mesh ("<spot>_fine"), which casts no sun shadow and is not drawn from
## further than FINE_FAR. A spot's houses, walls, roofs and trees stay in its
## main mesh: they are the screens and the shadows.

const FINE_FAR := 16.0          # (step 10, "Home fits": 22 -> 16, in 8 m pieces: a 0.5 m pot at 16 m is a few pixels)
const CELL_M := 24.0             # a spot's meshes are cut in 24 m pieces: a 70 m street was drawn whole in the
                                 # shadow pass, and its detail range was judged from its middle

func _chunk(group: String, at: Vector3) -> Array:
	if group == "ground" or group == "far" or group == "ring":
		return super(group, at)
	var key := "%s|%d|%d" % [group, floori(at.x / CELL_M), floori(at.z / CELL_M)]
	if not chunks.has(key):
		chunks[key] = [PackedVector3Array(), PackedVector3Array(), PackedColorArray(), PackedInt32Array(), group]
	return chunks[key]

func _add(arrays: Array, xf: Transform3D, col: Color, group: String) -> void:
	if group != "ground" and group != "far" and group != "ring" and not group.ends_with("_fine") and not group.ends_with("_ns"):
		var m := maxf(xf.basis.x.length(), maxf(xf.basis.y.length(), xf.basis.z.length()))
		if m < 0.75:
			group += "_fine"
	super(arrays, xf, col, group)

## Cut a baked mesh again into `cell` m pieces by where each triangle sits (x, z in the mesh's own space; and,
## with split_y, what is above that height apart from what is below: a hedge hides the low half): the
## same triangles, colours and settings; pieces under `min_tris` go together into one "rest" piece. Returns
## the pieces (the mesh itself when there is nothing to cut), in the tree where the mesh was; the mesh is freed.
## (Step 10, "Home fits": a mesh is drawn whole when any corner of it is in view or in the sun's shadow reach.)
static func resplit(mi: MeshInstance3D, cell: float, min_tris: int, split_y := INF) -> Array[MeshInstance3D]:
	var am := mi.mesh as ArrayMesh
	if am == null or am.get_surface_count() != 1:
		return [mi]
	var arr := am.surface_get_arrays(0)
	var V: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var N: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	var C: PackedColorArray = arr[Mesh.ARRAY_COLOR]
	var I: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
	if I.is_empty() or C.is_empty():
		return [mi]
	# one pass, no dictionaries per vertex (the load on a phone): a vertex belongs to the first piece that
	# uses it; a triangle of another piece that shares it (a box across a cut) takes a copy
	var buckets := {}
	var vb := PackedInt32Array()
	vb.resize(V.size())
	vb.fill(-1)
	var vn := PackedInt32Array()
	vn.resize(V.size())
	var lists: Array = []
	for t in range(0, I.size(), 3):
		var i0 := I[t]
		var i1 := I[t + 1]
		var i2 := I[t + 2]
		var c := (V[i0] + V[i1] + V[i2]) / 3.0
		var key := Vector3i(floori(c.x / cell), floori(c.z / cell), 1 if c.y > split_y else 0)
		var bid: int = buckets.get(key, -1)
		if bid < 0:
			bid = lists.size()
			buckets[key] = bid
			lists.append([PackedVector3Array(), PackedVector3Array(), PackedColorArray(), PackedInt32Array()])
		var b: Array = lists[bid]
		for vi in [i0, i1, i2]:
			if vb[vi] == bid:
				b[3].append(vn[vi])
				continue
			var ni: int = (b[0] as PackedVector3Array).size()
			b[0].append(V[vi])
			b[1].append(N[vi])
			b[2].append(C[vi])
			b[3].append(ni)
			if vb[vi] < 0:
				vb[vi] = bid
				vn[vi] = ni
	for key in buckets:
		buckets[key] = lists[buckets[key]]
	var rest := [PackedVector3Array(), PackedVector3Array(), PackedColorArray(), PackedInt32Array()]
	var keep := {}
	for key in buckets:
		var b: Array = buckets[key]
		if (b[3] as PackedInt32Array).size() / 3 >= min_tris:
			keep[key] = b
			continue
		var base: int = (rest[0] as PackedVector3Array).size()
		rest[0].append_array(b[0])
		rest[1].append_array(b[1])
		rest[2].append_array(b[2])
		for k in (b[3] as PackedInt32Array):
			rest[3].append(base + k)
	if not (rest[3] as PackedInt32Array).is_empty():
		keep[Vector3i(999, 999, 0)] = rest
	if keep.size() <= 1:
		return [mi]
	var out: Array[MeshInstance3D] = []
	var parent := mi.get_parent()
	for key in keep:
		var b: Array = keep[key]
		var a2 := []
		a2.resize(Mesh.ARRAY_MAX)
		a2[Mesh.ARRAY_VERTEX] = b[0]
		a2[Mesh.ARRAY_NORMAL] = b[1]
		a2[Mesh.ARRAY_COLOR] = b[2]
		a2[Mesh.ARRAY_INDEX] = b[3]
		var m2 := ArrayMesh.new()
		m2.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a2)
		var p := MeshInstance3D.new()
		p.mesh = m2
		p.material_override = mi.material_override
		p.cast_shadow = mi.cast_shadow
		p.visibility_range_end = mi.visibility_range_end
		p.name = "%s_p%d_%d%s" % [str(mi.name), key.x, key.y, "_hi" if key.z == 1 else ""]
		if parent:
			parent.add_child(p)
		p.transform = mi.transform
		out.append(p)
	if parent:
		parent.remove_child(mi)
	mi.queue_free()
	return out
