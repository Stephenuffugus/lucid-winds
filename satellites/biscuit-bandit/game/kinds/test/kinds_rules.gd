extends Node
## The KINDS lane's headless rule tests (test/kinds-rules.mjs runs them):
##   godot --headless --fixed-fps 60 --path <proj> res://kinds/test/kinds_rules.tscn [-- --only=a,b]
## One "RESULT {json}" line per case, "DONE" at the end.

const KB := preload("res://kinds/kind_body.gd")
const DB := preload("res://scripts/dog_body.gd")
var only := ""
var extra := {}

func _ready() -> void:
	get_tree().create_timer(400.0, true, false, true).timeout.connect(func():
		print("RESULT " + JSON.stringify({"case": "watchdog", "pass": false}))
		print("DONE")
		get_tree().quit(2))
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7)
	await get_tree().process_frame
	var cases := ["kinds_build", "ginger_exact", "ground", "stride_rates", "moves_kind", "temper_data", "cheap_body", "town_dog_patch", "town_dog_hello", "choice_boot", "choose_scene", "choose_no_overlap", "green_second_one", "dog_hello_side", "street_example", "bulldog_build"]
	for c in cases:
		if only != "" and only.split(",").find(c) < 0:
			continue
		var r: Dictionary = await call("case_" + c)
		r["case"] = c
		print("RESULT " + JSON.stringify(r))
		for n in get_children():
			n.queue_free()
		await get_tree().process_frame
	print("DONE")
	get_tree().quit()

func _mk(id: String, cheap := false) -> Node3D:
	var b: Node3D = KB.make_dog(id, cheap)
	var holder := Node3D.new()
	add_child(holder)
	holder.add_child(b)
	return b

func shapes_ids() -> Array:
	var out := []
	for k in DogKinds.KINDS:
		if k.get("body_kind", "shapes") == "shapes":
			out.append(k["id"])
	return out

## The skinned position of every vertex whose first bone is in `bones` (body frame).
func skinned_low(b: Node3D, bones: Array) -> float:
	var M := []
	for i in b._G.size():
		M.append(b._G[i] * b._rest_inv[i])
	var lo := INF
	for k in b._V.size():
		var bi: int = b._BI[k * 4]
		if not bones.has(bi):
			continue
		var w0: float = b._BW[k * 4]
		var p: Vector3 = (M[bi] as Transform3D) * b._V[k] * w0
		if w0 < 1.0:
			p += (M[b._BI[k * 4 + 1]] as Transform3D) * b._V[k] * (1.0 - w0)
		lo = minf(lo, p.y)
	return lo

func paw_bones(b: Node3D) -> Array:
	return [b.B["paw0"], b.B["paw1"], b.B["paw2"], b.B["paw3"]]

func body_bones(b: Node3D) -> Array:
	return [b.B["root"]]

const CONTRACT := ["mouth", "head", "gait", "wag", "jaw_open", "heavy", "head_extra"]
const CONTRACT_F := ["set_gait", "animate", "do_bark", "land", "set_channels"]

func case_kinds_build() -> Dictionary:
	var out := {}
	var ok := true
	var n := 0
	for id in shapes_ids():
		var row := {}
		for ch in [false, true]:
			var b := _mk(id, ch)
			await get_tree().process_frame
			var miss := []
			for p in CONTRACT:
				if b.get(p) == null:
					miss.append(p)
			for f in CONTRACT_F:
				if not b.has_method(f):
					miss.append(f)
			if not (b.mouth is Node3D) or not (b.head is Node3D):
				miss.append("sockets")
			b.set_channels({"tail_height": 0.5, "tail_wag": 0.8, "unknown_key": "x"})
			b.animate(1.0 / 60.0, 1.0, 0.5, false, false, false)
			row["cheap" if ch else "full"] = b.tris
			if not miss.is_empty():
				row["missing"] = miss
				ok = false
			b.get_parent().queue_free()
		out[id] = row
		n += 1
	var hero_kind: Dictionary = DogKinds.get_kind("painted")
	return {"pass": ok and n >= 16 and DogKinds.KINDS.size() >= 17, "kinds_of_shapes": n, "kinds_all": DogKinds.KINDS.size(), "first": DogKinds.FIRST, "painted_body": hero_kind.get("body_kind", ""), "tris": out}

## Today's dog as a kind is today's dog: the same mesh, byte for byte, and the same pose every frame.
func case_ginger_exact() -> Dictionary:
	var a := _mk("ginger")
	var holder := Node3D.new()
	add_child(holder)
	var b: Node3D = DB.new()
	holder.add_child(b)
	await get_tree().process_frame
	# brief 133: every triangle but the eyes' is today's dog's, byte for byte (the eyes are the kinds' dark beads)
	var ta := _tris_but_eyes(a)
	var tb := _tris_but_eyes(b)
	var extra := ta.size() - tb.size()
	var same_mesh: bool = extra >= 0 and ta.slice(0, tb.size()) == tb
	var eyes_new: bool = a._C.size() > 0 and a.eye_tag.size() == 2
	var worst := 0.0
	var speeds := [0.0, 1.0, 3.0, 6.5, 2.0, 0.0]
	for f in 360:
		var sp: float = speeds[f / 60]
		var chn := {"tail_height": sin(f * 0.05), "tail_wag": 0.7, "tail_rate": 3.0, "ear_alert": 1.0 if f > 200 else 0.0, "blink": 0.0}
		for d in [a, b]:
			d.set_channels(chn)
			d.animate(1.0 / 60.0, sp, 0.6, f > 300, false, false)
		for i in a._G.size():
			if i == a.B["ear_r1"] or i == a.B["ear_r2"]:
				continue    # brief 133: the ginger carries its right ear up (data: ear_up_r)
			worst = maxf(worst, (a._G[i].origin - b._G[i].origin).length())
	return {"pass": same_mesh and eyes_new and worst < 1e-5 and tb.size() > 1000, "same_mesh_but_eyes": same_mesh, "own_face_tris": extra, "tris": [a.tris, b.tris], "tris_compared": tb.size(), "worst_bone_m_but_right_ear": worst}

