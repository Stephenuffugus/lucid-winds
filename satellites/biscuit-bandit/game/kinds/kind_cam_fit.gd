extends Node
## The chase camera's distance and height follow the dog's size, and nothing else (KINDS lane).
## The DOG lane's follow_cam.gd places the lens every physics frame; right after it, this node
## moves the lens along the line from the dog's feet, by k (a small dog: nearer and lower; a big
## one: further and higher), keeping where it looks. A wall between: it stops short of it.
## It writes only the camera's global_position, each frame, after the camera's own step.

var cam: Camera3D
var dog: Node3D
var k := 1.0

func _ready() -> void:
	process_physics_priority = 50      # after the camera (0) has placed itself

var dog_two_w := 0.0                 # 0..1: how much the dog-to-dog two-shot holds the lens
var two_with: Node3D = null          # the town dog she is greeting
var _two_side := 0.0

func _physics_process(dt: float) -> void:
	if cam == null or dog == null:
		return
	if not is_equal_approx(k, 1.0):
		_fit()
	_dog_two(dt)

func _fit() -> void:
	var base := dog.global_position
	var p := cam.global_position
	var aim := -cam.global_transform.basis.z
	# while she greets someone (the camera's two-shot) the lens goes back toward today's place,
	# so a grown-up's face is in the frame beside a small dog
	var two := float(cam.get("two_w")) if cam.get("two_w") != null else 0.0
	var kk := lerpf(k, 1.0, clampf(two, 0.0, 1.0))
	var want := base + (p - base) * kk
	if kk > 1.0 and cam.is_inside_tree():
		var q := PhysicsRayQueryParameters3D.create(base + Vector3(0, 0.3, 0), want, 1)
		var hit := cam.get_world_3d().direct_space_state.intersect_ray(q)
		if not hit.is_empty():
			want = (hit["position"] as Vector3).lerp(base + Vector3(0, 0.3, 0), 0.08)
	cam.global_position = want
	# a small dog's two-shot aims at her low head: tilt the lens up a little so the grown-up's face
	# stays in the frame (3 degrees for the tiny one, nothing for today's size or bigger)
	if two > 0.0 and k < 1.0:
		var rx := cam.global_transform.basis.x.normalized()
		aim = aim.rotated(rx, deg_to_rad(6.0) * (1.0 - k) * clampf(two, 0.0, 1.0))
	cam.look_at(want + aim, Vector3.UP)

## A hello between two dogs, seen from the SIDE (brief 126): while a town dog she has greeted (its
## greet_t still running) is within 4 m, the lens moves out to the side of the line between them,
## far enough that both whole dogs are in the frame (the tiny one too), and never lower than 0.45 m
## off the ground or nearer than a nose to either dog (no lens on the grass beside a lying dog).
## The player's camera takes over again as the hello ends, gliding back.
func _dog_two(dt: float) -> void:
	var best: Node3D = null
	var bd := 4.0
	if dog.is_inside_tree():
		for d in dog.get_tree().get_nodes_in_group("town_dog"):
			var n3 := d as Node3D
			if n3 == null or float(n3.get("greet_t")) <= 0.0:
				continue
			var dd := (n3.global_position - dog.global_position).length()
			if dd < bd:
				bd = dd
				best = n3
	if best != two_with and best != null:
		two_with = best
		_two_side = 0.0
	dog_two_w = move_toward(dog_two_w, 1.0 if best != null else 0.0, dt * 1.2)
	if dog_two_w <= 0.0 or two_with == null or not is_instance_valid(two_with):
		if dog_two_w <= 0.0:
			two_with = null
		return
	var a := dog.global_position
	var b := two_with.global_position
	var line := Vector3(b.x - a.x, 0, b.z - a.z)
	var sep := maxf(line.length(), 0.3)
	line = line / sep
	var nrm := Vector3(-line.z, 0, line.x)
	var mid := (a + b) * 0.5
	if _two_side == 0.0:
		# the side the lens is already on, so it never swings through the dogs
		_two_side = 1.0 if (cam.global_position - mid).dot(nrm) >= 0.0 else -1.0
	var sa := float(DogKinds.full(String(dog.get_meta("kind", "ginger")))["size"])
	var sb := float((two_with.get("K") as Dictionary).get("size", 1.0)) if two_with.get("K") != null else 1.0
	var tall := 0.55 * maxf(sa, sb)
	# far enough for both: the pair's width (their gap plus a body each side) in a 58-70 degree lens
	var span := sep + 0.9 * (sa + sb) * 0.6
	var dist := clampf(span * 0.95 + tall * 1.2, 1.4, 6.0)
	var h := maxf(0.45, tall * 0.9)
	var want := mid + nrm * _two_side * dist + Vector3(0, h, 0)
	# never nearer than a nose to either dog
	for p in [a, b]:
		var o := Vector3(want.x - p.x, 0, want.z - p.z)
		if o.length() < 0.9:
			want += o.normalized() * (0.9 - o.length())
	want.y = maxf(want.y, maxf(a.y, b.y) + 0.45)
	var aim := mid + Vector3(0, tall * 0.45, 0)
	var w := smoothstep(0.0, 1.0, dog_two_w)
	var p0 := cam.global_position
	var f0 := -cam.global_transform.basis.z
	var pos := p0.lerp(want, w)
	var dir := f0.lerp((aim - pos).normalized(), w).normalized()
	cam.global_position = pos
	cam.look_at(pos + dir, Vector3.UP)
