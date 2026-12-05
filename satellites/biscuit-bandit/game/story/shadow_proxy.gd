class_name ShadowProxy
extends RefCounted
## The budget's biggest win without changing the picture (STORY lane): a figure
## drawn twice (itself, then its shadow) casts its shadow from a few hundred
## cheap shapes instead. For the dog of shapes, the proxy is skinned to the SAME
## skeleton as the dog's own mesh (the RenderingServer skeleton the body sets
## every frame), so the shadow sits, walks, wags and bows exactly as she does.
## The dog's files are not touched: the proxy is added from outside, and if the
## body is another one (the painted dog), nothing happens and it keeps its own.

var V := PackedVector3Array()
var N := PackedVector3Array()
var BI := PackedInt32Array()
var BW := PackedFloat32Array()
var I := PackedInt32Array()

## An ellipsoid at c (the body's rest frame) with radii r, bound to bone b.
func ell(b: int, c: Vector3, r: Vector3, sides := 8, rings := 4) -> void:
	var base := V.size()
	for j in rings + 1:
		var ph := PI * j / rings
		for i in sides + 1:
			var th := TAU * i / sides
			var d := Vector3(sin(ph) * cos(th), cos(ph), sin(ph) * sin(th))
			_v(c + d * r, d, b)
	for j in rings:
		for i in sides:
			var a := base + j * (sides + 1) + i
			var a2 := a + sides + 1
			I.append_array([a, a2, a + 1, a + 1, a2, a2 + 1])

## A box from a to b's centre line (a slab of width w, depth d), bound to bone bn.
func bar(bn: int, a: Vector3, b: Vector3, w: float, d: float) -> void:
	var c := (a + b) * 0.5
	var y := (b - a)
	var ln := y.length()
	if ln < 0.001:
		return
	var yn := y / ln
	var xn := yn.cross(Vector3.FORWARD)
	if xn.length() < 0.1:
		xn = yn.cross(Vector3.RIGHT)
	xn = xn.normalized()
	var zn := xn.cross(yn).normalized()
	var hx := xn * w * 0.5
	var hy := yn * ln * 0.5
	var hz := zn * d * 0.5
	var base := V.size()
	for sx in [-1.0, 1.0]:
		for sy in [-1.0, 1.0]:
			for sz in [-1.0, 1.0]:
				_v(c + hx * sx + hy * sy + hz * sz, (xn * sx + zn * sz).normalized(), bn)
	for f in [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]:
		I.append_array([base + f[0], base + f[1], base + f[2], base + f[0], base + f[2], base + f[3]])

func _v(p: Vector3, n: Vector3, b: int) -> void:
	V.append(p)
	N.append(n)
	BI.append_array([b, 0, 0, 0])
	BW.append_array([1.0, 0.0, 0.0, 0.0])

func mesh() -> ArrayMesh:
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_NORMAL] = N
	arr[Mesh.ARRAY_BONES] = BI
	arr[Mesh.ARRAY_WEIGHTS] = BW
	arr[Mesh.ARRAY_INDEX] = I
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return am

## Put the proxy on the dog of shapes. Returns the proxy's triangle count (0 if
## this body cannot take one: then the body keeps its own shadow).
static func for_dog(body: Node) -> int:
	if body == null or not ("_rs_skel" in body) or not ("B" in body) or not ("_rest_global" in body):
		return 0
	var skel = body.get("_rs_skel")
	var mi = body.get("mesh_inst")
	if not (skel is RID) or not (skel as RID).is_valid() or not (mi is MeshInstance3D):
		return 0
	var B: Dictionary = body.get("B")
	var RG: Dictionary = body.get("_rest_global")
	for need in ["root", "neck", "head", "hip0", "knee0", "paw0", "tail0"]:
		if not B.has(need):
			return 0
	var p := ShadowProxy.new()
	var at := func(n: String) -> Vector3: return (RG[n] as Transform3D).origin
	# the body: chest to rump, the neck, the head and muzzle
	p.ell(B["root"], Vector3(0, 0.40, 0.0), Vector3(0.115, 0.12, 0.33), 10, 5)
	p.ell(B["neck"], (at.call("neck") + at.call("head")) * 0.5 + Vector3(0, -0.02, 0.02), Vector3(0.075, 0.09, 0.08), 8, 3)
	p.ell(B["head"], at.call("head") + Vector3(0, 0.0, -0.02), Vector3(0.095, 0.09, 0.1), 8, 4)
	p.bar(B["head"], at.call("head") + Vector3(0, -0.03, -0.08), at.call("head") + Vector3(0, -0.03, -0.17), 0.075, 0.07)
	for s in ["l", "r"]:
		if B.has("ear_" + s + "1"):
			var e: Vector3 = at.call("ear_" + s + "1")
			p.bar(B["ear_" + s + "1"], e, e + Vector3(0, -0.12, 0.01), 0.05, 0.03)
	# the legs: thigh or upper arm to the knee, the lower leg to the paw, the paw
	for i in 4:
		var h: Vector3 = at.call("hip%d" % i)
		var k: Vector3 = at.call("knee%d" % i)
		var w: Vector3 = at.call("paw%d" % i)
		p.bar(B["hip%d" % i], h + Vector3(0, 0.04, 0), k, 0.075 if i >= 2 else 0.065, 0.08)
		p.bar(B["knee%d" % i], k, w, 0.045, 0.045)
		p.bar(B["paw%d" % i], w, w + Vector3(0, -0.06, -0.03), 0.055, 0.07)
	# the tail, a joint at a time
	for i in 5:
		if B.has("tail%d" % i):
			var t0: Vector3 = at.call("tail%d" % i)
			p.bar(B["tail%d" % i], t0, t0 + Vector3(0, 0, 0.075), 0.06 if i > 1 else 0.045, 0.06 if i > 1 else 0.045)
	var pm := MeshInstance3D.new()
	pm.name = "ShadowProxy"
	pm.mesh = p.mesh()
	pm.skeleton = NodePath("")
	pm.custom_aabb = (mi as MeshInstance3D).custom_aabb
	pm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	pm.material_override = m
	(mi as MeshInstance3D).add_sibling(pm)
	pm.transform = (mi as MeshInstance3D).transform
	RenderingServer.instance_attach_skeleton(pm.get_instance(), skel)
	(mi as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return p.I.size() / 3

## A plain stand-in for a figure that is not skinned (the old lady, the cat): its
## meshes stop casting and a few shapes under `parent` cast for them.
static func for_figure(parent: Node3D, shapes: Array, figure: Node) -> int:
	for n in figure.find_children("*", "GeometryInstance3D", true, false):
		(n as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var p := ShadowProxy.new()
	for s in shapes:
		p.ell(0, s[0], s[1], 8, 4)
	var am := p.mesh()
	var arr := am.surface_get_arrays(0)
	arr[Mesh.ARRAY_BONES] = null
	arr[Mesh.ARRAY_WEIGHTS] = null
	var plain := ArrayMesh.new()
	plain.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var pm := MeshInstance3D.new()
	pm.name = "ShadowProxy"
	pm.mesh = plain
	pm.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
	parent.add_child(pm)
	return p.I.size() / 3
