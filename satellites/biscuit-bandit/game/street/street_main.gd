extends Node3D
## THE STREET: one open block where nearly everything the dog touches answers.
## No goal is forced. Wires the world, the dog (the dog lane's, unchanged), the
## camera, the controls, the reactions, the people, the paw prints (wanted
## level) and the mischief book, and the test bridge. Start scene of the
## STREET lane (BB_SCENE=res://street/street.tscn).

const CamScript := preload("res://scripts/follow_cam.gd")

## One line per reacting thing: [id, script, config args]
const REACTORS := [
	["bin_a", preload("res://street/r_bin.gd"), [Vector3(2.35, StreetWorld.PAV, -14.2), 0.1, false]],
	["bin_b", preload("res://street/r_bin.gd"), [Vector3(3.95, StreetWorld.PAV, -13.4), -0.2, true]],
	["bin_c", preload("res://street/r_bin.gd"), [Vector3(2.4, StreetWorld.PAV, -15.4), 0.0, false]],
	["crate", preload("res://street/r_crate.gd"), []],
	["line", preload("res://street/r_line.gd"), []],
	["pigeons", preload("res://street/r_pigeons.gd"), []],
	["ball", preload("res://street/r_ball.gd"), []],
	["puddle", preload("res://street/r_puddle.gd"), []],
	["dig", preload("res://street/r_dig.gd"), []],
	["cat", preload("res://street/r_cat.gd"), []],
]

const PEOPLE := [
	["postman", [Color(0.32, 0.42, 0.72), Color(0.22, 0.26, 0.42), Color(0.82, 0.62, 0.5), Color(0.25, 0.18, 0.12)],
		[["N4", 0.0], ["N3", 1.2], ["N2", 1.2], ["N1", 1.2], ["Nw", 0.0], ["Sw", 0.0], ["Sg", 0.0], ["S0", 0.0], ["S1", 0.0],
		["S2", 0.0], ["Se", 0.0], ["Ne", 0.0], ["Nsh", 1.5], ["Nal", 0.0]], Vector3(-4.6, StreetWorld.PAV, -5.1), PI * 0.5],
	["walker", [Color(0.72, 0.3, 0.42), Color(0.3, 0.32, 0.38), Color(0.6, 0.42, 0.32), Color(0.12, 0.1, 0.1)],
		[["S0", 0.0], ["Sg", 0.0], ["Gi", 0.0], ["Gb", 0.0], ["Gs", 0.0], ["Gw", 0.0], ["Gl", 2.0], ["Gi", 0.0], ["Sg", 0.0], ["S0", 0.0], ["S1", 0.0],
		["S2", 0.0], ["Nsh", 0.0], ["Sd", 4.0], ["Nsh", 0.0], ["Nal", 0.0], ["N4", 0.0], ["N3", 0.0], ["Sg", 0.0]], Vector3(-4.0, StreetWorld.PAV, 5.1), PI * 0.5],
	["feeder", [Color(0.36, 0.55, 0.42), Color(0.42, 0.36, 0.3), Color(0.9, 0.74, 0.62), Color(0.85, 0.85, 0.82)],
		[], Vector3(StreetWorld.BENCH.x - 0.02, StreetWorld.PAV, StreetWorld.BENCH.z), PI * 0.5],
	["shopkeeper", [Color(0.85, 0.6, 0.25), Color(0.25, 0.25, 0.28), Color(0.7, 0.5, 0.38), Color(0.18, 0.14, 0.12)],
		[], Vector3(StreetWorld.SHOP_DOOR.x + 0.9, StreetWorld.FORECOURT_Y, StreetWorld.SHOP_DOOR.z + 0.6), PI - 0.6],
]

var world: StreetWorld
var dog: Dog
var cam: Camera3D
var ui: CanvasLayer
var sfx: Node
var heat := StreetHeat.new()
var reactors := {}
var people: Array = []
var carries: Array = []
var stamps := {}
var stamp_log: Array = []
var events: Array = []
var game_t := 0.0
var sit_t := 0.0
var shake_t := 0.0
var test_mode := false
var mouse_orbit := false
var kick_cd := {}
var rings: Array = []
var last_bark := {}
var dug_press := 0
var drive := Vector3.ZERO
var drive_run := false
var over_cam: Camera3D
var sun: DirectionalLight3D
var we_env: Environment

