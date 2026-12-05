class_name TownCross
extends Node
## THE TIMER for the funnels (step 3 of the evening). The real dog is steered
## like a stick would (TownMain.drive, pure pursuit along a path) from section
## north to section south and back through each funnel, at a trot and at a
## sprint, and once turning round in the middle; and on a plain run inside the
## north section with no crossing, for the bar. Every frame's time (wall clock
## between two frames: everything the engine did) and every build slice's time
## (TownStream.slice_us) are kept. Each crossing also records when the section
## ahead was ready, where the dog was then, when the section behind was let go,
## and whether the dog ever stood outside a funnel with both sections alive or
## in a block of its section that was not whole.
##   headless: godot ... res://town/town.tscn -- run=cross [legs=arch_trot,arch_sprint,gap_trot,gap_sprint,plain_trot,plain_sprint,turn_arch,turn_gap] [trips=5]
##   page:     ?test=1&run=cross&legs=arch_sprint&trips=2   (result in window.bbCross)

var host                          # TownMain
var data: TownData
var stream: TownStream
var legs: Array = []              # [name, kind, pace, turn]
var li := -1
var path := PackedVector3Array()
var path_s := PackedFloat32Array()
var trip := 0
var trips := 5
var turn_done := false
var last_t := 0
var cur: Dictionary = {}
var out: Array = []
var frames_left := 0
var settle := 0
## On a slow page the section ahead may never settle while the page lives (about 175 s): `settle_max=40` on the
## page starts the leg after 40 frames whatever (the DOG lane's gap pictures; nothing is timed then).
var settle_max := 1 << 30
var settle_frames := 0
var stuck_t := 0.0
var last_p := Vector3.ZERO
var started_ms := 0
var last_cpu := 0
var last_stop := 0

func setup(h, names: Array, n_trips: int) -> void:
	host = h
	# the page can ask how far a leg has got (a slow page may not live to the end of it)
	Bridge.handle("cross_now", func(_a): return {"leg": cur.get("leg", ""), "frames": (cur.get("frames_us", []) as Array).size(),
		"crossings": cur.get("crossings", []), "in_crossing": cross, "two_out": cur.get("two_outside", 0), "unbuilt": cur.get("not_whole_out", 0),
		"held": host.pace_held, "stop": host.pace_stop, "fun": stream.fun, "fun_s": stream.fun_s, "toward": stream.toward,
		"ahead_ready": stream.ahead_ready, "alive": stream.sec_alive(), "jobs": stream.jobs.size(), "slices": stream.slice_us.size(),
		"slice_max_ms": _ms(_mx(stream.slice_us)), "dog": Item._v(host.dog.global_position)})
	data = h.data
	stream = h.stream
	trips = n_trips
	for nm in names:
		var p := (nm as String).split("_")
		legs.append(nm)
	started_ms = Time.get_ticks_msec()
	settle_max = int(h.args.get("settle_max", str(settle_max)))

## The path for a crossing of funnel f (0 arch, 1 gap) north to south.
func crossing(f: int) -> PackedVector3Array:
	var fn: Dictionary = data.funnels[f]
	var pts: PackedVector3Array = fn.pts
	var z := data.line_z()
	var hw := TownData.LINE_HALF
	var xn := pts[0].x
	var xs := pts[3].x
	var out_p := PackedVector3Array()
	if fn.kind == "arch":
		out_p.append(Vector3(xn, 0, z - hw - 24.0))
		out_p.append(Vector3(xn, 0, z))
		out_p.append(Vector3(xs, 0, z))
		out_p.append(Vector3(xs, 0, z + hw + 24.0))
	elif data.home:
		# HOME: down the back lane to the gap, through the lock-up's junk, out into the market's north edge
		out_p.append(Vector3(xn, 0, z - hw - 16.0))
		out_p.append(Vector3(xn, 0, z - hw - 2.0))
		out_p.append_array(TownLine.gap_inner(xn, xs, z))
		out_p.append(Vector3(xs, 0, z + hw + 2.0))
		out_p.append(Vector3(xs, 0, z + hw + 9.0))
	else:
		# along the back lanes' pavement to the gap, through the lock-up south of the junk, out along the shops' pavement
		var xr := data.road_x(mini(data.n / 2 + 2, data.n), data.cut - 1)
		var xr2 := data.road_x(mini(data.n / 2 + 2, data.n), data.cut)
		out_p.append(Vector3(xr, 0, z - hw - 14.0))
		out_p.append(Vector3(xr, 0, z - hw - 2.0))
		out_p.append(Vector3(xn, 0, z - hw - 2.0))
		out_p.append_array(TownLine.gap_inner(xn, xs, z))
		out_p.append(Vector3(xs, 0, z + hw + 2.0))
		out_p.append(Vector3(xr2, 0, z + hw + 2.0))
		out_p.append(Vector3(xr2, 0, z + hw + 14.0))
	return out_p

