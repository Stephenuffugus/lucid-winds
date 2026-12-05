class_name StoryLady
extends StreetPerson
## THE OLD LADY (STORY lane), a resident on the street's person (StreetPerson,
## unchanged: its sitting, walking, words and the pat for a sitting dog).
## She sits at her table by the open side window eating her lunch, facing the
## window. Her plan, step by step (my own small machine on top of the person):
##   table  eating; a dog on the sill or in her room: she shoos it off, kindly
##          (a friend: she pats it instead; the plate still stays with her)
##   hear   the cat calls from her step: "Hello, puss?"
##   rise, to_door, fuss   out to the door, fusses over the cat (the window of time)
##   back   in again; a dog seen with her lunch, or in her room: "Tut tut"
##   empty  an empty plate: hands on hips, "Well I never", then she laughs
## She never chases, never frightens: the worst is "Tut tut" and a shoo.

var story: Node                   # StoryMain
var corner: CornerWorld
var plan := "table"
var pt := 0.0                     # seconds in this plan
var walk_pts: Array = []
var fuss_for := 24.0
var shoo_cd := 0.0
var wave_cd := 0.0
var pat_sill_cd := 0.0
var away_t := 0.0                 # how long she was out of her room (the window of time, measured)
var last_window := 0.0
var lines := {"shoo": 0, "pat_sill": 0, "hear": 0, "fuss": 0, "tut": 0, "never": 0, "laugh": 0, "thanks": 0, "there": 0}

const CHAIR_STAND := Vector3(-0.8, 0.0, -5.75)    # beside her chair, toward the door
const USE_CAST := true            # wear the CAST lane's old lady (lady_body.gd); false: the street figure with StoryFace
var cast_body: StoryLadyBody = null

func _ready() -> void:
	super()
	state = "sit"
	rest_state = "sit"
	_sit_down()
	add_to_group("greetable")
	if USE_CAST:
		cast_body = StoryLadyBody.new()
		if cast_body.wear(self) == null:
			cast_body = null
		else:
			bubble.position.y = 1.9          # over her own head (1.56 m), not the street figure's

func _process(dt: float) -> void:
	if cast_body != null and dog != null:
		cast_body.drive(self, dt)

## Her clothes: a lilac cardigan, a grey bun, a long skirt, a pinny.
func _extras(g: StreetGeo) -> void:
	g.sphere(0.075, Vector3(0, 1.69, 0.08), Color(0.82, 0.82, 0.84), Vector3(1.0, 0.9, 1.0), 8, 4)
	g.sphere(0.128, Vector3(0, 1.68, 0.02), Color(0.85, 0.85, 0.87), Vector3(1.0, 0.72, 1.0), 10, 5)
	g.box(Vector3(0.3, 0.5, 0.03), Vector3(0, 1.0, -0.15), Color(0.95, 0.92, 0.86))
	g.cyl(0.24, 0.5, Vector3(0, 0.72, 0), trousers, 0.2, 10)
	for sx in [-0.04, 0.04]:
		g.cyl(0.026, 0.006, Vector3(sx, 1.63, -0.12), Color(0.6, 0.55, 0.45), -1.0, 8, "build", Basis(Vector3.RIGHT, PI * 0.5))

## Every word she says passes through the story's one table (StoryWords.SAY).
func say(text: String, dur := 1.5) -> void:
	super(StoryWords.t(text), dur)

## (brief 131) In the evening (HOME) her big beats are the CAST lane's own, on her CAST body: `perform`
## plays the act, its words in its bubble (CastWords, the one table) and her sound. True if it played;
## then she says nothing of her own (one bubble, never two). The corner on its own keeps her old lines.
var performs := {}
func cast_perform(what: String) -> bool:
	if story == null or story.get("evening") == null:
		return false
	var b = cast_body.body if cast_body != null and cast_body.get("body") != null else null
	if b != null and b.has_method("perform") and bool(b.call("perform", what)):
		performs[what] = int(performs.get(what, 0)) + 1
		return true
	return false

func level() -> int:
	return story.level("old_lady")

func in_room() -> bool:
	return corner.in_room(global_position)

## My own sight (her eyes): what is in front of her (wide), a little all round
## very near, through glass but not walls.
func sees(q: Vector3) -> bool:
	var e := global_position + Vector3(0, EYE_H - sit_w * 0.35, 0)
	var to := q - e
	var d := to.length()
	if d > 11.0:
		return false
	var flat := Vector3(to.x, 0, to.z)
	if d > 1.6 and flat.length() > 0.01 and rad_to_deg(facing().angle_to(flat.normalized())) > 70.0:
		return false
	var end := q - to.normalized() * minf(0.3, d * 0.5)
	var rq := PhysicsRayQueryParameters3D.create(e, end, Mk.L_WORLD, [dog.get_rid()])
	return get_world_3d().direct_space_state.intersect_ray(rq).is_empty()

