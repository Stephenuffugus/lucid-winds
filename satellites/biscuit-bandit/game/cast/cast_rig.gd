class_name CastRig
extends Node3D
## The cast's shared craft (CAST lane). A figure is ONE skinned mesh built in
## code: every shape is bound to a bone (or blended between two along a tube),
## one material with vertex colours, so a figure is 1 draw call plus its shadow
## pass, whatever moves. The bones are a RenderingServer skeleton set every
## frame from `_loc` (each bone's pose in its parent's frame), the way the dog's
## body is made (dog_body.gd: a Skeleton3D node drew only the rest pose in the
## web build). A subclass makes its bones and shapes in _build() and poses
## `_loc` in pose_frame(dt). Local -Z is forward, +Y up, the feet at y = 0.
##
## Shadow: `set_shadow("real")` (the engine's shadow pass: the mesh again, one
## more draw), "blob" (a round soft disc under the feet: 1 small draw, 12
## triangles, for people far away), "none".

const NOCOL := Color(0, 0, 0, 0)

var B := {}                               # bone name -> index
var bone_names: Array[String] = []
var _parent: Array[int] = []
var _rest: Array[Transform3D] = []        # rest, in the parent's frame
var _rest_g: Array[Transform3D] = []      # rest, in the figure's frame
var _rest_inv: Array[Transform3D] = []
var _loc: Array[Transform3D] = []         # this frame's pose, in the parent's frame
var _G: Array[Transform3D] = []           # this frame's pose, in the figure's frame
var _V := PackedVector3Array()
var _N := PackedVector3Array()
var _C := PackedColorArray()
var _BI := PackedInt32Array()
var _BW := PackedFloat32Array()
var _I := PackedInt32Array()
var _wind := 0
var tris := 0
var tri_log := {}
var _tri_at := 0
var mesh_inst: MeshInstance3D
var blob: MeshInstance3D
var shadow_mode := "real"
var _skel := RID()
var _mat: Material
## Paint: a Callable(p: Vector3, n: Vector3, col: Color, tag: String) -> Color,
## called for every vertex as it is built (rest frame): stripes, bibs, socks.
var paint: Callable
var paint_tag := ""
## Speed the body measures from its own movement (m/s, flat), smoothed.
var speed := 0.0
var speed_override := -1.0
var _last_pos := Vector3.ZERO
var _pos_seen := false
var yaw_rate := 0.0
var _last_yaw := 0.0
var t := 0.0
var built := false
## Far away: pose only every `pose_every` frames (time is kept), and set_far()
## also swaps the real shadow for the blob.
var pose_every := 1
var _skip := 0
var _acc := 0.0
## Drawn by a host (CastExtras: many cheap figures as ONE mesh): no mesh of its own;
## each frame its bones are written into the host's skeleton from bone host_off on.
var host: Node3D = null
var host_skel := RID()
var host_off := 0

# ------------------------------------------------------------------ the dog
## The dog every cast member watches and answers. Whoever owns a scene may set it
## once (`CastRig.the_dog = dog`); if nobody does, the cast finds the node named
## "Dog" that the dog lanes make (searched at most once a second, for all of them).
static var the_dog: Node3D = null
static var _seek_frame := -100000

func dog_node() -> Node3D:
	if the_dog != null and is_instance_valid(the_dog) and the_dog.is_inside_tree():
		return the_dog
	if not is_inside_tree():
		return null
	var f := Engine.get_process_frames()
	if f - _seek_frame < 60:
		return null
	_seek_frame = f
	var root := get_tree().current_scene
	if root == null:
		return null
	var n := root.find_child("Dog", true, false)
	if n is Node3D and n.has_method("set_mood"):
		the_dog = n
		return the_dog
	return null

## Where a dog's head is (its body's `head` socket, or a guess from its size).
static func dog_head_of(d: Node3D) -> Vector3:
	var own = d.get("head")
	if own is Node3D and (own as Node3D).is_inside_tree():
		return (own as Node3D).global_position
	var b = d.get("body")
	if b is Node3D:
		var h = b.get("head")
		if h is Node3D and (h as Node3D).is_inside_tree():
			return (h as Node3D).global_position
	return d.global_position + Vector3(0, 0.45, 0) - d.global_basis.z * 0.28

## Where a dog's mouth is (its body's `mouth` socket, or just under the head).
static func dog_mouth_of(d: Node3D) -> Vector3:
	var own = d.get("mouth")
	if own is Node3D and (own as Node3D).is_inside_tree():
		return (own as Node3D).global_position
	var b = d.get("body")
	if b is Node3D:
		var m = b.get("mouth")
		if m is Node3D and (m as Node3D).is_inside_tree():
			return (m as Node3D).global_position
	return dog_head_of(d) - d.global_basis.z * 0.14 - Vector3(0, 0.07, 0)

# ------------------------------------------------------------------ bones
func bone(nm: String, parent: String, pos: Vector3, rot := Vector3.ZERO) -> void:
	var i := _parent.size()
	var pi: int = B[parent] if parent != "" else -1
	_parent.append(pi)
	B[nm] = i
	bone_names.append(nm)
	var r := Transform3D(Basis.from_euler(rot), pos)
	_rest.append(r)
	var g := r if pi < 0 else _rest_g[pi] * r
	_rest_g.append(g)
	_rest_inv.append(g.affine_inverse())
	_loc.append(r)
	_G.append(g)

func _ss(a: float, b: float, x: float) -> float:
	var k := clampf((x - a) / (b - a), 0.0, 1.0)
	return k * k * (3.0 - 2.0 * k)

func _col(p: Vector3, n: Vector3, c: Color) -> Color:
	if paint.is_valid():
		return paint.call(p, n, c, paint_tag)
	return c

## A soft light of their own (5 Dec, item 2: "a dark face keeps its features in shade"):
## while building, `glow` (0..1, plus `glow_front` times how much a vertex faces forward)
## goes into the vertex colour's alpha as 1 - glow; the material adds that share of the
## colour as its own light. Everything else is built with glow 0 (alpha 1: no light).
var glow := 0.0
var glow_front := 0.0

func _vert(p: Vector3, n: Vector3, c: Color, b0: int, b1 := 0, w1 := 0.0) -> void:
	_V.append(p)
	_N.append(n)
	var cc := _col(p, n, c)
	cc.a = 1.0 - clampf(glow + glow_front * clampf(-n.z, 0.0, 1.0), 0.0, 1.0)
	_C.append(cc)
	_BI.append_array([b0, b1, 0, 0])
	_BW.append_array([1.0 - w1, w1, 0.0, 0.0])

func _tri(a: int, b: int, c: int) -> void:
	var f := (_V[b] - _V[a]).cross(_V[c] - _V[a]).dot(_N[a] + _N[b] + _N[c])
	if (f > 0.0) == (_wind >= 0):
		_I.append_array([a, b, c])
	else:
		_I.append_array([a, c, b])

