extends Node3D
## "Meet the dog": the generated dog on a plain floor, cycling what it can do (stand, walk, trot,
## sit, a head turn, a wag). Nothing to read. One finger (or the mouse) drags round it; two fingers
## pinch to come closer (or the wheel). Left alone for a few seconds, the camera drifts round by itself.
## Runs on its own (start scene res://hero/show.tscn) or as a room the phone build opens.

const HeroBody := preload("res://hero/hero_body.gd")

const DIST_MIN := 0.75
const DIST_MAX := 3.2
const PITCH_MIN := 0.04     # never under the floor
const PITCH_MAX := 1.25
const FOCUS := Vector3(0, 0.34, 0)

# the cycle: [seconds, speed, sit, look_yaw, look_pitch, pleased]
const CYCLE := [
	[3.0, 0.0, false, 0.0, 0.0, 0.5],
	[4.5, 1.2, false, 0.0, 0.0, 0.6],
	[4.5, 3.2, false, 0.0, 0.0, 0.8],
	[1.5, 0.0, false, 0.0, 0.0, 0.6],
	[2.2, 0.0, false, 0.7, 0.12, 0.6],
	[2.2, 0.0, false, -0.7, 0.0, 0.6],
	[4.5, 0.0, true, 0.0, 0.15, 0.7],
	[3.5, 0.0, true, 0.0, 0.2, 1.0],
	[1.5, 0.0, false, 0.0, 0.0, 0.6],
]

var dog: Node3D
var cam: Camera3D
var yaw := 2.55      # front three-quarter: the face toward the camera (the dog looks down -Z)
var pitch := 0.2
var dist := 1.5      # the whole head in frame, about a quarter of the screen high (1.1 cut the ears off at the top, seen 4 Dec 14:12)
var idle := 99.0
var touches := {}
var pinch0 := 0.0
var dist0 := 0.0
var step_i := 0
var step_t := 0.0

func _ready() -> void:
	_env()
	var floor_mi := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 6.0
	cm.bottom_radius = 6.0
	cm.height = 0.02
	cm.radial_segments = 48
	cm.rings = 1
	floor_mi.mesh = cm
	floor_mi.position.y = -0.01
	var fm := StandardMaterial3D.new()
	fm.albedo_color = Color(0.36, 0.31, 0.26)
	fm.roughness = 0.95
	floor_mi.material_override = fm
	add_child(floor_mi)
	dog = HeroBody.new()
	dog.name = "Dog"
	add_child(dog)
	cam = Camera3D.new()
	cam.fov = 40.0
	cam.near = 0.03
	add_child(cam)
	cam.current = true
	_place_cam()
	var br := get_node_or_null("/root/Bridge")
	if br:
		br.handle("show", _bridge)
		br.handle("hero", func(_a): return dog.state())
		br.handle("hero_scene", func(a): get_tree().change_scene_to_file.call_deferred(str(a).trim_prefix("\"").trim_suffix("\"")); return {"ok": true})
	if "--selftest" in OS.get_cmdline_user_args():
		_selftest.call_deferred()

func _selftest() -> void:
	var seen := {}
	for i in 60 * 32:
		_process(1.0 / 60.0)
		seen[dog.gait + ("/sit" if dog.want_sit else "")] = true
	print("SHOW gaits ", JSON.stringify(seen.keys()), " state ", JSON.stringify(dog.state()).left(300))
	print("SHOW shadow_proxy ", dog.shadow_mesh != null, " cast full ", dog.mesh.cast_shadow, " mouth ", dog.mouth.global_position, " head ", dog.head.global_position, " mouth_rest ", dog.mouth_rest)
	var sk: Skeleton3D = dog.skel
	for al in [1.0, 0.0]:
		dog.ch = {"ear_alert": al}
		for i in 120:
			dog.step(1.0 / 60.0)
		sk.force_update_all_bone_transforms()
		var r1: Transform3D = sk.get_bone_global_pose(sk.find_bone("ear_R1"))
		var r2: Transform3D = sk.get_bone_global_pose(sk.find_bone("ear_R2"))
		print("SHOW alert=", al, " alert_w ", dog.alert_w, " R1 ", r1.origin, " y ", r1.basis.y.normalized(), " R2 ", r2.origin, " y ", r2.basis.y.normalized(), " R2 len ", sk.get_bone_rest(sk.find_bone("ear_R2")).origin.length())
	for st in [true, false]:
		dog.straighten = st
		dog.ch = {}
		dog.want_sit = false
		dog.speed = 0.0
		for i in 120:
			dog.step(1.0 / 60.0)
		sk.force_update_all_bone_transforms()
		var hp: Transform3D = sk.get_bone_global_pose(sk.find_bone("head"))
		var tp: Transform3D = sk.get_bone_global_pose(sk.find_bone("tail_4"))
		print("SHOW straighten=", st, " head origin ", hp.origin, " head y ", hp.basis.y.normalized(), " tail4 ", tp.origin, " mouth ", dog.mouth.global_position)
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
	e.fog_enabled = true
	e.fog_light_color = Color(0.13, 0.115, 0.1)
	e.fog_density = 0.0
	e.fog_depth_begin = 3.5
	e.fog_depth_end = 6.0
	e.fog_mode = Environment.FOG_MODE_DEPTH
	we.environment = e
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-48, -140, 0)
	sun.light_energy = 0.78
	sun.light_color = Color(1.0, 0.97, 0.92)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.75
	sun.directional_shadow_max_distance = 4.0
	sun.shadow_normal_bias = 2.0
	sun.shadow_bias = 0.06
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)

