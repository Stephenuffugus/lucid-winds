class_name HomeLife
extends Node3D
## IDLE LIFE IN HOME (TOWN lane, step 10 item 2): ONE wind for everything that moves by itself, so nothing
## moves like a machine and nothing moves alone. A direction that veers slowly and a strength that gusts;
## every mover reads it. Other lanes: get_tree().get_first_node_in_group("wind").wind() -> Vector3 (world
## direction the air goes, times strength 0..1), .strength() -> float, .gust() -> float (0..1, the gust now).
##
## What moves, and what each kind costs in draw calls when in view:
##   bunting            1  its own mesh, rippled in its own shader (was part of the street's static mesh)
##   washing            0  the sheet and socks on both lines swing on their pegs (their own meshes already)
##   falling leaves     1  ONE particle system, moved to the tree nearest the camera; now and then a leaf
##   canopies stir      0  (not built: the trees are baked into their spot's meshes)
##   chimney smoke      1  ONE particle system for every chimney (emission points), at evening only
##   birds              1  ONE MultiMesh, seven birds on the viaduct's parapet; at morning and evening they
##                         lift, wheel over the street and settle; at midday they sit; at night they roost
##   weather vane       1  on the baker's ridge, into the wind
##   her gate           0  its own mesh already (HomeCorner): knocks in a gust
##   the cat flap       0  the old lady's (the corner's flap): swings in a strong gust
##   the moth           1  at night only, round the lamp in the middle of the street
## By part of day (group "day_listener", on_day_part(part, fade)): smoke at evening, birds at morning and
## evening, at night stillness (the wind a third, no leaves, birds roosting) and one moth round a lamp.

var home: Node3D                 # HomeWorld
var t := 0.0
var part := "midday"
var still := 1.0                 # wind scale by part (night: stillness)
var _still_to := 1.0
var _dir := 0.7                  # radians, the way the air goes (home-local, from +x toward +z)
var _gust := 0.0
var _gust_t := 0.0
var _gust_next := 4.0
var _gust_len := 3.5
var _gust_peak := 0.5
var _rng := RandomNumberGenerator.new()

var bunting: MeshInstance3D
var _bunt_mat: ShaderMaterial
var smoke: CPUParticles3D
var leaves: CPUParticles3D
var birds: MultiMeshInstance3D
var vane: Node3D
var moth: MeshInstance3D
var _carries: Array = []
var _gate: Node3D
var _corner: Node

const TREES := [[Vector3(-20.0, 5.6, -9.5), 2.6], [Vector3(11.2, 2.9, 0.8), 1.1]]
const PERCH_X := 52.97
const PERCH_Y := 7.76
const BIRD_Z := [-9.4, -8.1, -7.6, -3.0, 1.2, 1.9, 6.4]
const LAMP_HEAD := Vector3(17.0, 4.0, 5.37)      # the bulb of the lamp in the middle of the street

func setup(h: Node3D) -> void:
	home = h

func _ready() -> void:
	name = "Life"
	add_to_group("wind")
	add_to_group("day_listener")
	_rng.seed = 5115
	_corner = home.get("corner")
	if _corner:
		_gate = _corner.get("gate_pivot")
	_build_bunting()
	_build_smoke()
	_build_leaves()
	_build_birds()
	_build_vane()
	_build_moth()
	on_day_part(part, 0.0)

# ---------------------------------------------------------------- the one wind
## The way the air goes (world space) times its strength (0 calm .. about 1 a strong gust).
func wind() -> Vector3:
	var d := Vector3(cos(_dir), 0, sin(_dir))
	return (home.global_transform.basis * d).normalized() * strength()

func strength() -> float:
	return (0.32 + 0.12 * sin(t * 0.13) + 0.06 * sin(t * 0.71 + 1.0) + _gust) * still

func gust() -> float:
	return _gust

func _wind_local() -> Vector3:
	return Vector3(cos(_dir), 0, sin(_dir)) * strength()

func _step_wind(dt: float) -> void:
	_dir = 0.7 + 0.3 * sin(t * 0.021) + 0.08 * sin(t * 0.17)
	still = move_toward(still, _still_to, dt * 0.25)
	_gust_t += dt
	if _gust_t >= _gust_next:
		_gust_t = 0.0
		_gust_next = _rng.randf_range(6.0, 15.0)
		_gust_len = _rng.randf_range(2.5, 4.5)
		_gust_peak = _rng.randf_range(0.3, 0.6)
		if _corner and _corner.has_method("nudge_flap") and _gust_peak > 0.48 and still > 0.6:
			_corner.call("nudge_flap")
	var g := 0.0
	if _gust_t < _gust_len:
		var u := _gust_t / _gust_len
		g = _gust_peak * (smoothstep(0.0, 0.3, u) * (1.0 - smoothstep(0.35, 1.0, u)))
	_gust = g

