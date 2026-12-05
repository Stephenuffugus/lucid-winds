extends CanvasLayer
## Touch controls (the Simple Controls preset: a stick under the left thumb,
## big buttons under the right) and the small HUD: the goal tracker, the stick
## hint for the first seconds, the turn prompt, the keyboard line, the end card.
## Everything is drawn in code. Sizes are in CSS pixels times the page's pixel
## ratio, so a button is the same size on every phone. Touch targets >= 48 px.

signal pressed(id: String)
signal orbit(dx: float, dy: float)

const C_INK := Color(0.98, 0.94, 0.86)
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
## The hello button (the hello contract, 5 Dec): ONE paw that appears while the
## dog has someone in reach (dog.greet_near) and goes when she leaves. It shares
## the Turn button's place (Turn shows only with a long thing in her mouth; the
## paw wins that place while it is up, except while the loaf is stuck at the gap).
## Pressing it calls the dog's say_hello() directly, so every scene that uses
## these controls has it without a line of its own. The picture: a paw print and
## a small sign for what the one in reach offers (pat a heart, play a ball, give
## an open hand, ask a question mark).
var dog_ref: Node = null
var hello_on := false
var hello_kind := ""
var hello_pop := 0.0             # seconds since the paw appeared (it pops in, then pulses a little)
var hello_giving := false        # she carries a thing and is within Give's reach: the paw says Give
## 5 Dec (the lens rests behind her): seconds since the player last touched the
## screen, pressed a key or a mouse button, or moved a pad's stick. The camera reads
## it (group "bb_controls") so the portrait waits for a screen left alone.
var touch_age := 99.0

func _ready() -> void:
	layer = 5
	add_to_group("bb_controls")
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
	var L := layout_for(vs.x / u, vs.y / u)
	stick_home = L["stick"]
	var B: Dictionary = L["buttons"]
	buttons.clear()
	for k in B:
		buttons[k] = {"c": B[k][0] * u, "r": B[k][1] * u}
	stick_home *= u
	stick_r = float(L["stick_r"]) * u
	_layout_n += 1
	if stick_idx < 0:
		stick_origin = stick_home
		stick_pos = stick_home

var _layout_n := 0

## Where the stick and the buttons go on a screen of w x h CSS pixels:
## {"stick": centre, "stick_r", "buttons": {id: [centre, radius]}}. The buttons
## are a small cluster in the bottom right corner and the stick sits bottom left,
## so the middle of the picture, where the dog is, stays clear; every button is
## whole on screen from 568 x 320 up (the Sit button too). Touch areas are the
## drawn circle plus 8 px, never under 48 px across (_hit_button).
func layout_for(w: float, h: float) -> Dictionary:
	var B := {}
	var st: Vector2
	if h > w:
		st = Vector2(92, h - 124)
		B["grab"] = [Vector2(w - 72, h - 86), 36.0]
		B["jump"] = [Vector2(w - 166, h - 58), 29.0]
		B["bark"] = [Vector2(w - 58, h - 180), 29.0]
		B["run"] = [Vector2(w - 152, h - 150), 29.0]
		B["sit"] = [Vector2(w - 58, h - 262), 27.0]
		B["turn"] = [Vector2(w - 156, h - 240), 31.0]
		B["hello"] = [Vector2(w - 156, h - 240), 34.0]
	else:
		st = Vector2(112, h - 104)
		B["grab"] = [Vector2(w - 70, h - 70), 36.0]
		B["jump"] = [Vector2(w - 160, h - 50), 29.0]
		B["bark"] = [Vector2(w - 56, h - 160), 29.0]
		B["run"] = [Vector2(w - 142, h - 136), 29.0]
		B["sit"] = [Vector2(w - 56, h - 236), 27.0]
		B["turn"] = [Vector2(w - 150, h - 222), 31.0]
		B["hello"] = [Vector2(w - 150, h - 222), 34.0]
	return {"stick": st, "stick_r": 58.0, "buttons": B}

