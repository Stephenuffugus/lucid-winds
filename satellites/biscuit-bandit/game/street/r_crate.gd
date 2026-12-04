extends StreetReactor
## 2. The crate of oranges outside the shop: shove it (or land on it) and it
## bursts; the oranges roll down the ramp and off the kerb. Each can be carried.

const N := 10
var stand_h := 0.4               # the crate sits this high (the street: on its stand on the forecourt)
var top_dy := -0.1               # the dog above at.y + top_dy and close: it landed on the crate
var push_r := 0.45
var fruit_col := Color(0.98, 0.56, 0.1)
var stamp_id := "oranges"
var crate: Node3D
var fruit: MeshInstance3D
var burst := false
var push_t := 0.0
var fall_t := -1.0

## Town: "ground" (a crate on the pavement by a shop door) or "stall" (on a market counter).
func config(style: String) -> void:
	if style == "stall":
		stamp_id = "stall"
		stand_h = 0.905
		push_r = 1.25                # the stall is 2.6 m long: a bump at either end counts
		top_dy = -0.1
	else:
		stand_h = 0.0
		top_dy = 0.22

func build() -> void:
	if placed:
		at = at + Vector3(0, stand_h, 0)
	else:
		at = StreetWorld.CRATE + Vector3(0, 0.4, 0)
	crate = Node3D.new()
	add_child(crate)
	crate.global_position = at
	crate.rotation.y = yaw
	body_mesh = StreetGeo.baked(func(g: StreetGeo):
		g.box(Vector3(0.62, 0.04, 0.45), Vector3(0, 0.02, 0), Color(0.62, 0.46, 0.3), false)
		for y in [0.09, 0.22]:
			g.box(Vector3(0.62, 0.08, 0.03), Vector3(0, y, -0.21), Color(0.66, 0.5, 0.32), false)
			g.box(Vector3(0.62, 0.08, 0.03), Vector3(0, y, 0.21), Color(0.66, 0.5, 0.32), false)
			g.box(Vector3(0.03, 0.08, 0.45), Vector3(-0.3, y, 0), Color(0.66, 0.5, 0.32), false)
			g.box(Vector3(0.03, 0.08, 0.45), Vector3(0.3, y, 0), Color(0.66, 0.5, 0.32), false)
		for cx in [-0.3, 0.3]:
			for cz in [-0.21, 0.21]:
				g.box(Vector3(0.04, 0.3, 0.04), Vector3(cx, 0.15, cz), Color(0.5, 0.36, 0.22), false))
	var body := body_mesh
	crate.add_child(body)
	fruit = StreetGeo.baked(func(g: StreetGeo):
		for i in 12:
			g.sphere(0.065, Vector3(-0.2 + (i % 4) * 0.135, 0.28 + (0.04 if i % 3 == 0 else 0.0), -0.13 + (i / 4) * 0.13), fruit_col, Vector3.ONE, 8, 4))
	crate.add_child(fruit)
	# the fruit rides in the crate mesh while full (one draw call)
	body.visible = false
	full = MeshInstance3D.new()
	full.material_override = StreetGeo.shared_mat()
	var arr_a: Array = body.mesh.surface_get_arrays(0)
	var arr_b: Array = fruit.mesh.surface_get_arrays(0)
	full.mesh = _join(arr_a, arr_b)
	crate.add_child(full)
	fruit.visible = false
	# a little stand collider so the dog bumps into it rather than through it
	var sb := StaticBody3D.new()
	sb.collision_layer = Mk.L_WORLD
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = Vector3(0.62, 0.32, 0.45)
	cs.shape = bs
	cs.position = Vector3(0, 0.16, 0)
	sb.add_child(cs)
	crate.add_child(sb)
	crate_body = sb

var crate_body: StaticBody3D
var full: MeshInstance3D
var body_mesh: MeshInstance3D

