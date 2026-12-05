class_name CityBelow
extends Node3D
## THE CITY BELOW THE ROOF (CITY lane, 5 Dec second shift: "the roof is the reward").
## Shown only while the roof chunk is built (from the street it would be drawn for
## nothing). Everything here is far, so it is cheap and in few draws:
## - `town`: ONE mesh: the low city that fills the land between the shells and the
##   skyline (warm roofs, parks of round trees), the shells' and the street's own roofs
##   (water tanks on legs, roof gardens, washing on lines, huts, skylights), the tram's
##   rails, the harbour (piers into the bay, moored boats), a lighthouse on the south arm.
## - `dots`: ONE MultiMesh of people as dots in their colours, walking the pavements below.
## - `tram`: a red and cream tram running to and fro on the north road (z = -75).
## - `boat`: a little white boat with a red sail going round the bay.

const N_DOTS := 72
var town: MeshInstance3D
var dots: MultiMeshInstance3D
var tram: MeshInstance3D
var boat: MeshInstance3D
var _d: Array = []               # per dot: [a, b, u, speed, dir]
var _t := 0.0
var tris := 0

const ROOF_COLS := [Color(0.62, 0.32, 0.24), Color(0.48, 0.44, 0.42), Color(0.72, 0.52, 0.36), Color(0.36, 0.42, 0.46),
	Color(0.58, 0.56, 0.5), Color(0.42, 0.3, 0.26), Color(0.66, 0.6, 0.46)]
const WALL_COLS := [Color(0.78, 0.6, 0.46), Color(0.86, 0.8, 0.66), Color(0.66, 0.42, 0.34), Color(0.74, 0.74, 0.7), Color(0.82, 0.7, 0.52), Color(0.58, 0.5, 0.46)]
const TRAM_Z := -73.0
const BOAT_C := Vector3(125.0, CityStreet.WATER_Y, -80.0)

func _ready() -> void:
	name = "CityBelow"
	_town()
	_dots()
	_tram()
	_boat()
	visible = false
	set_process(false)

static func _mi(nm: String, mesh: ArrayMesh, parent: Node3D) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = nm
	mi.mesh = mesh
	mi.material_override = CityGeo.city_mat()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(mi)
	return mi

func _free_of(x0: float, z0: float, x1: float, z1: float) -> bool:
	# not on the chunk, the roads, the water, a shell
	if x1 > -52.0 and x0 < CityStreet.X1 and z1 > -33.0 and z0 < 33.0:
		return false
	if x1 > CityStreet.X1 - 1.0 and absf(z0 + z1) * 0.5 < 150.0:
		return false
	for b in CityFar.shell_boxes:
		if x1 > float(b[0]) - 1.0 and x0 < float(b[2]) + 1.0 and z1 > float(b[1]) - 1.0 and z0 < float(b[3]) + 1.0:
			return false
	return true

