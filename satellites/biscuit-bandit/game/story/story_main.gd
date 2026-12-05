extends MischiefHost
## THE OLD LADY'S CORNER (STORY lane): start scene res://story/corner.tscn.
## The mission "Her lunch" (StoryData.MISSIONS), the residents (the cat, the
## old lady) with friendship that is kept (StorySave, user://story.json), the
## street's paw prints and book (MischiefHost, unchanged), the dog (unchanged).
## This script answers the mission's facts (fact()) and does its steps
## (do_<name>()); the residents ask it how friendly they are (level()) and tell
## it what happened (raise(), cat_calls(), lady_saw_theft(), ...).

const CamScript := preload("res://scripts/follow_cam.gd")
const LADY_COLS := [Color(0.62, 0.52, 0.72), Color(0.36, 0.38, 0.5), Color(0.93, 0.78, 0.66), Color(0.85, 0.85, 0.87)]

var corner: CornerWorld
var save_file := StorySave.new()
var mission: StoryMission
var cat: StoryCat
var lady: StoryLady
var lunch: StoryCarry
var wool: StoryCarry
var treat: StoryCarry = null
var fish: StreetCarry
var small_plate: MeshInstance3D
var test_mode := false
var mouse_orbit := false
var drive := Vector3.ZERO
var drive_run := false
var drive_walk := false
var sun: DirectionalLight3D
var we_env: Environment
var over_cam: Camera3D
var round_flags := {}
var seen_flag := false
var lunch_back_t := -1.0
var call_cd := 0.0
var hop_queue: Array = []
var lunch_loose_t := 0.0
var pending_turn := {}
var story_events: Array = []
var shoos := 0
var rounds := 0
var catching := false
var intro: StoryIntro = null
var glove: StoryCarry
var hide: StoryHide
var face: StoryFace = null             # the old lady's face (until the CAST lane's old lady is ready)
var hs_mission: StoryMission
var last_done := ""                     # the mission done last: the panel offers the other
var slippers: Array[StoryCarry] = []
var lost: Array = []                    # glove, hat, trowel: one at a time inside her gate
var lost_i := 0
var lost_t := -1.0
var things: StoryThings
var bubbles: StoryBubbleKeeper
var ball_game = null                    # StoryBall (the book's M4), when the child is in the corner
var birds: StreetReactor
var line: StreetReactor
var clock: StoryClock                   # step 10: the part of day (story_clock.gd)
var evening: StoryEvening = null        # step 10: the evening's chain (story_evening.gd), when StoryEvening.ON
var basket: Node3D = null               # step 10: her basket by the kitchen door (the TOWN lane's in HOME; the corner's own stand-in here)
var neighbours: StoryNeighbours = null  # step 10: the postman on the way (the child is the ball game's)
var plate_paw: Node3D = null            # step 10: her plate answers the paw ("take")
const GLOVE_AT := Vector3(-0.35, 0.03, 1.95)       # her gardening glove, dropped inside the gate

func _ready() -> void:
	InputSetup.ensure()
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("location.search", true)
		test_mode = str(q).find("test=1") >= 0
	save_file.load_file()
	_env()
	clock = StoryClock.new()
	clock.name = "Clock"
	clock.busy = func(): return in_mission() != null
	add_child(clock)
	add_to_group("day_listener")
	corner = _make_world()
	world = corner
	sfx = preload("res://street/street_sfx.gd").new()
	add_child(sfx)
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = corner
	add_child(dog)
	dog.global_position = CornerWorld.DOG_START
	dog.heading = CornerWorld.DOG_YAW
	_dog_shadow.call_deferred()
	_budget_ranges.call_deferred()
	cat = StoryCat.new()
	cat.name = "cat"
	cat.story = self
	cat.corner = corner
	cat.setup(self, "cat")
	add_child(cat)
	add_reactor(cat)
	lady = StoryLady.new()
	lady.name = "old_lady"
	lady.street = self
	lady.story = self
	lady.world = corner
	lady.corner = corner
	lady.dog = dog
	lady.config("old_lady", LADY_COLS, [], CornerWorld.CHAIR, -PI * 0.5)
	add_child(lady)
	people.append(lady)
	_lady_glow.call_deferred()
	lunch = _spawn_story("lunch", Transform3D(Basis(Vector3.UP, 0.3), CornerWorld.PLATE + Vector3(0, 0.05, 0)))
	wool = _spawn_story("wool", Transform3D(Basis(), CornerWorld.WOOL + Vector3(0, 0.07, 0)))
	glove = _spawn_story("glove", Transform3D(Basis(Vector3.UP, 0.7), GLOVE_AT))
	_small_things()
	ball_game = StoryBall.new()
	ball_game.name = "ball"
	add_child(ball_game)
	ball_game.setup(self)
	fish = spawn_carry("fish", Transform3D(Basis(Vector3.UP, 0.4), CornerWorld.FISH + Vector3(0, 0.06, 0)), "doorstep")
	small_plate = StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.12, 0.012, Vector3.ZERO, Color(0.96, 0.93, 0.85), -1.0, 14)
		g.cyl(0.09, 0.004, Vector3(0, 0.007, 0), Color(0.55, 0.65, 0.85), -1.0, 14))
	small_plate.position = CornerWorld.SMALL_PLATE + Vector3(0, 0.006, 0)
	add_child(small_plate)
	cam = CamScript.new()
	cam.name = "Camera"
	cam.dog = dog
	cam.room = corner
	add_child(cam)
	cam.far = 160.0
	cam.current = true
	cam.cam_yaw = dog.heading
	cam.user_pitch = -0.1
	cam.idle_t = -1.0
	cam.snap()
	bubbles = StoryBubbleKeeper.new()
	bubbles.name = "Bubbles"
	bubbles.cam = cam
	add_child(bubbles)
	bubbles.add(lady.bubble, lady.bubble.position)
	bubbles.add(cat.bubble, Vector3(cat.bubble.position.x, 0.72 * StoryCastAdapter.SCALE if StoryCat.USE_CAST else cat.bubble.position.y, cat.bubble.position.z))
	bubbles.add(ball_game.bubble, ball_game.bubble.position)
	ui = preload("res://story/story_ui.gd").new()
	add_child(ui)
	ui.stamp_list = ["lunch", "cat_friend", "wool", "fish", "treat", "pat", "getaway", "over_wall"]
	ui.mission_title = StoryData.MISSIONS["her_lunch"]["title"]
	ui.pressed.connect(_on_ui)
	if ui.has_method("add_action") and not ui.SNIFF_ON_SCREEN:
		ui.add_action("sniff", "Sniff", "nose")       # the DOG lane's Actions panel: pressing it emits pressed("sniff")
	ui.orbit.connect(func(dx, dy): cam.orbit(dx, dy))
	dog.sound.connect(func(n): sfx.play(n))
	dog.barked.connect(_on_bark)
	dog.dropped.connect(_on_dropped)
	dog.grabbed.connect(_on_grabbed)
	mission = StoryMission.new("her_lunch", self, save_file)
	hide = StoryHide.new()
	hide.name = "hide"
	add_child(hide)
	hide.setup(self)
	hs_mission = StoryMission.new("hide_seek", self, save_file)
	if hs_mission.done_count() == 0 or hs_mission.due():
		_begin_hide()
	if mission.done_count() == 0 or mission.due():
		begin_round()
	else:
		_set_turn(mission.pick_turn())
		lunch.take_away()             # done for today: her plate is empty until it comes round
	_bridge()
	_panel()
	if StoryEvening.ON and (evening_here() or StoryEvening.ON_CORNER):
		_evening_setup()
	clock.tell.call_deferred(0.0)
	# the opening look, once per page load (never in headless rule tests; never in the evening:
	# second one is behind her in her basket)
	if evening == null and not StoryIntro.played and DisplayServer.get_name() != "headless":
		intro = StoryIntro.new()
		intro.name = "Intro"
		intro.setup(self)
		add_child(intro)

func _enter_tree() -> void:
	if mission:
		_bridge()

## The world the story runs in: the corner on its own here; HOME in story_home.gd (the TOWN lane's
## HomeWorld, whose HomeCorner IS this corner, built at the corner's own coordinates).
func _make_world() -> CornerWorld:
	var c := CornerWorld.new()
	c.name = "World"
	add_child(c)
	return c

## Where the evening runs (step 10, brief 131): only in HOME (story_home.gd). The corner on its own
## ("Her lunch" in the drawer) plays the missions without the evening's chain.
func evening_here() -> bool:
	return false

