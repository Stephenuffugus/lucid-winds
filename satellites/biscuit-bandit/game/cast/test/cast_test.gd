extends Node3D
## The CAST lane's rule tests, headless at a fixed 60 fps (test/cast-rules.mjs
## runs this scene and reads the RESULT lines). Every channel moves the bones it
## should and they come back to rest when it is let go; every act moves the right
## bones and ends; poses put the paws (or feet) on the ground; triangles and
## draw calls under their caps; a crowd of ten runs 400 frames with no error.
## Usage: godot --headless --fixed-fps 60 res://cast/test/cast_test.tscn [-- --only=a,b]

const DT := 1.0 / 60.0
var only := []

## The cat's channels: the bones each must move (and nothing outside the list
## of allowed ones may be the ONLY thing that moves).
const CAT_CH := {
	"ear_l": [-1.0, ["ear_l"]], "ear_r": [1.0, ["ear_r"]], "ear_turn": [1.0, ["ear_l", "ear_r"]],
	"tail_up": [1.0, ["tail0"]], "tail_hook": [1.0, ["tail4", "tail5", "tail6"]], "tail_lash": [1.0, ["tail3", "tail6"]],
	"tail_wrap": [1.0, ["tail1", "tail3", "tail6"]], "tail_flick": [1.0, ["tail5", "tail6"]],
	"look": [Vector3(-2.0, 1.5, -1.0), ["neck", "head"]], "blink": [1.0, ["eye_l", "eye_r"]],
	"eye_narrow": [1.0, ["eye_l", "eye_r"]], "eye_slant": [1.0, ["eye_l", "eye_r"]], "pupil": [1.0, ["pupil_l", "pupil_r"]],
	"mouth": [1.0, ["jaw"]], "whisker": [1.0, ["whisk_l", "whisk_r"]], "puff": [1.0, ["fur_p", "fur_m", "fur_c", "tail0"]],
	"crouch": [1.0, ["root", "fl0_l", "hl0_r"]],
}
const CAT_ACTS := {
	"wash": [1.2, ["fl0_l", "fl1_l", "head", "jaw"]], "call": [0.5, ["jaw", "head"]], "purr": [1.0, ["eye_l", "fl0_l"]],
	"arch": [1.0, ["pelvis", "mid", "fur_m", "tail0", "ear_l"]], "pounce": [0.7, ["root", "pelvis"]], "play": [0.2, ["fl0_l"]],
	"rub": [1.0, ["pelvis", "head", "tail0"]], "jump_up": [0.5, ["chest", "fl0_l", "hl0_l"]], "jump_down": [0.35, ["chest", "fl0_l"]],
	"bolt": [0.5, ["ear_l", "fl0_l", "hl0_l", "mid"]],
}
const NEUTRAL := {"ear_l": 0.0, "ear_r": 0.0, "ear_turn": 0.0, "tail_up": 0.0, "tail_hook": 0.0, "tail_lash": 0.0, "tail_wrap": 0.0,
	"tail_flick": 0.0, "blink": 0.0, "eye_narrow": 0.0, "eye_slant": 0.0, "pupil": 0.5, "mouth": 0.0, "whisker": 0.0, "puff": 0.0, "crouch": 0.0}

func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--only="):
			only = a.substr(7).split(",")
	var cases := ["cat_cost", "cat_channels", "cat_acts", "cat_poses", "cat_gait", "cat_coats", "cat_reads",
		"person_cost", "person_channels", "person_acts", "person_poses", "person_gait", "face_reads", "scruffy_dog", "story_modes", "skeleton_attached", "crowd",
		"hello_contract", "hello_answers", "hello_second", "hello_take", "hello_animals", "extras_cost", "extras_walk",
		"idle_alive", "head_follows", "turns_body", "walk_styles", "mouth_shapes", "friend_levels", "down_default",
		"friend_react", "no_straight_arms", "faces_read", "old_lady_bench", "cat_curl", "skirt_whole",
		"greet_height", "takes_a_give", "offer_handover", "shadow_auto", "wall_top_reads",
		"crow_cost", "crow_channels", "crow_acts", "crow_fly", "crow_reads", "crow_gait",
		"dog_cost", "dog_channels", "dog_acts", "dog_poses", "dog_gait",
		"squirrel_cost", "squirrel_channels", "squirrel_acts", "squirrel_gait", "baker", "face_contrast",
		"rounds_spots", "rounds_walk", "marks_one_draw", "marks_clear", "marks_are_friends", "best_from_far", "night_lit", "bubble_on_screen",
		"perform_tut_tut", "perform_gasp_laugh", "meal_remembers", "words_short", "cat_never_stuck", "cat_trust_tail", "rim_hook", "person_lod", "far_switch", "marks_on_screen", "lens_clear", "one_hail", "gather_not_parade"]
	for c in cases:
		if only.is_empty() or c in only:
			var r: Dictionary = await call("_case_" + c)
			r["case"] = c
			print("RESULT ", JSON.stringify(r))
	print("DONE")
	get_tree().quit()

func _cat(coat := 0) -> CastCat:
	var c := CastCat.new(coat)
	c.idle = false
	add_child(c)
	return c

func _run(f: CastRig, n: int) -> void:
	for i in n:
		f.t += DT
		f.pose_frame(DT)
	f._compute()

# ------------------------------------------------------------------ cases
func _case_cat_cost() -> Dictionary:
	var c := _cat()
	var mi := c.mesh_inst
	var surfaces := mi.mesh.get_surface_count()
	var shadow_on := mi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	var meshes := c.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.visible).size()
	c.set_shadow("blob")
	var blob_ok := c.blob.visible and mi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var bt: int = (c.blob.mesh as ArrayMesh).surface_get_array_index_len(0) / 3 if (c.blob.mesh as ArrayMesh).surface_get_array_index_len(0) > 0 else (c.blob.mesh as ArrayMesh).surface_get_array_len(0) / 3
	var r := {"pass": c.tris <= 3000 and surfaces == 1 and shadow_on and meshes == 1 and blob_ok and bt <= 16,
		"tris": c.tris, "surfaces": surfaces, "visible_meshes": meshes, "shadow_default": shadow_on, "blob_tris": bt, "bones": c._parent.size(), "tri_log": c.tri_log}
	c.queue_free()
	return r

func _snap_after(c: CastRig, chs: Dictionary, n: int) -> Array:
	c.set_channels(chs)
	_run(c, n)
	return c.snapshot()

func _case_cat_channels() -> Dictionary:
	var c := _cat()
	var bad := []
	var seen := {}
	var base: Array = _snap_after(c, NEUTRAL, 120)
	for key in CAT_CH:
		var spec: Array = CAT_CH[key]
		var chs := NEUTRAL.duplicate()
		# the hook shows on a raised tail only: measured against a raised tail
		var b0 := base
		if key == "tail_hook":
			var up := NEUTRAL.duplicate()
			up["tail_up"] = 1.0
			b0 = _snap_after(c, up, 120)
			chs["tail_up"] = 1.0
		chs[key] = spec[0]
		var on: Array = _snap_after(c, chs, 90)
		var mv := c.moved(b0, on, 0.02)
		var want: Array = spec[1]
		var missing := want.filter(func(b): return not (b in mv))
		var back: Array = _snap_after(c, NEUTRAL, 150)
		var left := c.moved(base, back, 0.02)
		seen[key] = {"moved": mv.size(), "missing": missing, "left": left}
		if not missing.is_empty() or not left.is_empty() or mv.is_empty():
			bad.append(key)
	c.queue_free()
	return {"pass": bad.is_empty(), "channels": CAT_CH.size(), "bad": bad, "detail": seen if not bad.is_empty() else {}}

func _case_cat_acts() -> Dictionary:
	var c := _cat()
	var bad := []
	var info := {}
	c.set_channels(NEUTRAL)
	_run(c, 120)
	var base: Array = c.snapshot()
	for nm in CAT_ACTS:
		var spec: Array = CAT_ACTS[nm]
		c.act(nm)
		var mv := []
		for f in int(float(spec[0]) * 60.0):
			_run(c, 1)
			for b in c.moved(base, c.snapshot(), 0.02):
				if not (b in mv):
					mv.append(b)
		var missing: Array = (spec[1] as Array).filter(func(b): return not (b in mv))
		# it ends by itself, and the body settles back to rest
		_run(c, int((float(CastCat.ACTS[nm]) - float(spec[0])) * 60.0) + 150)
		var ended := c.acting() == ""
		var left := c.moved(base, c.snapshot(), 0.02)
		info[nm] = {"missing": missing, "ended": ended, "left": left}
		if not missing.is_empty() or not ended or not left.is_empty():
			bad.append(nm)
	# an unknown act is refused, not an error
	var refused := not c.act("fly")
	# the air window of a jump is a part of the act, rising 0..1
	c.act("jump_up")
	var ks := []
	for i in 60:
		c.t += DT
		c.pose_frame(DT)
		if c.air_k() >= 0.0:
			ks.append(c.air_k())
	var air_ok: bool = ks.size() > 10 and ks[0] < 0.1 and ks[-1] > 0.9
	var h := CastCat.hop(Vector3.ZERO, Vector3(0, 1.2, -1.0), 0.5, 0.3)
	c.queue_free()
	return {"pass": bad.is_empty() and refused and air_ok and h.y > 1.0, "acts": CAT_ACTS.size(), "bad": bad, "refused_unknown": refused,
		"air_frames": ks.size(), "hop_mid_y": snappedf(h.y, 0.01), "detail": info if not bad.is_empty() else {}}

func _paws(c: CastCat) -> Array:
	var out := []
	for b in ["fl2_l", "fl2_r", "hl2_l", "hl2_r"]:
		out.append(snappedf(c.bone_global(b).origin.y, 0.001))
	return out

func _case_cat_poses() -> Dictionary:
	var c := _cat()
	c.set_channels(NEUTRAL)
	var res := {}
	var ok := true
	# the front wrists at 3 cm; the hocks at 6.5 cm standing, 1.5 cm when the feet lie flat
	var want := {"stand": [0.03, 0.065, 0.225], "sit": [0.03, 0.015, 0.08], "loaf": [0.03, 0.015, 0.09], "crouch": [0.03, 0.055, 0.16]}
	for pz in want:
		c.set_pose(pz)
		_run(c, 150)
		var p := _paws(c)
		var w: Array = want[pz]
		var pel := c.bone_global("pelvis").origin.y
		var good: bool = absf(p[0] - w[0]) < 0.012 and absf(p[1] - w[0]) < 0.012 and absf(p[2] - w[1]) < 0.012 and absf(p[3] - w[1]) < 0.012 and pel <= float(w[2]) + 0.001
		res[pz] = {"paws": p, "pelvis": snappedf(pel, 0.001), "ok": good}
		ok = ok and good
	# the tail wraps round the paws when it sits calmly: its tip ends forward of the hips
	c.set_pose("sit")
	c.set_channels({})
	c.set_mood("calm")
	_run(c, 200)
	var tip := c.bone_global("tail6").origin + c.bone_global("tail6").basis.z * 0.04
	var root := c.bone_global("tail0").origin
	var wrapped: bool = tip.z < root.z - 0.1 and absf(tip.x) < 0.2 and tip.y < 0.08
	res["wrap_tip"] = [snappedf(tip.x, 0.01), snappedf(tip.y, 0.01), snappedf(tip.z, 0.01)]
	c.queue_free()
	return {"pass": ok and wrapped, "poses": res, "tail_wrapped": wrapped}

func _case_cat_gait() -> Dictionary:
	var c := _cat()
	c.set_channels(NEUTRAL)
	var res := {}
	var ok := true
	for spd in [0.7, 1.8, 4.0]:
		c.speed_override = spd
		c.speed = spd
		var lo := [9.0, 9.0, 9.0, 9.0]
		var hi := [0.0, 0.0, 0.0, 0.0]
		for i in 120:
			c.t += DT
			c.pose_frame(DT)
			c._compute()
			var p := _paws(c)
			for k in 4:
				lo[k] = minf(lo[k], p[k])
				hi[k] = maxf(hi[k], p[k])
		var lifts := true
		var grounds := true
		for k in 4:
			lifts = lifts and hi[k] - lo[k] > 0.015
			grounds = grounds and lo[k] < (0.035 if k < 2 else 0.07)
		res[str(spd)] = {"gait": c.gait_now, "lifts": lifts, "grounds": grounds}
		ok = ok and lifts and grounds
	var names := [res["0.7"]["gait"], res["1.8"]["gait"], res["4.0"]["gait"]]
	c.queue_free()
	return {"pass": ok and names == ["walk", "trot", "run"], "gaits": res}

func _case_cat_coats() -> Dictionary:
	# three coats from one number, and none of them ginger (ginger is the dog)
	var res := []
	var ok := true
	var means := []
	for n in 3:
		var c := _cat(n)
		var acc := Vector3.ZERO
		var cnt := 0
		var ginger := 0
		# what the chase camera sees: the coat painted on the cat's back and sides
		var base: Color = CastCat.COATS[n]["base"]
		for z in [-0.15, -0.08, 0.0, 0.08, 0.15]:
			for nn in [Vector3.UP, Vector3(0.7, 0.7, 0).normalized(), Vector3.RIGHT]:
				var col: Color = c._fur(Vector3(0.05, 0.3, z), nn, base, "body")
				acc += Vector3(col.r, col.g, col.b)
				cnt += 1
		for col in c._C:
			var hdeg := col.h * 360.0
			if col.s > 0.42 and col.v > 0.35 and hdeg > 14.0 and hdeg < 42.0:
				ginger += 1
		var m := acc / cnt
		means.append(m)
		var share := float(ginger) / c._C.size()
		res.append({"coat": CastCat.COATS[n]["name"], "mean": [snappedf(m.x, 0.01), snappedf(m.y, 0.01), snappedf(m.z, 0.01)], "ginger_share": snappedf(share, 0.001)})
		ok = ok and share < 0.03
		c.queue_free()
	var apart: bool = means[0].distance_to(means[1]) > 0.15 and means[0].distance_to(means[2]) > 0.15 and means[1].distance_to(means[2]) > 0.15
	return {"pass": ok and apart, "coats": res, "apart": apart}

## How big the cat is on a phone (844 x 390) through a lens like the chase
## camera's (FOV 58, 0.79 m up, pitched down 9 degrees), facing the lens at 2 m and 6 m.
func _case_cat_reads() -> Dictionary:
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	var c := _cat()
	c.set_channels(NEUTRAL)
	c.rotation.y = PI
	_run(c, 30)
	var res := {}
	for d in [2.0, 6.0]:
		cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), Vector3(0, 0.79, d))
		# the lens keeps its height, so the height in pixels scales by 390 / the viewport's height
		var r := c.screen_rect(cam, Vector2(844, 390))
		res[str(d)] = {"h_px": snappedf(r.size.y, 0.1), "w_px": snappedf(r.size.x, 0.1)}
	cam.queue_free()
	c.queue_free()
	var ok: bool = res["6.0"]["h_px"] >= 18.0 and res["2.0"]["h_px"] >= 55.0
	return {"pass": ok, "screen": res, "note": "844x390, FOV 58, lens 0.79 m up; the cat standing, facing the lens"}

func _case_crowd() -> Dictionary:
	# ten of the cast in one scene, 400 frames, moving about; count what they cost
	var root := Node3D.new()
	add_child(root)
	var cast := []
	var kinds := [{"who": "cat", "coat": 0}, {"who": "resident", "role": "old_lady"}, {"who": "resident", "role": "postman"},
		{"who": "cat", "coat": 1}, {"who": "resident", "role": "child"}, {"who": "resident", "role": "gardener"},
		{"who": "resident", "role": "shopkeeper"}, {"who": "cat", "coat": 2}, {"who": "person", "spec": {"age": "child", "hair_style": "pony"}},
		{"who": "person", "spec": {"build": 0.9, "hat": "beanie"}}]
	for i in 10:
		var f: CastRig = CastMake.figure(kinds[i])
		f.position = Vector3((i % 5) * 1.2 - 2.4, 0, -int(i / 5) * 1.5)
		root.add_child(f)
		cast.append(f)
	var cat_moods := ["calm", "friendly", "cross", "playful", "sleepy"]
	var cat_acts := ["wash", "call", "purr", "arch", "pounce", "play", "rub", "jump_up", "jump_down", "bolt"]
	var p_moods := ["kind", "cross", "worried", "happy", "surprised"]
	var p_acts := CastPerson.ACTS.keys()
	for i in cast.size():
		var f = cast[i]
		f.set_mood((cat_moods if f is CastCat else p_moods)[i % 5])
		if i % 3 == 0:
			f.set_pose("sit")
	for fr in 400:
		for i in cast.size():
			var f: Node3D = cast[i]
			if fr % 80 == i * 7:
				if f is CastCat:
					f.act(cat_acts[(i + fr / 80) % cat_acts.size()])
				else:
					f.act(p_acts[(i + fr / 80) % p_acts.size()], 0.0, Vector3(0.5, 0.3, -1.0))
			if i % 2 == 1:
				f.position.z -= 0.012 if (fr / 100) % 2 == 0 else -0.012
		await get_tree().process_frame
	var draws := 0
	var shadows := 0
	var tris := 0
	for f in cast:
		var co: Dictionary = f.cost()
		draws += int(co["draws"]) + int(co["blob_draws"])
		shadows += int(co["shadow_draws"])
		tris += int(co["tris"])
	var meshes := root.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.is_visible_in_tree()).size()
	# far ones: a blob and every third frame; they still move and their time is kept
	var far: CastRig = cast[1]
	far.set_far(true)
	var snap0: Array = far.snapshot()
	var t0: float = far.t
	for fr in 30:
		await get_tree().process_frame
	var far_ok: bool = far.shadow_mode == "blob" and far.blob.visible and not far.moved(snap0, far.snapshot(), 0.001).is_empty() and far.t > t0 + 0.3
	root.queue_free()
	return {"pass": meshes == draws and draws == 10 and tris + tris <= 60000 and far_ok, "far_ok": far_ok, "figures": cast.size(), "frames": 400, "draws": draws, "shadow_draws": shadows, "tris": tris, "tris_with_shadow": tris * 2}

# ------------------------------------------------------------------ people
const P_CH := {
	"smile": [1.0, ["mouth_l", "mouth_r"]], "mouth_open": [1.0, ["mouth_o", "mouth_c"]], "brow": [-1.0, ["brow_l", "brow_r"]],
	"worry": [1.0, ["brow_l", "brow_r"]], "eye_open": [1.3, ["eye_l", "eye_r"]], "eye_happy": [1.0, ["eye_l", "eye_r"]],
	"blink": [1.0, ["eye_l", "eye_r"]], "look": [Vector3(-2.0, 1.0, -1.0), ["neck", "head"]],
	"carry": [1.0, ["arm0_l", "arm1_l", "arm1_r"]], "fold": [1.0, ["arm0_l", "arm1_l", "arm1_r"]],
	"lean": [1.0, ["spine", "chest"]], "behind": [1.0, ["arm0_l", "arm0_r", "arm1_l"]],
}
const P_NEUTRAL := {"smile": 0.0, "mouth_open": 0.0, "brow": 0.0, "worry": 0.0, "eye_open": 1.0, "eye_happy": 0.0, "blink": 0.0, "carry": 0.0, "fold": 0.0, "lean": 0.0, "behind": 0.0}
const P_ACTS := {
	"wave": [0.9, ["arm0_r", "arm1_r"]], "point": [0.8, ["arm0_r", "finger_r"]], "tut": [0.8, ["arm1_r", "finger_r", "brow_l"]],
	"shoo": [0.7, ["arm0_l", "arm0_r"]], "startle": [0.3, ["root", "arm0_l", "mouth_o"]], "laugh": [1.0, ["chest", "mouth_o", "arm1_l"]],
	"eat": [0.5, ["arm0_r", "arm1_r", "mouth_o"]], "sip": [0.5, ["arm0_r", "arm1_r"]], "pat": [1.2, ["spine", "arm0_r", "leg0_l"]],
	"glance": [0.7, ["head", "chest"]], "bounce": [0.25, ["root", "foot_l"]], "water": [1.2, ["arm0_r", "hand_r"]],
	"shake_head": [0.9, ["head", "arm1_l"]], "dig": [1.0, ["arm0_r", "leg1_l"]],
	"throw": [0.6, ["arm0_r", "arm1_r", "chest"]], "cheeks": [1.0, ["arm0_l", "arm0_r", "mouth_o"]], "tip_cap": [0.7, ["arm0_r", "head"]],
	"jump_arms": [0.6, ["root", "arm0_l", "arm0_r"]], "hmph": [1.0, ["arm1_l", "head"]], "dust": [0.9, ["arm0_l", "arm0_r"]],
	"give": [1.0, ["arm0_r", "arm1_r"]], "take": [1.0, ["arm0_r", "arm1_r"]],
	"notice": [0.5, ["head"]], "nod_lift": [0.6, ["head", "arm0_r"]], "call_pat": [1.0, ["spine", "arm0_r", "mouth_o", "leg1_l"]],
	"clap": [0.8, ["arm0_l", "arm0_r", "mouth_o"]], "open_arms": [0.6, ["root", "arm0_l", "arm0_r"]], "dance": [0.8, ["root", "leg0_l", "arm1_l"]],
	"slap": [1.0, ["head", "arm0_l", "arm0_r"]], "delight": [0.6, ["arm0_l", "arm0_r", "root"]],
}

func _person(role := "") -> CastPerson:
	var p: CastPerson = CastResidents.make(role) if role != "" else CastPerson.new({})
	p.idle = false
	add_child(p)
	return p

func _case_person_cost() -> Dictionary:
	var res := {}
	var ok := true
	for role in CastResidents.ROLES:
		var p := _person(role)
		var meshes := p.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.visible).size()
		res[role] = p.tris
		ok = ok and p.tris <= 3000 and p.mesh_inst.mesh.get_surface_count() == 1 and meshes == 1
		p.queue_free()
	var plain := _person()
	res["plain"] = plain.tris
	plain.set_shadow("blob")
	var blob_ok := plain.blob.visible and plain.mesh_inst.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	plain.queue_free()
	return {"pass": ok and blob_ok and res["plain"] <= 3000, "tris": res, "blob_ok": blob_ok}

func _case_person_channels() -> Dictionary:
	var p := _person()
	var bad := []
	var seen := {}
	var base: Array = _snap_after(p, P_NEUTRAL, 120)
	for key in P_CH:
		var spec: Array = P_CH[key]
		var chs := P_NEUTRAL.duplicate()
		chs[key] = spec[0]
		var on: Array = _snap_after(p, chs, 90)
		var mv := p.moved(base, on, 0.02)
		var missing: Array = (spec[1] as Array).filter(func(b): return not (b in mv))
		var back: Array = _snap_after(p, P_NEUTRAL, 150)
		var left := p.moved(base, back, 0.02)
		seen[key] = {"moved": mv.size(), "missing": missing, "left": left}
		if not missing.is_empty() or not left.is_empty():
			bad.append(key)
	p.queue_free()
	return {"pass": bad.is_empty(), "channels": P_CH.size(), "bad": bad, "detail": seen if not bad.is_empty() else {}}

