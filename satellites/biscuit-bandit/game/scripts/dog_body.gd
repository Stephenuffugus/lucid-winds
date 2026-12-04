extends Node3D
## The dog's body of shapes (the DOG lane's body; the HERO lane wears another).
## It only SHOWS what the dog brain decides: the brain sends the channels of
## the body contract through set_channels() every frame, then calls animate().
## A missing channel falls back to the old pleased-only behaviour.
##
## Built as ONE skinned mesh: every shape is rigidly bound to one bone, one
## material with vertex colours. The whole dog is 1 draw call (2 with its
## shadow) whatever the number of moving parts. The bones are a skeleton in
## the RenderingServer, set directly each frame from the pose tree (a Skeleton3D
## node drew only the rest pose in the web build, 4 Dec).
## Local -Z is forward. Withers 0.50 m, nose to tail base 0.80 m (canon C§2.1).
##
## The look (candidate A, "painted"): wiry ginger coat, pale chest and muzzle,
## one darker ear (the left, folded), big brown eyes, long legs, a scruffy tail
## carried out behind. The right ear is the ALERT ear: it pops up when curious.
##
## | part              | colour (sRGB)        | size                         |
## |-------------------|----------------------|------------------------------|
## | coat (ginger)     | 0.68 0.45 0.29       | torso r 0.104, length 0.56   |
## | saddle (wiry back)| 0.50 0.32 0.20       | over the back, rough tufts   |
## | chest, muzzle     | 0.93 0.80 0.62       | bib, snout, paws             |
## | dark ear (left)   | 0.30 0.17 0.10       | 0.17 long, two round flaps   |
## | ear inside        | 0.86 0.56 0.52       | shows when an ear flips      |
## | eyes              | iris 0.36 0.20 0.10  | r 0.026 (big), white glint   |
## | nose              | 0.08 0.06 0.06       | r 0.03                       |
## | legs              | coat, pale paws      | upper 0.17 r 0.039, lower 0.16 r 0.028 |
## | tail              | coat, pale tuft      | 5 joints + tuft, 0.34 long   |

const C_COAT := Color(0.68, 0.45, 0.29)
const C_SADDLE := Color(0.50, 0.32, 0.20)
const C_WHITE := Color(0.93, 0.80, 0.62)
const C_EAR_DARK := Color(0.30, 0.17, 0.10)
const C_EAR_IN := Color(0.86, 0.56, 0.52)
const C_IRIS := Color(0.36, 0.20, 0.10)
const C_PUPIL := Color(0.05, 0.035, 0.03)
const C_SCLERA := Color(0.97, 0.95, 0.9)
const C_NOSE := Color(0.08, 0.06, 0.06)
const C_TONGUE := Color(0.88, 0.45, 0.5)
const C_TUFT := Color(0.88, 0.64, 0.40)
const C_BROW := Color(0.45, 0.24, 0.11)

# ---- the contract surface (never rename) ----
var mouth: Node3D                # the socket a carried thing hangs from
var head: Node3D                 # where a bark comes from, what the camera can frame
var gait := "stand"              # "stand" "walk" "trot" "gallop" (the sprint gait)
var wag := 0.3
var jaw_open := 0.0
var heavy := 0.0
var head_extra := Vector3.ZERO

## The pose lives in a tree of plain nodes with the old body's names (other
## lanes write onto them after animate(), as they did before): model (the root),
## head, jaw, ears[2], hips[4], knees[4], tail[5]. At the end of every frame
## the bones copy these nodes. Eyes, brows, tongue, neck and the ear tips are
## posed on their bones directly.
var model: Node3D
var jaw: Node3D
var ears: Array[Node3D] = []
var hips: Array[Node3D] = []
var knees: Array[Node3D] = []
var tail: Array[Node3D] = []
var _proxy: Array = []           # [node, bone index]
var mesh_inst: MeshInstance3D
var _parent: Array[int] = []
var _rest_inv: Array[Transform3D] = []
var _bone_local := {}            # bone index -> local Transform3D (bones with no pose node)
var _G: Array[Transform3D] = []
var _rs_skel := RID()
## false: one mesh per moving part instead of one skinned mesh (about 28 draw
## calls, no skinning). Set before the dog is made (main.gd: ?pivots=1).
static var use_skin := true
var _fb_nodes := {}              # bone -> Node3D (pivot meshes only)
var _mat: StandardMaterial3D
var B := {}                      # bone name -> index
var _rest_pos: Array[Vector3] = []
var ch := {}                     # the channels of this frame
var tris := 0

