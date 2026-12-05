extends Node3D
## "Choose your dog" (the KINDS lane; brief 126 made it the first screen of a game): the hall of a
## house where a dog is about to be taken home (a warm floor, a wall with a row of leads on pegs, a
## basket, the front door). The dog in front is BIG (about half the screen's height) on a small round
## mat, turning slowly, alive: it wags, sits, tilts its head and does its one trick (the sausage dog
## stretches long, the husky talks, the poodle prances, the tiny one spins). One neighbour waits
## smaller to each side; the rest wait off screen, so no two dogs ever overlap. A swipe, the stick or
## the arrows bring the next one in at a little trot. Under the dog, pictures and no words: three marks
## for how it is (lively, bold, cuddly). One clear round button chooses. The painted ginger is first.
## Choosing saves the kind (KindsDress.save_choice) and emits `chosen(kind)`; standalone, it then
## opens `next_scene` (the Dogs green) wearing it.
##
## Cost: the hall is merged into a few meshes; every dog is a cheap body (one draw call, no shadow)
## but the one in front, which is a full body once the row settles on it (built when first needed).

signal chosen(kind: String)

const FRONT_H := 0.42       # the front dog's standing height, a share of the screen's height (seen
                            # from a little above, its whole shape spans about half)
const SIDE_X := 0.58        # a neighbour's place across the screen (share of the half width)
const SIDE_H := 0.27        # a neighbour's height at most, a share of the screen's height
const FOV := 50.0
var next_scene := "res://kinds/dogs_green.tscn"
var ids: Array = []
var cheap_bodies: Array = []       # one per kind, in the row
var full_bodies := {}              # kind -> full body (built when it is first in front)
var holders: Array = []
var heights: Array = []            # each kind's standing height in metres (its mesh)
var lens: Array = []               # each kind's length nose to tail in metres (its mesh): the mat, the upright fit
var index := 0                     # the kind in front
var slide := 0.0                   # the row's eased place (in kinds)
var settle_t := 0.0
var cam: Camera3D
var t := 0.0
var _drag_x := -1.0
var _drag_moved := 0.0
var _stick_hold := 0.0
var ui: Control
var picked := ""
var _bark_t := 0.0
var _cam_d := 1.2
var _mat: MeshInstance3D
var _last_x: Array = []
var _trick_t := 0.0
var _spin := 0.0

func _ready() -> void:
	InputSetup.ensure()
	_env()
	_hall()
	for k in DogKinds.KINDS:
		ids.append(k["id"])
	for i in ids.size():
		var h := Node3D.new()
		h.name = "Kind_" + ids[i]
		add_child(h)
		holders.append(h)
		var b: Node3D = load("res://kinds/kind_body.gd").make_dog(ids[i], true)
		h.add_child(b)
		if b.get("mesh_inst"):
			b.mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		cheap_bodies.append(b)
		heights.append(_height_of(b))
		lens.append(_length_of(b))
		_last_x.append(0.0)
	index = maxi(0, ids.find(DogKinds.FIRST))
	slide = float(index)
	_cam_d = _dist_for(index)
	cam = Camera3D.new()
	cam.fov = FOV
	add_child(cam)
	cam.current = true
	_make_ui()
	_place(0.0)
	_bridge()

## A dog's size for the lens (metres): its standing height, or 0.43 of its length if that is more
## (the sausage dog is low but long), from its own mesh.
func _height_of(b: Node3D) -> float:
	var mi = b.get("mesh_inst")
	if mi and mi.mesh:
		var bb: AABB = (mi.mesh as Mesh).get_aabb()
		return maxf(0.15, maxf(bb.end.y, bb.size.z * 0.43))
	return 0.55 * float(DogKinds.full(String(b.get_meta("kind", "ginger")))["size"])

func _length_of(b: Node3D) -> float:
	var mi = b.get("mesh_inst")
	if mi and mi.mesh:
		var bb: AABB = (mi.mesh as Mesh).get_aabb()
		return maxf(0.2, maxf(bb.size.z, bb.size.x))
	return 0.8 * float(DogKinds.full(String(b.get_meta("kind", "ginger")))["size"])

## How far the lens stands so a dog of this height fills FRONT_H of the screen (held upright: so the
## turning dog fills about 0.62 of the screen's WIDTH).
func _dist_for(i: int) -> float:
	var s := screen()
	if s.y > s.x:
		var hfov := 2.0 * atan(tan(deg_to_rad(FOV * 0.5)) * s.x / s.y)
		var wide := maxf(float(lens[i]) * 0.62, float(heights[i]) * 0.8)
		return wide / (2.0 * tan(hfov * 0.5) * 0.62)
	return float(heights[i]) / (2.0 * tan(deg_to_rad(FOV * 0.5)) * FRONT_H)