func mark(nm: String) -> void:
	tri_log[nm] = int(tri_log.get(nm, 0)) + _I.size() / 3 - _tri_at
	_tri_at = _I.size() / 3

## A primitive mesh bound rigidly to one bone; `local` is in the bone's REST frame.
func prim(bn: String, m: PrimitiveMesh, local: Transform3D, col: Color) -> void:
	var arr := m.get_mesh_arrays()
	var xf: Transform3D = _rest_g[B[bn]] * local
	var nb := xf.basis.inverse().transposed()
	var vs: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
	var ns: PackedVector3Array = arr[Mesh.ARRAY_NORMAL]
	var ix: PackedInt32Array = arr[Mesh.ARRAY_INDEX]
	var base := _V.size()
	var bi: int = B[bn]
	for k in vs.size():
		_vert(xf * vs[k], (nb * ns[k]).normalized(), col, bi)
	if _wind == 0:
		var a: Vector3 = vs[ix[0]]
		var b: Vector3 = vs[ix[1]]
		var c2: Vector3 = vs[ix[2]]
		_wind = 1 if (b - a).cross(c2 - a).dot(ns[ix[0]] + ns[ix[1]] + ns[ix[2]]) > 0.0 else -1
	for k in ix:
		_I.append(base + k)

func sph(bn: String, r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 8, rings := 5, rot := Vector3.ZERO) -> void:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2.0
	s.radial_segments = seg
	s.rings = rings
	prim(bn, s, Transform3D(Basis.from_euler(rot) * Basis.from_scale(scl), pos), col)

## A cone (an ear, a hat's crown, a nose): base radius r, height h along the local +Y.
func cone(bn: String, r: float, h: float, pos: Vector3, col: Color, rot := Vector3.ZERO, scl := Vector3.ONE, seg := 6, r_top := 0.0) -> void:
	var c := CylinderMesh.new()
	c.top_radius = r_top
	c.bottom_radius = r
	c.height = h
	c.radial_segments = seg
	c.rings = 1
	c.cap_top = r_top > 0.0
	c.cap_bottom = true
	var b := Basis.from_euler(rot) * Basis.from_scale(scl)
	prim(bn, c, Transform3D(b, pos + b * Vector3(0, h * 0.5, 0)), col)

func boxm(bn: String, size: Vector3, pos: Vector3, col: Color, rot := Vector3.ZERO) -> void:
	var b := BoxMesh.new()
	b.size = size
	prim(bn, b, Transform3D(Basis.from_euler(rot), pos), col)

## A soft tube along a path given in the figure's REST frame. rad: per ring
## (float, or Vector2 for an elliptical ring: x across, y the other way);
## wts: per ring [bone a, bone b, weight of b] (names); cols: per ring or one
## Color. Rings are shared, so no seam shows at a joint. Closed by a round cap
## at either end if asked. `ref` is the direction the ring's y half points.
func tube(path: Array, rad: Array, wts: Array, cols, sides := 8, cap0 := false, cap1 := true, ref := Vector3.UP) -> void:
	var n := path.size()
	var base := _V.size()
	var tg := Vector3.BACK
	var frames := []
	for i in n:
		var ia := maxi(i - 1, 0)
		var ib := mini(i + 1, n - 1)
		tg = ((path[ib] as Vector3) - (path[ia] as Vector3)).normalized()
		var ax := tg.cross(ref).normalized()
		if ax.length() < 0.5:
			ax = tg.cross(Vector3.RIGHT).normalized()
		var ay := ax.cross(tg).normalized()
		frames.append([ax, ay, tg])
		var rv = rad[i]
		var rx: float = rv.x if rv is Vector2 else float(rv)
		var ry: float = rv.y if rv is Vector2 else float(rv)
		var w: Array = wts[i]
		var c: Color = cols[i] if cols is Array else cols
		for k in sides:
			var a := TAU * k / sides
			var p: Vector3 = (path[i] as Vector3) + ax * cos(a) * rx + ay * sin(a) * ry
			var nn := (ax * cos(a) / maxf(rx, 1e-4) + ay * sin(a) / maxf(ry, 1e-4)).normalized()
			_vert(p, nn, c, B[w[0]], B[w[1]], float(w[2]))
	for r in n - 1:
		for k in sides:
			var a0 := base + r * sides + k
			var a1 := base + r * sides + (k + 1) % sides
			_tri(a0, a0 + sides, a1)
			_tri(a1, a0 + sides, a1 + sides)
	for e in [[cap0, 0, -1.0], [cap1, n - 1, 1.0]]:
		if not e[0]:
			continue
		var i: int = e[1]
		var fr: Array = frames[i]
		var rv = rad[i]
		var rr: float = (rv.x + rv.y) * 0.5 if rv is Vector2 else float(rv)
		var w: Array = wts[i]
		var c: Color = cols[i] if cols is Array else cols
		var d: Vector3 = (fr[2] as Vector3) * float(e[2])
		_vert((path[i] as Vector3) + d * rr * 0.8, d, c, B[w[0]], B[w[1]], float(w[2]))
		var tip := _V.size() - 1
		for k in sides:
			_tri(base + i * sides + k, tip, base + i * sides + (k + 1) % sides)

## A thin strand (a whisker, a hair, a chain): a three-sided tube from a to b
## (rest frame, one bone), width w at a, w * 0.4 at b.
func strand(bn: String, a: Vector3, b: Vector3, w: float, col: Color) -> void:
	var g: Transform3D = _rest_g[B[bn]]
	a = g * a
	b = g * b
	var d := (b - a).normalized()
	var ax := d.cross(Vector3.UP).normalized()
	if ax.length() < 0.5:
		ax = d.cross(Vector3.RIGHT).normalized()
	var ay := ax.cross(d)
	var base := _V.size()
	var bi: int = B[bn]
	for e in [[a, w], [b, w * 0.4]]:
		for k in 3:
			var ang := TAU * k / 3.0
			var o := ax * cos(ang) + ay * sin(ang)
			_vert((e[0] as Vector3) + o * float(e[1]), o, col, bi)
	for k in 3:
		_tri(base + k, base + 3 + k, base + (k + 1) % 3)
		_tri(base + (k + 1) % 3, base + 3 + k, base + 3 + (k + 1) % 3)

