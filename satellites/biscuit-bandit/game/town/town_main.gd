extends MischiefHost
## THE TOWN: the start scene of the TOWN lane (BB_SCENE=res://town/town.tscn).
## The street lane's dog, camera, controls, sounds and bins, in a town of
## blocks read from TownData and streamed by TownStream. Size and mode:
##   web:      ?n=7&seed=4122&test=1&run=1   (run=1: the measuring run, see below)
##   headless: godot ... res://town/town.tscn -- n=7 run=real
## run=measure: the dog is set down every 2 m along a corner-to-corner road
##   route, all building finishes before the frame is drawn, and the engine's own
##   counters of that drawn frame are logged (draw calls, triangles, objects, memory).
## run=real: the dog runs the same route at sprint speed (7 m/s, 60 frames a
##   second) with the normal per-frame budget; logs the town's own work per frame.

const CamScript := preload("res://scripts/follow_cam.gd")
const SPEED := 7.0

var data: TownData
var tw: TownWorld
var stream: TownStream
var sun: DirectionalLight3D
var dome: MeshInstance3D
var over_cam: Camera3D
var test_mode := false
var args := {}
var run_mode := ""
var run_path := PackedVector3Array()
var run_k := -1
var run_k1 := 0
var run_d := 0.0
var run_log: Array = []
var run_next_mark := 0.0
var run_peak := {}
var settle_frames := 0
var view_name := ""
var hold := false
var blob: MeshInstance3D
var env: Environment
## The book counts per part of town: what each kind of block has to find.
const PART_STAMPS := {
	"homes": ["bin", "sheet", "sock", "cat", "bone", "letters", "pat"],
	"shops": ["oranges", "bin", "loaf", "pat", "getaway"],
	"market": ["pigeons", "stall", "pat"],
	"park": ["ball", "splash", "pigeons", "pat"],
	"harbour": ["gulls", "crates", "fish"],
	"lanes": ["bin", "cat", "getaway"],
}
const PART_NAMES := {"homes": "Homes", "shops": "Shops", "market": "Market", "park": "Park", "harbour": "Harbour", "lanes": "Back lanes"}
var part_got := {}               # part -> {stamp id: true}
const PEOPLE_MAX := 6            # people built at once (the nearest of the dog's 3 by 3)
const PEOPLE_FAR := 40.0         # a person further than this is not drawn
var folk := {}                   # spec id -> StreetPerson
var folk_t := 0
var start_at := Vector3.ZERO
var start_yaw := 0.0
var drive := Vector3.ZERO        # headless tests steer here (world direction), as a stick would
var drive_run := false

func _ready() -> void:
	InputSetup.ensure()
	_args()
	test_mode = args.get("test", "") == "1" or DisplayServer.get_name() == "headless"
	data = TownData.new(int(args.get("n", "5")), int(args.get("seed", "4122")))
	data.sectioned = str(args.get("sections", "1")) != "0"
	data.train = str(args.get("train", "1")) != "0"
	if args.has("fine"):
		data.fine = Vector2i(-1, -1) if str(args["fine"]) == "0" else Vector2i(0, 0)
	if str(args.get("home", "0")) == "1" and data.sectioned:
		data.set_home(true)                 # HOME: the dog's own corner is the north section (game/town/home/)
		data.fine = Vector2i(-1, -1)
	_env()
	tw = TownWorld.new()
	tw.data = data
	tw.name = "World"
	world = tw
	add_child(tw)
	sfx = preload("res://street/street_sfx.gd").new()
	add_child(sfx)
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = world
	add_child(dog)
	var start := data.run_path(2.0)
	dog.global_position = start[3] + Vector3(0, 0.1, 0)
	dog.heading = atan2(-(start[6] - start[3]).x, -(start[6] - start[3]).z)
	# play starts on the pavement of the first homes block, facing its washing line
	# and its bins: something to knock over is in view from the first second
	if data.kind(0, 0) == "homes":
		var c0 := data.centre(0, 0)
		for sp in TownMischief.plan("homes", 0, 0, c0, data.block_seed(0, 0)):
			if (sp.id as String).ends_with("_line"):
				var face := signf(sp.at.z - c0.z)
				dog.global_position = Vector3(clampf(sp.at.x - 5.0, c0.x - 23.0, c0.x + 23.0), 0.1, c0.z + face * 16.8)
				dog.heading = -PI * 0.5
	start_at = Vector3(dog.global_position.x, 0, dog.global_position.z)
	start_yaw = dog.heading
	_thin_dog_shadows.call_deferred()
	cam = CamScript.new()
	cam.name = "Camera"
	cam.dog = dog
	cam.room = world
	add_child(cam)
	cam.far = 700.0
	cam.current = true
	cam.cam_yaw = dog.heading
	cam.user_pitch = -0.12
	cam.idle_t = -1.0
	cam.snap()
	ui = preload("res://street/street_ui.gd").new()
	add_child(ui)
	ui.pressed.connect(_on_ui)
	ui.orbit.connect(func(dx, dy): cam.orbit(dx, dy))
	dog.sound.connect(func(nm): sfx.play(nm))
	dog.barked.connect(func(p, r, _m):
		for k in reactors:
			reactors[k].on_bark(p, r)
		for pe in people:
			pe.on_bark(p, r))
	# in the arches passage a bark comes back twice, fainter (the stretch where nothing can be seen
	# still has something for the dog)
	dog.barked.connect(func(p, _r, _m):
		var fa := data.funnel_at(p)
		if int(fa[0]) >= 0 and data.funnels[int(fa[0])].kind == "arch":
			for k in 2:
				get_tree().create_timer(0.22 * (k + 1)).timeout.connect(func(): sfx.play("bark", -9.0 - 7.0 * k)))
	ui.stamp_list = (ui.STAMPS as Array) + ["stall", "gulls", "crates", "fish", "loaf"]
	stream = TownStream.new()
	stream.name = "Stream"
	add_child(stream)
	stream.setup(data, self)
	if tw.line:
		stream.face_nodes = tw.line.faces
	if args.has("budget"):
		stream.budget_us = int(args["budget"])
		stream.fun_budget_us = int(args["budget"])      # views and pictures: build everything at once, in a funnel too
	if args.has("slow"):
		stream.slow_every = int(args["slow"])
	broom_range = 22.0
	on_stamp = _part_stamp
	if data.home:
		_home_build()
	_funnel_mischief()
	for k in PART_STAMPS:
		part_got[k] = {}
	_show_parts()
	run_mode = args.get("run", "")
	if run_mode == "1":
		run_mode = "measure"
	if run_mode == "cross":
		var tc := TownCross.new()
		tc.name = "Cross"
		var names: Array = Array(str(args.get("legs", "plain_trot,arch_trot,plain_sprint,arch_sprint,turn_arch,gap_trot,gap_sprint,turn_gap")).split(","))
		tc.setup(self, names, int(args.get("trips", "5")))
		add_child(tc)
	gap_cap = str(args.get("gap_cap", "1")) != "0"
	_warm_bubbles()
	_bridge()

