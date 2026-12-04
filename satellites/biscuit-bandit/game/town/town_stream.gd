class_name TownStream
extends Node
## ONLY WHAT IS NEAR IS REAL. The block the dog is in and its eight neighbours
## are WHOLE (every shape, colliders, the street lane's bins that tip and
## spill). The next ring are SHELLS: walls, roofs and the big colours baked
## into one mesh a block, no colliders, nothing that thinks. Everything further
## is ONE skyline mesh, merged from each block's far shape (a box and a roof per
## mass) by appending arrays. Work is cut into small jobs (a house, a row of
## trees); each frame runs jobs until `budget_us` is spent, so no frame pays for
## a whole block. Every frame's own work is timed (`work_us`, `max_us`).
## A WHOLE block's mischief (TownMischief: the street lane's reactions, placed
## by the block's seed) is built as one more job per reaction after its shapes,
## and forgotten when the block drops a level.

const WHOLE_R := 1
const SHELL_R := 2
const MISCHIEF_FAR := 32.0       # metres: a reaction's meshes are not drawn further away

var data: TownData
var host: Node3D                 # TownMain: owns the dog, carries the bins' rubbish
var blocks: Array = []           # Dictionary per block
var jobs: Array = []
var budget_us := 3000
var work_us := 0
var max_us := 0
var max_at := ""
var frame_us: Array = []         # every frame's work (for percentiles)
var centre := Vector2i(-99, -99)
var sky_tris := 0
var built := {"whole": [], "shell": [], "far": [], "sky": []}   # microseconds per finished job
var drops_us: Array = []
var first_whole_frame := -1
var ring1_frame := -1
var frames := 0
var slow: Array = []             # steps over 30 ms: [level, kind, piece index (past the end = the finish), ms]
var tris_of := {}                # level_kind -> triangles of one block
var step_max := {}               # the longest single step (one piece, or a finish) per level

func setup(d: TownData, h: Node3D) -> void:
	data = d
	host = h
	for j in data.n:
		for i in data.n:
			blocks.append({"i": i, "j": j, "kind": data.kind(i, j), "at": data.centre(i, j), "far": null,
				"shell": null, "whole": null, "whole_ok": false, "want": -1, "in_sky": false, "bins": [], "seed": data.block_seed(i, j)})

func ring_of(b: Dictionary) -> int:
	return maxi(absi(b.i - centre.x), absi(b.j - centre.y))

## Call every frame with the dog's position. Returns this frame's work in microseconds.
func update(p: Vector3) -> int:
	frames += 1
	var t0 := Time.get_ticks_usec()
	var c := data.block_at(p)
	if c != centre:
		centre = c
		_replan()
		var plan_us := Time.get_ticks_usec() - t0
		if plan_us > int(step_max.get("plan", 0)):
			step_max["plan"] = plan_us
	while not jobs.is_empty():
		var jb: Dictionary = jobs[0]
		var p0 := Time.get_ticks_usec()
		if jb.k < 0:
			_start(jb)
		elif jb.k < (jb.pieces as Array).size():
			(jb.pieces[jb.k] as Callable).call()
			jb.k += 1
		else:
			jobs.pop_front()          # first: a finish may put new jobs at the front
			queued.erase(jb.get("key", -1))
			_finish(jb)
		var step_us := Time.get_ticks_usec() - p0
		jb.us += step_us
		var tag: String = "plan_sky" if jb.lod == 9 else ("sky" if jb.lod == 10 else ["whole", "shell", "far"][jb.lod])
		if step_us > int(step_max.get(tag, 0)):
			step_max[tag] = step_us
		if step_us > 30000 and slow.size() < 24:
			slow.append([tag, jb.b.kind if jb.has("b") else "", jb.k, step_us / 1000])
		if Time.get_ticks_usec() - t0 >= budget_us:
			break
	work_us = Time.get_ticks_usec() - t0
	frame_us.append(work_us)
	if work_us > max_us:
		max_us = work_us
		max_at = "frame %d block %s" % [frames, str(centre)]
	return work_us

