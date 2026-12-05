extends Node
## THINGS SIT ON THE GROUND (step 10, WORLD lane, brief 118, steps 3 and 4), the full look only.
##
## A soft contact shadow under every foot, paw, pot and post, and light shade where walls meet the ground:
##   - MOVING: the dog (a soft oval under her body and a darker spot under each paw, read from her own bones
##     when the body has them) and every cast member (people: two feet and a body; animals: one oval), plus
##     a long soft blob away from the sun that grows as the sun gets low (evening, morning). ONE mesh,
##     rebuilt every frame: one draw call.
##   - STILL: posts, pots, bins, benches' feet and the like (every small solid that stands on the ground)
##     get their oval once, when the place is shown; and every wall gets a soft dark band on the ground along
##     its foot and a fainter one up the wall (the "light AO" of step 4). ONE mesh: one draw call.
## Both are unshaded, see-through, vertex-coloured: no light, no shadow pass. Strength by part of the day.

var look: Node = null                 # world_look.gd
var _place: Node = null
var _place_id := ""
var _dyn: MeshInstance3D = null
var _stat: MeshInstance3D = null
var _mat: StandardMaterial3D = null
var _movers: Array = []               # [node, kind]
var _rid_skip := {}                   # node -> [its collision RID] for the ground ray
var strength := 1.0                   # by part of the day (world_look sets it)
var sun_dir := Vector3(0, -1, 0)      # where the sunlight travels (world_look sets it)
var stats := {}                       # numbers for the notes: movers, statics, walls, triangles

const COL := Color(0.07, 0.055, 0.1)  # a shadow is a deep cool violet, never black
const SEG := 12

func _ready() -> void:
	name = "Ground"
	_mat = StandardMaterial3D.new()
	_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_mat.vertex_color_use_as_albedo = true
	_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_mat.disable_receive_shadows = true
	_mat.render_priority = -1             # under other see-through things (the lamps' pools, the paw signs)

func show(id: String, node: Node) -> void:
	clear()
	_place = node
	_place_id = id
	if get_tree().node_added.is_connected(_on_added):
		get_tree().node_added.disconnect(_on_added)

## Put on (the full look) or take off.
func put_on(on: bool) -> void:
	clear()
	if not on or _place == null or not is_instance_valid(_place) or not (_place is Node3D) or not _place.is_inside_tree():
		return
	_dyn = _mi("ContactShadows")
	_stat = _mi("GroundShade")
	_walk(_place)
	get_tree().node_added.connect(_on_added)
	_bake_static()

func clear() -> void:
	for m in [_dyn, _stat]:
		if m != null and is_instance_valid(m):
			if m.get_parent() != null:
				m.get_parent().remove_child(m)      # out at once: a new one of the same name is coming
			m.queue_free()
	_dyn = null
	_stat = null
	_movers.clear()
	_rid_skip.clear()
	if get_tree() and get_tree().node_added.is_connected(_on_added):
		get_tree().node_added.disconnect(_on_added)

func _mi(nm: String) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = nm
	mi.material_override = _mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.extra_cull_margin = 4.0
	_place.add_child(mi)
	return mi

# ---------------------------------------------------------------- who moves
func _kind(n: Node) -> String:
	if n is Dog:
		return "dog"
	if n is CastPerson or n is StreetPerson or n is StoryLady:
		return "person"
	if n is CastDog:
		return "dog2"
	if n is CastCat or n is StoryCat:
		return "cat"
	if n is CastSquirrel or n is CastCrow:
		return "small"
	if n.is_in_group("greetable") and n is Node3D:
		return "thing"
	return ""

func _walk(n: Node) -> void:
	var k := _kind(n)
	if k != "":
		_add_mover(n, k)
		if k != "thing":
			return
	for c in n.get_children():
		_walk(c)

func _on_added(n: Node) -> void:
	if _place == null or not is_instance_valid(_place) or not _place.is_ancestor_of(n):
		return
	var k := _kind(n)
	if k != "":
		_add_mover.call_deferred(n, k)

func _add_mover(n: Node, k: String) -> void:
	for m in _movers:
		if m[0] == n:
			return
		# a node inside one we already shade (a cat's body inside the cat)
		if is_instance_valid(m[0]) and (m[0] as Node).is_ancestor_of(n):
			return
	_movers.append([n, k])
	var skip := []
	if n is CollisionObject3D:
		skip.append((n as CollisionObject3D).get_rid())
	for c in n.find_children("*", "CollisionObject3D", true, false):
		skip.append((c as CollisionObject3D).get_rid())
	_rid_skip[n] = skip

