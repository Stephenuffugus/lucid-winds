extends Node
## Biscuit Bandit step 11: the three layers, below, ground and above.
##
## Owns current_layer() and the signal layer_changed(layer). Going below is a
## little magic trick: the earth closes over the screen round the dog (a soft
## iris, 0.4 s), she is moved to the below entry, the side-on camera takes
## over, and the earth opens again (0.4 s) with her already there. Coming up is
## the same in reverse, with a puff of earth.
##
## No autoload: put one Layers node in the main scene (it joins group
## "layers"). Other lanes find it with
##   get_tree().get_first_node_in_group("layers")
## and guard every call with has_method / has_signal.

signal layer_changed(layer: String)
## The screen is fully earth: the safe moment to load or show a below set.
signal iris_closed(going: String)

const LAYERS := ["below", "ground", "above"]
const IRIS_SECONDS := 0.4
const IRIS_OPEN := 2.4       # hole radius (in screen heights) that clears every corner
const SOUNDS := {"down": "layer_earth_close", "up": "layer_earth_pop"}

@export var earth_color := Color(0.30, 0.20, 0.12)
@export var earth_dark := Color(0.19, 0.12, 0.07)

var _layer := "ground"
var _busy := false
var _canvas: CanvasLayer
var _rect: ColorRect
var _mat: ShaderMaterial


func _ready() -> void:
	add_to_group("layers")
	_canvas = CanvasLayer.new()
	_canvas.name = "EarthIris"
	_canvas.layer = 90   # above the game, below STORY's pause panel if that sits at 100
	add_child(_canvas)
	_rect = ColorRect.new()
	_rect.color = Color.WHITE
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_mat = ShaderMaterial.new()
	_mat.shader = preload("earth_iris.gdshader")
	_mat.set_shader_parameter("earth", earth_color)
	_mat.set_shader_parameter("earth_dark", earth_dark)
	_mat.set_shader_parameter("radius", IRIS_OPEN)
	_rect.material = _mat
	_rect.visible = false   # no full-screen draw except during the iris
	_canvas.add_child(_rect)


func current_layer() -> String:
	return _layer

func is_busy() -> bool:
	return _busy

## Set the layer without the iris (DOG or TOWN call set_layer("above") when she
## steps onto a walkable roof, and set_layer("ground") when she comes down).
func set_layer(layer: String) -> void:
	if not LAYERS.has(layer) or layer == _layer:
		return
	_layer = layer
	layer_changed.emit(layer)

## Nose into a taught molehill (or the brook with the otter): earth closes,
## she appears at entry (a Marker3D in a below set), the side camera takes over.
## entry may carry metadata the side camera reads: cam_min, cam_max (Vector2
## frame limits on the cut face) and cut_z (float, z of the cut face).
func go_below(entry: Node3D) -> void:
	if _busy or entry == null:
		return
	_busy = true
	_sound("down")
	await _iris(IRIS_OPEN, 0.0)
	iris_closed.emit("below")
	_frame_side_cam(entry)
	_move_dog_to(entry, true)
	set_layer("below")
	await get_tree().process_frame   # the side camera is current from here
	await _iris(0.0, IRIS_OPEN)
	_busy = false

## Up through a hill or the coal hatch: earth closes, she appears at exit (a
## Marker3D in the street), the street camera comes back, a puff of earth.
func come_up(exit: Node3D) -> void:
	if _busy or exit == null:
		return
	_busy = true
	await _iris(IRIS_OPEN, 0.0)
	iris_closed.emit("ground")
	_move_dog_to(exit, false)
	set_layer("ground")
	await get_tree().process_frame
	_sound("up")
	_puff(exit.global_position)
	await _iris(0.0, IRIS_OPEN)
	_busy = false


# ------------------------------------------------------------------ IRIS ---

func _iris(from: float, to: float) -> void:
	_rect.visible = true
	_set_radius(from)
	var tw := create_tween()
	tw.tween_method(_set_radius, from, to, IRIS_SECONDS).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)
	await tw.finished
	if to >= IRIS_OPEN:
		_rect.visible = false

## Each step re-centres the hole on the dog, so it follows her and the camera.
func _set_radius(r: float) -> void:
	_mat.set_shader_parameter("radius", r)
	var vp := get_viewport()
	var vp_size := vp.get_visible_rect().size
	_mat.set_shader_parameter("aspect", vp_size.x / maxf(vp_size.y, 1.0))
	var c := Vector2(0.5, 0.55)
	var cam := vp.get_camera_3d()
	var dog := _dog()
	if cam != null and dog != null:
		var p := dog.global_position + Vector3.UP * 0.3
		if not cam.is_position_behind(p):
			var px := cam.unproject_position(p)
			c = Vector2(px.x / maxf(vp_size.x, 1.0), px.y / maxf(vp_size.y, 1.0))
	_mat.set_shader_parameter("center", c.clamp(Vector2(0.1, 0.1), Vector2(0.9, 0.9)))


# ------------------------------------------------------------ THE WORLD ---

func _dog() -> Node3D:
	return get_tree().get_first_node_in_group("player_dog") as Node3D

## DOG may offer teleport_to(Transform3D) and set_side_on(bool) (movement in
## the X-Y plane below); without them we only move her.
func _move_dog_to(place: Node3D, side_on: bool) -> void:
	var dog := _dog()
	if dog == null:
		return
	if dog.has_method("teleport_to"):
		dog.call("teleport_to", place.global_transform)
	else:
		dog.global_position = place.global_position
	if dog.has_method("set_side_on"):
		dog.call("set_side_on", side_on)

func _frame_side_cam(entry: Node3D) -> void:
	var cam := get_tree().get_first_node_in_group("side_cam")
	if cam == null:
		return
	if cam.has_method("set_limits") and entry.has_meta("cam_min") and entry.has_meta("cam_max"):
		cam.call("set_limits", entry.get_meta("cam_min"), entry.get_meta("cam_max"))
	if entry.has_meta("cut_z"):
		cam.set("cut_z", float(entry.get_meta("cut_z")))

func _sound(key: String) -> void:
	var sfx := get_tree().get_first_node_in_group("sfx")
	if sfx != null and sfx.has_method("play_named") and SOUNDS.has(key):
		sfx.call("play_named", str(SOUNDS[key]))

## A puff of earth where she comes up (CPUParticles3D: fine in Compatibility).
func _puff(at: Vector3) -> void:
	var p := CPUParticles3D.new()
	var dot := SphereMesh.new()
	dot.radius = 0.035
	dot.height = 0.07
	dot.radial_segments = 6
	dot.rings = 3
	p.mesh = dot
	var mat := StandardMaterial3D.new()
	mat.albedo_color = earth_color
	mat.roughness = 1.0
	p.material_override = mat
	p.amount = 16
	p.lifetime = 0.7
	p.one_shot = true
	p.explosiveness = 0.9
	p.direction = Vector3.UP
	p.spread = 60.0
	p.initial_velocity_min = 1.0
	p.initial_velocity_max = 2.0
	p.gravity = Vector3(0, -7.0, 0)
	var host := get_tree().current_scene
	if host == null:
		host = self
	host.add_child(p)
	p.global_position = at
	p.emitting = true
	get_tree().create_timer(1.5).timeout.connect(p.queue_free)
