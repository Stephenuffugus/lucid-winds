class_name TownData
extends RefCounted
## THE TOWN IS DATA: a grid of blocks, each with a kind, and a seed. Everything
## else (houses, colours, bins) is made from these two by code, so a bigger
## town costs a few more letters in this file, not megabytes.
## Kinds: H homes, S shops, M market square, P park, B harbour front, L back lanes.
## x runs east, z south, metres. Row 0 is the north (the hedge with the gate);
## the last row is the harbour front (the sea is south); the river is east.

const CELL_W := 60.0          # one block plus its share of the roads, east-west
const CELL_D := 44.0          # north-south
const ROAD := 8.0             # a block is CELL - ROAD: 52 x 36 m (the street lane's block is 59 x 38)
const STAGGER := 9.0          # each row slides east or west so north-south streets bend at every crossing

## The five by five town, by hand. Bigger towns grow from the same rules and the seed.
const TABLE_5 := [
	"HLHPH",
	"HSSLH",
	"PSMSH",
	"LHSLP",
	"BBBBB",
]
const KIND_OF := {"H": "homes", "S": "shops", "M": "market", "P": "park", "B": "harbour", "L": "lanes"}

var n := 5
var seed := 4122
var rows: Array = []          # n strings
var offs: Array = []          # metres, one per row

## SECTIONS (the owner's funnels, 4 Dec evening). The town is cut in two along
## the east-west road north of row `cut`: a brick railway viaduct stands on it
## from the west hedge to the river, closed all the way along. North of it
## (section 0) the homes, the back lanes and the top of the high street; south
## of it (section 1) the market, the shops and the harbour. Two ways through,
## each a FUNNEL with a bend so neither side can be seen from its middle:
##   "arch": the arches passage, for people and dogs, from the end of a north
##           street along inside the viaduct to the end of the south street
##           (the rows are staggered, so the two streets never line up);
##   "gap":  for the dog only, under the boards of a junk-filled lock-up arch,
##           from the back lanes' pavement to the shops' pavement.
## sectioned = false (page ?sections=0, headless sections=0) is the old town.
var sectioned := true
var cut := 2
const LINE_HALF := 4.0        # the viaduct fills the 8 m road: z = line_z -4 .. +4
const SEC_NAMES := ["north", "south"]
## The sample block finished to intricate detail (evening step 5): the homes block
## where play starts. ON since steps 1 to 4 were proven; Vector2i(-1, -1) is off (page ?fine=0).
var fine := Vector2i(0, 0)
## The train over the viaduct: ON since its second look read as a train (page ?train=0 is off).
var train := true
var funnels: Array = []       # [{"id", "kind", "pts": PackedVector3Array north mouth to south mouth, "len", "blocks": [north block, south block], "half": metres either side of the path}]

func _init(size := 5, s := 4122) -> void:
	n = size
	seed = s
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	if n == 5:
		rows = TABLE_5.duplicate()
	else:
		rows = _grow(rng)
	for j in n:
		offs.append(STAGGER * (1.0 if j % 2 == 0 else -1.0) * (0.6 + 0.4 * rng.randf()))
	cut = maxi(1, (n * 2) / 5)
	_make_funnels()

## Larger towns: shops round the market in the middle, the harbour along the
## south, parks one in seven, back lanes one in four, the rest homes.
func _grow(rng: RandomNumberGenerator) -> Array:
	var out := []
	var c := n / 2
	for j in n:
		var s := ""
		for i in n:
			var k := "H"
			var d := maxi(absi(i - c), absi(j - c))
			if j == n - 1:
				k = "B"
			elif i == c and j == c:
				k = "M"
			elif d == 1 and rng.randf() < 0.75:
				k = "S"
			else:
				var r := rng.randf()
				k = "P" if r < 0.14 else ("L" if r < 0.4 else ("S" if r < 0.5 else "H"))
			s += k
		out.append(s)
	return out

func kind(i: int, j: int) -> String:
	return KIND_OF[(rows[j] as String)[i]]

## The centre of block (i, j) in the world.
func centre(i: int, j: int) -> Vector3:
	return Vector3((i - (n - 1) * 0.5) * CELL_W + offs[j], 0.0, (j - (n - 1) * 0.5) * CELL_D)

