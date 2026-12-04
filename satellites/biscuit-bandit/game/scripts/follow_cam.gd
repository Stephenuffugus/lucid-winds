extends Camera3D
## Third-person follow camera. The canon (C§11, 04 §2) had explore boom 2.6 /
## FOV 70, sprint 3.2 / 80, heavy 2.9 / 70: the dog was a fifth of the screen
## or less. The dog is the star (4 Dec afternoon): at 844 x 390 it stands at
## 33 % of the screen's height and a full sprint never drops under 24 % (the
## rule test dog_share measures the drawn body through this camera):
##   Explore  boom 2.0  pivot 0.48  FOV 58  pitch -9   spring 6 Hz
##   Sprint   boom 1.6  pivot 0.48  FOV 60  pitch -9.5 spring 8 Hz (brief 79: at a
##            sprint she was small and her ears read as wings; now she never
##            drops under 28 % of the height at 844 x 390, at a walk, trot or sprint;
##            the mode's numbers ease in and out over about 0.4 s, no snap)
##   Heavy    boom 2.2  pivot 0.52  FOV 60  pitch -10  spring 5 Hz
##   Table    boom 1.1  pivot 0.40  FOV 72  pitch +2   (Tablecloth Cam: under the table)
## The room need not have a table (the street has none): the Tablecloth fade
## runs only when the room offers table_top_mat, TABLE_CENTER and TABLE_SIZE.
## A 0.12 m sphere cast pulls the boom in at once and lets it out over 0.5 s,
## never below 0.7 m. Auto-follow behind the dog; the player may orbit;
## auto-centre after 2.5 s idle (always on in Simple Controls).

const MODES := {
	"explore": {"boom": 2.0, "pivot": 0.48, "fov": 58.0, "pitch": -9.0, "hz": 6.0},
	"sprint": {"boom": 1.6, "pivot": 0.48, "fov": 60.0, "pitch": -9.5, "hz": 8.0},
	"heavy": {"boom": 2.2, "pivot": 0.52, "fov": 60.0, "pitch": -10.0, "hz": 5.0},
	"table": {"boom": 1.1, "pivot": 0.4, "fov": 72.0, "pitch": 2.0, "hz": 7.0},
}
const MIN_BOOM := 0.7

var dog: Dog
var room: Node3D
var mode := "explore"
var cam_yaw := 0.0
var user_pitch := 0.0
var boom := 2.6
var cur_boom := 2.6
var pivot_h := 0.55
var pitch := -8.0
var fov_t := 70.0
var hz := 6.0
var pivot := Vector3.ZERO
var idle_t := 10.0           # seconds since the player touched the camera
var portrait := false
## The opening frame: closer and lower, so the dog is big enough to love. It
## eases out to the canon numbers the first time the dog moves or the player
## turns the camera.
var opening := false
## The portrait: after FRONT_AFTER still seconds (no thumb, no camera touch) the
## camera drifts round to the dog's face; the dog looks into the lens. The first
## touch ends it: the dog runs off away from the lens and the follow swings in.
const FRONT_AFTER := 5.0
var front_w := 0.0
var front_yaw := 0.0             # held while the dog spins after its tail
## Test pictures only: hold the camera at a dog-relative place
## {"yaw_off": radians from behind (PI = in front), "boom", "h", "look_h"}.
var shot = null
const OPEN_BOOM := 1.4
const OPEN_PIVOT := 0.42
var probe: SphereShape3D

func _ready() -> void:
	probe = SphereShape3D.new()
	probe.radius = 0.12
	near = 0.05
	far = 40.0

func snap() -> void:
	if opening:
		boom = OPEN_BOOM
		pivot_h = OPEN_PIVOT
	pivot = dog.global_position + Vector3(0, pivot_h, 0)
	cur_boom = boom
	_place(1.0)

## Player orbit input (radians).
func orbit(dyaw: float, dpitch: float) -> void:
	cam_yaw += dyaw
	user_pitch = clampf(user_pitch + dpitch, -0.6, 0.5)
	idle_t = 0.0
	opening = false