func _case_person_acts() -> Dictionary:
	var p := _person()
	var bad := []
	var info := {}
	p.set_channels(P_NEUTRAL)
	_run(p, 120)
	var base: Array = p.snapshot()
	for nm in P_ACTS:
		var spec: Array = P_ACTS[nm]
		p.act(nm, 0.0, p.to_global(Vector3(0.6, 0.4, -1.2)) if nm in ["point", "pat", "give", "take", "throw", "notice", "nod_lift", "call_pat", "clap", "open_arms", "dance", "slap", "delight"] else null)
		var mv := []
		for f in int(float(spec[0]) * 60.0):
			_run(p, 1)
			for b in p.moved(base, p.snapshot(), 0.02):
				if not (b in mv):
					mv.append(b)
		var missing: Array = (spec[1] as Array).filter(func(b): return not (b in mv))
		_run(p, int((float(CastPerson.ACTS[nm]) - float(spec[0])) * 60.0) + 150)
		p.show_held("r", true)
		_run(p, 2)
		var ended := p.acting() == ""
		var left := p.moved(base, p.snapshot(), 0.02)
		info[nm] = {"missing": missing, "ended": ended, "left": left}
		if not missing.is_empty() or not ended or not left.is_empty():
			bad.append(nm)
	var refused := not p.act("juggle")
	p.queue_free()
	# every resident's own gesture plays
	var sig := {}
	for role in CastResidents.ROLES:
		var q := _person(role)
		sig[role] = q.signature() and q.acting() == CastResidents.ROLES[role]["gesture"]
		q.queue_free()
	var sig_ok := not sig.values().has(false)
	return {"pass": bad.is_empty() and refused and sig_ok, "acts": P_ACTS.size(), "bad": bad, "refused_unknown": refused, "signatures": sig,
		"detail": info if not bad.is_empty() else {}}

func _case_person_poses() -> Dictionary:
	var res := {}
	var p := _person("old_lady")
	p.set_channels(P_NEUTRAL)
	_run(p, 60)
	var stand_foot := p.bone_global("foot_l").origin.y
	p.set_pose("sit")
	_run(p, 150)
	var sit_hips := p.bone_global("hips").origin.y
	var sit_knee := p.bone_global("leg1_l").origin
	p.set_pose("kneel")
	_run(p, 150)
	var kneel_knee := p.bone_global("leg1_l").origin.y
	p.set_pose("stand")
	_run(p, 150)
	var back := p.bone_global("hips").origin.y
	var want_seat: float = p.shin + p.ankle
	res = {"stand_ankle": snappedf(stand_foot, 0.001), "sit_hips": snappedf(sit_hips, 0.001), "seat": snappedf(want_seat * 1.02, 0.001),
		"sit_knee_fwd": snappedf(-sit_knee.z, 0.001), "kneel_knee": snappedf(kneel_knee, 0.001), "stand_hips": snappedf(back, 0.001), "leg": snappedf(p.leg, 0.001)}
	p.queue_free()
	var ok: bool = absf(stand_foot - p.ankle) < 0.01 and absf(sit_hips - want_seat * 1.02) < 0.03 and -sit_knee.z > 0.2 and kneel_knee < 0.12 and absf(back - p.leg) < 0.01
	return {"pass": ok, "poses": res}

func _case_person_gait() -> Dictionary:
	var p := _person("postman")
	p.set_channels(P_NEUTRAL)
	p.speed_override = 1.2
	p.speed = 1.2
	var zl := []
	var lift := 0.0
	for i in 150:
		_run(p, 1)
		zl.append(p.bone_global("foot_l").origin.z - p.bone_global("foot_r").origin.z)
		lift = maxf(lift, p.bone_global("foot_l").origin.y - p.ankle)
	var lo: float = zl.min()
	var hi: float = zl.max()
	var gn := p.gait_now
	p.queue_free()
	return {"pass": gn == "walk" and hi - lo > 0.4 and lift > 0.03, "gait": gn, "stride_swing_m": snappedf(hi - lo, 0.01), "foot_lift_m": snappedf(lift, 0.001)}

## Kind or cross from six metres: the mouth corners against the mouth's middle
## and the brows' inner ends, in pixels on an 844 x 390 phone through the chase lens.
func _case_face_reads() -> Dictionary:
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	var res := {}
	var p := _person()
	p.rotation.y = PI
	for d in [2.0, 6.0]:
		cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), Vector3(0, 0.79, d))
		var vp: Vector2 = get_viewport().get_visible_rect().size
		var k := 390.0 / vp.y
		var faces := {}
		for m in ["kind", "cross"]:
			p.set_channels({})
			p.set_mood(m)
			_run(p, 90)
			var gt := p.global_transform
			var c: Vector2 = cam.unproject_position(gt * p.bone_global("mouth_c").origin) * k
			var l: Vector2 = cam.unproject_position(gt * p.bone_global("mouth_l").origin) * k
			var r: Vector2 = cam.unproject_position(gt * p.bone_global("mouth_r").origin) * k
			var hd: Vector2 = cam.unproject_position(gt * p.bone_global("head").origin) * k
			var top: Vector2 = cam.unproject_position(gt * (p.bone_global("head").origin + Vector3(0, p.hr, 0))) * k
			# + : corners above the middle (a smile)
			faces[m] = {"corner_lift_px": snappedf(c.y - (l.y + r.y) * 0.5, 0.01), "head_px": snappedf((hd.y - top.y) * 2.0, 0.1)}
		res[str(d)] = faces
	p.queue_free()
	cam.queue_free()
	var d6: Dictionary = res["6.0"]
	var swing: float = d6["kind"]["corner_lift_px"] - d6["cross"]["corner_lift_px"]
	return {"pass": swing > 0.8 and d6["kind"]["corner_lift_px"] > 0.0 and d6["cross"]["corner_lift_px"] < 0.0, "kind_minus_cross_px_at_6m": snappedf(swing, 0.01), "faces": res,
		"note": "the mouth alone; posture, brows and gestures carry the rest at 6 m"}

## The scruffy dog next door: the dog's own body with other numbers. Not ginger,
## smaller, one mesh, and the dog's channels still move it.
func _case_scruffy_dog() -> Dictionary:
	var d: Node3D = load("res://cast/scruffy_dog.gd").new()
	add_child(d)
	for f in 30:
		d.set_channels({"ear_l": 0.0})
		d.animate(DT, 0.0, 0.5, false, false, false)
	var ear0: Transform3D = d.ears[0].transform
	var tail0: Transform3D = d.tail[1].transform
	for f in 30:
		d.set_channels({"ear_l": -1.0, "tail_height": 1.0, "tail_wag": 1.0})
		d.animate(DT, 0.0, 0.5, false, false, false)
	var ear_moved: bool = not d.ears[0].transform.is_equal_approx(ear0)
	var tail_moved: bool = not d.tail[1].transform.is_equal_approx(tail0)
	var ginger := 0
	for c in d._C:
		var hdeg: float = c.h * 360.0
		if c.s > 0.42 and c.v > 0.35 and hdeg > 14.0 and hdeg < 42.0:
			ginger += 1
	var share: float = float(ginger) / d._C.size()
	# the dog's body now carries its own cheap shadow stand-in (DOG lane, step 10: SHADOWS_ONLY): one SEEN mesh
	var meshes := d.find_children("*", "MeshInstance3D", true, false).filter(func(m): return (m as MeshInstance3D).cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY).size()
	var r := {"pass": ear_moved and tail_moved and share < 0.03 and meshes == 1 and d.scale.x < 0.8 and d.tris < 9000,
		"tris": d.tris, "ginger_share": snappedf(share, 0.001), "scale": d.scale.x, "ear_moved": ear_moved, "tail_moved": tail_moved, "meshes": meshes}
	d.queue_free()
	return r

## Every mode of the STORY lane's cat maps onto the body, and the body shows it.
func _case_story_modes() -> Dictionary:
	var c := _cat()
	var want := {"wall": ["loaf", ""], "puff": ["stand", "arch"], "flee": ["stand", ""], "away": ["stand", ""], "back": ["stand", "jump_down"],
		"down": ["stand", "jump_down"], "rub": ["stand", "rub"], "follow": ["stand", ""], "to_step": ["stand", ""], "call": ["sit", "call"],
		"fussed": ["sit", "purr"], "home": ["stand", ""], "up": ["stand", "jump_up"], "to_fish": ["stand", ""], "eat": ["crouch", ""]}
	var bad := []
	for m in want:
		c.stop_act()
		c.story_mode(m)
		_run(c, 2)
		var w: Array = want[m]
		if c.pose_name != w[0] or (w[1] != "" and c.acting() != w[1]):
			bad.append(m)
	c.queue_free()
	return {"pass": bad.is_empty(), "modes": want.size(), "bad": bad}

## A figure made BEFORE it is added to the tree (as CastMake does) must still draw
## its poses: the mesh detaches skeletons when it enters the tree, so the rig
## attaches its own again on every entry (the bug the first browser sheet showed:
## every figure in its rest pose). Checked by the attach count and a re-parenting.
func _case_skeleton_attached() -> Dictionary:
	var f: CastRig = CastMake.figure({"who": "resident", "role": "old_lady"})
	var before: int = f.attach_count
	add_child(f)
	var after_add: int = f.attach_count
	var other := Node3D.new()
	add_child(other)
	f.reparent(other)
	var after_move: int = f.attach_count
	var c: CastRig = CastMake.figure({"who": "cat"})
	add_child(c)
	var ok: bool = after_add > before and after_move > after_add and c.attach_count >= 2 and f.mesh_inst.tree_entered.is_connected(f._attach_skel)
	other.queue_free()
	c.queue_free()
	return {"pass": ok, "made": before, "added": after_add, "moved": after_move, "cat": c.attach_count}


# ------------------------------------------------------------------ hello (5 Dec)
## A stand-in for the dog: where she is, what she carries, and the calls a hello makes.
class FakeDog extends Node3D:
	var carrying = null
	var greets := 0
	var gives := 0
	var bows := 0
	var give_at = null
	var handed := 0
	func giving() -> bool:
		return give_at is Vector3 and carrying != null
	func greet(_s := 2.5, _p = null) -> bool:
		greets += 1
		return true
	func play_bow(_s := 1.6, _p = null) -> bool:
		bows += 1
		return true
	func give(_to: Vector3, _s := 4.0) -> bool:
		gives += 1
		return carrying != null
	func hand_over():
		var it = carrying
		carrying = null
		return it

class FakeItem extends Node3D:
	var hand = null
	func on_fetched(h: Node3D) -> void:
		hand = h
		reparent(h, false)

func _fake_dog(at: Vector3) -> FakeDog:
	var d := FakeDog.new()
	add_child(d)
	d.global_position = at
	d.rotation.y = PI          # facing +z, toward a person at the origin
	return d

## Every person and animal joins "greetable" and keeps the contract's calls.
func _case_hello_contract() -> Dictionary:
	var res := {}
	var ok := true
	var figs := []
	for role in CastResidents.ROLES:
		figs.append([role, _person(role)])
	figs.append(["plain", _person()])
	figs.append(["cat", _cat()])
	var sd: Node3D = load("res://cast/scruffy_dog.gd").new()
	add_child(sd)
	figs.append(["scruffy", sd])
	figs.append(["crow", _crow()])
	figs.append(["puppy", _dog("puppy")])
	figs.append(["squirrel", _squirrel()])
	figs.append(["scruffy_cheap", _dog("scruffy")])
	for f in figs:
		var n: Node = f[1]
		var kind = n.call("hello_kind") if n.has_method("hello_kind") else ""
		var spot = n.call("greet_spot") if n.has_method("greet_spot") else null
		var good: bool = n.is_in_group("greetable") and n.has_method("on_dog_hello") and spot is Vector3 and kind in ["pat", "play", "give", "ask"]
		res[f[0]] = kind if good else "BROKEN"
		ok = ok and good
		n.queue_free()
	return {"pass": ok, "kinds": res}

## Each person answers a hello: gets down to her (the face comes into the chase
## camera's frame), a hand reaches her head, then the thing that is theirs; then up.
func _case_hello_answers() -> Dictionary:
	var want := {"old_lady": "biscuit", "postman": "letter", "child": "ball", "gardener": "dig", "shopkeeper": "crust", "": "pat"}
	var res := {}
	var ok := true
	for role in want:
		var p := _person(role)
		var d := _fake_dog(Vector3(0.25, 0, -1.5))
		_run(p, 30)
		var head0 := p.to_global(p.bone_global("head").origin).y
		var got := {"offers": "", "threw": false, "answered": ""}
		p.offers.connect(func(w, _at): got["offers"] = w)
		p.threw.connect(func(_to): got["threw"] = true)
		p.hello_answered.connect(func(a): got["answered"] = a)
		p.on_dog_hello(d)
		var head_min := 99.0
		var hips_min := 99.0
		var hand_min := 99.0
		var dh := CastRig.dog_head_of(d)
		for f in 9 * 60:
			_run(p, 1)
			head_min = minf(head_min, p.to_global(p.bone_global("head").origin).y)
			hips_min = minf(hips_min, p.to_global(p.bone_global("hips").origin).y)
			hand_min = minf(hand_min, p.to_global(p.bone_global("held_r").origin).distance_to(dh))
			if p.hello_step == "" and f > 60:
				break
		_run(p, 90)
		var head1 := p.to_global(p.bone_global("head").origin).y
		var own_ok: bool = (got["threw"] if role == "child" else (got["offers"] == want[role] if role != "" else true)) and got["answered"] == want[role]
		var down_ok: bool = (hips_min < 0.5) if role == "child" else (head_min < 1.25)
		var good: bool = own_ok and down_ok and hand_min < 0.3 and d.greets == 1 and p.hello_step == "" and absf(head1 - head0) < 0.06
		res[role if role != "" else "plain"] = {"answer": p.hello_answer, "head": [snappedf(head0, 0.01), snappedf(head_min, 0.01)], "hips_min": snappedf(hips_min, 0.01),
			"hand_to_head_m": snappedf(hand_min, 0.01), "got": got, "ok": good}
		ok = ok and good
		p.queue_free()
		d.queue_free()
	for b in get_tree().get_nodes_in_group("cast_ball"):
		b.queue_free()
	return {"pass": ok, "people": res}

## A second hello soon after is different (their own gesture), a third a wave.
func _case_hello_second() -> Dictionary:
	var res := {}
	var ok := true
	for role in CastResidents.ROLES:
		var p := _person(role)
		var d := _fake_dog(Vector3(0.2, 0, -1.2))
		var answers := []
		var gestures_played := true
		for n in 3:
			p.on_dog_hello(d)
			answers.append(p.hello_answer)
			for f in 9 * 60:
				_run(p, 1)
				if p.hello_step == "" and f > 30:
					break
			if n >= 1 and not p.act_count.has(p.hello_answer):
				gestures_played = false
		var good: bool = answers[0] != answers[1] and answers[2] == "wave" and answers[1] == CastPerson.ANSWERS[role][1] and gestures_played
		res[role] = answers
		ok = ok and good
		p.queue_free()
		d.queue_free()
	for b in get_tree().get_nodes_in_group("cast_ball"):
		b.queue_free()
	return {"pass": ok, "answers": res}

## Carrying something: a hand comes out as she comes near, and a hello takes it.
func _case_hello_take() -> Dictionary:
	var p := _person("postman")
	var d := _fake_dog(Vector3(0.2, 0, -1.4))
	var it := FakeItem.new()
	d.add_child(it)
	CastRig.the_dog = d
	_run(p, 60)
	var mouth := CastRig.dog_mouth_of(d)
	var far0 := p.to_global(p.bone_global("held_r").origin).distance_to(mouth)
	d.carrying = it
	_run(p, 90)
	var near1 := p.to_global(p.bone_global("held_r").origin).distance_to(mouth)
	var took := [null]
	p.took.connect(func(x): took[0] = x)
	p.on_dog_hello(d)
	for f in 6 * 60:
		_run(p, 1)
	var good: bool = near1 < far0 - 0.15 and took[0] == it and it.hand == p.hand_socket("r") and d.carrying == null and d.gives == 1 and p.hello_answer == "take"
	var r := {"pass": good, "hand_to_mouth_m": [snappedf(far0, 0.01), snappedf(near1, 0.01)], "took": took[0] == it, "in_hand": it.hand != null, "gave": d.gives}
	CastRig.the_dog = null
	p.queue_free()
	d.queue_free()
	return r

## The cat rubs, purrs, washes; the dog next door bows, spins, scratches.
func _case_hello_animals() -> Dictionary:
	var c := _cat()
	var d := _fake_dog(Vector3(0, 0, -0.8))
	var cat_answers := []
	for n in 3:
		c.on_dog_hello(d)
		cat_answers.append(c.acting())
		_run(c, 60)
	var sd = load("res://cast/scruffy_dog.gd").new()
	add_child(sd)
	var dog_answers := []
	var bow_seen := 0.0
	for n in 3:
		sd.on_dog_hello(d)
		dog_answers.append(sd.hello_answer)
		for f in 40:
			sd._process(DT)
		if n == 0:
			bow_seen = float(sd.hello_channels().get("bow", 0.0))
	var ok: bool = cat_answers == ["rub", "purr", "wash"] and dog_answers == ["bow", "spin", "scratch"] and bow_seen > 0.5 and d.bows == 1 and d.greets == 3
	c.queue_free()
	sd.queue_free()
	d.queue_free()
	return {"pass": ok, "cat": cat_answers, "other_dog": dog_answers, "bow": snappedf(bow_seen, 0.01)}


# ------------------------------------------------------------------ extras (5 Dec)
## Eight extras in six looks are ONE mesh (one surface, one draw) under 900
## triangles a head, with one MultiMesh of blob shadows; every look different.
func _case_extras_cost() -> Dictionary:
	var x := CastExtras.new()
	x.setup([Vector3(-12, 0, 0), Vector3(12, 0, 0)], [], 8)
	add_child(x)
	var c := x.cost()
	var meshes := x.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.visible).size()
	var tops := {}
	for l in CastExtras.LOOKS:
		tops[str(l["top"])] = true
	var per_ok := true
	for n in c["per_look"]:
		per_ok = per_ok and int(n) <= 900
	var ok: bool = int(c["tris"]) <= 8 * 900 and per_ok and x.mesh_inst.mesh.get_surface_count() == 1 and meshes == 1 \
		and x.blobs.multimesh.instance_count == 8 and tops.size() == 6 and CastExtras.LOOKS.size() == 6 and x.figs.size() == 8
	var r := {"pass": ok, "cost": c, "visible_meshes": meshes, "looks": tops.size()}
	x.queue_free()
	return r

## They walk (alone and in twos side by side), some stop at the window and face it,
## and a head turns to the dog when she comes within eight metres.
func _case_extras_walk() -> Dictionary:
	var x := CastExtras.new()
	var win := [Vector3(0, 0, 0.0), Vector3(0, 1.5, -3.0)]
	x.setup([Vector3(-15, 0, 0), Vector3(15, 0, 0)], [win], 8)
	add_child(x)
	var start := []
	for f in x.figs:
		start.append((f as Node3D).global_position)
	var moved := []
	moved.resize(8)
	moved.fill(0.0)
	var last := start.duplicate()
	var pair_gap := 0.0
	var stopped := 0
	var faced := false
	for i in 40 * 60:
		x._place(DT)
		for k in 8:
			var f: CastPerson = x.figs[k]
			f.t += DT
			if i % 2 == 0:
				f.pose_frame(DT * 2.0)
			moved[k] += (f.global_position as Vector3).distance_to(last[k])
			last[k] = f.global_position
			if int(x.st[k]["win"]) >= 0:
				stopped += 1
				var fw := -(f.global_basis.z)
				var to := (win[1] as Vector3) - f.global_position
				if Vector2(fw.x, fw.z).angle_to(Vector2(to.x, to.z)) < 0.5:
					faced = true
		for p in x.pairs:
			pair_gap = maxf(pair_gap, (x.figs[p[0]] as Node3D).global_position.distance_to((x.figs[p[1]] as Node3D).global_position))
	# the dog comes near extra 0: does its head turn to her?
	var f0: CastPerson = x.figs[0]
	# no glance of its own about to point at her by chance (the glances are random): settle first
	f0._glance = null
	f0._glance_next = 99.0
	for i in 40:
		f0.t += DT
		f0.pose_frame(DT)
	var d := _fake_dog(f0.global_position + f0.global_basis * Vector3(-2.5, 0, -2.5))
	var hd0: Transform3D = f0.global_transform * f0.bone_global("head")
	var dh := CastRig.dog_head_of(d)
	var a0 := Vector2(-hd0.basis.z.x, -hd0.basis.z.z).angle_to(Vector2(dh.x - hd0.origin.x, dh.z - hd0.origin.z))
	CastRig.the_dog = d
	x.st[0]["stop"] = 5.0
	for i in 60:
		x._place(DT)
		f0.t += DT
		f0.pose_frame(DT)
	var hd1: Transform3D = f0.global_transform * f0.bone_global("head")
	var a1 := Vector2(-hd1.basis.z.x, -hd1.basis.z.z).angle_to(Vector2(dh.x - hd1.origin.x, dh.z - hd1.origin.z))
	CastRig.the_dog = null
	var all_moved := true
	for m in moved:
		all_moved = all_moved and float(m) > 4.0
	var ok: bool = all_moved and pair_gap < 1.2 and stopped > 0 and faced and absf(a1) < absf(a0) - 0.3 and absf(a1) < 0.45
	var r := {"pass": ok, "walked_m": moved.map(func(m): return snappedf(m, 0.1)), "pair_gap_m": snappedf(pair_gap, 0.01), "window_frames": stopped, "faced_window": faced,
		"head_to_dog_rad": [snappedf(a0, 0.01), snappedf(a1, 0.01)]}
	x.queue_free()
	d.queue_free()
	return r


# ------------------------------------------------------------------ life when they do nothing (item 1)
## Six people left standing for 14 s: each breathes, shifts weight from foot to foot,
## glances about and fidgets; and no two are in step (their weight shifts differ).
func _case_idle_alive() -> Dictionary:
	var people := []
	for role in CastResidents.ROLES:
		people.append(_person(role))
	people.append(_person())
	var tracks := []
	for p in people:
		(p as CastPerson).idle = true
		tracks.append({"hx": [], "hy": [], "cy": [], "fid": false})
	for f in 14 * 60:
		for i in people.size():
			var p: CastPerson = people[i]
			_run(p, 1)
			var tr: Dictionary = tracks[i]
			if f % 6 == 0:
				tr["hx"].append(p.bone_global("hips").origin.x)
				var hz: Vector3 = p.bone_global("head").basis.z
				tr["hy"].append(atan2(hz.x, hz.z))
				tr["cy"].append(p.bone_global("chest").origin.y)
			if p._fid != "":
				tr["fid"] = true
	var res := {}
	var ok := true
	var sways := []
	for i in people.size():
		var tr: Dictionary = tracks[i]
		var hx: Array = tr["hx"]
		var hy: Array = tr["hy"]
		var cy: Array = tr["cy"]
		var r := {"sway_m": snappedf(hx.max() - hx.min(), 0.001), "glance_rad": snappedf(hy.max() - hy.min(), 0.01), "breath_m": snappedf(cy.max() - cy.min(), 0.001), "fidget": tr["fid"]}
		var good: bool = float(r["sway_m"]) > 0.02 and float(r["glance_rad"]) > 0.3 and float(r["breath_m"]) > 0.003 and tr["fid"]
		res[(people[i] as CastPerson).role if (people[i] as CastPerson).role != "" else "plain"] = r
		ok = ok and good
		sways.append(hx)
	# not in step: the hips' paths of any two people differ by more than a centimetre somewhere
	var in_step := 0
	for a in sways.size():
		for b in range(a + 1, sways.size()):
			var most := 0.0
			for k in (sways[a] as Array).size():
				most = maxf(most, absf(float(sways[a][k]) - float(sways[b][k])))
			if most < 0.01:
				in_step += 1
	for p in people:
		p.queue_free()
	return {"pass": ok and in_step == 0, "people": res, "pairs_in_step": in_step}

