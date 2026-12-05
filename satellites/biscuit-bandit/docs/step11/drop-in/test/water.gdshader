// Test pond: dark water with slow soft ripples and a sky glint. Opaque.
shader_type spatial;
render_mode specular_schlick_ggx;
uniform vec3 deep : source_color = vec3(0.07, 0.13, 0.15);
uniform vec3 shallow : source_color = vec3(0.16, 0.24, 0.24);
uniform vec2 centre = vec2(0.85, -0.25);
uniform float radius = 0.6;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec2 d = wp.xz - centre;
	float r = length(d) / radius;
	float w = sin(length(d) * 38.0 - TIME * 2.2) * 0.5 + 0.5;
	float w2 = sin(dot(d, vec2(21.0, 13.0)) + TIME * 1.3) * 0.5 + 0.5;
	ALBEDO = mix(deep, shallow, smoothstep(0.55, 1.0, r));
	NORMAL_MAP = normalize(vec3(0.5 + 0.06 * (w - 0.5), 0.5 + 0.06 * (w2 - 0.5), 1.0));
	ROUGHNESS = 0.12;
	SPECULAR = 0.6;
	ALPHA = 1.0;
}
