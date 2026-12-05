extends RefCounted
## The sound kit. Every sound in the game is made here, in code, from numbers:
## no file, no recording. A recipe returns raw samples (PackedFloat32Array) at
## its own rate; sound.gd finishes it (no steady offset, soft ends, loudness to
## its class) and turns it into a stream. Soft, round, toy-like: voices are a
## few harmonics through two or three vowel filters, knocks are damped
## resonators, rustles are filtered noise. Nothing here plays: see sound.gd.

const RATE := 16000

# ---------------------------------------------------------------- control curves
## Piecewise-linear curve [[t, v], ...] sampled every 32 samples (one value per
## block, two extra at the end), so the per-sample loops only interpolate.
static func ctl(p, n: int, rate: int) -> PackedFloat32Array:
	var c := PackedFloat32Array()
	var m := (n >> 5) + 2
	c.resize(m)
	if p is float or p is int:
		c.fill(float(p))
		return c
	var j := 1
	for k in m:
		var t := float(k * 32) / rate
		while j < p.size() - 1 and t > p[j][0]:
			j += 1
		var a: Array = p[j - 1]
		var b: Array = p[j]
		if t <= a[0]:
			c[k] = a[1]
		elif t >= b[0]:
			c[k] = b[1]
		else:
			c[k] = lerpf(a[1], b[1], (t - a[0]) / maxf(b[0] - a[0], 0.00001))
	return c

static func buf(dur: float, rate := RATE) -> PackedFloat32Array:
	var b := PackedFloat32Array()
	b.resize(int(dur * rate))
	return b

static func add(into: PackedFloat32Array, x: PackedFloat32Array, gain := 1.0, at := 0) -> void:
	var n := mini(x.size(), into.size() - at)
	for i in n:
		into[at + i] += x[i] * gain

# ---------------------------------------------------------------- sources
## A soft voice: a few harmonics (each weaker by `tilt`), pitch and loudness from
## curves, a little breath, a slow vibrato. Harmonics are built by the sine
## recursion (one sin and one cos a sample), never past 0.45 of the rate.
static func voice(dur: float, f_pts, a_pts, harm := 5, tilt := 0.55, breath := 0.06, seed := 1, vib := 0.0, vib_hz := 5.5, rate := RATE) -> PackedFloat32Array:
	var n := int(dur * rate)
	var out := PackedFloat32Array()
	out.resize(n)
	var fc := ctl(f_pts, n, rate)
	var ac := ctl(a_pts, n, rate)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var w := PackedFloat32Array()
	var norm := 0.0
	for k in harm:
		w.append(pow(tilt, k))
		norm += w[k]
	var ph := 0.0
	var lp := 0.0
	var vph := rng.randf() * TAU
	for i in n:
		var c := i >> 5
		var fr := float(i & 31) / 32.0
		var a := lerpf(ac[c], ac[c + 1], fr)
		if a <= 0.0:
			out[i] = 0.0
			ph += lerpf(fc[c], fc[c + 1], fr) / rate
			continue
		var f := lerpf(fc[c], fc[c + 1], fr)
		if vib > 0.0:
			vph += TAU * vib_hz / rate
			f *= 1.0 + vib * sin(vph)
		ph = fposmod(ph + f / rate, 1.0)
		var x := TAU * ph
		var s1 := sin(x)
		var c2 := 2.0 * cos(x)
		var sk := s1
		var sp := 0.0
		var s := 0.0
		var lim := rate * 0.45
		for k in harm:
			if f * (k + 1) > lim:
				break
			s += w[k] * sk
			var nx := c2 * sk - sp
			sp = sk
			sk = nx
		lp += (rng.randf_range(-1.0, 1.0) - lp) * 0.5
		out[i] = (s / norm + lp * breath) * a
	return out

## White noise shaped by a loudness curve.
static func noise(dur: float, a_pts, seed := 1, rate := RATE) -> PackedFloat32Array:
	var n := int(dur * rate)
	var out := PackedFloat32Array()
	out.resize(n)
	var ac := ctl(a_pts, n, rate)
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	for i in n:
		out[i] = rng.randf_range(-1.0, 1.0) * lerpf(ac[i >> 5], ac[(i >> 5) + 1], float(i & 31) / 32.0)
	return out

## Damped resonators (a knock, a tag, a plate): each partial [f, tau seconds, amp]
## rings from `t0`. The two-pole recursion costs a multiply-add a sample.
static func ping(into: PackedFloat32Array, t0: float, partials: Array, rate := RATE) -> void:
	var s0 := int(t0 * rate)
	for p in partials:
		var f: float = p[0]
		if f >= rate * 0.45:
			continue
		var r := exp(-1.0 / (float(p[1]) * rate))
		var w := TAU * f / rate
		var k := 2.0 * r * cos(w)
		var rr := r * r
		var y1 := sin(w) * float(p[2])
		var y2 := 0.0
		var stop := mini(into.size(), s0 + int(float(p[1]) * rate * 7.0))
		for i in range(s0, stop):
			into[i] += y1
			var y := k * y1 - rr * y2
			y2 = y1
			y1 = y

# ---------------------------------------------------------------- filters
## Biquad (RBJ): kind "lp" "hp" "bp"; f may be a number or a curve; q fixed.
## Coefficients are recomputed once a block of 32 samples.
static func filt(x: PackedFloat32Array, kind: String, f_pts, q := 0.707, rate := RATE) -> PackedFloat32Array:
	var n := x.size()
	var y := PackedFloat32Array()
	y.resize(n)
	var fc := ctl(f_pts, n, rate)
	var x1 := 0.0
	var x2 := 0.0
	var y1 := 0.0
	var y2 := 0.0
	var b0 := 0.0
	var b1 := 0.0
	var b2 := 0.0
	var a1 := 0.0
	var a2 := 0.0
	for i in n:
		if (i & 31) == 0:
			var f := clampf(fc[i >> 5], 20.0, rate * 0.45)
			var w := TAU * f / rate
			var cw := cos(w)
			var al := sin(w) / (2.0 * q)
			var a0 := 1.0 + al
			if kind == "lp":
				b0 = (1.0 - cw) * 0.5 / a0
				b1 = (1.0 - cw) / a0
				b2 = b0
			elif kind == "hp":
				b0 = (1.0 + cw) * 0.5 / a0
				b1 = -(1.0 + cw) / a0
				b2 = b0
			else:
				b0 = al / a0
				b1 = 0.0
				b2 = -al / a0
			a1 = -2.0 * cw / a0
			a2 = (1.0 - al) / a0
		var v := b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
		x2 = x1
		x1 = x[i]
		y2 = y1
		y1 = v
		y[i] = v
	return y

## A vowel: the source through parallel band-passes [[f (number or curve), q, gain], ...].
static func vowel(src: PackedFloat32Array, forms: Array, rate := RATE) -> PackedFloat32Array:
	var out := PackedFloat32Array()
	out.resize(src.size())
	for fm in forms:
		add(out, filt(src, "bp", fm[0], fm[1], rate), fm[2])
	return out

