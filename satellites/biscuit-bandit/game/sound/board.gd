extends Control
## The sound board: every sound in the game as a big button with its plain name,
## in groups, so the owner can hear them all on his phone in a minute. Plus "The
## dog trots across four grounds" (pavement, grass, wood floor, gravel, with her
## tag). Uses the same engine as the game (res://sound/sound.gd), flat.

const SoundEngine := preload("res://sound/sound.gd")
const GROUPS := [["dog", "The dog"], ["cat", "The cat"], ["people", "People"], ["things", "Things"], ["air", "The air"], ["cues", "Game"]]
const CREAM := Color(0.96, 0.91, 0.82)
const GOLD := Color(0.93, 0.74, 0.32)
const BROWN := Color(0.2, 0.14, 0.1, 0.92)

var eng: Node
var tabs: Array = []
var grid: GridContainer
var title: Label
var group := "dog"
var trot_q: Array = []            # [seconds from now, sound, gain] for the four grounds
var trot_t := 0.0
var last_name := ""
var font_size := 16

func _ready() -> void:
	eng = SoundEngine.new()
	add_child(eng)
	set_anchors_preset(Control.PRESET_FULL_RECT)
	var bg := ColorRect.new()
	bg.color = Color(0.13, 0.1, 0.08)
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)
	var col := VBoxContainer.new()
	col.set_anchors_preset(Control.PRESET_FULL_RECT)
	col.offset_left = 10
	col.offset_right = -10
	col.offset_top = 4
	col.offset_bottom = -6
	col.add_theme_constant_override("separation", 6)
	add_child(col)
	# the top line sits beside the page's "In development" strip, never under it
	title = Label.new()
	title.text = "Tap a sound to hear it. Every sound is made in code."
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	title.custom_minimum_size = Vector2(0, 34)
	title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	title.add_theme_color_override("font_color", Color(CREAM, 0.75))
	title.add_theme_font_size_override("font_size", 14)
	col.add_child(title)
	var sc := ScrollContainer.new()
	sc.size_flags_vertical = Control.SIZE_EXPAND_FILL
	sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	col.add_child(sc)
	grid = GridContainer.new()
	grid.columns = 4
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 6)
	grid.add_theme_constant_override("v_separation", 6)
	sc.add_child(grid)
	# the groups along the bottom, where a thumb rests on a phone held sideways
	var bar := HBoxContainer.new()
	bar.add_theme_constant_override("separation", 6)
	col.add_child(bar)
	for g in GROUPS:
		var b := _button(g[1], true)
		b.pressed.connect(_show.bind(g[0]))
		bar.add_child(b)
		tabs.append([g[0], b])
	var stop := _button("Stop", true)
	stop.pressed.connect(func(): eng.stop_all(); trot_q.clear(); swells.clear())
	bar.add_child(stop)
	_show("dog")
	if true:
		var br = get_node_or_null("/root/Bridge")
		if br and br.has_method("handle"):
			br.handle("board", _bridge)

func _button(txt: String, tab := false) -> Button:
	var b := Button.new()
	b.text = txt
	b.custom_minimum_size = Vector2(0, 50 if tab else 52)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	b.add_theme_font_size_override("font_size", 16 if tab else font_size)
	b.add_theme_color_override("font_color", CREAM)
	b.add_theme_color_override("font_hover_color", CREAM)
	b.add_theme_color_override("font_pressed_color", Color(0.15, 0.1, 0.06))
	for st in ["normal", "hover", "pressed", "focus"]:
		var s := StyleBoxFlat.new()
		s.bg_color = BROWN if st != "pressed" else GOLD
		if st == "hover":
			s.bg_color = BROWN.lightened(0.08)
		s.set_corner_radius_all(14)
		s.border_color = Color(CREAM, 0.35) if st != "focus" else Color(GOLD, 0.8)
		s.set_border_width_all(2)
		s.content_margin_left = 8
		s.content_margin_right = 8
		b.add_theme_stylebox_override(st, s)
	return b

