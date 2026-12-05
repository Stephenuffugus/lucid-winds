class_name BBFriend
extends Node3D
## Biscuit Bandit, step 11: the shared base of the animal friends.
##
## A friend's body is built in code from its PARTS table (one row per
## primitive) and merged into ONE ArrayMesh with one surface per material slot,
## so a friend costs at most 2 draw calls. Idle life (breathing, head tilt,
## blinks, one move of its own) uses blend shapes on that one mesh, so it never
## adds a draw call either.
##
## Axes: -Z is the animal's front (Godot's forward, so look_at works), +Y is
## up, the feet stand on y = 0 of this node.
##
## Contracts (step11-design.md): kind(), can_help_at(), help(), friend_step(),
## hello_kind(), on_day_part(), save_state(), load_state(). Every call into
## another lane is guarded with has_method / has_signal.
##
## Subclasses override the small virtual functions marked "VIRTUAL" below and
## never override _process (they get _tick(delta) instead).

signal step_changed(friend_kind: String, step: int)
signal gift_left(friend_kind: String, what: String, at: Vector3)
signal help_done(friend_kind: String, target: Node)
signal arrived

const STEP_BEST := 3
const DAY_PARTS := ["morning", "midday", "evening", "night"]

# Motion feel, shared by every friend.
const HOP_LENGTH := 0.32
const HOP_SECONDS := 0.2
const HOP_HEIGHT := 0.07
const MODE_SPEED := {"fly": 4.5, "walk": 0.9, "swim": 1.2, "burrow": 1.4, "slide": 3.2}

# Idle life.
const BREATH_SECONDS := 3.2
const BLINK_SECONDS := 0.14

# Small things a friend leaves in the world. One draw each, about 16 to 60 tris.
# Same row format as PARTS; "daisies" is built at run time (see _keepsake_parts).
const KEEPSAKE_LOOKS := {
	"feather": {"color": Color(0.08, 0.08, 0.10), "rough": 0.5, "metal": 0.0, "parts": [
		{"shape": "sphere", "size": Vector3(0.028, 0.006, 0.17), "pos": Vector3(0.0, 0.005, 0.0), "rot": Vector3(0, 30, 0), "seg": Vector2i(6, 2)},
	]},
	"shiny": {"color": Color(0.95, 0.78, 0.35), "rough": 0.22, "metal": 1.0, "parts": [
		{"shape": "cylinder", "size": Vector3(0.05, 0.008, 0.05), "pos": Vector3(0.0, 0.004, 0.0), "rot": Vector3.ZERO, "seg": Vector2i(10, 0)},
	]},
	"bottle_top": {"color": Color(0.78, 0.80, 0.84), "rough": 0.3, "metal": 1.0, "parts": [
		{"shape": "cylinder", "size": Vector3(0.032, 0.008, 0.032), "pos": Vector3.ZERO, "rot": Vector3.ZERO, "seg": Vector2i(8, 0)},
	]},
	"stone": {"color": Color(0.55, 0.56, 0.58), "rough": 0.35, "metal": 0.0, "parts": [
		{"shape": "sphere", "size": Vector3(0.09, 0.04, 0.07), "pos": Vector3(0.0, 0.02, 0.0), "rot": Vector3(0, 20, 0), "seg": Vector2i(6, 2)},
	]},
	"hill": {"color": Color(0.33, 0.23, 0.15), "rough": 1.0, "metal": 0.0, "parts": [
		{"shape": "sphere", "size": Vector3(0.42, 0.22, 0.42), "pos": Vector3(0.0, 0.0, 0.0), "rot": Vector3.ZERO, "seg": Vector2i(8, 3)},
	]},
	"daisies": {"color": Color(0.97, 0.97, 0.94), "rough": 0.9, "metal": 0.0, "parts": []},
}

## Where the friend helps from step >= this (0 stranger .. 3 best friend).
@export var help_from_step := 1
## Uniform size of the whole animal (1.0 = the size in its PARTS table).
@export var body_scale := 1.0
## The life layer (game/friends/life/friend_life.gd: springs, squash and stretch,
## look-at, breathing, blinks). Off = the step 11 idle only.
@export var life_enabled := true

const LIFE_SCRIPT := "res://game/friends/life/friend_life.gd"

