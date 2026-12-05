class_name StoryClock
extends Node
## THE CLOCK (STORY lane, step 10; the plan's part 4, the book's 6.4 answer A, the designer's
## recommendation: the owner has not said whether time passes by itself).
## A day of four parts: morning, midday, evening, night. It moves by itself, slowly (ONE number:
## DAY_MINUTES, the book's 24; ONE switch: AUTO). A nap moves it on to the next part. It NEVER moves
## while a mission is under way (the place answers `busy()`): it waits for the mission to end.
## Every node in the group `day_listener` with `on_day_part(part: String, fade_seconds: float)` is
## told (WORLD's light and grade, SOUND's bed, CAST's rounds, TOWN's lamps). The drawer's Light
## pick should call `set_part` (asked of WORLD); until then the bridge "day_part" does.

signal part_changed(part: String, day: int)

const PARTS := ["morning", "midday", "evening", "night"]
## The share of the day each part takes (the book: 6, 8, 6 and 4 minutes of a 24-minute day).
const SHARE := {"morning": 6.0 / 24.0, "midday": 8.0 / 24.0, "evening": 6.0 / 24.0, "night": 4.0 / 24.0}
## THE ONE NUMBER: how long a whole day lasts, in minutes of play.
static var DAY_MINUTES := 24.0
## THE ONE SWITCH: does the day move by itself? (false: only a nap moves it)
static var AUTO := true
const FADE_S := 2.0          # the light's cross-fade when the day moves by itself or after a nap
const FIRST_PART := "evening" # a fresh save starts here (the owner's order: the evening)
## The day number every mission reads for "tomorrow" (StoryMission.due).
static var today := 1

var part := FIRST_PART
var day := 1
var t := 0.0                 # seconds into this part
var held := false            # true while a mission holds the day (for the rules)
var busy: Callable = Callable()   # the place: true while a mission is under way
var log: Array = []

func part_len(p := "") -> float:
	return DAY_MINUTES * 60.0 * float(SHARE[p if p != "" else part])

func _ready() -> void:
	today = day
	add_to_group("day_clock")
	add_to_group("remembers")

func _process(dt: float) -> void:
	tick(dt)

## The day moves by itself (AUTO), never while a mission is under way: it waits at the end of the
## part until the mission is over, then moves on.
func tick(dt: float) -> void:
	held = busy.is_valid() and bool(busy.call())
	if not AUTO:
		return
	t += dt
	if t >= part_len() and not held:
		advance(FADE_S, "time")

## On to the next part (a nap, or the day by itself). A night ends in a new morning: a new day.
func advance(fade := FADE_S, why := "nap") -> void:
	var i := PARTS.find(part)
	var nxt: String = PARTS[(i + 1) % PARTS.size()]
	if nxt == "morning":
		day += 1
		today = day
	set_part(nxt, fade, why)

## Set the part now and tell every listener (the drawer's Light pick, the bridge, a save).
func set_part(p: String, fade := FADE_S, why := "set") -> void:
	if not PARTS.has(p):
		return
	part = p
	t = 0.0
	log.append("%s day %d (%s)" % [p, day, why])
	if log.size() > 20:
		log.pop_front()
	tell(fade)
	part_changed.emit(part, day)

## Tell every day_listener the part (also at the start, with no fade).
func tell(fade := 0.0) -> void:
	for n in get_tree().get_nodes_in_group("day_listener"):
		if n.has_method("on_day_part"):
			n.call("on_day_part", part, fade)

func save_state() -> Dictionary:
	return {"part": part, "day": day, "t": snappedf(t, 0.1)}

func load_state(d: Dictionary) -> void:
	if PARTS.has(str(d.get("part", ""))):
		part = str(d["part"])
	day = maxi(1, int(d.get("day", 1)))
	today = day
	t = clampf(float(d.get("t", 0.0)), 0.0, part_len())

func snapshot() -> Dictionary:
	return {"part": part, "day": day, "t": snappedf(t, 0.1), "len": part_len(), "auto": AUTO, "held": held,
		"log": log.slice(maxi(0, log.size() - 6))}
