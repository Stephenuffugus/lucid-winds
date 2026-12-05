extends BBFriend
## The mole: a velvet mole with a pink star nose and big pink spade hands.
## Lives under the green; comes only where it lives. No visible eyes.
##
## Winning it (friend_step):
##   0 stranger: a fresh molehill on the green, earth twitching
##   1 nose to nose: she lies down at its hill (hello_kind() == "ask"); its nose pops out and sniffs hers
##   2 never dug: a whole day passes without her digging its hills (if she digs one it
##     sulks till next morning: a closed hill and a cross little puff, never a fail)
##   3 nose to nose again: best friend, a ring of daisies round its hill and a new hill by the kennel
## Its help: tunnels from hill to hill ("tunnel"); a hill it has opened is a door below.

# Every sound the mole makes, by the name sfx.gd plays. Rename here only.
const SOUNDS := {"snuffle": "mole_snuffle", "patter": "mole_earth_patter", "pop": "mole_pop"}

# Godot primitive detail: Vector2i(radial_segments, rings); a part's "seg" overrides.
const DETAIL := {"sphere": Vector2i(8, 4), "cylinder": Vector2i(4, 0)}

# Material slots (2 draw calls): 0 = dark velvet (a soft built-in sheen), 1 = pink skin.
const SLOTS := [
	{"color": Color(0.24, 0.23, 0.26), "rough": 0.95, "spec": 0.3, "sheen": 0.35},
	{"color": Color(0.95, 0.56, 0.64), "rough": 0.55, "spec": 0.5, "sheen": 0.0},
]

