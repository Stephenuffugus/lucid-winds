extends Node3D
## main.gd: the proof sequence. Builds the set, Biscuit and the neighbour, then
## plays a fixed 13 second scene, frame by frame, so Godot's movie maker
## captures the same thing every run:
##   0.0  idle: breathing, tail wag, ear twitch, a sniff at the ground; the
##        first gust of the shared wind rolls across the lawn and the washing
##   1.9  the lady (at her door) says "Biscuit!": the dog notices her
##   2.9  anticipation (crouch, lean back), then a trot off in a curve through
##        the grass (lean, gait, ears and tail lag, a springy grass trail)
##   ~4.7 into a rotary gallop round the far end of the lawn
##   ~5.7 CUT to a side tracking shot: she gallops along the back of the lawn
##        towards the lady, skids to a hard stop (dust, shake, overshoot) and
##        the sparrows on the washing line burst up, circle and come back
##   ~7.9 CUT to the closing two-shot: she turns and sits, the lady goes stern
##        (brows down, mouth pursed, over-the-spectacles look) and wags her
##        finger "Tut tut!", the dog gulps, puppy brows, then tilts her head
##        (quizzical brows) and pants; a second gust passes through.
## Command line (after --):  --still  every life layer off (the "before")
##                            --stats=/path.json  write the measurements
##                            --seconds=13        length
##                            --trace=/path.csv   bone positions per frame
##                            --side / --lady     debug cameras
## Measurements are printed at the end either way.

const Dog := preload("res://dog/dog.gd")
const Neighbour := preload("res://neighbour/neighbour.gd")
const LifeSet := preload("res://set/set.gd")
const Juice := preload("res://kit/juice.gd")
const FollowCam := preload("res://kit/follow_cam.gd")
const Dust := preload("res://kit/dust.gd")
const Spring := preload("res://kit/spring.gd")
const Breath := preload("res://kit/breath.gd")

const PATH := [Vector3(-0.2, 0, -0.55), Vector3(0.55, 0, -0.3), Vector3(1.55, 0, -0.1), Vector3(2.6, 0, -0.3),
	Vector3(3.2, 0, -0.95), Vector3(3.1, 0, -1.9), Vector3(2.4, 0, -2.32), Vector3(1.3, 0, -2.4),
	Vector3(0.2, 0, -2.36), Vector3(-0.6, 0, -2.32), Vector3(-1.05, 0, -2.3)]
const LADY_POS := Vector3(-1.95, 0, -2.0)
## The side tracking shot starts here (index into PATH, as a fraction), and
## rides a rail parallel to the back wall.
const SIDE_FROM := 5.3
const SIDE_RAIL_BACK := 1.4
## Staging cheat: at the end both turn this far (radians) toward the camera,
## so their faces read; their heads still turn to each other.
const CHEAT := 0.6
const T_ANTIC := 2.9
const T_GO := 3.22
const TROT := 1.25
const RUN := 3.4
const BRAKE := 9.0

var still := false
var debug_side := false
var debug_lady := false
var seconds := 13.2
var stats_path := ""
var trace_path := ""
var _trace: FileAccess
var _footfalls: PackedStringArray = []
const TRACE_BONES := ["hips", "chest", "head", "paw_FL", "paw_FR", "paw_HL", "paw_HR", "tail5", "ear_L2", "lid_L"]

var dog: Dog
var lady: Neighbour
var world: LifeSet
var juice := Juice.new()
var cam: FollowCam
var dust: Dust
var bubble: Label3D

var _t := 0.0
var _frame := 0
var _pts := PackedVector3Array()
var _lens := PackedFloat32Array()
var _total := 0.0
var _s := 0.0
var _v := 0.0
var _stopped_at := -1.0
var _events := {}
var _yaw := 0.0
var _face_lady := 0.0
var _excite := 0.0
var lady_to_camera := false
var _birds_at := -1.0
var _opening_cut := false
var _shot := ""
var _shot_t := 0.0
var _side_s := 0.0
var _birds_up := false
var _cam_x := Spring.Float.new(1.9, 0.8, 0.5)
var _cam_look := Spring.Vec3.new(2.2, 0.85, 0.3)
var _cam_dog := Vector3.ZERO

