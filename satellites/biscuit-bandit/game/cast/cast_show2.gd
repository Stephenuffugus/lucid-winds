extends Node3D
## The CAST lane's second show (brief 106, pictures for sheets/cast-2.png; not part of
## the game). In the GAME's own light: the town's midday, its numbers copied from
## town_main.gd _env (sun -52/35, ambient 0.66/0.72/0.8 x0.45, filmic, fog 0.0028) and
## its sky dome. The first show copied the corner's light with the sun at yaw 145,
## IN FRONT of the chase camera: the player saw the dog's shaded side, and her fur's
## tufts, lit and shaded in turn, read as dark red stripes. The camera is where the
## player's chase camera is (2 m boom from a 0.48 m pivot, pitch -9, FOV 58).
## Every figure is stepped by exact game time (1/60 s steps) and then held, so two
## shots "a second apart" are one second apart. bbQuery("cast2", name).

const SHOTS := ["idle_a", "idle_b", "level_0", "level_1", "level_2", "level_3", "bend", "puppy", "wall", "baker", "door", "extras", "worst", "cap"]
const DT := 1.0 / 60.0
const FIVE := ["old_lady", "postman", "child", "gardener", "baker"]

var cam: Camera3D
var stage: Node3D
var dog: Node3D
var figs := []
var crowd: CastExtras = null
var shot := ""
var flyer: CastCrow = null

func _ready() -> void:
	_env()
	var ground := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(80, 80)
	ground.mesh = pm
	ground.material_override = Mk.mat(Color(0.47, 0.46, 0.43))
	add_child(ground)
	var grass := MeshInstance3D.new()
	var gm := PlaneMesh.new()
	gm.size = Vector2(80, 30)
	grass.mesh = gm
	grass.position = Vector3(0, 0.004, -30)
	grass.material_override = Mk.mat(Color(0.36, 0.55, 0.27))
	add_child(grass)
	cam = Camera3D.new()
	cam.fov = 58.0
	cam.current = true
	add_child(cam)
	stage = Node3D.new()
	add_child(stage)
	Bridge.handle("cast2", func(a): return set_shot(str(a)))
	Bridge.handle("cast2_info", func(_a): return info())
	set_shot("idle_a")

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
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-52, 35, 0)
	sun.light_energy = 0.8
	sun.light_color = Color(1.0, 0.95, 0.85)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.7
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	sun.directional_shadow_max_distance = 18.0
	add_child(sun)
	# the town's sky: one dome, vertex colours (copied from town_main.gd)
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
	am.surface_set_material(0, m)
	var dome := MeshInstance3D.new()
	dome.mesh = am
	dome.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(dome)

# ------------------------------------------------------------------ building a shot
func _clear() -> void:
	for c in stage.get_children():
		c.queue_free()
	figs.clear()
	crowd = null
	flyer = null
	dog = null
	CastRig.the_dog = null

func _dog(at := Vector3.ZERO, yaw := 0.0) -> void:
	dog = load("res://scripts/dog_body.gd").new()
	dog.name = "Body"
	stage.add_child(dog)
	dog.position = at
	dog.rotation.y = yaw
	dog.process_mode = Node.PROCESS_MODE_DISABLED
	CastRig.the_dog = dog

func _add(f: CastRig, at: Vector3, face = null, shadow := "real") -> CastRig:
	stage.add_child(f)
	f.position = at
	if face is Vector3:
		f.rotation.y = atan2(-((face as Vector3).x - at.x), -((face as Vector3).z - at.z))
	elif face is float:
		f.rotation.y = face
	f.set_shadow(shadow)
	f.process_mode = Node.PROCESS_MODE_DISABLED
	figs.append(f)
	return f

func _res(role: String, at: Vector3, face = null) -> CastPerson:
	return _add(CastResidents.make(role), at, face) as CastPerson

func _box(size: Vector3, at: Vector3, col: Color) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mi.mesh = bm
	mi.position = at
	mi.material_override = Mk.mat(col)
	stage.add_child(mi)
	return mi