## The part of a w x h screen clear of the stick, every button and every strip
## (the goal strip and the page line along the top, a lane's mission panel at
## the top left): where the dog must sit at rest (brief 79).
func clear_rect(w: float, h: float) -> Rect2:
	var L := layout_for(w, h)
	var st: Vector2 = L["stick"]
	var x0: float = st.x + float(L["stick_r"]) + 8.0
	var x1 := w
	for id in L["buttons"]:
		var b: Array = L["buttons"][id]
		x1 = minf(x1, (b[0] as Vector2).x - float(b[1]) - 8.0)
	var y0 := h * (0.3 if h > w else 0.3)
	return Rect2(x0, y0, maxf(x1 - x0, 0.0), h - 4.0 - y0)

## Buttons that share one place and never show together.
const SHARED := [["turn", "hello"]]

func button_visible(id: String) -> bool:
	if id == "hello":
		return hello_on and not (can_turn and turn_prompt)
	if id == "turn":
		return can_turn and not button_visible("hello")
	return true

## The player's dog: the scene's own `dog` (main, street, town, story), else the
## first in the group player_dog.
func _the_dog() -> Node:
	if dog_ref != null and is_instance_valid(dog_ref) and dog_ref.is_inside_tree():
		return dog_ref
	dog_ref = null
	var par := get_parent()
	var d = par.get("dog") if par != null else null
	if d is Node and is_instance_valid(d) and (d as Node).has_method("say_hello"):
		dog_ref = d
	elif is_inside_tree():
		dog_ref = get_tree().get_first_node_in_group("player_dog")
	return dog_ref

func _say_hello() -> void:
	var d := _the_dog()
	if d != null and d.has_method("say_hello"):
		d.say_hello()

func _hit_button(p: Vector2) -> String:
	for id in buttons:
		if not button_visible(id):
			continue
		var b: Dictionary = buttons[id]
		# the hit area is a little larger than the drawing (and never under 48 px)
		var r: float = maxf(b["r"] + 8.0 * u, 26.0 * u)
		if p.distance_to(b["c"]) <= r:
			return id
	return ""

func _input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch or ev is InputEventScreenDrag or (ev is InputEventKey and ev.pressed) \
			or (ev is InputEventMouseButton and ev.pressed) or (ev is InputEventJoypadMotion and absf(ev.axis_value) > 0.3) \
			or (ev is InputEventJoypadButton and ev.pressed):
		touch_age = 0.0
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
				if id == "hello":
					_say_hello()
				else:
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
	touch_age += dt
	var d := _the_dog()
	var was := hello_on
	hello_on = d != null and d.get("greet_near") != null
	hello_kind = d.greet_kind() if hello_on else ""
	hello_giving = hello_on and hello_kind == "give" and d.get("carrying") != null
	hello_pop = hello_pop + dt if (hello_on and was) else 0.0
	if keys_seen:
		key_line_t += dt
	canvas.queue_redraw()

# ---------------------------------------------------------------- drawing
# Light controls (4 Dec afternoon): thin pale outlines round a soft see-through
# fill (a dark tint at 20 %, so the game shows through and a pale icon still
# reads over a white road line), with a dark halo outside the outline. Every shape the controls and the goal tracker draw goes into ONE
# triangle array (one draw call); the labels follow as one run of text. The
# buttons' shapes are kept and only rebuilt when something on them changes.
const C_FILL := Color(0.1, 0.08, 0.06, 0.2)
const C_LINE := Color(1.0, 0.96, 0.88, 0.8)
const C_HALO := Color(0.06, 0.04, 0.03, 0.34)
## A thin dark edge on both sides of every pale outline (4 Dec evening): the
## pale line reads on dark ground, the dark edges on a pale road or a white line.
const C_EDGE := Color(0.05, 0.035, 0.025, 0.72)
const C_EDGE_IN := Color(0.05, 0.035, 0.025, 0.42)
const C_ICON := Color(1.0, 0.97, 0.9, 0.95)
const C_DOWN := Color(1.0, 0.85, 0.5, 0.4)
var _kp := PackedVector2Array()
var _kc := PackedColorArray()
var _ki := PackedInt32Array()
var _labels: Array = []            # [text, baseline position, font size], after the shapes
var _kcache := {}

