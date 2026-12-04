class_name TownFine
extends RefCounted
## INTRICATE, ONE BLOCK (evening step 5): the homes block where play starts,
## finished at the dog's eye height, as a sample of the detail the first
## neighbourhood will be made of. Built only in that block, only when WHOLE,
## as more small jobs after its shapes (each well under a millisecond).
## Every front: a painted door in a white frame with a stone step, a brass
## number (two lines of a seven-segment figure), a letterbox and a knob; a boot
## scraper and milk bottles on the step; white glazing bars, a stone sill and a
## window box of flowers under the front window, another under one upstairs
## window; a gutter and a drainpipe with its shoe; an air brick and a pot by the
## door. Every back: a back door with its step, a small window with a plant on
## the sill, a pot or a watering can. The four ends of the terraces: a water
## butt, a gas meter box, an outside tap and a hose reel, a bicycle or a stack of
## pots. The front gardens: a gnome, a tricycle, clumps of flowers by the wall.
## Animals (TownCritters) so one is always in sight: a cat asleep on a sill, a
## cat at an upstairs window that watches the dog, next door's old dog asleep on
## a step that thumps its tail when she passes, a tortoise crossing a front
## garden, two pigeons on a ridge, a rabbit in a hutch in a back garden.

const C_STONE := Color(0.7, 0.68, 0.64)
const C_FRAME := Color(0.92, 0.91, 0.87)
const C_BRASS := Color(0.85, 0.66, 0.24)
const C_IRON := Color(0.13, 0.13, 0.14)
const C_MILK := Color(0.97, 0.97, 0.96)
const CAPS := [Color(0.8, 0.8, 0.82), Color(0.9, 0.72, 0.2), Color(0.85, 0.2, 0.2)]
const FLOWERS := [Color(0.92, 0.22, 0.32), Color(0.98, 0.76, 0.18), Color(0.95, 0.5, 0.75), Color(0.58, 0.34, 0.85), Color(0.98, 0.98, 0.94)]
const BOXES := [Color(0.2, 0.42, 0.3), Color(0.25, 0.35, 0.6), Color(0.9, 0.9, 0.86), Color(0.55, 0.3, 0.22)]
const C_LEAF := Color(0.22, 0.47, 0.2)
const C_PIPE := Color(0.17, 0.19, 0.21)
const C_POT := Color(0.72, 0.38, 0.24)
const C_BUTT := Color(0.18, 0.36, 0.22)
## seven-segment figures: a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle
const SEG := ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"]

static func pieces(g: TownGeo, rng: RandomNumberGenerator) -> Array:
	var out := []
	var seeds := []
	for k in 16:
		seeds.append(rng.randi())
	for face in [-1.0, 1.0]:
		for k in 6:
			var xm := -20.0 + k * 8.0
			var num: int = (k * 2 + 1) if face < 0 else (12 - k * 2)
			var sd: int = seeds[k + (6 if face > 0 else 0)]
			out.append(func(): _front(g, xm, face, num, sd))
			out.append(func(): _back(g, xm, face, sd))
	out.append(func(): _ends(g, seeds[12]))
	out.append(func(): _gardens(g, seeds[13]))
	return out

## A box that the dog does not bump (the small things are drawn, not solid).
static func _b(g: TownGeo, size: Vector3, pos: Vector3, col: Color, rot := Basis()) -> void:
	g.box(size, pos, col, false, rot, "fine")

## A flat quad on the plane z = zf (two triangles): numbers, posters.
static func _q(g: TownGeo, cx: float, cy: float, w: float, h: float, zf: float, col: Color) -> void:
	var a := Vector3(cx - w * 0.5, cy - h * 0.5, zf)
	var b := Vector3(cx + w * 0.5, cy - h * 0.5, zf)
	var c := Vector3(cx + w * 0.5, cy + h * 0.5, zf)
	var d := Vector3(cx - w * 0.5, cy + h * 0.5, zf)
	g.tri(a, b, c, col, "fine")
	g.tri(a, c, d, col, "fine")

## One figure of a house number on the plane z = zf (facing `face`), centre x, y, height h.
static func _digit(g: TownGeo, d: int, x: float, y: float, zf: float, face: float, h: float, col: Color) -> void:
	var w := h * 0.55
	var t := h * 0.12
	var segs: String = SEG[d]
	var hw := w * 0.5
	var hh := h * 0.5
	for c in segs:
		match c:
			"a": _q(g, x, y + hh, w, t, zf, col)
			"g": _q(g, x, y, w, t, zf, col)
			"d": _q(g, x, y - hh, w, t, zf, col)
			"b": _q(g, x + hw, y + hh * 0.5, t, hh, zf, col)
			"c": _q(g, x + hw, y - hh * 0.5, t, hh, zf, col)
			"f": _q(g, x - hw, y + hh * 0.5, t, hh, zf, col)
			"e": _q(g, x - hw, y - hh * 0.5, t, hh, zf, col)

