extends Control
## The sound board: every sound in the game as a big button with its plain name,
## in groups, so the owner can hear them all on his phone in a minute. Plus "The
## dog trots across four grounds" (pavement, grass, wood floor, gravel, with her
## tag). Uses the same engine as the game (res://sound/sound.gd), flat.
## Since 5 Dec (brief 109): every button says whether it plays a real FILE or the
## sound MADE in code, the top line counts "Real files: N of M", and the group
## "Music" plays the songs of levels.gd's table and switches the music on and off.

const SoundEngine := preload("res://sound/sound.gd")
const MusicScript := preload("res://sound/music.gd")
const GROUPS := [["dog", "The dog"], ["cat", "The cat"], ["people", "People"], ["things", "Things"], ["air", "The air"], ["cues", "Game"], ["music", "Music"], ["old", "Old/new"]]
## Step 10: how loud each made sound played BEFORE step 10 (levels.gd of brief 109), so "old" is
## heard as it was: every made sound -6, paws -14 more, growl and purr -10, birds -12.
const OLD_TURNED := {"growl": -10.0, "purr": -10.0, "tweet": -12.0, "teechu": -12.0, "warble": -12.0, "trill": -12.0}
const OLD_GROUNDS := ["pavement", "grass", "wood", "gravel"]
const NEW_GROUNDS := ["pavement", "cobble", "grass", "gravel", "wood", "carpet", "tile"]
var old_cache := {}               # name -> Array of the old variants (made when first pressed)
var old_played := 0
var level_p: Node = null        # the browser proof's steady hum
const SAGE := Color(0.62, 0.82, 0.5)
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
	title.text = _title()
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
	MusicScript.ensure(get_tree())
	if true:
		var br = get_node_or_null("/root/Bridge")
		if br and br.has_method("handle"):
			br.handle("board", _bridge)

## Every sound the board has: the made ones, and names that only a file gives.
func _names() -> Array:
	if not SoundEngine.files_found:
		SoundEngine.find_files()
	var a: Array = SoundEngine.R.keys()
	for k in SoundEngine.files:
		if not a.has(k):
			a.append(k)
	return a

func real_count() -> Array:
	var n := 0
	var all := _names()
	for nm in all:
		if SoundEngine.source(nm) == "file":
			n += 1
	return [n, all.size()]

func _title() -> String:
	var rc := real_count()
	return "Real files: %d of %d   (FILE = a real file, made = made in code)" % [rc[0], rc[1]]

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
		var tb := _button("Trot on seven grounds")
		tb.add_theme_color_override("font_color", GOLD)
		tb.pressed.connect(trot_four)
		grid.add_child(tb)
	if g == "music":
		_show_music()
		return
	if g == "old":
		_show_old()
		return
	for nm in _names():
		var meta: Array = SoundEngine.R.get(nm, SoundEngine.FILE_META)
		var mg: String = meta[6] if SoundEngine.R.has(nm) else "things"
		if mg != g:
			continue
		var plain: String = meta[7] if SoundEngine.R.has(nm) else nm.replace("_", " ")
		var real := SoundEngine.source(nm) == "file"
		var b := _button(plain.substr(0, 1).to_upper() + plain.substr(1) + ("\nFILE" if real else "\nmade"))
		if real:
			for st in ["normal", "hover", "focus"]:
				var sb := (b.get_theme_stylebox(st) as StyleBoxFlat).duplicate()
				sb.border_color = SAGE
				sb.set_border_width_all(3)
				b.add_theme_stylebox_override(st, sb)
		b.set_meta("real", real)
		b.pressed.connect(_play.bind(nm))
		grid.add_child(b)
	title.text = _title()

## Old beside new (step 10): every sound mended after the owner's notes, as it was and as it is,
## side by side, and the trot with the old paws and with the new.
func old_names() -> Array:
	var a: Array = []
	for g in NEW_GROUNDS:
		a.append("paw_" + g)
	for nm in SoundEngine.MEND:
		if not a.has(nm):
			a.append(nm)
	return a

func _show_old() -> void:
	grid.columns = 4
	var to := _button("Trot: OLD paws")
	to.pressed.connect(trot_four.bind(true))
	grid.add_child(to)
	var tn := _button("Trot: NEW paws")
	tn.add_theme_color_override("font_color", GOLD)
	tn.pressed.connect(trot_four.bind(false))
	grid.add_child(tn)
	for nm in old_names():
		var meta: Array = SoundEngine.R[nm]
		var plain: String = meta[7]
		plain = plain.substr(0, 1).to_upper() + plain.substr(1)
		var bo := _button(plain + "\nold")
		bo.add_theme_color_override("font_color", Color(CREAM, 0.6))
		bo.pressed.connect(play_old.bind(nm))
		grid.add_child(bo)
		var bn := _button(plain + "\nNEW")
		bn.add_theme_color_override("font_color", GOLD)
		bn.pressed.connect(_play.bind(nm))
		grid.add_child(bn)
	title.text = "Old beside new: the sounds mended after your notes (5 Dec)"

## The level a made sound played at before step 10.
static func old_db(nm: String) -> float:
	var d := SoundEngine.Levels.MADE_DB + float(SoundEngine.R[nm][2]) if SoundEngine.R.has(nm) else 0.0
	if nm.begins_with("paw_"):
		return SoundEngine.Levels.MADE_DB - 14.0 - 2.0
	return d + float(OLD_TURNED.get(nm, 0.0))

