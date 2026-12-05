extends BBFriend
## The otter: a sleek brown otter with a pale chin. Lives in the new brook in
## the lock-up yard; comes only where it lives. On land it humps along; in the
## water it rolls on its back.
##
## Winning it (friend_step):
##   0 stranger: it slips into the water when she comes near
##   1 splash games: she jumps into the shallows as it surfaces, three good splashes in a row
##   2 its mud slide: she slides down the bank after it
##   3 rode its wake: she follows its swim through the brick tunnel; best friend, a smooth
##     stone on her kennel roof, and it waits at the bank when she comes
## Its help: dives and swims ("swim"); she can ride its wake through the tunnel.

# Every sound the otter makes, by the name sfx.gd plays. Rename here only.
const SOUNDS := {"chirp": "otter_chirp", "splash": "otter_splash", "slide": "otter_slide"}

# Godot primitive detail: Vector2i(radial_segments, rings); a part's "seg" overrides.
const DETAIL := {"sphere": Vector2i(8, 4), "capsule": Vector2i(10, 3), "cylinder": Vector2i(10, 1)}

# Material slots (2 draw calls): 0 = sleek brown fur (wet sheen), 1 = pale chin, throat, whiskers.
const SLOTS := [
	{"color": Color(0.36, 0.24, 0.15), "rough": 0.5, "spec": 0.6, "sheen": 0.12},
	{"color": Color(0.86, 0.77, 0.62), "rough": 0.75, "spec": 0.4, "sheen": 0.0},
]

