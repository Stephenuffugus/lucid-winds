class_name CastRounds
extends Node3D
## THE NEIGHBOURS' ROUNDS (CAST lane, step 10, brief 116 item 1). Each resident of
## HOME is where the book's part 3 puts them at each part of the day, doing what
## they do there, and WALKS there along the pavements when the part changes
## (never appears: someone who was indoors steps out of their own door, the child
## comes back in through the arch). Add ONE of these under the node whose space is
## HOME's (HomeWorld, whose x east / z south metres are the corner's), at its origin:
##
##   var r := CastRounds.new(); home_world.add_child(r); r.populate()
##
## It joins `day_listener` (STORY's clock calls `on_day_part(part, fade_seconds)`)
## and `remembers` (`save_state()` / `load_state(d)`: the part, so Continue puts
## everyone straight at their spot). The old lady and the cat are the STORY lane's
## in the corner: the rounds hold their spots as data (`spot(role, part)`) and drive
## them only when `drive` lists them (the CAST show does). Nobody has a name.
##
## Evening (the step 10 loop's part): the child and the postman play catch in the
## road outside her gate with the puppy between them, the gardener at his gate over
## the road, the old lady at her table by the open window, the cat on its wall (the
## STORY's): three people and the cat on or beside the way from her gate to the old
## lady's front (`WAY`), so a new player meets two without looking.
## Night: the postman on his step under the lamp (the one on a doorstep), the old
## lady knitting by her lamp (behind her lit window), everyone else indoors.

signal arrived(role: String, part: String)
signal went_in(role: String)

const PARTS := ["morning", "midday", "evening", "night"]

## (brief 128 item 4) WHERE THE CAST NEEDS LIGHT AT NIGHT, handed to the TOWN lane (its lamps, group
## `lamp`) and the WORLD lane (its look): a person in a doorway or under a lamp must be lit by it and read
## at ten metres. One warm light for each place a resident is at night (and the old lady's door, where a
## night "Tut tut" happens): its place in HOME, the light's colour, reach (m) and strength. Nothing in the
## game makes these lights from this table: `add_stand_in_lights(parent)` makes them for a show only.
const NIGHT_LIGHTS := [
	{"for": "postman_step", "at": Vector3(15.0, 2.35, -3.35), "color": Color(1.0, 0.78, 0.5), "range": 4.5, "energy": 1.6, "what": "a porch lamp over his door"},
	{"for": "lady_chair", "at": Vector3(-0.35, 1.25, -6.75), "color": Color(1.0, 0.74, 0.46), "range": 3.2, "energy": 1.3, "what": "her table lamp, inside by the window"},
	{"for": "lady_door", "at": Vector3(-1.15, 2.3, -4.45), "color": Color(1.0, 0.8, 0.52), "range": 4.0, "energy": 1.4, "what": "a lamp over her door"},
]

## The table's lights as OmniLight3Ds (no shadow) under `parent`: a STAND-IN for a show's pictures.
static func add_stand_in_lights(parent: Node) -> Array:
	var out := []
	for l in NIGHT_LIGHTS:
		var o := OmniLight3D.new()
		o.name = "CastNightLightStandIn_" + str(l["for"])
		o.position = l["at"]
		o.light_color = l["color"]
		o.omni_range = float(l["range"])
		o.light_energy = float(l["energy"])
		o.shadow_enabled = false
		parent.add_child(o)
		out.append(o)
	return out
## The way from her gate (the gap in her front fence) to the old lady's front step.
const WAY := [Vector3(8.3, 0, 2.0), Vector3(8.3, 0, 3.9), Vector3(-1.15, 0, 3.9), Vector3(-1.15, 0, 2.6), Vector3(-1.15, 0, -3.4)]
const Z_N := 3.9                 # the north pavement's walking line
const Z_S := 11.3                # the south pavement's
const ROAD_Z := Vector2(5.2, 10.2)
const ROAD_Y := -0.12
const ARCH := Vector3(52.4, 0, 7.7)