# Measurements.
var _life_us: Array[int] = []
var _dog_us: Array[int] = []
var _lady_us: Array[int] = []
var _draws: Array[int] = []
var _prims: Array[int] = []
var _objects: Array[int] = []
var _frame_ms: Array[float] = []


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a == "--still":
			still = true
		elif a == "--side":
			debug_side = true
		elif a == "--lady":
			debug_lady = true
		elif a.begins_with("--stats="):
			stats_path = a.substr(8)
		elif a.begins_with("--trace="):
			trace_path = a.substr(8)
		elif a.begins_with("--seconds="):
			seconds = float(a.substr(10))
	world = LifeSet.new()
	add_child(world)
	_bake_path()
	_side_s = _lens[int(SIDE_FROM * 40.0)]
	dog = Dog.new()
	dog.name = "Biscuit"
	add_child(dog)
	dog.global_position = _pts[0]
	_yaw = _heading_at(0.0)
	dog.rotation.y = _yaw
	lady = Neighbour.new()
	lady.name = "Neighbour"
	add_child(lady)
	lady.global_position = LADY_POS
	var to_dog: Vector3 = (PATH[PATH.size() - 1] as Vector3) - LADY_POS
	lady.rotation.y = _cheat(atan2(-to_dog.x, -to_dog.z), _camera_side(), CHEAT)
	dust = Dust.new()
	add_child(dust)
	dog.stepped.connect(_on_dog_step)
	dog.gait.foot_planted.connect(func(leg: int, _at: Vector3, spd: float) -> void:
		if _trace != null:
			_footfalls.append("%.4f,%s,%.2f,%.3f" % [_t, ["FL", "FR", "HL", "HR"][leg], spd, dog.gait.phase]))
	dog.skidded.connect(_on_dog_skid)
	cam = FollowCam.new()
	cam.fov = 42.0
	cam.near = 0.05
	cam.juice = juice
	cam.target = dog
	add_child(cam)
	cam.make_current()
	bubble = Label3D.new()
	bubble.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble.font_size = 96
	bubble.pixel_size = 0.0022
	bubble.outline_size = 26
	bubble.modulate = Color(0.25, 0.12, 0.1)
	bubble.outline_modulate = Color(1.0, 0.97, 0.9)
	bubble.visible = false
	bubble.no_depth_test = true
	add_child(bubble)
	var alive := not still
	dog.alive = alive
	lady.alive = alive
	cam.alive = alive
	juice.enabled = alive
	dust.enabled = alive
	world.set_alive(alive)
	lady.look.set_target(dog.global_position + Vector3(0, 0.4, 0))


func _on_dog_step(at: Vector3, s: float) -> void:
	if s > 0.5:
		dust.puff(at, Vector3.UP, s * 0.35)


func _on_dog_skid(at: Vector3, s: float) -> void:
	dust.puff(at, -dog.global_transform.basis.z, s)
	# The world answers back: the skid sends the sparrows up off the line.
	if not _birds_up:
		_birds_up = true
		_birds_at = _t
		world.startle_birds(at)


# ------------------------------------------------------------------- path ---

func _bake_path() -> void:
	# Catmull-Rom through PATH, sampled every ~2 cm, with arc length.
	var n := PATH.size()
	for i in n - 1:
		var p0: Vector3 = PATH[maxi(i - 1, 0)]
		var p1: Vector3 = PATH[i]
		var p2: Vector3 = PATH[i + 1]
		var p3: Vector3 = PATH[mini(i + 2, n - 1)]
		for k in 40:
			var t := float(k) / 40.0
			var t2 := t * t
			var t3 := t2 * t
			var p := 0.5 * ((2.0 * p1) + (-p0 + p2) * t + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2 + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3)
			_pts.append(p)
	_pts.append(PATH[n - 1])
	_lens.append(0.0)
	for i in range(1, _pts.size()):
		_lens.append(_lens[i - 1] + _pts[i].distance_to(_pts[i - 1]))
	_total = _lens[_lens.size() - 1]


