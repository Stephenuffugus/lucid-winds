extends CharacterBody3D
class_name Dog
## The player's dog. Canon C§2.1 numbers: walk 1.6, trot 3.6 (default),
## sprint 7.0 m/s; turn 300 / 260 / 150 deg/s; jump 0.9 m standing, 1.1 m
## from a sprint; coyote 0.12 s, buffer 0.15 s; standing shape a horizontal
## capsule, radius 0.22, length 0.80. The mouth is the inventory: one thing.

signal barked(pos: Vector3, radius: float, muffled: bool)
signal grabbed(it: Item)
signal dropped(it: Item, delivered: bool)
signal bumped(kind: String)
signal sound(name: String)

const WALK := 1.6
const TROT := 3.6
const SPRINT := 7.0
const TURN_STAND := 360.0
const TURN_WALK := 300.0
const TURN_TROT := 260.0
const TURN_SPRINT := 150.0
const GRAVITY := 18.0
const JUMP_H := 0.9
const JUMP_H_SPRINT := 1.1
const COYOTE := 0.12
const JUMP_CROUCH := 0.05    # step 10: the crouch before the spring (press to air under 120 ms)
## brief 127: longer in the air at the SAME top height (the canon's 0.9 / 1.1 m):
## gravity is HANG_G of itself while she moves slower than HANG_V up or down near
## the top of a jump, and she leaves the ground a little slower to match, so she
## hangs about a fifth longer (0.63 s became 0.77 s standing)
const HANG_V := 1.4
const HANG_G := 0.5
var hang := false                 # in the air from a jump of her own (the camera holds its height)
var jump_base_y := 0.0            # where her feet were when she last stood on the ground
signal jumped
signal landed(strength: float)
var crouch_t := -1.0
var _crouch_jm := 1.0
const BUFFER := 0.15
const ACCEL := 10.0
const DECEL := 7.5          # stopping takes ~0.5 s from a trot: a little weight
const HEAVY_ACCEL := 3.0    # the platter: slow to start, slow to stop
const REACH := 0.62
const REACH_DY := 0.32
const BARK_CD := 2.0

var move_input := Vector3.ZERO    # world space, length 0..1
var sprint_input := false
var walk_input := false
var heading := 0.0
var speed := 0.0                  # commanded forward speed
var ground_speed := 0.0           # measured
var sitting := false
var carrying: Item = null
var target: Item = null
var pleasure := 0.35
var happy_t := 0.0
var guilty_t := 0.0
var bark_cd := 0.0
var coyote_t := 0.0
var buffer_t := 0.0
var was_air := false
var air_peak := 0.0
var yank_t := 0.0
var bump_t := 0.0
var bump_cd := 0.0
var turn_prompt := 0.0            # > 0 while the loaf is stuck at the gap
var stuck_t := 0.0
var jump_count := 0
var bark_count := 0
var last_bark_pos := Vector3.ZERO

var body: Node3D                  # DogBody (or any body that keeps the contract)
var mood := DogMood.new()         # the feelings and the dumb and cute timing (dog_mood.gd)
var look_hint = null              # a point the dog may look at when idle (the camera, in a portrait)
var turn_off := 0.0               # radians between where the dog faces and where the thumb asks
var _was_sprinting := false
var _slide_dir := Vector3.ZERO    # the way the dog actually slides (a skid lags the heading)
var _zoom_a := 0.0
var test_channels := {}           # test pictures only: channels held over the brain's

## The one call every lane uses: pleased, excited, proud, curious, guilty, sleepy.
## seconds 0 holds the mood until the next held call (see dog_mood.gd).
func set_mood(name: String, strength := 1.0, seconds := 0.0) -> void:
	mood.set_mood(name, strength, seconds)
	if name == "guilty" and strength > 0.3:
		# step 10: the caught look ("Tut tut"), a cower that ends in one hopeful wag
		caught_len = seconds if seconds > 0.0 else 4.0
		caught_t = caught_len
		_caught_side = lens_side()
		lie_on = false
		sitting = false
	elif caught_t > 0.0:
		caught_t = 0.0

## A TREAT FROM A HAND (step 10, 7b): after her hello a person of the CAST lane may
## hold a biscuit or a crust to her mouth (their signal offers(what, at)). She takes
## it: eyes on it, her nose up to it, the jaw closes on it at TREAT_TAKE s (just
## before the person's hand lets it go), one happy gulp, the tail going. The two-
## shot swings to her side meanwhile (the camera reads treat_w), so her own body does
## not hide the person. dog.eat_treat(at) does the same for any lane.
const TREAT_TAKE := 0.9
const TREAT_LEN := 1.9
var treat_t := -1.0
var treat_at := Vector3.ZERO
var treat_w := 0.0
var treats := 0
func eat_treat(at: Vector3) -> void:
	treat_t = 0.0
	treat_at = at
	treats += 1
	mood.set_mood("pleased", 1.0, TREAT_LEN + 0.5)

func _on_offers(what: String, at: Vector3) -> void:
	if what in ["biscuit", "crust", "treat"]:
		eat_treat(at)

func _treat_tick(dt: float) -> void:
	if treat_t < 0.0:
		treat_w = move_toward(treat_w, 0.0, dt * 3.0)
		return
	treat_t += dt
	treat_w = move_toward(treat_w, 1.0, dt * 4.0)
	if treat_t >= TREAT_TAKE and treat_t - dt < TREAT_TAKE:
		sound.emit("gulp")
	if treat_t >= TREAT_LEN:
		treat_t = -1.0

func _treat_channels() -> void:
	if treat_w <= 0.0:
		return
	channels = channels.duplicate()
	var t := treat_t if treat_t >= 0.0 else TREAT_LEN
	channels["take"] = maxf(float(channels.get("take", 0.0)), treat_w * (1.0 - clampf((t - TREAT_TAKE) / 0.5, 0.0, 1.0)))
	channels["look"] = treat_at
	channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 1.0, treat_w)
	channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 5.0, treat_w)
	if t < TREAT_TAKE:
		body.jaw_open = maxf(body.jaw_open, 0.25 * clampf(t / 0.5, 0.0, 1.0))
	elif t < TREAT_TAKE + 0.5:
		var k := (t - TREAT_TAKE) / 0.5
		body.jaw_open = 0.1 * maxf(0.0, sin(k * TAU * 1.5))
		body.head_extra = body.head_extra + Vector3(-0.22 * sin(k * PI), 0, 0)
		channels["eye_happy"] = 1.0

## NAP and WAKING (step 10). dog.nap(): curled asleep (lie 1, eyes shut) where she
## stands, until wake_up() or the stick. dog.wake_up(): the head lifts, a yawn, a
## long stretch (front down, rump up), a shake, and she steps out (of the basket)
## a few steps forward: WAKE_LEN s in all, and a touch on the stick cuts it short
## at once (she simply gets up and goes). Signals woke (the end, or cut short).
## Sound names "yawn" (at the yawn).
const WAKE_LIFT := 0.5
const WAKE_YAWN := 1.1
const WAKE_STRETCH := 1.85
const WAKE_SHAKE := 2.35
const WAKE_LEN := 2.85
signal woke
var napping := false
var wake_t := -1.0
var _wake_shook := false
var _wake_yawned := false
func nap() -> void:
	napping = true
	nap_t = 0.0
	wake_t = -1.0
	lie_on = false
	sitting = false
	speed = 0.0
	mood.set_mood("sleepy", 1.0, 0.0)

func wake_up() -> void:
	napping = false
	wake_t = 0.0
	_wake_shook = false
	_wake_yawned = false
	mood.set_mood("", 1.0, 0.0)
	mood.still_t = 0.0

func waking() -> bool:
	return wake_t >= 0.0

func _wake_end() -> void:
	wake_t = -1.0
	mood.still_t = 0.0
	woke.emit()

## Called before the stick is read: the wake's own steps, or the stick cutting it short.
func _wake_move(mi: Vector3, dt: float) -> Vector3:
	if napping:
		if mi.length() > 0.2:
			wake_up()
			_wake_end()           # the stick on a sleeping dog: she gets up and goes
			return mi
		return Vector3.ZERO
	if wake_t < 0.0:
		return mi
	if mi.length() > 0.2:
		_wake_end()
		return mi
	wake_t += dt
	if wake_t >= WAKE_YAWN - 0.5 and not _wake_yawned:
		_wake_yawned = true
		sound.emit("yawn")
	if wake_t >= WAKE_STRETCH and not _wake_shook:
		_wake_shook = true
		shake_off(WAKE_SHAKE - WAKE_STRETCH + 0.05)
	if wake_t >= WAKE_LEN:
		_wake_end()
		return Vector3.ZERO
	if wake_t >= WAKE_SHAKE:
		return forward() * 0.5           # out of the basket: a few slow steps
	return Vector3.ZERO

## ASLEEP, SHE BREATHES (brief 136): while she naps the brain sends a slow breath (channel `breath`,
## NAP_BREATH s a breath, in over 40 % of it, out over the rest), an ear that twitches now and then
## (`ear_l` / `ear_r`, a double flick of about 0.35 s every 3.5 to 8 s), and a paw that runs in a
## dream once in a while (`dream_run`, 1.8 s every 10 to 18 s, the first at about 7 s, a tail thump
## with it). Seeded: the same nap looks the same every time (the title). State: nap_twitches, nap_dreams.
const NAP_BREATH := 3.2
var nap_t := 0.0
var nap_twitches := 0
var nap_dreams := 0
var _nap_next_ear := 2.6
var _nap_ear_side := 1
var _nap_ear_t := -1.0
var _nap_next_dream := 7.0
var _nap_dream_t := -1.0
var _nap_rng := RandomNumberGenerator.new()
func _nap_life(c: Dictionary) -> void:
	var dt := get_physics_process_delta_time()
	if nap_t <= 0.0:
		_nap_rng.seed = 5133
		_nap_next_ear = 2.6
		_nap_next_dream = 7.0
		_nap_ear_t = -1.0
		_nap_dream_t = -1.0
	nap_t += dt
	var x := fposmod(nap_t / NAP_BREATH, 1.0)
	var b := smoothstep(0.0, 1.0, x / 0.4) if x < 0.4 else 1.0 - smoothstep(0.0, 1.0, (x - 0.4) / 0.55)
	c["breath"] = b
	# the ear
	if _nap_ear_t < 0.0 and nap_t >= _nap_next_ear:
		_nap_ear_t = 0.0
		_nap_ear_side = 1 if _nap_rng.randf() < 0.5 else -1
		nap_twitches += 1
	if _nap_ear_t >= 0.0:
		_nap_ear_t += dt
		var k := _nap_ear_t / 0.36
		if k >= 1.0:
			_nap_ear_t = -1.0
			_nap_next_ear = nap_t + _nap_rng.randf_range(3.5, 8.0)
		else:
			var flick := maxf(0.0, sin(k * TAU)) * (1.0 if k < 0.5 else 0.6)
			c["ear_l" if _nap_ear_side > 0 else "ear_r"] = 0.85 * flick
	# the dream
	if _nap_dream_t < 0.0 and nap_t >= _nap_next_dream:
		_nap_dream_t = 0.0
		nap_dreams += 1
	if _nap_dream_t >= 0.0:
		_nap_dream_t += dt
		var kd := _nap_dream_t / 1.8
		if kd >= 1.0:
			_nap_dream_t = -1.0
			_nap_next_dream = nap_t + _nap_rng.randf_range(10.0, 18.0)
		else:
			var w := sin(kd * PI)
			c["dream_run"] = w
			c["tail_wag"] = 0.25 * w
			c["tail_rate"] = 1.6
			c["brow"] = 0.3 * w

func _wake_channels() -> void:
	if not napping and wake_t < 0.0:
		return
	mood.still_t = 0.0            # asleep or waking: the idle chain (scratch, tail chase) waits
	channels = channels.duplicate()
	if napping:
		channels["lie"] = 1.0
		channels["blink"] = 1.0
		channels["tail_wag"] = 0.0
		channels.erase("look")
		_nap_life(channels)
		return
	var t := wake_t
	# lying: asleep (1) to head up (LIE_AWAKE) over the lift, up off the floor in the stretch
	var lie := 1.0
	if t < WAKE_LIFT:
		lie = lerpf(1.0, LIE_AWAKE, t / WAKE_LIFT)
	elif t < WAKE_YAWN:
		lie = LIE_AWAKE
	elif t < WAKE_STRETCH:
		lie = lerpf(LIE_AWAKE, 0.0, clampf((t - WAKE_YAWN) / 0.35, 0.0, 1.0))
	else:
		lie = 0.0
	channels["lie"] = lie
	channels["blink"] = clampf(1.0 - t / WAKE_LIFT, 0.0, 1.0)
	# the yawn: the jaw wide, eyes squeezed, the head up a little
	if t >= WAKE_LIFT and t < WAKE_YAWN:
		var k := sin((t - WAKE_LIFT) / (WAKE_YAWN - WAKE_LIFT) * PI)
		# brief 127: a yawn you can read from BEHIND her: the head thrown back, the
		# jaw as wide as it goes, ears back (channel yawn: the body's)
		body.jaw_open = maxf(body.jaw_open, 0.95 * k)
		channels["blink"] = maxf(float(channels["blink"]), 0.85 * k)
		channels["eye_happy"] = maxf(float(channels.get("eye_happy", 0.0)), 0.6 * k)
		channels["yawn"] = k
	# the stretch: a long play-bow (front down, rump up), the tail out, a slow sweep
	if t >= WAKE_YAWN and t < WAKE_STRETCH:
		var ks := sin((t - WAKE_YAWN) / (WAKE_STRETCH - WAKE_YAWN) * PI)
		channels["bow"] = maxf(float(channels.get("bow", 0.0)), ks)
		channels["stretch"] = ks     # brief 127: the LONG stretch (front paws far out, her length drawn out)
		channels["blink"] = maxf(float(channels["blink"]), 0.5 * ks)
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.3, ks)
	channels["wake"] = clampf(t / WAKE_LEN, 0.0, 1.0)

## THE STEAL BEAT (step 10; the STORY lane decides when, `dog.steal_beat(item)`):
## the PICTURE holds for HITSTOP s (her body and the camera freeze; the sound and
## the game clock run on), the jaw snaps shut on it, the food glides into her mouth,
## one happy gulp (the head tips up, the throat swallows, the food is gone), and the
## tail spins. Sound name "steal" then "gulp" (the SOUND lane's), and a short buzz
## in the hand: the page's window.buzz(ms) if it has one (the WORLD lane's), else
## navigator.vibrate; a phone that cannot buzz does nothing. The item is hidden
## (never freed: it is the story's) and the signal ate(item) says so. Control is
## back after STEAL_LOCK s. Returns false for a null or freed item.
const HITSTOP := 0.1
const STEAL_SNAP := 0.12
const STEAL_GULP := 0.55
const STEAL_LOCK := 0.45
const STEAL_SPIN := 1.6
const STEAL_LICK := 0.55         # brief 136: the lick of the lips after the gulp
const STEAL_BUZZ_MS := 45
signal ate(item: Node3D)
var steal_t := -1.0
var steal_item: Node3D = null
var steals := 0
var buzzes := 0
var _steal_from := Transform3D()
var _steal_scale := Vector3.ONE
func steal_beat(item: Node3D) -> bool:
	if item == null or not is_instance_valid(item):
		return false
	if carrying == item:
		carrying = null
		_update_proxy()
	steal_item = item
	steal_t = 0.0
	steals += 1
	_steal_from = item.global_transform
	_steal_scale = item.scale
	lie_on = false
	sitting = false
	speed = 0.0
	mood.set_mood("excited", 1.0, STEAL_SPIN + 0.6)
	happy_t = maxf(happy_t, STEAL_SPIN + 0.6)
	sound.emit("steal")
	buzz(STEAL_BUZZ_MS)
	var cam := get_viewport().get_camera_3d() if is_inside_tree() else null
	if cam != null and cam.has_method("hold"):
		cam.hold(HITSTOP)
	if cam != null and cam.has_method("push_in"):
		cam.push_in()
	# brief 127: the held picture IS the lunge: her whole head shot out at the food,
	# jaws wide (posed now, so the frozen frame shows it)
	_steal_channels()
	if body.has_method("set_channels"):
		body.set_channels(channels)
	body.animate(0.0001, 0.0, pleasure, false, false, false)
	return true

## A short buzz in the player's hand (any lane may call it): the page's own
## window.buzz(ms) (the WORLD lane's), else navigator.vibrate, else nothing.
func buzz(ms: int) -> void:
	buzzes += 1
	if OS.has_feature("web"):
		JavaScriptBridge.eval("(function(m){try{if(window.buzz){window.buzz(m)}else if(navigator.vibrate){navigator.vibrate(m)}}catch(e){}})(%d)" % ms, true)