## A soft tuft of fur or hair: a clump fat in the middle, closing to a round end.
func tuft(bn: String, p: Vector3, dir: Vector3, length: float, w: float, col: Color, tip: Color, bend := Vector3(0, -0.3, 0), flat := 0.6, sides := 5) -> void:
	var d := dir.normalized()
	var ref := Vector3.UP if absf(d.y) < 0.85 else Vector3(0, 0, -1)
	var ax := d.cross(ref).normalized()
	var ay := ax.cross(d).normalized()
	var base := _V.size()
	var bi: int = B[bn]
	var g: Transform3D = _rest_g[bi]
	var prof := [[0.0, 0.6], [0.25, 1.0], [0.6, 0.85], [0.88, 0.45]]
	for st in prof:
		var tt: float = st[0]
		var c := p + d * length * tt + bend * length * tt * tt
		var tg := (d + bend * 2.0 * tt).normalized()
		for k in sides:
			var a := TAU * k / sides
			var o := ax * cos(a) + ay * sin(a) * flat
			var on := (ax * cos(a) + ay * sin(a) / flat).normalized()
			_vert(g * (c + o * w * float(st[1])), (g.basis * (on + tg * (tt - 0.35) * 0.9)).normalized(), col.lerp(tip, _ss(0.15, 1.0, tt)), bi)
	_vert(g * (p + d * length + bend * length), (g.basis * (d + bend * 2.0)).normalized(), tip, bi)
	var nr := prof.size()
	for r in nr - 1:
		for k in sides:
			var a0 := base + r * sides + k
			var a1 := base + r * sides + (k + 1) % sides
			_tri(a0, a0 + sides, a1)
			_tri(a1, a0 + sides, a1 + sides)
	for k in sides:
		_tri(base + (nr - 1) * sides + k, base + nr * sides, base + (nr - 1) * sides + (k + 1) % sides)

# ------------------------------------------------------------------ making
## Subclasses: make bones and shapes here.
func _build() -> void:
	pass

func _ready() -> void:
	make()

## Build now (idempotent): the mesh, the material, the skeleton, the blob.
func make() -> void:
	if built:
		return
	built = true
	_build()
	tris = _I.size() / 3
	if host != null:
		process_priority = 100
		return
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
	_mat = _material()
	am.surface_set_material(0, _mat)
	_skel = RenderingServer.skeleton_create()
	RenderingServer.skeleton_allocate_data(_skel, _parent.size())
	mesh_inst = MeshInstance3D.new()
	mesh_inst.name = "CastMesh"
	mesh_inst.mesh = am
	mesh_inst.skeleton = NodePath("")
	mesh_inst.custom_aabb = _aabb()
	# A MeshInstance3D detaches any skeleton when it enters the tree (it resolves
	# its own empty skeleton path), so ours is attached again every time it does:
	# a figure made before it is added would otherwise draw only its rest pose.
	mesh_inst.tree_entered.connect(_attach_skel)
	mesh_inst.layers |= CAST_LAYER
	add_child(mesh_inst)
	_attach_skel()
	blob = MeshInstance3D.new()
	blob.name = "Blob"
	blob.mesh = _blob_mesh()
	blob.material_override = _blob_mat()
	blob.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	blob.position = Vector3(0, 0.012, 0)
	add_child(blob)
	set_shadow(shadow_mode)
	process_priority = 100            # pose after the brains have moved us
	_flush()

var attach_count := 0
func _attach_skel() -> void:
	if mesh_inst == null:
		return
	attach_count += 1                 # counted even headless (the dummy renderer makes no skeleton)
	if _skel.is_valid():
		RenderingServer.instance_attach_skeleton(mesh_inst.get_instance(), _skel)

## One material per figure kind would also do; one per figure is still one draw.
## (5 Dec) A small shader doing what the old StandardMaterial3D did (vertex colours as
## sRGB albedo, roughness 0.9, rim 0.14 tinted 0.5) plus the face's own soft light: the
## vertex alpha says how much of its colour a vertex gives off (alpha 1: none).
## (5 Dec, brief 125: EVERY FACE READS) WHY THE FACES WENT DARK: the first version of this
## shader (06:01) turned the vertex colours from sRGB to linear ALWAYS. StandardMaterial3D
## (the old cast material, the dog, the town) does it only `if (!OUTPUT_IS_SRGB)`, and in
## the Compatibility renderer the output IS sRGB: the cast was darkened twice. Measured in
## the browser (sheet 3): the bench's back, colour 0.55/0.38/0.24 in a StandardMaterial3D,
## reaches the screen at 203/141/92; a cast skin of 0.6/0.42/0.3 facing the same way at
## 112/65/50; the darkest skin 0.33/0.21/0.15 at 47/41/40 (black hair and brows 25/25/28,
## the fog's floor): nothing left to read but the eyes' glowing whites. SHADER is the
## mended one; SHADER_V1 is kept only so a picture can show OLD beside NEW (face_v 1).
const SHADER := """
shader_type spatial;
render_mode cull_back;
uniform float self_light = 0.55;
uniform float edge_light = 0.35;
uniform float rim = 0.14;            // the ONE material hook (CastRig.set_rim): the WORLD lane's night rim
// (brief 137 item 4) at night: near-white is a soft pale grey (white hair was the brightest thing in the
// frame) and the outline light leaves the face (its small parts each had a bright rim: pale speckles)
uniform float bright_cap = 1.0;
uniform float face_edge = 1.0;
varying float v_glow;
void vertex() {
	// sRGB vertex colours, converted exactly where StandardMaterial3D converts them
	if (!OUTPUT_IS_SRGB) {
		vec3 c = COLOR.rgb;
		COLOR.rgb = mix(pow((c + vec3(0.055)) * (1.0 / 1.055), vec3(2.4)), c * (1.0 / 12.92), lessThan(c, vec3(0.04045)));
	}
	v_glow = 1.0 - COLOR.a;
}
void fragment() {
	// the cap is a brightness (sRGB luma) and scales the colour (its hue kept); in linear output it is converted
	float capl = OUTPUT_IS_SRGB ? bright_cap : pow(bright_cap, 2.2);
	float lum = dot(COLOR.rgb, vec3(0.299, 0.587, 0.114));
	vec3 c = COLOR.rgb * min(1.0, capl / max(lum, 0.0001));
	ALBEDO = c;
	ROUGHNESS = 0.9;
	RIM = rim;
	RIM_TINT = 0.5;
	// the face's own soft light is a FILL: the same share of every colour on the face, so a
	// brow keeps its contrast against the skin in sun and in shade (shade lowers it evenly)
	EMISSION = c * v_glow * self_light;
	// a soft light round the outline (sun or shade): dark clothes part from a dark wall
	float fr = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	EMISSION += mix(c, vec3(0.3, 0.29, 0.27), 0.5) * fr * edge_light * mix(1.0, 1.0 - min(v_glow * 3.0, 1.0), 1.0 - face_edge);
}
"""
const SHADER_V1 := """
shader_type spatial;
render_mode cull_back;
uniform float self_light = 0.55;
varying float v_glow;
void vertex() {
	vec3 c = COLOR.rgb;
	COLOR.rgb = mix(pow((c + vec3(0.055)) * (1.0 / 1.055), vec3(2.4)), c * (1.0 / 12.92), lessThan(c, vec3(0.04045)));
	v_glow = 1.0 - COLOR.a;
}
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 0.9;
	RIM = 0.14;
	RIM_TINT = 0.5;
	float lum = dot(COLOR.rgb, vec3(0.2126, 0.7152, 0.0722));
	EMISSION = COLOR.rgb * clamp(0.12 / max(lum, 0.004), 1.0, 3.0) * v_glow * self_light;
}
"""
## 2 = the mended faces (this shader, features at a fixed contrast against any skin);
## 1 = sheet 3's faces, ONLY for OLD-beside-NEW pictures (a show sets it while building
## a figure and puts it back). Never set it in the game.
static var face_v := 2
## The face's fill (vertex glow on the whole face, features included) and the skin's floor
## (sRGB luma 0.3/0.59/0.11): no skin darker than this, its hue kept.
const FACE_FILL := 0.6
const SKIN_FLOOR := 0.3
## (brief 128 item 5) A DEEP skin keeps its own colour down to DEEP_FLOOR (the fix that saved the faces
## had lifted every skin to SKIN_FLOOR: the cast lost its one deep tone). Below SKIN_FLOOR a face reads by
## LIGHTER, WARMER features instead (is_deep): rosy-brown lips lighter than the skin, a sheen on the lids,
## the cheekbones and the nose, lighter palms; never a lighter skin.
const DEEP_FLOOR := 0.2
## Above this luma a skin is pressed down (the town's sun turns a skin of 0.93 white: run 2
## measured 255/255/253 on the pale faces); 0.81 -> 0.62.
const SKIN_KNEE := 0.5

