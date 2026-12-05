extends BBFriend
## The crow: a jackdaw-sized crow with one white feather in its right wing.
## Lives on the old lady's chimney, hops (never walks), comes anywhere outdoors.
##
## Winning it (friend_step):
##   0 stranger: watches from the chimney, caws if she comes near
##   1 shared her water bowl: she left it be while it drank (black feather in her basket)
##   2 tugged back: it pulled her tail and she played back (hello_kind() == "play")
##   3 caught what it dropped: best friend, a shiny thing on the kitchen step each morning
## Its help: knocks balls out of gutters ("fetch"), slides bolts at the top of doors ("unbolt").

# Every sound the crow makes, by the name sfx.gd plays. Rename here only.
const SOUNDS := {"caw": "crow_caw", "flap": "crow_wing_flap", "click": "crow_tile_click"}

# Godot primitive detail: Vector2i(radial_segments, rings); a part's "seg" overrides.
const DETAIL := {"sphere": Vector2i(10, 5), "cylinder": Vector2i(8, 0)}

# Material slots (2 draw calls): 0 = glossy black plumage, 1 = the white feather and eye glints.
const SLOTS := [
	{"color": Color(0.10, 0.10, 0.12), "rough": 0.42, "spec": 0.6, "sheen": 0.12},
	{"color": Color(0.95, 0.95, 0.93), "rough": 0.7, "spec": 0.4, "sheen": 0.0},
]

# The body, one row per primitive (read by tools/render_friends.py, keep one row per line).
# size: full extent in metres before rotation; pos: centre; rot: degrees, Godot YXZ order;
# mat: slot; rig: blend-shape group; col: vertex colour override; seg: detail override;
# top / bottom: cylinder end widths (0 = a cone point). Faces -Z, feet at y = 0.
# Triangles (Godot primitives at this detail): 896 (spheres 2*rs*(rings+1), cones rs*(2*rings+3)). See README for the count by part.
const PARTS := [
	{"name": "body", "shape": "sphere", "size": Vector3(0.17, 0.17, 0.27), "pos": Vector3(0.0, 0.17, 0.0), "rot": Vector3(14, 0, 0), "mat": 0},
	{"name": "chest", "shape": "sphere", "size": Vector3(0.15, 0.17, 0.15), "pos": Vector3(0.0, 0.195, -0.08), "rot": Vector3(0, 0, 0), "mat": 0},
	{"name": "rump", "shape": "cylinder", "top": 0.0, "size": Vector3(0.13, 0.17, 0.11), "pos": Vector3(0.0, 0.14, 0.13), "rot": Vector3(105, 0, 0), "mat": 0},
	{"name": "head", "shape": "sphere", "size": Vector3(0.12, 0.115, 0.13), "pos": Vector3(0.0, 0.29, -0.135), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "head"},
	{"name": "beak", "shape": "cylinder", "top": 0.0, "size": Vector3(0.045, 0.085, 0.04), "pos": Vector3(0.0, 0.278, -0.232), "rot": Vector3(-98, 0, 0), "mat": 0, "rig": "head", "seg": Vector2i(4, 0), "col": Color(0.05, 0.05, 0.06)},
	{"name": "eye_r", "shape": "sphere", "size": Vector3(0.028, 0.028, 0.028), "pos": Vector3(0.038, 0.303, -0.17), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "eye", "seg": Vector2i(6, 3), "col": Color(0.02, 0.02, 0.025)},
	{"name": "eye_l", "shape": "sphere", "size": Vector3(0.028, 0.028, 0.028), "pos": Vector3(-0.038, 0.303, -0.17), "rot": Vector3(0, 0, 0), "mat": 0, "rig": "eye", "seg": Vector2i(6, 3), "col": Color(0.02, 0.02, 0.025)},
	{"name": "glint_r", "shape": "sphere", "size": Vector3(0.009, 0.009, 0.009), "pos": Vector3(0.046, 0.309, -0.181), "rot": Vector3(0, 0, 0), "mat": 1, "rig": "eye", "seg": Vector2i(4, 2)},
	{"name": "glint_l", "shape": "sphere", "size": Vector3(0.009, 0.009, 0.009), "pos": Vector3(-0.046, 0.309, -0.181), "rot": Vector3(0, 0, 0), "mat": 1, "rig": "eye", "seg": Vector2i(4, 2)},
	{"name": "wing_r", "shape": "sphere", "size": Vector3(0.035, 0.12, 0.29), "pos": Vector3(0.085, 0.185, 0.04), "rot": Vector3(12, -6, 0), "mat": 0, "rig": "wing"},
	{"name": "wing_l", "shape": "sphere", "size": Vector3(0.035, 0.12, 0.29), "pos": Vector3(-0.085, 0.185, 0.04), "rot": Vector3(12, 6, 0), "mat": 0, "rig": "wing"},
	{"name": "white_feather", "shape": "sphere", "size": Vector3(0.016, 0.036, 0.17), "pos": Vector3(0.103, 0.17, 0.075), "rot": Vector3(12, -6, 0), "mat": 1, "rig": "wing", "seg": Vector2i(6, 2)},
	{"name": "tail", "shape": "cylinder", "top": 1.0, "bottom": 0.35, "size": Vector3(0.12, 0.16, 0.025), "pos": Vector3(0.0, 0.13, 0.25), "rot": Vector3(100, 0, 0), "mat": 0, "rig": "tail"},
	{"name": "leg_r", "shape": "cylinder", "size": Vector3(0.013, 0.09, 0.013), "pos": Vector3(0.033, 0.045, 0.01), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(4, 0), "col": Color(0.16, 0.16, 0.17)},
	{"name": "leg_l", "shape": "cylinder", "size": Vector3(0.013, 0.09, 0.013), "pos": Vector3(-0.033, 0.045, 0.01), "rot": Vector3(0, 0, 0), "mat": 0, "seg": Vector2i(4, 0), "col": Color(0.16, 0.16, 0.17)},
	{"name": "foot_r", "shape": "prism", "size": Vector3(0.05, 0.065, 0.01), "pos": Vector3(0.033, 0.005, -0.012), "rot": Vector3(-90, 0, 0), "mat": 0, "col": Color(0.16, 0.16, 0.17)},
	{"name": "foot_l", "shape": "prism", "size": Vector3(0.05, 0.065, 0.01), "pos": Vector3(-0.033, 0.005, -0.012), "rot": Vector3(-90, 0, 0), "mat": 0, "col": Color(0.16, 0.16, 0.17)},
]

