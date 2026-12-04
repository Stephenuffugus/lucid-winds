extends Node3D
class_name StreetWorld
## The street block, built in code: about 60 by 40 metres at dog scale.
## North side: four house fronts with gardens, an alley with bins, the corner
## shop on a raised forecourt with a ramp. The road (a play street, closed at
## both ends with planters and bunting). South side: the drying green behind a
## low wall (bench, tree, puddle, washing line), a fence with a dog-sized gap
## into a yard, a row of garages. A parked van. Units metres; x east, z south.
## It also answers what the dog and the camera ask of a "room".

const L_PROP := 32            # loose things (oranges, ball, rubbish): the dog runs through and kicks them

const PAV := 0.12             # pavement, gardens, green: one step above the road
const ROAD_Z := 3.5           # road from -3.5 to 3.5
const KERB := 0.25            # bevel width
const X_MIN := -29.5
const X_MAX := 29.5
const Z_MIN := -20.0
const Z_MAX := 18.4
const HOUSE_X := [-28.5, -21.0, -13.5, -6.0, 1.5]
const HOUSE_FRONT := -12.0
const GARDEN_Z := -6.6        # garden walls and shop forecourt edge
const ALLEY := Rect2(1.5, -20.0, 3.5, 13.4)
const SHOP_X := Vector2(5.0, 22.0)
const SHOP_FRONT := -10.0
const RAMP_X := Vector2(5.0, 10.5)
const FORECOURT_Y := 0.52
const WALL_Z := 6.6           # low wall, yard fence, garages
const GREEN := Rect2(-28.6, 6.6, 26.6, 11.8)
const YARD := Rect2(-2.0, 6.6, 13.0, 11.8)
const FENCE_GAP_Z := Vector2(11.0, 11.6)
const FENCE_GAP_H := 0.5
const LOW_WALL_H := 0.6
const PATH_X := -15.4         # gravel path across the green
const BENCH := Vector3(-13.6, PAV, 11.0)
const BENCH_SEAT := 0.56
const TREE := Vector3(-11.4, PAV, 13.8)
const PUDDLE := Vector3(-15.4, PAV, 8.7)
const LINE_X := -25.5
const LINE_Z := Vector2(9.4, 16.6)
const LINE_H := 1.32
const CAT_SPOT := Vector3(-21.5, PAV + LOW_WALL_H, 6.6)
const BED := Rect2(-27.9, -11.3, 1.6, 4.2)       # flower bed in house 1's garden
const DOOR_AJAR := Vector3(-9.75, PAV, -12.0)    # house 3: the ROOM lane's room goes behind it
const CRATE := Vector3(11.1, FORECOURT_Y, -8.1)
const SHOP_DOOR := Vector3(16.5, FORECOURT_Y, -9.4)
const VAN := Rect2(-1.0, 1.35, 5.6, 2.0)
const START := Vector3(-8.0, PAV + 0.02, -5.0)

# the room interface the dog and the camera use
const TABLE_CENTER := Vector3(0, -100, 0)
const TABLE_SIZE := Vector3(0.1, 0.1, 0.1)
var table_top_mat := StandardMaterial3D.new()
var gap_mid := Vector3(0, -100, 0)
var gap_dir := Vector3(1, 0, 0)
var snag_posts: Array[Vector2] = []
var cover_rects: Array[Rect2] = []
var hide_rects := {}          # name -> Rect2: out of sight (paw prints fade fast)

const C_ROAD := Color(0.27, 0.28, 0.31)
const C_LINE := Color(0.9, 0.88, 0.8)
const C_PAV := Color(0.47, 0.46, 0.45)
const C_KERB := Color(0.62, 0.61, 0.58)
const C_GRASS := Color(0.3, 0.45, 0.22)
const C_GRASS2 := Color(0.27, 0.41, 0.2)
const C_HEDGE := Color(0.24, 0.44, 0.24)
const C_SOIL := Color(0.38, 0.27, 0.18)
const C_GRAVEL := Color(0.74, 0.69, 0.6)
const C_BRICK := Color(0.5, 0.29, 0.24)
const C_COPING := Color(0.83, 0.8, 0.74)
const C_WOOD := Color(0.6, 0.44, 0.29)
const C_WOOD_D := Color(0.42, 0.3, 0.2)
const C_GLASS := Color(0.3, 0.42, 0.55)
const C_FRAME := Color(0.95, 0.94, 0.9)
const C_SLATE := Color(0.36, 0.34, 0.4)
const C_TILE := Color(0.6, 0.3, 0.22)
const C_METAL := Color(0.3, 0.32, 0.34)
const C_FAR := Color(0.62, 0.66, 0.72)
const HOUSE_COLS := [Color(0.72, 0.4, 0.32), Color(0.82, 0.74, 0.56), Color(0.5, 0.62, 0.5), Color(0.5, 0.6, 0.74)]
const DOOR_COLS := [Color(0.75, 0.2, 0.2), Color(0.2, 0.35, 0.68), Color(0.92, 0.7, 0.18), Color(0.2, 0.5, 0.36)]

var g: StreetGeo
var baked: Array[MeshInstance3D] = []
var marker: Node3D
var gates := {}               # house index -> Node3D (open gates swing)
var nav := AStar3D.new()
var nav_pts := {}             # name -> id

func _ready() -> void:
	table_top_mat.albedo_color = Color(1, 1, 1, 1)
	g = StreetGeo.new(self)
	_ground()
	_north()
	_alley()
	_shop()
	_south()
	_street_things()
	_bounds()
	_horizon()
	baked = g.finish()
	hide_rects = {
		"alley": Rect2(ALLEY.position.x, ALLEY.position.y, ALLEY.size.x, ALLEY.size.y - 0.8),
		"bench": Rect2(BENCH.x - 0.32, BENCH.z - 0.85, 0.64, 1.7),
		"yard": YARD,
	}
	cover_rects.append(hide_rects["bench"])
	_nav()

# ---------------------------------------------------------------- ground
func _ground() -> void:
	# the land beyond the block, under everything: nothing is ever seen from below
	g.ground(-140, 140, -140, 140, -0.02, Color(0.46, 0.54, 0.4), 0.5)
	g.ground(-140, 140, -ROAD_Z, ROAD_Z, 0.0, C_ROAD)
	for sgn in [-1.0, 1.0]:
		var zin: float = sgn * (ROAD_Z + KERB)
		var zout: float = sgn * 6.5
		g.ground(-140, 140, minf(zin, zout), maxf(zin, zout), PAV, C_PAV)
		# bevelled kerb: the dog trots up it, an orange rolls down it
		g.slope(Vector3(0, PAV, zin), Vector3(0, 0.0, sgn * ROAD_Z), 280.0, C_KERB, 0.2)
		# a drain grate now and then
		for x in [-18.0, 6.0, 22.0]:
			g.box(Vector3(0.6, 0.01, 0.3), Vector3(x, 0.005, sgn * (ROAD_Z - 0.22)), Color(0.18, 0.18, 0.2), false, Basis(), "ground")
	# centre line, dashed
	for i in range(-14, 14):
		g.box(Vector3(1.6, 0.01, 0.12), Vector3(i * 3.0 + 1.5, 0.005, 0), C_LINE, false, Basis(), "ground")
	# the play-street marking: a big painted hopscotch in the road
	for i in 6:
		var hx := -8.0 + i * 0.62
		g.box(Vector3(0.55, 0.008, 0.55), Vector3(hx, 0.006, -1.6 + (0.32 if i % 2 == 0 else -0.32) * (1 if i in [2, 4] else 0)), Color(0.95, 0.9, 0.55), false, Basis(), "ground")

