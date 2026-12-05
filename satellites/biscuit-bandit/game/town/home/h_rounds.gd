extends "res://cast/rounds.gd"
## ("Home eye" item 2) THE CAST LANE'S ROUNDS WITH HOME'S LENS-CLEAR STOPS. CastRounds (game/cast/rounds.gd,
## not edited) puts each resident at a place's first chain point; where that point stood within
## HomePlaces.LENS_CLEAR of a HOME view's camera at its first second (the postman's catch spot by her gate
## filled a third of the "out" frame), HomePlaces.RESIDENT_STOPS moves it (never deletes it): the stop, the
## point they face, where their act lands. HOME's own page makes this one; until the CAST lane reads the same
## table (asked in NOTES-town.md), the STORY lane's evening still has the old stops.

static func moved(place: String) -> Dictionary:
	return HomePlaces.RESIDENT_STOPS.get(place, {})

## A move for one resident at one part ("squirrel/evening"), else the place's move.
static func moved_for(role: String, p: String, place: String) -> Dictionary:
	var mv: Dictionary = HomePlaces.RESIDENT_STOPS.get(role + "/" + p, {})
	if not mv.is_empty() and str(mv.get("place", place)) == place:
		var out := mv.duplicate()
		out.erase("place")
		return out
	return moved(place)

## Where a resident stands at a part, with HOME's moves (the rule test reads this).
static func stop_at(role: String, p: String) -> Dictionary:
	var s := spot(role, p)
	var mv := moved_for(role, p, str(s.get("place", "")))
	if not mv.is_empty() and not s.has("round"):
		for k in mv:
			s[k] = mv[k]
	return s

func settle(p: String) -> void:
	super(p)
	for role in members:
		_clear(role, true)

func _go(role: String) -> void:
	super(role)
	_clear(role, false)

func _next_stop(role: String) -> void:
	super(role)
	var stops: Array = (_m[role]["spot"] as Dictionary)["round"]
	var mv := moved(str(stops[int(_m[role]["round_i"])][0]))
	if mv.has("at"):
		var r: Array = _m[role]["route"]
		r[r.size() - 1] = mv["at"]

func _start_round(role: String) -> void:
	super(role)
	var stops: Array = (_m[role]["spot"] as Dictionary)["round"]
	var mv := moved(str(stops[0][0]))
	if mv.has("at"):
		(_m[role]["route"] as Array)[0] = _on_ground(mv["at"])

func _clear(role: String, now: bool) -> void:
	var m: Dictionary = _m[role]
	var s: Dictionary = m["spot"]
	if s.has("round"):
		return
	var mv := moved_for(role, part, str(s.get("place", "")))
	if mv.is_empty():
		return
	for k in mv:
		s[k] = mv[k]
	if now:
		(members[role] as Node3D).position = _on_ground(mv["at"])
		_arrive(role)
	else:
		var r: Array = m["route"]
		if r.is_empty():
			r.append(mv["at"])
		else:
			r[r.size() - 1] = mv["at"]
