extends "res://cast/cast_show4.gd"
## The CAST lane's fifth show (step 10, brief 116; sheets/cast-evening.png; not part of the
## game): HOME as the TOWN lane lays it (HomeWorld, without the town's reactions), worn with
## the WORLD lane's own evening and night (world_light.gd put on from outside, as the game
## does), the neighbours on their rounds (CastRounds), the friend markers (CastFriendMarks),
## the old lady at her table with her meal (CastMeal), the cat on its wall, a stand-in dog,
## the player's chase lens (2 m boom, pitch -9, FOV 58) turned to where the dog faces.
## bbQuery("cast5", name). It extends show 4: the face rows "tone<k>_v2_ev" / "_nt" (through
## bbQuery("cast4", ...), test/cast-faces.mjs) are show 4's rows in the WORLD lane's evening / night.

const SHOTS5 := ["street_ev", "hello_ev", "friends", "tut_1", "tut_2", "tut_3", "tut_4", "tut_5", "tut_6", "tut_chase",
	"plate", "street_nt", "worst"]
const TUT_K := {"tut_1": 0.06, "tut_2": 0.24, "tut_3": 0.36, "tut_4": 0.57, "tut_5": 0.79, "tut_6": 0.93, "tut_chase": 0.3}
const STEPS := {"old_lady": 3, "postman": 1, "child": 2, "gardener": 0, "baker": 1, "puppy": 2}

var home: Node3D
var light: Node
var rounds: CastRounds = null
var marks: CastFriendMarks = null
var meal: CastMeal = null
var cat: CastCat = null
var sdog: Node3D = null
var dog_ch := {"tail_wag": 0.6, "tail_rate": 2.5, "tail_height": 0.4}
var _lady: CastPerson = null      # the old lady of the "Tut tut" (for the frames that go on)
var focus: CastRig = null
var rim_light: DirectionalLight3D = null  # a STAND-IN for the WORLD lane's cast rim (its look puts one on layer 20)
var rim_part := ""         # while set, only this one is posed every frame (the page is slow); all for the last 12

func _ready() -> void:
	super._ready()
	# HOME instead of show 2's plain ground; show 2's sky dome is named for the WORLD lane's light
	for c in get_children():
		if c is MeshInstance3D and (c as MeshInstance3D).mesh is PlaneMesh:
			c.queue_free()
		elif c is MeshInstance3D and (c as MeshInstance3D).mesh is ArrayMesh and (c as MeshInstance3D).get_aabb().size.x > 1000.0:
			c.name = "SkyDome"
	home = HomeWorld.new()
	home.name = "Home"
	add_child(home)
	light = load("res://world/world_light.gd").new()
	add_child(light)
	Bridge.handle("cast5", func(a): return set_shot(str(a)))

func _clear() -> void:
	super._clear()
	rounds = null
	_lady = null
	focus = null
	marks = null
	meal = null
	cat = null
	sdog = null
	dog_ch = {"tail_wag": 0.6, "tail_rate": 2.5, "tail_height": 0.4}
	CastRig.rim_all(0.14)

## Keep the street between shots: the dog and the camera go, everyone else is settled again.
func _reuse() -> void:
	if sdog != null and is_instance_valid(sdog):
		sdog.queue_free()
		stage.remove_child(sdog)
	sdog = null
	dog = null
	focus = null
	for role in rounds.members:
		var f = rounds.members[role]
		if f.has_method("stop_act"):
			f.stop_act()
		if f.get("hello_step") != null:
			f.set("hello_step", "")
			f.set("_h_down", 0.0)

