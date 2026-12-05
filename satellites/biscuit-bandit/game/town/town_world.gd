class_name TownWorld
extends StreetWorld
## The town's ground, roads and edges (always there, two meshes), and the room
## interface the dog and the camera ask for. Extends the street lane's world
## only to keep that interface; none of the street block is built here.
## The edge of the world is a place: the sea and the harbour wall to the south,
## the river with a bridge under repair to the east, a tall hedge with a gate
## (closed, flagged for later) to the north and west. Hills and fields beyond.
## One clock tower in the market square is seen from every street; a lighthouse
## at the end of the harbour wall.

var data: TownData
var tower_at := Vector3.ZERO
var gate_at := Vector3.ZERO
var bridge_at := Vector3.ZERO
var lighthouse_at := Vector3.ZERO
var base_ms := 0.0
var gs: TownGeo                  # HOME: the south section's own pieces of the base (else the same as the base)
var home: HomeWorld              # HOME, when it is the north section (TownMain sets it)
var line: TownLine               # the closed line between the two sections (null when sectioned is off)
var train: TownTrain             # a short train over the viaduct now and then

const C_LAND := Color(0.42, 0.5, 0.34)
const C_ROAD2 := Color(0.2, 0.21, 0.24)
const C_PLATE := Color(0.54, 0.52, 0.5)          # pavements: the paler one glared near white in full sun
const C_SEA := Color(0.1, 0.42, 0.7)
const C_FOAM := Color(0.86, 0.93, 0.96)
const SEA_Y := -0.55             # the water's top: high enough that the river shows from the road
const C_STONE := Color(0.68, 0.61, 0.52)          # the tower: the paler stone was a blank cream slab at its foot
const C_COPPER := Color(0.36, 0.6, 0.52)
const C_ORANGE := Color(0.95, 0.5, 0.15)

func _ready() -> void:
	table_top_mat.albedo_color = Color(1, 1, 1, 1)
	var t0 := Time.get_ticks_usec()
	var gg := TownGeo.new(self)
	gs = TownGeo.new(self) if data.home and data.sectioned else gg
	_base(gg)
	baked = gg.finish()
	if gs != gg:
		# HOME: what only the south section can see (the harbour, the river, the bridge, the lighthouse, the
		# far gables) is its own mesh, drawn with the south section's face of the viaduct
		for mi in gs.finish():
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.name = "SouthOnly_" + str(mi.name)
			line.faces[1].append(mi)
	# the always-there mesh casts no sun shadow: it spans the town, so the shadow pass drew all of
	# it again in every view (8,006 triangles at 9 by 9) for the few metres of shadow near the dog
	for mi in baked:
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	base_ms = (Time.get_ticks_usec() - t0) / 1000.0

func _process(_dt: float) -> void:
	pass

