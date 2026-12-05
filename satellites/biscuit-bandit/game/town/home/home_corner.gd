class_name HomeCorner
extends CornerWorld
## The STORY lane's corner (game/story/corner_world.gd), placed in HOME as it
## stands: the old lady's cottage and her room, her front and back gardens, the
## side passage, the cat's wall with its hole, the dog's yard and kennel. Not a
## line of those plots is changed here. Only the corner's own surroundings are
## left out, because HOME builds them round it: its bit of street and the
## planters that closed it, the houses opposite, the invisible walls at its
## edges and its far ring. Its ground keeps its gardens; the pavement and the
## road are HOME's (the same levels: gardens 0, the road 0.12 lower).

func _ground() -> void:
	# the corner's own lawns (its _ground, without the street and the land round it)
	g.ground(WEST, CAT_WALL_X.x, -4.0, FRONT_WALL_Z, FLOOR, C_LAWN)
	g.ground(WEST, CAT_WALL_X.x, NORTH, -4.0, FLOOR, Color(0.36, 0.46, 0.27))
	g.ground(CAT_WALL_X.y, EAST, NORTH, FRONT_WALL_Z, FLOOR, Color(0.4, 0.5, 0.3))
	# the path from her gate to her step: flagstones, no two the same (as the corner lays them)
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	var z := FRONT_WALL_Z - 0.4
	while z > -3.4:
		var w := rng.randf_range(0.42, 0.6)
		g.box(Vector3(w, 0.03, rng.randf_range(0.36, 0.48)), Vector3(-1.15 + rng.randf_range(-0.06, 0.06), 0.012, z), C_FLAG.lerp(C_STONE, rng.randf()), false, Basis(Vector3.UP, rng.randf_range(-0.12, 0.12)), "ground")
		z -= 0.55

## ("Home eye" item 6) the ground and indoors when this corner is `dog.room` (the STORY lane's evening in HOME):
## HomeWorld answers in its own metres (her kitchen's tiles, the lawns, the road, the gravel path).
func ground_kind(p: Vector3) -> String:
	var hw := get_parent()
	if hw is HomeWorld:
		return (hw as HomeWorld).ground_kind(p)
	return "pavement"

func is_indoors(p: Vector3) -> bool:
	var hw := get_parent()
	return hw is HomeWorld and (hw as HomeWorld).is_indoors(p)

## In HOME the corner's flowers and leaves (its "deco" meshes, no shadow already) are not drawn from
## further than DECO_FAR: from the far end of the street they are specks (the budget, the book's 2.3).
## Only this instance's drawing is set; the corner's file and its own scene are as they are.
const DECO_FAR := 12.0             # (step 10: 15 -> 12, the corner in 6 m pieces now) was 18 (5 Dec: from the green end her back garden's flowers, behind her cottage, were 2,268)
## (step 10, "Home fits": the green end) the corner's main group's small things (no side over this, as HOME's
## spots': a pot, a latch, her gate's ironwork) are drawn only near (HomeGeo.FINE_FAR), with no sun shadow
const HOME_FINE_SIZE := 0.75
const KITCHEN_FAR := 16.0          # her kitchen's inside is not drawn from further (it is seen only through its door and window)
func _ready() -> void:
	StreetGeo.fine_split = HOME_FINE_SIZE
	super()
	StreetGeo.fine_split = 0.0
	_resplit()
	for mi in baked:
		if str(mi.name).begins_with("Baked_deco"):
			mi.visibility_range_end = DECO_FAR
		if str(mi.name).begins_with("Baked__fine"):
			# (step 10, "Home fits") the corner's small things, as HOME's spots' own: no sun shadow, drawn near
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visibility_range_end = HomeGeo.FINE_FAR
		if str(mi.name).begins_with("Baked_kitchen"):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF      # lit, not a dark box (as her room)
			mi.visibility_range_end = KITCHEN_FAR
			kitchen_meshes.append(mi)
	_basket_marker()
	_dog_gate()

## THE CORNER IN PIECES (step 10, "Home fits"): the story's baker keeps a group in 400 m cells, so the corner
## was four quarter-meshes (the cottage and her back garden, her room and the kitchen, the front gardens) and
## each was drawn whole whenever any corner of it was in view or in the sun's shadow reach. Here each mesh is
## cut again into PIECE_M cells by where each triangle sits: the same triangles, the same colours, the same
## settings; the frustum, the shadow pass and the draw distances can now leave out what is not in view.
const PIECE_M := 6.0
const PIECE_MIN := 300
const PIECE_SPLIT_Y := 1.3      # the low part apart (under her 1.7 m hedges and the lens's height): the screens hide it
func _resplit() -> void:
	var pm := PIECE_M
	var pmin := PIECE_MIN
	for a in OS.get_cmdline_user_args():      # measuring only (home_tris): piece_m=, piece_min=
		if a.begins_with("piece_m="):
			pm = float(a.substr(8))
		elif a.begins_with("piece_min="):
			pmin = int(a.substr(10))
	var out: Array[MeshInstance3D] = []
	for mi in baked:
		var nm := str(mi.name)
		if nm.begins_with("Baked_ground") or nm.begins_with("Baked_far"):
			out.append(mi)
			continue
		out.append_array(HomeGeo.resplit(mi, pm, pmin, PIECE_SPLIT_Y))
	baked = out
	room_meshes.clear()
	for mi in baked:
		if str(mi.name).begins_with("Baked_room"):
			room_meshes.append(mi)

