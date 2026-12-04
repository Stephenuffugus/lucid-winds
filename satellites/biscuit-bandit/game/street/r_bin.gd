extends StreetReactor
## 1. Bins: run into one and it tips, rolls a little and spills rubbish the
## dog can carry. A wheelie bin (box, lid on a hinge) or a round metal dustbin
## (rolls on its side when nudged).

var round_bin := false
var home := Transform3D()
var rb: RigidBody3D
var lid: Node3D
var tipped := false
var tip_t := 0.0
var push_t := 0.0
var spilled := false
var nudge_cd := 0.0
var h := 1.0
var r := 0.32
var tip_dir := Vector3.ZERO

func config(at: Vector3, yaw: float, is_round: bool) -> void:
	round_bin = is_round
	h = 0.72 if is_round else 1.02
	r = 0.28 if is_round else 0.33
	home = Transform3D(Basis(Vector3.UP, yaw), at + Vector3(0, h * 0.5 + 0.005, 0))

func build() -> void:
	rb = RigidBody3D.new()
	rb.collision_layer = Mk.L_WORLD
	rb.collision_mask = Mk.L_WORLD | StreetWorld.L_PROP
	rb.mass = 5.0 if round_bin else 9.0
	rb.center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	rb.center_of_mass = Vector3(0, -h * 0.1, 0)
	rb.angular_damp = 0.5 if round_bin else 0.8
	rb.linear_damp = 0.6
	rb.can_sleep = true
	var pm := PhysicsMaterial.new()
	pm.friction = 0.5 if round_bin else 0.9
	rb.physics_material_override = pm
	var cs := CollisionShape3D.new()
	if round_bin:
		var cy := CylinderShape3D.new()
		cy.radius = r
		cy.height = h
		cs.shape = cy
	else:
		var bs := BoxShape3D.new()
		bs.size = Vector3(0.6, h, 0.7)
		cs.shape = bs
	rb.add_child(cs)
	add_child(rb)
	rb.global_transform = home
	var body: MeshInstance3D
	if round_bin:
		body = StreetGeo.baked(func(g: StreetGeo):
			g.cyl(r, h, Vector3.ZERO, Color(0.62, 0.64, 0.66), r * 0.92, 14)
			for y in [-0.2, 0.05, 0.28]:
				g.cyl(r + 0.012, 0.03, Vector3(0, y, 0), Color(0.5, 0.52, 0.55), -1.0, 14)
			g.cyl(r * 0.6, 0.02, Vector3(0, h * 0.5 - 0.005, 0), Color(0.15, 0.13, 0.12), -1.0, 10))
	else:
		body = StreetGeo.baked(func(g: StreetGeo):
			g.box(Vector3(0.6, h, 0.7), Vector3.ZERO, Color(0.2, 0.42, 0.3))
			g.box(Vector3(0.5, 0.02, 0.58), Vector3(0, h * 0.5 + 0.005, 0.02), Color(0.1, 0.1, 0.1), false)
			g.box(Vector3(0.64, 0.06, 0.08), Vector3(0, h * 0.5 - 0.1, 0.38), Color(0.15, 0.3, 0.22), false)
			for sx in [-0.24, 0.24]:
				g.cyl(0.09, 0.05, Vector3(sx, -h * 0.5 + 0.08, 0.36), Color(0.1, 0.1, 0.1), -1.0, 10, "build", Basis(Vector3.BACK, PI * 0.5)))
	rb.add_child(body)
	lid = Node3D.new()
	rb.add_child(lid)
	if round_bin:
		lid.position = Vector3(0, h * 0.5, 0)
		var lm := StreetGeo.baked(func(g: StreetGeo):
			g.cyl(r + 0.02, 0.05, Vector3(0, 0.025, 0), Color(0.55, 0.57, 0.6), r * 0.8, 14)
			g.box(Vector3(0.16, 0.04, 0.04), Vector3(0, 0.08, 0), Color(0.4, 0.4, 0.42)))
		lid.add_child(lm)
	else:
		lid.position = Vector3(0, h * 0.5, 0.36)
		var lm2 := StreetGeo.baked(func(g: StreetGeo):
			g.box(Vector3(0.64, 0.05, 0.76), Vector3(0, 0.025, -0.38), Color(0.24, 0.48, 0.34)))
		lid.add_child(lm2)

