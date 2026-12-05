class_name CastFriendMarks
extends Node3D
## FRIENDS YOU CAN SEE (CAST lane, step 10; brief 116 item 2, remade in brief 128 item 2).
## Over a friend's head, while the dog is within NEAR metres, THAT FRIEND'S OWN small
## face, drawn from the colours of their own body (her white bun, his cap with its
## badge, the child's black curls, the gardener's flat cap and grey fringe, the
## baker's kerchief; the cat's ears and muzzle, the puppy's floppy ears) inside a ring
## of four parts that fill with the friendship's steps (a first hello fills one part,
## a best friend all four, golden). It reads as a person, not as a rating.
## A STRANGER HAS NO MARKER until the first hello (`met(node)`, or the dog's own
## `said_hello(node)` signal, or a step of 1 or more).
## Never bigger than a quarter of the figure's own height (people; an animal's is
## ANIMAL_SIZE), never over the face it belongs to (rule `marks_clear`), and it fades
## out within a metre of the lens (FADE_NEAR..FADE_FAR, a screen-door dither: still
## opaque, still one pass).
## ALL the markers together are ONE draw call: one MultiMesh, faced to the lens on the
## CPU, drawn by one small shader that reads each face's colours and shapes from a tiny
## table texture made in code (4 x MAX texels, one row a friend). No shadow, no light.
## When a step goes up the face pops and the person does the gesture that is theirs
## (`signature()`), with their standing look for the step (`set_friend`, brief 106).
##
## The STORY lane owns the steps: `set_step(node, step)` (or call the person's own
## `set_friend(step)`: the marks see it change). Watch who: `watch(node)` (anyone with
## a head; a CastRounds' members with `watch_rounds(r)`). The dog: `dog` (else the
## first node of the group "dog").

signal stepped_up(node: Node3D, step: int)

const NEAR := 6.0
const MAX := 16
const SIZE := 0.3                 # the largest marker (m, square); people: at most a quarter of their height
const ANIMAL_SIZE := 0.2
const QUARTER := 0.24             # a person's marker: at most this share of their own height
const CLEAR := 0.16               # from the top of the head to the marker's lower edge (m)
const FADE_NEAR := 1.0            # gone this close to the lens (m)
const FADE_FAR := 1.6             # whole from here

var dog: Node3D
var cam: Camera3D                  # null: the viewport's camera
var mm := MultiMesh.new()
var mmi := MultiMeshInstance3D.new()
var _who: Array = []               # [node, step, pop, shown(0..1), last_seen_step, slot]
var _steps := {}                   # node id -> step given by set_step
var _met := {}                     # node id -> true: said hello at least once
const _HIDDEN := Transform3D(Vector3(0.0001, 0, 0), Vector3(0, 0.0001, 0), Vector3(0, 0, 0.0001), Vector3(0, -500, 0))
var shown_list: Array = []         # what was drawn this frame: [node, transform, custom] (the headless
                                   # renderer keeps no MultiMesh data: the rules read this)
var table := Image.create(4, MAX, false, Image.FORMAT_RGBA8)   # one row a face (see face_of)
var table_tex: ImageTexture
var _dog_linked: Node = null