# ---------------------------------------------------------------- A. HER KITCHEN (step 10: the evening starts and ends in her basket)
## The book's spot A, built into HOME (it was a separate place: the drawer's Kitchen stays as it is). The
## story corner's dog's house was a solid block; here it is hollow: a kitchen of red quarry tiles with a
## scrubbed table, a dresser of plates and mugs, a sink under the south window, a range, and HER BASKET by
## the kitchen door (a blanket with a chewed corner, a chewed toy, her water and food bowls on a mat, the
## door open onto her yard with a mat at it). Out of the door: her yard (the kennel), stepping stones to
## the gate in her front fence, the pavement, the play street: no cut, no load.
## Walls and roof in the corner's "room" group (no sun shadow, as her room: a lit room, not a dark box);
## the inside in "kitchen" (one more draw call, only in view and nearer than 16 m).
const KX := Vector2(6.5, 12.0)             # the house, outside faces (x)
const KZ := Vector2(-12.0, -6.5)           # (z: the back lane's wall to her yard)
const KT := 0.2                            # walls
const KH := 2.9                            # eaves
const KCEIL := 2.55
const KDOOR := Vector2(7.4, 8.6)           # the kitchen door (south wall, 1.2 m: the camera follows her through)
const KDOOR_H := 2.15
const KWIN := Vector2(9.85, 10.95)         # the window over the sink
const KWIN_Y := Vector2(1.1, 2.1)
const BASKET_AT := Vector3(9.3, 0.0, -7.8)    # her basket: just inside the door, its long side along her
# (step 10, "Home fits": second one) she faced the door straight, so the lens behind her looked THROUGH her at
# the way out. A step east, turned to the sink window: the open door and the street beyond it stand clear at
# her right shoulder, 12 to 28 degrees off the middle of the frame, with 6 degrees of room between them.
const BASKET_FACE := Vector3(9.47, 0.0, -6.82)
const C_HOUSE := Color(0.72, 0.5, 0.42)
const C_KPAINT := Color(0.88, 0.8, 0.58)       # a butter-yellow kitchen
const C_KTILE := Color(0.72, 0.64, 0.5)         # ("Home eye") a warm cream and terracotta check (the quarry reds read as
const C_KTILE2 := Color(0.6, 0.36, 0.25)       # brick at evening: one flat red floor); muted, so the door stays the bright thing
const C_UNIT := Color(0.6, 0.57, 0.38)         # painted cupboards, a warm olive (sage and duck-egg both read as blue slabs at evening)
const C_MUD := Color(0.33, 0.24, 0.16)
const C_SCRUB := Color(0.82, 0.72, 0.56)       # the scrubbed table
const C_DRESSER := Color(0.33, 0.48, 0.52)     # a painted dresser
const C_KDOOR := Color(0.42, 0.5, 0.42)       # the kitchen door, open against the wall: a faded sage (it was red)
const C_WICKER := Color(0.66, 0.5, 0.3)
const C_BLIND := Color(0.7, 0.58, 0.42)        # an oatmeal linen roller blind (not bright: the door is the bright thing)
const C_TARTAN := Color(0.6, 0.28, 0.23)      # a faded tartan (it was a shouting red)
const C_WOOD_DK := Color(0.42, 0.3, 0.2)
const C_BRASS := Color(0.85, 0.68, 0.28)
const C_IRON := Color(0.12, 0.12, 0.13)
var kitchen_meshes: Array[MeshInstance3D] = []
var basket: Node3D
var gate_pivot: Node3D

func _dog_yard() -> void:
	_kitchen_shell()
	_kitchen_inside()
	_basket()
	_yard_bits()

func _kitchen_shell() -> void:
	var gp := g.default_group
	g.default_group = "room"
	var x0 := KX.x
	var x1 := KX.y
	var z0 := KZ.x
	var z1 := KZ.y
	# south wall (her yard): the door gap and the window gap
	_wall_x(x0, KDOOR.x, z1 - KT, z1, 0.0, KH, C_HOUSE)
	_wall_x(KDOOR.y, KWIN.x, z1 - KT, z1, 0.0, KH, C_HOUSE)
	_wall_x(KWIN.y, x1, z1 - KT, z1, 0.0, KH, C_HOUSE)
	_wall_x(KDOOR.x, KDOOR.y, z1 - KT, z1, KDOOR_H, KH, C_HOUSE)
	_wall_x(KWIN.x, KWIN.y, z1 - KT, z1, 0.0, KWIN_Y.x, C_HOUSE)
	_wall_x(KWIN.x, KWIN.y, z1 - KT, z1, KWIN_Y.y, KH, C_HOUSE)
	# north (the lane), west (the side path), east (the hedge): whole
	_wall_x(x0, x1, z0, z0 + KT, 0.0, KH, C_HOUSE.darkened(0.08))
	_wall_z(x0, x0 + KT, z0 + KT, z1 - KT, 0.0, KH, C_HOUSE.darkened(0.05))
	_wall_z(x1 - KT, x1, z0 + KT, z1 - KT, 0.0, KH, C_HOUSE.darkened(0.05))
	g.roof(x1 - x0, z1 - z0, 1.6, Vector3((x0 + x1) * 0.5, KH, (z0 + z1) * 0.5), C_TILE, Basis(), 0.3)
	# the door: open INTO the kitchen against the wall (red, a dog flap low in it), the frame, a step outside
	_frame(Vector3((KDOOR.x + KDOOR.y) * 0.5, KDOOR_H * 0.5, z1 + 0.01), KDOOR.y - KDOOR.x, KDOOR_H, false)
	var dz := z1 - KT - 0.55
	g.box(Vector3(0.05, 2.05, 1.05), Vector3(KDOOR.x + 0.06, 1.03, z1 - KT - 0.55), C_KDOOR, false)
	g.box(Vector3(0.06, 0.34, 0.36), Vector3(KDOOR.x + 0.06, 0.32, dz + 0.15), Color(0.3, 0.3, 0.32), false)   # the dog flap
	g.box(Vector3(0.08, 0.05, 0.05), Vector3(KDOOR.x + 0.1, 1.0, dz - 0.4), C_BRASS, false)
	g.box(Vector3(1.0, 0.12, 0.5), Vector3(8.0, 0.06, -6.2), C_STONE)                                      # the step
	# the window over the sink: frame and bars (clean glass: seen through, solid), a sill outside
	var wc := Vector3((KWIN.x + KWIN.y) * 0.5, (KWIN_Y.x + KWIN_Y.y) * 0.5, z1 + 0.01)
	_frame(wc, KWIN.y - KWIN.x, KWIN_Y.y - KWIN_Y.x, true)
	g.collide(Vector3(KWIN.y - KWIN.x, KWIN_Y.y - KWIN_Y.x, 0.04), Transform3D(Basis(), wc - Vector3(0, 0, 0.1)))
	g.box(Vector3(KWIN.y - KWIN.x + 0.16, 0.06, 0.16), Vector3(wc.x, KWIN_Y.x - 0.03, z1 + 0.06), C_CREAM, false)
	# a drainpipe, an outside light by the door (a porch light: group lamp, step 10 item 4), a boot by the step
	g.box(Vector3(0.09, KH, 0.09), Vector3(x1 - 0.2, KH * 0.5, z1 + 0.06), C_IRON, false)
	g.box(Vector3(0.14, 0.22, 0.1), Vector3(KDOOR.y + 0.3, 2.05, z1 + 0.06), C_IRON, false)
	g.box(Vector3(0.1, 0.14, 0.07), Vector3(KDOOR.y + 0.3, 2.05, z1 + 0.1), Color(1.0, 0.9, 0.62), false)
	g.box(Vector3(0.12, 0.26, 0.26), Vector3(KDOOR.x - 0.3, 0.13, z1 + 0.25), Color(0.2, 0.35, 0.25), false)
	g.default_group = gp

