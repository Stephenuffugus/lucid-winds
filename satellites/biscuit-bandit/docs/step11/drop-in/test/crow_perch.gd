extends Node
## Headless check of the crow's idle hops after the brain moves it: spawn at the
## origin, a chimney spot 4 m up (hop_range 0), go to evening (teleports there),
## run 12 s with the dog near; report how far it strayed and its lowest height.
const CROW := preload("res://game/friends/crow.gd")
const DOG := preload("res://test/stub_dog.gd")
var crow: Node3D
var t := 0.0
var lo := 99.0
var far := 0.0
var hops := 0
var was_air := false
var spot: Marker3D

func _ready() -> void:
	seed(3)
	var root := Node3D.new()
	add_child(root)
	spot = Marker3D.new()
	spot.name = "crow_chimney"
	spot.position = Vector3(2.0, 4.0, -1.0)
	spot.add_to_group("friend_spot")
	if OS.get_cmdline_user_args().has("--range0"):
		spot.set_meta("hop_range", 0.0)
	root.add_child(spot)
	var dog: Node3D = DOG.new()
	dog.set("walking", false)
	root.add_child(dog)
	dog.global_position = Vector3(1.0, 0.0, 1.5)
	crow = CROW.new()
	root.add_child(crow)
	crow.call("load_state", {"step": 1})
	crow.call("on_day_part", "evening", 0.0)

func _process(delta: float) -> void:
	t += delta
	if t > 0.5:
		lo = minf(lo, crow.global_position.y)
		far = maxf(far, Vector2(crow.global_position.x - 2.0, crow.global_position.z + 1.0).length())
		var air := str(crow.get_node("Life").get("_hop_phase")) == "air"
		if air and not was_air:
			hops += 1
		was_air = air
	if t > 12.0:
		print("PERCH range0=%s hops=%d lowest_y=%.3f furthest=%.3f m end=%s" % [spot.has_meta("hop_range"), hops, lo, far, crow.global_position])
		get_tree().quit()