const SHADER := """
shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled;
uniform sampler2D faces : filter_nearest;
varying vec4 v_c;
void vertex() { v_c = INSTANCE_CUSTOM; }
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float ell(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return dot(q, q); }
float tri(vec2 p, vec2 a, vec2 b, vec2 c) {
	// inside the triangle a b c: all three edge signs agree
	float d1 = (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);
	float d2 = (p.x - c.x) * (b.y - c.y) - (b.x - c.x) * (p.y - c.y);
	float d3 = (p.x - a.x) * (c.y - a.y) - (c.x - a.x) * (p.y - a.y);
	bool neg = (d1 < 0.0) || (d2 < 0.0) || (d3 < 0.0);
	bool pos = (d1 > 0.0) || (d2 > 0.0) || (d3 > 0.0);
	return (neg && pos) ? 0.0 : 1.0;
}
float bayer(vec2 fc) {
	int x = int(mod(fc.x, 4.0));
	int y = int(mod(fc.y, 4.0));
	int i = x + y * 4;
	float m[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
	return (m[i] + 0.5) / 16.0;
}
void fragment() {
	float step_n = floor(v_c.r * 3.0 + 0.5);
	float shown = v_c.b;
	int row = int(floor(v_c.a * 16.0 + 0.25));
	vec4 t0 = texelFetch(faces, ivec2(0, row), 0);
	vec4 t1 = texelFetch(faces, ivec2(1, row), 0);
	vec4 t2 = texelFetch(faces, ivec2(2, row), 0);
	vec4 t3 = texelFetch(faces, ivec2(3, row), 0);
	int kind = int(floor(t0.a * 8.0 + 0.5));      // 0 person, 1 cat, 2 dog, 3 squirrel
	int hair = int(floor(t1.a * 8.0 + 0.5));      // short bun curly pony bald long bob
	int hat = int(floor(t2.a * 8.0 + 0.5));       // none cap flatcap sunhat beanie kerchief
	int flags = int(floor(t3.a * 16.0 + 0.5));    // 1 glasses, 2 cheeks, 4 muzzle
	vec3 ink = vec3(0.13, 0.09, 0.08);
	vec2 p = (UV - 0.5) * 2.0;                     // -1..1, y DOWN
	vec2 h = p - vec2(0.0, 0.08);                  // from the head's middle
	float r = length(p);
	vec3 col = vec3(0.0);
	float a = 0.0;
	// the ring of four parts, from the top round to the right: filled = the step + 1 (met)
	if (r < 1.0 && r > 0.8) {
		float t = fract(atan(p.x, -p.y) / 6.2831853 + 1.0);
		float q = floor(t * 4.0);
		float g = fract(t * 4.0);
		a = 1.0;
		bool full = q < step_n + 1.0;
		vec3 fill = step_n > 2.5 ? vec3(1.0, 0.76, 0.2) : vec3(1.0, 0.88, 0.6);
		col = (r > 0.95 || r < 0.85 || g < 0.05 || g > 0.95) ? ink : (full ? lin(fill) : lin(vec3(0.3, 0.26, 0.24)));
	}
	vec3 skin = lin(t0.rgb);
	vec3 c1 = lin(t1.rgb);
	vec3 c2 = lin(t2.rgb);
	vec3 c3 = lin(t3.rgb);
	float head = ell(h, vec2(0.0), vec2(0.6, 0.62));
	if (kind == 0) {
		// a person: the hair behind (curls, long, bob, pony), the head, the hair on top, the hat
		bool hb = false;
		if (hair == 2) {
			for (int i = 0; i < 9; i++) {
				float an = 3.6 + 0.29 * float(i);
				if (length(h - vec2(cos(an), sin(an)) * 0.6) < 0.2) hb = true;
			}
			if (abs(h.x) > 0.42 && abs(h.x) < 0.76 && h.y < 0.22 && h.y > -0.3) hb = true;
		}
		if ((hair == 5 || hair == 6) && abs(h.x) < 0.72 && h.y < (hair == 5 ? 0.6 : 0.3) && h.y > -0.3) hb = true;
		if (hair == 3 && length(h - vec2(0.66, -0.2)) < 0.2) hb = true;
		if (hair == 1 && length(h - vec2(0.0, -0.74)) < 0.24) hb = true;
		if (hb) { a = 1.0; col = c1; }
		if (head < 1.0) {
			a = 1.0;
			col = head > 0.84 ? ink : skin;
			// the hair on top: a cap of hair (none for the bald: a fringe at the sides)
			if (hair == 4) {
				if (abs(h.x) > 0.44 && h.y > -0.2 && h.y < 0.12 && head > 0.55 && head < 0.86) col = c1;
			} else if (h.y < -0.22 + 0.1 * h.x * h.x && head < 0.86) {
				col = c1;
			}
			// eyes, glasses, cheeks, the mouth that grows with the steps
			for (int i = 0; i < 2; i++) {
				vec2 e = h - vec2(i == 0 ? -0.22 : 0.22, 0.02);
				if ((flags & 1) != 0 && abs(length(e) - 0.15) < 0.035) col = lin(vec3(0.55, 0.45, 0.3));
				if (step_n > 2.5) {
					if (abs(length(e - vec2(0.0, 0.03)) - 0.08) < 0.03 && e.y < 0.03) col = ink;
				} else if (length(e) < 0.075) {
					col = ink;
				}
				if ((flags & 2) != 0 && ell(h, vec2(i == 0 ? -0.36 : 0.36, 0.22), vec2(0.11, 0.07)) < 1.0) col = mix(col, lin(vec3(0.95, 0.45, 0.45)), 0.6);
			}
			float curve = step_n < 0.5 ? 0.0 : (step_n < 1.5 ? 0.5 : (step_n < 2.5 ? 1.0 : 1.6));
			float hw = 0.2 + 0.025 * step_n;
			float x = h.x / hw;
			if (abs(x) < 1.0) {
				float ym = 0.26 + curve * 0.1 * (1.0 - x * x);
				if (step_n > 2.5 && h.y > 0.26 && h.y < ym) col = lin(vec3(0.62, 0.14, 0.16));
				if (abs(h.y - ym) < 0.035 || (step_n > 2.5 && abs(h.y - 0.26) < 0.03)) col = ink;
			}
		}
		// the hats: over the hair, may sit over the ring
		if (hat == 1) {
			if ((ell(h, vec2(0.0, -0.42), vec2(0.6, 0.34)) < 1.0 && h.y < -0.2) || ell(h, vec2(0.08, -0.2), vec2(0.66, 0.1)) < 1.0) { a = 1.0; col = c2; }
			if (ell(h, vec2(0.08, -0.2), vec2(0.66, 0.1)) < 1.0 && h.y > -0.2) col = c2 * 0.6;
			if ((flags & 8) != 0 && length(h - vec2(0.0, -0.44)) < 0.1) col = lin(vec3(0.95, 0.78, 0.3));
		} else if (hat == 2) {
			if ((ell(h, vec2(0.06, -0.34), vec2(0.7, 0.26)) < 1.0 && h.y < -0.18) || ell(h, vec2(0.2, -0.2), vec2(0.62, 0.08)) < 1.0) { a = 1.0; col = c2; }
		} else if (hat == 3) {
			if (ell(h, vec2(0.0, -0.3), vec2(0.98, 0.14)) < 1.0 || (ell(h, vec2(0.0, -0.46), vec2(0.5, 0.3)) < 1.0 && h.y < -0.3)) { a = 1.0; col = c2; }
		} else if (hat == 4) {
			if (ell(h, vec2(0.0, -0.3), vec2(0.64, 0.5)) < 1.0 && h.y < -0.12) { a = 1.0; col = h.y > -0.22 ? c2 * 0.7 : c2; }
		} else if (hat == 5) {
			if ((ell(h, vec2(0.0, -0.2), vec2(0.66, 0.56)) < 1.0 && h.y < -0.14) || length(h - vec2(0.6, -0.3)) < 0.12 || length(h - vec2(0.74, -0.2)) < 0.1) { a = 1.0; col = c2; }
		}
	} else {
		// an animal: the ears, the head in the coat, a muzzle, the eyes, the nose
		bool ear = false;
		bool inner = false;
		if (kind == 1 || kind == 3) {
			for (int i = 0; i < 2; i++) {
				float s = i == 0 ? -1.0 : 1.0;
				vec2 tip = vec2(s * (kind == 1 ? 0.55 : 0.46), kind == 1 ? -0.92 : -1.0);
				if (tri(h, vec2(s * 0.12, -0.42), vec2(s * 0.62, -0.18), tip) > 0.5) ear = true;
				if (tri(h, vec2(s * 0.22, -0.4), vec2(s * 0.52, -0.26), tip * 0.85) > 0.5) inner = true;
			}
		} else {
			for (int i = 0; i < 2; i++) {
				float s = i == 0 ? -1.0 : 1.0;
				if (ell(h, vec2(s * 0.6, 0.12), vec2(0.2, 0.44)) < 1.0) ear = true;
			}
		}
		if (ear && kind != 2) { a = 1.0; col = inner ? lin(vec3(0.9, 0.6, 0.6)) : skin; }
		if (head < 1.0) {
			a = 1.0;
			col = head > 0.86 ? ink : skin;
			if (((flags & 4) != 0 || kind != 1) && ell(h, vec2(0.0, 0.32), vec2(0.36, 0.26)) < 1.0) col = c3;
			for (int i = 0; i < 2; i++) {
				vec2 e = h - vec2(i == 0 ? -0.24 : 0.24, -0.02);
				if (kind == 1) {
					if (ell(e, vec2(0.0), vec2(0.12, 0.09)) < 1.0) col = c2;
					if (ell(e, vec2(0.0), vec2(0.025, 0.08)) < 1.0) col = ink;
				} else if (step_n > 2.5) {
					if (abs(length(e - vec2(0.0, 0.03)) - 0.08) < 0.03 && e.y < 0.03) col = ink;
				} else if (length(e) < 0.085) {
					col = ink;
				}
			}
			if (ell(h, vec2(0.0, 0.2), vec2(0.11, 0.07)) < 1.0) col = c1;
			float x = h.x / 0.16;
			if (abs(x) < 1.0 && step_n > 0.5 && abs(h.y - (0.36 + 0.05 * step_n * (1.0 - x * x))) < 0.03) col = ink;
		}
		if (ear && kind == 2) { a = 1.0; col = mix(c2, ink, 0.25); }
	}
	if (a < 0.5 || shown < 0.02 || bayer(FRAGCOORD.xy) > shown) discard;
	ALBEDO = col;
}
"""

