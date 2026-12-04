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
const C_SADDLE := Color(0.52, 0.33, 0.20)
const C_WHITE := Color(0.93, 0.80, 0.62)
const C_EAR_DARK := Color(0.30, 0.17, 0.10)
const C_EAR_IN := Color(0.86, 0.56, 0.52)
const C_IRIS := Color(0.27, 0.15, 0.07)
const C_PUPIL := Color(0.05, 0.035, 0.03)
const C_SCLERA := Color(0.97, 0.95, 0.9)
const C_NOSE := Color(0.13, 0.08, 0.07)
const C_TONGUE := Color(0.88, 0.45, 0.5)
const C_TUFT := Color(0.88, 0.64, 0.40)
const C_BROW := Color(0.54, 0.32, 0.17)
const C_BELLY := Color(0.84, 0.67, 0.49)      # between the coat and the pale chest
const C_CROWN := Color(0.60, 0.39, 0.24)      # the top of the head, a shade darker
const C_EAR_TIP := Color(0.40, 0.24, 0.14)    # the ginger ear's tip
const C_EAR_DARKER := Color(0.20, 0.11, 0.07) # the dark ear's tip
const C_MOUTH := Color(0.36, 0.13, 0.14)
const C_GLINT := Color(1.0, 1.0, 1.0)
const C_MUZZLE := Color(0.90, 0.75, 0.57)    # the short soft muzzle, tan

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
var turn_rate := 0.0              # the dog's own turning, radians a second (smoothed)
var _last_yaw := 0.0
var _yaw_seen := false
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

const NOCOL := Color(0, 0, 0, 0)

func _ss(a: float, b: float, x: float) -> float:
	var k := clampf((x - a) / (b - a), 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)

## A shape's colour may run to `top` on its upper side (normals pointing up past
## tf) and to `bot` underneath (past bf): a darker back, a paler belly, a ginger
## bridge on a pale muzzle, darker ear tips. Painted in the vertex colours: free.
func _add(bone: String, m: PrimitiveMesh, local: Transform3D, col: Color, top := NOCOL, bot := NOCOL, tf := 0.35, bf := -0.3) -> void:
	var arr := m.get_mesh_arrays()
	var xf: Transform3D = _rest_global[bone] * local
	var nb := xf.basis.inverse().transposed()
	var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var ns: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	var ix: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
	var base := _V.size()
	var bi: int = B[bone]
	for k in vs.size():
		var n := (nb * ns[k]).normalized()
		_V.append(xf * vs[k])
		_N.append(n)
		var c := col
		if top.a > 0.0:
			c = c.lerp(top, _ss(tf, 1.0, n.y))
		if bot.a > 0.0:
			c = c.lerp(bot, _ss(bf, -1.0, n.y))
		_C.append(c)
		_BI.append_array([bi, 0, 0, 0])
		_BW.append_array([1.0, 0.0, 0.0, 0.0])
	if _wind == 0:
		# which way round the engine's own triangles go (front faces), read once
		var a: Vector3 = vs[ix[0]]
		var b: Vector3 = vs[ix[1]]
		var c2: Vector3 = vs[ix[2]]
		_wind = 1 if (b - a).cross(c2 - a).dot(ns[ix[0]] + ns[ix[1]] + ns[ix[2]]) > 0.0 else -1
	for k in ix:
		_I.append(base + k)

var _wind := 0

## One triangle, turned to face the way its vertices' normals point.
func _tri(a: int, b: int, c: int) -> void:
	var f := (_V[b] - _V[a]).cross(_V[c] - _V[a]).dot(_N[a] + _N[b] + _N[c])
	if (f > 0.0) == (_wind >= 0):
		_I.append_array([a, b, c])
	else:
		_I.append_array([a, c, b])

func _sph(bone: String, r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 8, rings := 5, top := NOCOL, bot := NOCOL, tf := 0.35, bf := -0.3) -> void:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = seg
	s.rings = rings
	_add(bone, s, Transform3D(Basis().scaled(scl), pos), col, top, bot, tf, bf)

