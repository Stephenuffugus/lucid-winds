class_name HomeWorld
extends Node3D
## HOME: the dog's own corner of the town (NEIGHBOURHOOD-ONE.md, part 2), laid
## by hand. One closed section: a play street west to east, the cobbled back
## lane behind the north houses, the green with the squirrel's big tree at the
## west end, the railway viaduct across the east end with the ARCH at the
## street and the GAP at the lane (the town's funnels). The STORY lane's corner
## (the old lady's cottage and gardens, the side passage, the cat's wall, the
## dog's yard) sits in it as it stands (HomeCorner); its numbers are HOME's.
## Coordinates: the corner's own. x east, z south, metres; gardens and
## pavements at 0, the road 0.12 lower. TownMain hangs this node under the
## town's north section, turned so that HOME's east is the town's south.
## Where the book's measures and the corner differ, the corner wins: the plots
## north of the street are 14.6 m deep (the book: 29), the street 9.6 m
## (the book: 11), the section about 77 by 41 m (the book: 95 by 56).
## Every closing line is a wall 2 m or more, a house, or the viaduct: nothing
## a dog can hop (0.52 m) or jump (1.1 m) onto from inside.

const V0 := 52.8                       # the viaduct's west face (the east end of HOME)
const WEST := -24.0                    # the churchyard wall's inner face
const LANE := Vector2(-16.2, -12.0)    # the back lane, z (its north wall beyond)
const PAVE_N := Vector2(2.6, 5.2)      # the north pavement (the corner's front walls stand on its back edge)
const ROAD := Vector2(5.2, 10.2)
const PAVE_S := Vector2(10.2, 12.4)
const FRONT_S := 18.0                  # the south houses' front walls
const BACK_S := 24.0                   # their backs: the closing line
const STREET_W := -17.0                # the planters close the road here
const ROAD_Y := -0.12
const HOUSE_Z := Vector2(-9.0, -3.5)   # the north houses (as the cottage)
const POSTMAN := Vector2(12.8, 22.8)
const QUIET := Vector2(22.8, 32.8)
const YARD := Vector2(32.8, V0)
const GARDENER := Vector2(-17.0, 4.0)
const CHILD := Vector2(4.0, 18.0)
const SMALL := Vector2(18.0, 36.0)
const BAKER := Vector2(36.0, V0)
const TREE := Vector3(-20.0, 0.0, -9.5)        # the squirrel's big tree, leaning over the lane's west end
const BENCH := Vector3(-19.5, 0.0, -2.0)        # on the green, facing the tree
const LAMP := Vector3(17.0, 0.0, 4.75)          # the lamp in the middle of the street (north pavement)
const POSTBOX := Vector3(37.2, 0.0, 10.75)      # the red postbox by the baker's
const DRAIN := Vector3(9.0, ROAD_Y, 9.75)       # the drain, a puddle beside it
const KERB_W := 0.25

## The spots of the book (2.2), where they are and how big: the tests, the views and the map read these.
const SPOTS := {
	"street": Rect2(STREET_W, PAVE_N.x, V0 - STREET_W, PAVE_S.y - PAVE_N.x),
	"green": Rect2(WEST, LANE.x, STREET_W - WEST + 8.6, BACK_S - LANE.x),
	"lane": Rect2(STREET_W, LANE.x, V0 - STREET_W, LANE.y - LANE.x),
	"corner": Rect2(-8.4, -12.0, 21.2, 14.6),
	"postman": Rect2(POSTMAN.x, -12.0, POSTMAN.y - POSTMAN.x, 14.6),
	"quiet": Rect2(QUIET.x, -12.0, QUIET.y - QUIET.x, 14.6),
	"lockup": Rect2(YARD.x, -12.0, YARD.y - YARD.x, 14.6),
	"gardener": Rect2(GARDENER.x, PAVE_S.y, GARDENER.y - GARDENER.x, FRONT_S - PAVE_S.y),
	"child": Rect2(CHILD.x, PAVE_S.y, CHILD.y - CHILD.x, FRONT_S - PAVE_S.y),
	"small": Rect2(SMALL.x, PAVE_S.y, SMALL.y - SMALL.x, FRONT_S - PAVE_S.y),
	"baker": Rect2(BAKER.x, PAVE_S.y, BAKER.y - BAKER.x, FRONT_S - PAVE_S.y),
}

const C_GRASS := Color(0.33, 0.5, 0.25)
const C_GRASS_D := Color(0.29, 0.45, 0.22)
const C_PAV := Color(0.5, 0.49, 0.47)
const C_KERB := Color(0.64, 0.63, 0.6)
const C_ROAD := Color(0.3, 0.31, 0.33)
const C_COBBLE := Color(0.44, 0.42, 0.4)
const C_BRICK := Color(0.55, 0.32, 0.25)
const C_BRICK2 := Color(0.6, 0.38, 0.3)
const C_COPING := Color(0.75, 0.72, 0.66)
const C_STONE := Color(0.66, 0.63, 0.58)
const C_FRAME := Color(0.95, 0.94, 0.9)
const C_GLASS := Color(0.28, 0.38, 0.5)
const C_WOOD := Color(0.6, 0.44, 0.29)
const C_WOOD_D := Color(0.42, 0.3, 0.2)
const C_METAL := Color(0.25, 0.27, 0.29)
const C_BRASS := Color(0.85, 0.68, 0.28)
const C_IRON := Color(0.12, 0.12, 0.13)
const C_SLATE := Color(0.36, 0.34, 0.4)
const C_TILE := Color(0.62, 0.3, 0.22)
const C_HEDGE := Color(0.24, 0.42, 0.22)
const C_LEAF := Color(0.27, 0.48, 0.24)
const C_SOIL := Color(0.38, 0.27, 0.18)
const C_EARTH := Color(0.4, 0.31, 0.21)
const C_RED := Color(0.8, 0.16, 0.14)
const WALLS := [Color(0.86, 0.62, 0.52), Color(0.72, 0.78, 0.62), Color(0.88, 0.8, 0.6), Color(0.62, 0.7, 0.8), Color(0.84, 0.66, 0.72), Color(0.92, 0.84, 0.7)]
const DOORS := [Color(0.2, 0.35, 0.68), Color(0.75, 0.2, 0.2), Color(0.2, 0.5, 0.36), Color(0.55, 0.3, 0.55), Color(0.15, 0.15, 0.18), Color(0.85, 0.62, 0.2)]
const FLOWERS := [Color(0.92, 0.3, 0.4), Color(0.97, 0.85, 0.3), Color(0.62, 0.45, 0.88), Color(0.97, 0.97, 0.92), Color(0.98, 0.55, 0.3)]
const SEG := ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abfgcd"]

var g: TownGeo
var corner: HomeCorner
var meshes: Array = []           # baked spot meshes
var spot_meshes := {}            # spot -> [MeshInstance3D]
var mm: Array = []               # MultiMeshInstance3D repeats
var tris := 0
var build_ms := 0.0
var hide_rects := {}             # hiding places (prints fade fast, nobody follows in)
var cue_board: Node3D
var chimneys: Array = []         # chimney pots' tops (HomeLife's smoke)
var windows: Array = []          # [x, y, zf, face, w, h, spot] every window's glass (HomeLights)
var doors: Array = []            # [x, zf, face, y0, spot] every front door (its porch lantern)
var lights: HomeLights           # lamps (group "lamp") and lit windows by part of day (step 10)
var life: HomeLife               # the wind and the idle life (step 10)
var road: HomeRoad               # ("Home eye" item 3) the road's things at her eye height, ONE mesh for the street

