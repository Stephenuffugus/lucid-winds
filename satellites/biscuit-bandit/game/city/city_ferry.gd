class_name CityFerry
extends Node3D
## THE LITTLE FERRY, A FUNNEL. The boat belongs to neither chunk. It lies bow-in
## at the quay's berth (or the island's landing stage) with its bow gate open and
## a gangway down. When she has been aboard a moment, the horn, the gate shuts,
## it backs out, turns round and crosses (about 30 seconds). While it crosses, the
## chunk she left is let go once it is far enough behind, and the chunk ahead is
## built a slice a frame; if it is not ready the boat slows short of the berth.
## She is carried with the deck (moved and turned with it before she moves).
## The boat waits at whichever shore she is on; if she is ever ashore with the
## boat at the other side and nobody aboard, it comes back for her at once.
## The boat's own frame: the bow is -z, the deck's top at y = PAV.

const L := 14.0               # bow to stern
const BEAM := 5.0
const P := 0.12
## (5 Dec, second shift: "the boat is wanted") She rides 0.8 m higher than the quay: from the quay her
## blue hull shows, not only her cabin. Her hull is drawn that much deeper to meet the water, and her
## gangway slopes down from the bow to the quay or the stage.
const RISE := 0.8
const RAMP := 2.6             # the gangway's length along the ground
const DOCK_QUAY := Vector3(CityStreet.X1 + 0.4 + 7.0, 0, 0.0)          # her bow at the quay's edge, pointing west
const DOCK_ISLE := Vector3(CityIsland.STAGE.position.x - 0.4 - 7.0, 0, 0.0)   # her bow at the stage's end, pointing east
const YAW_QUAY := PI * 0.5
const YAW_ISLE := -PI * 0.5
const BACK := 8.0             # metres she backs out before turning
const CRUISE := 4.0
const ACC := 1.0
const WAIT_ABOARD := 2.0

var main                       # CityMain
var side := "quay"            # where she lies: quay or isle (while sailing: where she is going)
var state := "docked"         # docked, backing, turning, sailing
var k := 0.0                   # how far through the current leg (metres, or radians when turning)
var v := 0.0
var aboard_t := 0.0
var carrying := false          # the dog is aboard for this crossing
var gate_cs: CollisionShape3D
var plank_cs: CollisionShape3D
var plank: MeshInstance3D
var skipper: CastPerson
var gate_mesh: MeshInstance3D
var berth_q: StaticBody3D      # the quay's berth gate (shut while the boat is away)
var berth_i: StaticBody3D
var berth_q_mesh: MeshInstance3D
var berth_i_mesh: MeshInstance3D
var body: StaticBody3D
var hull: MeshInstance3D
var puff: MeshInstance3D
var puff_t := -1.0
var horn_cd := 0.0
var crossings := 0
var held_frames := 0
var cross_frames := 0
var from_side := ""
var empty_runs := 0
var t_ashore_without := 0.0     # seconds she has been ashore with the boat not at her side (rule)
var worst_ashore_without := 0.0
static var grey := false

func setup(m) -> void:
	main = m
	name = "Ferry"
	_build()
	_berths()
	_place(DOCK_QUAY, YAW_QUAY)
	_gate(true)
	if not grey:
		# the skipper, sitting at the wheel in the wheelhouse (made once, with the boat)
		var sk := CastPerson.new({"height": 1.74, "build": 0.65, "skin": Color(0.78, 0.58, 0.44), "hair": Color(0.85, 0.85, 0.82), "hair_style": "short",
			"top": Color(0.16, 0.22, 0.4), "top_kind": "jacket", "bottom": Color(0.16, 0.22, 0.4), "shoes": Color(0.1, 0.1, 0.1), "hat": "cap", "hat_col": Color(0.95, 0.95, 0.95), "cap_badge": true})
		sk.name = "Skipper"
		add_child(sk)
		sk.position = Vector3(0, P + 2.34, 0.8 + 1.15)
		sk.set_far(true)
		sk.set_pose("sit")
		sk.set_channels({"seat": 0.55})
		sk.set_mood("happy")
		skipper = sk
		# far off (from the avenue) the skipper is two pixels: not drawn past 45 m
		for gi in sk.find_children("*", "GeometryInstance3D", true, false):
			(gi as GeometryInstance3D).visibility_range_end = 45.0

