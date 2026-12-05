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
##   "leaves"  a heap of fallen leaves under the big tree on the green: run
##             through it and it bursts (the leaves fly up, flutter down and lie
##             where they land; a scattered leaf she runs over is kicked up
##             again); left alone a while, the wind brings them back into the heap.
##   "grass"   long grass along the foot of the churchyard wall: the tufts near
##             her lean away as she pushes through and spring back after her;
##             in it she is hidden (HOME's hide rect "grass").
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

func config(k: String, w := 4.8, d := 1.4, no_grass := []) -> void:
	kind = k
	area = Rect2(-w * 0.5, -d * 0.5, w, d)
	skip = no_grass

func build() -> void:
	reset_after = 0.0
	match kind:
		"chalk": _build_chalk()
		"conkers": pass
		"bell": _build_bell()
		"swing": _build_swing()
		"leaves": _build_leaves()
		"grass": _build_grass()
		"rope": make_carry("rope", Transform3D(frame.basis, wp(Vector3(0, 0.04, 0))))     # left down on the road; she can carry it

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
		"leaves": _leaves_tick(dt)
		"grass": _grass_tick(dt)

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
		"leaves": _burst(at + Vector3(0.6, 0, 0), 1.0)

func snapshot() -> Dictionary:
	var alive := 0
	for pr in prints:
		if pr[2] < CHALK_LIFE:
			alive += 1
	var out := {"kind": kind, "visits": visits, "chalk_prints": alive, "chalky": snappedf(chalky, 0.1), "rung": rung, "swing": snappedf(swing_a, 0.01), "pushes": pushes}
	if kind == "leaves":
		var flying := 0
		var off := 0
		for l in leaf:
			flying += int(l[6])
			off += int((l[1] as Vector3).distance_to(l[0]) > 0.3)
		out.merge({"bursts": bursts, "heaped": heaped, "flying": flying, "off_heap": off, "kicks": kicks})
	if kind == "grass":
		var bent := 0
		for t in tufts:
			bent += int(float(t[4]) > 0.2)
		out.merge({"tufts": tufts.size(), "entered": entered, "in_grass": in_grass, "bent": bent, "most_bent": most_bent})
	return out

# ---------------------------------------------------------------- leaves
const LEAVES := 64
const LEAF_COLS := [Color(0.74, 0.33, 0.12), Color(0.86, 0.62, 0.18), Color(0.52, 0.32, 0.15), Color(0.9, 0.76, 0.3), Color(0.66, 0.22, 0.1)]
var leaf: Array = []          # [heap pos, pos, vel, yaw, tilt, spin, flying, ground y]
var heaped := true
var leaf_quiet := 0.0         # seconds she has been well away since the last burst
var gather_t := -1.0
var bursts := 0
var kicks := 0
var heap: MeshInstance3D

func _build_leaves() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 4242
	heap = StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.85, Vector3.ZERO, Color(0.58, 0.36, 0.15), Vector3(1.0, 0.27, 0.8), 9, 3))
	heap.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	heap.top_level = true
	add_child(heap)
	heap.global_position = at
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	var pm := PlaneMesh.new()
	pm.size = Vector2(0.12, 0.085)
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.roughness = 0.9
	pm.material = m
	mm.mesh = pm
	mm.instance_count = LEAVES
	for i in LEAVES:
		var a := rng.randf() * TAU
		var r := sqrt(rng.randf()) * 0.82
		var lp := Vector3(cos(a) * r, 0, sin(a) * r * 0.8)
		var hy := 0.23 * (1.0 - (r / 0.85) * (r / 0.85)) + 0.015
		var p := at + lp + Vector3(0, hy, 0)
		leaf.append([p, p, Vector3.ZERO, rng.randf() * TAU, rng.randf_range(-0.5, 0.5), rng.randf_range(-6.0, 6.0), false, at.y + rng.randf_range(0.01, 0.02)])
		mm.set_instance_color(i, LEAF_COLS[i % LEAF_COLS.size()].lightened(rng.randf_range(-0.08, 0.1)))
		_leaf_xf(i)
	mmi = MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mmi.top_level = true
	add_child(mmi)

func _leaf_xf(i: int) -> void:
	var l: Array = leaf[i]
	mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, l[3]) * Basis(Vector3.RIGHT, l[4]), l[1]))