## The screen's size (the controls' own size, so a test can set it), and a world point on it.
func screen() -> Vector2:
	if ui and ui.size.x > 1.0:
		return ui.size
	return get_viewport().get_visible_rect().size

func px(p: Vector3) -> Vector2:
	var s := screen()
	var pc := cam.global_transform.affine_inverse() * p
	var z := maxf(-pc.z, 0.01)
	var th := tan(deg_to_rad(cam.fov * 0.5))
	return Vector2((pc.x / z / (th * s.x / s.y) + 1.0) * 0.5 * s.x, (1.0 - pc.y / z / th) * 0.5 * s.y)

## The mat's radius under the dog in front (its paws on it as it turns).
func mat_r(i: int) -> float:
	return maxf(float(lens[i]) * 0.46, float(heights[i]) * 0.5)

## The lens (brief 133): at the dog's own distance, aimed so the mat's near edge sits just above the
## marks; if the dog's head would then reach the dots at the top, it stands further back.
func _aim(hf: float, mr: float) -> void:
	var s := screen()
	var target: float = ui.marks_rect().position.y - 8.0 if ui else s.y * 0.62
	var top_min := 34.0
	for pass_i in 2:
		var lo := -hf
		var hi := hf * 1.5
		for it in 12:
			var ay := (lo + hi) * 0.5
			cam.position = Vector3(0, hf * 0.66, _cam_d)
			cam.look_at(Vector3(0, ay, 0), Vector3.UP)
			if px(Vector3(0, 0, mr)).y > target:
				hi = ay
			else:
				lo = ay
		var top := px(Vector3(0, hf * 1.04, 0)).y
		if top >= top_min or pass_i == 1:
			break
		_cam_d *= clampf((target - top) / maxf(1.0, target - top_min), 1.0, 2.0)

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.93, 0.86, 0.74)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.95, 0.9, 0.84)
	e.ambient_light_energy = 0.42
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	we.environment = e
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-40, 22, 0)     # from in front and above: faces lit
	sun.light_energy = 0.6
	sun.light_color = Color(1.0, 0.93, 0.82)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.4
	sun.directional_shadow_max_distance = 8.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)
	_sun = sun

## The hall (brief 133): boards underfoot, a wall with a skirting, a peg rail with leads, a basket, the
## door. TWO meshes with the colour in the vertices and no shadow: the wood and the things (fixed), and
## the wall's plaster, whose tint leans away from the coat in front (lighter behind a dark dog, darker
## behind a pale one) so every dog keeps its outline. Before: ~28 meshes (one per colour), each drawn
## again for the sun's shadow. The floor is a calm wood, less saturated than any coloured coat.
const WOOD := Color(0.36, 0.33, 0.30)
const WALL_LIGHT := Color(0.86, 0.80, 0.69)
const WALL_MID := Color(0.47, 0.50, 0.46)
const WALL_DEEP := Color(0.27, 0.31, 0.30)
const MAT_LIGHT := Color(0.70, 0.68, 0.62)
const MAT_DARK := Color(0.30, 0.40, 0.34)
const WALL_Z := -3.0
const RAIL_Y := 0.62
const LEAD_X0 := -1.75
const LEAD_DX := 0.2
var _wall: MeshInstance3D
var _sun: DirectionalLight3D
var _leads: MeshInstance3D
var _hide_front := false
var outline := {}
var hall_tris := 0

