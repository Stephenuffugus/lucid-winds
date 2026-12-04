extends Node3D
## The back garden for the sniff scene: a lawn, a patio by the house wall, a
## shed, a washing line over an upturned washing basket, a flower bed along the
## east fence, a bench by the west fence and a side gate in the east fence.
## It also answers the few questions the dog and the follow camera ask of a
## "room" (cover, the door gap, the bed), so both are used exactly as they stand.
## Units are metres; x runs east, z runs south, the house wall is the south edge.

const X_MIN := -7.0
const X_MAX := 7.0
const Z_MIN := -6.0
const Z_MAX := 6.0
const FENCE_H := 1.6
const START := Vector3(0.3, 0.02, 4.4)     # on the patio: the food ribbon arcs past on the left
const START_YAW := -0.33                 # facing the basket, the washing line beyond it
const BASKET := Vector3(1.9, 0.0, -0.7)
const BASKET_SIZE := Vector3(0.62, 0.30, 0.46)
const BUCKET := Vector3(-2.7, 0.0, -1.4)  # an upturned bucket with nothing under it
const BED_X := Vector2(4.75, 6.75)        # the flower bed along the east fence
const BED_Z := Vector2(-4.4, 1.5)
const BONE := Vector3(5.55, 0.0, -2.1)
const BENCH := Vector3(-6.25, 0.0, 1.35)  # centre of the seat, facing east
const GLOVE := Vector3(-5.35, 0.0, 2.05)
const GATE := Vector3(7.0, 0.0, 3.35)     # centre of the side gate in the east fence
const GATE_W := 1.0
const SHED := Vector3(-4.7, 0.0, -4.0)
const SHED_SIZE := Vector3(2.4, 2.0, 2.0)
const HEDGEHOG := Vector3(-3.3, 0.0, -2.75)
const FENCE_GAP := Vector3(-0.7, 0.0, -5.92)  # where a small animal comes in under the fence

const C_LAWN := Color(0.40, 0.58, 0.30)
const C_LAWN_DARK := Color(0.33, 0.50, 0.26)
const C_PATIO := Color(0.70, 0.66, 0.58)
const C_FENCE := Color(0.55, 0.40, 0.27)
const C_FENCE_DARK := Color(0.42, 0.30, 0.20)
const C_HOUSE := Color(0.82, 0.66, 0.52)
const C_DOOR := Color(0.30, 0.42, 0.40)
const C_WINDOW := Color(0.55, 0.66, 0.72)
const C_SHED := Color(0.48, 0.52, 0.40)
const C_ROOF := Color(0.30, 0.27, 0.26)
const C_SOIL := Color(0.33, 0.23, 0.16)
const C_BASKET := Color(0.40, 0.62, 0.78)
const C_BUCKET := Color(0.80, 0.30, 0.25)
const C_GATE := Color(0.62, 0.47, 0.32)
const C_LEAF := Color(0.27, 0.45, 0.24)
const C_TRUNK := Color(0.40, 0.29, 0.20)

# what the dog and the follow camera ask of a room
var gap_mid := Vector3(1000, 0, 1000)    # no door gap in the garden
var gap_dir := Vector3(1, 0, 0)
var gap_width := 9.0
var table_top_mat: StandardMaterial3D = null
var snag_posts: Array[Vector2] = []
const TABLE_CENTER := Vector3(1000, 0, 1000)
const TABLE_SIZE := Vector3(0.1, 0.1, 0.1)

var basket: StaticBody3D
var basket_pivot: Node3D
var bucket: StaticBody3D
var bucket_pivot: Node3D
var gate_node: Node3D
var hedgehog: Node3D
var holes: Node3D

func in_cover(_p: Vector3) -> bool:
	return false

func on_bed(_p: Vector3) -> bool:
	return false

func room_of(p: Vector3) -> String:
	if in_flower_bed(p):
		return "flower_bed"
	return "patio" if p.z > 4.0 else "garden"

func in_flower_bed(p: Vector3) -> bool:
	return p.x > BED_X.x and p.x < BED_X.y and p.z > BED_Z.x and p.z < BED_Z.y

func _ready() -> void:
	_build()