static func _window_box(g: TownGeo, x: float, y: float, zf: float, face: float, w: float, rng: RandomNumberGenerator) -> void:
	_b(g, Vector3(w + 0.2, 0.07, 0.22), Vector3(x, y + 0.1, zf + face * 0.11), C_STONE)
	var bc: Color = BOXES[rng.randi() % BOXES.size()]
	_b(g, Vector3(w, 0.22, 0.24), Vector3(x, y - 0.06, zf + face * 0.2), bc)
	var fa: Color = FLOWERS[rng.randi() % FLOWERS.size()]
	var fb: Color = FLOWERS[rng.randi() % FLOWERS.size()]
	_b(g, Vector3(w - 0.1, 0.16, 0.2), Vector3(x, y + 0.11, zf + face * 0.2), C_LEAF)
	for k in 3:
		var fx := x - w * 0.33 + k * w * 0.33
		_b(g, Vector3(0.16, 0.12, 0.14), Vector3(fx, y + 0.22, zf + face * (0.18 + 0.05 * (k % 2))), fa if k % 2 == 0 else fb)
	# a trail of green over the front
	_b(g, Vector3(w * 0.7, 0.18, 0.03), Vector3(x - w * 0.1, y - 0.24, zf + face * 0.33), C_LEAF.darkened(0.1))

