class_name CityRoof
extends RefCounted
## THE ROOF CHUNK: the top of the tower, built while the lift rides up. A garden
## on the roof: a lawn, flower beds along an open railing, two trees in tubs, a
## pergola over a bench (someone sits there), a bird bath, a telescope pointing
## at the statue, a vegetable bed, the lift's hut. Below it, the whole city
## (CityFar's shapes: the street chunk is let go while she is up here).

const C_DECK := Color(0.52, 0.48, 0.43)
const C_RAIL := Color(0.25, 0.28, 0.3)

static func plan(ch: CityChunk, host: Node3D) -> Array:
	var g: CityGeo = ch.geo
	var jobs: Array = []
	jobs.append(func(): _deck(ch, g))
	jobs.append(func(): _walls(ch, g))
	jobs.append(func(): _hut(ch, g))
	jobs.append(func(): _railing(ch, g))
	jobs.append(func(): _garden(ch, g, 0))
	jobs.append(func(): _garden(ch, g, 1))
	jobs.append(func(): g.finish("roof|build", ch.root, true))
	jobs.append(func(): g.finish("roof|detail", ch.root, false, 40.0))
	jobs.append(func(): g.finish("roof|walls", ch.root, false))
	jobs.append(func(): host.call("roof_movers", ch))
	return jobs

static func _deck(ch: CityChunk, g: CityGeo) -> void:
	var R := CityStreet.roof_y()
	var T := CityStreet.TOP
	g.begin("roof|build")
	g.slab(Vector3(T.position.x - 0.25, R - 0.45, T.position.y - 0.25), Vector3(T.end.x + 0.25, R, T.end.y + 0.25), C_DECK)
	# paving joints
	var x := T.position.x + 1.0
	while x < T.end.x:
		g.slab(Vector3(x - 0.03, R, T.position.y), Vector3(x + 0.03, R + 0.006, T.end.y), C_DECK.darkened(0.12))
		x += 1.0
	g.end()
	ch.solid(Vector3(T.size.x + 0.5, 0.6, T.size.y + 0.5), Vector3(T.get_center().x, R - 0.3, T.get_center().y))

## The tower's top 20 m under the roof, so looking over the edge the walls go down (the rest is far).
static func _walls(_ch: CityChunk, g: CityGeo) -> void:
	var R := CityStreet.roof_y()
	var T := CityStreet.TOP
	g.begin("roof|walls")
	g.slab(Vector3(T.position.x, R - 20.0, T.position.y), Vector3(T.end.x, R - 0.45, T.end.y), CityStreet.BUILDINGS[5].col)
	g.slab(Vector3(T.position.x - 0.08, R - 16.2, T.position.y - 0.08), Vector3(T.end.x + 0.08, R - 15.96, T.end.y + 0.08), Color(0.78, 0.74, 0.66))
	g.end()

## The lift's hut round the car: three walls and a roof, the doorway to the south, a mast.
static func _hut(ch: CityChunk, g: CityGeo) -> void:
	var R := CityStreet.roof_y()
	var L := CityStreet.LIFT
	var c := Color(0.82, 0.78, 0.7)
	var x0 := L.position.x - 0.5
	var x1 := L.end.x + 0.5
	var z0 := L.position.y - 0.4
	var z1 := L.end.y + 0.4
	var lx := L.get_center().x
	g.begin("roof|build")
	g.slab(Vector3(x0, R, z0), Vector3(x1, R + 3.4, L.position.y), c)
	g.slab(Vector3(x0, R, L.position.y), Vector3(L.position.x, R + 3.4, z1), c)
	g.slab(Vector3(L.end.x, R, L.position.y), Vector3(x1, R + 3.4, z1), c)
	g.slab(Vector3(L.position.x, R, L.end.y), Vector3(lx - 0.8, R + 3.4, z1), c)
	g.slab(Vector3(lx + 0.8, R, L.end.y), Vector3(L.end.x, R + 3.4, z1), c)
	g.slab(Vector3(lx - 0.8, R + 2.6, L.end.y), Vector3(lx + 0.8, R + 3.4, z1), c)
	g.slab(Vector3(x0 - 0.2, R + 3.4, z0 - 0.2), Vector3(x1 + 0.2, R + 3.6, z1 + 0.2), Color(0.6, 0.58, 0.55))
	g.rod(Vector3(lx, R + 3.6, (z0 + z1) * 0.5), Vector3(lx, R + 15.0, (z0 + z1) * 0.5), 0.2, Color(0.9, 0.9, 0.9), 5, 0.25)
	# the brass round the doorway, the call button
	g.slab(Vector3(lx - 0.95, R, z1), Vector3(lx - 0.8, R + 2.75, z1 + 0.06), CityStreet.C_GOLD)
	g.slab(Vector3(lx + 0.8, R, z1), Vector3(lx + 0.95, R + 2.75, z1 + 0.06), CityStreet.C_GOLD)
	g.slab(Vector3(lx - 0.95, R + 2.6, z1), Vector3(lx + 0.95, R + 2.75, z1 + 0.06), CityStreet.C_GOLD)
	g.end()
	ch.solid(Vector3(x1 - x0, 3.4, L.position.y - z0), Vector3(lx, R + 1.7, (z0 + L.position.y) * 0.5))
	ch.solid(Vector3(L.position.x - x0, 3.4, z1 - L.position.y), Vector3((x0 + L.position.x) * 0.5, R + 1.7, (L.position.y + z1) * 0.5))
	ch.solid(Vector3(x1 - L.end.x, 3.4, z1 - L.position.y), Vector3((L.end.x + x1) * 0.5, R + 1.7, (L.position.y + z1) * 0.5))
	ch.solid(Vector3(lx - 0.8 - L.position.x, 3.4, z1 - L.end.y), Vector3((L.position.x + lx - 0.8) * 0.5, R + 1.7, (L.end.y + z1) * 0.5))
	ch.solid(Vector3(L.end.x - lx - 0.8, 3.4, z1 - L.end.y), Vector3((lx + 0.8 + L.end.x) * 0.5, R + 1.7, (L.end.y + z1) * 0.5))

