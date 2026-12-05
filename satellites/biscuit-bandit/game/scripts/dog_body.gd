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
const C_SADDLE := Color(0.50, 0.31, 0.18)
const C_WHITE := Color(0.93, 0.80, 0.62)
const C_EAR_DARK := Color(0.37, 0.21, 0.12)   # 5 Dec: a shade lighter (was 0.30, 0.17, 0.10): her profile was dark under it
const C_EAR_IN := Color(0.76, 0.5, 0.42)     # calmer than pink: the lifted ear must not shout
const C_IRIS := Color(0.55, 0.32, 0.13)     # a warm brown, light enough that the pupil shows
const C_PUPIL := Color(0.05, 0.035, 0.03)
const C_SCLERA := Color(0.97, 0.95, 0.9)
const C_NOSE := Color(0.13, 0.08, 0.07)
const C_TONGUE := Color(0.88, 0.45, 0.5)
const C_TUFT := Color(0.88, 0.64, 0.40)
const C_BROW := Color(0.90, 0.72, 0.50)     # pale brows on the ginger head
const C_BELLY := Color(0.84, 0.67, 0.49)      # between the coat and the pale chest
const C_CROWN := Color(0.60, 0.39, 0.24)      # the top of the head, a shade darker
const C_EAR_TIP := Color(0.40, 0.24, 0.14)    # the ginger ear's tip
const C_EAR_DARKER := Color(0.26, 0.14, 0.08) # the dark ear's tip (5 Dec: was 0.20, 0.11, 0.07)
const C_MOUTH := Color(0.36, 0.13, 0.14)
const C_GLINT := Color(1.0, 1.0, 1.0)
const C_CHEEK := Color(0.80, 0.60, 0.42)     # 5 Dec: the cheek tufts, between the coat and the muzzle
const C_MUZZLE := Color(0.88, 0.73, 0.55)    # the short soft muzzle, a warm cream (paler glared in the game light)
const TAIL_END := Color(0.86, 0.71, 0.52)      # the tail's end: a warm cream, not white (brief 79)
const C_SADDLE_D := Color(0.40, 0.24, 0.13)  # the wiry crest along the back
const C_CREAM := Color(0.97, 0.89, 0.74)     # trousers, the tail's end
const C_WHITE_TIP := Color(1.0, 0.97, 0.9)   # the tail's tip
const C_COLLAR := Color(0.09, 0.36, 0.86)    # one strong colour: blue, opposite the ginger
const C_TAG := Color(1.0, 0.80, 0.28)        # a gold tag
const C_TAG_D := Color(0.62, 0.45, 0.12)
const C_LID := Color(0.24, 0.13, 0.07)       # the thin dark rim round each eye
const C_IRIS_D := Color(0.30, 0.16, 0.06)    # the iris darkens toward its edge

const MOUTH_AT := Vector3(0, -0.08, -0.165)

# ---- the contract surface (never rename) ----
var mouth: Node3D                # the socket a carried thing hangs from
var wear: Node3D                 # the socket a worn thing (a sheet, a hat) hangs from (brief 79)
const WEAR_AT := Vector3(0, 0.5, -0.06)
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
var crouch_w := 0.0              # brief 127: the jump's crouch, eased in two frames
var air_w := 0.0                 # how much of the air pose (eased in and out)
var air_v := 0.0                 # channel air_v: +1 rising fast, -1 falling fast
const CROUCH_PITCH := -0.5       # the crouch: nose down about the hips (radians; -0.36 did not read from behind)
const CROUCH_DROP := -0.1        # and the whole of her lower (m)
const AIR_PITCH := 0.3           # nose up rising, down coming down (radians at full speed)
const LEAN_K := 0.08             # roll per (rad/s of turn x m/s): twice step 10's 0.04
const LEAN_MAX := 0.8            # radians
var CAUGHT_EAR := Vector2(-0.72, 0.5)   # caught: the flaps pressed back and DOWN along the cheeks (never up like horns)
var guilty_w := 0.0
var tail_ph := 0.0
## The tail LAGS (step 10): a spring on the brush, x pitch, y sideways; pushed by her
## turning and by her speeding up or braking; it overshoots a little and settles.
var tail_lag := Vector2.ZERO
var _tl_v := Vector2.ZERO
var _tl_p := Vector3.ZERO
var _tl_fwd := 0.0
var _tl_seen := false
const TAIL_LAG_K := 70.0
const TAIL_LAG_D := 5.0
const TAIL_LAG_TURN := 8.0
const TAIL_LAG_ACC := 3.2      # brief 127: doubled, the tail overshoots when she stops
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
## paints: more colour runs, each [dir, from, to, colour]: the colour comes in as
## the normal's dot with dir goes from `from` to `to` (a saddle, a bib, the pale
## backs of the thighs, an eye's dark rim).
func _add(bone: String, m: PrimitiveMesh, local: Transform3D, col: Color, top := NOCOL, bot := NOCOL, tf := 0.35, bf := -0.3, paints := []) -> void:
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
		for pt in paints:
			c = c.lerp(pt[3], _ss(pt[1], pt[2], n.dot(pt[0])))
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

func _sph(bone: String, r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 8, rings := 5, top := NOCOL, bot := NOCOL, tf := 0.35, bf := -0.3, paints := []) -> void:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = seg
	s.rings = rings
	_add(bone, s, Transform3D(Basis().scaled(scl), pos), col, top, bot, tf, bf, paints)

## A tapering tube (a leg between two joints): radius r_top at the top, r_bot at
## the bottom, no caps (joint balls and paws close it).
func _cyl(bone: String, r_top: float, r_bot: float, h: float, pos: Vector3, col: Color, seg := 8, paints := []) -> void:
	var c := CylinderMesh.new()
	c.top_radius = r_top
	c.bottom_radius = r_bot
	c.height = h
	c.radial_segments = seg
	c.rings = 1
	c.cap_top = false
	c.cap_bottom = false
	_add(bone, c, Transform3D(Basis(), pos), col, NOCOL, NOCOL, 0.35, -0.3, paints)

## A soft tuft of fur: a rounded clump, fat in the middle and closing to a soft
## round end (never a spike), a little flat across the way it lies, rooted at p
## inside the body, growing along dir and bending by bend. Its colour runs from
## col at the root to tip at the end. Fewer, bigger, overlapping: fluff.
func _tuft(bone: String, p: Vector3, dir: Vector3, length: float, w: float, col: Color, tip: Color, bend := Vector3(0, -0.3, 0), flat := 0.6, sides := 6, lie := Vector3.ZERO) -> void:
	var xf: Transform3D = _rest_global[bone]
	var bi: int = B[bone]
	var d := dir.normalized()
	var ref := lie.normalized() if lie != Vector3.ZERO else (Vector3.UP if absf(d.y) < 0.85 else Vector3(0, 0, -1))
	var ax := d.cross(ref).normalized()
	if ax.length() < 0.5:
		ax = d.cross(Vector3.RIGHT).normalized()
	var ay := ax.cross(d).normalized()
	var base := _V.size()
	var prof := [[0.0, 0.6], [0.2, 1.0], [0.48, 0.97], [0.74, 0.72], [0.91, 0.4]]
	for st in prof:
		var t: float = st[0]
		var c := p + d * length * t + bend * length * t * t
		var tg := (d + bend * 2.0 * t).normalized()
		for k in sides:
			var a := TAU * k / sides
			var o := ax * cos(a) + ay * sin(a) * flat
			var on := (ax * cos(a) + ay * sin(a) / flat).normalized()
			_V.append(xf * (c + o * w * float(st[1])))
			_N.append((on + tg * (t - 0.35) * 0.9).normalized())
			_C.append(col.lerp(tip, _ss(0.15, 1.0, t)))
			_BI.append_array([bi, 0, 0, 0])
			_BW.append_array([1.0, 0.0, 0.0, 0.0])
	_V.append(xf * (p + d * length + bend * length))
	_N.append((d + bend * 2.0).normalized())
	_C.append(tip)
	_BI.append_array([bi, 0, 0, 0])
	_BW.append_array([1.0, 0.0, 0.0, 0.0])
	var nr := prof.size()
	for r in nr - 1:
		for k in sides:
			var a0 := base + r * sides + k
			var a1 := base + r * sides + (k + 1) % sides
			_tri(a0, a0 + sides, a1)
			_tri(a1, a0 + sides, a1 + sides)
	for k in sides:
		_tri(base + (nr - 1) * sides + k, base + nr * sides, base + (nr - 1) * sides + (k + 1) % sides)

## The two bones a point at distance z along a chain of n bones lies between
## (the chain starts at z0, one bone every step): [bone a, bone b, weight of b].
func _chain_w(prefix: String, n: int, z0: float, step: float, z: float) -> Array:
	var f := clampf((z - z0) / step, 0.0, float(n - 1))
	var i0 := mini(int(floor(f)), n - 2)
	return [B[prefix + str(i0)], B[prefix + str(i0 + 1)], clampf(f - i0, 0.0, 1.0)]

## A soft tube laid along a path in the body's rest frame: ONE smooth skin (each
## ring is shared with the next, so no seam or ring shows between joints), each
## ring skinned between two bones (wts: [bone a, bone b, weight of b]) so it
## bends smoothly. rad, cols, lobe: per ring; lobe ridges of fur run round it
## (twisting by `twist` radians a metre), 0 is smooth. Colour runs darker on top
## and paler underneath like _add. The far end closes in a soft round cap.
func _loft(path: Array, rad: Array, cols: Array, wts: Array, sides: int, lobe: Array, lobes := 0, twist := 0.0, top := NOCOL, bot := NOCOL, ref := Vector3.UP, scl := Vector2.ONE, cap_end := true, paints := []) -> void:
	var n := path.size()
	var base := _V.size()
	var s_acc := 0.0
	var tg := Vector3.BACK
	for i in n:
		var p: Vector3 = path[i]
		var ia := maxi(i - 1, 0)
		var ib := mini(i + 1, n - 1)
		tg = ((path[ib] as Vector3) - (path[ia] as Vector3)).normalized()
		if i > 0:
			s_acc += ((path[i] as Vector3) - (path[i - 1] as Vector3)).length()
		var ax := tg.cross(ref).normalized()
		if ax.length() < 0.5:
			ax = tg.cross(Vector3.RIGHT).normalized()
		var ay := ax.cross(tg).normalized()
		var ds := ((path[ib] as Vector3) - (path[ia] as Vector3)).length()
		var slope := ((rad[ib] as float) - (rad[ia] as float)) / ds if ds > 0.0 else 0.0
		var lb: float = lobe[i]
		var w: Array = wts[i]
		for k in sides:
			var a := TAU * k / sides
			var u := ax * cos(a) * scl.x + ay * sin(a) * scl.y
			var ut := -ax * sin(a) * scl.y + ay * cos(a) * scl.x
			var ph := lobes * a + twist * s_acc
			var m := 1.0 + lb * cos(ph)
			var dm := -lb * lobes * sin(ph)
			_V.append(p + u * (rad[i] as float) * m)
			var nn := ((ax * cos(a) / scl.x + ay * sin(a) / scl.y) * m - ut.normalized() * dm).normalized() - tg * slope
			nn = nn.normalized()
			_N.append(nn)
			var c: Color = cols[i]
			if top.a > 0.0:
				c = c.lerp(top, _ss(0.45, 1.0, nn.y) * 0.55)
			if bot.a > 0.0:
				c = c.lerp(bot, _ss(-0.3, -1.0, nn.y) * 0.6)
			for pt in paints:
				c = c.lerp(pt[3], _ss(pt[1], pt[2], nn.dot(pt[0])))
			_C.append(c)
			_BI.append_array([w[0], w[1], 0, 0])
			_BW.append_array([1.0 - (w[2] as float), w[2], 0.0, 0.0])
	for r in n - 1:
		for k in sides:
			var a0 := base + r * sides + k
			var a1 := base + r * sides + (k + 1) % sides
			_tri(a0, a0 + sides, a1)
			_tri(a1, a0 + sides, a1 + sides)
	if cap_end:
		var pe: Vector3 = path[n - 1]
		var w2: Array = wts[n - 1]
		_V.append(pe + tg * (rad[n - 1] as float) * 0.85)
		_N.append(tg)
		_C.append(cols[n - 1])
		_BI.append_array([w2[0], w2[1], 0, 0])
		_BW.append_array([1.0 - (w2[2] as float), w2[2], 0.0, 0.0])
		var tip := _V.size() - 1
		for k in sides:
			_tri(base + (n - 1) * sides + k, tip, base + (n - 1) * sides + (k + 1) % sides)

