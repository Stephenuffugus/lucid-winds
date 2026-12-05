class_name StoryEvening
extends Node
## THE EVENING (STORY lane, step 10, the plan's part 2): ONE chain from her basket to her nap,
## played with no drawer. The goal line names the step (StoryWords.GOAL, six words at most and a
## small picture): wake, out of the gate, two hellos, the cat, her door, her window, take the
## sausages, then one of two good endings (away unseen, or a "Tut tut" that is funny and over in
## four seconds), back to the basket, the nap, the dream, and she wakes at the next part of the day.
## The chain only ever moves forward on its own facts or follows "Her lunch" (story_main.gd's
## mission, unchanged) where that mission is ahead: nothing can be skipped into a dead end.
## A player who has not got on for twenty seconds gets a soft pulse of paw prints IN THE WORLD
## toward the next thing (never an arrow stuck to the screen).

## The switch: the evening layer on (the rules of the older missions turn it off to test them alone).
static var ON := true
## The evening on the corner on its own (the drawer's "Her lunch"): off since brief 131, the evening lives in HOME.
static var ON_CORNER := false

const ORDER := ["wake", "out", "hello", "cat", "lead", "take", "away", "ending", "home", "nap", "free"]
const WAKE_S := 2.6            # her wake-up (the DOG lane's wake_up when it lands; a stand-in here)
const HINT_AFTER := 20.0       # seconds without getting on before the paw prints pulse
const ENDING_S := 2.6          # "Got away! Yum!" on screen before "Back to your basket"
const TUT_S := 4.0             # the "Tut tut" beat: controls back after this, or at a touch
const HELLO_TWO_S := 2.2       # a first hello: the two-shot this long
const NEIGHBOURS := ["child", "postman", "old_lady", "gardener", "baker"]
const GATE_OUT := Vector3(8.3, 0.0, 3.6)        # her yard's gate (the gap in its front fence), just outside
const HER_GATE := Vector3(-1.15, 0.0, 3.4)      # the old lady's gate, from the pavement
const KITCHEN_X := Vector2(6.5, 12.0)           # her kitchen in HOME (HomeCorner.KX, KZ: the TOWN lane's), home ground
const KITCHEN_Z := Vector2(-12.0, -6.5)
const KITCHEN_DOOR := Vector3(8.0, 0.0, -6.2)   # just out of its door, in her yard (HomeCorner.KDOOR)

var main: Node
var step := "wake"
var t := 0.0                   # seconds in this step
var idle_t := 0.0              # seconds since the player last got on
var greeted := {}              # neighbour role -> true (tonight)
var ending := ""               # "away" or "tut"
var took := false              # the sausages were taken this evening (the steal beat ran)
var chain_day := 1
var line_id := "wake"          # the goal line's id in StoryWords.GOAL
var line_t := 0.0              # seconds since the line last changed (the pop)
var lines_seen: Array = []     # [game seconds, id] each time the line changed (the rules)
var tut_t := -1.0              # the "Tut tut" beat running (seconds left)
var tuts := 0
var two_shots := 0
var performs := 0
var nap_state := ""            # "" "curl" "close" "dream" "open"
var nap_t := 0.0
var naps := 0
var dream: StoryDream = null
var waking := -1.0             # the stand-in wake: seconds left
var hint: MeshInstance3D = null
var hint_mat: StandardMaterial3D
var hint_on := false
var hint_t := 0.0
var hints := 0
var basket: Node3D                # her basket: the TOWN lane's HomeBasket in HOME (group dog_basket), the corner's StoryBasket on its own
var save_t := 0.0
var events: Array = []

func setup(m: Node) -> void:
	main = m
	name = "Evening"
	add_to_group("remembers")
	hint_mat = StandardMaterial3D.new()
	hint_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	hint_mat.vertex_color_use_as_albedo = true
	hint_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	hint_mat.albedo_color = Color(1, 1, 1, 0.0)
	hint_mat.disable_receive_shadows = true