func _ready() -> void:
	var q := QuadMesh.new()
	q.size = Vector2(1.0, 1.0)
	var sh := Shader.new()
	sh.code = SHADER
	var m := ShaderMaterial.new()
	m.shader = sh
	table.fill(Color(0, 0, 0, 0))
	table_tex = ImageTexture.create_from_image(table)
	m.set_shader_parameter("faces", table_tex)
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
	var slot := _who.size()
	_who.append([n, _step_of(n), 0.0, 0.0, _step_of(n), slot])
	_write_face(slot, face_of(n))

func watch_rounds(r: Node) -> void:
	for role in r.get("members"):
		watch(r.get("members")[role])

## She said hello: from now on this one shows a marker even at step 0.
func met(n: Node3D) -> void:
	if n != null:
		_met[n.get_instance_id()] = true

func is_met(n: Node3D) -> bool:
	return _met.has(n.get_instance_id()) or _step_of(n) >= 1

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

# ------------------------------------------------------------------ whose face
const HAIR_CODES := {"short": 0, "bun": 1, "curly": 2, "pony": 3, "bald": 4, "long": 5, "bob": 6}
const HAT_CODES := {"": 0, "cap": 1, "flatcap": 2, "sunhat": 3, "beanie": 4, "kerchief": 5}

