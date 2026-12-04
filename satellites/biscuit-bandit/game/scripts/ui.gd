extends CanvasLayer
## Touch controls (the Simple Controls preset: a stick under the left thumb,
## big buttons under the right) and the small HUD: the goal tracker, the stick
## hint for the first seconds, the turn prompt, the keyboard line, the end card.
## Everything is drawn in code. Sizes are in CSS pixels times the page's pixel
## ratio, so a button is the same size on every phone. Touch targets >= 48 px.

signal pressed(id: String)
signal orbit(dx: float, dy: float)

const C_INK := Color(0.98, 0.94, 0.86)
const C_FACE := Color(0.12, 0.09, 0.07, 0.5)
const C_RING := Color(0.98, 0.94, 0.86, 0.75)
const C_HOT := Color(1.0, 0.8, 0.4)

var canvas: Control
var u := 1.0                       # CSS px -> canvas px
var touch_mode := false
var stick_idx := -1
var stick_origin := Vector2.ZERO
var stick_pos := Vector2.ZERO
var stick_home := Vector2.ZERO
var stick_r := 64.0
var move_vec := Vector2.ZERO       # x right, y down (down = toward the camera)
var stick_used := false
var cam_idx := -1
var cam_last := Vector2.ZERO
var held := {}                     # button id -> touch index
var run_on := false
var buttons := {}                  # id -> {c: Vector2, r: float}
var font: Font
var t := 0.0
var keys_seen := false
var key_line_t := 0.0

# game state the HUD shows (set by main)
var carrying := false
var can_turn := false
var turn_prompt := false
var goals := {"loaf": false, "sausages": false, "platter": 0}
var won := false
var restart_rect := Rect2()

func _ready() -> void:
	layer = 5
	canvas = Control.new()
	canvas.set_anchors_preset(Control.PRESET_FULL_RECT)
	canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(canvas)
	canvas.draw.connect(_on_draw)
	font = ThemeDB.fallback_font
	touch_mode = DisplayServer.is_touchscreen_available()
	get_viewport().size_changed.connect(_layout)
	_layout()

func _layout() -> void:
	u = maxf(1.0, DisplayServer.screen_get_scale())
	var vs := canvas.get_viewport_rect().size
	var w := vs.x / u
	var h := vs.y / u
	var portrait := h > w
	var B := {}
	if portrait:
		stick_home = Vector2(96, h - 130)
		B["grab"] = [Vector2(w - 80, h - 96), 46.0]
		B["jump"] = [Vector2(w - 182, h - 58), 36.0]
		B["bark"] = [Vector2(w - 60, h - 202), 34.0]
		B["run"] = [Vector2(w - 168, h - 166), 32.0]
		B["sit"] = [Vector2(w - 60, h - 298), 30.0]
		B["turn"] = [Vector2(w - 172, h - 268), 38.0]
	else:
		stick_home = Vector2(124, h - 118)
		B["grab"] = [Vector2(w - 92, h - 92), 48.0]
		B["jump"] = [Vector2(w - 208, h - 62), 38.0]
		B["bark"] = [Vector2(w - 66, h - 212), 36.0]
		B["run"] = [Vector2(w - 196, h - 180), 34.0]
		B["sit"] = [Vector2(w - 66, h - 318), 30.0]
		B["turn"] = [Vector2(w - 304, h - 140), 40.0]
	buttons.clear()
	for k in B:
		buttons[k] = {"c": B[k][0] * u, "r": B[k][1] * u}
	stick_home *= u
	stick_r = 64.0 * u
	if stick_idx < 0:
		stick_origin = stick_home
		stick_pos = stick_home

func button_visible(id: String) -> bool:
	if id == "turn":
		return can_turn
	return true

func _hit_button(p: Vector2) -> String:
	for id in buttons:
		if not button_visible(id):
			continue
		var b: Dictionary = buttons[id]
		# the hit area is a little larger than the drawing (and never under 48 px)
		var r: float = maxf(b["r"] + 8.0 * u, 24.0 * u)
		if p.distance_to(b["c"]) <= r:
			return id
	return ""