func _light(part: String) -> void:
	light.call("show", "home", self)
	light.call("pick", part)
	CastRig.rim_all({"evening": 0.2, "night": 0.35}.get(part, 0.06))
	rim_part = part
	if rim_light == null:
		rim_light = DirectionalLight3D.new()
		rim_light.name = "CastRimStandIn"
		rim_light.light_cull_mask = CastRig.CAST_LAYER
		rim_light.shadow_enabled = false
		rim_light.light_specular = 0.0
		add_child(rim_light)
	rim_light.light_color = Color(1.0, 0.86, 0.62)
	rim_light.light_energy = {"evening": 0.35, "night": 0.7}.get(part, 0.0)

## The stand-in rim comes from behind the figures toward the lens, a little from above.
func _aim_rim() -> void:
	if rim_light == null:
		return
	var f := -cam.global_transform.basis.z
	f.y = 0.0
	f = f.normalized()
	rim_light.global_transform = Transform3D(Basis.looking_at((-f + Vector3(0, -0.45, 0)).normalized(), Vector3.UP), Vector3.ZERO)

## The chase lens behind a dog at `at` facing `yaw` (the player's camera, as show 2's _chase).
func _chase_yaw(at: Vector3, yaw: float, boom := 2.0, pitch := -9.0) -> void:
	cam.fov = 58.0
	var p := deg_to_rad(pitch)
	var b := Basis(Vector3.UP, yaw) * Basis.from_euler(Vector3(p, 0, 0))
	cam.global_transform = Transform3D(b, at + Vector3(0, 0.48, 0) + Basis(Vector3.UP, yaw) * Vector3(0, sin(-p) * boom, cos(p) * boom))

func _street(part: String) -> void:
	rounds = CastRounds.new()
	rounds.manual = true
	rounds.part = part
	stage.add_child(rounds)
	rounds.populate(["old_lady", "postman", "child", "gardener", "baker", "puppy", "squirrel"])
	meal = CastMeal.new()
	stage.add_child(meal)
	meal.position = Vector3(0.24, 0.742, -6.1)
	meal.on_day_part(part, 0.0)
	rounds.meal = meal
	for role in rounds.members:
		var f: CastRig = rounds.members[role]
		f.process_mode = Node.PROCESS_MODE_DISABLED
		f.set_shadow("real")
		figs.append(f)
	rounds.process_mode = Node.PROCESS_MODE_DISABLED
	cat = CastCat.new(1)
	stage.add_child(cat)
	cat.scale = Vector3.ONE * 1.3
	cat.position = Vector3(4.65, 1.25, -3.2) if part != "night" else Vector3(1.95, 0.95, -6.3)
	cat.rotation.y = 2.6
	cat.set_pose("loaf")
	cat.set_trust(1)
	cat.set_shadow("blob")
	cat.process_mode = Node.PROCESS_MODE_DISABLED
	figs.append(cat)
	marks = CastFriendMarks.new()
	stage.add_child(marks)
	marks.cam = cam
	for role in rounds.members:
		marks.watch(rounds.members[role])
	for role in STEPS:
		if rounds.members.has(role):
			marks.set_step(rounds.members[role], STEPS[role], true)
	marks.watch(cat)
	marks.set_step(cat, 1, true)

func _the_dog(at: Vector3, yaw: float) -> void:
	sdog = _sdog(at, yaw)
	if marks != null:
		marks.dog = sdog

func _step(n: int) -> void:
	for i in n:
		if rounds != null:
			rounds.tick(DT)
		if dog != null:
			dog.set_channels(dog_ch)
			dog.animate(DT, 0.0, 0.7, false, false, false)
		for f in figs:
			(f as CastRig).t += DT
			if focus == null or f == focus or i >= n - 12:
				(f as CastRig).pose_frame(DT)
		for g in ["cast_puff", "cast_ball"]:
			for nd in get_tree().get_nodes_in_group(g):
				nd._process(DT)
	for f in figs:
		(f as CastRig).shadow_by_distance()
		(f as CastRig)._flush()
	if marks != null:
		marks.tick(0.5)
	for g in ["cast_puff", "cast_ball"]:
		for nd in get_tree().get_nodes_in_group(g):
			nd.process_mode = Node.PROCESS_MODE_DISABLED

