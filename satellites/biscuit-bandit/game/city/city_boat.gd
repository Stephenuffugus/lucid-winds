class_name CityBoat
extends RefCounted
## THE LITTLE FERRY's shape: a toy of a boat. A round-nosed blue hull with a white
## stripe and portholes, red below the water; a planked deck to trot round; a white
## cabin with a row of windows and a wheelhouse on its roof; a red funnel with a
## black top and a brass horn (it answers a bark); lifebuoys; tyre fenders; two
## benches on the fore deck looking out. The rail all round is the ferry's own
## (CityFerry), so the grey boat and this one stop her in the same places.
## The boat's frame: the bow is -z, the deck's top at y = P.

const C_HULL := Color(0.16, 0.34, 0.62)
const C_RED := Color(0.72, 0.18, 0.16)
const C_WHITE := Color(0.96, 0.95, 0.92)
const C_DECK := Color(0.66, 0.5, 0.34)
const C_WIN := Color(0.2, 0.3, 0.42)
const C_BRASS := Color(0.86, 0.68, 0.3)
const C_BLACK := Color(0.1, 0.1, 0.11)

## The hull's outline in plan (x, z): square stern, straight sides, a round nose.
static func outline(scale := 1.0) -> PackedVector2Array:
	var B := CityFerry.BEAM * 0.5 * scale
	var L := CityFerry.L * 0.5
	var pts := PackedVector2Array()
	pts.append(Vector2(B, L))
	pts.append(Vector2(B, -2.6))
	for k in range(1, 8):
		var a := PI * 0.5 * k / 8.0
		pts.append(Vector2(B * cos(a) * 0.9 + B * 0.1, -2.6 - (L - 2.6) * sin(a)))
	pts.append(Vector2(0.95 * scale, -L))
	pts.append(Vector2(-0.95 * scale, -L))
	for k in range(7, 0, -1):
		var a := PI * 0.5 * k / 8.0
		pts.append(Vector2(-(B * cos(a) * 0.9 + B * 0.1), -2.6 - (L - 2.6) * sin(a)))
	pts.append(Vector2(-B, -2.6))
	pts.append(Vector2(-B, L))
	return pts

## The boat far off (past 45 m): the hull with its red bottom and white stripe, the cabin, the
## wheelhouse, the funnel. About 200 triangles.
static func far_shape(g: CityGeo) -> void:
	var P := CityFerry.P
	var L := CityFerry.L * 0.5
	var o := PackedVector2Array()
	var full := outline()
	for i in full.size():
		if i % 2 == 0 or i == full.size() - 1:
			o.append(full[i])
	g.prism(o, Vector3.ZERO, -1.4 - CityFerry.RISE, -0.9 - CityFerry.RISE, C_RED, C_RED)
	g.prism(o, Vector3.ZERO, -0.9 - CityFerry.RISE, P - 0.25, C_HULL, C_HULL)
	g.prism(o, Vector3.ZERO, P - 0.25, P, C_WHITE, C_DECK)
	g.slab(Vector3(-1.7, P, -0.2), Vector3(1.7, P + 2.1, 4.6), C_WHITE)
	g.slab(Vector3(-1.72, P + 1.0, -0.2), Vector3(1.72, P + 1.6, 4.62), C_WIN)
	g.slab(Vector3(-1.2, P + 2.1, 0.9), Vector3(1.2, P + 3.5, 3.0), C_WHITE)
	g.slab(Vector3(-1.25, P + 3.5, 0.8), Vector3(1.25, P + 3.7, 3.1), C_RED)
	g.cyl(0.45, 1.8, Vector3(0, P + 2.1, 3.8), C_RED, 0.9, 8)
	g.cyl(0.42, 0.3, Vector3(0, P + 3.9, 3.8), C_BLACK, 1.0, 8)

