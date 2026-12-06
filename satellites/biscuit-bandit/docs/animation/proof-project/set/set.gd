extends Node3D
## set.gd: the little evening corner. Cobbles with a lawn (one shader), a lawn
## of grass blades (one MultiMesh, grass_wind.gdshader), a brick cottage wall
## with a lit window and a door, a lamp post, a washing line with three cloths
## and a row of bunting (one merged mesh, wind_sway.gdshader), warm low sun,
## cool sky fill, soft blob shadows (one MultiMesh), sparrows on the line (one
## MultiMesh), chimney smoke (one card). Every group is ONE draw.
##
## One shared wind (kit/wind.gd) drives grass, washing, bunting and smoke
## through two global shader uniforms, so a gust moves them all in step.
##
## API: set.update(delta, dog_pos, dog_speed, extra_pushers: Array[Vector4])
##        each frame: wind, grass parting with a springy trail behind the dog,
##        window and lamp flicker, sparrows, smoke.
##      set.set_alive(false) stops the wind, the parting and the flicker.
##      set.startle_birds(world_pos) sends the sparrows up (they circle, land back).
##      set.place_blob(i, world_pos, yaw, size: Vector2, alpha)
##      set.wind.gust_at(world_pos) -> the gust felt there (for ears, fur...)

const GRASS_SHADER := preload("res://kit/grass_wind.gdshader")
const WIND_SHADER := preload("res://kit/wind_sway.gdshader")
const GROUND_SHADER := preload("res://set/ground.gdshader")
const BRICK_SHADER := preload("res://set/brick.gdshader")
const BLOB_SHADER := preload("res://set/blob_shadow.gdshader")
const SMOKE_SHADER := preload("res://set/smoke.gdshader")
const Wind := preload("res://kit/wind.gd")
const Sparrows := preload("res://set/sparrows.gd")
const Breath := preload("res://kit/breath.gd")

const LAWN := Rect2(0.5, -2.8, 3.1, 3.4)
const GRASS_BLADES := 4000
const LINE_A := Vector3(-2.7, 1.5, -2.85)
const LINE_B := Vector3(1.3, 1.5, -2.85)
const LINE_SAG := 0.1
const CHIMNEY := Vector3(1.2, 3.5, -3.68)   # top of the stack
const MAX_PUSHERS := 24
## Trail: how a parted patch springs back once the dog has gone (seconds).
const TRAIL_LIFE := 2.0

var grass_tris := 0
var grass_mat: ShaderMaterial
var wind_mat: ShaderMaterial
var smoke_mat: ShaderMaterial
var glow_mat: StandardMaterial3D
var lamp: OmniLight3D
var blobs: MultiMeshInstance3D
var sun: DirectionalLight3D
var sparrows: Sparrows
var wind := Wind.new(7)
var alive := true

var _t := 0.0
var _trail: Array[Vector4] = []      # x, z, radius, strength at birth
var _trail_born: Array[float] = []
var _last_drop := Vector3(1e6, 0, 1e6)


func _ready() -> void:
	wind.dir = Vector2(0.8, 0.6).normalized()
	_build_environment()
	_build_ground()
	_build_grass()
	_build_wall()
	_build_props()
	_build_washing()
	_build_blobs()
	_build_smoke()
	sparrows = Sparrows.new()
	sparrows.name = "Sparrows"
	add_child(sparrows)
	var perches: Array[Vector3] = []
	for tt in [0.54, 0.57, 0.72, 0.76, 0.8, 0.845]:
		perches.append(rope_point(tt))
	sparrows.setup(perches, wind)


func set_alive(on: bool) -> void:
	alive = on
	wind.enabled = on
	wind.update(0.0)
	grass_mat.set_shader_parameter("wind_strength", 1.0 if on else 0.0)
	grass_mat.set_shader_parameter("push_count", 0)
	wind_mat.set_shader_parameter("wind_strength", 1.0 if on else 0.0)
	smoke_mat.set_shader_parameter("strength", 1.0 if on else 0.0)
	sparrows.alive = on


