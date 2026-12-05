extends Node
## Stand-in for sfx.gd: counts the names the friends ask for.
var counts := {}

func _ready() -> void:
	add_to_group("sfx")

func play_named(n: String) -> void:
	counts[n] = int(counts.get(n, 0)) + 1

func play_named_pitch(n: String, _pitch: float) -> void:
	play_named(n)