func _place(p: Vector3, yaw: float) -> void:
	global_transform = Transform3D(Basis.from_euler(Vector3(0, yaw, 0)), Vector3(p.x, p.y + RISE, p.z))

# ---------------------------------------------------------------- the boat
func _build() -> void:
	var g := CityGeo.new()
	g.begin("boat")
	if grey:
		g.slab(Vector3(-BEAM * 0.5, -1.4, -L * 0.5), Vector3(BEAM * 0.5, P, L * 0.5), Color(0.55, 0.56, 0.58))
		g.slab(Vector3(-1.6, P, 0.5), Vector3(1.6, P + 2.2, 4.5), Color(0.7, 0.7, 0.72))
		g.cyl(0.4, 1.6, Vector3(0, P + 2.2, 2.5), Color(0.5, 0.5, 0.52), 1.0, 8)
	else:
		CityBoat.shape(g)
	# the rail all round (both kinds): posts and a top rail, the bow open for the gate
	var rail := Color(0.95, 0.95, 0.92)
	var hw := BEAM * 0.5 - 0.1
	var pts := [Vector3(-hw, P, -L * 0.5 + 1.6), Vector3(-hw, P, L * 0.5 - 0.2), Vector3(hw, P, L * 0.5 - 0.2), Vector3(hw, P, -L * 0.5 + 1.6)]
	for i in 3:
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[i + 1]
		var n := maxi(1, int(a.distance_to(b) / 1.0))
		for s in n + 1:
			g.box(Vector3(0.06, 1.0, 0.06), a.lerp(b, float(s) / n) + Vector3(0, 0.5, 0), rail)
		g.beam(a + Vector3(0, 1.0, 0), b + Vector3(0, 1.0, 0), 0.08, 0.06, rail)
		g.beam(a + Vector3(0, 0.5, 0), b + Vector3(0, 0.5, 0), 0.04, 0.04, rail)
	# the bow's rails, from the sides in to the gate's gap
	for sx: float in [-1.0, 1.0]:
		var a := Vector3(sx * hw, P, -L * 0.5 + 1.6)
		var b := Vector3(sx * 0.8, P, -L * 0.5 + 0.25)
		g.beam(a + Vector3(0, 1.0, 0), b + Vector3(0, 1.0, 0), 0.08, 0.06, rail)
		g.beam(a + Vector3(0, 0.5, 0), b + Vector3(0, 0.5, 0), 0.04, 0.04, rail)
		g.box(Vector3(0.06, 1.0, 0.06), b + Vector3(0, 0.5, 0), rail)
	hull = MeshInstance3D.new()
	hull.name = "Boat"
	hull.mesh = g.one_mesh()
	hull.material_override = CityGeo.city_mat()
	hull.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	hull.visibility_range_end = 45.0
	hull.visibility_range_end_margin = 2.0
	add_child(hull)
	# past 45 m the boat is a simple shape of itself (about 200 triangles: hull, stripe, cabin, wheelhouse, funnel)
	if not grey:
		var fg := CityGeo.new()
		fg.begin("boatfar")
		CityBoat.far_shape(fg)
		var far_hull := MeshInstance3D.new()
		far_hull.name = "BoatFar"
		far_hull.mesh = fg.one_mesh()
		far_hull.material_override = CityGeo.city_mat()
		far_hull.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		far_hull.visibility_range_begin = 45.0
		far_hull.visibility_range_begin_margin = 2.0
		add_child(far_hull)
	# the bow gate: a little white bar that swings shut when she sails
	var gg := CityGeo.new()
	gg.begin("gate")
	gg.slab(Vector3(-0.8, P + 0.45, -0.03), Vector3(0.8, P + 0.55, 0.03), rail)
	gg.slab(Vector3(-0.8, P + 0.95, -0.03), Vector3(0.8, P + 1.05, 0.03), rail)
	for x: float in [-0.8, -0.27, 0.27, 0.8]:
		gg.slab(Vector3(x - 0.03, P, -0.03), Vector3(x + 0.03, P + 1.05, 0.03), rail)
	gate_mesh = MeshInstance3D.new()
	gate_mesh.name = "BowGate"
	gate_mesh.mesh = gg.one_mesh()
	gate_mesh.material_override = CityGeo.city_mat()
	gate_mesh.position = Vector3(0, 0, -L * 0.5 + 0.25)
	add_child(gate_mesh)
	# solids: the deck, the rails (to her, and high above for the camera to pass), the cabin
	body = StaticBody3D.new()
	body.collision_layer = Mk.L_WORLD
	body.collision_mask = 0
	add_child(body)
	_cs(Vector3(BEAM, 0.5, L), Vector3(0, P - 0.25, 0), Mk.L_WORLD)
	for sx: float in [-1.0, 1.0]:
		_cs(Vector3(0.3, 1.4, L - 1.6), Vector3(sx * (BEAM * 0.5 - 0.05), P + 0.7, 0.8), Mk.L_WORLD)
		_cs(Vector3(0.3, 3.0, L - 1.6), Vector3(sx * (BEAM * 0.5 - 0.05), P + 2.9, 0.8), Mk.L_CAM_SKIP)
		var bow_side := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = Vector3(0.3, 4.4, 2.2)
		bow_side.shape = bs
		bow_side.transform = Transform3D(Basis.from_euler(Vector3(0, -sx * 0.86, 0)), Vector3(sx * 1.5, P + 2.2, -L * 0.5 + 0.95))
		body.add_child(bow_side)
	_cs(Vector3(BEAM, 1.4, 0.3), Vector3(0, P + 0.7, L * 0.5 - 0.1), Mk.L_WORLD)
	_cs(Vector3(BEAM, 3.0, 0.3), Vector3(0, P + 2.9, L * 0.5 - 0.1), Mk.L_CAM_SKIP)
	_cs(Vector3(3.2, 2.2, 3.6), Vector3(0, P + 1.1, 2.6), Mk.L_WORLD)
	gate_cs = _cs(Vector3(1.8, 4.4, 0.3), Vector3(0, P + 2.2, -L * 0.5 + 0.25), Mk.L_WORLD)
	# the gangway: a plate from the bow to the shore (only while she lies at a berth)
	var ang := atan2(RISE, RAMP)
	var rlen := sqrt(RISE * RISE + RAMP * RAMP) + 0.3
	var rot := Basis.from_euler(Vector3(-ang, 0, 0))
	var mid := Vector3(0, P - RISE * 0.5 - 0.06, -L * 0.5 - RAMP * 0.5 + 0.1)
	plank_cs = _cs(Vector3(1.6, 0.12, rlen), mid, Mk.L_WORLD)
	plank_cs.basis = rot
	var pg := CityGeo.new()
	pg.begin("plank")
	pg.box(Vector3(1.6, 0.1, rlen), mid + rot * Vector3(0, 0.0, 0), Color(0.55, 0.42, 0.3), rot)
	for k in 9:
		pg.box(Vector3(1.6, 0.03, 0.06), mid + rot * Vector3(0, 0.06, -rlen * 0.5 + 0.2 + k * (rlen - 0.4) / 8.0), Color(0.4, 0.3, 0.22), rot)
	for sx: float in [-0.8, 0.8]:
		pg.box(Vector3(0.05, 0.05, rlen), mid + rot * Vector3(sx, 0.75, 0), Color(0.95, 0.95, 0.92), rot)
		for k in 3:
			pg.box(Vector3(0.05, 0.75, 0.05), mid + rot * Vector3(sx, 0.38, -rlen * 0.4 + k * rlen * 0.4), Color(0.95, 0.95, 0.92), rot)
	plank = MeshInstance3D.new()
	plank.name = "Gangway"
	plank.mesh = pg.one_mesh()
	plank.material_override = CityGeo.city_mat()
	add_child(plank)
	# the horn's puff of steam (shown a moment when it sounds)
	puff = MeshInstance3D.new()
	var sm := TorusMesh.new()
	sm.inner_radius = 0.22
	sm.outer_radius = 0.42
	sm.rings = 16
	sm.ring_segments = 6
	puff.mesh = sm
	var pm := StandardMaterial3D.new()
	pm.albedo_color = Color(1, 1, 1, 0.8)
	pm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	pm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	puff.material_override = pm
	puff.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	puff.visible = false
	add_child(puff)

