extends "res://story/story_main.gd"
## THE EVENING IN HOME (STORY lane, step 10, brief 131): start scene res://story/home_evening.tscn.
## The story's brain (the clock, the evening's chain, the cat, the old lady, the plate, the save)
## on the TOWN lane's HOME: its HomeWorld (her kitchen and her basket by the kitchen door, her yard and
## gate, the play street, the green, the neighbours' fronts, the lamps, the idle life), built at the
## corner's own coordinates. HomeWorld's x east / z south metres ARE the corner's: its HomeCorner is the
## story's corner as it stands, so every line of the story runs here unchanged. The CAST lane's rounds
## walk in it (the child, the postman, the gardener, the baker, the puppy, the squirrel); the WORLD
## lane's look hears the clock. What the TOWN lane's own Home page (res://town/home/home.tscn) has and
## this has not: the town past the viaduct (there the corner is turned a quarter round under the
## town's section, and the story's 8,000 lines run in the corner's own metres).

const HOME_REACT_FAR := 22.0       # as the TOWN lane's Home: a reaction's meshes are not drawn further
const HOME_PEOPLE_FAR := 30.0      # as the TOWN lane's Home: a person further than this is not drawn

var home: HomeWorld
var cast_rounds: Node = null       # the CAST lane's CastRounds, under HOME (its own space)

func evening_here() -> bool:
	return true

func _make_world() -> CornerWorld:
	home = HomeWorld.new()
	home.name = "Home"
	add_child(home)
	return home.corner

func _ready() -> void:
	add_to_group("story_loop")          # the WORLD lane's title: has_save(), start_evening(fresh)
	# under the title nothing is saved (or a first visit would be offered Continue) and nothing moves on
	held = title_up()
	from_save = has_save()
	super()
	clock.busy = func(): return held or in_mission() != null
	_home_kit()
	_side_games_off()
	_supper()
	_friend_marks()
	_gate_fades()
	if sun != null:
		sun.directional_shadow_max_distance = minf(sun.directional_shadow_max_distance, 11.0)
		sun.shadow_blur = 2.5          # as the TOWN lane's Home: her low-sun shadow is not a hard bar

## HOME's reactions (the bins, the washing, the sock, the pigeons...): made as the TOWN lane's Home makes
## them (town_main.gd _home_build), at HOME's own coordinates, with this scene as their host.
func _home_kit() -> void:
	for spec in home.kit(Transform3D()):
		var r: StreetReactor = (spec.script as Script).new()
		r.name = spec.id
		r.setup(self, spec.id)
		r.place(spec.at, spec.yaw, 7 + (spec.id as String).hash() % 1000)
		if not (spec.cfg as Array).is_empty():
			r.callv("config", spec.cfg)
		r.vis_range = float(spec.get("far", HOME_REACT_FAR))
		r.stamp_part = "homes"
		r.set_meta("spot", spec.part)
		r.top_level = true
		home.add_child(r)
		r.global_transform = Transform3D()
		add_reactor(r)

## The corner's own ball game (its child by her gate) is not in HOME: the CAST lane's child is on her
## evening round there (catch in the road with the postman). One child in the street, never two.
func _side_games_off() -> void:
	if ball_game == null:
		return
	ball_game.process_mode = Node.PROCESS_MODE_DISABLED
	for n in [ball_game.get("child"), ball_game.get("child_far"), ball_game.get("ball")]:
		if n is Node3D and is_instance_valid(n):
			(n as Node3D).visible = false
			(n as Node).process_mode = Node.PROCESS_MODE_DISABLED
			if (n as Node).is_in_group("greetable"):
				(n as Node).remove_from_group("greetable")
			if n is StreetCarry:
				unregister_carry(n)

## Her basket: the TOWN lane's (HomeBasket in HomeCorner, group dog_basket), never the stand-in.
func _make_basket() -> Node3D:
	var b = home.corner.get("basket")
	if not (b is Node3D):
		for n in get_tree().get_nodes_in_group("dog_basket"):
			if home.is_ancestor_of(n):
				b = n
	if b is Node3D:
		basket = b
		return b
	return super()

