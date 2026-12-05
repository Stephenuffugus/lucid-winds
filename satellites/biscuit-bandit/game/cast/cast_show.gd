extends Node3D
## The CAST lane's show (pictures only, not part of the game): the dog's body of
## shapes beside the cast, in the corner's light (the STORY lane's sun, sky and
## fog, copied), the camera where the player's chase camera is. A shot is set
## through the bridge: bbQuery("cast_shot", name). test/cast-look.mjs takes them.
## The dog's body is only worn here (dog_body.gd is read, never changed).

const SHOTS := ["lineup", "six", "two_a", "two_b", "two_c", "cat_gestures", "lady_gestures", "crowd", "worst", "worst_cat", "kind_cross", "cat_g1", "cat_g2", "lady_g1", "lady_g2", "pat", "kind_cross_g"]

var cam: Camera3D
var dog: Node3D
var dogs := []            # the dog and the scruffy dog next door (bodies the show animates)
var stage: Node3D
var moving := []          # [figure, centre, radius, speed, phase]
var t := 0.0
var shot := ""

func _ready() -> void:
	_env()
	var ground := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(60, 60)
	ground.mesh = pm
	ground.material_override = Mk.mat(Color(0.4, 0.39, 0.37))
	add_child(ground)
	var grass := MeshInstance3D.new()
	var gm := PlaneMesh.new()
	gm.size = Vector2(60, 24)
	grass.mesh = gm
	grass.position = Vector3(0, 0.003, -18)
	grass.material_override = Mk.mat(Color(0.36, 0.55, 0.27))
	add_child(grass)
	cam = Camera3D.new()
	cam.fov = 58.0
	cam.current = true
	add_child(cam)
	stage = Node3D.new()
	add_child(stage)
	Bridge.handle("cast_shot", func(a): return set_shot(str(a)))
	Bridge.handle("cast_info", func(_a): return info())
	set_shot("lineup")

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
	we.environment = e
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-50, 145, 0)
	sun.light_energy = 0.8
	sun.light_color = Color(1.0, 0.95, 0.85)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.65
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 18.0
	add_child(sun)

func _clear() -> void:
	for c in stage.get_children():
		c.queue_free()
	moving.clear()
	dog = null
	dogs.clear()

func _dog(at: Vector3, yaw := 0.0) -> void:
	dog = load("res://scripts/dog_body.gd").new()
	dog.name = "Body"
	stage.add_child(dog)
	dog.position = at
	dog.rotation.y = yaw
	dogs.append(dog)

func _scruffy(at: Vector3, yaw := 0.0) -> Node3D:
	var d: Node3D = load("res://cast/scruffy_dog.gd").new()
	stage.add_child(d)
	d.position = at
	d.rotation.y = yaw
	dogs.append(d)
	return d

func _fig(p: Dictionary, at: Vector3, yaw := PI, shadow := "real") -> CastRig:
	var f: CastRig = CastMake.figure(p)
	stage.add_child(f)
	f.position = at
	f.rotation.y = yaw
	f.set_shadow(shadow)
	return f

## Pose a figure now at a moment of a gesture and hold it there (the gesture grids).
func _freeze(f: CastRig, setup: Callable, act := "", at := 0.5, frames := 120) -> void:
	f.idle = false
	setup.call(f)
	for i in frames:
		f.t += 1.0 / 60.0
		f.pose_frame(1.0 / 60.0)
	if act != "":
		if f is CastPerson:
			f.act(act, 0.0, f.to_global(Vector3(0.5, 0.35, -1.0)))
		else:
			f.act(act)
		for i in int(at * 60.0):
			f.t += 1.0 / 60.0
			f.pose_frame(1.0 / 60.0)
	f._flush()
	f.process_mode = Node.PROCESS_MODE_DISABLED

func _cat_setup(c: CastRig, mood: String, pz: String) -> void:
	c.set_mood(mood)
	c.set_pose(pz)

func _lady_setup(c: CastRig, mood: String, what: String) -> void:
	c.set_mood(mood)
	if what == "sit":
		c.set_pose("sit")
	elif what == "walk":
		c.speed_override = 0.9
		c.speed = 0.9
	elif what == "carry":
		c.set_channels({"carry": 1.0})
	elif what == "look":
		c.set_channels({"look": c.to_global(Vector3(-2.0, 0.3, -1.0))})

func _label(text: String, at: Vector3) -> void:
	var l := Label3D.new()
	l.text = text
	l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	l.font_size = 28
	l.pixel_size = 0.0028
	l.outline_size = 10
	l.position = at
	stage.add_child(l)

func _chase(at := Vector3.ZERO, boom := 2.0, fov := 58.0, pitch := -9.0) -> void:
	cam.fov = fov
	var p := deg_to_rad(pitch)
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(p, 0, 0)), at + Vector3(0, 0.48, 0) + Vector3(0, sin(-p) * boom, cos(p) * boom))

