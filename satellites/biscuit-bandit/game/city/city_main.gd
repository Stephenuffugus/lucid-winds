extends MischiefHost
class_name CityMain
## THE CITY: the start scene of the CITY lane (BB_SCENE=res://city/city.tscn).
## The street lane's dog, camera, controls and sounds in the first city chunk: a
## street of big buildings (CityStreet), the city past it as far shapes (CityFar),
## and two FUNNELS: the lift up the tower to the roof garden (CityLift; the roof is
## its own chunk, CityRoof) and the little ferry across the bay to the island with
## the statue (CityFerry; the island is its own chunk, CityIsland). Only the chunk
## she is in is built; inside a funnel the one behind is let go and the one ahead
## is built a slice a frame. No loading screen.
##   web:      ?open=street|quay  [&test=1]
##   headless: godot ... res://city/city.tscn -- open=quay

const CamScript := preload("res://scripts/follow_cam.gd")
const BUDGET_US := 3000          # building in the open (a chunk she walks into: never, today)
const FUN_BUDGET_US := 700       # building inside a funnel (the town's number): no ride frame longer than a street frame

var args := {}
var test_mode := false
var cw: CityWorld
var env: Environment
var sun: DirectionalLight3D
var dome: MeshInstance3D
var chunks := {}
var lift: CityLift
var ferry: CityFerry
var fun := ""                    # "", "lift", "ferry": the funnel she is in
var budget_us := BUDGET_US
var drive := Vector3.ZERO        # tests steer here (world direction), as a stick would
var drive_run := false
var hold := false
var view_name := ""
var settle_frames := 0
var blob: MeshInstance3D
var rescuing := false
var paddle_to := Vector3.ZERO
var paddle_out := Vector3.ZERO
var rescues := 0
var paddle_still := false        # pictures only: she treads water where she is
var water_t := 0.0
var worst_water_t := 0.0
# the timer: every frame's own time (wall clock between frames) and its build slices
var log_frames := false
var frame_log: Array = []        # [us, cpu_us, tag]
var _last_us := 0
var _last_cpu := 0
var opening := "street"
var below: CityBelow
var scope: CityScope
var scope_statue: Node3D
const SCOPE_AT := Vector3(30.8, 0.0, -15.2)

func _ready() -> void:
	InputSetup.ensure()
	_args()
	test_mode = args.get("test", "") == "1" or DisplayServer.get_name() == "headless"
	opening = str(args.get("open", "street"))
	CityIsland.grey = str(args.get("grey", "0")) == "1"
	CityFerry.grey = str(args.get("grey", "0")) == "1"
	_env()
	cw = CityWorld.new()
	cw.name = "World"
	cw.main = self
	world = cw
	add_child(cw)
	sfx = preload("res://street/street_sfx.gd").new()
	add_child(sfx)
	chunks["street"] = CityChunk.new("street", self, func(ch): return CityStreet.plan(ch, self))
	chunks["roof"] = CityChunk.new("roof", self, func(ch): return CityRoof.plan(ch, self))
	chunks["island"] = CityChunk.new("island", self, func(ch): return CityIsland.plan(ch, self))
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = world
	add_child(dog)
	CastRig.the_dog = dog
	lift = CityLift.new()
	add_child(lift)
	lift.setup(self, CityStreet.LIFT, 0.0, CityStreet.roof_y() - CityStreet.PAV)
	ferry = CityFerry.new()
	add_child(ferry)
	ferry.setup(self)
	_thin_dog_shadows.call_deferred()
	cam = CamScript.new()
	cam.name = "Camera"
	cam.dog = dog
	cam.room = world
	add_child(cam)
	cam.far = 900.0
	cam.current = true
	ui = preload("res://street/street_ui.gd").new()
	add_child(ui)
	ui.pressed.connect(_on_ui)
	ui.orbit.connect(func(dx, dy): cam.orbit(dx, dy))
	dog.sound.connect(func(nm): sfx.play(nm))
	dog.barked.connect(func(p, r, _m):
		for k in reactors:
			reactors[k].on_bark(p, r)
		ferry.on_bark(p))
	_prewarm()
	below = CityBelow.new()
	add_child(below)
	_build_scope_statue()
	_open(opening)
	_bridge()

## Where play starts: the opening chunk is built now (while the page loads), the dog set down.
func _open(where: String) -> void:
	match where:
		"island", "lawn":
			chunks["island"].build_now()
			ferry.side = "isle"
			ferry._place(CityFerry.DOCK_ISLE, CityFerry.YAW_ISLE)
			ferry._gate(true)
			_put(Vector3(165.0, CityIsland.PAV, 0.6), Vector3(1, 0, 0))
		"roof":
			chunks["roof"].build_now()
			lift.position.y = lift.top
			lift.at_top = true
			lift.display.text = str(lift.floor_no())
			_put(Vector3(21.5, CityStreet.roof_y(), -16.5), Vector3(0.6, 0, 1))
		"quay":
			chunks["street"].build_now()
			# on the quay north of the berth: the whole boat side-on in the middle (bow, hull, funnel, the skipper),
			# the statue clear of it on the left (5 Dec: back a little so the bow is in the frame too)
			_put(Vector3(38.0, CityStreet.PAV, -7.5), Vector3(0.94, 0, 0.34))
		"lobby":
			chunks["street"].build_now()
			_put(Vector3(21.5, CityStreet.PAV, -13.5), Vector3(0, 0, -1))
		_:
			chunks["street"].build_now()
			# second one: on the south pavement at the west end, looking east down the avenue,
			# the towers either side and the water and the statue at its end
			_put(Vector3(-40.0, CityStreet.PAV, 8.0), Vector3(1, 0, -0.08))
	_far_vis()
	cam.user_pitch = 0.0
	cam.idle_t = -1.0
	cam.snap()

func _put(p: Vector3, d: Vector3) -> void:
	dog.global_position = p + Vector3(0, 0.06, 0)
	dog.velocity = Vector3.ZERO
	dog.heading = atan2(-d.x, -d.z)
	dog.rotation.y = dog.heading
	if cam:
		cam.cam_yaw = dog.heading
		cam.snap()

