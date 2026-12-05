class_name StoryBall
extends Node3D
## THE BALL OVER THE WALL (the book's M4, KIND; the first kind mission). The child
## (the CAST lane's, CHILD READY 3202688da) plays on the pavement outside the dog's
## own front. When the dog comes near she throws her ball far too high: it sails over
## the cat's wall and lands where she may not go. The dog finds a way in (the side
## passage, or the hole in the cat's wall from her own yard), brings it back and
## drops it at her feet (or gives it with a hello): she cheers, arms up, and throws
## it: three throws of fetch. A stamp, "Over the wall"; the child up to friend.
## Nothing is ever lost: dropped anywhere the ball waits there; run home with it
## and she stamps her foot, then waits sadly at the gap in the dog's own fence.
## Turns (the book's "Again", fitted to this corner, which has no gardener and no
## back lane yet; a decision made alone, NOTES-story.md):
##   roses   1st: in the old lady's rose bed at the back. Walk softly: the roses bend
##           and spring back. A trot flattens them for a while.
##   bunker  2nd: on the lid of her coal bunker. Paws up and take it.
##   butt    3rd: plop, into the water butt under her window. Paws up and take it.
##   4th and on: one of the three, by the day.
## This node is the mission's place: StoryMission asks it fact() and calls do_<name>().

signal said(text: String)

const CHILD_SPOT := Vector3(6.9, 0.0, 3.95)       # the pavement outside the dog's own front, by the gap in its fence (clear of the pillar box)
const CHILD_WALL := Vector3(3.0, 0.0, 3.05)       # on tiptoe at the old lady's low front wall, looking up her side passage
const CHILD_GATE := Vector3(8.3, 0.0, 3.45)       # waiting sadly at the gap in the dog's own fence
const ROSES := Rect2(1.65, -11.75, 1.9, 1.15)     # the rose bed at the back of her garden, by the passage's end
const LAND := {
	"roses": Vector3(2.62, 0.11, -11.2),
	"bunker": Vector3(-3.52, 0.97, -10.0),       # 0.22 m in from the bunker's east edge: paws up from beside it
	"butt": Vector3(2.5, 0.62, -6.3),            # floating at the top of the water butt
}
const START_R := 6.0              # the dog on the street this near the child (or 3 m anywhere): she throws (the hook)
const FETCHES := 3
const FLY_S := 1.9
const PEAK := 4.6                 # over the cat's wall and along the passage
const GIVE_R := 1.7               # dropped this near her feet: she picks it up
const ROSE_FAR := 13.5            # the roses are not drawn past this (from the street they are behind her cottage anyway: the budget)
const QUIET := 1.7                # a walk (the dog's WALK is 1.6 m/s) through the roses: they bend and spring back

var story: Node                   # StoryMain
var corner: CornerWorld
var dog: Node3D
var mission: StoryMission
var child: Node3D                 # the CastPerson
var ball: StoryCarry
var bubble: Label3D
var bubble_t := 0.0
var plan := "play"                # play, kick, wall, sad, fetch
var pt := 0.0
var walk_to = null                # a point she walks to, or null
var has_ball := true              # in her hand
var fly_t := -1.0
var fly_from := Vector3.ZERO
var fly_to := Vector3.ZERO
var fly_peak := 2.0
var fly_secs := 1.0
var fly_land := ""                # "garden": the hook's landing (frozen there); "fetch": a throw to fetch (lands, rests)
var landed_over := false
var went_after := false
var given := false
var fetches := 0
var fetch_out := false            # a fetch throw is out and not back yet
var pick_t := -1.0
var turn_id := ""
var bushes: Array[Node3D] = []
var bush_bend: Array[float] = []
var bush_flat: Array[float] = []
var flattened := 0
var bent := 0
var log: Array = []

