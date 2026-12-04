extends "res://scripts/ui.gd"
## The room's controls, plus the street's HUD: five paw prints across the top
## (the wanted level) and the mischief book (top left): a page of drawn stamps,
## one for each first time. No words. B opens the book on a keyboard.

const STAMPS := ["bin", "oranges", "sheet", "sock", "pigeons", "ball", "splash", "bone", "cat", "letters", "pat", "getaway"]
const C_PRINT := Color(1.0, 0.55, 0.3)
## The town adds its own stamps (gulls, fish crates, the market stall) to the book.
var stamp_list: Array = STAMPS.duplicate()
var part_counts := {}            # the town: "Harbour 2 of 5" in the open book (part name -> [got, of])
var part_line := ""              # the town: shown under the book for a moment when a part's count goes up
var part_line_t := 0.0
var hidden := false              # the dog is out of sight (a back lane, the alley): a closed eye under the book

var prints: Array = [0.0, 0.0, 0.0, 0.0, 0.0]
var tier := 0
var stamps := {}                 # id -> true
var pop_id := ""
var pop_t := -1.0
var book_open := false
var book_rect := Rect2()
var book_pulse := 0.0
var print_flash := 0.0
var last_tier := 0
var hud_on := true

func show_stamp(id: String) -> void:
	stamps[id] = true
	pop_id = id
	pop_t = 0.0
	book_pulse = 2.5

func _layout() -> void:
	super()
	book_rect = Rect2(Vector2(14, 64) * u, Vector2(56, 56) * u)   # under the 48 px "In development" pill (top 2, bottom 50) with its 6 px touch margin 8 px clear

func _input(ev: InputEvent) -> void:
	var p := Vector2(-1, -1)
	if ev is InputEventScreenTouch and ev.pressed:
		p = ev.position
	elif ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
		p = ev.position
	elif ev is InputEventKey and ev.pressed and not ev.echo and ev.physical_keycode == KEY_B:
		book_open = not book_open
		get_viewport().set_input_as_handled()
		return
	if p.x >= 0.0:
		if book_open:
			book_open = false
			get_viewport().set_input_as_handled()
			if ev is InputEventScreenTouch:
				touch_mode = true
			return
		if book_rect.grow(6 * u).has_point(p):
			book_open = true
			get_viewport().set_input_as_handled()
			if ev is InputEventScreenTouch:
				touch_mode = true
			return
	super(ev)

func _process(dt: float) -> void:
	super(dt)
	if pop_t >= 0.0:
		pop_t += dt
		if pop_t > 1.6:
			pop_t = -1.0
	book_pulse = maxf(0.0, book_pulse - dt)
	part_line_t = maxf(0.0, part_line_t - dt)
	if tier > last_tier:
		print_flash = 1.0
	last_tier = tier
	print_flash = maxf(0.0, print_flash - dt * 1.5)

func _on_draw() -> void:
	super()
	if pop_t >= 0.0:
		_draw_pop(canvas.get_viewport_rect().size)
		_b_flush()
	if book_open:
		_draw_book(canvas.get_viewport_rect().size)
		_b_flush()
		_draw_parts(canvas.get_viewport_rect().size)
	if hidden and hud_on and not book_open:
		# a closed eye with lashes: nobody can see the dog here
		var ec := Vector2(book_rect.end.x + 30 * u, book_rect.get_center().y)
		canvas.draw_arc(ec, 13 * u, 0.25, PI - 0.25, 12, Color(0.1, 0.07, 0.05, 0.7), 6 * u)
		canvas.draw_arc(ec, 13 * u, 0.25, PI - 0.25, 12, Color(1.0, 0.9, 0.7), 3 * u)
		for k in 3:
			var a := 0.75 + k * 0.8
			canvas.draw_line(ec + Vector2(cos(a), sin(a)) * 13 * u, ec + Vector2(cos(a), sin(a)) * 19 * u, Color(1.0, 0.9, 0.7), 2.5 * u)
	if book_open:
		pass
	elif part_line_t > 0.0 and hud_on and part_line != "":
		var a := minf(1.0, part_line_t * 2.0)
		var f := ThemeDB.fallback_font
		var fs := int(16 * u)
		var p := Vector2(book_rect.position.x, book_rect.end.y + 34 * u)
		canvas.draw_string_outline(f, p, part_line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, int(5 * u), Color(0.1, 0.07, 0.05, 0.8 * a))
		canvas.draw_string(f, p, part_line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(1.0, 0.9, 0.7, a))