func _cap(bone: String, r: float, h: float, pos: Vector3, col: Color, rot := Vector3.ZERO, scl := Vector3.ONE, seg := 10, top := NOCOL, bot := NOCOL, rings := 2) -> void:
	var c := CapsuleMesh.new()
	c.radius = r
	c.height = maxf(h, r * 2.0)
	c.radial_segments = seg
	c.rings = rings
	_add(bone, c, Transform3D(Basis.from_euler(rot) * Basis.from_scale(scl), pos), col, top, bot)

func _box(bone: String, size: Vector3, pos: Vector3, col: Color, rot := Vector3.ZERO) -> void:
	var b := BoxMesh.new()
	b.size = size
	_add(bone, b, Transform3D(Basis.from_euler(rot), pos), col)

## A lock of fur: a curved, tapering tuft with `sides` sides, rooted at p (in the
## bone's frame, inside the body so it needs no cap), growing along dir and
## bending by `bend` per unit of its length; its colour runs from col at the
## root to tip at the point. The dog's scruffy outline is made of these.
func _lock(bone: String, p: Vector3, dir: Vector3, length: float, r0: float, col: Color, tip: Color, bend := Vector3(0, -0.35, 0), sides := 5) -> void:
	var xf: Transform3D = _rest_global[bone]
	var bi: int = B[bone]
	var d := dir.normalized()
	var ref := Vector3.UP if absf(d.y) < 0.85 else Vector3(0, 0, -1)
	var ax := d.cross(ref).normalized()
	var ay := ax.cross(d).normalized()
	var base := _V.size()
	var tw := float(base % 7) * 0.45          # a little twist, so no two locks match
	for st in [[0.0, 1.0], [0.42, 0.84], [0.76, 0.52]]:
		var t: float = st[0]
		var c := p + d * length * t + bend * length * t * t
		var tg := (d + bend * 2.0 * t).normalized()
		for k in sides:
			var a := TAU * k / sides + tw + t * 0.7
			var o := ax * cos(a) + ay * sin(a)
			_V.append(xf * (c + o * r0 * float(st[1])))
			_N.append((o * 0.8 + tg * 0.2).normalized())
			_C.append(col.lerp(tip, t))
			_BI.append_array([bi, 0, 0, 0])
			_BW.append_array([1.0, 0.0, 0.0, 0.0])
	_V.append(xf * (p + d * length + bend * length))
	_N.append((d + bend * 2.0).normalized())
	_C.append(tip)
	_BI.append_array([bi, 0, 0, 0])
	_BW.append_array([1.0, 0.0, 0.0, 0.0])
	for r in 2:
		for k in sides:
			var a0 := base + r * sides + k
			var a1 := base + r * sides + (k + 1) % sides
			_tri(a0, a0 + sides, a1)
			_tri(a1, a0 + sides, a1 + sides)
	for k in sides:
		_tri(base + 2 * sides + k, base + 3 * sides, base + 2 * sides + (k + 1) % sides)

## A point on an ellipsoid (centre c, radii r) toward yaw (0 = ahead, -Z; + is
## toward +X) and pitch (+ up), and the outward normal there.
func _surf(c: Vector3, r: Vector3, yaw: float, pitch: float) -> Array:
	var u := Vector3(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch))
	return [c + u * r, Vector3(u.x / r.x, u.y / r.y, u.z / r.z).normalized()]

## n locks over a patch of an ellipsoid (yaw a0..a1, pitch p0..p1), each leaving
## the surface along its normal times `out` plus `flow` (the way the fur lies).
## The scatter is fixed (the same dog every time), never random.
func _patch(bone: String, c: Vector3, r: Vector3, a0: float, a1: float, p0: float, p1: float, n: int, flow: Vector3, out: float, length: float, r0: float, col: Color, tip: Color, bend := Vector3(0, -0.3, 0)) -> void:
	for i in n:
		var j := fposmod(sin(i * 12.9898 + a0 * 78.233 + p0 * 37.719) * 43758.5453, 1.0)
		var f := (i + 0.5) / n
		var yaw := lerpf(a0, a1, f)
		var pit := lerpf(p0, p1, fposmod(f * 2.618 + j * 0.37, 1.0))
		var sp: Array = _surf(c, r, yaw, pit)
		var nrm: Vector3 = sp[1]
		_lock(bone, sp[0] - nrm * r0 * 0.6, nrm * out + flow, length * (0.8 + 0.45 * j), r0, col, tip, bend)

