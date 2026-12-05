extends Node3D
## The CAST lane's stand-in dog for its third show (not part of the game): the dog's
## own body of shapes, plus the few calls a person uses to take what she gives
## (carrying, giving(), give_at, give(), hand_over(), greet()). Nothing else.
var body: Node3D
var carrying = null
var give_at = null

var head: Node3D = null

func _ready() -> void:
	body = load("res://scripts/dog_body.gd").new()
	body.name = "Body"
	add_child(body)
	body.process_mode = Node.PROCESS_MODE_DISABLED
	var h = body.get("head")
	if h is Node3D:
		head = h

# ---- the moods a person's beat calls (brief 127): a COPY of the DOG lane's caught look
# (dog.gd _caught_channels, 5 Dec, CAUGHT_HOPE 0.9) for the show only; the game's dog does its own
var caught_t := 0.0
var caught_len := 0.0
var pleased_t := 0.0
var person_pos = null
var person_t := 0.0
func set_mood(nm: String, strength := 1.0, seconds := 0.0) -> void:
	if nm == "guilty" and strength > 0.3:
		caught_len = seconds if seconds > 0.0 else 4.0
		caught_t = caught_len
	elif nm == "pleased":
		caught_t = 0.0
		pleased_t = seconds if seconds > 0.0 else 1.2
func hear_person(pos: Vector3, _text := "") -> void:
	person_pos = pos
	person_t = 2.0
## The channels the mood gives this frame, over `base`.
func mood_channels(dt: float, base: Dictionary) -> Dictionary:
	var c := base.duplicate()
	person_t = maxf(0.0, person_t - dt)
	if caught_t > 0.0:
		caught_t = maxf(0.0, caught_t - dt)
		var hl := maxf(0.1, minf(0.9, caught_len * 0.25))
		var hope := clampf((hl - caught_t) / hl, 0.0, 1.0)
		var age := caught_len - caught_t
		c["ear_l"] = lerpf(-1.0, -0.25, hope)
		c["ear_r"] = lerpf(-1.0, -0.25, hope)
		c["eye_wide"] = clampf(1.0 - maxf(0.0, age - 1.0) / 1.2, 0.35, 1.0) * (1.0 - hope) + 0.3 * hope
		c["brow"] = lerpf(-1.0, 0.75, hope)
		c["tail_height"] = lerpf(-0.9, -0.1, hope)
		c["tail_wag"] = 0.9 * hope * (1.0 - clampf((hl * 0.25 - caught_t) / 0.2, 0.0, 1.0))
		c["tail_rate"] = 1.3
		c["caught"] = 1.0 - hope
		if person_pos is Vector3 and person_t > 0.0:
			c["look"] = person_pos
	elif pleased_t > 0.0:
		pleased_t = maxf(0.0, pleased_t - dt)
		c["eye_happy"] = 0.85
		c["ear_l"] = 0.25
		c["ear_r"] = 0.25
		c["tail_wag"] = 1.0
		c["tail_rate"] = 4.0
		c["tail_height"] = 0.5
	return c

func giving() -> bool:
	return give_at is Vector3 and carrying != null

func give(to: Vector3, _s := 4.0) -> bool:
	give_at = to
	return carrying != null

func hand_over():
	var it = carrying
	carrying = null
	give_at = null
	return it

func greet(_s := 2.5, _p = null) -> bool:
	return true

func play_bow(_s := 1.6, _p = null) -> bool:
	return true

## A loaf in her mouth that a person can take (on_fetched puts it in the hand).
class ShowLoaf extends Node3D:
	var hand = null
	func _init() -> void:
		var mi := MeshInstance3D.new()
		var c := CapsuleMesh.new()
		c.radius = 0.045
		c.height = 0.3
		c.radial_segments = 8
		c.rings = 2
		mi.mesh = c
		mi.rotation = Vector3(0, 0, PI * 0.5)
		var m := StandardMaterial3D.new()
		m.albedo_color = Color(0.8, 0.55, 0.27)
		m.roughness = 0.9
		mi.material_override = m
		add_child(mi)
	func on_fetched(h: Node3D) -> void:
		hand = h
		reparent(h, false)
		transform = Transform3D.IDENTITY

func hold_loaf() -> void:
	var l := ShowLoaf.new()
	body.mouth.add_child(l)
	carrying = l