## How much of its push a trail point keeps after `age` seconds: held, then a
## damped spring back (f ~0.4 Hz, zeta 0.6) with a small overshoot past upright.
static func trail_strength(age: float) -> float:
	var zw := 1.44
	var wd := 1.92
	return exp(-zw * age) * (cos(wd * age) + (zw / wd) * sin(wd * age))


func startle_birds(from: Vector3) -> void:
	sparrows.startle(from)


func update(delta: float, dog_pos: Vector3, dog_speed: float, extra: Array) -> void:
	_t += delta
	sparrows.update(delta)
	if not alive:
		return
	wind.update(delta)
	_update_flicker()
	# Grass parting: the dog now, the lady, and a trail of recent dog positions.
	var on_lawn := dog_pos.x > LAWN.position.x - 0.4 and dog_pos.x < LAWN.end.x + 0.4 \
		and dog_pos.z > LAWN.position.y - 0.4 and dog_pos.z < LAWN.end.y + 0.4
	var spacing := maxf(0.15, dog_speed * 0.1)
	if on_lawn and dog_speed > 0.2 and Vector2(dog_pos.x - _last_drop.x, dog_pos.z - _last_drop.z).length() > spacing:
		_last_drop = dog_pos
		_trail.append(Vector4(dog_pos.x, dog_pos.z, lerpf(0.34, 0.42, clampf(dog_speed / 3.4, 0.0, 1.0)), lerpf(0.75, 1.0, clampf(dog_speed / 3.4, 0.0, 1.0))))
		_trail_born.append(_t)
	while not _trail.is_empty() and (_t - _trail_born[0] > TRAIL_LIFE or _trail.size() > MAX_PUSHERS - 2 - extra.size()):
		_trail.pop_front()
		_trail_born.pop_front()
	var arr: Array[Vector4] = []
	var live_r := lerpf(0.34, 0.4, clampf(dog_speed / 3.4, 0.0, 1.0))
	arr.append(Vector4(dog_pos.x, dog_pos.z, live_r, 1.0))
	for e in extra:
		arr.append(e)
	for i in _trail.size():
		var p := _trail[i]
		# A fresh point sits under the dog: let it take over gently.
		var age := _t - _trail_born[i]
		arr.append(Vector4(p.x, p.y, p.z, p.w * trail_strength(age) * smoothstep(0.0, 0.12, age)))
	var n := arr.size()
	while arr.size() < MAX_PUSHERS:
		arr.append(Vector4(0, -100, 0.01, 0))
	grass_mat.set_shader_parameter("pushers", arr)
	grass_mat.set_shader_parameter("push_count", n)


## The window is a fire-lit room, the lamp a gas mantle: both breathe a little.
func _update_flicker() -> void:
	var f := Breath.layered(_t * 3.1, 41, 3)
	var flick := 1.0 + 0.07 * f + 0.05 * Breath.noise1(_t * 13.0, 43) * maxf(0.0, Breath.noise1(_t * 0.7, 45))
	glow_mat.albedo_color = Color(flick, flick * (0.98 + 0.02 * f), flick * (0.95 + 0.05 * f))
	lamp.light_energy = 1.2 * (1.0 + 0.09 * Breath.layered(_t * 2.3 + 7.0, 47, 3))


# ------------------------------------------------------------------ build ---

