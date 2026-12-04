extends Node3D
## SNIFF VISION, proven in one back garden. The dog, its follow camera and the
## touch controls are the dog lane's, used as they stand; everything here wraps
## them. Hold Sniff (or tap it to stay): the view glides into the dog's eyes at
## nose height, colour goes quiet and smells show as ribbons. Follow one to its
## source and the dog points. Three finds: a sausage under the washing basket,
## a bone in the flower bed, a lost glove whose owner waits behind the gate.

const GardenScript := preload("res://snout/garden_world.gd")
const ScentScript := preload("res://snout/scent.gd")
const SnoutCamScript := preload("res://snout/snout_cam.gd")
const SnoutUiScript := preload("res://snout/snout_ui.gd")
const AudioScript := preload("res://snout/snout_audio.gd")
const FindScript := preload("res://snout/find_item.gd")
const CamScript := preload("res://scripts/follow_cam.gd")
const UiScript := preload("res://scripts/ui.gd")
const SfxScript := preload("res://scripts/sfx.gd")

const TAP_MS := 250             # a press shorter than this is a tap: sniff vision stays on
const FP_SPEED_M := 0.42        # stick scale in sniff vision: walk at about 1.2 m/s (canon crouch speed)
const FP_TURN := 70.0           # degrees a second at full stick (slow, for comfort)
const FP_TURN_ACC := 220.0      # degrees a second squared: no sudden starts
const TEASE_AT := 5.0           # seconds: if nobody has sniffed yet, a ribbon shows itself
const HEAD_BASE := Vector3(0, 0.56, -0.31)

var garden: Node3D
var dog: Dog
var cam: Camera3D               # the dog lane's follow camera (not current; the snout camera copies it)
var scam: Camera3D
var ui: CanvasLayer
var sui: CanvasLayer
var sfx: Node
var audio: Node
var scent: Node3D
var items := {}
var person: Node3D
var person_hand: Node3D
var env: Environment
var sun: DirectionalLight3D
var dirt: CPUParticles3D

var game_t := 0.0
var test_mode := false
var snout := false              # wanted on
var stay := false               # tap-to-stay is holding it on
var press_ms := -1
var held := false
var lock_until_release := false
var enter_count := 0
var first_ribbon_t := -1.0
var first_snout_t := -1.0
var turn_vel := 0.0
var ribbons := {}               # name -> Ribbon (main ones)
var strength := {}              # name -> 0..1 now
var max_strength := {}
var done := {"food": false, "buried": false, "person": false, "animal": false}
var pin := {"food": 0.0, "buried": 0.0, "person": 0.0, "animal": 0.0}
var tease_t := -1.0
var sniff_rate := 0.0
var point_kind := ""
var point_w := 0.0
var point_t := 0.0
var point_hold := false         # after a point the stick is ignored until it is let go once
var points := []                # [kind, game time] each time the dog pointed
var busy_t := 0.0               # digging or nudging: the dog is still
var busy := ""
var dig_at := Vector3.ZERO
var nudge_what := ""
var tip := {"basket": 0.0, "bucket": 0.0}
var tipped := {"basket": false, "bucket": false}
var digs := []                  # every dig: [pos, found]
var chew_t := 0.0
var finds := {"sausage": false, "bone": false, "glove": false}
var glove_given_t := -1.0
var ended := false
var say_text := ""
var say_t := 0.0
var desat := []                 # [material, original colour]
var desat_k := -1.0
var log_events := []

func _ready() -> void:
	InputSetup.ensure()
	_snout_input()
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("location.search", true)
		test_mode = str(q).find("test=1") >= 0
		var m := RegEx.create_from_string("catchup=(\\d+)").search(str(q))
		if m:
			Engine.max_physics_steps_per_frame = clampi(int(m.get_string(1)), 1, 30)
	_env()
	garden = GardenScript.new()
	garden.name = "Garden"
	add_child(garden)
	sfx = SfxScript.new()
	add_child(sfx)
	audio = AudioScript.new()
	add_child(audio)
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = garden
	add_child(dog)
	dog.global_position = garden.START
	dog.heading = garden.START_YAW
	_make_finds()
	_make_person()
	scent = ScentScript.new()
	scent.name = "Scent"
	add_child(scent)
	_make_ribbons()
	cam = CamScript.new()
	cam.name = "FollowCam"
	cam.dog = dog
	cam.room = garden
	add_child(cam)
	# the first frame: behind the dog's shoulder, the lawn, the basket and the line ahead
	cam.cam_yaw = garden.START_YAW + 0.18
	cam.user_pitch = -0.12
	cam.idle_t = -1.0
	cam.snap()
	scam = SnoutCamScript.new()
	scam.name = "SnoutCam"
	scam.follow = cam
	scam.dog = dog
	add_child(scam)
	scam.current = true
	scam.fp_yaw = dog.heading
	ui = UiScript.new()
	add_child(ui)
	ui.pressed.connect(_on_ui)
	ui.orbit.connect(func(dx, dy):
		if scam.k > 0.5:
			scam.orbit_look(dx * 0.6, dy * 0.6)
		else:
			cam.orbit(dx, dy))
	sui = SnoutUiScript.new()
	sui.main_ui = ui
	add_child(sui)
	sui.sniff_down.connect(_sniff_down)
	sui.sniff_up.connect(_sniff_up)
	sui.end_choice.connect(_on_end_choice)
	dog.sound.connect(func(n): sfx.play(n))
	dog.grabbed.connect(_on_grab)
	dog.dropped.connect(_on_drop)
	dirt = _make_dirt()
	_collect_materials()
	_bridge()

