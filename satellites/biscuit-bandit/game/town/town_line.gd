class_name TownLine
extends RefCounted
## THE CLOSED LINE between the two sections: a brick railway viaduct on the
## east-west road north of row `cut`, from beyond the west hedge, across the
## town, over the river on its own span and on into the far fields. 6.5 m to
## the deck, a 1.1 m parapet: from the street, and from the garage roofs, the
## other section cannot be seen, only its far roofs over the parapet (the
## skyline) and the clock tower. Its arches face both streets at the dog's eye
## height: lock-ups with doors, workshops with a window and a crate, bricked-up
## arches with a small barred window, posters, drainpipes, a lamp on every
## other pier, ivy at the foot. It is a street, not a wall round a level.
## Two FUNNELS pass through it (TownData.funnels): the arches passage (people
## and dogs: an open arch at the end of a north street, a tiled passage along
## inside the viaduct, an open arch at the end of the south street) and the
## gap (the dog only: under the loose boards of a lock-up, through its junk,
## out under the boards on the other side, 10 m along).
## Built in 40 m meshes (one draw call each, culled when off screen); colliders
## are the same boxes. Nothing of it casts a sun shadow (as the world mesh).

const H := 6.5                   # the deck
const PARAPET := 1.1
const BAY := 8.0                 # pier to pier
const CHUNK := 40.0
const C_VIA := Color(0.48, 0.26, 0.2)            # the salmon of the first build read pink in full sun
const C_RING := Color(0.6, 0.38, 0.27)
const C_INFILL := Color(0.36, 0.2, 0.16)
const C_PIER := Color(0.44, 0.24, 0.19)
const C_COPING := Color(0.62, 0.6, 0.56)
const C_TILE := Color(0.5, 0.48, 0.42)          # in the shade under the deck (nothing casts a shadow there)
const C_TILE_BAND := Color(0.12, 0.3, 0.24)
const C_PASS_FLOOR := Color(0.19, 0.19, 0.2)
const C_PASS_CEIL := Color(0.1, 0.09, 0.1)
const C_LAMP := Color(1.0, 0.93, 0.66)
const C_BOARD := [Color(0.5, 0.38, 0.26), Color(0.44, 0.33, 0.22), Color(0.56, 0.43, 0.3)]
const C_EARTH := Color(0.36, 0.27, 0.18)
const C_GARAGE := [Color(0.3, 0.42, 0.5), Color(0.52, 0.2, 0.18), Color(0.26, 0.38, 0.28), Color(0.58, 0.55, 0.5)]
const C_POSTER := [Color(0.95, 0.75, 0.2), Color(0.85, 0.3, 0.3), Color(0.3, 0.55, 0.85), Color(0.95, 0.95, 0.9), Color(0.4, 0.7, 0.4)]
const C_IVY := Color(0.2, 0.38, 0.18)
const GAP_H := 1.05              # the hole under the boards (was 0.75: the camera could not follow her through)
const GAP_SKIN := 0.3            # the boards and their frame, at the face
const GAP_RW := 3.0              # the lock-up's doorway behind the boards: a recess the camera's line passes through
const GAP_RH := 2.1
const GAP_W := 2.0               # two boards are missing (was one, 1.5 m: a camera trailing her turn cut the boards beside it)
const GAP_HEAP := 3.6            # each heap of junk reaches this far from its wall: a chicane between them

## The way through the gap inside the lock-up (north mouth to south mouth): straight in 5.5 m, round the
## west heap's end, between the heaps, round the east heap's end, straight out 5.5 m.
static func gap_inner(xn: float, xs: float, z: float) -> PackedVector3Array:
	var mx := (xn + xs) * 0.5
	return PackedVector3Array([Vector3(xn, 0, z + 1.6), Vector3(mx, 0, z + 1.6), Vector3(mx, 0, z - 1.6), Vector3(xs, 0, z - 1.6)])

var data: TownData
var g: TownGeo
var z := 0.0
var x0 := 0.0                    # the line's west end (beyond the hedge)
var x1 := 0.0                    # where the viaduct meets the river
var tris := 0
var meshes: Array = []

