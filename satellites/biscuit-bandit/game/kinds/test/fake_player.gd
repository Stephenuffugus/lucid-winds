extends Node3D
## A stand-in for the player's dog in the kinds rules: a point that walks where it is told and can sit.
var sitting := false
var path: Array = []
var speed := 2.0
var _i := 0

func _ready() -> void:
	add_to_group("player_dog")

func _physics_process(dt: float) -> void:
	if path.is_empty():
		return
	var g: Vector3 = path[_i % path.size()]
	var d := g - global_position
	d.y = 0
	if d.length() < 0.1:
		_i += 1
		return
	global_position += d.normalized() * minf(d.length(), speed * dt)