# ---------------------------------------------------------------- north side
func _north() -> void:
	# gardens and their low walls; four terraced house fronts
	for h in 4:
		var x0: float = HOUSE_X[h]
		var x1: float = HOUSE_X[h + 1]
		var xm := (x0 + x1) * 0.5
		g.ground(x0, x1, HOUSE_FRONT, GARDEN_Z, PAV + 0.005, C_GRASS if h % 2 == 0 else C_GRASS2)
		# garden path from the gate to the door
		g.box(Vector3(1.1, 0.02, GARDEN_Z - HOUSE_FRONT), Vector3(xm, PAV + 0.012, (HOUSE_FRONT + GARDEN_Z) * 0.5), C_PAV.darkened(0.08), false, Basis(), "ground")
		# front wall with a gate gap
		for seg in [[x0, xm - 0.55], [xm + 0.55, x1]]:
			_low_wall(seg[0], seg[1], GARDEN_Z, 0.5)
		for gp in [xm - 0.62, xm + 0.62]:
			g.box(Vector3(0.24, 0.7, 0.24), Vector3(gp, PAV + 0.35, GARDEN_Z), C_BRICK.darkened(0.1))
			g.sphere(0.1, Vector3(gp, PAV + 0.75, GARDEN_Z), C_COPING, Vector3.ONE, 6, 3)
		# side walls between gardens
		if h > 0:
			g.box(Vector3(0.2, 0.5, GARDEN_Z - HOUSE_FRONT - 0.2), Vector3(x0, PAV + 0.25, (HOUSE_FRONT + GARDEN_Z) * 0.5), C_BRICK)
		_house(h, x0, x1)
		_gate(h, xm, h == 0 or h == 2)
	# the west garden wall, tall: the end of the block
	g.box(Vector3(0.3, 1.6, GARDEN_Z - HOUSE_FRONT), Vector3(HOUSE_X[0] - 0.15, PAV + 0.8, (HOUSE_FRONT + GARDEN_Z) * 0.5), C_BRICK)
	# house 1's flower bed (the dig): soil, a brick edge, flowers
	g.box(Vector3(BED.size.x, 0.1, BED.size.y), Vector3(BED.get_center().x, PAV + 0.03, BED.get_center().y), C_SOIL, false, Basis(), "ground")
	for e in [[Vector3(BED.size.x + 0.1, 0.12, 0.08), Vector3(BED.get_center().x, PAV + 0.06, BED.position.y)],
			[Vector3(BED.size.x + 0.1, 0.12, 0.08), Vector3(BED.get_center().x, PAV + 0.06, BED.end.y)],
			[Vector3(0.08, 0.12, BED.size.y), Vector3(BED.end.x, PAV + 0.06, BED.get_center().y)]]:
		g.box(e[0], e[1], C_BRICK, false)
	# the door left ajar (house 3) and its marker
	_ajar_door()

func _low_wall(xa: float, xb: float, z: float, h: float) -> void:
	if xb - xa < 0.05:
		return
	g.box(Vector3(xb - xa, h, 0.22), Vector3((xa + xb) * 0.5, PAV + h * 0.5, z), C_BRICK)
	g.box(Vector3(xb - xa + 0.04, 0.06, 0.3), Vector3((xa + xb) * 0.5, PAV + h + 0.03, z), C_COPING, false)

func _house(h: int, x0: float, x1: float) -> void:
	var w := x1 - x0
	var xm := (x0 + x1) * 0.5
	var d := 8.0
	var hh := 6.0
	var col: Color = HOUSE_COLS[h]
	var zc := HOUSE_FRONT - d * 0.5
	if h == 2:
		# house 3: the front wall leaves a doorway open; the hall behind is dark
		var dw := 1.0
		g.box(Vector3(w, hh, d - 0.3), Vector3(xm, PAV + hh * 0.5, zc - 0.15), col)
		g.box(Vector3(w * 0.5 - dw * 0.5, hh, 0.3), Vector3(x0 + (w * 0.5 - dw * 0.5) * 0.5, PAV + hh * 0.5, HOUSE_FRONT - 0.15), col)
		g.box(Vector3(w * 0.5 - dw * 0.5, hh, 0.3), Vector3(x1 - (w * 0.5 - dw * 0.5) * 0.5, PAV + hh * 0.5, HOUSE_FRONT - 0.15), col)
		g.box(Vector3(dw, hh - 2.15, 0.3), Vector3(xm, PAV + 2.15 + (hh - 2.15) * 0.5, HOUSE_FRONT - 0.15), col)
		g.box(Vector3(dw, 2.15, 0.02), Vector3(xm, PAV + 1.07, HOUSE_FRONT - 0.31), Color(0.12, 0.1, 0.09), false)
	else:
		g.box(Vector3(w, hh, d), Vector3(xm, PAV + hh * 0.5, zc), col)
		# the front door, a step, a knocker
		g.box(Vector3(1.0, 2.1, 0.08), Vector3(xm, PAV + 1.07, HOUSE_FRONT + 0.04), DOOR_COLS[h], false)
		g.sphere(0.05, Vector3(xm + 0.32, PAV + 1.05, HOUSE_FRONT + 0.1), Color(0.9, 0.76, 0.3))
	# door frame and step
	g.box(Vector3(1.24, 0.12, 0.12), Vector3(xm, PAV + 2.2, HOUSE_FRONT + 0.06), C_FRAME, false)
	g.box(Vector3(1.3, 0.1, 0.4), Vector3(xm, PAV + 0.05, HOUSE_FRONT + 0.2), C_COPING, false)
	# windows: a bay on the ground floor, two above
	var wx := xm - 2.1 if h % 2 == 0 else xm + 2.1
	_window(Vector3(wx, PAV + 1.5, HOUSE_FRONT), 1.6, 1.3)
	_window(Vector3(xm - 1.9, PAV + 4.2, HOUSE_FRONT), 1.1, 1.2)
	_window(Vector3(xm + 1.9, PAV + 4.2, HOUSE_FRONT), 1.1, 1.2)
	# a band of trim, the roof, a chimney
	g.box(Vector3(w, 0.16, 0.12), Vector3(xm, PAV + hh - 0.1, HOUSE_FRONT + 0.06), C_FRAME, false)
	g.roof(w, d, 2.6, Vector3(xm, PAV + hh, zc), C_SLATE if h % 2 == 0 else C_TILE, Basis(), 0.25)
	g.box(Vector3(0.7, 1.4, 0.6), Vector3(x0 + 0.6, PAV + hh + 2.2, zc + 1.0), C_BRICK)
	g.cyl(0.12, 0.4, Vector3(x0 + 0.5, PAV + hh + 3.1, zc + 1.0), Color(0.7, 0.4, 0.3), -1.0, 8)

