class_name CornerWorld
extends StreetWorld
## THE OLD LADY'S CORNER (STORY lane): about 30 by 30 m, laid by hand in code.
## x east, z south, metres; the gardens are at y 0, the road 0.12 lower.
## Her cottage (x -6..2, z -9..-4) has ONE real room (x -1.75..1.75, z -8.75..-4.25):
## a table by the open side window, her chair, the plate with her lunch, a box
## under the window inside, a dresser, the range, a back door with a cat flap.
## The front garden with a gate and a front step; the side passage (x 2..4) with
## a water butt under the window; the cat's wall (x 4.5..4.8, 1.25 m) in the sun;
## the back garden and a hole in the wall into the dog's own yard next door; a
## bit of the street; the houses opposite. Closed all round; never an empty horizon.
## Every number a mission or a test needs is a constant here.

const FLOOR := 0.0
const ROAD_Y := -0.12
const ROOM := Rect2(-1.75, -8.75, 3.5, 4.5)       # her room, inside the walls
const COTTAGE := Rect2(-6.0, -9.0, 8.0, 5.0)
const DOOR_X := Vector2(-1.55, -0.75)            # the front door (south wall)
const STEP := Vector3(-1.15, 0.13, -3.72)        # the front step's top, where the cat sits and calls
const STEP_SIZE := Vector3(1.2, 0.13, 0.56)
const DOOR_IN := Vector3(-1.15, 0.0, -4.75)      # just inside the door
const DOORWAY := Vector3(-1.15, 0.0, -4.12)      # where she stands to fuss over the cat
const WIN_Z := Vector2(-6.95, -5.65)             # the side window (east wall), along z
const SILL_Y := 0.95
const SILL_X := Vector2(1.6, 2.3)                # the sill, inside board to outside ledge
const WIN_TOP := 2.0
const BOX := Rect2(1.15, -6.95, 0.6, 0.5)         # her footstool under the window's north half: the way back UP to the sill (x, z)
const BOX_H := 0.45                               # (the lunch is taken by paws up at her table, from the floor)
const TABLE := Rect2(-0.4, -6.9, 0.95, 1.2)
const TABLE_H := 0.74
const PLATE := Vector3(0.24, 0.752, -6.1)        # the big plate, on the table by the window (a dog with her paws up on its east edge reaches it)
const CHAIR := Vector3(-0.8, 0.0, -6.3)          # her chair (she faces the window, east)
const CHAIR_SEAT := 0.46
const BACK_DOOR_X := Vector2(0.8, 1.6)           # north wall
const FLAP := Rect2(0.91, -9.0, 0.58, 0.25)      # the cat flap: x, z, width, depth
const FLAP_H := 0.62
const BUTT := Vector3(2.42, 0.0, -6.3)           # the water butt under the window, outside
const BUTT_R := 0.3
const BUTT_H := 0.64                            # (brief 131: was 0.56) the staircase's middle step: three equal steps of about 0.32 m
const STAIR_CRATE := Vector3(3.0, 0.0, -6.3)           # (brief 131) the crate in front of the butt: the staircase's low step
const STAIR_FOOT := Vector3(3.6, 0.0, -6.3)            # standing at the staircase's foot, facing the window
const STAIR_CRATE_S := Vector3(0.42, 0.32, 0.38)    # 0.32 up, the butt 0.32 more, the sill 0.31: each one Jump (the DOG lane's assisted hop takes a top 0.3 m or more above her paws)
const PASSAGE := Rect2(2.0, -12.0, 2.5, 8.0)
const BACK := Rect2(-7.6, -12.0, 11.6, 3.0)      # her back garden
const CAT_WALL_X := Vector2(4.5, 4.8)
const CAT_WALL_H := 1.25
const SUN_SPOT := Vector3(4.65, 1.25, -3.2)      # the sunny spot on the wall, by the passage (in clear view from where the dog starts)
const HOLE_Z := Vector2(-11.1, -10.3)            # the hole in the cat's wall, at the back
const HOLE_H := 0.78
const FRONT_WALL_Z := 2.6
const GATE_X := Vector2(-1.9, -0.4)             # (brief 139, the clumsy player) 1.5 m: a child steering at her door from along the pavement hit the wall beside the 1 m gap and stuck
const PAVE_Z := Vector2(2.85, 5.2)
const ROAD_ZZ := Vector2(5.2, 10.2)
const FAR_PAVE_Z := Vector2(10.2, 12.0)
const WEST := -7.6
const EAST := 12.0
const NORTH := -12.0
const SOUTH := 12.0
const HOME := Rect2(7.0, -6.0, 4.6, 5.4)          # the dog's own yard by its kennel: home
const KENNEL := Vector3(9.6, 0.0, -4.6)
const BOWL := Vector3(8.6, 0.0, -3.4)
const WOOL := Vector3(-3.2, 0.0, -1.6)            # her ball of wool, dropped on the lawn
const BASKET := Vector3(-2.0, 0.0, -3.7)          # her basket by the step: bring things back here
const FISH := Vector3(-4.6, 0.0, 11.3)            # the fish parcel on a doorstep opposite
const SAUCER := Vector3(-0.42, 0.0, -3.62)        # the cat's saucer by the step
const SMALL_PLATE := Vector3(-0.78, 0.14, -3.62)  # turn three: the small plate on the step (its east end)
const CAT_CALL := Vector3(-1.5, 0.13, -3.55)       # where the cat sits and calls: the step's west end, in view of a dog on the path
const DOG_START := Vector3(2.6, 0.02, -0.6)      # in her front garden by the cat's wall: her window ahead, the cat on its wall 3.3 m off (it read as a speck from further)
const DOG_YAW := -0.3                             # turned a little east: her window left of the middle, the cat on its wall right of it, clear of the buttons

const C_WALL := Color(0.8, 0.53, 0.46)           # her cottage: a warm pink render (it was cream: it bleached to a white blank in the sun)
const C_WALL2 := Color(0.72, 0.47, 0.42)          # the same render on the shaded sides
const C_FOOT := Color(0.3, 0.26, 0.25)            # the tarred foot of her walls
const C_DOOR := Color(0.1, 0.28, 0.66)            # her front door: ONE strong colour, cobalt blue
const C_PAPER := Color(0.62, 0.4, 0.34)           # inside: a warm rose wallpaper
const C_DADO := Color(0.3, 0.22, 0.16)            # dark panelling under the dado rail
const C_CEIL := Color(0.62, 0.55, 0.46)           # a warm, darker ceiling, so the lunch is the brightest thing in the room
const C_ROOM := Color(0.62, 0.4, 0.34)           # inside: the rose wallpaper
const C_FLOORB := Color(0.55, 0.38, 0.25)        # floorboards
const C_THATCH := Color(0.5, 0.36, 0.3)
const C_GREEN_DOOR := Color(0.22, 0.48, 0.4)
const C_BLUE := Color(0.32, 0.45, 0.66)
const C_STONE := Color(0.62, 0.6, 0.55)
const C_FLAG := Color(0.58, 0.56, 0.52)
const C_LAWN := Color(0.33, 0.5, 0.25)
const C_RED := Color(0.78, 0.25, 0.2)
const C_WALLBRICK := Color(0.62, 0.38, 0.3)      # the cat's wall: warmer and lighter than the street's brick
const C_POT := Color(0.72, 0.4, 0.26)
const C_CREAM := Color(0.96, 0.93, 0.85)
const C_MOSS := Color(0.36, 0.46, 0.25)

var window_mode := "open"        # "open" | "crack": the side window (turn two shuts it to a crack)
var flap_open := false           # the cat flap: latched (turn one) or open
var sash: Node3D                 # the lower sash, drawn: slides down to the crack
var sash_cs: CollisionShape3D    # blocks the dog when cracked (L_CAM_SKIP: sight passes, the dog does not)
var flap: Node3D                 # the flap itself, swings
var flap_cs: CollisionShape3D    # latched: blocks the gap
var door: Node3D                 # the front door leaf, swings open when she comes out
var door_open := 0.0
var door_want := 0.0
var flap_swing := 0.0
var _bob := 0.0
var room_meshes: Array[MeshInstance3D] = []
var guide: Node3D
var guide_on := false
var guide_hover: Node3D

func _ready() -> void:
	table_top_mat.albedo_color = Color(1, 1, 1, 1)
	g = StreetGeo.new(self)
	_ground()
	_cottage()
	_room()
	_front_garden()
	_passage_and_back()
	_cat_wall()
	_dog_yard()
	_street()
	_opposite()
	_bounds()
	_far()
	baked = g.finish()
	for mi in baked:
		if mi.name.begins_with("Baked_deco"):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF   # flowers and leaves: no shadow pass (triangles)
		if mi.name.begins_with("Baked_room"):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF   # her room is lit, not a dark box
			room_meshes.append(mi)
	_moving_parts()
	_guide()
	hide_rects = {
		"passage": Rect2(2.0, -9.0, CAT_WALL_X.x - 2.0, 4.6),
		"back": BACK,
		"side": Rect2(CAT_WALL_X.y, -12.0, 6.5 - CAT_WALL_X.y, 6.0),
	}
	set_window("open")
	set_flap(false)

# ---------------------------------------------------------------- ground
func _ground() -> void:
	# lawns and paths at 0, the road a kerb lower, land beyond for the horizon
	g.ground(WEST, CAT_WALL_X.x, -4.0, FRONT_WALL_Z, FLOOR, C_LAWN)
	g.ground(WEST, CAT_WALL_X.x, NORTH, -4.0, FLOOR, Color(0.36, 0.46, 0.27))
	g.ground(CAT_WALL_X.y, EAST, NORTH, FRONT_WALL_Z, FLOOR, Color(0.4, 0.5, 0.3))
	g.ground(-30.0, 30.0, FRONT_WALL_Z, PAVE_Z.y, FLOOR, C_PAV)
	g.ground(-30.0, 30.0, PAVE_Z.y + KERB, ROAD_ZZ.y - KERB, ROAD_Y, C_ROAD)
	g.slope(Vector3(0, FLOOR, PAVE_Z.y), Vector3(0, ROAD_Y, PAVE_Z.y + KERB), 60.0, C_KERB)
	g.slope(Vector3(0, ROAD_Y, ROAD_ZZ.y - KERB), Vector3(0, FLOOR, ROAD_ZZ.y), 60.0, C_KERB)
	g.ground(-30.0, 30.0, ROAD_ZZ.y, 30.0, FLOOR, C_PAV)
	g.ground(-60.0, 60.0, -60.0, NORTH, FLOOR - 0.02, Color(0.36, 0.45, 0.3), 0.3, false)
	g.ground(-60.0, WEST, NORTH, 60.0, FLOOR - 0.02, Color(0.36, 0.45, 0.3), 0.3, false)
	g.ground(EAST, 60.0, NORTH, 60.0, FLOOR - 0.02, Color(0.36, 0.45, 0.3), 0.3, false)
	# the path from her gate to her step: flagstones, no two the same
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	var z := FRONT_WALL_Z - 0.4
	while z > -3.4:
		var w := rng.randf_range(0.42, 0.6)
		g.box(Vector3(w, 0.03, rng.randf_range(0.36, 0.48)), Vector3(-1.15 + rng.randf_range(-0.06, 0.06), 0.012, z), C_FLAG.lerp(C_STONE, rng.randf()), false, Basis(Vector3.UP, rng.randf_range(-0.12, 0.12)), "ground")
		z -= 0.55
	# the road's middle line, dashed
	for x in range(-28, 30, 3):
		g.box(Vector3(1.5, 0.01, 0.1), Vector3(x, ROAD_Y + 0.005, (ROAD_ZZ.x + ROAD_ZZ.y) * 0.5), C_LINE, false, Basis(), "ground")