## SECOND ONE (a fresh save): in her basket by the kitchen door, asleep; the lens behind her, her
## yard's gate ahead. She wakes at once (the DOG lane's wake_up, else the stand-in).
func start_fresh() -> void:
	var d: Dog = main.dog
	d.global_position = basket_at() + Vector3(0, 0.05, 0)
	d.heading = basket_yaw()
	d.rotation.y = d.heading
	d.velocity = Vector3.ZERO
	if d.has_method("nap"):
		d.call("nap")                        # asleep in it for a blink, then the DOG lane's wake_up
	_set_step("wake")
	_wake()

func _wake() -> void:
	var d: Dog = main.dog
	if d.has_method("wake_up"):
		d.call("wake_up")                       # the DOG lane's: the head lifts, a yawn, a stretch, a shake, out
		waking = float(d.get("WAKE_LEN")) if d.get("WAKE_LEN") != null else WAKE_S
		return
	waking = WAKE_S
	d.test_channels = {"lie": 1.0, "blink": 1.0}

func _wake_tick(dt: float) -> void:
	if waking < 0.0:
		return
	waking -= dt
	var d: Dog = main.dog
	if d.has_method("wake_up"):
		if waking < 0.0:
			waking = -1.0
		return
	# the stand-in: eyes open, the head up, then up out of the basket; the stick cuts it short
	var k := clampf(waking / WAKE_S, 0.0, 1.0)
	if main.ui.move_vec.length() > 0.2 or Input.get_vector("move_left", "move_right", "move_forward", "move_back").length() > 0.2 or main.drive.length() > 0.01:
		k = 0.0
		waking = 0.0
	d.test_channels = {"lie": clampf(k * 1.6 - 0.4, 0.0, 1.0), "blink": clampf(k * 2.5 - 1.2, 0.0, 1.0)}
	if waking <= 0.0:
		waking = -1.0
		d.test_channels = {}
		if d.has_method("set_mood"):
			d.set_mood("pleased", 0.6, 1.5)

func waking_now() -> bool:
	return waking >= 0.0

## Her basket's place and her heading in it (the TOWN lane's HomeBasket: `yaw()` faces the open kitchen door).
func basket_at() -> Vector3:
	if basket == null:
		return StoryBasket.AT
	var p := basket.global_position
	return Vector3(p.x, 0.0, p.z)

func basket_yaw() -> float:
	if basket != null and basket.has_method("yaw"):
		return float(basket.call("yaw"))
	return StoryBasket.heading()

## The paw at the basket is a nap only while a nap is allowed (the TOWN lane's basket joins `greetable` here).
func _allow_nap(on: bool) -> void:
	if basket == null:
		return
	if basket.has_method("set_napping_allowed"):
		basket.call("set_napping_allowed", on)
	elif on and not basket.is_in_group("greetable"):
		basket.add_to_group("greetable")
	elif not on and basket.is_in_group("greetable"):
		basket.remove_from_group("greetable")

# ---------------------------------------------------------------- the chain
func _rank(s: String) -> int:
	return ORDER.find(s)

func _set_step(s: String) -> void:
	if s == step and lines_seen.size() > 0:
		return
	_note("step %s -> %s" % [step, s])
	step = s
	t = 0.0
	idle_t = 0.0
	_hint_off()
	main.save_now()

func tick(dt: float) -> void:
	t += dt
	idle_t += dt
	line_t += dt
	_wake_tick(dt)
	_tut_tick(dt)
	_nap_tick(dt)
	var nxt := _next_step()
	if nxt != step:
		_set_step(nxt)
	var lid := _line_for()
	if lid != line_id or lines_seen.is_empty():
		line_id = lid
		line_t = 0.0
		lines_seen.append([snappedf(float(main.game_t), 0.1), lid])
		if lines_seen.size() > 40:
			lines_seen.pop_front()
		if lines_seen.size() > 1:
			main.sfx.play("pat", -4.0)          # each change pops (story_ui) and has a sound
	main.ui.goal_text = StoryWords.goal(line_id)
	main.ui.goal_pic = StoryWords.goal_pic(line_id)
	main.ui.goal_t = line_t
	main.ui.goal_count = [greeted.size(), 2] if line_id == "hello" else []
	main.ui.goal_avoid = _subject_on_screen()
	_allow_nap(may_nap() and main.dog.global_position.distance_to(basket_at()) < 2.4)
	_hint_tick(dt)
	_stair_tick(dt)
	save_t += dt
	if save_t > 5.0:                            # where she stands, now and then (and at every change)
		save_t = 0.0
		main.save_now()

