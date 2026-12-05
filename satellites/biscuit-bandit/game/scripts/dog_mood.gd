extends RefCounted
class_name DogMood
## The dog's feelings and its "dumb and cute" timing, as numbers. The dog
## (dog.gd) owns one, feeds it what happened and what the dog is doing, and
## sends the result to whichever body it wears, through set_channels().
## No body is touched here: the same brain drives the body of shapes and the
## painted dog on bones.
##
## set_mood(name, strength, seconds): pleased, excited, proud, curious, guilty,
## sleepy ("" or "neutral" clears). seconds 0 holds the mood until the next
## held call; a timed call shows over the held mood and then gives way to it.
##
## Rules (all numbers here; the rule tests read them):
##   - nothing here ever takes control away for longer than CONTROL_MAX s:
##     zoomies and the tail chase run only while the thumb is off the stick,
##     scrabble lasts SCRABBLE_T, a skid SKID_T, the late sit is drawn only.

const MOODS := {
	"neutral": {"tail_height": 0.25, "tail_wag": 0.3, "tail_rate": 2.0, "tail_spin": 0.0, "ear": 0.0, "ear_alert": 0.0, "brow": 0.0, "eye_happy": 0.0, "eye_wide": 0.0, "head_tilt": 0.0, "blink": 0.0},
	"pleased": {"tail_height": 0.3, "tail_wag": 0.85, "tail_rate": 3.0, "tail_spin": 0.0, "ear": 0.05, "ear_alert": 0.0, "brow": 0.25, "eye_happy": 0.8, "eye_wide": 0.0, "head_tilt": 0.0, "blink": 0.0},
	"excited": {"tail_height": 0.55, "tail_wag": 0.5, "tail_rate": 6.0, "tail_spin": 1.0, "ear": 0.45, "ear_alert": 0.0, "brow": 0.6, "eye_happy": 0.2, "eye_wide": 0.35, "head_tilt": 0.0, "blink": 0.0},
	"proud": {"tail_height": 1.0, "tail_wag": 0.15, "tail_rate": 6.5, "tail_spin": 0.0, "ear": 0.3, "ear_alert": 0.0, "brow": 0.35, "eye_happy": 0.35, "eye_wide": 0.0, "head_tilt": 0.0, "blink": 0.0},
	"curious": {"tail_height": 0.0, "tail_wag": 0.0, "tail_rate": 0.0, "tail_spin": 0.0, "ear": 0.3, "ear_alert": 1.0, "brow": 0.9, "eye_happy": 0.0, "eye_wide": 0.15, "head_tilt": 0.32, "blink": 0.0},
	"guilty": {"tail_height": -1.0, "tail_wag": 0.12, "tail_rate": 4.0, "tail_spin": 0.0, "ear": -1.0, "ear_alert": 0.0, "brow": -1.0, "eye_happy": 0.0, "eye_wide": 0.25, "head_tilt": 0.0, "blink": 0.0},
	"sleepy": {"tail_height": -0.35, "tail_wag": 0.05, "tail_rate": 0.8, "tail_spin": 0.0, "ear": -0.3, "ear_alert": 0.0, "brow": -0.2, "eye_happy": 0.0, "eye_wide": 0.0, "head_tilt": 0.0, "blink": 0.55},
}
const VOICE := {"pleased": "huff", "excited": "yip", "proud": "", "curious": "huff", "guilty": "whine", "sleepy": "yawn"}

const CONTROL_MAX := 0.5
const SCRATCH_AT := 6.0        # still this long: scratch an ear
const SCRATCH_T := 1.6
const CHASE_AT := 10.0         # then chase the tail, fall over
const CHASE_T := 1.5
const FALL_T := 1.3
const SLEEPY_AT := 16.0        # then lie down, eyes heavy
const ASLEEP_AT := 22.0        # asleep
const SCRABBLE_T := 0.35       # paws spin before a sprint bites (smooth floor)
const SCRABBLE_GRIP := 0.25    # how much of the acceleration bites meanwhile
const SKID_T := 0.45           # a tight turn at a sprint: the back end swings wide
const SKID_TURN := 1.05        # radians off the wanted way, at sprint speed
const BRAKE_SIT_T := 0.5       # stops by sitting down too late (drawn only)
const ZOOM_T := 2.4            # zoomies after a delivery (only with the thumb off)
const TILT_T := 1.6            # head tilt at a person who talks
const HEAR_R := 8.0
const PANT_AFTER := 1.0        # seconds of running before a stop makes it pant
const BLINK_T := 0.14