func _build_environment() -> void:
	var we := WorldEnvironment.new()
	var env := Environment.new()
	var sky := Sky.new()
	var sm := ProceduralSkyMaterial.new()
	sm.sky_top_color = Color(0.22, 0.26, 0.48)
	sm.sky_horizon_color = Color(0.98, 0.66, 0.46)
	sm.ground_horizon_color = Color(0.6, 0.45, 0.4)
	sm.ground_bottom_color = Color(0.2, 0.17, 0.2)
	sm.sun_angle_max = 20.0
	sky.sky_material = sm
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.55, 0.52, 0.68)
	env.ambient_light_energy = 0.62
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.tonemap_exposure = 1.05
	env.fog_enabled = true
	env.fog_light_color = Color(0.85, 0.62, 0.5)
	env.fog_density = 0.05
	env.fog_sky_affect = 0.0
	env.glow_enabled = true
	env.glow_intensity = 0.6
	env.glow_bloom = 0.05
	we.environment = env
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.name = "Sun"
	sun.light_color = Color(1.0, 0.74, 0.5)
	sun.light_energy = 1.55
	sun.rotation_degrees = Vector3(-24, 38, 0)
	sun.shadow_enabled = false
	add_child(sun)
	var rim := DirectionalLight3D.new()
	rim.name = "SkyRim"
	rim.light_color = Color(0.55, 0.65, 1.0)
	rim.light_energy = 0.45
	rim.rotation_degrees = Vector3(-35, 200, 0)
	rim.light_specular = 0.3
	add_child(rim)


func _build_ground() -> void:
	var mi := MeshInstance3D.new()
	mi.name = "Ground"
	var pm := PlaneMesh.new()
	pm.size = Vector2(60, 60)
	mi.mesh = pm
	mi.position = Vector3(0.5, 0, -1.5)
	var mat := ShaderMaterial.new()
	mat.shader = GROUND_SHADER
	mat.set_shader_parameter("lawn_rect", Vector4(LAWN.position.x, LAWN.position.y, LAWN.end.x, LAWN.end.y))
	mi.material_override = mat
	add_child(mi)


func _blade_mesh() -> ArrayMesh:
	var w := 0.026
	var h := 0.15
	var v := PackedVector3Array([
		Vector3(-w * 0.5, 0, 0), Vector3(w * 0.5, 0, 0),
		Vector3(-w * 0.32, h * 0.55, -0.01), Vector3(w * 0.32, h * 0.55, -0.01),
		Vector3(0.0, h, -0.03)])
	var uv := PackedVector2Array([Vector2(0, 1), Vector2(1, 1), Vector2(0, 0.45), Vector2(1, 0.45), Vector2(0.5, 0)])
	var n := PackedVector3Array()
	for i in 5:
		n.append(Vector3(0, 0.45, 1).normalized())
	var idx := PackedInt32Array([0, 2, 1, 2, 3, 1, 2, 4, 3])
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = v
	arrays[Mesh.ARRAY_NORMAL] = n
	arrays[Mesh.ARRAY_TEX_UV] = uv
	arrays[Mesh.ARRAY_INDEX] = idx
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return m


## Low tracking shots: grass closer to the camera than `dist` (metres, on the
## ground) sinks into the lawn so it cannot wall off the subject. 0 = off.
func set_grass_near_cull(dist: float) -> void:
	grass_mat.set_shader_parameter("near_cull", dist)


func _build_grass() -> void:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = _blade_mesh()
	mm.instance_count = GRASS_BLADES
	var rng := RandomNumberGenerator.new()
	rng.seed = 42
	var placed := 0
	var tries := 0
	while placed < GRASS_BLADES and tries < GRASS_BLADES * 4:
		tries += 1
		var x := rng.randf_range(LAWN.position.x - 0.1, LAWN.end.x + 0.1)
		var z := rng.randf_range(LAWN.position.y - 0.1, LAWN.end.y + 0.1)
		# Thin out toward the ragged edge.
		var ex := minf(x - LAWN.position.x, LAWN.end.x - x)
		var ez := minf(z - LAWN.position.y, LAWN.end.y - z)
		var edge := minf(ex, ez)
		if edge < 0.15 and rng.randf() > clampf((edge + 0.1) / 0.25, 0.0, 1.0):
			continue
		var s := rng.randf_range(0.65, 1.35)
		var b := Basis(Vector3.UP, rng.randf() * TAU)
		b = Basis(Vector3(rng.randf_range(-1, 1), 0, rng.randf_range(-1, 1)).normalized(), rng.randf_range(0.0, 0.25)) * b
		b = b.scaled(Vector3(rng.randf_range(0.8, 1.3), s, 1.0))
		mm.set_instance_transform(placed, Transform3D(b, Vector3(x, 0, z)))
		var g := rng.randf_range(0.8, 1.15)
		mm.set_instance_color(placed, Color(g * rng.randf_range(0.9, 1.1), g, g * rng.randf_range(0.8, 1.0)))
		placed += 1
	mm.visible_instance_count = placed
	var mmi := MultiMeshInstance3D.new()
	mmi.name = "Grass"
	mmi.multimesh = mm
	grass_mat = ShaderMaterial.new()
	grass_mat.shader = GRASS_SHADER
	mmi.material_override = grass_mat
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mmi)
	grass_tris = placed * 3


