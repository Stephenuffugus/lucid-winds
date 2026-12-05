extends Node3D
## Picture pages and tests only (brief 133): ANOTHER DOG to say hello to, as the KINDS lane's town dog
## behaves (group town_dog, greetable, `play`): on a hello it circles her nose to tail for 2.2 s, then a
## play bow for 1.2 s, then stands; it wears the dog lane's body of shapes, a little smaller and greyer.
var state := "stand"
var state_t := 0.0
var greet_t := 0.0
var body: Node3D
var _a := 0.0
var _player: Node3D

func _ready() -> void:
	add_to_group("greetable")
	add_to_group("town_dog")
	body = preload("res://scripts/dog_body.gd").new()
	body.name = "Body"
	add_child(body)
	body.scale = Vector3.ONE * 0.85

func hello_kind() -> String:
	return "play"

func greet_spot() -> Vector3:
	return body.head.global_position if body and body.get("head") else global_position + Vector3(0, 0.4, 0)

func on_dog_hello(d: Node) -> void:
	_player = d as Node3D
	greet_t = 9.0
	state = "circle"
	state_t = 2.2
	if _player:
		var o := global_position - _player.global_position
		_a = atan2(o.x, o.z)

func _physics_process(dt: float) -> void:
	greet_t = maxf(0.0, greet_t - dt)
	state_t -= dt
	var speed := 0.0
	var bow := 0.0
	if state == "circle" and _player:
		_a += dt * 1.3
		var c := _player.global_position
		var want := c + Vector3(sin(_a), 0, cos(_a)) * 0.95
		var mv := want - global_position
		mv.y = 0.0
		speed = mv.length() / maxf(dt, 0.001)
		global_position += mv.limit_length(dt * 1.6)
		var to := c - global_position
		look_at(global_position + Vector3(to.z, 0, -to.x) * 0.6 + Vector3(to.x, 0, to.z) * 0.4, Vector3.UP)
		speed = minf(speed, 1.2)
		if state_t <= 0.0:
			state = "bow"
			state_t = 1.2
	elif state == "bow":
		bow = 1.0
		if _player:
			var c2 := _player.global_position
			look_at(Vector3(c2.x, global_position.y, c2.z), Vector3.UP)
		if state_t <= 0.0:
			state = "stand"
	if body:
		body.set_gait("walk" if speed > 0.2 else "stand")
		body.set_channels({"bow": bow, "tail_wag": 0.8, "tail_rate": 3.0, "tail_height": 0.5})
		body.animate(dt, speed, 0.8, false, false, false)