static var test_args := {}
func _args() -> void:
	for k in test_args:
		args[k] = test_args[k]
	if OS.has_feature("web"):
		var q := str(JavaScriptBridge.eval("location.search", true)).trim_prefix("?")
		for kv in q.split("&", false):
			var p := kv.split("=")
			args[p[0]] = p[1] if p.size() > 1 else "1"
	for a in OS.get_cmdline_user_args():
		var p := a.split("=")
		args[p[0]] = p[1] if p.size() > 1 else "1"

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.74, 0.82, 0.9)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.68, 0.73, 0.8)
	e.ambient_light_energy = 0.42
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	e.fog_enabled = true
	e.fog_light_color = Color(0.78, 0.84, 0.9)
	e.fog_density = 0.0016
	e.fog_sky_affect = 0.0
	we.environment = e
	env = e
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-55, 150, 0)
	sun.light_energy = 0.74
	sun.light_color = Color(1.0, 0.95, 0.86)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.7
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 12.0
	add_child(sun)
	var sm := SphereMesh.new()
	sm.radius = 880.0
	sm.height = 1760.0
	sm.radial_segments = 12
	sm.rings = 6
	var arr := sm.get_mesh_arrays()
	var cols := PackedColorArray()
	for v in (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array):
		var k := clampf(v.y / 880.0, -1.0, 1.0)
		var c := Color(0.82, 0.87, 0.92).lerp(Color(0.36, 0.58, 0.88), clampf(k * 1.6, 0.0, 1.0))
		if k < 0.0:
			c = Color(0.82, 0.87, 0.92).lerp(Color(0.3, 0.45, 0.55), clampf(-k * 3.0, 0.0, 1.0))
		cols.append(c)
	arr[Mesh.ARRAY_COLOR] = cols
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.vertex_color_use_as_albedo = true
	m.cull_mode = BaseMaterial3D.CULL_FRONT
	m.disable_fog = true
	m.disable_receive_shadows = true
	dome = MeshInstance3D.new()
	dome.mesh = am
	dome.material_override = m
	dome.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	dome.name = "SkyDome"
	add_child(dome)

# ---------------------------------------------------------------- input and frames
func _on_ui(id: String) -> void:
	match id:
		"grab": _grab_or_scope()
		"jump": dog.jump()
		"bark": dog.bark()
		"sit": dog.toggle_sit()
		"turn": dog.turn_item()

func _unhandled_input(ev: InputEvent) -> void:
	if ev.is_action_pressed("grab"):
		_grab_or_scope()
	elif ev.is_action_pressed("jump"):
		dog.jump()
	elif ev.is_action_pressed("bark"):
		dog.bark()
	elif ev.is_action_pressed("sit"):
		dog.toggle_sit()

func _physics_process(dt: float) -> void:
	# the funnels move first, carrying her, before she moves herself
	lift.tick(dt)
	if not _freeze_ferry:
		ferry.tick(dt)
	if rescuing:
		_paddle(dt)
	elif hold or (scope != null and is_instance_valid(scope) and scope.looking()):
		dog.move_input = Vector3.ZERO
		cam.idle_t = 0.0
		# a held view keeps her facing where the view set her (left alone she turns round to the lens)
		dog.heading = view_heading
		dog.rotation.y = view_heading
	else:
		var v := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
		if ui.move_vec.length() > v.length():
			v = ui.move_vec
		var cy: float = cam.cam_yaw
		var fwd := Vector3(-sin(cy), 0, -cos(cy))
		var right := Vector3(cos(cy), 0, -sin(cy))
		var w := right * v.x - fwd * v.y
		dog.move_input = w.normalized() if w.length() > 1.0 else w
		dog.sprint_input = Input.is_action_pressed("sprint") or ui.run_on
		if drive.length() > 0.01:
			dog.move_input = drive
			dog.sprint_input = drive_run
		_water_check(dt)
	_lookout(dt)
	cam.portrait = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x
	mischief_tick(dt)
	_blob()

func _process(_dt: float) -> void:
	# the timer: this frame's own time, everything the engine did since the last frame
	var now := Time.get_ticks_usec()
	var cpu := TownStream.cpu_ns()
	if log_frames and _last_us > 0:
		frame_log.append([now - _last_us, (cpu - _last_cpu) / 1000 if cpu >= 0 else -1, fun if fun != "" else _where_tag()])
	_last_us = now
	_last_cpu = cpu
	# build and let go: one chunk's share a frame
	var b := FUN_BUDGET_US if fun != "" else budget_us
	for k in chunks:
		var ch: CityChunk = chunks[k]
		if ch.state == "dropping":
			ch.step(b)
	for k in chunks:
		var ch: CityChunk = chunks[k]
		if ch.state == "building":
			ch.step(b)
			break
	_far_vis()
	if view_name != "":
		var all_ready := true
		for k in chunks:
			if chunks[k].state == "building":
				all_ready = false
		if all_ready:
			settle_frames += 1
			if settle_frames == 4 and OS.has_feature("web"):
				JavaScriptBridge.eval("window.bbView = '%s';" % view_name, true)
	var c: Camera3D = get_viewport().get_camera_3d()
	if c:
		dome.global_position = c.global_position

func _where_tag() -> String:
	return "street" if chunks["street"].state == "ready" else ("roof" if chunks["roof"].state == "ready" else "island")

## What the far shapes show: the street's own boxes only while the street is not built, the
## tower's top only while neither the street nor the roof is, her far shape while the island is not.
func _far_vis() -> void:
	var st: bool = chunks["street"].state == "ready"
	var rf: bool = chunks["roof"].state == "ready"
	var il: bool = chunks["island"].state == "ready"
	cw.far["self_body"].visible = not st
	cw.far["self_top"].visible = not st and not rf
	# from the roof: the city below (roofs, tanks, gardens, washing, the harbour, the tram, the boat,
	# people as dots), and a bluer, thinner haze so the far city keeps its colours and fades to blue
	if below:
		below.show_below(rf)
	# (and over the water and on the island: so the statue keeps her green and the far city its colours)
	var clear: bool = rf or il or fun == "ferry"
	var dens := 0.0008 if clear else 0.0012
	if env and env.fog_density != dens:
		env.fog_density = dens
		env.fog_light_color = Color(0.6, 0.72, 0.88) if clear else Color(0.7, 0.79, 0.9)
	cw.far["statue"].visible = not il and not (scope != null and is_instance_valid(scope) and scope.looking())
	cw.far["island"].visible = not il

# ---------------------------------------------------------------- the lift (CityLift calls these)
func lift_doors_shut(dir: int) -> void:
	fun = "lift"
	lift.cam.current = true
	var behind: CityChunk = chunks["street"] if dir > 0 else chunks["roof"]
	var ahead: CityChunk = chunks["roof"] if dir > 0 else chunks["street"]
	behind.drop()
	ahead.want()

func lift_ahead_ready(dir: int) -> bool:
	var ahead: CityChunk = chunks["roof"] if dir > 0 else chunks["street"]
	var behind: CityChunk = chunks["street"] if dir > 0 else chunks["roof"]
	return ahead.state == "ready" and behind.state == "none"

func lift_arrived(_dir: int) -> void:
	fun = ""
	cam.snap()
	cam.take_back(lift.cam, 0.8)

# ---------------------------------------------------------------- the ferry (CityFerry calls these)
var ferry_let_go := false
func ferry_departed(to_side: String) -> void:
	fun = "ferry"
	ferry_let_go = false
	var ahead: CityChunk = chunks["island"] if to_side == "isle" else chunks["street"]
	ahead.want()

## Far enough out (45 m from where she left), the chunk behind is let go (its far shapes stand in).
func ferry_progress(_u: float, from_dist: float, _rem: float) -> void:
	if not ferry_let_go and from_dist > 45.0:
		ferry_let_go = true
		var behind: CityChunk = chunks["street"] if ferry.side == "isle" else chunks["island"]
		behind.drop()

