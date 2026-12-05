extends Node3D
## Stand-in for the DOG lane: group player_dog, the barked/jumped/dug signals and
## the optional methods layers.gd looks for. Walks a path if one is given.
signal barked(position: Vector3)
signal jumped
signal dug(position: Vector3)

const LookTest := preload("res://game/look/look_test.gd")

var path: PackedVector3Array = PackedVector3Array()
var speed := 0.9
var side_on := false
var log_calls: Array[String] = []
var _s := 0.0
var _seg := 0
var _mesh: MeshInstance3D
var _bob := 0.0
var walking := true

func _ready() -> void:
	add_to_group("player_dog")
	_mesh = MeshInstance3D.new()
	_mesh.mesh = LookTest.bake(LookTest.DOG_PARTS, 0)
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.roughness = 0.85
	_mesh.material_override = m
	add_child(_mesh)

func bark() -> void:
	barked.emit(global_position)

func jump() -> void:
	jumped.emit()

func dig() -> void:
	dug.emit(global_position)

func teleport_to(xf: Transform3D) -> void:
	log_calls.append("teleport_to")
	global_transform = xf

func set_side_on(on: bool) -> void:
	log_calls.append("set_side_on(%s)" % on)
	side_on = on

func is_indoors() -> bool:
	return false

func _process(delta: float) -> void:
	if not walking or path.size() < 2 or _seg >= path.size() - 1:
		return
	var a := path[_seg]
	var b := path[_seg + 1]
	var seg_len := a.distance_to(b)
	_s += speed * delta
	if _s >= seg_len:
		_s -= seg_len
		_seg += 1
		if _seg >= path.size() - 1:
			global_position = b
			return
		a = path[_seg]
		b = path[_seg + 1]
		seg_len = a.distance_to(b)
	var p := a.lerp(b, _s / maxf(seg_len, 0.001))
	_bob += delta * 9.0
	global_position = p
	_mesh.position.y = 0.02 * absf(sin(_bob))
	var dir := b - a
	rotation.y = atan2(-dir.x, -dir.z)
