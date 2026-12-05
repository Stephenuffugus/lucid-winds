class_name HomePlaces
extends RefCounted
## WHERE PEOPLE AND ANIMALS GO IN HOME (5 Dec; for the CAST lane's passers-by and residents and the STORY
## lane's routines). Home-local metres (HomeWorld's frame: x east along the street to the arch, z south,
## y up; pavements and gardens at 0, the road 0.12 lower). For WORLD points ask the placed HOME:
## `town.home.places_world()` (the same dictionary, every point turned into the world).
##
## How to read it:
##   ROUTES[name]    a walking line, end to end and back; feet at y. Never through a wall, a hedge, a bin or
##                   a shut gate, never into a hiding place (people do not follow her there).
##   STANDS[name]    {at, face, pose, via}: where a person stops. `face` is the point they look at; pose
##                   "stand" or "sit" (at.y is then the seat); `via` the clear walk from a route point to `at`.
##   WINDOWS         [[a point on a route, the point looked at], ...]: CastExtras.setup(path, WINDOWS, n).
##   SURFACES[name]  [a, b]: a straight line a squirrel or a crow walks, feet at y (wall tops, a fence's
##                   top, the lock-ups' roof edge, the big tree's two low branches).
##   PERCHES         {"squirrel": {name: point}, "crow": {name: point}}: where each likes to stop, feet at y.
## The rule test `home_places` walks every route and every via with a person-sized capsule and stands a
## squirrel on every surface and perch (test/town-home-rules.mjs home_places).

const ROUTES := {
	# the north pavement, the middle of it (the bins stand at its back, the lamp at its kerb)
	# ("Home eye" item 2: every line here keeps LENS_CLEAR from the views' lenses) 3.9 -> 3.7; past the lock-up
	# yard (the baker's and the lock-up's lenses stand at its fence) a step off the kerb into the road's edge
	"pave_n": [Vector3(-15.5, 0, 3.7), Vector3(-1.15, 0, 3.7), Vector3(13.6, 0, 3.7), Vector3(14.6, 0, 3.9), Vector3(16.4, 0, 3.9),
		Vector3(17.4, 0, 3.7), Vector3(33.0, 0, 3.7), Vector3(37.2, 0, 3.7), Vector3(38.2, -0.12, 5.75), Vector3(42.2, -0.12, 5.75),
		Vector3(43.3, 0, 4.9), Vector3(44.4, 0, 3.7), Vector3(50.0, 0, 3.7)],
	# the south pavement (the post box and the lamps at its kerb, the telegraph pole at its back)
	# (item 2) 11.45 -> 11.85 (the street views' lenses stand in the road); round the telegraph pole at 26
	"pave_s": [Vector3(-15.0, 0, 11.45), Vector3(-13.5, 0, 11.85), Vector3(4.0, 0, 11.85), Vector3(22.0, 0, 11.85), Vector3(25.0, 0, 11.85), Vector3(25.6, 0, 11.65),
		Vector3(26.4, 0, 11.65), Vector3(27.0, 0, 11.85), Vector3(37.2, 0, 11.85), Vector3(47.0, 0, 11.85),
		Vector3(48.0, 0, 11.45), Vector3(50.0, 0, 11.45)],
	# across the green: from the north pavement's west end, past the bench's bin, up the gravel path to the big
	# tree (the lane beyond is a hiding place: nobody walks into it)
	# (item 2) past the bench's east end onto the gravel path's west edge (the leaf heap's lens stood on the old line)
	"green": [Vector3(-15.5, 0, 3.7), Vector3(-17.2, 0, 1.0), Vector3(-17.4, 0, -2.0), Vector3(-18.4, 0, -2.9), Vector3(-19.3, 0, -3.6), Vector3(-19.3, 0, -6.0),
		Vector3(-18.6, 0, -7.6), Vector3(-18.1, 0, -12.6)],
	# the green's south half: from the south pavement's west end, past the noticeboard, to join the green route
	"green_s": [Vector3(-15.0, 0, 11.45), Vector3(-18.2, 0, 10.2), Vector3(-19.6, 0, 7.6), Vector3(-19.0, 0, 3.6), Vector3(-17.2, 0, 1.0)],
}