func _base(g: TownGeo) -> void:
	var n := data.n
	var W := data.west_edge()
	var E := data.east_edge()
	var N := data.north_edge()
	var Q := data.quay_z()
	# land (west of the river and north of the quay), the far bank, the sea
	# the land's top sits 5 cm under the roads: 5 mm was lost to depth precision and roads drew green
	if data.home:
		# HOME is the north section: its own ground (its road is 0.12 under the land's top), so the land
		# north of the viaduct is sunk out of its way and the town's floor starts at the viaduct
		var lz := data.line_z() - TownData.LINE_HALF
		g.box(Vector3(E + 2 + 700, 1.0, Q - lz), Vector3((E + 2 - 700) * 0.5, -0.55, (Q + lz) * 0.5), C_LAND, false, Basis(), "ground")
		g.box(Vector3(E + 2 + 700, 1.0, lz + 700), Vector3((E + 2 - 700) * 0.5, -1.2, (lz - 700) * 0.5), C_LAND, false, Basis(), "ground")
		g.collide(Vector3(E - W + 40, 1.0, Q + 20 - lz), Transform3D(Basis(), Vector3((W + E) * 0.5, -0.5, (lz + Q + 20) * 0.5)))
	else:
		g.box(Vector3(E + 2 + 700, 1.0, Q + 700), Vector3((E + 2 - 700) * 0.5, -0.55, (Q - 700) * 0.5), C_LAND, false, Basis(), "ground")
		g.collide(Vector3(E - W + 40, 1.0, Q - N + 40), Transform3D(Basis(), Vector3((W + E) * 0.5, -0.5, (N + Q) * 0.5)))
	g.box(Vector3(700, 1.0, Q + 700), Vector3(E + 16 + 350, -0.5, (Q - 700) * 0.5), C_LAND.darkened(0.05), false, Basis(), "ground")
	g.box(Vector3(1600, 0.2, 800), Vector3(0, SEA_Y - 0.1, Q + 400), C_SEA, false, Basis(), "ground")
	g.box(Vector3(14, 0.2, Q + 700), Vector3(E + 9, SEA_Y - 0.12, (Q - 700) * 0.5), C_SEA.darkened(0.06), false, Basis(), "ground")
	# a pale line where the water meets the stone: the quay, both river banks, both sides of the harbour wall
	g.box(Vector3(E + 2 + 700, 0.02, 1.2), Vector3((E + 2 - 700) * 0.5, SEA_Y + 0.01, Q + 1.6), C_FOAM, false, Basis(), "ground")
	for bx in [E + 3.6, E + 14.4]:
		g.box(Vector3(1.2, 0.02, Q + 700), Vector3(bx, SEA_Y + 0.005, (Q - 700) * 0.5), C_FOAM, false, Basis(), "ground")
	for sx in [-1.0, 1.0]:
		g.box(Vector3(1.0, 0.02, 44.0), Vector3(E - 12.0 + sx * 3.5, SEA_Y + 0.01, Q + 22.0), C_FOAM, false, Basis(), "ground")
	_end_stops(g, E, n)
	# the quay wall and the river banks: stone faces you can see
	g.box(Vector3(E + 2 - (-700), 1.8, 1.0), Vector3((E + 2 - 700) * 0.5, -0.9, Q + 0.5), C_QUAY_WALL, false, Basis(), "ground")
	g.box(Vector3(1.0, 1.8, Q + 700), Vector3(E + 2.5, -0.9, (Q - 700) * 0.5), C_QUAY_WALL, false, Basis(), "ground")
	g.box(Vector3(1.0, 1.8, Q + 700), Vector3(E + 15.5, -0.9, (Q - 700) * 0.5), C_QUAY_WALL, false, Basis(), "ground")
	# roads (east-west straight, north-south jog at every row) and block plates
	for j in n + 1:
		if data.home and j < data.cut:
			continue
		g.box(Vector3(E - W, 0.01, TownData.ROAD), Vector3((W + E) * 0.5, 0.0, data.road_z(j)), C_ROAD2, false, Basis(), "ground")
	for j in n:
		if data.home and j < data.cut:
			continue
		for i in n + 1:
			var x := data.road_x(i, j)
			g.box(Vector3(TownData.ROAD, 0.012, TownData.CELL_D), Vector3(x, 0.001, data.centre(0, j).z), C_ROAD2, false, Basis(), "ground")
		for i in n:
			var c := data.centre(i, j)
			g.box(Vector3(52, 0.03, 36), c + Vector3(0, 0.015, 0), C_PLATE, false, Basis(), "ground")
	# the strip between the ragged row ends and the hedges: grass and trees
	_edges(g, W, E, N, Q)
	_tower(g)
	_hills(g, W, E, N, Q)
	if data.sectioned:
		line = TownLine.build(self, data)
		# the gap is found from across the yard: a loose board that sways and a butterfly that comes and goes
		for k in line.cue_at.size():
			var cue := TownGapCue.new()
			cue.name = "GapCue%d" % k
			cue.setup(line.cue_at[k][0], float(line.cue_at[k][1]), k * 3.7)
			add_child.call_deferred(cue)
			line.faces[0 if float(line.cue_at[k][1]) < 0.0 else 1].append(cue)
		if data.train:
			train = TownTrain.new()
			train.setup(line, data.east_edge() + 90.0)
			add_child.call_deferred(train)