func _on_draw() -> void:
	var vs := canvas.get_viewport_rect().size
	_kp = PackedVector2Array()
	_kc = PackedColorArray()
	_ki = PackedInt32Array()
	_labels = []
	if touch_mode:
		_k_buttons()
		_draw_stick()
	_draw_goals(vs)
	if hello_on and not touch_mode:
		_draw_hello_key(vs)
	_k_flush()
	if not _labels.is_empty():
		for pass_i in 2:              # a 1 px dark shadow under every label, then the labels
			for l in _labels:
				var pos: Vector2 = l[1]
				if pass_i == 0:
					canvas.draw_string(font, pos + Vector2(0, 1) * u, l[0], HORIZONTAL_ALIGNMENT_LEFT, -1, l[2], Color(0, 0, 0, 0.45))
				else:
					canvas.draw_string(font, pos, l[0], HORIZONTAL_ALIGNMENT_LEFT, -1, l[2], C_ICON)
	if not touch_mode and key_line_t < 25.0:
		var line := "Move: WASD   Run: Shift   Grab or drop: E   Jump: Space   Bark: Q   Sit: R"
		var fs := int(13 * u)
		var tw := font.get_string_size(line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
		var a := clampf((25.0 - key_line_t) / 3.0, 0.0, 1.0)
		var pos2 := Vector2((vs.x - tw) * 0.5, vs.y - 16 * u)
		canvas.draw_rect(Rect2(pos2.x - 10 * u, pos2.y - fs - 6 * u, tw + 20 * u, fs + 14 * u), Color(0.08, 0.06, 0.05, 0.55 * a))
		canvas.draw_string(font, pos2, line, HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color(C_INK, a))
	if turn_prompt and not touch_mode:
		var s := "Press T to turn the loaf"
		var fs2 := int(16 * u)
		var tw2 := font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2).x
		var p2 := Vector2((vs.x - tw2) * 0.5, vs.y * 0.7)
		canvas.draw_rect(Rect2(p2.x - 12 * u, p2.y - fs2 - 8 * u, tw2 + 24 * u, fs2 + 18 * u), Color(0.1, 0.07, 0.05, 0.7))
		canvas.draw_string(font, p2, s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs2, C_HOT)
	if won:
		_draw_end(vs)

## The buttons' shapes and labels, from the kept copy unless something changed.
func _k_buttons() -> void:
	var key := str([carrying, run_on, held.keys(), can_turn, u, _layout_n, button_visible("hello"), hello_kind, hello_giving, snappedf(minf(hello_pop, 0.25), 0.05)])
	if _kcache.get("key", "") != key:
		for id in buttons:
			if button_visible(id):
				_draw_button(id)
		_kcache = {"key": key, "p": _kp.duplicate(), "c": _kc.duplicate(), "i": _ki.duplicate(), "l": _labels.duplicate()}
	else:
		_kp = (_kcache["p"] as PackedVector2Array).duplicate()
		_kc = (_kcache["c"] as PackedColorArray).duplicate()
		_ki = (_kcache["i"] as PackedInt32Array).duplicate()
		_labels = (_kcache["l"] as Array).duplicate()
	if button_visible("hello") and buttons.has("hello"):
		# the paw's soft pulse: strong for its first two seconds, then a slow glow
		var bh: Dictionary = buttons["hello"]
		var ph := 0.5 + 0.5 * sin(t * (6.0 if hello_pop < 2.0 else 3.0))
		var str_a := 0.6 if hello_pop < 2.0 else 0.3
		_k_ring(bh["c"], float(bh["r"]) * _pop_s() + (4.0 + 6.0 * ph) * u, 2.4 * u, Color(1.0, 0.82, 0.42, str_a * ph))
	if button_visible("turn") and buttons.has("turn"):
		var b: Dictionary = buttons["turn"]
		var pulse := 0.5 + 0.5 * sin(t * 6.0)
		_k_ring(b["c"], float(b["r"]) + (4.0 + 5.0 * pulse) * u, 2.0 * u, Color(1.0, 0.8, 0.35, 0.55 * pulse))

func _k_flush() -> void:
	if not _ki.is_empty():
		RenderingServer.canvas_item_add_triangle_array(canvas.get_canvas_item(), _ki, _kp, _kc)
	_kp = PackedVector2Array()
	_kc = PackedColorArray()
	_ki = PackedInt32Array()