## Every triangle not hanging wholly from an eye or a pupil bone, as [corners, colours, bones].
func _tris_but_eyes(b: Node3D) -> Array:
	var eyes := {}
	for nm in ["eye_l", "eye_r", "pupil_l", "pupil_r"]:
		eyes[int(b.B[nm])] = true
	var out := []
	for t in range(0, b._I.size(), 3):
		var all := true
		var row := []
		for k in 3:
			var v: int = b._I[t + k]
			if not eyes.has(b._BI[v * 4]):
				all = false
			row.append([b._V[v], b._C[v], b._BI[v * 4], b._BW[v * 4]])
		if not all:
			out.append(row)
	return out

## Every kind's paws meet the ground in every gait (no kind floats or sinks), the
## body never goes into the ground, and in a sit and lying down it rests on it.
func case_ground() -> Dictionary:
	var ref := _mk("ginger")
	await get_tree().process_frame
	var out := {}
	var ok := true
	var gaits := {"stand": 0.0, "walk": 1.2, "trot": 3.4, "gallop": 6.8}
	var refrow := {}
	var ids := shapes_ids()
	ids.erase("ginger")
	ids.push_front("ginger")
	for id in ids:
		for ch in [false, true]:
			var b := _mk(id, ch)
			await get_tree().process_frame
			var s: float = b.sz
			var row := {}
			for gname in gaits:
				var sp: float = gaits[gname]
				var worst := 0.0
				var lo_min := INF
				var lo_max := -INF
				var body_lo := INF
				for f in 150:
					b.set_channels({"tail_height": 0.3, "tail_wag": 0.5})
					b.animate(1.0 / 60.0, sp, 0.5, false, false, false)
					ref.set_channels({"tail_height": 0.3, "tail_wag": 0.5})
					ref.phase = b.phase
					ref.animate(0.0, sp, 0.5, false, false, false)
					if f < 40:
						continue
					var lo: float = skinned_low(b, paw_bones(b)) / s
					lo_min = minf(lo_min, lo)
					lo_max = maxf(lo_max, lo)
					body_lo = minf(body_lo, skinned_low(b, body_bones(b)) / s)
				# over a stride the lowest paw meets the ground as today's dog's does (in her
				# size: within 8 mm a metre of withers), and nothing of the body goes under it
				if id == "ginger" and not ch:
					refrow[gname] = [lo_min, lo_max]
				var rr: Array = refrow[gname]
				# the float between contacts may differ only by the kind's own bounce number
				var bk := float(b.K["gait"]["bounce"])
				var up := 0.008 + 0.03 * maxf(0.0, bk - 1.0)
				var dn := 0.008 + 0.03 * maxf(0.0, 1.0 - bk)
				var g_ok := absf(lo_min - float(rr[0])) < 0.008 and lo_max < float(rr[1]) + up and lo_max > float(rr[1]) - dn and body_lo > -0.01
				row[gname] = [snappedf(lo_min, 0.001), snappedf(lo_max, 0.001), snappedf(body_lo, 0.001)]
				if not g_ok:
					ok = false
					row[gname + "_bad"] = true
			# sit and lie: rest ON the ground
			for f in 90:
				b.animate(1.0 / 60.0, 0.0, 0.5, true, false, false)
			var sit_lo: float = skinned_low(b, paw_bones(b)) / s
			var sit_body: float = skinned_low(b, body_bones(b)) / s
			b.set_channels({"lie": 1.0})
			for f in 90:
				b.animate(1.0 / 60.0, 0.0, 0.5, false, false, false)
			var lie_body: float = skinned_low(b, body_bones(b)) / s
			row["sit"] = [snappedf(sit_lo, 0.001), snappedf(sit_body, 0.001)]
			row["lie_body"] = snappedf(lie_body, 0.001)
			if sit_lo < -0.055 or sit_lo > 0.03 or sit_body < -0.02 or lie_body < -0.07 or lie_body > 0.02:
				ok = false
				row["rest_bad"] = true
			out[id + ("_cheap" if ch else "")] = row
			b.get_parent().queue_free()
	return {"pass": ok, "today": refrow, "kinds": out}

## Stride rate follows leg length: the shorter the legs, the faster they go.
func case_stride_rates() -> Dictionary:
	var rows := []
	for id in shapes_ids():
		var b := _mk(id)
		await get_tree().process_frame
		# measured: strides in two seconds at a trot
		var turns := 0.0
		var last: float = b.phase
		for f in 120:
			b.animate(1.0 / 60.0, 3.4, 0.5, false, false, false)
			turns += fposmod(b.phase - last, 1.0)
			last = b.phase
		rows.append([id, snappedf(b.leg_m, 0.01), snappedf(turns / 2.0, 0.01), snappedf(b.stride_rate(3.4), 0.01)])
		b.get_parent().queue_free()
	rows.sort_custom(func(x, y): return x[1] < y[1])
	var mono := true
	for i in range(1, rows.size()):
		if rows[i][2] > rows[i - 1][2] + 0.01:
			mono = false
	var measured_ok := true
	for r in rows:
		if absf(r[2] - r[3]) > 0.1:
			measured_ok = false
	var by := {}
	for r in rows:
		by[r[0]] = r[2]
	var ratio: float = by["sausage"] / by["hound"]
	return {"pass": mono and measured_ok and ratio > 2.0, "monotonic": mono, "measured_matches": measured_ok, "sausage_over_hound": snappedf(ratio, 0.01), "rows": rows}

