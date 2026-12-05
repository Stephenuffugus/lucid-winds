extends Node
## MUSIC (brief 109, 5 Dec). One player for the whole game, at the root beside the
## places (made by the first place's sfx or the board; no autoload, no shared file).
## - Which place plays which files, in order or shuffled, and every level and fade: the
##   table in levels.gd. A place with no music is silent, as before.
## - Songs live in game/sound/music/, which is NEVER packed into the download (its
##   .gdignore): the web build puts the folder beside the page as music/, and a song is
##   fetched only after the game has started, the first time a place wants it. On the
##   box and in the editor the file is read from the folder itself.
## - Played as a STREAM (decoded a slice at a time as it plays): a whole three-minute
##   song decoded at once froze the phone build 1.35 s and took 121 MB (NOTES step 1).
## - Nothing plays before the first touch. Its own on and off: the board's button,
##   the page's `window.bbMusicOff = true` or localStorage "bb_music" = "0", "?music=0".
##   The page's mute (bbMuted) silences it with everything else.

const Levels := preload("res://sound/levels.gd")
const SoundEngine := preload("res://sound/sound.gd")
const DIR := "res://sound/music"
## The drawer's place for each place's scene (any other scene is "default").
const SCENE_PLACE := {"home.tscn": "home", "corner.tscn": "corner", "town.tscn": "town", "street.tscn": "street",
	"lineup.tscn": "lineup", "board.tscn": "sounds", "main.tscn": "kitchen", "garden.tscn": "garden", "show.tscn": "meet"}
const KEEP := 3                    # songs kept in memory (compressed, about 2.5 MB each)

static var it: Node = null
static var user_off := false       # the board's button

var table: Dictionary = Levels.MUSIC.duplicate(true)
var place := ""
var playing_file := ""
var a: AudioStreamPlayer
var b: AudioStreamPlayer
var cur: AudioStreamPlayer = null  # the one fading in or playing
var lin := {}                      # player -> its fade level 0..1
var target := {}                   # player -> where its fade is going
var rate := {}                     # player -> fade speed (level a second)
var order := {}                    # place -> {"list": [...], "i": n}
var streams := {}                  # file -> AudioStream (KEEP at most)
var fetching := ""                 # the file being fetched on the web
var failed := {}                   # file -> why it will not play (never tried again)
var gap := 0.0
var want_file := ""                # the board's audition: play this file whatever the table says
var place_override := ""           # tests only: be in this place
var page_off := false
var _poll := 0.0
var _web := false
var stats := {"started": 0, "fetched": 0, "fetch_ms": 0.0, "bytes": 0, "failed": 0, "held": 0, "changes": 0}

## Make the one music player if there is none yet (called by every place's sfx and the board).
static func ensure(tree: SceneTree) -> Node:
	if it == null or not is_instance_valid(it):
		it = (load("res://sound/music.gd") as GDScript).new()
		it.name = "Music"
		tree.root.add_child.call_deferred(it)
	return it

func _ready() -> void:
	_web = OS.has_feature("web")
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in 2:
		var p := AudioStreamPlayer.new()
		p.playback_type = AudioServer.PLAYBACK_TYPE_STREAM
		p.volume_db = -80.0
		add_child(p)
		p.finished.connect(_on_finished.bind(p))
		lin[p] = 0.0
		target[p] = 0.0
		rate[p] = 1.0
		if i == 0:
			a = p
		else:
			b = p
	var br := get_node_or_null("/root/Bridge")
	if br != null and br.has_method("handle"):
		br.handle("music", func(x): return cmd(x if x is Dictionary else {}))
	if _web:
		_check_page()

func on() -> bool:
	return not user_off and not page_off