## Places: [the spot, then the way out to its pavement, the last point ON the
## pavement line (or in the road: "road" places join any line straight)]. A route
## is: out of A along its chain, along/across the street, in along B's chain.
const PLACES := {
	"lady_chair":     {"chain": [Vector3(-0.8, 0, -6.3), Vector3(-1.15, 0, -4.75), Vector3(-1.15, 0, -4.12), Vector3(-1.15, 0, -3.3), Vector3(-1.15, 0, 2.0), Vector3(-1.15, 0, Z_N)], "side": "n"},
	"lady_door":      {"chain": [Vector3(-1.15, 0, -4.12), Vector3(-1.15, 0, -3.3), Vector3(-1.15, 0, 2.0), Vector3(-1.15, 0, Z_N)], "side": "n"},
	"lady_step":      {"chain": [Vector3(-1.75, 0, -2.75), Vector3(-1.15, 0, -2.6), Vector3(-1.15, 0, 2.0), Vector3(-1.15, 0, Z_N)], "side": "n"},
	"postman_step":   {"chain": [Vector3(15.0, 0, -2.75), Vector3(15.0, 0, 2.0), Vector3(15.0, 0, Z_N)], "side": "n"},
	"postman_door":   {"chain": [Vector3(15.0, 0, -3.3), Vector3(15.0, 0, 2.0), Vector3(15.0, 0, Z_N)], "side": "n"},
	"child_door":     {"chain": [Vector3(10.2, 0, 17.6), Vector3(10.2, 0, 13.0), Vector3(10.2, 0, Z_S)], "side": "s"},
	"child_gate_in":  {"chain": [Vector3(10.3, 0, 13.25), Vector3(10.2, 0, 13.0), Vector3(10.2, 0, Z_S)], "side": "s"},
	"child_garden":   {"chain": [Vector3(12.3, 0, 15.4), Vector3(10.6, 0, 14.6), Vector3(10.2, 0, 13.0), Vector3(10.2, 0, Z_S)], "side": "s"},
	"gardener_marrow": {"chain": [Vector3(-5.4, 0, 12.95), Vector3(-4.6, 0, 12.95), Vector3(-4.6, 0, Z_S)], "side": "s"},
	"gardener_gate":  {"chain": [Vector3(-3.6, 0, 11.2), Vector3(-3.6, 0, Z_S)], "side": "s"},
	"gardener_chair": {"chain": [Vector3(-9.6, 0, 15.55), Vector3(-8.6, 0, 14.9), Vector3(-4.6, 0, 13.0), Vector3(-4.6, 0, Z_S)], "side": "s"},
	"gardener_shed":  {"chain": [Vector3(-14.6, 0, 15.3), Vector3(-11.0, 0, 15.0), Vector3(-4.6, 0, 13.0), Vector3(-4.6, 0, Z_S)], "side": "s"},
	"baker_door":     {"chain": [Vector3(45.0, 0, 12.9), Vector3(45.0, 0, Z_S)], "side": "s"},
	"baker_in":       {"chain": [Vector3(45.0, 0, 13.45), Vector3(45.0, 0, 12.9), Vector3(45.0, 0, Z_S)], "side": "s"},
	"baker_bench":    {"chain": [Vector3(49.5, 0, 12.45), Vector3(49.5, 0, Z_S)], "side": "s"},
	"baker_tray":     {"chain": [Vector3(42.2, 0, 12.6), Vector3(42.2, 0, Z_S)], "side": "s"},
	"catch_child":    {"chain": [Vector3(2.4, 0, 6.3)], "side": "road"},
	"catch_postman":  {"chain": [Vector3(6.8, 0, 6.9)], "side": "road"},
	"catch_puppy":    {"chain": [Vector3(4.5, 0, 7.4)], "side": "road"},
	"arch":           {"chain": [ARCH], "side": "road"},
	"bird_table":     {"chain": [Vector3(-12.2, 1.46, 13.6), Vector3(-12.2, 0, 13.0), Vector3(-4.6, 0, 13.0), Vector3(-4.6, 0, Z_S)], "side": "s"},
	"tree_foot":      {"chain": [Vector3(-19.2, 0, -8.6), Vector3(-17.5, 0, -5.0), Vector3(-15.5, 0, Z_N)], "side": "n"},
	"awning":         {"chain": [Vector3(41.0, 2.62, 12.85), Vector3(41.0, 0, 12.4), Vector3(41.0, 0, Z_S)], "side": "s"},
}