# ---------------------------------------------------------------- the town: one mesh
func _town() -> void:
	var g := CityGeo.new()
	g.begin("below")
	var rng := RandomNumberGenerator.new()
	rng.seed = 93
	# the low city between the roads: blocks of 40 m between roads 10 m wide
	var x := -560.0
	while x < 40.0:
		var z := -460.0
		while z < 460.0:
			var cx0 := x + 5.0
			var cz0 := z + 5.0
			var cx1 := x + 45.0
			var cz1 := z + 45.0
			# leave the real roads (x -120 -180 -250, z +-75 +-160, the avenue and the cross street) clear
			var on_road := false
			for rx: float in [-120.0, -180.0, -250.0]:
				if cx1 > rx - 5.5 and cx0 < rx + 5.5:
					on_road = true
			for rz: float in [-75.0, 75.0, -160.0, 160.0]:
				if cz1 > rz - 5.5 and cz0 < rz + 5.5:
					on_road = true
			if cz1 > -CityStreet.AV_P - 0.5 and cz0 < CityStreet.AV_P + 0.5:
				on_road = true
			if cx1 > CityStreet.CX_P.x - 0.5 and cx0 < CityStreet.CX_P.y + 0.5:
				on_road = true
			var far := Vector2((cx0 + cx1) * 0.5 - 20.0, (cz0 + cz1) * 0.5 + 20.0).length()
			if not on_road and _free_of(cx0, cz0, cx1, cz1) and far < 440.0:
				if rng.randf() < 0.12:
					_park(g, cx0, cz0, cx1, cz1, rng)
				else:
					_block(g, cx0, cz0, cx1, cz1, rng, far)
			z += 50.0
		x += 50.0
	# the arms of land round the bay: low blocks along the shore, set back from the harbour
	for side: float in [-1.0, 1.0]:
		var bx := 70.0
		while bx < 420.0:
			var z0 := side * 170.0
			_block(g, bx, minf(z0, z0 + side * 34.0), bx + 40.0, maxf(z0, z0 + side * 34.0), rng, 300.0)
			bx += 48.0
	_roofs(g, rng)
	_harbour(g, rng)
	# the tram's rails along the north road, and its overhead wire on poles
	for dz: float in [-0.8, 0.8]:
		g.slab(Vector3(-600.0, 0.0, TRAM_Z + dz - 0.08), Vector3(CityStreet.X1 - 2.0, 0.03, TRAM_Z + dz + 0.08), Color(0.2, 0.2, 0.22))
	var px := -590.0
	while px < CityStreet.X1:
		g.rod(Vector3(px, 0, TRAM_Z - 3.2), Vector3(px, 6.2, TRAM_Z - 3.2), 0.12, Color(0.25, 0.27, 0.3), 4)
		px += 30.0
	town = _mi("BelowTown", g.one_mesh(), self)
	tris += CityFar.tris_of(town)

## A building of five quads (four walls and its roof, no floor): 10 triangles.
func _house(g: CityGeo, x0: float, z0: float, x1: float, z1: float, h: float, wall: Color, roof: Color) -> void:
	var a := Vector3(x0, 0, z0)
	var b := Vector3(x1, 0, z0)
	var c := Vector3(x1, 0, z1)
	var d := Vector3(x0, 0, z1)
	var up := Vector3(0, h, 0)
	g.quad(a, b, b + up, a + up, wall)
	g.quad(b, c, c + up, b + up, wall.darkened(0.08))
	g.quad(c, d, d + up, c + up, wall)
	g.quad(d, a, a + up, d + up, wall.darkened(0.08))
	g.quad(a + up, b + up, c + up, d + up, roof)

func _block(g: CityGeo, x0: float, z0: float, x1: float, z1: float, rng: RandomNumberGenerator, far: float) -> void:
	# two to four buildings side by side, each a box with a roof of its own colour and, near, a thing on top
	var n := rng.randi_range(2, 4) if far < 250.0 else rng.randi_range(1, 2)
	var along_x := (x1 - x0) >= (z1 - z0)
	for k in n:
		var a0 := float(k) / n
		var a1 := float(k + 1) / n
		var bx0 := lerpf(x0, x1, a0) + 0.4 if along_x else x0
		var bx1 := lerpf(x0, x1, a1) - 0.4 if along_x else x1
		var bz0 := z0 if along_x else lerpf(z0, z1, a0) + 0.4
		var bz1 := z1 if along_x else lerpf(z0, z1, a1) - 0.4
		var h := 4.5 + 3.2 * rng.randi_range(1, 6 if far > 250.0 else 8)
		var wall: Color = WALL_COLS[rng.randi() % WALL_COLS.size()]
		wall.a = CityGeo.A_FLATS if rng.randf() < 0.6 else CityGeo.A_OFFICE
		var roof: Color = ROOF_COLS[rng.randi() % ROOF_COLS.size()]
		_house(g, bx0, bz0, bx1, bz1, h, wall, roof)
		if far < 190.0 and rng.randf() < 0.7:
			var c := Vector3((bx0 + bx1) * 0.5, h, (bz0 + bz1) * 0.5)
			match rng.randi() % 5:
				0:
					_tank(g, c + Vector3(rng.randf_range(-2, 2), 0, rng.randf_range(-2, 2)), 1.2)
				1:
					_garden(g, c, minf(bx1 - bx0, bz1 - bz0) * 0.32, rng)
				2:
					_washing(g, c, rng)
				_:
					_house(g, c.x - 1.2, c.z - 1.0, c.x + 1.2, c.z + 1.0, 1.8, roof.darkened(0.15), roof.darkened(0.25))

