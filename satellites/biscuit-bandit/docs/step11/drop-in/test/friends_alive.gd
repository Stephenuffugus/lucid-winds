extends Node3D
## Friends-alive test: the crow, mole and otter on a small patch of green by a
## brick wall at evening light, the stand-in dog walking past in front of them.
## A fixed, seeded script of events so a life-on and a life-off render line up:
##   0.9 s mole pops up      2.1 s she stops (at the left)   2.8 s she barks
##   4.1 s she walks on      4.6 s otter rolls onto its back
##   5.3 s mole goes under (she passes in front)   7.0 s mole peeks
##   7.8 s otter rolls back
## The crow's little hops come from the life layer itself (none with --still).
##
## Args (after --):  --still        life layer off (the step 11 idle only)
##                   --nofriends    no friends (to measure their draw calls)
##                   --seconds=N    quit after N seconds (default 10)
##                   --nocaption    no caption in the corner
##                   --light        the director's light look (no sun shadows, no fog)
##                   --only=<kind>  hide the other two friends (draw-call isolation)
##                   --debug, --census   print transforms / a node census

const CROW := preload("res://game/friends/crow.gd")
const MOLE := preload("res://game/friends/mole.gd")
const OTTER := preload("res://game/friends/otter.gd")
const DOG := preload("res://test/stub_dog.gd")
const SFX := preload("res://test/stub_sfx.gd")
const STORY := preload("res://test/stub_story.gd")
const MOLEHILL := preload("res://test/molehill.gd")

const CROW_AT := Vector3(-1.05, 0.0, -0.1)
const MOLE_AT := Vector3(0.0, 0.0, 0.05)
const OTTER_AT := Vector3(1.0, 0.0, -0.3)
const POND_R := 0.6
const DOG_Z := 1.5

var still := false
var no_friends := false
var seconds := 10.0
var caption := true

var t := 0.0
var dog: Node3D
var crow: Node3D
var mole: Node3D
var otter: Node3D
var director: BBLookDirector
var shadows: MultiMeshInstance3D
var _done := {}
var _metrics: Array[String] = []


func _ready() -> void:
	seed(42)
	for a in OS.get_cmdline_user_args() + OS.get_cmdline_args():
		var s := str(a)
		if s == "--still":
			still = true
		elif s == "--nofriends":
			no_friends = true
		elif s == "--nocaption":
			caption = false
		elif s.begins_with("--seconds="):
			seconds = float(s.get_slice("=", 1))

	add_child(SFX.new())
	add_child(STORY.new())

	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_SKY
	env.environment.sky = Sky.new()
	env.environment.sky.sky_material = ProceduralSkyMaterial.new()
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 12.0
	add_child(sun)

	var cam := Camera3D.new()
	cam.fov = 30.0
	add_child(cam)
	cam.look_at_from_position(Vector3(-0.2, 1.3, 2.45), Vector3(-0.2, 0.08, -0.35), Vector3.UP)

	_build_set()

	# The dog stand-in walks along the front, left to right.
	dog = DOG.new()
	dog.name = "Dog"
	dog.path = PackedVector3Array([Vector3(-2.6, 0.0, DOG_Z), Vector3(2.8, 0.0, DOG_Z)])
	dog.speed = 0.75
	add_child(dog)
	dog.global_position = Vector3(-2.6, 0.0, DOG_Z)

	if not no_friends:
		crow = _friend(CROW, CROW_AT, 20.0)
		mole = _friend(MOLE, MOLE_AT, 0.0)
		otter = _friend(OTTER, OTTER_AT, -20.0)

	# The look: sun, sky, grade, rim, all from the step 11 director at evening.
	var layer := CanvasLayer.new()
	layer.layer = 90
	add_child(layer)
	var grade := ColorRect.new()
	grade.set_anchors_preset(Control.PRESET_FULL_RECT)
	grade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var grade_mat := ShaderMaterial.new()
	grade_mat.shader = load("res://game/look/grade.gdshader")
	grade.material = grade_mat
	layer.add_child(grade)
	director = BBLookDirector.new()
	director.grade_rect = grade
	director.sun = sun
	director.world_env = env
	add_child(director)
	director.on_day_part("evening", 0.0)
	env.environment.fog_sky_affect = 0.2
	if OS.get_cmdline_user_args().has("--light"):
		director.set_full_look(false)
	get_tree().call_group("friend", "on_day_part", "evening", 0.0)

	if caption:
		var ui := CanvasLayer.new()
		ui.layer = 100
		add_child(ui)
		var lab := Label.new()
		lab.text = "life layer OFF (step 11 idle only)" if still else "life layer ON"
		lab.position = Vector2(14, 10)
		lab.add_theme_color_override("font_color", Color(1, 1, 1, 0.85))
		lab.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.6))
		ui.add_child(lab)

	if not no_friends:
		# Hand the timing to the script below, so both renders line up.
		mole.set("_act_clock", 999.0)
		otter.set("_roll_clock", 999.0)