var _step := 0
var _part := "evening"
var _busy := false
var _hidden := false
var _home := Vector3.ZERO
var _visual: Node3D
var _mesh_instance: MeshInstance3D
var _materials: Array[StandardMaterial3D] = []
var _shape_index := {}
var _prim_cache := {}
var _keepsakes: Array[Dictionary] = []
var _keepsake_nodes: Array[Node3D] = []
var _dog_ref: Node3D
var _sfx_ref: Node
var _life: Node

# Idle life state. Subclasses may switch idle_tilt / idle_blink off (asleep).
var idle_tilt := true
var idle_blink := true
var _t := 0.0
var _tilt := 0.0
var _tilt_goal := 0.0
var _tilt_clock := 1.0
var _blink_clock := 2.0
var _blink_t := -1.0

# Motion state (see move_to).
var _move_mode := ""
var _move_goal := Vector3.ZERO
var _leg_from := Vector3.ZERO
var _leg_to := Vector3.ZERO
var _leg_t := 0.0
var _leg_dur := 0.1
var _leg_arc := 0.0
var _routine_id := 0


# ---------------------------------------------------------------- VIRTUAL ---

## VIRTUAL: "crow", "mole" or "otter".
func kind() -> String:
	return "friend"

## VIRTUAL: the PARTS table (each subclass returns its own const PARTS).
func _parts() -> Array:
	return []

## VIRTUAL: material slots, [{"color", "rough", "spec", "sheen"}, ...]. 2 at most.
func _slots() -> Array:
	return [{"color": Color.WHITE}]

## VIRTUAL: {"sphere": Vector2i(radial_segments, rings), ...}.
func _detail() -> Dictionary:
	return {}

## VIRTUAL: blend shapes, {"tilt": {"groups": [...], "pivot", "rot", "scale"}, ...}.
func _rig() -> Dictionary:
	return {}

## VIRTUAL: {"caw": "crow_caw", ...}, the names sfx.gd plays.
func _sound_names() -> Dictionary:
	return {}

## VIRTUAL: {"morning": "washing_line", ...}; "" means not seen in that part.
func _day_spots() -> Dictionary:
	return {}

## VIRTUAL: the help_kind() values this friend answers ("fetch", "tunnel"...).
func _help_kinds() -> PackedStringArray:
	return PackedStringArray()

## VIRTUAL: how far from the Bark a helpable thing may be.
func _help_reach() -> float:
	return 10.0

## VIRTUAL: can it help right now (time of day, place, mood)?
func _awake_here() -> bool:
	return not _hidden

## VIRTUAL: extra test per target (the mole only tunnels near its green).
func _can_reach_target(_target: Node3D) -> bool:
	return true

## VIRTUAL: one-time setup after the body is built.
func _friend_ready() -> void:
	pass

## VIRTUAL: the friend's brain, called every frame after motion and idle life.
func _tick(_delta: float) -> void:
	pass

## VIRTUAL: the help itself; a coroutine. on_helped() is called after it.
func _do_help(_target: Node3D) -> void:
	await get_tree().process_frame

## VIRTUAL: after the help, by default go back to the day-part spot.
func _after_help(_target: Node3D) -> void:
	go_to_part_spot(1.0, "walk")

## VIRTUAL: the part of day changed.
func _on_part_changed(_was: String, fade_seconds: float) -> void:
	go_to_part_spot(fade_seconds, "walk")

## VIRTUAL: a step was just won.
func _on_step(_step_now: int) -> void:
	pass

## VIRTUAL: hook the dog's own signals (jumped, dug...) once it exists.
func _hook_dog(_dog: Node3D) -> void:
	pass

## VIRTUAL: extra fields for save_state / load_state.
func _save_extra(_d: Dictionary) -> void:
	pass

func _load_extra(_d: Dictionary) -> void:
	pass


# -------------------------------------------------------------- CONTRACTS ---

## Step 10 contract: what the paw button does near this friend.
## "play" (tug back), "ask" (lie down, nose to nose), "greet" otherwise.
func hello_kind() -> String:
	return "greet"

## Called by DOG when she uses the paw button next to this friend (guarded).
func on_hello(_dog: Node) -> void:
	pass