## Each kind moves like itself, from its numbers: the bounce, the back end's swing, how the
## ears and the tail follow, prick ears stay up, the wide sit and the folded sit.
func case_moves_kind() -> Dictionary:
	var rows := {}
	for id in shapes_ids():
		# the same kind with its bounce set to 1: what its own number adds or takes away
		var b1 := _mk(id)
		await get_tree().process_frame
		b1.K["gait"]["bounce"] = 1.0
		var lo1 := INF
		var hi1 := -INF
		for f in 180:
			b1.set_channels({"tail_height": 0.3, "tail_wag": 0.6, "tail_rate": 4.0})
			b1.animate(1.0 / 60.0, 3.4, 0.6, false, false, false)
			if f >= 60:
				lo1 = minf(lo1, b1.model.position.y / b1.sz)
				hi1 = maxf(hi1, b1.model.position.y / b1.sz)
		b1.get_parent().queue_free()
		var b := _mk(id)
		await get_tree().process_frame
		var s: float = b.sz
		var ylo := INF
		var yhi := -INF
		var yaw_lo := INF
		var yaw_hi := -INF
		var ear_lo := INF
		var ear_hi := -INF
		var tail_lo := INF
		var tail_hi := -INF
		var tip_below := 0
		var et := String(b.K["ears"])
		for f in 180:
			b.set_channels({"tail_height": 0.3, "tail_wag": 0.6, "tail_rate": 4.0})
			b.animate(1.0 / 60.0, 3.4, 0.6, false, false, false)
			if f < 60:
				continue
			var y: float = b.model.position.y / s
			ylo = minf(ylo, y)
			yhi = maxf(yhi, y)
			yaw_lo = minf(yaw_lo, b.model.rotation.y)
			yaw_hi = maxf(yaw_hi, b.model.rotation.y)
			var e1: Transform3D = b._G[b.B["ear_r1"]]
			var e2: Transform3D = b._G[b.B["ear_r2"]]
			var ea: float = b.ears[1].rotation.z
			ear_lo = minf(ear_lo, ea)
			ear_hi = maxf(ear_hi, ea)
			var tw: float = b._G[b.B["tail4"]].origin.x / s
			tail_lo = minf(tail_lo, tw)
			tail_hi = maxf(tail_hi, tw)
			if (et == "prick" or et == "bat") and e2.origin.y < e1.origin.y:
				tip_below += 1
		# sit
		for f in 90:
			b.animate(1.0 / 60.0, 0.0, 0.5, true, false, false)
		var splay: float = absf(b.hips[3].rotation.z)
		var pitch: float = b.model.rotation.x
		rows[id] = {"bounce": snappedf(yhi - ylo, 0.0001), "bounce_at_1": snappedf(hi1 - lo1, 0.0001), "bounce_k": b.K["gait"]["bounce"], "swing": snappedf(yaw_hi - yaw_lo, 0.001), "ear_swing": snappedf(ear_hi - ear_lo, 0.001),
			"tail_swing": snappedf(tail_hi - tail_lo, 0.001), "prick_tip_below": tip_below, "sit_splay": snappedf(splay, 0.01), "sit_pitch": snappedf(pitch, 0.01),
			"turn": b.K["gait"]["turn"], "sit": b.K["gait"]["sit"]}
		b.get_parent().queue_free()
	var ok := true
	var why := []
	# bounce follows the kind's number (a terrier bounces more than its legs alone, a whippet less)
	for id in rows:
		var k: float = rows[id]["bounce_k"]
		var dd: float = rows[id]["bounce"] - rows[id]["bounce_at_1"]
		if (k > 1.05 and dd < 0.002 * (k - 1.0)) or (k < 0.95 and dd > -0.002 * (1.0 - k)):
			ok = false; why.append("bounce " + id)
	if rows["corgi"]["swing"] <= rows["whippet"]["swing"] * 1.5:
		ok = false; why.append("swing")
	if rows["hound"]["ear_swing"] <= rows["shepherd"]["ear_swing"] * 2.0:
		ok = false; why.append("ears")
	for id in rows:
		if rows[id]["prick_tip_below"] > 0:
			ok = false; why.append("prick " + id)
	if rows["bulldog"]["sit_splay"] < rows["collie"]["sit_splay"] + 0.25:
		ok = false; why.append("wide sit")
	if rows["whippet"]["sit_pitch"] < rows["collie"]["sit_pitch"] + 0.08:
		ok = false; why.append("fold sit")
	if rows["spaniel"]["tail_swing"] <= rows["pug"]["tail_swing"] * 1.5:
		ok = false; why.append("tail")
	return {"pass": ok, "why": why, "rows": rows}

func case_temper_data() -> Dictionary:
	var ok := true
	var rows := {}
	for k in DogKinds.KINDS:
		var t := DogKinds.temper(k["id"])
		for key in ["bold", "lively", "greedy", "friendly"]:
			if not t.has(key) or float(t[key]) < 0.0 or float(t[key]) > 1.0:
				ok = false
		rows[k["id"]] = [t["bold"], t["lively"], t["greedy"], t["friendly"], DogKinds.bark_pitch(k["id"])]
	return {"pass": ok, "bold_lively_greedy_friendly_bark": rows}

## A coarse silhouette from behind (the player's view of a dog walking away): every
## skinned triangle splatted onto a grid, the dog scaled to the grid's height.
func sil_behind(b: Node3D, n := 40) -> PackedByteArray:
	var M := []
	for i in b._G.size():
		M.append(b._G[i] * b._rest_inv[i])
	var P := PackedVector3Array()
	P.resize(b._V.size())
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for k in b._V.size():
		var bi: int = b._BI[k * 4]
		var w0: float = b._BW[k * 4]
		var p: Vector3 = (M[bi] as Transform3D) * b._V[k] * w0
		if w0 < 1.0:
			p += (M[b._BI[k * 4 + 1]] as Transform3D) * b._V[k] * (1.0 - w0)
		P[k] = p
		lo = Vector2(minf(lo.x, p.x), minf(lo.y, p.y))
		hi = Vector2(maxf(hi.x, p.x), maxf(hi.y, p.y))
	var g := PackedByteArray()
	g.resize(n * n)
	var span := maxf(hi.y - lo.y, hi.x - lo.x) * 1.05
	var cx := (lo.x + hi.x) * 0.5
	for t in range(0, b._I.size(), 3):
		var a: Vector3 = P[b._I[t]]
		var bb: Vector3 = P[b._I[t + 1]]
		var c: Vector3 = P[b._I[t + 2]]
		for w in [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0], [0.34, 0.33, 0.33], [0.5, 0.5, 0.0], [0.0, 0.5, 0.5], [0.5, 0.0, 0.5]]:
			var q: Vector3 = a * w[0] + bb * w[1] + c * w[2]
			var ix := int((q.x - cx) / span * n + n * 0.5)
			var iy := int((q.y - lo.y) / span * n)
			if ix >= 0 and ix < n and iy >= 0 and iy < n:
				g[iy * n + ix] = 1
	return g

