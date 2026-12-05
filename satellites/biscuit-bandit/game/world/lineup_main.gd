extends Node3D
## "Meet the neighbours" (WORLD lane, step 8): a short garden lane where the owner walks the dog past
## the CAST lane's cat, its five residents and the scruffy dog next door, and watches each answer her.
## Nobody has a brain here beyond this file's few lines: each turns to look at her as she comes, and
## answers once when she is close (the cat rubs and purrs, the old lady bends and pats her, the child
## bounces, the postman glances nervously, the gardener waves, the shopkeeper shakes his head, the
## scruffy dog wags and play-bows). A bark near them gets a second answer (a laugh, a tut, a startle,
## the cat's arch, the scruffy dog's bark back). Roles only: nobody has a name.
## The dog, its camera and the controls are the DOG lane's, used as they stand; the cast is the CAST
## lane's (`CastResidents`, `CastCat`, `CastDog` "scruffy"), used through its contract; sounds through sfx.

const CamScript := preload("res://scripts/follow_cam.gd")
const UiScript := preload("res://scripts/ui.gd")
const SfxScript := preload("res://scripts/sfx.gd")

const START := Vector3(0.0, 0.02, 2.2)
const START_YAW := 0.0               # facing -z, down the lane: the cat ahead on the left, the child beyond
const NEAR := 2.6                    # metres: an answer
const SEE := 7.0                     # metres: they look at her
## who stands where: [role, x, z] and, if given, the way they face (yaw; local -Z is their front).
## Left of the lane is -x. Step 9 (STEP8-LOOK 2: "the place is about faces"): she starts BETWEEN the
## old lady (a metre off her left shoulder, 1.8 m from the lens of the world's three-quarter start view)
## and the postman (ahead on her right), each turned toward the point between her and the lens, so at
## second one a face is 40 pixels tall or more at 844 x 390; the rest of the lane leads on ahead of her.
const LINE := [
	["old_lady", -0.5, 2.55, -2.135],
	["postman", 0.6, 0.1, 3.093],
	["cat", -1.35, -1.6],
	["child", 1.45, -4.6],
	["puppy", 1.0, -3.7],
	["gardener", -1.55, -8.4],
	["shopkeeper", 1.6, -12.2],
	["scruffy", -1.3, -16.0],
]
const BENCH_Z := 1.9                 # her bench, behind the old lady
const POTS_Z := -7.6                 # the gardener's flower pots
const FAR := 3.0                     # metres: the cast's own line, farther than this a person is set_far
## Step 9 (the owner, 5 Dec: "give it more like the extras ... people more realistic"): the CAST lane's
## eight passers-by walk the lane's two lawns, down one side and back up the other, and stop at the
## cottage windows over the walls. One draw call for all eight (and one for their soft shadows).
const EXTRA_PATH := [Vector3(1.95, 0, -22.0), Vector3(1.95, 0, 3.4), Vector3(-1.95, 0, 3.4), Vector3(-1.95, 0, -22.0)]
const EXTRA_WINDOWS := [[Vector3(-1.95, 0, -6.0), Vector3(-7.18, 2.5, -6.4)], [Vector3(1.95, 0, -14.0), Vector3(7.18, 2.5, -14.4)],
	[Vector3(-1.95, 0, -18.0), Vector3(-7.18, 2.5, -18.0)]]
const LANE_Z := Vector2(-29.0, 4.0)
const SAY := {"cat": "the cat", "child": "the child", "old_lady": "the old lady", "postman": "the postman",
	"gardener": "the gardener", "shopkeeper": "the shopkeeper", "scruffy": "the scruffy dog next door",
	"puppy": "the child's puppy"}

var room: Node3D
var dog: Dog
var cam: Camera3D
var ui: CanvasLayer
var sfx: Node
var env: Environment
var sun: DirectionalLight3D
var who := []                        # [{role, node, home, near, cd, answers, said}]
var game_t := 0.0
var answers := 0
var caption: Label3D
var extras: Node3D