func _build() -> void:
	var stat := Node3D.new()
	stat.name = "Static"
	add_child(stat)
	# ground: one collision slab, a lawn, a patio, a few stepping stones
	Mk.solid(stat, Vector3(X_MAX - X_MIN + 8.0, 0.2, Z_MAX - Z_MIN + 8.0), Vector3(0, -0.1, 0), C_LAWN, "Ground", Mk.L_WORLD, false)
	Mk.box(stat, Vector3(X_MAX - X_MIN, 0.02, Z_MAX - Z_MIN), Vector3(0, -0.01, 0), C_LAWN)
	Mk.box(stat, Vector3(X_MAX - X_MIN, 0.02, 2.0), Vector3(0, 0.0, 5.0), C_PATIO)
	for i in 5:
		var st := Mk.cyl(stat, 0.26, 0.02, Vector3(-0.4 + i * 0.35, 0.005, 3.2 - i * 0.9), C_PATIO, "", -1.0, 10)
		st.scale = Vector3(1.0, 1.0, 0.8)
	# mown stripes: darker bands across the lawn so movement reads at dog height
	for i in 6:
		Mk.box(stat, Vector3(X_MAX - X_MIN, 0.004, 0.9), Vector3(0, 0.002, -5.0 + i * 1.8), C_LAWN_DARK)
	# the house wall, with a back door and two windows
	Mk.solid(stat, Vector3(X_MAX - X_MIN + 0.4, 3.0, 0.3), Vector3(0, 1.5, Z_MAX + 0.15), C_HOUSE, "House")
	Mk.box(stat, Vector3(0.95, 2.0, 0.06), Vector3(-3.0, 1.0, Z_MAX - 0.02), C_DOOR)
	for wx in [0.6, 3.6]:
		Mk.box(stat, Vector3(1.3, 0.9, 0.06), Vector3(wx, 1.65, Z_MAX - 0.02), C_WINDOW)
		Mk.box(stat, Vector3(1.45, 0.08, 0.14), Vector3(wx, 1.17, Z_MAX - 0.06), Color(0.92, 0.9, 0.86))
	# fences: west, north, east (with the gate opening)
	_fence(stat, Vector3(X_MIN, 0, Z_MIN), Vector3(X_MIN, 0, Z_MAX))
	_fence(stat, Vector3(X_MIN, 0, Z_MIN), Vector3(X_MAX, 0, Z_MIN))
	_fence(stat, Vector3(X_MAX, 0, Z_MIN), Vector3(X_MAX, 0, GATE.z - GATE_W * 0.5))
	_fence(stat, Vector3(X_MAX, 0, GATE.z + GATE_W * 0.5), Vector3(X_MAX, 0, Z_MAX))
	# the gap under the north fence: a dark scrape in the boards
	Mk.box(stat, Vector3(0.42, 0.14, 0.1), FENCE_GAP + Vector3(0, 0.07, 0.0), Color(0.12, 0.1, 0.08))
	_gate(stat)
	_shed(stat)
	_washing_line(stat)
	_flower_bed(stat)
	_bench(stat)
	_trees(stat)
	_bake(stat)
	_basket()
	_bucket()
	_hedgehog()
	holes = Node3D.new()
	holes.name = "Holes"
	add_child(holes)

func _fence(parent: Node3D, a: Vector3, b: Vector3) -> void:
	var d := b - a
	var L := d.length()
	var mid := (a + b) * 0.5
	var along_x := absf(d.x) > absf(d.z)
	var size := Vector3(L, FENCE_H, 0.08) if along_x else Vector3(0.08, FENCE_H, L)
	Mk.solid(parent, size, mid + Vector3(0, FENCE_H * 0.5, 0), C_FENCE)
	# posts and a top rail, darker, so the fence has a rhythm
	var n := int(ceil(L / 1.8))
	for i in n + 1:
		var p := a + d * (float(i) / n)
		Mk.box(parent, Vector3(0.12, FENCE_H + 0.12, 0.12), p + Vector3(0, (FENCE_H + 0.12) * 0.5, 0), C_FENCE_DARK)
	var rail := Vector3(L, 0.06, 0.12) if along_x else Vector3(0.12, 0.06, L)
	Mk.box(parent, rail, mid + Vector3(0, FENCE_H - 0.2, 0), C_FENCE_DARK)

