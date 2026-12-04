extends Node3D
class_name Watcher
## One person at the counter. Being seen is fine; being seen CARRYING food is
## not: awareness fills (canon C§6.3: 50/s at 5 m or nearer, 10/s at 14 m,
## sprint x1.5; taking while seen = instant), at 100 the watcher says "Hey",
## walks over and takes the food back. Nothing worse ever happens. A bark makes
## the watcher look at the bark. Under the table is cover (01 §6.4).

signal said(text: String)

const EYE_H := 1.58
const HALF_ANGLE := 55.0
const RANGE := 14.0
const DOWN := 15.0
const WALK := 1.25
const TURN := 4.0
const FAN_ANGLES := 24
const FAN_STEPS := 18
const FAN_R0 := 0.45

var dog: Dog
var room: Node3D
var state := "routine"      # routine, look_at, hey, fetch, carry, place
var step := 0
var step_t := 0.0
var yaw := PI * 0.5         # body yaw; facing +x (the counter) is yaw = -PI/2
var head_yaw := 0.0
var awareness := 0.0
var sees_dog := false
var sees_food := false
var path: PackedVector3Array = PackedVector3Array()
var path_i := 0
var fetch_item: Item = null
var queue: Array = []
var look_point := Vector3.ZERO
var look_t := 0.0
var hey_t := 0.0
var bend_t := 0.0
var hey_count := 0
var heart_cd := 0.0
var last_grab_seen := false
var sight_frame := 0
var last_hey := {}

var model: Node3D
var head: Node3D
var arm_l: Node3D
var arm_r: Node3D
var hand: Node3D
var bubble: Label3D
var mark: Label3D
var fan: MeshInstance3D
var fan_mesh: ImmediateMesh
var fan_mat: StandardMaterial3D
var fan_cd := 0
var fan_dirty := true
var _fan_yaw_drawn := 999.0
var _walk_phase := 0.0

## The routine: work at the counter, look round, go to the sink, look round.
const WORK := Vector3(4.5, 0, 0.3)
const SINK := Vector3(4.5, 0, -1.5)
var routine := [
	{"go": WORK}, {"face": -PI * 0.5, "t": 7.0},
	{"hm": 0.8}, {"face": PI * 0.5, "t": 3.5, "sweep": true},
	{"go": SINK}, {"face": -PI * 0.5, "t": 6.0},
	{"hm": 0.8}, {"face": PI * 0.5, "t": 3.0, "sweep": true},
]

func _ready() -> void:
	_build()
	position = WORK
	yaw = -PI * 0.5
	fan_mesh = ImmediateMesh.new()
	fan = MeshInstance3D.new()
	fan.mesh = fan_mesh
	fan.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	fan_mat = StandardMaterial3D.new()
	fan_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	fan_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	fan_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	fan_mat.vertex_color_use_as_albedo = true
	fan_mat.depth_draw_mode = BaseMaterial3D.DEPTH_DRAW_DISABLED
	fan_mat.render_priority = 1
	fan.material_override = fan_mat
	fan.top_level = true
	add_child(fan)

