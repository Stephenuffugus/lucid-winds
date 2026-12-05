extends Node3D
class_name TownDog
## A dog that lives in the town (the KINDS lane, step 5). Small on purpose: it stands,
## wanders its PATCH, sniffs things, lies in the sun, notices the player's dog and
## answers her by its temper. It is greetable (the hello contract, BISCUIT-COMMON 01:40):
## group `greetable`, `on_dog_hello(dog)`, `greet_spot()`, `hello_kind()` = "play".
##
## On a hello the two dogs circle and sniff; then, by temper:
##   bold and lively  -> a play bow, then it runs a little way to be chased (inside its patch)
##   shy (bold < 0.4) -> backs off, ears back; comes round and sniffs when she SITS
##   tiny (size < 0.5)-> yaps, hides behind the nearest legs (its owner's, or anyone's), peeps out
##   old (lively < 0.4)-> lies where it is and only thumps its tail
## NO dog ever fights, snaps, growls in anger or frightens: there is no such state here.
##
## Rules it keeps (rule `town_dog`): it never leaves its patch, and it never comes within a
## snout of the player's dog except while greeting her.
##
## Place one (CAST, STORY, TOWN, CITY): TownDog.place(parent, kind_id, patch_centre, radius, owner_spot)

signal greeted(dog: Node)
signal barked(pitch: float)       # for the SOUND lane: a bark at this kind's pitch (DogKinds.bark_pitch)

var kind_id := "spotted"
var K: Dictionary = {}
var body: Node3D
var patch := Vector3.ZERO         # the middle of its patch (world)
var radius := 3.0                 # how far from the middle it may go (m)
var owner_spot = null             # Vector3 or null: where its person stands or sits
var heading := 0.0
var speed := 0.0
var state := "stand"
var state_t := 0.0
var goal := Vector3.ZERO
var player: Node3D = null
var hellos := 0
var barks := 0
var log_states: Array = []        # every state it has been in, in order (tests)
var greet_t := 0.0                # > 0 while greeting (allowed within a snout)
var _rng := RandomNumberGenerator.new()
var _ch := {}
var _wag := 0.3
var _sun_t := 0.0
var _look = null
var _hide_at = null
var _chase_n := 0
var _snout := 0.5
var _sitting := false
var _lie := 0.0

const WALK := 0.9
const TROT := 2.6
const NOTICE_R := 6.0

static func place(parent: Node, kind: String, centre: Vector3, patch_radius := 3.0, owner = null) -> Node3D:
	var d: Node3D = load("res://kinds/town_dog.gd").new()
	d.kind_id = kind
	d.patch = centre
	d.radius = patch_radius
	d.owner_spot = owner
	d.name = "TownDog_" + kind
	parent.add_child(d)
	d.global_position = centre
	return d

func _ready() -> void:
	K = DogKinds.full(kind_id)
	_rng.seed = hash(str(get_path()) + kind_id)
	body = load("res://kinds/kind_body.gd").make_dog(kind_id, true)
	body.name = "Body"
	add_child(body)
	add_to_group("greetable")
	add_to_group("town_dog")
	heading = _rng.randf_range(-PI, PI)
	# a snout: how near another dog's middle this one's middle may come (its length plus hers, halved)
	_snout = 0.45 + 0.35 * float(K["size"]) * float(K["body"])
	_go("stand", _rng.randf_range(0.5, 2.5))

# ---- the hello contract
func greet_spot() -> Vector3:
	return body.head.global_position if body and body.head else global_position + Vector3(0, 0.4, 0)

func hello_kind() -> String:
	return "play"

func on_dog_hello(dog: Node) -> void:
	player = dog as Node3D
	hellos += 1
	greet_t = 9.0
	_go("circle", 2.2)
	greeted.emit(dog)

# ---- what it is doing
func _go(s: String, t: float) -> void:
	state = s
	state_t = t
	if log_states.is_empty() or log_states[-1] != s:
		log_states.append(s)

func temper() -> Dictionary:
	return K["temper"]

func is_tiny() -> bool:
	return float(K["size"]) < 0.5