## The head and eyes follow the dog within eight metres (not at twelve).
func _case_head_follows() -> Dictionary:
	var p := _person("postman")
	var d := _fake_dog(Vector3(-3.0, 0, -4.0))
	CastRig.the_dog = d
	var res := {}
	for dist in [5.0, 12.0]:
		d.global_position = Vector3(-0.6, 0, -0.8) * dist
		_run(p, 90)
		var hd: Transform3D = p.global_transform * p.bone_global("head")
		var dh := CastRig.dog_head_of(d)
		var to := dh - hd.origin
		var fw := -hd.basis.z
		var yaw_err := absf(Vector2(fw.x, fw.z).angle_to(Vector2(to.x, to.z)))
		var iris := p.bone_global("iris_l").origin - p.bone_global("eye_l").origin
		res[str(dist)] = {"yaw_err_rad": snappedf(yaw_err, 0.01), "iris_x": snappedf((p.bone_global("eye_l").basis.inverse() * iris).x, 0.0001)}
	CastRig.the_dog = null
	p.queue_free()
	d.queue_free()
	var ok: bool = float(res["5.0"]["yaw_err_rad"]) < 0.35 and float(res["12.0"]["yaw_err_rad"]) > 0.4
	return {"pass": ok, "dog_at": res}

## She stops in front (1.6 m, off to one side): the body turns to her; she goes: it turns back.
func _case_turns_body() -> Dictionary:
	var p := _person("old_lady")
	var d := _fake_dog(Vector3(-1.0, 0, -1.25))
	CastRig.the_dog = d
	_run(p, 150)
	var y_in: float = p.bone_global("root").basis.get_euler().y
	var want := atan2(1.0, 1.25)
	d.global_position = Vector3(-6.0, 0, 8.0)
	_run(p, 240)
	var y_out: float = p.bone_global("root").basis.get_euler().y
	CastRig.the_dog = null
	p.queue_free()
	d.queue_free()
	return {"pass": absf(y_in - want) < 0.3 and absf(y_out) < 0.15, "root_yaw_rad": [snappedf(y_in, 0.01), snappedf(y_out, 0.01)], "want": snappedf(want, 0.01)}

## Each walks their own way: the old lady's small steps, the child's skip, the postman's brisk stride.
func _case_walk_styles() -> Dictionary:
	var res := {}
	for role in ["old_lady", "child", "postman"]:
		var p := _person(role)
		p.speed_override = 1.1
		p.speed = 1.1
		var zl := []
		var ry := []
		var arm := []
		for i in 180:
			_run(p, 1)
			zl.append(p.bone_global("foot_l").origin.z - p.bone_global("foot_r").origin.z)
			ry.append(p.bone_global("root").origin.y)
			arm.append(p.bone_global("hand_r").origin.z)
		res[role] = {"stride_m": snappedf(zl.max() - zl.min(), 0.01), "rise_m": snappedf(ry.max() - ry.min(), 0.001), "arm_swing_m": snappedf(arm.max() - arm.min(), 0.01),
			"stride_share": snappedf((zl.max() - zl.min()) / p.H, 0.01)}
		p.queue_free()
	var ok: bool = res["old_lady"]["stride_share"] < res["postman"]["stride_share"] - 0.08 and res["child"]["rise_m"] > res["postman"]["rise_m"] * 1.5 \
		and res["postman"]["arm_swing_m"] > res["old_lady"]["arm_swing_m"] * 1.5
	return {"pass": ok, "walks": res}


# ------------------------------------------------------------------ moods at six metres, the four friendship looks (item 2)
## The mouth changes SHAPE: a wide smile (corners up and out, teeth), an O (corners in,
## round and open), a flat line, a frown (corners down). Measured in head heights.
func _case_mouth_shapes() -> Dictionary:
	var p := _person()
	var res := {}
	var shapes := {"wide_smile": {"smile": 1.0}, "o": {"smile": 0.0, "mouth_open": 0.85}, "flat": {"smile": 0.0}, "frown": {"smile": -1.0}}
	for nm in shapes:
		var c := P_NEUTRAL.duplicate()
		for k in shapes[nm]:
			c[k] = shapes[nm][k]
		p.set_channels(c)
		_run(p, 90)
		var l := p.bone_global("mouth_l").origin
		var r := p.bone_global("mouth_r").origin
		var m := p.bone_global("mouth_c").origin
		var ob := p.bone_global("mouth_o").basis
		res[nm] = {"corners_up": snappedf(((l.y + r.y) * 0.5 - m.y) / p.hr, 0.01), "width": snappedf((r.x - l.x) / p.hr, 0.01),
			"open_w": snappedf(ob.x.length(), 0.01), "open_h": snappedf(ob.y.length(), 0.01)}
	p.queue_free()
	var w: Dictionary = res["wide_smile"]
	var o: Dictionary = res["o"]
	var f: Dictionary = res["flat"]
	var fr: Dictionary = res["frown"]
	var ok: bool = w["corners_up"] > 0.2 and w["width"] > f["width"] + 0.12 and w["open_w"] > 0.3 and o["width"] < f["width"] - 0.1 and o["open_h"] >= o["open_w"] * 0.9 \
		and o["open_h"] > 0.7 and absf(f["corners_up"]) < 0.05 and f["open_h"] < 0.1 and fr["corners_up"] < -0.2
	return {"pass": ok, "shapes": res}

## Each friendship level has its own outline, measured on the bones: a stranger's hands
## are folded in front (or behind) and the body is turned a little away; knows her: hands
## at the sides; a friend: hands together in front, the head on one side; a best friend:
## the arms open wide. The smile grows with the level.
func _case_friend_levels() -> Dictionary:
	var res := {}
	var ok := true
	for role in ["old_lady", "postman", ""]:
		var p := _person(role)
		p.set_mood("neutral" if role != "old_lady" else "kind")
		var lv := {}
		for level in 4:
			p.set_friend(level)
			p.set_channels({})
			_run(p, 150)
			var hl := p.bone_global("hand_l").origin
			var hr_ := p.bone_global("hand_r").origin
			var shw: float = p.sw * 2.0
			var yaw: float = p.bone_global("root").basis.get_euler().y
			var tilt: float = p.bone_global("head").basis.get_euler().z
			lv[level] = {"hands_apart": snappedf(hl.distance_to(hr_) / shw, 0.01), "hands_fwd": snappedf(-(hl.z + hr_.z) * 0.5, 0.01),
				"hands_up": snappedf(((hl.y + hr_.y) * 0.5) / p.H, 0.01), "yaw": snappedf(yaw, 0.01), "tilt": snappedf(tilt, 0.01), "smile": snappedf(float(p.sm.get("smile", 0.0)), 0.01)}
		var a: Dictionary = lv[0]
		var b: Dictionary = lv[1]
		var c: Dictionary = lv[2]
		var d: Dictionary = lv[3]
		var folded: bool = a["hands_apart"] < 0.9 and absf(a["yaw"]) > 0.25
		var sides: bool = b["hands_apart"] > 0.95 and b["hands_up"] < 0.5 and absf(b["yaw"]) < 0.1
		var clasped: bool = (c["hands_apart"] < 0.6 or role == "postman") and absf(c["tilt"]) > 0.05
		var warm: bool = not _arm_out(p, "l") and not _arm_out(p, "r") and d["hands_fwd"] > 0.05 and absf(d["tilt"]) > 0.05      # settled: no arm held out (5 Dec 05:15)
		var smiles: bool = a["smile"] < b["smile"] and b["smile"] < c["smile"] and c["smile"] < d["smile"]
		var good := folded and sides and clasped and warm and smiles
		res[role if role != "" else "plain"] = {"levels": lv, "ok": [folded, sides, clasped, warm, smiles]}
		ok = ok and good
		p.queue_free()
	return {"pass": ok, "people": res}


# ------------------------------------------------------------------ a friendship in what they DO (5 Dec 05:15, item 1)
## An arm "held straight out": the upper arm within 25 degrees of level and the elbow
## straighter than 35 degrees, the hand far from the body.
func _arm_out(p: CastPerson, e: String) -> bool:
	var sh := p.bone_global("arm0_" + e).origin
	var el := p.bone_global("arm1_" + e).origin
	var ha := p.bone_global("hand_" + e).origin
	var u := el - sh
	var f := ha - el
	return absf(u.normalized().y) < 0.42 and u.angle_to(f) < deg_to_rad(35.0) and sh.distance_to(ha) > 0.8 * (u.length() + f.length())

## She comes in from 9 m to 2.2 m in front (a trot, 2.5 m/s) and stays. Sampled in the
## two seconds from the moment she is in range, the four levels DO different things:
## a stranger turns the head to her and back, the body not; knows her: a nod and one
## hand up by the head, once; a friend: turns the body to her, a wide open smile, the
## greeting sound, pats on the knee; a best friend: the whole body (each their own),
## then settles. Postman and old lady (the sheet's two), and the five best friends differ.
func _case_friend_react() -> Dictionary:
	var res := {}
	var ok := true
	for role in ["postman", "old_lady"]:
		var lv := {}
		for level in 4:
			var p := _person(role)
			p.set_friend(level)
			p._far_armed = false        # the near ladder (5 m) only: the best friend's hail from 12 m is rule best_from_far
			var voices := [0]
			var reacts := []
			p.voice.connect(func(_w): voices[0] += 1)
			p.reacted.connect(func(_l, w): reacts.append(w))
			var d := _fake_dog(Vector3(1.2, 0, -9.0))
			CastRig.the_dog = d
			_run(p, 60)
			var t_in := -1.0
			var head_err := []
			var root_yaw := []
			var hand_up := 0
			var nod := 0.0
			var smile_max := 0.0
			var open_max := 0.0
			var pats := 0
			var was_near := false
			var energy := 0.0
			var kmin := 9.0
			var prev: Array = p.snapshot()
			var hd0: float = p.bone_global("head").basis.get_euler().x
			for f in 360:
				var z: float = minf(-2.2, -9.0 + 2.5 * f * DT)
				d.global_position = Vector3(0.4, 0, z)
				_run(p, 1)
				if t_in < 0.0 and p.acting() != "":
					t_in = f * DT
				if t_in < 0.0:
					prev = p.snapshot()
					continue
				var since := f * DT - t_in
				var hd: Transform3D = p.global_transform * p.bone_global("head")
				var to := CastRig.dog_head_of(d) - hd.origin
				var fw := -hd.basis.z
				head_err.append(absf(Vector2(fw.x, fw.z).angle_to(Vector2(to.x, to.z))))
				root_yaw.append(p.bone_global("root").basis.get_euler().y)
				var sh_y: float = p.bone_global("arm0_r").origin.y
				if p.bone_global("hand_r").origin.y > sh_y + 0.02:
					hand_up += 1
				nod = minf(nod, p.bone_global("head").basis.get_euler().x - hd0)
				smile_max = maxf(smile_max, float(p.sm.get("smile", 0.0)))
				open_max = maxf(open_max, float(p.sm.get("mouth_open", 0.0)))
				var kn := p.bone_global("leg1_r").origin.lerp(p.bone_global("leg0_r").origin, 0.5)
				var kd := (p.bone_global("hand_r") * Vector3(0, -0.05 * p.H, 0)).distance_to(kn)      # the palm
				kmin = minf(kmin, kd)
				if kd < 0.075 * p.H and not was_near:
					pats += 1
					was_near = true
				elif kd > 0.095 * p.H:
					was_near = false
				var cur: Array = p.snapshot()
				if since < 2.0:
					# how far the hands, the head and the hips travel: the body's energy
					for bn in ["hand_l", "hand_r", "head", "hips"]:
						var bi: int = p.B[bn]
						energy += (cur[bi] as Transform3D).origin.distance_to((prev[bi] as Transform3D).origin)
				prev = cur
			var n := head_err.size()
			var at := func(sec: float) -> int: return clampi(int(sec * 60.0), 0, n - 1)
			var want_yaw := atan2(-0.4, 2.2)
			var r := {"react": reacts, "voices": voices[0], "head_err": [snappedf(head_err[at.call(0.6)], 0.01), snappedf(head_err[at.call(3.5)], 0.01)],
				"root_yaw": [snappedf(root_yaw[at.call(0.0)], 0.01), snappedf(root_yaw[at.call(1.5)], 0.01)], "hand_up_s": snappedf(hand_up * DT, 0.01),
				"nod_rad": snappedf(nod, 0.01), "smile_max": snappedf(smile_max, 0.01), "open_max": snappedf(open_max, 0.01), "knee_pats": pats,
				"travel_m_2s": snappedf(energy, 0.01), "knee_min_m": snappedf(kmin, 0.01), "acting_at_4s": p.acting()}
			var good: bool = reacts.size() == 1
			match level:
				0:
					good = good and float(r["head_err"][0]) < 0.45 and float(r["head_err"][1]) > 0.5 and absf(root_yaw[at.call(1.5)] - root_yaw[0]) < 0.2 and voices[0] == 0 and hand_up == 0
				1:
					good = good and r["hand_up_s"] > 0.3 and r["hand_up_s"] < 1.3 and nod < -0.12 and voices[0] == 0 and absf(root_yaw[at.call(1.5)] - root_yaw[0]) < 0.25
				2:
					good = good and voices[0] == 1 and smile_max > 0.9 and open_max > 0.35 and pats >= 2 and absf(root_yaw[at.call(1.5)] - want_yaw) < 0.35
				3:
					good = good and voices[0] == 1 and absf(root_yaw[at.call(1.5)] - want_yaw) < 0.35
			r["ok"] = good
			lv[level] = r
			ok = ok and good
			CastRig.the_dog = null
			p.queue_free()
			d.queue_free()
		# the best friend's moment moves the body most; a stranger's least
		var e := []
		for level in 4:
			e.append(float(lv[level]["travel_m_2s"]))
		var order: bool = e[0] < e[1] and e[0] < e[2] and e[3] > e[1] and e[3] > e[2]
		ok = ok and order
		res[role] = {"levels": lv, "energy_order_ok": order}
	var best := {}
	for role in CastResidents.ROLES:
		var q := _person(role)
		best[role] = q.reaction_for(3)
		q.queue_free()
	var own: bool = best.values().size() >= 5 and (best.values().filter(func(v): return v != "delight").size() >= 4)
	return {"pass": ok and own, "people": res, "best_friend_moments": best}

## No arm is ever held straight out for more than a second: five residents and anyone
## plain, every friendship level, she trots in and stays (the reaction plays, then they
## settle), then she says hello. The longest run of frames with an arm straight out.
func _case_no_straight_arms() -> Dictionary:
	var res := {}
	var worst := 0
	for role in ["old_lady", "postman", "child", "gardener", "baker", ""]:
		var runs := {}
		for level in [0, 1, 2, 3]:
			var p := _person(role)
			p.set_friend(level)
			var d := _fake_dog(Vector3(0.6, 0, -9.0))
			CastRig.the_dog = d
			var run := {"l": 0, "r": 0}
			var longest := 0
			for f in 600:
				d.global_position = Vector3(0.3, 0, minf(-0.9, -9.0 + 2.5 * f * DT))
				if f == 360:
					p.on_dog_hello(d)
				_run(p, 1)
				for e in ["l", "r"]:
					run[e] = run[e] + 1 if _arm_out(p, e) else 0
					longest = maxi(longest, int(run[e]))
			runs[str(level)] = longest
			worst = maxi(worst, longest)
			CastRig.the_dog = null
			p.queue_free()
			d.queue_free()
		res[role if role != "" else "plain"] = runs
	return {"pass": worst < 60, "longest_arm_out_frames": worst, "by_level": res}


# ------------------------------------------------------------------ faces that read (5 Dec 05:15, item 2)
## From the chase camera at four metres (FOV 58, 844 x 390, pitch -9) each of happy, cross,
## surprised and fond is told from the others by the FACE alone, in pixels: the mouth's
## corners (up or down), its opening, how open the eyes are, how high the brows sit. And
## the face's own light: eyes, teeth and lips give off some (vertex alpha < 1), a darker
## face more; the cast's material is the shader that turns it into light.
func _case_faces_read() -> Dictionary:
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), Vector3(0, 0.79 + 0.45, 4.0))
	var k := 390.0 / get_viewport().get_visible_rect().size.y
	var p := _person()
	p.rotation.y = PI
	var px := func(v: Vector3) -> Vector2: return cam.unproject_position(p.global_transform * v) * k
	var res := {}
	for m in ["neutral", "happy", "cross", "surprised", "fond"]:
		p.set_channels({})
		p.set_mood(m)
		_run(p, 120)
		var c: Vector2 = px.call(p.bone_global("mouth_c").origin)
		var l: Vector2 = px.call(p.bone_global("mouth_l").origin)
		var r: Vector2 = px.call(p.bone_global("mouth_r").origin)
		var hb := p.bone_global("head")
		var per_hr: float = (px.call(hb.origin) as Vector2).distance_to(px.call(hb.origin + hb.basis.y.normalized() * p.hr))
		var ob := p.bone_global("mouth_o").basis
		var eb := p.bone_global("eye_l").basis
		var eye_y := p.bone_global("eye_l").origin
		var brow: Vector2 = px.call(p.bone_global("brow_l").origin)
		var eye: Vector2 = px.call(eye_y)
		res[m] = {"corners_px": snappedf(c.y - (l.y + r.y) * 0.5, 0.01), "open_px": snappedf(ob.y.length() / hb.basis.y.length() * 0.19 * 0.85 * 2.0 * per_hr, 0.01),
			"eye_px": snappedf(eb.y.length() / hb.basis.y.length() * 0.155 * 0.88 * 2.0 * per_hr, 0.01), "brow_px": snappedf(eye.y - brow.y, 0.01),
			"tilt": snappedf(hb.basis.get_euler().z, 0.01), "head_px": snappedf(per_hr * 2.0, 0.1)}
	p.queue_free()
	var n: Dictionary = res["neutral"]
	var h: Dictionary = res["happy"]
	var c2: Dictionary = res["cross"]
	var s2: Dictionary = res["surprised"]
	var f: Dictionary = res["fond"]
	var reads := {
		"happy": h["corners_px"] > 1.0 and h["open_px"] > 0.8,
		"cross": c2["corners_px"] < -0.8 and c2["brow_px"] < n["brow_px"] - 0.4,
		"surprised": s2["open_px"] > 2.0 and s2["eye_px"] > n["eye_px"] * 1.15 and s2["brow_px"] > n["brow_px"] + 0.6,
		"fond": f["corners_px"] > 0.7 and f["eye_px"] < n["eye_px"] * 0.8 and f["open_px"] < h["open_px"] and absf(f["tilt"]) > 0.1,
	}
	# every two moods differ by at least 1.5 px summed over the four measures
	var keys := ["happy", "cross", "surprised", "fond"]
	var least := 99.0
	for i in 4:
		for j in range(i + 1, 4):
			var a: Dictionary = res[keys[i]]
			var b: Dictionary = res[keys[j]]
			var dsum := 0.0
			for q in ["corners_px", "open_px", "eye_px", "brow_px"]:
				dsum += absf(float(a[q]) - float(b[q]))
			least = minf(least, dsum)
	# the face's own light
	var lit := {}
	for nm in ["dark", "light"]:
		var q := CastPerson.new({"skin": Color(0.33, 0.21, 0.15) if nm == "dark" else Color(0.93, 0.78, 0.68)})
		q.idle = false
		add_child(q)
		var eye_lit := 0
		var eye_all := 0
		var front := 0.0
		var nf := 0
		for i in q._V.size():
			var bi: int = q._BI[i * 4]
			if bi == q.B["eye_l"] or bi == q.B["iris_l"]:
				eye_all += 1
				if q._C[i].a < 0.8:
					eye_lit += 1
			elif bi == q.B["head"] and q._N[i].z < -0.7:
				front += 1.0 - q._C[i].a
				nf += 1
		lit[nm] = {"eye_lit_share": snappedf(float(eye_lit) / maxf(eye_all, 1), 0.01), "face_front_light": snappedf(front / maxf(nf, 1), 0.02)}
		q.queue_free()
	var mat: Material = CastRig._shared_mat
	# (brief 125) the face's own light is ONE fill for every skin (shade lowers a face evenly,
	# features keep their contrast), and the colours take the path StandardMaterial3D takes
	var shader_ok: bool = mat is ShaderMaterial and str((mat as ShaderMaterial).shader.code).contains("EMISSION") \
		and str((mat as ShaderMaterial).shader.code).contains("if (!OUTPUT_IS_SRGB)")
	var light_ok: bool = lit["dark"]["eye_lit_share"] > 0.6 and lit["dark"]["face_front_light"] >= lit["light"]["face_front_light"] - 0.005 \
		and lit["light"]["face_front_light"] >= 0.12
	var ok: bool = not reads.values().has(false) and least >= 1.5 and shader_ok and light_ok
	return {"pass": ok, "reads": reads, "least_px_apart": snappedf(least, 0.01), "moods": res, "own_light": lit, "shader": shader_ok}