static func _front(g: TownGeo, xm: float, face: float, num: int, sd: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = sd
	var zf := face * 12.5
	var h := 6.4
	var xd := xm - 8.0 * 0.22                 # the door (TownKinds._house)
	var xw := xm + 8.0 * 0.18                 # the front window
	# the door's frame, its step, the number, the letterbox, the knob
	_b(g, Vector3(0.12, 2.28, 0.1), Vector3(xd - 0.61, 1.14, zf + face * 0.06), C_FRAME)
	_b(g, Vector3(0.12, 2.28, 0.1), Vector3(xd + 0.61, 1.14, zf + face * 0.06), C_FRAME)
	_b(g, Vector3(1.4, 0.16, 0.14), Vector3(xd, 2.22, zf + face * 0.07), C_FRAME)
	_b(g, Vector3(0.95, 0.3, 0.06), Vector3(xd, 2.5, zf + face * 0.05), TownKinds.C_GLASS.lightened(0.15))
	_b(g, Vector3(1.5, 0.15, 0.5), Vector3(xd, 0.1, zf + face * 0.25), C_STONE)
	var zp := zf + face * 0.115
	_b(g, Vector3(0.36, 0.24, 0.02), Vector3(xd, 1.62, zp - face * 0.01), C_BRASS)
	var tens := num / 10
	var ones := num % 10
	if tens > 0:
		_digit(g, tens, xd - 0.07, 1.62, zp, face, 0.15, C_IRON)
		_digit(g, ones, xd + 0.07, 1.62, zp, face, 0.15, C_IRON)
	else:
		_digit(g, ones, xd, 1.62, zp, face, 0.15, C_IRON)
	_b(g, Vector3(0.32, 0.07, 0.03), Vector3(xd, 1.0, zp), C_BRASS)
	_b(g, Vector3(0.07, 0.07, 0.06), Vector3(xd + 0.38, 1.05, zp + face * 0.02), C_BRASS)
	# on the step: milk (one or two), a boot scraper beside it, a pot on the other side
	var nm := 1 + rng.randi() % 2
	for k in nm:
		var mx := xd - 0.45 + k * 0.14
		_b(g, Vector3(0.1, 0.2, 0.1), Vector3(mx, 0.28, zf + face * 0.32), C_MILK)
		_b(g, Vector3(0.07, 0.04, 0.07), Vector3(mx, 0.4, zf + face * 0.32), CAPS[rng.randi() % CAPS.size()])
	var sx := xd + 0.98
	_b(g, Vector3(0.03, 0.26, 0.03), Vector3(sx - 0.14, 0.13, zf + face * 0.3), C_IRON)
	_b(g, Vector3(0.03, 0.26, 0.03), Vector3(sx + 0.14, 0.13, zf + face * 0.3), C_IRON)
	_b(g, Vector3(0.32, 0.03, 0.04), Vector3(sx, 0.16, zf + face * 0.3), C_IRON)
	if rng.randf() < 0.6:
		g.cyl(0.16, 0.26, Vector3(xd - 0.95, 0.13, zf + face * 0.3), C_POT, 0.19, 6, "fine")
		g.sphere(0.22, Vector3(xd - 0.95, 0.4, zf + face * 0.3), C_LEAF.lightened(0.1 * (rng.randi() % 2)), Vector3(1, 0.9, 1), 5, 2, "fine")
	# the front window: glazing bars, a sill and a window box; one upstairs window gets a box too
	_b(g, Vector3(0.05, 1.2, 0.04), Vector3(xw, 1.5, zf + face * 0.09), C_FRAME)
	_b(g, Vector3(1.4, 0.05, 0.04), Vector3(xw, 1.65, zf + face * 0.09), C_FRAME)
	_window_box(g, xw, 0.84, zf, face, 1.4, rng)
	if num % 2 == (1 if face < 0 else 0) and (num / 2) % 2 == 0:
		var ux := xm + 8.0 * (-0.24 if rng.randf() < 0.5 else 0.2)
		_window_box(g, ux, h - 2.84, zf, face, 1.2, rng)
	for wx in [-0.24, 0.2]:
		_b(g, Vector3(0.05, 1.2, 0.04), Vector3(xm + 8.0 * wx, h - 2.2, zf + face * 0.09), C_FRAME)
	# the gutter under the eaves and the drainpipe down the party wall, its shoe; an air brick
	_b(g, Vector3(8.0, 0.12, 0.16), Vector3(xm, h - 0.06, zf + face * 0.2), C_PIPE)
	var px := xm + 3.82
	_b(g, Vector3(0.1, h - 0.2, 0.1), Vector3(px, (h - 0.2) * 0.5, zf + face * 0.17), C_PIPE)
	_b(g, Vector3(0.16, 0.1, 0.26), Vector3(px, 0.1, zf + face * 0.24), C_PIPE)
	_b(g, Vector3(0.24, 0.24, 0.02), Vector3(px, 0.06, zf + face * 0.4), C_IRON, Basis(Vector3.RIGHT, PI * 0.5))
	_b(g, Vector3(0.22, 0.07, 0.02), Vector3(xw + 0.3, 0.26, zf + face * 0.06), C_IRON.lightened(0.2))

static func _back(g: TownGeo, xm: float, face: float, sd: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = sd + 77
	var zb := face * 4.5                       # the back wall; out is toward the gardens (-face)
	var o := -face
	var xd := xm + 1.6
	_b(g, Vector3(1.0, 2.0, 0.08), Vector3(xd, 1.0, zb + o * 0.04), TownKinds.DOORS[rng.randi() % 4].darkened(0.1))
	_b(g, Vector3(1.3, 0.14, 0.45), Vector3(xd, 0.09, zb + o * 0.24), C_STONE)
	_b(g, Vector3(0.8, 0.8, 0.06), Vector3(xm - 1.4, 1.5, zb + o * 0.04), TownKinds.C_GLASS)
	_b(g, Vector3(1.0, 0.07, 0.2), Vector3(xm - 1.4, 1.07, zb + o * 0.1), C_STONE)
	_b(g, Vector3(0.16, 0.14, 0.16), Vector3(xm - 1.25, 1.18, zb + o * 0.1), C_POT)
	_b(g, Vector3(0.2, 0.14, 0.18), Vector3(xm - 1.25, 1.32, zb + o * 0.1), FLOWERS[rng.randi() % FLOWERS.size()])
	_b(g, Vector3(0.1, 5.8, 0.1), Vector3(xm - 3.82, 2.9, zb + o * 0.12), C_PIPE)
	if rng.randf() < 0.5:
		g.cyl(0.16, 0.26, Vector3(xd + 0.9, 0.13, zb + o * 0.35), C_POT, 0.19, 6, "fine")
		g.sphere(0.22, Vector3(xd + 0.9, 0.4, zb + o * 0.35), C_LEAF, Vector3.ONE, 5, 2, "fine")
	else:
		# a watering can
		g.cyl(0.13, 0.24, Vector3(xd + 0.9, 0.12, zb + o * 0.4), Color(0.25, 0.5, 0.55), -1.0, 6, "fine")
		_b(g, Vector3(0.04, 0.04, 0.32), Vector3(xd + 1.05, 0.2, zb + o * 0.4), Color(0.25, 0.5, 0.55), Basis(Vector3.UP, 1.2) * Basis(Vector3.RIGHT, 0.5))

## The four ends of the two terraces (x = -24 and +24, each house 8 m deep).
static func _ends(g: TownGeo, sd: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = sd
	for face in [-1.0, 1.0]:
		for sx in [-1.0, 1.0]:
			var xw: float = sx * 24.04              # the end wall's plane
			var o: float = sx                       # out from the wall
			var zc: float = face * 8.5
			# a water butt by the back corner, a gas meter box, an outside tap and a hose reel
			g.cyl(0.36, 0.9, Vector3(xw + o * 0.45, 0.45, zc - face * 2.9), C_BUTT, 0.38, 7, "fine")
			_b(g, Vector3(0.06, 0.5, 0.4), Vector3(xw + o * 0.03, 0.85, zc + face * 1.5), Color(0.86, 0.84, 0.74))
			_b(g, Vector3(0.08, 0.06, 0.06), Vector3(xw + o * 0.06, 0.62, zc - face * 0.8), C_BRASS)
			g.cyl(0.24, 0.1, Vector3(xw + o * 0.1, 0.45, zc - face * 0.8), Color(0.2, 0.55, 0.3), -1.0, 7, "fine", Basis(Vector3.FORWARD, PI * 0.5))
			if rng.randf() < 0.5:
				# a bicycle leant against the wall
				var bz: float = zc + face * 0.2
				for wz in [-0.55, 0.55]:
					g.cyl(0.33, 0.04, Vector3(xw + o * 0.2, 0.36, bz + wz), C_IRON, -1.0, 8, "fine", Basis(Vector3.FORWARD, PI * 0.5))
				_b(g, Vector3(0.04, 0.04, 1.0), Vector3(xw + o * 0.2, 0.6, bz), Color(0.75, 0.15, 0.15))
				_b(g, Vector3(0.04, 0.5, 0.04), Vector3(xw + o * 0.2, 0.6, bz - 0.35), Color(0.75, 0.15, 0.15), Basis(Vector3.RIGHT, 0.3))
				_b(g, Vector3(0.06, 0.04, 0.22), Vector3(xw + o * 0.2, 0.86, bz - 0.4), C_IRON)
			else:
				# a stack of flower pots
				for k in 4:
					g.cyl(0.15 - k * 0.01, 0.2, Vector3(xw + o * 0.3, 0.1 + k * 0.12, zc + face * 0.4), C_POT, 0.17 - k * 0.01, 6, "fine")

## The front gardens: a gnome, a tricycle, clumps of flowers along the low wall.
static func _gardens(g: TownGeo, sd: int) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = sd
	for face in [-1.0, 1.0]:
		for k in 6:
			var xm := -20.0 + k * 8.0
			var zg: float = face * 14.9
			var cx := xm + rng.randf_range(0.6, 3.2) * (1.0 if rng.randf() < 0.5 else -0.4)
			g.sphere(0.28, Vector3(cx, 0.22, zg), C_LEAF, Vector3(1.3, 0.8, 0.9), 5, 2, "fine")
			_b(g, Vector3(0.16, 0.14, 0.14), Vector3(cx + 0.12, 0.42, zg - face * 0.05), FLOWERS[rng.randi() % FLOWERS.size()])
			_b(g, Vector3(0.16, 0.14, 0.14), Vector3(cx - 0.14, 0.4, zg + face * 0.05), FLOWERS[rng.randi() % FLOWERS.size()])
	# a gnome in the third garden on the north side, a tricycle in the fifth on the south
	var gp := Vector3(-20.0 + 2 * 8.0 + 1.6, 0.05, -13.9)
	g.cyl(0.12, 0.26, gp + Vector3(0, 0.13, 0), Color(0.25, 0.4, 0.75), 0.1, 6, "fine")
	g.sphere(0.1, gp + Vector3(0, 0.33, 0), Color(0.95, 0.8, 0.7), Vector3.ONE, 5, 3, "fine")
	g.cyl(0.11, 0.24, gp + Vector3(0, 0.5, 0), Color(0.85, 0.15, 0.15), 0.0, 6, "fine")
	g.sphere(0.09, gp + Vector3(0, 0.27, -0.06), C_FRAME, Vector3(1, 1.1, 0.8), 5, 2, "fine")
	var tp := Vector3(-20.0 + 4 * 8.0 + 1.0, 0.05, 13.8)
	for wx in [-0.25, 0.25]:
		g.cyl(0.12, 0.04, tp + Vector3(wx, 0.12, -0.2), C_IRON, -1.0, 7, "fine", Basis(Vector3.FORWARD, PI * 0.5))
	g.cyl(0.2, 0.05, tp + Vector3(0, 0.2, 0.3), Color(0.9, 0.75, 0.15), -1.0, 8, "fine", Basis(Vector3.FORWARD, PI * 0.5))
	_b(g, Vector3(0.06, 0.06, 0.6), tp + Vector3(0, 0.32, 0.05), Color(0.2, 0.45, 0.85))
	_b(g, Vector3(0.22, 0.05, 0.14), tp + Vector3(0, 0.42, -0.05), C_IRON)