## The screen point of what the line is about (the cat's head, her face at her door, the plate), or null.
func _subject_on_screen():
	var p = null
	match step:
		"cat":
			p = main.cat.p + Vector3(0, 0.35, 0) if main.cat.get("p") is Vector3 else null
		"lead":
			p = main.lady.global_position + Vector3(0, 1.5, 0)
		"take":
			if main.corner.in_room(main.dog.global_position):
				p = main.lunch.grab_point()
	if p == null:
		return null
	var cam := get_viewport().get_camera_3d()
	if cam == null or cam.is_position_behind(p):
		return null
	return cam.unproject_position(p)

## Where the chain is now, from its own facts and from "Her lunch" when that mission is ahead.
func _next_step() -> String:
	if nap_state != "":
		return "nap"
	if step == "free" or step == "nap":
		# a new day brings the evening's chain round again
		if main.clock.day > chain_day and main.mission.due():
			chain_day = main.clock.day
			greeted = {}
			ending = ""
			took = false
			return "out"
		return "free"
	if step == "ending":
		return "home" if t >= (TUT_S if ending == "tut" else ENDING_S) and tut_t < 0.0 else "ending"
	if step == "home":
		return "home"
	if ending != "":
		return "ending"
	var r := _rank(step)
	var want := step
	match step:
		"wake":
			if waking < 0.0 or t > WAKE_S + 0.5:
				want = "out"
		"out":
			if not in_own_yard(main.dog.global_position):
				want = "hello"
		"hello":
			if greeted.size() >= 2:
				want = "cat"
	# "Her lunch" where it is ahead of the chain (the cat already a friend, the cat following, in her room...)
	var m := _from_mission()
	if m != "" and _rank(m) > _rank(want) and (_rank(want) >= _rank("cat") or _mission_moving()):
		want = m
	elif m != "" and _rank(want) >= _rank("cat") and _rank(m) >= _rank("cat"):
		want = m                                  # inside the mission the chain follows it, back and forth
	if _rank(want) < r and _rank(want) < _rank("cat"):
		want = step                               # never back before the cat
	return want

func _from_mission() -> String:
	if main.dog.carrying == main.lunch:
		return "away"
	var ms: StoryMission = main.mission
	if not ms.running:
		return ""
	match str(ms.cur().get("id", "")):
		"friend":
			return "cat"
		"lead":
			return "lead"
		"take":
			return "take"
		"away":
			return "away"
	return ""

## The player has started the mission's middle themselves (so the chain may jump past the hellos).
func _mission_moving() -> bool:
	return main.cat.mode in ["follow", "to_step", "call", "fussed"] or main.lady.plan == "fuss" \
		or main.dog.carrying == main.lunch or main.corner.in_room(main.dog.global_position)