func _hall() -> void:
	var g := Node3D.new()
	g.name = "Hall"
	add_child(g)
	var VC := preload("res://kinds/vc_mesh.gd")
	var m = VC.new()
	m.box(Vector3(16, 0.1, 12), Vector3(0, -0.05, -2.5), WOOD)
	for i in 14:
		# the boards: thin darker joins running away from the lens
		m.box(Vector3(0.012, 0.004, 12), Vector3(-6.5 + i * 0.7 + 1.6, 0.001, -2.5), WOOD.darkened(0.2))
	var wz := WALL_Z
	m.box(Vector3(16, 0.14, 0.05), Vector3(0, 0.07, wz + 0.07), Color(0.36, 0.25, 0.17))
	m.box(Vector3(16, 0.035, 0.04), Vector3(0, 1.36, wz + 0.06), Color(0.42, 0.3, 0.2))
	# the peg rail and the leads hanging from it, each its own colour (whole in the frame for every dog)
	# the leads are their own mesh: held sideways they hang to the left of the dog in front, clear of every
	# dog; held upright the frame is too narrow for them and they are not drawn (never cut by the edge)
	var VCl := preload("res://kinds/vc_mesh.gd")
	var lm = VCl.new()
	lm.box(Vector3(LEAD_DX * 4.0 + 0.3, 0.08, 0.05), Vector3(LEAD_X0 + LEAD_DX * 2.0, RAIL_Y, wz + 0.08), Color(0.36, 0.24, 0.15))
	var leads := [Color(0.85, 0.2, 0.2), Color(0.15, 0.4, 0.85), Color(0.2, 0.62, 0.3), Color(0.95, 0.72, 0.15), Color(0.6, 0.3, 0.7)]
	for i in leads.size():
		var x := LEAD_X0 + i * LEAD_DX
		lm.sphere(0.026, Vector3(x, RAIL_Y, wz + 0.13), Color(0.32, 0.21, 0.13), Vector3.ONE, 6, 3)
		var ln := 0.3 + 0.06 * float(i % 3)
		lm.box(Vector3(0.022, ln, 0.018), Vector3(x - 0.02, RAIL_Y - ln * 0.5, wz + 0.15), leads[i])
		lm.box(Vector3(0.022, ln * 0.82, 0.018), Vector3(x + 0.03, RAIL_Y - ln * 0.41, wz + 0.15), (leads[i] as Color).darkened(0.15))
		lm.box(Vector3(0.07, 0.03, 0.02), Vector3(x + 0.005, RAIL_Y - ln * 0.98, wz + 0.15), Color(0.75, 0.7, 0.62))
	_leads = lm.commit(g, "HallLeads")
	# the front door to the right, blue, a brass knob, a small window above
	m.box(Vector3(1.05, 2.15, 0.06), Vector3(2.4, 1.075, wz + 0.04), Color(0.28, 0.44, 0.6))
	m.box(Vector3(1.2, 0.08, 0.08), Vector3(2.4, 2.18, wz + 0.05), Color(0.9, 0.88, 0.82))
	m.sphere(0.04, Vector3(2.05, 1.0, wz + 0.1), Color(0.88, 0.7, 0.3), Vector3.ONE, 6, 3)
	m.box(Vector3(0.6, 0.35, 0.02), Vector3(2.4, 1.75, wz + 0.08), Color(0.86, 0.9, 0.93))
	# the basket (wicker, a red cushion) to the left, by the wall
	m.cyl(0.55, 0.26, Vector3(-2.3, 0.13, -2.2), Color(0.62, 0.47, 0.3), 0.6, 20)
	m.cyl(0.62, 0.07, Vector3(-2.3, 0.28, -2.2), Color(0.52, 0.38, 0.24), 0.62, 20)
	m.cyl(0.5, 0.08, Vector3(-2.3, 0.27, -2.2), Color(0.7, 0.3, 0.27), 0.5, 16)
	# a runner rug toward the door
	m.box(Vector3(1.0, 0.01, 2.4), Vector3(2.4, 0.005, -1.7), Color(0.55, 0.32, 0.27))
	m.commit(g, "HallWood")
	var w = VC.new()
	w.box(Vector3(16, 9.0, 0.1), Vector3(0, 4.5, wz), Color.WHITE)    # tall: its top edge never shows, even upright
	_wall = w.commit(g, "HallWall", wall_of(DogKinds.FIRST))
	hall_tris = m.tris() + w.tris() + lm.tris()
	# the small round mat under the dog in front (its own mesh: it grows and shrinks with the dog)
	var mm = VC.new()
	mm.cyl(1.0, 0.016, Vector3(0, 0.008, 0), Color.WHITE, -1.0, 32)
	_mat = mm.commit(self, "Mat", _mat_for(DogKinds.FIRST))

## A coat's lightness as the eye sees it (relative luminance of the coat and its pale parts).
static func coat_lum(id: String) -> float:
	var col: Dictionary = DogKinds.full(id)["col"]
	var c: Color = (col["base"] as Color).lerp(col["under"], 0.25)
	return _rl(c)

static func _rl(c: Color) -> float:
	var l := c.srgb_to_linear()
	return 0.2126 * l.r + 0.7152 * l.g + 0.0722 * l.b

static func _contrast(a: float, b: float) -> float:
	return (maxf(a, b) + 0.05) / (minf(a, b) + 0.05)

## The wall behind this coat: of the mid sage, the light cream and the deep green-grey, the one whose
## WORSE contrast with the coat's two colours (its main colour and its pale parts) is best.
func _wall_for(id: String) -> Color:
	if _force_wall is Color:
		return _force_wall
	return wall_of(id)

static func wall_of(id: String) -> Color:
	var kw := String(DogKinds.full(id).get("wall", ""))
	if WALLS.has(kw):
		return WALLS[kw]
	var col: Dictionary = DogKinds.full(id)["col"]
	var lb := _rl(col["base"])
	var lu := _rl(col["under"])
	var best := WALL_MID
	var bv := -1.0
	for w in [WALL_MID, WALL_LIGHT, WALL_DEEP]:
		var lw := _rl(w)
		var v := minf(_contrast(lb, lw), _contrast(lu, lw) * 0.8 + 0.2)
		if v > bv + 0.05:
			bv = v
			best = w
	return best

