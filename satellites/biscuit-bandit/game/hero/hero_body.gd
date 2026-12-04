extends "res://hero/hero_dog.gd"
## The generated dog as a BODY the dog brain (scripts/dog.gd) can wear: exactly the surface of the
## body contract (BISCUIT-COMMON.md, 07:15), driving the bones of hero_dog.gd.
## Put on from outside, with no edit to the dog:
##   dog.body.queue_free(); var b = preload("res://hero/hero_body.gd").new(); b.name = "Body"
##   dog.add_child(b); dog.body = b
## What this body shows: ear_l, ear_r, ear_alert (the pricked ear stands; otherwise its tip folds),
## tail_height, tail_wag, tail_rate, tail_spin, head_tilt, look, skid, scrabble, shake, lie.
## What it ignores (no error): ear_flip, blink, eye_wide, eye_happy, brow, pant, scratch, jaw_open
## (the mouth was never cut: a carried thing hangs from a socket just in front of the shut muzzle).

var mouth: Node3D          # the socket a carried thing hangs from
var head: Node3D           # where a bark comes from, what the camera can frame
var heavy := 0.0
var head_extra := Vector3.ZERO
var jaw_open := 0.0        # part of the contract; nothing to open on this model, so unused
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

func do_bark() -> void:
	bark_t = 0.35
	kick_ears(Vector2(-3.0, 4.0))

func land(strength: float) -> void:
	squash = clampf(strength, 0.0, 1.0)
	kick_ears(Vector2(0.0, 6.0 * squash))

## Called every frame before animate(). Any key may be missing; unknown keys are ignored.
func set_channels(c: Dictionary) -> void:
	ch = c
