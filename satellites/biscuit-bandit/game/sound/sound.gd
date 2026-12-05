extends Node
## The sound engine. One per place (sfx.gd makes it); what it bakes is shared by
## all of them (static cache), so a place visited twice costs nothing.
##
## - Sounds are made in code (synth.gd) and baked LAZILY: none at load, then a
##   few each frame inside a small time budget (BUDGET_MS), most needed first.
##   A sound asked for before its turn is baked on the spot.
## - A pool of players: at most VOICES sound at once; when full, the quietest
##   (by its loudness where the camera is, and how far through it is) is dropped
##   for a louder newcomer, or the newcomer is dropped.
## - A sound may sit in the world (a point or a node it follows) and fades with
##   distance from the camera; or it plays flat (the board, the cues).
## - Every play has a little random pitch and loudness, and a sound with several
##   variants never plays the same one twice running.
## - One master level and a mute. Nothing plays before the first touch, a key or
##   a click; on the web the page's mute (window.bbMuted or localStorage
##   "bb_muted" = "1"), a hidden page and "?mute=1" all silence it.
## - REAL FILES (5 Dec, brief 109): a file in res://sound/files/ named for a sound
##   ("paw_pavement.ogg") or several ("paw_pavement_1.ogg" ... "_6") replaces the made
##   one: the same pool, fade with distance, random pitch and loudness, its level from
##   the table (levels.gd). Found by name at the first play, each loaded only when first
##   played. A file that will not load is dropped (once) and the made sound plays.
##   A file longer than Levels.STREAM_OVER_S plays as a stream. A name with a file and
##   no recipe plays too ("air_" names loop).

const Synth := preload("res://sound/synth.gd")
const Gains := preload("res://sound/gains.gd")
const Levels := preload("res://sound/levels.gd")
const FILES_DIR := "res://sound/files"
## A sound that has a file and no recipe: [class, variants, gain, rate, loop, pitch spread, group, plain name]
const FILE_META := ["things", 1, 0.0, 0, false, 0.04, "files", ""]
const VOICES := 12
const BUDGET_MS := 3.0
const UNIT := 4.0                 # metres at full loudness; -6 dB each doubling past it
const FAR := 45.0                 # metres: not played at all past this

## Loudness of each class (dB below full scale, measured as a small phone
## speaker hears it: 300 Hz to 6 kHz, the loudest tenth of a second).
const CLASS_DB := {"voice": -16.0, "steps": -20.0, "body": -19.0, "cat": -18.0, "people": -17.0,
	"things": -17.0, "air": -21.0, "cues": -18.0}

