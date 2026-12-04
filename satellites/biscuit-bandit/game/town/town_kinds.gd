class_name TownKinds
extends RefCounted
## ONE FUNCTION BUILDS ONE BLOCK: pieces(kind, lod, g, rng) returns a list of
## small jobs (a house, a stall, a tree row) that bake into the street lane's
## StreetGeo (here TownGeo). The streamer runs a few jobs a frame, so no frame
## pays for a whole block. Block-local metres: x -26..26, z -18..18.
## lod: WHOLE (everything, colliders), SHELL (walls, roofs, the big colours, no
## colliders, no small things), FAR (one box and one roof per mass, for the skyline).
## Each kind reads from behind a dog by its roofs and colours:
##   homes   pastel terraces, red tile gables, chimneys, front gardens
##   shops   tall cream fronts, flat dark roofs, striped awnings
##   market  a warm stone square, red and yellow striped stalls, the clock tower
##   park    green, round trees, a pond, a bandstand
##   harbour big teal and blue sheds, the quay, boats
##   lanes   dark brick workshops, black flat garage roofs, cobbles

const WHOLE := 0
const SHELL := 1
const FAR := 2
const HX := 26.0
const ROOF_TOP := 2.95         # the garage roofs in the lanes: the second height
const HZ := 18.0

## The seaside terrace run, in rainbow order: each street of houses walks along it
## from its own start (the block's seed), so every terrace is a run of colours.
const HOME_WALLS := [Color(0.9, 0.55, 0.58), Color(0.95, 0.66, 0.44), Color(0.95, 0.83, 0.46), Color(0.56, 0.78, 0.58),
	Color(0.52, 0.7, 0.9), Color(0.74, 0.6, 0.86)]
const BUNTING := [Color(0.9, 0.22, 0.22), Color(0.98, 0.8, 0.2), Color(0.2, 0.5, 0.85), Color(0.98, 0.98, 0.95), Color(0.25, 0.65, 0.35)]
const C_MARKET := Color(0.47, 0.43, 0.4)       # mid stone: the cream paving glared in full sun
const HOME_ROOFS := [Color(0.66, 0.3, 0.22), Color(0.58, 0.25, 0.19), Color(0.7, 0.36, 0.24)]
const DOORS := [Color(0.75, 0.2, 0.2), Color(0.2, 0.35, 0.68), Color(0.82, 0.6, 0.16), Color(0.2, 0.5, 0.36)]   # the yellow glared flat in full sun
const SHOP_WALLS := [Color(0.88, 0.84, 0.74), Color(0.86, 0.74, 0.54), Color(0.66, 0.78, 0.84), Color(0.88, 0.7, 0.68)]   # toned down: the near-white fronts glared
const AWNINGS := [Color(0.12, 0.55, 0.56), Color(0.95, 0.72, 0.16), Color(0.82, 0.2, 0.2), Color(0.2, 0.3, 0.62)]
const C_FLAT := Color(0.28, 0.28, 0.31)
const C_GLASS := Color(0.26, 0.36, 0.48)
const C_GRASS := Color(0.3, 0.47, 0.22)
const C_HEDGE := Color(0.22, 0.4, 0.22)
const C_TREE := [Color(0.22, 0.42, 0.2), Color(0.3, 0.5, 0.22), Color(0.36, 0.52, 0.2)]
const C_TRUNK := Color(0.42, 0.3, 0.2)
const C_WOOD := Color(0.6, 0.44, 0.29)
const C_PAVE := Color(0.78, 0.7, 0.57)
const C_GRAVEL := Color(0.6, 0.56, 0.5)
const C_QUAY := Color(0.48, 0.47, 0.46)           # the quay: the paler stone glared in full sun
const C_COBBLE := Color(0.42, 0.4, 0.38)
const C_BRICK := Color(0.5, 0.28, 0.22)
const C_SLATE := Color(0.32, 0.31, 0.37)
const C_TAR := Color(0.15, 0.15, 0.17)
const C_SHED := [Color(0.5, 0.62, 0.66), Color(0.62, 0.66, 0.6), Color(0.7, 0.62, 0.5)]
const C_SHED_ROOF := [Color(0.18, 0.46, 0.48), Color(0.22, 0.34, 0.54)]
const C_WATER := Color(0.2, 0.4, 0.52)
const C_WHITE := Color(0.95, 0.94, 0.9)