func _build() -> void:
	model = Node3D.new()
	add_child(model)
	var skin := Color(0.87, 0.68, 0.55)
	var shirt := Color(0.35, 0.5, 0.72)
	var trousers := Color(0.28, 0.27, 0.32)
	var apron := Color(0.95, 0.93, 0.88)
	for sx in [-0.1, 0.1]:
		Mk.box(model, Vector3(0.11, 0.07, 0.26), Vector3(sx, 0.035, -0.04), Color(0.2, 0.16, 0.14))
		Mk.capsule(model, 0.065, 0.86, Vector3(sx, 0.48, 0), trousers)
	var torso := Mk.capsule(model, 0.2, 0.62, Vector3(0, 1.12, 0), shirt, "Torso")
	torso.scale = Vector3(1, 1, 0.7)
	Mk.box(model, Vector3(0.36, 0.62, 0.02), Vector3(0, 0.92, -0.15), apron)
	Mk.box(model, Vector3(0.36, 0.02, 0.2), Vector3(0, 0.62, -0.08), apron)
	head = Node3D.new()
	head.position = Vector3(0, 1.58, 0)
	model.add_child(head)
	Mk.sphere(head, 0.12, Vector3.ZERO, skin, "Head", Vector3(0.95, 1.08, 1))
	Mk.sphere(head, 0.125, Vector3(0, 0.05, 0.02), Color(0.32, 0.22, 0.16), "Hair", Vector3(1, 0.8, 1))
	for sx in [-0.042, 0.042]:
		Mk.sphere(head, 0.016, Vector3(sx, 0.01, -0.11), Color(0.1, 0.08, 0.07))
	Mk.sphere(head, 0.022, Vector3(0, -0.02, -0.125), skin.darkened(0.08))
	arm_l = Node3D.new()
	arm_l.position = Vector3(-0.25, 1.38, 0)
	model.add_child(arm_l)
	Mk.capsule(arm_l, 0.055, 0.62, Vector3(0, -0.29, 0), shirt)
	Mk.sphere(arm_l, 0.055, Vector3(0, -0.6, 0), skin)
	arm_r = Node3D.new()
	arm_r.position = Vector3(0.25, 1.38, 0)
	model.add_child(arm_r)
	Mk.capsule(arm_r, 0.055, 0.62, Vector3(0, -0.29, 0), shirt)
	Mk.sphere(arm_r, 0.055, Vector3(0, -0.6, 0), skin)
	hand = Node3D.new()
	hand.position = Vector3(0, -0.66, -0.05)
	arm_r.add_child(hand)
	bubble = Label3D.new()
	bubble.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble.position = Vector3(0, 2.05, 0)
	bubble.font_size = 96
	bubble.pixel_size = 0.0035
	bubble.outline_size = 28
	bubble.modulate = Color(1, 1, 1)
	bubble.outline_modulate = Color(0.15, 0.1, 0.08)
	bubble.no_depth_test = true
	bubble.render_priority = 3
	bubble.outline_render_priority = 2
	bubble.visible = false
	add_child(bubble)
	mark = Label3D.new()
	mark.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	mark.position = Vector3(0, 2.0, 0)
	mark.font_size = 120
	mark.pixel_size = 0.003
	mark.outline_size = 30
	mark.text = "?"
	mark.no_depth_test = true
	mark.render_priority = 3
	mark.outline_render_priority = 2
	mark.outline_modulate = Color(0.15, 0.1, 0.08)
	mark.visible = false
	add_child(mark)
	Mk.merge_pivots(model)

func look_dir() -> Vector3:
	var a := yaw + head_yaw
	return Vector3(-sin(a), 0, -cos(a))

func eye() -> Vector3:
	return global_position + Vector3(0, EYE_H, 0)

func say(text: String, t := 1.4) -> void:
	bubble.text = text
	bubble.visible = true
	hey_t = t
	said.emit(text)

func _physics_process(dt: float) -> void:
	hey_t = maxf(0.0, hey_t - dt)
	heart_cd = maxf(0.0, heart_cd - dt)
	if hey_t <= 0.0:
		bubble.visible = false
	match state:
		"routine": _routine(dt)
		"look_at": _look_at(dt)
		"hey": _hey(dt)
		"fetch": _fetch(dt)
		"carry": _carry(dt)
		"place": _place(dt)
	_sight(dt)
	_animate(dt)
	rotation.y = yaw
	fan_cd -= 1
	if fan_cd <= 0 or absf(wrapf(yaw + head_yaw - _fan_yaw_drawn, -PI, PI)) > 0.04:
		_draw_fan()
		fan_cd = 4

## --- routine and reactions ---------------------------------------------
func _routine(dt: float) -> void:
	var s: Dictionary = routine[step]
	if s.has("go"):
		if path.is_empty():
			_path_to(s["go"])
		if _walk(dt):
			_next_step()
	elif s.has("face"):
		_turn_to(s["face"], dt)
		step_t += dt
		if s.get("sweep", false):
			head_yaw = sin(step_t * 1.6) * 0.6
		else:
			head_yaw = move_toward(head_yaw, 0.0, dt * 2.0)
		if step_t >= s["t"]:
			_next_step()
	elif s.has("hm"):
		# the tell before turning round: a hum note and the head turns first
		if step_t == 0.0:
			say("Hm", s["hm"] + 0.2)
		step_t += dt
		head_yaw = move_toward(head_yaw, 0.9, dt * 1.5)
		if step_t >= s["hm"]:
			_next_step()

