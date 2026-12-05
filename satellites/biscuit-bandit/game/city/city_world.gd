class_name CityWorld
extends StreetWorld
## The city's always-there base and the "room" the dog and the camera ask about.
## Extends the street lane's world only for that interface; it builds none of the
## street. Here: the land round the bay (the avenue and the cross street going on
## past the chunk, a road every block), the water (one plane, its ripples in the
## shader), and the far shapes (CityFar). The chunks hang beside it.

var main: Node3D
var far := {}

const LAND := Color(0.5, 0.49, 0.47)
const BLOCK := Color(0.44, 0.43, 0.42)

func _ready() -> void:
	table_top_mat.albedo_color = Color(1, 1, 1, 1)
	var g := CityGeo.new()
	g.begin("base")
	var W := CityStreet.WATER_Y
	# the land west of the water's edge (outside the chunk; the chunk lays its own ground over its part)
	g.slab(Vector3(-900, -0.6, -900), Vector3(CityStreet.X0, -0.02, 900), LAND)
	g.slab(Vector3(CityStreet.X0, -0.6, -900), Vector3(CityStreet.X1, -0.02, CityStreet.Z0), LAND)
	g.slab(Vector3(CityStreet.X0, -0.6, CityStreet.Z1), Vector3(CityStreet.X1, -0.02, 900), LAND)
	# the two arms of land round the bay, with their quay walls
	g.slab(Vector3(CityStreet.X1, -0.6, -900), Vector3(900, -0.02, -140), LAND)
	g.slab(Vector3(CityStreet.X1, -0.6, 140), Vector3(900, -0.02, 900), LAND)
	g.slab(Vector3(CityStreet.X1, W - 2.0, -900), Vector3(900, -0.02, -140), Color(0.45, 0.44, 0.42))
	g.slab(Vector3(CityStreet.X1, W - 2.0, 140), Vector3(900, -0.02, 900), Color(0.45, 0.44, 0.42))
	g.slab(Vector3(CityStreet.X1 - 0.6, W - 2.0, -140), Vector3(CityStreet.X1, -0.02, CityStreet.Z0), Color(0.45, 0.44, 0.42))
	g.slab(Vector3(CityStreet.X1 - 0.6, W - 2.0, CityStreet.Z1), Vector3(CityStreet.X1, -0.02, 140), Color(0.45, 0.44, 0.42))
	# the roads going on: the avenue west, the cross street north and south, a road every block
	g.slab(Vector3(-900, -0.02, -CityStreet.AV), Vector3(CityStreet.X0, 0.0, CityStreet.AV), CityStreet.C_ROAD)
	g.slab(Vector3(-900, 0.0, -CityStreet.AV_P), Vector3(CityStreet.X0, 0.1, -CityStreet.AV), CityStreet.C_PAV)
	g.slab(Vector3(-900, 0.0, CityStreet.AV), Vector3(CityStreet.X0, 0.1, CityStreet.AV_P), CityStreet.C_PAV)
	g.slab(Vector3(CityStreet.CX.x, -0.02, -900), Vector3(CityStreet.CX.y, 0.0, CityStreet.Z0), CityStreet.C_ROAD)
	g.slab(Vector3(CityStreet.CX.x, -0.02, CityStreet.Z1), Vector3(CityStreet.CX.y, 0.0, 900), CityStreet.C_ROAD)
	for x: float in [-120.0, -180.0, -250.0]:
		g.slab(Vector3(x - 5, -0.02, -900), Vector3(x + 5, 0.0, 900), CityStreet.C_ROAD)
	for z: float in [-75.0, 75.0, -160.0, 160.0]:
		g.slab(Vector3(-900, -0.02, z - 5), Vector3(CityStreet.X1, 0.0, z + 5), CityStreet.C_ROAD)
	# the water: the bay and the sea beyond (one plane), and a darker bed under it
	g.slab(Vector3(CityStreet.X1 - 1.0, W - 0.05, -900), Vector3(2000, W, 900), Color(0.09, 0.27, 0.38, CityGeo.A_WATER))
	g.slab(Vector3(CityStreet.X1 - 1.0, W - 6.0, -900), Vector3(2000, W - 5.9, 900), Color(0.08, 0.2, 0.26))
	baked = []
	var base := g.finish("base", self, false)
	base.name = "Base"
	baked.append(base)
	far["skyline"] = CityFar.skyline(self)
	far["shells"] = CityFar.shells(self)
	var sf := CityFar.self_far(self)
	far["self_body"] = sf[0]
	far["self_top"] = sf[1]
	var sfs := CityFar.statue_far(self, CityIsland.STATUE_AT, CityIsland.STATUE_YAW)
	far["statue"] = sfs[0]
	far["torch_glow"] = sfs[1]
	far["island"] = CityFar.island_far(self)
	# the ground everywhere outside the chunks: she never falls through the world
	var sb := StaticBody3D.new()
	sb.name = "BaseSolid"
	sb.collision_layer = Mk.L_WORLD
	sb.collision_mask = 0
	add_child(sb)
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = Vector3(4000, 1.0, 4000)
	cs.shape = bs
	cs.position = Vector3(0, W - 6.5, 0)
	sb.add_child(cs)

func _process(_dt: float) -> void:
	pass

## Which part of the city a point is in (tests, hiding, the water's rescue).
func room_of(p: Vector3) -> String:
	if main and main.has_method("place_of"):
		return main.place_of(p)
	return "street"

func ground_y(_x: float, _z: float) -> float:
	return CityStreet.PAV

func hidden(_p: Vector3) -> bool:
	return false

func in_cover(_p: Vector3) -> bool:
	return false