var phase := 0.0
var offsets := [0.0, 0.5, 0.75, 0.25]
var t := 0.0
var sit_w := 0.0
var bark_t := 0.0
var squash := 0.0
var guilty_w := 0.0
var tail_ph := 0.0
var spin_ph := 0.0
var scr_ph := 0.0
var look_y := 0.0                # head yaw toward the look point (smoothed)
var look_p := 0.0
var eye_y := 0.0
var eye_p := 0.0
var tilt := 0.0
# ear springs: per ear [seg1 angle (x fore/aft, y out), seg1 vel, seg2 angle, seg2 vel]
var ear_s := [[Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO], [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]]
var _hp := [Vector3.ZERO, Vector3.ZERO]   # head positions, last two frames (body-local accel)
var _hp_n := 0
var ear_debug := Vector2.ZERO    # largest |seg1 angle change| this frame, for tests

# ---------------------------------------------------------------- building
var _V := PackedVector3Array()
var _N := PackedVector3Array()
var _C := PackedColorArray()
var _BI := PackedInt32Array()
var _BW := PackedFloat32Array()
var _I := PackedInt32Array()
var _rest_global := {}

func _bone(nm: String, parent: String, pos: Vector3) -> void:
	var i := _parent.size()
	_parent.append(B[parent] if parent != "" else -1)
	B[nm] = i
	_rest_pos.append(pos)
	var g := Transform3D(Basis(), pos)
	if parent != "":
		g = _rest_global[parent] * g
	_rest_global[nm] = g
	_rest_inv.append(g.affine_inverse())
	_G.append(g)

func _add(bone: String, m: PrimitiveMesh, local: Transform3D, col: Color) -> void:
	var arr := m.get_mesh_arrays()
	var xf: Transform3D = _rest_global[bone] * local
	var nb := xf.basis.inverse().transposed()
	var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var ns: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	var ix: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
	var base := _V.size()
	var bi: int = B[bone]
	for k in vs.size():
		_V.append(xf * vs[k])
		_N.append((nb * ns[k]).normalized())
		_C.append(col)
		_BI.append_array([bi, 0, 0, 0])
		_BW.append_array([1.0, 0.0, 0.0, 0.0])
	for k in ix:
		_I.append(base + k)

func _sph(bone: String, r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 8, rings := 5) -> void:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = seg
	s.rings = rings
	_add(bone, s, Transform3D(Basis().scaled(scl), pos), col)

func _cap(bone: String, r: float, h: float, pos: Vector3, col: Color, rot := Vector3.ZERO, scl := Vector3.ONE, seg := 10) -> void:
	var c := CapsuleMesh.new()
	c.radius = r
	c.height = maxf(h, r * 2.0)
	c.radial_segments = seg
	c.rings = 2
	_add(bone, c, Transform3D(Basis.from_euler(rot) * Basis.from_scale(scl), pos), col)

func _box(bone: String, size: Vector3, pos: Vector3, col: Color, rot := Vector3.ZERO) -> void:
	var b := BoxMesh.new()
	b.size = size
	_add(bone, b, Transform3D(Basis.from_euler(rot), pos), col)

func _ready() -> void:
	# bones (positions in the parent bone's frame; every rest rotation is identity)
	_bone("root", "", Vector3.ZERO)
	_bone("neck", "root", Vector3(0, 0.47, -0.2))
	_bone("head", "root", Vector3(0, 0.56, -0.31))          # as the old body's head under its model
	_bone("jaw", "head", Vector3(0, -0.058, -0.06))
	_bone("tongue", "jaw", Vector3(0, 0.0, -0.05))
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		_bone("eye_" + s[0], "head", Vector3(sx * 0.046, 0.028, -0.072))
		_bone("pupil_" + s[0], "eye_" + s[0], Vector3.ZERO)
		_bone("brow_" + s[0], "head", Vector3(sx * 0.045, 0.062, -0.07))
		_bone("ear_" + s[0] + "1", "head", Vector3(sx * 0.078, 0.065, 0.02))
		_bone("ear_" + s[0] + "2", "ear_" + s[0] + "1", Vector3(sx * 0.008, -0.08, 0))
	var hip_pos := [Vector3(-0.075, 0.34, -0.17), Vector3(0.075, 0.34, -0.17), Vector3(-0.075, 0.35, 0.2), Vector3(0.075, 0.35, 0.2)]
	for i in 4:
		_bone("hip%d" % i, "root", hip_pos[i])
		_bone("knee%d" % i, "hip%d" % i, Vector3(0, -0.17, 0))
	_bone("tail0", "root", Vector3(0, 0.45, 0.31))
	for i in range(1, 5):
		_bone("tail%d" % i, "tail%d" % (i - 1), Vector3(0, 0, 0.065))
	_build_shapes()
	var am := ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = _V
	arrays[Mesh.ARRAY_NORMAL] = _N
	arrays[Mesh.ARRAY_COLOR] = _C
	arrays[Mesh.ARRAY_BONES] = _BI
	arrays[Mesh.ARRAY_WEIGHTS] = _BW
	arrays[Mesh.ARRAY_INDEX] = _I
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	tris = _I.size() / 3
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.roughness = 0.9
	am.surface_set_material(0, m)
	_mat = m
	if not use_skin:
		_make_pose_tree()
		_build_pivot_meshes()
		return
	mesh_inst = MeshInstance3D.new()
	mesh_inst.name = "DogMesh"
	mesh_inst.mesh = am
	mesh_inst.skeleton = NodePath("")
	mesh_inst.custom_aabb = AABB(Vector3(-0.7, -0.3, -0.9), Vector3(1.4, 1.5, 1.9))
	add_child(mesh_inst)
	_rs_skel = RenderingServer.skeleton_create()
	RenderingServer.skeleton_allocate_data(_rs_skel, _parent.size())
	RenderingServer.instance_attach_skeleton(mesh_inst.get_instance(), _rs_skel)
	_make_pose_tree()

