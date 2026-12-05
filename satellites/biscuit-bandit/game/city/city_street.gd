class_name CityStreet
extends RefCounted
## THE FIRST CITY CHUNK: a street of big buildings, about Home's size (95 by 56 m).
## The wide street (the avenue) runs west to east and opens at its east end onto
## the quay and the water; the cross street runs north to south. Four corners of
## buildings from six to thirty floors. The first three metres above the pavement
## carry the detail (shop windows with things in them, doors, steps, awnings,
## bins, hydrants, a news stand, benches, a hot food cart, planters, railings, a
## revolving door); above that the buildings are honest simple shapes with windows
## as a pattern (CityGeo's shader), ledges and a few signs.
## No real building, shop, brand, street name or flag: every sign is a picture.
## x east, z south; the pavement is 0.12 above the road (the street lane's PAV).

const PAV := 0.12
const GF := 4.5                  # the ground floor (shops), then a floor every 3.2 m
const FL := 3.2
const X0 := -47.5
const X1 := 47.5
const Z0 := -28.0
const Z1 := 28.0
const AV := 6.0                  # the avenue's road: z -6..6
const AV_P := 11.0               # its pavements to z -11 and 11
const CX := Vector2(-18.0, -10.0)    # the cross street's road
const CX_P := Vector2(-22.0, -6.0)   # and its pavements
const QX := 35.0                 # the quay from here to the water's edge (X1)
const WATER_Y := -1.2
const BERTH := Vector2(-3.0, 3.0)    # the gap in the quay's railing where the ferry lies (z)
const STEPS_Z := Vector2(7.0, 9.4)   # the steps down to the water (behind a chain)

# the tower she goes into and up
const TOWER := Rect2(8.0, -28.0, 27.0, 17.0)
const TOWER_FLOORS := 30
const TOP := Rect2(11.0, -25.0, 21.0, 11.0)      # the top tier (the roof garden): the tower grown in by 3 m
const LOBBY := Rect2(10.0, -21.6, 23.0, 10.2)     # inside: x 10..33, z -21.6..-11.4
const LIFT := Rect2(19.9, -24.6, 3.2, 3.0)        # the lift car's inside (its doors face south, at z = -21.6)
const LOBBY_H := 5.2
const SIDE_DOOR := Vector2(26.0, 27.8)            # held open (x)
const REVOLVE := Vector3(21.5, PAV, -11.0)

## The roof garden's floor: the top of the tower's last ledge.
static func roof_y() -> float:
	return GF + FL * (TOWER_FLOORS - 1) + 0.45

const C_ROAD := Color(0.24, 0.25, 0.28)
const C_PAV := Color(0.5, 0.49, 0.47)
const C_PAV2 := Color(0.45, 0.44, 0.43)
const C_KERB := Color(0.64, 0.63, 0.6)
const C_LINE := Color(0.92, 0.9, 0.82)
const C_STONE := Color(0.74, 0.68, 0.58)
const C_BRICK := Color(0.6, 0.33, 0.26)
const C_DARK := Color(0.16, 0.17, 0.19)
const C_METAL := Color(0.28, 0.3, 0.32)
const C_GREEN := Color(0.18, 0.36, 0.26)
const C_WOOD := Color(0.55, 0.38, 0.24)
const C_SOIL := Color(0.3, 0.22, 0.15)
const C_LEAF := Color(0.3, 0.5, 0.24)
const C_LEAF2 := Color(0.38, 0.58, 0.28)
const C_GOLD := Color(0.86, 0.68, 0.3)
const C_QUAY := Color(0.44, 0.41, 0.38)

## The buildings: footprint, floors, the wall's colour and window code, the base's colour,
## setbacks [floor, inset], what stands on the roof, and which faces have shops.
## (Faces: "s" faces +z, "n" faces -z, "e" faces +x, "w" faces -x.)
const BUILDINGS := [
	{"id": "nw1", "r": Rect2(-47.5, -28.0, 12.5, 17.0), "fl": 8, "col": Color(0.62, 0.34, 0.27, 0.8), "base": Color(0.42, 0.24, 0.2), "tiers": [], "roof": "water_tower", "shops": {"s": ["bakery", "flowers"]}},
	{"id": "nw2", "r": Rect2(-35.0, -28.0, 13.0, 17.0), "fl": 14, "col": Color(0.78, 0.72, 0.6, 0.9), "base": Color(0.55, 0.5, 0.42), "tiers": [[10, 2.0]], "roof": "box", "shops": {"s": ["books", "hats"], "e": ["door"]}},
	{"id": "sw1", "r": Rect2(-47.5, 11.0, 14.5, 17.0), "fl": 6, "col": Color(0.86, 0.78, 0.6, 0.8), "base": Color(0.34, 0.42, 0.5), "tiers": [], "roof": "water_tower", "shops": {"n": ["grocer", "toys"]}, "escape": "e"},
	{"id": "sw2", "r": Rect2(-33.0, 11.0, 11.0, 17.0), "fl": 18, "col": Color(0.42, 0.55, 0.66, 0.7), "base": Color(0.3, 0.32, 0.36), "tiers": [[14, 1.5]], "roof": "mast", "shops": {"n": ["shoes"], "e": ["door"]}},
	{"id": "ne1", "r": Rect2(-6.0, -28.0, 14.0, 17.0), "fl": 10, "col": Color(0.55, 0.36, 0.3, 0.8), "base": Color(0.24, 0.32, 0.28), "tiers": [], "roof": "water_tower", "shops": {"s": ["pets", "cafe"], "w": ["door"]}},
	{"id": "tower", "r": Rect2(8.0, -28.0, 27.0, 17.0), "fl": 30, "col": Color(0.72, 0.66, 0.58, 0.9), "base": Color(0.68, 0.62, 0.52), "tiers": [[8, 1.5], [23, 3.0]], "roof": "garden", "shops": {"e": ["sweets"]}},
	{"id": "se1", "r": Rect2(-6.0, 11.0, 18.0, 17.0), "fl": 24, "col": Color(0.7, 0.66, 0.6, 0.9), "base": Color(0.36, 0.3, 0.28), "tiers": [[16, 2.0], [20, 4.0]], "roof": "mast", "shops": {"n": ["sweets", "books", "flowers"], "w": ["door"]}},
	{"id": "se2", "r": Rect2(12.0, 11.0, 23.0, 17.0), "fl": 12, "col": Color(0.66, 0.5, 0.38, 0.8), "base": Color(0.5, 0.2, 0.18), "tiers": [], "roof": "water_tower", "shops": {"n": ["cafe", "bakery", "toys"], "e": ["cafe"]}},
]

## Every job of the chunk, in the order a player needs them: the ground under her first.
static func plan(ch: CityChunk, host: Node3D) -> Array:
	var g: CityGeo = ch.geo
	var jobs: Array = []
	jobs.append(func(): _ground(ch, g))
	jobs.append(func(): _ground_marks(ch, g))
	jobs.append(func(): g.finish("ground", ch.root, false))
	for b in BUILDINGS:
		jobs.append(func(): _base(ch, g, b))
		for side in (b.shops as Dictionary):
			var kinds: Array = b.shops[side]
			for k in kinds.size():
				jobs.append(func(): _shop_front(ch, g, b, side, k, kinds[k]))
		jobs.append(func(): _upper(ch, g, b))
	jobs.append(func(): _lobby(ch, g))
	jobs.append(func(): _lobby_inside(ch, g))
	jobs.append(func(): _quay(ch, g))
	jobs.append(func(): _furniture(ch, g, 0))
	jobs.append(func(): _furniture(ch, g, 3))
	jobs.append(func(): _furniture(ch, g, 1))
	jobs.append(func(): _furniture(ch, g, 2))
	jobs.append(func(): _cars(ch, g))
	jobs.append(func(): _edges(ch, g))
	# one job a mesh, for every piece that was filled (known only now)
	jobs.append(func():
		g.end()
		for k in g.parts.keys():
			var grp: String = str(k).split("|")[0]
			# (the quay's railings, gates and lamps are thin things: not drawn past 55 m, from the avenue's far end)
			ch.jobs.append(func(): g.finish(k, ch.root, grp == "build", DETAIL_FAR if grp == "detail" else (55.0 if str(k) == "build|q" else 0.0))))
	jobs.append(func(): host.call("street_movers", ch))
	return jobs

## Which piece a point belongs to: 12 m along the avenue, its north or south side. Each piece is one
## mesh a group, so a view draws only the pieces in front of it, and a piece's draw distance is judged
## from its own middle (the small things are not drawn past DETAIL_FAR).
const CELL := 12.0
const DETAIL_FAR := 14.0
static func _k(group: String, x: float, z := 0.0) -> String:
	return "%s|%d|%s" % [group, floori((x + 0.01) / CELL), "n" if z < 0.0 else "s"]

# ---------------------------------------------------------------- the ground
static func _ground(ch: CityChunk, g: CityGeo) -> void:
	g.begin("ground")
	# the road (the avenue and the cross street), the pavements, the kerbs
	g.slab(Vector3(X0, -0.3, -AV), Vector3(QX, 0.0, AV), C_ROAD)
	g.slab(Vector3(CX.x, -0.3, Z0), Vector3(CX.y, 0.0, Z1), C_ROAD)
	ch.solid(Vector3(QX - X0, 0.6, AV * 2.0), Vector3((X0 + QX) * 0.5, -0.3, 0))
	ch.solid(Vector3(CX.y - CX.x, 0.6, Z1 - Z0), Vector3((CX.x + CX.y) * 0.5, -0.3, 0))
	for r in [Rect2(X0, -AV_P, CX.x - X0, AV_P - AV), Rect2(CX.y, -AV_P, QX - CX.y, AV_P - AV), Rect2(X0, AV, CX.x - X0, AV_P - AV), Rect2(CX.y, AV, QX - CX.y, AV_P - AV),
			Rect2(CX_P.x, Z0, CX.x - CX_P.x, -AV_P - Z0), Rect2(CX_P.x, AV_P, CX.x - CX_P.x, Z1 - AV_P), Rect2(CX.y, Z0, CX_P.y - CX.y, -AV_P - Z0), Rect2(CX.y, AV_P, CX_P.y - CX.y, Z1 - AV_P),
			Rect2(QX, Z0, X1 - QX, Z1 - Z0)]:
		var rr: Rect2 = r
		var col := C_QUAY if rr.position.x >= QX else C_PAV
		g.slab(Vector3(rr.position.x, -0.3, rr.position.y), Vector3(rr.end.x, PAV, rr.end.y), col)
		ch.solid(Vector3(rr.size.x, 0.42, rr.size.y), Vector3(rr.get_center().x, PAV - 0.21, rr.get_center().y))
	# kerb stones (a paler line along every road edge)
	for z: float in [-AV, AV]:
		g.slab(Vector3(X0, 0.0, z - 0.15), Vector3(CX.x, PAV + 0.005, z + 0.15), C_KERB)
		g.slab(Vector3(CX.y, 0.0, z - 0.15), Vector3(QX, PAV + 0.005, z + 0.15), C_KERB)
	for x: float in [CX.x, CX.y]:
		g.slab(Vector3(x - 0.15, 0.0, Z0), Vector3(x + 0.15, PAV + 0.005, -AV), C_KERB)
		g.slab(Vector3(x - 0.15, 0.0, AV), Vector3(x + 0.15, PAV + 0.005, Z1), C_KERB)
	g.slab(Vector3(QX - 0.15, 0.0, -AV), Vector3(QX + 0.15, PAV + 0.005, AV), C_KERB)
	# under the buildings (the lobby's floor is the tower's: solid under every footprint)
	for b in BUILDINGS:
		var r: Rect2 = b.r
		g.slab(Vector3(r.position.x, -0.3, r.position.y), Vector3(r.end.x, PAV - 0.01, r.end.y), C_PAV2)
		ch.solid(Vector3(r.size.x, 0.42, r.size.y), Vector3(r.get_center().x, PAV - 0.21, r.get_center().y))
	# the quay's edge: the wall down to the water and below it
	g.slab(Vector3(X1 - 0.6, WATER_Y - 2.0, Z0), Vector3(X1, PAV, Z1), C_QUAY.darkened(0.25))
	g.end()

