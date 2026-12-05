class_name StoryDream
extends CanvasLayer
## THE DREAM (STORY lane, step 10): the one strange thing in the game. About ten seconds after the
## picture has closed like an eye; ANY touch, click or key ends it. Nothing frightening.
## Her blanket from the basket becomes a flying carpet and lifts her over the roofs of the corner
## at dusk; the old lady's plate is the moon, with the sausages coiled on it; the washing line
## floats up with its socks like balloons; sausages drift by like little clouds. ONE thing comes from
## her evening (`detail`): caught, a finger wags from a cloud (no words); away unseen, the plate-moon
## winks at her; each friend she said hello to tonight is a star with their face; a friend cat
## naps on the moon's rim. Drawn in 2D over the closed lids: a handful of draw calls, no 3D.
## The WORLD lane may give it a 3D look called `dream` later; this is the drawn one.

const LEN := 10.0
var t := 0.0
var done := false
var skipped := false
var detail := {}                 # {"tut": bool, "away": bool, "friends": [roles], "cat": bool}
var c: Control
var _stars: Array = []

var _had_3d := false

func _ready() -> void:
	layer = 60
	name = "Dream"
	_had_3d = not get_viewport().disable_3d
	get_viewport().disable_3d = true          # the world is hidden under the dream: no need to draw it
	c = Control.new()
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_IGNORE
	c.draw.connect(_draw_dream)
	add_child(c)
	var rng := RandomNumberGenerator.new()
	rng.seed = 11
	for i in 34:
		_stars.append([rng.randf(), rng.randf() * 0.55, rng.randf_range(1.0, 2.4), rng.randf() * TAU])

func _exit_tree() -> void:
	if _had_3d:
		get_viewport().disable_3d = false

func _process(dt: float) -> void:
	if done:
		return
	t += dt
	if t >= LEN:
		done = true
	if done and _had_3d:
		get_viewport().disable_3d = false     # the world back the moment the dream is over (the lids open on it)
		_had_3d = false
	c.queue_redraw()

func _input(ev: InputEvent) -> void:
	if done or t < 0.3:
		return
	if StoryEvening._is_touch(ev):
		skip()
		get_viewport().set_input_as_handled()

func skip() -> void:
	done = true
	skipped = true
	if _had_3d:
		get_viewport().disable_3d = false
		_had_3d = false

## Everything is drawn as ONE triangle list (RenderingServer.canvas_item_add_triangle_array) plus a few
## strings: a handful of draw calls (drawn shape by shape it was about 95: the sheet of 5 Dec).
var _pts := PackedVector2Array()
var _cols := PackedColorArray()
var _idx := PackedInt32Array()

func _v(p: Vector2, col: Color) -> int:
	_pts.append(p)
	_cols.append(col)
	return _pts.size() - 1

func _tri(a: Vector2, b: Vector2, c2: Vector2, col: Color) -> void:
	_idx.append_array([_v(a, col), _v(b, col), _v(c2, col)])

func _quad(a: Vector2, b: Vector2, c2: Vector2, d: Vector2, ca: Color, cb: Color, cc: Color, cd: Color) -> void:
	var i0 := _v(a, ca)
	var i1 := _v(b, cb)
	var i2 := _v(c2, cc)
	var i3 := _v(d, cd)
	_idx.append_array([i0, i1, i2, i0, i2, i3])

func _rect(r: Rect2, col: Color) -> void:
	_quad(r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y), col, col, col, col)

func _circle(cc: Vector2, r: float, col: Color, seg := 16) -> void:
	var c0 := _v(cc, col)
	var first := -1
	var prev := -1
	for k in seg:
		var a := TAU * k / seg
		var i := _v(cc + Vector2(cos(a), sin(a)) * r, col)
		if prev >= 0:
			_idx.append_array([c0, prev, i])
		else:
			first = i
		prev = i
	_idx.append_array([c0, prev, first])

func _line(a: Vector2, b: Vector2, w: float, col: Color) -> void:
	var n := (b - a).orthogonal().normalized() * w * 0.5
	_quad(a + n, b + n, b - n, a - n, col, col, col, col)

