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
		"lunch": return Vector3(0.3, 0.09, 0.1)
		"treat": return Vector3(0.2, 0.05, 0.05)
		"wool": return Vector3(0.13, 0.13, 0.13)
		"carrot": return Vector3(0.24, 0.07, 0.07)
		"glove": return Vector3(0.2, 0.05, 0.12)
		"slipper": return Vector3(0.11, 0.07, 0.24)
		"hat": return Vector3(0.36, 0.08, 0.36)
		"trowel": return Vector3(0.06, 0.04, 0.28)
	return super()

func _shape(g: StreetGeo, k: String, r: float, bs: Vector3) -> void:
	match k:
		"lunch":
			# (brief 136, ONE MEAL) the middle two of her string of four held across her mouth (24 cm, the DOG
			# lane's ask: 20 cm or more seen from the chase lens), a twist between them and at each end
			var body := LINK - 2.0 * SAUS_R * 0.8
			for sx in [-0.5, 0.5]:
				g.cyl(SAUS_R, body, Vector3(sx * LINK, 0, 0), SAUS, -1.0, 8, "build", Basis(Vector3.BACK, PI * 0.5))
				for e in [-0.5, 0.5]:
					g.sphere(SAUS_R, Vector3(sx * LINK + e * body, 0, 0), SAUS, Vector3(0.8, 1, 1), 8, 3)
				g.box(Vector3(0.04, 0.012, 0.012), Vector3(sx * LINK, SAUS_R * 0.95, 0), SAUS.lightened(0.35), false)
			for tx in [-LINK, 0.0, LINK]:
				g.sphere(0.014, Vector3(tx, 0, 0), SAUS_TIE, Vector3.ONE, 4, 2)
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
		"slipper":
			# a pink felt slipper with a pom-pom
			g.sphere(0.06, Vector3(0, 0, 0), Color(0.82, 0.38, 0.5), Vector3(0.9, 0.55, 2.0), 7, 3)
			g.box(Vector3(0.1, 0.012, 0.22), Vector3(0, -0.025, 0), Color(0.45, 0.3, 0.25), false)
			g.sphere(0.03, Vector3(0, 0.035, -0.06), Color(0.98, 0.92, 0.95), Vector3.ONE, 5, 3)
		"hat":
			# her straw sun hat with a ribbon
			g.cyl(0.18, 0.012, Vector3.ZERO, Color(0.92, 0.82, 0.5), -1.0, 14)
			g.cyl(0.1, 0.08, Vector3(0, 0.04, 0), Color(0.92, 0.82, 0.5), 0.09, 12)
			g.cyl(0.102, 0.025, Vector3(0, 0.015, 0), Color(0.85, 0.35, 0.45), -1.0, 12)
		"trowel":
			# a garden trowel: a wooden handle, a steel blade (blunt, rounded)
			g.cyl(0.018, 0.12, Vector3(0, 0, 0.08), Color(0.55, 0.32, 0.15), -1.0, 6, "build", Basis(Vector3.RIGHT, PI * 0.5))
			g.sphere(0.045, Vector3(0, 0, -0.06), Color(0.72, 0.74, 0.78), Vector3(0.9, 0.25, 1.6), 6, 3)
		_:
			super(g, k, r, bs)

const SAUS := Color(0.93, 0.36, 0.45)       # a bright pink-red: the most coloured thing in her room, and not her ginger
const SAUS_TIE := Color(0.55, 0.2, 0.18)
const SAUS_R := 0.042
## (brief 136, ONE MEAL) her supper is ONE string of four pink sausages, 12 cm each: on her plate, in the dog's mouth
## (the middle two across it, one hanging each side) and gone from the plate after; the CAST lane's plate keeps only
## its mash (story_home). It was a 38 cm one across the mouth and four more each side, and brown ones on the plate.
const LINK := 0.12                           # one sausage
const SIDE := 0.12                           # each end of the two across her mouth: one more hangs from it
const PER := 1                               # sausages hanging on each side (each side is PER + 1 points; 0 is the knot)
## Why they did not show in the browser (4 Dec, shot on the page, `test/story-probe.mjs`): the
## strings are ONE MultiMesh; the web renderer culls a MultiMesh by its OWN bounds, which it
## worked out round her plate and never moved, so the moment the strings left her room they
## were culled (the GeometryInstance's custom_aabb alone did not stop it). The MultiMesh now
## carries its own wide bounds. The sausage across her mouth always drew: from the chase
## camera her head and ears cover it, which is why the strings are long and swing wide.
var links: MultiMeshInstance3D = null       # the hanging sausages: ONE draw call (side 0 = 0..PER-1, side 1 = PER..)
var lp: Array[Vector3] = []                  # each string's points: PER + 1 per side (0 is the knot at her mouth)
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
		mm.instance_count = PER * 2
		mm.custom_aabb = AABB(Vector3(-500, -50, -500), Vector3(1000, 100, 1000))
		tmp.free()
		links = MultiMeshInstance3D.new()
		links.multimesh = mm
		links.top_level = true
		links.material_override = StreetGeo.shared_mat()
		links.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		links.custom_aabb = AABB(Vector3(-500, -50, -500), Vector3(1000, 100, 1000))
		add_child(links)
		for i in (PER + 1) * 2:
			lp.append(Vector3.ZERO)
			lq.append(Vector3.ZERO)
		_lay_home()