## Each resident's day (the book, part 3; the step 10 plan for the old lady's evening).
## A spot: place, face (a world point to face, or null), pose, mood, loop (an act
## played over and over, every `every` seconds, at `act_at`), shown (false: gone in,
## or away; `at` is then the door they went in by), ch (channels, e.g. a seat).
## "round" (the postman's morning): the stops he walks, over and over.
const DAY := {
	"old_lady": {
		"morning": {"place": "lady_step", "face": Vector3(-1.75, 0, 2.0), "loop": "water", "every": 5.0, "act_at": Vector3(-2.35, 0.3, -2.6), "mood": "kind"},
		"midday":  {"place": "lady_chair", "face": Vector3(3.0, 1.0, -6.3), "pose": "sit", "ch": {"seat": 0.46}, "loop": "eat", "every": 6.0, "mood": "kind"},
		"evening": {"place": "lady_chair", "face": Vector3(3.0, 1.0, -6.3), "pose": "sit", "ch": {"seat": 0.46}, "loop": "eat", "every": 6.0, "mood": "kind", "meal": true},
		"night":   {"place": "lady_chair", "face": Vector3(3.0, 1.0, -6.3), "pose": "sit", "ch": {"seat": 0.46}, "knit": true, "mood": "fond"},
	},
	"postman": {
		"morning": {"place": "arch", "round": [["arch", "", 2.0], ["baker_door", "tip_cap", 3.0], ["child_gate_in", "", 0.5], ["gardener_gate", "tip_cap", 2.0], ["lady_step", "tip_cap", 3.0], ["dog_door", "", 2.0], ["postman_step", "", 6.0]], "mood": "nervous"},
		"midday":  {"place": "postman_step", "face": Vector3(15.0, 1.0, 6.0), "pose": "sit", "ch": {"seat": 0.22}, "loop": "eat", "every": 7.0, "mood": "kind"},
		"evening": {"place": "catch_postman", "face": Vector3(2.4, 1.0, 6.3), "loop": "wave", "every": 5.0, "offset": 2.2, "mood": "happy"},
		# (brief 128, 14:50) at night he STANDS in his lit doorway with his mug: sat on his step he was
		# wholly behind his front wall and gate post from the street (seen: street_nt, not a pixel of him)
		"night":   {"place": "postman_step", "face": Vector3(15.0, 1.6, 6.0), "loop": "sip", "every": 6.0, "mood": "fond"},
	},
	"child": {
		"morning": {"place": "arch", "shown": false, "mood": "happy"},
		"midday":  {"place": "arch", "shown": false},
		"evening": {"place": "catch_child", "face": Vector3(6.8, 1.0, 6.9), "loop": "throw", "every": 5.0, "act_at": Vector3(6.6, 0.0, 6.8), "mood": "happy"},
		"night":   {"place": "child_door", "shown": false},
	},
	"gardener": {
		"morning": {"place": "gardener_marrow", "face": Vector3(-5.3, 0.6, 14.0), "loop": "water", "every": 6.0, "act_at": Vector3(-5.3, 0.62, 14.0), "mood": "kind"},
		"midday":  {"place": "gardener_chair", "face": Vector3(-9.6, 1.0, 10.0), "pose": "sit", "ch": {"seat": 0.38}, "mood": "sleepy"},
		"evening": {"place": "gardener_gate", "face": Vector3(-1.5, 1.2, 4.2), "loop": "hmph", "every": 9.0, "mood": "kind"},
		"night":   {"place": "gardener_shed", "shown": false},
	},
	"baker": {
		"morning": {"place": "baker_door", "face": Vector3(45.0, 1.0, 8.0), "loop": "dust", "every": 7.0, "mood": "kind"},
		"midday":  {"place": "baker_bench", "face": Vector3(49.5, 1.0, 8.0), "pose": "sit", "ch": {"seat": 0.46}, "loop": "sip", "every": 6.0, "mood": "kind"},
		"evening": {"place": "baker_tray", "face": Vector3(40.0, 1.0, 9.0), "loop": "dust", "every": 6.0, "mood": "kind"},
		"night":   {"place": "baker_in", "shown": false},
	},
	"puppy": {
		"morning": {"place": "child_gate_in", "face": Vector3(10.2, 0.3, 9.0), "loop": "bounce", "every": 3.5},
		"midday":  {"place": "child_garden", "face": Vector3(10.0, 0.3, 11.0), "loop": "tug", "every": 6.0},
		"evening": {"place": "catch_puppy", "face": Vector3(2.4, 0.3, 6.3), "loop": "bounce", "every": 3.0},
		"night":   {"place": "child_door", "shown": false},
	},
	"squirrel": {
		"morning": {"place": "bird_table", "face": Vector3(-12.2, 1.5, 11.0), "loop": "nibble", "every": 4.0},
		"midday":  {"place": "tree_foot", "face": Vector3(-15.0, 0.2, -6.0), "loop": "flick", "every": 5.0},
		"evening": {"place": "awning", "face": Vector3(41.0, 2.6, 9.0), "loop": "nibble", "every": 5.0},
		"night":   {"place": "tree_foot", "shown": false},
	},
	# the STORY lane's cat (data only unless driven): the step 10 evening has it on its wall
	"cat": {
		"morning": {"place": "lady_step", "face": Vector3(-1.15, 0.2, 2.0)},
		"midday":  {"place": "cat_wall", "at": Vector3(4.65, 1.25, -3.2)},
		"evening": {"place": "cat_wall", "at": Vector3(4.65, 1.25, -3.2)},
		"night":   {"place": "lady_chair", "at": Vector3(1.95, 0.95, -6.3), "shown": true},
	},
}
const SPEED := {"old_lady": 0.85, "postman": 1.45, "child": 1.5, "gardener": 1.05, "baker": 1.2, "puppy": 1.7, "squirrel": 2.2}
## Extra places only the postman's round uses: the dog's own front door (letters).
const ROUND_PLACES := {"dog_door": {"chain": [Vector3(8.0, 0, -5.7), Vector3(8.3, 0, 2.0), Vector3(8.3, 0, Z_N)], "side": "n"}}

