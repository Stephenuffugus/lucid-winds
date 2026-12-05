extends Node3D
## A dog in a room. Wires the room, the dog, the three foods, the watcher, the
## camera, the controls and the test bridge. The goal is drawn on the dog bed:
## three outlines, one for each food. Carry all three home.

const RoomScript := preload("res://scripts/room.gd")
const WatcherScript := preload("res://scripts/watcher.gd")
const CamScript := preload("res://scripts/follow_cam.gd")
const UiScript := preload("res://scripts/ui.gd")
const SfxScript := preload("res://scripts/sfx.gd")

var room: Node3D
var dog: Dog
var watcher: Watcher
var cam: Camera3D
var ui: CanvasLayer
var sfx: Node
var items := {}                    # kind -> Item (buns appear as "bun0".. when they fall)
var outlines := {}                 # kind -> Node3D
var outline_mats := {}
var game_t := 0.0
var won := false
var won_t := -1.0
var rings: Array = []              # bark rings: [MeshInstance3D, age]
var test_mode := false
var mouse_orbit := false
var started_ms := 0

func _ready() -> void:
	started_ms = Time.get_ticks_msec()
	InputSetup.ensure()
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("location.search", true)
		test_mode = str(q).find("test=1") >= 0
		# a slow software-drawn test browser: let physics catch up more per frame
		# (game rules are unchanged: physics stays a fixed 60 steps a second)
		# ?pivots=1: the dog of shapes as one mesh per moving part (no skinning)
		if str(q).find("pivots=1") >= 0:
			preload("res://scripts/dog_body.gd").use_skin = false
		var m := RegEx.create_from_string("catchup=(\\d+)").search(str(q))
		if m:
			Engine.max_physics_steps_per_frame = clampi(int(m.get_string(1)), 1, 30)
	_env()
	room = RoomScript.new()
	room.name = "Room"
	add_child(room)
	sfx = SfxScript.new()
	add_child(sfx)
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = room
	add_child(dog)
	# the opening: open floor between the sofa and the coat stand, the bed ahead-left,
	# the door ahead-right. The camera stands in front of the sofa, not behind it.
	# (the coat stand stays off the dog's shoulder: 20 degrees right of it)
	dog.global_position = Vector3(-1.82, 0.02, -1.26)
	dog.heading = deg_to_rad(-95.0)
	_make_items()
	_make_bed_outlines()
	watcher = WatcherScript.new()
	watcher.name = "Watcher"
	watcher.dog = dog
	watcher.room = room
	add_child(watcher)
	cam = CamScript.new()
	cam.name = "Camera"
	cam.dog = dog
	cam.room = room
	add_child(cam)
	cam.current = true
	# the first frame: the dog beside its bed, the camera off its shoulder so the
	# bed with its three glowing outlines and the door are both in the picture
	cam.cam_yaw = deg_to_rad(-80.0)
	cam.user_pitch = -0.08
	cam.idle_t = -1.0
	cam.opening = true
	cam.snap()
	ui = UiScript.new()
	add_child(ui)
	ui.pressed.connect(_on_ui)
	ui.orbit.connect(func(dx, dy): cam.orbit(dx, dy))
	dog.sound.connect(func(n): sfx.play(n))
	dog.barked.connect(_on_bark)
	dog.grabbed.connect(_on_grab)
	dog.dropped.connect(_on_drop)
	watcher.said.connect(func(t):
		sfx.play("hey" if t == "Hey" else "hm")
		dog.hear_person(watcher.global_position + Vector3(0, 1.55, 0), t))
	_bridge()

var _hand: Node3D = null
func _stand_in_hand() -> Node3D:
	if _hand == null or not is_instance_valid(_hand):
		_hand = Node3D.new()
		_hand.name = "StandInHand"
		add_child(_hand)
		var skin := StandardMaterial3D.new()
		skin.albedo_color = Color(0.86, 0.64, 0.5)
		var palm := MeshInstance3D.new()
		var pm := SphereMesh.new()
		pm.radius = 0.05
		pm.height = 0.05
		palm.mesh = pm
		palm.material_override = skin
		palm.scale = Vector3(1.0, 0.45, 1.25)
		_hand.add_child(palm)
		var arm := MeshInstance3D.new()
		var am := CylinderMesh.new()
		am.top_radius = 0.035
		am.bottom_radius = 0.03
		am.height = 0.55
		arm.mesh = am
		var sleeve := StandardMaterial3D.new()
		sleeve.albedo_color = Color(0.36, 0.5, 0.62)
		arm.material_override = sleeve
		arm.position = Vector3(0, 0.2, 0.2)
		arm.rotation = Vector3(-0.8, 0, 0)       # up and back from the palm (its front is -Z)
		_hand.add_child(arm)
	return _hand

