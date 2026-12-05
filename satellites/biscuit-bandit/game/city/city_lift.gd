class_name CityLift
extends Node3D
## THE LIFT, A FUNNEL. The car belongs to neither chunk. She walks in; after a
## moment the doors shut; while they are shut and the numbers count up, the chunk
## she left is let go and the one ahead is built a slice a frame; the car rises
## with her (she is carried, ears and all); it waits near the top if the roof is
## not ready yet; a ding, the doors open on the roof garden. And back down.
## A camera in the car's corner shows her and the numbers while the doors are shut,
## then hands the picture back to the follow camera.

const W := 3.2                # inside: x
const D := 3.0                # inside: z (the doors on the +z side)
const H := 2.7
const DOOR := 1.6
const V_MAX := 12.0           # metres a second
const ACC := 2.6
const DOOR_T := 0.9           # seconds to shut or open
const WAIT_IN := 1.1          # seconds she stands inside before the doors shut

var main                       # CityMain
var bottom := 0.0              # the car's y at the street (its floor top at PAV)
var top := 0.0
var state := "open"           # open, shutting, riding, opening
var at_top := false
var door_k := 1.0              # 1 open, 0 shut
var inside_t := 0.0
var was_out := false           # she has been outside since the doors last opened
var v := 0.0
var ride_dir := 0
var door_l: MeshInstance3D
var door_r: MeshInstance3D
var door_cs: CollisionShape3D
var body: StaticBody3D
var cam: Camera3D
var display: Label3D
var display_out: Label3D
var rides := 0
var ride_frames := 0
var held_frames := 0           # frames the car waited near the end for the chunk ahead
var on_ride_start := Callable()
var on_ride_end := Callable()

func setup(m, lift_rect: Rect2, y_bottom: float, y_top: float) -> void:
	main = m
	bottom = y_bottom
	top = y_top
	name = "Lift"
	position = Vector3(lift_rect.get_center().x, bottom, lift_rect.get_center().y)
	_build()

