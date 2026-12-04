extends CanvasLayer
## The sniff scene's own screen layer, drawn over the dog lane's controls (which
## stay as they are): the Sniff button (hold, or tap to stay), its first-second
## hint, the soft dark edge of sniff vision, the three finds across the top
## (drawn over the room's goal tracker), the word on the main button when it
## means Nudge, Dig or Give, the gate owner's one line, and the end card.

signal sniff_down(ms: int)
signal sniff_up(ms: int)
signal end_choice(id: String)

const C_INK := Color(0.98, 0.94, 0.86)
const C_FACE := Color(0.12, 0.09, 0.07, 0.55)
const C_RING := Color(0.98, 0.94, 0.86, 0.75)
const C_HOT := Color(1.0, 0.8, 0.4)
const C_SAUSAGE := Color(0.92, 0.48, 0.42)
const C_BONE := Color(0.95, 0.92, 0.82)
const C_GLOVE := Color(0.62, 0.82, 1.0)

var canvas: Control
var edge: TextureRect
var u := 1.0
var font: Font
var t := 0.0
var btn_c := Vector2.ZERO
var btn_r := 44.0
var sniff_idx := -1
var sniff_held := false
var grab_c := Vector2.ZERO
var grab_r := 48.0
var main_ui: CanvasLayer           # the dog lane's controls (read only: where the main button is)

# set by the scene
var snout_k := 0.0
var snout_on := false
var stay := false
var hint := true
var verb := ""                     # "", "Nudge", "Dig", "Give"
var edge_hint: Array = []          # [side -1 or 1, colour]: turn this way to find a smell
var finds := {"sausage": false, "bone": false, "glove": false}
var say_text := ""
var say_pos := Vector2.ZERO
var say_a := 0.0
var ended := false
var keys_mode := false
var key_t := 0.0
var end_rects := {}

func _ready() -> void:
	layer = 6
	edge = TextureRect.new()
	edge.set_anchors_preset(Control.PRESET_FULL_RECT)
	edge.mouse_filter = Control.MOUSE_FILTER_IGNORE
	edge.stretch_mode = TextureRect.STRETCH_SCALE
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.55, 0.8, 1.0])
	g.colors = PackedColorArray([Color(0.03, 0.02, 0.03, 0.0), Color(0.03, 0.02, 0.03, 0.0), Color(0.03, 0.02, 0.03, 0.45), Color(0.02, 0.015, 0.02, 0.85)])
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill = GradientTexture2D.FILL_RADIAL
	gt.fill_from = Vector2(0.5, 0.5)
	gt.fill_to = Vector2(1.08, 0.5)
	gt.width = 128
	gt.height = 128
	edge.texture = gt
	edge.modulate.a = 0.0
	edge.visible = false
	add_child(edge)
	canvas = Control.new()
	canvas.set_anchors_preset(Control.PRESET_FULL_RECT)
	canvas.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(canvas)
	canvas.draw.connect(_on_draw)
	font = ThemeDB.fallback_font
	get_viewport().size_changed.connect(_layout)
	_layout()

func _layout() -> void:
	u = maxf(1.0, DisplayServer.screen_get_scale())
	var vs := canvas.get_viewport_rect().size
	var w := vs.x / u
	var h := vs.y / u
	if h > w:
		btn_c = Vector2(w - 180, h - 382)
		btn_r = 42.0
	elif h >= 340.0:
		# phones in landscape (360 to 430 high): top right, over the sky, clear of the play
		btn_c = Vector2(w - 196, h - 292)
		btn_r = 44.0
	else:
		# short screens: left of Run and Jump, the only free place
		btn_c = Vector2(w - 310, h - 146)
		btn_r = 40.0
	btn_c *= u
	btn_r *= u

func button_rect() -> Dictionary:
	return {"c": [btn_c.x, btn_c.y], "r": btn_r}

func _hit_sniff(p: Vector2) -> bool:
	return p.distance_to(btn_c) <= maxf(btn_r + 8.0 * u, 24.0 * u)