## The camera asks (5 Dec, the lens rests behind her): while a food is still to
## bring home, a goal is waiting and the lens never drifts round to her face.
func goal_waiting() -> bool:
	return not won

var dbg_lady: CastPerson = null
## Picture page only: the room at night (the sun and the fill turned right down, blue) with one warm lamp
## at [x, z] (an omni light and a marker in the group "lamp"); the paw dust told it is night. false: day.
func _dbg_night(v) -> void:
	var we: WorldEnvironment = find_child("WorldEnvironment*", false, false) as WorldEnvironment
	if we == null:
		for n in get_children():
			if n is WorldEnvironment:
				we = n
	var sun: DirectionalLight3D = null
	for n in get_children():
		if n is DirectionalLight3D:
			sun = n
	var on: bool = v is Array
	if we:
		we.environment.ambient_light_color = Color(0.3, 0.36, 0.55) if on else Color(0.76, 0.68, 0.6)
		we.environment.ambient_light_energy = 0.3 if on else 0.6
	if sun:
		sun.light_energy = 0.12 if on else 0.8
		sun.light_color = Color(0.55, 0.65, 1.0) if on else Color(1.0, 0.95, 0.86)
	var old := get_node_or_null("DbgLamp")
	if old:
		old.queue_free()
	if on:
		var lamp := Marker3D.new()
		lamp.name = "DbgLamp"
		lamp.add_to_group("lamp")
		lamp.set_meta("colour", Color(1.0, 0.8, 0.5))
		lamp.set_meta("reach", 2.6)
		lamp.set_meta("on", true)
		add_child(lamp)
		lamp.global_position = Vector3(float(v[0]), 2.2, float(v[1]))
		var ol := OmniLight3D.new()
		ol.light_color = Color(1.0, 0.8, 0.5)
		ol.light_energy = 2.2
		ol.omni_range = 3.0
		lamp.add_child(ol)
	if dog.dust:
		dog.dust.on_day_part("night" if on else "midday", 0.0)

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.11, 0.09, 0.08)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.76, 0.68, 0.6)
	e.ambient_light_energy = 0.6
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	we.environment = e
	add_child(we)
	# a steep sun through a ceiling that casts no shadow: soft shadows under the
	# table and chairs, so the dark under the table reads as a hiding place
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-68, 28, 0)
	sun.light_energy = 0.8
	sun.light_color = Color(1.0, 0.95, 0.86)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.75
	sun.directional_shadow_max_distance = 12.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL   # one shadow pass, not four
	add_child(sun)
	# No omni lights: the Compatibility renderer draws every object once more for
	# each omni light that reaches it (264 draw calls with three). Sun + ambient only.

func _make_items() -> void:
	var bed: Vector3 = room.BED_CENTER
	var slots := {
		"loaf": Transform3D(Basis(Vector3.UP, PI * 0.5), bed + Vector3(-0.4, 0.12, 0.0)),
		"platter": Transform3D(Basis(), bed + Vector3(0.02, 0.12, 0.0)),
		"sausages": Transform3D(Basis(Vector3.UP, PI * 0.5), bed + Vector3(0.42, 0.12, 0.0)),
	}
	var homes := {
		"loaf": Transform3D(Basis(Vector3.UP, PI * 0.5), room.LOAF_HOME),
		"sausages": Transform3D(Basis(), room.SAUSAGE_HOME),
		"platter": Transform3D(Basis(), room.PLATTER_HOME),
	}
	for k in ["loaf", "sausages", "platter"]:
		var it := Item.new()
		it.name = k
		it.setup(k, homes[k], slots[k])
		it._dog_hint = dog
		it.posts = room.snag_posts
		add_child(it)
		items[k] = it
		it.snagged.connect(dog.on_snag)
	items["platter"].bun_fell.connect(_on_bun_fell)
	dog.items = items.values()