# The body, one row per primitive (read by tools/render_friends.py, keep one row per line).
# Same row format as crow.gd. Faces -Z, feet at y = 0.
# Triangles (Godot primitives at this detail): 712 (spheres 2*rs*(rings+1), cones rs*(2*rings+3)). See README for the count by part.
const PARTS := [
	{"name": "body", "shape": "sphere", "size": Vector3(0.21, 0.135, 0.31), "pos": Vector3(0.0, 0.075, 0.0), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(10, 6)},
	{"name": "snout", "shape": "sphere", "size": Vector3(0.085, 0.07, 0.14), "pos": Vector3(0.0, 0.078, -0.16), "rot": Vector3(-4, 0, 0), "mat": 0, "rig": "head", "seg": Vector2i(8, 3)},
	{"name": "nose", "shape": "sphere", "size": Vector3(0.036, 0.036, 0.02), "pos": Vector3(0.0, 0.08, -0.234), "rot": Vector3(0, 0, 0), "mat": 1, "rig": "nose", "seg": Vector2i(6, 3)},
	{"name": "ray_0", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(0.0, 0.11, -0.236), "rot": Vector3(0, 0, 0), "mat": 1, "rig": "nose"},
	{"name": "ray_45", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(-0.0212, 0.1012, -0.236), "rot": Vector3(0, 0, 45), "mat": 1, "rig": "nose"},
	{"name": "ray_90", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(-0.03, 0.08, -0.236), "rot": Vector3(0, 0, 90), "mat": 1, "rig": "nose"},
	{"name": "ray_135", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(-0.0212, 0.0588, -0.236), "rot": Vector3(0, 0, 135), "mat": 1, "rig": "nose"},
	{"name": "ray_180", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(0.0, 0.05, -0.236), "rot": Vector3(0, 0, 180), "mat": 1, "rig": "nose"},
	{"name": "ray_225", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(0.0212, 0.0588, -0.236), "rot": Vector3(0, 0, 225), "mat": 1, "rig": "nose"},
	{"name": "ray_270", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(0.03, 0.08, -0.236), "rot": Vector3(0, 0, 270), "mat": 1, "rig": "nose"},
	{"name": "ray_315", "shape": "cylinder", "top": 0.0, "size": Vector3(0.018, 0.034, 0.018), "pos": Vector3(0.0212, 0.1012, -0.236), "rot": Vector3(0, 0, 315), "mat": 1, "rig": "nose"},
	{"name": "arm_r", "shape": "sphere", "size": Vector3(0.06, 0.05, 0.07), "pos": Vector3(0.068, 0.058, -0.1), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "hand", "seg": Vector2i(6, 2)},
	{"name": "arm_l", "shape": "sphere", "size": Vector3(0.06, 0.05, 0.07), "pos": Vector3(-0.068, 0.058, -0.1), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "hand", "seg": Vector2i(6, 2)},
	{"name": "hand_r", "shape": "sphere", "size": Vector3(0.026, 0.095, 0.115), "pos": Vector3(0.1, 0.06, -0.12), "rot": Vector3(-20, -20, 0), "mat": 1, "rig": "hand"},
	{"name": "hand_l", "shape": "sphere", "size": Vector3(0.026, 0.095, 0.115), "pos": Vector3(-0.1, 0.06, -0.12), "rot": Vector3(-20, 20, 0), "mat": 1, "rig": "hand"},
	{"name": "claw_r1", "shape": "cylinder", "top": 0.0, "size": Vector3(0.014, 0.04, 0.014), "pos": Vector3(0.1254, 0.0596, -0.1898), "rot": Vector3(-110, -20, 0), "mat": 1, "rig": "hand", "col": Color(0.96, 0.92, 0.86)},
	{"name": "claw_r2", "shape": "cylinder", "top": 0.0, "size": Vector3(0.014, 0.04, 0.014), "pos": Vector3(0.1225, 0.0361, -0.1818), "rot": Vector3(-110, -20, 0), "mat": 1, "rig": "hand", "col": Color(0.96, 0.92, 0.86)},
	{"name": "claw_r3", "shape": "cylinder", "top": 0.0, "size": Vector3(0.014, 0.04, 0.014), "pos": Vector3(0.1196, 0.0126, -0.1738), "rot": Vector3(-110, -20, 0), "mat": 1, "rig": "hand", "col": Color(0.96, 0.92, 0.86)},
	{"name": "claw_l1", "shape": "cylinder", "top": 0.0, "size": Vector3(0.014, 0.04, 0.014), "pos": Vector3(-0.1254, 0.0596, -0.1898), "rot": Vector3(-110, 20, 0), "mat": 1, "rig": "hand", "col": Color(0.96, 0.92, 0.86)},
	{"name": "claw_l2", "shape": "cylinder", "top": 0.0, "size": Vector3(0.014, 0.04, 0.014), "pos": Vector3(-0.1225, 0.0361, -0.1818), "rot": Vector3(-110, 20, 0), "mat": 1, "rig": "hand", "col": Color(0.96, 0.92, 0.86)},
	{"name": "claw_l3", "shape": "cylinder", "top": 0.0, "size": Vector3(0.014, 0.04, 0.014), "pos": Vector3(-0.1196, 0.0126, -0.1738), "rot": Vector3(-110, 20, 0), "mat": 1, "rig": "hand", "col": Color(0.96, 0.92, 0.86)},
	{"name": "tail", "shape": "cylinder", "top": 0.0, "size": Vector3(0.022, 0.06, 0.022), "pos": Vector3(0.0, 0.07, 0.175), "rot": Vector3(100, 0, 0), "mat": 1},
	{"name": "foot_r", "shape": "sphere", "size": Vector3(0.045, 0.022, 0.075), "pos": Vector3(0.062, 0.016, 0.11), "rot": Vector3(-12, -25, 0), "mat": 1, "seg": Vector2i(4, 2)},
	{"name": "foot_l", "shape": "sphere", "size": Vector3(0.045, 0.022, 0.075), "pos": Vector3(-0.062, 0.016, 0.11), "rot": Vector3(-12, 25, 0), "mat": 1, "seg": Vector2i(4, 2)},
]

# Blend shapes (no extra draw calls): head turn, nose sniff (the star flares), digging hands; look_l / look_r for the life layer.
const RIG := {
	"tilt": {"groups": ["head", "nose"], "pivot": Vector3(0.0, 0.08, -0.1), "rot": Vector3(0, 16, 14)},
	"sniff": {"groups": ["nose"], "pivot": Vector3(0.0, 0.08, -0.236), "scale": Vector3(1.3, 1.3, 1.0), "move": Vector3(0.0, 0.006, -0.01)},
	"dig": {"groups": ["hand"], "pivot": Vector3(0.07, 0.07, -0.09), "rot": Vector3(-50, 0, 0), "mirror": true},
	# Life layer (game/friends/life/friend_life.gd): snout turn left / right for the look-at.
	"look_l": {"groups": ["head", "nose"], "pivot": Vector3(0.0, 0.08, -0.09), "rot": Vector3(0, 32, 0)},
	"look_r": {"groups": ["head", "nose"], "pivot": Vector3(0.0, 0.08, -0.09), "rot": Vector3(0, -32, 0)},
}

# It stays on the green: Marker3D "mole_home", "mole_hill_2", "mole_hill_3" (group friend_spot).
const DAY_SPOTS := {"morning": "home", "midday": "home", "evening": "home", "night": "home"}
const HILLS := ["home", "hill_2", "hill_3"]
const KENNEL_HILL := "kennel_hill"   # spot TOWN places by the kennel for its best-friend gift

