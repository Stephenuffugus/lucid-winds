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
	var h := hidden
	if goal_text != "":
		hidden = false                 # the town's eye: drawn here instead, small, at an edge, only where it matters
	super()
	hidden = h
	if hud_on and not book_open:
		if goal_text != "":
			_draw_faces_row()
			_draw_goal()
			if h and eye_matters:
				_draw_small_eye()
		else:
			_draw_panel()
	if lids > 0.0:
		_draw_lids()

# ---------------------------------------------------------------- STEP 10: the goal line, the faces, the lids
## THE GOAL LINE (StoryEvening, StoryWords.GOAL): top middle, always on screen, six words at most
## with a small picture. Inside the strip the DOG lane keeps clear (a quarter to three quarters of
## the width, the top 44 px). Each change pops (a swell and a gold flash) and has a sound.
var goal_text := ""
var goal_pic := ""
var goal_t := 9.0                 # seconds since the line changed
var goal_count: Array = []        # [done, of]: two small dots after "Two hellos"
var goal_rect := Rect2()
var goal_avoid = null             # a screen point the line must not cover (the evening's subject), or null
var lids := 0.0                   # 0 open, 1 shut (the nap: the picture closes like an eye)
var eye_matters := false          # the "nobody sees you" eye: only inside her garden, at her window
const GOAL_FS := 19
func _draw_goal() -> void:
	var vs := canvas.get_viewport_rect().size
	var f := ThemeDB.fallback_font
	var fs := int(GOAL_FS * u)
	var tw := f.get_string_size(goal_text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var dots := goal_count.size() == 2
	var w := minf(tw + 62.0 * u + (34.0 * u if dots else 0.0), vs.x * 0.5 - 8 * u)
	var hgt := 36.0 * u
	var pop := clampf(1.0 - goal_t / 0.45, 0.0, 1.0)
	var sc := 1.0 + 0.14 * sin(pop * PI)
	# just under the top band (the page's "In development" pill holds the top left, the paw prints the top right)
	var c := Vector2(vs.x * 0.5, 54.0 * u + hgt * 0.5)
	var r := Rect2(c - Vector2(w, hgt) * 0.5 * sc, Vector2(w, hgt) * sc)
	# the thing the line is about (the cat on its wall top, her at her door) never hides under it: step down
	if goal_avoid is Vector2 and r.grow(10.0 * u).has_point(goal_avoid):
		c.y = goal_avoid.y + 24.0 * u + hgt * 0.5
		r = Rect2(c - Vector2(w, hgt) * 0.5 * sc, Vector2(w, hgt) * sc)
	goal_rect = r
	var bg := Color(0.09, 0.07, 0.06, 0.55).lerp(Color(0.55, 0.38, 0.1, 0.8), pop)
	_b_disc(r.position + Vector2(r.size.y * 0.5, r.size.y * 0.5), r.size.y * 0.5, bg, 1.0, 1.0, 14)
	_b_disc(r.end - Vector2(r.size.y * 0.5, r.size.y * 0.5), r.size.y * 0.5, bg, 1.0, 1.0, 14)
	_b_rect(Rect2(r.position + Vector2(r.size.y * 0.5, 0), Vector2(r.size.x - r.size.y, r.size.y)), bg)
	var pc := r.position + Vector2(r.size.y * 0.5 + 2 * u, r.size.y * 0.5)
	_b_disc(pc, 14.0 * u * sc, Color(1.0, 0.8, 0.4, 0.95), 1.0, 1.0, 16)
	_goal_icon(goal_pic, pc, 9.5 * u * sc)
	if dots:
		for k in 2:
			var dc := Vector2(r.end.x - (34.0 - k * 14.0) * u * sc, c.y)
			if k < int(goal_count[0]):
				_b_disc(dc, 5.0 * u, Color(1.0, 0.8, 0.4), 1.0, 1.0, 10)
			else:
				_b_ring(dc, 5.0 * u, 1.6 * u, Color(1.0, 0.92, 0.75, 0.8), 1.0, 1.0, 10)
	_b_flush()
	var tp := Vector2(pc.x + 22.0 * u * sc, c.y + fs * 0.36)
	var fs2 := int(fs * sc)
	canvas.draw_string_outline(f, tp, goal_text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, int(5 * u), Color(0.08, 0.05, 0.03, 0.85))
	canvas.draw_string(f, tp, goal_text, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, Color(1.0, 0.96, 0.88))

## The goal line's small pictures, drawn (no image files).
func _goal_icon(id: String, c: Vector2, s: float) -> void:
	var ink := Color(0.2, 0.13, 0.08)
	var w := maxf(1.5, s * 0.16)
	match id:
		"nose":
			_b_disc(c + Vector2(-0.32, 0.1) * s, 0.42 * s, ink, 1.0, 0.85, 10)
			_b_disc(c + Vector2(0.32, 0.1) * s, 0.42 * s, ink, 1.0, 0.85, 10)
			for k in 3:
				_b_line(c + Vector2(-0.5 + k * 0.5, -0.45) * s, c + Vector2(-0.4 + k * 0.5, -0.95) * s, w, ink)
		"gate":
			for k in 4:
				_b_line(c + Vector2(-0.75 + k * 0.5, 0.8) * s, c + Vector2(-0.75 + k * 0.5, -0.55) * s, w * 1.3, ink)
			_b_line(c + Vector2(-0.9, -0.2) * s, c + Vector2(0.9, -0.2) * s, w, ink)
			_b_line(c + Vector2(-0.9, 0.45) * s, c + Vector2(0.9, 0.45) * s, w, ink)
		"wave":
			_b_disc(c + Vector2(0, 0.25) * s, 0.5 * s, ink, 1.0, 1.0, 10)
			for k in 4:
				_b_line(c + Vector2(-0.45 + k * 0.3, 0.0) * s, c + Vector2(-0.55 + k * 0.33, -0.85) * s, w * 1.4, ink)
		"cat":
			_b_disc(c + Vector2(0, 0.15) * s, 0.62 * s, ink, 1.0, 0.9, 12)
			_b_tri(c + Vector2(-0.6, -0.1) * s, c + Vector2(-0.15, -0.45) * s, c + Vector2(-0.55, -0.95) * s, ink)
			_b_tri(c + Vector2(0.6, -0.1) * s, c + Vector2(0.15, -0.45) * s, c + Vector2(0.55, -0.95) * s, ink)
		"door":
			_b_rect(Rect2(c + Vector2(-0.5, -0.9) * s, Vector2(1.0, 1.8) * s), ink)
			_b_disc(c + Vector2(0.25, 0.05) * s, 0.12 * s, Color(1.0, 0.8, 0.4), 1.0, 1.0, 6)
		"window":
			_b_frame(Rect2(c + Vector2(-0.8, -0.8) * s, Vector2(1.6, 1.6) * s), w * 1.2, ink)
			_b_line(c + Vector2(0, -0.8) * s, c + Vector2(0, 0.8) * s, w, ink)
			_b_line(c + Vector2(-0.8, 0) * s, c + Vector2(0.8, 0) * s, w, ink)
		"sausage", "hand":
			if id == "hand":
				_b_disc(c + Vector2(0, 0.3) * s, 0.48 * s, ink, 1.0, 1.0, 10)
				_b_line(c + Vector2(0, 0.0) * s, c + Vector2(0.0, -0.95) * s, w * 1.6, ink)
			else:
				for k in 3:
					var p := c + Vector2(-0.6 + k * 0.6, 0.1 - 0.25 * sin(k * 1.4)) * s
					_b_disc(p, 0.3 * s, Color(0.72, 0.3, 0.26), 1.0, 0.75, 10)
		"home":
			_b_tri(c + Vector2(-0.95, -0.05) * s, c + Vector2(0.95, -0.05) * s, c + Vector2(0, -0.95) * s, ink)
			_b_rect(Rect2(c + Vector2(-0.65, -0.05) * s, Vector2(1.3, 0.9) * s), ink)
		"basket":
			_b_disc(c + Vector2(0, 0.25) * s, 0.85 * s, ink, 1.0, 0.5, 14)
			_b_disc(c + Vector2(0, 0.05) * s, 0.62 * s, Color(0.72, 0.18, 0.16), 1.0, 0.35, 12)
		"moon":
			_b_disc(c, 0.8 * s, ink, 1.0, 1.0, 14)
			_b_disc(c + Vector2(0.35, -0.25) * s, 0.7 * s, Color(1.0, 0.8, 0.4), 1.0, 1.0, 14)
		"sun":
			_b_disc(c, 0.5 * s, ink, 1.0, 1.0, 12)
			for k in 8:
				var a := k * TAU / 8.0
				_b_line(c + Vector2(cos(a), sin(a)) * 0.65 * s, c + Vector2(cos(a), sin(a)) * 0.95 * s, w, ink)
		_:
			_b_disc(c, 0.4 * s, ink, 1.0, 1.0, 10)

## THE FRIEND FACES: a small row of the friends she has met, each a face with FOUR STEPS (stranger,
## knows you, friend, best friend): the mouth goes from flat to a big grin, and under it three
## hearts fill. Under the book on the left, clear of the goal line's strip; no box. A heart that
## has just filled pulses. (The old panel is gone with the goal line: its hearts live here now.)
var faces_row_rows := 0
func _draw_faces_row() -> void:
	# under the book, along the left edge (clear of the goal line in the middle and of the stick below)
	# (brief 131, the director: the faces and the old panel's hearts were two rows) ONE row: each friend's
	# face with its three hearts beside it, on the same line
	var x0 := book_rect.position.x - 6.0 * u
	var y := book_rect.end.y + 24.0 * u
	var per := 66.0 * u
	faces_row_rows = 1
	for i in residents.size():
		var who: String = residents[i][0]
		var lv: int = residents[i][1]
		var c := Vector2(x0 + 17.0 * u + i * per, y)
		var pz := 1.0 + 0.25 * sin(float(pulse.get(who, 0.0)) * 12.0) if float(pulse.get(who, 0.0)) > 0.0 else 1.0
		_b_disc(c + Vector2(17.0, 1) * u, 15.5 * u, Color(0.08, 0.06, 0.05, 0.45), 2.1, 1.0, 14)
		_face(who, c, 12.0 * u * pz)
		_mouth(c, 12.0 * u * pz, lv)
		for k in 3:
			var hc := c + Vector2(18.0 * u + k * 11.0 * u, 0.0)
			var filled := k < lv
			_heart(hc, 5.2 * u * (pz if filled and k == lv - 1 else 1.0), Color(0.95, 0.42, 0.42) if filled else Color(0.98, 0.94, 0.86, 0.6), filled)
	_b_flush()

## The face's step: 0 a flat mouth, 1 a small smile, 2 a smile, 3 a grin and rosy cheeks.
func _mouth(c: Vector2, s: float, lv: int) -> void:
	var ink := Color(0.22, 0.12, 0.1)
	var y := c.y + 0.42 * s
	match lv:
		0:
			_b_line(Vector2(c.x - 0.28 * s, y), Vector2(c.x + 0.28 * s, y), 0.1 * s, ink)
		1:
			_b_line(Vector2(c.x - 0.3 * s, y - 0.04 * s), Vector2(c.x, y + 0.06 * s), 0.1 * s, ink)
			_b_line(Vector2(c.x, y + 0.06 * s), Vector2(c.x + 0.3 * s, y - 0.04 * s), 0.1 * s, ink)
		_:
			var k := 0.5 if lv == 2 else 0.7
			_b_tri(Vector2(c.x - k * s, y - 0.12 * s), Vector2(c.x + k * s, y - 0.12 * s), Vector2(c.x, y + k * 0.55 * s), ink)
			if lv >= 3:
				_b_disc(c + Vector2(-0.62, 0.22) * s, 0.16 * s, Color(1.0, 0.5, 0.5, 0.8), 1.0, 1.0, 8)
				_b_disc(c + Vector2(0.62, 0.22) * s, 0.16 * s, Color(1.0, 0.5, 0.5, 0.8), 1.0, 1.0, 8)

## The "nobody sees you" eye, small, at the left edge under the book: only inside her garden or at
## her window (where being seen matters), never over the goal line.
func _draw_small_eye() -> void:
	var ec := Vector2(book_rect.end.x + 16.0 * u, book_rect.get_center().y)
	canvas.draw_arc(ec, 8 * u, 0.25, PI - 0.25, 10, Color(0.1, 0.07, 0.05, 0.7), 4 * u)
	canvas.draw_arc(ec, 8 * u, 0.25, PI - 0.25, 10, Color(1.0, 0.9, 0.7), 2 * u)
	for k in 3:
		var a := 0.75 + k * 0.8
		canvas.draw_line(ec + Vector2(cos(a), sin(a)) * 8 * u, ec + Vector2(cos(a), sin(a)) * 12 * u, Color(1.0, 0.9, 0.7), 1.6 * u)

## The nap: the picture closes like an eye (two lids with a curved edge), and opens again.
func _draw_lids() -> void:
	var vs := canvas.get_viewport_rect().size
	var k := clampf(lids, 0.0, 1.0)
	var e := k * k * (3.0 - 2.0 * k)
	var col := Color(0.04, 0.03, 0.05)
	for top in [true, false]:
		var pts := PackedVector2Array()
		var edge := vs.y * 0.5 * e
		var n := 16
		var y0 := 0.0 if top else vs.y
		pts.append(Vector2(0, y0))
		for i in n + 1:
			var x := vs.x * float(i) / n
			var bulge := sin(PI * float(i) / n) * vs.y * 0.12 * e
			var y := (edge + bulge) if top else (vs.y - edge - bulge)
			pts.append(Vector2(x, y))
		pts.append(Vector2(vs.x, y0))
		canvas.draw_colored_polygon(pts, col)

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
	if canvas.get_viewport_rect().size.y < 360.0 * u or mission_title == "":
		_draw_panel_compact(f, x, y)        # no mission the player is in: only the hearts, no box, no words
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
	if mission_line == "":
		return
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
		"child":
			# curly black hair round a brown face, two dark eyes, a smile
			for k in 7:
				var a := PI + k * PI / 6.0
				_b_disc(c + Vector2(cos(a), sin(a) * 0.9) * s * 0.92, 0.34 * s, Color(0.12, 0.08, 0.06), 1.0, 1.0, 8)
			_b_disc(c + Vector2(0, 0.08) * s, s * 0.82, Color(0.55, 0.36, 0.25), 1.0, 1.05, 14)
			_b_disc(c + Vector2(-0.3, 0.0) * s, 0.12 * s, Color(0.1, 0.07, 0.05), 1.0, 1.3, 6)
			_b_disc(c + Vector2(0.3, 0.0) * s, 0.12 * s, Color(0.1, 0.07, 0.05), 1.0, 1.3, 6)
		"postman":
			# a red cap with a peak over a light face, two dark eyes
			_b_disc(c + Vector2(0, 0.08) * s, s * 0.86, Color(0.86, 0.66, 0.52), 1.0, 1.05, 14)
			_b_disc(c + Vector2(0, -0.55) * s, 0.8 * s, Color(0.16, 0.19, 0.32), 1.0, 0.5, 12)
			_b_rect(Rect2(c + Vector2(-0.9, -0.45) * s, Vector2(1.6, 0.18) * s), Color(0.16, 0.19, 0.32))
			_b_disc(c + Vector2(0, -0.62) * s, 0.13 * s, Color(1.0, 0.8, 0.4), 1.0, 1.0, 6)
			_b_disc(c + Vector2(-0.3, 0.0) * s, 0.12 * s, Color(0.1, 0.07, 0.05), 1.0, 1.3, 6)
			_b_disc(c + Vector2(0.3, 0.0) * s, 0.12 * s, Color(0.1, 0.07, 0.05), 1.0, 1.3, 6)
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
		"over_wall":
			# a ball over a wall
			_b_disc(c + Vector2(0.1, -0.35) * s, 0.38 * s, col, 1.0, 1.0, 14)
			_b_line(c + Vector2(-0.85, 0.45) * s, c + Vector2(0.85, 0.45) * s, s * 0.32, col)
		_:
			super(id, c, s, col)

# ---------------------------------------------------------------- the sniff button (third pass)
## SNIFF: into the dog's own eyes to see smells (hide and seek's cat). A small round
## button left of Jump, low and clear of the middle of the picture.
## (brief 131, asked by the DOG lane) Sniff lives in the Actions panel (`add_action`), not on the screen:
## the screen keeps the stick, Bark, Jump and the paw. SNIFF_ON_SCREEN brings the old round button back.
const SNIFF_ON_SCREEN := false
func layout_for(w: float, h: float) -> Dictionary:
	var L: Dictionary = super(w, h)
	var B: Dictionary = L["buttons"]
	if not SNIFF_ON_SCREEN and has_method("add_action"):
		return L
	if h > w:
		B["sniff"] = [Vector2(w - 250, h - 52), 27.0]
	else:
		B["sniff"] = [Vector2(w - 244, h - 46), 27.0]
	return L

var sniff_on := false
func _draw_button(id: String) -> void:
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
