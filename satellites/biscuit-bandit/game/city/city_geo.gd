class_name CityGeo
extends RefCounted
## THE CITY'S BAKER. Many coloured shapes into few meshes, as the street lane's
## StreetGeo does, with two differences for big buildings:
## 1. ONE material for everything static, a small shader (`city_mat()`) that
##    draws WINDOWS AS A PATTERN on any wall whose vertex colour carries a code in
##    its alpha. A thirty-floor tower is a dozen triangles and still has a thousand
##    windows. The same code paints the water, the lobby's polished floor and lamps.
## 2. Built in SLICES: a job opens a mesh key with begin(key), adds shapes (each
##    appends to this object's own arrays, never to a copy), and end() files them.
##    finish(key) is its own job: it joins the parts of one key into one mesh.
## Units metres; x east, z south (as the street lane).

## Alpha codes (vertex colour alpha) read by the shader.
const A_PLAIN := 1.0
const A_OFFICE := 0.9        # windows 1.6 m apart, a floor every 3.2 m
const A_FLATS := 0.8         # fewer, smaller windows with a sill
const A_GLASS := 0.7         # a glass wall: thin mullions, a dark band at every floor
const A_WATER := 0.5         # ripples that move
const A_LAMP := 0.4          # glows a little (lobby lamps, the torch's flame)
const A_SHINY := 0.3         # the lobby's polished chequered floor
const FLOOR0 := 4.6          # the first floor line: windows only above the shops

var V := PackedVector3Array()
var N := PackedVector3Array()
var C := PackedColorArray()
var I := PackedInt32Array()
var key := ""
var parts := {}              # key -> Array of [V, N, C, I]
var tris := {}               # key -> triangles filed so far
static var _prims := {}
static var _mat: ShaderMaterial

func begin(k: String) -> void:
	if key != "":
		end()
	key = k

func end() -> void:
	if key == "":
		return
	if V.size() > 0:
		if not parts.has(key):
			parts[key] = []
			tris[key] = 0
		parts[key].append([V, N, C, I])
		tris[key] += I.size() / 3
	V = PackedVector3Array()
	N = PackedVector3Array()
	C = PackedColorArray()
	I = PackedInt32Array()
	key = ""

## One mesh from every part filed under k (parts are then forgotten).
func finish(k: String, parent: Node3D, shadow := false, vis_end := 0.0) -> MeshInstance3D:
	if key == k:
		end()
	if not parts.has(k):
		return null
	var mi := MeshInstance3D.new()
	mi.mesh = join(parts[k])
	mi.material_override = city_mat()
	mi.name = k.replace("|", "_")
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if shadow else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	if vis_end > 0.0:
		mi.visibility_range_end = vis_end
		mi.visibility_range_end_margin = 2.0
	parent.add_child(mi)
	parts.erase(k)
	return mi

static func join(list: Array) -> ArrayMesh:
	var aV := PackedVector3Array()
	var aN := PackedVector3Array()
	var aC := PackedColorArray()
	var aI := PackedInt32Array()
	for p in list:
		var base := aV.size()
		aV.append_array(p[0])
		aN.append_array(p[1])
		aC.append_array(p[2])
		var ix: PackedInt32Array = p[3]
		if base == 0:
			aI.append_array(ix)
		else:
			for k in ix:
				aI.append(base + k)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = aV
	arr[Mesh.ARRAY_NORMAL] = aN
	arr[Mesh.ARRAY_COLOR] = aC
	arr[Mesh.ARRAY_INDEX] = aI
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return am

## Everything begun so far as one mesh (for small moving things: a door, the boat).
func one_mesh() -> ArrayMesh:
	end()
	var all := []
	for k in parts:
		all.append_array(parts[k])
	parts.clear()
	return join(all)

# ---------------------------------------------------------------- shapes
static func _prim(k: String) -> Array:
	if _prims.has(k):
		return _prims[k]
	var m: PrimitiveMesh
	var p := k.split("|")
	match p[0]:
		"box":
			m = BoxMesh.new()
			(m as BoxMesh).size = Vector3.ONE
		"cyl":
			var c := CylinderMesh.new()
			c.bottom_radius = 1.0
			c.top_radius = float(p[1])
			c.height = 1.0
			c.radial_segments = int(p[2])
			c.rings = 1
			c.cap_top = p.size() < 4 or p[3] != "open"
			c.cap_bottom = p.size() < 4 or p[3] != "open"
			m = c
		"sph":
			var s := SphereMesh.new()
			s.radius = 1.0
			s.height = 2.0
			s.radial_segments = int(p[1])
			s.rings = int(p[2])
			m = s
	var a := m.get_mesh_arrays()
	_prims[k] = a
	return a