## Called by the director for every Bark, before it picks a helper.
func heard_bark(_p: Vector3) -> void:
	pass

func friend_step() -> int:
	return _step

func is_busy() -> bool:
	return _busy

func day_part() -> String:
	return _part

## True when this friend would come to a Bark at p right now.
func can_help_at(p: Vector3) -> bool:
	if _busy or _step < help_from_step or not _awake_here():
		return false
	return best_target_for(p) != null

## The nearest helpable thing of a kind this friend does, within reach of p.
func best_target_for(p: Vector3) -> Node3D:
	var best: Node3D = null
	var best_d := INF
	var kinds := _help_kinds()
	var reach := _help_reach()
	for n in get_tree().get_nodes_in_group("helpable"):
		var h := n as Node3D
		if h == null or not h.has_method("help_kind"):
			continue
		var k: String = str(h.call("help_kind"))
		if not kinds.has(k):
			continue
		if h.has_method("is_helped") and bool(h.call("is_helped")):
			continue
		if not _can_reach_target(h):
			continue
		var d := h.global_position.distance_to(p)
		if d <= reach and d < best_d:
			best = h
			best_d = d
	return best

## Do the help, then tell the target (on_helped) and the director (help_done).
func help(target: Node) -> void:
	var t := target as Node3D
	if _busy or t == null:
		return
	_busy = true
	await _do_help(t)
	_busy = false
	if is_instance_valid(t):
		if t.has_method("on_helped"):
			t.call("on_helped", self)
		help_done.emit(kind(), t)
		_after_help(t)

func on_day_part(part: String, fade_seconds: float) -> void:
	if not DAY_PARTS.has(part):
		return
	var was := _part
	_part = part
	_on_part_changed(was, fade_seconds)

## The key the step 10 saver may use for this friend's entry.
func save_key() -> String:
	return "friend_" + kind()

func save_state() -> Dictionary:
	var d := {"kind": kind(), "step": _step, "keepsakes": _keepsakes.duplicate(true)}
	_save_extra(d)
	return d

func load_state(d: Dictionary) -> void:
	_step = clampi(int(d.get("step", 0)), 0, STEP_BEST)
	_keepsakes.clear()
	var list: Array = d.get("keepsakes", [])
	for k in list:
		if k is Dictionary:
			_keepsakes.append(k)
	_load_extra(d)
	# The spots may not exist yet while the save loads, so respawn next frame.
	call_deferred("_respawn_keepsakes")
	step_changed.emit(kind(), _step)

## Rim light on this friend's materials (WORLD's grade calls it, e.g. at night).
## 0 turns it off, except a material's own built-in sheen (velvet, wet fur).
func set_rim(strength: float) -> void:
	var slots := _slots()
	for i in _materials.size():
		var sheen := 0.0
		if i < slots.size():
			var sd: Dictionary = slots[i]
			sheen = float(sd.get("sheen", 0.0))
		var r := clampf(maxf(strength, sheen), 0.0, 1.0)
		_materials[i].rim_enabled = r > 0.001
		_materials[i].rim = r
		_materials[i].rim_tint = 0.5


# ------------------------------------------------------------------ SETUP ---

func _ready() -> void:
	add_to_group("friend")
	add_to_group("day_listener")
	add_to_group("remembers")
	_home = global_position
	_build_body()
	_tilt_clock = randf_range(0.5, 2.0)
	_blink_clock = randf_range(1.0, 4.0)
	_friend_ready()
	if life_enabled and ResourceLoader.exists(LIFE_SCRIPT):
		var life_script: GDScript = load(LIFE_SCRIPT)
		_life = life_script.new()
		_life.name = "Life"
		add_child(_life)

func _process(delta: float) -> void:
	_t += delta
	_process_motion(delta)
	_idle_life(delta)
	_tick(delta)


# ------------------------------------------------------- BODY OF SHAPES ---