func _build_wall() -> void:
	var wall := MeshInstance3D.new()
	wall.name = "Wall"
	var bm := BoxMesh.new()
	bm.size = Vector3(20.0, 3.0, 0.3)
	wall.mesh = bm
	wall.position = Vector3(0.0, 1.5, -3.75)
	var mat := ShaderMaterial.new()
	mat.shader = BRICK_SHADER
	wall.material_override = mat
	add_child(wall)


## Merged vertex-coloured static props: one draw.
class Merge:
	extends RefCounted
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var c := PackedColorArray()
	var uv := PackedVector2Array()
	var i := PackedInt32Array()

	func add(prim: PrimitiveMesh, xf: Transform3D, col: Color) -> void:
		var a := prim.get_mesh_arrays()
		var pv: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		var pn: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
		var pi: PackedInt32Array = a[Mesh.ARRAY_INDEX]
		var nb := xf.basis.inverse().transposed()
		var first := v.size()
		for k in pv.size():
			v.append(xf * pv[k])
			n.append((nb * pn[k]).normalized())
			c.append(col)
			uv.append(Vector2.ZERO)
		for k in pi.size():
			i.append(first + pi[k])

	func tube(points: Array, r: float, col: Color, sides := 5) -> void:
		var first := v.size()
		for k in points.size():
			var p: Vector3 = points[k]
			var t: Vector3 = ((points[mini(k + 1, points.size() - 1)] as Vector3) - (points[maxi(k - 1, 0)] as Vector3)).normalized()
			var s := t.cross(Vector3.UP).normalized()
			if s.length_squared() < 0.01:
				s = Vector3.RIGHT
			var u := s.cross(t).normalized()
			for j in sides:
				var a := TAU * float(j) / float(sides)
				var d := s * cos(a) + u * sin(a)
				v.append(p + d * r)
				n.append(d)
				c.append(col)
				uv.append(Vector2.ZERO)
		for k in points.size() - 1:
			for j in sides:
				var a0 := first + k * sides + j
				var a1 := first + k * sides + (j + 1) % sides
				i.append_array(PackedInt32Array([a0, a0 + sides, a1, a1, a0 + sides, a1 + sides]))

	func mesh(mat: Material) -> ArrayMesh:
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = v
		arrays[Mesh.ARRAY_NORMAL] = n
		arrays[Mesh.ARRAY_COLOR] = c
		arrays[Mesh.ARRAY_TEX_UV] = uv
		arrays[Mesh.ARRAY_INDEX] = i
		var m := ArrayMesh.new()
		m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		m.surface_set_material(0, mat)
		return m


func _vc_material(rough := 0.85) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.roughness = rough
	m.diffuse_mode = BaseMaterial3D.DIFFUSE_LAMBERT_WRAP
	return m


static func _box(size: Vector3) -> BoxMesh:
	var b := BoxMesh.new()
	b.size = size
	return b


static func _cyl(r: float, h: float, seg := 8) -> CylinderMesh:
	var c := CylinderMesh.new()
	c.top_radius = r
	c.bottom_radius = r
	c.height = h
	c.radial_segments = seg
	c.rings = 1
	return c


