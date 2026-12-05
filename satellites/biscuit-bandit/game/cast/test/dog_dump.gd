extends SceneTree
## The CAST lane's quick look at the scruffy dog (the dog's body worn with other
## numbers): pose it standing, then write its skinned mesh for test/cast-look.py.
func _init() -> void:
	var out := {"poses": []}
	for nm in ["scruffy", "hero"]:
		var b: Node3D = load("res://cast/scruffy_dog.gd" if nm == "scruffy" else "res://scripts/dog_body.gd").new()
		root.add_child(b)
		await process_frame
		for f in 60:
			b.set_channels({"tail_wag": 0.5, "tail_height": 0.5})
			b.animate(1.0 / 60.0, 0.0, 0.7, false, false, false)
		b._copy_to_bones()
		var M := []
		for i in b._G.size():
			M.append(b._G[i] * b._rest_inv[i])
		var V := []
		var N := []
		var C := []
		var sc: Vector3 = b.scale
		for k in b._V.size():
			var v := Vector3.ZERO
			var nn := Vector3.ZERO
			for q in 4:
				var w: float = b._BW[k * 4 + q]
				if w <= 0.0:
					continue
				var m: Transform3D = M[b._BI[k * 4 + q]]
				v += (m * b._V[k]) * w
				nn += (m.basis * b._N[k]) * w
			v *= sc
			nn = nn.normalized()
			V.append_array([v.x, v.y, v.z]); N.append_array([nn.x, nn.y, nn.z])
			var c: Color = b._C[k]
			C.append_array([c.r, c.g, c.b])
		out["poses"].append({"name": nm, "v": V, "n": N, "c": C, "i": Array(b._I), "tris": b.tris, "tri_log": b._tri_log, "h": 0.5})
		b.queue_free()
	var f := FileAccess.open("/tmp/biscuit-scratch-cast/look/dogdump.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	print("DUMPED dogs")
	quit()
