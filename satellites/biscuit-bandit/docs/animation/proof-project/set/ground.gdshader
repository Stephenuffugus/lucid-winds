// ground.gdshader: cobbles (a cheap voronoi in world space) with a lawn patch,
// one draw call, no textures. The lawn is a rectangle with a noisy edge.
shader_type spatial;
render_mode diffuse_lambert_wrap;

uniform vec4 lawn_rect = vec4(0.5, -2.8, 3.6, 0.6);   // x min, z min, x max, z max
uniform float cobble_scale = 7.5;
uniform vec3 stone_a : source_color = vec3(0.56, 0.52, 0.48);
uniform vec3 stone_b : source_color = vec3(0.66, 0.6, 0.52);
uniform vec3 stone_c : source_color = vec3(0.48, 0.47, 0.47);
uniform vec3 mortar : source_color = vec3(0.24, 0.22, 0.2);
uniform vec3 lawn_dark : source_color = vec3(0.17, 0.24, 0.09);
uniform vec3 lawn_light : source_color = vec3(0.3, 0.36, 0.14);

varying vec3 wpos;

vec2 hash22(vec2 p) {
	vec3 a = fract(vec3(p.xyx) * vec3(123.34, 234.34, 345.65));
	a += dot(a, a + 34.45);
	return fract(vec2(a.x * a.y, a.y * a.z));
}

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
		mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 p = wpos.xz * cobble_scale;
	p.x *= 0.85;
	vec2 ip = floor(p);
	vec2 fp = fract(p);
	float f1 = 8.0;
	float f2 = 8.0;
	vec2 cell = vec2(0.0);
	vec2 to_c = vec2(0.0);
	for (int j = -1; j <= 1; j++) {
		for (int i = -1; i <= 1; i++) {
			vec2 g = vec2(float(i), float(j));
			vec2 o = 0.15 + 0.7 * hash22(ip + g);
			vec2 r = g + o - fp;
			float d = dot(r, r);
			if (d < f1) {
				f2 = f1;
				f1 = d;
				cell = ip + g;
				to_c = r;
			} else if (d < f2) {
				f2 = d;
			}
		}
	}
	float edge = sqrt(f2) - sqrt(f1);
	float h = hash21(cell);
	vec3 stone = h < 0.33 ? stone_a : (h < 0.66 ? stone_b : stone_c);
	stone *= 0.85 + 0.3 * hash21(cell + 7.0);
	stone *= 0.9 + 0.2 * vnoise(wpos.xz * 9.0);
	float m = smoothstep(0.04, 0.16, edge);
	vec3 col = mix(mortar, stone, m);
	// Domed stones: tilt the normal away from the cell centre near the edges.
	vec2 tilt = -normalize(to_c + 0.0001) * (1.0 - smoothstep(0.0, 0.35, edge)) * 0.6;
	// Lawn patch with a ragged edge.
	vec2 c = (lawn_rect.xy + lawn_rect.zw) * 0.5;
	vec2 hs = (lawn_rect.zw - lawn_rect.xy) * 0.5;
	vec2 q = abs(wpos.xz - c) - hs;
	float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
	sd += (vnoise(wpos.xz * 3.0) - 0.5) * 0.35;
	float lawn = 1.0 - smoothstep(-0.05, 0.08, sd);
	vec3 grass = mix(lawn_dark, lawn_light, vnoise(wpos.xz * 4.0) * 0.6 + vnoise(wpos.xz * 17.0) * 0.4);
	col = mix(col, grass, lawn);
	tilt *= (1.0 - lawn);
	vec3 n_world = normalize(vec3(tilt.x, 1.0, tilt.y));
	NORMAL = normalize((VIEW_MATRIX * vec4(n_world, 0.0)).xyz);
	ALBEDO = col;
	ROUGHNESS = mix(0.75, 0.95, lawn);
	SPECULAR = 0.3;
}
