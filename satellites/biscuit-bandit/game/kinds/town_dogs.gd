class_name TownDogs
## What the CAST, STORY, TOWN and CITY lanes need to put dogs anywhere (the KINDS lane, step 8).
##
##   TownDogs.place(parent, kind, centre, radius := 3.0, owner_spot = null) -> TownDog
##       one town dog of a kind (DogKinds ids) living in a circle round `centre`; `owner_spot` (a
##       Vector3 or null) is where its person stands: it stays near, hides behind it, comes back to it.
##   TownDogs.VIEW_CAP (6): at most six town dogs in one view (six cheap dogs and the player's dog
##       cost about 26 draw calls and 27,000 triangles with shadows near her: see NOTES-kinds.md).
##   TownDogs.kinds_for(n, player_kind, seed) -> Array: n kinds for a place, all different, never
##       the player's own kind, so the kind she chose is never the only kind in sight.
##   TownDogs.in_view(camera, max_m := 30.0) -> int: how many town dogs the camera sees now.

const VIEW_CAP := 6

static func place(parent: Node, kind: String, centre: Vector3, radius := 3.0, owner_spot = null) -> Node3D:
	return TownDog.place(parent, kind, centre, radius, owner_spot)

static func kinds_for(n: int, player_kind: String, seed := 1, prefer: Array = []) -> Array:
	var pool: Array = []
	for k in DogKinds.KINDS:
		if k.get("body_kind", "shapes") != "shapes":
			continue
		pool.append(k["id"])
	var mine := player_kind
	if mine == "painted":
		mine = "ginger"          # the painted ginger and the ginger of shapes are one kind to the eye
	pool.erase(mine)
	var out: Array = []
	for p in prefer:
		if pool.has(p) and not out.has(p) and out.size() < n:
			out.append(p)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	while out.size() < n and out.size() < pool.size():
		var k: String = pool[rng.randi_range(0, pool.size() - 1)]
		if not out.has(k):
			out.append(k)
	return out

static func in_view(cam: Camera3D, max_m := 30.0) -> int:
	if cam == null or not cam.is_inside_tree():
		return 0
	var n := 0
	for d in cam.get_tree().get_nodes_in_group("town_dog"):
		var p: Vector3 = (d as Node3D).global_position + Vector3(0, 0.3, 0)
		if cam.global_position.distance_to(p) < max_m and not cam.is_position_behind(p):
			var s := cam.unproject_position(p)
			var vp := cam.get_viewport().get_visible_rect().size
			if s.x >= 0.0 and s.y >= 0.0 and s.x <= vp.x and s.y <= vp.y:
				n += 1
	return n