func _index_at(s: float) -> int:
	var lo := 0
	var hi := _lens.size() - 1
	while hi - lo > 1:
		var mid := (lo + hi) / 2
		if _lens[mid] <= s:
			lo = mid
		else:
			hi = mid
	return lo


func _pos_at(s: float) -> Vector3:
	var i := _index_at(clampf(s, 0.0, _total))
	var j := mini(i + 1, _pts.size() - 1)
	var seg := maxf(_lens[j] - _lens[i], 0.00001)
	return _pts[i].lerp(_pts[j], clampf((s - _lens[i]) / seg, 0.0, 1.0))


func _heading_at(s: float) -> float:
	var a := _pos_at(clampf(s - 0.05, 0.0, _total))
	var b := _pos_at(clampf(s + 0.05, 0.0, _total))
	var d := b - a
	return atan2(-d.x, -d.z)


## The side of the dog-lady line the closing camera is on (toward the front of
## the yard).
func _camera_side() -> Vector3:
	var u := LADY_POS - (PATH[PATH.size() - 1] as Vector3)
	u.y = 0.0
	u = u.normalized()
	var perp := Vector3(-u.z, 0.0, u.x)
	return perp if perp.z >= 0.0 else -perp


## Turns a facing yaw by `amount` toward a world direction (a stage "cheat").
static func _cheat(yaw: float, toward: Vector3, amount: float) -> float:
	var f1 := Vector3(-sin(yaw + amount), 0.0, -cos(yaw + amount))
	var f2 := Vector3(-sin(yaw - amount), 0.0, -cos(yaw - amount))
	return yaw + amount if f1.dot(toward) > f2.dot(toward) else yaw - amount


# --------------------------------------------------------------- sequence ---

func _once(key: String, at: float) -> bool:
	if _t >= at and not _events.has(key):
		_events[key] = true
		return true
	return false


## Beside her head, to camera right, re-anchored every frame so a cut does not
## leave the words over her face; further out in the low closing shot, where
## her head is big.
func _place_bubble() -> void:
	var bub_out := 0.62 if _shot == "close" else 0.5
	bubble.global_position = lady.global_position + Vector3(0.0, 1.62, 0.0) + cam.global_transform.basis.x * bub_out


func _say(text: String, seconds_shown: float) -> void:
	bubble.text = text
	bubble.visible = true
	_place_bubble()
	bubble.scale = Vector3.ONE
	if not still:
		Juice.punch_scale(bubble, 0.45, 0.5)
	_events["bubble_off"] = _t + seconds_shown