func _arc(cc: Vector2, r: float, a0: float, a1: float, w: float, col: Color, seg := 8) -> void:
	for k in seg:
		var p0 := cc + Vector2(cos(lerpf(a0, a1, float(k) / seg)), sin(lerpf(a0, a1, float(k) / seg))) * r
		var p1 := cc + Vector2(cos(lerpf(a0, a1, float(k + 1) / seg)), sin(lerpf(a0, a1, float(k + 1) / seg))) * r
		_line(p0, p1, w, col)

func _fan(pts: Array, col: Color) -> void:
	for k in range(1, pts.size() - 1):
		_tri(pts[0], pts[k], pts[k + 1], col)

func _draw_dream() -> void:
	_pts = PackedVector2Array()
	_cols = PackedColorArray()
	_idx = PackedInt32Array()
	var vs := c.get_viewport_rect().size
	var u := vs.y / 390.0
	var fade := clampf(minf(t / 0.8, (LEN - t) / 0.8), 0.0, 1.0)
	# the sky: violet over a warm rose, one smooth gradient, the colours breathing slowly
	var top := Color(0.2, 0.16, 0.38).lerp(Color(0.26, 0.2, 0.46), 0.5 + 0.5 * sin(t * 0.6))
	var mid := Color(0.55, 0.38, 0.6)
	var bot := Color(0.95, 0.62, 0.6)
	_quad(Vector2.ZERO, Vector2(vs.x, 0), Vector2(vs.x, vs.y * 0.5), Vector2(0, vs.y * 0.5), top, top, mid, mid)
	_quad(Vector2(0, vs.y * 0.5), Vector2(vs.x, vs.y * 0.5), vs, Vector2(0, vs.y), mid, mid, bot, bot)
	# the stars twinkle
	for st in _stars:
		var tw := 0.55 + 0.45 * sin(t * 2.2 + float(st[3]))
		_circle(Vector2(float(st[0]) * vs.x, float(st[1]) * vs.y), float(st[2]) * u, Color(1, 0.97, 0.85, tw), 6)
	# the friends of tonight: stars with their faces, along the top
	var fr: Array = detail.get("friends", [])
	for i in fr.size():
		var p := Vector2(vs.x * (0.14 + 0.1 * i), vs.y * (0.16 + 0.04 * sin(t * 1.3 + i)))
		_star(p, 15.0 * u, Color(1.0, 0.92, 0.55, 0.95))
		_face(str(fr[i]), p, 7.0 * u)
	# THE MOON is her plate: cream, a blue rim, the sausages coiled on it
	var mc := Vector2(vs.x * 0.74, vs.y * 0.28)
	var mr := 58.0 * u
	_circle(mc, mr * 1.25, Color(1.0, 0.95, 0.8, 0.12), 28)
	_circle(mc, mr, Color(0.96, 0.93, 0.85), 28)
	_arc(mc, mr * 0.86, 0.0, TAU, 5.0 * u, Color(0.55, 0.65, 0.85), 28)
	for k in 9:
		var a := k * 0.72 + t * 0.15
		var rr := mr * (0.2 + k * 0.055)
		_circle(mc + Vector2(cos(a), sin(a)) * rr, 8.5 * u, Color(0.78, 0.4, 0.36), 10)
		_circle(mc + Vector2(cos(a), sin(a)) * rr + Vector2(-2, -2) * u, 3.0 * u, Color(0.92, 0.62, 0.56), 6)
	var ink := Color(0.25, 0.2, 0.2)
	if bool(detail.get("away", false)):
		# away unseen: the plate-moon winks (one eye shut, a smile)
		_circle(mc + Vector2(-20, -18) * u, 5.0 * u, ink, 8)
		_line(mc + Vector2(12, -18) * u, mc + Vector2(28, -18) * u, 3.0 * u, ink)
		_arc(mc + Vector2(2, 14) * u, 18.0 * u, 0.3, PI - 0.3, 3.0 * u, ink, 10)
	if bool(detail.get("cat", false)):
		# a friend cat asleep on the moon's rim: a grey curl, two ears
		var cp := mc + Vector2(-mr * 0.75, -mr * 0.72)
		var grey := Color(0.42, 0.42, 0.46)
		_circle(cp, 13.0 * u, grey, 12)
		_tri(cp + Vector2(-9, -8) * u, cp + Vector2(-4, -19) * u, cp + Vector2(0, -9) * u, grey)
		_tri(cp + Vector2(2, -9) * u, cp + Vector2(7, -19) * u, cp + Vector2(11, -7) * u, grey)
		_arc(cp + Vector2(0, 3) * u, 7.0 * u, 0.2, PI - 0.2, 1.6 * u, Color(0.2, 0.2, 0.24), 6)
	if bool(detail.get("tut", false)):
		# caught: a soft cloud, and from it a finger wags, side to side (no words)
		var cc := Vector2(vs.x * 0.3, vs.y * 0.26)
		for o in [Vector2(-30, 6), Vector2(0, -6), Vector2(30, 6), Vector2(-12, 12), Vector2(14, 14)]:
			_circle(cc + o * u, 22.0 * u, Color(0.98, 0.96, 1.0, 0.95), 14)
		var wag := sin(t * 7.0) * 0.45
		var base := cc + Vector2(0, 30) * u
		var tip := base + Vector2(sin(wag), -cos(wag)) * -36.0 * u
		var skin := Color(0.95, 0.8, 0.7)
		_line(base, tip, 10.0 * u, skin)
		_circle(tip, 5.0 * u, skin, 8)
		_circle(base, 10.0 * u, skin, 10)
	# the roofs of the corner far below, gliding past (she is flying)
	var roof_y := vs.y * 0.86
	var scroll := fposmod(t * 40.0 * u, 160.0 * u)
	var x := -scroll - 160.0 * u
	var i2 := 0
	var col := Color(0.16, 0.14, 0.3)
	while x < vs.x + 160.0 * u:
		var w := (120.0 + 30.0 * (i2 % 3)) * u
		var h := (36.0 + 14.0 * ((i2 * 7) % 3)) * u
		_rect(Rect2(x, roof_y - h * 0.4, w, vs.y - roof_y + h * 0.4), col)
		_tri(Vector2(x - 6 * u, roof_y - h * 0.4), Vector2(x + w * 0.5, roof_y - h), Vector2(x + w + 6 * u, roof_y - h * 0.4), col)
		_rect(Rect2(x + w * 0.7, roof_y - h * 1.05, 12 * u, h * 0.5), col)
		_rect(Rect2(x + w * 0.25, roof_y - h * 0.1, 10 * u, 12 * u), Color(1.0, 0.85, 0.45, 0.9))
		x += w + 40.0 * u
		i2 += 1
	# the washing line floats up, its socks like balloons
	var lx := vs.x * 0.12 + sin(t * 0.7) * 10 * u
	var ly := vs.y * (0.62 - t * 0.012)
	_line(Vector2(lx, ly), Vector2(lx + 220 * u, ly - 30 * u), 1.5 * u, Color(0.95, 0.95, 0.95, 0.8))
	for k in 4:
		var sp := Vector2(lx + (30 + k * 50) * u, ly - (4 + k * 7) * u)
		var sc: Color = [Color(0.9, 0.3, 0.3), Color(0.3, 0.6, 0.9), Color(0.95, 0.8, 0.25), Color(0.5, 0.8, 0.45)][k]
		_rect(Rect2(sp.x - 6 * u, sp.y, 12 * u, 22 * u), sc)
		_rect(Rect2(sp.x - 6 * u, sp.y + 16 * u, 18 * u, 8 * u), sc)
	# sausages drift by like little clouds
	var saus := Color(0.78, 0.4, 0.36)
	for k in 3:
		var sx := fposmod(vs.x * (0.3 + k * 0.33) - t * (22 + k * 9) * u, vs.x + 60 * u) - 30 * u
		var sy := vs.y * (0.45 + 0.08 * k) + sin(t * 1.4 + k) * 6 * u
		_line(Vector2(sx - 14 * u, sy), Vector2(sx + 14 * u, sy), 11.0 * u, saus)
		_circle(Vector2(sx - 14 * u, sy), 5.5 * u, saus, 8)
		_circle(Vector2(sx + 14 * u, sy), 5.5 * u, saus, 8)
	# HER, on her blanket: a ginger dog with floppy ears, asleep and smiling, the tartan rippling
	var dc := Vector2(vs.x * (0.36 + 0.03 * sin(t * 0.5)), vs.y * (0.55 + 0.03 * sin(t * 1.1)))
	var red := Color(0.72, 0.18, 0.16)
	for k in 12:
		var fa := -70.0 + k * 140.0 / 12.0
		var fb := -70.0 + (k + 1) * 140.0 / 12.0
		var wa := 6 * sin(t * 3.0 + k * 0.7)
		var wb := 6 * sin(t * 3.0 + (k + 1) * 0.7)
		_quad(dc + Vector2(fa, 24 + wa) * u, dc + Vector2(fb, 24 + wb) * u, dc + Vector2(fb, 34 + wb) * u, dc + Vector2(fa, 34 + wa) * u, red, red, red, red)
		if k % 3 == 1:
			_line(dc + Vector2(fa, 24 + wa) * u, dc + Vector2(fa, 34 + wa) * u, 3.0 * u, Color(0.2, 0.32, 0.24))
	var ginger := Color(0.88, 0.52, 0.24)
	var cream := Color(0.98, 0.88, 0.72)
	var dark := Color(0.2, 0.14, 0.12)
	var tail := dc + Vector2(-36, -10 + 6 * sin(t * 5.0)) * u
	_line(dc + Vector2(-30, 2) * u, tail, 7.0 * u, ginger)
	_circle(dc + Vector2(-8, 8) * u, 30.0 * u, ginger, 20)                    # body, curled
	_circle(dc + Vector2(22, 0) * u, 19.0 * u, ginger, 16)                    # head
	_circle(dc + Vector2(32, 6) * u, 9.0 * u, cream, 10)                      # muzzle
	_circle(dc + Vector2(38, 3) * u, 3.5 * u, dark, 8)                        # nose
	var ear := 0.3 * sin(t * 4.0)
	_tri(dc + Vector2(10, -14) * u, dc + Vector2(4 - 10 * ear, 14) * u, dc + Vector2(16, 6) * u, Color(0.62, 0.32, 0.14))
	_arc(dc + Vector2(24, -3) * u, 4.0 * u, 0.2, PI - 0.2, 1.8 * u, dark, 6)   # a shut eye, smiling
	# the lids: the dream fades up from the closed eye and back into it
	if fade < 1.0:
		_rect(Rect2(Vector2.ZERO, vs), Color(0.04, 0.03, 0.05, 1.0 - fade))
	RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), _idx, _pts, _cols)
	# a few Zs drifting up, and after a moment a small hint that a touch wakes her
	if fade > 0.5:
		for k in 3:
			var zt := fposmod(t * 0.6 + k * 0.33, 1.0)
			var zp := dc + Vector2(34 + zt * 20, -26 - zt * 50) * u
			c.draw_string(ThemeDB.fallback_font, zp, "z", HORIZONTAL_ALIGNMENT_LEFT, -1, int((12 + zt * 8) * u), Color(1, 1, 1, 0.8 * (1.0 - zt)))
		if t > 2.0:
			var f := ThemeDB.fallback_font
			var fs := int(13 * u)
			var txt := "Touch to wake"
			var tw := f.get_string_size(txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
			c.draw_string(f, Vector2(vs.x - tw - 18 * u, vs.y - 16 * u), txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(1, 1, 1, 0.55))

func _star(p: Vector2, r: float, col: Color) -> void:
	var cc := _v(p, col)
	var ids: Array = []
	for k in 10:
		var a := -PI * 0.5 + k * PI / 5.0
		var rr := r if k % 2 == 0 else r * 0.45
		ids.append(_v(p + Vector2(cos(a), sin(a)) * rr, col))
	for k in 10:
		_idx.append_array([cc, ids[k], ids[(k + 1) % 10]])

func _face(who: String, p: Vector2, s2: float) -> void:
	var skin := {"child": Color(0.55, 0.36, 0.25), "postman": Color(0.86, 0.66, 0.52), "old_lady": Color(0.95, 0.8, 0.7)}
	var ink := Color(0.2, 0.15, 0.1)
	_circle(p, s2, skin.get(who, Color(0.95, 0.85, 0.7)), 12)
	_circle(p + Vector2(-0.35, -0.1) * s2, 0.14 * s2, ink, 6)
	_circle(p + Vector2(0.35, -0.1) * s2, 0.14 * s2, ink, 6)
	_arc(p + Vector2(0, 0.15) * s2, 0.4 * s2, 0.3, PI - 0.3, 0.12 * s2, ink, 6)

func snapshot() -> Dictionary:
	return {"t": snappedf(t, 0.1), "done": done, "skipped": skipped, "detail": detail}
