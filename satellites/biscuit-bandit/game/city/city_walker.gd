class_name CityWalker
extends Node3D
## A passer-by or a dog in the city: walks a path to and fro (or stands, or sits),
## or keeps beside the person it walks with (a walker, or one of a crowd's extras).
## People are the CAST lane's people (CastPerson: they walk by themselves from their
## own speed; on their blob shadow and posed every third frame past 8 m). Dogs are
## the CAST lane's cheap dogs (CastDog: "scruffy" 1,824 triangles, "puppy" 1,568),
## and past FAR_DOG a small stand-in of one mesh. A dog looks at her when she is
## near, and sits when the person it walks with stands still a while.

const FAR_DOG := 18.0
const LOOK_R := 6.0
const FAR_PERSON := 15.0
var far_fig: MeshInstance3D
var far_shown := false
var _bob := 0.0
var path := PackedVector3Array()
var speed := 1.3
var s := 0.0
var dir := 1.0
var pause_t := 0.0
var figure: Node3D
var is_dog := false
var sitting := false
var follow: Node3D                # a CityWalker, or a crowd's extra (a CastPerson)
var _fl_last := Vector3.ZERO
var _fl_v := 0.0
var still_t := 0.0
var offset := Vector3(0.9, 0, 0.5)
var far_dog: MeshInstance3D
var main
var _last := Vector3.ZERO
var _seen := false
var v_now := 0.0
var near := true

func _ready() -> void:
	if path.size() > 0 and follow == null:
		global_position = path[0]

func _process(dt: float) -> void:
	if dt <= 0.0:
		return
	var p := global_position
	if follow != null and is_instance_valid(follow) and follow.is_inside_tree():
		var fp := follow.global_position
		_fl_v = lerpf(_fl_v, Vector2(fp.x - _fl_last.x, fp.z - _fl_last.z).length() / dt, minf(1.0, dt * 6.0)) if _fl_last != Vector3.ZERO else 0.0
		_fl_last = fp
		var fv: float = follow.v_now if follow is CityWalker else _fl_v
		var want: Vector3 = fp + follow.global_transform.basis * offset
		var d := want - p
		d.y = 0
		var step := minf(d.length(), maxf(fv * 1.15, 0.4) * dt) if d.length() > 0.05 else 0.0
		if step > 0.0:
			p += d.normalized() * step
			rotation.y = lerp_angle(rotation.y, atan2(-d.x, -d.z), minf(1.0, dt * 6.0))
		elif fv < 0.1:
			rotation.y = lerp_angle(rotation.y, follow.global_rotation.y, minf(1.0, dt * 2.0))
		p.y = want.y
		global_position = p
		still_t = still_t + dt if fv < 0.1 else 0.0
	elif path.size() > 1:
		if pause_t > 0.0:
			pause_t -= dt
		else:
			var a := path[0]
			var b := path[path.size() - 1]
			var L := 0.0
			for k in path.size() - 1:
				L += path[k].distance_to(path[k + 1])
			s += dir * speed * dt
			if s >= L or s <= 0.0:
				s = clampf(s, 0.0, L)
				dir = -dir
				pause_t = 1.5
			var q := _at(s)
			var d := q - p
			d.y = 0
			if d.length() > 0.001:
				rotation.y = lerp_angle(rotation.y, atan2(-d.x, -d.z), minf(1.0, dt * 5.0))
			global_position = q
	# how fast it really moved (dogs' legs follow it)
	if _seen:
		v_now = lerpf(v_now, Vector2(global_position.x - _last.x, global_position.z - _last.z).length() / dt, minf(1.0, dt * 6.0))
	_seen = true
	_last = global_position
	# near or far (the camera's distance)
	var c := get_viewport().get_camera_3d()
	var dist := c.global_position.distance_to(global_position) if c else 0.0
	if is_dog:
		var nn := dist < FAR_DOG
		if nn != near:
			near = nn
			figure.visible = near
			figure.set_process(near)
			if far_dog:
				far_dog.visible = not near
		if near and figure is CastDog:
			(figure as CastDog).pose_every = 1 if dist < 8.0 else 3
			var cd := figure as CastDog
			var her: Node3D = cd.dog_node()
			var ch := {}
			if her != null and her.global_position.distance_to(global_position) < LOOK_R:
				ch["look"] = CastRig.dog_head_of(her)
				ch["tail_wag"] = 1.0
			cd.set_channels(ch)
			var sit := (sitting or still_t > 2.5) and v_now < 0.1
			var want_pose := "sit" if sit else "stand"
			if cd.pose_name != want_pose:
				cd.set_pose(want_pose)
	elif figure is CastRig:
		var nn2 := dist < 8.0
		if nn2 != near:
			near = nn2
			(figure as CastRig).set_far(not near)
		# past FAR_PERSON a person is a small stand-in of one mesh (about 120 triangles, their colours)
		var vf := dist > FAR_PERSON
		if far_fig and vf != far_shown:
			far_shown = vf
			figure.visible = not vf
			figure.set_process(not vf)
			far_fig.visible = vf
		if far_shown and far_fig:
			_bob += dt * v_now * 5.0
			far_fig.position.y = absf(sin(_bob)) * 0.05