func _friend(script: GDScript, at: Vector3, yaw_deg: float) -> Node3D:
	var f: Node3D = script.new()
	f.position = at
	f.rotation_degrees.y = yaw_deg
	if still:
		f.set("life_enabled", false)
	for a in OS.get_cmdline_user_args():
		if str(a).begins_with("--only=") and not str(a).ends_with(script.resource_path.get_file().get_basename()):
			f.visible = false
	add_child(f)
	f.call("load_state", {"step": 1})
	f.add_to_group("rim_hook")
	return f


func _build_set() -> void:
	# Ground patch (one draw), with worn earth by the pond, the hill and the path.
	var ground := MeshInstance3D.new()
	var gm := PlaneMesh.new()
	gm.size = Vector2(9.0, 7.0)
	ground.mesh = gm
	ground.position = Vector3(0.0, 0.0, -1.0)
	var gmat := ShaderMaterial.new()
	gmat.shader = load("res://test/ground.gdshader")
	gmat.set_shader_parameter("pond", Vector2(OTTER_AT.x, OTTER_AT.z))
	gmat.set_shader_parameter("pond_r", POND_R)
	gmat.set_shader_parameter("hill", Vector2(MOLE_AT.x, MOLE_AT.z))
	ground.material_override = gmat
	add_child(ground)

	# The pond (one draw): a disc just above the ground; the otter floats in it.
	var pond := MeshInstance3D.new()
	var pm := CylinderMesh.new()
	pm.top_radius = POND_R
	pm.bottom_radius = POND_R
	pm.height = 0.01
	pm.radial_segments = 40
	pond.mesh = pm
	pond.position = Vector3(OTTER_AT.x, 0.004, OTTER_AT.z)
	var wmat := ShaderMaterial.new()
	wmat.shader = load("res://test/water.gdshader")
	wmat.set_shader_parameter("centre", Vector2(OTTER_AT.x, OTTER_AT.z))
	wmat.set_shader_parameter("radius", POND_R)
	pond.material_override = wmat
	pond.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(pond)

	# The molehill (one draw), named so mole.gd finds it and twitches it.
	var hill := MeshInstance3D.new()
	hill.set_script(MOLEHILL)
	hill.name = "mole_home"
	var hm := SphereMesh.new()
	hm.radius = 0.5
	hm.height = 1.0
	hm.radial_segments = 16
	hm.rings = 8
	hill.mesh = hm
	hill.scale = Vector3(0.34, 0.11, 0.3)
	hill.position = MOLE_AT + Vector3(0.0, -0.01, 0.0)
	var hmat := StandardMaterial3D.new()
	hmat.albedo_color = Color(0.36, 0.26, 0.19)
	hmat.roughness = 1.0
	hill.material_override = hmat
	add_child(hill)

	# A low brick garden wall behind, and a house wall behind that (one draw each).
	var brick := ShaderMaterial.new()
	brick.shader = load("res://game/look/corner_surface.gdshader")
	brick.set_shader_parameter("base_color", Color(0.48, 0.30, 0.26))
	brick.set_shader_parameter("pattern", 1)
	brick.set_shader_parameter("wall_count", 0)
	var wall := MeshInstance3D.new()
	var wm := BoxMesh.new()
	wm.size = Vector3(9.0, 0.5, 0.25)
	wall.mesh = wm
	wall.position = Vector3(0.0, 0.25, -2.4)
	wall.material_override = brick
	add_child(wall)
	var render := ShaderMaterial.new()
	render.shader = load("res://game/look/corner_surface.gdshader")
	render.set_shader_parameter("base_color", Color(0.93, 0.87, 0.74))
	render.set_shader_parameter("pattern", 0)
	render.set_shader_parameter("wall_count", 0)
	var house := MeshInstance3D.new()
	var hsm := BoxMesh.new()
	hsm.size = Vector3(9.0, 3.2, 0.3)
	house.mesh = hsm
	house.position = Vector3(0.6, 1.6, -4.2)
	house.material_override = render
	add_child(house)

	# Grass tufts, one MultiMesh (one draw).
	var blade := PrismMesh.new()
	blade.size = Vector3(0.05, 0.09, 0.012)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = blade
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var spots: Array[Transform3D] = []
	var cols: Array[Color] = []
	while spots.size() < 160:
		var p := Vector3(rng.randf_range(-2.6, 2.6), 0.0, rng.randf_range(-1.75, 0.75))
		if Vector2(p.x - OTTER_AT.x, p.z - OTTER_AT.z).length() < POND_R + 0.2:
			continue
		if Vector2(p.x - MOLE_AT.x, p.z - MOLE_AT.z).length() < 0.35:
			continue
		if Vector2(p.x - CROW_AT.x, p.z - CROW_AT.z).length() < 0.3:
			continue
		var s := rng.randf_range(0.7, 1.4)
		var b := Basis(Vector3.UP, rng.randf() * TAU) * Basis(Vector3.RIGHT, rng.randf_range(-0.25, 0.25)) * Basis.from_scale(Vector3(s, s * rng.randf_range(0.8, 1.5), s))
		spots.append(Transform3D(b, p + Vector3(0, 0.04 * s, 0)))
		cols.append(Color(0.30, 0.42, 0.18).lerp(Color(0.46, 0.55, 0.24), rng.randf()))
	mm.instance_count = spots.size()
	for i in spots.size():
		mm.set_instance_transform(i, spots[i])
		mm.set_instance_color(i, cols[i])
	var tufts := MultiMeshInstance3D.new()
	tufts.multimesh = mm
	var tm := StandardMaterial3D.new()
	tm.vertex_color_use_as_albedo = true
	tm.roughness = 0.9
	tm.cull_mode = BaseMaterial3D.CULL_DISABLED
	tufts.material_override = tm
	tufts.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	if OS.get_cmdline_user_args().has("--tufts"):
		add_child(tufts)
	else:
		tufts.free()

	# Soft contact shadows under each friend and the dog (one MultiMesh, one draw).
	var quad := PlaneMesh.new()
	quad.size = Vector2.ONE
	var smm := MultiMesh.new()
	smm.transform_format = MultiMesh.TRANSFORM_3D
	smm.mesh = quad
	smm.instance_count = 3
	shadows = MultiMeshInstance3D.new()
	shadows.multimesh = smm
	var smat := ShaderMaterial.new()
	smat.shader = load("res://game/look/contact_shadow.gdshader")
	shadows.material_override = smat
	shadows.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(shadows)


