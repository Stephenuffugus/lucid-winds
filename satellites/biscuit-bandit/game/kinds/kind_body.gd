extends "res://scripts/dog_body.gd"
## A dog of a KIND (game/kinds/kinds.gd): the DOG lane's body of shapes, EXTENDED.
## It keeps the body contract exactly (it IS a dog_body.gd: mouth, head, gait,
## wag, jaw_open, heavy, head_extra, set_gait, animate, do_bark, land,
## set_channels, plus wear, screen_rect, bone_pose, tris).
##
## Today's dog ("ginger" at full weight) is the parent untouched: its own
## _build_shapes() and its own animate(), so it looks and moves exactly as now.
## Every other kind (and every cheap body) is built here from the kind's numbers
## over the SAME skeleton (same bone names, same order, same pose tree), then
## posed by the parent's animate() and adjusted after it (see _after()):
##   stride rate from leg length (the phase is advanced at the kind's own rate),
##   size (every pose offset scaled), bounce, the back end's swing, the sit,
##   ears by type (prick ears stay up, long ears swing), tail by type (curled
##   over the back, carried low, upright), and the GROUND: the paws are put
##   where today's dog's paws are in the same pose (so no kind floats or sinks),
##   the rump never sinks in a sit, the belly meets the ground lying down.
##
## Weights: cheap = true is the town dog's body (fewer sides, fewer tufts, plain
## eyes): under 2,500 triangles, one draw call plus its shadow.
##
## The player's dog (player = true): what the brain measures reach from must not
## change with the kind (BISCUIT-COMMON 01:55: no mission impossible for a
## sausage dog or trivial for a hound). The brain reads `mouth` in its physics
## step; so in physics (before the brain) the mouth socket stands where today's
## dog's mouth would be in the same pose, and before drawing it goes back to this
## kind's own mouth, where a carried thing is seen. See NOTES-kinds.md, "Asked of
## the DOG lane" (a separate reach socket in the contract would retire this).

const REG_KEEP := 0
const REG_BODY := 1
const REG_HEAD := 2
const REG_MUZZLE := 3
const REG_EAR := 4
const REG_LEG := 5
const REG_PAW := 6
const REG_TAIL := 7
const REG_NECK := 8
const REG_CHEST := 9

var kind_id := "ginger"
var K: Dictionary = {}
var cheap := false
var player := false
var sz := 1.0
var exact := true
var leg_m := 1.0                  # leg length in metres, today's dog = 1 (sets the stride)
var my_phase := 0.0
var mouth_real := Vector3.ZERO    # the kind's own mouth, in the head's frame
var G := {}                       # the kind's measures in the unit frame (before size)
var _R := PackedByteArray()       # each vertex's region (for the paint)
var _tp := PackedFloat32Array()   # each vertex's place along the tail (0 root .. 1 end), else -1
var _root_def := Vector3.ZERO     # the parent's root offset this frame (today's dog's metres)
var _head_def := Vector3.ZERO     # the parent's head offset this frame
var ground_err := 0.0             # tests: the last ground correction (m)
var paw_min := 0.0                # tests: the lowest paw this frame, after the fix (m)

## How far each coat's fur hangs below the belly (unit metres).
const COAT_HANG := {"smooth": 0.0, "scruffy": 0.02, "thick": 0.03, "wiry": 0.03, "feather": 0.06, "curly": 0.045, "puff": 0.075, "mop": 0.03, "shaggy": 0.05}
const HEAD_DEF := Vector3(0, 0.56, -0.31)   # today's dog's head bone (dog_body.gd)
const HIP_DEF := [Vector3(-0.085, 0.34, -0.17), Vector3(0.085, 0.34, -0.17), Vector3(-0.085, 0.35, 0.2), Vector3(0.085, 0.35, 0.2)]
const KNEE_DEF := Vector3(0, -0.17, 0)
const PAW_DEF := Vector3(0, -0.118, -0.004)

## A body of a kind, ready to add (put on the dog from outside, as the body contract says).
## cheap: the town dog's weight. for_player: the mouth keeps today's reach.
static func make_dog(id: String, cheap_body := false, for_player := false) -> Node3D:
	var k := DogKinds.full(id)
	if k.get("body_kind", "shapes") == "hero" and not cheap_body and ResourceLoader.exists("res://hero/assets/dog_rigged.glb"):
		var h: Node3D = load("res://hero/hero_body.gd").new()
		h.set_meta("kind", id)
		return h
	var b = load("res://kinds/kind_body.gd").new()
	b.setup(id, cheap_body, for_player)
	return b

func setup(id: String, cheap_body := false, for_player := false) -> void:
	kind_id = id
	K = DogKinds.full(id)
	cheap = cheap_body
	player = for_player
	sz = float(K["size"])
	exact = bool(K.get("exact", false)) and not cheap
	leg_m = maxf(0.2, sz * float(K["leg"]))
	set_meta("kind", id)

func _ready() -> void:
	if K.is_empty():
		setup(kind_id, cheap, player)
	super._ready()
	if exact:
		mouth_real = MOUTH_AT
		return
	mouth.position = mouth_real
	wear.position = Vector3(0, _top_at(-0.06 * float(K["body"])) - 0.01, -0.06 * float(K["body"])) * sz
	if mesh_inst:
		mesh_inst.custom_aabb = AABB(Vector3(-0.8, -0.3, -1.1) * sz * 1.3, Vector3(1.6, 1.8, 2.3) * sz * 1.3)
	process_physics_priority = -100

# ------------------------------------------------------------------ building
func _build_shapes() -> void:
	if exact:
		super._build_shapes()
		# brief 133: today's dog keeps every triangle but its eyes, which become the kinds' dark beads
		_drop_bones(["eye_l", "eye_r", "pupil_l", "pupil_r"])
		_build_eyes(0)
		if K.has("ginger_face"):
			_ginger_face()
		return
	_geo()
	_rebuild_bones()
	_build_kind()
	_paint()
	_resize()

func _T(r: int, tpos := -1.0) -> void:
	while _R.size() < _V.size():
		_R.append(r)
		_tp.append(tpos)

## The kind's measures, unit frame (today's dog's metres), from the numbers.
func _geo() -> void:
	var leg := float(K["leg"])
	var legw := float(K["legw"])
	var gi := float(K["girth"])
	var bl := float(K["body"])
	var pawk := sqrt(legw)
	var hip_y := 0.288 * leg + 0.06 * pawk - 0.008
	G["pawk"] = pawk
	G["hip_y"] = hip_y
	# the body: today's rings, stretched along, widened, the chest deepened, the
	# waist tucked or filled, the rump; the back line rides on the hips
	var R0 := [[-0.296, 0.35, 0.05, 0.07], [-0.276, 0.345, 0.095, 0.125], [-0.24, 0.338, 0.122, 0.158],
		[-0.19, 0.336, 0.136, 0.17], [-0.13, 0.338, 0.138, 0.171], [-0.07, 0.35, 0.13, 0.157],
		[-0.012, 0.369, 0.117, 0.13], [0.045, 0.38, 0.113, 0.118], [0.1, 0.384, 0.122, 0.121],
		[0.16, 0.386, 0.133, 0.126], [0.215, 0.387, 0.13, 0.12], [0.26, 0.388, 0.11, 0.1],
		[0.29, 0.389, 0.075, 0.068], [0.304, 0.39, 0.032, 0.03]]
	var rings := []
	var lowest := 9.0
	for r in R0:
		var f := (float(r[0]) + 0.3) / 0.6
		var wc := 1.0 - _ss(0.25, 0.55, f)
		var wr := _ss(0.55, 0.85, f)
		var ww := maxf(0.0, 1.0 - wc - wr)
		var fw := gi * (wc * sqrt(float(K["chest"])) + ww * (0.55 + 0.45 * float(K["waist"])) + wr * float(K["rump"]))
		var fh := gi * (wc * float(K["chest"]) + ww * float(K["waist"]) + wr * float(K["rump"]))
		var top := hip_y + (float(r[1]) + float(r[3]) - 0.34) * gi
		var hh := float(r[3]) * fh
		var ring := [float(r[0]) * bl, top - hh, float(r[2]) * fw, hh]
		rings.append(ring)
		lowest = minf(lowest, top - 2.0 * hh)
	# short legs: the body rides up off the hips so the chest (and the fur under it) clears the ground
	var hang: float = COAT_HANG.get(String(K["coat"]), 0.02)
	var clear := 0.0 if String(K["coat"]) == "mop" else 0.035
	var lift := maxf(0.0, clear + hang - lowest)
	G["hang"] = hang
	for ring in rings:
		ring[1] = float(ring[1]) + lift
	G["rings"] = rings
	G["lift"] = lift
	G["bottom"] = lowest + lift
	var hw := float(K["hipw"])
	# the front and back legs can stand apart differently (the bulldog's wide front, the pug's narrow rear)
	var hf := hw * float(K["hipw_f"])
	var hr := hw * float(K["hipw_r"])
	G["hips"] = [Vector3(-0.085 * gi * hf, hip_y, -0.17 * bl), Vector3(0.085 * gi * hf, hip_y, -0.17 * bl),
		Vector3(-0.085 * gi * hr, hip_y + 0.01, 0.2 * bl), Vector3(0.085 * gi * hr, hip_y + 0.01, 0.2 * bl)]
	G["knee"] = Vector3(0, -0.17 * leg, 0)
	G["paw"] = Vector3(0, -0.118 * leg, -0.004)
	var neck := Vector3(0, _top_at(-0.2 * bl) - 0.036 * gi, -0.2 * bl)
	var nl := float(K["neck"])
	var carry := float(K["carry"])
	var nd := Vector3(0, 0.09, -0.11).rotated(Vector3.RIGHT, carry)
	var hdrop := float(K.get("head_drop", 0.0))
	# a head carried low: the neck leaves the chest lower too, so it meets the BACK of the head (and the
	# collar sits behind the head, not across the brow)
	G["neck"] = neck + Vector3(0, -0.75 * hdrop, 0)
	G["head"] = neck + nd * nl + Vector3(0, 0, -0.02 * (1.0 - minf(nl, 1.0)))
	# brief 133: a head carried LOW and forward of the shoulders (the bulldog's), below the line of the back
	G["head"] += Vector3(0, -float(K.get("head_drop", 0.0)), -float(K.get("head_fwd", 0.0)))
	var hs := float(K["head"])
	G["hs"] = hs
	G["HR"] = Vector3(0.138 * float(K["headw"]), 0.125 * float(K["headh"]), 0.13 * float(K["headl"])) * hs
	G["tail0"] = Vector3(0, _top_at(0.29 * bl) - 0.012 * gi, 0.3 * bl - 0.004)
	G["tseg"] = 0.07 * float(K["tail_len"])

## The back line's height at z (unit frame), from the rings.
func _top_at(z: float) -> float:
	var rings: Array = G["rings"]
	var prev: Array = rings[0]
	if z <= float(prev[0]):
		return float(prev[1]) + float(prev[3])
	for r in rings:
		if z <= float(r[0]):
			var k := (z - float(prev[0])) / maxf(0.0001, float(r[0]) - float(prev[0]))
			return lerpf(float(prev[1]) + float(prev[3]), float(r[1]) + float(r[3]), k)
		prev = r
	return float(prev[1]) + float(prev[3])

func _ring_at(z: float) -> Array:
	var rings: Array = G["rings"]
	var prev: Array = rings[0]
	for r in rings:
		if z <= float(r[0]):
			var k := clampf((z - float(prev[0])) / maxf(0.0001, float(r[0]) - float(prev[0])), 0.0, 1.0)
			return [z, lerpf(prev[1], r[1], k), lerpf(prev[2], r[2], k), lerpf(prev[3], r[3], k)]
		prev = r
	return prev