# Blend shapes (no extra draw calls): head tilt, blink, wing flap, sleep tuck; look_l / look_r / tail for the life layer.
const RIG := {
	"tilt": {"groups": ["head", "eye"], "pivot": Vector3(0.0, 0.25, -0.1), "rot": Vector3(0, 14, 24)},
	"blink": {"groups": ["eye"], "self_pivot": true, "scale": Vector3(1.0, 0.12, 1.0)},
	"flap": {"groups": ["wing"], "pivot": Vector3(0.08, 0.24, -0.02), "rot": Vector3(0, 0, 80), "mirror": true},
	"tuck": {"groups": ["head", "eye"], "pivot": Vector3(0.0, 0.24, -0.08), "rot": Vector3(-30, 140, 0), "move": Vector3(0.0, -0.02, 0.04)},
	# Life layer (game/friends/life/friend_life.gd): head turn left / right for the look-at, tail flick.
	"look_l": {"groups": ["head", "eye"], "pivot": Vector3(0.0, 0.25, -0.1), "rot": Vector3(0, 40, 0)},
	"look_r": {"groups": ["head", "eye"], "pivot": Vector3(0.0, 0.25, -0.1), "rot": Vector3(0, -40, 0)},
	"tail": {"groups": ["tail"], "pivot": Vector3(0.0, 0.15, 0.17), "rot": Vector3(-28, 0, 0)},
}

# Where it is by part of day: Marker3D "crow_<spot>" in group friend_spot.
const DAY_SPOTS := {"morning": "washing_line", "midday": "gutter", "evening": "chimney", "night": "chimney"}

const HELP_REACH := 15.0     # comes to a Bark if it can help within this
const CAW_NEAR := 5.0        # a stranger caws if she comes this near (flat metres)
const BOWL_TOO_NEAR := 1.2   # she must not come nearer while it drinks...
const BOWL_WATCH := 8.0      # ...but must be about, watching, for it to count
const DRINK_SECONDS := 4.0
const TUG_SECONDS := 6.0
const CATCH_RADIUS := 0.8
const BALL_RADIUS := 0.06
const GRAVITY := 9.8

