extends "res://hero/hero_dog.gd"
## The generated dog as a BODY the dog brain (scripts/dog.gd) can wear: exactly the surface of the
## body contract (BISCUIT-COMMON.md, 07:15), driving the bones of hero_dog.gd.
## Put on from outside, with no edit to the dog:
##   dog.body.queue_free(); var b = preload("res://hero/hero_body.gd").new(); b.name = "Body"
##   dog.add_child(b); dog.body = b
## What this body shows: ear_l, ear_r, ear_alert (the pricked ear stands; otherwise its tip folds),
## tail_height, tail_wag, tail_rate, tail_spin, head_tilt, look, skid, scrabble, shake, lie.
## blink, eye_happy, eye_wide: two lids drawn in code over the painted eyes (hidden when open).
## What it ignores (no error): ear_flip, brow (the brows are painted), pant, scratch, jaw_open
## (the mouth was never cut: a carried thing hangs from a socket just in front of the shut muzzle).

var mouth: Node3D          # the socket a carried thing hangs from
var head: Node3D           # where a bark comes from, what the camera can frame
var heavy := 0.0
var head_extra := Vector3.ZERO
var jaw_open := 0.0        # part of the contract; nothing to open on this model, so unused
# The painted eyes, measured on the rigged dog by tools/hero/find_eyes.py (pupil centres, surface
# normals, and the coat colour in a ring round each eye), in the skeleton's frame at rest. THIS dog only.
# Round 2 (09:00): centred between the pupil and the painted whites (the first round sat on the pupil,
# about 1 cm toward the nose), a little smaller, a lighter coat sample (90th percentile of the ring).
const EYES := [
	{"c": Vector3(-0.0630, 0.6039, -0.3897), "n": Vector3(-0.535, 0.113, -0.837), "col": Color(0.788, 0.576, 0.353)},
	{"c": Vector3(-0.1285, 0.6036, -0.3497), "n": Vector3(-0.778, 0.233, -0.583), "col": Color(0.792, 0.58, 0.365)},
]
const EYE_R := 0.015
const LID_SHADER := """
shader_type spatial;
render_mode cull_back, specular_disabled;
uniform vec3 col : source_color;
uniform float upper = 0.0;
uniform float lower = 0.0;
varying vec3 lp;
void vertex() { lp = VERTEX; }
void fragment() {
	float top_line = 1.0 - 2.0 * upper;
	float bot_line = -1.0 + 2.0 * lower;
	bool in_up = lp.y > top_line;
	bool in_lo = lp.y < bot_line;
	if (!in_up && !in_lo) { discard; }
	float edge = in_up ? (lp.y - top_line) : (bot_line - lp.y);
	vec3 c = col;
	if (edge < 0.14) { c *= 0.3; }
	ALBEDO = c;
	ROUGHNESS = 0.9;
}
"""
var lids: Array = []          # [MeshInstance3D, ShaderMaterial] per eye
var lid_up := 0.0
var lid_lo := 0.0
var blink_t := 2.5            # the body's own idle blink, when the dog sends no "blink"
var blink_k := 0.0
var lids_on := false          # OFF: close up the first lids read as stickers (NOTES-hero.md, part 5)
var _prev_yaw := 0.0
var _have_yaw := false

## The mouth socket in the skeleton's frame at REST, measured from the mesh in _ready (the front of
## the shut muzzle, at the lip line). Fallback if the mesh cannot be read.
var mouth_rest := Vector3(0.0, 0.5, -0.46)

func _init() -> void:
	self_run = false

## Put this body on a dog (scripts/dog.gd) from outside, as the body contract says. The old body is
## renamed first so the new one can take the name "Body" while the old one waits to be freed.
static func wear(dog: Node) -> Node3D:
	var b: Node3D = load("res://hero/hero_body.gd").new()
	var old: Node = dog.get("body")
	if old:
		old.name = "OldBody"
		old.queue_free()
	b.name = "Body"
	dog.add_child(b)
	dog.set("body", b)
	return b

func _ready() -> void:
	super._ready()
	if not ready_ok:
		# keep the surface whole even without a model, so the dog brain never meets a null
		mouth = Node3D.new()
		mouth.name = "Mouth"
		mouth.position = Vector3(0, 0.5, -0.5)
		add_child(mouth)
		head = Node3D.new()
		head.name = "Head"
		head.position = Vector3(0, 0.56, -0.31)
		add_child(head)
		return
	_measure_mouth()
	var hi: int = bi["head"]
	var ba := BoneAttachment3D.new()
	ba.name = "HeadBone"
	skel.add_child(ba)
	ba.bone_name = "head"
	# the head bone's pose with the baked turn undone (step(0) already ran in super._ready)
	skel.force_update_all_bone_transforms()
	var pose: Transform3D = skel.get_bone_global_pose(hi)
	var rest: Transform3D = skel.get_bone_global_rest(hi)
	head = Node3D.new()
	head.name = "Head"
	ba.add_child(head)
	# the skull's centre a little above and behind the eyes, its axes the dog's when looking ahead
	var skull_rest := rest.origin + head_dir * 0.06 + UP * 0.03
	head.transform = Transform3D(pose.basis.orthonormalized().inverse(), rest.affine_inverse() * skull_rest)
	mouth = Node3D.new()
	mouth.name = "Mouth"
	ba.add_child(mouth)
	mouth.transform = Transform3D(pose.basis.orthonormalized().inverse(), rest.affine_inverse() * mouth_rest)
	_make_lids(ba, rest)

