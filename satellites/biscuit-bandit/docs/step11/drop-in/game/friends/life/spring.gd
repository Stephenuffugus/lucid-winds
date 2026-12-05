extends RefCounted
## spring.gd: second-order dynamics, after t3ssel8r's "Giving Personality to
## Procedural Animations using Math" (2022). One small object follows a target
## value with a personality you set with three numbers:
##
##   f     natural frequency in Hz: how quickly it answers (1 = lazy, 6 = snappy).
##   zeta  damping: 0 rings forever, 0.3 to 0.6 overshoots and settles (lively),
##         1 is critical (no overshoot), above 1 is sluggish.
##   r     initial response: 0 eases in, 1 follows at once (no lag on steady
##         motion), above 1 overshoots at the start, below 0 anticipates (moves
##         the wrong way first, like a wind-up).
##
## Stable at any frame time: k2 is clamped (the talk's semi-implicit Euler
## trick) and a very long frame is split into sub-steps.
##
## Use (preload, no class_name needed):
##   const Spring := preload("res://kit/spring.gd")
##   var s := Spring.Vec3.new(2.0, 0.5, 1.0, start_position)
##   node.position = s.update(delta, target_position)
## Variants: Spring.Float, Spring.Angle (wraps at PI), Spring.Vec3, Spring.Rot
## (Quaternion, integrates an angular velocity, so it never flips).
## Each has update(dt, x), update_v(dt, x, x_velocity), reset(x), set_params(f, zeta, r),
## and public y (value) / yd (velocity) you can read or kick.

const MAX_STEP := 1.0 / 30.0


## The three coefficients k1, k2, k3 for (f, zeta, r).
static func coeffs(f: float, zeta: float, r: float) -> Vector3:
	var w := TAU * maxf(f, 0.001)
	return Vector3(zeta / (PI * maxf(f, 0.001)), 1.0 / (w * w), r * zeta / w)


## Damped value toward 0, frame-rate independent (for simple decays).
static func decay(value: float, rate: float, dt: float) -> float:
	return value * exp(-rate * dt)


class Float:
	extends RefCounted
	var y := 0.0
	var yd := 0.0
	var _xp := 0.0
	var _k := Vector3.ZERO

	func _init(f := 2.0, zeta := 0.5, r := 0.0, x0 := 0.0) -> void:
		set_params(f, zeta, r)
		reset(x0)

	func set_params(f: float, zeta: float, r: float) -> void:
		var w := TAU * maxf(f, 0.001)
		_k = Vector3(zeta / (PI * maxf(f, 0.001)), 1.0 / (w * w), r * zeta / w)

	func reset(x: float) -> void:
		y = x
		_xp = x
		yd = 0.0

	func update(dt: float, x: float) -> float:
		if dt <= 0.0:
			return y
		var xd := (x - _xp) / dt
		_xp = x
		return update_v(dt, x, xd)

	func update_v(dt: float, x: float, xd: float) -> float:
		var n := maxi(1, ceili(dt / 0.0334))
		var h := dt / float(n)
		var k2 := maxf(_k.y, maxf(h * h * 0.5 + h * _k.x * 0.5, h * _k.x))
		for i in n:
			y += h * yd
			yd += h * (x + _k.z * xd - y - _k.x * yd) / k2
		return y


class Angle:
	extends RefCounted
	## Like Float, for an angle in radians: always takes the short way round.
	var y := 0.0
	var yd := 0.0
	var _xp := 0.0
	var _k := Vector3.ZERO

	func _init(f := 2.0, zeta := 0.5, r := 0.0, x0 := 0.0) -> void:
		set_params(f, zeta, r)
		reset(x0)

	func set_params(f: float, zeta: float, r: float) -> void:
		var w := TAU * maxf(f, 0.001)
		_k = Vector3(zeta / (PI * maxf(f, 0.001)), 1.0 / (w * w), r * zeta / w)

	func reset(x: float) -> void:
		y = x
		_xp = x
		yd = 0.0

	func update(dt: float, x: float) -> float:
		if dt <= 0.0:
			return y
		var xu := y + wrapf(x - y, -PI, PI)
		var xd := wrapf(x - _xp, -PI, PI) / dt
		_xp = x
		var n := maxi(1, ceili(dt / 0.0334))
		var h := dt / float(n)
		var k2 := maxf(_k.y, maxf(h * h * 0.5 + h * _k.x * 0.5, h * _k.x))
		for i in n:
			y += h * yd
			yd += h * (xu + _k.z * xd - y - _k.x * yd) / k2
		return y


