extends RefCounted
## dog_body.gd: Biscuit's body tables. A small tan-and-white terrier/collie
## cross built from spheres and swept tubes, merged into ONE skinned ArrayMesh
## (3 surfaces = 3 draws: fur, the glossy eyes and nose, and unshaded eye
## glints). Faces -Z, paws on y = 0.
##
## Bones: root, hips, spine, chest, ribs (breathing leaf), neck, head, jaw,
## tongue (hidden until she pants), eye_L/R, lid_L/R, brow_L/R (pale brow
## spots that lift, drop and tilt), ear_L1/L2, ear_R1/R2, tail1..tail5, and per
## leg upper_XX, lower_XX, paw_XX (FL, FR, HL, HR). Left is -X.

const TAN := Color(0.80, 0.52, 0.27)
const TAN_DARK := Color(0.58, 0.33, 0.16)
const WHITE := Color(0.97, 0.94, 0.87)
const NOSE := Color(0.07, 0.05, 0.05)
const EYE := Color(0.06, 0.04, 0.03)
const GLINT := Color(1.0, 0.98, 0.94)
const TONGUE := Color(0.88, 0.42, 0.45)
const MOUTH := Color(0.25, 0.08, 0.08)

const SLOTS := [
	{"rough": 0.85, "spec": 0.25, "rim": 0.35, "wrap": true},
	{"rough": 0.18, "spec": 0.8},
	{"unshaded": true},
]

# Joint positions (skeleton space). Legs are listed for the right side (+X)
# and mirrored.
const FRONT_S := Vector3(0.06, 0.205, -0.10)
const FRONT_E := Vector3(0.062, 0.125, -0.06)
const FRONT_W := Vector3(0.064, 0.04, -0.092)
const FRONT_CONTACT := Vector3(0.064, 0.0, -0.112)
const HIND_H := Vector3(0.056, 0.21, 0.13)
const HIND_K := Vector3(0.062, 0.13, 0.085)
const HIND_C := Vector3(0.064, 0.055, 0.14)
const HIND_CONTACT := Vector3(0.064, 0.0, 0.118)

const EYE_POS := Vector3(0.04, 0.405, -0.243)
const BROW_POS := Vector3(0.036, 0.436, -0.236)
## Both glints sit toward the same side (one light), on the eye's front surface.
const GLINT_OFS := Vector3(0.007, 0.008, -0.0112)
const EAR_BASE := Vector3(0.05, 0.448, -0.162)
const EAR_MID := Vector3(0.072, 0.5, -0.172)
const EAR_TIP := Vector3(0.084, 0.488, -0.222)
const TAIL := [Vector3(0, 0.27, 0.19), Vector3(0, 0.305, 0.228), Vector3(0, 0.345, 0.252), Vector3(0, 0.385, 0.262), Vector3(0, 0.42, 0.258), Vector3(0, 0.45, 0.245)]


static func mirror(v: Vector3, s: float) -> Vector3:
	return Vector3(v.x * s, v.y, v.z)


static func bones() -> Array:
	var b: Array = [
		{"name": "root", "parent": "", "pos": Vector3.ZERO},
		{"name": "hips", "parent": "root", "pos": Vector3(0, 0.23, 0.11)},
		{"name": "spine", "parent": "hips", "pos": Vector3(0, 0.24, 0.01)},
		{"name": "chest", "parent": "spine", "pos": Vector3(0, 0.245, -0.08)},
		{"name": "ribs", "parent": "chest", "pos": Vector3(0, 0.21, -0.1)},
		{"name": "neck", "parent": "chest", "pos": Vector3(0, 0.29, -0.13)},
		{"name": "head", "parent": "neck", "pos": Vector3(0, 0.37, -0.16)},
		{"name": "jaw", "parent": "head", "pos": Vector3(0, 0.35, -0.22)},
		{"name": "tongue", "parent": "jaw", "pos": Vector3(0, 0.338, -0.24)},
	]
	for s in [-1.0, 1.0]:
		var side := "L" if s < 0.0 else "R"
		b.append({"name": "eye_" + side, "parent": "head", "pos": mirror(EYE_POS, s)})
		b.append({"name": "lid_" + side, "parent": "head", "pos": mirror(EYE_POS, s)})
		b.append({"name": "brow_" + side, "parent": "head", "pos": mirror(BROW_POS, s)})
		b.append({"name": "ear_%s1" % side, "parent": "head", "pos": mirror(EAR_BASE, s)})
		b.append({"name": "ear_%s2" % side, "parent": "ear_%s1" % side, "pos": mirror(EAR_MID, s)})
	for i in 5:
		b.append({"name": "tail%d" % (i + 1), "parent": "hips" if i == 0 else "tail%d" % i, "pos": TAIL[i]})
	for s in [-1.0, 1.0]:
		var side := "L" if s < 0.0 else "R"
		b.append({"name": "upper_F" + side, "parent": "chest", "pos": mirror(FRONT_S, s)})
		b.append({"name": "lower_F" + side, "parent": "upper_F" + side, "pos": mirror(FRONT_E, s)})
		b.append({"name": "paw_F" + side, "parent": "lower_F" + side, "pos": mirror(FRONT_W, s)})
		b.append({"name": "upper_H" + side, "parent": "hips", "pos": mirror(HIND_H, s)})
		b.append({"name": "lower_H" + side, "parent": "upper_H" + side, "pos": mirror(HIND_K, s)})
		b.append({"name": "paw_H" + side, "parent": "lower_H" + side, "pos": mirror(HIND_C, s)})
	return b


