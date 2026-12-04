extends StreetReactor
## 6. The puddle on the green's path: splash through it and the dog leaves
## wet paw prints that fade. One MultiMesh draws every print (one draw call).

const R := 0.85
const PRINTS := 36
const PRINT_LIFE := 9.0
var wet_t := 0.0
var splashes := 0
var cd := 0.0
var spray: CPUParticles3D
var mm: MultiMesh
var mmi: MultiMeshInstance3D
var prints: Array = []           # [pos, yaw, age]
var next_i := 0
var travel := 0.0
var last_pos := Vector3.ZERO
var side := 1.0
var placed_n := 0

func build() -> void:
	reset_after = 0.0
	if not placed:
		at = StreetWorld.PUDDLE
	var pd := StreetGeo.baked(func(g: StreetGeo):
		g.cyl(1.0, 0.012, at + Vector3(0, 0.016, 0), Color(0.36, 0.46, 0.58), -1.0, 20, "build", Basis.from_scale(Vector3(R, 1.0, R * 0.7)))
		g.cyl(1.0, 0.008, at + Vector3(0, 0.013, 0), Color(0.42, 0.38, 0.33), -1.0, 20, "build", Basis.from_scale(Vector3(R + 0.1, 1.0, (R + 0.1) * 0.72)))
		g.sphere(0.12, at + Vector3(-0.25, 0.024, -0.1), Color(0.75, 0.85, 0.95), Vector3(1.6, 0.05, 0.5), 8, 2))
	pd.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(pd)
	spray = CPUParticles3D.new()
	spray.emitting = false
	spray.one_shot = true
	spray.amount = 28
	spray.lifetime = 0.7
	spray.explosiveness = 0.95
	spray.direction = Vector3.UP
	spray.spread = 55.0
	spray.initial_velocity_min = 1.6
	spray.initial_velocity_max = 3.0
	spray.gravity = Vector3(0, -9.8, 0)
	var dm := SphereMesh.new()
	dm.radius = 0.025
	dm.height = 0.05
	dm.radial_segments = 6
	dm.rings = 3
	dm.material = Mk.mat(Color(0.75, 0.86, 0.98), 0.1, 0.3)
	spray.mesh = dm
	add_child(spray)
	# the print pool: 5 blobs per print (pad + four toes)
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	var pm := CylinderMesh.new()
	pm.top_radius = 0.5
	pm.bottom_radius = 0.5
	pm.height = 1.0
	pm.radial_segments = 8
	pm.rings = 0
	pm.cap_bottom = false
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	pm.material = m
	mm.mesh = pm
	mm.instance_count = PRINTS * 5
	for i in mm.instance_count:
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * 0.001), Vector3(0, -5, 0)))
		mm.set_instance_color(i, Color(0.2, 0.17, 0.14, 0.0))
	mmi = MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mmi.top_level = true
	add_child(mmi)
	for i in PRINTS:
		prints.append([Vector3.ZERO, 0.0, 999.0])

func tick(dt: float) -> void:
	cd = maxf(0.0, cd - dt)
	var dp := dog.global_position
	var flat := Vector2((dp.x - at.x) / R, (dp.z - at.z) / (R * 0.7)).length()
	if flat < 1.0 and dog.is_on_floor():
		if wet_t < 13.0 or cd <= 0.0:
			if dog.ground_speed > 0.8 and cd <= 0.0:
				_splash()
		wet_t = 14.0
	else:
		wet_t = maxf(0.0, wet_t - dt)
	# wet paws leave prints every 0.34 m, left and right
	if wet_t > 0.0 and flat >= 1.0 and dog.is_on_floor():
		travel += Vector2(dp.x - last_pos.x, dp.z - last_pos.z).length()
		if travel > 0.34:
			travel = 0.0
			side = -side
			var f := dog.forward()
			var r := Vector3(-f.z, 0, f.x)
			_print(dp + r * side * 0.08 - f * 0.1, dog.heading, wet_t / 14.0)
	last_pos = dp
	_age(dt)

func _splash() -> void:
	cd = 1.0
	splashes += 1
	spray.global_position = dog.global_position + Vector3(0, 0.05, 0)
	spray.restart()
	spray.emitting = true
	street.sfx.play("splash")
	var mood := "laugh"
	var heat := 0.0
	if street.person_near(dog.global_position, 2.5):
		mood = "gasp"
		heat = 6.0
	fire("splash", dog.global_position, heat, mood)

func _print(p: Vector3, yaw: float, strength: float) -> void:
	prints[next_i] = [p, yaw, 0.0, clampf(strength, 0.35, 1.0)]
	next_i = (next_i + 1) % PRINTS
	placed_n += 1

const TOES := [Vector2(-0.045, -0.07), Vector2(-0.016, -0.09), Vector2(0.016, -0.09), Vector2(0.045, -0.07)]
func _age(dt: float) -> void:
	var alive := 0
	for pr in prints:
		if pr[2] < PRINT_LIFE:
			alive += 1
	mmi.visible = alive > 0
	if alive == 0:
		return
	for i in PRINTS:
		var pr: Array = prints[i]
		if pr[2] > PRINT_LIFE + 1.0:
			continue
		pr[2] += dt
		var a: float = clampf(1.0 - pr[2] / PRINT_LIFE, 0.0, 1.0) * 0.6 * (pr[3] if pr.size() > 3 else 1.0)
		var b := Basis(Vector3.UP, pr[1])
		var base: Vector3 = pr[0]
		var y := base.y + 0.012
		mm.set_instance_transform(i * 5, Transform3D(b * Basis.from_scale(Vector3(0.075, 0.006, 0.065)), Vector3(base.x, y, base.z)))
		mm.set_instance_color(i * 5, Color(0.22, 0.18, 0.15, a))
		for k in 4:
			var t: Vector2 = TOES[k]
			var off := b * Vector3(t.x, 0, t.y)
			mm.set_instance_transform(i * 5 + 1 + k, Transform3D(Basis.from_scale(Vector3(0.03, 0.006, 0.034)), Vector3(base.x, y, base.z) + off))
			mm.set_instance_color(i * 5 + 1 + k, Color(0.22, 0.18, 0.15, a))

func poke() -> void:
	_splash()

func visible_prints() -> int:
	var n := 0
	for pr in prints:
		if pr[2] < PRINT_LIFE:
			n += 1
	return n

func snapshot() -> Dictionary:
	return {"splashes": splashes, "wet": snappedf(wet_t, 0.1), "prints": visible_prints(), "placed": placed_n}