func _ready() -> void:
	var t0 := Time.get_ticks_usec()
	var c0 := TownStream.cpu_ns()
	var rings0 := StreetGeo.cyl_rings
	StreetGeo.cyl_rings = 0          # (step 10) HOME's cylinders without the rings nobody sees (StreetGeo)
	var floor0 := StreetGeo.floor_y
	StreetGeo.floor_y = 0.03         # and no undersides of what stands on the ground
	corner = HomeCorner.new()
	corner.name = "Corner"
	add_child(corner)
	g = HomeGeo.new(self)
	_ground()
	_street()
	_green()
	_lane()
	_north_houses()
	_yard()
	_south_fronts()
	_baker()
	_ring()
	_three_spots()
	_qflush()
	road = HomeRoad.new()
	add_child(road)
	for k in HomePlaces.PADS:
		var pp: Vector3 = HomePlaces.PERCHES.crow[k]
		g.collide(Vector3(0.3, 0.1, 0.3), Transform3D(Basis(), pp - Vector3(0, 0.05, 0)), L_PERCH)
	var fin: Array[MeshInstance3D] = []
	for mi in g.finish():
		# (step 10, "Home fits") the far ring round HOME was ONE mesh, drawn whole in every view, the half
		# behind the lens too: cut in FAR_PIECE_M pieces so the frustum leaves out what is behind
		# and a spot's small things ("_fine": no side over 1.5 m) in FINE_PIECE_M pieces, so their draw distance
		# (FINE_FAR) is judged from near each of them, not from the middle of a 24 m piece
		var mn := str(mi.name)
		if mn == "Baked_far":
			fin.append_array(HomeGeo.resplit(mi, FAR_PIECE_M, 150))
		elif mn.contains("_fine"):
			fin.append_array(HomeGeo.resplit(mi, FINE_PIECE_M, 120))
		else:
			fin.append(mi)
	for mi in fin:
		var nm := str(mi.name).replace("Baked_", "")
		var grp := nm.split("_")[0] + ("_fine" if nm.contains("_fine") else "")
		if nm == "ground" or nm.begins_with("far"):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if nm.contains("_ns"):
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF     # "_ns": no shadow, always drawn
		if grp.ends_with("_fine"):
			# a spot's small things: no sun shadow, not drawn past 36 m (the walls and houses are the screens)
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visibility_range_end = HomeGeo.FINE_FAR
		if grp == "street_fine":
			# (step 10, item 4) the road's chalk and leaves thin out near the lens (it looks down on them from a
			# metre: a chalk box under it was a flat pink panel across the frame)
			mi.material_override = _near_fade_mat(mi.material_override)
		mi.name = "Home_" + nm
		meshes.append(mi)
		var spot := nm.split("_")[0]
		if not spot_meshes.has(spot):
			spot_meshes[spot] = []
		spot_meshes[spot].append(mi)
		for si in mi.mesh.get_surface_count():
			tris += (mi.mesh.surface_get_arrays(si)[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
	StreetGeo.cyl_rings = rings0
	StreetGeo.floor_y = floor0
	_repeats()
	hide_rects = {
		"lane": Rect2(STREET_W, LANE.x, V0 - STREET_W, LANE.y - LANE.x),
		"lockup": Rect2(YARD.x, -12.0, YARD.y - YARD.x, 6.0),
		"passage": Rect2(2.0, -9.0, 2.5, 4.6),
		"back": Rect2(-7.6, -12.0, 11.6, 3.0),
		"grass": Rect2(WEST + 0.3, LANE.x + 0.6, 1.9, BACK_S - LANE.x - 1.2),     # the long grass by the churchyard wall
		"hgrass": Rect2(-10.05, LANE.y + 0.35, 1.6, PAVE_N.x - LANE.y - 0.9),     # and at the foot of the corner's hedge
	}
	for n in meshes + mm:
		var nm := str(n.name)
		if nm.begins_with("Home_lane_fine") or nm.begins_with("Home_lane_cobbles"):
			var box: AABB = (n as GeometryInstance3D).get_aabb()
			lane_low.append([n, box.position.x < LANE_HIDE_X.x])
	life = HomeLife.new()
	life.setup(self)
	add_child(life)
	lights = HomeLights.new()
	lights.home = self
	add_child(lights)
	build_ms = (Time.get_ticks_usec() - t0) / 1000.0
	build_cpu_ms = (TownStream.cpu_ns() - c0) / 1000000.0      # the main thread's own clock (the box's load is not in it)

var build_cpu_ms := 0.0
const FAR_PIECE_M := 30.0
const FINE_PIECE_M := 8.0

## HER KITCHEN'S PORTALS (step 10, the budget): with the camera inside her kitchen, only what can be seen
## through its door or its window is drawn. Her basket at evening with the passers-by was 74 / 62,645: the
## old lady's whole corner (about 25,000 with its shadow), the green and the street drawn behind the walls.
## Every few frames each drawn thing of HOME (the corner's meshes but the kitchen's own, the spots, the
## repeats, the reactions, the idle life, the lit windows, anyone walking) is tested against the planes from
## the camera through the door's and the window's edges; what is outside both is hidden, and shown again
## the moment it is in sight or the camera leaves the kitchen. (The lane's floor keeps its own rule.)
const KITCHEN_IN := Rect2(6.6, -11.9, 5.3, 5.3)
var _kc_t := 0
var _kc_list: Array = []          # [node, its box in HOME's coordinates, moves] for every drawn thing a cull may leave out
var _kc_built := -1000
var _cull_hidden := {}            # node -> "vis" (not drawn) or "main" (its shadow only: a caster)
var _cull_eye := Vector3(INF, 0, 0)
var _cull_inside := false
var cull_ms := 0.0                # the last pass's cost (the rule home_occlude reads it)
var cull_hidden_n := 0
var cull_list_ms := 0.0

## The list, made again every few seconds (people and things come and go): each thing's box is worked out once,
## in HOME's own coordinates; only what moves (people, anything on a rigid body) is measured again each pass.
func _cull_list() -> Array:
	if _kc_t - _kc_built < 240 and not _kc_list.is_empty():
		return _kc_list
	_kc_built = _kc_t
	var tl := Time.get_ticks_usec()
	_kc_list.clear()
	var low := {}
	for e in lane_low:
		low[e[0]] = true
	var inv := global_transform.affine_inverse()
	# (people are not in it: the cast's people show and hide their own builds by distance, so a cull that
	# hid one could show the wrong build again; they are a fifth of a view at most)
	var roots: Array = [self]
	for r in roots:
		for g in (r as Node).find_children("*", "GeometryInstance3D", true, false):
			if low.has(g) or str(g.name) == "GateMesh":
				continue
			if g.get_parent() is HomeBasket:
				continue
			# the lights and the idle life show and hide themselves by the part of the day: not ours to touch
			if (lights and lights.is_ancestor_of(g)) or (life and life.is_ancestor_of(g)):
				continue
			var gi := g as GeometryInstance3D
			var moves := false
			var cast := false
			var p := gi.get_parent()
			while p != null and p != self:
				var sc: Script = p.get_script()
				if sc != null and sc.resource_path.begins_with("res://cast/"):
					cast = true
					break
				if p is RigidBody3D or p is CharacterBody3D:
					moves = true          # a bin she knocks about: measured again each pass
				p = p.get_parent()
			if cast:
				continue
			var box: AABB = inv * (gi.global_transform * gi.get_aabb())
			if box.size.x > 30.0 or box.size.z > 30.0:
				continue          # never wholly behind anything
			_kc_list.append([gi, box.grow(0.05), moves])
	cull_list_ms = (Time.get_ticks_usec() - tl) / 1000.0
	return _kc_list

## THE CULLS (step 10, "Home fits": what cannot be seen is not drawn). Every few frames, and only when the lens
## has moved (or every sixth frame for what walks), each drawn thing of HOME is tested: inside her kitchen,
## against the door's and the window's portals; outside it, against the big screens of OCCLUDERS: a thing whose
## box, seen from the lens, lies wholly behind a hedge or a house front is not drawn. A hidden thing that casts
## a sun shadow keeps its shadow (drawn shadow-only), so no shadow leaves the screen.
func _cull(cam: Camera3D, c: Vector3) -> void:
	var inside := KITCHEN_IN.has_point(Vector2(c.x, c.z)) and c.y < 2.6
	_kc_t += 1
	if _kc_t % 3 != 1 and inside == _cull_inside:
		return
	# a still lens: a pass every sixth frame all the same (people walk, the dog knocks bins about)
	if inside == _cull_inside and c.distance_to(_cull_eye) < 0.15 and _kc_t % 6 != 1:
		return
	var t0 := Time.get_ticks_usec()
	_cull_inside = inside
	_cull_eye = c
	# ("Home eye", paying for the kitchen) from inside her kitchen the road's things are a few pixels at 12 m and
	# more through the door: the one road mesh (1,735 triangles, drawn whole when any of it is in view) is not drawn
	if road:
		road.visible = not inside
	var want := {}
	var list := _cull_list()
	var inv := global_transform.affine_inverse()
	var portals := _kitchen_portals(c) if inside else []
	var occ := [] if inside else _occluders_for(c)
	if inside or not occ.is_empty():
		for it in list:
			if not is_instance_valid(it[0]):
				continue          # freed since the list was made (a reaction's piece)
			var gi := it[0] as GeometryInstance3D
			var box: AABB = it[1]
			if it[2]:
				box = inv * (gi.global_transform * gi.get_aabb())
			if inside:
				if str(gi.name).begins_with("Baked_kitchen"):
					continue
				var seen := false
				for pt in portals:
					if _box_through(box, c, pt[0], pt[1], pt[2]):
						seen = true
						break
				if not seen:
					want[gi] = "vis"
			else:
				for o in occ:
					if _behind(box, c, o):
						want[gi] = "main" if gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON else "vis"
						break
	_line_far_cull(c)
	# apply: show what is no longer hidden, hide what newly is
	for n in _cull_hidden.keys():
		if want.has(n) and want[n] == _cull_hidden[n]:
			continue
		if is_instance_valid(n):
			_cull_show(n as GeometryInstance3D, _cull_hidden[n])
		_cull_hidden.erase(n)
	for n in want:
		if _cull_hidden.has(n):
			continue
		var gi := n as GeometryInstance3D
		if want[n] == "vis":
			if not gi.visible:
				continue      # hidden by its own owner: not ours to show again
			gi.visible = false
		else:
			gi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
		_cull_hidden[n] = want[n]
	cull_hidden_n = _cull_hidden.size()
	cull_ms = (Time.get_ticks_usec() - t0) / 1000.0

## THE VIADUCT'S FAR FACE (step 10, "Home fits"): the town's viaduct runs on far beyond HOME's ends, and its
## west face's things (doors, boards, posters: 6.6 m at most) were drawn from the green end, inside the frustum,
## behind the baker's shop and the south houses (6 m) and the lane's north wall. While the lens is inside HOME
## and low, a face piece wholly beyond LINE_FAR_Z is not drawn. (The town's stream shows and hides these pieces
## with their section, so this uses their draw range's start, which nothing else sets.)
const LINE_FAR_Z := Vector2(-35.0, 40.0)
var _line_far: Array = []          # [mesh, its z span in HOME's coordinates]
var _line_far_on := false
func _line_far_cull(c: Vector3) -> void:
	if _line_far.is_empty():
		var sc := get_tree().current_scene
		if sc == null:
			return
		var inv := global_transform.affine_inverse()
		for n in sc.find_children("Line_*_f0", "GeometryInstance3D", true, false):
			var b: AABB = inv * ((n as GeometryInstance3D).global_transform * (n as GeometryInstance3D).get_aabb())
			if b.position.z > LINE_FAR_Z.y or b.end.z < LINE_FAR_Z.x:
				_line_far.append(n)
		if _line_far.is_empty():
			_line_far.append(null)
	var inside := c.x < V0 - 0.8 and c.z > LANE.x + 0.7 and c.z < BACK_S and c.y < 2.4
	if inside == _line_far_on:
		return
	_line_far_on = inside
	for n in _line_far:
		if n != null and is_instance_valid(n):
			(n as GeometryInstance3D).visibility_range_begin = 100000.0 if inside else 0.0

func _cull_show(gi: GeometryInstance3D, how: String) -> void:
	if how == "vis":
		gi.visible = true
	else:
		gi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON

## Her kitchen's door and window as portals, in HOME's coordinates, from the eye e (HOME's coordinates).
func _kitchen_portals(e: Vector3) -> Array:
	var portals := []
	for pr in [[Vector2(HomeCorner.KDOOR.x, HomeCorner.KDOOR.y), Vector2(0.0, HomeCorner.KDOOR_H)], [Vector2(HomeCorner.KWIN.x, HomeCorner.KWIN.y), Vector2(HomeCorner.KWIN_Y.x, HomeCorner.KWIN_Y.y)]]:
		var xa: float = pr[0].x - 0.05
		var xb: float = pr[0].y + 0.05
		var ya: float = pr[1].x - 0.05
		var yb: float = pr[1].y + 0.05
		var zf := HomeCorner.KZ.y
		var q := [Vector3(xa, ya, zf), Vector3(xb, ya, zf), Vector3(xb, yb, zf), Vector3(xa, yb, zf)]
		var mid: Vector3 = (q[0] + q[2]) * 0.5
		var planes := []
		for i in 4:
			var n: Vector3 = (q[i] - e).cross(q[(i + 1) % 4] - e)
			if n.dot(mid - e) < 0.0:
				n = -n
			planes.append(n)
		portals.append([planes, Vector3(0, 0, 1), mid])      # out of the door: south
	return portals

## The screens, in HOME's coordinates: [axis (0 = a plane x = k, 1 = a plane z = k), k, the side the lens must
## be on (+1 / -1), the span along the other ground axis, the height], each a solid face with no hole in it.
## Shrunk by OCC_MARGIN on every edge, so a lens that moved a little since the last pass never sees round one.
const OCC_MARGIN := 0.25
const OCCLUDERS := [
	[0, -8.4, -1, Vector2(-12.0, 2.6), Vector2(0.0, 1.7)],     # the old lady's west hedge, from the green
	[0, -7.6, 1, Vector2(-12.0, 2.6), Vector2(0.0, 1.7)],      # the same hedge, from her garden
	[0, 12.0, -1, Vector2(-12.0, 2.6), Vector2(0.0, 1.8)],     # her east hedge (the dog's yard and kitchen side)
	[0, 12.8, 1, Vector2(-12.0, 2.6), Vector2(0.0, 1.8)],      # the same, from the postman's
	[1, -3.5, 1, Vector2(12.8, 32.8), Vector2(0.0, 5.6)],      # the postman's and the quiet house's fronts
	[1, -9.0, -1, Vector2(12.8, 32.8), Vector2(0.0, 5.6)],     # their backs (from the back yards and the lane)
	[1, -4.0, 1, Vector2(-6.0, -2.0), Vector2(0.0, 2.7)],      # the cottage's solid west part, front
	[1, -9.0, -1, Vector2(-6.0, -2.0), Vector2(0.0, 2.7)],     # and back
	# her cottage's back wall, from the front (the street, her garden, her room): her back garden lies behind it
	# (the back door's cat flap is a hole: the wall either side of the door, and the door above the flap)
	[1, -9.0, 1, Vector2(-6.0, 0.85), Vector2(0.0, 2.7)],
	[1, -9.0, 1, Vector2(1.55, 2.0), Vector2(0.0, 2.7)],
	[1, -9.0, 1, Vector2(0.75, 1.65), Vector2(0.95, 2.7)],
	[1, -9.0, 1, Vector2(12.8, 32.8), Vector2(0.0, 5.6)],      # the north houses' backs, from the street
]
func _occluders_for(c: Vector3) -> Array:
	var out := []
	for o in OCCLUDERS:
		var ax: int = o[0]
		var cc: float = c.x if ax == 0 else c.z
		if (cc - float(o[1])) * float(o[2]) > 0.05 and c.y < (o[4] as Vector2).y + 3.0:
			out.append(o)
	return out

## Is the box (HOME's coordinates) wholly behind the screen o, seen from the eye c? Every corner of the box
## beyond the screen's plane, and every corner's line to the eye crossing the plane inside the screen.
func _behind(box: AABB, c: Vector3, o: Array) -> bool:
	var ax: int = o[0]
	var k: float = o[1]
	var sd: float = o[2]
	var span: Vector2 = o[3]
	var hy: Vector2 = o[4]
	var lo := (box.position.x if ax == 0 else box.position.z)
	var hi := (box.end.x if ax == 0 else box.end.z)
	# the whole box on the far side of the plane
	if sd > 0.0:
		if hi > k - 0.02:
			return false
	elif lo < k + 0.02:
		return false
	var ec := c.x if ax == 0 else c.z
	var eu := c.z if ax == 0 else c.x
	for i in 8:
		var p := box.get_endpoint(i)
		var pc := p.x if ax == 0 else p.z
		var pu := p.z if ax == 0 else p.x
		var t := (k - ec) / (pc - ec)
		var u := eu + (pu - eu) * t
		if u < span.x + OCC_MARGIN or u > span.y - OCC_MARGIN:
			return false
		var y := c.y + (p.y - c.y) * t
		if y < (hy.x + OCC_MARGIN if hy.x > 0.0 else -0.5) or y > hy.y - OCC_MARGIN:
			return false
	return true

func _box_through(box: AABB, e: Vector3, planes: Array, wn: Vector3, mid: Vector3) -> bool:
	# (each test on the box's corner furthest along the normal: one dot product, not eight)
	# wholly behind the door's wall (inside the house): not through this portal
	if (_support(box, wn) - mid).dot(wn) <= -0.05:
		return false
	for n in planes:
		if (n as Vector3).dot(_support(box, n) - e) < 0.0:
			return false
	return true

static func _support(box: AABB, n: Vector3) -> Vector3:
	return Vector3(box.end.x if n.x >= 0.0 else box.position.x, box.end.y if n.y >= 0.0 else box.position.y, box.end.z if n.z >= 0.0 else box.position.z)
## The back lane's floor and its small things (the setts, the bins' shapes, the glove, the gutter's bits:
## nothing taller than 1.5 m) are seen only from the lane itself, from the lock-up yard (open to it) and,
## for the lane's west end, from the green (open to its mouth). From anywhere else the north houses, the
## corner's hedge and 1.8 to 2.0 m back walls stand between, and the camera is lower than they are. So a
## piece is not drawn while the camera is low (under 1.7 m: a perched camera sees over) and out of the
## lane (south of its south wall), west of the yard, and, for the west piece, not on the green either.
## The walls, gates, washing line and reactions stay as they are. (The budget, the book's 2.3: the street
## from the green end drew 1,140 triangles of setts behind houses; the bench 1,900 behind the corner.)
var lane_low: Array = []          # [node, is the lane's west piece (seen from the green)]
var lane_key := -1
const LANE_HIDE_X := Vector2(-8.0, 30.0)   # the green's east edge (the corner's hedge), the lock-up yard's west
const LANE_SOUTH := -11.6                  # the lane's south wall (a camera north of this is in the lane)
const LANE_HIDE_Y := 1.7                   # a camera this high above the ground sees over the back walls
func _process(_dt: float) -> void:
	var cam := get_viewport().get_camera_3d()
	if cam == null or lane_low.is_empty():
		return
	var c := to_local(cam.global_position)
	_cull(cam, c)
	var all := c.z < LANE_SOUTH or c.x > LANE_HIDE_X.y or c.y >= LANE_HIDE_Y
	var west := all or c.x < LANE_HIDE_X.x
	var key := int(all) * 2 + int(west)
	if key == lane_key:
		return
	lane_key = key
	for e in lane_low:
		(e[0] as Node3D).visible = west if e[1] else all

# ---------------------------------------------------------------- helpers
func B(size: Vector3, pos: Vector3, col: Color, solid := true, grp := "", rot := Basis()) -> void:
	g.box(size, pos, col, solid, rot, grp)

## A wall along x (z0..z1 thick) from xa to xb, h high, with a sloped coping (no flat top to stand on).
func wall_x(xa: float, xb: float, z0: float, z1: float, h: float, col: Color, grp: String) -> void:
	B(Vector3(xb - xa, h, z1 - z0), Vector3((xa + xb) * 0.5, h * 0.5, (z0 + z1) * 0.5), col, true, grp)
	_roof(xb - xa, z1 - z0 + 0.1, 0.22, Vector3((xa + xb) * 0.5, h, (z0 + z1) * 0.5), C_COPING, Basis(), 0.0, grp)

func wall_z(za: float, zb: float, x0: float, x1: float, h: float, col: Color, grp: String) -> void:
	B(Vector3(x1 - x0, h, zb - za), Vector3((x0 + x1) * 0.5, h * 0.5, (za + zb) * 0.5), col, true, grp)
	_roof(zb - za, x1 - x0 + 0.1, 0.22, Vector3((x0 + x1) * 0.5, h, (za + zb) * 0.5), C_COPING, Basis(Vector3.UP, PI * 0.5), 0.0, grp)

func _roof(w: float, d: float, h: float, base: Vector3, col: Color, rot: Basis, over: float, grp: String) -> void:
	var dg := g.default_group
	g.default_group = grp
	g.roof(w, d, h, base, col, rot, over)
	g.default_group = dg

## A tapered limb from a (radius r0) to b (radius r1): a branch, a twig, a pipe.
## perch: also a thin solid on L_PERCH only (a squirrel or a crow can be stood on it; the dog and the camera
## never meet it).
const L_PERCH := 32
func limb(a: Vector3, b: Vector3, r0: float, r1: float, col: Color, grp: String, seg := 6, perch := false) -> void:
	var y := (b - a).normalized()
	var x := y.cross(Vector3.UP if absf(y.y) < 0.95 else Vector3.RIGHT).normalized()
	var z := x.cross(y).normalized()
	g.cyl(r0, a.distance_to(b), (a + b) * 0.5, col, r1, seg, grp, Basis(x, y, z))
	if perch:
		var r := (r0 + r1) * 0.5
		g.collide(Vector3(r * 2.0, a.distance_to(b), r * 2.0), Transform3D(Basis(x, y, z), (a + b) * 0.5), L_PERCH)

## A low front wall (flat brick, 0.6 m: inside a spot, not a closing line) with a gap for a gate.
func low_wall(xa: float, xb: float, z: float, gate_a: float, gate_b: float, grp: String, col := C_BRICK) -> void:
	for seg in [[xa, gate_a], [gate_b, xb]]:
		var a: float = seg[0]
		var b: float = seg[1]
		if b - a < 0.05:
			continue
		B(Vector3(b - a, 0.6, 0.25), Vector3((a + b) * 0.5, 0.3, z), col, true, grp)
		B(Vector3(b - a + 0.04, 0.06, 0.3), Vector3((a + b) * 0.5, 0.63, z), C_COPING, false, grp)
	for x in [gate_a, gate_b]:
		B(Vector3(0.3, 0.9, 0.3), Vector3(x + (-0.15 if x == gate_a else 0.15), 0.45, z), col, true, grp)
		g.sphere(0.13, Vector3(x + (-0.15 if x == gate_a else 0.15), 0.98, z), C_COPING, Vector3.ONE, 6, 3, grp)

## One triangle facing n, wound as the engine wants its front faces (clockwise seen from the front):
## TownGeo.tri winds the other way, so a flat mark on the ground was lit from below and read black.
func T(a: Vector3, b: Vector3, c: Vector3, n: Vector3, col: Color, grp: String) -> void:
	if (b - a).cross(c - a).dot(n) > 0.0:
		var t := b
		b = c
		c = t
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = PackedVector3Array([a, b, c])
	arr[Mesh.ARRAY_NORMAL] = PackedVector3Array([n, n, n])
	arr[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2])
	g._add(arr, Transform3D(), col, grp)

## A flat quad on the plane z = zf (numbers, chalk, posters), facing +z (face 1) or -z (face -1).
func Q(cx: float, cy: float, w: float, h: float, zf: float, col: Color, grp: String, face := 1.0) -> void:
	var a := Vector3(cx - w * 0.5, cy - h * 0.5, zf)
	var b := Vector3(cx + w * 0.5, cy - h * 0.5, zf)
	var c := Vector3(cx + w * 0.5, cy + h * 0.5, zf)
	var d := Vector3(cx - w * 0.5, cy + h * 0.5, zf)
	T(a, b, c, Vector3(0, 0, face), col, grp)
	T(a, c, d, Vector3(0, 0, face), col, grp)

## A flat quad on the ground (chalk, a worn track, a mat), y up.
func GQ(cx: float, cz: float, w: float, d: float, y: float, col: Color, grp: String, yaw := 0.0) -> void:
	var bs := Basis(Vector3.UP, yaw)
	var c := Vector3(cx, y, cz)
	var a := c + bs * Vector3(-w * 0.5, 0, -d * 0.5)
	var b := c + bs * Vector3(w * 0.5, 0, -d * 0.5)
	var e := c + bs * Vector3(w * 0.5, 0, d * 0.5)
	var f := c + bs * Vector3(-w * 0.5, 0, d * 0.5)
	T(a, f, e, Vector3.UP, col, grp)
	T(a, e, b, Vector3.UP, col, grp)

func digit(d: int, x: float, y: float, zf: float, h: float, col: Color, grp: String, face := 1.0) -> void:
	var w := h * 0.55
	var t := h * 0.13
	var hw := w * 0.5
	var hh := h * 0.5
	for c in SEG[d]:
		match c:
			"a": Q(x, y + hh, w, t, zf, col, grp, face)
			"g": Q(x, y, w, t, zf, col, grp, face)
			"d": Q(x, y - hh, w, t, zf, col, grp, face)
			"b": Q(x + hw, y + hh * 0.5, t, hh, zf, col, grp, face)
			"c": Q(x + hw, y - hh * 0.5, t, hh, zf, col, grp, face)
			"f": Q(x - hw, y + hh * 0.5, t, hh, zf, col, grp, face)
			"e": Q(x - hw, y - hh * 0.5, t, hh, zf, col, grp, face)

## A front door on a wall plane zf facing `face` (+1 south, -1 north): frame, fanlight, step,
## a brass number, a letterbox, a knob. Every front in HOME has one (the book: "a door, a number,
## a step and a letterbox on every front").
func door(xd: float, zf: float, face: float, col: Color, num: int, grp: String, y0 := 0.0) -> void:
	doors.append([xd, zf, face, y0, grp])
	# a porch lantern beside every front door (step 10: lit at evening and night; HomeLights marks it a lamp)
	B(Vector3(0.05, 0.08, 0.14), Vector3(xd + 0.72, y0 + 2.2, zf + face * 0.07), C_IRON, false, grp + "_fine")
	B(Vector3(0.16, 0.24, 0.16), Vector3(xd + 0.72, y0 + 2.08, zf + face * 0.17), C_IRON, false, grp + "_fine")
	B(Vector3(0.12, 0.17, 0.12), Vector3(xd + 0.72, y0 + 2.08, zf + face * 0.17), Color(1.0, 0.93, 0.66), false, grp + "_fine")
	var fg := grp + "_fine"
	B(Vector3(0.95, 2.05, 0.06), Vector3(xd, y0 + 1.04, zf + face * 0.03), col, false, grp)
	B(Vector3(0.12, 2.28, 0.1), Vector3(xd - 0.56, y0 + 1.14, zf + face * 0.05), C_FRAME, false, grp)
	B(Vector3(0.12, 2.28, 0.1), Vector3(xd + 0.56, y0 + 1.14, zf + face * 0.05), C_FRAME, false, grp)
	B(Vector3(1.3, 0.14, 0.12), Vector3(xd, y0 + 2.22, zf + face * 0.06), C_FRAME, false, grp)
	B(Vector3(0.9, 0.28, 0.05), Vector3(xd, y0 + 2.48, zf + face * 0.04), C_GLASS.lightened(0.2), false, grp)
	B(Vector3(1.4, 0.16, 0.5), Vector3(xd, y0 + 0.08, zf + face * 0.25), C_STONE, true, grp)
	var zp := zf + face * 0.07
	B(Vector3(0.36, 0.24, 0.02), Vector3(xd, y0 + 1.6, zp), C_BRASS, false, fg)
	var zn := zp + face * 0.012
	if num >= 10:
		digit(num / 10, xd - 0.07, y0 + 1.6, zn, 0.15, C_IRON, fg, face)
		digit(num % 10, xd + 0.07, y0 + 1.6, zn, 0.15, C_IRON, fg, face)
	else:
		digit(num, xd, y0 + 1.6, zn, 0.15, C_IRON, fg, face)
	B(Vector3(0.34, 0.08, 0.03), Vector3(xd, y0 + 1.0, zp), C_BRASS, false, fg)
	B(Vector3(0.08, 0.08, 0.06), Vector3(xd + 0.32, y0 + 1.05, zp + face * 0.02), C_BRASS, false, fg)

## A window with a white frame and bars, a stone sill, on the plane zf.
func window(xw: float, yc: float, zf: float, face: float, w: float, h: float, grp: String, box := false, rng: RandomNumberGenerator = null) -> void:
	windows.append([xw, yc, zf, face, w, h, grp])
	B(Vector3(w, h, 0.04), Vector3(xw, yc, zf + face * 0.02), C_GLASS, false, grp)
	B(Vector3(w + 0.12, 0.08, 0.06), Vector3(xw, yc + h * 0.5, zf + face * 0.04), C_FRAME, false, grp)
	B(Vector3(w + 0.12, 0.08, 0.06), Vector3(xw, yc - h * 0.5, zf + face * 0.04), C_FRAME, false, grp)
	B(Vector3(0.08, h, 0.06), Vector3(xw - w * 0.5, yc, zf + face * 0.04), C_FRAME, false, grp)
	B(Vector3(0.08, h, 0.06), Vector3(xw + w * 0.5, yc, zf + face * 0.04), C_FRAME, false, grp)
	B(Vector3(0.05, h, 0.05), Vector3(xw, yc, zf + face * 0.05), C_FRAME, false, grp)
	B(Vector3(w + 0.2, 0.07, 0.2), Vector3(xw, yc - h * 0.5 - 0.06, zf + face * 0.1), C_STONE, false, grp)
	if box and rng:
		var fg := grp + "_fine"
		var y := yc - h * 0.5 - 0.06
		B(Vector3(w, 0.22, 0.24), Vector3(xw, y - 0.12, zf + face * 0.22), [Color(0.3, 0.45, 0.62), Color(0.82, 0.3, 0.25), Color(0.25, 0.42, 0.3)][rng.randi() % 3], false, fg)
		B(Vector3(w - 0.1, 0.16, 0.2), Vector3(xw, y + 0.06, zf + face * 0.22), C_LEAF, false, fg)
		for k in 4:
			B(Vector3(0.15, 0.12, 0.14), Vector3(xw - w * 0.36 + k * w * 0.24, y + 0.16, zf + face * (0.2 + 0.05 * (k % 2))), FLOWERS[rng.randi() % FLOWERS.size()], false, fg)

## A house: a box with a roof (ridge along x), a chimney; its front on zf facing `face`.
func house(xa: float, xb: float, za: float, zb: float, h: float, col: Color, roof_col: Color, grp: String) -> void:
	B(Vector3(xb - xa, h, zb - za), Vector3((xa + xb) * 0.5, h * 0.5, (za + zb) * 0.5), col, true, grp)
	_roof(xb - xa, zb - za, 1.9, Vector3((xa + xb) * 0.5, h, (za + zb) * 0.5), roof_col, Basis(), 0.3, grp)
	B(Vector3(0.7, 1.3, 0.6), Vector3(xb - 0.9, h + 1.5, (za + zb) * 0.5), C_BRICK, false, grp)
	chimneys.append(Vector3(xb - 1.05, h + 2.55, (za + zb) * 0.5))
	g.cyl(0.09, 0.35, Vector3(xb - 1.05, h + 2.3, (za + zb) * 0.5), Color(0.72, 0.4, 0.26), -1.0, 6, grp)
	# the gutter and a drainpipe on the front and the back
	for zf in [za, zb]:
		var f := -1.0 if zf == za else 1.0
		B(Vector3(xb - xa, 0.12, 0.16), Vector3((xa + xb) * 0.5, h - 0.06, zf + f * 0.1), C_METAL, false, grp)
		B(Vector3(0.1, h - 0.2, 0.1), Vector3(xb - 0.25, (h - 0.2) * 0.5, zf + f * 0.08), C_METAL, false, grp)

# ---------------------------------------------------------------- the ground
func _ground() -> void:
	# the green (west strip, full depth; and between the lane and the street west of her hedge)
	g.ground(WEST, STREET_W, LANE.x, BACK_S, 0.0, C_GRASS)
	g.ground(STREET_W, -8.4, LANE.y, PAVE_N.x, 0.0, C_GRASS)
	# the back lane: cobbles, a gutter down the middle
	g.ground(STREET_W, V0, LANE.x, LANE.y, 0.0, C_COBBLE)
	GQ((STREET_W + V0) * 0.5, (LANE.x + LANE.y) * 0.5, V0 - STREET_W, 0.22, 0.004, C_COBBLE.darkened(0.14), "ground")
	# the pavements and the road (a kerb lower), the road ramps up to the arch
	g.ground(STREET_W, V0, PAVE_N.x, PAVE_N.y, 0.0, C_PAV)
	g.ground(STREET_W, V0, PAVE_S.x, PAVE_S.y, 0.0, C_PAV)
	var r1 := V0 - 5.0
	g.ground(STREET_W, r1, ROAD.x + KERB_W, ROAD.y - KERB_W, ROAD_Y, C_ROAD)
	var rc := (STREET_W + r1) * 0.5
	g.slope(Vector3(rc, 0.0, ROAD.x), Vector3(rc, ROAD_Y, ROAD.x + KERB_W), r1 - STREET_W, C_KERB)
	g.slope(Vector3(rc, ROAD_Y, ROAD.y - KERB_W), Vector3(rc, 0.0, ROAD.y), r1 - STREET_W, C_KERB)
	g.slope(Vector3(r1, ROAD_Y, (ROAD.x + ROAD.y) * 0.5), Vector3(r1 + 1.8, 0.0, (ROAD.x + ROAD.y) * 0.5), ROAD.y - ROAD.x, C_COBBLE)
	g.ground(r1 + 1.8, V0, ROAD.x, ROAD.y, 0.0, C_COBBLE)
	# the north plots (the postman's, the quiet house's): yards behind, front gardens; the lock-up yard
	for p in [POSTMAN, QUIET]:
		g.ground(p.x, p.y, -12.0, HOUSE_Z.x, 0.0, C_STONE.darkened(0.25))
		g.ground(p.x, p.y, HOUSE_Z.y, PAVE_N.x, 0.0, C_GRASS_D)
	g.ground(YARD.x, YARD.y, -12.0, PAVE_N.x, 0.0, Color(0.52, 0.51, 0.48))      # old concrete (it was beige earth: a sandpit)
	# the south fronts (front gardens and forecourts to the house fronts)
	g.ground(GARDENER.x, GARDENER.y, PAVE_S.y, FRONT_S, 0.0, C_GRASS)
	g.ground(CHILD.x, CHILD.y, PAVE_S.y, FRONT_S, 0.0, C_GRASS_D)
	g.ground(SMALL.x, SMALL.y, PAVE_S.y, FRONT_S, 0.0, C_PAV.lightened(0.08))
	g.ground(BAKER.x, BAKER.y, PAVE_S.y, FRONT_S, 0.0, C_PAV.lightened(0.12))

# ---------------------------------------------------------------- C. the street
func _street() -> void:
	var gr := "street"
	# the planters across the road's west end (a play street: no cars, ever)
	for k in 4:
		var pz := ROAD.x + 0.7 + k * 1.2
		B(Vector3(0.9, 0.62, 0.9), Vector3(STREET_W + 0.5, ROAD_Y + 0.31, pz), Color(0.55, 0.5, 0.45), true, gr)
		g.sphere(0.5, Vector3(STREET_W + 0.5, ROAD_Y + 0.8, pz), C_LEAF, Vector3(1, 0.7, 1), 7, 3, gr)
		g.sphere(0.13, Vector3(STREET_W + 0.7, ROAD_Y + 1.0, pz - 0.1), FLOWERS[k % 5], Vector3.ONE, 5, 3, gr)
	# a white bicycle painted on the road, the play street sign
	var bc := Vector3(-2.4, ROAD_Y + 0.006, 7.7)          # ("Home eye" item 4: was -4.0; the hopscotch is here now)
	for sx in [-0.75, 0.75]:
		for k in 10:
			var a := k / 10.0 * TAU
			GQ(bc.x + sx + cos(a) * 0.42, bc.z + sin(a) * 0.42, 0.14, 0.07, bc.y, Color(0.92, 0.92, 0.9), gr, -a)
	GQ(bc.x, bc.z - 0.2, 1.5, 0.08, bc.y, Color(0.92, 0.92, 0.9), gr)
	GQ(bc.x - 0.2, bc.z - 0.05, 0.08, 0.5, bc.y, Color(0.92, 0.92, 0.9), gr)
	B(Vector3(0.06, 2.2, 0.06), Vector3(STREET_W + 1.4, 1.1, PAVE_S.x + 0.6), C_METAL, true, gr)
	B(Vector3(0.6, 0.6, 0.04), Vector3(STREET_W + 1.4, 2.0, PAVE_S.x + 0.6), C_FRAME, false, gr)
	g.sphere(0.12, Vector3(STREET_W + 1.4, 2.05, PAVE_S.x + 0.58), Color(0.2, 0.35, 0.68), Vector3(1, 1, 0.2), 6, 3, gr)
	# the lamp in the middle (a lamp post with a lantern head)
	g.cyl(0.07, 4.3, LAMP + Vector3(0, 2.15, 0), Color(0.18, 0.22, 0.2), 0.05, 8, gr)
	g.collide(Vector3(0.3, 1.0, 0.3), Transform3D(Basis(), LAMP + Vector3(0, 0.5, 0)))
	g.cyl(0.14, 0.5, LAMP + Vector3(0, 0.25, 0), Color(0.18, 0.22, 0.2), 0.08, 8, gr)
	B(Vector3(0.1, 0.08, 0.7), LAMP + Vector3(0, 4.25, 0.3), Color(0.18, 0.22, 0.2), false, gr)
	B(Vector3(0.32, 0.4, 0.32), LAMP + Vector3(0, 4.0, 0.62), Color(1.0, 0.92, 0.66), false, gr)
	B(Vector3(0.42, 0.08, 0.42), LAMP + Vector3(0, 4.24, 0.62), Color(0.18, 0.22, 0.2), false, gr)
	B(Vector3(0.05, 0.05, 0.4), LAMP + Vector3(0, 3.4, 0.2), Color(0.18, 0.22, 0.2), false, gr)       # a bar a ladder leans on
	# the postbox by the baker's: red, a black base, a slot, a white plate
	g.cyl(0.25, 1.2, POSTBOX + Vector3(0, 0.6, 0), C_RED, -1.0, 12, gr)
	g.collide(Vector3(0.5, 1.3, 0.5), Transform3D(Basis(), POSTBOX + Vector3(0, 0.65, 0)))
	g.sphere(0.26, POSTBOX + Vector3(0, 1.2, 0), C_RED, Vector3(1, 0.45, 1), 10, 3, gr)
	g.cyl(0.27, 0.1, POSTBOX + Vector3(0, 0.05, 0), C_IRON, -1.0, 12, gr)
	B(Vector3(0.26, 0.04, 0.05), POSTBOX + Vector3(0, 0.98, 0.245), C_IRON, false, gr)       # the slot faces the pavement
	B(Vector3(0.2, 0.14, 0.02), POSTBOX + Vector3(0, 0.72, 0.255), C_FRAME, false, gr)
	# the drain by the kerb (the puddle beside it is the kit's: a splash, wet paw prints)
	GQ(DRAIN.x, ROAD.y - KERB_W - 0.25, 0.7, 0.4, ROAD_Y + 0.005, C_IRON, gr)
	for k in 5:
		GQ(DRAIN.x - 0.28 + k * 0.14, ROAD.y - KERB_W - 0.25, 0.05, 0.36, ROAD_Y + 0.008, Color(0.35, 0.35, 0.37), gr)
	# a bottle top, bright, in the drain grate (the squirrel wants it)
	g.cyl(0.04, 0.012, Vector3(DRAIN.x + 0.18, ROAD_Y + 0.012, ROAD.y - KERB_W - 0.18), Color(0.95, 0.78, 0.2), -1.0, 8, gr)
	# a second lamp at each end (wall lamps on the green's side and by the arch)
	for lx in [STREET_W + 2.5, V0 - 3.5]:
		g.cyl(0.06, 3.6, Vector3(lx, 1.8, PAVE_S.y - 0.35), Color(0.18, 0.22, 0.2), 0.045, 8, gr)
		B(Vector3(0.28, 0.34, 0.28), Vector3(lx, 3.7, PAVE_S.y - 0.35), Color(1.0, 0.92, 0.66), false, gr)
	# chalk on the south pavement (the child's), bold enough to read from the dog's height (5 Dec: thin lines
	# read as road-marking crosses): a hopscotch of outlined boxes, some coloured in, a filled sun, a dog, hearts
	var cg := "street_fine"
	var cols := [Color(0.98, 0.98, 0.95), Color(0.98, 0.7, 0.8), Color(0.65, 0.85, 0.98), Color(0.98, 0.92, 0.55)]
	var z0 := PAVE_S.x + 1.1
	var boxes := [[0.0], [0.0], [0.0], [-0.27, 0.27], [0.0], [-0.27, 0.27], [0.0]]
	var px0 := 5.2                     # ("Home eye" item 4: was 8.6; the child's view started her on its fifth box)
	for k in boxes.size():
		var bx := px0 + k * 0.56
		for sz in boxes[k]:
			var c: Color = cols[k % 4]
			if k % 2 == 1:
				GQ(bx, z0 + sz, 0.46, 0.46, 0.005, c.lerp(C_PAV, 0.55), cg)          # coloured in (chalk on paving)
			for e in [-0.25, 0.25]:
				GQ(bx + e, z0 + sz, 0.07, 0.54, 0.007, c, cg)
				GQ(bx, z0 + sz + e, 0.54, 0.07, 0.007, c, cg)
			chalk_loops.append([Vector2(bx - 0.27, z0 + sz - 0.27), Vector2(bx + 0.27, z0 + sz - 0.27), Vector2(bx + 0.27, z0 + sz + 0.27), Vector2(bx - 0.27, z0 + sz + 0.27)])
	blob(px0 + 7 * 0.56 + 0.05, z0, 0.3, 0.007, cols[3].lerp(C_PAV, 0.45), cg, 61, 6, 1.6)      # "home", a half moon
	blob(13.8, PAVE_S.x + 1.0, 0.36, 0.006, cols[3].lerp(C_PAV, 0.3), cg, 62, 10)               # the sun, filled
	for k in 10:
		var a := k / 10.0 * TAU
		GQ(13.8 + cos(a) * 0.62, PAVE_S.x + 1.0 + sin(a) * 0.62, 0.3, 0.08, 0.007, cols[3], cg, -a)
	blob(15.5, PAVE_S.x + 1.05, 0.34, 0.006, cols[1].lerp(C_PAV, 0.3), cg, 63, 8, 0.5)          # the dog: body,
	blob(15.05, PAVE_S.x + 0.78, 0.17, 0.007, cols[1].lerp(C_PAV, 0.2), cg, 64, 7)              # head,
	for k in 4:                                                                                 # legs,
		GQ(15.25 + k * 0.17, PAVE_S.x + 1.32, 0.07, 0.32, 0.007, cols[1], cg)
	GQ(15.95, PAVE_S.x + 0.88, 0.07, 0.34, 0.007, cols[1], cg, 0.6)                             # a tail up
	for k in 5:                                                                                 # hearts
		var hc := Vector2(17.1 + k * 0.48, PAVE_S.x + 1.55)
		blob(hc.x - 0.07, hc.y - 0.05, 0.09, 0.007, cols[1 + k % 2], cg, 70 + k, 6)
		blob(hc.x + 0.07, hc.y - 0.05, 0.09, 0.007, cols[1 + k % 2], cg, 80 + k, 6)
		GQ(hc.x, hc.y + 0.04, 0.17, 0.17, 0.007, cols[1 + k % 2], cg, 0.785)
	# a play street: the children chalk the ROAD too (a racetrack loop with a start line, arrows), and the
	# road is not new: patched tarmac, two manhole covers, leaves along the gutters (it read as an empty band)
	var rg := "street_ns"
	var rc := Vector3(28.0, ROAD_Y + 0.006, (ROAD.x + ROAD.y) * 0.5)
	var rcols := [cols[1], cols[2], cols[3], cols[0]]
	var race := []
	for k in 36:
		race.append(Vector2(rc.x + cos(k / 36.0 * TAU) * 5.2, rc.z + sin(k / 36.0 * TAU) * 1.55))
	chalk_loops.append(race)
	for k in 36:
		var a := k / 36.0 * TAU
		if k % 2 == 0:
			GQ(rc.x + cos(a) * 5.2, rc.z + sin(a) * 1.55, 0.5, 0.09, rc.y, rcols[(k / 6) % 4], rg, atan2(-1.55 * cos(a), -5.2 * sin(a)))      # along the loop
	for k in 4:
		GQ(rc.x - 0.6 + k * 0.4, rc.z - 1.55, 0.09, 0.4, rc.y + 0.001, cols[0], rg)
	for k in 3:
		var ax := rc.x - 2.0 + k * 2.0
		GQ(ax, rc.z + 1.55, 0.36, 0.08, rc.y + 0.001, cols[2], rg, 0.6)
		GQ(ax, rc.z + 1.55, 0.36, 0.08, rc.y + 0.001, cols[2], rg, -0.6)
	var rr := RandomNumberGenerator.new()
	rr.seed = 808
	for k in 9:
		blob(rr.randf_range(STREET_W + 3.0, V0 - 7.0), rr.randf_range(ROAD.x + 0.8, ROAD.y - 0.8), rr.randf_range(0.5, 1.1), ROAD_Y + 0.003,
			C_ROAD.lerp(Color(0.2, 0.2, 0.22) if k % 2 == 0 else Color(0.38, 0.38, 0.39), 0.5), rg, 820 + k, 6, rr.randf_range(0.5, 1.4))
	for mx in [3.0, 38.5]:
		g.cyl(0.32, 0.012, Vector3(mx, ROAD_Y + 0.006, (ROAD.x + ROAD.y) * 0.5 + 0.6), Color(0.24, 0.24, 0.25), -1.0, 12, rg)
		g.cyl(0.24, 0.014, Vector3(mx, ROAD_Y + 0.007, (ROAD.x + ROAD.y) * 0.5 + 0.6), Color(0.33, 0.33, 0.34), -1.0, 12, rg)
	for k in 26:
		var lz := ROAD.x + KERB_W + 0.12 if k % 2 == 0 else ROAD.y - KERB_W - 0.12
		blob(rr.randf_range(STREET_W + 2.0, V0 - 6.0), lz + rr.randf_range(-0.05, 0.05), 0.07, ROAD_Y + 0.008, [Color(0.6, 0.35, 0.14), Color(0.72, 0.55, 0.2), Color(0.45, 0.3, 0.16)][k % 3], rg, 850 + k, 5)
	# (the bunting from the postman's gutter to the child's is HomeLife's now: its own mesh, rippled by the wind)
	# telegraph pole on the south pavement with its wires to the houses
	g.cyl(0.12, 7.0, Vector3(26.0, 3.5, PAVE_S.y - 0.3), C_WOOD_D, 0.1, 6, gr)
	g.collide(Vector3(0.26, 2.0, 0.26), Transform3D(Basis(), Vector3(26.0, 1.0, PAVE_S.y - 0.3)))
	for lx in [STREET_W + 2.5, V0 - 3.5]:
		g.collide(Vector3(0.2, 1.0, 0.2), Transform3D(Basis(), Vector3(lx, 0.5, PAVE_S.y - 0.35)))
	B(Vector3(1.4, 0.1, 0.1), Vector3(26.0, 6.7, PAVE_S.y - 0.3), C_WOOD_D, false, gr)
	_play_street()

# ---------------------------------------------------------------- the play street (5 Dec)
## Flat marks batched: every quad of one colour in one group and one 24 m piece is ONE add to the baker
## (a triangle an add cost the build about 0.1 ms each, and the piece's draw range is judged from its middle).
var _qbuf := {}
func qd(cx: float, cz: float, w: float, d: float, y: float, col: Color, grp: String, yaw := 0.0) -> void:
	var key := "%s|%s|%d|up" % [grp, col.to_html(), floori(cx / HomeGeo.CELL_M)]
	if not _qbuf.has(key):
		_qbuf[key] = [[], Vector3(cx, y, cz), col, grp, Vector3.UP]            # a plain Array (a Packed one is copied on `as`)
	var e: Array = _qbuf[key]
	var o: Vector3 = e[1]
	var bs := Basis(Vector3.UP, yaw)
	var c := Vector3(cx, y, cz) - o
	var a := c + bs * Vector3(-w * 0.5, 0, -d * 0.5)
	var b := c + bs * Vector3(w * 0.5, 0, -d * 0.5)
	var f := c + bs * Vector3(w * 0.5, 0, d * 0.5)
	var h := c + bs * Vector3(-w * 0.5, 0, d * 0.5)
	(e[0] as Array).append_array([a, b, f, a, f, h])     # wound to face up (as T winds a face up)

## A flat quad on the wall plane z = zf facing +z (face 1) or -z (face -1), batched as qd.
func qv(cx: float, cy: float, w: float, h: float, zf: float, col: Color, grp: String, face := 1.0) -> void:
	var key := "%s|%s|%d|%d" % [grp, col.to_html(), floori(cx / HomeGeo.CELL_M), int(face)]
	if not _qbuf.has(key):
		_qbuf[key] = [[], Vector3(cx, cy, zf), col, grp, Vector3(0, 0, face)]
	var e: Array = _qbuf[key]
	var c := Vector3(cx, cy, zf) - (e[1] as Vector3)
	var a := c + Vector3(-w * 0.5, -h * 0.5, 0)
	var b := c + Vector3(w * 0.5, -h * 0.5, 0)
	var f := c + Vector3(w * 0.5, h * 0.5, 0)
	var d := c + Vector3(-w * 0.5, h * 0.5, 0)
	(e[0] as Array).append_array([a, b, f, a, f, d])

## A chalk stroke along points (x, z), w wide.
func stroke(pts: Array, y: float, w: float, col: Color, grp: String) -> void:
	for i in pts.size() - 1:
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		var d := b - a
		qd((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, d.length() + w * 0.6, w, y, col, grp, atan2(-d.y, d.x))

## A ring of chalk, r, n pieces.
func ring(cx: float, cz: float, r: float, y: float, w: float, col: Color, grp: String, n := 16, squash := 1.0) -> void:
	var pts := []
	for k in n + 1:
		var a := k * TAU / n
		pts.append(Vector2(cx + cos(a) * r, cz + sin(a) * r * squash))
	stroke(pts, y, w, col, grp)
	chalk_loops.append(pts)

## ("Home eye" item 4) every closed chalk shape and arc, as points (x, z): the rule home_chalk keeps each a metre
## or more from where she stands at every view's first second (a ring round her read as a selection ring).
var chalk_loops: Array = []
## A closed chalk outline through pts (x, z), recorded.
func loop(pts: Array, y: float, w: float, col: Color, grp: String) -> void:
	stroke(pts + [pts[0]], y, w, col, grp)
	chalk_loops.append(pts)

## A chalk digit (seven strokes' worth), its top toward `up` (a unit Vector2 in x, z), h tall.
func chalk_digit(d: int, c: Vector2, up: Vector2, h: float, y: float, w: float, col: Color, grp: String) -> void:
	var rt := Vector2(-up.y, up.x)          # her right as she reads it (facing `up`)
	var hw := h * 0.28
	var hh := h * 0.5
	var P := func(u: float, v: float) -> Vector2: return c + rt * u + up * v
	var segs := {"a": [P.call(-hw, hh), P.call(hw, hh)], "b": [P.call(hw, hh), P.call(hw, 0.0)], "c": [P.call(hw, 0.0), P.call(hw, -hh)],
		"d": [P.call(-hw, -hh), P.call(hw, -hh)], "e": [P.call(-hw, 0.0), P.call(-hw, -hh)], "f": [P.call(-hw, hh), P.call(-hw, 0.0)], "g": [P.call(-hw, 0.0), P.call(hw, 0.0)]}
	for ch in (SEG[d] as String):
		stroke(segs[ch], y, w, col, grp)

## The baker's material, dithered away within NEAR_FADE metres of the lens (opaque pass: no sorting, no cost).
const NEAR_FADE := Vector2(0.9, 2.4)
var _nf_mat: StandardMaterial3D
func _near_fade_mat(base: Material) -> Material:
	if _nf_mat == null:
		var bm := base as StandardMaterial3D
		if bm == null:
			return base
		_nf_mat = bm.duplicate() as StandardMaterial3D
		_nf_mat.distance_fade_mode = BaseMaterial3D.DISTANCE_FADE_PIXEL_DITHER
		_nf_mat.distance_fade_min_distance = NEAR_FADE.x
		_nf_mat.distance_fade_max_distance = NEAR_FADE.y
	return _nf_mat

func _qflush() -> void:
	for key in _qbuf:
		var e: Array = _qbuf[key]
		var v := PackedVector3Array(e[0])
		var nv: Vector3 = e[4]
		var n := PackedVector3Array()
		n.resize(v.size())
		n.fill(nv)
		var ix := PackedInt32Array()
		ix.resize(v.size())
		for k in v.size():
			ix[k] = k
		# the winding check T makes, once for the batch
		if (v[1] - v[0]).cross(v[2] - v[0]).dot(nv) > 0.0:
			for k in range(0, ix.size(), 3):
				var t := ix[k + 1]
				ix[k + 1] = ix[k + 2]
				ix[k + 2] = t
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = v
		arr[Mesh.ARRAY_NORMAL] = n
		arr[Mesh.ARRAY_INDEX] = ix
		g._add(arr, Transform3D(Basis(), e[1]), e[2], e[3])
	_qbuf.clear()

## THE ROAD IS A PLAY STREET, NOT A CAR PARK (the director, 5 Dec: "in most views the lower half of the screen
## is one flat grey road with nothing on it"). No car ever comes here, so the road is where the street lives:
## children's chalk (a hopscotch by the green, a sun with a face, a wobbly dog, a target by the ball), a
## skipping rope left down and a ball against the kerb (she can carry both: the kit's), a second drain,
## a patch of newer tarmac, moss along both gutters, leaves blown off the green, and kerbs with a height.
## Marks are flat (batched, no shadow, drawn to 22 m); the things are few. ROAD_THINGS lists where each is:
## the rule `home_road` checks that from any spot in the street the nearest is under 8 m.
const ROAD_THINGS := {
	"hopscotch": Vector2(-6.4, 7.0), "leaves": Vector2(-13.5, 6.2), "bike": Vector2(-2.4, 7.7), "sun": Vector2(2.5, 6.6),
	"stars": Vector2(-1.7, 6.0), "cat": Vector2(10.5, 8.55),
	"drain": Vector2(9.0, 9.7), "puddle": Vector2(7.6, 9.1), "manhole_w": Vector2(3.0, 8.3), "dog": Vector2(15.0, 8.4),
	"rope": Vector2(20.6, 6.3), "race_w": Vector2(22.8, 7.7), "race_e": Vector2(33.2, 7.7), "drain_n": Vector2(31.0, 5.65),
	"manhole_e": Vector2(38.5, 8.3), "patch": Vector2(41.0, 6.9), "target": Vector2(44.2, 9.5), "ball": Vector2(45.6, 9.6),
}
const HOP_X0 := -8.6                    # ("Home eye" item 4) the road hopscotch's first box (was -14.0, under the lens)
const CHALK_CAT := Vector2(10.2, 8.55)  # the chalk cat (body; the head east of it)
func _play_street() -> void:
	var fg := "street_fine"
	var y := ROAD_Y + 0.007
	var white := Color(0.97, 0.97, 0.93)
	var pink := Color(0.98, 0.66, 0.78)
	var blue := Color(0.62, 0.84, 0.98)
	var yellow := Color(0.99, 0.9, 0.45)
	var green := Color(0.62, 0.92, 0.6)
	# kerbs with a height: a kerbstone along each edge (its face drops to the road), a dark line at its foot
	var kl := V0 - 5.0 - STREET_W
	var kx := (STREET_W + V0 - 5.0) * 0.5
	B(Vector3(kl, 0.13, 0.16), Vector3(kx, -0.06, ROAD.x + 0.08), C_KERB, false, "street_ns")
	B(Vector3(kl, 0.13, 0.16), Vector3(kx, -0.06, ROAD.y - 0.08), C_KERB, false, "street_ns")
	for z in [ROAD.x + 0.19, ROAD.y - 0.19]:
		qd(kx, z, kl, 0.07, ROAD_Y + 0.004, Color(0.2, 0.2, 0.21), "street_ns")
	# moss along both gutters, and a weed or two where the kerb meets the pavement
	var rng := RandomNumberGenerator.new()
	rng.seed = 1205
	var x := STREET_W + 1.2
	while x < V0 - 6.0:
		for side in [0, 1]:
			if rng.randf() < 0.55:
				var z: float = ROAD.x + 0.3 if side == 0 else ROAD.y - 0.3
				qd(x + rng.randf_range(-0.3, 0.3), z, rng.randf_range(0.35, 0.9), rng.randf_range(0.07, 0.13), ROAD_Y + 0.005, Color(0.3, 0.42, 0.2).lerp(Color(0.42, 0.5, 0.24), rng.randf()), fg, rng.randf_range(-0.08, 0.08))
		x += 0.75
	# leaves blown off the green onto the road's west end (a drift in the north gutter, a scatter)
	for k in 46:
		var lx := rng.randf_range(STREET_W + 0.6, -8.0)
		var lz := ROAD.x + 0.35 + absf(rng.randfn(0.0, 1.1)) if k % 3 != 0 else rng.randf_range(ROAD.x + 0.4, ROAD.y - 0.4)
		qd(lx, lz, 0.13, 0.08, ROAD_Y + 0.009, [Color(0.66, 0.36, 0.12), Color(0.78, 0.56, 0.2), Color(0.5, 0.3, 0.14), Color(0.72, 0.28, 0.12)][k % 4], fg, rng.randf() * TAU)
	# the hopscotch on the road by the green: boxes 1, 1, 2, 1, 2, 1, 1, the half moon, two filled in.
	# ("Home eye" item 4) it lay UNDER the lens of her at the green end, its half moon round her feet (a selection
	# ring) and a coloured box dithered to a speckled panel under the lens: now it starts 1.3 m AHEAD of her, a
	# number chalked in every box (1 to 9, 10 in the half moon), read the way she looks (east)
	var hz := 7.0
	var hx0 := HOP_X0
	var cells := [[0.0], [0.0], [-0.31, 0.31], [0.0], [-0.31, 0.31], [0.0], [0.0]]
	var num := 1
	for k in cells.size():
		var cx := hx0 + k * 0.62
		for sz in cells[k]:
			var c: Color = [white, yellow, pink, blue][k % 4]
			if k == 2 or k == 5:
				qd(cx, hz + sz, 0.54, 0.54, y - 0.001, c.lerp(C_ROAD, 0.45), fg)
			for e in [-0.3, 0.3]:
				qd(cx + e, hz + sz, 0.07, 0.62, y, c, fg)
				qd(cx, hz + sz + e, 0.62, 0.07, y, c, fg)
			chalk_loops.append([Vector2(cx - 0.31, hz + sz - 0.31), Vector2(cx + 0.31, hz + sz - 0.31), Vector2(cx + 0.31, hz + sz + 0.31), Vector2(cx - 0.31, hz + sz + 0.31)])
			chalk_digit(num, Vector2(cx, hz + sz), Vector2(1, 0), 0.3, y + 0.001, 0.045, white if k % 4 != 0 else yellow, fg)
			num += 1
	var hm := []
	for k in 9:
		var a := -PI * 0.5 + k * PI / 8.0
		hm.append(Vector2(hx0 + 6.5 * 0.62 + 0.3 + cos(a) * 0.45, hz + sin(a) * 0.45))
	stroke(hm, y, 0.07, white, fg)
	chalk_loops.append(hm)
	chalk_digit(1, Vector2(hx0 + 6.5 * 0.62 + 0.5, hz - 0.12), Vector2(1, 0), 0.28, y + 0.001, 0.045, white, fg)
	chalk_digit(0, Vector2(hx0 + 6.5 * 0.62 + 0.5, hz + 0.1), Vector2(1, 0), 0.28, y + 0.001, 0.045, white, fg)
	# a wobbly line of stars along the north side of the road, a cat with whiskers by the drain
	var srng := RandomNumberGenerator.new()
	srng.seed = 4507
	for k in 7:
		var sc2 := Vector2(-4.4 + k * 0.9, 5.98 + sin(k * 1.7) * 0.12)
		var r := srng.randf_range(0.17, 0.24)
		var spin := srng.randf_range(-0.3, 0.3)
		var pts := []
		for j in 10:
			var a := -PI * 0.5 + spin + j * TAU / 10.0
			pts.append(sc2 + Vector2(cos(a), sin(a)) * (r if j % 2 == 0 else r * 0.45))
		loop(pts, y, 0.045, [yellow, blue, pink, white][k % 4], fg)
	var cc := CHALK_CAT
	var cbody := []
	for k in 12:
		var a := k * TAU / 12.0
		cbody.append(cc + Vector2(cos(a) * 0.42 + sin(k * 1.9) * 0.02, sin(a) * 0.27))
	loop(cbody, y, 0.06, white, fg)
	var chead := cc + Vector2(0.62, -0.02)
	ring(chead.x, chead.y, 0.22, y, 0.06, white, fg, 12)
	for e in [-1.0, 1.0]:
		stroke([chead + Vector2(0.16, e * 0.1), chead + Vector2(0.36, e * 0.17), chead + Vector2(0.2, e * 0.2)], y, 0.05, white, fg)   # the ears
		qd(chead.x + 0.06, chead.y + e * 0.08, 0.06, 0.06, y + 0.001, green, fg)                                                    # the eyes
		for j in 3:
			stroke([chead + Vector2(-0.04 + j * 0.05, e * 0.06), chead + Vector2(-0.08 + j * 0.09, e * 0.42)], y + 0.001, 0.025, white, fg)   # whiskers
	qd(chead.x - 0.04, chead.y, 0.05, 0.05, y + 0.001, pink, fg)                                                                  # the nose
	stroke([cc + Vector2(-0.4, 0.05), cc + Vector2(-0.68, 0.25), cc + Vector2(-0.7, 0.5), cc + Vector2(-0.55, 0.6)], y, 0.06, white, fg)   # a curly tail
	# a sun with a face, rays round it
	var sc := Vector2(2.5, 6.6)
	blob(sc.x, sc.y, 0.55, y - 0.001, yellow.lerp(C_ROAD, 0.3), fg, 501, 12)
	ring(sc.x, sc.y, 0.6, y, 0.07, yellow, fg, 14)
	for k in 12:
		var a := k * TAU / 12.0
		stroke([sc + Vector2(cos(a), sin(a)) * 0.78, sc + Vector2(cos(a), sin(a)) * (1.15 if k % 2 == 0 else 1.0)], y, 0.07, yellow, fg)
	for ex in [-0.2, 0.2]:
		qd(sc.x + ex, sc.y - 0.15, 0.09, 0.09, y + 0.001, Color(0.25, 0.25, 0.3), fg)
	var sm := []
	for k in 7:
		var a := 0.5 + k * (PI - 1.0) / 6.0
		sm.append(sc + Vector2(cos(a), sin(a)) * 0.3)
	stroke(sm, y + 0.001, 0.06, Color(0.95, 0.45, 0.3), fg)
	# a wobbly dog, big (a child drew it kneeling on the road): body, head, ears, legs, a tail up, a smile
	var dc := Vector2(15.0, 8.4)
	var body := []
	for k in 13:
		var a := k * TAU / 12.0
		body.append(dc + Vector2(cos(a) * 0.75 + sin(k * 2.3) * 0.04, sin(a) * 0.38))
	stroke(body, y, 0.08, pink, fg)
	chalk_loops.append(body)
	var head := []
	for k in 11:
		var a := k * TAU / 10.0
		head.append(dc + Vector2(-0.95, -0.42) + Vector2(cos(a) * 0.3, sin(a) * 0.27))
	stroke(head, y, 0.08, pink, fg)
	chalk_loops.append(head)
	stroke([dc + Vector2(-1.15, -0.62), dc + Vector2(-1.32, -0.3), dc + Vector2(-1.2, -0.2)], y, 0.08, pink, fg)        # a floppy ear
	for k in 4:
		var lx := -0.5 + k * 0.33
		stroke([dc + Vector2(lx, 0.36), dc + Vector2(lx + 0.05 * (k % 2), 0.82)], y, 0.08, pink, fg)
	stroke([dc + Vector2(0.72, -0.1), dc + Vector2(0.98, -0.45), dc + Vector2(1.08, -0.7)], y, 0.08, pink, fg)            # the tail up
	qd(dc.x - 1.02, dc.y - 0.5, 0.08, 0.08, y + 0.001, Color(0.25, 0.25, 0.3), fg)                                        # an eye
	qd(dc.x - 1.25, dc.y - 0.36, 0.11, 0.1, y + 0.001, Color(0.25, 0.25, 0.3), fg)                                        # the nose
	# a goal by the ball, chalked against the south kerb for kicking at: two posts, a bar, a net of crossed lines
	# (step 10, item 4: it was a target of three rings, and with her standing in it it read as a selection ring)
	var gx := 44.2
	var gz := ROAD.y - 0.25
	for e in [-0.9, 0.9]:
		qd(gx + e, gz - 0.45, 0.09, 0.9, y, white, fg)
	qd(gx, gz - 0.9, 1.89, 0.09, y, white, fg)
	for k in 5:
		stroke([Vector2(gx - 0.8 + k * 0.4, gz - 0.85), Vector2(gx - 0.6 + k * 0.4, gz - 0.05)], y, 0.04, blue, fg)
		stroke([Vector2(gx - 0.6 + k * 0.4, gz - 0.85), Vector2(gx - 0.8 + k * 0.4, gz - 0.05)], y, 0.04, blue, fg)
	blob(gx + 1.6, gz - 1.6, 0.11, y + 0.001, pink, fg, 505, 7)          # the spot the kicks are taken from
	# a second drain on the north kerb (iron grate, bars), and a patch of newer tarmac with a sealed edge
	var dz := ROAD.x + KERB_W + 0.22
	qd(31.0, dz, 0.7, 0.4, ROAD_Y + 0.005, C_IRON, "street_ns")
	for k in 5:
		qd(30.72 + k * 0.14, dz, 0.05, 0.36, ROAD_Y + 0.008, Color(0.35, 0.35, 0.37), "street_ns")
	qd(41.0, 6.9, 2.8, 1.3, ROAD_Y + 0.004, Color(0.2, 0.2, 0.22), "street_ns", 0.04)
	for e in [[0.0, -0.66, 2.86, 0.06], [0.0, 0.66, 2.86, 0.06], [-1.41, 0.0, 0.06, 1.36], [1.41, 0.0, 0.06, 1.36]]:
		var bs := Basis(Vector3.UP, 0.04)
		var o: Vector3 = bs * Vector3(e[0], 0, e[1])
		qd(41.0 + o.x, 6.9 + o.z, e[2], e[3], ROAD_Y + 0.005, Color(0.14, 0.14, 0.15), "street_ns", 0.04)

func _green() -> void:
	var gr := "green"
	# the big tree: a thick trunk leaning over the lane, roots, a hollow at the dog's height, a wide crown
	var t := TREE
	g.cyl(0.62, 3.2, t + Vector3(0, 1.6, 0), Color(0.42, 0.32, 0.23), 0.48, 10, gr)
	g.collide(Vector3(1.1, 3.0, 1.1), Transform3D(Basis(), t + Vector3(0, 1.5, 0)))
	g.cyl(0.4, 3.0, t + Vector3(0.3, 4.3, -0.6), Color(0.42, 0.32, 0.23), 0.28, 8, gr, Basis(Vector3.RIGHT, -0.35))
	# two low branches out from under the crown, one over the green, one over the lane: the squirrel's road
	# (HomePlaces.SURFACES "branch_green", "branch_lane"; feet on top), a twig and a leafy tuft at each end
	limb(Vector3(-19.9, 2.7, -9.4), Vector3(-17.4, 3.27, -7.5), 0.16, 0.08, Color(0.42, 0.32, 0.23), gr, 6, true)
	limb(Vector3(-17.9, 3.15, -7.9), Vector3(-17.1, 3.8, -8.6), 0.06, 0.03, Color(0.42, 0.32, 0.23), gr)
	limb(Vector3(-20.0, 2.95, -9.6), Vector3(-18.5, 3.48, -12.4), 0.15, 0.07, Color(0.42, 0.32, 0.23), gr, 6, true)
	limb(Vector3(-18.9, 3.35, -11.7), Vector3(-19.6, 4.0, -12.6), 0.06, 0.03, Color(0.42, 0.32, 0.23), gr)
	g.sphere(0.55, Vector3(-17.0, 3.75, -7.2), TownKinds.C_TREE[1], Vector3(1.0, 0.6, 1.0), 7, 3, gr)
	g.sphere(0.5, Vector3(-18.3, 3.85, -12.8), TownKinds.C_TREE[0], Vector3(1.0, 0.6, 1.0), 7, 3, gr)
	for k in 6:
		var a := k / 6.0 * TAU + 0.3
		g.cyl(0.16, 1.4, t + Vector3(cos(a) * 0.9, 0.12, sin(a) * 0.9), Color(0.4, 0.3, 0.22), 0.08, 5, gr, Basis(Vector3(-sin(a), 0, cos(a)), 1.35))
	B(Vector3(0.5, 0.55, 0.12), t + Vector3(0.3, 0.55, 0.58), Color(0.12, 0.09, 0.07), false, gr, Basis(Vector3.UP, 0.5))   # the hollow
	for c in [Vector3(0, 6.2, -1.2), Vector3(-1.8, 5.6, 0.4), Vector3(1.9, 5.8, -0.2), Vector3(0.6, 6.6, -3.2), Vector3(-0.6, 5.4, 1.6)]:
		g.sphere(2.3, t + c, TownKinds.C_TREE[int(c.x * 3.0 + 9.0) % 3], Vector3(1.0, 0.75, 1.0), 9, 4, gr)
	# a rope swing? no: that is her garden's. Conkers under the tree, leaves
	for k in 9:
		g.sphere(0.04, t + Vector3(cos(k * 2.1) * 1.8, 0.04, sin(k * 2.1) * 1.6), Color(0.5, 0.25, 0.12), Vector3.ONE, 5, 3, gr + "_fine")
	# the bench facing the tree, the noticeboard, a bin for dog bags. The bench is slats on two cast-iron
	# ends (a front leg, a back leg rising to the back, an arm): it was a plank on two black boxes, and it is
	# the thing nearest the lens in the worst view on purpose (from the bench, looking back)
	var b := BENCH
	g.collide(Vector3(1.6, 0.06, 0.45), Transform3D(Basis(), b + Vector3(0, 0.46, 0)))
	for k in 3:
		B(Vector3(1.62, 0.045, 0.13), b + Vector3(0, 0.47, -0.15 + k * 0.15), C_WOOD.darkened(0.04 * k), false, gr)
	for k in 2:
		B(Vector3(1.62, 0.12, 0.035), b + Vector3(0, 0.68 + k * 0.17, 0.215 + k * 0.025), C_WOOD.darkened(0.06 * k), false, gr, Basis(Vector3.RIGHT, -0.15))
	for sx in [-0.74, 0.74]:
		B(Vector3(0.06, 0.46, 0.06), b + Vector3(sx, 0.23, -0.17), C_IRON, false, gr)
		B(Vector3(0.06, 0.94, 0.06), b + Vector3(sx, 0.47, 0.2), C_IRON, false, gr, Basis(Vector3.RIGHT, -0.15))
		B(Vector3(0.07, 0.05, 0.46), b + Vector3(sx, 0.66, 0.0), C_IRON, false, gr)
	B(Vector3(0.5, 0.03, 0.12), b + Vector3(0, 0.77, 0.255), C_BRASS, false, gr + "_fine", Basis(Vector3.RIGHT, -0.15))      # a plaque, no words
	var nb := Vector3(-22.6, 0.0, 6.0)
	for sx in [-0.7, 0.7]:
		B(Vector3(0.1, 1.9, 0.1), nb + Vector3(0, 0.95, sx), C_WOOD_D, true, gr)
	B(Vector3(0.08, 1.0, 1.6), nb + Vector3(0, 1.4, 0), C_WOOD_D, false, gr)
	B(Vector3(0.05, 0.85, 1.42), nb + Vector3(0.04, 1.4, 0), Color(0.62, 0.5, 0.36), false, gr)
	_roof(1.8, 0.5, 0.2, nb + Vector3(0, 1.9, 0), C_SLATE, Basis(Vector3.UP, PI * 0.5), 0.05, gr)
	for k in 4:
		B(Vector3(0.02, 0.3, 0.24), nb + Vector3(0.07, 1.5 + (k % 2) * 0.12, -0.45 + k * 0.3), [Color(0.95, 0.9, 0.6), Color(0.95, 0.95, 0.95), Color(0.65, 0.8, 0.95), Color(0.98, 0.7, 0.6)][k], false, gr + "_fine")
	g.cyl(0.18, 0.75, Vector3(-18.2, 0.375, -2.4), Color(0.25, 0.45, 0.3), 0.2, 8, gr)
	# a gravel path across the green from the street to the lane, the churchyard wall (closing the west)
	GQ(-18.5, -4.0, 1.4, 22.0, 0.004, Color(0.66, 0.6, 0.5), gr)
	wall_z(LANE.x - 0.4, BACK_S + 0.4, WEST - 0.5, WEST, 2.4, Color(0.6, 0.58, 0.52), "ring")
	# the closed iron gate in it, with the church path beyond
	var gz := 4.0
	for k in 9:
		B(Vector3(0.05, 1.9, 0.05), Vector3(WEST + 0.06, 0.95, gz - 1.0 + k * 0.25), C_IRON, false, gr)
	B(Vector3(0.06, 0.06, 2.1), Vector3(WEST + 0.06, 1.9, gz), C_IRON, false, gr)
	B(Vector3(0.06, 0.06, 2.1), Vector3(WEST + 0.06, 0.25, gz), C_IRON, false, gr)
	# the churchyard wall is not a blank: buttresses every 6 m, a moss band at its foot, ivy over it, a
	# lych-gate roof over the iron gate, a yew and a headstone's top showing over it
	var cs := Color(0.6, 0.58, 0.52)
	var bz := LANE.x + 2.0
	while bz < BACK_S - 1.0:
		if absf(bz - gz) > 2.0:
			B(Vector3(0.45, 1.9, 0.7), Vector3(WEST + 0.2, 0.95, bz), cs.darkened(0.08), true, "green_ns")
			_roof(0.7, 0.5, 0.35, Vector3(WEST + 0.2, 1.9, bz), cs.darkened(0.15), Basis(Vector3.UP, PI * 0.5), 0.02, "green_ns")
		bz += 6.0
	GQ(WEST + 0.35, (LANE.x + BACK_S) * 0.5, 0.7, BACK_S - LANE.x, 0.006, Color(0.3, 0.42, 0.22), "green_ns")
	B(Vector3(0.04, 0.35, BACK_S - LANE.x - 0.4), Vector3(WEST + 0.03, 0.18, (LANE.x + BACK_S) * 0.5), Color(0.34, 0.44, 0.26), false, "green_ns")
	for c in [-11.0, -5.0, 12.0, 19.0]:
		for k in 6:
			g.sphere(0.34, Vector3(WEST + 0.1, 1.2 + sin(k * 1.7) * 0.6, c + (k - 3) * 0.4), C_LEAF.darkened(0.1 * (k % 3)), Vector3(0.35, 1.0, 1.1), 6, 3, "green_ns")
	for sx in [-0.2, 0.2]:
		B(Vector3(0.3, 2.6, 0.3), Vector3(WEST + 0.3 + sx * 3.0, 1.3, gz - 1.25), C_WOOD_D, true, "green_ns")
		B(Vector3(0.3, 2.6, 0.3), Vector3(WEST + 0.3 + sx * 3.0, 1.3, gz + 1.25), C_WOOD_D, true, "green_ns")
	_roof(3.0, 2.0, 0.9, Vector3(WEST + 0.3, 2.6, gz), C_TILE, Basis(Vector3.UP, PI * 0.5), 0.25, "green_ns")
	# the red telephone kiosk on the green's corner by the street, and a dog's drinking bowl under a tap
	var kp := Vector3(-22.2, 0.0, 11.2)
	B(Vector3(0.95, 2.5, 0.95), kp + Vector3(0, 1.25, 0), C_RED, true, "green_ns")
	_roof(1.05, 1.05, 0.25, kp + Vector3(0, 2.5, 0), C_RED.darkened(0.1), Basis(), 0.04, "green_ns")
	for side in [Vector3(0, 0, -0.49), Vector3(0.49, 0, 0)]:
		for r in 3:
			B(Vector3(0.62 if side.x == 0.0 else 0.02, 0.42, 0.02 if side.x == 0.0 else 0.62), kp + side + Vector3(0, 0.9 + r * 0.48, 0), C_GLASS.lightened(0.25), false, "green_ns")
	B(Vector3(0.6, 0.12, 0.02), kp + Vector3(0, 2.3, -0.5), C_FRAME, false, "green_ns")
	g.cyl(0.04, 0.9, Vector3(-21.0, 0.45, 12.0), C_METAL, -1.0, 6, "green_ns")
	g.cyl(0.2, 0.06, Vector3(-21.0, 0.03, 11.7), Color(0.75, 0.75, 0.78), 0.17, 10, "green_ns")
	# molehills on the lawn
	for mp in [Vector3(-21.5, 0, -4.0), Vector3(-20.6, 0, -3.1), Vector3(-22.3, 0, 1.6), Vector3(-12.0, 0, -6.0)]:
		g.sphere(0.28, mp, C_SOIL, Vector3(1, 0.5, 1), 7, 3, gr)
	# the green's south end: the churchyard wall turns (closing the corner behind the gardener's)
	wall_x(WEST - 0.5, STREET_W, BACK_S, BACK_S + 0.4, 2.4, Color(0.6, 0.58, 0.52), "ring")
	# a hedge between the green and the gardener's (inside: 1.3 m)
	B(Vector3(0.8, 1.3, FRONT_S - PAVE_S.y), Vector3(STREET_W - 0.4, 0.65, (PAVE_S.y + FRONT_S) * 0.5), C_HEDGE, true, gr)
	B(Vector3(0.8, 1.8, BACK_S - FRONT_S), Vector3(STREET_W - 0.4, 0.9, (FRONT_S + BACK_S) * 0.5), C_HEDGE, true, gr)
	_green_worn()

## An irregular flat patch on the ground (worn grass, a bald patch, a lusher or a drier bit of lawn): a fan
## with a ragged edge, so it never reads as a rectangle.
func blob(cx: float, cz: float, r: float, y: float, col: Color, grp: String, sd: int, n := 7, squash := 1.0, yaw := 0.0) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = sd
	var bs := Basis(Vector3.UP, yaw)
	var v := PackedVector3Array([Vector3(cx, y, cz)])
	var nr := PackedVector3Array([Vector3.UP])
	var ix := PackedInt32Array()
	for k in n:
		var a := k * TAU / n
		var rr := r * rng.randf_range(0.55, 1.25)
		v.append(Vector3(cx, y, cz) + bs * Vector3(cos(a) * rr, 0, sin(a) * rr * squash))
		nr.append(Vector3.UP)
	for k in n:
		ix.append_array([0, k + 1, (k + 1) % n + 1])       # wound as T winds a face up (the engine's front faces)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v
	arr[Mesh.ARRAY_NORMAL] = nr
	arr[Mesh.ARRAY_INDEX] = ix
	g._add(arr, Transform3D(), col, grp)                 # one call a patch (a call a triangle cost the build ~0.1 ms each)

## A flat quad on the plane x = xf (stones on a wall running along z), facing +x (face 1) or -x.
func QX(cz: float, cy: float, w: float, h: float, xf: float, col: Color, grp: String, face := 1.0) -> void:
	var a := Vector3(xf, cy - h * 0.5, cz - w * 0.5)
	var b := Vector3(xf, cy - h * 0.5, cz + w * 0.5)
	var c := Vector3(xf, cy + h * 0.5, cz + w * 0.5)
	var d := Vector3(xf, cy + h * 0.5, cz - w * 0.5)
	T(a, b, c, Vector3(face, 0, 0), col, grp)
	T(a, c, d, Vector3(face, 0, 0), col, grp)

## THE GREEN IS USED (5 Dec: standing on it, it read as a set, "a flat lawn of one colour with props on
## it"): the lawn is never one green (lusher by the walls and in the tree's shade, drier in the open), the
## grass is worn where people walk (ragged edges along the gravel path, a desire line cut across from the
## street's corner to the bench and the tree, a bald patch under the bench where feet go, bare earth round
## the tree's roots, mud by the dog's bowl under the tap), the churchyard wall is laid stone, not a blank,
## and the churchyard's tallest stones show over it. All flat or far: no shadow ("_ns").
func _green_worn() -> void:
	var ns := "green_ns"
	var rng := RandomNumberGenerator.new()
	rng.seed = 2025
	var lush := C_GRASS.darkened(0.13)
	var dry := C_GRASS.lerp(Color(0.5, 0.52, 0.3), 0.3)
	var worn := C_GRASS.lerp(Color(0.4, 0.37, 0.25), 0.35)        # trodden grass is darker and browner than lawn,
	var earth := C_GRASS.lerp(Color(0.38, 0.3, 0.2), 0.7)         # never paler (pale read as spilt paint in the sun);
	                                                              # close to the lawn, ragged: stronger read as cut-outs
	# the lawn's tones: lush along the churchyard wall and the corner's hedge, dry patches in the open
	for k in 9:
		blob(WEST + 1.6 + rng.randf_range(0, 1.2), LANE.x + 2.0 + k * 4.4, rng.randf_range(1.2, 1.8), 0.003, lush, ns, 300 + k, 7, 1.6)
	for k in 6:
		blob(rng.randf_range(-15.5, -10.0), rng.randf_range(LANE.y + 1.0, PAVE_N.x - 1.0), rng.randf_range(0.9, 1.6), 0.003, dry, ns, 320 + k)
	for k in 4:
		blob(rng.randf_range(WEST + 3.0, STREET_W - 1.0), rng.randf_range(PAVE_N.y, PAVE_S.y + 4.0), rng.randf_range(0.9, 1.5), 0.003, dry, ns, 330 + k)
	# the big tree's shade, and the earth worn bare round its roots
	blob(TREE.x + 1.2, TREE.z + 1.0, 3.4, 0.004, C_GRASS.darkened(0.24), ns, 340, 10, 0.8)
	for k in 6:
		var a := k * TAU / 6.0 + 0.5
		blob(TREE.x + cos(a) * 1.1, TREE.z + sin(a) * 1.1, 0.7, 0.008, earth.darkened(0.04 * (k % 2)), ns, 350 + k, 9)
	# ragged worn edges along both sides of the gravel path (the path is at x -18.5, 1.4 wide)
	var z := -14.6
	while z < 6.8:
		for side in [-1.0, 1.0]:
			blob(-18.5 + side * rng.randf_range(0.55, 0.8), z, rng.randf_range(0.3, 0.45), 0.003, worn, ns, int(z * 10.0) + int(side * 500.0), 9)
		z += 1.25
	# the desire line: from the street's north-west corner across the grass to the bench, and on to the tree
	var line := [Vector2(STREET_W + 0.3, PAVE_N.x + 0.4), Vector2(BENCH.x + 0.4, BENCH.z - 0.6), Vector2(TREE.x + 1.4, TREE.z + 1.6)]
	for s in line.size() - 1:
		var a: Vector2 = line[s]
		var e: Vector2 = line[s + 1]
		var n := int(a.distance_to(e) / 0.55)
		for k in n:
			var p := a.lerp(e, (k + 0.5) / n)
			blob(p.x + rng.randf_range(-0.08, 0.08), p.y, rng.randf_range(0.26, 0.36), 0.006, worn, ns, 400 + s * 50 + k, 9)
			if k % 3 == 1:
				blob(p.x, p.y, 0.14, 0.008, earth, ns, 460 + s * 50 + k, 7)
	# under the bench: feet have worn the grass to earth
	blob(BENCH.x, BENCH.z - 0.55, 0.75, 0.008, earth, ns, 480, 10, 0.55)
	blob(BENCH.x, BENCH.z - 0.5, 1.15, 0.005, worn, ns, 481, 8, 0.6)
	# mud under the dog's tap by the kiosk, two paw prints in it
	blob(-21.0, 11.75, 0.55, 0.008, earth.darkened(0.15), ns, 490, 7)
	for k in 2:
		blob(-20.7 + k * 0.18, 12.25 + k * 0.22, 0.06, 0.01, earth.darkened(0.35), ns, 491 + k, 5)
	# the churchyard wall, laid stone: courses, stones of a few tones, the mortar lines
	var cs := Color(0.6, 0.58, 0.52)
	var wz := LANE.x + 0.1
	var gate_z := 4.0
	for k in 5:
		QX((LANE.x + BACK_S) * 0.5, 0.55 + k * 0.4, BACK_S - LANE.x - 0.2, 0.022, WEST + 0.004, cs.darkened(0.2), "wall_ns")
	for row in 4:
		wz = LANE.x + 0.1 + rng.randf_range(0.0, 0.5)
		while wz < BACK_S - 0.8:
			var w := rng.randf_range(0.35, 0.7)
			var mz := fmod(wz + w * 0.5 - (LANE.x + 2.0) + 60.0, 6.0)
			if absf(wz - gate_z) > 1.6 and mz > 0.5 and mz < 5.5:
				QX(wz + w * 0.5, 0.75 + row * 0.4, w - 0.04, 0.34, WEST + 0.006, cs.lerp([Color(0.52, 0.5, 0.46), Color(0.68, 0.64, 0.56), Color(0.58, 0.55, 0.47)][rng.randi() % 3], 0.6), "wall_ns")
			wz += w * rng.randf_range(1.3, 2.6)
	# over the wall: the churchyard's tallest stones (an obelisk, a cross, a stone angel's plinth and wings)
	g.cyl(0.32, 3.4, Vector3(WEST - 2.2, 1.7, -6.5), Color(0.7, 0.68, 0.62), 0.12, 4, "far")
	B(Vector3(0.22, 3.1, 0.22), Vector3(WEST - 1.8, 1.55, 9.5), Color(0.66, 0.64, 0.6), false, "far")
	B(Vector3(0.22, 0.2, 0.9), Vector3(WEST - 1.8, 2.7, 9.5), Color(0.66, 0.64, 0.6), false, "far")
	B(Vector3(0.6, 2.4, 0.6), Vector3(WEST - 2.6, 1.2, 17.0), Color(0.62, 0.6, 0.55), false, "far")
	g.sphere(0.32, Vector3(WEST - 2.6, 2.75, 17.0), Color(0.74, 0.72, 0.68), Vector3(1, 1.3, 1), 6, 3, "far")
	for sz in [-1.0, 1.0]:
		B(Vector3(0.12, 0.7, 0.5), Vector3(WEST - 2.6, 2.95, 17.0 + sz * 0.38), Color(0.74, 0.72, 0.68), false, "far", Basis(Vector3.RIGHT, sz * 0.5))

# ---------------------------------------------------------------- H. the back lane
func _lane() -> void:
	var gr := "lane"
	# its north wall (the closing line: 2 m, a sloped coping), the back gates of the houses beyond in it
	wall_x(WEST - 0.5, V0, LANE.x - 0.4, LANE.x, 2.0, C_BRICK2, "ring")
	for gx in [-4.0, 8.0, 21.0, 34.0, 45.0]:
		B(Vector3(1.0, 1.75, 0.06), Vector3(gx, 0.9, LANE.x + 0.04), [C_WOOD, Color(0.3, 0.45, 0.4), Color(0.55, 0.3, 0.25)][int(gx) % 3], false, gr)
		B(Vector3(0.06, 0.06, 0.06), Vector3(gx + 0.35, 0.95, LANE.x + 0.09), C_IRON, false, gr)
	# ivy over the wall in places, weeds at its foot
	for c in [-10.0, 3.0, 15.0, 27.0, 40.0]:
		for k in 6:
			g.sphere(0.32, Vector3(c + (k - 3) * 0.35, 1.2 + sin(k * 1.7) * 0.5, LANE.x + 0.08), C_LEAF.darkened(0.1 * (k % 3)), Vector3(1.1, 1.0, 0.35), 6, 3, gr)
	# the lost glove on a gatepost (the gardener's: sniff vision says so)
	B(Vector3(0.12, 0.18, 0.05), Vector3(8.6, 1.85, LANE.x + 0.1), Color(0.75, 0.55, 0.3), false, gr + "_fine")
	# the gap's worn track: bare earth down the lane's middle to the hole, scuffed by paws
	GQ(V0 - 3.5, (LANE.x + LANE.y) * 0.5, 7.0, 0.9, 0.008, C_EARTH, gr)
	GQ(V0 - 0.8, (LANE.x + LANE.y) * 0.5, 1.6, 2.0, 0.009, C_EARTH.darkened(0.1), gr)
	for k in 7:
		GQ(V0 - 6.5 + k * 0.85, (LANE.x + LANE.y) * 0.5 + (0.15 if k % 2 == 0 else -0.15), 0.16, 0.2, 0.012, C_EARTH.darkened(0.45), gr + "_fine")
	_lane_used()

## THE BACK LANE IS A LANE (5 Dec: "a brown corridor"): the gutter down the middle is a channel of dark setts with
## two grates, the back gates differ (a ledged plank gate, a tall one with a round top, an iron one with bars, one
## left ajar, a number painted on each), a bike leans on a wall, ivy pours over the north wall and red valerian
## grows out of it, weeds line both walls' feet, a water butt and a broken chair wait by a gate. All of it the
## lane's small things ("lane_fine": not drawn from outside the lane, the walls are the screens) but the ivy.
func _lane_used() -> void:
	var lf := "lane_fine"
	var mid := (LANE.x + LANE.y) * 0.5
	var rng := RandomNumberGenerator.new()
	rng.seed = 2412
	# the gutter: a channel of darker setts down the middle, two grates
	qd((STREET_W + V0 - 7.0) * 0.5, mid, V0 - 7.0 - STREET_W, 0.36, 0.007, C_COBBLE.darkened(0.3), lf)
	for gx in [2.0, 30.0]:
		qd(gx, mid, 0.5, 0.36, 0.009, C_IRON, lf)
		for k in 4:
			qd(gx - 0.18 + k * 0.12, mid, 0.04, 0.3, 0.011, Color(0.35, 0.35, 0.37), lf)
	# the gates differ: each gate in the north wall gets its own look
	for i in 5:
		var gx: float = [-4.0, 8.0, 21.0, 34.0, 45.0][i]
		var zg := LANE.x + 0.08
		match i:
			0:   # ledged and braced planks, a diagonal brace, a number
				for k in 2:
					B(Vector3(0.96, 0.1, 0.05), Vector3(gx, 0.35 + k * 1.05, zg + 0.03), C_WOOD.darkened(0.2), false, lf)
				B(Vector3(0.08, 1.2, 0.05), Vector3(gx, 0.9, zg + 0.035), C_WOOD.darkened(0.2), false, lf, Basis(Vector3.BACK, 0.72))
			1:   # tall with a round top
				g.sphere(0.5, Vector3(gx, 1.78, LANE.x + 0.04), Color(0.3, 0.45, 0.4), Vector3(1.0, 0.45, 0.06), 8, 3, "lane")
			2:   # an iron gate with bars, the yard's green showing through
				B(Vector3(0.9, 1.6, 0.04), Vector3(gx, 0.85, LANE.x + 0.02), Color(0.3, 0.42, 0.25), false, lf)
				for k in 7:
					B(Vector3(0.04, 1.75, 0.04), Vector3(gx - 0.42 + k * 0.14, 0.9, zg + 0.04), C_IRON, false, lf)
			3:   # left ajar: a dark slot of the yard beyond, the gate swung in
				B(Vector3(0.3, 1.7, 0.04), Vector3(gx + 0.38, 0.88, zg + 0.035), Color(0.08, 0.08, 0.07), false, lf)
			4:   # painted bright, a cat flap at the foot
				B(Vector3(0.96, 1.75, 0.05), Vector3(gx, 0.9, zg + 0.02), Color(0.85, 0.65, 0.2), false, lf)
				B(Vector3(0.22, 0.2, 0.02), Vector3(gx - 0.2, 0.2, zg + 0.055), Color(0.25, 0.25, 0.27), false, lf)
		qv(gx, 1.45, 0.14, 0.12, zg + 0.07, [C_FRAME, C_FRAME, C_BRASS, C_FRAME, C_IRON][i], lf, 1.0)
	# a bike leaning on the wall by the second gate (wheels, frame, a basket)
	var bk := Vector3(10.0, 0.0, LANE.x + 0.35)
	for wx in [-0.52, 0.52]:
		g.cyl(0.32, 0.035, bk + Vector3(wx, 0.33, 0.0), C_IRON, -1.0, 12, lf, Basis(Vector3.BACK, PI * 0.5) * Basis(Vector3.UP, PI * 0.5))
	B(Vector3(1.0, 0.04, 0.04), bk + Vector3(0, 0.55, 0), Color(0.2, 0.5, 0.75), false, lf, Basis(Vector3.BACK, 0.08))
	B(Vector3(0.04, 0.5, 0.04), bk + Vector3(-0.2, 0.55, 0), Color(0.2, 0.5, 0.75), false, lf, Basis(Vector3.BACK, -0.35))
	B(Vector3(0.04, 0.45, 0.04), bk + Vector3(0.38, 0.6, 0), Color(0.2, 0.5, 0.75), false, lf, Basis(Vector3.BACK, 0.3))
	B(Vector3(0.3, 0.2, 0.26), bk + Vector3(0.62, 0.88, 0), Color(0.72, 0.55, 0.3), false, lf)
	B(Vector3(0.2, 0.05, 0.1), bk + Vector3(-0.3, 0.83, 0), Color(0.15, 0.15, 0.16), false, lf)
	# ivy pouring over the north wall (seen from the street over the houses' roofs? no: from the lane and the green)
	for c in [-13.0, 6.0, 24.0, 37.0]:
		for k in 9:
			var a := k * 0.7
			g.sphere(0.28, Vector3(c + sin(a) * 0.9 + (k - 4) * 0.12, 2.1 - k * 0.17 + absf(sin(a)) * 0.2, LANE.x + 0.1), C_LEAF.darkened(0.08 * (k % 3)), Vector3(1.2, 0.9, 0.35), 6, 3, lf)
	# red valerian out of the wall's joints, weeds along both walls' feet
	for k in 5:
		var vx := -8.0 + k * 11.0
		g.sphere(0.16, Vector3(vx, 1.3 + (k % 2) * 0.3, LANE.x + 0.12), C_LEAF.lightened(0.1), Vector3(1.4, 0.8, 0.5), 5, 3, lf)
		for m in 3:
			g.sphere(0.06, Vector3(vx - 0.12 + m * 0.12, 1.42 + (k % 2) * 0.3 + (m % 2) * 0.05, LANE.x + 0.16), Color(0.85, 0.3, 0.35), Vector3.ONE, 5, 3, lf)
	var x := STREET_W + 0.6
	while x < V0 - 1.0:
		for side in [LANE.x + 0.12, LANE.y - 0.12]:
			if rng.randf() < 0.45:
				qd(x + rng.randf_range(-0.3, 0.3), side, rng.randf_range(0.3, 0.8), 0.16, 0.008, Color(0.32, 0.45, 0.22).lerp(Color(0.45, 0.52, 0.25), rng.randf()), lf, rng.randf_range(-0.1, 0.1))
				if rng.randf() < 0.35:
					g.sphere(0.09, Vector3(x, 0.06, side), C_LEAF.lightened(0.05), Vector3(1.2, 1.4, 1.0), 5, 2, lf)
		x += 0.9
	# a water butt and a broken chair by the third gate
	g.cyl(0.3, 0.85, Vector3(22.0, 0.425, LANE.x + 0.45), Color(0.25, 0.35, 0.3), 0.32, 10, lf)
	B(Vector3(0.42, 0.04, 0.4), Vector3(19.6, 0.42, LANE.x + 0.5), C_WOOD, false, lf, Basis(Vector3.BACK, 0.12))
	for k in 3:
		B(Vector3(0.04, 0.42, 0.04), Vector3(19.42 + (k % 2) * 0.36, 0.21, LANE.x + 0.32 + (k / 2) * 0.36), C_WOOD_D, false, lf)
	B(Vector3(0.42, 0.45, 0.04), Vector3(19.6, 0.68, LANE.x + 0.3), C_WOOD, false, lf, Basis(Vector3.RIGHT, -0.25))

## THE LOCK-UP YARD IS A YARD (5 Dec: "a beige sandpit"): old concrete in slabs with dark joints, cracks with weeds
## in them, oil stains where cars once stood, a tyre lying flat, puddle marks, moss at the walls' feet, and the
## loose board of the gap seen from the yard (the gap's own cue: TownGapCue). Flat things batched, no shadow.
func _yard_used() -> void:
	var yf := "lockup_fine"
	var yn := "lockup_fine"      # flat marks: not drawn past 22 m like the yard's small things
	var rng := RandomNumberGenerator.new()
	rng.seed = 3203
	# slab joints every 3 m both ways
	var x := YARD.x + 3.0
	while x < V0:
		qd(x, (-12.0 + PAVE_N.x) * 0.5, 0.05, PAVE_N.x + 12.0, 0.004, Color(0.36, 0.35, 0.33), yn)
		x += 3.0
	for z in [-6.0, -3.0, 0.0]:
		qd((YARD.x + V0) * 0.5, z, V0 - YARD.x, 0.05, 0.004, Color(0.36, 0.35, 0.33), yn)
	# slabs a shade apart
	for k in 10:
		qd(YARD.x + 1.5 + (k % 6) * 3.0 + 0.0, -4.5 + (k / 6) * 3.0, 2.9, 2.9, 0.003, Color(0.52, 0.51, 0.48).darkened(rng.randf_range(-0.06, 0.08)), yn)
	# oil stains where cars stood in front of the lock-ups (dark, irregular, two or three)
	for c in [Vector2(37.6, -5.4), Vector2(41.9, -5.0), Vector2(46.0, -5.6), Vector2(44.5, -2.2)]:
		blob(c.x, c.y, rng.randf_range(0.45, 0.7), 0.006, Color(0.2, 0.2, 0.21), yn, int(c.x * 7.0), 9, 0.7)
		blob(c.x + 0.2, c.y + 0.1, 0.22, 0.008, Color(0.14, 0.14, 0.16), yn, int(c.x * 7.0) + 1, 7)
	# cracks (zig-zags) with weeds in them; moss along the walls' feet
	for k in 6:
		var p := Vector2(rng.randf_range(YARD.x + 1.5, V0 - 2.0), rng.randf_range(-6.0, 1.5))
		var pts := [p]
		for m in 5:
			p += Vector2(rng.randf_range(0.3, 0.6), rng.randf_range(-0.35, 0.35))
			pts.append(p)
		stroke(pts, 0.007, 0.04, Color(0.25, 0.25, 0.24), yn)
		for m in [1, 3]:
			var q: Vector2 = pts[m]
			g.sphere(0.1, Vector3(q.x, 0.05, q.y), C_LEAF.lightened(0.08), Vector3(1.3, 1.1, 1.0), 5, 2, yf)
			g.sphere(0.07, Vector3(q.x + 0.12, 0.05, q.y + 0.05), C_LEAF, Vector3(1.0, 1.4, 1.0), 5, 2, yf)
	for k in 14:
		qd(YARD.x + 0.25, -11.0 + k * 1.0, 0.25, rng.randf_range(0.5, 0.95), 0.006, Color(0.33, 0.44, 0.22), yn)
	for k in 10:
		qd(YARD.x + 0.4 + k * 1.6, PAVE_N.x - 0.22, rng.randf_range(0.6, 1.2), 0.2, 0.006, Color(0.35, 0.46, 0.23), yn)
	# a tyre lying flat near the drum, a dried puddle's ring
	g.cyl(0.38, 0.2, Vector3(48.6, 0.1, 0.4), C_IRON, -1.0, 12, "lockup")
	g.cyl(0.2, 0.21, Vector3(48.6, 0.1, 0.4), Color(0.42, 0.42, 0.4), -1.0, 10, yf)
	blob(39.0, -1.0, 1.0, 0.005, Color(0.45, 0.44, 0.42), yn, 777, 10, 0.6)

# ---------------------------------------------------------------- the north houses: the postman's, the quiet house
func _north_houses() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 41
	for k in 2:
		var p: Vector2 = [POSTMAN, QUIET][k]
		var gr: String = ["postman", "quiet"][k]
		var col: Color = [WALLS[0], WALLS[2]][k]
		house(p.x, p.y, HOUSE_Z.x, HOUSE_Z.y, 5.6, col, [C_SLATE, C_TILE][k], gr)
		var xd: float = p.x + 2.2
		door(xd, HOUSE_Z.y, 1.0, DOORS[k], [7, 9][k], gr)
		window(p.x + 6.2, 1.45, HOUSE_Z.y, 1.0, 2.0, 1.2, gr, true, rng)
		window(p.x + 2.4, 4.2, HOUSE_Z.y, 1.0, 1.3, 1.1, gr)
		window(p.x + 6.6, 4.2, HOUSE_Z.y, 1.0, 1.3, 1.1, gr, k == 0, rng)
		# the back: a door, a small window
		B(Vector3(0.9, 2.0, 0.06), Vector3(p.x + 7.5, 1.0, HOUSE_Z.x - 0.03), DOORS[(k + 2) % 6], false, gr)
		window(p.x + 4.0, 1.6, HOUSE_Z.x, -1.0, 0.9, 0.8, gr)
		# front walls with a gate gap, the path to the step
		low_wall(p.x, p.y, PAVE_N.x + 0.12, xd - 0.55, xd + 0.55, gr)
		GQ(xd, (HOUSE_Z.y + PAVE_N.x) * 0.5, 1.0, PAVE_N.x - HOUSE_Z.y, 0.006, C_STONE, gr)
		if k == 0:
			_front_dress({"xa": p.x, "xb": p.y, "zf": HOUSE_Z.y, "face": 1.0, "door": xd, "win": [p.x + 6.2, 2.0], "up": [[p.x + 2.4, 1.3], [p.x + 6.6, 1.3]], "up_y": 4.2,
				"brick": Color(0.6, 0.36, 0.28), "render": Color(0.84, 0.66, 0.54), "grp": gr, "who": "postman"})
		# the party wall between the plots (front: 1 m; back yard: 1.8 m)
		if k == 1:
			B(Vector3(0.25, 1.0, PAVE_N.x - HOUSE_Z.y), Vector3(p.x, 0.5, (HOUSE_Z.y + PAVE_N.x) * 0.5), C_BRICK, true, gr)
			wall_z(-12.0, HOUSE_Z.x, p.x - 0.12, p.x + 0.12, 1.8, C_BRICK, gr)
		# the back yard's wall on the lane, with an open back gate
		var bg: float = p.x + 1.5
		wall_x(p.x, bg, -12.0, -11.75, 1.8, C_BRICK, gr)
		wall_x(bg + 1.1, p.y, -12.0, -11.75, 1.8, C_BRICK, gr)
		B(Vector3(0.06, 1.7, 1.0), Vector3(bg + 0.05, 0.88, -11.35), C_WOOD, false, gr, Basis(Vector3.UP, 0.4))
	# the postman's front: his bike by the door with its basket, a washing line (socks up high), the step he sits on
	var pf := "postman_fine"
	var bx := POSTMAN.x + 3.6
	for wx in [-0.55, 0.55]:
		g.cyl(0.34, 0.04, Vector3(bx + wx, 0.36, HOUSE_Z.y + 0.45), C_IRON, -1.0, 12, "postman", Basis(Vector3.BACK, PI * 0.5) * Basis(Vector3.UP, PI * 0.5))
	B(Vector3(1.1, 0.05, 0.05), Vector3(bx, 0.62, HOUSE_Z.y + 0.45), C_RED, false, "postman")
	B(Vector3(0.05, 0.4, 0.05), Vector3(bx - 0.3, 0.6, HOUSE_Z.y + 0.45), C_RED, false, "postman")
	B(Vector3(0.36, 0.26, 0.3), Vector3(bx + 0.62, 0.78, HOUSE_Z.y + 0.45), Color(0.72, 0.55, 0.3), false, "postman")
	B(Vector3(0.3, 0.06, 0.3), Vector3(bx + 0.62, 0.86, HOUSE_Z.y + 0.45), Color(0.95, 0.92, 0.85), false, pf)     # letters in it
	# (his washing line across the front garden, socks up high, is the kit's: it moves)
	# the step he sits on to eat his sandwich: a cushion on it, a flask
	B(Vector3(0.45, 0.06, 0.35), Vector3(POSTMAN.x + 2.2, 0.19, HOUSE_Z.y + 0.3), Color(0.75, 0.3, 0.28), false, "postman_fine")
	g.cyl(0.05, 0.26, Vector3(POSTMAN.x + 2.75, 0.29, HOUSE_Z.y + 0.32), Color(0.2, 0.45, 0.35), -1.0, 8, "postman_fine")
	# the quiet house: curtains drawn, milk on the step, a newspaper, bins by the gate (people out all day)
	var qf := "quiet_fine"
	B(Vector3(1.9, 1.1, 0.02), Vector3(QUIET.x + 6.2, 1.45, HOUSE_Z.y + 0.05), Color(0.75, 0.62, 0.45), false, qf)
	for k in 3:
		B(Vector3(0.1, 0.2, 0.1), Vector3(QUIET.x + 1.7 + k * 0.14, 0.26, HOUSE_Z.y + 0.33), Color(0.97, 0.97, 0.95), false, qf)
		B(Vector3(0.07, 0.04, 0.07), Vector3(QUIET.x + 1.7 + k * 0.14, 0.38, HOUSE_Z.y + 0.33), [Color(0.85, 0.2, 0.2), Color(0.2, 0.4, 0.85), Color(0.8, 0.7, 0.2)][k], false, qf)
	B(Vector3(0.36, 0.06, 0.26), Vector3(QUIET.x + 2.6, 0.19, HOUSE_Z.y + 0.3), Color(0.9, 0.9, 0.86), false, qf, Basis(Vector3.UP, 0.3))

# ---------------------------------------------------------------- the lock-up yard
func _yard() -> void:
	var gr := "lockup"
	# its west wall (the quiet house's side), its lane wall with a wide gate, its street fence with an open gate
	wall_z(-12.0, PAVE_N.x, YARD.x - 0.12, YARD.x + 0.12, 1.8, C_BRICK, gr)
	wall_x(YARD.x, 49.0, -12.0, -11.75, 1.8, C_BRICK, gr)       # its lane side: open at the east end, by the gap
	for fx in [[YARD.x, 40.0], [44.0, YARD.y]]:
		var a: float = fx[0]
		var b: float = fx[1]
		B(Vector3(b - a, 1.6, 0.1), Vector3((a + b) * 0.5, 0.8, PAVE_N.x + 0.1), C_WOOD_D, true, gr)
		var x := a + 0.1
		while x < b:
			B(Vector3(0.12, 1.75, 0.04), Vector3(x, 0.87, PAVE_N.x + 0.17), C_WOOD, false, gr)
			x += 0.3
	# the gate, swung open on the street
	for k in 6:
		B(Vector3(0.1, 1.5, 0.04), Vector3(40.2, 0.75, PAVE_N.x - 0.3 - k * 0.32), C_WOOD, false, gr)
	B(Vector3(0.05, 0.1, 1.9), Vector3(40.2, 1.2, PAVE_N.x - 1.0), C_WOOD_D, false, gr)
	# three lock-ups along the yard's north side: brick, up-and-over doors in three colours, one ajar
	for k in 3:
		var lx := 37.5 + k * 4.2
		B(Vector3(4.0, 2.6, 5.0), Vector3(lx, 1.3, -9.4), C_BRICK2, true, gr)
		B(Vector3(4.2, 0.15, 5.3), Vector3(lx, 2.66, -9.4), Color(0.3, 0.32, 0.33), true, gr)      # solid: the crow walks it
		var dc: Color = [Color(0.3, 0.45, 0.6), Color(0.6, 0.25, 0.2), Color(0.35, 0.5, 0.35)][k]
		B(Vector3(2.8, 2.1 if k != 1 else 1.6, 0.06), Vector3(lx, 1.05 if k != 1 else 1.3, -6.88), dc, false, gr)
		B(Vector3(0.2, 0.06, 0.08), Vector3(lx, 1.0, -6.84), C_METAL, false, gr)
	B(Vector3(2.8, 0.5, 0.06), Vector3(41.7, 0.25, -6.87), Color(0.08, 0.07, 0.07), false, gr)     # the dark under the ajar one
	# junk and long grass: tyres, a pallet, a cable drum, a broken pram, nettles and tall grass by the walls
	for k in 3:
		g.cyl(0.38, 0.22, Vector3(34.6, 0.11 + k * 0.22, -1.0), C_IRON, -1.0, 12, gr)
	B(Vector3(1.2, 0.15, 1.0), Vector3(47.5, 0.3, -2.2), C_WOOD, true, gr)
	B(Vector3(1.2, 0.15, 1.0), Vector3(47.5, 0.08, -2.2), C_WOOD.darkened(0.2), true, gr)
	g.cyl(0.6, 0.9, Vector3(50.6, 0.6, -1.0), C_WOOD.darkened(0.1), -1.0, 12, gr, Basis(Vector3.RIGHT, PI * 0.5))
	g.cyl(0.25, 0.92, Vector3(50.6, 0.6, -1.0), C_WOOD_D, -1.0, 8, gr, Basis(Vector3.RIGHT, PI * 0.5))
	B(Vector3(0.8, 0.5, 0.5), Vector3(36.2, 0.55, -4.6), Color(0.3, 0.32, 0.42), false, gr)
	for wx in [-0.3, 0.3]:
		g.cyl(0.2, 0.04, Vector3(36.2 + wx, 0.2, -4.4), C_IRON, -1.0, 10, gr, Basis(Vector3.BACK, PI * 0.5) * Basis(Vector3.UP, PI * 0.5))
	g.collide(Vector3(0.9, 0.8, 0.6), Transform3D(Basis(), Vector3(36.2, 0.4, -4.5)))
	_yard_used()

# ---------------------------------------------------------------- I. the south fronts
func _south_fronts() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 53
	var zf := FRONT_S
	# the gardener's: his house at the east of his plot, the west of it all lawn and shed
	var gr := "gardener"
	house(-7.0, GARDENER.y, zf, BACK_S, 5.8, WALLS[3], C_SLATE, gr)
	door(-4.6, zf, -1.0, DOORS[2], 2, gr)
	window(-0.6, 1.45, zf, -1.0, 2.2, 1.2, gr, true, rng)
	window(-4.6, 4.3, zf, -1.0, 1.2, 1.1, gr)
	window(-0.6, 4.3, zf, -1.0, 1.4, 1.1, gr, true, rng)
	wall_x(GARDENER.x, -7.0, zf, zf + 0.3, 2.0, C_BRICK, gr)
	low_wall(GARDENER.x, GARDENER.y, PAVE_S.y + 0.12, -5.15, -4.05, gr)
	GQ(-4.6, (PAVE_S.y + zf) * 0.5, 1.0, zf - PAVE_S.y, 0.006, C_STONE, gr)
	# the child's: her house to the east, the side to the west with a tree and its swing
	gr = "child"
	house(8.0, CHILD.y, zf, BACK_S, 5.6, WALLS[4], C_TILE, gr)
	door(10.2, zf, -1.0, DOORS[0], 4, gr)
	window(14.4, 1.45, zf, -1.0, 2.0, 1.2, gr, true, rng)
	window(10.4, 4.2, zf, -1.0, 1.2, 1.1, gr, true, rng)
	window(14.6, 4.2, zf, -1.0, 1.4, 1.1, gr)
	_front_dress({"xa": 8.0, "xb": CHILD.y, "zf": zf, "face": -1.0, "door": 10.2, "win": [14.4, 2.0], "up": [[10.4, 1.2], [14.6, 1.4]], "up_y": 4.2,
		"brick": Color(0.55, 0.33, 0.27), "render": Color(0.72, 0.55, 0.56), "grp": gr, "who": "child"})
	wall_x(CHILD.x, 8.0, zf, zf + 0.3, 2.0, C_BRICK, gr)
	low_wall(CHILD.x, CHILD.y, PAVE_S.y + 0.12, 9.7, 10.7, gr, Color(0.58, 0.36, 0.29))     # brick (was white: it glared)
	GQ(10.2, (PAVE_S.y + zf) * 0.5, 1.0, zf - PAVE_S.y, 0.006, C_STONE, gr)
	_gardener_front(rng)
	_child_front(rng)
	# three small fronts: a door, a mat, a bin, a milk crate, a herb trough; nobody you can meet
	for k in 3:
		gr = "small"
		var xa: float = SMALL.x + k * 6.0
		house(xa, xa + 6.0, zf, BACK_S, 5.4 + k * 0.2, WALLS[(k + 5) % 6], [C_SLATE, C_TILE][k % 2], gr)
		var xd := xa + 1.5
		door(xd, zf, -1.0, DOORS[(k + 3) % 6], 6 + k * 2, gr)
		window(xa + 4.2, 1.45, zf, -1.0, 1.8, 1.2, gr, k != 1, rng)
		window(xa + 2.0, 4.1, zf, -1.0, 1.2, 1.0, gr)
		window(xa + 4.4, 4.1, zf, -1.0, 1.2, 1.0, gr, k == 1, rng)
		if k == 0:
			_front_dress({"xa": xa, "xb": xa + 6.0, "zf": zf, "face": -1.0, "door": xd, "win": [xa + 4.2, 1.8], "up": [[xa + 2.0, 1.2], [xa + 4.4, 1.2]], "up_y": 4.1,
				"brick": Color(0.5, 0.33, 0.27), "render": Color(0.88, 0.8, 0.66), "grp": gr, "who": "small"})
		low_wall(xa, xa + 6.0, PAVE_S.y + 0.12, xd - 0.55, xd + 0.55, gr, [C_BRICK, Color(0.85, 0.85, 0.82), C_BRICK2][k])
		GQ(xd, (PAVE_S.y + zf) * 0.5, 1.0, zf - PAVE_S.y, 0.006, C_STONE, gr)
		if k > 0:
			B(Vector3(0.2, 0.9, zf - PAVE_S.y - 0.3), Vector3(xa, 0.45, (PAVE_S.y + zf) * 0.5 + 0.1), C_BRICK, true, gr)
		var sf := "small_fine"
		B(Vector3(0.8, 0.02, 0.45), Vector3(xd, 0.17, zf - 0.32), [Color(0.55, 0.42, 0.26), Color(0.45, 0.3, 0.3), Color(0.35, 0.45, 0.35)][k], false, sf)
		match k:
			0:
				B(Vector3(0.4, 0.24, 0.3), Vector3(xa + 0.6, 0.12, zf - 0.4), Color(0.3, 0.55, 0.8), true, sf)
				for m in 4:
					g.cyl(0.035, 0.2, Vector3(xa + 0.5 + (m % 2) * 0.18, 0.32, zf - 0.47 + (m / 2) * 0.14), Color(0.97, 0.97, 0.95), 0.03, 6, sf)
			1:
				B(Vector3(1.6, 0.3, 0.32), Vector3(xa + 4.2, 0.15, zf - 0.25), C_WOOD, true, sf)
				for m in 7:
					g.sphere(0.12, Vector3(xa + 3.5 + m * 0.23, 0.36, zf - 0.25), C_LEAF.lightened(0.1 * (m % 2)), Vector3(1, 1.3, 1), 5, 3, sf)
			2:
				B(Vector3(0.36, 0.22, 0.3), Vector3(xd + 0.95, 0.27, zf - 0.32), Color(0.85, 0.82, 0.75), false, sf)    # the fish parcel (some mornings)
	# the closing line's corners: from the baker's back to the viaduct (the shop is the line)
	wall_x(BAKER.x, 38.0, zf, zf + 0.3, 2.0, C_BRICK, "baker")

## A FRONT FINISHED AT A DOG'S EYE HEIGHT (5 Dec: "the houses are flat boxes of one colour with nothing at a dog's
## eye height"). The recipe, the same for every front (the child's, the postman's and the first small one now; the
## rest later): the wall is brick to the first floor over a dark plinth, render above a stone string course, stone
## lintels and surrounds at the windows; a mat on the step, a knocker over the letterbox, a boot scraper by the step,
## a pot by the door, the drainpipe's hopper and shoe, the low window dressed behind its glass (curtains, a net, a
## gleam), the step and the path worn where feet go; and ONE thing that is only theirs ("who").
## o: xa, xb (the front's ends), zf (its plane), face (+1 south, -1 north), door (x), win [x, w] (the low window),
## up [[x, w], ...] (the upper windows), up_y, brick, render (colours), grp (the spot), who.
func _front_dress(o: Dictionary) -> void:
	var xa: float = o.xa
	var xb: float = o.xb
	var zf: float = o.zf
	var f: float = o.face
	var xd: float = o.door
	var gr: String = o.grp
	var fg := gr + "_fine"
	var brick: Color = o.brick
	var render: Color = o.render
	var w := xb - xa
	var cx := (xa + xb) * 0.5
	var zw := zf + f * 0.006
	# the wall: plinth, brick with a few mortar courses, the string course, render above
	qv(cx, 0.25, w, 0.5, zw, brick.darkened(0.35), gr, f)
	qv(cx, 1.725, w, 2.45, zw, brick, gr, f)
	for k in 6:
		qv(cx, 0.75 + k * 0.38, w, 0.025, zw + f * 0.002, brick.lightened(0.18), gr, f)
	B(Vector3(w + 0.04, 0.16, 0.06), Vector3(cx, 3.05, zf + f * 0.03), C_STONE, false, gr)
	qv(cx, 4.32, w, 2.34, zw, render, gr, f)
	# stone lintels and side surrounds round every window, a lintel over the door
	var wins: Array = [[(o.win as Array)[0], (o.win as Array)[1], 1.45, 1.2]]
	for u in o.up:
		wins.append([u[0], u[1], o.up_y, 1.1])
	for wv in wins:
		var wx: float = wv[0]
		var ww: float = wv[1]
		var yc: float = wv[2]
		var wh: float = wv[3]
		B(Vector3(ww + 0.36, 0.2, 0.08), Vector3(wx, yc + wh * 0.5 + 0.12, zf + f * 0.04), C_STONE.lightened(0.08), false, gr)
		for sx in [-1.0, 1.0]:
			qv(wx + sx * (ww * 0.5 + 0.1), yc, 0.12, wh + 0.1, zf + f * 0.012, C_STONE.lightened(0.05), gr, f)
	B(Vector3(1.5, 0.22, 0.08), Vector3(xd, 2.78, zf + f * 0.04), C_STONE.lightened(0.08), false, gr)
	# the low window, behind its glass: curtains drawn back, a net over the lower half, a gleam
	var wx0: float = (o.win as Array)[0]
	var ww0: float = (o.win as Array)[1]
	var zg := zf + f * 0.043
	var cur: Color = {"postman": Color(0.35, 0.45, 0.62), "child": Color(0.95, 0.78, 0.35), "small": Color(0.62, 0.3, 0.3)}[o.who]
	for sx in [-1.0, 1.0]:
		qv(wx0 + sx * (ww0 * 0.5 - 0.2), 1.48, 0.3, 1.12, zg, cur, fg, f)
	qv(wx0, 1.12, ww0 - 0.7, 0.42, zg, Color(0.9, 0.9, 0.86), fg, f)
	qv(wx0 + 0.25, 1.75, 0.5, 0.08, zg + f * 0.001, C_GLASS.lightened(0.45), fg, f)
	# the step: a mat, its nose worn dark, the path worn before it
	var zs := zf + f * 0.25
	B(Vector3(0.8, 0.025, 0.36), Vector3(xd, 0.172, zs), Color(0.55, 0.42, 0.24), false, fg)
	B(Vector3(0.66, 0.027, 0.24), Vector3(xd, 0.173, zs), Color(0.62, 0.5, 0.3), false, fg)
	qd(xd, zf + f * 0.47, 0.6, 0.06, 0.163, C_STONE.darkened(0.18), fg)
	blob(xd, zf + f * 0.85, 0.42, 0.009, C_STONE.darkened(0.22), fg, int(xd * 13.0), 8, 0.7)
	# a knocker over the letterbox (a brass ring on a plate), the drainpipe's hopper and its shoe on a gully
	var zp := zf + f * 0.075
	B(Vector3(0.12, 0.14, 0.02), Vector3(xd, 1.32, zp), C_BRASS, false, fg)
	g.cyl(0.065, 0.02, Vector3(xd, 1.24, zp + f * 0.02), C_BRASS.darkened(0.1), -1.0, 10, fg, Basis(Vector3.RIGHT, PI * 0.5))
	var hp := zf + f * 0.08
	B(Vector3(0.24, 0.22, 0.2), Vector3(xb - 0.25, 5.1 if o.who != "small" else 4.95, hp), C_METAL, false, gr)
	B(Vector3(0.2, 0.08, 0.26), Vector3(xb - 0.25, 0.06, hp + f * 0.05), C_METAL, false, fg)
	qd(xb - 0.25, zf + f * 0.4, 0.32, 0.26, 0.01, C_IRON, fg)
	# a boot scraper by the step (two posts and a blade), a pot by the door
	var bx := xd - 0.85
	for sx in [-0.12, 0.12]:
		B(Vector3(0.03, 0.2, 0.03), Vector3(bx + sx, 0.1, zf + f * 0.3), C_IRON, false, fg)
	B(Vector3(0.27, 0.025, 0.02), Vector3(bx, 0.16, zf + f * 0.3), C_IRON, false, fg)
	var px := xd + 0.95
	g.cyl(0.17, 0.32, Vector3(px, 0.16, zf + f * 0.32), Color(0.68, 0.38, 0.24), 0.21, 8, fg)
	g.sphere(0.24, Vector3(px, 0.48, zf + f * 0.32), C_LEAF.darkened(0.05), Vector3(1, 1.1, 1), 7, 4, fg)
	for k in 3:
		g.sphere(0.06, Vector3(px - 0.1 + k * 0.1, 0.62 + (k % 2) * 0.05, zf + f * (0.32 + 0.12 * (k - 1))), FLOWERS[(k + int(xd)) % FLOWERS.size()], Vector3.ONE, 5, 3, fg)
	# ONE thing that is only theirs
	match o.who:
		"child":
			# her drawing taped inside the window: a big fish tank with an orange fish (the goldfish mission's
			# "drawing of the big tank over the bridge", the book's part 1); her chalk sticks are on the step already
			var dx := wx0 - 0.45
			qv(dx, 1.4, 0.5, 0.38, zg + f * 0.002, Color(0.97, 0.96, 0.92), fg, f)
			qv(dx, 1.37, 0.4, 0.24, zg + f * 0.003, Color(0.45, 0.72, 0.92), fg, f)
			qv(dx + 0.04, 1.38, 0.12, 0.07, zg + f * 0.004, Color(0.98, 0.55, 0.15), fg, f)
			qv(dx - 0.05, 1.38, 0.05, 0.09, zg + f * 0.004, Color(0.98, 0.55, 0.15), fg, f)
			qv(dx, 1.26, 0.4, 0.04, zg + f * 0.004, Color(0.4, 0.7, 0.35), fg, f)
		"postman":
			# his spare post bag on a hook by the door, its strap looped over
			var bgx := xd - 0.75
			B(Vector3(0.04, 0.04, 0.1), Vector3(bgx, 1.62, zf + f * 0.07), C_IRON, false, fg)
			B(Vector3(0.38, 0.4, 0.14), Vector3(bgx, 1.28, zf + f * 0.1), Color(0.72, 0.16, 0.14), false, fg)
			B(Vector3(0.39, 0.12, 0.15), Vector3(bgx, 1.42, zf + f * 0.105), Color(0.62, 0.12, 0.1), false, fg)
			B(Vector3(0.04, 0.32, 0.02), Vector3(bgx - 0.12, 1.62, zf + f * 0.17), Color(0.3, 0.2, 0.14), false, fg, Basis(Vector3.BACK, 0.35))
		"small":
			# a cast-iron hedgehog by the step (a present someone was given, on a street of milk crates), and the
			# number painted gold on the fanlight
			var hx := xd + 0.55
			g.sphere(0.14, Vector3(hx, 0.09, zf + f * 0.55), Color(0.2, 0.18, 0.16), Vector3(1.3, 0.7, 1.0), 7, 3, fg)
			g.sphere(0.05, Vector3(hx - 0.19, 0.07, zf + f * 0.55), Color(0.2, 0.18, 0.16), Vector3(1.4, 0.8, 0.9), 5, 3, fg)
			for k in 5:
				B(Vector3(0.02, 0.06, 0.02), Vector3(hx - 0.08 + k * 0.05, 0.17, zf + f * 0.55), Color(0.15, 0.13, 0.12), false, fg, Basis(Vector3.BACK, 0.4 - k * 0.2))
			qv(xd, 2.48, 0.3, 0.16, zf + f * 0.07, C_BRASS, fg, f)

## The gardener's front (the book, I.1): a striped lawn (stripes you can mess up), a raised bed with one
## giant prize marrow, a deckchair with a folded newspaper, a shed, a bird table, a watering can.
func _gardener_front(rng: RandomNumberGenerator) -> void:
	var gr := "gardener"
	var z0 := PAVE_S.y + 0.3
	for k in 12:
		var x := GARDENER.x + 0.9 + k * 1.15
		if x > -7.6:
			break
		GQ(x, (z0 + FRONT_S) * 0.5, 1.15, FRONT_S - z0 - 0.4, 0.005, C_GRASS.lightened(0.1) if k % 2 == 0 else C_GRASS.darkened(0.06), gr)
	# the raised bed and its marrow (a prize ribbon on a stick)
	B(Vector3(2.6, 0.4, 1.1), Vector3(-5.2, 0.2, 14.0), C_WOOD_D, true, gr)
	GQ(-5.2, 14.0, 2.4, 0.9, 0.405, C_SOIL, gr)
	g.sphere(0.32, Vector3(-5.3, 0.62, 14.0), Color(0.3, 0.52, 0.22), Vector3(2.6, 0.75, 0.9), 10, 5, gr)
	for k in 5:
		g.sphere(0.16, Vector3(-6.2 + k * 0.45, 0.55, 14.35), C_LEAF.lightened(0.1 * (k % 2)), Vector3(1.4, 0.5, 1.2), 6, 3, gr)
	B(Vector3(0.03, 0.7, 0.03), Vector3(-4.2, 0.75, 14.2), C_WOOD, false, gr)
	B(Vector3(0.18, 0.22, 0.02), Vector3(-4.2, 1.05, 14.21), Color(0.2, 0.35, 0.8), false, gr)
	# the deckchair (striped canvas) with the newspaper folded on it, his mug on the grass
	var dc := Vector3(-9.6, 0, 16.2)
	var lean := Basis(Vector3.RIGHT, 0.75)
	for sx in [-0.3, 0.3]:
		B(Vector3(0.04, 1.1, 0.04), dc + Vector3(sx, 0.42, 0.0), C_WOOD, false, gr, lean)
	for k in 5:
		B(Vector3(0.12, 0.9, 0.02), dc + Vector3(-0.24 + k * 0.12, 0.45, 0.05), Color(0.2, 0.45, 0.75) if k % 2 == 0 else C_FRAME, false, gr, lean)
	B(Vector3(0.36, 0.03, 0.26), dc + Vector3(0, 0.48, 0.32), Color(0.92, 0.9, 0.84), false, gr, Basis(Vector3.UP, 0.3))
	g.cyl(0.05, 0.1, dc + Vector3(0.55, 0.05, 0.35), C_FRAME, -1.0, 8, gr)
	# the shed in the west corner, a water butt, the watering can, the bird table on the lawn
	B(Vector3(2.4, 2.1, 1.8), Vector3(-15.2, 1.05, 16.6), Color(0.45, 0.56, 0.5), true, gr)
	_roof(2.6, 2.0, 0.45, Vector3(-15.2, 2.1, 16.6), Color(0.22, 0.3, 0.32), Basis(), 0.1, gr)
	B(Vector3(0.8, 1.7, 0.05), Vector3(-14.6, 0.85, 15.68), C_WOOD_D, false, gr)
	window(-15.9, 1.4, 15.7, -1.0, 0.6, 0.5, gr)
	g.cyl(0.32, 0.8, Vector3(-13.6, 0.4, 17.3), Color(0.22, 0.35, 0.28), 0.3, 10, gr)
	g.cyl(0.13, 0.25, Vector3(-13.0, 0.125, 16.4), Color(0.3, 0.52, 0.42), 0.11, 8, gr)
	var bt := Vector3(-12.2, 0, 13.6)
	B(Vector3(0.08, 1.4, 0.08), bt + Vector3(0, 0.7, 0), C_WOOD_D, true, gr)
	B(Vector3(0.6, 0.04, 0.6), bt + Vector3(0, 1.42, 0), C_WOOD, false, gr)
	_roof(0.66, 0.66, 0.22, bt + Vector3(0, 1.75, 0), C_TILE, Basis(), 0.05, gr)
	for k in 2:
		B(Vector3(0.04, 0.3, 0.04), bt + Vector3(-0.27 + k * 0.54, 1.58, 0), C_WOOD_D, false, gr)
	for k in 6:
		g.sphere(0.03, bt + Vector3(-0.18 + (k % 3) * 0.16, 1.46, -0.1 + (k / 3) * 0.2), Color(0.85, 0.75, 0.45), Vector3.ONE, 5, 2, gr)

## The child's front (the book, I.2): a low gate with a latch, a step, a swing on the tree (the swing
## moves: the kit's), the puppy's bowl and rope toy, chalk everywhere (the street's).
func _child_front(rng: RandomNumberGenerator) -> void:
	var gr := "child"
	# the tree in the side garden, a strong branch over the lawn for the swing
	var t := Vector3(5.4, 0, 16.6)
	g.cyl(0.24, 2.6, t + Vector3(0, 1.3, 0), Color(0.45, 0.34, 0.24), 0.18, 8, gr)
	g.collide(Vector3(0.45, 2.6, 0.45), Transform3D(Basis(), t + Vector3(0, 1.3, 0)))
	g.cyl(0.11, 2.2, t + Vector3(0.95, 2.75, -1.2), Color(0.45, 0.34, 0.24), 0.07, 6, gr, Basis(Vector3.RIGHT, -1.15))
	for c in [Vector3(0, 3.8, 0), Vector3(1.2, 3.4, -1.4), Vector3(-0.8, 3.3, -0.4)]:
		g.sphere(1.3, t + c, TownKinds.C_TREE[1], Vector3(1, 0.8, 1), 8, 4, gr)
	# the low gate, white pickets, swung open on its post, the latch on it
	var gx := 9.7
	for k in 4:
		B(Vector3(0.06, 0.7, 0.03), Vector3(gx + 0.12 + k * 0.24, 0.4, PAVE_S.y + 0.4 + k * 0.05), C_FRAME, false, gr, Basis(Vector3.UP, -1.1))
	B(Vector3(0.12, 0.05, 0.05), Vector3(gx + 0.15, 0.62, PAVE_S.y + 0.32), Color(0.2, 0.2, 0.22), false, gr)
	# the puppy's bowl and his rope toy by the step, a kennel-less mat
	g.cyl(0.14, 0.06, Vector3(11.3, 0.03, FRONT_S - 0.7), Color(0.85, 0.3, 0.3), 0.12, 10, gr)
	B(Vector3(0.6, 0.02, 0.45), Vector3(11.6, 0.01, FRONT_S - 0.9), Color(0.4, 0.5, 0.7), false, gr)
	for k in 5:
		g.sphere(0.05, Vector3(12.3 + k * 0.08, 0.05, FRONT_S - 1.4 + sin(k * 1.4) * 0.06), [Color(0.9, 0.3, 0.3), C_FRAME][k % 2], Vector3(1.4, 1, 1), 5, 3, gr)
	# a scooter on its side, a bucket and spade, chalk sticks on the step
	B(Vector3(0.7, 0.05, 0.12), Vector3(13.6, 0.08, 14.3), Color(0.3, 0.65, 0.85), false, gr, Basis(Vector3.UP, 0.4))
	B(Vector3(0.04, 0.7, 0.04), Vector3(13.9, 0.35, 14.15), Color(0.3, 0.65, 0.85), false, gr, Basis(Vector3.BACK, 1.3))
	g.cyl(0.12, 0.2, Vector3(15.5, 0.1, 15.0), Color(0.95, 0.75, 0.2), 0.14, 8, gr)
	for k in 4:
		B(Vector3(0.07, 0.02, 0.02), Vector3(9.8 + k * 0.1, 0.18, FRONT_S - 0.15), [Color(0.98, 0.7, 0.8), Color(0.65, 0.85, 0.98), Color(0.98, 0.92, 0.55), C_FRAME][k], false, gr)

# ---------------------------------------------------------------- the baker's corner (outside only tonight)
func _baker() -> void:
	var gr := "baker"
	var x0 := 38.0
	var x1 := V0
	var zf := 13.6
	# the shop: one storey of shop with a flat above, its front close to the pavement
	B(Vector3(x1 - x0, 6.0, BACK_S - zf), Vector3((x0 + x1) * 0.5, 3.0, (zf + BACK_S) * 0.5), Color(0.9, 0.82, 0.68), true, gr)
	_roof(x1 - x0, BACK_S - zf, 2.0, Vector3((x0 + x1) * 0.5, 6.0, (zf + BACK_S) * 0.5), C_SLATE, Basis(), 0.3, gr)
	# the shop front: a painted fascia, two big windows, the door between, a striped awning
	B(Vector3(x1 - x0 - 0.4, 0.6, 0.12), Vector3((x0 + x1) * 0.5, 3.1, zf - 0.06), Color(0.2, 0.36, 0.3), false, gr)
	for wx in [x0 + 3.5, x0 + 10.5]:
		B(Vector3(5.0, 2.0, 0.05), Vector3(wx, 1.5, zf - 0.03), C_GLASS.lightened(0.1), false, gr)
		B(Vector3(5.2, 0.3, 0.2), Vector3(wx, 0.35, zf - 0.1), Color(0.2, 0.36, 0.3), false, gr)
		B(Vector3(5.2, 0.1, 0.1), Vector3(wx, 2.55, zf - 0.05), C_FRAME, false, gr)
	door(x0 + 7.0, zf, -1.0, Color(0.2, 0.36, 0.3), 1, gr)
	# its step is a tiled threshold, cream and green squares (the paws' "tile": HomeWorld.GROUND)
	for k in 7:
		for r in 2:
			GQ(x0 + 6.4 + k * 0.2 - 0.05 * r, zf - 0.37 + r * 0.2, 0.19, 0.19, 0.162, Color(0.9, 0.86, 0.74) if (k + r) % 2 == 0 else Color(0.22, 0.42, 0.34), "baker_fine")
	# the awning: stripes, sloping out over the forecourt
	var aw := Basis(Vector3.RIGHT, 0.32)
	for k in 14:
		var ax := x0 + 0.6 + k * (x1 - x0 - 1.2) / 14.0
		B(Vector3((x1 - x0 - 1.2) / 14.0, 0.04, 1.8), Vector3(ax + (x1 - x0 - 1.2) / 28.0, 2.55, zf - 0.85), Color(0.95, 0.95, 0.92) if k % 2 == 0 else Color(0.2, 0.5, 0.42), false, gr, aw)
	# long loaves on a cooling tray in the window, a bench outside, a bowl of water for dogs, a bell over the door
	var bf := "baker_fine"
	for k in 5:
		g.cyl(0.07, 0.62, Vector3(x0 + 2.0 + k * 0.6, 1.0, zf + 0.25), Color(0.86, 0.6, 0.3), -1.0, 8, bf, Basis(Vector3.BACK, PI * 0.5) * Basis(Vector3.UP, 0.3))
	B(Vector3(3.4, 0.04, 0.6), Vector3(x0 + 3.2, 0.92, zf + 0.25), C_METAL, false, bf)
	for k in 6:
		g.sphere(0.13, Vector3(x0 + 9.0 + k * 0.5, 1.02, zf + 0.25), Color(0.82, 0.55, 0.28), Vector3(1, 0.7, 1), 6, 3, bf)
	B(Vector3(1.8, 0.06, 0.45), Vector3(x0 + 11.5, 0.46, zf - 0.75), C_WOOD, true, gr)
	for sx in [-0.8, 0.8]:
		B(Vector3(0.08, 0.46, 0.42), Vector3(x0 + 11.5 + sx, 0.23, zf - 0.75), C_IRON, false, gr)
	g.cyl(0.18, 0.08, Vector3(x0 + 6.0, 0.04, zf - 0.45), Color(0.3, 0.5, 0.85), 0.15, 10, gr)
	g.cyl(0.15, 0.01, Vector3(x0 + 6.0, 0.085, zf - 0.45), Color(0.55, 0.75, 0.95), -1.0, 10, bf)
	g.cyl(0.11, 0.14, Vector3(x0 + 7.0, 2.5, zf - 0.2), C_BRASS, 0.05, 8, gr)
	B(Vector3(0.03, 0.5, 0.03), Vector3(x0 + 7.75, 1.95, zf - 0.08), C_BRASS, false, bf)       # the bell pull
	g.sphere(0.05, Vector3(x0 + 7.75, 1.68, zf - 0.08), C_BRASS, Vector3.ONE, 6, 3, bf)
	# its side on the street's end: posters for the fair
	for k in 3:
		B(Vector3(0.7, 1.0, 0.03), Vector3(x0 + 1.0 + k * 0.85, 4.4, zf - 0.03), [Color(0.95, 0.75, 0.2), Color(0.85, 0.3, 0.3), Color(0.3, 0.55, 0.85)][k], false, bf)
	# its forecourt's west side: a low wall to the small fronts
	B(Vector3(0.2, 0.9, zf - PAVE_S.y), Vector3(x0 - 0.1, 0.45, (PAVE_S.y + zf) * 0.5), C_BRICK, true, gr)

# ---------------------------------------------------------------- the ring (skyline only: never walked)
func _ring() -> void:
	var gr := "far"
	var rng := RandomNumberGenerator.new()
	rng.seed = 77
	# roofs and chimneys behind the lane (north), climbing to the allotment hill
	for i in 12:
		var x := WEST + 2.0 + i * 6.4
		var h := rng.randf_range(5.0, 6.8)
		B(Vector3(6.2, h, 6.0), Vector3(x, h * 0.5, LANE.x - 4.6), WALLS[i % 6].darkened(0.12), false, gr)
		_roof(6.2, 6.0, 2.0, Vector3(x, h, LANE.x - 4.6), [C_SLATE, C_TILE][i % 2], Basis(), 0.25, gr)
		B(Vector3(0.6, 1.2, 0.6), Vector3(x + 1.8, h + 1.6, LANE.x - 4.6), C_BRICK, false, gr)
	# the allotment hill: a long green rise with sheds and bean poles on its face
	g.sphere(30.0, Vector3(18.0, -16.0, LANE.x - 40.0), Color(0.34, 0.5, 0.28), Vector3(2.2, 1.0, 1.0), 12, 5, gr)
	for k in 9:
		var sx := -10.0 + k * 7.5
		B(Vector3(2.0, 1.6, 1.6), Vector3(sx, 9.0 + sin(k * 1.3) * 1.2, LANE.x - 26.0), C_WOOD.darkened(0.1 * (k % 3)), false, gr)
	# the church beyond the churchyard wall: nave, tower and spire; yews
	B(Vector3(9.0, 8.0, 16.0), Vector3(WEST - 14.0, 4.0, -2.0), Color(0.66, 0.62, 0.56), false, gr)
	_roof(16.0, 9.0, 4.0, Vector3(WEST - 14.0, 8.0, -2.0), C_SLATE, Basis(Vector3.UP, PI * 0.5), 0.3, gr)
	B(Vector3(4.0, 14.0, 4.0), Vector3(WEST - 14.0, 7.0, 8.0), Color(0.64, 0.6, 0.55), false, gr)
	g.cyl(2.6, 9.0, Vector3(WEST - 14.0, 18.5, 8.0), C_SLATE, 0.0, 6, gr)
	for k in 5:
		g.sphere(1.6, Vector3(WEST - 3.5, 2.2, -10.0 + k * 7.0), Color(0.16, 0.3, 0.18), Vector3(1, 1.6, 1), 7, 4, gr)
	# roofs over the south houses (the next street), a tall tree or two
	for i in 12:
		var x := STREET_W + 1.0 + i * 6.0
		var h := rng.randf_range(5.6, 7.2)
		B(Vector3(5.8, h, 6.0), Vector3(x, h * 0.5, BACK_S + 9.0), WALLS[(i + 2) % 6].darkened(0.15), false, gr)
		_roof(5.8, 6.0, 2.0, Vector3(x, h, BACK_S + 9.0), [C_TILE, C_SLATE][i % 2], Basis(), 0.25, gr)
	for c in [Vector3(-12.0, 0, BACK_S + 4.0), Vector3(30.0, 0, BACK_S + 4.0), Vector3(-26.0, 0, BACK_S + 2.0)]:
		g.cyl(0.3, 4.0, c + Vector3(0, 2.0, 0), TownKinds.C_TRUNK, -1.0, 6, gr)
		g.sphere(3.0, c + Vector3(0, 6.0, 0), TownKinds.C_TREE[int(absf(c.x)) % 3], Vector3(1, 0.9, 1), 8, 4, gr)

# ---------------------------------------------------------------- repeats (one MultiMesh each)
func _repeats() -> void:
	# cobbles in the lane: flat setts a shade lighter or darker than the lane, one MultiMesh of quads
	# (the first try was raised stones: 2,970 boxes, 35,640 triangles, more than the whole of HOME's shapes)
	var pm := PlaneMesh.new()
	pm.size = Vector2(0.4, 0.3)
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	# in three 24 m pieces: a draw range is judged from a piece's middle (one 70 m piece vanished from either end)
	for piece in 3:
		var xfs: Array[Transform3D] = []
		var cols: Array[Color] = []
		var xa := STREET_W + piece * (V0 - STREET_W) / 3.0
		var xb := STREET_W + (piece + 1) * (V0 - STREET_W) / 3.0
		var x := xa + 0.3
		var row := 0
		while x < xb - 0.2:
			var z := LANE.x + 0.25 + (0.18 if row % 2 == 1 else 0.0)
			while z < LANE.y - 0.2:
				if absf(z - (LANE.x + LANE.y) * 0.5) > 0.3 and rng.randf() < 0.42:
					xfs.append(Transform3D(Basis(Vector3.UP, rng.randf_range(-0.1, 0.1)), Vector3(x + rng.randf_range(-0.05, 0.05), 0.006, z)))
					cols.append(C_COBBLE.lightened(rng.randf_range(-0.16, 0.16)))
				z += 0.36
			x += 0.46
			row += 1
		mm.append(_multi(pm, xfs, cols, "lane_cobbles%d" % piece, 26.0))
	_daisies()

## Daisies and clover over the green: one MultiMesh of tiny flat flowers (a lawn people sit on, not a carpet).
func _daisies() -> void:
	var pm := PlaneMesh.new()
	pm.size = Vector2(0.045, 0.045)
	var rng := RandomNumberGenerator.new()
	rng.seed = 9
	var xfs: Array[Transform3D] = []
	var cols: Array[Color] = []
	for k in 450:
		var x := rng.randf_range(WEST + 0.8, -8.8)
		var z := rng.randf_range(LANE.y + 0.4, PAVE_S.y - 0.2)
		if x > STREET_W and z > PAVE_N.x - 0.3:
			continue
		if Vector2(x - (-18.5), 0).length() < 0.8:
			continue                      # not on the path
		xfs.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU), Vector3(x, 0.01, z)))
		cols.append([Color(0.95, 0.95, 0.9), Color(0.95, 0.95, 0.9), Color(0.95, 0.85, 0.3)][rng.randi() % 3])
	mm.append(_multi(pm, xfs, cols, "green_daisies", 20.0))