func _ready() -> void:
	InputSetup.ensure()
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("location.search", true)
		test_mode = str(q).find("test=1") >= 0
	_env()
	world = StreetWorld.new()
	world.name = "World"
	add_child(world)
	sfx = preload("res://street/street_sfx.gd").new()
	add_child(sfx)
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = world
	add_child(dog)
	dog.global_position = StreetWorld.START
	dog.heading = -PI * 0.5             # facing east along the pavement: the postman, the shop, the alley
	_thin_dog_shadows.call_deferred()
	for r in REACTORS:
		var n: StreetReactor = r[1].new()
		n.name = r[0]
		n.setup(self, r[0])
		if not (r[2] as Array).is_empty():
			n.callv("config", r[2])
		add_child(n)
		n.fired.connect(fire_event)
		reactors[r[0]] = n
	for p in PEOPLE:
		var pe := StreetPerson.new()
		pe.name = p[0]
		pe.street = self
		pe.world = world
		pe.dog = dog
		pe.config(p[0], p[1], p[2], p[3], p[4])
		add_child(pe)
		people.append(pe)
	cam = CamScript.new()
	cam.name = "Camera"
	cam.dog = dog
	cam.room = world
	add_child(cam)
	cam.far = 160.0
	cam.current = true
	cam.cam_yaw = dog.heading + 0.25
	cam.user_pitch = -0.12
	cam.idle_t = -1.0
	cam.snap()
	ui = preload("res://street/street_ui.gd").new()
	add_child(ui)
	ui.pressed.connect(_on_ui)
	ui.orbit.connect(func(dx, dy): cam.orbit(dx, dy))
	dog.sound.connect(func(n): sfx.play(n))
	dog.barked.connect(_on_bark)
	_bridge()

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.74, 0.82, 0.9)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.66, 0.72, 0.8)
	e.ambient_light_energy = 0.42
	_sky_dome()
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	e.fog_enabled = true
	e.fog_light_color = Color(0.76, 0.82, 0.88)
	e.fog_density = 0.0045
	e.fog_sky_affect = 0.0
	we.environment = e
	we_env = e
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, 35, 0)
	sun.light_energy = 0.78
	sun.light_color = Color(1.0, 0.95, 0.85)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.7
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 18.0
	add_child(sun)

# ---------------------------------------------------------------- carries
func register_carry(c: StreetCarry) -> void:
	carries.append(c)
	dog.items = carries.duplicate()

func unregister_carry(c: StreetCarry) -> void:
	carries.erase(c)
	dog.items = carries.duplicate()
	if dog.target == c:
		dog.target = null

func spawn_carry(k: String, xf: Transform3D, own: String) -> StreetCarry:
	var c := StreetCarry.new()
	c.setup_street(k, xf, own)
	c.name = "%s_%s_%d" % [own, k, Time.get_ticks_usec() % 100000]
	add_child(c)
	register_carry(c)
	return c

func remove_carry(c: StreetCarry) -> void:
	unregister_carry(c)
	c.queue_free()

# ---------------------------------------------------------------- input
func _on_ui(id: String) -> void:
	match id:
		"grab": _grab()
		"jump": dog.jump()
		"bark": dog.bark()
		"sit": dog.toggle_sit()
		"turn": dog.turn_item()

func _grab() -> void:
	if dog.carrying == null and dog.target == null:
		for k in reactors:
			if reactors[k].on_grab_press():
				dug_press += 1
				return
	dog.act()

