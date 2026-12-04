extends Item
## The garden's three small finds (sausage, bone, glove), carried by the dog
## lane's Item mouth rules exactly as they stand. Only the look, the resting
## height, the mouth pose and two small rules are new here:
##  - a find can be hidden (under the basket, under the soil) until revealed;
##  - its grab point sits 0.2 m above it, because the dog's mouth (about 0.52 m
##    up) cannot reach the ground under the room's reach rule (see NOTES-snout).

var look := "glove"
var revealed := true
var half_h := 0.03

func setup_find(k: String, pos: Vector3, yaw: float) -> void:
	look = k
	kind = k
	match k:
		"sausage":
			glow_col = Color(1.0, 0.55, 0.4)
			half_h = 0.03
		"bone":
			glow_col = Color(1.0, 0.95, 0.8)
			half_h = 0.035
		"glove":
			glow_col = Color(0.62, 0.82, 1.0)
			half_h = 0.02
	bark_radius = 8.0
	home = Transform3D(Basis(Vector3.UP, yaw), pos + Vector3(0, half_h, 0))
	slot = home

func _ready() -> void:
	vis = Node3D.new()
	vis.name = "Vis"
	add_child(vis)
	match look:
		"sausage":
			var m := _glow_mat(Color(0.72, 0.34, 0.26))
			var c := Mk.capsule(vis, 0.03, 0.2, Vector3.ZERO, m)
			c.rotation.z = PI * 0.5
			for sx in [-1, 1]:
				Mk.sphere(vis, 0.012, Vector3(sx * 0.105, 0, 0), Color(0.5, 0.25, 0.2))
		"bone":
			var m := _glow_mat(Color(0.94, 0.9, 0.8))
			var c := Mk.cyl(vis, 0.02, 0.19, Vector3.ZERO, m, "", -1.0, 8)
			c.rotation.z = PI * 0.5
			for sx in [-1, 1]:
				for sz in [-1, 1]:
					Mk.sphere(vis, 0.032, Vector3(sx * 0.1, 0, sz * 0.024), m)
		"glove":
			var m := _glow_mat(Color(0.76, 0.22, 0.2))
			Mk.box(vis, Vector3(0.1, 0.025, 0.1), Vector3(0, 0, 0.01), m)
			for i in 4:
				var f := Mk.capsule(vis, 0.012, 0.075, Vector3(-0.036 + i * 0.024, 0, -0.07 - (0.006 if i == 1 or i == 2 else 0.0)), m)
				f.rotation.x = PI * 0.5
			var th := Mk.capsule(vis, 0.013, 0.06, Vector3(0.065, 0, -0.005), m)
			th.rotation = Vector3(PI * 0.5, 0.0, 0.0)
			th.rotation.y = -0.8
			Mk.box(vis, Vector3(0.11, 0.03, 0.035), Vector3(0, 0.002, 0.075), Color(0.95, 0.9, 0.78))
	Mk.merge_meshes(vis, false)
	global_transform = home
	vis.visible = revealed

func reveal(at: Vector3) -> void:
	revealed = true
	vis.visible = true
	home.origin = at + Vector3(0, half_h, 0)
	global_transform = home

func can_grab() -> bool:
	return revealed and (state == "home" or state == "dropped")

func grab_point() -> Vector3:
	return global_position + Vector3(0, 0.2, 0)

func _rest_lift() -> Vector3:
	return Vector3(0, half_h, 0)

func _place_in_mouth() -> void:
	vis.transform = Transform3D()
	if look == "glove":
		# held by the cuff, the fingers hanging down
		vis.position = Vector3(0, -0.05, -0.02)
		vis.rotation = Vector3(-1.2, 0, 0)
