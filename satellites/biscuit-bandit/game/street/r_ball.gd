extends StreetReactor
## 5. A ball on the green: it bounces, the dog's run kicks it, it can be
## carried and dropped (and bounces when dropped).

var ball: StreetCarry
var bounces := 0
var last_vy := 0.0
var home_p := Vector3(-19.5, StreetWorld.PAV + 0.12, 13.4)

func build() -> void:
	reset_after = 90.0
	if placed:
		home_p = at + Vector3(0, 0.12, 0)
	ball = make_carry("ball", Transform3D(Basis(), home_p))

func on_taken(_it: StreetCarry) -> void:
	street.sfx.play("squeak")
	fire("ball", ball.pos(), 0.0, "laugh")

func tick(dt: float) -> void:
	since += dt
	if ball.rb and not ball.rb.freeze:
		var vy := ball.rb.linear_velocity.y
		if last_vy < -0.8 and vy > 0.3:
			bounces += 1
			street.sfx.play("bounce", -6.0)
		last_vy = vy
	if ball.state == "dropped" and ball.pos().distance_to(home_p) > 0.5:
		dirty = true

func tidy() -> void:
	if ball.state != "carried":
		ball.return_home()
	dirty = false

func snapshot() -> Dictionary:
	return {"state": ball.state, "pos": Item._v(ball.pos()), "bounces": bounces,
		"speed": snappedf(ball.rb.linear_velocity.length(), 0.01) if ball.rb else 0.0}