func _direct(dt: float) -> void:
	var dog_dt := juice.dt(dt, "dog")
	var alive := not still
	# The lady talks.
	if _once("biscuit", 1.9):
		_say("Biscuit!", 1.0)
		lady.talking = 1.0
		if alive:
			dog.look.set_target(lady.global_position + Vector3(0, 1.45, 0))
			dog.look.notice()
			dog.ear_perk = 1.0
			dog.happiness = 1.0
	if bubble.visible:
		_place_bubble()
	if _events.has("bubble_off") and _t > float(_events["bubble_off"]):
		bubble.visible = false
		_events.erase("bubble_off")
		lady.talking = 0.0
	if _t > 2.6 and lady.talking > 0.0 and not bubble.visible:
		lady.talking = 0.0
	# Idle business before the off.
	if alive:
		if _once("twitch", 0.75):
			dog.ear_twitch(true, 1.2)
		if _once("sniff", 0.95):
			dog.idle.start_sniff(0.8)
			dog.look.set_target(dog.global_position + dog.global_transform.basis * Vector3(0.15, 0.0, -0.55))
		if _once("twitch2", 2.55):
			dog.ear_twitch(false, 0.9)
		if _once("antic", T_ANTIC):
			dog.gait.anticipate(0.32)
			dog.look.set_target(_pos_at(1.2) + Vector3(0, 0.3, 0))
			dog.ear_perk = 0.4
	# Speed along the path.
	if _t >= T_GO and _stopped_at < 0.0:
		var since := _t - T_GO
		var want := TROT * smoothstep(0.0, 0.45, since)
		if since > 1.45:
			want = lerpf(TROT, RUN, smoothstep(1.45, 2.1, since))
		var remaining := _total - _s
		var brake_v := sqrt(2.0 * BRAKE * maxf(remaining, 0.0))
		if brake_v < want:
			if not _events.has("brake"):
				_events["brake"] = _t
				if alive:
					juice.add_trauma(0.55)
			want = brake_v
		_v = want
		_s = minf(_s + _v * dog_dt, _total)
		if _s >= _total - 0.002:
			_stopped_at = _t
			_v = 0.0
	# Place and turn the root.
	var p := _pos_at(_s)
	dog.global_position = p
	if _stopped_at < 0.0:
		if _s > 0.0:
			_yaw = _heading_at(_s)
	else:
		# After the stop she turns on the spot to face the lady (feet re-step).
		var to_lady := lady.global_position - p
		var face := _cheat(atan2(-to_lady.x, -to_lady.z), _camera_side(), CHEAT * 0.8)
		var since := _t - _stopped_at
		if alive:
			_face_lady = smoothstep(0.25, 1.0, since)
		else:
			_face_lady = 1.0 if since > 0.6 else 0.0
		_yaw = lerp_angle(_heading_at(_total), face, _face_lady)
	dog.rotation.y = _yaw
	if not alive:
		# Still mode keeps the dialogue so the comparison tells the same story.
		if _stopped_at >= 0.0 and _once("tut", _stopped_at + 1.15):
			_say("Tut tut!", 1.6)
		return
	# Looking where she goes; breath from running.
	if _t > T_GO and _stopped_at < 0.0:
		dog.look.set_target(_pos_at(_s + 1.3) + Vector3(0, 0.28, 0))
		dog.happiness = 0.8
		dog.ear_perk = 0.2
	_excite = move_toward(_excite, clampf(_v / RUN, 0.0, 1.0), dt * 1.2) if _v > 0.5 else move_toward(_excite, 0.0, dt * 0.12)
	dog.excite = _excite
	if _stopped_at >= 0.0:
		var since := _t - _stopped_at
		if _once("look_lady", _stopped_at + 0.15):
			dog.look.set_target(lady.global_position + Vector3(0, 1.45, 0))
		if _once("sit", _stopped_at + 0.55):
			dog.gait.sit = 1.0
		if _once("sit_squash", _stopped_at + 0.95):
			dog.squash.impact(0.32)
		if _once("tut", _stopped_at + 1.15):
			lady.tut_tut()
			# Caught: a local hit-stop freezes only the dog for a beat.
			juice.hit_stop(0.2, ["dog"])
			_say("Tut tut!", 1.6)
			lady.talking = 1.0
			dog.ear_perk = -0.6
			dog.happiness = 0.25
		if _once("gulp", _stopped_at + 2.05):
			# Cut to her: mouth snaps shut, puppy brows, ears flat.
			dog.gulp = 1.0
			dog.brow_lift = 0.9
		if _once("tilt", _stopped_at + 2.65):
			# A glance to camera with the quizzical tilt ("who, me?").
			dog.look.set_target(cam.global_position)
			dog.head_tilt = 0.42
			dog.ear_perk = 0.5
			dog.brow_lift = 0.35
		if _once("tilt2", _stopped_at + 3.7):
			dog.look.set_target(lady.global_position + Vector3(0, 1.45, 0))
			dog.head_tilt = -0.32
			dog.happiness = 0.7
		if _once("tilt3", _stopped_at + 4.8):
			# The button: she looks to camera, and a beat later so does the dog.
			dog.look.set_target(cam.global_position)
			dog.head_tilt = 0.18
			dog.happiness = 1.0
			dog.brow_lift = 0.0
		if _once("lady_cam", _stopped_at + 4.5):
			# She gives up: a look to camera, the stern face melts.
			lady_to_camera = true
			lady.soften = 1.0
		if since > 3.0:
			lady.talking = 0.0