static func _mat_for(id: String) -> Color:
	var l := coat_lum(id)
	return MAT_LIGHT if _contrast(l, _rl(MAT_LIGHT)) >= _contrast(l, _rl(MAT_DARK)) else MAT_DARK

## Where a dog stands for a place in the row (off: 0 the front, +-1 a neighbour, beyond: off screen),
## in the lens's own measure (d is how far the lens stands from the front dog).
func _spot(off: float, d: float) -> Array:
	var a := absf(off)
	var sg := signf(off)
	var dn := d * 1.5
	var s := screen()
	var half_w := dn * tan(deg_to_rad(FOV * 0.5)) * s.x / maxf(1.0, s.y)
	var side := Vector3(sg * (SIDE_X if s.x >= s.y else 1.6) * half_w, 0, -(dn - d))
	var away := Vector3(sg * 1.5 * half_w, 0, -(dn - d))
	if a <= 1.0:
		return [Vector3.ZERO.lerp(side, a), a]
	return [side.lerp(away, minf(a - 1.0, 1.0)), 1.0]

func _place(dt: float) -> void:
	var d := _cam_d
	var vis_h := 2.0 * tan(deg_to_rad(FOV * 0.5)) * d * 1.5
	for i in holders.size():
		var off := float(i) - slide
		var h: Node3D = holders[i]
		var sp: Array = _spot(off, d)
		var pos: Vector3 = sp[0]
		var side_k: float = sp[1]
		# a neighbour is never taller than SIDE_H of the screen; a smaller one keeps its true size
		var sn := minf(1.0, SIDE_H * vis_h / float(heights[i]))
		# and never longer than a fifth of the screen's width (so it stays clear of the arrow discs)
		var vis_w := vis_h * screen().x / maxf(1.0, screen().y)
		sn = minf(sn, 0.2 * vis_w / float(lens[i]))
		h.scale = Vector3.ONE * lerpf(1.0, sn, side_k)
		var vx := (pos.x - float(_last_x[i])) / maxf(dt, 0.001) if dt > 0.0 else 0.0
		_last_x[i] = pos.x
		h.position = pos
		h.set_meta("vx", vx)
		var face := PI
		if i == index and absf(off) < 0.3:
			face = PI + sin(t * 0.45) * 0.6 + _spin
		else:
			face = PI + clampf(-off * 0.5, -0.6, 0.6)
		# on the move: turn toward where it trots
		var mv := clampf(absf(vx) / maxf(0.4 * d, 0.05), 0.0, 1.0)
		if mv > 0.05:
			face = lerp_angle(face, -PI * 0.5 * signf(vx), mv * 0.85)
		h.rotation.y = face
		h.visible = absf(off) < 1.9 and not (_hide_front and i == index)

func _process(dt: float) -> void:
	t += dt
	_bark_t = maxf(0.0, _bark_t - dt)
	_input_stick(dt)
	slide = lerpf(slide, float(index), 1.0 - exp(-dt * 9.0))
	settle_t = settle_t + dt if absf(slide - index) < 0.05 else 0.0
	_cam_d = lerpf(_cam_d, _dist_for(index), 1.0 - exp(-dt * 4.0)) if dt > 0.0 else _dist_for(index)
	_trick_t = _trick_t + dt if settle_t > 0.0 else 0.0
	var tr := fposmod(_trick_t, 7.0)
	_spin = 0.0
	if ids[index] == "tiny_fluffy" and tr > 4.0 and tr < 5.3:
		_spin = TAU * smoothstep(4.0, 5.3, tr)
	_place(dt)
	# the full body for the one in front, once the row has settled on it
	var k: String = ids[index]
	if settle_t > 0.25 and not full_bodies.has(k):
		var fb: Node3D = load("res://kinds/kind_body.gd").make_dog(k, false)
		holders[index].add_child(fb)
		full_bodies[k] = fb
	for i in ids.size():
		var cb: Node3D = cheap_bodies[i]
		var fb = full_bodies.get(ids[i], null)
		var use_full: bool = fb != null and i == index and settle_t > 0.25
		cb.visible = not use_full
		if fb:
			(fb as Node3D).visible = use_full
		var b: Node3D = fb if use_full else cb
		if not holders[i].visible:
			continue
		_animate(b, i, dt)
	# the mat under the front dog, and the wall and the mat in the colours that flatter its coat
	var hf := float(heights[index])
	var mr := mat_r(index)
	_mat.scale = _mat.scale.lerp(Vector3(mr, 1.0, mr), 1.0 - exp(-dt * 6.0))
	var kk := 1.0 - exp(-dt * 4.0) if dt > 0.0 else 1.0
	var wm := _wall.mesh.surface_get_material(0) as StandardMaterial3D
	wm.albedo_color = wm.albedo_color.lerp(_wall_for(ids[index]), kk)
	var mm := _mat.mesh.surface_get_material(0) as StandardMaterial3D
	mm.albedo_color = mm.albedo_color.lerp(_mat_for(ids[index]), kk)
	_leads.visible = screen().x >= screen().y
	# the lens: the front dog about half the screen's height, its mat ending above the marks
	_aim(hf, maxf(mr, _mat.scale.x))