## THE SMALL THINGS (not the mission): her vegetable box, her watering can, the bell on
## her gate (StoryThings); the birds at her bird bath and the line by her back door
## (the town's own reactions, placed); her glove (a kind thing, like her wool).
func _small_things() -> void:
	things = StoryThings.new()
	things.name = "things"
	things.story = self
	things.setup(self, "things")
	add_child(things)
	add_reactor(things)
	birds = preload("res://street/r_pigeons.gd").new()
	birds.place(Vector3(-4.6, 0.0, -0.55), 0.0, 7)
	birds.config([Vector3(-4.0, 4.45, -6.5), Vector3(-1.0, 4.45, -6.5), Vector3(4.65, 1.3, -1.0), Vector3(4.65, 1.3, -7.5),
		Vector3(-7.7, 1.85, -1.5), Vector3(-7.7, 1.85, -5.0), Vector3(-3.0, 1.0, 2.7)], "pigeon")
	birds.name = "birds"
	birds.setup(self, "birds")
	add_child(birds)
	add_reactor(birds)
	birds.fired.connect(func(ev: Dictionary): cat.notice(ev["pos"], "birds"))
	birds.fired.connect(things.birds_up)
	line = preload("res://street/r_line.gd").new()
	line.place(Vector3(-1.6, 0.0, -11.35), PI * 0.5, 3)
	line.name = "line"
	line.setup(self, "line")
	add_child(line)
	add_reactor(line)
	line.fired.connect(things.line_pulled)
	# her slippers under the bench (the book's #15): carried to her mat, or anywhere else
	for k in 2:
		slippers.append(_spawn_story("slipper", Transform3D(Basis(Vector3.UP, 0.2 + k * 0.5), StoryThings.SLIPPERS + Vector3(k * 0.2, 0, k * 0.08))))
	# the lost things, one at a time inside her gate: the glove, then her sun hat, then her trowel
	lost = [glove, _spawn_story("hat", Transform3D(Basis(Vector3.UP, 0.3), GLOVE_AT + Vector3(0, 0.01, 0))),
		_spawn_story("trowel", Transform3D(Basis(Vector3.UP, 1.1), GLOVE_AT))]
	lost[1].take_away()
	lost[2].take_away()

## Where her head is on her figure (a sun hat sits on it).
func lady_head_h() -> float:
	return 1.62

## Her own warm light: her figure's material with a soft warm emission, as if lit by her lamp.
func _lady_glow() -> void:
	var m := StreetGeo.shared_mat().duplicate() as StandardMaterial3D
	m.emission_enabled = true
	m.emission = Color(0.3, 0.24, 0.18)
	m.emission_energy_multiplier = 1.0
	for n in lady.model.find_children("*", "MeshInstance3D", true, false):
		if (n as MeshInstance3D).material_override == StreetGeo.shared_mat():
			(n as MeshInstance3D).material_override = m

func spawn_thing(k: String, xf: Transform3D) -> StoryCarry:
	return _spawn_story(k, xf)

## A small thing was done at p: the cat on its wall turns to look (the town's kit has
## told the old lady, who answers only if she was watching).
func thing_done(kind: String, p: Vector3) -> void:
	cat.notice(p, kind)
	if kind == "bell":
		lady.look_now()

func _spawn_story(k: String, xf: Transform3D) -> StoryCarry:
	var c := StoryCarry.new()
	c.setup_street(k, xf, "story")
	c.name = "story_" + k
	add_child(c)
	register_carry(c)
	return c

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.74, 0.82, 0.9)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.7, 0.72, 0.78)
	e.ambient_light_energy = 0.5
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	e.fog_enabled = true
	e.fog_light_color = Color(0.78, 0.84, 0.9)
	e.fog_density = 0.006
	e.fog_sky_affect = 0.0
	we.environment = e
	we_env = e
	add_child(we)
	_sky_dome()
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-50, 145, 0)       # from the north-east, high: shadows fall toward the street; her room and the garden lit
	sun.light_energy = 0.8
	sun.light_color = Color(1.0, 0.95, 0.85)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.65
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 11.0        # was 18, then 14: the shadow pass drew the far terraces again (5 Dec, step 10: the street view from her gate 62,699 with the evening's long shadows)
	add_child(sun)
	# her face lit (it was in shade): NOT a lamp (in this renderer an omni light draws every
	# lit thing again: the paws-up view went to 82 draw calls), a warm glow in her own colours
	# instead (_lady_glow, no draw call)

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
		var c := Color(0.82, 0.87, 0.9).lerp(Color(0.36, 0.58, 0.86), clampf(k * 1.6, 0.0, 1.0))
		if k < 0.0:
			c = Color(0.82, 0.87, 0.9).lerp(Color(0.55, 0.6, 0.55), clampf(-k * 3.0, 0.0, 1.0))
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

## The budget: the dog (7,700 triangles) and the old lady were each drawn twice, once
## for their shadow. Their shadows now come from a few hundred cheap shapes: the
## dog's skinned to her own skeleton (it sits, walks, bows as she does), so the
## shadow on the sill or the lawn is the same shape (ShadowProxy). The painted dog
## keeps its own.
var shadow_proxy_tris := {}

## (5 Dec, the ball over the wall: the street view toward the cottage measured 62,123 triangles
## with the child in it) What is not drawn far away: the old lady's body past 13 m (she is
## at her table indoors or on her bench; from the street she is behind her own walls) and
## the garden's pigeons past 13 m (specks at that range).
const FAR_LADY := 13.0
const FAR_BIRDS := 13.0
const FAR_ROOM := 10.0
const FAR_DECO := 14.0
func _budget_ranges() -> void:
	# (the old lady's own two bodies keep their ranges: lady_body.gd, near to 6.5 m, cheap to 13 m)
	for n in birds.find_children("*", "GeometryInstance3D", true, false):
		(n as GeometryInstance3D).visibility_range_end = FAR_BIRDS
	# (5 Dec, step 10: the street view from her gate read 60,307, "back to the basket" 60,122) her room's insides
	# (about 3,200 triangles) are behind her walls from the street and the dog's yard: not drawn past FAR_ROOM; her
	# garden's flowers not past FAR_DECO (this corner only: HOME sets its own)
	for mi in corner.baked:
		var nm := str(mi.name)
		if nm.begins_with("Baked_room"):
			mi.visibility_range_end = FAR_ROOM
		elif nm.begins_with("Baked_deco"):
			mi.visibility_range_end = FAR_DECO
	_cam_fade_shrubs()

## (brief 136, CAT SEEN) Her climbing rose and her window box's geraniums ("rose" meshes, HOME's pieces of them
## too) are in the lens's fade group (the DOG lane's follow_cam: `cam_fade`): between the lens and the dog they
## fade, they never fill the frame. No sun shadow, not drawn far (as her flowers).
func _cam_fade_shrubs() -> void:
	for mi in corner.baked:
		if is_instance_valid(mi) and str(mi.name).begins_with("Baked_rose"):
			StoryFadeProxy.cover(mi, 0.5)
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visibility_range_end = FAR_DECO

func _dog_shadow() -> void:
	shadow_proxy_tris["dog"] = ShadowProxy.for_dog(dog.body)
	if lady.model:
		shadow_proxy_tris["old_lady"] = ShadowProxy.for_figure(lady.model, [
			[Vector3(0, 0.62, 0), Vector3(0.22, 0.5, 0.18)],
			[Vector3(0, 1.22, 0), Vector3(0.2, 0.3, 0.15)],
			[Vector3(0, 1.62, 0), Vector3(0.13, 0.14, 0.13)]], lady.model)

# ---------------------------------------------------------------- input
## Grab in her room by her table: PAWS UP at the table's edge and take the lunch
## off her plate (the dog lane's verb; the table is solid to the dog higher than
## it looks, so the story names the point). Anything else: the street's grab.
func _grab() -> void:
	if dog.carrying == null and _paws_at_table():
		return
	if dog.carrying == null and _paws_at_ball():
		return
	super()

## The child's ball on a top (the coal bunker's lid, the water butt): Grab beside it is
## paws up for it, before anything else in reach (seen in a picture: by the butt, Grab
## dug in her vegetable bed instead).
func _paws_at_ball() -> bool:
	if ball_game == null or not dog.is_on_floor():
		return false
	var b: StoryCarry = ball_game.ball
	if not b.can_grab() or b.pos().y - dog.global_position.y < 0.4:
		return false
	var gp: Vector3 = b.grab_point()
	if Vector2(gp.x - dog.global_position.x, gp.z - dog.global_position.z).length() > 1.3:
		return false
	return DogVerbs.paws_up(dog, gp)

func _paws_at_table() -> bool:
	if lunch == null or not is_instance_valid(lunch) or lunch.state != "home":
		return false
	if not corner.in_room(dog.global_position) or not dog.is_on_floor():
		return false
	var gp: Vector3 = lunch.grab_point()
	if Vector2(gp.x - dog.global_position.x, gp.z - dog.global_position.z).length() > 1.3:
		return false
	return DogVerbs.paws_up(dog, gp)