func _iou(a: PackedByteArray, b: PackedByteArray) -> float:
	var i := 0
	var u := 0
	for k in a.size():
		if a[k] or b[k]:
			u += 1
			if a[k] and b[k]:
				i += 1
	return float(i) / maxf(1.0, float(u))

## The cheap body (a town dog): under 2,500 triangles, one surface (one draw call plus its
## shadow), the same outline from behind as the full body, ears and tail that move, the same stride.
func case_cheap_body() -> Dictionary:
	var rows := {}
	var ok := true
	for id in shapes_ids():
		var full := _mk(id, false)
		var ch := _mk(id, true)
		await get_tree().process_frame
		var ear_lo := INF
		var ear_hi := -INF
		var tail_lo := INF
		var tail_hi := -INF
		for f in 120:
			for d in [full, ch]:
				d.set_channels({"tail_height": 0.3, "tail_wag": 0.8, "tail_rate": 5.0})
				d.animate(1.0 / 60.0, 3.4, 0.6, false, false, false)
			if f > 40:
				var ea: float = (ch._G[ch.B["ear_r2"]] as Transform3D).origin.x
				ear_lo = minf(ear_lo, ea)
				ear_hi = maxf(ear_hi, ea)
				var tx: float = (ch._G[ch.B["tail4"]] as Transform3D).origin.x
				tail_lo = minf(tail_lo, tx)
				tail_hi = maxf(tail_hi, tx)
		var iou := _iou(sil_behind(full), sil_behind(ch))
		var surfaces: int = ch.mesh_inst.mesh.get_surface_count() if ch.mesh_inst else -1
		var row := {"tris": ch.tris, "full_tris": full.tris, "surfaces": surfaces, "iou_behind": snappedf(iou, 0.01),
			"ear_moves_m": snappedf(ear_hi - ear_lo, 0.001), "tail_moves_m": snappedf(tail_hi - tail_lo, 0.001),
			"same_stride": absf(full.phase - ch.phase) < 0.001, "shadow": ch.mesh_inst.cast_shadow if ch.mesh_inst else -1}
		if ch.tris >= 2500 or surfaces != 1 or iou < 0.8 or ear_hi - ear_lo < 0.0005 or tail_hi - tail_lo < 0.01 or not row["same_stride"]:
			ok = false
			row["bad"] = true
		rows[id] = row
		full.get_parent().queue_free()
		ch.get_parent().queue_free()
	return {"pass": ok, "kinds": rows}

const FAKE := preload("res://kinds/test/fake_player.gd")
const FRIENDLY := ["stand", "wander", "sniff", "sun", "sit", "notice", "circle", "bow", "run", "wait_chase", "shy", "come_round", "yap", "hide", "thump", "spin", "trot_up"]

func _ground_plane() -> void:
	var sb := StaticBody3D.new()
	var cs := CollisionShape3D.new()
	var bx := BoxShape3D.new()
	bx.size = Vector3(60, 1, 60)
	cs.shape = bx
	cs.position = Vector3(0, -0.5, 0)
	sb.add_child(cs)
	add_child(sb)

## A town dog never leaves its patch, and never comes within a snout of the player's dog
## except while greeting her: a minute of game time, her walking back and forth through it.
func case_town_dog_patch() -> Dictionary:
	_ground_plane()
	var pl: Node3D = FAKE.new()
	add_child(pl)
	pl.global_position = Vector3(-6, 0, 0.4)
	pl.path = [Vector3(6, 0, 0.4), Vector3(0.5, 0, 0.0), Vector3(-6, 0, -1.0), Vector3(0, 0, 2.5), Vector3(1.0, 0, -0.5)]
	pl.speed = 2.4
	var dogs := []
	for id in ["spotted", "whippet", "tiny_fluffy", "hound", "terrier", "mop"]:
		dogs.append(TownDog.place(self, id, Vector3.ZERO, 3.0))
	await get_tree().physics_frame
	var worst_out := 0.0
	var nearest := INF
	var states := {}
	var last := {}
	var max_step := 0.0
	for f in 3600:
		await get_tree().physics_frame
		for d in dogs:
			if last.has(d):
				max_step = maxf(max_step, (d.global_position - last[d]).length())
			last[d] = d.global_position
			var o: Vector3 = d.global_position - d.patch
			o.y = 0
			worst_out = maxf(worst_out, o.length() - d.radius)
			var q: Vector3 = d.global_position - pl.global_position
			q.y = 0
			if d.greet_t <= 0.0:
				nearest = minf(nearest, q.length() - d.snout())
			states[d.state] = true
	var friendly := true
	for st in states:
		if not FRIENDLY.has(st):
			friendly = false
	return {"pass": worst_out < 0.01 and nearest > -0.01 and friendly and max_step < 0.1, "largest_step_in_a_frame_m": snappedf(max_step, 0.001), "worst_outside_patch_m": snappedf(worst_out, 0.001), "nearest_minus_snout_m": snappedf(nearest, 0.001), "states_seen": states.keys(), "friendly_only": friendly}

