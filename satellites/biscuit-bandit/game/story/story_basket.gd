class_name StoryBasket
extends Node3D
## HER BASKET BY THE KITCHEN DOOR (STORY lane, step 10): the evening starts here and ends here.
## The TOWN lane builds the real one into HOME (its kitchen corner); until that lands this is the
## corner's own, in her yard by her house's red kitchen door: a wicker basket, a tartan blanket with
## a chewed corner, a chewed toy, her water bowl on a mat. ONE draw call (baked), about 600 triangles.
## While a nap is allowed it is `greetable` with hello_kind "nap": the paw there is a nap.

const AT := Vector3(6.25, 0.0, -5.55)     # left of her kitchen door (8.0, -6.47), clear of the kennel; the lens behind her in her side path
const R := 0.42
## She lies in it facing her yard's gate (the way out of her yard: the gap in the front fence).
const GATE := Vector3(8.3, 0.0, 3.3)
var evening: Node = null                  # StoryEvening: may she nap now?
var mesh: MeshInstance3D

func _ready() -> void:
	name = "DogBasket"
	position = AT
	var gate_a := atan2(GATE.z - AT.z, GATE.x - AT.x)
	mesh = StreetGeo.baked(func(g: StreetGeo):
		var wick := Color(0.62, 0.44, 0.26)
		var wick_d := Color(0.48, 0.33, 0.19)
		g.cyl(R, 0.05, Vector3(0, 0.025, 0), wick_d, -1.0, 16)
		# the wicker rim: a ring of short slanted staves, lower at the front where she steps out
		for i in 16:
			var a := TAU * i / 16.0
			var front := absf(wrapf(a - gate_a, -PI, PI)) < 0.7
			var h := 0.12 if front else 0.24
			g.box(Vector3(0.17, h, 0.07), Vector3(cos(a) * R, h * 0.5, sin(a) * R), wick if i % 2 == 0 else wick_d,
				false, Basis(Vector3.UP, -a + PI * 0.5))
		# the blanket: red tartan, a chewed corner
		g.cyl(R - 0.06, 0.04, Vector3(0, 0.07, 0), Color(0.72, 0.18, 0.16), -1.0, 14)
		for k in 3:
			g.box(Vector3(0.66, 0.006, 0.03), Vector3(0, 0.092, -0.18 + k * 0.18), Color(0.2, 0.32, 0.24), false)
			g.box(Vector3(0.03, 0.006, 0.66), Vector3(-0.18 + k * 0.18, 0.093, 0), Color(0.2, 0.32, 0.24), false)
		g.box(Vector3(0.16, 0.03, 0.1), Vector3(0.3, 0.06, 0.26), Color(0.72, 0.18, 0.16), false, Basis(Vector3.UP, 0.6))
		# a chewed toy (a blue rubber bone) and her water bowl on a mat beside it
		g.box(Vector3(0.18, 0.04, 0.05), Vector3(-0.62, 0.02, 0.35), Color(0.3, 0.5, 0.9), false, Basis(Vector3.UP, 0.9))
		g.sphere(0.035, Vector3(-0.69, 0.03, 0.27), Color(0.3, 0.5, 0.9), Vector3.ONE, 6, 3)
		g.sphere(0.035, Vector3(-0.55, 0.03, 0.43), Color(0.3, 0.5, 0.9), Vector3.ONE, 6, 3)
		g.box(Vector3(0.5, 0.01, 0.36), Vector3(0.62, 0.005, -0.42), Color(0.36, 0.3, 0.42), false)
		g.cyl(0.13, 0.06, Vector3(0.62, 0.03, -0.42), Color(0.9, 0.86, 0.8), 0.11, 12)
		g.cyl(0.1, 0.004, Vector3(0.62, 0.062, -0.42), Color(0.55, 0.7, 0.9), -1.0, 12))
	mesh.name = "Basket"
	mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mesh.visibility_range_end = 16.0
	add_child(mesh)

## The yaw that faces her yard's gate from the basket (the dog's heading convention: atan2(-x, -z)).
static func yaw_to_gate() -> float:
	var d := GATE - AT
	return atan2(-d.x, -d.z)

## The heading the dog lies in it with (the same: she looks out at the gate, the lens behind her).
static func heading() -> float:
	return yaw_to_gate()

func set_napping_allowed(on: bool) -> void:
	if on and not is_in_group("greetable"):
		add_to_group("greetable")
	elif not on and is_in_group("greetable"):
		remove_from_group("greetable")

func greet_spot() -> Vector3:
	return global_position

func hello_kind() -> String:
	return "nap"

func on_dog_hello(_d: Node) -> void:
	if evening != null and evening.has_method("nap"):
		evening.call("nap")