## Alive: a wag, a sit now and then, a blink; the one in front looks at you, tilts its head and,
## every seven seconds, does its trick.
func _animate(b: Node3D, i: int, dt: float) -> void:
	var front := i == index and absf(slide - index) < 0.3
	var ph := float(i) * 1.7
	var vx := float(holders[i].get_meta("vx", 0.0))
	var moving := absf(vx) > 0.05
	var sit := fposmod(t * 0.13 + ph * 0.2, 1.0) < 0.38 and not front and not moving
	var ch := {"tail_height": 0.6 if front else 0.25, "tail_wag": 1.0 if front else 0.45, "tail_rate": 6.0 if front else 3.0,
		"blink": 1.0 if fposmod(t + ph, 3.7) < 0.12 else 0.0, "ear_alert": 1.0 if front else 0.0}
	var speed := absf(vx) / maxf(holders[i].scale.x, 0.05) if moving else 0.0
	var trick := ""
	if front:
		ch["look"] = cam.global_position
		ch["head_tilt"] = sin(t * 0.9) * 0.32 if fposmod(t, 6.0) < 3.5 else 0.0
		ch["eye_happy"] = 0.5 if picked != "" else 0.0
		var tr := fposmod(_trick_t, 7.0)
		if tr > 4.0 and tr < 5.8:
			trick = trick_of(ids[i])
			var w := sin((tr - 4.0) / 1.8 * PI)
			match trick:
				"stretch":
					ch["bow"] = w
				"talk":
					ch["look"] = cam.global_position + Vector3(0, 1.2, 0)
					b.set("jaw_open", 0.35 + 0.35 * sin(t * 15.0))
				"prance":
					speed = 1.3
					ch["tail_height"] = 1.0
				"spin":
					speed = 1.0
				"bow":
					ch["bow"] = w
				"sit":
					sit = true
					ch["head_tilt"] = 0.4 * w
	else:
		ch["look"] = holders[index].global_position + Vector3(0, 0.4, 0)
	b.set_channels(ch)
	if _bark_t > 0.0 and front and _bark_t > 0.55:
		b.do_bark()
	b.animate(dt, speed, 0.8 if front else 0.4, sit, false, false)
	if trick != "talk" and b.get("jaw_open") != null and front:
		b.set("jaw_open", 0.0)

## Each kind's one trick: the sausage dog stretches long, the husky talks, the poodle prances, the tiny
## one spins; the rest play bow (the lively) or sit and tilt their heads (the rest).
static func trick_of(id: String) -> String:
	match id:
		"sausage": return "stretch"
		"husky": return "talk"
		"poodle": return "prance"
		"tiny_fluffy": return "spin"
	var tm := DogKinds.temper(id)
	return "bow" if float(tm["lively"]) >= 0.75 else "sit"

## How it is, for the three marks under the dog: lively, bold, cuddly, each 1 to 3.
static func marks_of(id: String) -> Array:
	var tm := DogKinds.temper(id)
	var out := []
	for key in ["lively", "bold", "friendly"]:
		out.append(clampi(roundi(float(tm[key]) * 3.0), 1, 3))
	return out

func step(d: int) -> void:
	index = clampi(index + d, 0, ids.size() - 1)

func choose() -> void:
	picked = ids[index]
	KindsDress.save_choice(picked)
	_bark_t = 0.6
	chosen.emit(picked)
	if next_scene != "" and get_parent() == get_tree().root:
		get_tree().create_timer(0.9).timeout.connect(func(): get_tree().change_scene_to_file(next_scene))

func current() -> String:
	return ids[index]

