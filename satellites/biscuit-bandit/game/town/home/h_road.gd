class_name HomeRoad
extends MeshInstance3D
## ("Home eye" item 3) A ROAD WITH SOMETHING TO LOOK AT, CHEAP: everything a road has at a dog's eye height, in
## ONE mesh (one draw call) for the whole play street, flat on the tarmac, no shadow. The director (5 Dec): "the
## road is still the lower half of most frames, and at evening it is flat dark tarmac". So: a paler worn crown
## and darker gutters, worn patches where feet go, cracks, a mended trench across the road, two manhole covers,
## a leaf caught in each drain, leaves drifted along both gutters, a child's dropped mitten, a cat's chalky paw
## prints across the hopscotch, and two puddles under the street lamps that hold the lamp's light at evening and
## night (painted into the puddle: no light is made here; the lamps' pools on the road are the WORLD lane's,
## read from HomeLights' lamps and their `reach`). HOME-local metres, as HomeWorld (a child of it).

const Y := HomeWorld.ROAD_Y
const C_ROAD := HomeWorld.C_ROAD
const X0 := HomeWorld.STREET_W + 0.4
const X1 := HomeWorld.V0 - 5.2
const ZN := HomeWorld.ROAD.x + 0.2          # the north kerb's foot
const ZS := HomeWorld.ROAD.y - 0.2          # the south kerb's foot
## The two puddles that hold a lamp's light: [centre, half size, the lamp they hold (its foot on the road side)]
const PUDDLES := [[Vector2(15.7, 5.95), Vector2(1.05, 0.42)], [Vector2(46.9, 9.5), Vector2(0.9, 0.36)]]
## Where the things are (the sheet and the rules read these): x, z
const THINGS := {
	"manhole_w": Vector2(3.0, 8.3), "manhole_e": Vector2(38.5, 8.3), "trench": Vector2(-12.9, 7.7), "mitten": Vector2(-9.4, 7.85),
	"cat_prints": Vector2(-6.4, 7.25), "puddle_lamp": Vector2(15.7, 5.95), "puddle_arch": Vector2(46.9, 9.5),
	"drain_leaf": Vector2(9.0, 9.7), "drain_n_leaf": Vector2(31.0, 5.67), "chalk_box": Vector2(-9.3, 5.75),
}

var V := PackedVector3Array()
var N := PackedVector3Array()
var C := PackedColorArray()
var _glow_at: Array = []        # [first vertex, count, day colour, lit colour] for the puddles' lamp light
var lit := false

func _ready() -> void:
	name = "RoadEye"
	add_to_group("day_listener")
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_build()
	_bake()

func on_day_part(p: String, _fade_seconds := 0.0) -> void:
	var want := p == "evening" or p == "night"
	if want != lit:
		lit = want
		_bake()

func tris() -> int:
	return V.size() / 3

# ---------------------------------------------------------------- the shapes (flat, facing up)
func _tri(a: Vector2, b: Vector2, c: Vector2, y: float, col: Color) -> void:
	V.append_array([Vector3(a.x, Y + y, a.y), Vector3(b.x, Y + y, b.y), Vector3(c.x, Y + y, c.y)])
	N.append_array([Vector3.UP, Vector3.UP, Vector3.UP])
	C.append_array([col, col, col])

## A box standing on the road (its foot at the road), turned by yaw; `top` false leaves it open.
func _box(c: Vector2, size: Vector3, yaw: float, foot: float, col: Color, top := true, tilt := Basis()) -> void:
	var b := Basis(Vector3.UP, yaw) * tilt
	var o := Vector3(c.x, Y + foot + size.y * 0.5, c.y)
	var h := size * 0.5
	var faces := [[Vector3.RIGHT, Vector3.UP, Vector3.BACK], [Vector3.LEFT, Vector3.UP, Vector3.FORWARD], [Vector3.BACK, Vector3.UP, Vector3.LEFT],
		[Vector3.FORWARD, Vector3.UP, Vector3.RIGHT]]
	if top:
		faces.append([Vector3.UP, Vector3.BACK, Vector3.RIGHT])
	for f in faces:
		var n: Vector3 = f[0]
		var u: Vector3 = f[1]
		var v: Vector3 = f[2]
		var cn := n * h
		var du := u * h
		var dv := v * h
		var q := [cn - du - dv, cn - du + dv, cn + du + dv, cn + du - dv]
		var shade := col.darkened(0.12) if n.y == 0.0 and absf(n.x) > 0.5 else col
		for t in [[0, 1, 2], [0, 2, 3]]:
			for i in t:
				V.append(o + b * (q[i] as Vector3))
				N.append(b * n)
				C.append(shade)

