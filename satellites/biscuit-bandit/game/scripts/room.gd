extends NavigationRegion3D
## The furnished room at dog height: a living room (dog bed, sofa) and a
## kitchen-diner (counter, stool, table and chairs, low bench), joined by a
## door left ajar. Built in code. Units are metres; x east, z south, y up.
## All numbers a later builder may want are constants here.

const C_FLOOR_WOOD := Color(0.62, 0.45, 0.31)
const C_FLOOR_TILE := Color(0.55, 0.53, 0.49)    # darker than the walls: it washed out to white in the sun
const C_WALL_LIVING := Color(0.80, 0.69, 0.55)
const C_WALL_KITCHEN := Color(0.60, 0.70, 0.60)
const C_TRIM := Color(0.42, 0.30, 0.22)
const C_WOOD := Color(0.55, 0.36, 0.22)
const C_WOOD_DARK := Color(0.38, 0.25, 0.16)
const C_SOFA := Color(0.36, 0.46, 0.62)
const C_RUG := Color(0.17, 0.34, 0.37)
const C_COUNTER := Color(0.84, 0.81, 0.75)
const C_CABINET := Color(0.45, 0.58, 0.55)
const C_BED := Color(0.52, 0.36, 0.48)
const C_CUSHION := Color(0.85, 0.78, 0.66)

const X_MIN := -4.5
const X_MAX := 5.5
const Z_MIN := -2.5
const Z_MAX := 2.5
const H := 2.6

# The door left ajar (C§3 gap arithmetic in NOTES.md)
const DOOR_Z_N := 0.6          # north jamb
const DOOR_Z_S := 1.3          # south jamb, hinge side: a narrow cottage door
const DOOR_OPEN_DEG := 62.0    # ajar: leaves about 0.55 m. The dog (0.44) and the platter (0.42) fit; a crosswise loaf (0.62) does not
const DOOR_W := 0.68

# Places
const BED_CENTER := Vector3(-1.45, 0.0, -1.98)   # by the north wall, in view from the start
const BED_RX := 0.64           # half size across x
const BED_RZ := 0.44           # half size across z
const TABLE_CENTER := Vector3(2.6, 0.0, -0.1)
const TABLE_SIZE := Vector3(1.6, 0.75, 0.9)
const COUNTER_X0 := 4.9        # front edge of the counter
const COUNTER_Z := Vector2(-2.5, 1.25)
const COUNTER_H := 0.9
const STOOL_POS := Vector3(4.42, 0.0, 1.0)
const STOOL_H := 0.62
const BENCH_POS := Vector3(1.7, 0.0, -2.28)
const BENCH_H := 0.42
const SOFA_Z := Vector2(-1.8, 0.5)     # along the west wall

const LOAF_HOME := Vector3(5.02, COUNTER_H + 0.045, 1.0)
const SAUSAGE_HOME := Vector3(1.8, 0.78, -0.05)        # the table edge: the string lies on the top and hangs off here
const PLATTER_HOME := Vector3(1.7, BENCH_H + 0.012, -2.25)
const COAT_STAND := Vector3(-0.8, 0.0, -0.5)   # on the way from the door to the bed: a snag post

var door_pivot: Node3D
var gap_a := Vector3.ZERO      # jamb corner
var gap_b := Vector3.ZERO      # nearest point on the door panel
var gap_mid := Vector3.ZERO
var gap_dir := Vector3.ZERO    # passage direction (unit, living room -> kitchen)
var gap_width := 0.0
var cover_rects: Array[Rect2] = []      # under-table cover, in x/z
var snag_posts: Array[Vector2] = []     # table and chair legs, x/z
var table_top: MeshInstance3D
var table_top_mat: StandardMaterial3D

var draw_groups := 0
func _ready() -> void:
	_build()
	_bake_nav()
	# one draw call per material for everything that never moves (was ~300)
	draw_groups = Mk.merge_meshes(self, true, [table_top])