# ---- input: swipe or drag, the stick or the arrows, the big button (or Enter, Space, pad A)
func _input_stick(dt: float) -> void:
	var x := Input.get_axis("move_left", "move_right")
	if absf(x) > 0.5:
		if _stick_hold <= 0.0:
			step(1 if x > 0.0 else -1)
			_stick_hold = 0.32
		_stick_hold -= dt
	else:
		_stick_hold = 0.0

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch or ev is InputEventMouseButton:
		var pressed: bool = ev.pressed
		var px: float = ev.position.x
		if pressed:
			_drag_x = px
			_drag_moved = 0.0
		elif _drag_x >= 0.0:
			var dx := px - _drag_x
			if absf(dx) > 40.0:
				step(-1 if dx > 0.0 else 1)
			elif absf(dx) < 12.0:
				# a tap on a dog to one side brings it to the front
				var w := get_viewport().get_visible_rect().size.x
				var rel := (px - w * 0.5) / (w * 0.5)
				if absf(rel) > 0.35 and _drag_moved < 12.0:
					step(1 if rel > 0.0 else -1)
			_drag_x = -1.0
	elif ev is InputEventScreenDrag or ev is InputEventMouseMotion:
		if _drag_x >= 0.0:
			_drag_moved = maxf(_drag_moved, absf(ev.position.x - _drag_x))
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		if ev.physical_keycode in [KEY_ENTER, KEY_SPACE, KEY_KP_ENTER]:
			choose()
	elif ev is InputEventJoypadButton and ev.pressed and ev.button_index == JOY_BUTTON_A:
		choose()

func _make_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	ui = ChooseUi.new()
	ui.owner_node = self
	ui.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui.mouse_filter = Control.MOUSE_FILTER_PASS
	layer.add_child(ui)

func state() -> Dictionary:
	return {"place": "choose", "kind": current(), "index": index, "kinds": ids, "picked": picked, "saved": KindsDress.saved(),
		"full_built": full_bodies.keys(), "buttons": ui.rects() if ui else {}}

## The outline measure (brief 133, the real game in a browser): for every kind, the frame WITH the dog
## in front and the frame WITHOUT it (the sun's shadow off, nothing moving); along the dog's outline
## the contrast between the dog (one pixel in) and what is behind it there (the second frame), as
## (L1 + 0.05) / (L2 + 0.05) of relative luminance. Kept per kind: the median and the fifth worst in 20.
func outline_measure(only: Array = [], all_walls := false) -> void:
	outline = {"running": true, "kinds": {}}
	_force_wall = null
	var had := _sun.shadow_enabled
	_sun.shadow_enabled = false
	for i in ids.size():
		if only.size() > 0 and not only.has(ids[i]):
			continue
		if all_walls:
			# brief 133: the same kind against each of the three walls (to choose its wall as data)
			var row := {}
			for wn in WALLS:
				_force_wall = WALLS[wn]
				await _outline_one(i)
				row[wn] = outline["kinds"][ids[i]].get("median", 0.0)
			_force_wall = null
			outline["kinds"][ids[i]] = row
			continue
		await _outline_one(i)
	_sun.shadow_enabled = had
	outline["running"] = false

var _force_wall = null
const WALLS := {"mid": WALL_MID, "light": WALL_LIGHT, "deep": WALL_DEEP}

func _outline_one(i: int) -> void:
		index = i
		slide = float(i)
		settle_t = 1.0
		_cam_d = _dist_for(i)
		(_wall.mesh.surface_get_material(0) as StandardMaterial3D).albedo_color = _wall_for(ids[i])
		(_mat.mesh.surface_get_material(0) as StandardMaterial3D).albedo_color = _mat_for(ids[i])
		_mat.scale = Vector3(mat_r(i), 1.0, mat_r(i))
		await get_tree().process_frame
		await get_tree().process_frame
		set_process(false)
		await RenderingServer.frame_post_draw
		var a := get_viewport().get_texture().get_image()
		_hide_front = true
		holders[i].visible = false
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		var b := get_viewport().get_texture().get_image()
		_hide_front = false
		holders[i].visible = true
		set_process(true)
		outline["kinds"][ids[i]] = _outline_of(a, b)

func _outline_of(a: Image, b: Image) -> Dictionary:
	var w := a.get_width() / 2
	var h := a.get_height() / 2
	a.resize(w, h, Image.INTERPOLATE_NEAREST)
	b.resize(w, h, Image.INTERPOLATE_NEAREST)
	var m := PackedByteArray()
	m.resize(w * h)
	for y in h:
		for x in w:
			var ca := a.get_pixel(x, y)
			var cb := b.get_pixel(x, y)
			if absf(ca.r - cb.r) + absf(ca.g - cb.g) + absf(ca.b - cb.b) > 0.06:
				m[y * w + x] = 1
	var cs := PackedFloat32Array()
	for y in range(1, h - 1):
		for x in range(1, w - 1):
			if m[y * w + x] == 0:
				continue
			for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
				if m[(y + d.y) * w + x + d.x] == 0:
					var ix := clampi(x - d.x, 0, w - 1)
					var iy := clampi(y - d.y, 0, h - 1)
					var inner := a.get_pixel(ix, iy) if m[iy * w + ix] == 1 else a.get_pixel(x, y)
					var behind := b.get_pixel(x, y)
					cs.append(_contrast(_rl(inner), _rl(behind)))
					break
	if cs.size() < 10:
		return {"edge_px": cs.size()}
	cs.sort()
	return {"median": snappedf(cs[cs.size() / 2], 0.01), "p25": snappedf(cs[cs.size() / 4], 0.01), "edge_px": cs.size(), "wall": _wall_for(ids[index]).to_html(false)}