## An open railing all round (she looks through it at the city), solid to her up high.
static func _railing(ch: CityChunk, g: CityGeo) -> void:
	var R := CityStreet.roof_y()
	var T := CityStreet.TOP.grow(-0.2)
	g.begin("roof|build")
	var corners := [Vector3(T.position.x, R, T.position.y), Vector3(T.end.x, R, T.position.y), Vector3(T.end.x, R, T.end.y), Vector3(T.position.x, R, T.end.y)]
	for k in 4:
		var a: Vector3 = corners[k]
		var b: Vector3 = corners[(k + 1) % 4]
		var L := a.distance_to(b)
		var n := int(L / 1.2)
		for i in n + 1:
			var p := a.lerp(b, float(i) / n)
			g.box(Vector3(0.06, 1.15, 0.06), p + Vector3(0, 0.58, 0), C_RAIL)
		g.beam(a + Vector3(0, 1.15, 0), b + Vector3(0, 1.15, 0), 0.1, 0.06, C_RAIL)
		g.beam(a + Vector3(0, 0.6, 0), b + Vector3(0, 0.6, 0), 0.04, 0.04, C_RAIL)
		g.beam(a + Vector3(0, 0.1, 0), b + Vector3(0, 0.1, 0), 0.04, 0.04, C_RAIL)
		var mid := (a + b) * 0.5
		var size := Vector3(L + 0.4, 1.4, 0.4) if absf(a.z - b.z) < 0.1 else Vector3(0.4, 1.4, L + 0.4)
		ch.solid(size, mid + Vector3(0, 0.7, 0))
		ch.solid(Vector3(size.x, 4.0, size.z), mid + Vector3(0, 3.4, 0), Mk.L_CAM_SKIP)
	g.end()