func _cs(size: Vector3, pos: Vector3, layer: int) -> CollisionShape3D:
	var b := body
	if layer != Mk.L_WORLD:
		if not has_node("SolidSkip"):
			var sb := StaticBody3D.new()
			sb.name = "SolidSkip"
			sb.collision_layer = layer
			sb.collision_mask = 0
			add_child(sb)
		b = get_node("SolidSkip")
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = size
	cs.shape = bs
	cs.position = pos
	b.add_child(cs)
	return cs

## The berths' gates: a swing barrier across the quay's berth and the stage's end, shut while the
## boat is not there (she never walks off the edge into the water).
func _berths() -> void:
	for which: String in ["q", "i"]:
		var sb := StaticBody3D.new()
		sb.name = "Berth_" + which
		sb.collision_layer = Mk.L_WORLD
		sb.collision_mask = 0
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		var g := CityGeo.new()
		g.begin("berth")
		var x := CityStreet.X1 - 0.3 if which == "q" else CityIsland.STAGE.position.x + 0.15
		var z0 := CityStreet.BERTH.x if which == "q" else CityIsland.STAGE.position.y
		var z1 := CityStreet.BERTH.y if which == "q" else CityIsland.STAGE.end.y
		bs.size = Vector3(0.4, 4.4, z1 - z0)
		cs.shape = bs
		cs.position = Vector3(x, P + 2.2, (z0 + z1) * 0.5)
		sb.add_child(cs)
		g.slab(Vector3(x - 0.04, P + 0.95, z0), Vector3(x + 0.04, P + 1.1, z1), Color(0.9, 0.2, 0.18))
		g.slab(Vector3(x - 0.04, P + 0.45, z0), Vector3(x + 0.04, P + 0.55, z1), Color(0.97, 0.96, 0.95))
		for zz in [z0 + 0.1, (z0 + z1) * 0.5, z1 - 0.1]:
			g.slab(Vector3(x - 0.05, P, zz - 0.05), Vector3(x + 0.05, P + 1.1, zz + 0.05), Color(0.9, 0.2, 0.18))
		var mi := MeshInstance3D.new()
		mi.mesh = g.one_mesh()
		mi.material_override = CityGeo.city_mat()
		main.add_child(sb)
		main.add_child(mi)
		if which == "q":
			berth_q = sb
			berth_q_mesh = mi
		else:
			berth_i = sb
			berth_i_mesh = mi