# ------------------------------------------------------------------ the STORY lane's asks (5 Dec 05:15, item 3)
## The old lady on her bench (seat 0.45 m): knitting with the hands LOW together (not
## "hooray"), the needles shown; a hello from the seat: she leans, her hand reaches the
## dog's head, the biscuit is offered, her hips stay on the seat and the needles are put
## away; a hand held out (take) reaches the point; a biscuit held up above her head (the
## biscuit shows, then goes); then back to the knitting.
func _case_old_lady_bench() -> Dictionary:
	var p := _person("old_lady")
	p.set_pose("sit")
	p.set_channels({"seat": 0.45})
	p.set_knitting(true)
	_run(p, 150)
	var sh_y := p.bone_global("arm0_r").origin.y
	var hl := p.bone_global("hand_l").origin
	var hr_ := p.bone_global("hand_r").origin
	var hips_sit := p.bone_global("hips").origin.y
	var needles := p.bone_global("held_r").basis.y.length()
	var knit_ok: bool = hl.y < sh_y - 0.2 and hr_.y < sh_y - 0.2 and hl.distance_to(hr_) < 0.25 and minf(hl.y, hr_.y) > 0.45 and needles > 0.9
	# a hello from the seat
	var d := _fake_dog(Vector3(0.1, 0, -0.85))
	CastRig.the_dog = d
	var offers := []
	p.offers.connect(func(w, _at): offers.append(w))
	p.on_dog_hello(d)
	var reach := 9.0
	var hips_most := 0.0
	var needles_away := 9.0
	var biscuit_seen := false
	for f in 360:
		_run(p, 1)
		reach = minf(reach, (p.global_transform * p.bone_global("hand_r").origin).distance_to(CastRig.dog_head_of(d)))
		hips_most = maxf(hips_most, absf(p.bone_global("hips").origin.y - hips_sit))
		needles_away = minf(needles_away, p.bone_global("held_r").basis.y.length())
		if p._offer != null and p._offer.visible and p._offer.global_basis.get_scale().x > 0.5:
			biscuit_seen = true
		if p.hello_step == "" and f > 30:
			break
	var hello_ok: bool = reach < 0.16 and hips_most < 0.06 and offers.has("biscuit") and needles_away < 0.05 and biscuit_seen
	# a hand held out
	var pt := p.to_global(Vector3(0.1, 0.45, -0.55))      # where her mouth would be, the dog at the hello spot
	p.act("take", 0.0, pt)
	var palm := 9.0
	for f in 120:
		_run(p, 1)
		palm = minf(palm, (p.global_transform * (p.bone_global("hand_r") * Vector3(0, -0.05 * p.H, 0))).distance_to(pt))
	_run(p, 60)
	# a biscuit held up
	p.act("treat_up", 0.0, CastRig.dog_head_of(d))
	var top := 0.0
	var shown_up := false
	for f in int(CastPerson.ACTS["treat_up"] * 60.0) - 20:
		_run(p, 1)
		top = maxf(top, p.bone_global("hand_r").origin.y - p.bone_global("head").origin.y)
		shown_up = shown_up or (p._offer != null and p._offer.visible)
	_run(p, 60)
	var gone: bool = p._offer == null or not p._offer.visible
	_run(p, 120)
	var back_to_it := float(p.sm.get("knit", 0.0)) > 0.8
	CastRig.the_dog = null
	p.queue_free()
	d.queue_free()
	var ok: bool = knit_ok and hello_ok and palm < 0.12 and top > 0.0 and shown_up and gone and back_to_it
	return {"pass": ok, "knit": {"ok": knit_ok, "hands_below_shoulder_m": [snappedf(sh_y - hl.y, 0.01), snappedf(sh_y - hr_.y, 0.01)], "hands_apart_m": snappedf(hl.distance_to(hr_), 0.01), "needles": snappedf(needles, 0.01)},
		"hello": {"ok": hello_ok, "hand_to_head_m": snappedf(reach, 0.01), "hips_moved_m": snappedf(hips_most, 0.01), "offers": offers, "needles_away": snappedf(needles_away, 3), "biscuit_seen": biscuit_seen},
		"held_out_palm_m": snappedf(palm, 0.01), "treat_up": {"hand_above_head_m": snappedf(top, 0.01), "biscuit": shown_up, "then_gone": gone}, "back_to_knitting": back_to_it}

## The cat curled up ASLEEP (pose "curl"): eyes shut, the head laid down (5 cm lower on the back than a loaf's), the
## body bent round (pelvis against chest more than a radian), the nose near the tail's
## tip, slow breaths; a loaf is not bent.
func _case_cat_curl() -> Dictionary:
	var res := {}
	for pz in ["curl", "loaf"]:
		var c := _cat()
		c.idle = true
		c.set_pose(pz)
		c.set_mood("sleepy")
		_run(c, 180)
		var fp := -c.bone_global("pelvis").basis.z
		var fc := -c.bone_global("chest").basis.z
		var bend := absf(Vector2(fp.x, fp.z).angle_to(Vector2(fc.x, fc.z)))
		var br := []
		for i in 120:
			_run(c, 2)
			br.append(c.bone_global("fur_m").basis.y.length())
		var nose := c.bone_global("head") * Vector3(0, -0.02, -0.08)
		res[pz] = {"eye": snappedf(c.bone_global("eye_l").basis.y.length(), 0.01), "head_below_back_m": snappedf(c.bone_global("chest").origin.y + 0.05 - c.bone_global("head").origin.y, 0.01),
			"bend_rad": snappedf(bend, 0.01), "nose_to_tail_m": snappedf(nose.distance_to(c.bone_global("tail6").origin), 0.01), "breath": snappedf(br.max() - br.min(), 0.001)}
		c.queue_free()
	var cu: Dictionary = res["curl"]
	var ok: bool = cu["eye"] < 0.2 and cu["head_below_back_m"] > res["loaf"]["head_below_back_m"] + 0.05 and cu["bend_rad"] > 1.0 and cu["nose_to_tail_m"] < 0.3 and cu["breath"] > 0.03 and res["loaf"]["bend_rad"] < 0.3
	return {"pass": ok, "poses": res}

## The skirt never splits: in the bend, the crouch-less seat and a stride, no edge round
## its hem stretches past 1.8 times its rest length, and in the bend the skirt's front
## stays in front of the knees.
func _case_skirt_whole() -> Dictionary:
	var res := {}
	var ok := true
	for how in ["bend", "sit", "walk"]:
		var p := _person("old_lady")
		var d: Node3D = null
		match how:
			"bend":
				d = _fake_dog(Vector3(0.1, 0, -0.85))
				CastRig.the_dog = d
				p.on_dog_hello(d)
				_run(p, 90)
			"sit":
				p.set_pose("sit")
				p.set_channels({"seat": 0.45})
				_run(p, 120)
			"walk":
				p.speed_override = 1.0
				p.speed = 1.0
				_run(p, 50)
		var sk: Array = p.skinned()
		var V: PackedVector3Array = sk[0]
		var at: Array = p.skirt_at
		var n: int = at[1]
		var stretch := 0.0
		for j in int(at[2]):
			for i in n:
				var a: int = int(at[0]) + j * n + i
				var b: int = int(at[0]) + j * n + (i + 1) % n
				var rest: float = (p._V[a] as Vector3).distance_to(p._V[b])
				stretch = maxf(stretch, V[a].distance_to(V[b]) / maxf(rest, 0.0001))
		var front_hem: Vector3 = V[int(at[0]) + (int(at[2]) - 1) * n]
		var knee_z := minf(p.bone_global("leg1_l").origin.z, p.bone_global("leg1_r").origin.z)
		var good: bool = stretch < 1.8 and (how != "bend" or front_hem.z < knee_z)
		res[how] = {"stretch": snappedf(stretch, 0.01), "front_hem_z": snappedf(front_hem.z, 0.01), "knee_z": snappedf(knee_z, 0.01), "ok": good}
		ok = ok and good
		CastRig.the_dog = null
		p.queue_free()
		if d != null:
			d.queue_free()
	return {"pass": ok, "skirt": res}


# ------------------------------------------------------------------ the DOG lane's asks (5 Dec 05:15, item 4)
## greet_spot() is at the height of the face as it will be at the hello (within 0.15 m
## of the head bone in the fuss), and the hello's crouch brings a grown-up's face down
## to within 0.55 m of the dog's head (0.45 m up), the child's and the old lady's too.
func _case_greet_height() -> Dictionary:
	var res := {}
	var ok := true
	for role in ["postman", "gardener", "old_lady", "child", "baker"]:
		var p := _person(role)
		var spot_y := p.greet_spot().y
		var d := _fake_dog(Vector3(0.05, 0, -0.8))
		CastRig.the_dog = d
		p.on_dog_hello(d)
		var face := 9.0
		for f in 180:
			_run(p, 1)
			if p.hello_step == "fuss":
				face = minf(face, (p.global_transform * p.bone_global("head").origin).y)
		var dog_y := CastRig.dog_head_of(d).y
		var good: bool = absf(spot_y - face) < 0.15 and face - dog_y < 0.55
		res[role] = {"greet_spot_y": snappedf(spot_y, 0.01), "face_in_fuss_y": snappedf(face, 0.01), "above_dog_m": snappedf(face - dog_y, 0.01), "ok": good}
		ok = ok and good
		CastRig.the_dog = null
		p.queue_free()
		d.queue_free()
	return {"pass": ok, "people": res}

## She GIVES (dog.giving(), give_at by the person, 0.9 m in front, carrying a thing):
## the person comes down, takes it (dog.hand_over is called) and it is in the right hand.
func _case_takes_a_give() -> Dictionary:
	var res := {}
	var ok := true
	for role in ["postman", "old_lady", ""]:
		var p := _person(role)
		var d := _fake_dog(Vector3(0.05, 0, -0.9))
		var it := FakeItem.new()
		d.add_child(it)
		d.carrying = it
		CastRig.the_dog = d
		_run(p, 30)
		d.give_at = p.global_position
		var tk := []
		p.took.connect(func(x): tk.append(x))
		for f in 240:
			_run(p, 1)
		var good: bool = tk.size() == 1 and it.hand == p.hand_socket("r") and d.carrying == null
		res[role if role != "" else "plain"] = {"took": tk.size(), "in_hand": it.hand == p.hand_socket("r"), "ok": good}
		ok = ok and good
		CastRig.the_dog = null
		p.queue_free()
		d.queue_free()
	return {"pass": ok, "people": res}

## What a person holds out is held still at her mouth (offering(), offer_point() within
## 0.15 m of her mouth, a dog's last reach, for over two seconds), and hand_over() gives it up as a node with
## meta "what" (signal given); not taken, it goes back in the pocket.
func _case_offer_handover() -> Dictionary:
	var res := {}
	var ok := true
	for role in ["old_lady", "postman", "baker"]:
		var p := _person(role)
		var d := _fake_dog(Vector3(0.05, 0, -0.8))
		CastRig.the_dog = d
		var gv := []
		p.given.connect(func(w, n): gv.append([w, n]))
		p.on_dog_hello(d)
		var held := 0
		var what := ""
		for f in 400:
			_run(p, 1)
			if p.offering() != "":
				what = p.offering()
				if p.offer_point().distance_to(CastRig.dog_mouth_of(d)) < 0.15:
					held += 1
		# a second time: taken from the hand at once
		_run(p, 60)
		p.on_dog_hello(d)
		p.hello_n = 0
		p.hello_answer = str(CastPerson.ANSWERS[role][0])
		var node: Node3D = null
		for f in 300:
			_run(p, 1)
			if p.offering() != "" and node == null:
				_run(p, 30)
				node = p.hand_over()
		var good: bool = what in ["biscuit", "letter", "crust"] and held > 120 and node != null and str(node.get_meta("what", "")) == what and gv.size() == 1 and p.offering() == ""
		res[role] = {"what": what, "held_at_mouth_s": snappedf(held / 60.0, 0.01), "handed": node != null, "given": gv.size(), "ok": good}
		ok = ok and good
		if node != null:
			node.queue_free()
		CastRig.the_dog = null
		p.queue_free()
		d.queue_free()
	return {"pass": ok, "people": res}


# ------------------------------------------------------------------ small things (5 Dec 05:15, item 5)
## A figure more than three metres from her takes the blob shadow by itself, and the
## real one again when she comes near; one set to "blob" or "none" stays so.
func _case_shadow_auto() -> Dictionary:
	var res := {}
	var p := _person("postman")
	var cat := _cat()
	var q := _person("child")
	q.set_shadow("none")
	var d := _fake_dog(Vector3(0, 0, -2.0))
	CastRig.the_dog = d
	for f in [p, cat, q]:
		(f as CastRig).shadow_by_distance()
	res["near"] = [p.shadow_mode, cat.shadow_mode, q.shadow_mode, p.mesh_inst.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON]
	d.global_position = Vector3(0, 0, -5.0)
	for f in [p, cat, q]:
		(f as CastRig).shadow_by_distance()
	res["far"] = [p.shadow_mode, cat.shadow_mode, q.shadow_mode, p.mesh_inst.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF and p.blob.visible]
	d.global_position = Vector3(0, 0, -3.1)
	p.shadow_by_distance()
	res["edge_3.1m"] = p.shadow_mode
	d.global_position = Vector3(0, 0, -2.5)
	p.shadow_by_distance()
	res["back_2.5m"] = p.shadow_mode
	CastRig.the_dog = null
	for f in [p, cat, q, d]:
		f.queue_free()
	var ok: bool = res["near"] == ["real", "real", "none", true] and res["far"] == ["blob", "blob", "none", true] and res["edge_3.1m"] == "blob" and res["back_2.5m"] == "real"
	return {"pass": ok, "modes": res}

## On a wall top 8 m ahead of the chase lens (1.8 m high), the squirrel and the crow are
## big enough (side-on: squirrel 55 px long or more, crow 70), and the crow flying 2.5 m
## along the wall top to the next perch stays inside the 844 x 390 frame all the way.
func _case_wall_top_reads() -> Dictionary:
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), Vector3(0, 0.79, 0))
	var vp := Vector2(844, 390)
	var sq := _squirrel()
	sq.global_position = Vector3(-1.2, 1.8, -8.0)
	sq.rotation.y = PI * 0.5
	var c := _crow()
	c.global_position = Vector3(0.6, 1.8, -8.0)
	c.rotation.y = -PI * 0.5
	_run(sq, 30)
	_run(c, 30)
	var rs := sq.screen_rect(cam, vp)
	var rc := c.screen_rect(cam, vp)
	var a := Vector3(0.6, 1.8, -8.0)
	var b := Vector3(3.1, 1.8, -8.0)
	c.act("fly")
	var inside := true
	var worst := Rect2(Vector2(9999, 9999), Vector2.ZERO)
	for f in int(CastCrow.ACTS["fly"] * 60.0):
		_run(c, 1)
		if c.air_k() >= 0.0:
			c.global_position = CastCrow.arc(a, b, c.air_k(), 0.6)
		var r := c.screen_rect(cam, vp)
		worst = worst.merge(r) if worst.size != Vector2.ZERO else r
		inside = inside and r.position.x >= 0.0 and r.position.y >= 0.0 and r.end.x <= vp.x and r.end.y <= vp.y
	sq.queue_free()
	c.queue_free()
	cam.queue_free()
	var ok: bool = rs.size.x >= 55.0 and rc.size.x >= 70.0 and inside
	return {"pass": ok, "squirrel_px": [snappedf(rs.size.x, 0.1), snappedf(rs.size.y, 0.1)], "crow_px": [snappedf(rc.size.x, 0.1), snappedf(rc.size.y, 0.1)],
		"flight_in_frame": inside, "flight_box": [snappedf(worst.position.x, 1), snappedf(worst.position.y, 1), snappedf(worst.end.x, 1), snappedf(worst.end.y, 1)], "sizes": [CastSquirrel.SIZE, CastCrow.SIZE]}


# ------------------------------------------------------------------ down to her level (item 3)
## She stops 0.9 m in front (her hello spot is 0.8 m): grown-ups crouch (the old lady bends), the child kneels,
## by themselves; through the chase camera (2 m behind her, 0.79 m up, pitched -9,
## FOV 58, 844 x 390) the whole head is then in the frame. She goes: they stand.
## A stranger stays up.
func _case_down_default() -> Dictionary:
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	var res := {}
	var ok := true
	for role in ["postman", "gardener", "old_lady", "child", "stranger"]:
		var p := _person(role if role != "stranger" else "postman")
		if role == "stranger":
			p.set_friend(0)
		var d := _fake_dog(Vector3(0, 0, -0.9))
		CastRig.the_dog = d
		cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), PI, 0)), d.global_position + Vector3(0, 0.79, -1.975))
		var k := 390.0 / get_viewport().get_visible_rect().size.y
		var top_y := func() -> float:
			var hb: Transform3D = p.global_transform * p.bone_global("head")
			return cam.unproject_position(hb.origin + Vector3(0, p.hr * 1.1, 0)).y * k
		var stand_top: float = top_y.call()
		var head0 := p.to_global(p.bone_global("head").origin).y
		_run(p, 180)
		var head1 := p.to_global(p.bone_global("head").origin).y
		var hips1 := p.to_global(p.bone_global("hips").origin).y
		var down_top: float = top_y.call()
		var knee_l := p.to_global(p.bone_global("leg1_l").origin)
		var hand_l := p.to_global(p.bone_global("hand_l") * Vector3(0, -0.05 * p.H, 0))     # the palm, not the wrist
		d.global_position = Vector3(4.0, 0, -5.0)
		_run(p, 30)
		d.global_position = Vector3(4.5, 0, -6.0)
		_run(p, 150)
		var head2 := p.to_global(p.bone_global("head").origin).y
		var r := {"head_m": [snappedf(head0, 0.01), snappedf(head1, 0.01), snappedf(head2, 0.01)], "hips_m": snappedf(hips1, 0.01),
			"head_top_px": [snappedf(stand_top, 0.1), snappedf(down_top, 0.1)], "hand_to_knee_m": snappedf(hand_l.distance_to(knee_l), 0.01)}
		var good: bool
		if role == "stranger":
			good = head1 > head0 - 0.05
		elif role == "child":
			good = hips1 < 0.5 and down_top > 0.0 and absf(head2 - head0) < 0.05
		else:
			good = head1 < head0 - 0.25 and down_top > 4.0 and absf(head2 - head0) < 0.05 and float(r["hand_to_knee_m"]) < 0.12
		r["ok"] = good
		res[role] = r
		ok = ok and good
		CastRig.the_dog = null
		p.queue_free()
		d.queue_free()
	cam.queue_free()
	return {"pass": ok, "people": res, "note": "head_top_px: the top of the head on a 390 px tall frame (negative: cut off), standing then down"}


# ------------------------------------------------------------------ the crow (item 7)
const CROW_CH := {
	"head_tilt": [0.8, ["head"]], "look": [Vector3(-1.5, 0.6, -0.8), ["neck", "head"]], "beak": [1.0, ["jaw"]],
	"wings": [1.0, ["wing_l", "wing_r"]], "flap": [1.0, ["wing_l", "wing_r"]], "tail_fan": [1.0, ["tail"]], "tail_up": [1.0, ["tail"]],
	"crouch": [1.0, ["root", "leg_l"]], "puff": [1.0, ["body"]], "blink": [1.0, ["eye_l", "eye_r"]],
}
const CROW_N := {"head_tilt": 0.0, "beak": 0.0, "wings": 0.0, "flap": 0.0, "tail_fan": 0.0, "tail_up": 0.0, "crouch": 0.0, "puff": 0.0, "blink": 0.0}
const CROW_ACTS := {
	"hop": [0.3, ["root", "shin_l"]], "caw": [0.5, ["jaw", "neck", "tail"]], "fly": [0.8, ["wing_l", "wing_r", "tail"]], "land": [0.4, ["wing_l", "tail"]],
	"pick": [0.6, ["neck", "head", "jaw"]], "drop": [0.4, ["jaw", "head"]], "peck": [0.5, ["neck", "head"]], "tug": [1.0, ["root", "neck", "wing_l"]],
	"strut": [1.2, ["body", "tail", "leg_l"]], "tilt": [0.6, ["head"]], "bob": [0.6, ["body", "neck"]],
}

func _crow() -> CastCrow:
	var c := CastCrow.new()
	c.idle = false
	add_child(c)
	return c

func _case_crow_cost() -> Dictionary:
	var c := _crow()
	var meshes := c.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.visible).size()
	c.set_shadow("blob")
	var blob_ok := c.blob.visible and c.mesh_inst.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var r := {"pass": c.tris <= 1500 and c.mesh_inst.mesh.get_surface_count() == 1 and meshes == 1 and blob_ok, "tris": c.tris, "bones": c._parent.size(), "tri_log": c.tri_log}
	c.queue_free()
	return r

func _case_crow_channels() -> Dictionary:
	var c := _crow()
	var bad := []
	var seen := {}
	var base: Array = _snap_after(c, CROW_N, 90)
	for key in CROW_CH:
		var sp: Array = CROW_CH[key]
		var chs := CROW_N.duplicate()
		chs[key] = sp[0]
		var mv := []
		for f in 40:
			c.set_channels(chs)
			_run(c, 1)
			for b in c.moved(base, c.snapshot(), 0.02):
				if not (b in mv):
					mv.append(b)
		var missing: Array = (sp[1] as Array).filter(func(b): return not (b in mv))
		var back: Array = _snap_after(c, CROW_N, 150)
		var left := c.moved(base, back, 0.02)
		seen[key] = {"missing": missing, "left": left}
		if not missing.is_empty() or not left.is_empty():
			bad.append(key)
	c.queue_free()
	return {"pass": bad.is_empty(), "channels": CROW_CH.size(), "bad": bad, "detail": seen if not bad.is_empty() else {}}

func _case_crow_acts() -> Dictionary:
	var c := _crow()
	c.set_channels(CROW_N)
	_run(c, 60)
	var base: Array = c.snapshot()
	var bad := []
	var info := {}
	var sig := {"caw": 0, "pick": 0, "peck": 0, "tug": 0, "drop": 0}
	c.cawed.connect(func(): sig["caw"] += 1)
	c.picked.connect(func(_a): sig["pick"] += 1)
	c.pecked.connect(func(_a): sig["peck"] += 1)
	c.tugged.connect(func(_a): sig["tug"] += 1)
	c.dropped.connect(func(): sig["drop"] += 1)
	for nm in CROW_ACTS:
		var sp: Array = CROW_ACTS[nm]
		c.act(nm, 0.0, c.to_global(Vector3(0.05, 0.05, -0.25)) if nm in ["pick", "peck", "tug", "tilt"] else null)
		var mv := []
		for f in int(float(CastCrow.ACTS[nm]) * 60.0):
			_run(c, 1)
			for b in c.moved(base, c.snapshot(), 0.02):
				if not (b in mv):
					mv.append(b)
		var missing: Array = (sp[1] as Array).filter(func(b): return not (b in mv))
		_run(c, 150)
		var ended := c.acting() == ""
		var left := c.moved(base, c.snapshot(), 0.02)
		info[nm] = {"missing": missing, "ended": ended, "left": left}
		if not missing.is_empty() or not ended or not left.is_empty():
			bad.append(nm)
	var refused := not c.act("juggle")
	# the beak socket follows the beak
	var sock := c.beak_socket()
	var s0 := sock.position
	c.act("pick")
	_run(c, 30)
	var s1 := sock.position
	# the hello: a tilt, then a bob, then a caw
	var d := _fake_dog(c.global_position + Vector3(0, 0, -1.0))
	var answers := []
	for n in 3:
		c.on_dog_hello(d)
		answers.append(c.hello_answer)
		_run(c, 30)
	var ok: bool = bad.is_empty() and refused and sig["caw"] >= 3 and sig["pick"] >= 1 and sig["peck"] >= 3 and sig["tug"] >= 1 and sig["drop"] >= 1 \
		and s0.distance_to(s1) > 0.05 and answers == ["tilt", "bob", "caw"] and c.is_in_group("greetable") and c.hello_kind() == "ask"
	c.queue_free()
	d.queue_free()
	return {"pass": ok, "acts": CROW_ACTS.size(), "bad": bad, "signals": sig, "refused_unknown": refused, "socket_moved_m": snappedf(s0.distance_to(s1), 0.01),
		"hello": answers, "detail": info if not bad.is_empty() else {}}

## A short flight: air_k runs 0 to 1 once; the arc peaks above the higher perch.
func _case_crow_fly() -> Dictionary:
	var c := _crow()
	var res := {}
	for nm in ["hop", "fly"]:
		c.act(nm)
		var lo := 2.0
		var hi := -1.0
		var frames := 0
		for f in int(float(CastCrow.ACTS[nm]) * 60.0) + 5:
			_run(c, 1)
			var ak := c.air_k()
			if ak >= 0.0:
				lo = minf(lo, ak)
				hi = maxf(hi, ak)
				frames += 1
		res[nm] = {"air_from": snappedf(lo, 0.02), "air_to": snappedf(hi, 0.02), "frames": frames}
	var a := Vector3(0, 2.0, 0)
	var b := Vector3(3.0, 1.2, 0)
	var mid := CastCrow.arc(a, b, 0.5, 0.6)
	c.queue_free()
	var ok: bool = res["hop"]["air_from"] < 0.1 and res["hop"]["air_to"] > 0.9 and res["fly"]["air_from"] < 0.1 and res["fly"]["air_to"] > 0.9 and mid.y > 2.0 and absf(mid.x - 1.5) < 0.01
	return {"pass": ok, "air": res, "arc_mid": [snappedf(mid.x, 0.01), snappedf(mid.y, 0.01)]}

