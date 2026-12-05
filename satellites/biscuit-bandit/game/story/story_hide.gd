class_name StoryHide
extends Node
## HIDE AND SEEK WITH THE CAT (STORY lane, the book's M12; the mission's beats are
## data in StoryData.MISSIONS["hide_seek"], this is the game itself).
## A friend cat on its wall, a soft bark from the foot of the wall: it slow-blinks
## and jumps down ("Mrrp!"). The dog counts to three facing the wall while the
## camera swings round to her face; the cat runs off and hides in one of the
## turn's spots (never the last one twice). The cat's fresh smell is a green
## ribbon from the wall to it: the SNIFF button glides into the dog's eyes to see
## it (the SNIFF lane's ribbons and eye camera, used as they are). Within 1.5 m,
## sit or bark softly: "Mew!", found; it pats her nose and runs back to the foot
## of its wall to go again. Three finds: it rubs along her, "Purr" (cat to best
## friend, the stamp "Found you").
## A bark or a run near its spot: it slips away to another (a rustle, "Prrt!").
## Turns: low spots; high spots (look up); turned round: the cat counts and the
## dog hides: keep still in a hiding place for 20 s and she wins.

const ScentScript := preload("res://snout/scent.gd")
const SnoutCamScript := preload("res://snout/snout_cam.gd")

const ASK_R := 1.9                 # how near the foot of its wall the bark must be
const FIND_R := 1.5
const COUNT_S := 3.0
const COUNT_BACK := 1.5            # she counts this far from the wall (the camera goes between)
const CAT_COUNT_S := 7.0           # the cat counts longer (a dog needs time to hide)
const HOLD_S := 20.0               # turned round: keep still this long in a hiding place
const BORED_S := 90.0              # nobody comes: the cat goes back up its wall
const WAIT_S := 35.0               # between rounds, nobody comes back to the wall
const RUN := 3.4                   # the cat's run, m/s
const WALL_FOOT := Vector3(4.0, 0.0, -3.2)       # under its sunny spot, on her side
## Where the cat hides: the spot (its feet), the way it runs there (from the foot of its
## wall) and whether a person there has something to say about it.
const SPOTS := {
	"butt": {"at": Vector3(2.45, 0.0, -7.02), "via": [Vector3(3.3, 0, -3.8), Vector3(3.3, 0, -7.2)], "low": true},
	"veg": {"at": Vector3(4.28, 0.3, -6.45), "via": [Vector3(3.3, 0, -3.8), Vector3(3.6, 0, -5.6)], "low": true},
	"bench": {"at": Vector3(-4.2, 0.0, -3.5), "via": [Vector3(2.0, 0, -2.2), Vector3(-2.6, 0, -2.6)], "low": true},
	"pots": {"at": Vector3(-2.75, 0.0, -4.05), "via": [Vector3(2.0, 0, -2.2), Vector3(-1.8, 0, -2.9)], "low": true},
	"bunker": {"at": Vector3(-4.0, 0.0, -10.62), "via": [Vector3(3.3, 0, -3.8), Vector3(3.3, 0, -8.6), Vector3(0.0, 0, -9.6), Vector3(-2.9, 0, -10.75)], "low": true},
	"kennel": {"at": Vector3(9.22, 0.0, -4.5), "via": [Vector3(4.65, 1.25, -3.6), Vector3(5.5, 0, -3.8), Vector3(8.4, 0, -4.4)], "low": true},
	"butt_top": {"at": Vector3(2.42, 0.9, -6.3), "via": [Vector3(3.3, 0, -3.8), Vector3(3.2, 0, -6.2)], "low": false},
	"sill": {"at": Vector3(2.05, 0.97, -6.0), "via": [Vector3(3.3, 0, -3.8), Vector3(2.9, 0, -5.9)], "low": false, "says": "Oh! Hello, puss"},
	"bunker_top": {"at": Vector3(-4.0, 0.86, -10.0), "via": [Vector3(3.3, 0, -3.8), Vector3(3.3, 0, -8.6), Vector3(0.0, 0, -9.6), Vector3(-3.1, 0, -9.5)], "low": false},
	"kennel_roof": {"at": Vector3(9.6, 1.18, -4.6), "via": [Vector3(4.65, 1.25, -3.6), Vector3(5.5, 0, -3.8), Vector3(8.7, 0, -3.8)], "low": false},
	"wall_far": {"at": Vector3(4.65, 1.25, -8.4), "via": [Vector3(4.65, 1.25, -3.6), Vector3(4.65, 1.25, -6.0)], "low": false},
}
## Turned round: where a dog can hide from the cat (the passage behind the butt, behind the
## coal bunker, in her own kennel, the passage by the vegetable box, behind her bench's end).
const DOG_HIDES := [Vector3(2.75, 0, -7.0), Vector3(-4.0, 0, -10.7), Vector3(9.2, 0, -4.5), Vector3(3.5, 0, -7.3), Vector3(-5.1, 0, -3.5)]
const HIDE_R := 0.95
## Turned round: the way the cat goes looking (it stops and looks at each "check"), a loop
## through the passage, her back garden, her lawn and over its wall to the dog's kennel.
const PATROL := [
	[Vector3(3.3, 0, -3.8), false], [Vector3(3.3, 0, -6.5), true], [Vector3(3.3, 0, -8.6), false], [Vector3(0.0, 0, -9.6), false],
	[Vector3(-2.8, 0, -9.7), true], [Vector3(0.0, 0, -9.6), false], [Vector3(3.3, 0, -8.6), false], [Vector3(3.3, 0, -3.8), false],
	[Vector3(2.0, 0, -2.2), false], [Vector3(-2.6, 0, -2.6), false], [Vector3(-4.4, 0, -2.8), true], [Vector3(-2.6, 0, -2.6), false],
	[Vector3(2.0, 0, -2.2), false], [Vector3(4.0, 0, -3.2), false], [Vector3(4.65, 1.25, -3.6), false], [Vector3(5.5, 0, -3.8), false],
	[Vector3(8.3, 0, -4.2), true], [Vector3(5.5, 0, -3.8), false], [Vector3(4.65, 1.25, -3.6), false], [Vector3(4.0, 0, -3.2), false]]