func _line_for() -> String:
	# (brief 131) the moment a stranger cat bolts from a running dog, before it is won: "Slowly!"
	if step in ["out", "hello", "cat"] and main.cat.mode in ["puff", "flee", "away", "back"] and int(main.level("cat")) < 1:
		return "cat_away"
	match step:
		"cat":
			# coached in place: why it ran off, and the Sit when she is near enough
			if main.cat.mode in ["puff", "flee", "away"]:
				return "cat_away"
			var cp: Vector3 = main.cat.spot
			if Vector2(main.dog.global_position.x - cp.x, main.dog.global_position.z - cp.z).length() < StoryCat.NEAR_SIT:
				return "cat_sit"
			return "cat"
		"take":
			var p: Vector3 = main.dog.global_position
			if main.corner.in_room(p) or main.corner.on_sill(p):
				return "take_in"
			if main.corner.window_mode != "open":
				return "take_flap"
			# the climb, coached in place: the water butt, then her sill
			var b := CornerWorld.BUTT
			var flat := Vector2(p.x - b.x, p.z - b.z).length()
			if flat < 0.6 and p.y > 0.35:
				return "take_sill"
			var cr := CornerWorld.STAIR_CRATE
			if Vector2(p.x - cr.x, p.z - cr.z).length() < 0.45 and p.y > 0.2:
				return "take_crate"
			if flat < 2.6:
				return "take_butt"
			return "take"
		"out":
			var q: Vector3 = main.dog.global_position
			if q.x >= KITCHEN_X.x and q.x <= KITCHEN_X.y and q.z >= KITCHEN_Z.x and q.z <= KITCHEN_Z.y:
				return "out_door"                    # (brief 131) in her kitchen: the door first
			return "out"
		"ending":
			return "tut" if ending == "tut" else "got_away"
		"free":
			var m = main.in_mission()
			if m != null and str(m.say()) != "":
				return "m:" + str(m.say())      # another game under way (the ball, hide and seek): its line
			return "free_" + str(main.clock.part)
	return step

## Her own yard (the kennel, the lawn, her side path to the hole in the cat's wall): home ground.
static func in_own_yard(p: Vector3) -> bool:
	if p.x >= KITCHEN_X.x and p.x <= KITCHEN_X.y and p.z >= KITCHEN_Z.x and p.z <= KITCHEN_Z.y:
		return true                              # her kitchen (HOME: the TOWN lane's, round her basket)
	if p.x > CornerWorld.CAT_WALL_X.y and p.x < CornerWorld.EAST and p.z > -6.5 and p.z < CornerWorld.FRONT_WALL_Z:
		return true
	return p.x > CornerWorld.CAT_WALL_X.y and p.x < 6.5 and p.z > CornerWorld.NORTH and p.z <= -6.5

# ---------------------------------------------------------------- what the place tells it
## A hello (the dog's said_hello, or the corner's own paw in the rules).
func on_hello(n: Node) -> void:
	var who := StoryNeighbours.who_of(n)
	if who in NEIGHBOURS and not greeted.has(who):
		greeted[who] = true
		idle_t = 0.0
		_note("hello " + who)
		# (brief 131, the director: the dog's head hid the person's face) the DOG lane's two-shot for a
		# first hello, so her face and theirs are both in the picture
		if n is Node3D and main.cam != null and main.cam.has_method("frame_two"):
			main.cam.call("frame_two", main.dog, n, HELLO_TWO_S)
			two_shots += 1
		main.raise(who, "hello")
		main.save_now()

## The steal (the paw or Grab at her plate): the DOG lane's beat, if it has landed.
func on_steal(item: Node) -> void:
	took = true
	idle_t = 0.0
	var d: Dog = main.dog
	if d.has_method("steal_beat"):
		# the DOG lane's beat (the held picture, the snap, the gulp, its sound, the buzz) on ONE sausage
		# from her plate: the beat hides what it is given, and the rest of the string stays in her mouth
		# for the getaway (away unseen, or the "Tut tut")
		d.call("steal_beat", _bite_at(CornerWorld.PLATE + Vector3(0.05, 0.07, 0.04)))
	elif d.has_method("set_mood"):
		d.set_mood("proud", 1.0, 2.0)
	_note("steal")

var bite: Node3D = null
var bites := 0
func _bite_at(p: Vector3) -> Node3D:
	if bite != null and is_instance_valid(bite):
		bite.queue_free()
	bite = StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.028, Vector3.ZERO, Color(0.66, 0.33, 0.22), Vector3(2.8, 1.0, 1.0), 8, 4))
	bite.name = "Bite"
	bite.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	main.add_child(bite)
	bite.global_position = p
	bites += 1
	return bite

## Away unseen: the sausages eaten in her own yard.
func on_eaten() -> void:
	if ending == "":
		ending = "away"
		_note("away unseen")