## The same bones as today's dog, in the same order, at the kind's places.
func _rebuild_bones() -> void:
	_parent.clear()
	B.clear()
	_rest_pos.clear()
	_rest_global.clear()
	_rest_inv.clear()
	_G.clear()
	var hs: float = G["hs"]
	var hw := float(K["headw"])
	var hl := float(K["headl"])
	var HR: Vector3 = G["HR"]
	_bone("root", "", Vector3.ZERO)
	_bone("neck", "root", G["neck"])
	_bone("head", "root", G["head"])
	var zf := _muzzle_front()
	_bone("jaw", "head", Vector3(0, -0.072 * hs, minf(-0.04 * hs, -0.065 * hl * hs)))
	_bone("tongue", "jaw", Vector3(0, 0.0, -0.05 * hs * clampf(float(K["muzzle"]), 0.3, 1.2)))
	var et := _ear_type()
	var F: Dictionary = K["face"]
	var eset := float(F["eye_set"])
	var ey := float(F["eye_y"]) * hs
	var efw := float(F["eye_fwd"]) * hs
	for s in [["l", -1.0], ["r", 1.0]]:
		var sx: float = s[1]
		var ez := -0.121 * hl * hs + 0.025 * hs - efw
		# brief 133: the eye bone sits at the dark bead's centre, on the head's surface (eye_place)
		_bone("eye_" + s[0], "head", eye_place(sx)[0])
		_bone("pupil_" + s[0], "eye_" + s[0], Vector3.ZERO)
		var hh := float(K["headh"])
		var epz: Vector3 = eye_place(sx)[0]
		_bone("brow_" + s[0], "head", Vector3(sx * 0.052 * hw * eset * hs, (0.058 * hh) * hs + ey * 0.8 + float(F["eye"] - 1.0) * 0.012 * hs, minf(ez - 0.001 * hs, epz.z + 0.012 * hs)))
		var t := et if et != "odd" else ("hang" if sx < 0.0 else "prick")
		var e: Array = _ear_bones(t, sx)
		e[0] = Vector3((e[0] as Vector3).x, (e[0] as Vector3).y * hh, (e[0] as Vector3).z)
		_bone("ear_" + s[0] + "1", "head", e[0])
		_bone("ear_" + s[0] + "2", "ear_" + s[0] + "1", e[1])
	var hips: Array = G["hips"]
	for i in 4:
		_bone("hip%d" % i, "root", hips[i])
		_bone("knee%d" % i, "hip%d" % i, G["knee"])
		_bone("paw%d" % i, "knee%d" % i, G["paw"])
	_bone("tail0", "root", G["tail0"])
	for i in range(1, 5):
		_bone("tail%d" % i, "tail%d" % (i - 1), Vector3(0, 0, G["tseg"]))
	_bone("tag", "neck", Vector3(0, -0.078, -0.1) * float(K["girth"]))
	# the mouth socket in the head's frame: low in the jaws, behind the nose
	mouth_real = Vector3(0, -0.08 * hs, zf + 0.05 * hs)
	G["zf"] = zf

func _ear_type() -> String:
	var e := String(K["ears"])
	return e

## [ear1 in the head's frame, ear2 in ear1's frame] for an ear type.
func _ear_bones(t: String, sx: float) -> Array:
	var hs: float = G["hs"]
	var hw := float(K["headw"])
	var hl := float(K["headl"])
	var el := float(K["ear_len"])
	match t:
		"prick", "bat":
			var w := 0.072 if t == "prick" else 0.085
			return [Vector3(sx * w * hw, 0.1, 0.012 * hl) * hs, Vector3(sx * 0.012, 0.07 * el, 0.004) * hs]
		"fold":
			return [Vector3(sx * 0.08 * hw, 0.098, 0.012 * hl) * hs, Vector3(sx * 0.006, 0.05 * el, 0.0) * hs]
		"rose":
			# folded back and DOWN along the side of the head (up, they read as little horns from behind)
			return [Vector3(sx * 0.104 * hw, 0.078, 0.035 * hl) * hs, Vector3(sx * 0.03, -0.022, 0.03) * el * hs]
		"long", "hound":
			var y0 := 0.06 if t == "long" else 0.035
			return [Vector3(sx * 0.11 * hw, y0, 0.035 * hl) * hs, Vector3(sx * 0.012, -0.115 * el, 0.008) * hs]
	return [Vector3(sx * 0.106 * hw, 0.082, 0.03 * hl) * hs, Vector3(sx * 0.01, -0.095 * el, 0) * hs]

## Where the front of the muzzle is (z, head frame, unit).
func _muzzle_front() -> float:
	var HR: Vector3 = G["HR"]
	var hs: float = G["hs"]
	return -HR.z - 0.086 * float(K["muzzle"]) * hs

## Size: the whole dog (shapes and bones) scaled about the ground under her middle.
func _resize() -> void:
	if is_equal_approx(sz, 1.0):
		return
	for i in _V.size():
		_V[i] = _V[i] * sz
	var names := B.keys()
	for i in _rest_pos.size():
		_rest_pos[i] = _rest_pos[i] * sz
	for i in _parent.size():
		var g := Transform3D(Basis(), _rest_pos[i])
		if _parent[i] >= 0:
			g = _G[_parent[i]] * g
		_G[i] = g
		_rest_inv[i] = g.affine_inverse()
	for nm in names:
		_rest_global[nm] = _G[B[nm]]
	mouth_real *= sz

# ---- the shapes (unit frame) ----
func _build_kind() -> void:
	var lod := 1 if cheap else 0
	var hs: float = G["hs"]
	var HR: Vector3 = G["HR"]
	var gi := float(K["girth"])
	var coat := String(K["coat"])
	var marks: Array = K["marks"]
	var col: Dictionary = K["col"]
	var base: Color = col["base"]
	# ---- body: one smooth skin
	var rings: Array = G["rings"]
	var use_r := []
	for i in rings.size():
		if lod == 1 and (i == 1 or i == 5 or i == 8 or i == 11):
			continue
		use_r.append(rings[i])
	_body_skin(use_r, 16 if lod == 0 else 10, base, NOCOL, NOCOL, [])
	_T(REG_BODY)
	# ---- neck: a capsule from inside the chest up into the head
	var nk: Vector3 = G["neck"]
	var hd: Vector3 = G["head"]
	var d := hd - nk
	var ang := atan2(-d.z, d.y)
	var nr := 0.088 * gi * clampf(sqrt(float(K["girth"]) * float(K["head"])), 0.8, 1.3)
	var nlen := d.length() + 0.1
	_cap("neck", nr, nlen + nr, d * 0.42 + Vector3(0, -0.01, 0.02), base, Vector3(-ang, 0, 0), Vector3.ONE, 12 if lod == 0 else 8)
	_T(REG_NECK)
	# ---- collar and tag
	var tor := TorusMesh.new()
	tor.inner_radius = nr * 0.955
	tor.outer_radius = nr * 1.23
	tor.rings = 18 if lod == 0 else 10
	tor.ring_segments = 6 if lod == 0 else 4
	# brief 133: a head carried low (the bulldog's): the collar goes down the neck, behind the head, not over it
	var cpos := 0.3 + 0.12 * clampf(float(K.get("head_drop", 0.0)) / 0.15, 0.0, 1.0)
	_add("neck", tor, Transform3D(Basis.from_euler(Vector3(-ang, 0, 0)), d * cpos + Vector3(0, -0.004, 0.004)), col["collar"], (col["collar"] as Color).lightened(0.25), NOCOL, 0.5)
	_T(REG_KEEP)
	if lod == 0:
		var disc := CylinderMesh.new()
		disc.top_radius = 0.019
		disc.bottom_radius = 0.019
		disc.height = 0.006
		disc.radial_segments = 10
		disc.rings = 1
		_add("tag", disc, Transform3D(Basis.from_euler(Vector3(PI * 0.5, 0, 0)), Vector3(0, -0.026, -0.004)), C_TAG, C_TAG.lightened(0.5), C_TAG_D, 0.3, -0.3)
		_T(REG_KEEP)
	# ---- head
	# a big round head (the bulldog's) keeps its outline far away too: a rounder cheap head
	var bigh := float(K["head"]) > 1.35
	_sph("head", 1.0, Vector3.ZERO, base, HR, 14 if lod == 0 else (12 if bigh else 9), 10 if lod == 0 else (8 if bigh else 6))
	_T(REG_HEAD)
	_build_muzzle(lod)
	_build_eyes(lod)
	_build_ears(lod)
	_build_legs(lod)
	_build_tail(lod)
	_build_coat(lod, coat)
	if marks.has("spots"):
		_build_spots(lod)

func _build_muzzle(lod: int) -> void:
	var hs: float = G["hs"]
	var HR: Vector3 = G["HR"]
	var m := float(K["muzzle"])
	var mw := float(K["muzzlew"])
	var zf := _muzzle_front()
	var zb := -0.03 * hs * float(K["headl"])
	var r0 := 0.078 * hs * pow(mw, 0.7)
	var r1 := 0.036 * hs * mw if m > 0.45 else r0 * 0.92
	var path := []
	var rad := []
	var cols := []
	var wts := []
	var hb: int = B["head"]
	var hg: Vector3 = _rest_global["head"].origin
	var steps := [0.0, 0.35, 0.65, 0.9, 1.0] if lod == 0 else [0.0, 0.55, 1.0]
	for s in steps:
		var z := lerpf(zb, zf + r1 * 0.35, s)
		var y := lerpf(-0.022, -0.046, s) * hs
		path.append(hg + Vector3(0, y, z))
		var r := lerpf(r0, r1, pow(s, 0.8))
		if s >= 1.0:
			r *= 0.8
		rad.append(r)
		cols.append(Color(1, 1, 1))
		wts.append([hb, hb, 0.0])
	var lob := []
	for s in steps:
		lob.append(0.0)
	_loft(path, rad, cols, wts, 12 if lod == 0 else 8, lob, 0, 0.0, NOCOL, NOCOL, Vector3.UP, Vector2(1.0, 0.82), true)
	_T(REG_MUZZLE)
	# jowls: a heavy face (bulldog, hound)
	var jw := float(K["jowls"])
	if jw > 0.0:
		for sx in [-1.0, 1.0]:
			_sph("head", 1.0, Vector3(sx * r0 * 0.62, -0.07 * hs, lerpf(zb, zf, 0.55)), Color.WHITE, Vector3(0.034, 0.042 * (0.8 + 0.4 * jw), maxf(0.04, (zb - zf) * 0.42)) * hs, 8 if lod == 0 else 6, 5 if lod == 0 else 3)
			_T(REG_MUZZLE)
	# the nose, at the muzzle's end
	var nz := zf + r1 * 0.35 - r1 * 0.8 * 0.85 + 0.004 * hs
	var F: Dictionary = K["face"]
	var nrad := 0.0155 * hs * (0.8 + 0.35 * mw) * float(F["nose"])
	_sph("head", nrad, Vector3(0, -0.046 * hs + r1 * 0.55, nz), K["col"]["nose"], Vector3(1.42, 1.0, 0.95), 8 if lod == 0 else 6, 5 if lod == 0 else 3)
	_T(REG_KEEP)
	if lod == 0:
		_sph("head", 0.0042 * hs, Vector3(-0.007 * hs, -0.046 * hs + r1 * 0.55 + 0.009 * hs, nz - nrad * 0.8), C_GLINT, Vector3.ONE, 4, 2)
		_T(REG_KEEP)
		# inside the mouth (shows when it opens): kept inside the muzzle, never wider than today's
		# (sized by a wide muzzle it poked out under a flat face as a red blob)
		var mr := 0.03 * hs * minf(mw, 1.0) * clampf(m, 0.45, 1.0)
		_sph("head", mr, Vector3(0, -0.07 * hs, lerpf(zb, zf, 0.5)), C_MOUTH, Vector3(1.1, 0.42, 1.3), 6, 3)
		_T(REG_KEEP)
	# the lower jaw
	# from the jaw's hinge forward to just behind the nose
	var jz: float = _rest_pos[B["jaw"]].z
	var jr := 0.026 * hs * pow(mw, 0.8)
	var ush := float(F["undershot"])
	var jl := maxf(jr * 2.0, jz - (zf + r1 * 0.6)) + ush * 0.05 * hs
	_cap("jaw", jr * (1.0 + 0.5 * ush), jl, Vector3(0, 0.002 * hs - ush * 0.006 * hs, -jl * 0.5), Color.WHITE, Vector3(PI * 0.5, 0, 0), Vector3(1.3 + 0.5 * ush, 0.62 + 0.4 * ush, 1), 10 if lod == 0 else 6)
	_T(REG_MUZZLE)
	if m >= 1.3:
		# brief 133: the BRIDGE of a long head, from between the eyes down to the top of the nose: one narrow
		# ridge that carries the forehead's line into the muzzle (the whippet, the collie, the sausage dog,
		# the spotted one were a ball with a tube stuck on). Narrow enough to pass between the eyes.
		var HRb: Vector3 = G["HR"]
		var ya := 0.026 * hs * float(K["headh"])
		var a := Vector3(0, ya, -HRb.z * sqrt(maxf(0.05, 1.0 - pow(ya / HRb.y, 2.0))) + 0.012 * hs)
		var b := Vector3(0, -0.046 * hs + r1 * 0.9, zf + r1 * 0.9)
		var dvec := b - a
		var ln := dvec.length()
		var ex := absf((eye_place(1.0)[0] as Vector3).x)
		var erad: float = eye_place(1.0)[2]
		var wx := clampf(ex - erad * 1.35, r1 * 0.7, r0 * 0.75)
		var hy := 0.032 * hs * float(K["muzzle_base"])
		var pitch := atan2(dvec.y, -dvec.z)
		var bas := Basis(Vector3.RIGHT, pitch) * Basis.from_scale(Vector3(wx, hy, ln * 0.62))
		_add("head", _ball(1.0, 12 if lod == 0 else 8, 7 if lod == 0 else 4), Transform3D(bas, (a + b) * 0.5 + Vector3(0, -hy * 0.55, 0)), Color.WHITE)
		_T(REG_HEAD)
	_build_face_extras(lod, zb, zf, r0, r1, hg)
	if lod == 0:
		_box("tongue", Vector3(0.046, 0.01, 0.075) * hs, Vector3(0, 0.012, -0.03) * hs, C_TONGUE)
		_T(REG_KEEP)
		_sph("tongue", 0.024 * hs, Vector3(0, 0.012, -0.068) * hs, C_TONGUE, Vector3(1, 0.35, 1), 6, 3)
		_T(REG_KEEP)

