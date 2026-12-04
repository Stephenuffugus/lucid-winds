extends Node3D
## Smells, drawn as ribbons in the air. One mesh and one material per kind of
## smell, so the whole of sniff vision costs four draw calls and a few hundred
## triangles. A ribbon is a strip built once along a curve; the shader turns it
## to face the eye, sways it with the breeze (more at the old end), tapers it,
## fades it with age and draws its PATTERN, which moves toward the thing the
## ribbon leads to. Pattern and outline carry the meaning, colour only helps:
##   food    gold        wavy line
##   person  pale blue   dots
##   animal  green       zigzag
##   buried  turquoise   short dashes
## s along a ribbon: 0 at the thing it leads to (thick, fresh), 1 at the old end.

const KINDS := {
	"food": {"col": Color(1.0, 0.78, 0.25), "pattern": 0, "width": 0.28, "flow": 0.35},
	"person": {"col": Color(0.62, 0.82, 1.0), "pattern": 1, "width": 0.2, "flow": 0.45},
	"animal": {"col": Color(0.45, 0.95, 0.45), "pattern": 2, "width": 0.18, "flow": 0.5},
	"buried": {"col": Color(0.3, 0.95, 0.88), "pattern": 3, "width": 0.24, "flow": 0.3},
}
const WIND := Vector3(-0.62, 0.0, 0.78)     # the breeze: from the north-east, toward the house
const FOLLOW_R := 1.0                        # metres from a ribbon's line that count as on it

const SHADER := """
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
uniform vec4 col : source_color = vec4(1.0);
uniform int pattern = 0;
uniform float width = 0.2;
uniform float flow = 0.4;
uniform float bright = 1.0;
uniform float alpha = 1.0;
uniform float reveal = 1.0;
uniform vec3 wind = vec3(-0.62, 0.0, 0.78);
varying float v_s;
varying float v_side;
varying float v_dist;
varying float v_w;
varying float v_fade;
void vertex() {
	float s = UV2.x;
	vec3 c = VERTEX;
	vec3 sw = normalize(cross(wind, vec3(0.0, 1.0, 0.0)));
	float k = s * UV2.y;
	c += sw * sin(TIME * 0.8 - s * 6.0) * 0.18 * k;
	c.y += sin(TIME * 0.55 + s * 9.0) * 0.05 * k;
	vec3 eye = INV_VIEW_MATRIX[3].xyz;
	vec3 t = normalize(NORMAL);
	vec3 side = cross(t, normalize(eye - c));
	float sl = length(side);
	side = sl > 0.0001 ? side / sl : vec3(0.0, 1.0, 0.0);
	float w = width * mix(1.0, 0.4, s) * max(COLOR.r, 0.05);
	c += side * UV.y * w * 0.5;
	VERTEX = c;
	v_s = s;
	v_side = UV.y;
	v_dist = UV.x;
	v_w = w;
	v_fade = COLOR.g;
}
void fragment() {
	if (v_s > reveal) { discard; }
	float u = v_dist + TIME * flow;
	float v = v_side;
	float d = 1.0;
	float lw = 0.26;
	if (pattern == 0) {
		float y = 0.5 * sin(u * 6.2832 / 0.6);
		d = abs(v - y) / (lw * 1.15);
	} else if (pattern == 1) {
		float cell = 0.24;
		float f = (fract(u / cell) - 0.5) * cell / max(v_w * 0.5, 0.01);
		d = length(vec2(f, v)) / 0.5;
	} else if (pattern == 2) {
		float p = fract(u / 0.32);
		float y = (abs(p * 2.0 - 1.0) * 2.0 - 1.0) * 0.55;
		d = abs(v - y) / (lw * 1.25);
	} else {
		float cell = mix(0.12, 0.2, v_s);
		float f = fract(u / cell);
		float on = step(f, 0.5);
		d = mix(9.0, abs(v) / 0.34, on);
	}
	float line = 1.0 - smoothstep(0.7, 1.0, d);
	float rim = 1.0 - smoothstep(1.0, 1.6, d);
	float mist = (1.0 - smoothstep(0.35, 1.0, abs(v))) * 0.26;
	float age = 1.0 - smoothstep(0.45, 1.0, v_s);
	float edge = smoothstep(0.0, 0.04, v_s) * 0.6 + 0.4;
	float a = max(max(line, rim * 0.45), mist) * mix(0.25, 1.0, age) * alpha * v_fade * edge;
	if (a < 0.01) { discard; }
	vec3 c = col.rgb * (0.55 + 0.6 * bright);
	vec3 base = mix(col.rgb * 0.8, vec3(0.05, 0.04, 0.06), step(mist + 0.001, rim * 0.45));
	ALBEDO = mix(base, c, line);
	ALPHA = clamp(a, 0.0, 1.0);
}
"""

