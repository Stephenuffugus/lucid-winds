class_name StoryCat
extends StreetReactor
## THE CAT ON THE WALL (STORY lane), a resident with a friendship level
## (StoryData.RESIDENTS["cat"]). Its sunny spot is on the wall between her
## garden and the dog's yard. What it does depends on the level:
##   0 stranger:  a dog that runs at it (or walks right up) or barks sends it
##                up the wall and away for a while; a dog that comes near slowly
##                is let near (level 1); a dog that SITS near it and waits is a
##                dog it comes down to: it rubs along her (level 2, friends).
##   1 knows you: only a run close by or a bark sends it off.
##   2 friend:    comes down to a soft bark or a sitting dog, follows a little way.
##   3 best:      comes down as soon as the dog is near; waits longer on her step.
## A friend cat led to her front step sits and calls; she comes out to it.
## A fish dropped near it: it eats it (best friend).

const SIT_NEED := 2.5            # seconds sitting near it before it comes down
const NEAR_SIT := 3.6            # how near a sitting dog must be (flat, to the spot)
const AWAY_T := 2.0              # gone this long after a fright (brief 131: back on its wall about 8 s after it bolts, not 20)
const BACK_SPEED := 1.8          # along its wall top home again (was 1.1)
const FOLLOW_SPEED := 3.9
const LEASH := 22.0              # it will not follow further than this from its wall
const CALL_GAP := 2.4
const CALL_MAX := 12.0           # calls this long with nobody coming, then goes home
const USE_CAST := true          # wear the CAST lane's cat (cast_adapter.gd); false: the story's own cat of shapes
const SIZE := 1.6              # the cat drawn this many times its old size (two thirds of the dog)
const HELLO_T := 1.3            # nose to nose this long before it rubs along her
const PLAY_T := 7.0             # the chase round the lawn lasts this long
const REST_YAW := 2.6            # on its wall it looks south-west, over her garden

var story: Node                  # StoryMain
var corner: CornerWorld
var spot := CornerWorld.SUN_SPOT
var cat: Node3D
var model: Node3D
var tail: Node3D
var bubble: Label3D
var mode := "wall"               # wall puff flee away back down rub follow to_step call fussed home up to_fish eat
var next_mode := ""
var t := 0.0
var p := Vector3.ZERO            # where the cat is (its feet)
var cy := 0.0                    # the cat's yaw
var sit_t := 0.0
var quiet_t := 0.0
var far_t := 0.0
var stuck_t := 0.0
var call_t := 0.0
var bubble_t := 0.0
var hop_a := Vector3.ZERO
var hop_b := Vector3.ZERO
var hop_k := 0.0
var fish: StreetCarry = null
var counts := {"spooks": 0, "comes": 0, "rubs": 0, "calls": 0, "fish": 0, "homes": 0}
var bark_forgiven := false
var walk_ph := 0.0
var cast: StoryCastAdapter = null
var play_c := Vector3.ZERO       # the middle of the lawn they chase round
var play_dir := 1.0
var play_a := Vector3.ZERO
var play_b := Vector3.ZERO
var dodge_cd := 0.0
const PLAY_R := 1.9
const LAWN := Rect2(-5.4, -2.4, 7.4, 2.9)   # the open part of her front lawn (x, z) a chase stays inside