# ---------------------------------------------------------------- the day
func on_day_part(p: String, _fade_seconds := 0.0) -> void:
	part = p
	_still_to = 0.3 if p == "night" else 1.0
	if _fade_seconds <= 0.0:
		still = _still_to
	if smoke:
		smoke.emitting = p == "evening"
	if leaves:
		leaves.emitting = p != "night"
	if moth:
		moth.visible = p == "night"
	_flock_t = _rng.randf_range(3.0, 8.0)

func _process(dt: float) -> void:
	t += dt
	_step_wind(dt)
	var w := wind()
	if _bunt_mat:
		_bunt_mat.set_shader_parameter("wind", w)
	if smoke and smoke.emitting:
		smoke.gravity = Vector3(w.x * 0.9, 0.32, w.z * 0.9)
	if leaves and leaves.emitting:
		leaves.gravity = Vector3(w.x * 1.6, -0.55, w.z * 1.6)
		_leaves_follow(dt)
	_washing()
	_gate_knock()
	_vane_turn(dt)
	_flock(dt)
	if moth and moth.visible:
		var a := t * 2.3
		var lc := LAMP_HEAD + Vector3(cos(a) * 0.35 + 0.08 * sin(t * 7.0), -0.15 + 0.12 * sin(t * 3.1), sin(a * 1.3) * 0.3)
		moth.position = lc
		moth.rotation = Vector3(0, -a, 0.6 * sin(t * 31.0))

# ---------------------------------------------------------------- bunting: its own mesh, rippled by the wind
const BUNT_SHADER := """
shader_type spatial;
render_mode cull_disabled;
uniform vec3 wind = vec3(0.0);
void vertex() {
	vec3 wl = (inverse(MODEL_MATRIX) * vec4(wind, 0.0)).xyz;
	float s = length(wl);
	float hang = UV.x;          // 0 on the string, 1 at a flag's tip
	float along = UV.y;         // 0..1 along the string
	float sag = sin(3.14159 * along);
	float flap = sin(TIME * (4.0 + 5.0 * s) + along * 17.0);
	VERTEX += wl * (0.45 * sag * (0.75 + 0.25 * sin(TIME * 0.8 + along * 3.0)) + hang * 0.22 * (0.65 + 0.35 * flap));
	VERTEX.y += hang * 0.05 * flap * (0.3 + s) + hang * 0.06 * s;
}
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 0.9;
}
"""
func _build_bunting() -> void:
	# from the postman's gutter across the street to the child's (as it was laid in the street's mesh)
	var b0 := Vector3(16.0, 5.4, HomeWorld.HOUSE_Z.y + 0.1)
	var b1 := Vector3(13.0, 5.2, HomeWorld.FRONT_S - 0.1)
	var n := 16
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for k in n:
		var t0 := float(k) / n
		var t1 := float(k + 1) / n
		var p0 := b0.lerp(b1, t0) + Vector3(0, -sin(t0 * PI) * 1.3, 0)
		var p1 := b0.lerp(b1, t1) + Vector3(0, -sin(t1 * PI) * 1.3, 0)
		var tip := (p0 + p1) * 0.5 + Vector3(0, -0.32, 0)
		var col: Color = TownKinds.BUNTING[k % TownKinds.BUNTING.size()]
		var nrm := (p1 - p0).cross(tip - p0).normalized()
		for v in [[p0, 0.0, t0], [p1, 0.0, t1], [tip, 1.0, (t0 + t1) * 0.5]]:
			st.set_color(col)
			st.set_normal(nrm)
			st.set_uv(Vector2(v[1], v[2]))
			st.add_vertex(v[0])
	# the string itself
	for k in n:
		var t0 := float(k) / n
		var t1 := float(k + 1) / n
		var p0 := b0.lerp(b1, t0) + Vector3(0, -sin(t0 * PI) * 1.3, 0)
		var p1 := b0.lerp(b1, t1) + Vector3(0, -sin(t1 * PI) * 1.3, 0)
		for v in [[p0, t0], [p1, t1], [p1 + Vector3(0, 0.025, 0), t1], [p0, t0], [p1 + Vector3(0, 0.025, 0), t1], [p0 + Vector3(0, 0.025, 0), t0]]:
			st.set_color(Color(0.9, 0.88, 0.82))
			st.set_normal(Vector3(1, 0, 0))
			st.set_uv(Vector2(0.0, v[1]))
			st.add_vertex(v[0])
	bunting = MeshInstance3D.new()
	bunting.name = "Bunting"
	bunting.mesh = st.commit()
	var sh := Shader.new()
	sh.code = BUNT_SHADER
	_bunt_mat = ShaderMaterial.new()
	_bunt_mat.shader = sh
	bunting.material_override = _bunt_mat
	bunting.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	bunting.extra_cull_margin = 1.0
	bunting.visibility_range_end = 40.0
	add_child(bunting)