func settled() -> bool:
	return jobs.is_empty()

# ---------------------------------------------------------------- planning
func _replan() -> void:
	for b in blocks:
		var r := ring_of(b)
		b.want = TownKinds.WHOLE if r <= WHOLE_R else (TownKinds.SHELL if r <= SHELL_R else TownKinds.FAR)
	# drop queued work that is no longer wanted (a half-built block is thrown away)
	var keep := []
	for jb in jobs:
		var b: Dictionary = jb.b if jb.has("b") else {}
		var still := true
		if jb.lod == TownKinds.WHOLE and b.want != TownKinds.WHOLE:
			still = false
		elif jb.lod == TownKinds.SHELL and b.want == TownKinds.FAR:
			still = false
		if still and jb.lod < 9:
			keep.append(jb)
		elif not still and jb.has("root") and jb.root != null and is_instance_valid(jb.root):
			if b.whole == jb.root:
				b.whole = null
			for r in b.bins:
				host.remove_reactor(r)
			b.bins = []
			jb.root.free()
	jobs = keep
	queued.clear()
	for jb in jobs:
		if jb.has("key"):
			queued[jb.key] = true
	var order := blocks.duplicate()
	order.sort_custom(func(a, b2): return ring_of(a) < ring_of(b2))
	if frames <= 1:
		# the very first plan: the dog's own 3 by 3, then the whole town as skyline (cheap), then the shells
		for b in order:
			if b.want == TownKinds.WHOLE:
				_queue(b, TownKinds.WHOLE)
		for b in order:
			_queue(b, TownKinds.FAR)
		jobs.append({"lod": 9, "k": 0, "pieces": [], "us": 0})
	for b in order:
		if b.want == TownKinds.WHOLE and b.whole == null:
			_queue(b, TownKinds.WHOLE)
	for b in order:
		if b.want <= TownKinds.SHELL and b.shell == null:
			_queue(b, TownKinds.SHELL)
	for b in order:
		if b.far == null:
			_queue(b, TownKinds.FAR)
	jobs.append({"lod": 9, "k": 0, "pieces": [], "us": 0})     # the skyline, last

func _queue(b: Dictionary, lod: int) -> void:
	var key: int = (b.j * data.n + b.i) * 4 + lod
	if queued.has(key):
		return
	queued[key] = true
	jobs.append({"b": b, "lod": lod, "pieces": [], "k": -1, "us": 0, "key": key})

var queued := {}                 # block and level already in the queue (a set: planning stays flat as the town grows)

## A job's shapes are listed only when it starts, so planning stays cheap.
func _start(jb: Dictionary) -> void:
	var b: Dictionary = jb.b
	var lod: int = jb.lod
	var root := Node3D.new()
	root.name = "B%d_%d_%s" % [b.i, b.j, ["whole", "shell", "far"][lod]]
	var g := TownGeo.new(root)
	if lod != TownKinds.WHOLE:
		g.one_group = "shell" if lod == TownKinds.SHELL else "far"
	var rng := RandomNumberGenerator.new()
	rng.seed = b.seed
	jb.pieces = TownKinds.pieces(b.kind, lod, g, rng)
	if lod == TownKinds.WHOLE:
		for spec in TownMischief.plan(b.kind, b.i, b.j, b.at, b.seed):
			jb.pieces.append(func(): _make(b, spec))
	jb.g = g
	jb.root = root
	jb.k = 0
	if lod == TownKinds.WHOLE:
		root.visible = false
		host.add_child(root)          # in the tree now: colliders go live as pieces bake
		root.global_position = b.at
		b.whole = root
		b.whole_ok = false