func _make_bed_outlines() -> void:
	var bed: Vector3 = room.BED_CENTER
	var top := bed + Vector3(0, 0.125, 0)
	for k in ["loaf", "sausages", "platter"]:
		var col: Color = items[k].glow_col
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.albedo_color = col
		outline_mats[k] = m
	# loaf: a long rounded outline across the bed
	outlines["loaf"] = Mk.outline_rect(self, 0.11, 0.66, top + Vector3(-0.4, 0, 0), outline_mats["loaf"], 0.03)
	# platter: a circle, with three small bun circles inside
	var pl := Mk.outline_circle(self, 0.22, top + Vector3(0.02, 0, 0), outline_mats["platter"], 0.03, 22)
	for o in [Vector2(-0.075, 0.045), Vector2(0.075, 0.045), Vector2(0.0, -0.08)]:
		Mk.outline_circle(pl, 0.05, Vector3(o.x, 0, o.y), outline_mats["loaf"], 0.016, 10)
	outlines["platter"] = pl
	# sausages: a chain of link outlines
	var ss := Node3D.new()
	ss.position = top + Vector3(0.42, 0, 0)
	add_child(ss)
	for i in 6:
		var l := Mk.outline_rect(ss, 0.045, 0.1, Vector3(sin(i * 1.3) * 0.025, 0, -0.3 + i * 0.11), outline_mats["sausages"], 0.022)
		l.rotation.y = sin(i * 1.3) * 0.3
	outlines["sausages"] = ss
	_make_ghosts(top)
	# the bed's rim glows warm gold until all three are home: the eye goes there
	bed_glow = StandardMaterial3D.new()
	bed_glow.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	bed_glow.albedo_color = Color(1.0, 0.82, 0.45)
	var ring := Mk.outline_circle(self, 1.0, bed + Vector3(0, 0.165, 0), bed_glow, 0.05, 32)
	ring.scale = Vector3(room.BED_RX + 0.1, 1, room.BED_RZ + 0.1)
	Mk.merge_meshes(ring)
	for k in outlines:
		Mk.merge_meshes(outlines[k])
		Mk.merge_meshes(ghosts[k])
		for mi in outlines[k].find_children("*", "MeshInstance3D", true, false):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for mi in ghosts[k].find_children("*", "MeshInstance3D", true, false):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# a warm light and slow rising motes over the bed: the eye goes there first
	var motes := CPUParticles3D.new()
	motes.amount = 22
	motes.lifetime = 3.0
	motes.position = bed + Vector3(0, 0.15, 0)
	motes.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	motes.emission_box_extents = Vector3(room.BED_RX * 0.8, 0.02, room.BED_RZ * 0.8)
	motes.direction = Vector3.UP
	motes.spread = 12.0
	motes.gravity = Vector3(0, 0.05, 0)
	motes.initial_velocity_min = 0.15
	motes.initial_velocity_max = 0.3
	var mm := SphereMesh.new()
	mm.radius = 0.03
	mm.height = 0.06
	mm.radial_segments = 6
	mm.rings = 3
	var mmat := StandardMaterial3D.new()
	mmat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mmat.albedo_color = Color(1.0, 0.9, 0.55)
	mm.material = mmat
	motes.mesh = mm
	motes.scale_amount_curve = null
	add_child(motes)
	bed_motes = motes