var patrol_i := 0
var look_t := 0.0

var story: Node                    # StoryMain
var dog: Dog
var cat: StoryCat
var state := "idle"                # idle count hiding seek found between done | turned: cat_count cat_seek
var t := 0.0
var turn_id := "low"
var finds := 0
var need := 3
var spot_id := ""
var last_spot := ""
var path: Array = []               # the cat's way to its spot (points), and where it is along it
var path_i := 0
var seg_k := 0.0                   # how far along the current piece of the path
var won := false
var slips := 0
var found_n := 0
var rounds := 0
var seen_spots: Array = []         # every spot chosen (rule tests: each round fresh)
var hold_t := 0.0
var cat_check_i := 0
var caught_by_cat := 0
var log: Array = []
# the sniff view
var scent: Node3D
var ribbon_on := false
var scam: Camera3D
var sniffing := false
var sniff_t := 0.0
var sniff_count := 0
var count_label: Label3D
var rng := RandomNumberGenerator.new()

func setup(s: Node) -> void:
	story = s
	dog = s.dog
	cat = s.cat
	rng.seed = int(Time.get_unix_time_from_system()) & 0xffff
	scent = ScentScript.new()
	scent.name = "CatScent"
	add_child(scent)
	scam = SnoutCamScript.new()
	scam.name = "SniffCam"
	scam.follow = s.cam
	scam.dog = dog
	add_child(scam)
	count_label = Label3D.new()
	count_label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	count_label.font_size = 64
	count_label.pixel_size = 0.0018
	count_label.outline_size = 26
	count_label.outline_modulate = Color(0.15, 0.1, 0.08)
	count_label.modulate = Color(1.0, 0.9, 0.55)
	count_label.visible = false
	add_child(count_label)