const C_QUAY_WALL := Color(0.55, 0.52, 0.47)

## A tall gable on the far bank of the river at the end of every east-west
## street, so no street runs straight out into an empty sky.
func _end_stops(g: TownGeo, E: float, n: int) -> void:
	g = gs
	for j in n + 1:
		if data.sectioned and j == data.cut:
			continue                 # the viaduct runs on over the river there: it closes that view itself
		if data.home and j < data.cut:
			continue
		var z := data.road_z(j)
		var c: Color = TownKinds.HOME_WALLS[(j * 2 + data.seed) % TownKinds.HOME_WALLS.size()].darkened(0.08)
		var h := 13.0 + float((j * 7 + data.seed) % 3) * 2.0
		var x := E + 26.0
		g.box(Vector3(9.0, h, 11.0), Vector3(x, h * 0.5 - 0.5, z), c, false)
		g.roof(11.0, 9.0, 4.0, Vector3(x, h - 0.5, z), TownKinds.HOME_ROOFS[j % 3], Basis(Vector3.UP, PI * 0.5), 0.3)
		for wy in [3.5, 7.0, 10.5]:
			for wz in [-2.5, 0.0, 2.5]:
				g.box(Vector3(0.1, 1.4, 1.0), Vector3(x - 4.52, wy, z + wz), TownKinds.C_GLASS, false)

