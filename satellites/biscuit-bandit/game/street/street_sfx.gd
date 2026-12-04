extends "res://scripts/sfx.gd"
## The room's sounds plus the street's, all made in code at start-up.

func _ready() -> void:
	super()
	streams["tip"] = _clatter(0.45, 160.0, 11)
	streams["crash"] = _clatter(0.6, 220.0, 12)
	streams["bump"] = _tone(140.0, 100.0, 0.1, 0.4, 0.4)
	streams["pop"] = _tone(1400.0, 900.0, 0.05, 0.35, 0.1)
	streams["flap"] = _flap()
	streams["splash"] = _noise_sweep(0.45, 0.6, 0.05, 0.55)
	streams["dig"] = _noise_sweep(0.16, 0.25, 0.08, 0.5)
	streams["hiss"] = _noise_sweep(0.55, 0.9, 0.7, 0.32)
	streams["laugh"] = _voice([[330.0, 0.11], [0.0, 0.05], [300.0, 0.12], [0.0, 0.05], [280.0, 0.14]], 0.32)
	streams["oh"] = _voice([[260.0, 0.06], [340.0, 0.2]], 0.32)
	streams["tut"] = _clicks(2)
	streams["pat"] = _notes([523.0, 659.0, 784.0], 0.08, 0.28)
	streams["stamp"] = _notes([784.0, 988.0, 1175.0], 0.07, 0.3)
	streams["shake"] = _flap(0.5, 26.0)
	streams["bounce"] = _tone(380.0, 240.0, 0.07, 0.35, 0.05)
	streams["squeak"] = _tone(900.0, 1300.0, 0.12, 0.25, 0.0, 40.0)
	streams["sigh"] = _noise_sweep(0.5, 0.15, 0.05, 0.22)

func _clatter(dur: float, f0: float, sd: int) -> AudioStreamWAV:
	var n := int(RATE * dur)
	var s := PackedFloat32Array()
	s.resize(n)
	var rng := RandomNumberGenerator.new()
	rng.seed = sd
	var ph := 0.0
	var hits := [0.0, 0.07, 0.16, 0.24, 0.35]
	for i in n:
		var t := float(i) / RATE
		var v := 0.0
		for h in hits:
			if t >= h:
				var k: float = t - h
				v += exp(-k * 28.0) * (rng.randf_range(-1.0, 1.0) * 0.7 + sin(TAU * f0 * (1.0 + h) * k) * 0.5)
		ph += f0 / RATE
		s[i] = v * 0.4
	return _wav(s)

func _flap(dur := 0.6, rate := 14.0) -> AudioStreamWAV:
	var n := int(RATE * dur)
	var s := PackedFloat32Array()
	s.resize(n)
	var rng := RandomNumberGenerator.new()
	rng.seed = 9
	var lp := 0.0
	for i in n:
		var t := float(i) / RATE
		var env := pow(maxf(0.0, sin(t * rate * PI)), 3.0) * (1.0 - t / dur)
		lp += (rng.randf_range(-1.0, 1.0) - lp) * 0.25
		s[i] = lp * env * 0.9
	return _wav(s)

func _noise_sweep(dur: float, c0: float, c1: float, vol: float) -> AudioStreamWAV:
	var n := int(RATE * dur)
	var s := PackedFloat32Array()
	s.resize(n)
	var rng := RandomNumberGenerator.new()
	rng.seed = 4
	var lp := 0.0
	for i in n:
		var t := float(i) / RATE
		var c := lerpf(c0, c1, t / dur)
		lp += (rng.randf_range(-1.0, 1.0) - lp) * c
		var env := minf(1.0, t / 0.01) * pow(1.0 - t / dur, 1.5)
		s[i] = lp * env * vol
	return _wav(s)

## A short sung syllable string: [[freq, seconds], ...]; freq 0 = a gap.
func _voice(parts: Array, vol: float) -> AudioStreamWAV:
	var total := 0.0
	for p in parts:
		total += p[1]
	var n := int(RATE * (total + 0.05))
	var s := PackedFloat32Array()
	s.resize(n)
	var i0 := 0
	var ph := 0.0
	for p in parts:
		var f: float = p[0]
		var m := int(RATE * float(p[1]))
		for i in m:
			var t := float(i) / RATE
			if f > 0.0:
				ph += (f * (1.0 + 0.06 * sin(t * 30.0))) / RATE
				var env := minf(1.0, t / 0.015) * minf(1.0, (float(p[1]) - t) / 0.03)
				# a buzzy vowel: a few harmonics
				var v := sin(ph * TAU) * 0.6 + sin(ph * TAU * 2.0) * 0.3 + sin(ph * TAU * 3.0) * 0.15
				s[i0 + i] = v * env * vol
		i0 += m
	return _wav(s)

func _clicks(k: int) -> AudioStreamWAV:
	var n := int(RATE * 0.35)
	var s := PackedFloat32Array()
	s.resize(n)
	var rng := RandomNumberGenerator.new()
	rng.seed = 2
	for j in k:
		var start := int(RATE * 0.17 * j)
		for i in int(RATE * 0.03):
			var t := float(i) / RATE
			s[start + i] += (rng.randf_range(-1.0, 1.0) * 0.5 + sin(TAU * 2200.0 * t) * 0.5) * exp(-t * 160.0) * 0.6
	return _wav(s)