static func pieces(kind: String, lod: int, g: TownGeo, rng: RandomNumberGenerator) -> Array:
	g.solid_ok = lod == WHOLE
	match kind:
		"homes": return _homes(lod, g, rng)
		"shops": return _shops(lod, g, rng)
		"market": return _market(lod, g, rng)
		"park": return _park(lod, g, rng)
		"harbour": return _harbour(lod, g, rng)
		"lanes": return _lanes(lod, g, rng)
	return []

## Where whole blocks put the street lane's bins (block-local, on the pavement).
static func bin_spots(kind: String) -> Array:
	match kind:
		"homes": return [Vector3(-14.6, 0, -16.4), Vector3(9.4, 0, 16.4)]
		"lanes": return [Vector3(-6.0, 0, -0.8), Vector3(7.5, 0, 0.9)]
		"shops": return [Vector3(-25.2, 0, -2.0)]
	return []

# ---------------------------------------------------------------- shared shapes
static func _patch(g: TownGeo, x0: float, x1: float, z0: float, z1: float, col: Color, y := 0.05) -> void:
	g.box(Vector3(x1 - x0, 0.02, z1 - z0), Vector3((x0 + x1) * 0.5, y - 0.01, (z0 + z1) * 0.5), col, false, Basis(), "ground")

## A house: front on the plane z = zf facing `face` (-1 north, +1 south).
static func _house(g: TownGeo, lod: int, xm: float, w: float, zf: float, face: float, depth: float, h: float,
		wall: Color, roof: Color, door: Color, roof_h := 2.6, flat := false, bare := false) -> void:
	var zc := zf - face * depth * 0.5
	if lod == FAR:
		g.box(Vector3(w - 0.4, h - 0.3, depth - 0.4), Vector3(xm, (h - 0.3) * 0.5, zc), wall, false)
		if not flat:
			g.roof(w - 0.6, depth - 0.6, roof_h * 0.85, Vector3(xm, h - 0.3, zc), roof, Basis(), 0.0)
		else:
			g.box(Vector3(w - 0.3, 0.3, depth - 0.3), Vector3(xm, h - 0.2, zc), roof, false)
		return
	g.box(Vector3(w, h, depth), Vector3(xm, h * 0.5, zc), wall, lod == WHOLE)
	if flat:
		g.box(Vector3(w + 0.1, 0.35, depth + 0.1), Vector3(xm, h + 0.17, zc), roof, false)
	else:
		g.roof(w, depth, roof_h, Vector3(xm, h, zc), roof)
	if lod != WHOLE or bare:
		return
	var zw := zf + face * 0.05
	g.box(Vector3(1.1, 2.1, 0.1), Vector3(xm - w * 0.22, 1.05, zw), door, false)
	g.box(Vector3(1.4, 1.2, 0.08), Vector3(xm + w * 0.18, 1.5, zw), C_GLASS, false)
	if h > 4.5:
		for sx in [-0.24, 0.2]:
			g.box(Vector3(1.2, 1.2, 0.08), Vector3(xm + w * sx, h - 2.2, zw), C_GLASS, false)
	if not flat:
		g.box(Vector3(0.7, 1.4, 0.7), Vector3(xm + w * 0.3, h + roof_h * 0.7, zc + face * 0.6), C_BRICK, false)