func _join(a: Array, b: Array) -> ArrayMesh:
	var out := []
	out.resize(Mesh.ARRAY_MAX)
	var V := PackedVector3Array(a[Mesh.ARRAY_VERTEX])
	var N := PackedVector3Array(a[Mesh.ARRAY_NORMAL])
	var C := PackedColorArray(a[Mesh.ARRAY_COLOR])
	var I := PackedInt32Array(a[Mesh.ARRAY_INDEX])
	var base := V.size()
	V.append_array(b[Mesh.ARRAY_VERTEX])
	N.append_array(b[Mesh.ARRAY_NORMAL])
	C.append_array(b[Mesh.ARRAY_COLOR])
	for k in (b[Mesh.ARRAY_INDEX] as PackedInt32Array):
		I.append(base + k)
	out[Mesh.ARRAY_VERTEX] = V
	out[Mesh.ARRAY_NORMAL] = N
	out[Mesh.ARRAY_COLOR] = C
	out[Mesh.ARRAY_INDEX] = I
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, out)
	return am

func tick(dt: float) -> void:
	since += dt
	if not burst:
		# the crate sits on the stand, 0.4 m up: the dog shoves the stand or the crate
		var c := at
		if dog_pushing(c, push_r):
			push_t += dt
		else:
			push_t = maxf(0.0, push_t - dt * 2.0)
		var on_top := dog.global_position.y > at.y + top_dy and dog_dist(c) < 0.6
		if push_t > 0.12 or on_top or (dog_dist(c) < 0.9 and dog.ground_speed > 5.0):
			_burst()
	elif fall_t >= 0.0:
		fall_t += dt
		var k := minf(1.0, fall_t / 0.35)
		crate.rotation.z = lerpf(0.0, 1.75, k * k)
		crate.global_position = at + frame.basis * Vector3(-0.35 * k, 0, 0) + Vector3(0, -maxf(stand_h, 0.0) * k * k, 0)
		if k >= 1.0:
			fall_t = -1.0

func _burst() -> void:
	burst = true
	fall_t = 0.0
	full.visible = false
	body_mesh.visible = true
	crate_body.collision_layer = 0
	street.sfx.play("crash")
	var rng := RandomNumberGenerator.new()
	rng.seed = 21 + fires
	for i in N:
		var p := at + frame.basis * Vector3(-0.2 + (i % 4) * 0.13, 0.32 + (i / 4) * 0.06, -0.13 + (i % 3) * 0.13)
		var c := make_carry("orange", Transform3D(Basis(), p))
		var v := Vector3(rng.randf_range(-2.2, -0.6), rng.randf_range(0.6, 1.8), rng.randf_range(-0.6, 0.9))
		c.rb.linear_velocity = frame.basis * v
	# two slats fly off
	for i in 2:
		var slat := Mk.box(self, Vector3(0.5, 0.07, 0.03), Vector3.ZERO, Color(0.66, 0.5, 0.32))
		StreetReactor.fling(self, slat, at + frame.basis * Vector3(0, 0.2, 0.2 * (i * 2 - 1)), frame.basis * Vector3(-1.0, 2.6, 1.4 * (i * 2 - 1)), 1.0)
	fire(stamp_id, at, 15.0, "gasp")

func poke() -> void:
	if not burst:
		_burst()

func tidy() -> void:
	for c in carries.duplicate():
		if c.state != "carried":
			drop_carry(c)
	burst = false
	fall_t = -1.0
	crate.rotation = Vector3(0, yaw, 0)
	crate.global_position = at
	full.visible = true
	body_mesh.visible = false
	crate_body.collision_layer = Mk.L_WORLD
	push_t = 0.0
	dirty = false

func snapshot() -> Dictionary:
	var rolled := 0
	var down := 0
	for c in carries:
		var p: Vector3 = c.pos()
		if p.x < StreetWorld.RAMP_X.y - 0.5:
			rolled += 1
		if p.y < StreetWorld.FORECOURT_Y - 0.1:
			down += 1
	return {"burst": burst, "oranges": carries.size(), "rolled_west": rolled, "below_forecourt": down}