func setup(s: Node) -> void:
	story = s
	corner = s.corner
	dog = s.dog
	child = load("res://cast/residents.gd").make("child")
	child.name = "CastChild"
	add_child(child)
	child.global_position = CHILD_SPOT
	child.rotation.y = atan2(-(-0.7), -(-1.0))   # facing north-west, toward her own ball's home and the dog's start
	if child.has_method("set_shadow"):
		child.set_shadow("blob")
	_far_body()
	child.connect("took", _on_took)
	child.connect("threw", _on_threw)
	child.connect("hello_answered", _on_answered)
	bubble = Label3D.new()
	bubble.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble.position = Vector3(0, 1.62, 0)
	bubble.font_size = 96
	bubble.pixel_size = 0.004
	bubble.outline_size = 28
	bubble.outline_modulate = Color(0.15, 0.1, 0.08)
	bubble.no_depth_test = true
	bubble.render_priority = 3
	bubble.outline_render_priority = 2
	bubble.visible = false
	child.add_child(bubble)
	ball = s.spawn_thing("ball", Transform3D(Basis(), CHILD_SPOT + Vector3(0, 0.11, 0)))
	ball.take_away()                 # in her hand until she throws it
	_roses()
	if dog.has_signal("said_hello"):
		dog.connect("said_hello", _on_dog_hello)
	dog.connect("dropped", _on_dropped)
	mission = StoryMission.new("ball", self, s.save_file)

## (5 Dec, budget) Past FAR_M from the lens the child is the CAST lane's cheap build (spec
## "lod": 1, about 800 triangles, posed every third frame) instead of her full one (2,868):
## from the old lady's lawn she is 10 to 13 m off on the street and the wool-trail view had
## reached 60.1k. Both bodies by the engine's own visibility ranges (no switching by hand); the
## cheap one is a child of the full one, so it walks where she walks.
const FAR_M := 9.0
var child_far: Node3D = null
func _far_body() -> void:
	var spec: Dictionary = (load("res://cast/residents.gd").ROLES["child"]["spec"] as Dictionary).duplicate()
	spec["lod"] = 1
	child_far = CastPerson.new(spec)
	child_far.role = "child"
	child_far.set_mood("happy")
	child_far.set("greetable", false)
	child_far.set("hello_enabled", false)
	child_far.set("wants_items", false)
	child_far.set("down_to_her", false)
	child_far.make()
	child_far.name = "CastChildFar"
	child.add_child(child_far)
	child_far.set_far(true)
	for n in child.find_children("*", "GeometryInstance3D", false, false):
		if not (n is Label3D):
			(n as GeometryInstance3D).visibility_range_end = FAR_M
	for n in child_far.find_children("*", "GeometryInstance3D", true, false):
		(n as GeometryInstance3D).visibility_range_begin = FAR_M

## The rose bed: three bushes, each its own node so it can bend (3 draw calls, no shadow).
func _roses() -> void:
	var bed := StreetGeo.baked(func(g: StreetGeo):
		g.box(Vector3(ROSES.size.x, 0.06, ROSES.size.y), Vector3(ROSES.get_center().x, 0.03, ROSES.get_center().y), Color(0.32, 0.22, 0.14), false)
		# a low edge of old dark bricks (pale stones read as teeth in the first picture)
		g.box(Vector3(ROSES.size.x + 0.1, 0.07, 0.1), Vector3(ROSES.get_center().x, 0.035, ROSES.end.y + 0.05), Color(0.42, 0.28, 0.22), false))
	bed.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	bed.visibility_range_end = ROSE_FAR
	add_child(bed)
	for k in 3:
		var root := Node3D.new()
		root.position = Vector3(ROSES.position.x + 0.32 + k * 0.63, 0.04, ROSES.get_center().y + (0.12 if k == 1 else -0.12))
		add_child(root)
		var m := StreetGeo.baked(func(g: StreetGeo):
			for j in 7:
				var a := j * 2.39
				var r := 0.08 + (j % 3) * 0.07
				g.sphere(0.17, Vector3(cos(a) * r, 0.22 + (j % 3) * 0.11, sin(a) * r), Color(0.2, 0.42, 0.2).lerp(Color(0.3, 0.52, 0.26), (j % 3) * 0.4), Vector3(1, 0.85, 1), 6, 3)
			for j in 6:
				var a := j * 1.9 + 0.4
				g.sphere(0.055, Vector3(cos(a) * 0.17, 0.42 + (j % 2) * 0.12, sin(a) * 0.17), Color(0.92, 0.3, 0.45) if j % 3 != 0 else Color(0.98, 0.85, 0.88), Vector3.ONE, 6, 3)
			g.cyl(0.018, 0.25, Vector3(0, 0.12, 0), Color(0.3, 0.24, 0.15), -1.0, 4))
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		m.visibility_range_end = ROSE_FAR
		root.add_child(m)
		bushes.append(root)
		bush_bend.append(0.0)
		bush_flat.append(0.0)

