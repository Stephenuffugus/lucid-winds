class_name StoryMission
extends RefCounted
## Runs one mission from its data (StoryData.MISSIONS). The place answers
## facts (fact(name) -> bool) and does entry actions (do_<name>()). Steps move
## on when any "until" fact is true; "back_if" puts a step back; "fail_if" ends
## the try and goes back to "fail_to". Done: counts up, keeps the time, and the
## place's on_done runs. It comes round again when due() says so.

var id := ""
var def: Dictionary
var place: Node
var save: StorySave
var step := 0
var turn: Dictionary = {}
var running := false
var tries := 0
var fails := 0
var notes: Array = []

func _init(mission_id: String, p: Node, s: StorySave) -> void:
	id = mission_id
	def = StoryData.MISSIONS[mission_id]
	place = p
	save = s

func done_count() -> int:
	return int(save.mission(id)["done"])

## "Tomorrow" (step 10, the book's 6.4): a mission done comes round again on the next DAY of the
## story's clock (StoryClock.today; a nap at night brings a new morning). Never done (done_at 0): due.
func due() -> bool:
	var m := save.mission(id)
	if float(m["done_at"]) == 0.0:
		return true
	return StoryClock.today > int(m.get("done_day", StoryClock.today))

func pick_turn() -> Dictionary:
	var n := done_count()
	var best: Dictionary = def["turns"][0]
	for t in def["turns"]:
		if n >= int(t["after"]):
			best = t
	return best

func begin() -> void:
	turn = pick_turn()
	running = true
	step = 0
	tries += 1
	save.mission(id)["active"] = true
	_note("begin turn " + str(turn["id"]))
	_enter()

func cur() -> Dictionary:
	return def["steps"][step] if running else {}

func say() -> String:
	if not running:
		return ""
	var s: Dictionary = def["steps"][step]
	var by: Dictionary = s.get("say_turn", {})
	return str(by.get(turn["id"], s["say"]))

func tick() -> void:
	if not running:
		return
	for f in def.get("fail_if", []):
		if place.fact(f):
			fails += 1
			_goto(def["fail_to"], "fail " + f)
			return
	var s: Dictionary = def["steps"][step]
	for f in s.get("back_if", []):
		if place.fact(f):
			_goto(s["back_to"], "back " + f)
			return
	# move on as far as the facts allow (a friend cat already met skips the first step)
	var guard := 0
	while running and guard < 8:
		guard += 1
		s = def["steps"][step]
		var moved := false
		for f in s["until"]:
			if place.fact(f):
				moved = true
				break
		if not moved:
			return
		if step + 1 >= def["steps"].size():
			_finish()
			return
		step += 1
		_note("step " + str(def["steps"][step]["id"]))
		_enter()

func _goto(step_id: String, why: String) -> void:
	for i in def["steps"].size():
		if def["steps"][i]["id"] == step_id:
			step = i
	_note(why + " -> " + step_id)
	_enter()

func _enter() -> void:
	for a in def["steps"][step].get("enter", []):
		place.call("do_" + str(a))

func _finish() -> void:
	running = false
	var m := save.mission(id)
	m["done"] = int(m["done"]) + 1
	m["done_at"] = Time.get_unix_time_from_system()
	m["done_day"] = StoryClock.today
	m["active"] = false
	_note("done (%d)" % int(m["done"]))
	if def.has("on_done"):
		place.call("do_" + str(def["on_done"]))
	save.save()

func _note(s: String) -> void:
	notes.append(s)
	if notes.size() > 30:
		notes.pop_front()

func snapshot() -> Dictionary:
	return {"id": id, "running": running, "step": cur().get("id", ""), "turn": turn.get("id", ""), "done": done_count(),
		"say": say(), "tries": tries, "fails": fails, "log": notes.slice(maxi(0, notes.size() - 10))}
