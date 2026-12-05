class_name StoryLadyBody
extends RefCounted
## THE ONE PLACE the story drives the CAST lane's old lady (CastResidents.make
## ("old_lady"), "OLD LADY READY" 1677f65cf). The story's old lady (story_lady.gd,
## on the street's person) keeps her brain: her plans, where she is, which way she
## faces, what she sees and says, her hello answers. This file hides the street
## figure and turns her plan into the cast body's pose, mood, gestures and
## friendship look. What the cast body cannot do yet is listed in NOTES-story.md
## under "Asked of the CAST lane" (knitting, a seated pat).
## Switch: StoryLady.USE_CAST (false wears the street figure with StoryFace).

const SEAT_CHAIR := 0.46          # her kitchen chair (CornerWorld.CHAIR_SEAT)
const SEAT_BENCH := 0.45          # her front bench
var body: Node3D = null           # the CastPerson
var last_plan := ""
var last_greet := ""
var bite_cycle := -1
var sip_cycle := -1
var laughed := false

func wear(lady: Node3D) -> Node3D:
	var script := load("res://cast/residents.gd")
	if script == null:
		return null
	body = script.make("old_lady")
	body.name = "CastLady"
	body.set("greetable", false)          # the story's old lady is the one greeted (story_lady.on_dog_hello)
	body.set("hello_enabled", false)      # her answers are the story's (a biscuit trick, a give, the tut)
	body.set("wants_items", false)        # the story's own hand held out (hand_out)
	body.set("down_to_her", false)        # she bends when the story says (the pat), never by herself at her table
	lady.add_child(body)
	if body.has_method("set_shadow"):
		body.set_shadow("blob")           # 12 triangles; the real one would be her whole figure again (2,872)
	_far_body(script)
	return body

## (5 Dec, budget: the lawn view of her cottage front read 61,515 with her at her table indoors)
## Past FAR_M from the lens she is the CAST lane's cheap build (spec "lod": 1, about 880
## triangles, posed every third frame), past FAR_END not drawn at all (she is behind her own
## walls from the street). By the engine's visibility ranges; the cheap one is a child of the
## full one and copies its pose, seat, mood and friendship look each frame.
const FAR_M := 6.5
const FAR_END := 13.0
var far: Node3D = null
func _far_body(script) -> void:
	var spec: Dictionary = (script.ROLES["old_lady"]["spec"] as Dictionary).duplicate()
	spec["lod"] = 1
	far = CastPerson.new(spec)
	far.role = "old_lady"
	far.set("greetable", false)
	far.set("hello_enabled", false)
	far.set("wants_items", false)
	far.set("down_to_her", false)
	far.set("react_near", false)
	far.make()
	far.name = "CastLadyFar"
	body.add_child(far)
	far.set_far(true)
	for n in body.find_children("*", "GeometryInstance3D", false, false):
		(n as GeometryInstance3D).visibility_range_end = FAR_M
	for n in far.find_children("*", "GeometryInstance3D", true, false):
		(n as GeometryInstance3D).visibility_range_begin = FAR_M
		(n as GeometryInstance3D).visibility_range_end = FAR_END

func _mirror() -> void:
	if far == null:
		return
	far.set_pose(body.pose_name)
	far.set_gait(body.gait)
	far.set_channels(body.ch)
	far.set_mood(body.mood)
	far.set_friend(body.friend)
	if far.has_method("set_knitting"):
		far.call("set_knitting", bool(body.get("knitting")))