## The "trousers": feathering down the back of a hind thigh, a fringe of soft
## tufts growing out of the thigh's back edge (part of its outline, not a patch
## laid on it), each ginger at the root going to cream at its end, longer at the
## top, hanging back and down. zb: how far back the thigh's surface is, y0 and ry
## its middle and half height (the hip bone's frame).
func _trousers(h: String, sx: float, zb: float, y0: float, ry: float) -> void:
	for j in 5:
		var y := y0 + ry * (0.55 - j * 0.3)
		var k := clampf(1.0 - pow((y - y0) / ry, 2.0), 0.05, 1.0)
		# on the thigh's OUTER back edge (half way between behind and outside), so
		# the fringe is in her outline from behind and from the side, and the
		# middle of the thigh's back stays ginger (no pale strip down it)
		var z := zb * sqrt(k) * 0.6
		var ln := 0.066 - j * 0.007
		var tip := C_COAT.lerp(C_CREAM, 0.5 + 0.08 * j)
		var root := C_COAT.lerp(C_TUFT, 0.3 + 0.1 * j)
		_tuft(h, Vector3(sx * (0.018 + 0.008 * (j % 2)), y, z), Vector3(sx * 0.55, -0.5 - j * 0.12, 1.0), ln, 0.03, root, tip, Vector3(0, -0.35, 0.0), 0.5, 5, Vector3(sx, 0, 1).normalized())

## The body as ONE smooth skin on the root bone: elliptical rings along the
## spine, each [z, centre y, half width, half height] (+y is up, -z ahead),
## closed at both ends; its normals are averaged over its own faces, so no seam
## or ring shows anywhere. Coloured like _add: top, bot and paint runs.
func _body_skin(rings: Array, sides: int, col: Color, top: Color, bot: Color, paints: Array) -> void:
	var bi: int = B["root"]
	var base := _V.size()
	var n := rings.size()
	for r in rings:
		for k in sides:
			var a := TAU * k / sides
			_V.append(Vector3(sin(a) * (r[2] as float), (r[1] as float) + cos(a) * (r[3] as float), r[0]))
			_N.append(Vector3(sin(a) / (r[2] as float), cos(a) / (r[3] as float), 0).normalized())
	var r0: Array = rings[0]
	var rl: Array = rings[n - 1]
	_V.append(Vector3(0, r0[1], (r0[0] as float) - 0.012))
	_N.append(Vector3(0, 0, -1))
	_V.append(Vector3(0, rl[1], (rl[0] as float) + 0.012))
	_N.append(Vector3(0, 0, 1))
	var fp := base + n * sides
	var i0 := _I.size()
	for r in n - 1:
		for k in sides:
			var a0 := base + r * sides + k
			var a1 := base + r * sides + (k + 1) % sides
			_tri(a0, a0 + sides, a1)
			_tri(a1, a0 + sides, a1 + sides)
	for k in sides:
		_tri(base + k, fp, base + (k + 1) % sides)
		_tri(base + (n - 1) * sides + k, fp + 1, base + (n - 1) * sides + (k + 1) % sides)
	var acc := PackedVector3Array()
	acc.resize(_V.size() - base)
	for t in range(i0, _I.size(), 3):
		var a := _I[t]
		var b := _I[t + 1]
		var c := _I[t + 2]
		var fn := (_V[b] - _V[a]).cross(_V[c] - _V[a])
		if fn.dot(_N[a] + _N[b] + _N[c]) < 0.0:
			fn = -fn
		acc[a - base] += fn
		acc[b - base] += fn
		acc[c - base] += fn
	for v in range(base, _V.size()):
		var nn := acc[v - base].normalized()
		_N[v] = nn
		var cc := col
		if top.a > 0.0:
			cc = cc.lerp(top, _ss(0.35, 1.0, nn.y))
		if bot.a > 0.0:
			cc = cc.lerp(bot, _ss(-0.4, -1.0, nn.y))
		for pt in paints:
			cc = cc.lerp(pt[3], _ss(pt[1], pt[2], nn.dot(pt[0])))
		_C.append(cc)
		_BI.append_array([bi, 0, 0, 0])
		_BW.append_array([1.0, 0.0, 0.0, 0.0])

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
		_bone("ear_" + s[0] + "1", "head", Vector3(sx * 0.106, 0.082, 0.03))
		_bone("ear_" + s[0] + "2", "ear_" + s[0] + "1", Vector3(sx * 0.01, -0.095, 0))
	var hip_pos := [Vector3(-0.085, 0.34, -0.17), Vector3(0.085, 0.34, -0.17), Vector3(-0.085, 0.35, 0.2), Vector3(0.085, 0.35, 0.2)]
	for i in 4:
		_bone("hip%d" % i, "root", hip_pos[i])
		_bone("knee%d" % i, "hip%d" % i, Vector3(0, -0.17, 0))
		_bone("paw%d" % i, "knee%d" % i, Vector3(0, -0.118, -0.004))   # the wrist or the hock's foot: keeps the paw flat
	_bone("tail0", "root", Vector3(0, 0.45, 0.3))
	for i in range(1, 5):
		_bone("tail%d" % i, "tail%d" % (i - 1), Vector3(0, 0, 0.07))
	# the collar's tag hangs at the front of the collar, under the chin
	_bone("tag", "neck", Vector3(0, -0.078, -0.1))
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
	_make_shadow_standin()

## Her shadow's cheap stand-in (step 10, the biggest saving left: the shadow pass
## drew all 7,800 of her triangles a second time): the body puts it on ITSELF at
## build, so it no longer hangs on another lane dressing her from outside. About
## 450 triangles of ellipsoids and bars (the STORY lane's ShadowProxy shapes) skinned
## to her own skeleton, SHADOWS_ONLY; her own mesh casts no shadow. A lane that wants
## the real shadow (or a blob) still flips them as before (WORLD's _shade_dogs finds
## the "ShadowProxy" beside DogMesh).
var shadow_standin: MeshInstance3D = null
func _make_shadow_standin() -> void:
	if mesh_inst == null or not ResourceLoader.exists("res://story/shadow_proxy.gd"):
		return
	if mesh_inst.get_parent().get_node_or_null("ShadowProxy") != null:
		return
	var SP = load("res://story/shadow_proxy.gd")
	var p = SP.new()
	var at := func(n: String) -> Vector3: return (_rest_global[n] as Transform3D).origin
	p.ell(B["root"], Vector3(0, 0.40, 0.0), Vector3(0.115, 0.12, 0.33), 10, 5)
	p.ell(B["neck"], (at.call("neck") + at.call("head")) * 0.5 + Vector3(0, -0.02, 0.02), Vector3(0.075, 0.09, 0.08), 8, 3)
	p.ell(B["head"], at.call("head") + Vector3(0, 0.0, -0.02), Vector3(0.095, 0.09, 0.1), 8, 4)
	p.bar(B["head"], at.call("head") + Vector3(0, -0.03, -0.08), at.call("head") + Vector3(0, -0.03, -0.17), 0.075, 0.07)
	for sd in ["l", "r"]:
		if B.has("ear_" + sd + "1"):
			var e: Vector3 = at.call("ear_" + sd + "1")
			p.bar(B["ear_" + sd + "1"], e, e + Vector3(0, -0.12, 0.01), 0.05, 0.03)
	for i in 4:
		var hp: Vector3 = at.call("hip%d" % i)
		var kp: Vector3 = at.call("knee%d" % i)
		var wp: Vector3 = at.call("paw%d" % i)
		p.bar(B["hip%d" % i], hp + Vector3(0, 0.04, 0), kp, 0.075 if i >= 2 else 0.065, 0.08)
		p.bar(B["knee%d" % i], kp, wp, 0.045, 0.045)
		p.bar(B["paw%d" % i], wp, wp + Vector3(0, -0.06, -0.03), 0.055, 0.07)
	for i in 5:
		if B.has("tail%d" % i):
			var t0: Vector3 = at.call("tail%d" % i)
			p.bar(B["tail%d" % i], t0, t0 + Vector3(0, 0, 0.075), 0.06 if i > 1 else 0.045, 0.06 if i > 1 else 0.045)
	var pm := MeshInstance3D.new()
	pm.name = "ShadowProxy"
	pm.mesh = p.mesh()
	pm.skeleton = NodePath("")
	pm.custom_aabb = mesh_inst.custom_aabb
	pm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	pm.material_override = m
	mesh_inst.add_sibling(pm)
	pm.transform = mesh_inst.transform
	if _rs_skel.is_valid():
		RenderingServer.instance_attach_skeleton(pm.get_instance(), _rs_skel)
	mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	shadow_standin = pm

func _make_pose_tree() -> void:
	# the pose tree (same names and places as the old body of shapes)
	model = _pnode(self, "Model", "root")
	head = _pnode(model, "Head", "head")
	jaw = _pnode(head, "Jaw", "jaw")
	mouth = Node3D.new()
	mouth.name = "Mouth"
	# low in the jaws, behind the nose: what is carried sits under the eyes, so
	# the face shows from the front (4 Dec evening; was (0, -0.04, -0.2))
	mouth.position = MOUTH_AT
	head.add_child(mouth)
	# the socket a worn thing hangs from (brief 79: a sheet, a hat): on top of her
	# back at the shoulders, so it moves with the body, not the head
	wear = Node3D.new()
	wear.name = "Wear"
	wear.position = WEAR_AT
	model.add_child(wear)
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
			if i == 0 and breath_now > 0.001:
				# the ribs: only the skin weighted to the root (the barrel) swells; the legs, the
				# neck, the head and the tail follow the pose tree and do not move
				RenderingServer.skeleton_bone_set_transform(_rs_skel, i, g * _breath_xf * _rest_inv[i])
			else:
				RenderingServer.skeleton_bone_set_transform(_rs_skel, i, g * _rest_inv[i])

