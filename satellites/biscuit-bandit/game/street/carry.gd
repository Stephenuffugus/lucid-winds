extends Item
class_name StreetCarry
## A loose thing in the street the dog can carry: rubbish, an orange, the ball,
## a sock, the sheet, a bone, a letter. It rides on the room's Item rules (the
## dog's grab, drop and target code works unchanged) but lives in a small
## physics body so it tumbles, rolls and bounces when dropped or kicked.
## The sheet and the socks hang on the washing line until pulled (r_line.gd).

signal taken(it)              # the dog picked it up (first stamp hooks)

var street_kind := ""         # can, carton, peel, paper, orange, ball, sock, sheet, bone, letter
var rb: RigidBody3D
var radius := 0.08
var grab_enabled := true
var pegged := false           # sheet or sock still on the line
var peg_point := Vector3.ZERO
var owner_id := ""            # which reactor it belongs to
var worn: Node3D = null       # the sheet drape on the dog
var times_taken := 0
var home_parent: Node3D
var reset_t := 0.0

func setup_street(k: String, home_xf: Transform3D, own := "") -> void:
	street_kind = k
	kind = k
	home = home_xf
	slot = home_xf
	owner_id = own
	bark_radius = 6.0
	speed_mult = 1.0
	jump_mult = 1.0
	match k:
		"sheet":
			speed_mult = 0.9
			bark_radius = 3.0
		"ball":
			radius = 0.11
		"orange":
			radius = 0.06
		"can":
			radius = 0.05

func _ready() -> void:
	vis = Node3D.new()
	vis.name = "Vis"
	if street_kind == "sheet" or street_kind == "sock":
		add_child(vis)
		global_transform = home
		_build_vis()
		return
	rb = RigidBody3D.new()
	rb.collision_layer = StreetWorld.L_PROP
	rb.collision_mask = Mk.L_WORLD | Mk.L_CAM_SKIP | StreetWorld.L_PROP
	rb.mass = 0.3
	rb.continuous_cd = true
	var pm := PhysicsMaterial.new()
	pm.friction = 0.8
	pm.bounce = 0.15
	rb.angular_damp = 1.2
	rb.linear_damp = 0.3
	var cs := CollisionShape3D.new()
	match street_kind:
		"orange", "ball":
			var sp := SphereShape3D.new()
			sp.radius = radius
			cs.shape = sp
			if street_kind == "ball":
				pm.bounce = 0.72
				pm.friction = 0.6
				rb.angular_damp = 1.0
				rb.linear_damp = 0.45
				rb.mass = 0.25
			else:
				pm.friction = 1.0
				rb.angular_damp = 0.3
				rb.linear_damp = 0.05
				rb.mass = 0.2
		"can":
			var cy := CylinderShape3D.new()
			cy.radius = 0.05
			cy.height = 0.13
			cs.shape = cy
			rb.angular_damp = 0.6
		_:
			var bs := BoxShape3D.new()
			bs.size = _box_size()
			cs.shape = bs
	rb.physics_material_override = pm
	rb.add_child(cs)
	add_child(rb)
	rb.global_transform = home
	rb.add_child(vis)
	_build_vis()

func _box_size() -> Vector3:
	match street_kind:
		"carton": return Vector3(0.14, 0.1, 0.1)
		"peel": return Vector3(0.16, 0.03, 0.08)
		"paper": return Vector3(0.22, 0.03, 0.16)
		"bone": return Vector3(0.26, 0.06, 0.07)
		"letter": return Vector3(0.18, 0.012, 0.11)
		"fish": return Vector3(0.32, 0.06, 0.1)
		"loaf": return Vector3(0.26, 0.12, 0.13)
		"rope": return Vector3(0.5, 0.04, 0.3)
	return Vector3(0.1, 0.1, 0.1)

func _build_vis() -> void:
	var k := street_kind
	var r := radius
	var bs := _box_size()
	var mi := StreetGeo.baked(func(g: StreetGeo): _shape(g, k, r, bs))
	vis.add_child(mi)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if k in ["orange", "letter", "peel", "paper", "can", "carton"] else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	if k == "sheet":
		# (step 10, "Home fits" item 4) at a low sun the sheet sat in the wall's shadow and its own: a dim slab.
		# Thin cloth with the light behind it glows a little and takes no hard shadow on itself.
		var m := (mi.material_override as StandardMaterial3D)
		if m:
			m = m.duplicate() as StandardMaterial3D
			m.disable_receive_shadows = true
			m.emission_enabled = true
			m.emission = Color(0.3, 0.29, 0.26)
			m.emission_energy_multiplier = 0.6
			mi.material_override = m