func _on_ui(id: String) -> void:
	match id:
		"grab": _grab()
		"jump": dog.jump()
		"bark": dog.bark()
		"sit": dog.toggle_sit()
		"turn": dog.turn_item()
		"sniff": hide.toggle_sniff()

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventKey and ev.pressed and not ev.echo and ev.physical_keycode == KEY_V:
		hide.toggle_sniff()                    # the keyboard's sniff (the button: story_ui "sniff")
		return
	if ev.is_action_pressed("grab"):
		_grab()
	elif ev.is_action_pressed("jump"):
		dog.jump()
	elif ev.is_action_pressed("bark"):
		dog.bark()
	elif ev.is_action_pressed("sit"):
		dog.toggle_sit()
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_RIGHT:
		mouse_orbit = ev.pressed
	elif ev is InputEventMouseMotion and mouse_orbit:
		cam.orbit(-ev.relative.x * 0.006, -ev.relative.y * 0.005)

func _on_bark(p: Vector3, radius: float, _muffled: bool) -> void:
	# hide and seek: a soft bark under a friend cat's wall asks for the game; in the game a
	# soft bark near the hidden cat finds it, a loud one sends it off to another spot
	var soft := DogVerbs.bark_soft(dog)
	lady.on_dog_bark(soft)
	if soft and side_games_ok() and hide.ask(dog.global_position):
		for k in reactors:
			if reactors[k] != cat:
				reactors[k].on_bark(p, radius)
		return
	hide.on_dog_signal(soft)
	cat.on_bark(p, radius)
	for k in reactors:
		if reactors[k] != cat:
			reactors[k].on_bark(p, radius)

# ---------------------------------------------------------------- per frame
func _physics_process(dt: float) -> void:
	_glance_tick(dt)
	_room_cam_tick(dt)
	var v := Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	if ui.move_vec.length() > v.length():
		v = ui.move_vec
	var cy: float = cam.cam_yaw
	if room_cam != null and room_cam.current:
		cy = room_cam.global_rotation.y        # in her room the stick goes by the room's camera
	var fwd := Vector3(-sin(cy), 0, -cos(cy))
	var right := Vector3(cos(cy), 0, -sin(cy))
	var w := right * v.x - fwd * v.y
	if w.length() > 1.0:
		w = w.normalized()
	dog.move_input = w
	dog.sprint_input = Input.is_action_pressed("sprint") or ui.run_on
	dog.walk_input = Input.is_action_pressed("walk")
	if drive.length() > 0.01:
		dog.move_input = drive
		dog.sprint_input = drive_run
		dog.walk_input = drive_walk
	if evening != null and evening.holds_controls():
		dog.move_input = Vector3.ZERO           # the "Tut tut" beat, the nap and the dream: controls back after
		dog.sprint_input = false
	if ui.run_on and v.length() < 0.05 and dog.ground_speed < 0.2:
		ui.run_on = false
	var rs := Input.get_vector("cam_left", "cam_right", "cam_up", "cam_down")
	if rs.length() > 0.1:
		cam.orbit(-rs.x * 2.2 * dt, -rs.y * 1.6 * dt)
	cam.portrait = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x
	mischief_tick(dt)
	_story_tick(dt)

func _story_tick(dt: float) -> void:
	call_cd = maxf(0.0, call_cd - dt)
	corner.aim_gap(dog.global_position)
	# the plate cannot be taken while she is in her room
	lunch.grab_enabled = not lady.in_room() and lunch.state == "home" or lunch.state == "dropped"
	if lost_t >= 0.0:
		lost_t -= dt
		if lost_t < 0.0:
			lost[lost_i].return_home()
	if lunch_back_t >= 0.0:
		lunch_back_t -= dt
		if lunch_back_t < 0.0:
			lunch.return_home()
	# the shoo: hop the dog kindly out, one hop at a time
	if hop_queue.size() > 0 and not DogVerbs.hopping(dog):
		var to: Vector3 = hop_queue.pop_front()
		DogVerbs.hop_to(dog, to)
		if to.z < CornerWorld.COTTAGE.position.y + 0.3 and corner.flap_open:
			corner.nudge_flap()
	# through the flap by itself: let it swing
	if corner.flap_open and absf(dog.global_position.z - (CornerWorld.COTTAGE.position.y + 0.12)) < 0.5 \
			and absf(dog.global_position.x - CornerWorld.FLAP.get_center().x) < 0.5 and dog.ground_speed > 0.3:
		corner.nudge_flap()
	# home with her lunch: the dog eats it (in the evening: anywhere in her own yard, her own gate)
	if dog.carrying == lunch and (corner.at_home(dog.global_position) or (evening != null and StoryEvening.in_own_yard(dog.global_position))):
		_eat(lunch)
	# her lunch left lying in her garden for a long while: she finds it
	if lunch.state == "dropped" and corner.in_her_ground(lunch.pos()) and dog.global_position.distance_to(lunch.pos()) > 6.0:
		lunch_loose_t += dt
		if lunch_loose_t > 40.0:
			lunch.return_home()
	else:
		lunch_loose_t = 0.0
	if evening == null and dog.global_position.distance_to(lady.global_position) < 8.0:
		meet("old_lady")
	elif evening != null and dog.global_position.distance_to(lady.global_position) < 5.0 \
			and (not lady.in_room() or corner.in_room(dog.global_position) or corner.on_sill(dog.global_position)):
		meet("old_lady")                       # (step 10) met when she is seen: not through her walls from the dog's basket
	# a turn waiting for the dog to be out of her room (never shut a dog in)
	if not pending_turn.is_empty() and not corner.in_room(dog.global_position) and not corner.on_sill(dog.global_position):
		_set_turn(pending_turn)
		pending_turn = {}
	_unstick()
	# her front bench: out when her lunch is done for today; in again when it comes round
	# (and nobody is busy with her)
	if BENCH_AFTER_LUNCH and not mission.running and lady.plan == "table" and lady.pt > 4.0 \
			and not corner.in_room(dog.global_position) and not corner.on_sill(dog.global_position):
		lady.go_out()
	if mission.running:
		mission.tick()
	elif mission.due():
		if lady.plan == "bench":
			if lady.may_go_in():
				lady.go_in()
		elif lady.plan != "out" and lady.plan != "in":
			begin_round()
	_hello_scan()
	if evening != null:
		evening.tick(dt)
		corner.guide_hover.visible = false     # (step 10) the old guide's floating paw read as an icon stuck to the screen; its paw on the ground stays
		var dp := dog.global_position
		ui.eye_matters = corner.in_her_ground(dp) or corner.on_sill(dp) or corner.in_room(dp)
	hide.tick(dt)
	ui.set_sniff(hide.sniffing)
	# her face: worn once her figure is built; an O while she says something surprised
	if face == null and lady.model != null and lady.cast_body == null:
		face = StoryFace.new()
		face.name = "Face"
		lady.model.add_child(face)
	if face != null:
		face.set_o(lady.bubble.visible and StoryFace.surprised(lady.bubble.text))
	if hs_mission.running:
		hs_mission.tick()
	elif hs_mission.due() and hide.state == "idle":
		_begin_hide()
	_panel()

## Nothing may be left stuck: a dog in her room with no way out gets one.
func _unstick() -> void:
	if corner.in_room(dog.global_position) and corner.window_mode != "open" and not corner.flap_open:
		corner.set_flap(true)

## The panel offers ONE mission, never in an order: the one she is in the middle of, else
## the one not just done; the other's title rides beside, small ("or ...").
func offered() -> StoryMission:
	if hs_mission.running and hs_mission.step >= 2:
		return hs_mission                      # in the middle of the game
	if mission.running and (mission.step >= 2 or cat.mode in ["follow", "to_step", "call", "fussed"]):
		return mission                         # in the middle of taking her lunch
	if last_done == "her_lunch" and hs_mission.running:
		return hs_mission
	if mission.running:
		return mission
	return hs_mission

## The mission the player is IN, or null (5 Dec, the director: the panel named a mission
## the player was not doing, in every frame). In: hide and seek once the cat counts; her
## lunch once the cat walks with her or the way in is open; the ball once it is over the wall
## and she has gone after it. Otherwise the panel shows only the hearts of those she has met.
func in_mission() -> StoryMission:
	if hs_mission.running and hs_mission.step >= 2:
		return hs_mission
	if mission.running and (mission.step >= 2 or cat.mode in ["follow", "to_step", "call", "fussed"]):
		return mission
	if lunch != null and dog.carrying == lunch:
		return mission                         # her sausages in the dog's mouth: under way whatever the step says
	if ball_game != null and ball_game.player_in():
		return ball_game.mission
	return null

func _panel() -> void:
	var m := in_mission()
	ui.mission_title = str(m.def["title"]) if m != null else ""
	ui.mission_line = m.say() if m != null else ""
	ui.mission_other = ""
	var rs := []
	for who in save_file.data["met"]:
		rs.append([who, level(who)])
	ui.residents = rs