## A hello, by temper: circle and sniff, then a play bow and a run to be chased (bold and
## lively), backing off and coming round when she sits (shy), yaps and hiding behind legs
## (tiny), only a thumping tail (old). Nothing but friendly states.
func case_town_dog_hello() -> Dictionary:
	_ground_plane()
	var out := {}
	var ok := true
	for id in ["spotted", "whippet", "tiny_fluffy", "great_shaggy"]:
		var pl: Node3D = FAKE.new()
		add_child(pl)
		var legs := Node3D.new()
		legs.add_to_group("greetable")
		add_child(legs)
		legs.global_position = Vector3(2.0, 0, -1.5)
		var d: Node3D = TownDog.place(self, id, Vector3.ZERO, 3.0)
		pl.global_position = Vector3(0, 0, 1.6)
		for f in 30:
			await get_tree().physics_frame
		d.on_dog_hello(pl)
		var bow_max := 0.0
		var lie_max := 0.0
		var wag_max := 0.0
		var ear_back := 0.0
		var circled := false
		var her_min := INF
		for f in 600:
			await get_tree().physics_frame
			bow_max = maxf(bow_max, float(d._ch.get("bow", 0.0)))
			lie_max = maxf(lie_max, float(d._ch.get("lie", 0.0)))
			wag_max = maxf(wag_max, float(d._ch.get("tail_wag", 0.0)))
			ear_back = minf(ear_back, float(d._ch.get("ear_l", 0.0)))
			if d.state == "circle":
				circled = true
			if d.state in ["yap", "spin"]:
				her_min = minf(her_min, (d.global_position - pl.global_position).length())
			if f == 260 and id == "whippet":
				pl.sitting = true
		var hide_d: float = (d.global_position - legs.global_position).length()
		var her_d: float = (d.global_position - pl.global_position).length()
		var row := {"states": d.log_states, "bow": snappedf(bow_max, 0.01), "lie": snappedf(lie_max, 0.01), "wag": snappedf(wag_max, 0.01),
			"ears_back": snappedf(ear_back, 0.01), "barks": d.barks, "circled": circled, "near_legs_m": snappedf(hide_d, 0.01), "near_her_m": snappedf(her_d, 0.01), "nearest_her_in_its_hello_m": snappedf(her_min, 0.01)}
		var good := circled
		match id:
			"spotted": good = good and bow_max > 0.9 and d.log_states.has("run")
			"whippet": good = good and d.log_states.has("shy") and d.log_states.has("come_round") and ear_back < -0.5
			"tiny_fluffy": good = good and d.barks >= 2 and d.log_states.has("spin") and not d.log_states.has("hide") and her_min < 1.2
			"great_shaggy": good = good and d.log_states.has("thump") and lie_max > 0.8 and wag_max > 0.7
		for st in d.log_states:
			if not FRIENDLY.has(st):
				good = false
		row["ok"] = good
		ok = ok and good
		out[id] = row
		d.queue_free()
		pl.queue_free()
		legs.queue_free()
		await get_tree().physics_frame
	return {"pass": ok, "kinds": out}

## A player with no saved choice starts on the choosing scene; once chosen, on the game.
func case_choice_boot() -> Dictionary:
	var had := KindsDress.saved()
	KindsDress.clear_choice()
	var first_new := KindsDress.first_scene("res://kinds/dogs_green.tscn")
	var cur_new := KindsDress.current()
	KindsDress.save_choice("pug")
	var first_after := KindsDress.first_scene("res://kinds/dogs_green.tscn")
	var saved_now := KindsDress.saved()
	KindsDress.clear_choice()
	if had != "":
		KindsDress.save_choice(had)
	# brief 133: WORLD's one call: open_chooser over a place, choose, the ONE value comes back, the chooser goes
	var place := Node3D.new()
	add_child(place)
	var lens := Camera3D.new()
	place.add_child(lens)
	lens.current = true
	var got := [""]
	var sc: Node = KindsDress.open_chooser(place, func(k: String): got[0] = k)
	await get_tree().process_frame
	sc.step(3)
	var want_kind: String = sc.current()
	sc.choose()
	await get_tree().create_timer(1.2).timeout
	var gone := not is_instance_valid(sc) or sc.is_queued_for_deletion()
	var lens_back := lens.current
	var saved_after := KindsDress.saved()
	place.queue_free()
	KindsDress.clear_choice()
	if had != "":
		KindsDress.save_choice(had)
	var ok := first_new == KindsDress.CHOOSE_SCENE and cur_new == DogKinds.FIRST and first_after == "res://kinds/dogs_green.tscn" and saved_now == "pug" and ResourceLoader.exists(KindsDress.CHOOSE_SCENE)
	ok = ok and got[0] == want_kind and saved_after == want_kind and gone and lens_back
	return {"pass": ok, "new_player_opens": first_new, "default_kind": cur_new, "after_choosing_opens": first_after, "saved": saved_now,
		"open_chooser_returned": got[0], "chooser_gone": gone, "lens_back": lens_back}

## The chooser: starts on the painted ginger, moves along, the front one becomes a full body,
## every button at least 48 px, choosing saves the kind, the row stays inside the budget.
func case_choose_scene() -> Dictionary:
	var had := KindsDress.saved()
	var sc: Node3D = load("res://kinds/choose.tscn").instantiate()
	sc.next_scene = ""
	add_child(sc)
	await get_tree().process_frame
	var start: String = sc.current()
	sc.step(1)
	for f in 40:
		await get_tree().process_frame
	var second: String = sc.current()
	sc.step(-9)
	for f in 40:
		await get_tree().process_frame
	var back: String = sc.current()
	var full_built: Array = sc.full_bodies.keys()
	var vp := Vector2(844, 390)
	sc.ui.size = vp
	var rr: Dictionary = sc.ui.rects()
	var small := []
	for k in rr:
		var r: Rect2 = rr[k]
		if r.size.x < 48.0 or r.size.y < 48.0:
			small.append(k)
	# what is drawn at rest: the visible bodies' triangles
	var tris := 0
	var shown := 0
	for i in sc.ids.size():
		if not sc.holders[i].visible:
			continue
		for b in sc.holders[i].get_children():
			if b.visible and b.get("tris") != null:
				tris += int(b.tris)
				shown += 1
	sc.step(3)
	for f in 30:
		await get_tree().process_frame
	var pick: String = sc.current()
	sc.choose()
	var saved_now := KindsDress.saved()
	sc.queue_free()
	KindsDress.clear_choice()
	if had != "":
		KindsDress.save_choice(had)
	var ok: bool = start == DogKinds.FIRST and second == sc.ids[1] and back == DogKinds.FIRST and small.is_empty() and saved_now == pick and full_built.size() >= 1 and tris < 40000
	return {"pass": ok, "starts_on": start, "next": second, "back_to": back, "full_bodies_built": full_built, "buttons_px": rr.keys().map(func(k): return [k, (rr[k] as Rect2).size]), "too_small": small,
		"bodies_drawn": shown, "row_tris": tris, "picked": pick, "saved": saved_now}