# The body, one row per primitive (read by tools/render_friends.py, keep one row per line).
# Same row format as crow.gd. Faces -Z, feet at y = 0.
# Triangles (Godot primitives at this detail): 1,120 (capsule 6*rs*(rings+1), spheres 2*rs*(rings+1)). See README for the count by part.
const PARTS := [
	{"name": "body", "shape": "capsule", "size": Vector3(0.25, 0.6, 0.22), "pos": Vector3(0.0, 0.175, 0.05), "rot": Vector3(94, 0, 0), "mat": 0},
	{"name": "neck", "shape": "sphere", "size": Vector3(0.19, 0.18, 0.2), "pos": Vector3(0.0, 0.215, -0.26), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(6, 3)},
	{"name": "head", "shape": "sphere", "size": Vector3(0.18, 0.145, 0.18), "pos": Vector3(0.0, 0.258, -0.375), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "head", "seg": Vector2i(10, 4)},
	{"name": "muzzle", "shape": "sphere", "size": Vector3(0.125, 0.085, 0.10), "pos": Vector3(0.0, 0.235, -0.455), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "head"},
	{"name": "nose", "shape": "sphere", "size": Vector3(0.044, 0.03, 0.03), "pos": Vector3(0.0, 0.258, -0.503), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "head", "seg": Vector2i(6, 2), "col": Color(0.07, 0.05, 0.04)},
	{"name": "chin", "shape": "sphere", "size": Vector3(0.125, 0.06, 0.15), "pos": Vector3(0.0, 0.198, -0.44), "rot": Vector3(0, 0, 0), "mat": 1, "rig": "head", "seg": Vector2i(8, 3)},
	{"name": "throat", "shape": "sphere", "size": Vector3(0.15, 0.11, 0.22), "pos": Vector3(0.0, 0.158, -0.31), "rot": Vector3(-8, 0, 0), "mat": 1, "seg": Vector2i(8, 3)},
	{"name": "eye_r", "shape": "sphere", "size": Vector3(0.03, 0.03, 0.03), "pos": Vector3(0.056, 0.288, -0.44), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "eye", "seg": Vector2i(6, 3), "col": Color(0.02, 0.02, 0.02)},
	{"name": "eye_l", "shape": "sphere", "size": Vector3(0.03, 0.03, 0.03), "pos": Vector3(-0.056, 0.288, -0.44), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "eye", "seg": Vector2i(6, 3), "col": Color(0.02, 0.02, 0.02)},
	{"name": "glint_r", "shape": "sphere", "size": Vector3(0.01, 0.01, 0.01), "pos": Vector3(0.065, 0.296, -0.452), "rot": Vector3(0, 0, 0), "mat": 1, "rig": "eye", "seg": Vector2i(4, 1), "col": Color(1.0, 1.0, 1.0)},
	{"name": "glint_l", "shape": "sphere", "size": Vector3(0.01, 0.01, 0.01), "pos": Vector3(-0.065, 0.296, -0.452), "rot": Vector3(0, 0, 0), "mat": 1, "rig": "eye", "seg": Vector2i(4, 1), "col": Color(1.0, 1.0, 1.0)},
	{"name": "ear_r", "shape": "sphere", "size": Vector3(0.045, 0.045, 0.022), "pos": Vector3(0.076, 0.315, -0.35), "rot": Vector3(0, -20, 0), "mat": 0, "rig": "ear", "seg": Vector2i(4, 2)},
	{"name": "ear_l", "shape": "sphere", "size": Vector3(0.045, 0.045, 0.022), "pos": Vector3(-0.076, 0.315, -0.35), "rot": Vector3(0, 20, 0), "mat": 0, "rig": "ear", "seg": Vector2i(4, 2)},
	{"name": "whisker_r1", "shape": "box", "size": Vector3(0.12, 0.004, 0.004), "pos": Vector3(0.075, 0.244, -0.475), "rot": Vector3(0, -15, 8), "mat": 1, "rig": "whisker", "col": Color(0.93, 0.91, 0.86)},
	{"name": "whisker_r2", "shape": "box", "size": Vector3(0.12, 0.004, 0.004), "pos": Vector3(0.075, 0.236, -0.475), "rot": Vector3(0, -22, 0), "mat": 1, "rig": "whisker", "col": Color(0.93, 0.91, 0.86)},
	{"name": "whisker_r3", "shape": "box", "size": Vector3(0.12, 0.004, 0.004), "pos": Vector3(0.075, 0.228, -0.47), "rot": Vector3(0, -28, -8), "mat": 1, "rig": "whisker", "col": Color(0.93, 0.91, 0.86)},
	{"name": "whisker_l1", "shape": "box", "size": Vector3(0.12, 0.004, 0.004), "pos": Vector3(-0.075, 0.244, -0.475), "rot": Vector3(0, 15, -8), "mat": 1, "rig": "whisker", "col": Color(0.93, 0.91, 0.86)},
	{"name": "whisker_l2", "shape": "box", "size": Vector3(0.12, 0.004, 0.004), "pos": Vector3(-0.075, 0.236, -0.475), "rot": Vector3(0, 22, 0), "mat": 1, "rig": "whisker", "col": Color(0.93, 0.91, 0.86)},
	{"name": "whisker_l3", "shape": "box", "size": Vector3(0.12, 0.004, 0.004), "pos": Vector3(-0.075, 0.228, -0.47), "rot": Vector3(0, 28, 8), "mat": 1, "rig": "whisker", "col": Color(0.93, 0.91, 0.86)},
	{"name": "leg_fr", "shape": "sphere", "size": Vector3(0.07, 0.13, 0.08), "pos": Vector3(0.085, 0.065, -0.2), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(6, 2)},
	{"name": "leg_fl", "shape": "sphere", "size": Vector3(0.07, 0.13, 0.08), "pos": Vector3(-0.085, 0.065, -0.2), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(6, 2)},
	{"name": "leg_hr", "shape": "sphere", "size": Vector3(0.085, 0.13, 0.12), "pos": Vector3(0.095, 0.065, 0.24), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(6, 2)},
	{"name": "leg_hl", "shape": "sphere", "size": Vector3(0.085, 0.13, 0.12), "pos": Vector3(-0.095, 0.065, 0.24), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(6, 2)},
	{"name": "tail_root", "shape": "sphere", "size": Vector3(0.14, 0.1, 0.17), "pos": Vector3(0.0, 0.14, 0.36), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "tail", "seg": Vector2i(6, 2)},
	{"name": "tail", "shape": "cylinder", "top": 0.3, "bottom": 1.0, "size": Vector3(0.16, 0.36, 0.06), "pos": Vector3(0.0, 0.11, 0.53), "rot": Vector3(95, 0, 0), "mat": 0, "rig": "tail"},
]