## The parts of a face only some kinds have: the folds over a flat nose, a square beard, a fringe.
func _build_face_extras(lod: int, zb: float, zf: float, r0: float, r1: float, hg: Vector3) -> void:
	var hs: float = G["hs"]
	var HR: Vector3 = G["HR"]
	var F: Dictionary = K["face"]
	var col: Dictionary = K["col"]
	if lod == 1 and String(K["coat"]) == "mop":
		return    # the far mop reads by its heap of coat; its cheap body is at the 2,500 line already
	var wr := float(F["wrinkle"])
	if wr > 0.0 and lod == 0:
		# brief 133: folds are short ARCHED creases standing ON the skin (raised, a shade darker), between and
		# above the eyes and one roll over the nose below them. They were straight bars 1.5 mm under the skin
		# right across the brow and the eyes: they fought the head's own surface and read as stripes.
		var fold: Color = (col["base"] as Color).darkened(0.16)
		var ex := absf((eye_place(1.0)[0] as Vector3).x)
		var n := 1 if wr < 0.6 else 2
		for i in n:
			var y0 := (0.06 + 0.036 * i) * hs
			var w := ex * (0.62 - 0.14 * i)
			_crease(hg, HR, [Vector3(-w, y0 - 0.012 * hs, 0), Vector3(-w * 0.5, y0, 0), Vector3(0, y0 + 0.006 * hs, 0), Vector3(w * 0.5, y0, 0), Vector3(w, y0 - 0.012 * hs, 0)], 0.0045 * hs, fold)
		# the roll over a flat nose: an arch above the nose, below the eyes, no wider than the muzzle
		var ny := -0.046 * hs + r1 * 0.55 + 0.026 * hs
		var nw := minf(r0 * 0.95, ex * 0.7)
		var nfold: Color = (col["dark"] as Color).lightened(0.12) if (K["marks"] as Array).has("mask") else fold
		_crease(hg, HR, [Vector3(-nw, ny - 0.008 * hs, 0), Vector3(-nw * 0.5, ny + 0.002 * hs, 0), Vector3(0, ny + 0.005 * hs, 0), Vector3(nw * 0.5, ny + 0.002 * hs, 0), Vector3(nw, ny - 0.008 * hs, 0)], 0.006 * hs, nfold, zf + r1 * 0.2)
	if (K["marks"] as Array).has("ruff_white"):
		# brief 133: a white ruff UNDER the chin and round the throat (the collie's), seen from the front
		var cn := 7 if lod == 0 else 4
		for i in cn:
			var t3 := (float(i) / float(cn - 1)) * 2.0 - 1.0
			var p3 := Vector3(t3 * HR.x * 0.8, -HR.y * 0.62 - absf(t3) * 0.01 * hs, -HR.z * 0.35 + absf(t3) * 0.05 * hs)
			_tuft("head", p3, Vector3(t3 * 0.5, -1.0, -0.35), 0.085 * hs, 0.034 * hs, col["under"], (col["under"] as Color).lightened(0.3), Vector3(0, -0.1, 0.12), 0.45, 6 if lod == 0 else 4)
			_T(REG_KEEP)
	var bd := float(F["beard"])
	if bd > 0.0:
		# a square beard: tufts hanging straight down from the end of the muzzle and the chin
		var cnt := 5 if lod == 0 else 3
		for i in cnt:
			var t := (float(i) / float(cnt - 1)) * 2.0 - 1.0
			var p := Vector3(t * r0 * 0.75, -0.058 * hs, lerpf(zb, zf, 0.82) + absf(t) * 0.01 * hs)
			_tuft("head", p, Vector3(t * 0.15, -1.0, -0.12), (0.045 + 0.03 * bd) * hs, 0.017 * hs, Color.WHITE, Color.WHITE, Vector3(0, -0.1, 0), 0.5, 5)
			_T(REG_MUZZLE)
	var fr := float(F["fringe"])
	if fr > 0.0:
		# a fringe: locks from the forehead falling forward over the eyes (fr 1 hides them, 0.6 lets them peek)
		var cnt2 := 7 if lod == 0 else 4
		for i in cnt2:
			var t2 := (float(i) / float(cnt2 - 1)) * 2.0 - 1.0
			var p2 := Vector3(t2 * 0.07 * hs * float(K["headw"]), 0.075 * hs, -HR.z * 0.55)
			var ln := (0.06 + 0.05 * fr) * hs * (1.0 - 0.25 * absf(t2))
			_tuft("head", p2, Vector3(t2 * 0.3, -0.55 - 0.3 * fr, -0.8), ln, 0.026 * hs, Color.WHITE, Color.WHITE, Vector3(0, -0.4, 0), 0.45, 5)
			_T(REG_HEAD)

## A raised crease on the head's skin: `pts` are (x, y) in the head's frame; each is put ON the head's
## ellipsoid (or at depth z_at if given, for the roll over a flat nose) and lifted by half its radius.
func _crease(hg: Vector3, HR: Vector3, pts: Array, r: float, col: Color, z_at := 0.0) -> void:
	var path := []
	var rad := []
	var cols := []
	var wts := []
	var lob := []
	var hb: int = B["head"]
	for p in pts:
		var x: float = (p as Vector3).x
		var y: float = (p as Vector3).y
		var q := 1.0 - pow(x / HR.x, 2.0) - pow(y / HR.y, 2.0)
		var sp := Vector3(x, y, -HR.z * sqrt(maxf(0.02, q)) if z_at == 0.0 else z_at)
		var nrm := Vector3(sp.x / (HR.x * HR.x), sp.y / (HR.y * HR.y), sp.z / (HR.z * HR.z)).normalized() if z_at == 0.0 else Vector3(0, 0.3, -1).normalized()
		path.append(hg + sp + nrm * r * 0.5)
		rad.append(r)
		cols.append(col)
		wts.append([hb, hb, 0.0])
		lob.append(0.0)
	_loft(path, rad, cols, wts, 6, lob, 0, 0.0, NOCOL, NOCOL, Vector3.FORWARD, Vector2(1.0, 0.7), true)
	_T(REG_KEEP)

## brief 133: the scruffy ginger's own face on today's dog: whiskers (rough tufts out of the muzzle's
## sides) and a rough beard under the chin. Added after every triangle of today's dog.
func _ginger_face() -> void:
	var cream := Color(0.88, 0.73, 0.55)
	var cheek := Color(0.80, 0.60, 0.42)
	for sx in [-1.0, 1.0]:
		for k in 2:
			_tuft("head", Vector3(sx * 0.034, -0.03 - 0.014 * k, -0.19 + 0.02 * k), Vector3(sx * 0.95, -0.25 - 0.2 * k, -0.35), 0.044 - 0.006 * k, 0.011, cream, cream.lightened(0.25), Vector3(0, -0.15, 0), 0.5, 5)
			_T(REG_KEEP)
	for i in 5:
		var t := (float(i) / 4.0) * 2.0 - 1.0
		_tuft("jaw", Vector3(t * 0.022, -0.012, -0.095 + absf(t) * 0.012), Vector3(t * 0.25, -1.0, -0.3), 0.05 - absf(t) * 0.01, 0.017, cheek, cream, Vector3(0, -0.1, 0.06), 0.55, 5)
		_T(REG_KEEP)

## The eye (brief 133): ONE dark wet bead and ONE small catch-light. No white ball under an iris
## disc any more: those were two surfaces a hair apart (white goggles, a speckle where they met).
## Size: the bead is at most a seventh of the face's width (the pug and the tiny one, eye >= 1.3,
## up to 0.185 of it). Returns [centre in the head's frame, forward, radius] (unit frame).
func eye_place(sx: float) -> Array:
	var F: Dictionary = K["face"] if K.has("face") else DogKinds.FACE_DEFAULTS
	var hs: float = G.get("hs", 1.0)
	var HR: Vector3 = G.get("HR", Vector3(0.138, 0.125, 0.13))
	var hw := float(K.get("headw", 1.0))
	var eset := float(F["eye_set"])
	var x := sx * 0.048 * hw * eset * hs
	var y := 0.014 * hs + float(F["eye_y"]) * hs
	var share := clampf(0.13 * float(F["eye"]), 0.09, 0.142 if float(F["eye"]) < 1.3 else 0.185)
	var er := HR.x * share
	var q := 1.0 - pow(x / HR.x, 2.0) - pow(y / HR.y, 2.0)
	var sp := Vector3(x, y, -HR.z * sqrt(maxf(0.05, q)))
	var nrm := Vector3(sp.x / (HR.x * HR.x), sp.y / (HR.y * HR.y), sp.z / (HR.z * HR.z)).normalized()
	# the bead's middle 0.4 of its radius under the skin: it stands proud as a bead, never sunk as a disc
	var c := sp - nrm * er * 0.4 - Vector3(0, 0, 0.3 * float(F["eye_fwd"]) * hs)
	var yw: float = sx * float(F["eye_out"])
	var fw := Vector3(sin(yw) * cos(0.12), sin(0.12), -cos(yw) * cos(0.12))
	return [c, fw, er]