## The heap bursts away from p (the dog), harder the faster she came.
func _burst(p: Vector3, power: float) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = seed + bursts * 7 + 1
	bursts += 1
	heaped = false
	gather_t = -1.0
	leaf_quiet = 0.0
	for l in leaf:
		var d: Vector3 = (l[1] as Vector3) - p
		d.y = 0.0
		var out := d.normalized() if d.length() > 0.01 else Vector3(rng.randf_range(-1, 1), 0, rng.randf_range(-1, 1)).normalized()
		l[2] = out * rng.randf_range(0.7, 2.0) * power + Vector3(0, rng.randf_range(1.8, 3.6) * power, 0)
		l[5] = rng.randf_range(-9.0, 9.0)
		l[6] = true
	heap.scale = Vector3(1, 0.3, 1)
	if street and street.get("sfx"):
		street.sfx.play("shake")
	if dog and dog.has_method("set_mood"):
		dog.call("set_mood", "excited", 1.0, 2.0)
	fire("leaves", p, 0.0, "laugh")

func _leaves_tick(dt: float) -> void:
	var p := dog.global_position
	var near := Vector2(p.x - at.x, (p.z - at.z) / 0.8).length()
	var low := p.y < at.y + 0.6
	if heaped and near < 0.85 and low and (dog.ground_speed > 0.35 or not dog.is_on_floor()):
		_burst(p, clampf(0.55 + dog.ground_speed / 5.0, 0.6, 1.25))
	var moving := false
	for i in LEAVES:
		var l: Array = leaf[i]
		if not heaped and not l[6] and gather_t < 0.0 and dog.ground_speed > 1.2 and low:
			# a scattered leaf she runs over is kicked up again
			var lp: Vector3 = l[1]
			if Vector2(lp.x - p.x, lp.z - p.z).length() < 0.32:
				l[2] = dog.forward() * 0.8 + Vector3(0, 1.4, 0)
				l[6] = true
				kicks += 1
		if l[6]:
			moving = true
			var v: Vector3 = l[2]
			v.y -= 9.8 * 0.32 * dt                       # a leaf falls slowly
			v.x *= 1.0 - 2.4 * dt
			v.z *= 1.0 - 2.4 * dt
			v.y = maxf(v.y, -1.1)
			var t := Time.get_ticks_msec() * 0.001
			v.x += sin(t * 6.0 + i) * 1.6 * dt              # and flutters
			v.z += cos(t * 5.0 + i * 1.7) * 1.6 * dt
			l[2] = v
			l[1] = (l[1] as Vector3) + v * dt
			l[3] = float(l[3]) + float(l[5]) * dt
			l[4] = sin(t * 4.0 + i) * 0.9
			if (l[1] as Vector3).y <= float(l[7]) and v.y < 0.0:
				var q: Vector3 = l[1]
				q.y = l[7]
				l[1] = q
				l[4] = randf_range(-0.12, 0.12)
				l[6] = false
			_leaf_xf(i)
	if heaped:
		return
	# left alone (she is more than 9 m off for 15 s), the wind brings them back into the heap
	if gather_t < 0.0:
		leaf_quiet = leaf_quiet + dt if (dog_dist(at) > 9.0 and not moving) else 0.0
		if leaf_quiet > 15.0:
			gather_t = 0.0
			for l in leaf:
				l[2] = l[1]                                      # where it lies now
		return
	gather_t += dt
	var k := clampf(gather_t / 3.0, 0.0, 1.0)
	for i in LEAVES:
		var l: Array = leaf[i]
		var from: Vector3 = l[2]
		l[1] = from.lerp(l[0], k) + Vector3(0, sin(k * PI) * 0.25, 0)
		l[3] = float(l[3]) + dt * 2.0 * (1.0 - k)
		_leaf_xf(i)
	heap.scale = Vector3(1, lerpf(0.3, 1.0, k), 1)
	if k >= 1.0:
		heaped = true
		gather_t = -1.0
		for l in leaf:
			l[2] = Vector3.ZERO

# ---------------------------------------------------------------- long grass
const TUFT_H := Vector2(0.36, 0.6)
var tufts: Array = []          # [world base, yaw, height, lean axis, lean, colour index]
var in_grass := false
var entered := 0
var rustle_t := 0.0
var most_bent := 0
var skip: Array = []           # local rects with no grass (a gate, a noticeboard, the kiosk, buttresses)