# ---------------------------------------------------------------- homes
static func _homes(lod: int, g: TownGeo, rng: RandomNumberGenerator) -> Array:
	var out := []
	var cols := []
	for side in 2:
		var start := rng.randi() % HOME_WALLS.size()
		var step := 1 if rng.randf() < 0.5 else HOME_WALLS.size() - 1
		for k in 6:
			cols.append([HOME_WALLS[(start + step * k) % HOME_WALLS.size()], HOME_ROOFS[rng.randi() % HOME_ROOFS.size()], DOORS[rng.randi() % DOORS.size()]])
	if lod == FAR:
		# one terrace box and one long roof a side (the colours of the first house)
		out.append(func():
			for face in [-1.0, 1.0]:
				var c: Array = cols[6 if face > 0 else 0]
				_house(g, lod, 0.0, 48.0, face * 12.5, face, 8.0, 6.4, c[0], c[1], c[2]))
		return out
	out.append(func():
		_patch(g, -24, 24, -4.5, 4.5, C_GRASS.darkened(0.08))
		_patch(g, -24, 24, -15.5, -12.5, C_GRASS)
		_patch(g, -24, 24, 12.5, 15.5, C_GRASS))
	for face in [-1.0, 1.0]:
		for k in 6:
			var c: Array = cols[k + (6 if face > 0 else 0)]
			var xm := -20.0 + k * 8.0
			out.append(func():
				_house(g, lod, xm, 8.0, face * 12.5, face, 8.0, 6.4, c[0], c[1], c[2])
				if lod == WHOLE:
					# the front garden: low wall with a gap at the gate, a path
					var zw: float = face * 15.5
					var gx := xm - 8.0 * 0.22
					g.box(Vector3(gx - 0.7 - (xm - 4.0), 0.6, 0.3), Vector3(((xm - 4.0) + gx - 0.7) * 0.5, 0.3, zw), C_BRICK, true)
					g.box(Vector3((xm + 4.0) - (gx + 0.7), 0.6, 0.3), Vector3(((xm + 4.0) + gx + 0.7) * 0.5, 0.3, zw), C_BRICK, true)
					g.box(Vector3(1.1, 0.02, 3.0), Vector3(gx, 0.06, face * 14.0), C_GRAVEL, false, Basis(), "ground")
					# the back garden fence and one tree in some
					g.box(Vector3(0.08, 1.1, 4.4), Vector3(xm - 4.0, 0.55, face * 2.25), C_WOOD, true)
					# the end walls of a terrace get windows (a blank wall filled a quarter of the first picture)
					if k == 0 or k == 5:
						var sx := -1.0 if k == 0 else 1.0
						var zc: float = face * 12.5 - face * 4.0
						for wy in [1.5, 4.3]:
							for wz in [-1.6, 1.6]:
								g.box(Vector3(0.08, 1.1, 1.0), Vector3(xm + sx * 4.04, wy, zc + wz), C_GLASS, false)
					if (k + int(face)) % 3 == 0:
						g.cyl(0.18, 2.0, Vector3(xm, 1.0, face * 2.4), C_TRUNK, -1.0, 6)
						g.sphere(1.6, Vector3(xm, 3.0, face * 2.4), C_TREE[k % 3], Vector3.ONE, 8, 4))
	if lod == WHOLE:
		out.append(func(): g.box(Vector3(48, 1.1, 0.08), Vector3(0, 0.55, 0), C_WOOD, true))
		# bunting along both terraces, looped from gutter to gutter: one flag a triangle
		out.append(func():
			for face in [-1.0, 1.0]:
				var z: float = face * 12.85
				for k in 6:
					var x0 := -24.0 + k * 8.0
					var nf := 13
					for f in nf:
						var t0 := (f + 0.15) / nf
						var t1 := (f + 0.85) / nf
						var y0 := 6.05 - 1.1 * 4.0 * t0 * (1.0 - t0)
						var y1 := 6.05 - 1.1 * 4.0 * t1 * (1.0 - t1)
						var xa := x0 + t0 * 8.0
						var xb := x0 + t1 * 8.0
						var col: Color = BUNTING[(f + k) % BUNTING.size()]
						g.tri(Vector3(xa, y0, z), Vector3(xb, y1, z), Vector3((xa + xb) * 0.5, (y0 + y1) * 0.5 - 0.42, z + face * 0.02), col)
					g.box(Vector3(8.0, 0.02, 0.02), Vector3(x0 + 4.0, 5.8, z), Color(0.92, 0.9, 0.85), false))
	return out