# ---------------------------------------------------------------- the mission's facts and steps
func fact(f: String) -> bool:
	match f:
		"ball_over":
			return landed_over
		"ball_held":
			return dog.carrying == ball
		"ball_loose":
			return dog.carrying != ball and not given and ball.state == "dropped" and fly_t < 0.0 \
				and ball.pos().distance_to(child.global_position) > GIVE_R
		"ball_given":
			return given
		"fetch_done":
			return fetches >= FETCHES
	return false

func do_ball_kick() -> void:
	given = false
	landed_over = false
	went_after = false
	fetches = 0
	turn_id = str(mission.turn["id"])
	if mission.done_count() >= 3:
		turn_id = ["roses", "bunker", "butt"][int(Time.get_unix_time_from_system() / 86400.0) % 3]
		mission.turn = {"id": turn_id}
	_set_plan("kick")

func do_ball_mark() -> void:
	corner.mark(ball.pos(), 0.6)

func do_ball_mark_child() -> void:
	corner.mark(child.global_position, 1.5)

func do_ball_unmark() -> void:
	corner.mark(null)

func do_ball_done() -> void:
	_say("Good dog! Again tomorrow?", 2.4)
	child.act("jump_arms")
	story.raise("child", "fetch")
	story._stamp("over_wall", "")
	_set_plan("play")

## The mission the player is in (the panel): once the ball is over the wall and she has
## gone after it (near it, or in through the passage or the hole), or has it.
func player_in() -> bool:
	return mission.running and mission.step >= 1 and (went_after or mission.step >= 2)

# ---------------------------------------------------------------- every frame
func _physics_process(dt: float) -> void:
	if dog == null:
		return
	pt += dt
	bubble_t = maxf(0.0, bubble_t - dt)
	if bubble_t <= 0.0:
		bubble.visible = false
	var near := dog.global_position.distance_to(child.global_position)
	if near < 3.5:
		story.meet("child")          # her hearts join the panel once the dog has been up close (not from the corner's start)
	child.set_friend(int(story.level("child")))
	# the hook: the dog near her and no other game in hand
	if not mission.running and plan == "play" and has_ball and dog.carrying == null \
			and ((near < START_R and corner.room_of(dog.global_position) == "street") or near < 3.0) \
			and (mission.done_count() == 0 or mission.due()) and story.in_mission() == null \
			and (not story.has_method("side_games_ok") or story.side_games_ok()):
		mission.begin()
	if mission.running:
		mission.tick()
		if not went_after and landed_over and (dog.global_position.distance_to(ball.pos()) < 6.0 or corner.room_of(dog.global_position) in ["passage", "back"]):
			went_after = true
	_fly(dt)
	_pick(dt)
	_plan(dt)
	_walk(dt)
	_rose_tick(dt)
	# the cast's own hello answers only while the ball is in her hand (else she would throw a ball she has not got)
	child.hello_enabled = (has_ball and plan in ["play", "fetch"]) or dog.carrying == ball
	child.show_held("r", has_ball)
	if child_far != null:
		child_far.show_held("r", has_ball)
		child_far.set_friend(int(story.level("child")))
		child_far.set_pose(child.pose_name)

func _set_plan(p: String) -> void:
	plan = p
	pt = 0.0
	log.append(p)
	if log.size() > 30:
		log.pop_front()

