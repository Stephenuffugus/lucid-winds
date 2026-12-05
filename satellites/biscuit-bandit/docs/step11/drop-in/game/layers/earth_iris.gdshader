// Biscuit Bandit step 11: the soft earth iris for going below and coming up.
// Drawn on one full-screen ColorRect in a CanvasLayer (layers.gd). The hole is
// a circle round the dog; outside it is crumbly earth. radius 0 = all earth,
// 2.4 = the hole clears every corner of a 2.16:1 phone screen, wherever she is.
shader_type canvas_item;

uniform float radius : hint_range(0.0, 3.0) = 2.4;
uniform vec2 center = vec2(0.5, 0.5);         // in the rect's UV (0..1, top-left origin)
uniform float aspect = 2.16;                  // width / height of the screen (844 / 390)
uniform float softness = 0.05;                // width of the soft edge, in screen heights
uniform vec4 earth : source_color = vec4(0.30, 0.20, 0.12, 1.0);
uniform vec4 earth_dark : source_color = vec4(0.19, 0.12, 0.07, 1.0);

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void fragment() {
	vec2 d = UV - center;
	d.x *= aspect;                              // round, not oval, on a wide screen
	float dist = length(d);
	// A wobbly rim so it reads as earth closing in, not a camera shutter.
	float ang = atan(d.y, d.x);
	float wobble = 0.018 * sin(ang * 7.0 + TIME * 2.0) + 0.01 * sin(ang * 13.0 - TIME);
	float edge = dist + wobble - radius;
	float mask = smoothstep(-softness, softness, edge);
	mask = mix(1.0, mask, smoothstep(0.0, 0.08, radius));   // fully shut at 0, no pinhole
	// Clods: a coarse speckle of darker earth, plus a lighter crumbly lip.
	vec2 cell = floor(vec2(UV.x * aspect, UV.y) * 70.0);
	float grain = hash(cell);
	vec3 col = mix(earth.rgb, earth_dark.rgb, step(0.68, grain));
	float lip = 1.0 - smoothstep(0.0, softness * 3.0, abs(edge - softness));
	col = mix(col, col * 1.45, lip * 0.6);
	COLOR = vec4(col, mask);
}