## A filled disc with a 1 px soft edge.
func _k_disc(c: Vector2, r: float, col: Color, seg := 24) -> void:
	var n := _kp.size()
	_kp.append(c)
	_kc.append(col)
	var clear := Color(col, 0.0)
	for i in seg:
		var d := Vector2.from_angle(TAU * i / seg)
		_kp.append(c + d * r)
		_kp.append(c + d * (r + 1.0 * u))
		_kc.append_array([col, clear])
	for i in seg:
		var a := n + 1 + i * 2
		var b := n + 1 + ((i + 1) % seg) * 2
		_ki.append_array([n, a, b, a, a + 1, b, b, a + 1, b + 1])

## An arc (or a whole ring) of width w, soft on both edges.
func _k_arc(c: Vector2, r: float, a0: float, a1: float, w: float, col: Color, seg := 32) -> void:
	var n := _kp.size()
	var clear := Color(col, 0.0)
	var f := 1.0 * u
	for i in seg + 1:
		var d := Vector2.from_angle(lerpf(a0, a1, float(i) / seg))
		_kp.append_array([c + d * (r + w * 0.5 + f), c + d * (r + w * 0.5), c + d * (r - w * 0.5), c + d * (r - w * 0.5 - f)])
		_kc.append_array([clear, col, col, clear])
	for i in seg:
		var a := n + i * 4
		var b := a + 4
		for k in 3:
			_ki.append_array([a + k, b + k, a + k + 1, a + k + 1, b + k, b + k + 1])

func _k_ring(c: Vector2, r: float, w: float, col: Color, seg := 32) -> void:
	_k_arc(c, r, 0.0, TAU, w, col, seg)

## A stroke from a to b, w wide, soft on both sides, with round-ish caps.
func _k_line(a: Vector2, b: Vector2, w: float, col: Color) -> void:
	var d := b - a
	if d.length() < 0.001:
		return
	var nrm := Vector2(-d.y, d.x).normalized()
	var ex := d.normalized() * w * 0.35
	var h := w * 0.5
	var f := 1.0 * u
	var clear := Color(col, 0.0)
	var n := _kp.size()
	var pa := a - ex
	var pb := b + ex
	_kp.append_array([pa + nrm * (h + f), pa + nrm * h, pa - nrm * h, pa - nrm * (h + f),
		pb + nrm * (h + f), pb + nrm * h, pb - nrm * h, pb - nrm * (h + f)])
	_kc.append_array([clear, col, col, clear, clear, col, col, clear])
	for k in 3:
		_ki.append_array([n + k, n + 4 + k, n + k + 1, n + k + 1, n + 4 + k, n + 5 + k])

func _k_poly(pts: PackedVector2Array, w: float, col: Color) -> void:
	for i in pts.size() - 1:
		_k_line(pts[i], pts[i + 1], w, col)

func _k_rect(r: Rect2, col: Color) -> void:
	var n := _kp.size()
	_kp.append_array([r.position, Vector2(r.end.x, r.position.y), r.end, Vector2(r.position.x, r.end.y)])
	_kc.append_array([col, col, col, col])
	_ki.append_array([n, n + 1, n + 2, n, n + 2, n + 3])

func _draw_goals(vs: Vector2) -> void:
	# three outlines across the top, filled as each food reaches the bed
	var cx := vs.x * 0.5
	# upright, the page's "In development" line sits top left: drop below it
	var y := (52.0 if vs.y > vs.x else 30.0) * u
	var gap := 64.0 * u
	_k_rect(Rect2(cx - gap * 1.6, y - 20 * u, gap * 3.2, 40 * u), Color(0.08, 0.06, 0.05, 0.3))
	# loaf
	var lc := Color(1.0, 0.78, 0.3)
	_pill(Vector2(cx - gap, y), 22 * u, 7 * u, lc, goals["loaf"])
	# sausages: a chain of four beads
	var sc := Color(1.0, 0.5, 0.55)
	for i in 4:
		var p := Vector2(cx - 15 * u + i * 10 * u, y + sin(i * 1.4) * 3 * u)
		if goals["sausages"]:
			_k_disc(p, 5.5 * u, sc, 12)
		else:
			_k_ring(p, 5.5 * u, 2.0 * u, sc, 12)
	# platter with its three buns
	var pc := Color(0.55, 0.8, 1.0)
	var pp := Vector2(cx + gap, y)
	_k_ring(pp, 15 * u, 2.0 * u, pc, 24)
	var n: int = goals["platter"]
	var bo := [Vector2(-6, 3), Vector2(6, 3), Vector2(0, -6)]
	for i in 3:
		var bp: Vector2 = pp + bo[i] * u
		if i < n:
			_k_disc(bp, 4.0 * u, lc, 10)
		else:
			_k_ring(bp, 4.0 * u, 1.5 * u, Color(lc, 0.8), 10)