func ferry_ahead_ready(to_side: String) -> bool:
	var ahead: CityChunk = chunks["island"] if to_side == "isle" else chunks["street"]
	var behind: CityChunk = chunks["street"] if to_side == "isle" else chunks["island"]
	return ahead.state == "ready" and behind.state == "none"

func ferry_arrived(_side: String) -> void:
	fun = ""

## Which shore a point is on ("quay", "isle", or "" on the boat, in the water, in the lift, up high).
func shore_of(p: Vector3) -> String:
	if p.y < -0.3 or p.y > 3.0:
		return ""
	if ferry.on_deck(p):
		return ""
	if p.x < CityStreet.X1 and p.x > CityStreet.X0 - 1.0:
		return "quay"
	if CityIsland.GROUND.grow(0.5).has_point(Vector2(p.x, p.z)) or CityIsland.STAGE.grow(0.3).has_point(Vector2(p.x, p.z)):
		return "isle"
	return ""

func place_of(p: Vector3) -> String:
	if lift.has_dog(p):
		return "lift"
	if p.y > 50.0:
		return "roof"
	if ferry.on_deck(p):
		return "boat"
	if p.y < -0.3:
		return "water"
	var s := shore_of(p)
	if s == "isle":
		return "island"
	if CityStreet.LOBBY.has_point(Vector2(p.x, p.z)):
		return "lobby"
	if p.x > CityStreet.QX:
		return "quay"
	return "street"

# ---------------------------------------------------------------- the water is never a danger
## If she ever gets into the water: she paddles to the nearest steps, climbs out, shakes dry.
func _water_check(dt: float) -> void:
	var p := dog.global_position
	var in_water := p.y < -0.35 and not lift.has_dog(p) and (p.x > CityStreet.X1 - 0.5 or CityIsland.GROUND.grow(30).has_point(Vector2(p.x, p.z)))
	if not in_water:
		water_t = 0.0
		return
	rescuing = true
	rescues += 1
	dog.set_physics_process(false)
	dog.velocity = Vector3.ZERO
	var q := Vector3(CityStreet.X1 + 2.6, CityStreet.WATER_Y - 0.28, (CityStreet.STEPS_Z.x + CityStreet.STEPS_Z.y) * 0.5)
	var qo := Vector3(CityStreet.X1 - 1.6, CityStreet.PAV, q.z)
	var i := Vector3(CityIsland.GROUND.position.x - 2.6, CityStreet.WATER_Y - 0.28, CityIsland.STEPS.y + 1.2)
	var io := Vector3(CityIsland.GROUND.position.x + 1.6, CityIsland.PAV, i.z)
	if p.distance_to(q) <= p.distance_to(i):
		paddle_to = q
		paddle_out = qo
	else:
		paddle_to = i
		paddle_out = io
	sfx.play("splash")

func _paddle(dt: float) -> void:
	water_t += dt
	worst_water_t = maxf(worst_water_t, water_t)
	var p := dog.global_position
	var to := paddle_to - p
	to.y = 0
	var bob := sin(water_t * 7.0) * 0.04
	if paddle_still:
		dog.global_position = Vector3(p.x, paddle_to.y + bob, p.z)
		cam.idle_t = 0.0
		return
	if to.length() > 0.3:
		var d := to.normalized()
		p += d * minf(1.4 * dt, to.length())
		p.y = move_toward(p.y, paddle_to.y + bob, dt * 3.0)
		dog.heading = lerp_angle(dog.heading, atan2(-d.x, -d.z), minf(1.0, dt * 4.0))
		dog.rotation.y = dog.heading
		dog.global_position = p
		if dog.body:
			if dog.body.has_method("set_gait"):
				dog.body.call("set_gait", "trot")
			dog.body.call("set_channels", {"ear_l": -0.3, "ear_r": -0.3, "tail_height": 0.0, "pant": 0.4})
			dog.body.call("animate", dt, 1.4, 0.5, false, false, false)
		return
	# out at the steps: up onto the quay (or the island), a big shake
	dog.global_position = paddle_out + Vector3(0, 0.08, 0)
	dog.velocity = Vector3.ZERO
	dog.set_physics_process(true)
	rescuing = false
	water_t = 0.0
	if dog.has_method("shake_off"):
		dog.shake_off(1.4)
	sfx.play("shake")

# ---------------------------------------------------------------- people and dogs
## The street's people (5 Dec, second shift): a CROWD on each pavement (the CAST lane's extras,
## seven cheap people merged into one draw call plus one for their blob shadows: they walk, cross
## at the zebras, stop at the shop windows and turn their heads to her within 8 m); and the people
## who stay put, each the CAST lane's full person who answers a hello: the doorman at the tower's
## side door, the hot food cart's cook, one on a bench, one at a cafe table, three waiting at the
## avenue's crossing, one on the quay. Four dogs with their people (the cast's cheap dogs).
## And the birds (the street lane's flock: a run or a bark sends them up to the lamps and roofs).
func street_movers(ch: CityChunk) -> void:
	for side in ["n", "s"]:
		ch.jobs.append(func(): _lend_crowd(ch, side))
	var specs := _street_people()
	for k in specs.size():
		var sp: Dictionary = specs[k]
		ch.jobs.append(func(): _make_mover(ch, sp))
	var P := CityStreet.PAV
	ch.jobs.append(func(): _flock(ch, "city_pigeons", Vector3(-24.5, P, 7.6), [Vector3(-28.5, 4.7, 6.6), Vector3(-21.0, 4.7, 6.6), Vector3(-36.0, 4.7, 6.6), Vector3(-25.5, 4.4, 10.6)], "pigeon"))
	ch.jobs.append(func(): _flock(ch, "city_gulls", Vector3(42.0, P, -2.5), [Vector3(46.6, 4.7, -3.6), Vector3(46.6, 4.7, 3.6), Vector3(39.5, 2.9, -6.5), Vector3(46.6, 1.5, -10.0)], "gull"))

func _flock(ch: CityChunk, id: String, at: Vector3, perches: Array, kind: String) -> void:
	var r: StreetReactor = preload("res://street/r_pigeons.gd").new()
	r.name = id
	r.setup(self, id)
	r.place(at, 0.0, id.hash() % 1000)
	r.callv("config", [perches, kind])
	r.vis_range = 40.0
	r.top_level = true
	ch.root.add_child(r)
	r.global_transform = Transform3D()
	add_reactor(r)
	ch.reactors.append(id)