func build() -> void:
	reset_after = 0.0
	cat = Node3D.new()
	add_child(cat)
	model = Node3D.new()
	cat.add_child(model)
	# A TUXEDO cat (black, with one strong white blaze: face, bib and socks), so it reads at
	# six metres on a phone against the red-brown wall, the green lawn and the ginger dog.
	# SCALE: about two thirds of the dog's length (0.55 m nose to rump), sat tall on its wall.
	# Until the CAST lane's cat is ready ("Biscuit Bandit cast: CAT READY"), this is the cat.
	var fur := Color(0.13, 0.12, 0.13)
	var dark := Color(0.06, 0.06, 0.07)
	var white := Color(0.97, 0.95, 0.9)
	cat.scale = Vector3.ONE * SIZE
	model.add_child(StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.11, Vector3(0, 0.16, 0.02), fur, Vector3(0.8, 1.15, 1.25), 10, 5)
		g.sphere(0.075, Vector3(0, 0.19, -0.085), white, Vector3(0.95, 1.35, 0.6), 8, 4)
		g.sphere(0.1, Vector3(0, 0.24, 0.07), dark, Vector3(0.82, 0.5, 1.0), 8, 4)
		g.sphere(0.078, Vector3(0, 0.32, -0.06), fur, Vector3.ONE, 10, 5)
		# the blaze: a white muzzle and a white stripe up between the eyes
		g.sphere(0.042, Vector3(0, 0.297, -0.122), white, Vector3(1.25, 0.85, 0.8), 6, 3)
		g.sphere(0.03, Vector3(0, 0.35, -0.118), white, Vector3(0.45, 1.3, 0.5), 5, 3)
		g.sphere(0.012, Vector3(0, 0.312, -0.157), Color(0.9, 0.5, 0.58), Vector3.ONE, 4, 2)
		for sx in [-0.042, 0.042]:
			g.cyl(0.032, 0.07, Vector3(sx, 0.405, -0.05), fur, 0.003, 4)
			g.cyl(0.017, 0.048, Vector3(sx, 0.4, -0.056), Color(0.9, 0.62, 0.62), 0.002, 4)
			g.sphere(0.021, Vector3(sx * 0.82, 0.338, -0.126), Color(0.86, 0.9, 0.3), Vector3.ONE, 6, 3)
			g.sphere(0.01, Vector3(sx * 0.82, 0.338, -0.144), Color(0.03, 0.03, 0.03), Vector3(0.6, 1.5, 0.6), 4, 2)
			g.sphere(0.005, Vector3(sx * 0.82 + 0.006, 0.346, -0.146), Color(1, 1, 1), Vector3.ONE, 3, 2)
		for lx in [-0.05, 0.05]:
			g.cyl(0.022, 0.12, Vector3(lx, 0.06, -0.08), fur, -1.0, 6)
			g.sphere(0.026, Vector3(lx, 0.016, -0.1), white, Vector3(1, 0.8, 1.3), 6, 3)
			g.cyl(0.026, 0.12, Vector3(lx, 0.06, 0.1), fur, -1.0, 6)
			g.sphere(0.028, Vector3(lx, 0.016, 0.08), white, Vector3(1, 0.8, 1.3), 6, 3)))
	tail = Node3D.new()
	tail.position = Vector3(0, 0.14, 0.15)
	model.add_child(tail)
	tail.add_child(StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.024, 0.3, Vector3(0, 0.15, 0), fur, 0.02, 6)
		g.sphere(0.026, Vector3(0, 0.3, 0), white, Vector3(1, 1.4, 1), 5, 3)))
	# its shadow from two cheap shapes (the budget); the cat itself casts none
	ShadowProxy.for_figure(model, [[Vector3(0, 0.17, 0.02), Vector3(0.09, 0.13, 0.14)], [Vector3(0, 0.33, -0.06), Vector3(0.075, 0.08, 0.075)]], model)
	bubble = Label3D.new()
	bubble.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	bubble.position = Vector3(0, 0.62, 0)
	bubble.font_size = 48
	bubble.pixel_size = 0.0017
	bubble.outline_size = 24
	bubble.outline_modulate = Color(0.15, 0.1, 0.08)
	bubble.no_depth_test = false           # a cat's purr is not heard through her walls
	bubble.render_priority = 3
	bubble.outline_render_priority = 2
	bubble.visible = false
	cat.add_child(bubble)
	if USE_CAST:
		cast = StoryCastAdapter.new()
		if cast.wear(cat):
			model.visible = false
			cat.scale = Vector3.ONE           # the cast's cat has its own size (two thirds of the dog)
			bubble.pixel_size = 0.0026
			bubble.position = Vector3(0, 0.72, 0)
		else:
			cast = null
	_to_wall()

## Something happened at p (a small thing, the birds going up): a cat on its wall
## near enough turns its head to it; birds get it CHATTERING, low on the wall, tail going.
var watch_t := 0.0
var watch_at := Vector3.ZERO
var chatter_t := 0.0
func notice(q: Vector3, kind: String) -> void:
	if mode != "wall" or Vector2(q.x - p.x, q.z - p.z).length() > 12.0:
		return
	watch_t = 2.5
	watch_at = q
	counts["notices"] = int(counts.get("notices", 0)) + 1
	if kind == "birds":
		chatter_t = 3.0
		counts["chatters"] = int(counts.get("chatters", 0)) + 1
		say("Ek ek ek", 1.6)

func level() -> int:
	return story.level("cat")

func _to_wall() -> void:
	mode = "wall"
	t = 0.0
	p = spot
	cy = REST_YAW                   # looking out over her garden to the street, in the sun
	cat.visible = true
	sit_t = 0.0
	quiet_t = 0.0

func say(s: String, d := 1.4) -> void:
	bubble.text = StoryWords.t(s)
	bubble.visible = true
	bubble_t = d