func _ready() -> void:
	# bones (positions in the parent bone's frame; every rest rotation is identity)
	_bone("root", "", Vector3.ZERO)
	_bone("neck", "root", Vector3(0, 0.47, -0.2))
	_bone("head", "root", Vector3(0, 0.56, -0.31))          # as the old body's head under its model
	_bone("jaw", "head", Vector3(0, -0.072, -0.065))
	_bone("tongue", "jaw", Vector3(0, 0.0, -0.05))
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		_bone("eye_" + s[0], "head", Vector3(sx * 0.048, 0.014, -0.096))
		_bone("pupil_" + s[0], "eye_" + s[0], Vector3.ZERO)
		_bone("brow_" + s[0], "head", Vector3(sx * 0.052, 0.058, -0.097))
		_bone("ear_" + s[0] + "1", "head", Vector3(sx * 0.1, 0.07, 0.008))
		_bone("ear_" + s[0] + "2", "ear_" + s[0] + "1", Vector3(sx * 0.008, -0.085, 0))
	var hip_pos := [Vector3(-0.085, 0.34, -0.17), Vector3(0.085, 0.34, -0.17), Vector3(-0.085, 0.35, 0.2), Vector3(0.085, 0.35, 0.2)]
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
	m.rim_enabled = true
	m.rim = 0.12
	m.rim_tint = 0.5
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
	var pale_tip := Color(0.98, 0.91, 0.78)
	# ---- the body: a round barrel (darker along the back, paler underneath), a
	# pale chest that sticks out in front, a round rump
	_cap("root", 0.124, 0.5, Vector3(0, 0.375, 0.03), C_COAT, Vector3(PI * 0.5, 0, 0), Vector3(1.0, 0.95, 1.0), 16, C_SADDLE, C_BELLY, 4)
	var CH_C := Vector3(0, 0.33, -0.175)
	var CH_R := Vector3(0.132, 0.146, 0.124)
	_sph("root", 1.0, CH_C, C_WHITE, CH_R, 12, 8, C_COAT, NOCOL, 0.45)
	var RU_C := Vector3(0, 0.385, 0.205)
	var RU_R := Vector3(0.14, 0.134, 0.132)
	_sph("root", 1.0, RU_C, C_COAT, RU_R, 12, 8, C_SADDLE, C_BELLY)
	# the neck, pale underneath
	_cap("neck", 0.09, 0.22, Vector3(0, 0.0, -0.03), C_COAT, Vector3(-0.75, 0, 0), Vector3.ONE, 12, C_SADDLE, C_WHITE)
	# ---- the head: big and round (a puppy's share), a short soft pale muzzle with
	# a ginger bridge, a small nose, big eyes set wide, scruffy cheeks
	var HR := Vector3(0.138, 0.125, 0.13)
	_sph("head", 1.0, Vector3.ZERO, C_COAT, HR, 16, 11, C_CROWN, C_BELLY, 0.5, -0.45)
	_sph("head", 0.068, Vector3(0, -0.047, -0.106), C_MUZZLE, Vector3(1.14, 0.76, 0.92), 14, 9, C_COAT, NOCOL, 0.55)
	_sph("head", 0.034, Vector3(0, -0.076, -0.118), C_MOUTH, Vector3(1.1, 0.45, 1.25), 6, 3)     # inside the mouth: shows when it opens
	_sph("head", 0.011, Vector3(0, -0.024, -0.166), C_NOSE, Vector3(1.45, 1.0, 0.95), 8, 5)     # the nose: a third of the old one
	_sph("head", 0.0032, Vector3(-0.005, -0.016, -0.175), C_GLINT, Vector3.ONE, 4, 2)          # a wet shine on it
	for sx in [-1.0, 1.0]:
		var e := "eye_l" if sx < 0 else "eye_r"
		var pu := "pupil_l" if sx < 0 else "pupil_r"
		var yw: float = sx * 0.42
		var fw := Vector3(sin(yw) * cos(0.1), sin(0.1), -cos(yw) * cos(0.1))
		var lb := Basis.looking_at(fw, Vector3.UP)
		var sm := SphereMesh.new()
		sm.radius = 0.0325
		sm.height = 0.065
		sm.radial_segments = 10
		sm.rings = 6
		_add(e, sm, Transform3D(lb * Basis.from_scale(Vector3(1, 1, 0.8)), Vector3.ZERO), C_SCLERA)
		var ir := SphereMesh.new()
		ir.radius = 0.0322
		ir.height = 0.0644
		ir.radial_segments = 10
		ir.rings = 5
		_add(pu, ir, Transform3D(lb * Basis.from_scale(Vector3(1, 1, 0.55)), fw * 0.0155), C_IRIS)
		var pp := SphereMesh.new()
		pp.radius = 0.021
		pp.height = 0.042
		pp.radial_segments = 8
		pp.rings = 4
		_add(pu, pp, Transform3D(lb * Basis.from_scale(Vector3(1, 1, 0.45)), fw * 0.0235), C_PUPIL)
		# the catch-lights stay put while the eye looks round (they belong to the eye, not the pupil)
		_sph(e, 0.01, fw * 0.029 + Vector3(-0.009, 0.011, 0), C_GLINT, Vector3.ONE, 5, 3)
		_sph(e, 0.0045, fw * 0.031 + Vector3(0.008, -0.009, 0), C_GLINT, Vector3.ONE, 4, 3)
		# brows: a soft dark smudge and one wiry hair
		var bw := "brow_l" if sx < 0 else "brow_r"
		_add(bw, _ball(0.016, 8, 4), Transform3D(Basis(Vector3.UP, -yw * 0.6) * Basis.from_scale(Vector3(1.25, 0.32, 0.55)), Vector3.ZERO), C_BROW)
		# cheeks: pale tufts out to the side and back
		_patch("head", Vector3(0, -0.02, 0), HR, sx * 0.95, sx * 1.6, -0.6, 0.1, 5, Vector3(sx * 0.1, -0.45, 0.75), 0.55, 0.04, 0.022, C_BELLY, C_TUFT, Vector3(0, -0.2, 0.1))
		# ears: two flaps, darker toward the tip so they read from behind; a lining
		var s := "l" if sx < 0 else "r"
		var oc := C_EAR_DARK if sx < 0 else C_COAT
		var tc := C_EAR_DARKER if sx < 0 else C_EAR_TIP
		_sph("ear_" + s + "1", 0.056, Vector3(sx * 0.01, -0.046, 0), oc, Vector3(0.26, 1.0, 0.9), 8, 5)
		_sph("ear_" + s + "1", 0.048, Vector3(sx * -0.003, -0.046, 0), C_EAR_IN, Vector3(0.12, 0.92, 0.78), 6, 3)
		_sph("ear_" + s + "2", 0.06, Vector3(sx * 0.004, -0.042, 0), oc, Vector3(0.24, 1.0, 1.0), 8, 5, NOCOL, tc, 0.35, 0.1)
		_sph("ear_" + s + "2", 0.05, Vector3(sx * -0.006, -0.038, 0), C_EAR_IN, Vector3(0.1, 0.9, 0.85), 6, 3)
		for zz in [-0.022, 0.018]:
			_lock("ear_" + s + "2", Vector3(sx * 0.004, -0.08, zz), Vector3(sx * 0.15, -1, zz * 4.0), 0.032, 0.012, tc, tc, Vector3(0, 0, 0.2), 4)
	# a scruffy fringe on top of the head
	_patch("head", Vector3.ZERO, HR, -0.35, 0.35, 1.0, 1.25, 3, Vector3(0, 0.25, -0.6), 0.5, 0.05, 0.024, C_COAT, C_TUFT, Vector3(0, -0.35, -0.05))
	# the lower jaw, with a little beard
	_cap("jaw", 0.03, 0.1, Vector3(0, -0.004, -0.048), C_WHITE, Vector3(PI * 0.5, 0, 0), Vector3(1.35, 0.72, 1), 10)
	for bx in [-0.018, 0.0, 0.018]:
		_lock("jaw", Vector3(bx, -0.014, -0.06 + absf(bx)), Vector3(bx * 8.0, -1, -0.3), 0.03, 0.013, C_MUZZLE, C_BELLY, Vector3(0, 0, 0.15), 4)
	_box("tongue", Vector3(0.046, 0.01, 0.075), Vector3(0, 0.012, -0.03), C_TONGUE)
	_sph("tongue", 0.024, Vector3(0, 0.012, -0.068), C_TONGUE, Vector3(1, 0.35, 1), 6, 3)
	# ---- fur: a pale ruff on the chest, scruff round the neck, along the back,
	# a fringe under the belly, round the rump
	_patch("root", CH_C, CH_R, -0.95, 0.95, -0.8, 0.25, 11, Vector3(0, -0.8, -0.1), 0.5, 0.042, 0.024, C_WHITE, C_BELLY, Vector3(0, -0.25, 0.05))
	for sx in [-1.0, 1.0]:
		_lock("neck", Vector3(sx * 0.07, 0.03, -0.01), Vector3(sx * 0.9, 0.1, 0.65), 0.05, 0.022, C_COAT, C_TUFT)
		_lock("neck", Vector3(sx * 0.065, -0.03, -0.05), Vector3(sx * 0.8, -0.5, 0.3), 0.045, 0.02, C_COAT, C_TUFT)
		_lock("root", Vector3(sx * 0.06, 0.43, 0.3), Vector3(sx * 0.45, 0.1, 1), 0.04, 0.02, C_COAT, C_TUFT)
	for i in 6:
		var zz := -0.16 + i * 0.075
		var jx := (0.018 if i % 2 == 0 else -0.018)
		_lock("root", Vector3(jx, 0.48 - absf(zz - 0.03) * 0.05, zz), Vector3(jx * 12.0, 0.5, 1), 0.05 + (i % 3) * 0.008, 0.021, C_SADDLE, C_TUFT, Vector3(0, -0.35, 0))
	for i in 5:
		var zz2 := -0.08 + i * 0.06
		_lock("root", Vector3((i % 2) * 0.05 - 0.025, 0.25, zz2), Vector3(0, -1, 0.35), 0.04, 0.018, C_BELLY, C_WHITE, Vector3(0, 0, 0.2), 4)
	# ---- legs: short, thick, big pale paws with toes; tufts at the elbows and
	# behind the hind legs
	for i in 4:
		var h := "hip%d" % i
		var k := "knee%d" % i
		var front := i < 2
		var sx2 := -1.0 if i % 2 == 0 else 1.0
		if front:
			_sph(h, 0.064, Vector3(-sx2 * 0.01, 0.02, 0), C_COAT, Vector3(0.85, 1.2, 1.1), 8, 5)
			_cap(h, 0.049, 0.21, Vector3(0, -0.08, 0), C_COAT, Vector3.ZERO, Vector3(1.0, 1.0, 1.08), 8)
			_lock(h, Vector3(sx2 * 0.01, -0.06, 0.03), Vector3(sx2 * 0.2, -0.8, 1), 0.04, 0.02, C_COAT, C_COAT.lerp(C_TUFT, 0.5))
			_lock(h, Vector3(-sx2 * 0.012, -0.1, 0.03), Vector3(0, -1, 0.8), 0.034, 0.018, C_COAT, C_COAT.lerp(C_TUFT, 0.5))
		else:
			_sph(h, 0.088, Vector3(-sx2 * 0.022, -0.01, 0.0), C_COAT, Vector3(0.66, 1.05, 1.2), 10, 6, C_SADDLE, C_BELLY)
			_cap(h, 0.05, 0.21, Vector3(0, -0.08, 0), C_COAT, Vector3.ZERO, Vector3(1.0, 1.0, 1.1), 8)
			_lock(h, Vector3(0, -0.06, 0.06), Vector3(sx2 * 0.15, -0.6, 1), 0.045, 0.024, C_COAT, C_COAT.lerp(C_TUFT, 0.5))
			_lock(h, Vector3(0, -0.11, 0.04), Vector3(0, -0.9, 1), 0.038, 0.02, C_COAT, C_COAT.lerp(C_TUFT, 0.5))
		_sph(k, 0.045, Vector3(0, 0.004, 0), C_COAT, Vector3(1.0, 1.0, 1.06), 6, 4)
		_cap(k, 0.044, 0.16, Vector3(0, -0.07, 0), C_COAT, Vector3.ZERO, Vector3(1.0, 1.0, 1.06), 8)
		if not front:
			_lock(k, Vector3(0, -0.02, 0.03), Vector3(0, -0.7, 1), 0.03, 0.018, C_COAT, C_COAT.lerp(C_TUFT, 0.5))
		_sph(k, 0.056, Vector3(0, -0.15, -0.03), C_WHITE, Vector3(1.08, 0.6, 1.32), 10, 5)
		for tx in [-0.024, 0.0, 0.024]:
			_sph(k, 0.019, Vector3(tx, -0.157, -0.093 + absf(tx) * 0.4), C_WHITE, Vector3(1, 0.8, 1.05), 5, 3)
	# ---- the tail: thick at the root, scruffy all along, a big pale tuft at the tip
	for i in 5:
		var r := 0.038 - i * 0.0035
		var col := C_COAT if i < 3 else C_TUFT
		_cap("tail%d" % i, r, 0.095, Vector3(0, 0, 0.03), col, Vector3(PI * 0.5, 0, 0), Vector3.ONE, 6)
		if i >= 1:
			var sd := 1.0 if i % 2 == 0 else -1.0
			_lock("tail%d" % i, Vector3(sd * r * 0.5, r * 0.4, 0.02), Vector3(sd * 0.7, 0.35, 1), 0.045 + i * 0.006, r * 0.62, col, C_TUFT, Vector3(0, -0.2, 0))
			_lock("tail%d" % i, Vector3(-sd * r * 0.4, -r * 0.4, 0.035), Vector3(-sd * 0.5, -0.5, 1), 0.04 + i * 0.005, r * 0.55, col, C_TUFT, Vector3(0, -0.2, 0))
	# the tip: a soft round brush, its hairs lying along the tail (from behind it
	# must not read as a star)
	_sph("tail4", 0.03, Vector3(0, 0.0, 0.07), C_TUFT, Vector3(0.9, 0.8, 1.5), 8, 5, NOCOL, C_WHITE)
	for a in 4:
		var an := TAU * a / 4.0 + 0.4
		_lock("tail4", Vector3(cos(an) * 0.012, sin(an) * 0.01, 0.07), Vector3(cos(an) * 0.13, sin(an) * 0.1 - 0.1, 1), 0.06 + a * 0.006, 0.02, C_TUFT, C_WHITE, Vector3(0, -0.2, 0))

