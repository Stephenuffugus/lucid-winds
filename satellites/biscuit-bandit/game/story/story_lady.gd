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

func _ready() -> void:
	super()
	state = "sit"
	rest_state = "sit"
	_sit_down()

## Her clothes: a lilac cardigan, a grey bun, a long skirt, a pinny.
func _extras(g: StreetGeo) -> void:
	g.sphere(0.075, Vector3(0, 1.69, 0.08), Color(0.82, 0.82, 0.84), Vector3(1.0, 0.9, 1.0), 8, 4)
	g.sphere(0.128, Vector3(0, 1.68, 0.02), Color(0.85, 0.85, 0.87), Vector3(1.0, 0.72, 1.0), 10, 5)
	g.box(Vector3(0.3, 0.5, 0.03), Vector3(0, 1.0, -0.15), Color(0.95, 0.92, 0.86))
	g.cyl(0.24, 0.5, Vector3(0, 0.72, 0), trousers, 0.2, 10)
	for sx in [-0.04, 0.04]:
		g.cyl(0.026, 0.006, Vector3(sx, 1.63, -0.12), Color(0.6, 0.55, 0.45), -1.0, 8, "build", Basis(Vector3.RIGHT, PI * 0.5))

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
	if plan in ["fuss", "to_door", "back", "empty", "tut"]:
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
	match plan:
		"table":
			_table(dt)
			super(dt)
			return
		"pat_sill":
			if state != "pat" or pt > 2.4:
				state = "sit"
				set_plan("table")
			super(dt)
			return
	t += dt
	pat_cd = maxf(0.0, pat_cd - dt)
	bubble_t = maxf(0.0, bubble_t - dt)
	if bubble_t <= 0.0:
		bubble.visible = false
	var moving := false
	match plan:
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
					say("Well I never", 2.4)
					lines["never"] += 1
					street.sfx.play("oh")
		"empty":
			if pt > 2.6 and pt - dt <= 2.6:
				if story.turn_id() == "small_plate" and story.big_plate_taken_turn3():
					say("Oh, you", 1.8)
					street.sfx.play("hm")
				else:
					say("Ha ha", 1.8)
					street.sfx.play("laugh")
				lines["laugh"] += 1
			if pt > 4.6:
				_sit_down()
		"tut":
			_turn_to(dog.global_position, dt)
			if pt > 1.8:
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
		_tut()

func _tut() -> void:
	lines["tut"] += 1
	say("Tut tut", 1.8)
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
	return d