const STANDS := {
	# a doorstep: the quiet house's front step (milk and a paper on it); a caller faces the door
	"doorstep": {"at": Vector3(25.0, 0, -2.55), "face": Vector3(25.0, 1.6, -3.5), "pose": "stand",
		"via": [Vector3(25.0, 0, 3.7), Vector3(25.0, 0, 2.7), Vector3(25.0, 0, -2.55)]},
	# the bench on the green, facing the big tree (sit: at.y is the seat)
	# (item 2) at the bench's east end, not its middle (the lens behind the bench was 2 m from a sitter there)
	"bench": {"at": Vector3(-18.95, 0.47, -2.05), "face": Vector3(-18.95, 1.0, -7.0), "pose": "sit",
		"via": [Vector3(-19.3, 0, -3.6), Vector3(-18.95, 0, -2.75)]},
	# the post box: its slot faces the pavement
	"postbox": {"at": Vector3(37.2, 0, 11.4), "face": Vector3(37.2, 1.0, 10.75), "pose": "stand",
		"via": [Vector3(36.0, 0, 11.85), Vector3(37.2, 0, 11.4)]},
	# the baker's window (the long loaves on the tray behind the glass)
	"baker_window": {"at": Vector3(42.2, 0, 12.85), "face": Vector3(42.2, 1.2, 13.6), "pose": "stand",
		"via": [Vector3(42.2, 0, 11.85), Vector3(42.2, 0, 12.85)]},
	# a garden gate: the gardener's, looking over it at his prize marrow
	"gate": {"at": Vector3(-4.6, 0, 11.95), "face": Vector3(-5.2, 0.6, 14.0), "pose": "stand",
		"via": [Vector3(-4.6, 0, 11.85), Vector3(-4.6, 0, 11.95)]},
	# the lamp at the arch: waiting under it, looking toward the arch
	"lamp_arch": {"at": Vector3(48.6, 0, 11.55), "face": Vector3(52.8, 1.5, 7.7), "pose": "stand",
		"via": [Vector3(47.0, 0, 11.85), Vector3(48.6, 0, 11.55)]},
}

## [a point on a route, the point looked at]: the low windows a passer-by turns to (the baker's two, the
## child's, two small fronts', the gardener's across his lawn, the postman's across his front garden)
const WINDOWS := [
	[Vector3(41.5, 0, 11.85), Vector3(41.5, 1.3, 13.6)],
	[Vector3(46.6, 0, 11.85), Vector3(48.0, 1.3, 13.6)],
	[Vector3(14.4, 0, 11.85), Vector3(14.4, 1.45, 18.0)],
	[Vector3(22.2, 0, 11.85), Vector3(22.2, 1.45, 18.0)],
	[Vector3(34.2, 0, 11.85), Vector3(34.2, 1.45, 18.0)],
	[Vector3(-0.6, 0, 11.85), Vector3(-0.6, 1.45, 18.0)],
	[Vector3(19.0, 0, 3.7), Vector3(19.0, 1.45, -3.5)],
]

