extends Node
## The phone build's start scene (WORLD lane). It puts ONE place at a time into the tree as the
## current scene, exactly as that place runs on its own, and stays alive beside it at the root
## (like an autoload, with no change to project.godot). The page's drawer talks to it through
## the bridge: "world" (what there is), "world_go" (change place). Each place keeps its own dog,
## camera and controls; changing place removes the old one from the tree first, so two places
## never share a physics frame.

const PLACES := [
	{"id": "street", "name": "Street", "scene": "res://street/street.tscn"},
	{"id": "kitchen", "name": "Kitchen", "scene": "res://main.tscn"},
	{"id": "garden", "name": "Garden", "scene": "res://snout/garden.tscn"},
]

var places: Array = []          # the PLACES whose scene is in this build
var current := ""
var place: Node = null
var last_switch_ms := 0.0
var switches: Array = []        # [id, ms, built] for every change, the first one included
var builds := {}                # id -> ms its first build took
var _packed := {}
var _built := {}            # id -> the place, kept out of the tree while another is in view

func _ready() -> void:
	name = "World"
	for p in PLACES:
		if ResourceLoader.exists(p["scene"]):
			places.append(p)
	Bridge.handle("world", func(_a): return info())
	Bridge.handle("world_go", func(a): return go(str(a)))
	Bridge.handle("world_set", func(a): return choose(a))
	var start: String = places[0]["id"] if places.size() > 0 else ""
	var prebuild := true
	if OS.has_feature("web"):
		var q := str(JavaScriptBridge.eval("location.search", true))
		var m := RegEx.create_from_string("place=([a-z]+)").search(q)
		if m and _find(m.get_string(1)).size() > 0:
			start = m.get_string(1)
		prebuild = q.find("prebuild=0") < 0
	else:
		for a in OS.get_cmdline_user_args():
			if a.begins_with("--place="):
				start = a.substr(8)
			elif a == "--no-prebuild":
				prebuild = false
			elif a.begins_with("--tour="):    # headless measure: change place every second
				_tour.call_deferred(a.substr(7).split(","))
	if start != "":
		_start.call_deferred(start, prebuild)

## Build every place once, before the first frame (under the page's "Starting the game"), each
## put in and taken straight out of the tree in the same moment, so no two places ever share a
## physics step. Then every change of place is a swap that takes a few milliseconds.
func _start(start: String, all: bool) -> void:
	if all:
		for p in places:
			if p["id"] == start:
				continue
			var t0 := Time.get_ticks_usec()
			var node: Node = (load(p["scene"]) as PackedScene).instantiate()
			get_tree().root.add_child(node)
			get_tree().root.remove_child(node)
			_built[p["id"]] = node
			builds[p["id"]] = snappedf((Time.get_ticks_usec() - t0) / 1000.0, 0.1)
	_switch(start)
	builds[start] = snappedf(last_switch_ms, 0.1)

func info() -> Dictionary:
	return {"places": places.map(func(p): return {"id": p["id"], "name": p["name"]}),
		"current": current, "switch_ms": snappedf(last_switch_ms, 0.1), "switches": switches, "builds": builds,
		"choices": choices()}

## Other choices the drawer shows (none yet): [{id, name, current, options: [{id, name}]}].
func choices() -> Array:
	return []

func choose(_a) -> Dictionary:
	return {"error": "no choices in this build"}

func go(id: String) -> Dictionary:
	if _find(id).is_empty():
		return {"error": "no place " + id}
	if id != current:
		_switch.call_deferred(id)
	return {"ok": true, "going": id}

func _tour(ids: PackedStringArray) -> void:
	for id in ids:
		await get_tree().create_timer(1.0).timeout
		var t0 := Time.get_ticks_usec()
		_switch(id)
		await get_tree().process_frame
		print("world: %s first frame after %.1f ms" % [id, (Time.get_ticks_usec() - t0) / 1000.0])

func _find(id: String) -> Dictionary:
	for p in places:
		if p["id"] == id:
			return p
	return {}

func _switch(id: String) -> void:
	var p := _find(id)
	if p.is_empty():
		return
	var t0 := Time.get_ticks_usec()
	var tree := get_tree()
	var root := tree.root
	var old := tree.current_scene
	if old != null and old != self:
		root.remove_child(old)       # out of the tree now: its bodies leave the physics space at once
		_built[current] = old         # kept, not freed: coming back takes no time and finds it as it was
	var t1 := t0
	var node: Node = _built.get(id)
	var fresh := node == null or not is_instance_valid(node)
	if fresh:
		if not _packed.has(id):
			_packed[id] = load(p["scene"])
		t1 = Time.get_ticks_usec()
		node = (_packed[id] as PackedScene).instantiate()
		_built[id] = node
	root.add_child(node)
	tree.current_scene = node
	place = node
	current = id
	if not fresh:
		# the bridge answers for the place in view again (each place registers in _bridge)
		if node.has_method("_bridge"):
			node.call("_bridge")
		var cams := node.find_children("*", "Camera3D", true, false)
		for c in cams:
			if (c as Camera3D).current:
				(c as Camera3D).make_current()
				break
	last_switch_ms = (Time.get_ticks_usec() - t0) / 1000.0
	switches.append([id, snappedf(last_switch_ms, 0.1), fresh])
	print("world: %s in %.1f ms (%s, load %.1f ms), camera %s" % [id, last_switch_ms, "built" if fresh else "kept",
		(t1 - t0) / 1000.0, str(get_viewport().get_camera_3d().get_path()) if get_viewport().get_camera_3d() else "none"])
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.bbPlace = '%s'; if (window.bbOnPlace) window.bbOnPlace('%s');" % [id, id], true)

func _exit_tree() -> void:
	for k in _built:
		var n = _built[k]
		if is_instance_valid(n) and n.get_parent() == null:
			n.queue_free()
