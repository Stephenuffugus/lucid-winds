extends StreetReactor
## HOME's own small answers (the book, part 5), each a kit reaction placed in a
## spot: `config(kind)` then as any placed reaction. Kinds:
##   "chalk"   (13) the child's chalk on the south pavement: walk through it and
##             bright chalk paw prints follow her for 20 s (one MultiMesh); the
##             child giggles ("laugh").
##   "conkers" (25) bark under the big tree on the green: conkers rain down, one
##             bounces off her head ("boing"), she sneezes (a shake).
##   "bell"    (28) the baker's bell pull: a jump at it rings the bell over her
##             door; whoever sees looks round ("Hello?": mood "oh").
##   "swing"   the child's swing on her tree: shove it and it swings, slowly
##             settling; the child laughs.
## Local frame: placed at `at`, facing `yaw` (wp(local) gives a world point).

const CHALK_LIFE := 20.0
const PRINTS := 24
var kind := "chalk"
var area := Rect2(-2.4, -0.7, 4.8, 1.4)     # chalk: the drawing, local x/z
var chalky := 0.0                           # seconds of chalk left on her paws
var last_p := Vector3.INF
var prints: Array = []
var next_i := 0
var mm: MultiMesh
var mmi: MultiMeshInstance3D
var visits := 0
var on_it := false
var bell: Node3D
var bell_swing := 0.0
var bell_t := 0.0
var rung := 0
var seat: Node3D
var swing_a := 0.0
var swing_v := 0.0
var pushes := 0
var falls := 0
var cool := 0.0

func config(k: String, w := 4.8, d := 1.4) -> void:
	kind = k
	area = Rect2(-w * 0.5, -d * 0.5, w, d)

func build() -> void:
	reset_after = 0.0
	match kind:
		"chalk": _build_chalk()
		"conkers": pass
		"bell": _build_bell()
		"swing": _build_swing()

# ---------------------------------------------------------------- chalk
func _build_chalk() -> void:
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	var pm := PlaneMesh.new()
	pm.size = Vector2(0.15, 0.17)
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	pm.material = m
	mm.mesh = pm
	mm.instance_count = PRINTS
	for i in PRINTS:
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * 0.001), Vector3(0, -5, 0)))
		mm.set_instance_color(i, Color(1, 1, 1, 0))
		prints.append([Vector3.ZERO, 0.0, 99.0, Color.WHITE])
	mmi = MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mmi.visible = false
	add_child(mmi)

const CHALK_COLS := [Color(0.98, 0.7, 0.8), Color(0.65, 0.85, 0.98), Color(0.98, 0.92, 0.55), Color(0.98, 0.98, 0.95)]

func _chalk_tick(dt: float) -> void:
	var p := dog.global_position
	var lp := frame.affine_inverse() * p
	var now := area.has_point(Vector2(lp.x, lp.z)) and p.y < at.y + 0.4
	if now and not on_it:
		visits += 1
		fire("chalk", p, 0.0, "laugh")
	on_it = now
	if now:
		chalky = CHALK_LIFE
	chalky = maxf(0.0, chalky - dt)
	if chalky > 0.0 and dog.ground_speed > 0.3:
		if last_p == Vector3.INF or Vector2(p.x - last_p.x, p.z - last_p.z).length() > 0.36:
			var side := 0.09 if next_i % 2 == 0 else -0.09
			var f: Vector3 = dog.forward()
			var r := Vector3(-f.z, 0, f.x)
			prints[next_i] = [p + r * side, dog.heading, 0.0, CHALK_COLS[(visits + next_i / 4) % CHALK_COLS.size()], chalky / CHALK_LIFE]
			next_i = (next_i + 1) % PRINTS
			last_p = p
	var alive := 0
	for i in PRINTS:
		var pr: Array = prints[i]
		if pr[2] > CHALK_LIFE:
			continue
		pr[2] += dt
		alive += 1
		var a := clampf(1.0 - float(pr[2]) / CHALK_LIFE, 0.0, 1.0) * 0.9 * clampf(float(pr[4]) + 0.3, 0.0, 1.0)
		var c: Color = pr[3]
		c.a = a
		mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, pr[1]), (pr[0] as Vector3) + Vector3(0, 0.012, 0)))
		mm.set_instance_color(i, c)
	mmi.visible = alive > 0