## ASLEEP, SHE BREATHES (brief 133, asked by WORLD for the title and the basket). Channel `breath`
## (0 out .. 1 in, the brain's slow rhythm while she naps) times `lie`: the barrel of her body (the
## skin weighted to the root only) swells about BREATH_AT: the top of her back rises about 2.5 cm and
## her flanks widen about 1.3 cm each side at the top of a breath (4 to 5 px from two metres at
## 844 x 390). The old 6 mm bob of the whole body stays under it. Channel `dream_run` paddles the paws.
const BREATH_AT := Vector3(0, 0.2, -0.04)
const BREATH_SCALE := Vector3(0.1, 0.095, 0.03)
const DREAM_PADDLE := 0.34
var breath_now := 0.0
var _breath_xf := Transform3D()
func _breath_tick() -> void:
	var b := clampf(_c("breath"), 0.0, 1.0) * clampf((_c("lie") - 0.3) / 0.6, 0.0, 1.0)
	breath_now = b
	if b <= 0.001:
		return
	var sc := Vector3.ONE + BREATH_SCALE * b
	var bs := Basis.from_scale(sc)
	_breath_xf = Transform3D(bs, BREATH_AT - bs * BREATH_AT)

## How far a point of her back (in the root's frame) moves at this breath (tests and pictures).
func breath_shift(p := Vector3(0, 0.47, -0.05)) -> Vector3:
	return (_breath_xf * p - p) if breath_now > 0.001 else Vector3.ZERO

func _process(_dt: float) -> void:
	_breath_tick()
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

var _tri_log := {}                # section -> triangles (the report's numbers)
var _tri_at := 0
func _mark(nm: String) -> void:
	_tri_log[nm] = _I.size() / 3 - _tri_at
	_tri_at = _I.size() / 3

