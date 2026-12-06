extends Node3D
## sparrows.gd: a few sparrows on the washing line, the "world answers back"
## beat. One MultiMesh (ONE draw for the flock, ~230 triangles a bird); wing
## flap and tail flick are done in set/sparrow.gdshader from INSTANCE_CUSTOM.
##
## Perched: they hop-turn now and then, peck-bob, flick the tail, and fluff a
## little when a gust from the shared wind passes.
## startle(from): each bird lifts off after a 0 to 0.3 s delay (nearest
## first), climbs away from the noise, circles the yard once (flap bursts and
## short glides, banking into the turn), comes back, flares and lands on its
## own perch, folds its wings and settles.
##
## API
##   var s := Sparrows.new(); add_child(s); s.setup(perches, wind)
##   s.startle(world_pos)     s.update(delta)     s.alive = false (frozen perched)

const Wind := preload("res://kit/wind.gd")

const FLAP_HZ := 9.0        # cartoon rate: real sparrows flap faster than 30 fps can show
const CIRCLE_SPEED := 2.3   # metres per second
const BIRD_SCALE := 1.15

var alive := true
var circle_center := Vector3(0.25, 2.45, -2.0)
var circle_radius := 0.95
var tris := 0

var _mm: MultiMesh
var _wind: Wind
var _birds: Array[Dictionary] = []
var _rng := RandomNumberGenerator.new()
var _t := 0.0


func setup(perches: Array[Vector3], wind: Wind) -> void:
	_wind = wind
	_rng.seed = 77
	var mesh := _build_mesh()
	_mm = MultiMesh.new()
	_mm.transform_format = MultiMesh.TRANSFORM_3D
	_mm.use_custom_data = true
	_mm.mesh = mesh
	_mm.instance_count = perches.size()
	var mmi := MultiMeshInstance3D.new()
	mmi.name = "Flock"
	mmi.multimesh = _mm
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://set/sparrow.gdshader")
	mmi.material_override = mat
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mmi)
	tris = mesh.surface_get_array_index_len(0) / 3 * perches.size()
	for i in perches.size():
		var face := 0.0 if _rng.randf() < 0.5 else PI
		_birds.append({
			"perch": perches[i], "yaw": face + _rng.randf_range(-0.3, 0.3), "x": 0.0,
			"mode": 0, "delay": -1.0, "fly_t": 0.0, "pts": [], "times": [],
			"hop_in": _rng.randf_range(0.6, 3.0), "hop_t": -1.0, "hop_from": 0.0, "hop_to": 0.0,
			"hop_x0": 0.0, "hop_x1": 0.0, "peck_in": _rng.randf_range(0.5, 2.0), "peck_t": -1.0,
			"tail": 0.0, "settle": 0.0, "flap_phase": _rng.randf() * TAU, "fold": 0.0,
			"prev_pos": perches[i], "bank": 0.0, "seed": i * 13 + 5,
		})
	_write_all()


func count() -> int:
	return _birds.size()


func startle(from: Vector3) -> void:
	if not alive:
		return
	# Nearest bird goes first; the rest follow within 0.3 s.
	var order: Array = range(_birds.size())
	order.sort_custom(func(a: int, b: int) -> bool:
		return (_birds[a]["perch"] as Vector3).distance_to(from) < (_birds[b]["perch"] as Vector3).distance_to(from))
	var n := order.size()
	for k in n:
		var b: Dictionary = _birds[order[k]]
		if int(b["mode"]) != 0:
			continue
		var d := 0.3 * float(k) / maxf(1.0, float(n - 1))
		b["delay"] = clampf(d + _rng.randf_range(-0.03, 0.03), 0.0, 0.3)
		_plan_flight(b, from, k)