class Ribbon:
	var name := ""
	var kind := "food"
	var pts := PackedVector3Array()     # centre line, s = 0 first
	var cum := PackedFloat32Array()      # distance along, metres
	var length := 0.0
	var source := Vector3.ZERO           # the thing it leads to
	var source_r := 0.7                  # the nose this close to the source: found
	var thin := 1.0                      # width scale (faint side wisps are thinner)
	var fade := 1.0
	var main := true                     # side wisps are not followed

var shader: Shader
var mats := {}            # kind -> ShaderMaterial
var meshes := {}          # kind -> MeshInstance3D
var ribbons: Array = []   # every Ribbon
var vis := {}             # kind -> 0..1 how visible (set by the scene)
var bright := {}          # kind -> brightness
var reveal_t := 9.0       # seconds since sniff vision opened (ribbons ripple out)
var tris := 0

func _ready() -> void:
	shader = Shader.new()
	shader.code = SHADER

func add_ribbon(r: Ribbon) -> void:
	r.cum.resize(r.pts.size())
	var acc := 0.0
	for i in r.pts.size():
		if i > 0:
			acc += r.pts[i].distance_to(r.pts[i - 1])
		r.cum[i] = acc
	r.length = acc
	ribbons.append(r)

## Build one mesh per kind from every ribbon of that kind.
func build() -> void:
	for k in KINDS:
		var v := PackedVector3Array()
		var n := PackedVector3Array()
		var uv := PackedVector2Array()
		var uv2 := PackedVector2Array()
		var cols := PackedColorArray()
		var idx := PackedInt32Array()
		var box := AABB()
		var first := true
		for r in ribbons:
			if r.kind != k:
				continue
			var base := v.size()
			var m: int = r.pts.size()
			for i in m:
				var p: Vector3 = r.pts[i]
				var t: Vector3 = (r.pts[mini(i + 1, m - 1)] - r.pts[maxi(i - 1, 0)]).normalized()
				var s: float = r.cum[i] / maxf(r.length, 0.001)
				var sway: float = 1.0 if r.main else 0.4
				for side in [-1.0, 1.0]:
					v.append(p)
					n.append(t)
					uv.append(Vector2(r.cum[i], side))
					uv2.append(Vector2(s, sway))
					cols.append(Color(r.thin, r.fade, 0, 1))
				if first:
					box = AABB(p, Vector3.ZERO)
					first = false
				box = box.expand(p)
				if i < m - 1:
					var a: int = base + i * 2
					idx.append_array([a, a + 1, a + 2, a + 1, a + 3, a + 2])
		if v.is_empty():
			continue
		var arrays := []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = v
		arrays[Mesh.ARRAY_NORMAL] = n
		arrays[Mesh.ARRAY_TEX_UV] = uv
		arrays[Mesh.ARRAY_TEX_UV2] = uv2
		arrays[Mesh.ARRAY_COLOR] = cols
		arrays[Mesh.ARRAY_INDEX] = idx
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		am.custom_aabb = box.grow(0.6)
		tris += idx.size() / 3
		var mat := ShaderMaterial.new()
		mat.shader = shader
		var kd: Dictionary = KINDS[k]
		mat.set_shader_parameter("col", kd["col"])
		mat.set_shader_parameter("pattern", kd["pattern"])
		mat.set_shader_parameter("width", kd["width"])
		mat.set_shader_parameter("flow", kd["flow"])
		mat.set_shader_parameter("wind", WIND.normalized())
		mat.set_shader_parameter("alpha", 0.0)
		mats[k] = mat
		var mi := MeshInstance3D.new()
		mi.name = "Ribbon_" + k
		mi.mesh = am
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.visible = false
		add_child(mi)
		meshes[k] = mi
		vis[k] = 0.0
		bright[k] = 0.5

