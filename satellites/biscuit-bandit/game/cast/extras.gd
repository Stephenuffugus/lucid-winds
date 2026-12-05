class_name CastExtras
extends Node3D
## EXTRAS (CAST lane; the owner, 5 Dec: "give it more like the extras"): cheap
## passers-by, about 800 triangles each in six looks, who walk through a place
## alone or in twos, stop to look in a window, and turn their heads to the dog.
## They are counted APART from the book's cap (four people and three animals near
## her). Batching: every extra is a CastPerson on the cheap build ("lod": 1) with
## no mesh of its own; all of them are merged into ONE skinned mesh on one
## skeleton, so eight extras are 1 draw call, plus 1 for their soft blob shadows
## (one MultiMesh of 12-triangle discs), or with set_shadow("real") the crowd
## drawn once more into the shadow map instead.
##
## Use: var x := CastExtras.new(); x.setup(path, windows, 8); parent.add_child(x)
##   path: Array of Vector3 (world) through the place; they walk it end to end and back.
##   windows: Array of [Vector3 a point on or near the path, Vector3 what they look at].
## Each extra is a child node named "Extra<n>" and is greetable (a pat and a smile;
## the crowd holds them still while they answer).

const LOOKS := [
	# a tall man in a long grey coat and a flat cap
	{"lod": 1, "height": 1.86, "build": 0.25, "frame": 0.8, "skin": Color(0.3, 0.19, 0.13), "hair": Color(0.06, 0.05, 0.05), "hair_style": "short",
		"top": Color(0.45, 0.47, 0.5), "top_kind": "jacket", "collar": Color(0.3, 0.3, 0.33), "bottom": Color(0.18, 0.19, 0.22),
		"shoes": Color(0.12, 0.1, 0.09), "hat": "flatcap", "hat_col": Color(0.32, 0.3, 0.28)},
	# a woman with a shopping bag, auburn bob, a green cardigan over cream, a brown skirt
	{"lod": 1, "height": 1.66, "build": 0.35, "frame": 0.3, "bust": 0.4, "skin": Color(0.96, 0.82, 0.72), "hair": Color(0.55, 0.25, 0.14), "hair_style": "bob",
		"top": Color(0.32, 0.5, 0.38), "top_kind": "cardigan", "bottom": Color(0.45, 0.32, 0.22), "bottom_kind": "skirt",
		"legs_col": Color(0.3, 0.26, 0.26), "shoes": Color(0.3, 0.16, 0.12), "bag": "handbag", "bag_col": Color(0.7, 0.55, 0.3)},
	# a young man, a blue top and jeans, a satchel
	{"lod": 1, "height": 1.78, "build": 0.15, "frame": 0.6, "skin": Color(0.8, 0.6, 0.45), "hair": Color(0.08, 0.06, 0.05), "hair_style": "short",
		"top": Color(0.2, 0.36, 0.62), "sleeves": "long", "bottom": Color(0.26, 0.34, 0.5), "shoes": Color(0.92, 0.92, 0.9),
		"bag": "satchel", "bag_col": Color(0.25, 0.26, 0.28)},
	# an older woman, white curls, glasses, a beige jacket and a red scarf
	{"lod": 1, "age": "old", "height": 1.6, "build": 0.5, "frame": 0.25, "bust": 0.5, "skin": Color(0.72, 0.52, 0.38), "hair": Color(0.92, 0.91, 0.9), "hair_style": "curly",
		"top": Color(0.78, 0.7, 0.55), "top_kind": "jacket", "collar": Color(0.7, 0.62, 0.48), "bottom": Color(0.22, 0.24, 0.38),
		"shoes": Color(0.25, 0.2, 0.18), "glasses": true, "scarf": Color(0.78, 0.18, 0.2)},
	# a young woman, a ponytail, a yellow raincoat, dark leggings, trainers
	{"lod": 1, "height": 1.62, "build": 0.2, "frame": 0.3, "skin": Color(0.68, 0.48, 0.34), "hair": Color(0.2, 0.12, 0.08), "hair_style": "pony",
		"top": Color(0.95, 0.78, 0.2), "top_kind": "jacket", "collar": Color(0.95, 0.78, 0.2), "bottom": Color(0.14, 0.14, 0.18),
		"shoes": Color(0.85, 0.3, 0.45), "soles": Color(0.95, 0.95, 0.95)},
	# a round man, balding, a navy jumper, brown trousers, a newspaper
	{"lod": 1, "height": 1.7, "build": 0.85, "frame": 0.6, "skin": Color(0.93, 0.72, 0.62), "hair": Color(0.55, 0.45, 0.35), "hair_style": "bald",
		"top": Color(0.18, 0.22, 0.38), "sleeves": "long", "bottom": Color(0.42, 0.32, 0.22), "shoes": Color(0.2, 0.14, 0.1), "hand_r": "letters"},
]
const NEAR := 8.0                # the dog within this: heads turn to her