func _gate(parent: Node3D) -> void:
	# a closed wooden side gate, 1.1 m high, with an arch of fence above it
	gate_node = Node3D.new()
	gate_node.name = "Gate"
	parent.add_child(gate_node)
	Mk.solid(gate_node, Vector3(0.08, 1.15, GATE_W), GATE + Vector3(0, 0.575, 0), C_GATE)
	for i in 5:
		Mk.box(gate_node, Vector3(0.1, 1.2, 0.04), GATE + Vector3(-0.01, 0.6, -0.4 + i * 0.2), C_FENCE_DARK)
	Mk.box(gate_node, Vector3(0.1, 0.08, GATE_W), GATE + Vector3(-0.02, 0.95, 0), C_FENCE_DARK)
	Mk.box(gate_node, Vector3(0.06, 0.06, 0.14), GATE + Vector3(-0.07, 0.7, -0.36), Color(0.2, 0.2, 0.22))   # the latch
	# beyond the gate: a side path, so it reads as a way out, not a wall
	Mk.box(parent, Vector3(2.0, 0.02, 2.4), GATE + Vector3(1.05, 0.0, 0), C_PATIO)

func _shed(parent: Node3D) -> void:
	var s := SHED_SIZE
	Mk.solid(parent, s, SHED + Vector3(0, s.y * 0.5, 0), C_SHED, "Shed")
	var roof := Mk.box(parent, Vector3(s.x + 0.3, 0.08, s.z + 0.4), SHED + Vector3(0, s.y + 0.18, 0), C_ROOF)
	roof.rotation.x = 0.18
	Mk.box(parent, Vector3(0.05, 1.7, 0.8), SHED + Vector3(s.x * 0.5 + 0.02, 0.85, 0.3), C_FENCE_DARK)    # door on the east side
	Mk.box(parent, Vector3(0.05, 0.5, 0.6), SHED + Vector3(s.x * 0.5 + 0.02, 1.35, -0.55), C_WINDOW)
	# a heap of leaves by the shed's south-east corner: the hedgehog sleeps in it
	for i in 7:
		var lp := HEDGEHOG + Vector3(sin(i * 2.1) * 0.28, 0.04, cos(i * 1.7) * 0.22 - 0.05)
		var l := _lsphere(parent, 0.14, lp, Color(0.62, 0.42, 0.2) if i % 2 == 0 else Color(0.5, 0.33, 0.16), Vector3(1.3, 0.35, 1.0))
		l.rotation.y = i * 0.9

func _washing_line(parent: Node3D) -> void:
	var a := Vector3(-0.6, 0, -2.4)
	var b := Vector3(4.0, 0, 0.6)
	for p in [a, b]:
		Mk.cyl(parent, 0.04, 1.9, p + Vector3(0, 0.95, 0), Color(0.85, 0.85, 0.82), "", -1.0, 8)
	var d := b - a
	var line := Mk.box(parent, Vector3(0.015, 0.015, d.length()), (a + b) * 0.5 + Vector3(0, 1.82, 0), Color(0.9, 0.9, 0.9))
	line.rotation.y = atan2(d.x, d.z)
	# three pieces of washing on the line
	var cols := [Color(0.92, 0.55, 0.55), Color(0.95, 0.92, 0.82), Color(0.55, 0.62, 0.85)]
	for i in 3:
		var p := a + d * (0.25 + i * 0.25)
		var cl := Mk.box(parent, Vector3(0.02, 0.55 - i * 0.08, 0.5), p + Vector3(0, 1.82 - (0.55 - i * 0.08) * 0.5, 0), cols[i])
		cl.rotation.y = atan2(d.x, d.z) + PI * 0.5

func _flower_bed(parent: Node3D) -> void:
	var cx := (BED_X.x + BED_X.y) * 0.5
	var cz := (BED_Z.x + BED_Z.y) * 0.5
	var w := BED_X.y - BED_X.x
	var dz := BED_Z.y - BED_Z.x
	Mk.box(parent, Vector3(w, 0.03, dz), Vector3(cx, 0.005, cz), C_SOIL)
	# timber edging on the lawn side only (the dog steps over it)
	Mk.box(parent, Vector3(0.06, 0.07, dz), Vector3(BED_X.x, 0.035, cz), C_FENCE_DARK)
	# flowers in loose clumps along the fence half, leaving soil to dig in front
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	var petal := [Color(0.95, 0.55, 0.7), Color(0.98, 0.85, 0.35), Color(0.7, 0.55, 0.95), Color(0.98, 0.98, 0.95)]
	for i in 22:
		var p := Vector3(rng.randf_range(BED_X.x + 0.9, BED_X.y - 0.15), 0, rng.randf_range(BED_Z.x + 0.2, BED_Z.y - 0.2))
		var h := rng.randf_range(0.25, 0.6)
		Mk.box(parent, Vector3(0.025, h, 0.025), p + Vector3(0, h * 0.5, 0), C_LEAF)
		_lsphere(parent, 0.06, p + Vector3(0, h, 0), petal[i % 4], Vector3(1, 0.6, 1))
		_lsphere(parent, 0.09, p + Vector3(0.05, 0.08, 0.03), C_LEAF, Vector3(1, 0.7, 1))

