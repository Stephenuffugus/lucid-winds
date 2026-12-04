extends "res://town/town_main.gd"
## HOME on its own: the town scene with `home=1` (the dog's corner is the north
## section, laid by hand; the town's south section beyond the viaduct streams in
## through the arch and the gap). Any page option still applies.

func _args() -> void:
	super()
	if not args.has("home"):
		args["home"] = "1"