func _shape(g: StreetGeo, k: String, r: float, bs: Vector3) -> void:
	match k:
		"orange":
			g.sphere(r, Vector3.ZERO, Color(0.98, 0.56, 0.1), Vector3.ONE, 8, 5)
		"fish":
			# silver, a darker back, a tail, an eye
			g.sphere(0.06, Vector3(-0.02, 0, 0), Color(0.78, 0.82, 0.86), Vector3(2.2, 0.8, 0.7), 10, 5)
			g.sphere(0.05, Vector3(-0.02, 0.02, 0), Color(0.35, 0.45, 0.55), Vector3(2.4, 0.45, 0.5), 8, 3)
			g.box(Vector3(0.07, 0.09, 0.01), Vector3(0.15, 0, 0), Color(0.6, 0.66, 0.72), false, Basis(Vector3.FORWARD, 0.0))
			g.sphere(0.012, Vector3(-0.13, 0.012, 0.032), Color(0.08, 0.08, 0.1), Vector3.ONE, 6, 3)
		"loaf":
			# a golden crust with three cuts on top
			g.sphere(0.07, Vector3(0, 0, 0), Color(0.82, 0.55, 0.25), Vector3(1.85, 0.85, 0.95), 10, 5)
			for cut in 3:
				g.box(Vector3(0.012, 0.01, 0.09), Vector3(-0.07 + cut * 0.07, 0.058, 0), Color(0.95, 0.82, 0.55), false, Basis(Vector3.UP, 0.5))
		"ball":
			g.sphere(r, Vector3.ZERO, Color(0.92, 0.2, 0.25), Vector3.ONE, 10, 6)
			g.cyl(r * 1.02, 0.03, Vector3.ZERO, Color(0.98, 0.92, 0.3), -1.0, 12, "build", Basis(Vector3.RIGHT, 0.5))
		"can":
			g.cyl(0.05, 0.13, Vector3.ZERO, Color(0.85, 0.2, 0.2), -1.0, 10)
			g.cyl(0.051, 0.04, Vector3.ZERO, Color(0.9, 0.9, 0.9), -1.0, 10)
		"carton":
			g.box(bs, Vector3.ZERO, Color(0.92, 0.9, 0.82), false)
			g.box(Vector3(0.142, 0.04, 0.102), Vector3(0, 0.02, 0), Color(0.3, 0.55, 0.85), false)
		"peel":
			g.box(bs, Vector3.ZERO, Color(0.96, 0.84, 0.25), false)
		"paper":
			g.box(bs, Vector3.ZERO, Color(0.85, 0.84, 0.8), false)
			g.box(Vector3(0.18, 0.032, 0.03), Vector3(0, 0, -0.03), Color(0.4, 0.4, 0.42), false)
		"bone":
			g.cyl(0.025, 0.22, Vector3.ZERO, Color(0.96, 0.93, 0.84), -1.0, 8, "build", Basis(Vector3.BACK, PI * 0.5))
			for sx in [-0.12, 0.12]:
				for sz in [-0.025, 0.025]:
					g.sphere(0.032, Vector3(sx, 0, sz), Color(0.96, 0.93, 0.84), Vector3.ONE, 8, 4)
		"rope":
			# a skipping rope dropped in loops, a wooden handle at each end (red and blue)
			var pts := []
			for i in 15:
				var t := i / 14.0
				pts.append(Vector3(-0.24 + t * 0.48, -0.005, sin(t * TAU * 1.5) * 0.11 + cos(t * 5.0) * 0.03))
			for i in pts.size() - 1:
				var a: Vector3 = pts[i]
				var b: Vector3 = pts[i + 1]
				g.box(Vector3(a.distance_to(b) + 0.01, 0.014, 0.014), (a + b) * 0.5, Color(0.95, 0.85, 0.3), false, Basis(Vector3.UP, atan2(-(b - a).z, (b - a).x)))
			g.cyl(0.018, 0.1, (pts[0] as Vector3) + Vector3(-0.05, 0.0, 0.0), Color(0.85, 0.2, 0.2), -1.0, 6, "build", Basis(Vector3.BACK, PI * 0.5))
			g.cyl(0.018, 0.1, (pts[14] as Vector3) + Vector3(0.05, 0.0, 0.0), Color(0.2, 0.4, 0.85), -1.0, 6, "build", Basis(Vector3.BACK, PI * 0.5))
		"letter":
			g.box(bs, Vector3.ZERO, Color(0.97, 0.96, 0.9), false)
			g.box(Vector3(0.03, 0.014, 0.03), Vector3(0.06, 0.002, -0.03), Color(0.85, 0.2, 0.2), false)
		"sock":
			g.box(Vector3(0.07, 0.26, 0.03), Vector3(0, -0.13, 0), Color(0.3, 0.45, 0.85), false)
			g.box(Vector3(0.12, 0.07, 0.03), Vector3(0.03, -0.26, 0), Color(0.3, 0.45, 0.85), false)
			g.box(Vector3(0.075, 0.05, 0.035), Vector3(0, -0.02, 0), Color(0.95, 0.95, 0.95), false)
		"sheet":
			# cloth, not a board (5 Dec: seen edge-on over a wall it was a white bar): five panels in folds, the
			# hem blown out a little by the wind, a sag in the middle, off-white with two blue stripes
			var wind := Basis(Vector3.RIGHT, 0.16)
			for i in 5:
				var xa := -0.5 + i * 0.2
				var za := 0.0 if i % 2 == 0 else 0.09
				var zb := 0.09 if i % 2 == 0 else 0.0
				var hh := 0.8 + 0.05 * (1.0 - absf(i - 2.0) / 2.0)
				var yaw := atan2(-(zb - za), 0.2)
				var lean := wind * Basis(Vector3.UP, yaw)
				# (step 10) the folds in two clear tones, so it reads as cloth at any light
				g.box(Vector3(0.205, hh, 0.012), wind * Vector3(xa + 0.1, -hh * 0.5, (za + zb) * 0.5), Color(0.96, 0.95, 0.9).darkened(0.14 * (i % 2)), false, lean)
				g.box(Vector3(0.207, 0.05, 0.014), wind * Vector3(xa + 0.1, -hh + 0.09, (za + zb) * 0.5), Color(0.55, 0.75, 0.95), false, lean)
				g.box(Vector3(0.207, 0.025, 0.014), wind * Vector3(xa + 0.1, -hh + 0.17, (za + zb) * 0.5), Color(0.55, 0.75, 0.95), false, lean)

