class_name StoryCastAdapter
extends RefCounted
## THE ONE PLACE the story drives the CAST lane's cat (`res://cast/cat_body.gd`,
## CastCat, "CAT READY" 4a790ccbe). The story's cat (`story_cat.gd`) keeps its
## brain: its modes, where it is (the node `cat`), which way it faces. This file
## turns those into the cast cat's poses, moods, acts and channels, by the
## contract at the top of NOTES-cast.md. What the contract lacks is written in
## NOTES-story.md under "Asked of the CAST lane".
## Switch: StoryCat.USE_CAST (false wears the story's own cat of shapes).

const COAT := 1                  # black and white, yellow eyes: the cat the corner already had
const SCALE := 1.3               # worn a little bigger than the cast's true size, so it reads from where the dog starts (6 m on a phone)
var body: Node3D                 # the CastCat
var last_mode := ""
var last_calls := 0
var pounced := false
var rubbed := false

func wear(holder: Node3D) -> Node3D:
	var script := load("res://cast/cat_body.gd")
	if script == null:
		return null
	body = script.new(COAT)
	body.name = "CastCat"
	body.scale = Vector3.ONE * SCALE
	holder.add_child(body)
	# the shadow as a soft blob (12 triangles): the real one is the whole cat again (2,826)
	if body.has_method("set_shadow"):
		body.set_shadow("blob")
	return body

## Every frame, after the story's cat has decided (sc: StoryCat).
func drive(sc: Node, _dt: float) -> void:
	if body == null:
		return
	# the story's cat is the one that is greeted (story_cat.on_dog_hello); the body it wears is not
	if body.is_in_group("greetable"):
		body.remove_from_group("greetable")
	var mode: String = sc.mode
	var t: float = sc.t
	var dog: Node3D = sc.dog
	var dog_head: Vector3 = dog.global_position + Vector3(0, 0.5, 0)
	if mode != last_mode:
		_enter(sc, mode)
		last_mode = mode
	var ch := {}
	match mode:
		"wall":
			if float(sc.chatter_t) > 0.0:
				body.set_pose("crouch")
				ch = {"look": sc.watch_at, "tail_lash": 0.6, "mouth": absf(sin(t * 18.0)) * 0.35, "whisker": 1.0, "pupil": 1.0, "ear_l": 1.0, "ear_r": 1.0}
			else:
				body.set_pose("loaf")
				if float(sc.blink_t) > 0.0:
					# the slow blink down at her (a hello to a stranger)
					ch = {"look": dog_head, "blink": clampf(sin(float(sc.blink_t) / 1.8 * PI) * 1.4, 0.0, 1.0), "ear_l": 1.0, "ear_r": 1.0}
				elif float(sc.watch_t) > 0.0:
					ch = {"look": sc.watch_at, "tail_flick": 0.8, "ear_l": 1.0, "ear_r": 1.0}
				elif sc.dog_dist(sc.p) < 6.0:
					ch = {"look": dog_head}
		"rub":
			if t < StoryCat.HELLO_T:
				ch = {"look": dog_head, "whisker": 1.0, "ear_l": 1.0, "ear_r": 1.0}
			elif not rubbed:
				rubbed = true
				body.act("rub")
		"call":
			if int(sc.counts["calls"]) != last_calls:
				last_calls = int(sc.counts["calls"])
				body.act("call")
		"fussed":
			if body.acting() == "":
				body.act("purr")
		"eat":
			if sc.fish != null and is_instance_valid(sc.fish):
				ch = {"look": sc.fish.pos()}
		"play":
			if t < 1.1:
				body.set_pose("crouch")
				ch = {"look": dog_head, "pupil": 1.0, "tail_flick": 1.0}
			elif not pounced:
				pounced = true
				body.act("pounce")
		"follow", "to_step":
			if mode == "follow" and float(sc.invite_t) > 0.0 and bool(sc.inviting_front):
				# the play invite: low at the front, rump up, tail lashing, round eyes on her
				body.set_pose("crouch")
				ch = {"look": dog_head, "pupil": 1.0, "tail_lash": 0.9, "ear_l": 1.0, "ear_r": 1.0}
			else:
				if body.acting() == "":
					body.set_pose("stand")
				ch = {"look": dog_head} if sc.dog_dist(sc.p) < 3.0 else {}
		"lean":
			ch = {"blink": 0.55, "look": dog_head + Vector3(0, 0.2, 0)}
		"nap":
			ch = {"blink": 1.0}
		"hs":
			# hide and seek: running to its spot, crouched there (tail flicking), sat waiting at its wall
			var hs = sc.story.hide
			if hs.state in ["cat_count"]:
				body.set_pose("loaf")
				ch = {"blink": 1.0}
			elif int(hs.path.size()) - 1 - int(hs.path_i) > 0 or hs.state == "cat_seek":
				body.set_pose("stand")
				ch = {"look": dog_head} if hs.state == "found" else {}
			elif hs.state == "between":
				body.set_pose("sit")
				ch = {"look": dog_head, "tail_flick": 0.6}
			else:
				body.set_pose("crouch")
				ch = {"tail_flick": 1.0, "ear_l": 1.0, "ear_r": 1.0, "pupil": 1.0}
	body.set_channels(ch)
	sc.bubble.position.y = 0.72 * SCALE

func _enter(sc: Node, mode: String) -> void:
	match mode:
		"wall", "back":
			body.set_mood("calm")
			body.set_pose("loaf")
		"puff":
			body.set_mood("cross")
			body.act("arch")
		"flee", "away":
			body.set_mood("scared")
			body.act("bolt")
		"hop":
			body.act("jump_up" if str(sc.next_mode) == "wall" else "jump_down")
		"rub":
			body.set_mood("friendly")
			body.set_pose("stand")
			rubbed = false
		"follow", "to_step":
			body.set_mood("friendly")
		"call":
			body.set_mood("friendly")
			body.set_pose("sit")
		"hs":
			body.set_mood("playful")
		"fussed":
			body.set_mood("friendly")
			body.set_pose("sit")
			body.act("purr")
		"eat":
			body.set_mood("friendly")
			body.set_pose("crouch")
		"play":
			body.set_mood("playful")
			pounced = false
		"lean":
			body.set_mood("friendly")
			body.set_pose("sit")
			body.act("purr")
		"nap":
			body.stop_act()                  # the purr of the lean ends as it falls asleep
			body.set_mood("sleepy")
			body.set_pose("curl")            # curled up asleep (CAST shift 3; the loaf read as sitting up)
		"wake":
			body.stop_act()
			body.set_mood("friendly")
			body.set_pose("stand")
		_:
			body.set_mood("calm")
