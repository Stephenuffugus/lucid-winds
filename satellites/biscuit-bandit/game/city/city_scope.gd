class_name CityScope
extends Node3D
## THE TELESCOPE ON THE ROOF (CITY lane, 5 Dec second shift). A brass telescope on a
## stone stand at the east railing, pointing at the statue. The stand's top is a paw
## rest 0.72 m up: she walks up to it and stops, or presses Grab (or says hello), and
## puts her front paws up on it (the DOG lane's `paws_up`); when her paws land the
## view goes into the eyepiece for SECONDS: a round picture, the statue close and
## whole, the torch lit. Then back. Part of the roof chunk (it goes with it).
## The close statue is the island's own (built once at load by the host, hidden, shown
## only through the eyepiece), so the far shape is never what she sees up close.

const SECONDS := 4.5
const REST_H := 0.72
const STILL_S := 0.5             # stopped in front of it this long: up she goes
var main: Node3D
var foot := Vector3.ZERO         # the stand's foot (the middle)
var aim := Vector3.ZERO          # what it points at
var cam: Camera3D
var _prev_cam: Camera3D
var overlay: CanvasLayer
var t := -1.0                    # seconds into the look; -1: not looking
var looks := 0
var _still := 0.0
var _armed := true
var _wait_paws := false
var greetable := true
var tube: MeshInstance3D

func setup(m: Node3D, at: Vector3, target: Vector3) -> void:
	main = m
	foot = at
	aim = target

