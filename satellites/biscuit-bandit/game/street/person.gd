extends Node3D
class_name StreetPerson
## A person in the street: a walker on a loop, the postman, the person on the
## bench who feeds the pigeons, the shopkeeper. Plain reactions: "Hey",
## "Shoo", "Oh", "Ha ha", "Tut tut", and "Good dog" with a pat for a dog that
## sits nicely beside them. Being seen is fine; mischief they SEE adds paw
## prints. At one print the one who saw it follows (30 s at most); if they
## reach the dog they take back what it carries and tut. Nothing worse.

const EYE_H := 1.58
const SEE_RANGE := 14.0
const SEE_HALF := 60.0
const HEAR := 6.0
const WALK := 1.15
const FOLLOW_1 := 2.3
const FOLLOW_2 := 2.8
const REACH := 0.95

var street: Node
var world: StreetWorld
var dog: Dog
var role := "walker"
var route: Array = []            # [[nav name, pause s], ...] walked in a loop
var route_i := 0
var path := PackedVector3Array()
var path_i := 0
var state := "routine"           # routine, sit, stand, react, follow, return, take, pat, drop, pickup
var rest_state := "routine"      # what it goes back to
var t := 0.0
var yaw := 0.0
var pause_t := 0.0
var base_pos := Vector3.ZERO
var base_yaw := 0.0
var follow_t := 0.0
var last_seen := Vector3.ZERO
var sees_dog := false
var unseen_t := 0.0
var pat_cd := 0.0
var react_at := Vector3.ZERO
var react_follow := false
var bubble_t := 0.0
var walk_ph := 0.0
var bend := 0.0
var sit_w := 0.0
var counts := {"hey": 0, "shoo": 0, "oh": 0, "laugh": 0, "tut": 0, "pat": 0, "follow": 0, "give_up": 0, "catch": 0}
var taken: StreetCarry = null
var letters: Array = []
var drops := 0
var clear_cache := {}
var shirt := Color(0.35, 0.5, 0.72)
var trousers := Color(0.28, 0.27, 0.32)
var skin := Color(0.87, 0.68, 0.55)
var hair := Color(0.32, 0.22, 0.16)

var model: Node3D
var arm_l: Node3D
var arm_r: Node3D
var hips: Array[Node3D] = []
var knees: Array[Node3D] = []
var broom: Node3D
var far_end := 0.0               # the town: beyond this a person is not drawn at all
var bubble: Label3D

func config(r: String, cols: Array, rt: Array, pos: Vector3, y: float) -> void:
	role = r
	shirt = cols[0]
	trousers = cols[1]
	skin = cols[2]
	hair = cols[3]
	route = rt
	base_pos = pos
	base_yaw = y
	position = pos
	yaw = y

## The town builds a person over three frames (`staged`, then `build_next()` once a frame), so no
## frame pays for all seven meshes at once; the street builds one in a go, as before.
var staged := false
var stage := 0

func _ready() -> void:
	if staged:
		set_physics_process(false)
		visible = false
		return
	_build()
	_start()

## One more part of a staged person: the body, then the limbs, then the far mesh and the bubble.
## True when it is whole (it is shown and starts living then).
func build_next() -> bool:
	match stage:
		0: _build_a()
		1: _build_b()
		_:
			_build_c()
			_start()
			visible = true
			set_physics_process(true)
	stage += 1
	return stage >= 3

func _start() -> void:
	if role == "feeder":
		state = "sit"
		rest_state = "sit"
	elif role == "shopkeeper" or role == "washer" or role == "child":
		state = "stand"
		rest_state = "stand"
	rotation.y = yaw

func _build() -> void:
	_build_a()
	_build_b()
	_build_c()

func _build_a() -> void:
	model = Node3D.new()
	add_child(model)
	var torso := StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.2, Vector3(0, 1.17, 0), shirt, Vector3(1.0, 1.55, 0.7), 10, 6)
		g.cyl(0.05, 0.1, Vector3(0, 1.47, 0), skin, -1.0, 8)
		g.sphere(0.12, Vector3(0, 1.62, 0), skin, Vector3(0.95, 1.08, 1.0), 10, 6)
		g.sphere(0.125, Vector3(0, 1.67, 0.02), hair, Vector3(1.0, 0.75, 1.0), 10, 5)
		for sx in [-0.042, 0.042]:
			g.sphere(0.016, Vector3(sx, 1.63, -0.11), Color(0.1, 0.08, 0.07), Vector3.ONE, 6, 3)
		g.sphere(0.022, Vector3(0, 1.6, -0.125), skin.darkened(0.08), Vector3.ONE, 6, 3)
		g.box(Vector3(0.36, 0.1, 0.24), Vector3(0, 0.92, 0), trousers)
		_extras(g))
	model.add_child(torso)

