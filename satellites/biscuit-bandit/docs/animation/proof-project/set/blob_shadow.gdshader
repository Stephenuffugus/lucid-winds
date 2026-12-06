// blob_shadow.gdshader: a soft contact shadow, one quad per character, all in
// one MultiMesh. Alpha-blended rather than blend_mul: on the Compatibility
// renderer with fog on, blend_mul quads came out black (seen on Mesa, 4.7.1).
shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled, shadows_disabled, fog_disabled;

uniform vec3 shade_color : source_color = vec3(0.12, 0.08, 0.14);
uniform float strength = 0.55;

void fragment() {
	vec2 d = UV * 2.0 - 1.0;
	float f = 1.0 - smoothstep(0.0, 1.0, length(d));
	f = f * f * (3.0 - 2.0 * f);
	ALBEDO = shade_color;
	ALPHA = f * strength * COLOR.a;
}