func _kitchen_inside() -> void:
	var gp := g.default_group
	g.default_group = "kitchen"
	var ix := Vector2(KX.x + KT, KX.y - KT)
	var iz := Vector2(KZ.x + KT, KZ.y - KT)
	var cx := (ix.x + ix.y) * 0.5
	var cz := (iz.x + iz.y) * 0.5
	var w := ix.y - ix.x
	var d := iz.y - iz.x
	# the floor: red quarry tiles, a darker one in every other (0.3 m)
	g.box(Vector3(w, 0.02, d), Vector3(cx, 0.01, cz), C_KTILE, false)
	var tx := ix.x
	var row := 0
	while tx < ix.y - 0.01:
		var tz := iz.x + (0.0 if row % 2 == 0 else 0.3)
		while tz < iz.y - 0.01:
			g.box(Vector3(0.29, 0.004, 0.29), Vector3(tx + 0.15, 0.021, tz + 0.15), C_KTILE2, false)
			tz += 0.6
		tx += 0.3
		row += 1
	# the walls inside: butter paint over a dark skirting; a ceiling
	for side in [[ix.x, iz.x, ix.y, iz.x + 0.01, 0], [ix.x, iz.y - 0.01, KDOOR.x, iz.y, 1], [KDOOR.y, iz.y - 0.01, KWIN.x, iz.y, 1], [KWIN.y, iz.y - 0.01, ix.y, iz.y, 1]]:
		g.box(Vector3(side[2] - side[0], KCEIL, side[3] - side[1]), Vector3((side[0] + side[2]) * 0.5, KCEIL * 0.5, (side[1] + side[3]) * 0.5), C_KPAINT, false)
		g.box(Vector3(side[2] - side[0], 0.12, 0.02), Vector3((side[0] + side[2]) * 0.5, 0.06, (side[1] + side[3]) * 0.5 + (0.01 if side[4] == 0 else -0.01)), C_WOOD_DK, false)
	for xw in [ix.x + 0.005, ix.y - 0.005]:
		g.box(Vector3(0.01, KCEIL, d), Vector3(xw, KCEIL * 0.5, cz), C_KPAINT.darkened(0.06), false)
		g.box(Vector3(0.02, 0.12, d), Vector3(xw + (0.01 if xw < cx else -0.01), 0.06, cz), C_WOOD_DK, false)
	g.box(Vector3(KDOOR.y - KDOOR.x, KCEIL - KDOOR_H, 0.01), Vector3((KDOOR.x + KDOOR.y) * 0.5, (KDOOR_H + KCEIL) * 0.5, iz.y - 0.005), C_KPAINT, false)
	g.box(Vector3(KWIN.y - KWIN.x, KWIN_Y.x, 0.01), Vector3((KWIN.x + KWIN.y) * 0.5, KWIN_Y.x * 0.5, iz.y - 0.005), C_KPAINT, false)
	g.box(Vector3(KWIN.y - KWIN.x, KCEIL - KWIN_Y.y, 0.01), Vector3((KWIN.x + KWIN.y) * 0.5, (KWIN_Y.y + KCEIL) * 0.5, iz.y - 0.005), C_KPAINT, false)
	g.box(Vector3(w, 0.05, d), Vector3(cx, KCEIL + 0.025, cz), Color(0.93, 0.9, 0.82))
	# the sink under the window: cupboards, a wooden top, a white sink, a tap, white tiles behind, a pot on the sill
	var sx := Vector2(KWIN.x, ix.y)
	var sz := Vector2(iz.y - 0.6, iz.y)
	g.box(Vector3(sx.y - sx.x, 0.86, 0.6), Vector3((sx.x + sx.y) * 0.5, 0.43, (sz.x + sz.y) * 0.5), Color(0.86, 0.84, 0.76))
	g.box(Vector3(sx.y - sx.x + 0.02, 0.05, 0.62), Vector3((sx.x + sx.y) * 0.5, 0.885, (sz.x + sz.y) * 0.5), C_SCRUB.darkened(0.1), false)
	# ("Home eye") cupboards that read as cupboards from her basket (they were three flat blue slabs): a dark
	# plinth, a drawer over each door, each door a frame round a sunk panel, a brass bar on the drawer, a knob
	g.box(Vector3(sx.y - sx.x, 0.1, 0.012), Vector3((sx.x + sx.y) * 0.5, 0.05, sz.x - 0.004), C_WOOD_DK, false)
	for k in 3:
		var dx := sx.x + 0.33 + k * 0.62
		g.box(Vector3(0.56, 0.54, 0.012), Vector3(dx, 0.4, sz.x - 0.006), C_UNIT, false)
		g.box(Vector3(0.4, 0.38, 0.006), Vector3(dx, 0.4, sz.x - 0.014), C_UNIT.darkened(0.14), false)
		g.box(Vector3(0.56, 0.13, 0.012), Vector3(dx, 0.76, sz.x - 0.006), C_UNIT.lightened(0.06), false)
		g.box(Vector3(0.18, 0.03, 0.035), Vector3(dx, 0.76, sz.x - 0.03), C_BRASS, false)
		g.sphere(0.03, Vector3(dx + (0.21 if k % 2 == 0 else -0.21), 0.58, sz.x - 0.03), C_BRASS, Vector3(1, 1, 0.7), 6, 3)
	g.box(Vector3(0.62, 0.06, 0.44), Vector3(10.4, 0.92, (sz.x + sz.y) * 0.5), Color(0.96, 0.96, 0.94), false)
	g.box(Vector3(0.52, 0.02, 0.34), Vector3(10.4, 0.952, (sz.x + sz.y) * 0.5), Color(0.72, 0.76, 0.78), false)
	g.cyl(0.018, 0.22, Vector3(10.4, 1.02, sz.y - 0.08), Color(0.8, 0.8, 0.82), -1.0, 6)
	g.box(Vector3(0.03, 0.03, 0.16), Vector3(10.4, 1.12, sz.y - 0.13), Color(0.8, 0.8, 0.82), false)
	g.box(Vector3(sx.y - sx.x, 0.2, 0.01), Vector3((sx.x + sx.y) * 0.5, 1.0, iz.y - 0.012), Color(0.95, 0.95, 0.92), false)
	g.box(Vector3(KWIN.y - KWIN.x, 0.04, 0.16), Vector3((KWIN.x + KWIN.y) * 0.5, KWIN_Y.x + 0.02, iz.y - 0.08), C_CREAM, false)
	g.cyl(0.07, 0.12, Vector3(10.7, KWIN_Y.x + 0.1, iz.y - 0.08), C_POT, 0.08, 7)
	g.sphere(0.1, Vector3(10.7, KWIN_Y.x + 0.24, iz.y - 0.08), Color(0.3, 0.55, 0.28), Vector3(1, 0.8, 1), 6, 3)
	g.cyl(0.035, 0.18, Vector3(11.2, 1.0, iz.y - 0.2), Color(0.3, 0.7, 0.4), -1.0, 6)        # the washing-up liquid
	# (step 10, "Home fits": second one) the sink window's roller blind pulled most of the way down against the low
	# evening sun: from her basket the bright sky in it outshone the open door; now the door is the way out
	var bw := KWIN.y - KWIN.x - 0.04
	g.box(Vector3(bw, 0.62, 0.012), Vector3((KWIN.x + KWIN.y) * 0.5, KWIN_Y.y - 0.31, iz.y - 0.035), C_BLIND, false)
	g.box(Vector3(bw + 0.03, 0.04, 0.03), Vector3((KWIN.x + KWIN.y) * 0.5, KWIN_Y.y - 0.62, iz.y - 0.04), C_WOOD_DK, false)
	g.box(Vector3(bw + 0.08, 0.06, 0.06), Vector3((KWIN.x + KWIN.y) * 0.5, KWIN_Y.y + 0.01, iz.y - 0.05), C_BLIND.darkened(0.2), false)
	# the range on the east wall: cream enamel, a black top, the oven door, a kettle; a shelf of jars over it
	var rz := Vector2(-9.55, -8.45)
	g.box(Vector3(0.62, 0.9, rz.y - rz.x), Vector3(ix.y - 0.31, 0.45, (rz.x + rz.y) * 0.5), Color(0.9, 0.86, 0.72))
	g.box(Vector3(0.64, 0.04, rz.y - rz.x + 0.02), Vector3(ix.y - 0.31, 0.92, (rz.x + rz.y) * 0.5), Color(0.14, 0.14, 0.15), false)
	g.box(Vector3(0.01, 0.42, 0.7), Vector3(ix.y - 0.625, 0.4, (rz.x + rz.y) * 0.5), Color(0.2, 0.2, 0.22), false)
	g.box(Vector3(0.04, 0.03, 0.6), Vector3(ix.y - 0.65, 0.68, (rz.x + rz.y) * 0.5), Color(0.8, 0.8, 0.82), false)
	# ("Home eye") a tea towel over the oven door's rail: cream, a red stripe near each end, folded over the top
	var towel_z := (rz.x + rz.y) * 0.5 + 0.12
	g.box(Vector3(0.012, 0.36, 0.24), Vector3(ix.y - 0.675, 0.5, towel_z), Color(0.93, 0.9, 0.8), false)
	g.box(Vector3(0.012, 0.1, 0.24), Vector3(ix.y - 0.63, 0.64, towel_z), Color(0.9, 0.87, 0.77), false)
	for sy in [0.39, 0.6]:
		g.box(Vector3(0.014, 0.035, 0.242), Vector3(ix.y - 0.677, sy, towel_z), Color(0.78, 0.2, 0.18), false)
	g.sphere(0.12, Vector3(ix.y - 0.3, 1.04, rz.x + 0.3), Color(0.82, 0.24, 0.2), Vector3(1, 0.85, 1), 8, 4)
	g.box(Vector3(0.1, 0.03, 0.03), Vector3(ix.y - 0.42, 1.06, rz.x + 0.3), Color(0.82, 0.24, 0.2), false, Basis(Vector3.BACK, 0.5))
	g.box(Vector3(0.22, 0.03, 0.9), Vector3(ix.y - 0.11, 1.65, (rz.x + rz.y) * 0.5), C_WOOD, false)
	for k in 4:
		g.cyl(0.05, 0.14 + (k % 2) * 0.04, Vector3(ix.y - 0.11, 1.74 + (k % 2) * 0.02, rz.x + 0.2 + k * 0.22), [Color(0.85, 0.6, 0.3), Color(0.9, 0.9, 0.85), Color(0.6, 0.3, 0.25), Color(0.4, 0.55, 0.7)][k], -1.0, 6)
	# a tall fridge in the north-east corner, a clock and a calendar on the north wall, the table's lamp
	g.box(Vector3(0.62, 1.7, 0.62), Vector3(ix.y - 0.31, 0.85, iz.x + 0.31), Color(0.92, 0.92, 0.88))
	g.box(Vector3(0.02, 0.3, 0.03), Vector3(ix.y - 0.63, 1.2, iz.x + 0.5), Color(0.7, 0.7, 0.7), false)
	_drawing(Vector3(ix.y - 0.3, 1.18, iz.x + 0.622))
	# the wall clock (lower: a turned-round lens at her height saw only its bottom edge at 2 m)
	var ck := Vector3(9.2, 1.78, iz.x)
	g.cyl(0.17, 0.03, ck + Vector3(0, 0, 0.015), Color(0.95, 0.93, 0.86), -1.0, 12, "", Basis(Vector3.RIGHT, PI * 0.5))
	g.cyl(0.19, 0.02, ck + Vector3(0, 0, 0.008), Color(0.25, 0.2, 0.15), -1.0, 12, "", Basis(Vector3.RIGHT, PI * 0.5))
	for k in 4:
		var ta := TAU * k / 4.0
		g.box(Vector3(0.02, 0.02, 0.01), ck + Vector3(sin(ta) * 0.13, cos(ta) * 0.13, 0.033), C_IRON, false)
	g.box(Vector3(0.016, 0.12, 0.01), ck + Vector3(0.02, 0.05, 0.036), C_IRON, false, Basis(Vector3.BACK, -0.35))
	g.box(Vector3(0.085, 0.016, 0.01), ck + Vector3(-0.03, -0.015, 0.038), C_IRON, false, Basis(Vector3.BACK, 0.4))
	g.box(Vector3(0.36, 0.48, 0.01), Vector3(7.9, 1.5, iz.x + 0.006), Color(0.95, 0.94, 0.9), false)
	g.box(Vector3(0.36, 0.2, 0.012), Vector3(7.9, 1.62, iz.x + 0.008), Color(0.45, 0.65, 0.85), false)
	# the scrubbed table and two chairs (she goes under it: only its top is solid), a teapot, apples, mugs
	var tc := Vector3(8.55, 0.0, -10.45)
	g.box(Vector3(1.3, 0.05, 0.85), tc + Vector3(0, 0.745, 0), C_SCRUB, false)
	g.collide(Vector3(1.3, 0.05, 0.85), Transform3D(Basis(), tc + Vector3(0, 0.745, 0)))
	for lx in [-0.58, 0.58]:
		for lz in [-0.36, 0.36]:
			g.box(Vector3(0.06, 0.72, 0.06), tc + Vector3(lx, 0.36, lz), C_WOOD, false)
	g.sphere(0.1, tc + Vector3(0.1, 0.84, 0.05), Color(0.3, 0.45, 0.7), Vector3(1, 0.85, 1), 8, 4)
	g.box(Vector3(0.12, 0.025, 0.025), tc + Vector3(0.24, 0.84, 0.05), Color(0.3, 0.45, 0.7), false, Basis(Vector3.BACK, 0.4))
	g.cyl(0.13, 0.06, tc + Vector3(-0.35, 0.8, -0.1), Color(0.92, 0.9, 0.82), 0.16, 10)
	for k in 3:
		g.sphere(0.045, tc + Vector3(-0.38 + k * 0.05, 0.86, -0.12 + (k % 2) * 0.05), [Color(0.8, 0.2, 0.15), Color(0.5, 0.7, 0.2), Color(0.85, 0.3, 0.15)][k], Vector3.ONE, 6, 3)
	g.cyl(0.04, 0.09, tc + Vector3(0.4, 0.815, -0.2), Color(0.95, 0.85, 0.3), -1.0, 7)
	for ch in [[tc + Vector3(0, 0, -0.62), 0.0], [tc + Vector3(-0.85, 0, 0.05), PI * 0.5]]:
		var cb := Basis(Vector3.UP, ch[1])
		var cp: Vector3 = ch[0]
		g.box(Vector3(0.42, 0.04, 0.42), cp + Vector3(0, 0.45, 0), C_WOOD, false, cb)
		for lx in [-0.18, 0.18]:
			for lz in [-0.18, 0.18]:
				g.box(Vector3(0.035, 0.45, 0.035), cp + cb * Vector3(lx, 0.225, lz), C_WOOD_DK, false)
		g.box(Vector3(0.42, 0.5, 0.035), cp + cb * Vector3(0, 0.72, -0.19), C_WOOD, false, cb)
	# the pendant over the table (a lamp: HomeLights marks it for the WORLD lane's pools)
	g.box(Vector3(0.015, 0.5, 0.015), tc + Vector3(0, KCEIL - 0.25, 0), C_IRON, false)
	g.cyl(0.05, 0.22, tc + Vector3(0, KCEIL - 0.6, 0), Color(0.86, 0.5, 0.25), 0.2, 10)
	g.sphere(0.07, tc + Vector3(0, KCEIL - 0.72, 0), Color(1.0, 0.93, 0.66), Vector3.ONE, 8, 4)
	# the dresser on the west wall: cupboards below, open shelves of plates, mugs on hooks
	var dzr := Vector2(-11.5, -9.3)
	var dxw := ix.x
	g.box(Vector3(0.45, 0.9, dzr.y - dzr.x), Vector3(dxw + 0.225, 0.45, (dzr.x + dzr.y) * 0.5), C_DRESSER)
	g.box(Vector3(0.48, 0.04, dzr.y - dzr.x + 0.04), Vector3(dxw + 0.24, 0.92, (dzr.x + dzr.y) * 0.5), C_SCRUB.darkened(0.15), false)
	g.box(Vector3(0.03, 1.15, dzr.y - dzr.x), Vector3(dxw + 0.015, 1.5, (dzr.x + dzr.y) * 0.5), C_DRESSER.darkened(0.12), false)
	for sy in [1.3, 1.7, 2.05]:
		g.box(Vector3(0.26, 0.03, dzr.y - dzr.x), Vector3(dxw + 0.13, sy, (dzr.x + dzr.y) * 0.5), C_DRESSER, false)
	for k in 2:
		g.box(Vector3(0.008, 0.5, 0.42), Vector3(dxw + 0.454, 0.45, dzr.x + 0.55 + k * 1.1), C_DRESSER.lightened(0.1), false)
	for k in 7:
		var pz := dzr.x + 0.25 + k * 0.28
		g.cyl(0.12, 0.015, Vector3(dxw + 0.1, 1.44, pz), [Color(0.95, 0.95, 0.9), Color(0.35, 0.5, 0.75), Color(0.95, 0.95, 0.9), Color(0.85, 0.5, 0.3)][k % 4], -1.0, 10, "", Basis(Vector3.BACK, PI * 0.5 - 0.2))
		g.cyl(0.1, 0.015, Vector3(dxw + 0.1, 1.83, pz + 0.05), [Color(0.35, 0.5, 0.75), Color(0.95, 0.95, 0.9)][k % 2], -1.0, 10, "", Basis(Vector3.BACK, PI * 0.5 - 0.2))
	for k in 6:
		g.cyl(0.04, 0.08, Vector3(dxw + 0.2, 1.21, dzr.x + 0.3 + k * 0.32), [Color(0.85, 0.25, 0.2), Color(0.95, 0.8, 0.3), Color(0.3, 0.55, 0.4), Color(0.95, 0.95, 0.92), Color(0.4, 0.45, 0.75), Color(0.85, 0.5, 0.6)][k], -1.0, 7)
	# ("Home eye") HER THINGS WHERE THE LENS SEES THEM AT SECOND ONE (the hook and the bowls stood west of the door,
	# behind its open leaf: never in a frame). Her lead on a peg between the door and the window: red webbing, the
	# handle's loop over the peg, the clip hanging at the bottom.
	var lead_x := KDOOR.y + 0.45
	var lead_z := iz.y - 0.02
	var c_lead := Color(0.8, 0.2, 0.17)
	g.box(Vector3(0.13, 0.11, 0.016), Vector3(lead_x, 1.6, lead_z - 0.008), C_WOOD, false)
	g.box(Vector3(0.035, 0.035, 0.09), Vector3(lead_x, 1.56, lead_z - 0.05), C_BRASS, false)
	g.box(Vector3(0.11, 0.035, 0.014), Vector3(lead_x, 1.585, lead_z - 0.1), c_lead, false)
	for sxo in [-0.04, 0.04]:
		g.box(Vector3(0.035, 0.2, 0.014), Vector3(lead_x + sxo, 1.47, lead_z - 0.1), c_lead, false)
	g.box(Vector3(0.04, 0.6, 0.014), Vector3(lead_x, 1.08, lead_z - 0.1), c_lead, false)
	g.box(Vector3(0.045, 0.09, 0.035), Vector3(lead_x, 0.74, lead_z - 0.1), C_BRASS, false)
	# her bowls on a mat on the floor by her basket (left of her in the second-one frame): kibble in the red one,
	# water in the blue; a paw printed on the mat
	var bm := Vector3(10.33, 0.0, -7.62)
	g.box(Vector3(0.7, 0.012, 0.4), bm + Vector3(0, 0.027, 0), Color(0.3, 0.42, 0.58), false)
	_paw(bm + Vector3(0.0, 0.035, 0.14), 0.0, Color(0.85, 0.82, 0.72), 0.55)
	g.cyl(0.13, 0.07, bm + Vector3(0.17, 0.065, -0.03), Color(0.25, 0.45, 0.8), 0.15, 12)
	g.cyl(0.11, 0.005, bm + Vector3(0.17, 0.095, -0.03), Color(0.6, 0.78, 0.92), -1.0, 12)
	g.cyl(0.125, 0.07, bm + Vector3(-0.17, 0.065, -0.03), Color(0.85, 0.25, 0.22), 0.145, 12)
	for k in 7:
		g.sphere(0.024, bm + Vector3(-0.21 + (k % 4) * 0.028, 0.1 + (0.012 if k >= 4 else 0.0), -0.06 + (k % 3) * 0.03), Color(0.55, 0.36, 0.2), Vector3.ONE, 4, 2)
	g.sphere(0.022, bm + Vector3(0.05, 0.04, 0.12), Color(0.55, 0.36, 0.2), Vector3.ONE, 4, 2)       # one that got away
	# muddy paw prints in from the garden: off the mat, across the tiles to her basket
	for pp in [[Vector3(8.15, 0.0, -7.28), PI], [Vector3(8.38, 0.0, -7.56), PI * 0.82], [Vector3(8.6, 0.0, -7.4), PI * 0.62], [Vector3(8.82, 0.0, -7.68), PI * 0.55]]:
		_paw((pp[0] as Vector3) + Vector3(0, 0.025, 0), float(pp[1]), C_MUD, 1.0)
	# the mat at the door (coir, worn in the middle)
	g.box(Vector3(1.0, 0.014, 0.5), Vector3((KDOOR.x + KDOOR.y) * 0.5, 0.027, iz.y - 0.27), Color(0.62, 0.48, 0.3), false)
	g.box(Vector3(0.5, 0.004, 0.24), Vector3((KDOOR.x + KDOOR.y) * 0.5, 0.036, iz.y - 0.27), Color(0.52, 0.4, 0.25), false)
	_paw(Vector3((KDOOR.x + KDOOR.y) * 0.5 + 0.12, 0.039, iz.y - 0.35), PI, C_MUD, 1.0)
	g.default_group = gp

