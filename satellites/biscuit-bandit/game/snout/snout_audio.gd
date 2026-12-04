extends Node
## Sound for the sniff scene, all made in code at start-up. The web build's
## default sound mode plays samples with no effects, so the "muffled world" of
## sniff vision is a second, duller loop that crossfades in, never a filter:
##   garden  breeze in the leaves and two birds        (third person)
##   muffled the same breeze, low and soft, no birds    (sniff vision)
## Sniffs are short breathy pairs; the scene plays them faster on a strong smell.

const RATE := 22050
const LOOP_RATE := 11025
const LOOP_S := 4.0
var garden: AudioStreamPlayer
var muffled: AudioStreamPlayer
var pool: Array[AudioStreamPlayer] = []
var next := 0
var streams := {}
var played := {}
var mix := 0.0                    # 0 garden .. 1 muffled
var sniff_t := 0.0
var sniff_count := 0

func _ready() -> void:
	var loops := _loops()
	garden = AudioStreamPlayer.new()
	garden.stream = loops[0]
	garden.volume_db = -16.0
	add_child(garden)
	muffled = AudioStreamPlayer.new()
	muffled.stream = loops[1]
	muffled.volume_db = -80.0
	add_child(muffled)
	for i in 4:
		var p := AudioStreamPlayer.new()
		add_child(p)
		pool.append(p)
	streams["sniff"] = _sniff()
	streams["chomp"] = _bursts([0.0, 0.16, 0.32], 0.07, 900.0, 0.35)
	streams["dig"] = _bursts([0.0, 0.09, 0.18, 0.27, 0.36], 0.05, 2400.0, 0.3)
	streams["tock"] = _tone(380.0, 300.0, 0.09, 0.4, 0.15)
	streams["point"] = _notes([587.0, 784.0], 0.1, 0.28)
	streams["puff"] = _tone(260.0, 200.0, 0.18, 0.18, 0.6)
	streams["found"] = _notes([659.0, 880.0, 1175.0], 0.11, 0.3)
	streams["thanks"] = _notes([523.0, 659.0, 784.0, 1046.0], 0.15, 0.32)
	garden.play()
	muffled.play()

func set_mix(k: float) -> void:
	mix = k
	# equal power crossfade, both quiet: the world is behind the nose
	garden.volume_db = linear_to_db(maxf(cos(k * PI * 0.5), 0.0001)) - 16.0
	muffled.volume_db = linear_to_db(maxf(sin(k * PI * 0.5), 0.0001)) - 13.0

func play(name: String, vol_db := 0.0) -> void:
	if not streams.has(name):
		return
	var p := pool[next]
	next = (next + 1) % pool.size()
	p.stream = streams[name]
	p.volume_db = vol_db
	p.play()
	played[name] = played.get(name, 0) + 1

## Called every frame with the sniff rate in sniffs a second (0 = none).
func tick(dt: float, rate: float, vol_db: float) -> void:
	if rate <= 0.0:
		sniff_t = 0.0
		return
	sniff_t += dt * rate
	if sniff_t >= 1.0:
		sniff_t = fposmod(sniff_t, 1.0)
		sniff_count += 1
		play("sniff", vol_db)

func _wav(s: PackedFloat32Array, rate: int, loop := false) -> AudioStreamWAV:
	var w := AudioStreamWAV.new()
	w.format = AudioStreamWAV.FORMAT_16_BITS
	w.mix_rate = rate
	w.stereo = false
	var b := PackedByteArray()
	b.resize(s.size() * 2)
	for i in s.size():
		b.encode_s16(i * 2, int(clampf(s[i], -1.0, 1.0) * 32767.0))
	w.data = b
	if loop:
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = s.size()
	return w