var path: Array = []
var windows: Array = []
var count := 8
var pairs := [[2, 3], [6, 7]]    # walk side by side
var shadow := "blob"
var figs: Array = []
var st: Array = []
var mesh_inst: MeshInstance3D
var blobs: MultiMeshInstance3D
var tris := 0
var bones := 0
var _skel := RID()
var _cum: Array = []
var _len := 0.0
var _rng := RandomNumberGenerator.new()
var attach_count := 0
# (brief 137) the far builds: per extra its index lists for builds 0 (the cheap near one, ~950),
# 1 (beyond 10 m from the lens, ~300) and 2 (beyond 25 m, ~120), the build it wears, the changes
var idx: Array = []
var look_tris: Array = []
var levels: Array = []
var build_log: Array = []
var _arrays: Array = []
var _am: ArrayMesh
var _mat: Material
var auto_build := true

func setup(p: Array, wins := [], n := 8) -> void:
	path = p
	windows = wins
	count = n

func _ready() -> void:
	_rng.seed = 11
	if path.size() < 2:
		path = [global_position + Vector3(-10, 0, 0), global_position + Vector3(10, 0, 0)]
	_cum = [0.0]
	for i in range(1, path.size()):
		_cum.append(float(_cum[i - 1]) + (path[i] as Vector3).distance_to(path[i - 1]))
	_len = float(_cum[-1])
	_make()

## A point on the path at distance d, and the way along it there.
func _at(d: float) -> Array:
	d = clampf(d, 0.0, _len)
	for i in range(1, path.size()):
		if d <= float(_cum[i]) or i == path.size() - 1:
			var a: Vector3 = path[i - 1]
			var b: Vector3 = path[i]
			var seg := maxf(float(_cum[i]) - float(_cum[i - 1]), 0.001)
			var k := clampf((d - float(_cum[i - 1])) / seg, 0.0, 1.0)
			return [a.lerp(b, k), (b - a).normalized()]
	return [path[0], Vector3.FORWARD]

func _pair_of(i: int) -> int:
	for p in pairs:
		if i == p[0] and p[1] < count:
			return p[1]
		if i == p[1]:
			return p[0]
	return -1

