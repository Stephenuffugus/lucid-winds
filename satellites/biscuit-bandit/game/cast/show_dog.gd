extends Node3D
## The CAST lane's stand-in dog for its third show (not part of the game): the dog's
## own body of shapes, plus the few calls a person uses to take what she gives
## (carrying, giving(), give_at, give(), hand_over(), greet()). Nothing else.
var body: Node3D
var carrying = null
var give_at = null

func _ready() -> void:
	body = load("res://scripts/dog_body.gd").new()
	body.name = "Body"
	add_child(body)
	body.process_mode = Node.PROCESS_MODE_DISABLED

func giving() -> bool:
	return give_at is Vector3 and carrying != null

func give(to: Vector3, _s := 4.0) -> bool:
	give_at = to
	return carrying != null

func hand_over():
	var it = carrying
	carrying = null
	give_at = null
	return it

func greet(_s := 2.5, _p = null) -> bool:
	return true

func play_bow(_s := 1.6, _p = null) -> bool:
	return true

## A loaf in her mouth that a person can take (on_fetched puts it in the hand).
class ShowLoaf extends Node3D:
	var hand = null
	func _init() -> void:
		var mi := MeshInstance3D.new()
		var c := CapsuleMesh.new()
		c.radius = 0.045
		c.height = 0.3
		c.radial_segments = 8
		c.rings = 2
		mi.mesh = c
		mi.rotation = Vector3(0, 0, PI * 0.5)
		var m := StandardMaterial3D.new()
		m.albedo_color = Color(0.8, 0.55, 0.27)
		m.roughness = 0.9
		mi.material_override = m
		add_child(mi)
	func on_fetched(h: Node3D) -> void:
		hand = h
		reparent(h, false)
		transform = Transform3D.IDENTITY

func hold_loaf() -> void:
	var l := ShowLoaf.new()
	body.mouth.add_child(l)
	carrying = l
