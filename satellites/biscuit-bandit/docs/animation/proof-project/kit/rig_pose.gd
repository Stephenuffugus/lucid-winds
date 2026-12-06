extends RefCounted
## rig_pose.gd: the procedural pose buffer every life layer writes into.
##
## Each frame: reset() copies the rest pose (or an AnimationPlayer pose, see
## reset_from_skeleton), the layers bend bones with the helpers below, and
## apply() pushes the result to the Skeleton3D with set_bone_pose_*.
## Global (skeleton-space) poses are computed lazily and cached, so a layer
## always sees the bones as the layers before it left them.
##
## Why not SkeletonModifier3D: its virtual changed between 4.4
## (_process_modification()) and 4.6+ (_process_modification_with_delta),
## so a modifier written for one warns or misses on the other. A plain buffer
## works the same on every Godot 4.x, and on any skeleton (a code-built one or
## a Meshy auto-rig): the layers only use bone positions, never bone axes.
##
## API
##   var pose := RigPose.new(skeleton)
##   pose.begin_frame()                 # reset to rest + cache the skeleton's world transform
##   pose.find("head") -> int
##   pose.global_pose(b) / pose.world_pose(b) / pose.world_origin(b)
##   pose.rotate_local(b, q)            # in the bone's own frame
##   pose.rotate_global(b, q)           # q in skeleton space, about the bone's origin
##   pose.rotate_world(b, q)            # q in world space
##   pose.set_global_basis(b, basis)    # absolute orientation in skeleton space
##   pose.translate_global(b, v)        # move a bone (and its children) in skeleton space
##   pose.set_scale(b, Vector3)         # local scale (use on leaf bones: lids, ribs)
##   pose.two_bone_ik(upper, lower, end, target_skel, pole_skel, soft)
##   pose.to_skel(world_point) / pose.to_world(skel_point) / pose.dir_to_skel(world_dir)
##   pose.apply()

var skeleton: Skeleton3D
var count := 0
var parent := PackedInt32Array()
var rest: Array[Transform3D] = []
var local: Array[Transform3D] = []
var xform := Transform3D.IDENTITY
var xform_inv := Transform3D.IDENTITY
var enabled := true

var _global: Array[Transform3D] = []
var _dirty: Array[bool] = []
var _desc: Array[PackedInt32Array] = []
var _scale: Array[Vector3] = []


func _init(skel: Skeleton3D) -> void:
	skeleton = skel
	count = skel.get_bone_count()
	for i in count:
		parent.append(skel.get_bone_parent(i))
		rest.append(skel.get_bone_rest(i))
		local.append(skel.get_bone_rest(i))
		_global.append(Transform3D.IDENTITY)
		_dirty.append(true)
		_scale.append(Vector3.ONE)
		_desc.append(PackedInt32Array())
	# Each bone's list of itself and all its descendants.
	for i in count:
		var b := i
		while b >= 0:
			_desc[b].append(i)
			b = parent[b]


func find(bone_name: String) -> int:
	return skeleton.find_bone(bone_name)


## Start a frame: rest pose, fresh world transform of the skeleton.
func begin_frame() -> void:
	xform = skeleton.global_transform
	xform_inv = xform.affine_inverse()
	for i in count:
		local[i] = rest[i]
		_scale[i] = Vector3.ONE
		_dirty[i] = true


## Start a frame from whatever the skeleton holds now (an AnimationPlayer
## clip, say), so the procedural layers add on top of authored animation.
func reset_from_skeleton() -> void:
	xform = skeleton.global_transform
	xform_inv = xform.affine_inverse()
	for i in count:
		var q := skeleton.get_bone_pose_rotation(i)
		local[i] = Transform3D(Basis(q), skeleton.get_bone_pose_position(i))
		_scale[i] = skeleton.get_bone_pose_scale(i)
		_dirty[i] = true


func global_pose(b: int) -> Transform3D:
	if _dirty[b]:
		var p := parent[b]
		var t := local[b]
		if _scale[b] != Vector3.ONE:
			t = Transform3D(t.basis * Basis.from_scale(_scale[b]), t.origin)
		if p >= 0:
			_global[b] = global_pose(p) * t
		else:
			_global[b] = t
		_dirty[b] = false
	return _global[b]


func world_pose(b: int) -> Transform3D:
	return xform * global_pose(b)


func world_origin(b: int) -> Vector3:
	return xform * global_pose(b).origin


func to_skel(world_point: Vector3) -> Vector3:
	return xform_inv * world_point


func to_world(skel_point: Vector3) -> Vector3:
	return xform * skel_point


func dir_to_skel(world_dir: Vector3) -> Vector3:
	return (xform_inv.basis * world_dir)