var part := "evening"
var drive: Array = ["postman", "child", "gardener", "baker", "puppy", "squirrel"]
var members := {}                # role -> the figure
var manual := false              # true: nobody ticks but `tick(dt)` (the rule tests)
var meal: Node = null            # a CastMeal: the old lady eats from it only while it is full
var _m := {}                     # role -> {route, i, spot, arrived, loop_t, round_i, wait}

func _ready() -> void:
	add_to_group("day_listener")
	add_to_group("remembers")

## Make the residents this node drives (`drive`), at the current part's spots.
func populate(roles = null) -> void:
	for role in (drive if roles == null else roles):
		if members.has(role):
			continue
		var n: Node3D = _make(str(role))
		if n == null:
			continue
		adopt(str(role), n)
	settle(part)

## Drive a figure made elsewhere (the old lady the STORY lane wears, say).
func adopt(role: String, n: Node3D) -> void:
	members[role] = n
	if not (role in drive):
		drive.append(role)
	if n.get_parent() == null:
		add_child(n)
	_m[role] = {"route": [], "i": 0, "spot": {}, "arrived": true, "loop_t": 0.0, "round_i": 0, "wait": 0.0, "hide_at_end": false}

func _make(role: String) -> Node3D:
	match role:
		"puppy":
			return CastDog.new("puppy")
		"squirrel":
			return CastSquirrel.new()
		"old_lady", "postman", "child", "gardener", "baker":
			return CastResidents.make(role)
	return null