func on_bark(at: Vector3, radius: float) -> void:
	var d := Vector2(at.x - p.x, at.z - p.z).length()
	if mode == "wall":
		if level() >= 2 and DogVerbs.bark_soft(dog) and d < 15.0:
			say("Mew", 1.0)
			_come_down("rub")
		elif level() >= 2:
			say("Mew", 1.0)      # a friend: a loud bark only turns its ears
			if d < 15.0:
				_come_down("rub")
		elif d < minf(radius, 9.0):
			# (brief 139, the clumsy player) in the evening a stranger cat forgives ONE bark: its ears go flat, it
			# stays on its wall (a child tries a bark first); the second one sends it off as before
			if story.get("evening") != null and not bark_forgiven:
				bark_forgiven = true
				counts["forgiven"] = int(counts.get("forgiven", 0)) + 1
				say("Mrrp?", 1.2)
			else:
				_spook()
	elif mode == "follow":
		if level() >= 2 and d < 3.5 and DogVerbs.bark_soft(dog) and story.has_method("may_play") and story.may_play():
			start_play()
		else:
			say("Mew", 0.8)

## A friend cat and a dog that barks softly at it, standing still: she gives it a
## PLAY BOW, and it answers: a crouch, a pounce, then a chase round her lawn for a
## few seconds, always just ahead of the dog, doubling back when she gets close.
## The first thing in the game that is only play.
func start_play() -> void:
	mode = "play"
	t = 0.0
	counts["plays"] = int(counts.get("plays", 0)) + 1
	DogVerbs.play_bow(dog, p + Vector3(0, 0.15, 0))
	say("Mrrp", 1.0)
	var c := (p + dog.global_position) * 0.5
	c.x = clampf(c.x, LAWN.position.x + PLAY_R, LAWN.end.x - PLAY_R)
	c.z = clampf(c.z, LAWN.position.y + 0.2, LAWN.end.y - 0.2)
	play_c = Vector3(c.x, 0.0, c.z)
	play_dir = 1.0 if fposmod(counts["plays"], 2) == 1 else -1.0
	dodge_cd = 0.0

## (step 10) A dog running AT it, not past it: a trot out of her own basket by its wall, or along
## the pavement, no longer sends a stranger cat off (every new player's first steps did).
func _running_at() -> bool:
	var v: Vector3 = dog.velocity
	v.y = 0.0
	var to := Vector3(p.x - dog.global_position.x, 0.0, p.z - dog.global_position.z)
	if v.length() < 0.1 or to.length() < 0.01:
		return false
	return v.normalized().dot(to.normalized()) > 0.8       # within about 35 degrees of straight at it

func _spook() -> void:
	mode = "puff"
	t = 0.0
	counts["spooks"] += 1
	street.sfx.play("hiss")
	say("Hiss", 0.8)

func _come_down(after: String) -> void:
	counts["comes"] += 1
	var side := dog.global_basis.x.normalized()
	var to := dog.global_position + side * 0.55 + dog.forward() * 0.1
	# land on the dog's side of the wall
	if dog.global_position.x < CornerWorld.CAT_WALL_X.x:
		to.x = minf(to.x, CornerWorld.CAT_WALL_X.x - 0.25)
	else:
		to.x = maxf(to.x, CornerWorld.CAT_WALL_X.y + 0.25)
	to.y = world.ground_y(to.x, to.z)
	_hop(to, after)

func _hop(to: Vector3, after: String) -> void:
	hop_a = p
	hop_b = to
	hop_k = 0.0
	mode = "hop"
	next_mode = after
	t = 0.0