func _poly(pts: Array, y: float, col: Color) -> void:
	var m := Vector2.ZERO
	for p in pts:
		m += p
	m /= pts.size()
	for i in pts.size():
		_tri(m, pts[i], pts[(i + 1) % pts.size()], y, col)

func _quad(c: Vector2, w: float, d: float, yaw: float, y: float, col: Color) -> void:
	var a := Vector2(w * 0.5, d * 0.5)
	var pts := []
	for s in [Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]:
		pts.append(c + (a * s).rotated(yaw))
	_tri(pts[0], pts[1], pts[2], y, col)
	_tri(pts[0], pts[2], pts[3], y, col)

func _blob(c: Vector2, r: Vector2, n: int, rng: RandomNumberGenerator, y: float, col: Color, yaw := 0.0) -> void:
	var pts := []
	for k in n:
		var a := TAU * k / n
		var f := rng.randf_range(0.72, 1.12)
		pts.append(c + (Vector2(cos(a) * r.x, sin(a) * r.y) * f).rotated(yaw))
	_poly(pts, y, col)

func _stroke(pts: Array, w: float, y: float, col: Color) -> void:
	for i in pts.size() - 1:
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		_quad((a + b) * 0.5, a.distance_to(b) + w * 0.5, w, (b - a).angle(), y, col)

## A paw print, toes toward `dir` (radians, in the x-z plane), s metres across the pad.
func _paw(c: Vector2, dir: float, s: float, y: float, col: Color) -> void:
	var f := Vector2.RIGHT.rotated(dir)
	var pad := []
	for k in 6:
		var a := TAU * k / 6.0
		pad.append(c + Vector2(cos(a) * s * 0.55, sin(a) * s * 0.45).rotated(dir))
	_poly(pad, y, col)
	for k in 4:
		var a := -0.85 + k * 0.57
		var tc := c + f.rotated(a) * s * 0.95
		var toe := []
		for j in 4:
			var b := TAU * j / 4.0
			toe.append(tc + Vector2(cos(b), sin(b)) * s * 0.2)
		_poly(toe, y, col)