func is_old() -> bool:
	return float(K["temper"]["lively"]) < 0.4

func is_shy() -> bool:
	return float(K["temper"]["bold"]) < 0.4

func _player() -> Node3D:
	if player and is_instance_valid(player):
		return player
	var p := get_tree().get_first_node_in_group("player_dog")
	return p as Node3D

func _flat(v: Vector3) -> Vector3:
	return Vector3(v.x, 0, v.z)

func _physics_process(dt: float) -> void:
	if body == null:
		return
	state_t -= dt
	greet_t = maxf(0.0, greet_t - dt)
	var pl := _player()
	var to_pl := _flat(pl.global_position - global_position) if pl else Vector3(99, 0, 99)
	var d_pl := to_pl.length()
	var t: Dictionary = K["temper"]
	_look = null
	var want_speed := 0.0
	var want_dir := heading
	_sitting = false
	var lie_want := 0.0
	var tail_h := 0.1
	var tail_w := 0.3
	var ears := 0.0
	var alert := 0.0
	var bow := 0.0
	match state:
		"stand":
			tail_w = 0.25
			if pl and d_pl < NOTICE_R:
				_go("notice", 1.5 + 2.0 * (1.0 - float(t["bold"])))
			elif state_t <= 0.0:
				var r := _rng.randf()
				if r < 0.45:
					_pick_goal()
					_go("wander", 6.0)
				elif r < 0.7:
					_go("sniff", _rng.randf_range(1.5, 3.5))
				elif r < 0.85 or is_old():
					_go("sun", _rng.randf_range(5.0, 10.0))
				else:
					_go("sit", _rng.randf_range(2.0, 4.0))
		"wander":
			var to := _flat(goal - global_position)
			want_speed = WALK * (0.8 + 0.5 * float(t["lively"]))
			want_dir = atan2(-to.x, -to.z)
			tail_w = 0.4
			if to.length() < 0.25 or state_t <= 0.0:
				_go("sniff" if _rng.randf() < 0.5 else "stand", _rng.randf_range(1.0, 3.0))
			if pl and d_pl < NOTICE_R * 0.7:
				_go("notice", 1.5)
		"sniff":
			body.head_extra = Vector3(-0.55, sin(Time.get_ticks_msec() * 0.006) * 0.15, 0)
			tail_w = 0.5
			if state_t <= 0.0:
				_go("stand", _rng.randf_range(1.0, 3.0))
		"sun":
			lie_want = 1.0
			tail_w = 0.1
			if pl and d_pl < NOTICE_R * 0.5 and not is_old():
				_go("notice", 1.5)
			elif pl and d_pl < _snout + 0.8:
				_go("stand", 1.0)
			elif state_t <= 0.0:
				_go("stand", 1.0)
		"sit":
			_sitting = true
			if state_t <= 0.0:
				_go("stand", 1.5)
		"trot_up":
			# sent to meet her (the Dogs green's first second): it trots up, tail high and wagging, and
			# stops a nose away; then it notices her as any dog does, and later wanders home
			alert = 1.0
			tail_h = 0.6
			tail_w = 0.9
			if pl:
				_look = pl.global_position + Vector3(0, 0.35, 0)
				if d_pl > _snout + 0.6:
					want_dir = atan2(-to_pl.x, -to_pl.z)
					want_speed = TROT * 0.8
				else:
					_go("notice", 3.0)
			if state_t <= 0.0:
				_go("notice", 2.0)
		"notice":
			# it has seen her: it looks, its ears come up, its tail tells its temper
			_look = pl.global_position + Vector3(0, 0.35, 0) if pl else null
			alert = 1.0
			if is_tiny() and pl and d_pl > _snout + 0.45 and d_pl < NOTICE_R:
				# brief 133: the tiny one comes to her for its hello (it used to hide)
				want_dir = atan2(-to_pl.x, -to_pl.z)
				want_speed = TROT * 0.7
			tail_h = lerpf(-0.3, 0.7, float(t["bold"]))
			tail_w = lerpf(0.2, 0.9, float(t["friendly"]))
			if is_old():
				lie_want = 1.0
				tail_w = 0.8
			if pl == null or d_pl > NOTICE_R + 1.0 or state_t <= 0.0:
				_go("stand", 2.0)
		"circle":
			# the two dogs circle and sniff: it walks round her, its nose to her side and rear
			if pl:
				var around := atan2(-to_pl.x, -to_pl.z) + PI
				var a := around + dt * 1.4
				var r2 := _snout * 0.75
				var target := pl.global_position + Vector3(-sin(a), 0, -cos(a)) * r2
				var to2 := _flat(target - global_position)
				want_speed = clampf(to2.length() * 3.0, 0.0, WALK)
				want_dir = atan2(-to_pl.x, -to_pl.z) + 0.9
				_look = pl.global_position + Vector3(0, 0.25, 0)
				body.head_extra = Vector3(-0.3, 0, 0)
			tail_w = 0.8
			tail_h = 0.4
			if state_t <= 0.0:
				_answer()
		"bow":
			bow = 1.0
			_look = pl.global_position + Vector3(0, 0.3, 0) if pl else null
			tail_h = 0.9
			tail_w = 1.0
			if state_t <= 0.0:
				_chase_n = 0
				_run_off()
		"run":
			# it runs off to be chased, stops, looks back; she follows: it runs again (a few times)
			var to3 := _flat(goal - global_position)
			want_speed = TROT * (0.7 + 0.5 * float(t["lively"]))
			want_dir = atan2(-to3.x, -to3.z)
			tail_h = 0.9
			tail_w = 1.0
			if to3.length() < 0.3:
				_go("wait_chase", 2.5)
		"wait_chase":
			_look = pl.global_position + Vector3(0, 0.3, 0) if pl else null
			bow = 0.6
			tail_h = 0.9
			tail_w = 1.0
			if pl and d_pl < 1.6 and _chase_n < 3:
				_chase_n += 1
				_run_off()
			elif state_t <= 0.0:
				_go("stand", 2.0)
		"shy":
			# backs off, ears back, tail low; comes round when she sits
			ears = -0.7
			tail_h = -0.6
			tail_w = 0.25
			_look = pl.global_position + Vector3(0, 0.3, 0) if pl else null
			if pl and d_pl < 2.2:
				want_dir = atan2(to_pl.x, to_pl.z)
				want_speed = WALK * 0.8
			var sat: bool = pl != null and bool(pl.get("sitting"))
			if sat and state_t < 6.0:
				_go("come_round", 4.0)
			elif state_t <= 0.0:
				_go("stand", 2.0)
		"come_round":
			ears = 0.2
			tail_h = 0.1
			tail_w = 0.7
			if pl:
				var to4 := to_pl
				_look = pl.global_position + Vector3(0, 0.3, 0)
				if to4.length() > _snout * 0.9:
					want_dir = atan2(-to4.x, -to4.z)
					want_speed = WALK * 0.5
				else:
					body.head_extra = Vector3(-0.35, 0, 0)
			if state_t <= 0.0:
				_go("stand", 2.0)
		"yap":
			# tiny: yaps (little hops) at her, then a happy spin beside her (brief 133: it no longer hides)
			alert = 1.0
			tail_h = 0.6
			tail_w = 1.0
			_look = pl.global_position + Vector3(0, 0.3, 0) if pl else null
			if fposmod(state_t, 0.45) < dt:
				_bark()
			if state_t <= 0.0:
				_go("spin", 1.4)
		"spin":
			# a happy spin on the spot beside her, tail high, then it stays and looks up at her
			alert = 1.0
			tail_h = 0.8
			tail_w = 1.0
			want_dir = heading + 1.4
			want_speed = WALK * 0.5
			if state_t <= 0.0:
				_go("notice", 4.0)
		"hide":
			if _hide_at is Vector3:
				var away := (_flat((_hide_at as Vector3) - pl.global_position) if pl else Vector3(0, 0, 1)).normalized()
				var spot: Vector3 = (_hide_at as Vector3) + away * 0.45
				var to5 := _flat(spot - global_position)
				if to5.length() > 0.15:
					want_dir = atan2(-to5.x, -to5.z)
					want_speed = TROT * 0.6
			# peeps out at her now and then
			_look = pl.global_position + Vector3(0, 0.3, 0) if pl and fposmod(state_t, 2.0) < 1.0 else null
			tail_h = -0.2
			tail_w = 0.5
			if state_t <= 0.0:
				_go("stand", 2.0)
		"thump":
			# old: only thumps its tail
			lie_want = 1.0
			tail_h = -0.2
			tail_w = 1.0
			_look = pl.global_position + Vector3(0, 0.3, 0) if pl else null
			if state_t <= 0.0:
				_go("sun", 6.0)
	# she comes too near outside a greeting: it gives way (round her, along its patch), unhurried
	if pl and greet_t <= 0.0 and d_pl < _snout + 1.5:
		lie_want = 0.0
		_sitting = false
		var away := -to_pl.normalized() if d_pl > 0.01 else Vector3(1, 0, 0)
		var probe := _clamp_patch(global_position + away * 0.6, 0.15)
		if _flat(probe - pl.global_position).length() < _snout + 0.3:
			# the edge is behind it: step round her instead, on the side with more patch
			var side := Vector3(-away.z, 0, away.x)
			if _flat(global_position + side - patch).length() > _flat(global_position - side - patch).length():
				side = -side
			away = (away * 0.3 + side).normalized()
		want_dir = atan2(-away.x, -away.z)
		want_speed = maxf(want_speed, lerpf(TROT, WALK, clampf((d_pl - _snout) / 1.5, 0.0, 1.0)))
		_look = pl.global_position + Vector3(0, 0.3, 0)
	_move(dt, want_speed, want_dir)
	_keep_apart(pl)
	_lie = move_toward(_lie, lie_want, dt * 1.5)
	if state != "sniff" and state != "circle" and state != "come_round":
		body.head_extra = body.head_extra.lerp(Vector3.ZERO, minf(1.0, dt * 4.0))
	_wag = lerpf(_wag, tail_w, minf(1.0, dt * 3.0))
	_ch = {"tail_height": tail_h, "tail_wag": _wag, "tail_rate": 2.0 + 5.0 * float(t["lively"]) * _wag, "ear_l": ears, "ear_r": ears,
		"ear_alert": alert, "lie": _lie, "bow": bow, "blink": 1.0 if fposmod(Time.get_ticks_msec() * 0.001 + hash(name) % 7, 4.0) < 0.12 else 0.0}
	if _look is Vector3:
		_ch["look"] = _look
	body.set_channels(_ch)
	body.animate(dt, speed, clampf(_wag, 0.0, 1.0), _sitting, false, false)