func set_shot(name: String) -> Dictionary:
	if name.begins_with("tone") and (name.ends_with("_ev") or name.ends_with("_nt")):
		var part := "evening" if name.ends_with("_ev") else "night"
		var r: Dictionary = super.set_shot(name.substr(0, name.length() - 3))
		_light(part)
		if home != null:
			home.visible = false      # show 4's own porch and wall, the WORLD lane's light on them
		_step(2)
		_aim_rim()
		r["shot"] = name
		r["light_part"] = part
		return r
	if home != null:
		home.visible = true
	if not (name in SHOTS5):
		return super.set_shot(name)
	# the page draws about one frame a second: the "Tut tut" goes ON from the frame before (no
	# rebuild), and the street shots keep the street they share (everyone settled again)
	if TUT_K.has(name) and TUT_K.has(shot) and name != "tut_chase" and shot != "tut_chase" and float(TUT_K[name]) > float(TUT_K[shot]) and _lady != null and is_instance_valid(_lady):
		_step(int((float(TUT_K[name]) - float(TUT_K[shot])) * 240.0))
		shot = name
		_cam(Vector3(1.75, 1.1, -1.75), Vector3(-1.15, 1.08, -3.2), 54.0)
		_aim_rim()
		return {"ok": true, "shot": name, "k": TUT_K[name], "went_on": true,
			"bubble": str(_lady.bubble.get("text")) if _lady.bubble != null and _lady.bubble.visible else ""}
	var keep := rounds != null and is_instance_valid(rounds) and name in ["street_ev", "street_nt", "worst", "hello_ev", "plate"] and shot in ["street_ev", "street_nt", "worst", "hello_ev", "plate"]
	if not keep:
		_clear()
	else:
		_reuse()
	shot = name
	var out := {"ok": true, "shot": name}
	match name:
		"street_ev", "street_nt", "worst":
			var part := "night" if name == "street_nt" else "evening"
			_light(part)
			if not keep:
				_street(part)
			else:
				rounds.settle(part)
				meal.on_day_part(part, 0.0)
				cat.position = Vector3(4.65, 1.25, -3.2) if part != "night" else Vector3(1.95, 0.95, -6.3)
			if name == "worst":
				# low in the road among the catch game, looking west into the evening sun (backlit faces)
				_the_dog(Vector3(5.6, -0.12, 7.6), PI * 0.5)
				_step(70)
				_cam(Vector3(5.2, 0.45, 7.9), Vector3(2.4, 1.2, 6.3), 58.0)
			elif name == "street_nt":
				# on the pavement at night, the postman's front ahead: him on his step, the rest indoors
				_the_dog(Vector3(13.2, 0, 4.4), -0.55)
				_step(50)
				_chase_yaw(Vector3(13.2, 0, 4.4), -0.55)
			else:
				# coming along the pavement toward her gate and the old lady's front: the cat on its wall
				# and the cottage to the right, the catch game in the road, the gardener over the road
				_the_dog(Vector3(11.0, 0, 4.75), 1.27)
				_step(70)
				_chase_yaw(Vector3(11.0, 0, 4.75), 1.27)
		"hello_ev":
			_light("evening")
			if not keep:
				_street("evening")
			else:
				rounds.settle("evening")
			var ch: CastPerson = rounds.members["child"]
			_the_dog(ch.position + Vector3(0.9, 0, 0.05), PI * 0.5)
			rounds.members["child"].call("on_dog_hello", sdog)
			focus = ch
			_step(110)
			# the chase lens put the dog's body in front of the kneeling child: from her side instead,
			# as the DOG lane's two-shot frames a hello
			_cam(sdog.position + Vector3(0.5, 1.0, 2.3), (sdog.position + ch.position) * 0.5 + Vector3(0, 0.55, 0), 54.0)
		"friends":
			_light("evening")
			_the_dog(Vector3(5.0, -0.12, 5.6), 0.0)
			marks = CastFriendMarks.new()
			stage.add_child(marks)
			marks.cam = cam
			marks.dog = sdog
			var roles := ["old_lady", "postman", "child", "gardener", "baker"]
			for i in roles.size():
				for lv in [1, 3]:
					var x := 0.6 + i * 2.2 + (0.0 if lv == 1 else 0.85)
					var p := _res(roles[i], Vector3(x, -0.12, 8.2), Vector3(x, 0, 3.0))
					p.react_near = false
					marks.watch(p)
					marks.set_step(p, lv, true)
			_step(40)
			_cam(Vector3(5.4, 1.45, 1.6), Vector3(5.4, 0.9, 8.2), 58.0)
		"tut_1", "tut_2", "tut_3", "tut_4", "tut_5", "tut_6", "tut_chase":
			_light("evening")
			# only the two of them (the page builds a figure in seconds; the street's others are off this frame)
			var lady: CastPerson = _res("old_lady", Vector3(-1.15, 0.13, -3.72), PI)
			_lady = lady
			lady.react_near = false
			lady.set_pose("stand")
			lady.set_channels({})
			lady.set_knitting(false)
			marks = CastFriendMarks.new()
			stage.add_child(marks)
			marks.cam = cam
			marks.watch(lady)
			marks.set_step(lady, 2, true)
			_the_dog(Vector3(-1.15, 0, -2.45), 0.0)
			marks.dog = sdog
			dog_ch = {"ear_l": -1.0, "ear_r": -1.0, "tail_height": -0.8, "tail_wag": 0.1, "tail_rate": 1.0, "brow": -1.0}
			focus = lady
			_step(20)
			lady.perform("tut_tut")
			_step(int(float(TUT_K[name]) * 240.0))
			if name == "tut_chase":
				_chase_yaw(sdog.position, 0.0)
			else:
				# the two-shot (as the DOG lane frames one: both in, from the side, a little low)
				_cam(Vector3(1.75, 1.1, -1.75), Vector3(-1.15, 1.08, -3.2), 54.0)
			out["k"] = TUT_K[name]
			out["bubble"] = str(lady.bubble.get("text")) if lady.bubble != null and lady.bubble.visible else ""
		"plate":
			_light("evening")
			if not keep:
				_street("evening")
			else:
				rounds.settle("evening")
				meal.on_day_part("evening", 0.0)
			meal.take()
			var lady2: CastPerson = rounds.members["old_lady"]
			lady2.stop_act()
			_the_dog(Vector3(2.55, 0.56, -6.3), PI * 0.5)
			focus = lady2
			_step(30)
			lady2.perform("gasp")
			_step(50)
			# from the passage, into her window past the dog on the butt: her, her table, the empty plate
			_cam(Vector3(3.9, 1.5, -5.55), Vector3(0.0, 0.85, -6.2), 50.0)
			out["meal_full"] = meal.is_full()
	_aim_rim()
	return out

func info() -> Dictionary:
	var o := super.info()
	o["marks"] = marks.shown_count() if marks != null else 0
	return o

## Headless check: `-- --cycle5` sets every shot in turn and prints its answer and counts.
var _cyc5 := -1
func _process(dt: float) -> void:
	if _cyc5 == -1:
		_cyc5 = 0 if "--cycle5" in OS.get_cmdline_user_args() else -2
	if _cyc5 < 0:
		super._process(dt)
		return
	if Engine.get_process_frames() % 3 == 0:
		if _cyc5 >= SHOTS5.size():
			print("CYCLE DONE")
			get_tree().quit()
			return
		var r := set_shot(SHOTS5[_cyc5])
		print("SHOT ", SHOTS5[_cyc5], " ", JSON.stringify(r), " ", JSON.stringify(info()).left(160))
		_cyc5 += 1