func _touch(b: int) -> void:
	for d in _desc[b]:
		_dirty[d] = true


func _parent_basis(b: int) -> Basis:
	var p := parent[b]
	if p < 0:
		return Basis.IDENTITY
	return global_pose(p).basis


func rotate_local(b: int, q: Quaternion) -> void:
	if b < 0:
		return
	var t := local[b]
	t.basis = t.basis * Basis(q)
	local[b] = t
	_touch(b)


## Rotates bone b about its own origin by q, given in skeleton space.
func rotate_global(b: int, q: Quaternion) -> void:
	if b < 0:
		return
	var g := global_pose(b).basis
	set_global_basis(b, Basis(q) * g)


## Rotates bone b about its own origin by q, given in world space.
func rotate_world(b: int, q: Quaternion) -> void:
	if b < 0:
		return
	var sb := xform.basis.orthonormalized()
	var qs := sb.get_rotation_quaternion().inverse() * q * sb.get_rotation_quaternion()
	rotate_global(b, qs)


## Sets bone b's orientation (and scale it carries) in skeleton space.
func set_global_basis(b: int, basis: Basis) -> void:
	if b < 0:
		return
	var pb := _parent_basis(b)
	var lb := pb.inverse() * basis
	# Keep the bone's own local scale out of the rotation part.
	var t := local[b]
	t.basis = Basis(lb.get_rotation_quaternion())
	local[b] = t
	_touch(b)


## Moves bone b by v (skeleton space); its children follow.
func translate_global(b: int, v: Vector3) -> void:
	if b < 0:
		return
	var pb := _parent_basis(b)
	var t := local[b]
	t.origin += pb.inverse() * v
	local[b] = t
	_touch(b)


func set_scale(b: int, s: Vector3) -> void:
	if b < 0:
		return
	_scale[b] = s
	_touch(b)


## Bone b's rest position in skeleton space.
func rest_global_origin(b: int) -> Vector3:
	var t := rest[b]
	var p := parent[b]
	while p >= 0:
		t = rest[p] * t
		p = parent[p]
	return t.origin


## The rest offset from bone b to its first child (bone direction), local.
func child_offset(b: int) -> Vector3:
	for i in count:
		if parent[i] == b:
			return rest[i].origin
	return Vector3(0, 0.05, 0)


## Analytic two-bone IK. Bends upper and lower so the origin of end reaches
## target (skeleton space); the middle joint bends toward pole (a skeleton-
## space direction). soft (metres) eases the last bit of reach so a nearly
## straight leg never snaps. Returns how far the target was out of reach.
func two_bone_ik(upper: int, lower: int, end: int, target: Vector3, pole: Vector3, soft := 0.015) -> float:
	var a_pos := global_pose(upper).origin
	var b_pos := global_pose(lower).origin
	var c_pos := global_pose(end).origin
	var la := a_pos.distance_to(b_pos)
	var lb := b_pos.distance_to(c_pos)
	var to_t := target - a_pos
	var d := to_t.length()
	if d < 0.0001:
		return 0.0
	var u := to_t / d
	var dmax := la + lb
	var miss := maxf(0.0, d - dmax)
	var dsoft := dmax - soft
	if d > dsoft and soft > 0.0:
		d = dsoft + soft * (1.0 - exp(-(d - dsoft) / soft))
	d = clampf(d, absf(la - lb) + 0.0005, dmax - 0.0005)
	var cos_a := clampf((la * la + d * d - lb * lb) / (2.0 * la * d), -1.0, 1.0)
	var sin_a := sqrt(1.0 - cos_a * cos_a)
	var v := pole - u * u.dot(pole)
	if v.length_squared() < 0.000001:
		v = (b_pos - a_pos) - u * u.dot(b_pos - a_pos)
	v = v.normalized()
	var knee := a_pos + la * (u * cos_a + v * sin_a)
	var from_a := (b_pos - a_pos).normalized()
	var to_a := (knee - a_pos).normalized()
	if from_a.dot(to_a) > -0.9999:
		rotate_global(upper, Quaternion(from_a, to_a))
	var b2 := global_pose(lower).origin
	var c2 := global_pose(end).origin
	var reach := a_pos + u * d
	var from_b := (c2 - b2).normalized()
	var to_b := (reach - b2).normalized()
	if from_b.dot(to_b) > -0.9999:
		rotate_global(lower, Quaternion(from_b, to_b))
	return miss


## Pushes the pose to the skeleton.
func apply() -> void:
	if not enabled:
		return
	for i in count:
		var t := local[i]
		skeleton.set_bone_pose_position(i, t.origin)
		skeleton.set_bone_pose_rotation(i, t.basis.get_rotation_quaternion())
		skeleton.set_bone_pose_scale(i, _scale[i])