## ("Home eye") a paw print, toes toward local +z turned by yaw: a pad and four toes, flat on whatever it lies on.
func _paw(c: Vector3, yaw: float, col: Color, s: float) -> void:
	var b := Basis(Vector3.UP, yaw)
	g.cyl(0.034 * s, 0.003, c, col, -1.0, 8, "", b * Basis.from_scale(Vector3(1.15, 1, 0.9)))
	for k in 4:
		var a := -0.9 + k * 0.6
		g.cyl(0.014 * s, 0.003, c + b * Vector3(sin(a) * 0.046 * s, 0, (cos(a) * 0.046 + 0.008) * s), col, -1.0, 6)

## ("Home eye") a child's drawing of her on the fridge, held by a red magnet: a blue sky, green grass, a yellow
## sun, the ginger dog (body, head, an ear, four legs, a waving tail), a red heart. Faces +z (the room). No name.
func _drawing(c: Vector3) -> void:
	var f := Basis(Vector3.RIGHT, PI * 0.5)
	g.box(Vector3(0.32, 0.25, 0.006), c, Color(0.97, 0.96, 0.9), false)
	g.box(Vector3(0.3, 0.035, 0.004), c + Vector3(0, 0.1, 0.004), Color(0.45, 0.65, 0.9), false)
	g.box(Vector3(0.3, 0.045, 0.004), c + Vector3(0, -0.095, 0.004), Color(0.35, 0.68, 0.3), false)
	g.cyl(0.035, 0.004, c + Vector3(-0.11, 0.07, 0.006), Color(0.98, 0.82, 0.2), -1.0, 8, "", f)
	var dg := Color(0.88, 0.5, 0.2)
	g.box(Vector3(0.12, 0.06, 0.004), c + Vector3(0.02, -0.03, 0.007), dg, false)
	g.cyl(0.032, 0.004, c + Vector3(0.095, 0.0, 0.007), dg, -1.0, 8, "", f)
	g.box(Vector3(0.02, 0.045, 0.004), c + Vector3(0.105, -0.01, 0.009), Color(0.6, 0.3, 0.12), false, Basis(Vector3.BACK, 0.3))
	for lxo in [-0.03, 0.0, 0.04, 0.065]:
		g.box(Vector3(0.012, 0.04, 0.004), c + Vector3(lxo, -0.075, 0.007), dg, false)
	g.box(Vector3(0.012, 0.05, 0.004), c + Vector3(-0.055, 0.0, 0.007), dg, false, Basis(Vector3.BACK, 0.6))
	g.box(Vector3(0.025, 0.025, 0.004), c + Vector3(0.12, 0.075, 0.007), Color(0.9, 0.2, 0.25), false, Basis(Vector3.BACK, PI * 0.25))
	g.cyl(0.022, 0.016, c + Vector3(0, 0.115, 0.012), Color(0.85, 0.15, 0.15), -1.0, 8, "", f)