func _build_b() -> void:
	for sx in [-0.1, 0.1]:
		var hip := Node3D.new()
		hip.position = Vector3(sx, 0.88, 0)
		model.add_child(hip)
		var thigh := StreetGeo.baked(func(g: StreetGeo):
			g.cyl(0.075, 0.46, Vector3(0, -0.23, 0), trousers, 0.065, 8))
		hip.add_child(thigh)
		var knee := Node3D.new()
		knee.position = Vector3(0, -0.44, 0)
		hip.add_child(knee)
		var shin := StreetGeo.baked(func(g: StreetGeo):
			g.cyl(0.062, 0.42, Vector3(0, -0.21, 0), trousers, 0.055, 8)
			g.box(Vector3(0.11, 0.07, 0.25), Vector3(0, -0.41, -0.05), Color(0.2, 0.16, 0.14)))
		knee.add_child(shin)
		hips.append(hip)
		knees.append(knee)
	for sx in [-0.25, 0.25]:
		var arm := Node3D.new()
		arm.position = Vector3(sx, 1.38, 0)
		model.add_child(arm)
		var am := StreetGeo.baked(func(g: StreetGeo):
			g.cyl(0.055, 0.56, Vector3(0, -0.28, 0), shirt, 0.048, 8)
			g.sphere(0.05, Vector3(0, -0.6, 0), skin, Vector3.ONE, 8, 4))
		arm.add_child(am)
		if sx < 0.0:
			arm_l = arm
		else:
			arm_r = arm
	if role == "child":
		model.scale = Vector3.ONE * 0.66
	if role == "shopkeeper":
		broom = Node3D.new()
		broom.position = Vector3(0, -0.6, 0)
		arm_r.add_child(broom)
		var bm := StreetGeo.baked(func(g: StreetGeo):
			g.cyl(0.018, 1.3, Vector3(0, -0.2, -0.1), Color(0.6, 0.45, 0.3), -1.0, 6, "build", Basis(Vector3.RIGHT, -0.3))
			g.box(Vector3(0.36, 0.12, 0.1), Vector3(0, -0.82, -0.3), Color(0.35, 0.28, 0.2)))
		broom.add_child(bm)

func _build_c() -> void:
	for m in model.find_children("*", "GeometryInstance3D", true, false):
		var gi := m as GeometryInstance3D
		if m.get_parent() != model:
			gi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		gi.visibility_range_end = FAR_LOD
	# beyond FAR_LOD the person is one mesh (1 draw call instead of 7)
	var far := StreetGeo.baked(func(g: StreetGeo): _far_body(g))
	far.visibility_range_begin = FAR_LOD
	if far_end > 0.0:
		far.visibility_range_end = far_end
	model.add_child(far)
	bubble = Label3D.new()
	bubble.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble.position = Vector3(0, 2.1, 0)
	bubble.font_size = 96
	bubble.pixel_size = 0.004
	bubble.outline_size = 28
	bubble.outline_modulate = Color(0.15, 0.1, 0.08)
	bubble.no_depth_test = true
	bubble.render_priority = 3
	bubble.outline_render_priority = 2
	bubble.visible = false
	add_child(bubble)