func _input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		var p: Vector2 = ev.position
		if ev.pressed:
			if ended:
				for id in end_rects:
					if (end_rects[id] as Rect2).has_point(p):
						end_choice.emit(id)
						get_viewport().set_input_as_handled()
						return
			if sniff_idx < 0 and _hit_sniff(p) and not ended:
				sniff_idx = ev.index
				sniff_held = true
				sniff_down.emit(Time.get_ticks_msec())
				get_viewport().set_input_as_handled()
		elif ev.index == sniff_idx:
			sniff_idx = -1
			sniff_held = false
			sniff_up.emit(Time.get_ticks_msec())
			get_viewport().set_input_as_handled()
	elif ev is InputEventScreenDrag and ev.index == sniff_idx:
		get_viewport().set_input_as_handled()
	elif ev is InputEventMouseButton and ev.pressed and ended:
		for id in end_rects:
			if (end_rects[id] as Rect2).has_point(ev.position):
				end_choice.emit(id)
				get_viewport().set_input_as_handled()
				return
	elif ev is InputEventKey and ev.pressed:
		keys_mode = true

func _process(dt: float) -> void:
	t += dt
	if keys_mode:
		key_t += dt
	edge.visible = snout_k > 0.01
	edge.modulate.a = snout_k
	canvas.queue_redraw()