func _finish(jb: Dictionary) -> void:
	var lod: int = jb.lod
	if lod == 9:
		_build_sky()
		return
	if lod == 10:
		_build_chunk(jb)
		built["sky"].append(jb.us)
		_apply()
		return
	var b: Dictionary = jb.b
	var g: TownGeo = jb.g
	var root: Node3D = jb.root
	var tris := 0
	for key in g.chunks:
		tris += (g.chunks[key][3] as PackedInt32Array).size() / 3
	var tk: String = ["whole", "shell", "far"][lod] + "_" + str(b.kind)
	tris_of[tk] = maxi(int(tris_of.get(tk, 0)), tris)
	match lod:
		TownKinds.FAR:
			b.far = g.soup(b.at)
			root.free()
			built["far"].append(jb.us)
		TownKinds.SHELL:
			for mi in g.finish():
				mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			root.visible = false
			host.add_child(root)
			root.global_position = b.at
			b.shell = root
			built["shell"].append(jb.us)
		TownKinds.WHOLE:
			g.finish()
			b.whole_ok = true
			built["whole"].append(jb.us)
			if ring_of(b) == 0 and first_whole_frame < 0:
				first_whole_frame = frames
	_apply()
	if lod == TownKinds.WHOLE and ring1_frame < 0:
		var all := true
		for o in blocks:
			if o.want == TownKinds.WHOLE and not o.whole_ok:
				all = false
		if all:
			ring1_frame = frames

## One reaction of a whole block (the kit: placed, its draw distance set, built
## in the block's own hidden root so it shows when the block does). b.bins holds
## every reaction of the block (the name is from when they were only bins).
func _make(b: Dictionary, spec: Dictionary) -> void:
	var r: StreetReactor = (spec.script as Script).new()
	r.name = spec.id
	r.setup(host, spec.id)
	r.place(spec.at, spec.yaw, b.seed + spec.id.hash() % 1000)
	if not (spec.cfg as Array).is_empty():
		r.callv("config", spec.cfg)
	r.vis_range = MISCHIEF_FAR
	r.stamp_part = b.kind
	r.top_level = true
	(b.whole as Node3D).add_child(r)
	r.global_transform = Transform3D()
	host.add_reactor(r)
	b.bins.append(r)

func _drop_whole(b: Dictionary) -> void:
	var t0 := Time.get_ticks_usec()
	for r in b.bins:
		host.remove_reactor(r)
	b.bins = []
	(b.whole as Node3D).free()
	b.whole = null
	b.whole_ok = false
	drops_us.append(Time.get_ticks_usec() - t0)

