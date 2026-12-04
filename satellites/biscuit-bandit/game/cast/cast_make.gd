class_name CastMake
## Making cast members from a few numbers (CAST lane): one place that knows
## every kind, for the residents, the tests and the looks.

static func figure(p: Dictionary) -> CastRig:
	var who := str(p.get("who", "cat"))
	if who == "cat":
		var c := CastCat.new(int(p.get("coat", 0)))
		c.make()
		return c
	push_error("CastMake: no figure kind " + who)
	return null