func _make_pose_tree() -> void:
	# the pose tree (same names and places as the old body of shapes)
	model = _pnode(self, "Model", "root")
	head = _pnode(model, "Head", "head")
	jaw = _pnode(head, "Jaw", "jaw")
	mouth = Node3D.new()
	mouth.name = "Mouth"
	mouth.position = Vector3(0, -0.04, -0.2)
	head.add_child(mouth)
	for s in ["l", "r"]:
		ears.append(_pnode(head, "Ear_" + s, "ear_" + s + "1"))
	for i in 4:
		hips.append(_pnode(model, "Hip%d" % i, "hip%d" % i))
		knees.append(_pnode(hips[i], "Knee%d" % i, "knee%d" % i))
	var par: Node3D = model
	for i in 5:
		tail.append(_pnode(par, "Tail%d" % i, "tail%d" % i))
		par = tail[i]
	process_priority = 100           # copy to the bones after everyone has posed

## The fallback body: every bone's shapes as their own mesh under a node.
func _build_pivot_meshes() -> void:
	for e in _proxy:
		_pnodes[e[1]] = e[0]
	var per := {}
	for t in range(0, _I.size(), 3):
		var b: int = _BI[_I[t] * 4]
		if not per.has(b):
			per[b] = []
		per[b].append(t)
	for b in per:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var inv: Transform3D = _rest_inv[b]
		for t in per[b]:
			for k in 3:
				var v: int = _I[t + k]
				st.set_color(_C[v])
				st.set_normal((inv.basis * _N[v]).normalized())
				st.add_vertex(inv * _V[v])
		var mi := MeshInstance3D.new()
		mi.mesh = st.commit()
		mi.material_override = _mat
		_node_for_bone(b).add_child(mi)

func _node_for_bone(b: int) -> Node3D:
	if _pnodes.has(b):
		return _pnodes[b]
	if _fb_nodes.has(b):
		return _fb_nodes[b]
	var n := Node3D.new()
	n.position = _rest_pos[b]
	_node_for_bone(_parent[b]).add_child(n)
	_fb_nodes[b] = n
	return n

func _pnode(parent: Node3D, nm: String, bone: String) -> Node3D:
	var n := Node3D.new()
	n.name = nm
	n.position = _rest_pos[B[bone]]
	parent.add_child(n)
	_proxy.append([n, B[bone]])
	return n

## The bones follow the pose tree: each bone's pose in the body's frame, times
## its rest inverse, straight to the RenderingServer skeleton (28 bones).
func _copy_to_bones() -> void:
	if _pnodes.is_empty():
		for e in _proxy:
			_pnodes[e[1]] = e[0]
	var inv := global_transform.affine_inverse()
	for i in _parent.size():
		var g: Transform3D
		if _pnodes.has(i):
			g = inv * (_pnodes[i] as Node3D).global_transform
		else:
			var loc: Transform3D = _bone_local.get(i, Transform3D(Basis(), _rest_pos[i]))
			g = (_G[_parent[i]] * loc) if _parent[i] >= 0 else loc
		_G[i] = g
		if _fb_nodes.has(i):
			(_fb_nodes[i] as Node3D).transform = _bone_local.get(i, Transform3D(Basis(), _rest_pos[i]))
		if _rs_skel.is_valid():
			RenderingServer.skeleton_bone_set_transform(_rs_skel, i, g * _rest_inv[i])

func _process(_dt: float) -> void:
	_copy_to_bones()

func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE and _rs_skel.is_valid():
		RenderingServer.free_rid(_rs_skel)
		_rs_skel = RID()

## The drawn box of the posed body on a screen of size vp seen by cam (tests:
## the dog's share of the screen). Every third vertex, skinned on the CPU as
## the bones are now. Test-only: never called per frame.
func screen_rect(cam: Camera3D, vp: Vector2) -> Rect2:
	var M: Array[Transform3D] = []
	for i in _G.size():
		M.append(global_transform * _G[i] * _rest_inv[i])
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for k in range(0, _V.size(), 3):
		var p := Dog.project(cam, vp, M[_BI[k * 4]] * _V[k])
		lo = Vector2(minf(lo.x, p.x), minf(lo.y, p.y))
		hi = Vector2(maxf(hi.x, p.x), maxf(hi.y, p.y))
	return Rect2(lo, hi - lo)

## A bone's pose in the body's frame, as last sent (tests and pictures).
func bone_pose(nm: String) -> Transform3D:
	return _G[B[nm]]