## Which block a point is in (nearest centre in its row band), clamped to the grid.
func block_at(p: Vector3) -> Vector2i:
	var j := clampi(roundi(p.z / CELL_D + (n - 1) * 0.5), 0, n - 1)
	var i := clampi(roundi((p.x - offs[j]) / CELL_W + (n - 1) * 0.5), 0, n - 1)
	return Vector2i(i, j)

func block_seed(i: int, j: int) -> int:
	return seed * 7919 + j * 131 + i * 17

## Road centre lines: the east-west road north of row j (j = n: south of the last row, the quay road).
func road_z(j: int) -> float:
	return (j - n * 0.5) * CELL_D

## The north-south road west of column i in row j (i = n: east of the last column).
func road_x(i: int, j: int) -> float:
	return (i - n * 0.5) * CELL_W + offs[j]

func west_edge() -> float:
	var m := 1e9
	for j in n:
		m = minf(m, road_x(0, j))
	return m - 6.0

func east_edge() -> float:
	var m := -1e9
	for j in n:
		m = maxf(m, road_x(n, j))
	return m + 6.0

func north_edge() -> float:
	return road_z(0) - 6.0

func quay_z() -> float:
	return road_z(n) + 4.0

## A run from one corner of the town to the other along the roads (a staircase
## north-west to south-east), as points every `step` metres.
func run_path(step := 2.0) -> PackedVector3Array:
	var way: Array[Vector3] = []
	way.append(Vector3(road_x(0, 0), 0, road_z(0)))
	for j in n:
		var x := road_x(j, j)
		way.append(Vector3(x, 0, road_z(j)))
		way.append(Vector3(x, 0, road_z(j + 1)))
		if j + 1 < n:
			way.append(Vector3(road_x(j + 1, j + 1), 0, road_z(j + 1)))
		else:
			way.append(Vector3(road_x(n, j), 0, road_z(j + 1)))
	var out := PackedVector3Array()
	out.append(way[0])
	var carry := 0.0
	for k in range(1, way.size()):
		var a: Vector3 = way[k - 1]
		var b: Vector3 = way[k]
		var L := a.distance_to(b)
		var t := step - carry
		while t <= L:
			out.append(a.lerp(b, t / L))
			t += step
		carry = L - (t - step)
	return out

## Bytes of the table as it would sit in a save or a level file.
func table_bytes() -> int:
	return JSON.stringify({"n": n, "seed": seed, "rows": rows}).length()

# ---------------------------------------------------------------- sections and funnels
func section_of_row(j: int) -> int:
	return 0 if j < cut else 1

func section_of(i: int, j: int) -> int:
	return section_of_row(j)

func line_z() -> float:
	return road_z(cut)

## Which side of the line a point is on (a point inside the viaduct counts by its middle).
func section_at(p: Vector3) -> int:
	return 0 if p.z < line_z() else 1

## The two funnels. The arch runs from the north street at the middle column to
## the south street of the same column (they are 11 to 18 m apart along the
## line: the stagger). The gap runs from the pavement of the next block east on
## the north side, 10 m along inside a lock-up, to the pavement on the south side.
func _make_funnels() -> void:
	funnels.clear()
	var z := line_z()
	var c := n / 2
	var xa := road_x(c, cut - 1)
	var xb := road_x(c, cut)
	if absf(xb - xa) < 10.0:
		xb = xa + 12.0 * signf(xb - xa + 0.001)
	funnels.append(_funnel(0, "arch", xa, xb, z, 1.3))
	var xg := centre(mini(c + 1, n - 1), cut - 1).x + 8.7
	if home:
		# HOME: the gap opens at the end of its back lane (the arch is where it always was: home's street ends there)
		xg = (home_xf() * Vector3(HomeWorld.V0, 0, (HomeWorld.LANE.x + HomeWorld.LANE.y) * 0.5)).x
	# (HOME: 14 m along, so it comes out in the market's open north edge between its two corner cafes)
	funnels.append(_funnel(1, "gap", xg, xg + (14.0 if home else 10.0), z, 2.6))

