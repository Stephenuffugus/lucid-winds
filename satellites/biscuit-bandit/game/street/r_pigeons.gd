extends StreetReactor
## 4. Pigeons by the bench (the person there feeds them). A run past them or a
## bark sends them up to the roofs, the tree and the lamps; they come back.

const N := 6
const MAX := 16                  # set_count(n) may ask for up to this many
var centre := Vector3.ZERO
var birds: Array = []            # each: {n: Node3D, wl, wr, state, t, from, to, dur, perch, peck}
var rng := RandomNumberGenerator.new()
var perches: Array[Vector3] = []
var scatters := 0
var gull := false                # the harbour's gulls: white, bigger, the same flock rules
var stamp_id := "pigeons"
var origin := Vector3.ZERO       # the flock's MultiMeshes sit here (instance transforms are relative)
var spare: Array = []            # birds sent away by set_count (not drawn, not ticked)
var _more_rng := RandomNumberGenerator.new()   # dice for birds made by set_count (the first N roll as they always did)

## Town: perches (world points: roofs, a bandstand, masts) and "gull" for the harbour.
func config(perch_pts: Array, kind := "pigeon") -> void:
	for p in perch_pts:
		perches.append(p)
	gull = kind == "gull"
	if gull:
		stamp_id = "gulls"

func build() -> void:
	rng.seed = 5 if not placed else seed
	if placed:
		centre = at
		origin = at
		_build_flock()
		return
	centre = Vector3(StreetWorld.PATH_X + 0.1, StreetWorld.PAV, 11.0)
	perches = [Vector3(-11.4, 5.2, 13.6), Vector3(-12.2, 4.9, 14.4), Vector3(-20, 4.4, 6.1), Vector3(-4, 4.4, 6.1),
		Vector3(-17.2, 6.3, -12.2), Vector3(-24.7, 6.3, -12.2), Vector3(-15.4, StreetWorld.PAV + 0.7, 6.6) + Vector3(-3, 0, 0),
		Vector3(-10.0, 6.3, -12.2), Vector3(-20, 4.4, -6.1)]
	_build_flock()

func _build_flock() -> void:
	# the flock is drawn as two MultiMeshes (bodies, wings): 2 draw calls for all
	var grey := Color(0.5, 0.52, 0.58) if not gull else Color(0.95, 0.95, 0.93)
	var wing_col := grey.darkened(0.15) if not gull else Color(0.6, 0.64, 0.7)
	var bm := StreetGeo.baked(func(g: StreetGeo): _pigeon_body(g, grey))
	var wm := StreetGeo.baked(func(g: StreetGeo):
		g.box(Vector3(0.34, 0.012, 0.13), Vector3(0, 0, 0.02), wing_col, false)
		if gull:
			g.box(Vector3(0.36, 0.013, 0.05), Vector3(0, 0.001, 0.08), Color(0.15, 0.15, 0.17), false))
	mm_body = _mm(bm.mesh)
	mm_wing = _mm(wm.mesh)
	bm.free()
	wm.free()
	for i in N:
		var n := Node3D.new()
		add_child(n)
		var wing := Node3D.new()
		wing.position = Vector3(0, 0.15, 0.0)
		n.add_child(wing)
		var wings := [wing, wing]
		var p := _ground_spot()
		n.global_position = p
		n.rotation.y = rng.randf() * TAU
		if gull:
			n.scale = Vector3.ONE * 1.6
		birds.append({"n": n, "wl": wings[0], "wr": wings[1], "state": "ground", "t": rng.randf() * 3.0,
			"from": p, "to": p, "dur": 1.0, "peck": 0.0, "walk": Vector3.ZERO})

var mm_body: MultiMesh
var mm_wing: MultiMesh
func _mm(mesh: Mesh) -> MultiMesh:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = MAX
	mm.visible_instance_count = N
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.material_override = StreetGeo.shared_mat()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.top_level = true
	add_child(mi)
	mi.global_transform = Transform3D(Basis(), origin)
	mm.custom_aabb = AABB(Vector3(-40, -1, -25), Vector3(80, 12, 50)) if not placed else AABB(Vector3(-22, -1, -22), Vector3(44, 26, 44))
	return mm