func _build_shapes() -> void:
	var UP := Vector3.UP
	var BACK := Vector3(0, 0, 1)
	var saddle := [UP, 0.45, 0.8, C_SADDLE_D]       # a darker saddle down the back
	var cap := [Vector3(0, 0.62, 0.78).normalized(), 0.5, 0.86, C_SADDLE_D]   # and over the top of the rump, seen from behind
	# ---- the body: ONE smooth skin along the spine (no chest, waist and rump
	# balls meeting in rings): a chest deeper than the waist with a pale bib, the
	# belly tucked up, a round rump; a darker saddle, a darker cap over the rump
	_body_skin([[-0.296, 0.35, 0.05, 0.07], [-0.276, 0.345, 0.095, 0.125], [-0.24, 0.338, 0.122, 0.158],
		[-0.19, 0.336, 0.136, 0.17], [-0.13, 0.338, 0.138, 0.171], [-0.07, 0.35, 0.13, 0.157],
		[-0.012, 0.369, 0.117, 0.13], [0.045, 0.38, 0.113, 0.118], [0.1, 0.384, 0.122, 0.121],
		[0.16, 0.386, 0.133, 0.126], [0.215, 0.387, 0.13, 0.12], [0.26, 0.388, 0.11, 0.1],
		[0.29, 0.389, 0.075, 0.068], [0.304, 0.39, 0.032, 0.03]], 16, C_COAT, NOCOL, C_BELLY,
		[saddle, cap, [Vector3(0, -0.35, -1).normalized(), 0.15, 0.55, C_WHITE]])
	# the line of her back (brief 79: it was one bare smooth line): a soft ridge of
	# fur along the top from the withers to the rump, low and wide, the saddle's own
	# colour with a little light on its top, fur ridges spiralling along it. One
	# continuous ridge, so it can never read as a row of spots.
	var rp := []
	var rr := []
	var rc := []
	var rw := []
	var rl := []
	var tops := [[-0.2, 0.497], [-0.13, 0.501], [-0.07, 0.499], [-0.012, 0.491], [0.045, 0.49], [0.1, 0.497], [0.16, 0.503], [0.215, 0.498], [0.26, 0.48]]
	for i in tops.size():
		var s := float(i) / float(tops.size() - 1)
		rp.append(Vector3(0, float(tops[i][1]) - 0.004, float(tops[i][0])))
		rr.append(lerpf(0.012, 0.027, sin(s * PI)))
		rc.append(C_SADDLE.lerp(C_COAT, 0.15))
		rw.append([B["root"], B["root"], 0.0])
		rl.append(0.34 * sin(s * PI))
	_loft(rp, rr, rc, rw, 8, rl, 4, 38.0, C_SADDLE.lerp(C_COAT, 0.35), NOCOL, Vector3.UP, Vector2(1.6, 0.72), true)
	# soft tufts under the belly (lying back along it, a fringe, not a row of
	# teats) and along the back of the neck
	for bz in [[-0.085, 0.05], [-0.03, 0.045], [-0.06, 0.0]]:
		for sx in ([-1.0, 1.0] if bz[1] > 0.0 else [1.0]):
			var bx: float = bz[1] * sx
			var zz: float = bz[0]
			_tuft("root", Vector3(bx, 0.205 + (zz + 0.085) * 0.75, zz), Vector3(bx * 2.0, -0.1, 1), 0.07, 0.04, C_COAT.lerp(C_BELLY, 0.5), C_BELLY.lerp(C_TUFT, 0.5), Vector3(0, -0.22, 0), 0.38, 5, UP)
	# the neck, pale underneath
	_cap("neck", 0.088, 0.22, Vector3(0, 0.0, -0.03), C_COAT, Vector3(-0.75, 0, 0), Vector3.ONE, 12, C_SADDLE, C_WHITE)
	_mark("body")
	# ---- the collar: one strong colour all round the neck, a gold tag that swings
	var tor := TorusMesh.new()
	tor.inner_radius = 0.084
	tor.outer_radius = 0.108
	tor.rings = 18
	tor.ring_segments = 6
	_add("neck", tor, Transform3D(Basis.from_euler(Vector3(-0.75, 0, 0)), Vector3(0, -0.004, -0.026)), C_COLLAR, C_COLLAR.lightened(0.25), NOCOL, 0.5)
	_sph("tag", 0.0065, Vector3(0, -0.004, 0), C_TAG_D, Vector3.ONE, 5, 3)
	var disc := CylinderMesh.new()
	disc.top_radius = 0.019
	disc.bottom_radius = 0.019
	disc.height = 0.006
	disc.radial_segments = 10
	disc.rings = 1
	_add("tag", disc, Transform3D(Basis.from_euler(Vector3(PI * 0.5, 0, 0)), Vector3(0, -0.026, -0.004)), C_TAG, C_TAG.lightened(0.5), C_TAG_D, 0.3, -0.3)
	_sph("tag", 0.005, Vector3(-0.006, -0.019, -0.008), C_GLINT, Vector3(1, 1, 0.4), 4, 2)
	_mark("collar")
	# ---- the head: big and round, a short but real muzzle with the nose at its
	# end, big bright eyes on ginger fur, pale brows that move
	var HR := Vector3(0.138, 0.125, 0.13)
	# step 10 (from behind she must read as seen from behind): no pale underside all
	# round the skull (it showed at the nape as a "muzzle"); the pale throat is painted
	# toward the front and down only
	_sph("head", 1.0, Vector3.ZERO, C_COAT, HR, 14, 10, C_CROWN, NOCOL, 0.5, -0.45,
		[[Vector3(0, -0.55, -0.83).normalized(), 0.5, 0.82, C_BELLY]])
	# the muzzle: cream, a ginger bridge running down its top from the forehead
	_sph("head", 1.0, Vector3(0, -0.042, -0.128), C_MUZZLE, Vector3(0.054, 0.048, 0.088), 12, 8, NOCOL, NOCOL, 0.35, -0.3,
		[[Vector3(0, 1, -0.3).normalized(), 0.42, 0.72, C_COAT]])
	for sx in [-1.0, 1.0]:
		_sph("head", 0.025, Vector3(sx * 0.024, -0.068, -0.172), C_MUZZLE, Vector3(1.0, 0.82, 1.05), 8, 5)    # the upper lips
	_sph("head", 0.032, Vector3(0, -0.074, -0.15), C_MOUTH, Vector3(1.1, 0.42, 1.3), 6, 3)     # inside the mouth: shows when it opens
	# where the muzzle meets the skull: a soft flare that grows into it (no crease)
	var fz := [-0.055, -0.09, -0.12, -0.145]
	var fpth := []
	var frd := []
	var fcl := []
	var fwt := []
	for j in 4:
		fpth.append(_rest_global["head"].origin + Vector3(0, -0.03 - j * 0.004, fz[j]))
		frd.append([0.085, 0.072, 0.06, 0.05][j])
		fcl.append(C_COAT.lerp(C_MUZZLE, _ss(0.5, 3.0, float(j))))
		fwt.append([B["head"], B["head"], 0.0])
	_loft(fpth, frd, fcl, fwt, 12, [0.0, 0.0, 0.0, 0.0], 0, 0.0, NOCOL, NOCOL, Vector3.UP, Vector2(1.0, 0.85), false,
		[[Vector3(0, 1, -0.3).normalized(), 0.42, 0.72, C_COAT]])
	_sph("head", 0.015, Vector3(0, -0.022, -0.214), C_NOSE, Vector3(1.42, 1.0, 0.95), 8, 5)    # the nose, at the muzzle's end
	_sph("head", 0.0042, Vector3(-0.007, -0.013, -0.226), C_GLINT, Vector3.ONE, 4, 2)          # a wet shine on it
	_mark("muzzle")
	for sx in [-1.0, 1.0]:
		var e := "eye_l" if sx < 0 else "eye_r"
		var pu := "pupil_l" if sx < 0 else "pupil_r"
		var yw: float = sx * 0.4
		var fw := Vector3(sin(yw) * cos(0.12), sin(0.12), -cos(yw) * cos(0.12))
		var lb := Basis.looking_at(fw, Vector3.UP)
		# the eyeball: white, a thin dark rim where it meets the fur
		_add(e, _ball(0.032, 10, 6), Transform3D(lb * Basis.from_scale(Vector3(1, 1, 0.8)), Vector3.ZERO), C_SCLERA, NOCOL, NOCOL, 0.35, -0.3,
			[[fw, 0.62, 0.42, C_LID]])
		# a warm brown iris, a dark pupil: the eye reads as an eye, not a hole
		_add(pu, _ball(0.0265, 10, 5), Transform3D(lb * Basis.from_scale(Vector3(1, 1, 0.5)), fw * 0.0145), C_IRIS, NOCOL, NOCOL, 0.35, -0.3,
			[[fw, 0.8, 0.55, C_IRIS_D]])
		_add(pu, _ball(0.0155, 8, 4), Transform3D(lb * Basis.from_scale(Vector3(1, 1, 0.42)), fw * 0.0235), C_PUPIL)
		# the catch-lights stay put while the eye looks round (they belong to the eye)
		_sph(e, 0.0095, fw * 0.029 + Vector3(-0.008, 0.0095, 0), C_GLINT, Vector3.ONE, 5, 3)
		_sph(e, 0.0045, fw * 0.0305 + Vector3(0.008, -0.008, 0), C_GLINT, Vector3.ONE, 4, 2)
		# brows: a soft pale tuft over each eye (they still do the guilty look)
		var bw := "brow_l" if sx < 0 else "brow_r"
		_tuft(bw, Vector3(-sx * 0.02, -0.002, 0.006), Vector3(sx, 0.22, -0.25), 0.046, 0.0125, C_BROW, C_BROW.lightened(0.2), Vector3(0, -0.15, 0), 0.5, 5, Vector3(0, 0.3, -1))
	_mark("eyes")
	for sx in [-1.0, 1.0]:
		# cheeks: soft tufts lying back along the cheek toward the neck (fur that
		# flows, not balls stuck on)
		for k in 3:
			var sp: Array = _surf(Vector3(0, -0.02, 0), HR, sx * (1.2 + k * 0.28), -0.28 - k * 0.2)
			var nrm: Vector3 = sp[1]
			# 5 Dec: a LIGHTER cheek (warm cream, as the muzzle), so in profile her
			# face does not go dark under the dark ear
			_tuft("head", sp[0] - nrm * 0.014, nrm * 0.4 + Vector3(sx * 0.15, -0.35, 1.0), 0.066 - k * 0.006, 0.024, C_CHEEK, C_MUZZLE, Vector3(0, -0.2, 0.05), 0.45, 6, nrm)
		# ears: ONE soft flap each, skinned over its two bones (no two balls
		# stacked), narrow at the root, broad in the middle, a rounded tip; set high
		# and out, hanging past the head's outline. The left one dark (the stray's
		# mark), the right one ginger with a dark tip; pinkish inside
		var s := "l" if sx < 0 else "r"
		var oc := C_EAR_DARK if sx < 0 else C_COAT
		# step 10: the ginger ear has no dark tip any more: from straight behind two
		# dark flaps at the sides of her head read as a pair of EYES; one dark ear does not
		var tc := C_EAR_DARKER if sx < 0 else C_COAT.lerp(C_EAR_TIP, 0.25)
		var e1: Vector3 = _rest_global["ear_" + s + "1"].origin
		var e2: Vector3 = _rest_global["ear_" + s + "2"].origin
		var hb: int = B["head"]
		var b1: int = B["ear_" + s + "1"]
		var b2: int = B["ear_" + s + "2"]
		var ep := [e1 + Vector3(-sx * 0.004, 0.012, 0.0), e1 + Vector3(sx * 0.006, -0.02, 0.0), e1 + Vector3(sx * 0.011, -0.06, 0.0),
			e2 + Vector3(sx * 0.007, 0.0, 0.002), e2 + Vector3(sx * 0.006, -0.045, 0.004), e2 + Vector3(sx * 0.004, -0.078, 0.004)]
		var er := [0.026, 0.046, 0.056, 0.06, 0.057, 0.043]
		var ew := [[hb, b1, 0.6], [hb, b1, 1.0], [b1, b2, 0.0], [b1, b2, 0.5], [b1, b2, 1.0], [b1, b2, 1.0]]
		var ec := []
		for j in 6:
			ec.append(oc.lerp(tc, _ss(3.0, 5.0, float(j))))
		_loft(ep, er, ec, ew, 10, [0.0, 0.0, 0.0, 0.0, 0.0, 0.0], 0, 0.0, NOCOL, NOCOL, Vector3.RIGHT, Vector2(1.0, 0.3), true,
			[[Vector3(-sx, 0, 0), 0.35, 0.85, C_EAR_IN.lerp(oc, 0.25)]])
	_mark("ears_cheeks")
	# a scruffy topknot: two soft tufts on the crown
	_tuft("head", Vector3(0.008, 0.1, -0.02), Vector3(0.1, 0.55, -1), 0.065, 0.032, C_CROWN, C_COAT, Vector3(0, -0.45, 0), 0.45, 6, Vector3(0, 1, -0.3))
	# the lower jaw, a little beard
	_cap("jaw", 0.026, 0.12, Vector3(0, 0.002, -0.07), C_MUZZLE, Vector3(PI * 0.5, 0, 0), Vector3(1.3, 0.62, 1), 10)
	for bx in [-0.014, 0.014]:
		_tuft("jaw", Vector3(bx, -0.012, -0.085 + absf(bx)), Vector3(bx * 8.0, -0.6, -0.5), 0.028, 0.017, C_MUZZLE, C_BELLY, Vector3(0, -0.1, 0.1), 0.6, 5)
	_box("tongue", Vector3(0.046, 0.01, 0.075), Vector3(0, 0.012, -0.03), C_TONGUE)
	_sph("tongue", 0.024, Vector3(0, 0.012, -0.068), C_TONGUE, Vector3(1, 0.35, 1), 6, 3)
	_mark("jaw_topknot")
	# ---- fur: a pale ruff on the chest (big overlapping tufts), scruff at the
	# neck, a darker wiry crest along the back, a fringe under the belly
	var ruff := [[-0.4, -0.08, 0.075], [0.0, -0.02, 0.08], [0.4, -0.08, 0.075], [-0.2, -0.42, 0.07], [0.2, -0.42, 0.07]]
	for rf in ruff:
		var sp: Array = _surf(Vector3(0, 0.338, -0.15), Vector3(0.138, 0.17, 0.15), rf[0], rf[1])
		var nrm: Vector3 = sp[1]
		# lying close to the chest, overlapping, the bib's own colour: fluff, not a row of scales
		_tuft("root", sp[0] - nrm * 0.022, nrm * 0.32 + Vector3(0, -0.9, 0), rf[2] * 1.1, 0.044, C_WHITE.lerp(C_BELLY, 0.2), C_WHITE.lerp(C_WHITE_TIP, 0.5), Vector3(0, -0.1, 0.08), 0.42, 6, nrm)
	# step 10: the neck's tufts end in the coat's own colour (their pale tips at the
	# nape read as a nose from behind); one plain coat colour on the back of the head
	var NAPE_TIP := C_COAT.lerp(C_TUFT, 0.25)
	for sx in [-1.0, 1.0]:
		_tuft("neck", Vector3(sx * 0.07, 0.03, 0.0), Vector3(sx * 0.8, 0.1, 0.7), 0.05, 0.026, C_COAT, NAPE_TIP, Vector3(0, -0.3, 0), 0.55, 5, Vector3(sx, 0.3, 0))
	# (the two nape tufts lie DOWN the neck now: one pointing straight back at the
	# chase lens was a round blob in the middle of the back of her head, a "nose")
	for nt in [[0.056, 0.058, 0.06], [0.104, 0.012, 0.052]]:
		_tuft("neck", Vector3(0.0, nt[0], nt[1]), Vector3(0, -0.75, 0.65), nt[2], 0.03, C_COAT, NAPE_TIP, Vector3(0, -0.3, 0.05), 0.5, 6, Vector3(0, 0.6, 0.8))
	# a ruff at the nape lying down over the BACK of the collar (from behind the blue
	# ring read as a chin strap): the collar shows at the sides and the front only
	# (the collar's back is at about (0, 0.07, 0.055) in the neck's frame: the ruff
	# grows just above it and hangs down over it)
	# (a row of five round tips read as knuckles or teeth from behind: three broad flat
	# tufts at staggered heights, lying down the neck, all one coat colour)
	for rf in [[-0.05, -0.01, 0.0], [0.0, 0.012, 0.0], [0.05, -0.01, 0.0]]:
		_tuft("neck", Vector3(rf[0], 0.096 + rf[1], 0.048 - absf(rf[0]) * 0.2), Vector3(rf[0] * 4.0, -0.95, 0.32), 0.085, 0.05, C_COAT, C_COAT.lerp(C_SADDLE, 0.12), Vector3(0, -0.2, 0.04), 0.4, 6, Vector3(rf[0] * 5.0, 0.55, 0.85).normalized())
	# (no dark crest along the back any more: on the one smooth skin its tufts lay
	# flat and read as a row of dark spots down her spine; the saddle colour stays)
	_mark("fur")
	# ---- legs: a young dog's. Each is ONE smooth skin from inside the body to the
	# paw (blended over the body, the hip, the knee and the paw bones: no joint
	# shows), a thick shoulder or a round thigh growing out of the body, a narrow
	# wrist or hock, a big soft paw that stays flat on the ground (its own bone)
	for i in 4:
		var h := "hip%d" % i
		var k := "knee%d" % i
		var pw := "paw%d" % i
		var front := i < 2
		var sx2 := -1.0 if i % 2 == 0 else 1.0
		var H: Vector3 = _rest_global[h].origin
		var K: Vector3 = _rest_global[k].origin
		var rt: int = B["root"]
		var bh: int = B[h]
		var bk: int = B[k]
		var bp: int = B[pw]
		var lp := []
		var lr := []
		var lw := []
		var lc := []
		if front:
			# shoulder (inside the chest, then a bulge), upper arm back to the elbow,
			# a straight forearm narrowing to the wrist, the pastern into the paw
			lp = [H + Vector3(-sx2 * 0.03, 0.08, 0.01), H + Vector3(-sx2 * 0.004, 0.02, -0.006), H + Vector3(0, -0.045, 0.004),
				H + Vector3(0, -0.105, 0.014), H + Vector3(0, -0.15, 0.02), K + Vector3(0, -0.025, 0.012),
				K + Vector3(0, -0.07, 0.002), K + Vector3(0, -0.112, -0.002), K + Vector3(0, -0.138, -0.012)]
			lr = [0.045, 0.064, 0.06, 0.053, 0.047, 0.042, 0.035, 0.029, 0.033]
			lw = [[rt, bh, 0.0], [rt, bh, 0.5], [rt, bh, 1.0], [bh, bk, 0.0], [bh, bk, 0.3], [bh, bk, 0.85], [bk, bp, 0.0], [bk, bp, 0.45], [bk, bp, 1.0]]
		else:
			# a round thigh out of the rump, the stifle forward, the gaskin back to a
			# narrow hock, then down to the paw: a dog's hind leg, not a tube
			lp = [H + Vector3(-sx2 * 0.035, 0.07, 0.0), H + Vector3(-sx2 * 0.02, 0.015, 0.002), H + Vector3(-sx2 * 0.006, -0.04, -0.012),
				H + Vector3(0, -0.095, 0.002), H + Vector3(0, -0.14, 0.016), K + Vector3(0, -0.002, 0.024),
				K + Vector3(0, -0.05, 0.01), K + Vector3(0, -0.108, -0.004), K + Vector3(0, -0.135, -0.012)]
			lr = [0.05, 0.086, 0.08, 0.066, 0.05, 0.036, 0.03, 0.029, 0.034]
			lw = [[rt, bh, 0.0], [rt, bh, 0.55], [rt, bh, 1.0], [bh, bk, 0.0], [bh, bk, 0.2], [bh, bk, 0.65], [bk, bp, 0.0], [bk, bp, 0.45], [bk, bp, 1.0]]
		for j in lp.size():
			lc.append(C_COAT.lerp(C_WHITE, _ss(6.5, 8.0, float(j))))
		var lobes := []
		for j in lp.size():
			lobes.append(0.0)
		var lb0 := _V.size()
		_loft(lp, lr, lc, lw, 10, lobes, 0, 0.0, C_SADDLE if not front else NOCOL, C_BELLY, Vector3.RIGHT, Vector2(1.0, 0.84 if not front else 0.9), false)
		# where the leg grows out of the body, its light is the body's: the top rings'
		# normals turn toward the body's own there, so no crease or ball shows
		var bc := Vector3(0, 0.338, -0.15) if front else Vector3(0, 0.386, 0.16)
		var br := Vector3(0.138, 0.171, 0.15) if front else Vector3(0.133, 0.126, 0.14)
		for ring in 3:
			for q in 10:
				var vi := lb0 + ring * 10 + q
				var d := (_V[vi] - bc)
				var bn := Vector3(d.x / (br.x * br.x), d.y / (br.y * br.y), d.z / (br.z * br.z)).normalized()
				_N[vi] = _N[vi].lerp(bn, [1.0, 0.75, 0.35][ring]).normalized()
		if front:
			# a soft tuft at the elbow breaks the outline
			_tuft(h, Vector3(0, -0.13, 0.035), Vector3(sx2 * 0.1, -0.8, 1.0), 0.045, 0.026, C_COAT, C_TUFT, Vector3(0, -0.3, 0), 0.5, 5, Vector3.RIGHT)
		else:
			_trousers(h, sx2, 0.082, -0.005, 0.075)
		# the paw: big, soft and pale, three toes
		_sph(pw, 1.0, Vector3(0, -0.03, -0.024), C_WHITE, Vector3(0.056, 0.034, 0.068), 10, 6)
		for tx in [-0.025, 0.0, 0.025]:
			_sph(pw, 0.02, Vector3(tx, -0.04, -0.082 + absf(tx) * 0.4), C_WHITE, Vector3(1, 0.8, 1.05), 6, 3)
	_mark("legs")
	# ---- the tail: a round, full brush, ONE smooth skin over its five joints
	# (blended weights: no segment rings), ginger like her back with only the last
	# third going to cream, soft at the end; round from every side, never a sheet
	var tp := []
	var trd := []
	var tcl := []
	var twt := []
	var tlb := []
	var TL := 0.43
	var NS := 13
	for i in NS:
		var s := float(i) / float(NS - 1)
		var z := 0.285 + s * TL
		tp.append(Vector3(0, 0.45, z))
		# slim at the root, fullest two thirds along, closing to a soft round end
		trd.append(lerpf(0.03, 0.06, _ss(0.0, 0.62, s)) * (1.0 - 0.78 * _ss(0.74, 1.0, s)))
		tcl.append(C_COAT.lerp(TAIL_END, _ss(0.68, 0.97, s)))
		twt.append(_chain_w("tail", 5, 0.3, 0.07, z))
		tlb.append(lerpf(0.05, 0.2, _ss(0.1, 0.6, s)))
	_loft(tp, trd, tcl, twt, 12, tlb, 6, 11.0, C_SADDLE, C_TUFT)
	# soft tufts lying back along its fuller part, all round: a brush's broken,
	# fluffy outline (shingles of fur, not petals)
	for ri in 3:
		var s := 0.32 + ri * 0.15     # 5 Dec: all on the full part (the last ring sat where it narrows: fingers)
		var z := 0.285 + s * TL
		var bi := clampi(int(round((z - 0.3) / 0.07)), 0, 4)
		var bz := 0.3 + bi * 0.07
		var r := lerpf(0.03, 0.06, _ss(0.0, 0.62, s))
		var c0 := C_COAT.lerp(TAIL_END, _ss(0.68, 0.97, s))
		var c1 := C_COAT.lerp(TAIL_END, _ss(0.68, 0.97, s + 0.12)).lerp(C_TUFT, 0.2)
		for k in 4:
			var a := TAU * (k + 0.5 * (ri % 2)) / 4.0 + 0.4
			var u := Vector3(cos(a), sin(a), 0)
			# 5 Dec: they lie close along it (11 to 6 degrees off the tail, was 24 to 14),
			# shorter and wider: from three quarters behind they fanned out like a whisk
			_tuft("tail%d" % bi, Vector3(u.x * r * 0.75, u.y * r * 0.75, z - bz), u * (0.2 - ri * 0.05) + Vector3(0, 0, 1), 0.066 + ri * 0.004, 0.036, c0, c1, Vector3(0, -0.06, 0.02), 0.5, 5, u)
	# the soft end
	# (brief 79: from three quarters behind the cream end read as a cotton puff:
	# now the cream is warmer and only the last quarter, and the end is a soft
	# point lying in line, not a ball)
	_tuft("tail4", Vector3(0, 0, 0.1), Vector3(0, -0.04, 1), 0.075, 0.02, TAIL_END, TAIL_END.lightened(0.05), Vector3(0, -0.1, 0), 0.5, 6)
	_mark("tail")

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