## At her table she eats, sips and looks DOWN at her plate most of the time; now
## and then she sits up and looks out of her window (LOOK_S of every TABLE_CYCLE
## seconds). Only then does she see her garden: a player learns to move when she
## looks down. Away from her table she sees as anyone does (sees()).
const TABLE_CYCLE := 9.0
const LOOK_S := 2.6
var table_t := 0.0
func looking_out() -> bool:
	return plan == "table" and fposmod(table_t, TABLE_CYCLE) < LOOK_S

## Does she see a thing happen at p (the small things, mischief in her garden)?
func watching(q: Vector3) -> bool:
	if plan == "table":
		return looking_out() and sees(q)
	if plan in ["fuss", "to_door", "back", "empty", "tut", "bench"]:
		return sees(q)
	return false

## The town's kit asks every person "can you see this?" when the dog does a small
## thing: she sees it only if she is watching (looking out from her table, or out
## at her door), and answers from where she is: she never gets up for it.
func can_see(p: Vector3, _cone := true) -> bool:
	return watching(p)

var window_lines := 0
func react(mood: String, _at: Vector3, _first: bool) -> void:
	window_lines += 1
	match mood:
		"laugh":
			say("Ha ha, you", 1.4)
			street.sfx.play("laugh", -4.0)
		"oh":
			say("Oh!", 1.2)
		_:
			say("Tut tut", 1.4)
			lines["tut"] += 0

## The gate's bell: whatever she was doing at her table, she looks up and out now.
func look_now() -> void:
	if plan == "table":
		table_t = floorf(table_t / TABLE_CYCLE) * TABLE_CYCLE + TABLE_CYCLE + 0.05
		say("Hello?", 1.2)

func sees_the_dog() -> bool:
	return sees(dog.global_position + Vector3(0, 0.3, 0))

## Never runs after a dog.
func start_follow() -> void:
	pass

func set_plan(p: String) -> void:
	plan = p
	pt = 0.0

func _sit_down() -> void:
	global_position = CornerWorld.CHAIR
	yaw = -PI * 0.5
	base_pos = global_position
	base_yaw = yaw
	state = "sit"
	rest_state = "sit"
	path = PackedVector3Array()
	set_plan("table")

## The cat calls from her step.
func hear_cat() -> void:
	if plan == "table" and story.lunch_at_home():
		set_plan("hear")