func _next_step() -> void:
	step = (step + 1) % routine.size()
	step_t = 0.0
	path = PackedVector3Array()

func _look_at(dt: float) -> void:
	var d := look_point - global_position
	_turn_to(atan2(-d.x, -d.z), dt)
	head_yaw = move_toward(head_yaw, 0.0, dt * 3.0)
	look_t -= dt
	if look_t <= 0.0:
		mark.visible = false
		state = "routine"
		path = PackedVector3Array()

func _hey(dt: float) -> void:
	var d := dog.global_position - global_position
	_turn_to(atan2(-d.x, -d.z), dt * 2.0)
	look_t -= dt
	if look_t <= 0.0:
		_start_fetch()

func _start_fetch() -> void:
	if queue.is_empty():
		state = "routine"
		path = PackedVector3Array()
		return
	fetch_item = queue.pop_front()
	state = "fetch"
	_path_to(fetch_item.grab_point())

func _fetch(dt: float) -> void:
	if fetch_item.state == "delivered" or fetch_item.state == "home":
		# it got home some other way; nothing to fetch
		_start_fetch()
		return
	if _walk(dt, 0.55):
		bend_t = 0.7
		state = "place"
		_after_bend = "pick"

var _after_bend := ""
func _place(dt: float) -> void:
	bend_t -= dt
	if bend_t > 0.0:
		return
	if _after_bend == "pick":
		if fetch_item.state == "carried" or fetch_item.state == "delivered":
			_start_fetch()
			return
		fetch_item.on_fetched(hand)
		state = "carry"
		_path_to(_home_stand(fetch_item))
	else:
		fetch_item.return_home()
		fetch_item = null
		awareness = 0.0
		_start_fetch()

func _carry(dt: float) -> void:
	if _walk(dt, 0.35):
		var hp := fetch_item.home.origin - global_position
		yaw = wrapf(atan2(-hp.x, -hp.z), -PI, PI)
		bend_t = 0.5
		state = "place"
		_after_bend = "put"

## Where to stand to put an item back.
func _home_stand(it: Item) -> Vector3:
	var h := it.home.origin
	match it.kind:
		"loaf": return Vector3(4.45, 0, h.z)
		"sausages": return Vector3(h.x - 0.45, 0, h.z)
		"platter", "bun": return Vector3(h.x, 0, h.z + 0.55)
	return h

func hear_bark(p: Vector3, radius: float) -> bool:
	if global_position.distance_to(p) > radius:
		return false
	if state == "routine" or state == "look_at":
		state = "look_at"
		look_point = p
		look_t = 3.0
		mark.text = "?"
		mark.visible = true
		mark.modulate = Color(1, 1, 1)
		path = PackedVector3Array()
		return true
	return false

## --- movement ------------------------------------------------------------
func _path_to(p: Vector3) -> void:
	var map := get_world_3d().navigation_map
	if NavigationServer3D.map_get_iteration_id(map) == 0:
		path = PackedVector3Array([Vector3(p.x, 0, p.z)])
		path_i = 0
		return
	var a := NavigationServer3D.map_get_closest_point(map, global_position)
	var b := NavigationServer3D.map_get_closest_point(map, Vector3(p.x, 0, p.z))
	path = NavigationServer3D.map_get_path(map, a, b, true)
	if path.is_empty():
		path = PackedVector3Array([Vector3(p.x, 0, p.z)])
	path_i = 0