func stealing() -> bool:
	return steal_t >= 0.0

## true while the picture holds (the body and the camera do not move)
func held_picture() -> bool:
	return steal_t >= 0.0 and steal_t < HITSTOP

func _steal_tick(dt: float) -> void:
	if steal_t < 0.0:
		return
	steal_t += dt
	var it := steal_item
	if it != null and not is_instance_valid(it):
		it = null
		steal_item = null
	var t1 := steal_t - HITSTOP
	if it != null:
		if t1 <= 0.0:
			pass                                 # the held picture: it stays where it was
		elif t1 < STEAL_SNAP:
			var k := smoothstep(0.0, 1.0, t1 / STEAL_SNAP)
			var to := Transform3D(global_transform.basis, mouth_pos())
			it.global_transform = _steal_from.interpolate_with(to, k)
		elif t1 < STEAL_SNAP + STEAL_GULP:
			# in her mouth, going down: smaller and smaller
			var k2 := clampf((t1 - STEAL_SNAP) / STEAL_GULP, 0.0, 1.0)
			it.global_transform = Transform3D(global_transform.basis.scaled(_steal_scale * (1.0 - k2 * 0.9)), mouth_pos() - Vector3(0, 0.03 * k2, 0))
		else:
			it.visible = false
			it.scale = _steal_scale
			it.global_transform = _steal_from
			if steal_item != null:
				steal_item = null
				sound.emit("gulp")
				ate.emit(it)
	if t1 > STEAL_SNAP + STEAL_GULP + STEAL_SPIN:
		steal_t = -1.0

## The steal's channels: the jaw wide at the hold, snapped shut, chewing once and a
## gulp with the head up; then the tail spins, eyes squeezed happy.
func _steal_channels() -> void:
	if steal_t < 0.0:
		return
	var t1 := steal_t - HITSTOP
	channels = channels.duplicate()
	var jaw := 0.0
	# brief 127: the LUNGE (channel lunge, 1 at the hold): the whole head shot out
	# and down at the food, the body behind it; it eases back through the gulp
	var lunge := 0.0
	if t1 <= 0.0:
		jaw = 0.75
		lunge = 1.0
	elif t1 < STEAL_SNAP:
		jaw = 0.75 * (1.0 - t1 / STEAL_SNAP)
		lunge = 1.0
	elif t1 < STEAL_SNAP + STEAL_GULP:
		var k := (t1 - STEAL_SNAP) / STEAL_GULP
		jaw = 0.16 * maxf(0.0, sin(k * TAU * 2.0))    # a chomp, two
		lunge = 1.0 - smoothstep(0.0, 0.5, k)
		# eyes squeezed shut in joy
		channels["eye_happy"] = 1.0
		channels["blink"] = maxf(float(channels.get("blink", 0.0)), 0.8)
	channels["lunge"] = lunge
	body.jaw_open = jaw
	var gulp := 0.0
	if t1 > STEAL_SNAP and t1 < STEAL_SNAP + STEAL_GULP:
		gulp = sin(clampf((t1 - STEAL_SNAP) / STEAL_GULP, 0.0, 1.0) * PI)
		# the gulp travels down her throat: 0 at the jaw, 1 at her chest
		channels["gulp"] = clampf((t1 - STEAL_SNAP) / STEAL_GULP, 0.0, 1.0)
	body.head_extra = body.head_extra + Vector3(-0.5 * gulp, 0, 0)
	# brief 136: a lick of the lips after the gulp (0.55 s)
	var tl := t1 - (STEAL_SNAP + STEAL_GULP)
	if tl > 0.0 and tl < STEAL_LICK:
		channels["lick"] = sin(tl / STEAL_LICK * PI)
	if t1 > STEAL_SNAP + STEAL_GULP * 0.6:
		var ks := clampf((STEAL_SNAP + STEAL_GULP + STEAL_SPIN - t1) / 0.4, 0.0, 1.0)
		channels["tail_spin"] = ks
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.7, ks)
		channels["eye_happy"] = maxf(float(channels.get("eye_happy", 0.0)), 0.9 * ks)
		channels["blink"] = maxf(float(channels.get("blink", 0.0)), 0.55 * ks)
	channels["steal"] = 1.0
	if t1 <= 0.0 and steal_item != null and is_instance_valid(steal_item):
		channels["look"] = steal_item.global_position

## THE CAUGHT LOOK (step 10, "Tut tut": the STORY lane calls set_mood("guilty", 1, 4)):
## ears flat, eyes wide, tail low, a small cower; then, in its last CAUGHT_HOPE s,
## one hopeful wag (ears half up, brows up, the tail sweeping once). She cannot move
## for the first CAUGHT_LOCK s (the stick's touch after that walks her off).
const CAUGHT_HOPE := 0.9
const CAUGHT_LOCK := 0.8
var caught_t := 0.0
var caught_len := 0.0
var _caught_side := 1.0
## Which side of her the lens is on now (+1 her right, -1 her left; right when it is straight behind).
func lens_side() -> float:
	var cam := get_viewport().get_camera_3d() if is_inside_tree() else null
	if cam == null:
		return 1.0
	var lx := (cam.global_position - global_position).dot(global_transform.basis.x)
	return -1.0 if lx < -0.15 else 1.0
func _caught_channels() -> void:
	if caught_t <= 0.0:
		return
	channels = channels.duplicate()
	var age := caught_len - caught_t
	var hl := _hope_len()
	var hope := clampf((hl - caught_t) / hl, 0.0, 1.0)
	var low := 1.0 - hope
	channels["ear_l"] = lerpf(-1.0, -0.25, hope)
	channels["ear_r"] = lerpf(-1.0, -0.25, hope)
	channels["eye_wide"] = maxf(float(channels.get("eye_wide", 0.0)), clampf(1.0 - maxf(0.0, age - 1.0) / 1.2, 0.35, 1.0) * low + 0.3 * hope)
	channels["brow"] = lerpf(-1.0, 0.75, hope)
	channels["tail_height"] = lerpf(-0.9, -0.1, hope)
	channels["tail_spin"] = 0.0
	# one hopeful sweep of the tail, then still
	channels["tail_wag"] = 0.9 * hope * (1.0 - clampf((hl * 0.25 - caught_t) / 0.2, 0.0, 1.0))
	channels["tail_rate"] = 1.3
	channels["caught"] = low
	# brief 136: from behind, she turns her head toward the lens (one wide eye shows) and lifts the paw on
	# that side; the side is fixed when she is caught (+1 the lens on her right)
	channels["caught_side"] = _caught_side
	if mood.person_pos != Vector3.ZERO and mood.person_t > 0.0:
		channels["look"] = mood.person_pos       # up at who caught her, if the story said who

## the hopeful end: CAUGHT_HOPE s, or a quarter of a short caught mood
func _hope_len() -> float:
	return maxf(0.1, minf(CAUGHT_HOPE, caught_len * 0.25))

func person_pos_or_ahead() -> Vector3:
	if mood.person_pos != Vector3.ZERO and mood.person_t > 0.0:
		return mood.person_pos
	return global_position + forward() * 2.0 + Vector3(0, 0.9, 0)



## A person nearby said something ("Hm"): the head tilts, the alert ear pops up.
func hear_person(pos: Vector3, text := "") -> void:
	if text == "Hey":
		return
	mood.on_person_spoke(pos, global_position)

## The watcher heard the bark and turned: someone answered.
func on_bark_answered() -> void:
	mood.on_bark_answered()

## A scene sets this (0 to 1) while the dog digs; it goes to the body as the
## channel "dig" (head down, front paws scraping, the rear up). Added 4 Dec.
var dig := 0.0

## The whole-body shake (brief 79; after water, a puddle, a flower bed; the TOWN
## lane calls it at the puddle): a wave that starts at her nose and rolls back
## through her shoulders and hips to the end of her tail, legs braced wide, eyes
## squeezed shut, ears flapping; then a happy face and a wag (pure joy). The
## contract's shake channel is 1 the whole time (a body that only knows `shake`
## shows its own shake); this body also reads shake_body (0..1, the weight) and
## shake_wave (0 at her nose to 1 at her tail end: where the wave has got to).
## State shakes. A worn thing slips off at a shake.
var shake_body_t := 0.0
var shake_body_len := 1.0
var shake_body_w := 0.0
var shakes := 0
func shake_off(seconds := 1.2) -> void:
	mood.shake_t = maxf(mood.shake_t, seconds)
	if shake_body_t <= 0.0:
		shakes += 1
		sound.emit("shake")
	shake_body_len = maxf(seconds, 0.4)
	shake_body_t = shake_body_len

func _shake_tick(dt: float) -> void:
	if shake_body_t > 0.0:
		shake_body_t = maxf(0.0, shake_body_t - dt)
		if shake_body_t <= 0.0:
			happy_t = maxf(happy_t, 2.0)
			mood.set_mood("pleased", 1.0, 2.0)
	shake_body_w = move_toward(shake_body_w, 1.0 if shake_body_t > 0.0 else 0.0, dt * 8.0)

func still_time() -> float:
	return mood.still_t

## The quiet walk (4 Dec evening). The stick pushed part way (under QUIET_STICK)
## is a soft-footed walk: head low, careful paws (the body's channel "sneak").
## `quiet` is true while the dog walks softly or stands still and has made no
## startling sound (a bark, a hard landing, a bump, a scrabble, a skid, a drop)
## for QUIET_AFTER seconds. A trot or a sprint is never quiet. A cat or a person
## in a story asks `dog.quiet` (the bridge: state's dog.quiet). No new button.
const QUIET_STICK := 0.42
const QUIET_AFTER := 0.8
## Step 10: the reach that ends the walk (the stick's push, 0..1); a trot by +0.3
const WALK_REACH := 0.42
const WALK_RAMP := 0.55           # the walk's speed ramp (unchanged since 4 Dec)
const SOFT_WALK_SNEAK := 0.35
## How far she can be heard: `heard_r` (metres), for the STORY and CAST lanes
const HEARD_STILL := 1.0
const HEARD_BASE := 2.0
const HEARD_PER_MS := 1.6         # walk 4.6 m, trot 7.8, run 13.2
const HEARD_SNEAK := 0.3          # sneaking: under 1.5 m
const HEARD_LOUD := 10.0
var heard_r := 1.0
func heard_radius() -> float:
	return heard_r
const LOUD := ["bark", "bark_muffled", "land", "thunk", "drop", "snag", "deliver"]
var quiet := true
var sneaking := false             # moving, softly (the quiet walk)
var sneak := 0.0                  # the same, eased 0..1 (the body's channel)
var noisy_t := 9.0                # seconds since the last startling sound

func _on_own_sound(nm: String) -> void:
	if LOUD.has(nm):
		noisy_t = 0.0
var proxy_cs: CollisionShape3D
var body_cs: CollisionShape3D
var room: Node3D
var items: Array = []

func _ready() -> void:
	collision_layer = Mk.L_DOG
	collision_mask = Mk.L_WORLD | Mk.L_CAM_SKIP
	floor_snap_length = 0.12
	floor_max_angle = deg_to_rad(46)
	var cs := CollisionShape3D.new()
	body_cs = cs
	var cap := CapsuleShape3D.new()
	cap.radius = 0.22
	cap.height = 0.8
	cs.shape = cap
	cs.rotation.x = PI * 0.5
	cs.position = Vector3(0, 0.22, 0.02)
	add_child(cs)
	proxy_cs = CollisionShape3D.new()
	proxy_cs.shape = _box_shape
	proxy_cs.disabled = true
	add_child(proxy_cs)
	body = preload("res://scripts/dog_body.gd").new()
	body.name = "Body"
	add_child(body)
	rotation.y = heading
	sound.connect(_on_own_sound)
	add_to_group("player_dog")
	dust = preload("res://scripts/dog_dust.gd").new()
	add_child(dust)
	landed.connect(_dust_land)

## The test bridge's "dog_screen": the dog in view, its drawn box as fractions
## of the screen. Each dog takes the command over when it enters the tree (the
## phone build swaps places in and out).
var _born_f := 0
func _enter_tree() -> void:
	_born_f = Engine.get_physics_frames()
	Bridge.handle("dog_screen", func(a): return screen_box(a))

## The dog's drawn box on screen: h and w as fractions of the screen, the box in
## pixels, the camera's mode. a may give {"w", "h"}: measure as on that screen.
func screen_box(a = null) -> Dictionary:
	var cam := get_viewport().get_camera_3d()
	var vp := get_viewport().get_visible_rect().size
	if a is Dictionary and a.has("w"):
		vp = Vector2(float(a["w"]), float(a["h"]))
	if cam == null or body == null:
		return {"error": "no camera"}
	var r := Rect2()
	if body.has_method("screen_rect"):
		r = body.screen_rect(cam, vp)
	else:
		# another body: the corners of its meshes' boxes
		var lo := Vector2(INF, INF)
		var hi := Vector2(-INF, -INF)
		for mi in body.find_children("*", "VisualInstance3D", true, false):
			var bb: AABB = (mi as VisualInstance3D).get_aabb()
			for c in 8:
				var p := project(cam, vp, (mi as Node3D).global_transform * bb.get_endpoint(c))
				lo = Vector2(minf(lo.x, p.x), minf(lo.y, p.y))
				hi = Vector2(maxf(hi.x, p.x), maxf(hi.y, p.y))
		r = Rect2(lo, hi - lo)
	return {"h": snappedf(r.size.y / vp.y, 0.001), "w": snappedf(r.size.x / vp.x, 0.001),
		"box": [roundi(r.position.x), roundi(r.position.y), roundi(r.size.x), roundi(r.size.y)],
		"vp": [vp.x, vp.y], "speed": snappedf(ground_speed, 0.01), "t": snappedf((Engine.get_physics_frames() - _born_f) / 60.0, 0.01), "cam": str(cam.get("mode")), "fov": snappedf(cam.fov, 0.1)}

## Where a world point lands on a screen of size vp seen by cam (pixels). Done
## by hand so a headless test can ask for any screen size.
static func project(cam: Camera3D, vp: Vector2, p: Vector3) -> Vector2:
	var l := cam.global_transform.affine_inverse() * p
	var z := maxf(-l.z, 0.01)
	var t := tan(deg_to_rad(cam.fov) * 0.5)
	var tx := t * vp.x / vp.y
	var ty := t
	if cam.keep_aspect == Camera3D.KEEP_WIDTH:
		tx = t
		ty = t * vp.y / vp.x
	return Vector2((l.x / (z * tx) * 0.5 + 0.5) * vp.x, (0.5 - l.y / (z * ty) * 0.5) * vp.y)

## A kerb-high step (up to KERB_H) in the way: a small automatic hop up it, so
## kerbs need not be slopes (canon: auto-hop under 0.35 m). Only when the face
## the dog runs into is steep and faces it, there is head room, and the top is
## clear 0.15 m on: a wall or a sofa is not a step.
const KERB_H := 0.22
var kerb_hops := 0
func _kerb_hop(hv: Vector3) -> void:
	var fwd := Vector3(hv.x, 0, hv.z)
	if fwd.length() < 0.2:
		return
	fwd = fwd.normalized()
	var n := get_wall_normal()
	if Vector3(n.x, 0, n.z).normalized().dot(fwd) > -0.5:
		return
	# a real step top just ahead: a ray down from above it finds a flat face
	# between 5 cm and KERB_H above the paws
	var from := global_position + fwd * 0.5 + Vector3(0, KERB_H + 0.1, 0)
	var q := PhysicsRayQueryParameters3D.create(from, from - Vector3(0, KERB_H + 0.1, 0), Mk.L_WORLD, [get_rid()])
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	if hit.is_empty() or (hit["normal"] as Vector3).y < 0.85:
		return
	var rise: float = (hit["position"] as Vector3).y - global_position.y
	if rise < 0.05 or rise > KERB_H:
		return
	var lift := Vector3(0, rise + 0.03, 0)
	if test_move(global_transform, lift):
		return
	if test_move(global_transform.translated(lift), fwd * 0.15):
		return
	velocity.y = sqrt(2.0 * GRAVITY * (rise + 0.08))
	kerb_hops += 1