static func _snout_input() -> void:
	if InputMap.has_action("snout"):
		return
	InputMap.add_action("snout", 0.3)
	var k := InputEventKey.new()
	k.physical_keycode = KEY_TAB
	InputMap.action_add_event("snout", k)
	var mb := InputEventMouseButton.new()
	mb.button_index = MOUSE_BUTTON_RIGHT
	InputMap.action_add_event("snout", mb)
	var jt := InputEventJoypadMotion.new()
	jt.axis = JOY_AXIS_TRIGGER_LEFT
	jt.axis_value = 1.0
	InputMap.action_add_event("snout", jt)
	InputMap.add_action("dig", 0.2)
	var f := InputEventKey.new()
	f.physical_keycode = KEY_F
	InputMap.action_add_event("dig", f)

func _env() -> void:
	var we := WorldEnvironment.new()
	env = Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.62, 0.76, 0.86)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.78, 0.8, 0.76)
	env.ambient_light_energy = 0.48
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	we.environment = env
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, 35, 0)
	sun.light_energy = 0.82
	sun.light_color = Color(1.0, 0.95, 0.85)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.7
	sun.directional_shadow_max_distance = 14.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)

func _make_finds() -> void:
	var s: Item = FindScript.new()
	s.setup_find("sausage", garden.BASKET, 0.3)
	s.revealed = false
	s.name = "sausage"
	s._dog_hint = dog
	add_child(s)
	items["sausage"] = s
	var b: Item = FindScript.new()
	b.setup_find("bone", garden.BONE, 0.8)
	b.revealed = false
	b.name = "bone"
	b._dog_hint = dog
	add_child(b)
	items["bone"] = b
	var g: Item = FindScript.new()
	g.setup_find("glove", garden.GLOVE, -0.5)
	g.name = "glove"
	g._dog_hint = dog
	add_child(g)
	items["glove"] = g
	dog.items = items.values()

## The gate's owner: a friendly neighbour who comes to the gate at the end.
func _make_person() -> void:
	person = Node3D.new()
	person.name = "Owner"
	add_child(person)
	person.position = garden.GATE + Vector3(0.75, 0, 2.2)
	person.rotation.y = PI * 0.5        # facing west, into the garden
	var coat := Color(0.48, 0.4, 0.62)
	var skin := Color(0.82, 0.64, 0.5)
	for sx in [-1, 1]:
		Mk.capsule(person, 0.07, 0.8, Vector3(sx * 0.1, 0.42, 0), Color(0.25, 0.27, 0.32))
	var torso := Mk.capsule(person, 0.2, 0.7, Vector3(0, 1.12, 0), coat)
	torso.scale = Vector3(1.0, 1.0, 0.75)
	Mk.sphere(person, 0.115, Vector3(0, 1.6, 0), skin)
	Mk.sphere(person, 0.12, Vector3(0, 1.66, 0.03), Color(0.75, 0.75, 0.78), "", Vector3(1.0, 0.7, 1.0))
	for sx in [-1, 1]:
		Mk.sphere(person, 0.014, Vector3(sx * 0.04, 1.62, -0.105), Color(0.1, 0.08, 0.07))
	Mk.box(person, Vector3(0.05, 0.012, 0.01), Vector3(0, 1.56, -0.11), Color(0.55, 0.3, 0.28))    # a smile
	Mk.capsule(person, 0.055, 0.6, Vector3(0.24, 1.08, 0), coat)
	var arm := Node3D.new()
	arm.name = "Arm"
	arm.position = Vector3(-0.24, 1.35, 0)
	person.add_child(arm)
	Mk.capsule(arm, 0.055, 0.6, Vector3(0, -0.28, 0), coat)
	person_hand = Node3D.new()
	person_hand.position = Vector3(0, -0.6, 0)
	arm.add_child(person_hand)
	Mk.sphere(person_hand, 0.045, Vector3.ZERO, skin)
	Mk.merge_pivots(person)
	for mi in person.find_children("*", "MeshInstance3D", true, false):
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	person.visible = false