# ---------------------------------------------------------------- the round (a day)
func begin_round() -> void:
	rounds += 1
	round_flags = {}
	seen_flag = false
	save_file.data["today"] = {}
	var turn := mission.pick_turn()
	if corner.in_room(dog.global_position) or corner.on_sill(dog.global_position):
		pending_turn = turn
	else:
		_set_turn(turn)
	if dog.carrying == lunch:
		dog.drop(true)
	lunch.return_home()
	if wool.state != "carried":
		wool.return_home()
	if fish.state != "carried":
		fish.return_home()
	lady.fuss_for = float(turn["fuss"])
	lady.new_day()
	lady._sit_down()
	corner.open_door(false)
	mission.begin()
	_note("round %d turn %s" % [rounds, turn["id"]])
	save_file.save()

func _set_turn(turn: Dictionary) -> void:
	corner.set_window(str(turn["window"]))
	corner.set_flap(bool(turn["flap"]))
	var sp := bool(turn["small_plate"])
	small_plate.visible = sp
	if sp:
		if treat == null:
			treat = _spawn_story("treat", Transform3D(Basis(Vector3.UP, 0.5), CornerWorld.SMALL_PLATE + Vector3(0, 0.04, 0)))
		elif treat.state != "carried":
			treat.return_home()
	elif treat != null:
		remove_carry(treat)
		treat = null

func turn_id() -> String:
	return str(mission.turn.get("id", ""))

# ---------------------------------------------------------------- facts the mission asks
func fact(f: String) -> bool:
	match f:
		"cat_friend":
			return level("cat") >= 2
		"lady_out":
			return lady.plan == "fuss"
		"lunch_taken":
			return lunch.state == "carried" or lunch.state == "dropped" or bool(round_flags.get("lunch_eaten", false))
		"lunch_eaten":
			return bool(round_flags.get("lunch_eaten", false))
		"treat_eaten":
			return bool(round_flags.get("treat_eaten", false))
		"lunch_home":
			return lunch.state == "home" and not bool(round_flags.get("lunch_eaten", false))
		"lady_back":
			return lady.in_room() and lady.plan in ["back", "table"] and lunch.state == "home"
		"hs_counting":
			return hide.state in ["count", "seek", "found", "between", "cat_count", "cat_seek"]
		"hs_seeking":
			return hide.state in ["seek", "cat_seek"]
		"hs_between":
			return hide.state == "between"
		"hs_off":
			return hide.state == "idle"
		"hs_won":
			return hide.won
		"seen":
			var s := seen_flag
			seen_flag = false
			return s
	return false

func _begin_hide() -> void:
	hs_mission.begin()
	hide.set_turn(hs_mission.turn)

func do_hs_mark() -> void:
	if offered() == hs_mission:
		corner.mark(Vector3(StoryHide.WALL_FOOT.x - 0.4, 0.0, StoryHide.WALL_FOOT.z), 0.75)

func do_hs_unmark() -> void:
	if offered() == hs_mission:
		corner.mark(null)

func do_hs_done() -> void:
	last_done = "hide_seek"
	_stamp("found_you", "")
	raise("cat", "hide")
	if mission.running:
		mission._enter()               # the lunch's guide back where it was
	_note("hide and seek done: " + str(hs_mission.done_count()))

## Hide and seek may start: the cat up on its wall, nothing in her mouth, not in the
## middle of taking the lunch.
func may_hide_seek() -> bool:
	return hs_mission.running and dog.carrying == null and not (mission.running and mission.step >= 2)

func do_lunch_done() -> void:
	last_done = "her_lunch"
	if bool(round_flags.get("treat_eaten", false)):
		_stamp("treat", "")
	if bool(round_flags.get("lunch_eaten", false)):
		_stamp("lunch", "")
		if turn_id() == "small_plate":
			round_flags["big_plate_t3"] = true
			lower("old_lady", "big_plate")
	corner.mark(null)
	_note("done: " + str(mission.done_count()))
	_panel()

## The guide paw, moved by each step on entry (StoryData "enter").
func do_mark_cat() -> void:
	# a glowing paw on the grass near the foot of its wall: sit here
	corner.mark(Vector3(cat.spot.x - 1.3, 0.0, cat.spot.z + 0.3), 0.75)

func do_mark_step() -> void:
	corner.mark(CornerWorld.STEP + Vector3(0, 0, 0.45), 0.75)

func do_mark_way_in() -> void:
	if corner.window_mode == "open":
		corner.mark(CornerWorld.BUTT + Vector3(0.55, 0, 0), 1.6)
	else:
		corner.mark(Vector3(CornerWorld.FLAP.get_center().x, 0.0, CornerWorld.COTTAGE.position.y - 0.6), 0.9)

func do_mark_home() -> void:
	corner.mark(CornerWorld.KENNEL + Vector3(-0.9, 0, 0.9), 0.9)

func big_plate_taken_turn3() -> bool:
	return bool(round_flags.get("big_plate_t3", false)) or (turn_id() == "small_plate" and lunch.state != "home")

# ---------------------------------------------------------------- what the residents ask and tell
func level(who: String) -> int:
	return save_file.level(who)

func meet(who: String) -> void:
	var met: Array = save_file.data["met"]
	if not met.has(who):
		met.append(who)
		save_file.save()

## A kind act that fits this resident: up to the act's level, once a day each.
func raise(who: String, act: String) -> bool:
	var r: Dictionary = StoryData.RESIDENTS[who]["raise"].get(act, {})
	if r.is_empty():
		return false
	var key := who + ":" + act
	var today: Dictionary = save_file.data["today"]
	if today.has(key):
		return false
	var lv := level(who)
	var nv := lv
	if r.has("min"):
		nv = maxi(lv, int(r["min"]))
	if r.has("add"):
		nv = maxi(lv, mini(int(r.get("max", 3)), lv + int(r["add"])))
	today[key] = true
	meet(who)
	if nv != lv:
		save_file.set_level(who, nv)
		ui.friend_pop(who)
		sfx.play("pat", -2.0)
		_note("%s %d -> %d (%s)" % [who, lv, nv, act])
		if who == "cat" and nv >= 2:
			_stamp("cat_friend", "")
	save_file.save()
	_panel()
	return nv != lv

## Caught (or the big plate on the small plate's day): a little lower, never under "knows you".
func lower(who: String, act: String) -> void:
	var r: Dictionary = StoryData.RESIDENTS[who]["lower"].get(act, {})
	if r.is_empty():
		return
	var lv := level(who)
	var nv := maxi(1, lv - int(r.get("sub", 1)))
	save_file.set_level(who, nv)
	_note("%s %d -> %d (%s)" % [who, lv, nv, act])
	save_file.save()
	_panel()

func want_cat_call() -> bool:
	return mission.running and call_cd <= 0.0 and lady.plan == "table" and lunch.state == "home" \
		and str(mission.cur().get("id", "")) in ["friend", "lead"]

func cat_calls() -> void:
	if want_cat_call():
		lady.hear_cat()
		if lady.plan == "hear":
			maybe_glance()

## HER ROOM'S CAMERA: the room is 3.5 by 4.5 m and the chase camera is crushed into the
## dog's back in it (seen in the pictures). While the dog is down in her room, a set
## camera high in the room's north-east corner watches her (the table, her paws up,
## the front door she will come back through); the stick goes by it. Out of the room
## (on the sill, through the flap) the chase camera has her again.
const ROOM_CAM_AT := Vector3(0.95, 1.7, -8.45)       # clear of the shelf of jars (they filled the left of the picture); (brief 131) lower: she was small from 2.4 m up
const ROOM_CAM_FOV := 46.0                           # (brief 131) was 64: the director, "in her room the dog is small"
var room_cam: Camera3D = null
var room_cam_on := false
func _room_cam_tick(dt: float) -> void:
	var inside := corner.in_room(dog.global_position) and dog.global_position.y < CornerWorld.SILL_Y - 0.2 \
		and (intro == null or not is_instance_valid(intro) or intro.done) and glance_cam == null
	if inside and room_cam == null:
		room_cam = Camera3D.new()
		room_cam.name = "RoomCam"
		room_cam.fov = ROOM_CAM_FOV
		room_cam.near = 0.05
		add_child(room_cam)
		room_cam.global_position = ROOM_CAM_AT
		room_cam.look_at(dog.global_position + Vector3(0, 0.45, 0), Vector3.UP)
	if room_cam == null:
		return
	if inside != room_cam_on:
		room_cam_on = inside
		if inside:
			room_cam.global_position = ROOM_CAM_AT
			room_cam.look_at(dog.global_position + Vector3(0, 0.45, 0), Vector3.UP)
			room_cam.current = true
		elif room_cam.current:
			cam.current = true
	if inside:
		var want := room_cam.global_transform.looking_at(dog.global_position + Vector3(0, 0.45, 0), Vector3.UP)
		room_cam.global_transform = room_cam.global_transform.interpolate_with(want, minf(1.0, dt * 4.0))