func _physics_process(dt: float) -> void:
	if dog == null:
		return
	pt += dt
	shoo_cd = maxf(0.0, shoo_cd - dt)
	wave_cd = maxf(0.0, wave_cd - dt)
	pat_sill_cd = maxf(0.0, pat_sill_cd - dt)
	if not in_room():
		away_t += dt
	_hello_tick(dt)
	_grace_tick(dt)
	match plan:
		"table":
			_table(dt)
			super(dt)
			_pose_extra()            # her look out, her bite, her sip (they never showed: the plan returned first)
			_hello_pose(dt)
			rotation.y = yaw
			return
		"pat_sill":
			if state != "pat" or pt > 2.4:
				state = "sit"
				set_plan("table")
			super(dt)
			_hello_pose(dt)
			rotation.y = yaw
			return
		"bench":
			bench_t += dt
			if state != "sit" and state != "pat":
				state = "sit"
			# she turns to a dog she is busy with (a hello, a thing held out, a trick), then back to her lawn
			base_yaw = BENCH_YAW
			if greet_left > 0.0 or trick_i >= 0 or hand_out > 0.3:
				var to := dog.global_position - global_position
				var want := atan2(-to.x, -to.z)
				base_yaw = BENCH_YAW + clampf(wrapf(want - BENCH_YAW, -PI, PI), -1.2, 1.2)
			super(dt)
			_pose_extra()
			_hello_pose(dt)
			rotation.y = yaw
			return
	t += dt
	pat_cd = maxf(0.0, pat_cd - dt)
	bubble_t = maxf(0.0, bubble_t - dt)
	if bubble_t <= 0.0:
		bubble.visible = false
	var moving := false
	match plan:
		"out":
			moving = _walk(dt, 0.9)
			_door_by(global_position)
			if not moving:
				_sit_on_bench()
		"in":
			moving = _walk(dt, 0.9)
			_door_by(global_position)
			if not moving:
				story.world.open_door(false)
				_sit_down()
		"shoo":
			_turn_to(dog.global_position, dt)
			if pt > 0.9 and pt - dt <= 0.9:
				story.shoo_out()
			if pt > 1.6:
				state = "sit"
				set_plan("table")
		"hear":
			_turn_to(CornerWorld.STEP, dt, 2.0)
			if pt > 0.8 and pt - dt <= 0.8:
				say("Hello, puss?", 1.6)
				lines["hear"] += 1
				street.sfx.play("oh", -4.0)
			if pt > 1.4:
				state = "rise"
				set_plan("rise")
		"rise":
			if pt > 0.7:
				walk_pts = [CHAIR_STAND, Vector3(-1.15, 0, -5.2), CornerWorld.DOOR_IN, CornerWorld.DOORWAY]
				away_t = 0.0
				set_plan("to_door")
		"to_door":
			moving = _walk(dt, 1.0)
			if global_position.z > CornerWorld.DOOR_IN.z - 0.4:
				story.world.open_door(true)
			if not moving:
				set_plan("fuss")
				yaw = PI
				lines["fuss"] += 1
				say("Hello, puss", 1.8)
		"fuss":
			yaw += clampf(wrapf(PI - yaw, -PI, PI), -dt * 3.0, dt * 3.0)
			if fposmod(pt, 6.0) > 3.0 and fposmod(pt - dt, 6.0) <= 3.0:
				say(["Who's a lovely puss", "There you are", "Aren't you soft"][int(pt / 6.0) % 3], 2.0)
			_watch_for_lunch()
			_maybe_pat_fussing()
			if pt > fuss_for + (6.0 if story.level("cat") >= 3 else 0.0):
				walk_pts = [CornerWorld.DOOR_IN, Vector3(-1.15, 0, -5.2), CHAIR_STAND, CornerWorld.CHAIR]
				set_plan("back")
		"back":
			moving = _walk(dt, 1.0)
			if global_position.z < CornerWorld.DOOR_IN.z + 0.2:
				story.world.open_door(false)
			if in_room():
				_watch_for_lunch()
				if plan != "back":
					pass
				elif _dog_in_her_room() and sees_the_dog() and not story.lunch_at_home():
					_tut()
			if plan == "back" and not moving:
				last_window = away_t
				if story.lunch_at_home():
					_sit_down()
				else:
					set_plan("empty")
					yaw = -PI * 0.5
					if not cast_perform("gasp"):
						say("Well I never", 2.4)
						street.sfx.play("oh")
					lines["never"] += 1
		"empty":
			if pt > 2.6 and pt - dt <= 2.6:
				if story.turn_id() == "small_plate" and story.big_plate_taken_turn3():
					say("Oh, you", 1.8)
					street.sfx.play("hm")
				elif not cast_perform("laugh"):
					say("Ha ha", 1.8)
					street.sfx.play("laugh")
				lines["laugh"] += 1
			if pt > 4.6:
				_sit_down()
		"tut":
			_turn_to(dog.global_position, dt)
			# (brief 139) in the evening the beat is the CAST lane's whole "Tut tut" (3.9 s) under the DOG lane's beat
			# lens: the dog is put out of her window when it ends, not at the old 1.8 s (she tutted at an empty room)
			if pt > (StoryEvening.TUT_S if story.get("evening") != null else 1.8):
				story.tut_done()
				if in_room() and global_position.distance_to(CornerWorld.CHAIR) > 0.3:
					walk_pts = [CHAIR_STAND, CornerWorld.CHAIR]
					set_plan("back")
				elif in_room():
					_sit_down()
				else:
					walk_pts = [CornerWorld.DOOR_IN, Vector3(-1.15, 0, -5.2), CHAIR_STAND, CornerWorld.CHAIR]
					set_plan("back")
	_animate(dt, moving)
	_pose_extra()
	_hello_pose(dt)
	rotation.y = yaw

## At the table: the dog up on her sill or in her room.
func _table(dt: float) -> void:
	table_t += dt
	if state != "sit" and state != "react" and state != "pat":
		state = "sit"
	if not _dog_in_her_room() and not corner.on_sill(dog.global_position):
		# a friend in her garden, seen from her chair when she looks out: a wave now and then
		if level() >= 3 and wave_cd <= 0.0 and dog.global_position.distance_to(global_position) < 9.0 and looking_out() and sees_the_dog():
			wave_cd = 25.0
			say("Hello, you", 1.6)
		return
	if story.lunch_at_home() and level() >= 2:
		if pat_sill_cd <= 0.0:
			pat_sill_cd = 8.0
			lines["pat_sill"] += 1
			say("Hello, you", 1.8)
			street.sfx.play("pat")
			DogVerbs.greet(dog, 2.5)
			if DogVerbs.sitting(dog):
				story.raise("old_lady", "pat")
			state = "pat"
			t = 0.0
			set_plan("pat_sill")
		return
	if shoo_cd > 0.0:
		return
	shoo_cd = 3.0
	lines["shoo"] += 1
	say("Shoo, shoo" if level() == 0 else "Off you get, you", 1.6)
	street.sfx.play("hey", -6.0)
	set_plan("shoo")