func _window(c: Vector3, w: float, h: float) -> void:
	g.box(Vector3(w + 0.2, h + 0.2, 0.06), c + Vector3(0, 0, 0.03), C_FRAME, false)
	g.box(Vector3(w, h, 0.08), c + Vector3(0, 0, 0.05), C_GLASS, false)
	g.box(Vector3(0.06, h, 0.1), c + Vector3(0, 0, 0.06), C_FRAME, false)
	g.box(Vector3(w + 0.3, 0.08, 0.2), c + Vector3(0, -h * 0.5 - 0.1, 0.1), C_COPING, false)

func _gate(h: int, xm: float, open: bool) -> void:
	var pivot := Node3D.new()
	pivot.position = Vector3(xm - 0.5, PAV, GARDEN_Z)
	add_child(pivot)
	var gate := StreetGeo.baked(func(b: StreetGeo):
		for i in 5:
			b.box(Vector3(0.08, 0.62, 0.04), Vector3(0.1 + i * 0.2, 0.36, 0), Color(0.9, 0.88, 0.82), false)
		b.box(Vector3(1.0, 0.08, 0.05), Vector3(0.5, 0.2, 0), Color(0.9, 0.88, 0.82), false)
		b.box(Vector3(1.0, 0.08, 0.05), Vector3(0.5, 0.55, 0), Color(0.9, 0.88, 0.82), false))
	pivot.add_child(gate)
	if open:
		pivot.rotation.y = deg_to_rad(80)       # swung into the garden
	else:
		g.collide(Vector3(1.0, 0.7, 0.1), Transform3D(Basis(), Vector3(xm, PAV + 0.35, GARDEN_Z)))
	gates[h] = pivot

func _ajar_door() -> void:
	var p := DOOR_AJAR
	# the hall: an invisible wall a little way in (the ROOM lane's room comes later)
	g.collide(Vector3(1.0, 2.2, 0.2), Transform3D(Basis(), p + Vector3(0, 1.1, -0.9)))
	g.box(Vector3(1.0, 0.02, 0.9), p + Vector3(0, 0.0, -0.45), Color(0.5, 0.34, 0.24), false, Basis(), "ground")
	var hinge := Node3D.new()
	hinge.position = p + Vector3(0.5, 0, -0.32)
	hinge.rotation.y = deg_to_rad(-55)
	add_child(hinge)
	var door := StreetGeo.baked(func(b: StreetGeo):
		b.box(Vector3(0.96, 2.08, 0.06), Vector3(-0.48, 1.04, 0), DOOR_COLS[2], false)
		b.sphere(0.05, Vector3(-0.85, 1.0, 0.06), Color(0.9, 0.76, 0.3)))
	hinge.add_child(door)
	g.collide(Vector3(0.96, 2.08, 0.06), Transform3D(Basis(Vector3.UP, deg_to_rad(-55)), hinge.position + Basis(Vector3.UP, deg_to_rad(-55)) * Vector3(-0.48, 1.04, 0)))
	# the marker: a glowing paw on the mat, bobbing (game/street/world.gd _process)
	var mat_m := Mk.mat(Color(1.0, 0.8, 0.35), 0.5, 1.4, true)
	marker = Node3D.new()
	marker.position = p + Vector3(0, 0.02, 0.55)
	add_child(marker)
	var mat_mesh := StreetGeo.baked(func(b: StreetGeo):
		b.box(Vector3(0.9, 0.02, 0.55), Vector3.ZERO, Color(0.55, 0.32, 0.22), false))
	marker.add_child(mat_mesh)
	var pads := MeshInstance3D.new()
	pads.mesh = _paw_mesh(true)
	pads.material_override = mat_m
	pads.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	pads.position = Vector3(0, 0.02, 0)
	marker.add_child(pads)
	var hover := Node3D.new()
	hover.name = "Hover"
	hover.position = Vector3(0, 1.0, 0)
	marker.add_child(hover)
	var hp := MeshInstance3D.new()
	hp.mesh = _paw_mesh(false)
	hp.material_override = mat_m
	hp.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	hover.add_child(hp)

func _paw_shapes(b: StreetGeo, flat: bool) -> void:
	if flat:
		b.sphere(0.1, Vector3(0, 0, 0.06), Color.WHITE, Vector3(1.2, 0.2, 1.0), 10, 4)
		for t in [Vector2(-0.12, -0.08), Vector2(-0.045, -0.15), Vector2(0.045, -0.15), Vector2(0.12, -0.08)]:
			b.sphere(0.045, Vector3(t.x, 0, t.y), Color.WHITE, Vector3(1, 0.25, 1.2), 8, 3)
	else:
		b.sphere(0.11, Vector3.ZERO, Color.WHITE, Vector3(1.2, 1.0, 0.3), 10, 4)
		for t in [Vector2(-0.13, 0.1), Vector2(-0.05, 0.17), Vector2(0.05, 0.17), Vector2(0.13, 0.1)]:
			b.sphere(0.045, Vector3(t.x, t.y, 0), Color.WHITE, Vector3(1, 1.2, 0.3), 8, 3)

## A paw shape (pad + four toes) as one mesh: flat on the ground, or standing up.
func _paw_mesh(flat: bool) -> ArrayMesh:
	var mi := StreetGeo.baked(func(b: StreetGeo): _paw_shapes(b, flat))
	var m: ArrayMesh = mi.mesh
	mi.free()
	return m

func _process(_dt: float) -> void:
	if marker:
		var t := Time.get_ticks_msec() * 0.001
		var hv: Node3D = marker.get_node("Hover")
		hv.position.y = 0.95 + sin(t * 2.2) * 0.08
		hv.rotation.y = sin(t * 0.9) * 0.6

# ---------------------------------------------------------------- the alley
func _alley() -> void:
	var a := ALLEY
	g.ground(a.position.x, a.end.x, a.position.y, GARDEN_Z, PAV + 0.004, Color(0.4, 0.38, 0.37))
	# the back of the shop on the alley side: a back door with a step, a pipe, a barred window
	var sx := SHOP_X.x + 0.01
	g.box(Vector3(0.06, 2.1, 1.0), Vector3(sx, PAV + 1.05, -16.0), Color(0.35, 0.4, 0.45), false)
	g.box(Vector3(0.5, 0.12, 1.2), Vector3(sx - 0.25, PAV + 0.06, -16.0), C_COPING, false)
	g.box(Vector3(0.06, 0.9, 1.2), Vector3(sx, PAV + 1.9, -12.5), C_GLASS, false)
	for i in 4:
		g.box(Vector3(0.08, 0.9, 0.03), Vector3(sx - 0.02, PAV + 1.9, -12.95 + i * 0.3), C_METAL, false)
	g.cyl(0.06, 4.4, Vector3(sx - 0.08, PAV + 2.2, -18.8), C_METAL, -1.0, 6)
	g.box(Vector3(0.05, 0.6, 1.8), Vector3(sx, PAV + 0.3, -13.6), Color(0.3, 0.3, 0.32), false)
	# the end wall, tall, with a drainpipe and a puddle of shade
	g.box(Vector3(a.size.x, 2.6, 0.3), Vector3(a.get_center().x, PAV + 1.3, a.position.y + 0.15), C_BRICK.darkened(0.15))
	g.cyl(0.06, 5.5, Vector3(a.position.x + 0.15, PAV + 2.75, -15.0), C_METAL, -1.0, 6)
	# a gutter down the middle
	g.box(Vector3(0.25, 0.01, a.size.y - 0.4), Vector3(a.get_center().x, PAV + 0.01, a.get_center().y), Color(0.4, 0.4, 0.42), false, Basis(), "ground")
	# flattened boxes leaning on the wall, a crate: the alley reads as the back of the shop
	g.box(Vector3(0.05, 0.9, 0.8), Vector3(a.end.x - 0.1, PAV + 0.45, -17.5), Color(0.72, 0.58, 0.4), false, Basis(Vector3.FORWARD, 0.15))
	g.box(Vector3(0.5, 0.35, 0.4), Vector3(a.end.x - 0.35, PAV + 0.175, -18.8), C_WOOD)