## The face's fill for a skin: more for a darker face (it sits nearer the black of the fog
## in shade), the SAME over every part of that face, so its contrasts are kept.
static func face_fill(skin: Color) -> float:
	return lerpf(1.0, 0.45, clampf((luma(skin) - SKIN_FLOOR) / 0.3, 0.0, 1.0))

static func luma(c: Color) -> float:
	return c.r * 0.3 + c.g * 0.59 + c.b * 0.11

## A skin is a mid colour with warmth in it, never near black: lifted to SKIN_FLOOR with
## its hue kept, red over green over blue.
static func safe_skin(c: Color) -> Color:
	var y := luma(c)
	if y < DEEP_FLOOR:
		var k := DEEP_FLOOR / maxf(y, 0.01)
		c = Color(minf(c.r * k, 1.0), minf(c.g * k, 1.0), minf(c.b * k, 1.0))
	elif y > SKIN_KNEE:
		var k2 := (SKIN_KNEE + (y - SKIN_KNEE) * 0.4) / y
		c = Color(c.r * k2, c.g * k2, c.b * k2)
	c.r = maxf(c.r, minf(c.g * 1.2, 1.0))
	c.b = minf(c.b, c.g * 0.85)
	return c

## `c` made no lighter than `ratio` of `than`'s luma (its hue kept): a brow, a pupil, a
## lip keep a fixed contrast against the skin they sit on, whatever the skin.
static func darker(c: Color, than: Color, ratio: float) -> Color:
	var y := luma(c)
	var t := luma(than) * ratio
	if y <= t:
		return c
	var k := t / maxf(y, 0.001)
	return Color(c.r * k, c.g * k, c.b * k)

## A deep skin (under SKIN_FLOOR): its features read lighter than it, not darker.
static func is_deep(skin: Color) -> bool:
	return luma(skin) < SKIN_FLOOR - 0.005

## `c` made no darker than `ratio` x `than`'s luma (its hue kept): a deep face's sheen, lips, palms.
static func lighter(c: Color, than: Color, ratio: float) -> Color:
	var y := luma(c)
	var t := luma(than) * ratio
	if y >= t:
		return c
	var k := t / maxf(y, 0.001)
	return Color(minf(c.r * k, 1.0), minf(c.g * k, 1.0), minf(c.b * k, 1.0))

## The sheen a light catches on a face (the nose, the cheekbones, the lids): a deep skin's is warm and
## strong (it is how its shape reads), a lighter skin's a touch.
static func sheen_of(skin: Color, light_k := 0.12) -> Color:
	if is_deep(skin):
		return lighter(skin.lerp(Color(0.86, 0.6, 0.46), 0.35), skin, 1.75)
	return skin.lightened(light_k)

## Lips: deeper AND redder than the skin (a hue of their own, not just a darker skin); on a deep skin,
## a rosy brown LIGHTER than the skin.
static func lip_of(skin: Color) -> Color:
	if is_deep(skin):
		return lighter(skin.lerp(Color(0.74, 0.44, 0.42), 0.5), skin, 1.6)
	# deeper on a darker skin (a closed mouth on a dark face in shade read at 1.36:1 in run 2)
	var ratio := lerpf(0.42, 0.55, clampf((luma(skin) - SKIN_FLOOR) / 0.25, 0.0, 1.0))
	# a pale skin's lips are a soft rose, not a red: run 3 (08:02) showed a pale face's
	# smile as a wide red clown grin, the red standing out more than the shape
	var pale := clampf((luma(skin) - 0.45) / 0.15, 0.0, 1.0)
	var red := Color(skin.r * 0.84, skin.g * 0.46, skin.b * 0.5)
	var rose := Color(skin.r * 0.8, skin.g * 0.6, skin.b * 0.6)
	return darker(red.lerp(rose, 0.75 * pale), skin, ratio)

## (step 10, the WORLD lane's look) Every cast body is drawn on render layer 20 too (bit 19):
## the look's softer rim light at night reaches the cast only. ONE material hook: `set_rim(k)` on
## any cast body (the look calls it each part: night 0.35, evening 0.2, day 0.06) sets the rim of
## the one material every cast figure shares (people, cat, dogs, squirrel, crow, extras).
const CAST_LAYER := 1 << 19
static var rim_now := 0.14
func set_rim(strength: float) -> void:
	CastRig.rim_all(strength)

static func rim_all(strength: float) -> void:
	rim_now = clampf(strength, 0.0, 1.0)
	# (brief 128, 15:05) the NIGHT FACE: the WORLD lane calls this hook every part (night 0.35): at night
	# a face's own soft fill rises (self_light) so it reads under a lamp or the moon. Measured under
	# WORLD's night as it was (fill 0.55): 23 of 30 faces under the floor 1.5, brows on dark skins worst
	# (a black brow cannot reach 1.5 on a skin of luminance 0.02). Costs nothing: no light, no pass.
	face_light_now = face_light_override if face_light_override > 0.0 else (NIGHT_FACE_LIGHT if rim_now >= 0.3 else DAY_FACE_LIGHT)
	night_now = rim_now >= 0.3
	if _shared_mat != null:
		(_shared_mat as ShaderMaterial).set_shader_parameter("rim", rim_now)
		(_shared_mat as ShaderMaterial).set_shader_parameter("self_light", face_light_now)
		(_shared_mat as ShaderMaterial).set_shader_parameter("bright_cap", NIGHT_BRIGHT_CAP if night_now else 1.0)
		(_shared_mat as ShaderMaterial).set_shader_parameter("face_edge", 0.0 if night_now else 1.0)

