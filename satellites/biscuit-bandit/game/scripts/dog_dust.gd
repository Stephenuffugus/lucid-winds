extends MultiMeshInstance3D
class_name DogDust
## Paw dust (step 10): every puff of every paw in ONE draw call. A tiny particle
## set of our own on a MultiMesh of N soft round quads that face the camera; the
## dog spawns puffs (a scrabble, a skid, a run's footfalls, a landing), coloured
## by the ground under her (`dog.ground_kind()`, the plan's part 4). Indoors on
## carpet nothing; on tile and wood a faint haze; grass throws green flecks.
## About 2 x N triangles, no shadow, unshaded.
## Brief 127 (dust you can SEE on any ground): every puff is TWO-TONED (a light
## core and a darker rim, from one texture), so it shows on dark and pale ground
## alike; the tone is chosen against the ground (darker scuffs on pale tile and
## wood, light dust on the street); grass throws green flecks that fall back,
## gravel a spray of grit, a puddle a splash of drops; a skid leaves MARKS lying
## flat on the ground that fade in about two seconds. Still ONE draw call.

const N := 64
const GROUND := {
	"pavement": Color(0.97, 0.93, 0.85, 0.85),
	"cobble": Color(0.96, 0.9, 0.8, 0.85),
	"gravel": Color(0.9, 0.8, 0.64, 0.85),
	"grass": Color(0.42, 0.66, 0.22, 1.0),
	"wood": Color(0.42, 0.3, 0.2, 0.6),
	"tile": Color(0.5, 0.46, 0.42, 0.55),
	"puddle": Color(0.86, 0.94, 1.0, 0.95),
	"water": Color(0.86, 0.94, 1.0, 0.95),
	"carpet": Color(0, 0, 0, 0),
}
## the bits thrown with the dust: [colour, how many per puff, size, gravity] by ground
const BITS := {
	"grass": [Color(0.3, 0.55, 0.16, 1.0), 2, 0.055, 7.0],
	"gravel": [Color(0.36, 0.33, 0.3, 1.0), 2, 0.035, 9.0],
	"puddle": [Color(0.75, 0.88, 1.0, 1.0), 3, 0.045, 8.0],
	"water": [Color(0.75, 0.88, 1.0, 1.0), 3, 0.045, 8.0],
}
## a skid's mark on the ground, by ground (a darker smear; none on grass's flecks)
const MARK := {
	"pavement": Color(0.3, 0.27, 0.24, 0.45),
	"cobble": Color(0.3, 0.27, 0.24, 0.45),
	"gravel": Color(0.4, 0.33, 0.25, 0.6),
	"grass": Color(0.22, 0.38, 0.12, 0.55),
	"wood": Color(0.25, 0.17, 0.1, 0.4),
	"tile": Color(0.35, 0.32, 0.3, 0.35),
	"puddle": Color(0.2, 0.25, 0.3, 0.4),
	"water": Color(0.2, 0.25, 0.3, 0.4),
}
## Brief 133, DUST THAT BELONGS TO THE HOUR: the puffs are drawn unshaded (one draw call, no light
## passes), so they carry the light themselves: the part of day (group `day_listener`,
## on_day_part(part, fade): LIGHT below, eased over the fade) times their own colour, and inside a
## lamp's pool (group `lamp`, its `colour` and `reach` as metas, `on` true) the lamp's warmth added
## by how near its foot they rise. At night a puff is a dim blue-grey breath of the ground, never a
## white blob; under a lamp it is warm. With no clock (the drawer's places) it stays the midday colour.
const LIGHT := {
	"morning": Color(0.93, 0.89, 0.82),
	"midday": Color(1.0, 1.0, 1.0),
	"evening": Color(0.74, 0.6, 0.46),
	"night": Color(0.13, 0.16, 0.24),
	"dream": Color(0.32, 0.3, 0.42),
}
const LAMP_K := 0.85                # how much of a lamp's colour a puff at its foot catches
var part := "midday"
var light_now := Color(1, 1, 1)
var _light_from := Color(1, 1, 1)
var _light_t := 1.0
var _light_len := 0.0
func on_day_part(p: String, fade_seconds: float) -> void:
	if not LIGHT.has(p):
		return
	part = p
	_light_from = light_now
	_light_len = maxf(fade_seconds, 0.0)
	_light_t = 0.0
	if _light_len <= 0.0:
		light_now = LIGHT[p]
		_light_t = 1.0

## The light a puff rising at p catches (the hour, plus any lamp's pool it stands in).
func light_at(p: Vector3) -> Color:
	var c := light_now
	if not is_inside_tree():
		return c
	for n in get_tree().get_nodes_in_group("lamp"):
		if not (n is Node3D) or (n.has_meta("on") and not bool(n.get_meta("on"))):
			continue
		var reach := float(n.get_meta("reach")) if n.has_meta("reach") else 5.0
		var lp: Vector3 = (n as Node3D).global_position
		var d := Vector2(p.x - lp.x, p.z - lp.z).length()
		if d >= reach:
			continue
		var w := 1.0 - d / reach
		w *= w
		var lc: Color = n.get_meta("colour") if n.has_meta("colour") else Color(1.0, 0.86, 0.6)
		c = Color(c.r + lc.r * LAMP_K * w, c.g + lc.g * LAMP_K * w, c.b + lc.b * LAMP_K * w)
	return Color(minf(c.r, 1.1), minf(c.g, 1.1), minf(c.b, 1.1))