func _bench(parent: Node3D) -> void:
	# collision: the whole seat block, so the dog walks round the bench, not under it
	Mk.solid(parent, Vector3(0.5, 0.47, 1.6), BENCH + Vector3(0, 0.235, 0), C_FENCE, "Bench", Mk.L_WORLD, false)
	Mk.box(parent, Vector3(0.48, 0.06, 1.6), BENCH + Vector3(0, 0.45, 0), C_GATE)
	Mk.box(parent, Vector3(0.06, 0.45, 1.6), BENCH + Vector3(-0.24, 0.78, 0), C_GATE)
	for sz in [-0.7, 0.7]:
		Mk.box(parent, Vector3(0.44, 0.42, 0.07), BENCH + Vector3(0, 0.21, sz), C_FENCE_DARK)

func _trees(parent: Node3D) -> void:
	# trees beyond the fences, so the horizon is never empty
	var spots := [Vector3(-9.0, 0, -8.0), Vector3(-3.0, 0, -9.5), Vector3(3.5, 0, -9.0), Vector3(9.5, 0, -6.5), Vector3(10.0, 0, 1.0), Vector3(-10.0, 0, 2.0)]
	for i in spots.size():
		var p: Vector3 = spots[i]
		var h := 2.6 + (i % 3) * 0.6
		Mk.cyl(parent, 0.18, h, p + Vector3(0, h * 0.5, 0), C_TRUNK, "", -1.0, 6)
		_lsphere(parent, 1.6 + (i % 2) * 0.4, p + Vector3(0, h + 0.8, 0), C_LEAF if i % 2 == 0 else Color(0.32, 0.5, 0.28), Vector3(1, 0.85, 1), 12, 6)

## The upturned washing basket: a body that tips over when nudged.
func _basket() -> void:
	basket_pivot = Node3D.new()
	basket_pivot.name = "BasketPivot"
	basket_pivot.position = BASKET + Vector3(BASKET_SIZE.x * 0.5, 0, 0)   # tips over its east edge
	add_child(basket_pivot)
	basket = Mk.solid(basket_pivot, BASKET_SIZE, Vector3(-BASKET_SIZE.x * 0.5, BASKET_SIZE.y * 0.5, 0), C_BASKET, "Basket")
	var slot := Color(0.2, 0.32, 0.42)
	for i in 4:
		for sx in [-1, 1]:
			Mk.box(basket, Vector3(0.09, 0.05, 0.01), Vector3(-0.2 + i * 0.13, 0.02, sx * (BASKET_SIZE.z * 0.5 + 0.002)), slot)
	Mk.box(basket, Vector3(BASKET_SIZE.x + 0.03, 0.03, BASKET_SIZE.z + 0.03), Vector3(0, -BASKET_SIZE.y * 0.5 + 0.015, 0), Color(0.32, 0.52, 0.68))
	Mk.merge_meshes(basket)

func _bucket() -> void:
	bucket_pivot = Node3D.new()
	bucket_pivot.name = "BucketPivot"
	bucket_pivot.position = BUCKET + Vector3(0.17, 0, 0)
	add_child(bucket_pivot)
	bucket = Mk.solid_cyl(bucket_pivot, 0.17, 0.3, Vector3(-0.17, 0.15, 0), C_BUCKET, "Bucket")

func _hedgehog() -> void:
	hedgehog = Node3D.new()
	hedgehog.name = "Hedgehog"
	hedgehog.position = HEDGEHOG + Vector3(0, 0, 0.05)
	hedgehog.rotation.y = 0.6
	add_child(hedgehog)
	Mk.sphere(hedgehog, 0.13, Vector3(0, 0.07, 0), Color(0.36, 0.27, 0.2), "", Vector3(1.0, 0.7, 1.25))
	for i in 10:
		var a := i * 0.63
		var sp := Mk.cyl(hedgehog, 0.03, 0.09, Vector3(sin(a) * 0.08, 0.13, cos(a) * 0.1 + 0.02), Color(0.25, 0.19, 0.14), "", 0.0, 5)
		sp.rotation = Vector3(cos(a) * 0.7, 0, -sin(a) * 0.7)
	var snout := Mk.cyl(hedgehog, 0.04, 0.09, Vector3(0, 0.05, -0.17), Color(0.6, 0.48, 0.36), "", 0.015, 8)
	snout.rotation.x = -PI * 0.5
	Mk.sphere(hedgehog, 0.016, Vector3(0, 0.05, -0.215), Color(0.08, 0.06, 0.05))
	Mk.merge_meshes(hedgehog)
	for mi in hedgehog.find_children("*", "MeshInstance3D", true, false):
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