func _pigeon_body(g: StreetGeo, grey: Color) -> void:
	g.sphere(0.1, Vector3(0, 0.12, 0), grey, Vector3(0.75, 0.75, 1.25), 8, 4)
	g.sphere(0.06, Vector3(0, 0.22, -0.1), grey.darkened(0.1), Vector3.ONE, 6, 3)
	g.sphere(0.045, Vector3(0, 0.17, -0.06), Color(0.35, 0.55, 0.5) if not gull else grey, Vector3(1.2, 1, 1), 6, 3)
	g.box(Vector3(0.03, 0.02, 0.05), Vector3(0, 0.21, -0.17), Color(0.85, 0.6, 0.4) if not gull else Color(0.98, 0.8, 0.2), false)
	g.box(Vector3(0.12, 0.02, 0.14), Vector3(0, 0.12, 0.16), grey.darkened(0.25), false)
	for sx in [-0.03, 0.03]:
		g.box(Vector3(0.015, 0.07, 0.015), Vector3(sx, 0.035, 0), Color(0.85, 0.45, 0.4), false)

func _draw_flock() -> void:
	var off := Transform3D(Basis(), -origin)
	for i in birds.size():
		var n: Node3D = birds[i]["n"]
		var w: Node3D = birds[i]["wl"]
		mm_body.set_instance_transform(i, off * n.global_transform)
		mm_wing.set_instance_transform(i, off * w.global_transform)

func _ground_spot() -> Vector3:
	var a := rng.randf() * TAU
	var r := rng.randf_range(0.4, 1.8)
	return centre + Vector3(cos(a) * r * 0.8, 0.005, sin(a) * r)

func on_bark(p: Vector3, radius: float) -> void:
	if p.distance_to(centre) < minf(radius, 9.0):
		_scatter(p)

func tick(dt: float) -> void:
	since += dt
	var near_run := false
	var on_ground := 0
	for b in birds:
		var n: Node3D = b["n"]
		if b["state"] == "ground":
			on_ground += 1
			if dog_dist(n.global_position) < 2.6 and dog.ground_speed > 1.8:
				near_run = true
	if near_run and on_ground > 0:
		_scatter(dog.global_position)
	for b in birds:
		_bird(b, dt)
	_draw_flock()

func _scatter(from: Vector3) -> void:
	var any := false
	for b in birds:
		if b["state"] != "ground":
			continue
		any = true
		var n: Node3D = b["n"]
		var away := n.global_position - from
		away.y = 0
		var best := perches[0]
		var bs := -1e9
		for pp in perches:
			var s := Vector3(pp.x - n.global_position.x, 0, pp.z - n.global_position.z).normalized().dot(away.normalized()) + rng.randf() * 0.8
			if s > bs:
				bs = s
				best = pp
		b["state"] = "fly"
		b["from"] = n.global_position
		b["to"] = best + Vector3(rng.randf_range(-0.6, 0.6), 0, rng.randf_range(-0.4, 0.4))
		b["dur"] = n.global_position.distance_to(b["to"]) / 5.0 + 0.3
		b["t"] = 0.0
	if any:
		scatters += 1
		street.sfx.play("flap")
		fire(stamp_id, centre, 4.0, "laugh")