static func _garden(ch: CityChunk, g: CityGeo, part: int) -> void:
	var R := CityStreet.roof_y()
	var T := CityStreet.TOP
	if part == 0:
		g.begin("roof|build")
		# the lawn, west of the hut, with a stepping-stone path
		g.slab(Vector3(T.position.x + 0.8, R, T.position.y + 0.8), Vector3(18.5, R + 0.08, T.end.y - 0.8), Color(0.36, 0.56, 0.28))
		for k in 6:
			g.cyl(0.35, 0.03, Vector3(13.5 + k * 1.0, R + 0.08, -19.5 + sin(k * 0.9) * 0.8), Color(0.75, 0.72, 0.66), 1.0, 8)
		# two trees in big tubs
		for p: Vector3 in [Vector3(13.2, R, -23.0), Vector3(13.2, R, -16.0)]:
			g.cyl(0.8, 0.8, p, Color(0.55, 0.4, 0.3), 1.1, 10)
			g.rod(p + Vector3(0, 0.8, 0), p + Vector3(0, 2.4, 0), 0.1, Color(0.4, 0.3, 0.22), 5)
			g.sph(1.2, p + Vector3(0, 3.0, 0), CityStreet.C_LEAF, Vector3(1, 0.9, 1), 8, 4)
			g.sph(0.8, p + Vector3(0.4, 3.6, 0.2), CityStreet.C_LEAF2, Vector3.ONE, 7, 3)
			ch.solid(Vector3(1.7, 0.9, 1.7), p + Vector3(0, 0.45, 0))
		# the pergola over the bench, east of the hut
		var pc := Vector3(28.5, R, -18.0)
		for dx: float in [-2.0, 2.0]:
			for dz: float in [-1.2, 1.2]:
				g.box(Vector3(0.16, 2.6, 0.16), pc + Vector3(dx, 1.3, dz), Color(0.92, 0.9, 0.86))
		for k in 7:
			g.box(Vector3(0.1, 0.12, 2.9), pc + Vector3(-1.8 + k * 0.6, 2.66, 0), Color(0.92, 0.9, 0.86))
		for dz: float in [-1.2, 1.2]:
			g.box(Vector3(4.4, 0.14, 0.12), pc + Vector3(0, 2.55, dz), Color(0.92, 0.9, 0.86))
		g.box(Vector3(2.4, 0.06, 0.5), pc + Vector3(0, 0.45, -0.7), CityStreet.C_WOOD)
		g.box(Vector3(2.4, 0.45, 0.06), pc + Vector3(0, 0.75, -0.95), CityStreet.C_WOOD)
		for sx: float in [-1.1, 1.1]:
			g.box(Vector3(0.06, 0.45, 0.5), pc + Vector3(sx, 0.22, -0.7), CityStreet.C_METAL)
		ch.solid(Vector3(2.5, 0.5, 0.6), pc + Vector3(0, 0.25, -0.7))
		# a climbing rose over the pergola (round pink and green clumps)
		for k in 6:
			g.sph(0.45, pc + Vector3(-1.9 + k * 0.75, 2.85, -1.2 + (k % 2) * 2.4), CityStreet.C_LEAF2 if k % 2 == 0 else Color(0.92, 0.55, 0.65), Vector3(1.2, 0.6, 1), 6, 3)
		g.end()
	else:
		g.begin("roof|detail")
		# flower beds along the south railing
		for k in 5:
			var p := Vector3(T.position.x + 2.0 + k * 3.9, R, T.end.y - 1.0)
			g.slab(p + Vector3(-1.4, 0, -0.4), p + Vector3(1.4, 0.5, 0.4), Color(0.62, 0.5, 0.4))
			for f in 6:
				g.sph(0.1, p + Vector3(-1.1 + f * 0.44, 0.58, 0.0), Color.from_hsv(fmod(0.95 + 0.11 * (f + k), 1.0), 0.6, 0.85), Vector3.ONE, 6, 3)
				g.sph(0.14, p + Vector3(-1.1 + f * 0.44, 0.5, 0.05), CityStreet.C_LEAF2, Vector3(1, 0.6, 1), 6, 3)
			ch.solid(Vector3(2.8, 0.55, 0.8), p + Vector3(0, 0.27, 0))
		# the bird bath and the telescope on its stand, pointing at the island
		var bb := Vector3(16.0, R, -19.5)
		g.cyl(0.14, 0.8, bb, Color(0.85, 0.83, 0.78), 0.8, 8)
		g.cyl(0.45, 0.12, bb + Vector3(0, 0.8, 0), Color(0.85, 0.83, 0.78), 1.1, 10)
		g.cyl(0.38, 0.01, bb + Vector3(0, 0.92, 0), Color(0.4, 0.6, 0.75, CityGeo.A_WATER), 1.0, 10)
		var ts := Vector3(30.8, R, -15.2)
		for k in 3:
			var a := TAU * k / 3.0
			g.rod(ts + Vector3(cos(a) * 0.35, 0, sin(a) * 0.35), ts + Vector3(0, 1.1, 0), 0.03, C_RAIL, 4)
		g.rod(ts + Vector3(-0.35, 1.15, 0.1), ts + Vector3(0.45, 1.35, 0.0), 0.1, Color(0.85, 0.65, 0.3), 8, 0.7)
		# the vegetable bed: rows of round green heads
		g.slab(Vector3(24.0, R, -24.3), Vector3(31.0, R + 0.4, -22.3), Color(0.55, 0.42, 0.3))
		for r in 2:
			for k in 8:
				g.sph(0.2, Vector3(24.5 + k * 0.85, R + 0.5, -23.8 + r * 1.0), CityStreet.C_LEAF2.lightened(0.1 * (k % 2)), Vector3(1, 0.7, 1), 6, 3)
		ch.solid(Vector3(7.0, 0.5, 2.0), Vector3(27.5, R + 0.25, -23.3))
		# a watering can on the lawn
		g.cyl(0.15, 0.25, Vector3(17.5, R + 0.08, -16.0), Color(0.3, 0.55, 0.4), 0.9, 8)
		g.rod(Vector3(17.6, R + 0.2, -16.0), Vector3(17.95, R + 0.4, -16.0), 0.025, Color(0.3, 0.55, 0.4), 4)
		g.end()