## The empty places on the bed, drawn as glowing see-through shapes of the
## three foods, so the goal reads from across the room at dog height.
var bed_motes: CPUParticles3D
var bed_glow: StandardMaterial3D
var ghosts := {}
var ghost_mats := {}
func _make_ghosts(top: Vector3) -> void:
	for k in ["loaf", "sausages", "platter"]:
		var c: Color = items[k].glow_col
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		m.albedo_color = Color(c.r, c.g, c.b, 0.6)
		m.depth_draw_mode = BaseMaterial3D.DEPTH_DRAW_DISABLED
		ghost_mats[k] = m
		var n := Node3D.new()
		add_child(n)
		ghosts[k] = n
	var gl := Mk.capsule(ghosts["loaf"], 0.05, 0.62, top + Vector3(-0.4, 0.05, 0), ghost_mats["loaf"])
	gl.rotation.x = PI * 0.5
	for i in 6:
		var gs := Mk.capsule(ghosts["sausages"], 0.034, 0.13, top + Vector3(0.42 + sin(i * 1.3) * 0.025, 0.035, -0.3 + i * 0.11), ghost_mats["sausages"])
		gs.rotation.x = PI * 0.5
	Mk.cyl(ghosts["platter"], 0.21, 0.02, top + Vector3(0.02, 0.012, 0), ghost_mats["platter"], "", 0.21, 24)
	for o in [Vector2(-0.075, 0.045), Vector2(0.075, 0.045), Vector2(0.0, -0.08)]:
		Mk.sphere(ghosts["platter"], 0.048, top + Vector3(0.02 + o.x, 0.05, o.y), ghost_mats["loaf"], "", Vector3(1, 0.68, 1))

func _on_ui(id: String) -> void:
	match id:
		"grab": dog.act()
		"jump": dog.jump()
		"bark": dog.bark()
		"sit": dog.toggle_sit()
		"turn": dog.turn_item()
		"restart": get_tree().reload_current_scene()

func _unhandled_input(ev: InputEvent) -> void:
	if won and ev.is_action_pressed("restart"):
		get_tree().reload_current_scene()
		return
	if ev.is_action_pressed("grab"):
		dog.act()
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

func _physics_process(dt: float) -> void:
	game_t += dt
	# movement: keyboard / gamepad stick and the touch stick, relative to the camera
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
	if test_move != null:
		dog.move_input = test_move
		dog.sprint_input = test_sprint
	dog.walk_input = Input.is_action_pressed("walk")
	if ui.run_on and v.length() < 0.05 and dog.ground_speed < 0.2:
		ui.run_on = false
	var rs := Input.get_vector("cam_left", "cam_right", "cam_up", "cam_down")
	if rs.length() > 0.1:
		cam.orbit(-rs.x * 2.2 * dt, -rs.y * 1.6 * dt)
	cam.portrait = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x
	_update_rings(dt)

func _process(dt: float) -> void:
	var t := game_t
	for k in items:
		items[k].tick_idle(dt, t)
	# outlines pulse until their food is home
	for k in outline_mats:
		var done := _delivered(k)
		var m: StandardMaterial3D = outline_mats[k]
		var c: Color = items[k].glow_col
		var a := 0.55 + 0.45 * sin(t * 3.0)
		m.albedo_color = Color(c.r, c.g, c.b) if not done else Color(c.r * 0.5, c.g * 0.5, c.b * 0.5)
		if not done:
			m.albedo_color = Color(c.r, c.g, c.b).lerp(Color(1, 1, 1), 0.3 * a)
		ghosts[k].visible = not done
		var gm: StandardMaterial3D = ghost_mats[k]
		gm.albedo_color.a = 0.45 + 0.4 * a
	if bed_glow:
		var g := 0.6 + 0.4 * sin(t * 2.4)
		bed_glow.albedo_color = Color(1.0, 0.8, 0.42).lerp(Color(1, 1, 0.85), g * 0.5)
	ui.carrying = dog.carrying != null
	# the paw says Drop on the bed (step 10: Grab and drop live in the Actions panel)
	ui.drop_here = dog.carrying != null and room.on_bed(dog.global_position + dog.forward() * 0.3)
	ui.can_turn = dog.carrying != null and dog.carrying.long
	ui.turn_prompt = dog.turn_prompt > 0.0
	ui.goals = {"loaf": _delivered("loaf"), "sausages": _delivered("sausages"), "platter": _platter_count()}
	if not won and _delivered("loaf") and _delivered("sausages") and _platter_count() == 3:
		won = true
		won_t = game_t
		ui.won = true
		bed_motes.amount = 40
		dog.happy_t = 30.0
		sfx.play("win")

func _delivered(k: String) -> bool:
	return items[k].state == "delivered"

## buns home: on the delivered platter, plus fallen buns delivered on their own
func _platter_count() -> int:
	var n := 0
	if _delivered("platter"):
		n += items["platter"].buns_aboard()
	for k in items:
		if k.begins_with("bun") and items[k].state == "delivered":
			n += 1
	return n

