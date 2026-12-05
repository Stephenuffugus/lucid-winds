extends Node
## Biscuit Bandit step 11: the friends' director.
##
## Hears the dog's Bark (DOG's signal barked(position: Vector3) on the node in
## group player_dog), lets every friend hear it (the crow's wings flick), picks
## the nearest friend that can_help_at the Bark, sends it to the best target,
## and asks STORY (group story) to show its face. Every cross-lane call is
## guarded with has_method / has_signal. No autoload: put one Friends node in
## the main scene; it finds the dog itself, even if the dog arrives later.

signal friend_sent(friend_kind: String, target: Node)

const LOOK_FOR_DOG_SECONDS := 0.5

var _dog: Node = null
var _look_clock := 0.0


func _ready() -> void:
	add_to_group("friends_director")

func _process(delta: float) -> void:
	# Only runs until the dog is found (and again if it leaves the tree).
	_look_clock -= delta
	if _look_clock > 0.0:
		return
	_look_clock = LOOK_FOR_DOG_SECONDS
	_hook_dog()

func _hook_dog() -> void:
	var dog := get_tree().get_first_node_in_group("player_dog")
	if dog == null:
		return
	_dog = dog
	if dog.has_signal("barked") and not dog.is_connected("barked", _on_barked):
		dog.connect("barked", _on_barked)
	if not dog.tree_exiting.is_connected(_on_dog_gone):
		dog.tree_exiting.connect(_on_dog_gone)
	set_process(false)

func _on_dog_gone() -> void:
	_dog = null
	set_process(true)


## Every friend in the scene (group friend).
func friends() -> Array[Node]:
	return get_tree().get_nodes_in_group("friend")

## The friend of a kind ("crow", "mole", "otter"), or null.
func friend_of_kind(friend_kind: String) -> Node:
	for f in friends():
		if f.has_method("kind") and str(f.call("kind")) == friend_kind:
			return f
	return null

## The nearest friend that can help at p, or null.
func pick_helper(p: Vector3) -> Node3D:
	var best: Node3D = null
	var best_d := INF
	for f in friends():
		var n := f as Node3D
		if n == null or not n.has_method("can_help_at"):
			continue
		if not bool(n.call("can_help_at", p)):
			continue
		var d := n.global_position.distance_to(p)
		if d < best_d:
			best = n
			best_d = d
	return best

func _on_barked(position: Vector3) -> void:
	for f in friends():
		if f.has_method("heard_bark"):
			f.call("heard_bark", position)
	call_for_help(position)

## Send the best friend to help at p. Returns the friend sent, or null.
## Also handy for tests and for STORY's scripted moments.
func call_for_help(p: Vector3) -> Node3D:
	var helper := pick_helper(p)
	if helper == null:
		return null
	var target: Node = null
	if helper.has_method("best_target_for"):
		target = helper.call("best_target_for", p)
	if target == null:
		return null
	var friend_kind := str(helper.call("kind")) if helper.has_method("kind") else "friend"
	if helper.has_signal("help_done") and not helper.is_connected("help_done", _on_help_done):
		helper.connect("help_done", _on_help_done)
	if helper.has_method("help"):
		helper.call("help", target)
	_story("show_friend_face", friend_kind)
	friend_sent.emit(friend_kind, target)
	return helper

func _on_help_done(friend_kind: String, _target: Node) -> void:
	_story("hide_friend_face", friend_kind)

func _story(method: String, friend_kind: String) -> void:
	var story := get_tree().get_first_node_in_group("story")
	if story != null and story.has_method(method):
		story.call(method, friend_kind)

## A summary for rule tests and the debug drawer: kind -> step.
func steps() -> Dictionary:
	var d := {}
	for f in friends():
		if f.has_method("kind") and f.has_method("friend_step"):
			d[str(f.call("kind"))] = int(f.call("friend_step"))
	return d