## HOME (night of 4 Dec): the dog's own corner, laid by hand, is the NORTH section (no town
## blocks north of the viaduct). It is turned so that its east (toward the viaduct) is the
## town's south; its street's middle meets the arch's north mouth.
var home := false
func set_home(on: bool) -> void:
	home = on
	_make_funnels()

func home_xf() -> Transform3D:
	var xa := road_x(n / 2, cut - 1)
	var sz := (HomeWorld.ROAD.x + HomeWorld.ROAD.y) * 0.5
	return Transform3D(Basis(Vector3.UP, -PI * 0.5), Vector3(xa + sz, 0, line_z() - LINE_HALF - HomeWorld.V0))

func _funnel(id: int, kind: String, xa: float, xb: float, z: float, half: float) -> Dictionary:
	var pts := PackedVector3Array([Vector3(xa, 0, z - LINE_HALF), Vector3(xa, 0, z), Vector3(xb, 0, z), Vector3(xb, 0, z + LINE_HALF)])
	var L := 0.0
	for k in range(1, pts.size()):
		L += pts[k - 1].distance_to(pts[k])
	return {"id": id, "kind": kind, "pts": pts, "len": L, "half": half,
		"blocks": [block_at(Vector3(xa, 0, z - LINE_HALF - 6.0)), block_at(Vector3(xb, 0, z + LINE_HALF + 6.0))]}

## Is p inside a funnel (between the viaduct's two faces, near its path)?
## Returns [funnel id, metres along it from the north mouth], or [-1, 0].
func funnel_at(p: Vector3) -> Array:
	if not sectioned or absf(p.z - line_z()) > LINE_HALF:
		return [-1, 0.0]
	for f in funnels:
		var pts: PackedVector3Array = f.pts
		var best := 1e9
		var best_s := 0.0
		var acc := 0.0
		for k in range(1, pts.size()):
			var a: Vector3 = pts[k - 1]
			var b: Vector3 = pts[k]
			var ab := b - a
			var L := ab.length()
			var t := clampf((Vector3(p.x, 0, p.z) - a).dot(ab) / (L * L), 0.0, 1.0)
			var d := Vector3(p.x, 0, p.z).distance_to(a + ab * t)
			if d < best:
				best = d
				best_s = acc + t * L
			acc += L
		if best <= float(f.half) + 0.6:
			return [f.id, best_s]
	return [-1, 0.0]

## A point along a funnel's path, s metres from its north mouth.
func funnel_point(id: int, s: float) -> Vector3:
	var pts: PackedVector3Array = funnels[id].pts
	var acc := 0.0
	for k in range(1, pts.size()):
		var L := pts[k - 1].distance_to(pts[k])
		if s <= acc + L or k == pts.size() - 1:
			return pts[k - 1].lerp(pts[k], clampf((s - acc) / L, 0.0, 1.0))
		acc += L
	return pts[pts.size() - 1]

## A measuring route that stays inside one section: a serpentine along its
## east-west roads and the pavement at the viaduct's foot, joined at the ends.
func section_path(sec: int, step := 2.0) -> PackedVector3Array:
	var lz := line_z()
	var lines := []                # [z, row whose north-south roads give the ends]
	if sec == 0:
		for j in cut:
			lines.append([road_z(j), j])
		lines.append([lz - LINE_HALF - 1.2, cut - 1])
	else:
		lines.append([lz + LINE_HALF + 1.2, cut])
		for j in range(cut + 1, n + 1):
			lines.append([road_z(j), mini(j, n - 1)])
	var way: Array[Vector3] = []
	for k in lines.size():
		var zz: float = lines[k][0]
		var r: int = lines[k][1]
		var xa := road_x(0, r)
		var xb := road_x(n, r)
		if k % 2 == 1:
			var t := xa
			xa = xb
			xb = t
		way.append(Vector3(xa, 0, zz))
		way.append(Vector3(xb, 0, zz))
	var out := PackedVector3Array()
	out.append(way[0])
	var carry := 0.0
	for k in range(1, way.size()):
		var a: Vector3 = way[k - 1]
		var b: Vector3 = way[k]
		var L := a.distance_to(b)
		var t := step - carry
		while t <= L:
			out.append(a.lerp(b, t / L))
			t += step
		carry = L - (t - step)
	return out