## Her basket: an oval of wicker, its front lip low where she steps in, a cushion, a tartan blanket with
## a chewed corner hanging over the lip, a chewed rubber bone. Not solid (she walks in and out).
func _basket() -> void:
	var gp := g.default_group
	g.default_group = "kitchen"
	var c := BASKET_AT
	var f := (BASKET_FACE - BASKET_AT).normalized()        # her nose's way
	var yaw := atan2(f.x, f.z)
	var b := Basis(Vector3.UP, yaw)                       # local +z = toward the door
	var A := 0.38                                         # half width (local x)
	var L := 0.52                                         # half length (local z)
	g.cyl(0.5, 0.05, c + Vector3(0, 0.03, 0), C_WICKER.darkened(0.2), -1.0, 14, "", b * Basis.from_scale(Vector3(A / 0.5, 1, L / 0.5)))
	var n := 18
	for k in n:
		var t := TAU * (k + 0.5) / n
		var lp := Vector3(sin(t) * A, 0, cos(t) * L)
		var front := cos(t) > 0.55                        # the lip toward the door
		var h := 0.12 if front else 0.26
		var tang := Vector3(cos(t) * A, 0, -sin(t) * L).normalized()
		var rb := b * Basis(Vector3.UP, atan2(tang.x, tang.z))
		g.box(Vector3(0.07, h, 0.2), c + b * lp + Vector3(0, h * 0.5, 0), C_WICKER.lightened(0.06 * (k % 2)), false, rb)
		g.box(Vector3(0.075, 0.03, 0.2), c + b * lp + Vector3(0, h - 0.04, 0), C_WICKER.darkened(0.15), false, rb)
	g.cyl(0.5, 0.07, c + Vector3(0, 0.09, 0), Color(0.55, 0.62, 0.72), -1.0, 14, "", b * Basis.from_scale(Vector3((A - 0.05) / 0.5, 1, (L - 0.06) / 0.5)))
	# the blanket: tartan (red, a green and a cream stripe each way), rucked, a chewed corner over the lip
	var bb := b * Basis(Vector3.UP, 0.25)
	g.box(Vector3(0.56, 0.025, 0.66), c + Vector3(0, 0.14, 0), C_TARTAN, false, bb)
	for k in 3:
		g.box(Vector3(0.56, 0.028, 0.035), c + Vector3(0, 0.141, 0) + bb * Vector3(0, 0, -0.22 + k * 0.22), [Color(0.2, 0.38, 0.26), Color(0.95, 0.88, 0.7), Color(0.2, 0.38, 0.26)][k], false, bb)
		g.box(Vector3(0.035, 0.029, 0.66), c + Vector3(0, 0.142, 0) + bb * Vector3(-0.18 + k * 0.18, 0, 0), [Color(0.2, 0.38, 0.26), Color(0.95, 0.88, 0.7), Color(0.2, 0.38, 0.26)][k], false, bb)
	g.box(Vector3(0.34, 0.02, 0.18), c + bb * Vector3(0.12, 0.17, 0.12), C_TARTAN.darkened(0.12), false, bb * Basis(Vector3.RIGHT, 0.25))   # a ruck
	var corner := c + b * Vector3(-0.2, 0.0, L - 0.02)
	g.box(Vector3(0.24, 0.02, 0.2), corner + Vector3(0, 0.08, 0), C_TARTAN, false, b * Basis(Vector3.RIGHT, -0.9))   # the corner over the lip
	for k in 4:
		g.box(Vector3(0.012, 0.06 + k * 0.012, 0.012), corner + b * Vector3(-0.08 + k * 0.05, 0.0, 0.1) + Vector3(0, 0.02, 0), Color(0.95, 0.88, 0.7), false, b * Basis(Vector3.RIGHT, 0.3 * (k % 2)))   # frayed threads
	# her chewed toy: a rubber bone, one knob bitten flat
	var tb := b * Basis(Vector3.UP, 1.1)
	var tp := c + b * Vector3(0.1, 0.18, -0.15)
	g.cyl(0.03, 0.22, tp, Color(0.45, 0.75, 0.9), -1.0, 6, "", tb * Basis(Vector3.RIGHT, PI * 0.5))
	g.sphere(0.05, tp + tb * Vector3(0.025, 0, 0.11), Color(0.45, 0.75, 0.9), Vector3.ONE, 6, 3)
	g.sphere(0.05, tp + tb * Vector3(-0.025, 0, 0.11), Color(0.45, 0.75, 0.9), Vector3.ONE, 6, 3)
	g.sphere(0.05, tp + tb * Vector3(0.0, 0, -0.11), Color(0.4, 0.68, 0.82), Vector3(1.4, 0.6, 1), 6, 3)
	g.default_group = gp