func _park(g: CityGeo, x0: float, z0: float, x1: float, z1: float, rng: RandomNumberGenerator) -> void:
	g.quad(Vector3(x0, 0.12, z0), Vector3(x1, 0.12, z0), Vector3(x1, 0.12, z1), Vector3(x0, 0.12, z1), Color(0.34, 0.55, 0.28))
	g.quad(Vector3(x0 + 2, 0.15, (z0 + z1) * 0.5 - 1.0), Vector3(x1 - 2, 0.15, (z0 + z1) * 0.5 - 1.0), Vector3(x1 - 2, 0.15, (z0 + z1) * 0.5 + 1.0), Vector3(x0 + 2, 0.15, (z0 + z1) * 0.5 + 1.0), Color(0.78, 0.7, 0.55))
	for k in 6:
		var p := Vector3(rng.randf_range(x0 + 3, x1 - 3), 0, rng.randf_range(z0 + 3, z1 - 3))
		g.sph(rng.randf_range(2.6, 3.8), p + Vector3(0, 3.8, 0), Color(0.26, 0.48, 0.22).lightened(rng.randf() * 0.15), Vector3(1, 0.85, 1), 5, 2)
	if rng.randf() < 0.5:
		var pc := Vector3((x0 + x1) * 0.5 + 8.0, 0.13, (z0 + z1) * 0.5 + 8.0)
		g.cyl(4.0, 0.05, pc, Color(0.35, 0.55, 0.7, CityGeo.A_WATER), 1.0, 8)

func _tank(g: CityGeo, p: Vector3, s: float) -> void:
	# a wooden water tank on four legs with a cone hat (the city's roofs are full of them)
	g.beam(p + Vector3(-0.9, 0, 0) * s, p + Vector3(-0.7, 2.2, 0) * s, 0.15 * s, 1.6 * s, Color(0.25, 0.22, 0.2))
	g.beam(p + Vector3(0.9, 0, 0) * s, p + Vector3(0.7, 2.2, 0) * s, 0.15 * s, 1.6 * s, Color(0.25, 0.22, 0.2))
	g.cyl(1.3 * s, 2.4 * s, p + Vector3(0, 2.2 * s, 0), Color(0.55, 0.38, 0.26), 1.0, 6)
	g.cyl(1.4 * s, 0.9 * s, p + Vector3(0, 4.6 * s, 0), Color(0.3, 0.26, 0.24), 0.05, 6)

func _garden(g: CityGeo, c: Vector3, r: float, rng: RandomNumberGenerator) -> void:
	g.quad(c + Vector3(-r, 0.1, -r), c + Vector3(r, 0.1, -r), c + Vector3(r, 0.1, r), c + Vector3(-r, 0.1, r), Color(0.36, 0.58, 0.3))
	for k in 2:
		g.sph(1.2, c + Vector3(rng.randf_range(-r * 0.7, r * 0.7), 1.2, rng.randf_range(-r * 0.7, r * 0.7)), Color(0.3, 0.52, 0.24), Vector3(1, 0.9, 1), 5, 2)
	_house(g, c.x + r * 0.4, c.z - r * 0.9, c.x + r * 0.9, c.z - r * 0.4, 0.9, Color(0.85, 0.4, 0.45), Color(0.9, 0.5, 0.55))

func _washing(g: CityGeo, c: Vector3, rng: RandomNumberGenerator) -> void:
	var a := c + Vector3(-3.0, 0, 0)
	var b := c + Vector3(3.0, 0, 0)
	var post := Color(0.3, 0.3, 0.3)
	g.quad(a, a + Vector3(0.12, 0, 0), a + Vector3(0.12, 2.0, 0), a + Vector3(0, 2.0, 0), post)
	g.quad(b, b + Vector3(0.12, 0, 0), b + Vector3(0.12, 2.0, 0), b + Vector3(0, 2.0, 0), post)
	g.quad(a + Vector3(0, 1.92, 0), b + Vector3(0, 1.92, 0), b + Vector3(0, 1.98, 0), a + Vector3(0, 1.98, 0), Color(0.85, 0.85, 0.85))
	for k in 5:
		var col := Color.from_hsv(rng.randf(), 0.55, 0.95)
		if k % 2 == 0:
			col = Color(0.97, 0.97, 0.95)
		var x := -2.4 + k * 1.2
		g.quad(c + Vector3(x - 0.42, 1.0, 0), c + Vector3(x + 0.42, 1.0, 0), c + Vector3(x + 0.42, 1.92, 0), c + Vector3(x - 0.42, 1.92, 0), col)