func _build() -> void:
	# Floors, ceiling, walls
	Mk.solid(self, Vector3(4.6, 0.2, 5.4), Vector3(-2.3, -0.1, 0), C_FLOOR_WOOD, "FloorLiving")
	Mk.solid(self, Vector3(5.6, 0.2, 5.4), Vector3(2.8, -0.1, 0), C_FLOOR_TILE, "FloorKitchen")
	var ceil := Mk.box(self, Vector3(10.4, 0.1, 5.4), Vector3(0.5, H + 0.05, 0), Color(0.93, 0.9, 0.84))
	ceil.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# outer walls (split at the interior wall so each room has its colour)
	Mk.solid(self, Vector3(4.6, H, 0.2), Vector3(-2.3, H * 0.5, Z_MIN - 0.1), C_WALL_LIVING, "WallN1")
	Mk.solid(self, Vector3(5.6, H, 0.2), Vector3(2.8, H * 0.5, Z_MIN - 0.1), C_WALL_KITCHEN, "WallN2")
	Mk.solid(self, Vector3(4.6, H, 0.2), Vector3(-2.3, H * 0.5, Z_MAX + 0.1), C_WALL_LIVING, "WallS1")
	Mk.solid(self, Vector3(5.6, H, 0.2), Vector3(2.8, H * 0.5, Z_MAX + 0.1), C_WALL_KITCHEN, "WallS2")
	Mk.solid(self, Vector3(0.2, H, 5.4), Vector3(X_MIN - 0.1, H * 0.5, 0), C_WALL_LIVING, "WallW")
	Mk.solid(self, Vector3(0.2, H, 5.4), Vector3(X_MAX + 0.1, H * 0.5, 0), C_WALL_KITCHEN, "WallE")
	# skirting boards read the floor line at dog height
	for z in [Z_MIN + 0.01, Z_MAX - 0.01]:
		Mk.box(self, Vector3(10.0, 0.1, 0.02), Vector3(0.5, 0.05, z), C_TRIM)
	# interior wall with the doorway
	var nlen := DOOR_Z_N - Z_MIN
	Mk.solid(self, Vector3(0.2, H, nlen), Vector3(0, H * 0.5, Z_MIN + nlen * 0.5), C_WALL_LIVING, "WallMidN")
	var slen := Z_MAX - DOOR_Z_S
	Mk.solid(self, Vector3(0.2, H, slen), Vector3(0, H * 0.5, DOOR_Z_S + slen * 0.5), C_WALL_LIVING, "WallMidS")
	Mk.solid(self, Vector3(0.2, H - 2.0, DOOR_Z_S - DOOR_Z_N), Vector3(0, 2.0 + (H - 2.0) * 0.5, (DOOR_Z_N + DOOR_Z_S) * 0.5), C_WALL_LIVING, "Lintel")
	for z in [DOOR_Z_N + 0.03, DOOR_Z_S - 0.03]:
		Mk.box(self, Vector3(0.24, 2.0, 0.06), Vector3(0, 1.0, z), C_TRIM)
	Mk.box(self, Vector3(0.24, 0.06, DOOR_Z_S - DOOR_Z_N), Vector3(0, 2.0, (DOOR_Z_N + DOOR_Z_S) * 0.5), C_TRIM)
	_build_door()
	_build_living()
	_build_kitchen()

func _build_door() -> void:
	door_pivot = Node3D.new()
	door_pivot.name = "Door"
	door_pivot.position = Vector3(0.12, 0, DOOR_Z_S - 0.02)
	door_pivot.rotation.y = -deg_to_rad(DOOR_OPEN_DEG)
	add_child(door_pivot)
	Mk.solid(door_pivot, Vector3(0.04, 1.96, DOOR_W), Vector3(0.02, 0.98, -DOOR_W * 0.5), Color(0.72, 0.52, 0.34), "DoorPanel")
	Mk.box(door_pivot, Vector3(0.06, 0.4, 0.5), Vector3(0.02, 1.5, -DOOR_W * 0.5), Color(0.62, 0.44, 0.28))
	Mk.box(door_pivot, Vector3(0.06, 0.4, 0.5), Vector3(0.02, 0.6, -DOOR_W * 0.5), Color(0.62, 0.44, 0.28))
	Mk.sphere(door_pivot, 0.035, Vector3(0.08, 0.95, -DOOR_W + 0.08), Color(0.85, 0.72, 0.3))
	# The gap: from the jamb corner to the nearest point of the panel's face.
	var th := deg_to_rad(DOOR_OPEN_DEG)
	var u := Vector3(sin(th), 0, -cos(th))
	var hinge := Vector3(0.12, 0, DOOR_Z_S - 0.02)
	gap_a = Vector3(0.1, 0, DOOR_Z_N)
	var t := (gap_a - hinge).dot(u)
	var face_n := Vector3(-u.z, 0, u.x)  # panel normal, pointing toward the jamb side
	if face_n.dot(gap_a - hinge) < 0.0:
		face_n = -face_n
	gap_b = hinge + u * t + face_n * 0.04
	gap_width = gap_a.distance_to(gap_b)
	gap_mid = (gap_a + gap_b) * 0.5
	gap_dir = u   # walking along the panel takes the dog from the doorway into the kitchen