func tick(dt: float) -> void:
	t += dt
	bubble_t = maxf(0.0, bubble_t - dt)
	if bubble_t <= 0.0:
		bubble.visible = false
	var moving := false
	var lvl := level()
	var dflat := dog_dist(p)
	if dflat < 7.0 and cat.visible:
		story.meet("cat")
	match mode:
		"wall":
			tail.rotation.z = sin(t * 1.6) * 0.5
			# it watches a dog that is near, or a thing that just happened, or birds
			var to := dog.global_position - p
			var want := atan2(-to.x, -to.z) if dflat < 6.0 else REST_YAW
			watch_t = maxf(0.0, watch_t - dt)
			chatter_t = maxf(0.0, chatter_t - dt)
			if watch_t > 0.0:
				var tw := watch_at - p
				want = atan2(-tw.x, -tw.z)
			model.rotation.x = 0.25 if chatter_t > 0.0 else 0.0
			blink_t = maxf(0.0, blink_t - dt)
			if chatter_t > 0.0:
				tail.rotation.z = sin(t * 9.0) * 0.7
			cy += clampf(wrapf(want - cy, -PI, PI), -dt * 1.5, dt * 1.5)
			if _fish_near():
				_come_down("to_fish")
				return
			if lvl <= 1:
				var run_r := 5.0 if lvl == 0 else 3.2
				if StoryEvening.in_own_yard(dog.global_position):
					run_r = minf(run_r, 3.0)           # (brief 131) her first trot out of her own kitchen door, 4.8 m off, sent it every time
				if DogVerbs.running(dog) and dflat < run_r and _running_at():
					_spook()
					return
				if lvl == 0 and not DogVerbs.sitting(dog) and dflat < 1.0 and dog.ground_speed > 0.05:
					_spook()
					return
				if dflat < 6.0 and DogVerbs.quiet(dog):
					quiet_t += dt
					if quiet_t > 2.0 and lvl == 0:
						story.raise("cat", "quiet")
				if DogVerbs.sitting(dog) and dflat < NEAR_SIT:
					sit_t += dt
					if sit_t > SIT_NEED:
						_come_down("rub")
				else:
					sit_t = maxf(0.0, sit_t - dt * 2.0)
			else:
				if (DogVerbs.sitting(dog) and dflat < 5.0) or (lvl >= 3 and dflat < 3.5):
					sit_t += dt
					if sit_t > (0.8 if lvl == 2 else 0.2):
						_come_down("rub")
				else:
					sit_t = 0.0
		"puff":
			var k := minf(1.0, t / 0.2)
			model.scale = Vector3(1.0 + 0.25 * k, 1.0 + 0.35 * k, 1.0 + 0.1 * k)
			tail.rotation.x = -0.9 * k
			if t > 0.6:
				mode = "flee"
				t = 0.0
				cy = 0.0                  # along the wall top to the north, and over
		"flee":
			model.scale = model.scale.lerp(Vector3.ONE, minf(1.0, dt * 5.0))
			p += Vector3(0, 0, -4.5 * dt)
			p.y = spot.y + absf(sin(t * 16.0)) * 0.06
			moving = true
			if p.z < -9.5:
				mode = "away"
				t = 0.0
				cat.visible = false
		"away":
			if t > AWAY_T and dog_dist(spot) > 5.0:
				mode = "back"
				t = 0.0
				cat.visible = true
				p = Vector3(spot.x, spot.y, -9.5)
				cy = PI
				tail.rotation.x = 0.0
		"back":
			p.z += BACK_SPEED * dt
			p.y = spot.y
			moving = true
			if p.z >= spot.z:
				_to_wall()
		"hop":
			hop_k = minf(1.0, hop_k + dt / 0.55)
			var hh := 0.35 + maxf(0.0, hop_b.y - hop_a.y)
			p = hop_a.lerp(hop_b, hop_k) + Vector3(0, 4.0 * hh * hop_k * (1.0 - hop_k), 0)
			var hd := hop_b - hop_a
			if Vector2(hd.x, hd.z).length() > 0.05:
				cy = atan2(-hd.x, -hd.z)
			if hop_k >= 1.0:
				mode = next_mode
				t = 0.0
				if mode == "wall":
					_to_wall()
		"rub":
			# along her flank, tail up, round the back of her and along the other side
			# first NOSE TO NOSE (the dog's hello), then along her flank and round
			var dpos := dog.global_position
			var nose := dpos + dog.forward() * 0.62
			if t < HELLO_T:
				var tg := Vector3(nose.x, world.ground_y(nose.x, nose.z), nose.z)
				p = p.lerp(tg, minf(1.0, dt * 5.0))
				var to := dpos - p
				cy = atan2(-to.x, -to.z)
				if t - dt <= 0.0:
					counts["hellos"] = int(counts.get("hellos", 0)) + 1
					rub_greeted = false
				# the dog's hello pose once it is really at her nose (from further, it never took, and the
				# lens never swung to her side: the win's rub was hidden behind her)
				if not rub_greeted and Vector2(tg.x - p.x, tg.z - p.z).length() < 0.3:
					rub_greeted = true
					DogVerbs.greet(dog, HELLO_T + 0.6, p + Vector3(0, 0.28 * SIZE, 0))
				tail.rotation.x = -0.8
			else:
				var a := (t - HELLO_T) * 1.5 + atan2(p.z - dpos.z, p.x - dpos.x)
				var r := 0.42 + 0.12 * SIZE
				var tgt := dpos + Vector3(cos(a), 0, sin(a)) * r
				tgt.y = world.ground_y(tgt.x, tgt.z) if dog.is_on_floor() else dpos.y
				if not dog.is_on_floor() or dpos.y > 0.4:
					tgt = p
				p = p.lerp(tgt, minf(1.0, dt * 6.0))
				cy = a + PI
				tail.rotation.x = -0.6
				moving = true
			if t > HELLO_T + 0.2 and t - dt <= HELLO_T + 0.2:
				say("Purr", 1.8)
				counts["rubs"] += 1
			if t > HELLO_T + 2.4:
				story.raise("cat", "sit")
				mode = "follow"
				t = 0.0
				far_t = 0.0
		"follow":
			moving = _follow(dt)
		"lean":
			moving = _lean(dt)
		"nap":
			_nap(dt)
		"wake":
			model.scale = model.scale.lerp(Vector3.ONE, minf(1.0, dt * 6.0))
			model.rotation.z = 0.0
			if t > 0.8:
				mode = "follow"
				t = 0.0
				far_t = 0.0
		"play":
			moving = _play(dt)
		"to_step":
			moving = _walk_to(CornerWorld.CAT_CALL, 1.6, dt)
			if not moving:
				mode = "call"
				t = 0.0
				call_t = 0.0
				cy = 0.0                   # facing her door (north)
		"call":
			tail.rotation.z = sin(t * 2.0) * 0.4
			tail.rotation.x = -0.4
			call_t += dt
			if fposmod(t, CALL_GAP) < dt:
				say("Mew", 1.2)
				counts["calls"] += 1
				street.sfx.play("squeak", -6.0)
				story.cat_calls()
			if story.lady_coming():
				call_t = 0.0
			if story.lady_fussing():
				mode = "fussed"
				t = 0.0
			elif call_t > CALL_MAX + (6.0 if lvl >= 3 else 0.0):
				say("Mew", 1.0)
				_go_home()
		"fussed":
			tail.rotation.x = -0.7
			tail.rotation.z = sin(t * 3.0) * 0.3
			if fposmod(t, 3.0) < dt:
				say("Purr", 1.5)
			if not story.lady_fussing():
				_go_home()
		"to_fish":
			if fish == null or not is_instance_valid(fish) or fish.state != "dropped":
				fish = null
				_go_home()
			else:
				moving = _walk_to(fish.pos(), 1.8, dt)
				if not moving or Vector2(fish.pos().x - p.x, fish.pos().z - p.z).length() < 0.3:
					mode = "eat"
					t = 0.0
					say("Purr", 2.0)
		"eat":
			model.rotation.x = 0.35
			if t > 2.2:
				model.rotation.x = 0.0
				if fish and is_instance_valid(fish):
					story.cat_ate_fish(fish)
				fish = null
				counts["fish"] += 1
				story.raise("cat", "fish")
				mode = "follow"
				t = 0.0
				far_t = 0.0
		"home":
			moving = _go_home_step(dt)
		"hs":
			moving = story.hide.cat_tick(self, dt)
	cat.global_position = p
	cat.rotation = Vector3(0, cy, 0)
	if mode != "eat":
		model.rotation.x = 0.12 if moving else 0.0
	if moving:
		walk_ph += dt * 12.0
		model.position.y = absf(sin(walk_ph)) * 0.02
	# greetable only while a hello makes sense (not running off, hiding, hopping, eating)
	var can_greet := cat.visible and mode in GREET_MODES
	if can_greet != is_in_group("greetable"):
		if can_greet:
			add_to_group("greetable")
		else:
			remove_from_group("greetable")
	if cast != null:
		cast.drive(self, dt)

