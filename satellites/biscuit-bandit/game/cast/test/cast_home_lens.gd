extends Node
## (brief 137 item 2) NOBODY IN HER LENS at second one of each of HOME's views, run headless against a
## SCRATCH copy of the TOWN lane's head with this cast over it (never committed together): TOWN's own
## `view("h:<name>")` puts the dog and the player's camera there, then one second, then every cast
## figure drawn (residents, animals, the eight passers-by) is asked `lens_trouble` from that lens:
## within a metre of the lens, between the lens and the dog, or (a person) chest or face covered.
## Also the cast's own triangles in the view's frustum (every figure's build worn now).
## Run: godot --headless --fixed-fps 60 --path <scratch proj> res://cast/test/cast_home_lens.tscn -- part=evening [views=a,b] [far=0]
var town: Node
var args := {}

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		var p := a.split("=")
		args[p[0]] = p[1] if p.size() > 1 else "1"
	var ps = load("res://town/town.tscn")
	if ps == null:
		print("RESULT ", JSON.stringify({"case": "home_lens", "pass": false, "error": "no town"}))
		get_tree().quit()
		return
	town = (ps as PackedScene).instantiate()
	town.set("test_args", {"home": "1", "test": "1", "n": "5", "budget": "400000", "part": str(args.get("part", "evening")), "extras": "8", "rounds": "1"})
	add_child(town)
	for k in 90:
		await get_tree().process_frame
	var hv: Dictionary = town.get("HOME_VIEWS")
	var names: Array = hv.keys() if not args.has("views") else str(args["views"]).split(",")
	var bad := []
	var per := {}
	var steps := 0
	for nm in names:
		town.call("view", "h:" + str(nm))
		for k in 60:
			await get_tree().process_frame
		var cam := get_viewport().get_camera_3d()
		var dog: Node3D = town.get("dog")
		var figs := _figures()
		var tri := 0
		var inview := 0
		var trouble := []
		for f in figs:
			var c: CastRig = f
			if not c.is_visible_in_tree():
				continue
			var drawn := c.global_position + c.global_basis * c.aside
			if cam != null and not cam.is_position_behind(drawn + Vector3(0, 0.5, 0)) and _in_frustum(cam, drawn):
				inview += 1
				tri += c.tris_now() if c.host == null else 0
			var why: String = c.lens_trouble(drawn, cam.global_position, dog) if cam != null else ""
			if c.host != null:
				# a passer-by is only "at rest" while stopped at a window (walking past her lens is life)
				var xe: CastExtras = c.host
				var xi := xe.figs.find(c)
				if xi < 0 or float((xe.st[xi] as Dictionary)["stop"]) <= 0.0:
					why = ""
			if why != "":
				trouble.append([str(c.get("role")) if c.get("role") != null and str(c.get("role")) != "" else str(c.name), why, snappedf(cam.global_position.distance_to(drawn), 0.1)])
			if c.aside != Vector3.ZERO:
				steps += 1
		var ex = town.find_children("*", "CastExtras", true, false)
		for x in ex:
			tri += int((x as CastExtras).tris) if (x as Node3D).is_visible_in_tree() else 0
		per[nm] = {"cast_tris": tri, "in_frustum": inview, "trouble": trouble, "figures": figs.size(), "cam": cam != null, "dog": dog != null}
		if not trouble.is_empty():
			bad.append([nm, trouble])
	print("RESULT ", JSON.stringify({"case": "home_lens", "pass": bad.is_empty(), "views": names.size(), "bad": bad, "stepped_aside": steps, "per_view": per}))
	print("DONE")
	get_tree().quit()

func _figures() -> Array:
	var out := []
	for n in get_tree().root.find_children("*", "", true, false):
		if n is CastRig and (n as CastRig).built:
			out.append(n)
	return out

func _in_frustum(cam: Camera3D, p: Vector3) -> bool:
	for pl in cam.get_frustum():
		if (pl as Plane).is_point_over(p + Vector3(0, 0.8, 0)) and (pl as Plane).distance_to(p + Vector3(0, 0.8, 0)) > 1.0:
			return false
	return true
