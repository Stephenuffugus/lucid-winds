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

func _physics_process(_dt: float) -> void:
	if cam == null or dog == null or is_equal_approx(k, 1.0):
		return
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