func pos() -> Vector3:
	if rb:
		return rb.global_position
	return global_position

## Where the mouth goes: never lower than a dog can reach.
func grab_point() -> Vector3:
	if street_kind == "sheet" and state != "dropped":
		return global_position + Vector3(0, -0.72, 0)
	if street_kind == "sock" and state != "dropped":
		return global_position + Vector3(0, -0.28, 0)
	var p := pos()
	var floor_y := p.y - radius
	return Vector3(p.x, maxf(p.y, floor_y + 0.36), p.z)

func can_grab() -> bool:
	return grab_enabled and (state == "home" or state == "dropped")

func is_food() -> bool:
	return false

func proxy() -> Dictionary:
	return {"size": Vector3(0.1, 0.08, 0.1), "pos": Vector3(0, 0.48, -0.52)}

func on_grabbed(d: Node3D, mouth: Node3D) -> void:
	var was := state
	dog = d
	state = "carried"
	times_taken += 1
	if rb:
		rb.freeze = true
		rb.collision_layer = 0
		rb.collision_mask = 0
	vis.reparent(mouth, false)
	vis.transform = Transform3D()
	match street_kind:
		"sheet":
			if was == "home":
				pegged = true
				peg_point = global_position
				vis.reparent(self, false)
				vis.transform = Transform3D()
			else:
				wear()
		"sock":
			vis.position = Vector3(0, 0.1, -0.02)
			vis.rotation = Vector3(0.4, 0, 0)
		"ball", "orange":
			vis.position = Vector3(0, -0.01, -radius * 0.6)
		"bone":
			vis.position = Vector3(0, -0.01, -0.02)
		"letter", "paper":
			vis.position = Vector3(0, -0.01, -0.06)
			vis.rotation = Vector3(-0.3, 0, 0)
		_:
			vis.position = Vector3(0, -0.01, -0.04)
	taken.emit(self)

## Per physics frame while carried (the dog calls it).
func tick(dt: float, mouth_pos: Vector3, dog_vel: Vector3, dog_basis: Basis, sprinting: bool, ground_y: float) -> void:
	if street_kind != "sheet" or state != "carried":
		return
	if pegged:
		# the sheet stretches from the line to the mouth until the pegs give
		var top := peg_point
		var to := mouth_pos - top
		var L := to.length()
		var dir := to / maxf(L, 0.001)
		var y := -dir
		var x := y.cross(Vector3.FORWARD if absf(y.z) < 0.9 else Vector3.RIGHT).normalized()
		var z := x.cross(y).normalized()
		vis.global_transform = Transform3D(Basis(x, y, z), top)
		vis.scale = Vector3(1, maxf(L / 0.72, 0.4), 1)
		if L > 1.25:
			_pop_pegs()
	elif worn:
		pass

