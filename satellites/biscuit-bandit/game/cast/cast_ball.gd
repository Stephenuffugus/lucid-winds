class_name CastBall
extends Node3D
## The child's ball (CAST lane), thrown in a hello: it flies in an arc from the
## hand to a point on the ground, bounces twice and rolls to rest. One small mesh
## (1 draw while it exists). In the group "cast_ball"; `landed(pos)` when it comes
## to rest. What happens next (the dog fetching it) is the STORY's and the DOG's.

signal landed(pos: Vector3)

var _from := Vector3.ZERO
var _to := Vector3.ZERO
var _t := -1.0
var _rest := false
const FLY := 1.1

func _ready() -> void:
	add_to_group("cast_ball")
	var m := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.1
	sm.height = 0.2
	sm.radial_segments = 10
	sm.rings = 5
	m.mesh = sm
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.9, 0.2, 0.2)
	mat.roughness = 0.6
	m.material_override = mat
	m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(m)

func fly(from: Vector3, to: Vector3) -> void:
	_from = from
	_to = to + Vector3(0, 0.1, 0)
	_t = 0.0
	_rest = false
	global_position = from

func _process(dt: float) -> void:
	if _t < 0.0 or _rest:
		return
	_t += dt
	var k := _t / FLY
	if k <= 1.0:
		var p := _from.lerp(_to, k)
		p.y += 4.0 * 1.6 * k * (1.0 - k)
		global_position = p
		rotation.x -= dt * 9.0
		return
	# two small bounces on the way on, then rest
	var dir := (_to - _from)
	dir.y = 0.0
	dir = dir.normalized()
	var b := _t - FLY
	var hop := 0.0
	if b < 0.5:
		hop = 0.35 * sin(PI * b / 0.5)
	elif b < 0.8:
		hop = 0.1 * sin(PI * (b - 0.5) / 0.3)
	global_position = _to + dir * minf(b, 1.2) * 0.9 + Vector3(0, hop, 0)
	rotation.x -= dt * 6.0 * (1.0 - minf(b / 1.2, 1.0))
	if b >= 1.2:
		_rest = true
		landed.emit(global_position)