static func _ground_marks(_ch: CityChunk, g: CityGeo) -> void:
	g.begin("ground")
	# lane lines on the avenue, dashes
	var x := X0 + 2.0
	while x < QX - 3.0:
		if x < CX.x - 4.0 or x > CX.y + 4.0:
			g.slab(Vector3(x, 0.0, -0.08), Vector3(x + 2.4, 0.012, 0.08), C_LINE)
		x += 5.0
	# zebra crossings: across the avenue west and east of the cross street, across the cross street north and south
	for cx: float in [CX.x - 2.5, CX.y + 2.5, 26.0]:
		for k in 8:
			var z0 := -AV + 0.4 + k * 1.45
			g.slab(Vector3(cx - 1.6, 0.0, z0), Vector3(cx + 1.6, 0.012, z0 + 0.75), C_LINE)
	for cz: float in [-AV - 2.5 - 0.0, AV + 2.5]:
		var zz: float = cz - 2.0 if cz < 0 else cz + 2.0
		for k in 5:
			var x0 := CX.x + 0.4 + k * 1.5
			g.slab(Vector3(x0, 0.0, zz - 1.4), Vector3(x0 + 0.75, 0.012, zz + 1.4), C_LINE)
	# parking bays: pale corners along the kerbs
	for z: float in [-AV + 1.0, AV - 1.0]:
		for x0: float in [-44.0, -36.0, -2.0, 6.0, 14.0]:
			g.slab(Vector3(x0, 0.0, z - 0.06), Vector3(x0 + 0.08, 0.012, z + 0.06 + (1.0 if z < 0 else -1.0) * 0.0), C_LINE)
	# manholes and drain grates (dark, round and square)
	for p: Vector3 in [Vector3(-30.0, 0, 2.5), Vector3(4.0, 0, -2.5), Vector3(-14.0, 0, 18.0), Vector3(22.0, 0, 3.0)]:
		g.cyl(0.45, 0.014, p, Color(0.17, 0.17, 0.18), 1.0, 10)
	for p: Vector3 in [Vector3(-40.0, 0, -5.6), Vector3(-8.0, 0, 5.6), Vector3(20.0, 0, -5.6), Vector3(31.0, 0, 5.6)]:
		g.slab(p + Vector3(-0.35, 0, -0.2), p + Vector3(0.35, 0.014, 0.2), Color(0.12, 0.12, 0.13))
	# paving joints on the pavements (a slightly darker line every 1.5 m: the eye reads scale from them)
	for zl: Array in [[-AV_P, -AV], [AV, AV_P]]:
		var xx := X0 + 1.5
		while xx < QX:
			if xx < CX.x or xx > CX.y:
				g.slab(Vector3(xx - 0.03, PAV, zl[0]), Vector3(xx + 0.03, PAV + 0.006, zl[1]), C_PAV2)
			xx += 1.5
	# the quay's paving: big flags
	var qx := QX + 2.0
	while qx < X1 - 1.0:
		g.slab(Vector3(qx - 0.04, PAV, Z0), Vector3(qx + 0.04, PAV + 0.006, Z1), C_QUAY.darkened(0.12))
		qx += 2.5
	g.end()

# ---------------------------------------------------------------- the buildings
static func _faces(r: Rect2) -> Dictionary:
	# each face: [start, end, outward normal] at ground level
	return {
		"s": [Vector3(r.position.x, 0, r.end.y), Vector3(r.end.x, 0, r.end.y), Vector3(0, 0, 1)],
		"n": [Vector3(r.end.x, 0, r.position.y), Vector3(r.position.x, 0, r.position.y), Vector3(0, 0, -1)],
		"e": [Vector3(r.end.x, 0, r.end.y), Vector3(r.end.x, 0, r.position.y), Vector3(1, 0, 0)],
		"w": [Vector3(r.position.x, 0, r.position.y), Vector3(r.position.x, 0, r.end.y), Vector3(-1, 0, 0)],
	}

static func height(b: Dictionary) -> float:
	return GF + FL * (int(b.fl) - 1)

## The ground floor: a solid base (the tower's is its lobby, built apart), a cornice over it.
static func _base(ch: CityChunk, g: CityGeo, b: Dictionary) -> void:
	var r: Rect2 = b.r
	g.begin(_k("build", r.get_center().x, r.get_center().y))
	var bc: Color = b.base
	if b.id != "tower":
		g.slab(Vector3(r.position.x, PAV, r.position.y), Vector3(r.end.x, GF, r.end.y), bc)
		ch.solid(Vector3(r.size.x + 0.8, 6.0, r.size.y + 0.8), Vector3(r.get_center().x, 3.0, r.get_center().y))
	# the cornice over the shops: a stone band, proud of the wall all round
	var cc := Color(0.82, 0.78, 0.7)
	g.slab(Vector3(r.position.x - 0.3, GF - 0.35, r.position.y - 0.3), Vector3(r.end.x + 0.3, GF, r.end.y + 0.3), cc)
	g.end()