## Step every figure (and the dog, the crowd, the puffs and balls) by n frames of game time, then hold.
func _step(n: int) -> void:
	for i in n:
		if dog != null:
			dog.set_channels({"tail_wag": 0.6, "tail_rate": 2.5, "tail_height": 0.4})
			dog.animate(DT, 0.0, 0.7, false, false, false)
		if crowd != null:
			crowd._place(DT)
			for f in crowd.figs:
				(f as CastRig).t += DT
				if i % 2 == 0:
					(f as CastRig).pose_frame(DT * 2.0)
		for f in figs:
			(f as CastRig).t += DT
			(f as CastRig).pose_frame(DT)
		if flyer != null and flyer.air_k() >= 0.0:
			flyer.position = CastCrow.arc(Vector3(2.6, 1.88, -3.95), Vector3(3.8, 0.0, -1.6), flyer.air_k(), 0.7)
		for g in ["cast_puff", "cast_ball"]:
			for nd in get_tree().get_nodes_in_group(g):
				nd._process(DT)
	for f in figs:
		(f as CastRig)._flush()
	if crowd != null:
		for f in crowd.figs:
			(f as CastRig)._flush()
	for g in ["cast_puff", "cast_ball"]:
		for nd in get_tree().get_nodes_in_group(g):
			nd.process_mode = Node.PROCESS_MODE_DISABLED

func _chase(at := Vector3.ZERO, boom := 2.0, pitch := -9.0) -> void:
	cam.fov = 58.0
	var p := deg_to_rad(pitch)
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(p, 0, 0)), at + Vector3(0, 0.48, 0) + Vector3(0, sin(-p) * boom, cos(p) * boom))

func _cam(eye: Vector3, target: Vector3, fov := 50.0) -> void:
	cam.fov = fov
	cam.look_at_from_position(eye, target)