func _build_shapes() -> void:
	# torso: slim, deep chest, wiry saddle tufts along the back
	_cap("root", 0.104, 0.56, Vector3(0, 0.375, 0.04), C_COAT, Vector3(PI * 0.5, 0, 0), Vector3(1.0, 1.0, 1.08), 10)
	_cap("root", 0.085, 0.4, Vector3(0, 0.42, 0.06), C_SADDLE, Vector3(PI * 0.5, 0, 0), Vector3(1.15, 0.72, 1))
	for i in 4:
		_sph("root", 0.027, Vector3((i % 2) * 0.026 - 0.013, 0.462 - absf(i - 1.5) * 0.004, -0.1 + i * 0.1), C_SADDLE, Vector3(1.1, 0.6, 1.4), 6, 4)
	_sph("root", 0.126, Vector3(0, 0.365, -0.15), C_COAT, Vector3(0.92, 1.12, 1.1))
	_sph("root", 0.095, Vector3(0, 0.30, -0.21), C_WHITE, Vector3(0.95, 1.15, 0.85))
	_sph("root", 0.11, Vector3(0, 0.385, 0.22), C_COAT)
	_cap("neck", 0.07, 0.22, Vector3(0, 0.0, -0.03), C_COAT, Vector3(-0.75, 0, 0))
	_sph("neck", 0.05, Vector3(0, -0.035, -0.06), C_WHITE, Vector3(1, 1.2, 1))     # pale throat
	# head: a round skull, a pale muzzle, a big black nose, scruffy cheeks
	_sph("head", 0.106, Vector3(0, 0.0, 0.0), C_COAT, Vector3(1, 0.92, 1.0), 10, 7)
	_cap("head", 0.044, 0.15, Vector3(0, -0.03, -0.11), C_WHITE, Vector3(PI * 0.5, 0, 0), Vector3(1.0, 1.0, 0.85))
	_sph("head", 0.05, Vector3(0, -0.012, -0.075), C_COAT, Vector3(1.15, 0.8, 1.0), 10, 6)     # the stop of the nose
	_sph("head", 0.02, Vector3(0, -0.004, -0.186), C_NOSE, Vector3(1.3, 0.95, 0.9), 8, 5)
	for sx in [-1.0, 1.0]:
		_sph("head", 0.03, Vector3(sx * 0.07, -0.035, -0.05), C_WHITE, Vector3(1, 1.1, 1.2), 6, 4)   # cheek tufts
		_sph("head", 0.026, Vector3(sx * 0.026, -0.05, -0.13), C_WHITE, Vector3(1, 0.9, 1.3), 6, 4)  # beard
		var e := "eye_l" if sx < 0 else "eye_r"
		var p := "pupil_l" if sx < 0 else "pupil_r"
		_sph(e, 0.027, Vector3.ZERO, C_SCLERA, Vector3(1, 1, 0.8), 8, 5)
		_sph(p, 0.021, Vector3(0, 0, -0.012), C_IRIS, Vector3(1, 1, 0.55), 8, 5)
		_sph(p, 0.012, Vector3(0, 0, -0.019), C_PUPIL, Vector3(1, 1, 0.5), 6, 3)
		_sph(p, 0.0065, Vector3(sx * 0.004 + 0.006, 0.008, -0.024), C_SCLERA, Vector3.ONE, 4, 2)
		_box("brow_l" if sx < 0 else "brow_r", Vector3(0.036, 0.011, 0.018), Vector3.ZERO, C_BROW)
		# ears: two segments, outside colour + an inside lining toward the head
		var s := "l" if sx < 0 else "r"
		var oc := C_EAR_DARK if sx < 0 else C_COAT
		_sph("ear_" + s + "1", 0.05, Vector3(sx * 0.01, -0.04, 0), oc, Vector3(0.26, 1.0, 0.85), 8, 4)
		_sph("ear_" + s + "1", 0.043, Vector3(sx * 0.0, -0.04, 0), C_EAR_IN, Vector3(0.12, 0.92, 0.75), 6, 3)
		_sph("ear_" + s + "2", 0.054, Vector3(sx * 0.004, -0.036, 0), oc, Vector3(0.24, 1.0, 0.95), 8, 4)
		_sph("ear_" + s + "2", 0.046, Vector3(sx * -0.006, -0.034, 0), C_EAR_IN, Vector3(0.1, 0.9, 0.82), 6, 3)
	_cap("jaw", 0.026, 0.12, Vector3(0, -0.004, -0.06), C_WHITE, Vector3(PI * 0.5, 0, 0), Vector3(1.3, 0.75, 1))
	_box("tongue", Vector3(0.046, 0.01, 0.075), Vector3(0, 0.012, -0.03), C_TONGUE)
	_sph("tongue", 0.024, Vector3(0, 0.012, -0.068), C_TONGUE, Vector3(1, 0.35, 1), 6, 3)
	# legs: long and slim; pale socks and paws
	for i in 4:
		var h := "hip%d" % i
		var k := "knee%d" % i
		_cap(h, 0.039, 0.2, Vector3(0, -0.085, 0), C_COAT, Vector3.ZERO, Vector3.ONE, 8)
		_sph(h, 0.045, Vector3(0, 0.0, 0), C_COAT, Vector3(1, 1.1, 1.1), 6, 4)       # shoulder or hip ball
		if i >= 2:
			_sph(h, 0.062, Vector3(0, -0.04, 0.01), C_COAT, Vector3(0.8, 1.2, 1.2))   # haunch
		_sph(k, 0.031, Vector3.ZERO, C_COAT, Vector3.ONE, 6, 3)  # the knee: no gap
		_cap(k, 0.028, 0.18, Vector3(0, -0.08, 0), C_COAT, Vector3.ZERO, Vector3.ONE, 6)
		_sph(k, 0.038, Vector3(0, -0.16, -0.025), C_WHITE, Vector3(1, 0.6, 1.35), 6, 4)
	# tail: five joints, scruffy, a pale tuft at the tip
	for i in 5:
		var r := 0.03 - i * 0.003
		_cap("tail%d" % i, r, 0.09, Vector3(0, 0, 0.03), C_COAT if i < 3 else C_TUFT, Vector3(PI * 0.5, 0, 0), Vector3.ONE, 6)
		if i >= 1:
			_sph("tail%d" % i, r * 1.3, Vector3((i % 2) * 0.012 - 0.006, 0.01, 0.035), C_COAT if i < 3 else C_TUFT, Vector3(1.0, 0.75, 1.2), 6, 3)
	_sph("tail4", 0.03, Vector3(0, 0.004, 0.075), C_TUFT, Vector3(0.95, 0.8, 1.5), 6, 4)