## The first speech bubble in a session cost about 10 ms of CPU in one frame (its letters drawn at 96 points with
## an outline, the first time): the timer found it as HOME's one long plain frame, at the street's pigeons. The
## letters are drawn once now, while the scene loads, out of sight, as a bubble draws them.
func _warm_bubbles() -> void:
	var warm := Label3D.new()
	warm.name = "BubbleWarm"
	warm.font_size = 96
	warm.pixel_size = 0.004
	warm.outline_size = 28
	warm.outline_modulate = Color(0.15, 0.1, 0.08)
	warm.no_depth_test = true
	warm.text = "ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 !?.,'-"
	warm.position = Vector3(0, -60, 0)
	add_child(warm)
	get_tree().create_timer(1.0).timeout.connect(warm.queue_free)

# ---------------------------------------------------------------- HOME (the dog's own corner)
var home: HomeWorld
const HOME_REACT_FAR := 22.0      # HOME: a reaction's meshes are not drawn further away (the town's: 32 m; 24 until 5 Dec: now as the small things)
const HOME_PEOPLE_FAR := 30.0     # HOME: a person further than this is not drawn (the town's: 40 m)
var view_still := false          # a HOME view holds the camera's idle clock (the dog does not turn round to the lens while it settles)
## HOME's views for pictures and the budget table: [x, z, facing x, facing z, pitch] in HOME's own coordinates.
const HOME_VIEWS := {
	"green_street": [-12.0, 7.7, 1, 0], "arch_street": [49.0, 7.7, -1, 0], "gate": [-1.15, 4.6, 0, -1], "lane_join": [10.5, -14.6, -1, 0.15],
	"child": [11.0, 11.0, 0.2, 1], "green": [-14.0, -1.0, -1, -0.45], "postman": [20.0, 4.4, -0.25, -1], "lane": [-14.0, -14.1, 1, 0],
	"gardener": [-2.4, 15.3, -1, 0.04], "lockup": [42.0, 1.0, 0.3, -1], "baker": [41.0, 4.4, 0.25, 1], "arch_out": [46.0, 7.7, 1, 0],
	"gap_out": [42.0, -14.1, 1, 0], "over_wall": [25.5, -13.6, 0, 1, -0.45], "along_viaduct": [51.2, -9.5, 0, 1], "bench_back": [-19.5, -1.2, 1, 0.1],
	"street_mid": [20.0, 7.7, 1, 0], "small": [27.0, 11.0, 0, 1],
	"leaves": [-18.4, -5.6, -1, -0.45], "grass": [-22.7, -2.6, -0.15, 1],
	# (5 Dec) the finished fronts from her eye at the step, the first small front from the pavement
	"child_step": [10.5, 16.6, 0.3, 1, 0.02], "postman_step": [15.3, -2.4, 0.25, -1, 0.02], "small0": [21.0, 11.6, 0, 1], "small_step": [19.8, 16.7, 0.3, 1, 0.02],
	# (step 10) the evening's way out: her basket by the kitchen door, the door, her yard, her gate, the play street;
	# and worst angles: the kitchen's far corner, the corner's south-west edge
	"basket": [9.3, -7.8, 0.17, 0.98], "door": [8.0, -7.1, 0.05, 1], "yard": [8.25, -3.2, 0.05, 1], "her_gate": [8.3, 1.9, 0.1, 1],
	"out": [8.3, 6.6, 1, 0.12], "kitchen": [11.3, -11.3, -1, 0.9, -0.05], "edge_sw": [-22.6, 17.2, 1, -1],
	# ("Home fits") the three filled spots from where the grid found nothing, and the hopscotch under the lens
	# (second shift: each seen over her back, the lens tipped down: straight ahead they hid behind her; the hose from
	# the strip's front end, where a player comes down it: from her back garden the cottage's corner hid the reel)
	# ("Home eye" item 5) at the DEFAULT camera now (the tipped-down lens is not what a player has)
	"junk": [46.4, -5.4, 0.62, -0.78], "conkers": [-19.0, 14.9, -0.72, 0.69], "hose": [-7.0, -5.6, 0.06, -1], "hopscotch": [-10.2, 7.0, 1, 0.05],
	# ("Home eye") second one turned round: from her basket back into the kitchen (the table, the fridge, the range)
	"basket_turn": [9.3, -7.8, -0.25, -0.97],
}
## ("Home eye" item 6) THE GROUND AND INDOORS, ON HOME'S ROOT (asked by the SOUND lane, report 117): the paws
## pick their step by `ground_kind(p)` (seven words: pavement, cobble, grass, gravel, wood, carpet, tile), the
## air's bed goes indoors by `is_indoors(p)`. World points. The same two answer on `dog.room` (TownWorld here,
## HomeCorner in the STORY lane's evening) and on HomeWorld itself.
func ground_kind(p: Vector3) -> String:
	return tw.ground_kind(p)

func is_indoors(p: Vector3) -> bool:
	return tw.is_indoors(p)

## The one wind in HOME (HomeLife): world direction the air goes, times strength 0..1 (zero outside HOME).
func wind() -> Vector3:
	return home.wind() if home else Vector3.ZERO

## Views made at run time (the sweep's grid points "g:x:z:k", k = one of eight headings): same form as HOME_VIEWS.
var extra_views := {}
## HOME's SWEEP (5 Dec, step 10): every named view (or `views=a,b,...`; `grid=5` adds the 5 m grid x 8
## headings over the corner) in ONE page load: the dog and the player's camera put there, `hold` frames
## (default 3), then the engine's counters of the drawn frame. Partial results go to window.bbSweep after
## each view (the page here dies at 150 to 210 s), window.bbSweepDone when all are done. ?run=hsweep
var sweep_k := 0
var sweep_f := 0
var sweep_names: Array = []
var sweep_log := {}
var sweep_t0 := 0
var sweep_game_t := 0.0
func _hsweep() -> void:
	if sweep_names.is_empty():
		var vs := str(args.get("views", ""))
		sweep_names = Array(vs.split(",", false)) if vs != "" else HOME_VIEWS.keys()
		if args.has("grid") and home:
			for gp in home.grid_points(float(args["grid"])):
				for k in int(args.get("heads", "8")):
					var a := TAU * k / float(args.get("heads", "8"))
					var nm := "g:%d:%d:%d" % [roundi(gp.x * 10), roundi(gp.y * 10), k]
					extra_views[nm.substr(2)] = [gp.x, gp.y, sin(a), -cos(a)]
					sweep_names.append(nm.substr(2))
	if sweep_k >= sweep_names.size():
		return
	var nm: String = sweep_names[sweep_k]
	var again := nm.ends_with("~")          # name~: the same view a second later (the idle life moving): not placed again
	if sweep_f == 0:
		sweep_t0 = Time.get_ticks_msec()
		sweep_game_t = 0.0
		if not again:
			view("h:" + nm)
	sweep_f += 1
	sweep_game_t += get_process_delta_time()
	if again and sweep_game_t < 1.0:
		return
	if sweep_f >= int(args.get("hold", "3")):
		if not sweep_log.has(nm):
			sweep_log[nm] = _perf().slice(0, 3)
			if OS.has_feature("web"):
				JavaScriptBridge.eval("window.bbSweep = %s;" % JSON.stringify(sweep_log), true)
		if args.has("shoot") and OS.has_feature("web"):
			# the picture: say which view is ready and wait for the page to take it
			if str(JavaScriptBridge.eval("window.bbSweepReady || ''", true)) != nm:
				JavaScriptBridge.eval("window.bbSweepReady = %s;" % JSON.stringify(nm), true)
			if str(JavaScriptBridge.eval("window.bbSweepGo || ''", true)) != nm:
				return
		sweep_k += 1
		sweep_f = 0
		if OS.has_feature("web"):
			JavaScriptBridge.eval("window.bbSweep = %s; window.bbSweepDone = %s;" % [JSON.stringify(sweep_log), "true" if sweep_k >= sweep_names.size() else "false"], true)