## Pose one joint by a basis (the tail: pitch first, then the wag).
func _pose_b(nm: String, b: Basis) -> void:
	var i: int = B[nm]
	if _pnodes.has(i):
		var n: Node3D = _pnodes[i]
		n.position = _rest_pos[i]
		n.basis = b
		return
	_bone_local[i] = Transform3D(b, _rest_pos[i])

var wag_swing := 0.0             # the tail root's sideways angle this frame (the rump follows)
## Brief 133, THE LEAN THAT READS AS A LEAN: in a turn at speed the head LEADS into it (HEAD_LEAD x the
## lean, yaw) and the tail STREAMS OUT the other way (TAIL_STREAM x the lean, more toward the tip), so
## a still from behind shows a curve (nose in, body tipped in, tail out) and never "turning on the spot".
const HEAD_LEAD := 0.6
const TAIL_STREAM := 0.55
var lean_now := 0.0
## Brief 133: the gulp's swell is twice the girth it was (0.32, 0.12), and a LICK of the lips after
## (channel `lick` 0..1: the tongue out and up over the nose, across and back).
const GULP_X := 0.64
const GULP_Y := 0.24
## Brief 133, CAUGHT FROM BEHIND: channel `caught_side` (+1 the lens is on her right, -1 her left):
## the head turns CAUGHT_TURN toward the lens (one wide eye shows from straight behind) and the paw
## she lifts is the front paw on that side.
const CAUGHT_TURN := 0.75
const CARRY_TAIL_SIDE := 0.55    # radians the tail leans to her left while she carries
const HIGH_TAIL_SIDE := 0.3      # radians a high tail leans to her right (beside the head from behind)
const HIGH_TAIL_CURL := 0.2      # and each joint past the second curls on round that way (radians)
var _leg := [Vector3.ZERO, Vector3.ZERO, Vector3.ZERO, Vector3.ZERO]   # per leg (hip, knee, hip sideways) before the last poses
var paws_a := 0.0                # how far she has reared up (radians), paws up
var paws_hi := 0.0               # 0 for a low table, 1 for a high counter
var bow_a := 0.0                 # how far the front is down in a play bow (radians, nose down)
const PAW_LEVEL := 0.85         # how much of the leg's tilt the paw takes back (flat paws)
const PAWS_EDGE := 0.42          # the edge is this far ahead of her middle (the brain stands her there)
const PAWS_A0 := 0.62            # how far she rears for an edge 0.5 m up ...
const PAWS_AK := 1.1             # ... and how much more for each metre higher
const PAWS_HIP := Vector3(0, 0.29, 0.06)    # where her hips go (the hind feet step in under her)
const PAWS_HEAD := Vector3(0, 0.05, -0.16) # the head reaches out over the top (the neck goes half way)
const PAWS_LEVEL := 1.0         # how much of the rear the head takes back (it looks at the top)
const PAWS_FRONT := Vector2(0.0, 0.0)      # extra (hip, wrist) on the front legs
const PAWS_HIND := Vector2(0.5, -0.62)     # the hind legs: thigh forward, hock back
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
	# brief 127, the jump you can SEE: a deep crouch before the spring (channel
	# crouch, snapped in within two frames), a stretch off the ground, all four
	# tucked at the top, the front reaching down to land (channel air_v: +1
	# rising fast, -1 falling fast), and a real squash on landing (land())
	var cr_in := clampf(_c("crouch"), 0.0, 1.0)
	crouch_w = move_toward(crouch_w, cr_in, dt * (40.0 if cr_in > crouch_w else 7.0))
	air_v = clampf(_c("air_v"), -1.0, 1.0)
	air_w = move_toward(air_w, 1.0 if airborne else 0.0, dt * (12.0 if airborne else 16.0))
	# a fast turn (the zoomies, a sharp corner at a run): the body leans into it
	# and the back end swings out; read from the dog's own turning, no channel
	var yaw_now := global_transform.basis.get_euler().y
	var yr := 0.0
	if dt > 0.0 and _yaw_seen:
		yr = wrapf(yaw_now - _last_yaw, -PI, PI) / dt
	_last_yaw = yaw_now
	_yaw_seen = true
	turn_rate = lerpf(turn_rate, clampf(yr, -12.0, 12.0), minf(1.0, dt * 8.0))
	# step 10: she leans into EVERY turn, a little at a walk, more at a trot and a run
	var fast := clampf((speed - 0.6) / 2.6, 0.0, 1.0)
	# brief 127: twice the roll (to 0.8 rad at a run), the rump swinging out twice as far
	var lean := clampf(turn_rate * speed * LEAN_K, -LEAN_MAX, LEAN_MAX) * fast
	lean_now = lean
	var swing := clampf(turn_rate * 0.3, -0.6, 0.6) * fast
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
	# the quiet walk: a lower body, a shorter step, each paw lifted high and set down with care
	var sneak := clampf(_c("sneak"), 0.0, 1.0)
	amp *= 1.0 - 0.35 * sneak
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
			k = sin(q * PI) * (0.9 if i < 2 else 0.7) * (1.0 + 0.9 * sneak)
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
			hip_z += -skid * 0.95 * (1.0 if i >= 2 else 0.5)
			# brief 127: the front paws scrabble for grip while the back end swings
			if i < 2:
				var sp2 := fposmod(scr_ph * 1.6 + i * 0.5, 1.0)
				hip_a = lerpf(hip_a, 0.25 + sin(sp2 * TAU) * 0.7, absf(skid))
				knee_a = lerpf(knee_a, -maxf(0.0, cos(sp2 * TAU)) * 1.1, absf(skid))
		# digging: the front paws scrape fast in turn, the hind legs brace back
		if dig > 0.0:
			if i < 2:
				var dp := t * TAU * 4.5 + i * PI
				hip_a = lerpf(hip_a, 0.55 + sin(dp) * 0.6, dig)
				knee_a = lerpf(knee_a, -1.0 - cos(dp) * 0.55, dig)
			else:
				hip_a = lerpf(hip_a, -0.3, dig)
				knee_a = lerpf(knee_a, 0.35, dig)
		# the whole-body shake: legs braced wide
		hip_z += (-0.14 if i % 2 == 0 else 0.14) * clampf(_c("shake_body"), 0.0, 1.0)
		# the zoomies' tuck: hind legs come forward under the body
		if tuck > 0.0 and i >= 2:
			hip_a -= 0.35 * tuck
		_leg[i] = Vector3(hip_a, knee_a, hip_z)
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
		bob = sin(phase * TAU * 2.0) * 0.006 * (1.0 - sneak)
	if scrabble > 0.0:
		bob += sin(scr_ph * TAU * 2.0) * 0.012 * scrabble
		pitch += 0.12 * scrabble
	squash = move_toward(squash, 0.0, dt * 3.0)
	var breathe := sin(t * TAU * (0.35 if lie > 0.8 else 0.0)) * 0.006 * lie
	if ch.has("breath"):
		breathe = (clampf(_c("breath"), 0.0, 1.0) - 0.5) * 0.008 * lie     # the bob in time with the ribs
	# the back end swings wide in a skid (about 50 degrees) and the body leans
	# the bottom wiggles: at a trot the back end sways with the stride; standing
	# with a big wag, the rump swings with the tail (the whole back end wags)
	trot_w = clampf(1.0 - absf(speed - 3.3) / 1.8, 0.0, 1.0) * moving
	var wig := sin(phase * TAU) * 0.11 * trot_w + wag_swing * 0.22 * wag * (1.0 - moving) * (1.0 - lie)
	# the whole-body shake (shake_body, shake_wave): a bump of shaking that rolls
	# from the nose (wave 0) to the tail's end (wave 1); here the shoulders and hips
	var sb := clampf(_c("shake_body"), 0.0, 1.0)
	var sw := clampf(_c("shake_wave"), 0.0, 1.0)
	sk_head = sb * _bump(sw, 0.18, 0.3)
	sk_shoulder = sb * _bump(sw, 0.4, 0.3)
	sk_hip = sb * _bump(sw, 0.62, 0.3)
	sk_tail = sb * _bump(sw, 0.85, 0.3)
	var shake_old := shake * (1.0 - sb)
	var ry := skid * 1.25 + swing + wig + sin(t * TAU * 7.5 - 1.6) * 0.32 * sk_hip
	var rz := roll * 1.35 + sin(t * TAU * 7.0) * 0.3 * shake_old + sin(t * TAU * 7.5 - 0.8) * 0.42 * sk_shoulder + lean + skid * 0.5 + sin(phase * TAU) * 0.06 * trot_w
	var root_pos := Vector3(0.26 * sin(ry), bob + bark_k * 0.018 - sit_e * 0.075 - guilty_w * 0.06 - squash * 0.09 - lie * 0.2 - absf(lean) * 0.05 + breathe + roll * 0.04, 0)
	root_pos.x += roll * 0.32
	# digging: nose down, the rear up
	root_pos.y += dig * 0.03
	root_pos.y -= 0.04 * sneak
	root_pos.y += 0.02 * clampf(_c("give"), 0.0, 1.0) * sit_e
	root_pos.z -= 0.05 * clampf(_c("nose"), 0.0, 1.0)
	var cw0 := clampf(_c("come_on"), 0.0, 1.0)
	var root_rot := Vector3(pitch + sit_e * 0.42 + 0.08 * clampf(_c("give"), 0.0, 1.0) * sit_e - guilty_w * 0.06 - lie * 0.06 + tuck * 0.12 - dig * 0.2, ry + 0.3 * signf(_c("come_on_side", 1.0)) * cw0, rz)
	# paws up at an edge (channels paws_up 0..1, paws_h the edge's height over her
	# paws): she rears onto her hind legs, the hind feet step in under her, front
	# paws on the edge PAWS_EDGE ahead, her head out over the top
	var pw := clampf(_c("paws_up"), 0.0, 1.0)
	var pe := pw * pw * (3.0 - 2.0 * pw)
	paws_a = 0.0
	var paws_off := Vector3.ZERO
	if pe > 0.0:
		var H := clampf(_c("paws_h", 0.75), 0.4, 1.0)
		paws_a = clampf(PAWS_A0 + (H - 0.5) * PAWS_AK, 0.5, 1.15) * pe
		var R := Basis(Vector3.RIGHT, paws_a)
		var hip_rest := Vector3(0, 0.35, 0.2)
		var off := hip_rest.lerp(PAWS_HIP + Vector3(0, (H - 0.75) * 0.35, 0), pe) - R * hip_rest
		root_rot.x += paws_a
		root_pos += off
		# the front legs reach from the shoulder to the edge
		var fh := R * Vector3(0, 0.34, -0.17) + off
		var d := Vector3(0, H + 0.03, -PAWS_EDGE) - fh
		var phi := atan2(-d.z, -d.y)
		var bend := clampf((0.36 - d.length()) * 5.0, 0.0, 1.2)
		for i in 4:
			var l: Vector3 = _leg[i]
			var w := _c("paw_wave") if i == 1 else 0.0
			if i < 2:
				_leg[i] = l.lerp(Vector3(phi - paws_a + bend * 0.5 + PAWS_FRONT.x + w * 0.35, -bend + PAWS_FRONT.y - w * 0.5, 0.0), pe)
			else:
				_leg[i] = l.lerp(Vector3(-paws_a + PAWS_HIND.x, PAWS_HIND.y, (0.12 if i == 3 else -0.12)), pe)
		# higher edges: the head reaches up more and looks down less
		paws_hi = clampf((H - 0.6) / 0.35, 0.0, 1.0)
		paws_off = R.inverse() * ((PAWS_HEAD + Vector3(0, 0.1 * paws_hi, 0)) * pe)
	# the play bow (channel bow): the front goes down to the elbows, the rump
	# stays up, a little bounce
	var bw := clampf(_c("bow"), 0.0, 1.0)
	bw = bw * bw * (3.0 - 2.0 * bw)
	bow_a = 0.0
	var stw := clampf(_c("stretch"), 0.0, 1.0)
	if bw > 0.0:
		bow_a = -0.42 * bw - 0.2 * stw
		var R2 := Basis(Vector3.RIGHT, bow_a)
		var hr := Vector3(0, 0.35, 0.2)
		root_rot.x += bow_a
		root_pos += hr - R2 * hr + Vector3(0, absf(sin(t * TAU * 1.4)) * 0.018 * bw, 0)
		for i in 4:
			var l: Vector3 = _leg[i]
			if i < 2:
				_leg[i] = l.lerp(Vector3(1.02, 0.62, (-0.1 if i == 0 else 0.1)).lerp(Vector3(1.55, 0.05, (-0.12 if i == 0 else 0.12)), stw), bw)
			else:
				_leg[i] = l.lerp(Vector3(0.42, 0.0, (-0.06 if i == 2 else 0.06)).lerp(Vector3(0.45, 0.25, (-0.1 if i == 2 else 0.1)), stw), bw)
		# brief 127: the long stretch draws her out (front paws far ahead, her whole length longer)
		root_pos.z -= 0.05 * stw
	# brief 127: the crouch before the spring: chest nearly to the floor, the rump
	# up, hind legs coiled (ears back and tail up: _animate_ears, _animate_tail)
	if crouch_w > 0.0:
		var cw2 := crouch_w * crouch_w * (3.0 - 2.0 * crouch_w)
		var ca := CROUCH_PITCH * cw2
		var R5 := Basis(Vector3.RIGHT, ca)
		var hr5 := Vector3(0, 0.35, 0.2)
		root_rot.x += ca
		root_pos += hr5 - R5 * hr5 + Vector3(0, CROUCH_DROP * cw2, 0)
		for i in 4:
			var l: Vector3 = _leg[i]
			if i < 2:
				_leg[i] = l.lerp(Vector3(1.1, 0.85, (-0.12 if i == 0 else 0.12)), cw2)
			else:
				_leg[i] = l.lerp(Vector3(0.95, -1.35, (-0.1 if i == 2 else 0.1)), cw2)
	# brief 127, the steal's LUNGE (channel lunge): the front drops and reaches,
	# the hind legs push, the whole of her shoots at the food
	var lg := clampf(_c("lunge"), 0.0, 1.0)
	if lg > 0.0:
		root_rot.x += -0.2 * lg
		root_pos += Vector3(0, -0.035, -0.07) * lg
		for i in 4:
			var l: Vector3 = _leg[i]
			if i < 2:
				_leg[i] = l.lerp(Vector3(0.55, 0.45, (-0.1 if i == 0 else 0.1)), lg)
			else:
				_leg[i] = l.lerp(Vector3(-0.45, 0.35, (-0.08 if i == 2 else 0.08)), lg)
	# THE CAUGHT LOOK made big (channel caught): the whole of her low, legs folded
	# under, and the front right paw lifted, trembling a little
	var cg := clampf(_c("caught"), 0.0, 1.0)
	if cg > 0.0:
		root_pos.y -= 0.1 * cg
		root_rot.x += -0.08 * cg
		var lift_i := 0 if _c("caught_side", 1.0) < 0.0 else 1
		for i in 4:
			var l: Vector3 = _leg[i]
			var sd := 1.0 if i == 1 else -1.0
			if i == lift_i:
				_leg[i] = l.lerp(Vector3(0.75 + sin(t * TAU * 5.0) * 0.06, -2.1, 0.12 * sd), cg)
			elif i < 2:
				_leg[i] = l.lerp(Vector3(0.3, 0.35, 0.12 * sd), cg)
			else:
				_leg[i] = l.lerp(Vector3(0.85, -1.25, (-0.12 if i == 2 else 0.12)), cg)
	# in the air: hind legs thrust out behind off the ground, all four tucked at
	# the top, the front reaching down and forward to land; nose up rising, down falling
	if air_w > 0.0 and ch.has("air_v"):
		var up := clampf(air_v, 0.0, 1.0)
		var dn := clampf(-air_v, 0.0, 1.0)
		var top := 1.0 - maxf(up, dn)
		for i in 4:
			var l: Vector3 = _leg[i]
			var tg2: Vector3
			if i < 2:
				tg2 = Vector3(1.0, -1.6, 0.0) * up + Vector3(1.25, -2.0, 0.0) * top + Vector3(0.55, -0.15, 0.0) * dn
			else:
				tg2 = Vector3(-1.35, 0.45, 0.0) * up + Vector3(1.25, -2.1, 0.0) * top + Vector3(0.25, -0.5, 0.0) * dn
			_leg[i] = l.lerp(tg2, air_w * (1.0 - crouch_w))
		root_rot.x += AIR_PITCH * air_v * air_w
	# the landing: legs fold to take her weight (with the squash of the root)
	if squash > 0.05 and crouch_w < 0.05 and air_w < 0.5:
		var sq := clampf(squash, 0.0, 1.0) * 0.8
		root_rot.x += -0.12 * sq
		for i in 4:
			var l: Vector3 = _leg[i]
			if i < 2:
				_leg[i] = l.lerp(Vector3(0.7, 0.6, (-0.1 if i == 0 else 0.1)), sq)
			else:
				_leg[i] = l.lerp(Vector3(0.75, -1.05, (-0.08 if i == 2 else 0.08)), sq)
	# tug (channels tug, tug_pull, tug_shake): front low and braced, rump up, the
	# whole body heaving back; the tumble (channel tumble): down on her bottom with
	# the front paws coming up, a bump
	var tg := clampf(_c("tug"), 0.0, 1.0)
	tg = tg * tg * (3.0 - 2.0 * tg)
	var tpull := clampf(_c("tug_pull"), 0.0, 1.0)
	var tsh := clampf(_c("tug_shake"), 0.0, 1.0)
	var tb := clampf(_c("tumble"), 0.0, 1.0)
	tb = tb * tb * (3.0 - 2.0 * tb)
	tug_a = 0.0
	if tg > 0.0:
		tug_a = (-0.22 - 0.12 * tpull) * tg
		var R3 := Basis(Vector3.RIGHT, tug_a)
		var hr3 := Vector3(0, 0.35, 0.2)
		root_rot.x += tug_a
		root_pos += (hr3 - R3 * hr3) + Vector3(0, -0.02 * tg, 0.05 * tpull * tg)
		root_rot.y += sin(t * TAU * 4.5) * 0.12 * tsh * tg
		for i in 4:
			var l: Vector3 = _leg[i]
			if i < 2:
				_leg[i] = l.lerp(Vector3(0.62 + 0.1 * tpull, 0.35, (-0.1 if i == 0 else 0.1)), tg)
			else:
				_leg[i] = l.lerp(Vector3(0.12 - 0.15 * tpull, 0.32, (-0.08 if i == 2 else 0.08)), tg)
	if tb > 0.0:
		root_rot.x += 0.45 * tb
		root_pos.y -= 0.06 * tb
		for i in 4:
			var l: Vector3 = _leg[i]
			if i < 2:
				_leg[i] = l.lerp(Vector3(-0.2, -0.9, (-0.15 if i == 0 else 0.15)), tb)
			else:
				_leg[i] = l.lerp(Vector3(1.0, -1.7, (-0.2 if i == 2 else 0.2)), tb)
	# give (channel give): sitting tall to offer, the right front paw lifting and
	# patting the air now and then, as a dog does when it wants you to take it
	var gv := clampf(_c("give"), 0.0, 1.0)
	gv = gv * gv * (3.0 - 2.0 * gv)
	if gv > 0.0:
		var pat := maxf(0.0, sin(t * TAU * 0.6)) * (0.5 + 0.5 * sin(t * TAU * 3.0))
		var l1: Vector3 = _leg[1]
		_leg[1] = l1.lerp(Vector3(0.85 + 0.3 * pat, -1.55 + 0.25 * pat, 0.06), gv)
	# asleep (brief 133): a paw that runs in a dream (channel dream_run 0..1): the front legs paddle
	# from the shoulder and the wrist, the hind ones a little, out of step
	var dr := clampf(_c("dream_run"), 0.0, 1.0) * clampf((lie - 0.5) * 2.0, 0.0, 1.0)
	if dr > 0.0:
		for i in 4:
			var l0: Vector3 = _leg[i]
			var d_amp := DREAM_PADDLE if i < 2 else DREAM_PADDLE * 0.45
			var d_ph := t * TAU * 3.4 + (PI if i % 2 == 1 else 0.0) + (0.7 if i >= 2 else 0.0)
			_leg[i] = l0 + Vector3(sin(d_ph) * d_amp * dr, -maxf(0.0, sin(d_ph + 1.2)) * d_amp * 1.1 * dr, 0)
	for i in 4:
		var l: Vector3 = _leg[i]
		_pose("hip%d" % i, Vector3(l.x, 0, l.z))
		_pose("knee%d" % i, Vector3(l.y, 0, 0))
		# the paw keeps most of its own level: flat on the ground standing, sitting,
		# bowing, lying and on a top; in the swing of a step it lags and curls
		var lev := -(root_rot.x + l.x + l.y) * PAW_LEVEL
		_pose("paw%d" % i, Vector3(lev, 0, 0))
	_pose("root", root_rot, root_pos, Vector3(1.0 + squash * 0.16, 1.0 - squash * 0.24, 1.0 + squash * 0.06 + 0.12 * clampf(_c("stretch"), 0.0, 1.0)))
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
	var hy := head_extra.y + look_y + sin(t * 0.7) * 0.05 * (1.0 - moving) * (0.0 if lp is Vector3 else 1.0) - wig
	hy += HEAD_LEAD * lean_now
	# (looking up at whoever caught her, the "Tut tut": only a glance toward the lens, so she still looks up at her)
	hy -= CAUGHT_TURN * signf(_c("caught_side", 1.0)) * clampf(_c("caught"), 0.0, 1.0) * (0.25 if ch.has("look") else 1.0)
	var hz := head_extra.z + tilt + sin(t * TAU * 7.0 + 0.9) * 0.6 * shake_old + sin(t * TAU * 7.5 + 0.9) * 0.75 * sk_head
	hx -= dig * 0.6
	hx -= 0.32 * sneak
	# brief 127: in the crouch the head stays up, eyes on where she is going
	hx -= CROUCH_PITCH * crouch_w * 0.8
	hz += lean * 0.5
	if scratch > 0.0:
		hz += 0.35 * scratch
		hy += 0.25 * scratch
	var hw0 := clampf(_c("hello"), 0.0, 1.0)
	_pose("neck", Vector3(hx * 0.35 - lie * 0.35 - paws_a * 0.45, hy * 0.3, 0), paws_off * 0.6 + Vector3(0, -0.015, -0.035) * hw0 * hw0 * (3.0 - 2.0 * hw0))
	hx -= paws_a * PAWS_LEVEL + (0.3 - 0.22 * paws_hi) * pe
	# the play bow: the head comes up level, looking ahead
	hx -= bow_a * 1.5
	# the hello: the nose goes forward and a little down, slowly, and sniffs
	var hw := clampf(_c("hello"), 0.0, 1.0)
	hw = hw * hw * (3.0 - 2.0 * hw)
	var greet_off := Vector3(0, -0.05, -0.1) * hw
	if hw > 0.0:
		hx += -0.1 * hw + sin(t * TAU * 7.0) * 0.03 * hw * (1.0 if sin(t * TAU * 0.7) > 0.0 else 0.0)
	# tug: the head low and pulled back, shaking side to side in bursts
	if tg > 0.0:
		hx += (-0.15 - tug_a * 0.8) * tg
		hy += sin(t * TAU * 4.5) * 0.5 * tsh * tg
		hz += sin(t * TAU * 4.5 + 0.7) * 0.3 * tsh * tg
		greet_off += Vector3(0, 0, 0.03 * tpull) * tg
	if tb > 0.0:
		hx += 0.25 * tb
	# come on (channels come_on, come_on_side): the body twists and the head
	# turns right round over one shoulder, chin up, to look back at the follower
	var cw := clampf(_c("come_on"), 0.0, 1.0)
	cw = cw * cw * (3.0 - 2.0 * cw)
	if cw > 0.0:
		var cs := signf(_c("come_on_side", 1.0))
		hy += 1.45 * cs * cw
		hx += 0.12 * cw
		hz += 0.18 * cs * cw
	# wear (channel wear): under the sheet her head is lower and her ears flat;
	# peep (channel peep): now and then her face pokes out at the front edge and
	# looks one way, then the other
	var ww := clampf(_c("wear"), 0.0, 1.0)
	var pp := clampf(_c("peep"), 0.0, 1.0)
	pp = pp * pp * (3.0 - 2.0 * pp)
	if ww > 0.0:
		hx -= 0.12 * ww * (1.0 - pp)
		hy += sin(t * TAU * 0.45) * 0.55 * pp
		greet_off += Vector3(0, -0.015, -0.09) * pp
	# nose (channel nose): a quick push of the nose forward into the thing; the
	# body leans in behind it
	var nw := clampf(_c("nose"), 0.0, 1.0)
	if nw > 0.0:
		greet_off += Vector3(0, -0.01, -0.13) * nw
		hx += 0.08 * nw
	# give: the nose comes up to them (the thing held up), a little forward
	if gv > 0.0:
		hx += 0.12 * gv
		greet_off += Vector3(0, 0.02, -0.02) * gv
	# take (5 Dec, the mirror of give): the nose reaches forward and a little up to
	# the hand (the look channel already turns the head to it), slowly
	var tkw := clampf(_c("take"), 0.0, 1.0)
	tkw = tkw * tkw * (3.0 - 2.0 * tkw)
	if tkw > 0.0:
		hx += 0.1 * tkw
		greet_off += Vector3(0, 0.015, -0.07) * tkw
	# brief 127, the yawn (channel yawn): the head thrown back, ears back
	var yw := clampf(_c("yawn"), 0.0, 1.0)
	if yw > 0.0:
		hx += 0.75 * yw
		hz += 0.12 * yw
	# the steal's lunge: the head shoots forward and a little down at the food
	if lg > 0.0:
		greet_off += Vector3(0, -0.03, -0.1) * lg
		hx += -0.12 * lg
	if cg > 0.0:
		hx += -0.18 * cg
	# the gulp: a swell that runs from under the jaw down the throat (the neck's
	# girth; the head takes the swell back off so it keeps its size)
	var gp := _c("gulp", -1.0)
	var gsw := _bump(gp, 0.5, 0.45) if gp >= 0.0 else 0.0
	if gsw > 0.0:
		_pose("neck", Vector3(hx * 0.35 - lie * 0.35 - paws_a * 0.45, hy * 0.3, 0), paws_off * 0.6, Vector3(1.0 + GULP_X * gsw, 1.0 + GULP_Y * gsw, 1.0 + GULP_X * gsw))
	_pose("head", Vector3(hx, hy, hz), paws_off + greet_off, Vector3(1.0 / (1.0 + GULP_X * gsw), 1.0 / (1.0 + GULP_Y * gsw), 1.0 / (1.0 + GULP_X * gsw)))
	var lk := clampf(_c("lick"), 0.0, 1.0)
	var j := maxf(maxf(maxf(jaw_open, bark_k * 0.75), pant * (0.32 + sin(t * TAU * 3.2) * 0.05)), 0.2 * lk)
	_pose("jaw", Vector3(j, 0, 0))
	# the tongue stays back in the mouth unless the dog pants or barks (or licks her lips)
	var tout := maxf(maxf(pant, bark_k), lk)
	if lk > 0.0:
		# the lick: out, curled UP over the nose, swept across and back
		var sw2 := sin(t * TAU * 2.2) * 0.55 * lk
		_pose("tongue", Vector3(-0.9 * lk, sw2, 0), Vector3(0.012 * sin(t * TAU * 2.2) * lk, 0.012 * lk, -0.05 * lk), Vector3.ONE * lerpf(0.7, 1.15, lk))
	else:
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
	_animate_tail(dt, has_ch, pleased, guilty, clampf((speed - 3.0) / 3.5, 0.0, 1.0))
	sprint_w = move_toward(sprint_w, clampf((speed - 4.6) / 2.0, 0.0, 1.0), dt * 3.0)
	_animate_ears(dt, moving, bark_k, shake, maxf(clampf((speed - 3.0) / 3.5, 0.0, 1.0), absf(skid)))
	_copy_to_bones()

