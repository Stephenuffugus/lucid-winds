extends Node3D
## HERO lab: the generated dog, rigged by script, on a floor, with the raw lump beside it for
## comparison. Driven by the test bridge (hero_set, hero_cam, hero_show, hero) so pictures are
## taken from fixed poses. Light as the dog lane's room: one shadowed sun and ambient, no omni.

const HeroDog := preload("res://hero/hero_dog.gd")
const LUMP_PATH := "res://hero/assets/dog_lump.glb"
const TEX_PATH := "res://hero/assets/dog_albedo.png"
# from tools/hero/clean.py ("to_game"): turn about up, centre between the paws, scale to 0.50 m withers
const LUMP_TURN_DEG := -149.4649
const LUMP_CENTRE := Vector2(-0.040735598653554916, 0.03099728375673294)
const LUMP_SCALE := 1.5223744052748591

var dog: Node3D
var lump: Node3D
var cam: Camera3D
var bones_mesh: MeshInstance3D
var show_bones := false

func _ready() -> void:
	InputSetup.ensure()
	_env()
	var floor_mi := MeshInstance3D.new()
	var pm := PlaneMesh.new()
	pm.size = Vector2(12, 12)
	floor_mi.mesh = pm
	var fm := StandardMaterial3D.new()
	fm.albedo_color = Color(0.34, 0.29, 0.24)
	fm.roughness = 0.95
	floor_mi.material_override = fm
	add_child(floor_mi)
	dog = HeroDog.new()
	dog.name = "HeroDog"
	add_child(dog)
	lump = Node3D.new()
	lump.name = "Lump"
	add_child(lump)
	var ps = load(LUMP_PATH)
	if ps:
		var inner := Node3D.new()
		lump.add_child(inner)
		var g: Node = ps.instantiate()
		inner.add_child(g)
		var tm := StandardMaterial3D.new()
		tm.albedo_texture = load(TEX_PATH)
		tm.roughness = 0.92
		for mi in g.find_children("*", "MeshInstance3D", true, false):
			(mi as MeshInstance3D).material_override = tm
		inner.transform = Transform3D(Basis(Vector3.UP, deg_to_rad(LUMP_TURN_DEG)).scaled(Vector3.ONE * LUMP_SCALE), Vector3.ZERO) \
			* Transform3D(Basis(), Vector3(-LUMP_CENTRE.x, 0.0, LUMP_CENTRE.y))
	lump.position = Vector3(1.2, 0, 0)
	lump.visible = false
	cam = Camera3D.new()
	cam.fov = 38.0
	add_child(cam)
	_cam(Vector3(1.6, 0.55, 0.0), Vector3(0, 0.38, 0))
	cam.current = true
	bones_mesh = MeshInstance3D.new()
	var bm := StandardMaterial3D.new()
	bm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	bm.no_depth_test = true
	bm.albedo_color = Color(0.2, 1.0, 0.5)
	bones_mesh.material_override = bm
	bones_mesh.mesh = ImmediateMesh.new()
	add_child(bones_mesh)
	Bridge.handle("hero", func(_a): return dog.state())
	Bridge.handle("hero_set", _hero_set)
	Bridge.handle("hero_cam", func(a): var d := _arg(a); _cam(_v3(d["pos"]), _v3(d["look"]), float(d.get("fov", 38.0))); return {"ok": true})
	Bridge.handle("hero_show", _show)
	Bridge.handle("hero_scene", func(a): get_tree().change_scene_to_file.call_deferred(str(a).trim_prefix("\"").trim_suffix("\"")); return {"ok": true})
	if "--selftest" in OS.get_cmdline_user_args():
		_selftest.call_deferred()

