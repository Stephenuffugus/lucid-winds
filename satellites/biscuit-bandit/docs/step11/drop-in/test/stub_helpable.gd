extends Node3D
## Stand-in for TOWN's helpable things (group helpable).
@export var kind := "fetch"
var helped := false
var helped_by := ""

func _ready() -> void:
	add_to_group("helpable")

func help_kind() -> String:
	return kind

func is_helped() -> bool:
	return helped

func on_helped(friend: Node) -> void:
	helped = true
	helped_by = str(friend.call("kind")) if friend.has_method("kind") else "?"
