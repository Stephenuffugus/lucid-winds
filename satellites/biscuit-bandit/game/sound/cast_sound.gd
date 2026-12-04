extends Node
## The corner's cast and things, read from the story's own state with no change
## to the story's files: the cat (a miaow on every "Mew", its call at her door,
## a purr that grows while it rubs along the dog, a hiss as it bolts), the old
## lady's warm wordless voice placed at her (two or three soft notes, never
## words), her door as she goes out and in, the window sash, the cat flap, the
## plate, and the dog's gulp when she eats. Made by sfx.gd when the place has a
## story cat or lady.

const FUSS := ["Who's a lovely puss", "There you are", "Aren't you soft", "Hello, puss", "Hello, puss?"]

const SoundEngine := preload("res://sound/sound.gd")
var eng: Node
var story: Node
var cat_n: Node = null            # StoryCat (its `cat` is the Node3D)
var lady: Node3D = null
var corner: Node = null
var _cat_bt := 0.0
var _lady_bt := 0.0
var _purr_t := 0.0
var _rub_t := 0.0
var _lady_in := true
var _sash_y := -999.0
var _sash_cd := 0.0
var _flap_cd := 0.0
var _events := 0
var _lunch_far := false
var counts := {"miaow": 0, "cat_call": 0, "purr": 0, "hiss": 0, "lady": 0, "ooh": 0, "door": 0, "sash": 0, "cat_flap": 0, "plate": 0, "gulp": 0}

func setup(e: Node, host: Node) -> void:
	eng = e
	story = host
	cat_n = host.get("cat")
	lady = host.get("lady")
	corner = host.get("corner")
	var ev = host.get("story_events")
	if ev is Array:
		_events = ev.size()

func _cat_at():
	var c = cat_n.get("cat") if cat_n else null
	return c if c is Node3D and c.is_inside_tree() else null

func _lady_head():
	if lady == null or not is_instance_valid(lady) or not lady.is_inside_tree():
		return null
	return lady.global_position + Vector3(0, 1.45, 0)

func _process(dt: float) -> void:
	var w0 := Time.get_ticks_usec()
	_tick(dt)
	SoundEngine.work_us += Time.get_ticks_usec() - w0

func _tick(dt: float) -> void:
	if eng == null:
		return
	_sash_cd -= dt
	_flap_cd -= dt
	# ---- the cat
	if cat_n != null and is_instance_valid(cat_n):
		var at = _cat_at()
		var bt: float = cat_n.get("bubble_t") if cat_n.get("bubble_t") != null else 0.0
		var mode: String = str(cat_n.get("mode"))
		if bt > _cat_bt + 0.05 and at != null:
			var txt := str(cat_n.bubble.text) if cat_n.get("bubble") else ""
			if txt.begins_with("Mew"):
				if mode == "call":
					counts["cat_call"] += 1
					eng.play("cat_call", 0.0, at)
				else:
					counts["miaow"] += 1
					eng.play("miaow", 0.0, at)
		_cat_bt = bt
		# the purr: breath after breath while it rubs (growing) or while she fusses it
		if (mode == "rub" or mode == "fussed") and at != null:
			_rub_t = _rub_t + dt if mode == "rub" else 2.4
			_purr_t -= dt
			if _purr_t <= 0.0:
				_purr_t = 0.95
				counts["purr"] += 1
				eng.play("purr", lerpf(-12.0, 0.0, clampf(_rub_t / 2.4, 0.0, 1.0)), at)
		else:
			_rub_t = 0.0
			_purr_t = 0.0
	# ---- her fussing lines get an "ooh"; the other lines come through voice()
	if lady != null and is_instance_valid(lady):
		var lb: float = lady.get("bubble_t") if lady.get("bubble_t") != null else 0.0
		if lb > _lady_bt + 0.05:
			var b = lady.get("bubble")
			var txt := str(b.text) if b else ""
			if txt in FUSS:
				counts["ooh"] += 1
				eng.play("ooh" if not txt.begins_with("Hello") else "hey", 0.0, _lady_head())
		_lady_bt = lb
		# her door: out and in across the doorway
		if lady.is_inside_tree():
			var z := lady.global_position.z
			var x := lady.global_position.x
			var inside := z < -4.45 and x > -6.0 and x < 2.0
			if inside != _lady_in and absf(x + 1.15) < 1.2:
				counts["door"] += 1
				eng.play("door_open", 0.0, Vector3(-1.15, 1.0, -4.45))
				get_tree().create_timer(1.3).timeout.connect(func(): eng.play("door_shut", -2.0, Vector3(-1.15, 1.0, -4.45)))
			_lady_in = inside
	# ---- the window sash and the cat flap
	if corner != null and is_instance_valid(corner):
		var s = corner.get("sash")
		if s is Node3D:
			if _sash_y > -900.0 and absf(s.position.y - _sash_y) > 0.01 and _sash_cd <= 0.0:
				_sash_cd = 1.5
				counts["sash"] += 1
				eng.play("sash", 0.0, s.global_position)
			_sash_y = s.position.y
		var fl = corner.get("flap")
		if fl is Node3D and absf(fl.rotation.x) > 0.35 and _flap_cd <= 0.0:
			_flap_cd = 1.2
			counts["cat_flap"] += 1
			eng.play("cat_flap", 0.0, fl.global_position)
	# ---- the story's log: "ate ..." is the dog eating (a chomp and a gulp)
	var ev = story.get("story_events") if story else null
	if ev is Array:
		if ev.size() < _events:
			_events = 0
		while _events < ev.size():
			var e := str(ev[_events])
			_events += 1
			if e.contains(" ate "):
				var d = story.get("dog")
				if d is Node3D:
					counts["gulp"] += 1
					eng.play("chomp", -3.0, d)
					get_tree().create_timer(0.35).timeout.connect(func(): if is_instance_valid(d): eng.play("gulp", 0.0, d))
	# ---- her lunch put back on her plate
	var lunch = story.get("lunch") if story else null
	if lunch is Node and is_instance_valid(lunch) and lunch.get("rb") is Node3D:
		var lp: Vector3 = (lunch.rb as Node3D).global_position
		var on := lp.distance_to(Vector3(0.24, 0.79, -6.3)) < 0.15
		if on and _lunch_far:
			counts["plate"] += 1
			eng.play("plate", 0.0, lp)
		_lunch_far = not on

## A name the story asked for (through sfx.gd). True if played here.
func voice(nm: String, vol_db: float) -> bool:
	match nm:
		"hiss":
			var at = _cat_at()
			if at != null:
				counts["hiss"] += 1
				eng.play("hiss", vol_db, at)
				return true
		"squeak":
			# the story's call at the door is the cat's: played from the bubble above
			if cat_n != null and str(cat_n.get("mode")) == "call":
				return true
		"oh", "hm", "laugh", "hey", "tut", "sigh", "ooh":
			var h = _lady_head()
			if h != null:
				counts["lady"] += 1
				eng.play(nm, vol_db, h)
				return true
	return false