func _camera_frame(dt: float) -> void:
	if debug_lady:
		cam.global_position = lady.global_position + lady.global_transform.basis * Vector3(0.6, 1.35, -1.7)
		cam.look_at(lady.global_position + Vector3(0, 1.15, 0), Vector3.UP)
		return
	if debug_side:
		var r := dog.global_transform.basis.x
		cam.global_position = dog.global_position + r * 1.25 + Vector3(0, 0.3, 0)
		cam.look_at(dog.global_position + Vector3(0, 0.25, 0), Vector3.UP)
		return
	# Which shot: open/follow, then a cut to the side tracking shot when she
	# leaves the far curve, then a cut to the closing two-shot as she turns.
	var shot := "follow"
	if _stopped_at >= 0.0 and _t >= _stopped_at + 2.0:
		shot = "close"
	elif _stopped_at >= 0.0 and _t >= _stopped_at + 0.9:
		shot = "pov"
	elif _s >= _side_s:
		shot = "side"
	if shot != _shot:
		_shot = shot
		_shot_t = 0.0
	else:
		_shot_t += dt
	if shot != "side":
		world.set_grass_near_cull(0.0)
	match shot:
		"side":
			_side_shot(dt)
		"pov":
			_pov_shot(dt)
		"close":
			_close_shot(dt)
		_:
			_follow_shot(dt)


func _follow_shot(dt: float) -> void:
	cam.fov = 42.0
	# Wide on the two of them at the start, closer while running.
	var run_k := 0.0
	if _t > T_GO:
		run_k = smoothstep(T_GO, T_GO + 1.0, _t)
	var wide := Vector3(0.5, 0.72, 1.8)
	var close := Vector3(0.45, 0.6, 1.7)
	cam.offset = wide.lerp(close, run_k)
	cam.look_height = lerpf(0.45, 0.3, run_k)
	# Opening two-shot from in front of the dog (her face, the lady behind),
	# held through the anticipation, then a cut on the action as she launches:
	# a slow blend here let her run straight into the lens.
	var open_w := 1.0 if _t < T_GO + 0.1 else 0.0
	if open_w == 0.0 and not _opening_cut:
		_opening_cut = true
		cam.snap()
	var sh := _two_shot(PATH[0], -1.0, 1.2, 1.45, 0.9, 0.62)
	cam.shot_pos = sh[0]
	cam.shot_look = sh[1]
	cam.shot_weight = open_w
	cam.step(dt)


## Side tracking: a dolly on a rail parallel to the back wall, at the dog's
## eye height, a touch ahead of her so she runs into the frame. The rail's
## position lags her a little (a spring), so the stop overshoots and settles
## like a real operator. Low and slightly up: the washing line and its
## sparrows sit at the top of frame.
func _side_shot(dt: float) -> void:
	var alive := not still
	var p := dog.global_position
	var rail_z := (PATH[7] as Vector3).z + SIDE_RAIL_BACK
	var lead := -0.34 * clampf(_v / RUN, 0.0, 1.0) - 0.08
	var want_x := p.x + lead
	if _shot_t == 0.0:
		_cam_x.reset(want_x)
		_cam_look.reset(Vector3(want_x, 0.55, p.z))
	# When the skid flushes the sparrows, the operator tilts up and widens a
	# touch to catch them bursting off the line, keeping the dog in the bottom.
	var up := 0.0
	if _birds_at >= 0.0 and alive:
		up = smoothstep(_birds_at - 0.05, _birds_at + 0.45, _t)
	var look_y := 0.55 + 0.15 * up
	var x := _cam_x.update(dt, want_x) if alive else want_x
	var look := _cam_look.update(dt, Vector3(x - 0.04, look_y, p.z)) if alive else Vector3(x - 0.04, look_y, p.z)
	cam.fov = 46.0 + 5.0 * up
	cam.global_position = Vector3(x, 0.32, rail_z)
	# Clear the foreground lawn between the lens and her paws.
	world.set_grass_near_cull(absf(p.z - rail_z) - 0.04)
	cam.look_at(look, Vector3.UP)
	_add_shake()