func _lit(col: Color, p: Vector3) -> Color:
	if part == "midday" and light_now == Color(1, 1, 1) and not (is_inside_tree() and get_tree().has_group("lamp")):
		return col
	var l := light_at(p)
	return Color(col.r * l.r, col.g * l.g, col.b * l.b, col.a)

var ps: Array = []          # [pos, vel, age, life, size, color, gravity, flat (Vector3: a mark's length and way, or ZERO)]
var spawned := 0            # all puffs ever (tests)
var mm: MultiMesh

func _ready() -> void:
	name = "PawDust"
	add_to_group("day_listener")
	top_level = true
	cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mm = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	var q := QuadMesh.new()
	q.size = Vector2(1, 1)
	mm.mesh = q
	mm.instance_count = N
	mm.visible_instance_count = 0
	multimesh = mm
	var mat := StandardMaterial3D.new()
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	mat.vertex_color_use_as_albedo = true
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.no_depth_test = false
	# brief 127: a light core and a darker rim (the vertex colour is multiplied in)
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.45, 0.72, 0.9, 1.0])
	g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.95), Color(0.42, 0.42, 0.42, 0.9), Color(0.42, 0.42, 0.42, 0.5), Color(0.42, 0.42, 0.42, 0)])
	var tex := GradientTexture2D.new()
	tex.gradient = g
	tex.fill = GradientTexture2D.FILL_RADIAL
	tex.fill_from = Vector2(0.5, 0.5)
	tex.fill_to = Vector2(1.0, 0.5)
	tex.width = 32
	tex.height = 32
	mat.albedo_texture = tex
	material_override = mat
	global_transform = Transform3D()

## One puff at p (world), moving v, `size` metres across at its biggest.
func puff(p: Vector3, v: Vector3, size: float, col: Color, life := 0.55, grav := 1.2) -> void:
	if col.a <= 0.0:
		return
	spawned += 1
	if ps.size() >= N:
		ps.pop_front()
	ps.append([p, v, 0.0, life, size, _lit(col, p), grav, Vector3.ZERO])

## Bits thrown with a puff on this ground (grass flecks, grit, drops): they fly
## up and fall back fast.
func bits(kind: String, p: Vector3, v: Vector3, scale := 1.0) -> void:
	var b = BITS.get(kind, null)
	if b == null:
		return
	for i in int(b[1]):
		var jv := Vector3(randf_range(-0.7, 0.7), randf_range(0.9, 1.8), randf_range(-0.7, 0.7)) * scale
		puff(p, v * 0.6 + jv, float(b[2]) * randf_range(0.8, 1.3) * scale, b[0], randf_range(0.35, 0.55), float(b[3]))

## A mark lying flat on the ground at p along `way` (its length in metres),
## `width` across; it fades over `life` seconds.
func mark(kind: String, p: Vector3, way: Vector3, width: float, life := 2.0) -> void:
	var c = MARK.get(kind, null)
	if c == null or way.length() < 0.02:
		return
	spawned += 1
	if ps.size() >= N:
		ps.pop_front()
	ps.append([Vector3(p.x, p.y - 0.02, p.z), Vector3.ZERO, 0.0, life, width, _lit(c, p), 0.0, Vector3(way.x, 0, way.z)])

func tick(dt: float) -> void:
	global_transform = Transform3D()
	if _light_t < 1.0:
		_light_t = minf(1.0, _light_t + dt / maxf(_light_len, 0.001))
		light_now = _light_from.lerp(LIGHT[part], smoothstep(0.0, 1.0, _light_t))
	var cam := get_viewport().get_camera_3d() if is_inside_tree() else null
	var cb := cam.global_transform.basis if cam else Basis()
	var keep: Array = []
	for q in ps:
		q[2] += dt
		if q[2] >= q[3]:
			continue
		var v: Vector3 = q[1]
		var gr: float = q[6]
		v.y -= gr * dt                      # grit falls back; a puff of dust barely
		v *= maxf(0.0, 1.0 - (3.0 if gr < 3.0 else 0.8) * dt)      # and the air slows it
		if gr >= 3.0 and q[0].y + v.y * dt < q[0].y - 0.5:
			v = Vector3.ZERO
		q[1] = v
		q[0] += v * dt
		keep.append(q)
	ps = keep
	mm.visible_instance_count = ps.size()
	for i in ps.size():
		var q: Array = ps[i]
		var k: float = q[2] / q[3]
		var c: Color = q[5]
		var fl: Vector3 = q[7]
		if fl != Vector3.ZERO:
			# a mark: flat on the ground, stretched along the slide, fading
			var L := fl.length()
			var ax := fl / L
			var side := Vector3(-ax.z, 0, ax.x)
			mm.set_instance_transform(i, Transform3D(Basis(ax * L, side * float(q[4]), Vector3.UP), q[0] + Vector3(0, 0.035, 0)))
			mm.set_instance_color(i, Color(c.r, c.g, c.b, c.a * (1.0 - k * k)))
			continue
		var s: float = q[4] * (0.65 + 0.35 * sqrt(k)) if float(q[6]) < 3.0 else q[4]
		mm.set_instance_transform(i, Transform3D(cb.scaled(Vector3(s, s, s)), q[0]))
		mm.set_instance_color(i, Color(c.r, c.g, c.b, c.a * (1.0 - k * k) * minf(1.0, k * 10.0 + 0.6)))