func _pill(c: Vector2, hw: float, hh: float, col: Color, filled: bool) -> void:
	var pts := PackedVector2Array()
	for i in 13:
		var a := PI * 0.5 + PI * i / 12.0
		pts.append(c + Vector2(-hw + hh, 0) + Vector2(cos(a), sin(a)) * hh)
	for i in 13:
		var a := -PI * 0.5 + PI * i / 12.0
		pts.append(c + Vector2(hw - hh, 0) + Vector2(cos(a), sin(a)) * hh)
	if filled:
		var tri := Geometry2D.triangulate_polygon(pts)
		var n := _kp.size()
		_kp.append_array(pts)
		for i in pts.size():
			_kc.append(col)
		for k in tri:
			_ki.append(n + k)
	else:
		pts.append(pts[0])
		_k_poly(pts, 2.0 * u, col)

func _draw_stick() -> void:
	var o := stick_origin
	_k_disc(o, stick_r, Color(0.1, 0.08, 0.06, 0.1), 36)
	_k_ring(o, stick_r + 2.6 * u, 3.0 * u, C_HALO, 40)
	_k_ring(o, stick_r + 1.4 * u, 1.2 * u, Color(C_EDGE, 0.55), 40)
	_k_ring(o, stick_r, 1.5 * u, Color(C_LINE, 0.6), 40)
	var k := stick_pos
	if stick_idx < 0:
		k = o
	_k_disc(k, 24 * u, Color(1.0, 0.97, 0.9, 0.3), 24)
	_k_ring(k, 25.4 * u, 1.2 * u, C_EDGE, 28)
	_k_ring(k, 24 * u, 1.5 * u, C_LINE, 28)
	if not stick_used:
		# the first seconds: a thumb drawing that slides up from the stick
		var ph := fposmod(t, 1.6) / 1.6
		var tp := o + Vector2(0, -stick_r * 0.9 * sin(ph * PI))
		_k_disc(tp, 15 * u, Color(1.0, 0.85, 0.55, 0.6 * (1.0 - ph * 0.5)), 18)
		for i in 3:
			var ap := o + Vector2(0, -stick_r - 12 * u - i * 9 * u)
			var a := clampf(sin(t * 4.0 - i * 0.9) * 0.5 + 0.5, 0.0, 1.0)
			_k_poly(PackedVector2Array([ap + Vector2(-8, 5) * u, ap, ap + Vector2(8, 5) * u]), 2.5 * u, Color(C_HOT, a))

## The paw pops in: 0.6 of its size to 1.08 and back to 1 in a quarter second.
func _pop_s() -> float:
	var k := clampf(hello_pop / 0.25, 0.0, 1.0)
	return 0.6 + 0.4 * k + 0.08 * sin(k * PI)