## Drop every triangle hanging from these bones (and the vertices nothing else uses).
func _drop_bones(names: Array) -> void:
	var drop := {}
	for nm in names:
		drop[int(B[nm])] = true
	var keep_v := PackedInt32Array()
	keep_v.resize(_V.size())
	keep_v.fill(-1)
	var I2 := PackedInt32Array()
	var V2 := PackedVector3Array()
	var N2 := PackedVector3Array()
	var C2 := PackedColorArray()
	var BI2 := PackedInt32Array()
	var BW2 := PackedFloat32Array()
	for t in range(0, _I.size(), 3):
		var all := true
		for k in 3:
			if not drop.has(_BI[_I[t + k] * 4]):
				all = false
		if all:
			continue
		for k in 3:
			var v: int = _I[t + k]
			if keep_v[v] < 0:
				keep_v[v] = V2.size()
				V2.append(_V[v])
				N2.append(_N[v])
				C2.append(_C[v])
				BI2.append_array([_BI[v * 4], _BI[v * 4 + 1], _BI[v * 4 + 2], _BI[v * 4 + 3]])
				BW2.append_array([_BW[v * 4], _BW[v * 4 + 1], _BW[v * 4 + 2], _BW[v * 4 + 3]])
			I2.append(keep_v[v])
	_V = V2
	_N = N2
	_C = C2
	_BI = BI2
	_BW = BW2
	_I = I2
	_R.clear()
	_tp.clear()

var eye_tag := []   # tests: [first vertex, end] of each eye's bead and catch-light

func _build_eyes(lod: int) -> void:
	var hs: float = G.get("hs", 1.0)
	var iris: Color = K["col"]["eye"]
	var F: Dictionary = K["face"]
	var lid := float(F["lid"])
	# a blue eye (the husky's) keeps its colour round a dark pupil; a brown eye is a dark bead
	var pale_eye := iris.get_luminance() > 0.45
	var rim := iris.darkened(0.55) if pale_eye else iris.darkened(0.72)
	var mid := iris if pale_eye else iris.darkened(0.55)
	var almond := lerpf(0.8, 1.0, clampf((float(F["eye_round"]) - 0.65) / 0.35, 0.0, 1.0))
	for sx in [-1.0, 1.0]:
		var e := "eye_l" if sx < 0 else "eye_r"
		var pu := "pupil_l" if sx < 0 else "pupil_r"
		var ep: Array = eye_place(sx)
		var fw: Vector3 = ep[1]
		var er: float = ep[2]
		# today's dog keeps its bones: its bead sits off the bone; a kind's eye bone IS the bead's centre
		var off: Vector3 = (ep[0] as Vector3) - _rest_pos[B[e]] if exact else Vector3.ZERO
		var lb := Basis.looking_at(fw, Vector3.UP)
		# the ball's pole along the eye's forward, so the pupil is a round patch of its rings
		var bb := lb * Basis(Vector3.RIGHT, -PI * 0.5) * Basis.from_scale(Vector3(1.0, 0.85, almond))
		var v0 := _V.size()
		if lod == 1:
			_add(e, _ball(er, 6, 4), Transform3D(bb, off), rim.darkened(0.3))
		else:
			_add(e if exact else pu, _ball(er, 12, 8), Transform3D(bb, off), rim, NOCOL, NOCOL, 0.35, -0.3,
				[[fw, 0.15, 0.55, mid], [fw, (0.8 if pale_eye else 0.62), (0.93 if pale_eye else 0.86), C_PUPIL]])
		_T(REG_KEEP)
		var v1 := _V.size()
		# one small catch-light, standing just proud of the bead (upper left on both eyes: one sun)
		var gd := (fw + Vector3(-0.38, 0.5, 0.0)).normalized()
		_sph(e, er * (0.22 if lod == 0 else 0.26), off + gd * er * 0.86, C_GLINT, Vector3.ONE, 5 if lod == 0 else 4, 3 if lod == 0 else 2)
		_T(REG_KEEP)
		eye_tag.append([v0, v1, _V.size()])
		if lod == 1 or exact:
			continue
		var bw := "brow_l" if sx < 0 else "brow_r"
		var wiry := ["wiry", "shaggy"].has(String(K["coat"]))
		if lid > 0.0:
			# a heavy upper lid: a soft fold of the coat over the top of the eye (the hound's sad kind look)
			_sph(e, er * 1.04, Vector3(0, er * 0.42, -er * 0.05), Color.WHITE, Vector3(1.05, 0.45 + 0.25 * lid, 0.95), 8, 4)
			_T(REG_HEAD)
		if bool(F["brow_mark"]):
			# brows that are MARKINGS: two tan dots above the eyes (the shepherd's, the hound's)
			_sph(bw, 0.014 * hs, Vector3(-sx * 0.012, -0.006, 0.0) * hs, K["col"].get("brow", K["col"]["under"]), Vector3(1.4, 0.8, 0.6), 6, 3)
			_T(REG_KEEP)
			continue
		_tuft(bw, Vector3(-sx * 0.02, -0.002, 0.006) * hs, Vector3(sx, 0.22 if not wiry else 0.05, -0.25 if not wiry else -0.8), (0.046 if not wiry else 0.07) * hs, (0.0125 if not wiry else 0.02) * hs, Color.WHITE, Color.WHITE, Vector3(0, -0.15, 0), 0.5, 5, Vector3(0, 0.3, -1))
		_T(REG_HEAD)

## The ears, by type, each ONE soft flap over its two bones (as today's dog's).
func _build_ears(lod: int) -> void:
	var hs: float = G["hs"]
	var el := float(K["ear_len"])
	var ew := float(K["ear_w"])
	var et := _ear_type()
	for sx in [-1.0, 1.0]:
		var s := "l" if sx < 0 else "r"
		var t := et if et != "odd" else ("hang" if sx < 0.0 else "prick")
		var e1: Vector3 = _rest_global["ear_" + s + "1"].origin
		var e2: Vector3 = _rest_global["ear_" + s + "2"].origin
		var hb: int = B["head"]
		var b1: int = B["ear_" + s + "1"]
		var b2: int = B["ear_" + s + "2"]
		var ep := []
		var er := []
		var ref := Vector3.RIGHT
		var scl := Vector2(1.0, 0.3)
		var inner := Vector3(-sx, 0, 0)
		var ew_ := [[hb, b1, 0.6], [hb, b1, 1.0], [b1, b2, 0.0], [b1, b2, 0.5], [b1, b2, 1.0], [b1, b2, 1.0]]
		match t:
			"prick", "bat":
				var big := 1.0 if t == "prick" else 1.25
				var up := e2 - e1
				ep = [e1 + Vector3(0, -0.022, 0.004) * hs, e1 + Vector3(sx * 0.002, 0.004, 0.0) * hs, e1 + up * 0.5,
					e2, e2 + up * 0.5 + Vector3(sx * 0.004, 0, 0) * hs, e2 + up * 0.95 + Vector3(sx * 0.006, 0, 0) * hs]
				er = [0.034, 0.05, 0.05, 0.042, 0.026, 0.008]
				for j in er.size():
					er[j] = float(er[j]) * big
				scl = Vector2(0.55, 1.0)
				inner = Vector3(0, 0, -1)
			"fold":
				var up2 := e2 - e1
				ep = [e1 + Vector3(0, -0.02, 0.004) * hs, e1 + Vector3(0, 0.006, 0) * hs, e1 + up2 * 0.6,
					e2, e2 + Vector3(sx * 0.002, 0.012, -0.022) * el * hs, e2 + Vector3(sx * 0.004, -0.006, -0.04) * el * hs]
				er = [0.03, 0.044, 0.044, 0.04, 0.032, 0.018]
				scl = Vector2(0.32, 1.0)
				inner = Vector3(0, 0, -1)
			"rose":
				var bk := e2 - e1
				ep = [e1 + Vector3(-sx * 0.01, -0.01, 0.0) * hs, e1 + Vector3(sx * 0.004, 0.004, 0.004) * hs, e1 + bk * 0.5,
					e2, e2 + bk * 0.45 + Vector3(0, -0.006, 0) * hs, e2 + bk * 0.8 + Vector3(0, -0.014, 0) * hs]
				er = [0.024, 0.036, 0.04, 0.036, 0.028, 0.014]
				ref = Vector3.UP
				scl = Vector2(1.0, 0.32)
				inner = Vector3(0, 1, 0)
			"long", "hound":
				var dn := e2 - e1
				var k := 1.0 if t == "long" else 1.15
				ep = [e1 + Vector3(-sx * 0.006, 0.012, 0.0) * hs, e1 + Vector3(sx * 0.006, -0.02, 0.0) * hs, e1 + dn * 0.55,
					e2 + Vector3(sx * 0.004, 0, 0.004) * hs, e2 + dn * 0.45 + Vector3(sx * 0.004, 0, 0.006) * hs, e2 + dn * 0.85 + Vector3(0, 0, 0.004) * hs]
				er = [0.03 * k, 0.05 * k, 0.062 * k, 0.068 * k, 0.066 * k, 0.05 * k]
			_:
				ep = [e1 + Vector3(-sx * 0.004, 0.012, 0.0) * hs, e1 + Vector3(sx * 0.006, -0.02, 0.0) * hs, e1 + Vector3(sx * 0.011, -0.06 * el, 0.0) * hs,
					e2 + Vector3(sx * 0.007, 0.0, 0.002) * hs, e2 + Vector3(sx * 0.006, -0.045 * el, 0.004) * hs, e2 + Vector3(sx * 0.004, -0.078 * el, 0.004) * hs]
				er = [0.026, 0.046, 0.056, 0.06, 0.057, 0.043]
		var cols := []
		var lobes := []
		for j in er.size():
			er[j] = float(er[j]) * ew * hs
			cols.append(Color.WHITE)
			lobes.append(0.0)
		var path := ep
		var wts := ew_
		if lod == 1:
			path = [ep[0], ep[2], ep[3], ep[5]]
			er = [er[0], er[2], er[3], er[5]]
			wts = [ew_[0], ew_[2], ew_[3], ew_[5]]
			cols = [cols[0], cols[2], cols[3], cols[5]]
			lobes = [0.0, 0.0, 0.0, 0.0]
		var wave := 0.0
		var nl := 0
		if ["feather", "curly"].has(String(K["coat"])) and (t == "long" or t == "hound"):
			wave = 0.12
			nl = 5
			for j in lobes.size():
				lobes[j] = wave * float(j) / float(lobes.size())
		var v0 := _V.size()
		_loft(path, er, cols, wts, 10 if lod == 0 else 6, lobes, nl, 30.0 if nl > 0 else 0.0, NOCOL, NOCOL, ref, scl, true)
		_T(REG_EAR)
		# the inside of the ear: a soft pink where the flap faces inward
		for v in range(v0, _V.size()):
			_tp[v] = -2.0 if _N[v].dot(inner) > 0.45 else -1.0