func _make_ribbons() -> void:
	var R = ScentScript.Ribbon
	var g = garden
	# food: rises from the basket's slots and drifts on the breeze toward the patio
	var f = R.new()
	f.name = "food"
	f.kind = "food"
	f.pts = ScentScript.drift(g.BASKET + Vector3(0, 0.18, 0), 5.6, 0.32, 0.9, 44)
	f.source = g.BASKET
	f.source_r = 0.85
	scent.add_ribbon(f)
	ribbons["food"] = f
	# buried: dashes rising straight out of the soil over the bone, then drifting;
	# two thin old wisps elsewhere in the bed, so "thickest" means something
	var b = R.new()
	b.name = "buried"
	b.kind = "buried"
	var bp := PackedVector3Array()
	for i in 6:
		bp.append(g.BONE + Vector3(0, 0.02 + i * 0.09, 0))
	var bd := ScentScript.drift(g.BONE + Vector3(0, 0.37, 0), 3.4, 0.0, -0.5, 26)
	for i in range(1, bd.size()):
		bp.append(bd[i])
	b.pts = bp
	b.source = g.BONE
	b.source_r = 0.5
	scent.add_ribbon(b)
	ribbons["buried"] = b
	for wp in [Vector3(5.25, 0, -3.6), Vector3(6.1, 0, 0.5)]:
		var w = R.new()
		w.name = "buried_old"
		w.kind = "buried"
		w.main = false
		w.thin = 0.45
		w.fade = 0.55
		var wpts := PackedVector3Array()
		for i in 7:
			wpts.append(wp + Vector3(sin(i * 0.9) * 0.05, 0.02 + i * 0.07, 0))
		w.pts = wpts
		scent.add_ribbon(w)
	# person: the glove's owner walked from the bench, across the lawn, out of the
	# side gate. Thick at the gate (where it leads), thin back at the glove.
	var p = R.new()
	p.name = "person"
	p.kind = "person"
	var way := [g.GATE + Vector3(-0.35, 0, 0), Vector3(5.4, 0, 3.0), Vector3(2.8, 0, 2.55), Vector3(0.2, 0, 2.35), Vector3(-2.4, 0, 2.75), Vector3(-4.3, 0, 2.3), g.GLOVE + Vector3(0.1, 0, 0)]
	p.pts = ScentScript.trail(way, 0.12, 3.0)
	p.source = g.GLOVE
	p.source_r = 0.7
	scent.add_ribbon(p)
	ribbons["person"] = p
	# animal: a hedgehog came in under the north fence and went to sleep by the shed
	var a = R.new()
	a.name = "animal"
	a.kind = "animal"
	var away := [g.HEDGEHOG + Vector3(0.25, 0, -0.1), Vector3(-2.4, 0, -3.6), Vector3(-1.9, 0, -4.4), Vector3(-1.2, 0, -5.0), g.FENCE_GAP + Vector3(0, 0, 0.25)]
	a.pts = ScentScript.trail(away, 0.1, 3.0)
	a.source = g.HEDGEHOG
	a.source_r = 0.75
	scent.add_ribbon(a)
	ribbons["animal"] = a
	scent.build()
	for k in ribbons:
		strength[k] = 0.0
		max_strength[k] = 0.0

func _make_dirt() -> CPUParticles3D:
	var p := CPUParticles3D.new()
	p.emitting = false
	p.one_shot = true
	p.amount = 26
	p.lifetime = 0.7
	p.explosiveness = 0.6
	p.direction = Vector3(0, 1, 0.6)
	p.spread = 40.0
	p.initial_velocity_min = 1.2
	p.initial_velocity_max = 2.0
	p.gravity = Vector3(0, -9.0, 0)
	var sm := SphereMesh.new()
	sm.radius = 0.04
	sm.height = 0.08
	sm.radial_segments = 5
	sm.rings = 3
	sm.material = Mk.mat(Color(0.3, 0.2, 0.13))
	p.mesh = sm
	add_child(p)
	return p

## Every colour in the scene, so sniff vision can make the world quiet.
func _collect_materials() -> void:
	var seen := {}
	for n in find_children("*", "MeshInstance3D", true, false):
		var mi := n as MeshInstance3D
		if mi.get_parent() == scent or scam.is_ancestor_of(mi):
			continue
		var m = mi.material_override
		if m is StandardMaterial3D and not seen.has(m):
			seen[m] = true
			desat.append([m, m.albedo_color])

## The dog lane's colours are shared by every scene (Mk.mat caches them): put
## them back when this scene goes, or the next one would start grey.
func _exit_tree() -> void:
	desat_k = -1.0
	_apply_desat(0.0)

func _apply_desat(k: float) -> void:
	if absf(k - desat_k) < 0.002:
		return
	desat_k = k
	var d := k * 0.82
	for e in desat:
		var c: Color = e[1]
		var l := c.r * 0.3 + c.g * 0.59 + c.b * 0.11
		var g := Color(l * 0.82, l * 0.86, l * 0.95, c.a) * 0.78
		g.a = c.a
		(e[0] as StandardMaterial3D).albedo_color = c.lerp(g, d)
	garden.static_mat.set_shader_parameter("desat", d)
	env.background_color = Color(0.62, 0.76, 0.86).lerp(Color(0.42, 0.45, 0.52), d)
	env.ambient_light_color = Color(0.78, 0.8, 0.76).lerp(Color(0.6, 0.62, 0.7), d)
	sun.light_energy = lerpf(0.82, 0.6, k)

