class_name HomeGeo
extends TownGeo
## HOME's baker: as the town's (one mesh per group), with one rule for the
## budget (the book, 2.3): every SMALL thing (no side longer than 1.5 m: a
## bin, a bench, a pot, a step, a lamp's head) goes into its spot's detail
## mesh ("<spot>_fine"), which casts no sun shadow and is not drawn from
## further than FINE_FAR. A spot's houses, walls, roofs and trees stay in its
## main mesh: they are the screens and the shadows.

const FINE_FAR := 26.0

func _add(arrays: Array, xf: Transform3D, col: Color, group: String) -> void:
	if group != "ground" and group != "far" and group != "ring" and not group.ends_with("_fine"):
		var m := maxf(xf.basis.x.length(), maxf(xf.basis.y.length(), xf.basis.z.length()))
		if m < 0.75:
			group += "_fine"
	super(arrays, xf, col, group)