func _build_body() -> void:
	_visual = Node3D.new()
	_visual.name = "Visual"
	add_child(_visual)
	_mesh_instance = MeshInstance3D.new()
	_mesh_instance.name = "Body"
	_visual.add_child(_mesh_instance)

	var mesh := ArrayMesh.new()
	# Morph targets are stored as absolute positions, so NORMALIZED mode: Godot
	# then draws base * (1 - sum of weights) + sum(weight * shape), which is
	# base + each shape's offset, so tilt, blink and flap add up correctly.
	mesh.blend_shape_mode = Mesh.BLEND_SHAPE_MODE_NORMALIZED
	var rig := _rig()
	var names: Array = rig.keys()
	# Blend shape names must exist before the first surface is added.
	for n in names:
		mesh.add_blend_shape(StringName(str(n)))
	var slots := _slots()
	var parts := _parts()
	var detail := _detail()
	for slot in slots.size():
		var base := _bake(parts, slots, slot, detail, {})
		var base_verts: PackedVector3Array = base[Mesh.ARRAY_VERTEX]
		if base_verts.is_empty():
			push_warning("%s: material slot %d has no parts" % [kind(), slot])
			continue
		# One morph target per blend shape: the same parts, with the shape's
		# extra transform applied to the parts in its groups.
		var blends: Array[Array] = []
		for n in names:
			var moved := _bake(parts, slots, slot, detail, rig[n])
			var b: Array = []
			b.resize(Mesh.ARRAY_MAX)
			b[Mesh.ARRAY_VERTEX] = moved[Mesh.ARRAY_VERTEX]
			b[Mesh.ARRAY_NORMAL] = moved[Mesh.ARRAY_NORMAL]
			blends.append(b)
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, base, blends)
		var mat := _make_material(slots[slot])
		_materials.append(mat)
		mesh.surface_set_material(mesh.get_surface_count() - 1, mat)
	_mesh_instance.mesh = mesh
	for i in names.size():
		_shape_index[str(names[i])] = i
	_visual.scale = Vector3.ONE * body_scale

## Merges every part of one material slot into arrays for add_surface_from_arrays.
## Done by hand rather than with SurfaceTool.append_from: append_from carries
## normals through the plain basis, which bends them under non-uniform scale
## (a squashed sphere would shade wrongly). Here normals use the inverse
## transpose, so a 3-axis ellipsoid shades true.
func _bake(parts: Array, slots: Array, slot: int, detail: Dictionary, shape: Dictionary) -> Array:
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	var slot_color := Color.WHITE
	if slot < slots.size():
		var sd: Dictionary = slots[slot]
		slot_color = sd.get("color", Color.WHITE)
	for p in parts:
		var part: Dictionary = p
		if int(part.get("mat", 0)) != slot:
			continue
		var xf := part_transform(part)
		if not shape.is_empty() and _in_shape(part, shape):
			xf = _shape_transform(part, shape) * xf
		var prim := _prim_arrays(part, detail)
		var pv: PackedVector3Array = prim[Mesh.ARRAY_VERTEX]
		var pn: PackedVector3Array = prim[Mesh.ARRAY_NORMAL]
		var pidx: PackedInt32Array = prim[Mesh.ARRAY_INDEX]
		var nbasis := xf.basis.inverse().transposed()
		var col: Color = part.get("col", slot_color)
		var first := verts.size()
		for i in pv.size():
			verts.append(xf * pv[i])
			norms.append((nbasis * pn[i]).normalized())
			cols.append(col)
		for i in pidx.size():
			idx.append(first + pidx[i])
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_COLOR] = cols
	arrays[Mesh.ARRAY_INDEX] = idx
	return arrays

## A part's place: scale to its size, rotate (degrees, Godot's YXZ order), move.
## Static so tools and tests can share it.
static func part_transform(part: Dictionary) -> Transform3D:
	var shape: String = part.get("shape", "sphere")
	var size: Vector3 = part.get("size", Vector3.ONE)
	var rot: Vector3 = part.get("rot", Vector3.ZERO)
	var pos: Vector3 = part.get("pos", Vector3.ZERO)
	var scl := size
	if shape == "capsule":
		# The capsule is built with its true length (round ends stay round);
		# only its width and depth are scaled.
		scl = Vector3(size.x, size.x, size.z)
	var b := Basis.from_euler(_rad3(rot)) * Basis.from_scale(scl)
	return Transform3D(b, pos)

static func _rad3(deg: Vector3) -> Vector3:
	return Vector3(deg_to_rad(deg.x), deg_to_rad(deg.y), deg_to_rad(deg.z))