func _answer() -> void:
	var t: Dictionary = K["temper"]
	if is_tiny():
		_go("yap", 1.8)
	elif is_old():
		_go("thump", 5.0)
	elif is_shy():
		_go("shy", 10.0)
	else:
		_go("bow", 1.2)

func _run_off() -> void:
	# a point inside the patch, away from her
	var pl := _player()
	var away := Vector3(0, 0, 1)
	if pl:
		away = _flat(global_position - pl.global_position).normalized()
		if away.length() < 0.1:
			away = Vector3(1, 0, 0)
	var p := global_position + away.rotated(Vector3.UP, _rng.randf_range(-0.8, 0.8)) * _rng.randf_range(1.8, 2.8)
	goal = _clamp_patch(p, 0.3)
	_go("run", 3.0)

func _pick_goal() -> void:
	var a := _rng.randf_range(-PI, PI)
	var r := sqrt(_rng.randf()) * radius * 0.85
	var c: Vector3 = patch
	if owner_spot is Vector3 and _rng.randf() < 0.4:
		c = owner_spot
		r = minf(r, 1.2)
	goal = _clamp_patch(c + Vector3(sin(a), 0, cos(a)) * r, 0.2)

## The nearest legs to hide behind: its owner's, else the nearest person (group greetable, not a dog).
func _legs():
	if owner_spot is Vector3:
		return owner_spot
	var best = null
	var bd := 6.0
	for n in get_tree().get_nodes_in_group("greetable"):
		if n == self or n.is_in_group("town_dog") or not (n is Node3D):
			continue
		var d := (n as Node3D).global_position.distance_to(global_position)
		if d < bd:
			bd = d
			best = (n as Node3D).global_position
	if best == null:
		# no one: behind the middle of its own patch, away from her
		best = patch
	return _clamp_patch(best, 0.5)