## The roofs of the shells and of the street's own buildings, seen from the tower.
func _roofs(g: CityGeo, rng: RandomNumberGenerator) -> void:
	for b in CityFar.shell_boxes:
		var y := float(b[4]) + 0.53
		g.quad(Vector3(float(b[0]) + 0.2, y, float(b[1]) + 0.2), Vector3(float(b[2]) - 0.2, y, float(b[1]) + 0.2), Vector3(float(b[2]) - 0.2, y, float(b[3]) - 0.2), Vector3(float(b[0]) + 0.2, y, float(b[3]) - 0.2), ROOF_COLS[rng.randi() % ROOF_COLS.size()])
		var c := Vector3((float(b[0]) + float(b[2])) * 0.5, float(b[4]) + 0.58, (float(b[1]) + float(b[3])) * 0.5)
		var w := minf(float(b[2]) - float(b[0]), float(b[3]) - float(b[1]))
		match rng.randi() % 4:
			0:
				_tank(g, c + Vector3(w * 0.2, 0, 0), 1.3)
				_tank(g, c - Vector3(w * 0.2, 0, 0), 1.1)
			1:
				_garden(g, c, w * 0.3, rng)
			2:
				_washing(g, c, rng)
				_tank(g, c + Vector3(0, 0, w * 0.3), 1.0)
			_:
				g.slab(c + Vector3(-2.5, 0, -2.0), c + Vector3(2.5, 2.6, 2.0), Color(0.7, 0.66, 0.6))
				_garden(g, c + Vector3(0, 0, w * 0.3), 2.5, rng)
	for b in CityStreet.BUILDINGS:
		if b.id == "tower":
			continue
		var r: Rect2 = b.r
		var tiers: Array = b.tiers
		var inset := 0.0
		for t in tiers:
			inset = float(t[1])
		var top := CityStreet.height(b) + 0.45
		var rr := r.grow(-inset - 0.1)
		g.quad(Vector3(rr.position.x, top + 0.03, rr.position.y), Vector3(rr.end.x, top + 0.03, rr.position.y), Vector3(rr.end.x, top + 0.03, rr.end.y), Vector3(rr.position.x, top + 0.03, rr.end.y), ROOF_COLS[rng.randi() % ROOF_COLS.size()])
		top += 0.08
		var c := Vector3(r.get_center().x, top, r.get_center().y)
		match str(b.roof):
			"water_tower":
				_tank(g, c + Vector3(2.0, 0, 1.0), 1.4)
				_washing(g, c + Vector3(-1.0, 0, -4.0), rng)
			"garden":
				_garden(g, c, 4.0, rng)
			"mast":
				g.rod(c, c + Vector3(0, 14.0, 0), 0.25, Color(0.85, 0.85, 0.85), 5, 0.3)
				_garden(g, c + Vector3(0, 0, 4.0), 2.5, rng)
			_:
				g.slab(c + Vector3(-3, 0, -2), c + Vector3(3, 2.6, 2), Color(0.72, 0.68, 0.62))
				_tank(g, c + Vector3(-4.0, 0, 3.0), 1.1)

