class_name CityIsland
extends RefCounted
## THE ISLAND CHUNK, built a little every frame while the ferry crosses. Simple for
## now, as the brief says: a lawn, a path, a landing stage, a sea wall with a
## railing all round (she cannot fall in), trees and benches, and the statue on
## her star-shaped base (CityStatue). Steps down to the water by the landing.

const PAV := 0.12
const GROUND := Rect2(158.0, -30.0, 76.0, 60.0)       # x 158..234, z -30..30 (5 Dec: wider, for her at 1.8 times)
const STAGE := Rect2(149.4, -2.2, 8.6, 4.4)           # the landing stage: x 149.4..158, where the ferry's bow lies
const STATUE_AT := Vector3(206.0, PAV, 0.0)       # far enough from the lawn that she stands whole in the frame
const RING := 22.0                                    # the path round her star
const LOOKOUT := Vector3(161.5, PAV, 0.0)             # the one spot on the path: she towers over the dog from here
const STATUE_YAW := PI * 0.5                          # she faces west, toward the quay and the city
const STEPS := Vector2(158.0, 6.0)                    # the steps down to the water: x at the wall, z start
const TREES := [Vector3(166.0, PAV, -20.0), Vector3(170.0, PAV, 19.0), Vector3(226.0, PAV, -24.0), Vector3(227.0, PAV, 24.0), Vector3(182.0, PAV, -24.0), Vector3(178.0, PAV, 24.0)]
const C_LAWN := Color(0.25, 0.4, 0.2)
const C_PATH := Color(0.58, 0.53, 0.45)
const C_WALL := Color(0.62, 0.6, 0.56)

static var grey := false             # step 4: grey boxes first (a statue of boxes)

static func plan(ch: CityChunk, host: Node3D) -> Array:
	var g: CityGeo = ch.geo
	var jobs: Array = []
	jobs.append(func(): _ground(ch, g))
	jobs.append(func(): _edge(ch, g))
	jobs.append(func(): _things(ch, g))
	jobs.append(func(): g.finish("isl|ground", ch.root, false))
	jobs.append(func(): g.finish("isl|build", ch.root, true))
	jobs.append(func(): g.finish("isl|detail", ch.root, false, 40.0))
	# the statue, in parts small enough for a frame each, each its own mesh
	for part in CityStatue.PARTS:
		jobs.append(func(): CityStatue.build_part(g, part, Vector3.ZERO, STATUE_YAW, grey))
		jobs.append(func(): CityStatue.place(g.finish("statue|" + part, ch.root, part in ["base", "pedestal"]), STATUE_AT))
	jobs.append(func(): CityStatue.solids(ch, STATUE_AT, STATUE_YAW))
	jobs.append(func(): host.call("island_movers", ch))
	return jobs