# ---------------------------------------------------------------- the road's things
func _build() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 51205
	var mid := (ZN + ZS) * 0.5
	# the crown worn paler where feet and bikes go, the gutters darker (the road was one flat colour)
	_quad(Vector2((X0 + X1) * 0.5, mid), X1 - X0, 2.2, 0.0, 0.002, C_ROAD.lightened(0.07))
	for z in [ZN + 0.25, ZS - 0.25]:
		_quad(Vector2((X0 + X1) * 0.5, z), X1 - X0, 0.5, 0.0, 0.0022, C_ROAD.darkened(0.12))
	# worn patches: soft paler islands, bigger in the middle of the road, and a few darker damp ones
	var x := X0 + 1.0
	while x < X1 - 1.0:
		var z := rng.randf_range(ZN + 0.9, ZS - 0.9)
		var r := Vector2(rng.randf_range(0.6, 1.5), rng.randf_range(0.35, 0.8))
		var pale := rng.randf() < 0.75
		_blob(Vector2(x, z), r, 9, rng, 0.0026, C_ROAD.lightened(rng.randf_range(0.1, 0.17)) if pale else C_ROAD.darkened(0.1), rng.randf_range(-0.3, 0.3))
		x += rng.randf_range(2.2, 4.0)
	# grit: small pale flecks where the views stand (the green end, her gate, the middle)
	for k in 100:
		var fx := rng.randf_range(X0, 24.0) if k < 80 else rng.randf_range(24.0, X1)
		_quad(Vector2(fx, rng.randf_range(ZN + 0.2, ZS - 0.2)), rng.randf_range(0.03, 0.07), rng.randf_range(0.03, 0.06), rng.randf() * TAU, 0.0034, C_ROAD.lightened(rng.randf_range(0.25, 0.4)))
	# cracks: thin dark lines that wander and fork
	for k in 11:
		var p := Vector2(rng.randf_range(X0 + 2.0, X1 - 2.0), rng.randf_range(ZN + 0.5, ZS - 0.5))
		var pts := [p]
		var a := rng.randf() * TAU
		for j in rng.randi_range(3, 6):
			a += rng.randf_range(-0.7, 0.7)
			p += Vector2.RIGHT.rotated(a) * rng.randf_range(0.25, 0.6)
			pts.append(p)
		_stroke(pts, rng.randf_range(0.022, 0.035), 0.0036, C_ROAD.darkened(0.45))
		if rng.randf() < 0.6:
			var q: Vector2 = pts[pts.size() / 2]
			_stroke([q, q + Vector2.RIGHT.rotated(a + 1.2) * 0.35, q + Vector2.RIGHT.rotated(a + 0.9) * 0.6], 0.02, 0.0036, C_ROAD.darkened(0.4))
	# a mended trench across the road (a pipe was laid): newer, darker, sealed edges, sunk a little at one end
	var tx: float = THINGS.trench.x
	_quad(Vector2(tx, mid), 0.62, ZS - ZN - 0.1, 0.02, 0.0038, Color(0.21, 0.21, 0.23))
	for e in [-0.32, 0.32]:
		_quad(Vector2(tx + e, mid), 0.05, ZS - ZN - 0.05, 0.02, 0.004, Color(0.12, 0.12, 0.13))
	_quad(Vector2(tx + 0.05, ZS - 0.9), 0.5, 0.7, 0.02, 0.0042, Color(0.18, 0.19, 0.21))
	# a square patch where a hole was filled
	_quad(Vector2(-2.2, 8.9), 1.1, 0.9, -0.05, 0.0038, Color(0.22, 0.22, 0.24))
	for e in [[0.0, -0.46, 1.16, 0.05], [0.0, 0.46, 1.16, 0.05], [-0.56, 0.0, 0.05, 0.96], [0.56, 0.0, 0.05, 0.96]]:
		_quad(Vector2(-2.2, 8.9) + Vector2(e[0], e[1]).rotated(-0.05), e[2], e[3], -0.05, 0.004, Color(0.12, 0.12, 0.13))
	# two manhole covers: an iron disc, a paler rim, a raised grid, two lifting slots
	for key in ["manhole_w", "manhole_e"]:
		var mc: Vector2 = THINGS[key]
		var rim := []
		var disc := []
		for k in 16:
			var a := TAU * k / 16.0
			rim.append(mc + Vector2(cos(a), sin(a)) * 0.4)
			disc.append(mc + Vector2(cos(a), sin(a)) * 0.34)
		_poly(rim, 0.0042, Color(0.4, 0.4, 0.41))
		_poly(disc, 0.0046, Color(0.17, 0.17, 0.18))
		for k in 5:
			var o := -0.24 + k * 0.12
			var hl := sqrt(maxf(0.0, 0.32 * 0.32 - o * o))
			_quad(mc + Vector2(o, 0), 0.025, hl * 2.0, 0.0, 0.005, Color(0.3, 0.3, 0.31))
			_quad(mc + Vector2(0, o), hl * 2.0, 0.025, 0.0, 0.005, Color(0.3, 0.3, 0.31))
		for e in [-0.2, 0.2]:
			_quad(mc + Vector2(e, 0.0), 0.08, 0.025, 0.0, 0.0054, Color(0.06, 0.06, 0.07))
	# a leaf caught in each drain's grate, a damp stain round them, a twig in the south one
	for key in ["drain_leaf", "drain_n_leaf"]:
		var dc: Vector2 = THINGS[key]
		_blob(dc, Vector2(0.62, 0.36), 10, rng, 0.0028, C_ROAD.darkened(0.25))
		_leaf(dc + Vector2(0.12, -0.05), 0.4, 1.0, 0.0105, Color(0.78, 0.48, 0.16))
		_leaf(dc + Vector2(-0.18, 0.06), 2.2, 0.85, 0.011, Color(0.62, 0.32, 0.12))
	_stroke([THINGS.drain_leaf + Vector2(-0.3, -0.02), THINGS.drain_leaf + Vector2(0.05, 0.08)], 0.018, 0.0115, Color(0.36, 0.25, 0.15))
	# leaves drifted along both gutters, thicker toward the green's end (its trees) and by the child's tree
	for k in 120:
		var gx := rng.randf_range(X0, X1) if k % 3 != 0 else rng.randf_range(X0, 10.0)
		var gz := ZN + absf(rng.randfn(0.0, 0.22)) + 0.05 if k % 2 == 0 else ZS - absf(rng.randfn(0.0, 0.22)) - 0.05
		if Vector2(gx, gz).distance_to(THINGS.drain_leaf) < 0.5 or Vector2(gx, gz).distance_to(THINGS.drain_n_leaf) < 0.5:
			continue
		_leaf(Vector2(gx, gz), rng.randf() * TAU, rng.randf_range(0.7, 1.15), 0.0098, [Color(0.66, 0.36, 0.12), Color(0.78, 0.56, 0.2), Color(0.5, 0.3, 0.14), Color(0.72, 0.28, 0.12), Color(0.55, 0.45, 0.18)][k % 5])
	# a child's red mitten, dropped by the hopscotch: a knitted hand, a thumb, a white cuff
	var mt: Vector2 = THINGS.mitten
	var my := 0.8
	var hand := []
	for k in 10:
		var a := TAU * k / 10.0
		hand.append(mt + Vector2(cos(a) * 0.09, sin(a) * 0.065).rotated(my))
	_poly(hand, 0.012, Color(0.82, 0.16, 0.16))
	_blob(mt + Vector2(0.03, 0.075).rotated(my), Vector2(0.05, 0.025), 6, rng, 0.0118, Color(0.78, 0.14, 0.15), my + 0.7)
	_quad(mt + Vector2(-0.11, 0.0).rotated(my), 0.06, 0.14, my, 0.0122, Color(0.95, 0.94, 0.9))
	for k in 3:
		_quad(mt + Vector2(-0.03 + k * 0.04, 0.0).rotated(my), 0.012, 0.11, my, 0.0124, Color(0.66, 0.1, 0.12))
	# a cat crossed the road over the hopscotch: chalky prints, whiter where it stepped through the chalk
	var cp: Vector2 = THINGS.cat_prints
	var dir := Vector2(1.0, -0.62).normalized()
	var start := cp - dir * 2.4
	for k in 15:
		var side := 1.0 if k % 2 == 0 else -1.0
		var at := start + dir * (k * 0.33) + dir.orthogonal() * side * 0.055
		var chalky := clampf(1.0 - absf(k - 6.0) / 7.0, 0.25, 1.0)
		_paw(at, dir.angle(), 0.038, 0.0095, C_ROAD.lerp(Color(0.95, 0.93, 0.9), 0.35 + 0.5 * chalky))
	# ("Home eye" item 4) THE CHALK BOX by the hopscotch: a small open cardboard box, a flap folded back, six
	# chunky sticks standing in it (two pink, two blue, two yellow) and one more yellow lying on the road
	var cbx: Vector2 = THINGS.chalk_box
	var cyaw := 0.35
	var card := Color(0.78, 0.62, 0.42)
	var bw := Vector2(0.26, 0.15)
	_box(cbx, Vector3(bw.x, 0.008, bw.y), cyaw, 0.0, card.darkened(0.3), true)                                     # its floor
	for side in [[Vector2(0, -bw.y * 0.5), Vector3(bw.x, 0.09, 0.008)], [Vector2(0, bw.y * 0.5), Vector3(bw.x, 0.09, 0.008)],
			[Vector2(-bw.x * 0.5, 0), Vector3(0.008, 0.09, bw.y)], [Vector2(bw.x * 0.5, 0), Vector3(0.008, 0.09, bw.y)]]:
		_box(cbx + (side[0] as Vector2).rotated(-cyaw), side[1], cyaw, 0.0, card, true)
	_box(cbx + Vector2(0, -bw.y * 0.5 - 0.045).rotated(-cyaw), Vector3(bw.x, 0.006, 0.09), cyaw, 0.085, card.lightened(0.08), true, Basis(Vector3.RIGHT, 0.5))   # the flap
	var stick := [Color(0.98, 0.62, 0.76), Color(0.98, 0.62, 0.76), Color(0.58, 0.8, 0.98), Color(0.58, 0.8, 0.98), Color(0.99, 0.88, 0.4), Color(0.99, 0.88, 0.4)]
	for k in 6:
		var sp := cbx + Vector2(-0.09 + (k % 3) * 0.09, -0.035 + (k / 3) * 0.07).rotated(-cyaw)
		_box(sp, Vector3(0.03, 0.13, 0.03), cyaw + k * 0.3, 0.008, stick[k], true, Basis(Vector3.BACK, 0.12 * (1 if k % 2 == 0 else -1)))
	_box(cbx + Vector2(0.24, 0.12).rotated(-cyaw), Vector3(0.12, 0.03, 0.03), cyaw + 0.9, 0.0, stick[4], true)
	# the puddles: a dark glassy pool, a pale wet rim, the sky in it by day and THE LAMP'S LIGHT at evening
	for pd in PUDDLES:
		var pc: Vector2 = pd[0]
		var ps: Vector2 = pd[1]
		_blob(pc, ps * 1.12, 14, rng, 0.0056, C_ROAD.darkened(0.3))
		_blob(pc, ps, 14, rng, 0.006, Color(0.16, 0.18, 0.22))
		var i0 := V.size()
		_blob(pc + Vector2(0.05, 0.0), Vector2(ps.x * 0.75, ps.y * 0.32), 10, rng, 0.0068, Color(0.4, 0.44, 0.52))
		_glow_at.append([i0, V.size() - i0, Color(0.4, 0.44, 0.52), Color(0.95, 0.7, 0.38)])
		i0 = V.size()
		_blob(pc + Vector2(0.1, 0.0), Vector2(ps.x * 0.38, ps.y * 0.14), 8, rng, 0.0074, Color(0.55, 0.6, 0.68))
		_glow_at.append([i0, V.size() - i0, Color(0.55, 0.6, 0.68), Color(1.0, 0.9, 0.66)])

## A leaf: a pointed oval and its stalk, flat.
func _leaf(c: Vector2, yaw: float, s: float, y: float, col: Color) -> void:
	var L := 0.075 * s
	var W := 0.04 * s
	var pts := [c + Vector2(-L, 0).rotated(yaw), c + Vector2(-L * 0.2, -W).rotated(yaw), c + Vector2(L, 0).rotated(yaw), c + Vector2(-L * 0.2, W).rotated(yaw)]
	_tri(pts[0], pts[1], pts[2], y, col)
	_tri(pts[0], pts[2], pts[3], y, col.darkened(0.08))
	_quad(c + Vector2(-L - 0.02 * s, 0).rotated(yaw), 0.04 * s, 0.008, yaw, y, col.darkened(0.3))

func _bake() -> void:
	var cols := C.duplicate()
	for g in _glow_at:
		var want: Color = g[3] if lit else g[2]
		for i in range(int(g[0]), int(g[0]) + int(g[1])):
			cols[i] = want
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_NORMAL] = N
	arr[Mesh.ARRAY_COLOR] = cols
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	am.surface_set_material(0, StreetGeo.shared_mat())
	mesh = am