## Every frame, after the story's old lady has decided (sl: StoryLady).
func drive(sl: Node, _dt: float) -> void:
	if body == null:
		return
	if sl.model != null and sl.model.visible:
		sl.model.visible = false            # the street figure (and its shadow proxy) stays posed, unseen: the rules read it
	var dog: Node3D = sl.dog
	var plan: String = sl.plan
	var sit := float(sl.sit_w) > 0.5 or plan in ["table", "pat_sill", "bench"]
	body.set_pose("sit" if sit else "stand")
	# her legs walk only when her plan walks (sliding back onto her seat is not a step)
	body.set_gait("auto" if plan in ["to_door", "back", "out", "in", "rise"] else "stand")
	# sat back on her seat as the street figure was (its hips 0.12 m behind her feet)
	body.position = Vector3(0, 0, 0.1 * float(sl.sit_w))
	var ch := {"seat": SEAT_BENCH if plan == "bench" else SEAT_CHAIR}
	body.set_channels(ch)
	# (brief 139) her step is not changed while she performs a beat: a step up makes the CAST lane's friend
	# markers play her signature (a laugh) at once, over her "Tut tut" (and the beat lens ended with it)
	if str(body.get("performing")) == "":
		body.set_friend(int(sl.level()))
	# her face: surprised while she says something surprised, else kind
	var txt: String = sl.bubble.text if sl.bubble.visible else ""
	body.set_mood("surprised" if (txt != "" and StoryFace.surprised(txt) and not txt.begins_with("Ha")) else "kind")
	var head := dog.global_position + Vector3(0, 0.55, 0)
	if dog.get("body") != null and dog.body.get("head") != null:
		head = (dog.body.head as Node3D).global_position
	var mouth := head
	if dog.get("body") != null and dog.body.get("mouth") != null:
		mouth = (dog.body.mouth as Node3D).global_position
	# knitting on her bench (CAST shift 3: the hands low in her lap, the needles shown) whenever she is
	# not busy with the dog
	if body.has_method("set_knitting"):
		body.call("set_knitting", plan == "bench" and float(sl.greet_left) <= 0.0 and float(sl.hand_out) < 0.3 and int(sl.trick_i) < 0)
	_mirror()
	var entered := plan != last_plan
	last_plan = plan
	# (brief 139) while the CAST lane's body performs a beat (her "Tut tut" at the dog) nothing of ours replaces
	# its act: her hand out for the sausages in the dog's mouth did, the next frame, and the beat (and the DOG
	# lane's beat lens with it) ended in 0.2 s
	if str(body.get("performing")) != "":
		return
	var greet: String = sl.greet_as if float(sl.greet_left) > 0.0 else ""
	var new_greet := greet != last_greet
	last_greet = greet
	# the hello's gestures first (they are what the player asked for)
	if greet != "":
		if new_greet or body.acting() == "":
			match greet:
				"pat":
					body.act("pat", 2.2, head + Vector3(0, 0.08, 0))
				"chin":
					body.act("pat", 2.6, mouth + Vector3(0, -0.05, 0))
				"take":
					body.act("take", 1.8, mouth)
				"hold":
					body.act("give", 2.0, _biscuit_point(sl, head))
		elif greet == "hold":
			# held up as long as she asks: the act's own ramp is a share of its length, so it is
			# kept at its middle (full reach) rather than made long
			body.act_at = _biscuit_point(sl, head)
			body.act_t = minf(body.act_t, body.act_len * 0.5)
		return
	if new_greet and body.acting() in ["pat", "give", "take"]:
		body.stop_act()
	if float(sl.hand_out) > 0.4 and dog.carrying != null:
		# the GIVE tell: her hand out, palm up, for what is in the dog's mouth
		if body.acting() != "take":
			body.act("take", 0.8, mouth)
		else:
			body.act_at = mouth
			body.act_t = minf(body.act_t, body.act_len * 0.5)
		return
	match plan:
		"table":
			var c := fposmod(float(sl.table_t), StoryLady.TABLE_CYCLE)
			var cyc := int(float(sl.table_t) / StoryLady.TABLE_CYCLE)
			if c > 3.0 and c < 3.2 and bite_cycle != cyc:
				bite_cycle = cyc
				body.act("eat", 1.6)
			elif c > 5.8 and c < 6.0 and sip_cycle != cyc:
				sip_cycle = cyc
				body.act("sip", 1.8)
		"shoo":
			if entered:
				body.act("shoo", 1.6)
		"tut":
			# (brief 139) not over the CAST lane's own tut (the evening's perform("tut_tut", dog)): ours replaced its
			# act the next frame, which ended her performance and with it the DOG lane's beat lens in 0.2 s
			if entered and str(body.get("performing")) == "":
				body.act("tut", 1.8)
		"hear":
			if entered:
				body.act("startle", 1.0)
		"fuss":
			# bent over to the cat on her step, patting
			if body.acting() == "":
				var cat: Node3D = sl.story.cat
				body.act("pat", 3.0, cat.global_position + Vector3(0, 0.35, 0))
		"empty":
			if entered:
				laughed = false
				body.act("cheeks", 2.4)
			elif float(sl.pt) > 2.6 and not laughed:
				laughed = true
				body.act("laugh", 2.2)
		_:
			if entered and body.acting() in ["pat", "eat", "sip", "give", "take"]:
				body.stop_act()

## Where the biscuit is held for her trick: low over the dog's nose for Sit, at her
## own ear for Speak, high over her head for Up.
func _biscuit_point(sl: Node, head: Vector3) -> Vector3:
	var hold := "low"
	if int(sl.trick_i) >= 0:
		hold = str(StoryData.TRICKS[int(sl.trick_i)]["hold"])
	var me: Vector3 = (sl as Node3D).global_position
	var f: Vector3 = sl.facing()
	match hold:
		"ear":
			return me + f * 0.25 + Vector3(0, 1.15 if float(sl.sit_w) > 0.5 else 1.5, 0)
		"high":
			return me + f * 0.3 + Vector3(0, 1.55 if float(sl.sit_w) > 0.5 else 1.95, 0)
	return head.lerp(me + Vector3(0, 0.6, 0), 0.4) + Vector3(0, 0.15, 0)

## The biscuit in her hand (the story's own little biscuit follows it).
func hand_point() -> Vector3:
	if body == null or not body.has_method("bone_global"):
		return Vector3.INF
	return body.global_transform * (body.call("bone_global", "held_r") as Transform3D).origin