## A plain run inside the north section: along the road between its two rows, west to east.
func plain() -> PackedVector3Array:
	if data.home:
		# HOME: a loop of it: along the street to the yard gate, through the lock-up yard, back up the lane, down the green
		var xf := data.home_xf()
		var pts := PackedVector3Array()
		# four laps, so the plain run has as many frames as a leg of five crossings there and back
		for lap in 4:
			for p in [Vector3(-12.0, 0, 7.7), Vector3(42.0, 0, 7.7), Vector3(42.0, 0, -1.0), Vector3(50.5, 0, -6.0), Vector3(50.5, 0, -14.1), Vector3(-14.0, 0, -14.1), Vector3(-14.0, 0, 3.8)]:
				pts.append(xf * p)
		pts.append(xf * Vector3(-12.0, 0, 7.7))
		return pts
	var zr := data.road_z(data.cut - 1)
	return PackedVector3Array([Vector3(data.road_x(0, data.cut - 1) + 4.0, 0, zr), Vector3(data.road_x(data.n, data.cut - 1) - 4.0, 0, zr)])

func _set_path(p: PackedVector3Array) -> void:
	path = p
	path_s = PackedFloat32Array([0.0])
	for k in range(1, p.size()):
		path_s.append(path_s[k - 1] + p[k - 1].distance_to(p[k]))

func _start_leg() -> void:
	li += 1
	if li >= legs.size():
		_done()
		return
	var nm: String = legs[li]
	var p := nm.split("_")
	var f := 0 if nm.contains("arch") else 1
	var pts := plain() if p[0].begins_with("plain") else crossing(f)
	if p[0] == "once":
		# on the page: one crossing, starting and ending 6 m from the mouths (the slow page lives about 175 s)
		var fn: Dictionary = data.funnels[f]
		var fp: PackedVector3Array = fn.pts
		var zl := data.line_z()
		var hw := TownData.LINE_HALF
		if fn.kind == "arch":
			pts = PackedVector3Array([Vector3(fp[0].x, 0, zl - hw - 6.0), Vector3(fp[0].x, 0, zl), Vector3(fp[3].x, 0, zl), Vector3(fp[3].x, 0, zl + hw + 6.0)])
		elif data.home:
			pts = PackedVector3Array([Vector3(fp[0].x, 0, zl - hw - 8.0), Vector3(fp[0].x, 0, zl - hw - 2.0)])
			pts.append_array(TownLine.gap_inner(fp[0].x, fp[3].x, zl))
			pts.append_array([Vector3(fp[3].x, 0, zl + hw + 2.0), Vector3(fp[3].x, 0, zl + hw + 7.0)])
		else:
			pts = PackedVector3Array([Vector3(fp[0].x - 4.0, 0, zl - hw - 2.0), Vector3(fp[0].x, 0, zl - hw - 2.0)])
			pts.append_array(TownLine.gap_inner(fp[0].x, fp[3].x, zl))
			pts.append_array([Vector3(fp[3].x, 0, zl + hw + 2.0), Vector3(fp[3].x + 4.0, 0, zl + hw + 2.0)])
	if p[0] == "plainwest":
		# the plain run east to west: the north-west blocks (the sample block) are built while it is timed
		pts = plain()
		pts.reverse()
	if p[0] == "plainshort":
		# on the page: a plain run as long as a crossing (the headless page is slow)
		var zr := data.road_z(data.cut - 1)
		var x0 := data.road_x(1, data.cut - 1) + 4.0
		pts = PackedVector3Array([Vector3(x0, 0, zr), Vector3(x0 + 72.0, 0, zr)])
	_set_path(pts)
	trip = 0
	turn_done = false
	_tag(nm + ":out")
	cur = {"leg": nm, "pace": p[1] if p.size() > 1 and p[0] != "turn" else "sprint", "frames_us": [], "slices_us": [], "crossings": [], "frames_cpu": [], "fun_us": [], "fun_cpu": [],
		"two_outside": 0, "not_whole_out": 0, "max_alive": 0}
	_place_at(0.0, 1.0)