# ---------------------------------------------------------------- smoke: one particle system, every chimney
func _build_smoke() -> void:
	var pts := PackedVector3Array()
	for c in home.get("chimneys"):
		pts.append(c)
	smoke = CPUParticles3D.new()
	smoke.name = "Smoke"
	smoke.emitting = false
	smoke.amount = maxi(6, pts.size() * 6)
	smoke.lifetime = 6.0
	smoke.preprocess = 6.0
	smoke.local_coords = false
	smoke.emission_shape = CPUParticles3D.EMISSION_SHAPE_POINTS
	smoke.emission_points = pts
	smoke.direction = Vector3(0, 1, 0)
	smoke.spread = 12.0
	smoke.initial_velocity_min = 0.15
	smoke.initial_velocity_max = 0.3
	smoke.scale_amount_min = 0.6
	smoke.scale_amount_max = 0.9
	var sc := Curve.new()
	sc.add_point(Vector2(0, 0.5))
	sc.add_point(Vector2(1, 2.6))
	smoke.scale_amount_curve = sc
	var gr := Gradient.new()
	gr.set_color(0, Color(0.86, 0.85, 0.84, 0.0))
	gr.set_color(1, Color(0.8, 0.8, 0.82, 0.0))
	gr.add_point(0.12, Color(0.86, 0.85, 0.84, 0.32))
	gr.add_point(0.6, Color(0.82, 0.82, 0.84, 0.16))
	smoke.color_ramp = gr
	var q := QuadMesh.new()
	q.size = Vector2(0.7, 0.7)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.vertex_color_use_as_albedo = true
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.disable_receive_shadows = true
	q.material = m
	smoke.mesh = q
	smoke.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	smoke.visibility_aabb = AABB(Vector3(-30, 0, -20), Vector3(90, 20, 50))
	add_child(smoke)

# ---------------------------------------------------------------- leaves: one particle system, at the nearest tree
func _build_leaves() -> void:
	leaves = CPUParticles3D.new()
	leaves.name = "Leaves"
	leaves.amount = 3
	leaves.lifetime = 7.0
	leaves.explosiveness = 0.0
	leaves.randomness = 0.6
	leaves.local_coords = false
	leaves.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
	leaves.emission_sphere_radius = 1.6
	leaves.direction = Vector3(0, -1, 0)
	leaves.initial_velocity_min = 0.0
	leaves.initial_velocity_max = 0.2
	leaves.angular_velocity_min = -160.0
	leaves.angular_velocity_max = 160.0
	leaves.particle_flag_rotate_y = true
	leaves.damping_min = 0.6
	leaves.damping_max = 1.2
	var gr := Gradient.new()
	gr.set_color(0, Color(0.55, 0.62, 0.22))
	gr.set_color(1, Color(0.8, 0.5, 0.18))
	leaves.color_initial_ramp = gr
	var q := QuadMesh.new()
	q.size = Vector2(0.09, 0.06)
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.roughness = 0.9
	q.material = m
	leaves.mesh = q
	leaves.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	leaves.visibility_aabb = AABB(Vector3(-4, -7, -4), Vector3(8, 9, 8))
	add_child(leaves)
	leaves.position = TREES[0][0]

var _leaf_k := 0.0
func _leaves_follow(dt: float) -> void:
	_leaf_k -= dt
	if _leaf_k > 0.0:
		return
	_leaf_k = 1.0
	var c := get_viewport().get_camera_3d()
	if c == null:
		return
	var cl := home.to_local(c.global_position)
	var best: Array = TREES[0]
	for tr in TREES:
		if cl.distance_to(tr[0]) < cl.distance_to(best[0]):
			best = tr
	if leaves.position.distance_to(best[0]) > 0.5:
		leaves.position = best[0]
		leaves.emission_sphere_radius = best[1]

