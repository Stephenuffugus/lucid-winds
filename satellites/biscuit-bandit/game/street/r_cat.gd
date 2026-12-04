extends StreetReactor
## 8. A cat on the low wall: come close or bark and it puffs up, hisses and
## runs off along the top of the wall, over the hedge. It strolls back later.

var spot := StreetWorld.CAT_SPOT
var cat: Node3D
var body: MeshInstance3D
var tail: Node3D
var state := "sit"               # sit, puff, run, away, back
var t := 0.0
var spooks := 0
const END_X := -28.3
const RUN := 4.5

func build() -> void:
	reset_after = 0.0
	cat = Node3D.new()
	add_child(cat)
	var fur := Color(0.22, 0.2, 0.2)
	var white := Color(0.95, 0.93, 0.88)
	body = StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.11, Vector3(0, 0.16, 0.02), fur, Vector3(0.8, 1.15, 1.25), 10, 5)
		g.sphere(0.075, Vector3(0, 0.32, -0.06), fur, Vector3.ONE, 10, 5)
		g.sphere(0.035, Vector3(0, 0.3, -0.12), white, Vector3(1.1, 0.8, 0.8), 6, 3)
		for sx in [-0.04, 0.04]:
			g.cyl(0.028, 0.06, Vector3(sx, 0.4, -0.05), fur, 0.003, 4)
			g.sphere(0.013, Vector3(sx * 0.8, 0.335, -0.125), Color(0.75, 0.85, 0.25), Vector3.ONE, 6, 3)
		for lx in [-0.05, 0.05]:
			g.cyl(0.022, 0.12, Vector3(lx, 0.06, -0.08), white, -1.0, 6)
			g.cyl(0.024, 0.12, Vector3(lx, 0.06, 0.1), fur, -1.0, 6))
	cat.add_child(body)
	tail = Node3D.new()
	tail.position = Vector3(0, 0.14, 0.15)
	cat.add_child(tail)
	var tm := Mk.capsule(tail, 0.02, 0.3, Vector3(0, 0.13, 0.04), fur)
	tm.rotation.x = 0.3
	_place_sit()

func _place_sit() -> void:
	cat.global_position = spot
	cat.rotation = Vector3(0, PI * 0.5 + 0.4, 0)   # sits looking along the wall and out at the street
	cat.scale = Vector3.ONE
	cat.visible = true
	state = "sit"
	t = 0.0

func on_bark(p: Vector3, radius: float) -> void:
	if state == "sit" and p.distance_to(cat.global_position) < minf(radius, 7.0):
		_spook()

func tick(dt: float) -> void:
	t += dt
	since += dt
	match state:
		"sit":
			tail.rotation.z = sin(t * 1.6) * 0.5
			var close := dog_dist(cat.global_position) < 2.3 and not dog.sitting
			var on_wall := dog.global_position.y > spot.y - 0.1 and dog_dist(cat.global_position) < 4.0
			if close or on_wall:
				_spook()
		"puff":
			var k := minf(1.0, t / 0.2)
			cat.scale = Vector3(1.0 + 0.25 * k, 1.0 + 0.35 * k, 1.0 + 0.1 * k)
			tail.rotation.x = -0.9 * k
			if t > 0.6:
				state = "run"
				t = 0.0
				cat.rotation.y = PI * 0.5      # facing -x along the wall
		"run":
			cat.scale = cat.scale.lerp(Vector3.ONE, minf(1.0, dt * 5.0))
			var bob := absf(sin(t * 16.0)) * 0.06
			cat.global_position = Vector3(cat.global_position.x - RUN * dt, spot.y + bob, spot.z)
			if cat.global_position.x < END_X:
				# a leap over the hedge and gone
				state = "away"
				t = 0.0
				cat.visible = false
		"away":
			if t > 22.0 and dog_dist(spot) > 5.0:
				state = "back"
				t = 0.0
				cat.visible = true
				cat.global_position = Vector3(END_X, spot.y, spot.z)
				cat.rotation.y = -PI * 0.5
		"back":
			cat.global_position.x += 1.1 * dt
			cat.global_position.y = spot.y + absf(sin(t * 6.0)) * 0.02
			tail.rotation.x = lerpf(tail.rotation.x, 0.0, minf(1.0, dt * 3.0))
			if cat.global_position.x >= spot.x:
				_place_sit()

func _spook() -> void:
	state = "puff"
	t = 0.0
	spooks += 1
	street.sfx.play("hiss")
	fire("cat", cat.global_position, 6.0, "gasp")

func poke() -> void:
	if state == "sit":
		_spook()

func snapshot() -> Dictionary:
	return {"state": state, "spooks": spooks, "x": snappedf(cat.global_position.x, 0.01), "visible": cat.visible}