func _ready() -> void:
	InputSetup.ensure()
	_env()
	room = LineupRoom.new()
	room.name = "Lane"
	add_child(room)
	sfx = SfxScript.new()
	add_child(sfx)
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = room
	add_child(dog)
	dog.global_position = START
	dog.heading = START_YAW
	_line()
	cam = CamScript.new()
	cam.name = "FollowCam"
	cam.dog = dog
	cam.room = room
	add_child(cam)
	cam.cam_yaw = START_YAW - 0.12
	cam.user_pitch = -0.1
	cam.idle_t = -1.0
	cam.snap()
	cam.current = true
	ui = UiScript.new()
	add_child(ui)
	ui.pressed.connect(_on_ui)
	ui.orbit.connect(func(dx, dy): cam.orbit(dx, dy))
	dog.sound.connect(func(n): sfx.play(n))
	dog.barked.connect(_on_bark)
	_bridge()

func _env() -> void:
	var we := WorldEnvironment.new()
	env = Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.6, 0.74, 0.88)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.8, 0.8, 0.78)
	env.ambient_light_energy = 0.42
	env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	env.fog_enabled = true
	env.fog_light_color = Color(0.66, 0.76, 0.88)
	env.fog_density = 0.012
	we.environment = env
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, 150, 0)   # from behind the player's left shoulder: faces lit
	sun.light_energy = 0.72
	sun.light_color = Color(1.0, 0.95, 0.86)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.65
	sun.directional_shadow_max_distance = 16.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)

func _line() -> void:
	for e in LINE:
		var role: String = e[0]
		var n: Node3D
		if role == "cat":
			n = CastCat.new(1)
			n.set_pose("sit")
			n.set_mood("calm")
		elif role == "scruffy" or role == "puppy":
			# the CAST lane's cheap dogs (kinds as data): the dog next door (1,824 triangles; the old one
			# wore the dog's own 8,103) and the child's puppy (1,568)
			n = CastDog.new(role)
		else:
			n = CastResidents.make(role)
		n.name = role
		add_child(n)
		var home := Vector3(e[1], 0.0, e[2])
		n.global_position = home
		# facing the lane, a little toward where she comes from (or as the line says)
		n.rotation.y = float(e[3]) if e.size() > 3 else (-PI * 0.5 - 0.35 if home.x < 0.0 else PI * 0.5 + 0.35)
		if n.has_method("set_shadow"):
			n.set_shadow("blob")
		who.append({"role": role, "node": n, "home": home, "near": false, "cd": 0.0, "answers": 0, "barks": 0})
	extras = CastExtras.new()
	extras.name = "Extras"
	extras.call("setup", EXTRA_PATH, EXTRA_WINDOWS, 8)
	add_child(extras)
	caption = Label3D.new()
	caption.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	caption.font_size = 40
	caption.pixel_size = 0.004
	caption.outline_size = 10
	caption.modulate = Color(1, 0.97, 0.9)
	caption.outline_modulate = Color(0.1, 0.08, 0.06, 0.8)
	caption.no_depth_test = true
	caption.visible = false
	add_child(caption)

func _on_ui(id: String) -> void:
	match id:
		"grab": dog.act()
		"jump": dog.jump()
		"bark": dog.bark()
		"sit": dog.toggle_sit()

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
	dog.walk_input = Input.is_action_pressed("walk")
	if ui.run_on and v.length() < 0.05 and dog.ground_speed < 0.2:
		ui.run_on = false
	var rs := Input.get_vector("cam_left", "cam_right", "cam_up", "cam_down")
	if rs.length() > 0.1:
		cam.orbit(-rs.x * 2.2 * dt, -rs.y * 1.6 * dt)
	cam.portrait = get_viewport().get_visible_rect().size.y > get_viewport().get_visible_rect().size.x

func _process(dt: float) -> void:
	var head: Vector3 = dog.global_position + Vector3(0, 0.5, 0)
	var nearest = null
	var nd := 99.0
	for e in who:
		var n: Node3D = e["node"]
		var d: float = Vector2(n.global_position.x - dog.global_position.x, n.global_position.z - dog.global_position.z).length()
		e["cd"] = maxf(0.0, float(e["cd"]) - dt)
		if d < nd:
			nd = d
			nearest = e
		# near ones in full, far ones cheap (the cast's own rule: a soft round shadow, posed every third frame)
		var far := d > FAR
		if n.has_method("set_far") and bool(n.get_meta("far", true)) != far:
			n.set_far(far)
			n.set_meta("far", far)
		if e["role"] == "scruffy" or e["role"] == "puppy":
			_scruffy(e, d, dt)
		elif d < SEE:
			n.set_channels({"look": head})
		else:
			n.set_channels({})
		var was: bool = e["near"]
		e["near"] = d < NEAR
		if e["near"] and not was and float(e["cd"]) <= 0.0:
			_answer(e)
	# who is this: a small caption over the nearest within reach of a look
	if nearest != null and nd < 4.5:
		var n2: Node3D = nearest["node"]
		caption.text = SAY[nearest["role"]]
		caption.global_position = n2.global_position + Vector3(0, _top(nearest["role"]) + 0.28, 0)
		caption.visible = true
	else:
		caption.visible = false