## Choose your dog, as the first screen (brief 126): with EVERY kind in front in turn, at 844 x 390,
## no two dogs' screen boxes overlap (each box from every third vertex of its mesh at rest, turned and
## placed as it stands), the front dog is about half the screen's height, its top is in the upper third
## (no empty band) and its feet are clear of the marks and the button; at most three dogs are drawn.
func case_choose_no_overlap() -> Dictionary:
	# brief 133: both ways up (844 x 390 and 390 x 844). For every kind in front: no two dogs overlap; the
	# front dog whole in the frame, under the dots, above the marks; its mat ends above the marks; the three
	# marks in a row UNDER the mat, each at least 28 px tall, clear of the mat, the dogs and the button; the
	# button covers nothing; the arrows cover no dog; held sideways, the five leads on their pegs whole in
	# the frame; held upright, no lead cut by the frame's edge.
	var had := KindsDress.saved()
	var sc: Node3D = load("res://kinds/choose.tscn").instantiate()
	sc.next_scene = ""
	add_child(sc)
	await get_tree().process_frame
	var bad := []
	var rows := {}
	var leads_seen := {}
	for wh: Vector2 in [Vector2(844, 390), Vector2(390, 844)]:
		var W: float = wh.x
		var H: float = wh.y
		var tag := "%dx%d" % [W, H]
		sc.ui.size = wh
		var rr: Dictionary = sc.ui.rects()
		var mk: Rect2 = sc.ui.marks_rect()
		var btn: Rect2 = rr["choose"]
		if mk.size.y < 28.0 or mk.end.y > btn.position.y - 4.0:
			bad.append([tag, "marks", mk, btn])
		for i in sc.ids.size():
			sc.index = i
			sc.slide = float(i)
			sc._cam_d = sc._dist_for(i)
			sc._mat.scale = Vector3(sc.mat_r(i), 1.0, sc.mat_r(i))
			for f in 3:
				await get_tree().process_frame
			var rects := []
			var front_r := Rect2()
			for j in sc.holders.size():
				var h: Node3D = sc.holders[j]
				if not h.visible:
					continue
				var lo := Vector2(1e9, 1e9)
				var hi := Vector2(-1e9, -1e9)
				for bd in h.get_children():
					if not bd.visible or bd.get("mesh_inst") == null or bd.mesh_inst.mesh == null:
						continue
					var mi: MeshInstance3D = bd.mesh_inst
					var vs: PackedVector3Array = mi.mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
					for vi in range(0, vs.size(), 3):
						var p2: Vector2 = sc.px(mi.global_transform * vs[vi])
						lo = Vector2(minf(lo.x, p2.x), minf(lo.y, p2.y))
						hi = Vector2(maxf(hi.x, p2.x), maxf(hi.y, p2.y))
				if hi.x < lo.x:
					continue
				var r := Rect2(lo, hi - lo)
				if r.end.x < 0.0 or r.position.x > W:
					continue
				rects.append([sc.ids[j], r])
				if j == i:
					front_r = r
				elif r.position.x < 0.0 or r.end.x > W or r.position.y < 0.0:
					bad.append([tag, sc.ids[i], "neighbour cut", sc.ids[j]])
			for a2 in rects.size():
				for b2 in range(a2 + 1, rects.size()):
					if (rects[a2][1] as Rect2).intersects(rects[b2][1]):
						bad.append([tag, sc.ids[i], "dogs overlap", rects[a2][0], rects[b2][0]])
				var rr2: Rect2 = rects[a2][1]
				if rr2.intersects(btn) or rr2.intersects(mk) or rr2.intersects(rr["left"]) or rr2.intersects(rr["right"]):
					bad.append([tag, sc.ids[i], "a control covers a dog", rects[a2][0]])
			# the mat: its near edge and its sides
			var mr: float = sc._mat.scale.x
			var mat_lo: float = sc.px(Vector3(0, 0, mr)).y
			var mat_l: float = sc.px(Vector3(-mr, 0, 0)).x
			var mat_r2: float = sc.px(Vector3(mr, 0, 0)).x
			var share := front_r.size.y / H
			var wshare := front_r.size.x / W
			rows[tag + " " + sc.ids[i]] = [snappedf(share, 0.01), snappedf(wshare, 0.01), roundi(front_r.position.y), roundi(front_r.end.y), roundi(mat_lo), roundi(mk.position.y)]
			if front_r.position.y < 26.0 or front_r.end.y > mk.position.y - 2.0 or front_r.position.x < 0.0 or front_r.end.x > W:
				bad.append([tag, sc.ids[i], "front cut or on the marks", front_r])
			if mat_lo > mk.position.y - 2.0 or mat_l < 0.0 or mat_r2 > W:
				bad.append([tag, sc.ids[i], "mat on the marks or cut", roundi(mat_lo), roundi(mat_l), roundi(mat_r2)])
			if W > H and (share < 0.33 or share > 0.66):
				bad.append([tag, sc.ids[i], "front share", snappedf(share, 0.01)])
			if W < H and (wshare < 0.25 or wshare > 0.95):
				bad.append([tag, sc.ids[i], "front width share", snappedf(wshare, 0.01)])
			# the leads: each from its peg to its clip (upright they are not drawn: none can be cut)
			var cut := 0
			var whole := 0
			for li in (5 if sc._leads.visible else 0):
				var x: float = sc.LEAD_X0 + li * sc.LEAD_DX
				var ln: float = 0.3 + 0.06 * float(li % 3)
				var top: Vector2 = sc.px(Vector3(x, sc.RAIL_Y + 0.04, sc.WALL_Z + 0.13))
				var bot: Vector2 = sc.px(Vector3(x + 0.03, sc.RAIL_Y - ln, sc.WALL_Z + 0.15))
				var inside := func(p3: Vector2) -> bool: return p3.x >= 0.0 and p3.x <= W and p3.y >= 30.0 and p3.y <= H
				var n_in: int = int(inside.call(top)) + int(inside.call(bot))
				# and not hidden behind a dog (sideways): the lead's strip from its peg to its clip
				var lr := Rect2(Vector2(minf(top.x, bot.x) - 3.0, top.y), Vector2(absf(bot.x - top.x) + 6.0, bot.y - top.y))
				for rd in rects:
					if W > H and n_in == 2 and (rd[1] as Rect2).intersects(lr):
						n_in = 1
				if n_in == 2:
					whole += 1
				elif n_in == 1:
					cut += 1
			leads_seen[tag + " " + sc.ids[i]] = [whole, cut]
			if (W > H and (whole < 5 or not sc._leads.visible)) or cut > 0:
				bad.append([tag, sc.ids[i], "leads whole, cut", whole, cut])
	sc.queue_free()
	KindsDress.clear_choice()
	if had != "":
		KindsDress.save_choice(had)
	return {"pass": bad.is_empty(), "bad": bad.slice(0, 12), "bad_n": bad.size(), "rows": rows, "leads_whole_cut": leads_seen}

