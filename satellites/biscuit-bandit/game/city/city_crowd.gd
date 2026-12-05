class_name CityCrowd
extends CastExtras
## A pavement's crowd (CITY lane): the CAST lane's extras (CastExtras: cheap people
## merged into ONE skinned mesh, 1 draw call plus 1 for their blob shadows), with
## looks of the city's own (so the two pavements do not wear the same six people)
## and starting places spread so that a fresh page shows some of them at once.
## The walking, the stopping at windows, the heads turning to her within 8 m and
## the hello are all the CAST lane's (`CastExtras._place`, `CastPerson.on_dog_hello`).
## Only `_make` is copied here, to take `looks` and `starts` (asked of the CAST lane:
## a `looks` argument to `setup`, so this copy can go).

var looks: Array = []            # specs (dictionaries); empty: the cast's six
var starts: Array = []           # [d along the path, dir] per extra; empty: random
var side_k := 0.4                # how far off the path's line they walk (the cast's is 0.9)

func _make() -> void:
	var src: Array = looks if not looks.is_empty() else LOOKS
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	var BI := PackedInt32Array()
	var BW := PackedFloat32Array()
	var I := PackedInt32Array()
	for k in count:
		var sp: Dictionary = (src[k % src.size()] as Dictionary).duplicate()
		sp["lod"] = 1
		var f := CastPerson.new(sp)
		f.host = self
		f.host_off = bones
		f.name = "Extra%d" % k
		f.wants_items = false
		f.pose_every = 2
		add_child(f)
		f.make()
		var base := V.size()
		V.append_array(f._V)
		N.append_array(f._N)
		C.append_array(f._C)
		for b in f._BI:
			BI.append(b + bones)
		BW.append_array(f._BW)
		for ix in f._I:
			I.append(ix + base)
		bones += f._parent.size()
		tris += f.tris
		figs.append(f)
	for k in count:
		var pr := _pair_of(k)
		var e := {"d": _rng.randf_range(0.0, _len), "dir": 1.0 if _rng.randf() < 0.5 else -1.0, "v": _rng.randf_range(0.95, 1.3),
			"side": _rng.randf_range(-side_k, side_k), "stop": 0.0, "win": -1, "cool": _rng.randf_range(0.0, 6.0), "yaw": 0.0, "chat": _rng.randf_range(2.0, 8.0)}
		if k < starts.size():
			e["d"] = clampf(float(starts[k][0]), 0.0, _len)
			e["dir"] = float(starts[k][1])
		if pr >= 0 and pr < k:
			var o: Dictionary = st[pr]
			e["d"] = o["d"]
			e["dir"] = o["dir"]
			e["v"] = o["v"]
			e["side"] = float(o["side"]) + 0.62
		st.append(e)
	var am := ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = V
	arrays[Mesh.ARRAY_NORMAL] = N
	arrays[Mesh.ARRAY_COLOR] = C
	arrays[Mesh.ARRAY_BONES] = BI
	arrays[Mesh.ARRAY_WEIGHTS] = BW
	arrays[Mesh.ARRAY_INDEX] = I
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	am.surface_set_material(0, (figs[0] as CastRig)._material())
	_skel = RenderingServer.skeleton_create()
	RenderingServer.skeleton_allocate_data(_skel, bones)
	for f in figs:
		(f as CastRig).host_skel = _skel
	mesh_inst = MeshInstance3D.new()
	mesh_inst.name = "ExtrasMesh"
	mesh_inst.mesh = am
	mesh_inst.skeleton = NodePath("")
	var lo := Vector3(INF, INF, INF)
	var hi := Vector3(-INF, -INF, -INF)
	for q in path:
		var l: Vector3 = to_local(q)
		lo = lo.min(l)
		hi = hi.max(l)
	mesh_inst.custom_aabb = AABB(lo - Vector3(3, 1, 3), (hi - lo) + Vector3(6, 4, 6))
	mesh_inst.tree_entered.connect(_attach)
	add_child(mesh_inst)
	_attach()
	blobs = MultiMeshInstance3D.new()
	blobs.name = "ExtrasBlobs"
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = (figs[0] as CastRig)._blob_mesh()
	mm.instance_count = count
	blobs.multimesh = mm
	blobs.material_override = (figs[0] as CastRig)._blob_mat()
	blobs.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	blobs.custom_aabb = mesh_inst.custom_aabb
	add_child(blobs)
	set_shadow(shadow)
	_place(0.0)

## How many of them stand inside a camera's view, nearer than `far` and not behind a wall.
func seen_by(cam: Camera3D, far := 60.0, space: PhysicsDirectSpaceState3D = null, mask := 0) -> int:
	var n := 0
	for f in figs:
		var head := (f as Node3D).global_position + Vector3(0, 1.5, 0)
		if not cam.is_position_in_frustum(head) or cam.global_position.distance_to(head) > far:
			continue
		if space != null:
			var q := PhysicsRayQueryParameters3D.create(cam.global_position, head, mask)
			if not space.intersect_ray(q).is_empty():
				continue
		n += 1
	return n