## Follow the dog a little way: behind and to one side, never into her room.
func _play(dt: float) -> bool:
	var dpos := dog.global_position
	dodge_cd = maxf(0.0, dodge_cd - dt)
	if t < 1.1:
		# the crouch: low at the front, the rump wiggling, eyes on the dog (her bow is 1.6 s)
		var to := dpos - p
		cy = atan2(-to.x, -to.z)
		model.rotation.x = 0.22
		model.position.x = sin(t * 38.0) * 0.012
		tail.rotation.z = sin(t * 9.0) * 0.6
		play_a = p
		var side := Vector3(to.x, 0, to.z).normalized()
		play_b = dpos - side * 0.7 + Vector3(-side.z, 0, side.x) * 0.5
		play_b.y = world.ground_y(play_b.x, play_b.z)
		return false
	if t < 1.55:
		# the pounce
		model.rotation.x = -0.15
		model.position.x = 0.0
		var k := (t - 1.1) / 0.45
		p = play_a.lerp(play_b, k) + Vector3(0, 4.0 * 0.32 * k * (1.0 - k), 0)
		return true
	model.rotation.x = 0.0
	# the chase: round the lawn's middle, just ahead of the dog, doubling back when she gets close
	var rel := Vector2(dpos.x - play_c.x, dpos.z - play_c.z)
	var cur := Vector2(p.x - play_c.x, p.z - play_c.z)
	var want := atan2(rel.y, rel.x) + play_dir * 1.25
	var cur_a := atan2(cur.y, cur.x)
	var sp := 4.2 / PLAY_R
	var na := cur_a + clampf(wrapf(want - cur_a, -PI, PI), -sp * dt, sp * dt)
	var r := move_toward(cur.length(), PLAY_R, dt * 2.5)
	var np := play_c + Vector3(cos(na), 0, sin(na)) * r
	np.y = world.ground_y(np.x, np.z) + absf(sin(t * 13.0)) * 0.05
	var mv := np - p
	if Vector2(mv.x, mv.z).length() > 0.002:
		cy = atan2(-mv.x, -mv.z)
	p = np
	tail.rotation.x = -0.9
	if dog_dist(p) < 0.75 and dodge_cd <= 0.0:
		play_dir = -play_dir
		dodge_cd = 1.3
		say("Mrrp", 0.6)
		counts["dodges"] = int(counts.get("dodges", 0)) + 1
	if t > PLAY_T or Vector2(dpos.x - play_c.x, dpos.z - play_c.z).length() > 8.0:
		say("Purr", 1.6)
		DogVerbs.greet(dog, 1.5)
		mode = "follow"
		t = 0.0
		far_t = 0.0
		return false
	return true

