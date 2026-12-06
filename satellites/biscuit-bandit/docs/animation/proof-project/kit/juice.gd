extends RefCounted
## juice.gd: game feel helpers that are not animation but sell it.
##
## Hit-stop (LOCAL): instead of freezing the whole game with Engine.time_scale,
## each thing that should freeze asks juice for its delta: juice.dt(delta, "dog").
## Freeze only the dog and the thing she hit; the wind, the camera and the
## particles keep moving, so the pause reads as impact, not as a stutter.
##
## Camera shake with trauma (Squirrel Eiserloh, GDC 2016 "Juicing Your Cameras
## With Math"): add trauma 0..1 on a hit; shake = trauma^2, from smooth noise
## (not random jumps), decaying over time.
##
## Punch scale: a quick pop then an elastic settle, for UI and props.
##
## API
##   var juice := Juice.new()
##   juice.update(delta)                      # once per frame, before the others
##   juice.hit_stop(0.06, ["dog"])            # seconds, which groups freeze
##   var d := juice.dt(delta, "dog")          # 0 while frozen, else delta
##   (a consumer must HOLD its last pose when d == 0, not rebuild from rest)
##   juice.add_trauma(0.4)
##   cam_offset = juice.shake_offset(); cam_roll = juice.shake_roll()
##   Juice.punch_scale(node, 0.3, 0.4)        # returns the Tween

const Breath := preload("res://kit/breath.gd")

var trauma := 0.0
var trauma_decay := 1.4
var max_offset := Vector3(0.06, 0.045, 0.0)
var max_roll := 0.025
var shake_speed := 22.0
var enabled := true

var _t := 0.0
var _stop_left := 0.0
var _stop_groups: Array[String] = []


func update(delta: float) -> void:
	_t += delta
	trauma = maxf(0.0, trauma - trauma_decay * delta)
	if _stop_left > 0.0:
		_stop_left -= delta
		if _stop_left <= 0.0:
			_stop_groups.clear()


func hit_stop(seconds: float, groups: Array) -> void:
	if not enabled:
		return
	_stop_left = maxf(_stop_left, seconds)
	for g in groups:
		if not _stop_groups.has(String(g)):
			_stop_groups.append(String(g))


func is_stopped(group: String) -> bool:
	return _stop_left > 0.0 and _stop_groups.has(group)


func dt(delta: float, group: String) -> float:
	return 0.0 if is_stopped(group) else delta


func add_trauma(amount: float) -> void:
	if enabled:
		trauma = clampf(trauma + amount, 0.0, 1.0)


func shake_offset() -> Vector3:
	var s := trauma * trauma
	return Vector3(
		Breath.noise1(_t * shake_speed, 101) * max_offset.x,
		Breath.noise1(_t * shake_speed, 202) * max_offset.y,
		Breath.noise1(_t * shake_speed, 303) * max_offset.z) * s


func shake_roll() -> float:
	var s := trauma * trauma
	return Breath.noise1(_t * shake_speed, 404) * max_roll * s


static func punch_scale(node: Node3D, amount := 0.3, seconds := 0.4) -> Tween:
	var base := node.scale
	node.scale = base * (1.0 + amount)
	var tw := node.create_tween()
	tw.tween_property(node, "scale", base, seconds).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)
	return tw