func _dog_in_her_room() -> bool:
	var d := dog.global_position
	return corner.in_room(d) or corner.on_sill(d)

## Out at the door: a dog seen with her lunch in its mouth.
func _watch_for_lunch() -> void:
	if story.dog_has_lunch() and sees_the_dog():
		if level() >= 2:
			# the book's give rule (6.2): a friend holds out her hand for it first
			if grace_t < 0.0:
				grace_t = GRACE_S
				say("Ah ah ah...", 1.6)
				_log("grace")
			return
		_tut()

## A friend saw: 3 s of a held-out hand (a hello, or the lunch dropped at her feet, gives it back) then Tut tut.
const GRACE_S := 3.0
var grace_t := -1.0
func _grace_tick(dt: float) -> void:
	if grace_t < 0.0:
		return
	grace_t -= dt
	hand_out = 1.0
	if not story.dog_has_lunch():
		var lp: Vector3 = story.lunch.pos()
		if story.lunch.state == "dropped" and lp.distance_to(global_position) < 2.2:
			story.lunch_given_back()
			say(str(StoryData.GIVE_LINES["lunch"][0]), 2.2)
			street.sfx.play("laugh", -3.0)
			lines["laugh"] += 1
			_log("give_lunch")
		grace_t = -1.0
		return
	if grace_t < 0.0:
		if sees_the_dog():
			_tut()

func _tut() -> void:
	lines["tut"] += 1
	if story.get("evening") == null:
		say("Tut tut", 1.8)                       # in the evening the CAST lane's perform("tut_tut") says it (on_caught)
	street.sfx.play("tut")
	set_plan("tut")
	story.lady_saw_theft()

## A dog that sits by her at the door gets a pat (the person's own pat rule).
func _maybe_pat_fussing() -> void:
	if pat_cd > 0.0 or not DogVerbs.sitting(dog) or dog.carrying != null:
		return
	if dog.global_position.distance_to(global_position) > 1.9:
		return
	pat_cd = 12.0
	counts["pat"] += 1
	say("Good dog", 1.8)
	street.sfx.play("pat")
	DogVerbs.greet(dog, 3.0)
	street.on_pat(self)

func _walk(dt: float, spd: float) -> bool:
	while walk_pts.size() > 0:
		var q: Vector3 = walk_pts[0]
		if Vector2(q.x - global_position.x, q.z - global_position.z).length() < 0.08:
			walk_pts.pop_front()
			continue
		var d := Vector3(q.x - global_position.x, 0, q.z - global_position.z)
		var L := d.length()
		var step := minf(L, spd * dt)
		global_position = global_position + d / L * step
		global_position.y = world.ground_y(global_position.x, global_position.z)
		_turn_to(q, dt, 6.0)
		walk_ph += step * 3.2
		return true
	return false