func _multi(mesh: Mesh, xfs: Array[Transform3D], cols: Array[Color], nm: String, vis := 0.0) -> MultiMeshInstance3D:
	var m := MultiMesh.new()
	m.transform_format = MultiMesh.TRANSFORM_3D
	m.use_colors = true
	m.mesh = mesh
	m.instance_count = xfs.size()
	for k in xfs.size():
		m.set_instance_transform(k, xfs[k])
		m.set_instance_color(k, cols[k])
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = m
	mi.name = "Home_" + nm
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.95
	mi.material_override = mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	if vis > 0.0:
		mi.visibility_range_end = vis
	add_child(mi)
	return mi

# ---------------------------------------------------------------- queries (home-local points)
## THE GROUND UNDER A POINT, for the paws (the SOUND lane asks the place: TownWorld.ground_kind(p) answers
## from here inside HOME). Home-local; the first rect that holds the point wins; else "pavement" (the
## pavements, the road's tarmac, the forecourts, the stone yards and paths).
const MANHOLES := [Vector2(3.0, 8.3), Vector2(38.5, 8.3)]
## ("Home eye" item 5) the three filled spots, placed against their views (town_main HOME_VIEWS junk, conkers, hose)
const JUNK := Vector3(49.9, 0.0, -6.45)             # was (48.6, -8.5): straight ahead of her from the junk view (now 22 deg to her right)
const CONKER_DOG := Vector3(-19.0, 0.0, 14.9)       # the conkers view: where she stands, and her nose's way
const CONKER_FACE := Vector3(-0.72, 0.0, 0.69)
const CONKER_TREE := Vector3(-20.5, 0.0, 18.1)      # the hawthorn (to her left)
const CONKER_STUMP := Vector3(-21.2, 0.0, 15.8)     # the sawn stump (to her right): the squirrel's evening seat
const HOSE_REEL := Vector3(-6.03, 0.72, -7.0)       # on the cottage's west wall (x -6.0), at the side strip
const HOSE_TAP := Vector3(-6.03, 0.5, -7.85)
const WATER_CAN := Vector3(-6.45, 0.0, -6.55)
const GROUND := [
	# her kitchen (step 10): the basket's blanket, the door mat, the bowls' mat, the quarry tiles; her yard
	["carpet", Rect2(8.92, -8.18, 0.76, 0.76)], ["carpet", Rect2(7.5, -7.05, 1.0, 0.5)], ["carpet", Rect2(9.98, -7.82, 0.7, 0.4)],
	["tile", Rect2(6.7, -11.8, 5.1, 5.1)],
	["pavement", Rect2(7.85, -6.3, 0.85, 8.6)],                                  # the step and the stepping stones to her gate
	["pavement", Rect2(4.8, -12.0, 1.7, 5.5)],                                    # the side path to the hole
	["grass", Rect2(4.8, -6.5, 7.2, 9.1)],                                        # her yard
	["pavement", Rect2(DRAIN.x - 0.36, ROAD.y - KERB_W - 0.46, 0.72, 0.42)],      # the drain's grate
	["pavement", Rect2(30.64, ROAD.x + KERB_W + 0.01, 0.72, 0.42)],               # the north kerb's drain
	["carpet", Rect2(19.1, 17.45, 0.8, 0.45)], ["carpet", Rect2(25.1, 17.45, 0.8, 0.45)], ["carpet", Rect2(31.1, 17.45, 0.8, 0.45)],   # the small fronts' mats
	["tile", Rect2(44.3, 13.1, 1.4, 0.5)],                                       # the baker's threshold
	["carpet", Rect2(-1.4, -8.4, 1.6, 1.6)],                                     # her rag rug (round: near enough)
	["wood", Rect2(-1.75, -8.75, 3.5, 4.5)],                                     # her room's floorboards
	["pavement", Rect2(-1.6, -3.5, 0.9, 6.2)],                                   # her flagged path, gate to step
	["pavement", Rect2(2.0, -12.0, 2.5, 8.0)],                                   # the side passage
	["gravel", Rect2(-19.2, -15.0, 1.4, 22.0)],                                  # the gravel path across the green
	["cobble", Rect2(STREET_W, LANE.x, V0 - STREET_W, LANE.y - LANE.x)],         # the back lane
	["cobble", Rect2(V0 - 5.0, ROAD.x, 5.0, ROAD.y - ROAD.x)],                   # the setts up to the arch
	["pavement", Rect2(YARD.x, -12.0, YARD.y - YARD.x, 14.6)],                   # the lock-up yard (old concrete)
	["grass", Rect2(WEST, LANE.x, STREET_W - WEST, BACK_S - LANE.x)],            # the green
	["grass", Rect2(STREET_W, LANE.y, -8.4 - STREET_W, PAVE_N.x - LANE.y)],
	["grass", Rect2(-8.4, -12.0, 21.2, 14.6)],                                   # her gardens, the dog's yard
	["pavement", Rect2(POSTMAN.x + 1.7, HOUSE_Z.y, 1.0, PAVE_N.x - HOUSE_Z.y)],  # the front paths
	["pavement", Rect2(QUIET.x + 1.7, HOUSE_Z.y, 1.0, PAVE_N.x - HOUSE_Z.y)],
	["grass", Rect2(POSTMAN.x, HOUSE_Z.y, QUIET.y - POSTMAN.x, PAVE_N.x - HOUSE_Z.y)],
	["pavement", Rect2(-5.1, PAVE_S.y, 1.0, FRONT_S - PAVE_S.y)],
	["pavement", Rect2(9.7, PAVE_S.y, 1.0, FRONT_S - PAVE_S.y)],
	["grass", Rect2(GARDENER.x, PAVE_S.y, CHILD.y - GARDENER.x, FRONT_S - PAVE_S.y)],
]
## ("Home eye" item 6) the same in world points, for whoever holds HOME (STORY's evening: one line on its root).
func ground_kind(p: Vector3) -> String:
	return ground_kind_local(to_local(p))

