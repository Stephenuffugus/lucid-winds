// Biscuit Bandit: her coat, with a warm rim of light that reads at night (step 11 look test).
// Godot's StandardMaterial3D rim only lifts what a light already lights, so under a weak
// moon it all but vanishes. This rim is its own soft glow at the edge, set by
// look_director.gd through set_rim() (group "rim_hook"). Vertex colours are sRGB.
shader_type spatial;
render_mode diffuse_lambert, specular_disabled;

uniform float rim = 0.0;
uniform vec3 rim_color : source_color = vec3(1.0, 0.82, 0.62);

void fragment() {
	ALBEDO = pow(COLOR.rgb, vec3(2.2));
	float f = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	EMISSION = rim_color * rim * f * 0.8;
}