func _make() -> void:
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	var BI := PackedInt32Array()
	var BW := PackedFloat32Array()
	for k in count:
		var f := CastPerson.new(LOOKS[k % LOOKS.size()].duplicate())
		f.host = self
		f.host_off = bones
		f.name = "Extra%d" % k
		f.wants_items = false
		f.pose_every = 2
		add_child(f)
		f.make()
		# (brief 137) all three builds of every extra live in the one vertex list; which one each
		# extra wears is only a choice of its index list, so the crowd stays ONE draw call
		var per := []
		var per_t := []
		for lv in 3:
			var a: Array = [f._V, f._N, f._C, f._BI, f._BW, f._I] if lv == 0 else f.build_arrays(lv)
			var base := V.size()
			V.append_array(a[0])
			N.append_array(a[1])
			C.append_array(a[2])
			for b in (a[3] as PackedInt32Array):
				BI.append(b + bones)
			BW.append_array(a[4])
			var ix := PackedInt32Array()
			for q in (a[5] as PackedInt32Array):
				ix.append(q + base)
			per.append(ix)
			per_t.append(ix.size() / 3)
		idx.append(per)
		look_tris.append(per_t)
		levels.append(0)
		bones += f._parent.size()
		figs.append(f)
	# where each starts: spread along the path, some each way; a pair shares one place
	for k in count:
		var pr := _pair_of(k)
		var e := {"d": _rng.randf_range(0.0, _len), "dir": 1.0 if _rng.randf() < 0.5 else -1.0, "v": _rng.randf_range(0.95, 1.35),
			"side": _rng.randf_range(-0.9, 0.9), "stop": 0.0, "win": -1, "cool": _rng.randf_range(0.0, 6.0), "yaw": 0.0, "chat": _rng.randf_range(2.0, 8.0)}
		if pr >= 0 and pr < k:
			var o: Dictionary = st[pr]
			e["d"] = o["d"]
			e["dir"] = o["dir"]
			e["v"] = o["v"]
			e["side"] = float(o["side"]) + 0.62
		st.append(e)
	_arrays = []
	_arrays.resize(Mesh.ARRAY_MAX)
	_arrays[Mesh.ARRAY_VERTEX] = V
	_arrays[Mesh.ARRAY_NORMAL] = N
	_arrays[Mesh.ARRAY_COLOR] = C
	_arrays[Mesh.ARRAY_BONES] = BI
	_arrays[Mesh.ARRAY_WEIGHTS] = BW
	_am = ArrayMesh.new()
	_mat = (figs[0] as CastRig)._material()
	_set_index()
	_skel = RenderingServer.skeleton_create()
	RenderingServer.skeleton_allocate_data(_skel, bones)
	for f in figs:
		(f as CastRig).host_skel = _skel
	mesh_inst = MeshInstance3D.new()
	mesh_inst.name = "ExtrasMesh"
	mesh_inst.layers |= CastRig.CAST_LAYER
	mesh_inst.mesh = _am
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

## The crowd's one surface from each extra's chosen build (only the index list changes).
func _set_index() -> void:
	var I := PackedInt32Array()
	for i in figs.size():
		I.append_array(idx[i][levels[i]])
	_arrays[Mesh.ARRAY_INDEX] = I
	_am.clear_surfaces()
	_am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, _arrays)
	_am.surface_set_material(0, _mat)
	tris = I.size() / 3
	_attach()

## Each frame: each extra's build by its distance from the lens (never inside 9 m, never in a hello).
func _builds_by_distance() -> void:
	if not auto_build:
		return
	var changed := false
	for i in figs.size():
		var f: CastPerson = figs[i]
		var p = f.lens_pos()
		if not (p is Vector3):
			return
		var dist := (p as Vector3).distance_to(f.global_position)
		var want := f.want_build(dist, int(levels[i]))
		if want != int(levels[i]) and not f.build_held():
			build_log.append([i, want, snappedf(dist, 0.01)])
			levels[i] = want
			changed = true
	if changed:
		_set_index()

## Wear build `lv` for extra `i` (the rules and the shows).
func set_build(i: int, lv: int) -> void:
	levels[i] = clampi(lv, 0, 2)
	_set_index()

func _attach() -> void:
	attach_count += 1
	if mesh_inst != null and _skel.is_valid():
		RenderingServer.instance_attach_skeleton(mesh_inst.get_instance(), _skel)

func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE and _skel.is_valid():
		RenderingServer.free_rid(_skel)
		_skel = RID()

## "blob" (default: one MultiMesh of soft discs, 1 draw), "real" (the crowd mesh into the shadow map), "none".
func set_shadow(mode: String) -> void:
	shadow = mode
	if mesh_inst == null:
		return
	mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if mode == "real" else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	blobs.visible = mode == "blob"

## What the crowd costs: one mesh for all of them.
func cost() -> Dictionary:
	return {"extras": count, "tris": tris, "levels": levels.duplicate(), "draws": 1, "blob_draws": 1 if shadow == "blob" else 0, "blob_tris": 12 * count if shadow == "blob" else 0,
		"shadow_draws": 1 if shadow == "real" else 0, "shadow_tris": tris if shadow == "real" else 0, "bones": bones,
		"per_look": look_tris.slice(0, mini(count, LOOKS.size())).map(func(t): return t[0]), "per_look_builds": look_tris.slice(0, mini(count, LOOKS.size()))}

func _process(dt: float) -> void:
	if figs.is_empty():
		return
	_place(dt)
	_builds_by_distance()