# Blend shapes (no extra draw calls): head tilt, blink, tail lift; look_l / look_r / ears / whisk for the life layer.
const RIG := {
	"tilt": {"groups": ["head", "eye", "ear", "whisker"], "pivot": Vector3(0.0, 0.23, -0.3), "rot": Vector3(8, 18, 16)},
	"blink": {"groups": ["eye"], "self_pivot": true, "scale": Vector3(1.0, 0.12, 1.0)},
	"tail": {"groups": ["tail"], "pivot": Vector3(0.0, 0.14, 0.34), "rot": Vector3(-22, 0, 0)},
	# Life layer (game/friends/life/friend_life.gd): head turn for the look-at, ears and whiskers that lag.
	"look_l": {"groups": ["head", "eye", "ear", "whisker"], "pivot": Vector3(0.0, 0.23, -0.3), "rot": Vector3(0, 35, 0)},
	"look_r": {"groups": ["head", "eye", "ear", "whisker"], "pivot": Vector3(0.0, 0.23, -0.3), "rot": Vector3(0, -35, 0)},
	"ears": {"groups": ["ear"], "self_pivot": true, "rot": Vector3(50, 0, 0)},
	"whisk": {"groups": ["whisker"], "pivot": Vector3(0.0, 0.24, -0.46), "rot": Vector3(0, -30, 14), "mirror": true},
}

# Where it is by part of day: Marker3D "otter_<spot>" in group friend_spot.
# "brook" is a point ON the water surface; "bank" is its sunny spot; night: not seen.
const DAY_SPOTS := {"morning": "brook", "midday": "bank", "evening": "brook", "night": ""}
const SURFACE_KEYS := ["brook", "brook_2", "brook_3"]

const HELP_REACH := 10.0
const SHY_NEAR := 4.0          # a stranger slips away if she comes this near
const SPLASH_NEAR := 2.5       # her jump counts if she lands this near it...
const SURFACE_WINDOW := 1.5    # ...within this long after it surfaces
const SPLASHES_TO_WIN := 3
const SLIDE_WAIT := 8.0        # waits this long at the top of its slide for her
const SLIDE_FOLLOW := 5.0      # she must reach the bottom this soon after it
const SWIM_DEPTH := -0.12
const BODY_AXIS_Y := 0.17      # it rolls about its own body line, not its feet
const WATER := Color(0.78, 0.86, 0.9)
const MUD := Color(0.36, 0.27, 0.18)

var _mood := "swim"   # swim | under | bank | sleep
var _streak := 0
var _window := 0.0
var _scored := false
var _dog_floor := 0.0
var _jump_flag := false
var _has_jump_signal := false
var _slide_watch := 0.0
var _roll := 0.0
var _roll_goal := 0.0
var _roll_clock := 6.0
var _game_clock := 3.0
var _chirp_clock := 0.0
var _was_asleep := false


func kind() -> String:
	return "otter"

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
	return PackedStringArray(["swim"])

func _help_reach() -> float:
	return HELP_REACH

func _awake_here() -> bool:
	return not _hidden and _part != "night"

func _hook_dog(dog: Node3D) -> void:
	_dog_floor = dog.global_position.y
	if dog.has_signal("jumped") and not dog.is_connected("jumped", _on_dog_jumped):
		dog.connect("jumped", _on_dog_jumped)
		_has_jump_signal = true

func _on_dog_jumped(_a: Variant = null, _b: Variant = null) -> void:
	_jump_flag = true


# ------------------------------------------------------------------ BRAIN ---

func _tick(delta: float) -> void:
	_pose(delta)
	_track_dog_jump(delta)
	_chirp_clock -= delta
	if _window > 0.0:
		_window -= delta
		if _jump_flag and dog_flat_distance(global_position) <= SPLASH_NEAR and not _scored:
			_good_splash()
		elif _window <= 0.0 and not _scored:
			_streak = 0   # missed one: the run of splashes starts again
	_jump_flag = false
	if _busy or _hidden:
		return
	if _slide_watch > 0.0:
		_slide_watch -= delta
		var bottom := find_spot("slide_bottom")
		if bottom != null and dog_flat_distance(bottom.global_position) < 1.5:
			_slide_watch = 0.0
			set_step(2)

	var dog := dog_node()
	if dog == null:
		return
	var near := dog_flat_distance(global_position)
	if _mood != "under" and not is_moving() and near < 10.0:
		face_point(dog.global_position, delta, 3.0)
	if _step == 0:
		if near < SHY_NEAR and (_mood == "swim" or _mood == "bank" or _mood == "sleep"):
			_slip_away()
		return
	# Friends from here on: not shy.
	if _mood == "sleep" and near < 2.0:
		_mood = "bank"
		play_sound("chirp")
	elif _mood != "under" and near < 3.0 and _chirp_clock <= 0.0:
		_chirp_clock = 8.0
		play_sound("chirp")
	_game_clock -= delta
	if _game_clock > 0.0:
		return
	_game_clock = 4.0
	if _step == 1:
		var top := find_spot("slide_top")
		if top != null and dog_flat_distance(top.global_position) < 7.0 and _mood != "under":
			_slide_game()
	elif _step >= STEP_BEST and _part != "midday":
		_wait_at_bank()