func _top(role: String) -> float:
	match role:
		"cat": return 0.45
		"scruffy": return 0.6
		"puppy": return 0.4
		"child": return 1.15
		"old_lady": return 1.55
	return 1.85

func _scruffy(e: Dictionary, d: float, _dt: float) -> void:
	var b: Node3D = e["node"]
	var pleased := clampf(1.2 - d / 5.0, 0.0, 1.0)
	var ch := {"tail_wag": pleased, "tail_up": 0.2 + 0.6 * pleased, "ear_l": 0.5 if d < SEE else 0.0,
		"ear_r": 0.5 if d < SEE else 0.0, "tongue": pleased * 0.7, "mouth": pleased * 0.4}
	if d < SEE:
		ch["look"] = dog.global_position + Vector3(0, 0.4, 0)
	b.set_channels(ch)
	var sit := d > NEAR + 1.0
	if str(b.get_meta("pose", "")) != ("sit" if sit else "stand"):
		b.set_pose("sit" if sit else "stand")
		b.set_meta("pose", "sit" if sit else "stand")

## The first answer when she comes close (again after a rest of six seconds out of reach).
func _answer(e: Dictionary) -> void:
	var n: Node3D = e["node"]
	var at: Vector3 = dog.global_position + Vector3(0, 0.45, 0)
	e["answers"] = int(e["answers"]) + 1
	e["cd"] = 6.0
	answers += 1
	var mouth: Vector3 = n.global_position + Vector3(0, _top(e["role"]) - 0.12, 0)
	match e["role"]:
		"cat":
			n.set_mood("friendly")
			n.act("rub")
			sfx.play_at("purr", mouth, -2.0)
		"old_lady":
			n.act("pat", 0.0, at)
			sfx.play_at("ooh", mouth)
		"child":
			n.set_mood("happy")
			n.act("bounce")
			sfx.play_at("laugh", mouth, -1.0)
		"postman":
			n.act("glance")
			sfx.play_at("oh", mouth)
		"gardener":
			n.act("wave")
			sfx.play_at("hm", mouth)
		"shopkeeper":
			n.act("shake_head")
			sfx.play_at("hm", mouth, -2.0)
		"scruffy":
			n.act("bow")
			sfx.play_at("yip", mouth, -3.0)
		"puppy":
			n.act("bounce")
			sfx.play_at("yip", mouth, -1.0)
	if dog.has_method("hear_person") and not (e["role"] in ["cat", "scruffy", "puppy"]):
		dog.hear_person(mouth)

## A bark near them: the second answer.
func _on_bark(pos: Vector3, radius: float, _muffled: bool) -> void:
	for e in who:
		var n: Node3D = e["node"]
		var d: float = n.global_position.distance_to(pos)
		if d > minf(radius, 6.0):
			continue
		e["barks"] = int(e["barks"]) + 1
		answers += 1
		var mouth: Vector3 = n.global_position + Vector3(0, _top(e["role"]) - 0.12, 0)
		match e["role"]:
			"cat":
				n.act("arch")
				sfx.play_at("hiss", mouth, -4.0)
			"old_lady":
				n.act("laugh")
				sfx.play_at("laugh", mouth)
			"child":
				n.act("laugh")
				sfx.play_at("laugh", mouth)
			"postman":
				n.act("startle")
				sfx.play_at("oh", mouth)
			"gardener":
				n.act("point", 0.0, dog.global_position)
				sfx.play_at("hey", mouth, -2.0)
			"shopkeeper":
				n.act("tut")
				sfx.play_at("tut", mouth)
			"scruffy", "puppy":
				n.act("yap")
				sfx.play_at("bark", mouth, -4.0)