## The town: how much of each part of town is found, under the open book's page.
func _draw_parts(vs: Vector2) -> void:
	if part_counts.is_empty():
		return
	var f := ThemeDB.fallback_font
	var fs := int(15 * u)
	var names: Array = part_counts.keys()
	var line := ""
	var lines := []
	for k in names.size():
		var c: Array = part_counts[names[k]]
		line += ("     " if line != "" else "") + "%s %d of %d" % [names[k], c[0], c[1]]
		if k % 3 == 2:
			lines.append(line)
			line = ""
	if line != "":
		lines.append(line)
	for i in lines.size():
		var p := Vector2(vs.x * 0.5, vs.y - (lines.size() - i) * 22 * u - 6 * u)
		canvas.draw_string(f, p - Vector2(vs.x * 0.5, 0), lines[i], HORIZONTAL_ALIGNMENT_CENTER, vs.x, fs, Color(1.0, 0.92, 0.75))

## Replaces the room's goal tracker: paw prints and the book button.
func _draw_goals(vs: Vector2) -> void:
	if not hud_on:
		return
	# top right, clear of the middle of the picture (where the people's heads are), and left of any
	# button that reaches the top band (the Sit button, on a phone on its side) (WORLD lane, step 5).
	# No bar behind them (a dark strip across the top read as a debug bar and hid the bunting): each paw
	# sits on its own soft round shadow, so it reads on a pale wall and on the sky alike (TOWN lane).
	var y := 34.0 * u
	var gap := 38.0 * u
	var right := vs.x - 12.0 * u
	for id in buttons:
		var b: Dictionary = buttons[id]
		if (b["c"] as Vector2).y - float(b["r"]) < y + 30.0 * u:
			right = minf(right, (b["c"] as Vector2).x - float(b["r"]) - 10.0 * u)
	var cx := right - gap * 2.75
	for i in 5:
		var c := Vector2(cx + (i - 2) * gap, y)
		var f: float = prints[i]
		var locked := i >= 2
		var s := 1.0 + (0.25 * print_flash if i == tier - 1 else 0.0)
		_b_disc(c, 16.0 * u * s, Color(0.08, 0.06, 0.05, 0.16 if locked else 0.28), 1.0, 1.0, 14)
		if locked:
			_paw(c, 12 * u * s, Color(0.98, 0.94, 0.86, 0.22), false)
		elif f >= 1.0:
			_paw(c, 12 * u * s, C_PRINT, true)
		else:
			_paw(c, 12 * u * s, Color(0.98, 0.94, 0.86, 0.6), false)
			if f > 0.0:
				_paw(c, 12 * u * f, Color(C_PRINT, 0.85), true)
	# the book
	var r := book_rect
	var pulse := 0.5 + 0.5 * sin(t * 8.0) if book_pulse > 0.0 else 0.0
	_b_rect(r, Color(0.1, 0.07, 0.05, 0.55 + 0.2 * pulse))
	_b_frame(r, 2.0 * u, Color(1.0, 0.8, 0.45, 0.8 + 0.2 * pulse))
	var bc := r.get_center()
	var bw := 18.0 * u
	var bh := 24.0 * u
	_b_rect(Rect2(bc.x - bw, bc.y - bh * 0.5, bw * 2.0, bh), Color(0.86, 0.36, 0.26))
	_b_rect(Rect2(bc.x - bw + 3 * u, bc.y - bh * 0.5 + 3 * u, bw - 4 * u, bh - 6 * u), Color(0.98, 0.94, 0.86))
	_b_rect(Rect2(bc.x + 1 * u, bc.y - bh * 0.5 + 3 * u, bw - 4 * u, bh - 6 * u), Color(0.98, 0.94, 0.86))
	# how full the book is: small dots under it
	var n := stamps.size()
	for i in stamp_list.size():
		var dp := Vector2(r.position.x + 6 * u + (i % 12) * 4.0 * u, r.end.y + 6 * u + (i / 12) * 4.0 * u)
		_b_disc(dp, 1.6 * u, C_PRINT if i < n else Color(0.98, 0.94, 0.86, 0.35), 1.0, 1.0, 6)
	_b_flush()