func _process(dt: float) -> void:
	# the cycle
	step_t += dt
	var s: Array = CYCLE[step_i]
	if step_t >= float(s[0]):
		step_t = 0.0
		step_i = (step_i + 1) % CYCLE.size()
		s = CYCLE[step_i]
	var ch := {"tail_wag": float(s[5]), "tail_rate": 1.5 + 7.0 * float(s[5]), "tail_height": float(s[5]) * 0.6 - 0.1,
		"ear_alert": 1.0 if absf(float(s[3])) > 0.1 else 0.0}
	var lw: Vector3 = dog.global_transform * Vector3(float(s[3]) * 1.2, 0.5 + float(s[4]) * 1.2, -1.5)
	if absf(float(s[3])) > 0.01 or absf(float(s[4])) > 0.01:
		ch["look"] = lw
	dog.set_channels(ch)
	dog.animate(dt, float(s[1]), float(s[5]), bool(s[2]), false, false)
	# the camera drifts when left alone
	idle += dt
	if idle > 4.0 and touches.is_empty():
		yaw += dt * 0.12
	_place_cam()

func _place_cam() -> void:
	var off := Vector3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)) * dist
	var focus := FOCUS + Vector3(0, (DIST_MIN - dist) * 0.04, 0)
	cam.position = focus + off
	if cam.position.y < 0.05:
		cam.position.y = 0.05
	cam.look_at(focus, Vector3.UP)

func _drag(rel: Vector2) -> void:
	var k := 0.006 * 1280.0 / maxf(400.0, get_viewport().get_visible_rect().size.x)
	yaw -= rel.x * k
	pitch = clampf(pitch + rel.y * k, PITCH_MIN, PITCH_MAX)
	idle = 0.0

func _zoom(f: float) -> void:
	dist = clampf(dist * f, DIST_MIN, DIST_MAX)
	idle = 0.0

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		if ev.pressed:
			touches[ev.index] = ev.position
		else:
			touches.erase(ev.index)
		pinch0 = 0.0
		idle = 0.0
	elif ev is InputEventScreenDrag:
		touches[ev.index] = ev.position
		if touches.size() == 1:
			_drag(ev.relative)
		elif touches.size() >= 2:
			var k := touches.keys()
			var d: float = (touches[k[0]] as Vector2).distance_to(touches[k[1]])
			if pinch0 <= 0.0:
				pinch0 = d
				dist0 = dist
			elif d > 1.0:
				dist = clampf(dist0 * pinch0 / d, DIST_MIN, DIST_MAX)
				idle = 0.0
	elif ev is InputEventMouseMotion and (ev.button_mask & MOUSE_BUTTON_MASK_LEFT):
		_drag(ev.relative)
	elif ev is InputEventMouseButton and ev.pressed:
		if ev.button_index == MOUSE_BUTTON_WHEEL_UP:
			_zoom(0.9)
		elif ev.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			_zoom(1.1)

## For tests: {"yaw","pitch","dist"} sets the camera, {"step": i, "t": s} jumps the cycle.
func _bridge(a) -> Dictionary:
	var d: Dictionary = {}
	if a is Dictionary:
		d = a
	elif a is String:
		var v = JSON.parse_string(a)
		if v is Dictionary:
			d = v
	for k in ["yaw", "pitch", "dist"]:
		if d.has(k):
			set(k, float(d[k]))
	if d.has("step"):
		step_i = int(d["step"]) % CYCLE.size()
		step_t = float(d.get("t", 0.0))
	if d.has("idle"):
		idle = float(d["idle"])
	_place_cam()
	return {"ok": true, "step": step_i, "t": step_t, "yaw": yaw, "pitch": pitch, "dist": dist, "gait": dog.gait}