func _at(d: float) -> Vector3:
	for k in path.size() - 1:
		var seg := path[k].distance_to(path[k + 1])
		if d <= seg:
			return path[k].lerp(path[k + 1], d / maxf(seg, 0.001))
		d -= seg
	return path[path.size() - 1]

## A small dog of one mesh for far off (about 150 triangles), coloured like the scruffy dog.
static func far_dog_mesh() -> ArrayMesh:
	var g := CityGeo.new()
	g.begin("fd")
	var grey := Color(0.45, 0.45, 0.47)
	var tan := Color(0.62, 0.48, 0.34)
	var s := 0.72
	g.sph(0.2 * s, Vector3(0, 0.42 * s, 0), grey, Vector3(1.0, 0.9, 1.9), 6, 3)
	g.sph(0.15 * s, Vector3(0, 0.62 * s, -0.42 * s), grey, Vector3(1, 1, 1.2), 6, 3)
	g.box(Vector3(0.1, 0.12, 0.16) * s, Vector3(0, 0.56 * s, -0.58 * s), Color(0.85, 0.84, 0.8))
	for sx: float in [-0.1, 0.1]:
		g.box(Vector3(0.05, 0.14, 0.08) * s, Vector3(sx * s, 0.7 * s, -0.4 * s), grey.darkened(0.2))
		for sz: float in [-0.22, 0.22]:
			g.box(Vector3(0.07, 0.32, 0.07) * s, Vector3(sx * s, 0.16 * s, sz * s), tan)
	g.beam(Vector3(0, 0.5 * s, 0.35 * s), Vector3(0, 0.75 * s, 0.55 * s), 0.05 * s, 0.05 * s, grey)
	return g.one_mesh()

## A person far off: legs, a coat, arms, a head and its hair, in their own colours (about 120 triangles).
static func far_person_mesh(sp: Dictionary) -> ArrayMesh:
	var g := CityGeo.new()
	g.begin("fp")
	var h: float = sp.get("height", 1.7)
	var k := h / 1.7
	var top: Color = sp.get("top", Color(0.4, 0.4, 0.5))
	var bot: Color = sp.get("bottom", Color(0.25, 0.25, 0.3))
	var skin: Color = sp.get("skin", Color(0.85, 0.7, 0.58))
	var hair: Color = sp.get("hair", Color(0.2, 0.15, 0.1))
	var wide := 1.0 + 0.25 * float(sp.get("build", 0.4))
	for sx: float in [-0.1, 0.1]:
		g.box(Vector3(0.13, 0.8, 0.15) * k, Vector3(sx * k * wide, 0.42 * k, 0), bot)
		g.box(Vector3(0.1, 0.62, 0.12) * k, Vector3(sx * 2.6 * k * wide, 1.12 * k, 0), top.darkened(0.05))
	g.box(Vector3(0.38 * wide, 0.66, 0.24) * k, Vector3(0, 1.15 * k, 0), top)
	g.sph(0.12 * k, Vector3(0, 1.58 * k, 0), skin, Vector3(0.95, 1.1, 1.0), 6, 4)
	if str(sp.get("hair_style", "short")) != "bald":
		g.sph(0.125 * k, Vector3(0, 1.63 * k, 0.02), hair, Vector3(1.0, 0.75, 1.05), 6, 3)
	if sp.has("hat_col"):
		g.cyl(0.13 * k, 0.08 * k, Vector3(0, 1.68 * k, 0), sp.hat_col, 1.0, 8)
	return g.one_mesh()