## How big it reads: standing on a wall top 1.8 m high, 8 m ahead of the chase lens.
func _case_crow_reads() -> Dictionary:
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), Vector3(0, 0.79, 0))
	var vp := Vector2(844, 390)
	var c := _crow()
	c.global_position = Vector3(0, 1.8, -8.0)
	c.rotation.y = PI * 0.5
	_run(c, 30)
	var r8 := c.screen_rect(cam, vp)
	c.global_position = Vector3(0, 1.8, -4.0)
	_run(c, 2)
	var r4 := c.screen_rect(cam, vp)
	c.queue_free()
	cam.queue_free()
	return {"pass": r8.size.y > 14.0 and r8.size.x > 24.0, "note": "side-on on a 1.8 m wall top through the chase lens, 844 x 390; SIZE %.2f (life-size would be %.0f%% of this)" % [CastCrow.SIZE, 100.0 / CastCrow.SIZE],
		"at_8m_px": [snappedf(r8.size.x, 0.1), snappedf(r8.size.y, 0.1)], "at_4m_px": [snappedf(r4.size.x, 0.1), snappedf(r4.size.y, 0.1)]}

## Walks (legs in turn) under 0.7 m/s, hops (both together, the body up) above.
func _case_crow_gait() -> Dictionary:
	var res := {}
	for v in [0.4, 1.4]:
		var c := _crow()
		c.speed_override = v
		c.speed = v
		var rise := 0.0
		var apart := 0.0
		for i in 120:
			_run(c, 1)
			rise = maxf(rise, c.bone_global("root").origin.y)
			apart = maxf(apart, absf(c.bone_global("foot_l").origin.z - c.bone_global("foot_r").origin.z))
		res[str(v)] = {"gait": c.gait_now, "rise_m": snappedf(rise, 0.001), "feet_apart_m": snappedf(apart, 0.001)}
		c.queue_free()
	var ok: bool = res["0.4"]["gait"] == "walk" and res["1.4"]["gait"] == "hop" and res["0.4"]["feet_apart_m"] > 0.02 and res["1.4"]["rise_m"] > 0.05 and res["1.4"]["feet_apart_m"] < res["0.4"]["feet_apart_m"]
	return {"pass": ok, "gaits": res}


# ------------------------------------------------------------------ the puppy and the cheap scruffy dog (item 4)
const DOG_CH := {
	"ear_l": [1.0, ["ear_l"]], "ear_r": [1.0, ["ear_r"]], "tail_wag": [1.0, ["tail0", "tail2"]], "tail_up": [1.0, ["tail0"]],
	"look": [Vector3(-1.5, 0.3, -1.0), ["neck", "head"]], "mouth": [1.0, ["jaw"]], "tongue": [1.0, ["tongue"]], "blink": [1.0, ["eye_l", "eye_r"]],
	"crouch": [1.0, ["pelvis", "hl1_l"]], "head_tilt": [0.8, ["head"]], "bow": [1.0, ["pelvis", "fl1_l"]],
}
const DOG_N := {"ear_l": 0.0, "ear_r": 0.0, "tail_wag": 0.0, "tail_up": 0.0, "mouth": 0.0, "tongue": 0.0, "blink": 0.0, "crouch": 0.0, "head_tilt": 0.0, "bow": 0.0}
const DOG_ACTS := {
	"bounce": [0.8, ["fl0_l", "fl1_l", "pelvis"]], "tumble": [1.0, ["root", "fl0_l", "hl0_l"]], "bow": [0.8, ["pelvis", "fl0_l"]],
	"tug": [1.2, ["head", "pelvis", "jaw"]], "sit": [0.5, ["pelvis", "hl0_l"]], "yap": [0.4, ["jaw", "head"]], "spin": [0.7, ["root"]], "shake": [0.5, ["root", "head"]],
}

func _dog(k := "puppy") -> CastDog:
	var d := CastDog.new(k)
	d.idle = false
	add_child(d)
	return d

## Both kinds under 3,000 triangles, one draw; the cheap scruffy dog against the old one.
func _case_dog_cost() -> Dictionary:
	var res := {}
	var ok := true
	for k in CastDog.KINDS:
		var d := _dog(k)
		var meshes := d.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.visible).size()
		res[k] = {"tris": d.tris, "bones": d._parent.size()}
		ok = ok and d.tris <= 3000 and meshes == 1 and d.mesh_inst.mesh.get_surface_count() == 1
		d.queue_free()
	var old = load("res://cast/scruffy_dog.gd").new()
	add_child(old)
	var old_tris := 0
	for m in old.find_children("*", "MeshInstance3D", true, false):
		if (m as MeshInstance3D).mesh is ArrayMesh:
			var am: ArrayMesh = (m as MeshInstance3D).mesh
			for si in am.get_surface_count():
				old_tris += am.surface_get_array_index_len(si) / 3
	old.queue_free()
	return {"pass": ok, "kinds": res, "old_scruffy_tris": old_tris}

func _case_dog_channels() -> Dictionary:
	var bad := []
	var seen := {}
	for kd in ["puppy", "scruffy"]:
		var d := _dog(kd)
		var base: Array = _snap_after(d, DOG_N, 90)
		for key in DOG_CH:
			var sp: Array = DOG_CH[key]
			var chs := DOG_N.duplicate()
			chs[key] = sp[0]
			var mv := []
			for f in 60:
				d.set_channels(chs)
				_run(d, 1)
				for b in d.moved(base, d.snapshot(), 0.02):
					if not (b in mv):
						mv.append(b)
			var missing: Array = (sp[1] as Array).filter(func(b): return not (b in mv))
			var back: Array = _snap_after(d, DOG_N, 180)
			var left := d.moved(base, back, 0.02)
			if not missing.is_empty() or not left.is_empty():
				bad.append(kd + ":" + key)
				seen[kd + ":" + key] = {"missing": missing, "left": left}
		d.queue_free()
	return {"pass": bad.is_empty(), "channels": DOG_CH.size(), "bad": bad, "detail": seen}

func _case_dog_acts() -> Dictionary:
	var d := _dog("puppy")
	d.set_channels(DOG_N)
	_run(d, 60)
	var base: Array = d.snapshot()
	var bad := []
	var info := {}
	var yaps := [0]
	d.yapped.connect(func(): yaps[0] += 1)
	for nm in DOG_ACTS:
		var sp: Array = DOG_ACTS[nm]
		d.act(nm)
		var mv := []
		for f in int(float(CastDog.ACTS[nm]) * 60.0):
			_run(d, 1)
			for b in d.moved(base, d.snapshot(), 0.02):
				if not (b in mv):
					mv.append(b)
		var missing: Array = (sp[1] as Array).filter(func(b): return not (b in mv))
		_run(d, 180)
		var ended := d.acting() == ""
		var left := d.moved(base, d.snapshot(), 0.02)
		info[nm] = {"missing": missing, "ended": ended, "left": left}
		if not missing.is_empty() or not ended or not left.is_empty():
			bad.append(nm)
	var refused := not d.act("juggle")
	# the hello: the puppy bounces, tumbles, yaps; the dog next door bows, spins, shakes
	var fd := _fake_dog(d.global_position + Vector3(0, 0, -1.0))
	var pa := []
	for n in 3:
		d.on_dog_hello(fd)
		pa.append(d.hello_answer)
		_run(d, 20)
	var s2 := _dog("scruffy")
	var sa := []
	for n in 3:
		s2.on_dog_hello(fd)
		sa.append(s2.hello_answer)
		_run(s2, 20)
	var sock := d.mouth_socket()
	var ok: bool = bad.is_empty() and refused and yaps[0] >= 2 and pa == ["bounce", "tumble", "yap"] and sa == ["bow", "spin", "shake"] and sock != null and d.hello_kind() == "play"
	d.queue_free()
	s2.queue_free()
	fd.queue_free()
	return {"pass": ok, "acts": DOG_ACTS.size(), "bad": bad, "yaps": yaps[0], "hello": {"puppy": pa, "scruffy": sa}, "refused_unknown": refused, "detail": info if not bad.is_empty() else {}}

## Sit (the rump down, every paw on the ground), the bow (the chest low, the rump high), lie.
func _case_dog_poses() -> Dictionary:
	var res := {}
	var ok := true
	for kd in ["puppy", "scruffy"]:
		var d := _dog(kd)
		d.set_channels(DOG_N)
		_run(d, 60)
		var p0 := d.bone_global("pelvis").origin.y
		var c0 := d.bone_global("chest").origin.y
		d.set_pose("sit")
		_run(d, 90)
		var p_sit := d.bone_global("pelvis").origin.y
		var paws := []
		for b in ["fl2_l", "fl2_r", "hl2_l", "hl2_r"]:
			paws.append(snappedf(d.bone_global(b).origin.y, 0.001))
		d.set_pose("stand")
		d.set_channels({"bow": 1.0})
		_run(d, 90)
		var p_bow := d.bone_global("pelvis").origin.y
		var c_bow := d.bone_global("chest").origin.y
		d.set_channels(DOG_N)
		_run(d, 120)
		var p_back := d.bone_global("pelvis").origin.y
		var paws_ok := true
		for y in paws:
			paws_ok = paws_ok and float(y) < float(d.K["paw_r"]) * 1.2
		var good: bool = p_sit < p0 - 0.05 and paws_ok and c_bow < c0 - 0.03 and p_bow > c_bow + 0.03 and absf(p_back - p0) < 0.005
		res[kd] = {"pelvis_stand_sit_bow": [snappedf(p0, 0.001), snappedf(p_sit, 0.001), snappedf(p_bow, 0.001)], "chest_stand_bow": [snappedf(c0, 0.001), snappedf(c_bow, 0.001)], "sit_paws_y": paws, "ok": good}
		ok = ok and good
		d.queue_free()
	return {"pass": ok, "poses": res}

## Walks, trots and bounds by its own speed; the paws come off the ground in turn.
func _case_dog_gait() -> Dictionary:
	var res := {}
	var ok := true
	for v in [0.5, 1.4, 3.0]:
		var d := _dog("puppy")
		d.speed_override = v
		d.speed = v
		var lift := 0.0
		var swing := 0.0
		var zs := []
		for i in 120:
			_run(d, 1)
			lift = maxf(lift, d.bone_global("fl2_l").origin.y)
			zs.append(d.bone_global("fl2_l").origin.z)
		swing = zs.max() - zs.min()
		res[str(v)] = {"gait": d.gait_now, "paw_lift_m": snappedf(lift, 0.001), "paw_swing_m": snappedf(swing, 0.001)}
		ok = ok and lift > float(d.K["paw_r"]) * 0.9 and swing > 0.05
		d.queue_free()
	ok = ok and res["0.5"]["gait"] == "walk" and res["1.4"]["gait"] == "trot" and res["3.0"]["gait"] == "bound"
	return {"pass": ok, "gaits": res}


# ------------------------------------------------------------------ the squirrel (item 5)
const SQ_CH := {
	"tail_up": [0.0, ["tail0"]], "tail_curl": [0.0, ["tail3"]], "tail_flick": [1.0, ["tail3", "tail5"]], "look": [Vector3(-1.0, 0.4, -0.6), ["neck", "head"]],
	"ears": [1.0, ["ear_l", "ear_r"]], "crouch": [1.0, ["root", "hips"]], "blink": [1.0, ["eye_l", "eye_r"]], "mouth": [1.0, ["jaw"]],
}
const SQ_N := {"tail_up": 0.75, "tail_curl": 0.6, "tail_flick": 0.0, "ears": 0.3, "crouch": 0.0, "blink": 0.0, "mouth": 0.0}
const SQ_ACTS := {
	"freeze": [0.8, ["hips", "neck"]], "flick": [0.4, ["tail0", "tail4"]], "chatter": [0.6, ["jaw", "tail3"]], "nibble": [1.0, ["fa_l", "jaw"]],
	"hold": [1.0, ["fa_l", "fa_r", "head"]], "leap": [0.4, ["root", "ha_l"]], "dig": [0.8, ["fa_l", "head"]], "scratch": [0.6, ["ha_r", "hips"]],
}

func _squirrel() -> CastSquirrel:
	var q := CastSquirrel.new()
	q.idle = false
	add_child(q)
	return q

## Under 1,500 triangles, one draw; how big it reads on a wall top 8 m ahead of the chase lens.
func _case_squirrel_cost() -> Dictionary:
	var q := _squirrel()
	var meshes := q.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.visible).size()
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), Vector3(0, 0.79, 0))
	q.global_position = Vector3(0, 1.8, -8.0)
	q.rotation.y = PI * 0.5
	_run(q, 30)
	var r8 := q.screen_rect(cam, Vector2(844, 390))
	var r := {"pass": q.tris <= 1500 and meshes == 1 and q.mesh_inst.mesh.get_surface_count() == 1 and r8.size.y > 10.0, "tris": q.tris, "bones": q._parent.size(),
		"wall_top_8m_px": [snappedf(r8.size.x, 0.1), snappedf(r8.size.y, 0.1)], "tri_log": q.tri_log}
	q.queue_free()
	cam.queue_free()
	return r

func _case_squirrel_channels() -> Dictionary:
	var q := _squirrel()
	var bad := []
	var seen := {}
	var base: Array = _snap_after(q, SQ_N, 90)
	for key in SQ_CH:
		var sp: Array = SQ_CH[key]
		var chs := SQ_N.duplicate()
		chs[key] = sp[0]
		var mv := []
		for f in 40:
			q.set_channels(chs)
			_run(q, 1)
			for b in q.moved(base, q.snapshot(), 0.02):
				if not (b in mv):
					mv.append(b)
		var missing: Array = (sp[1] as Array).filter(func(b): return not (b in mv))
		var back: Array = _snap_after(q, SQ_N, 150)
		var left := q.moved(base, back, 0.02)
		if not missing.is_empty() or not left.is_empty():
			bad.append(key)
			seen[key] = {"missing": missing, "left": left}
	q.queue_free()
	return {"pass": bad.is_empty(), "channels": SQ_CH.size(), "bad": bad, "detail": seen}

func _case_squirrel_acts() -> Dictionary:
	var q := _squirrel()
	q.set_channels(SQ_N)
	_run(q, 60)
	var base: Array = q.snapshot()
	var bad := []
	var info := {}
	var sig := {"chatter": 0, "flick": 0}
	q.chattered.connect(func(): sig["chatter"] += 1)
	q.flicked.connect(func(): sig["flick"] += 1)
	for nm in SQ_ACTS:
		var sp: Array = SQ_ACTS[nm]
		q.act(nm)
		var mv := []
		for f in int(float(CastSquirrel.ACTS[nm]) * 60.0):
			_run(q, 1)
			for b in q.moved(base, q.snapshot(), 0.02):
				if not (b in mv):
					mv.append(b)
		var missing: Array = (sp[1] as Array).filter(func(b): return not (b in mv))
		_run(q, 150)
		var ended := q.acting() == ""
		var left := q.moved(base, q.snapshot(), 0.02)
		info[nm] = {"missing": missing, "ended": ended, "left": left}
		if not missing.is_empty() or not ended or not left.is_empty():
			bad.append(nm)
	var refused := not q.act("juggle")
	var sock := q.paws_socket()
	var fd := _fake_dog(q.global_position + Vector3(0, 0, -1.0))
	var ans := []
	for n in 3:
		q.on_dog_hello(fd)
		ans.append(q.hello_answer)
		_run(q, 20)
	var ok: bool = bad.is_empty() and refused and sig["chatter"] >= 3 and sig["flick"] >= 3 and sock != null and ans == ["chatter", "flick", "leap"]
	q.queue_free()
	fd.queue_free()
	return {"pass": ok, "acts": SQ_ACTS.size(), "bad": bad, "signals": sig, "hello": ans, "refused_unknown": refused, "detail": info if not bad.is_empty() else {}}

func _case_squirrel_gait() -> Dictionary:
	var res := {}
	for v in [0.3, 1.5]:
		var q := _squirrel()
		q.speed_override = v
		q.speed = v
		var rise := 0.0
		for i in 90:
			_run(q, 1)
			rise = maxf(rise, q.bone_global("root").origin.y)
		res[str(v)] = {"gait": q.gait_now, "rise_m": snappedf(rise, 0.001)}
		q.queue_free()
	return {"pass": res["0.3"]["gait"] == "walk" and res["1.5"]["gait"] == "bound" and res["1.5"]["rise_m"] > 0.02, "gaits": res}


## The baker (item 6): the loaf tucked along her left forearm at her side, floury forearms,
## and dusting her hands on her apron makes a small white puff.
func _case_baker() -> Dictionary:
	var p := _person("baker")
	_run(p, 90)
	var loaf := p.bone_global("held_l").origin
	var hip := p.bone_global("hips").origin
	# the forearm's skin is floury: lighter than the face's
	var lum := func(c: Color) -> float: return c.r * 0.3 + c.g * 0.59 + c.b * 0.11
	var fore := 0.0
	var nf := 0
	var face := 0.0
	var nh := 0
	for i in p._V.size():
		var bi: int = p._BI[i * 4]
		if bi == p.B["arm1_l"] and p._V[i].y < p.leg + p.T * 0.9 - p.ua - 0.04:
			fore += lum.call(p._C[i]); nf += 1
		elif bi == p.B["head"] and p._N[i].z < -0.8:
			face += lum.call(p._C[i]); nh += 1
	fore /= maxf(nf, 1)
	face /= maxf(nh, 1)
	p.act("dust")
	var puffs := 0
	for f in int(CastPerson.ACTS["dust"] * 60.0):
		_run(p, 1)
		puffs = maxi(puffs, get_tree().get_nodes_in_group("cast_puff").size())
	for n in get_tree().get_nodes_in_group("cast_puff"):
		n.queue_free()
	var ok: bool = loaf.x < -0.05 and loaf.z < hip.z - 0.1 and loaf.y > p.leg * 0.85 and loaf.y < p.leg + p.T * 0.6 and fore > face + 0.05 and puffs >= 1 and p.signature_act == "dust"
	var r := {"pass": ok, "loaf_at": [snappedf(loaf.x, 0.01), snappedf(loaf.y, 0.01), snappedf(loaf.z, 0.01)], "forearm_vs_face_light": [snappedf(fore, 0.01), snappedf(face, 0.01)], "puffs": puffs, "tris": p.tris}
	p.queue_free()
	return r


# ------------------------------------------------------------------ brief 125: every face reads
## (headless, at every commit; the browser rule is test/cast-faces.py --check on the real
## pixels) For every skin tone the game uses and the test tones: the skin lies in the
## window (luma 0.3 to 0.64: never near black, never blown white), the brows at most 0.4
## of its luma, the pupils 0.3, the lips at most 0.55 AND redder (5 degrees of hue at
## least), and every part of the face takes the same fill (shade lowers it evenly).
func _case_face_contrast() -> Dictionary:
	var tones := []
	for r in ["old_lady", "postman", "child", "gardener", "baker"]:
		var pr := CastResidents.make(r)
		tones.append([r, pr.spec.get("skin", Color(0.94, 0.76, 0.62)), pr.spec.get("hair", Color(0.28, 0.18, 0.12)), str(pr.spec.get("age", ""))])
		pr.free()
	for e in CastExtras.LOOKS:
		tones.append(["extra", e.get("skin", Color(0.94, 0.76, 0.62)), e.get("hair", Color(0.28, 0.18, 0.12)), str(e.get("age", ""))])
	for c in [Color(0.33, 0.21, 0.15), Color(0.42, 0.28, 0.2), Color(0.6, 0.42, 0.3), Color(0.93, 0.78, 0.68)]:
		tones.append(["test", c, Color(0.08, 0.06, 0.05), ""])
	var bad := []
	var rows := []
	var hue := func(c: Color) -> float: return c.h * 360.0
	for t in tones:
		var sk := CastRig.safe_skin(t[1])
		var ys := CastRig.luma(sk)
		var bc: Color = (t[2] as Color).darkened(0.25) if t[3] != "old" else Color(0.62, 0.6, 0.58)
		var br := CastRig.darker(bc, sk, 0.4)
		var ir := CastRig.darker(Color(0.2, 0.12, 0.07), sk, 0.3)
		var lp := CastRig.lip_of(sk)
		var dh := absf(fposmod(float(hue.call(lp)) - float(hue.call(sk)) + 180.0, 360.0) - 180.0)
		var deep := CastRig.is_deep(sk)
		var row := {"who": t[0], "skin": [snappedf(sk.r, 0.01), snappedf(sk.g, 0.01), snappedf(sk.b, 0.01)], "luma": snappedf(ys, 0.01),
			"brow": snappedf(CastRig.luma(br) / ys, 0.01), "pupil": snappedf(CastRig.luma(ir) / ys, 0.01), "lips": snappedf(CastRig.luma(lp) / ys, 0.01), "lip_hue": snappedf(dh, 0.1),
			"deep": deep, "sheen": snappedf(CastRig.luma(CastRig.sheen_of(sk)) / ys, 0.01)}
		rows.append(row)
		# (brief 128 item 5) a DEEP skin (luma DEEP_FLOOR..SKIN_FLOOR) keeps its colour and reads by LIGHTER
		# features: lips at least 1.55 x its luma and rosier, a sheen at least 1.7 x
		var lips_ok: bool = (row["lips"] >= 1.55 and row["sheen"] >= 1.7) if deep else (row["lips"] <= 0.551)
		if ys < CastRig.DEEP_FLOOR - 0.001 or ys > 0.645 or row["brow"] > 0.401 or row["pupil"] > 0.301 or not lips_ok or dh < 5.0 or not (sk.r >= sk.g and sk.g >= sk.b):
			bad.append(row)
	var deep_n := rows.filter(func(r): return bool(r["deep"]) and r["who"] != "test").size()
	# one fill over the whole face (the dark test face): the head's front, the eyes, the brows, the mouth
	var q := CastPerson.new({"skin": Color(0.33, 0.21, 0.15)})
	q.idle = false
	add_child(q)
	var want := CastRig.face_fill(CastRig.safe_skin(Color(0.33, 0.21, 0.15)))
	var fills := {}
	for i in q._V.size():
		var bn: String = q.bone_names[q._BI[i * 4]]
		if bn in ["eye_l", "iris_l", "brow_l", "mouth_c", "mouth_o"]:
			fills[bn] = maxf(float(fills.get(bn, 0.0)), 1.0 - q._C[i].a)
	q.queue_free()
	var even := true
	for bn in ["eye_l", "brow_l", "mouth_o"]:
		even = even and absf(float(fills.get(bn, -1.0)) - want) < 0.02
	return {"pass": bad.is_empty() and even and rows.size() >= 9 and deep_n >= 1, "tones": rows.size(), "deep_in_the_cast": deep_n, "bad": bad, "fill_wanted": snappedf(want, 0.01), "fills": fills, "rows": rows}