func _unhandled_input(ev: InputEvent) -> void:
	if ev.is_action_pressed("grab"):
		_grab()
	elif ev.is_action_pressed("jump"):
		dog.jump()
	elif ev.is_action_pressed("bark"):
		dog.bark()
	elif ev.is_action_pressed("sit"):
		dog.toggle_sit()
	elif ev.is_action_pressed("turn"):
		dog.turn_item()
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_RIGHT:
		mouse_orbit = ev.pressed
	elif ev is InputEventMouseMotion and mouse_orbit:
		cam.orbit(-ev.relative.x * 0.006, -ev.relative.y * 0.005)

# ---------------------------------------------------------------- per frame
func _physics_process(dt: float) -> void:
	game_t += dt
	var v := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	if ui.move_vec.length() > v.length():
		v = ui.move_vec
	var cy: float = cam.cam_yaw
	var fwd := Vector3(-sin(cy), 0, -cos(cy))
	var right := Vector3(cos(cy), 0, -sin(cy))
	var w := right * v.x - fwd * v.y
	if w.length() > 1.0:
		w = w.normalized()
	dog.move_input = w
	dog.sprint_input = Input.is_action_pressed("sprint") or ui.run_on
	if drive.length() > 0.01:
		# headless tests steer here (world direction), as a stick would
		dog.move_input = drive
		dog.sprint_input = drive_run
	dog.walk_input = Input.is_action_pressed("walk")
	if ui.run_on and v.length() < 0.05 and dog.ground_speed < 0.2:
		ui.run_on = false
	var rs := Input.get_vector("cam_left", "cam_right", "cam_up", "cam_down")
	if rs.length() > 0.1:
		cam.orbit(-rs.x * 2.2 * dt, -rs.y * 1.6 * dt)
	cam.portrait = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x
	sit_t = sit_t + dt if dog.sitting else 0.0
	for k in reactors:
		reactors[k].tick(dt)
	_kick(dt)
	_wanted(dt)
	_tidy()
	_shake(dt)
	_update_rings(dt)
	_blob()
	ui.carrying = dog.carrying != null
	ui.can_turn = false
	ui.prints = heat.fills()
	ui.tier = heat.tier()

## The dog runs through loose things and sends them flying.
func _kick(dt: float) -> void:
	var dp := dog.global_position
	var dv := dog.velocity
	var spd := Vector2(dv.x, dv.z).length()
	for c in carries:
		if c.rb == null or c.state == "carried" or c.state == "fetched" or c.rb.freeze:
			continue
		var p: Vector3 = c.rb.global_position
		var d := Vector3(p.x - dp.x, 0, p.z - dp.z)
		var reach: float = 0.38 + c.radius
		if d.length() > reach or p.y > dp.y + 0.55:
			continue
		var cd: float = kick_cd.get(c, 0.0)
		if game_t < cd:
			continue
		kick_cd[c] = game_t + 0.25
		var away := d.normalized() if d.length() > 0.01 else dog.forward()
		var imp := Vector3(dv.x, 0, dv.z) * 1.1 + away * (1.2 + spd * 0.25) + Vector3(0, 0.6 + spd * 0.15, 0)
		c.kick(imp)
		if c.street_kind == "ball":
			sfx.play("bounce", -4.0)

## Paw prints: who can see the dog, followers, fading.
func _wanted(dt: float) -> void:
	var seen := false
	for pe in people:
		if pe.state == "follow" and pe.sees_dog:
			seen = true
	var hidden: bool = world.hidden(dog.global_position) or dog.in_cover()
	var was := heat.tier()
	var got_away := heat.drain(dt, seen, hidden, dog.sitting)
	if got_away:
		_stamp("getaway")
	if was >= 1 and heat.tier() == 0:
		for pe in people:
			if pe.state == "follow":
				pe.give_up("Hm")
	# two prints: the shopkeeper comes out with the broom
	if heat.tier() >= 2:
		for pe in people:
			if pe.role == "shopkeeper" and pe.state != "follow" and not pe.busy() and pe.state != "react":
				pe.say("Shoo", 1.4)
				pe.start_follow()

func wants_follow(pe: StreetPerson) -> bool:
	return pe.role != "postman" or pe.state != "pickup"

func person_near(p: Vector3, r: float) -> bool:
	for pe in people:
		if pe.global_position.distance_to(p) < r:
			return true
	return false

