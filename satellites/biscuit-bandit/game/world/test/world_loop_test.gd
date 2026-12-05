extends "res://story/test/story_test.gd"
## THE WORLD LANE'S LOOP RULES (step 10, brief 119): the owner's three rule tests, run on the page as a phone
## opens it (world_main.gd, its title, its place list, no drawer, no repoint), headless at a fixed 60 fps:
##   loop_second_one   she faces away from the lens at second one after Play, in her basket, at evening, and
##                     the goal line is on screen by second five
##   loop_unseen       a bot from a fresh save through the title's Play: the whole evening, got away, the nap,
##                     the day moved on; the lens checked EVERY frame (never in a wall, a small solid, or her);
##                     then the page closed and opened: Continue brings back the night, the empty plate, the friends
##   loop_caught       the same, seen: the "Tut tut", the nap, the day moved on; the lens checked every frame
##   loop_continue     the page closed in the middle of the evening; Continue: where she stood, her hellos, the part
##   loop_drawer       every place in the drawer opens and runs (a camera, no script error in the run's log)
## The bot itself is the STORY lane's (`ev_bot`, the same moves a player makes with the stick, the paw and Jump);
## this file adds the page, the lens watch and the drawer. Run: node test/world-loop-rules.mjs [case,case]

var mon := false
var lens := {}                      # the watch's counts while `mon`
var _small: Array = []              # [AABB, name]: small still solids (a shrub, a bin, a post), found after Play
var _excl: Array[RID] = []

func _run() -> void:
	var cases := ["loop_second_one", "loop_unseen", "loop_caught", "loop_continue", "loop_drawer", "loop_play_ms"]
	for c in cases:
		if only.size() > 0 and not only.has(c):
			continue
		StoryEvening.ON = true
		StorySave.new().clear()
		await call("case_" + c)
	StorySave.new().clear()
	print("DONE %d" % results.size())
	get_tree().quit()

## The page as it opens on a phone: world_main.gd with its OWN place list (Home is the story's evening since
## brief 119: no repoint here, so a list that loses it fails this file).
func page_open() -> Dictionary:
	if s:
		s.queue_free()
		s = null
		await get_tree().process_frame
	get_tree().current_scene = null
	wnode = (load("res://world/world_main.gd") as Script).new()
	wnode.name = "World"
	get_tree().root.add_child(wnode)
	wnode.get("title").set("on", true)                 # as the page does when it wants the title (bbTitleWanted)
	for i in 900:
		await get_tree().process_frame
		if str(wnode.get("current")) != "":
			break
	var a: Dictionary = Bridge._handlers["title"].call({"on": true})
	await wait(20)
	s = get_tree().current_scene
	return a

func play(fresh_: bool) -> Dictionary:
	var p: Dictionary = Bridge._handlers["title"].call({"play": true} if fresh_ else {"continue": true})
	await wait(3)
	return p

# ------------------------------------------------------------------ the lens watch
func watch_start() -> void:
	lens = {"frames": 0, "in_wall": 0, "in_small": 0, "in_her": 0, "nearest_her": 99.0, "walls": [], "smalls": [], "worst_at": []}
	_small.clear()
	_excl.clear()
	if s.dog is CollisionObject3D:
		_excl.append((s.dog as CollisionObject3D).get_rid())
	# the small still solids of the place: one mesh each, under 3.5 m across, not flat, not hers, not a person or an
	# animal (they move), not something the lens fades through (group cam_fade), not glass, halos or shadows
	for g in s.find_children("*", "MeshInstance3D", true, false):
		var mi := g as MeshInstance3D
		if not mi.visible or not mi.is_visible_in_tree() or mi.mesh == null:
			continue
		if s.dog.is_ancestor_of(mi) or _moving(mi) or _faded(mi):
			continue
		if mi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF and mi.material_override is StandardMaterial3D \
				and (mi.material_override as StandardMaterial3D).shading_mode == BaseMaterial3D.SHADING_MODE_UNSHADED:
			continue
		var bb := mi.global_transform * mi.get_aabb()
		var mx := maxf(bb.size.x, maxf(bb.size.y, bb.size.z))
		var mn := minf(bb.size.x, minf(bb.size.y, bb.size.z))
		if mx > 3.5 or mn < 0.2:
			continue
		# shrunk a fifth each way: a round bush's box holds air at its corners
		_small.append([bb.grow(-0.2 * mn), str(mi.get_path()).get_slice("/", maxi(0, str(mi.get_path()).get_slice_count("/") - 2)) + "/" + str(mi.name)])
	lens["small_solids"] = _small.size()
	mon = true

func _moving(n: Node) -> bool:
	var p := n
	while p != null and p != s:
		if p is CharacterBody3D or p.is_in_group("greetable"):
			return true
		if (p as Object).get_script() != null and str((p as Object).get_script().get_global_name()) in ["CastPerson", "CastRounds", "CastExtras", "StoryCat", "StoryLady"]:
			return true
		p = p.get_parent()
	return false

func _faded(n: Node) -> bool:
	var p := n
	while p != null and p != s:
		if p.is_in_group("cam_fade"):
			return true
		p = p.get_parent()
	return false