func _paw(c: Vector2, s: float, col: Color, filled: bool) -> void:
	var pad := PackedVector2Array()
	for i in 20:
		var a := TAU * i / 20.0
		pad.append(c + Vector2(cos(a) * 0.62, sin(a) * 0.5 + 0.28) * s)
	if filled:
		_b_disc(c + Vector2(0, 0.28) * s, s, col, 0.62, 0.5, 18)
	else:
		_b_ring(c + Vector2(0, 0.28) * s, s, 2.0 * u, col, 0.62, 0.5, 18)
	for tp in [Vector2(-0.62, -0.32), Vector2(-0.22, -0.66), Vector2(0.22, -0.66), Vector2(0.62, -0.32)]:
		if filled:
			_b_disc(c + tp * s, 0.24 * s, col, 1.0, 1.0, 10)
		else:
			_b_ring(c + tp * s, 0.24 * s, 1.6 * u, col, 1.0, 1.0, 10)

func _draw_pop(vs: Vector2) -> void:
	# the new stamp: in big, then into the book
	var k := pop_t / 1.6
	var c := Vector2(book_rect.end.x + 58 * u, book_rect.get_center().y + 34 * u)
	var sz := 44.0 * u
	var a := 1.0
	if k < 0.15:
		sz *= 0.6 + k / 0.15 * 0.6
	elif k > 0.65:
		var m := (k - 0.65) / 0.35
		c = c.lerp(book_rect.get_center(), m * m)
		sz *= lerpf(1.2, 0.4, m)
		a = 1.0 - m * 0.5
	else:
		sz *= 1.2
	_b_disc(c, sz * 1.15, Color(0.12, 0.09, 0.07, 0.75 * a), 1.0, 1.0, 28)
	_b_ring(c, sz * 1.15, 3.0 * u, Color(1.0, 0.8, 0.45, a), 1.0, 1.0, 28)
	icon(pop_id, c, sz, Color(1.0, 0.9, 0.7, a))

func _draw_book(vs: Vector2) -> void:
	_b_rect(Rect2(Vector2.ZERO, vs), Color(0.05, 0.04, 0.03, 0.6))
	var cols := 4 if stamp_list.size() <= 12 else 5
	var rows := int(ceil(stamp_list.size() / float(cols)))
	var below := 0.0 if part_counts.is_empty() else 56.0 * u     # the town's part counts go under the page
	var cell := minf((vs.x - 80 * u) / cols, (vs.y - 90 * u - below) / rows)
	cell = minf(cell, 120 * u)
	var w := cell * cols
	var h := cell * rows
	var o := Vector2((vs.x - w) * 0.5, (vs.y - h - below) * 0.5 + 6 * u)
	_b_rect(Rect2(o - Vector2(18, 18) * u, Vector2(w, h) + Vector2(36, 36) * u), Color(0.95, 0.9, 0.8))
	_b_frame(Rect2(o - Vector2(18, 18) * u, Vector2(w, h) + Vector2(36, 36) * u), 4.0 * u, Color(0.55, 0.3, 0.2))
	_b_line(Vector2(vs.x * 0.5, o.y - 12 * u), Vector2(vs.x * 0.5, o.y + h + 12 * u), 2.0 * u, Color(0.75, 0.62, 0.5))
	for i in stamp_list.size():
		var id: String = stamp_list[i]
		var c := o + Vector2((i % cols + 0.5) * cell, (i / cols + 0.5) * cell)
		var got := stamps.has(id)
		var rr := cell * 0.36
		if got:
			_b_disc(c, rr * 1.1, Color(0.86, 0.36, 0.26), 1.0, 1.0, 24)
			icon(id, c, rr * 0.8, Color(0.99, 0.95, 0.88))
		else:
			_b_ring(c, rr * 1.1, 2.0 * u, Color(0.55, 0.45, 0.38, 0.55), 1.0, 1.0, 24)
			icon(id, c, rr * 0.8, Color(0.55, 0.45, 0.38, 0.3))