## THE GLANCE: the very first time the cat calls her out (ever, it is kept), the
## camera looks in at her through her front window for two seconds as she gets
## up and leaves her table, then comes back to the dog. No words: it is how a
## player learns what the cat is for. Never again after that.
const GLANCE_S := 2.0
var glance_cam: Camera3D = null
var glance_t := 0.0
var glances := 0
func maybe_glance() -> bool:
	if bool(save_file.data.get("glance_seen", false)) or glance_cam != null or evening != null:
		return false                           # (step 10: never a camera cut in the evening: the goal line says it)
	save_file.data["glance_seen"] = true
	save_file.save()
	glances += 1
	glance_t = 0.0
	glance_cam = Camera3D.new()
	glance_cam.name = "Glance"
	glance_cam.fov = 50.0
	glance_cam.near = 0.05
	add_child(glance_cam)
	glance_cam.global_position = Vector3(0.75, 1.55, -3.15)
	glance_cam.look_at(lady.global_position + Vector3(0, 0.95, 0), Vector3.UP)
	glance_cam.current = true
	return true

func _glance_tick(dt: float) -> void:
	if glance_cam == null:
		return
	glance_t += dt
	# it follows her, slowly, as she gets up and turns for the door
	var want := glance_cam.global_transform.looking_at(lady.global_position + Vector3(0, 1.0, 0), Vector3.UP)
	glance_cam.global_transform = glance_cam.global_transform.interpolate_with(want, minf(1.0, dt * 3.0))
	if glance_t >= GLANCE_S:
		if room_cam_on and room_cam != null:
			room_cam.current = true
		else:
			cam.current = true
		glance_cam.queue_free()
		glance_cam = null

func lady_coming() -> bool:
	return lady.plan in ["hear", "rise", "to_door"]

## A friend cat plays when the dog bows to it, unless the dog has something in her mouth.
func may_play() -> bool:
	return dog.carrying == null

func lady_fussing() -> bool:
	return lady.plan == "fuss"

func lunch_at_home() -> bool:
	return lunch.state == "home"

func dog_has_lunch() -> bool:
	return dog.carrying == lunch

## She saw the dog with her lunch (or in her room after it): "Tut tut".
## The lunch goes back, the paw prints go up, the try is over for now.
func lady_saw_theft() -> void:
	seen_flag = true
	heat.add(14.0, 1)
	catching = true
	if dog.carrying == lunch:
		DogVerbs.caught(dog)
	elif corner.in_room(dog.global_position) or corner.on_sill(dog.global_position):
		DogVerbs.caught(dog)
	catching = false
	if lunch.state != "home":
		lunch.take_away()
		lunch_back_t = 1.2
	lower("old_lady", "caught")
	call_cd = 15.0
	if cat.mode in ["follow", "to_step", "call", "fussed"]:
		cat._go_home()
	if evening != null:
		evening.on_caught()
	_note("seen")

func tut_done() -> void:
	if corner.in_room(dog.global_position) or corner.on_sill(dog.global_position):
		shoo_out()

## Put the dog kindly back outside by the way it came in.
func shoo_out() -> void:
	shoos += 1
	var d := dog.global_position
	var wz := clampf(d.z, CornerWorld.WIN_Z.x + 0.25, CornerWorld.WIN_Z.y - 0.25)
	hop_queue.clear()
	if corner.on_sill(d) and d.x > 1.95:
		hop_queue.append(Vector3(CornerWorld.STAIR_FOOT.x, 0.02, wz))
	elif corner.window_mode == "open" or not corner.flap_open:
		if not corner.on_sill(d):
			hop_queue.append(Vector3(2.0, CornerWorld.SILL_Y + 0.02, wz))
		hop_queue.append(Vector3(CornerWorld.STAIR_FOOT.x, 0.02, wz))
	else:
		hop_queue.append(Vector3(CornerWorld.FLAP.get_center().x, 0.02, CornerWorld.COTTAGE.position.y + 0.55))
		hop_queue.append(Vector3(CornerWorld.FLAP.get_center().x, 0.02, CornerWorld.COTTAGE.position.y - 0.6))
	if DogVerbs.hopping(dog):
		return
	DogVerbs.hop_to(dog, hop_queue.pop_front())

func cat_ate_fish(f: StreetCarry) -> void:
	f.take_away()
	_stamp("fish", "")

func _on_grabbed(it: Item) -> void:
	if it == lunch and evening != null:
		evening.on_steal(lunch)
	if it == treat and treat != null:
		_eat(treat)
	elif it == wool:
		things.wool_taken(wool.pos())

func _on_dropped(it: Item, _delivered: bool) -> void:
	if catching:
		return
	if it == lunch:
		var p := lunch.pos()
		if not corner.in_her_ground(p) and not corner.in_room(p) and not corner.on_sill(p):
			_eat(lunch)
	elif it is StoryCarry and lost.has(it) and it == lost[lost_i]:
		var gp := (it as StoryCarry).pos()
		if gp.distance_to(CornerWorld.BASKET) < 1.2 or gp.distance_to(CornerWorld.STEP) < 1.0 or gp.distance_to(lady.global_position) < 2.0:
			(it as StoryCarry).take_away()
			things.lost_returned((it as StoryCarry).street_kind, gp)
			lady.lines["thanks"] += 1
			if it == glove:
				_stamp("glove", "")
			raise("old_lady", "glove")
			lost_i = (lost_i + 1) % lost.size()
			lost_t = 25.0                      # the next one turns up inside her gate a little later
	elif it is StoryCarry and (it as StoryCarry).street_kind == "slipper":
		things.slipper_dropped((it as StoryCarry).pos())
	elif it == wool:
		var p := wool.pos()
		if p.distance_to(CornerWorld.BASKET) < 1.2 or p.distance_to(lady.global_position) < 2.0:
			wool.take_away()
			lady.say("Thank you, dear", 1.8)
			lady.lines["thanks"] += 1
			_stamp("wool", "")
			raise("old_lady", "wool")

func _eat(it: StoryCarry) -> void:
	if dog.carrying == it:
		dog.drop(true)
	it.take_away()
	DogVerbs.eat(dog)
	sfx.play("pick")
	sfx.play("pat", -6.0)
	if it == lunch:
		round_flags["lunch_eaten"] = true
		if evening != null:
			evening.on_eaten()
	else:
		round_flags["treat_eaten"] = true
		lady.say("There you are", 1.8)
		lady.lines["there"] += 1
	_note("ate " + it.street_kind)

func on_pat(by: StreetPerson) -> void:
	super(by)
	if by == lady:
		raise("old_lady", "pat")

# ---------------------------------------------------------------- THE HELLO (contract of 01:40 UTC 5 Dec)
## Anything she can say hello to is in the group `greetable` (the cat, the old lady) and
## has on_dog_hello(dog), greet_spot(), hello_kind(). The DOG lane owns the button (a paw
## in Turn's place while dog.greet_near is set; E on a keyboard) and emits said_hello(node)
## ("HELLO READY" 7f3fbd59c): the corner's controls extend the dog's, so it is here with no
## line of ours. (A stand-in paw of the corner's own lived here for an hour before that.)
const HELLO_R := 2.2
const HELLO_DEG := 70.0
const BENCH_AFTER_LUNCH := true        # the old lady out on her front bench when her lunch is done for today
var hello_target: Node3D = null
var hellos_said := 0

func dog_has_hello() -> bool:
	return dog.has_signal("said_hello")

func nearest_greetable() -> Node3D:
	var best: Node3D = null
	var bd := HELLO_R
	var d0 := dog.global_position
	var fwd: Vector3 = dog.forward()
	fwd.y = 0.0
	for n in get_tree().get_nodes_in_group("greetable"):
		if not (n is Node3D) or not n.has_method("on_dog_hello"):
			continue
		var q: Vector3 = n.call("greet_spot") if n.has_method("greet_spot") else (n as Node3D).global_position
		var to := Vector3(q.x - d0.x, 0.0, q.z - d0.z)
		var dist := to.length()
		if dist > bd or q.y - d0.y > 2.3 or d0.y - q.y > 1.5:     # a grown-up's face (a standing postman's at 1.7 m) is in reach
			continue
		if dist > 0.5 and fwd.length() > 0.01 and rad_to_deg(fwd.normalized().angle_to(to.normalized())) > HELLO_DEG:
			continue
		best = n
		bd = dist
	return best

func _hello_scan() -> void:
	hello_target = nearest_greetable()

## The paw (tests and pictures): the dog's own say_hello (she turns, the hello pose or the
## give, on_dog_hello, said_hello); without the DOG lane's, straight to the nearest.
func say_hello() -> bool:
	var n := nearest_greetable()
	if dog.has_method("say_hello"):
		var ok := bool(dog.call("say_hello", n)) if n != null else bool(dog.call("say_hello"))
		if ok:
			hellos_said += 1
			_note("hello " + str(dog.get("said_to")))
		return ok
	if n == null:
		return false
	var q: Vector3 = n.call("greet_spot") if n.has_method("greet_spot") else n.global_position
	var to := q - dog.global_position
	if Vector2(to.x, to.z).length() > 0.2:
		dog.heading = atan2(-to.x, -to.z)
	n.call("on_dog_hello", dog)
	hellos_said += 1
	_note("hello " + str(n.name))
	if evening != null and not dog.has_signal("said_hello"):
		evening.on_hello(n)
	return true