var beat_lenses := 0
## SEEN: the "Tut tut" beat (the plan's part 4). Four seconds, funny, never a fail: her hands to
## her hips (CAST perform), the dog's ears flat (guilty), the two-shot (the DOG lane's camera),
## her tut (SOUND); controls back in four seconds or at a touch. Taken this evening: that is the
## ending (her friendship dips a little and a hello wins it back the same evening).
func on_caught() -> void:
	tuts += 1
	tut_t = TUT_S
	var d: Dog = main.dog
	var lady: Node = main.lady
	var body = lady.cast_body.body if lady.get("cast_body") != null and lady.cast_body.get("body") != null else null
	# (brief 131, the CAST lane's brief 128 contract) her tut is aimed AT the dog: she makes the dog hear her and
	# look guilty for 2.6 s, then ruffles it (pleased): the dog's mood is hers to call. Our own 4 s guilty only
	# when her tut cannot play (a later guilty of ours would push the dog's hopeful wag past her laugh).
	var played := false
	if body != null and body.has_method("perform"):
		played = bool(body.call("perform", "tut_tut", d))
		if played:
			performs += 1
	if not played and d.has_method("set_mood"):
		d.set_mood("guilty", 1.0, TUT_S)
	var cam = main.cam
	# (brief 139) the DOG lane's BEAT LENS by its one named call: her head, hands and hips and the dog's head in the
	# frame, 20 degrees toward the dog, while she performs (0 = as long as her tut lasts); the old two-shot if not
	if cam != null and cam.has_method("frame_beat") and bool(cam.call("frame_beat", lady, d, 0.0 if played else TUT_S)):
		two_shots += 1
		beat_lenses += 1
	elif cam != null and cam.has_method("frame_two"):
		cam.call("frame_two", lady, d, TUT_S)       # the lens out to their side: her face and the dog's both in the picture
		two_shots += 1
	if main.cat.has_method("look_away"):
		main.cat.call("look_away")
	if took and ending == "":
		ending = "tut"
	# won back the same evening: today's hello and pat count again
	var today: Dictionary = main.save_file.data["today"]
	today.erase("old_lady:hello")
	today.erase("old_lady:pat")
	_note("tut tut")

func _tut_tick(dt: float) -> void:
	if tut_t < 0.0:
		return
	tut_t -= dt
	if tut_t <= 0.0:
		tut_t = -1.0

## The controls are held: in the "Tut tut" beat, in the nap and the dream, in the stand-in wake.
func holds_controls() -> bool:
	return tut_t >= 0.0 or (nap_state != "" and nap_state != "open")

## Any touch, click or key: ends the tut beat at once (the dream takes its own touches).
func _input(ev: InputEvent) -> void:
	if tut_t >= 0.0 and _is_touch(ev):
		tut_t = -1.0

static func _is_touch(ev: InputEvent) -> bool:
	return (ev is InputEventScreenTouch and ev.pressed) or (ev is InputEventMouseButton and ev.pressed) \
		or (ev is InputEventKey and ev.pressed and not ev.echo)

# ---------------------------------------------------------------- home, the nap and the dream
func may_nap() -> bool:
	return nap_state == "" and step in ["home", "free"] and main.in_mission() == null and waking < 0.0

## The paw at her basket: she hops in and curls up; the picture closes like an eye; THE DREAM;
## she wakes at the next part of the day.
func nap() -> bool:
	if not may_nap():
		return false
	naps += 1
	nap_state = "curl"
	nap_t = 0.0
	_set_step("nap")
	var d: Dog = main.dog
	if d.global_position.distance_to(basket_at()) > 0.25:
		DogVerbs.hop_to(d, basket_at() + Vector3(0, 0.05, 0))
	if d.has_method("set_mood"):
		d.set_mood("sleepy", 1.0, 0.0)
	_note("nap")
	return true

