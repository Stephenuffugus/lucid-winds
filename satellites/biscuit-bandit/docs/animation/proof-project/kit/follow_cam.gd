extends Camera3D
## follow_cam.gd: a third-person camera behind and beside a moving character,
## with look-ahead (it frames where she is going, not where she was), lazy
## heading follow, spring smoothing and trauma shake from juice.gd.
##
## API (all exports, or set from code)
##   cam.target = dog_root; cam.juice = juice
##   cam.offset = Vector3(0.7, 0.75, 2.0)   # right, up, back in the heading frame
##   cam.look_height = 0.3; cam.lookahead = 0.45 (seconds of velocity)
##   cam.heading_follow = 0.35  # 0 = fixed world direction, 1 = always behind
##   cam.base_yaw = 0.0         # radians, world direction the camera looks along at heading 0
##   cam.shot_pos / shot_look / shot_weight  # blend toward a framed shot
##   cam.alive = false          # plain rigid follow: no look-ahead, no lag, no shake
##   cam.step(delta)            # call once per frame after the target moved
##   cam.snap()

const Spring := preload("res://kit/spring.gd")
const Juice := preload("res://kit/juice.gd")

var target: Node3D
var juice: Juice
var offset := Vector3(0.7, 0.75, 2.0)
var look_height := 0.3
var lookahead := 0.45
var heading_follow := 0.35
var base_yaw := 0.0
var alive := true
## A framed "shot" to blend toward (a two-shot at the end of a scene, say):
## world camera position and look point, and how much of it to use (0..1).
var shot_pos := Vector3.ZERO
var shot_look := Vector3.ZERO
var shot_weight := 0.0

var _pos := Spring.Vec3.new(1.1, 0.95, 0.4)
var _look := Spring.Vec3.new(1.4, 0.9, 0.3)
var _yaw := Spring.Angle.new(0.35, 1.0, 0.0)
var _vel := Spring.Vec3.new(1.0, 1.0, 0.0)
var _prev := Vector3.ZERO
var _fresh := true


func snap() -> void:
	_fresh = true


func _heading() -> float:
	var f := -target.global_transform.basis.z
	return atan2(-f.x, -f.z)


func step(delta: float) -> void:
	if target == null or delta <= 0.0:
		return
	var p := target.global_position
	if _fresh:
		_prev = p
	var v := (p - _prev) / delta
	_prev = p
	var yaw_goal := base_yaw + wrapf(_heading() - base_yaw, -PI, PI) * heading_follow
	if _fresh:
		_yaw.reset(yaw_goal)
		_vel.reset(Vector3.ZERO)
	var yaw := _yaw.update(delta, yaw_goal) if alive else yaw_goal
	var vf := _vel.update(delta, v) if alive else Vector3.ZERO
	var frame := Basis(Vector3.UP, yaw)
	var ahead := vf * lookahead if alive else Vector3.ZERO
	var want_look := p + Vector3(0, look_height, 0) + ahead
	var want_pos := p + frame * offset + ahead * 0.5
	if shot_weight > 0.0:
		want_look = want_look.lerp(shot_look, shot_weight)
		want_pos = want_pos.lerp(shot_pos, shot_weight)
	if _fresh:
		_pos.reset(want_pos)
		_look.reset(want_look)
		_fresh = false
	var cam_pos := _pos.update(delta, want_pos) if alive else want_pos
	var look := _look.update(delta, want_look) if alive else want_look
	global_position = cam_pos
	look_at(look, Vector3.UP)
	if alive and juice != null:
		var sh := juice.shake_offset()
		global_position += global_transform.basis * sh
		rotate_object_local(Vector3.BACK, juice.shake_roll())