func rope_point(t: float) -> Vector3:
	var p := LINE_A.lerp(LINE_B, t)
	p.y -= LINE_SAG * 4.0 * t * (1.0 - t)
	return p


func _build_props() -> void:
	var m := Merge.new()
	var t := Transform3D.IDENTITY
	# Door, frame, step, window frame and sill, roof edge.
	var door_green := Color(0.16, 0.34, 0.3)
	var cream := Color(0.9, 0.86, 0.76)
	var stone := Color(0.66, 0.62, 0.56)
	m.add(_box(Vector3(0.95, 2.05, 0.08)), Transform3D(Basis(), Vector3(-1.9, 1.025, -3.58)), cream)
	m.add(_box(Vector3(0.8, 1.95, 0.08)), Transform3D(Basis(), Vector3(-1.9, 0.975, -3.55)), door_green)
	m.add(_box(Vector3(0.05, 0.05, 0.05)), Transform3D(Basis(), Vector3(-1.62, 1.0, -3.5)), Color(0.85, 0.68, 0.3))
	m.add(_box(Vector3(1.1, 0.12, 0.35)), Transform3D(Basis(), Vector3(-1.9, 0.06, -3.45)), stone)
	m.add(_box(Vector3(1.2, 1.0, 0.08)), Transform3D(Basis(), Vector3(0.9, 1.45, -3.58)), cream)
	m.add(_box(Vector3(1.3, 0.08, 0.22)), Transform3D(Basis(), Vector3(0.9, 0.92, -3.52)), stone)
	m.add(_box(Vector3(0.05, 0.9, 0.06)), Transform3D(Basis(), Vector3(0.9, 1.45, -3.52)), cream)
	m.add(_box(Vector3(1.1, 0.05, 0.06)), Transform3D(Basis(), Vector3(0.9, 1.45, -3.52)), cream)
	m.add(_box(Vector3(20.0, 0.18, 0.5)), Transform3D(Basis(), Vector3(0.0, 3.05, -3.6)), Color(0.3, 0.3, 0.36))
	# The neighbour's side: a garden wall with a gate post and a hedge, closing the corner.
	m.add(_box(Vector3(0.3, 0.9, 5.8)), Transform3D(Basis(), Vector3(-3.7, 0.45, -0.75)), Color(0.6, 0.33, 0.23))
	m.add(_box(Vector3(0.36, 0.06, 5.85)), Transform3D(Basis(), Vector3(-3.7, 0.92, -0.75)), stone)
	for k in 8:
		var hs2 := SphereMesh.new()
		hs2.radius = 0.55
		hs2.height = 1.2
		hs2.radial_segments = 8
		hs2.rings = 4
		m.add(hs2, Transform3D(Basis(), Vector3(-4.25 - 0.1 * float(k % 2), 1.05, -3.2 + k * 0.8)), Color(0.24, 0.33, 0.16).lerp(Color(0.31, 0.4, 0.19), float(k % 3) * 0.5))
	# Flower box under the window.
	m.add(_box(Vector3(1.0, 0.16, 0.18)), Transform3D(Basis(), Vector3(0.9, 1.04, -3.44)), Color(0.45, 0.3, 0.2))
	var flower_cols := [Color(0.95, 0.35, 0.4), Color(1.0, 0.85, 0.3), Color(0.95, 0.55, 0.75), Color(0.98, 0.98, 0.95)]
	for k in 7:
		var s := SphereMesh.new()
		s.radius = 0.05
		s.height = 0.09
		s.radial_segments = 6
		s.rings = 3
		m.add(s, Transform3D(Basis(), Vector3(0.48 + k * 0.14, 1.15 + 0.02 * sin(k * 2.1), -3.43)), flower_cols[k % 4])
	# Washing line posts.
	var wood := Color(0.42, 0.3, 0.2)
	for x in [LINE_A.x, LINE_B.x]:
		m.add(_cyl(0.035, LINE_A.y + 0.08), Transform3D(Basis(), Vector3(x, (LINE_A.y + 0.08) * 0.5, LINE_A.z)), wood)
		m.add(_box(Vector3(0.3, 0.04, 0.04)), Transform3D(Basis(), Vector3(x, LINE_A.y + 0.02, LINE_A.z)), wood)
	var rope: Array = []
	for k in 17:
		rope.append(rope_point(float(k) / 16.0))
	m.tube(rope, 0.006, Color(0.9, 0.88, 0.8), 4)
	# Bunting string along the wall.
	var bunt: Array = []
	for k in 17:
		var tt := float(k) / 16.0
		var p := Vector3(-3.8, 2.45, -3.45).lerp(Vector3(4.6, 2.35, -3.45), tt)
		p.y -= 0.2 * sin(PI * fmod(tt * 3.0, 1.0))
		bunt.append(p)
	m.tube(bunt, 0.006, Color(0.9, 0.88, 0.8), 4)
	# Lamp post.
	var iron := Color(0.14, 0.15, 0.17)
	m.add(_cyl(0.045, 2.6), Transform3D(Basis(), Vector3(3.9, 1.3, -3.1)), iron)
	m.add(_cyl(0.09, 0.12), Transform3D(Basis(), Vector3(3.9, 0.06, -3.1)), iron)
	m.add(_box(Vector3(0.24, 0.05, 0.24)), Transform3D(Basis(), Vector3(3.9, 2.95, -3.1)), iron)
	m.add(_box(Vector3(0.2, 0.04, 0.2)), Transform3D(Basis(), Vector3(3.9, 2.62, -3.1)), iron)
	# A low garden wall on the right and a watering can, to frame the lawn.
	m.add(_box(Vector3(0.3, 0.45, 7.4)), Transform3D(Basis(), Vector3(4.6, 0.225, -0.1)), Color(0.62, 0.34, 0.24))
	m.add(_box(Vector3(0.36, 0.06, 7.45)), Transform3D(Basis(), Vector3(4.6, 0.47, -0.1)), stone)
	# A hedge behind the garden wall hides the horizon.
	for k in 9:
		var hs := SphereMesh.new()
		hs.radius = 0.6
		hs.height = 1.3
		hs.radial_segments = 8
		hs.rings = 4
		m.add(hs, Transform3D(Basis(), Vector3(5.2 + 0.1 * float(k % 3), 0.7, -3.3 + k * 0.85)), Color(0.22, 0.32, 0.15).lerp(Color(0.3, 0.38, 0.18), float(k % 2)))
	# Far houses beyond the garden wall: simple blocks and roofs, lost in the haze.
	var house_cols := [Color(0.62, 0.38, 0.3), Color(0.7, 0.62, 0.5), Color(0.55, 0.42, 0.36)]
	for k in 5:
		var hx := 6.5 + k * 2.6
		var hz := -6.0 + k * 1.7
		var hh := 3.2 + 0.6 * float(k % 2)
		m.add(_box(Vector3(2.4, hh, 2.2)), Transform3D(Basis(Vector3.UP, 0.35), Vector3(hx, hh * 0.5, hz)), house_cols[k % 3])
		var roof := PrismMesh.new()
		roof.size = Vector3(2.6, 1.2, 2.4)
		m.add(roof, Transform3D(Basis(Vector3.UP, 0.35), Vector3(hx, hh + 0.6, hz)), Color(0.28, 0.27, 0.32))
	for k in 6:
		var tree := SphereMesh.new()
		tree.radius = 0.9
		tree.height = 1.6
		tree.radial_segments = 8
		tree.rings = 4
		m.add(tree, Transform3D(Basis(), Vector3(6.0 + k * 1.3, 1.1 + 0.3 * float(k % 2), 1.5 - k * 1.2)), Color(0.24, 0.32, 0.16))
	m.add(_cyl(0.09, 0.2, 10), Transform3D(Basis(), Vector3(-1.3, 0.1, -2.9)), Color(0.35, 0.55, 0.5))
	m.add(_cyl(0.015, 0.22, 4), Transform3D(Basis(Vector3.BACK, 0.9), Vector3(-1.17, 0.2, -2.9)), Color(0.35, 0.55, 0.5))
	# A chimney stack on the cottage roof, with two pots (smoke comes from one).
	var brick := Color(0.56, 0.31, 0.22)
	m.add(_box(Vector3(0.62, 0.9, 0.45)), Transform3D(Basis(), CHIMNEY + Vector3(0, -0.45, 0)), brick)
	m.add(_box(Vector3(0.7, 0.07, 0.52)), Transform3D(Basis(), CHIMNEY + Vector3(0, 0.0, 0)), stone)
	for k in 2:
		m.add(_cyl(0.075, 0.22, 8), Transform3D(Basis(), CHIMNEY + Vector3(-0.14 + 0.28 * k, 0.14, 0)), Color(0.66, 0.4, 0.3))
	var mi := MeshInstance3D.new()
	mi.name = "Props"
	mi.mesh = m.mesh(_vc_material())
	add_child(mi)
	# Glowing things: the window and the lamp. One draw, unshaded.
	var g := Merge.new()
	g.add(_box(Vector3(1.0, 0.82, 0.02)), Transform3D(Basis(), Vector3(0.9, 1.45, -3.56)), Color(1.0, 0.72, 0.38))
	var bulb := SphereMesh.new()
	bulb.radius = 0.11
	bulb.height = 0.26
	bulb.radial_segments = 8
	bulb.rings = 4
	g.add(bulb, Transform3D(Basis(), Vector3(3.9, 2.78, -3.1)), Color(1.0, 0.85, 0.55))
	var gm := StandardMaterial3D.new()
	glow_mat = gm
	gm.vertex_color_use_as_albedo = true
	gm.vertex_color_is_srgb = true
	gm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	var gmi := MeshInstance3D.new()
	gmi.name = "Glow"
	gmi.mesh = g.mesh(gm)
	add_child(gmi)
	lamp = OmniLight3D.new()
	lamp.light_color = Color(1.0, 0.72, 0.42)
	lamp.light_energy = 1.2
	lamp.omni_range = 4.5
	lamp.position = Vector3(3.9, 2.6, -2.9)
	add_child(lamp)