## Her yard (the story corner's, kept): the kennel, her outdoor bowl, the ball, the slipper, the lawn patch,
## the tree, the side path to the hole, the picket fence with its gap (now a gate, `_dog_gate`); added:
## stepping stones from the kitchen step to the gate.
func _yard_bits() -> void:
	g.box(Vector3(6.5 - CAT_WALL_X.y, 0.02, 5.5), Vector3((6.5 + CAT_WALL_X.y) * 0.5, 0.01, -9.25), Color(0.5, 0.49, 0.46), false, Basis(), "ground")
	var k := KENNEL
	g.box(Vector3(1.0, 0.75, 1.2), k + Vector3(0, 0.375, 0), Color(0.62, 0.45, 0.3))
	g.roof(1.0, 1.2, 0.45, k + Vector3(0, 0.75, 0), C_RED, Basis(Vector3.UP, PI * 0.5), 0.12)
	g.box(Vector3(0.05, 0.5, 0.42), k + Vector3(-0.51, 0.27, 0.1), Color(0.1, 0.08, 0.07), false)
	g.cyl(0.16, 0.07, BOWL + Vector3(0, 0.035, 0), Color(0.3, 0.45, 0.8), 0.13, 12)
	g.cyl(0.13, 0.005, BOWL + Vector3(0, 0.07, 0), Color(0.55, 0.7, 0.9), -1.0, 12)
	g.sphere(0.11, Vector3(10.6, 0.11, -1.6), Color(0.92, 0.2, 0.25), Vector3.ONE, 8, 5)
	g.box(Vector3(0.12, 0.07, 0.28), Vector3(8.0, 0.035, -2.0), Color(0.55, 0.65, 0.85), false, Basis(Vector3.UP, 0.7))
	g.cyl(1.9, 0.01, Vector3(9.4, 0.006, -3.2), Color(0.36, 0.55, 0.28), -1.0, 16, "ground")
	g.cyl(0.14, 2.2, Vector3(11.2, 1.1, 0.8), Color(0.4, 0.3, 0.22), 0.1, 7)
	g.sphere(1.3, Vector3(11.2, 2.9, 0.8), Color(0.3, 0.5, 0.27), Vector3(1, 0.85, 1), 8, 4)
	# stepping stones: the kitchen step to the gate (no two the same)
	var rng := RandomNumberGenerator.new()
	rng.seed = 23
	var z := -5.7
	while z < 2.2:
		var sx := 8.25 + sin(z * 0.6) * 0.18 + rng.randf_range(-0.05, 0.05)
		g.box(Vector3(rng.randf_range(0.42, 0.55), 0.03, rng.randf_range(0.36, 0.46)), Vector3(sx, 0.015, z), C_FLAG.lerp(C_STONE, rng.randf()), false, Basis(Vector3.UP, rng.randf_range(-0.3, 0.3)), "ground")
		z += 0.68
	# the front fence (low pickets) with the gate's gap (7.7 to 8.9), the east hedge
	g.default_group = "deco"
	for x in range(0, 33):
		var px := CAT_WALL_X.y + 0.1 + x * 0.24
		if (px > 7.7 and px < 8.9) or px > EAST - 0.1:
			continue
		g.box(Vector3(0.08, 0.7, 0.04), Vector3(px, 0.35, FRONT_WALL_Z + 0.1), C_FRAME, false)
	g.box(Vector3(7.7 - CAT_WALL_X.y, 0.06, 0.04), Vector3((7.7 + CAT_WALL_X.y) * 0.5, 0.55, FRONT_WALL_Z + 0.08), C_FRAME, false)
	g.box(Vector3(3.0, 0.06, 0.04), Vector3(10.4, 0.55, FRONT_WALL_Z + 0.08), C_FRAME, false)
	g.box(Vector3(0.1, 0.85, 0.1), Vector3(7.68, 0.42, FRONT_WALL_Z + 0.1), C_FRAME.darkened(0.08), false)
	g.box(Vector3(0.1, 0.85, 0.1), Vector3(8.92, 0.42, FRONT_WALL_Z + 0.1), C_FRAME.darkened(0.08), false)
	g.default_group = ""
	g.collide(Vector3(7.75 - CAT_WALL_X.y, 0.7, 0.1), Transform3D(Basis(), Vector3((7.75 + CAT_WALL_X.y) * 0.5, 0.35, FRONT_WALL_Z + 0.1)))
	g.collide(Vector3(3.1, 0.7, 0.1), Transform3D(Basis(), Vector3(10.45, 0.35, FRONT_WALL_Z + 0.1)))
	g.box(Vector3(0.8, 1.8, NORTH * -1.0 + FRONT_WALL_Z), Vector3(EAST + 0.4, 0.9, (NORTH + FRONT_WALL_Z) * 0.5), C_HEDGE)