var _state := "perch"   # perch | bowl | tug | drop
var _since_arrival := 0.0
var _caw_clock := 0.0
var _bowl_clock := 15.0
var _tug_clock := 20.0
var _drop_clock := 8.0
var _flap_pulse := 0.0
var _tuck := 0.0
var _tugging := false
var _was_asleep := false
var _tug_total := 0.0


func kind() -> String:
	return "crow"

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
	return PackedStringArray(["fetch", "unbolt"])

func _help_reach() -> float:
	return HELP_REACH

## Anywhere outdoors, by day: not below, not indoors, not asleep.
func _awake_here() -> bool:
	if _hidden or _part == "night":
		return false
	if current_layer() == "below":
		return false
	var dog := dog_node()
	if dog != null and dog.has_method("is_indoors") and bool(dog.call("is_indoors")):
		return false
	return true

func hello_kind() -> String:
	return "play" if _tugging else "greet"

func on_hello(_dog: Node) -> void:
	if _state == "tug" and _tugging:
		_tugging = false
		set_step(2)
		_back_to_perch()

## Its wings flick when she barks.
func heard_bark(p: Vector3) -> void:
	if global_position.distance_to(p) < 25.0:
		_flap_pulse = 1.0


# ------------------------------------------------------------------ BRAIN ---

func _tick(delta: float) -> void:
	_caw_clock -= delta
	_flap_pulse = maxf(_flap_pulse - delta * 2.5, 0.0)
	_animate_wings()

	# Night: asleep on the chimney, head under its wing.
	var asleep := _part == "night" and not _busy and not is_moving()
	_tuck = lerpf(_tuck, 1.0 if asleep else 0.0, 1.0 - exp(-3.0 * delta))
	set_shape("tuck", _tuck)
	idle_tilt = not asleep
	idle_blink = not asleep
	if asleep:
		set_shape("blink", 1.0)
		_was_asleep = true
		return
	if _was_asleep:
		_was_asleep = false
		set_shape("blink", 0.0)
	if _busy:
		return
	if not is_moving():
		_since_arrival += delta
	else:
		_since_arrival = 0.0
	match _state:
		"perch":
			_tick_perch(delta)
		"bowl":
			_tick_bowl(delta)
		"tug":
			_tick_tug(delta)

func _animate_wings() -> void:
	var flap := 0.0
	if _move_mode == "fly":
		flap = 0.5 + 0.5 * sin(_t * 24.0)
	elif _move_mode == "hop":
		flap = 0.12 * (0.5 + 0.5 * sin(_t * 30.0))
	if _flap_pulse > 0.0:
		flap = maxf(flap, _flap_pulse * (0.5 + 0.5 * sin(_t * 34.0)))
	set_shape("flap", flap)

func _tick_perch(delta: float) -> void:
	var dog := dog_node()
	if dog == null:
		return
	var near := dog_flat_distance(global_position)
	if near < 12.0 and not is_moving():
		face_point(dog.global_position, delta, 3.0)
	if _step == 0 and near < CAW_NEAR and _caw_clock <= 0.0:
		_caw()
	match _step:
		0:
			_maybe_visit_bowl(delta)
		1:
			_maybe_tug(delta)
		2:
			_maybe_drop(delta)

func _caw(pitch := 1.0) -> void:
	play_sound("caw", pitch)
	_flap_pulse = 0.5
	_caw_clock = 4.0
	look_tilt(1.0)

func _back_to_perch() -> void:
	_state = "perch"
	_tugging = false
	go_to_part_spot(1.0, "fly")


# Step 0 -> 1: share her water bowl.
func _maybe_visit_bowl(delta: float) -> void:
	_bowl_clock -= delta
	if _bowl_clock > 0.0:
		return
	_bowl_clock = randf_range(20.0, 40.0)
	var bowl := find_spot("water_bowl")
	if bowl == null:
		return
	var dd := dog_flat_distance(bowl.global_position)
	if dd > 12.0 or dd < 2.5:
		return
	_state = "bowl"
	play_sound("flap")
	move_to(bowl.global_position + Vector3(0.12, 0.06, 0.0), "fly")   # lands on the rim

