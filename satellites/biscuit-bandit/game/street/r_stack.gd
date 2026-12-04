extends StreetReactor
## 10. (town, the harbour) A stack of empty fish crates on the quay: shove it,
## run into it or land on it and it tumbles; the crates clatter about and lie
## where they fall until the quay tidies itself. One MultiMesh draws every
## crate (one draw call). Placed only (place() before add_child).

const SIZE := Vector3(0.62, 0.26, 0.42)
const LAYOUT := [[-0.66, 0], [0.0, 0], [0.66, 0], [-0.33, 1], [0.33, 1], [0.0, 2]]
const COLS := [Color(0.22, 0.48, 0.78), Color(0.22, 0.48, 0.78), Color(0.9, 0.3, 0.25), Color(0.22, 0.48, 0.78), Color(0.95, 0.75, 0.2), Color(0.22, 0.48, 0.78)]
var bodies: Array = []
var homes: Array = []
var mm: MultiMesh
var down := false
var push_t := 0.0
var tumbles := 0
var awake_t := 0.0

func build() -> void:
	reset_after = 70.0
	if not placed:
		place(Vector3(0, 0.05, 0))
	for k in LAYOUT.size():
		var lp := Vector3(LAYOUT[k][0], SIZE.y * 0.5 + LAYOUT[k][1] * (SIZE.y + 0.01) + 0.01, 0.0)
		var xf := Transform3D(frame.basis * Basis(Vector3.UP, (k % 2) * 0.08 - 0.04), frame * lp)
		homes.append(xf)
		var rb := RigidBody3D.new()
		rb.collision_layer = Mk.L_WORLD
		rb.collision_mask = Mk.L_WORLD | StreetWorld.L_PROP
		rb.mass = 1.5
		rb.linear_damp = 0.4
		rb.angular_damp = 0.8
		rb.freeze = true
		var pm := PhysicsMaterial.new()
		pm.friction = 0.7
		pm.bounce = 0.1
		rb.physics_material_override = pm
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = SIZE
		cs.shape = bs
		rb.add_child(cs)
		add_child(rb)
		rb.global_transform = xf
		bodies.append(rb)
	# one crate shape: an open plastic box with hand slots, white so each instance takes its own colour
	var crate := StreetGeo.baked(func(g: StreetGeo):
		var w := Color(0.95, 0.95, 0.95)
		var h := SIZE.y
		g.box(Vector3(SIZE.x, 0.03, SIZE.z), Vector3(0, -h * 0.5 + 0.015, 0), w.darkened(0.25), false)
		for s in [-1.0, 1.0]:
			g.box(Vector3(SIZE.x, h, 0.03), Vector3(0, 0, s * (SIZE.z * 0.5 - 0.015)), w, false)
			g.box(Vector3(0.03, h, SIZE.z), Vector3(s * (SIZE.x * 0.5 - 0.015), 0, 0), w, false)
			g.box(Vector3(0.035, 0.05, 0.16), Vector3(s * (SIZE.x * 0.5 - 0.005), h * 0.28, 0), Color(0.1, 0.1, 0.12), false))
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = crate.mesh
	crate.free()
	mm.instance_count = bodies.size()
	mm.custom_aabb = AABB(Vector3(-8, -2, -8), Vector3(16, 6, 16))
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.material_override = StreetGeo.shared_mat()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.top_level = true
	add_child(mi)
	mi.global_transform = Transform3D(Basis(), at)
	for k in bodies.size():
		mm.set_instance_color(k, COLS[k % COLS.size()])
	_draw()

func _draw() -> void:
	var off := Transform3D(Basis(), -at)
	for k in bodies.size():
		mm.set_instance_transform(k, off * (bodies[k] as RigidBody3D).global_transform)

func tick(dt: float) -> void:
	since += dt
	var c := at + Vector3(0, 0.3, 0)
	if not down:
		if dog_pushing(c, 1.0):
			push_t += dt
		else:
			push_t = maxf(0.0, push_t - dt * 2.0)
		var on_top := dog.global_position.y > at.y + 0.35 and dog_dist(c) < 1.1
		if push_t > 0.12 or on_top or (dog_dist(c) < 1.4 and dog.ground_speed > 5.0):
			_tumble(dog.forward())
		return
	if awake_t > 0.0:
		awake_t -= dt
		_draw()

func _tumble(f: Vector3) -> void:
	down = true
	awake_t = 6.0
	tumbles += 1
	f = Vector3(f.x, 0, f.z).normalized()
	var side := Vector3(-f.z, 0, f.x)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed + tumbles
	for k in bodies.size():
		var rb: RigidBody3D = bodies[k]
		rb.freeze = false
		var lvl: float = LAYOUT[k][1]
		rb.linear_velocity = f * rng.randf_range(1.2, 2.4) + side * rng.randf_range(-1.2, 1.2) + Vector3(0, 0.8 + lvl * 0.9, 0)
		rb.angular_velocity = Vector3(rng.randf_range(-6, 6), rng.randf_range(-3, 3), rng.randf_range(-6, 6))
	street.sfx.play("crash")
	fire("crates", at, 10.0, "hey")

func poke() -> void:
	if not down:
		_tumble(frame.basis * Vector3(0, 0, 1))

func tidy() -> void:
	for k in bodies.size():
		var rb: RigidBody3D = bodies[k]
		rb.freeze = true
		rb.linear_velocity = Vector3.ZERO
		rb.angular_velocity = Vector3.ZERO
		rb.global_transform = homes[k]
	down = false
	push_t = 0.0
	awake_t = 0.0
	dirty = false
	_draw()

func snapshot() -> Dictionary:
	var spread := 0.0
	var low := 0
	for rb in bodies:
		var p: Vector3 = (rb as RigidBody3D).global_position
		spread = maxf(spread, Vector2(p.x - at.x, p.z - at.z).length())
		if p.y < at.y + SIZE.y:
			low += 1
	return {"down": down, "tumbles": tumbles, "spread": snappedf(spread, 0.01), "on_ground": low}