func _note(s: String) -> void:
	log.append("%.1f %s" % [story.game_t, s])
	if log.size() > 30:
		log.pop_front()

func set_turn(turn: Dictionary) -> void:
	turn_id = str(turn.get("id", "low"))
	need = int(turn.get("finds", 3))

# ---------------------------------------------------------------- asking, counting
## The dog barked softly at p: at the foot of a friend cat's wall, that asks for the game.
func ask(at: Vector3) -> bool:
	if state != "idle" or story.level("cat") < 2:
		return false
	if not story.may_hide_seek():
		return false
	# at the foot of its wall, the cat up on it or (a best friend comes down to her) beside her
	if Vector2(at.x - WALL_FOOT.x, at.z - WALL_FOOT.z).length() > ASK_R + 0.3:
		return false
	if not (cat.mode == "wall" or (cat.mode in ["rub", "follow"] and Vector2(cat.p.x - at.x, cat.p.z - at.z).length() < 3.0)):
		return false
	won = false
	finds = 0
	_note("asked")
	cat.say("Mrrp!", 1.4)
	if turn_id == "turned":
		_cat_counts()
	else:
		_start_count()
	return true

func _start_count() -> void:
	state = "count"
	t = 0.0
	rounds += 1
	dog.sitting = true
	dog.speed = 0.0
	dog.velocity = Vector3.ZERO
	# she faces the wall; the camera swings round to her face (the dog lane's set shot, 1.05 m
	# in front of her): she first hops back to where that camera fits between her and the bricks
	dog.heading = -PI * 0.5
	dog.rotation.y = dog.heading
	var at := Vector3(CornerWorld.CAT_WALL_X.x - COUNT_BACK, dog.global_position.y, clampf(dog.global_position.z, -4.2, 1.5))
	if dog.global_position.x > at.x + 0.05 and not DogVerbs.hopping(dog):
		DogVerbs.hop_to(dog, at)
	if story.cam.has_method("snap"):
		story.cam.shot = {"yaw_off": PI, "boom": 1.05, "h": 0.55, "look_h": 0.42, "fov": 52.0, "look_at_lens": true}
	if dog.has_method("set_mood"):
		dog.set_mood("excited", 1.0, COUNT_S + 1.0)
	# the cat goes to its spot while she counts (never the last one)
	_choose_spot()
	cat.mode = "hs"
	cat.t = 0.0
	_note("count, cat to " + spot_id)

func _choose_spot() -> void:
	var low := turn_id != "high"
	var pool: Array = []
	# not under her bench while she sits on it (it would hide inside her skirt), nor on her sill while she is out
	var lady_out: bool = str(story.lady.plan) in ["bench", "out", "in"]
	for k in SPOTS:
		if bool(SPOTS[k]["low"]) == low and k != last_spot and k != spot_id:
			if lady_out and k == "bench":
				continue
			pool.append(k)
	spot_id = pool[rng.randi_range(0, pool.size() - 1)]
	last_spot = spot_id
	seen_spots.append(spot_id)
	path = [cat.p]
	if cat.p.y > 0.6 and not (SPOTS[spot_id]["via"][0] as Vector3).y > 0.6:
		path.append(Vector3(WALL_FOOT.x, 0.0, cat.p.z))       # down off its wall first
	for q in SPOTS[spot_id]["via"]:
		path.append(q)
	path.append(SPOTS[spot_id]["at"])
	path_i = 0
	seg_k = 0.0
	_build_ribbon()

