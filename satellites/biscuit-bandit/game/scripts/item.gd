extends Node3D
class_name Item
## A thing the dog can carry in its mouth. One script, four kinds:
##  loaf      long: catches on a narrow gap unless turned end-first (C§4.1 class M)
##  sausages  a string that dangles, swings and drags, and snags on legs (class M)
##  platter   heavy: slow, no jump, bark blocked; the buns slide if the dog sprints
##  bun       one bun that slid off the platter (class XS)
##  held      (5 Dec) anything a person gave her (dog.take_from): a crust, a
##            letter, a ball. Its picture is the given node itself. Not food.
## States: home, carried, dropped, delivered, fetched (a person has it).

signal snagged(it)
signal bun_fell(bun)

var kind := "loaf"
var state := "home"
var home := Transform3D()
var orient := "cross"          # loaf only: cross or end
var glow_col := Color.WHITE
var speed_mult := 1.0
var jump_mult := 1.0
var bark_radius := 14.0        # how far the dog's bark carries with this in its mouth
var heavy := false
var long := false
var slot := Transform3D()      # where it lies on the bed when delivered
var dog: Node3D = null
var vis: Node3D                # what is drawn; moved between world, mouth and hands
var glow_mats: Array[StandardMaterial3D] = []
var highlight := 0.0

# sausages
const LINKS := 6
const LINK_LEN := 0.11
var pts: Array[Vector3] = []
var prev: Array[Vector3] = []
var link_mi: Array[MeshInstance3D] = []
var posts: Array[Vector2] = []
var snag_t := 0.0
var snag_free := 0.0
var pin_i := -1
var pin_pos := Vector3.ZERO
var pin_t := 0.0
var last_mouth := Vector3.ZERO
const CATCH := 0.25      # a dragged link this close to a tagged post catches on it (tuned: see NOTES)
var stretch := 0.0
var max_swing := 0.0
var floor_y := 0.0

# platter
var buns: Array[Node3D] = []         # bun visuals still on the platter
var bun_off: Array[Vector2] = []
var bun_vel: Array[Vector2] = []
var bun_slot_off: Array[Vector2] = []
var bun_ids: Array[int] = []
var rng := RandomNumberGenerator.new()
var last_vel := Vector3.ZERO
var bun_index := -1                  # bun only: which platter slot it belongs to
var platter: Item = null             # bun only

func setup(k: String, home_xf: Transform3D, slot_xf: Transform3D) -> void:
	kind = k
	home = home_xf
	slot = slot_xf
	rng.seed = 7
	match kind:
		"loaf":
			glow_col = Color(1.0, 0.78, 0.3)
			speed_mult = 0.85
			jump_mult = 0.8
			bark_radius = 5.0
			long = true
		"sausages":
			glow_col = Color(1.0, 0.5, 0.55)
			speed_mult = 0.85
			jump_mult = 0.8
			bark_radius = 5.0
		"platter":
			glow_col = Color(0.55, 0.8, 1.0)
			speed_mult = 0.5
			jump_mult = 0.0
			bark_radius = 0.0
			heavy = true
		"bun":
			glow_col = Color(1.0, 0.78, 0.3)
			speed_mult = 1.0
			jump_mult = 1.0
			bark_radius = 8.0

## 5 Dec: wrap a thing from a person's hand (any Node3D) as a carried Item of
## kind "held", in the same scene, where it is now. The thing itself becomes the
## picture (its own look is kept; meta "mouth_xf" says how it sits in her jaws).
static func wrap_held(thing: Node3D) -> Item:
	var it := Item.new()
	it.kind = "held"
	it.name = "Held_" + str(thing.name)
	var xf := thing.global_transform
	it.home = Transform3D(Basis(), xf.origin)
	it.slot = it.home
	var scene: Node = thing.get_tree().current_scene if thing.get_tree().current_scene else thing.get_tree().root
	scene.add_child(it)
	thing.reparent(it.vis, true)
	# the picture keeps its size; its turn in the hand becomes the wrapper's, so the
	# glide into her jaws starts exactly where the hand held it (no pop)
	it.vis.global_transform = Transform3D(xf.basis.orthonormalized(), xf.origin)
	thing.transform = Transform3D(Basis.from_scale(xf.basis.get_scale()), Vector3.ZERO)
	return it