func _nap_tick(dt: float) -> void:
	if nap_state == "":
		return
	nap_t += dt
	var d: Dog = main.dog
	match nap_state:
		"curl":
			if nap_t > 0.6 and not DogVerbs.hopping(d):
				d.heading = lerp_angle(d.heading, basket_yaw(), minf(1.0, dt * 4.0))
			if d.has_method("nap"):
				# the DOG lane's nap: curled asleep in it (lie 1, eyes shut) once she is in
				if nap_t > 0.6 and not DogVerbs.hopping(d) and not bool(d.get("napping")):
					d.call("nap")
			else:
				d.test_channels = {"lie": clampf((nap_t - 0.5) / 0.8, 0.0, 1.0), "blink": clampf((nap_t - 0.9) / 0.5, 0.0, 1.0)}
			main.ui.lids = 0.0
			if nap_t > 1.4:
				nap_state = "close"
				nap_t = 0.0
		"close":
			main.ui.lids = clampf(nap_t / 1.0, 0.0, 1.0)
			if nap_t > 1.05:
				nap_state = "dream"
				nap_t = 0.0
				_world_dream(true)                       # the WORLD lane's dream look (group world_look)
				dream = StoryDream.new()
				dream.detail = {"tut": ending == "tut", "away": ending == "away", "friends": greeted.keys(),
					"cat": int(main.level("cat")) >= 2}
				main.add_child(dream)
		"dream":
			main.ui.lids = 1.0
			if dream == null or not is_instance_valid(dream) or dream.done:
				if dream != null and is_instance_valid(dream):
					dream.queue_free()
				dream = null
				# she wakes at the next part of the day (the clock: a night's end is a new morning)
				main.clock.advance(0.0, "nap")
				d.global_position = basket_at() + Vector3(0, 0.05, 0)
				d.heading = basket_yaw()
				d.velocity = Vector3.ZERO
				if main.cam.has_method("snap"):
					main.cam.cam_yaw = d.heading
					main.cam.snap()
				nap_state = "open"
				nap_t = 0.0
				_world_dream(false)
		"open":
			main.ui.lids = 1.0 - clampf(nap_t / 1.0, 0.0, 1.0)
			if nap_t > 1.0:
				main.ui.lids = 0.0
				nap_state = ""
				d.test_channels = {}
				if d.has_method("set_mood"):
					d.set_mood("pleased", 0.5, 1.0)
				_wake()
				_set_step("free")

func dreaming() -> bool:
	return nap_state == "dream"

## The WORLD lane's look for the dream (`dream(on, fade_seconds)` on the group world_look): on as the lids
## close, off as she wakes into the next part of the day. Counted for the rules.
var world_dreams := 0
func _world_dream(on: bool) -> void:
	for n in get_tree().get_nodes_in_group("world_look"):
		if n.has_method("dream"):
			n.call("dream", on, 1.0)
			world_dreams += 1

# ---------------------------------------------------------------- the hint: paw prints in the world
func _target() -> Variant:
	var d: Vector3 = main.dog.global_position
	match step:
		"out":
			return GATE_OUT
		"hello":
			var best = null
			var bd := 1e9
			for n in get_tree().get_nodes_in_group("greetable"):
				var who := StoryNeighbours.who_of(n)
				if who in NEIGHBOURS and not greeted.has(who) and n is Node3D:
					var q: Vector3 = (n as Node3D).global_position
					if q.distance_to(d) < bd:
						bd = q.distance_to(d)
						best = q
			return best
		"cat":
			return Vector3(main.cat.spot.x - 1.3, 0.0, main.cat.spot.z + 0.3)
		"lead":
			return CornerWorld.STEP + Vector3(0, -0.13, 0.6)
		"take":
			if main.corner.in_room(d):
				return main.lunch.grab_point()
			if main.corner.window_mode == "open":
				return CornerWorld.BUTT + Vector3(0.55, -CornerWorld.BUTT.y, 0)
			return Vector3(CornerWorld.FLAP.get_center().x, 0.0, CornerWorld.COTTAGE.position.y - 0.6)
		"away":
			return Vector3(7.6, 0.0, -2.2)
		"home":
			return basket_at()
	return null