## A grid of quads hanging from its top edge: UV.y 0 at the top (pinned), 1 at the hem.
func _cloth(m: Merge, top_left: Vector3, top_right: Vector3, height: float, cols: int, rows: int, colors: Callable) -> void:
	var first := m.v.size()
	var across := top_right - top_left
	var normal := across.cross(Vector3.DOWN).normalized()
	for r in rows + 1:
		for c in cols + 1:
			var u := float(c) / float(cols)
			var vv := float(r) / float(rows)
			var p := top_left + across * u + Vector3.DOWN * height * vv
			# A gentle belly so it reads as cloth even when still.
			p += normal * 0.02 * sin(PI * u) * vv
			m.v.append(p)
			m.n.append(normal)
			m.c.append(colors.call(u, vv))
			m.uv.append(Vector2(u, vv))
	for r in rows:
		for c in cols:
			var a := first + r * (cols + 1) + c
			var b := a + cols + 1
			m.i.append_array(PackedInt32Array([a, b, a + 1, a + 1, b, b + 1]))


func _build_washing() -> void:
	var m := Merge.new()
	var white := Color(0.96, 0.95, 0.92)
	# A sheet, a blue shirt-ish cloth, a striped tea towel.
	_cloth(m, rope_point(0.12), rope_point(0.3), 0.62, 8, 6, func(_u: float, _v: float) -> Color: return white)
	_cloth(m, rope_point(0.42), rope_point(0.52), 0.48, 5, 5, func(_u: float, _v: float) -> Color: return Color(0.45, 0.6, 0.82))
	_cloth(m, rope_point(0.66), rope_point(0.75), 0.4, 4, 5,
		func(u: float, _v: float) -> Color: return Color(0.85, 0.25, 0.22) if fmod(u * 5.0, 1.0) < 0.35 else Color(0.97, 0.95, 0.9))
	# Bunting: little triangles, two rows each so they bend.
	var flag_cols := [Color(0.9, 0.28, 0.25), Color(0.98, 0.8, 0.3), Color(0.3, 0.52, 0.8), Color(0.45, 0.7, 0.4), Color(0.97, 0.95, 0.9)]
	for k in 26:
		var tt := (float(k) + 0.5) / 26.0
		var seg := fmod(tt * 3.0, 1.0)
		var p0 := Vector3(-3.8, 2.45, -3.45).lerp(Vector3(4.6, 2.35, -3.45), tt)
		p0.y -= 0.2 * sin(PI * seg)
		var w := 0.15
		var a := p0 + Vector3(-w * 0.5, 0, 0.01)
		var b := p0 + Vector3(w * 0.5, 0, 0.01)
		var tip := p0 + Vector3(0, -0.2, 0.012)
		var col: Color = flag_cols[k % flag_cols.size()]
		var first := m.v.size()
		var mid_l := a.lerp(tip, 0.5)
		var mid_r := b.lerp(tip, 0.5)
		for q in [[a, 0.0, 0.0], [b, 1.0, 0.0], [mid_l, 0.25, 0.5], [mid_r, 0.75, 0.5], [tip, 0.5, 1.0]]:
			m.v.append(q[0])
			m.n.append(Vector3.BACK)
			m.c.append(col)
			m.uv.append(Vector2(q[1], q[2]))
		m.i.append_array(PackedInt32Array([first, first + 2, first + 1, first + 1, first + 2, first + 3, first + 2, first + 4, first + 3]))
	wind_mat = ShaderMaterial.new()
	wind_mat.shader = WIND_SHADER
	var mi := MeshInstance3D.new()
	mi.name = "Washing"
	mi.mesh = m.mesh(wind_mat)
	add_child(mi)
	# Pegs: static.
	var pegs := Merge.new()
	for t in [0.12, 0.21, 0.3, 0.42, 0.52, 0.66, 0.75]:
		pegs.add(_box(Vector3(0.016, 0.06, 0.02)), Transform3D(Basis(), rope_point(t) + Vector3(0, -0.01, 0.0)), Color(0.75, 0.6, 0.4))
	var pmi := MeshInstance3D.new()
	pmi.name = "Pegs"
	pmi.mesh = pegs.mesh(_vc_material())
	add_child(pmi)