## The rug is the one floor with grip; everything else is smooth (paws scrabble).
func is_rug(p: Vector3) -> bool:
	return absf(p.x + 2.3) < 1.3 and absf(p.z + 0.3) < 1.1

func _build_living() -> void:
	# rug
	var rug := Mk.box(self, Vector3(2.6, 0.012, 2.2), Vector3(-2.3, 0.006, -0.3), C_RUG)
	rug.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	Mk.box(self, Vector3(2.2, 0.014, 1.8), Vector3(-2.3, 0.007, -0.3), Color(0.27, 0.43, 0.43))   # darker: it burned to pale mint
	# sofa against the west wall: seat 0.45 high, a thing to jump on
	var sz := (SOFA_Z.x + SOFA_Z.y) * 0.5
	var sl := SOFA_Z.y - SOFA_Z.x
	Mk.solid(self, Vector3(0.9, 0.45, sl), Vector3(X_MIN + 0.45, 0.225, sz), C_SOFA, "SofaSeat")
	Mk.solid(self, Vector3(0.22, 0.45, sl), Vector3(X_MIN + 0.11, 0.45 + 0.225, sz), C_SOFA.darkened(0.12), "SofaBack")
	for az in [SOFA_Z.x + 0.1, SOFA_Z.y - 0.1]:
		Mk.solid(self, Vector3(0.9, 0.2, 0.2), Vector3(X_MIN + 0.45, 0.55, az), C_SOFA.darkened(0.08), "SofaArm")
	for cz in [sz - sl * 0.25, sz + sl * 0.25]:
		Mk.box(self, Vector3(0.62, 0.08, sl * 0.46), Vector3(X_MIN + 0.55, 0.49, cz), C_SOFA.lightened(0.12))
	# bookshelf by the south wall, floor lamp, a plant: things to read the space by
	# bookshelf against the west wall, south of the sofa
	Mk.solid(self, Vector3(0.35, 1.6, 1.2), Vector3(X_MIN + 0.18, 0.8, 1.6), C_WOOD, "Shelf")
	for i in 3:
		Mk.box(self, Vector3(0.02, 0.03, 1.1), Vector3(X_MIN + 0.36, 0.45 + i * 0.45, 1.6), C_WOOD_DARK)
		for j in 5:
			Mk.box(self, Vector3(0.22, 0.3, 0.07), Vector3(X_MIN + 0.2, 0.62 + i * 0.45, 1.15 + j * 0.2 + (i % 2) * 0.05),
				[Color(0.7, 0.3, 0.3), Color(0.3, 0.5, 0.6), Color(0.8, 0.7, 0.4), Color(0.4, 0.6, 0.4), Color(0.6, 0.5, 0.7)][(i + j) % 5])
	Mk.solid_cyl(self, 0.05, 1.5, Vector3(-4.1, 0.75, Z_MIN + 0.35), C_WOOD_DARK, "LampPole")
	Mk.cyl(self, 0.22, 0.28, Vector3(-4.1, 1.55, Z_MIN + 0.35), Color(0.98, 0.88, 0.6), "", 0.14)
	Mk.solid_cyl(self, 0.16, 0.32, Vector3(-0.6, 0.16, 2.1), Color(0.7, 0.42, 0.3), "Pot")
	Mk.sphere(self, 0.3, Vector3(-0.6, 0.6, 2.1), Color(0.35, 0.58, 0.32), "", Vector3(1, 1.3, 1))
	# a coat stand on the way home: the sausage string can catch on it
	Mk.cyl(self, 0.2, 0.03, COAT_STAND + Vector3(0, 0.015, 0), C_WOOD_DARK, "", 0.17)
	Mk.solid_cyl(self, 0.03, 1.75, COAT_STAND + Vector3(0, 0.875, 0), C_WOOD_DARK, "CoatStand")
	for i in 3:
		var hk := Mk.box(self, Vector3(0.18, 0.025, 0.025), COAT_STAND + Vector3(0, 1.62, 0), C_WOOD_DARK)
		hk.rotation.y = i * PI / 3.0
	Mk.cyl(self, 0.12, 0.12, COAT_STAND + Vector3(0.1, 1.55, 0.0), Color(0.3, 0.32, 0.5), "", 0.1)
	Mk.box(self, Vector3(0.08, 0.7, 0.03), COAT_STAND + Vector3(-0.07, 1.25, 0.05), Color(0.75, 0.3, 0.28))
	snag_posts.append(Vector2(COAT_STAND.x, COAT_STAND.z))
	# the dog bed by the far wall: low, soft, no collision (the dog steps in)
	var bed := Node3D.new()
	bed.name = "Bed"
	bed.position = BED_CENTER
	add_child(bed)
	var rim := Mk.cyl(bed, 1.0, 0.16, Vector3(0, 0.08, 0), C_BED, "", 1.0, 28)
	rim.scale = Vector3(BED_RX + 0.1, 1, BED_RZ + 0.1)
	var cush := Mk.cyl(bed, 1.0, 0.1, Vector3(0, 0.07, 0), C_CUSHION, "", 1.0, 28)
	cush.scale = Vector3(BED_RX - 0.02, 1, BED_RZ - 0.02)