func is_indoors(p: Vector3) -> bool:
	return is_indoors_local(to_local(p))

## Indoors: her kitchen (inside its walls) and the old lady's room, below their ceilings.
func is_indoors_local(p: Vector3) -> bool:
	var q := Vector2(p.x, p.z)
	if p.y > HomeCorner.KCEIL:
		return false
	return Rect2(HomeCorner.KX.x + HomeCorner.KT, HomeCorner.KZ.x + HomeCorner.KT, HomeCorner.KX.y - HomeCorner.KX.x - 2.0 * HomeCorner.KT, HomeCorner.KZ.y - HomeCorner.KZ.x - 2.0 * HomeCorner.KT).has_point(q) or CornerWorld.ROOM.has_point(q)

func ground_kind_local(p: Vector3) -> String:
	var q := Vector2(p.x, p.z)
	for m in MANHOLES:
		if q.distance_to(m) < 0.33:
			return "pavement"           # (step 10: the plan names seven kinds; a grate or manhole is pavement to paws and ears)
	if p.y > 0.3 and Rect2(BENCH.x - 0.8, BENCH.z - 0.25, 1.6, 0.5).has_point(q):
		return "wood"                                                            # on the bench's slats
	for e in GROUND:
		if (e[1] as Rect2).has_point(q):
			return e[0]
	return "pavement"

