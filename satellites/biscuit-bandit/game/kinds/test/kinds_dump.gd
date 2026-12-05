extends Node
## The KINDS lane's quick look (no browser): poses bodies of kinds headless and writes
## their skinned meshes as JSON for test/kinds-look.py.
##   godot --headless --path <proj> res://kinds/test/kinds_dump.tscn -- --spec=SPEC.json --out=OUT.json
## SPEC: [{"key", "id", "cheap", "speed", "frames", "sit", "ch": {channels}, "phase"}]

const KB := preload("res://kinds/kind_body.gd")

func _ready() -> void:
	var spec_path := ""
	var out_path := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--spec="):
			spec_path = a.substr(7)
		elif a.begins_with("--out="):
			out_path = a.substr(6)
	var spec = JSON.parse_string(FileAccess.get_file_as_string(spec_path))
	var out := {}
	for s in spec:
		var b: Node3D = KB.make_dog(String(s["id"]), bool(s.get("cheap", false)))
		var holder := Node3D.new()
		add_child(holder)
		holder.add_child(b)
		await get_tree().process_frame
		if not b.has_method("bone_pose") or b.get("_V") == null:
			out[String(s["key"])] = {"error": "not a body of shapes"}
			holder.queue_free()
			continue
		var frames := int(s.get("frames", 30))
		var sp := float(s.get("speed", 0.0))
		var chn: Dictionary = s.get("ch", {})
		for f in frames:
			b.set_channels(chn)
			b.animate(1.0 / 60.0, sp, float(s.get("pleased", 0.5)), bool(s.get("sit", false)), false, false)
		if s.has("phase"):
			# step on to a given place in the stride
			var want := float(s["phase"])
			var guard := 0
			while absf(fposmod(b.phase - want + 0.5, 1.0) - 0.5) > 0.03 and guard < 600:
				b.set_channels(chn)
				b.animate(1.0 / 60.0, sp, float(s.get("pleased", 0.5)), bool(s.get("sit", false)), false, false)
				guard += 1
		out[String(s["key"])] = _skin(b, bool(s.get("head_only", false)))
		holder.queue_free()
	var f := FileAccess.open(out_path, FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	print("DUMPED ", out.size())
	get_tree().quit()

## head_only: keep only the triangles whose corners all hang from the head or a bone under it
## (eyes, brows, ears, jaw, tongue): the face grid, with the body hidden.
func _skin(b: Node3D, head_only := false) -> Dictionary:
	var hd := {}
	if head_only:
		var hb: int = b.B["head"]
		hd[int(b.B["neck"])] = true
		for i in b._parent.size():
			var j: int = i
			while j >= 0:
				if j == hb:
					hd[i] = true
					break
				j = int(b._parent[j])
	var M := []
	for i in b._G.size():
		M.append(b._G[i] * b._rest_inv[i])
	var V := PackedFloat32Array()
	var N := PackedFloat32Array()
	var C := PackedFloat32Array()
	for k in b._V.size():
		var bi: int = b._BI[k * 4]
		var w0: float = b._BW[k * 4]
		var m0: Transform3D = M[bi]
		var p: Vector3 = m0 * b._V[k] * w0
		var n: Vector3 = (m0.basis * b._N[k]) * w0
		if w0 < 1.0:
			var m1: Transform3D = M[b._BI[k * 4 + 1]]
			p += m1 * b._V[k] * (1.0 - w0)
			n += (m1.basis * b._N[k]) * (1.0 - w0)
		n = n.normalized()
		V.append_array([snappedf(p.x, 0.0001), snappedf(p.y, 0.0001), snappedf(p.z, 0.0001)])
		N.append_array([snappedf(n.x, 0.001), snappedf(n.y, 0.001), snappedf(n.z, 0.001)])
		var c: Color = b._C[k]
		C.append_array([snappedf(c.r, 0.001), snappedf(c.g, 0.001), snappedf(c.b, 0.001)])
	var I: PackedInt32Array = b._I
	if head_only:
		var keep := PackedInt32Array()
		for t in range(0, I.size(), 3):
			if hd.has(b._BI[I[t] * 4]) and hd.has(b._BI[I[t + 1] * 4]) and hd.has(b._BI[I[t + 2] * 4]):
				keep.append_array([I[t], I[t + 1], I[t + 2]])
		I = keep
	# brief 133: which vertices are an eye's bead (1) or its catch-light (2), and the face's width (m)
	var T := PackedByteArray()
	T.resize(b._V.size())
	T.fill(0)
	var et = b.get("eye_tag")
	if et != null:
		for row in et:
			for k in range(int(row[0]), int(row[1])):
				T[k] = 1
			for k in range(int(row[1]), int(row[2])):
				T[k] = 2
	var szv: float = b.get("sz") if b.get("sz") != null else 1.0
	var hr: Vector3 = (b.G.get("HR", Vector3(0.138, 0.125, 0.13)) as Vector3) if b.get("G") != null else Vector3(0.138, 0.125, 0.13)
	return {"v": V, "n": N, "c": C, "i": I, "t": Array(T), "tris": b.tris, "size": szv, "face_w": 2.0 * hr.x * szv,
		"eye_r": (b.eye_place(1.0)[2] as float) * szv if b.has_method("eye_place") else 0.0,
		"face": b.K.get("face", {}) if b.get("K") != null else {},
		"head_c": [b._G[b.B["head"]].origin.x, b._G[b.B["head"]].origin.y, b._G[b.B["head"]].origin.z], "head_r": [hr.x * szv, hr.y * szv, hr.z * szv]}