## Every reaction and the postman call this.
func fire_event(ev: Dictionary) -> void:
	var by = ev.get("by", null)
	var p: Vector3 = ev["pos"]
	var seen_by: Array = []
	for pe in people:
		if pe == by:
			seen_by.append(pe)
			continue
		if pe.can_see(p + Vector3(0, 0.3, 0)):
			seen_by.append(pe)
	var before := heat.tier()
	heat.add(ev["heat"], seen_by.size())
	var first := true
	for pe in seen_by:
		if pe != by:
			pe.react(ev["mood"], p, first)
			first = false
	if heat.tier() >= 1:
		for pe in seen_by:
			if pe != by and float(ev["heat"]) > 0.0:
				pe.start_follow()
	events.append({"t": snappedf(game_t, 0.01), "stamp": ev["stamp"], "id": ev["id"], "heat": ev["heat"], "seen": seen_by.size(),
		"tier": heat.tier(), "by": seen_by.map(func(x): return x.role)})
	if events.size() > 40:
		events.pop_front()
	_stamp(ev["stamp"])

func _stamp(id: String) -> void:
	if stamps.has(id):
		return
	stamps[id] = game_t
	stamp_log.append(id)
	ui.show_stamp(id)
	sfx.play("stamp", -3.0)

func on_caught(by: StreetPerson) -> void:
	heat.caught()
	shake_t = -1.3                     # the shake starts when the guilty look ends
	for pe in people:
		if pe != by and pe.state == "follow":
			pe.give_up("Hm")

func on_pat(_by: StreetPerson) -> void:
	_stamp("pat")

func _shake(dt: float) -> void:
	if shake_t == 0.0:
		return
	shake_t += dt
	var b: Node3D = dog.body
	if shake_t > 0.0 and shake_t < 0.8:
		if shake_t - dt <= 0.0:
			sfx.play("shake")
		b.rotation.z = sin(shake_t * 40.0) * 0.35 * (1.0 - shake_t / 0.8)
	elif shake_t >= 0.8:
		b.rotation.z = 0.0
		shake_t = 0.0

func _tidy() -> void:
	for k in reactors:
		var r: StreetReactor = reactors[k]
		if r.dirty and r.reset_after > 0.0 and r.since > r.reset_after and r.dog_dist(_anchor(r)) > 14.0:
			r.tidy()

func _anchor(r: StreetReactor) -> Vector3:
	match r.rid:
		"crate": return StreetWorld.CRATE
		"line": return Vector3(StreetWorld.LINE_X, 0, 13.0)
		"ball": return Vector3(-19.5, 0, 13.4)
	if r.rid.begins_with("bin"):
		return Vector3(3.2, 0, -14.0)
	return r.global_position

# ---------------------------------------------------------------- bark
func _on_bark(p: Vector3, radius: float, muffled: bool) -> void:
	for k in reactors:
		reactors[k].on_bark(p, radius)
	for pe in people:
		pe.on_bark(p, radius)
	var mi := MeshInstance3D.new()
	var tm := TorusMesh.new()
	tm.inner_radius = 0.9
	tm.outer_radius = 1.0
	tm.rings = 32
	tm.ring_segments = 4
	mi.mesh = tm
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(1, 0.95, 0.8, 0.8) if not muffled else Color(0.8, 0.75, 0.7, 0.6)
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.position = Vector3(p.x, dog.global_position.y + 0.05, p.z)
	mi.scale = Vector3.ONE * 0.1
	add_child(mi)
	rings.append([mi, 0.0, maxf(radius, 0.6) * 0.35])
	last_bark = {"pos": Item._v(p), "radius": radius, "muffled": muffled}

func _update_rings(dt: float) -> void:
	var i := 0
	while i < rings.size():
		var r: Array = rings[i]
		r[1] += dt
		var k: float = r[1] / 0.6
		if k >= 1.0:
			r[0].queue_free()
			rings.remove_at(i)
			continue
		r[0].scale = Vector3(1, 0.3, 1) * (0.2 + k * r[2])
		r[0].material_override.albedo_color.a = 0.8 * (1.0 - k)
		i += 1