## Her own poses on top of the person's: the fuss, the shoo, hands on hips.
func _pose_extra() -> void:
	match plan:
		"fuss":
			# bent well over, her hand down to the cat on the step
			model.rotation.x = -0.72
			arm_r.rotation.x = 0.3 + sin(t * 7.0) * 0.18
			arm_l.rotation.x = 0.15
			arm_l.rotation.z = -0.2
		"shoo":
			arm_r.rotation.x = 1.5 + sin(t * 10.0) * 0.35
			arm_r.rotation.z = 0.2
		"hear":
			arm_l.rotation.x = 0.3
		"empty":
			if pt < 2.6:
				arm_l.rotation.x = 0.35
				arm_r.rotation.x = 0.35
				arm_l.rotation.z = -0.75
				arm_r.rotation.z = 0.75
			else:
				# the laugh is in her SHOULDERS: bent a little, hands to her middle, shaking
				var sh := absf(sin(t * 15.0))
				arm_l.rotation.x = 0.75
				arm_r.rotation.x = 0.75
				arm_l.rotation.z = -0.25 - sh * 0.22
				arm_r.rotation.z = 0.25 + sh * 0.22
				model.rotation.x = -0.14 - sh * 0.05
				model.position.y += sh * 0.035
		"table":
			# eats, sips, mostly looks down at her plate; now and then sits up and looks out
			var c := fposmod(table_t, TABLE_CYCLE)
			var up := smoothstep(0.0, 0.35, c) * (1.0 - smoothstep(LOOK_S - 0.35, LOOK_S, c))
			model.rotation.x = lerpf(-0.2, 0.06, up)
			model.rotation.y = up * 0.3 * sin(table_t * 0.9)
			model.position.y += up * 0.04
			if c > 3.0 and c < 4.6:
				arm_r.rotation.x = 1.75 * sin((c - 3.0) / 1.6 * PI)      # a bite
			elif c > 5.8 and c < 7.6:
				arm_l.rotation.x = 1.9 * sin((c - 5.8) / 1.8 * PI)       # a sip of her tea
				arm_l.rotation.z = -0.15
		"tut":
			arm_r.rotation.x = 1.2
			arm_r.rotation.z = 0.0
			model.rotation.x = -0.15
		"bench":
			# knitting in her lap: both hands in, the needles going; now and then she looks up
			# hands together in her lap (inward is negative for the left arm, as her hands-to-cheeks)
			var k := sin(bench_t * 7.0)
			arm_l.rotation.x = 0.62 + k * 0.07
			arm_r.rotation.x = 0.62 - k * 0.07
			arm_l.rotation.z = -0.32
			arm_r.rotation.z = 0.32
			model.rotation.x += -0.12 if fposmod(bench_t, 8.0) > 2.0 else 0.0
		_:
			arm_r.rotation.z = 0.0
	if plan != "table":
		model.rotation.y = 0.0

func snapshot() -> Dictionary:
	var d := super()
	d["plan"] = plan
	d["lines"] = lines
	d["away_t"] = snappedf(away_t, 0.1)
	d["last_window"] = snappedf(last_window, 0.1)
	d["in_room"] = in_room()
	d["hello"] = {"n": hello_n, "answers": hello_log.slice(maxi(0, hello_log.size() - 12)), "trick": trick_name(),
		"biscuits": biscuits, "tricks": tricks_done, "hand_out": snappedf(hand_out, 0.01), "kind": hello_kind(),
		"bench_t": snappedf(bench_t, 0.1)}
	return d

# ---------------------------------------------------------------- THE HELLO (contract of 01:40 UTC 5 Dec)
## She is `greetable`: the dog's paw button (or the corner's own until the DOG lane's
## lands) calls on_dog_hello(dog). What it is worth: StoryData (one heart a day, never
## past friend on hellos alone, never a fall). The three things to do WITH her, each
## invited by a tell (StoryData.WITH["old_lady"]):
## 1 PAT: a hello, she bends, a hand comes down ("Hello, you"); a second soon after is a
##   scratch under the chin.
## 2 GIVE: carrying anything near her she holds out her hand, palm up; a hello hands it
##   over (her own things: thanks and a heart; her lunch: a laugh, no Tut tut, no fall).
## 3 TRICK: after the chin scratch (a friend: after any pat) a biscuit comes out of her
##   pinny and is held up: "Sit!", then "Speak!", then "Up!"; three a day from her tin.
## Out on her front bench (knitting) when her lunch is done for today: the one place a
## dog can be WITH her after the mission (the book's always-day round, 5 to 8).
const BENCH_SIT := Vector3(-4.2, 0.0, -3.52)
const BENCH_YAW := PI                         # facing south, over her lawn and the bird bath
const BENCH_WAY := [Vector3(-0.8, 0.0, -5.75), Vector3(-1.15, 0, -5.2), Vector3(-1.15, 0.0, -4.75), Vector3(-1.15, 0.0, -4.12),
	Vector3(-1.3, 0, -3.05), Vector3(-3.3, 0, -2.95), Vector3(-4.2, 0.0, -3.1), BENCH_SIT]
const BISCUITS := 3
var hello_t := -100.0
var hello_n := 0                 # hellos in a row (each within HELLO_AGAIN_S of the last)
var hellos := 0                  # every hello (the first line varies with it)
var hello_log: Array = []        # the answers, in order (rule tests)
var greet_k := 0.0               # 0..1 the hello pose
var greet_as := ""               # pat, chin, take, hold
var greet_left := 0.0
var hand_out := 0.0              # 0..1 her hand held out for the thing in the dog's mouth (the GIVE tell)
var give_item: Item = null
var give_wait := -1.0
var trick_i := -1                # StoryData.TRICKS index she is asking for; -1 none
var trick_t := 0.0
var trick_cd := 0.0
var trick_sat := false
var trick_air := false
var trick_wrong_cd := 0.0
var biscuits := BISCUITS
var tricks_done := 0
var biscuit: MeshInstance3D = null
var bench_t := 0.0
var biscuit_after := -1.0        # seconds until the biscuit comes out (after a chin scratch)