## The Dogs green at second one (brief 126): at least four dogs of different kinds within six metres of
## her, one of them trotting toward her (closing faster than 1 m/s), and the room's goal strip not drawn.
func case_green_second_one() -> Dictionary:
	# brief 133: at second one on the Dogs green ONE dog is within three metres of her, inside the 844 x 390
	# frame of the player's lens and more than a quarter of her height on screen; a SECOND is on its way in
	# (closing faster than 1 m/s); the lens holds them by the DOG lane's own two-shot (frame_two); no goal strip.
	var sc: Node3D = load("res://kinds/dogs_green.tscn").instantiate()
	add_child(sc)
	var prev := {}
	for f in 60:
		await get_tree().process_frame
		if f == 50:
			for d in sc.town:
				prev[d.kind_id] = (d.global_position - sc.dog.global_position).length()
	var me: Vector3 = sc.dog.global_position
	var near := []
	var closing := []
	var nearest: Node3D = null
	var nd := INF
	for d in sc.town:
		var dist: float = (d.global_position - me).length()
		if dist <= 6.0:
			near.append([d.kind_id, snappedf(dist, 0.1), d.state])
		if dist < nd:
			nd = dist
			nearest = d
		var was := float(prev.get(d.kind_id, dist))
		if (was - dist) / (10.0 / 60.0) > 1.0:
			closing.append(d.kind_id)
	var W := 844.0
	var H := 390.0
	var her_mi: MeshInstance3D = sc.dog.body.get("mesh_inst")
	var her_r := _screen_rect(sc.cam, her_mi, W, H) if her_mi else Rect2()
	var it_r := _screen_rect(sc.cam, nearest.body.mesh_inst, W, H) if nearest else Rect2()
	var in_frame := it_r.position.x >= 0.0 and it_r.end.x <= W and it_r.position.y >= 0.0 and it_r.end.y <= H
	# brief 133: and SHE is whole in the frame, clear of the buttons' corner (right of 0.78 W, below 0.5 H)
	var her_ok := her_r.position.x >= 0.0 and her_r.end.x <= W and her_r.position.y >= 0.0 and her_r.end.y <= H and not her_r.intersects(Rect2(W * 0.78, H * 0.5, W * 0.22, H * 0.5))
	var share := it_r.size.y / maxf(1.0, her_r.size.y)
	var two: bool = sc.cam.two_shot_on() or sc.get("welcome_two") == true
	var ui_path: String = sc.ui.get_script().resource_path
	var no_strip := ui_path.ends_with("kinds_ui.gd")
	sc.queue_free()
	var ok: bool = nd <= 3.0 and in_frame and her_ok and share > 0.25 and closing.size() >= 1 and two and no_strip
	return {"pass": ok, "nearest": [nearest.kind_id if nearest else "", snappedf(nd, 0.01)], "nearest_px": it_r, "her_px": her_r,
		"nearest_over_her_height": snappedf(share, 0.01), "in_frame": in_frame, "her_whole_clear": her_ok, "two_shot": two, "near_6m": near, "trotting_up": closing, "goal_strip_hidden": no_strip}

## A hello between two dogs you can read (brief 126): on the green she greets the tiny one, then the
## old one that lies down; 1.5 s on, both WHOLE dogs are inside an 844 x 390 frame, the lens is at
## least 0.4 m off the ground and nearer the side than the end of the line between them.
func _screen_rect(cam: Camera3D, mi: MeshInstance3D, W: float, H: float) -> Rect2:
	var inv := cam.global_transform.affine_inverse()
	var th := tan(deg_to_rad(cam.fov * 0.5))
	var lo := Vector2(1e9, 1e9)
	var hi := Vector2(-1e9, -1e9)
	var vs: PackedVector3Array = mi.mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
	for vi in range(0, vs.size(), 3):
		var pc: Vector3 = inv * (mi.global_transform * vs[vi])
		var z := maxf(-pc.z, 0.01)
		var sx := (pc.x / z / (th * W / H) + 1.0) * 0.5 * W
		var sy := (1.0 - pc.y / z / th) * 0.5 * H
		lo = Vector2(minf(lo.x, sx), minf(lo.y, sy))
		hi = Vector2(maxf(hi.x, sx), maxf(hi.y, sy))
	return Rect2(lo, hi - lo)

