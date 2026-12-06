// wind.gdshaderinc: the ONE shared wind (see kit/wind.gd). Include it in any
// shader that should move with the yard's gusts:
//   #include "res://kit/wind.gdshaderinc"
// Globals (project.godot [shader_globals]):
//   wind = vec4(dir.x, dir.z, base_strength, 0)
//   gust = vec4(front, amplitude, lead_width, tail_width)
global uniform vec4 wind;
global uniform vec4 gust;

float w_hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float w_vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(w_hash21(i), w_hash21(i + vec2(1.0, 0.0)), u.x),
		mix(w_hash21(i + vec2(0.0, 1.0)), w_hash21(i + vec2(1.0, 1.0)), u.x), u.y);
}

vec2 wind_dir() {
	return normalize(wind.xy + vec2(0.00001, 0.0));
}

// The gust felt at a world point, 0..~1. Same formula as Wind.gust_at(), plus
// a soft wobble of the front so it does not arrive as a straight line.
float wind_gust(vec2 xz) {
	vec2 dir = wind_dir();
	vec2 perp = vec2(-dir.y, dir.x);
	float wob = (w_vnoise(vec2(dot(xz, perp) * 0.6, 3.7)) - 0.5) * 1.4;
	float x = dot(xz, dir) - gust.x + wob;
	float w = x > 0.0 ? gust.z : gust.w;
	float body = exp(-(x / w) * (x / w));
	// Break the gust into streaks across the wind, so it rolls in tongues.
	float streak = 0.65 + 0.35 * w_vnoise(vec2(dot(xz, perp) * 1.3, dot(xz, dir) * 0.25 - gust.x * 0.25));
	return gust.y * body * streak;
}