## THE CROWDS: the path along each pavement (crossing the cross street at its zebra), the shop
## windows they stop at, their looks and where each starts (so a fresh page shows some at once).
const CROWD_N := 5
const CROWD_S := 5
static func crowd_path(side: String) -> Array:
	var P := CityStreet.PAV
	if side == "n":
		return [Vector3(-44, P, -7.9), Vector3(-22.6, P, -7.9), Vector3(-21.8, P, -10.4), Vector3(-18.25, P, -10.4), Vector3(-17.85, 0.0, -10.4),
			Vector3(-10.15, 0.0, -10.4), Vector3(-9.75, P, -10.4), Vector3(-7.0, P, -7.9), Vector3(31.0, P, -7.9)]
	return [Vector3(-36.5, P, 8.0), Vector3(-29.5, P, 8.0), Vector3(-28.6, P, 7.6), Vector3(-25.4, P, 7.6), Vector3(-24.5, P, 8.0), Vector3(-22.6, P, 8.0),
		Vector3(-21.8, P, 10.4), Vector3(-18.25, P, 10.4), Vector3(-17.85, 0.0, 10.4), Vector3(-10.15, 0.0, 10.4), Vector3(-9.75, P, 10.4),
		Vector3(-8.9, P, 8.0), Vector3(33.0, P, 8.0)]

## Each shop window on a pavement: [the point on the crowd's line in front of it, what they look at].
static func crowd_windows(side: String) -> Array:
	var out := []
	var zl: float = -7.9 if side == "n" else 8.0
	for b in CityStreet.BUILDINGS:
		var face := "s" if side == "n" else "n"
		if not (b.shops as Dictionary).has(face):
			continue
		var r: Rect2 = b.r
		var kinds: Array = b.shops[face]
		var n := kinds.size()
		var L := r.size.x
		var w := minf(8.0, L / n - 0.6)
		for k in n:
			if kinds[k] == "door":
				continue
			var cx := r.position.x + L * (k + 0.5) / n if face == "s" else r.end.x - L * (k + 0.5) / n
			var hw := w * 0.5
			var door_x := hw - 1.75 if k % 2 == 0 else -hw + 1.75
			var mid := (-hw + 0.45 + door_x - 0.75) * 0.5 if door_x > 0 else (door_x + 0.75 + hw - 0.45) * 0.5
			var wx := cx + (mid if face == "s" else -mid)
			var wz: float = r.end.y if face == "s" else r.position.y
			if side == "s" and absf(wx + 27.0) < 3.0:
				continue  # the hot food cart stands in front of this one
			out.append([Vector3(wx, CityStreet.PAV, zl), Vector3(wx, 1.25, wz)])
	return out

const LOOKS_S := [
	# a tall woman in a long camel coat, black hair in a bun, a red handbag
	{"height": 1.76, "build": 0.25, "frame": 0.35, "bust": 0.35, "skin": Color(0.88, 0.7, 0.58), "hair": Color(0.07, 0.06, 0.06), "hair_style": "bun",
		"top": Color(0.72, 0.55, 0.36), "top_kind": "jacket", "collar": Color(0.6, 0.45, 0.3), "bottom": Color(0.16, 0.16, 0.2), "shoes": Color(0.1, 0.08, 0.08),
		"bag": "handbag", "bag_col": Color(0.75, 0.15, 0.18)},
	# a broad man, dark skin, a green jacket, grey trousers, a beanie
	{"height": 1.84, "build": 0.6, "frame": 0.85, "skin": Color(0.36, 0.24, 0.17), "hair": Color(0.05, 0.04, 0.04), "hair_style": "short",
		"top": Color(0.25, 0.42, 0.3), "top_kind": "jacket", "collar": Color(0.2, 0.32, 0.24), "bottom": Color(0.45, 0.46, 0.48), "shoes": Color(0.15, 0.12, 0.1),
		"hat": "beanie", "hat_col": Color(0.85, 0.55, 0.15)},
	# a teenage girl, curly hair, a purple top, jeans, white trainers, a satchel
	{"height": 1.6, "build": 0.15, "frame": 0.3, "skin": Color(0.6, 0.42, 0.3), "hair": Color(0.12, 0.08, 0.06), "hair_style": "curly",
		"top": Color(0.55, 0.3, 0.65), "sleeves": "long", "bottom": Color(0.3, 0.4, 0.6), "shoes": Color(0.95, 0.95, 0.95), "bag": "satchel", "bag_col": Color(0.9, 0.75, 0.3)},
	# her friend: a short bob, a teal raincoat, a yellow scarf
	{"height": 1.57, "build": 0.2, "frame": 0.3, "skin": Color(0.95, 0.8, 0.7), "hair": Color(0.85, 0.7, 0.4), "hair_style": "bob",
		"top": Color(0.15, 0.55, 0.6), "top_kind": "jacket", "collar": Color(0.15, 0.55, 0.6), "bottom": Color(0.2, 0.2, 0.26), "shoes": Color(0.55, 0.3, 0.2),
		"scarf": Color(0.95, 0.8, 0.2)},
	# an old man, white hair, a brown cardigan, a flat cap, glasses
	{"age": "old", "height": 1.68, "build": 0.45, "frame": 0.5, "skin": Color(0.85, 0.68, 0.56), "hair": Color(0.9, 0.9, 0.88), "hair_style": "short",
		"top": Color(0.5, 0.36, 0.24), "top_kind": "cardigan", "bottom": Color(0.32, 0.32, 0.3), "shoes": Color(0.2, 0.14, 0.1),
		"hat": "flatcap", "hat_col": Color(0.4, 0.38, 0.32), "glasses": true},
	# a woman in a white shirt and a blue skirt, a cup in her hand
	{"height": 1.68, "build": 0.4, "frame": 0.35, "bust": 0.45, "skin": Color(0.5, 0.34, 0.24), "hair": Color(0.1, 0.07, 0.05), "hair_style": "pony",
		"top": Color(0.95, 0.94, 0.9), "top_kind": "shirt", "bottom": Color(0.2, 0.3, 0.6), "bottom_kind": "skirt", "legs_col": Color(0.45, 0.32, 0.24),
		"shoes": Color(0.6, 0.15, 0.2), "hand_r": "cup"},
	# a young man in shorts and a red top, a sun hat
	{"height": 1.8, "build": 0.2, "frame": 0.55, "skin": Color(0.92, 0.76, 0.64), "hair": Color(0.45, 0.28, 0.15), "hair_style": "short",
		"top": Color(0.85, 0.25, 0.22), "top_kind": "shirt", "bottom": Color(0.55, 0.5, 0.4), "bottom_kind": "shorts", "shoes": Color(0.25, 0.3, 0.45),
		"hat": "sunhat", "hat_col": Color(0.92, 0.88, 0.7)},
]
const LOOK_N7 := {"height": 1.72, "build": 0.3, "frame": 0.45, "skin": Color(0.78, 0.58, 0.44), "hair": Color(0.15, 0.1, 0.07), "hair_style": "short",
	"top": Color(0.62, 0.62, 0.6), "top_kind": "jacket", "collar": Color(0.4, 0.4, 0.42), "bottom": Color(0.15, 0.17, 0.25), "shoes": Color(0.08, 0.08, 0.08),
	"bag": "satchel", "bag_col": Color(0.35, 0.22, 0.15), "glasses": true}

