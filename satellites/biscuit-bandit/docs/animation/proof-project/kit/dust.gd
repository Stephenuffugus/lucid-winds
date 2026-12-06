extends Node3D
## dust.gd: soft paw-dust puffs from a small pool of one-shot CPUParticles3D.
## CPUParticles3D works on the Compatibility renderer and the web; each puff is
## one draw call while it lives (about 0.6 s).
##
## API
##   var dust := Dust.new(); add_child(dust)
##   dust.puff(world_pos, direction, strength)   # strength ~0.3 step, 1.0 skid
##   dust.color = Color(...); dust.pool_size = 8 (before adding to the tree)

var pool_size := 8
var color := Color(0.78, 0.68, 0.55, 0.55)
var enabled := true

var _pool: Array[CPUParticles3D] = []
var _next := 0


func _ready() -> void:
	var sphere := SphereMesh.new()
	sphere.radius = 0.5
	sphere.height = 1.0
	sphere.radial_segments = 6
	sphere.rings = 3
	var mat := StandardMaterial3D.new()
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.vertex_color_use_as_albedo = true
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.cull_mode = BaseMaterial3D.CULL_BACK
	sphere.material = mat
	var ramp := Gradient.new()
	ramp.set_color(0, color)
	ramp.set_color(1, Color(color.r, color.g, color.b, 0.0))
	var curve := Curve.new()
	curve.add_point(Vector2(0.0, 0.35))
	curve.add_point(Vector2(0.35, 1.0))
	curve.add_point(Vector2(1.0, 1.25))
	for i in pool_size:
		var p := CPUParticles3D.new()
		p.emitting = false
		p.one_shot = true
		p.amount = 7
		p.lifetime = 0.65
		p.explosiveness = 0.9
		p.randomness = 0.4
		p.mesh = sphere
		p.local_coords = false
		p.direction = Vector3(0, 1, 0)
		p.spread = 70.0
		p.gravity = Vector3(0, -0.4, 0)
		p.initial_velocity_min = 0.15
		p.initial_velocity_max = 0.45
		p.damping_min = 1.5
		p.damping_max = 2.5
		p.scale_amount_min = 0.035
		p.scale_amount_max = 0.07
		p.scale_amount_curve = curve
		p.color_ramp = ramp
		p.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE
		p.emission_sphere_radius = 0.02
		if "use_fixed_seed" in p:
			p.set("use_fixed_seed", true)
			p.set("seed", 1000 + i)
		add_child(p)
		_pool.append(p)


func puff(at: Vector3, direction: Vector3 = Vector3.UP, strength := 0.5) -> void:
	if not enabled or _pool.is_empty():
		return
	var p := _pool[_next]
	_next = (_next + 1) % _pool.size()
	p.global_position = at + Vector3(0, 0.01, 0)
	var d := (direction.normalized() + Vector3.UP * 0.8).normalized()
	p.direction = d
	p.initial_velocity_min = 0.12 + 0.3 * strength
	p.initial_velocity_max = 0.3 + 0.7 * strength
	p.scale_amount_min = 0.03 + 0.03 * strength
	p.scale_amount_max = 0.06 + 0.06 * strength
	p.restart()
	p.emitting = true