# ---------------------------------------------------------------- shops
static func _shops(lod: int, g: TownGeo, rng: RandomNumberGenerator) -> Array:
	var out := []
	var cols := []
	for k in 12:
		cols.append([SHOP_WALLS[rng.randi() % SHOP_WALLS.size()], AWNINGS[rng.randi() % AWNINGS.size()], 9.5 + float(rng.randi() % 3) * 1.2])
	if lod == FAR:
		out.append(func():
			for face in [-1.0, 1.0]:
				var c: Array = cols[6 if face > 0 else 0]
				_house(g, lod, 0.0, 48.0, face * 15.5, face, 11.0, 10.0, c[0], C_FLAT, DOORS[0], 0.0, true))
		return out
	for face in [-1.0, 1.0]:
		for k in 6:
			var c: Array = cols[k + (6 if face > 0 else 0)]
			var xm := -20.0 + k * 8.0
			out.append(func():
				var zf: float = face * 15.5
				var h: float = c[2]
				_house(g, lod, xm, 8.0, zf, face, 11.0, h, c[0], C_FLAT, DOORS[k % 4], 0.0, true)
				if lod == FAR:
					return
				# the awning: the colour a dog sees first (striped when whole)
				var tilt := Basis(Vector3.RIGHT, face * 0.35)
				if lod == SHELL:
					g.box(Vector3(7.0, 0.12, 1.8), Vector3(xm, 3.0, zf + face * 0.85), c[1], false, tilt)
				else:
					for s in 7:
						g.box(Vector3(1.0, 0.12, 1.8), Vector3(xm - 3.0 + s, 3.0, zf + face * 0.85), c[1] if s % 2 == 0 else C_WHITE, false, tilt)
					g.box(Vector3(6.0, 2.3, 0.1), Vector3(xm, 1.35, zf + face * 0.06), C_GLASS, false)
					g.box(Vector3(7.4, 0.7, 0.15), Vector3(xm, 3.9, zf + face * 0.08), c[1].darkened(0.2), false)
					g.box(Vector3(8.0, 0.6, 0.25), Vector3(xm, h + 0.3, zf - face * 0.1), c[0].darkened(0.1), false)
					for fl in 2:
						for wx in [-2.6, 0.0, 2.6]:
							g.box(Vector3(1.2, 1.5, 0.08), Vector3(xm + wx, 5.6 + fl * 2.6, zf + face * 0.05), C_GLASS, false))
	if lod == WHOLE:
		out.append(func():
			_patch(g, -24, 24, -4.5, 4.5, C_COBBLE)
			for k in 5:
				g.box(Vector3(0.9, 0.7, 0.6), Vector3(-18.0 + k * 9.0, 0.35, -3.6 + (k % 2) * 7.2), C_WOOD, true))
	return out