## name: [class, variants, gain dB at play, rate, loop, pitch spread, board group, plain name]
const R := {
	"paw_pavement": ["steps", 4, 0.0, 16000, false, 0.06, "dog", "paw on pavement"],
	"paw_cobble": ["steps", 4, 0.0, 16000, false, 0.06, "dog", "paw on cobbles"],
	"paw_grass": ["steps", 4, -1.0, 16000, false, 0.06, "dog", "paw on grass"],
	"paw_gravel": ["steps", 4, 0.0, 16000, false, 0.06, "dog", "paw on gravel"],
	"paw_wood": ["steps", 4, 0.0, 16000, false, 0.06, "dog", "paw on a wood floor"],
	"paw_carpet": ["steps", 4, -3.0, 16000, false, 0.06, "dog", "paw on carpet"],
	"paw_tile": ["steps", 4, -1.0, 16000, false, 0.06, "dog", "paw on tiles"],
	"jingle": ["steps", 2, -5.0, 16000, false, 0.03, "dog", "collar tag"],
	"scrabble": ["steps", 2, -1.0, 16000, false, 0.04, "dog", "scrabble"],
	"bark": ["voice", 2, 0.0, 16000, false, 0.04, "dog", "bark"],
	"bark_soft": ["voice", 2, -6.0, 16000, false, 0.04, "dog", "soft bark"],
	"bark_muffled": ["voice", 2, -6.0, 16000, false, 0.04, "dog", "bark with her mouth full"],
	"yip": ["voice", 2, -2.0, 16000, false, 0.05, "dog", "happy yip"],
	"whine": ["voice", 2, -5.0, 16000, false, 0.03, "dog", "guilty whine"],
	"growl": ["voice", 2, -5.0, 16000, false, 0.04, "dog", "play growl"],
	"huff": ["body", 2, -4.0, 16000, false, 0.05, "dog", "huff"],
	"yawn": ["voice", 1, -6.0, 16000, false, 0.04, "dog", "yawn"],
	"pant": ["body", 2, -6.0, 16000, false, 0.04, "dog", "pant"],
	"sniff": ["body", 2, -4.0, 16000, false, 0.05, "dog", "sniff"],
	"thump": ["body", 2, -4.0, 16000, false, 0.06, "dog", "tail thump"],
	"chomp": ["body", 2, -2.0, 16000, false, 0.05, "dog", "chomp"],
	"gulp": ["body", 2, -3.0, 16000, false, 0.05, "dog", "gulp"],
	"thud": ["body", 2, -2.0, 16000, false, 0.05, "dog", "landing thud"],
	"oof": ["voice", 2, -5.0, 16000, false, 0.04, "dog", "oof"],
	"hop": ["body", 2, -6.0, 16000, false, 0.05, "dog", "hop"],
	"shake": ["body", 1, -3.0, 16000, false, 0.03, "dog", "shake"],
	"miaow": ["cat", 2, -2.0, 16000, false, 0.04, "cat", "miaow"],
	"cat_call": ["cat", 2, -2.0, 16000, false, 0.03, "cat", "calls at the door"],
	"purr": ["cat", 2, -6.0, 16000, false, 0.03, "cat", "purr"],
	"hiss": ["cat", 1, -6.0, 16000, false, 0.03, "cat", "hiss"],
	"laugh": ["people", 2, -1.0, 16000, false, 0.03, "people", "laugh"],
	"tut": ["people", 2, -2.0, 16000, false, 0.02, "people", "tut tut"],
	"ooh": ["people", 2, -2.0, 16000, false, 0.03, "people", "ooh"],
	"hey": ["people", 2, -2.0, 16000, false, 0.03, "people", "hey there"],
	"hm": ["people", 2, -3.0, 16000, false, 0.03, "people", "hmm"],
	"oh": ["people", 2, -2.0, 16000, false, 0.03, "people", "oh"],
	"sigh": ["people", 1, -5.0, 16000, false, 0.03, "people", "sigh"],
	"door_open": ["things", 2, -3.0, 16000, false, 0.03, "things", "door opens"],
	"door_shut": ["things", 2, -3.0, 16000, false, 0.03, "things", "door shuts"],
	"sash": ["things", 2, -3.0, 16000, false, 0.03, "things", "window sash"],
	"cat_flap": ["things", 2, -3.0, 16000, false, 0.04, "things", "cat flap"],
	"plate": ["things", 2, -4.0, 16000, false, 0.03, "things", "plate"],
	"bin_lid": ["things", 2, -3.0, 16000, false, 0.04, "things", "bin lid"],
	"bump": ["things", 2, -3.0, 16000, false, 0.05, "things", "bump"],
	"pegs": ["things", 2, -3.0, 16000, false, 0.05, "things", "pegs off a line"],
	"pigeons": ["things", 2, -4.0, 16000, false, 0.04, "things", "pigeons go up"],
	"crash": ["things", 2, -2.0, 16000, false, 0.04, "things", "crates tumble"],
	"splash": ["things", 2, -3.0, 16000, false, 0.04, "things", "splash"],
	"dig": ["things", 2, -4.0, 16000, false, 0.05, "things", "digging"],
	"bounce": ["things", 2, -4.0, 16000, false, 0.05, "things", "ball bounce"],
	"squeak": ["things", 2, -6.0, 16000, false, 0.04, "things", "squeaky toy"],
	"tweet": ["air", 2, -4.0, 16000, false, 0.06, "air", "bird: tweet"],
	"teechu": ["air", 2, -4.0, 16000, false, 0.05, "air", "bird: tee chu"],
	"warble": ["air", 2, -5.0, 16000, false, 0.05, "air", "bird: warble"],
	"trill": ["air", 2, -5.0, 16000, false, 0.05, "air", "bird: trill"],
	"coo": ["air", 2, -6.0, 16000, false, 0.04, "air", "pigeon coo"],
	"breeze": ["air", 2, -7.0, 8000, true, 0.06, "air", "breeze in leaves"],
	"bees": ["air", 2, -8.0, 16000, true, 0.05, "air", "bees"],
	"clock": ["air", 1, -8.0, 16000, true, 0.0, "air", "her clock"],
	"train": ["air", 1, -9.0, 8000, true, 0.03, "air", "far train"],
	"chirp": ["air", 2, -6.0, 16000, false, 0.06, "air", "sparrows (midday)"],
	"swift": ["air", 2, -8.0, 16000, false, 0.05, "air", "swifts (evening)"],
	"owl": ["air", 2, -6.0, 16000, false, 0.03, "air", "owl far off (night)"],
	"hum": ["air", 1, -12.0, 16000, true, 0.0, "air", "a lamp's hum (night)"],
	"radio": ["air", 2, -10.0, 16000, false, 0.03, "air", "radio behind a window (midday)"],
	"clatter": ["air", 2, -8.0, 16000, false, 0.04, "air", "supper clatter (evening)"],
	"cart": ["air", 2, -9.0, 16000, false, 0.03, "air", "far milk cart (morning)"],
	"pick": ["cues", 1, -2.0, 16000, false, 0.01, "cues", "picked up"],
	"drop": ["cues", 1, -3.0, 16000, false, 0.01, "cues", "put down"],
	"deliver": ["cues", 1, 0.0, 16000, false, 0.0, "cues", "brought home"],
	"win": ["cues", 1, 0.0, 16000, false, 0.0, "cues", "well done"],
	"turn": ["cues", 1, -4.0, 16000, false, 0.01, "cues", "turn"],
	"snag": ["cues", 1, -3.0, 16000, false, 0.03, "cues", "snagged"],
	"thunk": ["cues", 1, -2.0, 16000, false, 0.04, "cues", "thunk"],
	"pat": ["cues", 1, -2.0, 16000, false, 0.02, "cues", "a pat"],
	"stamp": ["cues", 1, -1.0, 16000, false, 0.0, "cues", "the book's stamp"],
	# step 10: the evening's own sounds (called by the lanes that own each moment; NOTES-sound.md)
	"steal": ["body", 2, -1.0, 16000, false, 0.04, "dog", "the steal (snatch)"],
	"lady_pleased": ["people", 2, -2.0, 16000, false, 0.03, "people", "old lady: pleased"],
	"lady_surprised": ["people", 2, -2.0, 16000, false, 0.03, "people", "old lady: oh!"],
	"lady_tut": ["people", 2, -2.0, 16000, false, 0.02, "people", "old lady: tut tut"],
	"goal_pop": ["cues", 1, -3.0, 16000, false, 0.01, "cues", "the goal line changes"],
	"friend_up": ["cues", 1, -2.0, 16000, false, 0.0, "cues", "a friend's step goes up"],
	"nap": ["cues", 1, -4.0, 16000, false, 0.0, "cues", "the nap closes"],
	"dream": ["cues", 1, -5.0, 16000, false, 0.0, "cues", "the dream begins"],
	"wake": ["cues", 1, -3.0, 16000, false, 0.0, "cues", "waking"],
	"button": ["cues", 2, -6.0, 16000, false, 0.02, "cues", "the title's buttons"],
}

