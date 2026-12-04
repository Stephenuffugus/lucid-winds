extends Node3D
class_name StreetReactor
## THE SHARED PATTERN for a thing in the street that answers the dog.
## To add one (a tenth reaction in minutes):
##   1. A new script `r_<name>.gd`: `extends StreetReactor`.
##   2. Build its shapes in `build()` (Mk helpers, or StreetGeo.baked for one draw call).
##   3. React in any of the hooks below: `tick(dt)` (every physics frame, the dog
##      is `dog`), `on_bark(pos, radius)`, `on_grab_press()` (the Grab button
##      with nothing in reach), `on_taken(item)`.
##   4. When the dog does mischief, call `fire("<stamp id>", where, heat, mood)`:
##      people who can see `where` react (mood "hey", "gasp" or "laugh"), heat
##      adds to the paw prints, the first time earns the stamp.
##   5. Things it lets the dog carry: `make_carry(kind, transform)` (they join
##      the dog's grab list). `tidy()` puts everything back; it runs on its own
##      `reset_after` seconds after the last mischief, once the dog is far away.
##   6. One line in street_main.gd REACTORS, and the stamp in street_ui.gd STAMPS.

signal fired(ev: Dictionary)

var street: Node                 # StreetMain
var dog: Dog
var world: StreetWorld
var rid := ""
var dirty := false               # something is out of place
var since := 0.0                 # seconds since the last mischief
var reset_after := 75.0
var fires := 0
var carries: Array = []          # StreetCarry made by this reactor

func setup(s: Node, id: String) -> void:
	street = s
	dog = s.dog
	world = s.world
	rid = id

func _ready() -> void:
	build()

func build() -> void:
	pass

func tick(_dt: float) -> void:
	pass

func on_bark(_p: Vector3, _radius: float) -> void:
	pass

func on_grab_press() -> bool:
	return false

func on_taken(_it: StreetCarry) -> void:
	pass

func tidy() -> void:
	pass

## Tests and pictures: make it react as if the dog had done it.
func poke() -> void:
	pass

func snapshot() -> Dictionary:
	return {}

func fire(stamp: String, p: Vector3, heat := 0.0, mood := "hey") -> void:
	dirty = true
	since = 0.0
	fires += 1
	fired.emit({"id": rid, "stamp": stamp, "pos": p, "heat": heat, "mood": mood})

func make_carry(k: String, xf: Transform3D) -> StreetCarry:
	var c := StreetCarry.new()
	c.setup_street(k, xf, rid)
	c.name = "%s_%s_%d" % [rid, k, carries.size()]
	street.add_child(c)
	carries.append(c)
	street.register_carry(c)
	c.taken.connect(on_taken)
	return c

func drop_carry(c: StreetCarry) -> void:
	carries.erase(c)
	street.unregister_carry(c)
	c.queue_free()

## Flat distance from the dog to a point.
func dog_dist(p: Vector3) -> float:
	return Vector2(dog.global_position.x - p.x, dog.global_position.z - p.z).length()

## The dog is shoving into a thing of this radius at p (pushing with the stick).
func dog_pushing(p: Vector3, r: float) -> bool:
	var f := dog.forward()
	var front := dog.global_position + f * 0.42
	var d := Vector2(front.x - p.x, front.z - p.z).length()
	var toward := Vector2(p.x - dog.global_position.x, p.z - dog.global_position.z).normalized().dot(Vector2(f.x, f.z))
	return d < r + 0.14 and toward > 0.5 and dog.move_input.length() > 0.3

## A little tumbling bit (a peg, a slat, a flower) on its own arc, then gone.
static func fling(parent: Node, mesh: MeshInstance3D, from: Vector3, vel: Vector3, life := 1.2) -> void:
	var holder := Node3D.new()
	parent.add_child(holder)
	if mesh.get_parent():
		mesh.reparent(holder, false)
	else:
		holder.add_child(mesh)
	holder.global_position = from
	var tw := holder.create_tween()
	tw.set_process_mode(Tween.TWEEN_PROCESS_PHYSICS)
	var g := Vector3(0, -9.8, 0)
	tw.tween_method(func(t: float):
		if is_instance_valid(holder):
			holder.global_position = from + vel * t + g * 0.5 * t * t
			holder.rotation = Vector3(t * 9.0, t * 6.0, 0)
			var gy := 0.0
			if holder.global_position.y < gy:
				holder.global_position.y = gy, 0.0, life, life)
	tw.tween_callback(holder.queue_free)