const HOME_RANGE := 30.0     # it only tunnels this far from its home hill (the green)
const HELP_REACH := 8.0
const NOSE_TO_NOSE := 1.6
const SHY_NEAR := 1.0        # a stranger dives if she comes this near
const UNDER_DEPTH := -0.3
const PEEK_DEPTH := -0.1
const EARTH := Color(0.33, 0.23, 0.15)

var _mood := "under"   # under | peek | out
var _hill_key := "home"
var _act_clock := 4.0
var _sulking := false
var _dug_since_step := false
var _taught: Array[String] = []
var _depth := UNDER_DEPTH
var _dig := 0.0
var _sniff_t := 0.0


func kind() -> String:
	return "mole"

func _parts() -> Array:
	return PARTS

func _slots() -> Array:
	return SLOTS

func _detail() -> Dictionary:
	return DETAIL

func _rig() -> Dictionary:
	return RIG

func _sound_names() -> Dictionary:
	return SOUNDS

func _day_spots() -> Dictionary:
	return DAY_SPOTS

func _help_kinds() -> PackedStringArray:
	return PackedStringArray(["tunnel"])

func _help_reach() -> float:
	return HELP_REACH

func _awake_here() -> bool:
	return not _sulking

## Only where it lives: hills within HOME_RANGE of its home on the green.
func _can_reach_target(target: Node3D) -> bool:
	return target.global_position.distance_to(_home) <= HOME_RANGE

func hello_kind() -> String:
	return "ask"

func _friend_ready() -> void:
	_visual.position.y = UNDER_DEPTH

## The hills it opened for her (each is a door below; TOWN may read this).
func taught_hills() -> Array:
	return _taught.duplicate()


# ------------------------------------------------------------------ BRAIN ---

func _tick(delta: float) -> void:
	# Rise and sink to the mood's depth; peeking tips the nose up.
	var goal := UNDER_DEPTH
	if _mood == "peek":
		goal = PEEK_DEPTH
	elif _mood == "out":
		goal = 0.0
	_depth = lerpf(_depth, goal, 1.0 - exp(-8.0 * delta))
	_visual.position.y = _depth
	_visual.rotation.x = lerpf(_visual.rotation.x, 0.45 if _mood == "peek" else 0.0, 1.0 - exp(-8.0 * delta))
	_visual.visible = not _hidden and _depth > UNDER_DEPTH + 0.03

	_sniff_t = maxf(_sniff_t - delta, 0.0)
	set_shape("sniff", (0.5 + 0.5 * sin(_t * 18.0)) * minf(_sniff_t, 1.0))
	set_shape("dig", _dig)
	if _busy:
		return
	if _sulking:
		_mood = "under"
		return

	var dog := dog_node()
	if dog != null and _mood != "under" and not is_moving():
		face_point(dog.global_position, delta, 2.0)
		if _step == 0 and dog_flat_distance(global_position) < SHY_NEAR:
			new_routine()
			_go_under()
			_act_clock = 6.0
			return

	_act_clock -= delta
	if _act_clock > 0.0:
		return
	match _part:
		"night", "morning":
			# Busiest: pops up at one hill after another.
			_act_clock = randf_range(8.0, 15.0)
			_wander()
		"evening":
			_act_clock = randf_range(6.0, 12.0)
			_peek_a_while()
		_:
			# Midday: only the hills twitch, if she is about.
			_act_clock = randf_range(3.0, 6.0)
			_mood = "under"
			if dog != null and dog_flat_distance(global_position) < 8.0:
				_twitch_hill()

func _hill_keys() -> Array:
	var keys: Array = HILLS.duplicate()
	if _step >= STEP_BEST:
		keys.append(KENNEL_HILL)
	return keys

func _hill_pos(key: String) -> Vector3:
	var h := find_spot(key)
	if h == null:
		return _home if key == "home" else global_position
	return h.global_position

func _wander() -> void:
	var id := new_routine()
	var keys := _hill_keys()
	var key := str(keys[randi() % keys.size()])
	_go_under()
	await get_tree().create_timer(0.4).timeout
	if not routine_alive(id):
		return
	var p := _hill_pos(key)
	if p.distance_to(global_position) > 0.2:
		play_sound("patter", 0.9)
		move_to(p, "burrow")
		await arrived
		if not routine_alive(id):
			return
	_hill_key = key
	_pop_up("out")
	_sniff_t = 1.5
	await get_tree().create_timer(randf_range(3.5, 6.0)).timeout
	if not routine_alive(id):
		return
	_go_under()