static func place_of(name: String) -> Dictionary:
	if PLACES.has(name):
		return PLACES[name]
	return ROUND_PLACES.get(name, {})

## Where a resident is at a part of the day: {at, place, shown, face, pose, ...}.
static func spot(role: String, p: String) -> Dictionary:
	var d: Dictionary = (DAY.get(role, {}) as Dictionary).get(p, {})
	if d.is_empty():
		return {}
	var s := d.duplicate(true)
	if not s.has("at"):
		var pl := place_of(str(s.get("place", "")))
		s["at"] = (pl["chain"] as Array)[0] if not pl.is_empty() else Vector3.ZERO
	if not s.has("shown"):
		s["shown"] = true
	return s

static func ground_y(p: Vector3) -> float:
	if p.y > 0.05:
		return p.y
	if p.z > ROAD_Z.x and p.z < ROAD_Z.y and p.x > -17.0 and p.x < 52.8:
		return ROAD_Y
	return 0.0

## The walk from where someone is to a place (pavement lines, the road crossed).
static func route(from: Vector3, to_place: String) -> Array:
	var pl := place_of(to_place)
	if pl.is_empty():
		return [from]
	var chain_b: Array = pl["chain"]
	# already ON the way in to B (her doorway, back to her chair): straight in along it
	for j in chain_b.size():
		var cb: Vector3 = chain_b[j]
		if Vector2(cb.x - from.x, cb.z - from.z).length() < 0.15 and absf(cb.y - from.y) < 0.3:
			var inn := [from]
			for jj in range(j - 1, -1, -1):
				inn.append(chain_b[jj])
			return inn
	# which place is `from` in? the nearest chain point of any place (within 1.2 m) gives its chain out
	var out: Array = []
	var best := 1.2
	var best_side := ""
	for nm in PLACES.keys() + ROUND_PLACES.keys():
		var c: Array = place_of(nm)["chain"]
		for i in c.size():
			var q: Vector3 = c[i]
			var d := Vector2(q.x - from.x, q.z - from.z).length()
			if d < best:
				best = d
				out = c.slice(i)
				best_side = str(place_of(nm)["side"])
	# B lies on the way out of A (her chair to her own door): stop there
	for j in out.size():
		var q0: Vector3 = out[j]
		if Vector2(q0.x - chain_b[0].x, q0.z - chain_b[0].z).length() < 0.15 and absf(q0.y - chain_b[0].y) < 0.3:
			return [from] + out.slice(0, j + 1)
	var pts := [from]
	if out.is_empty():
		# not at a known place: step straight to the nearest walking line
		var zl := Z_N if absf(from.z - Z_N) < absf(from.z - Z_S) else Z_S
		if from.z > ROAD_Z.x and from.z < ROAD_Z.y:
			best_side = "road"
		else:
			best_side = "n" if zl == Z_N else "s"
			out = [Vector3(from.x, 0, zl)]
	for q in out:
		pts.append(q)
	var a_end: Vector3 = pts.back()
	var b_end: Vector3 = chain_b.back()
	var side_b := str(pl["side"])
	# along or across the street
	if best_side == "road" or side_b == "road":
		pass
	elif best_side != side_b:
		var xm := clampf((a_end.x + b_end.x) * 0.5, -15.0, 50.0)
		pts.append(Vector3(xm, 0, a_end.z))
		pts.append(Vector3(xm, 0, b_end.z))
	var back := chain_b.duplicate()
	back.reverse()
	for q in back:
		pts.append(q)
	# drop repeats
	var clean := []
	for q in pts:
		if clean.is_empty() or Vector2(q.x - clean.back().x, q.z - clean.back().z).length() > 0.05 or absf(q.y - clean.back().y) > 0.05:
			clean.append(q)
	return clean

