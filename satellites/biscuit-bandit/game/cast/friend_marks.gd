class_name CastFriendMarks
extends Node3D
## FRIENDS YOU CAN SEE (CAST lane, step 10, brief 116 item 2). Over a friend's head,
## while the dog is within NEAR metres, a small face with three hearts: the four
## steps of a friendship (0 stranger: no heart filled, 1 knows her, 2 friend, 3 best
## friend: three hearts and a beaming face). ALL the markers together are ONE draw
## call (one MultiMesh, faced to the lens on the CPU, drawn by a small shader; no
## shadow, no light). A marker sits clear above its head: it never covers the face it
## belongs to (rule `marks_clear`). When a step goes up the face pops and the person
## does the gesture that is theirs (`signature()`), with their standing look for the
## step (`set_friend`, brief 106).
##
## The STORY lane owns the steps: `set_step(node, step)` (or call the person's own
## `set_friend(step)`: the marks see it change). Watch who: `watch(node)` (anyone with
## a head; a CastRounds' members with `watch_rounds(r)`). The dog: `dog` (else the
## first node of the group "dog").

signal stepped_up(node: Node3D, step: int)

const NEAR := 6.0
const MAX := 16
const SIZE := 0.3                 # the marker's width (m); its height is 1.25 x
const CLEAR := 0.16               # from the top of the head to the marker's lower edge (m)

var dog: Node3D
var cam: Camera3D                  # null: the viewport's camera
var mm := MultiMesh.new()
var mmi := MultiMeshInstance3D.new()
var _who: Array = []               # [node, step, pop, shown(0..1), last_seen_step]
var _steps := {}                   # node id -> step given by set_step
const _HIDDEN := Transform3D(Vector3(0.0001, 0, 0), Vector3(0, 0.0001, 0), Vector3(0, 0, 0.0001), Vector3(0, -500, 0))
var shown_list: Array = []         # what was drawn this frame: [node, transform, custom] (the headless
                                   # renderer keeps no MultiMesh data: the rules read this)

const SHADER := """
shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled;
varying vec4 v_c;
void vertex() { v_c = INSTANCE_CUSTOM; }
float heart(vec2 p) {
	// iq's heart: the tip at (0, 0), the lobes up to about y 1.1 (y up)
	p.x = abs(p.x);
	if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - sqrt(2.0) / 4.0;
	vec2 q = p - 0.5 * max(p.x + p.y, 0.0);
	vec2 t = p - vec2(0.0, 1.0);
	return sqrt(min(dot(t, t), dot(q, q))) * sign(p.x - p.y);
}
void fragment() {
	float step_n = floor(v_c.r * 3.0 + 0.5);
	float shown = v_c.b;
	vec2 uv = vec2(UV.x, UV.y * 1.25);           // the quad is 1 wide, 1.25 high; y down
	vec3 ink = vec3(0.16, 0.11, 0.09);
	vec3 col = vec3(0.0);
	float a = 0.0;
	// the face: a warm disc in a dark ring (golden for a best friend)
	vec2 fc = uv - vec2(0.5, 0.42);
	float r = length(fc);
	vec3 skin = step_n > 2.5 ? vec3(1.0, 0.82, 0.38) : vec3(1.0, 0.91, 0.68);
	if (r < 0.37) { a = 1.0; col = r > 0.31 ? ink : skin; }
	if (r < 0.31) {
		for (int i = 0; i < 2; i++) {
			vec2 e = fc - vec2(i == 0 ? -0.11 : 0.11, -0.07);
			if (step_n > 2.5) {
				// closed happy eyes: the top half of a ring
				if (abs(length(e - vec2(0.0, 0.02)) - 0.045) < 0.016 && e.y < 0.02) col = ink;
			} else if (length(e) < 0.038) {
				col = ink;
			}
		}
		// the mouth: flat for a stranger, then a smile that grows; open for a best friend
		float curve = step_n < 0.5 ? 0.0 : (step_n < 1.5 ? 0.5 : (step_n < 2.5 ? 1.0 : 1.6));
		float hw = 0.11 + 0.015 * step_n;
		float x = fc.x / hw;
		if (abs(x) < 1.0) {
			float ym = 0.08 + curve * 0.055 * (1.0 - x * x);
			if (step_n > 2.5 && fc.y > 0.08 && fc.y < ym) col = vec3(0.6, 0.12, 0.15);
			if (abs(fc.y - ym) < 0.019 || (step_n > 2.5 && abs(fc.y - 0.08) < 0.016)) col = ink;
		}
		if (step_n > 1.5) {
			for (int i = 0; i < 2; i++) {
				vec2 ck = fc - vec2(i == 0 ? -0.19 : 0.19, 0.07);
				if (length(ck * vec2(1.0, 1.4)) < 0.05) col = mix(col, vec3(0.95, 0.42, 0.42), 0.75);
			}
		}
	}
	// three hearts under the face, filled one per step reached
	for (int i = 0; i < 3; i++) {
		vec2 hp = uv - vec2(0.2 + 0.3 * float(i), 1.03);
		float d = heart(vec2(hp.x, -hp.y) / 0.17 + vec2(0.0, 0.55));
		if (d < 0.0) {
			a = 1.0;
			bool full = float(i) < step_n;
			col = d > -0.14 ? (full ? vec3(0.5, 0.05, 0.1) : ink) : (full ? vec3(0.93, 0.2, 0.3) : vec3(0.96, 0.93, 0.88));
		}
	}
	if (a < 0.5 || shown < 0.02) discard;
	ALBEDO = col;
}
"""