static func parts() -> Array:
	var p: Array = [
		# Torso: one ellipsoid skinned along hips, spine, chest so it bends.
		{"shape": "sphere", "size": Vector3(0.172, 0.168, 0.33), "pos": Vector3(0, 0.245, 0.01), "skin": ["hips", "spine", "chest"], "col": TAN, "seg": Vector2i(14, 8)},
		{"shape": "sphere", "size": Vector3(0.162, 0.156, 0.15), "pos": Vector3(0, 0.25, 0.105), "skin": ["hips", "spine"], "col": TAN, "seg": Vector2i(10, 6)},
		{"shape": "sphere", "size": Vector3(0.122, 0.09, 0.22), "pos": Vector3(0, 0.193, -0.005), "skin": ["hips", "spine", "chest"], "col": WHITE, "seg": Vector2i(10, 4)},
		{"shape": "sphere", "size": Vector3(0.13, 0.15, 0.1), "pos": Vector3(0, 0.228, -0.108), "bone": "ribs", "col": WHITE, "seg": Vector2i(10, 6)},
		# Neck: a tube from chest to head, bends smoothly.
		{"shape": "tube", "points": [Vector3(0, 0.25, -0.092), Vector3(0, 0.3, -0.138), Vector3(0, 0.36, -0.165)],
			"radii": [Vector2(0.072, 0.076), Vector2(0.064, 0.064), Vector2(0.06, 0.058)],
			"ring_bones": ["chest", "neck", "head"], "sides": 10, "col": TAN},
		# Head: big and round, it carries the character.
		{"shape": "sphere", "size": Vector3(0.168, 0.152, 0.158), "pos": Vector3(0, 0.398, -0.178), "bone": "head", "col": TAN, "seg": Vector2i(14, 7)},
		{"shape": "sphere", "size": Vector3(0.132, 0.086, 0.1), "pos": Vector3(0, 0.36, -0.22), "bone": "head", "col": WHITE, "seg": Vector2i(10, 5)},
		{"shape": "sphere", "size": Vector3(0.086, 0.072, 0.1), "pos": Vector3(0, 0.362, -0.262), "bone": "head", "col": WHITE, "seg": Vector2i(10, 5)},
		{"shape": "sphere", "size": Vector3(0.034, 0.02, 0.1), "pos": Vector3(0, 0.446, -0.234), "rot": Vector3(-35, 0, 0), "bone": "head", "col": WHITE, "seg": Vector2i(8, 3)},
		{"shape": "sphere", "size": Vector3(0.044, 0.033, 0.03), "pos": Vector3(0, 0.382, -0.31), "bone": "head", "col": NOSE, "mat": 1, "seg": Vector2i(8, 4)},
		{"shape": "sphere", "size": Vector3(0.056, 0.032, 0.066), "pos": Vector3(0, 0.334, -0.246), "bone": "jaw", "col": WHITE, "seg": Vector2i(8, 3)},
		# Inside of the mouth (seen when the jaw drops) and the tongue.
		{"shape": "sphere", "size": Vector3(0.05, 0.034, 0.07), "pos": Vector3(0, 0.34, -0.245), "bone": "head", "col": MOUTH, "seg": Vector2i(8, 3)},
		{"shape": "sphere", "size": Vector3(0.032, 0.012, 0.05), "pos": Vector3(0, 0.342, -0.25), "bone": "tongue", "col": TONGUE, "seg": Vector2i(8, 3)},
		# Tail: a tube through five bones, white tip.
		{"shape": "tube", "points": TAIL, "radii": [0.022, 0.029, 0.031, 0.027, 0.02, 0.012],
			"ring_bones": ["tail1", "tail2", "tail3", "tail4", "tail5", "tail5"], "sides": 7,
			"cols": [TAN, TAN, TAN, TAN, WHITE, WHITE], "round_end": true},
	]
	for s in [-1.0, 1.0]:
		var side := "L" if s < 0.0 else "R"
		var e := mirror(EYE_POS, s)
		p.append({"shape": "sphere", "size": Vector3(0.036, 0.041, 0.026), "pos": e, "bone": "eye_" + side, "col": EYE, "mat": 1, "seg": Vector2i(8, 4)})
		p.append({"shape": "sphere", "size": Vector3(0.044, 0.048, 0.034), "pos": e + Vector3(0, 0, -0.001), "bone": "lid_" + side, "col": TAN, "seg": Vector2i(8, 4)})
		p.append({"shape": "sphere", "size": Vector3(0.0095, 0.0095, 0.004), "pos": e + GLINT_OFS, "bone": "eye_" + side, "col": GLINT, "mat": 2, "seg": Vector2i(6, 3)})
		p.append({"shape": "sphere", "size": Vector3(0.0045, 0.0045, 0.003), "pos": e + Vector3(-0.006, -0.008, -0.0115), "bone": "eye_" + side, "col": GLINT, "mat": 2, "seg": Vector2i(5, 2)})
		# Brow spot: a pale oval above each eye, tilted down at the outer end.
		p.append({"shape": "sphere", "size": Vector3(0.03, 0.013, 0.014), "pos": mirror(BROW_POS, s), "rot": Vector3(-20, 0, 12 * s), "bone": "brow_" + side, "col": Color(0.96, 0.86, 0.66), "seg": Vector2i(8, 3)})
		p.append({"shape": "tube", "points": [mirror(EAR_BASE, s), mirror(EAR_MID, s), mirror(EAR_TIP, s)],
			"radii": [Vector2(0.046, 0.022), Vector2(0.04, 0.018), Vector2(0.014, 0.01)],
			"ring_bones": ["ear_%s1" % side, {"ear_%s1" % side: 0.3, "ear_%s2" % side: 0.7}, "ear_%s2" % side],
			"sides": 8, "side": mirror(Vector3(1, 0, 0.55), s).normalized(), "cols": [TAN, TAN, TAN_DARK], "round_end": true})
		# Front leg.
		var fs := mirror(FRONT_S, s)
		var fe := mirror(FRONT_E, s)
		var fw := mirror(FRONT_W, s)
		var u := "upper_F" + side
		var l := "lower_F" + side
		var w := "paw_F" + side
		p.append({"shape": "tube", "points": [Vector3(fs.x * 0.5, fs.y + 0.03, fs.z), fs, fs.lerp(fe, 0.5), fe, fe.lerp(fw, 0.5), fw, mirror(Vector3(0.064, 0.018, -0.104), s)],
			"radii": [0.034, 0.037, 0.032, 0.027, 0.023, 0.021, 0.021],
			"ring_bones": [u, u, u, {u: 0.5, l: 0.5}, l, {l: 0.5, w: 0.5}, w], "sides": 8,
			"cols": [TAN, TAN, TAN, TAN, TAN, WHITE, WHITE]})
		p.append({"shape": "sphere", "size": Vector3(0.056, 0.036, 0.07), "pos": mirror(Vector3(0.064, 0.017, -0.118), s), "bone": w, "col": WHITE, "seg": Vector2i(8, 4)})
		# Hind leg.
		var hh := mirror(HIND_H, s)
		var hk := mirror(HIND_K, s)
		var hc := mirror(HIND_C, s)
		var hu := "upper_H" + side
		var hl := "lower_H" + side
		var hw := "paw_H" + side
		p.append({"shape": "tube", "points": [Vector3(hh.x * 0.5, hh.y + 0.03, hh.z), hh, hh.lerp(hk, 0.5), hk, hk.lerp(hc, 0.5), hc, mirror(Vector3(0.064, 0.02, 0.124), s)],
			"radii": [0.038, 0.042, 0.037, 0.029, 0.023, 0.021, 0.021],
			"ring_bones": [hu, hu, hu, {hu: 0.5, hl: 0.5}, hl, {hl: 0.5, hw: 0.5}, hw], "sides": 8,
			"cols": [TAN, TAN, TAN, TAN, TAN, TAN, WHITE]})
		p.append({"shape": "sphere", "size": Vector3(0.07, 0.115, 0.112), "pos": mirror(Vector3(0.052, 0.188, 0.118), s), "rot": Vector3(18, 0, 0), "bone": hu, "col": TAN, "seg": Vector2i(10, 5)})
		p.append({"shape": "sphere", "size": Vector3(0.056, 0.036, 0.068), "pos": mirror(Vector3(0.064, 0.017, 0.112), s), "bone": hw, "col": WHITE, "seg": Vector2i(8, 4)})
	return p