func _build_kitchen() -> void:
	# counter along the east wall, with a sink and cupboards
	var cz := (COUNTER_Z.x + COUNTER_Z.y) * 0.5
	var cl := COUNTER_Z.y - COUNTER_Z.x
	var cdepth := X_MAX - COUNTER_X0
	Mk.solid(self, Vector3(cdepth - 0.06, COUNTER_H - 0.1, cl), Vector3(COUNTER_X0 + cdepth * 0.5 + 0.03, (COUNTER_H - 0.1) * 0.5 + 0.06, cz), C_CABINET, "Counter")
	Mk.solid(self, Vector3(cdepth + 0.02, 0.06, cl), Vector3(COUNTER_X0 + cdepth * 0.5 - 0.01, COUNTER_H - 0.03, cz), C_COUNTER, "CounterTop")
	Mk.box(self, Vector3(cdepth - 0.1, 0.06, cl), Vector3(COUNTER_X0 + cdepth * 0.5 + 0.05, 0.03, cz), C_TRIM)
	for i in 6:
		Mk.box(self, Vector3(0.015, 0.6, 0.02), Vector3(COUNTER_X0 + 0.02, 0.45, COUNTER_Z.x + 0.62 * (i + 0.5)), C_CABINET.darkened(0.25))
	Mk.box(self, Vector3(0.4, 0.012, 0.5), Vector3(5.2, COUNTER_H + 0.001, -1.4), Color(0.6, 0.64, 0.68))
	Mk.cyl(self, 0.02, 0.25, Vector3(5.42, COUNTER_H + 0.12, -1.4), Color(0.7, 0.72, 0.75))
	Mk.solid(self, Vector3(0.35, 0.7, cl), Vector3(X_MAX - 0.175, 1.85, cz), C_CABINET, "UpperCab")
	# fridge (never cover, ruling 28: it is just a wall here)
	Mk.solid(self, Vector3(0.68, 1.8, 0.8), Vector3(X_MAX - 0.36, 0.9, 2.05), Color(0.88, 0.9, 0.9), "Fridge")
	# chopping board and a bowl near the cook's work spot
	Mk.box(self, Vector3(0.32, 0.02, 0.45), Vector3(5.15, COUNTER_H + 0.01, 0.15), Color(0.78, 0.6, 0.4))
	Mk.cyl(self, 0.12, 0.08, Vector3(5.25, COUNTER_H + 0.04, -0.4), Color(0.85, 0.5, 0.4), "", 0.16)
	# the stool, the dog's step up to the loaf
	Mk.solid_cyl(self, 0.19, 0.05, STOOL_POS + Vector3(0, STOOL_H - 0.025, 0), C_WOOD, "StoolSeat")
	Mk.solid_cyl(self, 0.05, STOOL_H - 0.05, STOOL_POS + Vector3(0, (STOOL_H - 0.05) * 0.5, 0), C_WOOD_DARK, "StoolLeg")
	Mk.cyl(self, 0.17, 0.03, STOOL_POS + Vector3(0, 0.25, 0), C_WOOD_DARK)
	# dining table: legs block, the top is skipped by the camera but blocks sight
	var tc := TABLE_CENTER
	var ts := TABLE_SIZE
	var top := Mk.solid(self, Vector3(ts.x, 0.05, ts.z), Vector3(tc.x, ts.y - 0.025, tc.z), C_WOOD, "TableTop", Mk.L_CAM_SKIP, false)
	table_top_mat = Mk.mat(C_WOOD).duplicate()
	table_top_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	table_top = Mk.box(top, Vector3(ts.x, 0.05, ts.z), Vector3.ZERO, table_top_mat)
	for sx in [-1, 1]:
		for sz in [-1, 1]:
			var lp := Vector3(tc.x + sx * (ts.x * 0.5 - 0.07), (ts.y - 0.05) * 0.5, tc.z + sz * (ts.z * 0.5 - 0.07))
			Mk.solid(self, Vector3(0.06, ts.y - 0.05, 0.06), lp, C_WOOD_DARK, "TableLeg", Mk.L_CAM_SKIP)
			snag_posts.append(Vector2(lp.x, lp.z))
	cover_rects.append(Rect2(tc.x - ts.x * 0.5 + 0.05, tc.z - ts.z * 0.5 + 0.05, ts.x - 0.1, ts.z - 0.1))
	# four chairs, two each side, facing the table
	for cx in [tc.x - 0.5, tc.x + 0.5]:
		_chair(Vector3(cx, 0, tc.z - ts.z * 0.5 - 0.27), 1)
		_chair(Vector3(cx, 0, tc.z + ts.z * 0.5 + 0.27), -1)
	# low bench by the north wall: the platter waits here
	Mk.solid(self, Vector3(1.4, 0.05, 0.42), BENCH_POS + Vector3(0, BENCH_H - 0.025, 0.0), C_WOOD, "BenchTop")
	for bx in [-0.62, 0.62]:
		Mk.solid(self, Vector3(0.06, BENCH_H - 0.05, 0.38), BENCH_POS + Vector3(bx, (BENCH_H - 0.05) * 0.5, 0), C_WOOD_DARK, "BenchLeg")
	# a window on the south wall of the kitchen: light from outside reads the space
	Mk.box(self, Vector3(1.4, 1.0, 0.03), Vector3(2.6, 1.55, Z_MAX - 0.005), Mk.mat(Color(0.75, 0.88, 0.98), 0.3, 0.6))
	Mk.box(self, Vector3(1.5, 0.06, 0.08), Vector3(2.6, 1.02, Z_MAX - 0.03), C_TRIM)