static func crowd_starts(side: String) -> Array:
	if side == "n":
		return [[6.0, 1.0], [10.0, -1.0], [14.0, 1.0], [14.0, 1.0], [20.0, -1.0], [56.0, 1.0], [70.0, -1.0]]
	return [[2.2, -1.0], [6.0, 1.0], [9.8, 1.0], [9.8, 1.0], [15.0, -1.0], [58.0, 1.0], [65.0, -1.0]]

func _new_crowd(side: String) -> CityCrowd:
	var c := CityCrowd.new()
	c.name = "crowd_" + side
	c.setup(crowd_path(side), crowd_windows(side), CROWD_N if side == "n" else CROWD_S)
	if side == "n":
		var lk: Array = CastExtras.LOOKS.duplicate()
		lk.append(LOOK_N7)
		c.looks = lk
		c.side_k = 0.4
	else:
		c.looks = LOOKS_S
		c.side_k = 0.3
		c.pairs = [[2, 3]]
	c.starts = crowd_starts(side)
	return c

var crowds := {}
func _lend_crowd(ch: CityChunk, side: String) -> void:
	var c: CityCrowd = pool.get("crowd_" + side, null)
	if c == null:
		c = _new_crowd(side)
	pool.erase("crowd_" + side)
	_borrowed["crowd_" + side] = true
	c.visible = true
	c.set_process(true)
	ch.root.add_child(c)
	c.global_transform = Transform3D()
	crowds[side] = c

## Who stays put, and the dogs. "stand": where, "face": which way, "sit": the seat's height
## (a bench, a cafe chair), "follow": a walker's id or "crowd_n:1" (that crowd's second extra).
func _street_people() -> Array:
	var P := CityStreet.PAV
	return [
		{"id": "p_door", "doorman": true, "stand": Vector3(28.9, P, -10.3), "face": Vector3(0, 0, 1), "spec": {"height": 1.85, "build": 0.55, "skin": Color(0.45, 0.3, 0.2), "hair": Color(0.08, 0.06, 0.05), "hair_style": "short", "top": Color(0.15, 0.2, 0.35), "top_kind": "jacket", "bottom": Color(0.15, 0.2, 0.35), "shoes": Color(0.05, 0.05, 0.05), "hat": "cap", "hat_col": Color(0.15, 0.2, 0.35), "cap_badge": true}},
		{"id": "p_cart", "stand": Vector3(-27.0, P, 9.7), "face": Vector3(0, 0, -1), "spec": {"height": 1.7, "build": 0.8, "skin": Color(0.9, 0.72, 0.58), "hair": Color(0.6, 0.35, 0.2), "hair_style": "bun", "top": Color(0.95, 0.95, 0.92), "bottom": Color(0.3, 0.3, 0.35), "shoes": Color(0.15, 0.12, 0.1), "apron": Color(0.9, 0.3, 0.25)}},
		{"id": "p_bench", "stand": Vector3(-30.0, P, -10.05), "face": Vector3(0, 0, 1), "sit": 0.48, "spec": {"age": "old", "height": 1.64, "build": 0.55, "skin": Color(0.66, 0.46, 0.33), "hair": Color(0.85, 0.85, 0.85), "hair_style": "curly", "top": Color(0.62, 0.3, 0.38), "top_kind": "cardigan", "bottom": Color(0.28, 0.28, 0.35), "bottom_kind": "skirt", "shoes": Color(0.25, 0.18, 0.15), "glasses": true, "hand_r": "sandwich"}},
		{"id": "p_wait1", "stand": Vector3(-19.9, P, -6.7), "face": Vector3(-0.1, 0, 1), "lod": 1, "spec": {"height": 1.74, "build": 0.35, "skin": Color(0.95, 0.8, 0.7), "hair": Color(0.3, 0.2, 0.12), "hair_style": "short", "top": Color(0.2, 0.3, 0.5), "top_kind": "jacket", "bottom": Color(0.3, 0.3, 0.32), "shoes": Color(0.1, 0.1, 0.1), "bag": "satchel", "bag_col": Color(0.3, 0.2, 0.15)}},
		{"id": "p_wait2", "stand": Vector3(-21.1, P, 6.7), "face": Vector3(0.1, 0, -1), "spec": {"height": 1.66, "build": 0.45, "skin": Color(0.55, 0.36, 0.25), "hair": Color(0.08, 0.06, 0.05), "hair_style": "curly", "top": Color(0.85, 0.6, 0.2), "top_kind": "cardigan", "bottom": Color(0.35, 0.25, 0.4), "bottom_kind": "skirt", "shoes": Color(0.3, 0.15, 0.12), "bag": "handbag", "bag_col": Color(0.7, 0.2, 0.25)}},
		{"id": "p_kid", "stand": Vector3(-20.3, P, 6.75), "face": Vector3(0, 0, -1), "spec": {"age": "child", "height": 1.18, "build": 0.4, "skin": Color(0.55, 0.36, 0.25), "hair": Color(0.1, 0.07, 0.05), "hair_style": "pony", "top": Color(0.95, 0.45, 0.5), "bottom": Color(0.3, 0.4, 0.7), "bottom_kind": "skirt", "shoes": Color(0.95, 0.85, 0.3), "hand_r": "ball", "cheeks": true}},
		{"id": "p_cafe", "stand": Vector3(7.05, P, -9.75), "face": Vector3(-1, 0, 0), "sit": 0.47, "spec": {"height": 1.75, "build": 0.4, "skin": Color(0.92, 0.78, 0.66), "hair": Color(0.65, 0.4, 0.2), "hair_style": "short", "top": Color(0.3, 0.5, 0.65), "top_kind": "shirt", "bottom": Color(0.25, 0.22, 0.2), "shoes": Color(0.4, 0.25, 0.15), "hand_r": "cup"}},
		{"id": "d_cafe", "dog": "puppy", "stand": Vector3(7.1, P, -8.75), "face": Vector3(-0.5, 0, 0.8), "sitdog": true},
		{"id": "p_quay", "path": [Vector3(37.5, P, -20), Vector3(37.5, P, 20)], "speed": 1.1, "lod": 1, "spec": {"height": 1.82, "build": 0.7, "skin": Color(0.7, 0.5, 0.36), "hair": Color(0.15, 0.1, 0.06), "hair_style": "bald", "top": Color(0.2, 0.45, 0.4), "top_kind": "shirt", "bottom": Color(0.6, 0.55, 0.45), "bottom_kind": "shorts", "shoes": Color(0.9, 0.9, 0.9), "hat": "sunhat", "hat_col": Color(0.9, 0.85, 0.6), "hand_r": "cup"}},
		{"id": "d_quay", "dog": "scruffy", "follow": "p_quay", "offset": Vector3(0.9, 0, 0.3)},
		{"id": "d_n", "dog": "scruffy", "follow": "crowd_n:1", "offset": Vector3(0.75, 0, 0.35)},
		{"id": "d_s", "dog": "puppy", "follow": "crowd_s:0", "offset": Vector3(-0.7, 0, 0.3)},
	]