## Names other files already call, and the sound each one now is.
const ALIAS := {"tip": "bin_lid", "pop": "pegs", "flap": "pigeons", "land": "thud", "hiss_cat": "hiss"}

static var cache := {}            # name -> Array of AudioStreamWAV (its variants)
static var bake_us := {}          # name -> microseconds its baking took (all variants)
static var bake_max_us := 0       # the longest single variant's baking, all at once (a play before it is ready)
static var stage_max_us := 0      # the longest single stage of the background baker (its worst stall)
static var armed := false         # true after the first touch, key or click
static var muted := false         # the page's mute, a hidden page or ?mute=1
static var master_db := 0.0
static var work_us := 0             # time spent in sound code (the run test reads it per frame)
static var last_gain := 1.0       # the gain the last finish() gave (the rule test reads it)
static var files := {}            # sound name -> Array of file paths (its variants), found at the first play
static var files_found := false
static var file_streams := {}     # path -> the loaded AudioStream, or null if it would not load (never tried again)
static var file_stats := {"loaded": 0, "broken": 0, "played": 0, "made_off": 0}

## STEP 10, THE MIX: each class's group (levels.gd MIX_DB).
const GROUP_OF_CLASS := {"steps": "dog", "voice": "dog", "body": "dog", "cat": "people", "people": "people", "things": "things", "air": "air", "cues": "screen"}
const DUCKERS := ["voice", "people", "cat"]   # the classes the air ducks under
static var limit_db := 0.0        # the limiter's gain now (0 or less)
static var duck_db := 0.0         # the air's duck now
static var limit_on := true       # the eight-barks proof turns it off for "before"
static var limit_stats := {"acts": 0, "min_db": 0.0}
static var music_on := false      # music.gd says when a song is playing (the air drops under it)
static var env_cache := {}        # a made stream's instance id -> its peak in 10 ms blocks
## THE RECORDER (tests): every play and, each frame, every voice's gain, so the mix can be summed
## offline exactly as the browser sums it (test/sound-rules.mjs).
static var recording := false
static var rec_plays: Array = []  # [id, name, variant (1-based, 0 = file), t, pitch, rate, loop]
static var rec_frames: Array = [] # [t, [id, linear gain], ...]
static var _rec_id := 0
var mix_t := 0.0

var queue: Array = []
var p3: Array = []
var p2: Array = []
var slots: Array = []             # playing voices: {p, three, base, t0, len, follow, name}
var stats := {"played": 0, "dropped": 0, "stolen": 0, "held": 0, "max_voices": 0, "baked_now": 0, "not_ready": 0}
var last_v := {}
var last_f := {}                  # sound name -> the file played last (never twice running)
var rng := RandomNumberGenerator.new()
var _poll := 0.0
var _web := false

static var live := 0              # engines in the tree; with none, the duck and the limiter let go

func _exit_tree() -> void:
	live -= 1
	if live <= 0:
		live = 0
		duck_db = 0.0
		limit_db = 0.0

func _ready() -> void:
	live += 1
	rng.randomize()
	_web = OS.has_feature("web")
	if not _web:
		armed = true
	for i in VOICES:
		var a := AudioStreamPlayer3D.new()
		a.unit_size = UNIT
		a.max_db = 0.0
		a.max_distance = FAR
		a.attenuation_model = AudioStreamPlayer3D.ATTENUATION_INVERSE_DISTANCE
		a.panning_strength = 0.6
		a.doppler_tracking = AudioStreamPlayer3D.DOPPLER_TRACKING_DISABLED
		add_child(a)
		p3.append(a)
		var b := AudioStreamPlayer.new()
		add_child(b)
		p2.append(b)
	for nm in R:
		if not cache.has(nm) or (cache[nm] as Array).size() < int(R[nm][1]):
			queue.append(nm)
	if _web:
		_check_page()

func _input(e: InputEvent) -> void:
	if armed:
		return
	if (e is InputEventScreenTouch or e is InputEventMouseButton or e is InputEventKey) and e.is_pressed():
		armed = true

func _process(dt: float) -> void:
	var w0 := Time.get_ticks_usec()
	_tick(dt)
	work_us += Time.get_ticks_usec() - w0

func _tick(dt: float) -> void:
	# bake a few sounds inside the frame's budget
	# one stage of one variant at a time (make, finish, pack), so a long sound
	# is spread over three frames instead of stalling one
	var t0 := Time.get_ticks_usec()
	while (not queue.is_empty() or not job.is_empty()) and Time.get_ticks_usec() - t0 < BUDGET_MS * 1000.0:
		if job.is_empty():
			var nm: String = queue[0]
			var have: int = (cache[nm] as Array).size() if cache.has(nm) else 0
			if not R.has(nm) or have >= int(R[nm][1]) or files.has(nm):
				queue.pop_front()
				continue
			job = {"nm": nm, "v": have + 1, "stage": 0, "x": null, "us": 0}
		_job_step()
	# voices that follow a thing; forget the finished ones
	var i := slots.size() - 1
	while i >= 0:
		var s: Dictionary = slots[i]
		var p = s["p"]
		if not p.playing:
			slots.remove_at(i)
		elif s["follow"] != null:
			if is_instance_valid(s["follow"]) and s["follow"].is_inside_tree():
				p.global_position = (s["follow"] as Node3D).global_position
			else:
				p.stop()
				slots.remove_at(i)
		i -= 1
	mix_t += dt
	_mix(dt)
	if _web:
		_poll -= dt
		if _poll <= 0.0:
			_poll = 0.5
			_check_page()