func _plan_flight(b: Dictionary, from: Vector3, k: int) -> void:
	var perch: Vector3 = b["perch"]
	var away := perch - from
	away.y = 0.0
	away = away.normalized() if away.length() > 0.01 else Vector3.BACK
	var c := circle_center + Vector3(_rng.randf_range(-0.15, 0.15), _rng.randf_range(-0.12, 0.2), _rng.randf_range(-0.15, 0.15))
	var r := circle_radius + 0.12 * float(k % 3) - 0.1
	var pts: Array[Vector3] = [perch]
	var times: Array[float] = [0.0]
	var t := 0.0
	# Burst up and away.
	var p1 := perch + away * 0.22 + Vector3(_rng.randf_range(-0.12, 0.12), 0.42, 0.0)
	t += 0.36
	pts.append(p1)
	times.append(t)
	# Round the yard once, counter-clockwise seen from above, at slightly different heights.
	var a0 := atan2(p1.z - c.z, p1.x - c.x) + 0.5
	var steps := 7
	var turn := TAU * _rng.randf_range(0.95, 1.08)
	var prev := p1
	for i in steps + 1:
		var a := a0 + turn * float(i) / float(steps)
		var q := c + Vector3(cos(a) * r, 0.12 * sin(a * 2.0 + float(k)), sin(a) * r)
		t += prev.distance_to(q) / CIRCLE_SPEED
		pts.append(q)
		times.append(t)
		prev = q
	# Come back in over the line, slow down, drop onto the perch.
	var app := perch + away * 0.35 + Vector3(_rng.randf_range(-0.2, 0.2), 0.3, 0.0)
	t += prev.distance_to(app) / (CIRCLE_SPEED * 0.75)
	pts.append(app)
	times.append(t)
	var hover := perch + Vector3(0.0, 0.07, 0.0) + away * 0.05
	t += 0.3
	pts.append(hover)
	times.append(t)
	t += 0.2
	pts.append(perch)
	times.append(t)
	b["pts"] = pts
	b["times"] = times
	b["fly_t"] = 0.0
	b["mode"] = 1


## Cubic Hermite through timed points, tangents from neighbours (zero at the ends).
static func _sample(pts: Array, times: Array, t: float) -> Vector3:
	var n := pts.size()
	if t <= float(times[0]):
		return pts[0]
	if t >= float(times[n - 1]):
		return pts[n - 1]
	var k := 0
	while k < n - 2 and t > float(times[k + 1]):
		k += 1
	var t0: float = times[k]
	var t1: float = times[k + 1]
	var dt := t1 - t0
	var u := (t - t0) / dt
	var m0 := Vector3.ZERO
	var m1 := Vector3.ZERO
	if k > 0:
		m0 = ((pts[k + 1] as Vector3) - (pts[k - 1] as Vector3)) / (float(times[k + 1]) - float(times[k - 1]))
	if k + 2 < n:
		m1 = ((pts[k + 2] as Vector3) - (pts[k] as Vector3)) / (float(times[k + 2]) - float(times[k]))
	var u2 := u * u
	var u3 := u2 * u
	return (pts[k] as Vector3) * (2.0 * u3 - 3.0 * u2 + 1.0) + m0 * dt * (u3 - 2.0 * u2 + u) \
		+ (pts[k + 1] as Vector3) * (-2.0 * u3 + 3.0 * u2) + m1 * dt * (u3 - u2)


func update(dt: float) -> void:
	if _mm == null:
		return
	if not alive:
		_write_all()
		return
	_t += dt
	for i in _birds.size():
		var b: Dictionary = _birds[i]
		if int(b["mode"]) == 1:
			_update_flying(b, dt)
		else:
			_update_perched(b, dt)
	_write_all()


func _update_perched(b: Dictionary, dt: float) -> void:
	b["settle"] = maxf(0.0, float(b["settle"]) - dt)
	b["fold"] = move_toward(float(b["fold"]), 0.0, dt / 0.16)
	b["tail"] = lerpf(float(b["tail"]), 0.0, 1.0 - exp(-dt * 9.0))
	# Hop-turn.
	if float(b["hop_t"]) < 0.0:
		b["hop_in"] = float(b["hop_in"]) - dt
		if float(b["hop_in"]) <= 0.0:
			b["hop_t"] = 0.0
			b["hop_from"] = b["yaw"]
			var flip := PI if _rng.randf() < 0.6 else _rng.randf_range(-0.6, 0.6)
			b["hop_to"] = float(b["yaw"]) + flip
			b["hop_x0"] = b["x"]
			b["hop_x1"] = clampf(float(b["x"]) + _rng.randf_range(-0.04, 0.04), -0.05, 0.05)
			b["hop_in"] = _rng.randf_range(1.5, 4.5)
			b["tail"] = 0.6
	else:
		b["hop_t"] = float(b["hop_t"]) + dt / 0.2
		var h := clampf(float(b["hop_t"]), 0.0, 1.0)
		b["yaw"] = lerp_angle(float(b["hop_from"]), float(b["hop_to"]), smoothstep(0.0, 1.0, h))
		b["x"] = lerpf(float(b["hop_x0"]), float(b["hop_x1"]), h)
		if h >= 1.0:
			b["hop_t"] = -1.0
	# Peck-bob.
	if float(b["peck_t"]) < 0.0:
		b["peck_in"] = float(b["peck_in"]) - dt
		if float(b["peck_in"]) <= 0.0:
			b["peck_t"] = 0.0
			b["peck_in"] = _rng.randf_range(0.8, 3.0)
	else:
		b["peck_t"] = float(b["peck_t"]) + dt / 0.28
		if float(b["peck_t"]) >= 1.0:
			b["peck_t"] = -1.0