## THE POOL: every figure is made ONCE, at load (a person is 20 to 60 ms of building on this box,
## a crowd more: never inside a funnel). A chunk borrows them; when it is let go its figures leave
## the scene (nothing drawn, nothing ticking) and wait here.
var pool := {}
func _prewarm() -> void:
	var holder := Node3D.new()
	holder.name = "PoolWarm"
	holder.visible = false
	add_child(holder)
	var all: Array = _street_people()
	all.append_array(_roof_people())
	all.append_array(_island_people())
	for sp in all:
		if pool.has(sp.id) or _borrowed.has(sp.id):
			continue
		var fig := _new_figure(sp)
		holder.add_child(fig)
		holder.remove_child(fig)
		pool[sp.id] = fig
	for side in ["n", "s"]:
		if pool.has("crowd_" + side) or _borrowed.has("crowd_" + side):
			continue
		var c := _new_crowd(side)
		holder.add_child(c)
		holder.remove_child(c)
		pool["crowd_" + side] = c
	holder.queue_free()

var _borrowed := {}
func _new_figure(sp: Dictionary) -> Node3D:
	if sp.has("dog"):
		var d := CastDog.new(str(sp.dog) if sp.dog is String else "scruffy")
		d.name = "Figure"
		return d
	var spec: Dictionary = (sp.spec as Dictionary).duplicate()
	if sp.has("lod"):
		spec["lod"] = sp.lod
	var p: CastPerson = CityDoorman.new(spec) if sp.get("doorman", false) else CastPerson.new(spec)
	p.name = "Figure"
	p.set_far(true)
	return p

## A chunk is let go: its figures and crowds go back to the pool before its walkers are freed.
func release_movers(ch: CityChunk) -> void:
	for w in ch.movers:
		if not is_instance_valid(w):
			continue
		var fig: Node3D = (w as CityWalker).figure
		if fig and fig.get_parent() == w:
			w.remove_child(fig)
			pool[str(w.name)] = fig
			_borrowed.erase(str(w.name))
	for side in crowds.keys():
		var c: CityCrowd = crowds[side]
		if is_instance_valid(c) and c.get_parent() == ch.root:
			ch.root.remove_child(c)
			pool["crowd_" + side] = c
			_borrowed.erase("crowd_" + side)
			crowds.erase(side)

func _notification(what: int) -> void:
	if what != NOTIFICATION_PREDELETE:
		return
	for k in pool:
		if is_instance_valid(pool[k]):
			(pool[k] as Node).free()
	pool.clear()

func _make_mover(ch: CityChunk, sp: Dictionary) -> void:
	var w := CityWalker.new()
	w.name = str(sp.id)
	w.main = self
	if sp.has("path"):
		w.path = PackedVector3Array(sp.path)
		w.speed = float(sp.get("speed", 1.3))
	if sp.has("follow"):
		var f := str(sp.follow)
		if f.begins_with("crowd_"):
			var c: CityCrowd = crowds.get(f.substr(6, 1), null)
			if c != null:
				w.follow = c.figs[int(f.split(":")[1])]
		else:
			for m in ch.movers:
				if is_instance_valid(m) and m.name == f:
					w.follow = m
		w.offset = sp.get("offset", Vector3(0.9, 0, 0.4))
	var fig: Node3D = pool.get(sp.id, null)
	if fig == null:
		fig = _new_figure(sp)
	pool.erase(sp.id)
	_borrowed[sp.id] = true
	if sp.has("dog"):
		w.is_dog = true
		w.sitting = bool(sp.get("sitdog", false))
		fig.visible = true
		fig.set_process(true)
		w.add_child(fig)
		w.figure = fig
		var fd := MeshInstance3D.new()
		fd.name = "FarDog"
		fd.mesh = CityWalker.far_dog_mesh()
		fd.material_override = CityGeo.city_mat()
		fd.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		fd.visible = false
		w.add_child(fd)
		w.far_dog = fd
	else:
		var p := fig as CastPerson
		p.visible = true
		p.set_process(true)
		w.add_child(p)
		w.figure = p
		p.set_far(true)
		w.near = false
		if sp.has("sit"):
			# seated: no standing stand-in far off; the whole person, not drawn past 32 m
			p.set_pose("sit")
			p.set_channels({"seat": float(sp.sit)})
			if p.mesh_inst:
				p.mesh_inst.visibility_range_end = 32.0
		else:
			var ff := MeshInstance3D.new()
			ff.name = "FarFigure"
			ff.mesh = CityWalker.far_person_mesh(sp.spec)
			ff.material_override = CityGeo.city_mat()
			ff.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			ff.visible = false
			w.add_child(ff)
			w.far_fig = ff
	ch.root.add_child(w)
	if sp.has("stand"):
		w.global_position = sp.stand
		var fc: Vector3 = sp.face
		w.rotation.y = atan2(-fc.x, -fc.z)
	elif w.follow:
		w.global_position = w.follow.global_position + w.offset
	ch.movers.append(w)

## Everyone in the street a camera sees at once (in its view, nearer than `far`, not behind a wall):
## the crowds' people, and every person who stands or sits.
func people_seen(c: Camera3D, far := 60.0) -> Dictionary:
	var space := get_world_3d().direct_space_state
	var n := 0
	for side in crowds:
		n += (crowds[side] as CityCrowd).seen_by(c, far, space, Mk.L_WORLD)
	var dogs := 0
	var st: CityChunk = chunks["street"]
	for w in st.movers:
		if not is_instance_valid(w):
			continue
		var cw2 := w as CityWalker
		var head := cw2.global_position + Vector3(0, 0.5 if cw2.is_dog else 1.3, 0)
		if not c.is_position_in_frustum(head) or c.global_position.distance_to(head) > far:
			continue
		var q := PhysicsRayQueryParameters3D.create(c.global_position, head, Mk.L_WORLD)
		if not space.intersect_ray(q).is_empty():
			continue
		if cw2.is_dog:
			dogs += 1
		else:
			n += 1
	return {"people": n, "dogs": dogs}

func _roof_people() -> Array:
	var R := CityStreet.roof_y()
	return [{"id": "p_roof", "stand": Vector3(28.5, R, -18.6), "face": Vector3(0, 0, 1), "spec": {"age": "old", "height": 1.6, "build": 0.7, "skin": Color(0.9, 0.75, 0.65), "hair": Color(0.92, 0.92, 0.9), "hair_style": "bun", "top": Color(0.55, 0.65, 0.8), "top_kind": "cardigan", "bottom": Color(0.35, 0.3, 0.3), "bottom_kind": "skirt", "shoes": Color(0.3, 0.2, 0.2), "glasses": true, "hand_r": "cup"}}]

func roof_movers(ch: CityChunk) -> void:
	var sp: Dictionary = _roof_people()[0]
	ch.jobs.append(func():
		_make_mover(ch, sp)
		var pr := (ch.movers[-1] as CityWalker).figure as CastPerson
		pr.set_pose("sit")
		pr.set_channels({"seat": 0.45}))