func _ready() -> void:
	name = "Telescope"
	add_to_group("greetable")
	var g := CityGeo.new()
	g.begin("scope")
	var stone := Color(0.7, 0.66, 0.58)
	var brass := Color(0.86, 0.66, 0.3)
	# the stand: a stone block with a rounded cap she can put her paws on, a step of brass round its top
	g.box(Vector3(0.5, REST_H - 0.06, 0.5), foot + Vector3(0, (REST_H - 0.06) * 0.5, 0), stone)
	g.cyl(0.36, 0.06, foot + Vector3(0, REST_H - 0.06, 0), stone.lightened(0.08), 1.0, 10)
	g.cyl(0.37, 0.02, foot + Vector3(0, REST_H - 0.025, 0), brass, 1.0, 10)
	# the pivot and the column
	g.rod(foot + Vector3(0, REST_H, 0), foot + Vector3(0, REST_H + 0.42, 0), 0.05, Color(0.25, 0.27, 0.3), 6)
	g.sph(0.08, foot + Vector3(0, REST_H + 0.45, 0), brass, Vector3.ONE, 6, 3)
	var mi := MeshInstance3D.new()
	mi.name = "Stand"
	mi.mesh = g.one_mesh()
	mi.material_override = CityGeo.city_mat()
	add_child(mi)
	# the tube: its own mesh so it can follow her eye a little
	var tg := CityGeo.new()
	tg.begin("tube")
	tg.rod(Vector3(0, 0, 0.42), Vector3(0, 0, -0.62), 0.07, brass, 10, 1.45)
	tg.cyl(0.115, 0.08, Vector3(0, 0, -0.62), brass.darkened(0.25), 1.0, 10, Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
	tg.cyl(0.05, 0.1, Vector3(0, 0, 0.46), Color(0.2, 0.2, 0.22), 1.0, 8, Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
	tube = MeshInstance3D.new()
	tube.name = "Tube"
	tube.mesh = tg.one_mesh()
	tube.material_override = CityGeo.city_mat()
	add_child(tube)
	tube.global_position = foot + Vector3(0, REST_H + 0.45, 0)
	tube.look_at(aim, Vector3.UP)
	# the solid stand (she stands at it; her paws find its top's edge)
	var sb := StaticBody3D.new()
	sb.collision_layer = Mk.L_WORLD
	sb.collision_mask = 0
	add_child(sb)
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = Vector3(0.6, REST_H, 0.6)
	cs.shape = bs
	sb.add_child(cs)
	sb.global_position = foot + Vector3(0, REST_H * 0.5, 0)

## The point on the rest her paws go to (its top, on her side).
func rest_point(from: Vector3) -> Vector3:
	var d := Vector3(from.x - foot.x, 0, from.z - foot.z)
	d = d.normalized() if d.length() > 0.01 else Vector3(-1, 0, 0)
	return foot + Vector3(0, REST_H, 0) + d * 0.12

## Is she at it (near, facing it, on her feet)?
func at_it(d: Node3D) -> bool:
	var to := Vector3(foot.x - d.global_position.x, 0, foot.z - d.global_position.z)
	if to.length() > 1.25 or to.length() < 0.25:
		return false
	var f: Vector3 = d.call("forward") if d.has_method("forward") else -d.global_basis.z
	return f.dot(to.normalized()) > 0.35

## Up she goes (Grab, a hello, or stopping in front of it). True if she started.
func try(d: Node3D) -> bool:
	if t >= 0.0 or _wait_paws or not at_it(d) or not d.has_method("paws_up"):
		return false
	if not d.call("paws_up", rest_point(d.global_position)):
		return false
	_wait_paws = true
	if not d.is_connected("paws_reached", _on_paws):
		d.connect("paws_reached", _on_paws, CONNECT_ONE_SHOT)
	return true

func on_dog_hello(d: Node) -> void:
	try(d as Node3D)

func greet_spot() -> Vector3:
	return foot + Vector3(-0.9, 0, 0)

func hello_kind() -> String:
	return "ask"

func _on_paws(_at: Vector3) -> void:
	_wait_paws = false
	look()

## Into the eyepiece: the round view of the statue, for SECONDS.
func look() -> void:
	if t >= 0.0:
		return
	if cam == null:
		cam = Camera3D.new()
		cam.name = "ScopeCam"
		cam.fov = 9.5
		cam.near = 1.0
		cam.far = 900.0
		add_child(cam)
	# the lens stands just past the tube's far end (from behind its eyepiece it saw the tube's own inside)
	var piv := foot + Vector3(0, REST_H + 0.45, 0)
	var eye := piv + piv.direction_to(aim) * 0.95
	cam.global_position = eye
	cam.look_at(aim, Vector3.UP)
	_prev_cam = get_viewport().get_camera_3d()
	cam.current = true
	if overlay == null:
		overlay = CanvasLayer.new()
		overlay.layer = 4
		var r := ColorRect.new()
		r.set_anchors_preset(Control.PRESET_FULL_RECT)
		r.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var sm := ShaderMaterial.new()
		var sh := Shader.new()
		sh.code = EYEPIECE
		sm.shader = sh
		r.material = sm
		overlay.add_child(r)
		add_child(overlay)
	overlay.visible = true
	t = 0.0
	looks += 1
	if main and main.has_method("scope_looking"):
		main.call("scope_looking", true)

func stop() -> void:
	if t < 0.0:
		return
	t = -1.0
	if overlay:
		overlay.visible = false
	if _prev_cam and is_instance_valid(_prev_cam) and _prev_cam.is_inside_tree():
		_prev_cam.current = true
	if main and main.has_method("scope_looking"):
		main.call("scope_looking", false)

func looking() -> bool:
	return t >= 0.0

func _process(dt: float) -> void:
	var d: Node3D = main.get("dog") if main else null
	if t >= 0.0:
		t += dt
		# a slow drift up the figure, from the tablet to the torch
		var k := clampf(t / SECONDS, 0.0, 1.0)
		cam.look_at(aim + Vector3(0, (-2.5 + 4.5 * k) * CityStatue.S, 0), Vector3.UP)
		if t >= SECONDS:
			stop()
		return
	if d == null:
		return
	# stopping in front of it puts her paws up by itself (no instruction needed); once a visit
	var here := at_it(d)
	var v: Vector3 = d.get("velocity") if d.get("velocity") != null else Vector3.ZERO
	if here and v.length() < 0.25 and _armed:
		_still += dt
		if _still >= STILL_S and try(d):
			_armed = false
	else:
		_still = 0.0
	if not here and Vector3(foot.x - d.global_position.x, 0, foot.z - d.global_position.z).length() > 2.5:
		_armed = true

const EYEPIECE := """
shader_type canvas_item;
void fragment() {
	vec2 sz = 1.0 / SCREEN_PIXEL_SIZE;
	vec2 p = (FRAGCOORD.xy - sz * 0.5) / sz.y;
	float r = length(p);
	float edge = smoothstep(0.44, 0.47, r);
	float ring = smoothstep(0.415, 0.44, r) * (1.0 - edge);
	COLOR = vec4(mix(vec3(0.0), vec3(0.55, 0.42, 0.2), ring), max(edge, ring * 0.9));
}
"""
