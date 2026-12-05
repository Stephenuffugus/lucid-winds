extends Node3D
## A small white puff (CAST lane): the baker's floury hands dusted on her apron.
## Grows and fades in 0.7 s, then frees itself. One small draw while it lasts.

var _t := 0.0
var _m: MeshInstance3D
var _mat: StandardMaterial3D

func _ready() -> void:
	add_to_group("cast_puff")
	_m = MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 0.05
	sm.height = 0.1
	sm.radial_segments = 8
	sm.rings = 4
	_m.mesh = sm
	_mat = StandardMaterial3D.new()
	_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_mat.albedo_color = Color(0.98, 0.97, 0.94, 0.75)
	_m.material_override = _mat
	_m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_m)

func _process(dt: float) -> void:
	_t += dt
	var k := _t / 0.7
	_m.scale = Vector3.ONE * (1.0 + 3.0 * k)
	_m.position = Vector3(0, 0.12 * k, 0)
	_mat.albedo_color.a = 0.75 * (1.0 - k)
	if k >= 1.0:
		queue_free()