## Things near her that are not reactions or people (the "something near her" rule reads these): [home-local
## point, what]. Filled as gaps are found (step 10 item 3).
## THE THREE EMPTY SPOTS (step 10, "Home fits", item 3): the grid test found three spots with nothing near her
## in any of eight headings. Each gets ONE thing from the book's part 5, worth walking to:
## the lock-up yard's east end: the junk heap with the squeaky duck on top (24); the green's south-west corner:
## the squirrel's buried conkers, a scratched-up mound under a hawthorn (22, 25); the old lady's back garden:
## her hose on its reel by the back wall (20: the book puts it in the passage; its tap is there, the hose runs
## along her wall to it). Fixtures (sniff, nose, sit by); none of them is a new move.
func _three_spots() -> void:
	# ("Home eye" item 5) each spot READS AT SECOND ONE FROM THE DEFAULT CAMERA (its view's lens at the default
	# pitch): beside her in the frame, not behind her body, at her eye height, in colours that carry at evening.
	# 1. the junk heap at the lock-up yard's east end, the squeaky duck on top (moved 2 m to her right as she
	# comes up from the yard: straight ahead it hid behind her)
	var gr := "lockup"
	var j := JUNK
	B(Vector3(1.3, 0.5, 0.9), j + Vector3(0, 0.25, 0), Color(0.45, 0.32, 0.24), true, gr, Basis(Vector3.UP, 0.3))       # an old armchair's seat
	B(Vector3(1.3, 0.8, 0.22), j + Vector3(-0.12, 0.7, -0.42), Color(0.42, 0.3, 0.22), false, gr, Basis(Vector3.UP, 0.3) * Basis(Vector3.RIGHT, -0.25))   # its back
	for sx in [-0.62, 0.62]:
		B(Vector3(0.2, 0.62, 0.86), j + Vector3(sx * cos(0.3), 0.31, -sx * sin(0.3)), Color(0.38, 0.27, 0.2), false, gr, Basis(Vector3.UP, 0.3))   # arms
	B(Vector3(1.0, 0.1, 0.62), j + Vector3(0.02, 0.53, 0.06), Color(0.62, 0.36, 0.3), false, gr, Basis(Vector3.UP, 0.3))     # its cushion, faded red
	g.cyl(0.42, 0.22, j + Vector3(1.2, 0.11, 0.6), Color(0.12, 0.12, 0.13), -1.0, 10, gr)          # a tyre on the ground
	g.cyl(0.2, 0.23, j + Vector3(1.2, 0.115, 0.6), Color(0.3, 0.3, 0.31), -1.0, 8, gr)
	B(Vector3(0.7, 0.32, 0.5), j + Vector3(-1.1, 0.16, 0.5), Color(0.62, 0.64, 0.66), false, gr, Basis(Vector3.UP, -0.4))   # a tin bath
	B(Vector3(0.6, 0.04, 0.4), j + Vector3(-1.1, 0.33, 0.5), Color(0.5, 0.52, 0.54), false, gr, Basis(Vector3.UP, -0.4))
	g.cyl(0.3, 0.05, j + Vector3(-0.85, 0.32, -0.55), Color(0.8, 0.72, 0.3), -1.0, 10, gr, Basis(Vector3.RIGHT, PI * 0.5) * Basis(Vector3.BACK, 0.2))   # a pram wheel leant on it
	g.cyl(0.07, 0.07, j + Vector3(-0.85, 0.32, -0.5), Color(0.3, 0.3, 0.32), -1.0, 6, gr, Basis(Vector3.RIGHT, PI * 0.5))
	# the duck: bright yellow, an orange beak, sitting up on the chair's cushion (you see it from the yard's gate)
	var d := j + Vector3(0.05, 0.6, 0.05)
	g.sphere(0.13, d + Vector3(0, 0.1, 0), Color(0.99, 0.84, 0.15), Vector3(1.25, 0.85, 1.0), 8, 4, gr)
	g.sphere(0.085, d + Vector3(0.12, 0.26, 0), Color(0.99, 0.84, 0.15), Vector3.ONE, 8, 4, gr)
	B(Vector3(0.09, 0.03, 0.06), d + Vector3(0.22, 0.25, 0), Color(0.98, 0.5, 0.12), false, gr)
	B(Vector3(0.02, 0.02, 0.02), d + Vector3(0.17, 0.3, 0.05), Color(0.1, 0.1, 0.1), false, gr)
	B(Vector3(0.02, 0.02, 0.02), d + Vector3(0.17, 0.3, -0.05), Color(0.1, 0.1, 0.1), false, gr)
	# 2. the squirrel's conkers in the green's south-west corner, spread across the grass in front of her: glossy
	# conkers (a pale shine on each), green spiky cases split open, the hawthorn to her left, a sawn stump to her
	# right with the scratched hole where they were buried (the squirrel sits on the stump at evening: HomePlaces)
	gr = "green"
	var ht := CONKER_TREE
	g.cyl(0.09, 1.5, ht + Vector3(0, 0.75, 0), C_WOOD_D, 0.06, 6, gr)
	g.sphere(0.95, ht + Vector3(0, 1.9, 0), Color(0.26, 0.42, 0.22), Vector3(1.1, 0.8, 1.0), 8, 4, gr)
	var st := CONKER_STUMP
	g.cyl(0.26, 0.45, st + Vector3(0, 0.225, 0), Color(0.42, 0.3, 0.2), 0.24, 10, gr)                      # the stump
	g.collide(Vector3(0.45, 0.45, 0.45), Transform3D(Basis(), st + Vector3(0, 0.225, 0)))
	g.cyl(0.235, 0.01, st + Vector3(0, 0.452, 0), Color(0.78, 0.64, 0.44), -1.0, 10, gr)                  # its sawn face
	g.cyl(0.12, 0.012, st + Vector3(0, 0.455, 0), Color(0.68, 0.54, 0.36), -1.0, 8, gr)                   # a ring
	g.sphere(0.32, st + Vector3(-0.55, 0.0, 0.35), C_EARTH, Vector3(1.2, 0.3, 1.0), 7, 3, gr)             # the scratched hole's earth
	g.sphere(0.16, st + Vector3(-0.5, 0.01, 0.32), C_EARTH.darkened(0.35), Vector3(1.0, 0.2, 1.0), 6, 2, gr)
	var rng := RandomNumberGenerator.new()
	rng.seed = 2207
	var fw := Vector2(CONKER_FACE.x, CONKER_FACE.z).normalized()            # her nose's way in the conkers view
	var rt := Vector2(-fw.y, fw.x)
	var dv := Vector2(CONKER_DOG.x, CONKER_DOG.z)
	for k in 14:
		var q := dv + fw * rng.randf_range(1.1, 3.0) + rt * rng.randf_range(-1.3, 1.3)
		var cp := Vector3(q.x, 0.035, q.y)
		g.sphere(0.036, cp, Color(0.46, 0.18, 0.08), Vector3(1.0, 0.85, 1.0), 6, 3, gr)                  # a conker, mahogany
		g.sphere(0.016, cp + Vector3(0.008, 0.02, -0.01), Color(0.95, 0.82, 0.68), Vector3(1.2, 0.4, 0.8), 4, 2, gr)   # its shine
		g.sphere(0.017, cp + Vector3(-0.02, -0.004, 0.012), Color(0.82, 0.72, 0.52), Vector3(1.0, 0.6, 1.0), 4, 2, gr)  # its pale eye
	for k in 5:
		var q := dv + fw * rng.randf_range(1.4, 2.8) + rt * rng.randf_range(-1.2, 1.2)
		var cc := Vector3(q.x, 0.04, q.y)
		var yaw := rng.randf() * TAU
		for half in [-1.0, 1.0]:                                                                           # a case split in two halves
			var hc := cc + Basis(Vector3.UP, yaw) * Vector3(half * 0.07, 0, 0)
			g.sphere(0.06, hc, Color(0.42, 0.62, 0.22), Vector3(1.0, 0.55, 1.0), 6, 3, gr)
			g.sphere(0.045, hc + Vector3(0, 0.012, 0), Color(0.92, 0.88, 0.72), Vector3(1.0, 0.4, 1.0), 6, 2, gr)   # the white inside
			for sp in 5:
				var a := sp * TAU / 5.0 + yaw
				B(Vector3(0.012, 0.05, 0.012), hc + Vector3(cos(a) * 0.05, 0.015, sin(a) * 0.05), Color(0.48, 0.66, 0.26), false, gr, Basis(Vector3(sin(a), 0, -cos(a)), 0.9))
		if k < 3:
			g.sphere(0.036, cc + Vector3(0.0, 0.0, 0.0), Color(0.46, 0.18, 0.08), Vector3(1.0, 0.85, 1.0), 6, 3, gr)   # its conker still in it
	# 3. the old lady's hose: a bright reel ON her cottage's west wall at the side strip (from the strip's front end
	# it was a speck at the top of the frame), the hose trailing down in a loop to a dripping tap on the same wall,
	# her watering can tipped over in a dark wet patch
	gr = "corner"
	var r := HOSE_REEL
	var face := -1.0                                                                                     # the wall faces west
	B(Vector3(0.05, 0.5, 0.36), r + Vector3(face * 0.025, 0.0, 0.0), C_IRON, false, gr)                  # the wall plate
	for e in [-0.17, 0.17]:
		B(Vector3(0.18, 0.04, 0.04), r + Vector3(face * 0.1, 0.0, e), C_IRON, false, gr)                 # the brackets
		g.cyl(0.25, 0.025, r + Vector3(face * 0.2, 0.0, e), Color(0.98, 0.8, 0.12), -1.0, 12, gr, Basis(Vector3.RIGHT, PI * 0.5))   # yellow side plates
	g.cyl(0.19, 0.32, r + Vector3(face * 0.2, 0.0, 0.0), Color(0.3, 0.72, 0.3), -1.0, 12, gr, Basis(Vector3.RIGHT, PI * 0.5))   # the wound hose, bright
	for k in 4:
		g.cyl(0.195, 0.012, r + Vector3(face * 0.2, 0.0, -0.12 + k * 0.08), Color(0.22, 0.58, 0.24), -1.0, 12, gr, Basis(Vector3.RIGHT, PI * 0.5))   # its coils
	B(Vector3(0.04, 0.2, 0.04), r + Vector3(face * 0.2, -0.12, -0.21), Color(0.85, 0.2, 0.15), false, gr)   # the crank
	B(Vector3(0.12, 0.04, 0.04), r + Vector3(face * 0.25, -0.22, -0.21), Color(0.85, 0.2, 0.15), false, gr)
	var tp := HOSE_TAP
	B(Vector3(0.05, 0.06, 0.06), tp + Vector3(face * 0.03, 0.0, 0.0), Color(0.85, 0.65, 0.2), false, gr)   # the tap
	B(Vector3(0.1, 0.03, 0.03), tp + Vector3(face * 0.07, -0.02, 0.0), Color(0.85, 0.65, 0.2), false, gr)
	B(Vector3(0.03, 0.03, 0.1), tp + Vector3(face * 0.06, 0.05, 0.0), Color(0.75, 0.2, 0.15), false, gr)    # its handle
	for k in 3:                                                                                          # drips falling
		g.sphere(0.012, tp + Vector3(face * 0.11, -0.07 - k * 0.11, 0.0), Color(0.72, 0.86, 0.98), Vector3(0.8, 1.6, 0.8), 4, 3, gr)
	blob(tp.x + face * 0.15, tp.z, 0.22, 0.012, Color(0.4, 0.5, 0.58), gr, 931, 9)                     # the drip's puddle
	blob(tp.x + face * 0.2, tp.z + 0.1, 0.42, 0.008, C_SOIL.darkened(0.25), gr, 932, 9)                  # wet ground round it
	# the hose: off the reel's bottom, down to the ground, a loose loop on the grass, up to the tap's nozzle
	var hy := 0.03
	stroke([Vector2(r.x + face * 0.2, r.z + 0.05), Vector2(r.x + face * 0.45, r.z + 0.35), Vector2(r.x + face * 0.8, r.z), Vector2(r.x + face * 0.7, r.z - 0.5),
		Vector2(tp.x + face * 0.55, tp.z + 0.2), Vector2(tp.x + face * 0.15, tp.z + 0.05)], hy, 0.05, Color(0.3, 0.72, 0.3), "corner_fine")
	B(Vector3(0.04, r.y - 0.2, 0.04), Vector3(r.x + face * 0.22, (r.y - 0.2) * 0.5, r.z + 0.03), Color(0.3, 0.72, 0.3), false, gr)   # hanging down
	B(Vector3(0.04, tp.y, 0.04), Vector3(tp.x + face * 0.14, tp.y * 0.5, tp.z + 0.02), Color(0.3, 0.72, 0.3), false, gr)
	# her watering can, tipped on its side in a dark wet patch: a blue body, a long spout, a rose, a handle
	var wc := WATER_CAN
	var wb := Basis(Vector3.UP, 0.6) * Basis(Vector3.BACK, PI * 0.5)
	blob(wc.x + 0.25, wc.z - 0.15, 0.4, 0.007, C_SOIL.darkened(0.3), gr, 933, 9)
	g.cyl(0.12, 0.28, wc + Vector3(0, 0.12, 0), Color(0.25, 0.5, 0.82), -1.0, 10, gr, wb)
	g.cyl(0.11, 0.01, wc + Vector3(0, 0.12, 0) + wb * Vector3(0, 0.145, 0), Color(0.2, 0.42, 0.7), -1.0, 10, gr, wb)
	g.cyl(0.02, 0.42, wc + Vector3(0, 0.1, 0) + Basis(Vector3.UP, 0.6) * Vector3(0.2, 0.0, 0.18), Color(0.25, 0.5, 0.82), 0.015, 6, gr, Basis(Vector3.UP, 0.6) * Basis(Vector3.RIGHT, PI * 0.5) * Basis(Vector3.BACK, -0.5))
	g.cyl(0.04, 0.03, wc + Vector3(0, 0.06, 0) + Basis(Vector3.UP, 0.6) * Vector3(0.36, 0.0, 0.33), Color(0.2, 0.42, 0.7), -1.0, 8, gr, Basis(Vector3.UP, 0.6) * Basis(Vector3.RIGHT, PI * 0.5))
	B(Vector3(0.03, 0.03, 0.22), wc + Vector3(0, 0.25, 0) + Basis(Vector3.UP, 0.6) * Vector3(-0.02, 0, -0.02), Color(0.2, 0.42, 0.7), false, gr, Basis(Vector3.UP, 0.6))

