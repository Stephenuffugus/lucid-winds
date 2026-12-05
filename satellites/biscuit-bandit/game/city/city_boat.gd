class_name CityBoat
extends RefCounted
## The ferry's shape (a little toy of a boat). Step 4: grey boxes; step 5 gives it its shape.

static func shape(g: CityGeo) -> void:
	var P := CityFerry.P
	var L := CityFerry.L
	var B := CityFerry.BEAM
	g.slab(Vector3(-B * 0.5, -1.4, -L * 0.5), Vector3(B * 0.5, P, L * 0.5), Color(0.55, 0.56, 0.58))
	g.slab(Vector3(-1.6, P, 0.5), Vector3(1.6, P + 2.2, 4.5), Color(0.7, 0.7, 0.72))
	g.cyl(0.4, 1.6, Vector3(0, P + 2.2, 2.5), Color(0.5, 0.5, 0.52), 1.0, 8)