const VOWELS := {
	"a": [800.0, 1250.0, 2500.0], "o": [520.0, 900.0, 2400.0], "u": [360.0, 820.0, 2300.0],
	"e": [480.0, 1900.0, 2600.0], "i": [330.0, 2200.0, 2900.0], "m": [380.0, 1150.0, 2300.0],
}

## The warm wordless voice of people (a toy talking): notes [dur, f pts (relative
## to the note), vowel or [vowel, vowel], breath-before]. Gaps are notes with f 0.
static func toy_voice(notes: Array, base := 1.0, seed := 1, rate := RATE) -> PackedFloat32Array:
	var total := 0.0
	for nt in notes:
		total += float(nt[0])
	var out := buf(total + 0.05, rate)
	var t := 0.0
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	for nt in notes:
		var d: float = nt[0]
		if typeof(nt[1]) != TYPE_ARRAY and float(nt[1]) <= 0.0:
			t += d
			continue
		var fp = nt[1]
		if fp is Array:
			var q := []
			for e in fp:
				q.append([e[0], e[1] * base])
			fp = q
		else:
			fp = float(fp) * base
		var att := minf(0.03, d * 0.25)
		var src := voice(d, fp, [[0.0, 0.0], [att, 1.0], [d * 0.6, 0.85], [d, 0.0]], 6, 0.5, 0.05, rng.randi(), 0.012, 5.0, rate)
		var v0: String = nt[2] if nt[2] is String else nt[2][0]
		var v1: String = nt[2] if nt[2] is String else nt[2][1]
		var A: Array = VOWELS[v0]
		var B: Array = VOWELS[v1]
		var forms := []
		var gains := [1.0, 0.55, 0.18] if v0 != "m" else [0.55, 0.5, 0.15]
		for k in 3:
			forms.append([[[0.0, A[k]], [d, B[k]]], 4.0 + k, gains[k]])
		var v := vowel(src, forms, rate)
		if nt.size() > 3 and nt[3]:
			add(out, filt(noise(0.05, [[0.0, 0.0], [0.02, 0.5], [0.05, 0.0]], rng.randi(), rate), "bp", 1400.0, 0.8, rate), 0.6, int(maxf(0.0, t - 0.03) * rate))
		add(out, v, 1.0, int(t * rate))
		t += d
	return out

# ---------------------------------------------------------------- the mend (step 10)
## Breath under a sound: noise that follows the sound's own loudness (fast up, slower down),
## kept inside 300 Hz to 2.4 kHz, mixed so its energy is `amt` times the sound's. A bare tone
## (a whistle, a beep) gets a body of air; the rule's tone measure falls. Same seed, same result.
static func breathe(x: PackedFloat32Array, amt: float, seed := 7, rate := RATE) -> PackedFloat32Array:
	var n := x.size()
	if n == 0 or amt <= 0.0:
		return x
	var rng := RandomNumberGenerator.new()
	rng.seed = seed
	var nz := PackedFloat32Array()
	nz.resize(n)
	var up := 1.0 - exp(-1.0 / (0.001 * rate))
	var dn := 1.0 - exp(-1.0 / (0.012 * rate))
	var e := 0.0
	for i in n:
		var a := absf(x[i])
		e += (a - e) * (up if a > e else dn)
		nz[i] = rng.randf_range(-1.0, 1.0) * e
	nz = filt(filt(nz, "hp", 300.0, 0.707, rate), "lp", 2400.0, 0.707, rate)
	var ex := 0.0
	var en := 0.0
	for i in n:
		ex += x[i] * x[i]
		en += nz[i] * nz[i]
	var g := sqrt(amt * ex / maxf(en, 1e-12))
	var y := PackedFloat32Array()
	y.resize(n)
	for i in n:
		y[i] = x[i] + nz[i] * g
	return y

# ---------------------------------------------------------------- the dog
## THE PAW, remade 5 Dec (step 10; his note: "Even the footsteps were bad"): a soft short pat.
## A low thump of band-filtered noise under a tick of band-filtered noise, 40 to 70 ms, no
## tone in it (no resonator rings: only noise), no click (every part rises over 2.5 ms or
## more), dull (a low pass at 2.6 kHz). The ground sets the colours:
## [thump Hz, thump q, thump decay s, tick Hz, tick q, tick amp, grains, length s]
const PAW_GROUND := {
	"pavement": [540.0, 0.9, 0.020, 1650.0, 1.1, 0.34, 0, 0.050],
	"cobble": [480.0, 0.9, 0.024, 1450.0, 1.0, 0.26, 2, 0.062],
	"grass": [430.0, 0.8, 0.028, 1050.0, 0.7, 0.42, 0, 0.066],
	"gravel": [470.0, 0.9, 0.022, 1800.0, 1.0, 0.16, 6, 0.066],
	"wood": [600.0, 1.5, 0.028, 1250.0, 1.2, 0.24, 0, 0.056],
	"carpet": [420.0, 0.8, 0.018, 820.0, 0.8, 0.12, 0, 0.042],
	"tile": [650.0, 1.0, 0.015, 1950.0, 1.3, 0.30, 0, 0.044],
}

static func paw(ground: String, v: int) -> PackedFloat32Array:
	var g: Array = PAW_GROUND.get(ground, PAW_GROUND["pavement"])
	var rng := RandomNumberGenerator.new()
	rng.seed = 900 + v * 13 + ground.unicode_at(0) * 7 + ground.length()
	var j := 1.0 + rng.randf_range(-0.08, 0.08)
	var ln: float = float(g[7]) * rng.randf_range(0.94, 1.06)
	var b := buf(ln)
	# the thump: noise rising over 4 ms, falling away in `decay`, then to nothing
	var dec: float = float(g[2]) * rng.randf_range(0.9, 1.1)
	var th := noise(ln, [[0.0, 0.0], [0.004, 1.0], [0.004 + dec, 0.3], [ln, 0.0]], rng.randi())
	add(b, filt(filt(th, "bp", float(g[0]) * j, float(g[1])), "lp", 1400.0, 0.7), 1.0)
	# the tick: a little brighter noise, rising over 2.5 ms, a hair after the thump
	var tk := noise(0.02, [[0.0, 0.0], [0.0025, 1.0], [0.009, 0.35], [0.02, 0.0]], rng.randi())
	add(b, filt(tk, "bp", float(g[3]) * j, float(g[4])), float(g[5]) * rng.randf_range(0.85, 1.15), int((0.003 + rng.randf() * 0.004) * RATE))
	# grains (cobble's uneven stones, gravel's crunch): tiny soft bursts of noise
	for k in int(g[6]):
		var gl := rng.randf_range(0.006, 0.01)
		var gr := noise(gl, [[0.0, 0.0], [0.0025, 1.0], [gl, 0.0]], rng.randi())
		var at := rng.randf_range(0.006, ln - gl - 0.004)
		add(b, filt(gr, "bp", rng.randf_range(1300.0, 2100.0), 1.2), rng.randf_range(0.08, 0.16), int(at * RATE))
	return filt(b, "lp", 2600.0, 0.7)