func _follow(dt: float) -> bool:
	var d := dog.global_position
	var up := d.y > 0.35 or corner.in_room(d)
	if story.want_cat_call() and Vector2(p.x - CornerWorld.STEP.x, p.z - CornerWorld.STEP.z).length() < 2.6 \
			and Vector2(d.x - CornerWorld.STEP.x, d.z - CornerWorld.STEP.z).length() < 4.0:
		mode = "to_step"
		t = 0.0
		return false
	if _fish_near():
		mode = "to_fish"
		return false
	# SIT WITH IT (the third thing): she sits on the ground near it: it comes round and sits against her
	if DogVerbs.sitting(dog) and not up and dog.is_on_floor() and dog_dist(p) < 3.0:
		sit_with_t += dt
		if sit_with_t > 0.8:
			mode = "lean"
			t = 0.0
			lean_t = 0.0
			up_t = 0.0
			counts["leans"] = int(counts.get("leans", 0)) + 1
			return false
	else:
		sit_with_t = 0.0
	# THE PLAY INVITE (the tell for the second thing): she stands still near it: it crouches,
	# wiggles its rump and lashes its tail at her, now and then
	invite_cd -= dt
	if invite_t <= 0.0 and invite_cd <= 0.0 and not up and dog.ground_speed < 0.2 and dog_dist(p) < 2.8 \
			and not DogVerbs.sitting(dog) and story.may_play():
		invite_t = INVITE_S
		invite_cd = 5.0
		counts["invites"] = int(counts.get("invites", 0)) + 1
	if invite_t > 0.0:
		invite_t -= dt
		if dog.ground_speed > 0.6:
			invite_t = 0.0
			return false
		# round to her FRONT QUARTER first (inside her nose's cone, clear of her body as the camera
		# behind her sees it: straight ahead it hid behind her), then the crouch and the wiggle
		var sd: Vector3 = dog.global_basis.x.normalized()
		if sd.dot(p - d) < 0.0:
			sd = -sd
		var front := d + dog.forward() * 1.05 + sd * 0.7
		var other := d + dog.forward() * 1.05 - sd * 0.7
		var st := CornerWorld.STEP
		if story.want_cat_call() and Vector2(other.x - st.x, other.z - st.z).length() > Vector2(front.x - st.x, front.z - st.z).length():
			front = other                      # the side away from her step (near it, the mission sends the cat to call)
		front.y = world.ground_y(front.x, front.z)
		if Vector2(front.x - p.x, front.z - p.z).length() > 0.15 and invite_t > INVITE_S - 1.2:
			inviting_front = false
			return _walk_to(front, 2.6, dt)
		inviting_front = true
		var to := d - p
		cy = atan2(-to.x, -to.z)
		tail.rotation.z = sin(t * 11.0) * 0.8
		model.rotation.x = -0.2
		return false
	var dist := Vector2(d.x - p.x, d.z - p.z).length()
	far_t = far_t + dt if dist > 9.0 else 0.0
	if far_t > 6.0 or Vector2(p.x - spot.x, p.z - spot.z).length() > LEASH:
		say("Mew", 1.0)
		_go_home()
		return false
	if up:
		tail.rotation.z = sin(t * 2.0) * 0.4
		return false
	var behind := d - dog.forward() * 0.85 + dog.global_basis.x.normalized() * 0.35
	behind.y = world.ground_y(behind.x, behind.z)
	if Vector2(behind.x - p.x, behind.z - p.z).length() < 0.35:
		tail.rotation.z = sin(t * 2.0) * 0.4
		return false
	var spd := clampf(dist * 1.6, 0.6, FOLLOW_SPEED)
	return _walk_to(behind, spd, dt)