func _in_shape(part: Dictionary, shape: Dictionary) -> bool:
	var rig_name: String = part.get("rig", "")
	if rig_name == "":
		return false
	var groups: Array = shape.get("groups", [])
	return groups.has(rig_name)

## The extra transform a blend shape gives one part: about a pivot, rotate,
## scale, then move. "mirror" flips it for parts on the left (x < 0), so one
## row moves both wings. "self_pivot" turns each part about its own centre.
func _shape_transform(part: Dictionary, shape: Dictionary) -> Transform3D:
	var pos: Vector3 = part.get("pos", Vector3.ZERO)
	var pivot: Vector3 = shape.get("pivot", Vector3.ZERO)
	var rot: Vector3 = shape.get("rot", Vector3.ZERO)
	var scl: Vector3 = shape.get("scale", Vector3.ONE)
	var move: Vector3 = shape.get("move", Vector3.ZERO)
	if bool(shape.get("self_pivot", false)):
		pivot = pos
	if bool(shape.get("mirror", false)) and pos.x < 0.0:
		pivot.x = -pivot.x
		move.x = -move.x
		rot.y = -rot.y
		rot.z = -rot.z
	var m := Transform3D(Basis.from_euler(_rad3(rot)) * Basis.from_scale(scl), Vector3.ZERO)
	return Transform3D(Basis.IDENTITY, pivot + move) * m * Transform3D(Basis.IDENTITY, -pivot)

## Arrays of one unit primitive (cached by its settings).
func _prim_arrays(part: Dictionary, detail: Dictionary) -> Array:
	var shape: String = part.get("shape", "sphere")
	var size: Vector3 = part.get("size", Vector3.ONE)
	var seg: Vector2i = part.get("seg", detail.get(shape, Vector2i(8, 4)))
	var top := float(part.get("top", 1.0))
	var bottom := float(part.get("bottom", 1.0))
	var length := 1.0
	if shape == "capsule":
		length = maxf(size.y / maxf(size.x, 0.001), 1.0)
	var key := "%s|%d|%d|%.3f|%.3f|%.3f" % [shape, seg.x, seg.y, top, bottom, length]
	if _prim_cache.has(key):
		return _prim_cache[key]
	var prim := _make_primitive(shape, seg, top, bottom, length)
	var arrays := prim.get_mesh_arrays()
	_prim_cache[key] = arrays
	return arrays

## Unit primitives (1 m across), so a part's size is its scale.
## Godot's minimums: sphere radial_segments >= 4, rings >= 1;
## capsule and cylinder radial_segments >= 4, rings >= 0.
static func _make_primitive(shape: String, seg: Vector2i, top: float, bottom: float, length: float) -> PrimitiveMesh:
	match shape:
		"sphere":
			var s := SphereMesh.new()
			s.radius = 0.5
			s.height = 1.0
			s.radial_segments = maxi(seg.x, 4)
			s.rings = maxi(seg.y, 1)
			return s
		"capsule":
			var c := CapsuleMesh.new()
			c.radius = 0.5
			c.height = length
			c.radial_segments = maxi(seg.x, 4)
			c.rings = maxi(seg.y, 0)
			return c
		"cylinder":
			var y := CylinderMesh.new()
			y.top_radius = 0.5 * top
			y.bottom_radius = 0.5 * bottom
			y.height = 1.0
			y.radial_segments = maxi(seg.x, 4)
			y.rings = maxi(seg.y, 0)
			return y
		"prism":
			var p := PrismMesh.new()
			p.size = Vector3.ONE
			return p
	var b := BoxMesh.new()
	b.size = Vector3.ONE
	return b

func _make_material(slot: Dictionary) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	# Colours come in as vertex colours (eyes, noses), tinted by nothing.
	m.vertex_color_use_as_albedo = true
	m.vertex_color_is_srgb = true
	m.albedo_color = Color.WHITE
	m.roughness = float(slot.get("rough", 0.8))
	m.metallic = float(slot.get("metal", 0.0))
	m.metallic_specular = float(slot.get("spec", 0.5))
	var sheen := float(slot.get("sheen", 0.0))
	m.rim_enabled = sheen > 0.0
	m.rim = sheen
	m.rim_tint = 0.5
	return m