# ---------------------------------------------------------------- her cottage, outside
func _cottage() -> void:
	var x0 := COTTAGE.position.x
	var x1 := COTTAGE.end.x
	var z0 := COTTAGE.position.y
	var z1 := COTTAGE.end.y
	var H := 2.7
	var T := 0.25
	# the west part (the rest of the house): a solid block, render all round
	g.box(Vector3(-2.0 - x0, H, z1 - z0), Vector3((x0 - 2.0) * 0.5, H * 0.5, (z0 + z1) * 0.5), C_WALL)
	# the real room's walls (its own group so it does not shade itself)
	g.default_group = "room"
	# south wall: door gap and front window gap
	_wall_x(-2.0, DOOR_X.x, z1 - T, z1, 0.0, H, C_WALL)
	_wall_x(DOOR_X.y, -0.6, z1 - T, z1, 0.0, H, C_WALL)
	_wall_x(0.85, x1, z1 - T, z1, 0.0, H, C_WALL)
	_wall_x(DOOR_X.x, DOOR_X.y, z1 - T, z1, 2.0, H, C_WALL)          # over the door
	_wall_x(-0.6, 0.85, z1 - T, z1, 0.0, 0.95, C_WALL)               # under the front window
	_wall_x(-0.6, 0.85, z1 - T, z1, 2.0, H, C_WALL)                  # over it
	# the front window: glass (solid), white frame, curtains drawn back
	g.collide(Vector3(1.45, 1.05, 0.04), Transform3D(Basis(), Vector3(0.125, 1.475, z1 - 0.12)))   # clean glass: seen through, solid
	_frame(Vector3(0.125, 1.475, z1 - 0.02), 1.45, 1.05, false)
	g.box(Vector3(1.57, 0.06, 0.18), Vector3(0.125, 0.93, z1 + 0.06), C_CREAM, false)
	# east wall (the passage side): the side window gap
	_wall_z(x1 - T, x1, z0, WIN_Z.x, 0.0, H, C_WALL2)
	_wall_z(x1 - T, x1, WIN_Z.y, z1, 0.0, H, C_WALL2)
	_wall_z(x1 - T, x1, WIN_Z.x, WIN_Z.y, 0.0, SILL_Y, C_WALL2)
	_wall_z(x1 - T, x1, WIN_Z.x, WIN_Z.y, WIN_TOP, H, C_WALL2)
	# north wall: the back door gap with the cat flap
	_wall_x(-2.0, BACK_DOOR_X.x, z0, z0 + T, 0.0, H, C_WALL2)
	_wall_x(BACK_DOOR_X.y, x1, z0, z0 + T, 0.0, H, C_WALL2)
	_wall_x(BACK_DOOR_X.x, BACK_DOOR_X.y, z0, z0 + T, 2.0, H, C_WALL2)
	# the back door: solid round the flap
	g.box(Vector3(FLAP.position.x - BACK_DOOR_X.x, 2.0, 0.06), Vector3((BACK_DOOR_X.x + FLAP.position.x) * 0.5, 1.0, z0 + 0.12), C_BLUE)
	g.box(Vector3(BACK_DOOR_X.y - FLAP.end.x, 2.0, 0.06), Vector3((BACK_DOOR_X.y + FLAP.end.x) * 0.5, 1.0, z0 + 0.12), C_BLUE)
	g.box(Vector3(FLAP.size.x, 2.0 - FLAP_H, 0.06), Vector3(FLAP.get_center().x, FLAP_H + (2.0 - FLAP_H) * 0.5, z0 + 0.12), C_BLUE)
	g.box(Vector3(0.05, 0.05, 0.09), Vector3(BACK_DOOR_X.y - 0.12, 1.0, z0 + 0.06), Color(0.85, 0.7, 0.3), false)
	# the threshold under the flap, so it reads as a way in
	g.box(Vector3(FLAP.size.x + 0.1, 0.02, 0.4), Vector3(FLAP.get_center().x, 0.01, z0 + 0.12), Color(0.4, 0.3, 0.22), false)
	# the side window: an outside ledge and the sill through the wall, a frame
	g.box(Vector3(SILL_X.y - SILL_X.x, 0.06, WIN_Z.y - WIN_Z.x + 0.1), Vector3((SILL_X.x + SILL_X.y) * 0.5, SILL_Y - 0.03, (WIN_Z.x + WIN_Z.y) * 0.5), Color(0.6, 0.58, 0.54))
	_frame_z(Vector3(x1 + 0.02, (SILL_Y + WIN_TOP) * 0.5, (WIN_Z.x + WIN_Z.y) * 0.5), WIN_Z.y - WIN_Z.x, WIN_TOP - SILL_Y)
	g.default_group = ""
	# the roof: slate, a gable along x; a chimney; it casts no shadow into her room (own group)
	g.default_group = "room"
	g.roof(x1 - x0, z1 - z0, 1.7, Vector3((x0 + x1) * 0.5, H, (z0 + z1) * 0.5), C_SLATE, Basis(), 0.35)
	g.default_group = ""
	g.box(Vector3(0.6, 1.4, 0.6), Vector3(-3.0, H + 1.6, -6.6), C_BRICK)
	g.cyl(0.08, 0.3, Vector3(-3.1, H + 2.45, -6.6), C_POT, -1.0, 6)
	# cream quoins up her corners and a band under the eaves, a hanging basket by the side
	# window: the pink wall seen close from the passage was one flat colour
	g.default_group = "deco"
	for c in [Vector2(x1, z1), Vector2(x1, z0), Vector2(x0, z1), Vector2(x0, z0)]:
		var sx := 1.0 if c.x > 0.0 else -1.0
		var sz := 1.0 if c.y > -6.5 else -1.0
		for k in 8:
			var long := 0.32 if k % 2 == 0 else 0.2
			var y := 0.5 + k * 0.27
			g.box(Vector3(0.03, 0.22, long), Vector3(c.x + sx * 0.015, y, c.y - sz * long * 0.5), C_CREAM.darkened(0.08), false)
			g.box(Vector3(long, 0.22, 0.03), Vector3(c.x - sx * long * 0.5, y, c.y + sz * 0.015), C_CREAM.darkened(0.08), false)
	g.box(Vector3(0.03, 0.1, z1 - z0), Vector3(x1 + 0.02, H - 0.12, (z0 + z1) * 0.5), C_CREAM.darkened(0.05), false)
	g.box(Vector3(x1 - x0, 0.1, 0.03), Vector3((x0 + x1) * 0.5, H - 0.12, z1 + 0.02), C_CREAM.darkened(0.05), false)
	var hb := Vector3(x1 + 0.28, 1.75, WIN_Z.y + 0.45)
	g.box(Vector3(0.3, 0.03, 0.03), Vector3(x1 + 0.15, 2.05, hb.z), C_METAL, false)
	g.cyl(0.005, 0.25, hb + Vector3(0, 0.18, 0), C_METAL, -1.0, 3)
	g.sphere(0.2, hb, Color(0.3, 0.5, 0.26), Vector3(1, 0.7, 1), 7, 3)
	for k in 6:
		var a := k * TAU / 6.0
		g.sphere(0.05, hb + Vector3(cos(a) * 0.17, 0.06 - (k % 2) * 0.12, sin(a) * 0.17), [Color(0.95, 0.85, 0.3), Color(0.6, 0.4, 0.85), Color(0.98, 0.98, 0.95)][k % 3], Vector3.ONE, 5, 3)
	g.default_group = ""
	# THIRD PASS (the director: close up, the pink wall filled the frame with one flat colour):
	# a lighter band under the eaves with the eave's dark shadow line over it, a damp band over
	# the foot, weathered patches, blue shutters by the side window, a drainpipe beside it, a
	# window box under the front window, the rose's dappled shadow by her door. All baked.
	g.default_group = "deco"
	var light := C_WALL.lerp(C_CREAM, 0.45)
	var damp := C_WALL2.darkened(0.13)
	g.box(Vector3(0.02, 0.34, z1 - z0), Vector3(x1 + 0.012, H - 0.36, (z0 + z1) * 0.5), light, false)
	g.box(Vector3(0.022, 0.07, z1 - z0), Vector3(x1 + 0.014, H - 0.04, (z0 + z1) * 0.5), C_WALL2.darkened(0.35), false)
	g.box(Vector3(x1 - x0, 0.34, 0.02), Vector3((x0 + x1) * 0.5, H - 0.36, z1 + 0.012), light, false)
	g.box(Vector3(x1 - x0, 0.07, 0.022), Vector3((x0 + x1) * 0.5, H - 0.04, z1 + 0.014), C_WALL2.darkened(0.35), false)
	g.box(Vector3(0.02, 0.26, z1 - z0), Vector3(x1 + 0.011, 0.38 + 0.13, (z0 + z1) * 0.5), damp, false)
	for seg in [[x0, DOOR_X.x], [DOOR_X.y, x1]]:
		g.box(Vector3(seg[1] - seg[0], 0.26, 0.02), Vector3((seg[0] + seg[1]) * 0.5, 0.38 + 0.13, z1 + 0.011), damp, false)
	# weathered patches on the passage wall (a lighter one, a darker one, here and there)
	for k in 7:
		var pz: float = [-8.6, -8.0, -7.4, -5.2, -4.8, -4.4, -7.9][k]
		var py: float = [1.2, 0.85, 1.7, 1.0, 1.75, 0.8, 2.05][k]
		g.box(Vector3(0.016, 0.22 + (k % 3) * 0.08, 0.3 + (k % 2) * 0.22), Vector3(x1 + 0.009, py, pz), C_WALL2.lightened(0.07) if k % 2 == 0 else C_WALL2.darkened(0.06), false)
	# shutters either side of the side window (flat to the wall, nothing to stand on)
	for zz in [WIN_Z.x - 0.24, WIN_Z.y + 0.24]:
		g.box(Vector3(0.04, WIN_TOP - SILL_Y + 0.1, 0.4), Vector3(x1 + 0.03, (SILL_Y + WIN_TOP) * 0.5, zz), C_BLUE, false)
		for k in 4:
			g.box(Vector3(0.012, 0.02, 0.34), Vector3(x1 + 0.055, SILL_Y + 0.2 + k * 0.24, zz), C_BLUE.darkened(0.25), false)
	# a drainpipe down the passage wall beside the window: a hopper at the top, brackets, a shoe
	var dz := WIN_Z.y + 0.62
	g.cyl(0.04, H - 0.2, Vector3(x1 + 0.07, (H - 0.2) * 0.5, dz), C_METAL, -1.0, 6)
	g.box(Vector3(0.14, 0.16, 0.16), Vector3(x1 + 0.08, H - 0.2, dz), C_METAL.darkened(0.1), false)
	for k in 3:
		g.box(Vector3(0.07, 0.025, 0.1), Vector3(x1 + 0.04, 0.6 + k * 0.6, dz), C_METAL.darkened(0.2), false)
	g.box(Vector3(0.16, 0.05, 0.1), Vector3(x1 + 0.12, 0.05, dz), C_METAL.darkened(0.1), false)
	g.box(Vector3(0.24, 0.012, 0.24), Vector3(x1 + 0.14, 0.006, dz), Color(0.18, 0.17, 0.16), false)
	# a window box under the front window, geraniums in it (the geraniums fade for the lens, as the rose)
	g.box(Vector3(1.3, 0.16, 0.2), Vector3(0.125, 0.78, z1 + 0.13), C_BLUE.darkened(0.1))
	g.default_group = "rose"
	for k in 7:
		g.sphere(0.075, Vector3(-0.42 + k * 0.18, 0.9, z1 + 0.13), [Color(0.92, 0.22, 0.28), Color(0.3, 0.55, 0.28), Color(0.95, 0.45, 0.55)][k % 3], Vector3(1, 0.75, 1), 6, 3)
	g.default_group = "deco"
	# the rose's shadow on the wall by her door: soft darker blobs where the sun throws it
	for k in 9:
		g.sphere(0.13, Vector3(-2.35 + sin(k * 1.9) * 0.25 + k * 0.05, 0.6 + k * 0.2, z1 + 0.006), C_WALL.darkened(0.16), Vector3(1.2, 0.8, 0.04), 7, 2)
	g.default_group = ""
	# the dark foot all round (a tarred plinth), so the pink sits on the ground and never floats
	var F := 0.38
	for seg in [[x0, DOOR_X.x], [DOOR_X.y, x1]]:
		g.box(Vector3(seg[1] - seg[0], F, 0.03), Vector3((seg[0] + seg[1]) * 0.5, F * 0.5, z1 + 0.015), C_FOOT, false)
	for seg in [[x0, BACK_DOOR_X.x], [BACK_DOOR_X.y, x1]]:
		g.box(Vector3(seg[1] - seg[0], F, 0.03), Vector3((seg[0] + seg[1]) * 0.5, F * 0.5, z0 - 0.015), C_FOOT, false)
	g.box(Vector3(0.03, F, z1 - z0), Vector3(x1 + 0.015, F * 0.5, (z0 + z1) * 0.5), C_FOOT, false)
	g.box(Vector3(0.03, F, z1 - z0), Vector3(x0 - 0.015, F * 0.5, (z0 + z1) * 0.5), C_FOOT, false)
	# the west part's front: a window with a box of flowers, a drainpipe
	g.box(Vector3(1.1, 1.0, 0.05), Vector3(-4.2, 1.5, z1 + 0.01), C_GLASS, false)
	_frame(Vector3(-4.2, 1.5, z1 + 0.03), 1.1, 1.0, false)
	g.box(Vector3(1.2, 0.18, 0.22), Vector3(-4.2, 0.95, z1 + 0.12), C_WOOD)
	for k in 5:
		g.sphere(0.09, Vector3(-4.65 + k * 0.22, 1.1, z1 + 0.12), [Color(0.9, 0.3, 0.4), Color(0.95, 0.85, 0.3), Color(0.85, 0.4, 0.7)][k % 3], Vector3(1, 0.8, 1), 6, 3)
	g.cyl(0.04, H, Vector3(x0 + 0.1, H * 0.5, z1 + 0.06), C_METAL, -1.0, 6)
	g.cyl(0.04, H, Vector3(x1 + 0.06, H * 0.5, z0 + 0.1), C_METAL, -1.0, 6)
	# a climbing rose by the door: a trellis up the west side, over the door and down a little
	# on the east, thick with leaves and deep pink roses (it was a few dots)
	for k in 3:
		g.box(Vector3(0.03, 2.3, 0.03), Vector3(-2.3 + k * 0.17, 1.15, z1 + 0.05), C_WOOD, false)
	for k in 7:
		g.box(Vector3(0.5, 0.025, 0.025), Vector3(-2.13, 0.3 + k * 0.32, z1 + 0.06), C_WOOD, false)
	g.box(Vector3(1.7, 0.03, 0.03), Vector3(-1.4, 2.28, z1 + 0.06), C_WOOD, false)
	# (brief 139, CAT SEEN) the rose is its own mesh in the lens's fade group (story_main): a lens pressed to her
	# front wall by the cat's beat sat INSIDE its leaves and saw a frame of green lumps
	g.default_group = "rose"
	var rose_pts: Array = []
	for k in 8:
		rose_pts.append(Vector3(-2.15 + sin(k * 1.7) * 0.14, 0.28 + k * 0.27, z1 + 0.1))
	for k in 6:
		rose_pts.append(Vector3(-2.0 + k * 0.28, 2.33 + sin(k * 2.1) * 0.08, z1 + 0.1))
	for k in 3:
		rose_pts.append(Vector3(-0.55 + sin(k * 2.0) * 0.06, 2.1 - k * 0.3, z1 + 0.1))
	for i in rose_pts.size():
		var rp: Vector3 = rose_pts[i]
		g.sphere(0.17, rp, Color(0.22, 0.4, 0.2).lerp(Color(0.32, 0.5, 0.24), (i % 3) * 0.4), Vector3(1.25, 1.0, 0.6), 6, 3)
		if i % 3 != 1:
			g.sphere(0.065, rp + Vector3(sin(i * 2.3) * 0.1, 0.05, 0.08), [Color(0.86, 0.22, 0.42), Color(0.95, 0.5, 0.62), Color(0.75, 0.12, 0.3)][i % 3], Vector3.ONE, 6, 3)
	g.default_group = ""
	# the front door's frame, a lamp, a number-less plaque
	g.box(Vector3(0.1, 2.1, 0.1), Vector3(DOOR_X.x - 0.05, 1.05, z1 + 0.04), C_CREAM, false)
	g.box(Vector3(0.1, 2.1, 0.1), Vector3(DOOR_X.y + 0.05, 1.05, z1 + 0.04), C_CREAM, false)
	g.box(Vector3(1.0, 0.1, 0.12), Vector3((DOOR_X.x + DOOR_X.y) * 0.5, 2.06, z1 + 0.05), C_CREAM, false)
	# the doorway is closed to the dog always (she stands in it; it is never a way in)
	g.collide(Vector3(DOOR_X.y - DOOR_X.x, 2.0, 0.2), Transform3D(Basis(), Vector3((DOOR_X.x + DOOR_X.y) * 0.5, 1.0, z1 - 0.12)))
	# the front step, the mat, her slippers, the boot scraper, the milk
	g.box(STEP_SIZE, Vector3(STEP.x, STEP.y * 0.5, STEP.z), C_STONE)
	g.box(Vector3(0.7, 0.012, 0.36), Vector3(STEP.x, STEP.y + 0.006, STEP.z + 0.04), Color(0.55, 0.42, 0.26), false)
	# (her slippers are things a dog can carry now: story_main puts them under her bench)
	g.box(Vector3(0.3, 0.16, 0.05), Vector3(-2.05, 0.08, -3.85), C_METAL, false)
	g.cyl(0.035, 0.2, Vector3(-0.66, STEP.y + 0.1, STEP.z - 0.16), C_CREAM, 0.03, 6)

