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