# ---------------------------------------------------------------- (brief 140) NO STICK AT GATES
## Pushed into a wall, a fence, a gate post or a hedge at any angle short of straight on, she SLIDES along it
## at no less than six tenths of her pace, her body turning the way she slides (the stick's part along the
## wall is the way). Straight on (within SLIDE_DEAD of the wall's normal) she stops; a push to either side
## frees her the next frame. An OPENING (a gate, a doorway, a gap in a hedge: free rays at knee height with
## something solid on both sides, at least FUNNEL_MIN_W across) whose middle is within FUNNEL_NEAR of her path
## draws her through it: the stick is turned toward it by at most FUNNEL_MAX, only while her straight way is
## blocked and the stick points within FUNNEL_CONE of the opening, never against the stick. A wall whose
## collider carries the meta "dog_hop" = true (a place sets it; nothing does by default) is hopped by itself
## when she runs at it with the stick held. Tests read wall_slide, funnel_deg, slide_frames, funnel_frames.
const SLIDE_DEAD := 8.0           # degrees off straight on, below which she stops
const SLIDE_PACE := 0.8           # the least share of her pace kept while sliding (the brief asks 0.6)
const SLIDE_TURN := 1.5           # her turn rate while sliding, times the gait's own
const WALL_HUG := 0.2             # m/s of lean into the wall while sliding
const SLIDE_KEEP_LINE := 25.0     # degrees: a stick leaning into the wall this little keeps her body on its line
const SLIDE_NOSE_IN := 0.2        # her body's heading while sliding: the slide's way plus this much into the wall (about 11 degrees)
const FUNNEL_MAX := 25.0          # degrees of help at most
const FUNNEL_CONE := 45.0         # degrees: the stick within this of the opening, or no help
const FUNNEL_NEAR := 1.0          # m: the opening's middle within this of her path
const FUNNEL_REACH := 1.9         # m: how far the rays look
const FUNNEL_MIN_W := 0.55        # m: narrower is no way through for her
const FUNNEL_RAYS := 13           # -60 to +60 degrees round the stick
const FUNNEL_BLOCK := 1.3         # m: something this near ahead (the middle three rays) and the funnel may help
var wall_on := false
var wall_n := Vector3.ZERO
var wall_slide := Vector3.ZERO
var funnel_deg := 0.0
var slide_frames := 0
var funnel_frames := 0
var _wall_obj: Object = null
var _wall_col := KinematicCollision3D.new()
var _fun_pt = null                # the point she is drawn to (just through the opening), or null
var _fun_c := Vector3.ZERO        # the opening's middle
var _fun_age := 99
var _fun_wall := false            # the opening was found by feeling along a wall (its edge, not its middle, is checked)
var _hop_push := 0.0
var _slide_st := Vector3.ZERO     # the stick when this slide began
var _peel_t := 0.0                # seconds left of stepping off a wall (a lip caught her nose)
var corner_frames := 0
var _wall_last := Vector3(1e6, 0, 0)
const PEEL_V := 1.6               # m/s off the wall while peeling
var peels := 0

## The peel's clock (see _wall_help: a post's lip met along the slide).
func _slide_check(_real: float, dt: float) -> void:
	_peel_t = maxf(0.0, _peel_t - dt)
	_wall_last = global_position

## Would a move by `motion` from xf be stopped by something facing it (not a wall it only runs along)?
func _blocked_along(xf: Transform3D, motion: Vector3) -> bool:
	if not test_move(xf, motion, _wall_col):
		return false
	var nn := _wall_col.get_normal()
	if _wall_col.get_position().y - xf.origin.y < 0.2:
		return false                       # a doorstep or a kerb along the way (met low): hers to hop, not a corner
	return absf(nn.y) <= 0.5 and Vector3(nn.x, 0, nn.z).normalized().dot(motion.normalized()) < -0.3

func _wall_help(mi: Vector3, dt: float) -> Vector3:
	var prev := wall_slide
	wall_slide = Vector3.ZERO
	funnel_deg = 0.0
	var m := Vector2(mi.x, mi.z).length()
	var jumped_far := global_position.distance_to(_wall_last) > 0.6     # placed (a teleport, a new place): last frame's contacts are elsewhere
	_wall_last = global_position
	if jumped_far or m < 0.2 or move_input.length() < 0.2 or hop_t >= 0.0 or paws_t >= 0.0 or tugging or tumble_t > 0.0 or not is_on_floor():
		wall_on = false
		wall_n = Vector3.ZERO
		_fun_age = 99
		_fun_pt = null
		_hop_push = 0.0
		return mi
	var st := Vector3(mi.x, 0, mi.z) / m
	_wall_probe(st, prev)
	var rot := _funnel(st)
	if rot != 0.0:
		st = st.rotated(Vector3.UP, rot)
		funnel_deg = rad_to_deg(rot)
		funnel_frames += 1
	if wall_on:
		var into := st.dot(-wall_n)
		if into > 0.0:
			var along := st + wall_n * into
			# going on round a post's corner: its normal leans back, and with a near-straight stick the stick's part
			# along it flips; while the stick is where it was, she keeps the way she was sliding (round the corner)
			var keep := prev != Vector3.ZERO and st.dot(_slide_st) > 0.97
			if keep and along.dot(prev) < 0.0:
				along = -along
			if along.length() > sin(deg_to_rad(SLIDE_DEAD)) or (keep and along.length() > 0.02):
				wall_slide = along.normalized()
				# something facing her 8 cm along the way: a post's lip (a step 10 cm off the wall frees the way:
				# she peels round it) or an inside corner (it does not: she stops there, as straight on)
				if _blocked_along(global_transform, wall_slide * 0.08):
					if _peel_t <= 0.0 and not _blocked_along(global_transform, wall_n * 0.1) \
							and not _blocked_along(global_transform.translated(wall_n * 0.1), wall_slide * 0.25):
						_peel_t = 0.08
						peels += 1
					elif _peel_t <= 0.0:
						wall_slide = Vector3.ZERO
						corner_frames += 1
			if wall_slide != Vector3.ZERO:
				slide_frames += 1
				if not keep:
					_slide_st = st
			if into > 0.7 and _wall_obj != null and _wall_obj.has_meta("dog_hop") and bool(_wall_obj.get_meta("dog_hop")):
				_hop_push += dt
				if _hop_push > 0.1:
					_hop_push = 0.0
					jump()
			else:
				_hop_push = 0.0
			if wall_slide != Vector3.ZERO:
				# her body turns the way she slides with her nose a little in toward the wall (about 11 degrees, as a
				# dog leans along a fence); a stick leaning into the wall by SLIDE_KEEP_LINE or less keeps her body on
				# the stick's line (already the way she slides; the lens behind her stays off the wall). The slide
				# itself (_slide_dir) runs along the wall
				var lean := asin(clampf(st.dot(-wall_n), 0.0, 1.0))
				if lean <= deg_to_rad(SLIDE_KEEP_LINE):
					return st * m
				return (wall_slide - wall_n * SLIDE_NOSE_IN).normalized() * m
	return st * m

## Did this move touch a wall at an angle short of straight on (with the stick into it)? Then she slides next.
func _glancing() -> bool:
	if not is_on_wall() or move_input.length() < 0.2 or hop_t >= 0.0:
		return false
	var n := get_wall_normal()
	n = Vector3(n.x, 0, n.z)
	if n.length() < 0.1:
		return false
	n = n.normalized()
	var st := Vector3(move_input.x, 0, move_input.z).normalized()
	var into := st.dot(-n)
	return into > 0.0 and (st + n * into).length() > sin(deg_to_rad(SLIDE_DEAD))

## The wall she touches: last frame's move (a side-on contact), else a 6 cm feel toward the one she was on.
func _wall_probe(st: Vector3, prev: Vector3) -> void:
	var n := Vector3.ZERO
	var best := 2.0
	_wall_obj = null
	for i in get_slide_collision_count():
		var c := get_slide_collision(i)
		var nn := c.get_normal()
		if absf(nn.y) > 0.5:
			continue
		nn = Vector3(nn.x, 0, nn.z).normalized()
		# sliding: the contact most in the way she slides (a post ahead); else the one most against the stick
		var d := nn.dot(prev) - 0.01 * absf(nn.dot(st)) if prev != Vector3.ZERO else nn.dot(st)
		if d < best:
			best = d
			n = nn
			_wall_obj = c.get_collider()
	if n == Vector3.ZERO and wall_on and wall_n != Vector3.ZERO:
		if test_move(global_transform, -wall_n * 0.06, _wall_col):
			var nn := _wall_col.get_normal()
			if absf(nn.y) <= 0.5:
				n = Vector3(nn.x, 0, nn.z).normalized()
				_wall_obj = _wall_col.get_collider()
	if n != Vector3.ZERO:
		# a kerb or a step (a flat top 4 to STEP_H cm up just beyond its face) is hers to hop, not a wall to slide along
		var top := _top_at(get_world_3d().direct_space_state, -n, 0.42, STEP_H)
		if not top.is_empty():
			var rise: float = float(top["y"]) - global_position.y
			if rise > 0.04 and rise <= STEP_H:
				n = Vector3.ZERO
	wall_on = n != Vector3.ZERO
	if wall_on:
		wall_n = n

## Touching a wall: feel along it both ways (knee-high rays into it every 12 cm, out to 1.6 m) for where it
## stops and starts again: an opening at least FUNNEL_MIN_W across (or one that runs on past the reach) whose
## nearest edge is within FUNNEL_CONE of the stick. Sets _fun_c (its middle on the wall's line) and _fun_pt.
func _wall_walk(st: Vector3) -> bool:
	var space := get_world_3d().direct_space_state
	var q := PhysicsRayQueryParameters3D.new()
	q.collision_mask = collision_mask
	q.exclude = [get_rid()]
	var t := wall_n.cross(Vector3.UP).normalized()
	var o := global_position + Vector3(0, 0.26, 0)
	var best := INF
	for sgn in [1.0, -1.0]:
		var dir: Vector3 = t * sgn
		if dir.dot(st) < -0.2:
			continue
		# only as far along as she could go (a sample inside the next wall would read as open)
		q.from = o + wall_n * 0.05
		q.to = q.from + dir * 1.9
		var hr := space.intersect_ray(q)
		var room_along := 1.9 if hr.is_empty() else (q.from as Vector3).distance_to(hr["position"]) - 0.25
		var a := -1.0
		var b := -1.0
		var k := 1
		while k <= 14 and k * 0.12 <= room_along:
			var d := k * 0.12
			q.from = o + dir * d + wall_n * 0.05
			q.to = q.from - wall_n * 0.55
			var h := space.intersect_ray(q)
			var hit := not h.is_empty() and absf((h["normal"] as Vector3).y) <= 0.6
			if not hit and a < 0.0:
				a = d
			elif hit and a >= 0.0:
				b = d
				break
			k += 1
		if a < 0.0:
			continue
		if b < 0.0:
			b = a + 1.0
		if b - a < FUNNEL_MIN_W:
			continue
		var edge := o + dir * a - wall_n * 0.3
		var to_e := Vector3(edge.x - o.x, 0, edge.z - o.z)
		var ang := absf(st.signed_angle_to(to_e, Vector3.UP))
		var cw := Vector3(o.x, global_position.y, o.z) + dir * ((a + b) * 0.5) - wall_n * 0.3
		if ang <= deg_to_rad(FUNNEL_CONE) and ang < best and not _roofed(cw):
			best = ang
			_fun_c = cw
			_fun_pt = _fun_c - wall_n * 0.4
			_fun_wall = true
	return _fun_pt != null

## Is there a top over this point between 0.3 and 1.2 m (a table, a bench, a shelf)? Then the gap under
## it is not a way through for the funnel (she may still walk in under it by the stick).
func _roofed(p: Vector3) -> bool:
	var q := PhysicsRayQueryParameters3D.create(Vector3(p.x, global_position.y + 1.2, p.z), Vector3(p.x, global_position.y + 0.3, p.z), collision_mask, [get_rid()])
	return not get_world_3d().direct_space_state.intersect_ray(q).is_empty()

## The funnel: the help in radians (signed, about UP) toward an opening near her path, or 0. The rays look
## every other frame; between, the last opening found is checked again against the stick as it is now.
func _funnel(st: Vector3) -> float:
	_fun_age += 1
	if sprint_input or ground_speed > TROT + 0.4:
		# at a run there is no time to turn 25 degrees before the wall: she slides instead
		_fun_pt = null
		return 0.0
	if _fun_age >= 2:
		_fun_age = 0
		_funnel_scan(st)
	if _fun_pt == null:
		return 0.0
	var p := global_position
	var to_c := Vector3(_fun_c.x - p.x, 0, _fun_c.z - p.z)
	if to_c.length() < 0.15:
		return 0.0
	if not _fun_wall:
		if to_c.dot(st) <= 0.0 or absf(st.signed_angle_to(to_c, Vector3.UP)) > deg_to_rad(FUNNEL_CONE):
			return 0.0
		if absf(to_c.dot(st.cross(Vector3.UP).normalized())) > FUNNEL_NEAR:
			return 0.0
	var to_p: Vector3 = Vector3(_fun_pt.x - p.x, 0, _fun_pt.z - p.z)
	var a := st.signed_angle_to(to_p, Vector3.UP)
	return clampf(a, -deg_to_rad(FUNNEL_MAX), deg_to_rad(FUNNEL_MAX))

func _funnel_scan(st: Vector3) -> void:
	_fun_pt = null
	if wall_on and _wall_walk(st):
		return
	var space := get_world_3d().direct_space_state
	var o := global_position + Vector3(0, 0.26, 0)
	var q := PhysicsRayQueryParameters3D.new()
	q.collision_mask = collision_mask
	q.exclude = [get_rid()]
	var dd := PackedFloat32Array()
	var pp := PackedVector3Array()
	var near := FUNNEL_REACH
	var half := FUNNEL_RAYS / 2
	for i in FUNNEL_RAYS:
		var dir := st.rotated(Vector3.UP, deg_to_rad((i - half) * 10.0))
		q.from = o
		q.to = o + dir * FUNNEL_REACH
		var h := space.intersect_ray(q)
		if h.is_empty() or absf((h["normal"] as Vector3).y) > 0.6:
			dd.append(-1.0)
			pp.append(o + dir * FUNNEL_REACH)
		else:
			var d := o.distance_to(h["position"])
			dd.append(d)
			pp.append(h["position"])
			near = minf(near, d)
	var blocked := wall_on
	for r in [half - 1, half, half + 1]:
		if dd[r] >= 0.0 and dd[r] < FUNNEL_BLOCK:
			blocked = true
	if not blocked:
		return
	# open: nothing within reach, or much deeper than the nearest thing (a doorway with a room behind it)
	var open := []
	for i in FUNNEL_RAYS:
		open.append(dd[i] < 0.0 or dd[i] > near + 0.9)
	var best := INF
	var k := 0
	while k < FUNNEL_RAYS:
		if not open[k]:
			k += 1
			continue
		var j := k
		while j + 1 < FUNNEL_RAYS and open[j + 1]:
			j += 1
		if k > 0 and j < FUNNEL_RAYS - 1:
			var pa: Vector3 = pp[k - 1]
			var pb: Vector3 = pp[j + 1]
			var w := Vector2(pa.x - pb.x, pa.z - pb.z).length()
			if w >= FUNNEL_MIN_W:
				var c := (pa + pb) * 0.5
				var to_c := Vector3(c.x - o.x, 0, c.z - o.z)
				var ang := absf(st.signed_angle_to(to_c, Vector3.UP))
				if ang <= deg_to_rad(FUNNEL_CONE) and ang < best and to_c.dot(st) > 0.0 \
						and absf(to_c.dot(st.cross(Vector3.UP).normalized())) <= FUNNEL_NEAR and not _roofed(c):
					best = ang
					var nrm := Vector3(pb.z - pa.z, 0, pa.x - pb.x).normalized()
					if nrm.dot(to_c) < 0.0:
						nrm = -nrm
					_fun_c = Vector3(c.x, global_position.y, c.z)
					_fun_pt = _fun_c + nrm * 0.4
					_fun_wall = false
		k = j + 1

## Up by a step (4 Dec evening). Pushed at a thing higher than a kerb and up to
## STEP_H (a crate, a low wall, then from there a sill) for STEP_PUSH seconds, she
## hops onto it on a short arc. She lands with her middle on the top, as far in as
## it goes; a narrow sill is fine. Never a hop onto something she cannot stand on
## or cannot leave: the landing spot must fit her whole body (a top under a shelf,
## or a narrow ledge against a wall, is refused). Down is a plain jump or a walk
## off the edge; through an open window she walks on, drops in and lands.
## State: step_hops (a count), hopping (in the air on a hop).
const STEP_H := 0.52
const STEP_PUSH := 0.12
var step_hops := 0
var _push_t := 0.0