## The drawn stamps. s is the radius they fit in.
func icon(id: String, c: Vector2, s: float, col: Color) -> void:
	var w := maxf(2.0, s * 0.12)
	match id:
		"bin":
			# a bin on its side, lid open, bits spilling
			var pts := PackedVector2Array([c + Vector2(-0.8, 0.1) * s, c + Vector2(0.3, 0.1) * s, c + Vector2(0.35, 0.65) * s, c + Vector2(-0.8, 0.65) * s])
			_b_poly(pts, col)
			_b_line(c + Vector2(0.35, 0.05) * s, c + Vector2(0.55, -0.55) * s, w, col)
			_b_disc(c + Vector2(0.7, 0.45) * s, 0.12 * s, col)
			_b_rect(Rect2(c + Vector2(0.55, 0.0) * s, Vector2(0.2, 0.2) * s), col)
		"oranges":
			for o in [Vector2(-0.45, 0.35), Vector2(0.1, 0.45), Vector2(0.6, 0.25), Vector2(-0.1, -0.15)]:
				_b_disc(c + o * s, 0.27 * s, col)
			_b_line(c + Vector2(-0.1, -0.4) * s, c + Vector2(0.05, -0.55) * s, w, col)
		"sheet":
			# a ghost: round top, wavy hem, two eyes
			var g := PackedVector2Array()
			for i in 13:
				var a := PI + PI * i / 12.0
				g.append(c + Vector2(cos(a) * 0.6, sin(a) * 0.6 - 0.1) * s)
			for i in 7:
				var x := 0.6 - i * 0.2
				g.append(c + Vector2(x, 0.75 if i % 2 == 0 else 0.55) * s)
			_b_poly(g, col)
			for ex in [-0.22, 0.22]:
				_b_disc(c + Vector2(ex, -0.15) * s, 0.1 * s, Color(0.2, 0.12, 0.1, col.a))
		"sock":
			var p := PackedVector2Array([c + Vector2(-0.25, -0.75) * s, c + Vector2(0.15, -0.75) * s, c + Vector2(0.15, 0.25) * s,
				c + Vector2(0.65, 0.35) * s, c + Vector2(0.65, 0.7) * s, c + Vector2(-0.25, 0.7) * s])
			_b_poly(p, col)
		"pigeons":
			for o in [Vector2(-0.4, 0.2), Vector2(0.3, -0.25), Vector2(0.45, 0.45)]:
				var q: Vector2 = c + o * s
				_b_line(q + Vector2(-0.3, -0.15) * s, q, w, col)
				_b_line(q, q + Vector2(0.3, -0.15) * s, w, col)
		"ball":
			_b_disc(c, 0.6 * s, col)
			_b_line(c + Vector2(-0.2, -0.45) * s, c + Vector2(-0.1, 0.45) * s, w, Color(0.86, 0.36, 0.26, col.a))
		"splash":
			for o in [Vector2(-0.45, 0.0), Vector2(0.0, -0.4), Vector2(0.45, 0.0)]:
				var q: Vector2 = c + o * s
				var d := PackedVector2Array([q + Vector2(0, -0.3) * s, q + Vector2(0.17, 0.05) * s, q + Vector2(0, 0.2) * s, q + Vector2(-0.17, 0.05) * s])
				_b_poly(d, col)
			_b_line(c + Vector2(-0.8, 0.55) * s, c + Vector2(0.8, 0.55) * s, w, col)
		"bone":
			_b_line(c + Vector2(-0.5, 0.3) * s, c + Vector2(0.5, -0.3) * s, 0.24 * s, col)
			for o in [Vector2(-0.62, 0.15), Vector2(-0.45, 0.48), Vector2(0.62, -0.15), Vector2(0.45, -0.48)]:
				_b_disc(c + o * s, 0.17 * s, col)
		"cat":
			_b_disc(c + Vector2(0, 0.1) * s, 0.5 * s, col)
			for sx in [-1.0, 1.0]:
				_b_poly(PackedVector2Array([c + Vector2(sx * 0.45, -0.1) * s, c + Vector2(sx * 0.15, -0.3) * s, c + Vector2(sx * 0.5, -0.75) * s]), col)
			for ex in [-0.2, 0.2]:
				_b_disc(c + Vector2(ex, 0.05) * s, 0.08 * s, Color(0.2, 0.12, 0.1, col.a))
		"letters":
			for o in [Vector2(-0.15, -0.15), Vector2(0.15, 0.2)]:
				var r := Rect2(c + (o + Vector2(-0.5, -0.32)) * s, Vector2(1.0, 0.64) * s)
				_b_rect(r, col)
				_b_line(r.position, r.get_center(), w * 0.7, Color(0.86, 0.36, 0.26, col.a))
				_b_line(r.get_center(), Vector2(r.end.x, r.position.y), w * 0.7, Color(0.86, 0.36, 0.26, col.a))
		"pat":
			var hpts := PackedVector2Array()
			for i in 24:
				var a := TAU * i / 24.0
				var x := 16.0 * pow(sin(a), 3)
				var y := -(13.0 * cos(a) - 5.0 * cos(2 * a) - 2.0 * cos(3 * a) - cos(4 * a))
				hpts.append(c + Vector2(x, y) / 17.0 * s * 0.85)
			_b_poly(hpts, col)
		"gulls":
			# two big gulls, wings wide
			for o in [Vector2(-0.3, 0.15), Vector2(0.35, -0.3)]:
				var q: Vector2 = c + o * s
				_b_line(q + Vector2(-0.5, -0.05) * s, q + Vector2(-0.2, -0.2) * s, w, col)
				_b_line(q + Vector2(-0.2, -0.2) * s, q, w, col)
				_b_line(q, q + Vector2(0.2, -0.2) * s, w, col)
				_b_line(q + Vector2(0.2, -0.2) * s, q + Vector2(0.5, -0.05) * s, w, col)
		"crates":
			# a tumbling stack: two boxes down, one in the air
			_b_rect(Rect2(c + Vector2(-0.8, 0.25) * s, Vector2(0.7, 0.45) * s), col)
			_b_rect(Rect2(c + Vector2(0.05, 0.25) * s, Vector2(0.7, 0.45) * s), col)
			var tp := PackedVector2Array([c + Vector2(-0.2, -0.75) * s, c + Vector2(0.45, -0.5) * s, c + Vector2(0.3, -0.1) * s, c + Vector2(-0.35, -0.35) * s])
			_b_poly(tp, col)
		"stall":
			# a striped awning on two poles
			for i in 4:
				var x0 := -0.8 + i * 0.4
				_b_rect(Rect2(c + Vector2(x0, -0.6) * s, Vector2(0.4, 0.35) * s), col if i % 2 == 0 else Color(col, col.a * 0.45))
			_b_line(c + Vector2(-0.7, -0.25) * s, c + Vector2(-0.7, 0.7) * s, w, col)
			_b_line(c + Vector2(0.7, -0.25) * s, c + Vector2(0.7, 0.7) * s, w, col)
			_b_rect(Rect2(c + Vector2(-0.6, 0.15) * s, Vector2(1.2, 0.25) * s), col)
		"fish":
			var fp := PackedVector2Array()
			for i in 16:
				var a := TAU * i / 16.0
				fp.append(c + Vector2(cos(a) * 0.55 - 0.15, sin(a) * 0.28) * s)
			_b_poly(fp, col)
			_b_poly(PackedVector2Array([c + Vector2(0.35, 0) * s, c + Vector2(0.8, -0.35) * s, c + Vector2(0.8, 0.35) * s]), col)
			_b_disc(c + Vector2(-0.45, -0.05) * s, 0.07 * s, Color(0.2, 0.12, 0.1, col.a))
		"loaf":
			var lp := PackedVector2Array()
			for i in 13:
				var a := PI + PI * i / 12.0
				lp.append(c + Vector2(cos(a) * 0.75, sin(a) * 0.55 + 0.3) * s)
			_b_poly(lp, col)
			for k in 3:
				_b_line(c + Vector2(-0.4 + k * 0.4, -0.05) * s, c + Vector2(-0.25 + k * 0.4, -0.2) * s, w, Color(0.86, 0.36, 0.26, col.a))
		"getaway":
			_paw(c + Vector2(0.2, 0) * s, 0.5 * s, col, true)
			for i in 3:
				var yy := -0.35 + i * 0.35
				_b_line(c + Vector2(-0.85, yy) * s, c + Vector2(-0.45, yy) * s, w, col)