func _wall_x(xa: float, xb: float, za: float, zb: float, ya: float, yb: float, col: Color) -> void:
	g.box(Vector3(xb - xa, yb - ya, zb - za), Vector3((xa + xb) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5), col)

func _wall_z(xa: float, xb: float, za: float, zb: float, ya: float, yb: float, col: Color) -> void:
	g.box(Vector3(xb - xa, yb - ya, zb - za), Vector3((xa + xb) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5), col)

## A white window frame in a south (or north) wall, centre c.
func _frame(c: Vector3, w: float, h: float, bars: bool) -> void:
	var t := 0.07
	g.box(Vector3(w + t, t, 0.06), c + Vector3(0, h * 0.5, 0), C_FRAME, false)
	g.box(Vector3(w + t, t, 0.06), c + Vector3(0, -h * 0.5, 0), C_FRAME, false)
	g.box(Vector3(t, h, 0.06), c + Vector3(-w * 0.5, 0, 0), C_FRAME, false)
	g.box(Vector3(t, h, 0.06), c + Vector3(w * 0.5, 0, 0), C_FRAME, false)
	if bars:
		g.box(Vector3(0.04, h, 0.05), c, C_FRAME, false)
		g.box(Vector3(w, 0.04, 0.05), c, C_FRAME, false)

## A frame in the east wall (window along z).
func _frame_z(c: Vector3, w: float, h: float) -> void:
	var t := 0.07
	g.box(Vector3(0.06, t, w + t), c + Vector3(0, h * 0.5, 0), C_FRAME, false)
	g.box(Vector3(0.06, h, t), c + Vector3(0, 0, -w * 0.5), C_FRAME, false)
	g.box(Vector3(0.06, h, t), c + Vector3(0, 0, w * 0.5), C_FRAME, false)

## A strip of the room's skin along a south or north wall at z (into the room along nz):
## each [x0, x1] gets panelling (0 to 0.9), a cream dado rail, paper (0.95 to 2.63), or,
## when ys = [y0, y1], only that height band (above a door, under a window).
func _lining_x(segs: Array, z: float, nz: float, ys: Array) -> void:
	for sg in segs:
		var a: float = sg[0]
		var b: float = sg[1]
		for band in _bands(ys):
			g.box(Vector3(b - a, band[1] - band[0], 0.012), Vector3((a + b) * 0.5, (band[0] + band[1]) * 0.5, z + nz * 0.006), band[2], false)

func _lining_z(segs: Array, x: float, nx: float, ys: Array) -> void:
	for sg in segs:
		var a: float = sg[0]
		var b: float = sg[1]
		for band in _bands(ys):
			g.box(Vector3(0.012, band[1] - band[0], b - a), Vector3(x + nx * 0.006, (band[0] + band[1]) * 0.5, (a + b) * 0.5), band[2], false)

func _bands(ys: Array) -> Array:
	var all := [[0.0, 0.9, C_DADO], [0.9, 0.95, Color(0.78, 0.7, 0.56)], [0.95, 2.63, C_PAPER]]
	if ys.is_empty():
		return all
	var out: Array = []
	for b in all:
		var lo: float = maxf(b[0], ys[0])
		var hi: float = minf(b[1], ys[1])
		if hi > lo + 0.005:
			out.append([lo, hi, b[2]])
	return out

