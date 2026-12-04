extends Node
## Every sound is made in code at start-up (no sound files): short synthesized
## buffers played by a small pool. Nothing plays before the first touch on the
## web (the browser holds audio until then).

const RATE := 22050
var streams := {}
var players: Array[AudioStreamPlayer] = []
var next := 0
var played := {}

func _ready() -> void:
	for i in 6:
		var p := AudioStreamPlayer.new()
		add_child(p)
		players.append(p)
	streams["bark"] = _bark(false)
	streams["bark_muffled"] = _bark(true)
	streams["bark_soft"] = _bark(true, 0.5)
	streams["thunk"] = _tone(110.0, 80.0, 0.14, 0.7, 0.25)
	streams["pick"] = _tone(520.0, 860.0, 0.09, 0.35, 0.0)
	streams["drop"] = _tone(240.0, 150.0, 0.11, 0.45, 0.1)
	streams["deliver"] = _notes([660.0, 880.0], 0.13, 0.4)
	streams["win"] = _notes([523.0, 659.0, 784.0, 1046.0], 0.14, 0.4)
	streams["snag"] = _tone(320.0, 180.0, 0.16, 0.4, 0.0, 30.0)
	streams["hop"] = _tone(300.0, 420.0, 0.06, 0.18, 0.3)
	streams["land"] = _tone(120.0, 90.0, 0.07, 0.3, 0.4)
	streams["turn"] = _tone(900.0, 700.0, 0.05, 0.25, 0.0)
	streams["hey"] = _notes([392.0, 523.0], 0.09, 0.3)
	streams["hm"] = _notes([330.0], 0.12, 0.18)
	# the dog's voice for its moods (dog_mood.gd VOICE)
	streams["yip"] = _tone(700.0, 1100.0, 0.09, 0.3, 0.15)
	streams["whine"] = _tone(820.0, 600.0, 0.45, 0.16, 0.05, 25.0)
	streams["huff"] = _tone(180.0, 140.0, 0.12, 0.22, 0.75)
	streams["yawn"] = _tone(380.0, 220.0, 0.6, 0.14, 0.35, 6.0)

func play(name: String, vol_db := 0.0) -> void:
	if not streams.has(name):
		return
	var p := players[next]
	next = (next + 1) % players.size()
	p.stream = streams[name]
	p.volume_db = vol_db
	p.play()
	played[name] = played.get(name, 0) + 1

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

func _bark(muffled: bool, gain := 1.0) -> AudioStreamWAV:
	# a "woof": a falling buzzy tone with a breathy edge, low-passed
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
