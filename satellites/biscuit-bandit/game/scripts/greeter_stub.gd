extends Node3D
class_name GreeterStub
## A stand-in someone for the hello button's tests and pictures ONLY (the CAST
## lane's people and animals are the real greetables). It keeps the hello
## contract: in the group `greetable`, on_dog_hello(dog), greet_spot(),
## hello_kind(). When told hello it bends to her for a moment and counts.
## Made by the room's debug command {"greeter": [x, y, z, kind, yaw]} (test pages).

var kind := "pat"
var told := 0
var told_by: Node = null
var bend_t := 0.0
var _top: Node3D

func _ready() -> void:
	add_to_group("greetable")
	var skin := StandardMaterial3D.new()
	skin.albedo_color = Color(0.86, 0.66, 0.5)
	var coat := StandardMaterial3D.new()
	coat.albedo_color = Color(0.36, 0.5, 0.62)
	var legs := StandardMaterial3D.new()
	legs.albedo_color = Color(0.25, 0.22, 0.2)
	for sx in [-1.0, 1.0]:
		var l := MeshInstance3D.new()
		var lm := CylinderMesh.new()
		lm.top_radius = 0.07
		lm.bottom_radius = 0.06
		lm.height = 0.8
		l.mesh = lm
		l.material_override = legs
		l.position = Vector3(sx * 0.1, 0.4, 0)
		add_child(l)
	_top = Node3D.new()
	_top.position = Vector3(0, 0.8, 0)
	add_child(_top)
	var t := MeshInstance3D.new()
	var tm := CapsuleMesh.new()
	tm.radius = 0.18
	tm.height = 0.66
	t.mesh = tm
	t.material_override = coat
	t.position = Vector3(0, 0.3, 0)
	_top.add_child(t)
	var h := MeshInstance3D.new()
	var hm := SphereMesh.new()
	hm.radius = 0.12
	hm.height = 0.24
	h.mesh = hm
	h.material_override = skin
	h.position = Vector3(0, 0.78, 0)
	_top.add_child(h)

func greet_spot() -> Vector3:
	return global_position + Vector3(0, 0.4, 0)

func hello_kind() -> String:
	return kind

func on_dog_hello(dog: Node) -> void:
	told += 1
	told_by = dog
	bend_t = 1.6

func _process(dt: float) -> void:
	bend_t = maxf(0.0, bend_t - dt)
	var w := sin(clampf(bend_t / 1.6, 0.0, 1.0) * PI)
	if _top:
		_top.rotation.x = 0.75 * w      # its front is +Z: it bends toward her