func _process(dt: float) -> void:
	if _web:
		_poll -= dt
		if _poll <= 0.0:
			_poll = 0.5
			_check_page()
	# the place in view (the world swaps the current scene; a place run alone is the current scene)
	var cs := get_tree().current_scene
	var pl := place_override if place_override != "" else place_of(cs)
	if pl != place:
		place = pl
		stats["changes"] += 1
		_next_song(true)
	# fades
	for p in [a, b]:
		var l: float = lin[p]
		var t: float = target[p]
		if l != t:
			l = move_toward(l, t, rate[p] * dt)
			lin[p] = l
		# step 10: through the master, and under the dog: down a little while she (or anyone) speaks
		p.volume_db = Levels.MUSIC_DB + Levels.MASTER_DB + SoundEngine.duck_db * Levels.MUSIC_DUCK + linear_to_db(maxf(l, 0.0001))
		if l <= 0.0 and t <= 0.0 and p.playing:
			p.stop()
	# step 10: the air drops a little under music that is playing
	SoundEngine.music_on = (a.playing and lin[a] > 0.05) or (b.playing and lin[b] > 0.05)
	# the first touch, the switch turned on, or a gap between two songs ending
	if cur == null or not cur.playing:
		if gap > 0.0:
			gap -= dt
		elif SoundEngine.armed and on() and not _songs().is_empty() and fetching == "":
			_next_song(false)

## The place a scene is.
static func place_of(n: Node) -> String:
	if n == null:
		return ""
	var f := n.scene_file_path.get_file()
	return SCENE_PLACE.get(f, f.get_basename() if f != "" else str(n.name).to_lower())

func _songs() -> Array:
	var e = table.get(place, table.get("default", null))
	if e == null:
		return []
	return Array(e.get("files", [])).filter(func(f): return not failed.has(f))

## Start the place's next song (fading the old one out). `changed`: the place changed.
func _next_song(changed: bool) -> void:
	var list := _songs()
	if list.is_empty():
		_fade_out_all(Levels.MUSIC_CROSS_S)
		playing_file = ""
		return
	if changed and list.has(playing_file):
		return                         # the next place plays the same song: it carries on
	if not SoundEngine.armed or not on():
		stats["held"] += 1
		return
	var o: Dictionary = order.get(place, {})
	if o.is_empty() or o.get("of", []) != list:
		o = {"of": list.duplicate(), "list": list.duplicate(), "i": 0}
		if str(table.get(place, table.get("default", {})).get("order", "in order")) == "shuffle":
			o["list"].shuffle()
		order[place] = o
	var f: String = o["list"][int(o["i"]) % o["list"].size()]
	o["i"] = int(o["i"]) + 1
	if str(table.get(place, table.get("default", {})).get("order", "")) == "shuffle" and int(o["i"]) % o["list"].size() == 0:
		var last: String = f
		o["list"].shuffle()
		if o["list"].size() > 1 and o["list"][0] == last:
			o["list"].reverse()
	var st: AudioStream = streams.get(f, null)
	if st == null:
		_load(f, changed)
		return
	_start(f, st, changed)

func _start(f: String, st: AudioStream, changed: bool) -> void:
	var old := cur
	var nxt := b if cur == a else a
	if "loop" in st:
		st.set("loop", false)
	nxt.stream = st
	nxt.playback_type = AudioServer.PLAYBACK_TYPE_STREAM
	lin[nxt] = 0.0
	nxt.volume_db = -80.0
	nxt.play()
	var fade := Levels.MUSIC_CROSS_S if (changed and old != null and old.playing) else Levels.MUSIC_FADE_IN_S
	target[nxt] = 1.0
	rate[nxt] = 1.0 / maxf(fade, 0.05)
	if old != null and old != nxt:
		target[old] = 0.0
		rate[old] = 1.0 / maxf(Levels.MUSIC_CROSS_S, 0.05)
	cur = nxt
	playing_file = f
	stats["started"] += 1

func _fade_out_all(s: float) -> void:
	for p in [a, b]:
		target[p] = 0.0
		rate[p] = 1.0 / maxf(s, 0.05)

func _on_finished(p: AudioStreamPlayer) -> void:
	if p == cur:
		cur = null
		playing_file = ""
		gap = Levels.MUSIC_GAP_S

