extends Node3D
## The dog lane's quick look: build the body of shapes headless, pose it from a
## list (test/dogpose.json, given by --poses=<file>), skin it on the CPU and write
## every pose's vertices, normals and colours to --out=<file> (JSON). A small
## numpy renderer (tools/dog-look.py) draws them at any angle in a second, so a
## change to the shapes can be looked at without the shared browser lock.
## Not part of the game: the proof pictures still come from the web build.

var poses_path := ""
var out_path := "/tmp/biscuit-scratch/look/dump.json"

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--poses="):
			poses_path = a.substr(8)
		elif a.begins_with("--out="):
			out_path = a.substr(6)
	var poses: Array = JSON.parse_string(FileAccess.get_file_as_string(poses_path))
	var out := {"poses": []}
	for p in poses:
		var b: Node3D = load("res://scripts/dog_body.gd").new()
		b.name = "Body"
		add_child(b)
		await get_tree().process_frame
		var it: Item = null
		if p.has("carry"):
			it = Item.new()
			it.setup(str(p["carry"]), Transform3D(), Transform3D())
			add_child(it)
			await get_tree().process_frame
			it.on_grabbed(b, b.mouth)
		var chs: Dictionary = p.get("ch", {})
		var c2 := {}
		for k in chs:
			var v = chs[k]
			c2[k] = Vector3(v[0], v[1], v[2]) if v is Array else v
		var n: int = int(p.get("frames", 60))
		var spd: float = float(p.get("speed", 0.0))
		for f in n:
			b.set_channels(c2)
			b.heavy = float(p.get("heavy", 0.0))
			b.jaw_open = float(p.get("jaw", 0.0))
			b.animate(1.0 / 60.0, spd, float(p.get("pleased", 0.5)), bool(p.get("sit", false)), bool(p.get("air", false)), bool(p.get("guilty", false)))
		var at: float = float(p.get("phase", -1.0))
		if at >= 0.0:
			b.phase = at
			b.set_channels(c2)
			b.animate(0.0001, spd, float(p.get("pleased", 0.5)), bool(p.get("sit", false)), bool(p.get("air", false)), bool(p.get("guilty", false)))
		var M: Array[Transform3D] = []
		for i in b._G.size():
			M.append(b._G[i] * b._rest_inv[i])
		var V := PackedFloat32Array()
		var N := PackedFloat32Array()
		for k in b._V.size():
			# blended like the GPU: up to four bones and their weights
			var v := Vector3.ZERO
			var nn := Vector3.ZERO
			for q in 4:
				var wq: float = b._BW[k * 4 + q]
				if wq <= 0.0:
					continue
				var m: Transform3D = M[b._BI[k * 4 + q]]
				v += (m * b._V[k]) * wq
				nn += (m.basis * b._N[k]) * wq
			nn = nn.normalized()
			V.append_array([v.x, v.y, v.z])
			N.append_array([nn.x, nn.y, nn.z])
		var mouth: Vector3 = b.global_transform.affine_inverse() * b.mouth.global_position
		var pe := {"name": p.get("name", "?"), "v": Array(V), "n": Array(N), "mouth": [mouth.x, mouth.y, mouth.z]}
		if p.has("table"):
			pe["table"] = p["table"]
		if it:
			pe["extra"] = _meshes(b.mouth, b.global_transform.affine_inverse())
			it.queue_free()
		if out["poses"].is_empty():
			var C := PackedFloat32Array()
			for c in b._C:
				C.append_array([c.r, c.g, c.b])
			out["c"] = Array(C)
			out["i"] = Array(b._I)
			out["tris"] = b.tris
			out["tri_log"] = b.get("_tri_log")
		out["poses"].append(pe)
		b.queue_free()
		await get_tree().process_frame
	_write(out)

## Every mesh under n, in the body's frame: [{v, n, c, i}] with the material's colour.
func _meshes(n: Node, inv: Transform3D) -> Array:
	var res := []
	for mi in n.find_children("*", "MeshInstance3D", true, false):
		var m: Mesh = (mi as MeshInstance3D).mesh
		if m == null:
			continue
		var xf: Transform3D = inv * (mi as MeshInstance3D).global_transform
		for si in m.get_surface_count():
			var arr := m.surface_get_arrays(si)
			var mat = (mi as MeshInstance3D).material_override
			if mat == null:
				mat = m.surface_get_material(si)
			var col := Color(0.8, 0.8, 0.8)
			if mat is StandardMaterial3D:
				col = (mat as StandardMaterial3D).albedo_color
			var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
			var ns: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
			var cs = arr[Mesh.ARRAY_COLOR]
			var V := []
			var N := []
			var C := []
			for k in vs.size():
				var v: Vector3 = xf * vs[k]
				var nn: Vector3 = (xf.basis * ns[k]).normalized()
				V.append_array([v.x, v.y, v.z])
				N.append_array([nn.x, nn.y, nn.z])
				var c: Color = col
				if cs is PackedColorArray and (cs as PackedColorArray).size() == vs.size():
					c = (cs as PackedColorArray)[k] * col
				C.append_array([c.r, c.g, c.b])
			var I = arr[Mesh.ARRAY_INDEX]
			if I == null or (I as PackedInt32Array).is_empty():
				I = PackedInt32Array(range(vs.size()))
			res.append({"v": V, "n": N, "c": C, "i": Array(I)})
	return res

func _write(out: Dictionary) -> void:
	var fa := FileAccess.open(out_path, FileAccess.WRITE)
	fa.store_string(JSON.stringify(out))
	fa.close()
	print("DUMPED ", out["poses"].size(), " poses, tris ", out.get("tris", 0), " -> ", out_path)
	get_tree().quit()