func _physics_process(_dt: float) -> void:
	if not mon or s == null or not is_instance_valid(s):
		return
	var cam := get_viewport().get_camera_3d()
	if cam == null or not cam.is_inside_tree() or str(cam.name) == "TitleCam":
		return
	# the nap's dream draws in 2D over the 3D: the lens is not looked through then
	if s.get("evening") != null and str(s.evening.step) == "dream":
		return
	lens["frames"] += 1
	var at := cam.global_position
	var q := PhysicsPointQueryParameters3D.new()
	q.position = at
	q.collide_with_areas = false
	q.exclude = _excl
	var hits := cam.get_world_3d().direct_space_state.intersect_point(q, 4)
	if not hits.is_empty():
		lens["in_wall"] += 1
		if (lens["walls"] as Array).size() < 6:
			(lens["walls"] as Array).append([snappedf(at.x, 0.01), snappedf(at.y, 0.01), snappedf(at.z, 0.01), str((hits[0]["collider"] as Node).name), str(s.evening.step)])
	for e in _small:
		if (e[0] as AABB).has_point(at):
			lens["in_small"] += 1
			if (lens["smalls"] as Array).size() < 6:
				(lens["smalls"] as Array).append([str(e[1]), snappedf(at.x, 0.01), snappedf(at.y, 0.01), snappedf(at.z, 0.01), str(s.evening.step)])
			break
	# in her: the lens within her body (0.45 m of her middle, a hand above the ground)
	var mid: Vector3 = s.dog.global_position + Vector3(0, 0.3, 0)
	var dh := at.distance_to(mid)
	if dh < float(lens["nearest_her"]):
		lens["nearest_her"] = snappedf(dh, 0.01)
		lens["worst_at"] = [snappedf(at.x, 0.01), snappedf(at.y, 0.01), snappedf(at.z, 0.01), str(s.evening.step)]
	if dh < 0.45:
		lens["in_her"] += 1

func lens_ok() -> bool:
	return int(lens["frames"]) > 600 and int(lens["in_wall"]) == 0 and int(lens["in_her"]) == 0 and int(lens["in_small"]) == 0

# ------------------------------------------------------------------ cases
func case_loop_second_one() -> void:
	var a := await page_open()
	var under := {"has_save": a.get("has_save"), "place": a.get("place"), "story": a.get("story"), "held": bool(s.get("held"))}
	await play(true)
	await wait(57)                                       # second one after Play
	var c := cam_now()
	var cf := -c.global_basis.z
	cf.y = 0.0
	var df: Vector3 = s.dog.forward()
	df.y = 0.0
	var away := cf.normalized().dot(df.normalized())
	var bk: Vector3 = s.evening.basket_at()
	var in_basket: float = Vector2(dpos().x - bk.x, dpos().z - bk.z).length()
	var behind: float = (s.dog.global_position - c.global_position).dot(cf.normalized())
	var part: String = s.clock.part
	var follow: bool = c == s.cam
	await wait(240)                                      # second five
	var goal5: String = s.ui.goal_text
	await title_close()
	ok("loop_second_one", under["has_save"] == false and under["place"] == "home" and under["story"] == true and under["held"]
		and away > 0.75 and behind > 0.5 and in_basket < 0.5 and part == "evening" and follow and goal5 != "",
		{"under_title": under, "away_dot": snappedf(away, 0.01), "lens_behind_m": snappedf(behind, 0.01), "in_basket": snappedf(in_basket, 0.02),
		"part": part, "follow_cam": follow, "goal_5s": goal5})

func loop(caught: bool) -> Dictionary:
	var a := await page_open()
	var R := {"title_has_save": a.get("has_save"), "place": a.get("place")}
	await play(true)
	watch_start()
	var L := await ev_bot(caught)
	mon = false
	R["bot"] = {"ending": L["ending"], "eaten": L.get("eaten"), "nap": L["nap"], "part": L["part"], "after_nap": L["after_nap"],
		"greeted": L["greeted"], "cat": L["cat"], "lady": L["lady"], "game_s": L["game_s"], "dream_s": L["dream_s"],
		"held": L.get("held"), "joins": L["joins"]}
	R["lens"] = lens.duplicate(true)
	R["cues"] = (wnode.get("cues").get("counts") as Dictionary).duplicate()
	# the corner remembers: the page closed after the nap and opened again
	s.save_now()
	var was := {"part": s.clock.part, "day": s.clock.day, "plate": str(s.lunch.state), "friends": {}, "at": [snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1)]}
	for k in ["cat", "old_lady", "child", "postman"]:
		was["friends"][k] = s.level(k)
	await title_close()
	var b := await page_open()
	await play(false)
	await wait(10)
	var now := {"part": s.clock.part, "day": s.clock.day, "plate": str(s.lunch.state), "friends": {}, "at": [snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1)],
		"look": str(wnode.get("look").get("part")) if wnode.get("look") != null else ""}
	for k in ["cat", "old_lady", "child", "postman"]:
		now["friends"][k] = s.level(k)
	R["continue"] = {"has_save": b.get("has_save"), "was": was, "now": now}
	R["remembers"] = b.get("has_save") == true and now["part"] == was["part"] and now["day"] == was["day"] and now["plate"] == was["plate"] \
		and now["friends"] == was["friends"] and Vector2(now["at"][0] - was["at"][0], now["at"][1] - was["at"][1]).length() < 0.6 \
		and (now["look"] == "" or now["look"] == now["part"])
	await title_close()
	return R