func _ready() -> void:
	var q := QuadMesh.new()
	q.size = Vector2(1.0, 1.25)
	var sh := Shader.new()
	sh.code = SHADER
	var m := ShaderMaterial.new()
	m.shader = sh
	q.material = m
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_custom_data = true
	mm.mesh = q
	mm.instance_count = MAX
	# every slot always drawn; an unused one is shrunk to nothing far below (the web build drew the
	# markers in some frames and not in others while visible_instance_count changed under it)
	for i in MAX:
		mm.set_instance_transform(i, _HIDDEN)
	mmi.multimesh = mm
	mmi.name = "FriendMarks"
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mmi.custom_aabb = AABB(Vector3(-500, -50, -500), Vector3(1000, 100, 1000))
	add_child(mmi)
	mmi.top_level = true
	mmi.global_transform = Transform3D.IDENTITY

func watch(n: Node3D) -> void:
	for w in _who:
		if w[0] == n:
			return
	if _who.size() >= MAX:
		return
	_who.append([n, _step_of(n), 0.0, 0.0, _step_of(n)])

func watch_rounds(r: Node) -> void:
	for role in r.get("members"):
		watch(r.get("members")[role])

## STORY hands a step (0..3). Shown at once; a step UP pops the face and plays their gesture.
## `quiet` (a loaded save, the corner set up): the step is simply there, no pop, no gesture.
func set_step(n: Node3D, step: int, quiet := false) -> void:
	_steps[n.get_instance_id()] = clampi(step, 0, 3)
	if n.has_method("set_friend"):
		n.call("set_friend", clampi(step, 0, 3))
	watch(n)
	if quiet:
		for w in _who:
			if w[0] == n:
				w[4] = clampi(step, 0, 3)

func step_of(n: Node3D) -> int:
	return _step_of(n)

func _step_of(n: Node3D) -> int:
	if _steps.has(n.get_instance_id()):
		return int(_steps[n.get_instance_id()])
	var f = n.get("friend")
	if f != null and int(f) >= 0:
		return clampi(int(f), 0, 3)
	return 0

## The top of a head (world): a person's height, an animal's greet height.
static func head_top(n: Node3D) -> Vector3:
	# a cast figure: its head bone as posed this frame (sitting, crouching, bent to her)
	var bd = n.get("B")
	if bd is Dictionary and (bd as Dictionary).has("head") and n.has_method("bone_global"):
		var hg: Transform3D = n.global_transform * (n.call("bone_global", "head") as Transform3D)
		var hr = n.get("hr")
		var up := 1.3 * float(hr) if hr != null else 0.09
		return hg.origin + Vector3(0, up * n.scale.y, 0)
	var hv = n.get("H")
	if hv != null:
		return n.global_position + Vector3(0, float(hv) * n.scale.y, 0)
	if n.has_method("greet_height"):
		return n.global_position + Vector3(0, float(n.call("greet_height")) + 0.15, 0)
	return n.global_position + Vector3(0, 1.75, 0)

## The marker's centre for a head (world).
static func mark_at(n: Node3D) -> Vector3:
	return head_top(n) + Vector3(0, CLEAR + SIZE * 0.625, 0)

func _dog() -> Node3D:
	if dog != null and is_instance_valid(dog):
		return dog
	var d := get_tree().get_first_node_in_group("dog") if is_inside_tree() else null
	return d as Node3D

func _process(dt: float) -> void:
	tick(dt)

func tick(dt: float) -> void:
	var c := cam if cam != null else get_viewport().get_camera_3d()
	var d := _dog()
	var bas := c.global_transform.basis if c != null else Basis()
	var k := 0
	shown_list.clear()
	for w in _who:
		var n: Node3D = w[0]
		if not is_instance_valid(n):
			continue
		var st := _step_of(n)
		if st > int(w[4]):
			w[2] = 1.0
			stepped_up.emit(n, st)
			if n.has_method("signature"):
				n.call("signature")
		w[4] = st
		w[1] = st
		var near := d != null and n.is_visible_in_tree() and Vector2(n.global_position.x - d.global_position.x, n.global_position.z - d.global_position.z).length() <= NEAR
		w[3] = move_toward(float(w[3]), 1.0 if near else 0.0, dt * 4.0)
		w[2] = maxf(0.0, float(w[2]) - dt * 1.4)
		if float(w[3]) <= 0.01:
			continue
		var pop := float(w[2])
		var sc := SIZE * float(w[3]) * (1.0 + 0.55 * sin(PI * (1.0 - pop)) * pop)
		var at := mark_at(n) + Vector3(0, SIZE * 0.625 * (sc / SIZE - 1.0), 0)
		var tr := Transform3D(bas.orthonormalized().scaled(Vector3(sc, sc, sc)), at)
		var cd := Color(float(st) / 3.0, pop, float(w[3]), 0.0)
		mm.set_instance_custom_data(k, cd)
		mm.set_instance_transform(k, tr)
		shown_list.append([n, tr, cd])
		k += 1
	for i in range(k, mini(_last_k, MAX)):
		mm.set_instance_transform(i, _HIDDEN)
	_last_k = k

var _last_k := MAX
func shown_count() -> int:
	return shown_list.size()
