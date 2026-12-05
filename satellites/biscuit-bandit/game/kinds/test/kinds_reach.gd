extends "res://test/rules_test.gd"
## The DOG lane's own rule cases (test/rules_test.gd, unedited), run with the player's dog wearing a
## KIND: every reach, jump and control the same for the smallest and the largest kind.
##   godot --headless --fixed-fps 60 --path <proj> res://kinds/test/kinds_reach.tscn -- --kind=tiny_fluffy --only=a,b
var kind := ""

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--kind="):
			kind = a.substr(7)
	super._ready()

func _fresh() -> void:
	await super._fresh()
	if kind != "" and kind != "today":
		KindsDress.dress(g.dog, kind, g.cam)
		await get_tree().physics_frame
		await get_tree().physics_frame
