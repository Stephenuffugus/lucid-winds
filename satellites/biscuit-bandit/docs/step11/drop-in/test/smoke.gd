extends Node3D
## Smoke test: puts every step 11 script into a tiny world with stubs for the
## other lanes, then pokes each contract on a timeline and prints a report.
## Run under xvfb (opengl3) so the shaders compile too.

const Crow := preload("res://game/friends/crow.gd")
const Mole := preload("res://game/friends/mole.gd")
const Otter := preload("res://game/friends/otter.gd")
const Director := preload("res://game/friends/friends.gd")
const Layers := preload("res://game/layers/layers.gd")
const SideCam := preload("res://game/layers/side_cam.gd")
const Dog := preload("res://test/stub_dog.gd")
const Sfx := preload("res://test/stub_sfx.gd")
const Story := preload("res://test/stub_story.gd")
const Helpable := preload("res://test/stub_helpable.gd")

var t := 0.0
var done := {}
var crow: BBFriend
var mole: BBFriend
var otter: BBFriend
var director: Node
var layers: Node
var side: Camera3D
var street_cam: Camera3D
var dog: Node3D
var sfx: Node
var story: Node
var helps := {}
var sent: Array[String] = []
var layer_log: Array[String] = []
var gifts: Array[String] = []

func _spot(n: String, p: Vector3) -> Marker3D:
	var m := Marker3D.new()
	m.name = n
	m.add_to_group("friend_spot")
	add_child(m)
	m.global_position = p
	return m

func _ready() -> void:
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color(0.3, 0.35, 0.5)
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-40, 30, 0)
	add_child(sun)
	street_cam = Camera3D.new()
	add_child(street_cam)
	street_cam.look_at_from_position(Vector3(0, 3, 8), Vector3(0, 0.3, 0), Vector3.UP)
	street_cam.make_current()

	sfx = Sfx.new(); add_child(sfx)
	story = Story.new(); add_child(story)
	layers = Layers.new(); layers.name = "Layers"; add_child(layers)
	side = SideCam.new(); side.name = "SideCam"; add_child(side)
	director = Director.new(); director.name = "Friends"; add_child(director)
	director.connect("friend_sent", func(k: String, _t: Node) -> void: sent.append(k))
	layers.connect("layer_changed", func(l: String) -> void: layer_log.append(l))

	# Spots.
	_spot("crow_chimney", Vector3(-2.0, 2.0, -1.0))
	_spot("crow_gutter", Vector3(-1.0, 1.6, -1.5))
	_spot("crow_washing_line", Vector3(1.0, 1.4, -2.0))
	_spot("water_butt", Vector3(-0.6, 0.8, -0.8))
	_spot("basket", Vector3(1.5, 0.0, 1.0))
	_spot("kitchen_step", Vector3(-1.5, 0.0, 1.0))
	_spot("mole_home", Vector3(0.0, 0.0, 0.0))
	_spot("mole_hill_2", Vector3(1.2, 0.0, 0.4))
	_spot("mole_hill_3", Vector3(-1.0, 0.0, 0.6))
	_spot("kennel_hill", Vector3(2.0, 0.0, 2.0))
	_spot("otter_brook", Vector3(3.0, 0.0, -1.0))
	_spot("otter_brook_2", Vector3(4.0, 0.0, -1.5))
	_spot("otter_brook_3", Vector3(5.0, 0.0, -1.0))
	_spot("otter_bank", Vector3(3.0, 0.0, 0.5))
	_spot("otter_slide_top", Vector3(2.5, 0.0, 1.0))
	_spot("otter_slide_bottom", Vector3(3.0, 0.0, -0.5))
	_spot("kennel_roof", Vector3(2.0, 0.8, 2.5))
	var below := _spot("below_entry", Vector3(0, -20, 0))
	below.set_meta("cam_min", Vector2(-10, -24))
	below.set_meta("cam_max", Vector2(10, -16))
	below.set_meta("cut_z", 0.5)
	_spot("up_exit", Vector3(0.5, 0, 0.5))

	# Helpables.
	var ball := Helpable.new(); ball.kind = "fetch"; ball.name = "GutterBall"; add_child(ball); ball.global_position = Vector3(-1.0, 1.6, -1.6)
	var hill := Helpable.new(); hill.kind = "tunnel"; hill.name = "hill_2"; add_child(hill); hill.global_position = Vector3(1.2, 0.0, 0.4)
	var mouth := Helpable.new(); mouth.kind = "swim"; mouth.name = "TunnelMouth"; add_child(mouth); mouth.global_position = Vector3(4.0, 0.0, -1.5)
	helps = {"fetch": ball, "tunnel": hill, "swim": mouth}

	crow = Crow.new(); crow.name = "Crow"; add_child(crow); crow.global_position = Vector3(-2.0, 2.0, -1.0)
	mole = Mole.new(); mole.name = "Mole"; add_child(mole); mole.global_position = Vector3(0, 0, 0)
	otter = Otter.new(); otter.name = "Otter"; add_child(otter); otter.global_position = Vector3(3.0, 0, -1.0)
	for f: BBFriend in [crow, mole, otter]:
		f.connect("gift_left", func(k: String, w: String, _a: Vector3) -> void: gifts.append(k + ":" + w))
		f.load_state({"step": 1})

	dog = Dog.new(); dog.name = "Dog"; add_child(dog)
	dog.global_position = Vector3(-0.5, 0, 1.5)
	print("SMOKE ready: crow tris/draws ", _mesh_info(crow), " mole ", _mesh_info(mole), " otter ", _mesh_info(otter))