# ---------------------------------------------------------------- the mix (step 10)
## A voice's group level now: master, its group, the air's duck, the limiter.
func _mix_db(grp: String) -> float:
	var d: float = Levels.MASTER_DB + float(Levels.MIX_DB.get(grp, 0.0)) + limit_db
	if grp == "air":
		d += duck_db + (Levels.AIR_UNDER_MUSIC_DB if music_on else 0.0)
	return d

## Set a playing voice's own level (dB); the mix is added on top. Use this, never volume_db.
func set_level(p: Node, db: float) -> void:
	if p == null or not is_instance_valid(p):
		return
	p.set_meta("own_db", db)
	p.volume_db = db + _mix_db(str(p.get_meta("grp", "things")))

## A voice's own level (what set_level was given).
func level_of(p: Node) -> float:
	return float(p.get_meta("own_db", p.volume_db)) if p != null and is_instance_valid(p) else -80.0

## The peak of a made stream in 10 ms blocks (once per stream).
static func env_of(st: AudioStream) -> PackedFloat32Array:
	var id := st.get_instance_id()
	if env_cache.has(id):
		return env_cache[id]
	var e := PackedFloat32Array()
	if st is AudioStreamWAV and (st as AudioStreamWAV).format == AudioStreamWAV.FORMAT_16_BITS:
		var w := st as AudioStreamWAV
		var d := w.data
		var n := d.size() / 2
		var blk := maxi(1, int(w.mix_rate / 100))
		e.resize(n / blk + 1)
		for i in n:
			var a := absf(d.decode_s16(i * 2) / 32768.0)
			if a > e[i / blk]:
				e[i / blk] = a
	env_cache[id] = e
	return e

## A voice's worst peak over the next LOOK_S seconds (1.0 when it is not known: a file).
func _ahead(s: Dictionary, now: float) -> float:
	var e: PackedFloat32Array = s.get("env", PackedFloat32Array())
	if e.is_empty():
		return 1.0
	var b0 := int((now - float(s["mt"])) * float(s["pitch"]) * 100.0)
	var nb := int(Levels.LOOK_S * 100.0 * float(s["pitch"])) + 1
	var m := 0.0
	for k in nb + 1:
		var b := b0 + k
		if s["loop"]:
			b = posmod(b, e.size())
		elif b >= e.size():
			break
		if b >= 0:
			m = maxf(m, e[b])
	return m

## The level everything playing could reach at the speaker over the next LOOK_S (linear, before
## the limiter), with `extra` (a voice about to start): the loudest voice's peak plus SUM_K times
## the power sum of the others' peaks. (Summing every peak as if all lined up was measured 7.7 dB
## too pessimistic on eight barks: sounds of their own phase never line up.)
const SUM_K := 1.6
func _sum_peak(extra := 0.0) -> float:
	var top := extra
	var pw := extra * extra
	for s in slots:
		var p = s["p"]
		if not p.playing:
			continue
		var db: float = float(p.get_meta("own_db", 0.0)) + _mix_db(str(s["grp"])) - limit_db
		if s["three"]:
			db += _att(_cam_dist((p as Node3D).global_position))
		var pk := db_to_linear(db) * _ahead(s, mix_t)
		top = maxf(top, pk)
		pw += pk * pk
	return top + SUM_K * sqrt(maxf(pw - top * top, 0.0))

## Ease everything down at once if the sum would pass the ceiling; else come back up slowly.
func _limit(dt: float, extra := 0.0) -> void:
	if not (limit_on and Levels.LIMIT_ON):
		limit_db = 0.0
		return
	var sp := _sum_peak(extra)
	var room := linear_to_db(db_to_linear(Levels.CEIL_DB) / maxf(sp, 1e-6))
	if room < limit_db:
		limit_db = room
		limit_stats["acts"] += 1
		limit_stats["min_db"] = minf(limit_stats["min_db"], limit_db)
	else:
		limit_db = minf(0.0, minf(room, limit_db + Levels.RELEASE_DB_S * dt))

func _mix(dt: float) -> void:
	# the air ducks under a voice
	var duck := false
	for s in slots:
		if s["p"].playing and DUCKERS.has(s["cls"]):
			duck = true
			break
	var want := Levels.DUCK_DB if duck else 0.0
	var rate: float = absf(Levels.DUCK_DB) / (Levels.DUCK_DOWN_S if want < duck_db else Levels.DUCK_UP_S)
	duck_db = move_toward(duck_db, want, rate * dt)
	_limit(dt)
	for s in slots:
		var p = s["p"]
		if p.playing:
			p.volume_db = float(p.get_meta("own_db", 0.0)) + _mix_db(str(s["grp"]))
	if recording:
		_record()

func _record() -> void:
	var fr := [snappedf(mix_t, 0.0001)]
	for s in slots:
		var p = s["p"]
		if not p.playing:
			continue
		var db: float = p.volume_db
		if s["three"]:
			db += _att(_cam_dist((p as Node3D).global_position))
		fr.append([s["id"], snappedf(db_to_linear(db), 0.000001)])
	rec_frames.append(fr)

func _check_page() -> void:
	var r = JavaScriptBridge.eval("(function(){try{return (window.bbMuted||localStorage.getItem('bb_muted')==='1'||document.hidden||/[?&]mute=1/.test(location.search))?1:0}catch(e){return 0}})()", true)
	set_muted(int(r) == 1)