## The neighbours: the CAST lane's rounds under HOME, and nobody of mine (the corner's postman goes).
func _make_neighbours() -> StoryNeighbours:
	var n := StoryNeighbours.new()
	add_child(n)
	if ClassDB.class_exists("CastRounds") or ResourceLoader.exists("res://cast/rounds.gd"):
		cast_rounds = (load("res://cast/rounds.gd") as Script).new()
		cast_rounds.name = "CastRounds"
		home.add_child(cast_rounds)
		cast_rounds.call("populate")
		if cast_rounds.has_method("settle"):
			cast_rounds.call("settle", str(clock.part))
		for g in cast_rounds.find_children("*", "GeometryInstance3D", true, false):
			var gi := g as GeometryInstance3D
			if gi.visibility_range_end <= 0.0 or gi.visibility_range_end > HOME_PEOPLE_FAR:
				gi.visibility_range_end = HOME_PEOPLE_FAR
		n.setup_rounds(self, cast_rounds)
	else:
		n.setup(self)
	return n


# ---------------------------------------------------------------- the title (WORLD lane, plan part 4)
## The WORLD lane's title finds this in the group `story_loop`: `has_save()` and `start_evening(fresh)`.
## While the title is up the evening WAITS: she sleeps in her basket, the clock stands still, nothing is
## saved. Play (fresh) starts the evening at second one (a save present: it is cleared and HOME is built
## again, so nothing of the old evening is left); Continue puts her back where the save has her.
var held := false
var holds := 0
var started := 0
var from_save := false

func title_up() -> bool:
	var w := get_tree().root.get_node_or_null("World")
	var t = w.get("title") if w != null and w != self else null
	return t is Node and bool((t as Node).get("on"))

func has_save() -> bool:
	return bool(StorySave.title("has_save"))

func start_evening(fresh: bool) -> void:
	started += 1
	if fresh and from_save:
		StorySave.title("fresh")
		var w := get_tree().root.get_node_or_null("World")
		if w != null and w != self and w.has_method("_switch") and w.get("_built") is Dictionary:
			var id := str(w.get("current"))
			(w.get("_built") as Dictionary).erase(id)
			w.call_deferred("_switch", id)          # HOME built again from nothing: a fresh evening
			queue_free.call_deferred()
			return
		get_tree().reload_current_scene.call_deferred()
		return
	held = false
	if evening == null:
		return
	if fresh:
		evening.chain_day = clock.day
		evening.start_fresh()
	else:
		var kept: Dictionary = save_file.data.get("evening", {})
		if kept.get("evening") is Dictionary:
			evening.load_state(kept["evening"])       # where she stood (the title had her asleep in the basket)
		if dog.has_method("wake_up"):
			dog.call("wake_up")
	cam.cam_yaw = dog.heading
	if cam.has_method("snap"):
		cam.snap()
	save_now()

func _hold_tick() -> void:
	if not held:
		return
	if not title_up():
		held = false                                # the title went without a word to us: play on
		return
	if not bool(dog.get("napping")) and dog.has_method("nap"):
		dog.call("nap")

func _physics_process(dt: float) -> void:
	if held:
		_hold_tick()
		if held:
			return                                  # under the title: nothing moves on, nothing is saved
	super(dt)
	_supper_tick()
	_marks_tick(dt)

func save_now() -> void:
	if held:
		return
	super()

# ---------------------------------------------------------------- her supper (CAST lane, CastMeal)
## The old lady's supper on her table is the CAST lane's (sausages and mash, one draw call; it remembers
## an empty plate until the next day). The story's string of sausages is what the dog takes and carries:
## on the plate it is not drawn (the supper is), off the plate the supper is emptied; back home, served again.
var meal: Node3D = null
var meal_takes := 0
var _lunch_hidden := false
func _supper() -> void:
	if not ResourceLoader.exists("res://cast/meal.gd"):
		return
	meal = (load("res://cast/meal.gd") as Script).new()
	meal.name = "Supper"
	add_child(meal)
	meal.global_position = CornerWorld.PLATE + Vector3(0, 0.004, 0)
	meal.rotation.y = 0.3
	# (brief 136, ONE MEAL) the sausages on her plate are the string the dog takes (StoryCarry "lunch", pink, four
	# of 12 cm): the CAST plate's own food is handed a mash of ours, under them (its brown sausages are not drawn)
	var mash = meal.get("food")
	if mash is MeshInstance3D:
		var tmp := StreetGeo.baked(func(gg: StreetGeo):
			gg.sphere(0.05, Vector3(0.0, 0.012, 0.055), Color(0.95, 0.9, 0.72), Vector3(1.0, 0.55, 0.8), 8, 3)
			gg.sphere(0.014, Vector3(0.005, 0.036, 0.055), Color(1.0, 0.86, 0.35), Vector3(1, 0.5, 1), 5, 2))
		(mash as MeshInstance3D).mesh = tmp.mesh
		(mash as MeshInstance3D).material_override = StreetGeo.shared_mat()
		tmp.free()