func _gate(open: bool) -> void:
	gate_cs.disabled = open
	plank_cs.disabled = not open
	plank.visible = open
	gate_mesh.rotation.y = -PI * 0.5 if open else 0.0
	gate_mesh.position.x = -0.8 if open else 0.0
	gate_mesh.position.z = -L * 0.5 + 0.25 + (0.8 if open else 0.0)
	var at_q := state == "docked" and side == "quay"
	var at_i := state == "docked" and side == "isle"
	(berth_q.get_child(0) as CollisionShape3D).disabled = at_q and open
	berth_q_mesh.visible = not (at_q and open)
	(berth_i.get_child(0) as CollisionShape3D).disabled = at_i and open
	berth_i_mesh.visible = not (at_i and open)

# ---------------------------------------------------------------- where she is
## Is a point on the deck (in the boat's own frame, inside the rails)?
func on_deck(p: Vector3) -> bool:
	var l := global_transform.affine_inverse() * p
	return absf(l.x) < BEAM * 0.5 and l.z > -L * 0.5 - 0.1 and l.z < L * 0.5 and l.y > P - 0.6 and l.y < P + 2.5

func aboard(p: Vector3) -> bool:
	var l := global_transform.affine_inverse() * p
	return on_deck(p) and l.z > -L * 0.5 + 1.2