static func set_muted(m: bool) -> void:
	muted = m
	AudioServer.set_bus_mute(0, m)

static func set_master(db: float) -> void:
	master_db = db
	AudioServer.set_bus_volume_db(0, db)

func has_sound(nm: String) -> bool:
	if not files_found:
		find_files()
	nm = ALIAS.get(nm, nm)
	return R.has(nm) or files.has(nm)

## "file" if a file plays for this sound, "made" if the sound made in code does, "" if neither.
static func source(nm: String) -> String:
	if not files_found:
		find_files()
	nm = ALIAS.get(nm, nm)
	if files.has(nm):
		return "file"
	return "made" if R.has(nm) else ""

## Find the files by their names (nothing is loaded here).
static func find_files(dir := FILES_DIR) -> void:
	files_found = true
	files.clear()
	if not DirAccess.dir_exists_absolute(dir):
		return
	var list := Array(ResourceLoader.list_directory(dir))
	list.sort()
	var re := RegEx.create_from_string("^(.+)_(\\d+)$")
	for f in list:
		var ext: String = (f as String).get_extension().to_lower()
		if not ext in ["ogg", "mp3", "wav"]:
			continue
		var stem: String = (f as String).get_basename()
		var nm := stem
		var m := re.search(stem)
		if not R.has(stem) and m != null:
			nm = m.get_string(1)
		nm = ALIAS.get(nm, nm)
		if not files.has(nm):
			files[nm] = []
		(files[nm] as Array).append(dir.path_join(f))

## Load one file (the first time it is wanted). null if it will not load: then never again.
static func file_stream(path: String, loop := false) -> AudioStream:
	if file_streams.has(path):
		return file_streams[path]
	var st: AudioStream = null
	if ResourceLoader.exists(path):
		st = ResourceLoader.load(path) as AudioStream
	file_streams[path] = st
	if st == null:
		file_stats["broken"] += 1
		return null
	file_stats["loaded"] += 1
	if loop:
		if st is AudioStreamWAV:
			var w := st as AudioStreamWAV
			w.loop_mode = AudioStreamWAV.LOOP_FORWARD
			w.loop_begin = 0
			w.loop_end = int(w.get_length() * w.mix_rate)
		elif "loop" in st:
			st.set("loop", true)
	return st

## One of a sound's files, never the same one twice running; a file that will not load
## is dropped from the list. [] when no file is left (the made sound plays instead).
func _pick_file(nm: String, loop: bool) -> Array:
	while files.has(nm):
		var paths: Array = files[nm]
		if paths.is_empty():
			files.erase(nm)
			break
		var k := _other(paths.size(), paths.find(last_f.get(nm, "")))
		var st := file_stream(paths[k], loop)
		if st != null:
			last_f[nm] = paths[k]
			return [st, paths[k]]
		paths.remove_at(k)
	return []

## A take at random, never `last` again (each of the others equally likely).
func _other(n: int, last: int) -> int:
	if n <= 1:
		return 0
	if last < 0 or last >= n:
		return rng.randi_range(0, n - 1)
	var k := rng.randi_range(0, n - 2)
	return k + 1 if k >= last else k

## Forget a player's old entry (a sound that ended this frame, before the tick swept it):
## a player reused at once must not be counted twice.
func _forget(p: Node) -> void:
	for j in range(slots.size() - 1, -1, -1):
		if slots[j]["p"] == p:
			slots.remove_at(j)

## How many voices are sounding now.
func voices() -> int:
	var n := 0
	for s in slots:
		if s["p"].playing:
			n += 1
	return n

## Play a sound. `at`: null (flat), a Vector3, or a Node3D it follows.
## Returns the player (to change its loudness while it sounds), or null.
func play(nm: String, vol_db := 0.0, at = null, pitch := 1.0) -> Node:
	var w0 := Time.get_ticks_usec()
	var r := _play(nm, vol_db, at, pitch)
	work_us += Time.get_ticks_usec() - w0
	return r