## Round a wall: out of her yard by its gate, into the old lady's garden by hers.
func _waypoint(from: Vector3, to: Vector3) -> Vector3:
	var in_k := func(p: Vector3) -> bool: return p.x >= KITCHEN_X.x and p.x <= KITCHEN_X.y and p.z >= KITCHEN_Z.x and p.z <= KITCHEN_Z.y
	if in_k.call(from) and not in_k.call(to):
		return KITCHEN_DOOR                      # out by the kitchen door first
	if not in_k.call(from) and in_k.call(to) and from.distance_to(KITCHEN_DOOR) > 0.8:
		return KITCHEN_DOOR
	if in_own_yard(from) and not in_own_yard(to):
		return GATE_OUT if from.z > -6.5 else to
	if not in_own_yard(from) and in_own_yard(to) and from.z > CornerWorld.FRONT_WALL_Z:
		return GATE_OUT
	var in_hers := func(p: Vector3) -> bool: return p.x < CornerWorld.CAT_WALL_X.x and p.z < CornerWorld.FRONT_WALL_Z
	if from.z > CornerWorld.FRONT_WALL_Z and in_hers.call(to):
		return HER_GATE
	if in_hers.call(from) and to.z > CornerWorld.FRONT_WALL_Z:
		return HER_GATE + Vector3(0, 0, -0.8)
	return to

## (brief 131) TRYING AT HER WINDOW: ten seconds near the butt without getting in, and paw prints glow up
## the staircase (the crate, the butt, the sill), the same soft pulse as the other prints.
const STAIR_AFTER := 10.0
var stair_t := 0.0
var stair: MeshInstance3D = null
var stairs := 0
func _stair_tick(dt: float) -> void:
	var p: Vector3 = main.dog.global_position
	var near: bool = step == "take" and main.corner.window_mode == "open" and not main.corner.in_room(p) and not main.corner.on_sill(p) \
		and Vector2(p.x - CornerWorld.BUTT.x, p.z - CornerWorld.BUTT.z).length() < 3.0
	stair_t = stair_t + dt if near else 0.0
	if stair_t > STAIR_AFTER and stair == null:
		stairs += 1
		var pts := [CornerWorld.STAIR_FOOT + Vector3(0.0, 0.015, 0.0), CornerWorld.STAIR_CRATE + Vector3(0.0, CornerWorld.STAIR_CRATE_S.y + 0.012, 0.0),
			CornerWorld.BUTT + Vector3(0.0, CornerWorld.BUTT_H + 0.025, 0.0), Vector3(2.12, CornerWorld.SILL_Y + 0.02, CornerWorld.BUTT.z)]
		stair = StreetGeo.baked(func(g: StreetGeo):
			var col := Color(1.0, 0.82, 0.38)
			for i in pts.size():
				var q: Vector3 = pts[i]
				var yaw := -PI * 0.5                   # every print toward the window (west)
				var b := Basis(Vector3.UP, yaw)
				g.cyl(0.075, 0.006, q, col, -1.0, 10, "", Basis())
				for tx in [-0.065, -0.022, 0.022, 0.065]:
					var tz := 0.085 if absf(tx) < 0.04 else 0.065
					g.cyl(0.028, 0.006, q + b * Vector3(tx, 0, tz), col, -1.0, 8, "", Basis()))
		stair.name = "StairPrints"
		stair.material_override = hint_mat
		stair.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		main.add_child(stair)
		stair.global_position = Vector3.ZERO
	elif not near and stair != null:
		stair.queue_free()
		stair = null
	if stair != null:
		var ph := fposmod(stair_t, 3.0)
		hint_mat.albedo_color = Color(1, 1, 1, clampf(minf(ph / 0.6, (3.0 - ph) / 0.6), 0.25, 1.0) * 0.9)

func _hint_tick(dt: float) -> void:
	if holds_controls() or step in ["wake", "ending", "nap", "free"]:
		_hint_off()
		return
	if idle_t < HINT_AFTER:
		if hint_on:
			_hint_off()
		return
	var tg = _target()
	if tg == null:
		_hint_off()
		return
	hint_t += dt
	if not hint_on or fposmod(hint_t, 6.0) < dt:
		_hint_build(_waypoint(main.dog.global_position, tg))
	# a soft pulse: in, hold, out, every six seconds
	var ph := fposmod(hint_t, 6.0)
	var a := clampf(minf(ph / 0.8, (4.0 - ph) / 0.8), 0.0, 1.0) * 0.85
	hint_mat.albedo_color = Color(1, 1, 1, a)