## THE LOOKOUT on the island's path (5 Dec, second shift): she stops on the round of pale stone and,
## while the player leaves the camera alone, the lens turns to the statue and tilts up so she towers over
## the dog and fills the upper half of the frame, and the dog looks up at her. Any touch gives it back.
const LOOK_PITCH := 0.37   # more tips the follow camera into its tight places (it then looks less up)
var look_t := 0.0
func _lookout(dt: float) -> void:
	if chunks["island"].state != "ready" or hold or rescuing:
		look_t = 0.0
		return
	var d := Vector2(dog.global_position.x - CityIsland.LOOKOUT.x, dog.global_position.z - CityIsland.LOOKOUT.z).length()
	if d < 2.0 and dog.move_input.length() < 0.1 and dog.ground_speed < 0.3:
		look_t += dt
	else:
		if look_t > 0.6:
			dog.look_hint = null
		look_t = 0.0
		return
	if look_t < 0.6:
		return
	var to := CityIsland.STATUE_AT - dog.global_position
	var want := atan2(-to.x, -to.z)
	var k := 1.0 - exp(-dt * 1.6)
	cam.idle_t = 0.0
	cam.cam_yaw = lerp_angle(cam.cam_yaw, want, k)
	cam.user_pitch = move_toward(cam.user_pitch, LOOK_PITCH, dt * 0.3)
	dog.heading = lerp_angle(dog.heading, want, k)
	dog.rotation.y = dog.heading
	dog.look_hint = CityStatue.torch_point(CityIsland.STATUE_AT, CityIsland.STATUE_YAW)

## The telescope at the roof's east railing (CityScope), pointing at the statue's figure.
func roof_scope(ch: CityChunk) -> void:
	scope = CityScope.new()
	var aim := CityIsland.STATUE_AT + Vector3(0, (CityStatue.BASE_H + CityStatue.PED_H + CityStatue.FIG_H * 0.55) * CityStatue.S, 0)
	scope.setup(self, Vector3(SCOPE_AT.x, CityStreet.roof_y(), SCOPE_AT.z), aim)
	ch.root.add_child(scope)

## The statue seen through the eyepiece: the island's own near statue, built once at load (never in a
## funnel), hidden but while she looks.
func _build_scope_statue() -> void:
	scope_statue = Node3D.new()
	scope_statue.name = "ScopeStatue"
	add_child(scope_statue)
	var g := CityGeo.new()
	for part in CityStatue.PARTS:
		CityStatue.build_part(g, part, Vector3.ZERO, CityIsland.STATUE_YAW, false)
		CityStatue.place(g.finish("statue|" + part, scope_statue, false), CityIsland.STATUE_AT)
	scope_statue.visible = false

func scope_looking(on: bool) -> void:
	scope_statue.visible = on and chunks["island"].state != "ready"
	cw.far["statue"].visible = not on and chunks["island"].state != "ready"

func _grab_or_scope() -> void:
	if scope != null and is_instance_valid(scope) and scope.is_inside_tree() and scope.try(dog):
		return
	_grab()

func island_movers(ch: CityChunk) -> void:
	for sp in _island_people():
		ch.jobs.append(func(): _make_mover(ch, sp))
	var P := CityIsland.PAV
	ch.jobs.append(func(): _flock(ch, "isle_gulls", Vector3(164.0, P, 4.5), [Vector3(166.0, 5.6, -18.0), Vector3(170.0, 5.6, 17.0), Vector3(163.0, 3.7, 2.4), Vector3(171.0, 3.7, -2.4)], "gull"))

func _island_people() -> Array:
	var P := CityIsland.PAV
	return [
		{"id": "i_walk", "path": [Vector3(161, P, -1.0), Vector3(178, P, -1.0), Vector3(180, P, -8), Vector3(185, P, -12.0)], "speed": 1.1, "spec": {"height": 1.75, "build": 0.45, "skin": Color(0.62, 0.42, 0.3), "hair": Color(0.1, 0.07, 0.05), "hair_style": "curly", "top": Color(0.9, 0.85, 0.3), "top_kind": "shirt", "bottom": Color(0.25, 0.3, 0.45), "shoes": Color(0.95, 0.95, 0.95), "hat": "beanie", "hat_col": Color(0.8, 0.25, 0.3)}},
		{"id": "i_kid", "follow": "i_walk", "offset": Vector3(0.8, 0, 0.3), "spec": {"age": "child", "height": 1.05, "build": 0.35, "skin": Color(0.62, 0.42, 0.3), "hair": Color(0.1, 0.07, 0.05), "hair_style": "curly", "top": Color(0.3, 0.6, 0.85), "bottom": Color(0.9, 0.5, 0.2), "bottom_kind": "shorts", "shoes": Color(0.9, 0.3, 0.3), "cheeks": true}},
		{"id": "i_bench", "stand": Vector3(176.4, P, 6.0), "face": Vector3(1, 0, 0), "spec": {"height": 1.7, "build": 0.5, "skin": Color(0.95, 0.82, 0.72), "hair": Color(0.7, 0.5, 0.3), "hair_style": "short", "top": Color(0.6, 0.3, 0.35), "top_kind": "jacket", "bottom": Color(0.25, 0.25, 0.3), "shoes": Color(0.2, 0.2, 0.2), "hand_r": "sandwich"}},
	]

# ---------------------------------------------------------------- the dog's shadow (as the town does it)
func _thin_dog_shadows() -> void:
	for m in dog.find_children("*", "GeometryInstance3D", true, false):
		(m as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	blob = MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 0.34
	cm.bottom_radius = 0.34
	cm.height = 0.004
	cm.radial_segments = 16
	cm.rings = 0
	cm.cap_bottom = false
	blob.mesh = cm
	var bm := StandardMaterial3D.new()
	bm.albedo_color = Color(0.05, 0.05, 0.08, 0.38)
	bm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	bm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	blob.material_override = bm
	blob.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(blob)

func _blob() -> void:
	if blob == null:
		return
	var p := dog.global_position
	var q := PhysicsRayQueryParameters3D.create(p + Vector3(0, 0.3, 0), p - Vector3(0, 3.0, 0), Mk.L_WORLD, [dog.get_rid()])
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	blob.visible = not hit.is_empty() and not rescuing
	if blob.visible:
		blob.global_position = Vector3(p.x, (hit.position as Vector3).y + 0.012, p.z)
	blob.rotation.y = dog.heading
	blob.scale = Vector3(0.75, 1, 1.25)

# ---------------------------------------------------------------- the engine's counters, views
func perf() -> Array:
	return [int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)),
		int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)),
		int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME)),
		int(Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576.0 * 10) / 10.0]