# ---------------------------------------------------------------- the corner shop
func _shop() -> void:
	var x0 := SHOP_X.x
	var x1 := SHOP_X.y
	var h := 4.4
	var zc := (SHOP_FRONT + Z_MIN) * 0.5
	g.box(Vector3(x1 - x0, h, SHOP_FRONT - Z_MIN), Vector3((x0 + x1) * 0.5, PAV + h * 0.5, zc), Color(0.88, 0.84, 0.76))
	# shop front: green fascia, big windows, door; the parapet
	var front_c := Color(0.2, 0.46, 0.38)
	g.box(Vector3(x1 - RAMP_X.y + 0.1, 0.9, 0.2), Vector3((RAMP_X.y + x1) * 0.5, PAV + 3.3, SHOP_FRONT + 0.1), front_c, false)
	# the sign: painted fruit on the fascia, no words
	var fx := RAMP_X.y + 1.5
	for i in 5:
		var fc: Color = [Color(0.98, 0.58, 0.12), Color(0.86, 0.18, 0.18), Color(0.56, 0.78, 0.22), Color(0.98, 0.84, 0.2), Color(0.98, 0.58, 0.12)][i]
		g.sphere(0.28, Vector3(fx + i * 2.2, PAV + 3.3, SHOP_FRONT + 0.22), fc, Vector3(1, 1, 0.3), 10, 5)
	for wx in [Vector2(RAMP_X.y + 0.8, 15.6), Vector2(17.6, x1 - 0.5)]:
		var w: float = wx.y - wx.x
		g.box(Vector3(w, 1.9, 0.08), Vector3((wx.x + wx.y) * 0.5, FORECOURT_Y + 1.45, SHOP_FRONT + 0.05), Color(0.45, 0.6, 0.66), false)
		g.box(Vector3(w + 0.16, 0.12, 0.16), Vector3((wx.x + wx.y) * 0.5, FORECOURT_Y + 0.45, SHOP_FRONT + 0.08), front_c, false)
		g.box(Vector3(w + 0.16, 0.5, 0.1), Vector3((wx.x + wx.y) * 0.5, FORECOURT_Y + 0.25, SHOP_FRONT + 0.05), front_c, false)
	g.box(Vector3(1.1, 2.2, 0.06), Vector3(SHOP_DOOR.x, FORECOURT_Y + 1.1, SHOP_FRONT + 0.03), Color(0.36, 0.52, 0.56), false)
	g.box(Vector3(1.3, 0.12, 0.14), Vector3(SHOP_DOOR.x, FORECOURT_Y + 2.26, SHOP_FRONT + 0.07), front_c, false)
	g.box(Vector3(x1 - x0 + 0.2, 0.5, 0.3), Vector3((x0 + x1) * 0.5, PAV + h + 0.25, SHOP_FRONT + 0.05), Color(0.8, 0.76, 0.68))
	# a striped awning over the forecourt (high: nothing walks into it)
	var n := int((x1 - RAMP_X.y) / 0.5)
	for i in n:
		var ax := RAMP_X.y + 0.25 + i * 0.5
		var rot := Basis(Vector3.RIGHT, deg_to_rad(-22))
		g.box(Vector3(0.5, 0.04, 1.6), Vector3(ax, PAV + 2.75, SHOP_FRONT + 0.72), Color(0.95, 0.92, 0.84) if i % 2 == 0 else front_c, false, rot)
	# the side window on the corner (x1)
	g.box(Vector3(0.08, 1.6, 3.0), Vector3(x1 + 0.04, PAV + 1.6, -13.5), Color(0.45, 0.6, 0.66), false)
	# the forecourt, raised, and the ramp down to the west (the oranges roll down it)
	g.ground(RAMP_X.y, x1, SHOP_FRONT, GARDEN_Z, FORECOURT_Y, Color(0.74, 0.7, 0.64), 0.6)
	g.slope(Vector3(RAMP_X.y, FORECOURT_Y, (SHOP_FRONT + GARDEN_Z) * 0.5), Vector3(RAMP_X.x, PAV, (SHOP_FRONT + GARDEN_Z) * 0.5), GARDEN_Z - SHOP_FRONT, Color(0.7, 0.66, 0.6), 0.6)
	# the forecourt's front edge: a kerb line so the step reads
	g.box(Vector3(x1 - RAMP_X.y, 0.06, 0.16), Vector3((RAMP_X.y + x1) * 0.5, FORECOURT_Y - 0.03, GARDEN_Z - 0.08), C_KERB, false)
	# a handrail along the ramp's road side
	for px in [RAMP_X.x + 0.2, (RAMP_X.x + RAMP_X.y) * 0.5, RAMP_X.y - 0.2]:
		var py: float = PAV + (FORECOURT_Y - PAV) * (px - RAMP_X.x) / (RAMP_X.y - RAMP_X.x)
		g.cyl(0.04, 0.9, Vector3(px, py + 0.45, GARDEN_Z - 0.12), C_METAL, -1.0, 6)
	var rail_a := Vector3(RAMP_X.x + 0.2, PAV + 0.9, GARDEN_Z - 0.12)
	var rail_b := Vector3(RAMP_X.y - 0.2, FORECOURT_Y + 0.9, GARDEN_Z - 0.12)
	var rd := rail_b - rail_a
	g.box(Vector3(rd.length(), 0.05, 0.05), (rail_a + rail_b) * 0.5, C_METAL, false, Basis(Vector3.BACK, atan2(rd.y, rd.x)))
	g.collide(Vector3(RAMP_X.y - RAMP_X.x, 1.0, 0.1), Transform3D(Basis(), Vector3((RAMP_X.x + RAMP_X.y) * 0.5, PAV + 0.5 + 0.2, GARDEN_Z - 0.12)), L_PROP)
	# the crate stand (the crates themselves are a reactor) and two still crates
	g.box(Vector3(1.5, 0.08, 0.7), Vector3(CRATE.x + 0.55, FORECOURT_Y + 0.36, CRATE.z), C_WOOD_D)
	for lx in [-0.15, 1.25]:
		g.box(Vector3(0.08, 0.36, 0.6), Vector3(CRATE.x + lx, FORECOURT_Y + 0.18, CRATE.z), C_WOOD_D)
	_crate_still(Vector3(CRATE.x + 0.95, FORECOURT_Y + 0.4, CRATE.z), Color(0.55, 0.78, 0.25))
	_crate_still(Vector3(CRATE.x + 2.3, FORECOURT_Y, CRATE.z - 0.3), Color(0.95, 0.85, 0.25))
	# a newspaper board and a bin for the shop
	g.box(Vector3(0.6, 0.9, 0.05), Vector3(13.6, FORECOURT_Y + 0.45, -7.4), Color(0.95, 0.95, 0.92), true, Basis(Vector3.RIGHT, 0.2))