## A face's table row from the figure's OWN colours: {kind, c0, c1, c2, c3, hair, hat, flags}.
## A person: c0 skin, c1 hair, c2 hat. A cat: c0 coat, c1 nose, c2 iris, c3 muzzle white.
## A dog: c0 coat, c1 nose, c2 ears, c3 muzzle. A squirrel: c0 fur, c1 nose, c3 cheeks.
static func face_of(n: Node) -> Dictionary:
	var f := {"kind": 0, "c0": Color(0.9, 0.75, 0.62), "c1": Color(0.3, 0.2, 0.14), "c2": Color(0.3, 0.3, 0.35), "c3": Color(0.9, 0.9, 0.88), "hair": 0, "hat": 0, "flags": 0}
	if n is CastPerson:
		var sp: Dictionary = (n as CastPerson).spec
		f["c0"] = sp.get("skin", f["c0"])
		f["c1"] = sp.get("hair", f["c1"])
		f["c2"] = sp.get("hat_col", f["c2"])
		f["hair"] = int(HAIR_CODES.get(str(sp.get("hair_style", "short")), 0))
		f["hat"] = int(HAT_CODES.get(str(sp.get("hat", "")), 0))
		f["flags"] = (1 if bool(sp.get("glasses", false)) else 0) + (2 if bool(sp.get("cheeks", false)) else 0) + (8 if bool(sp.get("cap_badge", false)) else 0)
	elif n is CastCat:
		var co: Dictionary = CastCat.COATS[clampi(int((n as CastCat).coat), 0, CastCat.COATS.size() - 1)]
		f["kind"] = 1
		f["c0"] = co["base"]
		f["c1"] = co.get("nose", Color(0.85, 0.5, 0.52))
		f["c2"] = co.get("iris", Color(0.8, 0.8, 0.2))
		f["c3"] = co.get("white", Color(0.95, 0.95, 0.92))
		f["flags"] = 4 if bool(co.get("bib", false)) else 0
	elif n is CastDog:
		var kd: Dictionary = CastDog.KINDS.get(str((n as CastDog).kind), CastDog.KINDS["puppy"])
		f["kind"] = 2
		f["c0"] = kd.get("coat", Color(0.9, 0.85, 0.75))
		f["c1"] = kd.get("nose", Color(0.1, 0.08, 0.08))
		f["c2"] = kd.get("saddle", kd.get("coat", Color(0.5, 0.35, 0.2)))
		f["c3"] = kd.get("tan", Color(0.9, 0.85, 0.8)) if kd.has("tan") else Color(0.96, 0.94, 0.9)
		f["flags"] = 4
	elif n is CastSquirrel:
		f["kind"] = 3
		f["c0"] = CastSquirrel.C_BROWN
		f["c1"] = Color(0.12, 0.08, 0.07)
		f["c3"] = CastSquirrel.C_BELLY
		f["flags"] = 4
	return f