## A flattened dome over each painted eye, on the head bone; the shader shows only the part above the
## upper lid line (blink) and below the lower one (eye_happy). Hidden while both are open.
func _make_lids(ba: Node3D, rest: Transform3D) -> void:
	var sh := Shader.new()
	sh.code = LID_SHADER
	var sm := SphereMesh.new()
	sm.radius = 1.0
	sm.height = 2.0
	sm.radial_segments = 16
	sm.rings = 8
	for e in EYES:
		var n: Vector3 = (e["n"] as Vector3).normalized()
		var up := (UP - n * UP.dot(n)).normalized()
		var x := up.cross(n).normalized()
		var b := Basis(x, up, n).scaled(Vector3(EYE_R * 1.15, EYE_R * 1.05, EYE_R * 0.32))
		var xf := Transform3D(b, (e["c"] as Vector3) + n * 0.0015)
		var mi := MeshInstance3D.new()
		mi.mesh = sm
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var mat := ShaderMaterial.new()
		mat.shader = sh
		mat.set_shader_parameter("col", e["col"])
		mi.material_override = mat
		mi.transform = rest.affine_inverse() * xf
		mi.visible = false
		ba.add_child(mi)
		lids.append([mi, mat])

func _update_lids(dt: float) -> void:
	if lids.is_empty():
		return
	var up_t := 0.0
	if ch.has("blink"):
		up_t = clampf(_c("blink", 0.0), 0.0, 1.0)
	else:
		blink_t -= dt
		if blink_t <= 0.0:
			blink_k = 0.16
			blink_t = 2.5 + fmod(t * 7.31, 3.0)
		blink_k = maxf(0.0, blink_k - dt)
		up_t = sin(clampf(blink_k / 0.16, 0.0, 1.0) * PI)
	var happy := clampf(_c("eye_happy", 0.0), 0.0, 1.0)
	var wide := clampf(_c("eye_wide", 0.0), 0.0, 1.0)
	up_t = maxf(up_t, lie_w * lie_w)            # asleep when fully lying down
	up_t = maxf(up_t, happy * 0.3)              # a happy squeeze closes the top a little too
	up_t *= (1.0 - wide)                         # caught: lids fully back
	var lo_t := happy * 0.5 * (1.0 - wide)
	lid_up = move_toward(lid_up, up_t, dt * 14.0)
	lid_lo = move_toward(lid_lo, lo_t, dt * 8.0)
	var show := lids_on and (lid_up > 0.02 or lid_lo > 0.02)
	for l in lids:
		(l[0] as MeshInstance3D).visible = show
		if show:
			(l[1] as ShaderMaterial).set_shader_parameter("upper", lid_up)
			(l[1] as ShaderMaterial).set_shader_parameter("lower", lid_lo)

## The nose tip is the most forward point of the head; the mouth sits under it at the lip line,
## a finger's width in front of the muzzle, so a carried thing covers the shut mouth.
func _measure_mouth() -> void:
	var am := mesh.mesh as ArrayMesh
	if am == null:
		return
	var tip := Vector3.ZERO
	var best := -1e9
	var xf: Transform3D = skel.global_transform.affine_inverse() * mesh.global_transform if mesh.is_inside_tree() else mesh.transform
	for si in am.get_surface_count():
		var verts: PackedVector3Array = am.surface_get_arrays(si)[Mesh.ARRAY_VERTEX]
		for v in verts:
			var p: Vector3 = xf * v
			if p.y < 0.42:
				continue
			var f := p.dot(head_dir)
			if f > best:
				best = f
				tip = p
	if best > -1e8:
		mouth_rest = tip - UP * 0.055 + head_dir * 0.01

func set_gait(g: String) -> void:
	gait = g

## speed: real ground speed m/s. pleased: 0..1. sitting, airborne, guilty.
func animate(dt: float, spd: float, pls: float, sitting: bool, airborne: bool, guilty: bool) -> void:
	speed = spd
	pleased = pls
	want_sit = sitting
	guilty_w = move_toward(guilty_w, 1.0 if guilty else 0.0, dt * 5.0)
	air_w = move_toward(air_w, 1.0 if airborne else 0.0, dt * 6.0)
	heavy_w = move_toward(heavy_w, clampf(heavy, 0.0, 1.0), dt * 4.0)
	extra = head_extra
	# lean and look into a turn, from how fast the body is actually turning
	var y := global_rotation.y
	var rate := 0.0
	if _have_yaw and dt > 0.0:
		rate = wrapf(y - _prev_yaw, -PI, PI) / dt
	_prev_yaw = y
	_have_yaw = true
	var moving := clampf(spd / 2.0, 0.0, 1.0)
	lean = lerpf(lean, clampf(rate * 0.06, -0.22, 0.22) * moving, minf(1.0, dt * 6.0))
	if not frozen:
		step(dt)
		_update_lids(dt)

func do_bark() -> void:
	bark_t = 0.35
	kick_ears(Vector2(-3.0, 4.0))

func land(strength: float) -> void:
	squash = clampf(strength, 0.0, 1.0)
	kick_ears(Vector2(0.0, 6.0 * squash))

## Called every frame before animate(). Any key may be missing; unknown keys are ignored.
func set_channels(c: Dictionary) -> void:
	ch = c