func _edges(g: TownGeo, W: float, E: float, N: float, Q: float) -> void:
	var n := data.n
	# hedge, north and west: tall, thick, solid; a gate in the north one
	gate_at = Vector3(data.centre(n / 2, 0).x + 30.0, 0, N)
	var gx := gate_at.x
	if data.home:
		N = data.line_z() - TownData.LINE_HALF        # HOME closes the north itself: no hedge, no gate up there
		g.box(Vector3(1.6, 2.6, Q - N), Vector3(W - 1, 1.3, (N + Q) * 0.5), TownKinds.C_HEDGE, true)
	else:
		g.box(Vector3(gx - 2.0 - (W - 1), 2.6, 1.6), Vector3((W - 1 + gx - 2.0) * 0.5, 1.3, N), TownKinds.C_HEDGE, true)
		g.box(Vector3(E + 2 - (gx + 2.0), 2.6, 1.6), Vector3((E + 2 + gx + 2.0) * 0.5, 1.3, N), TownKinds.C_HEDGE, true)
		g.box(Vector3(1.6, 2.6, Q - N), Vector3(W - 1, 1.3, (N + Q) * 0.5), TownKinds.C_HEDGE, true)
		# the gate: closed, two posts, a flag and a board with a paw (for later)
		for s in [-1.0, 1.0]:
			g.box(Vector3(0.35, 2.4, 0.35), Vector3(gx + s * 2.0, 1.2, N), TownKinds.C_WOOD.darkened(0.3), true)
		for k in 5:
			g.box(Vector3(0.12, 1.6, 0.1), Vector3(gx - 1.6 + k * 0.8, 0.9, N), TownKinds.C_WOOD, false)
		g.box(Vector3(3.8, 0.16, 0.12), Vector3(gx, 0.5, N), TownKinds.C_WOOD, false)
		g.box(Vector3(3.8, 0.16, 0.12), Vector3(gx, 1.5, N), TownKinds.C_WOOD, false)
		g.collide(Vector3(4.0, 2.0, 0.4), Transform3D(Basis(), Vector3(gx, 1.0, N)))
		g.cyl(0.04, 3.4, Vector3(gx + 2.0, 1.7, N + 0.3), TownKinds.C_WHITE, -1.0, 5)
		g.box(Vector3(0.9, 0.55, 0.03), Vector3(gx + 2.45, 3.1, N + 0.3), C_ORANGE, false)
		g.box(Vector3(1.4, 1.0, 0.08), Vector3(gx, 2.2, N + 0.25), C_ORANGE.lightened(0.3), false)
		g.sphere(0.2, Vector3(gx, 2.2, N + 0.3), TownKinds.C_TAR, Vector3(1, 1.1, 0.3), 6, 3)
		for k in 4:
			var a := k * 0.7 - 1.05
			g.sphere(0.09, Vector3(gx + sin(a) * 0.32, 2.2 + cos(a) * 0.32, N + 0.3), TownKinds.C_TAR, Vector3(1, 1, 0.3), 6, 3)
	g = gs                       # from here on: only the south section sees it (HOME: drawn with that section)
	# the quay railing (solid) along the harbour, the river railing along the east
	# the quay railing: open rails so the sea shows at dog height; solid to the dog
	g.box(Vector3(E + 2 - W, 0.08, 0.1), Vector3((W + E + 2) * 0.5, 1.05, Q - 0.3), TownKinds.C_WHITE, false)
	g.box(Vector3(E + 2 - W, 0.06, 0.08), Vector3((W + E + 2) * 0.5, 0.55, Q - 0.3), TownKinds.C_WHITE, false)
	g.collide(Vector3(E + 2 - W, 1.1, 0.3), Transform3D(Basis(), Vector3((W + E + 2) * 0.5, 0.55, Q - 0.3)))
	# the river railing: a low kerb and an open rail on posts (a solid parapet hid the river from dog height); solid to the dog
	g.box(Vector3(0.3, 0.25, Q - N), Vector3(E + 1.8, 0.125, (N + Q) * 0.5), C_QUAY_WALL, false)
	g.box(Vector3(0.08, 0.08, Q - N), Vector3(E + 1.8, 1.05, (N + Q) * 0.5), TownKinds.C_WHITE, false)
	g.collide(Vector3(0.3, 1.1, Q - N), Transform3D(Basis(), Vector3(E + 1.8, 0.55, (N + Q) * 0.5)))
	var pz := N + 2.0
	while pz < Q:
		g.box(Vector3(0.14, 0.85, 0.14), Vector3(E + 1.8, 0.65, pz), TownKinds.C_WHITE, false)
		pz += 6.0
	for x in range(int(W), int(E), 4):
		g.box(Vector3(0.16, 1.3, 0.16), Vector3(x, 0.65, Q - 0.3), TownKinds.C_WHITE, false)
	# the bridge under repair, on the middle east-west road
	var bj := n / 2
	if data.sectioned and bj == data.cut:
		bj += 1                      # the viaduct crosses the river on the line: the bridge under repair is one street south
	bridge_at = Vector3(E + 9, 0, data.road_z(bj))
	var bz := bridge_at.z
	g.box(Vector3(5.5, 0.4, 7.0), Vector3(E + 5.0, -0.2, bz), C_QUAY_WALL, false)
	g.box(Vector3(5.5, 0.4, 7.0), Vector3(E + 13.0, -0.2, bz), C_QUAY_WALL, false)
	for s in [-1.0, 1.0]:
		g.box(Vector3(5.5, 0.9, 0.3), Vector3(E + 5.0, 0.45, bz + s * 3.4), C_STONE, false)
		g.box(Vector3(5.5, 0.9, 0.3), Vector3(E + 13.0, 0.45, bz + s * 3.4), C_STONE, false)
		for k in 3:
			g.box(Vector3(0.12, 3.0, 0.12), Vector3(E + 7.8 + k * 1.2, 0.5, bz + s * 3.6), Color(0.7, 0.7, 0.72), false)
	g.box(Vector3(3.6, 0.12, 0.12), Vector3(E + 9.0, 1.9, bz - 3.6), Color(0.7, 0.7, 0.72), false)
	g.box(Vector3(3.6, 0.12, 0.12), Vector3(E + 9.0, 1.9, bz + 3.6), Color(0.7, 0.7, 0.72), false)
	g.box(Vector3(0.4, 0.4, 7.4), Vector3(E + 9.0, 1.9, bz), Color(0.7, 0.7, 0.72), false)
	# the barrier at the town end: orange and white, solid; cones
	for k in 6:
		g.box(Vector3(0.25, 0.3, 1.1), Vector3(E + 1.0, 0.9, bz - 2.75 + k * 1.1), C_ORANGE if k % 2 == 0 else TownKinds.C_WHITE, false)
	for s in [-1.0, 1.0]:
		g.box(Vector3(0.15, 1.1, 0.15), Vector3(E + 1.0, 0.55, bz + s * 3.1), TownKinds.C_WHITE, false)
		g.cyl(0.25, 0.7, Vector3(E + 0.2, 0.35, bz + s * 1.6), C_ORANGE, 0.03, 8)
	g.collide(Vector3(0.6, 1.4, 7.2), Transform3D(Basis(), Vector3(E + 1.0, 0.7, bz)))
	# the harbour wall into the sea, the lighthouse at its end
	lighthouse_at = Vector3(E - 12.0, 0, Q + 46.0)
	g.box(Vector3(6, 1.8, 44), Vector3(E - 12.0, -0.9, Q + 22.0), C_QUAY_WALL, false)
	# the lighthouse: red and white bands, 31 m, seen down the north-south streets and from the roofs
	for k in 8:
		g.cyl(2.4 - k * 0.14, 3.4, lighthouse_at + Vector3(0, 1.7 + k * 3.4, 0), TownKinds.C_WHITE if k % 2 == 0 else Color(0.85, 0.18, 0.18), (2.4 - (k + 1) * 0.14), 12)
	g.cyl(2.2, 0.3, lighthouse_at + Vector3(0, 27.35, 0), TownKinds.C_TAR, -1.0, 12)
	g.cyl(1.25, 2.2, lighthouse_at + Vector3(0, 28.6, 0), Color(1.0, 0.95, 0.65), -1.0, 10)
	g.cyl(1.7, 1.8, lighthouse_at + Vector3(0, 30.6, 0), Color(0.85, 0.18, 0.18), 0.2, 10)
	# trees in the strip outside the town, inside the hedge
	var rng := RandomNumberGenerator.new()
	rng.seed = data.seed + 3
	for j in n:
		if data.home and j < data.cut:
			continue
		var xw := data.road_x(0, j) - 4.0
		var k := 0
		while xw - k * 7.0 > W + 3.0 and k < 3:
			var p := Vector3(xw - k * 7.0 - 3.0, 0, data.centre(0, j).z + rng.randf_range(-10, 10))
			g.cyl(0.25, 2.2, p + Vector3(0, 1.1, 0), TownKinds.C_TRUNK, -1.0, 6)
			g.sphere(2.4, p + Vector3(0, 3.6, 0), TownKinds.C_TREE[k % 3], Vector3(1, 0.9, 1), 8, 4)
			k += 1