# ---------------------------------------------------------------- the washing on both lines swings on its pegs
func _washing() -> void:
	if _carries.is_empty():
		# the lines' carries hang under the town (the reactor's `street`); the reactors are HOME's children
		for r in home.get_children():
			if r is StreetReactor:
				for c in (r as StreetReactor).carries:
					if c is StreetCarry and (c as StreetCarry).street_kind in ["sheet", "sock"]:
						_carries.append(c)
		if _carries.is_empty():
			_carries.append(null)
	for c in _carries:
		if c == null or not is_instance_valid(c):
			continue
		var it := c as StreetCarry
		var vis: Node3D = it.get("vis")
		if vis == null:
			continue
		if it.state != "home" or vis.get_parent() != it:
			continue                     # taken off the line (or stretched from it): not ours to move
		var push := (it.global_transform.basis.z.normalized()).dot(wind())
		var k := 0.55 if it.street_kind == "sheet" else 0.9
		var ph := float(it.get_instance_id() % 97) * 0.37
		vis.rotation.x = -push * k * (0.8 + 0.2 * sin(t * 2.4 + ph)) - 0.05 * strength() * sin(t * 3.7 + ph)

# ---------------------------------------------------------------- her gate knocks in a gust
var _gate_a := 0.0
var _gate_v := 0.0
func _gate_knock() -> void:
	if _gate == null:
		return
	var dt := get_process_delta_time()
	var target := -_gust * 0.45 - 0.03 * sin(t * 1.3) * strength()
	_gate_v += ((target - _gate_a) * 18.0 - _gate_v * 3.0) * dt
	_gate_a += _gate_v * dt
	_gate.rotation.y = -1.75 + _gate_a

# ---------------------------------------------------------------- the weather vane on the baker's ridge
func _build_vane() -> void:
	vane = Node3D.new()
	vane.name = "Vane"
	vane.position = Vector3(45.4, 8.0, 18.8)
	add_child(vane)
	var mast := StreetGeo.baked(func(g: StreetGeo) -> void:
		g.cyl(0.025, 1.0, Vector3(0, 0.5, 0), Color(0.15, 0.15, 0.16), -1.0, 6)
		g.sphere(0.05, Vector3(0, 0.62, 0), Color(0.75, 0.6, 0.25), Vector3.ONE, 6, 3)
		for k in 4:
			var a := k * PI * 0.5
			g.box(Vector3(0.36, 0.015, 0.015), Vector3(cos(a) * 0.18, 0.55, sin(a) * 0.18), Color(0.15, 0.15, 0.16), false, Basis(Vector3.UP, -a)))
	mast.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	vane.add_child(mast)
	var arrow := Node3D.new()
	arrow.name = "Arrow"
	arrow.position = Vector3(0, 0.82, 0)
	vane.add_child(arrow)
	# the arrow, its tail fin and a cockerel on it: flat triangles, one mesh
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var tris := [
		[Vector3(-0.45, -0.012, 0), Vector3(0.45, -0.012, 0), Vector3(0.45, 0.012, 0)], [Vector3(-0.45, -0.012, 0), Vector3(0.45, 0.012, 0), Vector3(-0.45, 0.012, 0)],
		[Vector3(0.45, -0.07, 0), Vector3(0.62, 0, 0), Vector3(0.45, 0.07, 0)],
		[Vector3(-0.45, 0.0, 0), Vector3(-0.3, 0.0, 0), Vector3(-0.5, 0.16, 0)], [Vector3(-0.45, 0.0, 0), Vector3(-0.3, 0.0, 0), Vector3(-0.5, -0.12, 0)],
		[Vector3(-0.12, 0.01, 0), Vector3(0.14, 0.01, 0), Vector3(0.02, 0.2, 0)], [Vector3(0.02, 0.18, 0), Vector3(0.12, 0.3, 0), Vector3(0.06, 0.16, 0)],
		[Vector3(-0.12, 0.05, 0), Vector3(-0.24, 0.26, 0), Vector3(-0.02, 0.12, 0)]]
	for tr in tris:
		for v in tr:
			st.set_color(Color(0.2, 0.2, 0.2))
			st.set_normal(Vector3(0, 0, 1))
			st.add_vertex(v)
	var am := MeshInstance3D.new()
	am.mesh = st.commit()
	am.material_override = StreetGeo.shared_mat()
	am.visibility_range_end = 70.0
	mast.visibility_range_end = 70.0
	am.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	arrow.add_child(am)

func _vane_turn(dt: float) -> void:
	if vane == null:
		return
	var arrow := vane.get_node("Arrow") as Node3D
	var wl := _wind_local()
	# the arrow points INTO the wind (where it comes from): its +x toward -wind, a little hunting in gusts
	var want := atan2(wl.z, -wl.x) + 0.12 * sin(t * 1.7) * (0.3 + _gust)
	arrow.rotation.y = lerp_angle(arrow.rotation.y, want, clampf(dt * 1.5, 0.0, 1.0))