# ------------------------------------------------------------------ step 10: the rounds (brief 116 item 1)
## Where the book (part 3) puts each resident, as an area of HOME (x east, z south) or "in"
## (gone indoors / away). The evening is step 10's: catch in the road outside her gate.
const R_AREA := {
	"lady_front": Rect2(-7.6, -4.0, 12.1, 6.6), "lady_room": Rect2(-1.75, -8.75, 3.5, 4.5),
	"postman_front": Rect2(12.8, -3.6, 10.0, 6.4), "road": Rect2(-17.0, 5.2, 69.8, 5.0),
	"gardener_front": Rect2(-17.0, 12.4, 21.0, 5.6), "gardener_gate": Rect2(-6.0, 10.2, 4.0, 3.0),
	"child_front": Rect2(4.0, 12.4, 14.0, 5.6), "baker": Rect2(36.0, 10.2, 16.8, 3.4),
	"green": Rect2(-24.0, -16.2, 15.6, 30.0), "street": Rect2(-17.0, 2.6, 69.8, 9.8),
}
const R_BOOK := {
	"morning": {"old_lady": "lady_front", "postman": "street", "child": "in", "puppy": "child_front", "gardener": "gardener_front", "baker": "baker", "squirrel": "gardener_front"},
	"midday": {"old_lady": "lady_room", "postman": "postman_front", "child": "in", "puppy": "child_front", "gardener": "gardener_front", "baker": "baker", "squirrel": "green"},
	"evening": {"old_lady": "lady_room", "postman": "road", "child": "road", "puppy": "road", "gardener": "gardener_gate", "baker": "baker", "squirrel": "baker"},
	"night": {"old_lady": "lady_room", "postman": "postman_front", "child": "in", "puppy": "in", "gardener": "in", "baker": "in", "squirrel": "in"},
}
const R_SEATED := {"midday": ["old_lady", "postman", "gardener", "baker"], "evening": ["old_lady"], "night": ["old_lady", "postman"]}
## Houses a walk may never cross (x0, z0, w, d), each with whose it is (they may go IN by their own door).
const R_HOUSES := [
	[Rect2(-6.0, -9.0, 8.0, 5.0), "old_lady"], [Rect2(6.5, -12.0, 5.5, 5.5), ""], [Rect2(12.8, -9.0, 10.0, 5.5), "postman"],
	[Rect2(22.8, -9.0, 10.0, 5.5), ""], [Rect2(8.0, 18.0, 10.0, 6.0), "child"], [Rect2(-7.0, 18.0, 11.0, 6.0), "gardener"],
	[Rect2(38.0, 13.6, 14.8, 10.4), "baker"], [Rect2(-16.4, 15.7, 2.4, 1.8), "gardener"], [Rect2(18.0, 18.0, 18.0, 6.0), ""],
]

func _rounds(part := "evening") -> CastRounds:
	var r := CastRounds.new()
	r.manual = true
	r.part = part
	add_child(r)
	r.populate(["old_lady", "postman", "child", "gardener", "baker", "puppy", "squirrel"])
	return r

func _case_rounds_spots() -> Dictionary:
	var r := _rounds()
	var bad := []
	var seen := {}
	for p in CastRounds.PARTS:
		r.settle(p)
		var row := {}
		for role in R_BOOK[p]:
			var want: String = R_BOOK[p][role]
			var at := r.where(role)
			var out := r.is_out(role)
			var ok := (not out) if want == "in" else (out and (R_AREA[want] as Rect2).has_point(Vector2(at.x, at.z)))
			var n: Node3D = r.members[role]
			if ok and role in R_SEATED.get(p, []):
				ok = str(n.get("pose_name")) == "sit"
			row[role] = [snappedf(at.x, 0.1), snappedf(at.z, 0.1), out] if ok else ["BAD", want, snappedf(at.x, 0.1), snappedf(at.z, 0.1), out]
			if not ok:
				bad.append(p + ":" + role)
		seen[p] = row
	# the evening: three people (or more) and the cat on or beside the way from her gate to the old lady's front
	r.settle("evening")
	var near := []
	for role in ["old_lady", "postman", "child", "gardener", "baker"]:
		if r.is_out(role) and CastRounds.way_dist(r.where(role)) <= 8.0:
			near.append(role)
	var cat_d := CastRounds.way_dist(CastRounds.spot("cat", "evening")["at"])
	# the night: most indoors, exactly one outdoors on a doorstep (the postman), the old lady behind her lit window
	r.settle("night")
	var out_n := []
	for role in r.members:
		if r.is_out(role):
			out_n.append(role)
	var night_ok := out_n.size() == 2 and "postman" in out_n and "old_lady" in out_n
	r.queue_free()
	return {"pass": bad.is_empty() and near.size() >= 3 and cat_d <= 8.0 and night_ok, "bad": bad,
		"evening_near_way": near, "cat_to_way_m": snappedf(cat_d, 0.1), "night_out": out_n, "spots": seen}

func _case_rounds_walk() -> Dictionary:
	var r := _rounds("evening")
	r.settle("evening")
	var bad := []
	var jumps := {}
	var through := {}
	var took := {}
	var seq := ["night", "morning", "midday", "evening"]
	var t_all := 0.0
	for p in seq:
		r.on_day_part(p, 2.0)
		var last := {}
		var vis := {}
		for role in r.members:
			last[role] = r.where(role)
			vis[role] = r.is_out(role)
		var t := 0.0
		while t < 120.0:
			r.tick(DT)
			t += DT
			for role in r.members:
				var now := r.where(role)
				var was: Vector3 = last[role]
				var v := (now - was).length() / DT
				var cap := float(CastRounds.SPEED.get(role, 1.2)) * 1.6 + 0.3
				# a jump is only allowed where nobody sees it: out of sight before AND after
				if v > cap and (bool(vis[role]) or r.is_out(role)):
					jumps[p + ":" + role] = snappedf(v, 0.1)
				if r.is_out(role):
					for hh in R_HOUSES:
						var rect: Rect2 = hh[0]
						if rect.grow(-0.05).has_point(Vector2(now.x, now.z)) and str(hh[1]) != role:
							through[p + ":" + role] = [snappedf(now.x, 0.1), snappedf(now.z, 0.1)]
				last[role] = now
				vis[role] = r.is_out(role)
			var all_in := true
			for role in r.members:
				if r.walking(role) and not (p == "morning" and role == "postman"):
					all_in = false
			if all_in:
				break
		took[p] = snappedf(t, 0.1)
		t_all = maxf(t_all, t)
		# where they ended is where the book says
		for role in R_BOOK[p]:
			var want: String = R_BOOK[p][role]
			var at := r.where(role)
			var ok := (not r.is_out(role)) if want == "in" else (r.is_out(role) and (R_AREA[want] as Rect2).has_point(Vector2(at.x, at.z)))
			if not ok:
				bad.append(p + ":" + role)
	r.queue_free()
	return {"pass": bad.is_empty() and jumps.is_empty() and through.is_empty() and t_all < 119.0, "bad": bad,
		"jumps": jumps, "through_houses": through, "seconds_to_settle": took}

# ------------------------------------------------------------------ step 10: friends you can see (item 2)
func _marks_rects(m: CastFriendMarks, p: Node3D, cam: Camera3D) -> Array:
	# the face on the screen (brows, eyes, mouth, the chin) and the marker's four corners
	var face := Rect2()
	var first := true
	var hg: Transform3D = p.global_transform * p.call("bone_global", "head")
	var hr: float = p.get("hr")
	var pts := [hg * Vector3(0, -0.95 * hr, -0.8 * hr), hg * Vector3(-0.6 * hr, 0.35 * hr, -0.8 * hr), hg * Vector3(0.6 * hr, 0.35 * hr, -0.8 * hr), hg * Vector3(0, 0.55 * hr, -0.75 * hr)]
	for b in ["brow_l", "brow_r", "eye_l", "eye_r", "mouth_c", "mouth_l", "mouth_r"]:
		pts.append(p.global_transform * (p.call("bone_global", b) as Transform3D).origin)
	for q in pts:
		var s := cam.unproject_position(q)
		if first:
			face = Rect2(s, Vector2.ZERO)
			first = false
		else:
			face = face.expand(s)
	var c := CastFriendMarks.mark_at(p)
	var bs := cam.global_transform.basis
	var mk := Rect2(cam.unproject_position(c), Vector2.ZERO)
	var sz := CastFriendMarks.size_of(p)
	for sx in [-0.5, 0.5]:
		for sy in [-0.5, 0.5]:
			mk = mk.expand(cam.unproject_position(c + bs.x * sx * sz + bs.y * sy * sz))
	return [face, mk]

## All the markers are one draw call (one MultiMesh, no shadow), shown only near her (6 m),
## each over its own head, carrying its step; a step up pops it and plays their gesture.
func _case_marks_one_draw() -> Dictionary:
	var m := CastFriendMarks.new()
	add_child(m)
	var cam := Camera3D.new()
	add_child(cam)
	cam.global_transform = Transform3D(Basis(), Vector3(0, 1.6, 6.0))
	m.cam = cam
	var d := _fake_dog(Vector3(0, 0, 0))
	m.dog = d
	var people := []
	var roles := ["old_lady", "postman", "child", "gardener", "baker"]
	for i in 7:
		var p := _person(roles[i % roles.size()])
		var near := i < 5
		p.global_position = Vector3(-4.0 + 2.0 * i, 0, -2.0) if near else Vector3(-3.0 + 6.0 * i, 0, -12.0)
		_run(p, 2)
		m.watch(p)
		m.set_step(p, i % 4)
		people.append(p)
	# a stranger has no marker until the first hello: the first one has met her, the fifth not
	m.met(people[0])
	m.tick(0.5)
	var shown := m.shown_count()
	var mmi_count := m.find_children("*", "MultiMeshInstance3D", true, false).size()
	var meshes := m.find_children("*", "MeshInstance3D", true, false).size()
	var shadow_off := m.mmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var steps_ok := true
	for i in shown:
		var cd: Color = m.shown_list[i][2]
		steps_ok = steps_ok and absf(cd.r * 3.0 - float(i % 4)) < 0.01
	var over_head := true
	for i in shown:
		var tr: Transform3D = m.shown_list[i][1]
		var top := CastFriendMarks.head_top(m.shown_list[i][0])
		over_head = over_head and Vector2(tr.origin.x - top.x, tr.origin.z - top.z).length() < 0.05 and tr.origin.y > top.y + CastFriendMarks.CLEAR
	# a step up: the face pops and they do their own gesture
	var p0: CastPerson = people[1]
	var popped := [0]
	m.stepped_up.connect(func(_n, _s): popped[0] += 1)
	m.set_step(p0, 3)
	m.tick(0.05)
	var gesture := p0.acting()
	# a quiet step (a loaded save): no pop, no gesture
	var p4: CastPerson = people[4]
	p4.stop_act()
	m.set_step(p4, 3, true)
	m.tick(0.05)
	var quiet_ok: bool = p4.acting() == "" and int(popped[0]) == 1
	var pop: float = (m.shown_list[1][2] as Color).g
	# she walks away: they fade
	d.global_position = Vector3(0, 0, 30.0)
	for k in 20:
		m.tick(0.05)
	var gone := m.shown_count()
	for p in people:
		p.queue_free()
	m.queue_free()
	cam.queue_free()
	d.queue_free()
	return {"pass": quiet_ok and shown == 4 and mmi_count == 1 and meshes == 0 and shadow_off and steps_ok and over_head and popped[0] == 1 and gesture == p0.signature_act and pop > 0.5 and gone == 0,
		"shown_near": shown, "multimeshes": mmi_count, "other_meshes": meshes, "shadow_off": shadow_off, "steps_ok": steps_ok, "over_head": over_head,
		"stepped_up": popped[0], "gesture": gesture, "pop": snappedf(pop, 0.01), "after_she_left": gone}

## A marker never covers the face it belongs to: standing, seated at a table, crouched to
## her in a hello; from the chase camera at the hello, the low two-shot and a high view.
func _case_marks_clear() -> Dictionary:
	var m := CastFriendMarks.new()
	add_child(m)
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	var res := {}
	var ok := true
	for case in ["stand", "sit", "crouch"]:
		var p := _person("old_lady" if case != "crouch" else "postman")
		var d := _fake_dog(Vector3(0, 0, -0.9))
		if case == "sit":
			p.set_pose("sit")
			p.set_channels({"seat": 0.46})
		if case == "crouch":
			CastRig.the_dog = d
		_run(p, 180)
		var views := {
			"chase": Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), PI, 0)), d.global_position + Vector3(0, 0.79, -1.975)),
			"two_shot": Transform3D().looking_at(Vector3(0, 0.8, -0.45) - Vector3(2.6, 1.0, -0.45), Vector3.UP).translated(Vector3(2.6, 1.0, -0.45)),
			"high": Transform3D().looking_at(Vector3(0, 1.0, 0) - Vector3(0, 3.2, -4.5), Vector3.UP).translated(Vector3(0, 3.2, -4.5)),
		}
		for v in views:
			cam.global_transform = Transform3D(views[v].basis, views[v].origin)
			var rr := _marks_rects(m, p, cam)
			var face: Rect2 = rr[0]
			var mk: Rect2 = rr[1]
			var clear := not face.intersects(mk) and mk.end.y <= face.position.y + 0.5
			res[case + "_" + v] = {"gap_px": snappedf(face.position.y - mk.end.y, 0.1), "clear": clear}
			ok = ok and clear
		CastRig.the_dog = null
		p.queue_free()
		d.queue_free()
	m.queue_free()
	cam.queue_free()
	return {"pass": ok, "views": res}

## (brief 137 item 5) Markers stay on the screen: in a phone's 844 x 390 frame from the chase lens,
## the five friends at 2, 3, 4, 6 and 10 m: every marker drawn is whole inside the frame, below the
## goal strip (the top 12 %), clear of the button columns (13 % each side), and never on a face.
func _case_marks_on_screen() -> Dictionary:
	var sv := SubViewport.new()
	sv.size = Vector2i(844, 390)
	add_child(sv)
	var cam := Camera3D.new()
	cam.fov = 58.0
	sv.add_child(cam)
	cam.current = true
	var m := CastFriendMarks.new()
	m.cam = cam
	add_child(m)
	var d := _fake_dog(Vector3(0, 0, 0))
	d.rotation.y = 0.0
	m.dog = d
	CastRig.the_dog = d
	var res := {}
	var ok := true
	var roles := ["postman", "old_lady", "baker", "gardener", "child"]
	var at := [[2.0, 0.35], [3.0, -0.6], [4.0, 1.1], [6.0, -1.6], [10.0, 0.4]]
	var ps := []
	for i in roles.size():
		var p := _person(roles[i])
		p.global_position = Vector3(float(at[i][1]), 0, -float(at[i][0]))
		p.rotation.y = 0.0
		ps.append(p)
		m.watch(p)
		m.set_step(p, 3, true)
	for dz in [0.0, -1.0, -2.0]:
		d.global_position = Vector3(0, 0, dz)
		cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), d.global_position + Vector3(0, 0.79, 1.975))
		for p in ps:
			_run(p, 20)
		for k in 20:
			m.tick(1.0 / 60.0)
		for e in m.shown_list:
			var n: Node3D = e[0]
			var tr: Transform3D = e[1]
			var r := Rect2(cam.unproject_position(tr.origin), Vector2.ZERO)
			for sx in [-0.5, 0.5]:
				for sy in [-0.5, 0.5]:
					r = r.expand(cam.unproject_position(tr * Vector3(sx, sy, 0)))
			var face: Rect2 = _marks_rects(m, n, cam)[0]
			var inside := r.position.x >= 0.13 * 844 - 1 and r.end.x <= 0.87 * 844 + 1 and r.position.y >= 0.12 * 390 - 1 and r.end.y <= 390
			var off_face := not r.intersects(face)
			var key := "%s_%dm" % [n.get("role"), int(round(-n.global_position.z + d.global_position.z + 1.975))]
			res[key] = {"rect": [int(r.position.x), int(r.position.y), int(r.end.x), int(r.end.y)], "ok": inside and off_face}
			ok = ok and inside and off_face
	var shown := res.size()
	CastRig.the_dog = null
	for n in ps + [m, d, sv]:
		n.queue_free()
	return {"pass": ok and shown >= 6, "shown": shown, "marks": res}

## (brief 128 item 2) A friend's marker IS that friend: their own face from their own body's
## colours and shapes (a table row each: skin or coat, hair and its style, hat, glasses), the
## rows all different; a stranger has none until the first hello (met(), or the dog's own
## said_hello signal); at most a quarter of the person's height ON SCREEN (seen from 7 m);
## gone within a metre of the lens, whole from 1.6 m.
func _case_marks_are_friends() -> Dictionary:
	var m := CastFriendMarks.new()
	add_child(m)
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	m.cam = cam
	var d := SayDog.new()
	add_child(d)
	d.global_position = Vector3(0, 0, 1.5)
	m.dog = d
	var want := {"old_lady": [1, 0, 1], "postman": [0, 1, 0], "child": [2, 0, 0], "gardener": [4, 2, 0], "baker": [1, 5, 0]}
	var rows := {}
	var bad := []
	var figs := []
	var i := 0
	for role in want:
		var p := _person(role)
		p.global_position = Vector3(-3.0 + 1.5 * i, 0, 0)
		_run(p, 2)
		m.watch(p)
		figs.append(p)
		var r := m.row_of(p)
		var px0: Color = m.table.get_pixel(0, r)
		var skin: Color = p.spec.get("skin")
		var hair_code := int(round(m.table.get_pixel(1, r).a * 8.0))
		var hat_code := int(round(m.table.get_pixel(2, r).a * 8.0))
		var glasses := (int(round(m.table.get_pixel(3, r).a * 16.0)) & 1) == 1
		var hc: Color = m.table.get_pixel(1, r)
		var hair: Color = p.spec.get("hair")
		var w: Array = want[role]
		var ok: bool = absf(px0.r - skin.r) < 0.01 and absf(px0.g - skin.g) < 0.01 and absf(hc.r - hair.r) < 0.01 and hair_code == int(w[0]) and hat_code == int(w[1]) and glasses == (int(w[2]) == 1)
		rows[role] = [r, hair_code, hat_code, glasses]
		if not ok:
			bad.append(role)
		i += 1
	var cat := _cat(1)
	m.watch(cat)
	var pup := _dog("puppy")
	m.watch(pup)
	var cat_ok := int(round(m.table.get_pixel(0, m.row_of(cat)).a * 8.0)) == 1 and (m.table.get_pixel(0, m.row_of(cat)) as Color).v < 0.2
	var pup_ok := int(round(m.table.get_pixel(0, m.row_of(pup)).a * 8.0)) == 2
	var distinct := {}
	for r in MAX_ROWS(m):
		distinct[str([m.table.get_pixel(0, r), m.table.get_pixel(1, r), m.table.get_pixel(2, r), m.table.get_pixel(3, r)])] = true
	# strangers: none shown until a hello (all at step 0 here)
	cam.global_transform = Transform3D(Basis(), Vector3(0, 1.4, 7.0))
	m.tick(0.5)
	var before := m.shown_count()
	m.met(figs[0])
	d.said_hello.emit(figs[1])
	m.tick(0.5)
	var after := m.shown_count()
	# on screen: the marker at most a quarter of the person's height, from 7 m
	var quarter := {}
	var q_ok := true
	for p in figs:
		m.met(p)
	m.tick(0.5)
	for e in m.shown_list:
		var p: Node3D = e[0]
		if not (p is CastPerson):
			continue
		var tr: Transform3D = e[1]
		var mk_h := absf(cam.unproject_position(tr.origin + tr.basis.y * 0.5).y - cam.unproject_position(tr.origin - tr.basis.y * 0.5).y)
		var top := CastFriendMarks.head_top(p)
		var body_h := absf(cam.unproject_position(top).y - cam.unproject_position(p.global_position).y)
		quarter[(p as CastPerson).role] = snappedf(mk_h / body_h, 0.01)
		q_ok = q_ok and mk_h <= 0.25 * body_h
	# the lens: 0.8 m from a marker, none; 1.3 m, fading; 2 m, whole
	var p0: Node3D = figs[0]
	var at := CastFriendMarks.mark_at(p0)
	var fades := []
	for dist in [0.8, 1.3, 2.0]:
		cam.global_transform = Transform3D(Basis(), at + Vector3(0, 0, dist))
		m.tick(0.5)
		var b := -1.0
		for e in m.shown_list:
			if e[0] == p0:
				b = (e[2] as Color).b
		fades.append(snappedf(b, 0.01))
	var fade_ok: bool = fades[0] < 0.0 and fades[1] > 0.0 and fades[1] < 1.0 and absf(fades[2] - 1.0) < 0.01
	for p in figs:
		p.queue_free()
	cat.queue_free()
	pup.queue_free()
	d.queue_free()
	cam.queue_free()
	m.queue_free()
	return {"pass": bad.is_empty() and cat_ok and pup_ok and distinct.size() >= 7 and before == 0 and after == 2 and q_ok and fade_ok,
		"rows": rows, "bad": bad, "cat_row_ok": cat_ok, "puppy_row_ok": pup_ok, "distinct_rows": distinct.size(),
		"shown_strangers": before, "shown_after_two_hellos": after, "marker_to_body_on_screen": quarter, "lens_fade_0.8_1.3_2m": fades}

func MAX_ROWS(m: CastFriendMarks) -> Array:
	var out := []
	for w in m._who:
		out.append(int(w[5]))
	return out