func _play(nm: String, vol_db: float, at, pitch: float) -> Node:
	nm = ALIAS.get(nm, nm)
	if not files_found:
		find_files()
	if not R.has(nm) and not files.has(nm):
		return null
	if not armed or muted:
		stats["held"] += 1
		return null
	var meta: Array = R[nm] if R.has(nm) else FILE_META
	var loop: bool = meta[4] or (not R.has(nm) and nm.begins_with("air_"))
	var st: AudioStream = null
	var gain := 0.0
	var src := "made"
	var vi := 0
	var picked := _pick_file(nm, loop) if files.has(nm) else []
	if not picked.is_empty():
		st = picked[0]
		src = "file"
		gain = Levels.file_db((picked[1] as String).get_file().get_basename(), nm)
		file_stats["played"] += 1
	else:
		if not R.has(nm):
			return null
		gain = float(meta[2]) + Levels.made_db(nm)
		if gain <= Levels.OFF + 1.0:
			file_stats["made_off"] += 1
			return null
		if not cache.has(nm) or (cache[nm] as Array).is_empty():
			if meta[0] == "air":
				# the air is never worth a stall: it waits for the baker
				prefer([nm])
				stats["not_ready"] += 1
				return null
			bake_one(nm)
			stats["baked_now"] += 1
		var vars: Array = cache[nm]
		var k := _other(vars.size(), int(last_v.get(nm, -1)))
		last_v[nm] = k
		st = vars[k]
		vi = k + 1
	var base: float = float(CLASS_DB[meta[0]]) + gain + vol_db
	var three := at != null
	var pos := Vector3.ZERO
	if three:
		pos = (at as Node3D).global_position if at is Node3D else at
		var d := _cam_dist(pos)
		if d > FAR:
			stats["dropped"] += 1
			return null
		base += _att(d)
	# a free voice, or the quietest one if it is quieter than this
	var n := voices()
	if n >= VOICES:
		var qi := -1
		var ql := 1e9
		var now := Time.get_ticks_msec()
		for j in slots.size():
			var s: Dictionary = slots[j]
			if not s["p"].playing:
				continue
			var l: float = s["base"] - 30.0 * clampf((now - s["t0"]) / 1000.0 / maxf(s["len"], 0.01), 0.0, 1.0)
			if l < ql:
				ql = l
				qi = j
		if qi < 0 or ql >= base:
			stats["dropped"] += 1
			return null
		slots[qi]["p"].stop()
		slots.remove_at(qi)
		stats["stolen"] += 1
	var pool: Array = p3 if three else p2
	var p: Node = null
	for c in pool:
		if not c.playing:
			p = c
			break
	if p == null:
		stats["dropped"] += 1
		return null
	var grp: String = GROUP_OF_CLASS.get(meta[0], "things")
	# step 10: every play varied by its group (levels.gd PITCH_SPREAD: 5 to 10 % in all)
	var spread: float = float(Levels.PITCH_SPREAD.get(grp, 0.04))
	p.stream = st
	# a long file is decoded as it plays, never whole (a whole song froze the phone build 1.35 s)
	p.playback_type = AudioServer.PLAYBACK_TYPE_STREAM if src == "file" and st.get_length() > Levels.STREAM_OVER_S else AudioServer.PLAYBACK_TYPE_DEFAULT
	var own := gain + vol_db + rng.randf_range(-Levels.LOUD_SPREAD_DB, Levels.LOUD_SPREAD_DB)
	p.set_meta("gain_db", gain)
	p.set_meta("src", src)
	p.set_meta("grp", grp)
	p.set_meta("own_db", own)
	p.pitch_scale = pitch * (1.0 + rng.randf_range(-spread, spread))
	if three:
		(p as AudioStreamPlayer3D).global_position = pos
	_forget(p)
	# the limiter looks at this one before it starts: everything eases down first if need be
	var env := env_of(st) if src == "made" else PackedFloat32Array()
	var new_pk := 1.0
	if not env.is_empty():
		new_pk = 0.0
		for b in mini(env.size(), int(Levels.LOOK_S * 100.0 * p.pitch_scale) + 2):
			new_pk = maxf(new_pk, env[b])
	var own_at := own + _mix_db(grp) - limit_db + (_att(_cam_dist(pos)) if three else 0.0)
	_limit(0.0, db_to_linear(own_at) * new_pk)
	p.volume_db = own + _mix_db(grp)
	for s2 in slots:
		if s2["p"].playing:
			s2["p"].volume_db = float(s2["p"].get_meta("own_db", 0.0)) + _mix_db(str(s2["grp"]))
	p.play()
	_rec_id += 1
	slots.append({"p": p, "three": three, "base": base, "t0": Time.get_ticks_msec(), "len": INF if loop else st.get_length() / p.pitch_scale, "follow": at if at is Node3D else null, "name": nm, "src": src,
		"grp": grp, "cls": meta[0], "env": env, "mt": mix_t, "pitch": p.pitch_scale, "loop": loop, "id": _rec_id})
	if recording:
		rec_plays.append([_rec_id, nm, vi, snappedf(mix_t, 0.0001), p.pitch_scale, int(meta[3]) if src == "made" else 0, loop])
		_record()
	stats["played"] += 1
	stats["max_voices"] = maxi(stats["max_voices"], voices())
	return p

## A stream made elsewhere (an old sound another file still builds) through
## the same pool, cap and mute, flat and at its own loudness.
func play_stream(nm: String, st: AudioStream, vol_db := 0.0) -> Node:
	if not armed or muted:
		stats["held"] += 1
		return null
	if voices() >= VOICES:
		stats["dropped"] += 1
		return null
	for c in p2:
		if not c.playing:
			c.stream = st
			var grp := "things"
			var cls := "things"
			var base_nm := nm.trim_suffix("_old")
			if R.has(base_nm):
				cls = R[base_nm][0]
				grp = GROUP_OF_CLASS.get(cls, "things")
			c.set_meta("grp", grp)
			c.set_meta("own_db", vol_db)
			c.volume_db = vol_db + _mix_db(grp)
			c.pitch_scale = 1.0 + rng.randf_range(-0.03, 0.03)
			_forget(c)
			c.play()
			slots.append({"p": c, "three": false, "base": vol_db - 18.0, "t0": Time.get_ticks_msec(), "len": st.get_length(), "follow": null, "name": nm,
				"grp": grp, "cls": cls, "env": env_of(st), "mt": mix_t, "pitch": c.pitch_scale, "loop": false, "id": -1})
			stats["played"] += 1
			stats["max_voices"] = maxi(stats["max_voices"], voices())
			return c
	stats["dropped"] += 1
	return null

func stop_all() -> void:
	for s in slots:
		s["p"].stop()
	slots.clear()

func _cam_dist(p: Vector3) -> float:
	var vp := get_viewport()
	var cam := vp.get_camera_3d() if vp else null
	if cam == null:
		return UNIT
	return cam.global_position.distance_to(p)

static func _att(d: float) -> float:
	return -20.0 * log(maxf(d, UNIT) / UNIT) / log(10.0)

var job := {}                     # the variant being made in stages by the background baker

