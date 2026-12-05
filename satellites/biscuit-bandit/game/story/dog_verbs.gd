class_name DogVerbs
extends RefCounted
## EVERY use the story makes of the dog's verbs, in ONE place, so the DOG lane's
## new verbs (asked for in NOTES-story.md) drop in here and nowhere else.
## Since the dog lane's evening verbs (4 Dec): dog.quiet, dog.bark_soft, greet,
## hello (nose to nose), play_bow, paws_up(at). Each still falls back to the
## old guess if a body/brain without it is worn.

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

## The still, friendly greeting (a cat rubbing along her, a pat), nose toward
## `point` when given (the dog lane's greet: a happy face, a soft wag, the hello).
static func greet(dog: Node, seconds := 2.5, point = null) -> void:
	if dog.has_method("greet"):
		dog.call("greet", seconds, point)
	else:
		dog.happy_t = maxf(float(dog.happy_t), seconds)
		if dog.has_method("set_mood"):
			dog.set_mood("pleased", 1.0, seconds)

## Nose to nose: the slow sniff toward a point (false if she is not standing still near it).
static func hello(dog: Node, point: Vector3, seconds := 2.0) -> bool:
	if dog.has_method("hello"):
		return bool(dog.call("hello", point, seconds))
	greet(dog, seconds)
	return false

## The play bow, toward a point when she is near enough to it (else straight ahead).
static func play_bow(dog: Node, point = null, seconds := 1.6) -> bool:
	if not dog.has_method("play_bow"):
		return false
	if point is Vector3 and dog.has_method("can_hello") and not bool(dog.call("can_hello", point)):
		point = null
	var ok := bool(dog.call("play_bow", seconds, point))
	if ok and dog.has_method("set_mood"):
		dog.set_mood("excited", 1.0, seconds + 5.0)
	return ok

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

## Paws up on a table edge (the DOG lane's verb): the way the lunch is taken from
## her table, from the floor of her room.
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