const SURFACES := {
	# the back lane's north wall (the ring), in three: (item 2) not along the top above the lane's two lenses
	"lane_wall": [Vector3(-23.8, 2.22, -16.4), Vector3(9.9, 2.22, -16.4)],
	"lane_wall_mid": [Vector3(14.9, 2.22, -16.4), Vector3(23.0, 2.22, -16.4)],
	"lane_wall_e": [Vector3(28.0, 2.22, -16.4), Vector3(52.3, 2.22, -16.4)],
	"church_wall_n": [Vector3(-24.25, 2.62, -15.8), Vector3(-24.25, 2.62, -6.4)],    # the churchyard wall, north of the lych-gate
	"church_wall_mid": [Vector3(-24.25, 2.62, -2.4), Vector3(-24.25, 2.62, 2.3)],    # (item 2: a gap over the long grass's lens)
	"church_wall_s": [Vector3(-24.25, 2.62, 5.7), Vector3(-24.25, 2.62, 15.6)],      # and south of it (short of the south-west corner's lens)
	"postman_back": [Vector3(15.5, 2.02, -11.875), Vector3(22.7, 2.02, -11.875)],    # the back yards' walls on the lane
	"quiet_back": [Vector3(25.5, 2.02, -11.875), Vector3(32.6, 2.02, -11.875)],
	"party_wall": [Vector3(22.8, 2.02, -11.6), Vector3(22.8, 2.02, -9.2)],           # between the two back yards
	"yard_wall_n": [Vector3(32.8, 2.02, -11.6), Vector3(32.8, 2.02, -9.2)],         # the lock-up yard's west wall (the cat's),
	"yard_wall_s": [Vector3(32.8, 2.02, -3.3), Vector3(32.8, 2.02, 2.3)],            # either side of the quiet house's flank
	"lockup_roofs": [Vector3(35.6, 2.74, -7.0), Vector3(47.8, 2.74, -7.0)],          # the front edge of the three lock-ups' flat roofs
	"yard_fence_w": [Vector3(33.1, 1.75, 2.7), Vector3(37.6, 1.75, 2.7)],             # (item 2) short of the baker's lens            # the yard's street fence, its picket tops
	"yard_fence_e": [Vector3(44.2, 1.75, 2.7), Vector3(52.5, 1.75, 2.7)],
	"cat_wall": [Vector3(4.65, 1.31, -11.8), Vector3(4.65, 1.31, 2.6)],              # the story corner's cat wall
	"gardener_side": [Vector3(-16.8, 2.22, 18.15), Vector3(-7.2, 2.22, 18.15)],      # the south fronts' side walls
	"child_side": [Vector3(4.2, 2.22, 18.15), Vector3(7.8, 2.22, 18.15)],
	# the big tree's two low branches, out from under the crown (HomeWorld._green): over the green, over the lane
	"branch_green": [Vector3(-19.6, 2.95, -9.2), Vector3(-17.4, 3.35, -7.5)],
	"branch_lane": [Vector3(-19.8, 3.15, -9.9), Vector3(-18.6, 3.55, -12.2)],
}

const PERCHES := {
	"squirrel": {
		"branch_green": Vector3(-17.8, 3.28, -7.8), "branch_lane": Vector3(-19.0, 3.42, -11.4),
		"lane_wall_tree": Vector3(-17.5, 2.22, -16.4), "church_wall": Vector3(-24.25, 2.62, -8.0),
		"bird_table": Vector3(-12.2, 1.46, 13.6), "bench_arm": Vector3(-18.76, 0.69, -2.0),
		"postbox": Vector3(37.2, 1.32, 10.75), "yard_fence": Vector3(36.0, 1.75, 2.7),
		"conker_stump": Vector3(-21.2, 0.45, 15.8),
	},
	"crow": {
		"lamp": Vector3(17.0, 4.28, 5.37), "pole_top": Vector3(26.0, 7.0, 12.1), "pole_bar": Vector3(26.5, 6.75, 12.1),
		"lockup_roof": Vector3(41.7, 2.74, -7.6), "postman_chimney": Vector3(21.9, 7.75, -6.25),
		"kiosk": Vector3(-22.2, 2.75, 11.2), "noticeboard": Vector3(-22.6, 2.1, 6.0), "lane_wall": Vector3(8.0, 2.22, -16.4),
		"tree_top": Vector3(-19.4, 8.3, -12.7), "church_angel": Vector3(-26.6, 3.07, 17.0),
	},
}