func _ball(r: float, seg: int, rings: int) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = seg
	s.rings = rings
	return s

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
	var dig := clampf(_c("dig"), 0.0, 1.0)
	var skid := _c("skid")
	var roll := _c("roll")
	var pant := _c("pant")
	# a fast turn (the zoomies, a sharp corner at a run): the body leans into it
	# and the back end swings out; read from the dog's own turning, no channel
	var yaw_now := global_transform.basis.get_euler().y
	var yr := 0.0
	if dt > 0.0 and _yaw_seen:
		yr = wrapf(yaw_now - _last_yaw, -PI, PI) / dt
	_last_yaw = yaw_now
	_yaw_seen = true
	turn_rate = lerpf(turn_rate, clampf(yr, -12.0, 12.0), minf(1.0, dt * 8.0))
	var fast := clampf((speed - 1.5) / 3.0, 0.0, 1.0)
	var lean := clampf(turn_rate * speed * 0.04, -0.5, 0.5) * fast
	var swing := clampf(turn_rate * 0.16, -0.42, 0.42) * fast
	var tuck := absf(lean) / 0.5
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
		# a skid: legs braced wide toward the slide, the hind ones most
		if skid != 0.0:
			hip_z += -skid * 0.6 * (1.0 if i >= 2 else 0.4)
		# digging: the front paws scrape fast in turn, the hind legs brace back
		if dig > 0.0:
			if i < 2:
				var dp := t * TAU * 4.5 + i * PI
				hip_a = lerpf(hip_a, 0.55 + sin(dp) * 0.6, dig)
				knee_a = lerpf(knee_a, -1.0 - cos(dp) * 0.55, dig)
			else:
				hip_a = lerpf(hip_a, -0.3, dig)
				knee_a = lerpf(knee_a, 0.35, dig)
		# the zoomies' tuck: hind legs come forward under the body
		if tuck > 0.0 and i >= 2:
			hip_a -= 0.35 * tuck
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
	# the back end swings wide in a skid (about 50 degrees) and the body leans
	var ry := skid * 0.88 + swing
	var rz := roll * 1.35 + sin(t * TAU * 7.0) * 0.3 * shake + lean + skid * 0.28
	var root_pos := Vector3(0.26 * sin(ry), bob + bark_k * 0.018 - sit_e * 0.075 - guilty_w * 0.06 - squash * 0.04 - lie * 0.2 + breathe + roll * 0.04, 0)
	root_pos.x += roll * 0.32
	# digging: nose down, the rear up
	root_pos.y += dig * 0.03
	var root_rot := Vector3(pitch + sit_e * 0.42 - guilty_w * 0.06 - lie * 0.06 + tuck * 0.12 - dig * 0.2, ry, rz)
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
	var hz := head_extra.z + tilt + sin(t * TAU * 7.0 + 0.9) * 0.6 * shake
	hx -= dig * 0.6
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
	var open_y := maxf(0.08, (1.0 - blink * 0.92) * (1.0 - happy * 0.32) * (1.0 + wide * 0.3))
	var eye_s := Vector3(1.0 + wide * 0.22, open_y, 1.0)
	var brow := clampf(_c("brow") + happy * 0.45, -1.0, 1.0)   # a happy face lifts the brows
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		_pose("eye_" + s[0], Vector3.ZERO, Vector3(0, happy * 0.004, 0), eye_s)
		_pose("pupil_" + s[0], Vector3(eye_p + guilty_w * 0.3, eye_y, 0))
		# worried: the inner ends go up; raised: the whole brow lifts
		_pose("brow_" + s[0], Vector3(0, 0, sx * -brow * 0.35 * (1.0 if brow < 0.0 else 0.4)), Vector3(0, 0.012 * absf(brow) + wide * 0.008, 0))
	# tail
	_animate_tail(dt, has_ch, pleased, guilty)
	_animate_ears(dt, moving, bark_k, shake, maxf(clampf((speed - 3.0) / 3.5, 0.0, 1.0), absf(skid)))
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
		# the shake runs on down the tail, a beat behind the body
		yy += sin(t * TAU * 7.0 - 1.2 - i * 0.5) * 0.5 * _c("shake")
		# a scruffy tail is a little floppy at the tip
		if i >= 3:
			xx += 0.05 * (1.0 - stiff)
		_pose("tail%d" % i, Vector3(xx, yy, 0))