# ------------------------------------------------------------------ the clock
## STORY's clock (and the drawer's Light pick): everyone sets off for their new spot.
func on_day_part(p: String, _fade_seconds: float) -> void:
	if not (p in PARTS) or p == part and _all_settled():
		return
	part = p
	for role in members:
		_go(role)

## Everyone at their spot NOW (Continue, a loaded save, the tests): no walk.
func settle(p: String) -> void:
	if p in PARTS:
		part = p
	for role in members:
		var s := spot(role, part)
		var m: Dictionary = _m[role]
		var n: Node3D = members[role]
		m["spot"] = s
		m["route"] = []
		m["i"] = 0
		m["arrived"] = true
		m["round_i"] = 0
		if s.has("round"):
			_start_round(role)
			var r: Array = m["route"]
			n.position = r[0]
			continue
		n.position = _on_ground(s["at"])
		_arrive(role)

func _all_settled() -> bool:
	for role in _m:
		if not bool(_m[role]["arrived"]):
			return false
	return true

func _go(role: String) -> void:
	var m: Dictionary = _m[role]
	var n: Node3D = members[role]
	var s := spot(role, part)
	m["spot"] = s
	m["arrived"] = false
	m["wait"] = 0.0
	if not n.visible:
		# out of their own door (or in through the arch) first
		n.visible = true
	if n.has_method("stop_act"):
		n.call("stop_act")
	if n.has_method("set_pose"):
		n.call("set_pose", "stand")
	if n.has_method("set_knitting"):
		n.call("set_knitting", false)
	if n.has_method("set_channels"):
		n.call("set_channels", {})
	if s.has("round"):
		m["round_i"] = 0
		var first: Array = (s["round"] as Array)[0]
		m["route"] = route(n.position, str(first[0]))
	else:
		m["route"] = route(n.position, str(s.get("place", "")))
		if s.has("at") and (DAY[role][part] as Dictionary).has("at"):
			m["route"].append(s["at"])
	m["i"] = 0

func _start_round(role: String) -> void:
	var m: Dictionary = _m[role]
	var s: Dictionary = m["spot"]
	var stops: Array = s["round"]
	var pts := []
	var at := _on_ground((place_of(str(stops[0][0]))["chain"] as Array)[0])
	pts.append(at)
	m["route"] = pts
	m["i"] = 0
	m["round_i"] = 0
	m["arrived"] = false

func _on_ground(p: Vector3) -> Vector3:
	return Vector3(p.x, ground_y(p), p.z)

## Where a walking resident is at, and nothing else (the tests read these).
func where(role: String) -> Vector3:
	return (members[role] as Node3D).position if members.has(role) else Vector3.INF

func is_out(role: String) -> bool:
	return members.has(role) and (members[role] as Node3D).visible

func walking(role: String) -> bool:
	return _m.has(role) and not bool(_m[role]["arrived"])

func _process(dt: float) -> void:
	if not manual:
		tick(dt)

func tick(dt: float) -> void:
	for role in members:
		_tick_one(role, dt)