## Walk on the ground toward q; a wall in the way: it stops (and soon goes home).
## (brief 131) The CAST lane's way-finder (cast/cat_way.gd, CastCatWay.next): round the corner's walls by
## its openings, so a follow round a corner never ends at a wall. Their one line, taken as they asked.
static var _way_script = null
var way_steps := 0
func _way(q: Vector3) -> Vector3:
	if _way_script == null and ResourceLoader.exists("res://cast/cat_way.gd"):
		_way_script = load("res://cast/cat_way.gd")
	if _way_script == null:
		return q
	var n: Vector3 = _way_script.next(p, q)
	if Vector2(n.x - q.x, n.z - q.z).length() <= 0.05:
		return q
	way_steps += 1
	n.y = q.y
	return n

func _walk_to(q0: Vector3, spd: float, dt: float) -> bool:
	var q := _way(q0)
	var dd := Vector3(q.x - p.x, 0, q.z - p.z)
	var L := dd.length()
	if L < 0.08:
		return false
	var step := minf(L, spd * dt)
	var np := p + dd / L * step
	if _blocked(p, np):
		stuck_t += dt
		if stuck_t > 4.0:
			stuck_t = 0.0
			_go_home()
		return false
	stuck_t = 0.0
	np.y = q.y if L < 0.3 else world.ground_y(np.x, np.z)
	p = np
	cy = atan2(-dd.x, -dd.z)
	tail.rotation.x = -0.5
	return true