func _extras(g: StreetGeo) -> void:
	match role:
		"postman":
			g.cyl(0.14, 0.07, Vector3(0, 1.75, 0), Color(0.2, 0.25, 0.45), -1.0, 12)
			g.box(Vector3(0.2, 0.03, 0.12), Vector3(0, 1.72, -0.15), Color(0.15, 0.18, 0.3))
			g.box(Vector3(0.12, 0.34, 0.34), Vector3(0.26, 0.98, 0.0), Color(0.75, 0.22, 0.2))
			g.box(Vector3(0.04, 0.6, 0.04), Vector3(0.0, 1.25, 0.02), Color(0.6, 0.2, 0.18), true, Basis(Vector3.BACK, 0.75))
		"shopkeeper":
			g.box(Vector3(0.38, 0.6, 0.03), Vector3(0, 1.0, -0.15), Color(0.95, 0.93, 0.88))
		"feeder":
			g.sphere(0.13, Vector3(0, 1.72, 0), Color(0.75, 0.3, 0.35), Vector3(1.05, 0.55, 1.05), 10, 4)
			g.box(Vector3(0.3, 0.08, 0.26), Vector3(0, 1.42, 0), Color(0.85, 0.75, 0.3))
		"washer":
			# an apron and a peg bag
			g.box(Vector3(0.36, 0.55, 0.03), Vector3(0, 1.0, -0.15), Color(0.95, 0.85, 0.88))
			g.box(Vector3(0.18, 0.16, 0.08), Vector3(0.0, 1.0, -0.18), Color(0.35, 0.55, 0.85))
		"child":
			# a cap with a peak
			g.sphere(0.13, Vector3(0, 1.71, 0.01), Color(0.95, 0.3, 0.25), Vector3(1.05, 0.55, 1.05), 10, 4)
			g.box(Vector3(0.18, 0.025, 0.14), Vector3(0, 1.69, -0.15), Color(0.95, 0.3, 0.25))
		"walker":
			g.box(Vector3(0.3, 0.38, 0.14), Vector3(0, 1.2, 0.18), Color(0.85, 0.55, 0.2))

const FAR_LOD := 14.0
func _far_body(g: StreetGeo) -> void:
	g.sphere(0.2, Vector3(0, 1.17, 0), shirt, Vector3(1.0, 1.55, 0.7), 8, 5)
	g.sphere(0.12, Vector3(0, 1.62, 0), skin, Vector3(0.95, 1.08, 1.0), 8, 5)
	g.sphere(0.125, Vector3(0, 1.67, 0.02), hair, Vector3(1.0, 0.75, 1.0), 8, 4)
	_extras(g)
	for sx in [-0.1, 0.1]:
		g.cyl(0.07, 0.88, Vector3(sx, 0.44, 0), trousers, 0.06, 6)
	for sx in [-0.25, 0.25]:
		g.cyl(0.05, 0.6, Vector3(sx, 1.1, 0), shirt, -1.0, 6)

func say(text: String, dur := 1.5) -> void:
	bubble.text = text
	bubble.visible = true
	bubble_t = dur
	bubble.modulate = Color(1, 0.86, 0.55) if text in ["Hey", "Shoo", "Tut tut"] else Color(1, 1, 1)

func eye() -> Vector3:
	return global_position + Vector3(0, EYE_H - sit_w * 0.35, 0)

func facing() -> Vector3:
	return Vector3(-sin(yaw), 0, -cos(yaw))