func _bird(b: Dictionary, dt: float) -> void:
	var n: Node3D = b["n"]
	var wl: Node3D = b["wl"]
	var wr: Node3D = b["wr"]
	b["t"] += dt
	var t: float = b["t"]
	match b["state"]:
		"ground":
			# peck and potter about
			wl.scale = Vector3(0.45, 1, 1)
			var ph := fposmod(t, 2.4)
			n.rotation.x = 0.5 if ph < 0.25 else 0.0
			if ph > 1.2 and ph < 1.8:
				var f := Vector3(-sin(n.rotation.y), 0, -cos(n.rotation.y))
				n.global_position += f * 0.25 * dt
				if n.global_position.distance_to(centre) > 2.2:
					n.rotation.y += PI * 0.8
			if ph < dt:
				n.rotation.y += rng.randf_range(-1.2, 1.2)
		"fly", "back":
			var k := clampf(t / float(b["dur"]), 0.0, 1.0)
			var a: Vector3 = b["from"]
			var c: Vector3 = b["to"]
			var p := a.lerp(c, k)
			p.y += sin(k * PI) * 1.5 + (0.0 if b["state"] == "fly" else 0.0)
			var dir := (c - a)
			n.rotation.y = atan2(-dir.x, -dir.z)
			n.rotation.x = -0.25 if b["state"] == "fly" else 0.15
			n.global_position = p
			var fl := sin(t * 40.0)
			wl.scale = Vector3(0.55 + 0.45 * absf(fl), 1, 1)
			wl.position.y = 0.15 + fl * 0.04
			if k >= 1.0:
				b["state"] = "perch" if b["state"] == "fly" else "ground"
				b["t"] = 0.0
				b["dur"] = rng.randf_range(6.0, 11.0)
				n.rotation.x = 0.0
		"perch":
			wl.scale = Vector3(0.45, 1, 1)
			if t > float(b["dur"]) and dog_dist(centre) > 3.5:
				b["state"] = "back"
				b["from"] = n.global_position
				b["to"] = _ground_spot()
				b["dur"] = n.global_position.distance_to(b["to"]) / 4.0 + 0.4
				b["t"] = 0.0

## HOW MANY PIGEONS ARE OUT (the STORY lane asked, 5 Dec): 0 to MAX. Birds sent away are not drawn and do
## nothing; birds that come (back) land on the ground by the flock's centre. The first N are the flock as it
## always was. From outside: `town.reactors["home_pigeons"].set_count(3)` (the street's flock; "home_gpigeons"
## is the green's), or `town.home.set_pigeons("street", 3)`.
func set_count(n: int) -> void:
	n = clampi(n, 0, MAX)
	if mm_body == null:
		return
	while birds.size() > n:
		spare.append(birds.pop_back())
	while birds.size() < n:
		var b: Dictionary
		if not spare.is_empty():
			b = spare.pop_back()
		else:
			_more_rng.seed = 900 + birds.size() + spare.size()
			var nd := Node3D.new()
			add_child(nd)
			var wing := Node3D.new()
			wing.position = Vector3(0, 0.15, 0.0)
			nd.add_child(wing)
			if gull:
				nd.scale = Vector3.ONE * 1.6
			b = {"n": nd, "wl": wing, "wr": wing, "peck": 0.0, "walk": Vector3.ZERO}
		var a := _more_rng.randf() * TAU
		var r := _more_rng.randf_range(0.4, 1.8)
		var p := centre + Vector3(cos(a) * r * 0.8, 0.005, sin(a) * r)
		(b["n"] as Node3D).global_position = p
		(b["n"] as Node3D).rotation = Vector3(0, _more_rng.randf() * TAU, 0)
		b["state"] = "ground"
		b["t"] = _more_rng.randf() * 3.0
		b["from"] = p
		b["to"] = p
		b["dur"] = 1.0
		birds.append(b)
	mm_body.visible_instance_count = n
	mm_wing.visible_instance_count = n
	_draw_flock()

func poke() -> void:
	_scatter(centre + Vector3(1.5, 0, -1.5))

func counts() -> Dictionary:
	var c := {"ground": 0, "fly": 0, "perch": 0, "back": 0}
	for b in birds:
		c[b["state"]] += 1
	return c

func snapshot() -> Dictionary:
	var c := counts()
	c["scatters"] = scatters
	var top := 0.0
	for b in birds:
		top = maxf(top, (b["n"] as Node3D).global_position.y)
	c["highest"] = snappedf(top, 0.01)
	return c