func _build() -> void:
	var g := CityGeo.new()
	g.begin("car")
	var wood := Color(0.55, 0.36, 0.24)
	var cream := Color(0.93, 0.9, 0.82)
	var P := CityStreet.PAV
	# floor (a carpet), walls (wood below, cream above, a mirror at the back), the ceiling's light
	g.slab(Vector3(-W * 0.5, P - 0.2, -D * 0.5), Vector3(W * 0.5, P, D * 0.5), Color(0.5, 0.18, 0.2))
	g.slab(Vector3(-W * 0.5 - 0.1, P, -D * 0.5 - 0.1), Vector3(W * 0.5 + 0.1, P + 1.0, -D * 0.5), wood)
	g.slab(Vector3(-W * 0.5 - 0.1, P + 1.0, -D * 0.5 - 0.1), Vector3(W * 0.5 + 0.1, P + H, -D * 0.5), cream)
	g.slab(Vector3(-1.0, P + 1.05, -D * 0.5 + 0.0), Vector3(1.0, P + 2.3, -D * 0.5 + 0.02), Color(0.72, 0.8, 0.86))
	for sx: float in [-1.0, 1.0]:
		var x0: float = sx * W * 0.5
		var x1: float = sx * (W * 0.5 + 0.1)
		g.slab(Vector3(minf(x0, x1), P, -D * 0.5), Vector3(maxf(x0, x1), P + 1.0, D * 0.5), wood)
		g.slab(Vector3(minf(x0, x1), P + 1.0, -D * 0.5), Vector3(maxf(x0, x1), P + H, D * 0.5), cream)
		# the handrail
		g.box(Vector3(0.05, 0.05, D - 0.4), Vector3(sx * (W * 0.5 - 0.08), P + 0.9, 0), CityStreet.C_GOLD)
	# the front wall either side of the doorway, and over it
	g.slab(Vector3(-W * 0.5 - 0.1, P, D * 0.5), Vector3(-DOOR * 0.5, P + H, D * 0.5 + 0.12), cream)
	g.slab(Vector3(DOOR * 0.5, P, D * 0.5), Vector3(W * 0.5 + 0.1, P + H, D * 0.5 + 0.12), cream)
	g.slab(Vector3(-DOOR * 0.5, P + 2.45, D * 0.5), Vector3(DOOR * 0.5, P + H, D * 0.5 + 0.12), cream)
	# the button panel by the door (gold buttons at her nose's height too)
	g.slab(Vector3(DOOR * 0.5 + 0.15, P + 0.5, D * 0.5 - 0.04), Vector3(DOOR * 0.5 + 0.45, P + 1.6, D * 0.5), Color(0.3, 0.28, 0.26))
	for k in 6:
		g.sph(0.04, Vector3(DOOR * 0.5 + 0.3, P + 0.6 + k * 0.17, D * 0.5 - 0.05), Color(1.0, 0.85, 0.5, CityGeo.A_LAMP), Vector3.ONE, 6, 3)
	g.slab(Vector3(-W * 0.5 - 0.1, P + H, -D * 0.5 - 0.1), Vector3(W * 0.5 + 0.1, P + H + 0.15, D * 0.5 + 0.12), cream.darkened(0.1))
	g.slab(Vector3(-0.8, P + H - 0.02, -0.8), Vector3(0.8, P + H, 0.8), Color(1.0, 0.96, 0.85, CityGeo.A_LAMP))
	# under the car and over it (seen only in the shaft)
	g.slab(Vector3(-W * 0.5 - 0.1, P - 0.6, -D * 0.5 - 0.1), Vector3(W * 0.5 + 0.1, P - 0.2, D * 0.5 + 0.12), CityStreet.C_METAL)
	var mi := MeshInstance3D.new()
	mi.name = "Car"
	mi.mesh = g.one_mesh()
	mi.material_override = CityGeo.city_mat()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 30.0          # inside the tower: from the avenue it is behind walls anyway
	add_child(mi)
	# the two doors (brass), each its own small mesh that slides
	for s: float in [-1.0, 1.0]:
		var dg := CityGeo.new()
		dg.begin("door")
		dg.slab(Vector3(-DOOR * 0.25, P, -0.04), Vector3(DOOR * 0.25, P + 2.45, 0.04), CityStreet.C_GOLD.darkened(0.1))
		dg.slab(Vector3(-DOOR * 0.25 + 0.08, P + 0.2, 0.04), Vector3(DOOR * 0.25 - 0.08, P + 2.25, 0.05), CityStreet.C_GOLD.lightened(0.08))
		var dm := MeshInstance3D.new()
		dm.mesh = dg.one_mesh()
		dm.material_override = CityGeo.city_mat()
		dm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(dm)
		if s < 0:
			door_l = dm
		else:
			door_r = dm
	# solids: floor, walls, front pieces, the doors when shut
	body = StaticBody3D.new()
	body.collision_layer = Mk.L_WORLD
	body.collision_mask = 0
	add_child(body)
	_cs(Vector3(W + 0.2, 0.4, D + 0.2), Vector3(0, P - 0.2, 0))
	_cs(Vector3(W + 0.2, H, 0.1), Vector3(0, P + H * 0.5, -D * 0.5 - 0.05))
	_cs(Vector3(0.1, H, D), Vector3(-W * 0.5 - 0.05, P + H * 0.5, 0))
	_cs(Vector3(0.1, H, D), Vector3(W * 0.5 + 0.05, P + H * 0.5, 0))
	_cs(Vector3(W * 0.5 - DOOR * 0.5 + 0.1, H, 0.12), Vector3(-(W * 0.5 + DOOR * 0.5) * 0.5, P + H * 0.5, D * 0.5 + 0.06))
	_cs(Vector3(W * 0.5 - DOOR * 0.5 + 0.1, H, 0.12), Vector3((W * 0.5 + DOOR * 0.5) * 0.5, P + H * 0.5, D * 0.5 + 0.06))
	_cs(Vector3(W + 0.2, 0.2, D + 0.2), Vector3(0, P + H + 0.08, 0))
	door_cs = _cs(Vector3(DOOR, H, 0.12), Vector3(0, P + H * 0.5, D * 0.5 + 0.06))
	# the numbers, over the door inside (and the same over the lobby's doors outside is the lobby's board)
	display = Label3D.new()
	display.name = "Floor"
	display.text = "1"
	display.font_size = 64
	display.pixel_size = 0.004
	display.modulate = Color(1.0, 0.72, 0.3)
	display.outline_size = 8
	display.outline_modulate = Color(0.1, 0.06, 0.04)
	display.position = Vector3(0, P + 2.58, D * 0.5 - 0.02)
	display.rotation = Vector3(0, PI, 0)
	add_child(display)
	# the camera in the car's top corner (current only while the doors are shut)
	cam = Camera3D.new()
	cam.name = "RideCam"
	cam.fov = 70.0
	cam.near = 0.05
	cam.far = 30.0
	cam.position = Vector3(-W * 0.5 + 0.25, P + H - 0.25, -D * 0.5 + 0.3)
	add_child(cam)
	cam.look_at_from_position(cam.position, Vector3(0.4, P + 0.5, D * 0.5 - 0.6), Vector3.UP)
	_doors()