# ---------------------------------------------------------------- test bridge
func _bridge() -> void:
	Bridge.handle("state", func(_a): return state())
	Bridge.handle("layout", func(_a): return layout())
	# a tiny pose for steering tests: the page dies after about 180 KB of bridge answers in all
	Bridge.handle("p", func(_a): return [snappedf(dog.global_position.x, 0.01), snappedf(dog.global_position.z, 0.01),
		snappedf(cam.cam_yaw, 0.01), 1 if ui.run_on else 0, 1 if reactors["bin_b"].tipped else 0, 1 if reactors["crate"].burst else 0,
		reactors["puddle"].splashes, reactors["pigeons"].scatters, stamp_log.size(), Engine.get_process_frames(),
		snappedf(reactors["ball"].ball.pos().x, 0.01), snappedf(reactors["ball"].ball.pos().z, 0.01),
		1 if dog.target == reactors["ball"].ball else 0, 1 if dog.carrying == reactors["ball"].ball else 0])
	Bridge.handle("pose", func(_a): return {"dog": Item._v(dog.global_position), "yaw": snappedf(dog.heading, 0.001),
		"cam_yaw": snappedf(cam.cam_yaw, 0.001), "move": [snappedf(ui.move_vec.x, 0.01), snappedf(ui.move_vec.y, 0.01)],
		"input": Item._v(dog.move_input), "frames": Engine.get_process_frames(), "t": snappedf(game_t, 0.01), "stamps": stamp_log,
		"run_on": ui.run_on, "bin_b": reactors["bin_b"].tipped, "crate": reactors["crate"].burst,
		"splashes": reactors["puddle"].splashes, "scatters": reactors["pigeons"].scatters, "heat": heat.snapshot(),
		"stick_idx": ui.stick_idx, "carrying": dog.carrying.street_kind if dog.carrying else ""})
	Bridge.handle("audio", func(_a): return {"peak_db": AudioServer.get_bus_peak_volume_left_db(0, 0), "played": sfx.played})
	Bridge.handle("debug", func(a): return _debug(a))

func state() -> Dictionary:
	var rs := {}
	for k in reactors:
		rs[k] = reactors[k].snapshot()
	var ps := []
	for pe in people:
		ps.append(pe.snapshot())
	return {"t": snappedf(game_t, 0.01), "dog": dog.snapshot(), "heat": heat.snapshot(), "stamps": stamp_log,
		"reactors": rs, "people": ps, "cam": cam.snapshot(), "ui": ui.snapshot(), "carries": carries.size(),
		"zone": world.room_of(dog.global_position), "hidden": world.hidden(dog.global_position),
		"events": events.slice(maxi(0, events.size() - 8)), "frames": Engine.get_physics_frames(), "last_bark": last_bark,
		"shake": shake_t != 0.0, "sit_t": snappedf(sit_t, 0.01)}

func layout() -> Dictionary:
	var bins := {}
	for k in reactors:
		if k.begins_with("bin"):
			bins[k] = Item._v(reactors[k].rb.global_position)
	return {"start": Item._v(StreetWorld.START), "bins": bins, "crate": Item._v(StreetWorld.CRATE), "puddle": Item._v(StreetWorld.PUDDLE),
		"bed": [StreetWorld.BED.get_center().x, StreetWorld.BED.get_center().y], "cat": Item._v(StreetWorld.CAT_SPOT),
		"line_x": StreetWorld.LINE_X, "sheet": Item._v(reactors["line"].sheet.grab_point()), "ball": Item._v(reactors["ball"].ball.pos()),
		"bench": Item._v(StreetWorld.BENCH), "pigeons": Item._v(reactors["pigeons"].centre), "door": Item._v(StreetWorld.DOOR_AJAR),
		"fence_gap": [StreetWorld.YARD.position.x, (StreetWorld.FENCE_GAP_Z.x + StreetWorld.FENCE_GAP_Z.y) * 0.5],
		"alley": [StreetWorld.ALLEY.get_center().x, StreetWorld.ALLEY.get_center().y]}