func _bridge() -> void:
	Bridge.handle("state", func(_a): return state())
	Bridge.handle("outline_start", func(a):
		if a is Dictionary:
			outline_measure(a.get("only", []), bool(a.get("walls", false)))
		else:
			outline_measure(a if a is Array else [])
		return {"started": true})
	Bridge.handle("outline_result", func(_a): return outline)
	Bridge.handle("choose_step", func(a):
		step(int(a) if (a is float or a is int) else 1)
		return state())
	Bridge.handle("choose_go", func(_a):
		var n := next_scene
		next_scene = ""
		choose()
		next_scene = n
		return state())


## The controls, drawn: two big soft arrows at the sides, one big round button under the dog
## (a paw in a ring). Every target well over 48 px. Taps on them act; the rest of the screen swipes.
class ChooseUi extends Control:
	var owner_node: Node
	const GOLD := Color(0.98, 0.74, 0.25)
	const INK := Color(0.33, 0.2, 0.1)

	const MARK_R := 16.0      # each mark 32 px tall (brief 133: at least 28 on 844 x 390)
	const MARK_GAP := 104.0

	func rects() -> Dictionary:
		var s := size
		var r := clampf(minf(s.x, s.y) * 0.11, 34.0, 60.0)
		var ch := Rect2(s.x * 0.5 - r, s.y - r * 2.0 - 12.0, r * 2.0, r * 2.0)
		var ay := s.y * 0.5 - r if s.x >= s.y else ch.position.y
		return {"choose": ch, "left": Rect2(10, ay, r * 1.6, r * 2.0), "right": Rect2(s.x - 10 - r * 1.6, ay, r * 1.6, r * 2.0)}

	## The row of three marks, under the mat and over the button (with their dots).
	func marks_rect() -> Rect2:
		var c: Rect2 = rects()["choose"]
		var my := c.position.y - 10.0 - MARK_R
		return Rect2(size.x * 0.5 - MARK_GAP - 18.0 - MARK_R, my - MARK_R, MARK_GAP * 2.0 + MARK_R * 2.0 + 52.0, MARK_R * 2.0)

	func _ready() -> void:
		resized.connect(queue_redraw)

	func _process(_dt: float) -> void:
		queue_redraw()

	func _gui_input(ev: InputEvent) -> void:
		var p := Vector2(-1, -1)
		if ev is InputEventScreenTouch and ev.pressed:
			p = ev.position
		elif ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
			p = ev.position
		if p.x < 0.0:
			return
		var rr := rects()
		if (rr["choose"] as Rect2).grow(8).has_point(p):
			owner_node.choose()
			accept_event()
		elif (rr["left"] as Rect2).grow(8).has_point(p):
			owner_node.step(-1)
			accept_event()
		elif (rr["right"] as Rect2).grow(8).has_point(p):
			owner_node.step(1)
			accept_event()

	# brief 133: the whole of the controls is ONE mesh of coloured triangles, drawn with ONE call (each
	# draw_circle and draw_line was its own draw call: about 60 for the button, the marks and the dots)
	var _tv := PackedVector2Array()
	var _tc := PackedColorArray()
	var _mesh := ArrayMesh.new()

	func _tri(a: Vector2, b: Vector2, c: Vector2, col: Color) -> void:
		_tv.append_array([a, b, c])
		_tc.append_array([col, col, col])

	func _fan(c: Vector2, r: float, col: Color, seg := 24) -> void:
		for q in seg:
			var a0 := TAU * q / seg
			var a1 := TAU * (q + 1) / seg
			_tri(c, c + Vector2(cos(a0), sin(a0)) * r, c + Vector2(cos(a1), sin(a1)) * r, col)

	func _ring(c: Vector2, r: float, w: float, col: Color, seg := 32) -> void:
		for q in seg:
			var a0 := TAU * q / seg
			var a1 := TAU * (q + 1) / seg
			var d0 := Vector2(cos(a0), sin(a0))
			var d1 := Vector2(cos(a1), sin(a1))
			_tri(c + d0 * (r - w * 0.5), c + d0 * (r + w * 0.5), c + d1 * (r + w * 0.5), col)
			_tri(c + d0 * (r - w * 0.5), c + d1 * (r + w * 0.5), c + d1 * (r - w * 0.5), col)

	func _seg(a: Vector2, b: Vector2, w: float, col: Color) -> void:
		var n := (b - a).normalized().orthogonal() * w * 0.5
		_tri(a - n, a + n, b + n, col)
		_tri(a - n, b + n, b - n, col)
		_fan(a, w * 0.5, col, 6)
		_fan(b, w * 0.5, col, 6)

	func _poly(pts: PackedVector2Array, col: Color) -> void:
		var ix := Geometry2D.triangulate_polygon(pts)
		for t in range(0, ix.size(), 3):
			_tri(pts[ix[t]], pts[ix[t + 1]], pts[ix[t + 2]], col)

	func _draw() -> void:
		_tv.clear()
		_tc.clear()
		var rr := rects()
		var c: Rect2 = rr["choose"]
		var ctr := c.get_center()
		var r := c.size.x * 0.5
		var pulse := 1.0 + 0.04 * sin(Time.get_ticks_msec() * 0.005)
		_fan(ctr + Vector2(0, 4), r * pulse, Color(0, 0, 0, 0.18), 40)
		_fan(ctr, r * pulse, GOLD, 40)
		_ring(ctr, r * pulse - 3.0, 3.0, Color(1, 1, 1, 0.8), 40)
		# a paw print: a pad and four toes
		var k := r * 0.016
		_fan(ctr + Vector2(0, 9) * k * 1.4, 15.0 * k, INK, 20)
		for tp in [Vector2(-16, -8), Vector2(-6, -18), Vector2(6, -18), Vector2(16, -8)]:
			_fan(ctr + tp * k * 1.4, 6.5 * k, INK, 12)
		# how it is, in pictures: a bouncing ball (lively), a star (bold), a heart (cuddly), 1 to 3 dots each
		var mk: Array = owner_node.marks_of(owner_node.current())
		var my := marks_rect().get_center().y
		var g := MARK_R / 15.0
		for m in 3:
			var gx := size.x * 0.5 + (float(m) - 1.0) * MARK_GAP - 18.0
			var ic := Vector2(gx, my)
			_fan(ic, MARK_R, Color(1, 1, 1, 0.78), 24)
			match m:
				0:
					_fan(ic + Vector2(2, 1) * g, 6.5 * g, Color(0.9, 0.42, 0.2), 14)
					_seg(ic + Vector2(-10, -2) * g, ic + Vector2(-5, -2) * g, 2.0, INK)
					_seg(ic + Vector2(-11, 3) * g, ic + Vector2(-6, 3) * g, 2.0, INK)
					_ring(ic + Vector2(2, 1) * g, 6.5 * g, 1.5, INK, 16)
				1:
					var st := PackedVector2Array()
					for q in 10:
						var a2 := -PI * 0.5 + q * TAU / 10.0
						st.append(ic + Vector2(cos(a2), sin(a2)) * (9.0 if q % 2 == 0 else 4.0) * g)
					_poly(st, GOLD.darkened(0.1))
					for q in 10:
						_seg(st[q], st[(q + 1) % 10], 1.5, INK)
				2:
					var hc := Color(0.88, 0.3, 0.38)
					_fan(ic + Vector2(-3.6, -2.5) * g, 4.6 * g, hc, 12)
					_fan(ic + Vector2(3.6, -2.5) * g, 4.6 * g, hc, 12)
					_tri(ic + Vector2(-8.0, -1.0) * g, ic + Vector2(8.0, -1.0) * g, ic + Vector2(0, 8.5) * g, hc)
			for q in 3:
				var on2: bool = q < int(mk[m])
				_fan(ic + Vector2(24.0 + q * 12.0, 0), 4.5 if on2 else 3.5, Color(INK, 0.9 if on2 else 0.22), 10)
		# the arrows: soft discs with a chevron, dimmed at the end of the row
		var n: int = owner_node.ids.size()
		var i: int = owner_node.index
		for side in ["left", "right"]:
			var b: Rect2 = rr[side]
			var on := (i > 0) if side == "left" else (i < n - 1)
			var cc := b.get_center()
			var rad := b.size.y * 0.42
			_fan(cc, rad, Color(1, 1, 1, 0.55 if on else 0.18), 28)
			var d := -1.0 if side == "left" else 1.0
			var ca := Color(INK, 0.9 if on else 0.3)
			_seg(cc + Vector2(-d * rad * 0.25, -rad * 0.45), cc + Vector2(d * rad * 0.3, 0), 7.0, ca)
			_seg(cc + Vector2(d * rad * 0.3, 0), cc + Vector2(-d * rad * 0.25, rad * 0.45), 7.0, ca)
		# little dots for where in the row you are
		var w := 10.0 * n
		for j in n:
			var dp := Vector2(size.x * 0.5 - w * 0.5 + 10.0 * j + 5.0, 18.0)
			_fan(dp, 4.0 if j == i else 2.5, Color(INK, 0.85 if j == i else 0.35), 8)
		_mesh.clear_surfaces()
		var arrays := []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = _tv
		arrays[Mesh.ARRAY_COLOR] = _tc
		_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		draw_mesh(_mesh, null)