func _tuft_mesh() -> ArrayMesh:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var c := PackedColorArray()
	for k in 3:
		var a := k * TAU / 3.0 + 0.4
		var side := Vector3(cos(a), 0, sin(a)) * 0.05
		var lean := Vector3(-sin(a), 0, cos(a)) * 0.12
		v.append_array([-side, side, lean + Vector3(0, 1.0, 0)])
		n.append_array([Vector3.UP, Vector3.UP, Vector3.UP])         # lit like the lawn whichever way it faces
		c.append_array([Color(0.62, 0.62, 0.62), Color(0.62, 0.62, 0.62), Color(1, 1, 1)])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_NORMAL] = n
	arr[Mesh.ARRAY_COLOR] = c
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.roughness = 1.0
	am.surface_set_material(0, m)
	return am

func _build_grass() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5150
	var cols := [Color(0.36, 0.52, 0.24), Color(0.44, 0.56, 0.26), Color(0.32, 0.46, 0.22), Color(0.55, 0.58, 0.3)]
	var n := int(area.size.x * area.size.y * 3.6)
	for k in n:
		var lp := Vector3(rng.randf_range(area.position.x, area.end.x), 0, rng.randf_range(area.position.y, area.end.y))
		var clear := true
		for r in skip:
			if (r as Rect2).has_point(Vector2(lp.x, lp.z)):
				clear = false
				break
		if not clear:
			continue
		# thinner toward the open lawn: the long grass lives against the wall
		if rng.randf() < (lp.x - area.position.x) / area.size.x * 0.55:
			continue
		var h := rng.randf_range(TUFT_H.x, TUFT_H.y) * (1.0 - (lp.x - area.position.x) / area.size.x * 0.35)
		tufts.append([wp(lp), rng.randf() * TAU, h, Vector3.RIGHT, 0.0, k % cols.size(), rng.randf_range(0.85, 1.25)])
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = _tuft_mesh()
	mm.instance_count = tufts.size()
	for i in tufts.size():
		var t: Array = tufts[i]
		mm.set_instance_color(i, (cols[t[5]] as Color).lightened(rng.randf_range(-0.06, 0.08)))
		_tuft_xf(i)
	mmi = MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mmi.top_level = true
	add_child(mmi)

func _tuft_xf(i: int) -> void:
	var t: Array = tufts[i]
	var w: float = t[6]
	var b := Basis(t[3], t[4]) * Basis(Vector3.UP, t[1]) * Basis.from_scale(Vector3(w, t[2], w))
	mm.set_instance_transform(i, Transform3D(b, t[0]))

func _grass_tick(dt: float) -> void:
	var p := dog.global_position
	var lp := frame.affine_inverse() * p
	var now := area.grow(0.1).has_point(Vector2(lp.x, lp.z)) and p.y < at.y + 0.5
	if now and not in_grass:
		entered += 1
		if entered == 1 or entered % 4 == 0:
			fire("grass", p, 0.0, "laugh")
	in_grass = now
	rustle_t = maxf(0.0, rustle_t - dt)
	if now and dog.ground_speed > 0.6 and rustle_t <= 0.0:
		rustle_t = 0.5
		if street and street.get("sfx"):
			street.sfx.play("dig")
	var bent := 0
	for i in tufts.size():
		var t: Array = tufts[i]
		var base: Vector3 = t[0]
		var d := Vector2(base.x - p.x, base.z - p.z)
		var want := 0.0
		if now or d.length() < 0.8:
			var dl := d.length()
			if dl < 0.75 and p.y < base.y + 0.6:
				want = (1.0 - dl / 0.75) * 1.1
				var away := Vector3(d.x, 0, d.y).normalized() if dl > 0.02 else dog.forward()
				t[3] = Vector3.UP.cross(away).normalized()          # about this axis +y tips toward `away`
		var cur: float = t[4]
		if absf(want - cur) < 0.002:
			continue
		t[4] = move_toward(cur, want, dt * (6.0 if want > cur else 1.4))     # pushed fast, springs back slowly
		_tuft_xf(i)
		if float(t[4]) > 0.2:
			bent += 1
	most_bent = maxi(most_bent, bent)
