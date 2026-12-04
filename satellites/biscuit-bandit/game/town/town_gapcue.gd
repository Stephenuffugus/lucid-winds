class_name TownGapCue
extends Node3D
## THE GAP, FOUND FROM ACROSS THE YARD (night of 4 Dec; the director: "the gap
## cannot be found from more than a few metres"). Two signs a child reads
## without a word, at each mouth of the gap, both moving (movement is what an
## eye finds first):
##  - THE LOOSE BOARD: one board hangs by a single nail beside the hole, pale
##    new wood against the dark boards, tipped across the hole's top corner. It
##    sways in the draught and swings hard when something goes under it.
##  - THE BUTTERFLY: a yellow one that lives in the lock-up. It flutters out of
##    the hole along the worn track, wanders a few metres, and goes back in.
## The worn earth, the paw marks, the cat and the bowl are baked in the line.
## One node a mouth: the board and the butterfly are one mesh each (2 draw
## calls, under 50 triangles). It is a face thing: drawn with its section.

const C_NEW_WOOD := Color(0.93, 0.8, 0.55)
const C_WING := Color(1.0, 0.82, 0.12)
const PERIOD := 9.0              # seconds for one trip out and back in
const REACH := 5.5               # how far out along the track it wanders

var side := -1.0                 # -1: the north face (out is -z); +1: the south face
var hole := Vector3.ZERO         # the foot of the hole, on the face (world)
var out := Vector3(0, 0, -1)     # out of the hole, along the ground
var along := Vector3(1, 0, 0)    # along the face
var nail: Node3D
var board: MeshInstance3D
var fly: MeshInstance3D
var t := 0.0
var kick := 0.0                  # the swing given by something going under
var host: Node3D
var phase := 0.0

func setup(at: Vector3, s: float, ph := 0.0) -> void:
	hole = at
	side = s
	out = Vector3(0, 0, s)
	along = Vector3(1, 0, 0)
	phase = ph

func _ready() -> void:
	top_level = true
	global_transform = Transform3D()
	var wood := StandardMaterial3D.new()
	wood.albedo_color = C_NEW_WOOD
	wood.roughness = 0.9
	# the nail: at the hole's top, a little to one side; the board hangs from it across the corner
	nail = Node3D.new()
	add_child(nail)
	nail.position = hole + along * -(TownLine.GAP_W * 0.5 - 0.2) + Vector3(0, TownLine.GAP_H + 0.62, 0) + out * 0.09
	board = MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(0.3, 1.3, 0.05)
	bm.material = wood
	board.mesh = bm
	board.position = Vector3(0, -0.62, 0)
	board.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	nail.add_child(board)
	# the nail head, dark, so the board reads as hanging from one point
	var nh := MeshInstance3D.new()
	var nm := BoxMesh.new()
	nm.size = Vector3(0.07, 0.07, 0.04)
	var dark := StandardMaterial3D.new()
	dark.albedo_color = Color(0.15, 0.13, 0.12)
	nm.material = dark
	nh.mesh = nm
	board.add_child(nh)
	nh.position = Vector3(0, 0.6, 0.03 * side)
	# the butterfly: two wings in one mesh, unshaded so it is bright in shade and sun alike
	fly = MeshInstance3D.new()
	var am := ArrayMesh.new()
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	var v := PackedVector3Array()
	for sx in [-1.0, 1.0]:
		v.append_array([Vector3(0, 0, -0.03), Vector3(sx * 0.19, 0.0, -0.1), Vector3(sx * 0.17, 0.0, 0.05),
			Vector3(0, 0, 0.02), Vector3(sx * 0.17, 0.0, 0.05), Vector3(sx * 0.11, 0.0, 0.14)])
	arr[Mesh.ARRAY_VERTEX] = v
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var wm := StandardMaterial3D.new()
	wm.albedo_color = C_WING
	wm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	wm.cull_mode = BaseMaterial3D.CULL_DISABLED
	am.surface_set_material(0, wm)
	fly.mesh = am
	fly.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(fly)
	host = get_parent().get_parent() if get_parent() else null
	t = phase

func _process(dt: float) -> void:
	if not is_visible_in_tree():
		return
	t += dt
	# something going under the board kicks it
	var dog: Node3D = host.get("dog") if host else null
	if dog:
		var d := Vector2(dog.global_position.x - hole.x, dog.global_position.z - hole.z).length()
		if d < 1.0 and dog.get("ground_speed") != null and float(dog.get("ground_speed")) > 0.2:
			kick = minf(kick + dt * 3.0, 0.5)
	kick = move_toward(kick, 0.0, dt * 0.35)
	var sway := sin(t * 1.4) * 0.07 + sin(t * 0.53) * 0.04 + kick * sin(t * 6.0)
	nail.rotation = Vector3(0, 0, -(0.42 + sway))       # hangs aside from its nail: the hole is where it was
	# the butterfly: a while inside (hidden), then out of the hole along the worn track, a wander, back in
	var u := fposmod(t / PERIOD, 1.0)
	var w := clampf((u - 0.2) / 0.8, 0.0, 1.0)
	var p := _fly_at(w)
	var q := _fly_at(minf(w + 0.01, 1.0))
	var dir := Vector3(q.x - p.x, 0, q.z - p.z)
	var yaw := atan2(dir.x, dir.z) if dir.length() > 0.0005 else 0.0
	fly.global_transform = Transform3D(Basis(Vector3.UP, yaw), p)
	fly.scale = Vector3(0.25 + 0.75 * absf(sin(t * 15.0)), 1.0, 1.0)
	fly.visible = u >= 0.2 and (p - hole).dot(out) > -0.25

func _fly_at(w: float) -> Vector3:
	var s := sin(PI * w)
	var dist := REACH * s - 0.6
	var lat := sin(w * TAU * 2.0 + 0.7) * 1.3 * s
	var h := 0.42 + 0.95 * s + 0.12 * sin(t * 6.5)
	return hole + out * dist + along * lat + Vector3(0, h, 0)