func _add(a: Array, xf: Transform3D, col: Color) -> void:
	var vs: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
	var ns: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
	var ix: PackedInt32Array = a[Mesh.ARRAY_INDEX]
	var nb := xf.basis.inverse().transposed() if absf(xf.basis.determinant()) > 1e-12 else Basis()
	var base := V.size()
	for k in vs.size():
		V.append(xf * vs[k])
		N.append((nb * ns[k]).normalized())
		C.append(col)
	for k in ix:
		I.append(base + k)

## A box of `size` centred at `pos`, turned by `rot`.
func box(size: Vector3, pos: Vector3, col: Color, rot := Basis()) -> void:
	_add(_prim("box"), Transform3D(rot * Basis.from_scale(size), pos), col)

## A box from its two corners (axis-aligned).
func slab(a: Vector3, b: Vector3, col: Color) -> void:
	box((b - a).abs(), (a + b) * 0.5, col)

## A cylinder standing on `foot` (radius r, height h); r_top as a fraction of r.
func cyl(r: float, h: float, foot: Vector3, col: Color, r_top := 1.0, seg := 8, rot := Basis()) -> void:
	_add(_prim("cyl|%s|%d" % [str(r_top), seg]), Transform3D(rot * Basis.from_scale(Vector3(r, h, r)), foot + rot * Vector3(0, h * 0.5, 0)), col)

## A cylinder between two points (a pole, an arm, a rail).
func rod(a: Vector3, b: Vector3, r: float, col: Color, seg := 6, r_top := 1.0) -> void:
	var d := b - a
	var L := d.length()
	if L < 0.0001:
		return
	var y := d / L
	var x := y.cross(Vector3.FORWARD if absf(y.z) < 0.9 else Vector3.RIGHT).normalized()
	var z := x.cross(y)
	var rot := Basis(x, y, z)
	_add(_prim("cyl|%s|%d" % [str(r_top), seg]), Transform3D(rot * Basis.from_scale(Vector3(r, L, r)), (a + b) * 0.5), col)

## A box between two points with a cross-section w by t (a beam, a rail, a ray).
func beam(a: Vector3, b: Vector3, w: float, t: float, col: Color, up := Vector3.UP) -> void:
	var d := b - a
	var L := d.length()
	if L < 0.0001:
		return
	var z := d / L
	var x := up.cross(z)
	if x.length() < 0.01:
		x = Vector3.RIGHT.cross(z)
	x = x.normalized()
	var y := z.cross(x)
	box(Vector3(w, t, L), (a + b) * 0.5, col, Basis(x, y, z))

func sph(r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 8, rings := 4, rot := Basis()) -> void:
	_add(_prim("sph|%d|%d" % [seg, rings]), Transform3D(rot * Basis.from_scale(scl * r), pos), col)