func _write_face(slot: int, f: Dictionary) -> void:
	var c0: Color = f["c0"]
	var c1: Color = f["c1"]
	var c2: Color = f["c2"]
	var c3: Color = f["c3"]
	table.set_pixel(0, slot, Color(c0.r, c0.g, c0.b, float(f["kind"]) / 8.0))
	table.set_pixel(1, slot, Color(c1.r, c1.g, c1.b, float(f["hair"]) / 8.0))
	table.set_pixel(2, slot, Color(c2.r, c2.g, c2.b, float(f["hat"]) / 8.0))
	table.set_pixel(3, slot, Color(c3.r, c3.g, c3.b, float(f["flags"]) / 16.0))
	if table_tex != null:
		table_tex.update(table)

## The table row a watched figure was given (for the rules).
func row_of(n: Node3D) -> int:
	for w in _who:
		if w[0] == n:
			return int(w[5])
	return -1

# ------------------------------------------------------------------ where and how big
## A marker's size (m, square): a quarter of a person's own height at most, capped at SIZE;
## ANIMAL_SIZE for an animal.
static func size_of(n: Node3D) -> float:
	if n is CastPerson:
		return minf(SIZE, QUARTER * float((n as CastPerson).H) * n.scale.y)
	return ANIMAL_SIZE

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
	return head_top(n) + Vector3(0, CLEAR + size_of(n) * 0.5, 0)

func _dog() -> Node3D:
	if dog != null and is_instance_valid(dog):
		_link(dog)
		return dog
	var d := get_tree().get_first_node_in_group("dog") if is_inside_tree() else null
	_link(d)
	return d as Node3D

## The dog's own hello (the DOG lane's signal said_hello(node)) makes a stranger met.
func _link(d: Node) -> void:
	if d == null or d == _dog_linked or not d.has_signal("said_hello"):
		return
	_dog_linked = d
	d.connect("said_hello", func(nd): if nd is Node3D: met(nd))

func _process(dt: float) -> void:
	tick(dt)