var _cam_now = null
func _place(dt: float) -> void:
	var dog: Node3D = (figs[0] as CastRig).dog_node()
	_cam_now = (figs[0] as CastRig).lens_pos(false)
	var dog_head := CastRig.dog_head_of(dog) if dog != null else Vector3.ZERO
	var mm := blobs.multimesh
	for i in count:
		var f: CastPerson = figs[i]
		var e: Dictionary = st[i]
		var pr := _pair_of(i)
		var lead := pr < 0 or i < pr
		var busy := f.hello_step != "" or (pr >= 0 and (figs[pr] as CastPerson).hello_step != "")
		e["cool"] = float(e["cool"]) - dt
		if busy:
			pass
		elif float(e["stop"]) > 0.0:
			e["stop"] = float(e["stop"]) - dt
			if float(e["stop"]) <= 0.0:
				e["win"] = -1
				e["cool"] = _rng.randf_range(14.0, 26.0)
		elif lead:
			e["d"] = float(e["d"]) + float(e["dir"]) * float(e["v"]) * dt
			if float(e["d"]) >= _len:
				e["d"] = _len
				e["dir"] = -1.0
			elif float(e["d"]) <= 0.0:
				e["d"] = 0.0
				e["dir"] = 1.0
			# a window close by: stop and look in, sometimes
			if float(e["cool"]) <= 0.0:
				var here: Vector3 = _at(float(e["d"]))[0]
				for w in windows.size():
					var wp: Vector3 = windows[w][0]
					if Vector2(wp.x - here.x, wp.z - here.z).length() < 0.7:
						if _rng.randf() < 0.6:
							e["stop"] = _rng.randf_range(3.0, 5.5)
							e["win"] = w
						e["cool"] = _rng.randf_range(6.0, 12.0)
						break
		else:
			var o: Dictionary = st[pr]
			e["d"] = o["d"]
			e["dir"] = o["dir"]
			e["stop"] = o["stop"]
			e["win"] = o["win"]
		# (brief 137 item 2) one stopped at a window in her lens moves along the glass, out of it
		if float(e["stop"]) > 0.0 and lead and dog != null and _cam_now is Vector3:
			var here: Vector3 = f.global_position
			if f.lens_trouble(here, _cam_now, dog, false) != "":
				e["side"] = clampf(float(e["side"]) + (0.6 if float(e["side"]) <= 0.0 else -0.6) * -1.0, -1.6, 1.6)
				if pr >= 0:
					(st[pr] as Dictionary)["side"] = float(e["side"]) + 0.62
		var at: Array = _at(float(e["d"]))
		var p: Vector3 = at[0]
		var fwd: Vector3 = at[1] * float(e["dir"])
		var right := fwd.cross(Vector3.UP).normalized()
		p += right * float(e["side"]) * float(e["dir"])
		var want_yaw := atan2(-fwd.x, -fwd.z)
		var w := int(e["win"])
		if w >= 0:
			var look: Vector3 = windows[w][1]
			want_yaw = atan2(-(look.x - p.x), -(look.z - p.z))
		if not busy:
			e["yaw"] = lerp_angle(float(e["yaw"]), want_yaw, minf(1.0, dt * 5.0)) if dt > 0.0 else want_yaw
			f.global_position = p
			f.rotation.y = float(e["yaw"])
		# where they look: the dog when she is near, the window, their friend, or ahead
		var ch := {}
		if dog != null and dog.global_position.distance_to(f.global_position) < NEAR:
			ch["look"] = dog_head
			ch["smile"] = 0.45
		elif w >= 0:
			ch["look"] = windows[w][1]
			ch["lean"] = 0.7
			ch["behind"] = 1.0
		elif pr >= 0:
			e["chat"] = float(e["chat"]) - dt
			if float(e["chat"]) < 0.0:
				e["chat"] = _rng.randf_range(3.0, 7.0)
			if float(e["chat"]) < 2.0:
				ch["look"] = (figs[pr] as Node3D).global_position + Vector3(0, (figs[pr] as CastPerson).H * 0.92, 0)
		f.set_channels(ch)
		if mm != null and blobs.visible:
			var r := f.blob_radius()
			mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(r, 1.0, r)), to_local(f.global_position) + Vector3(0, 0.012, 0)))

## (step 10) the one material hook, as on every cast body: the extras share the cast's material.
func set_rim(strength: float) -> void:
	CastRig.rim_all(strength)
