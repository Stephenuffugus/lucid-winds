class_name CityChunk
extends RefCounted
## ONE CHUNK OF THE CITY: a root node, the jobs that build it, the colliders,
## and everything alive in it (people, dogs, reactions). It is built in slices
## (`step`), shown when whole (`ready`), and let go one piece a frame (`drop`).
## While it is being built or let go its root is hidden: a player never sees
## half a chunk. A chunk that is let go leaves NOTHING behind: no node, no
## collider, no person (`alive()` counts what is left; rule `left_dead`).

var name := ""
var host: Node3D
var root: Node3D
var geo := CityGeo.new()
var body: StaticBody3D
var plan := Callable()           # func(chunk) -> Array of Callables
var jobs: Array = []
var ji := 0
var state := "none"              # none, building, ready, dropping
var movers: Array = []           # people, dogs: told to stop and freed with the chunk
var reactors: Array = []         # StreetReactor ids registered with the host
var built_frames := 0            # frames this build took
var build_us := 0                # microseconds of work this build took
var slices: Array = []           # every job's microseconds this build (for the timer)
var job_max_us := 0
var job_max_name := ""

func _init(n: String, h: Node3D, p: Callable) -> void:
	name = n
	host = h
	plan = p
	root = Node3D.new()
	root.name = "Chunk_" + n
	root.visible = false
	h.add_child(root)

func solid(size: Vector3, pos: Vector3, layer := Mk.L_WORLD, rot := Basis()) -> void:
	if body == null or body.collision_layer != Mk.L_WORLD:
		pass
	var b := _body(layer)
	var cs := CollisionShape3D.new()
	var bs := BoxShape3D.new()
	bs.size = size
	cs.shape = bs
	cs.transform = Transform3D(rot, pos)
	b.add_child(cs)

var _bodies := {}
func _body(layer: int) -> StaticBody3D:
	if not _bodies.has(layer):
		var sb := StaticBody3D.new()
		sb.collision_layer = layer
		sb.collision_mask = 0
		sb.name = "Solid%d" % layer
		root.add_child(sb)
		_bodies[layer] = sb
		if layer == Mk.L_WORLD:
			body = sb
	return _bodies[layer]

## Start building (or rebuilding) this chunk; its root stays hidden until the last job.
func want() -> void:
	if state == "building" or state == "ready":
		return
	state = "building"
	jobs = plan.call(self)
	ji = 0
	built_frames = 0
	build_us = 0
	slices.clear()
	job_max_us = 0

## Let it go: hidden at once, then one piece a frame.
func drop() -> void:
	if state == "none":
		return
	state = "dropping"
	root.visible = false
	jobs.clear()
	geo = CityGeo.new()
	_bodies.clear()
	body = null
	if host.has_method("release_movers"):
		host.call("release_movers", self)
	for m in movers:
		if is_instance_valid(m) and m.get_parent() != root:
			m.queue_free()
	movers.clear()
	for rid in reactors:
		if host.has_method("remove_reactor") and host.reactors.has(rid):
			host.remove_reactor(host.reactors[rid])
	reactors.clear()

## One frame's share. Building: jobs until `budget_us` is spent (at least one). Dropping:
## one child a frame (a big chunk's free never lands in one frame). Returns microseconds used.
func step(budget_us: int) -> int:
	var t0 := Time.get_ticks_usec()
	if state == "building":
		built_frames += 1
		while ji < jobs.size():
			var j0 := Time.get_ticks_usec()
			(jobs[ji] as Callable).call()
			var us := Time.get_ticks_usec() - j0
			slices.append(us)
			if us > job_max_us:
				job_max_us = us
				job_max_name = "%s job %d" % [name, ji]
			ji += 1
			if Time.get_ticks_usec() - t0 >= budget_us:
				break
		build_us += Time.get_ticks_usec() - t0
		if ji >= jobs.size():
			jobs.clear()
			state = "ready"
			root.visible = true
	elif state == "dropping":
		var n := root.get_child_count()
		if n > 0:
			var c := root.get_child(n - 1)
			root.remove_child(c)
			c.free()
		if root.get_child_count() == 0:
			state = "none"
	return Time.get_ticks_usec() - t0

## Build it all now (the opening chunk, while the page loads).
func build_now() -> void:
	want()
	while state == "building":
		step(1 << 30)

func ready() -> bool:
	return state == "ready"

## What is left of this chunk: nodes under its root, colliders, people. Zero after a drop.
func alive() -> Dictionary:
	var shapes := 0
	for sb in root.find_children("*", "CollisionShape3D", true, false):
		shapes += 1
	var live_movers := 0
	for m in movers:
		if is_instance_valid(m):
			live_movers += 1
	return {"nodes": root.get_child_count(), "shapes": shapes, "movers": live_movers, "reactors": reactors.size(), "state": state}

## Triangles and meshes under the root (an upper bound of one pass: no culling).
func cost() -> Array:
	var m := 0
	var t := 0
	for mi in root.find_children("*", "MeshInstance3D", true, false):
		var mesh: Mesh = (mi as MeshInstance3D).mesh
		if mesh == null:
			continue
		m += 1
		for s in mesh.get_surface_count():
			var arr := mesh.surface_get_arrays(s)
			var ix = arr[Mesh.ARRAY_INDEX]
			t += (ix as PackedInt32Array).size() / 3 if ix != null and (ix as PackedInt32Array).size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
	return [m, t]
