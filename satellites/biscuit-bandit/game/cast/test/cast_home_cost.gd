extends Node
## (brief 137) THE CAST'S OWN TRIANGLES in HOME's views, headless, on a SCRATCH copy of the TOWN lane's
## head (old cast or new): the same rounds, the same eight passers-by (seeded), the same view, the same
## second: every cast figure inside the view's frustum counted at the build it wears (the new far
## builds: tris_now(); the old cast: its `lo` build beyond 8 m from the dog), the passers-by's one mesh
## as drawn. A real shadow (a figure within 3 m of the dog) counts its triangles twice.
## Run: godot --headless --fixed-fps 60 --path <proj> res://cast/test/cast_home_cost.tscn -- part=evening views=hopscotch,green_street [secs=1,3,6]
var town: Node
var args := {}

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var p := a.split("=")
		args[p[0]] = p[1] if p.size() > 1 else "1"
	town = (load("res://town/town.tscn") as PackedScene).instantiate()
	town.set("test_args", {"home": "1", "test": "1", "n": "5", "budget": "400000", "part": str(args.get("part", "evening")), "extras": "8", "rounds": "1"})
	add_child(town)
	for k in 90:
		await get_tree().process_frame
	var names: Array = str(args.get("views", "hopscotch,green_street")).split(",")
	var secs: Array = str(args.get("secs", "1,3,6")).split(",")
	var out := {}
	for nm in names:
		town.call("view", "h:" + str(nm))
		var done := 0.0
		var row := {}
		for sc in secs:
			var want := float(sc)
			while done < want:
				await get_tree().process_frame
				done += 1.0 / 60.0
			row[str(sc) + "s"] = _count()
		out[nm] = row
	print("RESULT ", JSON.stringify({"case": "home_cost", "pass": true, "part": str(args.get("part", "evening")), "views": out}))
	print("DONE")
	get_tree().quit()

func _count() -> Dictionary:
	var cam := get_viewport().get_camera_3d()
	var tri := 0
	var people := 0
	var animals := 0
	var extras := 0
	for n in get_tree().root.find_children("*", "", true, false):
		if not (n is CastRig) or not (n as CastRig).built or not (n as Node3D).is_visible_in_tree():
			continue
		var c: CastRig = n
		if c.host != null:
			continue
		if not _in_view(cam, c.global_position):
			continue
		var t: int = c.call("tris_now") if c.has_method("tris_now") else (int(c.get("lo_tris")) if c.get("lod_far") == true and c.get("lo_tris") != null and int(c.get("lo_tris")) > 0 else c.tris)
		var real := c.mesh_inst != null and c.mesh_inst.visible and c.mesh_inst.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		tri += t * (2 if real else 1)
		if c.get("H") != null:
			people += 1
		else:
			animals += 1
	for x in get_tree().root.find_children("*", "CastExtras", true, false):
		var xe: CastExtras = x
		if not xe.is_visible_in_tree() or xe.mesh_inst == null or not xe.mesh_inst.visible:
			continue
		var any := false
		for f in xe.figs:
			if (f as Node3D).is_visible_in_tree() and _in_view(cam, (f as Node3D).global_position):
				any = true
				extras += 1
		if any:
			tri += xe.tris
	return {"cast_tris": tri, "people": people, "animals": animals, "extras_in_view": extras}

func _in_view(cam: Camera3D, p: Vector3) -> bool:
	var q := p + Vector3(0, 0.8, 0)
	if cam.is_position_behind(q):
		return false
	for pl in cam.get_frustum():
		if (pl as Plane).distance_to(q) > 1.0:
			return false
	return true