## Her lunch given back to her (a hello with it in her mouth, or dropped at her feet while
## she holds out her hand): no Tut tut, no paw print, no fall; the try goes back a step.
func lunch_given_back() -> void:
	catching = true
	if dog.carrying == lunch:
		if dog.has_method("hand_over"):
			dog.call("hand_over")
		else:
			dog.drop(true)
	catching = false
	lunch.return_home()
	round_flags["given_back"] = int(round_flags.get("given_back", 0)) + 1
	_note("lunch given back")

## THE PART OF DAY'S LIGHT (step 10): the WORLD lane's four lights (world_light.gd, used as it
## stands, not edited). In the phone build its own at the root (until it listens itself); in this
## scene on its own, an instance of ours.
var own_light: Node = null
func on_day_part(part: String, _fade: float) -> void:
	var w := get_tree().root.get_node_or_null("World")
	var l = w.get("light") if w != null and w != self else null
	if l is Node:
		if not (l as Node).is_in_group("day_listener") and (l as Node).has_method("pick"):
			l.call("pick", part)
		return
	if own_light == null:
		own_light = load("res://world/world_light.gd").new()
		add_child(own_light)
		own_light.call("show", "corner", self)
	own_light.call("pick", part)

# ---------------------------------------------------------------- STEP 10: the evening
## Her basket: the corner's own stand-in here; in HOME the TOWN lane's (group dog_basket).
func _make_basket() -> Node3D:
	var b := StoryBasket.new()
	add_child(b)
	basket = b
	return b

## The neighbours on the way: the corner's postman here; in HOME the CAST lane's rounds (none of mine).
func _make_neighbours() -> StoryNeighbours:
	var n := StoryNeighbours.new()
	add_child(n)
	n.setup(self)
	return n

func _evening_setup() -> void:
	var b := _make_basket()
	neighbours = _make_neighbours()
	plate_paw = PlatePaw.new()
	plate_paw.main = self
	add_child(plate_paw)
	evening = StoryEvening.new()
	evening.setup(self)
	evening.basket = b
	if b is StoryBasket:
		(b as StoryBasket).evening = evening
	elif b.has_signal("nap_asked"):
		b.connect("nap_asked", func(_d): evening.nap())      # the TOWN lane's HomeBasket: the paw there is a nap
	add_child(evening)
	if dog.has_signal("said_hello"):
		dog.connect("said_hello", func(n): evening.on_hello(n))
	var kept: Dictionary = save_file.data.get("evening", {})
	if kept.is_empty():
		evening.chain_day = clock.day
		evening.start_fresh()
	else:
		_load_remembered(kept)
	cam.cam_yaw = dog.heading
	cam.snap()
	if OS.has_feature("web"):
		_on_hidden_cb = JavaScriptBridge.create_callback(func(_a): save_now())
		var w = JavaScriptBridge.get_interface("window")
		var doc = JavaScriptBridge.get_interface("document")
		if w != null and doc != null:
			doc.addEventListener("visibilitychange", _on_hidden_cb)
			w.addEventListener("pagehide", _on_hidden_cb)

var _on_hidden_cb = null

func _notification(what: int) -> void:
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT or what == NOTIFICATION_WM_CLOSE_REQUEST or what == NOTIFICATION_APPLICATION_PAUSED:
		if evening != null:
			save_now()

## The ball game and hide and seek wait while the evening's chain is on its way to the meal (they
## would pull a new player off it: the child's throw over the wall on the street, the soft bark
## under the cat's wall). After the meal, the nap or on another part of the day they are back.
## The DOG lane's two-shot (`frame_two(a, b, seconds)`): the lens round to her side so both faces
## read (the director, 5 Dec: on her bench and her sill the dog's own body hid the old lady). A
## no-op until the DOG lane's camera has it.
func two_shot(who: Node3D, seconds: float) -> void:
	if cam != null and cam.has_method("frame_two"):
		cam.call("frame_two", dog, who, seconds)

func side_games_ok() -> bool:
	if evening == null:
		return true
	return evening.step in ["home", "nap", "free"] or clock.part != "evening"

## SAVED ANYWHERE (step 10, the plan's part 4): every node in the group `remembers` gives
## save_state() and takes load_state(d); saved at every change of the evening, every few seconds
## (where she stands), every friendship change and when the page is hidden.
func save_now() -> void:
	if evening == null:
		save_file.save()
		return
	var d := {}
	for n in get_tree().get_nodes_in_group("remembers"):
		if n.has_method("save_state"):
			d[_remember_key(n)] = n.call("save_state")
	d["corner"] = _corner_state()
	save_file.data["evening"] = d
	save_file.save()

func _remember_key(n: Node) -> String:
	if n.has_method("remember_key"):
		return str(n.call("remember_key"))
	if n == clock:
		return "clock"
	if n == evening:
		return "evening"
	return str(get_path_to(n)) if is_ancestor_of(n) else str(n.name)

func _load_remembered(kept: Dictionary) -> void:
	if kept.get("clock") is Dictionary:
		clock.load_state(kept["clock"])
	if kept.get("corner") is Dictionary:
		_corner_load(kept["corner"])
	for n in get_tree().get_nodes_in_group("remembers"):
		if n == clock or n == evening:
			continue
		var k := _remember_key(n)
		if kept.get(k) is Dictionary and n.has_method("load_state"):
			n.call("load_state", kept[k])
	if kept.get("evening") is Dictionary:
		evening.load_state(kept["evening"])

## What she moved: every loose thing of the corner's that lies away from where it lives (or is gone).
func _corner_state() -> Dictionary:
	var things := {}
	for c in get_children():
		if c is StreetCarry and (c as StreetCarry).state in ["dropped", "fetched"] and c != lunch and (c as StreetCarry).dog == null:
			var p := (c as StreetCarry).pos()
			things[str(c.name)] = [(c as StreetCarry).state, snappedf(p.x, 0.01), snappedf(p.y, 0.01), snappedf(p.z, 0.01)]
	return {"things": things, "plate": lunch.state if dog.carrying != lunch else "home",
		"eaten": bool(round_flags.get("lunch_eaten", false))}

func _corner_load(d: Dictionary) -> void:
	var things: Dictionary = d.get("things", {})
	for k in things:
		var c := get_node_or_null(NodePath(str(k)))
		var v: Array = things[k]
		if c is StreetCarry and v.size() == 4:
			if str(v[0]) == "fetched":
				(c as StreetCarry).take_away()
			else:
				(c as StreetCarry).on_dropped(Vector3(float(v[1]), float(v[2]), float(v[3])), 0.0)
	if bool(d.get("eaten", false)) or str(d.get("plate", "home")) == "fetched":
		round_flags["lunch_eaten"] = true
		lunch.take_away()                    # the plate is empty until her lunch comes round tomorrow

## HER PLATE ANSWERS THE PAW (the hello contract's "take"): in her room by her table with the
## sausages on the plate and her out, the paw button is a take: paws up, the steal beat.
class PlatePaw extends Node3D:
	var main: Node
	func _physics_process(_dt: float) -> void:
		var on := false
		if main.lunch != null and main.lunch.state == "home" and main.dog.carrying == null and not main.lady.in_room() \
				and main.corner.in_room(main.dog.global_position):
			var gp: Vector3 = main.lunch.grab_point()
			global_position = gp
			on = Vector2(gp.x - main.dog.global_position.x, gp.z - main.dog.global_position.z).length() < 1.3
		if on and not is_in_group("greetable"):
			add_to_group("greetable")
		elif not on and is_in_group("greetable"):
			remove_from_group("greetable")
	func greet_spot() -> Vector3:
		return global_position
	func hello_kind() -> String:
		return "take"
	func on_dog_hello(_d: Node) -> void:
		main._paws_at_table()

func _note(s: String) -> void:
	story_events.append("%.1f %s" % [game_t, s])
	if story_events.size() > 40:
		story_events.pop_front()

# ---------------------------------------------------------------- the test bridge
func _bridge() -> void:
	Bridge.handle("state", func(_a): return state())
	Bridge.handle("story", func(_a): return state())
	Bridge.handle("story_reset", func(_a): return story_reset())
	Bridge.handle("story_next", func(_a): return story_next())
	Bridge.handle("debug", func(a): return _debug(a))
	# the part of day: {"part": "night"} sets it (the drawer's Light pick should do the same), "nap" moves it on
	Bridge.handle("day_part", func(a):
		if a is Dictionary and a.has("part"):
			clock.set_part(str(a["part"]), float(a.get("fade", 0.0)), "bridge")
		elif str(a) == "nap":
			clock.advance(StoryClock.FADE_S, "bridge")
		return clock.snapshot())
	Bridge.handle("p", func(_a): return [snappedf(dog.global_position.x, 0.01), snappedf(dog.global_position.y, 0.01),
		snappedf(dog.global_position.z, 0.01), snappedf(cam.cam_yaw, 0.01), cat.mode, lady.plan, str(mission.cur().get("id", "")),
		Engine.get_process_frames()])

