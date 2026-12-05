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
	super()
	_home_kit()
	_side_games_off()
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

## The part of day: HOME's own life and lamps hear it (they are in day_listener), as do the rounds.
func on_day_part(part: String, fade: float) -> void:
	super(part, fade)