# ---------------------------------------------------------------- market square (the clock tower is the town's, drawn always)
static func _market(lod: int, g: TownGeo, rng: RandomNumberGenerator) -> Array:
	var out := []
	out.append(func():
		_patch(g, -26, 26, -18, 18, C_MARKET)
		if lod != FAR:
			for k in 6:
				_patch(g, -26, 26, -14.0 + k * 6.0, -13.6 + k * 6.0, C_MARKET.lightened(0.12), 0.06)
				_patch(g, -22.6 + k * 9.0, -22.2 + k * 9.0, -18, 18, C_MARKET.lightened(0.12), 0.061))
	# two corner cafes with tile roofs
	for sx in [-1.0, 1.0]:
		out.append(func():
			_house(g, lod, sx * 19.0, 12.0, -8.0, 1.0, 10.0, 7.0, HOME_WALLS[1 if sx < 0 else 4], HOME_ROOFS[0], DOORS[1], 3.0))
	if lod == FAR:
		return out
	# stalls in a ring round the tower: red and yellow stripes
	for k in 8:
		var a := k * TAU / 8.0 + 0.3
		var p := Vector3(cos(a) * 11.0, 0, sin(a) * 9.0 + 3.0)
		var col: Color = AWNINGS[2] if k % 2 == 0 else AWNINGS[1]
		out.append(func():
			var rot := Basis(Vector3.UP, -a)
			if lod == WHOLE:
				g.box(Vector3(2.6, 0.9, 1.2), p + Vector3(0, 0.45, 0), C_WOOD, true, rot)
				for cx in [-1.2, 1.2]:
					for cz in [-0.6, 0.6]:
						g.box(Vector3(0.08, 2.4, 0.08), p + rot * Vector3(cx, 1.2, cz), C_WOOD.darkened(0.3), false)
				for s in 4:
					g.box(Vector3(0.75, 0.1, 1.8), p + rot * Vector3(-1.125 + s * 0.75, 2.45, 0), col if s % 2 == 0 else C_WHITE, false, rot)
				g.sphere(0.25, p + Vector3(0, 1.05, 0), AWNINGS[(k + 1) % 4], Vector3(2.4, 0.5, 1.0), 6, 3)
			else:
				g.box(Vector3(3.0, 0.1, 1.8), p + Vector3(0, 2.45, 0), col, false, rot)
				g.box(Vector3(2.6, 0.9, 1.2), p + Vector3(0, 0.45, 0), C_WOOD, false, rot))
	if lod == WHOLE:
		out.append(func():
			for k in 6:
				var x := -20.0 + k * 8.0
				g.cyl(0.08, 4.0, Vector3(x, 2.0, 16.6), C_SLATE, -1.0, 6)
				g.sphere(0.25, Vector3(x, 4.1, 16.6), Color(1.0, 0.95, 0.7), Vector3.ONE, 6, 3)
			g.box(Vector3(2.0, 0.5, 0.5), Vector3(-6, 0.25, 14.0), C_WOOD, true)
			g.box(Vector3(2.0, 0.5, 0.5), Vector3(6, 0.25, 14.0), C_WOOD, true))
	return out