## Clear what is kept (tests): a fresh start, as on a first visit.
func story_reset() -> Dictionary:
	save_file.clear()
	return {"ok": true}

## Next round now (tests and the owner): as if a day had passed.
func story_next() -> Dictionary:
	save_file.mission("her_lunch")["done_at"] = 0.0
	if not mission.running:
		begin_round()
	return state()

func state() -> Dictionary:
	return {"t": snappedf(game_t, 0.01), "dog": dog.snapshot(), "heat": heat.snapshot(), "stamps": stamp_log,
		"mission": mission.snapshot(), "cat": cat.snapshot(), "lady": lady.snapshot(),
		"friends": save_file.data["friends"], "met": save_file.data["met"], "today": save_file.data["today"],
		"lunch": lunch.snapshot(), "wool": wool.snapshot(), "fish": fish.snapshot(),
		"treat": treat.snapshot() if treat else {}, "window": corner.window_mode, "flap": corner.flap_open,
		"zone": corner.room_of(dog.global_position), "flags": round_flags, "events": story_events.slice(maxi(0, story_events.size() - 12)),
		"panel": {"line": ui.mission_line, "residents": ui.residents}, "frames": Engine.get_physics_frames(),
		"shoos": shoos, "hop_queue": hop_queue.size(), "cam": cam.snapshot(),
		"intro": intro != null and is_instance_valid(intro) and not intro.done, "glances": glances, "glance_on": glance_cam != null,
		"things": things.snapshot(), "hide": hide.snapshot(), "hs": hs_mission.snapshot(), "offered": offered().id,
		"face": _face_snap(), "ball": ball_game.snapshot() if ball_game != null else {}, "clock": clock.snapshot(),
		"evening": evening.snapshot() if evening != null else {}, "goal": ui.goal_text}

## Her face (the rule "face"): the CAST body's mood when she wears it, else StoryFace's O.
func _face_snap() -> Dictionary:
	if lady.cast_body != null and lady.cast_body.body != null:
		var b = lady.cast_body.body
		return {"on": b.visible, "o": str(b.mood) == "surprised", "mood": b.mood}
	return {"on": face != null, "o": face != null and face.is_o}

func _debug(a) -> Variant:
	if not (test_mode or DisplayServer.get_name() == "headless"):
		return {"error": "debug commands need ?test=1"}
	var d: Dictionary = {}
	if a is Dictionary:
		d = a
	elif a is String:
		var parsed = JSON.parse_string(a)
		if parsed is Dictionary:
			d = parsed
	# (brief 131, pictures and tests only, ?test=1) the WORLD lane's page: its "home" opens the story's HOME
	# evening (the one line asked of the WORLD lane, made at run time until it is made in its file)
	if d.has("world_home"):
		var w := get_tree().root.get_node_or_null("World")
		if w != null and w != self and w.get("places") is Array:
			var pl: Array = w.get("places")
			for i in pl.size():
				if str(pl[i]["id"]) == "home":
					var dd: Dictionary = (pl[i] as Dictionary).duplicate()
					dd["scene"] = "res://story/home_evening.tscn"
					pl[i] = dd
	# (brief 131, pictures) put her beside a neighbour on their round, facing them: {"near_role": "postman"}
	if d.has("near_role") and neighbours != null:
		var f: Node3D = neighbours.figure(str(d["near_role"]))
		if f != null:
			var fp := f.global_position
			var off := Vector3(float(d.get("dx", 1.1)), 0.0, float(d.get("dz", 0.5)))
			var at := Vector3(fp.x + off.x, 0.02, fp.z + off.z)
			var to := fp - at
			dog.global_position = at
			dog.velocity = Vector3.ZERO
			dog.heading = atan2(-to.x, -to.z)
			dog.rotation.y = dog.heading
			if cam.has_method("snap"):
				cam.cam_yaw = dog.heading
				cam.snap()
	# step 10's evening, for pictures: its step, hellos, an ending, the nap, the part of day, the hint
	if evening != null:
		if d.has("ev_greet"):
			for w in d["ev_greet"]:
				var n: Node = neighbours.figure(str(w)) if neighbours != null and neighbours.figure(str(w)) != null else (ball_game.child if str(w) == "child" else lady)
				evening.on_hello(n)
		if d.has("ev_step"):
			evening.step = str(d["ev_step"])
			evening.t = 0.0
		if d.has("ev_end"):
			evening.took = true
			if str(d["ev_end"]) == "tut":
				evening.on_caught()
			else:
				evening.on_eaten()
		if d.has("ev_part"):
			clock.set_part(str(d["ev_part"]), 0.0, "debug")
		if d.has("ev_nap"):
			evening.step = "home"
			evening.nap()
		if d.has("ev_dream"):
			evening.step = "home"
			evening.nap()
			evening.nap_state = "close"
			evening.nap_t = 2.0
		if d.has("ev_close"):
			evening.nap_state = "close"            # the lids part closed (pictures: the page draws too slowly to catch it)
			evening.nap_t = float(d["ev_close"])
		if d.has("ev_skip") and evening.dream != null and is_instance_valid(evening.dream):
			evening.dream.skip()                   # pictures: the dream over now
		if d.has("ev_idle"):
			evening.idle_t = float(d["ev_idle"])
		if d.has("ev_steal"):
			evening.on_steal(lunch)
	if d.has("reset"):
		save_file.clear()
		rounds = 0
		begin_round()
	if d.has("level"):
		var lv: Dictionary = d["level"]
		for who in lv:
			save_file.set_level(who, int(lv[who]))
			meet(who)
		save_file.save()
	if d.has("done"):
		save_file.mission("her_lunch")["done"] = int(d["done"])
		save_file.mission("her_lunch")["done_at"] = 0.0
		mission.running = false
		begin_round()
	if (d.has("dog") or d.has("follow_cam") or d.has("no_intro")) and intro != null and is_instance_valid(intro):
		intro.finish()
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
	if d.has("lady"):
		match str(d["lady"]):
			"fuss":
				lady.global_position = CornerWorld.DOORWAY
				lady.state = "story"
				lady.yaw = PI
				lady.away_t = 0.0
				lady.set_plan("fuss")
				corner.open_door(true)
			"table":
				lady._sit_down()
			"empty":
				lady._sit_down()
				lady.state = "story"
				lady.set_plan("empty")
				lady.say("Well I never", 3.0)
	if d.has("cat"):
		var c: Array = d["cat"]
		cat.pose_at(Vector3(c[0], c[1], c[2]), str(c[3]))
	if d.has("cat_home"):
		cat.reset_home()
	if d.has("ball_done"):
		# the ball game done this many times before (picks its turn); begins it now
		save_file.mission("ball")["done"] = int(d["ball_done"])
		save_file.mission("ball")["done_at"] = 0.0
		ball_game.mission.running = false
		ball_game.mission.begin()
	if d.has("give"):
		var it: Item = null
		match str(d["give"]):
			"lunch": it = lunch
			"wool": it = wool
			"fish": it = fish
			"treat": it = treat
			"ball": it = ball_game.ball
		if it and dog.carrying == null:
			it.grab_enabled = true
			dog.grab(it)
	if d.has("bark"):
		dog.bark_cd = 0.0
		dog.bark()
	if d.has("sit"):
		dog.sitting = bool(d["sit"])
	if d.has("grab"):
		_grab()
	if d.has("jump"):
		dog.jump()
	if d.has("heat"):
		heat.heat = float(d["heat"])
	if d.has("overview"):
		var ov: Array = d["overview"]
		if over_cam == null:
			over_cam = Camera3D.new()
			add_child(over_cam)
			over_cam.far = 300.0
		over_cam.global_position = Vector3(ov[0], ov[1], ov[2])
		over_cam.look_at(Vector3(ov[3], ov[4], ov[5]), Vector3.UP)
		over_cam.fov = float(d.get("fov", 55.0))
		over_cam.current = true
	if d.has("follow_cam"):
		cam.current = true
	if d.has("ui"):
		ui.visible = bool(d["ui"])
	if d.has("say"):
		var sy: Array = d["say"]
		if sy[0] == "old_lady":
			lady.say(sy[1], 30.0)
		else:
			cat.say(sy[1], 30.0)
	if d.has("fog"):
		we_env.fog_enabled = bool(d["fog"])
	# pictures of the second pass: the hello, the play, the glance, the small things
	if d.has("hello"):
		cat.pose_at(dog.global_position + dog.forward() * 0.9, "rub")
		cat.t = 0.0
	if d.has("play"):
		cat.pose_at(dog.global_position + dog.forward() * 1.2, "follow")
		cat.start_play()
		cat.t = float(d["play"])
	if d.has("glance"):
		save_file.data["glance_seen"] = false
		lady.set_plan("hear")
		maybe_glance()
	if d.has("thing"):
		match str(d["thing"]):
			"dig": things._dig()
			"drink": things._drink()
			"bell": things._ring()
			"bath": things._bath()
			"hose": things._hose()
			"birds": things.birds_up({"pos": StoryThings.BATH})
			"line": things.line_pulled({"pos": Vector3(-1.6, 0.0, -11.35)})
	if d.has("birds"):
		birds.on_bark(Vector3(-4.6, 0.0, -0.55), 9.0)
	if d.has("look_out"):
		lady.table_t = 9.3 if bool(d["look_out"]) else 4.0
	if d.has("mark"):
		# a plain red box on her mouth socket (its own material, nothing shared): the control
		var mk := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = Vector3(0.3, 0.06, 0.06)
		mk.mesh = bm
		var sm := StandardMaterial3D.new()
		sm.albedo_color = Color(1, 0, 0)
		sm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		mk.material_override = sm
		mk.name = "ProbeMark"
		dog.body.mouth.add_child(mk)
	if d.has("close_cam"):
		# a camera 0.9 m behind and above her head, looking at her mouth
		if over_cam == null:
			over_cam = Camera3D.new()
			add_child(over_cam)
		var m: Vector3 = dog.body.mouth.global_position
		var f := dog.forward().rotated(Vector3.UP, float(d.get("close_yaw", 0.0)))
		over_cam.global_position = m - f * float(d["close_cam"]) + Vector3(0, float(d.get("close_h", 0.35)), 0)
		over_cam.look_at(m, Vector3.UP)
		over_cam.fov = 50.0
		over_cam.current = true
	if d.has("drive"):
		# the stick, for pictures of her on the move: [x, z, strength, run]
		var dv: Array = d["drive"]
		drive = Vector3(float(dv[0]), 0, float(dv[1])).normalized() * float(dv[2]) if float(dv[2]) > 0.0 else Vector3.ZERO
		drive_run = dv.size() > 3 and bool(dv[3])
	if d.has("drop"):
		dog.drop()
	if d.has("hs"):
		# hide and seek, staged for pictures: ask (at the wall foot), a spot, the sniff view, the win
		match str(d["hs"]):
			"ask":
				save_file.set_level("cat", maxi(2, level("cat")))
				hide.ask(dog.global_position)
			"won":
				hide._win()
	if d.has("hs_spot"):
		var sid := str(d["hs_spot"])
		hide.spot_id = sid
		hide.state = "seek"
		hide.t = 0.0
		cat.mode = "hs"
		hide.path = [cat.p]
		for q in StoryHide.SPOTS[sid]["via"]:
			hide.path.append(q)
		hide.path.append(StoryHide.SPOTS[sid]["at"])
		hide._build_ribbon()
		hide.path_i = hide.path.size() - 1
		cat.p = StoryHide.SPOTS[sid]["at"]
	if d.has("sniff"):
		hide._set_sniff(bool(d["sniff"]))
		hide.scam.debug_k = 1.0 if bool(d["sniff"]) else -1.0
	if d.has("face_cam"):
		# a close camera on the old lady's face (NOT the player's camera: labelled so on the sheet)
		if over_cam == null:
			over_cam = Camera3D.new()
			add_child(over_cam)
		var fm: Node3D = lady.model
		over_cam.global_position = fm.to_global(Vector3(0.12, 1.66, -0.62))
		over_cam.look_at(fm.to_global(Vector3(0, 1.61, 0)), Vector3.UP)
		over_cam.fov = 40.0
		over_cam.current = true
	if d.has("give_slipper"):
		var sl: StoryCarry = slippers[int(d["give_slipper"])]
		if dog.carrying == null:
			dog.grab(sl)
	if d.has("give_lost"):
		var it: StoryCarry = lost[lost_i]
		if it.state != "home":
			it.return_home()
		if dog.carrying == null:
			dog.grab(it)
	if d.has("paw"):
		# the paw button (the corner's own, or the DOG lane's once it lands): the nearest greetable
		say_hello()
	if d.has("hello_to"):
		var who: Node = lady if str(d["hello_to"]) == "lady" else cat
		who.on_dog_hello(dog)
	# pictures of the hello on a slow page (1 frame a second under load: game time crawls),
	# each thing set straight into its state
	if d.has("ball_shot"):
		ball_game.debug_state(str(d["ball_shot"]))
	if d.has("trick"):
		lady.biscuits = maxi(lady.biscuits, 1)
		lady._start_trick()
	if d.has("cat_invite"):
		cat.pose_at(dog.global_position + dog.forward() * 1.05 + dog.global_basis.x.normalized() * 0.7, "follow")
		cat.invite_t = StoryCat.INVITE_S - 1.3
		cat.inviting_front = true
	if d.has("cat_lean") or d.has("cat_nap"):
		var side := dog.global_basis.x.normalized()
		var cq := dog.global_position + side * (0.38 + 0.08 * StoryCat.SIZE) + dog.forward() * 0.3
		cq.y = corner.ground_y(cq.x, cq.z)
		dog.sitting = true
		cat.pose_at(cq, "nap" if d.has("cat_nap") else "lean")
		cat.cy = dog.heading
		cat.up_t = 0.0
		cat.lean_t = 0.5
	if d.has("finish"):
		# her lunch done for today (pictures: the bench is where she is after it)
		if mission.running:
			mission._finish()
	if d.has("lady_bench"):
		lady.walk_pts = []
		lady.new_day()
		lady._sit_on_bench()
	if d.has("give_lunch"):
		if lunch.state != "home":
			lunch.return_home()
		if dog.carrying == null:
			dog.grab(lunch)
	if d.has("probe"):
		return _probe()
	if d.has("count"):
		return _count_meshes()
	if d.has("next"):
		return story_next()
	return state()