# ---------------------------------------------------------------- every frame
var _ray_at := {}                     # node -> [x, z, ground y] (the ray is cast again only when it moved)
func _process(_dt: float) -> void:
	if _dyn == null or not is_instance_valid(_dyn) or not _dyn.is_inside_tree():
		return
	var V := PackedVector3Array()
	var C := PackedColorArray()
	var space := (_place as Node3D).get_world_3d().direct_space_state
	var sh := Vector3(sun_dir.x, 0, sun_dir.z)
	var low := 0.0                    # 0 with the sun overhead, 1 with the sun on the horizon
	if sh.length() > 0.01:
		var elev := asin(clampf(-sun_dir.y, 0.0, 1.0))
		low = clampf(1.0 - elev / deg_to_rad(55.0), 0.0, 1.0)
		sh = sh.normalized()
	var keep := []
	for m in _movers:
		var n = m[0]
		if not is_instance_valid(n):
			continue
		keep.append(m)
		var n3 := n as Node3D
		if n3 == null or not n3.is_visible_in_tree():
			continue
		var p := n3.global_position
		var gy := _ground_y(space, n3, p)
		var air := clampf((p.y - gy) / 1.2, 0.0, 1.0)      # off the ground: smaller and fainter
		var a := 0.5 * strength * (1.0 - air * 0.7)
		var fwd := -n3.global_basis.z
		fwd.y = 0.0
		fwd = fwd.normalized() if fwd.length() > 0.01 else Vector3.FORWARD
		var c := Vector3(p.x, gy + 0.02, p.z)
		match m[1]:
			"dog":
				var body = n.get("body")
				_oval(V, C, c, fwd, 0.24, 0.44, minf(a * 0.75, 0.55))
				var paws := _paws(body, n3, gy)
				for pw in paws:
					_oval(V, C, pw, fwd, 0.065, 0.08, a, 6, false)
				if low > 0.05:
					_long(V, C, c, sh, 0.2, 0.45 + 1.6 * low, a * 0.45 * low)
			"dog2":
				_oval(V, C, c, fwd, 0.18, 0.34, a * 0.85, 10, false)
				if low > 0.05:
					_long(V, C, c, sh, 0.17, 0.4 + 1.4 * low, a * 0.4 * low)
			"person":
				var side := fwd.cross(Vector3.UP)
				_oval(V, C, c, fwd, 0.26, 0.2, a * 0.6, 10, false)     # a plain fan: a crowd costs a third
				_oval(V, C, c + side * 0.1 + fwd * 0.04, fwd, 0.065, 0.12, a * 0.9, 6, false)
				_oval(V, C, c - side * 0.1 + fwd * 0.04, fwd, 0.065, 0.12, a * 0.9, 6, false)
				if low > 0.05:
					_long(V, C, c, sh, 0.22, 0.8 + 3.0 * low, a * 0.4 * low)
			"cat":
				_oval(V, C, c, fwd, 0.12, 0.24, a * 0.85, 10, false)
			"small":
				_oval(V, C, c, fwd, 0.08, 0.1, a * 0.8, 8, false)
			_:
				_oval(V, C, c, fwd, 0.18, 0.18, a * 0.6)
	_movers = keep
	stats["movers"] = _movers.size()
	stats["dyn_tris"] = V.size() / 3
	if V.is_empty():
		_dyn.mesh = null
		return
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_COLOR] = C
	var am: ArrayMesh = _dyn.mesh if _dyn.mesh is ArrayMesh else ArrayMesh.new()
	am.clear_surfaces()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	_dyn.mesh = am

func _ground_y(space: PhysicsDirectSpaceState3D, n: Node3D, p: Vector3) -> float:
	var was: Array = _ray_at.get(n, [])
	if was.size() == 3 and absf(was[0] - p.x) < 0.02 and absf(was[1] - p.z) < 0.02 and p.y >= float(was[2]) - 0.05:
		return was[2]
	var q := PhysicsRayQueryParameters3D.create(p + Vector3(0, 0.4, 0), p - Vector3(0, 4.0, 0), 0xFFFFFFFF, _rid_skip.get(n, []))
	var hit := space.intersect_ray(q)
	var gy := float(hit.position.y) if hit else p.y
	_ray_at[n] = [p.x, p.z, gy]
	return gy