func _update_flying(b: Dictionary, dt: float) -> void:
	if float(b["delay"]) > 0.0:
		b["delay"] = float(b["delay"]) - dt
		# A crouch just before the jump.
		b["settle"] = 0.17
		return
	b["fly_t"] = float(b["fly_t"]) + dt
	var times: Array = b["times"]
	if float(b["fly_t"]) >= float(times[times.size() - 1]):
		b["mode"] = 0
		b["settle"] = 0.35
		b["fold"] = 1.0
		b["tail"] = 0.7
		b["x"] = 0.0
		b["prev_pos"] = b["perch"]
		return
	b["flap_phase"] = float(b["flap_phase"]) + dt * TAU * FLAP_HZ


## Builds the instance transform and custom data for one bird.
func _bird_state(b: Dictionary) -> Array:
	var perch: Vector3 = b["perch"]
	var custom := Color(0.0, 0.0, float(b["tail"]), 0.0)
	var pos := perch
	var yaw := float(b["yaw"])
	var pitch := 0.0
	var roll := 0.0
	if int(b["mode"]) == 1 and float(b["delay"]) <= 0.0:
		var pts: Array = b["pts"]
		var times: Array = b["times"]
		var ft := float(b["fly_t"])
		var total := float(times[times.size() - 1])
		pos = _sample(pts, times, ft)
		var ahead := _sample(pts, times, ft + 0.05)
		var vel := (ahead - pos) / 0.05
		var hv := Vector2(vel.x, vel.z)
		if hv.length() > 0.3:
			var vyaw := atan2(-vel.x, -vel.z)
			# Just after take-off and in the last moment of landing the body
			# still faces its perch heading.
			var k := smoothstep(0.0, 0.18, ft) * (1.0 - smoothstep(total - 0.25, total, ft))
			yaw = lerp_angle(float(b["yaw"]), vyaw, k)
			var behind := _sample(pts, times, maxf(ft - 0.05, 0.0))
			var v0 := (pos - behind) / 0.05
			var turn_rate := wrapf(atan2(-vel.x, -vel.z) - atan2(-v0.x, -v0.z), -PI, PI) / 0.05
			b["bank"] = lerpf(float(b["bank"]), clampf(turn_rate * hv.length() * 0.12, -0.8, 0.8), 0.25)
			roll = float(b["bank"])
		pitch = clampf(atan2(vel.y, maxf(hv.length(), 0.01)) * 0.6, -0.6, 0.7)
		# Wings: hard flapping to climb, bursts and glides round the circle,
		# a flare (spread, pitched up, quick beats) to land.
		var ph := float(b["flap_phase"])
		var amp := 1.0
		var spread := 1.0
		var land := smoothstep(total - 0.45, total - 0.1, ft)
		if ft > 0.6 and land <= 0.0:
			var cyc := fposmod(ft * 1.6 + float(b["seed"]) * 0.37, 1.0)
			if cyc > 0.62:
				# A bound: wings tucked for a moment (sparrows do this).
				spread = 0.25
				amp = 0.0
		pitch = lerpf(pitch, 0.75, land)
		custom.r = 0.2 + amp * 0.95 * sin(ph)
		custom.g = spread
		custom.b = 0.3 * land + 0.25
	else:
		# Perched: hop arc, peck-bob, settle dip, fluff in a gust.
		pos = perch + Vector3(float(b["x"]), 0.0, 0.0)
		if float(b["hop_t"]) >= 0.0:
			var h := clampf(float(b["hop_t"]), 0.0, 1.0)
			pos.y += 0.035 * sin(PI * h)
			custom.g = 0.35 * sin(PI * h)
			custom.r = 0.6
		if float(b["peck_t"]) >= 0.0:
			pitch -= 0.35 * sin(PI * clampf(float(b["peck_t"]), 0.0, 1.0))
		var st := float(b["settle"])
		pos.y -= 0.012 * sin(PI * clampf(st / 0.35, 0.0, 1.0))
		if float(b["fold"]) > 0.0:
			custom.g = maxf(custom.g, float(b["fold"]))
			custom.r = 0.9 * float(b["fold"])
		if _wind != null:
			var g := _wind.gust_at(perch)
			roll += 0.12 * g * sin(_t * 9.0 + float(b["seed"]))
			custom.g = maxf(custom.g, 0.12 * g)
	var basis := Basis(Vector3.UP, yaw) * Basis(Vector3.RIGHT, pitch) * Basis(Vector3.BACK, roll)
	return [Transform3D(basis.scaled(Vector3.ONE * BIRD_SCALE), pos), custom]