func _step_up(dt: float) -> void:
	var heavy := carrying != null and carrying.heavy
	var mi := Vector3(move_input.x, 0, move_input.z)
	if not (is_on_floor() and is_on_wall()) or heavy or sitting or mi.length() < 0.3 or guilty_t > 0.0:
		_push_t = 0.0
		return
	var fwd := forward()
	var n := get_wall_normal()
	n.y = 0.0
	if n.length() < 0.1 or n.normalized().dot(fwd) > -0.5 or mi.normalized().dot(-n.normalized()) < 0.5:
		_push_t = 0.0
		return
	var space := get_world_3d().direct_space_state
	var top := _top_at(space, fwd, 0.45, STEP_H)
	if top.is_empty():
		_push_t = 0.0
		return
	var rise: float = top["y"] - global_position.y
	if rise <= KERB_H + 0.02 or rise > STEP_H:
		_push_t = 0.0
		return
	_push_t += dt
	if _push_t < STEP_PUSH:
		return
	# where she lands: her middle as far onto the top as it goes, and her whole
	# body must fit there (head room, nothing in the way): else no hop
	for d in [0.77, 0.67, 0.57]:
		var t2 := _top_at(space, fwd, d, STEP_H)
		if t2.is_empty() or absf(float(t2["y"]) - float(top["y"])) > 0.04:
			continue
		var to: Vector3 = Vector3(global_position.x, float(t2["y"]), global_position.z) + fwd * d
		if not _fits_at(to + Vector3(0, 0.04, 0)):
			continue
		hop_from = global_position
		hop_to = to + Vector3(0, 0.02, 0)
		hop_t = 0.0
		hop_dur = 0.46
		hop_arc = 0.12 + rise * 0.3
		speed = 0.0
		_push_t = 0.0
		step_hops += 1
		sound.emit("hop")
		return

## A flat top just ahead at distance d (a ray down from above it), no higher
## than h over the paws: {"y": its height} or {}.
func _top_at(space: PhysicsDirectSpaceState3D, fwd: Vector3, d: float, h: float) -> Dictionary:
	var from := global_position + fwd * d + Vector3(0, h + 0.1, 0)
	var q := PhysicsRayQueryParameters3D.create(from, from - Vector3(0, h + 0.1, 0), collision_mask, [get_rid()])
	var hit := space.intersect_ray(q)
	if hit.is_empty() or (hit["normal"] as Vector3).y < 0.85:
		return {}
	return {"y": (hit["position"] as Vector3).y}

## Would the dog's body fit standing at p (facing as now)?
func _fits_at(p: Vector3) -> bool:
	var q := PhysicsShapeQueryParameters3D.new()
	q.shape = body_cs.shape
	q.transform = Transform3D(global_transform.basis, p) * body_cs.transform
	q.collision_mask = collision_mask
	q.exclude = [get_rid()]
	return get_world_3d().direct_space_state.intersect_shape(q, 1).is_empty()

func forward() -> Vector3:
	return Vector3(-sin(heading), 0, -cos(heading))

func mouth_pos() -> Vector3:
	return body.mouth.global_position

func in_cover() -> bool:
	return room.in_cover(global_position) and is_on_floor()

## Step 10 (9): her scripts' share of a frame, for tests only (prof_on): microseconds
## summed per piece ("dog" the whole physics step, "body" the body's animate, "dust").
var prof_on := false
var prof := {}
func _prof(nm: String, t0: int) -> void:
	var a: Array = prof.get(nm, [0, 0])
	prof[nm] = [int(a[0]) + Time.get_ticks_usec() - t0, int(a[1]) + 1]

func _physics_process(dt: float) -> void:
	if prof_on:
		var t0 := Time.get_ticks_usec()
		_physics_step(dt)
		_prof("dog", t0)
	else:
		_physics_step(dt)

func _physics_step(dt: float) -> void:
	_greet_scan()
	bark_cd = maxf(0.0, bark_cd - dt)
	guilty_t = maxf(0.0, guilty_t - dt)
	happy_t = maxf(0.0, happy_t - dt)
	yank_t = maxf(0.0, yank_t - dt)
	bump_t = maxf(0.0, bump_t - dt)
	bump_cd = maxf(0.0, bump_cd - dt)
	turn_prompt = maxf(0.0, turn_prompt - dt)
	var mi := move_input
	var auto_sprint := false
	if mi.length() < 0.05 and guilty_t <= 0.0 and carrying == null:
		if mood.zoom_t > 0.0 and not sitting:
			# zoomies: a quick tight loop, only while the thumb is off the stick
			_zoom_a += dt * 3.2
			mi = Vector3(-sin(heading + 0.55), 0, -cos(heading + 0.55))   # a fast loop about 1 m across
			auto_sprint = true
		elif mood.chase_t > 0.0:
			# chasing its tail: spin on the spot
			heading = wrapf(heading + dt * 8.5, -PI, PI)
	caught_t = maxf(0.0, caught_t - dt)
	if guilty_t > 0.0 or hi_hold > 0.0 or (steal_t >= 0.0 and steal_t < STEAL_LOCK) or (caught_t > 0.0 and caught_len - caught_t < CAUGHT_LOCK):
		mi = Vector3.ZERO
	if steal_t >= 0.0 and steal_t < HITSTOP:
		# the held picture: she does not move or change at all (the clock runs on)
		steal_t += dt
		velocity = Vector3.ZERO
		speed = 0.0
		return
	mi = _wake_move(mi, dt)
	if lie_on:
		# lying down: the stick (or a jump) gets her up at once
		if mi.length() > 0.3 or buffer_t > 0.0 or not is_on_floor():
			lie_on = false
			buffer_t = 0.0
		else:
			mi = Vector3.ZERO
	lie_w = move_toward(lie_w, 1.0 if lie_on else 0.0, dt * (2.2 if lie_on else 4.0))
	mi = _wall_help(mi, dt)
	var m := minf(mi.length(), 1.0)
	noisy_t += dt
	if m > 0.15 and sitting:
		sitting = false
	var mult := carrying.speed_mult if carrying else 1.0
	var heavy := carrying != null and carrying.heavy
	var target_speed := 0.0
	var sprinting := false
	if m > 0.05 and not sitting:
		# the gait is the stick's reach (step 10): a small push walks, half trots,
		# full runs (the touch stick sets sprint_input at full reach, ui.run_on);
		# Sneak caps it all at a creep
		if ((sprint_input and m > 0.3) or auto_sprint) and not sneak_on:
			target_speed = SPRINT if not auto_sprint else 5.6
			sprinting = not auto_sprint
		elif walk_input or m < WALK_REACH:
			# the walk's own ramp is the old one (a lane that steers with a small push,
			# the sniff garden's first person, keeps its speed); the walk ends at
			# WALK_REACH and the trot ramps on from there
			target_speed = WALK * clampf(m / WALK_RAMP, 0.35, 1.0)
		else:
			target_speed = lerpf(WALK * WALK_REACH / WALK_RAMP, TROT, clampf((m - WALK_REACH) / 0.3, 0.0, 1.0))
		if sneak_on:
			target_speed = minf(target_speed, SNEAK_SPEED * clampf(m / 0.6, 0.4, 1.0))
		target_speed *= mult
		var want := atan2(-mi.x, -mi.z)
		var delta := wrapf(want - heading, -PI, PI)
		turn_off = delta
		var rate := TURN_STAND
		if ground_speed > 0.2:
			rate = TURN_WALK if ground_speed < 2.4 else (TURN_TROT if ground_speed < 4.8 else TURN_SPRINT)
		rate = deg_to_rad(rate)
		if heavy:
			rate *= 0.7
			if not sprinting:
				# keep the turn gentle enough that the buns stay put (v * w <= 3 m/s2)
				rate = minf(rate, 3.0 / maxf(ground_speed, 0.6))
		if absf(delta) > deg_to_rad(100) and ground_speed < 1.0:
			rate *= 1.6
		if wall_slide != Vector3.ZERO:
			rate *= SLIDE_TURN
		heading += clampf(delta, -rate * dt, rate * dt)
		# far off the wanted direction: slow down and turn first (sliding along a wall she keeps her pace)
		var c := cos(clampf(absf(delta), 0.0, PI * 0.5))
		target_speed *= maxf(c, SLIDE_PACE if wall_slide != Vector3.ZERO else 0.15)
	if m <= 0.05 and not auto_sprint:
		turn_off = 0.0
	# a sprint from a near stand on a smooth floor: the paws scrabble first
	var sprint_start := sprinting and not _was_sprinting and ground_speed < 2.0
	_was_sprinting = sprinting
	var acc := HEAVY_ACCEL if heavy else (ACCEL if target_speed > speed else DECEL)
	# the scrabble (paws spinning before a run bites) never holds her back off the
	# mark: she leaves at full grip; only the run's kick past a trot is late
	if mood.scrabble_t > 0.0 and target_speed > speed and speed > TROT:
		acc *= DogMood.SCRABBLE_GRIP
	speed = move_toward(speed, target_speed, acc * dt)
	if yank_t > 0.0:
		speed *= 0.2
	# a skid: the dog slides on along the old way for a moment while it turns
	var f0 := forward()
	if mood.skid_t > 0.0 and _slide_dir != Vector3.ZERO:
		# a skid slides on further on smooth ground (tile, wood), less on grass
		_slide_dir = _slide_dir.slerp(f0, minf(1.0, dt * 5.0 / skid_slip())).normalized()
	else:
		_slide_dir = f0
	if wall_slide != Vector3.ZERO:
		_slide_dir = wall_slide                     # along the wall at once; the body turns after it
	var hv := _slide_dir * speed
	_gap_assist(hv, dt)
	hv = _slide_dir * speed + _gap_lateral
	if wall_slide != Vector3.ZERO:
		hv -= wall_n * (WALL_HUG if _peel_t <= 0.0 else -PEEL_V)   # a light lean on it (the wall keeps answering); peeling: off it
	_feel_ctx = {"sprint_start": sprint_start}
	# jump (buffer + coyote)
	var on_floor := is_on_floor()
	coyote_t = COYOTE if on_floor else maxf(0.0, coyote_t - dt)
	buffer_t = maxf(0.0, buffer_t - dt)
	var vy := velocity.y
	if hop_t >= 0.0:
		_feel(dt)
		_hop_step(dt)
		return
	if paws_t >= 0.0:
		_paws_step(dt)
		if carrying:
			carrying.tick(dt, mouth_pos(), Vector3.ZERO, global_transform.basis, false, global_position.y)
		_feel(dt)
		body.jaw_open = 0.12 if carrying else 0.0
		body.animate(dt, 0.0, 1.0, false, false, false)
		return
	if tugging or tumble_t > 0.0 or tug_w > 0.0 or tumble_w > 0.0:
		_tug_step(dt)
		_feel(dt)
		body.jaw_open = 0.18 if tugging else 0.0
		body.animate(dt, 0.0, 1.0, false, false, false)
		return
	if buffer_t > 0.0 and coyote_t > 0.0 and not sitting and crouch_t < 0.0:
		var jm := carrying.jump_mult if carrying else 1.0
		if jm > 0.0 and on_floor and _try_assisted_hop(jm):
			buffer_t = 0.0
			jump_count += 1
			sound.emit("hop")
			return
		if jm > 0.0:
			# anticipation (step 10): a quick crouch, JUMP_CROUCH s, then up; she
			# keeps moving meanwhile, and leaves the ground well inside 120 ms
			crouch_t = JUMP_CROUCH
			_crouch_jm = jm
			body.land(0.6)
		else:
			bumped.emit("heavy")
		buffer_t = 0.0
	if crouch_t >= 0.0:
		crouch_t -= dt
		if crouch_t < 0.0:
			if coyote_t > 0.0 or on_floor:
				var h := (JUMP_H_SPRINT if ground_speed > 4.5 else JUMP_H) * _crouch_jm
				vy = sqrt(maxf(0.5, 2.0 * GRAVITY * h - HANG_V * HANG_V * (1.0 / HANG_G - 1.0)))
				hang = true
				coyote_t = 0.0
				jump_count += 1
				sound.emit("hop")
				jumped.emit()
			crouch_t = -1.0
	if not on_floor:
		vy -= GRAVITY * dt * (HANG_G if hang and absf(vy) < HANG_V else 1.0)
	velocity = Vector3(hv.x, vy, hv.z)
	rotation.y = heading
	move_and_slide()
	if is_on_floor() and is_on_wall() and speed > 0.4 and not heavy:
		_kerb_hop(hv)
	_step_up(dt)
	var real := Vector2(velocity.x, velocity.z).length()
	ground_speed = real
	_slide_check(real, dt)
	# a blocked dog does not keep a big commanded speed (brief 140: a glancing touch is no block, she slides on)
	if speed > real + 0.6 and is_on_floor() and not _glancing():
		speed = real + 0.6
	# landing squash
	if not is_on_floor():
		air_peak = maxf(air_peak, -velocity.y)
	elif was_air:
		hang = false
		body.land(air_peak / 6.0)
		landed.emit(air_peak / 6.0)
		mood.on_land(air_peak / 6.0)
		if air_peak > 2.0:
			sound.emit("land")
		air_peak = 0.0
	was_air = not is_on_floor()
	if not was_air:
		jump_base_y = global_position.y
	_check_gap_bump(target_speed, real, dt)
	_dust_tick(dt, real)
	_steal_tick(dt)
	_treat_tick(dt)
	_greet_tick(dt)
	_hi_tick(dt)
	_give_tick(dt)
	_take_tick(dt)
	_nose_tick(dt)
	_wear_tick(dt)
	_come_tick(dt)
	_shake_tick(dt)
	# the quiet walk: a part-way stick, on the ground, at a walk; or the Sneak toggle
	var soft_walk := is_on_floor() and not sprinting and not auto_sprint and m > 0.05 and (m < QUIET_STICK or walk_input) and real <= WALK + 0.15
	sneaking = soft_walk or (sneak_on and is_on_floor() and real <= SNEAK_SPEED + 0.2)
	if mood.scrabble_t > 0.0 or mood.skid_t > 0.0:
		noisy_t = 0.0
	# the body's channel: the Sneak toggle is belly low (1, standing still too); the
	# part-way stick only careful paws and a lowered head (SOFT_WALK_SNEAK)
	var sneak_to := 0.0
	if sneak_on and not sitting and not lie_on:
		sneak_to = 1.0
	elif soft_walk:
		sneak_to = SOFT_WALK_SNEAK
	sneak = move_toward(sneak, sneak_to, dt * 4.0)
	quiet = is_on_floor() and noisy_t >= QUIET_AFTER and (sneaking or real < 0.2)
	# how far she can be heard (metres): paws and collar by her speed, a fifth of
	# it sneaking, anything startling (a bark, a landing, a skid) loud for a moment
	var hr := HEARD_STILL if real < 0.15 else HEARD_BASE + real * HEARD_PER_MS
	if sneak_on:
		hr *= HEARD_SNEAK
	if noisy_t < QUIET_AFTER:
		hr = maxf(hr, HEARD_LOUD)
	heard_r = hr if hr > heard_r else move_toward(heard_r, hr, dt * 6.0)
	# carried thing
	if carrying:
		# the sausages hang from one corner of the mouth, not its middle
		var mp := mouth_pos()
		if carrying.kind == "sausages":
			mp -= global_transform.basis.x * 0.045
		carrying.tick(dt, mp, velocity, global_transform.basis, sprinting, global_position.y)
		_update_proxy()
	_pick_target()
	# pleasure: the tail is a gauge
	var p := 0.35
	if carrying:
		p = 0.8
	if sitting:
		p = maxf(p, 0.55)
	if happy_t > 0.0:
		p = 1.0
	pleasure = p
	body.heavy = 1.0 if heavy else 0.0
	body.jaw_open = 0.12 if carrying else 0.0
	if take_w > 0.0 and take_thing != null:
		# the take: the mouth opens softly as the nose comes to the hand, closes on it
		body.jaw_open = maxf(body.jaw_open, 0.2 * take_w * clampf((take_clock - 0.3) / 0.4, 0.0, 1.0))
	var hx := 0.0
	if bump_t > 0.0:
		hx = sin(bump_t / 0.4 * PI) * -0.25
	if yank_t > 0.0:
		hx += sin(yank_t / 0.4 * PI) * 0.3
	body.head_extra = Vector3(hx, 0, sin(bump_t * 20.0) * 0.08 if bump_t > 0.0 else 0.0)
	_feel(dt)
	var tb := Time.get_ticks_usec() if prof_on else 0
	body.animate(dt, real, pleasure, sitting or mood.brake_t > 0.0, not is_on_floor() and absf(velocity.y) > 0.5, guilty_t > 0.0 or caught_t > _hope_len())
	if prof_on:
		_prof("body", tb)

