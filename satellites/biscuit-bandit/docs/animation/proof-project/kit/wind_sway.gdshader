// wind_sway.gdshader: world-space wind for things that hang or stand and sway:
// bunting, washing, curtains, hanging signs, leaves on a stem.
// Compatibility renderer safe (no textures needed).
//
// Pinning: UV.y is the "freedom" of a vertex: 0 = pinned (on the line, at the
// stem), 1 = free (the hem of a sheet, the tip of a flag). Build your mesh with
// UV.y running 0 at the pinned edge to 1 at the free edge (PlaneMesh rotated so
// its top edge is v = 0 works). Set pin_from_color = true to use COLOR.a instead.
//
// Motion: a slow sway in the wind direction, small travelling ripples, the
// shared yard gusts (kit/wind.gdshaderinc: the same gust as the grass, so the
// washing takes it as it rolls past) and a flutter along the surface normal
// for cloth that grows in a gust. Vertex colours are the albedo.
shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap;

#include "res://kit/wind.gdshaderinc"

uniform float wind_strength : hint_range(0.0, 2.0) = 1.0;
uniform float sway_amount = 0.06;      // metres at the free edge
uniform float sway_speed = 1.4;
uniform float ripple_amount = 0.03;    // small travelling ripples between gusts
uniform float ripple_scale = 0.35;     // ripple blobs per metre
uniform float ripple_speed = 1.2;      // metres per second
uniform float gust_amount = 0.26;      // the shared yard gust (kit/wind.gd)
uniform float flutter_amount = 0.022;  // along the normal (cloth ripple)
uniform float gust_flutter = 0.045;    // extra ripple while a gust passes
uniform float flutter_speed = 7.0;
uniform float flutter_waves = 6.0;     // ripples across the cloth (uses UV.x)
uniform float stiffness_power = 1.6;   // >1 keeps the pinned side stiffer
uniform bool pin_from_color = false;
uniform float roughness_value = 0.85;
uniform vec4 tint : source_color = vec4(1.0);
uniform bool colors_srgb = true;          // vertex colours written as sRGB

void vertex() {
	float free_w = pin_from_color ? COLOR.a : UV.y;
	float w = pow(clamp(free_w, 0.0, 1.0), stiffness_power);
	vec3 world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	vec3 wn = normalize(mat3(MODEL_MATRIX) * NORMAL);
	vec2 dir = wind_dir();
	float base = wind.z;
	float along = dot(world.xz, dir);
	float sway = sin(TIME * sway_speed + along * 0.9 + world.y * 0.5) * 0.6
		+ sin(TIME * sway_speed * 2.3 + along * 2.1) * 0.25;
	float ripple = smoothstep(0.25, 0.95, w_vnoise(world.xz * ripple_scale - dir * TIME * ripple_speed * ripple_scale));
	// The shared yard gust, sampled on the ground plane under the vertex (a
	// sheet is narrow, so it takes a gust almost as one piece).
	float g = wind_gust(world.xz);
	vec3 wdir = vec3(dir.x, 0.0, dir.y);
	vec3 off = wdir * ((sway * sway_amount + ripple * ripple_amount) * base + g * gust_amount);
	// A sheet only moves along the wind as far as the wind pushes its face.
	float facing = abs(dot(wn, wdir));
	off *= mix(0.4, 1.0, facing);
	// Flutter: ripples that run across the cloth, along its normal; a gust
	// makes them bigger and faster.
	float flut = sin(TIME * (flutter_speed + 5.0 * g) - UV.x * flutter_waves + along * 3.0);
	off += wn * flut * (flutter_amount * (0.4 + ripple) * base + gust_flutter * g);
	// Swinging out also lifts the free edge (keeps the length).
	off.y += length(off.xz) * 0.45;
	off *= w * wind_strength;
	world += off;
	VERTEX = (inverse(MODEL_MATRIX) * vec4(world, 1.0)).xyz;
}

void fragment() {
	vec3 c = colors_srgb ? pow(COLOR.rgb, vec3(2.2)) : COLOR.rgb;
	ALBEDO = c * tint.rgb;
	ROUGHNESS = roughness_value;
	SPECULAR = 0.2;
}
