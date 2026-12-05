// Biscuit Bandit: pools of lamplight on the cobbles (step 11 look test).
// One flat quad per lamp, all in ONE MultiMeshInstance3D (one draw call for every pool).
// Added on top of the lit ground; strength comes from look_director.gd (0 by day).
shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;

uniform vec3 lamp_color : source_color = vec3(1.0, 0.70, 0.36);
uniform float intensity = 0.0;

void fragment() {
	vec2 d = UV * 2.0 - 1.0;
	float r = length(d);
	float f = pow(clamp(1.0 - r, 0.0, 1.0), 2.2);
	ALBEDO = lamp_color * f * intensity;
}