func set_shot(name: String) -> Dictionary:
	if name != "idle_b":
		_clear()
	shot = name
	match name:
		"idle_a":
			_dog()
			var spots := [["old_lady", Vector3(-1.7, 0, -4.1)], ["postman", Vector3(1.3, 0, -5.3)], ["child", Vector3(-0.4, 0, -3.5)],
				["gardener", Vector3(2.7, 0, -4.0)], ["baker", Vector3(-3.0, 0, -5.6)]]
			for sp in spots:
				_res(sp[0], sp[1], Vector3(0, 0, 0))
			var x := CastPerson.new((CastExtras.LOOKS[2] as Dictionary).duplicate())
			x.make()
			_add(x, Vector3(0.5, 0, -6.6), Vector3(0, 0, 0))
			_step(480)
			_chase()
		"idle_b":
			_step(60)
		"level_0", "level_1", "level_2", "level_3":
			_dog()
			var lv := int(name.substr(6))
			for i in FIVE.size():
				var p := _res(FIVE[i], Vector3(-3.2 + 1.6 * i, 0, -4.0), Vector3(0, 0, 0))
				p.set_friend(lv)
			_step(300)
			_chase()
		"bend":
			_dog()
			_res("postman", Vector3(0.55, 0, -1.05), Vector3(0, 0, 0))
			var lady := _res("old_lady", Vector3(-1.25, 0, -0.75), Vector3(0, 0, 0))
			_res("child", Vector3(1.55, 0, -0.45), Vector3(0, 0, 0))
			_step(150)
			lady.on_dog_hello(dog)
			_step(105)
			_chase()
		"puppy":
			_dog(Vector3(-2.3, 0, 0.3), -0.4)
			var moments := [["bounce", 0.55], ["bow", 0.8], ["tumble", 0.95], ["tug", 1.0], ["", 0.0]]
			for i in moments.size():
				var pup := _add(CastDog.new("puppy"), Vector3(-1.15 + 0.62 * i, 0, -0.55 - 0.18 * (i % 2)), PI * (0.85 + 0.06 * i)) as CastDog
				if moments[i][0] == "":
					pup.speed_override = 3.0
					pup.speed = 3.0
					pup.rotation.y = -PI * 0.5
				if moments[i][0] == "tug":
					var rope := MeshInstance3D.new()
					var cm := CylinderMesh.new()
					cm.top_radius = 0.012
					cm.bottom_radius = 0.012
					cm.height = 0.35
					cm.radial_segments = 6
					rope.mesh = cm
					rope.rotation = Vector3(0, 0, PI * 0.5)
					rope.material_override = Mk.mat(Color(0.85, 0.3, 0.25))
					pup.mouth_socket().add_child(rope)
			_step(60)
			for i in moments.size():
				if moments[i][0] != "":
					(figs[i] as CastDog).act(moments[i][0])
			var steps := [33, 48, 57, 60, 0]
			for k in 60:
				for i in figs.size():
					var f: CastRig = figs[i]
					if k < int(steps[i]) or i == 4:
						f.t += DT
						f.pose_frame(DT)
			for f in figs:
				(f as CastRig)._flush()
			_chase(Vector3(0, 0, 0.3))
		"wall":
			_dog(Vector3(0.3, 0, 0))
			_box(Vector3(9.0, 1.8, 0.32), Vector3(0, 0.9, -4.0), Color(0.62, 0.36, 0.27))
			_box(Vector3(9.1, 0.08, 0.4), Vector3(0, 1.84, -4.0), Color(0.72, 0.7, 0.66))
			var sq := _add(CastSquirrel.new(), Vector3(-1.0, 1.88, -3.95), PI * 0.75) as CastSquirrel
			var cap := MeshInstance3D.new()
			var cy := CylinderMesh.new()
			cy.top_radius = 0.018
			cy.bottom_radius = 0.018
			cy.height = 0.008
			cy.radial_segments = 10
			cap.mesh = cy
			cap.rotation = Vector3(PI * 0.5, 0, 0)
			var mm := StandardMaterial3D.new()
			mm.albedo_color = Color(0.85, 0.86, 0.9)
			mm.metallic = 0.9
			mm.roughness = 0.25
			cap.material_override = mm
			sq.paws_socket().add_child(cap)
			var crow := _add(CastCrow.new(), Vector3(0.7, 1.88, -3.95), PI * 0.6) as CastCrow
			crow.set_mood("curious")
			flyer = _add(CastCrow.new(), Vector3(2.6, 1.88, -3.95), PI * 0.35) as CastCrow
			var sd := _add(CastDog.new("scruffy"), Vector3(-2.2, 0, -2.9), PI * 0.8) as CastDog
			_step(60)
			sq.act("hold")
			crow.act("tilt", 0.0, CastRig.dog_head_of(dog))
			flyer.act("fly")
			sd.act("bow")
			_step(50)
			_chase(Vector3(0.3, 0, 0))
		"baker":
			_dog(Vector3(-0.9, 0, 0), 0.35)
			_box(Vector3(6.0, 3.0, 0.3), Vector3(0, 1.5, -4.6), Color(0.72, 0.6, 0.48))
			_box(Vector3(1.0, 2.1, 0.06), Vector3(1.2, 1.05, -4.43), Color(0.2, 0.36, 0.55))
			_box(Vector3(1.8, 1.2, 0.06), Vector3(-1.3, 1.5, -4.43), Color(0.3, 0.42, 0.55))
			var b := _res("baker", Vector3(0.75, 0, -2.2), Vector3(-0.9, 0, 0))
			b.set_friend(2)
			_step(120)
			b.act("dust")
			_step(62)
			_chase(Vector3(-0.3, 0, 0.3))
		"door":
			_dog(Vector3(0.6, 0, -3.3), PI * 0.5)
			_box(Vector3(10.0, 3.4, 0.3), Vector3(0, 1.7, -5.15), Color(0.84, 0.66, 0.58))
			_box(Vector3(0.92, 2.0, 0.08), Vector3(0.0, 1.0, -4.97), Color(0.18, 0.3, 0.6))
			_box(Vector3(1.0, 0.06, 0.1), Vector3(0.0, 2.03, -4.95), Color(0.95, 0.95, 0.92))
			var xs := [-2.6, -1.4, 1.05, 2.0, 3.2]
			for i in FIVE.size():
				_res(FIVE[i], Vector3(xs[i], 0, -4.45), Vector3(xs[i] * 0.6, 0, 2.0))
			_step(240)
			_cam(Vector3(-1.2, 1.35, 2.4), Vector3(0.4, 1.0, -4.4), 52.0)
		"extras":
			_dog(Vector3(0, 0, -3.0))
			_box(Vector3(24.0, 3.6, 0.3), Vector3(0, 1.8, -11.0), Color(0.78, 0.7, 0.6))
			_box(Vector3(1.8, 1.3, 0.08), Vector3(-3.0, 1.55, -10.82), Color(0.3, 0.42, 0.55))
			_box(Vector3(1.8, 1.3, 0.08), Vector3(4.0, 1.55, -10.82), Color(0.3, 0.42, 0.55))
			crowd = CastExtras.new()
			crowd.setup([Vector3(-12, 0, -8.6), Vector3(12, 0, -8.6)], [[Vector3(-3, 0, -8.6), Vector3(-3, 1.5, -10.8)], [Vector3(4, 0, -8.6), Vector3(4, 1.5, -10.8)]], 8)
			stage.add_child(crowd)
			crowd.process_mode = Node.PROCESS_MODE_DISABLED
			for f in crowd.figs:
				(f as Node).process_mode = Node.PROCESS_MODE_DISABLED
			_step(360)
			_chase(Vector3(0, 0, -3.0))
		"worst":
			_dog()
			_res("postman", Vector3(0.05, 0, -0.95), Vector3(0, 0, 0))
			_res("old_lady", Vector3(-1.25, 0, -0.75), Vector3(0, 0, 0))
			_res("child", Vector3(1.2, 0, -0.7), Vector3(0, 0, 0))
			_step(240)
			_cam(Vector3(0.6, 2.4, -2.9), Vector3(0.0, 0.5, -0.7), 58.0)
		"cap":
			# the book's cap near her: four people and three animals (all with real shadows: the worst case),
			# eight extras behind them, the dog
			_dog()
			_res("old_lady", Vector3(-1.5, 0, -2.6), Vector3(0, 0, 0))
			_res("postman", Vector3(1.6, 0, -3.4), Vector3(0, 0, 0))
			_res("child", Vector3(-0.2, 0, -4.4), Vector3(0, 0, 0))
			_res("baker", Vector3(2.8, 0, -5.6), Vector3(0, 0, 0))
			_add(CastCat.new(1), Vector3(-0.8, 0, -1.6), Vector3(0, 0, 0))
			_add(CastDog.new("puppy"), Vector3(0.9, 0, -1.9), Vector3(0, 0, 0))
			_add(CastCrow.new(), Vector3(-2.6, 0, -3.6), Vector3(0, 0, 0))
			crowd = CastExtras.new()
			crowd.setup([Vector3(-12, 0, -9.0), Vector3(12, 0, -9.0)], [], 8)
			stage.add_child(crowd)
			crowd.process_mode = Node.PROCESS_MODE_DISABLED
			for f in crowd.figs:
				(f as Node).process_mode = Node.PROCESS_MODE_DISABLED
			_step(240)
			_chase()
		_:
			return {"ok": false, "shots": SHOTS}
	return {"ok": true, "shot": name}

func info() -> Dictionary:
	var out := {"shot": shot, "figures": [], "tris": 0, "draws": 0, "shadow_draws": 0}
	for f in figs:
		var c: Dictionary = (f as CastRig).cost()
		out["figures"].append({"kind": str((f as Object).get_script().resource_path.get_file()), "tris": c["tris"], "shadow": c["shadow_draws"]})
		out["tris"] += int(c["tris"])
		out["draws"] += 1
		out["shadow_draws"] += int(c["shadow_draws"])
	if crowd != null:
		var cc := crowd.cost()
		out["extras"] = cc
	return out

## Headless check: `-- --cycle` sets every shot in turn and prints its counts.
var _cyc := -1
func _process(_dt: float) -> void:
	if _cyc == -1:
		_cyc = 0 if "--cycle" in OS.get_cmdline_user_args() else -2
	if _cyc >= 0 and Engine.get_process_frames() % 3 == 0:
		if _cyc >= SHOTS.size():
			print("CYCLE DONE")
			get_tree().quit()
			return
		var r := set_shot(SHOTS[_cyc])
		print("SHOT ", SHOTS[_cyc], " ", JSON.stringify(r), " ", JSON.stringify(info()).left(300))
		_cyc += 1