func _physics_process(dt: float) -> void:
	if dog == null:
		return
	idle_t += dt
	var new_mode := "explore"
	if dog.in_cover():
		new_mode = "table"
	elif dog.carrying and dog.carrying.heavy:
		new_mode = "heavy"
	elif dog.ground_speed > 4.6:
		new_mode = "sprint"
	mode = new_mode
	var m: Dictionary = MODES[mode]
	if opening and dog.ground_speed > 0.6:
		opening = false
	if shot is Dictionary:
		_place_shot(shot)
		return
	var still: float = dog.still_time() if dog.has_method("still_time") else 0.0
	var want_front := not opening and still >= FRONT_AFTER and idle_t >= FRONT_AFTER and not dog.in_cover()
	front_w = move_toward(front_w, 1.0 if want_front else 0.0, dt * (0.4 if want_front else 2.0))
	dog.look_hint = global_position if front_w > 0.35 else null
	var k := 1.0 - exp(-dt * 2.5)
	if opening:
		k = 0.0
	# upright: a little further back and looking further down, so the floor
	# (where the dog is) fills the tall screen instead of the ceiling
	boom = lerpf(boom, lerpf(m["boom"] + (0.3 if portrait else 0.0), 1.35, front_w), k)
	pivot_h = lerpf(pivot_h, lerpf(m["pivot"], 0.45, front_w), k)
	pitch = lerpf(pitch, lerpf(m["pitch"] - (9.0 if portrait and mode != "table" else 0.0), -3.0, front_w), k)
	fov_t = lerpf(fov_t, m["fov"], k)
	hz = m["hz"]
	# auto-follow: swing round behind the dog as it moves; faster when idle long
	var behind := dog.heading
	var follow := 0.0
	var off := wrapf(behind - cam_yaw, -PI, PI)
	if idle_t > 1.5:
		follow = 0.35 + 0.45 * dog.ground_speed
		if idle_t > 2.5 and dog.ground_speed > 0.3:
			follow += 0.8
		# Swing in behind only while the dog runs roughly away from the lens.
		# Running sideways or toward the camera, it holds still: otherwise a thumb
		# held to one side would chase a turning camera round in circles.
		var al := maxf(0.0, cos(off))
		follow *= 0.1 + 0.9 * al * al
	if mode == "table":
		follow = maxf(follow, 2.5)
	if front_w > 0.0 and want_front:
		# drift round to the front, slowly, for the portrait (not chasing the tail chase)
		if dog.mood.chase_t <= 0.0 and dog.mood.fall_t <= 0.0:
			front_yaw = dog.heading + PI
		off = wrapf(front_yaw - cam_yaw, -PI, PI)
		follow = 0.7
	cam_yaw = wrapf(cam_yaw + off * (1.0 - exp(-dt * follow)), -PI, PI)
	if idle_t > 2.5:
		user_pitch = move_toward(user_pitch, 0.0, dt * 0.4)
	var target := dog.global_position + Vector3(0, pivot_h, 0)
	var ks := 1.0 - exp(-dt * TAU * hz * 0.5)
	pivot = pivot.lerp(target, ks)
	_place(dt)

func _place(dt: float) -> void:
	var p := deg_to_rad(pitch) + user_pitch
	var look := Vector3(-sin(cam_yaw) * cos(p), sin(p), -cos(cam_yaw) * cos(p))
	var want := pivot - look * boom
	# sphere cast from the pivot to where the camera wants to be
	var q := PhysicsShapeQueryParameters3D.new()
	q.shape = probe
	q.transform = Transform3D(Basis(), pivot)
	q.motion = want - pivot
	q.collision_mask = Mk.L_WORLD
	q.exclude = [dog.get_rid()]
	var r := get_world_3d().direct_space_state.cast_motion(q)
	var free_d := boom * (r[0] if r.size() > 0 else 1.0)
	free_d = maxf(free_d, MIN_BOOM)
	if free_d < cur_boom:
		cur_boom = free_d                       # pull in at once
	else:
		cur_boom = minf(free_d, cur_boom + boom / 0.5 * dt)   # ease out over 0.5 s
	global_position = pivot - look * cur_boom
	look_at(pivot + look * 2.0, Vector3.UP)
	var f := fov_t
	if portrait:
		keep_aspect = Camera3D.KEEP_WIDTH
		f = f + 8.0
	else:
		keep_aspect = Camera3D.KEEP_HEIGHT
	fov = f
	# Tablecloth Cam: a table top within 1.2 m of the lens dithers to 20%
	var tm = _table_mat()
	if tm:
		var near_top := global_position.y < 0.95 and _near_table(1.2)
		var a: float = tm.albedo_color.a
		var want_a := 0.2 if near_top else 1.0
		var na := move_toward(a, want_a, dt * 3.0)
		if na != a:
			var c: Color = tm.albedo_color
			c.a = na
			tm.albedo_color = c