# ---------------------------------------------------------------- sniff input
func _sniff_down(ms: int) -> void:
	if ended:
		return
	held = true
	press_ms = ms
	if stay:
		# a tap while staying on: turn it off on release
		return
	lock_until_release = false
	_set_snout(true)

func _sniff_up(ms: int) -> void:
	held = false
	var dur := ms - press_ms
	if lock_until_release:
		lock_until_release = false
		stay = false
		return
	if stay:
		stay = false
		_set_snout(false)
		return
	if dur < TAP_MS and snout:
		stay = true
		return
	_set_snout(false)

func _set_snout(on: bool) -> void:
	if on == snout:
		return
	snout = on
	scam.want = on
	if on:
		enter_count += 1
		scent.reveal_t = 0.0
		sui.hint = false
		tease_t = -1.0
		point_w = 0.0
		point_kind = ""
		dog.sitting = false
		if first_snout_t < 0.0:
			first_snout_t = game_t
		log_events.append(["snout_on", snappedf(game_t, 0.01)])
	else:
		stay = false
		log_events.append(["snout_off", snappedf(game_t, 0.01)])

func _unhandled_input(ev: InputEvent) -> void:
	if ev.is_action_pressed("snout") and not ev.is_echo():
		_sniff_down(Time.get_ticks_msec())
	elif ev.is_action_released("snout"):
		_sniff_up(Time.get_ticks_msec())
	elif ev.is_action_pressed("grab") or ev.is_action_pressed("dig"):
		if ended and ev.is_action_pressed("restart"):
			_on_end_choice("again")
			return
		_act()
	elif ev.is_action_pressed("jump"):
		if not snout:
			dog.jump()
	elif ev.is_action_pressed("bark"):
		if not snout:
			dog.bark()
	elif ev.is_action_pressed("sit"):
		dog.toggle_sit()

func _on_ui(id: String) -> void:
	match id:
		"grab": _act()
		"jump":
			if not snout:
				dog.jump()
		"bark":
			if not snout:
				dog.bark()
		"sit": dog.toggle_sit()

func _on_end_choice(id: String) -> void:
	if id == "again":
		get_tree().reload_current_scene()
	elif id == "keep":
		ended = false
		sui.ended = false

# ---------------------------------------------------------------- the one button
func nose_pos() -> Vector3:
	return dog.global_position + dog.forward() * 0.5

func near_gate(p: Vector3) -> bool:
	return p.x > garden.GATE.x - 1.6 and absf(p.z - garden.GATE.z) < 1.2

func _tippable() -> String:
	var n := nose_pos()
	var nb: float = Vector2(n.x - garden.BASKET.x, n.z - garden.BASKET.z).length()
	if not tipped["basket"] and nb < 0.98:
		return "basket"
	var nk: float = Vector2(n.x - garden.BUCKET.x, n.z - garden.BUCKET.z).length()
	if not tipped["bucket"] and nk < 0.62:
		return "bucket"
	return ""

func context() -> String:
	if ended or busy_t > 0.0:
		return ""
	if dog.carrying:
		if dog.carrying == items["glove"] and near_gate(dog.mouth_pos()):
			return "Give"
		return ""
	if dog.target:
		return ""
	if _tippable() != "":
		return "Nudge"
	if garden.in_flower_bed(nose_pos()):
		return "Dig"
	return ""

func _act() -> void:
	if ended or busy_t > 0.0:
		return
	var c := context()
	match c:
		"Give":
			dog.drop()
		"Nudge":
			nudge_what = _tippable()
			busy = "nudge"
			busy_t = 0.55
			point_w = 0.0
			point_kind = ""
			audio.play("tock")
		"Dig":
			busy = "dig"
			busy_t = 0.7
			dig_at = nose_pos()
			point_w = 0.0
			point_kind = ""
			audio.play("dig")
			dirt.global_position = Vector3(dig_at.x, 0.05, dig_at.z)
			dirt.direction = -dog.forward() + Vector3(0, 1.2, 0)
			dirt.restart()
		_:
			if snout and dog.target:
				_set_snout(false)
			dog.act()

func _finish_busy() -> void:
	if busy == "nudge":
		tipped[nudge_what] = true
		if nudge_what == "basket":
			items["sausage"].reveal(garden.BASKET + Vector3(0, 0, 0.05))
			done["food"] = true
			pin["food"] = 0.0
		else:
			audio.play("puff")
		log_events.append(["nudge", nudge_what])
	elif busy == "dig":
		var bone: Item = items["bone"]
		var d: float = Vector2(dig_at.x - garden.BONE.x, dig_at.z - garden.BONE.z).length()
		var found: bool = d < 0.6 and not bone.revealed
		digs.append([Item._v(dig_at), found, snappedf(d, 0.01)])
		garden.add_hole(dig_at if not found else garden.BONE, found)
		if found:
			bone.reveal(garden.BONE + Vector3(-0.28, 0.0, 0.05))
			finds["bone"] = true
			done["buried"] = true
			pin["buried"] = 0.0
			dog.happy_t = 2.5
			audio.play("found")
		else:
			audio.play("puff")
		log_events.append(["dig", found])
	busy = ""