func state() -> Dictionary:
	var ws := []
	for e in who:
		var n: Node3D = e["node"]
		ws.append({"role": e["role"], "answers": e["answers"], "barks": e["barks"],
			"acting": n.acting() if n.has_method("acting") else "", "d": snappedf(n.global_position.distance_to(dog.global_position), 0.01)})
	return {"t": snappedf(game_t, 0.01), "dog": dog.snapshot(), "ui": ui.snapshot(), "cam": cam.snapshot(),
		"answers": answers, "who": ws, "place": "lineup"}

## The faces as the player sees them: each person's head from crown to chin in pixels on the active
## camera, its centre, and whether it is on the screen (step 9's rule: at second one, one face is 40 px
## tall or more at 844 x 390). The cat's and the dog's heads are given as a 0.14 m ball.
func faces() -> Array:
	var c := get_viewport().get_camera_3d()
	var vp := get_viewport().get_visible_rect().size
	var out := []
	if c == null:
		return out
	for e in who:
		var n: Node3D = e["node"]
		var hb := Transform3D(Basis(), n.global_position + Vector3(0, _top(e["role"]) - 0.12, 0))
		var hr := 0.07
		if n.has_method("bone_global") and "hr" in n:
			hb = n.global_transform * n.bone_global("head")     # the bone in the figure's frame
			hr = float(n.get("hr"))
		var up := hb.basis.y.normalized() * hr
		var a := hb.origin + up
		var b := hb.origin - up
		if c.is_position_behind(a) or c.is_position_behind(b):
			out.append({"role": e["role"], "px": 0, "on": false})
			continue
		var sa := c.unproject_position(a)
		var sb := c.unproject_position(b)
		var mid := (sa + sb) * 0.5
		out.append({"role": e["role"], "px": snappedf(sa.distance_to(sb) * 390.0 / vp.y, 0.1),
			"at": [snappedf(mid.x / vp.x, 0.01), snappedf(mid.y / vp.y, 0.01)],
			"on": mid.x >= 0 and mid.y >= 0 and mid.x <= vp.x and mid.y <= vp.y,
			"m": snappedf(c.global_position.distance_to(hb.origin), 0.01)})
	return out

func _bridge() -> void:
	Bridge.handle("state", func(_a): return state())
	Bridge.handle("lineup_faces", func(_a): return faces())
	# pictures: put the dog down at z (on the lane's middle) facing down the lane, the camera behind
	Bridge.handle("lineup_at", func(a):
		var z := float(a) if (a is float or a is int) else 2.2
		dog.global_position = Vector3(0.0, 0.02, z)
		dog.velocity = Vector3.ZERO
		dog.heading = START_YAW
		cam.cam_yaw = START_YAW - 0.12
		cam.idle_t = 0.0
		cam.snap()
		return {"ok": true, "z": z})