## Sets a blend shape by name (0..1). Unknown names are ignored, so the base
## can drive "blink" on a mole that has no eyes.
func set_shape(shape_name: String, weight: float) -> void:
	if _mesh_instance == null or not _shape_index.has(shape_name):
		return
	_mesh_instance.set_blend_shape_value(int(_shape_index[shape_name]), clampf(weight, 0.0, 1.0))

func has_shape(shape_name: String) -> bool:
	return _shape_index.has(shape_name)


# -------------------------------------------------------------- IDLE LIFE ---

func _idle_life(delta: float) -> void:
	# Breathing: a small swell, mostly upward, so it is never frozen.
	# (With the life layer on, it owns the Visual's transform instead.)
	if _life == null:
		var b := 0.5 + 0.5 * sin(_t * TAU / BREATH_SECONDS)
		_visual.scale = body_scale * Vector3(1.0 + 0.012 * b, 1.0 + 0.03 * b, 1.0 + 0.012 * b)

	# Head tilt: a new goal every 2 to 4 seconds, eased, with a tiny drift.
	if idle_tilt:
		_tilt_clock -= delta
		if _tilt_clock <= 0.0:
			_tilt_clock = randf_range(2.0, 4.0)
			_tilt_goal = randf_range(0.4, 1.0) if randf() < 0.7 else 0.0
	_tilt = lerpf(_tilt, _tilt_goal, 1.0 - exp(-5.0 * delta))
	set_shape("tilt", _tilt + 0.05 * sin(_t * 1.7))

	# Blink: a quick close every 2.5 to 6 seconds, now and then a double.
	if idle_blink:
		_blink_clock -= delta
		if _blink_clock <= 0.0:
			_blink_t = 0.0
			_blink_clock = 0.25 if randf() < 0.2 else randf_range(2.5, 6.0)
		if _blink_t >= 0.0:
			_blink_t += delta
			var k := _blink_t / BLINK_SECONDS
			set_shape("blink", sin(clampf(k, 0.0, 1.0) * PI))
			if k >= 1.0:
				_blink_t = -1.0

## Turn the head toward a world point now (a nudge on top of the idle tilt).
func look_tilt(amount: float) -> void:
	_tilt_goal = clampf(amount, 0.0, 1.0)
	_tilt_clock = randf_range(2.0, 4.0)


# ----------------------------------------------------------------- MOTION ---

## Starts a move to goal. mode: hop | fly | walk | swim | burrow | slide.
## Emits `arrived` when there; a new move replaces the old one.
func move_to(goal: Vector3, mode: String) -> void:
	_move_goal = goal
	_move_mode = mode
	if mode == "burrow":
		set_hidden(true)
	_start_leg()

func stop_motion() -> void:
	if _move_mode == "":
		return
	if _move_mode == "burrow":
		set_hidden(false)
	_move_mode = ""
	arrived.emit()

func teleport(p: Vector3) -> void:
	stop_motion()
	global_position = p

func is_moving() -> bool:
	return _move_mode != ""

## Starts a new routine (a coroutine of awaits). Older routines check
## routine_alive(their id) after each await and stop when it is false.
func new_routine() -> int:
	_routine_id += 1
	return _routine_id

func routine_alive(id: int) -> bool:
	return id == _routine_id and is_inside_tree()

func _start_leg() -> void:
	_leg_from = global_position
	_leg_t = 0.0
	var to := _move_goal
	var d := _leg_from.distance_to(to)
	if _move_mode == "hop":
		if d > HOP_LENGTH:
			to = _leg_from + (to - _leg_from) / d * HOP_LENGTH
		_leg_dur = HOP_SECONDS
		_leg_arc = HOP_HEIGHT
	elif _move_mode == "fly":
		_leg_dur = clampf(d / float(MODE_SPEED["fly"]), 0.35, 5.0)
		_leg_arc = clampf(d * 0.25, 0.25, 2.5)
	else:
		var speed := float(MODE_SPEED.get(_move_mode, 1.0))
		_leg_dur = maxf(d / speed, 0.05)
		_leg_arc = 0.0
	_leg_to = to