signal pegs_popped(it)
func _pop_pegs() -> void:
	pegged = false
	pegs_popped.emit(self)
	wear()

## The sheet goes over the dog: a ghost with legs.
func wear() -> void:
	if dog == null:
		return
	var body: Node3D = dog.get("body")
	vis.visible = false
	if worn == null:
		worn = Node3D.new()
		var w := Color(0.96, 0.95, 0.9)
		# a ghost: a rounded drape over the whole dog, a scalloped hem, two eye holes at the front
		var drape := StreetGeo.baked(func(g: StreetGeo):
			g.sphere(0.34, Vector3(0, 0.44, -0.02), w, Vector3(0.88, 1.0, 1.62), 12, 6)
			for k in 10:
				var a := k * TAU / 10.0
				g.sphere(0.07, Vector3(sin(a) * 0.29, 0.16, cos(a) * 0.53 - 0.02), w, Vector3(1.0, 1.4, 1.0), 6, 3)
			for sx in [-0.09, 0.09]:
				g.sphere(0.045, Vector3(sx, 0.56, -0.555), Color(0.1, 0.08, 0.08), Vector3(1.0, 1.25, 0.35), 8, 3))
		worn.add_child(drape)
	if worn.get_parent() != body:
		if worn.get_parent():
			worn.get_parent().remove_child(worn)
		body.add_child(worn)
	worn.visible = true

func on_dropped(p: Vector3, yaw: float) -> void:
	state = "dropped"
	var d := dog
	dog = null
	pegged = false
	if worn:
		worn.visible = false
	vis.visible = true
	if rb == null:
		# sheet and socks lie flat where they fall
		vis.reparent(self, false)
		global_transform = Transform3D(Basis(Vector3.UP, yaw), p + Vector3(0, 0.02, 0))
		vis.transform = Transform3D(Basis(Vector3.RIGHT, -PI * 0.5), Vector3(0, 0.01, 0.0))
		vis.scale = Vector3(1, 1, 1) if street_kind == "sock" else Vector3(0.9, 0.9, 1.0)
		if street_kind == "sheet":
			vis.position = Vector3(0, 0.01, -0.4)
		return
	vis.reparent(rb, false)
	vis.transform = Transform3D()
	rb.global_transform = Transform3D(Basis(Vector3.UP, yaw), p + Vector3(0, radius + 0.05, 0))
	rb.collision_layer = StreetWorld.L_PROP
	rb.collision_mask = Mk.L_WORLD | Mk.L_CAM_SKIP | StreetWorld.L_PROP
	rb.freeze = false
	var v := Vector3.ZERO
	if d is CharacterBody3D:
		v = (d as CharacterBody3D).velocity * 0.7
	if street_kind == "ball":
		v.y = 2.2      # a dropped ball bounces
	rb.linear_velocity = v
	rb.angular_velocity = Vector3.ZERO

## A person took it back, or it is tidied: home again.
func return_home() -> void:
	state = "home"
	dog = null
	pegged = false
	if worn:
		worn.visible = false
	vis.visible = true
	if rb == null:
		vis.reparent(self, false)
		vis.transform = Transform3D()
		global_transform = home
		return
	vis.reparent(rb, false)
	vis.transform = Transform3D()
	rb.global_transform = home
	rb.collision_layer = StreetWorld.L_PROP
	rb.collision_mask = Mk.L_WORLD | Mk.L_CAM_SKIP | StreetWorld.L_PROP
	rb.freeze = false
	rb.linear_velocity = Vector3.ZERO
	rb.angular_velocity = Vector3.ZERO

## Hidden in a person's hand (a moment before return_home).
func take_away() -> void:
	state = "fetched"
	dog = null
	pegged = false
	if worn:
		worn.visible = false
	vis.visible = false
	if rb:
		rb.freeze = true
		rb.collision_layer = 0
		rb.collision_mask = 0

func kick(impulse: Vector3) -> void:
	if rb == null or state == "carried" or state == "fetched" or rb.freeze:
		return
	rb.apply_central_impulse(impulse * rb.mass)

func tick_idle(_dt: float, _t: float) -> void:
	pass

func snapshot() -> Dictionary:
	var d := {"kind": street_kind, "state": state, "pos": Item._v(pos()), "owner": owner_id}
	if street_kind == "sheet":
		d["pegged"] = pegged
		d["worn"] = worn != null and worn.visible
	if rb:
		d["speed"] = snappedf(rb.linear_velocity.length(), 0.01)
	return d
