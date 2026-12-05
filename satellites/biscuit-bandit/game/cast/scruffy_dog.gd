extends "res://scripts/dog_body.gd"
## THE SCRUFFY DOG NEXT DOOR (CAST lane): the dog's own body of shapes with other
## numbers, worn without changing the dog's files. After the dog's body builds
## its shapes, this recolours them (a pepper-grey wire coat with tan legs and a
## pale beard, never ginger: ginger is the dog), roughs the coat with a little
## mottling, and adds a terrier's beard, bushy brows and a scruffy crest. Scale
## the node (0.72 by default) for a small dog. The same body contract as the
## dog: the brain that drives it calls set_channels() and animate() each frame.

const S_DARK := Color(0.27, 0.27, 0.29)
const S_GREY := Color(0.52, 0.52, 0.53)
const S_PALE := Color(0.86, 0.85, 0.8)
const S_TAN := Color(0.62, 0.48, 0.34)
const S_COLLAR := Color(0.85, 0.16, 0.18)    # a red collar (the dog's is blue)

var size := 0.72

func _ready() -> void:
	super()
	scale = Vector3.ONE * size

# ------------------------------------------------------------------ hello (BISCUIT-COMMON, 01:40 UTC 5 Dec)
## Another dog: a first hello, a play bow with the tail going; a second soon after,
## a helicopter tail and a bark; then he sits back and scratches an ear. Shown on top
## of whatever channels its driver sets (set_channels is merged).
signal hello_answered(answer: String)
const HELLO_AGAIN := 25.0
var greetable := true
var hello_enabled := true
var hello_n := 0
var hello_answer := ""
var _hello_last := -100.0
var _hello_t := -1.0
var _clock := 0.0

func _enter_tree() -> void:
	if greetable:
		add_to_group("greetable")

func greet_spot() -> Vector3:
	return to_global(Vector3(0, 0, -1.0))

func hello_kind() -> String:
	return "play"

func on_dog_hello(dog: Node) -> void:
	if not hello_enabled:
		return
	hello_n = hello_n + 1 if (_hello_last > -50.0 and _clock - _hello_last < HELLO_AGAIN) else 0
	_hello_last = _clock
	_hello_t = 0.0
	hello_answer = ["bow", "spin", "scratch"][mini(hello_n, 2)]
	if hello_answer == "spin":
		do_bark()
	if dog is Node3D and dog.has_method("play_bow") and hello_answer == "bow":
		dog.call("play_bow", 1.6, global_position)
	hello_answered.emit(hello_answer)

func hello_channels() -> Dictionary:
	if _hello_t < 0.0:
		return {}
	var w := clampf(_hello_t / 0.25, 0.0, 1.0) * (1.0 - clampf((_hello_t - 1.9) / 0.4, 0.0, 1.0))
	match hello_answer:
		"bow":
			return {"bow": w, "tail_wag": w, "tail_rate": 4.0, "tail_height": 0.6 * w, "ear_l": 0.4 * w, "ear_r": 0.4 * w}
		"spin":
			return {"tail_spin": w, "tail_height": w, "eye_happy": 0.6 * w}
	return {"scratch": w, "tail_wag": 0.3 * w}

func set_channels(c: Dictionary) -> void:
	var h := hello_channels()
	if h.is_empty():
		super(c)
		return
	var m := c.duplicate()
	for k in h:
		m[k] = h[k]
	super(m)

func _process(dt: float) -> void:
	super(dt)
	_clock += dt
	if _hello_t >= 0.0:
		_hello_t += dt
		if _hello_t > 2.3:
			_hello_t = -1.0

func _build_shapes() -> void:
	super()
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in _C.size():
		var c: Color = _C[i]
		var lum := c.r * 0.3 + c.g * 0.59 + c.b * 0.11
		var n: Color
		if c.b > c.r + 0.2:
			n = S_COLLAR.darkened(clampf(0.6 - lum, 0.0, 0.4))     # the blue collar turns red
		elif c.s > 0.25 and c.r > c.b + 0.05:
			# the coat: ginger shades to grey, the darkest to near black; legs and paws tan
			var k := clampf((lum - 0.22) / 0.55, 0.0, 1.0)
			n = S_DARK.lerp(S_GREY, k)
			if _V[i].y < 0.2 and _BI[i * 4] != B["root"]:
				n = n.lerp(S_TAN, 0.65)
			n = n.lerp(S_PALE, clampf((lum - 0.72) * 3.0, 0.0, 1.0))
			var m := rng.randf_range(-0.07, 0.07)
			n = Color(n.r + m, n.g + m, n.b + m)
		else:
			n = c                                              # eyes, nose, mouth, tongue, glints, tag
		_C[i] = n
	# a terrier's beard (one soft clump under the chin, two at the sides), brows
	# that hang forward over the eyes, a rough crest lying back along the spine
	_tuft("head", Vector3(0, -0.085, -0.155), Vector3(0, -1.0, -0.5), 0.05, 0.032, S_GREY.lightened(0.2), S_PALE, Vector3(0, 0.0, 0.25), 0.7, 6)
	for sx in [-1.0, 1.0]:
		_tuft("head", Vector3(sx * 0.035, -0.07, -0.135), Vector3(sx * 0.9, -0.6, -0.2), 0.035, 0.024, S_GREY, S_GREY.lightened(0.2), Vector3(0, -0.2, 0.1), 0.6, 5)
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		_tuft("brow_" + s[0], Vector3(0, 0.0, 0.0), Vector3(sx * 0.35, 0.15, -1.0), 0.04, 0.02, S_GREY.lightened(0.1), S_PALE.darkened(0.1), Vector3(0, -0.35, 0), 0.5, 5)
	for k in 4:
		_tuft("root", Vector3(0, 0.5 - k * 0.005, -0.12 + k * 0.11), Vector3(0.25 * (k % 2 * 2 - 1), 0.5, 1.0), 0.07, 0.03, S_DARK, S_GREY, Vector3(0, -0.2, 0.2), 0.55, 5)
	_mark("scruff")