func _hint_build(to: Vector3) -> void:
	var d: Vector3 = main.dog.global_position
	var dir := Vector3(to.x - d.x, 0, to.z - d.z)
	var far := dir.length()
	if far < 0.6:
		_hint_off()
		return
	dir = dir / far
	var side := Vector3(-dir.z, 0, dir.x)
	var yaw := atan2(dir.x, dir.z)
	var pts: Array = []
	var k := 0
	var s := 0.9
	while s < minf(far, 4.4) and k < 6:
		var p := d + dir * s + side * (0.1 if k % 2 == 0 else -0.1)
		p.y = main.corner.ground_y(p.x, p.z) + 0.015
		pts.append(p)
		s += 0.6
		k += 1
	if pts.is_empty():
		_hint_off()                 # (brief 139) 0.6 to 0.9 m from the way: no print to draw (it built an empty mesh)
		return
	if hint != null:
		hint.queue_free()
	hint = StreetGeo.baked(func(g: StreetGeo):
		var col := Color(1.0, 0.82, 0.38)
		for p in pts:
			var b := Basis(Vector3.UP, yaw)
			g.cyl(0.075, 0.006, p, col, -1.0, 10, "", Basis())
			for tx in [-0.065, -0.022, 0.022, 0.065]:
				var tz := 0.085 if absf(tx) < 0.04 else 0.065
				g.cyl(0.028, 0.006, p + b * Vector3(tx, 0, tz), col, -1.0, 8, "", Basis()))
	hint.name = "HintPrints"
	hint.material_override = hint_mat
	hint.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	main.add_child(hint)
	hint.global_position = Vector3.ZERO
	if not hint_on:
		hints += 1
		hint_t = 0.0
	hint_on = true

func _hint_off() -> void:
	if hint != null:
		hint.queue_free()
		hint = null
	hint_on = false
	hint_t = 0.0

# ---------------------------------------------------------------- remembered
func save_state() -> Dictionary:
	var d: Vector3 = main.dog.global_position
	var st := step
	if st in ["wake", "nap"]:
		st = "free" if st == "nap" else "out"
	if st == "ending":
		st = "home"
	return {"step": st, "greeted": greeted.keys(), "ending": ending, "took": took, "chain_day": chain_day,
		"dog": [snappedf(d.x, 0.01), snappedf(d.y, 0.01), snappedf(d.z, 0.01), snappedf(main.dog.heading, 0.01)]}

func load_state(s: Dictionary) -> void:
	var st := str(s.get("step", "out"))
	step = st if ORDER.has(st) else "out"
	greeted = {}
	for w in s.get("greeted", []):
		greeted[str(w)] = true
	ending = str(s.get("ending", ""))
	took = bool(s.get("took", false))
	chain_day = int(s.get("chain_day", 1))
	var dp = s.get("dog", [])
	if dp is Array and dp.size() == 4:
		main.dog.global_position = Vector3(float(dp[0]), float(dp[1]) + 0.05, float(dp[2]))
		main.dog.heading = float(dp[3])
		main.dog.rotation.y = main.dog.heading
	line_id = ""

func _note(s: String) -> void:
	events.append("%.1f %s" % [float(main.game_t), s])
	if events.size() > 30:
		events.pop_front()

func snapshot() -> Dictionary:
	return {"step": step, "line": StoryWords.goal(line_id), "line_id": line_id, "greeted": greeted.keys(), "ending": ending,
		"took": took, "bites": bites, "two_shots": two_shots, "performs": performs, "stairs": stairs, "world_dreams": world_dreams, "tut": tut_t, "tuts": tuts, "nap": nap_state, "naps": naps, "waking": waking, "hint": hint_on, "hints": hints,
		"idle": snappedf(idle_t, 0.1), "lines": lines_seen.slice(maxi(0, lines_seen.size() - 14)), "events": events.slice(maxi(0, events.size() - 12)),
		"dream": dream.snapshot() if dream != null and is_instance_valid(dream) else {}}