func _job_step() -> void:
	var t0 := Time.get_ticks_usec()
	var nm: String = job["nm"]
	var meta: Array = R[nm]
	var have: int = (cache[nm] as Array).size() if cache.has(nm) else 0
	if have >= job["v"]:
		job = {}
		return
	match job["stage"]:
		0:
			job["x"] = raw(nm, job["v"])
		1:
			job["x"] = finish(job["x"], int(meta[3]), float(CLASS_DB[meta[0]]), bool(meta[4]), "%s_%d" % [nm, job["v"]])
		2:
			if not cache.has(nm):
				cache[nm] = []
			(cache[nm] as Array).append(to_wav(job["x"], int(meta[3]), bool(meta[4])))
	var us := Time.get_ticks_usec() - t0
	job["us"] += us
	stage_max_us = maxi(stage_max_us, us)
	job["stage"] += 1
	if job["stage"] > 2:
		bake_us[nm] = bake_us.get(nm, 0) + job["us"]
		job = {}

## Move these to the front of the baker's queue (the place's own sounds first).
func prefer(names: Array) -> void:
	var front := []
	for nm in names:
		nm = ALIAS.get(nm, nm)
		if R.has(nm) and (not cache.has(nm) or (cache[nm] as Array).size() < int(R[nm][1])):
			queue.erase(nm)
			front.append(nm)
	queue = front + queue

# ---------------------------------------------------------------- baking
## Make the next variant of a sound not yet made. True when all its variants are made.
static func bake_one(nm: String) -> bool:
	if not R.has(nm):
		return true
	var meta: Array = R[nm]
	if not cache.has(nm):
		cache[nm] = []
	var have: Array = cache[nm]
	if have.size() >= int(meta[1]):
		return true
	var t0 := Time.get_ticks_usec()
	var v := have.size() + 1
	var x := raw(nm, v)
	have.append(to_wav(finish(x, int(meta[3]), float(CLASS_DB[meta[0]]), bool(meta[4]), "%s_%d" % [nm, v]), int(meta[3]), bool(meta[4])))
	var us := Time.get_ticks_usec() - t0
	bake_us[nm] = bake_us.get(nm, 0) + us
	bake_max_us = maxi(bake_max_us, us)
	return have.size() >= int(meta[1])

## Make a sound's every variant now (and keep them for every place).
static func bake(nm: String) -> void:
	while not bake_one(nm):
		pass

static func bake_all() -> void:
	for nm in R:
		bake(nm)

## STEP 10, the board walked with three measures (test/sound-rules.mjs: a bare tone, harsh
## between 2 and 5 kHz, a click at the start). A sound that failed is MENDED here:
## name: [breath (Synth.breathe's amount), dull (a low pass at this Hz, 0 = none)].
## What still fails after its mend is turned well down in levels.gd (MADE_TURNED, 8 dB or more).
## raw_old() is the sound as it was (the board plays old beside new).
const MEND := {
	# voices: a beep gets breath (a toy whistle reads as a creature)
	"bark": [0.9, 0], "bark_soft": [0.9, 0], "bark_muffled": [0.9, 0], "yip": [0.8, 0], "whine": [1.0, 0],
	"oof": [1.2, 0], "yawn": [1.0, 0], "miaow": [1.0, 0], "cat_call": [1.0, 0],
	"laugh": [1.0, 0], "tut": [1.0, 0], "ooh": [1.2, 0], "hey": [1.0, 0], "hm": [1.2, 0], "oh": [1.0, 0],
	# knocks: a ringing tone becomes a knock with a body
	"thud": [1.4, 0], "thump": [1.4, 0], "bump": [1.4, 0], "door_shut": [1.2, 0], "crash": [1.2, 0],
	"bin_lid": [1.0, 2600], "gulp": [1.2, 0], "bounce": [1.0, 0], "pegs": [0.8, 0], "squeak": [1.0, 0],
	# the screen's own sounds: a mallet's breath under the note
	"pick": [0.7, 0], "drop": [0.8, 0], "deliver": [0.8, 0], "win": [0.8, 0], "turn": [1.2, 0],
	"snag": [0.7, 0], "pat": [1.0, 0], "stamp": [0.9, 0],
	# harsh ones: duller
	"scrabble": [0.6, 1800], "sniff": [0.0, 1900], "hiss": [0.0, 2000], "plate": [0.3, 2200],
	"pigeons": [0.0, 2000], "shake": [0.0, 2000], "splash": [0.0, 2200], "jingle": [0.6, 2600],
	# the air
	"lady_pleased": [1.0, 0], "lady_surprised": [1.0, 0], "lady_tut": [1.0, 0], "goal_pop": [0.9, 0], "friend_up": [0.9, 0],
	"nap": [0.8, 0], "dream": [0.9, 0], "wake": [0.9, 0], "button": [0.6, 0],
	"chirp": [1.0, 0], "swift": [1.2, 0], "owl": [1.2, 0], "clatter": [0.6, 0], "cart": [0.4, 0], "radio": [0.6, 0],
	"coo": [1.2, 0], "tweet": [1.0, 0], "teechu": [1.0, 0], "warble": [1.0, 0], "trill": [1.0, 0],
}

## The raw samples of one variant, mended (for the game, the board, the tests and the sheet).
static func raw(nm: String, v: int) -> PackedFloat32Array:
	var x := recipe(nm, v)
	if MEND.has(nm):
		var m: Array = MEND[nm]
		var rate := int(R[nm][3]) if R.has(nm) else Synth.RATE
		if float(m[0]) > 0.0:
			x = Synth.breathe(x, float(m[0]), 31 * v + nm.length(), rate)
		if float(m[1]) > 0.0:
			x = Synth.filt(Synth.filt(x, "lp", float(m[1]), 0.707, rate), "lp", float(m[1]), 0.707, rate)
	return x