func _ready() -> void:
	vis = Node3D.new()
	vis.name = "Vis"
	add_child(vis)
	match kind:
		"loaf": _build_loaf()
		"sausages": _build_sausages()
		"platter": _build_platter()
		"bun": _build_bun(vis, Vector3.ZERO)
	global_transform = home
	if kind == "sausages":
		_lay_sausages_home()

func _glow_mat(c: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = 0.8
	m.emission_enabled = true
	m.emission = glow_col
	m.emission_energy_multiplier = 0.0
	glow_mats.append(m)
	return m

func _build_loaf() -> void:
	var m := _glow_mat(Color(0.74, 0.46, 0.2))     # a dark crust: reads in the mouth from behind
	var c := Mk.capsule(vis, 0.055, 0.62, Vector3.ZERO, m, "Loaf")
	c.rotation.z = PI * 0.5      # long axis along local x (crosswise in the mouth)
	c.scale = Vector3(1, 1, 0.9)
	for i in 4:
		var s := Mk.box(vis, Vector3(0.03, 0.012, 0.07), Vector3(-0.18 + i * 0.12, 0.042, 0), Color(0.97, 0.86, 0.6))
		s.rotation.y = 0.6
	Mk.merge_meshes(vis, false)

func _build_sausages() -> void:
	var m := _glow_mat(Color(0.82, 0.36, 0.32))
	for i in LINKS:
		var mi := Mk.capsule(self, 0.032, LINK_LEN + 0.03, Vector3.ZERO, m)
		mi.top_level = true
		link_mi.append(mi)
	for i in LINKS + 1:
		pts.append(Vector3.ZERO)
		prev.append(Vector3.ZERO)

func _build_platter() -> void:
	var m := _glow_mat(Color(0.78, 0.84, 0.92))
	Mk.cyl(vis, 0.21, 0.018, Vector3.ZERO, m, "Platter", 0.21, 24)
	Mk.cyl(vis, 0.215, 0.012, Vector3(0, 0.012, 0), Color(0.6, 0.68, 0.8), "", 0.2, 24)
	Mk.cyl(vis, 0.19, 0.02, Vector3(0, 0.01, 0), Color(0.9, 0.93, 0.97), "", 0.19, 24)
	var offs := [Vector2(-0.075, 0.045), Vector2(0.075, 0.045), Vector2(0.0, -0.08)]
	for i in 3:
		var b := Node3D.new()
		vis.add_child(b)
		_build_bun(b, Vector3.ZERO)
		buns.append(b)
		bun_off.append(offs[i])
		bun_slot_off.append(offs[i])
		bun_vel.append(Vector2.ZERO)
		bun_ids.append(i)
		b.position = Vector3(offs[i].x, 0.035, offs[i].y)

func _build_bun(parent: Node3D, pos: Vector3) -> void:
	var m := _glow_mat(Color(0.88, 0.62, 0.3)) if kind == "bun" else Mk.mat(Color(0.88, 0.62, 0.3))
	Mk.sphere(parent, 0.048, pos, m, "Bun", Vector3(1, 0.68, 1))
	Mk.sphere(parent, 0.02, pos + Vector3(0.0, 0.03, 0.0), Color(0.96, 0.9, 0.75), "", Vector3(1, 0.5, 1))

## Where the dog's mouth must come to pick it up.
func grab_point() -> Vector3:
	match kind:
		"sausages":
			return pts[0]
		"platter":
			# the near rim: whichever rim point is closest to the dog
			if dog_ref() != null:
				var d: Vector3 = dog_ref().global_position - global_position
				d.y = 0
				if d.length() > 0.01:
					return global_position + d.normalized() * 0.2 + Vector3(0, 0.02, 0)
			return global_position + Vector3(0, 0.02, 0.2)
	return global_position

var _dog_hint: Node3D = null
func dog_ref() -> Node3D:
	return _dog_hint

func can_grab() -> bool:
	return state == "home" or state == "dropped"

func is_food() -> bool:
	return kind != "held"

## --- carrying -------------------------------------------------------------
## The collision proxy that rides on the dog while carried: size and centre in
## the dog's local frame (mouth socket at about (0, 0.5, -0.5)).
func proxy() -> Dictionary:
	match kind:
		"loaf":
			if orient == "cross":
				return {"size": Vector3(0.62, 0.09, 0.1), "pos": Vector3(0, 0.5, -0.52)}
			return {"size": Vector3(0.1, 0.09, 0.62), "pos": Vector3(0, 0.5, -0.8)}
		"sausages":
			return {"size": Vector3(0.12, 0.08, 0.08), "pos": Vector3(0, 0.48, -0.52)}
		"platter":
			# round: a square box's corners would catch where the round platter does not
			return {"size": Vector3(0.42, 0.05, 0.42), "pos": Vector3(0, 0.49, -0.71), "r": 0.21}
	return {"size": Vector3(0.1, 0.08, 0.1), "pos": Vector3(0, 0.48, -0.52)}

func on_grabbed(d: Node3D, mouth: Node3D) -> void:
	dog = d
	state = "carried"
	orient = "cross"
	if kind == "sausages":
		snag_t = 0.0
		max_swing = 0.0
		# the end it was picked up by goes to the mouth; the rest keeps its shape
		var shift := mouth.global_position - pts[0]
		for i in LINKS + 1:
			pts[i] += shift
			prev[i] = pts[i]
		return
	vis.reparent(mouth, false)
	_place_in_mouth()

func _place_in_mouth() -> void:
	vis.transform = Transform3D()
	match kind:
		"loaf":
			if orient == "cross":
				# held off to one side with a jaunty tilt, low in the jaws: both eyes
				# show from the front, and from behind it sticks out past the head
				vis.position = Vector3(0.055, -0.004, 0.012)
				vis.rotation = Vector3(0, 0.16, -0.12)
			else:
				vis.position = Vector3(0, -0.01, -0.27)
				vis.rotation = Vector3(0, PI * 0.5, 0)
		"platter":
			vis.position = Vector3(0, -0.03, -0.2)
			vis.rotation = Vector3(-0.1, 0, 0)
		"bun":
			vis.position = Vector3(0.012, -0.012, -0.02)
		"held":
			# held across the front of the jaws, a little to her right (as the loaf)
			var mx = _held_thing().get_meta("mouth_xf") if _held_thing() and _held_thing().has_meta("mouth_xf") else null
			if mx is Transform3D:
				vis.transform = mx
			else:
				vis.position = Vector3(0.02, -0.012, -0.02)
				vis.rotation = Vector3(0, 0.12, -0.08)

func turn_item() -> void:
	if not long:
		return
	orient = "end" if orient == "cross" else "cross"
	_place_in_mouth()

## Put down at a world point (the surface under the mouth).
func on_dropped(p: Vector3, yaw: float) -> void:
	state = "dropped"
	dog = null
	loose_rest = 0.0
	if kind == "sausages":
		for i in LINKS + 1:
			prev[i] = pts[i]
		floor_y = p.y
		return
	vis.reparent(self, false)
	vis.transform = Transform3D()
	global_transform = Transform3D(Basis(Vector3.UP, yaw), p + _rest_lift())
	orient = "cross"

func _held_thing() -> Node3D:
	if vis == null:
		return null
	for c in vis.get_children():
		if c is Node3D:
			return c
	return null

func _rest_lift() -> Vector3:
	match kind:
		"loaf": return Vector3(0, 0.045, 0)
		"platter": return Vector3(0, 0.012, 0)
		"bun": return Vector3(0, 0.033, 0)
	return Vector3.ZERO

func deliver() -> void:
	state = "delivered"
	dog = null
	if kind == "sausages":
		var a := slot.origin + slot.basis.x * (-0.33)
		for i in LINKS + 1:
			pts[i] = a + slot.basis.x * (i * LINK_LEN) + Vector3(0, 0.035, sin(i * 1.3) * 0.025)
			prev[i] = pts[i]
		_draw_links()
		return
	vis.reparent(self, false)
	vis.transform = Transform3D()
	global_transform = slot
	global_position += _rest_lift()

## A person picked it up: it rides in their hand node.
func on_fetched(hand: Node3D) -> void:
	state = "fetched"
	dog = null
	loose_rest = 0.0
	if kind == "sausages":
		vis.reparent(hand, false)
		return
	vis.reparent(hand, false)
	vis.transform = Transform3D()

func return_home() -> void:
	state = "home"
	dog = null
	orient = "cross"
	if kind == "sausages":
		_lay_sausages_home()
		return
	vis.reparent(self, false)
	vis.transform = Transform3D()
	global_transform = home

func _lay_sausages_home() -> void:
	# pts[0] is the end the dog takes in its mouth: it hangs off the table edge.
	# pts[3..6] lie on the table top.
	var b := home.basis
	var o := home.origin
	for i in LINKS + 1:
		if i >= 3:
			pts[i] = o + b.x * ((i - 3) * LINK_LEN)
		else:
			pts[i] = o + Vector3(-0.03 - 0.01 * (2 - i), -LINK_LEN * (3 - i), 0)
	for i in LINKS + 1:
		prev[i] = pts[i]
	_draw_links()

## --- per frame ------------------------------------------------------------
func tick(dt: float, mouth_pos: Vector3, dog_vel: Vector3, dog_basis: Basis, sprinting: bool, ground_y: float) -> void:
	if kind == "sausages":
		_tick_sausages(dt, mouth_pos, ground_y)
	elif kind == "platter" and state == "carried":
		_tick_platter(dt, dog_vel, dog_basis, sprinting)

func tick_idle(dt: float, t: float) -> void:
	# glow pulse for goals not yet home; highlight when the dog can grab it
	var e := 0.0
	if state != "delivered" and state != "fetched":
		e = 0.25 + 0.25 * sin(t * 3.0) + highlight * 1.2
	for m in glow_mats:
		m.emission_energy_multiplier = e
	# (5 Dec: sausages in a hand now hang and swing by themselves: _physics_process)

## 5 Dec (the director: "after a hand-over the sausages stand on end like a
## post"): once the string leaves her mouth nobody ticked it, so it froze in the
## shape it hung from her jaws, and in a person's hand it was drawn as a stiff
## straight line. Now a string nobody carries moves by itself: in a hand
## (fetched) its first link is held and the rest HANG and SWING as the hand
## moves; put down (dropped) it falls and lies along the ground, then rests.
var loose_rest := 0.0
func _physics_process(dt: float) -> void:
	if kind != "sausages" or not (state == "dropped" or state == "fetched") or pts.size() < LINKS + 1:
		return
	if state == "dropped" and loose_rest > 1.0:
		return
	_tick_loose(dt)

func _tick_loose(dt: float) -> void:
	var pinned := state == "fetched"
	var h: Node3D = vis.get_parent() as Node3D if pinned else null
	if pinned and h != null:
		pts[0] = h.global_position
	var g := Vector3(0, -9.8, 0)
	var moved := 0.0
	var damp := 0.965 if pinned else 0.985          # a held string settles within two seconds
	for i in range(1 if pinned else 0, LINKS + 1):
		var cur := pts[i]
		var v := (cur - prev[i]) * damp
		prev[i] = cur
		pts[i] = cur + v + g * dt * dt
		moved = maxf(moved, v.length())
	for _it in 4:
		for i in LINKS:
			var a := pts[i]
			var b := pts[i + 1]
			var d := b - a
			var l := d.length()
			if l < 0.0001:
				continue
			var diff := (l - LINK_LEN) / l
			if i == 0 and pinned:
				pts[i + 1] = b - d * diff
			else:
				pts[i] = a + d * diff * 0.5
				pts[i + 1] = b - d * diff * 0.5
		for i in LINKS + 1:
			var p := pts[i]
			if p.y < floor_y + 0.03:
				p.y = floor_y + 0.03
				prev[i].x = lerpf(prev[i].x, p.x, 0.35)
				prev[i].z = lerpf(prev[i].z, p.z, 0.35)
			pts[i] = p
	_draw_links()
	loose_rest = loose_rest + dt if moved < 0.0015 else 0.0

func _hang_from(p: Vector3, dt: float) -> void:
	pts[0] = p
	for i in range(1, LINKS + 1):
		pts[i] = pts[i - 1] + Vector3(0, -LINK_LEN, 0)
	_draw_links()

func _tick_sausages(dt: float, mouth_pos: Vector3, ground_y: float) -> void:
	if state == "home":
		# a gentle sway of the hanging end
		_draw_links()
		return
	if state == "delivered" or state == "fetched":
		return
	var g := Vector3(0, -9.8, 0)
	var mouth_v := 0.0
	if state == "carried":
		mouth_v = mouth_pos.distance_to(last_mouth) / maxf(dt, 0.001)
		last_mouth = mouth_pos
		pts[0] = mouth_pos
		floor_y = ground_y
	snag_free = maxf(0.0, snag_free - dt)
	pin_t = maxf(0.0, pin_t - dt)
	if pin_t <= 0.0:
		pin_i = -1
	for i in range(1 if state == "carried" else 0, LINKS + 1):
		var cur := pts[i]
		var v := (cur - prev[i]) * 0.985
		prev[i] = cur
		pts[i] = cur + v + g * dt * dt
	for _it in 4:
		for i in LINKS:
			var a := pts[i]
			var b := pts[i + 1]
			var d := b - a
			var l := d.length()
			if l < 0.0001:
				continue
			var diff := (l - LINK_LEN) / l
			if i == 0 and state == "carried":
				pts[i + 1] = b - d * diff
			else:
				pts[i] = a + d * diff * 0.5
				pts[i + 1] = b - d * diff * 0.5
		# floor and legs (snag posts)
		for i in LINKS + 1:
			var p := pts[i]
			if p.y < floor_y + 0.03:
				p.y = floor_y + 0.03
				# drag: friction on the floor
				prev[i].x = lerpf(prev[i].x, p.x, 0.35)
				prev[i].z = lerpf(prev[i].z, p.z, 0.35)
			if state == "carried" and snag_free <= 0.0 and p.y < 0.7:
				for post in posts:
					var q := Vector2(p.x, p.z) - post
					var ql := q.length()
					if ql < 0.065 and ql > 0.0001:
						q = q / ql * 0.065
						p.x = post.x + q.x
						p.z = post.y + q.y
			pts[i] = p
		if pin_i >= 0:
			pts[pin_i] = pin_pos
	# a tagged post catches a dragged link: a short comic yank, then it lets go
	if state == "carried" and snag_free <= 0.0 and mouth_v > 0.6:
		for i in range(2, LINKS + 1):
			var p := pts[i]
			if p.y > 0.6:
				continue
			for post in posts:
				if Vector2(p.x, p.z).distance_to(post) < CATCH:
					pin_i = i
					pin_pos = Vector3(post.x, p.y, post.y) + (Vector3(p.x, 0, p.z) - Vector3(post.x, 0, post.y)).normalized() * 0.05
					pin_t = 0.35
					snag_free = 1.5
					snagged.emit(self)
					break
			if pin_i >= 0:
				break
	# stretch = how far the string is pulled beyond its length
	var total := 0.0
	for i in LINKS:
		total += pts[i].distance_to(pts[i + 1])
	stretch = total / (LINK_LEN * LINKS)
	if state == "carried":
		var sw := Vector2(pts[LINKS].x - mouth_pos.x, pts[LINKS].z - mouth_pos.z).length()
		max_swing = maxf(max_swing, sw)
		if pin_i >= 0 and stretch > 1.6:
			pin_t = 0.0          # pulled hard: it pops off at once
	_draw_links()

func _draw_links() -> void:
	for i in LINKS:
		var a := pts[i]
		var b := pts[i + 1]
		var mi := link_mi[i]
		var mid := (a + b) * 0.5
		var dir := b - a
		if dir.length() < 0.0001:
			dir = Vector3.DOWN
		var y := dir.normalized()
		var x := y.cross(Vector3.FORWARD)
		if x.length() < 0.01:
			x = y.cross(Vector3.RIGHT)
		x = x.normalized()
		var z := x.cross(y).normalized()
		mi.global_transform = Transform3D(Basis(x, y, z), mid)

func sausage_floor_contact() -> int:
	var n := 0
	for i in LINKS + 1:
		if pts[i].y <= floor_y + 0.035:
			n += 1
	return n

func _tick_platter(dt: float, dog_vel: Vector3, dog_basis: Basis, sprinting: bool) -> void:
	# The buns feel the platter's acceleration backwards (inertia). Friction holds
	# them while the dog walks or trots; a sprint's bounce and its hard turns are
	# more than friction holds, so they slide, and past the rim they fall off.
	var acc := (dog_vel - last_vel) / maxf(dt, 0.001)
	last_vel = dog_vel
	var al := dog_basis.inverse() * acc         # local: x right, z back
	var spd := Vector2(dog_vel.x, dog_vel.z).length()
	var f := Vector2.ZERO
	# Walking and trotting the platter is steady: the buns hold (a bump into a
	# wall never spills them). Sprinting is not: its bounce and its turns do.
	if sprinting and spd > 2.0:
		f = Vector2(-al.x, -al.z).limit_length(12.0)
		f += Vector2(rng.randf_range(-1.0, 1.0), rng.randf_range(-1.0, 1.0)) * 9.0 * (spd / 3.5)
	var mu_s := 3.4
	var mu_k := 2.0
	var i := 0
	while i < buns.size():
		var v := bun_vel[i]
		if v.length() < 0.02 and f.length() < mu_s:
			bun_vel[i] = Vector2.ZERO
			# settle back toward its place slowly (the platter levels out)
			bun_off[i] = bun_off[i].lerp(bun_slot_off[i], minf(1.0, dt * 0.5))
		else:
			var fr := Vector2.ZERO
			if v.length() > 0.001:
				fr = -v.normalized() * mu_k
			v += (f + fr) * dt
			v *= 0.96
			bun_vel[i] = v
			bun_off[i] += v * dt
		buns[i].position = Vector3(bun_off[i].x, 0.035, bun_off[i].y)
		if bun_off[i].length() > 0.2:
			var b := buns[i]
			var world := b.global_position
			var id := bun_ids[i]
			buns.remove_at(i)
			bun_off.remove_at(i)
			bun_vel.remove_at(i)
			bun_slot_off.remove_at(i)
			bun_ids.remove_at(i)
			b.queue_free()
			bun_fell.emit({"index": id, "pos": world})
			continue
		i += 1

func buns_aboard() -> int:
	return buns.size()

## Put a bun back on the platter (the person tidies it, or it is delivered).
func add_bun(id: int) -> void:
	var offs := [Vector2(-0.075, 0.045), Vector2(0.075, 0.045), Vector2(0.0, -0.08)]
	var b := Node3D.new()
	vis.add_child(b)
	_build_bun(b, Vector3.ZERO)
	buns.append(b)
	bun_off.append(offs[id])
	bun_slot_off.append(offs[id])
	bun_vel.append(Vector2.ZERO)
	bun_ids.append(id)
	b.position = Vector3(offs[id].x, 0.035, offs[id].y)

func bun_world_slot(id: int) -> Vector3:
	var offs := [Vector2(-0.075, 0.045), Vector2(0.075, 0.045), Vector2(0.0, -0.08)]
	return slot * Vector3(offs[id].x, 0.0, offs[id].y)

func snapshot() -> Dictionary:
	var d := {"kind": kind, "state": state, "pos": _v(global_position if kind != "sausages" else pts[0])}
	if kind == "loaf":
		d["orient"] = orient
	if kind == "platter":
		d["buns"] = buns.size()
		d["bun_off"] = bun_off.map(func(o): return snappedf(o.length(), 0.001))
	if kind == "sausages":
		d["stretch"] = snappedf(stretch, 0.01)
		d["floor_links"] = sausage_floor_contact()
		d["max_swing"] = snappedf(max_swing, 0.01)
		d["end"] = _v(pts[LINKS])
		d["mouth_end"] = _v(pts[0])
	if kind == "bun":
		d["index"] = bun_index
	return d

static func _v(p: Vector3) -> Array:
	return [snappedf(p.x, 0.01), snappedf(p.y, 0.01), snappedf(p.z, 0.01)]