func _crate_still(p: Vector3, fruit: Color) -> void:
	g.box(Vector3(0.62, 0.32, 0.45), p + Vector3(0, 0.16, 0), C_WOOD)
	for i in 6:
		g.sphere(0.07, p + Vector3(-0.2 + (i % 3) * 0.2, 0.33, -0.1 + (i / 3) * 0.2), fruit, Vector3.ONE, 8, 4)

# ---------------------------------------------------------------- south side
func _south() -> void:
	# the drying green
	g.ground(GREEN.position.x, GREEN.end.x, GREEN.position.y, GREEN.end.y, PAV + 0.004, C_GRASS)
	g.box(Vector3(1.2, 0.02, GREEN.size.y - 0.3), Vector3(PATH_X, PAV + 0.012, GREEN.get_center().y + 0.15), C_GRAVEL, false, Basis(), "ground")
	g.box(Vector3(12.0, 0.02, 1.2), Vector3(PATH_X - 6.0, PAV + 0.012, 15.6), C_GRAVEL, false, Basis(), "ground")
	# the low wall along the pavement, with an opening for the path; the cat sits on it
	_low_wall_s(GREEN.position.x, PATH_X - 0.8)
	_low_wall_s(PATH_X + 0.8, GREEN.end.x)
	# hedges at the west and south: the edge of the block
	g.box(Vector3(0.9, 1.7, GREEN.size.y), Vector3(GREEN.position.x - 0.45, PAV + 0.85, GREEN.get_center().y), C_HEDGE)
	g.box(Vector3(GREEN.size.x + 0.9, 1.7, 0.9), Vector3(GREEN.get_center().x - 0.45, PAV + 0.85, GREEN.end.y + 0.45), C_HEDGE)
	for i in 14:
		g.sphere(0.6, Vector3(GREEN.position.x + 1.0 + i * 1.9, PAV + 1.6, GREEN.end.y + 0.45), C_HEDGE.lightened(0.05), Vector3(1.2, 0.6, 0.9), 6, 3)
	# the bench, facing the path (under it is a hiding place)
	var b := BENCH
	g.box(Vector3(0.5, 0.06, 1.7), Vector3(b.x, BENCH_SEAT, b.z), C_WOOD, true, Basis(), "build", Mk.L_CAM_SKIP)
	g.box(Vector3(0.06, 0.45, 1.7), Vector3(b.x + 0.25, BENCH_SEAT + 0.3, b.z), C_WOOD, true, Basis(), "build", Mk.L_CAM_SKIP)
	for lz in [-0.8, 0.8]:
		g.box(Vector3(0.5, BENCH_SEAT - PAV, 0.06), Vector3(b.x, PAV + (BENCH_SEAT - PAV) * 0.5, b.z + lz), C_METAL, true, Basis(), "build", Mk.L_CAM_SKIP)
	# the tree beside the bench
	var t := TREE
	g.cyl(0.22, 3.2, t + Vector3(0, 1.6, 0), Color(0.42, 0.3, 0.22), 0.16, 8)
	g.collide(Vector3(0.44, 3.0, 0.44), Transform3D(Basis(), t + Vector3(0, 1.5, 0)))
	for c in [[Vector3(0, 3.8, 0), 1.9], [Vector3(-0.9, 3.3, 0.6), 1.3], [Vector3(0.8, 3.4, -0.6), 1.4], [Vector3(0.2, 4.6, 0.3), 1.2]]:
		g.sphere(c[1], t + c[0], Color(0.3, 0.52, 0.28), Vector3(1, 0.85, 1), 8, 4)
	# washing line posts (the line and the washing are a reactor)
	for lz in [LINE_Z.x, LINE_Z.y]:
		g.box(Vector3(0.12, LINE_H + 0.1, 0.12), Vector3(LINE_X, PAV + (LINE_H + 0.1) * 0.5, lz), C_WOOD_D)
		g.box(Vector3(0.12, 0.08, 0.6), Vector3(LINE_X, PAV + LINE_H + 0.06, lz), C_WOOD_D, false)
	# a few flowers along the low wall's inner side
	for i in 9:
		var fx := GREEN.position.x + 1.5 + i * 1.3
		if absf(fx - PATH_X) < 1.4:
			continue
		g.cyl(0.015, 0.3, Vector3(fx, PAV + 0.15, WALL_Z + 0.45), Color(0.3, 0.5, 0.25), -1.0, 4)
		g.sphere(0.07, Vector3(fx, PAV + 0.32, WALL_Z + 0.45), [Color(0.95, 0.5, 0.6), Color(0.98, 0.85, 0.3), Color(0.7, 0.55, 0.95)][i % 3], Vector3.ONE, 6, 3)
	_yard()
	_garages()

func _low_wall_s(xa: float, xb: float) -> void:
	var h := LOW_WALL_H
	g.box(Vector3(xb - xa, h, 0.3), Vector3((xa + xb) * 0.5, PAV + h * 0.5, WALL_Z), C_BRICK)
	g.box(Vector3(xb - xa + 0.04, 0.06, 0.38), Vector3((xa + xb) * 0.5, PAV + h + 0.03, WALL_Z), C_COPING, false)