func _cs(size: Vector3, pos: Vector3) -> CollisionShape3D:
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = size
	cs.shape = bs
	cs.position = pos
	body.add_child(cs)
	return cs

func _doors() -> void:
	var off := DOOR * 0.25 + door_k * (DOOR * 0.5 - 0.05)
	door_l.position = Vector3(-off, 0, D * 0.5 + 0.06)
	door_r.position = Vector3(off, 0, D * 0.5 + 0.06)
	door_cs.disabled = door_k > 0.5

## Is she in the car (and how far in from the doors)?
func has_dog(p: Vector3) -> bool:
	var l := p - global_position
	return absf(l.x) < W * 0.5 and l.z > -D * 0.5 and l.z < D * 0.5 and absf(l.y - CityStreet.PAV) < 1.2

func floor_no() -> int:
	return clampi(1 + int((position.y - bottom) / CityStreet.FL + 0.5), 1, CityStreet.TOWER_FLOORS)

## Every physics frame, before the dog moves (CityMain calls it first).
func tick(dt: float) -> void:
	var dog: Node3D = main.dog
	var inside := has_dog(dog.global_position)
	match state:
		"open":
			if not inside:
				was_out = true
				inside_t = 0.0
			elif was_out and (dog.global_position - global_position).z < D * 0.5 - 0.7:
				inside_t += dt
				if inside_t > WAIT_IN:
					state = "shutting"
					ride_dir = -1 if at_top else 1
					if on_ride_start.is_valid():
						on_ride_start.call(ride_dir)
		"shutting":
			door_k = maxf(0.0, door_k - dt / DOOR_T)
			if door_k <= 0.0:
				state = "riding"
				v = 0.0
				ride_frames = 0
				carry_off = dog.global_position - global_position
				carry_off.y = CityStreet.PAV + 0.06
				dog.set_physics_process(false)
				dog.velocity = Vector3.ZERO
				main.lift_doors_shut(ride_dir)
		"riding":
			ride_frames += 1
			var goal := top if ride_dir > 0 else bottom
			var rem := absf(goal - position.y)
			var ready: bool = main.lift_ahead_ready(ride_dir)
			var stop_short := 0.0 if ready else 6.0
			var vmax := minf(V_MAX, sqrt(2.0 * ACC * maxf(rem - stop_short, 0.0)))
			if not ready and rem < 8.0:
				held_frames += 1
			v = minf(v + ACC * dt, vmax)
			var dy := minf(v * dt, rem) * ride_dir
			if rem - absf(dy) < 0.01 and ready:
				dy = goal - position.y
			position.y += dy
			# she rides held to the car's floor (a static floor moved 0.2 m a frame lets a body slip
			# through it), her body posed here: ears lift as it starts and settle, she watches the numbers
			dog.global_position = global_position + carry_off
			_pose_rider(dt, dy / maxf(dt, 0.0001))
			display.text = str(floor_no())
			if absf(goal - position.y) < 0.005 and ready:
				state = "opening"
				at_top = ride_dir > 0
				dog.global_position = global_position + carry_off
				dog.velocity = Vector3.ZERO
				dog.set_physics_process(true)
				rides += 1
				main.lift_arrived(ride_dir)
		"opening":
			door_k = minf(1.0, door_k + dt / DOOR_T)
			if door_k >= 1.0:
				state = "open"
				was_out = false
				inside_t = 0.0
				if on_ride_end.is_valid():
					on_ride_end.call(ride_dir)
	_doors()

var carry_off := Vector3.ZERO
var _vy := 0.0
func _pose_rider(dt: float, vy: float) -> void:
	var b: Node3D = main.dog.body
	if b == null or not b.has_method("animate"):
		return
	var acc := (vy - _vy) / maxf(dt, 0.0001)
	_vy = vy
	var lift_k := clampf(-acc * 0.12, -1.0, 1.0)
	if b.has_method("set_gait"):
		b.call("set_gait", "stand")
	b.call("set_channels", {"look": display.global_position, "ear_l": lift_k, "ear_r": lift_k, "ear_alert": 0.6, "tail_wag": 0.5, "tail_rate": 2.2, "tail_height": 0.4, "brow": 0.5})
	b.call("animate", dt, 0.0, 0.6, false, false, false)

func riding() -> bool:
	return state != "open"