# ---------------------------------------------------------------- her room, inside
func _room() -> void:
	g.default_group = "room"
	var r := ROOM
	# floorboards, a rag rug, the inner wall to the rest of the house, a ceiling
	g.box(Vector3(r.size.x, 0.04, r.size.y), Vector3(r.get_center().x, -0.02, r.get_center().y), C_FLOORB, false)
	for k in 7:
		g.box(Vector3(r.size.x, 0.005, 0.012), Vector3(r.get_center().x, 0.002, r.position.y + 0.6 * (k + 1)), C_FLOORB.darkened(0.25), false)
	g.cyl(0.8, 0.012, Vector3(-0.6, 0.006, -7.6), Color(0.5, 0.3, 0.26), -1.0, 14)
	g.cyl(0.55, 0.014, Vector3(-0.6, 0.008, -7.6), Color(0.34, 0.4, 0.5), -1.0, 14)
	_wall_z(-2.0, -1.75, r.position.y, r.end.y, 0.0, 2.7, C_ROOM)
	# the room's own skin on every wall: dark panelling to the dado rail, a rose paper above,
	# with gaps where the window, the doors and the front window are (it was cream inside and out)
	var xa := r.position.x
	var xb := r.end.x
	var za := r.position.y
	var zb := r.end.y
	# south (front door x DOOR_X, front window x -0.6..0.85 from 0.95 up)
	_lining_x([[xa, DOOR_X.x], [DOOR_X.y, -0.6], [0.85, xb]], zb - 0.006, -1.0, [])
	_lining_x([[-0.6, 0.85]], zb - 0.006, -1.0, [0.0, 0.95])
	_lining_x([[DOOR_X.x, DOOR_X.y], [-0.6, 0.85]], zb - 0.006, -1.0, [2.0, 2.63])
	# north (the back door x BACK_DOOR_X)
	_lining_x([[xa, BACK_DOOR_X.x], [BACK_DOOR_X.y, xb]], za + 0.006, 1.0, [])
	_lining_x([[BACK_DOOR_X.x, BACK_DOOR_X.y]], za + 0.006, 1.0, [2.0, 2.63])
	# east (the side window z WIN_Z from the sill up) and west (the inner wall, whole)
	_lining_z([[za, WIN_Z.x], [WIN_Z.y, zb]], xb - 0.006, -1.0, [])
	_lining_z([[WIN_Z.x, WIN_Z.y]], xb - 0.006, -1.0, [0.0, SILL_Y])
	_lining_z([[WIN_Z.x, WIN_Z.y]], xb - 0.006, -1.0, [WIN_TOP, 2.63])
	_lining_z([[za, zb]], xa + 0.006, 1.0, [])
	# her footstool under the window, a cushion on it (the dog's step back up to the sill)
	var bc := BOX.get_center()
	g.box(Vector3(BOX.size.x, 0.08, BOX.size.y), Vector3(bc.x, BOX_H - 0.1, bc.y), C_WOOD_D)
	g.collide(Vector3(BOX.size.x, BOX_H - 0.06, BOX.size.y), Transform3D(Basis(), Vector3(bc.x, (BOX_H - 0.06) * 0.5, bc.y)))
	for sx in [-0.25, 0.25]:
		for sz in [-0.2, 0.2]:
			g.box(Vector3(0.05, BOX_H - 0.1, 0.05), Vector3(bc.x + sx, (BOX_H - 0.1) * 0.5, bc.y + sz), C_WOOD_D, false)
	g.box(Vector3(BOX.size.x - 0.04, 0.08, BOX.size.y - 0.04), Vector3(bc.x, BOX_H - 0.03, bc.y), Color(0.62, 0.22, 0.3), false)
	# the table: a gingham cloth, four legs; the top is camera-skip furniture
	var tc := Vector3(TABLE.get_center().x, TABLE_H, TABLE.get_center().y)
	g.box(Vector3(TABLE.size.x, 0.04, TABLE.size.y), tc + Vector3(0, -0.02, 0), C_WOOD, false)
	# a dog never stands on her table: solid to the dog up to 1.32 m (the camera and eyes pass)
	g.collide(Vector3(TABLE.size.x, 0.62, TABLE.size.y), Transform3D(Basis(), Vector3(tc.x, TABLE_H - 0.04 + 0.31, tc.z)), Mk.L_CAM_SKIP)
	# a checked cloth, deep green and cream, hanging over the edges (muted: the lunch is the brightest thing here)
	var cloth := Color(0.2, 0.4, 0.3)
	var check := Color(0.8, 0.76, 0.64)
	g.box(Vector3(TABLE.size.x + 0.16, 0.012, TABLE.size.y + 0.16), tc + Vector3(0, 0.006, 0), cloth, false)
	for side in [-1.0, 1.0]:
		g.box(Vector3(0.012, 0.2, TABLE.size.y + 0.16), tc + Vector3(side * (TABLE.size.x * 0.5 + 0.08), -0.094, 0), cloth, false)
		g.box(Vector3(TABLE.size.x + 0.16, 0.2, 0.012), tc + Vector3(0, -0.094, side * (TABLE.size.y * 0.5 + 0.08)), cloth, false)
	for i in 5:
		for j in 6:
			if (i + j) % 2 == 0:
				g.box(Vector3(0.2, 0.003, 0.21), tc + Vector3(-0.44 + i * 0.22, 0.0135, -0.58 + j * 0.23), check, false)
	for sx in [-0.4, 0.4]:
		for sz in [-0.54, 0.54]:
			g.box(Vector3(0.05, TABLE_H, 0.05), Vector3(tc.x + sx, TABLE_H * 0.5, tc.z + sz), C_WOOD_D, false)
	# her plate, cup and saucer, the bread board, a jug of flowers on the table
	g.cyl(0.21, 0.014, Vector3(PLATE.x, PLATE.y - 0.006, PLATE.z), Color(0.36, 0.5, 0.74), -1.0, 18)
	g.cyl(0.16, 0.004, Vector3(PLATE.x, PLATE.y + 0.003, PLATE.z), Color(0.62, 0.7, 0.82), -1.0, 18)
	g.cyl(0.045, 0.07, Vector3(-0.15, TABLE_H + 0.035, -6.62), Color(0.95, 0.94, 0.9), 0.04, 8)
	g.cyl(0.07, 0.008, Vector3(-0.15, TABLE_H + 0.004, -6.62), C_CREAM, -1.0, 10)
	g.cyl(0.05, 0.16, Vector3(-0.25, TABLE_H + 0.08, -5.88), C_BLUE, 0.04, 8)
	for k in 4:
		g.sphere(0.045, Vector3(-0.25 + sin(k * 1.6) * 0.06, TABLE_H + 0.21 + (k % 2) * 0.04, -5.88 + cos(k * 1.6) * 0.06), [Color(0.62, 0.56, 0.78), Color(0.7, 0.66, 0.84)][k % 2], Vector3.ONE, 5, 3)
	# her chair (the seat is solid: a dog may hop onto it when she is away)
	var ch := CHAIR
	g.box(Vector3(0.42, 0.05, 0.42), Vector3(ch.x, CHAIR_SEAT - 0.025, ch.z), C_WOOD, true, Basis(), "", Mk.L_CAM_SKIP)
	g.box(Vector3(0.36, 0.04, 0.36), Vector3(ch.x, CHAIR_SEAT + 0.02, ch.z), Color(0.75, 0.35, 0.35), false)
	for sx in [-0.18, 0.18]:
		for sz in [-0.18, 0.18]:
			g.box(Vector3(0.04, CHAIR_SEAT, 0.04), Vector3(ch.x + sx, CHAIR_SEAT * 0.5, ch.z + sz), C_WOOD_D, false)
	g.box(Vector3(0.05, 0.55, 0.42), Vector3(ch.x - 0.2, CHAIR_SEAT + 0.3, ch.z), C_WOOD, false)
	# her knitting basket by the chair (dog height), the dresser with plates
	g.cyl(0.18, 0.22, Vector3(-1.35, 0.11, -5.25), Color(0.7, 0.55, 0.35), 0.21, 10)
	g.sphere(0.07, Vector3(-1.3, 0.25, -5.27), Color(0.4, 0.6, 0.85), Vector3.ONE, 6, 3)
	g.sphere(0.06, Vector3(-1.42, 0.24, -5.2), Color(0.95, 0.75, 0.3), Vector3.ONE, 6, 3)
	g.box(Vector3(0.42, 0.85, 1.3), Vector3(-1.54, 0.425, -7.55), C_WOOD_D)
	g.box(Vector3(0.3, 1.0, 1.3), Vector3(-1.6, 1.35, -7.55), C_WOOD, false)
	for k in 4:
		g.cyl(0.13, 0.015, Vector3(-1.5, 1.45, -8.05 + k * 0.33), [Color(0.55, 0.65, 0.85), C_CREAM][k % 2], -1.0, 12, "", Basis(Vector3.BACK, PI * 0.5))
	for k in 3:
		g.box(Vector3(0.02, 0.06, 0.06), Vector3(-1.32, 0.6, -8.0 + k * 0.45), Color(0.85, 0.7, 0.3), false)
	# the range on the north wall, a kettle, a rail with a tea towel
	g.box(Vector3(0.9, 0.85, 0.55), Vector3(-0.55, 0.425, -8.45), Color(0.15, 0.15, 0.16))
	g.box(Vector3(0.94, 0.03, 0.58), Vector3(-0.55, 0.86, -8.45), Color(0.3, 0.3, 0.32), false)
	g.cyl(0.11, 0.18, Vector3(-0.35, 0.96, -8.45), Color(0.58, 0.36, 0.22), 0.08, 10)
	g.box(Vector3(0.7, 0.025, 0.025), Vector3(-0.55, 0.7, -8.15), Color(0.8, 0.75, 0.6), false)
	g.box(Vector3(0.22, 0.32, 0.01), Vector3(-0.7, 0.55, -8.14), Color(0.9, 0.9, 0.95), false)
	g.box(Vector3(0.05, 0.08, 0.01), Vector3(-0.7, 0.55, -8.13), C_RED, false)
	# a clock and a picture on the walls, a shelf of jars over the box
	g.cyl(0.25, 0.05, Vector3(0.3, 1.85, -8.72), C_WOOD_D, -1.0, 16, "", Basis(Vector3.RIGHT, PI * 0.5))
	g.cyl(0.2, 0.06, Vector3(0.3, 1.85, -8.71), Color(0.86, 0.8, 0.66), -1.0, 16, "", Basis(Vector3.RIGHT, PI * 0.5))
	g.box(Vector3(0.018, 0.15, 0.012), Vector3(0.3, 1.91, -8.67), Color(0.08, 0.08, 0.08), false)
	g.box(Vector3(0.11, 0.018, 0.012), Vector3(0.35, 1.85, -8.67), Color(0.08, 0.08, 0.08), false)
	for k in 12:
		var ca := k * TAU / 12.0
		g.box(Vector3(0.015, 0.015, 0.01), Vector3(0.3 + sin(ca) * 0.17, 1.85 + cos(ca) * 0.17, -8.675), Color(0.15, 0.12, 0.1), false)
	g.box(Vector3(0.6, 0.45, 0.03), Vector3(-1.73, 1.95, -5.5), Color(0.55, 0.42, 0.3), false, Basis(Vector3.UP, PI * 0.5))
	g.box(Vector3(0.48, 0.33, 0.035), Vector3(-1.72, 1.95, -5.5), Color(0.45, 0.62, 0.75), false, Basis(Vector3.UP, PI * 0.5))
	g.box(Vector3(0.2, 0.025, 1.2), Vector3(1.62, 2.15, -7.9), C_WOOD, false)
	for k in 4:
		g.cyl(0.05, 0.14, Vector3(1.62, 2.24, -8.3 + k * 0.26), [Color(0.9, 0.6, 0.2), Color(0.8, 0.3, 0.3), Color(0.5, 0.7, 0.4)][k % 3], -1.0, 8)
	# a ceiling, so the room reads as a room from inside
	g.box(Vector3(r.size.x, 0.05, r.size.y), Vector3(r.get_center().x, 2.65, r.get_center().y), C_CEIL, false)
	for k in 3:
		g.box(Vector3(r.size.x, 0.12, 0.12), Vector3(r.get_center().x, 2.57, r.position.y + 0.9 + k * 1.35), C_DADO, false)
	g.default_group = ""