func _fence(a: Vector2, b: Vector2, h: float, gap := Vector2(-1, -1), gap_h := 0.0) -> void:
	# a board fence from a to b (x/z), straight along x or z; an optional gap
	var along_x := absf(b.x - a.x) > absf(b.y - a.y)
	var L := a.distance_to(b)
	var n := int(L / 0.24)
	for i in n:
		var k := (i + 0.5) / n
		var p := a.lerp(b, k)
		var s := p.y if not along_x else p.x
		var bh := h + (0.06 if i % 2 == 0 else 0.0)
		var y0 := 0.0
		if gap.x >= 0.0 and s > gap.x and s < gap.y:
			y0 = gap_h
		var sz := Vector3(0.22, bh - y0, 0.03) if along_x else Vector3(0.03, bh - y0, 0.22)
		g.box(sz, Vector3(p.x, PAV + y0 + (bh - y0) * 0.5, p.y), C_WOOD if i % 3 != 1 else C_WOOD.darkened(0.08), false)
	# rails
	for ry in [0.3, h - 0.25]:
		var c := (a + b) * 0.5
		var off := 0.03
		var sz2 := Vector3(L, 0.08, 0.04) if along_x else Vector3(0.04, 0.08, L)
		if gap.x >= 0.0 and ry < gap_h:
			# the low rail is broken at the gap
			var ga := gap.x
			var gb := gap.y
			var s0 := a.x if along_x else a.y
			var s1 := b.x if along_x else b.y
			for seg in [Vector2(minf(s0, s1), ga), Vector2(gb, maxf(s0, s1))]:
				var mid: float = (seg.x + seg.y) * 0.5
				var ln: float = seg.y - seg.x
				var pos := Vector3(mid, PAV + ry, c.y + off) if along_x else Vector3(c.x + off, PAV + ry, mid)
				g.box(Vector3(ln, 0.08, 0.04) if along_x else Vector3(0.04, 0.08, ln), pos, C_WOOD_D, false)
			continue
		g.box(sz2, Vector3(c.x + (0.0 if along_x else off), PAV + ry, c.y + (off if along_x else 0.0)), C_WOOD_D, false)
	# collision
	if gap.x < 0.0:
		g.collide(Vector3(L, h, 0.12) if along_x else Vector3(0.12, h, L), Transform3D(Basis(), Vector3((a.x + b.x) * 0.5, PAV + h * 0.5, (a.y + b.y) * 0.5)))
	else:
		var s0 := a.y
		var s1 := b.y
		for seg in [Vector2(minf(s0, s1), gap.x), Vector2(gap.y, maxf(s0, s1))]:
			g.collide(Vector3(0.12, h, seg.y - seg.x), Transform3D(Basis(), Vector3(a.x, PAV + h * 0.5, (seg.x + seg.y) * 0.5)))
		g.collide(Vector3(0.12, h - gap_h, gap.y - gap.x), Transform3D(Basis(), Vector3(a.x, PAV + gap_h + (h - gap_h) * 0.5, (gap.x + gap.y) * 0.5)))

func _yard() -> void:
	var y := YARD
	g.ground(y.position.x, y.end.x, y.position.y, y.end.y, PAV + 0.004, Color(0.56, 0.5, 0.42))
	# fence on the green's side, with the dog-sized gap (a missing board bottom)
	_fence(Vector2(y.position.x, y.position.y), Vector2(y.position.x, y.end.y), 1.3, FENCE_GAP_Z, FENCE_GAP_H)
	# a paw-dent threshold under the gap, so the gap reads from across the green
	g.box(Vector3(0.7, 0.012, 0.7), Vector3(y.position.x - 0.35, PAV + 0.014, (FENCE_GAP_Z.x + FENCE_GAP_Z.y) * 0.5), Color(0.62, 0.5, 0.36), false, Basis(), "ground")
	_fence(Vector2(y.position.x, y.position.y), Vector2(y.end.x, y.position.y), 1.5)
	_fence(Vector2(y.end.x, y.position.y), Vector2(y.end.x, y.end.y), 1.5)
	_fence(Vector2(y.position.x, y.end.y), Vector2(y.end.x, y.end.y), 1.5)
	# a shed, an old tyre, a pallet, a wheelbarrow: a yard nobody tidies
	var sx := y.end.x - 2.6
	g.box(Vector3(3.2, 2.2, 2.6), Vector3(sx, PAV + 1.1, y.end.y - 1.6), Color(0.48, 0.58, 0.5))
	g.roof(3.2, 2.6, 0.7, Vector3(sx, PAV + 2.2, y.end.y - 1.6), Color(0.3, 0.3, 0.32), Basis(), 0.2)
	g.box(Vector3(0.9, 1.8, 0.05), Vector3(sx - 0.6, PAV + 0.9, y.end.y - 2.92), C_WOOD_D, false)
	g.cyl(0.32, 0.18, Vector3(y.position.x + 3.0, PAV + 0.09, y.end.y - 2.0), Color(0.15, 0.15, 0.16), 0.32, 12)
	g.box(Vector3(1.2, 0.14, 0.8), Vector3(y.position.x + 5.5, PAV + 0.07, y.position.y + 2.5), C_WOOD, true)
	g.box(Vector3(0.7, 0.3, 0.5), Vector3(y.position.x + 2.0, PAV + 0.45, y.position.y + 4.0), Color(0.3, 0.45, 0.6), true)

func _garages() -> void:
	var x0 := YARD.end.x + 0.1
	var x1 := 28.6
	var d := 6.0
	g.box(Vector3(x1 - x0, 2.6, d), Vector3((x0 + x1) * 0.5, PAV + 1.3, WALL_Z + 0.2 + d * 0.5), Color(0.78, 0.76, 0.7))
	g.box(Vector3(x1 - x0 + 0.2, 0.15, d + 0.2), Vector3((x0 + x1) * 0.5, PAV + 2.67, WALL_Z + 0.2 + d * 0.5), C_SLATE, false)
	var n := 4
	for i in n:
		var gx := x0 + (x1 - x0) * (i + 0.5) / n
		g.box(Vector3(2.4, 2.0, 0.06), Vector3(gx, PAV + 1.0, WALL_Z + 0.17), [Color(0.3, 0.45, 0.65), Color(0.7, 0.3, 0.25), Color(0.35, 0.55, 0.4), Color(0.85, 0.75, 0.4)][i], false)
		for k in 5:
			g.box(Vector3(2.4, 0.03, 0.03), Vector3(gx, PAV + 0.3 + k * 0.38, WALL_Z + 0.14), Color(0, 0, 0, 1).lerp(Color(0.5, 0.5, 0.5), 0.6), false)
	# hedge at the east end of the south side
	g.box(Vector3(0.9, 1.7, 12.0), Vector3(x1 + 0.45, PAV + 0.85, WALL_Z + 6.0), C_HEDGE)

