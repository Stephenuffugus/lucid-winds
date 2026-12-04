extends Node3D
class_name MischiefHost
## THE KIT'S HOST: ONE paw-print meter (StreetHeat), ONE book (the stamps), the
## people who see mischief, and the loose things the dog can carry. The street
## (one block) and the town (many blocks) both extend this, so every reaction
## (StreetReactor) and every person (StreetPerson) reports to the same place
## wherever it stands. A reaction's `fired` signal goes to fire_event().

var world: StreetWorld
var dog: Dog
var cam: Camera3D
var ui: CanvasLayer
var sfx: Node
var heat := StreetHeat.new()
var reactors := {}
var people: Array = []
var carries: Array = []
var stamps := {}
var stamp_log: Array = []
var events: Array = []
var game_t := 0.0
var sit_t := 0.0
var shake_t := 0.0
var kick_cd := {}
var dug_press := 0
var on_stamp := Callable()       # the town counts stamps per part of town
var broom_range := 1e9           # at two prints, shopkeepers this near come out with the broom (the town: only near ones)

# ---------------------------------------------------------------- reactions
func add_reactor(r: StreetReactor) -> void:
	reactors[r.rid] = r
	r.fired.connect(fire_event)

## A reaction leaves for good (its block dropped a level): forgotten kindly.
func remove_reactor(r: StreetReactor) -> void:
	reactors.erase(r.rid)
	if is_instance_valid(r):
		r.forget()

# ---------------------------------------------------------------- carries
func register_carry(c: StreetCarry) -> void:
	carries.append(c)
	dog.items = carries.duplicate()

func unregister_carry(c: StreetCarry) -> void:
	carries.erase(c)
	dog.items = carries.duplicate()
	if dog.target == c:
		dog.target = null

func spawn_carry(k: String, xf: Transform3D, own: String) -> StreetCarry:
	var c := StreetCarry.new()
	c.setup_street(k, xf, own)
	c.name = "%s_%s_%d" % [own, k, Time.get_ticks_usec() % 100000]
	add_child(c)
	register_carry(c)
	return c

func remove_carry(c: StreetCarry) -> void:
	unregister_carry(c)
	c.queue_free()

## The Grab button: a reaction may want it (digging), else the dog's own grab.
func _grab() -> void:
	if dog.carrying == null and dog.target == null:
		for k in reactors:
			if reactors[k].on_grab_press():
				dug_press += 1
				return
	dog.act()

## Every frame, after the reactions ticked.
func mischief_tick(dt: float) -> void:
	game_t += dt
	sit_t = sit_t + dt if dog.sitting else 0.0
	for k in reactors:
		reactors[k].tick(dt)
	_kick(dt)
	_wanted(dt)
	_tidy()
	_shake(dt)
	ui.carrying = dog.carrying != null
	ui.can_turn = false
	ui.prints = heat.fills()
	ui.tier = heat.tier()
	ui.hidden = world.hidden(dog.global_position) or dog.in_cover()

## The dog runs through loose things and sends them flying.
func _kick(_dt: float) -> void:
	var dp := dog.global_position
	var dv := dog.velocity
	var spd := Vector2(dv.x, dv.z).length()
	for c in carries:
		if c.rb == null or c.state == "carried" or c.state == "fetched" or c.rb.freeze:
			continue
		var p: Vector3 = c.rb.global_position
		var d := Vector3(p.x - dp.x, 0, p.z - dp.z)
		var reach: float = 0.38 + c.radius
		if d.length() > reach or p.y > dp.y + 0.55:
			continue
		var cd: float = kick_cd.get(c, 0.0)
		if game_t < cd:
			continue
		kick_cd[c] = game_t + 0.25
		var away := d.normalized() if d.length() > 0.01 else dog.forward()
		var imp := Vector3(dv.x, 0, dv.z) * 1.1 + away * (1.2 + spd * 0.25) + Vector3(0, 0.6 + spd * 0.15, 0)
		c.kick(imp)
		if c.street_kind == "ball":
			sfx.play("bounce", -4.0)