## The crow's perches on tops that are only drawn (a lamp's cap, the pole, a chimney pot, the noticeboard's roof,
## the crown, the stone angel): HomeWorld lays a small solid pad on L_PERCH under each (nothing else meets it).
const PADS := ["lamp", "pole_top", "pole_bar", "postman_chimney", "noticeboard", "tree_top", "church_angel"]

## ("Home eye" item 2) NOBODY STANDS IN HER LENS. No route, stand, via, window, surface or perch above, and no
## resident's stop, comes nearer than this to where the player's camera is in the first second of any HOME
## view (rule home_lens; a body there covered a third of the frame at her gate).
const LENS_CLEAR := 2.5
## The CAST lane's places (game/cast/rounds.gd PLACES, by name) whose first point stood within LENS_CLEAR of a
## view's lens, moved: {place: {"at": the stop, "face": what they look at, "act_at": where their act lands}}.
## HomeRounds (h_rounds.gd) wears it in HOME's page; asked of CAST: read it in CastRounds.spot / place_of.
const RESIDENT_STOPS := {
	# the evening's catch in the road: it stood round her gate (the postman 0.7 m from the "out" lens, 44 % of
	# its frame); now 5 m on toward the lamp, in front of her as she comes out, across the road
	"catch_child": {"at": Vector3(13.0, 0, 6.4), "face": Vector3(14.2, 1.0, 9.4), "act_at": Vector3(14.0, 0.0, 9.2)},
	"catch_postman": {"at": Vector3(14.2, 0, 9.4), "face": Vector3(13.0, 1.0, 6.4)},
	"catch_puppy": {"at": Vector3(13.4, 0, 7.9), "face": Vector3(13.0, 0.3, 6.4)},
	# the postman's morning round: in by the arch (he waited IN its mouth, on the arch lens), letters at her
	# GATE (he walked up to her kitchen door, the yard's lens), the child's gate from the garden's east side
	"arch": {"at": Vector3(49.6, 0, 10.0)},
	"dog_door": {"at": Vector3(8.3, 0, 3.0), "face": Vector3(8.3, 1.0, 2.2)},
	"child_gate_in": {"at": Vector3(12.6, 0, 13.3)},
	"child_garden": {"at": Vector3(13.0, 0, 15.9)},
	# his own step: ON it (he sat in front of it, 2.3 m from the lens of her at his step)
	"postman_step": {"at": Vector3(15.0, 0, -3.05)},
	# ("Home eye" item 5) by role/part: at evening the squirrel sits on the sawn stump by its buried conkers, nibbling
	# one, facing her as she comes (it sat on the baker's awning, 60 m off; its far build is asked of CAST)
	"squirrel/evening": {"place": "awning", "at": Vector3(-21.2, 0.45, 15.8), "face": Vector3(-19.0, 0.4, 14.9)},
}

## Every point of the dictionary above, turned by xf (home-local to world).
static func to_world(xf: Transform3D) -> Dictionary:
	var tw := func(v): return xf * (v as Vector3)
	var routes := {}
	for k in ROUTES:
		routes[k] = (ROUTES[k] as Array).map(tw)
	var stands := {}
	for k in STANDS:
		var s: Dictionary = STANDS[k]
		stands[k] = {"at": xf * (s.at as Vector3), "face": xf * (s.face as Vector3), "pose": s.pose, "via": (s.via as Array).map(tw)}
	var wins := []
	for w in WINDOWS:
		wins.append([xf * (w[0] as Vector3), xf * (w[1] as Vector3)])
	var surf := {}
	for k in SURFACES:
		surf[k] = (SURFACES[k] as Array).map(tw)
	var per := {}
	for who in PERCHES:
		per[who] = {}
		for k in PERCHES[who]:
			per[who][k] = xf * (PERCHES[who][k] as Vector3)
	return {"routes": routes, "stands": stands, "windows": wins, "surfaces": surf, "perches": per}