## Walk along the path. True when arrived (within tol of the end).
func _walk(dt: float, tol := 0.08) -> bool:
	if path.is_empty():
		return true
	while path_i < path.size():
		var tgt := path[path_i]
		tgt.y = 0
		var d := tgt - Vector3(global_position.x, 0, global_position.z)
		var last := path_i == path.size() - 1
		if d.length() < (tol if last else 0.12):
			path_i += 1
			continue
		_turn_to(atan2(-d.x, -d.z), dt)
		head_yaw = move_toward(head_yaw, 0.0, dt * 2.0)
		var step_len := minf(WALK * dt, d.length())
		global_position += d.normalized() * step_len
		_walk_phase += dt * 6.0
		return false
	return true

func _turn_to(a: float, dt: float) -> void:
	yaw = wrapf(yaw + clampf(wrapf(a - yaw, -PI, PI), -TURN * dt, TURN * dt), -PI, PI)

## --- sight -----------------------------------------------------------------
func can_see(p: Vector3) -> bool:
	var e := eye()
	var to := p - e
	var dist := to.length()
	if dist > RANGE or dist < 0.05:
		return false
	var ld := look_dir()
	var look := Vector3(ld.x * cos(deg_to_rad(DOWN)), -sin(deg_to_rad(DOWN)), ld.z * cos(deg_to_rad(DOWN)))
	if rad_to_deg(look.angle_to(to)) > HALF_ANGLE:
		return false
	var q := PhysicsRayQueryParameters3D.create(e, p, Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
	return get_world_3d().direct_space_state.intersect_ray(q).is_empty()

func _sight(dt: float) -> void:
	sees_dog = false
	if dog == null:
		return
	var busy := state == "hey" or state == "place"
	if not dog.in_cover():
		var back := dog.global_position + Vector3(0, 0.45, 0)
		var nose := dog.mouth_pos()
		sees_dog = can_see(back) or can_see(nose)
	var food := dog.carrying != null and dog.carrying.is_food()
	var home_safe: bool = room.on_bed(dog.global_position)
	sees_food = sees_dog and food and not home_safe
	if sees_food and not busy:
		var d := global_position.distance_to(dog.global_position)
		var fill := lerpf(50.0, 10.0, clampf((d - 5.0) / 9.0, 0.0, 1.0))
		if dog.ground_speed > 4.5:
			fill *= 1.5
		awareness = minf(100.0, awareness + fill * dt)
		mark.text = "?"
		mark.visible = true
		var k := awareness / 100.0
		mark.modulate = Color(1, 1.0 - 0.5 * k, 0.3 * (1.0 - k))
		mark.scale = Vector3.ONE * (0.7 + 0.6 * k)
		if awareness >= 100.0:
			_caught()
	else:
		awareness = maxf(0.0, awareness - 15.0 * dt)
		if state != "look_at":
			# no "?" on top of a spoken word
			mark.visible = awareness > 1.0 and not (bubble.visible and hey_t > 0.0)
			mark.scale = Vector3.ONE * (0.7 + 0.6 * awareness / 100.0)
	# a sitting dog with an empty mouth, in plain view: a soft word
	if sees_dog and dog.sitting and dog.carrying == null and heart_cd <= 0.0 and state == "routine":
		say("Aww", 1.2)
		heart_cd = 20.0

## The dog took something while seen: instant (canon C§6.1).
func on_dog_grabbed(it: Item) -> void:
	if sees_dog and not room.on_bed(dog.global_position) and state != "place":
		awareness = 100.0
		_caught()

func _caught() -> void:
	var it := dog.carrying
	if it == null:
		return
	hey_count += 1
	last_hey = {"dog": Item._v(dog.global_position), "item": it.kind, "watcher": Item._v(global_position), "step": step, "state": state, "look_yaw": snappedf(yaw + head_yaw, 0.01)}
	awareness = 100.0
	say("Hey", 1.6)
	dog.caught()
	if not queue.has(it) and it != fetch_item:
		queue.append(it)
	if state == "routine" or state == "look_at":
		state = "hey"
		look_t = 0.8
		path = PackedVector3Array()
	mark.visible = false

## --- drawing ---------------------------------------------------------------
func _animate(dt: float) -> void:
	head.rotation.y = head_yaw
	var walking: bool = (state == "fetch" or state == "carry" or (state == "routine" and routine[step].has("go"))) and not path.is_empty()
	var sw := sin(_walk_phase) * 0.35 if walking else 0.0
	arm_l.rotation.x = sw
	arm_r.rotation.x = -sw
	if state == "hey" or hey_t > 0.8 and bubble.text == "Hey":
		arm_r.rotation.x = 1.3     # pointing
	if fetch_item and state == "carry":
		arm_r.rotation.x = 0.7
	var bend := 0.0
	if state == "place":
		bend = 0.5
	model.rotation.x = lerpf(model.rotation.x, -bend, minf(1.0, dt * 8.0))

func _draw_fan() -> void:
	# The view cone on the floor, clipped by walls and furniture (rays at dog
	# height) and with the under-table cover cut out, so what is drawn is what
	# the watcher can see.
	_fan_yaw_drawn = yaw + head_yaw
	fan_mesh.clear_surfaces()
	var space := get_world_3d().direct_space_state
	var o := Vector3(global_position.x, 0.4, global_position.z)
	var a0 := yaw + head_yaw
	var half := deg_to_rad(HALF_ANGLE)
	var ends: Array[float] = []
	for i in FAN_ANGLES + 1:
		var a := a0 - half + 2.0 * half * i / FAN_ANGLES
		var dir := Vector3(-sin(a), 0, -cos(a))
		var q := PhysicsRayQueryParameters3D.create(o, o + dir * 9.0, Mk.L_WORLD, [dog.get_rid()])
		var hit := space.intersect_ray(q)
		ends.append(o.distance_to(hit.position) if hit else 9.0)
	var k := awareness / 100.0
	var col := Color(1.0, 0.92 - 0.45 * k, 0.55 - 0.4 * k, 0.2 + 0.12 * k)
	var y := 0.018
	fan_mesh.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	var n := 0
	for i in FAN_ANGLES:
		var aa := a0 - half + 2.0 * half * i / FAN_ANGLES
		var ab := a0 - half + 2.0 * half * (i + 1) / FAN_ANGLES
		var da := Vector3(-sin(aa), 0, -cos(aa))
		var db := Vector3(-sin(ab), 0, -cos(ab))
		var rmax := minf(ends[i], ends[i + 1])
		for j in FAN_STEPS:
			var r1 := FAN_R0 + (rmax - FAN_R0) * j / FAN_STEPS
			var r2 := FAN_R0 + (rmax - FAN_R0) * (j + 1) / FAN_STEPS
			if r2 <= r1:
				continue
			var mid := o + (da + db).normalized() * (r1 + r2) * 0.5
			if room.in_cover(mid):
				continue
			var fade := 1.0 - 0.6 * float(j) / FAN_STEPS
			var c := Color(col.r, col.g, col.b, col.a * fade)
			var p1 := Vector3(o.x + da.x * r1, y, o.z + da.z * r1)
			var p2 := Vector3(o.x + db.x * r1, y, o.z + db.z * r1)
			var p3 := Vector3(o.x + db.x * r2, y, o.z + db.z * r2)
			var p4 := Vector3(o.x + da.x * r2, y, o.z + da.z * r2)
			for v in [p1, p2, p3, p1, p3, p4]:
				fan_mesh.surface_set_color(c)
				fan_mesh.surface_add_vertex(v)
			n += 1
	if n == 0:
		fan_mesh.surface_set_color(Color(0, 0, 0, 0))
		fan_mesh.surface_add_vertex(o)
		fan_mesh.surface_add_vertex(o)
		fan_mesh.surface_add_vertex(o)
	fan_mesh.surface_end()

func snapshot() -> Dictionary:
	return {
		"state": state, "step": step, "pos": Item._v(global_position), "yaw": snappedf(yaw, 0.001),
		"look_yaw": snappedf(yaw + head_yaw, 0.001), "awareness": snappedf(awareness, 0.1),
		"sees_dog": sees_dog, "sees_food": sees_food, "hey": hey_count, "bubble": bubble.text if bubble.visible else "",
		"fetch": fetch_item.kind if fetch_item else "", "queue": queue.size(),
		"routine_step": routine[step].keys()[0], "step_t": snappedf(step_t, 0.01), "last_hey": last_hey,
	}