var held := "neutral"
var held_s := 0.0
var flash := ""
var flash_s := 0.0
var flash_left := 0.0
var flash_age := 0.0
var voice_q: Array[String] = []          # sounds for the dog to play this frame

var still_t := 0.0
var scratch_t := 0.0
var chase_t := 0.0
var fall_t := 0.0
var scrabble_t := 0.0
var skid_t := 0.0
var skid_dir := 0.0
var skid_len := SKID_T
var brake_t := 0.0
var zoom_t := 0.0
var tilt_t := 0.0
var tilt_dir := 1.0
var hear_t := 0.0
var wide_t := 0.0
var exertion := 0.0
var pant_t := 0.0
var flip := 0.0
var flip_t := 0.0
var shake_t := 0.0
var hard_landings := 0
var blink_t := 0.0
var blink_next := 2.0
var rng := RandomNumberGenerator.new()
var person_t := 0.0
var person_pos := Vector3.ZERO
var was_fast := false
var c := {}                              # smoothed channels (the output)
var counts := {"scratch": 0, "chase": 0, "zoomies": 0, "scrabble": 0, "skid": 0, "brake_sit": 0, "tilt": 0, "flip": 0, "shake": 0, "blink": 0, "pant": 0}

func _init() -> void:
	rng.seed = 7
	for k in MOODS["neutral"]:
		c[k] = MOODS["neutral"][k]

## The one call every lane uses.
func set_mood(name: String, strength := 1.0, seconds := 0.0) -> void:
	if name == "":
		name = "neutral"
	if not MOODS.has(name):
		return
	strength = clampf(strength, 0.0, 1.0)
	if seconds > 0.0:
		flash = name
		flash_s = strength
		flash_left = seconds
		flash_age = 0.0
	else:
		held = name
		held_s = strength
		flash = ""
		flash_left = 0.0
	var v: String = VOICE.get(name, "")
	if v != "" and strength >= 0.5:
		voice_q.append(v)

func mood_name() -> String:
	if flash != "":
		return flash
	return held

# ------------------------------------------------------------ what happened
func on_delivered() -> void:
	set_mood("excited", 1.0, 2.2)
	zoom_t = ZOOM_T
	counts["zoomies"] += 1

func on_caught() -> void:
	set_mood("guilty", 1.0, 2.2)
	wide_t = 0.7
	zoom_t = 0.0

func on_bark_answered() -> void:
	set_mood("pleased", 1.0, 2.0)
	hear_t = 1.0

func on_person_spoke(pos: Vector3, dog_pos: Vector3) -> void:
	if pos.distance_to(dog_pos) > HEAR_R:
		return
	person_pos = pos
	person_t = 2.0
	hear_t = 1.2
	if tilt_t <= 0.0:
		tilt_dir = -tilt_dir
		counts["tilt"] += 1
	tilt_t = TILT_T
	set_mood("curious", 1.0, TILT_T)

func on_land(strength: float) -> void:
	if strength >= 0.45:
		hard_landings += 1
		if hard_landings % 3 == 1 and flip <= 0.0:
			_flip_ear()

func _flip_ear() -> void:
	flip = 1.0
	flip_t = 0.0
	counts["flip"] += 1

## Any thumb on the stick: every idle behaviour stops at once.
func on_input() -> void:
	still_t = 0.0
	scratch_t = 0.0
	chase_t = 0.0
	fall_t = 0.0
	zoom_t = 0.0
	brake_t = 0.0