## "Tut tut!" from the dog's point of view: low, just behind her head,
## looking up at the lady, who looks straight down the lens. Her face is about
## 120 px tall at 844x390, so the stern brows and pursed mouth read.
func _pov_shot(_dt: float) -> void:
	var alive := not still
	var d := (PATH[PATH.size() - 1] as Vector3)
	var u := LADY_POS - d
	u.y = 0.0
	u = u.normalized()
	var pos := d - u * 0.16 - _camera_side() * 0.1 + Vector3(0, 0.46, 0)
	var look := LADY_POS + Vector3(0, 1.22, 0) - u * 0.05
	if alive:
		# The dog's head flinches back a touch on the "Tut tut!".
		var since := _t - _stopped_at
		pos -= u * 0.06 * smoothstep(1.1, 1.25, since) * (1.0 - smoothstep(1.4, 2.0, since))
		pos += Vector3(Breath.noise1(_t * 0.6, 63), Breath.noise1(_t * 0.5, 64), 0.0) * 0.008
	cam.fov = 40.0
	cam.global_position = pos
	cam.look_at(look, Vector3.UP)
	_add_shake()


## Closing two-shot: low, from just behind the dog's shoulder (a "dirty"
## two-shot). The lady looks down nearly into the lens, so her face is
## frontal and as big as a two-shot allows at 844x390 (about 65 px chin to
## crown); the dog's head fills the lower right, so her glance back to camera
## and her panting read too. A very slow creep in.
func _close_shot(_dt: float) -> void:
	var alive := not still
	var d := (PATH[PATH.size() - 1] as Vector3)
	var l := LADY_POS
	var u := l - d
	u.y = 0.0
	u = u.normalized()
	var perp := _camera_side()
	var pos := d - u * 0.95 + perp * 0.6 + Vector3(0, 0.28, 0)
	var look := l + Vector3(0, 1.0, 0) - perp * 0.15
	var since := _t - _stopped_at
	var creep := smoothstep(2.4, 5.6, since) if alive else 0.0
	if alive:
		pos += Vector3(Breath.noise1(_t * 0.45, 61), Breath.noise1(_t * 0.4, 62), 0.0) * 0.005
	look = look.lerp(l + Vector3(0, 1.06, 0) - perp * 0.1, creep)
	cam.fov = lerpf(41.0, 39.0, creep)
	cam.global_position = pos
	cam.look_at(look, Vector3.UP)
	_add_shake()


func _add_shake() -> void:
	if still:
		return
	cam.global_position += cam.global_transform.basis * juice.shake_offset()
	cam.rotate_object_local(Vector3.BACK, juice.shake_roll())


## Camera position and look point that frame the dog at dog_pos and the lady.
## side: which side of the dog-lady line (+1 left of the dog, -1 right).
func _two_shot(dog_pos: Vector3, side: float, out: float, back: float, height := 0.95, look_h := 0.6) -> Array:
	var d := LADY_POS - dog_pos
	d.y = 0.0
	d = d.normalized()
	var perp := Vector3(d.z, 0.0, -d.x) * side
	var pos := dog_pos - d * back + perp * out + Vector3(0, height, 0)
	var look := dog_pos.lerp(LADY_POS, 0.4) + Vector3(0, look_h, 0)
	return [pos, look]