func case_dog_hello_side() -> Dictionary:
	var sc: Node3D = load("res://kinds/dogs_green.tscn").instantiate()
	add_child(sc)
	for f in 5:
		await get_tree().process_frame
	var out := {}
	var ok := true
	var W := 844.0
	var H := 390.0
	var frame := Rect2(-8, -8, W + 16, H + 16)
	for want in ["tiny_fluffy", "great_shaggy"]:
		var td: Node3D = null
		for d in sc.town:
			if d.kind_id == want:
				td = d
		var her: Node3D = sc.dog
		var fwd := Vector3(-sin(her.heading), 0, -cos(her.heading))
		td.global_position = her.global_position + fwd * 1.3
		td.on_dog_hello(her)
		for f in 90:
			await get_tree().process_frame
		var cam: Camera3D = sc.cam
		var r_her := _screen_rect(cam, her.body.mesh_inst, W, H)
		var r_td := _screen_rect(cam, td.body.mesh_inst, W, H)
		var line := Vector3(td.global_position.x - her.global_position.x, 0, td.global_position.z - her.global_position.z).normalized()
		var view := -cam.global_transform.basis.z
		view = Vector3(view.x, 0, view.z).normalized()
		var side := absf(view.dot(line))
		var lens_h := cam.global_position.y - her.global_position.y
		var good := frame.encloses(r_her) and frame.encloses(r_td) and lens_h >= 0.4 and side < 0.6
		ok = ok and good
		out[want] = {"ok": good, "her_px": [roundi(r_her.position.x), roundi(r_her.position.y), roundi(r_her.end.x), roundi(r_her.end.y)],
			"other_px": [roundi(r_td.position.x), roundi(r_td.position.y), roundi(r_td.end.x), roundi(r_td.end.y)],
			"lens_h": snappedf(lens_h, 0.01), "view_along_line": snappedf(side, 0.01), "state": td.state, "two_w": snappedf(float(cam.get_node("KindCamFit").dog_two_w), 0.01) if cam.get_node_or_null("KindCamFit") else -1}
		td.greet_t = 0.0
		for f in 120:
			await get_tree().process_frame
	sc.queue_free()
	return {"pass": ok, "hellos": out}

## The example: the Street with three town dogs of other kinds than hers, each inside its patch after
## twenty seconds, her dog in her kind; kinds_for never gives her own kind.
func case_street_example() -> Dictionary:
	var had := KindsDress.saved()
	KindsDress.save_choice("sausage")
	var sc: Node3D = load("res://kinds/street_dogs.tscn").instantiate()
	add_child(sc)
	for f in 1200:
		await get_tree().physics_frame
	var ds: Array = sc.dogs
	var kinds := ds.map(func(d): return d.kind_id)
	var inside := true
	for d in ds:
		var o: Vector3 = d.global_position - d.patch
		o.y = 0
		if o.length() > d.radius + 0.01:
			inside = false
	var her: String = String(sc.street.dog.get_meta("kind", ""))
	var never_mine := true
	for pk in ["painted", "ginger", "sausage", "pug", "mop"]:
		var ks := TownDogs.kinds_for(6, pk, 3)
		if ks.has(pk) or (pk == "painted" and ks.has("ginger")) or ks.size() != 6:
			never_mine = false
	var distinct := {}
	for k in kinds:
		distinct[k] = true
	sc.queue_free()
	KindsDress.clear_choice()
	if had != "":
		KindsDress.save_choice(had)
	return {"pass": ds.size() == 3 and inside and her == "sausage" and not kinds.has("sausage") and distinct.size() == 3 and never_mine,
		"town_kinds": kinds, "her_kind": her, "inside_patches": inside, "kinds_for_never_hers": never_mine, "states": ds.map(func(d): return d.state) if false else []}

## brief 133: the bulldog standing, from its own skinned mesh: the head LOW (its top below the line of the
## back at the withers) and forward of the shoulders; the screw tail seen from the side (its end behind the
## rump) and from behind (its top above the rump's top); the chest wide between bowed legs (the front paws
## further apart than the hind paws).
func case_bulldog_build() -> Dictionary:
	var b := _mk("bulldog")
	await get_tree().process_frame
	for f in 40:
		b.set_channels({"tail_height": 0.3, "tail_wag": 0.0})
		b.animate(1.0 / 60.0, 0.0, 0.5, false, false, false)
	var P := _skinned(b)
	var hb: int = b.B["head"]
	var rb: int = b.B["root"]
	var tb := []
	for i in 5:
		tb.append(int(b.B["tail%d" % i]))
	var head_top := -INF
	var head_front := INF
	var root_front := INF
	var root_back := -INF
	for k in P.size():
		var bi: int = b._BI[k * 4]
		var p: Vector3 = P[k]
		if bi == hb:
			head_top = maxf(head_top, p.y)
			head_front = minf(head_front, p.z)
		elif bi == rb:
			root_front = minf(root_front, p.z)
			root_back = maxf(root_back, p.z)
	var withers := -INF
	var rump_top := -INF
	var tail_top := -INF
	var tail_back := -INF
	for k in P.size():
		var bi: int = b._BI[k * 4]
		var p: Vector3 = P[k]
		if bi == rb and absf(p.z - lerpf(root_front, root_back, 0.2)) < 0.05:
			withers = maxf(withers, p.y)
		if bi == rb and p.z > root_back - 0.08:
			rump_top = maxf(rump_top, p.y)
		if tb.has(bi):
			tail_top = maxf(tail_top, p.y)
			tail_back = maxf(tail_back, p.z)
	var fx: float = absf((b._G[b.B["paw0"]] as Transform3D).origin.x - (b._G[b.B["paw1"]] as Transform3D).origin.x)
	var rx: float = absf((b._G[b.B["paw2"]] as Transform3D).origin.x - (b._G[b.B["paw3"]] as Transform3D).origin.x)
	var r := {"head_top_minus_withers_m": snappedf(head_top - withers, 0.001), "head_ahead_of_chest_m": snappedf(root_front - head_front, 0.001),
		"tail_end_behind_rump_m": snappedf(tail_back - root_back, 0.001), "tail_top_over_rump_m": snappedf(tail_top - rump_top, 0.001),
		"front_over_hind_paw_spread": snappedf(fx / maxf(0.001, rx), 0.01)}
	r["pass"] = head_top <= withers + 0.005 and root_front - head_front > 0.08 and tail_back > root_back + 0.01 and tail_top > rump_top + 0.005 and fx > rx * 1.2
	return r

## Every vertex where the skeleton puts it now (body frame).
func _skinned(b: Node3D) -> PackedVector3Array:
	var M := []
	for i in b._G.size():
		M.append(b._G[i] * b._rest_inv[i])
	var out := PackedVector3Array()
	out.resize(b._V.size())
	for k in b._V.size():
		var w0: float = b._BW[k * 4]
		var p: Vector3 = (M[b._BI[k * 4]] as Transform3D) * b._V[k] * w0
		if w0 < 1.0:
			p += (M[b._BI[k * 4 + 1]] as Transform3D) * b._V[k] * (1.0 - w0)
		out[k] = p
	return out