var _feel_ctx := {}
var channels := {}
## The brain's frame: what the dog is doing goes in, the channels go to the body.
func _feel(dt: float) -> void:
	var ahead := global_position + Vector3(0, 0.3, 0)
	var hv := Vector3(velocity.x, 0, velocity.z)
	ahead += (hv.normalized() if hv.length() > 0.3 else forward()) * 2.0
	var smooth := true
	if room and room.has_method("is_rug"):
		smooth = not room.is_rug(global_position)
	_gk_t -= dt
	var ctx := {
		"slip": skid_slip(),
		"speed": ground_speed, "input": move_input.length(), "sprint_start": _feel_ctx.get("sprint_start", false),
		"turn_off": turn_off, "smooth_floor": smooth, "carrying": carrying.kind if carrying else "",
		"heavy": carrying != null and carrying.heavy, "sitting": sitting, "airborne": not is_on_floor(),
		"guilty": guilty_t > 0.0, "target": target.grab_point() if target else null, "ahead": ahead,
		"look_hint": look_hint, "tail_pos": global_transform * Vector3(0, 0.45, 0.65),
	}
	_feel_ctx = {}
	channels = mood.tick(dt, ctx)
	if hello_w > 0.0 or bow_w > 0.0:
		channels = channels.duplicate()
		if hello_w > 0.0:
			# the hello: nose forward, a soft low wag, eyes on it
			channels["hello"] = hello_w
			channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.05, hello_w)
			channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 0.45, hello_w)
			channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 2.2, hello_w)
			channels["tail_spin"] = 0.0
			channels["brow"] = lerpf(float(channels.get("brow", 0.0)), 0.4, hello_w)
		if bow_w > 0.0:
			# the play bow: tail high and going, ears up, a happy face
			channels["bow"] = bow_w
			channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.85, bow_w)
			channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 0.9, bow_w)
			channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 7.5, bow_w)
			channels["tail_spin"] = 0.0
			channels["eye_happy"] = maxf(float(channels.get("eye_happy", 0.0)), 0.5 * bow_w)
			for e in ["ear_l", "ear_r"]:
				channels[e] = lerpf(float(channels.get(e, 0.0)), 0.35, bow_w)
		if hello_at is Vector3:
			channels["look"] = (hello_at as Vector3) + Vector3(0, 0.15, 0)
	if paws_w > 0.0:
		# paws up: the tail going, ears up a little, a happy face
		channels = channels.duplicate()
		channels["paws_up"] = paws_w
		channels["paws_h"] = paws_h
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.55, paws_w)
		channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 1.0, paws_w)
		channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 6.5, paws_w)
		channels["tail_spin"] = 0.0
		channels["eye_happy"] = maxf(float(channels.get("eye_happy", 0.0)), 0.35 * paws_w)
		if not _paws_reached:
			channels["look"] = _paws_at
	if sneak > 0.0:
		# creeping: the tail low and nearly still, the ears a little back
		channels = channels.duplicate()
		channels["sneak"] = sneak
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), -0.45, sneak * 0.8)
		channels["tail_wag"] = float(channels.get("tail_wag", 0.0)) * (1.0 - 0.75 * sneak)
		for e in ["ear_l", "ear_r"]:
			channels[e] = lerpf(float(channels.get(e, 0.0)), -0.3, sneak * 0.6)
	if dig > 0.0:
		channels = channels.duplicate()
		channels["dig"] = dig
	if lie_w > 0.0:
		# lying down awake: head up, a slow sweep of the tail on the floor
		channels = channels.duplicate()
		channels["lie"] = maxf(float(channels.get("lie", 0.0)), LIE_AWAKE * lie_w)
		channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 0.35, lie_w)
		channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 1.6, lie_w)
	if tug_w > 0.0 or tumble_w > 0.0:
		# tug: tail high and going fast, ears back a little with the effort;
		# the tumble: eyes wide for a moment, then a happy face
		channels = channels.duplicate()
		channels["tug"] = tug_w
		channels["tug_pull"] = tug_force * tug_w
		channels["tug_shake"] = tug_shake
		channels["tumble"] = tumble_w
		var tw := maxf(tug_w, tumble_w)
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.5, tw)
		channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 1.0, tw)
		channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 7.0, tw)
		channels["tail_spin"] = 0.0
		for e in ["ear_l", "ear_r"]:
			channels[e] = lerpf(float(channels.get(e, 0.0)), -0.35, tug_w * tug_force)
		channels["eye_wide"] = maxf(float(channels.get("eye_wide", 0.0)), tumble_w)
		channels["eye_happy"] = maxf(float(channels.get("eye_happy", 0.0)), 0.3 * tug_w)
		if tugging:
			channels["look"] = tug_at
	if shake_body_w > 0.0:
		channels = channels.duplicate()
		channels["shake"] = 1.0 if shake_body_t > 0.0 else float(channels.get("shake", 0.0))
		channels["shake_body"] = shake_body_w
		channels["shake_wave"] = clampf(1.0 - shake_body_t / shake_body_len, 0.0, 1.0)
		channels["blink"] = maxf(float(channels.get("blink", 0.0)), 0.75 * shake_body_w)
	if come_w > 0.0:
		# come on: a look back over her shoulder, ears up, tail high and going
		channels = channels.duplicate()
		channels["come_on"] = come_w
		channels["come_on_side"] = come_side
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.6, come_w)
		channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 1.0, come_w)
		channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 6.0, come_w)
		channels["brow"] = lerpf(float(channels.get("brow", 0.0)), 0.6, come_w)
		for e in ["ear_l", "ear_r"]:
			channels[e] = lerpf(float(channels.get(e, 0.0)), 0.3, come_w)
		channels.erase("look")
	if wear_w > 0.0:
		channels = channels.duplicate()
		channels["wear"] = wear_w
		channels["peep"] = peep_w
		for e in ["ear_l", "ear_r"]:
			channels[e] = lerpf(float(channels.get(e, 0.0)), -0.6, wear_w * (1.0 - peep_w * 0.5))
	if nose_w > 0.0:
		channels = channels.duplicate()
		channels["nose"] = nose_w
		channels["look"] = nose_at
	if give_w > 0.0:
		# give: sitting tall, nose up to them, the tail sweeping, a hopeful face
		channels = channels.duplicate()
		channels["give"] = give_w
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.45, give_w)
		channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 1.0, give_w)
		channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 5.5, give_w)
		channels["tail_spin"] = 0.0
		channels["brow"] = lerpf(float(channels.get("brow", 0.0)), 0.7, give_w)
		channels["eye_happy"] = maxf(float(channels.get("eye_happy", 0.0)), 0.25 * give_w)
		if give_at is Vector3:
			channels["look"] = give_at
	if take_w > 0.0:
		# take (the mirror of give): eyes on the hand, the nose reaching up to it,
		# ears forward, a slow hopeful wag, a gentle face
		channels = channels.duplicate()
		channels["take"] = take_w
		channels["ear_alert"] = maxf(float(channels.get("ear_alert", 0.0)), 0.6 * take_w)
		channels["tail_height"] = lerpf(float(channels.get("tail_height", 0.0)), 0.2, take_w)
		channels["tail_wag"] = lerpf(float(channels.get("tail_wag", 0.0)), 0.55, take_w)
		channels["tail_rate"] = lerpf(float(channels.get("tail_rate", 2.0)), 2.5, take_w)
		channels["tail_spin"] = 0.0
		channels["brow"] = lerpf(float(channels.get("brow", 0.0)), 0.5, take_w)
		if take_at is Vector3:
			channels["look"] = take_at
	_steal_channels()
	_treat_channels()
	_caught_channels()
	_wake_channels()
	_jump_channels()
	if not test_channels.is_empty():
		channels = channels.duplicate()
		for k in test_channels:
			var v = test_channels[k]
			channels[k] = Vector3(v[0], v[1], v[2]) if v is Array else v
	while mood.voice_q.size() > 0:
		sound.emit(mood.voice_q.pop_front())
	if body.has_method("set_channels"):
		body.set_channels(channels)

## brief 127: the jump's channels for the body: crouch (1 while she gathers
## herself) and air_v (+1 rising fast .. -1 falling fast, 0 on the ground).
func _jump_channels() -> void:
	channels = channels.duplicate()
	channels["crouch"] = 1.0 if crouch_t >= 0.0 else 0.0
	channels["air_v"] = 0.0 if is_on_floor() else clampf(velocity.y / 5.0, -1.0, 1.0)

## Assisted hop (Simple Controls "B: hop / highlighted traversal", canon C§13.1):
## Jump beside a top the dog can reach (a stool, the sofa, a chair) lands it on
## top, on a short arc, even if its nose is already under the edge. With nothing
## to land on, or a table overhead, it is an ordinary jump.
var hop_t := -1.0
var hop_from := Vector3.ZERO
var hop_to := Vector3.ZERO
const HOP_DUR := 0.42
var hop_dur := HOP_DUR
var hop_arc := 0.22

func _try_assisted_hop(jm: float) -> bool:
	var space := get_world_3d().direct_space_state
	var mask := collision_mask
	var up := PhysicsRayQueryParameters3D.create(global_position + Vector3(0, 0.3, 0), global_position + Vector3(0, 1.1, 0), mask, [get_rid()])
	if not space.intersect_ray(up).is_empty():
		return false
	var f := forward()
	for dist in [0.45, 0.6, 0.75, 0.9]:
		var top: Vector3 = global_position + f * float(dist) + Vector3(0, 1.4, 0)
		var q := PhysicsRayQueryParameters3D.create(top, top + Vector3(0, -1.4, 0), mask, [get_rid()])
		var hit := space.intersect_ray(q)
		if hit.is_empty() or hit.normal.y < 0.8:
			continue
		var h: float = hit.position.y - global_position.y
		if h < 0.3:
			continue
		if h > JUMP_H * jm + 0.02:
			return false
		hop_from = global_position
		hop_to = hit.position + Vector3(0, 0.02, 0)
		hop_t = 0.0
		hop_dur = HOP_DUR
		hop_arc = 0.22
		speed = 0.0
		return true
	return false

func _hop_step(dt: float) -> void:
	hop_t += dt
	var k := minf(hop_t / hop_dur, 1.0)
	var arc := 4.0 * hop_arc * k * (1.0 - k)
	# up first, then over: the rise leads the reach so the paws clear the edge
	var up_k := 1.0 - pow(1.0 - k, 3.0)
	var fw_k := k * k * (3.0 - 2.0 * k)
	var p := hop_from.lerp(hop_to, fw_k)
	p.y = lerpf(hop_from.y, hop_to.y, up_k) + arc
	global_position = p
	velocity = Vector3.ZERO
	body.animate(dt, 0.0, pleasure, false, k < 0.9, false)
	if k >= 1.0:
		hop_t = -1.0
		hop_dur = HOP_DUR       # (a scene may start a hop by hand: it gets the plain arc)
		hop_arc = 0.22
		body.land(0.5)
		mood.on_land(0.5)
		sound.emit("land")
		was_air = false

var _gap_lateral := Vector3.ZERO
## Simple Controls assist at the marked gap: near the door, ease the dog onto
## the line through the gap so a thumb does not have to be exact.
func _gap_assist(hv: Vector3, dt: float) -> void:
	_gap_lateral = Vector3.ZERO
	if room == null or speed < 0.2:
		return
	var w: Vector3 = global_position - room.gap_mid
	w.y = 0
	var u: Vector3 = room.gap_dir
	var along: float = w.dot(u)
	if absf(along) > 0.9:
		return
	# only when the dog is already lined up with the gap AND the thumb asks for it
	var f := forward()
	var fa := f.dot(u)
	if absf(fa) < 0.75 or move_input.length() < 0.2 or absf(move_input.normalized().dot(u)) < 0.7:
		return
	var lateral: Vector3 = w - u * along
	if lateral.length() > 0.35:
		return
	_gap_lateral = -lateral * 2.5
	# turn the nose along the passage too
	var want := atan2(-u.x * signf(fa), -u.z * signf(fa))
	heading += clampf(wrapf(want - heading, -PI, PI), -2.0 * dt, 2.0 * dt)

func _check_gap_bump(target_speed: float, real: float, dt: float) -> void:
	if carrying == null or not carrying.long or carrying.orient != "cross" or room == null:
		stuck_t = 0.0
		return
	var near := global_position.distance_to(room.gap_mid) < 1.25
	if near and target_speed > 0.4 and real < target_speed * 0.35:
		stuck_t += dt
	else:
		stuck_t = maxf(0.0, stuck_t - dt * 2.0)
	if stuck_t > 0.12:
		turn_prompt = 2.5
		if bump_cd <= 0.0:
			bump_t = 0.4
			bump_cd = 1.2
			bumped.emit("gap")
			sound.emit("thunk")

var _box_shape := BoxShape3D.new()
var _cyl_shape := CylinderShape3D.new()
## Shape the proxy for what is carried: a box, or a flat cylinder for round things.
func _set_proxy(pr: Dictionary) -> void:
	if pr.has("r"):
		_cyl_shape.radius = pr["r"]
		_cyl_shape.height = pr["size"].y
		if proxy_cs.shape != _cyl_shape:
			proxy_cs.shape = _cyl_shape
	else:
		_box_shape.size = pr["size"]
		if proxy_cs.shape != _box_shape:
			proxy_cs.shape = _box_shape
	proxy_cs.position = pr["pos"]

func _update_proxy() -> void:
	var pr := carrying.proxy()
	if proxy_cs.position != pr["pos"] or (proxy_cs.shape == _box_shape and _box_shape.size != pr["size"]):
		_set_proxy(pr)
	if proxy_cs.disabled:
		# only switch the proxy on when it does not overlap anything (no shove)
		if not _proxy_overlaps():
			proxy_cs.disabled = false

func _proxy_overlaps() -> bool:
	var q := PhysicsShapeQueryParameters3D.new()
	q.shape = proxy_cs.shape
	q.transform = global_transform * proxy_cs.transform
	q.collision_mask = collision_mask
	q.exclude = [get_rid()]
	return get_world_3d().direct_space_state.intersect_shape(q, 1).size() > 0

func _pick_target() -> void:
	var best: Item = null
	if carrying == null and guilty_t <= 0.0:
		var mp := mouth_pos()
		var best_s := 1e9
		for it in items:
			if not is_instance_valid(it) or not it.can_grab():
				continue
			var gp: Vector3 = it.grab_point()
			var d := gp - mp
			if absf(d.y) > REACH_DY:
				continue
			# food lying on a table or a counter top up over her head is for
			# paws up, never a stretch from the floor (a thing hanging off the
			# edge, with nothing under it, still is)
			if d.y > 0.15 and _on_high_top(gp):
				continue
			var dist := d.length()
			if dist > REACH:
				continue
			var flat := Vector3(d.x, 0, d.z)
			var facing := forward().dot(flat.normalized()) if flat.length() > 0.01 else 1.0
			var s := dist - 0.25 * facing
			if s < best_s:
				best_s = s
				best = it
	if best != target:
		if target and is_instance_valid(target):
			target.highlight = 0.0
		target = best
	if target:
		target.highlight = 1.0

## One button: grab the highlighted thing, or put down what is in the mouth.
## With nothing in reach on the floor, at a table or a counter: paws up.
func act() -> void:
	if tugging:
		tug_stop()
		return
	if guilty_t > 0.0 or paws_t >= 0.0:
		return
	if carrying:
		drop()
	elif target:
		grab(target)
	elif not try_nose():
		try_paws_up()

## Paws up (4 Dec evening). At a table or a counter edge (PAWS_MIN to PAWS_MAX
## over her paws), Grab with nothing in reach on the floor: she steps to the
## edge, puts her front paws up on it, takes what lies on the top within
## PAWS_REACH of the edge (a plate's food), tail going, and comes down with it.
## Channels paws_up (0..1) and paws_h (the edge's height); state paws_up (the
## same weight) and paws_took (the kind she took, until the next paws up).
const PAWS_MIN := 0.5
const PAWS_MAX := 0.95
const PAWS_REACH := 0.34          # how far onto the top, past the edge, her mouth reaches
const PAWS_STAND := 0.42          # her middle stands this far from the edge (the body's PAWS_EDGE)
const PAWS_RISE := 0.32
const PAWS_TAKE := 0.55
const PAWS_HOLD := 1.0
const PAWS_DOWN := 1.35
var paws_t := -1.0
var paws_w := 0.0
var paws_h := 0.75
var paws_item: Item = null
var paws_took := ""
var paws_count := 0
var _paws_from := Vector3.ZERO
var _paws_to := Vector3.ZERO
var _paws_yaw0 := 0.0
var _paws_yaw1 := 0.0