# ---------------------------------------------------------------- the front garden
func _front_garden() -> void:
	# the low front wall with ball-topped gate posts, the gate swung open
	_brick_wall(WEST, GATE_X.x, FRONT_WALL_Z, 0.6)
	_brick_wall(GATE_X.y, CAT_WALL_X.x, FRONT_WALL_Z, 0.6)
	for x in [GATE_X.x - 0.12, GATE_X.y + 0.12]:
		g.box(Vector3(0.26, 0.95, 0.3), Vector3(x, 0.475, FRONT_WALL_Z + 0.12), C_BRICK)
		g.sphere(0.12, Vector3(x, 1.04, FRONT_WALL_Z + 0.12), C_COPING, Vector3.ONE, 8, 4)
	# the gate, open into the garden (thin slats: no shadow of their own, the budget's shadow pass)
	g.default_group = "deco"
	var gate_rot := Basis(Vector3.UP, -1.25)
	var hinge := Vector3(GATE_X.y, 0, FRONT_WALL_Z + 0.12)
	for k in 5:
		g.box(Vector3(0.05, 0.75, 0.03), hinge + gate_rot * Vector3(-0.12 - k * 0.19, 0.42, 0), C_FRAME, false, gate_rot)
	g.box(Vector3(0.95, 0.06, 0.03), hinge + gate_rot * Vector3(-0.48, 0.7, 0), C_FRAME, false, gate_rot)
	g.box(Vector3(0.95, 0.06, 0.03), hinge + gate_rot * Vector3(-0.48, 0.2, 0), C_FRAME, false, gate_rot)
	g.default_group = ""
	# flower beds under the front wall and under her window, never the same twice
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	g.box(Vector3(5.2, 0.06, 0.8), Vector3(-4.6, 0.03, FRONT_WALL_Z - 0.45), C_SOIL, false, Basis(), "ground")
	g.box(Vector3(3.2, 0.06, 0.7), Vector3(1.7, 0.03, FRONT_WALL_Z - 0.4), C_SOIL, false, Basis(), "ground")
	g.default_group = "deco"
	for k in 22:
		var bx := -7.0 + k * 0.5 if k < 11 else 0.3 + (k - 11) * 0.3
		var col: Color = [Color(0.9, 0.3, 0.4), Color(0.95, 0.85, 0.3), Color(0.6, 0.45, 0.85), Color(0.95, 0.95, 0.9), Color(0.95, 0.55, 0.3)][rng.randi() % 5]
		var hh := rng.randf_range(0.18, 0.45)
		g.cyl(0.015, hh, Vector3(bx, hh * 0.5, FRONT_WALL_Z - 0.45 + rng.randf_range(-0.2, 0.2)), Color(0.3, 0.5, 0.25), -1.0, 4)
		g.sphere(rng.randf_range(0.06, 0.1), Vector3(bx, hh, FRONT_WALL_Z - 0.45 + rng.randf_range(-0.2, 0.2)), col, Vector3(1, 0.8, 1), 6, 3)
	for k in 6:
		g.sphere(rng.randf_range(0.18, 0.26), Vector3(-6.8 + k * 0.95, 0.15, FRONT_WALL_Z - 0.5), Color(0.27, 0.45, 0.24).lerp(Color(0.35, 0.5, 0.25), rng.randf()), Vector3(1.2, 0.8, 1.0), 6, 3)
	g.default_group = ""
	# her pots by the step with the watering can (a group with a reason)
	var pots := [[Vector3(-2.35, 0, -3.55), 0.17], [Vector3(-2.75, 0, -3.65), 0.13], [Vector3(-2.55, 0, -3.25), 0.1], [Vector3(0.2, 0, -3.62), 0.15]]
	for p in pots:
		var pp: Vector3 = p[0]
		var pr: float = p[1]
		g.cyl(pr, pr * 1.6, pp + Vector3(0, pr * 0.8, 0), C_POT, pr * 0.75, 10)
		g.sphere(pr * 1.15, pp + Vector3(0, pr * 1.9, 0), Color(0.3, 0.52, 0.28), Vector3(1, 0.8, 1), 7, 3)
		g.sphere(pr * 0.5, pp + Vector3(pr * 0.3, pr * 2.4, 0), Color(0.95, 0.55, 0.65), Vector3.ONE, 5, 3)
	# (her watering can is the small things' own: StoryThings, it tips when the dog drinks)
	# the cat's saucer by the step
	g.cyl(0.09, 0.018, SAUCER + Vector3(0, 0.009, 0), C_CREAM, 0.07, 12)
	g.cyl(0.07, 0.004, SAUCER + Vector3(0, 0.02, 0), Color(0.97, 0.97, 0.95), -1.0, 12)
	# her basket by the step (things she dropped go back here)
	g.cyl(0.2, 0.2, BASKET + Vector3(0, 0.1, 0), Color(0.72, 0.56, 0.34), 0.24, 10)
	g.box(Vector3(0.36, 0.03, 0.03), BASKET + Vector3(0, 0.36, 0), Color(0.6, 0.45, 0.28), false)
	g.box(Vector3(0.03, 0.18, 0.03), BASKET + Vector3(-0.17, 0.27, 0), Color(0.6, 0.45, 0.28), false)
	g.box(Vector3(0.03, 0.18, 0.03), BASKET + Vector3(0.17, 0.27, 0), Color(0.6, 0.45, 0.28), false)
	# the bird bath on the lawn, a bench under the west window, a gnome by the hedge
	# (step 10, the director: its pale bowl read as a white slab across the bench views) weathered,
	# mossy stone, a smaller bowl, by her west hedge, out of the lens behind a dog at her bench
	var bath := StoryThings.BATH
	g.cyl(0.07, 0.56, bath + Vector3(0, 0.28, 0), Color(0.46, 0.47, 0.42), 0.055, 8)
	g.cyl(0.24, 0.07, bath + Vector3(0, 0.6, 0), Color(0.5, 0.52, 0.45), 0.27, 12)
	g.cyl(0.21, 0.01, bath + Vector3(0, 0.635, 0), Color(0.42, 0.55, 0.62), -1.0, 12)
	g.box(Vector3(1.4, 0.06, 0.4), Vector3(-4.2, 0.45, -3.6), C_WOOD)
	for sx in [-0.6, 0.6]:
		g.box(Vector3(0.06, 0.45, 0.36), Vector3(-4.2 + sx, 0.225, -3.6), C_WOOD_D, false)
	g.box(Vector3(1.4, 0.4, 0.05), Vector3(-4.2, 0.72, -3.82), C_WOOD, false)
	g.cyl(0.09, 0.22, Vector3(-7.1, 0.11, 0.4), C_BLUE, 0.08, 8)
	g.sphere(0.07, Vector3(-7.1, 0.27, 0.4), Color(0.95, 0.8, 0.7), Vector3.ONE, 6, 3)
	g.cyl(0.075, 0.18, Vector3(-7.1, 0.38, 0.4), C_RED, 0.0, 8)
	g.sphere(0.05, Vector3(-7.1, 0.23, 0.33), C_CREAM, Vector3(1, 1.2, 0.6), 5, 3)

func _brick_wall(xa: float, xb: float, z: float, h: float) -> void:
	g.box(Vector3(xb - xa, h, 0.25), Vector3((xa + xb) * 0.5, h * 0.5, z + 0.12), C_BRICK)
	g.box(Vector3(xb - xa + 0.04, 0.06, 0.3), Vector3((xa + xb) * 0.5, h + 0.03, z + 0.12), C_COPING, false)

# ---------------------------------------------------------------- the side passage and the back garden
func _passage_and_back() -> void:
	# the passage: old paving, the water butt under the window, a drainpipe, a bucket, a hose
	g.box(Vector3(CAT_WALL_X.x - 2.0, 0.02, 8.0), Vector3((CAT_WALL_X.x + 2.0) * 0.5, 0.01, -8.0), Color(0.5, 0.49, 0.46), false, Basis(), "ground")
	g.cyl(BUTT_R, BUTT_H, BUTT + Vector3(0, BUTT_H * 0.5, 0), Color(0.25, 0.38, 0.3), BUTT_R * 0.95, 12)
	g.cyl(BUTT_R + 0.01, 0.03, BUTT + Vector3(0, BUTT_H * 0.3, 0), Color(0.2, 0.3, 0.25), -1.0, 12)
	g.cyl(BUTT_R + 0.02, 0.03, BUTT + Vector3(0, BUTT_H + 0.005, 0), Color(0.18, 0.26, 0.22), -1.0, 12)
	g.cyl(0.03, 0.12, BUTT + Vector3(0.24, 0.12, 0.18), C_METAL, -1.0, 5, "", Basis(Vector3.BACK, PI * 0.5))
	# the butt is solid as a box the dog can hop onto
	g.collide(Vector3(BUTT_R * 1.7, BUTT_H, BUTT_R * 1.7), Transform3D(Basis(), BUTT + Vector3(0, BUTT_H * 0.5, 0)))
	# (brief 131) THE STAIRCASE a child sees at a glance: an old fruit crate stood beside the butt, so the
	# crate, the butt and her sill climb up to the window in three small steps (the low one first)
	var cw := Color(0.72, 0.55, 0.32)
	var cd := Color(0.55, 0.4, 0.22)
	g.box(Vector3(STAIR_CRATE_S.x, 0.04, STAIR_CRATE_S.z), STAIR_CRATE + Vector3(0, 0.02, 0), cd)
	for k in 3:
		g.box(Vector3(STAIR_CRATE_S.x, 0.07, 0.03), STAIR_CRATE + Vector3(0, 0.06 + k * 0.09, STAIR_CRATE_S.z * 0.5 - 0.015), cw if k % 2 == 0 else cd)
		g.box(Vector3(STAIR_CRATE_S.x, 0.07, 0.03), STAIR_CRATE + Vector3(0, 0.06 + k * 0.09, -STAIR_CRATE_S.z * 0.5 + 0.015), cw if k % 2 == 0 else cd)
		g.box(Vector3(0.03, 0.07, STAIR_CRATE_S.z), STAIR_CRATE + Vector3(STAIR_CRATE_S.x * 0.5 - 0.015, 0.06 + k * 0.09, 0), cw if k % 2 == 1 else cd)
	g.box(Vector3(STAIR_CRATE_S.x, 0.03, STAIR_CRATE_S.z), STAIR_CRATE + Vector3(0, STAIR_CRATE_S.y - 0.015, 0), cw)
	g.box(Vector3(0.12, 0.003, 0.08), STAIR_CRATE + Vector3(0.05, STAIR_CRATE_S.y + 0.002, -0.06), Color(0.85, 0.3, 0.25))     # a faded apple label
	g.collide(STAIR_CRATE_S, Transform3D(Basis(), STAIR_CRATE + Vector3(0, STAIR_CRATE_S.y * 0.5, 0)))
	g.cyl(0.035, 2.7, Vector3(2.08, 1.35, -4.35), C_METAL, -1.0, 6)
	g.cyl(0.11, 0.2, Vector3(2.5, 0.1, -4.7), Color(0.75, 0.75, 0.78), 0.13, 10)
	g.cyl(0.18, 0.06, Vector3(3.55, 0.03, -7.6), Color(0.2, 0.55, 0.3), 0.18, 14)
	g.cyl(0.12, 0.07, Vector3(3.55, 0.07, -7.6), Color(0.22, 0.6, 0.32), 0.12, 14)
	# a gate in the passage would shut her garden off: the passage is open, with a
	# low arch of ivy at its mouth so it reads as a way round
	for k in 7:
		var a := k / 6.0 * PI
		g.sphere(0.25, Vector3((CAT_WALL_X.x + 2.0) * 0.5 + cos(a) * 1.15, 1.9 + sin(a) * 0.5, -4.0), Color(0.24, 0.42, 0.22), Vector3(1, 0.9, 0.8), 6, 3)
	# the back garden: a coal bunker, the washing post, a bin, a shed
	g.box(Vector3(1.4, 0.8, 0.9), Vector3(-4.0, 0.4, -10.0), Color(0.35, 0.34, 0.33))
	g.box(Vector3(1.45, 0.06, 0.95), Vector3(-4.0, 0.83, -10.0), Color(0.25, 0.25, 0.26), false)
	# (the washing line by her back door is the town's line, placed by story_main)
	g.cyl(0.25, 0.75, Vector3(0.6, 0.375, -11.4), Color(0.3, 0.32, 0.34), 0.23, 12)
	g.box(Vector3(2.2, 2.0, 1.6), Vector3(-6.3, 1.0, -11.1), Color(0.45, 0.35, 0.26))
	g.roof(2.2, 1.6, 0.5, Vector3(-6.3, 2.0, -11.1), Color(0.25, 0.28, 0.3), Basis(), 0.1)
	g.box(Vector3(0.7, 1.6, 0.04), Vector3(-6.0, 0.8, -10.28), Color(0.38, 0.3, 0.22), false)
	# a step out of her back door
	g.box(Vector3(1.0, 0.04, 0.5), Vector3(1.2, 0.02, -9.3), C_STONE, false, Basis(), "ground")
	# the north fence (the back lane beyond it) and the west hedge
	g.box(Vector3(EAST - WEST + 0.4, 1.8, 0.1), Vector3((WEST + EAST) * 0.5, 0.9, NORTH - 0.05), C_WOOD_D)
	for x in range(int(WEST), int(EAST) + 1, 2):
		g.box(Vector3(0.1, 1.9, 0.1), Vector3(x, 0.95, NORTH - 0.12), C_WOOD, false)
	g.box(Vector3(0.8, 1.7, NORTH * -1.0 + FRONT_WALL_Z), Vector3(WEST - 0.4, 0.85, (NORTH + FRONT_WALL_Z) * 0.5), C_HEDGE)
	g.default_group = "deco"
	for k in 14:
		g.sphere(0.45, Vector3(WEST - 0.15, 1.5 + (k % 3) * 0.08, NORTH + 1.0 + k * 1.05), C_HEDGE.lerp(Color(0.3, 0.5, 0.28), (k % 4) * 0.2), Vector3(0.7, 0.6, 1.2), 6, 3)
	g.default_group = ""
	# a dark gap at the hedge's foot (dog height) and a fork left leaning
	g.box(Vector3(0.05, 0.3, 0.5), Vector3(WEST + 0.01, 0.15, -6.5), Color(0.12, 0.18, 0.1), false)
	g.box(Vector3(0.03, 1.1, 0.03), Vector3(WEST + 0.2, 0.52, -2.3), C_WOOD, false, Basis(Vector3.BACK, -0.25))
	g.box(Vector3(0.2, 0.25, 0.02), Vector3(WEST + 0.06, 0.1, -2.3), C_METAL, false, Basis(Vector3.BACK, -0.25))