func _build_legs(lod: int) -> void:
	var leg := float(K["leg"])
	var legw := float(K["legw"])
	var pawk: float = G["pawk"]
	var gi := float(K["girth"])
	var feather := ["feather", "shaggy", "mop", "thick"].has(String(K["coat"]))
	for i in 4:
		var h := "hip%d" % i
		var k := "knee%d" % i
		var pw := "paw%d" % i
		var front := i < 2
		var sx2 := -1.0 if i % 2 == 0 else 1.0
		var H: Vector3 = _rest_global[h].origin
		var Kn: Vector3 = _rest_global[k].origin
		var rt: int = B["root"]
		var bh: int = B[h]
		var bk: int = B[k]
		var bp: int = B[pw]
		var lp := []
		var lr := []
		var lw := []
		var top_up := 0.08 * gi + float(G["lift"])
		var L := Vector3(legw, leg, legw)
		if front:
			lp = [H + Vector3(-sx2 * 0.03 * gi, top_up, 0.01), H + Vector3(-sx2 * 0.004, 0.02, -0.006), H + Vector3(0, -0.045, 0.004) * L,
				H + Vector3(0, -0.105, 0.014) * L, H + Vector3(0, -0.15, 0.02) * L, Kn + Vector3(0, -0.025, 0.012) * L,
				Kn + Vector3(0, -0.07, 0.002) * L, Kn + Vector3(0, -0.112, -0.002) * L, Kn + Vector3(0, -0.138, -0.012) * L]
			lr = [0.045, 0.064, 0.06, 0.053, 0.047, 0.042, 0.035, 0.029, 0.033]
			lw = [[rt, bh, 0.0], [rt, bh, 0.5], [rt, bh, 1.0], [bh, bk, 0.0], [bh, bk, 0.3], [bh, bk, 0.85], [bk, bp, 0.0], [bk, bp, 0.45], [bk, bp, 1.0]]
		else:
			lp = [H + Vector3(-sx2 * 0.035 * gi, top_up * 0.9, 0.0), H + Vector3(-sx2 * 0.02, 0.015, 0.002), H + Vector3(-sx2 * 0.006, -0.04, -0.012) * L,
				H + Vector3(0, -0.095, 0.002) * L, H + Vector3(0, -0.14, 0.016) * L, Kn + Vector3(0, -0.002, 0.024) * L,
				Kn + Vector3(0, -0.05, 0.01) * L, Kn + Vector3(0, -0.108, -0.004) * L, Kn + Vector3(0, -0.135, -0.012) * L]
			lr = [0.05, 0.086, 0.08, 0.066, 0.05, 0.036, 0.03, 0.029, 0.034]
			lw = [[rt, bh, 0.0], [rt, bh, 0.55], [rt, bh, 1.0], [bh, bk, 0.0], [bh, bk, 0.2], [bh, bk, 0.65], [bk, bp, 0.0], [bk, bp, 0.45], [bk, bp, 1.0]]
		for j in lr.size():
			lr[j] = float(lr[j]) * legw * (sqrt(gi) if j < 3 else 1.0)
		# bowed front legs: the elbows out, the paws back in under the chest (the bulldog)
		var bow := float(K["bow"])
		if front and bow > 0.0:
			var prof := [0.0, 0.0, 0.4, 0.85, 1.0, 0.8, 0.4, 0.1, 0.0]
			for j in lp.size():
				lp[j] = (lp[j] as Vector3) + Vector3(sx2 * bow * 0.03 * gi * float(prof[j]), 0, 0)
		if lod == 1:
			lp = [lp[0], lp[2], lp[4], lp[6], lp[8]]
			lr = [lr[0], lr[2], lr[4], lr[6], lr[8]]
			lw = [lw[0], lw[2], lw[4], lw[6], lw[8]]
		var lc := []
		var lobes := []
		for j in lp.size():
			lc.append(Color.WHITE)
			lobes.append(0.0)
		_loft(lp, lr, lc, lw, 10 if lod == 0 else 6, lobes, 0, 0.0, NOCOL, NOCOL, Vector3.RIGHT, Vector2(1.0, 0.84 if not front else 0.9), false)
		_T(REG_LEG)
		if feather and lod == 0:
			if front:
				_tuft(h, Vector3(0, -0.13 * leg, 0.035 * legw), Vector3(sx2 * 0.1, -0.8, 1.0), 0.05, 0.028, Color.WHITE, Color.WHITE, Vector3(0, -0.3, 0), 0.5, 5, Vector3.RIGHT)
				_T(REG_LEG)
			else:
				# feathering down the back of the thigh: it hangs DOWN along the leg (straight back it read as a comb)
				for j in 3:
					var y := 0.03 - j * 0.045 * leg
					_tuft(h, Vector3(sx2 * 0.02, y, 0.05 * legw * sqrt(gi)), Vector3(sx2 * 0.3, -1.0, 0.45), 0.055 - j * 0.006, 0.034, Color.WHITE, Color.WHITE, Vector3(0, -0.2, 0.05), 0.5, 5, Vector3(sx2, 0, 1).normalized())
					_T(REG_LEG)
		# the paw: big, soft, three toes
		_sph(pw, 1.0, Vector3(0, -0.03, -0.024) * pawk, Color.WHITE, Vector3(0.056, 0.034, 0.068) * pawk, 10 if lod == 0 else 6, 6 if lod == 0 else 3)
		_T(REG_PAW)
		if lod == 0:
			for tx in [-0.025, 0.0, 0.025]:
				_sph(pw, 0.02 * pawk, Vector3(tx, -0.04, -0.082 + absf(tx) * 0.4) * pawk, Color.WHITE, Vector3(1, 0.8, 1.05), 6, 3)
				_T(REG_PAW)

func _build_tail(lod: int) -> void:
	var t := String(K["tail"])
	var tl := float(K["tail_len"])
	var tw := float(K["tail_w"])
	var t0: Vector3 = G["tail0"]
	var seg: float = G["tseg"]
	var TL := seg * 5.0 + 0.04 * tl
	if t == "none":
		TL = 0.06
	var NS := 13 if lod == 0 else 7
	var tp := []
	var trd := []
	var tcl := []
	var twt := []
	var tlb := []
	var lobes := 0
	for i in NS:
		var s := float(i) / float(NS - 1)
		var z := t0.z - 0.015 + s * TL
		tp.append(Vector3(0, t0.y, z))
		var r := 0.0
		match t:
			"whip":
				r = lerpf(0.026, 0.008, _ss(0.0, 1.0, s))
			"curl":
				r = lerpf(0.036, 0.022, s) * (1.0 - 0.5 * _ss(0.8, 1.0, s))
			"screw":
				# brief 133: the bulldog's screw: thick at the root, short, a blunt end
				r = lerpf(0.042, 0.026, s) * (1.0 - 0.45 * _ss(0.82, 1.0, s))
			"curl_plume":
				# a soft round plume (ridged, on the tiny one it read as a flame)
				r = lerpf(0.035, 0.075, _ss(0.0, 0.5, s)) * (1.0 - 0.75 * _ss(0.72, 1.0, s))
				lobes = 0 if String(K["coat"]) == "puff" else 6
			"plume", "sabre":
				r = lerpf(0.03, 0.058, _ss(0.0, 0.55, s)) * (1.0 - 0.8 * _ss(0.75, 1.0, s))
				lobes = 6 if t == "plume" or String(K["coat"]) == "thick" else 0
			"feather":
				r = lerpf(0.03, 0.04, _ss(0.0, 0.5, s)) * (1.0 - 0.7 * _ss(0.8, 1.0, s))
			"stub", "up":
				r = lerpf(0.04, 0.034, s) * (1.0 - 0.6 * _ss(0.7, 1.0, s))
			"pom":
				r = lerpf(0.022, 0.016, s)
			"none":
				r = 0.035 * (1.0 - 0.6 * s)
			_:
				r = lerpf(0.03, 0.06, _ss(0.0, 0.62, s)) * (1.0 - 0.78 * _ss(0.74, 1.0, s))
				lobes = 6
		trd.append(r * tw)
		tcl.append(Color.WHITE)
		twt.append(_chain_w("tail", 5, t0.z, seg, z))
		tlb.append(lerpf(0.05, 0.2, _ss(0.1, 0.6, s)) if lobes > 0 else 0.0)
	var v0 := _V.size()
	_loft(tp, trd, tcl, twt, 12 if lod == 0 else 7, tlb, lobes if lod == 0 else 0, 11.0, NOCOL, NOCOL)
	_T(REG_TAIL)
	for v in range(v0, _V.size()):
		_tp[v] = clampf((_V[v].z - t0.z) / maxf(0.01, TL), 0.0, 1.0)
	# extras
	if t == "pom":
		var v1 := _V.size()
		_sph("tail4", 0.055 * tw, Vector3(0, 0, seg * 0.4), Color.WHITE, Vector3.ONE, 10 if lod == 0 else 6, 6 if lod == 0 else 4)
		_T(REG_TAIL, 1.0)
	if (t == "feather" or t == "plume") and lod == 0:
		for i in range(1, 5):
			_tuft("tail%d" % i, Vector3(0, -0.02, 0.0), Vector3(0, -0.6, 0.6), 0.06 * tw, 0.03, Color.WHITE, Color.WHITE, Vector3(0, -0.4, 0.2), 0.45, 5, Vector3.RIGHT)
			_T(REG_TAIL, 0.2 * i)