static func _ground(ch: CityChunk, g: CityGeo) -> void:
	var I := GROUND
	g.begin("isl|ground")
	g.slab(Vector3(I.position.x, CityStreet.WATER_Y - 2.0, I.position.y), Vector3(I.end.x, PAV - 0.02, I.end.y), C_WALL)
	g.slab(Vector3(I.position.x + 0.6, PAV - 0.02, I.position.y + 0.6), Vector3(I.end.x - 0.6, PAV, I.end.y - 0.6), C_LAWN)
	# the path from the landing to the statue's star, and round it
	g.slab(Vector3(I.position.x, PAV, -1.6), Vector3(STATUE_AT.x - RING, PAV + 0.015, 1.6), C_PATH)
	for k in 36:
		var a := TAU * k / 36.0
		var p := STATUE_AT + Vector3(cos(a) * RING, 0.015, sin(a) * RING)
		g.box(Vector3(1.8, 0.03, 4.0), p, C_PATH, Basis.from_euler(Vector3(0, -a, 0)))
	# the lookout: a round of pale stone in the path, a ring of low flowers round its far half
	g.cyl(2.2, 0.03, LOOKOUT + Vector3(0, 0.01, 0), Color(0.72, 0.68, 0.6), 1.0, 16)
	g.cyl(1.3, 0.035, LOOKOUT + Vector3(0, 0.012, 0), Color(0.62, 0.56, 0.46), 1.0, 12)
	# (small: at 0.22 m they read as big lumps right in front of the lens)
	for k in 15:
		var a3 := PI * 0.5 + PI * (k + 0.5) / 15.0
		var fp := LOOKOUT + Vector3(cos(a3) * -2.5, 0.0, sin(a3) * 2.5)
		g.sph(0.09, fp + Vector3(0, 0.1, 0), Color.from_hsv(fmod(0.95 + 0.07 * k, 1.0), 0.55, 0.95), Vector3.ONE, 5, 2)
		g.sph(0.12, fp + Vector3(0, 0.04, 0), CityStreet.C_LEAF2, Vector3(1, 0.5, 1), 5, 2)
	# lawn stripes (mown)
	var z := I.position.y + 1.0
	var k2 := 0
	while z < I.end.y - 1.0:
		if k2 % 2 == 0:
			g.slab(Vector3(I.position.x + 0.8, PAV, z), Vector3(STATUE_AT.x - RING - 2.0, PAV + 0.005, z + 2.0), C_LAWN.lightened(0.06))
		z += 2.0
		k2 += 1
	# the landing stage: planks on posts
	var S := STAGE
	g.slab(Vector3(S.position.x, PAV - 0.25, S.position.y), Vector3(S.end.x, PAV, S.end.y), Color(0.55, 0.42, 0.3))
	var x := S.position.x + 0.3
	while x < S.end.x:
		g.slab(Vector3(x - 0.02, PAV, S.position.y), Vector3(x + 0.02, PAV + 0.004, S.end.y), Color(0.4, 0.3, 0.22))
		x += 0.35
	for px: float in [S.position.x + 0.3, S.position.x + 4.3]:
		for pz: float in [S.position.y + 0.2, S.end.y - 0.2]:
			g.cyl(0.18, 2.0, Vector3(px, CityStreet.WATER_Y - 1.0, pz), Color(0.4, 0.3, 0.22), 1.0, 6)
	g.end()
	ch.solid(Vector3(I.size.x, 1.0, I.size.y), Vector3(I.get_center().x, PAV - 0.5, I.get_center().y))
	ch.solid(Vector3(S.size.x, 0.5, S.size.y), Vector3(S.get_center().x, PAV - 0.25, S.get_center().y))

## The sea wall's railing all round but for the landing; the stage's rails; the steps behind a chain.
static func _edge(ch: CityChunk, g: CityGeo) -> void:
	var I := GROUND.grow(-0.3)
	var S := STAGE
	g.begin("isl|build")
	var runs := [
		[Vector3(I.position.x, PAV, I.position.y), Vector3(I.end.x, PAV, I.position.y)],
		[Vector3(I.end.x, PAV, I.position.y), Vector3(I.end.x, PAV, I.end.y)],
		[Vector3(I.end.x, PAV, I.end.y), Vector3(I.position.x, PAV, I.end.y)],
		[Vector3(I.position.x, PAV, I.end.y), Vector3(I.position.x, PAV, STEPS.y + 2.6)],
		[Vector3(I.position.x, PAV, STEPS.y - 0.2), Vector3(I.position.x, PAV, S.end.y)],
		[Vector3(I.position.x, PAV, S.position.y), Vector3(I.position.x, PAV, I.position.y)],
		[Vector3(S.position.x + 0.4, PAV, S.position.y + 0.1), Vector3(S.end.x, PAV, S.position.y + 0.1)],
		[Vector3(S.position.x + 0.4, PAV, S.end.y - 0.1), Vector3(S.end.x, PAV, S.end.y - 0.1)],
	]
	for r in runs:
		var a: Vector3 = r[0]
		var b: Vector3 = r[1]
		var L := a.distance_to(b)
		var n := maxi(1, int(L / 1.6))
		for i in n + 1:
			g.box(Vector3(0.08, 1.0, 0.08), a.lerp(b, float(i) / n) + Vector3(0, 0.5, 0), CityStreet.C_GREEN)
		g.beam(a + Vector3(0, 1.0, 0), b + Vector3(0, 1.0, 0), 0.09, 0.07, CityStreet.C_GREEN)
		g.beam(a + Vector3(0, 0.5, 0), b + Vector3(0, 0.5, 0), 0.05, 0.05, CityStreet.C_GREEN)
		var size := Vector3(L + 0.3, 1.4, 0.4) if absf(a.z - b.z) < 0.1 else Vector3(0.4, 1.4, L + 0.3)
		ch.solid(size, (a + b) * 0.5 + Vector3(0, 0.7, 0))
		ch.solid(Vector3(size.x, 4.0, size.z), (a + b) * 0.5 + Vector3(0, 3.4, 0), Mk.L_CAM_SKIP)
	# the steps down to the water (the dog climbs out here if she ever goes in), a chain across their top
	for k in 7:
		var y := PAV - 0.2 * (k + 1)
		g.slab(Vector3(I.position.x - 0.35 * (k + 1), y - 0.2, STEPS.y), Vector3(I.position.x + 0.3, y, STEPS.y + 2.4), Color(0.6, 0.58, 0.54))
	for i in 6:
		g.sph(0.05, Vector3(I.position.x, PAV + 0.82 - 0.12 * sin(PI * (i + 0.5) / 6.0), STEPS.y - 0.1 + 2.6 * (i + 0.5) / 6.0), Color(0.75, 0.7, 0.3), Vector3(1, 0.6, 1.8), 6, 3)
	ch.solid(Vector3(0.4, 1.4, 2.8), Vector3(I.position.x, PAV + 0.7, STEPS.y + 1.2))
	ch.solid(Vector3(0.4, 4.0, 2.8), Vector3(I.position.x, PAV + 3.4, STEPS.y + 1.2), Mk.L_CAM_SKIP)
	# the end of the stage: a rail across, but for the bow's gap
	g.end()