func near_extra() -> Array:
	var out := NEAR_EXTRA.duplicate()
	for k in HomeRoad.THINGS:            # ("Home eye" item 3) the road's things: a manhole, a mitten, a puddle...
		var q: Vector2 = HomeRoad.THINGS[k]
		out.append([Vector3(q.x, ROAD_Y, q.y), "the road: " + k])
	for d in doors:
		out.append([Vector3(float(d[0]), 0.1, float(d[1]) + float(d[2]) * 0.45), "a step to sit on (" + str(d[4]) + ")"])
	return out

## The book's part 5 fixtures she can touch that are not reactions: what she sniffs (9, 22), sits by (14, 29),
## drinks from (1, 16), naps in.
const NEAR_EXTRA := [
	[LAMP, "the lamp post (sniff)"], [Vector3(STREET_W + 2.5, 0, PAVE_S.y - 0.35), "a lamp post (sniff)"], [Vector3(V0 - 3.5, 0, PAVE_S.y - 0.35), "a lamp post (sniff)"],
	[POSTBOX, "the postbox (sniff)"], [BENCH, "the bench"], [Vector3(26.0, 0, PAVE_S.y - 0.3), "the telegraph pole (sniff)"],
	[Vector3(-4.0, 0, LANE.x + 0.3), "a back gate (sniff)"], [Vector3(8.0, 0, LANE.x + 0.3), "a back gate (sniff)"], [Vector3(21.0, 0, LANE.x + 0.3), "a back gate (sniff)"],
	[Vector3(34.0, 0, LANE.x + 0.3), "a back gate (sniff)"], [Vector3(45.0, 0, LANE.x + 0.3), "a back gate (sniff)"],
	[Vector3(POSTMAN.x + 2.0, 0, -11.4), "the postman's back gate (sniff)"], [Vector3(QUIET.x + 2.0, 0, -11.4), "the quiet house's back gate (sniff)"],
	[Vector3(7.06, 0, -7.2), "her bowls"], [Vector3(8.6, 0, -3.4), "her outdoor bowl"], [Vector3(9.6, 0, -4.6), "her kennel"],
	[Vector3(-1.15, 0.13, -3.72), "the old lady's step and the cat's saucer"],
	[Vector3(-4.6, 0.0, -1.1), "the old lady's bird bath (16: drink)"], [Vector3(2.42, 0.0, -6.3), "the water butt (F: hop it to her sill)"],
	[Vector3(2.5, 0.0, -4.7), "the bucket under the drainpipe"], [Vector3(4.44, 0.0, -2.6), "the dripping tap (F: drink the drip)"],
	[Vector3(31.0, ROAD_Y, ROAD.x + KERB_W + 0.22), "the drain by the north kerb (sniff: the bottle top)"],
	[Vector3(47.5, 0.0, -2.2), "the pallets (K: the junk; hide behind)"], [Vector3(50.6, 0.0, -1.0), "the cable drum (hide behind)"],
	[Vector3(41.7, 0.0, -6.6), "the lock-up door left ajar (sniff under it)"],
	[Vector3(STREET_W, 0.0, PAVE_N.x + 1.4), "a planter closing the street (sniff, dig)"], [Vector3(STREET_W, 0.0, (ROAD.x + ROAD.y) * 0.5), "a planter closing the street"],
	[Vector3(STREET_W, 0.0, PAVE_S.y - 1.2), "a planter closing the street"],
	# (step 10, item 3) the three empty spots
	[Vector3(48.6, 0.0, -8.5), "the junk heap and the squeaky duck (24)"],
	[Vector3(-21.5, 0.0, 17.6), "the squirrel's buried conkers under the hawthorn (22, 25: sniff, dig)"],
	[Vector3(-6.85, 0.0, -8.2), "the old lady's hose on its reel (20)"],
	[Vector3(3.0, 0.0, -8.4), "the hose's other end on the passage tap (20: pull it)"],
	[Vector3(4.3, 0.0, 1.0), "the foot of the cat's wall, her garden side (21: sit under it and whine)"],
	[Vector3(8.3, 0.0, 2.75), "her own gate (the way out and home; nose it, it knocks in a gust)"],
]

