// grass_wind.gdshader: the grass variant of wind_sway, for a MultiMesh of blades.
// Each instance is one blade (or a small clump). Pinned at the root: UV.y = 1
// at the base, 0 at the tip (Godot's quad convention), bending grows with
// height squared so the blade curves instead of shearing.
// Wind: a slow sway, small travelling ripples, and the shared yard gusts from
// kit/wind.gdshaderinc (one global wind: grass, washing and bunting move with
// the same gust). A gust bends the blades and rolls a band of light across
// the lawn (the pale undersides catching the sun).
// Pushers: up to 24 things part the grass. pushers[i] = vec4(world x, world z,
// radius, strength); set push_count. A trail is just more pushers with a
// strength that springs back over time (see set.gd). Strength can go a little
// negative: the blades overshoot as they spring back.
// Trampled blades turn paler, which is what makes a trail readable from the
// game camera (a dog's track across a dewy lawn).
// Colour: instance colour (MultiMesh use_colors) x a root-to-tip gradient.
shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap;

#include "res://kit/wind.gdshaderinc"

uniform float wind_strength : hint_range(0.0, 2.0) = 1.0;
uniform float sway_amount = 0.03;
uniform float sway_speed = 1.7;
uniform float ripple_amount = 0.025;
uniform float ripple_scale = 0.9;
uniform float ripple_speed = 1.6;
uniform float gust_amount = 0.11;
uniform float gust_flutter = 0.018;
uniform float push_max = 0.14;
uniform float press_drop = 0.85;
uniform vec4 pushers[24];
uniform int push_count = 0;
uniform vec3 root_color : source_color = vec3(0.16, 0.24, 0.08);
uniform vec3 tip_color : source_color = vec3(0.62, 0.66, 0.28);
uniform vec3 trampled_color : source_color = vec3(0.88, 0.9, 0.62);
uniform float gust_brighten = 0.45;
uniform float trample_brighten = 0.95;
// Camera-near fade: blades whose root is closer (on the ground) to the camera
// than this sink into the lawn. Set only for low tracking shots, so the
// subject's paws are not hidden behind a wall of foreground blades. 0 = off.
uniform float near_cull = 0.0;

varying float v_gust;
varying float v_press;

void vertex() {
	float h = clamp(1.0 - UV.y, 0.0, 1.0);
	float w = h * h;
	vec3 root = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	vec3 world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	float blade_h = max(world.y - root.y, 0.001) / max(h, 0.001);
	vec2 dir = wind_dir();
	float along = dot(root.xz, dir);
	float rnd = w_hash21(root.xz * 7.3);
	float phase = rnd * 6.2831;
	float base = wind.z * wind_strength;
	float sway = sin(TIME * sway_speed + along * 1.3 + phase) * 0.6 + sin(TIME * sway_speed * 2.7 + phase) * 0.2;
	float ripple = smoothstep(0.3, 0.95, w_vnoise(root.xz * ripple_scale - dir * TIME * ripple_speed * ripple_scale));
	float g = wind_gust(root.xz) * wind_strength;
	v_gust = clamp(g, 0.0, 1.0) * 0.6 + ripple * 0.25 * base;
	vec2 bend = dir * ((sway * sway_amount + ripple * ripple_amount) * base + g * gust_amount);
	// In a gust the blades also shiver across the wind.
	bend += vec2(-dir.y, dir.x) * sin(TIME * 11.0 + phase * 3.0) * gust_flutter * g;
	// Part around pushers: a soft-edged push away from each, scaled per blade
	// (some blades are stiffer), clamped smoothly so overlaps never explode.
	vec2 push = vec2(0.0);
	float press = 0.0;
	for (int i = 0; i < 24; i++) {
		if (i >= push_count) {
			break;
		}
		vec4 p = pushers[i];
		vec2 d = root.xz - p.xy;
		float dist = length(d);
		float f = 1.0 - smoothstep(p.z * 0.15, p.z, dist);
		f *= f;
		push += (d / max(dist, 0.02)) * f * p.w;
		press += f * p.w;
	}
	float resp = 0.65 + 0.7 * fract(rnd * 17.13);
	float pl = length(push);
	push *= push_max * tanh(pl / push_max) / max(pl, 0.0001);
	press = clamp(press, -0.3, 1.0);
	bend += push * resp;
	// A pressed blade lies down even where the push directions cancel (on the
	// track itself): give it its own lean direction.
	vec2 lean = vec2(cos(phase), sin(phase));
	bend += lean * max(press, 0.0) * 0.1 * resp;
	v_press = max(press, 0.0) * resp;
	float bl = length(bend);
	// Bend: move sideways with height^2, and drop to keep the blade's length.
	world.xz += bend * w;
	world.y -= min(bl * bl * w / max(blade_h, 0.02) * 0.9, blade_h * 0.65 * h);
	world.y -= blade_h * press_drop * max(press, 0.0) * resp * w * 0.5;
	if (near_cull > 0.0) {
		float cd = length(root.xz - CAMERA_POSITION_WORLD.xz);
		float keep = smoothstep(near_cull - 0.3, near_cull, cd);
		world = mix(root - vec3(0.0, 0.002, 0.0), world, keep);
	}
	VERTEX = (inverse(MODEL_MATRIX) * vec4(world, 1.0)).xyz;
	// Tilt the normal toward the bend so lit grass shimmers as it moves.
	NORMAL = normalize(NORMAL + vec3(bend.x, 0.0, bend.y) * 4.0 * h);
}

void fragment() {
	float h = clamp(1.0 - UV.y, 0.0, 1.0);
	vec3 c = mix(root_color, tip_color, h * h) * COLOR.rgb;
	c *= 1.0 + v_gust * gust_brighten * (0.3 + h);
	c = mix(c, trampled_color * COLOR.rgb, clamp(v_press * trample_brighten, 0.0, 0.75) * (0.4 + 0.6 * h));
	ALBEDO = c;
	ROUGHNESS = 0.9;
	SPECULAR = 0.15;
	BACKLIGHT = vec3(0.35, 0.4, 0.15) * h;
}