func _tick_bowl(delta: float) -> void:
	var bowl := find_spot("water_bowl")
	if bowl == null:
		_back_to_perch()
		return
	if is_moving():
		return
	face_point(bowl.global_position, delta, 8.0)
	set_shape("tilt", 0.35 + 0.35 * sin(_t * 9.0))   # dipping to drink
	var dd := dog_flat_distance(bowl.global_position)
	if dd < BOWL_TOO_NEAR:
		_caw()
		_bowl_clock = 30.0
		_back_to_perch()
		return
	if _since_arrival >= DRINK_SECONDS:
		if dd <= BOWL_WATCH:
			set_step(1)
		_back_to_perch()


# Step 1 -> 2: it pulls her tail; she plays back with the paw button.
func _maybe_tug(delta: float) -> void:
	_tug_clock -= delta
	if _tug_clock > 0.0:
		return
	_tug_clock = randf_range(35.0, 60.0)
	var dog := dog_node()
	if dog == null or not _awake_here() or dog_flat_distance(global_position) > 25.0:
		return
	_state = "tug"
	_tugging = false
	_tug_total = 0.0
	play_sound("flap")
	move_to(_behind_dog(dog, 0.45), "fly")

func _tick_tug(delta: float) -> void:
	var dog := dog_node()
	_tug_total += delta
	if dog == null or _tug_total > 20.0:
		_back_to_perch()
		return
	if is_moving():
		return
	_tugging = true
	var spot := _behind_dog(dog, 0.4)
	if global_position.distance_to(spot) > 0.3:
		move_to(spot, "hop")   # hops after her, never walks
		return
	face_point(dog.global_position, delta, 10.0)
	if fmod(_since_arrival, 0.9) < delta:
		_flap_pulse = 0.6   # a tug: wing flick and a jerk of the head
		look_tilt(1.0)
	if _since_arrival > TUG_SECONDS:
		_back_to_perch()
		_tug_clock = 45.0

## A point behind her (assumes she faces -Z, like every Godot node).
func _behind_dog(dog: Node3D, dist: float) -> Vector3:
	var back := dog.global_transform.basis.z
	back.y = 0.0
	back = back.normalized() if back.length() > 0.01 else Vector3.BACK
	return dog.global_position + back * dist


# Step 2 -> 3: it drops a bottle top from the gutter; she catches it.
func _maybe_drop(delta: float) -> void:
	_drop_clock -= delta
	if _drop_clock > 0.0:
		return
	var gutter := find_spot("gutter")
	if gutter == null or dog_flat_distance(gutter.global_position) > 6.0:
		return
	_drop_clock = randf_range(18.0, 28.0)
	_state = "drop"
	_drop_game(gutter)

func _drop_game(gutter: Node3D) -> void:
	if global_position.distance_to(gutter.global_position) > 0.3:
		play_sound("flap")
		move_to(gutter.global_position, "fly")
		await arrived
	var dog := dog_node()
	if dog == null or _busy:
		_state = "perch"
		return
	face_point(dog.global_position, 1.0, 50.0)
	look_tilt(1.0)
	await get_tree().create_timer(0.6).timeout
	var top := make_prop("bottle_top")
	get_parent().add_child(top)
	var start := global_position + Vector3(0.0, 0.05, 0.0) - global_transform.basis.z * 0.2
	top.global_position = start
	var land := Vector3(start.x, dog.global_position.y + 0.01, start.z)
	var fall := sqrt(2.0 * maxf(start.y - land.y, 0.05) / GRAVITY)
	_caw(1.15)
	var tw := create_tween()
	tw.tween_property(top, "global_position", land, fall).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
	await tw.finished
	if dog_flat_distance(land) <= CATCH_RADIUS:
		top.queue_free()   # caught: DOG may show it in her mouth on step_changed
		set_step(3)
	else:
		play_sound("click", 1.3)
		await get_tree().create_timer(2.0).timeout
		if is_instance_valid(top):
			top.queue_free()
	_state = "perch"


func _on_step(step_now: int) -> void:
	_flap_pulse = 1.0
	play_sound("caw", 1.1 + 0.07 * float(step_now))
	if step_now == 1:
		leave_keepsake("feather", "basket")