func _clamp_patch(p: Vector3, margin: float) -> Vector3:
	var o := _flat(p - patch)
	var lim := maxf(0.1, radius - margin)
	if o.length() > lim:
		o = o.normalized() * lim
	return Vector3(patch.x + o.x, p.y, patch.z + o.z)

func _move(dt: float, want_speed: float, want_dir: float) -> void:
	var turn := deg_to_rad(float(K["gait"]["turn"]))
	if want_speed > 0.05 or state in ["notice", "circle", "bow", "wait_chase", "shy", "come_round", "yap"]:
		var face := want_dir
		if _look is Vector3 and want_speed < 0.05:
			var tl := _flat((_look as Vector3) - global_position)
			face = atan2(-tl.x, -tl.z)
		var diff := wrapf(face - heading, -PI, PI)
		heading = wrapf(heading + clampf(diff, -turn * dt, turn * dt), -PI, PI)
	speed = move_toward(speed, want_speed, dt * 6.0)
	var fwd := Vector3(-sin(heading), 0, -cos(heading))
	if state == "shy" and want_speed > 0.0:
		fwd = -fwd     # it backs away, still facing her
	var p := global_position + fwd * speed * dt
	# its patch holds it; a dog that is outside (sent to meet her) is never snapped back: it may only
	# come nearer home, and a trot up to her leaves the patch freely
	if state != "trot_up":
		var on := _flat(p - patch).length()
		var oo := _flat(global_position - patch).length()
		if on > radius:
			if oo <= radius:
				p = _clamp_patch(p, 0.0)
			elif on > oo:
				p = Vector3(global_position.x, p.y, global_position.z)
	p.y = _ground_y(p)
	global_position = p
	rotation.y = heading

