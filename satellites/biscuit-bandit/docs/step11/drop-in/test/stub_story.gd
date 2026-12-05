extends Node
## Stand-in for STORY: logs the friend faces and steps.
var events: Array[String] = []

func _ready() -> void:
	add_to_group("story")

func show_friend_face(k: String) -> void:
	events.append("show_face:" + k)

func hide_friend_face(k: String) -> void:
	events.append("hide_face:" + k)

func on_friend_step(k: String, s: int) -> void:
	events.append("step:%s=%d" % [k, s])