## The harbour along the bay's west wall south of the quay, and on the arms: piers, boats, a lighthouse.
func _harbour(g: CityGeo, rng: RandomNumberGenerator) -> void:
	var W := CityStreet.WATER_Y
	var wood := Color(0.5, 0.38, 0.28)
	for pz: float in [48.0, 72.0, 96.0, 120.0, -48.0, -72.0, -100.0]:
		var x0 := CityStreet.X1
		g.slab(Vector3(x0, W - 0.5, pz - 1.2), Vector3(x0 + 26.0, 0.1, pz + 1.2), wood)
		for k in 3:
			var bz := pz + (3.6 if k % 2 == 0 else -3.6)
			var bx := x0 + 6.0 + k * 7.5
			_moored(g, Vector3(bx, W, bz), rng)
	# along the arms' quay walls: boats tied up
	for side: float in [-1.0, 1.0]:
		var bx := 80.0
		while bx < 400.0:
			_moored(g, Vector3(bx, W, side * 136.0), rng, PI * 0.5)
			bx += rng.randf_range(16.0, 30.0)
	# the lighthouse at the end of the south arm: white and red bands, a lamp room
	var lp := Vector3(330.0, 0.0, 150.0)
	g.cyl(5.0, 1.5, lp, Color(0.6, 0.58, 0.55), 1.0, 10)
	for k in 6:
		g.cyl(2.6 - k * 0.15, 3.2, lp + Vector3(0, 1.5 + k * 3.2, 0), Color(0.95, 0.95, 0.93) if k % 2 == 0 else Color(0.82, 0.18, 0.16), (2.45 - k * 0.15) / (2.6 - k * 0.15), 10)
	g.cyl(1.9, 2.4, lp + Vector3(0, 20.7, 0), Color(0.98, 0.9, 0.55, CityGeo.A_LAMP), 1.0, 8)
	g.cyl(2.3, 1.6, lp + Vector3(0, 23.1, 0), Color(0.82, 0.18, 0.16), 0.1, 8)

func _moored(g: CityGeo, p: Vector3, rng: RandomNumberGenerator, yaw := 0.0) -> void:
	var rot := Basis.from_euler(Vector3(0, yaw, 0))
	var hull: Color = [Color(0.85, 0.85, 0.82), Color(0.2, 0.35, 0.6), Color(0.75, 0.25, 0.2), Color(0.25, 0.45, 0.35)][rng.randi() % 4]
	var L := rng.randf_range(6.0, 10.0)
	g.box(Vector3(L, 1.2, 2.4), p + rot * Vector3(0, 0.3, 0), hull, rot)
	g.box(Vector3(L * 0.35, 1.1, 1.8), p + rot * Vector3(-L * 0.1, 1.4, 0), Color(0.95, 0.95, 0.92), rot)
	if rng.randf() < 0.4:
		g.rod(p + Vector3(0, 0.9, 0), p + Vector3(0, 7.0, 0), 0.08, Color(0.8, 0.78, 0.72), 4)

# ---------------------------------------------------------------- what moves
## People as dots: tiny upright boxes in their own colours on the pavements below (one draw call).
func _dots() -> void:
	var m := BoxMesh.new()
	m.size = Vector3(0.7, 2.0, 0.7)
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = m
	mm.instance_count = N_DOTS
	dots = MultiMeshInstance3D.new()
	dots.name = "BelowDots"
	dots.multimesh = mm
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.9
	dots.material_override = mat
	dots.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	dots.custom_aabb = AABB(Vector3(-700, -2, -500), Vector3(1200, 10, 1000))
	add_child(dots)
	var rng := RandomNumberGenerator.new()
	rng.seed = 17
	var P := CityStreet.PAV
	# lines they walk: the street's own pavements under the tower, the avenue going on west, the cross street, the quay
	var lines := [
		[Vector3(-46, P, -8.5), Vector3(34, P, -8.5)], [Vector3(-46, P, 8.5), Vector3(34, P, 8.5)],
		[Vector3(-400, 0.1, -8.5), Vector3(-50, 0.1, -8.5)], [Vector3(-400, 0.1, 8.5), Vector3(-50, 0.1, 8.5)],
		[Vector3(-20, 0.1, -200), Vector3(-20, 0.1, -30)], [Vector3(-8, 0.1, 30), Vector3(-8, 0.1, 200)],
		[Vector3(38, P, -26), Vector3(38, P, 26)], [Vector3(-400, 0.1, -79), Vector3(40, 0.1, -79)],
	]
	var cols := [Color(0.85, 0.25, 0.2), Color(0.2, 0.35, 0.65), Color(0.95, 0.8, 0.25), Color(0.95, 0.95, 0.92), Color(0.25, 0.55, 0.35),
		Color(0.55, 0.3, 0.55), Color(0.15, 0.15, 0.18), Color(0.95, 0.55, 0.2)]
	for i in N_DOTS:
		var ln: Array = lines[i % lines.size()]
		_d.append([ln[0], ln[1], rng.randf(), rng.randf_range(1.0, 1.5) / (ln[0] as Vector3).distance_to(ln[1]), 1.0 if rng.randf() < 0.5 else -1.0, rng.randf_range(-0.7, 0.7)])
		mm.set_instance_color(i, cols[rng.randi() % cols.size()])
	_move_dots(0.0)