func _plan(_dt: float) -> void:
	match plan:
		"kick":
			if pt < 0.1:
				_face(LAND[turn_id] if LAND.has(turn_id) else LAND["roses"])
			if pt > 0.5 and pt - get_physics_process_delta_time() <= 0.5:
				_say("Catch!", 1.2)
				child.set("_thrown", false)
				child.act("throw", 0.0, LAND[turn_id] if LAND.has(turn_id) else LAND["roses"])
			if landed_over and pt > 2.6:
				_say("Oh no! My ball!", 2.4)
				child.act("startle")
				walk_to = CHILD_WALL
				_set_plan("wall")
		"wall":
			# on tiptoe at the low wall, looking over toward where it went
			if walk_to == null:
				_face(ball.pos())
				if child.acting() == "" and fposmod(pt, 4.0) < 0.05:
					child.act("bounce", 1.6)
			if fposmod(pt, 9.0) < 0.02 and pt > 3.0 and dog.carrying != ball:
				_say(["Can you get it?", "It went over there!", "Please?"][int(pt / 9.0) % 3], 1.8)
			if dog.carrying == ball and corner.at_home(dog.global_position):
				_say("Hey! My ball!", 1.8)
				child.act("hmph")
				walk_to = CHILD_GATE
				_set_plan("sad")
		"sad":
			if walk_to == null:
				_face(dog.global_position)
				child.set_mood("worried")
		"fetch":
			child.set_mood("happy")
			if pt > 1.4 and has_ball and not fetch_out and fetches < FETCHES and child.acting() == "" and str(child.hello_step) == "":
				var to := _fetch_point()
				_say(["Fetch!", "Go on!", "Last one!"][mini(fetches, 2)], 1.4)
				child.set("_thrown", false)
				child.act("throw", 0.0, to)
		"play":
			child.set_mood("happy")
			if walk_to == null and child.global_position.distance_to(CHILD_SPOT) > 0.3:
				walk_to = CHILD_SPOT

## Where a fetch throw goes: along the pavement, away from where the dog is, 5 to 6 m.
func _fetch_point() -> Vector3:
	var me := child.global_position
	var east := 1.0 if dog.global_position.x < me.x else -1.0
	var x := clampf(me.x + east * (5.0 + fetches * 0.5), -5.5, 11.0)
	if absf(x - me.x) < 3.0:
		x = me.x - east * 5.0
	return Vector3(x, corner.ground_y(x, 4.0), 4.0 + (fetches % 2) * 0.6)

func _face(p: Vector3) -> void:
	var to := p - child.global_position
	to.y = 0.0
	if to.length() > 0.05:
		child.rotation.y = atan2(-to.x, -to.z)

## Her way along the pavement goes round the postbox (5.4, 3.3), never through it.
const POSTBOX_PASS := Vector3(5.4, 0.0, 4.1)
var via = null
func _walk(dt: float) -> void:
	if walk_to == null:
		via = null
		return
	if via == null and absf((walk_to as Vector3).x - child.global_position.x) > 0.2:
		var a := child.global_position
		var b: Vector3 = walk_to
		if (a.x - POSTBOX_PASS.x) * (b.x - POSTBOX_PASS.x) < 0.0 and minf(a.z, b.z) < POSTBOX_PASS.z - 0.1:
			via = POSTBOX_PASS
	var q: Vector3 = via if via is Vector3 else walk_to
	var d := Vector3(q.x - child.global_position.x, 0, q.z - child.global_position.z)
	if d.length() < 0.06:
		if via is Vector3:
			via = false                   # passed it (false: not looked for again on this walk)
			return
		walk_to = null
		via = null
		return
	var step := minf(d.length(), 1.1 * dt)
	var p := child.global_position + d.normalized() * step
	p.y = corner.ground_y(p.x, p.z)
	child.global_position = p
	child.rotation.y = lerp_angle(child.rotation.y, atan2(-d.x, -d.z), minf(1.0, dt * 8.0))

func _say(text: String, dur: float) -> void:
	bubble.text = StoryWords.t(text)
	bubble.visible = true
	bubble_t = dur
	said.emit(text)

