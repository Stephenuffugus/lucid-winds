// Biscuit Bandit: a soft contact shadow under every foot, wheel and pot (step 11 look test).
// One flat quad per thing, all in ONE MultiMeshInstance3D. Multiplies the ground.
shader_type spatial;
render_mode unshaded, blend_mul, depth_draw_never, cull_disabled, shadows_disabled;

uniform vec3 shade_color : source_color = vec3(0.42, 0.42, 0.52);
uniform float strength = 0.75;

void fragment() {
	vec2 d = UV * 2.0 - 1.0;
	float f = smoothstep(1.0, 0.0, length(d));
	ALBEDO = mix(vec3(1.0), shade_color, f * strength);
}
