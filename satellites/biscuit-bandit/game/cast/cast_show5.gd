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

var _night_lights: Array = []
func _clear() -> void:
	super._clear()
	for l in _night_lights:
		if is_instance_valid(l):
			l.queue_free()
	_night_lights = []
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

var world_rim := false
func _light(part: String) -> void:
	if part != "night":
		for l in _night_lights:
			if is_instance_valid(l):
				l.queue_free()
		_night_lights = []
	# the WORLD lane's step 10 light has a FULL look (the game's default: lamps, glowing windows, the moon,
	# its own rim on the cast's layer 20); step 9's light has none and ignores the set
	if light.get("full") != null:
		light.set("full", true)
	light.call("show", "home", self)
	light.call("pick", part)
	CastRig.rim_all({"evening": 0.2, "night": 0.35}.get(part, 0.06))
	rim_part = part
	world_rim = light.get("_rim_cast") != null
	if rim_light == null:
		rim_light = DirectionalLight3D.new()
		rim_light.name = "CastRimStandIn"
		rim_light.light_cull_mask = CastRig.CAST_LAYER
		rim_light.shadow_enabled = false
		rim_light.light_specular = 0.0
		add_child(rim_light)
	rim_light.light_color = Color(1.0, 0.86, 0.62)
	# the stand-in only where the WORLD lane's light brings no rim of its own for the cast
	rim_light.light_energy = 0.0 if world_rim else {"evening": 0.35, "night": 0.7}.get(part, 0.0)

## The CAST FILL asked of the WORLD lane (a stand-in): like the WORLD's own fill on the dog (`_dog_light`,
## DOG_LAYER, travelling along the lens's view, down 0.55, right 0.3), on the cast's layer only.
var cast_fill: DirectionalLight3D = null
const CAST_FILL_COLOR := Color(1.0, 0.86, 0.72)
func _cast_fill(energy: float) -> void:
	if cast_fill == null:
		cast_fill = DirectionalLight3D.new()
		cast_fill.name = "CastFillStandIn"
		cast_fill.light_cull_mask = CastRig.CAST_LAYER
		cast_fill.shadow_enabled = false
		cast_fill.light_specular = 0.0
		add_child(cast_fill)
	cast_fill.light_color = CAST_FILL_COLOR
	cast_fill.light_energy = energy
	var f := -cam.global_transform.basis.z
	var fh := Vector3(f.x, 0, f.z).normalized()
	var d := (fh + Vector3(0, -0.55, 0) + cam.global_transform.basis.x * 0.3).normalized()
	cast_fill.global_transform = Transform3D(Basis.looking_at(d, Vector3.UP), Vector3.ZERO)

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
			dog.set_channels(sdog.call("mood_channels", DT, dog_ch) if (sdog != null and is_instance_valid(sdog) and sdog.has_method("mood_channels")) else dog_ch)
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
	if cast_fill != null:
		cast_fill.light_energy = 0.0
	# (brief 128, 15:00) "tone<k>_v2_ntf<NN>": the night row with the CAST FILL asked of the WORLD lane (a
	# soft light on the cast's layer 20 only, from the lens's side, NN / 100 strong): under the WORLD's
	# night as it is 13 of 30 faces fell under the floor (a black brow cannot reach 1.5 on a skin that dark)
	# "tone<k>_v2_ntn<NNN>": night with the face's own fill at NNN / 100 (the NIGHT FACE sweep, 15:05). The
	# override is set BEFORE the night row is built and no step follows (15:20: two extra steps after the
	# face points were taken turned the heads to the dog and the eye windows read skin)
	var ntn := name.find("_ntn")
	if name.begins_with("tone") and ntn > 0:
		CastRig.face_light_override = float(name.substr(ntn + 4)) / 100.0
		var r3: Dictionary = set_shot(name.substr(0, ntn) + "_nt")
		CastRig.face_light_override = 0.0       # the material keeps it until the next part is picked
		r3["shot"] = name
		r3["face_light"] = CastRig.face_light_now
		return r3
	var ntf := name.find("_ntf")
	if name.begins_with("tone") and ntf > 0:
		var r2: Dictionary = set_shot(name.substr(0, ntf) + "_nt")
		_cast_fill(float(name.substr(ntf + 4)) / 100.0)
		_step(2)
		r2["shot"] = name
		r2["cast_fill"] = float(name.substr(ntf + 4)) / 100.0
		return r2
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
	if name.begins_with("tt_"):
		return _tut_shot(name)
	if name.begins_with("marks_") or name.begins_with("steps_"):
		return _far_shot(name)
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
				# (brief 128) at night, the postman on his step TEN metres from the lens, under the porch lamp
				# the CAST lane asks of TOWN (CastRounds.NIGHT_LIGHTS; here a labelled stand-in)
				if _night_lights.is_empty():
					_night_lights = CastRounds.add_stand_in_lights(stage)
				# she looks a little to the left of him (as a player turning): he stands clear of her head
				_the_dog(Vector3(13.6, 0, 5.0), 0.1)
				_step(50)
				_chase_yaw(Vector3(13.6, 0, 5.0), 0.1)
				out["postman_from_lens_m"] = snappedf(cam.global_position.distance_to(Vector3(15.0, 0.9, -2.75)), 0.1)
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
var _cyc_list: Array = SHOTS5
const SHOTS5B := ["tt_ask_05", "tt_ask_23", "tt_ask_36", "tt_ask_60", "tt_ask_72", "tt_ask_84", "tt_two_05", "tt_chase_05", "tt_two_36", "tt_chase_36", "tt_two_84", "tt_chase_84", "tt_oldchase_30",
	"marks_2", "marks_6", "steps_12", "steps_7"]