## One link: fatter than the one across her mouth, rounded ends, and a dark twist at
## its top end, so a string reads as sausages and not as a pink tube.
const LINK_R := 0.044
func _link_shape(g: StreetGeo) -> void:
	var body := LINK - 2.0 * LINK_R * 0.8
	g.cyl(LINK_R, body, Vector3.ZERO, SAUS, -1.0, 6)
	for sy in [-0.5, 0.5]:
		g.sphere(LINK_R, Vector3(0, sy * body, 0), SAUS, Vector3(1, 0.8, 1), 6, 2)
	g.cyl(0.014, 0.03, Vector3(0, -LINK * 0.5, 0), SAUS_TIE, -1.0, 4)
	g.box(Vector3(0.03, 0.01, 0.012), Vector3(0.012, body * 0.25, LINK_R * 0.9), SAUS.lightened(0.4), false)

## Coiled on her plate: the two strings curl round the middle one in an S.
const COIL := [Vector3(-SIDE, 0, 0), Vector3(-0.065, 0, 0.1)]     # the two end links curl back in an S on her plate
func _lay_home() -> void:
	var b := vis.global_transform.basis.orthonormalized()
	var o := vis.global_position
	for side in 2:
		for k in PER + 1:
			var c: Vector3 = COIL[k]
			if side == 1:
				c = -c
			lp[side * (PER + 1) + k] = o + b * c
			lq[side * (PER + 1) + k] = lp[side * (PER + 1) + k]

var _home_laid := false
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
		if _home_laid:
			return
		_home_laid = true
		_lay_home()
	else:
		_home_laid = false
		# two strings on verlet: gravity, a little damping, swung out wide, the ground under them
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
		var i0 := side * (PER + 1)
		lp[i0] = o + b.x * (sx * SIDE)
		lq[i0] = lp[i0]
		for k in range(1, PER + 1):
			var i := i0 + k
			var cur := lp[i]
			var vel := (cur - lq[i]) * 0.97
			lq[i] = cur
			# pushed outward and a little back, so the strings hang beside her shoulders and
			# read from behind; her running leaves them trailing (the knot moves, the rest lags)
			lp[i] = cur + vel + (Vector3(0, -9.8, 0) + b.x * sx * 7.5 + b.z * 3.5) * h * h
		for it in 3:
			for k in range(1, PER + 1):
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
				# the ground: a link that lands bounces up a little (they bounce behind her at a trot)
				var gy := float(_ground[side]) + SAUS_R
				if lp[i].y < gy:
					var vy := lp[i].y - lq[i].y
					lp[i].y = gy
					lq[i].y = gy + vy * 0.45

func _place_links(b: Basis) -> void:
	# each sausage between its two points
	for side in 2:
		for k in PER:
			var a := lp[side * (PER + 1) + k]
			var c := lp[side * (PER + 1) + k + 1]
			var y := c - a
			if y.length() < 0.001:
				y = Vector3(0, -LINK, 0)
			var yn := y.normalized()
			var xn := yn.cross(b.z if absf(yn.dot(b.z)) < 0.9 else b.x).normalized()
			var zn := xn.cross(yn).normalized()
			links.multimesh.set_instance_transform(side * PER + k, Transform3D(Basis(xn, yn, zn), (a + c) * 0.5))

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