## The room's table, if it has one: [centre, size] from its constants, else [].
var _table = null
func _table_info() -> Array:
	if _table == null:
		_table = []
		var sc = room.get_script() if room else null
		if sc:
			var cm: Dictionary = sc.get_script_constant_map()
			if cm.has("TABLE_CENTER") and cm.has("TABLE_SIZE"):
				_table = [cm["TABLE_CENTER"], cm["TABLE_SIZE"]]
	return _table

func _table_mat() -> StandardMaterial3D:
	if room == null or _table_info().is_empty():
		return null
	var m = room.get("table_top_mat")
	return m as StandardMaterial3D if m is StandardMaterial3D else null

func _place_shot(sh: Dictionary) -> void:
	var yaw: float = dog.heading + float(sh.get("yaw_off", 0.0))
	var b: float = sh.get("boom", 1.2)
	var h: float = sh.get("h", 0.5)
	var target: Vector3 = dog.global_position + Vector3(0, float(sh.get("look_h", 0.42)), 0)
	global_position = dog.global_position + Vector3(-sin(yaw) * -b, h, -cos(yaw) * -b)
	look_at(target, Vector3.UP)
	keep_aspect = Camera3D.KEEP_HEIGHT
	fov = sh.get("fov", 50.0)
	cam_yaw = yaw
	if sh.get("look_at_lens", false):
		dog.look_hint = global_position

func _near_table(m: float) -> bool:
	var ti := _table_info()
	if ti.is_empty():
		return false
	var tc: Vector3 = ti[0]
	var ts: Vector3 = ti[1]
	var dx := maxf(absf(global_position.x - tc.x) - ts.x * 0.5, 0.0)
	var dz := maxf(absf(global_position.z - tc.z) - ts.z * 0.5, 0.0)
	return sqrt(dx * dx + dz * dz) < m

## Can the player see the dog? On screen and not hidden behind a wall.
func dog_visible() -> Dictionary:
	var vp := get_viewport().get_visible_rect().size
	var pts := [dog.global_position + Vector3(0, 0.4, 0), dog.mouth_pos()]
	var on := 0
	var clear := 0
	for p in pts:
		if is_position_behind(p):
			continue
		var s := unproject_position(p)
		if s.x >= 0 and s.y >= 0 and s.x <= vp.x and s.y <= vp.y:
			on += 1
		var q := PhysicsRayQueryParameters3D.create(global_position, p, Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
		if get_world_3d().direct_space_state.intersect_ray(q).is_empty():
			clear += 1
	var c := unproject_position(dog.global_position + Vector3(0, 0.35, 0))
	return {"on_screen": on, "clear": clear, "screen": [snappedf(c.x / vp.x, 0.01), snappedf(c.y / vp.y, 0.01)]}

func snapshot() -> Dictionary:
	var d := dog_visible()
	d["mode"] = mode
	d["boom"] = snappedf(cur_boom, 0.01)
	d["pos"] = Item._v(global_position)
	d["yaw"] = snappedf(cam_yaw, 0.001)
	d["fov"] = snappedf(fov, 0.1)
	var tm := _table_mat()
	d["table_alpha"] = snappedf(tm.albedo_color.a, 0.01) if tm else 1.0
	d["front"] = snappedf(front_w, 0.01)
	d["opening"] = opening
	return d
