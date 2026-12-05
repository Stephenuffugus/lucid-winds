class_name StoryNeighbours
extends Node3D
## THE NEIGHBOURS ON THE WAY (STORY lane, step 10): so a new player meets two people between her
## gate and the old lady's without looking for them. The child is the ball game's (story_ball.gd,
## on the pavement by her gate). This adds the POSTMAN on his evening round, by the old lady's gate
## with her post (the CAST lane's postman, worn as it stands: his hello is the
## CAST's own, a letter held out, then a tip of the cap). Roles only, no names.
## Cost: his full body (about 2,900 triangles, a blob shadow) to FAR_M, then the CAST lane's cheap
## build (about 880); 2 draw calls near, 1 far.
## When the CAST lane's rounds by part of day land in this corner, the evening rounds replace this.

const POSTMAN_AT := Vector3(0.6, 0.0, 4.45)     # on the pavement by the old lady's gate (her post), on the dog's way west; clear of the pillar box (5.4, 3.3) and not in line behind the child (5 Dec sheet)
const POSTMAN_YAW := -1.75                       # facing east, a little toward the kerb: toward the dog coming along from her gate
const FAR_END := 11.0                            # (5 Dec: "back to the basket" from her yard read 60,122 with him 12 m off behind the fence)
const FAR_M := 6.0                               # (5 Dec: the street view from her gate read 62,699 triangles with his full body at 7 m)

var story: Node
var postman: Node3D = null
var postman_far: Node3D = null

func setup(s: Node) -> void:
	story = s
	name = "Neighbours"
	var res = load("res://cast/residents.gd")
	postman = res.make("postman")
	postman.name = "CastPostman"
	add_child(postman)
	postman.global_position = POSTMAN_AT
	postman.rotation.y = POSTMAN_YAW
	if postman.has_method("set_shadow"):
		postman.set_shadow("blob")
	postman.set("wants_items", false)          # his hello is the letter and the cap, never a tug for her sausages
	_far_body(res)

## IN HOME (brief 131): the CAST lane's rounds are the neighbours (no postman of mine). Each round's
## figure wears its friendship step (`set_friend(level)`) and plays its reaction (`react(level)`)
## when a step goes up; meeting one (within 3.5 m) counts as the book's "met".
var rounds: Node = null
var _lv := {}
var reacts := 0
func setup_rounds(s: Node, r: Node) -> void:
	story = s
	rounds = r
	name = "Neighbours"

func _rounds_tick() -> void:
	var mem = rounds.get("members")
	if not (mem is Dictionary):
		return
	var d: Vector3 = story.dog.global_position
	for role in mem:
		var n = mem[role]
		if not (n is Node3D) or not is_instance_valid(n):
			continue
		var who := str(role)
		if (n as Node3D).is_visible_in_tree() and d.distance_to((n as Node3D).global_position) < 3.5:
			story.meet(who)
		var lv: int = int(story.level(who))
		if _lv.get(who, -1) != lv:
			if n.has_method("set_friend"):
				n.call("set_friend", lv)
			if _lv.has(who) and lv > int(_lv[who]) and n.has_method("react"):
				if bool(n.call("react", lv)):
					reacts += 1
			_lv[who] = lv

## The figure of a role on the way (the hellos, the bot): the rounds' in HOME, else mine.
func figure(role: String) -> Node3D:
	if rounds != null:
		var mem = rounds.get("members")
		if mem is Dictionary and mem.get(role) is Node3D:
			return mem[role]
	if role == "postman":
		return postman
	return null

func _far_body(res) -> void:
	var spec: Dictionary = (res.ROLES["postman"]["spec"] as Dictionary).duplicate()
	spec["lod"] = 1
	postman_far = CastPerson.new(spec)
	postman_far.role = "postman"
	postman_far.set("greetable", false)
	postman_far.set("hello_enabled", false)
	postman_far.set("wants_items", false)
	postman_far.set("down_to_her", false)
	postman_far.make()
	postman_far.name = "CastPostmanFar"
	postman.add_child(postman_far)
	postman_far.set_far(true)
	for n in postman.find_children("*", "GeometryInstance3D", false, false):
		if not (n is Label3D):
			(n as GeometryInstance3D).visibility_range_end = FAR_M
	for n in postman_far.find_children("*", "GeometryInstance3D", true, false):
		(n as GeometryInstance3D).visibility_range_begin = FAR_M
		(n as GeometryInstance3D).visibility_range_end = FAR_END

func _physics_process(_dt: float) -> void:
	if story != null and rounds != null and is_instance_valid(rounds):
		_rounds_tick()
		return
	if story == null or postman == null:
		return
	var d: Vector3 = story.dog.global_position
	if d.distance_to(postman.global_position) < 3.5:
		story.meet("postman")
	var lv: int = int(story.level("postman"))
	postman.set_friend(lv)
	if postman_far != null:
		postman_far.set_friend(lv)
		postman_far.set_pose(postman.pose_name)

## Who a hello was to, as a neighbour of the evening ("" if not a neighbour).
static func who_of(n: Node) -> String:
	if n == null:
		return ""
	var r = n.get("role")
	if r is String and r != "":
		return r
	if n is StoryLady:
		return "old_lady"
	if n is StoryCat:
		return "cat"
	return ""

func snapshot() -> Dictionary:
	if rounds != null and is_instance_valid(rounds):
		var at := {}
		var mem = rounds.get("members")
		if mem is Dictionary:
			for role in mem:
				if mem[role] is Node3D and is_instance_valid(mem[role]):
					var q: Vector3 = (mem[role] as Node3D).global_position
					at[str(role)] = [snappedf(q.x, 0.01), snappedf(q.z, 0.01), (mem[role] as Node3D).is_visible_in_tree()]
		return {"rounds": at, "part": str(rounds.get("part")), "reacts": reacts}
	return {"postman": [snappedf(postman.global_position.x, 0.01), snappedf(postman.global_position.z, 0.01)] if postman else []}