## Play the sound as it was before step 10 (its old recipe, its old level), through the same pool.
func play_old(nm: String, vol_db := 0.0) -> void:
	if not SoundEngine.R.has(nm):
		return
	var meta: Array = SoundEngine.R[nm]
	if not old_cache.has(nm):
		old_cache[nm] = []
		var nv: int = 3 if nm.begins_with("paw_") else int(meta[1])
		for v in nv:
			var x := SoundEngine.raw_old(nm, v + 1)
			old_cache[nm].append(SoundEngine.to_wav(SoundEngine.finish(x, int(meta[3]), float(SoundEngine.CLASS_DB[meta[0]]), bool(meta[4]), ""), int(meta[3]), false))
	var vars: Array = old_cache[nm]
	var p = eng.play_stream(nm + "_old", vars[randi() % vars.size()], old_db(nm) + vol_db)
	if p:
		old_played += 1

## The music group: on and off, every song of the table, stop.
func _show_music() -> void:
	grid.columns = 3
	var m = MusicScript.it
	var on: bool = m == null or not is_instance_valid(m) or m.on()
	var t := _button("Music is ON (tap: off)" if on else "Music is OFF (tap: on)")
	t.add_theme_color_override("font_color", GOLD)
	t.pressed.connect(func():
		MusicScript.set_on(not MusicScript.it.on() if MusicScript.it else false)
		_show("music"))
	grid.add_child(t)
	var tbl: Dictionary = m.table if m != null and is_instance_valid(m) else MusicScript.Levels.MUSIC
	var n := 0
	for place in tbl:
		if str(place).begins_with("__"):
			continue
		for f in tbl[place].get("files", []):
			var b := _button("%s: %s" % [place, f])
			b.pressed.connect(func(): if MusicScript.it: MusicScript.it.audition(f))
			grid.add_child(b)
			n += 1
	if n == 0:
		var e := _button("No music yet: songs go in game/sound/music/, named in levels.gd")
		e.disabled = true
		grid.add_child(e)
	var st := _button("Stop the music")
	st.pressed.connect(func(): if MusicScript.it: MusicScript.it._fade_out_all(1.0))
	grid.add_child(st)
	title.text = _title()

## A loop (the breeze, the bees, her clock, the far train) is played as the game
## plays it: swelling in, a few seconds, fading out, then stopped.
const LOOP_S := {"breeze": 3.0, "bees": 2.4, "clock": 4.0, "train": 7.0}
var swells: Array = []

func _play(nm: String) -> void:
	last_name = nm
	var meta: Array = SoundEngine.R.get(nm, SoundEngine.FILE_META)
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
			eng.set_level(p, s["db"] + 20.0 * log(maxf(e, 0.001)) / log(10.0))
		i -= 1

## Eight trotting steps on each ground (her trot: two beats a stride, 3.5 m/s,
## 0.95 m a stride, so a beat every 0.136 s), the tag once a stride, a pant at the end.
## Step 10: on the seven grounds with the new paws, or (old = true) the four old grounds with the old paws.
func trot_four(old := false) -> void:
	trot_q.clear()
	var t := 0.05
	var beat := 0.95 / (2.0 * 3.5)
	for g in (OLD_GROUNDS if old else NEW_GROUNDS):
		for k in 8:
			trot_q.append([t, ("old:" if old else "") + "paw_" + g, -2.5 if k % 2 == 0 else -3.5])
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
		if str(e[1]).begins_with("old:"):
			play_old(str(e[1]).substr(4), e[2])
		else:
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
	# step 10's browser proof of the limiter (test/sound-mix-proof.mjs)
	if d.has("limit"):
		SoundEngine.limit_on = bool(d["limit"])
	if d.has("burst"):
		var bb: Dictionary = d["burst"]
		SoundEngine.bake(str(bb.get("name", "bark")))
		SoundEngine.limit_db = 0.0
		var vols := []
		var pk := 0.0
		for i in int(bb.get("n", 8)):
			var pl = eng.play(str(bb.get("name", "bark")))
			if pl:
				var e: PackedFloat32Array = SoundEngine.env_of(pl.stream)
				for v in e:
					pk = maxf(pk, v)
				vols.append(snappedf(pl.volume_db, 0.01))
		return {"limit_db": SoundEngine.limit_db, "voices": eng.voices(), "limit_on": SoundEngine.limit_on, "volume_db": vols, "buffer_peak": pk}
	if d.has("level_test"):
		match str(d["level_test"]):
			"start":
				SoundEngine.bake("hum")
				level_p = eng.play("hum", 0.0)
			"down":
				if level_p:
					eng.set_level(level_p, eng.level_of(level_p) - 20.0)
			"stop":
				if level_p:
					level_p.stop()
		return {"playing": level_p != null and level_p.playing, "volume_db": level_p.volume_db if level_p else -99.0}
	var by := {}
	for k in SoundEngine.bake_us:
		by[k] = SoundEngine.bake_us[k] / 1000.0
	var rc := real_count()
	var marks := {}
	for c in grid.get_children():
		if c.has_meta("real"):
			marks[(c as Button).text.replace("\n", " ")] = c.get_meta("real")
	if d.has("music"):
		return MusicScript.it.cmd(d["music"]) if MusicScript.it else {}
	return {"real": rc[0], "of": rc[1], "title": title.text, "marks": marks, "voices": eng.voices(), "file_stats": SoundEngine.file_stats, "last_file": eng.last_f,
		"group": group, "buttons": grid.get_child_count(), "baked": SoundEngine.cache.size(), "queue": eng.queue.size(), "armed": SoundEngine.armed, "muted": SoundEngine.muted, "stats": eng.stats, "bake_ms": by}