## Who is shown: the best ready level for what is wanted; never a hole.
## Only the dog's own block casts the sun's shadow (its neighbours' 10k triangles
## were drawn twice for it; the shadow reaches 18 m from the camera anyway).
func _apply() -> void:
	for b in blocks:
		if b.whole_ok and is_instance_valid(b.whole):
			var on: bool = ring_of(b) == 0
			for mi in (b.whole as Node3D).get_children():
				if mi is MeshInstance3D and str(mi.name).begins_with("Baked_build"):
					(mi as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if on else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for b in blocks:
		var want: int = b.want
		var shell_ok: bool = b.shell != null
		if want == TownKinds.WHOLE and b.whole_ok:
			b.whole.visible = true
			if shell_ok:
				b.shell.visible = false
			continue
		if b.whole_ok and want != TownKinds.WHOLE:
			if (want == TownKinds.SHELL and shell_ok) or (want == TownKinds.FAR and b.in_sky):
				_drop_whole(b)
			else:
				if shell_ok:
					b.shell.visible = false
				continue                  # keep it until something replaces it
		if shell_ok:
			b.shell.visible = want <= TownKinds.SHELL or not b.in_sky
			if want == TownKinds.FAR and b.in_sky and ring_of(b) > SHELL_R + 1:
				b.shell.free()            # memory: shells two rings out are rebuilt when needed
				b.shell = null

## The skyline is cut into chunks of 3 by 3 blocks, each its own mesh (one draw
## call, culled when off screen). A replan only rebuilds the chunks whose blocks
## changed, one chunk per step, so the step never grows with the town.
const SKY_CHUNK := 3
const SKY_FAR := 420.0           # metres; the fog (density 0.0028) hides two thirds of a thing there

func _build_sky() -> void:
	var want := {}
	for b in blocks:
		var shown_alone: bool = (b.whole_ok) or (b.shell != null and b.want <= TownKinds.SHELL)
		var key := Vector2i(b.i / SKY_CHUNK, b.j / SKY_CHUNK)
		if not want.has(key):
			want[key] = []
		if b.far != null and (b.want == TownKinds.FAR or not shown_alone):
			want[key].append(b)
	var at := 0
	for key in want:
		var sig := ""
		for b in want[key]:
			sig += "%d,%d;" % [b.i, b.j]
		if sky_sig.get(key, "-") == sig:
			continue
		jobs.insert(at, {"lod": 10, "k": 0, "pieces": [], "us": 0, "chunk": key, "members": want[key], "sig": sig})
		at += 1

func _build_chunk(jb: Dictionary) -> void:
	var key: Vector2i = jb.chunk
	var parts := []
	for b in blocks:
		if Vector2i(b.i / SKY_CHUNK, b.j / SKY_CHUNK) == key:
			b.in_sky = false
	for b in jb.members:
		parts.append(b.far)
		b.in_sky = true
	if not sky_chunks.has(key):
		var mi := MeshInstance3D.new()
		mi.name = "Sky_%d_%d" % [key.x, key.y]
		mi.material_override = StreetGeo.shared_mat()
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		# beyond the fog a chunk is not drawn at all: the skyline's cost stops growing with the town
		mi.visibility_range_end = SKY_FAR
		mi.visibility_range_end_margin = 40.0
		mi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_DISABLED
		host.add_child(mi)
		sky_chunks[key] = mi
	var tris := 0
	for s in parts:
		tris += (s[0] as PackedVector3Array).size() / 3
	(sky_chunks[key] as MeshInstance3D).mesh = TownGeo.soup_mesh(parts)
	sky_chunk_tris[key] = tris
	sky_sig[key] = jb.sig
	sky_tris = 0
	for k in sky_chunk_tris:
		sky_tris += int(sky_chunk_tris[k])

var sky_chunks := {}
var sky_chunk_tris := {}
var sky_sig := {}

## What is shown now, for the logs.
func counts() -> Dictionary:
	var w := 0
	var s := 0
	var f := 0
	var bins := 0
	for b in blocks:
		if b.whole_ok and b.whole.visible:
			w += 1
			bins += (b.bins as Array).size()
		elif b.shell != null and b.shell.visible:
			s += 1
		elif b.in_sky:
			f += 1
	var me: Dictionary = blocks[centre.y * data.n + centre.x] if centre.x >= 0 else {}
	return {"whole": w, "shell": s, "sky": f, "bins": bins, "jobs": jobs.size(), "sky_tris": sky_tris,
		"here_whole": 1 if (not me.is_empty() and me.whole_ok) else 0}

func stats() -> Dictionary:
	var sorted_us: Array = frame_us.duplicate()
	sorted_us.sort()
	var p99: int = sorted_us[int(sorted_us.size() * 0.99)] if sorted_us.size() > 0 else 0
	var out := {"max_us": max_us, "max_at": max_at, "p99_us": p99, "frames": frames,
		"first_whole_frame": first_whole_frame, "ring1_frame": ring1_frame, "drop_max_us": _mx(drops_us), "step_max": step_max, "slow": slow, "tris_of": tris_of}
	for k in built:
		var a: Array = built[k]
		out[k + "_n"] = a.size()
		out[k + "_max_us"] = _mx(a)
		out[k + "_mean_us"] = int(_sum(a) / maxf(1.0, a.size()))
	return out

static func _mx(a: Array) -> int:
	var m := 0
	for v in a:
		m = maxi(m, int(v))
	return m

static func _sum(a: Array) -> float:
	var s := 0.0
	for v in a:
		s += float(v)
	return s