## Fur by coat: ruffs, beards, fringes, pompoms, feathering, shag.
func _build_coat(lod: int, coat: String) -> void:
	var hs: float = G["hs"]
	var HR: Vector3 = G["HR"]
	var gi := float(K["girth"])
	var rings: Array = G["rings"]
	var step := 2 if lod == 1 else 1
	var W := Color.WHITE
	match coat:
		"scruffy":
			for sx in [-1.0, 1.0]:
				for k in range(0, 3, step):
					var sp: Array = _surf(Vector3(0, -0.02 * hs, 0), HR, sx * (1.2 + k * 0.28), -0.28 - k * 0.2)
					var nrm: Vector3 = sp[1]
					_tuft("head", sp[0] - nrm * 0.014 * hs, nrm * 0.4 + Vector3(sx * 0.15, -0.35, 1.0), (0.066 - k * 0.006) * hs, 0.024 * hs, W, W, Vector3(0, -0.2, 0.05), 0.45, 6 if lod == 0 else 4, nrm)
					_T(REG_HEAD)
			_tuft("head", Vector3(0.008, 0.1, -0.02) * hs, Vector3(0.1, 0.55, -1), 0.065 * hs, 0.032 * hs, W, W, Vector3(0, -0.45, 0), 0.45, 6 if lod == 0 else 4, Vector3(0, 1, -0.3))
			_T(REG_HEAD)
			_ruff(lod, 5, 1.0)
		"thick":
			_ruff(lod, 7, 1.25)
			for sx in [-1.0, 1.0]:
				for k in range(0, 3, step):
					var sp: Array = _surf(Vector3(0, -0.02 * hs, 0), HR, sx * (1.25 + k * 0.3), -0.3 - k * 0.2)
					var nrm: Vector3 = sp[1]
					_tuft("head", sp[0] - nrm * 0.014 * hs, nrm * 0.5 + Vector3(sx * 0.2, -0.3, 1.0), 0.075 * hs, 0.028 * hs, W, W, Vector3(0, -0.2, 0.05), 0.45, 6 if lod == 0 else 4, nrm)
					_T(REG_HEAD)
		"wiry":
			# a beard, a moustache and bushy brows (brows are in _build_eyes)
			var zf := _muzzle_front()
			for bx in [-0.02, 0.0, 0.02]:
				_tuft("jaw", Vector3(bx, -0.01, -0.06) * hs, Vector3(bx * 6.0, -1.0, -0.2), 0.05 * hs, 0.022 * hs, W, W, Vector3(0, -0.1, 0.1), 0.6, 5 if lod == 0 else 4)
				_T(REG_MUZZLE)
			for sx in [-1.0, 1.0]:
				_tuft("head", Vector3(sx * 0.03, -0.05, zf + 0.04 * hs) * Vector3(hs, hs, 1), Vector3(sx * 0.6, -0.6, 0.2), 0.045 * hs, 0.02 * hs, W, W, Vector3(0, -0.2, 0), 0.6, 5 if lod == 0 else 4)
				_T(REG_MUZZLE)
			_shag(lod, 10, 0.045, 0.03)
		"shaggy":
			var zf2 := _muzzle_front()
			for bx in [-0.022, 0.0, 0.022]:
				_tuft("jaw", Vector3(bx, -0.01, -0.07) * hs, Vector3(bx * 6.0, -1.0, -0.3), 0.06 * hs, 0.025 * hs, W, W, Vector3(0, -0.1, 0.1), 0.6, 5 if lod == 0 else 4)
				_T(REG_MUZZLE)
			_shag(lod, 22, 0.075, 0.04)
			_ruff(lod, 5, 1.2)
		"feather":
			# feathering under the belly
			for j in range(0, 6, step):
				var r: Array = _ring_at(lerpf(-0.18, 0.12, j / 5.0) * float(K["body"]))
				for sx in [-1.0, 1.0]:
					_tuft("root", Vector3(sx * float(r[2]) * 0.55, float(r[1]) - float(r[3]) * 0.75, r[0]), Vector3(sx * 0.3, -1, 0.35), 0.075, 0.035, W, W, Vector3(0, -0.2, 0.1), 0.45, 5 if lod == 0 else 4, Vector3.RIGHT)
					_T(REG_BODY)
			_ruff(lod, 5, 1.0)
		"curly":
			# the poodle's cut: a big curly mane over the chest and shoulders, pompoms at the ankles, a topknot
			var cz := -0.13 * float(K["body"])
			var r0: Array = _ring_at(cz)
			var n := 14 if lod == 0 else 7
			for j in n:
				var a := TAU * j / n
				var yy := float(r0[1]) + cos(a) * float(r0[3]) * 0.9
				var xx := sin(a) * float(r0[2]) * 0.95
				for zz in ([cz - 0.07, cz + 0.02] if lod == 0 else [cz - 0.03]):
					_sph("root", 0.06 * gi, Vector3(xx, yy, zz), W, Vector3.ONE, 7 if lod == 0 else 5, 4 if lod == 0 else 3)
					_T(REG_BODY)
			for j in (6 if lod == 0 else 3):
				var a := TAU * j / 6.0
				_sph("neck", 0.055 * gi, Vector3(sin(a) * 0.07 * gi, 0.03 + cos(a) * 0.05, 0.0), W, Vector3.ONE, 7 if lod == 0 else 5, 4 if lod == 0 else 3)
				_T(REG_NECK)
			_sph("head", 1.0, Vector3(0, 0.1, 0.0) * hs, W, Vector3(0.11, 0.09, 0.11) * hs, 9 if lod == 0 else 6, 6 if lod == 0 else 4)
			_T(REG_HEAD)
			for i in 4:
				_sph("paw%d" % i, 0.058 * float(K["legw"]), Vector3(0, 0.035, 0), W, Vector3(1, 1.1, 1), 8 if lod == 0 else 5, 5 if lod == 0 else 3)
				_T(REG_LEG)
			# the rump's round puff
			var rr: Array = _ring_at(0.22 * float(K["body"]))
			_sph("root", 1.0, Vector3(0, float(rr[1]) + 0.02, float(rr[0])), W, Vector3(float(rr[2]) * 1.15, float(rr[3]) * 1.15, 0.1), 9 if lod == 0 else 6, 6 if lod == 0 else 4)
			_T(REG_BODY)
		"puff":
			# a ball of fur: a huge ruff round the neck and chest, the body rounded out
			var n2 := 12 if lod == 0 else 6
			var cz2 := -0.2 * float(K["body"])
			var r2: Array = _ring_at(cz2)
			for j in n2:
				var a := TAU * j / n2
				_tuft("root", Vector3(sin(a) * float(r2[2]) * 0.8, float(r2[1]) + cos(a) * float(r2[3]) * 0.8, cz2), Vector3(sin(a), cos(a), 0.6), 0.12, 0.07, W, W, Vector3(0, -0.15, 0.2), 0.6, 6 if lod == 0 else 4)
				_T(REG_BODY)
			for j in (8 if lod == 0 else 4):
				var a := TAU * j / 8.0
				_tuft("neck", Vector3(sin(a) * 0.07, 0.05 + cos(a) * 0.06, 0.0), Vector3(sin(a), cos(a) * 0.5 + 0.3, 0.3), 0.1, 0.06, W, W, Vector3(0, -0.2, 0.2), 0.6, 6 if lod == 0 else 4)
				_T(REG_NECK)
			_shag(lod, 12, 0.08, 0.05)
			for sx in [-1.0, 1.0]:
				var sp: Array = _surf(Vector3(0, -0.02 * hs, 0), HR, sx * 1.4, -0.35)
				_tuft("head", sp[0], (sp[1] as Vector3) + Vector3(sx * 0.3, -0.2, 0.8), 0.07 * hs, 0.035 * hs, W, W, Vector3(0, -0.2, 0.1), 0.5, 5 if lod == 0 else 4, sp[1])
				_T(REG_HEAD)
		"mop":
			# long hanging locks all over, a fringe over the eyes, legs lost in fur
			_shag(lod, 30, 0.11, 0.055)
			for j in (9 if lod == 0 else 5):
				var a := lerpf(-1.1, 1.1, j / 8.0)
				var sp: Array = _surf(Vector3(0, 0.02 * hs, 0), HR, a, 0.35)
				_tuft("head", (sp[0] as Vector3) - (sp[1] as Vector3) * 0.01, Vector3(sin(a) * 0.3, -0.4, -1.0), 0.11 * hs, 0.04 * hs, W, W, Vector3(0, -0.9, 0.0), 0.5, 6 if lod == 0 else 4, Vector3(0, 1, 0))
				_T(REG_HEAD)
			for sx in [-1.0, 1.0]:
				for k in range(0, 4, step):
					var sp: Array = _surf(Vector3(0, -0.02 * hs, 0), HR, sx * (1.0 + k * 0.35), -0.2 - k * 0.15)
					_tuft("head", sp[0], (sp[1] as Vector3) * 0.4 + Vector3(0, -0.9, 0.2), 0.1 * hs, 0.04 * hs, W, W, Vector3(0, -0.2, 0), 0.5, 5 if lod == 0 else 4, sp[1])
					_T(REG_HEAD)
			for i in 4:
				_sph("paw%d" % i, 0.07 * float(K["legw"]), Vector3(0, 0.045, 0.0), W, Vector3(1, 1.3, 1), 8 if lod == 0 else 5, 5 if lod == 0 else 3)
				_T(REG_LEG)
				_sph("knee%d" % i, 0.068 * float(K["legw"]), Vector3(0, -0.02, 0.0), W, Vector3(1, 1.4, 1), 8 if lod == 0 else 5, 5 if lod == 0 else 3)
				_T(REG_LEG)
		_:
			pass

## A ruff of soft tufts on the chest and the back of the neck.
func _ruff(lod: int, n: int, k: float) -> void:
	var gi := float(K["girth"])
	var bl := float(K["body"])
	var r: Array = _ring_at(-0.15 * bl)
	var c := Vector3(0, float(r[1]), -0.15 * bl)
	var rad := Vector3(float(r[2]), float(r[3]), 0.15 * bl)
	var W := Color.WHITE
	var spots := [[-0.4, -0.08], [0.0, -0.02], [0.4, -0.08], [-0.2, -0.42], [0.2, -0.42], [-0.7, 0.1], [0.7, 0.1]]
	for j in range(0, mini(n, spots.size()), 2 if lod == 1 else 1):
		var sp: Array = _surf(c, rad, spots[j][0], spots[j][1])
		var nrm: Vector3 = sp[1]
		_tuft("root", (sp[0] as Vector3) - nrm * 0.022, nrm * 0.32 + Vector3(0, -0.9, 0), 0.08 * k, 0.044 * k, W, W, Vector3(0, -0.1, 0.08), 0.42, 6 if lod == 0 else 4, nrm)
		_T(REG_CHEST)
	for sx in [-1.0, 1.0]:
		_tuft("neck", Vector3(sx * 0.07 * gi, 0.03, 0.0), Vector3(sx * 0.8, 0.1, 0.7), 0.05 * k, 0.026 * k, W, W, Vector3(0, -0.3, 0), 0.55, 5 if lod == 0 else 4, Vector3(sx, 0.3, 0))
		_T(REG_NECK)

## Shag: n tufts over the body's outline (top and sides), hanging down.
func _shag(lod: int, n: int, length: float, w: float) -> void:
	var bl := float(K["body"])
	var nn := n if lod == 0 else maxi(4, n / (3 if n >= 24 else 2))
	var W := Color.WHITE
	for j in nn:
		var f := (j + 0.5) / nn
		var z := lerpf(-0.24, 0.26, fposmod(f * 3.7, 1.0)) * bl
		var r: Array = _ring_at(z)
		var a := lerpf(-1.9, 1.9, fposmod(f * 7.3 + 0.13, 1.0))
		var p := Vector3(sin(a) * float(r[2]) * 0.85, float(r[1]) + cos(a) * float(r[3]) * 0.85, z)
		var nrm := Vector3(sin(a) / float(r[2]), cos(a) / float(r[3]), 0).normalized()
		_tuft("root", p, nrm * 0.5 + Vector3(0, -0.8, 0.3), length * (0.8 + 0.4 * fposmod(f * 11.1, 1.0)), w, W, W, Vector3(0, -0.4, 0.1), 0.5, 5 if lod == 0 else 4, nrm)
		_T(REG_BODY)

## Spots: small dark discs laid on the coat (vertex colour cannot draw a spot).
func _build_spots(lod: int) -> void:
	var dark: Color = K["col"]["dark"]
	var rings: Array = G["rings"]
	var n := 0
	var want := 34 if lod == 0 else 16
	var i := 0
	while n < want and i < 400:
		i += 1
		var h := fposmod(sin(i * 12.9898) * 43758.5453, 1.0)
		var h2 := fposmod(sin(i * 78.233) * 12543.123, 1.0)
		var ri := 1 + int(h * (rings.size() - 3))
		var r: Array = rings[ri]
		var a := lerpf(-2.3, 2.3, h2)
		var nrm := Vector3(sin(a) / float(r[2]), cos(a) / float(r[3]), 0).normalized()
		var p := Vector3(sin(a) * float(r[2]), float(r[1]) + cos(a) * float(r[3]), r[0])
		var bs := Basis.looking_at(-nrm, Vector3.UP if absf(nrm.y) < 0.9 else Vector3.BACK)
		var rr := (0.018 + 0.012 * fposmod(h * 7.0, 1.0)) * float(K["girth"])
		_add("root", _ball(rr, 7 if lod == 0 else 5, 3 if lod == 0 else 2), Transform3D(bs * Basis.from_scale(Vector3(1, 1, 0.3)), p + nrm * 0.001), dark)
		_T(REG_KEEP)
		n += 1
	# brief 133: spots ON the face (never on an eye), and a dark patch round one eye
	var marks: Array = K["marks"]
	if marks.has("face_spots"):
		var HRf: Vector3 = G["HR"]
		var hs2: float = G["hs"]
		var spots := [[0.55, 0.55, 0.012], [-0.7, 0.35, 0.011], [0.25, 0.85, 0.009], [-0.3, 0.95, 0.01], [1.05, 0.15, 0.012], [-1.1, -0.05, 0.011], [0.75, -0.35, 0.009]]
		var cnt := spots.size() if lod == 0 else 3
		for j in cnt:
			var sp0: Array = _surf(Vector3.ZERO, HRf, float(spots[j][0]), float(spots[j][1]))
			var nrm0: Vector3 = sp0[1]
			var bs0 := Basis.looking_at(-nrm0, Vector3.UP if absf(nrm0.y) < 0.9 else Vector3.BACK)
			_add("head", _ball(float(spots[j][2]) * hs2, 7 if lod == 0 else 5, 3 if lod == 0 else 2), Transform3D(bs0 * Basis.from_scale(Vector3(1, 1, 0.3)), (sp0[0] as Vector3) + nrm0 * 0.0012), dark)
			_T(REG_KEEP)
	if marks.has("eye_patch"):
		var ep: Array = eye_place(1.0)
		var HRe: Vector3 = G["HR"]
		var c0: Vector3 = ep[0]
		var erd: float = ep[2]
		var q := 1.0 - pow(c0.x / HRe.x, 2.0) - pow(c0.y / HRe.y, 2.0)
		var sp1 := Vector3(c0.x, c0.y + erd * 0.15, -HRe.z * sqrt(maxf(0.05, q)))
		var nrm1 := Vector3(sp1.x / (HRe.x * HRe.x), sp1.y / (HRe.y * HRe.y), sp1.z / (HRe.z * HRe.z)).normalized()
		var bs1 := Basis.looking_at(-nrm1, Vector3.UP)
		_add("head", _ball(erd * 2.0, 10 if lod == 0 else 6, 4 if lod == 0 else 3), Transform3D(bs1 * Basis.from_scale(Vector3(1.1, 1.0, 0.22)), sp1 - nrm1 * erd * 0.2), dark)
		_T(REG_KEEP)
	# a few on the legs and the head
	if lod == 0:
		for j in 6:
			var leg := "hip%d" % (j % 4)
			_add(leg, _ball(0.014, 6, 3), Transform3D(Basis.from_scale(Vector3(1, 1.2, 1)), Vector3(0.03 * (1.0 if j % 2 else -1.0), -0.06 - 0.02 * j, 0.01)), dark)
			_T(REG_KEEP)

