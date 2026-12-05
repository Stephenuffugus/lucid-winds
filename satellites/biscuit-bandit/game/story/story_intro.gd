class_name StoryIntro
extends Camera3D
## The corner's opening look (STORY lane), once per page load: about five
## seconds that say the story without a word. Her at her table eating her
## lunch, seen through her front window; then the cat in the sun on its wall;
## then down behind the dog, where the chase camera takes over. Any touch, click
## or key ends it at once. Its own camera: the dog lane's camera is untouched.

static var played := false
var main: Node                    # StoryMain
var t := 0.0
var keys: Array = []              # [[position, look at, seconds to reach it], ...]
var done := false

func setup(m: Node) -> void:
	main = m
	var lady_head := CornerWorld.CHAIR + Vector3(0.35, 1.2, 0.0)
	var cat_at := CornerWorld.SUN_SPOT + Vector3(0, 0.25, 0)
	var plate := CornerWorld.PLATE + Vector3(0, 0.06, 0)
	var open: bool = main.corner.window_mode == "open"
	if open:
		# through her open side window: her sandwich on the plate in front, her face behind it
		keys = [
			[Vector3(3.4, 1.3, -6.15), plate, 0.0],
			[Vector3(1.95, 1.2, -6.05), plate.lerp(lady_head, 0.7), 2.4],     # in at the window: her face big and lit, the sausages in front
			[Vector3(3.1, 1.6, -4.7), cat_at, 1.8],
			[Vector3(3.0, 1.6, -4.5), cat_at, 1.0],
		]
	else:
		# the side window is down: through her front window instead
		keys = [
			[Vector3(0.55, 1.45, -2.35), lady_head, 0.0],
			[Vector3(0.45, 1.4, -2.5), lady_head + Vector3(0.1, -0.05, 0.0), 2.0],
			[Vector3(2.2, 1.55, -0.6), cat_at, 1.6],
			[Vector3(2.3, 1.5, -0.8), cat_at, 1.2],
		]

func _ready() -> void:
	fov = 48.0
	far = 160.0
	near = 0.05
	global_position = keys[0][0]
	look_at(keys[0][1], Vector3.UP)
	current = true

func _process(dt: float) -> void:
	if done:
		return
	t += dt
	var acc := 0.0
	for i in range(1, keys.size()):
		var seg: float = keys[i][2]
		if t <= acc + seg:
			var k := smoothstep(0.0, 1.0, (t - acc) / seg)
			var p: Vector3 = (keys[i - 1][0] as Vector3).lerp(keys[i][0], k)
			var l: Vector3 = (keys[i - 1][1] as Vector3).lerp(keys[i][1], k)
			global_position = p
			look_at(l, Vector3.UP)
			return
		acc += seg
	# last: ease down to where the chase camera is, then hand over
	var c: Camera3D = main.cam
	var k2 := smoothstep(0.0, 1.0, (t - acc) / 1.2)
	var last: Array = keys[keys.size() - 1]
	global_position = (last[0] as Vector3).lerp(c.global_position, k2)
	var dog_look: Vector3 = main.dog.global_position + Vector3(0, 0.45, 0)
	look_at((last[1] as Vector3).lerp(dog_look, k2), Vector3.UP)
	fov = lerpf(48.0, c.fov, k2)
	if k2 >= 1.0:
		finish()

func _input(ev: InputEvent) -> void:
	if done:
		return
	if (ev is InputEventScreenTouch and ev.pressed) or (ev is InputEventMouseButton and ev.pressed) \
			or (ev is InputEventKey and ev.pressed) or (ev is InputEventJoypadButton and ev.pressed):
		finish()

func finish() -> void:
	if done:
		return
	done = true
	played = true
	if is_instance_valid(main) and main.cam:
		main.cam.current = true
	queue_free()

func length() -> float:
	var s := 1.2
	for i in range(1, keys.size()):
		s += float(keys[i][2])
	return s