# ---------------------------------------------------------------- park
static func _park(lod: int, g: TownGeo, rng: RandomNumberGenerator) -> Array:
	var out := []
	var trees := []
	for k in 14:
		var p := Vector3(rng.randf_range(-23, 23), 0, rng.randf_range(-15, 15))
		if absf(p.x) < 2.5:
			p.x += 5.0 * signf(p.x + 0.01)
		if absf(p.z) < 2.5:
			p.z += 5.0 * signf(p.z + 0.01)
		if p.x > 6 and p.z > 3 and p.x < 20 and p.z < 13:
			p.x -= 12.0
		trees.append([p, rng.randf_range(2.0, 3.0), C_TREE[k % 3]])
	out.append(func():
		_patch(g, -25, 25, -17, 17, C_GRASS)
		if lod != FAR:
			_patch(g, -25, 25, -1.0, 1.0, C_GRAVEL, 0.06)
			_patch(g, -1.0, 1.0, -17, 17, C_GRAVEL, 0.06)
			_patch(g, 7, 19, 4, 12, C_WATER, 0.065))
	out.append(func():
		for t in trees:
			var p: Vector3 = t[0]
			var r: float = t[1]
			if lod == FAR:
				if trees.find(t) % 3 == 0:
					g.sphere(r * 1.3, p + Vector3(0, r + 1.4, 0), t[2], Vector3.ONE, 6, 3)
				continue
			g.cyl(0.25, 2.2, p + Vector3(0, 1.1, 0), C_TRUNK, -1.0, 6)
			g.sphere(r, p + Vector3(0, r + 1.5, 0), t[2], Vector3(1, 0.9, 1), 10 if lod == WHOLE else 7, 5 if lod == WHOLE else 3)
			if lod == WHOLE:
				g.collide(Vector3(0.5, 2.0, 0.5), Transform3D(Basis(), p + Vector3(0, 1.0, 0))))
	if lod == FAR:
		return out
	out.append(func():
		# a low hedge round the park with a gap at each path end
		for s in [-1.0, 1.0]:
			g.box(Vector3(22.5, 1.0, 0.8), Vector3(s * 13.75, 0.5, -17.0), C_HEDGE, lod == WHOLE)
			g.box(Vector3(22.5, 1.0, 0.8), Vector3(s * 13.75, 0.5, 17.0), C_HEDGE, lod == WHOLE)
			g.box(Vector3(0.8, 1.0, 15.0), Vector3(-25.0, 0.5, s * 9.5), C_HEDGE, lod == WHOLE)
			g.box(Vector3(0.8, 1.0, 15.0), Vector3(25.0, 0.5, s * 9.5), C_HEDGE, lod == WHOLE)
		# the bandstand
		g.cyl(3.2, 0.6, Vector3(-12, 0.3, -8), C_WHITE, -1.0, 10 if lod == WHOLE else 8)
		g.cyl(3.6, 1.6, Vector3(-12, 4.4, -8), Color(0.2, 0.45, 0.42), 0.2, 10 if lod == WHOLE else 8)
		if lod == WHOLE:
			g.collide(Vector3(6.0, 0.6, 6.0), Transform3D(Basis(), Vector3(-12, 0.3, -8)))
			for k in 6:
				var a := k * TAU / 6.0
				g.cyl(0.1, 3.0, Vector3(-12 + cos(a) * 3.0, 2.1, -8 + sin(a) * 3.0), C_WHITE, -1.0, 6)
			g.box(Vector3(2.0, 0.5, 0.5), Vector3(3.5, 0.25, -6.0), C_WOOD, true)
			g.box(Vector3(12.4, 0.3, 0.3), Vector3(13, 0.15, 3.8), C_QUAY, false)
			g.box(Vector3(12.4, 0.3, 0.3), Vector3(13, 0.15, 12.2), C_QUAY, false))
	return out

# ---------------------------------------------------------------- harbour front (the sea is south of it)
static func _harbour(lod: int, g: TownGeo, rng: RandomNumberGenerator) -> Array:
	var out := []
	out.append(func(): _patch(g, -26, 26, -18, 18, C_QUAY))
	var sheds := [[-14.0, 18.0, 12.0, 7.5], [8.0, 16.0, 12.0, 6.5], [21.0, 8.0, 9.0, 5.0]]
	for k in sheds.size():
		var s: Array = sheds[k]
		out.append(func():
			_house(g, lod, s[0], s[1], -14.0, -1.0, s[2], s[3], C_SHED[k % 3], C_SHED_ROOF[k % 2], C_SHED_ROOF[(k + 1) % 2], 3.0)
			if lod == WHOLE:
				g.box(Vector3(s[1] * 0.4, 4.0, 0.1), Vector3(s[0], 2.0, -14.06), C_SHED_ROOF[(k + 1) % 2].darkened(0.2), false))
	# boats on the water beyond the quay road (the quay edge is the town's)
	var boats := []
	for k in 3:
		boats.append([Vector3(-16.0 + k * 15.0 + rng.randf_range(-3, 3), -1.0, 31.0 + rng.randf_range(-1.5, 1.5)), [AWNINGS[2], AWNINGS[3], C_WHITE][k]])
	out.append(func():
		for b in boats:
			var p: Vector3 = b[0]
			g.box(Vector3(6.0, 1.2, 2.2), p + Vector3(0, 0.4, 0), b[1], false)
			if lod != FAR:
				g.box(Vector3(2.0, 1.4, 1.6), p + Vector3(-0.8, 1.7, 0), C_WHITE, false)
				g.cyl(0.07, 5.0, p + Vector3(1.0, 3.4, 0), C_WOOD, -1.0, 6))
	if lod == WHOLE:
		out.append(func():
			for k in 5:
				g.cyl(0.25, 0.7, Vector3(-22.0 + k * 11.0, 0.35, 17.2), C_TAR, 0.18, 8)
			g.box(Vector3(3.0, 0.9, 2.0), Vector3(14.0, 0.45, 6.0), AWNINGS[0], true))
	return out