## The sound as it was before step 10 (the board's "old"): no mend, the old paw.
static func raw_old(nm: String, v: int) -> PackedFloat32Array:
	if nm.begins_with("paw_"):
		var g := nm.substr(4)
		g = {"cobble": "pavement", "carpet": "grass", "tile": "wood"}.get(g, g)
		return Synth.paw_old(g, v)
	return recipe(nm, v)

## The recipe of one variant, as made.
static func recipe(nm: String, v: int) -> PackedFloat32Array:
	match nm:
		"paw_pavement", "paw_cobble", "paw_grass", "paw_gravel", "paw_wood", "paw_carpet", "paw_tile":
			return Synth.paw(nm.substr(4), v)
		"jingle": return Synth.jingle(v)
		"scrabble": return Synth.scrabble(v)
		"bark": return Synth.bark(v, "full")
		"bark_soft": return Synth.bark(v, "soft")
		"bark_muffled": return Synth.bark(v, "muffled")
		"yip": return Synth.yip(v)
		"whine": return Synth.whine(v)
		"growl": return Synth.growl(v)
		"huff": return Synth.huff(v)
		"yawn": return Synth.yawn(v)
		"pant": return Synth.pant(v)
		"sniff": return Synth.sniff(v)
		"thump": return Synth.thump(v)
		"chomp": return Synth.chomp(v)
		"gulp": return Synth.gulp(v)
		"thud": return Synth.thud(v)
		"oof": return Synth.oof(v)
		"hop": return Synth.hop(v)
		"shake": return Synth.shake(v)
		"miaow": return Synth.miaow(v)
		"cat_call": return Synth.cat_call(v)
		"purr": return Synth.purr(v)
		"hiss": return Synth.hiss(v)
		"laugh", "tut", "ooh", "hey", "hm", "oh", "sigh": return Synth.person(nm, v)
		"tweet", "teechu", "warble", "trill": return Synth.bird(nm, v)
		"breeze": return Synth.breeze(v)
		"bees": return Synth.bees(v)
		"clock": return Synth.clock()
		"train": return Synth.train(v)
		"steal", "lady_pleased", "lady_surprised", "lady_tut", "goal_pop", "friend_up", "nap", "dream", "wake", "button":
			return Synth.evening(nm, v)
		"chirp": return Synth.chirp(v)
		"swift": return Synth.swift(v)
		"owl": return Synth.owl(v)
		"hum": return Synth.hum(v)
		"radio": return Synth.radio(v)
		"clatter": return Synth.clatter(v)
		"cart": return Synth.cart(v)
		"pick", "drop", "deliver", "win", "turn", "snag", "thunk", "pat", "stamp": return Synth.cue(nm, v)
	return Synth.thing(nm, v)

## Soft ends, no steady offset, loudness to its class, never over -1 dB.
static func finish(x: PackedFloat32Array, rate: int, target_db: float, loop := false, key := "") -> PackedFloat32Array:
	var n := x.size()
	if n == 0:
		return x
	if not loop:
		var fi := mini(int(0.004 * rate), n / 4)
		var fo := mini(int(0.015 * rate), n / 3)
		for i in fi:
			x[i] *= 0.5 - 0.5 * cos(PI * float(i) / fi)
		for i in fo:
			x[n - 1 - i] *= 0.5 - 0.5 * cos(PI * float(i) / fo)
	# the steady offset out, shaped by a window so the ends stay at zero
	var sx := 0.0
	for i in n:
		sx += x[i]
	var m := sx / maxf(n * 0.5, 1.0)
	var pk := 0.0
	var cr := 1.0
	var ci := 0.0
	var dc := cos(TAU / n)
	var ds := sin(TAU / n)
	for i in n:
		x[i] -= m * (0.5 - 0.5 * cr)
		pk = maxf(pk, absf(x[i]))
		var nr := cr * dc - ci * ds
		ci = ci * dc + cr * ds
		cr = nr
	# loudness: the gain measured once by the rule test (gains.gd), else measured now
	var g := 1.0
	if key != "" and Gains.G.has(key):
		g = Gains.G[key]
	else:
		g = pow(10.0, (target_db - loudness_db(x, rate)) / 20.0)
	last_gain = g
	if pk * g > 0.89:
		g = 0.89 / pk
	for i in n:
		x[i] *= g
	return x

## Loudness as a small phone speaker hears it: the band 300 Hz to 6 kHz, the
## loudest tenth of a second (RMS), in dB below full scale.
static func loudness_db(x: PackedFloat32Array, rate: int) -> float:
	var w := Synth.filt(Synth.filt(x, "hp", 300.0, 0.707, rate), "lp", minf(6000.0, rate * 0.45), 0.707, rate)
	var win := int(0.1 * rate)
	var hop := int(0.025 * rate)
	var best := 0.0
	var sq := PackedFloat32Array()
	sq.resize(w.size() + 1)
	var acc := 0.0
	for i in w.size():
		acc += w[i] * w[i]
		sq[i + 1] = acc
	var i0 := 0
	while true:
		var i1 := mini(i0 + win, w.size())
		best = maxf(best, (sq[i1] - sq[i0]) / win)
		if i1 >= w.size():
			break
		i0 += hop
	return 10.0 * log(maxf(best, 1e-12)) / log(10.0)

static func to_wav(x: PackedFloat32Array, rate: int, loop := false) -> AudioStreamWAV:
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = rate
	w.stereo = false
	var b := PackedByteArray()
	b.resize(x.size() * 2)
	for i in x.size():
		b.encode_s16(i * 2, int(clampf(x[i], -1.0, 1.0) * 32767.0))
	w.data = b
	if loop:
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = x.size()
	return w