func _move_dots(dt: float) -> void:
	var mm := dots.multimesh
	for i in _d.size():
		var e: Array = _d[i]
		var u: float = e[2] + e[3] * e[4] * dt
		if u > 1.0 or u < 0.0:
			e[4] = -float(e[4])
			u = clampf(u, 0.0, 1.0)
		e[2] = u
		var a: Vector3 = e[0]
		var b: Vector3 = e[1]
		var side := (b - a).normalized().cross(Vector3.UP) * float(e[5])
		mm.set_instance_transform(i, Transform3D(Basis(), a.lerp(b, u) + side + Vector3(0, 1.0 + absf(sin((_t + i) * 7.0)) * 0.08, 0)))

func _tram() -> void:
	var g := CityGeo.new()
	g.begin("tram")
	var red := Color(0.8, 0.2, 0.17)
	var cream := Color(0.95, 0.9, 0.78)
	for k in 3:
		var x := -9.0 + k * 9.0
		g.box(Vector3(8.6, 1.4, 2.6), Vector3(x, 1.1, 0), red)
		g.box(Vector3(8.6, 1.2, 2.6), Vector3(x, 2.4, 0), Color(0.3, 0.38, 0.46))
		g.box(Vector3(8.6, 0.5, 2.6), Vector3(x, 3.25, 0), cream)
	g.beam(Vector3(0, 3.5, 0), Vector3(1.5, 5.6, -3.0), 0.08, 0.08, Color(0.2, 0.2, 0.2))
	tram = _mi("BelowTram", g.one_mesh(), self)
	tram.position = Vector3(-200, 0, TRAM_Z)

func _boat() -> void:
	var g := CityGeo.new()
	g.begin("boat")
	g.box(Vector3(7.0, 1.4, 2.6), Vector3(0, 0.4, 0), Color(0.96, 0.96, 0.94))
	g.box(Vector3(7.1, 0.25, 2.7), Vector3(0, -0.2, 0), Color(0.15, 0.3, 0.55))
	g.rod(Vector3(0.5, 1.1, 0), Vector3(0.5, 9.0, 0), 0.1, Color(0.85, 0.8, 0.7), 4)
	g.tri(Vector3(0.6, 1.6, 0), Vector3(0.6, 8.8, 0), Vector3(-3.2, 1.6, 0), Color(0.88, 0.22, 0.2))
	g.tri(Vector3(0.6, 1.6, 0.02), Vector3(-3.2, 1.6, 0.02), Vector3(0.6, 8.8, 0.02), Color(0.88, 0.22, 0.2))
	boat = _mi("BelowBoat", g.one_mesh(), self)

func show_below(on: bool) -> void:
	if visible == on:
		return
	visible = on
	set_process(on)

func _process(dt: float) -> void:
	_t += dt
	_move_dots(dt)
	# the tram: to and fro along the north road at a walking-plus pace, pausing at each end
	var span := (CityStreet.X1 - 12.0) - (-560.0)
	var k := fmod(_t * 7.0, span * 2.0 + 20.0)
	var x := 0.0
	if k < span:
		x = -560.0 + k
	elif k < span + 10.0:
		x = CityStreet.X1 - 12.0
	elif k < span * 2.0 + 10.0:
		x = CityStreet.X1 - 12.0 - (k - span - 10.0)
	else:
		x = -560.0
	tram.position = Vector3(x, 0.0, TRAM_Z)
	# the boat: round the bay north of the island, slowly
	var a := _t * 0.05
	boat.position = BOAT_C + Vector3(cos(a) * 40.0, 0.0, sin(a) * 26.0)
	boat.rotation.y = -a