# ---------------------------------------------------------------- the birds off the viaduct
var _flock_t := 6.0
var bird0 := Vector3.ZERO        # the first bird's place (tests: the headless renderer keeps no MultiMesh transforms)
var _fly := -1.0
const FLY_T := 15.0
func _bird_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var c := Color(0.17, 0.17, 0.2)
	for v in [Vector3(0, 0, -0.14), Vector3(0.05, 0, 0.12), Vector3(-0.05, 0, 0.12),
			Vector3(0, 0, -0.02), Vector3(0.26, 0.09, 0.05), Vector3(0, 0, 0.08),
			Vector3(0, 0, -0.02), Vector3(-0.26, 0.09, 0.05), Vector3(0, 0, 0.08)]:
		st.set_color(c)
		st.set_normal(Vector3.UP)
		st.add_vertex(v)
	return st.commit()

func _build_birds() -> void:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = _bird_mesh()
	mm.instance_count = BIRD_Z.size()
	birds = MultiMeshInstance3D.new()
	birds.name = "Birds"
	birds.multimesh = mm
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.roughness = 1.0
	birds.material_override = m
	birds.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(birds)
	_flock(0.0)

func _perch(k: int) -> Vector3:
	return Vector3(PERCH_X + (0.04 if k % 2 == 0 else -0.04), PERCH_Y, BIRD_Z[k])

func _bird_at(k: int, u: float) -> Vector3:
	# u: seconds into its flight (0..FLY_T); lift off, wheel twice over the street, settle back
	var p := _perch(k)
	var cen := Vector3(40.0, 10.0 + (k % 3) * 0.7, 3.0)
	var R := 8.0 + (k % 4) * 0.8
	var th0 := atan2(p.z - cen.z, p.x - cen.x)
	var th := th0 + (u - 1.5) * 0.85
	var circ := cen + Vector3(cos(th) * R, sin(u * 1.3 + k) * 0.6, sin(th) * R)
	if u < 2.2:
		return p.lerp(circ, smoothstep(0.0, 2.2, u))
	if u > FLY_T - 3.0:
		return circ.lerp(p, smoothstep(FLY_T - 3.0, FLY_T, u))
	return circ

func _flock(dt: float) -> void:
	if birds == null:
		return
	var mm := birds.multimesh
	if _fly < 0.0:
		_flock_t -= dt
		var active := part == "morning" or part == "evening"
		if _flock_t <= 0.0:
			if active or (part == "midday" and _rng.randf() < 0.25):
				_fly = 0.0
			_flock_t = _rng.randf_range(18.0, 35.0) if active else _rng.randf_range(40.0, 80.0)
	else:
		_fly += dt
		if _fly > FLY_T + 1.5:
			_fly = -1.0
	for k in mm.instance_count:
		var u := _fly - k * 0.18 if _fly >= 0.0 else -1.0
		var pos: Vector3
		var b := Basis()
		if u <= 0.0 or u >= FLY_T:
			pos = _perch(k)
			# sitting: wings folded (flattened), facing the street, now and then a turn of the head
			var face := PI * 0.5 + 0.4 * sin(t * 0.3 + k * 2.0) * (0.0 if part == "night" else 1.0)
			b = Basis(Vector3.UP, face).scaled(Vector3(0.45, 0.4, 1.0))
		else:
			pos = _bird_at(k, u)
			var ahead := _bird_at(k, minf(u + 0.1, FLY_T))
			var d := ahead - pos
			var yaw := atan2(d.x, d.z) + PI
			var flap := sin(u * 14.0 + k) if (u < 3.0 or fmod(u, 3.0) < 1.6) else 0.25
			b = Basis(Vector3.UP, yaw).scaled(Vector3(1.0, flap * 1.6, 1.0))
		mm.set_instance_transform(k, Transform3D(b, pos))
		if k == 0:
			bird0 = pos

# ---------------------------------------------------------------- the moth at night
func _build_moth() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for v in [Vector3(0, 0, -0.02), Vector3(0.05, 0.0, 0.02), Vector3(0, 0, 0.03), Vector3(0, 0, -0.02), Vector3(-0.05, 0.0, 0.02), Vector3(0, 0, 0.03)]:
		st.set_color(Color(0.95, 0.92, 0.82))
		st.set_normal(Vector3.UP)
		st.add_vertex(v)
	moth = MeshInstance3D.new()
	moth.name = "Moth"
	moth.mesh = st.commit()
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	moth.material_override = m
	moth.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	moth.scale = Vector3.ONE * 1.4
	moth.visible = false
	add_child(moth)