## (brief 137 item 4) the night's cap on brightness (sRGB luma; the colour scaled, its hue kept): white
## hair (0.92) reads as a soft pale grey; a pale skin (about 0.8) is a tenth darker, the dog's ginger,
## the coats and darker skins are under it and unchanged
const NIGHT_BRIGHT_CAP := 0.7
static var night_now := false
const DAY_FACE_LIGHT := 0.55
const NIGHT_FACE_LIGHT := 1.45           # (15:42) the sweep: 1.0 3 of 10 under, 1.2 14 of 60, 1.45 5 of 60 (all in porch shade)
static var face_light_now := 0.55
static var face_light_override := 0.0     # a show's sweep only (never set in the game)

static var _shared_mat: Material
static var _shared_mat_v1: Material
func _material() -> Material:
	if face_v < 2:
		if _shared_mat_v1 == null:
			var sh1 := Shader.new()
			sh1.code = SHADER_V1
			var m1 := ShaderMaterial.new()
			m1.shader = sh1
			_shared_mat_v1 = m1
		return _shared_mat_v1
	if _shared_mat == null:
		var sh := Shader.new()
		sh.code = SHADER
		var m := ShaderMaterial.new()
		m.shader = sh
		m.set_shader_parameter("rim", rim_now)
		m.set_shader_parameter("self_light", face_light_now)
		m.set_shader_parameter("bright_cap", NIGHT_BRIGHT_CAP if night_now else 1.0)
		m.set_shader_parameter("face_edge", 0.0 if night_now else 1.0)
		_shared_mat = m
	return _shared_mat

func _aabb() -> AABB:
	return AABB(Vector3(-0.8, -0.2, -0.8), Vector3(1.6, 2.4, 1.6))

static var _blob_m: ArrayMesh
static var _blob_mt: StandardMaterial3D
func _blob_mesh() -> ArrayMesh:
	if _blob_m == null:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var n := 12
		for k in n:
			var a0 := TAU * k / n
			var a1 := TAU * (k + 1) / n
			st.set_color(Color(0, 0, 0, 0.42))
			st.set_normal(Vector3.UP)
			st.add_vertex(Vector3.ZERO)
			st.set_color(Color(0, 0, 0, 0.0))
			st.add_vertex(Vector3(cos(a1), 0, sin(a1)))
			st.add_vertex(Vector3(cos(a0), 0, sin(a0)))
		_blob_m = st.commit()
	return _blob_m

func _blob_mat() -> StandardMaterial3D:
	if _blob_mt == null:
		var m := StandardMaterial3D.new()
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		m.vertex_color_use_as_albedo = true
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		m.albedo_color = Color(0.05, 0.04, 0.03, 1.0)
		m.cull_mode = BaseMaterial3D.CULL_DISABLED
		_blob_mt = m
	return _blob_mt

## "real": the engine's shadow (the mesh drawn again into the shadow map);
## "blob": a round soft disc (1 small draw); "none".
func set_shadow(mode: String) -> void:
	shadow_mode = mode
	shadow_wanted = mode
	_apply_shadow(mode)

## (5 Dec, item 5) A figure more than SHADOW_NEAR metres from the dog takes the blob
## by itself (a real shadow draws the whole mesh again: the book's cap does not fit a
## street otherwise); back within the range (less a little), the real one. Only for a
## figure whose wanted shadow is "real"; `auto_shadow = false` switches it off.
const SHADOW_NEAR := 3.0
var auto_shadow := true
var shadow_wanted := "real"
var _sh_t := 0.0
func shadow_by_distance() -> void:
	if not auto_shadow or shadow_wanted != "real" or mesh_inst == null:
		return
	var d := dog_node()
	if d == null:
		return
	var dist := Vector2(d.global_position.x - global_position.x, d.global_position.z - global_position.z).length()
	var want := shadow_mode
	if dist > SHADOW_NEAR + 0.25:
		want = "blob"
	elif dist < SHADOW_NEAR - 0.25:
		want = "real"
	if want != shadow_mode:
		shadow_mode = want
		_apply_shadow(want)

func _apply_shadow(mode: String) -> void:
	if mesh_inst == null:
		return
	mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if mode == "real" else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	blob.visible = mode == "blob"
	blob.scale = Vector3.ONE * blob_radius()

func blob_radius() -> float:
	return 0.3

## What this figure costs: triangles, draws with and without its shadow.
func cost() -> Dictionary:
	return {"tris": tris, "draws": 1, "shadow_draws": 1 if shadow_mode == "real" else 0,
		"shadow_tris": tris if shadow_mode == "real" else 0, "blob_draws": 1 if shadow_mode == "blob" else 0, "bones": _parent.size()}

func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE and _skel.is_valid():
		RenderingServer.free_rid(_skel)
		_skel = RID()

# ------------------------------------------------------------------ posing
## Reset every bone to rest (call at the start of each frame's pose).
func reset_pose() -> void:
	for i in _loc.size():
		_loc[i] = _rest[i]

## Pose a bone: a rotation (euler, after its rest), an offset and a scale.
func pose(nm: String, rot: Vector3, off := Vector3.ZERO, scl := Vector3.ONE) -> void:
	var i: int = B[nm]
	var r: Transform3D = _rest[i]
	_loc[i] = Transform3D(r.basis * Basis.from_euler(rot) * Basis.from_scale(scl), r.origin + off)

func pose_b(nm: String, b: Basis, off := Vector3.ZERO) -> void:
	var i: int = B[nm]
	var r: Transform3D = _rest[i]
	_loc[i] = Transform3D(r.basis * b, r.origin + off)

func _compute() -> void:
	for i in _loc.size():
		var p := _parent[i]
		_G[i] = _loc[i] if p < 0 else _G[p] * _loc[i]

func _flush() -> void:
	_compute()
	if host != null:
		if host_skel.is_valid():
			var xf := host.global_transform.affine_inverse() * global_transform
			for i in _G.size():
				RenderingServer.skeleton_bone_set_transform(host_skel, host_off + i, xf * _G[i] * _rest_inv[i])
		return
	if _skel.is_valid():
		for i in _G.size():
			RenderingServer.skeleton_bone_set_transform(_skel, i, _G[i] * _rest_inv[i])