## The cat's fresh smell: from where it left the wall, along its way, to its spot.
func _build_ribbon() -> void:
	for k in scent.meshes:
		(scent.meshes[k] as Node).queue_free()
	scent.meshes.clear()
	scent.mats.clear()
	scent.ribbons.clear()
	var R = ScentScript.Ribbon
	var r = R.new()
	r.name = "cat"
	r.kind = "animal"
	var way: Array = []
	for i in range(path.size() - 1, -1, -1):
		var q: Vector3 = path[i]
		way.append(Vector3(q.x, 0, q.z))
	r.pts = ScentScript.trail(way, 0.14, 3.0)
	var at: Vector3 = SPOTS[spot_id]["at"]
	# up high: the ribbon climbs to where it sits
	if at.y > 0.4:
		var up := PackedVector3Array()
		for i in 5:
			up.append(Vector3(at.x, 0.14 + at.y * i / 4.0, at.z))
		up.reverse()
		up.append_array(r.pts)
		r.pts = up
	r.source = at
	r.source_r = FIND_R
	scent.add_ribbon(r)
	scent.build()
	ribbon_on = true

## Turned round: the cat counts on its wall, slow-blinking; the dog hides.
func _cat_counts() -> void:
	state = "cat_count"
	t = 0.0
	rounds += 1
	hold_t = 0.0
	cat_check_i = 0
	cat.mode = "hs"
	cat.t = 0.0
	_note("cat counts")

# ---------------------------------------------------------------- every frame
func tick(dt: float) -> void:
	t += dt
	_sniff_tick(dt)
	match state:
		"count":
			var n := int(t) + 1
			count_label.visible = t < COUNT_S
			count_label.text = str(mini(n, 3))
			count_label.global_position = dog.global_position + Vector3(0, 1.05, 0)
			dog.sitting = true
			if t >= COUNT_S:
				count_label.visible = false
				story.cam.shot = null
				dog.sitting = false
				if dog.has_method("set_mood"):
					dog.set_mood("curious", 1.0, 4.0)
				state = "seek"
				t = 0.0
				_note("seek")
		"seek":
			# found: near it, then a sit or a soft bark (on_sit / on_bark)
			if t > BORED_S:
				_give_up("Mew")
			elif cat.mode == "hs" and path_i >= path.size() - 1:
				# a run near its spot: it slips away to another
				var at: Vector3 = SPOTS[spot_id]["at"]
				var d := Vector2(dog.global_position.x - at.x, dog.global_position.z - at.z).length()
				if DogVerbs.running(dog) and d < 3.5:
					_slip()
				elif d < FIND_R and DogVerbs.sitting(dog):
					_found()
		"found":
			if t > 1.6 and cat.mode == "hs" and path_i >= path.size() - 1:
				if finds >= need:
					_win()
				else:
					state = "between"
					t = 0.0
					_note("between")
		"between":
			# the next round starts when she comes back to the foot of the wall
			if Vector2(dog.global_position.x - WALL_FOOT.x, dog.global_position.z - WALL_FOOT.z).length() < ASK_R and dog.ground_speed < 1.2:
				_start_count()
			elif t > WAIT_S:
				_give_up("Mew")
		"cat_count":
			count_label.visible = true
			count_label.text = str(mini(int(t * 10.0 / CAT_COUNT_S) + 1, 10))
			count_label.global_position = cat.p + Vector3(0, 0.9, 0)
			if t >= CAT_COUNT_S:
				count_label.visible = false
				cat.say("Ready or not!", 1.6)
				state = "cat_seek"
				t = 0.0
				patrol_i = 0
				look_t = 0.0
				path = [cat.p, Vector3(WALL_FOOT.x, 0.0, cat.p.z), PATROL[0][0]]
				path_i = 0
				seg_k = 0.0
				_note("cat seeks")
		"cat_seek":
			_cat_seek(dt)

## The dog sat or barked softly: if the cat is near and hidden, found.
func on_dog_signal(soft: bool) -> void:
	if state == "seek" and path_i >= path.size() - 1:
		var at: Vector3 = SPOTS[spot_id]["at"]
		var d := Vector2(dog.global_position.x - at.x, dog.global_position.z - at.z).length()
		if d < FIND_R and soft:
			_found()
		elif not soft and d < 6.0:
			_slip()                    # a loud bark near it: off it goes
	elif state == "cat_seek" and Vector2(cat.p.x - dog.global_position.x, cat.p.z - dog.global_position.z).length() < 6.0:
		_caught("a bark")              # any bark, soft or loud, gives her away when it is near