func _place_at(s: float, dir: float) -> void:
	var a := _at(s)
	var b := _at(s + dir * 1.0)
	host.view("at:%f:%f:%f" % [a.x, a.z, atan2(-(b - a).x, -(b - a).z)])
	host.hold = false
	host.view_name = ""
	settle = 0
	settle_frames = 0
	frames_left = 0

func _at(s: float) -> Vector3:
	s = clampf(s, 0.0, path_s[path_s.size() - 1])
	for k in range(1, path.size()):
		if s <= path_s[k] or k == path.size() - 1:
			return path[k - 1].lerp(path[k], clampf((s - path_s[k - 1]) / maxf(0.001, path_s[k] - path_s[k - 1]), 0.0, 1.0))
	return path[path.size() - 1]

## Where the dog is along the path (the nearest point).
func _s_of(p: Vector3) -> float:
	var best := 1e9
	var bs := 0.0
	for k in range(1, path.size()):
		var a := path[k - 1]
		var ab := path[k] - a
		var L := ab.length()
		var t := clampf((Vector3(p.x, 0, p.z) - a).dot(ab) / (L * L), 0.0, 1.0)
		var d := Vector3(p.x, 0, p.z).distance_to(a + ab * t)
		if d < best:
			best = d
			bs = path_s[k - 1] + t * L
	return bs

var dir := 1.0
var cross: Dictionary = {}
var in_fun_prev := false