func _process_motion(delta: float) -> void:
	if _move_mode == "":
		return
	_leg_t += delta
	var k := clampf(_leg_t / _leg_dur, 0.0, 1.0)
	var e := k if _move_mode == "hop" else smoothstep(0.0, 1.0, k)
	var p := _leg_from.lerp(_leg_to, e)
	p.y += _leg_arc * 4.0 * k * (1.0 - k)
	global_position = p
	face_dir(_leg_to - _leg_from, delta, 12.0)
	if k < 1.0:
		return
	if _move_mode == "hop" and _leg_to.distance_to(_move_goal) > 0.01:
		_start_leg()
		return
	var was := _move_mode
	_move_mode = ""
	if was == "burrow":
		set_hidden(false)
	arrived.emit()

## Turn (about Y only) so -Z points along dir.
func face_dir(dir: Vector3, delta: float, sharpness: float) -> void:
	dir.y = 0.0
	if dir.length_squared() < 0.0001:
		return
	var yaw := atan2(-dir.x, -dir.z)
	rotation.y = lerp_angle(rotation.y, yaw, 1.0 - exp(-sharpness * delta))

func face_point(p: Vector3, delta: float, sharpness := 6.0) -> void:
	face_dir(p - global_position, delta, sharpness)

func set_hidden(h: bool) -> void:
	_hidden = h
	if _visual != null:
		_visual.visible = not h


# ------------------------------------------------------------ THE WORLD ---

## The dog (group player_dog), or null.
func dog_node() -> Node3D:
	if not is_instance_valid(_dog_ref):
		_dog_ref = get_tree().get_first_node_in_group("player_dog") as Node3D
		if _dog_ref != null:
			_hook_dog(_dog_ref)
	return _dog_ref

func dog_distance() -> float:
	var d := dog_node()
	if d == null:
		return INF
	return d.global_position.distance_to(global_position)

## Horizontal distance from the dog to a point.
func dog_flat_distance(p: Vector3) -> float:
	var d := dog_node()
	if d == null:
		return INF
	var v := d.global_position - p
	v.y = 0.0
	return v.length()

## Layers node (game/layers/layers.gd), "ground" if there is none.
func current_layer() -> String:
	var l := get_tree().get_first_node_in_group("layers")
	if l != null and l.has_method("current_layer"):
		return str(l.call("current_layer"))
	return "ground"

## A place in the world, set by WORLD/TOWN as a Marker3D in group friend_spot.
## Looks for "<kind>_<key>" first (crow_chimney), then "<key>" (kennel_roof),
## then the first node in a group named key (basket, water_bowl).
func find_spot(key: String) -> Node3D:
	if key == "":
		return null
	var own := kind() + "_" + key
	var plain: Node3D = null
	for n in get_tree().get_nodes_in_group("friend_spot"):
		var s := n as Node3D
		if s == null:
			continue
		var nm := String(s.name)
		if nm == own:
			return s
		if nm == key and plain == null:
			plain = s
	if plain == null:
		plain = get_tree().get_first_node_in_group(key) as Node3D
	return plain

## Go to where this friend is in the current part of day.
func go_to_part_spot(fade_seconds: float, mode: String) -> void:
	var key: String = str(_day_spots().get(_part, ""))
	if key == "":
		stop_motion()
		set_hidden(true)
		return
	set_hidden(false)
	if _busy:
		return
	var s := find_spot(key)
	var p := _home if s == null else s.global_position
	if fade_seconds <= 0.05 or global_position.distance_to(p) > 40.0:
		teleport(p)
	else:
		move_to(p, mode)

## Win a step (never goes back). Tells STORY, which may show it on the face.
func set_step(n: int) -> void:
	n = clampi(n, 0, STEP_BEST)
	if n <= _step:
		return
	_step = n
	step_changed.emit(kind(), _step)
	var story := get_tree().get_first_node_in_group("story")
	if story != null and story.has_method("on_friend_step"):
		story.call("on_friend_step", kind(), _step)
	_on_step(_step)

