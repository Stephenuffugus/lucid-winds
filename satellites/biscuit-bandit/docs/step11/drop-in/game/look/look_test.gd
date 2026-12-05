extends Node3D
## Biscuit Bandit: the corner look test (step 11). Open game/look/look_test.tscn and press F6.
##
## A self-contained scene in the game's own engine: a stand-in of the play street
## at the dog's height, lit and graded by look_director.gd. It touches no lane's files
## and main.tscn never loads it. Keys: 1 morning, 2 midday, 3 evening, 4 night,
## D the nap dream, L "Look: full / light". The label shows draw calls and triangles.
##
## The tables below are read by tools/render_look.py, which renders the proof sheets
## from them (no Godot here). Keep one row per line, values only.

@export var start_part := "evening"
@export var fade_seconds := 2.0

const CAMERA_POS := Vector3(0.55, 1.3, 2.7)
const CAMERA_LOOK := Vector3(0.0, 0.75, -6.0)
const CAMERA_FOV := 55.0

# Surfaces: one material each, so one draw call each for the whole corner.
# pattern: 0 plain, 1 brick, 2 cobble, 3 paving (corner_surface.gdshader). "lit": window or lamp glass.
const SURFACES := [
	{"name": "cobble", "color": Color(0.56, 0.53, 0.50), "pattern": 2},
	{"name": "paving", "color": Color(0.72, 0.70, 0.66), "pattern": 3},
	{"name": "brick", "color": Color(0.70, 0.36, 0.27), "pattern": 1},
	{"name": "render", "color": Color(0.93, 0.87, 0.74), "pattern": 0},
	{"name": "slate", "color": Color(0.33, 0.35, 0.42), "pattern": 0},
	{"name": "window", "color": Color(0.18, 0.20, 0.26), "lit": "window"},
	{"name": "iron", "color": Color(0.14, 0.15, 0.16), "pattern": 0},
	{"name": "lamp_glass", "color": Color(0.95, 0.85, 0.62), "lit": "lamp"},
	{"name": "door_paint", "color": Color(0.20, 0.40, 0.36), "pattern": 0},
	{"name": "leaves", "color": Color(0.38, 0.56, 0.30), "pattern": 0},
	{"name": "bark", "color": Color(0.38, 0.28, 0.20), "pattern": 0},
	{"name": "viaduct", "color": Color(0.56, 0.38, 0.32), "pattern": 1},
	{"name": "painted", "color": Color(1.0, 1.0, 1.0), "vertex_color": true},
]

# Ground shade along walls and kerbs (ax, az, bx, bz): the light AO of the step 10 plan.
const AO_WALLS := [Vector4(-6.4, 4.0, -6.4, -36.0), Vector4(6.4, -5.2, 6.4, -13.8), Vector4(4.4, -15.0, 4.4, -26.0), Vector4(4.8, -15.0, 4.8, -26.0), Vector4(-4.0, 8.0, -4.0, -56.0), Vector4(4.0, 8.0, 4.0, -56.0)]

const DOG_POS := Vector3(0.0, 0.0, 0.0)
const CAT_POS := Vector3(4.6, 1.8, -17.5)
const CROW_POS := Vector3(1.9, 0.0, -2.9)   # on the cobbles near her (only if game/friends is dropped in)
# Contact shadows (x, z, size): under her, the pots, the ball, the bowl and the lamp bases.
const SHADOWS := [Vector3(0.0, 0.0, 0.75), Vector3(1.9, -2.9, 0.4), Vector3(4.35, -2.2, 0.6), Vector3(4.35, -3.0, 0.6), Vector3(-1.0, -1.9, 0.35), Vector3(0.9, 0.6, 0.42)]