## The clock tower: stone shaft, four clock faces, a copper spire, a gold ball.
func _tower(g: TownGeo) -> void:
	for j in data.n:
		for i in data.n:
			if data.kind(i, j) == "market":
				tower_at = data.centre(i, j)
	var t := tower_at
	g.box(Vector3(6.5, 3.0, 6.5), t + Vector3(0, 1.5, 0), C_STONE.darkened(0.12), true)
	g.box(Vector3(4.8, 22.0, 4.8), t + Vector3(0, 14.0, 0), C_STONE, false)
	g.collide(Vector3(4.8, 22.0, 4.8), Transform3D(Basis(), t + Vector3(0, 14.0, 0)))
	g.box(Vector3(5.4, 0.6, 5.4), t + Vector3(0, 17.2, 0), C_STONE.darkened(0.1), false)
	# a door at the foot of each face and window slits up the shaft (it was a blank slab from the square)
	for k in 4:
		var rot := Basis(Vector3.UP, k * PI * 0.5)
		g.box(Vector3(1.6, 2.4, 0.1), t + rot * Vector3(0, 1.2, 3.27), Color(0.32, 0.2, 0.14), false, rot)
		for wy in [6.0, 10.0, 14.0]:
			g.box(Vector3(0.6, 1.6, 0.08), t + rot * Vector3(0, wy, 2.42), TownKinds.C_GLASS, false, rot)
	g.box(Vector3(5.4, 0.6, 5.4), t + Vector3(0, 25.2, 0), C_STONE.darkened(0.1), false)
	for k in 4:
		var rot := Basis(Vector3.UP, k * PI * 0.5)
		var out := rot * Vector3(0, 0, 2.45)
		g.cyl(1.55, 0.12, t + Vector3(0, 21.0, 0) + out, TownKinds.C_WHITE, -1.0, 16, "", rot * Basis(Vector3.RIGHT, PI * 0.5))
		g.box(Vector3(0.14, 1.1, 0.06), t + Vector3(0, 21.4, 0) + out * 1.03, TownKinds.C_TAR, false, rot)
		g.box(Vector3(0.8, 0.14, 0.06), t + Vector3(0.3, 21.0, 0) + out * 1.03, TownKinds.C_TAR, false, rot)
	g.cyl(3.6, 9.0, t + Vector3(0, 30.0, 0), C_COPPER, 0.15, 8)
	g.sphere(0.45, t + Vector3(0, 34.8, 0), Color(0.95, 0.78, 0.25), Vector3.ONE, 8, 4)