# ---------------------------------------------------------------- one-call drawing
# Every HUD shape goes into one triangle list, sent as ONE canvas command
# (drawn one by one, the prints and the book cost 41 draw calls).
var _bp := PackedVector2Array()
var _bc := PackedColorArray()
var _bi := PackedInt32Array()

func _b_tri(a: Vector2, b: Vector2, c: Vector2, col: Color) -> void:
	var n := _bp.size()
	_bp.append_array([a, b, c])
	_bc.append_array([col, col, col])
	_bi.append_array([n, n + 1, n + 2])

func _b_poly(pts: PackedVector2Array, col: Color) -> void:
	var tri := Geometry2D.triangulate_polygon(pts)
	if tri.is_empty():
		return
	var n := _bp.size()
	_bp.append_array(pts)
	for i in pts.size():
		_bc.append(col)
	for k in tri:
		_bi.append(n + k)

func _b_disc(c: Vector2, r: float, col: Color, sx := 1.0, sy := 1.0, seg := 16) -> void:
	var n := _bp.size()
	_bp.append(c)
	_bc.append(col)
	for i in seg:
		var a := TAU * i / seg
		_bp.append(c + Vector2(cos(a) * r * sx, sin(a) * r * sy))
		_bc.append(col)
	for i in seg:
		_bi.append_array([n, n + 1 + i, n + 1 + (i + 1) % seg])