func _supper_tick() -> void:
	if meal == null or lunch == null:
		return
	var on_plate: bool = lunch.state == "home" and dog.carrying != lunch
	# (brief 136, ONE MEAL) her string is the supper's sausages: always drawn, on the plate and in the mouth
	if not on_plate and bool(meal.call("is_full")):
		if bool(meal.call("take")):
			meal_takes += 1
	elif on_plate and not bool(meal.call("is_full")) and str(meal.get("part")) in ["midday", "evening"] \
			and not bool(round_flags.get("lunch_eaten", false)):
		# her sausages back on her plate (seen with them: the "Tut tut" puts them back): served again
		meal.call("load_state", {"day": int(meal.get("day")), "emptied_day": int(meal.get("day")) - 1, "part": str(meal.get("part"))})

# ---------------------------------------------------------------- friends you can see (CAST lane, CastFriendMarks)
## The plan's part 4: a small face with four steps over a friend's head while she is within six metres, ALL of
## them one draw call (the CAST lane's CastFriendMarks); the small row on screen is ours (story_ui). The rounds'
## people and the old lady wear their step as `friend` (set_friend, which the story already calls); the cat's
## step is handed here (its CAST body has no `friend` of its own). A stranger shows nothing until a hello.
var marks: Node3D = null
var _marks_t := 0.0
var _cat_step := -1
func _friend_marks() -> void:
	if not ResourceLoader.exists("res://cast/friend_marks.gd"):
		return
	marks = (load("res://cast/friend_marks.gd") as Script).new()
	marks.name = "FriendMarks"
	add_child(marks)
	marks.set("dog", dog)
	if cast_rounds != null and marks.has_method("watch_rounds"):
		marks.call("watch_rounds", cast_rounds)
	var lb = lady.cast_body.body if lady != null and lady.get("cast_body") != null and lady.cast_body.get("body") != null else null
	if lb is Node3D:
		marks.call("watch", lb)
	var cb = cat.cast.body if cat != null and cat.cast != null else null
	if cb is Node3D:
		marks.call("watch", cb)
	_marks_tick(1.0)

func _marks_tick(dt: float) -> void:
	if marks == null:
		return
	_marks_t -= dt
	if _marks_t > 0.0:
		return
	_marks_t = 0.4
	var cb = cat.cast.body if cat != null and cat.cast != null else null
	if cb is Node3D:
		var lv := clampi(level("cat"), 0, 3)
		if lv != _cat_step:
			marks.call("set_step", cb, lv, _cat_step < 0)     # the first is quiet (a loaded save: simply there)
			if lv >= 1:
				marks.call("met", cb)
			_cat_step = lv


# ---------------------------------------------------------------- (brief 136) her gate's first second
## Coming out of her yard the lens is a metre behind the fence at a dog's height: the TOWN lane's low pickets
## (their own piece of HOME's corner: under 1 m, along the fence line) and the gate leaf (GateMesh) filled a
## third of the street. Both are put in the lens's fade group (the DOG lane's cam_fade) by points
## (StoryFadeProxy): between the lens and her they fade. Their own files are as they are.
var gate_fades := 0
func _gate_fades() -> void:
	var c: Node = home.corner
	for mi in c.get("baked"):
		if not is_instance_valid(mi) or not str(mi.name).begins_with("Baked_deco"):
			continue
		var bb: AABB = (mi as MeshInstance3D).global_transform * (mi as MeshInstance3D).get_aabb()
		if bb.end.y < 1.0 and bb.size.z < 0.4 and absf(bb.get_center().z - (CornerWorld.FRONT_WALL_Z + 0.1)) < 0.4 and bb.get_center().x > CornerWorld.CAT_WALL_X.y:
			gate_fades += StoryFadeProxy.cover(mi, 0.5)
	var gp = c.get("gate_pivot")
	if gp is Node3D:
		for mi in (gp as Node3D).find_children("*", "GeometryInstance3D", true, false):
			gate_fades += StoryFadeProxy.cover(mi, 0.4)
