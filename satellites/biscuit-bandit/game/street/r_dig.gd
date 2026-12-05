extends StreetReactor
## 7. The flower bed in the first garden: stand in it and press Grab with
## nothing in reach to dig. Dirt flies; on the third dig a bone turns up.

const DIGS := 3
var bed := StreetWorld.BED
var digs := 0
var dirt: CPUParticles3D
var hole: MeshInstance3D
var mound: MeshInstance3D
var flowers: MeshInstance3D
var bone: StreetCarry
var spot := Vector3.ZERO

var gy := StreetWorld.PAV         # the bed's ground

## Town: the bed's size (long side along the frame's x).
var bed_size := Vector2(3.6, 1.1)

func build() -> void:
	reset_after = 0.0
	if placed:
		gy = at.y
		var along_x := absf(cos(yaw)) > 0.5
		var sz := bed_size if along_x else Vector2(bed_size.y, bed_size.x)
		bed = Rect2(at.x - sz.x * 0.5, at.z - sz.y * 0.5, sz.x, sz.y)
	var long_x := bed.size.x > bed.size.y
	flowers = StreetGeo.baked(func(g: StreetGeo):
		var cols := [Color(0.95, 0.35, 0.45), Color(0.98, 0.85, 0.25), Color(0.75, 0.5, 0.95), Color(0.98, 0.6, 0.2)]
		if placed:
			# soil and a low brick edge (the street's bed is part of its garden)
			var c := bed.get_center()
			g.box(Vector3(bed.size.x, 0.04, bed.size.y), Vector3(c.x, gy + 0.005, c.y), StreetWorld.C_SOIL, false, Basis(), "ground")
			for s in [-1.0, 1.0]:
				g.box(Vector3(bed.size.x + 0.2, 0.14, 0.1), Vector3(c.x, gy + 0.07, c.y + s * (bed.size.y * 0.5 + 0.05)), StreetWorld.C_BRICK, false)
				g.box(Vector3(0.1, 0.14, bed.size.y), Vector3(c.x + s * (bed.size.x * 0.5 + 0.05), gy + 0.07, c.y), StreetWorld.C_BRICK, false)
		var n := int(maxf(bed.size.x, bed.size.y) / 0.85) * 2
		for i in mini(n, 10):
			var x := bed.position.x + 0.35 + (i % 2) * 0.8
			var z := bed.position.y + 0.3 + (i / 2) * 0.85
			if long_x:
				x = bed.position.x + 0.3 + (i / 2) * 0.85
				z = bed.position.y + 0.3 + (i % 2) * (bed.size.y - 0.6)
			g.cyl(0.012, 0.36, Vector3(x, gy + 0.26, z), Color(0.3, 0.55, 0.25), -1.0, 4)
			g.sphere(0.06, Vector3(x, gy + 0.46, z), cols[(i + seed) % 4], Vector3(1, 0.6, 1), 6, 2)        # (step 10: 8x3 -> 6x2, a 12 cm head)
			g.sphere(0.022, Vector3(x, gy + 0.49, z), Color(0.98, 0.95, 0.6), Vector3.ONE, 4, 2))
	flowers.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(flowers)
	dirt = CPUParticles3D.new()
	dirt.emitting = false
	dirt.one_shot = true
	dirt.amount = 22
	dirt.lifetime = 0.8
	dirt.explosiveness = 0.9
	dirt.direction = Vector3(0, 1, 1)
	dirt.spread = 35.0
	dirt.initial_velocity_min = 1.5
	dirt.initial_velocity_max = 2.8
	dirt.gravity = Vector3(0, -9.8, 0)
	dirt.local_coords = false
	var dm := BoxMesh.new()
	dm.size = Vector3(0.05, 0.05, 0.05)
	dm.material = Mk.mat(Color(0.36, 0.25, 0.16))
	dirt.mesh = dm
	add_child(dirt)
	hole = StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.22, 0.01, Vector3.ZERO, Color(0.16, 0.11, 0.08), -1.0, 14)
		g.sphere(0.2, Vector3(0, 0, 0.45), Color(0.4, 0.28, 0.18), Vector3(1.3, 0.35, 1.0), 10, 4))
	hole.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(hole)
	hole.visible = false
	mound = hole

func in_bed(p: Vector3) -> bool:
	return bed.grow(0.15).has_point(Vector2(p.x, p.z))

## The Grab button with nothing to pick up: dig, if the dog is in the bed.
func on_grab_press() -> bool:
	if not in_bed(dog.global_position) or not dog.is_on_floor() or dog.carrying != null:
		return false
	if digs >= DIGS and bone != null and bone.state == "home":
		return false
	_dig()
	return true

func _dig() -> void:
	digs += 1
	var f := dog.forward()
	spot = dog.global_position + f * 0.45
	spot.x = clampf(spot.x, bed.position.x + 0.2, bed.end.x - 0.2)
	spot.z = clampf(spot.z, bed.position.y + 0.2, bed.end.y - 0.2)
	spot.y = gy + 0.08
	dirt.global_position = spot
	dirt.direction = Vector3(-f.x, 1.2, -f.z)
	dirt.restart()
	dirt.emitting = true
	dog.body.land(0.5)
	street.sfx.play("dig")
	hole.global_position = spot + Vector3(0, 0.005, 0)
	hole.rotation.y = dog.heading
	hole.visible = true
	hole.scale = Vector3.ONE * (0.5 + 0.25 * minf(digs, DIGS))
	if digs == DIGS:
		# a bone turns up, and a flower goes flying
		bone = make_carry("bone", Transform3D(Basis(Vector3.UP, dog.heading + 0.4), spot + Vector3(0, 0.1, 0)))
		bone.rb.linear_velocity = Vector3(0, 2.2, 0) - f * 0.6
		var fl := Mk.sphere(self, 0.06, Vector3.ZERO, Color(0.95, 0.35, 0.45), "", Vector3(1, 0.6, 1))
		StreetReactor.fling(self, fl, spot + Vector3(0, 0.4, 0), Vector3(-f.x * 1.5, 3.0, -f.z * 1.5), 1.0)
		fire("bone", spot, 10.0, "hey")
	else:
		dirty = true

func poke() -> void:
	while digs < DIGS:
		_dig()

func tick(dt: float) -> void:
	since += dt

func snapshot() -> Dictionary:
	return {"digs": digs, "bone": bone.state if bone else "", "in_bed": in_bed(dog.global_position)}