func _process(_dt: float) -> void:
	var now := Time.get_ticks_usec()
	var fr := now - last_t
	last_t = now
	var cn := TownStream.cpu_ns()
	var fcpu := (cn - last_cpu) / 1000
	last_cpu = cn
	if li < 0:
		_start_leg()
		return
	if li >= legs.size():
		return
	if settle < 40:
		# the dog stands at the start while its section settles (not timed)
		settle += 1
		host.drive = Vector3.ZERO
		settle_frames += 1
		if settle < 39 and not stream.settled() and settle > 30 and settle_frames < settle_max:
			settle = 30
		if settle == 40:
			stream.slice_us.clear()
			stream.slice_cpu.clear()
			stream.slice_tag.clear()
			stream.log_slices = true
			dir = 1.0
		return
	(cur.frames_us as Array).append(fr)
	(cur.frames_cpu as Array).append(fcpu)
	if fcpu > 6000:
		# a long frame by the thread's own clock: where she was and what fired (measuring only)
		var dp: Vector3 = host.dog.global_position
		var lp: Vector3 = host.home.to_local(dp) if host.get("home") else dp
		print("LONGFRAME leg=%s frame=%d cpu_ms=%.2f at=%s people=%d building=%s" % [str(cur.get("leg", "")), (cur.frames_cpu as Array).size(), fcpu / 1000.0, str(lp.snappedf(0.1)), (host.people as Array).size(), str(host.building != null)])
	if in_fun_prev:
		(cur.fun_us as Array).append(fr)
		(cur.fun_cpu as Array).append(fcpu)
	var dog: Dog = host.dog
	var p := dog.global_position
	var s := _s_of(p)
	var L := path_s[path_s.size() - 1]
	var nm: String = cur.leg
	# the turn-round case: at the funnel's middle, go back the way she came
	var fa := data.funnel_at(p)
	var in_fun := int(fa[0]) >= 0
	if nm.begins_with("turn") and in_fun and not turn_done:
		var fl: float = data.funnels[int(fa[0])].len
		if (dir > 0 and float(fa[1]) >= fl * 0.5) or (dir < 0 and float(fa[1]) <= fl * 0.5):
			turn_done = true
			dir = -dir
			cross["turned_at_s"] = snappedf(float(fa[1]), 0.1)
	# steer: aim 2.2 m ahead along the path
	var aim := _at(s + dir * 2.2)
	var d := aim - Vector3(p.x, 0, p.z)
	d.y = 0
	var pace: String = cur.pace
	host.drive = d.normalized() * (0.9 if pace == "trot" else 1.0)
	host.drive_run = pace == "sprint"
	# bookkeeping of the crossing
	var alive := stream.sec_alive()
	var both: bool = alive[0] > 0 and alive[1] > 0
	cur.max_alive = maxi(int(cur.max_alive), (1 if alive[0] > 0 else 0) + (1 if alive[1] > 0 else 0))
	if in_fun != in_fun_prev:
		_tag(nm + (":in" if in_fun else ":out"))
	if in_fun and not in_fun_prev:
		cross = {"dir": "south" if dir > 0 else "north", "enter_frame": (cur.frames_us as Array).size(), "slices_before": stream.slice_us.size(), "pace": pace}
	if in_fun:
		if stream.ready_frame > 0 and not cross.has("ready_s"):
			cross["ready_s"] = snappedf(float(fa[1]), 0.1)
			cross["ready_frames"] = stream.ready_frame
		if stream.letgo_frame > 0 and not cross.has("letgo_s"):
			cross["letgo_s"] = snappedf(float(fa[1]), 0.1)
	if not in_fun and in_fun_prev and not cross.is_empty():
		cross["exit_frame"] = (cur.frames_us as Array).size()
		cross["frames_in"] = int(cross.exit_frame) - int(cross.enter_frame)
		cross["here_whole_at_exit"] = stream.counts().here_whole
		cross["both_alive_at_exit"] = both
		cross["fun_len"] = snappedf(float(data.funnels[0 if nm.contains("arch") else 1].len), 0.1)
		(cur.crossings as Array).append(cross)
		cross = {}
	if not in_fun and both:
		cur.two_outside += 1
	if not in_fun and stream.counts().here_whole == 0:
		cur.not_whole_out += 1
	in_fun_prev = in_fun
	# the end of a leg of the trip
	var at_end := (dir > 0 and s >= L - 1.2) or (dir < 0 and s <= 1.2)
	# standing still because the funnel holds her for the build is not stuck
	stuck_t = stuck_t + 1.0 if p.distance_to(last_p) < 0.01 and host.pace_stop == last_stop else 0.0
	last_stop = host.pace_stop
	last_p = p
	if (cur.frames_us as Array).size() % 600 == 0:
		print("CROSSPOS leg=%s trip=%d dir=%d s=%.1f/%.1f p=%s fun=%s | toward=%d ahead_ready=%s let_go=%s alive=%s jobs=%d drops=%d key=%s planned=%s" % [nm, trip, int(dir), s, L, str(Item._v(p)), str(fa),
			stream.toward, str(stream.ahead_ready), str(stream.let_go), str(stream.sec_alive()), stream.jobs.size(), stream.drop_q.size(), stream.plan_key, stream._planned_for])
		for b in stream.blocks:
			if (b.whole != null or b.shell != null) and b.sec != stream.toward:
				print("  ALIVE %d,%d %s want=%d whole=%s ok=%s shell=%s in_sky=%s far=%s dropping=%s ring=%d" % [b.i, b.j, b.kind, b.want, str(b.whole != null), str(b.whole_ok), str(b.shell != null), str(b.in_sky), str(b.far != null), str(b.dropping), stream.ring_of(b)])
	if (cur.frames_us as Array).size() > 20000:
		cur["gave_up_at"] = Item._v(p)
		_end_leg()
		return
	if stuck_t > 240:
		cur["stuck_at"] = Item._v(p)
		at_end = true
		stuck_t = 0
	if at_end:
		if nm.begins_with("once"):
			# one crossing north to south (the slow page lives about 175 s)
			_end_leg()
			return
		if nm.begins_with("plain") or nm.begins_with("turn"):
			trip += 1
			if trip >= (1 if nm.begins_with("turn") else 2):
				_end_leg()
				return
			dir = -dir
		else:
			if dir < 0:
				trip += 1
			if trip >= trips:
				_end_leg()
				return
			dir = -dir