func _animate_tail(dt: float, has_ch: bool, pleased: float, guilty: bool, run := 0.0) -> void:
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
	if dt > 0.0:
		var gpos := global_position
		var fwd_v := 0.0
		if _tl_seen:
			fwd_v = -(global_transform.basis.inverse() * ((gpos - _tl_p) / dt)).z
		var acc_f := (fwd_v - _tl_fwd) / dt if _tl_seen else 0.0
		_tl_p = gpos
		_tl_fwd = fwd_v
		_tl_seen = true
		var hs := minf(dt, 1.0 / 30.0)
		var ft := -tail_lag * TAIL_LAG_K - _tl_v * TAIL_LAG_D
		ft.y += -turn_rate * TAIL_LAG_TURN
		ft.x += clampf(acc_f, -30.0, 30.0) * TAIL_LAG_ACC
		_tl_v += ft * hs
		tail_lag += _tl_v * hs
		tail_lag = Vector2(clampf(tail_lag.x, -0.6, 0.6), clampf(tail_lag.y, -0.8, 0.8))
	tail_ph = fposmod(tail_ph + dt * rate, 1.0)
	spin_ph = fposmod(spin_ph + dt * 3.2, 1.0)
	# height: -1 tucked under, 0 out behind (a little up), +1 high
	# (a scruffy terrier's tail: "out behind" is carried up a little, so from the
	# chase camera it stands above the rump where its wag can be seen)
	var base_x: float
	var seg_x: float
	# the brush arcs back and down along its length (a sabre), so its full end
	# lies behind the rump, under the head as the chase camera sees her
	if h < 0.0:
		base_x = lerpf(-0.45, 1.2, -h) - (paws_a + bow_a) * 0.85
		seg_x = lerpf(0.18, 0.3, -h)
	else:
		# (high is 49 degrees at the root, not upright: an upright brush stands
		# right in front of her head from the chase camera)
		base_x = lerpf(-0.45, -0.85, h) - (paws_a + bow_a) * 0.85
		seg_x = lerpf(0.18, 0.2, h)    # held high, the brush still falls back at its end
	# brief 127: the tail flags up in the crouch and lifts in the air
	var lift := maxf(crouch_w, air_w * (1.0 - maxf(air_v, 0.0) * 0.6))
	base_x = lerpf(base_x, minf(base_x, -1.05), lift)
	# at a run the brush streams out level behind her (never pointing up at the
	# chase camera, over her head)
	base_x = lerpf(base_x, maxf(base_x, -0.12), run)
	seg_x = lerpf(seg_x, 0.04, run)
	var stiff := clampf((rate - 4.5) / 3.0, 0.0, 1.0) * (1.0 - w)     # proud: quick and small
	var amp := (0.16 + 0.7 * w) * (1.0 - spin * 0.7)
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
		# the lag: more toward the tip
		xx += tail_lag.x * (0.35 + 0.12 * i)
		yy += tail_lag.y * (0.45 + 0.18 * i)
		# a lean into a turn: the tail streams out to the outside, more toward the tip
		yy += TAIL_STREAM * lean_now * (0.5 + 0.2 * i)
		# the shake runs on down the tail, a beat behind the body
		yy += sin(t * TAU * 7.0 - 1.2 - i * 0.5) * 0.5 * _c("shake") * (1.0 - clampf(_c("shake_body"), 0.0, 1.0)) + sin(t * TAU * 7.5 - 2.4 - i * 0.5) * 0.7 * sk_tail
		# a scruffy tail is a little floppy at the tip
		if i >= 3:
			xx += 0.05 * (1.0 - stiff)
		# carrying something (the loaf sticks out on her right): the tail is held
		# curved off to her left, so from the chase camera her head and what she
		# carries show beside it
		# held high, the brush leans a little to her right, so it stands beside her
		# head (and her dark left ear) from behind, never in front of it
		var carry := clampf(jaw_open / 0.12, 0.0, 1.0)
		if i <= 1:
			yy -= CARRY_TAIL_SIDE * carry * (1.0 if i == 0 else 0.5)
			yy += HIGH_TAIL_SIDE * maxf(h, 0.0) * (1.0 - carry) * (1.0 if i == 0 else 0.5)
		else:
			# and curls on round to that side along its length (a curled flag), so
			# from behind it reads as an arc, never end-on as a pale blob
			yy += HIGH_TAIL_CURL * _ss(0.0, 0.6, h) * (1.0 - carry) * (1.0 - run)
		# pitch, then the wag about the tail's own up: a tail held high still wags
		# side to side (seen from behind), not round in a cone
		_pose_b("tail%d" % i, Basis(Vector3.RIGHT, xx) * Basis(Vector3.UP, yy))
		if i == 0:
			wag_swing = yy