func _on_grab(it: Item) -> void:
	if it == items["sausage"]:
		chew_t = 0.9
		audio.play("chomp")
		finds["sausage"] = true
		dog.happy_t = 2.5
		log_events.append(["found", "sausage"])
	elif it == items["glove"]:
		done["person"] = true
		log_events.append(["grab", "glove"])

func _on_drop(it: Item, _delivered: bool) -> void:
	if it == items["glove"] and near_gate(it.global_position) and glove_given_t < 0.0:
		glove_given_t = game_t
		person.visible = true
		finds["glove"] = true
		dog.happy_t = 4.0
		log_events.append(["found", "glove"])

# ---------------------------------------------------------------- per frame
func _physics_process(dt: float) -> void:
	game_t += dt
	var v := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	if ui.move_vec.length() > v.length():
		v = ui.move_vec
	var fp: bool = snout or scam.k > 0.5
	if busy_t > 0.0 or chew_t > 0.0 or ended:
		v = Vector2.ZERO
	if point_hold:
		if v.length() < 0.2:
			point_hold = false
		v = Vector2.ZERO
	if point_w > 0.0 and v.length() > 0.25:
		point_kind = ""
	if fp:
		var fwd_in := clampf(-v.y, 0.0, 1.0)
		var want_turn := -v.x * deg_to_rad(FP_TURN)
		turn_vel = move_toward(turn_vel, want_turn, deg_to_rad(FP_TURN_ACC) * dt)
		dog.heading = wrapf(dog.heading + turn_vel * dt, -PI, PI)
		dog.move_input = dog.forward() * fwd_in * FP_SPEED_M
		dog.walk_input = true
		dog.sprint_input = false
		# keep the follow camera behind the dog, so the glide back lands there
		# (not after a point: then it waits at the side to show the pose)
		if snout:
			cam.cam_yaw = lerp_angle(cam.cam_yaw, dog.heading, 1.0 - exp(-dt * 4.0))
			cam.idle_t = 3.0
	else:
		turn_vel = 0.0
		var cy: float = cam.cam_yaw
		var fwd := Vector3(-sin(cy), 0, -cos(cy))
		var right := Vector3(cos(cy), 0, -sin(cy))
		var w := right * v.x - fwd * v.y
		if w.length() > 1.0:
			w = w.normalized()
		dog.move_input = w
		dog.sprint_input = Input.is_action_pressed("sprint") or ui.run_on
		dog.walk_input = Input.is_action_pressed("walk")
		if ui.run_on and v.length() < 0.05 and dog.ground_speed < 0.2:
			ui.run_on = false
		var rs := Input.get_vector("cam_left", "cam_right", "cam_up", "cam_down")
		if rs.length() > 0.1:
			cam.orbit(-rs.x * 2.2 * dt, -rs.y * 1.6 * dt)
	cam.portrait = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x
	if busy_t > 0.0:
		busy_t -= dt
		if busy_t <= 0.0:
			busy_t = 0.0
			_finish_busy()
	if chew_t > 0.0:
		chew_t -= dt
		if chew_t <= 0.0:
			var s: Item = items["sausage"]
			if dog.carrying == s:
				dog.carrying = null
				dog.proxy_cs.disabled = true
			s.state = "eaten"
			s.visible = false
			dog.items = [items["bone"], items["glove"]]
	_follow_and_point(dt)
	_gate_story(dt)

func _follow_and_point(dt: float) -> void:
	var n := nose_pos()
	var best := 0.0
	var seen: bool = scam.k > 0.9
	for k in ribbons:
		var r = ribbons[k]
		var s := 0.0
		if not (k == "person" and finds["glove"]):
			s = ScentScript.strength(r, n)
		strength[k] = s
		if seen:
			max_strength[k] = maxf(max_strength[k], s)
			best = maxf(best, s)
	sniff_rate = (0.9 + 3.6 * best) if seen else 0.0
	scam.twitch_rate = sniff_rate
	# the point: in sniff vision, nose at a source not yet resolved, facing it
	if seen and point_kind == "" and busy_t <= 0.0:
		for k in ["food", "buried", "person", "animal"]:
			if done[k]:
				continue
			var r = ribbons[k]
			var src: Vector3 = r.source
			var d := Vector2(src.x - n.x, src.z - n.z)
			var dc := Vector2(src.x - dog.global_position.x, src.z - dog.global_position.z)
			var f := Vector2(dog.forward().x, dog.forward().z)
			if d.length() < r.source_r and dc.normalized().dot(f) > 0.5:
				_point(k)
				break
	if point_kind != "":
		point_t += dt
		point_w = move_toward(point_w, 1.0, dt / 0.3)
		if point_t > 6.0:
			point_kind = ""
	else:
		point_w = move_toward(point_w, 0.0, dt / 0.25)