## HOME is laid by hand under the north section's root (drawn with it, hidden with it in a funnel);
## its reactions and its people are always there (it is small); play starts at the old lady's gate.
func _home_build() -> void:
	# the sun's shadows reach 12 m in HOME (18 in the town): every merged spot and the story corner's
	# shapes were drawn twice in every view (the budget); near the dog nothing changes
	sun.directional_shadow_max_distance = 10.0       # (step 10: 12 -> 10, room for the cast; her feet are 3 m from the lens)
	# (step 10) softer shadow edges in HOME: at a low sun (morning, evening) her own shadow is a 2 to 3 m bar
	# from her feet, and hard-edged and dark it read as a pit by the viaduct (STEP8-LOOK 8)
	sun.shadow_blur = 2.5
	home = HomeWorld.new()
	home.name = "Home"
	home.transform = data.home_xf()
	stream.sec_root[0].add_child(home)
	tw.home = home
	for spec in home.kit(data.home_xf()):
		var r: StreetReactor = (spec.script as Script).new()
		r.name = spec.id
		r.setup(self, spec.id)
		r.place(spec.at, spec.yaw, data.seed + (spec.id as String).hash() % 1000)
		if not (spec.cfg as Array).is_empty():
			r.callv("config", spec.cfg)
		r.vis_range = float(spec.get("far", HOME_REACT_FAR))
		r.stamp_part = "homes"
		r.set_meta("spot", spec.part)
		r.top_level = true
		home.add_child(r)
		r.global_transform = Transform3D()
		add_reactor(r)
	var gate := data.home_xf() * Vector3(-1.15, 0.0, 3.9)
	_place(gate, gate + (data.home_xf().basis * Vector3(1, 0, 0)))      # on the pavement at her gate, facing along the street to the arch
	start_at = Vector3(dog.global_position.x, 0, dog.global_position.z)
	start_yaw = dog.heading
	cam.user_pitch = -0.12
	cam.idle_t = -1.0
	_home_page_options.call_deferred()

## HOME's own page, for pictures and the budget (step 10): `part=morning|midday|evening|night` calls the day part
## (HomeLife, HomeLights) and, with `light=...` on the page, wears the WORLD lane's four lights (its file used,
## not edited); `extras=8` walks the cast lane's passers-by along the south pavement (CastExtras).
func _home_page_options() -> void:
	if args.has("part"):
		home.on_day_part(str(args["part"]), 0.0)
		if args.has("light") and get_tree().root.find_child("Light", true, false) == null:
			var wl: Node = (load("res://world/world_light.gd") as Script).new()
			get_tree().root.add_child(wl)
			wl.call("show", "home", self)
	if args.has("rounds"):
		# (step 10, "Home fits") the cast's residents on their rounds, settled at the page's part of the day:
		# the budget with everyone in it (the STORY lane adds the same one node in the game)
		# ("Home eye" item 2) HomeRounds: the cast's rounds with HOME's lens-clear stops (HomePlaces.RESIDENT_STOPS)
		var r: Node = (load("res://town/home/h_rounds.gd") as Script).new()
		r.name = "Rounds"
		home.add_child(r)
		r.call("populate")
		r.call("settle", str(args.get("part", "evening")))
	if args.has("extras"):
		var pw: Dictionary = home.places_world()
		var ex: Node3D = (load("res://cast/extras.gd") as Script).new()
		ex.name = "Extras"
		ex.call("setup", pw.routes.pave_s, pw.windows, int(args["extras"]))
		add_child(ex)
		get_tree().create_timer(0.5).timeout.connect(_home_people_far.bind(ex))

## HOME's people rule for anyone walking in it (step 10, the budget with the cast): a person further than
## HOME_PEOPLE_FAR is not drawn (the town lane's own folk already keep it; the cast lane's passers-by walk the
## whole 70 m pavement and were drawn at any distance: from the bench they cost about 7,000 triangles).
func _home_people_far(root: Node) -> void:
	if not is_instance_valid(root):
		return
	for g in root.find_children("*", "GeometryInstance3D", true, false):
		if (g as GeometryInstance3D).visibility_range_end <= 0.0 or (g as GeometryInstance3D).visibility_range_end > HOME_PEOPLE_FAR:
			(g as GeometryInstance3D).visibility_range_end = HOME_PEOPLE_FAR

## Tests may set page-style options before the scene is made (e.g. {"fine": "1"}).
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
	e.ambient_light_color = Color(0.66, 0.72, 0.8)
	e.ambient_light_energy = 0.45
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	e.fog_enabled = true
	e.fog_light_color = Color(0.78, 0.84, 0.9)
	e.fog_density = 0.0028
	e.fog_sky_affect = 0.0
	we.environment = e
	env = e
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, 35, 0)
	sun.light_energy = 0.8
	sun.light_color = Color(1.0, 0.95, 0.85)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.7
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 18.0
	add_child(sun)
	# the sky: one dome that rides with the camera (one draw call)
	var sm := SphereMesh.new()
	sm.radius = 640.0
	sm.height = 1280.0
	sm.radial_segments = 16
	sm.rings = 8
	var arr := sm.get_mesh_arrays()
	var cols := PackedColorArray()
	for v in (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array):
		var k := clampf(v.y / 640.0, -1.0, 1.0)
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
	dome = MeshInstance3D.new()
	dome.mesh = am
	dome.material_override = m
	dome.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	dome.name = "SkyDome"
	add_child(dome)

# ---------------------------------------------------------------- input and frames
func _on_ui(id: String) -> void:
	match id:
		"grab": _grab()
		"jump": dog.jump()
		"bark": dog.bark()
		"sit": dog.toggle_sit()
		"turn": dog.turn_item()

func _unhandled_input(ev: InputEvent) -> void:
	if ev.is_action_pressed("grab"):
		_grab()
	elif ev.is_action_pressed("jump"):
		dog.jump()
	elif ev.is_action_pressed("bark"):
		dog.bark()
	elif ev.is_action_pressed("sit"):
		dog.toggle_sit()