func greet_spot() -> Vector3:
	var f := facing()
	var reach := 1.2 if plan in ["table", "pat_sill"] else 0.75
	var q := global_position + f * reach
	q.y = global_position.y
	return q

func hello_kind() -> String:
	if dog != null and dog.carrying != null and is_instance_valid(dog.carrying):
		return "give"
	if trick_i >= 0:
		return "ask"
	return "pat"

func trick_name() -> String:
	return str(StoryData.TRICKS[trick_i]["id"]) if trick_i >= 0 else ""

## New "day" (the round comes round): her tin is full again.
func new_day() -> void:
	biscuits = BISCUITS
	trick_i = -1
	give_wait = -1.0
	give_item = null
	grace_t = -1.0
	greet_left = 0.0
	biscuit_after = -1.0
	if biscuit:
		biscuit.visible = false

func _log(a: String) -> void:
	hello_log.append(a)
	if hello_log.size() > 40:
		hello_log.pop_front()

func _greet(kind: String, seconds: float) -> void:
	greet_as = kind
	greet_left = seconds

func on_dog_hello(_d: Node) -> void:
	if plan in ["out", "in", "rise", "back", "to_door", "tut", "shoo", "hear"]:
		return                                   # on her way somewhere: she smiles, nothing more
	var now: float = story.game_t
	hello_n = hello_n + 1 if now - hello_t < StoryData.HELLO_AGAIN_S else 1
	hello_t = now
	hellos += 1
	story.two_shot(self, 3.0)                    # step 10: the lens to her side (her bench, her sill: the dog hid her)
	if dog.carrying != null and is_instance_valid(dog.carrying):
		_ask_give()
		return
	if trick_i >= 0:
		# asked again: she says it again, the biscuit right over the dog's nose
		say(str(StoryData.TRICKS[trick_i]["say"]) + " " + str(StoryData.TRICKS[trick_i]["say"]), 1.8)
		_greet("hold", 1.6)
		_log("again_" + trick_name())
		return
	if plan in ["table", "pat_sill"]:
		if not _dog_in_her_room() or level() < 1:
			return                               # a stranger on her sill is shooed (her table rule)
		state = "pat"
		t = 0.0
		set_plan("pat_sill")
	if hello_n >= 2:
		# the second hello: a scratch under the chin, then a biscuit comes out
		say(["Ooh, you like that", "Who's a soft one", "There, there"][hellos % 3], 2.0)
		_greet("chin", 2.6)
		DogVerbs.greet(dog, 3.0, _hand_point())
		street.sfx.play("pat", -3.0)
		_log("chin")
		if biscuits > 0 and level() >= 1 and trick_cd <= 0.0:
			biscuit_after = 2.2
		return
	say(["Hello, you", "Well, hello", "There's a good dog"][hellos % 3] if level() >= 1 else "Oh! Hello, you", 2.0)
	_greet("pat", 2.2)
	DogVerbs.greet(dog, 2.5, _hand_point())
	street.sfx.play("pat")
	counts["pat"] += 1
	_log("pat")
	story.raise("old_lady", "hello")
	if level() >= 2 and biscuits > 0 and trick_cd <= 0.0:
		biscuit_after = 2.4                       # a friend gets the biscuit after the first pat

func _hand_point() -> Vector3:
	return global_position + facing() * 0.45 + Vector3(0, 0.55 if sit_w > 0.5 else 0.75, 0)

## The GIVE: she takes the thing from the dog's mouth (the dog lane's give: she sits and
## offers it up; then the hand-over).
func _ask_give() -> void:
	give_item = dog.carrying
	var offered := false
	if dog.has_method("give"):
		offered = bool(dog.call("give", global_position, 2.2))
	give_wait = 0.9 if offered else 0.15
	_greet("take", 1.8)
	_log("give_ask")

