extends Node
## Every place's sounds. Since 4 Dec (the SOUND lane) this is a thin front for
## the sound engine (res://sound/sound.gd): every name other files call still
## plays, now through the engine's pool (12 voices at most), its mute and its
## soft round sounds. It also gives the place's dog her own sounds (paws, tag,
## pant, ...; res://sound/dog_sound.gd) and the place its air (res://sound/air.gd).
## Nothing plays before the first touch.

const RATE := 22050
const SoundEngine := preload("res://sound/sound.gd")
const DogSound := preload("res://sound/dog_sound.gd")
const AirScript := preload("res://sound/air.gd")
const CastScript := preload("res://sound/cast_sound.gd")
const MusicScript := preload("res://sound/music.gd")
var streams := {}                 # old streams still made by files that extend this one
var players: Array[AudioStreamPlayer] = []
var next := 0
var played := {}
var engine: Node
var dog_sound: Node = null
var air: Node = null
var cast: Node = null

func _ready() -> void:
	engine = SoundEngine.new()
	engine.name = "Sound"
	add_child(engine)
	# the one music player of the game (brief 109): silent unless levels.gd gives the place music
	MusicScript.ensure(get_tree())
	_hook.call_deferred()

## After the place has made its dog: her sounds, and the air of the place.
func _hook() -> void:
	var host := get_parent()
	if host == null:
		return
	# (WORLD lane merge fix, step 8) the phone build makes every place once and takes it straight out
	# of the tree: hook up the next time the place is in view, not while it is out (no world to ask)
	if not is_inside_tree():
		if not tree_entered.is_connected(_hook):
			tree_entered.connect(_hook, CONNECT_ONE_SHOT | CONNECT_DEFERRED)
		return
	var d = host.get("dog")
	if d is Node3D and d.get("body") != null and dog_sound == null:
		dog_sound = DogSound.new()
		dog_sound.name = "DogSound"
		dog_sound.setup(engine, d)
		add_child(dog_sound)
		engine.prefer(["paw_" + dog_sound.ground_under(), "jingle", "bark", "bark_soft", "hop", "thud", "pant", "yip", "huff", "whine", "scrabble"])
	if cast == null and (host.get("cat") != null or host.get("lady") != null) and host.get("story_events") != null:
		cast = CastScript.new()
		cast.name = "CastSound"
		cast.setup(engine, host)
		add_child(cast)
		engine.prefer(["paw_pavement", "paw_grass", "miaow", "cat_call", "hiss", "purr", "laugh", "tut", "oh", "hm", "hey", "ooh"])
	if air == null:
		air = AirScript.new()
		air.name = "Air"
		air.setup(engine, host)
		add_child(air)

func play(name: String, vol_db := 0.0) -> void:
	played[name] = played.get(name, 0) + 1
	if dog_sound != null and dog_sound.voice(name, vol_db):
		return
	if cast != null and cast.voice(name, vol_db):
		return
	if engine.has_sound(name):
		engine.play(name, vol_db)
	elif streams.has(name):
		engine.play_stream(name, streams[name], vol_db)

## A sound at a place in the world (it fades with distance from the camera).
func play_at(name: String, at, vol_db := 0.0) -> Node:
	played[name] = played.get(name, 0) + 1
	return engine.play(name, vol_db, at)

# ---- kept for the files that extend this one (they build a few old sounds with these)
func _wav(samples: PackedFloat32Array) -> AudioStreamWAV:
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = RATE
	w.stereo = false
	var b := PackedByteArray()
	b.resize(samples.size() * 2)
	for i in samples.size():
		b.encode_s16(i * 2, int(clampf(samples[i], -1.0, 1.0) * 32767.0))
	w.data = b
	return w

func _tone(f0: float, f1: float, dur: float, vol: float, noise: float, vib := 0.0) -> AudioStreamWAV:
	var n := int(RATE * dur)
	var s := PackedFloat32Array()
	s.resize(n)
	var ph := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	for i in n:
		var t := float(i) / RATE
		var f := lerpf(f0, f1, t / dur) + sin(t * TAU * 18.0) * vib
		ph += f / RATE
		var env := minf(1.0, t / 0.005) * (1.0 - t / dur) * (1.0 - t / dur)
		s[i] = (sin(ph * TAU) * (1.0 - noise) + rng.randf_range(-1.0, 1.0) * noise) * env * vol
	return _wav(s)

func _notes(fs: Array, each: float, vol: float) -> AudioStreamWAV:
	var n := int(RATE * each * fs.size() + RATE * 0.25)
	var s := PackedFloat32Array()
	s.resize(n)
	for k in fs.size():
		var start := int(RATE * each * k)
		var ph := 0.0
		for i in range(start, n):
			var t := float(i - start) / RATE
			ph += fs[k] / RATE
			var env := minf(1.0, t / 0.006) * exp(-t * 6.0)
			s[i] += (sin(ph * TAU) + 0.25 * sin(ph * TAU * 2.0)) * env * vol / sqrt(fs.size())
	return _wav(s)

func _bark(muffled: bool, gain := 1.0) -> AudioStreamWAV:
	var n := int(RATE * 0.24)
	var s := PackedFloat32Array()
	s.resize(n)
	var ph := 0.0
	var lp := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = 3
	var cut := 0.08 if muffled else 0.35
	for i in n:
		var t := float(i) / RATE
		var f := lerpf(560.0, 280.0, minf(1.0, t / 0.16))
		ph += f / RATE
		var saw := (fposmod(ph, 1.0) * 2.0 - 1.0) * 0.6 + sin(ph * TAU) * 0.6
		var env := minf(1.0, t / 0.012) * exp(-t * 14.0)
		var x := (saw + rng.randf_range(-1.0, 1.0) * 0.35) * env
		lp += (x - lp) * cut
		s[i] = lp * (0.45 if muffled else 0.8) * gain
	return _wav(s)