const EAR_OUT := 0.42           # the ears flare out from the head at rest (seen past its outline from behind)
const EAR_FOLD := -0.32         # and fold down at their middle, so the tips hang
const EAR_BACK := -0.14          # 5 Dec: at rest the flaps hang a little back, so her cheek shows in profile
const SPRINT_EAR := Vector2(-0.32, 0.36)   # 5 Dec: at a sprint, back and down along the neck, close in
const SPRINT_TIP := Vector2(-0.2, 0.06)    # the tip carries on back (unfolded), a little out
const SPRINT_EAR_LONG := 0.3               # and the flap is drawn out this much longer in the wind
var sk_head := 0.0              # the whole-body shake's weight at the head, shoulders, hips, tail
var sk_shoulder := 0.0
var sk_hip := 0.0
var sk_tail := 0.0
var tug_a := 0.0                # the tug's forward pitch of the body (front low, rump up)
var sprint_w := 0.0             # how much of a full sprint this is (the ears lie back)
var trot_w := 0.0               # how much of a trot this is (0 at a stand or a sprint), for the bounces
var tag_s := [Vector2.ZERO, Vector2.ZERO]   # the tag's swing [angle (x fore/aft, y sideways), velocity]

## A soft bump: 1 at c, 0 at c +- w.
static func _bump(x: float, c: float, w: float) -> float:
	var k := clampf(1.0 - absf(x - c) / w, 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)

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
		var tgt := Vector2(EAR_BACK, EAR_OUT)
		if base >= 0.0:
			tgt.y = lerpf(EAR_OUT, 1.15, base)
			tgt.x = lerpf(EAR_BACK, -0.15, base)
		else:
			# flat back along the neck, a little out so they do not stand up like
			# horns when the head drops (the head pitch is taken off the angle)
			tgt.y = lerpf(EAR_OUT, 0.3, -base)
			tgt.x = lerpf(0.0, -0.8, -base) + guilty_w * 0.08     # step 10: the cower keeps them FLAT (was + 0.3)
		tgt.y += bark_k * 0.35 + 0.08 * moving
		# at a run and in a skid the ears stream back and a little out
		tgt.x -= 0.6 * stream
		# ...but flared OUT past the head's outline, so the dark ear shows from
		# behind at a trot and a sprint (never up like a cat's)
		tgt.y = lerpf(tgt.y, 0.75, stream * 0.8)
		# at a full sprint they lie back along the neck, only a little out: flared
		# wide at that speed they read as wings from the chase camera (brief 79).
		# 5 Dec: and LOW: swung back level with the top of her head, each flap was
		# seen end-on from straight behind, two round mouse ears; now they stream
		# back and DOWN along the sides of her neck, close in, long, the tips
		# fluttering in the wind (SPRINT_EAR)
		tgt = tgt.lerp(SPRINT_EAR, sprint_w)
		# brief 127: pinned back in the crouch; streaming down off the ground, then
		# floating up and out as she tops out and comes down
		tgt = tgt.lerp(Vector2(-0.95, 0.3), crouch_w)
		# the yawn and the stretch: ears back
		tgt = tgt.lerp(Vector2(-0.7, 0.55), maxf(clampf(_c("yawn"), 0.0, 1.0), clampf(_c("stretch"), 0.0, 1.0)) * 0.8)
		# caught: flat to the skull, close in
		tgt = tgt.lerp(Vector2(CAUGHT_EAR.x, CAUGHT_EAR.y), clampf(_c("caught"), 0.0, 1.0))
		tgt = tgt.lerp(Vector2(-0.25, 1.45), air_w * clampf(0.5 - air_v, 0.0, 1.0))
		# the flap folds down again at its middle: the tip hangs, so the ear flops
		var tgt2 := Vector2(0.0, EAR_FOLD) if base >= 0.0 else Vector2(lerpf(0.0, -0.35, -base), 0.1)
		if sprint_w > 0.0:
			# at a sprint the tip unfolds and carries the flap on back (a long ear,
			# not a folded round one), and flutters
			var flut := Vector2(sin(t * TAU * 7.0 + i * 1.7) * 0.16, sin(t * TAU * 9.0 + i * 0.9) * 0.2)
			tgt2 = tgt2.lerp(SPRINT_TIP + flut, sprint_w)
		if i == 1 and alert > 0.0:            # the ALERT ear: a floppy ear that half lifts, out
			tgt = tgt.lerp(Vector2(0.1, 1.45 - absf(tilt) * 0.6), alert)   # out to the side and up a little
			tgt2 = tgt2.lerp(Vector2(0.25, -0.75), alert)  # (less when the head tilts); the tip flops over and down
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
		f.x += acc.z * 8.0                    # speeding up (acc.z < 0): the tips stream back; brief 127: doubled, they fling forward when she stops
		f.y += -acc.x * sx * 2.6              # a turn: the outside ear swings out
		f.y += -acc.y * 0.9                   # a bounce: the ears flap up
		f.y += sin(t * TAU * 13.0) * 220.0 * shake
		# every footfall of a trot bounces the ears up and lets them flop
		f.y += sin(phase * TAU + 0.6 + i * 0.5) * 150.0 * trot_w
		v1 += f * h
		a1 += v1 * h
		a1 = Vector2(clampf(a1.x, -1.6, 1.3), clampf(a1.y, -2.9, 2.9))
		var f2 := (tgt2 - a2) * 180.0 - v2 * 6.0 - f * 0.35
		v2 += f2 * h
		a2 += v2 * h
		a2 = Vector2(clampf(a2.x, -1.2, 1.5), clampf(a2.y, -1.0, 1.2))
		ear_debug = Vector2(maxf(ear_debug.x, absf(a1.x - st[0].x) / h), maxf(ear_debug.y, absf(a1.y - st[0].y) / h))
		ear_s[i] = [a1, v1, a2, v2]
		_pose("ear_" + nm + "1", Vector3(a1.x, 0, sx * a1.y), Vector3.ZERO, Vector3(1.0, 1.0 + SPRINT_EAR_LONG * sprint_w, 1.0))
		# the alert ear's tip shrinks a little as it lifts, so it is not a rabbit's
		var tip_s := 1.0 - 0.2 * alert if i == 1 else 1.0
		_pose("ear_" + nm + "2", Vector3(a2.x, 0, sx * a2.y), Vector3.ZERO, Vector3.ONE * tip_s)
	# the collar's tag: a little pendulum, the body's lurches swing it, every
	# step of a trot or a sprint knocks it, so it catches the light
	var ta: Vector2 = tag_s[0]
	var tv: Vector2 = tag_s[1]
	var tfo := -ta * 90.0 - tv * 4.0
	tfo.x += acc.z * 2.2 + sin(phase * TAU) * 190.0 * maxf(trot_w, moving * 0.4)
	tfo.y += -acc.x * 2.2 + sin(t * TAU * 7.0) * 90.0 * shake + cos(phase * TAU) * 90.0 * maxf(trot_w, moving * 0.4)
	tv += tfo * h
	ta += tv * h
	ta = Vector2(clampf(ta.x, -0.9, 0.9), clampf(ta.y, -0.9, 0.9))
	tag_s = [ta, tv]
	_pose("tag", Vector3(ta.x, 0, ta.y))

## For tests and the dog sheet: the angles the ears hold now.
func ear_state() -> Dictionary:
	return {"l": [snappedf(ear_s[0][0].x, 0.01), snappedf(ear_s[0][0].y, 0.01)], "r": [snappedf(ear_s[1][0].x, 0.01), snappedf(ear_s[1][0].y, 0.01)]}
