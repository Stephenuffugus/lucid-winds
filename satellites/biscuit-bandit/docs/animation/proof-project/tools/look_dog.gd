extends Node3D
## Tool: renders the dog at rest from 4 angles into one PNG (no animation).
const SkinnedBuilder := preload("res://kit/skinned_builder.gd")
const DogBody := preload("res://dog/dog_body.gd")

var _cam: Camera3D
var _frame := 0
var _shots: Array[Image] = []
var _views := [Vector3(1.0, 0.4, 0.0), Vector3(0.65, 0.4, -0.7), Vector3(0.5, 0.5, 0.75), Vector3(0.0, 0.38, -0.95)]
var _out := "/tmp/dog_look.png"

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--out="):
			_out = a.substr(6)
	var built := SkinnedBuilder.build(DogBody.bones(), DogBody.parts(), DogBody.SLOTS)
	var sk: Skeleton3D = built["skeleton"]
	add_child(sk)
	for n in ["lid_L", "lid_R"]:
		sk.set_bone_pose_scale(sk.find_bone(n), Vector3.ONE * 0.01)
	print("dog tris ", built["tris"], " draws ", built["draws"], " bones ", (built["skeleton"] as Skeleton3D).get_bone_count())
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-40, -50, 0)
	sun.light_color = Color(1.0, 0.85, 0.7)
	add_child(sun)
	var env := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.35, 0.38, 0.45)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.55, 0.55, 0.65)
	env.environment = e
	add_child(env)
	var floor_mi := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(3, 3)
	floor_mi.mesh = pm
	add_child(floor_mi)
	_cam = Camera3D.new()
	_cam.fov = 35
	add_child(_cam)
	_cam.make_current()

func _process(_d: float) -> void:
	var view_i := _frame / 3
	if view_i >= _views.size():
		var w := _shots[0].get_width()
		var h := _shots[0].get_height()
		var sheet := Image.create(w * 2, h * 2, false, _shots[0].get_format())
		for i in _shots.size():
			sheet.blit_rect(_shots[i], Rect2i(0, 0, w, h), Vector2i((i % 2) * w, (i / 2) * h))
		sheet.save_png(_out)
		get_tree().quit()
		return
	var v: Vector3 = _views[view_i]
	_cam.position = v
	_cam.look_at(Vector3(0, 0.24, -0.03))
	if _frame % 3 == 2:
		_shots.append(get_viewport().get_texture().get_image())
	_frame += 1