func _input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		touch_mode = true
		var p: Vector2 = ev.position
		if ev.pressed:
			if won and restart_rect.has_point(p):
				pressed.emit("restart")
				get_viewport().set_input_as_handled()
				return
			var id := _hit_button(p)
			var vs := canvas.get_viewport_rect().size
			if id != "":
				held[id] = ev.index
				if id == "run":
					run_on = not run_on
				pressed.emit(id)
			elif p.x < vs.x * 0.45 and p.y > vs.y * 0.2 and stick_idx < 0:
				stick_idx = ev.index
				stick_origin = p
				stick_pos = p
				stick_used = true
			elif cam_idx < 0:
				cam_idx = ev.index
				cam_last = p
		else:
			if ev.index == stick_idx:
				stick_idx = -1
				move_vec = Vector2.ZERO
				stick_origin = stick_home
				stick_pos = stick_home
			if ev.index == cam_idx:
				cam_idx = -1
			for id in held.keys():
				if held[id] == ev.index:
					held.erase(id)
		get_viewport().set_input_as_handled()
		canvas.queue_redraw()
	elif ev is InputEventScreenDrag:
		if ev.index == stick_idx:
			stick_pos = ev.position
			var d: Vector2 = stick_pos - stick_origin
			if d.length() > stick_r:
				# the base follows a thumb that slides too far
				stick_origin = stick_pos - d.normalized() * stick_r
				d = stick_pos - stick_origin
			var v := d / stick_r
			move_vec = v if v.length() > 0.12 else Vector2.ZERO
		elif ev.index == cam_idx:
			var dd: Vector2 = ev.position - cam_last
			cam_last = ev.position
			orbit.emit(-dd.x / u * 0.008, -dd.y / u * 0.006)
		get_viewport().set_input_as_handled()
		canvas.queue_redraw()
	elif ev is InputEventKey and ev.pressed:
		keys_seen = true
		touch_mode = false
	elif ev is InputEventMouseButton and ev.pressed and won and restart_rect.has_point(ev.position):
		pressed.emit("restart")
		get_viewport().set_input_as_handled()

func _process(dt: float) -> void:
	t += dt
	if keys_seen:
		key_line_t += dt
	canvas.queue_redraw()