## The paw as it was until 5 Dec (tuned rings and claw ticks): kept for the board's old-beside-new.
static func paw_old(ground: String, v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 100 + v * 7 + ground.length()
	var j := 1.0 + rng.randf_range(-0.06, 0.06)
	var b := buf(0.11)
	match ground:
		"pavement":
			# a soft pad and two claw ticks
			ping(b, 0.0, [[470.0 * j, 0.016, 0.9], [900.0 * j, 0.007, 0.4]])
			ping(b, 0.002, [[2500.0 * j, 0.0035, 0.35]])
			ping(b, 0.011 + rng.randf() * 0.006, [[1900.0 * j, 0.004, 0.22]])
		"grass":
			# a soft swish and a muffled pad
			var nz := noise(0.09, [[0.0, 0.0], [0.012, 1.0], [0.035, 0.45], [0.09, 0.0]], rng.randi())
			add(b, filt(nz, "bp", 1500.0 * j, 0.9), 0.7)
			add(b, filt(nz, "bp", 3200.0 * j, 1.2), 0.25)
			ping(b, 0.004, [[320.0 * j, 0.014, 0.35]])
		"wood":
			# a hollow knock
			ping(b, 0.0, [[470.0 * j, 0.022, 0.9], [1130.0 * j, 0.011, 0.4], [2800.0 * j, 0.0025, 0.2]])
		"gravel":
			# a crunch: little stones under the pad
			ping(b, 0.0, [[360.0 * j, 0.012, 0.5]])
			for k in 9:
				var t0 := rng.randf() * 0.055
				ping(b, t0, [[rng.randf_range(1400.0, 4200.0), 0.0025, rng.randf_range(0.15, 0.4)]])
			var nz2 := noise(0.07, [[0.0, 0.0], [0.006, 0.5], [0.07, 0.0]], rng.randi())
			add(b, filt(nz2, "bp", 2600.0, 0.7), 0.3)
	return b

static func scrabble(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 200 + v
	var b := buf(0.5)
	var t := 0.0
	var k := 0
	while t < 0.42:
		var amp := (0.55 + rng.randf() * 0.45) * minf(1.0, (0.45 - t) / 0.15)
		ping(b, t, [[(2300.0 if k % 2 == 0 else 3000.0) * rng.randf_range(0.93, 1.07), 0.004, amp], [700.0, 0.008, amp * 0.3]])
		t += rng.randf_range(0.022, 0.04)
		k += 1
	add(b, filt(noise(0.5, [[0.0, 0.0], [0.03, 0.12], [0.4, 0.08], [0.5, 0.0]], rng.randi()), "bp", 1500.0, 0.8))
	return b

## The collar tag: a little brass tag knocking the ring twice.
static func jingle(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 300 + v
	var j := 1.0 + rng.randf_range(-0.04, 0.04)
	var b := buf(0.22)
	var parts := [[2350.0 * j, 0.05, 0.6], [3420.0 * j, 0.035, 0.4], [4900.0 * j, 0.02, 0.22]]
	ping(b, 0.0, parts)
	var p2 := []
	for p in parts:
		p2.append([p[0] * 1.03, p[1], p[2] * 0.55])
	ping(b, 0.03 + rng.randf() * 0.02, p2)
	return filt(b, "lp", 5200.0, 0.6)

## One breath of a pant: out ("hah"), then in ("heh"), quicker and softer.
static func pant(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 400 + v
	var b := buf(0.3)
	var out := noise(0.13, [[0.0, 0.0], [0.03, 1.0], [0.08, 0.7], [0.13, 0.0]], rng.randi())
	var vo := vowel(out, [[750.0 * (1.0 + v * 0.03), 3.0, 1.0], [1500.0, 4.0, 0.6], [2600.0, 5.0, 0.2]])
	add(b, vo)
	var inn := noise(0.1, [[0.0, 0.0], [0.03, 0.55], [0.1, 0.0]], rng.randi())
	add(b, vowel(inn, [[900.0, 3.0, 1.0], [1900.0, 4.0, 0.5]]), 1.0, int(0.17 * RATE))
	return b

static func sniff(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 500 + v
	var b := buf(0.36)
	for k in 3:
		var s := noise(0.06, [[0.0, 0.0], [0.025, 0.7 + 0.15 * k], [0.06, 0.0]], rng.randi())
		var f := vowel(s, [[2300.0 * (1.0 + 0.04 * k), 1.6, 1.0], [1200.0, 2.0, 0.4]])
		add(b, f, 1.0, int((0.02 + k * 0.095 + rng.randf() * 0.01) * RATE))
	return b

static func bark(v: int, kind := "full") -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.05
	var d := 0.24
	var f := [[0.0, 330.0 * j], [0.03, 430.0 * j], [0.12, 300.0 * j], [0.24, 230.0 * j]]
	var a := [[0.0, 0.0], [0.012, 1.0], [0.08, 0.75], [0.24, 0.0]]
	var f1 := [[0.0, 520.0], [0.05, 760.0], [0.24, 540.0]]
	if kind == "soft":
		d = 0.17
		f = [[0.0, 290.0 * j], [0.04, 340.0 * j], [0.17, 250.0 * j]]
		a = [[0.0, 0.0], [0.025, 1.0], [0.07, 0.6], [0.17, 0.0]]
		f1 = [[0.0, 420.0], [0.05, 560.0], [0.17, 430.0]]
	var src := voice(d, f, a, 7, 0.6, 0.14, 600 + v)
	var out := vowel(src, [[f1, 3.0, 1.0], [[[0.0, 1100.0], [0.06, 1300.0], [d, 1000.0]], 4.0, 0.55], [2600.0, 5.0, 0.15]])
	if kind == "soft":
		out = filt(out, "lp", 1800.0, 0.6)
	elif kind == "muffled":
		out = filt(out, "lp", 750.0, 0.7)
	return out

static func yip(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.06
	var src := voice(0.13, [[0.0, 640.0 * j], [0.035, 920.0 * j], [0.13, 760.0 * j]], [[0.0, 0.0], [0.008, 1.0], [0.06, 0.6], [0.13, 0.0]], 5, 0.5, 0.06, 700 + v)
	return vowel(src, [[480.0, 3.0, 1.0], [2000.0, 5.0, 0.45]])

static func whine(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.05
	var src := voice(0.72, [[0.0, 680.0 * j], [0.15, 860.0 * j], [0.45, 760.0 * j], [0.72, 600.0 * j]], [[0.0, 0.0], [0.07, 1.0], [0.5, 0.8], [0.72, 0.0]], 3, 0.4, 0.05, 800 + v, 0.02, 6.0)
	return vowel(src, [[600.0, 2.0, 1.0], [1500.0, 3.0, 0.45]])

static func huff(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 900 + v
	var b := buf(0.2)
	var nz := noise(0.18, [[0.0, 0.0], [0.012, 1.0], [0.18, 0.0]], rng.randi())
	add(b, vowel(nz, [[850.0 * (1.0 + v * 0.03), 1.5, 1.0], [2000.0, 2.0, 0.4]]))
	add(b, vowel(voice(0.08, 190.0, [[0.0, 0.0], [0.01, 1.0], [0.08, 0.0]], 6, 0.7, 0.0, rng.randi()), [[500.0, 2.0, 1.0], [1000.0, 3.0, 0.4]]), 0.4)
	return b

static func yawn(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.04
	var d := 0.85
	var src := voice(d, [[0.0, 520.0 * j], [0.1, 650.0 * j], [0.5, 340.0 * j], [d, 260.0 * j]], [[0.0, 0.0], [0.08, 1.0], [0.6, 0.8], [d, 0.0]], 5, 0.5, 0.22, 1000 + v)
	return vowel(src, [[[[0.0, 500.0], [0.3, 850.0], [d, 400.0]], 3.0, 1.0], [[[0.0, 1500.0], [0.3, 1300.0], [d, 800.0]], 4.0, 0.5]])

## The play growl for the bow: low and rolling, lifting at the end (a game, not a threat).
static func growl(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.05
	var d := 0.55
	var src := voice(d, [[0.0, 150.0 * j], [0.3, 165.0 * j], [d, 215.0 * j]], [[0.0, 0.0], [0.06, 1.0], [0.42, 0.9], [d, 0.0]], 7, 0.6, 0.08, 1100 + v)
	for i in src.size():
		src[i] *= 0.72 + 0.28 * sin(TAU * 24.0 * i / RATE)
	return filt(vowel(src, [[560.0, 2.0, 1.0], [1100.0, 3.0, 0.5]]), "lp", 1800.0, 0.7)

## The tail thumping the floor: a soft dull knock.
static func thump(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1200 + v
	var j := 1.0 + rng.randf_range(-0.07, 0.07)
	var b := buf(0.1)
	ping(b, 0.0, [[330.0 * j, 0.024, 1.0], [690.0 * j, 0.01, 0.4]])
	add(b, filt(noise(0.04, [[0.0, 0.0], [0.004, 0.4], [0.04, 0.0]], rng.randi()), "bp", 1300.0, 0.8), 0.6)
	return b

static func chomp(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1300 + v
	var b := buf(0.18)
	ping(b, 0.0, [[1800.0, 0.004, 0.6], [1150.0, 0.006, 0.5]])
	ping(b, 0.065, [[1700.0, 0.004, 0.7], [1050.0, 0.006, 0.5]])
	add(b, filt(noise(0.07, [[0.0, 0.0], [0.006, 0.5], [0.07, 0.0]], rng.randi()), "bp", 2400.0, 1.0), 0.8, int(0.065 * RATE))
	return b

static func gulp(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.05
	var b := buf(0.17)
	var src := voice(0.15, [[0.0, 420.0 * j], [0.09, 200.0 * j]], [[0.0, 0.0], [0.005, 1.0], [0.15, 0.0]], 3, 0.35, 0.0, 1400 + v)
	add(b, vowel(src, [[[[0.0, 900.0], [0.12, 380.0]], 4.0, 1.0]]))
	ping(b, 0.0, [[1300.0, 0.003, 0.3]])
	return b

static func thud(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1500 + v
	var b := buf(0.18)
	ping(b, 0.0, [[260.0, 0.035, 0.45], [400.0 * (1.0 + v * 0.03), 0.03, 0.9], [820.0, 0.012, 0.4]])
	add(b, filt(noise(0.05, [[0.0, 0.0], [0.004, 0.5], [0.05, 0.0]], rng.randi()), "bp", 650.0, 0.7), 0.6)
	return b

static func oof(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.05
	var src := voice(0.17, [[0.0, 340.0 * j], [0.17, 240.0 * j]], [[0.0, 0.0], [0.008, 1.0], [0.05, 0.7], [0.17, 0.0]], 6, 0.55, 0.3, 1600 + v)
	return vowel(src, [[360.0, 3.0, 1.0], [820.0, 3.0, 0.55], [2300.0, 5.0, 0.1]])

static func hop(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1700 + v
	var nz := noise(0.13, [[0.0, 0.0], [0.008, 1.0], [0.13, 0.0]], rng.randi())
	return vowel(nz, [[[[0.0, 900.0], [0.13, 1500.0]], 1.2, 1.0], [2600.0, 2.0, 0.25]])

## The whole-body shake: ears and coat flapping, the tag jingling along.
static func shake(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 1800 + v
	var b := buf(0.6)
	for k in 7:
		var t := k * 0.075
		var amp := sin(PI * (k + 0.5) / 7.0)
		add(b, filt(noise(0.05, [[0.0, 0.0], [0.01, amp], [0.05, 0.0]], rng.randi()), "bp", 1100.0, 0.8), 1.0, int(t * RATE))
		if k % 2 == 1:
			ping(b, t + 0.01, [[2350.0, 0.03, 0.2 * amp], [3420.0, 0.02, 0.12 * amp]])
	return b

# ---------------------------------------------------------------- the cat
static func miaow(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.06
	var d := 0.66
	var src := voice(d, [[0.0, 470.0 * j], [0.12, 610.0 * j], [0.35, 700.0 * j], [d, 520.0 * j]], [[0.0, 0.0], [0.05, 1.0], [0.5, 0.8], [d, 0.0]], 6, 0.55, 0.05, 1900 + v, 0.015, 5.0)
	return vowel(src, [[[[0.0, 400.0], [0.15, 450.0], [0.35, 900.0], [d, 500.0]], 4.0, 1.0], [[[0.0, 2200.0], [0.15, 2000.0], [0.35, 1500.0], [d, 900.0]], 5.0, 0.55]])

## The call at the door: a trill ("mrrp"), then a long asking "aow".
static func cat_call(v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.05
	var b := buf(0.95)
	var tr := voice(0.2, [[0.0, 380.0 * j], [0.2, 460.0 * j]], [[0.0, 0.0], [0.03, 1.0], [0.2, 0.6]], 6, 0.6, 0.05, 2000 + v)
	for i in tr.size():
		tr[i] *= 0.55 + 0.45 * sin(TAU * 26.0 * i / RATE)
	add(b, vowel(tr, [[420.0, 3.0, 1.0], [1250.0, 4.0, 0.5]]))
	var d := 0.7
	var ao := voice(d, [[0.0, 500.0 * j], [0.2, 650.0 * j], [d, 470.0 * j]], [[0.0, 0.0], [0.05, 1.0], [0.45, 0.85], [d, 0.0]], 6, 0.55, 0.05, 2100 + v, 0.015, 5.0)
	add(b, vowel(ao, [[[[0.0, 600.0], [0.25, 900.0], [d, 450.0]], 4.0, 1.0], [[[0.0, 1700.0], [0.25, 1400.0], [d, 850.0]], 5.0, 0.5]]), 1.0, int(0.2 * RATE))
	return b

## One breath of a purr (in, then out), played again and again while it rubs.
static func purr(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 2200 + v
	var d := 1.1
	var nz := noise(d, [[0.0, 0.0], [0.08, 0.6], [0.45, 0.6], [0.55, 0.3], [0.65, 1.0], [1.0, 1.0], [d, 0.0]], rng.randi())
	var ph := 0.0
	for i in nz.size():
		var t := float(i) / RATE
		ph += (23.0 if t < 0.5 else 26.0) / RATE
		var pulse := 0.5 + 0.5 * sin(TAU * ph)
		nz[i] *= 0.25 + 0.75 * pulse * pulse
	return filt(vowel(nz, [[420.0, 1.2, 1.0], [900.0, 1.5, 0.5]]), "lp", 1400.0, 0.7)

static func hiss(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 2300 + v
	var nz := noise(0.5, [[0.0, 0.0], [0.05, 1.0], [0.3, 0.8], [0.5, 0.0]], rng.randi())
	return vowel(nz, [[2400.0, 1.0, 1.0], [1300.0, 1.5, 0.35]])

# ---------------------------------------------------------------- people (a warm wordless voice)
static func person(kind: String, v: int) -> PackedFloat32Array:
	var base := 1.0 + (v - 1) * 0.05
	match kind:
		"laugh":
			return toy_voice([[0.12, [[0.0, 430.0], [0.12, 410.0]], "o", true], [0.05, 0.0, "o"], [0.12, [[0.0, 395.0], [0.12, 375.0]], "o", true], [0.05, 0.0, "o"], [0.17, [[0.0, 360.0], [0.17, 320.0]], ["o", "u"], true]], base, 2400 + v)
		"tut":
			var b := toy_voice([[0.03, 0.0, "m"], [0.13, [[0.0, 400.0], [0.13, 370.0]], "m"], [0.09, 0.0, "m"], [0.17, [[0.0, 370.0], [0.17, 320.0]], "m"]], base, 2500 + v)
			ping(b, 0.012, [[1900.0, 0.003, 0.25]])
			ping(b, 0.25, [[1900.0, 0.003, 0.25]])
			return b
		"ooh":
			return toy_voice([[0.5, [[0.0, 290.0], [0.25, 420.0], [0.5, 350.0]], ["u", "o"]]], base, 2600 + v)
		"hey":
			return toy_voice([[0.11, [[0.0, 330.0], [0.11, 360.0]], "e", true], [0.03, 0.0, "e"], [0.2, [[0.0, 440.0], [0.2, 480.0]], ["e", "a"]]], base, 2700 + v)
		"hm":
			return toy_voice([[0.32, [[0.0, 350.0], [0.15, 385.0], [0.32, 335.0]], "m"]], base, 2800 + v)
		"oh":
			return toy_voice([[0.26, [[0.0, 300.0], [0.26, 440.0]], "o", true]], base, 2900 + v)
		"sigh":
			var b2 := buf(0.65)
			add(b2, vowel(noise(0.6, [[0.0, 0.0], [0.1, 1.0], [0.6, 0.0]], 3000 + v), [[700.0, 2.0, 1.0], [1300.0, 3.0, 0.5]]), 0.7)
			add(b2, toy_voice([[0.45, [[0.0, 270.0], [0.45, 200.0]], ["a", "u"]]], base, 3001 + v), 0.35, int(0.05 * RATE))
			return b2
	return buf(0.1)

# ---------------------------------------------------------------- things
static func thing(kind: String, v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 3100 + v * 13 + kind.length()
	var j := 1.0 + rng.randf_range(-0.04, 0.04)
	match kind:
		"door_open":
			var b := buf(0.5)
			ping(b, 0.01, [[1750.0 * j, 0.004, 0.3], [2600.0 * j, 0.003, 0.2], [600.0, 0.01, 0.3]])
			add(b, filt(noise(0.35, [[0.0, 0.0], [0.12, 0.6], [0.35, 0.0]], rng.randi()), "bp", 700.0, 0.7), 1.0, int(0.07 * RATE))
			return b
		"door_shut":
			var b := buf(0.32)
			ping(b, 0.0, [[300.0 * j, 0.04, 0.45], [450.0 * j, 0.035, 0.9], [900.0 * j, 0.014, 0.4]])
			ping(b, 0.035, [[1750.0 * j, 0.004, 0.35], [2600.0, 0.003, 0.2]])
			return b
		"sash":
			var b := buf(0.7)
			var nz := noise(0.55, [[0.0, 0.0], [0.08, 1.0], [0.45, 0.8], [0.55, 0.0]], rng.randi())
			var g := 0.0
			for i in nz.size():
				if i % 300 == 0:
					g = rng.randf_range(0.3, 1.0)
				nz[i] *= g
			add(b, vowel(nz, [[650.0 * j, 1.5, 1.0], [1400.0, 2.0, 0.35]]))
			ping(b, 0.56, [[480.0 * j, 0.03, 0.7], [1100.0 * j, 0.012, 0.3]])
			return b
		"cat_flap":
			var b := buf(0.5)
			add(b, filt(noise(0.05, [[0.0, 0.0], [0.008, 1.0], [0.05, 0.0]], rng.randi()), "bp", 1000.0, 0.8), 0.8)
			for k in 3:
				ping(b, [0.12, 0.24, 0.33][k], [[880.0 * j, 0.01, 0.6 / (k + 1)], [1900.0 * j, 0.006, 0.35 / (k + 1)]])
			return b
		"plate":
			var b := buf(0.42)
			ping(b, 0.0, [[620.0, 0.015, 0.6], [1450.0 * j, 0.06, 0.35], [2100.0 * j, 0.09, 0.3], [3350.0 * j, 0.05, 0.16], [4700.0 * j, 0.03, 0.08]])
			return b
		"bin_lid":
			var b := buf(0.6)
			var parts := [[520.0 * j, 0.12, 0.6], [1270.0 * j, 0.08, 0.4], [2110.0 * j, 0.05, 0.22], [3020.0 * j, 0.035, 0.1]]
			ping(b, 0.0, parts)
			for k in 2:
				var p2 := []
				for p in parts:
					p2.append([p[0] * 1.01, p[1] * 0.6, p[2] * (0.5 if k == 0 else 0.25)])
				ping(b, [0.09, 0.16][k], p2)
			return filt(b, "lp", 4500.0, 0.6)
		"bump":
			var b := buf(0.2)
			ping(b, 0.0, [[420.0 * j, 0.03, 0.8], [760.0 * j, 0.015, 0.5], [1270.0, 0.02, 0.15]])
			return b
		"pegs":
			var b := buf(0.28)
			for k in 3:
				ping(b, k * 0.07 + rng.randf() * 0.02, [[1400.0 * rng.randf_range(0.9, 1.1), 0.006, 0.6], [2600.0 * rng.randf_range(0.9, 1.1), 0.004, 0.35]])
			return b
		"pigeons":
			var b := buf(1.15)
			var t := 0.0
			var k := 0
			while t < 1.0:
				var amp := minf(1.0, t / 0.08 + 0.4) * (1.0 - t)
				add(b, vowel(noise(0.035, [[0.0, 0.0], [0.006, amp], [0.035, 0.0]], rng.randi()), [[950.0, 0.8, 1.0], [2100.0, 1.2, 0.35]]), 1.0, int(t * RATE))
				t += 1.0 / lerpf(9.0, 13.0, minf(1.0, t * 2.0)) * rng.randf_range(0.9, 1.1)
				k += 1
			return b
		"coo":
			var src := voice(0.75, [[0.0, 400.0], [0.15, 370.0], [0.32, 330.0], [0.4, 410.0], [0.75, 330.0]], [[0.0, 0.0], [0.04, 1.0], [0.27, 0.6], [0.33, 0.1], [0.4, 1.0], [0.75, 0.0]], 4, 0.45, 0.04, rng.randi())
			return filt(vowel(src, [[400.0, 3.0, 1.0], [850.0, 3.0, 0.5]]), "lp", 1200.0)
		"crash":
			var b := buf(0.6)
			for k in 4:
				var t0: float = [0.0, 0.09, 0.2, 0.33][k] + rng.randf() * 0.02
				ping(b, t0, [[rng.randf_range(380.0, 520.0), 0.035, 0.8 / (1.0 + k * 0.4)], [rng.randf_range(750.0, 1100.0), 0.015, 0.5 / (1.0 + k * 0.4)]])
				add(b, filt(noise(0.03, [[0.0, 0.0], [0.003, 0.3], [0.03, 0.0]], rng.randi()), "bp", 1500.0, 0.7), 1.0, int(t0 * RATE))
			return b
		"splash":
			var b := buf(0.5)
			add(b, filt(noise(0.45, [[0.0, 0.0], [0.012, 1.0], [0.08, 0.5], [0.45, 0.0]], rng.randi()), "bp", [[0.0, 1800.0], [0.45, 700.0]], 0.7))
			for k in 5:
				var t0 := 0.05 + rng.randf() * 0.3
				var bub := voice(0.05, [[0.0, rng.randf_range(500.0, 700.0)], [0.05, rng.randf_range(900.0, 1200.0)]], [[0.0, 0.0], [0.005, 1.0], [0.05, 0.0]], 1, 0.5, 0.0, rng.randi())
				add(b, bub, 0.25, int(t0 * RATE))
			return b
		"dig":
			var b := buf(0.4)
			for k in 3:
				add(b, filt(noise(0.09, [[0.0, 0.0], [0.02, 1.0], [0.09, 0.0]], rng.randi()), "bp", 1100.0 * rng.randf_range(0.9, 1.1), 0.8), 1.0, int(k * 0.11 * RATE))
			return b
		"bounce":
			var b := buf(0.18)
			var src := voice(0.15, [[0.0, 330.0], [0.15, 250.0]], [[0.0, 0.0], [0.004, 1.0], [0.15, 0.0]], 3, 0.45, 0.0, rng.randi())
			add(b, vowel(src, [[600.0, 2.0, 1.0], [1200.0, 3.0, 0.4]]))
			return b
		"squeak":
			var src2 := voice(0.16, [[0.0, 1050.0], [0.06, 1380.0], [0.16, 1200.0]], [[0.0, 0.0], [0.015, 1.0], [0.11, 0.8], [0.16, 0.0]], 3, 0.35, 0.02, rng.randi())
			return vowel(src2, [[1300.0, 2.0, 1.0], [2600.0, 3.0, 0.3]])
	return buf(0.1)

# ---------------------------------------------------------------- the air
static func bird(kind: String, v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 4000 + v * 17 + kind.length()
	var j := 1.0 + rng.randf_range(-0.06, 0.06)
	var b := buf(0.5)
	match kind:
		"tweet":
			for k in 3:
				var t0 := k * 0.1
				add(b, voice(0.065, [[0.0, 3000.0 * j], [0.065, 3900.0 * j]], [[0.0, 0.0], [0.012, 1.0], [0.04, 0.8], [0.065, 0.0]], 2, 0.2, 0.0, rng.randi()), 1.0, int(t0 * RATE))
		"teechu":
			add(b, voice(0.13, [[0.0, 2900.0 * j], [0.13, 2800.0 * j]], [[0.0, 0.0], [0.015, 1.0], [0.11, 0.9], [0.13, 0.0]], 2, 0.2, 0.0, rng.randi()))
			add(b, voice(0.16, [[0.0, 2450.0 * j], [0.16, 2150.0 * j]], [[0.0, 0.0], [0.015, 0.9], [0.13, 0.7], [0.16, 0.0]], 2, 0.2, 0.0, rng.randi()), 1.0, int(0.16 * RATE))
		"warble":
			var pts := []
			var t := 0.0
			for k in 7:
				pts.append([t, rng.randf_range(2300.0, 3700.0) * j])
				t += 0.055
			add(b, voice(t, pts, [[0.0, 0.0], [0.02, 1.0], [t - 0.04, 0.8], [t, 0.0]], 2, 0.2, 0.0, rng.randi()))
		"trill":
			var tr := voice(0.36, [[0.0, 3500.0 * j], [0.36, 2950.0 * j]], [[0.0, 0.0], [0.02, 1.0], [0.3, 0.8], [0.36, 0.0]], 2, 0.2, 0.0, rng.randi())
			for i in tr.size():
				var s := sin(TAU * 28.0 * i / RATE)
				tr[i] *= s * s
			add(b, tr)
	return filt(b, "lp", 5000.0, 0.6)

## Make a seamless loop of n samples from x (n + m long): the last m samples are
## faded into the first m, so the sample after the end is the one at the start.
static func loopify(x: PackedFloat32Array, n: int) -> PackedFloat32Array:
	var m := x.size() - n
	var out := x.slice(0, n)
	for i in m:
		var k := float(i) / m
		out[i] = x[i] * k + x[n + i] * (1.0 - k)
	return out

## Air in the leaves: a short seamless loop of soft rustle. The air node plays it
## as a gust, swelling and fading and sliding in pitch, so it never comes round the same.
static func breeze(v: int, rate := 8000) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 4500 + v
	var d := 1.6 + v * 0.2
	var ext := d + 0.25
	var nz := noise(ext, 1.0, rng.randi(), rate)
	var out := filt(nz, "bp", 1050.0 + v * 120.0, 0.6, rate)
	var leaves := buf(ext, rate)
	var n := leaves.size()
	for k in int(ext * 60):
		var i := rng.randi_range(0, n - 30)
		for q in 10:
			leaves[i + q] += rng.randf_range(-1.0, 1.0) * (1.0 - q / 10.0) * 0.6
	add(out, filt(leaves, "bp", 2300.0, 0.9, rate), 0.5)
	return loopify(out, int(d * rate))

## A bee: a short seamless buzz (a whole number of cycles), shaped as it plays.
static func bees(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 4600 + v
	var d := 0.6
	var f0: float = [205.0, 230.0, 255.0][v % 3]
	f0 = round(f0 * d) / d
	var ext := d + 0.15
	var src := voice(ext, f0, 1.0, 6, 0.65, 0.04, rng.randi())
	return loopify(filt(vowel(src, [[700.0, 1.5, 1.0], [1500.0, 2.0, 0.35]]), "lp", 2200.0, 0.7), int(d * RATE))

## Her clock: tick, tock, one a second (a clock is the one loop that should come round).
static func clock() -> PackedFloat32Array:
	var b := buf(2.0)
	ping(b, 0.02, [[2600.0, 0.004, 0.7], [1500.0, 0.006, 0.4], [700.0, 0.012, 0.15]])
	ping(b, 1.02, [[1950.0, 0.005, 0.6], [1100.0, 0.008, 0.4], [620.0, 0.012, 0.15]])
	return b

## A far train on the viaduct: a short seamless loop of the low roll and two of
## the wheels' clacks; the air node plays it for seconds, coming and going.
static func train(v: int, rate := 8000) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 4700 + v
	var d := 1.48
	var ext := d + 0.2
	var nz := noise(ext, 1.0, rng.randi(), rate)
	var out := filt(nz, "lp", 420.0, 0.7, rate)
	add(out, filt(nz, "bp", 620.0, 0.8, rate), 1.1)
	for t in [0.2, 0.94]:
		ping(out, t, [[430.0, 0.025, 0.5], [900.0, 0.01, 0.25]], rate)
		ping(out, t + 0.12, [[410.0, 0.025, 0.45], [870.0, 0.01, 0.2]], rate)
	return loopify(out, int(d * rate))

# ---------------------------------------------------------------- cues (rewards, picks)
static func marimba(into: PackedFloat32Array, t0: float, f: float, amp := 1.0) -> void:
	ping(into, t0, [[f, 0.12, amp], [f * 3.98, 0.02, amp * 0.18], [f * 2.0, 0.05, amp * 0.12]])

static func cue(kind: String, v: int) -> PackedFloat32Array:
	var j := 1.0 + (v - 1) * 0.01
	match kind:
		"pick":
			var b := buf(0.35)
			marimba(b, 0.0, 784.0 * j, 0.8)
			marimba(b, 0.06, 1046.0 * j, 0.7)
			return b
		"drop":
			var b := buf(0.38)
			marimba(b, 0.0, 523.0 * j, 0.8)
			marimba(b, 0.07, 392.0 * j, 0.7)
			return b
		"deliver":
			var b := buf(0.5)
			marimba(b, 0.0, 659.0, 0.8)
			marimba(b, 0.12, 880.0, 0.8)
			return b
		"win":
			var b := buf(0.95)
			var fs := [523.0, 659.0, 784.0, 1046.0]
			for k in 4:
				marimba(b, k * 0.13, fs[k], 0.7)
			return b
		"turn":
			var b := buf(0.3)
			marimba(b, 0.0, 880.0 * j, 0.6)
			return b
		"snag":
			var src := voice(0.2, [[0.0, 330.0], [0.2, 220.0]], [[0.0, 0.0], [0.008, 1.0], [0.2, 0.0]], 3, 0.4, 0.0, 5000 + v, 0.03, 12.0)
			return vowel(src, [[600.0, 2.0, 1.0], [1200.0, 3.0, 0.4]])
		"thunk":
			var b := buf(0.2)
			ping(b, 0.0, [[360.0 * j, 0.03, 0.6], [560.0 * j, 0.02, 0.8], [1050.0, 0.01, 0.3]])
			return b
		"pat":
			var b := buf(0.45)
			for k in 2:
				add(b, filt(noise(0.06, [[0.0, 0.0], [0.006, 1.0], [0.06, 0.0]], 5100 + v * 3 + k), "lp", 900.0, 0.7), 0.8, int(k * 0.13 * RATE))
			marimba(b, 0.2, 1046.0, 0.35)
			return b
		"stamp":
			var b := buf(0.6)
			marimba(b, 0.0, 784.0, 0.7)
			marimba(b, 0.08, 988.0, 0.7)
			marimba(b, 0.16, 1175.0, 0.7)
			return b
	return buf(0.1)

# ---------------------------------------------------------------- the beds' own sounds (step 10)
## A sparrow's "chip chip": two or three quick down-slides, low for a bird (kept under 2 kHz,
## so it is never harsh on a phone); breath is added by the mend.
static func chirp(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5100 + v * 11
	var j := 1.0 + rng.randf_range(-0.07, 0.07)
	var b := buf(0.42)
	var t := 0.0
	for k in 2 + (v % 2):
		var d := rng.randf_range(0.05, 0.075)
		add(b, voice(d, [[0.0, 1950.0 * j], [d, 1450.0 * j]], [[0.0, 0.0], [0.008, 1.0], [d * 0.6, 0.6], [d, 0.0]], 3, 0.35, 0.1, rng.randi()), 0.9, int(t * RATE))
		t += d + rng.randf_range(0.06, 0.12)
	return b

## A swift's thin "sree" high over the roofs (evening): a falling squeal with a fast flutter.
static func swift(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5200 + v * 7
	var j := 1.0 + rng.randf_range(-0.06, 0.06)
	var d := rng.randf_range(0.28, 0.4)
	return voice(d, [[0.0, 1900.0 * j], [d, 1500.0 * j]], [[0.0, 0.0], [0.03, 1.0], [d * 0.7, 0.7], [d, 0.0]], 2, 0.3, 0.12, rng.randi(), 0.03, 26.0)

## One owl far off (night): "hoo ... hoo-hoo", low and soft.
static func owl(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5300 + v * 5
	var j := 1.0 + rng.randf_range(-0.04, 0.04)
	var b := buf(1.5)
	var notes := [[0.0, 0.42, 1.0], [0.75, 0.16, 0.7], [0.97, 0.45, 0.85]]
	for nt in notes:
		var d: float = nt[1]
		add(b, voice(d, [[0.0, 410.0 * j], [d * 0.3, 440.0 * j], [d, 395.0 * j]], [[0.0, 0.0], [0.05, 1.0], [d * 0.7, 0.8], [d, 0.0]], 3, 0.35, 0.2, rng.randi()), float(nt[2]), int(float(nt[0]) * RATE))
	return b

## A lamp's hum (night, near a lamp or indoors): a soft mains buzz, a seamless 1 s loop. Its
## weight sits on 360 to 840 Hz (a phone plays nothing at 120 Hz), with a breath of noise.
static func hum(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5400 + v
	var n := RATE
	var ext := n + 1600
	var b := PackedFloat32Array()
	b.resize(ext)
	for i in ext:
		var t := float(i) / RATE
		b[i] = 0.06 * sin(TAU * 120.0 * t) + 0.5 * sin(TAU * 360.0 * t + 0.4) + 0.32 * sin(TAU * 600.0 * t + 1.1) + 0.18 * sin(TAU * 840.0 * t + 2.0)
	add(b, filt(noise(float(ext) / RATE, 0.5, rng.randi()), "bp", 520.0, 1.2), 1.0)
	return loopify(filt(b, "hp", 260.0, 0.707), n)

## A radio behind a window (midday): a far muffled voice and a few notes of a tune, everything
## above 2 kHz gone (it is through glass), so it never draws the ear.
static func radio(v: int, rate := 8000) -> PackedFloat32Array:
	# made at 8 kHz (all of it is under 1.8 kHz): half the work of 16 kHz; it was the slowest take
	var rng := RandomNumberGenerator.new()
	rng.seed = 5500 + v * 13
	var b := buf(2.2, rate)
	var t := 0.1
	while t < 1.7:
		var d := rng.randf_range(0.12, 0.3)
		var f := rng.randf_range(140.0, 210.0)
		add(b, voice(d, [[0.0, f], [d, f * rng.randf_range(0.85, 1.1)]], [[0.0, 0.0], [0.03, 1.0], [d - 0.03, 0.8], [d, 0.0]], 5, 0.75, 0.15, rng.randi(), 0.0, 5.5, rate), 0.8, int(t * rate))
		t += d + rng.randf_range(0.03, 0.2)
	for k in 4:
		var fn: float = [392.0, 440.0, 523.0, 587.0, 523.0, 440.0][(k + v) % 6]
		ping(b, 0.2 + k * 0.45, [[fn, 0.25, 0.35], [fn * 4.0, 0.05, 0.1]], rate)
	return filt(filt(b, "lp", 1800.0, 0.7, rate), "hp", 320.0, 0.7, rate)

## Supper clatter from kitchens (evening): far soft clinks of cutlery and a plate, muffled.
static func clatter(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5600 + v * 3
	var b := buf(0.9)
	for k in rng.randi_range(4, 7):
		var t0 := rng.randf_range(0.0, 0.7)
		var f := rng.randf_range(1100.0, 1700.0)
		ping(b, t0 + 0.003, [[f, 0.03, rng.randf_range(0.2, 0.5)], [f * 1.48, 0.02, 0.15]])
	add(b, filt(noise(0.9, [[0.0, 0.0], [0.1, 0.05], [0.8, 0.05], [0.9, 0.0]], rng.randi()), "bp", 900.0, 0.7), 1.0)
	return filt(b, "lp", 1900.0, 0.7)

## A far milk cart (morning): wheels rolling and a couple of bottles knocking, far and soft.
static func cart(v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5700 + v * 9
	var d := 1.6
	var b := buf(d)
	add(b, filt(noise(d, [[0.0, 0.0], [0.45, 0.7], [1.15, 0.7], [d, 0.0]], rng.randi()), "bp", 420.0, 0.9), 1.0)
	for k in 4:
		var t0 := rng.randf_range(0.25, 1.3)
		var f := rng.randf_range(900.0, 1300.0)
		ping(b, t0, [[f, 0.025, rng.randf_range(0.15, 0.3)], [f * 2.1, 0.012, 0.08]])
	return filt(b, "lp", 1600.0, 0.7)

# ---------------------------------------------------------------- the evening's own sounds (step 10)
## Short and kind. The steal and the gulp are the dog's; the old lady has three voices of her own
## (pleased, surprised, her "tut tut"); the rest are the screen's (soft mallet notes, never a beep).
static func evening(kind: String, v: int) -> PackedFloat32Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = 6000 + v * 7 + kind.length() * 31
	var j := 1.0 + (v - 1) * 0.02
	match kind:
		"steal":
			# a quick soft swipe and a little snatch of the jaw
			var b := buf(0.24)
			add(b, filt(noise(0.12, [[0.0, 0.0], [0.03, 1.0], [0.12, 0.0]], rng.randi()), "bp", [[0.0, 700.0], [0.12, 1500.0]], 0.9), 0.8)
			add(b, filt(noise(0.05, [[0.0, 0.0], [0.004, 1.0], [0.05, 0.0]], rng.randi()), "bp", 520.0 * j, 1.0), 1.0, int(0.11 * RATE))
			return b
		"lady_pleased":
			return toy_voice([[0.14, [[0.0, 470.0], [0.14, 500.0]], "m"], [0.04, 0.0, "m"], [0.26, [[0.0, 520.0], [0.12, 590.0], [0.26, 540.0]], ["m", "a"]]], j, rng.randi())
		"lady_surprised":
			return toy_voice([[0.3, [[0.0, 420.0], [0.1, 640.0], [0.3, 600.0]], "o", true]], j, rng.randi())
		"lady_tut":
			# her "tut tut": two small falling hums, a touch higher than anyone's, no click
			return toy_voice([[0.03, 0.0, "m"], [0.12, [[0.0, 520.0], [0.12, 480.0]], "m"], [0.08, 0.0, "m"], [0.16, [[0.0, 480.0], [0.16, 420.0]], "m"]], j, rng.randi())
		"goal_pop":
			# the goal line changes: a round soft pop and one bright note
			var b := buf(0.4)
			add(b, voice(0.07, [[0.0, 520.0], [0.07, 300.0]], [[0.0, 0.0], [0.004, 1.0], [0.07, 0.0]], 3, 0.4, 0.2, rng.randi()), 0.7)
			marimba(b, 0.05, 784.0 * j, 0.5)
			return b
		"friend_up":
			# a friend's step goes up: three notes rising
			var b := buf(0.75)
			var fs := [523.0, 659.0, 784.0]
			for k in 3:
				marimba(b, k * 0.11, fs[k] * j, 0.6)
			return b
		"nap":
			# the nap closes: three notes falling, slow, and a soft breath
			var b := buf(1.4)
			var fs := [659.0, 523.0, 392.0]
			for k in 3:
				marimba(b, k * 0.28, fs[k], 0.55 - k * 0.1)
			add(b, filt(noise(0.7, [[0.0, 0.0], [0.25, 0.25], [0.7, 0.0]], rng.randi()), "bp", 800.0, 0.8), 0.6, int(0.6 * RATE))
			return b
		"dream":
			# the dream's cue: a slow shimmer of notes up and back, a little wobbly
			var b := buf(1.8)
			var fs := [523.0, 659.0, 784.0, 988.0, 784.0, 659.0]
			for k in 6:
				marimba(b, k * 0.2, fs[k] * (1.0 + 0.01 * sin(k * 1.7)), 0.45)
			return b
		"wake":
			# waking: two notes up, bright
			var b := buf(0.6)
			marimba(b, 0.0, 587.0 * j, 0.6)
			marimba(b, 0.14, 880.0 * j, 0.6)
			return b
		"button":
			# the title's buttons: a soft wooden tap, no click
			var b := buf(0.09)
			add(b, filt(noise(0.06, [[0.0, 0.0], [0.004, 1.0], [0.06, 0.0]], rng.randi()), "bp", 900.0 * j, 1.1), 1.0)
			add(b, voice(0.05, 620.0 * j, [[0.0, 0.0], [0.004, 0.5], [0.05, 0.0]], 2, 0.3, 0.1, rng.randi()), 0.6)
			return b
	return buf(0.1)