## Test-only setup: only on ?test=1 pages or headless runs.
func _debug(a) -> Variant:
	if not (test_mode or DisplayServer.get_name() == "headless"):
		return {"error": "debug commands need ?test=1"}
	# from the page the argument comes as a JSON string (a JS object would arrive
	# as a JavaScriptObject, not a Dictionary); headless tests pass a Dictionary
	var d: Dictionary = {}
	if a is Dictionary:
		d = a
	elif a is String:
		var parsed = JSON.parse_string(a)
		if parsed is Dictionary:
			d = parsed
	if d.has("dog"):
		var p: Array = d["dog"]
		dog.global_position = Vector3(p[0], p[1], p[2])
		dog.velocity = Vector3.ZERO
		dog.speed = 0.0
		if d.has("yaw"):
			dog.heading = d["yaw"]
			dog.rotation.y = dog.heading
		cam.cam_yaw = dog.heading + float(d.get("cam_off", 0.0))
		cam.idle_t = float(d.get("cam_hold", 0.0))
		cam.snap()
	if d.has("cam_yaw"):
		cam.cam_yaw = d["cam_yaw"]
		cam.user_pitch = float(d.get("cam_pitch", 0.0))
		cam.idle_t = float(d.get("cam_hold", 0.0))
		cam.snap()
	if d.has("person"):
		# {"person": role, "at": [x, z], "yaw": a}
		for pe in people:
			if pe.role == d["person"]:
				var at: Array = d["at"]
				pe.global_position = Vector3(at[0], world.ground_y(at[0], at[1]), at[1])
				pe.yaw = float(d.get("pyaw", pe.yaw))
				pe.base_pos = pe.global_position
				pe.base_yaw = pe.yaw
				pe.path = PackedVector3Array()
				if pe.role == "walker" or pe.role == "postman":
					pe.pause_t = float(d.get("pause", 0.0))
	if d.has("park"):
		# send people far away, out of sight (rule tests)
		for pe in people:
			if pe.role in d["park"]:
				pe.global_position = Vector3(28, 0.12, -16)
				pe.base_pos = pe.global_position
				pe.state = "stand"
				pe.rest_state = "stand"
				pe.route = []
	if d.has("heat"):
		heat.heat = float(d["heat"])
		heat.peak = heat.heat
	if d.has("poke"):
		reactors[d["poke"]].poke()
	if d.has("give"):
		# {"give": reactor id, "kind": street kind}
		for c in carries:
			if c.owner_id == d["give"] and c.street_kind == d.get("kind", c.street_kind) and c.can_grab():
				if dog.carrying == null:
					dog.grab(c)
				break
	if d.has("bark"):
		dog.bark_cd = 0.0
		dog.bark()
	if d.has("sit"):
		dog.sitting = bool(d["sit"])
	if d.has("fire"):
		var f: Dictionary = d["fire"]
		var fp: Array = f["pos"]
		fire_event({"id": "test", "stamp": f.get("stamp", "test"), "pos": Vector3(fp[0], fp[1], fp[2]), "heat": float(f.get("heat", 10.0)), "mood": f.get("mood", "hey")})
	if d.has("overview"):
		var ov: Array = d["overview"]
		if over_cam == null:
			over_cam = Camera3D.new()
			add_child(over_cam)
			over_cam.far = 300.0
		over_cam.global_position = Vector3(ov[0], ov[1], ov[2])
		over_cam.look_at(Vector3(ov[3], ov[4], ov[5]), Vector3.UP)
		over_cam.fov = float(d.get("fov", 50.0))
		over_cam.current = true
	if d.has("follow_cam"):
		cam.current = true
	if d.has("ui"):
		ui.visible = bool(d["ui"])
	if d.has("say"):
		var sy: Array = d["say"]
		for pe in people:
			if pe.role == sy[0]:
				pe.say(sy[1], 30.0)
	if d.has("fog"):
		we_env.fog_enabled = bool(d["fog"])
	if d.has("vis"):
		# draw-call budget probe: show or hide whole groups
		var vd: Dictionary = d["vis"]
		for k in vd:
			var on := bool(vd[k])
			match k:
				"world":
					for m in world.baked:
						m.visible = on
				"dog":
					dog.visible = on
				"people":
					for pe in people:
						pe.visible = on
				"reactors":
					for r in reactors.values():
						r.visible = on
				"carries":
					for c in carries:
						c.visible = on
				"marker":
					world.marker.visible = on
				"shadows":
					sun.shadow_enabled = on
				"sky":
					sky_dome.visible = on
				"ui":
					ui.visible = on
				"hud":
					ui.hud_on = on
	if d.has("count"):
		return _count_meshes()
	if d.has("tidy"):
		for k in reactors:
			reactors[k].tidy()
	return state()

