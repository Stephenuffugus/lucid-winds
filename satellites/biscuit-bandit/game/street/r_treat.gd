extends StreetReactor
## 11. (town) Something to carry home in the dog's mouth: fish on a sack on the
## quay, loaves on a baker's tray by a shop door. Taking one is mischief a
## person can see ("Hey"); being caught with it gives it back (kind). The tray
## or sack and its treats are one mesh until a treat is taken. Placed only.

var kind := "fish"
var treats: Array = []

func config(k: String) -> void:
	kind = k

func build() -> void:
	reset_after = 80.0
	var base := StreetGeo.baked(func(g: StreetGeo):
		if kind == "fish":
			# a hessian sack laid flat, a tin bucket beside it
			g.box(Vector3(0.9, 0.04, 0.6), wp(Vector3(0, 0.02, 0)), Color(0.66, 0.55, 0.38), false, frame.basis)
			g.cyl(0.16, 0.3, wp(Vector3(0.65, 0.15, 0.1)), Color(0.62, 0.66, 0.7), 0.19, 10)
		else:
			# a low baker's bench with a tray on it
			for sx in [-0.42, 0.42]:
				for sz in [-0.18, 0.18]:
					g.box(Vector3(0.05, 0.3, 0.05), wp(Vector3(sx, 0.15, sz)), Color(0.45, 0.32, 0.2), false, frame.basis)
			g.box(Vector3(1.0, 0.04, 0.46), wp(Vector3(0, 0.32, 0)), Color(0.6, 0.44, 0.29), false, frame.basis)
			g.box(Vector3(0.9, 0.02, 0.4), wp(Vector3(0, 0.35, 0)), Color(0.75, 0.75, 0.78), false, frame.basis))
	base.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(base)
	var y := 0.08 if kind == "fish" else 0.42
	for k in 2:
		var lp := Vector3(-0.2 + k * 0.4, y, 0.0)
		treats.append(make_carry(kind, Transform3D(frame.basis * Basis(Vector3.UP, 0.2 * k - 0.1), wp(lp))))
	for c in treats:
		(c as StreetCarry).rb.freeze = true      # it stays on its tray until taken

func on_taken(it: StreetCarry) -> void:
	if it.times_taken == 1:
		fire(kind, it.home.origin, 8.0, "hey")

func tidy() -> void:
	for c in treats:
		if c.state != "carried":
			c.return_home()
			if c.rb:
				c.rb.freeze = true
	dirty = false
	for c in treats:
		if c.state != "home":
			dirty = true

func poke() -> void:
	for c in treats:
		if c.state == "home" and dog.carrying == null:
			dog.grab(c)
			return

func tick(dt: float) -> void:
	since += dt
	# a treat given back (a person took it home) sits on its tray again, still
	for c in treats:
		if c.state == "home" and c.rb and not c.rb.freeze:
			c.rb.global_transform = c.home
			c.rb.freeze = true

func snapshot() -> Dictionary:
	return {"kind": kind, "states": treats.map(func(c): return c.state)}
