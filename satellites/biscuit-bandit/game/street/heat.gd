extends RefCounted
class_name StreetHeat
## Paw prints, the wanted level (canon C§5 "Bad Dog Meter", first two tiers
## tonight). Mischief a person SEES adds heat; five prints on screen show it.
##   print 1 "Hey! Shoo!"   at heat 10: the person who saw it follows (30 s at most)
##   print 2 "Broom Brigade" at heat 35: the shopkeeper comes out with a broom too
##   prints 3 to 5 are drawn, locked (heat caps at 69 tonight)
## Heat fades while no follower can see the dog: faster out of sight (the alley,
## under the bench, the yard through the fence gap) and while sitting nicely.
## Reached by a follower: what the dog carries goes back, heat goes to 0.

const TIERS := [10.0, 35.0, 70.0, 120.0, 200.0]
const CAP := 69.0                 # tonight: two prints at most
const EXTRA_WITNESS := 2.0        # canon: +2 per extra witness
const DRAIN_UNSEEN := 2.0         # heat per second when no follower sees the dog
const DRAIN_HIDDEN := 5.0         # out of sight (alley, bench, yard)
const DRAIN_SIT := 3.0            # sitting nicely, even when seen
const FOLLOW_MAX := 30.0          # a follower gives up after this

var heat := 0.0
var hold_t := 0.0                 # after a seen mischief: no fading in plain view for a moment
const HOLD := 3.0
var peak := 0.0
var events := 0
var caught_count := 0
var getaways := 0

func add(base: float, witnesses: int) -> void:
	if witnesses <= 0 or base <= 0.0:
		return
	heat = minf(CAP, heat + base + EXTRA_WITNESS * (witnesses - 1))
	hold_t = HOLD
	peak = maxf(peak, heat)
	events += 1

func tier() -> int:
	var n := 0
	for t in TIERS:
		if heat >= t:
			n += 1
	return n

## Each print's fill, 0..1: print 1 fills from 0 to 10 heat, print 2 from 10 to 35.
func fills() -> Array:
	var out := []
	var lo := 0.0
	for t in TIERS:
		out.append(clampf((heat - lo) / (t - lo), 0.0, 1.0))
		lo = t
	return out

## seen: a follower can see the dog now. Returns true when the heat ran out
## after a chase (a getaway).
func drain(dt: float, seen: bool, hidden: bool, sitting: bool) -> bool:
	hold_t = maxf(0.0, hold_t - dt)
	if heat <= 0.0:
		return false
	var r := 0.0
	if not seen:
		r = DRAIN_HIDDEN if hidden else (DRAIN_UNSEEN if hold_t <= 0.0 else 0.0)
	if sitting:
		r = maxf(r, DRAIN_SIT)
	var was := heat
	heat = maxf(0.0, heat - r * dt)
	if was >= TIERS[0] and heat < TIERS[0]:
		pass
	if heat <= 0.0 and peak >= TIERS[0]:
		peak = 0.0
		getaways += 1
		return true
	if heat <= 0.0:
		peak = 0.0
	return false

func caught() -> void:
	heat = 0.0
	peak = 0.0
	caught_count += 1

func snapshot() -> Dictionary:
	return {"heat": snappedf(heat, 0.01), "tier": tier(), "prints": fills().map(func(f): return snappedf(f, 0.01)),
		"events": events, "caught": caught_count, "getaways": getaways}