## Two-bone leg IK in the sagittal plane of the leg's parent: bones b0 (upper)
## and b1 (lower) reach so that b1's child joint (b2's origin) lands on `target`
## (the figure's frame). knee_fwd: true bends the joint forward (a knee), false
## backward (a cat's elbow, a dog's hock). Returns [r0, r1] applied (rad).
## _compute() must have run for the parents first.
func ik2(b0: String, b1: String, b2: String, target: Vector3, knee_fwd: bool, side_rot := 0.0) -> Array:
	var i0: int = B[b0]
	var i1: int = B[b1]
	var i2: int = B[b2]
	var gp: Transform3D = _G[_parent[i0]]
	var tl: Vector3 = gp.affine_inverse() * target
	var h: Vector3 = (_loc[i0] as Transform3D).origin
	var v := tl - h
	var o1: Vector3 = (_rest[i1] as Transform3D).origin
	var o2: Vector3 = (_rest[i2] as Transform3D).origin
	var L1 := Vector2(o1.y, o1.z).length()
	var L2 := Vector2(o2.y, o2.z).length()
	var phi0 := atan2(-o1.z, -o1.y)
	var phi1 := atan2(-o2.z, -o2.y)
	var d := clampf(Vector2(v.y, v.z).length(), absf(L1 - L2) + 0.002, L1 + L2 - 0.0015)
	var th_v := atan2(-v.z, -v.y)
	var al := acos(clampf((L1 * L1 + d * d - L2 * L2) / (2.0 * L1 * d), -1.0, 1.0))
	var th0 := th_v + al if knee_fwd else th_v - al
	var k := Vector2(-cos(th0), -sin(th0)) * L1          # (y, z) of the joint from the hip
	var rem := Vector2(v.y, v.z).normalized() * d - k
	var th1 := atan2(-rem.y, -rem.x)
	var r0 := th0 - phi0
	var r1 := th1 - th0 - phi1 + phi0
	pose(b0, Vector3(r0, 0, side_rot))
	pose(b1, Vector3(r1, 0, 0))
	return [r0, r1]

## The pitch (about x) of a bone's frame in the figure (after _compute()).
func pitch_of(nm: String) -> float:
	var z: Vector3 = (_G[B[nm]] as Transform3D).basis.z
	return atan2(-z.y, z.z)

## Yaw and pitch from a bone toward a world point, in the figure's frame
## (yaw + to the figure's left as Godot turns, pitch + up).
func aim(nm: String, world: Vector3) -> Vector2:
	var p: Vector3 = global_transform.affine_inverse() * world
	var o: Vector3 = (_G[B[nm]] as Transform3D).origin
	var d := p - o
	var yaw := atan2(-d.x, -d.z)
	var pitch := atan2(d.y, Vector2(d.x, d.z).length())
	return Vector2(yaw, pitch)

func _process(dt: float) -> void:
	if not built:
		return
	t += dt
	var gp := global_position
	var gy := global_rotation.y
	if _pos_seen and dt > 0.0:
		var v := Vector2(gp.x - _last_pos.x, gp.z - _last_pos.z).length() / dt
		speed = lerpf(speed, minf(v, 12.0), minf(1.0, dt * 8.0))
		_own_v = lerpf(_own_v, minf(v, 12.0), minf(1.0, dt * 8.0))
		yaw_rate = lerpf(yaw_rate, wrapf(gy - _last_yaw, -PI, PI) / dt, minf(1.0, dt * 6.0))
	_pos_seen = true
	_last_pos = gp
	_last_yaw = gy
	if speed_override >= 0.0:
		speed = speed_override
	_sh_t -= dt
	if _sh_t <= 0.0:
		_sh_t = 0.25
		shadow_by_distance()
		lens_check()
	build_by_distance()
	_aside_step(dt)
	_acc += dt
	_skip += 1
	if _skip < pose_every:
		return
	_skip = 0
	pose_frame(_acc)
	_acc = 0.0
	_flush()

# ------------------------------------------------------------------ out of her lens (brief 137 item 2)
## A figure at REST never stands within a metre of the lens, nor between the lens and the dog, nor
## (a person) with a gate pillar, a post or a door's jamb over its chest or face from the lens: it
## steps aside to the open side (the side it is on, else the other), up to 1.7 m. The step is DRAWN
## (`aside`, in the figure's own frame: its meshes, its blob and bone_global move, so its marker, its
## bubble and its beat's frame points go with it), so whoever owns its place (the rounds, a STORY
## beat) keeps it; when the owner walks it on, the step goes back as it walks. Checked four times a
## second, never during a hello or a beat. `lens_courtesy = false` switches it off.
var lens_courtesy := true
var aside := Vector3.ZERO
var _aside_to := Vector3.ZERO
var _own_v := 0.0
var aside_log: Array = []           # each step: [why, metres] (the rules read it)
var _last_cam := Vector3.INF
var _snap_aside := false
const ASIDE_SPEED := 1.0
const LENS_CLEAR := 1.0

## Why this figure, drawn at world point `q`, is in her lens ("" when it is not): "near" the lens,
## "between" the lens and the dog, "covered" (a person whose chest or face a wall, pillar or post hides).
func lens_trouble(q: Vector3, cam: Vector3, d: Node3D, rays := true) -> String:
	var r := blob_radius()
	if Vector2(q.x - cam.x, q.z - cam.z).length() < LENS_CLEAR + r:
		return "near"
	if d != null:
		var dh := dog_head_of(d)
		var a := Vector2(cam.x, cam.z)
		var b := Vector2(dh.x, dh.z)
		var ab := b - a
		var t := (Vector2(q.x, q.z) - a).dot(ab) / maxf(ab.length_squared(), 1e-4)
		if t > 0.0 and t < 1.0 and (Vector2(q.x, q.z) - (a + ab * t)).length() < r + 0.2:
			return "between"
	var hv = get("H")
	if rays and hv != null and is_inside_tree() and cam.distance_to(q) < 16.0:
		var space := get_world_3d().direct_space_state
		var ex := []
		if d is CollisionObject3D:
			ex.append((d as CollisionObject3D).get_rid())
		# the chest and the face hidden while the rest shows (a pillar, a post, a jamb in front): "covered";
		# all of it hidden (behind a house wall, from inside her kitchen) is out of view, not in her lens
		var across := (q - cam).cross(Vector3.UP).normalized() * 0.3
		var hid := func(tgt: Vector3) -> bool:
			var pq := PhysicsRayQueryParameters3D.create(cam, tgt)
			pq.exclude = ex
			var hit := space.intersect_ray(pq)
			return not hit.is_empty() and (hit["position"] as Vector3).distance_to(tgt) > 0.35
		var Hh := float(hv)
		if hid.call(q + Vector3(0, Hh * 0.72, 0)) or hid.call(q + Vector3(0, Hh * 0.92, 0)):
			for o in [Vector3(0, Hh * 1.02, 0), Vector3(0, Hh * 0.3, 0), Vector3(0, Hh * 0.8, 0) + across, Vector3(0, Hh * 0.8, 0) - across]:
				if not hid.call(q + o):
					return "covered"
	return ""