## Body pose by mood: half under in water, humping on land, rolling on its back.
func _pose(delta: float) -> void:
	var y_goal := 0.0
	var pitch := 0.0
	if _mood == "swim":
		y_goal = SWIM_DEPTH + 0.015 * sin(_t * 2.2)
	elif _mood == "under":
		y_goal = -0.5
	elif _mood == "sleep":
		y_goal = -0.02
	if _move_mode == "walk":
		pitch = 0.12 * sin(_t * 9.0)
		y_goal += 0.025 * absf(sin(_t * 9.0))
	elif _move_mode == "slide":
		pitch = -0.25

	_roll_clock -= delta
	if _mood == "swim" and _roll_clock <= 0.0 and not is_moving():
		_roll_clock = randf_range(4.0, 9.0)
		_roll_goal = PI if _roll_goal == 0.0 else 0.0
	if _mood != "swim" and not _busy:
		_roll_goal = 0.0
	_roll = lerpf(_roll, _roll_goal, 1.0 - exp(-2.5 * delta))

	var y := lerpf(_visual.position.y - BODY_AXIS_Y * (1.0 - cos(_roll)), y_goal, 1.0 - exp(-6.0 * delta))
	_visual.position = Vector3(BODY_AXIS_Y * sin(_roll), y + BODY_AXIS_Y * (1.0 - cos(_roll)), 0.0)
	_visual.rotation = Vector3(lerpf(_visual.rotation.x, pitch, 1.0 - exp(-8.0 * delta)), 0.0, _roll)
	_visual.visible = not _hidden and _mood != "under"

	set_shape("tail", 0.5 + 0.5 * sin(_t * (6.0 if is_moving() else 1.3)))
	var asleep := _mood == "sleep"
	idle_blink = not asleep
	idle_tilt = not asleep
	if asleep:
		set_shape("blink", 1.0)
		_was_asleep = true
	elif _was_asleep:
		_was_asleep = false
		set_shape("blink", 0.0)

## Her jump: the dog's jumped signal if it has one, else a rise above her floor.
func _track_dog_jump(delta: float) -> void:
	if _has_jump_signal:
		return
	var dog := dog_node()
	if dog == null:
		return
	var y := dog.global_position.y
	_dog_floor = minf(_dog_floor + delta * 0.4, y)
	if y - _dog_floor > 0.22:
		_jump_flag = true


# Step 0 -> 1: it slips under and surfaces again; she splashes in as it comes up.
func _slip_away() -> void:
	var id := new_routine()
	if _mood != "swim":
		var water := _water_point(global_position)
		_mood = "bank"
		move_to(water, "walk")
		await arrived
		if not routine_alive(id):
			return
	play_sound("splash")
	puff(global_position, WATER)
	_mood = "under"
	await get_tree().create_timer(randf_range(2.0, 4.0)).timeout
	if not routine_alive(id):
		return
	teleport(_surface_point_away())
	_mood = "swim"
	play_sound("splash", 1.2)
	_window = SURFACE_WINDOW
	_scored = false
	await get_tree().create_timer(SURFACE_WINDOW + 0.8).timeout
	if not routine_alive(id):
		return
	if _step == 0 and dog_flat_distance(global_position) < SHY_NEAR * 1.5:
		_slip_away()   # the game goes on while she plays by the water

func _good_splash() -> void:
	_scored = true
	_window = 0.0
	_streak += 1
	play_sound("splash")
	play_sound("chirp", 1.0 + 0.08 * float(_streak))
	var dog := dog_node()
	if dog != null:
		puff(dog.global_position, WATER)
	if _streak >= SPLASHES_TO_WIN:
		_streak = 0
		new_routine()
		set_step(1)

