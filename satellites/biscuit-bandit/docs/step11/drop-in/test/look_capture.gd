extends Node
## Opens game/look/look_test.tscn and sets a part of day (no fade) from the
## command line: -- --part=evening [--dream] [--light]. Prints the stats label.
var look: Node
var t := 0.0
var part := "evening"
var dream := false
var light := false
var printed := false
var sky_fog := -1.0

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--part="):
			part = a.substr(7)
		elif a == "--dream":
			dream = true
		elif a.begins_with("--skyfog="):
			sky_fog = float(a.substr(9))
		elif a == "--light":
			light = true
	look = load("res://game/look/look_test.tscn").instantiate()
	add_child(look)
	var d: Node = look.get("director")
	d.call("on_day_part", part, 0.0)
	if sky_fog >= 0.0:
		(d.get("world_env") as WorldEnvironment).environment.fog_sky_affect = sky_fog
	if light:
		d.call("set_full_look", false)
	if dream:
		d.connect("dream_finished", func() -> void: print("DREAM finished at %.2f s" % t))
		d.call("dream")

func _process(delta: float) -> void:
	t += delta
	if dream and OS.get_cmdline_user_args().has("--skip") and t > 2.0 and t - delta <= 2.0:
		look.get("director").call("skip_dream")
	if t > 1.4 and not printed:
		printed = true
		var lbl: Variant = look.get("_label")
		print("LOOK ", part, " dream=", dream, " light=", light, " | ", (lbl as Label).text if lbl is Label else "")
