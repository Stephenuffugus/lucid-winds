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

## SECTIONS (TownData.sectioned): only the section the dog stands in is built;
## the other is skyline only. In a FUNNEL both may exist: the section ahead is
## built in slices (its blocks round the far mouth), the section behind is
## hidden and, once the section ahead is ready and the dog is past LETGO of the
## way, let go (one block a step). A dog that turns round makes the section
## behind the section ahead again: it is rebuilt the same way.
const LETGO := 0.6               # of the funnel's length, toward the section ahead
## In a funnel the frame's build budget is smaller than in the open (3 ms): a frame
## runs slices until this is spent, so its build is at most this plus one slice, and
## no crossing frame is longer than an ordinary frame. The section ahead is still
## ready within about 5 m of the mouth at a sprint (natively).
var fun_budget_us := 700
var spent_us := 0
var slow_every := 1              # test only (?slow=N): build only every Nth frame, as a device N times slower would                # building already done this frame outside the stream (a person), taken off the budget
var here := -1                   # the section the dog stands in, -1 in a funnel
var fun := -1                    # the funnel the dog is in
var fun_s := 0.0                 # metres along it from the north mouth
var toward := 1                  # the section the dog is heading for in a funnel
var let_go := false
var plan_key := ""
var sec_root: Array = []         # one Node3D per section: its blocks' whole and shell roots hang here
var shown := [true, true]        # which section's roots are drawn
var face_nodes := [[], []]       # the viaduct's face meshes on each section's side (TownLine.faces)
var drop_q: Array = []           # blocks waiting to be let go, one a step
var slice_us: Array = []         # every build step's time this crossing (for the timer)
var log_slices := false
var ready_frame := -1            # the frame the section ahead was first ready (this crossing, for the timer)
var ahead_ready := false         # is the section the dog is heading for ready NOW (recomputed every frame in a funnel)
var letgo_frame := -1
var fun_frames := 0              # frames in the current funnel
var slice_cpu: Array = []        # the same slices by the thread's own CPU clock (native only: the box's load is not in it)
var slice_tag: Array = []        # what each slice was ("whole homes 3", "finish shops", "drop", "sky", "plan")

## The main thread's own CPU time, nanoseconds (Linux; -1 elsewhere). Measuring only.
static func cpu_ns() -> int:
	var f := FileAccess.open("/proc/thread-self/schedstat", FileAccess.READ)
	if f == null:
		return -1
	return int(f.get_line().split(" ")[0])

func setup(d: TownData, h: Node3D) -> void:
	data = d
	host = h
	for k in 2:
		var r := Node3D.new()
		r.name = "Section_" + TownData.SEC_NAMES[k]
		host.add_child(r)
		sec_root.append(r)
	for j in data.n:
		for i in data.n:
			if data.home and data.sectioned and data.section_of(i, j) == 0:
				continue             # HOME is the north section: laid by hand, never streamed
			blocks.append({"i": i, "j": j, "kind": data.kind(i, j), "at": data.centre(i, j), "far": null,
				"shell": null, "whole": null, "whole_ok": false, "want": -1, "in_sky": false, "bins": [], "seed": data.block_seed(i, j),
				"sec": data.section_of(i, j) if data.sectioned else 0, "dropping": false})

## How far a block is from where building is centred: the dog's block; in a
## funnel, the mouth block of the block's own section; 99 for the section that
## is not wanted (it is skyline only).
func ring_of(b: Dictionary) -> int:
	if data.sectioned:
		var c := centre
		if fun >= 0:
			if b.sec != toward and let_go:
				return 99
			c = data.funnels[fun].blocks[b.sec]
		elif b.sec != here:
			return 99
		return maxi(absi(b.i - c.x), absi(b.j - c.y))
	return maxi(absi(b.i - centre.x), absi(b.j - centre.y))

