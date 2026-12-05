extends MeshInstance3D
## Test prop: the mole's hill (Marker in group friend_spot, named "mole_home").
## mole.gd calls twitch() when it comes up; the hill shivers for a moment.
var _twitch := 0.0
var _t := 0.0
var _rest := Vector3.ONE

func _ready() -> void:
	add_to_group("friend_spot")
	_rest = scale

func twitch() -> void:
	_twitch = 0.45

func _process(delta: float) -> void:
	_t += delta
	if _twitch <= 0.0:
		scale = _rest
		return
	_twitch -= delta
	var k := clampf(_twitch / 0.45, 0.0, 1.0)
	var j := sin(_t * 47.0) * 0.06 * k
	scale = _rest * Vector3(1.0 - j * 0.5, 1.0 + j, 1.0 - j * 0.5)
