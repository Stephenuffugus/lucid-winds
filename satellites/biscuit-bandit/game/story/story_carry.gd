class_name StoryCarry
extends StreetCarry
## The story's things to carry (STORY lane), on the street's carry rules:
## "lunch" (her lunch: A STRING OF SAUSAGES, the food a cartoon dog steals: one held
## crosswise in her mouth, a string swinging from each side of her muzzle, so it
## reads from behind the dog; coiled on her plate at home), "treat" (a sausage on
## the small plate, turn three), "wool" (her ball of wool, dropped on the lawn).
## Food at home sits still (frozen) until a dog takes it; nothing kicks it.

func _box_size() -> Vector3:
	match street_kind:
		"lunch": return Vector3(0.42, 0.08, 0.12)
		"treat": return Vector3(0.2, 0.05, 0.05)
		"wool": return Vector3(0.13, 0.13, 0.13)
		"carrot": return Vector3(0.24, 0.07, 0.07)
		"glove": return Vector3(0.2, 0.05, 0.12)
	return super()

func _shape(g: StreetGeo, k: String, r: float, bs: Vector3) -> void:
	match k:
		"lunch":
			# the sausage held crosswise in her mouth (sticks out both sides of her muzzle) and its two knots
			g.cyl(SAUS_R, 0.38, Vector3.ZERO, SAUS, -1.0, 8, "build", Basis(Vector3.BACK, PI * 0.5))
			for sx in [-0.19, 0.19]:
				g.sphere(SAUS_R, Vector3(sx, 0, 0), SAUS, Vector3.ONE, 8, 4)
				g.sphere(0.012, Vector3(sx * 1.15, 0, 0), SAUS_TIE, Vector3.ONE, 4, 2)
			g.box(Vector3(0.05, 0.012, 0.012), Vector3(0.0, SAUS_R * 0.95, 0), SAUS.lightened(0.35), false)
		"treat":
			g.cyl(0.025, 0.17, Vector3.ZERO, Color(0.7, 0.36, 0.25), -1.0, 8, "build", Basis(Vector3.BACK, PI * 0.5))
			for sx in [-0.085, 0.085]:
				g.sphere(0.025, Vector3(sx, 0, 0), Color(0.66, 0.33, 0.23), Vector3.ONE, 6, 3)
		"wool":
			g.sphere(0.065, Vector3.ZERO, Color(0.86, 0.3, 0.42), Vector3.ONE, 10, 6)
			for a in 3:
				g.cyl(0.066, 0.008, Vector3.ZERO, Color(0.95, 0.5, 0.6), -1.0, 12, "build", Basis(Vector3.RIGHT, 0.5 + a * 1.0))
			g.cyl(0.006, 0.24, Vector3(0.03, 0.04, 0), Color(0.75, 0.75, 0.8), -1.0, 4, "build", Basis(Vector3.BACK, 0.9))
		"carrot":
			g.cyl(0.035, 0.2, Vector3.ZERO, Color(0.95, 0.5, 0.12), 0.006, 8, "build", Basis(Vector3.BACK, PI * 0.5))
			for a in 3:
				g.cyl(0.006, 0.14, Vector3(-0.15, 0.02 * (a - 1), 0.0), Color(0.35, 0.65, 0.25), 0.012, 4, "build", Basis(Vector3.BACK, PI * 0.5 + (a - 1) * 0.4))
		"glove":
			# her gardening glove: a palm, four fingers, a thumb, a cuff
			var gc := Color(0.82, 0.3, 0.42)
			g.box(Vector3(0.1, 0.03, 0.1), Vector3.ZERO, gc, false)
			for f in 4:
				g.box(Vector3(0.02, 0.026, 0.07), Vector3(-0.036 + f * 0.024, 0, -0.08), gc, false)
			g.box(Vector3(0.025, 0.026, 0.06), Vector3(0.065, 0, -0.02), gc, false, Basis(Vector3.UP, -0.6))
			g.box(Vector3(0.11, 0.035, 0.05), Vector3(0, 0, 0.07), Color(0.95, 0.9, 0.8), false)
		_:
			super(g, k, r, bs)

const SAUS := Color(0.9, 0.38, 0.36)        # a bright pink-red: the most coloured thing in her room
const SAUS_TIE := Color(0.55, 0.2, 0.18)
const SAUS_R := 0.034
const LINK := 0.12                           # one sausage of the hanging strings
const SIDE := 0.19                           # each string hangs from this far either side: OUTSIDE her head, so it shows from behind
var links: MultiMeshInstance3D = null       # the six hanging sausages: ONE draw call (side 0 = 0..2, side 1 = 3..5)
var lp: Array[Vector3] = []                  # each string's points: 4 per side (0 is the knot at her mouth)
var lq: Array[Vector3] = []
var _ground_t := 0.0
var _ground := [0.0, 0.0]