const CORNER := [
	{"name": "street", "shape": "box", "size": Vector3(8.0, 0.1, 64.0), "pos": Vector3(0.0, -0.05, -24.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0},
	{"name": "pave_l", "shape": "box", "size": Vector3(2.4, 0.24, 64.0), "pos": Vector3(-5.2, 0.0, -24.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "pave_r", "shape": "box", "size": Vector3(2.4, 0.24, 64.0), "pos": Vector3(5.2, 0.0, -24.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "green", "shape": "box", "size": Vector3(14.0, 0.2, 18.0), "pos": Vector3(13.4, 0.0, -32.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 9},
	{"name": "house_0", "shape": "box", "size": Vector3(5.0, 6.4, 9.8), "pos": Vector3(-8.9, 3.2, -0.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "roof_0", "shape": "prism", "size": Vector3(5.8, 2.2, 10.0), "pos": Vector3(-8.9, 7.5, -0.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 4},
	{"name": "stack_0", "shape": "box", "size": Vector3(0.8, 1.6, 1.2), "pos": Vector3(-8.9, 8.4, 3.7), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "pot_0", "shape": "cylinder", "size": Vector3(0.26, 0.5, 0.26), "pos": Vector3(-8.9, 9.45, 3.7), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.72, 0.4, 0.28)},
	{"name": "door_0", "shape": "box", "size": Vector3(0.06, 2.1, 1.0), "pos": Vector3(-6.38, 1.05, -3.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 8},
	{"name": "step_0", "shape": "box", "size": Vector3(0.5, 0.16, 1.3), "pos": Vector3(-6.15, 0.08, -3.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "win_0_0_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 1.75, 1.9), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_0_0_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 1.0899999999999999, 1.9), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_0_1_0", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, -3.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_0_1_0", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, -3.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_0_1_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, 1.9), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_0_1_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, 1.9), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "house_1", "shape": "box", "size": Vector3(5.0, 6.4, 9.8), "pos": Vector3(-8.9, 3.2, -10.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "roof_1", "shape": "prism", "size": Vector3(5.8, 2.2, 10.0), "pos": Vector3(-8.9, 7.5, -10.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 4},
	{"name": "stack_1", "shape": "box", "size": Vector3(0.8, 1.6, 1.2), "pos": Vector3(-8.9, 8.4, -6.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "pot_1", "shape": "cylinder", "size": Vector3(0.26, 0.5, 0.26), "pos": Vector3(-8.9, 9.45, -6.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.72, 0.4, 0.28)},
	{"name": "door_1", "shape": "box", "size": Vector3(0.06, 2.1, 1.0), "pos": Vector3(-6.38, 1.05, -13.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 8},
	{"name": "step_1", "shape": "box", "size": Vector3(0.5, 0.16, 1.3), "pos": Vector3(-6.15, 0.08, -13.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "win_1_0_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 1.75, -8.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_1_0_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 1.0899999999999999, -8.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_1_1_0", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, -13.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_1_1_0", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, -13.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_1_1_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, -8.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_1_1_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, -8.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "house_2", "shape": "box", "size": Vector3(5.0, 6.4, 9.8), "pos": Vector3(-8.9, 3.2, -20.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "roof_2", "shape": "prism", "size": Vector3(5.8, 2.2, 10.0), "pos": Vector3(-8.9, 7.5, -20.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 4},
	{"name": "stack_2", "shape": "box", "size": Vector3(0.8, 1.6, 1.2), "pos": Vector3(-8.9, 8.4, -16.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "pot_2", "shape": "cylinder", "size": Vector3(0.26, 0.5, 0.26), "pos": Vector3(-8.9, 9.45, -16.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.72, 0.4, 0.28)},
	{"name": "door_2", "shape": "box", "size": Vector3(0.06, 2.1, 1.0), "pos": Vector3(-6.38, 1.05, -23.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 8},
	{"name": "step_2", "shape": "box", "size": Vector3(0.5, 0.16, 1.3), "pos": Vector3(-6.15, 0.08, -23.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "win_2_0_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 1.75, -18.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_2_0_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 1.0899999999999999, -18.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_2_1_0", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, -23.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_2_1_0", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, -23.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_2_1_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, -18.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_2_1_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, -18.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "house_3", "shape": "box", "size": Vector3(5.0, 6.4, 9.8), "pos": Vector3(-8.9, 3.2, -30.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "roof_3", "shape": "prism", "size": Vector3(5.8, 2.2, 10.0), "pos": Vector3(-8.9, 7.5, -30.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 4},
	{"name": "stack_3", "shape": "box", "size": Vector3(0.8, 1.6, 1.2), "pos": Vector3(-8.9, 8.4, -26.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "pot_3", "shape": "cylinder", "size": Vector3(0.26, 0.5, 0.26), "pos": Vector3(-8.9, 9.45, -26.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.72, 0.4, 0.28)},
	{"name": "door_3", "shape": "box", "size": Vector3(0.06, 2.1, 1.0), "pos": Vector3(-6.38, 1.05, -33.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 8},
	{"name": "step_3", "shape": "box", "size": Vector3(0.5, 0.16, 1.3), "pos": Vector3(-6.15, 0.08, -33.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "win_3_0_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 1.75, -28.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_3_0_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 1.0899999999999999, -28.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_3_1_0", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, -33.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_3_1_0", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, -33.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "win_3_1_1", "shape": "box", "size": Vector3(0.06, 1.2, 0.9), "pos": Vector3(-6.38, 4.6, -28.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "sill_3_1_1", "shape": "box", "size": Vector3(0.2, 0.08, 1.05), "pos": Vector3(-6.32, 3.9399999999999995, -28.1), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "cottage", "shape": "box", "size": Vector3(5.0, 4.0, 8.5), "pos": Vector3(8.9, 2.0, -9.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 3},
	{"name": "cottage_roof", "shape": "prism", "size": Vector3(5.8, 2.0, 8.9), "pos": Vector3(8.9, 5.0, -9.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 4},
	{"name": "cottage_stack", "shape": "box", "size": Vector3(0.8, 1.4, 1.0), "pos": Vector3(8.9, 5.8, -6.2), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "cottage_pot", "shape": "cylinder", "size": Vector3(0.26, 0.5, 0.26), "pos": Vector3(8.9, 6.75, -6.2), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.72, 0.4, 0.28)},
	{"name": "cottage_door", "shape": "box", "size": Vector3(0.06, 2.0, 1.0), "pos": Vector3(6.38, 1.0, -8.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 8},
	{"name": "cottage_win_a", "shape": "box", "size": Vector3(0.06, 1.1, 1.3), "pos": Vector3(6.38, 1.7, -11.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "cottage_win_b", "shape": "box", "size": Vector3(0.06, 0.9, 1.1), "pos": Vector3(6.38, 3.1, -9.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 5},
	{"name": "cottage_sill", "shape": "box", "size": Vector3(0.22, 0.08, 1.45), "pos": Vector3(6.32, 1.1, -11.3), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "garden_wall", "shape": "box", "size": Vector3(0.3, 0.8, 6.0), "pos": Vector3(6.6, 0.4, -2.6), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "cats_wall", "shape": "box", "size": Vector3(0.4, 1.7, 11.0), "pos": Vector3(4.6, 0.85, -20.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 2},
	{"name": "cats_wall_cap", "shape": "box", "size": Vector3(0.5, 0.1, 11.0), "pos": Vector3(4.6, 1.75, -20.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 1},
	{"name": "trunk", "shape": "cylinder", "size": Vector3(0.7, 5.0, 0.7), "pos": Vector3(11.5, 2.5, -30.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 10, "top": 0.7, "bottom": 1.0},
	{"name": "canopy_0", "shape": "sphere", "size": Vector3(4.6, 3.9099999999999997, 4.6), "pos": Vector3(11.5, 6.2, -30.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 9, "seg": Vector2i(10, 5)},
	{"name": "canopy_1", "shape": "sphere", "size": Vector3(3.2, 2.72, 3.2), "pos": Vector3(9.9, 5.2, -28.8), "rot": Vector3(0.0, 0.0, 0.0), "mat": 9, "seg": Vector2i(10, 5)},
	{"name": "canopy_2", "shape": "sphere", "size": Vector3(3.4, 2.8899999999999997, 3.4), "pos": Vector3(13.2, 5.4, -31.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 9, "seg": Vector2i(10, 5)},
	{"name": "canopy_3", "shape": "sphere", "size": Vector3(3.0, 2.55, 3.0), "pos": Vector3(11.8, 7.4, -29.6), "rot": Vector3(0.0, 0.0, 0.0), "mat": 9, "seg": Vector2i(10, 5)},
	{"name": "viaduct_deck", "shape": "box", "size": Vector3(60.0, 2.4, 3.2), "pos": Vector3(0.0, 9.0, -44.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "viaduct_parapet", "shape": "box", "size": Vector3(60.0, 0.6, 0.3), "pos": Vector3(0.0, 10.5, -42.55), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "pier_0", "shape": "box", "size": Vector3(2.4, 7.9, 3.0), "pos": Vector3(-24.0, 3.95, -44.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "pier_1", "shape": "box", "size": Vector3(2.4, 7.9, 3.0), "pos": Vector3(-14.0, 3.95, -44.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "pier_2", "shape": "box", "size": Vector3(2.4, 7.9, 3.0), "pos": Vector3(-4.6, 3.95, -44.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "pier_3", "shape": "box", "size": Vector3(2.4, 7.9, 3.0), "pos": Vector3(4.6, 3.95, -44.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "pier_4", "shape": "box", "size": Vector3(2.4, 7.9, 3.0), "pos": Vector3(14.0, 3.95, -44.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "pier_5", "shape": "box", "size": Vector3(2.4, 7.9, 3.0), "pos": Vector3(24.0, 3.95, -44.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 11},
	{"name": "flowerpot_0", "shape": "cylinder", "size": Vector3(0.42, 0.42, 0.42), "pos": Vector3(4.35, 0.33, -2.2), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.78, 0.42, 0.28), "top": 1.0, "bottom": 0.75, "seg": Vector2i(10, 0)},
	{"name": "flower_0_0", "shape": "sphere", "size": Vector3(0.2, 0.17, 0.2), "pos": Vector3(4.35, 0.62, -2.2), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.95, 0.4, 0.55), "seg": Vector2i(8, 4)},
	{"name": "flower_0_1", "shape": "sphere", "size": Vector3(0.2, 0.17, 0.2), "pos": Vector3(4.449999999999999, 0.62, -2.12), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(1.0, 0.8, 0.3), "seg": Vector2i(8, 4)},
	{"name": "flower_0_2", "shape": "sphere", "size": Vector3(0.2, 0.17, 0.2), "pos": Vector3(4.26, 0.62, -2.14), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.95, 0.55, 0.7), "seg": Vector2i(8, 4)},
	{"name": "flowerpot_1", "shape": "cylinder", "size": Vector3(0.42, 0.42, 0.42), "pos": Vector3(4.35, 0.33, -3.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.78, 0.42, 0.28), "top": 1.0, "bottom": 0.75, "seg": Vector2i(10, 0)},
	{"name": "flower_1_0", "shape": "sphere", "size": Vector3(0.2, 0.17, 0.2), "pos": Vector3(4.35, 0.62, -3.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.95, 0.4, 0.55), "seg": Vector2i(8, 4)},
	{"name": "flower_1_1", "shape": "sphere", "size": Vector3(0.2, 0.17, 0.2), "pos": Vector3(4.449999999999999, 0.62, -2.92), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(1.0, 0.8, 0.3), "seg": Vector2i(8, 4)},
	{"name": "flower_1_2", "shape": "sphere", "size": Vector3(0.2, 0.17, 0.2), "pos": Vector3(4.26, 0.62, -2.94), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.95, 0.55, 0.7), "seg": Vector2i(8, 4)},
	{"name": "ball", "shape": "sphere", "size": Vector3(0.22, 0.22, 0.22), "pos": Vector3(-1.0, 0.11, -1.9), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.92, 0.22, 0.2), "seg": Vector2i(10, 5)},
	{"name": "ball_band", "shape": "cylinder", "size": Vector3(0.225, 0.05, 0.225), "pos": Vector3(-1.0, 0.11, -1.9), "rot": Vector3(0.0, 0.0, 70.0), "mat": 12, "col": Color(0.98, 0.92, 0.62), "seg": Vector2i(10, 0)},
	{"name": "bowl", "shape": "cylinder", "size": Vector3(0.32, 0.09, 0.32), "pos": Vector3(0.9, 0.045, 0.6), "rot": Vector3(0.0, 0.0, 0.0), "mat": 12, "col": Color(0.3, 0.55, 0.85), "top": 1.0, "bottom": 0.8, "seg": Vector2i(10, 0)},
	{"name": "flag_0", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(-6.2, 5.130000000000001, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.95, 0.35, 0.35)},
	{"name": "flag_1", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(-5.314285714285715, 4.917755102040816, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(1.0, 0.85, 0.35)},
	{"name": "flag_2", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(-4.428571428571429, 4.738163265306122, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.4, 0.7, 0.95)},
	{"name": "flag_3", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(-3.542857142857143, 4.591224489795918, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.55, 0.85, 0.55)},
	{"name": "flag_4", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(-2.6571428571428575, 4.476938775510204, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.95, 0.35, 0.35)},
	{"name": "flag_5", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(-1.7714285714285714, 4.3953061224489804, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(1.0, 0.85, 0.35)},
	{"name": "flag_6", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(-0.8857142857142861, 4.346326530612245, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.4, 0.7, 0.95)},
	{"name": "flag_7", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(0.0, 4.33, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.55, 0.85, 0.55)},
	{"name": "flag_8", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(0.8857142857142852, 4.346326530612245, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.95, 0.35, 0.35)},
	{"name": "flag_9", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(1.7714285714285722, 4.3953061224489804, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(1.0, 0.85, 0.35)},
	{"name": "flag_10", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(2.6571428571428575, 4.476938775510204, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.4, 0.7, 0.95)},
	{"name": "flag_11", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(3.5428571428571436, 4.591224489795918, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.55, 0.85, 0.55)},
	{"name": "flag_12", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(4.428571428571428, 4.738163265306122, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.95, 0.35, 0.35)},
	{"name": "flag_13", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(5.314285714285714, 4.917755102040816, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(1.0, 0.85, 0.35)},
	{"name": "flag_14", "shape": "prism", "size": Vector3(0.5, 0.55, 0.02), "pos": Vector3(6.2, 5.130000000000001, -6.0), "rot": Vector3(0.0, 0.0, 180.0), "mat": 12, "col": Color(0.4, 0.7, 0.95)},
	{"name": "lamp_post_0", "shape": "cylinder", "size": Vector3(0.14, 3.7, 0.14), "pos": Vector3(-4.4, 1.85, -4.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_base_0", "shape": "cylinder", "size": Vector3(0.3, 0.4, 0.3), "pos": Vector3(-4.4, 0.2, -4.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_head_0", "shape": "box", "size": Vector3(0.36, 0.48, 0.36), "pos": Vector3(-4.4, 3.95, -4.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 7},
	{"name": "lamp_cap_0", "shape": "prism", "size": Vector3(0.5, 0.28, 0.5), "pos": Vector3(-4.4, 4.33, -4.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6},
	{"name": "lamp_post_1", "shape": "cylinder", "size": Vector3(0.14, 3.7, 0.14), "pos": Vector3(4.4, 1.85, -12.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_base_1", "shape": "cylinder", "size": Vector3(0.3, 0.4, 0.3), "pos": Vector3(4.4, 0.2, -12.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_head_1", "shape": "box", "size": Vector3(0.36, 0.48, 0.36), "pos": Vector3(4.4, 3.95, -12.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 7},
	{"name": "lamp_cap_1", "shape": "prism", "size": Vector3(0.5, 0.28, 0.5), "pos": Vector3(4.4, 4.33, -12.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6},
	{"name": "lamp_post_2", "shape": "cylinder", "size": Vector3(0.14, 3.7, 0.14), "pos": Vector3(-4.4, 1.85, -16.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_base_2", "shape": "cylinder", "size": Vector3(0.3, 0.4, 0.3), "pos": Vector3(-4.4, 0.2, -16.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_head_2", "shape": "box", "size": Vector3(0.36, 0.48, 0.36), "pos": Vector3(-4.4, 3.95, -16.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 7},
	{"name": "lamp_cap_2", "shape": "prism", "size": Vector3(0.5, 0.28, 0.5), "pos": Vector3(-4.4, 4.33, -16.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6},
	{"name": "lamp_post_3", "shape": "cylinder", "size": Vector3(0.14, 3.7, 0.14), "pos": Vector3(4.4, 1.85, -27.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_base_3", "shape": "cylinder", "size": Vector3(0.3, 0.4, 0.3), "pos": Vector3(4.4, 0.2, -27.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_head_3", "shape": "box", "size": Vector3(0.36, 0.48, 0.36), "pos": Vector3(4.4, 3.95, -27.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 7},
	{"name": "lamp_cap_3", "shape": "prism", "size": Vector3(0.5, 0.28, 0.5), "pos": Vector3(4.4, 4.33, -27.5), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6},
	{"name": "lamp_post_4", "shape": "cylinder", "size": Vector3(0.14, 3.7, 0.14), "pos": Vector3(-4.4, 1.85, -29.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_base_4", "shape": "cylinder", "size": Vector3(0.3, 0.4, 0.3), "pos": Vector3(-4.4, 0.2, -29.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6, "seg": Vector2i(8, 0)},
	{"name": "lamp_head_4", "shape": "box", "size": Vector3(0.36, 0.48, 0.36), "pos": Vector3(-4.4, 3.95, -29.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 7},
	{"name": "lamp_cap_4", "shape": "prism", "size": Vector3(0.5, 0.28, 0.5), "pos": Vector3(-4.4, 4.33, -29.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 6},
]

# The dog stand-in (the DOG lane's body of shapes replaces it in the game). One mesh, vertex colours.
const DOG_PARTS := [
	{"name": "body", "shape": "sphere", "size": Vector3(0.33, 0.3, 0.54), "pos": Vector3(0.0, 0.36, 0.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.8, 0.58, 0.36), "seg": Vector2i(10, 5)},
	{"name": "saddle", "shape": "sphere", "size": Vector3(0.31, 0.14, 0.42), "pos": Vector3(0.0, 0.46, 0.03), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.55, 0.36, 0.22), "seg": Vector2i(10, 5)},
	{"name": "chest", "shape": "sphere", "size": Vector3(0.25, 0.26, 0.22), "pos": Vector3(0.0, 0.37, -0.2), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.96, 0.91, 0.82), "seg": Vector2i(10, 5)},
	{"name": "neck", "shape": "sphere", "size": Vector3(0.2, 0.22, 0.2), "pos": Vector3(0.0, 0.5, -0.24), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.8, 0.58, 0.36), "seg": Vector2i(10, 5)},
	{"name": "head", "shape": "sphere", "size": Vector3(0.28, 0.25, 0.27), "pos": Vector3(0.0, 0.62, -0.31), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.8, 0.58, 0.36), "seg": Vector2i(10, 5)},
	{"name": "tuft", "shape": "sphere", "size": Vector3(0.16, 0.1, 0.14), "pos": Vector3(0.0, 0.74, -0.29), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.7, 0.5, 0.3), "seg": Vector2i(8, 4)},
	{"name": "muzzle", "shape": "sphere", "size": Vector3(0.15, 0.12, 0.18), "pos": Vector3(0.0, 0.57, -0.45), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.93, 0.84, 0.7), "seg": Vector2i(10, 5)},
	{"name": "beard", "shape": "sphere", "size": Vector3(0.12, 0.08, 0.1), "pos": Vector3(0.0, 0.52, -0.47), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.96, 0.92, 0.84), "seg": Vector2i(8, 4)},
	{"name": "nose", "shape": "sphere", "size": Vector3(0.06, 0.045, 0.045), "pos": Vector3(0.0, 0.6, -0.545), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.08, 0.06, 0.06), "seg": Vector2i(6, 3)},
	{"name": "ear_r", "shape": "sphere", "size": Vector3(0.06, 0.17, 0.12), "pos": Vector3(0.15, 0.6, -0.29), "rot": Vector3(0.0, 0.0, 24.0), "mat": 0, "col": Color(0.5, 0.33, 0.2), "seg": Vector2i(8, 4)},
	{"name": "ear_l", "shape": "sphere", "size": Vector3(0.06, 0.17, 0.12), "pos": Vector3(-0.15, 0.6, -0.29), "rot": Vector3(0.0, 0.0, -24.0), "mat": 0, "col": Color(0.5, 0.33, 0.2), "seg": Vector2i(8, 4)},
	{"name": "leg_fr", "shape": "cylinder", "size": Vector3(0.1, 0.24, 0.1), "pos": Vector3(0.09, 0.13, -0.16), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.8, 0.58, 0.36), "seg": Vector2i(8, 0)},
	{"name": "leg_fr_paw", "shape": "sphere", "size": Vector3(0.12, 0.07, 0.14), "pos": Vector3(0.09, 0.035, -0.18), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.96, 0.92, 0.84), "seg": Vector2i(8, 3)},
	{"name": "leg_fl", "shape": "cylinder", "size": Vector3(0.1, 0.24, 0.1), "pos": Vector3(-0.09, 0.13, -0.16), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.8, 0.58, 0.36), "seg": Vector2i(8, 0)},
	{"name": "leg_fl_paw", "shape": "sphere", "size": Vector3(0.12, 0.07, 0.14), "pos": Vector3(-0.09, 0.035, -0.18), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.96, 0.92, 0.84), "seg": Vector2i(8, 3)},
	{"name": "leg_br", "shape": "cylinder", "size": Vector3(0.1, 0.24, 0.1), "pos": Vector3(0.09, 0.13, 0.17), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.8, 0.58, 0.36), "seg": Vector2i(8, 0)},
	{"name": "leg_br_paw", "shape": "sphere", "size": Vector3(0.12, 0.07, 0.14), "pos": Vector3(0.09, 0.035, 0.15000000000000002), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.96, 0.92, 0.84), "seg": Vector2i(8, 3)},
	{"name": "leg_bl", "shape": "cylinder", "size": Vector3(0.1, 0.24, 0.1), "pos": Vector3(-0.09, 0.13, 0.17), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.8, 0.58, 0.36), "seg": Vector2i(8, 0)},
	{"name": "leg_bl_paw", "shape": "sphere", "size": Vector3(0.12, 0.07, 0.14), "pos": Vector3(-0.09, 0.035, 0.15000000000000002), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.96, 0.92, 0.84), "seg": Vector2i(8, 3)},
	{"name": "tail", "shape": "cylinder", "size": Vector3(0.07, 0.24, 0.07), "pos": Vector3(0.0, 0.56, 0.3), "rot": Vector3(-30.0, 0.0, 0.0), "mat": 0, "col": Color(0.55, 0.36, 0.22), "seg": Vector2i(8, 0), "top": 0.45, "bottom": 1.0},
	{"name": "collar", "shape": "cylinder", "size": Vector3(0.22, 0.045, 0.22), "pos": Vector3(0.0, 0.51, -0.24), "rot": Vector3(20.0, 0.0, 0.0), "mat": 0, "col": Color(0.85, 0.2, 0.25), "seg": Vector2i(10, 0)},
]

# The cat on its wall (CAST's cat replaces it in the game).
const CAT_PARTS := [
	{"name": "body", "shape": "sphere", "size": Vector3(0.26, 0.34, 0.34), "pos": Vector3(0.0, 0.17, 0.0), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.36, 0.36, 0.4), "seg": Vector2i(8, 4)},
	{"name": "head", "shape": "sphere", "size": Vector3(0.2, 0.18, 0.18), "pos": Vector3(0.0, 0.4, -0.08), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.36, 0.36, 0.4), "seg": Vector2i(8, 4)},
	{"name": "ear_r", "shape": "prism", "size": Vector3(0.07, 0.09, 0.03), "pos": Vector3(0.06, 0.52, -0.08), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.3, 0.3, 0.34), "seg": Vector2i(8, 4)},
	{"name": "ear_l", "shape": "prism", "size": Vector3(0.07, 0.09, 0.03), "pos": Vector3(-0.06, 0.52, -0.08), "rot": Vector3(0.0, 0.0, 0.0), "mat": 0, "col": Color(0.3, 0.3, 0.34), "seg": Vector2i(8, 4)},
	{"name": "tail", "shape": "cylinder", "size": Vector3(0.05, 0.4, 0.05), "pos": Vector3(0.12, 0.05, 0.2), "rot": Vector3(80.0, 40.0, 0.0), "mat": 0, "col": Color(0.36, 0.36, 0.4), "seg": Vector2i(6, 0)},
]

# Lamp positions (x, z) on the ground: where the pools of light fall. TOWN's group "lamp" replaces it.
const LAMPS := [Vector2(-4.4, -4.0), Vector2(4.4, -12.0), Vector2(-4.4, -16.5), Vector2(4.4, -27.5), Vector2(-4.4, -29.0)]

const POOL_SIZE := 6.8
const HALO_SIZE := 1.6

var director: BBLookDirector
var _label: Label
var _window_mat := StandardMaterial3D.new()
var _glass_mat := StandardMaterial3D.new()


func _ready() -> void:
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_SKY
	env.environment.sky = Sky.new()
	env.environment.sky.sky_material = ProceduralSkyMaterial.new()
	add_child(env)

	var sun := DirectionalLight3D.new()
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 40.0
	add_child(sun)

	var cam := Camera3D.new()
	cam.fov = CAMERA_FOV
	add_child(cam)
	cam.look_at_from_position(CAMERA_POS, CAMERA_LOOK, Vector3.UP)

	for slot in SURFACES.size():
		var mesh := bake(CORNER, slot)
		if mesh.get_surface_count() == 0:
			continue
		var mi := MeshInstance3D.new()
		mi.name = "Corner_" + str(SURFACES[slot]["name"])
		mi.mesh = mesh
		mi.material_override = _surface_material(SURFACES[slot])
		add_child(mi)

	var dog := MeshInstance3D.new()
	dog.name = "Dog"
	dog.mesh = bake(DOG_PARTS, 0)
	dog.position = DOG_POS
	var fur := ShaderMaterial.new()
	fur.shader = load("res://game/look/rim_fur.gdshader")
	dog.material_override = fur
	dog.add_to_group("rim_hook")
	dog.set_meta("rim_material", fur)
	add_child(dog)
	var cat := MeshInstance3D.new()
	cat.name = "Cat"
	cat.mesh = bake(CAT_PARTS, 0)
	cat.position = CAT_POS
	cat.rotation_degrees = Vector3(0.0, 120.0, 0.0)
	cat.material_override = _painted_material()
	add_child(cat)
	if ResourceLoader.exists("res://game/friends/crow.gd"):
		var crow := Node3D.new()
		crow.set_script(load("res://game/friends/crow.gd"))
		crow.position = CROW_POS
		crow.rotation_degrees = Vector3(0.0, 150.0, 0.0)
		add_child(crow)

	var pools := _flat_multimesh("LampPools", LAMPS.map(func(p: Vector2) -> Vector3: return Vector3(p.x, 0.13, p.y)), POOL_SIZE)
	var pool_mat := ShaderMaterial.new()
	pool_mat.shader = load("res://game/look/lamp_pool.gdshader")
	pools.material_override = pool_mat
	add_child(pools)

	var shadow_points: Array = []
	for s in SHADOWS:
		shadow_points.append(Vector3(s.x, 0.135 if absf(s.x) > 4.0 else 0.01, s.y))
	var shadows := _flat_multimesh("ContactShadows", shadow_points, 1.0)
	for i in SHADOWS.size():
		var t := shadows.multimesh.get_instance_transform(i)
		t.basis = Basis.from_scale(Vector3(SHADOWS[i].z, 1.0, SHADOWS[i].z * 1.3))
		shadows.multimesh.set_instance_transform(i, t)
	var shadow_mat := ShaderMaterial.new()
	shadow_mat.shader = load("res://game/look/contact_shadow.gdshader")
	shadows.material_override = shadow_mat
	add_child(shadows)

	var halos := _halo_multimesh()
	add_child(halos)

	var layer := CanvasLayer.new()
	layer.layer = 90
	add_child(layer)
	var grade := ColorRect.new()
	grade.set_anchors_preset(Control.PRESET_FULL_RECT)
	grade.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var grade_mat := ShaderMaterial.new()
	grade_mat.shader = load("res://game/look/grade.gdshader")
	grade.material = grade_mat
	layer.add_child(grade)
	_label = Label.new()
	_label.position = Vector2(12, 8)
	var ui := CanvasLayer.new()
	ui.layer = 100
	add_child(ui)
	ui.add_child(_label)

	director = BBLookDirector.new()
	director.grade_rect = grade
	director.sun = sun
	director.world_env = env
	director.pools = pools
	director.halos = halos
	director.window_material = _window_mat
	director.lamp_glass_material = _glass_mat
	add_child(director)
	director.on_day_part(start_part, 0.0)


func _process(_delta: float) -> void:
	# The rim hook for the stand-in dog (the DOG lane's body has its own set_rim).
	for node in get_tree().get_nodes_in_group("rim_hook"):
		if node.has_meta("rim_material") and director:
			var m: ShaderMaterial = node.get_meta("rim_material")
			m.set_shader_parameter("rim", float(director._now.get("rim", 0.0)))
	if _label:
		_label.text = "%s  |  %d draw calls  |  %d triangles  |  %d fps  |  1-4 day  D dream  L look:%s" % [
			director.part if director else "",
			Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
			Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),
			Engine.get_frames_per_second(),
			"full" if (director and director.full_look) else "light"]


func _unhandled_input(event: InputEvent) -> void:
	if not (event is InputEventKey and event.pressed and not event.echo):
		return
	match (event as InputEventKey).keycode:
		KEY_1: director.on_day_part("morning", fade_seconds)
		KEY_2: director.on_day_part("midday", fade_seconds)
		KEY_3: director.on_day_part("evening", fade_seconds)
		KEY_4: director.on_day_part("night", fade_seconds)
		KEY_D: director.dream()
		KEY_L: director.set_full_look(not director.full_look)


## Every part of one slot merged into one mesh (one draw call). Normals use the
## inverse transpose so squashed spheres shade true; "col" becomes a vertex colour.
static func bake(parts: Array, slot: int) -> ArrayMesh:
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	for p in parts:
		if int(p.get("mat", 0)) != slot:
			continue
		var seg: Vector2i = p.get("seg", Vector2i(10, 5))
		var prim := _primitive(str(p.get("shape", "box")), seg, float(p.get("top", 1.0)), float(p.get("bottom", 1.0)))
		var arrays := prim.get_mesh_arrays()
		var size: Vector3 = p.get("size", Vector3.ONE)
		var rot: Vector3 = p.get("rot", Vector3.ZERO)
		var part_basis := Basis.from_euler(rot * (PI / 180.0), EULER_ORDER_YXZ) * Basis.from_scale(size)
		var xf := Transform3D(part_basis, p.get("pos", Vector3.ZERO))
		var nb := part_basis.inverse().transposed()
		var col: Color = p.get("col", Color.WHITE)
		var base := verts.size()
		var pv: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
		var pn: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
		var pidx: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
		for i in pv.size():
			verts.append(xf * pv[i])
			norms.append((nb * pn[i]).normalized())
			cols.append(col)
		for i in pidx.size():
			idx.append(base + pidx[i])
	var mesh := ArrayMesh.new()
	if verts.is_empty():
		return mesh
	var out: Array = []
	out.resize(Mesh.ARRAY_MAX)
	out[Mesh.ARRAY_VERTEX] = verts
	out[Mesh.ARRAY_NORMAL] = norms
	out[Mesh.ARRAY_COLOR] = cols
	out[Mesh.ARRAY_INDEX] = idx
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, out)
	return mesh


static func _primitive(shape: String, seg: Vector2i, top: float, bottom: float) -> PrimitiveMesh:
	match shape:
		"sphere":
			var s := SphereMesh.new()
			s.radius = 0.5
			s.height = 1.0
			s.radial_segments = maxi(seg.x, 4)
			s.rings = maxi(seg.y, 1)
			return s
		"cylinder":
			var c := CylinderMesh.new()
			c.top_radius = 0.5 * top
			c.bottom_radius = 0.5 * bottom
			c.height = 1.0
			c.radial_segments = maxi(seg.x, 4)
			c.rings = 0
			return c
		"prism":
			var pr := PrismMesh.new()
			pr.size = Vector3.ONE
			return pr
	var b := BoxMesh.new()
	b.size = Vector3.ONE
	return b


func _surface_material(s: Dictionary) -> Material:
	if s.has("lit"):
		var m := _window_mat if s["lit"] == "window" else _glass_mat
		m.albedo_color = s["color"]
		m.roughness = 0.3
		return m
	if s.get("vertex_color", false):
		return _painted_material()
	var sm := ShaderMaterial.new()
	sm.shader = load("res://game/look/corner_surface.gdshader")
	sm.set_shader_parameter("base_color", s["color"])
	sm.set_shader_parameter("pattern", int(s.get("pattern", 0)))
	sm.set_shader_parameter("walls", AO_WALLS.duplicate())   # a copy: 4.4.1 errors at exit clearing a read-only const array
	sm.set_shader_parameter("wall_count", AO_WALLS.size())
	sm.set_shader_parameter("chalk", 1.0 if s["name"] == "cobble" else 0.0)
	return sm


func _painted_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.roughness = 0.85
	return m


func _flat_multimesh(node_name: String, points: Array, size: float) -> MultiMeshInstance3D:
	var plane := PlaneMesh.new()
	plane.size = Vector2.ONE
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = plane
	mm.instance_count = points.size()
	for i in points.size():
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3(size, 1.0, size)), points[i]))
	var mmi := MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mmi


func _halo_multimesh() -> MultiMeshInstance3D:
	var quad := QuadMesh.new()
	quad.size = Vector2.ONE
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = quad
	mm.instance_count = LAMPS.size()
	for i in LAMPS.size():
		var p: Vector2 = LAMPS[i]
		mm.set_instance_transform(i, Transform3D(Basis.from_scale(Vector3.ONE * HALO_SIZE), Vector3(p.x, 3.95, p.y)))
	var grad := Gradient.new()
	grad.set_color(0, Color(1, 1, 1, 1))
	grad.set_color(1, Color(1, 1, 1, 0))
	var tex := GradientTexture2D.new()
	tex.gradient = grad
	tex.fill = GradientTexture2D.FILL_RADIAL
	tex.fill_from = Vector2(0.5, 0.5)
	tex.fill_to = Vector2(1.0, 0.5)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	m.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
	m.billboard_keep_scale = true
	m.albedo_texture = tex
	m.no_depth_test = false
	var mmi := MultiMeshInstance3D.new()
	mmi.name = "LampHalos"
	mmi.multimesh = mm
	mmi.material_override = m
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mmi