func _process(dt: float) -> void:
	if _cyc5 == -1:
		_cyc5 = 0 if ("--cycle5" in OS.get_cmdline_user_args() or "--cycle5b" in OS.get_cmdline_user_args()) else -2
		if "--cycle5b" in OS.get_cmdline_user_args():
			_cyc_list = SHOTS5B
	if _cyc5 < 0:
		super._process(dt)
		return
	if Engine.get_process_frames() % 3 == 0:
		if _cyc5 >= _cyc_list.size():
			print("CYCLE DONE")
			get_tree().quit()
			return
		var r := set_shot(_cyc_list[_cyc5])
		var inf := info()
		print("SHOT ", _cyc_list[_cyc5], " ", JSON.stringify(r).left(200), " cast_tris=", inf.get("tris"), " figures=", (inf.get("figures", []) as Array).size())
		_cyc5 += 1


# ------------------------------------------------------------------ brief 128 (sheets/cast-evening-2.png)
## "tt_<cam>_<kk>": the "Tut tut" at k = kk / 100, cam "two" (where the DOG lane's frame_two puts the
## lens: follow_cam.gd _two_place, the side away from her door) or "chase" (the player's lens behind the
## dog), the NEW beat; "oldchase" / "oldtwo" the morning's (tut_tut_v1). Frames of one kind go ON from
## the frame before (the page is slow): shoot them in rising k, both lenses at each k.
var _tt_kind := ""
var _tt_k := -1.0

func _tut_shot(name: String) -> Dictionary:
	var parts := name.split("_")
	var camk := parts[1]
	var k := float(parts[2]) / 100.0
	var kind := "tut_tut_v1" if camk.begins_with("old") else "tut_tut"
	var go_on := _tt_kind == kind and k >= _tt_k - 0.001 and _lady != null and is_instance_valid(_lady) and shot.begins_with("tt_")
	if not go_on:
		_clear()
		_light("evening")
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
		_the_dog(Vector3(-1.15, 0, -2.87), 0.0)
		marks.dog = sdog
		focus = lady
		if kind == "tut_tut_v1":
			dog_ch = {"ear_l": -1.0, "ear_r": -1.0, "tail_height": -0.8, "tail_wag": 0.1, "tail_rate": 1.0, "brow": -1.0}
			_step(20)
			lady.perform("tut_tut_v1")
		else:
			dog_ch = {"tail_wag": 0.35, "tail_rate": 2.2, "tail_height": 0.25}
			_step(20)
			lady.perform("tut_tut", sdog)
		_tt_kind = kind
		_tt_k = 0.0
	if k > _tt_k:
		_step(maxi(1, int(round((k - _tt_k) * _lady.act_len * 60.0))))
		_tt_k = k
	shot = name
	if camk.ends_with("chase"):
		_chase_yaw(sdog.position, 0.0)
	elif camk.begins_with("ask"):
		# "ask" swings 20 degrees toward the dog (14:20, seen: at 34, over its shoulder, the back of the dog's
		# head filled the middle; at 20 both faces read at the wag); "ask34", "ask0" etc. that many degrees
		_two_place(_lady, sdog, true, deg_to_rad(float(camk.substr(3))) if camk.length() > 3 else BEAT_SWING)
	else:
		_two_place(_lady, sdog)
	_aim_rim()
	# the show steps time by hand: the bubble fits itself to the lens of the frame BEFORE; in the game
	# it refits every frame (person -> show_text -> _fit)
	if _lady.bubble != null and _lady.bubble.visible:
		_lady.bubble.call("_fit", cam)
	return {"ok": true, "shot": name, "k": k, "kind": kind, "went_on": go_on, "lens": beat_lens if camk.begins_with("ask") else {},
		"bubble": str(_lady.bubble.get("text")) if _lady.bubble != null and _lady.bubble.visible else ""}