## Tip an upturned thing over (0..1 over a short time, driven by the scene).
func set_tip(pivot: Node3D, k: float) -> void:
	pivot.rotation.z = -k * 1.9

func add_hole(p: Vector3, big: bool) -> void:
	var r := 0.16 if big else 0.11
	var h := Mk.cyl(holes, r, 0.012, Vector3(p.x, 0.022, p.z), Color(0.16, 0.1, 0.06), "", -1.0, 10)
	h.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for i in 5:
		var a := i * 1.26
		var c := Mk.sphere(holes, 0.035, Vector3(p.x + cos(a) * (r + 0.05), 0.03, p.z + sin(a) * (r + 0.05)), C_SOIL, "", Vector3(1, 0.5, 1))
		c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

static var _lsph := {}
## A low sphere (8 x 4 by default) for small things seen from far: 64 triangles, not 256.
func _lsphere(parent: Node3D, r: float, pos: Vector3, c: Color, scl := Vector3.ONE, seg := 8, rings := 4) -> MeshInstance3D:
	var key := "%d|%d" % [seg, rings]
	if not _lsph.has(key):
		var sm := SphereMesh.new()
		sm.radius = 1.0
		sm.height = 2.0
		sm.radial_segments = seg
		sm.rings = rings
		_lsph[key] = sm
	var mi := MeshInstance3D.new()
	mi.mesh = _lsph[key]
	mi.material_override = Mk.mat(c)
	mi.position = pos
	mi.scale = scl * r
	parent.add_child(mi)
	return mi

## Everything that never moves, baked into ONE mesh with its colours in the
## vertices and one material: the whole garden is one draw call. Sniff vision
## makes it quiet through the material's "desat" value, not by changing colours.
var static_mat: ShaderMaterial
var static_tris := 0
const STATIC_SHADER := """
shader_type spatial;
render_mode cull_back;
uniform float desat = 0.0;
void fragment() {
	vec3 c = COLOR.rgb;
	c = mix(pow((c + vec3(0.055)) / 1.055, vec3(2.4)), c / 12.92, lessThan(c, vec3(0.04045)));
	float l = dot(c, vec3(0.3, 0.59, 0.11));
	vec3 g = vec3(l * 0.82, l * 0.86, l * 0.95) * 1.15;
	ALBEDO = mix(c, g, desat);
	ROUGHNESS = 0.85;
}
"""

func _bake(root: Node3D) -> void:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var col := PackedColorArray()
	var idx := PackedInt32Array()
	var inv := root.global_transform.affine_inverse()
	var found := root.find_children("*", "MeshInstance3D", true, false)
	for node in found:
		var mi := node as MeshInstance3D
		var m := mi.material_override as StandardMaterial3D
		if m == null or mi.mesh == null:
			continue
		var c := m.albedo_color
		var xf: Transform3D = inv * mi.global_transform
		var nb := xf.basis.inverse().transposed()
		var arr := mi.mesh.surface_get_arrays(0)
		var mv: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
		var mn: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
		var base := v.size()
		for i in mv.size():
			v.append(xf * mv[i])
			n.append((nb * mn[i]).normalized())
			col.append(c)
		var mx = arr[Mesh.ARRAY_INDEX]
		if mx == null or (mx as PackedInt32Array).is_empty():
			for i in mv.size():
				idx.append(base + i)
		else:
			for i in (mx as PackedInt32Array):
				idx.append(base + i)
		mi.free()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = v
	arrays[Mesh.ARRAY_NORMAL] = n
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = idx
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	static_tris = idx.size() / 3
	var sh := Shader.new()
	sh.code = STATIC_SHADER
	static_mat = ShaderMaterial.new()
	static_mat.shader = sh
	var out := MeshInstance3D.new()
	out.name = "Baked"
	out.mesh = am
	out.material_override = static_mat
	out.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	root.add_child(out)