func _on_grab(it: Item) -> void:
	watcher.on_dog_grabbed(it)

func _on_drop(it: Item, delivered: bool) -> void:
	if delivered and it.kind == "bun" and _delivered("platter"):
		# a fallen bun goes back onto the delivered platter
		var p: Item = items["platter"]
		p.add_bun(it.bun_index)
		items.erase(it.name)
		dog.items = items.values()
		it.queue_free()

func _on_bun_fell(info: Dictionary) -> void:
	var b := Item.new()
	var id: int = info["index"]
	b.name = "bun%d" % id
	var pos: Vector3 = info["pos"]
	# it lands on the surface below
	var q := PhysicsRayQueryParameters3D.create(pos + Vector3(0, 0.2, 0), pos + Vector3(0, -3, 0), Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	var ground := Vector3(pos.x, 0.0, pos.z)
	if hit:
		ground = hit.position
	var p: Item = items["platter"]
	var home := Transform3D(Basis(), p.home.origin + Vector3([-0.075, 0.075, 0.0][id], 0.03, [0.045, 0.045, -0.08][id]))
	var slot := Transform3D(Basis(), p.bun_world_slot(id) + Vector3(0, 0.03, 0))
	b.setup("bun", home, slot)
	b.bun_index = id
	b._dog_hint = dog
	add_child(b)
	b.on_dropped(ground, 0.0)
	items[b.name] = b
	dog.items = items.values()
	sfx.play("drop")

func _on_bark(p: Vector3, radius: float, muffled: bool) -> void:
	var heard := watcher.hear_bark(p, radius)
	if heard:
		dog.on_bark_answered()
	# a ring that grows from the dog's head: the bark's reach, drawn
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
	mi.position = Vector3(p.x, 0.05, p.z)
	mi.scale = Vector3.ONE * 0.1
	add_child(mi)
	rings.append([mi, 0.0, maxf(radius, 0.6) * 0.35])
	last_bark = {"pos": Item._v(p), "radius": radius, "heard": heard, "muffled": muffled}

var last_bark := {}
var test_move = null               # test pictures only: a held stick in world space
var test_sprint := false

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
	Bridge.handle("layout", func(_a): return {
		"bed": Item._v(room.BED_CENTER), "gap_mid": Item._v(room.gap_mid), "gap_dir": Item._v(room.gap_dir),
		"gap_width": snappedf(room.gap_width, 0.001), "gap_a": Item._v(room.gap_a), "gap_b": Item._v(room.gap_b),
		"loaf": Item._v(room.LOAF_HOME), "stool": Item._v(room.STOOL_POS), "sausages": Item._v(items["sausages"].grab_point()),
		"platter": Item._v(room.PLATTER_HOME), "table": Item._v(room.TABLE_CENTER), "work": Item._v(watcher.WORK), "sink": Item._v(watcher.SINK),
	})
	Bridge.handle("audio", func(_a): return {"peak_db": AudioServer.get_bus_peak_volume_left_db(0, 0), "played": sfx.played})
	Bridge.handle("debug", func(a): return _debug(a))

func state() -> Dictionary:
	var its := {}
	for k in items:
		its[k] = items[k].snapshot()
	return {"t": snappedf(game_t, 0.01), "dog": dog.snapshot(), "items": its, "watcher": watcher.snapshot(),
		"cam": cam.snapshot(), "ui": ui.snapshot(), "won": won, "won_t": won_t, "platter_count": _platter_count(),
		"last_bark": last_bark, "frames": Engine.get_physics_frames()}

## Test-only setup (pictures and rule tests): only on ?test=1 pages or headless runs.
func _debug(a) -> Variant:
	if not (test_mode or DisplayServer.get_name() == "headless"):
		return {"error": "debug commands need ?test=1"}
	# the argument may come as text (a headless test, or a page that sends JSON text)
	if a is String:
		a = preload("res://scripts/bridge.gd").parse_text(a)
	var d: Dictionary = a if a is Dictionary else {}
	if d.has("dog"):
		var p: Array = d["dog"]
		dog.global_position = Vector3(p[0], p[1], p[2])
		dog.velocity = Vector3.ZERO
		dog.speed = 0.0
		if d.has("yaw"):
			dog.heading = d["yaw"]
			dog.rotation.y = dog.heading
		cam.cam_yaw = dog.heading
		cam.snap()
		dog.mood.on_input()      # a new place: the idle chain starts again
	if d.has("cam_yaw"):
		cam.cam_yaw = d["cam_yaw"]
		cam.idle_t = d.get("cam_hold", 0.0)
		cam.snap()
	if d.has("watcher_step"):
		watcher.step = d["watcher_step"]
		watcher.step_t = 0.0
		watcher.path = PackedVector3Array()
		watcher.state = "routine"
	if d.has("watcher_pos"):
		var wp: Array = d["watcher_pos"]
		watcher.global_position = Vector3(wp[0], 0, wp[2])
	if d.has("watcher_yaw"):
		watcher.yaw = d["watcher_yaw"]
	if d.has("greeter"):
		# test pages only: a stand-in someone for the hello button (scripts/greeter_stub.gd)
		var ga: Array = d["greeter"]
		var gs := preload("res://scripts/greeter_stub.gd").new()
		gs.name = "Greeter%d" % get_tree().get_nodes_in_group("greetable").size()
		if ga.size() > 3:
			gs.kind = str(ga[3])
		add_child(gs)
		gs.global_position = Vector3(ga[0], ga[1], ga[2])
		var to: Vector3 = dog.global_position - gs.global_position
		gs.rotation.y = float(ga[4]) if ga.size() > 4 else atan2(to.x, to.z)
	if d.has("greeters_clear"):
		for n in get_tree().get_nodes_in_group("greetable"):
			if n is GreeterStub:
				n.queue_free()
	if d.has("give"):
		var it: Item = items[d["give"]]
		if dog.carrying == null:
			dog.grab(it)
	if d.has("catchup"):
		# test harness only: how many physics steps may run per drawn frame
		Engine.max_physics_steps_per_frame = clampi(int(d["catchup"]), 1, 30)
	if d.has("mood"):
		var mm: Array = d["mood"]
		dog.set_mood(mm[0], mm[1] if mm.size() > 1 else 1.0, mm[2] if mm.size() > 2 else 0.0)
	if d.has("shot"):
		cam.shot = d["shot"]
		cam.opening = false
	if d.has("unshot"):
		cam.shot = null
	if d.has("pose"):
		# hold these channels over the brain's (pictures only); {} lets go
		dog.test_channels = d["pose"]
	if d.has("move"):
		var mv: Array = d["move"]
		test_move = Vector3(mv[0], 0, mv[1])
		test_sprint = mv.size() > 2 and bool(mv[2])
	if d.has("stop"):
		test_move = null
		test_sprint = false
	if d.has("say"):
		watcher.said.emit(d["say"])
	if d.has("caught"):
		dog.caught()
	if d.has("props"):
		# test pictures only: plain wooden blocks [sx, sy, sz, px, py, pz] (a crate,
		# a wall with a window, a cat-sized stand-in); [] clears them
		var old_p := get_node_or_null("TestProps")
		if old_p:
			old_p.free()
		var pr := Node3D.new()
		pr.name = "TestProps"
		add_child(pr)
		for b in d["props"]:
			Mk.solid(pr, Vector3(b[0], b[1], b[2]), Vector3(b[3], b[4], b[5]), Color(0.6, 0.43, 0.27) if b.size() < 7 else Color(b[6], b[7], b[8]), "Prop")
	if d.has("bun"):
		# test pictures only: a bun lying at a point (on a table for paws up)
		var bp: Array = d["bun"]
		var bun := Item.new()
		bun.name = "TestBun"
		var hx := Transform3D(Basis(), Vector3(bp[0], bp[1], bp[2]))
		bun.setup("bun", hx, hx)
		add_child(bun)
		dog.items.append(bun)
	if d.has("watcher_off"):
		watcher.visible = false
		watcher.process_mode = Node.PROCESS_MODE_DISABLED
	if d.has("hello"):
		# the story's hello, for pictures and tests: {"hello": [x, y, z]}
		var hp: Array = d["hello"]
		dog.hello(Vector3(hp[0], hp[1], hp[2]), float(d.get("hello_s", 2.6)))
	if d.has("bow"):
		dog.play_bow(float(d["bow"]))
	if d.has("paws_up"):
		dog.try_paws_up()
	if d.has("sit"):
		dog.sitting = bool(d["sit"])
		dog.speed = 0.0
	if d.has("zoomies"):
		dog.mood.on_delivered()
	if d.has("hud"):
		ui.visible = bool(d["hud"])
	# brief 79, pictures and tests: the camera as it was (old beside new); any of the
	# dog's verbs by name {"call": [name, arg...]} (a 3-number list is a point); a
	# sheet to wear; another camera that hands the picture back
	if d.has("cam_legacy"):
		cam.legacy = bool(d["cam_legacy"])
	if d.has("cam_open"):
		cam.opening = bool(d["cam_open"])
	# 5 Dec (pictures only): the lens's goal hook and the place's clock
	if d.has("cam_goal"):
		cam.goal_waiting = d["cam_goal"] if d["cam_goal"] is bool else null
	if d.has("cam_place"):
		cam.place_t = float(d["cam_place"])
	# a stand-in hand (pictures only: not a resident): a palm and a forearm at a point;
	# hand_crust puts a crust on it, take_crust has the dog take it (dog.take_from),
	# hand_fetch puts an item in it (as a person's hand after a hand-over)
	if d.has("hand"):
		var hp: Array = d["hand"]
		_stand_in_hand().global_position = Vector3(hp[0], hp[1], hp[2])
		if hp.size() > 3:
			_stand_in_hand().rotation.y = float(hp[3])
	if d.has("hand_crust"):
		var cr := MeshInstance3D.new()
		cr.name = "Crust"
		var cm := CapsuleMesh.new()
		cm.radius = 0.028
		cm.height = 0.13
		cr.mesh = cm
		var mat := StandardMaterial3D.new()
		mat.albedo_color = Color(0.78, 0.5, 0.24)
		cr.material_override = mat
		cr.rotation = Vector3(0, 0, PI * 0.5)
		_stand_in_hand().add_child(cr)
		cr.position = Vector3(0, 0.035, 0)
	if d.has("take_crust"):
		var c = _stand_in_hand().get_node_or_null("Crust")
		if c:
			dog.take_from(c)
	if d.has("hand_fetch"):
		items[d["hand_fetch"]].on_fetched(_stand_in_hand())
	if d.has("follower"):
		var fp = d["follower"]
		dog.follower = Vector3(fp[0], fp[1], fp[2]) if fp is Array else null
	# step 10 (pictures only): a plate of food in front of her to steal; the ground's kind
	# held (the room has only wood, tile and carpet); the Actions panel
	if d.has("steal_food"):
		var sp: Array = d["steal_food"]
		# brief 127: until the STORY lane's meal lands, a CHOP (a browned round of
		# meat with a white bone handle), never a block
		var food := Node3D.new()
		var meat := MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 0.095
		cm.bottom_radius = 0.1
		cm.height = 0.04
		cm.radial_segments = 14
		meat.mesh = cm
		meat.scale = Vector3(1.0, 1.0, 0.72)
		var fm := StandardMaterial3D.new()
		fm.albedo_color = Color(0.93, 0.55, 0.5)     # a pink chop: it must show against her ginger coat
		meat.material_override = fm
		food.add_child(meat)
		var bone := MeshInstance3D.new()
		var bc := CapsuleMesh.new()
		bc.radius = 0.02
		bc.height = 0.17
		bc.radial_segments = 8
		bc.rings = 2
		bone.mesh = bc
		bone.rotation = Vector3(0, 0, PI / 2)
		bone.position = Vector3(0.13, 0.0, 0.0)
		var bm2 := StandardMaterial3D.new()
		bm2.albedo_color = Color(0.96, 0.93, 0.84)
		bone.material_override = bm2
		food.add_child(bone)
		food.name = "Lunch"
		add_child(food)
		food.global_position = Vector3(sp[0], sp[1], sp[2])
		if d.get("now", false):
			dog.steal_beat(food)
	if d.has("steal_now"):
		var f = get_node_or_null("Lunch")
		if f:
			dog.steal_beat(f)
	if d.has("ground"):
		dog._gk = str(d["ground"])
		dog._gk_t = 99999.0 if str(d["ground"]) != "" else 0.0
	# brief 127 (pictures only): a flat patch of ground of a colour under her, to show
	# the dust on dark and pale ground alike ([] takes it away)
	if d.has("patch"):
		var old := get_node_or_null("TestPatch")
		if old:
			old.queue_free()
		var pc: Array = d["patch"]
		if pc.size() >= 3:
			var pm := MeshInstance3D.new()
			var pl := PlaneMesh.new()
			pl.size = Vector2(9, 9)
			pm.mesh = pl
			var mat := StandardMaterial3D.new()
			mat.albedo_color = Color(float(pc[0]), float(pc[1]), float(pc[2]))
			mat.roughness = 1.0
			pm.material_override = mat
			pm.name = "TestPatch"
			add_child(pm)
			pm.global_position = Vector3(dog.global_position.x, dog.global_position.y + 0.004, dog.global_position.z)
	if d.has("panel"):
		if d["panel"]:
			ui.open_actions()
		else:
			ui.close_actions()
	if d.has("call"):
		var c: Array = d["call"]
		var args := []
		for ca in c.slice(1):
			args.append(Vector3(ca[0], ca[1], ca[2]) if ca is Array and ca.size() == 3 else ca)
		if dog.has_method(str(c[0])):
			dog.callv(str(c[0]), args)
	# brief 136 picture page: the old lady (the CAST lane's CastPerson), her "Tut tut" with the beat lens
	# (tut true: as the STORY lane calls it) or from the chase lens (tut false: no camera call)
	if d.has("lady"):
		var la: Array = d["lady"]
		if dbg_lady == null or not is_instance_valid(dbg_lady):
			dbg_lady = CastResidents.make("old_lady")
			add_child(dbg_lady)
		dbg_lady.global_position = Vector3(la[0], la[1], la[2])
		var tl: Vector3 = dog.global_position
		dbg_lady.look_at(Vector3(tl.x, dbg_lady.global_position.y, tl.z), Vector3.UP)    # a cast person faces -Z (as the cast's own shows place them)
	if d.has("tut") and dbg_lady != null and is_instance_valid(dbg_lady):
		dbg_lady.perform("tut_tut", dog)
		if bool(d["tut"]):
			cam.place_t = maxf(cam.place_t, 30.0)
			cam.frame_two(dbg_lady, dog, 4.0)
	if d.has("nap"):
		if bool(d["nap"]):
			dog.nap()
		else:
			dog.wake_up()
	if d.has("night"):
		_dbg_night(d["night"])
	if d.has("friend_dog"):
		var fa: Array = d["friend_dog"]
		var fd: Node3D = preload("res://scripts/friend_dog_stub.gd").new()
		add_child(fd)
		fd.global_position = Vector3(fa[0], fa[1], fa[2])
		var tf: Vector3 = dog.global_position
		fd.look_at(Vector3(tf.x, fd.global_position.y, tf.z), Vector3.UP)
	if d.has("wear_sheet"):
		var sh := MeshInstance3D.new()
		sh.name = "TestSheet"
		var bm := BoxMesh.new()
		bm.size = Vector3(0.62, 0.05, 1.0)
		sh.mesh = bm
		var smat := StandardMaterial3D.new()
		smat.albedo_color = Color(0.95, 0.95, 0.92)
		sh.material_override = smat
		for sx in [-1.0, 1.0]:
			var side := MeshInstance3D.new()
			var sm := BoxMesh.new()
			sm.size = Vector3(0.04, 0.42, 0.95)
			side.mesh = sm
			side.material_override = smat
			side.position = Vector3(sx * 0.3, -0.2, 0.0)
			sh.add_child(side)
		sh.position = Vector3(0, 0.04, 0.05)
		dog.wear(sh, float(d["wear_sheet"]))
	if d.has("handback"):
		var hv: Array = d["handback"]
		var oc := Camera3D.new()
		oc.name = "TestOtherCam"
		add_child(oc)
		oc.fov = 48.0
		oc.global_position = Vector3(hv[0], hv[1], hv[2])
		oc.look_at(Vector3(hv[3], hv[4], hv[5]), Vector3.UP)
		oc.current = true
		if hv.size() > 6 and float(hv[6]) > 0.0:
			cam.take_back(oc, float(hv[6]))
	if d.has("deliver"):
		for k in d["deliver"]:
			items[k].deliver()
	return state()