## Her paws, on the ground under where her bones put them (the body of shapes); four fixed spots otherwise.
func _paws(body, n3: Node3D, gy: float) -> Array:
	var out := []
	if body != null and is_instance_valid(body) and body.has_method("bone_pose") and body is Node3D:
		var bx := (body as Node3D).global_transform
		for i in 4:
			var bp: Transform3D = body.call("bone_pose", "paw%d" % i)
			var w := bx * bp.origin
			if w.y - gy < 0.25:              # a paw in the air leaves no spot
				out.append(Vector3(w.x, gy + 0.021, w.z))
		return out
	var f := -n3.global_basis.z
	var s := n3.global_basis.x
	for o in [[0.24, 0.09], [0.24, -0.09], [-0.22, 0.09], [-0.22, -0.09]]:
		var w2: Vector3 = n3.global_position + f * float(o[0]) + s * float(o[1])
		out.append(Vector3(w2.x, gy + 0.021, w2.z))
	return out

## A soft oval: dark in the middle, clear at the rim. rx across, rz along `fwd`.
## seg: the sides; ring: an inner ring at 55 % (a soft falloff, three times the triangles) or a plain fan.
func _oval(V: PackedVector3Array, C: PackedColorArray, c: Vector3, fwd: Vector3, rx: float, rz: float, a: float, seg := SEG, ring := true) -> void:
	if a <= 0.005:
		return
	var side := Vector3(-fwd.z, 0, fwd.x)
	var cc := Color(COL, a)
	var ce := Color(COL, 0.0)
	var cm := Color(COL, a * 0.55)
	for i in seg:
		var a0 := TAU * i / seg
		var a1 := TAU * (i + 1) / seg
		var d0 := side * cos(a0) * rx + fwd * sin(a0) * rz
		var d1 := side * cos(a1) * rx + fwd * sin(a1) * rz
		if not ring:
			V.append(c); C.append(cc)
			V.append(c + d0); C.append(ce)
			V.append(c + d1); C.append(ce)
			continue
		# an inner ring at 55 %: the falloff is soft, not a cone
		V.append(c); C.append(cc)
		V.append(c + d0 * 0.55); C.append(cm)
		V.append(c + d1 * 0.55); C.append(cm)
		V.append(c + d0 * 0.55); C.append(cm)
		V.append(c + d0); C.append(ce)
		V.append(c + d1); C.append(ce)
		V.append(c + d0 * 0.55); C.append(cm)
		V.append(c + d1); C.append(ce)
		V.append(c + d1 * 0.55); C.append(cm)

## The long soft blob away from a low sun: starts under the thing, `len` metres long.
func _long(V: PackedVector3Array, C: PackedColorArray, c: Vector3, dir: Vector3, w: float, ln: float, a: float) -> void:
	_oval(V, C, c + dir * ln * 0.5, dir, w, ln * 0.5 + w * 0.5, a, 8, true)