## Where it comes up: the brook spot farthest from her (or a point near the brook).
func _surface_point_away() -> Vector3:
	var best := global_position
	var best_d := -1.0
	for key in SURFACE_KEYS:
		var s := find_spot(str(key))
		if s == null:
			continue
		var d := dog_flat_distance(s.global_position)
		if d > best_d:
			best = s.global_position
			best_d = d
	if best_d < 0.0:
		var a := randf() * TAU
		best = global_position + Vector3(cos(a), 0.0, sin(a)) * 2.0
	return best

func _water_point(from: Vector3) -> Vector3:
	var s := find_spot("brook")
	return from if s == null else s.global_position


# Step 1 -> 2: it slides down the mud bank; she slides after it.
func _slide_game() -> void:
	var id := new_routine()
	var top := find_spot("slide_top")
	var bottom := find_spot("slide_bottom")
	if top == null or bottom == null:
		return
	_mood = "bank"
	move_to(top.global_position, "walk")
	await arrived
	if not routine_alive(id):
		return
	var waited := 0.0
	while dog_flat_distance(top.global_position) > 2.5 and waited < SLIDE_WAIT:
		await get_tree().create_timer(0.25).timeout
		if not routine_alive(id):
			return
		waited += 0.25
	if waited >= SLIDE_WAIT:
		_go_to_water(id)
		return
	play_sound("chirp", 1.15)
	play_sound("slide")
	move_to(bottom.global_position, "slide")
	await arrived
	if not routine_alive(id):
		return
	play_sound("splash")
	puff(global_position, MUD)
	_mood = "swim"
	_slide_watch = SLIDE_FOLLOW

func _go_to_water(id: int) -> void:
	move_to(_water_point(global_position), "walk")
	await arrived
	if routine_alive(id):
		_mood = "swim"

# Best friend: it waits at the bank when she comes.
func _wait_at_bank() -> void:
	var bank := find_spot("bank")
	if bank == null or _mood == "bank":
		return
	if dog_flat_distance(bank.global_position) > 15.0:
		return
	var id := new_routine()
	move_to(bank.global_position, "walk")
	await arrived
	if routine_alive(id):
		_mood = "bank"
		play_sound("chirp")


func _on_part_changed(_was: String, fade_seconds: float) -> void:
	var id := new_routine()
	_window = 0.0
	if _part == "night":
		go_to_part_spot(fade_seconds, "walk")   # not seen at night
		return
	var was_hidden := _hidden
	_mood = "bank"   # walks there on land
	go_to_part_spot(0.0 if was_hidden else fade_seconds, "walk")
	if is_moving():
		await arrived
		if not routine_alive(id):
			return
	_mood = "sleep" if _part == "midday" else "swim"

func _on_step(step_now: int) -> void:
	play_sound("chirp", 1.1 + 0.06 * float(step_now))
	if step_now == STEP_BEST:
		leave_keepsake("stone", "kennel_roof")


# ------------------------------------------------------------------- HELP ---

## It dives in and swims the target's path (swim_path() if it has one), rolling
## on its back halfway. on_wake_start(otter) tells the target she can follow now.
func _do_help(target: Node3D) -> void:
	new_routine()
	var path := _swim_path(target)
	var first: Vector3 = path[0]
	if global_position.distance_to(first) > 12.0:
		_mood = "under"   # dives here, comes up there
		teleport(first)
		await get_tree().create_timer(0.5).timeout
	else:
		move_to(first, "walk" if _mood != "swim" else "swim")
		await arrived
	if not is_instance_valid(target):
		return
	_mood = "swim"
	play_sound("splash")
	puff(first, WATER)
	if target.has_method("on_wake_start"):
		target.call("on_wake_start", self)
	var half := int(path.size() / 2.0)
	for i in range(1, path.size()):
		if i == half:
			_roll_goal = PI
		move_to(path[i], "swim")
		await arrived
	_roll_goal = 0.0
	var end: Vector3 = path[path.size() - 1]
	if _step == 2 and dog_flat_distance(end) < 3.0:
		set_step(3)
	play_sound("chirp")

func _swim_path(target: Node3D) -> Array:
	var path: Array = []
	if target.has_method("swim_path"):
		var given: Variant = target.call("swim_path")
		if given is PackedVector3Array:
			for p in given:
				path.append(p)
	if path.is_empty():
		path.append(target.global_position)
	return path

func _after_help(_target: Node3D) -> void:
	_game_clock = 4.0   # stays in the water where it came out; the day spot comes back next part of day