static func _things(ch: CityChunk, g: CityGeo) -> void:
	g.begin("isl|build")
	for p in TREES:
		g.rod(p, p + Vector3(0, 3.0, 0), 0.22, Color(0.4, 0.3, 0.22), 6, 0.7)
		g.sph(2.2, p + Vector3(0, 4.2, 0), CityStreet.C_LEAF, Vector3(1, 0.85, 1), 8, 4)
		g.sph(1.5, p + Vector3(0.9, 5.2, 0.3), CityStreet.C_LEAF2, Vector3.ONE, 7, 4)
		ch.solid(Vector3(0.6, 3.0, 0.6), p + Vector3(0, 1.5, 0))
	# lamps along the path
	for x: float in [163.0, 171.0, 179.0]:
		for zs: float in [-2.4, 2.4]:
			var p := Vector3(x, PAV, zs)
			g.cyl(0.08, 3.4, p, CityStreet.C_DARK, 0.7, 6)
			g.sph(0.24, p + Vector3(0, 3.55, 0), Color(1.0, 0.95, 0.8, CityGeo.A_LAMP), Vector3.ONE, 8, 4)
			ch.solid(Vector3(0.25, 3.0, 0.25), p + Vector3(0, 1.5, 0))
	g.end()
	g.begin("isl|detail")
	# benches facing the statue
	for p: Vector3 in [Vector3(176.0, PAV, -6.0), Vector3(176.0, PAV, 6.0)]:
		g.box(Vector3(0.45, 0.06, 1.8), p + Vector3(0, 0.45, 0), CityStreet.C_WOOD)
		g.box(Vector3(0.06, 0.45, 1.8), p + Vector3(-0.25, 0.72, 0), CityStreet.C_WOOD)
		for s: float in [-0.75, 0.75]:
			g.box(Vector3(0.45, 0.45, 0.06), p + Vector3(0, 0.22, s), CityStreet.C_METAL)
		ch.solid(Vector3(0.6, 0.5, 1.9), p + Vector3(0, 0.25, 0))
	# flower beds by the landing
	for zs: float in [-1.0, 1.0]:
		var p := Vector3(161.5, PAV, zs * 4.0)
		g.slab(p + Vector3(-2.0, 0, -0.6), p + Vector3(2.0, 0.3, 0.6), Color(0.45, 0.33, 0.24))
		for f in 7:
			g.sph(0.18, p + Vector3(-1.6 + f * 0.53, 0.42, 0), Color.from_hsv(fmod(0.08 * f + 0.9, 1.0), 0.6, 0.95), Vector3.ONE, 6, 3)
	g.end()