# ---------------------------------------------------------------- the still things and the walls (baked once)
const MAX_STILL := 220
func _bake_static() -> void:
	var t0 := Time.get_ticks_usec()
	var V := PackedVector3Array()
	var C := PackedColorArray()
	var space := (_place as Node3D).get_world_3d().direct_space_state
	var n_still := 0
	var n_wall := 0
	for sb in _place.find_children("*", "StaticBody3D", true, false):
		if not (sb as Node3D).is_visible_in_tree():
			continue
		for cs in (sb as Node).get_children():
			if not (cs is CollisionShape3D) or (cs as CollisionShape3D).disabled or (cs as CollisionShape3D).shape == null:
				continue
			var shp: Shape3D = (cs as CollisionShape3D).shape
			var xf := (cs as Node3D).global_transform
			var ext := Vector3.ZERO
			if shp is BoxShape3D:
				ext = (shp as BoxShape3D).size * 0.5
			elif shp is CylinderShape3D:
				ext = Vector3((shp as CylinderShape3D).radius, (shp as CylinderShape3D).height * 0.5, (shp as CylinderShape3D).radius)
			elif shp is CapsuleShape3D:
				ext = Vector3((shp as CapsuleShape3D).radius, (shp as CapsuleShape3D).height * 0.5, (shp as CapsuleShape3D).radius)
			elif shp is SphereShape3D:
				var r := (shp as SphereShape3D).radius
				ext = Vector3(r, r, r)
			else:
				continue
			var sx := xf.basis.get_scale()
			ext *= sx
			var foot := xf.origin - xf.basis.y.normalized() * ext.y
			var up_ok := absf(xf.basis.y.normalized().y) > 0.95
			if not up_ok:
				continue
			# where is the ground under it? (a thing on a table or a roof gets no spot)
			var foot_r := maxf(ext.x, ext.z)
			var bx := xf.basis.x.normalized()
			var bz := xf.basis.z.normalized()
			bx.y = 0.0
			bz.y = 0.0
			# the ground just outside its foot (one body often holds the ground and the walls together, so
			# nothing is left out of the ray; a ray that starts inside a shape does not see that shape)
			var probe_at := foot + bx.normalized() * (ext.x + 0.12)
			var hit := space.intersect_ray(PhysicsRayQueryParameters3D.create(probe_at + Vector3(0, 0.5, 0), probe_at - Vector3(0, 0.6, 0)))
			if hit.is_empty() or absf(float(hit.position.y) - foot.y) > 0.3:
				continue
			var gy := float(hit.position.y)
			if foot_r < 0.9 and ext.y < 3.0 and n_still < MAX_STILL:
				# a post, a pot, a bin, a bench's foot: a soft oval a little wider than it
				_oval(V, C, Vector3(foot.x, gy + 0.018, foot.z), bz.normalized(), ext.x * 1.45 + 0.06, ext.z * 1.45 + 0.06, 0.42, 8, false)
				n_still += 1
			elif ext.y * 2.0 >= 0.6 and ext.y * 2.0 < 40.0 and foot_r >= 0.9 and foot_r < 60.0 and shp is BoxShape3D and n_wall < 400:
				# a wall or a house: a soft band along the foot of each side, on the ground and a little way up
				var up := minf(ext.y * 2.0, 0.55)
				for side in [[bx.normalized(), bz.normalized(), ext.x, ext.z], [bz.normalized(), bx.normalized(), ext.z, ext.x]]:
					var along: Vector3 = side[0]
					var outv: Vector3 = side[1]
					var half_len: float = side[2]
					var half_th: float = side[3]
					if half_len < 0.3:
						continue
					for sd in [1.0, -1.0]:
						var o2: Vector3 = outv * float(sd)
						var base: Vector3 = Vector3(foot.x, gy, foot.z) + o2 * half_th
						_band(V, C, base, along, o2, half_len, up)
				n_wall += 1
	stats["still"] = n_still
	stats["walls"] = n_wall
	stats["still_tris"] = V.size() / 3
	stats["bake_ms"] = snappedf((Time.get_ticks_usec() - t0) / 1000.0, 0.1)
	if V.is_empty():
		return
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_COLOR] = C
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	_stat.mesh = am
	print("ground: %s, %d still things, %d walls, %d triangles, %.1f ms" % [_place_id, n_still, n_wall, V.size() / 3, stats["bake_ms"]])

## Light shade at a wall's foot: on the ground, 0.45 m out from the wall, darkest at the wall; and up the
## wall to `up` metres, darkest at the ground. Light: it must never look dirty.
const AO := 0.2
func _band(V: PackedVector3Array, C: PackedColorArray, base: Vector3, along: Vector3, out: Vector3, half: float, up: float) -> void:
	var a0 := base - along * half
	var a1 := base + along * half
	var lift := Vector3(0, 0.016, 0)
	var o := out * 0.45
	var dark := Color(COL, AO)
	var clear := Color(COL, 0.0)
	var w0 := a0 + out * 0.008
	var w1 := a1 + out * 0.008
	for q in [[a0 + lift, a1 + lift, a1 + o + lift, a0 + o + lift], [w0 + lift, w1 + lift, w1 + Vector3(0, up, 0), w0 + Vector3(0, up, 0)]]:
		V.append(q[0]); C.append(dark)
		V.append(q[1]); C.append(dark)
		V.append(q[2]); C.append(clear)
		V.append(q[0]); C.append(dark)
		V.append(q[2]); C.append(clear)
		V.append(q[3]); C.append(clear)