## A chair: facing = +1 means it faces south (+z), toward a table on its south side.
func _chair(p: Vector3, facing: int) -> void:
	var seat_h := 0.45
	Mk.solid(self, Vector3(0.42, 0.04, 0.42), p + Vector3(0, seat_h - 0.02, 0), C_WOOD.lightened(0.08), "ChairSeat", Mk.L_CAM_SKIP)
	for sx in [-0.18, 0.18]:
		for sz in [-0.18, 0.18]:
			var lp := p + Vector3(sx, (seat_h - 0.04) * 0.5, sz)
			Mk.solid(self, Vector3(0.035, seat_h - 0.04, 0.035), lp, C_WOOD_DARK, "ChairLeg", Mk.L_CAM_SKIP)
			snag_posts.append(Vector2(lp.x, lp.z))
	Mk.solid(self, Vector3(0.42, 0.45, 0.04), p + Vector3(0, seat_h + 0.225, -facing * 0.19), C_WOOD.lightened(0.08), "ChairBack", Mk.L_CAM_SKIP)

func _bake_nav() -> void:
	var nm := NavigationMesh.new()
	nm.agent_radius = 0.2
	nm.agent_height = 1.6
	nm.agent_max_climb = 0.1
	nm.cell_size = 0.1
	nm.cell_height = 0.05
	nm.geometry_parsed_geometry_type = NavigationMesh.PARSED_GEOMETRY_STATIC_COLLIDERS
	nm.geometry_collision_mask = Mk.L_WORLD | Mk.L_CAM_SKIP
	navigation_mesh = nm
	bake_navigation_mesh(false)

## Is this x/z point under the table (cover)?
func in_cover(p: Vector3) -> bool:
	for r in cover_rects:
		if r.has_point(Vector2(p.x, p.z)):
			return true
	return false

func on_bed(p: Vector3) -> bool:
	var dx := (p.x - BED_CENTER.x) / (BED_RX + 0.08)
	var dz := (p.z - BED_CENTER.z) / (BED_RZ + 0.08)
	return dx * dx + dz * dz <= 1.0

## The ground under a point (the plan's part 4, as the TOWN lane's sections answer
## it): the rugs are carpet, the kitchen tile, the living room's boards wood.
func ground_kind(p: Vector3) -> String:
	if is_rug(p):
		return "carpet"
	return "tile" if room_of(p) == "kitchen" else "wood"

func room_of(p: Vector3) -> String:
	return "living" if p.x < 0.0 else "kitchen"