func _on_draw() -> void:
	var vs := canvas.get_viewport_rect().size
	_draw_finds(vs)
	var touch: bool = main_ui.touch_mode if main_ui else true
	if touch and not ended:
		_draw_sniff_button()
		_draw_verb()
	elif not ended and key_t < 25.0:
		var line := "Sniff: hold Tab (tap it to stay)    Nudge, dig or give: E"
		var fs := int(13 * u)
		var tw := font.get_string_size(line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		var a := clampf((25.0 - key_t) / 3.0, 0.0, 1.0)
		var pos := Vector2((vs.x - tw) * 0.5, vs.y - 48 * u)
		canvas.draw_rect(Rect2(pos.x - 10 * u, pos.y - fs - 6 * u, tw + 20 * u, fs + 14 * u), Color(0.08, 0.06, 0.05, 0.55 * a))
		canvas.draw_string(font, pos, line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(C_INK, a))
	if edge_hint.size() == 2:
		_draw_edge_hint(vs)
	if say_a > 0.01 and say_text != "":
		_draw_say(vs)
	if ended:
		_draw_end(vs)

# ------------------------------------------------------------- the Sniff button
func _draw_sniff_button() -> void:
	var c := btn_c
	var r := btn_r
	if hint and not snout_on:
		# the first seconds: a warm pulse round the button, a thumb pressing it, one word
		var ph := fposmod(t, 1.4) / 1.4
		canvas.draw_circle(c, r + (6.0 + 14.0 * ph) * u, Color(1.0, 0.8, 0.4, 0.4 * (1.0 - ph)))
		canvas.draw_arc(c, r + 10.0 * u, 0, TAU, 40, Color(C_HOT, 0.9), 3.0 * u)
		var press := clampf(sin(t * 4.5) * 0.5 + 0.5, 0.0, 1.0)
		var tp := c + Vector2(r * 0.55, r * 0.55) + Vector2(1, 1) * press * 6.0 * u
		canvas.draw_circle(tp, 15 * u, Color(1.0, 0.86, 0.6, 0.85))
		canvas.draw_arc(tp, 15 * u, 0, TAU, 20, Color(0.35, 0.22, 0.12, 0.8), 2.0 * u)
		var s := "Hold to sniff"
		var fs := int(15 * u)
		var tw := font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		var bp := c + Vector2(-tw * 0.5, -r - 20 * u)
		canvas.draw_rect(Rect2(bp.x - 9 * u, bp.y - fs - 3 * u, tw + 18 * u, fs + 12 * u), Color(0.1, 0.07, 0.05, 0.8))
		canvas.draw_string(font, bp + Vector2(0, 2 * u), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, C_HOT)
	var face := C_FACE
	if sniff_held or snout_on:
		face = Color(0.98, 0.8, 0.45, 0.65)
	canvas.draw_circle(c, r, face)
	canvas.draw_arc(c, r, 0, TAU, 40, C_RING, 2.5 * u)
	if stay and snout_on:
		canvas.draw_arc(c, r + 5 * u, 0, TAU, 40, C_HOT, 3.0 * u)
	_nose_icon(c + Vector2(0, -4 * u), r / 44.0 * u * 0.95, sniff_held or snout_on)
	var label := "Sniff"
	var fs2 := int(12 * u)
	var tw2 := font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x
	canvas.draw_string(font, c + Vector2(-tw2 * 0.5, r * 0.66), label, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, C_INK if not (sniff_held or snout_on) else Color(0.25, 0.15, 0.08))

## A dog's nose seen from the front, dark on a cream disc: wide at the top,
## a soft point below, two comma nostrils low down, a shine on top. Three
## little scent wisps rise above it.
func _nose_icon(c: Vector2, s: float, active: bool) -> void:
	canvas.draw_circle(c + Vector2(0, 2) * s, 21.0 * s, Color(0.96, 0.9, 0.78) if not active else Color(1.0, 0.92, 0.7))
	var pts := PackedVector2Array()
	for i in 28:
		var a := TAU * i / 28.0
		var x := cos(a) * 15.0
		var y := sin(a) * 10.0
		if y > 0.0:
			x *= 1.0 - 0.45 * sin(a)       # narrower below
			y *= 1.15
		pts.append(c + Vector2(x, y + 3.0) * s)
	var dark := Color(0.16, 0.1, 0.08)
	canvas.draw_colored_polygon(pts, dark)
	# nostrils: two commas curling outward, low on the nose
	for sx in [-1.0, 1.0]:
		var n := PackedVector2Array()
		for j in 9:
			var a := PI * 0.15 + PI * 1.1 * j / 8.0
			n.append(c + Vector2(sx * (6.0 + cos(a) * 3.6 * sx), 4.5 + sin(a) * 2.4) * s)
		canvas.draw_polyline(n, Color(0.55, 0.42, 0.36), 2.2 * s)
	canvas.draw_line(c + Vector2(0, 7) * s, c + Vector2(0, 13.5) * s, Color(0.55, 0.42, 0.36), 1.6 * s)
	canvas.draw_circle(c + Vector2(-5, -2) * s, 2.6 * s, Color(1, 1, 1, 0.7))
	var wisp := Color(1.0, 0.82, 0.4) if not active else Color(0.45, 0.28, 0.1)
	for i in 3:
		var x0 := (-9.0 + i * 9.0)
		var ph := t * 3.0 + i
		var wl := PackedVector2Array()
		for j in 6:
			var yy := -22.0 - j * 2.6
			wl.append(c + Vector2(x0 + sin(ph + j * 0.9) * 2.0, yy) * s)
		canvas.draw_polyline(wl, wisp, 2.0 * s)

# --------------------------------------------- the main button's context word
func _draw_verb() -> void:
	if verb == "" or main_ui == null or not main_ui.buttons.has("grab"):
		return
	var b: Dictionary = main_ui.buttons["grab"]
	var c: Vector2 = b["c"]
	var r: float = b["r"]
	var pulse := 0.5 + 0.5 * sin(t * 5.0)
	canvas.draw_circle(c, r + 5 * u * pulse, Color(1.0, 0.8, 0.4, 0.3 * pulse))
	canvas.draw_circle(c, r, Color(0.5, 0.33, 0.16, 1.0))
	canvas.draw_arc(c, r, 0, TAU, 36, C_RING, 2.5 * u)
	var ic := c + Vector2(0, -7 * u)
	var s := r / 40.0 * u
	match verb:
		"Dig":
			canvas.draw_circle(ic + Vector2(0, 4) * s, 8 * s, C_INK)
			for i in 4:
				canvas.draw_circle(ic + Vector2(-10.5 + i * 7, -6 - (4.0 if i == 1 or i == 2 else 0.0)) * s, 3.6 * s, C_INK)
			for i in 3:
				canvas.draw_circle(ic + Vector2(-12 + i * 12, 16) * s, 2.2 * s, Color(0.8, 0.6, 0.4))
		"Nudge":
			canvas.draw_arc(ic + Vector2(0, 8) * s, 14 * s, PI * 1.05, PI * 1.85, 14, C_INK, 3.5 * s)
			var tip := ic + Vector2(0, 8) * s + Vector2(cos(PI * 1.85), sin(PI * 1.85)) * 14 * s
			canvas.draw_polyline(PackedVector2Array([tip + Vector2(-9, -2) * s, tip, tip + Vector2(-2, 9) * s]), C_INK, 3.5 * s)
			canvas.draw_rect(Rect2(ic + Vector2(-14, 10) * s, Vector2(28, 8) * s), C_INK)
		"Give":
			_glove_icon(ic, s * 0.9, C_INK, true)
	var fs := int(13 * u)
	var tw := font.get_string_size(verb, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	canvas.draw_string(font, c + Vector2(-tw * 0.5, r * 0.64), verb, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, C_INK)

## Soft chevrons at one edge, in a smell's colour: "it is this way".
func _draw_edge_hint(vs: Vector2) -> void:
	var side: float = edge_hint[0]
	var col: Color = edge_hint[1]
	var x := 34.0 * u if side < 0.0 else vs.x - 34.0 * u
	var y := vs.y * 0.45
	for i in 3:
		var a := clampf(sin(t * 4.0 - i * 0.8) * 0.5 + 0.5, 0.15, 1.0)
		var cx := x + side * i * 13.0 * u
		var pts := PackedVector2Array([Vector2(cx - side * 9 * u, y - 16 * u), Vector2(cx + side * 5 * u, y), Vector2(cx - side * 9 * u, y + 16 * u)])
		canvas.draw_polyline(pts, Color(0.05, 0.04, 0.05, 0.5 * a), 7.0 * u)
		canvas.draw_polyline(pts, Color(col, a), 4.0 * u)

# ---------------------------------------------------------------- the finds
func _draw_finds(vs: Vector2) -> void:
	var cx := vs.x * 0.5
	var y := 30.0 * u
	var gap := 64.0 * u
	var rr := Rect2(cx - gap * 1.75, y - 23 * u, gap * 3.5, 46 * u)
	canvas.draw_rect(rr, Color(0.1, 0.08, 0.06, 1.0))
	canvas.draw_rect(rr, Color(0.98, 0.94, 0.86, 0.25), false, 1.5 * u)
	_sausage_icon(Vector2(cx - gap, y), u, C_SAUSAGE, finds["sausage"])
	_bone_icon(Vector2(cx, y), u, C_BONE, finds["bone"])
	_glove_icon(Vector2(cx + gap, y), u, C_GLOVE, finds["glove"])

func _sausage_icon(c: Vector2, s: float, col: Color, filled: bool) -> void:
	var pts := PackedVector2Array()
	for i in 13:
		var a := PI * 0.5 + PI * i / 12.0
		pts.append(c + Vector2(-13, 0) * s + Vector2(cos(a), sin(a)) * 7 * s)
	for i in 13:
		var a := -PI * 0.5 + PI * i / 12.0
		pts.append(c + Vector2(13, 0) * s + Vector2(cos(a), sin(a)) * 7 * s)
	if filled:
		canvas.draw_colored_polygon(pts, col)
	else:
		pts.append(pts[0])
		canvas.draw_polyline(pts, col, 2.0 * s)

func _bone_icon(c: Vector2, s: float, col: Color, filled: bool) -> void:
	if filled:
		canvas.draw_line(c + Vector2(-12, 0) * s, c + Vector2(12, 0) * s, col, 7 * s)
		for sx in [-1, 1]:
			for sy in [-1, 1]:
				canvas.draw_circle(c + Vector2(14 * sx, 4.5 * sy) * s, 5.5 * s, col)
	else:
		canvas.draw_line(c + Vector2(-10, -3.5) * s, c + Vector2(10, -3.5) * s, col, 2 * s)
		canvas.draw_line(c + Vector2(-10, 3.5) * s, c + Vector2(10, 3.5) * s, col, 2 * s)
		for sx in [-1, 1]:
			for sy in [-1, 1]:
				canvas.draw_arc(c + Vector2(14 * sx, 4.5 * sy) * s, 5.5 * s, 0, TAU, 14, col, 2 * s)

func _glove_icon(c: Vector2, s: float, col: Color, filled: bool) -> void:
	var palm := Rect2(c + Vector2(-8, -2) * s, Vector2(16, 14) * s)
	var fingers := [Vector2(-6, -2), Vector2(-2, -2), Vector2(2, -2), Vector2(6, -2)]
	var lens := [10.0, 13.0, 12.0, 9.0]
	if filled:
		canvas.draw_rect(palm, col)
		for i in 4:
			canvas.draw_line(c + fingers[i] * s, c + (fingers[i] + Vector2(0, -lens[i])) * s, col, 3.6 * s)
		canvas.draw_line(c + Vector2(-8, 6) * s, c + Vector2(-14, 0) * s, col, 3.6 * s)
		canvas.draw_rect(Rect2(c + Vector2(-9, 11) * s, Vector2(18, 4) * s), col.darkened(0.3))
	else:
		canvas.draw_rect(palm, col, false, 2 * s)
		for i in 4:
			canvas.draw_line(c + fingers[i] * s, c + (fingers[i] + Vector2(0, -lens[i])) * s, col, 2 * s)
		canvas.draw_line(c + Vector2(-8, 6) * s, c + Vector2(-14, 0) * s, col, 2 * s)

# ---------------------------------------------------------------- speech, end
func _draw_say(vs: Vector2) -> void:
	var fs := int(17 * u)
	var tw := font.get_string_size(say_text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var p := Vector2(clampf(say_pos.x - tw * 0.5, 10 * u, vs.x - tw - 10 * u), clampf(say_pos.y - 40 * u, 70 * u, vs.y - 60 * u))
	var r := Rect2(p.x - 12 * u, p.y - fs - 6 * u, tw + 24 * u, fs + 18 * u)
	canvas.draw_rect(r, Color(0.98, 0.95, 0.88, 0.95 * say_a))
	var tip := Vector2(clampf(say_pos.x, r.position.x + 12 * u, r.end.x - 12 * u), r.end.y)
	canvas.draw_colored_polygon(PackedVector2Array([tip + Vector2(-8, 0) * u, tip + Vector2(8, 0) * u, tip + Vector2(0, 12) * u]), Color(0.98, 0.95, 0.88, 0.95 * say_a))
	canvas.draw_string(font, p, say_text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(0.2, 0.14, 0.1, say_a))

func _draw_end(vs: Vector2) -> void:
	var all3: bool = finds["sausage"] and finds["bone"] and finds["glove"]
	var w := 320.0 * u
	var h := 196.0 * u
	var r := Rect2((vs.x - w) * 0.5, (vs.y - h) * 0.5 + 10 * u, w, h)
	canvas.draw_rect(r, Color(0.12, 0.09, 0.07, 0.92))
	canvas.draw_rect(r, Color(1.0, 0.8, 0.45), false, 2.0 * u)
	var s := "You found all three." if all3 else "The glove is home."
	var fs := int(21 * u)
	var tw := font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	canvas.draw_string(font, r.position + Vector2((w - tw) * 0.5, 40 * u), s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, C_INK)
	var cy := r.position.y + 76 * u
	_sausage_icon(Vector2(r.position.x + w * 0.3, cy), u, C_SAUSAGE, finds["sausage"])
	_bone_icon(Vector2(r.position.x + w * 0.5, cy), u, C_BONE, finds["bone"])
	_glove_icon(Vector2(r.position.x + w * 0.7, cy), u, C_GLOVE, finds["glove"])
	end_rects.clear()
	var ids := ["again"] if all3 else ["keep", "again"]
	var bw := 140.0 * u
	var total := bw * ids.size() + 16.0 * u * (ids.size() - 1)
	var x0 := r.position.x + (w - total) * 0.5
	for i in ids.size():
		var br := Rect2(x0 + i * (bw + 16 * u), r.position.y + 116 * u, bw, 58 * u)
		end_rects[ids[i]] = br
		canvas.draw_rect(br, Color(0.9, 0.62, 0.3) if ids[i] == "again" else Color(0.45, 0.62, 0.4))
		var lb := "Play again" if ids[i] == "again" else "Keep sniffing"
		var fs2 := int(16 * u)
		var tw2 := font.get_string_size(lb, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x
		canvas.draw_string(font, br.position + Vector2((bw - tw2) * 0.5, 36 * u), lb, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, Color(0.12, 0.08, 0.05))

func snapshot() -> Dictionary:
	var er := {}
	for id in end_rects:
		var rr: Rect2 = end_rects[id]
		er[id] = [rr.position.x + rr.size.x * 0.5, rr.position.y + rr.size.y * 0.5]
	return {"sniff": button_rect(), "hint": hint, "verb": verb, "edge_hint": edge_hint[0] if edge_hint.size() > 0 else 0, "say": say_text if say_a > 0.5 else "", "ended": ended,
		"edge": snappedf(edge.modulate.a, 0.01), "end_buttons": er, "u": u}