# ---------------------------------------------------------------- the cat's wall
func _cat_wall() -> void:
	var x := (CAT_WALL_X.x + CAT_WALL_X.y) * 0.5
	var w := CAT_WALL_X.y - CAT_WALL_X.x
	# brick, with a hole at the back a dog can get through (the dog's own way)
	_wall_z(CAT_WALL_X.x, CAT_WALL_X.y, NORTH, HOLE_Z.x, 0.0, CAT_WALL_H, C_WALLBRICK)
	_wall_z(CAT_WALL_X.x, CAT_WALL_X.y, HOLE_Z.y, FRONT_WALL_Z + 0.25, 0.0, CAT_WALL_H, C_WALLBRICK)
	_wall_z(CAT_WALL_X.x, CAT_WALL_X.y, HOLE_Z.x, HOLE_Z.y, HOLE_H, CAT_WALL_H, C_WALLBRICK)
	g.box(Vector3(w + 0.06, 0.06, FRONT_WALL_Z + 0.25 - NORTH), Vector3(x, CAT_WALL_H + 0.03, (NORTH + FRONT_WALL_Z + 0.25) * 0.5), C_COPING, false)
	# brick courses on both faces, a few lighter bricks, ivy over it in three places
	for side in [-1.0, 1.0]:
		var fx: float = x + side * (w * 0.5 + 0.005)
		for k in 4:
			g.box(Vector3(0.01, 0.025, FRONT_WALL_Z - NORTH), Vector3(fx, 0.28 + k * 0.27, (NORTH + FRONT_WALL_Z) * 0.5), C_BRICK.darkened(0.25), false)
		for k in 9:
			g.box(Vector3(0.012, 0.075, 0.22), Vector3(fx, 0.15 + (k % 4) * 0.27, -11.5 + k * 1.55), C_BRICK.lightened(0.18), false)
	g.default_group = "deco"
	for c in [Vector2(-6.0, 0.9), Vector2(-8.6, 0.6), Vector2(0.9, 0.8)]:
		for k in 7:
			g.sphere(0.2, Vector3(CAT_WALL_X.x - 0.06, c.y + sin(k * 1.9) * 0.3, c.x + (k - 3) * 0.22), Color(0.26, 0.44, 0.22).lerp(Color(0.34, 0.52, 0.26), (k % 3) * 0.4), Vector3(0.35, 1.0, 1.1), 6, 3)
	g.default_group = ""
	# (her vegetable box against the wall here is the small things' own: StoryThings, it can be dug)
	g.collide(Vector3(0.4, 0.3, 1.2), Transform3D(Basis(), Vector3(4.28, 0.15, -6.0)))
	# loose bricks round the hole, moss low down, a tap, a trough at the back
	for k in 4:
		g.box(Vector3(0.22, 0.07, 0.1), Vector3(CAT_WALL_X.x - 0.25 - k * 0.07, 0.035 + (k % 2) * 0.07, HOLE_Z.x - 0.3 + k * 0.18), C_BRICK.lightened(0.1), false, Basis(Vector3.UP, k * 0.5))
	for k in 6:
		g.sphere(0.12, Vector3(CAT_WALL_X.x - 0.02, 0.12 + (k % 2) * 0.1, -9.0 + k * 1.9), C_MOSS, Vector3(0.3, 0.7, 1.4), 6, 3)
	g.cyl(0.03, 0.12, Vector3(CAT_WALL_X.x - 0.06, 0.62, -2.6), Color(0.75, 0.6, 0.3), -1.0, 6, "", Basis(Vector3.BACK, PI * 0.5))
	g.cyl(0.06, 0.04, Vector3(CAT_WALL_X.x - 0.1, 0.6, -2.6), C_RED, -1.0, 8)
	# a sunny patch where the cat sits (a paler coping)
	g.box(Vector3(w + 0.07, 0.01, 0.8), SUN_SPOT + Vector3(0, 0.065, 0), Color(0.95, 0.9, 0.75), false)

# ---------------------------------------------------------------- the dog's own yard, next door
func _dog_yard() -> void:
	# its house (a block with a door and windows), the kennel, the bowl, a chewed slipper
	g.box(Vector3(EAST - 6.5, 3.0, 5.5), Vector3((6.5 + EAST) * 0.5, 1.5, -9.25), Color(0.72, 0.5, 0.42))
	g.roof(EAST - 6.5, 5.5, 1.6, Vector3((6.5 + EAST) * 0.5, 3.0, -9.25), C_TILE, Basis(), 0.3)
	g.box(Vector3(0.9, 2.0, 0.06), Vector3(8.0, 1.0, -6.47), C_RED, false)
	g.box(Vector3(1.1, 1.0, 0.05), Vector3(10.4, 1.6, -6.47), C_GLASS, false)
	_frame(Vector3(10.4, 1.6, -6.45), 1.1, 1.0, true)
	g.box(Vector3(1.0, 0.12, 0.5), Vector3(8.0, 0.06, -6.2), C_STONE)
	# the side path to the hole (x 4.8..6.5)
	g.box(Vector3(6.5 - CAT_WALL_X.y, 0.02, 5.5), Vector3((6.5 + CAT_WALL_X.y) * 0.5, 0.01, -9.25), Color(0.5, 0.49, 0.46), false, Basis(), "ground")
	# the kennel: red roof, a dark doorway, a name-less board
	var k := KENNEL
	g.box(Vector3(1.0, 0.75, 1.2), k + Vector3(0, 0.375, 0), Color(0.62, 0.45, 0.3))
	g.roof(1.0, 1.2, 0.45, k + Vector3(0, 0.75, 0), C_RED, Basis(Vector3.UP, PI * 0.5), 0.12)
	g.box(Vector3(0.05, 0.5, 0.42), k + Vector3(-0.51, 0.27, 0.1), Color(0.1, 0.08, 0.07), false)
	g.cyl(0.16, 0.07, BOWL + Vector3(0, 0.035, 0), Color(0.3, 0.45, 0.8), 0.13, 12)
	g.cyl(0.13, 0.005, BOWL + Vector3(0, 0.07, 0), Color(0.55, 0.7, 0.9), -1.0, 12)
	g.sphere(0.11, Vector3(10.6, 0.11, -1.6), Color(0.92, 0.2, 0.25), Vector3.ONE, 8, 5)
	g.box(Vector3(0.12, 0.07, 0.28), Vector3(8.0, 0.035, -2.0), Color(0.55, 0.65, 0.85), false, Basis(Vector3.UP, 0.7))
	# a little lawn patch round the kennel, a tree
	g.cyl(1.9, 0.01, Vector3(9.4, 0.006, -3.2), Color(0.36, 0.55, 0.28), -1.0, 16, "ground")
	g.cyl(0.14, 2.2, Vector3(11.2, 1.1, 0.8), Color(0.4, 0.3, 0.22), 0.1, 7)
	g.sphere(1.3, Vector3(11.2, 2.9, 0.8), Color(0.3, 0.5, 0.27), Vector3(1, 0.85, 1), 8, 4)
	# its front fence (low pickets) with an open gap, the east hedge (pickets and rails: no shadow, the budget)
	g.default_group = "deco"
	for x in range(0, 33):
		var px := CAT_WALL_X.y + 0.1 + x * 0.24
		if (px > 7.7 and px < 8.9) or px > EAST - 0.1:
			continue
		g.box(Vector3(0.08, 0.7, 0.04), Vector3(px, 0.35, FRONT_WALL_Z + 0.1), C_FRAME, false)
	g.box(Vector3(7.7 - CAT_WALL_X.y, 0.06, 0.04), Vector3((7.7 + CAT_WALL_X.y) * 0.5, 0.55, FRONT_WALL_Z + 0.08), C_FRAME, false)
	g.box(Vector3(3.0, 0.06, 0.04), Vector3(10.4, 0.55, FRONT_WALL_Z + 0.08), C_FRAME, false)
	g.default_group = ""
	g.collide(Vector3(7.75 - CAT_WALL_X.y, 0.7, 0.1), Transform3D(Basis(), Vector3((7.75 + CAT_WALL_X.y) * 0.5, 0.35, FRONT_WALL_Z + 0.1)))
	g.collide(Vector3(3.1, 0.7, 0.1), Transform3D(Basis(), Vector3(10.45, 0.35, FRONT_WALL_Z + 0.1)))
	g.box(Vector3(0.8, 1.8, NORTH * -1.0 + FRONT_WALL_Z), Vector3(EAST + 0.4, 0.9, (NORTH + FRONT_WALL_Z) * 0.5), C_HEDGE)

# ---------------------------------------------------------------- the street: pavement, a lamp, a postbox, the ends
func _street() -> void:
	g.cyl(0.06, 4.2, Vector3(-3.5, 2.1, 3.15), C_METAL, 0.045, 8)
	g.box(Vector3(0.12, 0.08, 0.7), Vector3(-3.5, 4.2, 3.45), C_METAL, false)
	g.box(Vector3(0.24, 0.12, 0.3), Vector3(-3.5, 4.1, 3.75), Color(1.0, 0.95, 0.75), false)
	g.cyl(0.24, 1.1, Vector3(5.4, 0.55, 3.3), C_RED, -1.0, 12)
	g.sphere(0.25, Vector3(5.4, 1.1, 3.3), C_RED, Vector3(1, 0.5, 1), 10, 3)
	g.box(Vector3(0.24, 0.03, 0.05), Vector3(5.4, 0.85, 3.06), Color(0.1, 0.1, 0.1), false)
	# the street is closed at both ends with planters (a play street, as in the town)
	for xe in [-9.0, 13.0]:
		for k in 3:
			var pz := PAVE_Z.y + 0.8 + k * 1.75
			g.box(Vector3(0.9, 0.55, 0.9), Vector3(xe, ROAD_Y + 0.275, pz), Color(0.55, 0.5, 0.45))
			g.sphere(0.5, Vector3(xe, ROAD_Y + 0.75, pz), Color(0.3, 0.52, 0.28), Vector3(1, 0.7, 1), 7, 3)
			g.sphere(0.12, Vector3(xe + 0.2, ROAD_Y + 0.95, pz - 0.1), Color(0.95, 0.4, 0.5), Vector3.ONE, 5, 3)
		g.box(Vector3(0.12, 0.25, ROAD_ZZ.y - ROAD_ZZ.x), Vector3(xe, 0.8, (ROAD_ZZ.x + ROAD_ZZ.y) * 0.5), Color(0.95, 0.95, 0.95), false)
		for k in 6:
			g.box(Vector3(0.13, 0.26, 0.4), Vector3(xe, 0.8, ROAD_ZZ.x + 0.4 + k * 0.85), C_RED, false)