## The lens where follow_cam.gd's _two_place puts it for a and b (both whole, from the side of their
## line, 2.3 m or more out, 0.3 m over the aim, FOV 55); the side the game picks (the garden, -x). No
## wall stands in the way on that side (the garden), so its pull-in along the line (_free) changes nothing.
## `ask`: the framing ASKED of the DOG lane (NOTES): the aim at a standing grown-up's chest (her feet +
## 0.6 of her height when that is higher than the lower + 0.7 m), the lens level with it (+0.05 m), and
## swung 34 degrees toward the second one (b, the dog), LOW at the dog's eye: over the dog's shoulder,
## looking up into her face.
func _two_place(a: Node3D, b: Node3D, ask := false, swing := 0.6) -> void:
	var pa := a.global_position
	var pb := b.global_position
	var mid := (pa + pb) * 0.5
	var dd := Vector3(pb.x - pa.x, 0, pb.z - pa.z)
	var span := dd.length()
	var n := Vector3(-dd.z, 0, dd.x).normalized()     # the side the game picks from the chase lens behind the dog (side +1)
	var aim := Vector3(mid.x, minf(pa.y, pb.y) + 0.7, mid.z)
	var up := 0.3
	if ask:
		var ha = a.get("H")
		aim.y = maxf(aim.y, pa.y + 0.6 * (float(ha) if ha != null else 1.7))
		up = 0.05
		# swung 34 degrees toward b's side (over the dog's shoulder): straight from the side she is in
		# profile turned to the dog, the back of her head to the lens (run 26)
		if span > 0.05:
			n = (n * cos(swing) + dd / span * sin(swing)).normalized()
	var dist := maxf(2.3, span * 1.4 + 1.1)
	cam.fov = 55.0
	var eye := aim + n * dist + Vector3(0, up, 0)
	if ask:
		# LOW, at the dog's eye (b's feet + 0.55 m), looking UP at her: bent over the dog she faces the
		# ground, and a lens at a grown-up's chest saw the top of her head (run 27)
		eye.y = pb.y + 0.55
		if a.has_method("frame_points"):
			_fit_beat(a, b, n, pb.y + 0.55)
			return
	cam.global_transform = Transform3D(Basis(), eye).looking_at(aim, Vector3.UP)