## (brief 128 item 3) Step four is a different person from step one at seven metres: she walks
## in from 14 m at a walk (1.6 m/s) toward two of the same role, one who knows her (step one of
## the sheet: level 1) and a best friend (level 3). The best friend starts between 12 and 10 m
## (at 7 m, at a walk, she is down with a hand out; at a trot still waving):
## the whole arm high over the head, the call (bubble, sound), a step toward her, then down with
## a hand held out; the other does nothing until 5 m (a nod). Measured at 7 m: the hand over the
## head (best) against a hand at the side (step one), the turn to her, the step.
func _case_best_from_far() -> Dictionary:
	var out := {}
	var ok := true
	for role in ["old_lady", "postman", "child"]:
		var rows := {}
		for lv in [1, 3]:
			var p := _person(role)
			p.set_friend(lv)
			CastPerson.hail_speaker = null
			var d := Node3D.new()
			add_child(d)
			CastRig.the_dog = d
			CastRig.lens_cam = d          # the lens where she is (a camera left by another rule must not count)
			var said := []
			p.voice.connect(func(w): said.append(w))
			var start_at := -1.0
			var first_act := ""
			var hand_over_head_7 := -9.0
			var head_drop_7 := 0.0
			var hand_out_7 := 0.0
			d.global_position = Vector3(1.5, 0, -14.0)
			_run(p, 20)
			var stand_head := (p.global_transform * p.bone_global("head").origin).y
			var face_turn_7 := 9.0
			var stepped := 0.0
			var palm := false
			var bubble := ""
			var dist := 14.0
			var side := 1.5
			while dist > 3.0:
				d.global_position = Vector3(side * dist / 14.0, 0, -dist)
				_run(p, 1)
				dist -= 1.6 / 60.0
				if start_at < 0.0 and p.acting() != "":
					start_at = dist
					first_act = p.acting()
				var gt := p.global_transform
				if absf(dist - 7.0) < 0.03:
					hand_over_head_7 = (gt * p.bone_global("hand_r").origin).y - (gt * p.bone_global("head").origin).y
					head_drop_7 = stand_head - (gt * p.bone_global("head").origin).y
					var hl: Vector3 = gt.affine_inverse() * (gt * p.bone_global("hand_r").origin)
					hand_out_7 = -hl.z
					var fwd := -(gt * p.bone_global("chest")).basis.z
					var to_d := (d.global_position - gt.origin)
					face_turn_7 = absf(Vector2(fwd.x, fwd.z).angle_to(Vector2(to_d.x, to_d.z)))
				stepped = maxf(stepped, Vector2(p._step.x, p._step.z).length())
				if p.acting() == "hail" and p.act_k() > 0.7:
					palm = palm or (gt * p.bone_global("hand_r").origin).distance_to(gt.origin) > 0.4
				if p.bubble != null and p.bubble.visible and bubble == "":
					bubble = str(p.bubble.get("text"))
			rows["lv" + str(lv)] = {"starts_at_m": snappedf(start_at, 0.1), "first": first_act, "hand_over_head_at_7m": snappedf(hand_over_head_7, 0.01),
				"head_down_at_7m": snappedf(head_drop_7, 0.01), "hand_out_front_at_7m": snappedf(hand_out_7, 0.01),
				"turned_off_her_at_7m_rad": snappedf(face_turn_7, 0.01), "step_m": snappedf(stepped, 0.01), "hand_out": palm, "bubble": bubble, "sound": said}
			CastRig.the_dog = null
			CastRig.lens_cam = null
			p.queue_free()
			d.queue_free()
		# (brief 137 item 3) from 12 m the call is the arm and the "hail_far" sound (words were 6 px there);
		# a hail inside 8 m is the call in a bubble with the "hail" sound
		var q := _person(role)
		q.set_friend(3)
		var dq := Node3D.new()
		add_child(dq)
		CastRig.the_dog = dq
		dq.global_position = Vector3(0.5, 0, -6.5)
		CastRig.lens_cam = dq
		var said_q := []
		q.voice.connect(func(w): said_q.append(w))
		_run(q, 5)
		q.hail_quiet = false
		q.perform("hail", dq)
		var bq := ""
		for k in 60:
			_run(q, 1)
			if q.bubble != null and q.bubble.visible and bq == "":
				bq = str(q.bubble.get("text"))
		rows["near_call"] = {"bubble": bq, "sound": said_q}
		CastRig.the_dog = null
		CastRig.lens_cam = null
		q.queue_free()
		dq.queue_free()
		var b: Dictionary = rows["lv3"]
		var o: Dictionary = rows["lv1"]
		var r_ok: bool = float(b["starts_at_m"]) <= 12.0 and float(b["starts_at_m"]) >= 10.0 and b["first"] == "hail" and (float(b["hand_over_head_at_7m"]) > 0.15 or (float(b["head_down_at_7m"]) > 0.1 and float(b["hand_out_front_at_7m"]) > 0.35)) \
			and float(b["step_m"]) > 0.4 and bool(b["hand_out"]) and str(b["bubble"]) == "" and "hail_far" in b["sound"] and str(rows["near_call"]["bubble"]) == CastWords.say(role, "call") and "hail" in rows["near_call"]["sound"] \
			and float(o["starts_at_m"]) <= 5.0 and float(o["hand_over_head_at_7m"]) < -0.3 and float(o["head_down_at_7m"]) < 0.05 and float(o["hand_out_front_at_7m"]) < 0.2 and float(b["turned_off_her_at_7m_rad"]) < 0.6
		rows["ok"] = r_ok
		ok = ok and r_ok
		out[role] = rows
	return {"pass": ok, "roles": out}

## (brief 137 item 3) NOT A PARADE: three best friends side by side as she trots in from 14 m: ONE
## calls (the nearest, words only once inside 8 m), the others wave without a bubble or a sound;
## never two hail bubbles at once. Two people walking side by side at one pace are never in step.
func _case_one_hail() -> Dictionary:
	var d := Node3D.new()
	add_child(d)
	CastRig.the_dog = d
	CastRig.lens_cam = d
	CastPerson.hail_speaker = null
	var ps := []
	var calls := {}
	var roles := ["old_lady", "postman", "child"]
	for i in roles.size():
		var p := _person(roles[i])
		p.set_friend(3)
		p.global_position = Vector3(-1.2 + 1.2 * i, 0, 0.3 * i)
		ps.append(p)
		calls[roles[i]] = []
		var r: String = roles[i]
		p.voice.connect(func(w): calls[r].append(w))
	var max_bubbles := 0
	var dist := 14.0
	while dist > 4.0:
		d.global_position = Vector3(0.3, 0, -dist)
		for p in ps:
			_run(p, 1)
		var nb := 0
		for p in ps:
			if p.bubble != null and p.bubble.visible and not bool(p.bubble.get("blocked")) and p.performing == "hail":
				nb += 1
		max_bubbles = maxi(max_bubbles, nb)
		dist -= 1.6 / 60.0
	# all three see her at once at 7 m (round a corner): one call in ONE bubble, two waves
	var max_near := 0
	CastPerson.hail_speaker = null
	for p in ps:
		p.act_name = ""
		p.performing = ""
		p._far_armed = true
		p.hail_quiet = false
	# the player's lens 2 m behind her (words only inside 8 m of it): she is 5.6 m from them
	d.global_position = Vector3(0.3, 0, -5.6)
	var sv := SubViewport.new()
	sv.size = Vector2i(844, 390)
	add_child(sv)
	var lens := Camera3D.new()
	lens.fov = 58.0
	sv.add_child(lens)
	lens.global_transform = Transform3D().looking_at(Vector3(0, 1.3, 0) - Vector3(0.3, 0.8, -7.6), Vector3.UP).translated(Vector3(0.3, 0.8, -7.6))
	lens.current = true
	CastRig.lens_cam = lens
	var quiet_near := 0
	var dbg := {}
	for k in 150:
		for p in ps:
			_run(p, 1)
			if p.bubble != null and p.bubble.visible:
				p.bubble._fit(lens)          # as the phone's 844 x 390 lens sees it
		var nb := 0
		for p in ps:
			if p.bubble != null and p.bubble.visible and not bool(p.bubble.get("blocked")) and p.performing == "hail":
				nb += 1
		max_near = maxi(max_near, nb)
		if k == 40:
			for p in ps:
				if p.performing == "hail" and not p.hail_quiet:
					dbg = {"k": snappedf(p.act_k(), 0.01), "bubble": p.bubble != null, "vis": p.bubble.visible if p.bubble != null else false,
						"blocked": p.bubble.get("blocked") if p.bubble != null else null, "text": p.bubble.get("text") if p.bubble != null else "",
						"rect": str(p.bubble.screen_rect(lens)) if p.bubble != null else "", "lens_m": snappedf(p._lens_m(), 0.1)}
	for p in ps:
		if p.hail_quiet:
			quiet_near += 1
	var callers := 0
	var wavers := 0
	var hailed := 0
	for r in roles:
		var c: Array = calls[r]
		if "hail" in c or "hail_far" in c:
			callers += 1
	for p in ps:
		if int(p.act_count.get("hail", 0)) > 0:
			hailed += 1
			if p.hail_quiet:
				wavers += 1
	# in step? two people walking side by side at one pace
	var a := _person("gardener")
	var b := _person("baker")
	a.idle = true
	b.idle = true
	for k in 30:
		a.position += Vector3(0, 0, -1.2 / 60.0)
		b.position += Vector3(0, 0, -1.2 / 60.0)
		a._process(1.0 / 60.0)
		b._process(1.0 / 60.0)
	var ph := absf(wrapf(a.phase - b.phase, -0.5, 0.5))
	CastRig.the_dog = null
	CastRig.lens_cam = null
	CastPerson.hail_speaker = null
	for n in ps + [a, b, d, sv]:
		n.queue_free()
	var ok := callers == 1 and hailed == 3 and wavers == 2 and max_bubbles <= 1 and max_near == 1 and quiet_near == 2 and ph > 0.08
	return {"pass": ok, "callers": callers, "wavers": wavers, "hailed": hailed, "most_hail_bubbles_at_once": max_bubbles, "at_7m_bubbles": max_near, "at_7m_waving": quiet_near, "caller_at_k": dbg, "calls": calls, "walk_phase_apart": snappedf(ph, 0.01)}

## (brief 137 item 3) FRIENDS WHO COME TO HER (rounds.gather): five from where each was, one after
## another (each arrives 0.6 s or more after the last), each at their own pace, never three level with
## each other at any moment (two abreast at most), and never in step (walk phases apart).
func _case_gather_not_parade() -> Dictionary:
	var r := _rounds("evening")
	r.settle("evening")
	for k in 30:
		r.tick(1.0 / 60.0)
	var roles := ["old_lady", "postman", "child", "gardener", "baker"]
	var her := Vector3(4.0, 0, 4.4)
	var places := r.gather(her, Vector3(1, 0, 0), roles)
	var arrive := {}
	r.arrived.connect(func(role, _p): if not arrive.has(role): arrive[role] = t_now)
	var most_level := 0
	var in_step := 0
	var step_run := {}
	for f in 2700:
		t_now = f / 60.0
		r.tick(1.0 / 60.0)
		for role in roles:
			(r.members[role] as CastRig)._process(1.0 / 60.0)
		# level with each other: along the way she looks within 0.4 m, and within 1.6 m across
		var going := roles.filter(func(role): return float((r._m[role] as Dictionary)["wait"]) <= 0.0)
		var pos := going.map(func(role): return (r.members[role] as Node3D).position)
		var lvl := func(a: Vector3, b: Vector3) -> bool:
			return absf((a - her).x - (b - her).x) < 0.4 and a.distance_to(b) < 1.7
		for i in pos.size():
			for j in range(i + 1, pos.size()):
				if not lvl.call(pos[i], pos[j]):
					continue
				most_level = maxi(most_level, 2)
				for k in range(j + 1, pos.size()):
					if lvl.call(pos[i], pos[k]) and lvl.call(pos[j], pos[k]):
						most_level = 3
		# in step: two walking with the same foot forward (phases within 0.05) for more than a second
		var walking := roles.filter(func(role): return r.walking(role) and float((r._m[role] as Dictionary)["wait"]) <= 0.0 and (r.members[role] as CastPerson).speed > 0.3)
		for i in walking.size():
			for j in range(i + 1, walking.size()):
				var key: String = walking[i] + walking[j]
				var pa: float = (r.members[walking[i]] as CastPerson).phase
				var pb: float = (r.members[walking[j]] as CastPerson).phase
				var near_pair: bool = (r.members[walking[i]] as Node3D).position.distance_to((r.members[walking[j]] as Node3D).position) < 3.0
				step_run[key] = int(step_run.get(key, 0)) + 1 if near_pair and absf(wrapf(pa - pb, -0.5, 0.5)) < 0.05 else 0
				if int(step_run[key]) > 60:
					in_step += 1
	var times := arrive.values()
	times.sort()
	var gaps := []
	for i in range(1, times.size()):
		gaps.append(snappedf(float(times[i]) - float(times[i - 1]), 0.01))
	var gaps_ok := times.size() == roles.size() and (gaps.is_empty() or float(gaps.min()) >= 0.6)
	r.queue_free()
	var ok := gaps_ok and most_level <= 2 and in_step == 0
	return {"pass": ok, "arrived_s": arrive, "gaps_s": gaps, "most_level_at_once": most_level, "in_step_frames_past_1s": in_step}
var t_now := 0.0

## (brief 128 item 4) Every place a resident is SHOWN at night (and the old lady's door, the night
## "Tut tut") has its light in CastRounds.NIGHT_LIGHTS: within 1.2 m across and over the head (the
## light reaches the face), warm, reaching at least 3 m.
func _case_night_lit() -> Dictionary:
	var need := ["lady_door"]
	for role in CastRounds.DAY:
		var e: Dictionary = (CastRounds.DAY[role] as Dictionary).get("night", {})
		if bool(e.get("shown", true)) and e.has("place") and not (str(e["place"]) in need):
			need.append(str(e["place"]))
	var res := {}
	var ok := true
	for place in need:
		var spot: Vector3 = (CastRounds.PLACES[place]["chain"] as Array)[0]
		var best := 99.0
		var lit := false
		for l in CastRounds.NIGHT_LIGHTS:
			var at: Vector3 = l["at"]
			var across := Vector2(at.x - spot.x, at.z - spot.z).length()
			var c: Color = l["color"]
			if across < best:
				best = across
			lit = lit or (across < 1.2 and at.y > 1.2 and c.r > c.b + 0.3 and float(l["range"]) >= 3.0)
		res[place] = {"light_across_m": snappedf(best, 0.01), "lit": lit}
		ok = ok and lit
	# (14:50) a place OUTSIDE (a front step behind a front wall) is stood at, not sat at: sat on his
	# step the postman was wholly behind his wall and gate post from the street at night
	var sat_outside := []
	for role in CastRounds.DAY:
		var e: Dictionary = (CastRounds.DAY[role] as Dictionary).get("night", {})
		if bool(e.get("shown", true)) and str(e.get("place", "")).ends_with("_step") and str(e.get("pose", "")) == "sit":
			sat_outside.append(role)
	ok = ok and sat_outside.is_empty()
	return {"pass": ok and need.size() >= 3, "places": res, "sat_on_a_step_at_night": sat_outside}

## (brief 128) A bubble stays inside the picture: the chase lens on the old lady on her step
## (her head near the top of an 844 x 390 frame) and with her at the right edge.
func _case_bubble_on_screen() -> Dictionary:
	var sv := SubViewport.new()
	sv.size = Vector2i(844, 390)
	add_child(sv)
	var cam := Camera3D.new()
	cam.fov = 58.0
	sv.add_child(cam)
	var p := _person("old_lady")
	remove_child(p)
	sv.add_child(p)
	p.global_position = Vector3(0, 0.13, 0)
	p.rotation.y = PI
	_run(p, 10)
	var res := {}
	var ok := true
	for view in ["chase_on_step", "right_edge", "far_14m", "beat_close"]:
		var eye := Vector3(0, 0.79, 3.3) if view == "chase_on_step" else (Vector3(-1.9, 1.2, 3.0) if view == "right_edge" else Vector3(0, 0.79, 14.0))
		cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), eye)
		p.perform("tut_tut")
		# beat_close (brief 128): the beat lens bent down to the dog, 1.35 m from her, low, looking up
		_run(p, int((0.36 if view == "beat_close" else 0.25) * 3.9 * 60.0))
		if view == "beat_close":
			cam.fov = 55.0
			var aim := p.global_position + Vector3(0, 0.75, -0.4)
			cam.global_transform = Transform3D(Basis(), aim + Vector3(-1.2, -0.2, 0.6)).looking_at(aim, Vector3.UP)
		var b: CastBubble = p.bubble
		b._fit(cam)
		var r := b.screen_rect(cam)
		var inside := r.position.y >= 0.0 and r.end.y <= 390.0 and r.position.x >= 0.0 and r.end.x <= 844.0
		var head := cam.unproject_position(p.global_transform * p.bone_global("head").origin)
		var words_px := r.size.y / 2.2
		res[view] = {"rect": [int(r.position.x), int(r.position.y), int(r.end.x), int(r.end.y)], "head_px": [int(head.x), int(head.y)], "inside": inside, "text": b.text, "words_px": snappedf(words_px, 0.1)}
		ok = ok and inside and b.visible and words_px >= 10.5 and words_px <= 27.0
		p.stop_act()
		_run(p, 2)
	sv.queue_free()
	return {"pass": ok, "views": res}

## A stand-in dog with the DOG lane's said_hello signal.
class SayDog extends Node3D:
	signal said_hello(node: Node)

# ------------------------------------------------------------------ step 10: the old lady's evening (item 3)
## perform("tut_tut"): four seconds; hands to her hips, the right one wags a finger, the head
## shakes, then a half smile and a kind shoo; a bubble "Tut tut!" then "Go on, you."; her sound.
func _case_perform_tut_tut() -> Dictionary:
	# brief 128: "Tut tut" as a comic beat, played AT the dog (0.75 m in front of her), under 4 s:
	# the gasp (hands to the cheeks), hands to hips, the windup (the finger high over her head),
	# bent right down to the dog, ONE huge wag of the straight arm across in front of the dog,
	# the hand over her mouth (the grin fighting), the laugh, a ruffle of the dog's head, the
	# words "Tut tut!" / "Go on, you.", her sound, and the dog's caught look TIMED by her
	# (guilty for 2.6 s so the hopeful wag lands in the fight; pleased at the ruffle)
	var p := _person("old_lady")
	_run(p, 30)
	var stand_head := (p.global_transform * p.bone_global("head").origin).y
	var said := []
	p.voice.connect(func(w): said.append(w))
	var d := MoodDog.new()
	add_child(d)
	d.global_position = Vector3(0, 0, -0.62)       # at her feet
	d.rotation.y = PI
	var dog_head := d.global_position + Vector3(0, 0.42, 0)
	var ok_call := p.perform("tut_tut", d)
	var n := int(p.act_len * 60.0)
	var at := {}
	var hip_gap := []
	var head_min := 9.0
	var wag_x := []
	var wag_fwd := 9.0
	var words := {}
	var pleased_k := -1.0
	for f in n + 6:
		_run(p, 1)
		var k := float(f + 1) / float(n)
		var gt := p.global_transform
		var hips := gt * p.bone_global("hips").origin
		var hand_r := gt * p.bone_global("hand_r").origin
		var hand_l := gt * p.bone_global("hand_l").origin
		var hg := gt * p.bone_global("head")
		if absf(k - 0.06) < 0.005:
			at["gasp_cheek_m"] = snappedf(hand_r.distance_to(hg * Vector3(0.95 * p.hx, -0.32 * p.hr, -0.55 * p.hr)), 0.01)
		if absf(k - 0.165) < 0.005 and hip_gap.is_empty():
			for hnd in [hand_l, hand_r]:
				var lq: Vector3 = gt.affine_inverse() * hnd
				var lh: Vector3 = gt.affine_inverse() * hips
				hip_gap.append(absf(lq.y - lh.y) < 0.14 and absf(lq.x - lh.x) > 0.08 and absf(lq.x - lh.x) < 0.34 and absf(lq.z - lh.z) < 0.16)
		if absf(k - 0.235) < 0.005:
			at["windup_over_head_m"] = snappedf(hand_r.y - hg.origin.y, 0.01)
		if k > 0.3 and k < 0.65:
			head_min = minf(head_min, hg.origin.y)
		if k > 0.29 and k < 0.47:
			var lr: Vector3 = gt.affine_inverse() * hand_r
			wag_x.append(lr.x)
			wag_fwd = minf(wag_fwd, -lr.z)
		if absf(k - 0.6) < 0.005:
			# the hand over her mouth: the wrist within 0.2 m of the head's middle (the palm on the mouth)
			at["fight_hand_face_m"] = snappedf(hand_r.distance_to(hg * Vector3(0, -0.3 * p.hr, 0)), 0.01)
		if absf(k - 0.72) < 0.005:
			# (15:25) she comes half up for the laugh: her head above where it was bent over the dog
			at["laugh_head_up_m"] = snappedf(hg.origin.y - head_min, 0.01)
		if absf(k - 0.76) < 0.005:
			at["laugh_smile"] = snappedf(float(p.sm.get("smile", -9.0)), 0.01)
			at["laugh_eye_happy"] = snappedf(float(p.sm.get("eye_happy", -9.0)), 0.01)
		if absf(k - 0.84) < 0.005:
			at["ruffle_hand_dog_m"] = snappedf(hand_r.distance_to(dog_head), 0.01)
		if pleased_k < 0.0 and d.moods.size() > 1:
			pleased_k = k
		if p.bubble != null and p.bubble.visible:
			words[str(p.bubble.get("text"))] = true
	var wag_range: float = (float(wag_x.max()) - float(wag_x.min())) if not wag_x.is_empty() else 0.0
	var done := p.performing == "" and p.acting() == "" and (p.bubble == null or not p.bubble.visible)
	var moods_ok: bool = d.moods.size() == 2 and d.moods[0] == ["guilty", 2.6] and str(d.moods[1][0]) == "pleased" and pleased_k > 0.74 and pleased_k < 0.8 and d.heard == 1
	var r := {"pass": ok_call and p.act_len <= 4.0 and float(at.get("gasp_cheek_m", 9)) < 0.15 and hip_gap == [true, true]
		and float(at.get("windup_over_head_m", -9)) > 0.1 and stand_head - head_min > 0.35 and wag_range > 0.3 and wag_fwd > 0.25
		and float(at.get("fight_hand_face_m", 9)) < 0.2 and float(at.get("laugh_smile", 0)) > 0.7 and float(at.get("laugh_eye_happy", 0)) > 0.5
		and float(at.get("laugh_head_up_m", 0)) > 0.12
		and float(at.get("ruffle_hand_dog_m", 9)) < 0.16 and words.has("Tut tut!") and words.has("Go on, you.") and said == ["tut_tut"] and moods_ok and done,
		"seconds": p.act_len, "at": at, "hands_on_hips": hip_gap, "bent_down_m": snappedf(stand_head - head_min, 0.01),
		"wag_across_m": snappedf(wag_range, 0.01), "wag_in_front_m": snappedf(wag_fwd, 0.01), "bubbles": words.keys(), "sound": said,
		"dog_moods": d.moods, "pleased_at_k": snappedf(pleased_k, 0.01), "over": done}
	p.queue_free()
	d.queue_free()
	return r

## A stand-in dog that keeps the mood calls (the DOG lane's set_mood and hear_person).
class MoodDog extends Node3D:
	var moods := []
	var heard := 0
	func set_mood(nm: String, _strength := 1.0, seconds := 0.0) -> void:
		moods.append([nm, seconds] if nm == "guilty" else [nm])
	func hear_person(_pos: Vector3, _text := "") -> void:
		heard += 1

## perform("gasp"): both hands to her cheeks, "Well I never!"; perform("laugh"): "Oh, you!".
## A hello does not cut into a performance.
func _case_perform_gasp_laugh() -> Dictionary:
	var p := _person("old_lady")
	_run(p, 30)
	p.perform("gasp")
	_run(p, 50)
	var gt := p.global_transform
	var hg := gt * p.bone_global("head")
	var cheek := hg * Vector3(0.95 * p.hx, -0.32 * p.hr, -0.55 * p.hr)
	var hand := gt * p.bone_global("hand_r").origin
	var to_cheek := hand.distance_to(cheek)
	var w1 := str(p.bubble.get("text")) if p.bubble != null and p.bubble.visible else ""
	var d := _fake_dog(Vector3(0, 0, -0.9))
	p.on_dog_hello(d)
	var hello_cut := p.hello_step != ""
	_run(p, 70)
	p.perform("laugh")
	_run(p, 40)
	var w2 := str(p.bubble.get("text")) if p.bubble != null and p.bubble.visible else ""
	var unknown := p.perform("juggle")
	p.queue_free()
	d.queue_free()
	return {"pass": to_cheek < 0.13 and w1 == "Well I never!" and w2 == "Oh, you!" and not hello_cut and not unknown,
		"hand_to_cheek_m": snappedf(to_cheek, 0.01), "gasp_says": w1, "laugh_says": w2, "hello_cut_in": hello_cut}

