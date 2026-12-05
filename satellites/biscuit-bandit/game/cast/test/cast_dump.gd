extends Node3D
## The CAST lane's quick look: build cast figures headless, pose them from a
## list (--poses=<json>), skin them on the CPU and write every pose's vertices,
## normals, colours and triangles to --out=<json>. test/cast-look.py draws them.
## Not part of the game: the proof pictures still come from the web build.
## A pose: {"name", "who": "cat"|"person", "coat", "role", "pose", "mood",
##          "act", "at" (seconds into the act), "ch" {...}, "speed", "frames"}

var poses_path := ""
var out_path := "/tmp/biscuit-scratch-cast/look/dump.json"

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--poses="):
			poses_path = a.substr(8)
		elif a.begins_with("--out="):
			out_path = a.substr(6)
	var poses: Array = JSON.parse_string(FileAccess.get_file_as_string(poses_path))
	var out := {"poses": []}
	for p in poses:
		var b: CastRig = CastMake.figure(p)
		add_child(b)
		var chs: Dictionary = p.get("ch", {})
		var c2 := {}
		for k in chs:
			var v = chs[k]
			c2[k] = Vector3(v[0], v[1], v[2]) if v is Array else v
		b.set_channels(c2)
		if p.has("pose"):
			b.set_pose(str(p["pose"]))
		if p.has("mood"):
			b.set_mood(str(p["mood"]))
		if p.has("friend"):
			b.call("set_friend", int(p["friend"]))
		b.speed_override = float(p.get("speed", 0.0))
		b.speed = b.speed_override
		CastRig.the_dog = null
		if p.has("dog_near"):
			# a stand-in dog standing still where the pose says: people come down to her by themselves
			var dn := Node3D.new()
			add_child(dn)
			var dd: Array = p["dog_near"]
			dn.global_position = Vector3(dd[0], dd[1], dd[2])
			dn.rotation.y = PI
			CastRig.the_dog = dn
		var n: int = int(p.get("frames", 90))
		for f in n:
			b.t += 1.0 / 60.0
			b.pose_frame(1.0 / 60.0)
		if p.has("hello"):
			# a stand-in dog where the pose says ("dog_at", [x, y, z]), facing the figure
			var dg := Node3D.new()
			add_child(dg)
			var da: Array = p.get("dog_at", [0.2, 0.0, -1.3])
			dg.global_position = Vector3(da[0], da[1], da[2])
			dg.rotation.y = PI
			if p.has("carry"):
				dg.set_meta("carrying", true)
			for i in int(p.get("hello_n", 1)):
				b.call("on_dog_hello", dg)
				if i < int(p.get("hello_n", 1)) - 1:
					for f in 9 * 60:
						b.t += 1.0 / 60.0
						b.pose_frame(1.0 / 60.0)
						if str(b.get("hello_step")) == "" and f > 30:
							break
			for f in int(float(p["hello"]) * 60.0):
				b.t += 1.0 / 60.0
				b.pose_frame(1.0 / 60.0)
		if p.has("perform"):
			# a performance played AT a stand-in dog ("dog_at", default 0.8 m in front), "at" seconds in
			var dgp := Node3D.new()
			add_child(dgp)
			var dap: Array = p.get("dog_at", [0.0, 0.0, -0.8])
			dgp.global_position = Vector3(dap[0], dap[1], dap[2])
			b.call("perform", str(p["perform"]), dgp)
			for f in int(float(p.get("at", 0.5)) * 60.0):
				b.t += 1.0 / 60.0
				b.pose_frame(1.0 / 60.0)
		if p.has("act"):
			if b is CastCrow or b is CastPerson or b is CastDog or b is CastSquirrel:
				var at = p.get("act_at", null)
				b.call("act", str(p["act"]), 0.0, Vector3(at[0], at[1], at[2]) if at is Array else null)
			else:
				b.act(str(p["act"]))
			var at: float = float(p.get("at", 0.5))
			var steps := int(at * 60.0)
			for f in steps:
				b.t += 1.0 / 60.0
				b.pose_frame(1.0 / 60.0)
		b._compute()
		var sk: Array = b.skinned()
		var V := PackedFloat32Array()
		var N := PackedFloat32Array()
		var C := PackedFloat32Array()
		for k in (sk[0] as PackedVector3Array).size():
			var v: Vector3 = sk[0][k]
			var nn: Vector3 = sk[1][k]
			V.append_array([v.x, v.y, v.z])
			N.append_array([nn.x, nn.y, nn.z])
		for c in b._C:
			C.append_array([c.r, c.g, c.b])
		out["poses"].append({"name": p.get("name", "?"), "v": Array(V), "n": Array(N), "c": Array(C), "i": Array(b._I),
			"tris": b.tris, "tri_log": b.tri_log, "h": float(p.get("h", 0.4))})
		b.queue_free()
		await get_tree().process_frame
	var f := FileAccess.open(out_path, FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	print("DUMPED ", out["poses"].size(), " to ", out_path)
	get_tree().quit()