func _physics_process(dt: float) -> void:
	if run_mode == "climb":
		pass
	elif hold:
		dog.move_input = Vector3.ZERO
		if view_still:
			cam.idle_t = 0.0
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
		_funnel_pace()
	cam.portrait = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x
	mischief_tick(dt)
	if building != null and building.stage > 0:
		_person_step()
	folk_t += 1
	if folk_t % 15 == 1 or run_mode == "measure":
		_people()
	if folk_t % 120 == 7:
		_strays()
	_blob()

func _process(dt: float) -> void:
	if run_mode == "climb":
		_climb()
		return
	if run_mode == "costs":
		# what one thing costs to draw: meshes (draw calls when in view) and triangles, by kind (step 4)
		stream.update(dog.global_position)
		if stream.settled() and Engine.get_process_frames() > 5:
			folk_t += 1
			if folk_t % 15 == 1:
				_people()
			if folk.size() >= 4 or folk_t > 400:
				print("COSTS " + JSON.stringify(costs()))
				get_tree().quit()
		return
	if run_mode == "census":
		stream.update(dog.global_position)
		if stream.settled() and Engine.get_process_frames() > 5:
			print("CENSUS " + JSON.stringify(census()))
			get_tree().quit()
		return
	if run_mode == "measure" or run_mode == "real":
		_run(dt)
	else:
		if run_mode == "hsweep":
			_hsweep()
		stream.update(dog.global_position)
		if view_name != "" and stream.settled():
			settle_frames += 1
			if settle_frames == 1:
				_people()
			if settle_frames == 3 and OS.has_feature("web"):
				JavaScriptBridge.eval("window.bbView = '%s';" % view_name, true)
	var c: Camera3D = get_viewport().get_camera_3d()
	if c:
		dome.global_position = c.global_position
	if home:
		_home_sky()

## HOME: while the dog stands in HOME (not in a funnel) the town's skyline pieces and the town's ground
## are not drawn. In HOME the skyline holds only the town beyond the viaduct (no town block is ever made
## north of it), and the ground mesh is the far land, the sea and the south section's roads: from inside
## HOME its walls, the ring and the viaduct (7.6 m) hide all of it (HOME lays its own ground). From the
## green end they were 1,830 and 3,772 triangles drawn behind them. In a funnel, and in the town beyond,
## they are drawn as before; the top view (h:map) shows them.
var home_sky_shown := true
var home_ground: Array = []
func _home_sky() -> void:
	var show: bool = stream.here != 0 or (over_cam != null and over_cam.current)
	if show and home_sky_shown:
		return
	home_sky_shown = show       # while hidden, every frame (a piece made meanwhile is hidden too; a handful of nodes)
	for key in stream.sky_chunks:
		(stream.sky_chunks[key] as MeshInstance3D).visible = show
	if home_ground.is_empty():
		for mi in tw.baked:
			if str(mi.name) == "Baked_ground":
				home_ground.append(mi)
	for mi in home_ground:
		(mi as Node3D).visible = show

# ---------------------------------------------------------------- the funnels
## Something to do where nothing can be seen: the street's puddle (a splash, wet paw prints that
## fade) in the middle of the arches passage. It belongs to the funnel, so to neither section: always there.
func _funnel_mischief() -> void:
	if not data.sectioned:
		return
	var fa: PackedVector3Array = data.funnels[0].pts
	var at := Vector3((fa[1].x + fa[2].x) * 0.5 + 3.0, 0.03, data.line_z() + 0.2)
	var pu: StreetReactor = preload("res://street/r_puddle.gd").new()
	pu.name = "arch_puddle"
	pu.setup(self, "arch_puddle")
	pu.place(at, 0.0, data.seed + 5)
	pu.vis_range = TownStream.MISCHIEF_FAR
	pu.top_level = true
	tw.add_child(pu)
	pu.global_transform = Transform3D()
	add_reactor(pu)

## The dog's pace in the gap (the dog-only funnel): no sprint among the junk,
## at most a trot inside the lock-up and a walk while she squeezes under the
## boards. That, and not the gap's length, is what gives the section ahead
## time to be built (the arch is long enough at a sprint).
var gap_cap := true
var squeeze := 0.0
var squeeze_base := Vector3.ONE
var squeeze_body := 0
var pace_held := 0
var pace_stop := 0               # physics frames the dog stood short of the far mouth waiting for the build               # physics frames a sprint was held to a trot because the section ahead was not ready
func _funnel_pace() -> void:
	var fa := data.funnel_at(dog.global_position)
	var in_gap: bool = int(fa[0]) >= 0 and data.funnels[int(fa[0])].kind == "gap"
	var under := false
	# A SLOW DEVICE: the build is tied to the dog's progress, not to frames. While the section ahead
	# is not ready (or the one behind not yet let go), the dog is slowed as she nears the far mouth:
	# past 30 % no sprint, past 60 % a walk, in the last 15 % she stops short of the mouth (she may
	# always turn back). On a fast device none of it happens (counted: pace_held, pace_stop).
	if int(fa[0]) >= 0 and dog.move_input.length() > 0.01:
		var fl := float(data.funnels[int(fa[0])].len)
		var prog: float = float(fa[1]) / fl if stream.toward == 1 else 1.0 - float(fa[1]) / fl
		var behind_alive: int = stream.sec_alive()[1 - stream.toward]
		var late: bool = not stream.ahead_ready or (prog > 0.85 and behind_alive > 0)
		if late and prog > 0.3:
			# which way along the funnel is "on" (toward the far mouth), here
			var s0 := float(fa[1])
			var ahead := data.funnel_point(int(fa[0]), s0 + (0.5 if stream.toward == 1 else -0.5)) - data.funnel_point(int(fa[0]), s0)
			var on := dog.move_input.dot(ahead.normalized()) > 0.0
			if on:
				dog.sprint_input = false
				pace_held += 1
				if prog > 0.85:
					dog.move_input = Vector3.ZERO
					pace_stop += 1
					# held short of the mouth: she stops to listen (the dog lane's moods, when the dog has them)
					if pace_stop % 30 == 1 and dog.has_method("set_mood"):
						dog.call("set_mood", "curious", 1.0, 0.6)
				elif prog > 0.6 and dog.move_input.length() > 0.5:
					dog.move_input = dog.move_input.normalized() * 0.5
	if in_gap and gap_cap:
		dog.sprint_input = false
		under = absf(dog.global_position.z - data.line_z()) > TownData.LINE_HALF - 0.85     # she ducks as she nears the boards (behind them is a deep doorway now)
		var cap := 0.5 if under else 0.9
		if dog.move_input.length() > cap:
			dog.move_input = dog.move_input.normalized() * cap
	# she squashes down to get under the boards (the body is scaled from outside, never edited;
	# whatever scale the body had of its own is kept and given back)
	var was := squeeze
	squeeze = move_toward(squeeze, 1.0 if under else 0.0, get_physics_process_delta_time() * 5.0)
	if dog.body == null or (was == 0.0 and squeeze == 0.0):
		return
	if was == 0.0 or squeeze_body != dog.body.get_instance_id():
		squeeze_body = dog.body.get_instance_id()
		squeeze_base = dog.body.scale
	dog.body.scale = squeeze_base * Vector3(1.0 + 0.08 * squeeze, 1.0 - 0.22 * squeeze, 1.0 + 0.06 * squeeze)