func _blocked(a: Vector3, b: Vector3) -> bool:
	var dir := (b - a)
	dir.y = 0
	if dir.length() < 0.001:
		return false
	var from := a + Vector3(0, 0.15, 0)
	var to := from + dir.normalized() * 0.25
	var q := PhysicsRayQueryParameters3D.create(from, to, Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
	return not get_world_3d().direct_space_state.intersect_ray(q).is_empty()

func _go_home() -> void:
	mode = "home"
	t = 0.0
	counts["homes"] += 1

## Home: walk to the foot of its wall on whichever side it is, hop up. If the way
## is long or blocked it slips off out of sight and is back on the wall later.
func _go_home_step(dt: float) -> bool:
	var foot := Vector3(CornerWorld.CAT_WALL_X.x - 0.3 if p.x < spot.x else CornerWorld.CAT_WALL_X.y + 0.3, 0.0, spot.z)
	var moving := _walk_to(foot, 2.2, dt)
	if not moving and Vector2(foot.x - p.x, foot.z - p.z).length() < 0.2:
		_hop(spot, "wall")
		return false
	if t > 12.0:
		cat.visible = false
		mode = "away"
		t = AWAY_T - 6.0
	return moving

func _fish_near() -> bool:
	for c in street.carries:
		var sc := c as StreetCarry
		if sc == null or sc.street_kind != "fish" or sc.state != "dropped":
			continue
		var fp := sc.pos()
		var ref := p if mode != "wall" else Vector3(spot.x, 0, spot.z)
		if Vector2(fp.x - ref.x, fp.z - ref.z).length() < 2.2:
			fish = sc
			return true
	return false

## Tests and pictures: make it react as if the dog had barked at it.
func poke() -> void:
	if mode == "wall":
		_spook()

## Put it back on its wall (the mission's tidy-up and the bridge).
func reset_home() -> void:
	_to_wall()
	model.scale = Vector3.ONE
	tail.rotation = Vector3.ZERO

## For pictures: stand it at q in a mode.
func pose_at(q: Vector3, m: String) -> void:
	p = q
	mode = m
	t = 0.0
	cat.visible = true

func snapshot() -> Dictionary:
	return {"mode": mode, "level": level(), "pos": Item._v(p), "visible": cat.visible, "counts": counts,
		"sit_t": snappedf(sit_t, 0.01), "hello": {"n": hello_n, "answers": hello_log.slice(maxi(0, hello_log.size() - 12)),
		"kind": hello_kind(), "greetable": is_in_group("greetable"), "invite": invite_t > 0.0, "blink": blink_t > 0.0,
		"lean_t": snappedf(lean_t, 0.1)}}

# ---------------------------------------------------------------- THE HELLO (contract of 01:40 UTC 5 Dec)
## It is `greetable` (in GREET_MODES). What a hello is worth: StoryData (a stranger comes
## to know her; one who knows her comes down nose to nose and is a friend). The three
## things to do WITH it (StoryData.WITH["cat"]), each with a tell:
## 1 NOSE: hello on its wall: a stranger gives her the slow blink; one who knows her
##   comes down, nose to nose, rubs along her, follows.
## 2 PLAY: following her, when she stands still it crouches and wiggles at her (the
##   invite); a hello (or a soft bark) and it is a play bow and a chase round the lawn.
## 3 NAP: she sits: it sits against her at once and purrs; keep sitting and it curls up
##   asleep against her side. She gets up: it stretches and follows.
const GREET_MODES := ["wall", "back", "follow", "lean", "nap", "wake", "rub", "call", "fussed", "play"]
const INVITE_S := 3.2             # up to 1.2 s to get round in front of her, then the crouch and the wiggle
var inviting_front := false
const NAP_AFTER := 6.0           # leaning this long against a sitting dog, it curls up asleep
var hello_t := -100.0
var hello_n := 0
var hello_log: Array = []
var blink_t := 0.0               # the slow blink (a cat's hello) while > 0
var invite_t := 0.0
var invite_cd := 2.0
var sit_with_t := 0.0
var lean_t := 0.0
var up_t := 0.0
var rub_greeted := false

func _enter_tree() -> void:
	add_to_group("greetable")

func greet_spot() -> Vector3:
	if mode in ["wall", "back"]:
		# on its wall: the foot of the wall on the dog's side, under it
		var x: float = CornerWorld.CAT_WALL_X.x - 0.45 if dog.global_position.x < (CornerWorld.CAT_WALL_X.x + CornerWorld.CAT_WALL_X.y) * 0.5 \
			else CornerWorld.CAT_WALL_X.y + 0.45
		return Vector3(x, 0.0, p.z)
	return p

func hello_kind() -> String:
	return "play" if mode in ["follow", "play", "wake"] else "pat"

func _log(a: String) -> void:
	hello_log.append(a)
	if hello_log.size() > 40:
		hello_log.pop_front()

func on_dog_hello(_d: Node) -> void:
	if not (mode in GREET_MODES):
		return
	var now: float = story.game_t
	hello_n = hello_n + 1 if now - hello_t < StoryData.HELLO_AGAIN_S else 1
	hello_t = now
	counts["hello_btn"] = int(counts.get("hello_btn", 0)) + 1
	match mode:
		"wall", "back":
			if level() == 0:
				# a stranger: it looks down at her and gives her the slow blink (a cat's hello)
				blink_t = 1.8
				watch_t = 2.5
				watch_at = dog.global_position + Vector3(0, 0.5, 0)
				say("Mrr?", 1.2)
				story.raise("cat", "hello")
				_log("blink")
			else:
				say("Mew", 1.0)
				_come_down("rub")
				_log("down")
		"follow", "wake":
			if story.has_method("may_play") and story.may_play() and not corner.in_room(dog.global_position):
				invite_t = 0.0
				start_play()
				_log("play")
			else:
				say("Mrrp", 1.0)
				_log("mrrp")
		"lean", "nap":
			# it opens one eye, a slow blink, and goes back to sleep against her
			blink_t = 1.2
			say("Prrp", 1.0)
			_log("one_eye")
		"rub":
			say("Purr", 1.4)
			_log("purr")
		"play":
			say("Mrrp!", 0.8)
			_log("mrrp")
		_:
			say("Mew", 1.0)
			_log("mew")

## Sat against her side, facing the way she faces, purring; a long while: asleep.
## She stood up: for a hello (the dog lane's hello pose stands her) it stays; walking off,
## or up a while, it gets up too.
func _she_left(dt: float) -> bool:
	up_t = 0.0 if DogVerbs.sitting(dog) else up_t + dt
	return up_t > 2.5 or dog.ground_speed > 0.35 or dog_dist(p) > 3.5

func _lean(dt: float) -> bool:
	if _she_left(dt):
		mode = "follow"
		t = 0.0
		model.rotation.z = 0.0
		return false
	var d := dog.global_position
	var side := dog.global_basis.x.normalized()
	var tgt := d + side * (0.38 + 0.08 * SIZE) + dog.forward() * 0.3     # against her shoulder, where her nose can reach
	tgt.y = world.ground_y(tgt.x, tgt.z)
	var far := Vector2(tgt.x - p.x, tgt.z - p.z).length()
	if far > 0.08:
		_walk_to(tgt, 1.4, dt)
		return true
	cy += clampf(wrapf(dog.heading - cy, -PI, PI), -dt * 3.0, dt * 3.0)
	lean_t += dt
	tail.rotation.x = -0.2
	model.rotation.z = -0.08                     # leaning on her
	if fposmod(lean_t, 3.5) < dt:
		say("Purr", 1.8)
	if lean_t > NAP_AFTER:
		mode = "nap"
		t = 0.0
		counts["naps"] = int(counts.get("naps", 0)) + 1
		say("Zz", 2.0)
	return false

func _nap(dt: float) -> void:
	model.scale = model.scale.lerp(Vector3(1.05, 0.72, 1.05), minf(1.0, dt * 3.0))
	model.rotation.z = 0.0
	if fposmod(t, 4.0) < dt:
		say("Zz", 1.6)
	if _she_left(dt):
		# she got up: it wakes, stretches, follows
		mode = "wake"
		t = 0.0
		say("Mrrp", 0.8)