# ---------------------------------------------------------------- conkers
func on_bark(p: Vector3, radius: float) -> void:
	if kind != "conkers" or cool > 0.0:
		return
	if Vector2(p.x - at.x, p.z - at.z).length() > 5.5:
		return
	cool = 4.0
	visits += 1
	var rng := RandomNumberGenerator.new()
	rng.seed = seed + visits
	for k in 7:
		var c := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.05
		sm.height = 0.1
		sm.radial_segments = 6
		sm.rings = 3
		sm.material = Mk.mat(Color(0.5, 0.25, 0.12), 0.0, 0.5)
		c.mesh = sm
		var from := at + Vector3(rng.randf_range(-2.0, 2.0), 4.5 + rng.randf_range(0, 1.5), rng.randf_range(-2.0, 2.0))
		if k == 0:
			from = dog.global_position + Vector3(0, 3.2, 0)          # the one that bounces off her head
		StreetReactor.fling(self, c, from, Vector3(rng.randf_range(-0.6, 0.6), -0.5, rng.randf_range(-0.6, 0.6)), 1.4)
	get_tree().create_timer(0.75).timeout.connect(func():
		if is_instance_valid(self) and street and street.get("sfx"):
			street.sfx.play("bounce")
			if dog.has_method("set_mood"):
				dog.call("set_mood", "excited", 1.0, 1.5))
	fire("conkers", p, 0.0, "laugh")

# ---------------------------------------------------------------- the bell
func _build_bell() -> void:
	bell = Node3D.new()
	add_child(bell)
	bell.global_position = wp(Vector3(0, 2.45, 0))
	var b := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 0.05
	cm.bottom_radius = 0.12
	cm.height = 0.16
	cm.radial_segments = 8
	cm.material = Mk.mat(Color(0.88, 0.7, 0.28), 0.6, 0.3)
	b.mesh = cm
	b.position = Vector3(0, -0.1, 0)
	bell.add_child(b)

func _bell_tick(dt: float) -> void:
	bell_t = maxf(0.0, bell_t - dt)
	bell_swing = move_toward(bell_swing, 0.0, dt * 0.5)
	bell.rotation = Vector3(sin(Time.get_ticks_msec() * 0.018) * bell_swing, 0, 0)
	var pull := wp(Vector3(0.75, 1.7, 0))
	var p := dog.global_position
	if bell_t <= 0.0 and Vector2(p.x - pull.x, p.z - pull.z).length() < 0.75 and p.y > at.y + 0.35:
		bell_t = 3.0
		bell_swing = 0.6
		rung += 1
		street.sfx.play("stamp")
		fire("bell", p, 4.0 if rung > 1 else 0.0, "oh")

# ---------------------------------------------------------------- the swing
func _build_swing() -> void:
	seat = Node3D.new()
	add_child(seat)
	seat.global_position = wp(Vector3(0, 2.6, 0))
	seat.global_basis = frame.basis
	var mesh := StreetGeo.baked(func(g: StreetGeo):
		for sx in [-0.28, 0.28]:
			g.box(Vector3(0.03, 2.2, 0.03), Vector3(sx, -1.1, 0), Color(0.85, 0.8, 0.65), false)
		g.box(Vector3(0.7, 0.05, 0.28), Vector3(0, -2.2, 0), Color(0.82, 0.25, 0.22), false))
	mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	seat.add_child(mesh)

func _swing_tick(dt: float) -> void:
	var low := wp(Vector3(0, 0.4, sin(swing_a) * 2.2))
	if dog_pushing(low, 0.35) and absf(swing_v) < 1.2:
		var f: Vector3 = dog.forward()
		var along := (frame.basis * Vector3(0, 0, 1)).dot(f)
		swing_v += signf(along if absf(along) > 0.1 else 1.0) * 1.4
		pushes += 1
		if pushes == 1 or pushes % 6 == 0:
			fire("swing", low, 0.0, "laugh")
	swing_v += -9.8 / 2.2 * sin(swing_a) * dt
	swing_v *= 1.0 - 0.25 * dt
	swing_a = clampf(swing_a + swing_v * dt, -0.9, 0.9)
	seat.rotation.x = 0.0
	seat.global_basis = frame.basis * Basis(Vector3.RIGHT, -swing_a)

func tick(dt: float) -> void:
	cool = maxf(0.0, cool - dt)
	if dog == null:
		return
	match kind:
		"chalk": _chalk_tick(dt)
		"bell": _bell_tick(dt)
		"swing": _swing_tick(dt)

func poke() -> void:
	match kind:
		"conkers": on_bark(at, 6.0)
		"bell":
			bell_t = 3.0
			bell_swing = 0.6
			rung += 1
			fire("bell", at, 0.0, "oh")
		"swing": swing_v += 1.4
		"chalk": chalky = CHALK_LIFE

func snapshot() -> Dictionary:
	var alive := 0
	for pr in prints:
		if pr[2] < CHALK_LIFE:
			alive += 1
	return {"kind": kind, "visits": visits, "chalk_prints": alive, "chalky": snappedf(chalky, 0.1), "rung": rung, "swing": snappedf(swing_a, 0.01), "pushes": pushes}