# ------------------------------------------------------------------ paint
func _paint() -> void:
	var col: Dictionary = K["col"]
	var base: Color = col["base"]
	var under: Color = col["under"]
	var dark: Color = col["dark"]
	var earc: Color = col["ear"]
	var tip: Color = col["tip"]
	var marks: Array = K["marks"]
	var hg: Vector3 = _rest_global["head"].origin
	var hs: float = G["hs"]
	var hip_y: float = G["hip_y"]
	var bl := float(K["body"])
	var seed := float(hash(kind_id) % 1000) * 0.37
	for v in _V.size():
		var r := _R[v]
		if r == REG_KEEP:
			continue
		var p := _V[v]
		var n := _N[v]
		var c := base
		# a coat is a little darker on top and paler underneath
		c = c.lerp(c.darkened(0.12), _ss(0.5, 1.0, n.y) * 0.6)
		c = c.lerp(under, _ss(-0.4, -1.0, n.y) * (0.45 if r == REG_BODY or r == REG_NECK else 0.25))
		var ph := p - hg
		match r:
			REG_BODY, REG_NECK, REG_CHEST:
				if marks.has("bib") or r == REG_CHEST:
					c = c.lerp(under, _ss(0.15, 0.55, n.dot(Vector3(0, -0.35, -1).normalized())) if r != REG_CHEST else 1.0)
					c = c.lerp(under, _ss(-0.35, -0.8, n.y))
				if marks.has("saddle") and r == REG_BODY:
					c = c.lerp(dark, _ss(0.45, 0.8, n.y) * _ss(-0.25 * bl, -0.12 * bl, p.z))
				if marks.has("saddle_black") and r != REG_CHEST:
					var zz := _ss(-0.24 * bl, -0.1 * bl, p.z) if r == REG_BODY else 0.0
					c = c.lerp(dark, _ss(0.05, 0.45, n.y) * zz)
				if marks.has("cap"):
					c = c.lerp(dark, _ss(0.55, 0.95, n.y) * 0.6)
				if marks.has("ruff_white") and (r == REG_NECK or (r == REG_BODY and p.z < -0.2 * bl) or r == REG_CHEST):
					c = c.lerp(under, 0.9 if r != REG_BODY else _ss(-0.2 * bl, -0.27 * bl, p.z))
				if marks.has("patches"):
					var nz := sin(p.x * 21.0 + seed) * sin(p.y * 17.0 + 1.3 + seed) * sin(p.z * 13.0 + 2.1) + 0.6 * sin(p.z * 9.0 + p.x * 7.0 + seed)
					c = c.lerp(dark, _ss(0.25, 0.4, nz) * _ss(-0.6, 0.0, n.y))
				if marks.has("brindle") and r != REG_CHEST:
					# dark stripes running down the sides
					c = c.lerp(dark, _ss(0.55, 0.9, sin(p.z * 95.0 + p.y * 30.0 + sin(p.x * 40.0) * 2.0)) * 0.7)
				if marks.has("backpatch") and r == REG_BODY:
					var dd := Vector2(p.x, p.z - 0.12 * bl).length()
					c = c.lerp(dark, _ss(0.11, 0.07, dd) * _ss(0.2, 0.6, n.y))
				if marks.has("back_grey"):
					c = c.lerp(dark, _ss(-0.02, 0.08, p.z) * (0.4 + 0.6 * _ss(-0.3, 0.3, n.y)))
				if marks.has("socks"):
					pass
			REG_HEAD:
				if marks.has("cap"):
					c = c.lerp(dark, _ss(0.5, 0.9, n.y) * 0.7)
				if marks.has("facemask"):
					# a white face below a dark cap, the dark coming down to a point between the eyes
					var face := _ss(-0.1, -0.5, n.z) * (1.0 - _ss(0.02, 0.06, ph.y / hs + absf(ph.x / hs) * 0.4))
					c = c.lerp(under, maxf(face, _ss(-0.2, -0.7, n.y)))
				if marks.has("mask"):
					# brief 133: a ROUND mask round the muzzle reaching up round the eyes (its edge was a
					# straight line across the face just above the eyes: a band, the strap of the goggles)
					var md := Vector2(ph.x / hs * 0.8, ph.y / hs + 0.03).length()
					c = c.lerp(dark, _ss(-0.35, -0.7, n.z) * _ss(0.105, 0.07, md))
				if marks.has("headpatch"):
					# brief 133: a round patch over each eye and ear, a pale blaze between (it was the whole
					# top of the head cut off by a straight line at the eyes: a band across the face)
					var hw2 := float(K["headw"])
					var pd := Vector2((absf(ph.x) / hs - 0.072 * hw2) * 0.95, ph.y / hs - 0.03).length()
					c = c.lerp(dark, _ss(0.085, 0.055, pd) * _ss(0.012, 0.03, absf(ph.x) / hs))
				if marks.has("blaze"):
					c = c.lerp(under, _ss(0.03, 0.012, absf(ph.x) / hs) * _ss(0.0, -0.3, n.z))
				if marks.has("tan_cheeks"):
					# black and tan: tan cheeks and the underside of the face
					c = c.lerp(under, _ss(-0.004, -0.03, ph.y / hs) * _ss(-0.1, -0.55, n.z))
				if marks.has("patches") and not marks.has("headpatch"):
					c = c.lerp(dark, _ss(0.01, 0.03, ph.x / hs))
				if marks.has("back_grey"):
					c = c.lerp(dark, _ss(0.6, 1.0, n.z) * 0.3)
				c = c.lerp(under, _ss(-0.45, -0.9, n.y) * 0.5)
			REG_MUZZLE:
				if marks.has("blaze") and not marks.has("muzzle_pale") and not marks.has("facemask"):
					# brief 133: the blaze runs on down the bridge to the nose; the chin pale; the rest the coat
					# (a muzzle painted all pale read as a white tube on a long head)
					c = c.lerp(under, maxf(_ss(0.035, 0.014, absf(ph.x) / hs) * _ss(0.2, 0.6, n.y), _ss(-0.25, -0.65, n.y)))
				elif marks.has("muzzle_pale") or marks.has("blaze") or marks.has("facemask"):
					c = under
					if marks.has("muzzle_pale") and not marks.has("blaze"):
						c = c.lerp(base, _ss(0.42, 0.72, n.dot(Vector3(0, 1, -0.3).normalized())))
				if marks.has("mask"):
					c = dark.lightened(0.05)
				if marks.has("headpatch") and not marks.has("blaze"):
					c = under
			REG_EAR:
				if marks.has("ears_dark") or marks.has("headpatch"):
					c = earc
				elif marks.has("ear_left_dark") and p.x < 0.0:
					c = earc.darkened(0.1)
				if marks.has("cap"):
					c = c.lerp(dark, 0.5)
				if marks.has("saddle_black") and String(K["ears"]) == "prick":
					c = c.lerp(dark, 0.3)
				if _tp[v] <= -1.5:
					c = c.lerp(Color(0.86, 0.6, 0.55), 0.55)
			REG_LEG, REG_PAW:
				if marks.has("socks") or r == REG_PAW and (marks.has("bib") or marks.has("muzzle_pale")):
					c = c.lerp(under, _ss(hip_y * 0.55, hip_y * 0.3, p.y) if r == REG_LEG else 1.0)
				if marks.has("patches"):
					var nz2 := sin(p.x * 21.0 + seed) * sin(p.y * 17.0 + 1.3 + seed) * sin(p.z * 13.0 + 2.1)
					c = c.lerp(dark, _ss(0.3, 0.45, nz2) * _ss(hip_y * 0.6, hip_y * 0.9, p.y))
				if marks.has("saddle_black"):
					c = c.lerp(c.lightened(0.05), 0.0)
				if marks.has("back_grey"):
					c = c.lerp(dark, _ss(0.05, 0.12, p.z) * 0.6)
			REG_TAIL:
				var s := _tp[v]
				if marks.has("saddle") or marks.has("saddle_black") or marks.has("tail_dark"):
					c = c.lerp(dark, _ss(0.0, 0.6, n.y) * (0.8 if not marks.has("saddle") else 0.4))
				if marks.has("tail_under_pale"):
					c = c.lerp(under, _ss(0.1, -0.5, n.y))
				if marks.has("cap"):
					c = c.lerp(dark, 0.3)
				if marks.has("tipped") and s >= 0.0:
					c = c.lerp(tip, _ss(0.7, 0.95, s))
				if marks.has("back_grey"):
					c = c.lerp(dark, 0.5)
		_C[v] = c

# ------------------------------------------------------------------ motion
## The parent's stride for a speed (its gaits), so the phase can run at this kind's rate.
static func stride_for(speed: float) -> float:
	if speed < 2.3:
		return 0.55
	if speed < 4.6:
		return 0.95
	return 1.55

## How many strides a second this kind takes at a speed (tests, the town dog).
func stride_rate(speed: float) -> float:
	if speed < 0.08:
		return 0.0
	return minf(speed / (stride_for(speed) * pow(leg_m, 0.85)), 9.5)

func set_channels(c: Dictionary) -> void:
	if exact:
		if K.has("ear_up_r"):
			# brief 133: the scruffy ginger carries one ear up (the other hangs); the spring tips it over
			var d0 := c.duplicate()
			d0["ear_r"] = clampf(float(d0.get("ear_r", 0.0)) + float(K["ear_up_r"]), -1.0, 1.0)
			super.set_channels(d0)
			return
		super.set_channels(c)
		return
	var d := c.duplicate()
	var gt: Dictionary = K["gait"]
	if K.has("ear_up_r"):
		d["ear_r"] = clampf(float(d.get("ear_r", 0.0)) + float(K["ear_up_r"]), -1.0, 1.0)
	if d.has("tail_height"):
		d["tail_height"] = clampf(float(d["tail_height"]) + float(K["tail_set"]) * 0.45, -1.0, 1.0)
	if d.has("tail_wag"):
		d["tail_wag"] = clampf(float(d["tail_wag"]) * float(gt["tail"]), 0.0, 1.0)
	# a happy face: the tongue lolls at rest (not when worried, caught or asleep)
	var lo := float(K["face"]["loll"])
	if lo > 0.0 and float(d.get("eye_wide", 0.0)) < 0.3 and float(d.get("brow", 0.0)) > -0.3 and float(d.get("lie", 0.0)) < 0.8:
		d["pant"] = maxf(float(d.get("pant", 0.0)), lo)
	super.set_channels(d)