# ---------------------------------------------------------------- contract
func set_gait(g: String) -> void:
	if g == gait:
		return
	gait = g

## Called every frame before animate(). Any key may be missing; unknown keys are ignored.
func set_channels(c: Dictionary) -> void:
	ch = c

func _c(k: String, d := 0.0) -> float:
	var v = ch.get(k, d)
	if v is float or v is int:
		return float(v)
	return d

func do_bark() -> void:
	bark_t = 0.35

func land(strength: float) -> void:
	squash = clampf(strength, 0.0, 1.0)

var _pnodes := {}
## Pose one joint: its node in the pose tree if it has one, else its bone.
func _pose(nm: String, rot: Vector3, off := Vector3.ZERO, scl := Vector3.ONE) -> void:
	var i: int = B[nm]
	if _pnodes.is_empty():
		for e in _proxy:
			_pnodes[e[1]] = e[0]
	if _pnodes.has(i):
		var n: Node3D = _pnodes[i]
		n.position = _rest_pos[i] + off
		n.rotation = rot
		n.scale = scl
		return
	_bone_local[i] = Transform3D(Basis.from_euler(rot) * Basis.from_scale(scl), _rest_pos[i] + off)

## speed: real ground speed m/s. pleased: 0..1. sitting, airborne, guilty.
func animate(dt: float, speed: float, pleased: float, sitting: bool, airborne: bool, guilty: bool) -> void:
	t += dt
	var has_ch := not ch.is_empty()
	var scrabble := _c("scrabble")
	var lie := _c("lie")
	var scratch := _c("scratch")
	var shake := _c("shake")
	var skid := _c("skid")
	var roll := _c("roll")
	var pant := _c("pant")
	var target_off: Array
	var stride := 0.5
	var amp := 0.38
	var duty := 0.65
	if speed < 0.08:
		set_gait("stand")
		target_off = offsets
	elif speed < 2.3:
		set_gait("walk")
		target_off = [0.0, 0.5, 0.75, 0.25]
		stride = 0.55
		amp = 0.42
	elif speed < 4.6:
		set_gait("trot")
		target_off = [0.0, 0.5, 0.5, 0.0]
		stride = 0.95
		amp = 0.55
		duty = 0.5
	else:
		set_gait("gallop")
		target_off = [0.0, 0.12, 0.55, 0.65]
		stride = 1.55
		amp = 0.75
		duty = 0.4
	for i in 4:
		offsets[i] = lerpf(offsets[i], target_off[i], minf(1.0, dt * 8.0))
	if speed >= 0.08:
		phase = fposmod(phase + dt * speed / stride, 1.0)
	var moving := clampf(speed / 0.6, 0.0, 1.0)
	# scrabble: paws spin fast and short, whatever the speed
	scr_ph = fposmod(scr_ph + dt * 7.0, 1.0)
	sit_w = move_toward(sit_w, 1.0 if sitting else 0.0, dt * 5.0)
	guilty_w = move_toward(guilty_w, 1.0 if guilty else 0.0, dt * 5.0)
	var sit_e := maxf(sit_w, scratch) * (1.0 - lie)
	for i in 4:
		var p := fposmod(phase + offsets[i], 1.0)
		var a: float
		var k := 0.0
		if p < duty:
			a = lerpf(amp, -amp, p / duty)
		else:
			var q := (p - duty) / (1.0 - duty)
			a = lerpf(-amp, amp, (1.0 - cos(q * PI)) * 0.5)
			k = sin(q * PI) * (0.9 if i < 2 else 0.7)
		a *= moving
		k *= moving
		if scrabble > 0.0:
			var sp := fposmod(scr_ph + offsets[i] + i * 0.37, 1.0)
			a = lerpf(a, sin(sp * TAU) * 0.6, scrabble)
			k = lerpf(k, maxf(0.0, cos(sp * TAU)) * 0.9, scrabble)
		if airborne:
			a = 0.5 if i < 2 else -0.6
			k = 0.6
		var hip_a := a
		var knee_a := -k if i < 2 else k
		var hip_z := 0.0
		if i >= 2:
			hip_a = lerpf(hip_a, 1.25, sit_e)
			knee_a = lerpf(knee_a, -2.2, sit_e)
		else:
			hip_a = lerpf(hip_a, -0.42, sit_e)
		# lying down: front legs out ahead, hind legs folded under
		if lie > 0.0:
			if i < 2:
				hip_a = lerpf(hip_a, 1.45, lie)
				knee_a = lerpf(knee_a, -0.2, lie)
			else:
				hip_a = lerpf(hip_a, 1.35, lie)
				knee_a = lerpf(knee_a, -2.3, lie)
			hip_z = (0.25 if i % 2 == 1 else -0.25) * lie
		# the ear scratch: the right hind leg kicks fast up by the ear
		if scratch > 0.0 and i == 3:
			hip_a = lerpf(hip_a, -0.2 + sin(t * TAU * 7.0) * 0.25, scratch)
			knee_a = lerpf(knee_a, 1.2 + sin(t * TAU * 7.0) * 0.4, scratch)
			hip_z = lerpf(hip_z, 0.7, scratch)
		# a skid: legs braced toward the slide
		if skid != 0.0:
			hip_z += -skid * 0.35 * (1.0 if i >= 2 else 0.4)
		_pose("hip%d" % i, Vector3(hip_a, 0, hip_z))
		_pose("knee%d" % i, Vector3(knee_a, 0, 0))
	# body: trot bob, gallop rock, sit tilt, guilty crouch, landing squash,
	# lying down, the back end swinging wide, falling over, the whole-body shake
	bark_t = maxf(0.0, bark_t - dt)
	var bark_k := sin(clampf(bark_t / 0.35, 0.0, 1.0) * PI)
	var bob := 0.0
	var pitch := 0.0
	if gait == "trot":
		bob = absf(sin(phase * TAU * 2.0)) * 0.014 * moving
	elif gait == "gallop":
		bob = sin(phase * TAU) * 0.03
		pitch = sin(phase * TAU + 0.6) * 0.09
	elif gait == "walk":
		bob = sin(phase * TAU * 2.0) * 0.006
	if scrabble > 0.0:
		bob += sin(scr_ph * TAU * 2.0) * 0.012 * scrabble
		pitch += 0.12 * scrabble
	squash = move_toward(squash, 0.0, dt * 3.0)
	var breathe := sin(t * TAU * (0.35 if lie > 0.8 else 0.0)) * 0.006 * lie
	var ry := skid * 0.55
	var rz := roll * 1.35 + sin(t * TAU * 9.0) * 0.12 * shake
	var root_pos := Vector3(0.24 * sin(ry), bob + bark_k * 0.018 - sit_e * 0.075 - guilty_w * 0.06 - squash * 0.04 - lie * 0.2 + breathe + roll * 0.04, 0)
	root_pos.x += roll * 0.32
	var root_rot := Vector3(pitch + sit_e * 0.42 - guilty_w * 0.06 - lie * 0.06, ry, rz)
	_pose("root", root_rot, root_pos, Vector3(1.0 + squash * 0.08, 1.0 - squash * 0.12, 1.0))
	# head: bark lift, carry weight, guilt, the look, the tilt, the shake
	var want_y := 0.0
	var want_p := 0.0
	var eye_want := Vector2.ZERO
	var lp = ch.get("look", null)
	if lp is Vector3:
		var hp := _rest_global["head"].origin as Vector3
		var local := global_transform.affine_inverse() * (lp as Vector3)
		var d: Vector3 = local - hp
		var yaw := atan2(-d.x, -d.z)
		var pit := atan2(d.y, Vector2(d.x, d.z).length())
		eye_want = Vector2(clampf(yaw, -0.45, 0.45), clampf(pit, -0.35, 0.35))
		want_y = clampf(yaw, -1.0, 1.0) * 0.75
		want_p = clampf(pit, -0.5, 0.45) * 0.6
	# eyes first, then the head
	eye_y = lerpf(eye_y, eye_want.x, minf(1.0, dt * 18.0))
	eye_p = lerpf(eye_p, eye_want.y, minf(1.0, dt * 18.0))
	look_y = lerpf(look_y, want_y, minf(1.0, dt * 4.0))
	look_p = lerpf(look_p, want_p, minf(1.0, dt * 4.0))
	tilt = lerpf(tilt, _c("head_tilt"), minf(1.0, dt * 6.0))
	# (+x is nose up) guilty: the head goes down and the eyes look up
	# a bark you can see: the nose jerks up, the jaw drops wide, the body jolts;
	# under the platter the head tips back
	var hx := bark_k * 0.28 - guilty_w * 0.32 + heavy * 0.34 - sit_e * 0.3 + head_extra.x + look_p - lie * 0.25
	var hy := head_extra.y + look_y + sin(t * 0.7) * 0.05 * (1.0 - moving) * (0.0 if lp is Vector3 else 1.0)
	var hz := head_extra.z + tilt + sin(t * TAU * 11.0) * 0.45 * shake
	if scratch > 0.0:
		hz += 0.35 * scratch
		hy += 0.25 * scratch
	_pose("neck", Vector3(hx * 0.35 - lie * 0.35, hy * 0.3, 0))
	_pose("head", Vector3(hx, hy, hz))
	var j := maxf(maxf(jaw_open, bark_k * 0.75), pant * (0.32 + sin(t * TAU * 3.2) * 0.05))
	_pose("jaw", Vector3(j, 0, 0))
	# the tongue stays back in the mouth unless the dog pants or barks
	var tout := maxf(pant, bark_k)
	_pose("tongue", Vector3(pant * 0.5, 0, 0), Vector3(0, -0.006 * pant + sin(t * TAU * 3.2) * 0.004 * pant - 0.006 * (1.0 - tout), -0.04 * pant + 0.045 * (1.0 - tout)), Vector3.ONE * lerpf(0.7, 1.0, tout))
	# eyes: blink, wide when caught, squeezed when happy; brows worried or raised
	var blink := clampf(_c("blink"), 0.0, 1.0)
	var wide := _c("eye_wide")
	var happy := _c("eye_happy")
	var open_y := maxf(0.08, (1.0 - blink * 0.92) * (1.0 - happy * 0.6) * (1.0 + wide * 0.3))
	var eye_s := Vector3(1.0 + wide * 0.22, open_y, 1.0)
	var brow := _c("brow")
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		_pose("eye_" + s[0], Vector3.ZERO, Vector3(0, happy * 0.004, 0), eye_s)
		_pose("pupil_" + s[0], Vector3(eye_p + guilty_w * 0.3, eye_y, 0))
		# worried: the inner ends go up; raised: the whole brow lifts
		_pose("brow_" + s[0], Vector3(0, 0, sx * -brow * 0.35 * (1.0 if brow < 0.0 else 0.4)), Vector3(0, 0.012 * absf(brow) + wide * 0.008, 0))
	# tail
	_animate_tail(dt, has_ch, pleased, guilty)
	_animate_ears(dt, moving, bark_k, shake)
	_copy_to_bones()