# ---------------------------------------------------------------- the book, per part of town
func _part_stamp(id: String, part: String) -> void:
	if part == "":
		part = world.room_of(dog.global_position)
	if not PART_STAMPS.has(part) or not (PART_STAMPS[part] as Array).has(id) or part_got[part].has(id):
		return
	part_got[part][id] = true
	_show_parts()
	ui.part_line = "%s %d of %d" % [PART_NAMES[part], part_got[part].size(), (PART_STAMPS[part] as Array).size()]
	ui.part_line_t = 3.5

func _show_parts() -> void:
	var pc := {}
	for k in PART_STAMPS:
		pc[PART_NAMES[k]] = [part_got[k].size(), (PART_STAMPS[k] as Array).size()]
	ui.part_counts = pc

# ---------------------------------------------------------------- people, a few, kind ones
## Every WHOLE block offers its people (TownMischief.people, from its seed): a
## shopkeeper at each greengrocer, someone hanging washing, a postman on his
## round, a child with the ball, a stallholder, a walker on the quay. The six
## nearest the dog are built, one a call (every 15 frames); one further away is
## let go (unless busy with the dog).
func _people() -> void:
	var want := []
	var dp := dog.global_position
	for b in stream.blocks:
		if not b.whole_ok:
			continue
		for sp in TownMischief.people(b.kind, b.i, b.j, b.at, b.seed):
			want.append([Vector2(sp.at.x - dp.x, sp.at.z - dp.z).length(), sp])
	# (step 10, "Home fits") with the cast's residents on their rounds (`rounds=1`, as the STORY lane's evening has
	# them) the town's four stand-ins for them (a postman, a child, a gardener, a baker) are not made: they were
	# the same people twice
	if home and stream.here != 1 and not args.has("rounds"):
		for sp in home.folk(data.home_xf()):
			want.append([Vector2(sp.at.x - dp.x, sp.at.z - dp.z).length(), sp])
	want.sort_custom(func(a, c): return a[0] < c[0])
	var keep := {}
	for k in mini(PEOPLE_MAX, want.size()):
		keep[want[k][1].id] = want[k][1]
	for id in folk.keys():
		var pe: StreetPerson = folk[id]
		if keep.has(id):
			continue
		if pe.state == "follow" or pe.busy():
			keep[id] = null                # it finishes with the dog first
			continue
		_let_go(id)
	# a person still being built who is no longer wanted is dropped
	if building != null and not keep.has(building_id):
		building.queue_free()
		building = null
		building_id = ""
	# one new person a call, built over three frames (a person is 7 small meshes), nearest first
	if building != null:
		return
	for id in keep:
		if folk.has(id) or keep[id] == null:
			continue
		if folk.size() >= PEOPLE_MAX:
			break
		_make_person(keep[id])
		break

## Something the dog carried out of a block that has since been forgotten, then
## dropped: once she is 40 m away it goes (nobody would find it again anyway).
func _strays() -> void:
	for c in carries.duplicate():
		if c.owner_id == "postman" or reactors.has(c.owner_id) or c.state == "carried":
			continue
		if c.pos().distance_to(dog.global_position) > 40.0:
			remove_carry(c)

## The person being built (three frames: TownMain._physics_process calls _person_step), not yet among the people.
var building: StreetPerson = null
var building_id := ""

func _make_person(sp: Dictionary) -> void:
	_make_person_now(sp)
	_person_step()

## One stage of the person being built, timed as a build slice like the stream's (the crossing
## timer) and taken off this frame's building budget; when whole it joins the people.
func _person_step() -> void:
	if building == null:
		return
	if not is_instance_valid(building):
		building = null
		return
	var t0 := Time.get_ticks_usec()
	var c0 := TownStream.cpu_ns() if stream.log_slices else 0
	var st := building.stage
	var done := building.build_next()
	stream.spent_us += Time.get_ticks_usec() - t0     # this frame's building budget is spent on the person
	if stream.log_slices:
		stream.slice_us.append(Time.get_ticks_usec() - t0)
		stream.slice_cpu.append((TownStream.cpu_ns() - c0) / 1000)
		stream.slice_tag.append("person %s %d" % [str(building.role), st])
	if done:
		people.append(building)
		folk[building_id] = building
		building = null
		building_id = ""

func _make_person_now(sp: Dictionary) -> void:
	var route := []
	for k in (sp.route as Array).size():
		var nm := "%s_%d" % [sp.id, k]
		tw.nav_named[nm] = sp.route[k]
		route.append([nm, 1.2 if k % 2 == 0 else 0.0])
	var pe := StreetPerson.new()
	pe.name = sp.id
	pe.street = self
	pe.world = world
	pe.dog = dog
	pe.far_end = HOME_PEOPLE_FAR if data.home and data.section_at(sp.at) == 0 else PEOPLE_FAR
	pe.config(sp.role, sp.cols, route, sp.at, sp.yaw)
	pe.staged = true
	# a person hangs under its section's root: hidden with it in a funnel
	stream.sec_root[data.section_at(sp.at) if data.sectioned else 0].add_child(pe)
	building = pe
	building_id = sp.id

func _let_go(id: String) -> void:
	var pe: StreetPerson = folk[id]
	for c in pe.letters:
		if is_instance_valid(c) and c.state != "carried":
			remove_carry(c)
	people.erase(pe)
	folk.erase(id)
	pe.queue_free()

# ---------------------------------------------------------------- the measuring runs
func _place(p: Vector3, nxt: Vector3) -> void:
	var d := nxt - p
	dog.global_position = p + Vector3(0, 0.06, 0)
	dog.velocity = Vector3.ZERO
	if d.length() > 0.01:
		dog.heading = atan2(-d.x, -d.z)
		dog.rotation.y = dog.heading
		cam.cam_yaw = dog.heading
	cam.snap()

func _perf() -> Array:
	return [int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)),
		int(Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)),
		int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME)),
		int(Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0 * 10) / 10.0,
		int(Performance.get_monitor(Performance.RENDER_VIDEO_MEM_USED) / 1048576.0 * 10) / 10.0]