## Read the song from the folder (the box, the editor), else fetch it from beside the page.
func _load(f: String, changed: bool) -> void:
	var path := DIR.path_join(f)
	if FileAccess.file_exists(path):
		_got(f, FileAccess.get_file_as_bytes(path), changed)
		return
	if not _web:
		_fail(f, "no file")
		return
	fetching = f
	var h := HTTPRequest.new()
	add_child(h)
	var t0 := Time.get_ticks_msec()
	h.request_completed.connect(func(_res, code, _hd, body: PackedByteArray):
		h.queue_free()
		fetching = ""
		stats["fetch_ms"] = Time.get_ticks_msec() - t0
		if code != 200:
			_fail(f, "http %d" % code)
			return
		stats["fetched"] += 1
		_got(f, body, changed))
	var base := str(JavaScriptBridge.eval("location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '')", true))
	if h.request(base + "music/" + f.uri_encode()) != OK:
		h.queue_free()
		fetching = ""
		_fail(f, "request")

func _got(f: String, bytes: PackedByteArray, changed: bool) -> void:
	var st: AudioStream = null
	var ext := f.get_extension().to_lower()
	if bytes.size() > 0:
		if ext == "ogg":
			st = AudioStreamOggVorbis.load_from_buffer(bytes)
		elif ext == "mp3":
			st = AudioStreamMP3.load_from_buffer(bytes)
		elif ext == "wav":
			st = AudioStreamWAV.load_from_buffer(bytes)
	if st == null or st.get_length() <= 0.0:
		_fail(f, "not a sound")
		return
	stats["bytes"] += bytes.size()
	streams[f] = st
	while streams.size() > KEEP:
		var k = streams.keys()[0]
		if k == f or k == playing_file:
			break
		streams.erase(k)
	# the place may have changed while it came: play it only if it is still wanted
	if (f == want_file or _songs().has(f)) and SoundEngine.armed and on():
		_start(f, st, changed)

func _fail(f: String, why: String) -> void:
	failed[f] = why
	stats["failed"] += 1
	if f == want_file:
		want_file = ""
		return
	# the place's next song, or (none left) the old place's music fades away
	if _songs().is_empty():
		_fade_out_all(Levels.MUSIC_CROSS_S)
		playing_file = ""
	else:
		_next_song(true)

func _check_page() -> void:
	var r = JavaScriptBridge.eval("(function(){try{return (window.bbMusicOff||localStorage.getItem('bb_music')==='0'||/[?&]music=0/.test(location.search))?1:0}catch(e){return 0}})()", true)
	_set_page_off(int(r) == 1)

func _set_page_off(v: bool) -> void:
	if v == page_off:
		return
	page_off = v
	if not on():
		_fade_out_all(1.0)

## The board's button (and the page's switch through set_page_off).
static func set_on(v: bool) -> void:
	user_off = not v
	if it != null and is_instance_valid(it) and not v:
		it._fade_out_all(1.0)

## Play one file now (the board's "music" group), whatever the place's table says.
func audition(f: String) -> void:
	want_file = f
	failed.erase(f)
	var st: AudioStream = streams.get(f, null)
	if st == null:
		_load(f, true)
	elif SoundEngine.armed and on():
		_start(f, st, true)

func info() -> Dictionary:
	return {"place": place, "playing": playing_file, "on": on(), "user_off": user_off, "page_off": page_off,
		"armed": SoundEngine.armed, "levels": {"a": snappedf(a.volume_db, 0.1), "b": snappedf(b.volume_db, 0.1)},
		"songs": _songs(), "fetching": fetching, "failed": failed, "stats": stats, "kept": streams.keys(),
		"types": [a.playback_type, b.playback_type]}

func cmd(x: Dictionary) -> Dictionary:
	if x.has("table"):                 # tests only: a table of test files
		table = x["table"]
		order.clear()
		place = ""                     # picked up again next frame
	if x.has("on"):
		set_on(bool(x["on"]))
	if x.has("audition"):
		audition(str(x["audition"]))
	return info()