# ---------------------------------------------------------------- every physics frame, before the dog moves
var _greeted := false
var _greet_t := -1.0
var greets := 0
func tick(dt: float) -> void:
	var dog: Node3D = main.dog
	var before := global_transform
	horn_cd = maxf(0.0, horn_cd - dt)
	# the boat says hello when she first comes near it at a berth: a toot, a ring of steam, the skipper waves
	var near_boat := dog.global_position.distance_to(global_position) < 20.0
	if state == "docked" and near_boat and not _greeted:
		_greeted = true
		_greet_t = 0.8
	elif not near_boat and dog.global_position.distance_to(global_position) > 28.0:
		_greeted = false
	if _greet_t >= 0.0:
		_greet_t -= dt
		if _greet_t < 0.0:
			greets += 1
			horn()
	match state:
		"docked":
			var on: bool = aboard(dog.global_position) and not main.rescuing
			aboard_t = aboard_t + dt if on else 0.0
			var her_side: String = main.shore_of(dog.global_position)
			if on and aboard_t > WAIT_ABOARD:
				_depart(true)
			elif her_side != "" and her_side != side and not on and not main.rescuing:
				# she is ashore on the other side and the boat is not with her: it goes for her
				t_ashore_without += dt
				if t_ashore_without > 3.0:
					_depart(false)
			else:
				t_ashore_without = 0.0
		"backing":
			cross_frames += 1
			k += 1.6 * dt * _ease_in(k / BACK)
			var p0 := DOCK_QUAY if from_side == "quay" else DOCK_ISLE
			var dir := Vector3(1, 0, 0) if from_side == "quay" else Vector3(-1, 0, 0)
			_place(p0 + dir * minf(k, BACK), YAW_QUAY if from_side == "quay" else YAW_ISLE)
			if k >= BACK:
				state = "turning"
				k = 0.0
		"turning":
			cross_frames += 1
			k += dt * PI / 5.0
			var p1 := (DOCK_QUAY + Vector3(BACK, 0, 0)) if from_side == "quay" else (DOCK_ISLE - Vector3(BACK, 0, 0))
			var y0 := YAW_QUAY if from_side == "quay" else YAW_ISLE
			var u := clampf(k / PI, 0.0, 1.0)
			_place(p1, y0 + PI * (u * u * (3.0 - 2.0 * u)))
			if u >= 1.0:
				state = "sailing"
				k = 0.0
				v = 0.0
		"sailing":
			cross_frames += 1
			var a := (DOCK_QUAY + Vector3(BACK, 0, 0)) if from_side == "quay" else (DOCK_ISLE - Vector3(BACK, 0, 0))
			var b := DOCK_ISLE if from_side == "quay" else DOCK_QUAY
			var D := a.distance_to(b)
			var rem := D - k
			var ready: bool = main.ferry_ahead_ready(side) if carrying else true
			var short := 0.0 if ready else 12.0
			var vmax := minf(CRUISE, sqrt(2.0 * ACC * maxf(rem - short, 0.0)) + 0.15)
			if not ready and rem < 16.0:
				held_frames += 1
			v = minf(v + ACC * dt, vmax)
			if not ready and rem <= short + 0.2:
				v = 0.0
			k = minf(k + v * dt, D)
			var dirv := (b - a).normalized()
			var yaw := YAW_ISLE if side == "isle" else YAW_QUAY
			_place(a + dirv * k, yaw)
			if carrying:
				main.ferry_progress(k / D, a.distance_to(global_position), rem)
			if rem - v * dt <= 0.001 and k >= D - 0.001:
				_arrive()
	# carry her with the deck: the boat's move, applied to her (and her heading turned with it)
	var after := global_transform
	if state != "docked" and on_deck_at(before, dog.global_position) and not main.rescuing:
		var np := after * (before.affine_inverse() * dog.global_position)
		var dyaw := after.basis.get_euler().y - before.basis.get_euler().y
		dog.global_position = np
		dog.heading = wrapf(dog.heading + dyaw, -PI, PI)
		dog.rotation.y = dog.heading
		if main.cam:
			main.cam.cam_yaw += dyaw
	# the horn's puff
	if puff_t >= 0.0:
		puff_t += dt
		puff.visible = true
		# a ring of steam rising from the funnel's top, widening and thinning as it goes
		puff.position = Vector3(0.0, P + 4.0 + puff_t * 1.8, 3.55 - puff_t * 0.5)
		puff.scale = Vector3(1.0 + puff_t * 2.2, 0.8 + puff_t * 0.6, 1.0 + puff_t * 2.2)
		(puff.material_override as StandardMaterial3D).albedo_color.a = clampf(0.85 - puff_t * 0.7, 0.0, 1.0)
		if puff_t > 1.2:
			puff_t = -1.0
			puff.visible = false
	# the never-stranded clock (rule): she is ashore and the boat is not docked at her side
	var hs: String = main.shore_of(dog.global_position)
	if hs != "" and not (state == "docked" and side == hs) and not carrying:
		t_ashore_without_rule += dt
		worst_ashore_without = maxf(worst_ashore_without, t_ashore_without_rule)
	else:
		t_ashore_without_rule = 0.0