const NOSE_S := 1.6                     # found: it stays nose to nose this long before it runs back
var nose_t := 0.0
func _found() -> void:
	finds += 1
	found_n += 1
	state = "found"
	t = 0.0
	ribbon_on = false
	_set_sniff(false)
	cat.say("Mew!", 1.4)
	story.sfx.play("squeak", -4.0)
	_note("found %d at %s" % [finds, spot_id])
	# it pats her nose, then runs back to the foot of its wall
	nose_t = 0.0
	var nose := dog.global_position + dog.forward() * 0.55
	path = [cat.p, Vector3(nose.x, 0.0, nose.z)]
	var back: Array = (SPOTS[spot_id]["via"] as Array).duplicate()
	back.reverse()
	for q in back:
		if (q as Vector3).y < 0.6:
			path.append(q)
	path.append(WALL_FOOT)
	path_i = 0
	seg_k = 0.0
	DogVerbs.greet(dog, 1.6, cat.p + Vector3(0, 0.3, 0))
	if spot_id == "sill" and story.lady.plan == "table":
		story.lady.say(str(SPOTS["sill"]["says"]), 1.8)

func _slip() -> void:
	slips += 1
	cat.say("Prrt!", 1.0)
	story.sfx.play("rustle", -6.0)
	var from := cat.p
	_choose_spot()
	path[0] = from
	_note("slipped to " + spot_id)

func _win() -> void:
	won = true
	state = "done"
	t = 0.0
	cat.say("Purr", 2.4)
	_note("won")
	cat.mode = "rub"
	cat.t = 0.0

func _give_up(s: String) -> void:
	cat.say(s, 1.2)
	state = "idle"
	ribbon_on = false
	count_label.visible = false
	if story.cam.get("shot") != null:
		story.cam.shot = null
	cat._to_wall()
	_note("gave up")

## Turned round: the cat checks the hiding places one by one; she wins if she keeps
## still in one until the cat gives up; a bark or a run while it is near finds her.
func _cat_seek(dt: float) -> void:
	var hid := hiding_spot()
	if t > 3.0 and hid < 0:
		_caught("out in the open")
		return
	if hid >= 0 and DogVerbs.quiet(dog):
		hold_t += dt
	if hid >= 0 and not DogVerbs.quiet(dog) and Vector2(cat.p.x - dog.global_position.x, cat.p.z - dog.global_position.z).length() < 5.0:
		_caught("a noise")
		return
	if hold_t >= HOLD_S:
		won = true
		state = "done"
		t = 0.0
		cat.say("Mew?", 1.6)
		_note("dog won, hid at %d" % hid)
		cat.mode = "rub"
		cat.t = 0.0
		DogVerbs.greet(dog, 2.0)

func _caught(why: String) -> void:
	caught_by_cat += 1
	cat.say("Mew!", 1.4)
	_note("cat found her: " + why)
	state = "idle"
	cat._to_wall()

func hiding_spot() -> int:
	for i in DOG_HIDES.size():
		var h: Vector3 = DOG_HIDES[i]
		if Vector2(dog.global_position.x - h.x, dog.global_position.z - h.z).length() < HIDE_R:
			return i
	return -1