# ---------------------------------------------------------------- street furniture
func _street_things() -> void:
	# lamp posts in pairs across the road, with bunting between them: a play street
	for lx in [-20.0, -4.0, 12.0]:
		for sz in [-6.1, 6.1]:
			g.cyl(0.07, 4.2, Vector3(lx, PAV + 2.1, sz), Color(0.2, 0.22, 0.24), 0.05, 6)
			g.box(Vector3(0.18, 0.2, 0.5), Vector3(lx, PAV + 4.25, sz + (0.3 if sz < 0 else -0.3)), Color(0.2, 0.22, 0.24), false)
			g.collide(Vector3(0.16, 3.0, 0.16), Transform3D(Basis(), Vector3(lx, PAV + 1.5, sz)))
		var cols := [Color(0.9, 0.3, 0.3), Color(0.98, 0.8, 0.25), Color(0.3, 0.6, 0.9), Color(0.4, 0.75, 0.4), Color(0.95, 0.55, 0.75)]
		var nf := 18
		for i in nf:
			var k := (i + 0.5) / nf
			var z := lerpf(-6.1, 6.1, k)
			var sag := 0.9 * 4.0 * k * (1.0 - k)
			var y := PAV + 4.05 - sag
			g.cyl(0.2, 0.02, Vector3(lx, y - 0.14, z), cols[i % cols.size()], -1.0, 3, "build", Basis(Vector3.RIGHT, PI * 0.5) * Basis(Vector3.UP, PI * 0.5))
		for i in 12:
			var k0 := i / 12.0
			var k1 := (i + 1) / 12.0
			var pa := Vector3(lx, PAV + 4.05 - 0.9 * 4.0 * k0 * (1.0 - k0), lerpf(-6.1, 6.1, k0))
			var pb := Vector3(lx, PAV + 4.05 - 0.9 * 4.0 * k1 * (1.0 - k1), lerpf(-6.1, 6.1, k1))
			var dd := pb - pa
			g.box(Vector3(0.015, 0.015, dd.length()), (pa + pb) * 0.5, Color(0.25, 0.25, 0.25), false, Basis(Vector3.RIGHT, -atan2(dd.y, dd.z)))
	# a postbox on the corner, a phone pole
	g.cyl(0.26, 1.3, Vector3(24.5, PAV + 0.65, -7.6), Color(0.8, 0.12, 0.12), -1.0, 12)
	g.sphere(0.26, Vector3(24.5, PAV + 1.3, -7.6), Color(0.8, 0.12, 0.12), Vector3(1, 0.5, 1))
	g.collide(Vector3(0.5, 1.3, 0.5), Transform3D(Basis(), Vector3(24.5, PAV + 0.65, -7.6)))
	g.ground(SHOP_X.y, X_MAX + 0.5, Z_MIN, GARDEN_Z, PAV + 0.003, C_PAV.darkened(0.05))
	# the parked van
	var v := VAN
	var vc := Vector3(v.get_center().x, 0, v.get_center().y)
	g.box(Vector3(v.size.x - 1.2, 1.9, v.size.y), vc + Vector3(-0.6, 0.35 + 0.95, 0), Color(0.93, 0.93, 0.9))
	g.box(Vector3(1.2, 1.3, v.size.y), vc + Vector3(v.size.x * 0.5 - 0.6, 0.35 + 0.65, 0), Color(0.93, 0.93, 0.9))
	g.box(Vector3(0.05, 0.6, v.size.y - 0.3), vc + Vector3(v.size.x * 0.5 - 0.62, 0.35 + 1.5, 0), C_GLASS, false, Basis(Vector3.BACK, -0.5))
	g.box(Vector3(v.size.x - 0.2, 0.25, v.size.y + 0.02), vc + Vector3(0, 0.35 + 0.75, 0), Color(0.25, 0.45, 0.78), false)
	g.box(Vector3(0.9, 0.5, v.size.y + 0.02), vc + Vector3(v.size.x * 0.5 - 0.65, 0.35 + 1.05, 0), C_GLASS, false)
	g.collide(Vector3(v.size.x, 2.25, v.size.y), Transform3D(Basis(), vc + Vector3(0, 1.12, 0)))
	for wx in [-1.8, 1.9]:
		for wz in [-1.0, 1.0]:
			g.cyl(0.36, 0.25, vc + Vector3(wx, 0.36, wz * (v.size.y * 0.5 - 0.1)), Color(0.12, 0.12, 0.13), -1.0, 12, "build", Basis(Vector3.RIGHT, PI * 0.5))
	# the closed road ends: planters, a striped barrier, an invisible wall
	for ex in [X_MIN, X_MAX]:
		for i in 6:
			var pz := -5.6 + i * 2.24
			g.box(Vector3(0.9, 0.6, 0.9), Vector3(ex, (PAV if absf(pz) > ROAD_Z else 0.0) + 0.3, pz), Color(0.55, 0.5, 0.46), false)
			g.sphere(0.55, Vector3(ex, (PAV if absf(pz) > ROAD_Z else 0.0) + 0.85, pz), C_HEDGE.lightened(0.1), Vector3(1, 0.75, 1), 6, 3)
		for i in 7:
			g.box(Vector3(0.08, 0.16, 1.0), Vector3(ex + (0.6 if ex > 0 else -0.6), 1.0, -3.0 + i * 1.0), Color(0.9, 0.2, 0.2) if i % 2 == 0 else Color(0.96, 0.96, 0.94), false)
		for bz in [-3.4, 3.4]:
			g.box(Vector3(0.1, 1.1, 0.1), Vector3(ex + (0.6 if ex > 0 else -0.6), 0.55, bz), Color(0.9, 0.9, 0.88), false)

func _bounds() -> void:
	# invisible walls round the whole block: the dog cannot leave or fall off
	var h := 6.0
	g.collide(Vector3(0.4, h, Z_MAX - Z_MIN + 4), Transform3D(Basis(), Vector3(X_MIN - 0.2, h * 0.5, (Z_MIN + Z_MAX) * 0.5)))
	g.collide(Vector3(0.4, h, Z_MAX - Z_MIN + 4), Transform3D(Basis(), Vector3(X_MAX + 0.2, h * 0.5, (Z_MIN + Z_MAX) * 0.5)))
	g.collide(Vector3(X_MAX - X_MIN + 4, h, 0.4), Transform3D(Basis(), Vector3(0, h * 0.5, Z_MIN - 0.2)))
	g.collide(Vector3(X_MAX - X_MIN + 4, h, 0.4), Transform3D(Basis(), Vector3(0, h * 0.5, Z_MAX + 0.6)))
	# the hedge on the corner (east, north side)
	g.box(Vector3(0.9, 1.7, GARDEN_Z - Z_MIN), Vector3(X_MAX + 0.4, PAV + 0.85, (Z_MIN + GARDEN_Z) * 0.5), C_HEDGE)
	g.box(Vector3(X_MAX - SHOP_X.y, 1.7, 0.9), Vector3((X_MAX + SHOP_X.y) * 0.5, PAV + 0.85, Z_MIN + 0.45), C_HEDGE)