class Vec3:
	extends RefCounted
	var y := Vector3.ZERO
	var yd := Vector3.ZERO
	var _xp := Vector3.ZERO
	var _k := Vector3.ZERO

	func _init(f := 2.0, zeta := 0.5, r := 0.0, x0 := Vector3.ZERO) -> void:
		set_params(f, zeta, r)
		reset(x0)

	func set_params(f: float, zeta: float, r: float) -> void:
		var w := TAU * maxf(f, 0.001)
		_k = Vector3(zeta / (PI * maxf(f, 0.001)), 1.0 / (w * w), r * zeta / w)

	func reset(x: Vector3) -> void:
		y = x
		_xp = x
		yd = Vector3.ZERO

	func update(dt: float, x: Vector3) -> Vector3:
		if dt <= 0.0:
			return y
		var xd := (x - _xp) / dt
		_xp = x
		return update_v(dt, x, xd)

	func update_v(dt: float, x: Vector3, xd: Vector3) -> Vector3:
		var n := maxi(1, ceili(dt / 0.0334))
		var h := dt / float(n)
		var k2 := maxf(_k.y, maxf(h * h * 0.5 + h * _k.x * 0.5, h * _k.x))
		for i in n:
			y += h * yd
			yd += h * (x + _k.z * xd - y - _k.x * yd) / k2
		return y


class Rot:
	extends RefCounted
	## A rotation that follows a target Quaternion. yd is an angular velocity
	## (axis * radians per second, in the same space as the quaternions).
	var y := Quaternion.IDENTITY
	var yd := Vector3.ZERO
	var _xp := Quaternion.IDENTITY
	var _k := Vector3.ZERO

	func _init(f := 2.0, zeta := 0.5, r := 0.0, x0 := Quaternion.IDENTITY) -> void:
		set_params(f, zeta, r)
		reset(x0)

	func set_params(f: float, zeta: float, r: float) -> void:
		var w := TAU * maxf(f, 0.001)
		_k = Vector3(zeta / (PI * maxf(f, 0.001)), 1.0 / (w * w), r * zeta / w)

	func reset(x: Quaternion) -> void:
		y = x.normalized()
		_xp = y
		yd = Vector3.ZERO

	func update(dt: float, x: Quaternion) -> Quaternion:
		if dt <= 0.0:
			return y
		var xn := x.normalized()
		var xd := Rot.log_map(xn * _xp.inverse()) / dt
		_xp = xn
		var n := maxi(1, ceili(dt / 0.0334))
		var h := dt / float(n)
		var k2 := maxf(_k.y, maxf(h * h * 0.5 + h * _k.x * 0.5, h * _k.x))
		for i in n:
			y = (Rot.exp_map(yd * h) * y).normalized()
			var err := Rot.log_map(xn * y.inverse())
			yd += h * (err + _k.z * xd - _k.x * yd) / k2
		return y

	## Quaternion to rotation vector (axis * angle), shortest way.
	static func log_map(q: Quaternion) -> Vector3:
		var qq := q
		if qq.w < 0.0:
			qq = -qq
		var v := Vector3(qq.x, qq.y, qq.z)
		var s := v.length()
		if s < 0.000001:
			return v * 2.0
		return v / s * (2.0 * atan2(s, qq.w))

	## Rotation vector (axis * angle) to Quaternion.
	static func exp_map(v: Vector3) -> Quaternion:
		var a := v.length()
		if a < 0.000000001:
			return Quaternion.IDENTITY
		return Quaternion(v / a, a)