func lens_check() -> void:
	if not lens_courtesy or not built or host != null or not is_visible_in_tree():
		return
	if _own_v > 0.35:
		_aside_to = Vector3.ZERO
		return
	if build_held():
		return
	var lp = lens_pos(false)
	if not (lp is Vector3):
		return
	var cam: Vector3 = lp
	var cut := _last_cam != Vector3.INF and cam.distance_to(_last_cam) > 2.5    # the lens jumped: a cut, a new view
	_last_cam = cam
	var d := dog_node()
	var me := global_position + global_basis * aside
	var why := lens_trouble(me, cam, d)
	if why == "":
		return
	_snap_aside = cut
	# the open side: across the line from the lens to the dog (or to this figure), the side it is on first
	var fwd := (dog_head_of(d) - cam) if d != null else (me - cam)
	fwd.y = 0.0
	if fwd.length() < 0.01:
		fwd = -global_basis.z
	var side := fwd.normalized().cross(Vector3.UP)
	var on := signf(side.dot(global_position - cam))
	if on == 0.0:
		on = 1.0
	var best = null
	for sg in [on, -on]:
		for m in [0.5, 0.8, 1.1, 1.4, 1.7]:
			var q: Vector3 = global_position + side * (sg * m)
			if lens_trouble(q, cam, d) != "":
				continue
			if not _floor_free(global_position, q):
				continue
			best = q
			break
		if best != null:
			break
	if best == null:
		aside_log.append([why + "_stuck", 0.0])
		return
	var loc: Vector3 = global_basis.inverse() * ((best as Vector3) - global_position)
	loc.y = 0.0
	_aside_to = loc
	aside_log.append([why, snappedf(loc.length(), 0.01)])
	if _snap_aside:
		aside = loc                          # on a cut nobody sees the step: be there already
		_aside_step(0.0)

## Nothing solid between where it stands and where it would step (a wall, a fence, a gate).
func _floor_free(a: Vector3, b: Vector3) -> bool:
	if not is_inside_tree():
		return true
	var space := get_world_3d().direct_space_state
	for h in [0.3, 0.9]:
		var pq := PhysicsRayQueryParameters3D.create(a + Vector3(0, h, 0), b + Vector3(0, h, 0) + (b - a).normalized() * 0.25)
		var d := dog_node()
		if d is CollisionObject3D:
			pq.exclude = [(d as CollisionObject3D).get_rid()]
		if not space.intersect_ray(pq).is_empty():
			return false
	return true

func _aside_step(dt: float) -> void:
	if mesh_inst == null or (aside == _aside_to and dt > 0.0):
		return
	aside = aside.move_toward(_aside_to, ASIDE_SPEED * dt)
	if dt > 0.0:
		speed = maxf(speed, ASIDE_SPEED * 0.9)
	for m in [mesh_inst] + build_meshes.slice(1):
		if m != null:
			(m as Node3D).position = aside
	if blob != null:
		blob.position = aside + Vector3(0, 0.012, 0)

# ------------------------------------------------------------------ far builds (brief 137)
## Far from the LENS a figure wears a cheaper build of itself: made once on first use, on the
## SAME bones and pose, the same material, casting no shadow (its soft blob stays). `far_at` holds
## the metres from the lens where each cheaper build begins (a person: 10 m, about 300 triangles;
## 25 m, about 120; an animal: 12 m, 200 or fewer). Back to the nearer build only BUILD_BACK
## nearer. A change is never seen up close: none inside BUILD_MIN of the lens, none while the
## figure is the subject of a hello or a beat (`build_held()`; a beat starts on the full build).
## The lens is `CastRig.lens_cam` if a scene sets it, else the viewport's camera, else the dog.
const BUILD_MIN := 9.0
const BUILD_BACK := 0.6
var far_at: Array = []
var auto_build := true
var build_level := 0
var build_meshes: Array = []          # MeshInstance3D per build; [0] is mesh_inst
var build_tris: Array = []            # triangles per build; [0] the full one
var build_log: Array = []             # each change: [level, metres from the lens, held] (the rules read it)
static var lens_cam: Node3D = null

func lens_pos(or_dog := true) -> Variant:
	if lens_cam != null and is_instance_valid(lens_cam) and lens_cam.is_inside_tree():
		return lens_cam.global_position
	if is_inside_tree():
		var c := get_viewport().get_camera_3d()
		if c != null:
			return c.global_position
	if not or_dog:
		return null
	var d := dog_node()
	return d.global_position if d != null else null

func lens_dist() -> float:
	var p = lens_pos()
	return (p as Vector3).distance_to(global_position) if p is Vector3 else 0.0

## True while this figure is the subject of a hello or a beat (no change of build then).
func build_held() -> bool:
	var hl = get("_hello_last")
	return hl is float and float(hl) > -50.0 and t - float(hl) < 5.0

## The build this figure should wear at `dist` metres from the lens, from the one it wears now.
func want_build(dist: float, now := -1) -> int:
	if now < 0:
		now = build_level
	var out := 0
	var back := 0
	for k in far_at.size():
		if dist > float(far_at[k]):
			out = k + 1
		if dist > float(far_at[k]) - BUILD_BACK:
			back = k + 1
	if out > now:
		return out
	if back < now:
		return back
	return now

## Each frame (cheap): the build for this distance, unless held.
func build_by_distance() -> void:
	if not auto_build or far_at.is_empty() or mesh_inst == null or host != null:
		return
	var p = lens_pos()
	if not (p is Vector3):
		return
	var dist := (p as Vector3).distance_to(global_position)
	var want := want_build(dist)
	if want == build_level or build_held():
		return
	build_log.append([want, snappedf(dist, 0.01), false])
	set_build(want)

## The cheaper builds' shapes (subclasses): draw build `level` (1, 2 ...) with tube, sph, far_ball ...
func _far_shapes(_level: int) -> void:
	pass

## Build `level`'s arrays [V, N, C, BI, BW, I] without touching this figure's own mesh.
func build_arrays(level: int) -> Array:
	var keep := [_V, _N, _C, _BI, _BW, _I, tri_log.duplicate(), _tri_at, glow, glow_front, paint, paint_tag]
	_V = PackedVector3Array()
	_N = PackedVector3Array()
	_C = PackedColorArray()
	_BI = PackedInt32Array()
	_BW = PackedFloat32Array()
	_I = PackedInt32Array()
	_tri_at = 0
	glow = 0.0
	glow_front = 0.0
	paint = Callable()
	paint_tag = ""
	_far_shapes(level)
	var out := [_V, _N, _C, _BI, _BW, _I]
	_V = keep[0]; _N = keep[1]; _C = keep[2]; _BI = keep[3]; _BW = keep[4]; _I = keep[5]
	tri_log = keep[6]; _tri_at = keep[7]; glow = keep[8]; glow_front = keep[9]; paint = keep[10]; paint_tag = keep[11]
	return out

func _make_build(level: int) -> void:
	while build_meshes.size() <= level:
		build_meshes.append(null)
		build_tris.append(0)
	build_meshes[0] = mesh_inst
	build_tris[0] = tris
	if build_meshes[level] != null:
		return
	var a := build_arrays(level)
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	for k in 6:
		arrays[[Mesh.ARRAY_VERTEX, Mesh.ARRAY_NORMAL, Mesh.ARRAY_COLOR, Mesh.ARRAY_BONES, Mesh.ARRAY_WEIGHTS, Mesh.ARRAY_INDEX][k]] = a[k]
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	am.surface_set_material(0, _mat if _mat != null else _material())
	var mi := MeshInstance3D.new()
	mi.name = "CastBuild%d" % level
	mi.mesh = am
	mi.skeleton = NodePath("")
	mi.custom_aabb = mesh_inst.custom_aabb
	mi.layers = mesh_inst.layers
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visible = false
	mi.position = aside
	mi.tree_entered.connect(_attach_build.bind(mi))
	add_child(mi)
	_attach_build(mi)
	build_meshes[level] = mi
	build_tris[level] = (a[5] as PackedInt32Array).size() / 3