func _run(dt: float) -> void:
	if run_path.is_empty():
		run_path = data.run_path(2.0)
		if args.has("route"):
			# step 4: a route inside one section (route=north|south), samples every `step` metres
			run_path = data.section_path(0 if args["route"] == "north" else 1, float(args.get("step", "2")))
		dog.set_physics_process(false)
		hold = true
		run_k = int(args.get("k0", "0"))
		run_k1 = mini(int(args.get("k1", "100000")), run_path.size())
		_place(run_path[run_k], run_path[mini(run_k + 1, run_path.size() - 1)])
		if run_mode == "measure":
			stream.budget_us = 1 << 30
		return
	if run_mode == "measure":
		# the counters now are those of the frame drawn with the dog at run_k - 1
		if run_k > int(args.get("k0", "0")):
			var pf := _perf()
			var c := stream.counts()
			run_log.append([run_k - 1, pf[0], pf[1], pf[2], pf[3], pf[4], c.whole, c.shell, c.sky, c.bins])
		if run_k >= run_k1:
			_run_done()
			return
		if run_k % 10 == 0 and OS.has_feature("web"):
			JavaScriptBridge.eval("window.bbTownK = %d;" % run_k, true)
		_place(run_path[run_k], run_path[mini(run_k + 1, run_path.size() - 1)])
		stream.update(dog.global_position)
		run_k += 1
		return
	# real: sprint speed, normal budget, log every 2 m
	run_d += SPEED * dt
	var k := int(run_d / 2.0)
	if k >= run_path.size() - 1:
		_run_done()
		return
	var f := run_d / 2.0 - k
	_place(run_path[k].lerp(run_path[k + 1], f), run_path[k + 1])
	var us := stream.update(dog.global_position)
	run_peak["us"] = maxi(int(run_peak.get("us", 0)), us)
	if not stream.counts().here_whole:
		run_peak["not_whole_frames"] = int(run_peak.get("not_whole_frames", 0)) + 1
	if run_d >= run_next_mark:
		run_next_mark += 2.0
		var c := stream.counts()
		run_log.append([k, run_peak.get("us", 0), c.whole, c.shell, c.sky, c.jobs, c.here_whole,
			int(Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0 * 10) / 10.0])
		run_peak["us"] = 0

func _run_done() -> void:
	var out := {"mode": run_mode, "n": data.n, "seed": data.seed, "path_m": (run_path.size() - 1) * float(args.get("step", "2")), "step": float(args.get("step", "2")),
		"samples": run_log.size(), "stream": stream.stats(), "table_bytes": data.table_bytes(),
		"base_ms": tw.base_ms, "not_whole_frames": run_peak.get("not_whole_frames", 0),
		"objects": Performance.get_monitor(Performance.OBJECT_COUNT), "nodes": Performance.get_monitor(Performance.OBJECT_NODE_COUNT),
		"mem_static_mb": Performance.get_monitor(Performance.MEMORY_STATIC) / 1048576.0,
		"mem_peak_mb": Performance.get_monitor(Performance.MEMORY_STATIC_MAX) / 1048576.0, "log": run_log}
	run_mode = "done"
	var js := JSON.stringify(out)
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.bbTown = %s;" % js, true)
	else:
		print("TOWNRUN " + js)
		get_tree().quit()

## Headless proof of the second height: the dog is put at the foot of the ramp
## in the first lanes block and steered up it, then east along the garage roofs.
var climb_t := 0
var climb_top := 0.0
func _climb() -> void:
	stream.update(dog.global_position)
	var lane := Vector2i(-1, -1)
	for j in data.n:
		for i in data.n:
			if lane.x < 0 and data.kind(i, j) == "lanes":
				lane = Vector2i(i, j)
	var c := data.centre(lane.x, lane.y)
	if climb_t == 0:
		dog.global_position = c + Vector3(-9.0, 0.2, 15.0)
		hold = true
	climb_t += 1
	if not stream.settled() and climb_t < 2000 and climb_t < 30:
		return
	var p := dog.global_position - c
	if p.z > 6.0:
		dog.move_input = Vector3(0, 0, -1)        # up the ramp, north
	else:
		dog.move_input = Vector3(1, 0, 0)         # along the roofs, east
	dog.sprint_input = false
	climb_top = maxf(climb_top, p.y)
	if climb_t % 60 == 0 or climb_t > 900:
		print("CLIMB t=%d local=(%.1f, %.2f, %.1f) top=%.2f floor=%s" % [climb_t, p.x, p.y, p.z, climb_top, str(dog.is_on_floor())])
	if climb_t > 900:
		get_tree().quit()

## Meshes and triangles of one node and everything under it.
static func node_cost(n: Node) -> Array:
	var meshes := 0
	var tris := 0
	var all := n.find_children("*", "GeometryInstance3D", true, false)
	if n is GeometryInstance3D:
		all.append(n)
	for m in all:
		var mesh: Mesh = null
		var count := 1
		if m is MeshInstance3D:
			mesh = (m as MeshInstance3D).mesh
		elif m is MultiMeshInstance3D and (m as MultiMeshInstance3D).multimesh:
			mesh = (m as MultiMeshInstance3D).multimesh.mesh
			count = (m as MultiMeshInstance3D).multimesh.instance_count
		if mesh == null:
			continue
		meshes += 1
		for si in mesh.get_surface_count():
			var arr := mesh.surface_get_arrays(si)
			var ix = arr[Mesh.ARRAY_INDEX]
			tris += count * ((ix as PackedInt32Array).size() / 3 if ix != null and (ix as PackedInt32Array).size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3)
	return [meshes, tris]

func costs() -> Dictionary:
	var out := {"reactions": {}, "people": {}, "blocks": {}}
	for k in reactors:
		var kind: String = (k as String).split("_")[-1].rstrip("0123456789")
		var c := node_cost(reactors[k])
		out.reactions[kind] = c
	for pe in people:
		out.people[str(pe.role)] = node_cost(pe)
	for b in stream.blocks:
		if b.whole_ok:
			var parts := {}
			for ch in (b.whole as Node3D).get_children():
				if ch is MeshInstance3D:
					parts[str(ch.name)] = node_cost(ch)
				elif str(ch.name) == "Critters":
					parts["critters"] = node_cost(ch)
			out.blocks["%s_%d_%d" % [b.kind, b.i, b.j]] = parts
	out["dog"] = node_cost(dog)
	out["world"] = node_cost(tw)
	return out

## Triangles of everything shown, by owner (no culling: an upper bound of one pass).
func census() -> Dictionary:
	var out := {}
	for m in find_children("*", "MeshInstance3D", true, false):
		var mi := m as MeshInstance3D
		if not mi.is_visible_in_tree() or mi.mesh == null:
			continue
		var path_parts := str(mi.get_path()).split("/")
		var owner_name: String = path_parts[3] if path_parts.size() > 3 else str(mi.name)
		if owner_name.begins_with("B"):
			owner_name = owner_name.split("_")[2] if owner_name.split("_").size() > 2 else owner_name
		if owner_name.begins_with("Sky_"):
			owner_name = "skyline"
		var tris := 0
		for si in mi.mesh.get_surface_count():
			var arr := mi.mesh.surface_get_arrays(si)
			var ix = arr[Mesh.ARRAY_INDEX]
			tris += (ix as PackedInt32Array).size() / 3 if ix != null and (ix as PackedInt32Array).size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
		if not out.has(owner_name):
			out[owner_name] = [0, 0, 0]
		out[owner_name][0] += 1
		out[owner_name][1] += tris
		if mi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
			out[owner_name][2] += tris
	return out