func tick(dt: float) -> void:
	since += dt
	nudge_cd = maxf(0.0, nudge_cd - dt)
	var c := rb.global_position
	if not tipped:
		var up := rb.global_basis.y
		if up.y < 0.55:
			_tip(Vector3(up.x, 0, up.z).normalized())
			fall_t = -1.0
			return
		# the dog shoves into it, or lands on it
		if dog_pushing(c, r):
			push_t += dt
		else:
			push_t = maxf(0.0, push_t - dt * 2.0)
		var on_top := dog.global_position.y > c.y + h * 0.3 and dog_dist(c) < r + 0.25
		if push_t > 0.12 or on_top or (dog_dist(c) < r + 0.5 and dog.ground_speed > 5.0):
			_shove(dog.forward())
	else:
		tip_t += dt
		if fall_t >= 0.0:
			_fall(dt)
		# lid swings open, rubbish spills once it is down
		lid.rotation.x = lerpf(lid.rotation.x, -1.9 if not round_bin else 0.0, minf(1.0, dt * 6.0))
		if round_bin and not lid.top_level and tip_t > 0.25:
			# the dustbin lid comes off and rolls away
			var lp := lid.global_transform
			lid.top_level = true
			lid.global_transform = lp
			lid_v = Vector3(tip_dir.x, 1.5, tip_dir.z) * 1.6
		if lid.top_level:
			lid_v.y -= 9.8 * dt
			lid.global_position += lid_v * dt
			var gy := world.ground_y(lid.global_position.x, lid.global_position.z)
			if lid.global_position.y < gy + 0.03:
				lid.global_position.y = gy + 0.03
				lid_v = Vector3(lid_v.x * 0.6, 0, lid_v.z * 0.6)
				lid.rotation = lid.rotation.lerp(Vector3(PI * 0.5, lid.rotation.y, 0), minf(1.0, dt * 8.0))
		if not spilled and tip_t > 0.35:
			_spill()
		# nudged while down: it rolls on
		if nudge_cd <= 0.0 and dog_pushing(c, r):
			var f2 := dog.forward()
			rb.apply_central_impulse(Vector3(f2.x, 0.05, f2.z) * rb.mass * 1.4)
			nudge_cd = 0.4
			street.sfx.play("bump")

var lid_v := Vector3.ZERO

## Over it goes: a quick fall about the base edge (scripted, 0.4 s: a
## physics shove only slid it), then physics takes over for the roll.
var fall_t := -1.0
var fall_from := Transform3D()
var fall_pivot := Vector3.ZERO
var fall_axis := Vector3.RIGHT
const FALL := 0.4
func _shove(f: Vector3) -> void:
	f = Vector3(f.x, 0, f.z).normalized()
	rb.freeze_mode = RigidBody3D.FREEZE_MODE_KINEMATIC
	rb.freeze = true
	fall_from = rb.global_transform
	var base := rb.global_position - Vector3(0, h * 0.5, 0)
	var half := r if round_bin else 0.35
	fall_pivot = base + f * half
	fall_axis = Vector3.UP.cross(f).normalized()
	fall_t = 0.0
	_tip(f)

func _fall(dt: float) -> void:
	fall_t += dt
	var k := minf(1.0, fall_t / FALL)
	var ang := -k * k * PI * 0.5
	var rot := Basis(fall_axis, -ang)
	var xf := fall_from
	xf.origin = fall_pivot + rot * (fall_from.origin - fall_pivot) + Vector3(0, 0.01, 0)
	xf.basis = rot * fall_from.basis
	rb.global_transform = xf
	if k >= 1.0:
		fall_t = -1.0
		rb.freeze = false
		rb.linear_velocity = tip_dir * 0.6
		if round_bin:
			rb.angular_velocity = rb.global_basis.y * 2.5 * signf(sin(float(rid.hash())) + 0.01)

func _tip(dir: Vector3) -> void:
	tipped = true
	tip_t = 0.0
	tip_dir = dir
	street.sfx.play("tip")
	fire("bin", rb.global_position, 10.0, "hey")

func _spill() -> void:
	spilled = true
	var kinds := ["can", "can", "paper"] if round_bin else ["carton", "peel", "paper"]
	var mouth := rb.global_position + rb.global_basis.y * h * 0.55
	mouth.y = maxf(mouth.y, world.ground_y(mouth.x, mouth.z) + 0.15)
	for i in kinds.size():
		var a := (i - 1) * 0.6
		var d := tip_dir.rotated(Vector3.UP, a)
		var c := make_carry(kinds[i], Transform3D(Basis(Vector3.UP, a * 2.0), mouth + d * 0.15 + Vector3(0, 0.05 * i, 0)))
		c.rb.linear_velocity = d * (1.3 + i * 0.35) + Vector3(0, 1.0, 0)

func poke() -> void:
	if tipped:
		return
	_shove(Vector3(0, 0, 1).rotated(Vector3.UP, home.basis.get_euler().y + 0.6))

func tidy() -> void:
	for c in carries.duplicate():
		if c.state != "carried":
			drop_carry(c)
	fall_t = -1.0
	rb.freeze = false
	rb.global_transform = home
	rb.linear_velocity = Vector3.ZERO
	rb.angular_velocity = Vector3.ZERO
	lid.top_level = false
	lid.rotation = Vector3.ZERO
	lid.position = Vector3(0, h * 0.5, 0) if round_bin else Vector3(0, h * 0.5, 0.36)
	tipped = false
	spilled = false
	push_t = 0.0
	dirty = false

func snapshot() -> Dictionary:
	return {"tipped": tipped, "spilled": spilled, "up": snappedf(rb.global_basis.y.y, 0.01), "pos": Item._v(rb.global_position),
		"rubbish": carries.size(), "round": round_bin}