## Is the section ahead ready? Outside a funnel: every block it wants whole is whole. In a funnel:
## the blocks within MOUTH_NEAR of its mouth (the two that flank the street the dog steps out into);
## the rest of its ring comes in as she walks on, as the town has always streamed. On a slow device
## that is about a third of the work before she may step out.
const MOUTH_NEAR := 40.0
func sec_ready(sec: int) -> bool:
	var mp := Vector3.INF
	if fun >= 0:
		var pts: PackedVector3Array = data.funnels[fun].pts
		mp = pts[0] if sec == 0 else pts[pts.size() - 1]
	for b in blocks:
		if b.sec == sec and b.want == TownKinds.WHOLE and not b.whole_ok:
			if mp == Vector3.INF or Vector2(b.at.x - mp.x, b.at.z - mp.z).length() < MOUTH_NEAR:
				return false
	return true

## How far a block is from the mouth the dog will step out of (build order in a funnel).
func _mouth_d(b: Dictionary) -> float:
	var pts: PackedVector3Array = data.funnels[fun].pts
	var mp: Vector3 = pts[0] if b.sec == 0 else pts[pts.size() - 1]
	return Vector2(b.at.x - mp.x, b.at.z - mp.z).length()

## What exists of each section now: [whole blocks, shells] (dropping ones count until they are gone).
func sec_alive() -> Array:
	var out := [0, 0]
	for b in blocks:
		if b.whole != null or b.shell != null:
			out[b.sec] += 1
	return out

func _focus(p: Vector3) -> String:
	var c := data.block_at(p)
	if not data.sectioned:
		centre = c
		return "b%d,%d" % [c.x, c.y]
	var fa := data.funnel_at(p)
	if int(fa[0]) >= 0:
		var L: float = data.funnels[int(fa[0])].len
		if fun != int(fa[0]):
			fun = int(fa[0])
			toward = 1 if float(fa[1]) < L * 0.5 else 0      # came in at the north mouth: heading south
			fun_frames = 0
			ready_frame = -1
			letgo_frame = -1
		elif float(fa[1]) > fun_s + 0.01:
			toward = 1
		elif float(fa[1]) < fun_s - 0.01:
			toward = 0
		fun_s = float(fa[1])
		fun_frames += 1
		here = -1
		var past := fun_s > L * LETGO if toward == 1 else fun_s < L * (1.0 - LETGO)
		var rdy := sec_ready(toward) and _plan_is(toward)
		ahead_ready = rdy
		if rdy and ready_frame < 0:
			ready_frame = fun_frames
		let_go = past and rdy
		if let_go and letgo_frame < 0:
			letgo_frame = fun_frames
		return "f%d:%d:%d" % [fun, toward, int(let_go)]
	fun = -1
	let_go = false
	here = data.section_at(p)
	# the dog's block, kept inside its own section
	var lo := 0 if here == 0 else data.cut
	var hi := data.cut - 1 if here == 0 else data.n - 1
	centre = Vector2i(c.x, clampi(c.y, lo, hi))
	return "s%d:%d,%d" % [here, centre.x, centre.y]

## Has the plan for the current funnel and direction been made (so `want` is about it)?
var _planned_for := ""
func _plan_is(sec: int) -> bool:
	return _planned_for == "f%d:%d" % [fun, sec]

