extends Node3D
## Part 1 pipeline proof: a lit room with one turning box. Built in code.

var box: MeshInstance3D
var spin := 1.0

func _ready() -> void:
	var env := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.11, 0.09, 0.08)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.55, 0.5, 0.45)
	e.ambient_light_energy = 0.6
	env.environment = e
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-50, -35, 0)
	sun.light_energy = 1.1
	sun.shadow_enabled = true
	add_child(sun)
	var lamp := OmniLight3D.new()
	lamp.position = Vector3(1.5, 2.2, 1.0)
	lamp.light_color = Color(1.0, 0.85, 0.6)
	lamp.omni_range = 6.0
	add_child(lamp)
	_add_box(Vector3(8, 0.2, 8), Vector3(0, -0.1, 0), Color(0.55, 0.42, 0.3))   # floor
	_add_box(Vector3(8, 3, 0.2), Vector3(0, 1.5, -4), Color(0.75, 0.68, 0.55))  # back wall
	_add_box(Vector3(0.2, 3, 8), Vector3(-4, 1.5, 0), Color(0.7, 0.62, 0.5))    # left wall
	box = _add_box(Vector3(0.8, 0.8, 0.8), Vector3(0, 0.6, 0), Color(0.85, 0.35, 0.2))
	var cam := Camera3D.new()
	cam.position = Vector3(2.6, 2.2, 3.6)
	add_child(cam)
	cam.look_at(Vector3(0, 0.6, 0))
	Bridge.handle("box", func(_a): return {"yaw": box.rotation.y, "spin": spin})
	Bridge.handle("key_spin", func(_a): return {"spin": spin})

func _add_box(size: Vector3, pos: Vector3, col: Color) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	var mat := StandardMaterial3D.new()
	mat.albedo_color = col
	bm.material = mat
	m.mesh = bm
	m.position = pos
	add_child(m)
	return m

func _unhandled_input(ev: InputEvent) -> void:
	# A test presses Space: the box turns the other way.
	if ev is InputEventKey and ev.pressed and not ev.echo and ev.keycode == KEY_SPACE:
		spin = -spin
	if ev is InputEventScreenTouch and ev.pressed:
		spin = -spin

func _process(dt: float) -> void:
	box.rotation.y += spin * dt