## Play one of this friend's sounds through sfx.gd (group sfx), guarded.
## Optional: if sfx.gd has play_named_pitch(name, pitch) the pitch is used.
func play_sound(key: String, pitch := 1.0) -> void:
	var names := _sound_names()
	if not names.has(key):
		return
	if not is_instance_valid(_sfx_ref):
		_sfx_ref = get_tree().get_first_node_in_group("sfx")
	if _sfx_ref == null:
		return
	var n := str(names[key])
	if _sfx_ref.has_method("play_named_pitch"):
		_sfx_ref.call("play_named_pitch", n, pitch * randf_range(0.93, 1.07))
	elif _sfx_ref.has_method("play_named"):
		_sfx_ref.call("play_named", n)


# -------------------------------------------------------------- KEEPSAKES ---

## Builds a small prop (one draw) from KEEPSAKE_LOOKS.
func make_prop(what: String) -> MeshInstance3D:
	var look: Dictionary = KEEPSAKE_LOOKS.get(what, KEEPSAKE_LOOKS["stone"])
	var slot := {"color": look.get("color", Color.WHITE), "rough": look.get("rough", 0.8), "metal": look.get("metal", 0.0)}
	var parts := _keepsake_parts(what, look)
	var arrays := _bake(parts, [slot], 0, {}, {})
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, _make_material(slot))
	var mi := MeshInstance3D.new()
	mi.name = "%s_%s" % [kind(), what]
	mi.mesh = mesh
	return mi

func _keepsake_parts(what: String, look: Dictionary) -> Array:
	if what != "daisies":
		return look.get("parts", [])
	# A ring of 8 daisies, white discs with yellow middles (16 + 16 tris each).
	var parts: Array = []
	for i in 8:
		var a := TAU * float(i) / 8.0 + 0.2 * sin(float(i) * 3.1)
		var r := 0.34 + 0.04 * sin(float(i) * 1.7)
		var c := Vector3(sin(a) * r, 0.02, cos(a) * r)
		parts.append({"shape": "cylinder", "size": Vector3(0.06, 0.006, 0.06), "pos": c, "rot": Vector3(0, 0, 0), "seg": Vector2i(4, 0)})
		parts.append({"shape": "cylinder", "size": Vector3(0.022, 0.01, 0.022), "pos": c + Vector3(0, 0.005, 0), "rot": Vector3(0, 45, 0), "seg": Vector2i(4, 0), "col": Color(0.98, 0.82, 0.2)})
	return parts

## Leave a keepsake at a spot (kept in the save). replace: only one of it.
func leave_keepsake(what: String, spot_key: String, replace := false) -> void:
	if replace:
		for i in range(_keepsakes.size() - 1, -1, -1):
			if str(_keepsakes[i].get("what", "")) == what:
				_keepsakes.remove_at(i)
	_keepsakes.append({"what": what, "spot": spot_key})
	_respawn_keepsakes()
	var s := find_spot(spot_key)
	var at := global_position if s == null else s.global_position
	gift_left.emit(kind(), what, at)

func _respawn_keepsakes() -> void:
	for n in _keepsake_nodes:
		if is_instance_valid(n):
			n.queue_free()
	_keepsake_nodes.clear()
	for k in _keepsakes:
		var s := find_spot(str(k.get("spot", "")))
		if s == null:
			continue
		var mi := make_prop(str(k.get("what", "stone")))
		mi.add_to_group("friend_gift")
		s.add_child(mi)
		_keepsake_nodes.append(mi)

## A little puff of earth or water (CPUParticles3D, safe in Compatibility).
func puff(at: Vector3, color: Color) -> void:
	var p := CPUParticles3D.new()
	var dot := SphereMesh.new()
	dot.radius = 0.03
	dot.height = 0.06
	dot.radial_segments = 6
	dot.rings = 3
	p.mesh = dot
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = 1.0
	p.material_override = mat
	p.amount = 12
	p.lifetime = 0.6
	p.one_shot = true
	p.explosiveness = 0.9
	p.direction = Vector3.UP
	p.spread = 55.0
	p.initial_velocity_min = 0.8
	p.initial_velocity_max = 1.6
	p.gravity = Vector3(0, -6.0, 0)
	p.scale_amount_min = 0.6
	p.scale_amount_max = 1.2
	get_parent().add_child(p)
	p.global_position = at
	p.emitting = true
	get_tree().create_timer(1.4).timeout.connect(p.queue_free)