func _process(delta: float) -> void:
	t += delta
	if OS.get_cmdline_user_args().has("--debug") and otter != null and fmod(t, 0.1) < delta:
		var v: Node3D = otter.get_node("Visual")
		var lf: Node = otter.get_node_or_null("Life")
		print("DBG t=%.2f otter vis.pos=%s rot=%s yaw=%.2f mood=%s | crow pos=%s hop=%s | mole vis.y=%.3f mood=%s" % [t, v.position, v.rotation, otter.rotation.y,
			otter.get("_mood"), crow.global_position, crow.get_node("Life").get("_hop_phase") if lf else "-",
			(mole.get_node("Visual") as Node3D).position.y, mole.get("_mood")])
	_script_events()
	_update_shadows()
	if OS.get_cmdline_user_args().has("--census") and _at("census", 1.0):
		var counts := {}
		for n in find_children("*", "", true, false):
			var key := n.get_class()
			if n is GeometryInstance3D and not (n as Node3D).is_visible_in_tree():
				key += "(hidden)"
			counts[key] = int(counts.get(key, 0)) + 1
		print("CENSUS ", counts)
	for m in [1.0, 5.0, 9.0]:
		if t >= m and not _done.has("m%s" % m):
			_done["m%s" % m] = true
			_metrics.append("t=%.0f draws=%d prims=%d" % [m,
				Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
				Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)])
	if t >= seconds and not _done.has("quit"):
		_done["quit"] = true
		print("ALIVE %s %s" % ["still" if still else ("nofriends" if no_friends else "alive"), ", ".join(_metrics)])
		if not no_friends:
			for f in [crow, mole, otter]:
				var mi: MeshInstance3D = f.get_node("Visual/Body")
				var tris := 0
				for s in mi.mesh.get_surface_count():
					tris += int((mi.mesh.surface_get_arrays(s)[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3.0)
				print("ALIVE %s: %d surfaces, %d tris, %d blend shapes, life=%s" % [f.call("kind"),
					mi.mesh.get_surface_count(), tris, mi.mesh.get_blend_shape_count(), f.has_node("Life")])
		get_tree().quit()


func _at(key: String, when: float) -> bool:
	if t >= when and not _done.has(key):
		_done[key] = true
		return true
	return false


func _script_events() -> void:
	if _at("stop", 2.1):
		dog.set("walking", false)
	if _at("bark", 2.8):
		dog.call("bark")
	if _at("walk", 4.1):
		dog.set("walking", true)
	if no_friends:
		return
	if _at("mole_up", 0.9):
		mole.call("new_routine")
		mole.call("_pop_up", "out")
		mole.set("_sniff_t", 2.0)
	if _at("mole_down", 5.3):
		mole.call("new_routine")
		mole.call("_go_under")
	if _at("mole_peek", 7.0):
		mole.call("new_routine")
		mole.call("_pop_up", "peek")
		mole.set("_sniff_t", 1.5)
	if _at("otter_roll", 4.6):
		otter.set("_roll_goal", PI)
	if _at("otter_back", 7.8):
		otter.set("_roll_goal", 0.0)
	mole.set("_act_clock", 999.0)
	otter.set("_roll_clock", 999.0)


func _update_shadows() -> void:
	var mm := shadows.multimesh
	var list: Array = [[dog, 0.62, 1.0]]
	if not no_friends:
		var crow_h := maxf(crow.global_position.y, 0.0)
		list.append([crow, 0.3 * (1.0 - crow_h * 2.5), 1.0 - crow_h * 3.0])
		var mv: Node3D = mole.get_node("Visual")
		list.append([mole, 0.3 if mv.visible else 0.0, 1.0])
	for i in mm.instance_count:
		if i >= list.size():
			mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ZERO), Vector3.ZERO))
			continue
		var n: Node3D = list[i][0]
		var size: float = list[i][1]
		var p := n.global_position
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(size, 1.0, size * 1.25)), Vector3(p.x, 0.012, p.z)))