func _end_leg() -> void:
	host.drive = Vector3.ZERO
	stream.log_slices = false
	var fu: Array = cur.frames_us
	var sl: Array = stream.slice_us.duplicate()
	var fc: Array = cur.frames_cpu
	var sc: Array = stream.slice_cpu.duplicate()
	var r := {"leg": cur.leg, "frames": fu.size(), "worst_ms": _ms(_mx(fu)), "p99_ms": _ms(_pc(fu, 0.99)), "median_ms": _ms(_pc(fu, 0.5)),
		"cpu_worst_ms": _ms(_mx(fc)), "cpu_p99_ms": _ms(_pc(fc, 0.99)), "cpu_median_ms": _ms(_pc(fc, 0.5)),
		"in_funnel_frames": (cur.fun_us as Array).size(), "in_funnel_worst_ms": _ms(_mx(cur.fun_us)), "in_funnel_p99_ms": _ms(_pc(cur.fun_us, 0.99)),
		"in_funnel_cpu_worst_ms": _ms(_mx(cur.fun_cpu)), "in_funnel_cpu_p99_ms": _ms(_pc(cur.fun_cpu, 0.99)),
		"slices": sl.size(), "slice_max_ms": _ms(_mx(sl)), "slice_p99_ms": _ms(_pc(sl, 0.99)), "slices_over_4ms": sl.filter(func(v): return v > 4000).size(),
		"cpu_slice_max_ms": _ms(_mx(sc)), "cpu_slice_p99_ms": _ms(_pc(sc, 0.99)), "cpu_slices_over_4ms": sc.filter(func(v): return v > 4000).size(),
		"cpu_big_slices": _big(sc, stream.slice_tag),
		"cpu_top_slices": _top(sc, stream.slice_tag),
		"two_sections_outside_funnel_frames": cur.two_outside, "frames_out_of_funnel_in_unbuilt_block": cur.not_whole_out,
		"max_sections_alive": cur.max_alive, "crossings": cur.crossings, "pace_held_frames": host.pace_held, "pace_stop_frames": host.pace_stop}
	if cur.has("stuck_at"):
		r["stuck_at"] = cur.stuck_at
	# the worst five frames and the slices over 4 ms, for the notes
	var sorted_f := fu.duplicate()
	sorted_f.sort()
	r["worst5_ms"] = sorted_f.slice(maxi(0, sorted_f.size() - 5)).map(func(v): return _ms(v))
	out.append(r)
	print("CROSSLEG " + JSON.stringify(r))
	stream.slice_us.clear()
	stream.slice_cpu.clear()
	stream.slice_tag.clear()
	_start_leg()

## The slices over 2.5 ms of CPU, by what they were: [tag, count, longest ms].
## The longest slices by kind (the five worst kinds by CPU): measuring only.
static func _top(sc: Array, tags: Array) -> Array:
	var by := {}
	for k in sc.size():
		var t: String = tags[k] if k < tags.size() else "?"
		t = t.rstrip("0123456789 ")
		if not by.has(t):
			by[t] = [t, 0, 0.0]
		by[t][1] += 1
		by[t][2] = maxf(by[t][2], float(sc[k]) / 1000.0)
	var out := by.values()
	out.sort_custom(func(a, b): return a[2] > b[2])
	return out.slice(0, 6)

static func _big(sc: Array, tags: Array) -> Array:
	var by := {}
	for k in sc.size():
		if int(sc[k]) > 2500:
			var t: String = tags[k] if k < tags.size() else "?"
			if not by.has(t):
				by[t] = [t, 0, 0.0]
			by[t][1] += 1
			by[t][2] = maxf(by[t][2], float(sc[k]) / 1000.0)
	var out := by.values()
	out.sort_custom(func(a, b): return a[2] > b[2])
	return out.slice(0, 12)

## On the page: which leg, and in a funnel or not, for the page's own frame meter (the "worst" pill's).
func _tag(t: String) -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.bbCrossTag = '%s';" % t, true)

func _done() -> void:
	_tag("done")
	var js := JSON.stringify({"legs": out, "load": _load(), "wall_s": (Time.get_ticks_msec() - started_ms) / 1000.0, "budget_us": stream.budget_us})
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.bbCross = %s;" % js, true)
	else:
		print("TOWNCROSS " + js)
		get_tree().quit()

func _load() -> String:
	if OS.has_feature("web"):
		return ""
	var f := FileAccess.open("/proc/loadavg", FileAccess.READ)
	return f.get_line() if f else ""

static func _ms(us) -> float:
	return snappedf(float(us) / 1000.0, 0.01)

static func _mx(a: Array) -> int:
	var m := 0
	for v in a:
		m = maxi(m, int(v))
	return m

static func _pc(a: Array, q: float) -> int:
	if a.is_empty():
		return 0
	var b := a.duplicate()
	b.sort()
	return int(b[mini(b.size() - 1, int(b.size() * q))])