func _count_meshes() -> Dictionary:
	var out := {}
	for pair in [["dog", dog], ["world", world], ["reactors", null], ["people", null], ["carries", null]]:
		var n := 0
		var tris := 0
		var roots: Array = []
		if pair[1] != null:
			roots = [pair[1]]
		elif pair[0] == "reactors":
			roots = reactors.values()
		elif pair[0] == "people":
			roots = people
		else:
			roots = carries
		for r in roots:
			for m in (r as Node).find_children("*", "GeometryInstance3D", true, false):
				n += 1
				if m is MeshInstance3D and (m as MeshInstance3D).mesh:
					var mesh: Mesh = (m as MeshInstance3D).mesh
					for si in mesh.get_surface_count():
						var arr := mesh.surface_get_arrays(si)
						var ix: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
						tris += ix.size() / 3 if ix.size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
		out[pair[0]] = {"meshes": n, "tris": tris}
	return out

## The sky: one dome mesh, coloured by height (one draw call; the procedural
## sky cost 14 here).
func _sky_dome() -> void:
	var sm := SphereMesh.new()
	sm.radius = 150.0
	sm.height = 300.0
	sm.radial_segments = 16
	sm.rings = 8
	var arr := sm.get_mesh_arrays()
	var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var cols := PackedColorArray()
	for v in vs:
		var k := clampf(v.y / 150.0, -1.0, 1.0)
		var c := Color(0.8, 0.86, 0.9).lerp(Color(0.34, 0.56, 0.86), clampf(k * 1.6, 0.0, 1.0))
		if k < 0.0:
			c = Color(0.8, 0.86, 0.9).lerp(Color(0.55, 0.6, 0.55), clampf(-k * 3.0, 0.0, 1.0))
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
	var mi := MeshInstance3D.new()
	mi.mesh = am
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.name = "SkyDome"
	add_child(mi)
	sky_dome = mi

var sky_dome: MeshInstance3D

## The dog casts a blob shadow here, not a real one (a street-scene budget
## call: its 35 parts drawn twice in the shadow pass were 69 of 150 draw calls).
func _thin_dog_shadows() -> void:
	for m in dog.find_children("*", "GeometryInstance3D", true, false):
		var gi := m as GeometryInstance3D
		var aabb := gi.get_aabb()
		var sz := aabb.size * gi.global_basis.get_scale()
		gi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# one soft blob under the dog instead: it also shows where a jump lands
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
	blob.scale = Vector3(0.75, 1, 1.25)
	add_child(blob)

var blob: MeshInstance3D
func _blob() -> void:
	if blob == null:
		return
	var p := dog.global_position
	var q := PhysicsRayQueryParameters3D.create(p + Vector3(0, 0.3, 0), p + Vector3(0, -6, 0), Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	if hit:
		var gy: float = hit.position.y
		blob.global_position = Vector3(p.x, gy + 0.012, p.z)
		var k := clampf(1.0 - (p.y - gy) / 2.0, 0.35, 1.0)
		blob.scale = Vector3(0.75 * k, 1, 1.25 * k)
		blob.rotation.y = dog.heading
		blob.visible = true
	else:
		blob.visible = false
