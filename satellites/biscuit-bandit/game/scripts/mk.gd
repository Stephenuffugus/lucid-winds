class_name Mk
## Shape helpers. Every visible thing in the greybox is built from these, in code.
## Materials are shared by colour so the renderer can batch state.

const L_WORLD := 1        # walls, floor, furniture: blocks the dog, the camera and sight
const L_DOG := 2
const L_ITEM := 4         # carried item proxies (live on the dog body)
const L_CAM_SKIP := 8     # furniture the camera passes through (table top, chair backs)
const L_SIGHT := 16       # blocks the watcher's sight but not the dog (none yet)

static var _mats := {}

static func mat(c: Color, rough := 0.85, emit := 0.0, unshaded := false) -> StandardMaterial3D:
	var key := "%s|%.2f|%.2f|%s" % [c.to_html(), rough, emit, unshaded]
	if _mats.has(key):
		return _mats[key]
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = rough
	if c.a < 0.999:
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	if emit > 0.0:
		m.emission_enabled = true
		m.emission = Color(c.r, c.g, c.b)
		m.emission_energy_multiplier = emit
	if unshaded:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_mats[key] = m
	return m

static func _mi(parent: Node3D, mesh: Mesh, pos: Vector3, m: Material, nm := "") -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.mesh = mesh
	mi.material_override = m
	mi.position = pos
	if nm != "":
		mi.name = nm
	parent.add_child(mi)
	return mi

static func box(parent: Node3D, size: Vector3, pos: Vector3, c, nm := "") -> MeshInstance3D:
	var b := BoxMesh.new()
	b.size = size
	return _mi(parent, b, pos, c if c is Material else mat(c), nm)

static func cyl(parent: Node3D, r: float, h: float, pos: Vector3, c, nm := "", r_top := -1.0, seg := 16) -> MeshInstance3D:
	var cm := CylinderMesh.new()
	cm.bottom_radius = r
	cm.top_radius = r if r_top < 0.0 else r_top
	cm.height = h
	cm.radial_segments = seg
	cm.rings = 1
	return _mi(parent, cm, pos, c if c is Material else mat(c), nm)

static func sphere(parent: Node3D, r: float, pos: Vector3, c, nm := "", scl := Vector3.ONE) -> MeshInstance3D:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = 16
	s.rings = 8
	var mi := _mi(parent, s, pos, c if c is Material else mat(c), nm)
	mi.scale = scl
	return mi

static func capsule(parent: Node3D, r: float, h: float, pos: Vector3, c, nm := "") -> MeshInstance3D:
	var cm := CapsuleMesh.new()
	cm.radius = r
	cm.height = maxf(h, r * 2.0)
	cm.radial_segments = 12
	cm.rings = 4
	return _mi(parent, cm, pos, c if c is Material else mat(c), nm)

## A static solid: collision box + its mesh. Returns the body.
static func solid(parent: Node3D, size: Vector3, pos: Vector3, c, nm := "", layer := L_WORLD, show := true) -> StaticBody3D:
	var sb := StaticBody3D.new()
	sb.position = pos
	sb.collision_layer = layer
	sb.collision_mask = 0
	if nm != "":
		sb.name = nm
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = size
	cs.shape = bs
	sb.add_child(cs)
	parent.add_child(sb)
	if show:
		box(sb, size, Vector3.ZERO, c)
	return sb

static func solid_cyl(parent: Node3D, r: float, h: float, pos: Vector3, c, nm := "", layer := L_WORLD) -> StaticBody3D:
	var sb := StaticBody3D.new()
	sb.position = pos
	sb.collision_layer = layer
	sb.collision_mask = 0
	if nm != "":
		sb.name = nm
	var cs := CollisionShape3D.new()
	var shp := CylinderShape3D.new()
	shp.radius = r
	shp.height = h
	cs.shape = shp
	sb.add_child(cs)
	parent.add_child(sb)
	cyl(sb, r, h, Vector3.ZERO, c)
	return sb

## Flat outline (a ring of thin boxes) lying on a surface, for the goal drawings.
static func outline_rect(parent: Node3D, w: float, d: float, pos: Vector3, m: Material, t := 0.025) -> Node3D:
	var n := Node3D.new()
	n.position = pos
	parent.add_child(n)
	box(n, Vector3(w, 0.006, t), Vector3(0, 0, -d * 0.5), m)
	box(n, Vector3(w, 0.006, t), Vector3(0, 0, d * 0.5), m)
	box(n, Vector3(t, 0.006, d), Vector3(-w * 0.5, 0, 0), m)
	box(n, Vector3(t, 0.006, d), Vector3(w * 0.5, 0, 0), m)
	return n

static func outline_circle(parent: Node3D, r: float, pos: Vector3, m: Material, t := 0.022, seg := 20) -> Node3D:
	var n := Node3D.new()
	n.position = pos
	parent.add_child(n)
	var step := TAU / seg
	var chord := 2.0 * r * sin(step * 0.5) + t * 0.5
	for i in seg:
		var a := (i + 0.5) * step
		var b := box(n, Vector3(chord, 0.006, t), Vector3(cos(a) * r, 0, sin(a) * r), m)
		b.rotation.y = -a + PI * 0.5
	return n

## Merge mesh instances under root into one mesh per material (one draw call
## each). recursive=false merges only direct children, so animated pivots keep
## their own meshes. Collision bodies are untouched. Returns the draw calls left.
static func merge_meshes(root: Node3D, recursive := true, skip: Array = []) -> int:
	var found: Array[MeshInstance3D] = []
	_collect(root, recursive, found)
	var groups := {}
	var inv := root.global_transform.affine_inverse()
	for mi in found:
		if skip.has(mi) or mi.material_override == null or mi.mesh == null:
			continue
		var key := "%d|%d" % [mi.material_override.get_instance_id(), mi.cast_shadow]
		if not groups.has(key):
			groups[key] = [mi.material_override, [], mi.cast_shadow]
		groups[key][1].append([mi.mesh, inv * mi.global_transform, mi])
	var n := 0
	for key in groups:
		var g: Array = groups[key]
		if g[1].size() < 2:
			n += 1
			continue
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		for e in g[1]:
			st.append_from(e[0], 0, e[1])
		var out := MeshInstance3D.new()
		out.mesh = st.commit()
		out.material_override = g[0]
		out.cast_shadow = g[2]
		root.add_child(out)
		for e in g[1]:
			e[2].free()
		n += 1
	return n

static func _collect(n: Node, recursive: bool, out: Array[MeshInstance3D]) -> void:
	for c in n.get_children():
		if c is MeshInstance3D and not c.top_level:
			out.append(c)
		if recursive and not (c is CPUParticles3D):
			_collect(c, recursive, out)

## Merge every pivot's own meshes (for animated figures built of pivots).
static func merge_pivots(root: Node3D) -> void:
	var nodes: Array[Node3D] = [root]
	var i := 0
	while i < nodes.size():
		for c in nodes[i].get_children():
			if c is Node3D and not (c is MeshInstance3D):
				nodes.append(c)
		i += 1
	for n in nodes:
		merge_meshes(n, false)