func _point(k: String) -> void:
	point_kind = k
	point_t = 0.0
	point_hold = true
	points.append([k, snappedf(game_t, 0.01)])
	audio.play("point", -4.0)
	if k == "animal":
		done["animal"] = true
	if k == "food" or k == "buried":
		pin[k] = 1.0
	# the view glides out to show the point from the side; the hold is spent
	if held:
		lock_until_release = true
	stay = false
	_set_snout(false)
	dog.speed = 0.0
	cam.cam_yaw = wrapf(dog.heading + 1.05, -PI, PI)
	cam.user_pitch = -0.1
	cam.idle_t = -2.0
	cam.snap()
	log_events.append(["point", k])

func _gate_story(_dt: float) -> void:
	if glove_given_t < 0.0:
		return
	var t := game_t - glove_given_t
	var g: Vector3 = garden.GATE
	var k := clampf(t / 1.1, 0.0, 1.0)
	k = k * k * (3.0 - 2.0 * k)
	person.position = g + Vector3(0.75, 0, lerpf(2.2, 0.15, k))
	var arm: Node3D = person.get_node("Arm")
	var reach := clampf((t - 1.1) / 0.5, 0.0, 1.0) * (1.0 - clampf((t - 2.3) / 0.6, 0.0, 1.0))
	arm.rotation.z = -reach * 1.25
	var glove: Item = items["glove"]
	if t > 1.6 and glove.state == "dropped":
		glove.on_fetched(person_hand)
		glove.vis.position = Vector3.ZERO
	if t > 1.3 and say_text == "":
		say_text = "Oh, my glove. Thank you."
		audio.play("thanks")
	if t > 4.8 and not ended:
		ended = true
		sui.ended = true
		log_events.append(["ended", snappedf(game_t, 0.01)])

func _process(dt: float) -> void:
	scam.tick(dt)
	_apply_desat(scam.e)
	audio.set_mix(scam.e)
	audio.tick(dt, sniff_rate, -8.0 + 6.0 * clampf((sniff_rate - 0.9) / 3.6, 0.0, 1.0))
	# ribbon visibility: sniff vision, pins, the first-seconds tease
	if first_snout_t < 0.0 and game_t > TEASE_AT and tease_t < 0.0:
		tease_t = 0.0
		scent.reveal_t = 0.0
	var tease := 0.0
	if tease_t >= 0.0 and first_snout_t < 0.0:
		tease_t += dt
		tease = clampf(tease_t / 0.6, 0.0, 1.0) * (1.0 - clampf((tease_t - 6.0) / 1.5, 0.0, 1.0)) * 0.85
		if tease_t > 18.0:
			tease_t = 0.0
			scent.reveal_t = 0.0
	if dog.carrying == items["glove"]:
		pin["person"] = 0.7
	elif not finds["glove"]:
		pin["person"] = move_toward(pin["person"], 0.0, dt)
	else:
		pin["person"] = 0.0
	for k in scent.vis:
		var a: float = scam.e
		if k == "food":
			a = maxf(a, tease)
		if done[k] and k != "person":
			a *= 0.35
		if k == "person" and finds["glove"]:
			a = 0.0
		a = maxf(a, pin.get(k, 0.0) * 0.75)
		scent.vis[k] = a
		var s: float = strength.get(k, 0.0)
		scent.bright[k] = 0.35 + 0.9 * s if not (k == "food" and tease > 0.0 and scam.e < 0.5) else 0.9
	scent.apply(dt)
	if first_ribbon_t < 0.0:
		for k in scent.vis:
			if scent.vis[k] > 0.3 and _ribbon_on_screen(k):
				first_ribbon_t = game_t
				break
	_pose(dt)
	_edge_hint()
	# the screen layer
	sui.snout_k = scam.e
	sui.snout_on = snout
	sui.stay = stay
	sui.verb = context()
	sui.finds = finds
	if say_text != "":
		say_t += dt
		sui.say_text = say_text
		sui.say_a = clampf(say_t / 0.3, 0.0, 1.0) * (1.0 - clampf((say_t - 4.5) / 0.5, 0.0, 1.0)) if not ended else 1.0
		sui.say_pos = scam.unproject_position(person.global_position + Vector3(0, 1.85, 0))
	ui.carrying = dog.carrying != null
	ui.can_turn = false
	for k in items:
		if items[k].state != "eaten":
			items[k].tick_idle(dt, game_t)

## In sniff vision with no smell in view: which edge to turn toward, and in
## what colour. Checked every tenth frame only.
var _hint_frame := 0
func _edge_hint() -> void:
	if scam.e < 0.9:
		sui.edge_hint = []
		return
	_hint_frame += 1
	if _hint_frame % 10 != 1:
		return
	var best_d := 1e9
	var best_p := Vector3.ZERO
	var best_k := ""
	for k in ribbons:
		if done[k] and not (k == "person" and not finds["glove"]):
			continue
		if k == "person" and finds["glove"]:
			continue
		if _ribbon_on_screen(k):
			sui.edge_hint = []
			return
		for p in ribbons[k].pts:
			var d: float = p.distance_squared_to(dog.global_position)
			if d < best_d:
				best_d = d
				best_p = p
				best_k = k
	if best_k == "":
		sui.edge_hint = []
		return
	var local: Vector3 = scam.global_transform.affine_inverse() * best_p
	sui.edge_hint = [1.0 if local.x > 0.0 else -1.0, ScentScript.KINDS[ribbons[best_k].kind]["col"]]

