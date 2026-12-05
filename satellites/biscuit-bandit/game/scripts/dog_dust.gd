extends MultiMeshInstance3D
class_name DogDust
## Paw dust (step 10): every puff of every paw in ONE draw call. A tiny particle
## set of our own on a MultiMesh of N soft round quads that face the camera; the
## dog spawns puffs (a scrabble, a skid, a run's footfalls, a landing), coloured
## by the ground under her (`dog.ground_kind()`, the plan's part 4). Indoors on
## carpet nothing; on tile and wood a faint haze; grass throws green flecks.
## About 2 x N triangles, no shadow, unshaded.

const N := 48
const GROUND := {
	"pavement": Color(0.76, 0.72, 0.66, 0.55),
	"cobble": Color(0.68, 0.63, 0.56, 0.55),
	"gravel": Color(0.72, 0.61, 0.46, 0.62),
	"grass": Color(0.42, 0.6, 0.27, 0.85),
	"wood": Color(0.82, 0.75, 0.64, 0.22),
	"tile": Color(0.92, 0.9, 0.86, 0.16),
	"carpet": Color(0, 0, 0, 0),
}
var ps: Array = []          # [pos, vel, age, life, size, color]
var spawned := 0            # all puffs ever (tests)
var mm: MultiMesh

func _ready() -> void:
	name = "PawDust"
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
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 1))
	g.set_color(1, Color(1, 1, 1, 0))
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
func puff(p: Vector3, v: Vector3, size: float, col: Color, life := 0.55) -> void:
	if col.a <= 0.0:
		return
	spawned += 1
	if ps.size() >= N:
		ps.pop_front()
	ps.append([p, v, 0.0, life, size, col])

func tick(dt: float) -> void:
	global_transform = Transform3D()
	var cam := get_viewport().get_camera_3d() if is_inside_tree() else null
	var cb := cam.global_transform.basis if cam else Basis()
	var keep: Array = []
	for q in ps:
		q[2] += dt
		if q[2] >= q[3]:
			continue
		var v: Vector3 = q[1]
		v.y -= 1.2 * dt                     # grit falls back; a puff of dust barely
		v *= maxf(0.0, 1.0 - 3.0 * dt)      # and the air slows it
		q[1] = v
		q[0] += v * dt
		keep.append(q)
	ps = keep
	mm.visible_instance_count = ps.size()
	for i in ps.size():
		var q: Array = ps[i]
		var k: float = q[2] / q[3]
		var s: float = q[4] * (0.45 + 0.55 * sqrt(k))
		mm.set_instance_transform(i, Transform3D(cb.scaled(Vector3(s, s, s)), q[0]))
		var c: Color = q[5]
		mm.set_instance_color(i, Color(c.r, c.g, c.b, c.a * (1.0 - k) * minf(1.0, k * 8.0 + 0.3)))