# ---------------------------------------------------------------- the ball
## The cast's throw spawns its own little ball (CastBall); the corner's ball is the one a
## dog can carry, so the cast's is put away and this one flies the same arc.
func _on_threw(to: Vector3) -> void:
	for b in get_tree().get_nodes_in_group("cast_ball"):
		(b as Node).queue_free()
	has_ball = false
	var from := child.global_position + Vector3(0, 1.05, 0) + Vector3(-sin(child.rotation.y), 0, -cos(child.rotation.y)) * 0.25
	if plan == "kick":
		_fly_ball(from, to, PEAK, FLY_S, "garden")
	else:
		if plan == "fetch":
			fetch_out = true              # any throw in fetch counts (hers, or the cast's hello answer)
		_fly_ball(from, to, 1.8, 1.1, "fetch")

func _fly_ball(from: Vector3, to: Vector3, peak: float, secs: float, kind: String) -> void:
	ball.home = Transform3D(Basis(), from)
	ball.return_home()
	ball.rb.freeze = true
	fly_from = from
	fly_to = to
	fly_peak = peak
	fly_secs = secs
	fly_land = kind
	fly_t = 0.0

func _fly(dt: float) -> void:
	if fly_t < 0.0:
		return
	if ball.state == "carried":
		fly_t = -1.0
		return
	fly_t += dt
	var k := minf(fly_t / fly_secs, 1.0)
	var p := fly_from.lerp(fly_to, k)
	p.y += 4.0 * fly_peak * k * (1.0 - k)
	ball.rb.global_position = p
	ball.rb.rotation.x -= dt * 9.0
	if k >= 1.0:
		fly_t = -1.0
		# it stays where it landed (the roses, the bunker's lid, the top of the butt; a
		# fetch on the pavement) until a dog takes it
		ball.state = "dropped"
		ball.rb.global_position = fly_to
		if fly_land == "garden":
			landed_over = true
			if turn_id == "butt":
				story.sfx.play("splash", -4.0)
			log.append("landed_" + turn_id)
		else:
			log.append("landed_fetch")

## Dropped at her feet: she picks it up.
func _on_dropped(it: Item, _delivered: bool) -> void:
	if it != ball:
		return
	if ball.pos().distance_to(child.global_position) < GIVE_R or dog.global_position.distance_to(child.global_position) < GIVE_R:
		pick_t = 0.5
		_face(ball.pos())

func _pick(dt: float) -> void:
	if pick_t < 0.0:
		return
	pick_t -= dt
	if pick_t < 0.0:
		if ball.state == "carried":
			return
		child.act("take", 1.0, ball.pos())
		ball.take_away()
		_got_ball()

## The cast's hello took the ball from her mouth (the give).
func _on_took(item: Node) -> void:
	if item == ball:
		ball.take_away()
		_got_ball()

func _got_ball() -> void:
	has_ball = true
	if plan in ["wall", "sad", "kick"] or (mission.running and not given):
		given = true
		walk_to = null
		_say("My ball! Thank you!", 2.0)
		child.act("jump_arms")
		_set_plan("fetch")
		log.append("given")
		return
	if fetch_out:
		fetch_out = false
		fetches += 1
		log.append("fetch_%d" % fetches)
		if fetches < FETCHES:
			_set_plan("fetch")
		elif not mission.running:
			_set_plan("play")
		return
	log.append("ball_back")

## A hello while she has no ball: she points to where it went (the cast's answer would
## throw a ball she has not got).
func _on_dog_hello(node: Node) -> void:
	if node != child:
		return
	story.raise("child", "hello")        # what a hello is worth: she knows the dog (once a day)
	if has_ball:
		return
	if dog.carrying == ball:
		return                       # the cast's give takes it (wants_items)
	_say("My ball's over there!" if plan == "wall" else "Got my ball?", 1.8)
	child.act("point", 0.0, ball.pos())

func _on_answered(answer: String) -> void:
	if answer in ["pat", "ball", "jump_arms", "wave", "take"]:
		story.raise("child", "hello")

