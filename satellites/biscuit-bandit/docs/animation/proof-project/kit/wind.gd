extends RefCounted
## wind.gd: ONE wind for the whole scene. Grass, washing, bunting (and any
## CPU code, such as ears, birds or smoke) read the same gusts, so a gust you
## see roll across the lawn hits the washing a moment later, at the speed it
## travels.
##
## It drives two global shader uniforms, declared in project.godot under
## [shader_globals] (declare them there, not with global_shader_parameter_add:
## a shader that compiles before the add fails on some versions):
##   wind = vec4(dir.x, dir.z, base_strength, 0)
##   gust = vec4(front, amplitude, lead_width, tail_width)
## "front" is the gust's leading edge, measured along dir (metres, world).
## A point at distance x = dot(p.xz, dir) - front feels
##   amplitude * exp(-(x / lead_width)^2)   ahead of the front (x > 0)
##   amplitude * exp(-(x / tail_width)^2)   behind it (x < 0)
## so a gust arrives sharply and dies away slowly.
##
## API
##   var wind := Wind.new(seed)
##   wind.first_gust_at = 0.8; wind.gap_min = 6.0; wind.gap_max = 12.0
##   wind.update(delta)                 # once per frame; sets the globals
##   wind.gust_at(world_pos) -> 0..~1   # the same value the shaders see
##   wind.enabled = false               # calm (the "still" mode)

var dir := Vector2(1.0, 0.35).normalized()
var base_strength := 1.0
var speed := 2.6             # metres per second the gust front travels
var lead_width := 0.9
var tail_width := 2.4
var start_along := -7.0      # where a gust front starts (upwind of the yard)
var end_along := 9.0         # where it is gone (downwind)
var first_gust_at := 0.8
var gap_min := 6.0
var gap_max := 12.0
var amp_min := 0.75
var amp_max := 1.0
var enabled := true

var front := -100.0
var amplitude := 0.0
var t := 0.0

var _rng := RandomNumberGenerator.new()
var _next := 0.0
var _active := false


func _init(seed_value := 3) -> void:
	_rng.seed = seed_value
	_next = first_gust_at


func update(dt: float) -> void:
	if not enabled:
		RenderingServer.global_shader_parameter_set("wind", Vector4(dir.x, dir.y, 0.0, 0.0))
		RenderingServer.global_shader_parameter_set("gust", Vector4(-100.0, 0.0, lead_width, tail_width))
		return
	if t == 0.0:
		_next = first_gust_at
	t += dt
	if not _active and t >= _next:
		_active = true
		front = start_along
		amplitude = _rng.randf_range(amp_min, amp_max)
	if _active:
		front += speed * dt
		if front > end_along + tail_width * 2.0:
			_active = false
			amplitude = 0.0
			front = -100.0
			_next = t + _rng.randf_range(gap_min, gap_max)
	RenderingServer.global_shader_parameter_set("wind", Vector4(dir.x, dir.y, base_strength, 0.0))
	RenderingServer.global_shader_parameter_set("gust", Vector4(front, amplitude, lead_width, tail_width))


## The gust felt at a world point, the same formula as the shaders (without
## their small noise break-up of the front).
func gust_at(p: Vector3) -> float:
	if not enabled or amplitude <= 0.0:
		return 0.0
	var x := Vector2(p.x, p.z).dot(dir) - front
	var w := lead_width if x > 0.0 else tail_width
	return amplitude * exp(-(x / w) * (x / w))