## The lane: a pale path between two lawns, a low hedge on each side with a garden wall behind, a
## few trees and cottage fronts to close the view, a bench. Answers the few questions the dog and
## the camera ask of a room (no cover, no bed, no door gap).
class LineupRoom extends Node3D:
	var gap_mid := Vector3(1000, 0, 1000)
	var gap_dir := Vector3(1, 0, 0)
	var gap_width := 9.0
	var table_top_mat: StandardMaterial3D = null
	var snag_posts: Array[Vector2] = []

	func in_cover(_p: Vector3) -> bool:
		return false

	func on_bed(_p: Vector3) -> bool:
		return false

	func room_of(_p: Vector3) -> String:
		return "lane"

	func _ready() -> void:
		var z0 := -31.0
		var z1 := 6.0
		var zc := (z0 + z1) * 0.5
		var zl := z1 - z0
		# ground: one solid floor, the path and the lawns as thin coloured slabs on it
		Mk.solid(self, Vector3(14.0, 0.2, zl), Vector3(0, -0.1, zc), Color(0.3, 0.44, 0.24), "Floor")
		# the path is mid stone, not cream: a pale path in the sun burned to white (step 8's first picture)
		Mk.box(self, Vector3(1.7, 0.02, zl), Vector3(0, 0.005, zc), Color(0.56, 0.5, 0.42))
		var rng := RandomNumberGenerator.new()
		rng.seed = 11
		var z := z1 - 0.6
		while z > z0 + 0.5:
			# stepping-stone edges on the path, no two the same
			Mk.box(self, Vector3(rng.randf_range(0.3, 0.55), 0.025, 0.05), Vector3(rng.randf_range(-0.55, 0.55), 0.012, z), Color(0.46, 0.41, 0.35))
			z -= rng.randf_range(0.7, 1.1)
		for side in [-1.0, 1.0]:
			# a low clipped hedge, then a brick garden wall with a cap
			Mk.solid(self, Vector3(0.7, 0.55, zl), Vector3(side * 3.0, 0.275, zc), Color(0.25, 0.42, 0.22), "Hedge")
			Mk.solid(self, Vector3(0.3, 1.5, zl), Vector3(side * 4.6, 0.75, zc), Color(0.62, 0.36, 0.28), "Wall")
			Mk.box(self, Vector3(0.4, 0.08, zl), Vector3(side * 4.6, 1.54, zc), Color(0.82, 0.78, 0.7))
			# cottage fronts behind the walls: a colour each, a door, two windows, a roof
			var cols := [Color(0.93, 0.83, 0.62), Color(0.72, 0.84, 0.86), Color(0.94, 0.72, 0.68), Color(0.8, 0.86, 0.7)]
			var i := 0
			var hz := z1 - 4.0
			while hz > z0 + 3.0:
				var c: Color = cols[(i + (1 if side > 0.0 else 0)) % cols.size()]
				Mk.box(self, Vector3(0.4, 4.2, 7.6), Vector3(side * 7.4, 2.1, hz), c)
				Mk.box(self, Vector3(3.0, 0.3, 8.0), Vector3(side * 8.6, 4.5, hz), Color(0.42, 0.26, 0.22))
				Mk.box(self, Vector3(0.06, 1.9, 0.95), Vector3(side * 7.18, 0.95, hz - 1.6), Color(0.2, 0.32, 0.5) if i % 2 == 0 else Color(0.5, 0.2, 0.2))
				for wz in [0.6, 2.4]:
					Mk.box(self, Vector3(0.06, 0.9, 1.0), Vector3(side * 7.18, 2.5, hz + wz - 0.4), Color(0.26, 0.36, 0.48))
					Mk.box(self, Vector3(0.08, 0.95, 0.08), Vector3(side * 7.16, 2.5, hz + wz - 0.4), Color(0.92, 0.9, 0.86))
				i += 1
				hz -= 8.0
		# trees between the walls and the houses, round heads on brown trunks
		for p in [Vector3(-5.8, 0, -4.0), Vector3(5.8, 0, -11.0), Vector3(-5.8, 0, -19.0), Vector3(5.8, 0, -26.0)]:
			Mk.cyl(self, 0.14, 2.2, p + Vector3(0, 1.1, 0), Color(0.42, 0.3, 0.2), "", -1.0, 8)
			Mk.sphere(self, 1.25, p + Vector3(0, 2.9, 0), Color(0.3, 0.5, 0.26), "", Vector3(1.0, 0.9, 1.0))
		# the lane's far end: a green gate between two pillars
		Mk.solid(self, Vector3(9.0, 1.5, 0.3), Vector3(0, 0.75, z0 + 0.2), Color(0.62, 0.36, 0.28), "End")
		Mk.box(self, Vector3(1.6, 1.2, 0.08), Vector3(0, 0.62, z0 + 0.4), Color(0.25, 0.45, 0.3))
		Mk.solid(self, Vector3(9.0, 1.5, 0.3), Vector3(0, 0.75, z1), Color(0.62, 0.36, 0.28), "Back")
		# a bench by the old lady, flowers in pots by the gardener
		Mk.box(self, Vector3(0.45, 0.06, 1.4), Vector3(-2.25, 0.42, BENCH_Z), Color(0.55, 0.38, 0.22))
		Mk.box(self, Vector3(0.06, 0.4, 1.4), Vector3(-2.45, 0.66, BENCH_Z), Color(0.55, 0.38, 0.22))
		for k in range(4):
			var pz := POTS_Z - 0.45 * k
			Mk.cyl(self, 0.16, 0.26, Vector3(-2.2, 0.13, pz), Color(0.72, 0.4, 0.26), "", 0.2, 8)
			Mk.sphere(self, 0.18, Vector3(-2.2, 0.36, pz), [Color(0.9, 0.3, 0.4), Color(0.96, 0.8, 0.3), Color(0.6, 0.45, 0.85), Color(0.95, 0.95, 0.9)][k])
		Mk.merge_meshes(self)