func _animate_ears(dt: float, moving: float, bark_k: float, shake: float, stream := 0.0) -> void:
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
		# at a run and in a skid the ears stream back and a little out
		tgt.x -= 0.85 * stream
		tgt.y = lerpf(tgt.y, 0.35, stream * 0.7)   # back along the head, never up like a cat's
		var tgt2 := Vector2(0.0, 0.1) if base >= 0.0 else Vector2(lerpf(0.0, -0.35, -base), 0.1)
		if i == 1 and alert > 0.0:            # the ALERT ear: a floppy ear that half lifts, out
			tgt = tgt.lerp(Vector2(0.15, 1.5 - absf(tilt) * 0.6), alert)   # out to the side, about level
			tgt2 = tgt2.lerp(Vector2(0.55, 1.25), alert)   # (less when the head tilts); the tip flops over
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
		# the alert ear's tip shrinks a little as it lifts, so it is not a rabbit's
		var tip_s := 1.0 - 0.2 * alert if i == 1 else 1.0
		_pose("ear_" + nm + "2", Vector3(a2.x, 0, sx * a2.y), Vector3.ZERO, Vector3.ONE * tip_s)

## For tests and the dog sheet: the angles the ears hold now.
func ear_state() -> Dictionary:
	return {"l": [snappedf(ear_s[0][0].x, 0.01), snappedf(ear_s[0][0].y, 0.01)], "r": [snappedf(ear_s[1][0].x, 0.01), snappedf(ear_s[1][0].y, 0.01)]}