# ---------------------------------------------------------------- the horizon
func _horizon() -> void:
	# roofs and trees beyond the block on every side, so the horizon is never empty
	# (their own mesh group: no shadows, big cells)
	g.default_group = "far"
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	var rows := [
		[Vector2(-60, -30), Vector2(60, -30), 0.0],     # the next street north (backs)
		[Vector2(-60, 27), Vector2(60, 27), 0.0],       # south
	]
	for r in rows:
		var a: Vector2 = r[0]
		var b: Vector2 = r[1]
		var x := a.x
		while x < b.x:
			var w := rng.randf_range(6.0, 9.0)
			var hh := rng.randf_range(5.5, 8.0)
			var c: Color = C_FAR.lerp(HOUSE_COLS[rng.randi() % 4], 0.35)
			g.box(Vector3(w - 0.2, hh, 7.0), Vector3(x + w * 0.5, hh * 0.5, a.y), c, false)
			g.roof(w - 0.2, 7.0, 2.4, Vector3(x + w * 0.5, hh, a.y), C_SLATE.lerp(C_FAR, 0.3), Basis(), 0.2)
			if rng.randf() < 0.5:
				_far_tree(Vector3(x + w, 0, a.y + (6.0 if a.y > 0 else -6.0)) , rng)
			x += w
	# the road continues east and west between more houses
	for sgn in [-1.0, 1.0]:
		for side in [-1.0, 1.0]:
			var x: float = sgn * 33.0
			for i in 6:
				var w := rng.randf_range(6.5, 8.5)
				var hh := rng.randf_range(5.5, 7.5)
				var cx: float = x + sgn * w * 0.5
				var c: Color = C_FAR.lerp(HOUSE_COLS[rng.randi() % 4], 0.45)
				g.box(Vector3(w - 0.2, hh, 8.0), Vector3(cx, hh * 0.5, side * 12.0), c, false)
				g.roof(w - 0.2, 8.0, 2.5, Vector3(cx, hh, side * 12.0), C_SLATE.lerp(C_FAR, 0.3), Basis(), 0.2)
				x += sgn * w
			for i in 4:
				_far_tree(Vector3(sgn * (36.0 + i * 9.0), 0, side * 7.5), rng)
	# tall trees behind the houses and over the garages
	for p in [Vector3(-24, 0, -23), Vector3(-8, 0, -24), Vector3(9, 0, -23), Vector3(27, 0, -24), Vector3(-20, 0, 22), Vector3(4, 0, 22), Vector3(20, 0, 21), Vector3(33, 0, -18), Vector3(-34, 0, 16)]:
		_far_tree(p, rng, 1.4)
	# a far hill and a church spire make a skyline
	g.sphere(60.0, Vector3(-40, -42, -110), Color(0.5, 0.6, 0.5).lerp(C_FAR, 0.5), Vector3(2.2, 1.0, 0.6), 16, 8)
	g.sphere(55.0, Vector3(70, -40, 100), Color(0.5, 0.6, 0.5).lerp(C_FAR, 0.5), Vector3(2.0, 1.0, 0.6), 16, 8)
	g.box(Vector3(4, 14, 4), Vector3(18, 7, -52), C_FAR.darkened(0.05), false)
	g.cyl(2.8, 10.0, Vector3(18, 19, -52), C_SLATE.lerp(C_FAR, 0.4), 0.05, 4, "far", Basis(Vector3.UP, PI * 0.25))
	g.default_group = "build"

func _far_tree(p: Vector3, rng: RandomNumberGenerator, s := 1.0) -> void:
	var h := rng.randf_range(3.5, 5.5) * s
	g.cyl(0.25 * s, h, p + Vector3(0, h * 0.5, 0), Color(0.4, 0.32, 0.25), 0.18 * s, 6)
	g.sphere(rng.randf_range(2.0, 2.8) * s, p + Vector3(0, h + 1.2 * s, 0), Color(0.32, 0.5, 0.3).lerp(C_FAR, 0.2), Vector3(1, 0.9, 1), 7, 4)

# ---------------------------------------------------------------- people's paths
const NAV_PTS := {
	"Nw": Vector2(-27.0, -5.1), "N1": Vector2(-24.75, -5.1), "N2": Vector2(-17.25, -5.1), "N3": Vector2(-9.75, -5.1),
	"N4": Vector2(-2.25, -5.1), "Nal": Vector2(3.25, -5.1), "Nsh": Vector2(16.5, -5.1), "Ne": Vector2(26.0, -5.1),
	"G1": Vector2(-24.75, -9.0), "G3": Vector2(-9.75, -9.0), "Sd": Vector2(16.5, -8.9),
	"Sw": Vector2(-27.0, 5.1), "Sg": Vector2(-15.4, 5.1), "S0": Vector2(-4.0, 5.1), "S1": Vector2(7.0, 5.1),
	"S2": Vector2(18.0, 5.1), "Se": Vector2(26.0, 5.1),
	"Gi": Vector2(-15.4, 7.6), "Gb": Vector2(-14.6, 11.0), "Gs": Vector2(-15.4, 15.6), "Gw": Vector2(-23.5, 15.6),
	"Gl": Vector2(-23.8, 9.2),
}
const NAV_EDGES := [
	["Nw", "N1"], ["N1", "N2"], ["N2", "N3"], ["N3", "N4"], ["N4", "Nal"], ["Nal", "Nsh"], ["Nsh", "Ne"],
	["N1", "G1"], ["N3", "G3"], ["Nsh", "Sd"],
	["Sw", "Sg"], ["Sg", "S0"], ["S0", "S1"], ["S1", "S2"], ["S2", "Se"],
	["Nw", "Sw"], ["N3", "Sg"], ["N4", "S0"], ["Nsh", "S2"], ["Ne", "Se"],
	["Sg", "Gi"], ["Gi", "Gb"], ["Gb", "Gs"], ["Gs", "Gw"], ["Gw", "Gl"], ["Gl", "Gi"],
]

func _nav() -> void:
	var i := 0
	for k in NAV_PTS:
		var p: Vector2 = NAV_PTS[k]
		nav.add_point(i, Vector3(p.x, 0, p.y))
		nav_pts[k] = i
		i += 1
	for e in NAV_EDGES:
		nav.connect_points(nav_pts[e[0]], nav_pts[e[1]])

func nav_point(name: String) -> Vector3:
	var p: Vector2 = NAV_PTS[name]
	return Vector3(p.x, ground_y(p.x, p.y), p.y)

## A path for a person, from a to b, along the pavements and paths.
func path(a: Vector3, b: Vector3) -> PackedVector3Array:
	var ia := nav.get_closest_point(Vector3(a.x, 0, a.z))
	var ib := nav.get_closest_point(Vector3(b.x, 0, b.z))
	var pts := nav.get_point_path(ia, ib)
	var out := PackedVector3Array()
	for p in pts:
		out.append(Vector3(p.x, ground_y(p.x, p.z), p.z))
	return out

## Ground height for people (they walk without physics).
func ground_y(x: float, z: float) -> float:
	var az := absf(z)
	if az < ROAD_Z:
		return 0.0
	if az < ROAD_Z + KERB:
		return PAV * (az - ROAD_Z) / KERB
	if z > SHOP_FRONT and z < GARDEN_Z:
		if x >= RAMP_X.y and x <= SHOP_X.y:
			return FORECOURT_Y
		if x >= RAMP_X.x and x < RAMP_X.y:
			return PAV + (FORECOURT_Y - PAV) * (x - RAMP_X.x) / (RAMP_X.y - RAMP_X.x)
	return PAV

# ---------------------------------------------------------------- what the dog asks
func in_cover(p: Vector3) -> bool:
	for r in cover_rects:
		if r.has_point(Vector2(p.x, p.z)) and p.y < 0.4:
			return true
	return false

func on_bed(_p: Vector3) -> bool:
	return false

## Which part of the block a point is in (for tests and for hiding).
func room_of(p: Vector3) -> String:
	var q := Vector2(p.x, p.z)
	for k in hide_rects:
		if (hide_rects[k] as Rect2).has_point(q):
			return k
	if GREEN.has_point(q):
		return "green"
	if absf(p.z) < ROAD_Z:
		return "road"
	if p.z < GARDEN_Z and p.x < HOUSE_X[4]:
		return "garden"
	if p.z < GARDEN_Z and p.x > SHOP_X.x and p.x < SHOP_X.y:
		return "shop"
	return "pavement"

## Out of sight: the alley, under the bench, the yard behind the fence gap.
func hidden(p: Vector3) -> bool:
	var q := Vector2(p.x, p.z)
	for k in hide_rects:
		if (hide_rects[k] as Rect2).has_point(q):
			if k == "bench" and p.y > 0.4:
				continue
			return true
	return false