func _tick_one(role: String, dt: float) -> void:
	var m: Dictionary = _m[role]
	var n: Node3D = members[role]
	var s: Dictionary = m["spot"]
	if float(m["wait"]) > 0.0:
		m["wait"] = float(m["wait"]) - dt
		if float(m["wait"]) <= 0.0 and s.has("round"):
			_next_stop(role)
		return
	var r: Array = m["route"]
	if not bool(m["arrived"]) and int(m["i"]) < r.size():
		var tgt := _on_ground(r[m["i"]])
		var to := tgt - n.position
		var flat := Vector3(to.x, 0, to.z)
		var step := float(SPEED.get(role, 1.2)) * dt
		if flat.length() > 0.02:
			var yaw := atan2(-flat.x, -flat.z)
			n.rotation.y = lerp_angle(n.rotation.y, yaw, minf(1.0, dt * 8.0))
		if to.length() <= step:
			n.position = tgt
			m["i"] = int(m["i"]) + 1
		else:
			n.position += to.normalized() * step
		if int(m["i"]) >= r.size():
			if s.has("round"):
				var stop: Array = (s["round"] as Array)[int(m["round_i"]) % (s["round"] as Array).size()]
				if str(stop[1]) != "" and n.has_method("act"):
					n.call("act", str(stop[1]))
				m["wait"] = float(stop[2])
			else:
				_arrive(role)
		return
	if bool(m["arrived"]) and n.visible and s.has("loop"):
		m["loop_t"] = float(m["loop_t"]) + dt
		var every := float(s.get("every", 5.0))
		if float(m["loop_t"]) >= every:
			m["loop_t"] = 0.0
			var food_gone := bool(s.get("meal", false)) and meal != null and not bool(meal.call("is_full"))
			if n.has_method("acting") and str(n.call("acting")) == "" and _not_busy(n) and not (food_gone and str(s["loop"]) == "eat"):
				n.call("act", str(s["loop"]), 0.0, s.get("act_at", null))

func _not_busy(n: Node) -> bool:
	# a hello, a reaction or an owner's perform wins over the round's loop
	var hs = n.get("hello_step")
	if hs != null and str(hs) != "":
		return false
	var pf = n.get("performing")
	return pf == null or str(pf) == ""

func _next_stop(role: String) -> void:
	var m: Dictionary = _m[role]
	var n: Node3D = members[role]
	var stops: Array = (m["spot"] as Dictionary)["round"]
	m["round_i"] = (int(m["round_i"]) + 1) % stops.size()
	var stop: Array = stops[m["round_i"]]
	m["route"] = route(n.position, str(stop[0]))
	m["i"] = 0

func _arrive(role: String) -> void:
	var m: Dictionary = _m[role]
	var n: Node3D = members[role]
	var s: Dictionary = m["spot"]
	m["arrived"] = true
	m["loop_t"] = float(s.get("offset", 0.0))
	if not bool(s.get("shown", true)):
		n.visible = false
		went_in.emit(role)
		arrived.emit(role, part)
		return
	n.visible = true
	if s.get("face") is Vector3:
		var f: Vector3 = s["face"]
		var d := Vector3(f.x - n.position.x, 0, f.z - n.position.z)
		if d.length() > 0.01:
			n.rotation.y = atan2(-d.x, -d.z)
	if s.has("pose") and n.has_method("set_pose"):
		n.call("set_pose", str(s["pose"]))
	if s.has("ch") and n.has_method("set_channels"):
		n.call("set_channels", (s["ch"] as Dictionary).duplicate())
	if s.has("mood") and n.has_method("set_mood"):
		n.call("set_mood", str(s["mood"]))
	if n.has_method("set_knitting"):
		n.call("set_knitting", bool(s.get("knit", false)))
	arrived.emit(role, part)

# ------------------------------------------------------------------ a beat inside a round
## STORY's beats: walk `role` to a place now (the old lady from her table to her door when
## the cat calls) and face `face`; `come_back(role)` walks them back to the part's spot.
func visit(role: String, place: String, face = null) -> void:
	if not members.has(role) or place_of(place).is_empty():
		return
	var m: Dictionary = _m[role]
	var n: Node3D = members[role]
	m["spot"] = {"place": place, "face": face, "at": (place_of(place)["chain"] as Array)[0], "shown": true, "visit": true}
	m["arrived"] = false
	m["wait"] = 0.0
	n.visible = true
	if n.has_method("set_pose"):
		n.call("set_pose", "stand")
	if n.has_method("set_channels"):
		n.call("set_channels", {})
	if n.has_method("set_knitting"):
		n.call("set_knitting", false)
	m["route"] = route(n.position, place)
	m["i"] = 0