## Call every frame with the dog's position. Returns this frame's work in microseconds.
func update(p: Vector3) -> int:
	frames += 1
	var t0 := Time.get_ticks_usec()
	var key := _focus(p)
	if key != plan_key:
		plan_key = key
		_planned_for = "f%d:%d" % [fun, toward] if fun >= 0 else ""
		_replan()
		var plan_us := Time.get_ticks_usec() - t0
		if plan_us > int(step_max.get("plan", 0)):
			step_max["plan"] = plan_us
		if log_slices:
			slice_us.append(plan_us)
			slice_cpu.append(-1)
			slice_tag.append("plan")
	_show_sections()
	# what else was built this frame (a person) comes out of the budget; a frame that is already spent builds nothing more
	var cap := (fun_budget_us if fun >= 0 else budget_us) - spent_us
	spent_us = 0
	if slow_every > 1 and frames % slow_every != 0:
		cap = 0                  # test switch: a device this many times slower at building
	if cap <= 0:
		work_us = Time.get_ticks_usec() - t0
		frame_us.append(work_us)
		return work_us
	while not jobs.is_empty() or not drop_q.is_empty():
		if not drop_q.is_empty():
			# letting go: one block a step (its reactions, then its shapes)
			var d0 := Time.get_ticks_usec()
			var c0 := cpu_ns() if log_slices else 0
			var db: Dictionary = drop_q.pop_front()
			_drop_one(db)
			_apply()
			var dus := Time.get_ticks_usec() - d0
			if dus > int(step_max.get("drop", 0)):
				step_max["drop"] = dus
			if log_slices:
				slice_us.append(dus)
				slice_cpu.append((cpu_ns() - c0) / 1000)
				slice_tag.append("drop " + str(db.kind))
			if Time.get_ticks_usec() - t0 >= cap:
				break
			continue
		var jb: Dictionary = jobs[0]
		var p0 := Time.get_ticks_usec()
		var c1 := cpu_ns() if log_slices else 0
		var what := ""
		if log_slices:
			var lv: String = "sky plan" if jb.lod == 9 else ("sky chunk" if jb.lod == 10 else ["whole", "shell", "far"][jb.lod])
			what = "%s %s %s" % [lv, jb.b.kind if jb.has("b") else "", "start" if jb.k < 0 else ("finish" if jb.k >= (jb.pieces as Array).size() else str(jb.k))]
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
		if log_slices:
			slice_us.append(step_us)
			slice_cpu.append((cpu_ns() - c1) / 1000)
			slice_tag.append(what)
		var tag: String = "plan_sky" if jb.lod == 9 else ("sky" if jb.lod == 10 else ["whole", "shell", "far"][jb.lod])
		if step_us > int(step_max.get(tag, 0)):
			step_max[tag] = step_us
		if step_us > 30000 and slow.size() < 24:
			slow.append([tag, jb.b.kind if jb.has("b") else "", jb.k, step_us / 1000])
		if Time.get_ticks_usec() - t0 >= cap:
			break
	work_us = Time.get_ticks_usec() - t0
	frame_us.append(work_us)
	if work_us > max_us:
		max_us = work_us
		max_at = "frame %d block %s" % [frames, str(centre)]
	return work_us

func settled() -> bool:
	return jobs.is_empty() and drop_q.is_empty()

## Which section is drawn: outside a funnel the dog's own; in a funnel the half
## the dog is in (from its middle stretch neither mouth can be seen, so the
## swap is never in view). The skyline is always drawn.
func _show_sections() -> void:
	var want := [true, true]
	if data.sectioned:
		if fun >= 0:
			var half: int = 0 if fun_s < float(data.funnels[fun].len) * 0.5 else 1
			want = [half == 0, half == 1]
		elif here >= 0:
			want = [here == 0, here == 1]
	for k in 2:
		if shown[k] != want[k]:
			shown[k] = want[k]
			(sec_root[k] as Node3D).visible = want[k]
			# the viaduct's face on this section's side (its arches, lock-ups, posters) goes with it
			for mi in (face_nodes[k] as Array):
				(mi as Node3D).visible = want[k]

func _root_of(b: Dictionary) -> Node3D:
	return sec_root[b.sec]