func _loops() -> Array:
	var n := int(LOOP_RATE * LOOP_S)
	var f := int(LOOP_RATE * 0.4)
	var rng := RandomNumberGenerator.new()
	rng.seed = 21
	var a := PackedFloat32Array()
	var b := PackedFloat32Array()
	a.resize(n + f)
	b.resize(n + f)
	var lp1 := 0.0
	var lp2 := 0.0
	var lpm := 0.0
	var lpm2 := 0.0
	var birds := [[0.6, 3200.0], [0.85, 3600.0], [2.4, 2800.0], [2.62, 3100.0], [2.8, 3400.0]]
	for i in n + f:
		var t := float(i) / LOOP_RATE
		var x := rng.randf_range(-1.0, 1.0)
		var swell := 0.55 + 0.45 * sin(t * TAU / LOOP_S + 0.4) * sin(t * TAU * 2.0 / LOOP_S)
		lp1 += (x - lp1) * 0.12
		lp2 += (lp1 - lp2) * 0.12
		var breeze := (lp1 - lp2) * 1.4 * swell + lp2 * 0.35 * swell
		var bird := 0.0
		for bd in birds:
			var dtb: float = t - bd[0]
			if dtb > 0.0 and dtb < 0.12:
				var fq: float = bd[1] * (1.0 + 0.25 * sin(dtb * 90.0))
				bird += sin(TAU * fq * dtb) * sin(PI * dtb / 0.12) * 0.12
		a[i] = breeze * 0.5 + bird
		# the muffled loop: the same air, much lower, plus a soft slow pulse
		lpm += (x - lpm) * 0.025
		lpm2 += (lpm - lpm2) * 0.03
		b[i] = lpm2 * 2.2 * (0.7 + 0.3 * swell) + sin(TAU * 55.0 * t) * 0.02 * (0.5 + 0.5 * sin(t * TAU * 0.5))
	var out := []
	for buf in [a, b]:
		var s := PackedFloat32Array()
		s.resize(n)
		for i in n:
			s[i] = buf[i]
		for i in f:
			var k := float(i) / f
			s[i] = buf[i] * k + buf[n + i] * (1.0 - k)
		out.append(_wav(s, LOOP_RATE, true))
	return out

func _sniff() -> AudioStreamWAV:
	# two short breathy intakes: "sn-sniff"
	var n := int(RATE * 0.22)
	var s := PackedFloat32Array()
	s.resize(n)
	var rng := RandomNumberGenerator.new()
	rng.seed = 9
	var lp := 0.0
	var hp := 0.0
	for i in n:
		var t := float(i) / RATE
		var env := 0.0
		for st in [[0.0, 0.06], [0.09, 0.1]]:
			var dt2: float = t - st[0]
			if dt2 > 0.0 and dt2 < st[1]:
				env += sin(PI * dt2 / st[1])
		var x := rng.randf_range(-1.0, 1.0)
		lp += (x - lp) * 0.5
		hp = lp - hp * 0.0
		s[i] = (lp - x * 0.25) * env * 0.4
	return _wav(s, RATE)

func _bursts(starts: Array, each: float, bright: float, vol: float) -> AudioStreamWAV:
	var n := int(RATE * (starts[-1] + each + 0.02))
	var s := PackedFloat32Array()
	s.resize(n)
	var rng := RandomNumberGenerator.new()
	rng.seed = 13
	var lp := 0.0
	var cut := clampf(bright / RATE * 2.0, 0.02, 0.9)
	for i in n:
		var t := float(i) / RATE
		var env := 0.0
		for st in starts:
			var d: float = t - st
			if d > 0.0 and d < each:
				env += minf(1.0, d / 0.004) * (1.0 - d / each)
		lp += (rng.randf_range(-1.0, 1.0) - lp) * cut
		s[i] = lp * env * vol * 2.0
	return _wav(s, RATE)

func _tone(f0: float, f1: float, dur: float, vol: float, noise: float) -> AudioStreamWAV:
	var n := int(RATE * dur)
	var s := PackedFloat32Array()
	s.resize(n)
	var ph := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	for i in n:
		var t := float(i) / RATE
		ph += lerpf(f0, f1, t / dur) / RATE
		var env := minf(1.0, t / 0.005) * (1.0 - t / dur) * (1.0 - t / dur)
		s[i] = (sin(ph * TAU) * (1.0 - noise) + rng.randf_range(-1.0, 1.0) * noise) * env * vol
	return _wav(s, RATE)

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
	return _wav(s, RATE)

## The loudest sample of each sound and loop (tests: nothing may clip).
func peaks() -> Dictionary:
	var out := {}
	var all := streams.duplicate()
	all["loop_garden"] = garden.stream
	all["loop_muffled"] = muffled.stream
	for k in all:
		var w: AudioStreamWAV = all[k]
		var d := w.data
		var m := 0
		for i in range(0, d.size(), 2):
			m = maxi(m, absi(d.decode_s16(i)))
		out[k] = snappedf(m / 32767.0, 0.001)
	return out