# ---------------------------------------------------------------- drawing
func _on_draw() -> void:
	var vs := canvas.get_viewport_rect().size
	_draw_goals(vs)
	if touch_mode:
		_draw_stick()
		for id in buttons:
			if button_visible(id):
				_draw_button(id)
	elif key_line_t < 25.0:
		var line := "Move: WASD   Run: Shift   Grab or drop: E   Jump: Space   Bark: Q   Sit: R"
		var fs := int(13 * u)
		var tw := font.get_string_size(line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		var a := clampf((25.0 - key_line_t) / 3.0, 0.0, 1.0)
		var pos := Vector2((vs.x - tw) * 0.5, vs.y - 16 * u)
		canvas.draw_rect(Rect2(pos.x - 10 * u, pos.y - fs - 6 * u, tw + 20 * u, fs + 14 * u), Color(0.08, 0.06, 0.05, 0.55 * a))
		canvas.draw_string(font, pos, line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(C_INK, a))
	if turn_prompt and not touch_mode:
		var s := "Press T to turn the loaf"
		var fs2 := int(16 * u)
		var tw2 := font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x
		var p2 := Vector2((vs.x - tw2) * 0.5, vs.y * 0.7)
		canvas.draw_rect(Rect2(p2.x - 12 * u, p2.y - fs2 - 8 * u, tw2 + 24 * u, fs2 + 18 * u), Color(0.1, 0.07, 0.05, 0.7))
		canvas.draw_string(font, p2, s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, C_HOT)
	if won:
		_draw_end(vs)

func _draw_goals(vs: Vector2) -> void:
	# three outlines across the top, filled as each food reaches the bed
	var cx := vs.x * 0.5
	# upright, the page's "In development" line sits top left: drop below it
	var y := (52.0 if vs.y > vs.x else 30.0) * u
	var gap := 64.0 * u
	canvas.draw_rect(Rect2(cx - gap * 1.6, y - 20 * u, gap * 3.2, 40 * u), Color(0.08, 0.06, 0.05, 0.45))
	# loaf
	var lc := Color(1.0, 0.78, 0.3)
	_pill(Vector2(cx - gap, y), 22 * u, 7 * u, lc, goals["loaf"])
	# sausages: a chain of four beads
	var sc := Color(1.0, 0.5, 0.55)
	for i in 4:
		var p := Vector2(cx - 15 * u + i * 10 * u, y + sin(i * 1.4) * 3 * u)
		if goals["sausages"]:
			canvas.draw_circle(p, 5.5 * u, sc)
		else:
			canvas.draw_arc(p, 5.5 * u, 0, TAU, 16, sc, 2.0 * u)
	# platter with its three buns
	var pc := Color(0.55, 0.8, 1.0)
	var pp := Vector2(cx + gap, y)
	canvas.draw_arc(pp, 15 * u, 0, TAU, 24, pc, 2.0 * u)
	var n: int = goals["platter"]
	var bo := [Vector2(-6, 3), Vector2(6, 3), Vector2(0, -6)]
	for i in 3:
		var bp: Vector2 = pp + bo[i] * u
		if i < n:
			canvas.draw_circle(bp, 4.0 * u, lc)
		else:
			canvas.draw_arc(bp, 4.0 * u, 0, TAU, 12, Color(lc, 0.8), 1.5 * u)

func _pill(c: Vector2, hw: float, hh: float, col: Color, filled: bool) -> void:
	var pts := PackedVector2Array()
	for i in 13:
		var a := PI * 0.5 + PI * i / 12.0
		pts.append(c + Vector2(-hw + hh, 0) + Vector2(cos(a), sin(a)) * hh)
	for i in 13:
		var a := -PI * 0.5 + PI * i / 12.0
		pts.append(c + Vector2(hw - hh, 0) + Vector2(cos(a), sin(a)) * hh)
	if filled:
		canvas.draw_colored_polygon(pts, col)
	else:
		pts.append(pts[0])
		canvas.draw_polyline(pts, col, 2.0 * u)

func _draw_stick() -> void:
	var o := stick_origin
	canvas.draw_circle(o, stick_r, Color(0.1, 0.07, 0.05, 0.28))
	canvas.draw_arc(o, stick_r, 0, TAU, 40, C_RING, 2.5 * u)
	var k := stick_pos
	if stick_idx < 0:
		k = o
	canvas.draw_circle(k, 30 * u, Color(0.98, 0.94, 0.86, 0.55))
	canvas.draw_arc(k, 30 * u, 0, TAU, 28, C_INK, 2.0 * u)
	if not stick_used:
		# the first seconds: a thumb drawing that slides up from the stick
		var ph := fposmod(t, 1.6) / 1.6
		var tp := o + Vector2(0, -stick_r * 0.9 * sin(ph * PI))
		canvas.draw_circle(tp, 18 * u, Color(1.0, 0.85, 0.55, 0.7 * (1.0 - ph * 0.5)))
		for i in 3:
			var ap := o + Vector2(0, -stick_r - 14 * u - i * 9 * u)
			var a := clampf(sin(t * 4.0 - i * 0.9) * 0.5 + 0.5, 0.0, 1.0)
			canvas.draw_polyline(PackedVector2Array([ap + Vector2(-8, 5) * u, ap, ap + Vector2(8, 5) * u]), Color(C_HOT, a), 3.0 * u)

func _draw_button(id: String) -> void:
	var b: Dictionary = buttons[id]
	var c: Vector2 = b["c"]
	var r: float = b["r"]
	var down := held.has(id)
	var face := C_FACE
	if down:
		face = Color(0.98, 0.8, 0.45, 0.6)
	if id == "run" and run_on:
		face = Color(0.95, 0.6, 0.25, 0.7)
	if id == "turn":
		var pulse := 0.5 + 0.5 * sin(t * 6.0)
		canvas.draw_circle(c, r + 6 * u * pulse, Color(1.0, 0.8, 0.35, 0.35 * pulse))
		face = Color(0.85, 0.55, 0.2, 0.75)
	canvas.draw_circle(c, r, face)
	canvas.draw_arc(c, r, 0, TAU, 36, C_RING, 2.5 * u)
	var ic := c + Vector2(0, -6 * u)
	var s := r / 40.0
	var w := 3.0 * u
	match id:
		"grab":
			if carrying:
				# down arrow onto a line: put down
				canvas.draw_line(ic + Vector2(0, -16) * u * s, ic + Vector2(0, 8) * u * s, C_INK, w)
				canvas.draw_polyline(PackedVector2Array([ic + Vector2(-9, -1) * u * s, ic + Vector2(0, 9) * u * s, ic + Vector2(9, -1) * u * s]), C_INK, w)
				canvas.draw_line(ic + Vector2(-16, 14) * u * s, ic + Vector2(16, 14) * u * s, C_INK, w)
			else:
				# a bone: something to carry
				canvas.draw_line(ic + Vector2(-12, 0) * u * s, ic + Vector2(12, 0) * u * s, C_INK, 7 * u * s)
				for sx in [-1, 1]:
					for sy in [-1, 1]:
						canvas.draw_circle(ic + Vector2(14 * sx, 5 * sy) * u * s, 5.5 * u * s, C_INK)
		"jump":
			canvas.draw_line(ic + Vector2(0, 12) * u * s, ic + Vector2(0, -14) * u * s, C_INK, w)
			canvas.draw_polyline(PackedVector2Array([ic + Vector2(-10, -3) * u * s, ic + Vector2(0, -14) * u * s, ic + Vector2(10, -3) * u * s]), C_INK, w)
			canvas.draw_line(ic + Vector2(-14, 14) * u * s, ic + Vector2(14, 14) * u * s, C_INK, w * 0.8)
		"bark":
			canvas.draw_circle(ic + Vector2(-12, 0) * u * s, 4.5 * u * s, C_INK)
			for i in 3:
				canvas.draw_arc(ic + Vector2(-12, 0) * u * s, (9 + i * 7) * u * s, -0.8, 0.8, 10, C_INK, w * 0.8)
		"run":
			for i in 3:
				var yy := -8.0 + i * 8.0
				canvas.draw_line(ic + Vector2(-16.0 + i * 3.0, yy) * u * s, ic + Vector2(2.0, yy) * u * s, C_INK, w * 0.8)
			canvas.draw_polyline(PackedVector2Array([ic + Vector2(6, -10) * u * s, ic + Vector2(15, 0) * u * s, ic + Vector2(6, 10) * u * s]), C_INK, w)
		"sit":
			canvas.draw_arc(ic + Vector2(0, 2) * u * s, 11 * u * s, PI, TAU, 14, C_INK, w)
			canvas.draw_line(ic + Vector2(-15, 10) * u * s, ic + Vector2(15, 10) * u * s, C_INK, w)
		"turn":
			canvas.draw_arc(ic, 13 * u * s, -2.6, 1.9, 18, C_INK, w)
			var tip := ic + Vector2(cos(1.9), sin(1.9)) * 13 * u * s
			canvas.draw_polyline(PackedVector2Array([tip + Vector2(-8, -4) * u * s, tip, tip + Vector2(2, -9) * u * s]), C_INK, w)
			canvas.draw_line(ic + Vector2(-5, -5) * u * s, ic + Vector2(5, 5) * u * s, C_HOT, 5 * u * s)
	var label: String = {"grab": "Drop" if carrying else "Grab", "jump": "Jump", "bark": "Bark", "run": "Run", "sit": "Sit", "turn": "Turn"}[id]
	var fs := int(12 * u)
	var tw := font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	canvas.draw_string(font, c + Vector2(-tw * 0.5, r * 0.62), label, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, C_INK)

func _draw_end(vs: Vector2) -> void:
	var w := 300.0 * u
	var h := 150.0 * u
	var r := Rect2((vs.x - w) * 0.5, (vs.y - h) * 0.5 - 20 * u, w, h)
	canvas.draw_rect(r, Color(0.12, 0.09, 0.07, 0.88))
	canvas.draw_rect(r, Color(1.0, 0.8, 0.45), false, 2.0 * u)
	var s := "All three are home."
	var fs := int(22 * u)
	var tw := font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	canvas.draw_string(font, r.position + Vector2((w - tw) * 0.5, 46 * u), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, C_INK)
	restart_rect = Rect2(r.position.x + (w - 170 * u) * 0.5, r.position.y + 72 * u, 170 * u, 56 * u)
	canvas.draw_rect(restart_rect, Color(0.9, 0.62, 0.3))
	var s2 := "Play again"
	var fs2 := int(18 * u)
	var tw2 := font.get_string_size(s2, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x
	canvas.draw_string(font, restart_rect.position + Vector2((restart_rect.size.x - tw2) * 0.5, 36 * u), s2, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, Color(0.12, 0.08, 0.05))

func snapshot() -> Dictionary:
	var b := {}
	for id in buttons:
		b[id] = {"c": [buttons[id]["c"].x, buttons[id]["c"].y], "r": buttons[id]["r"], "visible": button_visible(id)}
	return {"touch_mode": touch_mode, "u": u, "stick_home": [stick_home.x, stick_home.y], "stick_r": stick_r,
		"move": [snappedf(move_vec.x, 0.01), snappedf(move_vec.y, 0.01)], "run_on": run_on, "buttons": b,
		"stick_used": stick_used, "won": won, "restart": [restart_rect.position.x, restart_rect.position.y, restart_rect.size.x, restart_rect.size.y]}