# ---------------------------------------------------------------- planning
func _replan() -> void:
	for b in blocks:
		var r := ring_of(b)
		b.want = TownKinds.WHOLE if r <= WHOLE_R else (TownKinds.SHELL if r <= SHELL_R else TownKinds.FAR)
		# a block waiting to be let go that is wanted again (the dog turned round) is kept as it is
		if b.dropping:
			if b.whole != null and b.want == TownKinds.WHOLE:
				b.dropping = false
				b.whole_ok = true
				drop_q.erase(b)
			elif b.whole == null and b.shell != null and b.want <= TownKinds.SHELL:
				b.dropping = false
				drop_q.erase(b)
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
		elif not still and jb.lod == TownKinds.SHELL and jb.has("root") and jb.root == null:
			pass
	jobs = keep
	queued.clear()
	for jb in jobs:
		if jb.has("key"):
			queued[jb.key] = true
	var order := blocks.duplicate()
	order.sort_custom(func(a, b2): return ring_of(a) < ring_of(b2))
	if data.sectioned and fun >= 0:
		# in a funnel: the section ahead first (its mouth block first), then the one behind
		order.sort_custom(func(a, b2):
			var ka: float = (0.0 if a.sec == toward else 10000.0) + _mouth_d(a)
			var kb: float = (0.0 if b2.sec == toward else 10000.0) + _mouth_d(b2)
			return ka < kb)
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
	if data.sectioned and (let_go or fun < 0):
		# a section let go: its far shapes go into the skyline FIRST, so its blocks can be freed at once
		jobs.insert(0, {"lod": 9, "k": 0, "pieces": [], "us": 0})
	jobs.append({"lod": 9, "k": 0, "pieces": [], "us": 0})     # the skyline, last
	_apply()                      # what is let go and already in the skyline goes now (no chunk job may come)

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
	if lod == TownKinds.WHOLE and b.kind == "homes" and Vector2i(b.i, b.j) == data.fine:
		# the sample block: its small things (each a job), then its animals (two jobs)
		var rf := RandomNumberGenerator.new()
		rf.seed = b.seed + 99
		jb.pieces.append_array(TownFine.pieces(g, rf))
		var cr := TownCritters.new()
		cr.setup(host)
		root.add_child(cr)
		jb.pieces.append(func(): cr.build_a())
		jb.pieces.append(func(): cr.build_b())
		jb.pieces.append(func(): cr.build_c())
	if lod == TownKinds.WHOLE:
		for spec in TownMischief.plan(b.kind, b.i, b.j, b.at, b.seed):
			jb.pieces.append(func(): _make(b, spec))
	jb.g = g
	jb.root = root
	jb.k = 0
	if lod == TownKinds.WHOLE:
		root.visible = false
		_root_of(b).add_child(root)   # in the tree now: colliders go live as pieces bake
		root.global_position = b.at
		b.whole = root
		b.whole_ok = false

func _finish(jb: Dictionary) -> void:
	var lod: int = jb.lod
	if lod == 9:
		_build_sky()
		_apply()                  # a block already in the skyline (its chunk unchanged) can be let go now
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
			_root_of(b).add_child(root)
			root.global_position = b.at
			b.shell = root
			built["shell"].append(jb.us)
		TownKinds.WHOLE:
			for mi in g.finish():
				if str(mi.name).contains("fine"):
					# the sample block's small things: no sun shadow, not drawn past the reactions' distance
					mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
					mi.visibility_range_end = MISCHIEF_FAR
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
	# hidden now (its far shape is in the skyline already); freed by the queue, one block a step
	(b.whole as Node3D).visible = false
	b.whole_ok = false
	if not b.dropping:
		b.dropping = true
		drop_q.append(b)

func _drop_one(b: Dictionary) -> void:
	var t0 := Time.get_ticks_usec()
	b.dropping = false
	if b.whole != null and not b.whole_ok:
		for r in b.bins:
			host.remove_reactor(r)
		b.bins = []
		(b.whole as Node3D).free()
		b.whole = null
	elif b.shell != null and b.want == TownKinds.FAR and b.in_sky:
		b.shell.free()
		b.shell = null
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
		if b.dropping and b.whole != null:
			continue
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
		if b.dropping:
			continue
		if shell_ok:
			b.shell.visible = want <= TownKinds.SHELL or not b.in_sky
			if want == TownKinds.FAR and b.in_sky and (ring_of(b) > SHELL_R + 1 or ring_of(b) >= 99):
				# memory: shells two rings out (and all of a section let go) are freed, one a step
				b.shell.visible = false
				b.dropping = true
				drop_q.append(b)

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
## The block at grid cell c ({} if there is none: HOME has no north blocks).
func block_of(c: Vector2i) -> Dictionary:
	if c.x < 0:
		return {}
	var k := (c.y - (data.cut if data.home and data.sectioned else 0)) * data.n + c.x
	if k < 0 or k >= blocks.size():
		return {}
	var b: Dictionary = blocks[k]
	return b if b.i == c.x and b.j == c.y else {}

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
	var me: Dictionary = block_of(centre)
	if data.home and here == 0:
		me = {"whole_ok": true}          # HOME: the dog's section is laid by hand, always whole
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
