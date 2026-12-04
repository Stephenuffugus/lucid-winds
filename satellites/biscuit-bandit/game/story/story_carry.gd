class_name StoryCarry
extends StreetCarry
## The story's things to carry (STORY lane), on the street's carry rules:
## "lunch" (her lunch: a fat sandwich, on the big plate), "treat" (a sausage on
## the small plate, turn three), "wool" (her ball of wool, dropped on the lawn).
## Food at home sits still (frozen) until a dog takes it; nothing kicks it.

func _box_size() -> Vector3:
	match street_kind:
		"lunch": return Vector3(0.34, 0.09, 0.15)
		"treat": return Vector3(0.2, 0.05, 0.05)
		"wool": return Vector3(0.13, 0.13, 0.13)
	return super()

func _shape(g: StreetGeo, k: String, r: float, bs: Vector3) -> void:
	match k:
		"lunch":
			# a big cartoon sandwich, wider than the dog's head so it shows from behind when carried:
			# crust, ham, lettuce, tomato slices, a cocktail stick with a red bead
			var bread := Color(0.93, 0.84, 0.62)
			var crust := Color(0.72, 0.5, 0.28)
			g.box(Vector3(0.33, 0.026, 0.15), Vector3(0, -0.032, 0), crust, false)
			g.box(Vector3(0.32, 0.02, 0.14), Vector3(0, -0.03, 0), bread, false)
			g.box(Vector3(0.345, 0.014, 0.16), Vector3(0, -0.012, 0), Color(0.45, 0.72, 0.3), false)
			g.box(Vector3(0.325, 0.02, 0.145), Vector3(0, 0.004, 0), Color(0.92, 0.55, 0.55), false)
			for tx in [-0.09, 0.0, 0.09]:
				g.cyl(0.035, 0.012, Vector3(tx, 0.018, 0.02), Color(0.85, 0.2, 0.18), -1.0, 8)
			g.box(Vector3(0.33, 0.026, 0.15), Vector3(0, 0.032, 0), crust, false)
			g.box(Vector3(0.32, 0.024, 0.14), Vector3(0, 0.034, 0), bread, false)
			g.cyl(0.004, 0.12, Vector3(0.1, 0.07, 0), Color(0.85, 0.75, 0.55), -1.0, 4)
			g.sphere(0.014, Vector3(0.1, 0.13, 0), Color(0.9, 0.15, 0.15), Vector3.ONE, 6, 3)
		"treat":
			g.cyl(0.025, 0.17, Vector3.ZERO, Color(0.7, 0.36, 0.25), -1.0, 8, "build", Basis(Vector3.BACK, PI * 0.5))
			for sx in [-0.085, 0.085]:
				g.sphere(0.025, Vector3(sx, 0, 0), Color(0.66, 0.33, 0.23), Vector3.ONE, 6, 3)
		"wool":
			g.sphere(0.065, Vector3.ZERO, Color(0.86, 0.3, 0.42), Vector3.ONE, 10, 6)
			for a in 3:
				g.cyl(0.066, 0.008, Vector3.ZERO, Color(0.95, 0.5, 0.6), -1.0, 12, "build", Basis(Vector3.RIGHT, 0.5 + a * 1.0))
			g.cyl(0.006, 0.24, Vector3(0.03, 0.04, 0), Color(0.75, 0.75, 0.8), -1.0, 4, "build", Basis(Vector3.BACK, 0.9))
		_:
			super(g, k, r, bs)

func _ready() -> void:
	super()
	if street_kind == "lunch" or street_kind == "treat":
		rb.freeze = true

## The plate's food: the mouth reaches it where it is (no lift for floor things).
func grab_point() -> Vector3:
	if street_kind == "lunch" and state == "home":
		return pos() + Vector3(0, 0.08, 0)
	return super()

func return_home() -> void:
	super()
	if street_kind == "lunch" or street_kind == "treat":
		rb.freeze = true

func is_food() -> bool:
	return street_kind == "lunch" or street_kind == "treat"