func _write_all() -> void:
	for i in _birds.size():
		var st := _bird_state(_birds[i])
		_mm.set_instance_transform(i, st[0])
		_mm.set_instance_custom_data(i, st[1])


# ------------------------------------------------------------------- mesh ---

func _build_mesh() -> ArrayMesh:
	var v := PackedVector3Array()
	var n := PackedVector3Array()
	var c := PackedColorArray()
	var uv := PackedVector2Array()
	var idx := PackedInt32Array()
	var brown := Color(0.55, 0.38, 0.24)
	var dark := Color(0.3, 0.21, 0.15)
	var pale := Color(0.86, 0.8, 0.7)
	var grey := Color(0.6, 0.58, 0.58)
	var add_sphere := func(size: Vector3, at: Vector3, col: Color, seg: Vector2i) -> void:
		var s := SphereMesh.new()
		s.radius = 0.5
		s.height = 1.0
		s.radial_segments = seg.x
		s.rings = seg.y
		var a := s.get_mesh_arrays()
		var pv: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		var pn: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
		var pi: PackedInt32Array = a[Mesh.ARRAY_INDEX]
		var first := v.size()
		for k in pv.size():
			v.append(pv[k] * size + at)
			n.append((pn[k] / size).normalized())
			c.append(col)
			uv.append(Vector2.ZERO)
		for k in pi.size():
			idx.append(first + pi[k])
	# Body, belly, head with a grey cap, cheeks, beak, eyes.
	add_sphere.call(Vector3(0.05, 0.05, 0.085), Vector3(0, 0.045, 0.0), brown, Vector2i(10, 5))
	add_sphere.call(Vector3(0.042, 0.036, 0.06), Vector3(0, 0.033, -0.012), pale, Vector2i(8, 4))
	add_sphere.call(Vector3(0.04, 0.038, 0.04), Vector3(0, 0.074, -0.04), brown, Vector2i(8, 4))
	add_sphere.call(Vector3(0.032, 0.016, 0.03), Vector3(0, 0.091, -0.039), grey, Vector2i(6, 3))
	add_sphere.call(Vector3(0.03, 0.022, 0.024), Vector3(0, 0.064, -0.05), pale, Vector2i(6, 3))
	add_sphere.call(Vector3(0.012, 0.011, 0.02), Vector3(0, 0.07, -0.064), Color(0.25, 0.2, 0.16), Vector2i(5, 2))
	for s in [-1.0, 1.0]:
		add_sphere.call(Vector3(0.008, 0.008, 0.006), Vector3(0.017 * s, 0.078, -0.052), Color(0.03, 0.03, 0.03), Vector2i(5, 2))
	# Tail: a flat fan behind the body (UV.x = 2 so the shader can flick it).
	var tail_pts := [Vector3(-0.012, 0.045, 0.03), Vector3(0.012, 0.045, 0.03), Vector3(0.02, 0.04, 0.095), Vector3(-0.02, 0.04, 0.095)]
	var tf := v.size()
	for p in tail_pts:
		v.append(p)
		n.append(Vector3.UP)
		c.append(dark)
		uv.append(Vector2(2.0, 0.0))
	idx.append_array(PackedInt32Array([tf, tf + 1, tf + 2, tf, tf + 2, tf + 3]))
	# Wings: flat 5-point shapes laid out open; the shader folds and flaps them.
	# (outward distance from the hinge, z)
	var wing := [Vector2(0.0, -0.02), Vector2(0.0, 0.035), Vector2(0.045, 0.045), Vector2(0.085, 0.022), Vector2(0.07, -0.012)]
	for s in [-1.0, 1.0]:
		var wf := v.size()
		for k in wing.size():
			var w: Vector2 = wing[k]
			v.append(Vector3(s * (0.017 + w.x), 0.056, w.y))
			n.append(Vector3.UP)
			c.append(dark.lerp(brown, 0.5) if k < 2 else dark)
			uv.append(Vector2(s, w.x))
		idx.append_array(PackedInt32Array([wf, wf + 1, wf + 2, wf, wf + 2, wf + 3, wf, wf + 3, wf + 4]))
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = v
	arrays[Mesh.ARRAY_NORMAL] = n
	arrays[Mesh.ARRAY_COLOR] = c
	arrays[Mesh.ARRAY_TEX_UV] = uv
	arrays[Mesh.ARRAY_INDEX] = idx
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return m