func _animate_tail(dt: float, has_ch: bool, pleased: float, guilty: bool) -> void:
	var h: float
	var w: float
	var rate: float
	var spin: float
	if has_ch and ch.has("tail_height"):
		h = clampf(_c("tail_height"), -1.0, 1.0)
		w = clampf(_c("tail_wag"), 0.0, 1.0)
		rate = _c("tail_rate", 2.0)
		spin = clampf(_c("tail_spin"), 0.0, 1.0)
	else:
		# no brain channels: the old gauge (pleased raises and widens the wag)
		h = lerpf(0.2 + pleased * 0.6, -1.0, guilty_w)
		w = pleased
		rate = 1.5 + 7.0 * pleased
		spin = 0.0
	wag = lerpf(wag, w, minf(1.0, dt * 6.0))
	tail_ph = fposmod(tail_ph + dt * rate, 1.0)
	spin_ph = fposmod(spin_ph + dt * 3.2, 1.0)
	# height: -1 tucked under, 0 out behind (a little up), +1 high
	var base_x: float
	var seg_x: float
	if h < 0.0:
		base_x = lerpf(-0.2, 1.25, -h)
		seg_x = lerpf(0.08, 0.3, -h)
	else:
		base_x = lerpf(-0.2, -1.15, h)
		seg_x = lerpf(0.08, -0.12, h)
	var stiff := clampf((rate - 4.5) / 3.0, 0.0, 1.0) * (1.0 - w)     # proud: quick and small
	var amp := (0.1 + 0.55 * w) * (1.0 - spin * 0.7)
	var lag := lerpf(0.85, 0.25, stiff)
	for i in 5:
		var yy := sin((tail_ph - i * lag / TAU) * TAU) * amp * (0.7 + 0.15 * i) / (1.0 + i * 0.5)
		var xx := seg_x if i > 0 else base_x
		if spin > 0.0:
			var a := (spin_ph - i * 0.06) * TAU
			xx += (sin(a) * (0.55 if i == 0 else 0.25)) * spin
			yy += (cos(a) * (0.9 if i == 0 else 0.3)) * spin
		# lying down, the tail wraps round beside the body
		yy += 0.32 * _c("lie")
		# a scruffy tail is a little floppy at the tip
		if i >= 3:
			xx += 0.05 * (1.0 - stiff)
		_pose("tail%d" % i, Vector3(xx, yy, 0))