## Push visibility and brightness to the materials. Hidden ribbons cost nothing.
func apply(dt: float) -> void:
	reveal_t += dt
	var rv := clampf(reveal_t / 0.9, 0.0, 1.0)
	rv = 1.0 - (1.0 - rv) * (1.0 - rv)
	for k in mats:
		var a: float = vis[k]
		meshes[k].visible = a > 0.01
		if a > 0.01:
			var m: ShaderMaterial = mats[k]
			m.set_shader_parameter("alpha", a)
			m.set_shader_parameter("bright", bright[k])
			m.set_shader_parameter("reveal", rv * 1.02)

## Nearest point on a ribbon's line to p (on the ground plane): [distance, s].
static func nearest(r: Ribbon, p: Vector3) -> Array:
	var best := 1e9
	var best_s := 1.0
	var q := Vector2(p.x, p.z)
	for i in r.pts.size() - 1:
		var a := Vector2(r.pts[i].x, r.pts[i].z)
		var b := Vector2(r.pts[i + 1].x, r.pts[i + 1].z)
		var ab := b - a
		var t := clampf((q - a).dot(ab) / maxf(ab.length_squared(), 1e-6), 0.0, 1.0)
		var d := q.distance_to(a + ab * t)
		if d < best:
			best = d
			best_s = lerpf(r.cum[i], r.cum[i + 1], t) / maxf(r.length, 0.001)
	return [best, best_s]

## How strongly the nose at p is on ribbon r: 0 off it, up to 1 at the source.
static func strength(r: Ribbon, p: Vector3) -> float:
	var ns := nearest(r, p)
	var d: float = ns[0]
	if d > FOLLOW_R:
		return 0.0
	var on := 1.0 - d / FOLLOW_R
	return on * (0.35 + 0.65 * (1.0 - float(ns[1])))

## A ribbon that drifts from a source with the breeze.
static func drift(src: Vector3, length: float, rise: float, bend: float, steps := 40) -> PackedVector3Array:
	var w := WIND.normalized()
	var side := w.cross(Vector3.UP).normalized()
	var out := PackedVector3Array()
	for i in steps + 1:
		var s := float(i) / steps
		# it lifts off the source, then settles with age to below nose height
		# (0.15 m), so a dog following it looks DOWN along it like a path
		var up := rise * smoothstep(0.0, 0.32, s) * (1.0 - 0.85 * smoothstep(0.32, 0.85, s)) + 0.08 + 0.07 * s
		var p := src + w * (length * s) + side * (sin(s * PI * 1.2) * bend * s) + Vector3(0, up, 0)
		out.append(p)
	return out

## A ribbon along given ground points (a trail), smoothed, at a height.
static func trail(way: Array, h: float, per_m := 4.0) -> PackedVector3Array:
	var out := PackedVector3Array()
	for i in way.size() - 1:
		var a: Vector3 = way[i]
		var b: Vector3 = way[i + 1]
		var a0: Vector3 = way[maxi(i - 1, 0)]
		var b1: Vector3 = way[mini(i + 2, way.size() - 1)]
		var n := maxi(2, int(a.distance_to(b) * per_m))
		for j in n:
			var t := float(j) / n
			var p := a.cubic_interpolate(b, a0, b1, t)
			out.append(Vector3(p.x, h, p.z))
	var last: Vector3 = way[way.size() - 1]
	out.append(Vector3(last.x, h, last.z))
	return out