## Paw prints: who can see the dog, followers, fading.
func _wanted(dt: float) -> void:
	var seen := false
	for pe in people:
		if pe.state == "follow" and pe.sees_dog:
			seen = true
	var hidden: bool = world.hidden(dog.global_position) or dog.in_cover()
	var was := heat.tier()
	var got_away := heat.drain(dt, seen, hidden, dog.sitting)
	if got_away:
		_stamp("getaway", world.room_of(dog.global_position))
	if was >= 1 and heat.tier() == 0:
		for pe in people:
			if pe.state == "follow":
				pe.give_up("Hm")
	# two prints: the shopkeeper comes out with the broom
	if heat.tier() >= 2:
		for pe in people:
			if pe.role == "shopkeeper" and pe.state != "follow" and not pe.busy() and pe.state != "react" \
					and pe.global_position.distance_to(dog.global_position) < broom_range:
				pe.say("Shoo", 1.4)
				pe.start_follow()

func wants_follow(pe: StreetPerson) -> bool:
	return pe.role != "postman" or pe.state != "pickup"

func person_near(p: Vector3, r: float) -> bool:
	for pe in people:
		if pe.global_position.distance_to(p) < r:
			return true
	return false

## Every reaction and the postman call this.
func fire_event(ev: Dictionary) -> void:
	var by = ev.get("by", null)
	var p: Vector3 = ev["pos"]
	var seen_by: Array = []
	for pe in people:
		if pe == by:
			seen_by.append(pe)
			continue
		if pe.can_see(p + Vector3(0, 0.3, 0)):
			seen_by.append(pe)
	heat.add(ev["heat"], seen_by.size())
	var first := true
	for pe in seen_by:
		if pe != by:
			pe.react(ev["mood"], p, first)
			first = false
	if heat.tier() >= 1:
		for pe in seen_by:
			if pe != by and float(ev["heat"]) > 0.0:
				pe.start_follow()
	events.append({"t": snappedf(game_t, 0.01), "stamp": ev["stamp"], "id": ev["id"], "heat": ev["heat"], "seen": seen_by.size(),
		"tier": heat.tier(), "by": seen_by.map(func(x): return x.role)})
	if events.size() > 40:
		events.pop_front()
	_stamp(ev["stamp"], ev.get("part", ""))

func _stamp(id: String, part := "") -> void:
	if on_stamp.is_valid():
		on_stamp.call(id, part)
	if stamps.has(id):
		return
	stamps[id] = game_t
	stamp_log.append(id)
	ui.show_stamp(id)
	sfx.play("stamp", -3.0)

func on_caught(by: StreetPerson) -> void:
	heat.caught()
	shake_t = -1.3                     # the shake starts when the guilty look ends
	for pe in people:
		if pe != by and pe.state == "follow":
			pe.give_up("Hm")

func on_pat(_by: StreetPerson) -> void:
	_stamp("pat", world.room_of(dog.global_position))

func _shake(dt: float) -> void:
	if shake_t == 0.0:
		return
	shake_t += dt
	var b: Node3D = dog.body
	if shake_t > 0.0 and shake_t < 0.8:
		if shake_t - dt <= 0.0:
			sfx.play("shake")
		b.rotation.z = sin(shake_t * 40.0) * 0.35 * (1.0 - shake_t / 0.8)
	elif shake_t >= 0.8:
		b.rotation.z = 0.0
		shake_t = 0.0

func _tidy() -> void:
	for k in reactors:
		var r: StreetReactor = reactors[k]
		if r.dirty and r.reset_after > 0.0 and r.since > r.reset_after and r.dog_dist(_anchor(r)) > 14.0:
			r.tidy()

func _anchor(r: StreetReactor) -> Vector3:
	return r.anchor()
