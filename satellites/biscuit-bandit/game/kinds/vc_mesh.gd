extends RefCounted
## Many shapes in ONE surface, each shape's colour in its vertices: one draw call for a whole room
## (brief 133: the chooser's hall was ~28 meshes, one per colour, each drawn again for the shadow).
## Usage: var m := VcMesh.new(); m.box(...); m.cyl(...); m.commit(parent, "Name")

var V := PackedVector3Array()
var N := PackedVector3Array()
var C := PackedColorArray()
var I := PackedInt32Array()

func add(pm: PrimitiveMesh, xf: Transform3D, col: Color) -> void:
	var arr := pm.get_mesh_arrays()
	var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var ns: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	var ix: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
	var base := V.size()
	var nb := xf.basis.inverse().transposed()
	for k in vs.size():
		V.append(xf * vs[k])
		N.append((nb * ns[k]).normalized())
		C.append(col)
	for k in ix:
		I.append(base + k)

func box(size: Vector3, pos: Vector3, col: Color, rot := Vector3.ZERO) -> void:
	var b := BoxMesh.new()
	b.size = size
	add(b, Transform3D(Basis.from_euler(rot), pos), col)

func cyl(r: float, h: float, pos: Vector3, col: Color, r_top := -1.0, seg := 16) -> void:
	var c := CylinderMesh.new()
	c.bottom_radius = r
	c.top_radius = r if r_top < 0.0 else r_top
	c.height = h
	c.radial_segments = seg
	c.rings = 1
	add(c, Transform3D(Basis(), pos), col)

func sphere(r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 8, rings := 5) -> void:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = seg
	s.rings = rings
	add(s, Transform3D(Basis().scaled(scl), pos), col)

func tris() -> int:
	return I.size() / 3

## The mesh, with a material that takes its colour from the vertices (times `tint`). Casts no shadow.
func commit(parent: Node3D, nm: String, tint := Color.WHITE) -> MeshInstance3D:
	var am := ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = V
	arrays[Mesh.ARRAY_NORMAL] = N
	arrays[Mesh.ARRAY_COLOR] = C
	arrays[Mesh.ARRAY_INDEX] = I
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.albedo_color = tint
	m.roughness = 0.9
	am.surface_set_material(0, m)
	var mi := MeshInstance3D.new()
	mi.name = nm
	mi.mesh = am
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(mi)
	return mi