static func build(parent: Node3D, d: TownData) -> TownLine:
	var t := TownLine.new()
	t.data = d
	t.z = d.line_z()
	t.g = TownGeo.new(parent)
	t._build()
	for mi in t.g.finish():
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.name = "Line_" + str(mi.name)
		t.meshes.append(mi)
		if str(mi.name).ends_with("_f0"):
			t.faces[0].append(mi)
		elif str(mi.name).ends_with("_f1"):
			t.faces[1].append(mi)
		for si in mi.mesh.get_surface_count():
			t.tris += (mi.mesh.surface_get_arrays(si)[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
	return t

var cue_at: Array = []           # [foot of the gap's hole on a face, side] for TownGapCue
var part := "b"                  # "b" the body; "f0" / "f1" the north / south face's things (drawn with their section)
var faces := [[], []]            # the face meshes of each section

func _grp(x: float) -> String:
	return "via%d_%s" % [floori(x / CHUNK), part]

## A flat quad on the face plane z = zf (two triangles): infills, doors, boards, posters.
func vq(cx: float, cy: float, w: float, h: float, zf: float, col: Color) -> void:
	var a := Vector3(cx - w * 0.5, cy - h * 0.5, zf)
	var b := Vector3(cx + w * 0.5, cy - h * 0.5, zf)
	var c := Vector3(cx + w * 0.5, cy + h * 0.5, zf)
	var d := Vector3(cx - w * 0.5, cy + h * 0.5, zf)
	vtri(a, b, c, col)
	vtri(a, c, d, col)

## A flat quad on the ground at height y.
func gq(cx: float, cz: float, w: float, d: float, y: float, col: Color) -> void:
	vtri(Vector3(cx - w * 0.5, y, cz - d * 0.5), Vector3(cx + w * 0.5, y, cz - d * 0.5), Vector3(cx + w * 0.5, y, cz + d * 0.5), col)
	vtri(Vector3(cx - w * 0.5, y, cz - d * 0.5), Vector3(cx + w * 0.5, y, cz + d * 0.5), Vector3(cx - w * 0.5, y, cz + d * 0.5), col)

## A box of the viaduct: drawn in its 40 m chunk; solid unless told.
func vb(size: Vector3, pos: Vector3, col: Color, solid := true, rot := Basis()) -> void:
	g.box(size, pos, col, solid, rot, _grp(pos.x))

func vtri(a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	g.tri(a, b, c, col, _grp(a.x))

## A half disc (the head of an arch) on a face, facing `f` (-1 north, +1 south), fan of `seg` triangles.
func half_disc(cx: float, cy: float, r: float, zf: float, col: Color, seg := 8) -> void:
	for k in seg:
		var a0 := PI * k / seg
		var a1 := PI * (k + 1) / seg
		vtri(Vector3(cx, cy, zf), Vector3(cx + cos(a0) * r, cy + sin(a0) * r, zf), Vector3(cx + cos(a1) * r, cy + sin(a1) * r, zf), col)

## The ring of an arch (the voussoirs), a half annulus.
func ring(cx: float, cy: float, r0: float, r1: float, zf: float, col: Color, seg := 8) -> void:
	for k in seg:
		var a0 := PI * k / seg
		var a1 := PI * (k + 1) / seg
		var p0 := Vector3(cx + cos(a0) * r0, cy + sin(a0) * r0, zf)
		var p1 := Vector3(cx + cos(a1) * r0, cy + sin(a1) * r0, zf)
		var q0 := Vector3(cx + cos(a0) * r1, cy + sin(a0) * r1, zf)
		var q1 := Vector3(cx + cos(a1) * r1, cy + sin(a1) * r1, zf)
		var col2 := col if k % 2 == 0 else col.darkened(0.08)
		vtri(p0, q0, q1, col2)
		vtri(p0, q1, p1, col2)

func _build() -> void:
	var W := data.west_edge()
	var E := data.east_edge()
	x0 = W - 60.0
	x1 = E + 2.5
	var hw := TownData.LINE_HALF
	# --- the body, solid, with the funnels carved out: cut the x axis at every funnel's ends
	var cuts := []
	for f in data.funnels:
		var pts: PackedVector3Array = f.pts
		var lo := minf(pts[0].x, pts[3].x) - (1.6 if f.kind == "arch" else 2.2)
		var hi := maxf(pts[0].x, pts[3].x) + (1.6 if f.kind == "arch" else 2.2)
		cuts.append([lo, hi, f])
	cuts.sort_custom(func(a, b): return a[0] < b[0])
	var x := x0
	for c in cuts:
		_solid(x, c[0])
		_funnel_body(c[2], c[0], c[1])
		x = c[1]
	_solid(x, x1)
	# the span over the river (no collider needed: the river railing stops the dog), and on into the far fields
	var rx0 := x1
	var rx1 := E + 17.0
	vb(Vector3(rx1 - rx0, 1.6, hw * 2.0), Vector3((rx0 + rx1) * 0.5, H - 0.8, z), C_VIA, false)
	ring((rx0 + rx1) * 0.5, -0.6, 6.4, 7.2, z - hw - 0.02, C_RING, 10)
	ring((rx0 + rx1) * 0.5, -0.6, 6.4, 7.2, z + hw + 0.02, C_RING, 10)
	for sx in [rx0 + 0.6, rx1 - 0.6]:
		vb(Vector3(1.2, H, hw * 2.0 + 0.2), Vector3(sx, H * 0.5 - 0.6, z), C_PIER, false)
	_solid(rx1, E + 90.0, false)
	# parapet and coping along the whole length
	var L := E + 90.0 - x0
	for s in [-1.0, 1.0]:
		vb(Vector3(L, PARAPET, 0.35), Vector3((x0 + E + 90.0) * 0.5, H + PARAPET * 0.5, z + s * (hw - 0.17)), C_VIA, false)
		vb(Vector3(L, 0.14, 0.6), Vector3((x0 + E + 90.0) * 0.5, H + PARAPET + 0.07, z + s * (hw - 0.17)), C_COPING, false)
		vb(Vector3(L, 0.22, 0.2), Vector3((x0 + E + 90.0) * 0.5, H - 0.25, z + s * (hw + 0.08)), C_COPING.darkened(0.15), false)
	# telegraph posts above the parapet every 40 m: the top line is not a ruler
	var px := x0 + 12.0
	while px < E + 90.0:
		vb(Vector3(0.22, 4.2, 0.22), Vector3(px, H + 2.1, z + 2.6), C_TRUNK, false)
		vb(Vector3(1.6, 0.14, 0.14), Vector3(px, H + 3.9, z + 2.6), C_TRUNK, false)
		px += CHUNK
	# the faces: piers, arches and what is in them, both sides
	var rng := RandomNumberGenerator.new()
	rng.seed = data.seed * 31 + 7
	for s in [-1.0, 1.0]:
		var bx := W - 6.0
		part = "f0" if s < 0 else "f1"
		while bx + BAY < x1:
			_bay(bx, bx + BAY, s, rng)
			bx += BAY
		part = "b"

const C_TRUNK := Color(0.32, 0.24, 0.17)

## A plain stretch of the line from xa to xb: solid to the deck.
func _solid(xa: float, xb: float, solid := true) -> void:
	if xb - xa < 0.05:
		return
	# split at the chunk lines so each piece is drawn with its chunk
	var x := xa
	while x < xb - 0.01:
		var nx := minf(xb, (floorf(x / CHUNK) + 1.0) * CHUNK)
		vb(Vector3(nx - x, H, TownData.LINE_HALF * 2.0), Vector3((x + nx) * 0.5, H * 0.5, z), C_VIA, solid)
		x = nx

## Does a funnel open on this face between xa and xb (no arch bay is drawn there)?
## The arch: only its opening on this face; the gap: the boards along its whole stretch.
func _in_funnel(xa: float, xb: float, s := 0.0) -> Dictionary:
	for f in data.funnels:
		var pts: PackedVector3Array = f.pts
		var lo := minf(pts[0].x, pts[3].x) - 2.4
		var hi := maxf(pts[0].x, pts[3].x) + 2.4
		if f.kind == "arch" and s != 0.0:
			var xo: float = pts[0].x if s < 0 else pts[3].x
			lo = xo - 2.3
			hi = xo + 2.3
		if xb > lo and xa < hi:
			return f
	return {}

## One bay of a face between two piers: the pier, the arch ring, and what the arch holds.
func _bay(xa: float, xb: float, s: float, rng: RandomNumberGenerator) -> void:
	var zf := z + s * TownData.LINE_HALF
	var cx := (xa + xb) * 0.5
	var r := (xb - xa - 1.0) * 0.5          # the arch's radius
	var spring := 2.6                       # where the arch springs
	var f := _in_funnel(xa, xb, s)
	var roll := rng.randf()
	if not f.is_empty():
		# a funnel's own body draws its openings; a pier is drawn only clear of them
		var pts: PackedVector3Array = f.pts
		var xo: float = pts[0].x if s < 0 else pts[3].x
		if absf(xa - xo) > 2.6 and (f.kind == "arch" or absf(xa - (pts[0].x + pts[3].x) * 0.5) > 7.5):
			vb(Vector3(1.0, H - 0.4, 0.3), Vector3(xa, (H - 0.4) * 0.5, zf + s * 0.15), C_PIER, false)
		return
	# the pier at the bay's west end: proud of the face
	vb(Vector3(1.0, H - 0.4, 0.3), Vector3(xa, (H - 0.4) * 0.5, zf + s * 0.15), C_PIER, false)
	# the arch: a ring, the infill set in a little
	ring(cx, spring, r, r + 0.45, zf + s * 0.03, C_RING)
	var what := "bricked" if roll < 0.3 else ("lockup" if roll < 0.62 else ("workshop" if roll < 0.86 else "boarded"))
	var col: Color = C_INFILL if what != "boarded" else C_BOARD[1]
	half_disc(cx, spring, r, zf + s * 0.02, col)
	vq(cx, spring * 0.5, r * 2.0, spring, zf + s * 0.02, col)
	match what:
		"bricked":
			vq(cx, 3.3, 0.9, 0.6, zf + s * 0.04, TownKinds.C_GLASS.darkened(0.3))
			for k in 3:
				vq(cx - 0.3 + k * 0.3, 3.3, 0.05, 0.6, zf + s * 0.05, TownKinds.C_TAR)
		"lockup":
			var gc: Color = C_GARAGE[rng.randi() % C_GARAGE.size()]
			vq(cx, 1.15, r * 1.5, 2.3, zf + s * 0.04, gc)
			for k in 5:
				vq(cx, 0.3 + k * 0.42, r * 1.5, 0.04, zf + s * 0.05, gc.darkened(0.18))
			vq(cx, 0.9, 0.3, 0.08, zf + s * 0.06, Color(0.75, 0.75, 0.72))
		"workshop":
			vq(cx - r * 0.45, 1.05, 1.0, 2.1, zf + s * 0.04, TownKinds.DOORS[rng.randi() % 4])
			vq(cx + r * 0.35, 1.5, r * 0.9, 1.2, zf + s * 0.04, Color(0.62, 0.52, 0.32))
			vb(Vector3(r * 0.9 + 0.16, 0.08, 0.2), Vector3(cx + r * 0.35, 0.86, zf + s * 0.1), C_COPING, false)
			# a crate and a pot outside (low things at the dog's eye)
			vb(Vector3(0.6, 0.45, 0.5), Vector3(cx + r * 0.6, 0.23, zf + s * 0.45), TownKinds.C_WOOD, true)
			g.cyl(0.22, 0.4, Vector3(cx - r * 0.95, 0.2, zf + s * 0.35), Color(0.7, 0.38, 0.24), 0.28, 6, _grp(cx))
			g.sphere(0.32, Vector3(cx - r * 0.95, 0.55, zf + s * 0.35), C_IVY.lightened(0.15), Vector3(1, 0.8, 1), 5, 2, _grp(cx))
		"boarded":
			for k in 7:
				var bw := r * 2.0 / 7.0
				vq(cx - r + bw * (k + 0.5), (spring + r * 0.6) * 0.5, bw - 0.03, spring + r * 0.6, zf + s * 0.04, C_BOARD[k % 3])
	# on the pier: a poster, a drainpipe or a lamp; ivy at the foot of some
	var pr := rng.randf()
	if pr < 0.35:
		vq(xa, 1.55, 0.7, 0.95, zf + s * 0.31, C_POSTER[rng.randi() % C_POSTER.size()])
	elif pr < 0.6:
		vb(Vector3(0.12, H - 0.5, 0.12), Vector3(xa + 0.32, (H - 0.5) * 0.5, zf + s * 0.36), TownKinds.C_TAR, false)
		vb(Vector3(0.3, 0.1, 0.3), Vector3(xa + 0.32, 0.08, zf + s * 0.4), TownKinds.C_TAR, false)
	else:
		vb(Vector3(0.1, 0.1, 0.5), Vector3(xa, 3.4, zf + s * 0.5), TownKinds.C_TAR, false)
		vb(Vector3(0.3, 0.35, 0.3), Vector3(xa, 3.2, zf + s * 0.72), C_LAMP, false)
	if rng.randf() < 0.3:
		g.sphere(0.8, Vector3(xa + 0.6, 0.35, zf + s * 0.35), C_IVY, Vector3(1.2, 0.7, 0.5), 5, 2, _grp(xa))

## The stretch of the line a funnel passes through: walls, the passage inside,
## a ceiling under the deck, the openings. All boxes solid except the dressing.
func _funnel_body(f: Dictionary, lo: float, hi: float) -> void:
	var pts: PackedVector3Array = f.pts
	var hw := TownData.LINE_HALF
	var h: float = f.half                    # the passage's half width
	var arch: bool = f.kind == "arch"
	var ow := 3.0 if arch else GAP_W         # opening width
	var oh := 3.4 if arch else GAP_H         # opening height
	var ceil := 3.4 if arch else 3.0         # inside
	var xn := pts[0].x
	var xs := pts[3].x
	# the north wall (z - hw .. z - h) with its opening at xn; the south wall with its opening at xs
	for side in [-1.0, 1.0]:
		var xo := xn if side < 0 else xs
		var zc: float = z + side * (hw + h) * 0.5
		var d := hw - h
		var shade := C_VIA.darkened(0.55)
		var rw := ow                         # the opening seen from inside (the gap: a deep recess behind the boards)
		var rh := oh
		if arch:
			vb(Vector3(xo - ow * 0.5 - lo, H, d), Vector3((lo + xo - ow * 0.5) * 0.5, H * 0.5, zc), C_VIA)
			vb(Vector3(hi - (xo + ow * 0.5), H, d), Vector3((xo + ow * 0.5 + hi) * 0.5, H * 0.5, zc), C_VIA)
			vb(Vector3(ow, H - oh, d), Vector3(xo, oh + (H - oh) * 0.5, zc), C_VIA)
		else:
			# THE GAP (night of 4 Dec, the director's picture 7: squeezing out, the camera was inside the dog).
			# The wall was 1.4 m of brick with a 0.75 m hole: the camera's cast hit its top and the boom fell to
			# its 0.7 m floor. Now the boards are a thin skin (GAP_SKIN) with the hole GAP_H high, and behind them
			# the lock-up's own doorway is a deep recess (GAP_RW by GAP_RH): from 2 m out either way the camera's
			# line to her passes under the boards and through the recess, so it stays behind her.
			var t := GAP_SKIN
			rw = GAP_RW
			rh = GAP_RH
			var zo: float = z + side * (hw - t * 0.5)
			var zr: float = z + side * (h + (d - t) * 0.5)
			vb(Vector3(xo - ow * 0.5 - lo, H, t), Vector3((lo + xo - ow * 0.5) * 0.5, H * 0.5, zo), C_VIA)
			vb(Vector3(hi - (xo + ow * 0.5), H, t), Vector3((xo + ow * 0.5 + hi) * 0.5, H * 0.5, zo), C_VIA)
			vb(Vector3(ow, H - oh, t), Vector3(xo, oh + (H - oh) * 0.5, zo), C_VIA)
			vb(Vector3(xo - rw * 0.5 - lo, H, d - t), Vector3((lo + xo - rw * 0.5) * 0.5, H * 0.5, zr), shade)
			vb(Vector3(hi - (xo + rw * 0.5), H, d - t), Vector3((xo + rw * 0.5 + hi) * 0.5, H * 0.5, zr), shade)
			vb(Vector3(rw, H - rh, d - t), Vector3(xo, rh + (H - rh) * 0.5, zr), shade)
		# the wall's inside face, in shade: either side of the opening and above it, never across it
		# (the first version ran straight across: a ghost wall closed both mouths to the eye)
		var zi: float = z + side * (h - 0.012)
		var a0 := lo + 0.3
		var a1 := xo - rw * 0.5
		var b0 := xo + rw * 0.5
		var b1 := hi - 0.3
		if a1 - a0 > 0.05:
			vb(Vector3(a1 - a0, ceil, 0.03), Vector3((a0 + a1) * 0.5, ceil * 0.5, zi), shade, false)
		if b1 - b0 > 0.05:
			vb(Vector3(b1 - b0, ceil, 0.03), Vector3((b0 + b1) * 0.5, ceil * 0.5, zi), shade, false)
		if ceil - rh > 0.05:
			vb(Vector3(rw, ceil - rh, 0.03), Vector3(xo, rh + (ceil - rh) * 0.5, zi), shade, false)
	# the ceiling (the deck's underside) and the floor
	vb(Vector3(hi - lo, H - ceil, h * 2.0), Vector3((lo + hi) * 0.5, ceil + (H - ceil) * 0.5, z), C_PASS_CEIL)
	# the ends of the passage inside
	for ex in [lo, hi]:
		vb(Vector3(0.3, ceil, h * 2.0), Vector3(ex + (0.15 if ex == lo else -0.15), ceil * 0.5, z), C_VIA.darkened(0.55))
	vb(Vector3(hi - lo, 0.03, h * 2.0), Vector3((lo + hi) * 0.5, 0.02, z), C_PASS_FLOOR if arch else C_EARTH.darkened(0.2), false)
	if arch:
		_passage(f, lo, hi, h, ceil)
	else:
		_lockup(f, lo, hi, h, ceil)

## The arches passage: cream tiles with a green band at the dog's eye, lamps,
## a drain, cobbles running in from the street on both sides.
func _passage(f: Dictionary, lo: float, hi: float, h: float, ceil: float) -> void:
	var pts: PackedVector3Array = f.pts
	for side in [-1.0, 1.0]:
		var zw: float = z + side * (h - 0.03)
		var xo: float = pts[0].x if side < 0 else pts[3].x
		# tiles on the long walls, except across the opening
		for seg in [[lo + 0.3, xo - 1.5], [xo + 1.5, hi - 0.3]]:
			var a: float = seg[0]
			var b: float = seg[1]
			if b - a < 0.1:
				continue
			vb(Vector3(b - a, 2.4, 0.04), Vector3((a + b) * 0.5, 1.25, zw), C_TILE, false)
			vb(Vector3(b - a, 0.22, 0.05), Vector3((a + b) * 0.5, 0.75, zw - side * 0.005), C_TILE_BAND, false)
			vb(Vector3(b - a, 0.12, 0.05), Vector3((a + b) * 0.5, 2.5, zw - side * 0.005), C_TILE_BAND, false)
		# the opening's reveals and an arch ring on the street face
		var zf: float = z + side * TownData.LINE_HALF
		part = "f0" if side < 0 else "f1"
		ring(xo, 3.4, 1.5, 2.05, zf + side * 0.04, C_RING, 8)
		half_disc(xo, 3.4, 1.5, zf + side * 0.03, C_PASS_CEIL, 8)
		# cobbles out onto the pavement: the way in reads from up the street
		gq(xo, zf + side * 1.5, 3.0, 3.0, 0.045, TownKinds.C_COBBLE)
		part = "b"
	# lamps on the inner walls every 5 m, alternating sides; a drain grate; a puddle
	var x := lo + 2.5
	var k := 0
	while x < hi - 1.5:
		var side := -1.0 if k % 2 == 0 else 1.0
		vb(Vector3(0.5, 0.25, 0.12), Vector3(x, ceil - 0.5, z + side * (h - 0.1)), C_LAMP, false)
		x += 5.0
		k += 1
	# a warm lamp on the back wall facing each mouth, and the floor lit under it: from up the street the
	# opening reads as a lit way through, not a dark door
	for side in [-1.0, 1.0]:
		var xo: float = pts[0].x if side < 0 else pts[3].x
		vb(Vector3(0.9, 0.5, 0.1), Vector3(xo, 2.5, z - side * (h - 0.06)), C_LAMP, false)
		vb(Vector3(1.4, 0.06, 0.14), Vector3(xo, 2.8, z - side * (h - 0.08)), TownKinds.C_TAR, false)
		vb(Vector3(2.6, 0.02, h * 2.0 - 0.2), Vector3(xo, 0.045, z), C_PASS_FLOOR.lightened(0.35), false)
	vb(Vector3(0.6, 0.02, 0.4), Vector3((lo + hi) * 0.5, 0.05, z), TownKinds.C_TAR, false)
	# (the puddle in the middle is the street's reactive one, placed by TownMain: a splash, wet paw prints)

## The lock-up the dog wriggles through: boards with a gap at the foot on both
## faces, a worn patch of earth and paw marks outside each gap, and inside,
## a pile of junk across the middle so the two gaps never see each other.
func _lockup(f: Dictionary, lo: float, hi: float, h: float, ceil: float) -> void:
	var pts: PackedVector3Array = f.pts
	var xn := pts[0].x
	var xs := pts[3].x
	for side in [-1.0, 1.0]:
		var zf: float = z + side * TownData.LINE_HALF
		var xo := xn if side < 0 else xs
		part = "f0" if side < 0 else "f1"
		# the boards across the whole arch, with the gap at xo (one board hangs askew beside it)
		var w := hi - lo - 1.0
		var nb := int(w / 0.5)
		for k in nb:
			var bx := lo + 0.5 + (k + 0.5) * w / nb
			var bh := 3.6
			var by := bh * 0.5
			if absf(bx - xo) < GAP_W * 0.5 + 0.05:
				bh = 3.6 - GAP_H
				by = GAP_H + bh * 0.5
			vq(bx, by, w / nb - 0.04, bh, zf + side * 0.04, C_BOARD[k % 3])
		# (the board that hangs loose beside the hole moves: TownGapCue, with a butterfly that lives inside)
		cue_at.append([Vector3(xo, 0.0, zf), side])
		# two arches knocked into one lock-up: two rings over the boards, a pier between them
		var ar := (hi - lo) * 0.25 - 0.5
		for q in [0.25, 0.75]:
			var ax: float = lo + (hi - lo) * q
			ring(ax, 3.2, ar, ar + 0.45, zf + side * 0.03, C_RING, 8)
			half_disc(ax, 3.2, ar, zf + side * 0.02, C_BOARD[1].darkened(0.15), 8)
		vb(Vector3(0.9, H - 0.4, 0.25), Vector3((lo + hi) * 0.5, 3.6 + (H - 4.0) * 0.5, zf + side * 0.14), C_PIER, false)
		# the dark of the gap, the worn earth and paw marks outside it, a tuft of grass
		gq(xo, zf + side * 0.8, 1.6, 1.6, 0.045, C_EARTH)
		# the cue from up the pavement: a trampled track along it to the hole, a cat sitting by the hole
		# (it knows the way), a red bowl somebody fills, and a warm glow low inside (a lamp seen through it)
		gq(xo - 3.0, zf + side * 1.0, 4.4, 0.7, 0.044, C_EARTH.lightened(0.12))
		gq(xo + 3.0, zf + side * 1.1, 4.4, 0.6, 0.044, C_EARTH.lightened(0.12))
		for k in 4:
			gq(xo - 0.25 + (k % 2) * 0.5, zf + side * (0.5 + k * 0.4), 0.12, 0.16, 0.05, C_EARTH.darkened(0.4))
		var cp := Vector3(xo - 1.15, 0.05, zf + side * 0.45)
		var cc := Color(0.22, 0.2, 0.22) if side < 0 else Color(0.85, 0.55, 0.25)
		g.sphere(0.17, cp + Vector3(0, 0.17, 0), cc, Vector3(1.0, 1.3, 0.9), 6, 3, _grp(xo))
		g.sphere(0.12, cp + Vector3(0, 0.44, side * 0.04), cc, Vector3.ONE, 6, 3, _grp(xo))
		vb(Vector3(0.06, 0.09, 0.04), cp + Vector3(-0.07, 0.56, side * 0.04), cc, false, Basis(Vector3.FORWARD, 0.25))
		vb(Vector3(0.06, 0.09, 0.04), cp + Vector3(0.07, 0.56, side * 0.04), cc, false, Basis(Vector3.FORWARD, -0.25))
		vb(Vector3(0.05, 0.05, 0.42), cp + Vector3(0.18, 0.04, side * -0.05), cc.darkened(0.15), false, Basis(Vector3.UP, 0.5))
		g.cyl(0.14, 0.06, Vector3(xo - 0.45, 0.08, zf + side * 0.7), Color(0.82, 0.16, 0.14), 0.17, 8, _grp(xo))
		vb(Vector3(0.5, 0.3, 0.08), Vector3(xo, 0.42, z - side * (h - 0.05)), C_LAMP, false)
		g.sphere(0.3, Vector3(xo - 0.85, 0.12, zf + side * 0.25), C_IVY.lightened(0.2), Vector3(1, 0.6, 1), 5, 2, _grp(xo))
		part = "b"
	# inside: dim, two heaps of junk that make a chicane (solid): the west heap from the north wall, the east
	# heap from the south wall. The two holes never see each other, and the way to each hole ends in a
	# straight 5.5 m run at it (the camera has swung in behind her before she ducks under the boards).
	var mx := (xn + xs) * 0.5
	var zb := z + h
	# the west heap (from the north wall): a wardrobe on its back, crates, a pram wheel, a tarpaulin
	vb(Vector3(1.2, 1.6, GAP_HEAP), Vector3(mx - 2.0, 0.8, z - h + GAP_HEAP * 0.5), TownKinds.C_WOOD.darkened(0.2))
	vb(Vector3(0.9, 1.0, 0.9), Vector3(mx - 2.0, 2.0, z - h + 0.8), TownKinds.C_WOOD)
	g.cyl(0.55, 0.06, Vector3(mx - 1.36, 1.0, z - 1.2), TownKinds.C_TAR, -1.0, 10, _grp(mx), Basis(Vector3.BACK, PI * 0.5))
	g.sphere(0.8, Vector3(mx - 2.0, 1.75, z - 0.8), Color(0.2, 0.36, 0.6), Vector3(0.9, 0.45, 1.3), 6, 3, _grp(mx))
	# the east heap (from the south wall): the red armchair on top of crates, deckchairs, paint tins (lids on)
	vb(Vector3(1.2, 1.2, GAP_HEAP), Vector3(mx + 2.0, 0.6, zb - GAP_HEAP * 0.5), TownKinds.C_WOOD)
	vb(Vector3(1.1, 0.8, 0.9), Vector3(mx + 2.0, 1.6, zb - 0.9), Color(0.62, 0.22, 0.2))          # the armchair
	vb(Vector3(1.1, 0.5, 0.25), Vector3(mx + 2.0, 2.25, zb - 0.5), Color(0.62, 0.22, 0.2), false)
	for k in 3:
		vb(Vector3(0.06, 1.3, 0.55), Vector3(mx + 1.3, 0.65, zb - 1.0 - k * 0.5), Color(0.3, 0.5, 0.75) if k % 2 == 0 else Color(0.9, 0.85, 0.7), false, Basis(Vector3.BACK, 0.25))
	for k in 3:
		g.cyl(0.12, 0.25, Vector3(mx + 3.0 + k * 0.3, 0.13, zb - 0.3), Color(0.65, 0.65, 0.6), -1.0, 6, _grp(mx))
	# a chewed tennis ball in the dust (somebody has been through here before)
	g.sphere(0.08, Vector3(mx - 0.4, 0.1, z + 0.3), Color(0.8, 0.9, 0.2), Vector3.ONE, 6, 3, _grp(mx))
	# a dim lamp hanging from the ceiling
	vb(Vector3(0.3, 0.3, 0.3), Vector3(mx, ceil - 0.6, z + 0.6), C_LAMP.darkened(0.3), false)
