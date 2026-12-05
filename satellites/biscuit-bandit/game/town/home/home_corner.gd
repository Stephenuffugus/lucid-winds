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

## In HOME the corner's flowers and leaves (its "deco" meshes, no shadow already) are not drawn from
## further than DECO_FAR: from the far end of the street they are specks (the budget, the book's 2.3).
## Only this instance's drawing is set; the corner's file and its own scene are as they are.
const DECO_FAR := 15.0             # was 18 (5 Dec: from the green end her back garden's flowers, behind her cottage, were 2,268)
func _ready() -> void:
	super()
	for mi in baked:
		if str(mi.name).begins_with("Baked_deco"):
			mi.visibility_range_end = DECO_FAR

func _street() -> void:
	pass

func _opposite() -> void:
	pass

func _bounds() -> void:
	pass

func _far() -> void:
	pass