func _take_now() -> void:
	story.two_shot(self, 2.5)
	give_wait = -1.0
	pat_cd = maxf(pat_cd, 10.0)                  # the give is its own answer: the town's "sit by her, a pat" waits
	var it := give_item
	give_item = null
	if it == null or not is_instance_valid(it) or dog.carrying != it:
		return
	var kind := str((it as StreetCarry).street_kind) if it is StreetCarry else ""
	if it == story.lunch:
		story.lunch_given_back()
		var ln: Array = StoryData.GIVE_LINES["lunch"]
		say(str(ln[0]) if level() >= 2 else str(ln[1]), 2.2)
		street.sfx.play("laugh", -3.0)
		lines["laugh"] += 1
		_log("give_lunch")
		return
	var own: bool = it == story.wool or story.lost.has(it)
	if not own:
		story.catching = true                    # the story's drop rules stay out of it: she answers
	if dog.has_method("hand_over"):
		dog.call("hand_over")
	else:
		dog.drop(true)
	story.catching = false
	if own:
		_log("give_" + kind)                     # her glove, hat, trowel, wool: the story's own thanks
		return
	var ln: Array = StoryData.GIVE_LINES.get(kind, StoryData.GIVE_LINES[""])
	say(str(ln[hellos % ln.size()]), 2.0)
	if kind == "slipper":
		lines["thanks"] += 1
		story.raise("old_lady", "slippers")
	if kind in ["carrot", "slipper", "treat"] and it is StoryCarry:
		(it as StoryCarry).take_away()           # into her basket / onto her foot / back in her tin
	_log("give_" + kind)

func _start_trick() -> void:
	trick_i = tricks_done % StoryData.TRICKS.size()
	trick_t = 0.0
	trick_sat = DogVerbs.sitting(dog)
	trick_air = false
	story.two_shot(self, 3.0)
	pat_cd = maxf(pat_cd, 10.0)                  # the town's "sit by her for a pat" waits: this sit is for the biscuit
	say(str(StoryData.TRICKS[trick_i]["say"]), 2.4)
	_greet("hold", 60.0)
	_log("ask_" + trick_name())
	if biscuit == null:
		biscuit = StreetGeo.baked(func(g: StreetGeo):
			g.cyl(0.035, 0.012, Vector3.ZERO, Color(0.86, 0.66, 0.38), -1.0, 10, "build", Basis(Vector3.RIGHT, PI * 0.5)))
		biscuit.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(biscuit)
	biscuit.visible = true

func _end_trick(ok: bool) -> void:
	var name := trick_name()
	trick_i = -1
	trick_cd = 6.0
	greet_left = 0.0
	if biscuit:
		biscuit.visible = false
	pat_cd = maxf(pat_cd, 8.0)
	if ok:
		biscuits -= 1
		tricks_done += 1
		say(["Good dog!", "Clever thing!", "Well I never!"][(tricks_done - 1) % 3], 2.0)
		street.sfx.play("pat")
		DogVerbs.eat(dog)
		story.raise("old_lady", "trick")
		_log("biscuit_" + name)
		if biscuits > 0:
			trick_cd = 0.0
			biscuit_after = 2.5                  # the next one straight out: Sit, Speak, Up is one little game

## The dog's bark, told by the story (for "Speak!").
func on_dog_bark(soft: bool) -> void:
	if trick_i < 0 or trick_t < 0.4:
		return
	if trick_name() == "speak":
		_end_trick(true)
	else:
		_wrong("bark")

func _wrong(what: String) -> void:
	if trick_wrong_cd > 0.0:
		return
	trick_wrong_cd = 2.0
	say("Ha ha, no. " + str(StoryData.TRICKS[trick_i]["say"]), 1.8)
	street.sfx.play("laugh", -6.0)
	_log("wrong_" + what)

func _hello_tick(dt: float) -> void:
	trick_cd = maxf(0.0, trick_cd - dt)
	trick_wrong_cd = maxf(0.0, trick_wrong_cd - dt)
	greet_left = maxf(0.0, greet_left - dt)
	# the GIVE tell: the dog near her with something in its mouth: her hand comes out, palm up
	var near := dog.global_position.distance_to(global_position) < 2.6 and not (plan in ["out", "in", "rise", "to_door", "back"])
	var carrying: bool = dog.carrying != null and is_instance_valid(dog.carrying) and dog.carrying != story.lunch
	if dog.carrying == story.lunch and level() >= 2:
		carrying = true                          # a friend holds out her hand for her own lunch (the book's give rule)
	hand_out = move_toward(hand_out, 1.0 if (near and carrying) else 0.0, dt * 3.0)
	if give_wait >= 0.0:
		give_wait -= dt
		if give_wait < 0.0:
			_take_now()
	if biscuit_after >= 0.0:
		biscuit_after -= dt
		if biscuit_after < 0.0 and trick_i < 0 and biscuits > 0:
			_start_trick()
	if trick_i < 0:
		return
	trick_t += dt
	var d := dog.global_position.distance_to(global_position)
	if d > 4.5:
		say("Oh. Never mind", 1.4)
		_log("gone_" + trick_name())
		_end_trick(false)
		return
	if trick_t > 16.0:
		# nobody does it: she eats it herself
		say("I'll have it then", 2.0)
		biscuits -= 1
		_log("ate_" + trick_name())
		_end_trick(false)
		return
	var sat_now := DogVerbs.sitting(dog)
	var air_now: bool = not dog.is_on_floor() and float(dog.velocity.y) > 0.3 and not DogVerbs.hopping(dog)
	match trick_name():
		"sit":
			if sat_now and trick_t > 0.3:
				_end_trick(true)
			elif air_now and not trick_air:
				_wrong("jump")
		"speak":
			if sat_now and not trick_sat:
				_wrong("sit")
			elif air_now and not trick_air:
				_wrong("jump")
		"up":
			if air_now:
				_end_trick(true)
			elif sat_now and not trick_sat:
				_wrong("sit")
	if trick_i >= 0:
		trick_sat = sat_now
		trick_air = air_now

