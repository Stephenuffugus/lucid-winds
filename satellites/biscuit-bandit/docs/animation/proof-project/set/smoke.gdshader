// smoke.gdshader: a chimney's smoke on ONE quad. The quad turns about its own
// vertical axis to face the camera, leans downwind with the shared yard wind
// (kit/wind.gdshaderinc: a gust bends it over), and draws soft puffs of value
// noise that scroll upward and widen as they rise. Unshaded, alpha-blended,
// no textures, one draw. Origin of the quad: its bottom centre (put it on the
// chimney pot); size it with the QuadMesh (about 0.8 x 2.4 m).
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled;

#include "res://kit/wind.gdshaderinc"

uniform vec4 smoke_color : source_color = vec4(0.8, 0.74, 0.74, 1.0);
uniform float opacity = 0.5;
uniform float rise_speed = 0.32;
uniform float lean = 0.35;          // metres at the top in a steady breeze
uniform float gust_lean = 0.6;      // extra in a full gust
uniform float strength = 1.0;       // 0 = no wind (the still mode)

varying float v_h;

float fbm(vec2 p) {
	return w_vnoise(p) * 0.55 + w_vnoise(p * 2.1 + 3.1) * 0.3 + w_vnoise(p * 4.3 + 7.7) * 0.15;
}

void vertex() {
	vec3 origin = MODEL_MATRIX[3].xyz;
	vec3 to_cam = INV_VIEW_MATRIX[3].xyz - origin;
	to_cam.y = 0.0;
	vec3 fwd = normalize(to_cam + vec3(0.0001, 0.0, 0.0));
	vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
	float h = clamp(VERTEX.y / 2.4 + 0.5, 0.0, 1.0);
	v_h = h;
	vec3 world = origin + right * VERTEX.x + vec3(0.0, VERTEX.y + 1.2, 0.0);
	float g = wind_gust(origin.xz);
	vec2 d = wind_dir();
	world.xz += d * (lean * wind.z + gust_lean * g) * strength * h * h;
	world.y -= (gust_lean * g) * strength * h * h * 0.25;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(world, 1.0)).xyz;
}

void fragment() {
	float h = 1.0 - UV.y;
	float width = 0.12 + 0.36 * h;
	float xc = (UV.x - 0.5) / width;
	float t = TIME * strength;
	float n = fbm(vec2(UV.x * 3.0, h * 4.0 - t * rise_speed * 4.0));
	float n2 = fbm(vec2(UV.x * 5.0 + 9.0, h * 7.0 - t * rise_speed * 6.5));
	float puff = smoothstep(0.32, 0.75, n * 0.7 + n2 * 0.45);
	float edge = 1.0 - smoothstep(0.35, 1.0, abs(xc) + (n2 - 0.5) * 0.35);
	float a = puff * edge * smoothstep(0.0, 0.06, h) * pow(1.0 - h, 1.3) * opacity;
	ALBEDO = smoke_color.rgb * (0.92 + 0.16 * n);
	ALPHA = clamp(a, 0.0, 1.0);
}