# ------------------------------------------------------------ each frame
## ctx: speed, input (0..1), sprint_start (bool), turn_off (radians off the wanted
## way), smooth_floor (bool), carrying (String), heavy (bool), sitting, airborne,
## guilty, target (Vector3 or null), ahead (Vector3), look_hint (Vector3 or null)
func tick(dt: float, ctx: Dictionary) -> Dictionary:
	var speed: float = ctx.get("speed", 0.0)
	var input: float = ctx.get("input", 0.0)
	var carrying: String = ctx.get("carrying", "")
	var prev_still := still_t
	if input > 0.05:
		on_input()
	elif speed < 0.15 and not ctx.get("airborne", false):
		still_t += dt
	# timers
	for k in ["scrabble_t", "skid_t", "brake_t", "zoom_t", "tilt_t", "hear_t", "wide_t", "pant_t", "shake_t", "person_t"]:
		set(k, maxf(0.0, get(k) - dt))
	if flash != "":
		flash_age += dt
		flash_left -= dt
		if flash_left <= 0.0:
			flash = ""
	# scrabble: a sprint starting from a near stand on a smooth floor
	if ctx.get("sprint_start", false) and ctx.get("smooth_floor", false) and scrabble_t <= 0.0:
		scrabble_t = SCRABBLE_T
		counts["scrabble"] += 1
	# skid: a tight turn at a sprint
	var off: float = ctx.get("turn_off", 0.0)
	if speed > 4.6 and absf(off) > SKID_TURN and skid_t <= 0.0:
		skid_len = SKID_T * float(ctx.get("slip", 1.0))     # longer on smooth ground (step 10)
		skid_t = skid_len
		skid_dir = -signf(off)          # turning left, the back end swings right
		counts["skid"] += 1
	# stopping by sitting down too late
	if was_fast and input < 0.05 and speed < 1.0 and carrying == "" and brake_t <= 0.0:
		brake_t = BRAKE_SIT_T
		counts["brake_sit"] += 1
		was_fast = false
	if speed > 3.5:
		was_fast = true
	elif input > 0.05 and speed < 1.0:
		was_fast = false
	# panting after a run
	if speed > 3.0:
		exertion = minf(exertion + dt, 8.0)
	elif speed < 0.3 and input < 0.05:
		if exertion > PANT_AFTER and pant_t <= 0.0:
			pant_t = minf(exertion * 1.2, 6.0)
			counts["pant"] += 1
		exertion = maxf(0.0, exertion - dt * 2.0)
	# the idle chain: scratch, chase the tail and fall over, lie down, sleep
	if carrying == "" and prev_still < SCRATCH_AT and still_t >= SCRATCH_AT:
		scratch_t = SCRATCH_T
		counts["scratch"] += 1
	if carrying == "" and prev_still < CHASE_AT and still_t >= CHASE_AT:
		chase_t = CHASE_T
		counts["chase"] += 1
	if chase_t > 0.0:
		chase_t -= dt
		if chase_t <= 0.0:
			fall_t = FALL_T
			if flip <= 0.0:
				_flip_ear()
	elif fall_t > 0.0:
		fall_t = maxf(0.0, fall_t - dt)
	if scratch_t > 0.0:
		scratch_t = maxf(0.0, scratch_t - dt)
	# the flipped ear: a head shake puts it right
	if flip > 0.0:
		flip_t += dt
		if shake_t <= 0.0 and (flip_t > 5.0 or (still_t > 1.2 and flip_t > 1.5 and fall_t <= 0.0 and chase_t <= 0.0)):
			shake_t = 0.7
			counts["shake"] += 1
		if shake_t > 0.0 and shake_t < 0.35:
			flip = 0.0
	# blinking
	blink_t = maxf(0.0, blink_t - dt)
	blink_next -= dt
	if blink_next <= 0.0:
		blink_t = BLINK_T
		blink_next = rng.randf_range(2.0, 4.5)
		counts["blink"] += 1
	# ---- the mood mix: base (what the dog is doing), then held, then flash
	var base := "neutral"
	var base_s := 1.0
	if carrying != "":
		base = "proud"
		base_s = 0.6 if ctx.get("heavy", false) else 1.0
	elif still_t >= SLEEPY_AT:
		base = "sleepy"
	elif ctx.get("sitting", false):
		base = "pleased"
		base_s = 0.5
	var want: Dictionary = MOODS["neutral"].duplicate()
	_mix(want, base, base_s)
	if held != "neutral":
		_mix(want, held, held_s)
	if flash != "":
		var env := minf(1.0, flash_age / 0.12) * minf(1.0, flash_left / 0.35)
		_mix(want, flash, flash_s * env)
	if ctx.get("guilty", false):
		_mix(want, "guilty", 1.0)
	# event layers
	var ear := float(want["ear"]) + hear_t * 0.4
	var lie := 0.0
	if still_t >= SLEEPY_AT:
		lie = clampf((still_t - SLEEPY_AT) / 1.5, 0.0, 1.0)
	var roll := 0.0
	if fall_t > 0.0:
		var k := FALL_T - fall_t
		roll = clampf(k / 0.25, 0.0, 1.0) * clampf(fall_t / 0.35, 0.0, 1.0)
	var spin := float(want["tail_spin"])
	var zoom_on := zoom_t > 0.0 and input < 0.05
	if zoom_on:
		spin = maxf(spin, 0.8)
		ear = -0.7
	if chase_t > 0.0:
		want["tail_height"] = 0.8
		want["tail_wag"] = 1.0
		want["tail_rate"] = 7.0
	var blink := maxf(float(want["blink"]), 1.0 if blink_t > 0.0 else 0.0)
	if still_t >= ASLEEP_AT:
		blink = 1.0
	var out := {
		"ear_l": ear, "ear_r": ear, "ear_alert": want["ear_alert"], "ear_flip": 1.0 if flip > 0.0 else 0.0,
		"tail_height": want["tail_height"], "tail_wag": want["tail_wag"], "tail_rate": want["tail_rate"], "tail_spin": spin,
		"head_tilt": tilt_dir * float(want["head_tilt"]) * (1.0 if tilt_t > 0.0 or flash == "curious" or held == "curious" else 0.6),
		"blink": blink, "eye_wide": maxf(float(want["eye_wide"]), wide_t / 0.7),
		"eye_happy": want["eye_happy"], "brow": want["brow"],
		"pant": 1.0 if (pant_t > 0.0 and carrying == "") else 0.0,
		"skid": skid_dir * sin(clampf(skid_t / skid_len, 0.0, 1.0) * PI),
		"scrabble": 1.0 if scrabble_t > 0.0 else 0.0,
		"scratch": sin(clampf(scratch_t / SCRATCH_T, 0.0, 1.0) * PI) * 1.4,
		"lie": lie, "shake": 1.0 if shake_t > 0.0 else 0.0, "roll": roll,
	}
	out["scratch"] = minf(out["scratch"], 1.0)
	# smooth the slow channels; the quick ones pass straight through
	var k_s := minf(1.0, dt * 9.0)
	for key in out:
		if key in ["blink", "skid", "scrabble", "ear_flip", "shake", "pant", "scratch", "roll"]:
			c[key] = out[key]
		else:
			c[key] = lerpf(float(c.get(key, out[key])), float(out[key]), k_s)
	# where the eyes go: caught or spoken to, the person; food in reach; the way ahead
	var look = null
	if (wide_t > 0.0 or person_t > 0.0) and person_pos != Vector3.ZERO:
		look = person_pos
	elif ctx.get("target", null) != null:
		look = ctx["target"]
	elif ctx.get("look_hint", null) != null and still_t > 1.0:
		look = ctx["look_hint"]
	elif speed > 0.5 or input > 0.05:
		look = ctx.get("ahead", null)
	if chase_t > 0.0:
		look = ctx.get("tail_pos", look)
	# caught: the eyes go wide at once (the mood part above is smoothed)
	c["eye_wide"] = maxf(float(c["eye_wide"]), wide_t / 0.7)
	if look == null:
		c.erase("look")
	else:
		c["look"] = look
	return c

func _mix(into: Dictionary, name: String, w: float) -> void:
	if w <= 0.0:
		return
	var m: Dictionary = MOODS[name]
	for k in m:
		into[k] = lerpf(float(into[k]), float(m[k]), w)

func snapshot() -> Dictionary:
	return {"mood": mood_name(), "held": held, "flash": flash, "still": snappedf(still_t, 0.01), "zoom": zoom_t > 0.0,
		"chase": chase_t > 0.0, "fall": fall_t > 0.0, "scrabble": scrabble_t > 0.0, "skid": snappedf(skid_t, 0.01),
		"brake": brake_t > 0.0, "tilt": tilt_t > 0.0, "flip": flip > 0.0, "pant": pant_t > 0.0, "counts": counts.duplicate()}