func case_loop_unseen() -> void:
	var R := await loop(false)
	var B: Dictionary = R["bot"]
	ok("loop_unseen", R["title_has_save"] == false and R["place"] == "home" and B["ending"] == "away" and B.get("eaten", true) and B["nap"]
		and B["part"] == ["evening", "night"] and B["after_nap"] == "free" and (B["greeted"] as Array).size() >= 2 and B["cat"] == "follow"
		and lens_ok_r(R) and R["remembers"] and R["continue"]["now"]["plate"] != "home"
		and int(R["cues"]["nap"]) >= 1 and int(R["cues"]["dream"]) >= 1 and int(R["cues"]["wake"]) >= 1 and int(R["cues"]["friend_up"]) >= 1, R)

func case_loop_caught() -> void:
	var R := await loop(true)
	var B: Dictionary = R["bot"]
	ok("loop_caught", R["title_has_save"] == false and B["ending"] == "tut" and B["held"] and B["nap"] and B["part"] == ["evening", "night"]
		and int(B["joins"].get("performs", 0)) >= 1 and lens_ok_r(R) and R["remembers"] and int(R["cues"]["lady_surprised"]) >= 1, R)

func lens_ok_r(R: Dictionary) -> bool:
	var l: Dictionary = R["lens"]
	return int(l["frames"]) > 600 and int(l["in_wall"]) == 0 and int(l["in_her"]) == 0 and int(l["in_small"]) == 0

## Closed in the middle (after the first hello, out on the street), opened: Continue puts her back.
func case_loop_continue() -> void:
	await page_open()
	await play(true)
	await wait(200)
	await route([Vector3(8.1, 0, -6.95), Vector3(8.0, 0, -5.8), Vector3(7.6, 0, -2.0), Vector3(8.3, 0, 1.8), Vector3(8.3, 0, 3.9)], 400)
	await hello_to(s.neighbours.figure("child"))
	await steer_to(Vector3(5.0, 0, 4.2), 300)
	await wait(10)
	var was := {"at": [snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1)], "step": ev()["step"], "greeted": ev()["greeted"], "part": s.clock.part}
	s.save_now()
	await title_close()
	var a := await page_open()
	var held: bool = s != null and bool(s.get("held"))
	await play(false)
	await wait(10)
	var now := {"at": [snappedf(dpos().x, 0.1), snappedf(dpos().z, 0.1)], "step": ev()["step"], "greeted": ev()["greeted"], "part": s.clock.part}
	await title_close()
	ok("loop_continue", a.get("has_save") == true and held and Vector2(now["at"][0] - was["at"][0], now["at"][1] - was["at"][1]).length() < 0.6
		and now["step"] == was["step"] and (now["greeted"] as Array).size() == (was["greeted"] as Array).size() and now["part"] == was["part"],
		{"has_save": a.get("has_save"), "held": held, "was": was, "now": now})

## The drawer still opens every place it had (each switched to through the page's own switch), and each runs a
## second with a camera of its own; Home last, so the evening is where the page left it.
func case_loop_drawer() -> void:
	await page_open()
	await play(true)
	await wait(30)
	var R := {}
	var bad := []
	for p in wnode.get("places"):
		var id := str(p["id"])
		var t0 := Time.get_ticks_msec()
		wnode.call("_switch", id)
		await wait(60)
		var cam := get_viewport().get_camera_3d()
		var cur := str(wnode.get("current"))
		var three_d: bool = wnode.get("place") is Node3D
		R[id] = {"ms": Time.get_ticks_msec() - t0, "cam": cam != null, "current": cur, "3d": three_d}
		if cur != id or (three_d and cam == null):
			bad.append(id)
	wnode.call("_switch", "home")
	await wait(30)
	var back := str(wnode.get("current"))
	await title_close()
	ok("loop_drawer", bad.is_empty() and back == "home" and R.size() >= 12, {"places": R, "bad": bad, "back": back})


## How long the tap on Play holds the page (wall clock, this box's CPU; a phone's is its own): the title's play() and
## the first frames after it. Reported, not judged (a pass is that it returns at all).
func case_loop_play_ms() -> void:
	await page_open()
	var t0 := Time.get_ticks_usec()
	Bridge._handlers["title"].call({"play": true})
	var t1 := Time.get_ticks_usec()
	var frames := []
	for i in 5:
		var f0 := Time.get_ticks_usec()
		await get_tree().process_frame
		frames.append(snappedf((Time.get_ticks_usec() - f0) / 1000.0, 0.1))
	await title_close()
	ok("loop_play_ms", true, {"play_call_ms": snappedf((t1 - t0) / 1000.0, 0.1), "next_frames_ms": frames})