## (brief 128, 13:45) The beat lens ASKED of the DOG lane: what tells the beat (her head top, both
## hands, her hips: person.frame_points(); the dog's head and chest) fills the frame with 12 % to
## spare: the lens comes in as she bends to the dog and widens for the finger high over her head.
## From the side n (34 deg toward the dog), at the dog's eye height, 1.3 to 2.6 m from the aim.
## In the game it eases there at the follow's own rate (1 - exp(-4 dt)); a still is where it settles.
func _fit_beat(a: Node3D, b: Node3D, n: Vector3, eye_y: float) -> void:
	var pts: Array = a.call("frame_points")
	var dh := CastRig.dog_head_of(b)
	pts.append(dh + Vector3(0, 0.12, 0))
	pts.append(b.global_position + Vector3(0, 0.2, 0))
	var lo := Vector3(1e9, 1e9, 1e9)
	var hi := -lo
	for p in pts:
		lo = lo.min(p)
		hi = hi.max(p)
	var aim: Vector3 = (lo + hi) * 0.5
	var tv := tan(deg_to_rad(cam.fov) * 0.5)
	var th := tv * 844.0 / 390.0
	var dist := 2.0
	for _i in 3:
		var eye := aim + n * dist
		eye.y = eye_y
		var xf := Transform3D(Basis(), eye).looking_at(aim, Vector3.UP)
		var need := 1.3
		for p in pts:
			var lp: Vector3 = xf.affine_inverse() * p
			var depth := -lp.z
			var d0 := depth - (eye - aim).length()     # how far the point stands nearer (-) or further (+) than the aim
			need = maxf(need, absf(lp.y) * 1.12 / tv - d0)
			need = maxf(need, absf(lp.x) * 1.12 / th - d0)
		# need is along the line to the aim; the lens stands at the dog's eye, so the level part of it
		var dy := aim.y - eye_y
		dist = clampf(sqrt(maxf(need * need - dy * dy, 0.0)), 1.3, 2.6)
	var e2 := aim + n * dist
	e2.y = eye_y
	cam.global_transform = Transform3D(Basis(), e2).looking_at(aim, Vector3.UP)
	beat_lens = {"dist_m": snappedf(dist, 0.01), "aim": [snappedf(aim.x, 0.01), snappedf(aim.y, 0.01), snappedf(aim.z, 0.01)]}

var beat_lens := {}
const BEAT_SWING := 0.35             # 20 degrees from her side toward the dog's

## "marks_<d>": five friends in a row d metres ahead of the dog in the road (steps 1, 2, 3, 3, 2, all
## met), from the chase lens. "steps_<d>": step one (friend 1) beside step four (friend 3) for the old
## lady, the postman and the child, d metres ahead; for 7 the dog trots in from 12.6 m (3.6 m/s, the
## default gait), for 12 she stands at 11.8 m for 0.8 s.
func _far_shot(name: String) -> Dictionary:
	_clear()
	_light("evening")
	var dd := float(name.split("_")[1])
	var dog_at := Vector3(17.0, -0.12, 6.6)
	var yaw := PI * 0.5 - 0.22     # along the road, a little to the right of them: her head clear of the group
	var out := {"ok": true, "shot": name}
	if name.begins_with("marks_"):
		_the_dog(dog_at, yaw)
		marks = CastFriendMarks.new()
		stage.add_child(marks)
		marks.cam = cam
		marks.dog = sdog
		var roles := ["old_lady", "postman", "child", "gardener", "baker"]
		var steps := [1, 2, 3, 3, 2]
		for i in roles.size():
			var p := _res(roles[i], Vector3(dog_at.x - dd, -0.12, 5.2 + 0.7 * i), dog_at)
			p.react_near = false
			marks.watch(p)
			marks.met(p)
			marks.set_step(p, steps[i], true)
		_step(40)
		_chase_yaw(dog_at, yaw)
	else:
		var pairs := ["old_lady", "postman", "child"]
		var figs6 := []
		var far := dd + 0.1
		var x0 := dog_at.x - dd
		_the_dog(Vector3(x0 + (12.6 if dd < 10.0 else 11.8), -0.12, dog_at.z), yaw)
		for i in pairs.size():
			for lv in [1, 3]:
				var z := 5.0 + 0.62 * (i * 2 + (0 if lv == 1 else 1))
				var p := _res(pairs[i], Vector3(x0, -0.12, z), Vector3(x0 + 5.0, 0, z))
				p.set_friend(lv)
				figs6.append(p)
		focus = null
		_step(30 if dd >= 10.0 else 1)
		if dd < 10.0:
			# she trots in to 7 m
			var n := int((12.6 - dd) / 3.6 * 60.0)
			for f in n:
				sdog.position.x -= 3.6 / 60.0
				_step(1)
		else:
			_step(18)
		_chase_yaw(sdog.position, yaw)
		var acts := {}
		for p in figs6:
			acts[str(p.role) + "_" + str(p.friend)] = p.acting()
		out["acting"] = acts
		out["dog_to_them_m"] = snappedf(sdog.position.x - x0, 0.1)
	shot = name
	_aim_rim()
	return out