## The hello's pose on top of the plan's: a hand down to pat, a scratch under the chin,
## a hand out palm up for a thing, a biscuit held up (low for Sit, at her ear for
## Speak, high for Up).
func _hello_pose(dt: float) -> void:
	var want := 1.0 if greet_left > 0.0 else 0.0
	greet_k = move_toward(greet_k, want, dt * 4.0)
	var k := greet_k
	var h := hand_out * (1.0 - k)
	if h > 0.01:
		arm_r.rotation.x = lerpf(arm_r.rotation.x, 1.25, h)
		arm_r.rotation.z = lerpf(arm_r.rotation.z, -0.15, h)
	if k <= 0.01:
		if biscuit:
			biscuit.visible = false
		return
	match greet_as:
		"pat":
			# bent toward the dog, her right hand forward and down on its head, patting
			model.rotation.x = lerpf(model.rotation.x, -0.5 if sit_w < 0.5 else -0.42, k)
			arm_r.rotation.x = lerpf(arm_r.rotation.x, 1.05 + sin(t * 9.0) * 0.22, k)
			arm_r.rotation.z = lerpf(arm_r.rotation.z, 0.05, k)
		"chin":
			model.rotation.x = lerpf(model.rotation.x, -0.4 if sit_w < 0.5 else -0.28, k)
			arm_r.rotation.x = lerpf(arm_r.rotation.x, 1.15, k)
			arm_r.rotation.z = lerpf(arm_r.rotation.z, sin(t * 14.0) * 0.18, k)
		"take":
			model.rotation.x = lerpf(model.rotation.x, -0.35, k)
			arm_r.rotation.x = lerpf(arm_r.rotation.x, 1.1, k)
			arm_l.rotation.x = lerpf(arm_l.rotation.x, 1.1, k)
		"hold":
			var lift := 1.25
			if trick_i >= 0:
				match str(StoryData.TRICKS[trick_i]["hold"]):
					"ear": lift = 2.3
					"high": lift = 2.9
			arm_r.rotation.x = lerpf(arm_r.rotation.x, lift, k)
			arm_r.rotation.z = lerpf(arm_r.rotation.z, 0.0, k)
			if biscuit and trick_i >= 0:
				biscuit.visible = true
				biscuit.global_position = arm_r.global_position + arm_r.global_basis.y.normalized() * -0.6
				if cast_body != null:
					var hp := cast_body.hand_point()
					if hp != Vector3.INF:
						biscuit.global_position = hp
				biscuit.rotation = Vector3.ZERO

## Her bench: out when her lunch is done for today, in again when it comes round.
func go_out() -> void:
	walk_pts = BENCH_WAY.duplicate()
	state = "stand"
	set_plan("out")
	say("Lovely day for it", 1.8)

func may_go_in() -> bool:
	if plan != "bench":
		return false
	if trick_i >= 0 or give_wait >= 0.0 or story.game_t - hello_t < 15.0:
		return false
	return dog.global_position.distance_to(global_position) > 3.0 or bench_t > 150.0

func go_in() -> void:
	var w: Array = BENCH_WAY.duplicate()
	w.reverse()
	w.pop_front()
	w.append(CornerWorld.CHAIR)
	walk_pts = w
	state = "stand"
	set_plan("in")
	if trick_i >= 0:
		_end_trick(false)

func _sit_on_bench() -> void:
	global_position = BENCH_SIT
	yaw = BENCH_YAW
	base_pos = BENCH_SIT
	base_yaw = BENCH_YAW
	state = "sit"
	rest_state = "sit"
	bench_t = 0.0
	story.world.open_door(false)
	set_plan("bench")

func _door_by(q: Vector3) -> void:
	var near_door := Vector2(q.x - CornerWorld.DOORWAY.x, q.z - CornerWorld.DOORWAY.z).length() < 0.9
	story.world.open_door(near_door)