func _mesh_info(f: Node) -> String:
	var mi := f.get_node("Visual/Body") as MeshInstance3D
	var m := mi.mesh as ArrayMesh
	var tris := 0
	for s in m.get_surface_count():
		tris += int((m.surface_get_arrays(s)[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3.0)
	return "%d tris, %d surfaces, %d blend shapes" % [tris, m.get_surface_count(), m.get_blend_shape_count()]

func _at(key: String, when: float) -> bool:
	if t >= when and not done.has(key):
		done[key] = true
		return true
	return false

func _process(delta: float) -> void:
	t += delta
	if _at("bark_crow", 1.0):
		dog.global_position = Vector3(-0.6, 0, -0.6)
		dog.call("bark")
	if _at("bark_mole", 6.0):
		dog.global_position = Vector3(1.0, 0, 1.0)
		dog.call("bark")
	if _at("bark_otter", 9.0):
		dog.global_position = Vector3(3.5, 0, 0.0)
		dog.call("bark")
	if _at("hello", 12.0):
		dog.global_position = Vector3(0.5, 0, 0.5)
		for f: BBFriend in [crow, mole, otter]:
			f.on_hello(dog)
		dog.call("jump")
		dog.global_position = Vector3(1.2, 0, 0.4); dog.call("dig")
	if _at("parts", 13.0):
		for p in ["morning", "midday", "evening", "night"]:
			for n in get_tree().get_nodes_in_group("day_listener"):
				n.call("on_day_part", p, 0.0)
		for n in get_tree().get_nodes_in_group("day_listener"):
			n.call("on_day_part", "evening", 1.0)
	if _at("rim", 13.5):
		for f: BBFriend in [crow, mole, otter]:
			f.set_rim(0.5)
	if _at("below", 14.0):
		layers.call("go_below", get_node("below_entry"))
	if _at("cam_check", 15.0):
		print("SMOKE side cam current: ", side.current, " at ", side.global_position)
	if _at("up", 16.0):
		layers.call("come_up", get_node("up_exit"))
	if _at("cam_back", 17.0):
		print("SMOKE street cam current again: ", street_cam.current)
	if _at("save", 17.5):
		for f: BBFriend in [crow, mole, otter]:
			var d := f.save_state()
			var j := JSON.stringify(d)
			var back: Variant = JSON.parse_string(j)
			f.load_state(back as Dictionary)
			print("SMOKE save ", f.save_key(), " = ", j)
	if _at("end", 18.5):
		for k in helps:
			print("SMOKE helpable ", k, " helped=", helps[k].helped, " by ", helps[k].helped_by)
		print("SMOKE sent: ", sent)
		print("SMOKE story: ", story.get("events"))
		print("SMOKE sfx: ", sfx.get("counts"))
		print("SMOKE layers: ", layer_log, " dog calls: ", dog.get("log_calls"))
		print("SMOKE gifts: ", gifts)
		print("SMOKE steps: ", director.call("steps"))
		print("SMOKE draw calls this frame: ", Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		get_tree().quit()