func animate(dt: float, speed: float, pleased: float, sitting: bool, airborne: bool, guilty: bool) -> void:
	if exact:
		super.animate(dt, speed, pleased, sitting, airborne, guilty)
		return
	# the stride: this kind's own rate (short legs blur, long legs lope)
	if speed >= 0.08:
		var st := stride_for(speed)
		my_phase = fposmod(my_phase + dt * stride_rate(speed), 1.0)
		phase = fposmod(my_phase - dt * speed / st, 1.0)
	super.animate(dt, speed, pleased, sitting, airborne, guilty)
	_after(dt, speed, airborne)

## After the parent has posed today's dog: make it this kind's.
func _after(dt: float, speed: float, airborne: bool) -> void:
	var gt: Dictionary = K["gait"]
	_root_def = model.position
	_head_def = head.position - _rest_pos[B["head"]]
	# 1. every pose offset was in today's dog's metres: scale it to this kind
	for e in _proxy:
		var n: Node3D = e[0]
		var i: int = e[1]
		n.position = _rest_pos[i] + (n.position - _rest_pos[i]) * sz
	for i in _bone_local:
		var tl: Transform3D = _bone_local[i]
		tl.origin = _rest_pos[i] + (tl.origin - _rest_pos[i]) * sz
		_bone_local[i] = tl
	# 2. bounce and the back end's swing, by kind
	var moving := clampf(speed / 0.6, 0.0, 1.0)
	var bob := 0.0
	if gait == "trot":
		bob = absf(sin(phase * TAU * 2.0)) * 0.014 * moving
	elif gait == "gallop":
		bob = sin(phase * TAU) * 0.03
	elif gait == "walk":
		bob = sin(phase * TAU * 2.0) * 0.006
	var bob_extra := maxf(bob, 0.0) * (float(gt["bounce"]) - 1.0) * sz
	var wig := sin(phase * TAU) * 0.11 * trot_w
	model.rotation.y += wig * (float(gt["wiggle"]) - 1.0)
	# 3. the sit: wide (a bulldog) or folded (a whippet)
	var sit_e := maxf(sit_w, _c("scratch")) * (1.0 - _c("lie"))
	if sit_e > 0.0:
		# short legs: the sit tips the body up less (a sausage dog cannot sit as tall)
		model.rotation.x -= 0.42 * sit_e * clampf((0.95 - float(K["leg"])) / 0.55, 0.0, 0.75)
		match String(gt["sit"]):
			"wide":
				for i in 4:
					var sp := (-1.0 if i % 2 == 0 else 1.0) * (0.42 if i >= 2 else 0.16)
					hips[i].rotation.z += sp * sit_e
			"fold":
				model.rotation.x += 0.12 * sit_e
				for i in range(2, 4):
					knees[i].rotation.x -= 0.25 * sit_e
					hips[i].rotation.x += 0.12 * sit_e
	# 4. ears by type
	_ears_after()
	# 5. the tail by type
	_tail_after()
	# 6. the ground: paws where today's dog's paws are in this pose
	_copy_to_bones()
	_ground(airborne)
	# the bounce goes on after the ground: a bouncier kind leaves the ground higher
	# in each stride's float (a calmer one less), its paws come down where they did
	model.position.y += bob_extra * (1.0 - _c("lie"))
	_copy_to_bones()

func _ears_after() -> void:
	var et := _ear_type()
	var k := float((K["gait"] as Dictionary)["ears"])
	for i in 2:
		var sx := -1.0 if i == 0 else 1.0
		var nm := "l" if i == 0 else "r"
		var t := et if et != "odd" else ("hang" if i == 0 else "prick")
		var st: Array = ear_s[i]
		var a1: Vector2 = st[0]
		var a2: Vector2 = st[2]
		match t:
			"prick", "bat":
				# upright and stiff: they turn back flat when worried, lean out a little, quiver
				_pose("ear_" + nm + "1", Vector3(clampf(a1.x * 0.6, -1.0, 0.3), 0, sx * (0.12 + (a1.y - EAR_OUT) * 0.12 * k)))
				_pose("ear_" + nm + "2", Vector3(a2.x * 0.15 * k, 0, sx * (a2.y - EAR_FOLD) * 0.06 * k))
			"fold":
				_pose("ear_" + nm + "1", Vector3(clampf(a1.x * 0.5, -0.9, 0.3), 0, sx * (0.1 + (a1.y - EAR_OUT) * 0.15 * k)))
				_pose("ear_" + nm + "2", Vector3(a2.x * 0.4 * k + maxf(0.0, -(a2.y - EAR_FOLD)) * 0.3, 0, 0.0))
			"rose":
				_pose("ear_" + nm + "1", Vector3(a1.x * 0.35 * k, 0, sx * (a1.y - EAR_OUT) * 0.25 * k))
				_pose("ear_" + nm + "2", Vector3(a2.x * 0.3 * k, 0, 0.0))
			"long", "hound":
				# heavy and long: they hang close to the head and swing
				_pose("ear_" + nm + "1", Vector3(a1.x * 0.8 * k, 0, sx * (0.1 + (a1.y - EAR_OUT) * 0.6 * k)))
				_pose("ear_" + nm + "2", Vector3(a2.x * 0.6 * k, 0, sx * (a2.y - EAR_FOLD) * 0.4 * k))
			_:
				if not is_equal_approx(k, 1.0):
					_pose("ear_" + nm + "1", Vector3(a1.x * k, 0, sx * (EAR_OUT + (a1.y - EAR_OUT) * k)))

func _tail_after() -> void:
	var t := String(K["tail"])
	match t:
		"curl", "curl_plume":
			# curled up and over the back
			# (a tight curl lies to one side of the rump, so it shows from behind)
			var c := 0.62 if t == "curl" else 0.5
			var side := 0.38 if t == "curl" else 0.18
			for i in range(1, 5):
				tail[i].basis = Basis(Vector3.UP, side) * Basis(Vector3.RIGHT, -c) * tail[i].basis
			tail[0].basis = Basis(Vector3.RIGHT, -0.5) * tail[0].basis
		"screw":
			# brief 133: up off the top of the rump (so it shows from behind), then hooked down and twisted
			# one way and the other: a corkscrew, seen from the side and from behind
			tail[0].basis = Basis(Vector3.RIGHT, -0.55) * tail[0].basis
			for i in range(1, 5):
				tail[i].basis = Basis(Vector3.FORWARD, 0.75 * (1.0 if i % 2 == 1 else -1.0)) * Basis(Vector3.RIGHT, 0.62) * tail[i].basis
		"sabre":
			for i in range(2, 5):
				tail[i].basis = Basis(Vector3.RIGHT, -0.12) * tail[i].basis
		"up", "pom":
			tail[0].basis = Basis(Vector3.RIGHT, -0.5) * tail[0].basis
			for i in range(1, 5):
				tail[i].basis = Basis(Vector3.RIGHT, 0.06) * tail[i].basis
		"whip":
			for i in range(1, 5):
				tail[i].basis = Basis(Vector3.RIGHT, 0.07) * tail[i].basis
		"none":
			for i in 5:
				tail[i].basis = Basis(Vector3.RIGHT, 0.3) * tail[i].basis

## Lowest point of the four paws for a skeleton (hip, knee, paw rest places), the
## current joint rotations and a root transform; pk: the paw's size.
func _paw_low(root: Transform3D, hipr: Array, knee: Vector3, pawr: Vector3, pk: float, s: float) -> float:
	var lo := INF
	for i in 4:
		var x := root * Transform3D(hips[i].basis, hipr[i]) * Transform3D(knees[i].basis, knee)
		var pb: Transform3D = _bone_local.get(B["paw%d" % i], Transform3D())
		x = x * Transform3D(pb.basis, pawr)
		for q in [Vector3(0, -0.064, -0.024), Vector3(0, -0.056, -0.082), Vector3(0, -0.05, 0.03)]:
			lo = minf(lo, (x * (q * pk * s)).y)
	return lo

func _ground(airborne: bool) -> void:
	var rb := model.basis
	var def_root := Transform3D(rb, _root_def)
	var target := _paw_low(def_root, HIP_DEF, KNEE_DEF, PAW_DEF, 1.0, 1.0) * sz
	var hipr := []
	for i in 4:
		hipr.append(_rest_pos[B["hip%d" % i]])
	var kr: Vector3 = _rest_pos[B["knee0"]]
	var pr: Vector3 = _rest_pos[B["paw0"]]
	var now := _paw_low(Transform3D(rb, model.position), hipr, kr, pr, float(G["pawk"]), sz)
	var dy := target - now
	# never a rump in the ground in a sit; the belly on the ground lying down
	var lie := _c("lie")
	var bot: float = float(G["bottom"]) * sz
	var rz := 0.22 * float(K["body"]) * sz
	var rump := (Transform3D(rb, model.position + Vector3(0, dy, 0)) * Vector3(0, bot + 0.01 * sz, rz)).y
	if rump < -0.005 * sz:
		dy += -0.005 * sz - rump
	if lie > 0.0:
		var belly := (Transform3D(rb, model.position) * Vector3(0, bot - float(G["hang"]) * sz * 0.8, -0.05 * sz)).y
		dy = lerpf(dy, -0.02 * sz - belly, _ss(0.3, 1.0, lie))
	model.position.y += dy
	ground_err = dy
	paw_min = now + dy

# ------------------------------------------------------------------ the player's reach
## In physics, before the brain: the mouth socket where today's dog's mouth would
## be in this pose (what reach is measured from). Before drawing: this kind's mouth.
var _reach_local := Vector3.ZERO
var _drawing := false
func _physics_process(_dt: float) -> void:
	if exact or not player or model == null:
		return
	var md := Transform3D(model.basis, _root_def) * Transform3D(head.basis, HEAD_DEF + _head_def) * MOUTH_AT
	var hk := model.transform * head.transform
	_reach_local = hk.affine_inverse() * md
	mouth.position = _reach_local

## The last thing before drawing (process priority 100): the socket goes to the kind's own mouth,
## so what she carries is SEEN in her mouth; straight after the frame is drawn it goes back to the
## reach point, so every input handler, physics step and script in between measures from there.
## Headless (the rule tests) nothing is drawn and it never moves.
func _process(dt: float) -> void:
	if not exact and player and mouth and _drawing:
		mouth.position = mouth_real
	super._process(dt)

func _enter_tree() -> void:
	if not exact and player and DisplayServer.get_name() != "headless" and not RenderingServer.frame_post_draw.is_connected(_after_draw):
		_drawing = true
		RenderingServer.frame_post_draw.connect(_after_draw)

func _exit_tree() -> void:
	if RenderingServer.frame_post_draw.is_connected(_after_draw):
		RenderingServer.frame_post_draw.disconnect(_after_draw)

func _after_draw() -> void:
	if mouth and is_instance_valid(mouth) and _reach_local != Vector3.ZERO:
		mouth.position = _reach_local

## Where reach is measured from now (tests): the mouth socket's place in the body's frame.
func reach_point() -> Vector3:
	return (model.transform * head.transform) * mouth.position