# ---------------------------------------------------------------- the roses
func _rose_tick(dt: float) -> void:
	var dp := dog.global_position
	var sp := Vector2(dog.velocity.x, dog.velocity.z).length()
	for i in bushes.size():
		var b := bushes[i]
		var to := Vector3(b.position.x - dp.x, 0, b.position.z - dp.z)
		var touching := to.length() < 0.45 and dp.y < 0.4
		# the dog's own quiet walk (a part-way stick, dog.sneaking) or a walk bends them; a trot flattens
		var soft: bool = bool(dog.get("sneaking")) or sp <= QUIET
		if touching and not soft and bush_flat[i] <= 0.0:
			bush_flat[i] = 25.0                     # a trot flattens it for a while
			flattened += 1
			story.sfx.play("rustle", -4.0)
			if story.lady.watching(dp):
				story.lady.say("My roses!", 1.8)
				story.lady.react("hey", dp, true)
		elif touching and bush_flat[i] <= 0.0:
			if bush_bend[i] < 0.3:
				bent += 1
			bush_bend[i] = minf(1.0, bush_bend[i] + dt * 4.0)
		else:
			bush_bend[i] = maxf(0.0, bush_bend[i] - dt * 1.5)   # springs back
		bush_flat[i] = maxf(0.0, bush_flat[i] - dt)
		var away := to.normalized() if to.length() > 0.01 else Vector3.FORWARD
		var lean := 0.45 * bush_bend[i] + (1.25 if bush_flat[i] > 2.0 else 1.25 * bush_flat[i] / 2.0)
		var axis := Vector3(away.z, 0, -away.x)
		if axis.length() < 0.01:
			axis = Vector3.RIGHT
		b.basis = Basis(axis.normalized(), lean) if lean > 0.001 else Basis()
		b.scale = Vector3(1.0 + 0.25 * minf(1.0, bush_flat[i]), 1.0 - 0.45 * minf(1.0, bush_flat[i]), 1.0 + 0.25 * minf(1.0, bush_flat[i]))

## Pictures (the bridge's debug "ball_shot"): set a moment straight, as the page draws
## about one frame a second on this box and game time crawls.
func debug_state(name: String) -> void:
	story.save_file.mission("ball")["done"] = {"butt": 2, "bunker": 1}.get(name, 0)
	story.save_file.mission("ball")["done_at"] = 0.0
	mission.running = false
	mission.begin()
	fly_t = -1.0
	var land: Vector3 = LAND[turn_id]
	ball.home = Transform3D(Basis(), land)
	ball.return_home()
	ball.rb.freeze = true
	ball.state = "dropped"
	landed_over = true
	has_ball = false
	mission.tick()
	match name:
		"wall", "roses", "butt", "bunker":
			walk_to = null
			child.global_position = CHILD_WALL
			_set_plan("wall")
			_face(land)
			_say("Oh no! My ball!", 30.0)
			child.act("bounce", 20.0)
		"give":
			ball.take_away()
			has_ball = true
			given = true
			walk_to = null
			child.global_position = CHILD_SPOT
			_set_plan("fetch")
			pt = -30.0                           # she holds the cheer (no throw yet)
			_face(dog.global_position)
			_say("My ball! Thank you!", 30.0)
			child.act("jump_arms", 10.0)
		"fetch":
			given = true
			walk_to = null
			child.global_position = CHILD_SPOT
			_set_plan("fetch")
			fetch_out = true
			pt = -30.0
			_face(dog.global_position)
			_say("Good dog! Bring it!", 30.0)
			if dog.carrying == null:
				ball.grab_enabled = true
				dog.grab(ball)

func snapshot() -> Dictionary:
	return {"plan": plan, "has_ball": has_ball, "ball": ball.snapshot(), "fly": fly_t >= 0.0, "landed_over": landed_over,
		"given": given, "fetches": fetches, "fetch_out": fetch_out, "turn": turn_id, "went_after": went_after,
		"child": Item._v(child.global_position), "flattened": flattened, "bent": bent, "say": bubble.text if bubble.visible else "",
		"mission": mission.snapshot(), "log": log.slice(maxi(0, log.size() - 14))}
