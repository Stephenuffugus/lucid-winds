extends "res://street/street_ui.gd"
## The street's controls, paw prints and book (unchanged), plus THE STORY'S
## PANEL (STORY lane): quiet, top left under the book, big enough to read on a phone. One line says
## the mission in a few words; under it, each resident met with a face and three
## hearts (friendship: none filled = stranger, one = knows you, two = friend,
## three = best friend). A heart that has just filled pulses. No numbers.

var mission_title := ""
var mission_line := ""
var mission_other := ""          # the other mission's title, beside the title, small ("or ...")
var residents: Array = []        # [[who, level], ...] in the order met
var pulse := {}                  # who -> seconds left of the pulse
var panel_rect := Rect2()

func friend_pop(who: String) -> void:
	pulse[who] = 2.5

func _process(dt: float) -> void:
	super(dt)
	for k in pulse.keys():
		pulse[k] = maxf(0.0, float(pulse[k]) - dt)

func _on_draw() -> void:
	super()
	if hud_on and not book_open:
		_draw_panel()

## Readable on a phone (844 x 390): the words 18 px (their capitals about 13 px tall),
## the title 14 px, hearts twice the old size; UNDER the book at the top left, clear of
## the stick below, of the town's eye beside the book, and of the middle of the view.
const PANEL_FS := 18
const PANEL_TITLE_FS := 14
const HEART := 8.4
func _draw_panel() -> void:
	var f := ThemeDB.fallback_font
	var fs := int(PANEL_FS * u)
	# under the book (beside it the town draws the "nobody sees you" eye): it ends 20 px over the stick
	var x := book_rect.position.x
	var y := book_rect.end.y + 8.0 * u
	if canvas.get_viewport_rect().size.y < 360.0 * u:
		_draw_panel_compact(f, x, y)
		return
	var line := mission_line
	var tw := f.get_string_size(line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var tw0 := f.get_string_size(mission_title, HORIZONTAL_ALIGNMENT_LEFT, -1, int(PANEL_TITLE_FS * u)).x
	var two := tw0 + (f.get_string_size("or " + mission_other, HORIZONTAL_ALIGNMENT_LEFT, -1, int(12 * u)).x + 10 * u if mission_other != "" else 0.0)
	var per := 92.0 * u
	var w := maxf(maxf(tw, two) + 24 * u, per * maxi(1, residents.size()) + 16 * u)
	var h := (50.0 if residents.is_empty() else 80.0) * u
	panel_rect = Rect2(x, y, w, h)
	_b_rect(panel_rect, Color(0.08, 0.06, 0.05, 0.4))
	_b_rect(Rect2(x, y, 3 * u, h), Color(1.0, 0.8, 0.45, 0.85))
	# the residents met: a face and three hearts each
	for i in residents.size():
		var who: String = residents[i][0]
		var lv: int = residents[i][1]
		var c := Vector2(x + 22 * u + i * per, y + h - 16 * u)
		var pz := 1.0 + 0.25 * sin(float(pulse.get(who, 0.0)) * 12.0) if float(pulse.get(who, 0.0)) > 0.0 else 1.0
		_face(who, c, 11.0 * u)
		for k in 3:
			var hc := c + Vector2(24 * u + k * 19 * u, 0)
			var filled := k < lv
			_heart(hc, HEART * u * (pz if filled and k == lv - 1 else 1.0), Color(0.95, 0.42, 0.42) if filled else Color(0.98, 0.94, 0.86, 0.45), filled)
	_b_flush()
	var tc := Vector2(x + 12 * u, y + 18 * u)
	canvas.draw_string_outline(f, tc, mission_title, HORIZONTAL_ALIGNMENT_LEFT, -1, int(PANEL_TITLE_FS * u), int(4 * u), Color(0.1, 0.07, 0.05, 0.7))
	canvas.draw_string(f, tc, mission_title, HORIZONTAL_ALIGNMENT_LEFT, -1, int(PANEL_TITLE_FS * u), Color(1.0, 0.8, 0.45))
	if mission_other != "":
		var ox := tc.x + tw0 + 10 * u
		var os := "or " + mission_other
		canvas.draw_string_outline(f, Vector2(ox, tc.y), os, HORIZONTAL_ALIGNMENT_LEFT, -1, int(12 * u), int(3 * u), Color(0.1, 0.07, 0.05, 0.6))
		canvas.draw_string(f, Vector2(ox, tc.y), os, HORIZONTAL_ALIGNMENT_LEFT, -1, int(12 * u), Color(0.98, 0.92, 0.8, 0.85))
	var lc := Vector2(x + 12 * u, y + 40 * u)
	canvas.draw_string_outline(f, lc, line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, int(5 * u), Color(0.1, 0.07, 0.05, 0.8))
	canvas.draw_string(f, lc, line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(0.99, 0.95, 0.88))

## A short screen (a small phone on its side): no box, no title, the step's words and the
## hearts under the book, clear of the middle of the picture and of the stick.
func _draw_panel_compact(f: Font, x: float, y: float) -> void:
	for i in residents.size():
		var who: String = residents[i][0]
		var lv: int = residents[i][1]
		var c := Vector2(x + 10 * u + i * 80 * u, y + 34 * u)
		_face(who, c, 9.0 * u)
		for k in 3:
			_heart(c + Vector2(20 * u + k * 16 * u, 0), 7.2 * u, Color(0.95, 0.42, 0.42) if k < lv else Color(0.98, 0.94, 0.86, 0.45), k < lv)
	_b_flush()
	var fs := int(16 * u)
	var lc := Vector2(x, y + 14 * u)
	canvas.draw_string_outline(f, lc, mission_line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, int(4 * u), Color(0.1, 0.07, 0.05, 0.8))
	canvas.draw_string(f, lc, mission_line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(0.99, 0.95, 0.88))

func _heart(c: Vector2, s: float, col: Color, filled: bool) -> void:
	if filled:
		_b_disc(c + Vector2(-0.5, -0.3) * s, 0.55 * s, col, 1.0, 1.0, 10)
		_b_disc(c + Vector2(0.5, -0.3) * s, 0.55 * s, col, 1.0, 1.0, 10)
		_b_tri(c + Vector2(-1.04, -0.12) * s, c + Vector2(1.04, -0.12) * s, c + Vector2(0, 1.0) * s, col)
	else:
		_b_ring(c + Vector2(-0.5, -0.3) * s, 0.55 * s, 1.2 * u, col, 1.0, 1.0, 10)
		_b_ring(c + Vector2(0.5, -0.3) * s, 0.55 * s, 1.2 * u, col, 1.0, 1.0, 10)
		_b_line(c + Vector2(-1.0, 0.0) * s, c + Vector2(0, 1.0) * s, 1.2 * u, col)
		_b_line(c + Vector2(1.0, 0.0) * s, c + Vector2(0, 1.0) * s, 1.2 * u, col)

func _face(who: String, c: Vector2, s: float) -> void:
	var ink := Color(0.98, 0.94, 0.86)
	match who:
		"cat":
			_b_disc(c, s, ink, 1.0, 0.9, 14)
			_b_tri(c + Vector2(-0.95, -0.35) * s, c + Vector2(-0.35, -0.85) * s, c + Vector2(-0.85, -1.25) * s, ink)
			_b_tri(c + Vector2(0.95, -0.35) * s, c + Vector2(0.35, -0.85) * s, c + Vector2(0.85, -1.25) * s, ink)
			_b_disc(c + Vector2(-0.35, -0.05) * s, 0.13 * s, Color(0.2, 0.18, 0.15), 1.0, 1.4, 6)
			_b_disc(c + Vector2(0.35, -0.05) * s, 0.13 * s, Color(0.2, 0.18, 0.15), 1.0, 1.4, 6)
		"old_lady":
			_b_disc(c + Vector2(0, -0.95) * s, 0.42 * s, Color(0.85, 0.85, 0.87), 1.0, 1.0, 10)
			_b_disc(c, s * 0.9, Color(0.93, 0.78, 0.66), 1.0, 1.05, 14)
			_b_disc(c + Vector2(0, -0.45) * s, 0.82 * s, Color(0.85, 0.85, 0.87), 1.0, 0.45, 12)
			_b_ring(c + Vector2(-0.33, 0.0) * s, 0.2 * s, 1.0 * u, Color(0.3, 0.25, 0.2), 1.0, 1.0, 8)
			_b_ring(c + Vector2(0.33, 0.0) * s, 0.2 * s, 1.0 * u, Color(0.3, 0.25, 0.2), 1.0, 1.0, 8)
		_:
			_b_disc(c, s, ink, 1.0, 1.0, 12)

## The story's stamps in the book; the street's are drawn by the street.
func icon(id: String, c: Vector2, s: float, col: Color) -> void:
	var w := maxf(2.0, s * 0.12)
	match id:
		"lunch":
			# a sandwich half, cut corner to corner
			_b_tri(c + Vector2(-0.8, 0.5) * s, c + Vector2(0.8, 0.5) * s, c + Vector2(-0.8, -0.6) * s, col)
			_b_line(c + Vector2(-0.6, 0.25) * s, c + Vector2(0.4, 0.25) * s, w, Color(0.86, 0.36, 0.26, col.a))
		"cat_friend":
			_b_disc(c + Vector2(-0.25, 0.1) * s, 0.5 * s, col, 1.0, 0.9, 14)
			_b_tri(c + Vector2(-0.72, -0.05) * s, c + Vector2(-0.45, -0.35) * s, c + Vector2(-0.7, -0.75) * s, col)
			_b_tri(c + Vector2(0.22, -0.05) * s, c + Vector2(-0.05, -0.35) * s, c + Vector2(0.2, -0.75) * s, col)
			_heart(c + Vector2(0.55, -0.45) * s, 0.28 * s, col, true)
		"wool":
			_b_disc(c, 0.6 * s, col, 1.0, 1.0, 16)
			_b_line(c + Vector2(0.3, -0.2) * s, c + Vector2(0.95, -0.85) * s, w, col)
		"fish":
			_b_disc(c + Vector2(-0.15, 0) * s, 0.55 * s, col, 1.0, 0.5, 14)
			_b_tri(c + Vector2(0.35, 0) * s, c + Vector2(0.85, -0.35) * s, c + Vector2(0.85, 0.35) * s, col)
		"treat":
			_b_line(c + Vector2(-0.6, 0.2) * s, c + Vector2(0.6, -0.2) * s, s * 0.35, col)
		_:
			super(id, c, s, col)

# ---------------------------------------------------------------- the sniff button (third pass)
## SNIFF: into the dog's own eyes to see smells (hide and seek's cat). A small round
## button left of Jump, low and clear of the middle of the picture.
func layout_for(w: float, h: float) -> Dictionary:
	var L: Dictionary = super(w, h)
	var B: Dictionary = L["buttons"]
	if h > w:
		B["sniff"] = [Vector2(w - 250, h - 52), 27.0]
		B["hello"] = [Vector2(w - 250, h - 150), 31.0]
	else:
		B["sniff"] = [Vector2(w - 244, h - 46), 27.0]
		B["hello"] = [Vector2(w - 236, h - 142), 31.0]
	return L

# ---------------------------------------------------------------- the hello paw (the hello contract)
## The corner's OWN paw until the DOG lane's lands (story_main.dog_has_hello()): it shows
## only while someone she can say hello to is in front of her nose, with a picture of
## what will happen: a paw (pat), a ball (play), an open hand (give), a biscuit (ask).
var hello_on := false:
	set(v):
		if v != hello_on:
			hello_on = v
			_kcache = {}
var hello_kind := "pat":
	set(v):
		if v != hello_kind:
			hello_kind = v
			_kcache = {}

func button_visible(id: String) -> bool:
	if id == "hello":
		return hello_on
	return super(id)

func _draw_hello() -> void:
	var b: Dictionary = buttons["hello"]
	var c: Vector2 = b["c"]
	var r: float = b["r"]
	_k_disc(c, r + 4.0 * u, Color(1.0, 0.82, 0.45, 0.28), 24)          # a warm glow: it has just appeared
	_k_disc(c, r, C_DOWN if held.has("hello") else C_FILL, 24)
	_k_ring(c, r, 2.4 * u, Color(1.0, 0.86, 0.55, 0.95), 32)
	var k := r / 31.0
	var ic := c + Vector2(0, -2) * k
	match hello_kind:
		"play":
			_k_disc(ic, 9.0 * k, C_ICON, 16)
			_k_arc(ic, 9.0 * k, -PI * 0.75, PI * 0.25, 1.8 * u, Color(0.75, 0.3, 0.3), 12)
		"give":
			# an open hand, palm up
			_k_disc(ic + Vector2(0, 3) * k, 7.5 * k, C_ICON, 14)
			for i in 4:
				_k_line(ic + Vector2(-6 + i * 4, -1) * k, ic + Vector2(-7 + i * 4.6, -9) * k, 2.6 * u, C_ICON)
			_k_line(ic + Vector2(6, 3) * k, ic + Vector2(11, -2) * k, 2.6 * u, C_ICON)
		"ask":
			_k_disc(ic, 8.5 * k, Color(0.86, 0.66, 0.38), 16)
			for i in 3:
				_k_disc(ic + Vector2(-4 + i * 4, (i % 2) * 3 - 1) * k, 1.1 * k, Color(0.5, 0.34, 0.16), 6)
		_:
			# a paw: a pad and four toes
			_k_disc(ic + Vector2(0, 3.5) * k, 6.0 * k, C_ICON, 14)
			for i in 4:
				var a := -PI * 0.5 + (i - 1.5) * 0.62
				_k_disc(ic + Vector2(cos(a), sin(a)) * 8.6 * k + Vector2(0, 2) * k, 2.6 * k, C_ICON, 10)
	var fs := int(12 * u)
	var label := "Hello"
	var tw := font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	_labels.append([label, c + Vector2(-tw * 0.5, r * 0.72), fs])

var sniff_on := false
func _draw_button(id: String) -> void:
	if id == "hello":
		_draw_hello()
		return
	if id != "sniff":
		super(id)
		return
	var b: Dictionary = buttons[id]
	var c: Vector2 = b["c"]
	var r: float = b["r"]
	var on := sniff_on
	_k_disc(c, r, Color(0.45, 0.85, 0.4, 0.42) if on else (C_DOWN if held.has(id) else C_FILL), 24)
	_k_ring(c, r, 2.0 * u, C_LINE, 32)
	# a nose: a soft round shape with two nostrils, and three scent waves over it
	var k := r / 27.0
	var ic := c + Vector2(0, -3) * k
	_k_disc(ic + Vector2(-3.5, 2) * k, 7.0 * k, C_ICON, 14)
	_k_disc(ic + Vector2(3.5, 2) * k, 7.0 * k, C_ICON, 14)
	_k_disc(ic + Vector2(-3.6, 3.6) * k, 2.2 * k, Color(0.15, 0.12, 0.1), 8)
	_k_disc(ic + Vector2(3.6, 3.6) * k, 2.2 * k, Color(0.15, 0.12, 0.1), 8)
	for i in 3:
		var x := (i - 1) * 6.0
		_k_arc(ic + Vector2(x, -10) * k, 3.0 * k, -PI * 0.9, -PI * 0.1, 1.6 * u, Color(0.6, 1.0, 0.55, 0.95), 8)
	var fs := int(12 * u)
	var label := "Sniff"
	var tw := font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	_labels.append([label, c + Vector2(-tw * 0.5, r * 0.7), fs])

func set_sniff(on: bool) -> void:
	if on != sniff_on:
		sniff_on = on
		_kcache = {}
