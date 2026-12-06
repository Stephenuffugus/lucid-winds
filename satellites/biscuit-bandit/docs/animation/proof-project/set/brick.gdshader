// brick.gdshader: running-bond brick in world space for the cottage wall.
shader_type spatial;
render_mode diffuse_lambert_wrap;

uniform vec2 brick_size = vec2(0.23, 0.076);
uniform vec3 brick_a : source_color = vec3(0.62, 0.3, 0.2);
uniform vec3 brick_b : source_color = vec3(0.7, 0.38, 0.24);
uniform vec3 brick_c : source_color = vec3(0.5, 0.26, 0.2);
uniform vec3 mortar : source_color = vec3(0.72, 0.66, 0.56);

varying vec3 wpos;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

void vertex() {
	wpos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 p = vec2(wpos.x + wpos.z, wpos.y) / brick_size;
	float row = floor(p.y);
	p.x += mod(row, 2.0) * 0.5;
	vec2 id = floor(p);
	vec2 f = fract(p);
	float mx = min(f.x, 1.0 - f.x) * brick_size.x;
	float my = min(f.y, 1.0 - f.y) * brick_size.y;
	float m = smoothstep(0.004, 0.009, min(mx, my));
	float h = hash21(id);
	vec3 b = h < 0.4 ? brick_a : (h < 0.8 ? brick_b : brick_c);
	b *= 0.85 + 0.25 * hash21(id + 3.1);
	vec3 col = mix(mortar, b, m);
	// Soot and damp near the ground.
	col *= mix(0.65, 1.0, smoothstep(0.0, 0.7, wpos.y));
	ALBEDO = col;
	ROUGHNESS = 0.9;
	SPECULAR = 0.2;
}