## The gate in her front fence, swung open into the yard on its post at x 8.9 (its own small mesh: it
## moves in a gust, step 10 item 2). Not solid: it stands against the fence, out of her way.
func _dog_gate() -> void:
	gate_pivot = Node3D.new()
	gate_pivot.name = "DogGate"
	gate_pivot.position = Vector3(8.88, 0.0, FRONT_WALL_Z + 0.06)
	add_child(gate_pivot)
	var mi := StreetGeo.baked(func(gg: StreetGeo) -> void:
		for k in 5:
			gg.box(Vector3(0.08, 0.72, 0.035), Vector3(-0.12 - k * 0.24, 0.42, 0), C_FRAME, false)
			gg.box(Vector3(0.08, 0.06, 0.04), Vector3(-0.12 - k * 0.24, 0.8, 0), C_FRAME, false, Basis(Vector3.FORWARD, PI * 0.25))
		gg.box(Vector3(1.16, 0.07, 0.04), Vector3(-0.58, 0.25, -0.02), C_FRAME, false)
		gg.box(Vector3(1.16, 0.07, 0.04), Vector3(-0.58, 0.62, -0.02), C_FRAME, false)
		gg.box(Vector3(0.05, 0.05, 0.08), Vector3(-1.1, 0.5, 0.0), C_IRON, false))
	mi.name = "GateMesh"
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 20.0
	gate_pivot.add_child(mi)
	gate_pivot.rotation.y = -1.75             # open, into the yard, along the fence's inside

## The marker the STORY lane starts and ends the evening at (step 10): `HomeBasket` in the group
## "dog_basket", at the basket's middle, `face` the point she looks at (the open door).
func _basket_marker() -> void:
	basket = HomeBasket.new()
	basket.name = "DogBasket"
	basket.position = BASKET_AT
	basket.face_local = BASKET_FACE
	add_child(basket)

func _street() -> void:
	pass

func _opposite() -> void:
	pass

func _bounds() -> void:
	pass

func _far() -> void:
	pass
