extends Node
## Headless proofs for the WORLD lane (step 9). Started from the world scene's command line:
##   --facing=street,town,...   at second one in each place: which way she faces against the lens, where
##                              her head is (nearer the lens or farther), then the stick held forward for
##                              one second and the same again. One line "FACING {json}" a place.
## The player's dog is the one the follow camera chases (a place may hold other dogs).
## Her forward is `dog.forward()` (the node's -Z, the way she walks); the lens's is the active camera's -Z.
## Her head is the body contract's `head` node: on the body of shapes the skinned mesh follows it, so
## "head farther from the lens than her middle" is what a player sees as "the back of her head".

var world: Node

func facing(ids: PackedStringArray) -> void:
	for id in ids:
		world.call("_switch", id)
		for i in 60:
			await get_tree().physics_frame
		var a := measure()
		var row := {"place": id, "second_one": a}
		var pl: Node = world.get("place")
		if pl != null and pl.has_method("faces"):
			row["faces"] = pl.call("faces")
		if a.has("error"):
			print("FACING " + JSON.stringify(row))
			continue
		Input.action_press("move_forward", 1.0)
		for i in 60:
			await get_tree().physics_frame
		Input.action_release("move_forward")
		var b := measure()
		row["after_push"] = b
		if not b.has("error"):
			var mv := Vector3(b["pos"][0] - a["pos"][0], 0, b["pos"][2] - a["pos"][2])
			var cf := Vector3(a["cam_fwd"][0], 0, a["cam_fwd"][2])
			row["moved_m"] = snappedf(mv.length(), 0.01)
			row["moved_away"] = snappedf(mv.normalized().dot(cf) if mv.length() > 0.05 else 0.0, 0.01)
			row["depth_gain_m"] = snappedf(float(b["depth"]) - float(a["depth"]), 0.01)
		print("FACING " + JSON.stringify(row))
		for i in 6:
			await get_tree().physics_frame
	get_tree().quit()

## --portrait=corner:x:z:heading;x:z:heading  her still for eight seconds at each spot: does the chase
## camera's portrait drift happen, and is the lens ever on the far side of a solid from her head?
func portrait(id: String, spots: Array) -> void:
	world.call("_switch", id)
	# brief 119: the DOG lane's lens rests behind her and drifts to her face only after FRONT_AFTER (8 s) still in a
	# place older than PLACE_CALM (20 s): the place is let settle first (it was 30 frames when the drift came at 5 s)
	var calm := 30
	var fc = get_viewport().get_camera_3d()
	if fc != null and fc.get_script() != null:
		var cm: Dictionary = (fc.get_script() as Script).get_script_constant_map()
		if cm.has("PLACE_CALM"):
			calm = int(ceil(float(cm["PLACE_CALM"]) * 60.0)) + 30
	for i in calm:
		await get_tree().physics_frame
	var it = world.get("place").get("intro")
	if it != null and is_instance_valid(it):
		it.call("finish")
	for sp in spots:
		var cam := get_viewport().get_camera_3d()
		var dog := player_dog(cam)
		dog.global_position = Vector3(sp[0], 0.05, sp[1])
		dog.set("heading", float(sp[2]))
		dog.rotation.y = float(sp[2])
		dog.set("velocity", Vector3.ZERO)
		if "cam_yaw" in cam:
			cam.set("cam_yaw", float(sp[2]) + (float(sp[3]) if sp.size() > 3 else 0.0))
			cam.set("idle_t", 0.0)
			cam.set("front_w", 0.0)
			cam.call("snap")
		var held0 := int(world.get("portrait_held"))
		var fw_max := 0.0
		var blocked := 0
		var hold := 480
		if cam.get_script() != null and (cam.get_script() as Script).get_script_constant_map().has("FRONT_AFTER"):
			hold = int(ceil(float((cam.get_script() as Script).get_script_constant_map()["FRONT_AFTER"]) * 60.0)) + 240
		for i in hold:
			await get_tree().physics_frame
			cam = get_viewport().get_camera_3d()
			fw_max = maxf(fw_max, float(cam.get("front_w")) if "front_w" in cam else 0.0)
			var head := dog.global_position + Vector3(0, 0.45, 0)
			var q := PhysicsRayQueryParameters3D.create(head, cam.global_position, 0xFFFFFFFF, [(dog as CollisionObject3D).get_rid()])
			if not dog.get_world_3d().direct_space_state.intersect_ray(q).is_empty():
				blocked += 1
		print("PORTRAIT " + JSON.stringify({"place": id, "spot": sp, "front_w_max": snappedf(fw_max, 0.01),
			"held": int(world.get("portrait_held")) - held0, "frames_lens_behind_a_solid": blocked,
			"cam": [snappedf(cam.global_position.x, 0.01), snappedf(cam.global_position.y, 0.01), snappedf(cam.global_position.z, 0.01)]}))
	get_tree().quit()