func _build_smoke() -> void:
	var q := QuadMesh.new()
	q.size = Vector2(0.8, 2.4)
	var mi := MeshInstance3D.new()
	mi.name = "Smoke"
	mi.mesh = q
	var mat := ShaderMaterial.new()
	mat.shader = SMOKE_SHADER
	smoke_mat = mat
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# Quad origin is its centre; the shader puts the bottom on the pot.
	mi.position = CHIMNEY + Vector3(0.14, 0.25, 0.0)
	mi.extra_cull_margin = 2.0
	add_child(mi)


func _build_blobs() -> void:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	var q := QuadMesh.new()
	q.size = Vector2(1, 1)
	q.orientation = PlaneMesh.FACE_Y
	mm.mesh = q
	mm.instance_count = 2
	blobs = MultiMeshInstance3D.new()
	blobs.name = "BlobShadows"
	blobs.multimesh = mm
	var mat := ShaderMaterial.new()
	mat.shader = BLOB_SHADER
	blobs.material_override = mat
	blobs.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(blobs)


func place_blob(i: int, at: Vector3, yaw: float, size: Vector2, alpha := 1.0) -> void:
	var b := Basis(Vector3.UP, yaw) * Basis.from_scale(Vector3(size.x, 1.0, size.y))
	blobs.multimesh.set_instance_transform(i, Transform3D(b, Vector3(at.x, 0.006, at.z)))
	blobs.multimesh.set_instance_color(i, Color(1, 1, 1, alpha))