# ---------------------------------------------------------------- the houses opposite (closing the south)
func _opposite() -> void:
	var cols := [Color(0.78, 0.62, 0.5), Color(0.62, 0.7, 0.62), Color(0.85, 0.78, 0.62), Color(0.62, 0.66, 0.78)]
	var doors := [Color(0.2, 0.35, 0.68), C_RED, Color(0.2, 0.5, 0.36), Color(0.92, 0.7, 0.18)]
	var xs := [-12.0, -6.0, 0.0, 6.0, 12.0]
	for i in 4:
		var xa: float = xs[i]
		var xb: float = xs[i + 1]
		var cx := (xa + xb) * 0.5
		g.box(Vector3(xb - xa, 5.5, 3.0), Vector3(cx, 2.75, SOUTH + 1.5), cols[i])
		g.roof(xb - xa, 3.0, 1.6, Vector3(cx, 5.5, SOUTH + 1.5), C_SLATE if i % 2 == 0 else C_TILE, Basis(), 0.25)
		g.box(Vector3(0.9, 2.0, 0.06), Vector3(cx - 1.6, 1.0, SOUTH - 0.02), doors[i], false)
		for wx in [0.6, 2.0]:
			g.box(Vector3(1.0, 1.1, 0.05), Vector3(cx + wx - 0.3, 1.5, SOUTH - 0.02), C_GLASS, false)
			_frame(Vector3(cx + wx - 0.3, 1.5, SOUTH - 0.05), 1.0, 1.1, true)
			g.box(Vector3(1.0, 1.0, 0.05), Vector3(cx + wx - 0.3, 3.9, SOUTH - 0.02), C_GLASS, false)
		g.box(Vector3(0.9, 0.02, 0.5), Vector3(cx - 1.6, 0.01, SOUTH - 0.35), Color(0.5, 0.38, 0.25), false)
		# a low front wall each, broken by the path
		g.box(Vector3(xb - xa - 1.3, 0.5, 0.2), Vector3(cx + 0.55, 0.25, FAR_PAVE_Z.x + 0.25), C_BRICK)
	# at the dog's eye height on every front: a milk crate, a bike, bins, the fish parcel
	g.box(Vector3(0.36, 0.22, 0.26), Vector3(-7.9, 0.11, SOUTH - 0.35), Color(0.3, 0.55, 0.8))
	for k in 4:
		g.cyl(0.03, 0.2, Vector3(-8.0 + (k % 2) * 0.17, 0.3, SOUTH - 0.42 + (k / 2) * 0.13), C_CREAM, 0.025, 6)
	g.box(Vector3(0.36, 0.25, 0.3), FISH + Vector3(0.3, 0.12, 0.25), Color(0.85, 0.82, 0.75))
	g.cyl(0.32, 0.03, Vector3(2.6, 0.45, SOUTH - 0.4), Color(0.12, 0.12, 0.12), -1.0, 12, "", Basis(Vector3.RIGHT, PI * 0.5))
	g.cyl(0.32, 0.03, Vector3(3.7, 0.45, SOUTH - 0.4), Color(0.12, 0.12, 0.12), -1.0, 12, "", Basis(Vector3.RIGHT, PI * 0.5))
	g.box(Vector3(1.0, 0.04, 0.04), Vector3(3.15, 0.75, SOUTH - 0.4), Color(0.2, 0.45, 0.75), false)
	g.box(Vector3(0.04, 0.4, 0.04), Vector3(3.5, 0.6, SOUTH - 0.4), Color(0.2, 0.45, 0.75), false)
	for k in 2:
		g.box(Vector3(0.5, 0.85, 0.5), Vector3(8.3 + k * 0.6, 0.425, SOUTH - 0.4), [Color(0.25, 0.4, 0.3), Color(0.3, 0.3, 0.32)][k])
	# a long trough of herbs under the blue house's window
	g.box(Vector3(1.6, 0.3, 0.3), Vector3(-2.6, 0.15, SOUTH - 0.2), C_WOOD)
	g.default_group = "deco"
	for k in 6:
		g.sphere(0.12, Vector3(-3.25 + k * 0.26, 0.36, SOUTH - 0.2), Color(0.3, 0.55, 0.3), Vector3(1, 1.3, 1), 5, 3)
	g.default_group = ""

# ---------------------------------------------------------------- bounds and the far view
func _bounds() -> void:
	var b := 6.0
	g.collide(Vector3(b, 4, SOUTH - NORTH + 2), Transform3D(Basis(), Vector3(WEST - 0.8 - b * 0.5, 2, (NORTH + SOUTH) * 0.5)))
	g.collide(Vector3(b, 4, SOUTH - NORTH + 2), Transform3D(Basis(), Vector3(EAST + 0.8 + b * 0.5, 2, (NORTH + SOUTH) * 0.5)))
	g.collide(Vector3(EAST - WEST + 2 * b, 4, b), Transform3D(Basis(), Vector3((WEST + EAST) * 0.5, 2, NORTH - 0.1 - b * 0.5)))
	g.collide(Vector3(EAST - WEST + 2 * b, 4, b), Transform3D(Basis(), Vector3((WEST + EAST) * 0.5, 2, SOUTH + b * 0.5)))
	# the road's ends (the planters) are the ends of the world for the dog
	g.collide(Vector3(b, 4, FAR_PAVE_Z.y - FRONT_WALL_Z), Transform3D(Basis(), Vector3(-9.0 - b * 0.5 + 0.4, 2, (FRONT_WALL_Z + FAR_PAVE_Z.y) * 0.5)))
	g.collide(Vector3(b, 4, FAR_PAVE_Z.y - FRONT_WALL_Z), Transform3D(Basis(), Vector3(13.0 + b * 0.5 - 0.4, 2, (FRONT_WALL_Z + FAR_PAVE_Z.y) * 0.5)))

func _far() -> void:
	g.default_group = "far"
	var rng := RandomNumberGenerator.new()
	rng.seed = 21
	# roofs over the back lane (north), over the west hedge, east beyond the dog's house
	for i in 9:
		var x := -16.0 + i * 4.6
		var h := rng.randf_range(4.5, 6.5)
		g.box(Vector3(4.4, h, 5.0), Vector3(x, h * 0.5, -19.0), [Color(0.72, 0.62, 0.52), Color(0.62, 0.6, 0.62), Color(0.76, 0.56, 0.48)][i % 3])
		g.roof(4.4, 5.0, 1.8, Vector3(x, h, -19.0), C_SLATE if i % 2 else C_TILE, Basis(), 0.2)
	for i in 5:
		var z := -10.0 + i * 5.0
		g.box(Vector3(5.0, 5.0, 4.6), Vector3(-14.0, 2.5, z), Color(0.7, 0.66, 0.6))
		g.roof(4.6, 5.0, 1.8, Vector3(-14.0, 5.0, z), C_TILE, Basis(Vector3.UP, PI * 0.5), 0.2)
		g.box(Vector3(5.0, 5.0, 4.6), Vector3(18.0, 2.5, z), Color(0.68, 0.62, 0.66))
		g.roof(4.6, 5.0, 1.8, Vector3(18.0, 5.0, z), C_SLATE, Basis(Vector3.UP, PI * 0.5), 0.2)
	# the street running on past the planters, with houses
	for side in [-1.0, 1.0]:
		for i in 3:
			var x: float = (16.0 + i * 6.0) * side + (2.0 if side > 0 else 0.0)
			g.box(Vector3(5.8, 5.6, 4.0), Vector3(x, 2.8, -1.0), [Color(0.82, 0.7, 0.55), Color(0.6, 0.68, 0.72), Color(0.78, 0.55, 0.5)][i])
			g.box(Vector3(5.8, 5.2, 4.0), Vector3(x, 2.6, 15.0), [Color(0.7, 0.62, 0.7), Color(0.85, 0.75, 0.55), Color(0.6, 0.66, 0.58)][i])
	# trees between, a spire on the west, hills all round
	for i in 10:
		var a := i / 10.0 * TAU
		var p := Vector3(cos(a) * 34.0 + 2.0, 0, sin(a) * 30.0)
		# far trees as cheap shapes (a 5-sided crown, a 4-sided trunk): 25 m off nobody counts the sides
		var th := rng.randf_range(3.5, 5.5) * 1.3
		g.cyl(0.32, th, p + Vector3(0, th * 0.5, 0), Color(0.4, 0.32, 0.25), 0.23, 4)
		var cr := rng.randf_range(2.0, 2.8) * 1.3
		g.sphere(cr, p + Vector3(0, th + 1.5, 0), Color(0.32, 0.5, 0.3).lerp(C_FAR, 0.2), Vector3(1, 0.9, 1), 5, 3)
	g.box(Vector3(3.0, 12.0, 3.0), Vector3(-26.0, 6.0, -26.0), Color(0.66, 0.62, 0.58))
	g.cyl(2.0, 7.0, Vector3(-26.0, 15.5, -26.0), C_SLATE, 0.0, 6)
	for i in 6:
		var a := i / 6.0 * TAU + 0.4
		g.sphere(22.0, Vector3(cos(a) * 95.0, -15.0, sin(a) * 95.0), Color(0.36, 0.52, 0.32).lerp(C_FAR, 0.12), Vector3(1.6, 1.0, 1.0), 8, 3)
	# the road's far ends: it bends away behind a house whose side closes the view, as in the town
	for side in [-1.0, 1.0]:
		var ex: float = 33.0 * side + (2.0 if side > 0 else 0.0)
		g.box(Vector3(5.0, 6.5, 16.0), Vector3(ex, 3.25, 7.0), Color(0.8, 0.66, 0.52))
		g.roof(16.0, 5.0, 2.0, Vector3(ex, 6.5, 7.0), C_TILE, Basis(Vector3.UP, PI * 0.5), 0.3)
		for k in 3:
			var wz := 2.0 + k * 5.0
			for wy in [1.6, 4.2]:
				g.box(Vector3(0.1, 1.3, 1.1), Vector3(ex - 2.56 * side, wy, wz), C_FRAME, false)
				g.box(Vector3(0.12, 1.1, 0.9), Vector3(ex - 2.58 * side, wy, wz), C_GLASS.darkened(0.2), false)
		g.box(Vector3(0.12, 2.0, 0.9), Vector3(ex - 2.58 * side, 1.0, 9.5), C_RED if side > 0 else C_BLUE, false)
	g.default_group = ""