## Can this person see point p? cone: only what is in front, unless near (heard).
func can_see(p: Vector3, cone := true) -> bool:
	var e := eye()
	var to := p - e
	var d := to.length()
	if d > SEE_RANGE:
		return false
	if cone and d > HEAR:
		var flat := Vector3(to.x, 0, to.z).normalized()
		if rad_to_deg(facing().angle_to(flat)) > SEE_HALF:
			return false
	var end := p - to.normalized() * minf(0.45, d * 0.5)
	var q := PhysicsRayQueryParameters3D.create(e, end, Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
	return get_world_3d().direct_space_state.intersect_ray(q).is_empty()

func can_see_dog(cone := false) -> bool:
	if world.hidden(dog.global_position) or dog.in_cover():
		return false
	return can_see(dog.global_position + Vector3(0, 0.35, 0), cone)

func busy() -> bool:
	return state in ["take", "pat", "drop", "pickup"]

## A mischief this person saw. first: the first to see it speaks first.
func react(mood: String, at: Vector3, first: bool) -> void:
	if busy():
		return
	if role == "child":
		mood = "laugh"               # a child laughs at whatever the dog does
	react_at = at
	if state != "follow":
		if state == "routine" or state == "sit" or state == "stand":
			rest_state = state
		state = "react"
		t = 0.0
	match mood:
		"hey":
			if first:
				say("Hey")
				counts["hey"] += 1
				street.sfx.play("hey")
			else:
				say("Shoo")
				counts["shoo"] += 1
				street.sfx.play("hey", -4.0)
		"gasp":
			say("Oh")
			counts["oh"] += 1
			street.sfx.play("oh")
		"laugh":
			say("Ha ha")
			counts["laugh"] += 1
			street.sfx.play("laugh")

func start_follow() -> void:
	if busy() or state == "follow" or role == "child":
		return
	if state == "routine" or state == "sit" or state == "stand":
		rest_state = state
	if state == "react":
		react_follow = true
		return
	state = "follow"
	t = 0.0
	follow_t = 0.0
	unseen_t = 0.0
	last_seen = dog.global_position
	path = PackedVector3Array()
	counts["follow"] += 1
	if not bubble.visible:
		say("Hey" if role != "shopkeeper" else "Shoo")

func give_up(line := "Hm") -> void:
	if state != "follow" and state != "react":
		return
	say(line, 1.2)
	counts["give_up"] += 1
	react_follow = false
	_go_back()

func _go_back() -> void:
	state = "return"
	t = 0.0
	var target := base_pos
	if role == "walker" or role == "postman":
		target = world.nav_point(route[route_i][0])
	path = world.path(global_position, target)
	path.append(target)
	path_i = 0

func _physics_process(dt: float) -> void:
	if dog == null:
		return
	t += dt
	pat_cd = maxf(0.0, pat_cd - dt)
	bubble_t = maxf(0.0, bubble_t - dt)
	if bubble_t <= 0.0:
		bubble.visible = false
	var moving := false
	match state:
		"routine":
			moving = _routine(dt)
			_maybe_pat()
		"sit", "stand":
			_idle_face(dt)
			_maybe_pat()
		"react":
			_turn_to(react_at, dt)
			if t > 1.1:
				if react_follow or (street.heat.tier() >= 1 and street.wants_follow(self)):
					react_follow = false
					state = "idle_tmp"
					start_follow_now()
				else:
					state = rest_state
					t = 0.0
					if rest_state == "routine":
						path = PackedVector3Array()
		"follow":
			moving = _follow(dt)
		"return":
			moving = _walk_path(dt, WALK * 1.2)
			if not moving:
				state = rest_state if rest_state != "react" else "routine"
				t = 0.0
				path = PackedVector3Array()
				if state != "routine":
					yaw = base_yaw
		"take":
			_turn_to(dog.global_position, dt)
			if t > 1.6:
				if taken:
					taken.return_home()
					taken = null
				_go_back()
		"pat":
			_turn_to(dog.global_position, dt)
			if t > 2.2:
				state = rest_state
				t = 0.0
		"drop", "pickup":
			moving = _postman(dt)
	_animate(dt, moving)
	rotation.y = yaw

func start_follow_now() -> void:
	state = rest_state
	start_follow()

func _routine(dt: float) -> bool:
	if route.is_empty():
		return false
	if pause_t > 0.0:
		pause_t -= dt
		return false
	if path.is_empty():
		var nxt: Array = route[(route_i + 1) % route.size()]
		path = world.path(global_position, world.nav_point(nxt[0]))
		path.append(world.nav_point(nxt[0]))
		path_i = 0
	if not _walk_path(dt, WALK):
		route_i = (route_i + 1) % route.size()
		pause_t = route[route_i][1]
		path = PackedVector3Array()
	return true

func _walk_path(dt: float, spd: float) -> bool:
	while path_i < path.size():
		var p := path[path_i]
		if Vector2(p.x - global_position.x, p.z - global_position.z).length() < 0.15:
			path_i += 1
			continue
		_step_to(p, spd, dt)
		return true
	return false

func _step_to(p: Vector3, spd: float, dt: float) -> void:
	var d := Vector3(p.x - global_position.x, 0, p.z - global_position.z)
	var L := d.length()
	if L < 0.001:
		return
	var step := minf(L, spd * dt)
	var np := global_position + d / L * step
	np.y = world.ground_y(np.x, np.z)
	global_position = np
	_turn_to(p, dt, 6.0)
	walk_ph += step * 3.2

func _turn_to(p: Vector3, dt: float, rate := 5.0) -> void:
	var d := p - global_position
	if Vector2(d.x, d.z).length() < 0.05:
		return
	var want := atan2(-d.x, -d.z)
	yaw += clampf(wrapf(want - yaw, -PI, PI), -rate * dt, rate * dt)

func _idle_face(dt: float) -> void:
	yaw += clampf(wrapf(base_yaw - yaw, -PI, PI), -2.0 * dt, 2.0 * dt)
	if state == "stand":
		var p := global_position
		if p.distance_to(base_pos) > 0.05:
			_step_to(base_pos, WALK, dt)

## A line a person can walk straight along (nothing low or tall in the way).
func _clear(a: Vector3, b: Vector3) -> bool:
	var space := get_world_3d().direct_space_state
	for hgt in [0.3, 1.1]:
		var q := PhysicsRayQueryParameters3D.create(a + Vector3(0, hgt, 0), b + Vector3(0, hgt, 0), Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
		if not space.intersect_ray(q).is_empty():
			return false
	return true

var _clear_t := 0.0
var _clear_ok := false
func _follow(dt: float) -> bool:
	follow_t += dt
	sees_dog = can_see_dog(false)
	if sees_dog:
		last_seen = dog.global_position
		unseen_t = 0.0
	else:
		unseen_t += dt
	if follow_t > StreetHeat.FOLLOW_MAX:
		give_up("Hm")
		return false
	if street.heat.tier() == 0:
		give_up("Hm")
		return false
	var target := last_seen
	var spd := FOLLOW_2 if street.heat.tier() >= 2 else FOLLOW_1
	if dog.sitting:
		spd *= 0.6
	if world.hidden(target):
		# they do not go into the alley, under the bench or through the fence
		var nearest := world.path(global_position, target)
		if nearest.size() > 0:
			target = nearest[nearest.size() - 1]
	var flat := Vector2(target.x - global_position.x, target.z - global_position.z).length()
	_clear_t -= dt
	if _clear_t <= 0.0:
		_clear_t = 0.3
		_clear_ok = _clear(global_position, target)
		if not _clear_ok:
			path = world.path(global_position, target)
			path_i = 0
	var moved := false
	if _clear_ok:
		if flat > 0.6:
			_step_to(target, spd, dt)
			moved = true
	else:
		moved = _walk_path(dt, spd)
		if not moved and flat > 0.6 and _clear(global_position, target):
			_clear_ok = true
	if not moved:
		# looking round for the dog
		yaw += sin(t * 1.3) * dt * 1.5
	if sees_dog and dog.global_position.distance_to(global_position) < REACH + 0.1 and dog.is_on_floor():
		_catch()
	return moved

func _catch() -> void:
	counts["catch"] += 1
	var it: Item = dog.carrying
	say("Tut tut", 1.8)
	counts["tut"] += 1
	street.sfx.play("tut")
	dog.caught()
	if it is StreetCarry:
		taken = it
		(it as StreetCarry).take_away()
	state = "take"
	t = 0.0
	street.on_caught(self)

func _maybe_pat() -> void:
	if pat_cd > 0.0 or not dog.sitting or dog.carrying != null or street.heat.heat >= StreetHeat.TIERS[0]:
		return
	if street.sit_t < 0.5:
		return
	if dog.global_position.distance_to(global_position) > 1.8:
		return
	if not can_see_dog(false):
		return
	state = "pat"
	t = 0.0
	pat_cd = 12.0
	counts["pat"] += 1
	say("Good dog", 2.0)
	street.sfx.play("pat")
	dog.happy_t = 3.0
	street.on_pat(self)

# ------------------------------------------------------------- the postman
func on_bark(p: Vector3, _radius: float) -> void:
	if role != "postman" or state != "routine":
		return
	if p.distance_to(global_position + Vector3(0, 0.5, 0)) > 7.0:
		return
	_drop_letters(p)

func _drop_letters(from: Vector3) -> void:
	drops += 1
	state = "drop"
	t = 0.0
	react_at = from
	say("Oh", 0.9)
	street.sfx.play("oh")
	letters.clear()
	var f := facing()
	for i in 3:
		var a := (i - 1) * 0.9
		var d := f.rotated(Vector3.UP, a)
		var c: StreetCarry = street.spawn_carry("letter", Transform3D(Basis(Vector3.UP, a), global_position + Vector3(0, 1.0, 0) + d * 0.25), "postman")
		c.rb.linear_velocity = d * (1.2 + i * 0.3) + Vector3(0, 0.6, 0)
		letters.append(c)
	street.fire_event({"id": "postman", "stamp": "letters", "pos": global_position + Vector3(0, 0.3, 0), "heat": 8.0, "mood": "gasp", "by": self})

func _postman(dt: float) -> bool:
	if state == "drop":
		_turn_to(react_at, dt)
		if t > 0.9 and t - dt <= 0.9:
			if drops % 2 == 1:
				say("Ha ha", 1.4)
				counts["laugh"] += 1
				street.sfx.play("laugh")
			else:
				say("Hm", 1.4)
				street.sfx.play("hm")
		if t > 1.6:
			state = "pickup"
			t = 0.0
		return false
	# pickup: walk to each letter still on the ground, bend, take it
	var best: StreetCarry = null
	var bd := 1e9
	for c in letters:
		if is_instance_valid(c) and c.state == "dropped":
			var dd: float = c.pos().distance_to(global_position)
			if dd < bd:
				bd = dd
				best = c
	if best == null or t > 16.0:
		for c in letters.duplicate():
			if is_instance_valid(c) and c.state != "carried":
				street.remove_carry(c)
				letters.erase(c)
		state = "routine"
		path = PackedVector3Array()
		return false
	var bp := best.pos()
	if Vector2(bp.x - global_position.x, bp.z - global_position.z).length() > 0.45:
		_step_to(bp, WALK, dt)
		bend = lerpf(bend, 0.0, minf(1.0, dt * 6.0))
		return true
	bend = lerpf(bend, 0.7, minf(1.0, dt * 6.0))
	if bend > 0.6:
		best.take_away()
		street.remove_carry(best)
		letters.erase(best)
	return false

# ------------------------------------------------------------- drawing
func _animate(dt: float, moving: bool) -> void:
	var sw := sin(walk_ph) * (0.45 if moving else 0.0)
	var want_sit := 1.0 if state == "sit" else 0.0
	sit_w = move_toward(sit_w, want_sit, dt * 2.5)
	var b := 0.0
	if state == "take":
		b = 0.45
	elif state == "pat":
		b = 0.6 - sit_w * 0.4
	elif state == "pickup":
		b = bend
	bend = lerpf(bend, b, minf(1.0, dt * 6.0)) if state != "pickup" else bend
	model.rotation.x = -bend
	model.position.y = -sit_w * (0.88 - (StreetWorld.BENCH_SEAT + 0.04 - StreetWorld.PAV)) + sit_w * 0.0
	model.position.z = sit_w * 0.12
	for i in 2:
		var s := sw if i == 0 else -sw
		hips[i].rotation.x = lerpf(s, 1.45, sit_w)
		knees[i].rotation.x = lerpf(-maxf(0.0, -s) * 0.9, -1.45, sit_w)
	arm_l.rotation.x = -sw * 0.8
	arm_r.rotation.x = sw * 0.8
	arm_l.rotation.z = 0.0
	match state:
		"react":
			if bubble.text in ["Hey", "Shoo"]:
				arm_r.rotation.x = 1.4
			elif bubble.text == "Ha ha":
				arm_l.rotation.x = 0.6
				arm_r.rotation.x = 0.6
				model.rotation.x = sin(t * 18.0) * 0.06
			elif bubble.text == "Oh":
				arm_l.rotation.x = 2.4
				arm_r.rotation.x = 2.4
		"follow":
			if bubble.visible and bubble.text in ["Hey", "Shoo"]:
				arm_r.rotation.x = 1.4
		"take":
			arm_r.rotation.x = 1.0
			arm_l.rotation.x = 1.0
		"pat":
			arm_r.rotation.x = 1.0 + sin(t * 9.0) * 0.25
		"sit":
			# throws a crumb now and then
			var ph := fposmod(t, 5.0)
			arm_r.rotation.x = 0.4 + (0.9 * sin(ph / 0.6 * PI) if ph < 0.6 else 0.0)
			arm_l.rotation.x = 0.3
		"stand":
			if role == "shopkeeper":
				arm_r.rotation.x = 0.35 + sin(t * 2.4) * 0.3
				arm_l.rotation.x = 0.5
				arm_r.rotation.z = sin(t * 2.4) * 0.15

func snapshot() -> Dictionary:
	return {"role": role, "state": state, "pos": Item._v(global_position), "yaw": snappedf(yaw, 0.01),
		"bubble": bubble.text if bubble.visible else "", "sees_dog": sees_dog, "follow_t": snappedf(follow_t, 0.1),
		"counts": counts}