## How whole a marker is by the lens: 0 within FADE_NEAR m, 1 from FADE_FAR m.
static func lens_fade(cam_pos: Vector3, at: Vector3) -> float:
	return clampf((cam_pos.distance_to(at) - FADE_NEAR) / (FADE_FAR - FADE_NEAR), 0.0, 1.0)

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
		var near := d != null and n.is_visible_in_tree() and is_met(n) and Vector2(n.global_position.x - d.global_position.x, n.global_position.z - d.global_position.z).length() <= NEAR
		w[3] = move_toward(float(w[3]), 1.0 if near else 0.0, dt * 4.0)
		w[2] = maxf(0.0, float(w[2]) - dt * 1.4)
		if float(w[3]) <= 0.01:
			continue
		var pop := float(w[2])
		var base := size_of(n)
		var sc := base * float(w[3]) * (1.0 + 0.55 * sin(PI * (1.0 - pop)) * pop)
		var at := mark_at(n) + Vector3(0, 0.5 * (sc - base), 0)
		if c != null:
			var kept = keep_on_screen(c, at, sc, n)
			if kept == null:
				continue
			at = kept
		var fade := lens_fade(c.global_position, at) if c != null else 1.0
		if fade <= 0.0:
			continue
		var tr := Transform3D(bas.orthonormalized().scaled(Vector3(sc, sc, sc)), at)
		var cd := Color(float(st) / 3.0, pop, float(w[3]) * fade, float(w[5]) / 16.0)
		mm.set_instance_custom_data(k, cd)
		mm.set_instance_transform(k, tr)
		shown_list.append([n, tr, cd])
		k += 1
	for i in range(k, mini(_last_k, MAX)):
		mm.set_instance_transform(i, _HIDDEN)
	_last_k = k

## (brief 137 item 5) A marker stays WHOLE inside the frame's safe part: below the top strip where
## the goal line lives (SAFE_TOP of the height), clear of the button columns at either side (SAFE_SIDE
## of the width) and above SAFE_BOTTOM. Over the head where it fits; nudged down a little where it
## nearly fits; where it would sit on the face (a tall friend 2 m from the lens), beside the head on
## the side toward the middle of the screen. Returns the place, or null when the head itself is off
## the safe part (no marker then).
const SAFE_TOP := 0.12
const SAFE_SIDE := 0.13
const SAFE_BOTTOM := 0.8
func keep_on_screen(c: Camera3D, at: Vector3, sc: float, n: Node3D) -> Variant:
	if c.is_position_behind(at):
		return null
	var vs := c.get_viewport().get_visible_rect().size
	var lo := Vector2(SAFE_SIDE * vs.x, SAFE_TOP * vs.y)
	var hi := Vector2((1.0 - SAFE_SIDE) * vs.x, SAFE_BOTTOM * vs.y)
	var depth := -(c.global_transform.affine_inverse() * at).z
	if depth <= c.near:
		return null
	var px_per_m := vs.y / (2.0 * depth * tan(deg_to_rad(c.fov) * 0.5))
	var half := 0.5 * sc * px_per_m
	var p := c.unproject_position(at)
	var head := c.unproject_position(at - Vector3(0, 0.5 * sc + CLEAR, 0))
	if head.x < 0.0 or head.x > vs.x or head.y > hi.y:
		return null
	var q := p
	q.x = clampf(q.x, lo.x + half, hi.x - half)
	if q.y - half < lo.y:
		var down := lo.y + half - (q.y - half)
		if down > half * 0.8:
			# no room over the head: beside it, toward the middle, at the eyes' height or lower
			var side := 1.0 if head.x < vs.x * 0.5 else -1.0
			var hh := (n.get("H") as float) / float(n.get("heads")) if n.get("H") != null and n.get("heads") != null else 0.22
			q = Vector2(head.x + side * (0.5 * hh * px_per_m + half * 1.25), maxf(head.y + hh * 0.5 * px_per_m, lo.y + half))
			q.x = clampf(q.x, lo.x + half, hi.x - half)
		else:
			q.y = lo.y + half
	q.y = minf(q.y, hi.y - half)
	if q.is_equal_approx(p):
		return at
	var b := c.global_transform.basis
	return at + b.x * ((q.x - p.x) / px_per_m) - b.y * ((q.y - p.y) / px_per_m)

var _last_k := MAX
func shown_count() -> int:
	return shown_list.size()