func _animate_ears(dt: float, moving: float, bark_k: float, shake: float) -> void:
	# the head's acceleration, in the body's frame: the ears lag behind it
	var hp := head.global_position
	var acc := Vector3.ZERO
	if _hp_n >= 2 and dt > 0.0:
		var v1: Vector3 = (hp - _hp[0]) / dt
		var v0: Vector3 = (_hp[0] - _hp[1]) / dt
		acc = global_transform.basis.inverse() * ((v1 - v0) / dt)
		acc = acc.limit_length(60.0)
	_hp[1] = _hp[0]
	_hp[0] = hp
	_hp_n = mini(_hp_n + 1, 2)
	var h := minf(dt, 1.0 / 30.0)
	ear_debug = Vector2.ZERO
	var alert := clampf(_c("ear_alert"), 0.0, 1.0)
	var flip := clampf(_c("ear_flip"), 0.0, 1.0)
	for i in 2:
		var sx := -1.0 if i == 0 else 1.0
		var nm := "l" if i == 0 else "r"
		var base := clampf(_c("ear_" + nm), -1.0, 1.0)
		# target: x = tip forward (+) / back (-); y = outward (+) / in against the head (-)
		var tgt := Vector2(0.0, 0.12)
		if base >= 0.0:
			tgt.y = lerpf(0.12, 1.15, base)
			tgt.x = lerpf(0.0, -0.15, base)
		else:
			# flat back along the neck, a little out so they do not stand up like
			# horns when the head drops (the head pitch is taken off the angle)
			tgt.y = lerpf(0.12, 0.3, -base)
			tgt.x = lerpf(0.0, -0.8, -base) + guilty_w * 0.3
		tgt.y += bark_k * 0.35 + 0.08 * moving
		var tgt2 := Vector2(0.0, 0.1) if base >= 0.0 else Vector2(lerpf(0.0, -0.35, -base), 0.1)
		if i == 1 and alert > 0.0:            # the ALERT ear: up, the tip folds over
			tgt = tgt.lerp(Vector2(-0.1, 2.35), alert)
			tgt2 = tgt2.lerp(Vector2(1.5, 0.3), alert)
		if i == 0 and flip > 0.0:             # inside out: over the top of the head
			tgt = tgt.lerp(Vector2(-0.3, -2.55), flip)
			tgt2 = tgt2.lerp(Vector2(0.0, -0.4), flip)
		var st: Array = ear_s[i]
		var a1: Vector2 = st[0]
		var v1: Vector2 = st[1]
		var a2: Vector2 = st[2]
		var v2: Vector2 = st[3]
		# forces: spring to the target, damping, the head's acceleration
		var f := (tgt - a1) * 140.0 - v1 * 7.0
		f.x += acc.z * 4.0                    # speeding up (acc.z < 0): the tips stream back
		f.y += -acc.x * sx * 2.6              # a turn: the outside ear swings out
		f.y += -acc.y * 0.9                   # a bounce: the ears flap up
		f.y += sin(t * TAU * 13.0) * 220.0 * shake
		v1 += f * h
		a1 += v1 * h
		a1 = Vector2(clampf(a1.x, -1.6, 1.3), clampf(a1.y, -2.9, 2.9))
		var f2 := (tgt2 - a2) * 180.0 - v2 * 6.0 - f * 0.35
		v2 += f2 * h
		a2 += v2 * h
		a2 = Vector2(clampf(a2.x, -1.2, 1.5), clampf(a2.y, -1.0, 1.2))
		ear_debug = Vector2(maxf(ear_debug.x, absf(a1.x - st[0].x) / h), maxf(ear_debug.y, absf(a1.y - st[0].y) / h))
		ear_s[i] = [a1, v1, a2, v2]
		_pose("ear_" + nm + "1", Vector3(a1.x, 0, sx * a1.y))
		# the alert ear's tip shrinks a little as it stands, so it is not a rabbit's
		var tip_s := 1.0 - 0.35 * alert if i == 1 else 1.0
		_pose("ear_" + nm + "2", Vector3(a2.x, 0, sx * a2.y), Vector3.ZERO, Vector3.ONE * tip_s)

## For tests and the dog sheet: the angles the ears hold now.
func ear_state() -> Dictionary:
	return {"l": [snappedf(ear_s[0][0].x, 0.01), snappedf(ear_s[0][0].y, 0.01)], "r": [snappedf(ear_s[1][0].x, 0.01), snappedf(ear_s[1][0].y, 0.01)]}