## Is there food on a top she could take with her paws up from here? Returns
## {item, edge (a point on the edge), dir (from her to the edge), h} or {}.
func paws_target() -> Dictionary:
	if not is_on_floor() or carrying != null or sitting:
		return {}
	var space := get_world_3d().direct_space_state
	var best := {}
	var best_d := 1e9
	for it in items:
		if not is_instance_valid(it) or not it.can_grab():
			continue
		var gp: Vector3 = it.grab_point()
		var flat := Vector3(gp.x - global_position.x, 0, gp.z - global_position.z)
		var dist := flat.length()
		if dist > PAWS_STAND + PAWS_REACH + 0.5 or dist < 0.2:
			continue
		var dir := flat / dist
		if forward().dot(dir) < 0.2:
			continue
		# the top it lies on
		var q := PhysicsRayQueryParameters3D.create(gp + Vector3(0, 0.25, 0), gp - Vector3(0, 0.5, 0), collision_mask, [get_rid()])
		var top := space.intersect_ray(q)
		if top.is_empty() or (top["normal"] as Vector3).y < 0.85:
			continue
		var h: float = (top["position"] as Vector3).y - global_position.y
		if h < PAWS_MIN or h > PAWS_MAX:
			continue
		# its edge: straight from her toward it, just under the top
		var from := Vector3(global_position.x, global_position.y + h - 0.03, global_position.z)
		var q2 := PhysicsRayQueryParameters3D.create(from, from + dir * (dist + 0.05), collision_mask, [get_rid()])
		var side := space.intersect_ray(q2)
		if side.is_empty():
			continue
		var edge: Vector3 = side["position"]
		var past := Vector3(gp.x - edge.x, 0, gp.z - edge.z).length()
		if past > PAWS_REACH:
			continue
		if dist < best_d:
			best_d = dist
			best = {"item": it, "edge": edge, "dir": dir, "h": h}
	return best

func _on_high_top(gp: Vector3) -> bool:
	var q := PhysicsRayQueryParameters3D.create(gp + Vector3(0, 0.05, 0), gp - Vector3(0, 0.12, 0), collision_mask, [get_rid()])
	var hit := get_world_3d().direct_space_state.intersect_ray(q)
	return not hit.is_empty() and (hit["position"] as Vector3).y - global_position.y >= PAWS_MIN

## A friendly hello (4 Dec evening). The story decides when: standing still
## within HELLO_R of a small animal or a sitting person, dog.hello(point) gives
## a slow nose-forward sniff toward it with a soft, low wag (channel hello, the
## look on the point); dog.play_bow() the play bow, front down, rear up, tail
## high and going (channel bow). Both end by themselves, or as soon as the
## thumb moves her. Each returns false (and does nothing) when she is not
## standing still close enough. State: hello, bow (the eased weights).
const HELLO_R := 1.0
var hello_t := 0.0
var hello_at = null
var hello_w := 0.0
var bow_t := 0.0
var bow_w := 0.0

## The still, friendly greeting the STORY lane asked for (a cat rubbing along her,
## a pat): a happy face and a soft wag for `seconds`, and if she stands still,
## the hello pose toward `point` (or a little ahead of her nose).
func greet(seconds := 2.5, point = null) -> bool:
	happy_t = maxf(happy_t, seconds)
	mood.set_mood("pleased", 1.0, seconds)
	var p: Vector3 = point if point is Vector3 else global_position + forward() * 0.7 + Vector3(0, 0.2, 0)
	return hello(p, seconds)

func can_hello(point = null) -> bool:
	if not is_on_floor() or ground_speed > 0.25 or guilty_t > 0.0 or paws_t >= 0.0 or hop_t >= 0.0:
		return false
	if move_input.length() > 0.15:
		return false
	if point is Vector3:
		var d: Vector3 = (point as Vector3) - global_position
		d.y = 0.0
		return d.length() <= HELLO_R
	return true

func hello(point: Vector3, seconds := 2.6) -> bool:
	if not can_hello(point):
		return false
	hello_at = point
	hello_t = seconds
	bow_t = 0.0
	# 5 Dec (the STORY lane): a hello given sitting stays sitting (the pose is her
	# head and her tail; a cat leaning on a sitting dog must not stand her up)
	return true

func play_bow(seconds := 1.6, point = null) -> bool:
	if not can_hello(point):
		return false
	bow_t = seconds
	hello_t = 0.0
	if point is Vector3:
		hello_at = point
	sitting = false
	return true

func _greet_tick(dt: float) -> void:
	if (move_input.length() > 0.15 and hi_hold <= 0.0) or guilty_t > 0.0 or not is_on_floor():
		hello_t = 0.0
		bow_t = 0.0
	hello_t = maxf(0.0, hello_t - dt)
	bow_t = maxf(0.0, bow_t - dt)
	hello_w = move_toward(hello_w, 1.0 if hello_t > 0.0 else 0.0, dt * 1.6)     # slow in, slow out
	bow_w = move_toward(bow_w, 1.0 if bow_t > 0.0 else 0.0, dt * 4.0)
	# she turns, slowly, to face what she greets
	if (hello_w > 0.0 or bow_w > 0.0) and hello_at is Vector3:
		var d: Vector3 = (hello_at as Vector3) - global_position
		if Vector2(d.x, d.z).length() > 0.05:
			var want := atan2(-d.x, -d.z)
			heading += clampf(wrapf(want - heading, -PI, PI), -1.6 * dt, 1.6 * dt)
			rotation.y = heading
	if hello_w <= 0.0 and bow_w <= 0.0:
		hello_at = null

## The hello button (the hello contract, BISCUIT-COMMON.md 01:40 UTC 5 Dec).
## Anything she can say hello to joins the group `greetable` and has
## on_dog_hello(dog); optional greet_spot() -> Vector3 (where she stands near and
## faces; default its position) and hello_kind() -> String (pat, play, give, ask:
## the button's picture). Every frame the brain keeps `greet_near`: the nearest
## visible greetable within GREET_R of her and GREET_CONE of her nose (a little
## more to let go of one already chosen, so the button does not flicker at the
## edge). The screen controls show ONE paw button while it is set; the paw, or the
## E key, calls say_hello(): she turns to it, it is told (on_dog_hello(self)) and
## the signal said_hello(node) fires. Carrying a thing and close enough to give,
## the hello is a give (she sits and offers it up: signal offered, as Give);
## otherwise what she does matches the paw's sign: pat the hello pose, play a
## play bow, ask the hello pose with a head tilt.
## State: greet_near (its name or ""), greet_kind, hellos, said_to.
const GREET_R := 2.2
const GREET_CONE := deg_to_rad(70.0)
## 5 Dec (the director: "the paw only for someone in front of HER, whatever the
## lens is doing"): measured from her nose and her middle only, never the camera;
## the margin that stops the paw blinking at the edge is now small (it was 2.5 m
## and 85 degrees: one chosen at 70 kept the paw up 15 degrees further round).
const GREET_KEEP_R := 2.3
const GREET_KEEP_CONE := deg_to_rad(75.0)
const GREET_DY := 2.0
const HELLO_CD := 0.6
signal said_hello(node: Node)
var greet_near: Node3D = null
var hellos := 0
var said_to := ""
var hello_cd := 0.0
var _hi_turn_t := 0.0
var _hi_spot := Vector3.ZERO
## A hello is a short stop: for HELLO_HOLD s the stick is not obeyed (she stops,
## turns, greets), then a thumb still on the stick walks her on.
const HELLO_HOLD := 0.8
var hi_hold := 0.0

static func greet_spot_of(n: Node3D) -> Vector3:
	if n.has_method("greet_spot"):
		var s = n.greet_spot()
		if s is Vector3:
			return s
	return n.global_position

## What the paw's picture should say for this one: pat, play, give or ask
## ("give" whenever she carries a thing and is within Give's reach of them).
func greet_kind(n = null) -> String:
	if n == null:
		n = greet_near
	if n == null or not is_instance_valid(n):
		return ""
	var k0 := str(n.hello_kind()) if n.has_method("hello_kind") else ""
	if carrying != null and not (k0 in ["take", "nap"]):
		# "Give" only where a give can happen (Give's reach); further off she greets
		var gd := greet_spot_of(n) - global_position
		if Vector2(gd.x, gd.z).length() <= GIVE_R:
			return "give"
	var k := "pat"
	if n.has_method("hello_kind"):
		k = str(n.hello_kind())
	return k if k in ["pat", "play", "give", "ask", "take", "nap"] else "pat"

func _greet_ok(n: Node, r: float, cone: float) -> bool:
	if n == self or not (n is Node3D) or not is_instance_valid(n) or not n.is_inside_tree():
		return false
	if not (n as Node3D).is_visible_in_tree() or not n.has_method("on_dog_hello"):
		return false
	# 5 Dec (the STORY lane): one that has LEFT the hello list (a cat gone to hide)
	# is let go at once, so the paw goes with it
	if not n.is_in_group("greetable"):
		return false
	var d := greet_spot_of(n as Node3D) - global_position
	if absf(d.y) > GREET_DY:
		return false
	d.y = 0.0
	if d.length() > r:
		return false
	if d.length() < 0.05:
		return true
	return forward().angle_to(d.normalized()) <= cone

## The scan, every physics frame (also while she hops or tugs: the button must
## not blink). Caught, she greets no one.
func _greet_scan() -> void:
	hello_cd = maxf(0.0, hello_cd - get_physics_process_delta_time())
	hi_hold = maxf(0.0, hi_hold - get_physics_process_delta_time())
	if guilty_t > 0.0 or not is_inside_tree():
		greet_near = null
		return
	if greet_near != null and not _greet_ok(greet_near, GREET_KEEP_R, GREET_KEEP_CONE):
		greet_near = null
	var best: Node3D = greet_near
	var best_d := INF
	if best != null:
		var bd := greet_spot_of(best) - global_position
		best_d = Vector2(bd.x, bd.z).length() - 0.3     # the one already chosen keeps it unless another is clearly nearer
	for n in get_tree().get_nodes_in_group("greetable"):
		if n == best or not _greet_ok(n, GREET_R, GREET_CONE):
			continue
		var d := greet_spot_of(n as Node3D) - global_position
		var dl := Vector2(d.x, d.z).length()
		if dl < best_d:
			best_d = dl
			best = n
	greet_near = best

## The paw (or E): say hello to `node` (default the one in reach). False if there
## is no one in reach, she is caught, or she said hello a moment ago.
func say_hello(node = null) -> bool:
	if node == null:
		node = greet_near
	if node == null or not is_instance_valid(node) or not (node is Node3D) or guilty_t > 0.0 or hello_cd > 0.0:
		return false
	var spot := greet_spot_of(node as Node3D)
	hello_cd = HELLO_CD
	var gk0 := greet_kind(node)
	if gk0 in ["take", "nap"]:
		# the paw for a thing, not a someone (step 10): the plate's take, the basket's
		# nap. She turns to it; the thing decides (STORY: dog.steal_beat, the nap).
		_hi_spot = spot
		_hi_turn_t = 0.35
		lie_on = false
		if gk0 == "take":
			mood.set_mood("excited", 0.7, 0.8)
			nose_at = spot
		if node.has_method("on_dog_hello"):
			node.on_dog_hello(self)
		said_hello.emit(node)
		return true
	hellos += 1
	said_to = str(node.name)
	_hi_spot = spot
	_hi_turn_t = 0.7
	happy_t = maxf(happy_t, 2.0)
	mood.set_mood("pleased", 1.0, 2.0)
	sound.emit("hello")
	var gave := false
	if carrying != null and can_give(spot):
		gave = give(spot)
	hi_hold = 0.0 if gave else HELLO_HOLD
	if not gave:
		# what she does matches the paw's sign, close or not (hello() asks for 1 m):
		# play, a play bow at them; ask, the hello pose with a head tilt (what is it?);
		# pat (and anything else), the hello pose, nose up to them, tail going
		hello_at = spot
		# 5 Dec: a hello given sitting stays sitting (a play bow would stand her up:
		# sitting, "play" is the seated hello with an excited wag instead)
		speed = minf(speed, WALK)          # a quick check-step, then the hold brakes her
		var gk := greet_kind(node)
		if sitting and gk == "play":
			hello_t = 1.8
			bow_t = 0.0
			mood.set_mood("excited", 1.0, 1.8)
			gk = ""
		match gk:
			"":
				pass
			"play":
				bow_t = 1.4
				hello_t = 0.0
				mood.set_mood("excited", 1.0, 1.8)
			"ask":
				hello_t = 1.8
				bow_t = 0.0
				mood.on_person_spoke(spot, global_position)
			_:
				hello_t = 1.8
				bow_t = 0.0
	if node.has_signal("offers") and not node.is_connected("offers", _on_offers):
		node.connect("offers", _on_offers)
	if node.has_method("on_dog_hello"):
		node.on_dog_hello(self)
	said_hello.emit(node)
	return true

## The turn to face who she greets: quick (a beat, not a snap); the stick is not
## obeyed for HELLO_HOLD s, so a thumb left on it does not walk her past them.
func _hi_tick(dt: float) -> void:
	if _hi_turn_t <= 0.0:
		return
	_hi_turn_t = maxf(0.0, _hi_turn_t - dt)
	if move_input.length() > 0.15 and hi_hold <= 0.0:
		_hi_turn_t = 0.0
		return
	var d := _hi_spot - global_position
	if Vector2(d.x, d.z).length() > 0.05:
		var want := atan2(-d.x, -d.z)
		heading += clampf(wrapf(want - heading, -PI, PI), -6.0 * dt, 6.0 * dt)
		rotation.y = heading

func _unhandled_input(ev: InputEvent) -> void:
	# E says hello while someone is in reach (the paw is up); otherwise E is
	# still Grab (the scene's own input sees it, as before).
	if greet_near == null or not InputMap.has_action("hello"):
		return
	if ev.is_action_pressed("hello") and not ev.is_echo():
		say_hello()
		get_viewport().set_input_as_handled()

## Give (brief 79; M4 the ball over the wall, M2 the lost letter, M3 her glasses).
## Carrying a thing and standing still within GIVE_R of a person or an animal at
## `to` (where their hands or face are): she sits, turns to them and offers the
## thing up, nose high, one front paw lifting, tail going. The STORY decides who
## takes it: dog.hand_over() lets go of it (returns the Item, put down under her
## mouth for the story to move into their hands; she is proud), or the offer ends
## by itself after `seconds` and she keeps it. Channel give (0..1); state give
## (the weight) and giving (true while she offers); the signal offered(at, item)
## fires once when the offer is up. Returns false (and does nothing) if she
## carries nothing, moves, or is too far.
const GIVE_R := 1.6
signal offered(at: Vector3, it: Item)
var give_t := 0.0
var give_w := 0.0
var give_at = null
var _give_sent := false
var gives := 0

func can_give(to = null) -> bool:
	if carrying == null or not is_on_floor() or guilty_t > 0.0 or paws_t >= 0.0 or hop_t >= 0.0:
		return false
	if ground_speed > 0.3 or move_input.length() > 0.15:
		return false
	if to is Vector3:
		var d: Vector3 = (to as Vector3) - global_position
		d.y = 0.0
		return d.length() <= GIVE_R
	return true

func give(to: Vector3, seconds := 4.0) -> bool:
	if not can_give(to):
		return false
	give_at = to
	give_t = seconds
	_give_sent = false
	hello_t = 0.0
	bow_t = 0.0
	sitting = true
	speed = 0.0
	return true

func giving() -> bool:
	return give_t > 0.0 and carrying != null

func hand_over() -> Item:
	if carrying == null:
		return null
	var it := carrying
	give_t = 0.0
	drop(true)
	gives += 1
	happy_t = maxf(happy_t, 2.0)
	mood.set_mood("proud", 1.0, 2.5)
	sound.emit("give")
	return it

func _give_tick(dt: float) -> void:
	if move_input.length() > 0.15 or guilty_t > 0.0 or carrying == null:
		give_t = 0.0
	give_t = maxf(0.0, give_t - dt)
	give_w = move_toward(give_w, 1.0 if give_t > 0.0 else 0.0, dt * 3.0)
	if give_w > 0.0 and give_at is Vector3:
		var d: Vector3 = (give_at as Vector3) - global_position
		if Vector2(d.x, d.z).length() > 0.05:
			var want := atan2(-d.x, -d.z)
			heading += clampf(wrapf(want - heading, -PI, PI), -2.2 * dt, 2.2 * dt)
			rotation.y = heading
	if give_w >= 0.9 and not _give_sent and carrying:
		_give_sent = true
		offered.emit(give_at, carrying)
	if give_w <= 0.0:
		give_at = null