static func shape(g: CityGeo) -> void:
	var P := CityFerry.P
	var L := CityFerry.L * 0.5
	# the hull: red below the water, blue above, a white stripe at the top, the deck
	var R := CityFerry.RISE
	g.prism(outline(0.92), Vector3.ZERO, -1.55 - R, -1.05 - R, C_RED, C_RED)
	g.prism(outline(1.0), Vector3.ZERO, -1.05 - R, P - 0.28, C_HULL, C_HULL)
	# a second white line low on the hull (the toy's look; it reads the hull's height from the quay)
	g.prism(outline(1.01), Vector3.ZERO, -0.98 - R, -0.9 - R, C_WHITE, C_WHITE)
	g.prism(outline(1.02), Vector3.ZERO, P - 0.28, P - 0.02, C_WHITE, C_DECK)
	g.prism(outline(0.97), Vector3.ZERO, P - 0.02, P, C_DECK, C_DECK)
	# portholes along both sides, tyre fenders
	for sx: float in [-1.0, 1.0]:
		for k in 5:
			g.cyl(0.16, 0.04, Vector3(sx * (CityFerry.BEAM * 0.5 + 0.01), -0.55, -1.8 + k * 1.9), C_WHITE, 1.0, 10, Basis.from_euler(Vector3(0, 0, PI * 0.5)))
			g.cyl(0.11, 0.05, Vector3(sx * (CityFerry.BEAM * 0.5 + 0.02), -0.55, -1.8 + k * 1.9), Color(0.5, 0.7, 0.85, CityGeo.A_LAMP), 1.0, 10, Basis.from_euler(Vector3(0, 0, PI * 0.5)))
		for k in 3:
			g.cyl(0.32, 0.22, Vector3(sx * (CityFerry.BEAM * 0.5 + 0.12), -0.35, -1.0 + k * 3.0), C_BLACK, 1.0, 10, Basis.from_euler(Vector3(0, 0, PI * 0.5)))
	# the cabin (z 0.8..4.4): white walls, a band of windows all round, a blue roof over-hanging
	var cz0 := 0.8
	var cz1 := 4.4
	g.slab(Vector3(-1.6, P, cz0), Vector3(1.6, P + 2.2, cz1), C_WHITE)
	g.slab(Vector3(-1.61, P + 1.05, cz0 + 0.25), Vector3(1.61, P + 1.75, cz1 - 0.25), C_WIN)
	g.slab(Vector3(-1.2, P + 1.05, cz0 - 0.01), Vector3(1.2, P + 1.75, cz1 + 0.01), C_WIN)
	for k in 4:
		var wz := cz0 + 0.55 + k * 0.82
		g.slab(Vector3(-1.62, P + 1.0, wz), Vector3(1.62, P + 1.8, wz + 0.07), C_WHITE)
	g.slab(Vector3(-0.45, P, cz0 - 0.02), Vector3(0.45, P + 1.9, cz0), Color(0.55, 0.38, 0.24))
	g.slab(Vector3(-1.85, P + 2.2, cz0 - 0.3), Vector3(1.85, P + 2.34, cz1 + 0.3), C_HULL)
	# the wheelhouse on the roof, at its front
	g.slab(Vector3(-1.1, P + 2.34, cz0 + 0.1), Vector3(1.1, P + 2.95, cz0 + 1.7), C_WHITE)
	g.slab(Vector3(-1.1, P + 3.95, cz0 + 0.1), Vector3(1.1, P + 4.2, cz0 + 1.7), C_WHITE)
	for px: float in [-1.1, 1.0]:
		g.slab(Vector3(px, P + 2.95, cz0 + 0.1), Vector3(px + 0.1, P + 3.95, cz0 + 0.2), C_WHITE)
		g.slab(Vector3(px, P + 2.95, cz0 + 1.6), Vector3(px + 0.1, P + 3.95, cz0 + 1.7), C_WHITE)
	g.slab(Vector3(-1.1, P + 2.95, cz0 + 1.6), Vector3(1.1, P + 3.95, cz0 + 1.7), C_WHITE)
	g.slab(Vector3(-1.3, P + 4.2, cz0 - 0.05), Vector3(1.3, P + 4.32, cz0 + 1.85), C_RED)
	# the skipper's wheel in the window
	g.cyl(0.32, 0.05, Vector3(0, P + 3.15, cz0 + 0.45), C_DECK.darkened(0.2), 1.0, 12, Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
	# the funnel: red, a white band, a black top; the brass horn on its front
	var fz := cz0 + 2.75
	g.cyl(0.42, 1.55, Vector3(0, P + 2.34, fz), C_RED, 0.9, 14)
	g.cyl(0.4, 0.22, Vector3(0, P + 3.1, fz), C_WHITE, 1.0, 14)
	g.cyl(0.4, 0.3, Vector3(0, P + 3.6, fz), C_BLACK, 1.02, 14)
	g.rod(Vector3(0, P + 3.3, fz - 0.4), Vector3(0, P + 3.42, fz - 0.95), 0.06, C_BRASS, 8, 2.6)
	# lifebuoys on the cabin's sides (red and white rings)
	for sx: float in [-1.0, 1.0]:
		var c := Vector3(sx * 1.66, P + 0.95, 2.6)
		for k in 12:
			var a0 := TAU * k / 12.0
			var a1 := TAU * (k + 1) / 12.0
			g.beam(c + Vector3(0, sin(a0) * 0.28, cos(a0) * 0.28), c + Vector3(0, sin(a1) * 0.28, cos(a1) * 0.28), 0.11, 0.08, C_RED if (k / 3) % 2 == 0 else C_WHITE, Vector3.RIGHT)
	# two benches on the fore deck, looking out to either side; a bell on a post
	for sx: float in [-1.0, 1.0]:
		var b := Vector3(sx * 1.55, P, -1.8)
		g.slab(b + Vector3(-0.22, 0.38, -1.0), b + Vector3(0.22, 0.43, 1.0), C_DECK.lightened(0.15))
		g.slab(b + Vector3(sx * 0.18 - 0.03, 0.43, -1.0), b + Vector3(sx * 0.18 + 0.03, 0.75, 1.0), C_DECK.lightened(0.15))
		for zz: float in [-0.9, 0.9]:
			g.slab(b + Vector3(-0.2, 0, zz - 0.03), b + Vector3(0.2, 0.42, zz + 0.03), C_WHITE)
	g.rod(Vector3(1.25, P, 0.55), Vector3(1.25, P + 1.3, 0.55), 0.04, C_BLACK, 6)
	g.cyl(0.14, 0.2, Vector3(1.25, P + 1.12, 0.55), C_BRASS, 0.55, 10)
	# the stern: a little bench across it
	g.slab(Vector3(-1.8, P + 0.42, L - 0.9), Vector3(1.8, P + 0.48, L - 0.45), C_DECK.lightened(0.1))
