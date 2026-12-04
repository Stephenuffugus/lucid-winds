class_name DogVerbs
extends RefCounted
## EVERY use the story makes of the dog's verbs, in ONE place, so the DOG lane's
## new verbs (asked for in NOTES-story.md) drop in here and nowhere else.
## Tonight's dog has: walk (stick part way), trot, sprint, sit, jump (with the
## assisted hop onto things up to 0.9 m), grab, carry, bark. Wanted: a quiet
## walk flag, a soft bark, paws up on a table edge, a still greeting pose.

const QUIET := 2.0         # m/s: at or under this the dog is "coming slowly"
const RUNNING := 2.6       # m/s: over this, near a cat, the dog "runs at it"

## Coming slowly (the stick pushed part way). Uses dog.quiet if the dog lane adds it.
static func quiet(dog: Node) -> bool:
	var q = dog.get("quiet")
	if q is bool:
		return q
	return float(dog.ground_speed) <= QUIET

static func running(dog: Node) -> bool:
	return float(dog.ground_speed) > RUNNING

static func sitting(dog: Node) -> bool:
	return bool(dog.sitting)

## A soft bark: the dog lane's soft bark if it has one; tonight, a bark given
## sitting or standing still counts as soft.
static func bark_soft(dog: Node) -> bool:
	var s = dog.get("bark_soft")
	if s is bool:
		return s
	return bool(dog.sitting) or float(dog.ground_speed) < 0.3

## The still, friendly greeting (a cat rubbing along her, a pat).
static func greet(dog: Node, seconds := 2.5) -> void:
	if dog.has_method("greet"):
		dog.call("greet", seconds)
	else:
		dog.happy_t = maxf(float(dog.happy_t), seconds)
		if dog.has_method("set_mood"):
			dog.set_mood("pleased", 1.0, seconds)

## Up onto something (a scripted hop, the dog's own hop arc): used to put the
## dog kindly back outside when she shoos it.
static func hop_to(dog: Node, p: Vector3) -> void:
	dog.hop_from = dog.global_position
	dog.hop_to = p
	dog.hop_t = 0.0
	dog.speed = 0.0
	dog.velocity = Vector3.ZERO

static func hopping(dog: Node) -> bool:
	return float(dog.hop_t) >= 0.0

## Paws up on a table edge (the DOG lane's verb when it lands; until then the dog
## stands on the box under the window or on her chair to reach the plate).
static func paws_up(dog: Node, at: Vector3) -> bool:
	if dog.has_method("paws_up"):
		return bool(dog.call("paws_up", at))
	return false

static func caught(dog: Node) -> void:
	dog.caught()

static func eat(dog: Node) -> void:
	greet(dog, 2.0)
	if dog.has_method("set_mood"):
		dog.set_mood("proud", 1.0, 2.5)
