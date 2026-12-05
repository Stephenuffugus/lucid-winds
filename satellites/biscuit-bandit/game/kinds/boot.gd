extends Node
## The KINDS lane's start (its own builds, and the mechanism for the WORLD lane): a player with no
## saved choice of dog opens "Choose your dog"; a player with one opens `next`. On the web,
## ?kscene=choose|dogs forces one, ?kclear=1 forgets the choice first, ?catchup=N lets a slow test
## browser run N physics steps a drawn frame (game rules unchanged: physics stays 60 a second).
var next := "res://kinds/dogs_green.tscn"

func _ready() -> void:
	var target := KindsDress.first_scene(next)
	if OS.has_feature("web"):
		var q := str(JavaScriptBridge.eval("location.search", true))
		if q.find("kclear=1") >= 0:
			KindsDress.clear_choice()
			target = KindsDress.first_scene(next)
		if q.find("kscene=choose") >= 0:
			target = KindsDress.CHOOSE_SCENE
		elif q.find("kscene=dogs") >= 0:
			target = "res://kinds/dogs_green.tscn"
		var m := RegEx.create_from_string("catchup=(\\d+)").search(q)
		if m:
			Engine.max_physics_steps_per_frame = clampi(int(m.get_string(1)), 1, 30)
		var k := RegEx.create_from_string("kind=([a-z_]+)").search(q)
		if k and DogKinds.ids().has(k.get_string(1)):
			KindsDress.save_choice(k.get_string(1))
	get_tree().change_scene_to_file.call_deferred(target)