## The one wind (HomeLife): the way the air goes in world space, times its strength (0..1).
func wind() -> Vector3:
	return life.wind() if life else Vector3.ZERO

## Part of day (group "day_listener" is HomeLife's and the lamps'; this passes it on for whoever holds HOME).
func on_day_part(p: String, fade_seconds := 0.0) -> void:
	if life:
		life.on_day_part(p, fade_seconds)
	if lights:
		lights.on_day_part(p, fade_seconds)
	if road:
		road.on_day_part(p, fade_seconds)

## HomePlaces (routes, stands, windows, surfaces, perches) in world points, for whoever places people and animals.
func places_world() -> Dictionary:
	return HomePlaces.to_world(global_transform)

## How many pigeons are out: where "street" (the flock on the road) or "green" (the flock on the grass), n 0..16.
func set_pigeons(where: String, n: int) -> void:
	var r := get_node_or_null("home_pigeons" if where == "street" else "home_gpigeons")
	if r and r.has_method("set_count"):
		r.set_count(n)

func hidden_local(p: Vector3) -> bool:
	for k in hide_rects:
		if (hide_rects[k] as Rect2).has_point(Vector2(p.x, p.z)):
			return true
	return false

## Every walkable spot of the corner on a grid of `step` metres, home-local [x, z] (Vector2): a ray down
## from 1.0 m finds a floor between -0.2 and 0.35 m and a dog-sized ball 0.3 m over it touches nothing.
## Indoors counts (her kitchen, the old lady's room, the baker's); roofs, wall tops and solid things do not.
## (step 10: the sweep's grid, the "something near her" rule, the ground rule)
func grid_points(step: float) -> Array:
	var out := []
	var space := get_world_3d().direct_space_state
	var ball := SphereShape3D.new()
	ball.radius = 0.22
	var qs := PhysicsShapeQueryParameters3D.new()
	qs.shape = ball
	var x := WEST + step * 0.5
	while x < V0:
		var z := LANE.x + step * 0.5
		while z < BACK_S:
			var lp := Vector3(x, 0, z)
			var y := floor_y_local(lp)
			if y > -0.25 and y < 0.35:
				qs.transform = Transform3D(Basis(), global_transform * Vector3(x, y + 0.32, z))
				if space.intersect_shape(qs, 1).is_empty():
					out.append(Vector2(x, z))
			z += step
		x += step
	return out