# ---------------------------------------------------------------- pictures
func _bridge() -> void:
	Bridge.handle("town", func(_a): return {"stats": stream.stats(), "counts": stream.counts(), "perf": _perf(),
		"dog": Item._v(dog.global_position), "block": [stream.centre.x, stream.centre.y], "n": data.n, "labels": _map_labels()})
	Bridge.handle("view", func(a): return view(str(a)))
	# pictures: make every reaction within a radius of the dog react (as if the dog had done it)
	Bridge.handle("poke", func(a):
		var r := float(str(a)) if str(a) != "" else 12.0
		var n := 0
		for k in reactors:
			var re: StreetReactor = reactors[k]
			if re.dog_dist(re.anchor()) < r:
				re.poke()
				n += 1
		return {"poked": n, "stamps": stamp_log})
	Bridge.handle("mischief", func(_a): return {"reactors": reactors.size(), "people": people.map(func(p): return p.role),
		"heat": heat.snapshot(), "stamps": stamp_log})
	# measuring only (the budget table's breakdown): hide one group, read the counters next frame, show it again
	Bridge.handle("hide_group", func(a): return hide_group(str(a)))

## Measuring only: the nodes of one owner of the frame, for the budget's breakdown. "" shows everything again.
var _hidden: Array = []
func hide_group(g: String) -> Dictionary:
	for n in _hidden:
		if is_instance_valid(n):
			(n as Node3D).visible = true
	_hidden.clear()
	var want: Array = []
	match g:
		"corner":
			if home and home.corner:
				want.append(home.corner)
		"home":
			if home:
				for ch in home.get_children():
					if ch is Node3D and ch != home.corner:
						want.append(ch)
		"dog":
			want.append(dog)
		"people":
			for p in people:
				if p is Node3D:
					want.append(p)
		"reacts":
			for k in reactors:
				want.append(reactors[k])
		"base":
			for ch in tw.get_children():
				if ch is Node3D:
					want.append(ch)
		"south":
			if stream.sec_root.size() > 1:
				want.append(stream.sec_root[1])
		"sky":
			for key in stream.sky_chunks:
				want.append(stream.sky_chunks[key])
		"extras":
			var ex := get_node_or_null("Extras")
			if ex:
				want.append(ex)
	for n in want:
		if n is Node3D and (n as Node3D).visible:
			(n as Node3D).visible = false
			_hidden.append(n)
	return {"hidden": _hidden.size(), "group": g}

## HOME's top view: where each spot's name goes on the picture (pixels), for the sheet.
func _map_labels() -> Dictionary:
	if home == null or over_cam == null or not over_cam.current:
		return {}
	var out := {}
	var names := {"street": "the street", "green": "the green", "lane": "the back lane", "corner": "the old lady's (story)",
		"postman": "the postman's", "quiet": "the quiet house", "lockup": "the lock-up yard", "gardener": "the gardener's",
		"child": "the child's", "small": "three small fronts", "baker": "the baker's"}
	for k in HomeWorld.SPOTS:
		var r: Rect2 = HomeWorld.SPOTS[k]
		var c := data.home_xf() * Vector3(r.get_center().x, 0, r.get_center().y)
		var px := over_cam.unproject_position(c)
		out[names.get(k, k)] = [int(px.x), int(px.y)]
	for f in data.funnels:
		var px := over_cam.unproject_position(f.pts[0])
		out["the ARCH" if f.kind == "arch" else "the GAP"] = [int(px.x), int(px.y)]
	return out

