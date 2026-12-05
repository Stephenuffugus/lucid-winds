class_name HomeBasket
extends Marker3D
## HER BASKET by the kitchen door (TOWN lane, step 10): where the evening starts and ends. The STORY lane
## finds it with get_tree().get_first_node_in_group("dog_basket") and puts her here at second one, facing
## `face()` (the open kitchen door; the camera behind her has the room's long diagonal).
## It answers the paw contract (`hello_kind()` "nap", `greet_spot()`, `on_dog_hello(dog)` emits
## `nap_asked`) but does NOT join the group "greetable" itself: the STORY lane adds it when a nap is allowed.

signal nap_asked(dog: Node)
var face_local := Vector3.ZERO        # in the parent's (HOME's) coordinates

func _ready() -> void:
	add_to_group("dog_basket")

## The world point she faces from the basket at second one.
func face() -> Vector3:
	return (get_parent() as Node3D).global_transform * face_local

## Her yaw in the basket (the dog's `heading` convention: atan2(-dir.x, -dir.z)).
func yaw() -> float:
	var d := face() - global_position
	return atan2(-d.x, -d.z)

func greet_spot() -> Vector3:
	return global_position

func hello_kind() -> String:
	return "nap"

func on_dog_hello(dog: Node) -> void:
	nap_asked.emit(dog)