## Take (5 Dec, asked by the CAST lane): the mirror of Give. A person holds a
## thing out to her (a crust, a letter, a ball, a biscuit) and the story or the
## cast calls dog.take_from(thing): she LOOKS at the hand (eyes, then head, then
## she turns to face it), reaches her nose up to it with her mouth softly open,
## and at TAKE_AT the thing glides the last few centimetres into her mouth
## (TAKE_GLIDE s, no pop) and she CARRIES it like anything she picked up herself:
## Grab puts it down, Give gives it, a person's hand takes it (on_fetched). The
## thing may be any Node3D (the cast's CastTreat, a ball, a letter): it is
## wrapped in an Item of kind "held" (not food: given, not stolen; the watcher
## does not mind it). Meta "mouth_xf" (a Transform3D) on the thing sets how it
## sits in her jaws. She must be on the ground, not caught, her mouth empty, the
## thing within TAKE_R of her middle; the thumb moving before the take calls it
## off (the thing stays in the hand). Channel take (0..1); state taking, takes;
## signals took(thing, item) when it is in her mouth, take_refused(thing) if called off.
## Returns false (and does nothing) when she cannot take it.
const TAKE_R := 1.6
const TAKE_AT := 0.9          # seconds: the look (0.35 s), the reach, then the take
const TAKE_GLIDE := 0.25
signal took(thing: Node3D, it: Item)
signal take_refused(thing: Node3D)
var take_thing: Node3D = null
var take_at = null
var take_clock := 0.0
var take_w := 0.0
var takes := 0
var _take_item: Item = null
var _take_from_xf := Transform3D()
var _take_glide := -1.0

func can_take(thing: Node3D) -> bool:
	if thing == null or not is_instance_valid(thing) or not thing.is_inside_tree():
		return false
	if carrying != null or not is_on_floor() or guilty_t > 0.0 or paws_t >= 0.0 or hop_t >= 0.0 or tugging:
		return false
	var d := thing.global_position - global_position
	if absf(d.y) > 1.4:
		return false
	d.y = 0.0
	return d.length() <= TAKE_R

func take_from(thing: Node3D) -> bool:
	if not can_take(thing) or take_thing != null:
		return false
	take_thing = thing
	take_at = thing.global_position
	take_clock = 0.0
	give_t = 0.0
	bow_t = 0.0
	hello_t = 0.0
	speed = 0.0
	happy_t = maxf(happy_t, 1.5)
	mood.set_mood("curious", 0.6, 1.0)
	return true

func taking() -> bool:
	return take_thing != null

func _take_tick(dt: float) -> void:
	if take_thing != null:
		if not is_instance_valid(take_thing) or move_input.length() > 0.15 or guilty_t > 0.0 or carrying != null:
			var t0 := take_thing
			take_thing = null
			take_refused.emit(t0 if is_instance_valid(t0) else null)
		else:
			take_clock += dt
			take_at = take_thing.global_position
			# she turns to face the hand (as for Give), gently
			var d: Vector3 = (take_at as Vector3) - global_position
			if take_clock > 0.2 and Vector2(d.x, d.z).length() > 0.05:
				var want := atan2(-d.x, -d.z)
				heading += clampf(wrapf(want - heading, -PI, PI), -2.6 * dt, 2.6 * dt)
				rotation.y = heading
			if take_clock >= TAKE_AT:
				_take_now()
	take_w = move_toward(take_w, 1.0 if take_thing != null else 0.0, dt * (2.5 if take_thing != null else 1.5))
	if take_w <= 0.0 and take_thing == null:
		take_at = null
	# the last few centimetres: from the hand into her jaws
	if _take_glide >= 0.0 and _take_item != null and is_instance_valid(_take_item) and carrying == _take_item:
		_take_glide += dt
		var k := smoothstep(0.0, 1.0, minf(_take_glide / TAKE_GLIDE, 1.0))
		_take_item._place_in_mouth()
		var goal: Transform3D = _take_item.vis.global_transform
		_take_item.vis.global_transform = _take_from_xf.interpolate_with(goal, k)
		if _take_glide >= TAKE_GLIDE:
			_take_item._place_in_mouth()
			_take_glide = -1.0
	elif _take_glide >= 0.0:
		_take_glide = -1.0

func _take_now() -> void:
	var thing := take_thing
	take_thing = null
	var it: Item = thing as Item
	if it == null:
		it = Item.wrap_held(thing)
	_take_from_xf = it.vis.global_transform if it.vis else thing.global_transform
	sitting = sitting                       # a take given sitting stays sitting
	carrying = it
	it.highlight = 0.0
	target = null
	it._dog_hint = self
	it.on_grabbed(self, body.mouth)
	_set_proxy(it.proxy())
	proxy_cs.disabled = _proxy_overlaps()
	_take_item = it
	_take_glide = -1.0
	if it.kind != "sausages":            # a string of links has no single picture to glide
		_take_glide = 0.0
		it.vis.global_transform = _take_from_xf
	takes += 1
	happy_t = maxf(happy_t, 2.0)
	mood.set_mood("pleased", 1.0, 2.5)
	sound.emit("take")
	took.emit(thing, it)

## Tug (brief 79; M5 tug with the puppy, the washing line). The story calls
## dog.tug(anchor) when she takes hold of something another holds or that is
## tied (`anchor` is where the other end is held). She plants her paws a mouth's
## length from it, front low and rump up, pulls back and shakes it in bursts,
## tail high. The thumb pulled away from the anchor pulls harder (tug_force 0.35
## to 1, the story reads it to decide who is winning); Grab lets go (no fall).
## dog.tug_release() is the OTHER side letting go: she tumbles back a step onto
## her bottom, surprised, then pleased. Channels tug (0..1), tug_pull (0..1),
## tug_shake (0..1, a burst), tumble (0..1); state tugging, tug_force, tug_shakes,
## tumbles; signal tug_tumbled. False if she is carrying, in the air or caught.
const TUG_DIST := 0.62
signal tug_tumbled
var tugging := false
var tug_at := Vector3.ZERO
var tug_w := 0.0
var tug_force := 0.0
var tug_shake := 0.0
var tug_shakes := 0
var tumbles := 0
var tumble_t := 0.0
var tumble_w := 0.0
var _tug_burst := 0.0
var _tug_clock := 0.0

func tug(anchor: Vector3) -> bool:
	if carrying != null or not is_on_floor() or guilty_t > 0.0 or paws_t >= 0.0 or hop_t >= 0.0:
		return false
	var d := anchor - global_position
	d.y = 0.0
	if d.length() > TUG_DIST + 0.9:
		return false
	tugging = true
	tug_at = anchor
	tug_force = 0.35
	sitting = false
	hello_t = 0.0
	bow_t = 0.0
	give_t = 0.0
	_tug_clock = 0.0
	mood.set_mood("excited", 1.0, 0.0)
	sound.emit("tug")
	return true

## She lets go herself (Grab): no fall.
func tug_stop() -> void:
	if tugging:
		tugging = false
		mood.set_mood("pleased", 0.8, 1.5)

## The other side lets go: she tumbles back a step.
func tug_release() -> void:
	if not tugging:
		return
	tugging = false
	tumble_t = 0.75
	tumbles += 1
	mood.set_mood("pleased", 1.0, 2.5)
	sound.emit("tumble")
	tug_tumbled.emit()

func _tug_step(dt: float) -> void:
	var d := tug_at - global_position
	d.y = 0.0
	var dir := d.normalized() if d.length() > 0.01 else forward()
	var hv := Vector3.ZERO
	if tugging:
		# face the anchor; the thumb away from it pulls harder
		var want := atan2(-dir.x, -dir.z)
		heading += clampf(wrapf(want - heading, -PI, PI), -4.0 * dt, 4.0 * dt)
		var pull_in := clampf(move_input.dot(-dir), 0.0, 1.0)
		tug_force = move_toward(tug_force, 0.35 + 0.65 * pull_in, dt * 2.5)
		# bursts of shaking: more often the harder she pulls
		_tug_clock += dt * (0.8 + 0.9 * tug_force)
		var burst := fposmod(_tug_clock, 1.4) < 0.55
		if burst and _tug_burst <= 0.0:
			tug_shakes += 1
		_tug_burst = 1.0 if burst else 0.0
		tug_shake = move_toward(tug_shake, _tug_burst, dt * 8.0)
		# held a mouth's length off, swaying back a little as she heaves
		var stand := TUG_DIST + 0.08 * tug_force + 0.04 * sin(_tug_clock * TAU * 1.1)
		var at := tug_at - dir * stand
		var off := at - global_position
		off.y = 0.0
		hv = off.limit_length(1.5) * 8.0
		hv = hv.limit_length(2.0)
	else:
		# the tumble: back a step, fast, then still
		tumble_t = maxf(0.0, tumble_t - dt)
		tug_shake = move_toward(tug_shake, 0.0, dt * 8.0)
		hv = -forward() * (2.2 * clampf((tumble_t - 0.45) / 0.3, 0.0, 1.0))
	tug_w = move_toward(tug_w, 1.0 if tugging else 0.0, dt * (5.0 if tugging else 3.0))
	tumble_w = move_toward(tumble_w, 1.0 if tumble_t > 0.2 else 0.0, dt * (9.0 if tumble_t > 0.2 else 2.5))
	velocity = Vector3(hv.x, velocity.y - GRAVITY * dt if not is_on_floor() else 0.0, hv.z)
	rotation.y = heading
	move_and_slide()
	ground_speed = Vector2(velocity.x, velocity.z).length()
	speed = 0.0

## Come on (brief 79; M9 lead the puppy, lead the cat). A look back over her
## shoulder and a soft bark that tells a follower to come. The story sets
## dog.follower (a Vector3, or a Node3D) while something could follow her; then
## Bark with it behind her (more than 60 degrees off her nose, within 12 m) is
## "come on" instead of a plain bark, and dog.come_on(at) does it when the story
## asks. The brain reports it (signal called(at), state calls), the STORY moves
## the follower. Channels come_on (0..1), come_on_side (+1 over her LEFT
## shoulder, -1 over her right: the head's turn). Works standing or on the move.
const COME_R := 12.0
signal called(at: Vector3)
var follower = null
var come_t := 0.0
var come_w := 0.0
var come_at := Vector3.ZERO
var come_side := 0.0
var calls := 0

func _follower_pos():
	if follower is Vector3:
		return follower
	if follower is Node3D and is_instance_valid(follower):
		return (follower as Node3D).global_position
	return null

func come_on(at: Vector3) -> bool:
	if guilty_t > 0.0:
		return false
	var d := at - global_position
	d.y = 0.0
	if d.length() > COME_R:
		return false
	var f := forward()
	come_side = signf(f.x * d.z - f.z * d.x) if d.length() > 0.01 else 1.0
	if come_side == 0.0:
		come_side = 1.0
	come_side = -come_side
	come_at = at
	come_t = 1.1
	calls += 1
	bark_cd = BARK_CD
	bark_soft = true
	body.do_bark()
	bark_count += 1
	last_bark_pos = body.head.global_position
	sound.emit("come_on")
	barked.emit(last_bark_pos, 6.0, false)
	called.emit(at)
	return true

func _come_tick(dt: float) -> void:
	come_t = maxf(0.0, come_t - dt)
	come_w = move_toward(come_w, 1.0 if come_t > 0.15 else 0.0, dt * (6.0 if come_t > 0.15 else 3.0))

## Wear (brief 79; M11 the silly ghost). dog.wear(thing, seconds) hangs a
## Node3D (a sheet, a hat; the story makes it and sets its offset) from the
## body's socket `wear` (on top of her back at the shoulders; a body without one:
## the body itself). She carries on under it as before, head a little lower and
## ears flat, and every few seconds peeps out (her face pokes out at the front
## and looks one way, then the other). It slips off after `seconds`, at a shake
## (dog.shake_off(), or her own head shake) or with dog.take_off(): it falls
## beside her, put back in the world, and the signal unworn(thing) fires.
## Channels wear (0..1), peep (0..1); state wearing (the thing's name or "").
signal unworn(thing: Node3D)
var wearing: Node3D = null
var wear_t := 0.0
var wear_w := 0.0
var peep_w := 0.0
var _peep_clock := 0.0
var wears := 0

func wear(thing: Node3D, seconds := 14.0) -> bool:
	if wearing != null or thing == null:
		return false
	var sock: Node3D = body.get("wear") if body.get("wear") is Node3D else body
	if thing.get_parent():
		thing.get_parent().remove_child(thing)
	sock.add_child(thing)
	wearing = thing
	wear_t = seconds
	_peep_clock = 0.0
	wears += 1
	sound.emit("wear")
	return true

func take_off() -> Node3D:
	if wearing == null:
		return null
	var th := wearing
	wearing = null
	wear_t = 0.0
	var gt := th.global_transform
	var world: Node = get_parent()
	th.get_parent().remove_child(th)
	world.add_child(th)
	# it slides off behind and to one side, onto the ground
	var p := global_position - forward() * 0.45 + Vector3(-forward().z, 0, forward().x) * 0.2
	th.global_transform = Transform3D(gt.basis, Vector3(p.x, global_position.y + 0.02, p.z))
	sound.emit("unwear")
	unworn.emit(th)
	return th

func _wear_tick(dt: float) -> void:
	if wearing != null and not is_instance_valid(wearing):
		wearing = null
	if wearing:
		wear_t -= dt
		if wear_t <= 0.0 or mood.shake_t > 0.0:
			take_off()
	wear_w = move_toward(wear_w, 1.0 if wearing else 0.0, dt * 4.0)
	if wearing:
		_peep_clock += dt
		var ph := fposmod(_peep_clock, 3.2)
		peep_w = move_toward(peep_w, 1.0 if (ph > 1.6 and ph < 2.9) else 0.0, dt * 3.0)
	else:
		peep_w = move_toward(peep_w, 0.0, dt * 3.0)

## Nose (brief 79; M9 and M7 the latch, the baker's bell, a cat flap, a gate).
## The story names the things she can push: dog.add_nose_target(id, point) (and
## remove_nose_target(id)). Grab with nothing to take in reach, and such a point
## within NOSE_R ahead of her (and 0 to 1 m up): she turns to it and gives it a
## push with her nose; at the touch the signal nosed(id, point) fires (the thing
## answers: the story opens the latch, rings the bell) and she looks pleased with
## herself (head up, tail high, proud). dog.nose(point, id) does the same when
## the story calls it. Channel nose (0..1, the push), state nosed (the last id),
## noses (how many). False if nothing is in reach.
const NOSE_R := 0.85
const NOSE_T := 0.6
signal nosed(id: String, at: Vector3)
var nose_targets := {}
var nose_t := -1.0
var nose_w := 0.0
var nose_at := Vector3.ZERO
var nose_id := ""
var last_nosed := ""
var noses := 0
var _nose_hit := false

func add_nose_target(id: String, point: Vector3) -> void:
	nose_targets[id] = point

func remove_nose_target(id: String) -> void:
	nose_targets.erase(id)

func _nose_ok(point: Vector3) -> bool:
	var d := point - global_position
	var h := d.y
	d.y = 0.0
	if d.length() > NOSE_R or h < -0.05 or h > 1.0:
		return false
	return d.length() < 0.2 or forward().dot(d.normalized()) > 0.35

func nose(point: Vector3, id := "") -> bool:
	if carrying != null or not is_on_floor() or guilty_t > 0.0 or paws_t >= 0.0 or hop_t >= 0.0 or tugging or nose_t >= 0.0:
		return false
	if not _nose_ok(point):
		return false
	nose_at = point
	nose_id = id
	nose_t = 0.0
	_nose_hit = false
	sitting = false
	return true

func try_nose() -> bool:
	var best := ""
	var bd := 99.0
	for id in nose_targets:
		var p: Vector3 = nose_targets[id]
		if _nose_ok(p):
			var d := Vector2(p.x - global_position.x, p.z - global_position.z).length()
			if d < bd:
				bd = d
				best = id
	if best == "":
		return false
	return nose(nose_targets[best], best)

func _nose_tick(dt: float) -> void:
	if nose_t >= 0.0:
		nose_t += dt
		var d := nose_at - global_position
		if Vector2(d.x, d.z).length() > 0.05:
			var want := atan2(-d.x, -d.z)
			heading += clampf(wrapf(want - heading, -PI, PI), -5.0 * dt, 5.0 * dt)
			rotation.y = heading
		# in fast, a touch, back slower
		nose_w = clampf(nose_t / 0.22, 0.0, 1.0) if nose_t < 0.3 else clampf(1.0 - (nose_t - 0.3) / 0.3, 0.0, 1.0)
		if nose_t >= 0.24 and not _nose_hit:
			_nose_hit = true
			noses += 1
			last_nosed = nose_id
			sound.emit("nose")
			nosed.emit(nose_id, nose_at)
			happy_t = maxf(happy_t, 1.8)
			mood.set_mood("proud", 1.0, 1.8)
		if nose_t >= NOSE_T:
			nose_t = -1.0
			nose_w = 0.0

## Paws up toward a point (asked by the STORY lane: the plate's lunch need not be
## an Item, and a table may be solid to the dog higher than it looks). She puts
## her paws on the edge between her and `at`, as high as `at` (less 3 cm), and
## reaches it: the signal paws_reached(at) fires at the moment she takes, and if
## an Item in dog.items lies within 0.25 m of `at` she takes it in her mouth.
## False (nothing happens) if she is not on the ground and still, `at` is out of
## reach (more than PAWS_STAND + PAWS_REACH + 0.5 m away), or its height is not
## 0.5 to 0.95 m over her paws.
signal paws_reached(at: Vector3)
var _paws_at := Vector3.ZERO
var _paws_reached := false