func _process(delta: float) -> void:
	var dt := delta
	var t0 := Time.get_ticks_usec()
	juice.update(dt)
	_direct(dt)
	var t1 := Time.get_ticks_usec()
	dog.update_life(juice.dt(dt, "dog"))
	var t2 := Time.get_ticks_usec()
	# Her eyeline: into the lens in the dog's-eye shot and at the end; otherwise
	# at the dog, cheated a little high so her face stays open to the camera.
	if lady_to_camera or _shot == "pov":
		lady.look.set_target(cam.global_position)
	else:
		lady.look.set_target(dog.head_world() + Vector3(0, 0.3 if _stopped_at >= 0.0 else 0.0, 0))
	lady.update_life(dt)
	var t3 := Time.get_ticks_usec()
	var fwd := -dog.global_transform.basis.z
	var dog_push := dog.global_position + fwd * 0.08
	world.update(dt, dog_push, _v, [Vector4(lady.global_position.x, lady.global_position.z, 0.35, 0.8)])
	dog.wind_gust = world.wind.gust_at(dog.global_position)
	var sit_k := dog.gait.sit if not still else 0.0
	world.place_blob(0, dog.global_position + dog.global_transform.basis * Vector3(0, 0, 0.02 + 0.06 * sit_k), _yaw, Vector2(0.34, 0.62 - 0.12 * sit_k), 1.0)
	world.place_blob(1, lady.global_position, lady.rotation.y, Vector2(0.75, 0.6), 0.9)
	_camera_frame(dt)
	var t4 := Time.get_ticks_usec()
	if trace_path != "":
		_write_trace()
	_life_us.append((t1 - t0) + (t4 - t1))
	_dog_us.append(t2 - t1)
	_lady_us.append(t3 - t2)
	if _frame > 2:
		_draws.append(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME))
		_prims.append(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME))
		_objects.append(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
		_frame_ms.append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
	_t += dt
	_frame += 1
	if _t >= seconds:
		_report()
		get_tree().quit()


static func _avg_i(a: Array[int]) -> float:
	var s := 0.0
	for x in a:
		s += float(x)
	return s / maxf(1.0, float(a.size()))


static func _max_i(a: Array[int]) -> int:
	var m := 0
	for x in a:
		m = maxi(m, x)
	return m


static func _pct_i(a: Array[int], q: float) -> int:
	if a.is_empty():
		return 0
	var b := a.duplicate()
	b.sort()
	return b[clampi(int(q * float(b.size() - 1)), 0, b.size() - 1)]


## One CSV row per frame: world positions of a few bones, for jitter checks.
func _write_trace() -> void:
	if _trace == null:
		_trace = FileAccess.open(trace_path, FileAccess.WRITE)
		var head := PackedStringArray(["t"])
		for b in TRACE_BONES:
			head.append_array(PackedStringArray([b + "_x", b + "_y", b + "_z"]))
		_trace.store_line(",".join(head))
	var row := PackedStringArray(["%.4f" % _t])
	for b in TRACE_BONES:
		var p := dog.pose.world_origin(dog.pose.find(b)) if b != "lid_L" else Vector3(dog.idle.blink, dog.excite, dog.gait.speed)
		row.append_array(PackedStringArray(["%.5f" % p.x, "%.5f" % p.y, "%.5f" % p.z]))
	_trace.store_line(",".join(row))


func _report() -> void:
	var r := {
		"godot": Engine.get_version_info()["string"],
		"mode": "still" if still else "alive",
		"frames": _frame,
		"dog_triangles": dog.tris,
		"dog_draws": dog.draws,
		"lady_triangles": lady.tris,
		"lady_draws": lady.draws,
		"grass_blades": LifeSet.GRASS_BLADES,
		"grass_triangles": world.grass_tris,
		"sparrow_count": world.sparrows.count(),
		"sparrow_draws": 1,
		"sparrow_triangles": world.sparrows.tris,
		"smoke_draws": 1,
		"smoke_triangles": 2,
		"draw_calls_avg": _avg_i(_draws),
		"draw_calls_max": _max_i(_draws),
		"primitives_avg": _avg_i(_prims),
		"primitives_max": _max_i(_prims),
		"objects_avg": _avg_i(_objects),
		"life_script_us_avg": _avg_i(_life_us),
		"life_script_us_p95": _pct_i(_life_us, 0.95),
		"life_script_us_max": _max_i(_life_us),
		"dog_update_us_avg": _avg_i(_dog_us),
		"dog_update_us_p95": _pct_i(_dog_us, 0.95),
		"lady_update_us_avg": _avg_i(_lady_us),
		"lady_update_us_p95": _pct_i(_lady_us, 0.95),
	}
	print("LIFE_STATS ", JSON.stringify(r))
	if _trace != null:
		_trace.close()
		# Footfalls (touch-downs) next to the trace: t, leg, speed, gait phase.
		var ff := FileAccess.open(trace_path.get_basename() + "_footfalls.csv", FileAccess.WRITE)
		if ff != null:
			ff.store_line("t,leg,speed,phase")
			for line in _footfalls:
				ff.store_line(line)
			ff.close()
	if stats_path != "":
		var f := FileAccess.open(stats_path, FileAccess.WRITE)
		if f != null:
			f.store_string(JSON.stringify(r, "\t"))
			f.close()