## Named views for the contact sheet. The dog (and so the whole ring) goes there.
func view(nm: String) -> Dictionary:
	var parts := nm.split(":")
	var kind := parts[0]
	view_name = nm
	settle_frames = 0
	hold = true
	if over_cam:
		over_cam.current = false
		cam.current = true
	env.fog_enabled = kind != "map"
	ui.visible = kind != "map"
	for key in stream.sky_chunks:
		(stream.sky_chunks[key] as MeshInstance3D).visibility_range_end = 0.0 if kind == "map" else TownStream.SKY_FAR
	if kind == "h" and home:
		# HOME's views: h:name (home-local place and facing, the player's camera); h:map from straight above
		var hv: Dictionary = HOME_VIEWS.merged(extra_views)
		var key := parts[1] if parts.size() > 1 else "green_street"
		if key == "map":
			if over_cam == null:
				over_cam = Camera3D.new()
				add_child(over_cam)
				over_cam.far = 2500.0
				over_cam.near = 2.0
			over_cam.fov = 40.0
			var c := data.home_xf() * Vector3(14.0, 0, 3.5)
			over_cam.global_position = c + Vector3(0, 118.0, 0)
			over_cam.look_at(c, data.home_xf().basis * Vector3(0, 0, -1))
			over_cam.current = true
			ui.visible = false
			env.fog_enabled = false
			var dl := data.home_xf() * Vector3(-1.15, 0, 4.2)
			dog.global_position = dl + Vector3(0, 0.1, 0)
		elif hv.has(key):
			view_still = true
			var v: Array = hv[key]
			var p := data.home_xf() * Vector3(v[0], 0, v[1])
			var dw := data.home_xf().basis * Vector3(v[2], 0, v[3])
			dog.global_position = p + Vector3(0, 0.1, 0)
			dog.velocity = Vector3.ZERO
			dog.heading = atan2(-dw.x, -dw.z)
			dog.rotation.y = dog.heading
			cam.cam_yaw = dog.heading
			cam.user_pitch = float(v[4]) if v.size() > 4 else -0.12
			cam.idle_t = 0.0
			cam.snap()
			if key == "leaves" and reactors.has("home_leaves"):
				reactors["home_leaves"].call_deferred("poke")      # pictures: the heap bursting
		return {"ok": true, "view": nm}
	match kind:
		"map":
			if over_cam == null:
				over_cam = Camera3D.new()
				add_child(over_cam)
				over_cam.far = 2500.0
				over_cam.near = 2.0
			var span := data.n * TownData.CELL_W
			over_cam.fov = 50.0
			over_cam.global_position = Vector3(0, span * 0.78, data.n * TownData.CELL_D * 0.95)
			over_cam.look_at(Vector3(0, 0, data.n * 0.06 * TownData.CELL_D), Vector3.UP)
			over_cam.current = true
		"at":
			# at:x:z:yaw[:pitch]  (the dog stands at x, z; the camera behind it)
			var p := Vector3(float(parts[1]), 0, float(parts[2]))
			dog.global_position = p + Vector3(0, 0.1, 0)
			dog.velocity = Vector3.ZERO
			dog.heading = float(parts[3])
			dog.rotation.y = dog.heading
			cam.cam_yaw = dog.heading
			if parts.size() > 4:
				cam.user_pitch = float(parts[4])
			cam.snap()
		"train":
			# train: from a north street 26 m short of the viaduct, a train held going over it
			var tz := data.line_z() - TownData.LINE_HALF - 26.0
			var tx := data.road_x(1, data.cut - 1)
			if tw.train:
				tw.train.hold_at(tx + 22.0)
			var r := view("at:%f:%f:%f:0.25" % [tx, tz, PI])
			view_name = nm
			return r
		"runk":
			# runk:K  (the dog at sample K of the corner-to-corner run, facing along it)
			var rp := data.run_path(2.0)
			var k := clampi(int(parts[1]), 0, rp.size() - 2)
			var d := rp[k + 1] - rp[k]
			var r := view("at:%f:%f:%f" % [rp[k].x, rp[k].z, atan2(-d.x, -d.z)])
			view_name = nm
			return r
		"look":
			# look:x:z:tx:tz[:pitch]  (the dog at x, z facing the point tx, tz: the lighthouse, the tower)
			var d2 := Vector3(float(parts[3]) - float(parts[1]), 0, float(parts[4]) - float(parts[2]))
			var r := view("at:%s:%s:%f%s" % [parts[1], parts[2], atan2(-d2.x, -d2.z), (":" + parts[5]) if parts.size() > 5 else ""])
			view_name = nm
			return r
		"block":
			# block:i:j:dx:dz:yaw  (a point in block i,j, local offset)
			var c := data.centre(int(parts[1]), int(parts[2])) + Vector3(float(parts[3]), 0, float(parts[4]))
			var r := view("at:%f:%f:%s" % [c.x, c.z, parts[5]])
			view_name = nm
			return r
		_:
			# the contact sheet's named places (yaw 0 faces north, -PI/2 east)
			var n := data.n
			var E := data.east_edge()
			var places := {
				"start": [start_at, start_yaw],
				"homes": [Vector3(data.centre(0, 1).x - 8.0, 0, data.road_z(1) + 1.5), -PI * 0.5],
				"shops": [Vector3(data.centre(1, 1).x - 22.0, 0, data.road_z(2) - 1.0), -PI * 0.5],
				"market": [data.centre(n / 2, n / 2) + Vector3(0.0, 0, 13.0), 0.15],
				"harbour": [Vector3(data.centre(1, n - 1).x, 0, data.road_z(n) + 1.0), -PI * 0.5],
				"lanes": [data.centre(0, 3) + Vector3(-20.0, 0, 0.0), -PI * 0.5],
				"park": [data.centre(n - 1, 3) + Vector3(-1.0, 0, 12.0), 0.3],
				"edge": [Vector3(E - 9.0, 0, data.road_z(n / 2) + 1.0), -PI * 0.5],
				"gate": [tw.gate_at + Vector3(-3.0, 0, 12.0), 0.25],
				"join": [data.run_path(2.0)[3] + Vector3(4, 0, 4), -PI * 0.75],
			}
			# the funnels and the closed line (evening): the player's camera at each mouth, inside, the look back
			if data.sectioned:
				var z := data.line_z()
				var hw := TownData.LINE_HALF
				var fa: PackedVector3Array = data.funnels[0].pts
				var fg: PackedVector3Array = data.funnels[1].pts
				var ea := -PI * 0.5 if fa[3].x > fa[0].x else PI * 0.5
				places["arch_a"] = [Vector3(fa[0].x, 0, z - hw - 14.0), PI]
				places["arch_in"] = [Vector3(fa[0].x + signf(fa[3].x - fa[0].x) * 1.5, 0, z), ea]
				places["arch_mid"] = [Vector3((fa[0].x + fa[3].x) * 0.5, 0, z), ea]
				places["arch_b"] = [Vector3(fa[3].x, 0, z + 3.3), PI]          # in the opening: the camera inside looks out into the street
				places["arch_back"] = [Vector3(fa[3].x, 0, z + hw + 12.0), 0.0]
				places["gap_a"] = [Vector3(fg[0].x - 6.5, 0, z - hw - 1.3), -PI * 0.56]     # along the lanes' narrow pavement, the hole ahead on the right
				places["gap_in"] = [Vector3(fg[0].x + 0.6, 0, z + 1.9), -PI * 0.5]
				places["gap_b"] = [Vector3(fg[3].x, 0, z + 3.2), PI]
				places["gap_back"] = [Vector3(fg[3].x + 6.0, 0, z + hw + 1.2), PI * 0.437]     # along the shops' pavement, facing the hole
				places["line_a"] = [Vector3(data.road_x(1, data.cut - 1), 0, z - hw - 22.0), PI]
				places["line_b"] = [Vector3(data.road_x(data.n - 1, data.cut), 0, z + hw + 20.0), 0.0]
				places["line_w"] = [Vector3(data.west_edge() + 4.0, 0, z - hw - 1.3), -PI * 0.5]
				places["line_e"] = [Vector3(data.east_edge() - 5.0, 0, z + hw + 1.3), PI * 0.5]
				var ln := Vector2i(-1, -1)
				for i in data.n:
					if data.kind(i, data.cut - 1) == "lanes":
						ln = Vector2i(i, data.cut - 1)
				if ln.x >= 0:
					places["roof_line"] = [data.centre(ln.x, ln.y) + Vector3(-6.0, TownKinds.ROOF_TOP + 0.05, 5.5), PI]
			# the sample homes block (step 5), block-local spots in block (0, 0)
			var c00 := data.centre(0, 0)
			places["fine_door"] = [c00 + Vector3(-13.0, 0, -17.0), PI * 0.92]
			places["fine_row"] = [c00 + Vector3(-23.0, 0, -16.9), -PI * 0.42]
			places["fine_south"] = [c00 + Vector3(6.5, 0, 16.9), -PI * 0.1]
			places["fine_end"] = [c00 + Vector3(-25.3, 0, -10.5), -PI * 0.75]
			places["fine_back"] = [c00 + Vector3(-2.0, 0, -2.2), PI * 0.5]
			places["fine_hills"] = [c00 + Vector3(-6.0, 0, -17.2), 0.35]
			# the quay of the second-to-last harbour block, facing the lighthouse
			var lp: Vector3 = data.centre(n - 2, n - 1) + Vector3(-2.0, 0, 13.0)
			var ld: Vector3 = tw.lighthouse_at - lp
			places["lh"] = [lp, atan2(-ld.x, -ld.z)]
			var lane := Vector2i(0, 0)
			for j in n:
				for i in n:
					if data.kind(i, j) == "lanes" and lane == Vector2i(0, 0):
						lane = Vector2i(i, j)
			places["roof"] = [data.centre(lane.x, lane.y) + Vector3(-4.0, TownKinds.ROOF_TOP + 0.05, 5.0), -PI * 0.5]
			# the same roof, facing the clock tower across the town
			var rp: Vector3 = data.centre(lane.x, lane.y) + Vector3(8.0, TownKinds.ROOF_TOP + 0.05, 5.0)
			var rd: Vector3 = tw.tower_at - rp
			places["roof2"] = [rp, atan2(-rd.x, -rd.z)]
			if places.has(kind):
				var pl: Array = places[kind]
				var p: Vector3 = pl[0]
				dog.global_position = p + Vector3(0, 0.1, 0)
				dog.velocity = Vector3.ZERO
				dog.heading = pl[1]
				dog.rotation.y = dog.heading
				cam.cam_yaw = dog.heading
				cam.snap()
	return {"ok": true, "dog": Item._v(dog.global_position)}

# ---------------------------------------------------------------- the dog's shadow (as the street lane does it)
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
	blob.global_position = Vector3(p.x, 0.065, p.z)
	blob.rotation.y = dog.heading
	blob.scale = Vector3(0.75, 1, 1.25)
