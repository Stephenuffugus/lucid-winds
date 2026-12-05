class_name StreetGeo
extends RefCounted
## Bakes many coloured shapes into a few meshes so the whole static street
## costs a handful of draw calls: one vertex-coloured material, one mesh per
## 20 m cell and group ("ground" casts no shadow, "build" does). Collision is
## made beside it as plain boxes on one static body per layer.

const CELL := 20.0
var parent: Node3D
var mat: StandardMaterial3D
var chunks := {}                 # key -> [verts, normals, colors, indices, group]
var bodies := {}                 # layer -> StaticBody3D
static var _prims := {}
## Rings along a cylinder's height (CylinderMesh.rings). A straight, one-colour cylinder's middle rings add
## triangles and nothing anyone can see; HOME bakes with 0 (step 10, "Home fits": a third of every
## cylinder). Everyone else's bakes are as they were (1).
static var cyl_rings := 1
## Below this height (the baker's own space) a face looking straight down is left out: the underside of
## anything standing on the ground. INF: off (everyone else's bakes). HOME bakes with 0.03 (step 10).
static var floor_y := INF

func _init(p: Node3D) -> void:
	parent = p
	mat = shared_mat()

static var prim_count := {}      # measuring only (home_tris census=1): shapes baked per kind
static var count_prims := false
func _prim(key: String) -> Array:
	if count_prims:
		prim_count[key] = int(prim_count.get(key, 0)) + 1
	if _prims.has(key):
		return _prims[key]
	var m: PrimitiveMesh
	var parts := key.split("|")
	match parts[0]:
		"box":
			m = BoxMesh.new()
			(m as BoxMesh).size = Vector3.ONE
		"cyl":
			var c := CylinderMesh.new()
			c.bottom_radius = 1.0
			c.top_radius = float(parts[1])
			c.height = 1.0
			c.radial_segments = int(parts[2])
			c.rings = int(parts[3]) if parts.size() > 3 else 1
			m = c
		"sph":
			var s := SphereMesh.new()
			s.radius = 1.0
			s.height = 2.0
			s.radial_segments = int(parts[1])
			s.rings = int(parts[2])
			m = s
	var a := m.get_mesh_arrays()
	_prims[key] = a
	return a

func _chunk(group: String, at: Vector3) -> Array:
	var cell := CELL if group == "build" else (70.0 if group == "ground" else 400.0)
	var key := "%s|%d|%d" % [group, floori(at.x / cell), floori(at.z / cell)]
	if not chunks.has(key):
		chunks[key] = [PackedVector3Array(), PackedVector3Array(), PackedColorArray(), PackedInt32Array(), group]
	return chunks[key]

## (step 10, "Home fits") HOME places the STORY lane's corner as it stands; while it is baked, its main group's
## SMALL things (no side over fine_split metres: a pot, a latch, a lamp's head) go into the group "_fine", which
## HOME draws only near (its spots' own rule, HomeGeo). 0 = off (everywhere else).
static var fine_split := 0.0
func _add(arrays: Array, xf: Transform3D, col: Color, group: String) -> void:
	if fine_split > 0.0 and group == "":
		# its true size in the world (a sphere's width, not its radius): a bush stays, a pot goes
		var lo := Vector3.INF
		var hi := -Vector3.INF
		for v in (arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array):
			var w := xf.basis * v
			lo = lo.min(w)
			hi = hi.max(w)
		var ext := hi - lo
		if maxf(ext.x, maxf(ext.y, ext.z)) < fine_split:
			group = "_fine"
	var ch := _chunk(group, xf.origin)
	var vs: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var ns: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
	var ix: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
	var nb := xf.basis.inverse().transposed()
	var base: int = ch[0].size()
	var V: PackedVector3Array = ch[0]
	var N: PackedVector3Array = ch[1]
	var C: PackedColorArray = ch[2]
	var I: PackedInt32Array = ch[3]
	for k in vs.size():
		V.append(xf * vs[k])
		N.append((nb * ns[k]).normalized())
		C.append(col)
	if floor_y == INF:
		for k in ix:
			I.append(base + k)
	else:
		# a face that looks straight down from at or below the ground is never seen: left out
		for t in range(0, ix.size(), 3):
			var a := base + ix[t]
			var b := base + ix[t + 1]
			var c := base + ix[t + 2]
			if N[a].y < -0.98 and N[b].y < -0.98 and N[c].y < -0.98 and V[a].y <= floor_y and V[b].y <= floor_y and V[c].y <= floor_y:
				continue
			I.append(a)
			I.append(b)
			I.append(c)
	ch[0] = V
	ch[1] = N
	ch[2] = C
	ch[3] = I

func body(layer: int) -> StaticBody3D:
	if not bodies.has(layer):
		var sb := StaticBody3D.new()
		sb.collision_layer = layer
		sb.collision_mask = 0
		sb.name = "Static%d" % layer
		parent.add_child(sb)
		bodies[layer] = sb
	return bodies[layer]

func collide(size: Vector3, xf: Transform3D, layer := Mk.L_WORLD) -> void:
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = size
	cs.shape = bs
	cs.transform = xf
	body(layer).add_child(cs)

## A box. rot is a Basis (rotation only); solid adds a matching collider.
func box(size: Vector3, pos: Vector3, col: Color, solid := true, rot := Basis(), group := "", layer := Mk.L_WORLD) -> void:
	if group == "":
		group = default_group
	_add(_prim("box"), Transform3D(rot * Basis.from_scale(size), pos), col, group)
	if solid:
		collide(size, Transform3D(rot, pos), layer)