func _ready() -> void:
	super()
	if street_kind == "lunch" or street_kind == "treat":
		rb.freeze = true
	if street_kind == "lunch":
		var tmp := StreetGeo.baked(_link_shape)
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = tmp.mesh
		mm.instance_count = 6
		tmp.free()
		links = MultiMeshInstance3D.new()
		links.multimesh = mm
		links.top_level = true
		links.material_override = StreetGeo.shared_mat()
		links.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		links.custom_aabb = AABB(Vector3(-500, -50, -500), Vector3(1000, 100, 1000))
		add_child(links)
		for i in 8:
			lp.append(Vector3.ZERO)
			lq.append(Vector3.ZERO)
		_lay_home()

func _link_shape(g: StreetGeo) -> void:
	g.cyl(SAUS_R, LINK - 0.03, Vector3.ZERO, SAUS, -1.0, 6)
	for sy in [-0.5, 0.5]:
		g.sphere(SAUS_R, Vector3(0, sy * (LINK - 0.03), 0), SAUS, Vector3.ONE, 6, 2)

## Coiled on her plate: the two strings curl round the middle one in an S.
const COIL := [Vector3(-0.19, 0, 0), Vector3(-0.16, 0, 0.11), Vector3(-0.05, 0, 0.15), Vector3(0.06, 0, 0.11)]
func _lay_home() -> void:
	var b := vis.global_transform.basis.orthonormalized()
	var o := vis.global_position
	for side in 2:
		for k in 4:
			var c: Vector3 = COIL[k]
			if side == 1:
				c = -c
			lp[side * 4 + k] = o + b * c
			lq[side * 4 + k] = lp[side * 4 + k]

func _process(dt: float) -> void:
	if street_kind != "lunch" or links == null:
		return
	var show := vis.is_visible_in_tree()
	links.visible = show
	if not show:
		return
	var b := vis.global_transform.basis.orthonormalized()
	var o := vis.global_position
	if state == "home":
		_lay_home()
	else:
		# two short strings on verlet: gravity, a little damping, the ground under them
		_ground_t -= dt
		if _ground_t <= 0.0:
			_ground_t = 0.1
			for side in 2:
				var at := o + b.x * (SIDE * 2.0 if side else -SIDE * 2.0)
				var q := PhysicsRayQueryParameters3D.create(at + Vector3(0, 0.3, 0), at - Vector3(0, 2.0, 0), Mk.L_WORLD | Mk.L_CAM_SKIP)
				var hit := get_world_3d().direct_space_state.intersect_ray(q)
				_ground[side] = (hit["position"] as Vector3).y if hit else o.y - 0.6
		var n := clampi(int(ceil(dt * 60.0)), 1, 30)        # substeps: a slow frame still settles
		for step in n:
			_verlet(b, o, 1.0 / 60.0)
	_place_links(b)

func _verlet(b: Basis, o: Vector3, h: float) -> void:
	for side in 2:
		var sx := -1.0 if side == 0 else 1.0
		var i0 := side * 4
		lp[i0] = o + b.x * (sx * SIDE)
		lq[i0] = lp[i0]
		for k in range(1, 4):
			var i := i0 + k
			var cur := lp[i]
			var vel := (cur - lq[i]) * 0.96
			lq[i] = cur
			# a little outward push, so the strings swing out beside her head and read from behind
			lp[i] = cur + vel + (Vector3(0, -9.8, 0) + b.x * sx * 5.5) * h * h
		for it in 3:
			for k in range(1, 4):
				var i := i0 + k
				var d := lp[i] - lp[i - 1]
				var L := d.length()
				if L > 0.0001:
					var fix := d * (1.0 - LINK / L)
					if k == 1:
						lp[i] -= fix
					else:
						lp[i] -= fix * 0.5
						lp[i - 1] += fix * 0.5
				lp[i].y = maxf(lp[i].y, float(_ground[side]) + SAUS_R)

func _place_links(b: Basis) -> void:
	# each sausage between its two points
	for side in 2:
		for k in 3:
			var a := lp[side * 4 + k]
			var c := lp[side * 4 + k + 1]
			var y := c - a
			if y.length() < 0.001:
				y = Vector3(0, -LINK, 0)
			var yn := y.normalized()
			var xn := yn.cross(b.z if absf(yn.dot(b.z)) < 0.9 else b.x).normalized()
			var zn := xn.cross(yn).normalized()
			links.multimesh.set_instance_transform(side * 3 + k, Transform3D(Basis(xn, yn, zn), (a + c) * 0.5))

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