## The evening: at her table with her meal (seated, eating while there is food), up to her door
## when the cat calls and back; the plate taken stays EMPTY until the next day's meal, through
## a save and a load (the group `remembers`).
func _case_meal_remembers() -> Dictionary:
	var r := _rounds("evening")
	var meal := CastMeal.new()
	add_child(meal)
	r.meal = meal
	meal.on_day_part("evening", 0.0)
	var lady: CastPerson = r.members["old_lady"]
	var seated := lady.pose_name == "sit"
	var full0 := meal.is_full()
	# the cat calls: she walks to her door (never out to the street) and back
	r.visit("old_lady", "lady_door", Vector3(-1.15, 0, 0.0))
	var max_z := -99.0
	for i in 600:
		r.tick(DT)
		max_z = maxf(max_z, r.where("old_lady").z)
	var at_door := r.where("old_lady").distance_to(Vector3(-1.15, 0, -4.12)) < 0.1
	r.come_back("old_lady")
	for i in 600:
		r.tick(DT)
	var back := r.where("old_lady").distance_to(Vector3(-0.8, 0, -6.3)) < 0.1 and lady.pose_name == "sit"
	# the plate taken
	var took := meal.take()
	var empty_now := not meal.is_full()
	var saved := meal.save_state()
	var m2 := CastMeal.new()
	add_child(m2)
	m2.load_state(saved)
	var empty_loaded := not m2.is_full()
	# she does not eat from an empty plate
	lady.stop_act()
	var eats0: int = int(lady.act_count.get("eat", 0))
	for i in 700:
		r.tick(DT)
	var ate_empty: int = int(lady.act_count.get("eat", 0)) - eats0
	m2.on_day_part("night", 2.0)
	var empty_night := not m2.is_full()
	m2.on_day_part("morning", 2.0)
	var no_food_morning := not m2.is_full()
	m2.on_day_part("midday", 2.0)
	var full_next := m2.is_full()
	r.queue_free()
	meal.queue_free()
	m2.queue_free()
	return {"pass": seated and full0 and at_door and max_z < -3.0 and back and ate_empty == 0 and took and empty_now and empty_loaded and empty_night and no_food_morning and full_next,
		"seated_at_table": seated, "door_and_back": [at_door, back], "furthest_z": snappedf(max_z, 0.01), "full_then_taken": [full0, took, empty_now],
		"after_load_empty": empty_loaded, "night_empty": empty_night, "next_day_meal": full_next, "eat_acts_on_empty": ate_empty}

## Every word the cast says is four words at most, with its sound; the beats STORY calls exist for every role.
func _case_words_short() -> Dictionary:
	var bad := []
	var n := 0
	for role in CastWords.LINES:
		for what in CastWords.LINES[role]:
			var line: String = CastWords.LINES[role][what]
			n += 1
			if CastWords.word_count(line) > 4 or CastWords.sound(role, what) == "":
				bad.append(role + "." + what)
	var missing := []
	for role in ["old_lady", "postman", "child", "gardener", "baker"]:
		for what in ["hello", "tut_tut", "gasp", "laugh"]:
			if CastWords.say(role, what) == "":
				missing.append(role + "." + what)
	return {"pass": bad.is_empty() and missing.is_empty() and n >= 30, "lines": n, "too_long": bad, "missing": missing}

# ------------------------------------------------------------------ step 10: the cat never stuck (item 4)
## The corner's solid things as HOME lays them (x, z, w, d): the cottage, her front wall either
## side of the gate, the cat's wall either side of its hole, the dog's fence either side of its
## gate, the dog's house, the east hedge; the kennel and the butt; the section's edges.
const CAT_SOLIDS := [
	Rect2(-6.0, -9.0, 8.0, 5.0), Rect2(-7.6, 2.5, 5.95, 0.25), Rect2(-0.65, 2.5, 5.15, 0.25),
	Rect2(4.5, -12.0, 0.3, 0.9), Rect2(4.5, -10.3, 0.3, 12.9), Rect2(4.8, 2.62, 2.9, 0.18), Rect2(8.9, 2.62, 3.1, 0.18),
	Rect2(6.5, -12.0, 5.5, 5.5), Rect2(12.0, -12.0, 0.8, 14.6), Rect2(9.1, -5.2, 1.0, 1.2), Rect2(2.12, -6.6, 0.6, 0.6),
	Rect2(-30.0, -13.0, 90.0, 1.0), Rect2(-8.6, -12.0, 1.0, 14.6),
]

func _cat_blocked(q: Vector3, clear := 0.12) -> bool:
	for r in CAT_SOLIDS:
		if (r as Rect2).grow(clear).has_point(Vector2(q.x, q.z)):
			return true
	return false

func _cat_free_point(rng: RandomNumberGenerator, region: String) -> Vector3:
	var r: Rect2 = CastCatWay.REGIONS[region]
	if region == "street":
		r = Rect2(-8.0, 3.0, 24.0, 9.0)     # the street near the corner
	for i in 200:
		var q := Vector3(rng.randf_range(r.position.x + 0.2, r.end.x - 0.2), 0, rng.randf_range(r.position.y + 0.2, r.end.y - 0.2))
		if not _cat_blocked(q, 0.4):          # where a dog can stand (half a dog's width and a cat's from a wall)
			return q
	return Vector3(r.get_center().x, 0, r.get_center().y)

## One cat walk: 2.6 m/s, toward CastCatWay.next() each frame; a move into a solid is a stop;
## 4 s of stops in a row is STUCK (the story cat's own give-up); 40 s is too long.
func _cat_walk(from: Vector3, to: Vector3) -> Dictionary:
	var p := from
	var blocked_t := 0.0
	var t := 0.0
	var dt := 1.0 / 30.0
	while t < 40.0:
		if Vector2(p.x - to.x, p.z - to.z).length() < 0.3:
			return {"ok": true, "t": t}
		var aim := CastCatWay.next(p, to)
		var d := Vector3(aim.x - p.x, 0, aim.z - p.z)
		if d.length() < 0.02:
			blocked_t += dt
		else:
			var np := p + d.normalized() * minf(d.length(), 2.6 * dt)
			if _cat_blocked(np):
				blocked_t += dt
			else:
				blocked_t = 0.0
				p = np
		if blocked_t > 4.0:
			return {"ok": false, "t": t, "stuck_at": [snappedf(p.x, 0.01), snappedf(p.z, 0.01)], "aim": [snappedf(aim.x, 0.01), snappedf(aim.z, 0.01)]}
		t += dt
	return {"ok": false, "t": t, "late_at": [snappedf(p.x, 0.01), snappedf(p.z, 0.01)]}

func _case_cat_never_stuck() -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = 116
	var regions := CastCatWay.REGIONS.keys()
	var fails := []
	var longest := 0.0
	var step := Vector3(-1.5, 0, -3.55)             # where it calls at her door (CornerWorld.CAT_CALL)
	for i in 100:
		var from: Vector3
		if i % 10 == 0:
			# down off its wall first, on the side toward where it goes
			from = CastCatWay.down_from_wall(step if i < 50 else Vector3(8.0, 0, 6.0))
		else:
			from = _cat_free_point(rng, regions[i % regions.size()])
		var to := step if i < 50 else _cat_free_point(rng, regions[(i * 7 + 3) % regions.size()])
		var r := _cat_walk(from, to)
		longest = maxf(longest, float(r["t"]))
		if not bool(r["ok"]):
			r["from"] = [snappedf(from.x, 0.01), snappedf(from.z, 0.01)]
			r["to"] = [snappedf(to.x, 0.01), snappedf(to.z, 0.01)]
			fails.append(r)
	return {"pass": fails.is_empty(), "walks": 100, "fails": fails.slice(0, 6), "fail_count": fails.size(), "longest_s": snappedf(longest, 0.1)}

## Its trust reads in the tail from eight metres: the tail tip's height on the screen (side-on,
## the chase lens, 844 x 390) climbs with every step of trust, 0 to 3 at least 14 px apart.
func _case_cat_trust_tail() -> Dictionary:
	var cam := Camera3D.new()
	cam.fov = 58.0
	add_child(cam)
	cam.global_transform = Transform3D(Basis.from_euler(Vector3(deg_to_rad(-9.0), 0, 0)), Vector3(0, 0.79, 0))
	var k := 390.0 / get_viewport().get_visible_rect().size.y
	var hs := []
	for lv in 4:
		var c := _cat(1)
		c.scale = Vector3.ONE * 1.3          # as the STORY lane wears it
		c.global_position = Vector3(0, 0, -8.0)
		c.rotation.y = PI * 0.5
		c.set_trust(lv)
		_run(c, 150)
		# the tail's highest point above its root (a best friend's hook curls the tip over)
		var root := c.global_transform * c.bone_global("tail0").origin
		var best := -999.0
		for bn in ["tail3", "tail4", "tail5", "tail6"]:
			var q := c.global_transform * c.bone_global(bn).origin
			best = maxf(best, (cam.unproject_position(root).y - cam.unproject_position(q).y) * k)
		hs.append(snappedf(best, 0.1))
		c.queue_free()
	cam.queue_free()
	var rising: bool = float(hs[1]) > float(hs[0]) and float(hs[2]) > float(hs[1]) and float(hs[3]) >= float(hs[2]) - 0.5
	return {"pass": rising and float(hs[3]) - float(hs[0]) >= 14.0, "tail_tip_above_root_px": hs}

# ------------------------------------------------------------------ step 10: read at night (item 5)
## ONE material hook for the WORLD lane's night rim: every cast body (people, the cat, the dogs,
## the squirrel, the crow, the extras) answers set_rim(k) and draws with the ONE shared material,
## whose `rim` follows; every body is on render layer 20 (the look's rim light) and still layer 1.
func _case_rim_hook() -> Dictionary:
	var figs := [_person("old_lady"), _cat(1), _squirrel(), _crow()]
	var dk := CastDog.new("puppy")
	add_child(dk)
	figs.append(dk)
	var x := CastExtras.new()
	add_child(x)
	await get_tree().process_frame
	var bad := []
	for f in figs + [x]:
		var mi: MeshInstance3D = f.get("mesh_inst")
		if not f.has_method("set_rim") or mi == null or (mi.layers & CastRig.CAST_LAYER) == 0 or (mi.layers & 1) == 0:
			bad.append(str(f.get_class()) + ":" + str(f.name))
			continue
		var m: Material = mi.get_active_material(0)
		if m != CastRig._shared_mat:
			bad.append(str(f.name) + ":own material")
	var vals := []
	var faces := []          # (brief 128) the face's own fill rides the same hook: night 1.2, else 0.55
	var caps := []           # (brief 137 item 4) and the night's soft grey for near-white, no outline light on a face
	for k in [0.35, 0.2, 0.06]:
		(figs[0 if k == 0.35 else 1] as Node).call("set_rim", k)
		vals.append(snappedf(float((CastRig._shared_mat as ShaderMaterial).get_shader_parameter("rim")), 0.001))
		faces.append(snappedf(float((CastRig._shared_mat as ShaderMaterial).get_shader_parameter("self_light")), 0.001))
		caps.append([snappedf(float((CastRig._shared_mat as ShaderMaterial).get_shader_parameter("bright_cap")), 0.001), float((CastRig._shared_mat as ShaderMaterial).get_shader_parameter("face_edge"))])
	x.set_rim(0.14)
	var back := snappedf(float((CastRig._shared_mat as ShaderMaterial).get_shader_parameter("rim")), 0.001)
	for f in figs + [x]:
		f.queue_free()
	var close := absf(float(vals[0]) - 0.35) < 0.002 and absf(float(vals[1]) - 0.2) < 0.002 and absf(float(vals[2]) - 0.06) < 0.002 and absf(back - 0.14) < 0.002
	var face_ok := absf(float(faces[0]) - CastRig.NIGHT_FACE_LIGHT) < 0.002 and absf(float(faces[1]) - CastRig.DAY_FACE_LIGHT) < 0.002 and absf(float(faces[2]) - CastRig.DAY_FACE_LIGHT) < 0.002
	var cap_ok: bool = absf(float(caps[0][0]) - CastRig.NIGHT_BRIGHT_CAP) < 0.002 and float(caps[0][1]) == 0.0 and float(caps[1][0]) == 1.0 and float(caps[1][1]) == 1.0 and float(caps[2][0]) == 1.0
	return {"pass": bad.is_empty() and close and face_ok and cap_ok, "bad": bad, "rim_after_calls": vals, "rim_back": back, "face_light_after_calls": faces, "night_cap_and_face_edge": caps}

# ------------------------------------------------------------------ step 10: the budget (far people are cheap)
## Beyond 10 m from the dog a person draws the cheap build (the extras' own) on the same bones and
## material, no real shadow; back near, the full person. HOME's evening view was 64,716 triangles.
func _case_person_lod() -> Dictionary:
	# (brief 137) the far builds: a person 300 or fewer beyond 10 m, 120 or fewer beyond 25 m; an
	# animal 200 or fewer beyond 12 m; on the same bones and material, no shadow of their own
	var res := {}
	var ok := true
	var cam := Camera3D.new()
	add_child(cam)
	CastRig.lens_cam = cam
	for role in ["old_lady", "postman", "child", "gardener", "baker"]:
		var p := _person(role)
		var r := {}
		var good := true
		for e in [[5.0, 0], [12.0, 1], [20.0, 1], [40.0, 2]]:
			cam.global_position = Vector3(0, 1.5, float(e[0]))
			for k in 3:
				p.build_by_distance()
			good = good and p.build_level == int(e[1])
		cam.global_position = Vector3(0, 1.5, 12.0)
		p.build_by_distance()
		var m1: MeshInstance3D = p.build_meshes[1]
		var m2: MeshInstance3D = p.build_meshes[2]
		var same := m1.mesh.surface_get_material(0) == p.mesh_inst.mesh.surface_get_material(0) and m2.mesh.surface_get_material(0) == p.mesh_inst.mesh.surface_get_material(0)
		var shown := m1.visible and not m2.visible and not p.mesh_inst.visible and m1.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var nb := p._parent.size()
		var bones_ok := true
		for m in [m1, m2]:
			for bi in ((m.mesh as ArrayMesh).surface_get_arrays(0)[Mesh.ARRAY_BONES] as PackedInt32Array):
				bones_ok = bones_ok and bi < nb
		cam.global_position = Vector3(0, 1.5, 2.0)
		p.build_by_distance()
		var near_ok := p.mesh_inst.visible and not m1.visible and not m2.visible
		_run(p, 10)
		good = good and same and shown and bones_ok and near_ok and int(p.build_tris[1]) <= 300 and int(p.build_tris[2]) <= 120 and p.tris == p.mesh_inst.mesh.surface_get_array_index_len(0) / 3
		res[role] = {"near": p.tris, "10m": p.build_tris[1], "25m": p.build_tris[2], "ok": good}
		ok = ok and good
		p.queue_free()
	var an := {}
	for k in ["squirrel", "puppy", "crow", "cat"]:
		var a: CastRig
		match k:
			"squirrel": a = CastSquirrel.new()
			"puppy": a = CastDog.new("puppy")
			"crow": a = CastCrow.new()
			"cat": a = CastCat.new(0)
		a.set("idle", false)
		add_child(a)
		cam.global_position = Vector3(0, 1.5, 11.0)
		a.build_by_distance()
		var at11 := a.build_level
		cam.global_position = Vector3(0, 1.5, 13.0)
		a.build_by_distance()
		var good := at11 == 0 and a.build_level == 1 and int(a.build_tris[1]) <= 200 and int(a.build_tris[1]) >= 60 and (a.build_meshes[1] as MeshInstance3D).visible
		an[k] = {"near": a.tris, "12m": a.build_tris[1], "ok": good}
		ok = ok and good
		a.queue_free()
	for c in [1, 2]:
		var a := CastCat.new(c)
		a.idle = false
		add_child(a)
		a.set_build(1)
		an["cat%d" % c] = a.build_tris[1]
		ok = ok and int(a.build_tris[1]) <= 200
		a.queue_free()
	# the eight extras: still ONE draw call, each wearing its own build by distance
	var x := CastExtras.new()
	x.setup([Vector3(-15, 0, 0), Vector3(15, 0, 0)], [], 8)
	add_child(x)
	var draws := x.find_children("*", "MeshInstance3D", true, false).filter(func(m): return m.visible).size()
	var builds: Array = x.cost()["per_look_builds"]
	var xb_ok := true
	for b in builds:
		xb_ok = xb_ok and int(b[1]) <= 300 and int(b[2]) <= 120
	cam.global_position = Vector3(0, 1.5, 60.0)
	x._builds_by_distance()
	var far_t: int = x.tris
	var lv_far: Array = x.levels.duplicate()
	cam.global_position = Vector3(0, 1.5, 20.0)
	x._builds_by_distance()
	var t20: int = x.tris
	var all20 := true
	for i in 8:
		var d: float = cam.global_position.distance_to((x.figs[i] as Node3D).global_position)
		all20 = all20 and (int(x.levels[i]) == 1 if d > 10.0 and d < 24.4 else true)
	var xr := {"draws": draws, "builds": builds, "tris_all_far": far_t, "tris_at_20m": t20, "levels_20m": x.levels.duplicate(), "levels_60m": lv_far}
	var xok := draws == 1 and xb_ok and far_t <= 8 * 120 and t20 <= 8 * 300 and all20
	ok = ok and xok
	x.queue_free()
	CastRig.lens_cam = null
	cam.queue_free()
	return {"pass": ok, "people": res, "animals": an, "extras": xr, "extras_ok": xok}

## (brief 137) the change of build is never seen up close: the lens walks in from 45 m to 1 m and
## out again (a sprint's step a frame) past a resident, an extra and the puppy: every change is
## beyond 9 m; a person in a hello or a beat keeps the build she wears; a beat begins on the full one.
func _case_far_switch() -> Dictionary:
	var cam := Camera3D.new()
	add_child(cam)
	CastRig.lens_cam = cam
	var p := _person("old_lady")
	var pup := CastDog.new("puppy")
	pup.idle = false
	add_child(pup)
	pup.global_position = Vector3(1.0, 0, 0)
	var x := CastExtras.new()
	x.setup([Vector3(-1, 0, -0.5), Vector3(1, 0, -0.5)], [], 2)
	add_child(x)
	x.set_process(false)
	var walk := []
	for k in 880:
		walk.append(45.0 - 0.05 * k)
	for k in 880:
		walk.append(1.0 + 0.05 * k)
	for z in walk:
		cam.global_position = Vector3(0.3, 1.4, z)
		p.build_by_distance()
		pup.build_by_distance()
		x._builds_by_distance()
	var dists := []
	for l in p.build_log + pup.build_log:
		dists.append(float(l[1]))
	for l in x.build_log:
		dists.append(float(l[2]))
	var min_d: float = dists.min() if not dists.is_empty() else 0.0
	var changes := [p.build_log.size(), pup.build_log.size(), x.build_log.size()]
	# held: in a hello she keeps her build while the lens comes in past 9.4 m
	cam.global_position = Vector3(0, 1.4, 12.0)
	p.build_by_distance()
	var lv12 := p.build_level
	p.hello_step = "turn"
	cam.global_position = Vector3(0, 1.4, 9.2)
	p.build_by_distance()
	var held := p.build_level == lv12
	p.hello_step = ""
	p.build_by_distance()
	var after := p.build_level
	# a beat begins on the full build (at 12 m), and stays on it to its end however far she is
	cam.global_position = Vector3(0, 1.4, 12.0)
	p.build_by_distance()
	var before_beat := p.build_level
	p.perform("hail", null)
	var beat_full := p.build_level == 0
	cam.global_position = Vector3(0, 1.4, 30.0)
	p.build_by_distance()
	var beat_kept := p.build_level == 0
	var ok: bool = min_d > BUILD_MIN_T and changes[0] >= 4 and changes[1] >= 2 and changes[2] >= 4 and lv12 == 1 and held and after == 0 and before_beat == 1 and beat_full and beat_kept
	CastRig.lens_cam = null
	for n in [p, pup, x, cam]:
		n.queue_free()
	return {"pass": ok, "nearest_change_m": snappedf(min_d, 0.01), "changes_lady_puppy_extras": changes, "held_in_hello": held, "after_hello": after,
		"beat_starts_full_from": before_beat, "beat_full": beat_full, "beat_kept_at_30m": beat_kept}

const BUILD_MIN_T := 9.0

## (brief 137 item 2) Nobody stands in her lens: the lens 3 m behind the dog; a person at rest
## between them, one at the lens's elbow, and the cat between, all step aside (drawn: their own
## place is kept) out of the line and a metre or more from the lens; one behind a wall post from
## the lens steps where the post covers neither chest nor face; whoever is walked on by the owner
## comes back to the owner's place; one in a hello stays.
func _case_lens_clear() -> Dictionary:
	var cam := Camera3D.new()
	add_child(cam)
	CastRig.lens_cam = cam
	var d := _fake_dog(Vector3(0, 0, 0))
	d.rotation.y = 0.0
	CastRig.the_dog = d
	cam.global_position = Vector3(0, 1.2, 3.0)
	var a := _person("postman")
	a.global_position = Vector3(0.15, 0, 1.6)            # between the lens and the dog
	var b := _person("baker")
	b.global_position = Vector3(-0.5, 0, 3.4)            # at the lens's elbow
	var c := _cat()
	c.global_position = Vector3(-0.1, 0, 1.0)            # the cat between
	# a post between the lens and a person 6 m off to the side (the gate pillar)
	var e := _person("gardener")
	e.global_position = Vector3(3.0, 0, -4.0)
	var post := StaticBody3D.new()
	var cs := CollisionShape3D.new()
	var bx := BoxShape3D.new()
	bx.size = Vector3(0.4, 1.3, 0.4)          # a gate pillar: hides a chest, not a whole person
	cs.shape = bx
	post.add_child(cs)
	add_child(post)
	post.global_position = cam.global_position.lerp(e.global_position + Vector3(0, 1.2, 0), 0.8) * Vector3(1, 0, 1) + Vector3(0, 0.65, 0)
	await get_tree().physics_frame
	await get_tree().physics_frame
	var before := {}
	for f in [a, b, c, e]:
		before[f.name] = [f.global_position, f.lens_trouble(f.global_position, cam.global_position, d)]
	for k in 150:
		await get_tree().process_frame
	var res := {}
	var ok := true
	for f in [a, b, c, e]:
		var drawn: Vector3 = f.global_position + f.global_basis * f.aside
		var why: String = f.lens_trouble(drawn, cam.global_position, d)
		var kept: bool = f.global_position.is_equal_approx(before[f.name][0])
		res[str(f.get("role")) if f.get("role") != null and str(f.get("role")) != "" else "cat"] = {"was": before[f.name][1], "now": why, "step_m": snappedf(f.aside.length(), 0.01), "own_place_kept": kept}
		ok = ok and str(before[f.name][1]) != "" and why == "" and kept
	# walked on by the owner: the step goes back
	for k in 60:
		a.global_position += Vector3(0.02, 0, -0.03)
		await get_tree().process_frame
	var back := a.aside.length() < 0.35
	# in a hello: stays
	b.aside = Vector3.ZERO
	b._aside_to = Vector3.ZERO
	b.perform("gasp", d)
	for k in 40:
		await get_tree().process_frame
	var held := b.aside.length() < 0.01 and b.performing != ""
	ok = ok and back and held
	CastRig.lens_cam = null
	CastRig.the_dog = null
	for n in [a, b, c, e, post, d, cam]:
		n.queue_free()
	return {"pass": ok, "figures": res, "walked_back": back, "held_in_a_beat": held}