func ground(x0: float, x1: float, z0: float, z1: float, top: float, col: Color, depth := 0.3, solid := true) -> void:
	box(Vector3(x1 - x0, depth, z1 - z0), Vector3((x0 + x1) * 0.5, top - depth * 0.5, (z0 + z1) * 0.5), col, solid, Basis(), "ground")

var default_group := "build"
func cyl(r: float, h: float, pos: Vector3, col: Color, r_top := -1.0, seg := 12, group := "", rot := Basis()) -> void:
	if group == "":
		group = default_group
	var rt := 1.0 if r_top < 0.0 else r_top / r
	_add(_prim(("cyl|%.3f|%d" % [rt, seg]) if cyl_rings == 1 else ("cyl|%.3f|%d|%d" % [rt, seg, cyl_rings])), Transform3D(rot * Basis.from_scale(Vector3(r, h, r)), pos), col, group)

func sphere(r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 10, rings := 5, group := "") -> void:
	if group == "":
		group = default_group
	_add(_prim("sph|%d|%d" % [seg, rings]), Transform3D(Basis.from_scale(scl * r), pos), col, group)

## A gable roof: a triangular prism, ridge along local x. w along x, d across, h high.
func roof(w: float, d: float, h: float, base: Vector3, col: Color, rot := Basis(), overhang := 0.3) -> void:
	var hw := w * 0.5 + overhang
	var hd := d * 0.5 + overhang
	var a := [Vector3(-hw, 0, -hd), Vector3(hw, 0, -hd), Vector3(hw, h, 0), Vector3(-hw, h, 0),
		Vector3(-hw, 0, hd), Vector3(hw, 0, hd)]
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var I := PackedInt32Array()
	var quads := [[0, 1, 2, 3], [5, 4, 3, 2]]
	for q in quads:
		var p0: Vector3 = a[q[0]]
		var p1: Vector3 = a[q[1]]
		var p2: Vector3 = a[q[2]]
		var n := (p2 - p0).cross(p1 - p0).normalized()
		var b := V.size()
		for k in q:
			V.append(a[k])
			N.append(n)
		I.append_array([b, b + 2, b + 1, b, b + 3, b + 2])
	for tri in [[0, 3, 4], [1, 5, 2]]:
		var p0: Vector3 = a[tri[0]]
		var p1: Vector3 = a[tri[1]]
		var p2: Vector3 = a[tri[2]]
		var n := (p1 - p0).cross(p2 - p0).normalized()
		if n.dot(p0 - Vector3(0, h * 0.3, 0)) < 0.0:
			n = -n
		var b := V.size()
		for k in tri:
			V.append(a[k])
			N.append(n)
		if (p1 - p0).cross(p2 - p0).dot(n) > 0.0:
			I.append_array([b, b + 2, b + 1])
		else:
			I.append_array([b, b + 1, b + 2])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_NORMAL] = N
	arr[Mesh.ARRAY_INDEX] = I
	_add(arr, Transform3D(rot, base), col, default_group)

## A sloped slab whose top face runs from edge centre a to edge centre b
## (kerbs, the shop ramp). width is across the slope. Walkable below 46 degrees.
func slope(a: Vector3, b: Vector3, width: float, col: Color, th := 0.2, group := "ground") -> void:
	var s := b - a
	var L := s.length()
	var zz := s / L
	var xx := Vector3(s.z, 0, -s.x).normalized()
	var yy := zz.cross(xx)
	if yy.y < 0.0:
		xx = -xx
		yy = -yy
	var rot := Basis(xx, yy, zz)
	box(Vector3(width, th, L), (a + b) * 0.5 - yy * th * 0.5, col, true, rot, group)

func finish() -> Array[MeshInstance3D]:
	var out: Array[MeshInstance3D] = []
	for key in chunks:
		var ch: Array = chunks[key]
		if (ch[0] as PackedVector3Array).is_empty():
			continue
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = ch[0]
		arr[Mesh.ARRAY_NORMAL] = ch[1]
		arr[Mesh.ARRAY_COLOR] = ch[2]
		arr[Mesh.ARRAY_INDEX] = ch[3]
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mi := MeshInstance3D.new()
		mi.mesh = am
		mi.material_override = mat
		mi.name = "Baked_" + key.replace("|", "_")
		if ch[4] == "ground" or ch[4] == "far":
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		parent.add_child(mi)
		out.append(mi)
	chunks.clear()
	return out

## Bake a small set of shapes into ONE mesh for a moving thing (a person, a
## bin): returns a MeshInstance3D with the shared material.
static func baked(shapes: Callable) -> MeshInstance3D:
	var holder := Node3D.new()
	var g := StreetGeo.new(holder)
	shapes.call(g)
	var all := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	for key in g.chunks:
		var ch: Array = g.chunks[key]
		var b := all.size()
		all.append_array(ch[0])
		N.append_array(ch[1])
		C.append_array(ch[2])
		for k in (ch[3] as PackedInt32Array):
			I.append(b + k)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = all
	arr[Mesh.ARRAY_NORMAL] = N
	arr[Mesh.ARRAY_COLOR] = C
	arr[Mesh.ARRAY_INDEX] = I
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mi := MeshInstance3D.new()
	mi.mesh = am
	mi.material_override = shared_mat()
	holder.free()
	return mi

static var _shared: StandardMaterial3D
static func shared_mat() -> StandardMaterial3D:
	if _shared == null:
		_shared = StandardMaterial3D.new()
		_shared.vertex_color_use_as_albedo = true
		_shared.roughness = 0.9
		_shared.cull_mode = BaseMaterial3D.CULL_DISABLED   # baked roofs need no winding care
	return _shared