func _on_part_changed(_was: String, fade_seconds: float) -> void:
	if _part == "morning" and _step >= STEP_BEST:
		leave_keepsake("shiny", "kitchen_step", true)
	_state = "perch"
	_tugging = false
	go_to_part_spot(fade_seconds, "fly")

func _after_help(_target: Node3D) -> void:
	_back_to_perch()


# ------------------------------------------------------------------- HELP ---

func _do_help(target: Node3D) -> void:
	_state = "perch"
	_tugging = false
	play_sound("caw")
	play_sound("flap")
	move_to(_perch_point(target), "fly")
	await arrived
	if not is_instance_valid(target):
		return
	var dog := dog_node()
	if dog != null:
		face_point(dog.global_position, 1.0, 50.0)
	for i in 2:
		_flap_pulse = 0.7   # two pecks
		look_tilt(1.0)
		await get_tree().create_timer(0.3).timeout
	if not is_instance_valid(target):
		return
	if str(target.call("help_kind")) == "fetch":
		await _knock_ball_down(target)
	else:
		play_sound("click", 0.8)   # the bolt slides
		await get_tree().create_timer(0.35).timeout

func _perch_point(target: Node3D) -> Vector3:
	if target.has_method("perch_point"):
		var p: Variant = target.call("perch_point")
		if p is Vector3:
			return p
	return target.global_position + Vector3(0.0, 0.12, 0.0)

## The ball rattles down the roof tiles, bounces off the water butt and lands
## at her paws, a tile click per bounce, each a little higher in pitch.
func _knock_ball_down(target: Node3D) -> void:
	var ball: Node3D = target
	if target.has_method("get_ball"):
		var got: Variant = target.call("get_ball")
		if got is Node3D:
			ball = got
	var body := ball as RigidBody3D
	if body != null:
		body.freeze = true
	var start := ball.global_position
	var land := _landing_at_paws(start)
	var pts := _bounce_points(target, start, land)
	var tw := create_tween()
	var from := start
	var pitch := 1.0
	for i in pts.size():
		var to: Vector3 = pts[i]
		var h := 0.16
		if i == pts.size() - 2:
			h = 0.45   # the big pop off the water butt
		elif i == pts.size() - 1:
			h = 0.22
		var dur := clampf(sqrt(from.distance_to(to)) * 0.35, 0.16, 0.75)
		tw.tween_method(_ball_arc.bind(ball, from, to, h), 0.0, 1.0, dur)
		tw.tween_callback(play_sound.bind("click", pitch))
		pitch *= 1.12
		from = to
	await tw.finished
	if body != null and is_instance_valid(body):
		body.freeze = false

func _ball_arc(k: float, ball: Node3D, a: Vector3, b: Vector3, h: float) -> void:
	if not is_instance_valid(ball):
		return
	ball.global_position = a.lerp(b, k) + Vector3.UP * h * 4.0 * k * (1.0 - k)
	ball.rotate_x(0.25)

func _landing_at_paws(start: Vector3) -> Vector3:
	var dog := dog_node()
	if dog == null:
		return start + Vector3(0.0, -2.5, 0.8)
	var toward := start - dog.global_position
	toward.y = 0.0
	var p := dog.global_position
	if toward.length() > 0.01:
		p += toward.normalized() * 0.45
	p.y = dog.global_position.y + BALL_RADIUS
	return p

## Bounce points: the target's own bounce_points() if it has them, else two
## rattles down the roof, the water butt (spot "water_butt") or a sill, her paws.
func _bounce_points(target: Node3D, start: Vector3, land: Vector3) -> Array:
	var pts: Array = []
	if target.has_method("bounce_points"):
		var given: Variant = target.call("bounce_points")
		if given is PackedVector3Array:
			for p in given:
				pts.append(p)
	if pts.is_empty():
		pts.append(_along(start, land, 0.10, 0.12))
		pts.append(_along(start, land, 0.22, 0.26))
		var butt := find_spot("water_butt")
		if butt != null and butt.global_position.distance_to(start) < 8.0:
			pts.append(butt.global_position + Vector3(0.0, BALL_RADIUS, 0.0))
		else:
			pts.append(_along(start, land, 0.62, 0.62))
	pts.append(land)
	return pts

func _along(a: Vector3, b: Vector3, f: float, g: float) -> Vector3:
	var p := a.lerp(b, f)
	p.y = a.y - (a.y - b.y) * g
	return p