func _attach_build(mi: MeshInstance3D) -> void:
	if mi != null and _skel.is_valid() and mi.is_inside_tree():
		RenderingServer.instance_attach_skeleton(mi.get_instance(), _skel)

## Wear build `level` now (0 the full one). The rules and the shows may call it; the game's own
## changes come from build_by_distance().
func set_build(level: int) -> void:
	level = clampi(level, 0, far_at.size())
	if mesh_inst == null:
		return
	if level > 0:
		_make_build(level)
	build_level = level
	mesh_inst.visible = level == 0
	for k in range(1, build_meshes.size()):
		if build_meshes[k] != null:
			(build_meshes[k] as MeshInstance3D).visible = k == level
	if level > 0:
		mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if blob != null and shadow_wanted != "none":
			blob.visible = true
	else:
		_apply_shadow(shadow_mode)

## Triangles drawn now (the build worn).
func tris_now() -> int:
	return tris if build_level == 0 or build_tris.size() <= build_level else int(build_tris[build_level])

## A low ball for a far build on one bone: `seg` round, `rings` from pole to pole, radii `r`,
## centre `c` in the bone's REST frame; `colf(dir) -> Color` paints each vertex by its direction
## from the centre (a hairline, a cap, a face, a belly). 2 * seg * (rings - 1) triangles.
func far_ball(bn: String, c: Vector3, r: Vector3, seg: int, rings: int, colf: Callable, rot := Basis.IDENTITY) -> void:
	var bi: int = B[bn]
	var xf: Transform3D = _rest_g[bi] * Transform3D(rot, c)
	var base := _V.size()
	var dirs: Array[Vector3] = [Vector3.UP]
	for j in range(1, rings):
		var th := PI * j / float(rings)
		for k in seg:
			var ph := TAU * (k + 0.5 * (j % 2)) / float(seg)
			dirs.append(Vector3(sin(th) * cos(ph), cos(th), sin(th) * sin(ph)))
	dirs.append(Vector3.DOWN)
	for d in dirs:
		var n := (xf.basis * Vector3(d.x / r.x, d.y / r.y, d.z / r.z)).normalized()
		_vert(xf * (d * r), n, colf.call(d), bi)
	var last := _V.size() - 1
	for k in seg:
		_tri(base, base + 1 + k, base + 1 + (k + 1) % seg)
	for j in rings - 2:
		var r0 := base + 1 + j * seg
		var r1 := r0 + seg
		for k in seg:
			var k1 := (k + 1) % seg
			_tri(r0 + k, r1 + k, r0 + k1)
			_tri(r0 + k1, r1 + k, r1 + k1)
	var lr := base + 1 + (rings - 2) * seg
	for k in seg:
		_tri(last, lr + (k + 1) % seg, lr + k)

## A far build's limb: a thin tube through bones' rest places, each ring on its own bone, and a
## tip past the last if asked. (n - 1) * 2 * sides triangles, plus sides for a capped end.
func far_chain(names: Array, rads: Array, cols, sides := 3, tip := Vector3.ZERO, cap := false) -> void:
	var path := []
	var wts := []
	for n in names:
		path.append(rest_at(n))
		wts.append([n, n, 0.0])
	if tip != Vector3.ZERO:
		path.append(rest_at(names[-1]) + tip)
		wts.append([names[-1], names[-1], 0.0])
	rads = rads.duplicate()
	while rads.size() < path.size():
		rads.append(rads[-1] * 0.8 if not (rads[-1] is Vector2) else rads[-1] * 0.8)
	if cols is Array:
		cols = (cols as Array).duplicate()
		while (cols as Array).size() < path.size():
			(cols as Array).append(cols[-1])
	tube(path, rads, wts, cols, sides, false, cap)

## Where a bone sits at rest (the figure's frame).
func rest_at(bn: String) -> Vector3:
	return (_rest_g[B[bn]] as Transform3D).origin

## Near (the real shadow, posed every frame) or far (a blob, posed every third frame).
func set_far(far: bool) -> void:
	set_shadow("blob" if far else "real")
	pose_every = 3 if far else 1

## Subclasses: pose `_loc` for this frame (reset_pose(), pose(), ik2() ...).
func pose_frame(_dt: float) -> void:
	pass

# ------------------------------------------------------------------ tests and looks
func bone_global(nm: String) -> Transform3D:
	return _G[B[nm]] if aside == Vector3.ZERO else Transform3D(Basis(), aside) * _G[B[nm]]

func snapshot() -> Array:
	return _G.duplicate()

## Bones whose pose (in the figure's frame) differs between two snapshots.
func moved(a: Array, b: Array, eps := 0.01) -> Array:
	var out := []
	for i in a.size():
		var x: Transform3D = a[i]
		var y: Transform3D = b[i]
		if x.origin.distance_to(y.origin) > eps * 0.5 or (x.basis.x - y.basis.x).length() > eps or (x.basis.y - y.basis.y).length() > eps or (x.basis.z - y.basis.z).length() > eps:
			out.append(bone_names[i])
	return out

## The posed vertices and normals, skinned on the CPU like the GPU (looks, tests).
func skinned() -> Array:
	var M: Array[Transform3D] = []
	for i in _G.size():
		M.append(_G[i] * _rest_inv[i])
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	V.resize(_V.size())
	N.resize(_V.size())
	for k in _V.size():
		var v := Vector3.ZERO
		var nn := Vector3.ZERO
		for q in 4:
			var wq: float = _BW[k * 4 + q]
			if wq <= 0.0:
				continue
			var m: Transform3D = M[_BI[k * 4 + q]]
			v += (m * _V[k]) * wq
			nn += (m.basis * _N[k]) * wq
		V[k] = v
		N[k] = nn.normalized()
	return [V, N]

## The drawn box on a screen of size vp seen by cam (every third vertex).
func screen_rect(cam: Camera3D, vp: Vector2) -> Rect2:
	var sk: Array = skinned()
	var V: PackedVector3Array = sk[0]
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	var gt := global_transform
	var sc := vp / Vector2(cam.get_viewport().get_visible_rect().size)
	for k in range(0, V.size(), 3):
		var w: Vector3 = gt * V[k]
		if cam.is_position_behind(w):
			continue
		var p := cam.unproject_position(w) * sc
		lo = Vector2(minf(lo.x, p.x), minf(lo.y, p.y))
		hi = Vector2(maxf(hi.x, p.x), maxf(hi.y, p.y))
	return Rect2(lo, hi - lo)