## Where the carried lunch really is, as the drawing camera sees it (the sausage fault).
func _probe() -> Dictionary:
	var c := get_viewport().get_camera_3d()
	var v: Node3D = lunch.vis
	var o := {"state": lunch.state, "carrying": dog.carrying == lunch}
	var V := func(p: Vector3) -> Array: return [snappedf(p.x, 0.001), snappedf(p.y, 0.001), snappedf(p.z, 0.001)]
	o["vis_parent"] = str(v.get_parent().get_path()) if v.get_parent() else ""
	o["vis_in_tree"] = v.is_visible_in_tree()
	o["vis_pos"] = V.call(v.global_position)
	o["vis_scale"] = V.call(v.global_transform.basis.get_scale())
	o["mouth"] = V.call(dog.body.mouth.global_position)
	o["mouth_scale"] = V.call(dog.body.mouth.global_transform.basis.get_scale())
	o["body"] = dog.body.get_script().resource_path if dog.body.get_script() else ""
	o["cam"] = V.call(c.global_position)
	o["cam_name"] = str(c.name)
	o["screen"] = [snappedf(c.unproject_position(v.global_position).x, 0.1), snappedf(c.unproject_position(v.global_position).y, 0.1)]
	o["in_frustum"] = c.is_position_in_frustum(v.global_position)
	var kids := []
	for k in v.get_children():
		var e := {"n": str(k.name), "cls": k.get_class()}
		if k is GeometryInstance3D:
			var gi := k as GeometryInstance3D
			e["vis"] = gi.is_visible_in_tree()
			e["layers"] = gi.layers
			e["aabb"] = str(gi.get_aabb())
			e["gscale"] = V.call(gi.global_transform.basis.get_scale())
			e["xparent"] = str(gi.get_parent().name)
			if k is MeshInstance3D and (k as MeshInstance3D).mesh:
				e["surf"] = (k as MeshInstance3D).mesh.get_surface_count()
		kids.append(e)
	o["vis_kids"] = kids
	if lunch.links:
		o["links_vis"] = lunch.links.is_visible_in_tree()
		o["link0"] = V.call(lunch.links.multimesh.get_instance_transform(0).origin)
		o["link5"] = V.call(lunch.links.multimesh.get_instance_transform(5).origin)
		o["links_screen"] = [snappedf(c.unproject_position(lunch.links.multimesh.get_instance_transform(0).origin).x, 0.1), snappedf(c.unproject_position(lunch.links.multimesh.get_instance_transform(0).origin).y, 0.1)]
	return o

func _count_meshes() -> Dictionary:
	var out := {}
	var groups := {"dog": [dog], "world": [corner], "cat": [cat], "lady": [lady], "carries": carries}
	for k in groups:
		var n := 0
		var tris := 0
		for r in groups[k]:
			for m in (r as Node).find_children("*", "GeometryInstance3D", true, false):
				n += 1
				if m is MeshInstance3D and (m as MeshInstance3D).mesh:
					var mesh: Mesh = (m as MeshInstance3D).mesh
					for si in mesh.get_surface_count():
						var arr := mesh.surface_get_arrays(si)
						var ix: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
						tris += ix.size() / 3 if ix.size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
		out[k] = {"meshes": n, "tris": tris}
	return out
