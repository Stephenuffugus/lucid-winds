extends RefCounted
## squash.gd: volume-preserving squash and stretch.
##
## Two sources, multiplied: a stretch along the velocity (fast things get a
## little longer and thinner), and an impact squash on a bouncy spring (a
## landing or a sit flattens, then pops past round and settles). Volume is kept:
## if one axis grows by s, the other two shrink by 1/sqrt(s).
##
## Put the character's visual under its own Node3D whose origin is at the feet,
## so the squash pivots on the ground.
##
## API
##   var sq := Squash.new()
##   sq.impact(0.25)                           # 0..1, how hard
##   var b := sq.update(delta, local_velocity) # velocity in the node's parent space
##   visual_node.basis = b                     # or sq.apply(visual_node)
##   sq.stretch_per_speed = 0.02; sq.max_stretch = 0.08; sq.f / zeta of the bounce

const Spring := preload("spring.gd")   # life copy: relative path (kit original preloads res://kit/spring.gd)

var stretch_per_speed := 0.018
var max_stretch := 0.07
var max_squash := 0.35
var enabled := true
var basis := Basis.IDENTITY
var amount := 0.0
## Life copy addition: a held squash target (0..1) the bounce settles to, for a crouch.
var hold_target := 0.0

var _bounce := Spring.Float.new(3.2, 0.32, 0.0, 0.0)
var _stretch := Spring.Float.new(4.0, 0.8, 0.0, 0.0)


func set_bounce(f: float, zeta: float) -> void:
	_bounce.set_params(f, zeta, 0.0)


## A hit: positive squashes (flatter), the spring then overshoots into a stretch.
func impact(strength: float) -> void:
	_bounce.yd -= strength * 14.0


## A held squash (a crouch): call every frame with a target 0..1.
func hold(target: float, dt: float) -> void:
	_bounce.update(dt, -target)


static func along(dir: Vector3, s: float) -> Basis:
	# Scale s along dir, 1/sqrt(s) across it.
	var d := dir.normalized()
	var p := 1.0 / sqrt(maxf(s, 0.01))
	var m := Basis.IDENTITY
	var cols := [Vector3.RIGHT, Vector3.UP, Vector3.BACK]
	var out: Array[Vector3] = []
	for c in cols:
		var v: Vector3 = c
		out.append(v * p + d * d.dot(v) * (s - p))
	m = Basis(out[0], out[1], out[2])
	return m


func update(dt: float, velocity: Vector3 = Vector3.ZERO) -> Basis:
	if not enabled:
		basis = Basis.IDENTITY
		return basis
	amount = clampf(_bounce.update(dt, -hold_target), -max_squash, max_squash)
	var up := along(Vector3.UP, 1.0 + amount)
	var spd := velocity.length()
	var st := _stretch.update(dt, minf(spd * stretch_per_speed, max_stretch))
	if spd > 0.05 and st > 0.001:
		basis = along(velocity / spd, 1.0 + st) * up
	else:
		basis = up
	return basis


func apply(node: Node3D) -> void:
	node.basis = basis
