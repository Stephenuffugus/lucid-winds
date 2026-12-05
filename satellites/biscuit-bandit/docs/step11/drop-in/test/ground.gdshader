// Test ground for the friends-alive scene: grass with worn earth, soft noise
// (no high-frequency hash, so no shimmer on llvmpipe or phones).
shader_type spatial;
render_mode diffuse_lambert, specular_disabled;

uniform vec3 grass : source_color = vec3(0.42, 0.54, 0.26);
uniform vec3 grass_dark : source_color = vec3(0.27, 0.37, 0.17);
uniform vec3 earth : source_color = vec3(0.40, 0.33, 0.26);
uniform vec2 pond = vec2(0.85, -0.25);
uniform float pond_r = 0.6;
uniform vec2 hill = vec2(0.0, 0.0);

varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }

float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
	vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return 0.55 * vn(p) + 0.3 * vn(p * 2.1 + 3.1) + 0.15 * vn(p * 4.3 + 7.7); }

void fragment() {
	vec2 p = wp.xz;
	float n = fbm(p * 3.2);
	float fine = vn(p * 11.0);
	vec3 c = mix(grass_dark, grass, smoothstep(0.2, 0.8, n));
	c *= 0.9 + 0.2 * fine;
	// worn earth: a path along the front, a ring round the pond, a spill round the hill
	float path = 0.5 * smoothstep(0.45, 0.15, abs(p.y - 0.95 + 0.15 * sin(p.x * 1.3))) * smoothstep(0.3, 0.7, fbm(p * 3.0 + 9.0));
	float bank = smoothstep(pond_r + 0.28, pond_r + 0.02, length(p - pond));
	float spill = smoothstep(0.42, 0.12, length(p - hill)) * (0.6 + 0.4 * fbm(p * 9.0));
	float e = clamp(max(max(path * 0.8, bank), spill), 0.0, 1.0);
	c = mix(c, earth * (0.85 + 0.25 * n), e * 0.85);
	// soft fade at the patch edge
	ALBEDO = c;
	ROUGHNESS = 0.95;
}