var _gy_t := 0.0
var _gy := 0.0
func _ground_y(p: Vector3) -> float:
	_gy_t -= get_physics_process_delta_time()
	if _gy_t <= 0.0 and is_inside_tree() and get_world_3d():
		_gy_t = 0.25
		var q := PhysicsRayQueryParameters3D.create(p + Vector3(0, 1.0, 0), p + Vector3(0, -2.0, 0), 1)
		var hit := get_world_3d().direct_space_state.intersect_ray(q)
		_gy = hit["position"].y if not hit.is_empty() else patch.y
	return _gy

## Never within a snout of the player's dog except while greeting her: it is moved back.
func _keep_apart(pl: Node3D) -> void:
	if pl == null or greet_t > 0.0:
		return
	var o := _flat(global_position - pl.global_position)
	if o.length() < _snout:
		# the nearest place in its patch a snout from her (the patch edge may rule out straight back)
		var best := global_position
		var bd := INF
		for k in 24:
			var a := TAU * k / 24.0
			var c := _clamp_patch(pl.global_position + Vector3(sin(a), 0, cos(a)) * (_snout + 0.02), 0.0)
			if _flat(c - pl.global_position).length() < _snout:
				continue
			var dd := _flat(c - global_position).length()
			if dd < bd:
				bd = dd
				best = c
		if bd == INF:
			# she stands in the middle of a patch smaller than a snout: the far side of it
			best = _clamp_patch(patch + (patch - pl.global_position).normalized() * radius, 0.0)
		best.y = global_position.y
		global_position = best

func _bark() -> void:
	barks += 1
	body.do_bark()
	barked.emit(DogKinds.bark_pitch(kind_id))

func snout() -> float:
	return _snout

func snapshot() -> Dictionary:
	return {"kind": kind_id, "state": state, "pos": [snappedf(global_position.x, 0.01), snappedf(global_position.z, 0.01)],
		"from_patch": snappedf(_flat(global_position - patch).length(), 0.01), "hellos": hellos, "barks": barks}