## The player's dog: the one the active camera follows, else the one any follow camera in the place follows.
func player_dog(cam: Camera3D) -> Node3D:
	if cam != null and "dog" in cam and cam.get("dog") is Node3D:
		return cam.get("dog")
	var p: Node = world.get("place")
	if p != null:
		var d = p.get("dog")
		if d is Node3D:
			return d
		for c in p.find_children("*", "Camera3D", true, false):
			if "cam_yaw" in c and c.get("dog") is Node3D:
				return c.get("dog")
	return null

func measure(screen := false) -> Dictionary:
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		return {"error": "no camera"}
	var dog := player_dog(cam)
	if dog == null or not dog.has_method("forward"):
		return {"error": "no dog", "cam": str(cam.get_path())}
	var cf3 := -cam.global_basis.z
	var cf := Vector3(cf3.x, 0, cf3.z).normalized()
	var df: Vector3 = dog.call("forward")
	df = Vector3(df.x, 0, df.z).normalized()
	var body = dog.get("body")
	var head_p: Vector3 = dog.global_position
	var head_ok := false
	if body != null and body.get("head") is Node3D:
		head_p = (body.get("head") as Node3D).global_position
		head_ok = true
	var mid := dog.global_position + Vector3(0, head_p.y - dog.global_position.y, 0)
	var head_off := Vector3(head_p.x - dog.global_position.x, 0, head_p.z - dog.global_position.z)
	var depth := (dog.global_position - cam.global_position).dot(cf3)
	var scr := {}
	if screen:
		var vp := get_viewport().get_visible_rect().size
		var up := Vector3(0, 0.45, 0)
		var pts := {"mid": dog.global_position + up, "nose": dog.global_position + up + df * 0.9,
			"head": head_p, "tail": dog.global_position + up - df * 0.6}
		for k in pts:
			var w: Vector3 = pts[k]
			scr[k] = null if cam.is_position_behind(w) else [snappedf(cam.unproject_position(w).x, 0.1), snappedf(cam.unproject_position(w).y, 0.1)]
		scr["vp"] = [vp.x, vp.y]
	return {"screen": scr, "cam": str(cam.name), "follow": "cam_yaw" in cam, "dot": snappedf(df.dot(cf), 0.001),
		"head_dot": snappedf(head_off.normalized().dot(cf) if head_off.length() > 0.01 else 0.0, 0.001),
		"head_farther_m": snappedf((head_p - cam.global_position).dot(cf3) - (mid - cam.global_position).dot(cf3), 0.001),
		"head_ok": head_ok, "depth": snappedf(depth, 0.01),
		"pos": [snappedf(dog.global_position.x, 0.01), snappedf(dog.global_position.y, 0.01), snappedf(dog.global_position.z, 0.01)],
		"cam_fwd": [snappedf(cf3.x, 0.001), snappedf(cf3.y, 0.001), snappedf(cf3.z, 0.001)],
		"heading": snappedf(float(dog.get("heading")), 0.001),
		"cam_yaw": snappedf(float(cam.get("cam_yaw")), 0.001) if "cam_yaw" in cam else null,
		"front_w": snappedf(float(cam.get("front_w")), 0.01) if "front_w" in cam else null}