# ---------------------------------------------------------------- back lanes
static func _lanes(lod: int, g: TownGeo, rng: RandomNumberGenerator) -> Array:
	var out := []
	out.append(func():
		_patch(g, -26, 26, -1.6, 1.6, C_COBBLE.darkened(0.25))     # the lane: darker, a place to hide
		if lod != FAR:
			_patch(g, -24, 24, -6.5, -1.6, C_COBBLE.lightened(0.1))
			_patch(g, -24, 24, 7.8, 15.5, C_GRASS.darkened(0.15)))
	# workshops along the north pavement: dark brick, slate roofs
	for k in 4:
		var xm := -18.0 + k * 12.0
		var h := 5.0 + float(rng.randi() % 2)
		out.append(func(): _house(g, lod, xm, 12.0, -15.5, -1.0, 9.0, h, C_BRICK.lightened(0.05 * (k % 2)), C_SLATE, DOORS[k % 4], 2.0))
	# garages facing the lane from the south: black flat roofs, coloured doors.
	# A SECOND HEIGHT: a ramp in the yard behind them climbs onto the roofs, a 45 m run.
	out.append(func():
		for k in 8:
			var xm := -21.0 + k * 6.0
			_house(g, lod, xm, 5.6, 2.2, -1.0, 5.6, 2.6, Color(0.6, 0.58, 0.54), C_TAR, DOORS[k % 4], 0.0, true, true)
			if lod == WHOLE:
				g.box(Vector3(4.0, 2.0, 0.08), Vector3(xm, 1.0, 2.15), DOORS[(k + 2) % 4], false)
				g.collide(Vector3(6.0, 0.35, 5.8), Transform3D(Basis(), Vector3(xm, ROOF_TOP - 0.05 - 0.175, 5.0)))
		if lod != FAR:
			g.slope(Vector3(-9.0, 0.05, 14.0), Vector3(-9.0, ROOF_TOP, 7.8), 2.4, C_WOOD, 0.25, "build")
			if lod == WHOLE:
				for sz in [-1.0, 1.0]:
					g.box(Vector3(0.08, 0.9, 6.4), Vector3(-9.0 + sz * 1.25, ROOF_TOP * 0.5 + 0.5, 10.9), C_WOOD.darkened(0.3), false, Basis(Vector3.RIGHT, -atan2(ROOF_TOP, 6.2))))
	if lod == FAR:
		return out
	out.append(func():
		# a brick wall along the south pavement with a gate, sheds in the yards
		g.box(Vector3(20.0, 1.8, 0.3), Vector3(-14.0, 0.9, 15.5), C_BRICK, lod == WHOLE)
		g.box(Vector3(20.0, 1.8, 0.3), Vector3(14.0, 0.9, 15.5), C_BRICK, lod == WHOLE)
		for k in 3:
			g.box(Vector3(3.0, 2.2, 2.4), Vector3(-16.0 + k * 14.0, 1.1, 12.0), C_WOOD.darkened(0.1 * k), lod == WHOLE)
			g.roof(3.0, 2.4, 0.7, Vector3(-16.0 + k * 14.0, 2.2, 12.0), C_TAR)
		if lod == WHOLE:
			for k in 6:
				g.cyl(0.05, 2.2, Vector3(-20.0 + k * 8.0, 1.1, -1.9), C_SLATE, -1.0, 5))
	return out
