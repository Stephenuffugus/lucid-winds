class_name KindsDress
## Put a kind on the player's dog FROM OUTSIDE, as the body contract says (BISCUIT-COMMON 07:15):
## after the dog is ready, the old body goes, the new one is named "Body", added, and set as dog.body.
## The brain, the camera and the controls are the same for every kind; only the camera's distance
## and height follow the dog's size (a KindCamFit node, added beside the camera).
##
## The saved choice (one small value of this lane's own until the STORY lane's save adopts it):
## user://kinds_choice.cfg, section "dog", key "kind". No saved choice: the player has not chosen yet.

const SAVE_PATH := "user://kinds_choice.cfg"

## Dress the dog in a kind. Returns the new body.
static func dress(dog: Node3D, kind_id: String, cam: Camera3D = null) -> Node3D:
	var old: Node3D = dog.get("body")
	var b: Node3D = load("res://kinds/kind_body.gd").make_dog(kind_id, false, true)
	if old:
		old.name = "BodyOld"
		dog.remove_child(old)
		old.queue_free()
	b.name = "Body"
	dog.add_child(b)
	dog.set("body", b)
	b.set_meta("kind", kind_id)
	dog.set_meta("kind", kind_id)
	if cam == null and dog.is_inside_tree():
		cam = dog.get_viewport().get_camera_3d()
	if cam and cam.get("dog") != null:
		var fit: Node = cam.get_node_or_null("KindCamFit")
		if fit == null:
			fit = load("res://kinds/kind_cam_fit.gd").new()
			fit.name = "KindCamFit"
			cam.add_child(fit)
		fit.set("cam", cam)
		fit.set("dog", dog)
		fit.set("k", cam_scale(kind_id))
	return b

## How far the lens stands from the dog relative to today's dog (its distance and height only).
static func cam_scale(kind_id: String) -> float:
	var s := float(DogKinds.full(kind_id)["size"])
	return clampf(pow(s, 0.75), 0.5, 1.45)

## The player's saved kind, or "" if they have never chosen.
static func saved() -> String:
	var cf := ConfigFile.new()
	if cf.load(SAVE_PATH) != OK:
		return ""
	var k := String(cf.get_value("dog", "kind", ""))
	return k if DogKinds.ids().has(k) else ""

## The kind to wear: the saved one, else the first (the painted ginger).
static func current() -> String:
	var k := saved()
	return k if k != "" else DogKinds.FIRST

static func save_choice(kind_id: String) -> void:
	var cf := ConfigFile.new()
	cf.load(SAVE_PATH)
	cf.set_value("dog", "kind", kind_id)
	cf.save(SAVE_PATH)

static func clear_choice() -> void:
	if FileAccess.file_exists(SAVE_PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(SAVE_PATH))

## The scene a player with no saved choice should open first.
const CHOOSE_SCENE := "res://kinds/choose.tscn"
static func needs_choice() -> bool:
	return saved() == ""

## The first scene for this player: the chooser if they have never chosen, else `default_scene`.
static func first_scene(default_scene: String) -> String:
	return CHOOSE_SCENE if needs_choice() else default_scene

## brief 133, THE ONE CALL for the WORLD lane: puts "Choose your dog" over `parent` (its own lens becomes
## current); when the player chooses, after the dog's happy bark (0.9 s), the chooser goes, the lens that
## was current before is current again, and `done` is called with ONE value: the kind's id, a String
## ("pug", "painted", ...), already saved (KindsDress.saved() / current() return it from now on).
static func open_chooser(parent: Node, done: Callable) -> Node:
	var before: Camera3D = parent.get_viewport().get_camera_3d() if parent.is_inside_tree() else null
	var sc: Node = load(CHOOSE_SCENE).instantiate()
	sc.next_scene = ""
	sc.chosen.connect(func(kind: String):
		var tree := sc.get_tree()
		tree.create_timer(0.9).timeout.connect(func():
			if is_instance_valid(sc):
				sc.queue_free()
			if before and is_instance_valid(before):
				before.current = true
			done.call(kind)), CONNECT_ONE_SHOT)
	parent.add_child(sc)
	return sc
