extends Node
## THE EVENING'S CUES (WORLD lane, step 10, brief 119: "wire the whole"). The SOUND lane made the evening's own
## sounds and they play only when another lane calls them (report 117). Five of them had no caller and no older
## sound in their place; this node joins them from the world's side by WATCHING the STORY lane's evening (its
## state only: nothing of the story is called or changed), and plays each through the place's own sfx:
##   nap             she curls up in her basket (the evening's nap_state goes to "curl")
##   dream           the dream begins ("dream")
##   wake            she wakes at the next part of the day ("open")
##   friend_up       a friend's face gains a step (the save's friendship levels)
##   lady_surprised  the old lady sees her with the meal (the evening's "Tut tut" count goes up): her gasp
## NOT joined here, because the story already plays an older sound at that moment and two would double:
## goal_pop (the story plays "pat" at each goal change), lady_tut (the old "tut"), lady_pleased (her "laugh").
## Those are one line each in the STORY lane's files (asked in NOTES-world.md).
var place: Node = null
var counts := {"nap": 0, "dream": 0, "wake": 0, "friend_up": 0, "lady_surprised": 0}
var _nap := ""
var _tuts := 0
var _friends := {}
var _ready_seen := false

func watch(p: Node) -> void:
	place = p
	_ready_seen = false

func _physics_process(_dt: float) -> void:
	if place == null or not is_instance_valid(place) or not place.is_inside_tree():
		return
	var ev = place.get("evening")
	if ev == null or not is_instance_valid(ev):
		return
	var nap := str(ev.get("nap_state"))
	var tuts := int(ev.get("tuts"))
	var fr := {}
	var sf = place.get("save_file")
	if sf != null and sf.get("data") is Dictionary and (sf.get("data") as Dictionary).get("friends") is Dictionary:
		fr = ((sf.get("data") as Dictionary)["friends"] as Dictionary).duplicate()
	if not _ready_seen:
		# what the place already had when it was opened (a Continue): no sound for that
		_nap = nap
		_tuts = tuts
		_friends = fr
		_ready_seen = true
		return
	if nap != _nap:
		match nap:
			"curl":
				_play("nap")
			"dream":
				_play("dream")
			"open":
				_play("wake")
		_nap = nap
	if tuts > _tuts:
		_play("lady_surprised")
	_tuts = tuts
	for k in fr:
		if int(fr[k]) > int(_friends.get(k, 0)):
			_play("friend_up")
			break
	_friends = fr

func _play(nm: String) -> void:
	var fx = place.get("sfx")
	if fx != null and (fx as Object).has_method("play"):
		(fx as Object).call("play", nm)
		counts[nm] += 1
