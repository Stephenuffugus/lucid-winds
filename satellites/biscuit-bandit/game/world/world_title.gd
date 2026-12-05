extends Node
## THE TITLE (step 10, WORLD lane, brief 118, step 8). The game opens on it: the corner at evening behind
## the title, the camera drifting slowly, the dog asleep if she is in frame. The words and the buttons are
## the page's (game/web_shell/shell.html: Play, Continue only with a save, mute, fullscreen only where the
## browser can); this node puts the world behind them and starts the evening.
##
## The STORY lane owns the save and the start of the evening (plan part 4). Asked of it (NOTES-world): a
## node in the group `story_loop` with `has_save() -> bool` and `start_evening(fresh: bool)`. Until it
## lands: no save, and Play puts her in Home with the camera behind her.

var world: Node = null              # world_main.gd
var on := false
var cam: Camera3D = null
var _t := 0.0
var _at := Vector3.ZERO             # what the camera looks past (the dog, asleep)
var _fwd := Vector3.FORWARD
var _ui_was := {}                   # CanvasLayer -> visible, hidden under the title
const PLACE := "home"

func handle(a) -> Dictionary:
	var d: Dictionary = a if a is Dictionary else {}
	if bool(d.get("on", false)):
		show_title()
	elif bool(d.get("play", false)):
		play(true)
	elif bool(d.get("continue", false)):
		play(false)
	return {"on": on, "has_save": has_save(), "place": world.get("current") if world else "",
		"story": _story() != null}

func _story() -> Node:
	for n in get_tree().get_nodes_in_group("story_loop"):
		if n.has_method("start_evening"):
			return n
	return null

func has_save() -> bool:
	var s := _story()
	return s != null and s.has_method("has_save") and bool(s.call("has_save"))

func show_title() -> void:
	if on:
		return
	on = true
	if world.get("current") != PLACE and not world.call("_find", PLACE).is_empty():
		world.call("_switch", PLACE)
	get_tree().call_group("day_listener", "on_day_part", "evening", 0.0)
	_place_cam()

func _place_cam() -> void:
	var place: Node = world.get("place")
	if place == null or not (place is Node3D):
		return
	var d = place.get("dog")
	if d is Node3D:
		_at = (d as Node3D).global_position
		var f: Vector3 = d.call("forward") if d.has_method("forward") else -(d as Node3D).global_basis.z
		f.y = 0.0
		_fwd = f.normalized() if f.length() > 0.01 else Vector3.FORWARD
		if d.has_method("set_mood"):
			d.call("set_mood", "sleepy", 1.0, 0.0)
	for c in place.find_children("*", "CanvasLayer", true, false):
		_ui_was[c] = (c as CanvasLayer).visible
		(c as CanvasLayer).visible = false
	cam = Camera3D.new()
	cam.name = "TitleCam"
	cam.fov = 55.0
	place.add_child(cam)
	cam.make_current()
	_t = 0.0
	_drift(0.0)

## A slow drift: from behind and above her, looking past her down the street at the low sun's side;
## twenty seconds one way, twenty back. The lens is pulled in front of anything solid between it and her.
func _drift(dt: float) -> void:
	_t += dt
	var side := _fwd.cross(Vector3.UP).normalized()
	var k := sin(_t * TAU / 40.0)
	var eye := _at - _fwd * (5.2 - 0.6 * k) + side * (1.6 + 1.2 * k) + Vector3(0, 2.4 + 0.25 * k, 0)
	var look := _at + _fwd * 6.0 + side * (-0.6 * k) + Vector3(0, 1.0, 0)
	var ss := (cam.get_parent() as Node3D).get_world_3d().direct_space_state
	var from := _at + Vector3(0, 0.6, 0)
	var hit := ss.intersect_ray(PhysicsRayQueryParameters3D.create(from, eye))
	if not hit.is_empty():
		eye = from.lerp(hit.position, 0.85)
	cam.global_position = eye
	cam.look_at(look, Vector3.UP)

func _process(dt: float) -> void:
	if on and cam != null and is_instance_valid(cam) and cam.is_inside_tree():
		_drift(dt)

## Play (fresh) or Continue: the title's camera goes, her controls come back, the STORY lane's evening
## starts (or, until it lands, Home with the camera behind her).
func play(fresh: bool) -> void:
	if not on:
		return
	on = false
	if cam != null and is_instance_valid(cam):
		cam.queue_free()
	cam = null
	for c in _ui_was:
		if is_instance_valid(c):
			(c as CanvasLayer).visible = _ui_was[c]
	_ui_was.clear()
	var place: Node = world.get("place")
	var d = place.get("dog") if place else null
	if d != null and d.has_method("set_mood"):
		d.call("set_mood", "pleased", 0.5, 1.0)
	var s := _story()
	if s != null:
		s.call("start_evening", fresh)
	elif place != null:
		world.call("_settle", place)
		for c in place.find_children("*", "Camera3D", true, false):
			if "front_w" in c:
				(c as Camera3D).make_current()
				break