func _peek_a_while() -> void:
	var id := new_routine()
	_pop_up("peek")
	_sniff_t = 1.0
	await get_tree().create_timer(randf_range(2.0, 3.5)).timeout
	if routine_alive(id):
		_go_under()

func _pop_up(mood: String) -> void:
	if _mood == "under":
		play_sound("pop")
		puff(global_position, EARTH)
	_mood = mood
	_twitch_hill()

func _go_under() -> void:
	if _mood != "under":
		play_sound("patter")
	_mood = "under"

func _twitch_hill() -> void:
	var h := find_spot(_hill_key)
	if h != null and h.has_method("twitch"):
		h.call("twitch")


# ------------------------------------------------------- WINNING IT OVER ---

## Nose to nose: DOG calls this when she lies down at its hill (paw button).
func on_hello(_dog: Node) -> void:
	var at := _hill_pos(_hill_key)
	if dog_flat_distance(at) > NOSE_TO_NOSE or _busy:
		return
	new_routine()
	if _sulking:
		puff(at, EARTH)   # a cross little puff
		play_sound("snuffle", 0.75)
		return
	var dog := dog_node()
	_pop_up("peek")
	if dog != null:
		face_point(dog.global_position, 1.0, 50.0)
	_sniff_t = 2.0
	play_sound("snuffle")
	_act_clock = 4.0
	if _step == 0:
		_dug_since_step = false
		set_step(1)
	elif _step == 2:
		set_step(3)

func _hook_dog(dog: Node3D) -> void:
	if dog.has_signal("dug") and not dog.is_connected("dug", _on_dog_dug):
		dog.connect("dug", _on_dog_dug)

func _on_dog_dug(p: Vector3) -> void:
	for key in _hill_keys():
		var h := find_spot(str(key))
		if h != null and h.global_position.distance_to(p) < 0.9:
			on_hill_dug(h)
			return

## She dug one of its hills (DOG or TOWN may call this directly, guarded).
func on_hill_dug(_hill: Node) -> void:
	new_routine()
	_sulking = true
	_dug_since_step = true
	_go_under()
	puff(_hill_pos(_hill_key), EARTH)
	play_sound("snuffle", 0.7)
	_set_hills_closed(true)

func _set_hills_closed(closed: bool) -> void:
	for key in _hill_keys():
		var h := find_spot(str(key))
		if h != null and h.has_method("set_closed"):
			h.call("set_closed", closed)

func _on_part_changed(_was: String, _fade_seconds: float) -> void:
	if _part == "morning":
		# A new day: the sulk ends; a whole clean day since step 1 wins step 2.
		var clean := not _dug_since_step
		_dug_since_step = false
		if _sulking:
			_sulking = false
			_set_hills_closed(false)
		elif _step == 1 and clean:
			set_step(2)
	new_routine()
	_go_under()
	_act_clock = randf_range(1.0, 3.0)

func _on_step(step_now: int) -> void:
	play_sound("snuffle", 1.1 + 0.05 * float(step_now))
	if step_now == STEP_BEST:
		leave_keepsake("daisies", "home")
		leave_keepsake("hill", KENNEL_HILL)


# ------------------------------------------------------------------- HELP ---

func _do_help(target: Node3D) -> void:
	new_routine()
	_go_under()
	await get_tree().create_timer(0.3).timeout
	play_sound("patter")
	move_to(target.global_position, "burrow")
	await arrived
	if not is_instance_valid(target):
		return
	_hill_key = String(target.name)
	_pop_up("out")
	for i in 3:
		_dig = 1.0   # scoops the hill open
		play_sound("patter", 1.0 + 0.1 * float(i))
		await get_tree().create_timer(0.25).timeout
		_dig = 0.2
		await get_tree().create_timer(0.15).timeout
	_dig = 0.0
	_sniff_t = 1.2
	if not _taught.has(_hill_key):
		_taught.append(_hill_key)

func _after_help(_target: Node3D) -> void:
	_act_clock = 3.0   # stays up by the opened hill a moment, then goes about its day


# ------------------------------------------------------------------- SAVE ---

func _save_extra(d: Dictionary) -> void:
	d["sulking"] = _sulking
	d["dug_since_step"] = _dug_since_step
	d["taught"] = _taught.duplicate()

func _load_extra(d: Dictionary) -> void:
	_sulking = bool(d.get("sulking", false))
	_dug_since_step = bool(d.get("dug_since_step", false))
	_taught.clear()
	var list: Array = d.get("taught", [])
	for k in list:
		_taught.append(str(k))