func _cam(eye: Vector3, target: Vector3, fov := 50.0) -> void:
	cam.fov = fov
	cam.look_at_from_position(eye, target)

const ROLES := ["old_lady", "postman", "child", "gardener", "shopkeeper"]

func set_shot(name: String) -> Dictionary:
	_clear()
	shot = name
	var face := PI          # facing the camera (+Z)
	match name:
		"lineup":
			var line := [["dog"], {"who": "cat", "coat": 0}, {"who": "cat", "coat": 1}, {"who": "cat", "coat": 2}]
			for r in ROLES:
				line.append({"who": "resident", "role": r})
			line.insert(1, ["scruffy"])
			var x := -4.0
			for e in line:
				if e is Array and e[0] == "dog":
					_dog(Vector3(x, 0, 0), PI * 0.82)
					x += 1.0
				elif e is Array:
					_scruffy(Vector3(x, 0, 0), PI * 0.8)
					x += 0.8
				else:
					var f := _fig(e, Vector3(x, 0, 0), face - 0.25)
					if f is CastCat:
						f.set_mood("friendly")
					x += 0.8 if f is CastCat else 0.95
			_cam(Vector3(0.1, 1.15, 4.9), Vector3(0.1, 0.55, 0), 52.0)
		"six":
			_dog(Vector3.ZERO, 0.0)
			var row := [{"who": "cat", "coat": 0}, {"who": "resident", "role": "old_lady"}, {"who": "resident", "role": "postman"}, {"who": "cat", "coat": 1},
				{"who": "resident", "role": "child"}, {"who": "resident", "role": "gardener"}, {"who": "resident", "role": "shopkeeper"}, {"who": "cat", "coat": 2}]
			for i in row.size():
				var f := _fig(row[i], Vector3(-2.45 + i * 0.7, 0, -4.0), face)
				if f is CastCat:
					f.set_mood("friendly")
			_chase()
		"two_a", "two_b", "two_c":
			_dog(Vector3.ZERO, 0.0)
			var pair: Array = {"two_a": [{"who": "cat", "coat": 0}, {"who": "resident", "role": "old_lady"}],
				"two_b": [{"who": "resident", "role": "postman"}, {"who": "resident", "role": "child"}],
				"two_c": [{"who": "resident", "role": "gardener"}, {"who": "resident", "role": "shopkeeper"}]}[name]
			var a := _fig(pair[0], Vector3(-0.85, 0, -0.2), face + 0.5)
			var b := _fig(pair[1], Vector3(0.95, 0, -0.3), face - 0.5)
			for f in [a, b]:
				if f is CastCat:
					f.set_mood("friendly")
					f.set_pose("sit")
			_chase()
		"cat_gestures":
			var g := [["friendly", "stand", ""], ["calm", "sit", ""], ["calm", "loaf", ""], ["cross", "stand", ""],
				["calm", "stand", "arch"], ["calm", "sit", "wash"], ["calm", "sit", "call"], ["calm", "loaf", "purr"],
				["playful", "crouch", "pounce"], ["calm", "stand", "jump_up"], ["playful", "crouch", "play"], ["friendly", "stand", "rub"]]
			var at := {"arch": 1.2, "wash": 1.2, "call": 0.55, "purr": 1.0, "pounce": 1.25, "jump_up": 0.5, "play": 0.2, "rub": 1.0}
			for i in g.size():
				var e: Array = g[i]
				var p := Vector3(-1.35 + (i % 4) * 0.9, 0, -0.2 - int(i / 4) * 0.95)
				var f := _fig({"who": "cat", "coat": [0, 1, 2][i % 3]}, p, face - 0.6, "real")
				_freeze(f, _cat_setup.bind(e[0], e[1]), e[2], float(at.get(e[2], 0.5)))
				_label(e[2] if e[2] != "" else (e[0] + " " + e[1]), p + Vector3(0, 0.62, 0))
			_cam(Vector3(0.0, 2.1, 2.6), Vector3(0.0, 0.2, -1.05), 46.0)
		"lady_gestures":
			var g := [["kind", "stand", ""], ["kind", "walk", ""], ["kind", "sit", ""], ["kind", "carry", ""], ["kind", "look", ""],
				["kind", "stand", "laugh"], ["kind", "stand", "wave"], ["kind", "stand", "point"], ["cross", "stand", "tut"], ["cross", "stand", "shoo"],
				["kind", "stand", "startle"], ["kind", "stand", "eat"], ["kind", "stand", "sip"], ["kind", "stand", "pat"]]
			var at := {"laugh": 1.1, "wave": 0.9, "point": 0.8, "tut": 0.8, "shoo": 0.7, "startle": 0.22, "eat": 0.5, "sip": 0.5, "pat": 1.2}
			for i in g.size():
				var e: Array = g[i]
				var p := Vector3(-2.6 + (i % 5) * 1.3, 0, -0.3 - int(i / 5) * 1.6)
				var f := _fig({"who": "resident", "role": "old_lady"}, p, face - 0.45, "blob")
				_freeze(f, _lady_setup.bind(e[0], e[1]), e[2], float(at.get(e[2], 0.5)))
				_label(e[2] if e[2] != "" else e[1], p + Vector3(0, 1.75, 0))
			_cam(Vector3(0.0, 2.6, 4.6), Vector3(0.0, 0.7, -1.6), 50.0)
		"crowd":
			_dog(Vector3.ZERO, 0.0)
			var all := [{"who": "cat", "coat": 0}, {"who": "resident", "role": "old_lady"}, {"who": "resident", "role": "postman"}, {"who": "cat", "coat": 1},
				{"who": "resident", "role": "child"}, {"who": "resident", "role": "gardener"}, {"who": "resident", "role": "shopkeeper"}, {"who": "cat", "coat": 2},
				{"who": "person", "spec": {"age": "child", "hair_style": "pony", "top": Color(0.8, 0.3, 0.5), "bottom_kind": "skirt", "bottom": Color(0.3, 0.3, 0.6)}},
				{"who": "person", "spec": {"build": 0.9, "hat": "beanie", "hat_col": Color(0.85, 0.35, 0.2), "top": Color(0.3, 0.55, 0.5)}}]
			for i in all.size():
				var c := Vector3(-3.0 + (i % 5) * 1.5, 0, -2.0 - int(i / 5) * 2.6)
				var f := _fig(all[i], c, 0.0, "real" if i < 5 else "blob")
				f.set_mood(["friendly", "kind", "nervous", "cross", "happy", "kind", "neutral", "playful", "happy", "kind"][i])
				moving.append([f, c, 0.45 + 0.1 * (i % 3), 0.8 if f is CastCat else 0.6, i * 0.7])
			_scruffy(Vector3(1.2, 0, -0.9), -0.6)
			_chase()
		"worst":
			# from above and behind, as the chase camera sees someone the dog runs past
			_dog(Vector3.ZERO, 0.0)
			_fig({"who": "resident", "role": "old_lady"}, Vector3(0.75, 0, -0.55), -PI * 0.35)
			_fig({"who": "resident", "role": "postman"}, Vector3(-0.9, 0, -1.6), PI * 0.4)
			_cam(Vector3(0.15, 1.75, 1.35), Vector3(0.35, 0.35, -0.9), 64.0)
		"worst_cat":
			_dog(Vector3.ZERO, 0.0)
			var c := _fig({"who": "cat", "coat": 0}, Vector3(0.42, 0, -0.35), -PI * 0.15)
			c.set_mood("cross")
			_cam(Vector3(0.1, 1.45, 1.05), Vector3(0.3, 0.15, -0.45), 64.0)
		"kind_cross":
			# no gesture playing: the same old lady kind (hands clasped) and cross (hands on hips),
			# a friendly cat (tail up) and a cross one (low, lashing), all at 6 m
			_dog(Vector3.ZERO, 0.0)
			var k1 := _fig({"who": "resident", "role": "old_lady"}, Vector3(-0.7, 0, -4.0), face)
			_freeze(k1, _cat_setup.bind("kind", "stand"))
			var x1 := _fig({"who": "resident", "role": "old_lady"}, Vector3(0.7, 0, -4.0), face)
			_freeze(x1, _cat_setup.bind("cross", "stand"))
			var c1 := _fig({"who": "cat", "coat": 0}, Vector3(-1.5, 0, -3.8), face + 1.3)
			_freeze(c1, _cat_setup.bind("friendly", "stand"))
			var c2 := _fig({"who": "cat", "coat": 0}, Vector3(1.5, 0, -3.8), face - 1.3)
			_freeze(c2, _cat_setup.bind("cross", "stand"), "", 0.0, 100)
			_chase()
		"kind_cross_g":
			# frozen at the heart of each gesture: she laughs, he tuts; one cat friendly, one cross
			_dog(Vector3.ZERO, 0.0)
			var k := _fig({"who": "resident", "role": "old_lady"}, Vector3(-0.8, 0, -4.0), face)
			_freeze(k, _cat_setup.bind("happy", "stand"), "laugh", 1.1)
			var x := _fig({"who": "resident", "role": "shopkeeper"}, Vector3(0.8, 0, -4.0), face)
			_freeze(x, _cat_setup.bind("cross", "stand"), "tut", 0.8)
			var cc := _fig({"who": "cat", "coat": 1}, Vector3(1.6, 0, -3.8), face - 1.3)
			_freeze(cc, _cat_setup.bind("cross", "stand"), "", 0.0, 100)
			var cf := _fig({"who": "cat", "coat": 0}, Vector3(-1.6, 0, -3.8), face + 1.3)
			_freeze(cf, _cat_setup.bind("friendly", "stand"))
			_chase()
		"cat_g1", "cat_g2":
			var g := [["friendly", "stand", ""], ["calm", "sit", ""], ["calm", "loaf", ""], ["cross", "stand", ""], ["calm", "stand", "arch"], ["calm", "sit", "wash"]]
			if name == "cat_g2":
				g = [["calm", "sit", "call"], ["calm", "loaf", "purr"], ["playful", "crouch", "pounce"], ["calm", "stand", "jump_up"], ["playful", "crouch", "play"], ["friendly", "stand", "rub"]]
			var at := {"arch": 1.2, "wash": 1.2, "call": 0.55, "purr": 1.0, "pounce": 1.25, "jump_up": 0.5, "play": 0.2, "rub": 1.0}
			for i in g.size():
				var e: Array = g[i]
				var p := Vector3(-1.9 + i * 0.76, 0, 0.0)
				var f := _fig({"who": "cat", "coat": [0, 1, 2][i % 3]}, p, face - 0.9, "real")
				_freeze(f, _cat_setup.bind(e[0], e[1]), e[2], float(at.get(e[2], 0.5)))
				_label(e[2] if e[2] != "" else (e[0] + " " + e[1]), p + Vector3(0, 0.6, 0))
			_cam(Vector3(0.0, 0.95, 2.35), Vector3(0.0, 0.22, 0.0), 50.0)
		"lady_g1", "lady_g2":
			var g := [["kind", "stand", ""], ["kind", "walk", ""], ["kind", "sit", ""], ["kind", "carry", ""], ["kind", "look", ""], ["kind", "stand", "laugh"], ["kind", "stand", "wave"]]
			if name == "lady_g2":
				g = [["kind", "stand", "point"], ["cross", "stand", "tut"], ["cross", "stand", "shoo"], ["kind", "stand", "startle"], ["kind", "stand", "eat"], ["kind", "stand", "sip"], ["kind", "stand", "pat"]]
			var at := {"laugh": 1.1, "wave": 0.9, "point": 0.8, "tut": 0.8, "shoo": 0.7, "startle": 0.22, "eat": 0.5, "sip": 0.5, "pat": 1.2}
			for i in g.size():
				var e: Array = g[i]
				var p := Vector3(-3.3 + i * 1.1, 0, 0.0)
				var f := _fig({"who": "resident", "role": "old_lady"}, p, face - 0.5, "real")
				_freeze(f, _lady_setup.bind(e[0], e[1]), e[2], float(at.get(e[2], 0.5)))
				_label(e[2] if e[2] != "" else e[1], p + Vector3(0, 1.72, 0))
			_cam(Vector3(0.0, 1.25, 4.4), Vector3(0.0, 0.85, 0.0), 50.0)
		"pat":
			# the face comes into the player's frame when she bends down to the dog
			_dog(Vector3.ZERO, 0.0)
			var lady := _fig({"who": "resident", "role": "old_lady"}, Vector3(0.15, 0, -0.85), face)
			_freeze(lady, _lady_setup.bind("happy", "stand"), "pat", 1.3)
			_chase()
		_:
			return {"ok": false, "shots": SHOTS}
	return {"ok": true, "shot": name}