# ---------------------------------------------------------------- the parts that move
func _moving_parts() -> void:
	# the front door leaf: hinged at its west edge, swings in
	door = Node3D.new()
	door.position = Vector3(DOOR_X.x + 0.03, 0, COTTAGE.end.y - 0.14)
	add_child(door)
	door.add_child(StreetGeo.baked(func(gg: StreetGeo):
		gg.box(Vector3(DOOR_X.y - DOOR_X.x - 0.04, 1.98, 0.06), Vector3((DOOR_X.y - DOOR_X.x) * 0.5, 0.99, 0), C_DOOR, false)
		gg.box(Vector3(0.36, 0.5, 0.07), Vector3((DOOR_X.y - DOOR_X.x) * 0.5, 1.45, 0), C_DOOR.lightened(0.12), false)
		gg.box(Vector3(0.36, 0.6, 0.07), Vector3((DOOR_X.y - DOOR_X.x) * 0.5, 0.55, 0), C_DOOR.lightened(0.12), false)
		gg.sphere(0.03, Vector3(DOOR_X.y - DOOR_X.x - 0.12, 1.0, 0.05), Color(0.85, 0.7, 0.3), Vector3.ONE, 6, 3)
		gg.box(Vector3(0.22, 0.05, 0.02), Vector3((DOOR_X.y - DOOR_X.x) * 0.5, 1.2, 0.04), Color(0.85, 0.7, 0.3), false)))
	# the lower sash of the side window: up out of the way, or down to a crack
	sash = Node3D.new()
	add_child(sash)
	# the pane is real glass (one more draw call): her room shows through when it is down
	var pane := MeshInstance3D.new()
	var pm := BoxMesh.new()
	pm.size = Vector3(0.02, 0.46, WIN_Z.y - WIN_Z.x - 0.08)
	pane.mesh = pm
	var gm := StandardMaterial3D.new()
	gm.albedo_color = Color(0.82, 0.9, 1.0, 0.22)
	gm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	gm.roughness = 0.1
	gm.metallic_specular = 0.9
	pane.material_override = gm
	pane.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	sash.add_child(pane)
	sash.add_child(StreetGeo.baked(func(gg: StreetGeo):
		var w := WIN_Z.y - WIN_Z.x
		gg.box(Vector3(0.06, 0.05, w), Vector3(0, 0.25, 0), C_FRAME, false)
		gg.box(Vector3(0.06, 0.05, w), Vector3(0, -0.25, 0), C_FRAME, false)
		gg.box(Vector3(0.06, 0.5, 0.05), Vector3(0, 0, -w * 0.5), C_FRAME, false)
		gg.box(Vector3(0.06, 0.5, 0.05), Vector3(0, 0, w * 0.5), C_FRAME, false)))
	var sb := StaticBody3D.new()
	sb.collision_layer = Mk.L_CAM_SKIP     # blocks the dog; the camera and her eyes pass (it is glass)
	sb.collision_mask = 0
	add_child(sb)
	sash_cs = CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = Vector3(0.5, WIN_TOP - SILL_Y - 0.12, WIN_Z.y - WIN_Z.x)
	sash_cs.shape = bs
	sash_cs.position = Vector3(1.95, SILL_Y + 0.12 + bs.size.y * 0.5, (WIN_Z.x + WIN_Z.y) * 0.5)
	sb.add_child(sash_cs)
	# the cat flap: a hinged board, swings when something goes through
	flap = Node3D.new()
	flap.position = Vector3(FLAP.get_center().x, FLAP_H, COTTAGE.position.y + 0.12)
	add_child(flap)
	flap.add_child(StreetGeo.baked(func(gg: StreetGeo):
		gg.box(Vector3(FLAP.size.x - 0.03, FLAP_H - 0.02, 0.03), Vector3(0, -FLAP_H * 0.5, 0), Color(0.55, 0.6, 0.62), false)
		gg.box(Vector3(FLAP.size.x, 0.04, 0.05), Vector3(0, -0.01, 0), Color(0.3, 0.3, 0.32), false)))
	var fb := StaticBody3D.new()
	fb.collision_layer = Mk.L_WORLD
	fb.collision_mask = 0
	add_child(fb)
	flap_cs = CollisionShape3D.new()
	var fs := BoxShape3D.new()
	fs.size = Vector3(FLAP.size.x, FLAP_H, 0.2)
	flap_cs.shape = fs
	flap_cs.position = Vector3(FLAP.get_center().x, FLAP_H * 0.5, COTTAGE.position.y + 0.12)
	fb.add_child(flap_cs)

## The guide: a glowing paw that hovers over where the mission's step wants the dog
## (the street's marker shape). The mission's steps move it (story_main do_mark_*).
func _guide() -> void:
	var gm := Mk.mat(Color(1.0, 0.8, 0.35), 0.5, 1.4, true)
	guide = Node3D.new()
	guide.name = "Guide"
	add_child(guide)
	var pads := MeshInstance3D.new()
	pads.mesh = _paw_mesh(true)
	pads.material_override = gm
	pads.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	pads.position = Vector3(0, 0.02, 0)
	guide.add_child(pads)
	guide_hover = Node3D.new()
	guide_hover.position = Vector3(0, 0.9, 0)
	guide.add_child(guide_hover)
	var hp := MeshInstance3D.new()
	hp.mesh = _paw_mesh(false)
	hp.material_override = gm
	hp.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	guide_hover.add_child(hp)
	guide.visible = false

## Put the guide at p (hover h metres up), or hide it (p = null).
func mark(p, h := 0.9, ground := true) -> void:
	if p == null:
		guide.visible = false
		guide_on = false
		return
	guide.visible = true
	guide_on = true
	guide.global_position = p
	guide_hover.position.y = h
	guide.get_child(0).visible = ground

## The side window: "open" (the sash up out of the way) or "crack" (down, a dog cannot pass).
func set_window(mode: String) -> void:
	window_mode = mode
	var xc := COTTAGE.end.x - 0.12
	if mode == "crack":
		sash.position = Vector3(xc, SILL_Y + 0.12 + 0.25, (WIN_Z.x + WIN_Z.y) * 0.5)
		sash_cs.disabled = false
	else:
		sash.position = Vector3(xc - 0.07, WIN_TOP - 0.28, (WIN_Z.x + WIN_Z.y) * 0.5)
		sash_cs.disabled = true

## The cat flap: open (a way in) or latched.
func set_flap(open: bool) -> void:
	flap_open = open
	flap_cs.disabled = open
	flap.rotation.x = 0.0

func open_door(open: bool) -> void:
	door_want = 1.0 if open else 0.0

func _process(dt: float) -> void:
	if guide and guide_on:
		var c0 := get_viewport().get_camera_3d()
		var dog_n := get_parent().get("dog") as Node3D
		guide.visible = dog_n == null or Vector2(dog_n.global_position.x - guide.global_position.x, dog_n.global_position.z - guide.global_position.z).length() > 1.2
		if c0 and c0.global_position.distance_to(guide.global_position + Vector3(0, guide_hover.position.y, 0)) < 2.0:
			guide.visible = false
	if guide and guide.visible:
		var tt := Time.get_ticks_msec() * 0.001
		guide_hover.position.y += (sin(tt * 2.2) * 0.06 - _bob) 
		_bob = sin(tt * 2.2) * 0.06
		var c := get_viewport().get_camera_3d()
		if c:
			var to := c.global_position - guide.global_position
			guide_hover.rotation.y = atan2(to.x, to.z)
	door_open = move_toward(door_open, door_want, dt * 1.6)
	if door:
		door.rotation.y = door_open * 1.45      # swings into her room
	if flap and flap_open:
		flap_swing = move_toward(flap_swing, 0.0, dt * 2.0)
		flap.rotation.x = sin(flap_swing * 14.0) * flap_swing * 0.9

## The dog's gap assist (the room's door rule) eases it through ONE marked gap:
## point it at the nearer of the hole in the cat's wall and the cat flap.
func aim_gap(p: Vector3) -> void:
	var hole := Vector3((CAT_WALL_X.x + CAT_WALL_X.y) * 0.5, 0.0, (HOLE_Z.x + HOLE_Z.y) * 0.5)
	var fl := Vector3(FLAP.get_center().x, 0.0, COTTAGE.position.y + 0.12)
	if p.distance_to(hole) < p.distance_to(fl):
		gap_mid = hole
		gap_dir = Vector3(1, 0, 0)
	elif flap_open:
		gap_mid = fl
		gap_dir = Vector3(0, 0, 1)
	else:
		gap_mid = Vector3(0, -100, 0)

## Something went through the flap: let it swing.
func nudge_flap() -> void:
	flap_swing = 1.0

# ---------------------------------------------------------------- what the dog, the people and the camera ask
## (brief 131) The ground under a point, by the TOWN lane's seven words, when this corner stands in HOME
## (HomeWorld answers ground_kind_local in its own metres: her kitchen's tiles, the lawns, the pavements);
## on its own the corner says nothing (as before).
func ground_kind(p: Vector3) -> String:
	var hw := get_parent()
	if hw is Node3D and hw.has_method("ground_kind_local"):
		return str(hw.call("ground_kind_local", (hw as Node3D).to_local(p)))
	return ""

func ground_y(x: float, z: float) -> float:
	if z > PAVE_Z.y and z < ROAD_ZZ.y:
		if z < PAVE_Z.y + KERB:
			return FLOOR + (ROAD_Y - FLOOR) * (z - PAVE_Z.y) / KERB
		if z > ROAD_ZZ.y - KERB:
			return ROAD_Y + (FLOOR - ROAD_Y) * (z - (ROAD_ZZ.y - KERB)) / KERB
		return ROAD_Y
	if absf(x - STEP.x) < STEP_SIZE.x * 0.5 and absf(z - STEP.z) < STEP_SIZE.z * 0.5:
		return STEP.y
	return FLOOR

func in_cover(_p: Vector3) -> bool:
	return false

func in_room(p: Vector3) -> bool:
	return ROOM.grow(0.02).has_point(Vector2(p.x, p.z))

## On the sill (inside board to outside ledge), high up.
func on_sill(p: Vector3) -> bool:
	return p.x > SILL_X.x - 0.1 and p.x < SILL_X.y + 0.25 and p.z > WIN_Z.x - 0.1 and p.z < WIN_Z.y + 0.1 and p.y > SILL_Y - 0.2

func on_box(p: Vector3) -> bool:
	return BOX.grow(0.1).has_point(Vector2(p.x, p.z)) and p.y > BOX_H - 0.15 and p.y < SILL_Y - 0.2

## Her garden (front, passage, back): the old lady's ground.
func in_her_ground(p: Vector3) -> bool:
	return p.x > WEST and p.x < CAT_WALL_X.x and p.z > NORTH and p.z < FRONT_WALL_Z

func at_home(p: Vector3) -> bool:
	return HOME.has_point(Vector2(p.x, p.z))

func room_of(p: Vector3) -> String:
	if in_room(p):
		return "room"
	if on_sill(p):
		return "sill"
	var q := Vector2(p.x, p.z)
	for k in hide_rects:
		if (hide_rects[k] as Rect2).has_point(q):
			return k
	if at_home(p):
		return "home"
	if p.x > CAT_WALL_X.y and p.z < FRONT_WALL_Z:
		return "yard"
	if p.z > FRONT_WALL_Z:
		return "street"
	return "garden"

## Out of sight for the paw prints: the passage, the back garden, the dog's side path.
func hidden(p: Vector3) -> bool:
	var q := Vector2(p.x, p.z)
	for k in hide_rects:
		if (hide_rects[k] as Rect2).has_point(q):
			return true
	return false

## People here walk their own short paths (the old lady); a straight line is enough.
func path(a: Vector3, b: Vector3) -> PackedVector3Array:
	return PackedVector3Array([Vector3(b.x, ground_y(b.x, b.z), b.z)])

func nav_point(_name: String) -> Vector3:
	return DOORWAY