## Far hills and fields round three sides, the sea to the south: the horizon is never empty.
func _hills(g: TownGeo, W: float, E: float, N: float, Q: float) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = data.seed + 11
	for k in 10:
		var p := Vector3(rng.randf_range(W - 40, E + 60), 0, N - 40 - rng.randf_range(0, 50))
		g.box(Vector3(rng.randf_range(30, 60), 0.02, rng.randf_range(20, 35)), p + Vector3(0, 0.012, 0),
			[Color(0.5, 0.58, 0.3), Color(0.62, 0.6, 0.32), Color(0.38, 0.5, 0.28)][k % 3], false, Basis(), "ground")
	var ring := []
	for k in 9:
		ring.append(Vector3(W - 180 + k * (E - W + 360) / 8.0, 0, N - 170 - rng.randf_range(0, 80)))
	for k in 5:
		ring.append(Vector3(W - 160 - rng.randf_range(0, 60), 0, N + k * (Q - N) / 4.0))
		ring.append(Vector3(E + 160 + rng.randf_range(0, 60), 0, N + k * (Q - N) / 4.0))
	if data.fine.x >= 0:
		_land(ring, rng)          # the evening's far land: fields on the hills, a little haze, no white
		return
	for p in ring:
		var r := rng.randf_range(60, 110)
		g.sphere(r, p, Color(0.3, 0.42, 0.26).lerp(Color(0.4, 0.48, 0.42), rng.randf()), Vector3(1, rng.randf_range(0.28, 0.45), 1), 10, 4, "ground")
	# woods on the near hills
	for k in 24:
		var p := Vector3(rng.randf_range(W - 90, E + 90), 0, N - 60 - rng.randf_range(0, 60))
		g.sphere(rng.randf_range(4, 7), p + Vector3(0, 4, 0), TownKinds.C_TREE[k % 3].darkened(0.1), Vector3(1, 1.2, 1), 6, 3, "ground")

# ---------------------------------------------------------------- what the dog and the streets ask
func ground_y(_x: float, _z: float) -> float:
	return 0.05

func in_cover(_p: Vector3) -> bool:
	return false

func on_bed(_p: Vector3) -> bool:
	return false

func room_of(p: Vector3) -> String:
	var b := data.block_at(p)
	return data.kind(b.x, b.y)

## The ground under a world point, for the paws (the SOUND lane's dog_sound.gd asks `dog.room`, which is this
## node): in HOME, HomeWorld.ground_kind_local; in the arch's passage tile; in the gap the lock-up's grit;
## in the town a park is grass, a lanes block cobble, the rest pavement.
func ground_kind(p: Vector3) -> String:
	var fa := data.funnel_at(p)
	if int(fa[0]) >= 0:
		return "tile" if data.funnels[int(fa[0])].kind == "arch" else "gravel"
	if home and data.section_at(p) == 0:
		return home.ground_kind_local(home.to_local(p))
	var b := data.block_at(p)
	match data.kind(b.x, b.y):
		"park":
			return "grass"
		"lanes":
			return "cobble"
	return "pavement"

