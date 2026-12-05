extends "res://city/city_main.gd"
## The city opening on the quay, the ferry in and the statue across the water (the drawer's "The ferry").
## Any page option still applies.

func _args() -> void:
	super()
	if not args.has("open"):
		args["open"] = "quay"