func _selftest() -> void:
	print("HERO state ", JSON.stringify(dog.state()))
	var sk: Skeleton3D = dog.skel
	for n in ["hips", "neck", "head", "ear_L1", "ear_R1", "tail_1", "arm_L", "thigh_R"]:
		var i := sk.find_bone(n)
		var g := sk.get_bone_global_rest(i)
		print("HERO bone %s at %s dir %s" % [n, g.origin, g.basis.y.normalized()])
	for pose in [{"speed": 1.2, "sim": 1.0}, {"speed": 3.0, "sim": 1.0}, {"speed": 0.0, "want_sit": true, "sim": 1.5}, {"want_sit": false, "look_yaw": 0.7, "sim": 1.0}, {"kick": [6.0, 8.0], "sim": 0.15}]:
		var st := _hero_set(pose)
		print("HERO pose ", JSON.stringify(pose), " -> ", JSON.stringify(st))
	_hero_set({"reset": true, "speed": 3.0, "want_sit": false, "look_yaw": 0.0})
	var tr := []
	for i in 30:
		var st2 := _hero_set({"sim": 1.0 / 30.0})
		tr.append("%.2f/%.2f y%.4f b%.4f" % [st2["earL"][0], st2["earL"][1], st2["head_pos"][1], st2["bob"]])
	print("HERO trot earL ", " ".join(tr))
	_hero_set({"reset": true, "speed": 0.0, "look_yaw": -0.6, "sim": 1.0})
	tr = []
	_hero_set({"look_yaw": 0.6})
	for i in 30:
		var st3 := _hero_set({"sim": 1.0 / 30.0})
		tr.append("%.2f/%.2f" % [st3["earL"][0], st3["earL"][1]])
	print("HERO turn earL ", " ".join(tr))
	get_tree().quit()

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.13, 0.115, 0.1)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.66, 0.66, 0.7)
	e.ambient_light_energy = 0.55
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	we.environment = e
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -140, 0)   # from the dog's front left, above
	sun.light_energy = 0.78
	sun.light_color = Color(1.0, 0.97, 0.92)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.75
	sun.directional_shadow_max_distance = 4.0
	sun.shadow_normal_bias = 2.0
	sun.shadow_bias = 0.06
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)

## The page passes JSON text (a JavaScript object does not cross the bridge as a Dictionary).
func _arg(a) -> Dictionary:
	if a is Dictionary:
		return a
	if a is String:
		var v = JSON.parse_string(a)
		if v is Dictionary:
			return v
	return {}

func _v3(a) -> Vector3:
	return Vector3(float(a[0]), float(a[1]), float(a[2]))

func _cam(pos: Vector3, look: Vector3, fov := 38.0) -> void:
	cam.fov = fov
	cam.position = pos
	cam.look_at(look, Vector3.UP)

func _hero_set(a) -> Dictionary:
	var d := _arg(a)
	if d.has("reset"):
		dog.t = 0.0
		dog.phase = 0.0
		dog.sit_w = 0.0
		dog.yaw_c = 0.0
		dog.pitch_c = 0.0
		dog.jaw_bend = 0.0
		dog.have_prev = false
		for s in ["L", "R"]:
			dog.ears[s]["a"] = Vector2.ZERO
			dog.ears[s]["v"] = Vector2.ZERO
	for k in ["speed", "look_yaw", "look_pitch", "pleased", "phase", "sit_w", "jaw_bend"]:
		if d.has(k):
			dog.set(k, float(d[k]))
	for k in ["want_sit", "straighten", "frozen"]:
		if d.has(k):
			dog.set(k, bool(d[k]))
	if d.has("offsets"):
		dog.offsets = d["offsets"]
	if d.has("tail_side"):
		dog.sit_tail_side = float(d["tail_side"])
	if d.has("sit_style"):
		dog.set_sit_style(str(d["sit_style"]))
	if d.has("ch"):
		var c: Dictionary = d["ch"]
		if c.has("look") and c["look"] is Array:
			c["look"] = _v3(c["look"])
		dog.ch = c
	if d.has("kick"):
		dog.kick_ears(Vector2(float(d["kick"][0]), float(d["kick"][1])))
	if d.has("sim"):
		dog.simulate(float(d["sim"]))
	_draw_bones()
	return dog.state()

func _show(a) -> Dictionary:
	var d := _arg(a)
	if d.has("lump"):
		lump.visible = bool(d["lump"])
	if d.has("lump_pos"):
		lump.position = _v3(d["lump_pos"])
	if d.has("lump_yaw"):
		lump.rotation.y = deg_to_rad(float(d["lump_yaw"]))
	if d.has("dog"):
		dog.visible = bool(d["dog"])
	if d.has("dog_yaw"):
		dog.rotation.y = deg_to_rad(float(d["dog_yaw"]))
	if d.has("bones"):
		show_bones = bool(d["bones"])
	_draw_bones()
	return {"ok": true}

func _draw_bones() -> void:
	var im: ImmediateMesh = bones_mesh.mesh
	im.clear_surfaces()
	if not show_bones or not dog.ready_ok:
		return
	var sk: Skeleton3D = dog.skel
	sk.force_update_all_bone_transforms()
	im.surface_begin(Mesh.PRIMITIVE_LINES)
	for i in sk.get_bone_count():
		var p := sk.get_bone_parent(i)
		var a := sk.global_transform * sk.get_bone_global_pose(i).origin
		var tip := sk.global_transform * (sk.get_bone_global_pose(i) * Vector3(0, 0.03, 0))
		im.surface_add_vertex(a)
		im.surface_add_vertex(tip)
		if p >= 0:
			im.surface_add_vertex(sk.global_transform * sk.get_bone_global_pose(p).origin)
			im.surface_add_vertex(a)
	im.surface_end()

func _process(_dt: float) -> void:
	if show_bones:
		_draw_bones()