## One flat triangle (both sides draw: the material does not cull).
func tri(a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	var n := (b - a).cross(c - a).normalized()
	var base := V.size()
	V.append_array([a, b, c])
	N.append_array([n, n, n])
	C.append_array([col, col, col])
	I.append_array([base, base + 1, base + 2])

## A flat quad a b c d (in order round its edge).
func quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	var n := (b - a).cross(c - a).normalized()
	var base := V.size()
	V.append_array([a, b, c, d])
	N.append_array([n, n, n, n])
	C.append_array([col, col, col, col])
	I.append_array([base, base + 1, base + 2, base, base + 2, base + 3])

## A prism: the closed outline `pts` (x, z in the plane, centred on `at`) from y0 to y1, sides and top.
func prism(pts: PackedVector2Array, at: Vector3, y0: float, y1: float, col: Color, top_col := Color(0, 0, 0, 0), rot := Basis()) -> void:
	var n := pts.size()
	var tc := col if top_col.a == 0.0 else top_col
	for k in n:
		var p := pts[k]
		var q := pts[(k + 1) % n]
		quad(at + rot * Vector3(p.x, y0, p.y), at + rot * Vector3(q.x, y0, q.y), at + rot * Vector3(q.x, y1, q.y), at + rot * Vector3(p.x, y1, p.y), col)
	var c0 := Vector2.ZERO
	for p in pts:
		c0 += p / n
	for k in n:
		var p := pts[k]
		var q := pts[(k + 1) % n]
		tri(at + rot * Vector3(c0.x, y1, c0.y), at + rot * Vector3(p.x, y1, p.y), at + rot * Vector3(q.x, y1, q.y), tc)

## A turned shape: profile [[radius, y], ...] bottom to top, seg sides; cols per ring (or one colour).
## sq squashes the depth (z) to make a robe's oval; wob(angle, ring) may push a radius in and out (folds).
func lathe(at: Vector3, prof: Array, seg: int, cols, rot := Basis(), sq := 1.0, wob := Callable()) -> void:
	var base := V.size()
	var rings := prof.size()
	for r in rings:
		var rr: float = prof[r][0]
		var yy: float = prof[r][1]
		var col: Color = cols[r] if cols is Array else cols
		for s in seg + 1:
			var a := TAU * float(s) / seg
			var rad := rr * (1.0 + (float(wob.call(a, r)) if wob.is_valid() else 0.0))
			var lp := Vector3(cos(a) * rad, yy, sin(a) * rad * sq)
			V.append(at + rot * lp)
			var dr: float = (prof[mini(r + 1, rings - 1)][0] - prof[maxi(r - 1, 0)][0])
			var dy: float = (prof[mini(r + 1, rings - 1)][1] - prof[maxi(r - 1, 0)][1])
			N.append((rot * Vector3(cos(a) * dy, -dr, sin(a) * dy / maxf(sq, 0.01))).normalized())
			C.append(col)
	for r in rings - 1:
		for s in seg:
			var a0 := base + r * (seg + 1) + s
			var b0 := a0 + seg + 1
			I.append_array([a0, b0, a0 + 1, a0 + 1, b0, b0 + 1])

# ---------------------------------------------------------------- the one material
static func city_mat() -> ShaderMaterial:
	if _mat == null:
		var sh := Shader.new()
		sh.code = SHADER
		_mat = ShaderMaterial.new()
		_mat.shader = sh
	return _mat

const SHADER := """
shader_type spatial;
render_mode cull_disabled;
varying vec3 mp;
varying vec3 mn;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void vertex() {
	mp = VERTEX;
	mn = NORMAL;
}
void fragment() {
	vec3 c = COLOR.rgb;
	float a = COLOR.a;
	float rough = 0.9;
	float spec = 0.5;
	vec3 emit = vec3(0.0);
	if (a < 0.995) {
		vec3 n = normalize(mn);
		if (a > 0.65) {
			if (abs(n.y) < 0.5) {
				vec2 t2 = normalize(vec2(-n.z, n.x));
				float u = dot(mp.xz, t2);
				float v = mp.y - 4.6;
				float pitch = 1.6; float ww = 0.6; float wh = 0.56;
				if (a < 0.85) { pitch = 2.7; ww = 0.4; wh = 0.5; }
				if (a < 0.75) { pitch = 1.5; ww = 0.92; wh = 0.7; }
				float gu = u / pitch;
				float gv = v / 3.2;
				vec2 cell = floor(vec2(gu, gv));
				vec2 f = fract(vec2(gu, gv));
				float inx = step(abs(f.x - 0.5), ww * 0.5);
				float iny = step(abs(f.y - 0.48), wh * 0.5);
				float above = step(0.0, v);
				float win = inx * iny * above;
				float r = h21(cell);
				float r2 = h21(cell + 17.0);
				// the glass: dark, with the sky in some panes (brighter higher up), a blind half down in others, now and then a warm lamp
				vec3 sky = vec3(0.62, 0.74, 0.86);
				vec3 glass = mix(vec3(0.13, 0.17, 0.24), sky, clamp(0.12 + 0.45 * r + 0.004 * v, 0.0, 0.85));
				float blind = step(0.82, r2) * step(0.7, f.y);
				glass = mix(glass, vec3(0.86, 0.84, 0.76), blind);
				glass = mix(glass, vec3(0.98, 0.84, 0.55), step(0.965, r2) * 0.8);
				// the wall round each window: a sill's shadow under it, a mullion in the glass wall
				float sill = inx * above * step(abs(f.y - (0.48 - wh * 0.5) + 0.025), 0.025);
				vec3 wall = c * (1.0 - 0.3 * sill);
				if (a < 0.75) {
					// a glass wall: the band at every floor is the wall's colour, the rest glass with thin mullions
					wall = c * 0.8;
				}
				vec3 pat = mix(wall, glass, win);
				// far off the pattern fades to its average (no shimmer)
				float fw = max(fwidth(gu), fwidth(gv));
				float k = clamp(1.6 - fw * 2.2, 0.0, 1.0);
				vec3 avg = mix(c, vec3(0.3, 0.38, 0.48), ww * wh * 0.75 * above);
				c = mix(avg, pat, k);
				rough = mix(0.9, 0.3, win * k);
			}
		} else if (a > 0.45) {
			// water: slow ripples, a little glint
			float w = sin(mp.x * 0.55 + TIME * 0.9) * sin(mp.z * 0.43 - TIME * 0.7) + 0.6 * sin((mp.x + mp.z) * 1.3 + TIME * 1.7);
			c *= 0.9 + 0.08 * w;
			rough = 0.32;
			spec = 0.35;
		} else if (a > 0.35) {
			emit = c * 0.7;
		} else if (a > 0.25) {
			vec2 g = floor(mp.xz / 1.2);
			float ch = mod(g.x + g.y, 2.0);
			c = mix(c, c * 0.8, ch);
			rough = 0.15;
		}
	}
	ALBEDO = c;
	ROUGHNESS = rough;
	SPECULAR = spec;
	EMISSION = emit;
}
"""