func _show(g: String) -> void:
	group = g
	for t in tabs:
		var on: bool = t[0] == g
		(t[1] as Button).add_theme_color_override("font_color", GOLD if on else CREAM)
	for c in grid.get_children():
		grid.remove_child(c)
		c.queue_free()
	grid.columns = 5 if g == "dog" else 4
	if g == "dog":
		var tb := _button("Trot on four grounds")
		tb.add_theme_color_override("font_color", GOLD)
		tb.pressed.connect(trot_four)
		grid.add_child(tb)
	for nm in SoundEngine.R:
		var meta: Array = SoundEngine.R[nm]
		if meta[6] != g:
			continue
		var plain: String = meta[7]
		var b := _button(plain.substr(0, 1).to_upper() + plain.substr(1))
		b.pressed.connect(_play.bind(nm))
		grid.add_child(b)

## A loop (the breeze, the bees, her clock, the far train) is played as the game
## plays it: swelling in, a few seconds, fading out, then stopped.
const LOOP_S := {"breeze": 3.0, "bees": 2.4, "clock": 4.0, "train": 7.0}
var swells: Array = []

func _play(nm: String) -> void:
	last_name = nm
	var meta: Array = SoundEngine.R[nm]
	if meta[4]:
		var p = eng.play(nm, -60.0)
		if p:
			swells.append({"p": p, "t": 0.0, "dur": LOOP_S.get(nm, 3.0), "db": float(p.get_meta("gain_db", meta[2])), "fade": 0.3 if nm == "clock" else LOOP_S.get(nm, 3.0) * 0.4})
		return
	eng.play(nm)

func _swells(dt: float) -> void:
	var i := swells.size() - 1
	while i >= 0:
		var s: Dictionary = swells[i]
		s["t"] += dt
		var p = s["p"]
		if s["t"] >= s["dur"] or not is_instance_valid(p) or not p.playing:
			if is_instance_valid(p):
				p.stop()
			swells.remove_at(i)
		else:
			var e := minf(1.0, minf(s["t"], s["dur"] - s["t"]) / s["fade"])
			p.volume_db = s["db"] + 20.0 * log(maxf(e, 0.001)) / log(10.0)
		i -= 1

## Eight trotting steps on each ground (her trot: two beats a stride, 3.5 m/s,
## 0.95 m a stride, so a beat every 0.136 s), the tag once a stride, a pant at the end.
func trot_four() -> void:
	trot_q.clear()
	var t := 0.05
	var beat := 0.95 / (2.0 * 3.5)
	for g in ["pavement", "grass", "wood", "gravel"]:
		for k in 8:
			trot_q.append([t, "paw_" + g, -2.5 if k % 2 == 0 else -3.5])
			if k % 2 == 0 and k != 4:
				trot_q.append([t + 0.01, "jingle", -1.0])
			t += beat
		t += 0.35
	trot_q.append([t + 0.1, "pant", -3.0])
	trot_q.append([t + 0.45, "pant", -4.0])
	trot_q.append([t + 0.85, "pant", -6.0])
	trot_t = 0.0

func _process(dt: float) -> void:
	_swells(dt)
	if trot_q.is_empty():
		return
	trot_t += dt
	while not trot_q.is_empty() and trot_q[0][0] <= trot_t:
		var e: Array = trot_q.pop_front()
		eng.play(e[1], e[2])
	trot_q.sort_custom(func(a, b): return a[0] < b[0])

func _bridge(a) -> Variant:
	var d: Dictionary = {}
	if a is Dictionary:
		d = a
	elif a is String:
		var p = JSON.parse_string(a)
		if p is Dictionary:
			d = p
	if d.has("show"):
		_show(str(d["show"]))
	if d.get("bake_all", false):
		# from nothing: every sound's every variant, timed in this browser
		eng.queue.clear()
		SoundEngine.cache.clear()
		SoundEngine.bake_us.clear()
		var t0 := Time.get_ticks_usec()
		SoundEngine.bake_all()
		var dog_first := 0.0
		for nm in ["paw_pavement", "paw_grass", "paw_wood", "paw_gravel", "jingle", "bark", "hop", "thud"]:
			dog_first += SoundEngine.bake_us[nm] / 1000.0
		return {"bake_all_ms": (Time.get_ticks_usec() - t0) / 1000.0, "dog_first_ms": dog_first, "baked": SoundEngine.cache.size()}
	if d.has("play"):
		eng.play(str(d["play"]))
	var by := {}
	for k in SoundEngine.bake_us:
		by[k] = SoundEngine.bake_us[k] / 1000.0
	return {"group": group, "buttons": grid.get_child_count(), "baked": SoundEngine.cache.size(), "queue": eng.queue.size(), "armed": SoundEngine.armed, "muted": SoundEngine.muted, "stats": eng.stats, "bake_ms": by}