## Called from the cat's tick while it is in mode "hs": run along the path, then hide.
func cat_tick(c: StoryCat, dt: float) -> bool:
	if state in ["cat_count"]:
		c.p = c.spot
		c.cy = StoryCat.REST_YAW + PI
		c.model.rotation.x = 0.0
		return false
	if state == "cat_seek":
		# along its patrol, stopping to look at each hiding place; it walks, it does not run
		if look_t > 0.0:
			look_t -= dt
			return false
		if path_i >= path.size() - 1:
			var was: Array = PATROL[patrol_i]
			if bool(was[1]) and look_t <= 0.0 and path.size() == 2:
				look_t = 1.4
				c.say("Mew?", 0.9)
			patrol_i = (patrol_i + 1) % PATROL.size()
			path = [c.p, PATROL[patrol_i][0]]
			path_i = 0
			seg_k = 0.0
			return false
		return _move_along(c, dt, 1.6)
	# found: at her nose it stops for a boop and a slow blink (the moment the player sees),
	# then runs back to its wall
	if state == "found" and path_i == 1 and nose_t < NOSE_S:
		if nose_t <= 0.0:
			# nose to nose NOW (the dog lane's hello pose: within 1 m it also swings the lens to her side,
			# so the player sees them both; at the find the cat was still at its spot, too far for it)
			DogVerbs.greet(dog, NOSE_S + 0.4, c.p + Vector3(0, 0.3, 0))
		nose_t += dt
		var tn := dog.global_position - c.p
		c.cy = atan2(-tn.x, -tn.z)
		c.tail.rotation.x = -0.8
		return false
	if path_i >= path.size() - 1:
		# hidden (or waiting at the foot of its wall between rounds): low, the tail flicking
		c.model.rotation.x = 0.2 if state == "seek" else 0.0
		c.tail.rotation.z = sin(t * 3.0) * 0.5
		if state == "between":
			var tdog := dog.global_position - c.p
			c.cy = atan2(-tdog.x, -tdog.z)
		return false
	return _move_along(c, dt, RUN)

func _move_along(c: StoryCat, dt: float, spd: float) -> bool:
	var a: Vector3 = path[path_i]
	var b: Vector3 = path[path_i + 1]
	var seg := b - a
	var L := maxf(0.01, seg.length())
	seg_k = minf(1.0, seg_k + spd * dt / L)
	var k := seg_k
	var hh := 0.3 if absf(b.y - a.y) > 0.2 else 0.0
	c.p = a.lerp(b, k) + Vector3(0, 4.0 * hh * k * (1.0 - k), 0)
	if Vector2(seg.x, seg.z).length() > 0.05:
		c.cy = atan2(-seg.x, -seg.z)
	if k >= 1.0:
		path_i += 1
		seg_k = 0.0
		c.p = b
	return true

# ---------------------------------------------------------------- the sniff view
func toggle_sniff() -> void:
	_set_sniff(not sniffing)

func _set_sniff(on: bool) -> void:
	if on == sniffing:
		return
	if on and get_viewport().get_camera_3d() != story.cam:
		return                         # her room's camera, the glance, the opening look: not now
	sniffing = on
	scam.want = on
	if on:
		sniff_count += 1
		sniff_t = 0.0
		scent.reveal_t = 0.0
		scam.current = true
		dog.sitting = false

func _sniff_tick(dt: float) -> void:
	sniff_t += dt
	scam.tick(dt)
	if not sniffing and scam.k <= 0.0 and scam.current:
		story.cam.current = true
	var show: bool = ribbon_on and (sniffing or float(scam.k) > 0.0)
	if scent.vis.has("animal"):
		scent.vis["animal"] = move_toward(float(scent.vis["animal"]), 1.0 if show else 0.0, dt * 2.5)
		scent.bright["animal"] = 1.0 if sniffing else 0.5
		scent.apply(dt)
	# a long sniff ends by itself; a sprint ends it
	if sniffing and (sniff_t > 12.0 or DogVerbs.running(dog)):
		_set_sniff(false)

func snapshot() -> Dictionary:
	return {"state": state, "turn": turn_id, "finds": finds, "need": need, "spot": spot_id, "won": won, "slips": slips,
		"rounds": rounds, "spots": seen_spots.slice(maxi(0, seen_spots.size() - 8)), "sniffing": sniffing,
		"sniffs": sniff_count, "ribbon": ribbon_on, "hold": snappedf(hold_t, 0.1), "caught": caught_by_cat,
		"cat_at": [snappedf(cat.p.x, 0.01), snappedf(cat.p.y, 0.01), snappedf(cat.p.z, 0.01)], "path_left": path.size() - 1 - path_i,
		"log": log.slice(maxi(0, log.size() - 8))}