## The floor's height under a home-local point (a ray down from 1.0 m), or -99.0 if none.
func floor_y_local(lp: Vector3) -> float:
	var space := get_world_3d().direct_space_state
	var a := global_transform * Vector3(lp.x, 1.0, lp.z)
	var b := global_transform * Vector3(lp.x, -1.0, lp.z)
	var hit := space.intersect_ray(PhysicsRayQueryParameters3D.create(a, b))
	if hit.is_empty():
		return -99.0
	return (global_transform.affine_inverse() * (hit.position as Vector3)).y

## Which spot a home-local point is in ("" if none).
static func spot_at(p: Vector3) -> String:
	for k in SPOTS:
		if (SPOTS[k] as Rect2).has_point(Vector2(p.x, p.z)):
			return k
	return ""

# ---------------------------------------------------------------- the kit in HOME (the street lane's reactions)
const H_SMALL := preload("res://town/home/h_small.gd")
## Every reaction HOME places, in WORLD coordinates (xf: home -> world): [{id, script, at, yaw, cfg, part}].
## In each spot at least three things answer the dog (the book, part 5).
func kit(xf: Transform3D) -> Array:
	var out := []
	var turn := xf.basis.get_euler().y
	var add := func(id: String, sc: Script, local: Vector3, yaw: float, cfg: Array, part: String) -> void:
		out.append({"id": "home_" + id, "script": sc, "at": xf * local, "yaw": yaw + turn, "cfg": cfg, "part": part})
	var bin := func(id: String, local: Vector3, yaw: float, rnd: bool, part: String) -> void:
		add.call(id, TownMischief.R_BIN, local, 0.0, [xf * (local + Vector3(0, 0.05, 0)), yaw + turn, rnd], part)
	# C. the street: the puddle by the drain, pigeons on the road (they perch on the ridges), a bin on the corner
	add.call("puddle", TownMischief.R_PUDDLE, Vector3(DRAIN.x - 1.4, ROAD_Y + 0.03, ROAD.y - 1.1), 0.0, [], "street")
	var perch := [Vector3(17.8, 7.45, -6.25), Vector3(20.5, 7.45, -6.25), Vector3(27.0, 7.45, -6.25), Vector3(12.6, 7.4, 21.0), Vector3(44.0, 7.9, 18.8), Vector3(LAMP.x, 4.35, LAMP.z + 0.6)]
	var pw := []
	for p in perch:
		pw.append(xf * p)
	add.call("pigeons", TownMischief.R_PIGEONS, Vector3(21.0, ROAD_Y + 0.03, 7.4), 0.0, [pw, "pigeon"], "street")
	add.call("chalk", H_SMALL, Vector3(13.8, 0.0, PAVE_S.x + 1.15), 0.0, ["chalk", 11.0, 1.9], "street")
	# (5 Dec) the play street: a skipping rope left down on the road, a ball against the south kerb
	add.call("rope", H_SMALL, Vector3(20.6, ROAD_Y, 6.3), 0.4, ["rope"], "street")
	add.call("kerbball", TownMischief.R_BALL, Vector3(45.6, ROAD_Y + 0.03, 9.62), 0.0, [], "street")
	# the postman's front: the bin by his gate (tip it: clang), his washing line (socks up high), a stack of crates
	bin.call("bin_postman", Vector3(POSTMAN.x + 3.1, 0.0, PAVE_N.x + 0.45), 0.0, false, "postman")
	add.call("pline", TownMischief.R_LINE, Vector3(17.8, 0.0, -0.4), PI * 0.5, [], "postman")
	add.call("pstack", TownMischief.R_STACK, Vector3(POSTMAN.y - 1.0, 0.0, PAVE_N.x - 0.7), 0.0, [], "postman")
	# the green: conkers when she barks under the tree, pigeons on the grass, the dog-bag bin
	add.call("conkers", H_SMALL, TREE, 0.0, ["conkers"], "green")
	var gp := [xf * (TREE + Vector3(0, 6.6, -1.2)), xf * (TREE + Vector3(-1.8, 6.0, 0.4)), xf * (BENCH + Vector3(0, 1.0, 0.22)), xf * Vector3(-22.6, 2.05, 6.0)]
	add.call("gpigeons", TownMischief.R_PIGEONS, Vector3(-19.0, 0.03, 3.0), 0.0, [gp, "pigeon"], "green")
	bin.call("bin_green", Vector3(-16.7, 0.0, -2.2), 0.0, true, "green")      # ("Home eye" item 2: east of the path, was at the bench's east end: the walkers to the tree pass the bench there now, clear of the leaf heap's lens)
	# (5 Dec) a heap of fallen leaves under the tree to burst through, long grass along the churchyard wall
	add.call("leaves", H_SMALL, Vector3(-21.0, 0.0, -6.8), 0.0, ["leaves"], "green")
	var gc := Vector3(WEST + 1.25, 0.0, (LANE.x + BACK_S) * 0.5)
	var skips := []
	for r in [Rect2(WEST, 2.3, 3.0, 3.4), Rect2(-23.1, 5.0, 1.2, 2.0), Rect2(-22.9, 10.2, 1.5, 2.2)]:   # lych-gate, noticeboard, kiosk
		skips.append(Rect2((r as Rect2).position - Vector2(gc.x, gc.z), (r as Rect2).size))
	var bz := LANE.x + 2.0
	while bz < BACK_S - 1.0:                                                                    # the buttresses
		skips.append(Rect2(Vector2(WEST - 0.1 - gc.x, bz - 0.45 - gc.z), Vector2(0.75, 0.9)))
		bz += 6.0
	add.call("grass", H_SMALL, gc, 0.0, ["grass", 1.9, BACK_S - LANE.x - 1.2, skips], "green")
	# and at the foot of the corner's west hedge, on the green's side (it was a long dark slab at the dog's eye);
	# turned round (yaw PI) so the grass is longest against the hedge
	add.call("hgrass", H_SMALL, Vector3(-9.25, 0.0, (LANE.y + PAVE_N.x) * 0.5 - 0.1), PI, ["grass", 1.6, PAVE_N.x - LANE.y - 0.9, []], "green")
	# the child's front: her ball (fetch, push it), the bin by her gate
	add.call("ball", TownMischief.R_BALL, Vector3(6.2, 0.03, 15.6), 0.0, [], "child")
	bin.call("bin_child", Vector3(CHILD.y - 0.6, 0.0, PAVE_S.y + 0.6), 0.0, false, "child")
	add.call("swing", H_SMALL, Vector3(6.35, 0.0, 15.2), 0.0, ["swing"], "child")
	# the gardener's front: his flower bed (the dog's own bone is buried in it)
	add.call("bed", TownMischief.R_DIG, Vector3(-11.5, 0.0, 17.2), 0.0, [], "gardener")
	add.call("gstack", TownMischief.R_STACK, Vector3(-13.2, 0.0, 15.0), 0.0, [], "gardener")
	bin.call("bin_gardener", Vector3(-3.2, 0.0, PAVE_S.y + 0.6), 0.0, false, "gardener")
	# H. the back lane: the quiet house's washing line across it (the big sheet: the ghost), bins at the gates
	add.call("line", TownMischief.R_LINE, Vector3(QUIET.x + 2.05, 0.0, -12.6), 0.0, [], "lane")
	bin.call("bin_lane0", Vector3(POSTMAN.x + 3.2, 0.0, LANE.y - 0.5), 0.0, false, "lane")
	bin.call("bin_lane1", Vector3(QUIET.x + 3.6, 0.0, LANE.y - 0.5), 0.0, false, "lane")
	bin.call("bin_lane2", Vector3(-3.0, 0.0, LANE.y - 0.5), 0.0, true, "lane")
	# the quiet house's front: two bins by its gate
	bin.call("bin_quiet", Vector3(QUIET.x + 3.4, 0.0, PAVE_N.x - 0.5), 0.0, false, "quiet")
	# the lock-up yard: a cat on its wall that runs along it, a bin knocked about
	add.call("cat", TownMischief.R_CAT, Vector3(YARD.x, 1.92, -9.0), PI * 0.5, [], "lockup")
	bin.call("bin_yard", Vector3(45.0, 0.0, 1.6), 0.4, true, "lockup")
	add.call("ystack", TownMischief.R_STACK, Vector3(38.0, 0.0, -5.6), 0.0, [], "lockup")
	# the baker's corner: the long loaves on a tray by her door, a crate of apples, the bell over the door
	add.call("loaf", TownMischief.R_TREAT, Vector3(BAKER.x + 4.4, 0.0, 13.0), 0.0, ["loaf"], "baker")
	add.call("crate", TownMischief.R_CRATE, Vector3(BAKER.x + 9.6, 0.0, 13.0), 0.0, ["ground"], "baker")
	add.call("bell", H_SMALL, Vector3(BAKER.x + 9.0, 0.0, 13.6), PI, ["bell"], "baker")
	# (step 10, "something near her in every view": the gaps the rule home_near found, filled from the book's part 5)
	# pigeons on the old lady's lawn (11: chase them; the corner's hedge hides them from the green)
	var lp := [xf * Vector3(-2.0, 2.8, -4.3), xf * Vector3(-4.6, 1.0, 2.75), xf * Vector3(1.4, 1.0, 2.75), xf * Vector3(LAMP.x, 4.35, LAMP.z + 0.6)]
	add.call("lpigeons", TownMischief.R_PIGEONS, Vector3(-4.2, 0.03, -0.8), 0.0, [lp, "pigeon"], "corner")
	# her flower pots stacked by the step (D: "pots and a watering can by the step"): they topple
	add.call("ostack", TownMischief.R_STACK, Vector3(-3.4, 0.0, -3.2), 0.0, [], "corner")
	# a puddle in the road's west half and one by the manhole (10: splash it), after the night's rain
	add.call("puddle_w", TownMischief.R_PUDDLE, Vector3(-8.5, ROAD_Y + 0.03, ROAD.x + 1.6), 0.0, [], "street")
	add.call("puddle_e", TownMischief.R_PUDDLE, Vector3(35.8, ROAD_Y + 0.03, 7.0), 0.0, [], "street")
	# the gardener's prize-marrow bed (I.1: "a raised bed with one giant prize marrow"; dig it)
	add.call("marrow", TownMischief.R_DIG, Vector3(-8.4, 0.0, 16.6), 0.0, [], "gardener")
	# the lock-up yard's long grass (2.0 H: "junk, long grass"): along its west wall and by its street fence; she hides in it
	add.call("ygrass", H_SMALL, Vector3(YARD.x + 0.95, 0.0, -4.6), 0.0, ["grass", 1.6, 13.0, []], "lockup")
	add.call("ygrass2", H_SMALL, Vector3(37.4, 0.0, PAVE_N.x - 0.85), PI * 0.5, ["grass", 1.3, 5.2, []], "lockup")
	# the back lane (H: "wheelie bins at every back gate"): bins at the other back gates, both sides
	bin.call("bin_lane3", Vector3(36.0, 0.0, LANE.y - 0.5), 0.3, false, "lane")
	bin.call("bin_lane4", Vector3(12.9, 0.0, LANE.y - 0.5), -0.2, false, "lane")
	bin.call("bin_lane5", Vector3(8.9, 0.0, LANE.x + 0.55), 0.1, false, "lane")
	bin.call("bin_lane6", Vector3(45.9, 0.0, LANE.x + 0.55), -0.3, true, "lane")
	# the child's ball in the road's west half (C: "push the child's ball"; a play street has two)
	add.call("rball", TownMischief.R_BALL, Vector3(-1.2, ROAD_Y + 0.03, 8.7), 0.0, [], "street")
	# a stack of crates by the gap (K: the junk at the lock-up; the kit's stack is blue crates, not paint tins): they topple
	add.call("tins", TownMischief.R_STACK, Vector3(46.4, 0.0, -7.6), 0.0, [], "lockup")      # (step 10, item 4: it stood by the gap, a metre from the lens on the viaduct path; now by the junk heap)
	# a milk crate on the quiet house's path (I.4: "a milk crate")
	add.call("qcrate", TownMischief.R_CRATE, Vector3(29.6, 0.0, 0.6), 0.0, ["ground"], "quiet")
	# the small fronts: a bin at each
	for k in 3:
		bin.call("bin_small%d" % k, Vector3(SMALL.x + k * 6.0 + 3.1, 0.0, FRONT_S - 0.5), 0.0, k == 1, "small")
	# the gap-fillers are for what is NEAR her (6 m): drawn only to FILL_FAR (the budget: from the green end they
	# cost 3,500 triangles and 10 calls drawn to 22 m)
	for sp in out:
		if str(sp.id).trim_prefix("home_") in FILLERS:
			sp["far"] = FILL_FAR
	return out

const FILLERS := ["lpigeons", "ostack", "puddle_w", "puddle_e", "marrow", "qcrate", "ygrass", "ygrass2", "bin_lane3", "bin_lane4", "bin_lane5", "bin_lane6", "rball", "tins"]
const FILL_FAR := 12.0

## Four people standing in the street (the budget's people), in WORLD coordinates. Roles only.
func folk(xf: Transform3D) -> Array:
	var turn := xf.basis.get_euler().y
	var P := func(id: String, role: String, cols: Array, local: Vector3, yaw: float) -> Dictionary:
		return {"id": "home_" + id, "role": role, "cols": cols, "at": xf * local, "yaw": yaw + turn, "route": []}
	return [
		P.call("postman", "postman", [Color(0.32, 0.42, 0.72), Color(0.22, 0.26, 0.42), Color(0.87, 0.68, 0.55), Color(0.25, 0.18, 0.12)], Vector3(POSTMAN.x + 2.2, 0.05, PAVE_N.x + 0.9), PI),
		P.call("child", "child", [Color(0.95, 0.75, 0.3), Color(0.3, 0.35, 0.5), Color(0.6, 0.42, 0.32), Color(0.12, 0.1, 0.1)], Vector3(7.0, 0.05, 14.6), 0.4),
		P.call("gardener", "feeder", [Color(0.4, 0.65, 0.45), Color(0.45, 0.35, 0.25), Color(0.95, 0.8, 0.68), Color(0.85, 0.85, 0.82)], Vector3(-9.0, 0.05, 14.2), 0.0),
		P.call("baker", "shopkeeper", [Color(0.96, 0.95, 0.92), Color(0.3, 0.35, 0.5), Color(0.87, 0.68, 0.55), Color(0.75, 0.55, 0.3)], Vector3(BAKER.x + 9.0, 0.05, 12.9), 0.0),
	]
