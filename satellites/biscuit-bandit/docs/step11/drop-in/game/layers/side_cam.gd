extends Camera3D
## Biscuit Bandit step 11: the side-on cutaway camera for the layer below.
##
## The below sets are built in the X-Y plane with their cut face at z = cut_z
## (the cake cut: earth bands, roots, the tunnel in front). This camera sits in
## front of that face looking along -Z, frames the dog side-on, leads her on X
## in the way she runs, and never goes inside the earth: its z never comes
## nearer the face than min_gap, and its frame is clamped to the set's limits
## so the screen never shows past the end of the earth bands.
##
## It takes over when Layers says "below" and hands back to the camera that
## was current before (the street camera) for any other layer.

@export var distance := 6.5          # metres in front of the cut face
@export var height := 0.6            # frame centre above the dog
@export var lead := 1.4              # look-ahead on X at full speed, metres
@export var lead_full_speed := 3.0   # her speed (m/s) that gives the full lead
@export var follow := 5.0            # higher is snappier
@export var lead_follow := 2.0       # how fast the lead swings round when she turns
@export var cut_z := 0.0             # z of the cut face
@export var min_gap := 1.5           # never nearer the cut face than this
@export var limit_min := Vector2(-40.0, -12.0)   # frame limits on the cut face (x, y)
@export var limit_max := Vector2(40.0, 2.0)
@export var pitch_degrees := -3.0    # a touch of look-down

var _prev_cam: Camera3D
var _lead_x := 0.0
var _vel_x := 0.0
var _last_x := 0.0
var _hook_tries := 0


func _ready() -> void:
	add_to_group("side_cam")
	fov = 34.0
	near = 0.1
	current = false
	set_process(false)
	_hook_layers()

## Finds Layers (group "layers") and listens; retries a few times if it loads later.
func _hook_layers() -> void:
	var layers := get_tree().get_first_node_in_group("layers")
	if layers != null and layers.has_signal("layer_changed"):
		if not layers.is_connected("layer_changed", _on_layer_changed):
			layers.connect("layer_changed", _on_layer_changed)
		return
	_hook_tries += 1
	if _hook_tries < 20:
		get_tree().create_timer(0.5).timeout.connect(_hook_layers)

func _on_layer_changed(layer: String) -> void:
	if layer == "below":
		take_over()
	else:
		hand_back()

## Frame limits for the set she is in (Layers passes the entry's metadata).
func set_limits(min_xy: Vector2, max_xy: Vector2) -> void:
	limit_min = min_xy
	limit_max = max_xy

func take_over() -> void:
	var cur := get_viewport().get_camera_3d()
	if cur != self:
		_prev_cam = cur
	_lead_x = 0.0
	_vel_x = 0.0
	var dog := _dog()
	if dog != null:
		_last_x = dog.global_position.x
	snap()
	make_current()
	set_process(true)

func hand_back() -> void:
	set_process(false)
	if not current:
		return
	if is_instance_valid(_prev_cam) and _prev_cam != self:
		_prev_cam.make_current()
	else:
		clear_current(true)

## Jump straight to the framed place (on entry, no swoop through the earth).
func snap() -> void:
	var dog := _dog()
	if dog == null:
		return
	global_transform = Transform3D(_look_basis(), _framed(dog.global_position, _lead_x))

func _process(delta: float) -> void:
	var dog := _dog()
	if dog == null or delta <= 0.0:
		return
	var x := dog.global_position.x
	# Her speed on X, smoothed; the lead follows it and swings round gently.
	_vel_x = lerpf(_vel_x, (x - _last_x) / delta, 1.0 - exp(-8.0 * delta))
	_last_x = x
	var want_lead := clampf(_vel_x / lead_full_speed, -1.0, 1.0) * lead
	_lead_x = lerpf(_lead_x, want_lead, 1.0 - exp(-lead_follow * delta))
	var goal := _framed(dog.global_position, _lead_x)
	var p := global_position.lerp(goal, 1.0 - exp(-follow * delta))
	p.z = goal.z   # depth never eases: it is always safely out of the earth
	global_transform = Transform3D(_look_basis(), p)

func _look_basis() -> Basis:
	return Basis.from_euler(Vector3(deg_to_rad(pitch_degrees), 0.0, 0.0))

## Where the camera should be for the dog at p with lead on X, clamped so the
## frame (at the cut face) stays inside the limits.
func _framed(p: Vector3, lead_x: float) -> Vector3:
	var depth := maxf(distance, maxf(min_gap, near + 0.05))
	var vp_size := get_viewport().get_visible_rect().size
	var aspect := vp_size.x / maxf(vp_size.y, 1.0)
	var half_h := depth * tan(deg_to_rad(fov) * 0.5)   # fov is vertical (keep_aspect height)
	var half_w := half_h * aspect
	var cx := _clamp_span(p.x + lead_x, limit_min.x + half_w, limit_max.x - half_w)
	var cy := _clamp_span(p.y + height, limit_min.y + half_h, limit_max.y - half_h)
	return Vector3(cx, cy, cut_z + depth)

## Clamp into [lo, hi]; if the set is narrower than the frame, centre it.
func _clamp_span(v: float, lo: float, hi: float) -> float:
	if lo > hi:
		return (lo + hi) * 0.5
	return clampf(v, lo, hi)

func _dog() -> Node3D:
	return get_tree().get_first_node_in_group("player_dog") as Node3D