## ("Home eye" item 6) Indoors (the SOUND lane's bed goes duller, the clock near): her kitchen and the old
## lady's room in HOME; nowhere in the town yet.
func is_indoors(p: Vector3) -> bool:
	if home and data.section_at(p) == 0:
		return home.is_indoors_local(home.to_local(p))
	return false

## Hiding places: in a lanes block, the lane itself, the yards behind the
## garages and the garage roofs (TownMischief.LANE_HIDES). Out of sight there.
func hidden(p: Vector3) -> bool:
	if home and data.section_at(p) == 0:
		return home.hidden_local(home.to_local(p))
	var b := data.block_at(p)
	if data.kind(b.x, b.y) != "lanes":
		return false
	var c := data.centre(b.x, b.y)
	var q := Vector2(p.x - c.x, p.z - c.z)
	for r in TownMischief.LANE_HIDES:
		if (r as Rect2).has_point(q):
			return true
	return p.y > 2.4 and Rect2(-24.0, 2.0, 48.0, 6.0).has_point(q)

## People walk straight (pavements are open); into a hiding place they do not go:
## they stop where they are and look round.
var nav_named := {}
func nav_point(nm: String) -> Vector3:
	return nav_named.get(nm, Vector3.ZERO)

func path(a: Vector3, b: Vector3) -> PackedVector3Array:
	if hidden(b):
		return PackedVector3Array([Vector3(a.x, ground_y(a.x, a.z), a.z)])
	return PackedVector3Array([Vector3(b.x, ground_y(b.x, b.z), b.z)])

## THE FAR LAND (evening): the hills were domes in the fog, white blobs that read
## as snow. Now each is a low dome cut into fields (a patchwork of greens, wheat and
## ploughed brown, one colour a facet), darker in its folds, with the haze painted
## in (a quarter toward the sky's blue-grey) and the fog left off, so it reads as
## land at any distance. One mesh, its own material, no shadow.
const FIELDS := [Color(0.36, 0.52, 0.25), Color(0.48, 0.58, 0.28), Color(0.66, 0.62, 0.32), Color(0.3, 0.44, 0.22),
	Color(0.55, 0.47, 0.3), Color(0.42, 0.56, 0.33), Color(0.26, 0.38, 0.2)]
const HAZE := Color(0.62, 0.7, 0.75)
func _land(ring: Array, rng: RandomNumberGenerator) -> void:
	var V := PackedVector3Array()
	var Nn := PackedVector3Array()
	var C := PackedColorArray()
	var seg := 12
	var rings := 5
	for p in ring:
		var r := rng.randf_range(70, 120)
		var hs := rng.randf_range(0.26, 0.4)
		var haze := 0.22 + 0.12 * clampf((Vector3(p).length() - 250.0) / 200.0, 0.0, 1.0)
		for a in seg:
			for b in rings:
				var col: Color = FIELDS[rng.randi() % FIELDS.size()]
				if b == rings - 1:
					col = col.lerp(FIELDS[3], 0.4)            # the tops: rough grazing, darker
				col = col.darkened(0.06 * float(a % 2)).lerp(HAZE, haze)
				var q := []
				for da in [0, 1]:
					for db in [0, 1]:
						var th := TAU * float(a + da) / seg
						var ph := (PI * 0.5) * float(b + db) / rings
						q.append(Vector3(p.x + cos(th) * cos(ph) * r, sin(ph) * r * hs - 2.0, p.z + sin(th) * cos(ph) * r))
				for tri in [[0, 1, 3], [0, 3, 2]]:
					var v0: Vector3 = q[tri[0]]
					var v1: Vector3 = q[tri[1]]
					var v2: Vector3 = q[tri[2]]
					var nrm := (v1 - v0).cross(v2 - v0).normalized()
					if nrm.y < 0.0:
						nrm = -nrm
					for v in [v0, v1, v2]:
						V.append(v)
						Nn.append(nrm)
						C.append(col)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_NORMAL] = Nn
	arr[Mesh.ARRAY_COLOR] = C
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.roughness = 1.0
	m.disable_fog = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.disable_receive_shadows = true
	var mi := MeshInstance3D.new()
	mi.name = "FarLand"
	mi.mesh = am
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
