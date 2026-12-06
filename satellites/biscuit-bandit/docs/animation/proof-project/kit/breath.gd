extends RefCounted
## breath.gd: the idle layer that keeps a standing character from ever being
## frozen. Breathing, blinks, slow weight shift, layered noise, sniffing and
## panting. Values only; apply them to bones yourself or with apply_to().
##
## API
##   var idle := Breath.new(seed)
##   idle.rate = 0.28        # breaths per second at rest
##   idle.excite = 1.0       # 0 calm .. 1 out of breath (faster, shallower, mouth open)
##   idle.update(delta)
##   idle.breath  -1..1      # inhale positive
##   idle.blink    0..1      # 1 = lids shut
##   idle.shift   Vector3    # slow weight shift offset (metres, character space)
##   idle.sway    float      # slow -1..1 noise for small body roll
##   idle.sniff   float      # quick nose bobs while sniffing (radians, add to head pitch)
##   idle.pant    float      # 0..1 mouth open while panting
##   idle.blink_now(); idle.start_sniff(seconds)
##   idle.apply_to(pose, {"ribs": b, "chest": b, "lids": [b, b], "hips": b, "jaw": b})
##   Breath.noise1(x, seed) -> -1..1 smooth value noise; Breath.layered(x, seed, octaves)

const RigPose := preload("res://kit/rig_pose.gd")

var rate := 0.28
var depth := 1.0
var excite := 0.0
var blink_min := 1.8
var blink_max := 5.0
var shift_amount := 0.012
var shift_speed := 0.18
var enabled := true

var breath := 0.0
var blink := 0.0
var shift := Vector3.ZERO
var sway := 0.0
var sniff := 0.0
var pant := 0.0

var _t := 0.0
var _phase := 0.0
var _seed := 1
var _rng := RandomNumberGenerator.new()
var _next_blink := 2.0
var _blink_t := -1.0
var _double := false
var _sniff_left := 0.0


func _init(seed_value := 1) -> void:
	_seed = seed_value
	_rng.seed = seed_value
	_next_blink = _rng.randf_range(0.8, 2.5)


func blink_now() -> void:
	if _blink_t < 0.0:
		_blink_t = 0.0


func start_sniff(seconds := 0.8) -> void:
	_sniff_left = seconds


func update(dt: float) -> void:
	if not enabled:
		breath = 0.0
		blink = 0.0
		shift = Vector3.ZERO
		sniff = 0.0
		pant = 0.0
		return
	_t += dt
	# Breathing: a slightly uneven rhythm (noise on the rate) so it never ticks.
	var r := lerpf(rate, 2.6, excite) * (1.0 + 0.15 * noise1(_t * 0.3, _seed + 11))
	_phase = fposmod(_phase + r * dt, 1.0)
	# Inhale is quicker than exhale: skew the sine.
	var ph := _phase
	var skew := 0.5 * (1.0 - cos(TAU * ph)) if ph < 0.4 else 0.5 * (1.0 + cos(PI * (ph - 0.4) / 0.6))
	var d := depth * lerpf(1.0, 0.6, excite)
	breath = (skew * 2.0 - 1.0) * d
	pant = clampf(excite * 1.4 - 0.2, 0.0, 1.0) * (0.55 + 0.45 * skew)
	# Blinks: random gaps, sometimes a double blink.
	if _blink_t < 0.0:
		_next_blink -= dt
		if _next_blink <= 0.0:
			_blink_t = 0.0
	if _blink_t >= 0.0:
		_blink_t += dt
		var bt := _blink_t / 0.17
		# Shut fast (35% of the time), open slower.
		blink = bt / 0.35 if bt < 0.35 else 1.0 - (bt - 0.35) / 0.65
		blink = smoothstep(0.0, 1.0, clampf(blink * 1.25, 0.0, 1.0))
		if bt >= 1.0:
			_blink_t = -1.0
			blink = 0.0
			if not _double and _rng.randf() < 0.2:
				_double = true
				_next_blink = 0.08
			else:
				_double = false
				_next_blink = _rng.randf_range(blink_min, blink_max)
	# Weight shift and sway: two octaves of slow noise.
	shift = Vector3(layered(_t * shift_speed, _seed + 3, 2), 0.0, layered(_t * shift_speed * 0.7, _seed + 5, 2) * 0.5) * shift_amount
	sway = layered(_t * 0.23, _seed + 9, 2)
	# Sniff: quick small nods, a few per second, while sniffing.
	if _sniff_left > 0.0:
		_sniff_left -= dt
		var env := clampf(_sniff_left * 4.0, 0.0, 1.0)
		sniff = (0.5 + 0.5 * sin(_t * TAU * 6.5)) * 0.07 * env
	else:
		sniff = move_toward(sniff, 0.0, dt * 0.5)


## Applies breathing, blinks, weight shift and panting to a pose. Every key is optional.
func apply_to(pose: RigPose, bones: Dictionary) -> void:
	var b := 0.5 + 0.5 * breath
	if bones.has("ribs"):
		var s := 1.0 + 0.045 * breath
		pose.set_scale(int(bones["ribs"]), Vector3(1.0 + 0.035 * breath, s, 1.0 + 0.02 * breath))
	if bones.has("chest"):
		pose.rotate_local(int(bones["chest"]), Quaternion(Vector3.RIGHT, 0.018 * breath))
	if bones.has("hips"):
		pose.translate_global(int(bones["hips"]), shift + Vector3(0, 0.003 * b, 0))
	if bones.has("jaw"):
		pose.rotate_local(int(bones["jaw"]), Quaternion(Vector3.RIGHT, -0.38 * pant))
	if bones.has("lids"):
		var s2 := lerpf(0.02, 1.0, blink)
		for l in bones["lids"]:
			pose.set_scale(int(l), Vector3(1.0, s2, 1.0) if s2 > 0.05 else Vector3.ONE * 0.02)


## Smooth 1D value noise in -1..1 (deterministic, no allocation).
static func noise1(x: float, seed_value: int) -> float:
	var i := floori(x)
	var fr := x - float(i)
	var a := _hash(i, seed_value)
	var c := _hash(i + 1, seed_value)
	var u := fr * fr * (3.0 - 2.0 * fr)
	return lerpf(a, c, u)


static func layered(x: float, seed_value: int, octaves := 2) -> float:
	var sum := 0.0
	var amp := 1.0
	var norm := 0.0
	var fx := x
	for o in octaves:
		sum += noise1(fx, seed_value + o * 31) * amp
		norm += amp
		amp *= 0.5
		fx *= 2.13
	return sum / norm


static func _hash(i: int, s: int) -> float:
	var h := (i * 374761393 + s * 668265263) & 0x7fffffff
	h = ((h ^ (h >> 13)) * 1274126177) & 0x7fffffff
	return float(h & 0xffff) / 32767.5 - 1.0