func _ribbon_on_screen(k: String) -> bool:
	var vs := get_viewport().get_visible_rect().size
	for p in ribbons[k].pts:
		if scam.is_position_behind(p):
			continue
		var sp: Vector2 = scam.unproject_position(p)
		if sp.x > 0 and sp.y > 0 and sp.x < vs.x and sp.y < vs.y:
			return true
	return false

## The dog's body, adjusted after its own animation: nose low in sniff vision,
## sniff twitches, the point, digging, chewing. Nothing here changes its rules.
var _tw := 0.0
func _pose(dt: float) -> void:
	var b = dog.body
	var nose_w: float = maxf(scam.e, 0.0)
	if tease_t >= 0.0 and tease_t < 6.0 and first_snout_t < 0.0:
		nose_w = maxf(nose_w, 0.5)
	_tw += dt * TAU * maxf(sniff_rate, 1.5 if nose_w > 0.0 else 0.0)
	b.head.position = HEAD_BASE + Vector3(0, -0.13 * nose_w, -0.05 * nose_w)
	b.head.rotation.x += -0.55 * nose_w + sin(_tw) * 0.035 * nose_w
	var pw := point_w * point_w * (3.0 - 2.0 * point_w)
	if pw > 0.0:
		b.tail[0].rotation.x = lerpf(b.tail[0].rotation.x, 0.05, pw)
		for i in 4:
			b.tail[i].rotation.y = lerpf(b.tail[i].rotation.y, 0.0, pw)
			if i > 0:
				b.tail[i].rotation.x = lerpf(b.tail[i].rotation.x, 0.02, pw)
		b.hips[0].rotation.x = lerpf(b.hips[0].rotation.x, 0.55, pw)
		b.knees[0].rotation.x = lerpf(b.knees[0].rotation.x, -1.9, pw)
		b.head.rotation.x = lerpf(b.head.rotation.x, -0.12, pw)
		b.head.position = b.head.position.lerp(HEAD_BASE + Vector3(0, -0.03, -0.05), pw)
		for i in 2:
			b.ears[i].rotation.x = lerpf(b.ears[i].rotation.x, -0.35, pw)
	if busy == "dig":
		var ph := game_t * 22.0
		for i in 2:
			b.hips[i].rotation.x = 0.45 + sin(ph + i * PI) * 0.55
			b.knees[i].rotation.x = -0.9 - cos(ph + i * PI) * 0.4
		b.head.rotation.x = -0.5
		b.model.rotation.x = -0.12
	elif busy == "nudge":
		var k := 1.0 - busy_t / 0.55
		b.head.rotation.x = -0.6 + sin(k * PI) * 0.7
		b.head.position = HEAD_BASE + Vector3(0, -0.15, -0.06)
	if chew_t > 0.0:
		b.jaw.rotation.x = absf(sin(chew_t * 14.0)) * 0.3
	for key in tip:
		if tipped[key] or (busy == "nudge" and nudge_what == key):
			var target := 1.0 if tipped[key] else clampf(1.0 - busy_t / 0.55, 0.0, 1.0) * 0.3
			tip[key] = move_toward(tip[key], target, dt * 2.5)
			garden.set_tip(garden.basket_pivot if key == "basket" else garden.bucket_pivot, tip[key])

# ---------------------------------------------------------------- test bridge
func _bridge() -> void:
	Bridge.handle("state", func(_a): return state())
	Bridge.handle("layout", func(_a): return layout())
	Bridge.handle("audio", func(_a): return {"peaks": audio.peaks(), "played": audio.played, "sniffs": audio.sniff_count,
		"mix": snappedf(audio.mix, 0.01), "garden_db": snappedf(audio.garden.volume_db, 0.1), "muffled_db": snappedf(audio.muffled.volume_db, 0.1),
		"dog_lane_played": sfx.played})
	Bridge.handle("glide", func(_a): return scam.glide_log.map(func(e): return [e[0], Item._v(e[1])]))
	Bridge.handle("debug", func(a): return _debug(a))
	Bridge.handle("census", func(_a): return census())
	Bridge.handle("perf3d", func(_a):
		var vp := get_viewport()
		return {"visible_draws": vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME),
			"shadow_draws": vp.get_render_info(Viewport.RENDER_INFO_TYPE_SHADOW, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME),
			"canvas_draws": vp.get_render_info(Viewport.RENDER_INFO_TYPE_CANVAS, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME),
			"visible_tris": vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME),
			"shadow_tris": vp.get_render_info(Viewport.RENDER_INFO_TYPE_SHADOW, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)})

