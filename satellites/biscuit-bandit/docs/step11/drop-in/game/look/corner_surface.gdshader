// Biscuit Bandit: the corner's surfaces (step 11 look test).
// One shader for brick, cobble, render and paving, so the whole corner shares
// one light shade in corners (AO) and one chalk palette. Compatibility renderer safe.
shader_type spatial;
render_mode diffuse_lambert, specular_disabled;

uniform vec3 base_color : source_color = vec3(0.7);
uniform int pattern = 0;              // 0 plain, 1 brick, 2 cobble, 3 paving
uniform float ao_strength = 0.45;     // shade at the foot of walls and in the street's corners
uniform float ao_height = 0.6;        // metres of shade up a wall from the ground
uniform vec4 walls[8];                // ground AO: wall segments as (ax, az, bx, bz)
uniform int wall_count = 0;
uniform float ao_reach = 0.9;         // metres of shade out from a wall along the ground
uniform float chalk = 0.0;            // 1 = draw the hopscotch on this ground

varying vec3 world_pos;

void vertex() {
	world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 brick(vec3 p, vec3 n) {
	vec2 q = abs(n.x) > 0.5 ? p.zy : p.xy;
	vec2 b = q / vec2(0.23, 0.075);
	b.x += mod(floor(b.y), 2.0) * 0.5;
	vec2 f = fract(b);
	float mortar = step(f.x, 0.06) + step(f.y, 0.12);
	float tone = 0.85 + 0.3 * hash2(floor(b));
	return mix(base_color * tone, vec3(0.78, 0.74, 0.68), clamp(mortar, 0.0, 1.0));
}

vec3 cobble(vec3 p) {
	vec2 b = p.xz / vec2(0.16, 0.11);
	b.x += mod(floor(b.y), 2.0) * 0.5;
	vec2 f = fract(b) - 0.5;
	float stone = smoothstep(0.5, 0.36, max(abs(f.x), abs(f.y) * 1.1));
	float tone = 0.8 + 0.35 * hash2(floor(b));
	return mix(base_color * 0.45, base_color * tone, stone);
}

vec3 paving(vec3 p) {
	vec2 f = fract(p.xz / 0.6);
	float joint = step(f.x, 0.025) + step(f.y, 0.025);
	return mix(base_color * (0.92 + 0.12 * hash2(floor(p.xz / 0.6))), base_color * 0.7, clamp(joint, 0.0, 1.0));
}

// A hopscotch in chalk colours, on the ground near her (something near her worth trotting to).
vec3 hopscotch(vec3 p, vec3 c) {
	vec2 q = p.xz - vec2(1.2, -3.2);
	vec3 chalks[3] = vec3[3](vec3(0.98, 0.72, 0.80), vec3(0.70, 0.86, 1.0), vec3(1.0, 0.94, 0.62));
	for (int i = 0; i < 6; i++) {
		vec2 r = q - vec2(0.0, -0.55 * float(i));
		vec2 d = abs(r) - vec2(0.25, 0.25);
		float line = abs(max(d.x, d.y));
		if (line < 0.025) { c = mix(c, chalks[i % 3], 0.85); }
	}
	return c;
}

float seg_dist(vec2 p, vec2 a, vec2 b) {
	vec2 pa = p - a, ba = b - a;
	float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
	return length(pa - ba * h);
}

void fragment() {
	vec3 n = normalize((INV_VIEW_MATRIX * vec4(NORMAL, 0.0)).xyz);
	vec3 c = base_color;
	if (pattern == 1) { c = brick(world_pos, n); }
	else if (pattern == 2) { c = cobble(world_pos); }
	else if (pattern == 3) { c = paving(world_pos); }
	if (chalk > 0.5) { c = hopscotch(world_pos, c); }
	float ao = 1.0;
	if (abs(n.y) < 0.5) {
		ao *= mix(1.0 - ao_strength, 1.0, smoothstep(0.0, ao_height, world_pos.y));
	} else if (n.y > 0.5) {
		for (int i = 0; i < 8; i++) {
			if (i >= wall_count) { break; }
			float d = seg_dist(world_pos.xz, walls[i].xy, walls[i].zw);
			ao *= mix(1.0 - ao_strength, 1.0, smoothstep(0.0, ao_reach, d));
		}
	}
	ALBEDO = c * ao;
}