## Above the ground floor: one box a tier, windows as a pattern, a ledge at each setback,
## a heavier cornice at the top; on the roof what the building keeps there.
static func _upper(ch: CityChunk, g: CityGeo, b: Dictionary) -> void:
	var r: Rect2 = b.r
	var k := ("upper|t" if b.id == "tower" else _k("upper", r.get_center().x, r.get_center().y))
	g.begin(k)
	var top := height(b)
	var tiers: Array = b.tiers.duplicate()
	tiers.append([int(b.fl), 0.0])
	var y0 := GF
	var inset := 0.0
	var wall: Color = b.col
	var ledge := Color(0.84, 0.8, 0.72)
	for t in tiers:
		var y1: float = GF + FL * (int(t[0]) - 1)
		if b.id == "tower" and y1 > top - 20.0 and y0 < top - 20.0:
			# the tower's top 20 m are the roof chunk's own (seen from the roof); from the street the same shape
			pass
		var rr := r.grow(-inset)
		g.slab(Vector3(rr.position.x, y0, rr.position.y), Vector3(rr.end.x, y1, rr.end.y), wall)
		# a ledge at the top of the tier (and a roof to it)
		g.slab(Vector3(rr.position.x - 0.25, y1, rr.position.y - 0.25), Vector3(rr.end.x + 0.25, y1 + 0.45, rr.end.y + 0.25), ledge)
		# a band every five floors (a string course): the eye counts them going up
		var yb := y0 + FL * 5.0
		while yb < y1 - 2.0:
			g.slab(Vector3(rr.position.x - 0.08, yb - 0.12, rr.position.y - 0.08), Vector3(rr.end.x + 0.08, yb + 0.12, rr.end.y + 0.08), ledge.darkened(0.08))
			yb += FL * 5.0
		y0 = y1 + 0.45
		inset = float(t[1])
	var rt := r.grow(-inset) if not tiers.is_empty() else r
	var last_inset: float = (b.tiers[-1][1] if not (b.tiers as Array).is_empty() else 0.0)
	rt = r.grow(-last_inset)
	var ry := top + 0.45
	match str(b.roof):
		"water_tower":
			var c := Vector3(rt.position.x + rt.size.x * 0.3, ry, rt.position.y + rt.size.y * 0.4)
			for dx: float in [-1.0, 1.0]:
				for dz: float in [-1.0, 1.0]:
					g.rod(c + Vector3(dx * 1.1, 0, dz * 1.1), c + Vector3(dx * 1.1, 2.6, dz * 1.1), 0.09, C_METAL, 4)
			g.cyl(1.5, 2.8, c + Vector3(0, 2.6, 0), Color(0.5, 0.36, 0.26), 1.0, 10)
			g.cyl(1.6, 1.0, c + Vector3(0, 5.4, 0), Color(0.36, 0.28, 0.24), 0.05, 10)
			g.slab(Vector3(rt.end.x - 4.0, ry, rt.end.y - 3.5), Vector3(rt.end.x - 1.5, ry + 2.4, rt.end.y - 1.0), Color(0.6, 0.56, 0.5))
		"mast":
			var c := Vector3(rt.get_center().x, ry, rt.get_center().y)
			g.slab(c + Vector3(-2.5, 0, -2.0), c + Vector3(2.5, 3.2, 2.0), ledge)
			g.rod(c + Vector3(0, 3.2, 0), c + Vector3(0, 14.0, 0), 0.18, Color(0.85, 0.85, 0.85), 5, 0.3)
			g.sph(0.35, c + Vector3(0, 14.1, 0), Color(0.95, 0.3, 0.25, 0.4), Vector3.ONE, 6, 3)
		"box":
			g.slab(Vector3(rt.position.x + 2.0, ry, rt.position.y + 3.0), Vector3(rt.position.x + 6.5, ry + 3.0, rt.position.y + 7.0), Color(0.62, 0.6, 0.56))
		"garden":
			pass
	# a few signs up the wall: a tall blade sign on the corner, a round clock on the tower
	if b.id in ["nw2", "se2", "ne1"]:
		var fs: Array = _faces(r)["s" if r.position.y < 0 else "n"]
		var corner: Vector3 = fs[0] if b.id != "se2" else fs[1]
		var nrm: Vector3 = fs[2]
		var along: Vector3 = (fs[1] - fs[0]).normalized()
		var p := corner + along * (1.2 if b.id != "se2" else -1.2) + nrm * 0.9
		var sc: Color = [Color(0.85, 0.22, 0.2), Color(0.2, 0.42, 0.78), Color(0.95, 0.75, 0.2)][["nw2", "se2", "ne1"].find(b.id)]
		g.box(Vector3(0.22, 6.0, 1.5) if absf(nrm.z) > 0.5 else Vector3(1.5, 6.0, 0.22), p + Vector3(0, GF + 4.0, 0), sc, Basis.from_euler(Vector3(0, PI * 0.5, 0)) if absf(nrm.z) < 0.5 else Basis())
		for s in 4:
			g.sph(0.32, p + Vector3(0, GF + 1.9 + s * 1.4, 0) + nrm * 0.0, Color(1.0, 0.95, 0.8, 0.4), Vector3(1.4 if absf(nrm.z) > 0.5 else 0.5, 1, 0.5 if absf(nrm.z) > 0.5 else 1.4), 6, 3)
	if b.id == "tower":
		# a clock over the lobby, a gold disc with hands (no numbers, no words)
		var c := Vector3(21.5, GF + FL * 6.0, r.end.y + 0.08 - 0.0)
		g.cyl(2.2, 0.25, c, Color(0.95, 0.93, 0.86), 1.0, 16, Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
		g.cyl(2.35, 0.2, c + Vector3(0, 0, -0.05), C_GOLD, 1.0, 16, Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
		g.beam(c + Vector3(0, 0, 0.3), c + Vector3(0, 1.6, 0.3), 0.16, 0.06, C_DARK)
		g.beam(c + Vector3(0, 0, 0.32), c + Vector3(1.0, -0.5, 0.32), 0.18, 0.06, C_DARK)
		# the crown: a lantern and a mast
		# its crown: the lift's hut on the roof, and a mast (the roof chunk builds the same hut)
		var cc := Vector3(LIFT.get_center().x, roof_y(), LIFT.get_center().y - 0.2)
		g.slab(cc + Vector3(-2.1, 0, -1.9), cc + Vector3(2.1, 3.4, 1.9), Color(0.82, 0.78, 0.7))
		g.rod(cc + Vector3(0, 3.4, 0), cc + Vector3(0, 15.0, 0), 0.2, Color(0.9, 0.9, 0.9), 5, 0.25)
	# fire escapes up one face (a zigzag of landings and stairs, iron black)
	if b.has("escape"):
		var f: Array = _faces(r)[b.escape]
		var nrm2: Vector3 = f[2]
		var mid: Vector3 = (f[0] + f[1]) * 0.5
		var along2: Vector3 = (f[1] - f[0]).normalized()
		for fl in range(1, int(b.fl)):
			var y := GF + FL * (fl - 1) + 0.1
			var c0 := mid + nrm2 * 0.7 + Vector3(0, y, 0)
			g.box(Vector3(1.2, 0.08, 4.2) if absf(nrm2.x) > 0.5 else Vector3(4.2, 0.08, 1.2), c0, C_DARK)
			g.box(Vector3(0.05, 0.9, 4.2) if absf(nrm2.x) > 0.5 else Vector3(4.2, 0.9, 0.05), c0 + nrm2 * 0.58 + Vector3(0, 0.45, 0), C_DARK)
			var sgn := 1.0 if fl % 2 == 0 else -1.0
			g.beam(c0 + along2 * (-1.6 * sgn), c0 + along2 * (1.6 * sgn) + Vector3(0, FL, 0), 0.7, 0.08, C_DARK)
	g.end()

## One shop front (or a plain door) along a face: the k-th module of that face.
## Its frame stands 0.4 proud of the wall; inside the window: a lit back, shelves and the shop's goods.
static func _shop_front(ch: CityChunk, g: CityGeo, b: Dictionary, side: String, k: int, kind: String) -> void:
	var r: Rect2 = b.r
	var f: Array = _faces(r)[side]
	var a: Vector3 = f[0]
	var e: Vector3 = f[1]
	var nrm: Vector3 = f[2]
	var n_mod: int = (b.shops[side] as Array).size()
	var L := a.distance_to(e)
	var along := (e - a) / L
	var w := minf(8.0, L / n_mod - 0.6)
	var c: Vector3 = a + along * (L * (k + 0.5) / n_mod)
	# local frame: x along the face, y up, z out of the wall
	var lx := Vector3.UP.cross(nrm)
	var P := func(x: float, y: float, z: float) -> Vector3: return c + lx * x + Vector3(0, y, 0) + nrm * z
	var B := func(x0: float, x1: float, y0: float, y1: float, z0: float, z1: float, col: Color) -> void:
		var p0: Vector3 = P.call(x0, y0, z0)
		var p1: Vector3 = P.call(x1, y1, z1)
		g.slab(Vector3(minf(p0.x, p1.x), p0.y, minf(p0.z, p1.z)), Vector3(maxf(p0.x, p1.x), p1.y, maxf(p0.z, p1.z)), col)
	var sk := _skin(kind, b)
	var frame: Color = sk[0]
	var fascia: Color = sk[1]
	var awn: Color = sk[2]
	g.begin(_k("build", c.x, c.z))
	var hw := w * 0.5
	if kind == "door":
		# a side entrance: a stone surround, a panelled door, a lamp each side, two steps
		B.call(-1.3, 1.3, PAV, 3.4, 0.0, 0.25, Color(0.8, 0.76, 0.68))
		B.call(-0.85, 0.85, PAV + 0.3, 2.9, 0.25, 0.3, b.base.lightened(0.3))
		B.call(-0.8, 0.8, PAV + 0.3, 2.75, 0.3, 0.33, Color(0.18, 0.26, 0.2))
		B.call(-1.4, 1.4, PAV, PAV + 0.15, 0.0, 0.9, Color(0.7, 0.68, 0.64))
		B.call(-1.2, 1.2, PAV + 0.15, PAV + 0.3, 0.0, 0.55, Color(0.74, 0.72, 0.68))
		g.end()
		g.begin(_k("detail", c.x, c.z))
		g.sph(0.06, P.call(0.55, 1.5, 0.36), C_GOLD, Vector3.ONE, 6, 3)
		for sx: float in [-1.0, 1.0]:
			g.box(Vector3(0.22, 0.42, 0.22), P.call(sx * 1.55, 2.5, 0.35), Color(1.0, 0.88, 0.55, 0.4))
		g.end()
		return
	# pilasters, the stall riser under the window, the fascia over it (the sign's board)
	B.call(-hw, -hw + 0.45, PAV, 3.9, 0.0, 0.42, frame)
	B.call(hw - 0.45, hw, PAV, 3.9, 0.0, 0.42, frame)
	B.call(-hw + 0.45, hw - 0.45, 3.0, 3.9, 0.0, 0.36, fascia)
	B.call(-hw + 0.45, hw - 0.45, 2.88, 3.0, 0.0, 0.4, frame)
	var door_x := hw - 1.75 if k % 2 == 0 else -hw + 1.75
	var wx0 := -hw + 0.45
	var wx1 := hw - 0.45
	if door_x > 0:
		wx1 = door_x - 0.75
	else:
		wx0 = door_x + 0.75
	B.call(wx0, wx1, PAV, 0.75, 0.0, 0.38, frame.darkened(0.15))
	# the window: a lit back, glazing bars, a shelf
	var lit: Color = (sk[3] as Color).darkened(0.4)
	lit.a = CityGeo.A_LAMP
	B.call(wx0, wx1, 0.75, 2.88, 0.0, 0.03, lit)          # the window's back, lit (a shop is lit inside)
	B.call(wx0, wx1, 0.75, 0.8, 0.0, 0.4, frame)
	B.call((wx0 + wx1) * 0.5 - 0.04, (wx0 + wx1) * 0.5 + 0.04, 0.8, 2.88, 0.3, 0.38, frame)
	B.call(wx0, wx1, 2.3, 2.36, 0.3, 0.38, frame)
	# the door: recessed, a glass panel, a handle; a step out to the pavement
	B.call(door_x - 0.75, door_x + 0.75, PAV, 2.88, 0.0, 0.05, frame.darkened(0.3))
	B.call(door_x - 0.6, door_x + 0.6, PAV + 0.15, 2.75, 0.05, 0.1, fascia.darkened(0.2))
	B.call(door_x - 0.42, door_x + 0.42, 1.2, 2.5, 0.1, 0.12, Color(0.25, 0.32, 0.4))
	B.call(door_x - 0.85, door_x + 0.85, PAV, PAV + 0.14, 0.0, 0.7, Color(0.66, 0.64, 0.6))
	g.end()
	# the awning: sloping out over the pavement in stripes, a scalloped hem. Over the WINDOW only (5 Dec:
	# standing at the door she looks straight up the building, not into the awning)
	g.begin(_k("build", c.x, c.z))
	var span := wx1 - wx0 + 0.4
	var stripes := maxi(2, int(span / 0.55))
	var ax0 := wx0 - 0.2
	var aw := span / stripes
	for s in stripes:
		var x0 := ax0 + s * aw
		var col := awn if s % 2 == 0 else Color(0.95, 0.93, 0.88)
		g.quad(P.call(x0, 3.0, 0.4), P.call(x0 + aw, 3.0, 0.4), P.call(x0 + aw, 2.45, 1.75), P.call(x0, 2.45, 1.75), col)
		g.quad(P.call(x0, 2.45, 1.75), P.call(x0 + aw, 2.45, 1.75), P.call(x0 + aw, 2.15, 1.76), P.call(x0, 2.15, 1.76), col.darkened(0.1))
	g.end()
	# the sign: a picture on the fascia (no words), and the shop's goods in its window
	g.begin(_k("detail", c.x, c.z))
	var sc: Vector3 = P.call((wx0 + wx1) * 0.5, 3.45, 0.4)
	_picture(g, kind, sc, lx, nrm, 0.42)
	B.call(wx0 + 0.1, wx1 - 0.1, 1.45, 1.5, 0.03, 0.32, frame.lightened(0.2))
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(str(b.id) + side + str(k))
	var n_goods := int((wx1 - wx0) / 0.42)
	for i in n_goods:
		var gx := wx0 + 0.25 + (i + 0.5) * ((wx1 - wx0 - 0.5) / n_goods)
		for shelf: float in [0.8, 1.5]:
			if rng.randf() < (0.15 if shelf < 1.0 else 0.5):
				continue
			_good(g, kind, P.call(gx, shelf, 0.17 + rng.randf() * 0.1), rng)
	# outside the shop, on the pavement: what that kind of shop puts out
	_outside(ch, g, kind, P, door_x, wx0, wx1, rng)
	g.end()
	# the window's glass line stops the dog; the frame's front
	ch.solid(Vector3(w, 3.0, 0.5) if absf(nrm.z) > 0.5 else Vector3(0.5, 3.0, w), c + nrm * 0.2 + Vector3(0, 1.5, 0))

## frame, fascia, awning, the lit back of the window
static func _skin(kind: String, b: Dictionary) -> Array:
	match kind:
		"bakery": return [Color(0.92, 0.88, 0.78), Color(0.6, 0.32, 0.2), Color(0.8, 0.45, 0.25), Color(0.98, 0.9, 0.72)]
		"flowers": return [Color(0.2, 0.36, 0.28), Color(0.26, 0.48, 0.34), Color(0.92, 0.55, 0.65), Color(0.92, 0.96, 0.88)]
		"books": return [Color(0.25, 0.2, 0.3), Color(0.32, 0.25, 0.42), Color(0.45, 0.3, 0.5), Color(0.95, 0.88, 0.75)]
		"hats": return [Color(0.15, 0.15, 0.18), Color(0.7, 0.18, 0.2), Color(0.15, 0.15, 0.18), Color(0.96, 0.92, 0.86)]
		"grocer": return [Color(0.28, 0.42, 0.24), Color(0.36, 0.55, 0.26), Color(0.3, 0.6, 0.3), Color(0.95, 0.95, 0.85)]
		"toys": return [Color(0.95, 0.75, 0.2), Color(0.2, 0.5, 0.82), Color(0.9, 0.3, 0.3), Color(0.98, 0.95, 0.85)]
		"shoes": return [Color(0.82, 0.8, 0.78), Color(0.18, 0.2, 0.25), Color(0.25, 0.3, 0.38), Color(0.96, 0.95, 0.92)]
		"pets": return [Color(0.3, 0.45, 0.7), Color(0.95, 0.8, 0.3), Color(0.3, 0.5, 0.8), Color(0.95, 0.95, 0.88)]
		"cafe": return [Color(0.2, 0.22, 0.2), Color(0.55, 0.4, 0.28), Color(0.2, 0.42, 0.3), Color(0.98, 0.86, 0.62)]
		"sweets": return [Color(0.95, 0.8, 0.85), Color(0.85, 0.35, 0.55), Color(0.95, 0.6, 0.75), Color(1.0, 0.95, 0.95)]
	return [b.base.lightened(0.3), b.base, b.base, Color(0.9, 0.9, 0.85)]

## The shop's picture sign: a shape that says what is sold (no words).
static func _picture(g: CityGeo, kind: String, c: Vector3, lx: Vector3, nrm: Vector3, s: float) -> void:
	var cream := Color(0.98, 0.95, 0.86)
	var flat := Basis(lx, Vector3.UP, nrm)
	match kind:
		"bakery":
			g.sph(s, c, Color(0.88, 0.62, 0.3), Vector3(1.6, 0.6, 0.3), 8, 4, flat)
			for i in 3:
				g.box(Vector3(0.05, 0.22, 0.12), c + lx * (-0.3 + i * 0.3) + Vector3(0, 0.12, 0) + nrm * 0.08, Color(0.96, 0.86, 0.6), flat * Basis.from_euler(Vector3(0, 0, 0.5)))
		"flowers":
			for i in 3:
				g.sph(s * 0.42, c + lx * (-0.4 + i * 0.4) + Vector3(0, 0.08 * (i % 2), 0), [Color(0.95, 0.35, 0.45), Color(1.0, 0.85, 0.3), Color(0.8, 0.45, 0.9)][i], Vector3(1, 1, 0.35), 8, 4)
		"books":
			for i in 4:
				g.box(Vector3(0.14, 0.55, 0.12), c + lx * (-0.3 + i * 0.2), [Color(0.9, 0.3, 0.3), Color(0.3, 0.5, 0.85), Color(0.95, 0.8, 0.3), Color(0.35, 0.65, 0.4)][i], flat * Basis.from_euler(Vector3(0, 0, 0.12 * (i - 1.5))))
		"hats":
			g.box(Vector3(1.1, 0.06, 0.12), c + Vector3(0, -0.15, 0), cream, flat)
			g.box(Vector3(0.6, 0.45, 0.12), c + Vector3(0, 0.1, 0), cream, flat)
		"grocer":
			for i in 3:
				g.sph(s * 0.45, c + lx * (-0.42 + i * 0.42), [Color(0.95, 0.55, 0.15), Color(0.85, 0.2, 0.2), Color(0.6, 0.8, 0.25)][i], Vector3(1, 1, 0.4), 8, 4)
		"toys":
			g.sph(s * 0.55, c + lx * -0.35, Color(0.9, 0.25, 0.25), Vector3(1, 1, 0.4), 8, 4)
			g.box(Vector3(0.5, 0.5, 0.12), c + lx * 0.4, Color(0.3, 0.55, 0.9), flat * Basis.from_euler(Vector3(0, 0, 0.3)))
		"shoes":
			g.box(Vector3(0.9, 0.25, 0.12), c + Vector3(0, -0.1, 0), cream, flat)
			g.box(Vector3(0.35, 0.5, 0.12), c + lx * -0.28 + Vector3(0, 0.1, 0), cream, flat)
		"pets":
			# a bone: the dog's own shop
			g.box(Vector3(0.9, 0.18, 0.12), c, cream, flat)
			for sx: float in [-0.45, 0.45]:
				for sy: float in [-0.1, 0.1]:
					g.sph(0.13, c + lx * sx + Vector3(0, sy, 0), cream, Vector3(1, 1, 0.5), 6, 3)
		"cafe":
			g.cyl(0.3, 0.4, c + Vector3(0, -0.25, 0) + nrm * 0.1, cream, 0.85, 10)
			g.box(Vector3(0.14, 0.2, 0.06), c + lx * 0.38 + nrm * 0.1, cream, flat)
			for i in 2:
				g.box(Vector3(0.05, 0.25, 0.05), c + lx * (-0.08 + i * 0.16) + Vector3(0, 0.35, 0) + nrm * 0.1, Color(0.95, 0.95, 0.95, 0.4), flat * Basis.from_euler(Vector3(0, 0, 0.2)))
		"sweets":
			g.sph(s * 0.4, c, Color(0.95, 0.45, 0.7), Vector3(1, 1, 0.4), 8, 4)
			g.rod(c + Vector3(0, -0.2, 0), c + Vector3(0, -0.6, 0), 0.03, cream, 4)

## One thing on a shelf in the window.
static func _good(g: CityGeo, kind: String, p: Vector3, rng: RandomNumberGenerator) -> void:
	var hue := rng.randf()
	match kind:
		"bakery":
			if rng.randf() < 0.5:
				g.sph(0.12, p + Vector3(0, 0.08, 0), Color(0.86, 0.6, 0.3), Vector3(1.6, 0.6, 0.8), 5, 2)
			else:
				g.cyl(0.13, 0.16, p, Color(0.98, 0.92, 0.85), 1.0, 8)
				g.cyl(0.13, 0.04, p + Vector3(0, 0.16, 0), Color(0.95, 0.45, 0.55), 1.0, 8)
		"flowers":
			g.cyl(0.08, 0.2, p, Color(0.6, 0.4, 0.3), 1.2, 6)
			g.sph(0.13, p + Vector3(0, 0.3, 0), Color.from_hsv(hue, 0.6, 0.95), Vector3.ONE, 5, 2)
		"books":
			for i in 3:
				g.box(Vector3(0.06, 0.26, 0.2), p + Vector3(i * 0.07 - 0.07, 0.13, 0), Color.from_hsv(fmod(hue + i * 0.3, 1.0), 0.55, 0.75))
		"hats":
			g.cyl(0.18, 0.02, p + Vector3(0, 0.25, 0), Color.from_hsv(hue, 0.4, 0.5), 1.0, 8)
			g.cyl(0.1, 0.13, p + Vector3(0, 0.27, 0), Color.from_hsv(hue, 0.4, 0.45), 0.9, 8)
			g.rod(p, p + Vector3(0, 0.25, 0), 0.015, C_METAL, 4)
		"grocer":
			g.sph(0.1, p + Vector3(0, 0.1, 0), [Color(0.95, 0.55, 0.15), Color(0.85, 0.2, 0.2), Color(0.6, 0.8, 0.25), Color(0.95, 0.85, 0.3)][rng.randi() % 4], Vector3.ONE, 5, 2)
		"toys":
			if rng.randf() < 0.5:
				g.sph(0.11, p + Vector3(0, 0.11, 0), Color.from_hsv(hue, 0.75, 0.95), Vector3.ONE, 5, 2)
			else:
				g.box(Vector3(0.2, 0.2, 0.2), p + Vector3(0, 0.1, 0), Color.from_hsv(hue, 0.7, 0.9))
		"shoes":
			g.box(Vector3(0.26, 0.1, 0.1), p + Vector3(0, 0.05, 0), Color.from_hsv(hue, 0.5, 0.6))
			g.box(Vector3(0.1, 0.12, 0.1), p + Vector3(-0.08, 0.14, 0), Color.from_hsv(hue, 0.5, 0.6))
		"pets":
			if rng.randf() < 0.5:
				g.box(Vector3(0.22, 0.05, 0.06), p + Vector3(0, 0.04, 0), Color(0.97, 0.93, 0.84))
			else:
				g.cyl(0.11, 0.07, p, Color.from_hsv(hue, 0.6, 0.85), 0.85, 8)
		"cafe":
			g.cyl(0.07, 0.11, p, Color(0.97, 0.96, 0.92), 0.9, 8)
		"sweets":
			g.cyl(0.08, 0.24, p, Color(0.92, 0.95, 0.98), 1.0, 8)
			g.sph(0.06, p + Vector3(0, 0.12, 0), Color.from_hsv(hue, 0.6, 0.95), Vector3.ONE, 5, 2)

## What a shop keeps out on the pavement.
static func _outside(ch: CityChunk, g: CityGeo, kind: String, P: Callable, door_x: float, wx0: float, wx1: float, rng: RandomNumberGenerator) -> void:
	var mid := (wx0 + wx1) * 0.5
	match kind:
		"flowers":
			for i in 4:
				var p: Vector3 = P.call(wx0 + 0.4 + i * 0.6, PAV, 0.85)
				g.cyl(0.22, 0.4, p, Color(0.35, 0.38, 0.42), 1.15, 8)
				g.sph(0.28, p + Vector3(0, 0.55, 0), Color.from_hsv(rng.randf(), 0.55, 0.95), Vector3(1, 0.7, 1), 5, 2)
				g.sph(0.2, p + Vector3(0, 0.45, 0), C_LEAF2, Vector3(1.3, 0.6, 1.3), 5, 2)
		"grocer":
			for i in 3:
				var p: Vector3 = P.call(wx0 + 0.6 + i * 0.85, PAV, 0.95)
				g.box(Vector3(0.75, 0.32, 0.5), p + Vector3(0, 0.45, 0), C_WOOD)
				g.box(Vector3(0.08, 0.45, 0.08), p + Vector3(0, 0.22, 0), C_WOOD.darkened(0.2))
				for o in 4:
					g.sph(0.09, p + Vector3(-0.24 + o * 0.16, 0.66, 0), [Color(0.95, 0.55, 0.15), Color(0.85, 0.2, 0.2), Color(0.6, 0.8, 0.25)][i], Vector3.ONE, 5, 2)
			ch.solid(Vector3(2.6, 0.7, 0.6), P.call(mid, PAV + 0.35, 0.95))
		"cafe":
			for i in 2:
				var p: Vector3 = P.call(mid + (i - 0.5) * 1.8, PAV, 1.25)
				g.cyl(0.35, 0.04, p + Vector3(0, 0.72, 0), Color(0.95, 0.95, 0.92), 1.0, 10)
				g.rod(p, p + Vector3(0, 0.72, 0), 0.03, C_METAL, 4)
				g.cyl(0.07, 0.08, p + Vector3(0.1, 0.76, 0.05), Color(0.97, 0.97, 0.95), 0.9, 6)
				for s: float in [-1.0, 1.0]:
					var q := p + Vector3(0.62 * s, 0, 0)
					g.box(Vector3(0.36, 0.04, 0.36), q + Vector3(0, 0.45, 0), Color(0.3, 0.4, 0.35))
					g.box(Vector3(0.04, 0.45, 0.36), q + Vector3(0.18 * s, 0.68, 0), Color(0.3, 0.4, 0.35))
					for lx: float in [-0.15, 0.15]:
						g.rod(q + Vector3(lx, 0, 0), q + Vector3(lx, 0.45, 0), 0.02, C_METAL, 4)
			# a menu board (pictures only: a cup, a cake)
			var mb: Vector3 = P.call(door_x + (0.9 if door_x < 0 else -0.9), PAV, 0.9)
			g.box(Vector3(0.55, 0.8, 0.06), mb + Vector3(0, 0.5, 0), C_DARK, Basis.from_euler(Vector3(0.15, 0, 0)))
			g.cyl(0.08, 0.1, mb + Vector3(0, 0.62, 0.05), Color(0.95, 0.95, 0.9), 0.9, 6)
		"bakery":
			# a bench under the window and a crate of loaves by the door
			var p: Vector3 = P.call(mid, PAV, 0.75)
			g.box(Vector3(1.6, 0.06, 0.4), p + Vector3(0, 0.42, 0), C_WOOD)
			for s: float in [-0.7, 0.7]:
				g.box(Vector3(0.06, 0.42, 0.36), p + Vector3(s, 0.21, 0), C_METAL)
			var cr: Vector3 = P.call(door_x + (1.1 if door_x < 0 else -1.1), PAV, 0.8)
			g.box(Vector3(0.55, 0.3, 0.4), cr + Vector3(0, 0.15, 0), C_WOOD.lightened(0.15))
			for i in 3:
				g.sph(0.08, cr + Vector3(-0.15 + i * 0.15, 0.32, 0), Color(0.86, 0.6, 0.3), Vector3(1, 1, 2.5), 5, 2)
		"pets":
			# a water bowl for dogs by the door
			var bw: Vector3 = P.call(door_x + (1.0 if door_x < 0 else -1.0), PAV, 0.75)
			g.cyl(0.2, 0.08, bw, Color(0.2, 0.45, 0.85), 1.2, 10)
			g.cyl(0.17, 0.005, bw + Vector3(0, 0.075, 0), Color(0.5, 0.75, 0.92, 0.5), 1.0, 10)
		"toys":
			var tp: Vector3 = P.call(mid, PAV, 0.85)
			g.box(Vector3(0.6, 0.5, 0.5), tp + Vector3(0, 0.25, 0), Color(0.95, 0.75, 0.2))
			g.sph(0.15, tp + Vector3(0.1, 0.65, 0), Color(0.9, 0.25, 0.25), Vector3.ONE, 5, 2)
		"books":
			var bp: Vector3 = P.call(mid, PAV, 0.75)
			g.box(Vector3(1.4, 0.5, 0.5), bp + Vector3(0, 0.25, 0), C_WOOD)
			for i in 8:
				g.box(Vector3(0.12, 0.08, 0.22), bp + Vector3(-0.55 + i * 0.15, 0.54, 0), Color.from_hsv(rng.randf(), 0.5, 0.7))
		"sweets":
			# a striped pole by the door
			var sp: Vector3 = P.call(door_x + (1.05 if door_x < 0 else -1.05), PAV, 0.55)
			for s in 6:
				g.cyl(0.08, 0.2, sp + Vector3(0, 1.0 + s * 0.2, 0), Color(0.95, 0.35, 0.5) if s % 2 == 0 else Color(0.98, 0.96, 0.95), 1.0, 8)

# ---------------------------------------------------------------- the tower's lobby
## The front of the lobby: a glass front between stone piers, the revolving door (it turns when
## she passes), the side door held open on its wedge, a canopy over both. Built apart from the
## other bases because the lobby is hollow and she goes in.
static func _lobby(ch: CityChunk, g: CityGeo) -> void:
	var r := TOWER
	var stone := Color(0.7, 0.64, 0.54)
	g.begin("build|e")
	# the walls of the ground floor round the lobby (the base is hollow)
	# behind the lobby, round the lift's shaft (x 19.4..23.6, z -25..-21.6, where the car rides)
	var sh := Rect2(LIFT.position.x - 0.5, LIFT.position.y - 0.4, LIFT.size.x + 1.0, LIFT.size.y + 0.4)
	g.slab(Vector3(r.position.x, PAV, r.position.y), Vector3(sh.position.x, GF + 0.7, LOBBY.position.y), stone)
	g.slab(Vector3(sh.end.x, PAV, r.position.y), Vector3(r.end.x, GF + 0.7, LOBBY.position.y), stone)
	g.slab(Vector3(sh.position.x, PAV, r.position.y), Vector3(sh.end.x, GF + 0.7, sh.position.y), stone)
	ch.solid(Vector3(sh.position.x - r.position.x, 6.0, LOBBY.position.y - r.position.y), Vector3((r.position.x + sh.position.x) * 0.5, 3.0, (r.position.y + LOBBY.position.y) * 0.5))
	ch.solid(Vector3(r.end.x - sh.end.x, 6.0, LOBBY.position.y - r.position.y), Vector3((sh.end.x + r.end.x) * 0.5, 3.0, (r.position.y + LOBBY.position.y) * 0.5))
	ch.solid(Vector3(sh.size.x, 6.0, sh.position.y - r.position.y), Vector3(sh.get_center().x, 3.0, (r.position.y + sh.position.y) * 0.5))
	g.slab(Vector3(r.position.x, PAV, LOBBY.position.y), Vector3(LOBBY.position.x, GF + 0.7, r.end.y), stone)          # west end
	g.slab(Vector3(LOBBY.end.x, PAV, LOBBY.position.y), Vector3(r.end.x, GF + 0.7, r.end.y), stone)                    # east end (the sweet shop's)
	g.slab(Vector3(LOBBY.position.x, LOBBY_H, LOBBY.position.y), Vector3(LOBBY.end.x, GF + 0.7, r.end.y), stone)       # over the lobby
	ch.solid(Vector3(LOBBY.position.x - r.position.x, 6.0, r.end.y - LOBBY.position.y + 0.4), Vector3((r.position.x + LOBBY.position.x) * 0.5, 3.0, (LOBBY.position.y + r.end.y + 0.4) * 0.5))
	ch.solid(Vector3(r.end.x - LOBBY.end.x, 6.0, r.end.y - LOBBY.position.y + 0.4), Vector3((LOBBY.end.x + r.end.x) * 0.5, 3.0, (LOBBY.position.y + r.end.y + 0.4) * 0.5))
	# the front: stone piers and a glass front (frames only: the glass is not drawn, the line is solid)
	var zf := r.end.y
	for x: float in [10.0, 14.5, 19.0, 24.0, 28.8, 33.0]:
		g.slab(Vector3(x - 0.45, PAV, zf - 0.6), Vector3(x + 0.45, LOBBY_H, zf + 0.3), stone.lightened(0.12))
	g.slab(Vector3(LOBBY.position.x, PAV, zf - 0.5), Vector3(LOBBY.end.x, 0.55, zf - 0.2), Color(0.25, 0.25, 0.27))
	g.slab(Vector3(LOBBY.position.x, 3.2, zf - 0.5), Vector3(LOBBY.end.x, 3.32, zf - 0.2), Color(0.25, 0.25, 0.27))
	g.slab(Vector3(LOBBY.position.x, LOBBY_H - 0.2, zf - 0.5), Vector3(LOBBY.end.x, LOBBY_H, zf - 0.2), Color(0.25, 0.25, 0.27))
	for x: float in [12.25, 16.75, 31.0]:
		g.slab(Vector3(x - 0.04, 0.55, zf - 0.45), Vector3(x + 0.04, LOBBY_H, zf - 0.25), Color(0.25, 0.25, 0.27))
	# the canopy over the doors, gold edged
	g.slab(Vector3(17.0, LOBBY_H - 0.6, zf), Vector3(30.0, LOBBY_H - 0.3, zf + 2.6), Color(0.22, 0.22, 0.24))
	g.slab(Vector3(17.0, LOBBY_H - 0.66, zf + 2.5), Vector3(30.0, LOBBY_H - 0.24, zf + 2.65), C_GOLD)
	# the revolving door's drum: a top and a floor disc, two curved half walls (posts)
	var rc := Vector3(REVOLVE.x, PAV, zf - 0.4)
	g.cyl(1.5, 0.3, rc + Vector3(0, 2.75, 0), Color(0.22, 0.22, 0.24), 1.0, 16)
	g.cyl(1.5, 0.04, rc, Color(0.3, 0.3, 0.32), 1.0, 16)
	for a: float in [PI * 0.25, PI * 0.75, PI * 1.25, PI * 1.75]:
		g.rod(rc + Vector3(cos(a) * 1.45, 0, sin(a) * 1.45), rc + Vector3(cos(a) * 1.45, 2.75, sin(a) * 1.45), 0.05, C_GOLD, 4)
	# the side door: open on its wedge (the leaf stands out at a right angle), a mat inside it
	g.slab(Vector3(SIDE_DOOR.x - 0.1, PAV, zf - 0.5), Vector3(SIDE_DOOR.x + 0.05, 2.7, zf + 1.1), Color(0.25, 0.25, 0.27))
	g.slab(Vector3(SIDE_DOOR.x, 0.5, zf + 0.0), Vector3(SIDE_DOOR.x + 0.06, 2.5, zf + 1.0), Color(0.45, 0.55, 0.6))
	g.slab(Vector3(SIDE_DOOR.x + 0.05, PAV, zf + 1.0), Vector3(SIDE_DOOR.x + 0.25, PAV + 0.08, zf + 1.15), C_WOOD)
	g.slab(Vector3(SIDE_DOOR.x, PAV, zf - 1.6), Vector3(SIDE_DOOR.y, PAV + 0.02, zf - 0.2), Color(0.5, 0.2, 0.2))
	g.slab(Vector3(SIDE_DOOR.x, 2.7, zf - 0.5), Vector3(SIDE_DOOR.y, 2.9, zf - 0.2), Color(0.25, 0.25, 0.27))
	g.end()
	# the front line is solid but for the side door; the drum is solid
	ch.solid(Vector3(SIDE_DOOR.x - LOBBY.position.x, 4.0, 0.6), Vector3((LOBBY.position.x + SIDE_DOOR.x) * 0.5, 2.0, zf - 0.35))
	ch.solid(Vector3(LOBBY.end.x - SIDE_DOOR.y, 4.0, 0.6), Vector3((SIDE_DOOR.y + LOBBY.end.x) * 0.5, 2.0, zf - 0.35))
	ch.solid(Vector3(3.0, 3.0, 3.0), rc + Vector3(0, 1.5, 0))
	ch.solid(Vector3(0.2, 2.6, 1.2), Vector3(SIDE_DOOR.x, 1.4, zf + 0.5))
	ch.solid(Vector3(LOBBY.size.x, 0.4, LOBBY.size.y), Vector3(LOBBY.get_center().x, LOBBY_H + 0.2, LOBBY.get_center().y))

## Inside: the polished chequered floor, the desk with its lamp and bell, the big plant in its pot,
## two columns, a bench, the lift's brass doors at the back with the floor numbers over them.
static func _lobby_inside(ch: CityChunk, g: CityGeo) -> void:
	var L := LOBBY
	var marble := Color(0.9, 0.86, 0.78, CityGeo.A_SHINY)
	g.begin("build|e")
	g.slab(Vector3(L.position.x, PAV - 0.02, L.position.y), Vector3(L.end.x, PAV + 0.01, L.end.y - 0.2), marble)
	g.slab(Vector3(L.position.x, LOBBY_H - 0.02, L.position.y), Vector3(L.end.x, LOBBY_H, L.end.y), Color(0.95, 0.92, 0.85, CityGeo.A_LAMP))
	# panelled walls (a warm wood dado, cream above)
	g.slab(Vector3(L.position.x, PAV, L.position.y), Vector3(L.end.x, 1.3, L.position.y + 0.08), Color(0.5, 0.33, 0.22))
	g.slab(Vector3(L.position.x, 1.3, L.position.y), Vector3(L.end.x, LOBBY_H, L.position.y + 0.06), Color(0.93, 0.88, 0.78))
	for x: float in [L.position.x, L.end.x - 0.08]:
		g.slab(Vector3(x, PAV, L.position.y), Vector3(x + 0.08, 1.3, L.end.y), Color(0.5, 0.33, 0.22))
		g.slab(Vector3(x, 1.3, L.position.y), Vector3(x + 0.06, LOBBY_H, L.end.y), Color(0.93, 0.88, 0.78))
	# the columns
	for x: float in [16.0, 27.0]:
		g.cyl(0.45, LOBBY_H - PAV, Vector3(x, PAV, -17.5), Color(0.86, 0.8, 0.7), 1.0, 10)
		g.cyl(0.6, 0.3, Vector3(x, PAV, -17.5), C_GOLD, 1.0, 10)
		ch.solid(Vector3(0.9, 4.0, 0.9), Vector3(x, 2.0, -17.5))
	# lamps along the ceiling (glow)
	for x: float in [14.0, 21.5, 29.0]:
		g.cyl(0.5, 0.18, Vector3(x, LOBBY_H - 0.2, -16.5), Color(1.0, 0.92, 0.7, CityGeo.A_LAMP), 1.0, 10)
	# the lift's surround: brass doors (the car's own doors open and shut inside it) and the numbers' board
	var lx := LIFT.get_center().x
	var zb := L.position.y
	var brass := C_GOLD.darkened(0.15)
	g.slab(Vector3(LIFT.position.x - 0.5, PAV, zb), Vector3(lx - 0.8, 3.4, zb + 0.18), brass)
	g.slab(Vector3(lx + 0.8, PAV, zb), Vector3(LIFT.end.x + 0.5, 3.4, zb + 0.18), brass)
	g.slab(Vector3(lx - 0.8, 2.6, zb), Vector3(lx + 0.8, 3.4, zb + 0.18), brass)
	ch.solid(Vector3(lx - 0.8 - LIFT.position.x + 0.5, 3.0, 0.3), Vector3((LIFT.position.x - 0.5 + lx - 0.8) * 0.5, 1.5, zb + 0.05))
	ch.solid(Vector3(LIFT.end.x + 0.5 - lx - 0.8, 3.0, 0.3), Vector3((lx + 0.8 + LIFT.end.x + 0.5) * 0.5, 1.5, zb + 0.05))
	g.slab(Vector3(lx - 0.9, 2.9, zb + 0.18), Vector3(lx + 0.9, 3.3, zb + 0.24), Color(0.12, 0.1, 0.1))
	# the call button
	g.box(Vector3(0.18, 0.28, 0.06), Vector3(LIFT.end.x + 0.25, 0.95, zb + 0.2), C_GOLD)
	g.sph(0.05, Vector3(LIFT.end.x + 0.25, 0.95, zb + 0.24), Color(1.0, 0.6, 0.3, CityGeo.A_LAMP), Vector3.ONE, 6, 3)
	g.end()
	g.begin("detail|e")
	# the desk: a long curved counter (three boxes), a lamp, a bell, a screen
	var d := Vector3(14.0, PAV, -19.5)
	g.slab(d + Vector3(-2.2, 0, -0.5), d + Vector3(2.2, 1.1, 0.5), Color(0.42, 0.28, 0.2))
	g.slab(d + Vector3(-2.35, 1.1, -0.6), d + Vector3(2.35, 1.16, 0.6), Color(0.92, 0.88, 0.8, CityGeo.A_SHINY))
	g.slab(d + Vector3(-2.2, 0.4, 0.5), d + Vector3(2.2, 0.48, 0.55), C_GOLD)
	g.cyl(0.08, 0.45, d + Vector3(-1.5, 1.16, 0), C_GOLD, 1.0, 6)
	g.cyl(0.22, 0.2, d + Vector3(-1.5, 1.6, 0), Color(0.3, 0.6, 0.4, CityGeo.A_LAMP), 0.5, 10)
	g.sph(0.08, d + Vector3(0.8, 1.2, 0.2), C_GOLD, Vector3(1, 0.7, 1), 8, 3)
	g.box(Vector3(0.6, 0.4, 0.05), d + Vector3(0.0, 1.4, -0.2), C_DARK)
	ch.solid(Vector3(4.6, 1.2, 1.2), d + Vector3(0, 0.6, 0))
	# the big plant in its pot
	var pp := Vector3(31.0, PAV, -14.0)
	g.cyl(0.6, 0.8, pp, Color(0.85, 0.82, 0.76), 1.2, 10)
	g.cyl(0.65, 0.06, pp + Vector3(0, 0.8, 0), C_SOIL, 1.0, 10)
	for i in 7:
		var a := i * TAU / 7.0
		g.sph(0.55, pp + Vector3(cos(a) * 0.5, 1.6 + 0.25 * (i % 3), sin(a) * 0.5), C_LEAF.lightened(0.05 * (i % 2)), Vector3(1.2, 0.45, 0.7), 6, 3, Basis.from_euler(Vector3(0.3, -a, 0)))
	g.rod(pp + Vector3(0, 0.8, 0), pp + Vector3(0, 2.0, 0), 0.06, C_WOOD, 5)
	ch.solid(Vector3(1.4, 1.0, 1.4), pp + Vector3(0, 0.5, 0))
	# a bench and a rug
	g.slab(Vector3(26.0, PAV, -21.3), Vector3(29.0, 0.55, -20.8), Color(0.4, 0.27, 0.2))
	g.slab(Vector3(26.0, 0.55, -21.45), Vector3(29.0, 1.0, -21.3), Color(0.4, 0.27, 0.2))
	ch.solid(Vector3(3.0, 0.6, 0.6), Vector3(27.5, 0.3, -21.0))
	g.slab(Vector3(18.5, PAV, -19.0), Vector3(24.5, PAV + 0.025, -15.0), Color(0.55, 0.15, 0.18))
	g.slab(Vector3(18.8, PAV, -18.7), Vector3(24.2, PAV + 0.03, -15.3), Color(0.75, 0.6, 0.35))
	g.slab(Vector3(19.1, PAV, -18.4), Vector3(23.9, PAV + 0.035, -15.6), Color(0.55, 0.15, 0.18))
	g.end()

# ---------------------------------------------------------------- the quay
## The quay at the avenue's east end: railings along the water but for the berth, bollards, the steps
## down to the water behind a chain, benches facing the water, a telescope on a post, a lamp each side
## of the berth, a ticket hut. The ferry is not the chunk's: it belongs to the crossing.
static func _quay(ch: CityChunk, g: CityGeo) -> void:
	g.begin("build|q")
	var xe := X1 - 0.3
	# the railing: posts every 1.5 m, two rails, a stone coping under it
	for seg: Array in [[Z0, BERTH.x], [BERTH.y, STEPS_Z.x - 0.3], [STEPS_Z.y + 0.3, Z1]]:
		var za: float = seg[0]
		var zb: float = seg[1]
		# (5 Dec: the coping a kerb now, 0.1 m: the boat's hull shows over it from the quay)
		g.slab(Vector3(xe - 0.3, PAV, za), Vector3(xe + 0.3, PAV + 0.1, zb), Color(0.7, 0.68, 0.64))
		var z := za + 0.2
		while z < zb:
			g.box(Vector3(0.08, 1.0, 0.08), Vector3(xe, PAV + 0.8, z), C_GREEN)
			z += 1.5
		g.box(Vector3(0.1, 0.08, zb - za), Vector3(xe, PAV + 1.28, (za + zb) * 0.5), C_GREEN)
		g.box(Vector3(0.06, 0.06, zb - za), Vector3(xe, PAV + 0.8, (za + zb) * 0.5), C_GREEN)
		ch.solid(Vector3(0.6, 1.4, zb - za), Vector3(xe, PAV + 0.7, (za + zb) * 0.5))
		ch.solid(Vector3(0.6, 3.0, zb - za), Vector3(xe, PAV + 2.9, (za + zb) * 0.5), Mk.L_CAM_SKIP)
	# the berth's two lamps and its bollards
	for z: float in [BERTH.x - 0.6, BERTH.y + 0.6]:
		g.cyl(0.14, 4.0, Vector3(xe - 0.6, PAV, z), C_GREEN, 0.7, 6)
		g.box(Vector3(0.5, 0.6, 0.5), Vector3(xe - 0.6, PAV + 4.1, z), Color(1.0, 0.95, 0.75, CityGeo.A_LAMP))
		g.cyl(0.25, 0.2, Vector3(xe - 0.6, PAV + 4.4, z), C_GREEN, 0.1, 6)
		g.cyl(0.24, 0.5, Vector3(xe - 0.2, PAV, z - signf(z) * 0.0), C_DARK, 0.8, 8)
		ch.solid(Vector3(0.5, 1.0, 0.5), Vector3(xe - 0.4, PAV + 0.5, z))
	# the steps down to the water: a flight cut into the quay's wall, a chain across the top
	var s0 := STEPS_Z.x
	var s1 := STEPS_Z.y
	for k in 7:
		var y := PAV - 0.2 * (k + 1)
		g.slab(Vector3(X1 - 0.6 + k * 0.0, y - 0.2, s0), Vector3(X1 + 0.35 * (k + 1), y, s1), Color(0.6, 0.58, 0.54))
	for z in [s0 - 0.15, s1 + 0.15]:
		g.box(Vector3(0.14, 1.0, 0.14), Vector3(xe, PAV + 0.5, z), C_GREEN)
	for i in 6:
		g.sph(0.05, Vector3(xe, PAV + 0.82 - 0.12 * sin(PI * (i + 0.5) / 6.0), s0 + (s1 - s0) * (i + 0.5) / 6.0), Color(0.75, 0.7, 0.3), Vector3(1, 0.6, 1.8), 6, 3)
	ch.solid(Vector3(0.6, 1.4, s1 - s0 + 0.6), Vector3(xe, PAV + 0.7, (s0 + s1) * 0.5))
	ch.solid(Vector3(0.6, 3.0, s1 - s0 + 0.6), Vector3(xe, PAV + 2.9, (s0 + s1) * 0.5), Mk.L_CAM_SKIP)
	# the quay's two ends: a closed iron gate between stone piers (the harbour goes on beyond: later)
	for ze: float in [Z0 + 0.3, Z1 - 0.3]:
		for px: float in [QX + 0.3, X1 - 0.5]:
			g.slab(Vector3(px - 0.35, PAV, ze - 0.35), Vector3(px + 0.35, 2.6, ze + 0.35), Color(0.7, 0.66, 0.6))
		var gx := QX + 0.7
		while gx < X1 - 0.8:
			g.box(Vector3(0.05, 2.0, 0.05), Vector3(gx, PAV + 1.0, ze), C_GREEN)
			gx += 0.25
		g.box(Vector3(X1 - QX - 1.4, 0.07, 0.07), Vector3((QX + X1) * 0.5, PAV + 1.8, ze), C_GREEN)
		g.box(Vector3(X1 - QX - 1.4, 0.07, 0.07), Vector3((QX + X1) * 0.5, PAV + 0.35, ze), C_GREEN)
		ch.solid(Vector3(X1 - QX, 2.6, 0.5), Vector3((QX + X1) * 0.5, 1.3, ze))
		ch.solid(Vector3(X1 - QX, 4.0, 0.5), Vector3((QX + X1) * 0.5, 4.6, ze), Mk.L_CAM_SKIP)
	# the ticket hut by the berth (a little striped kiosk with a round window)
	var tk := Vector3(39.5, PAV, -16.0)
	g.slab(tk + Vector3(-1.2, 0, -1.0), tk + Vector3(1.2, 2.5, 1.0), Color(0.95, 0.92, 0.85))
	g.slab(tk + Vector3(-1.35, 2.5, -1.15), tk + Vector3(1.35, 2.75, 1.15), Color(0.2, 0.45, 0.7))
	g.cyl(0.35, 0.04, tk + Vector3(1.22, 1.5, 0), Color(0.3, 0.42, 0.55), 1.0, 10, Basis.from_euler(Vector3(0, 0, PI * 0.5)))
	for k in 4:
		g.slab(tk + Vector3(-1.21, 0.3 + k * 0.5, -1.01), tk + Vector3(1.21, 0.5 + k * 0.5, 1.01), Color(0.2, 0.45, 0.7))
	ch.solid(Vector3(2.4, 2.6, 2.0), tk + Vector3(0, 1.3, 0))
	g.end()
	g.begin("detail|q")
	# benches facing the water
	for z: float in [-18.0, -12.0, 14.0, 20.0]:
		var b := Vector3(44.0, PAV, z)
		g.box(Vector3(0.45, 0.06, 1.8), b + Vector3(0, 0.45, 0), C_WOOD)
		g.box(Vector3(0.06, 0.45, 1.8), b + Vector3(-0.25, 0.72, 0), C_WOOD)
		for s: float in [-0.75, 0.75]:
			g.box(Vector3(0.45, 0.45, 0.06), b + Vector3(0, 0.22, s), C_METAL)
		ch.solid(Vector3(0.6, 0.5, 1.9), b + Vector3(0, 0.25, 0))
	# the telescope on its post, pointing at the island
	var t := Vector3(45.6, PAV, -8.5)
	g.cyl(0.12, 1.1, t, C_GREEN, 0.8, 6)
	g.rod(t + Vector3(-0.3, 1.25, 0), t + Vector3(0.45, 1.4, 0), 0.12, Color(0.3, 0.45, 0.4), 8, 0.7)
	g.box(Vector3(0.3, 0.25, 0.3), t + Vector3(0, 1.15, 0), C_GREEN)
	# a lifebuoy on a post (red and white, a ring of eight)
	var lb := Vector3(xe - 0.15, PAV + 1.0, 12.0)
	g.box(Vector3(0.1, 0.9, 0.1), lb + Vector3(0.05, -0.4, 0), C_GREEN)
	for i in 12:
		var a0 := TAU * i / 12.0
		var a1 := TAU * (i + 1) / 12.0
		g.beam(lb + Vector3(-0.08, sin(a0) * 0.3, cos(a0) * 0.3), lb + Vector3(-0.08, sin(a1) * 0.3, cos(a1) * 0.3), 0.12, 0.1, Color(0.9, 0.2, 0.18) if (i / 3) % 2 == 0 else Color(0.97, 0.96, 0.95), Vector3.RIGHT)
	g.end()

# ---------------------------------------------------------------- street furniture
## Lamp posts and trees along the pavements; bins, hydrants, benches, planters; the news stand,
## the hot food cart, the bus shelter, a post box, bike racks; bollards and railings at the corners.
static func _furniture(ch: CityChunk, g: CityGeo, part: int) -> void:
	match part:
		0, 3:
			# lamps and trees along an avenue pavement (0 north, 3 south: a job each)
			for zs: float in ([-1.0] if part == 0 else [1.0]):
				var zl := zs * (AV + 0.6)
				var x := X0 + 6.0
				var i := 0
				while x < QX - 1.0:
					if absf(x - (CX.x + CX.y) * 0.5) > 7.0:
						g.begin(_k("build", x, zl))
						if i % 2 == 0:
							_lamp(g, Vector3(x, PAV, zl), zs)
						g.end()
						if i % 2 == 1:
							g.begin(_k("build", x, zl))
							_tree(g, Vector3(x, PAV, zl + zs * 0.6))
							g.end()
							ch.solid(Vector3(0.4, 3.0, 0.4), Vector3(x, 1.5, zl + zs * 0.6))
						else:
							ch.solid(Vector3(0.3, 3.0, 0.3), Vector3(x, 1.5, zl))
					x += 7.5
					i += 1
			for zz: float in ([Z0 + 5.0] if part == 0 else [Z1 - 5.0]):
				for xx: float in [CX_P.x + 0.6, CX_P.y - 0.6]:
					g.begin(_k("build", xx, zz))
					_lamp(g, Vector3(xx, PAV, zz), signf(xx - (CX.x + CX.y) * 0.5))
					g.end()
		1:
			# small things at the dog's height: bins, hydrants, benches, planters, a post box, bike racks
			for p: Vector3 in [Vector3(-40.0, PAV, -7.0), Vector3(-25.0, PAV, 7.0), Vector3(-3.5, PAV, -7.0), Vector3(17.0, PAV, 7.0), Vector3(33.5, PAV, -7.2), Vector3(-7.0, PAV, 20.0)]:
				g.begin(_k("detail", p.x, p.z))
				g.cyl(0.28, 0.9, p, Color(0.2, 0.32, 0.25), 0.92, 10)
				g.cyl(0.3, 0.08, p + Vector3(0, 0.9, 0), Color(0.15, 0.24, 0.19), 0.85, 10)
				g.end()
				ch.solid(Vector3(0.56, 1.0, 0.56), p + Vector3(0, 0.5, 0))
			for p: Vector3 in [Vector3(-46.0, PAV, 6.8), Vector3(-9.0, PAV, -6.8), Vector3(29.0, PAV, 6.8), Vector3(-21.3, PAV, 24.0)]:
				g.begin(_k("detail", p.x, p.z))
				g.cyl(0.15, 0.6, p, Color(0.85, 0.2, 0.15), 1.0, 8)
				g.sph(0.15, p + Vector3(0, 0.62, 0), Color(0.85, 0.2, 0.15), Vector3(1, 0.8, 1), 8, 3)
				g.cyl(0.2, 0.08, p + Vector3(0, 0.5, 0), Color(0.75, 0.15, 0.12), 1.0, 8)
				for s: float in [-1.0, 1.0]:
					g.rod(p + Vector3(0, 0.4, 0), p + Vector3(0.24 * s, 0.4, 0), 0.06, Color(0.75, 0.15, 0.12), 6)
				g.cyl(0.18, 0.06, p, Color(0.6, 0.12, 0.1), 1.0, 8)
				g.end()
				ch.solid(Vector3(0.4, 0.8, 0.4), p + Vector3(0, 0.4, 0))
			for p: Vector3 in [Vector3(-30.0, PAV, -10.0), Vector3(3.0, PAV, 10.0), Vector3(-41.0, PAV, 10.0)]:
				g.begin(_k("detail", p.x, p.z))
				var zs := -1.0 if p.z < 0 else 1.0
				g.box(Vector3(1.8, 0.06, 0.45), p + Vector3(0, 0.45, 0), C_WOOD)
				g.box(Vector3(1.8, 0.4, 0.06), p + Vector3(0, 0.75, 0.22 * zs), C_WOOD)
				for s: float in [-0.8, 0.8]:
					g.box(Vector3(0.06, 0.45, 0.45), p + Vector3(s, 0.22, 0), C_METAL)
				g.end()
				ch.solid(Vector3(1.9, 0.5, 0.5), p + Vector3(0, 0.25, 0))
			for p: Vector3 in [Vector3(-23.0, PAV, -10.0), Vector3(-5.0, PAV, -10.0), Vector3(-23.0, PAV, 10.0), Vector3(-5.0, PAV, 10.0), Vector3(36.5, PAV, -10.0), Vector3(36.5, PAV, 10.0)]:
				g.begin(_k("detail", p.x, p.z))
				g.slab(p + Vector3(-0.6, 0, -0.6), p + Vector3(0.6, 0.6, 0.6), Color(0.66, 0.62, 0.56))
				g.sph(0.55, p + Vector3(0, 0.85, 0), C_LEAF, Vector3(1, 0.7, 1), 8, 4)
				g.sph(0.15, p + Vector3(0.3, 1.1, 0.2), Color(0.95, 0.55, 0.65), Vector3.ONE, 6, 3)
				g.sph(0.13, p + Vector3(-0.25, 1.05, -0.25), Color(0.98, 0.85, 0.35), Vector3.ONE, 6, 3)
				g.end()
				ch.solid(Vector3(1.2, 0.7, 1.2), p + Vector3(0, 0.35, 0))
			# a post box (round, red, no crest) and a bike rack with one bike
			var pb := Vector3(-8.0, PAV, 10.2)
			g.begin(_k("detail", pb.x, pb.z))
			g.cyl(0.3, 1.3, pb, Color(0.8, 0.12, 0.1), 1.0, 10)
			g.sph(0.31, pb + Vector3(0, 1.3, 0), Color(0.8, 0.12, 0.1), Vector3(1, 0.5, 1), 10, 3)
			g.box(Vector3(0.3, 0.05, 0.05), pb + Vector3(0, 1.05, 0.3), C_DARK)
			var br := Vector3(-36.0, PAV, -10.2)
			for i in 3:
				g.beam(br + Vector3(i * 0.7, 0, 0), br + Vector3(i * 0.7, 0.75, 0), 0.05, 0.05, C_METAL)
			g.cyl(0.33, 0.04, br + Vector3(0.35, 0.36, 0.2), C_DARK, 1.0, 10, Basis.from_euler(Vector3(PI * 0.5, PI * 0.5, 0)))
			g.cyl(0.33, 0.04, br + Vector3(1.35, 0.36, 0.2), C_DARK, 1.0, 10, Basis.from_euler(Vector3(PI * 0.5, PI * 0.5, 0)))
			g.beam(br + Vector3(0.35, 0.36, 0.2), br + Vector3(0.9, 0.75, 0.2), 0.04, 0.04, Color(0.2, 0.55, 0.7))
			g.beam(br + Vector3(0.9, 0.75, 0.2), br + Vector3(1.35, 0.36, 0.2), 0.04, 0.04, Color(0.2, 0.55, 0.7))
			g.end()
			ch.solid(Vector3(0.6, 1.4, 0.6), pb + Vector3(0, 0.7, 0))
		2:
			# the news stand on the corner: a green hut, racks of papers and magazines (colours only)
			var ns := Vector3(-3.0, PAV, -9.3)
			g.begin(_k("build", ns.x, ns.z))
			g.slab(ns + Vector3(-1.4, 0, -0.9), ns + Vector3(1.4, 2.3, 0.9), C_GREEN)
			g.slab(ns + Vector3(-1.6, 2.3, -1.1), ns + Vector3(1.6, 2.5, 1.4), C_GREEN.darkened(0.2))
			g.slab(ns + Vector3(-1.3, 0.9, 0.9), ns + Vector3(1.3, 1.9, 0.95), Color(0.95, 0.9, 0.8))
			g.end()
			g.begin(_k("detail", ns.x, ns.z))
			for row in 3:
				for i in 6:
					g.box(Vector3(0.32, 0.4, 0.03), ns + Vector3(-1.05 + i * 0.42, 0.25 + row * 0.55, 1.0), Color.from_hsv(fmod(0.13 * (i + row * 3), 1.0), 0.6, 0.9), Basis.from_euler(Vector3(-0.2, 0, 0)))
			g.end()
			ch.solid(Vector3(2.9, 2.4, 1.9), ns + Vector3(0, 1.2, 0))
			# the hot food cart: a steel box on wheels, an umbrella in stripes, a steaming pot, a sausage on the sign
			var hc := Vector3(-27.0, PAV, 8.4)
			g.begin(_k("detail", hc.x, hc.z))
			g.slab(hc + Vector3(-1.0, 0.35, -0.55), hc + Vector3(1.0, 1.05, 0.55), Color(0.78, 0.8, 0.82))
			g.slab(hc + Vector3(-1.05, 1.05, -0.6), hc + Vector3(1.05, 1.1, 0.6), Color(0.6, 0.62, 0.64))
			for sx: float in [-0.7, 0.7]:
				g.cyl(0.3, 0.1, hc + Vector3(sx, 0.3, 0.6), C_DARK, 1.0, 10, Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
			g.rod(hc + Vector3(1.0, 0.8, 0), hc + Vector3(1.6, 0.85, 0), 0.03, C_METAL, 4)
			g.rod(hc + Vector3(0, 1.1, 0), hc + Vector3(0, 2.4, 0), 0.03, C_METAL, 4)
			for s in 8:
				var a0 := TAU * s / 8.0
				var a1 := TAU * (s + 1) / 8.0
				g.tri(hc + Vector3(0, 2.75, 0), hc + Vector3(cos(a0) * 1.4, 2.3, sin(a0) * 1.4), hc + Vector3(cos(a1) * 1.4, 2.3, sin(a1) * 1.4), Color(0.95, 0.75, 0.2) if s % 2 == 0 else Color(0.9, 0.25, 0.2))
			g.cyl(0.25, 0.3, hc + Vector3(-0.5, 1.1, 0), Color(0.7, 0.7, 0.72), 1.0, 8)
			g.sph(0.2, hc + Vector3(-0.5, 1.55, 0), Color(0.95, 0.95, 0.95, 0.4), Vector3(1, 0.6, 1), 6, 3)
			g.sph(0.18, hc + Vector3(0.4, 0.75, 0.56), Color(0.75, 0.35, 0.2), Vector3(2.2, 0.6, 0.4), 6, 3)
			g.box(Vector3(0.9, 0.06, 0.05), hc + Vector3(0.4, 0.72, 0.57), Color(0.95, 0.85, 0.6))
			g.end()
			ch.solid(Vector3(2.2, 1.2, 1.3), hc + Vector3(0, 0.6, 0))
			# the bus shelter (no bus: a bench, a glass roof, a map of colours)
			var bs := Vector3(19.0, PAV, 9.6)
			g.begin(_k("build", bs.x, bs.z))
			g.slab(bs + Vector3(-2.0, 2.4, -0.9), bs + Vector3(2.0, 2.5, 0.9), Color(0.3, 0.45, 0.55))
			for sx: float in [-1.9, 1.9]:
				g.box(Vector3(0.08, 2.4, 0.08), bs + Vector3(sx, 1.2, 0.7), C_METAL)
				g.box(Vector3(0.08, 2.4, 0.08), bs + Vector3(sx, 1.2, -0.7), C_METAL)
			g.slab(bs + Vector3(-1.9, 0.3, 0.75), bs + Vector3(1.9, 2.3, 0.8), Color(0.55, 0.68, 0.75))
			g.slab(bs + Vector3(-1.2, 0.45, 0.4), bs + Vector3(1.2, 0.5, 0.75), C_WOOD)
			g.slab(bs + Vector3(1.0, 0.6, 0.74), bs + Vector3(1.8, 2.0, 0.76), Color(0.95, 0.9, 0.75))
			g.end()
			ch.solid(Vector3(4.0, 2.4, 0.2), bs + Vector3(0, 1.2, 0.78))
			# corner bollards and the railings along the subway-style steps (a railed light well)
			for p: Vector3 in [Vector3(-22.5, PAV, -11.5), Vector3(-5.5, PAV, -11.5), Vector3(-22.5, PAV, 11.5), Vector3(-5.5, PAV, 11.5)]:
				pass
			for x: float in [-46.0, -44.5, -43.0, 33.8, 34.3, 34.8]:
				for zs: float in [-1.0, 1.0]:
					g.begin(_k("detail", x, zs))
					g.cyl(0.13, 0.85, Vector3(x, PAV, zs * (AV + 0.5)), C_DARK, 0.85, 8)
					g.sph(0.13, Vector3(x, PAV + 0.85, zs * (AV + 0.5)), C_DARK, Vector3.ONE, 8, 3)
					g.end()
			# a railed light well along the NE1 front (a cellar's skylight: the railing at her height)
			var lw := Rect2(-5.0, -11.0 + 0.3, 6.0, 1.2)
			g.begin(_k("detail", lw.position.x, lw.position.y))
			g.slab(Vector3(lw.position.x, PAV - 0.01, lw.position.y), Vector3(lw.end.x, PAV + 0.005, lw.end.y), Color(0.15, 0.15, 0.16))
			var x2 := lw.position.x
			while x2 <= lw.end.x + 0.01:
				g.box(Vector3(0.04, 0.95, 0.04), Vector3(x2, PAV + 0.48, lw.end.y), C_DARK)
				g.sph(0.05, Vector3(x2, PAV + 0.98, lw.end.y), C_GOLD, Vector3.ONE, 4, 2)
				x2 += 0.25
			g.box(Vector3(lw.size.x, 0.05, 0.05), Vector3(lw.get_center().x, PAV + 0.92, lw.end.y), C_DARK)
			g.end()
			ch.solid(Vector3(lw.size.x, 1.0, lw.size.y), Vector3(lw.get_center().x, PAV + 0.5, lw.get_center().y))

static func _lamp(g: CityGeo, p: Vector3, zs: float) -> void:
	g.cyl(0.11, 4.6, p, C_DARK, 0.6, 6)
	g.cyl(0.2, 0.5, p, C_DARK, 0.8, 6)
	g.beam(p + Vector3(0, 4.5, 0), p + Vector3(0, 4.7, -zs * 1.1), 0.08, 0.08, C_DARK)
	g.box(Vector3(0.36, 0.18, 0.6), p + Vector3(0, 4.62, -zs * 1.2), C_DARK)
	g.box(Vector3(0.3, 0.06, 0.5), p + Vector3(0, 4.52, -zs * 1.2), Color(1.0, 0.95, 0.8, CityGeo.A_LAMP))

static func _tree(g: CityGeo, p: Vector3) -> void:
	g.slab(p + Vector3(-0.7, 0.0, -0.7), p + Vector3(0.7, 0.03, 0.7), C_SOIL)
	g.rod(p, p + Vector3(0, 3.4, 0), 0.14, Color(0.4, 0.3, 0.22), 6, 0.6)
	g.sph(1.5, p + Vector3(0, 4.4, 0), C_LEAF, Vector3(1, 0.85, 1), 6, 3)
	g.sph(1.1, p + Vector3(0.6, 5.2, 0.3), C_LEAF2, Vector3(1, 0.8, 1), 5, 3)
	g.sph(0.9, p + Vector3(-0.7, 4.9, -0.4), C_LEAF.darkened(0.1), Vector3(1, 0.8, 1), 5, 3)

## Parked cars only (nothing that moves): a delivery van, three little cars, a long bus at its stop.
static func _cars(ch: CityChunk, g: CityGeo) -> void:
	var cars := [[Vector3(-42.0, 0, -4.8), Color(0.85, 0.3, 0.25), "car"], [Vector3(-35.0, 0, 4.8), Color(0.25, 0.5, 0.8), "car"],
		[Vector3(-1.0, 0, -4.8), Color(0.95, 0.8, 0.35), "van"], [Vector3(14.0, 0, 4.8), Color(0.3, 0.62, 0.4), "car"], [Vector3(22.0, 0, -4.8), Color(0.94, 0.94, 0.92), "car"]]
	for c in cars:
		var p: Vector3 = c[0]
		var col: Color = c[1]
		g.begin(_k("build", p.x, p.z))
		if c[2] == "van":
			g.slab(p + Vector3(-2.6, 0.45, -1.0), p + Vector3(1.4, 2.5, 1.0), col)
			g.slab(p + Vector3(1.4, 0.45, -1.0), p + Vector3(2.5, 1.7, 1.0), col)
			g.slab(p + Vector3(1.35, 1.7, -0.95), p + Vector3(2.2, 2.3, 0.95), col.darkened(0.1))
			g.slab(p + Vector3(1.6, 1.75, -0.96), p + Vector3(2.15, 2.25, 0.96), Color(0.25, 0.32, 0.4))
			g.slab(p + Vector3(-2.0, 1.0, -1.01), p + Vector3(1.0, 2.0, -1.0), Color(0.9, 0.5, 0.2))
			g.sph(0.35, p + Vector3(-0.5, 1.5, -1.02), Color(0.98, 0.9, 0.6), Vector3(1.2, 0.8, 0.1), 8, 3)
		else:
			g.slab(p + Vector3(-1.9, 0.35, -0.85), p + Vector3(1.9, 0.95, 0.85), col)
			g.slab(p + Vector3(-1.1, 0.95, -0.78), p + Vector3(0.9, 1.5, 0.78), col.lightened(0.05))
			g.slab(p + Vector3(-1.05, 1.0, -0.79), p + Vector3(0.85, 1.42, 0.79), Color(0.25, 0.32, 0.4))
			g.slab(p + Vector3(1.88, 0.55, -0.6), p + Vector3(1.92, 0.75, -0.35), Color(1.0, 0.95, 0.8, CityGeo.A_LAMP))
			g.slab(p + Vector3(1.88, 0.55, 0.35), p + Vector3(1.92, 0.75, 0.6), Color(1.0, 0.95, 0.8, CityGeo.A_LAMP))
		for wx: float in [-1.3, 1.3]:
			for wz: float in [-0.85, 0.85]:
				g.cyl(0.36, 0.22, p + Vector3(wx, 0.36, wz - 0.11 * signf(wz) + 0.0), C_DARK, 1.0, 8, Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
		g.end()
		ch.solid(Vector3(5.0 if c[2] == "van" else 3.8, 2.0, 2.0), p + Vector3(0, 1.0, 0))

## The chunk's open ends: the avenue's west end closed by a builders' hoarding (bright boards with
## pictures), the cross street's north end by a park railing and gate, its south end by a hoarding.
## Behind them the city goes on (CityFar's shells). Solid to the dog; the camera passes above.
static func _edges(ch: CityChunk, g: CityGeo) -> void:
	g.begin("edge|w")
	# WEST (5 Dec, second shift: no painted fence): the avenue runs on under a railway bridge, between the
	# next blocks, into the haze. Under the bridge a row of big stone planters with bollards between them
	# closes the road to her at dog height; the eye goes over them and on down the avenue.
	var x := X0 + 0.7
	_bridge(g, x - 1.2, -AV_P - 0.4, AV_P + 0.4)
	_planters(g, Vector3(x, 0.0, -AV_P + 0.9), Vector3(x, 0.0, AV_P - 0.9), true)
	ch.solid(Vector3(0.9, 2.6, AV_P * 2.0), Vector3(x, 1.3, 0))
	ch.solid(Vector3(0.9, 4.0, AV_P * 2.0), Vector3(x, 4.6, 0), Mk.L_CAM_SKIP)
	g.end()
	g.begin("edge|ne")
	# north: the park railing across the cross street (tall iron rails, a closed gate with gold tips)
	var zn := Z0 + 0.3
	var xx := CX_P.x
	while xx <= CX_P.y + 0.01:
		g.box(Vector3(0.05, 1.8, 0.05), Vector3(xx, 0.9, zn), C_DARK)
		g.sph(0.06, Vector3(xx, 1.82, zn), C_GOLD, Vector3(1, 1.6, 1), 4, 2)
		xx += 0.22
	g.box(Vector3(CX_P.y - CX_P.x, 0.06, 0.06), Vector3((CX_P.x + CX_P.y) * 0.5, 1.6, zn), C_DARK)
	g.box(Vector3(CX_P.y - CX_P.x, 0.06, 0.06), Vector3((CX_P.x + CX_P.y) * 0.5, 0.3, zn), C_DARK)
	for gx: float in [CX.x + 1.0, CX.y - 1.0]:
		g.box(Vector3(0.3, 2.4, 0.3), Vector3(gx, 1.2, zn), Color(0.7, 0.66, 0.6))
		g.sph(0.2, Vector3(gx, 2.5, zn), Color(0.7, 0.66, 0.6), Vector3.ONE, 6, 3)
	ch.solid(Vector3(CX_P.y - CX_P.x, 2.0, 0.4), Vector3((CX_P.x + CX_P.y) * 0.5, 1.0, zn))
	ch.solid(Vector3(CX_P.y - CX_P.x, 4.0, 0.4), Vector3((CX_P.x + CX_P.y) * 0.5, 4.0, zn), Mk.L_CAM_SKIP)
	g.end()
	g.begin("edge|se")
	# south: the cross street closed by the same planters and bollards (the road runs on beyond between the blocks)
	var zs := Z1 - 0.7
	_planters(g, Vector3(CX_P.x + 0.9, 0.0, zs), Vector3(CX_P.y - 0.9, 0.0, zs), false)
	g.end()
	ch.solid(Vector3(CX_P.y - CX_P.x, 2.6, 0.9), Vector3((CX_P.x + CX_P.y) * 0.5, 1.3, zs))
	ch.solid(Vector3(CX_P.y - CX_P.x, 4.0, 0.9), Vector3((CX_P.x + CX_P.y) * 0.5, 4.6, zs), Mk.L_CAM_SKIP)
	# and the backs of the chunk: nobody reaches them (the buildings close it), but the dog never walks off the edge
	ch.solid(Vector3(0.4, 6.0, Z1 - Z0), Vector3(X0 - 0.2, 3.0, 0))

## A railway bridge across the avenue at x: iron girders painted dark green with a row of rivets, a
## parapet, brick abutments against the end buildings, a lamp under it each side.
static func _bridge(g: CityGeo, x: float, z0: float, z1: float) -> void:
	var under := 6.4
	var green := Color(0.2, 0.36, 0.3)
	var brick := C_BRICK.darkened(0.1)
	# the abutments (against the buildings' ends), the deck, the girders each side
	for zz: Array in [[z0 - 1.6, z0], [z1, z1 + 1.6]]:
		g.slab(Vector3(x - 1.6, 0.0, zz[0]), Vector3(x + 1.6, under + 2.4, zz[1]), brick)
		g.slab(Vector3(x - 1.75, under - 0.3, zz[0] - 0.1), Vector3(x + 1.75, under, zz[1] + 0.1), C_STONE)
	g.slab(Vector3(x - 1.5, under, z0), Vector3(x + 1.5, under + 0.35, z1), C_DARK)
	for sx: float in [-1.5, 1.5]:
		g.slab(Vector3(x + sx - 0.12, under - 0.25, z0), Vector3(x + sx + 0.12, under + 1.7, z1), green)
		g.slab(Vector3(x + sx - 0.16, under + 1.6, z0), Vector3(x + sx + 0.16, under + 1.8, z1), green.darkened(0.2))
		var zz2 := z0 + 0.6
		while zz2 < z1:
			g.box(Vector3(0.06, 1.7, 0.14), Vector3(x + sx * 1.06, under + 0.72, zz2), green.lightened(0.12))
			zz2 += 1.5
	# a lamp under the bridge each side (it is dark under there)
	for zz3: float in [z0 + 1.2, z1 - 1.2]:
		g.sph(0.22, Vector3(x, under - 0.45, zz3), Color(1.0, 0.9, 0.6, CityGeo.A_LAMP), Vector3.ONE, 6, 3)

## A row of big round stone planters with flowers and short bollards between them.
static func _planters(g: CityGeo, a: Vector3, b: Vector3, along_z: bool) -> void:
	var L := a.distance_to(b)
	var n := int(L / 2.0) + 1
	var rng := RandomNumberGenerator.new()
	rng.seed = int(a.x * 7.0 + a.z * 13.0)
	for i in n:
		var p := a.lerp(b, float(i) / maxf(n - 1, 1))
		var y := PAV if absf(p.z) > AV or not along_z else 0.0
		if not along_z and (p.x > CX.x and p.x < CX.y):
			y = 0.0
		p.y = y
		g.cyl(0.72, 0.8, p, Color(0.66, 0.62, 0.56), 1.1, 8)
		g.cyl(0.78, 0.1, p + Vector3(0, 0.8, 0), Color(0.74, 0.7, 0.64), 1.0, 8)
		g.sph(0.66, p + Vector3(0, 1.05, 0), C_LEAF, Vector3(1, 0.62, 1), 6, 3)
		for f in 3:
			var ang := rng.randf() * TAU
			g.sph(0.16, p + Vector3(cos(ang) * 0.45, 1.25, sin(ang) * 0.45), Color.from_hsv(rng.randf(), 0.55, 0.95), Vector3.ONE, 4, 2)
		if i < n - 1:
			var q := a.lerp(b, (i + 0.5) / maxf(n - 1, 1))
			q.y = y
			g.cyl(0.13, 0.9, q, C_DARK, 0.9, 6)
			g.sph(0.14, q + Vector3(0, 0.92, 0), C_GOLD, Vector3(1, 0.7, 1), 4, 2)

## Every shop's door, 0.9 m out in front of it (the rule tests look straight up from here).
static func door_points() -> Array:
	var out := []
	for b in BUILDINGS:
		for side in (b.shops as Dictionary):
			var kinds: Array = b.shops[side]
			var f: Array = _faces(b.r)[side]
			var a: Vector3 = f[0]
			var e: Vector3 = f[1]
			var nrm: Vector3 = f[2]
			var L := a.distance_to(e)
			var w := minf(8.0, L / kinds.size() - 0.6)
			var hw := w * 0.5
			for k in kinds.size():
				var c: Vector3 = a + (e - a) / L * (L * (k + 0.5) / kinds.size())
				var lx := Vector3.UP.cross(nrm)
				var door_x := 0.0 if kinds[k] == "door" else (hw - 1.75 if k % 2 == 0 else -hw + 1.75)
				out.append([str(b.id) + ":" + side + str(k) + ":" + str(kinds[k]), c + lx * door_x + nrm * 0.9])
	return out

## Windows in this chunk (counted from the pattern's pitches, for the notes).
static func window_count() -> Dictionary:
	var total := 0
	var floors := 0
	for b in BUILDINGS:
		var r: Rect2 = b.r
		var pitch := 1.6 if float(b.col.a) > 0.85 else (2.7 if float(b.col.a) > 0.75 else 1.5)
		var nf := int(b.fl) - 1
		floors += int(b.fl)
		total += int(2.0 * (r.size.x + r.size.y) / pitch) * nf
	return {"windows": total, "floors": floors, "buildings": BUILDINGS.size()}