var t_ashore_without_rule := 0.0

func on_deck_at(xf: Transform3D, p: Vector3) -> bool:
	var l := xf.affine_inverse() * p
	return absf(l.x) < BEAM * 0.5 + 0.2 and l.z > -L * 0.5 - 0.3 and l.z < L * 0.5 + 0.2 and l.y > P - 0.8 and l.y < P + 3.0

static func _ease_in(u: float) -> float:
	return clampf(0.25 + u * 2.0, 0.25, 1.0) * clampf((1.0 - u) * 3.0 + 0.2, 0.2, 1.0)

func _depart(with_her: bool) -> void:
	from_side = side
	side = "isle" if side == "quay" else "quay"
	carrying = with_her
	state = "backing"
	k = 0.0
	cross_frames = 0
	t_ashore_without = 0.0
	_gate(false)
	horn()
	if with_her:
		main.ferry_departed(side)
	else:
		empty_runs += 1

func _arrive() -> void:
	state = "docked"
	_place(DOCK_ISLE if side == "isle" else DOCK_QUAY, YAW_ISLE if side == "isle" else YAW_QUAY)
	_gate(true)
	aboard_t = 0.0
	if carrying:
		crossings += 1
		main.ferry_arrived(side)
	carrying = false

func horn() -> void:
	if horn_cd > 0.0:
		return
	horn_cd = 2.5
	puff_t = 0.0
	if skipper:
		skipper.act("wave")
	if main.sfx and main.sfx.has_method("play"):
		main.sfx.play("ferry_horn")      # asked of the SOUND lane by this name; until it exists the ring of steam says it

## A bark near the boat gets an answer from the horn.
func on_bark(p: Vector3) -> void:
	if p.distance_to(global_position) < 20.0:
		get_tree().create_timer(0.45).timeout.connect(horn)

func sailing() -> bool:
	return state != "docked"