var _cycle := -1
func _process(dt: float) -> void:
	t += dt
	# headless check: --cycle walks every shot, 25 frames each
	if _cycle == -1:
		_cycle = 0 if "--cycle" in OS.get_cmdline_user_args() else -2
	if _cycle >= 0 and Engine.get_process_frames() % 25 == 0:
		set_shot(SHOTS[_cycle % SHOTS.size()])
		_cycle += 1
	for d in dogs:
		if is_instance_valid(d):
			d.set_channels({"tail_wag": 0.6, "tail_rate": 2.5, "tail_height": 0.4})
			d.animate(dt, 0.0, 0.7, false, false, false)
	for m in moving:
		var f: Node3D = m[0]
		var c: Vector3 = m[1]
		var r: float = m[2]
		var a: float = t * float(m[3]) / r + float(m[4])
		f.position = c + Vector3(cos(a) * r, 0, sin(a) * r)
		f.rotation.y = -a + PI           # walking round the circle
	if shot == "kind_cross" and fmod(t, 3.0) < dt:
		for f in stage.get_children():
			if f is CastPerson and f.mood == "cross":
				f.act("tut")
			elif f is CastPerson:
				f.act("laugh")

func info() -> Dictionary:
	var out := {"shot": shot, "figures": []}
	for f in stage.get_children():
		if f is CastRig:
			out["figures"].append({"kind": "cat" if f is CastCat else "person", "role": f.get("role") if f is CastPerson else "", "cost": f.cost()})
	return out