func _b_ring(c: Vector2, r: float, w: float, col: Color, sx := 1.0, sy := 1.0, seg := 16) -> void:
	var n := _bp.size()
	for i in seg:
		var a := TAU * i / seg
		var d := Vector2(cos(a) * sx, sin(a) * sy)
		_bp.append(c + d * (r + w * 0.5))
		_bp.append(c + d * (r - w * 0.5))
		_bc.append_array([col, col])
	for i in seg:
		var a0 := n + i * 2
		var b0 := n + ((i + 1) % seg) * 2
		_bi.append_array([a0, b0, a0 + 1, a0 + 1, b0, b0 + 1])

func _b_line(a: Vector2, b: Vector2, w: float, col: Color) -> void:
	var d := (b - a)
	if d.length() < 0.001:
		return
	var nrm := Vector2(-d.y, d.x).normalized() * w * 0.5
	var n := _bp.size()
	_bp.append_array([a + nrm, b + nrm, b - nrm, a - nrm])
	_bc.append_array([col, col, col, col])
	_bi.append_array([n, n + 1, n + 2, n, n + 2, n + 3])

func _b_rect(r: Rect2, col: Color) -> void:
	var n := _bp.size()
	_bp.append_array([r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)])
	_bc.append_array([col, col, col, col])
	_bi.append_array([n, n + 1, n + 2, n, n + 2, n + 3])

func _b_frame(r: Rect2, w: float, col: Color) -> void:
	_b_rect(Rect2(r.position, Vector2(r.size.x, w)), col)
	_b_rect(Rect2(Vector2(r.position.x, r.end.y - w), Vector2(r.size.x, w)), col)
	_b_rect(Rect2(r.position, Vector2(w, r.size.y)), col)
	_b_rect(Rect2(Vector2(r.end.x - w, r.position.y), Vector2(w, r.size.y)), col)

func _b_flush() -> void:
	if not _bi.is_empty():
		RenderingServer.canvas_item_add_triangle_array(canvas.get_canvas_item(), _bi, _bp, _bc)
	_bp = PackedVector2Array()
	_bc = PackedColorArray()
	_bi = PackedInt32Array()

func snapshot() -> Dictionary:
	var d := super()
	d["prints"] = prints.map(func(f): return snappedf(f, 0.01))
	d["stamps"] = stamps.keys()
	d["book_open"] = book_open
	d["book"] = [book_rect.position.x, book_rect.position.y, book_rect.size.x, book_rect.size.y]
	return d