func state() -> Dictionary:
	var its := {}
	for k in items:
		its[k] = items[k].snapshot()
		its[k]["revealed"] = items[k].revealed
	var st := {}
	for k in ribbons:
		st[k] = {"strength": snappedf(strength[k], 0.01), "max": snappedf(max_strength[k], 0.01), "vis": snappedf(scent.vis[k], 0.01),
			"bright": snappedf(scent.bright[k], 0.01), "done": done[k]}
	return {"t": snappedf(game_t, 0.01), "dog": dog.snapshot(), "cam": scam.snapshot(), "follow_yaw": snappedf(cam.cam_yaw, 0.001),
		"snout": {"on": snout, "stay": stay, "held": held, "k": snappedf(scam.k, 0.001), "enters": enter_count, "first_ribbon_t": snappedf(first_ribbon_t, 0.01),
			"first_snout_t": snappedf(first_snout_t, 0.01), "rate": snappedf(sniff_rate, 0.01), "point": point_kind, "point_w": snappedf(point_w, 0.01), "point_hold": point_hold,
			"points": points, "verb": context(), "busy": busy, "tease": snappedf(tease_t, 0.01)},
		"ribbons": st, "items": its, "finds": finds, "tipped": tipped, "digs": digs, "ended": ended, "say": say_text,
		"ui": ui.snapshot(), "sui": sui.snapshot(), "events": log_events.slice(-12), "frames": Engine.get_physics_frames()}

func layout() -> Dictionary:
	var rs := {}
	for k in ribbons:
		var r = ribbons[k]
		var pts := []
		for i in range(0, r.pts.size(), 2):
			pts.append(Item._v(r.pts[i]))
		rs[k] = {"source": Item._v(r.source), "source_r": r.source_r, "length": snappedf(r.length, 0.01), "pts": pts,
			"pattern": ScentScript.KINDS[r.kind]["pattern"], "col": ScentScript.KINDS[r.kind]["col"].to_html(false)}
	var g = garden
	return {"start": Item._v(g.START), "basket": Item._v(g.BASKET), "bucket": Item._v(g.BUCKET), "bone": Item._v(g.BONE),
		"glove": Item._v(g.GLOVE), "gate": Item._v(g.GATE), "hedgehog": Item._v(g.HEDGEHOG), "bench": Item._v(g.BENCH),
		"bed": [g.BED_X.x, g.BED_X.y, g.BED_Z.x, g.BED_Z.y], "wind": Item._v(ScentScript.WIND.normalized()),
		"ribbons": rs, "ribbon_tris": scent.tris}

func _debug(a) -> Variant:
	if not (test_mode or DisplayServer.get_name() == "headless"):
		return {"error": "debug commands need ?test=1"}
	# the page hands over a JavaScript object, not a Dictionary: tests send JSON text
	if a is String:
		a = JSON.parse_string(a)
	var d: Dictionary = a if a is Dictionary else {}
	if d.has("dog"):
		var p: Array = d["dog"]
		dog.global_position = Vector3(p[0], p[1], p[2])
		dog.velocity = Vector3.ZERO
		dog.speed = 0.0
		if d.has("yaw"):
			dog.heading = d["yaw"]
			dog.rotation.y = dog.heading
			scam.fp_yaw = dog.heading
		cam.cam_yaw = dog.heading
		cam.idle_t = 3.0
		cam.snap()
	if d.has("cam_yaw"):
		cam.cam_yaw = d["cam_yaw"]
		cam.idle_t = d.get("cam_hold", -2.0)
		cam.user_pitch = d.get("cam_pitch", 0.0)
		cam.snap()
	if d.has("snout_k"):
		scam.debug_k = d["snout_k"]
	if d.has("snout"):
		_set_snout(bool(d["snout"]))
	if d.has("give"):
		var it: Item = items[d["give"]]
		if dog.carrying == null:
			dog.grab(it)
	if d.has("tease"):
		first_snout_t = -1.0
		tease_t = 0.0
	if d.has("no_hint"):
		sui.hint = false
	return state()

## What the renderer has to draw: visible geometry by owner, with or without shadow.
func census() -> Dictionary:
	var out := {}
	var tris := {}
	for n in find_children("*", "GeometryInstance3D", true, false):
		var gi := n as GeometryInstance3D
		if not gi.is_visible_in_tree():
			continue
		var top: Node = gi
		while top.get_parent() != self and top.get_parent() != null:
			top = top.get_parent()
		var key := str(top.name) + ("+shadow" if gi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF else "")
		out[key] = out.get(key, 0) + 1
		if gi is MeshInstance3D and (gi as MeshInstance3D).mesh:
			var m: Mesh = (gi as MeshInstance3D).mesh
			var t := 0
			for si in m.get_surface_count():
				var a := m.surface_get_arrays(si)
				var ix = a[Mesh.ARRAY_INDEX]
				t += (ix.size() if ix != null and ix.size() > 0 else a[Mesh.ARRAY_VERTEX].size()) / 3
			tris[str(top.name)] = tris.get(str(top.name), 0) + t
	return {"instances": out, "tris": tris}