func state() -> Dictionary:
	var cs := {}
	for k in chunks:
		cs[k] = chunks[k].alive()
	return {"perf": perf(), "chunks": cs, "fun": fun, "lift": [lift.state, lift.floor_no(), lift.rides], "ferry": [ferry.state, ferry.side, ferry.crossings],
		"dog": Item._v(dog.global_position), "place": place_of(dog.global_position), "far": {"skyline": CityFar.tris_of(cw.far["skyline"]), "statue": CityFar.tris_of(cw.far["statue"])},
		"windows": CityStreet.window_count(), "rescues": rescues}

func _bridge() -> void:
	Bridge.handle("city", func(_a): return state())
	Bridge.handle("view", func(a): return view(str(a)))

## Named views for the budget table and the sheet: the player's camera (the dog set down, the
## follow camera behind her at a pitch), the chunk that view needs built at once.
const VIEWS := {
	# name: [chunk, x, y(0 = ground), z, face x, face z, pitch]
	"street1": ["street", -40.0, 0.0, 8.0, 1.0, -0.08, 0.0],
	"cross": ["street", -7.6, 0.0, 12.6, -0.75, -1.0, 0.05],
	"up": ["street", 13.0, 0.0, -3.5, 0.15, -1.0, 0.45],
	"shop": ["street", -41.6, 0.0, -9.0, 0.0, -1.0, -0.04],
	"lobby": ["street", 23.0, 0.0, -15.6, -0.25, -1.0, 0.05],
	"lobby_in": ["street", 26.9, 0.0, -9.0, -0.1, -1.0, 0.05],
	"roof": ["roof", 12.1, 0.0, -20.0, -1.0, 0.1, -0.38],
	"roof_east": ["roof", 29.6, 0.0, -16.6, 1.0, 0.25, -0.3],
	"scope": ["roof", 29.85, 0.0, -15.35, 1.0, 0.1, 0.0],
	"roof_down": ["roof", 30.6, 0.0, -14.9, 0.35, 1.0, -0.6],
	"join_far": ["street", -26.0, 0.0, 3.5, -1.0, -0.12, 0.16],
	"isle_back": ["island", 229.0, 0.0, 3.0, 1.0, 0.15, 0.0],
	"quay": ["street", 38.0, 0.0, -7.5, 0.94, 0.34, 0.08],
	"deck_ahead": ["", 100.0, 0.0, 0.0, 1.0, 0.0, 0.12],
	"deck_back": ["", 100.0, 0.0, 0.0, -1.0, 0.0, 0.08],
	"lawn": ["island", 164.0, 0.0, 0.6, 1.0, 0.0, 0.1],
	"lookout": ["island", 170.0, 0.0, 0.0, 1.0, 0.0, 0.37],
	"join": ["street", -41.5, 0.0, 1.0, -1.0, 0.05, 0.12],
	"tower_foot": ["street", 36.0, 0.0, -21.75, -0.12, -1.0, 0.45],
	"up_eyes": ["street", 14.0, 0.0, 0.5, 0.15, -1.0, 0.0],
	"quay_edge": ["street", 46.3, 0.0, 13.0, 1.0, 0.3, -0.6],
	"under_boat": ["street", 50.6, -1.48, 4.2, 0.3, -1.0, 0.35],
}

func view(nm: String) -> Dictionary:
	if not VIEWS.has(nm):
		return {"ok": false}
	var v: Array = VIEWS[nm]
	view_name = nm
	settle_frames = 0
	hold = true
	var need: String = v[0]
	# a view after the one in the water: out of it, physics back on
	if rescuing and nm != "under_boat":
		rescuing = false
		paddle_still = false
		dog.set_physics_process(true)
	if nm.begins_with("deck"):
		# mid-water: the boat held halfway with her on deck, the street let go, the island not yet built
		for k in chunks:
			if chunks[k].state != "none":
				chunks[k].drop()
				while chunks[k].state != "none":
					chunks[k].step(1 << 30)
		ferry.state = "sailing"
		ferry.side = "isle"
		ferry.from_side = "quay"
		ferry.carrying = false
		ferry.set_physics_process(false)
		var bp := Vector3((CityFerry.DOCK_QUAY.x + CityFerry.DOCK_ISLE.x) * 0.5, 0, 0)
		ferry._place(bp, CityFerry.YAW_ISLE)
		ferry._gate(false)
		# on the fore deck facing the bow (the statue ahead), or on the side deck by the cabin facing back (the city behind)
		_put(bp + (Vector3(4.6, CityFerry.P + CityFerry.RISE, 0.0) if nm == "deck_ahead" else Vector3(1.0, CityFerry.P + CityFerry.RISE, 1.95)), Vector3(v[4], 0, v[5]))
		_freeze_ferry = true
	else:
		_freeze_ferry = false
		for k in chunks:
			if k != need and chunks[k].state != "none":
				chunks[k].drop()
				while chunks[k].state != "none":
					chunks[k].step(1 << 30)
		if chunks[need].state != "ready":
			chunks[need].build_now()
		var y: float = CityStreet.PAV if need != "roof" else CityStreet.roof_y()
		if float(v[2]) != 0.0:
			y = float(v[2])
		if nm == "under_boat":
			rescuing = true
			dog.set_physics_process(false)
			paddle_to = Vector3(v[1], v[2], v[3])
			paddle_out = paddle_to
			paddle_still = true
		_put(Vector3(v[1], y, v[3]), Vector3(v[4], 0, v[5]))
		if need == "roof":
			lift.position.y = lift.top
			lift.at_top = true
	view_heading = dog.heading
	_far_vis()
	# looking up: the follow camera's lens goes below her when it tilts up, and its full boom meets the
	# ground; pulled in to 1.3 m it can look up 26 degrees (the player can do this only by tilting: see the asks)
	cam.boom = 1.3 if nm in ["up", "tower_foot"] else 2.6
	cam.pitch = 0.0 if nm in ["up", "tower_foot"] else -8.0
	cam.user_pitch = float(v[6])
	cam.idle_t = 0.0
	cam.snap()
	# looking up from her eyes (where the sniff view puts the lens): the chase camera cannot tilt up
	if nm == "up_eyes" or nm == "tower_foot":
		if eye_cam == null:
			eye_cam = Camera3D.new()
			eye_cam.name = "EyeCam"
			eye_cam.fov = 70.0
			eye_cam.near = 0.05
			eye_cam.far = 900.0
			add_child(eye_cam)
		var fw := Vector3(-sin(dog.heading), 0, -cos(dog.heading))
		var ep := dog.global_position + Vector3(0, 0.55, 0) + fw * 0.5
		eye_cam.global_position = ep
		eye_cam.look_at(ep + fw * 1.0 + Vector3(0, 1.25 if nm == "up_eyes" else 3.5, 0), Vector3.UP)
		eye_cam.current = true
	elif eye_cam:
		cam.current = true
	if scope != null and is_instance_valid(scope) and scope.is_inside_tree():
		if nm == "scope":
			scope.look()
		elif scope.looking():
			scope.stop()
	return {"ok": true, "view": nm}

var _freeze_ferry := false
var view_heading := 0.0
var eye_cam: Camera3D
