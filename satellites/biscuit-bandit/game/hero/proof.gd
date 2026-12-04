extends Node
## The proof: the dog lane's real game (main.tscn: the room, the dog brain, the chase camera, the
## loaf) with the dog wearing the generated body (hero_body.gd), put on from outside as the body
## contract says. Scripted moves for pictures: the bridge command `hero_proof {"do": name}` runs one,
## driving the real input actions, and pauses the game at its end so a picture can be taken;
## `hero_proof {}` answers {"done": bool, ...}. Nothing here edits the dog lane's files.

const MAIN := preload("res://main.tscn")
const HeroBody := preload("res://hero/hero_body.gd")

var g: Node3D
var body: Node3D
var run := ""
var f := 0
var done := true
var chs := {}
var close_cam: Camera3D
var close := {}
var info := {}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	g = MAIN.instantiate()
	g.process_mode = Node.PROCESS_MODE_PAUSABLE
	add_child(g)
	await get_tree().physics_frame
	body = HeroBody.wear(g.dog)
	close_cam = Camera3D.new()
	close_cam.fov = 34.0
	close_cam.near = 0.03
	add_child(close_cam)
	Bridge.handle("hero_proof", _cmd)
	Bridge.handle("hero_scene", func(a): get_tree().paused = false; get_tree().change_scene_to_file.call_deferred(str(a).trim_prefix("\"").trim_suffix("\"")); return {"ok": true})
	if "--selftest" in OS.get_cmdline_user_args():
		_selftest.call_deferred()

func _arg(a) -> Dictionary:
	if a is Dictionary:
		return a
	if a is String:
		var v = JSON.parse_string(a)
		if v is Dictionary:
			return v
	return {}

func _cmd(a) -> Dictionary:
	var d := _arg(a)
	if d.has("do"):
		_start(str(d["do"]), d)
	return _report()

func _report() -> Dictionary:
	var dg: Node = g.dog
	return {"done": done, "run": run, "f": f, "gait": body.gait, "speed": snappedf(dg.ground_speed, 0.01),
		"carrying": dg.carrying.kind if dg.carrying else "", "sitting": dg.sitting, "barks": dg.bark_count,
		"mouth": [snappedf(dg.mouth_pos().x, 0.01), snappedf(dg.mouth_pos().y, 0.01), snappedf(dg.mouth_pos().z, 0.01)],
		"info": info, "perf": Bridge.perf()}

func _place(p: Vector3, yaw: float) -> void:
	var dg: Node = g.dog
	if dg.carrying:
		dg.drop(true)
	if dg.sitting:
		dg.toggle_sit()
	dg.global_position = p
	dg.velocity = Vector3.ZERO
	dg.speed = 0.0
	dg.heading = yaw
	dg.rotation.y = yaw
	g.cam.cam_yaw = yaw
	g.cam.snap()

func _release() -> void:
	for a in ["move_left", "move_right", "move_forward", "move_back", "sprint", "walk"]:
		Input.action_release(a)

## Hold the stick toward a world direction, relative to the live camera (as the rule tests do).
func _stick(dir: Vector3, mag := 1.0) -> void:
	var cy: float = g.cam.cam_yaw
	var fwd := Vector3(-sin(cy), 0, -cos(cy))
	var right := Vector3(cos(cy), 0, -sin(cy))
	var dv := Vector3(dir.x, 0, dir.z).normalized() * mag
	var vx := dv.dot(right)
	var vy := -dv.dot(fwd)
	for a in ["move_left", "move_right", "move_forward", "move_back"]:
		Input.action_release(a)
	if vx > 0.0: Input.action_press("move_right", vx)
	if vx < 0.0: Input.action_press("move_left", -vx)
	if vy > 0.0: Input.action_press("move_back", vy)
	if vy < 0.0: Input.action_press("move_forward", -vy)

func _start(name: String, d: Dictionary) -> void:
	get_tree().paused = false
	_release()
	run = name
	f = 0
	done = false
	info = {}
	chs = d.get("ch", {})
	close = d.get("close", {})
	if d.has("lids"):
		body.lids_on = bool(d["lids"])
	body.visible = not bool(d.get("hide_body", false))   # to measure what the body costs in a view
	if body.mesh:
		body.mesh.lod_bias = float(d.get("lod_bias", 1.0))
	close_cam.current = false
	g.cam.current = true
	g.cam.opening = false
	var start := Vector3(-4.0, 0.02, 0.6)
	if d.has("at"):
		start = Vector3(float(d["at"][0]), float(d["at"][1]), float(d["at"][2]))
	_place(start, -PI * 0.5)
	if name == "carry" or name == "carry_stand":
		var it = g.items["loaf"]
		g.dog.grab(it)
	if name == "drop":
		g.dog.grab(g.items["loaf"])

func _physics_process(_dt: float) -> void:
	if body and not chs.is_empty():
		body.set_channels(chs)
	if done or run == "":
		return
	f += 1
	var dg: Node = g.dog
	var end := 60
	match run:
		"stand", "carry_stand":
			end = int(chs.get("frames", 50)) if chs.has("frames") else 50
		"trot", "carry":
			_stick(Vector3(1, 0, 0))
			end = 70
		"sprint":
			Input.action_press("sprint")
			_stick(Vector3(1, 0, 0))
			end = 60
		"turn":
			# trot along +x, then the stick hard to the left (toward -z): caught mid-turn
			if f < 50:
				_stick(Vector3(1, 0, 0))
			else:
				_stick(Vector3(0, 0, -1))
			end = 59
		"sit":
			if f == 2:
				dg.toggle_sit()
			end = 110
		"bark":
			if f == 10:
				dg.bark()
			end = 16
		"drop":
			if f == 10:
				dg.act()
			end = 40
	if f >= end:
		_release()
		info = {"carrying": dg.carrying.kind if dg.carrying else "", "sitting": dg.sitting, "gait": body.gait,
			"speed": snappedf(dg.ground_speed, 0.01), "barks": dg.bark_count}
		if close.has("pos"):
			var xf: Transform3D = dg.global_transform
			close_cam.fov = float(close.get("fov", 34.0))
			close_cam.global_position = xf * _v3(close["pos"])
			close_cam.look_at(xf * _v3(close["look"]), Vector3.UP)
			close_cam.current = true
		else:
			# The live chase camera, snapped to where it rests (on this software-drawn box it lags far
			# behind: 8 physics steps per drawn frame). Mid-turn it is left a little behind the turn.
			var behind: float = dg.heading
			if run == "turn":
				behind = lerp_angle(-PI * 0.5, dg.heading, 0.3)
			g.cam.cam_yaw = behind + float(close.get("cam_yaw_add", 0.0))
			g.cam.idle_t = 0.0
			g.cam.snap()
		done = true
		get_tree().paused = true

func _v3(a) -> Vector3:
	return Vector3(float(a[0]), float(a[1]), float(a[2]))

## Headless: every scripted move once, printing what the dog brain reports with this body on.
func _selftest() -> void:
	for nm in ["trot", "sprint", "turn", "carry", "drop", "sit", "bark", "stand"]:
		_start(nm, {"ch": {"ear_alert": 0.0, "tail_spin": 1.0} if nm == "stand" else {}, "at": [-4.2, 0.02, 1.0] if nm == "sprint" else [-4.0, 0.02, 0.6]})
		while not done:
			await get_tree().physics_frame
		print("PROOF ", nm, " ", JSON.stringify(_report()).left(200), " alert_w ", body.alert_w, " ch ", body.ch, " cam ", g.cam.global_position, " dog ", g.dog.global_position)
	get_tree().paused = false
	get_tree().quit()