func _draw_button(id: String) -> void:
	var b: Dictionary = buttons[id]
	var c: Vector2 = b["c"]
	var r: float = b["r"]
	if id == "hello":
		r *= _pop_s()
	var face := C_FILL
	var line := C_LINE
	if held.has(id):
		face = C_DOWN
	if id == "run" and run_on:
		face = Color(1.0, 0.72, 0.35, 0.34)
		line = Color(1.0, 0.82, 0.45, 0.95)
	if id == "turn":
		face = Color(1.0, 0.7, 0.3, 0.32)
		line = Color(1.0, 0.82, 0.45, 0.95)
	if id == "hello":
		face = Color(1.0, 0.76, 0.38, 0.42) if not held.has(id) else Color(1.0, 0.86, 0.5, 0.6)
		line = Color(1.0, 0.86, 0.5, 1.0)
	_k_disc(c, r, face, 28)
	_k_ring(c, r + 2.6 * u, 3.0 * u, C_HALO, 36)
	_k_ring(c, r + 1.5 * u, 1.3 * u, C_EDGE, 36)
	_k_ring(c, r - 1.5 * u, 1.1 * u, C_EDGE_IN, 36)
	_k_ring(c, r, 1.6 * u, line, 36)
	var ic0 := c + Vector2(0, -6 * u) * (r / 36.0)
	var s := r / 40.0
	var w := 2.4 * u
	var k := u * s
	# the icon twice: a dark shadow 1 px down, then the pale icon (one draw call still)
	for pass_i in 2:
		var col := Color(0.05, 0.03, 0.02, 0.55) if pass_i == 0 else C_ICON
		var ic := ic0 + (Vector2(0, 1.2) * u if pass_i == 0 else Vector2.ZERO)
		match id:
			"grab":
				if carrying:
					# down arrow onto a line: put down
					_k_line(ic + Vector2(0, -15) * k, ic + Vector2(0, 7) * k, w, col)
					_k_poly(PackedVector2Array([ic + Vector2(-9, -1) * k, ic + Vector2(0, 8) * k, ic + Vector2(9, -1) * k]), w, col)
					_k_line(ic + Vector2(-15, 14) * k, ic + Vector2(15, 14) * k, w, col)
				else:
					# a bone outline: something to carry
					_k_line(ic + Vector2(-11, -2.5) * k, ic + Vector2(11, -2.5) * k, w, col)
					_k_line(ic + Vector2(-11, 2.5) * k, ic + Vector2(11, 2.5) * k, w, col)
					for sx in [-1.0, 1.0]:
						_k_arc(ic + Vector2(14 * sx, -4.5) * k, 4.6 * k, 0.0, TAU, w * 0.9, col, 12)
						_k_arc(ic + Vector2(14 * sx, 4.5) * k, 4.6 * k, 0.0, TAU, w * 0.9, col, 12)
			"jump":
				_k_line(ic + Vector2(0, 11) * k, ic + Vector2(0, -13) * k, w, col)
				_k_poly(PackedVector2Array([ic + Vector2(-9, -3) * k, ic + Vector2(0, -13) * k, ic + Vector2(9, -3) * k]), w, col)
				_k_line(ic + Vector2(-13, 14) * k, ic + Vector2(13, 14) * k, w * 0.8, col)
			"bark":
				_k_disc(ic + Vector2(-12, 0) * k, 4.0 * k, col, 10)
				for i in 3:
					_k_arc(ic + Vector2(-12, 0) * k, (9 + i * 7) * k, -0.8, 0.8, w * 0.8, col, 8)
			"run":
				for i in 3:
					var yy := -8.0 + i * 8.0
					_k_line(ic + Vector2(-15.0 + i * 3.0, yy) * k, ic + Vector2(1.0, yy) * k, w * 0.8, col)
				_k_poly(PackedVector2Array([ic + Vector2(6, -10) * k, ic + Vector2(15, 0) * k, ic + Vector2(6, 10) * k]), w, col)
			"sit":
				_k_arc(ic + Vector2(0, 2) * k, 11 * k, PI, TAU, w, col, 12)
				_k_line(ic + Vector2(-15, 10) * k, ic + Vector2(15, 10) * k, w, col)
			"turn":
				_k_arc(ic, 13 * k, -2.6, 1.9, w, col, 16)
				var tip := ic + Vector2(cos(1.9), sin(1.9)) * 13 * k
				_k_poly(PackedVector2Array([tip + Vector2(-8, -4) * k, tip, tip + Vector2(2, -9) * k]), w, col)
				_k_line(ic + Vector2(-5, -5) * k, ic + Vector2(5, 5) * k, 4.0 * k, C_HOT)
			"hello":
				_k_paw(ic + Vector2(-4, 3) * k * 0.95, k * 0.92, col)
				_k_hello_sign(ic + Vector2(15, -12) * k, k * 1.45, col, "give" if hello_giving else hello_kind)
	var label: String = {"grab": "Drop" if carrying else "Grab", "jump": "Jump", "bark": "Bark", "run": "Run", "sit": "Sit", "turn": "Turn",
		"hello": "Give" if hello_giving else "Hello"}[id]
	var fs := int(12 * u)
	var tw := font.get_string_size(label, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	_labels.append([label, c + Vector2(-tw * 0.5, r * 0.7), fs])

## A paw print: a wide heel pad and four toes in an arc (filled).
func _k_paw(c: Vector2, k: float, col: Color) -> void:
	_k_oval(c + Vector2(0, 6) * k, 9.5 * k, 7.5 * k, col)
	for i in 4:
		var a := lerpf(-2.45, -0.69, i / 3.0)
		var tp := c + Vector2(0, 5) * k + Vector2(cos(a), sin(a)) * 15.5 * k
		_k_oval(tp, 3.6 * k, 4.6 * k, col, a + PI * 0.5)

## The small sign at the paw's top right: pat a heart, play a ball, give an open
## hand (a cup with something over it), ask a question mark.
func _k_hello_sign(c: Vector2, k: float, col: Color, kind: String) -> void:
	match kind:
		"play":
			_k_ring(c, 5.0 * k, 1.8 * k, col, 14)
			_k_arc(c + Vector2(-6.5, 0) * k, 6.0 * k, -0.7, 0.7, 1.4 * k, col, 6)
		"give":
			# a cupped palm (a bowl) with a ball held up in it
			_k_arc(c + Vector2(0, -2) * k, 6.2 * k, 0.15, PI - 0.15, 2.2 * k, col, 10)
			_k_disc(c + Vector2(0, -2.2) * k, 3.1 * k, col, 10)
		"ask":
			_k_arc(c + Vector2(0, -3) * k, 3.8 * k, PI * 1.05, PI * 2.45, 1.9 * k, col, 10)
			_k_line(c + Vector2(0.6, 0.6) * k, c + Vector2(0, 3) * k, 1.9 * k, col)
			_k_disc(c + Vector2(0, 6.4) * k, 1.4 * k, col, 6)
		_:
			# a heart
			_k_disc(c + Vector2(-2.4, -1.5) * k, 3.0 * k, col, 10)
			_k_disc(c + Vector2(2.4, -1.5) * k, 3.0 * k, col, 10)
			var n := _kp.size()
			_kp.append_array([c + Vector2(-5.2, -0.6) * k, c + Vector2(5.2, -0.6) * k, c + Vector2(0, 5.6) * k])
			_kc.append_array([col, col, col])
			_ki.append_array([n, n + 1, n + 2])

## A filled oval (rx, ry), turned by rot, soft edged.
func _k_oval(c: Vector2, rx: float, ry: float, col: Color, rot := 0.0, seg := 16) -> void:
	var n := _kp.size()
	_kp.append(c)
	_kc.append(col)
	var clear := Color(col, 0.0)
	for i in seg:
		var a := TAU * i / seg
		var d := Vector2(cos(a) * rx, sin(a) * ry).rotated(rot)
		_kp.append(c + d)
		_kp.append(c + d + d.normalized() * 1.0 * u)
		_kc.append_array([col, clear])
	for i in seg:
		var a2 := n + 1 + i * 2
		var b2 := n + 1 + ((i + 1) % seg) * 2
		_ki.append_array([n, a2, b2, a2, a2 + 1, b2, b2, a2 + 1, b2 + 1])

## The keyboard's hello: a small card above the key line while someone is in reach.
func _draw_hello_key(vs: Vector2) -> void:
	var s := "E  Give it" if hello_giving else "E  Say hello"
	var fs := int(15 * u)
	var tw := font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w := tw + 52 * u
	var pos := Vector2((vs.x - w) * 0.5, vs.y - 74 * u)
	_k_rect(Rect2(pos.x, pos.y, w, fs + 18 * u), Color(0.1, 0.07, 0.05, 0.62))
	_k_paw(pos + Vector2(20, (fs + 18 * u) / u * 0.5 - 2) * u, 0.55 * u, C_HOT)
	_labels.append([s, pos + Vector2(38 * u, fs + 4 * u), fs])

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