## (brief 137 item 3) FRIENDS WHO COME TO HER, not a parade: each from where they are, one after
## another (the nearest first; each next one 0.9 to 1.6 s later), at their own pace (SPEED) and gait,
## to their own place in a loose arc in front of her: every place at its own distance (2.0, 2.6, 3.2,
## 3.9, 4.6 m) and side, so no more than two are ever level with each other, and never in step (each
## walk starts at its own place in the stride). `around` is where she stands, `facing` the way she
## looks (the arc opens toward it). STORY calls it (and come_back(role) to send each home).
## Returns the place given to each role.
const GATHER_R := [2.0, 2.6, 3.2, 3.9, 4.6]
const GATHER_A := [0.0, -0.55, 0.5, -0.95, 0.9]
func gather(around: Vector3, facing: Vector3, roles: Array) -> Dictionary:
	var fw := Vector3(facing.x, 0, facing.z).normalized() if Vector3(facing.x, 0, facing.z).length() > 0.01 else Vector3.FORWARD
	var have := roles.filter(func(r): return members.has(r))
	# each one's walk to her; ARRIVALS spaced 0.9 to 1.6 s apart (a near one waits the gap, one from far
	# away simply arrives later); whoever arrives later stands further out (2.0, 2.6, 3.2 ... m), on the
	# side they come from: nobody walks through those already there, and no three stand in a row
	var out := {}
	var rng := RandomNumberGenerator.new()
	rng.seed = 137
	var plan := []
	for role in have:
		var walk_s := (members[role] as Node3D).position.distance_to(around) / float(SPEED.get(role, 1.2))
		plan.append([role, walk_s])
	plan.sort_custom(func(x, y): return float(x[1]) < float(y[1]))
	var free := range(GATHER_A.size())
	var last := -INF
	for i in plan.size():
		var role: String = plan[i][0]
		var n: Node3D = members[role]
		var from := n.position - around
		var ang := atan2(-(fw.cross(Vector3.UP)).dot(from), fw.dot(from)) if Vector3(from.x, 0, from.z).length() > 0.1 else 0.0
		var pick: int = free[0] if not free.is_empty() else i % GATHER_A.size()
		for k in free:
			if absf(float(GATHER_A[k]) - ang) < absf(float(GATHER_A[pick]) - ang):
				pick = k
		free.erase(pick)
		if free.is_empty():
			free = range(GATHER_A.size())
		var rad := float(GATHER_R[mini(i, GATHER_R.size() - 1)]) + 0.6 * float(maxi(0, i - GATHER_R.size() + 1))
		var spot := around + fw.rotated(Vector3.UP, float(GATHER_A[pick])) * rad
		var walk_s := n.position.distance_to(spot) / float(SPEED.get(role, 1.2))
		var arrive_at := maxf(walk_s, last + rng.randf_range(0.9, 1.6))
		last = arrive_at
		var m: Dictionary = _m[role]
		m["spot"] = {"face": around, "shown": true, "visit": true}
		m["arrived"] = false
		m["wait"] = arrive_at - walk_s
		m["route"] = [spot]
		m["i"] = 0
		n.visible = true
		if n.has_method("set_pose"):
			n.call("set_pose", "stand")
		if n.has_method("set_knitting"):
			n.call("set_knitting", false)
		out[role] = spot
	return out

func come_back(role: String) -> void:
	if members.has(role):
		_go(role)

# ------------------------------------------------------------------ remembers
func save_state() -> Dictionary:
	return {"part": part}

func load_state(d: Dictionary) -> void:
	settle(str(d.get("part", part)))

## The way's nearest distance (on the ground) from a point: the rule's "on or beside".
static func way_dist(p: Vector3) -> float:
	var best := INF
	for i in WAY.size() - 1:
		var a := Vector2(WAY[i].x, WAY[i].z)
		var b := Vector2(WAY[i + 1].x, WAY[i + 1].z)
		var q := Vector2(p.x, p.z)
		var ab := b - a
		var t := clampf((q - a).dot(ab) / maxf(ab.length_squared(), 0.0001), 0.0, 1.0)
		best = minf(best, q.distance_to(a + ab * t))
	return best