func paws_up(at: Vector3) -> bool:
	if not is_on_floor() or paws_t >= 0.0 or hop_t >= 0.0 or guilty_t > 0.0:
		return false
	var flat := Vector3(at.x - global_position.x, 0, at.z - global_position.z)
	var dist := flat.length()
	var h := at.y - global_position.y - 0.03
	if dist < 0.2 or dist > PAWS_STAND + PAWS_REACH + 0.5 or h < PAWS_MIN or h > PAWS_MAX:
		return false
	var dir := flat / dist
	var space := get_world_3d().direct_space_state
	var from := Vector3(global_position.x, global_position.y + h - 0.03, global_position.z)
	var side := space.intersect_ray(PhysicsRayQueryParameters3D.create(from, from + dir * (dist + 0.05), collision_mask, [get_rid()]))
	var edge: Vector3 = side["position"] if not side.is_empty() else at - dir * 0.15
	var it: Item = null
	for c in items:
		if is_instance_valid(c) and c.can_grab() and (c.grab_point() as Vector3).distance_to(at) < 0.25:
			it = c
	return _start_paws({"item": it, "edge": edge, "dir": dir, "h": h, "at": at})

func try_paws_up() -> bool:
	var pt := paws_target()
	if pt.is_empty():
		return false
	pt["at"] = (pt["item"] as Item).grab_point()
	return _start_paws(pt)

func _start_paws(pt: Dictionary) -> bool:
	var dir: Vector3 = pt["dir"]
	var edge: Vector3 = pt["edge"]
	var to := Vector3(edge.x, global_position.y, edge.z) - dir * PAWS_STAND
	# she steps there only if her body fits there (never into the table)
	if to.distance_to(global_position) > 0.6 or not _fits_at(to + Vector3(0, 0.02, 0)):
		to = global_position
	paws_item = pt["item"]
	paws_h = pt["h"]
	paws_t = 0.0
	paws_took = ""
	_paws_at = pt["at"]
	_paws_reached = false
	paws_count += 1
	_paws_from = global_position
	_paws_to = to
	_paws_yaw0 = heading
	_paws_yaw1 = atan2(-dir.x, -dir.z)
	speed = 0.0
	velocity = Vector3.ZERO
	sound.emit("hop")
	return true

func _paws_step(dt: float) -> void:
	paws_t += dt
	var k := clampf(paws_t / PAWS_RISE, 0.0, 1.0)
	var kk := k * k * (3.0 - 2.0 * k)
	global_position = _paws_from.lerp(_paws_to, kk)
	heading = lerp_angle(_paws_yaw0, _paws_yaw1, kk)
	rotation.y = heading
	velocity = Vector3.ZERO
	# the thumb pulling away, or being caught: down at once
	var mi := Vector3(move_input.x, 0, move_input.z)
	if paws_t < PAWS_HOLD and mi.length() > 0.5 and mi.normalized().dot(forward()) < -0.3:
		paws_t = PAWS_HOLD
	if paws_t >= PAWS_TAKE and not _paws_reached and paws_t < PAWS_HOLD:
		_paws_reached = true
		paws_reached.emit(_paws_at)
		if paws_item and is_instance_valid(paws_item) and paws_item.can_grab() and carrying == null:
			paws_took = paws_item.kind
			grab(paws_item)
		mood.set_mood("pleased", 1.0, 1.2)
	if paws_t < PAWS_HOLD:
		paws_w = kk
	else:
		paws_w = 1.0 - clampf((paws_t - PAWS_HOLD) / (PAWS_DOWN - PAWS_HOLD), 0.0, 1.0)
		paws_w = paws_w * paws_w * (3.0 - 2.0 * paws_w)
	if paws_t >= PAWS_DOWN:
		paws_t = -1.0
		paws_w = 0.0
		paws_item = null
		body.land(0.3)
		sound.emit("hop")

func grab(it: Item) -> void:
	sitting = false
	carrying = it
	it.highlight = 0.0
	target = null
	it.on_grabbed(self, body.mouth)
	_set_proxy(it.proxy())
	proxy_cs.disabled = _proxy_overlaps()
	sound.emit("pick")
	grabbed.emit(it)

func drop(forced := false) -> void:
	if carrying == null:
		return
	var it := carrying
	carrying = null
	proxy_cs.disabled = true
	# the surface under the mouth (or in front of the dog's chest if the mouth is over a wall)
	var space := get_world_3d().direct_space_state
	var mp := mouth_pos()
	var from := Vector3(mp.x, mp.y + 0.3, mp.z)
	var q := PhysicsRayQueryParameters3D.create(from, from + Vector3(0, -3, 0), Mk.L_WORLD | Mk.L_CAM_SKIP, [get_rid()])
	var hit := space.intersect_ray(q)
	var p := Vector3(mp.x, global_position.y, mp.z)
	if hit:
		p = hit.position
	var delivered := false
	if not forced and room.on_bed(p) and absf(p.y - 0.0) < 0.3:
		delivered = true
	elif not forced and room.on_bed(global_position) and is_on_floor() and global_position.y < 0.3:
		delivered = true
	if delivered:
		it.deliver()
		happy_t = 2.5
		mood.on_delivered()
		sound.emit("deliver")
	else:
		it.on_dropped(p, heading)
		sound.emit("drop")
	dropped.emit(it, delivered)

func turn_item() -> void:
	if carrying == null or not carrying.long:
		return
	carrying.turn_item()
	_set_proxy(carrying.proxy())
	if _proxy_overlaps():
		if carrying.orient == "end":
			# End-first is the narrow way: always allowed, even pressed into the
			# gap. The proxy waits until it is clear of the door, then is solid.
			proxy_cs.disabled = true
		else:
			# no room to swing it crosswise here: turn back, bump
			carrying.turn_item()
			_set_proxy(carrying.proxy())
		bump_t = 0.4
		sound.emit("thunk")
		return
	turn_prompt = 0.0
	stuck_t = 0.0
	sound.emit("turn")

## Paw dust (step 10), by the ground: a scrabble kicks it back off the hind paws,
## a skid sprays it from all four, a run puffs at each footfall, a landing rings
## her. Sneaking makes none. All of it in DogDust's one draw call.
var dust: DogDust
var _dust_acc := 0.0
var _dust_side := 1.0
var _mark_acc := 0
func _paw_at(fx: float, fz: float) -> Vector3:
	return global_transform * Vector3(fx, 0.03, fz)

func _dust_tick(dt: float, real: float) -> void:
	if dust == null:
		return
	var td := Time.get_ticks_usec() if prof_on else 0
	dust.tick(dt)
	if prof_on:
		_prof("dust", td)
	if not is_on_floor() or sneak_on:
		return
	var col: Color = DogDust.GROUND.get(ground_kind(), DogDust.GROUND["pavement"])
	if col.a <= 0.0:
		return
	var rate := 0.0
	var kind := ""
	if mood.scrabble_t > 0.0 and real > 0.05:
		rate = 40.0
		kind = "scrabble"
	elif mood.skid_t > 0.0:
		rate = 46.0
		kind = "skid"
	elif real > 4.5:
		rate = 11.0
		kind = "run"
	elif real > 2.4 and ground_kind() in ["grass", "gravel"]:
		rate = 4.0
		kind = "run"
	if rate <= 0.0:
		_dust_acc = 0.0
		return
	_dust_acc += dt * rate
	var bx := global_transform.basis
	# brief 127: puffs sized to her paw (0.08 m) at a footfall, three to four times
	# that in a skid; bits by ground (grass flecks, grit, drops); a skid leaves marks
	var gk := ground_kind()
	var sz := 0.6 if gk == "grass" else 1.0
	while _dust_acc >= 1.0:
		_dust_acc -= 1.0
		_dust_side = -_dust_side
		match kind:
			"scrabble":
				var p := _paw_at(0.12 * _dust_side, 0.3)
				var v := bx.z * randf_range(1.2, 2.2) + Vector3(randf_range(-0.4, 0.4), randf_range(0.5, 1.0), 0)
				dust.puff(p, v, randf_range(0.17, 0.26) * sz, col, 0.55)
				dust.bits(gk, p, v)
			"skid":
				var sx := float(mood.skid_dir)
				var p2 := _paw_at(randf_range(-0.14, 0.14), randf_range(-0.3, 0.3))
				var v2 := -velocity * 0.25 + bx.x * sx * randf_range(0.6, 1.4) + Vector3(0, randf_range(0.3, 0.8), 0)
				dust.puff(p2, v2, randf_range(0.38, 0.56) * sz, col, 0.8 * maxf(skid_slip(), 0.8))
				dust.bits(gk, p2, v2, 1.2)
				_mark_acc += 1
				if _mark_acc % 3 == 0:
					# the slide's marks: from a hind paw, along the way she slides
					var hp := _paw_at(0.11 * _dust_side, 0.3)
					var hv := Vector3(velocity.x, 0, velocity.z)
					dust.mark(gk, hp, hv.normalized() * clampf(hv.length() * 0.09, 0.12, 0.45), 0.07, 2.2)
			_:
				var p3 := _paw_at(0.11 * _dust_side, 0.28 if randf() < 0.6 else -0.28)
				dust.puff(p3, bx.z * 0.5 + Vector3(0, 0.35, 0), randf_range(0.12, 0.18) * sz, col, 0.5)
				dust.bits(gk, p3, bx.z * 0.4, 0.8)

func _dust_land(strength: float) -> void:
	if dust == null or strength < 0.2 or sneak_on:
		return
	var gk := ground_kind()
	var col: Color = DogDust.GROUND.get(gk, DogDust.GROUND["pavement"])
	# brief 127: a ring you can see round her, sized to her (twice step 10's), and bits
	for i in 10:
		var a := TAU * i / 10.0
		var d := Vector3(cos(a), 0, sin(a))
		var p := global_position + d * 0.28 + Vector3(0, 0.03, 0)
		dust.puff(p, d * (1.0 + 1.4 * strength) + Vector3(0, 0.35, 0), (0.24 + 0.14 * strength) * (0.6 if gk == "grass" else 1.0), col, 0.65)
		if i % 2 == 0:
			dust.bits(gk, p, d * 1.2)

## The ground under her (the plan's part 4): asked of the place (`room`, which is
## the TOWN lane's section root or this room) as `ground_kind(p)`; kept 0.15 s.
var _gk := "pavement"
var _gk_t := 0.0
func ground_kind() -> String:
	if _gk_t > 0.0:
		return _gk
	_gk_t = 0.15
	if room != null and is_instance_valid(room) and room.has_method("ground_kind"):
		_gk = str(room.ground_kind(global_position))
	return _gk

## How much further a skid slides here (1 = pavement).
func skid_slip() -> float:
	match ground_kind():
		"tile", "wood": return 1.7
		"carpet": return 0.6
		"grass", "gravel": return 0.8
	return 1.0

func jump() -> void:
	if napping or wake_t >= 0.0:
		if napping:
			wake_up()
		_wake_end()             # Jump on a sleeping or waking dog: she is up at once
		return
	if lie_on:
		lie_on = false          # lying down, Jump gets her up (no jump)
		return
	buffer_t = BUFFER

## A soft bark (asked by the STORY lane): a bark given sitting or standing still
## is soft (true until the next bark): a softer woof, and it does not break the
## quiet. A bark on the move is the full one.
var bark_soft := false

func bark() -> void:
	if bark_cd > 0.0 or guilty_t > 0.0:
		return
	# with a follower behind her, a bark is "come on"
	var fp = _follower_pos()
	if fp is Vector3 and carrying == null:
		var d: Vector3 = (fp as Vector3) - global_position
		d.y = 0.0
		if d.length() <= COME_R and d.length() > 0.3 and forward().dot(d.normalized()) < 0.5:
			come_on(fp)
			return
	bark_cd = BARK_CD
	bark_soft = sitting or ground_speed < 0.3
	var r := 14.0
	var muffled := false
	if carrying:
		r = carrying.bark_radius
		muffled = true
	body.do_bark()
	bark_count += 1
	last_bark_pos = body.head.global_position
	sound.emit("bark_muffled" if muffled else ("bark_soft" if bark_soft else "bark"))
	barked.emit(last_bark_pos, r, muffled)

func toggle_sit() -> void:
	if not is_on_floor():
		return
	sitting = not sitting
	lie_on = false
	if sitting:
		speed = 0.0

## Lie down (step 10, the Actions panel; key X): she lies flat with her head up,
## awake (channel lie at LIE_AWAKE); the stick, a jump or the panel again gets her up.
const LIE_AWAKE := 0.8
var lie_on := false
var lie_w := 0.0
func toggle_lie() -> void:
	if not is_on_floor() or carrying != null:
		lie_on = false
		return
	lie_on = not lie_on
	sitting = false
	if lie_on:
		speed = 0.0

func lying() -> bool:
	return lie_on

## Sneak (step 10): a toggle from the Actions panel (key C). Belly low, slow
## (SNEAK_SPEED at the most), soft paws, quiet. The STORY and CAST lanes read
## is_sneaking() and heard_r (how far she can be heard, metres, every frame).
const SNEAK_SPEED := 1.1
var sneak_on := false
func toggle_sneak() -> void:
	sneak_on = not sneak_on
	sound.emit("sneak_on" if sneak_on else "sneak_off")

func set_sneak(on: bool) -> void:
	sneak_on = on

func is_sneaking() -> bool:
	return sneak_on

## The watcher caught the dog carrying food: put it down, look sorry.
func caught() -> void:
	if paws_t >= 0.0:
		paws_t = maxf(paws_t, PAWS_HOLD)
	if carrying:
		drop(true)
	guilty_t = 1.3
	sitting = false
	speed = 0.0
	mood.on_caught()

var yank_count := 0
func on_snag(_it) -> void:
	yank_count += 1
	yank_t = 0.4
	sound.emit("snag")

func gait() -> String:
	return body.gait

func snapshot() -> Dictionary:
	return {
		"pos": Item._v(global_position), "yaw": snappedf(heading, 0.001), "speed": snappedf(ground_speed, 0.01),
		"cmd_speed": snappedf(speed, 0.01), "gait": body.gait, "on_floor": is_on_floor(), "sitting": sitting,
		"carrying": carrying.kind if carrying else "", "orient": carrying.orient if carrying else "",
		"target": target.kind if target else "", "in_cover": in_cover(), "room": room.room_of(global_position),
		"guilty": guilty_t > 0.0, "turn_prompt": turn_prompt > 0.0, "pleasure": snappedf(pleasure, 0.01),
		"wag": snappedf(body.wag, 0.01), "jumps": jump_count, "barks": bark_count, "mouth": Item._v(mouth_pos()),
		"proxy_on": not proxy_cs.disabled, "mood": mood.snapshot(), "ch": _ch_snap(),
		"quiet": quiet, "sneaking": sneaking, "sneak_on": sneak_on, "heard_r": snappedf(heard_r, 0.01), "lie_on": lie_on, "step_hops": step_hops, "hopping": hop_t >= 0.0,
		"paws_up": snappedf(paws_w, 0.01), "paws_took": paws_took, "paws_count": paws_count,
		"hello": snappedf(hello_w, 0.01), "bow": snappedf(bow_w, 0.01),
		"greet_near": str(greet_near.name) if greet_near else "", "greet_kind": greet_kind(), "hellos": hellos, "said_to": said_to, "hello_hold": snappedf(hi_hold, 0.01),
		"give": snappedf(give_w, 0.01), "giving": giving(), "gives": gives, "taking": taking(), "takes": takes, "take": snappedf(take_w, 0.01),
		"come_on": snappedf(come_w, 0.01), "calls": calls, "shake_body": snappedf(shake_body_w, 0.01), "shakes": shakes,
		"wearing": str(wearing.name) if wearing else "", "wear": snappedf(wear_w, 0.01), "peep": snappedf(peep_w, 0.01),
		"nose": snappedf(nose_w, 0.01), "nosed": last_nosed, "noses": noses,
		"napping": napping, "wake": snappedf(wake_t, 0.01),
		"steal": snappedf(steal_t, 0.01), "steals": steals, "buzzes": buzzes, "caught": snappedf(caught_t, 0.01),
		"tugging": tugging, "tug_force": snappedf(tug_force, 0.01), "tug_shakes": tug_shakes, "tumbles": tumbles, "tumble": snappedf(tumble_w, 0.01),
		"body_tris": body.get("tris") if body.get("tris") != null else -1,
	}

func _ch_snap() -> Dictionary:
	var d := {}
	for k in channels:
		var v = channels[k]
		d[k] = Item._v(v) if v is Vector3 else snappedf(float(v), 0.01)
	return d
