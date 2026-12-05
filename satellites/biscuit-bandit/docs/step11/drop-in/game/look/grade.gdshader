// Biscuit Bandit: the one colour grade, held everywhere (step 11 look test).
// A full-screen ColorRect inside a CanvasLayer (layer 90, under the game's UI).
// look_director.gd sets every uniform from its LOOK table and tweens them when
// the part of day changes. tools/render_look.py runs this same math in numpy
// for the proof sheets; change one, change the other (the test compares them).
shader_type canvas_item;
render_mode unshaded;

uniform sampler2D screen_tex : hint_screen_texture, filter_linear_mipmap;

// Lift / gamma / gain in display space, then saturation, contrast and a split tone.
uniform vec3 lift = vec3(0.0);
uniform vec3 gamma = vec3(1.0);
uniform vec3 gain = vec3(1.0);
uniform float saturation = 1.0;
uniform float contrast = 1.0;
uniform vec3 shadow_tint = vec3(0.0);
uniform vec3 highlight_tint = vec3(0.0);
uniform float vignette = 0.22;

// The nap dream: 0 = awake, 1 = fully dreaming. dream_time runs from 0 while it plays.
uniform float dream = 0.0;
uniform float dream_time = 0.0;
uniform vec3 dream_tint = vec3(1.0, 0.84, 0.97);

const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

vec3 grade(vec3 c) {
	c = c * gain + lift * (vec3(1.0) - c);
	c = pow(max(c, vec3(0.0)), vec3(1.0) / gamma);
	float l = dot(c, LUMA);
	c = mix(vec3(l), c, saturation);
	c = (c - 0.5) * contrast + 0.5;
	float l2 = clamp(dot(c, LUMA), 0.0, 1.0);
	c += shadow_tint * (1.0 - l2) * (1.0 - l2) + highlight_tint * l2 * l2;
	return clamp(c, 0.0, 1.0);
}

// The street melts: lower parts of the picture drip downward in soft columns,
// and the whole picture sways like warm air. uv has y = 0 at the TOP.
vec2 dream_warp(vec2 uv, float t, float a) {
	float drip = (sin(uv.x * 9.0 + t * 0.7) * 0.5 + 0.5) * (sin(uv.x * 23.0 - t * 0.4) * 0.5 + 0.5);
	uv.y -= a * 0.09 * drip * uv.y * uv.y;
	uv.x += a * 0.012 * sin(uv.y * 14.0 + t * 1.3);
	return uv;
}

// Her lunch floating by like clouds: a sandwich, a teacup, a biscuit. Soft shapes.
float sd_circle(vec2 p, float r) { return length(p) - r; }
float sd_box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float soft(float d, float w) { return 1.0 - smoothstep(-w, w, d); }

vec4 lunch_clouds(vec2 p, float t) {
	// p: aspect-corrected screen position, x from 0 to aspect, y down from 0 to 1.
	vec3 col = vec3(0.0);
	float a = 0.0;
	// sandwich: two slices of bread with a pink filling, drifting right
	vec2 s = p - vec2(0.35 + 0.035 * t, 0.22 + 0.015 * sin(t * 0.8));
	float bread_top = sd_box(s - vec2(0.0, -0.035), vec2(0.13, 0.022)) - 0.02;
	float filling = sd_box(s, vec2(0.135, 0.012)) - 0.012;
	float bread_bot = sd_box(s - vec2(0.0, 0.035), vec2(0.13, 0.022)) - 0.02;
	float fb = max(soft(bread_top, 0.012), soft(bread_bot, 0.012));
	float ff = soft(filling, 0.012) * (1.0 - fb);
	col += vec3(1.0, 0.93, 0.80) * fb + vec3(1.0, 0.62, 0.70) * ff;
	a = max(a, max(fb, ff));
	// teacup: a cup, a ring handle, a curl of steam, drifting left
	vec2 c = p - vec2(1.55 - 0.03 * t, 0.16 + 0.02 * sin(t * 0.6 + 1.0));
	float cup = max(sd_box(c, vec2(0.075, 0.055)) - 0.03, -(c.y + 0.07));
	float handle = abs(sd_circle(c - vec2(0.115, 0.0), 0.035)) - 0.012;
	float fc = max(soft(cup, 0.012), soft(handle, 0.01));
	col = mix(col, vec3(0.80, 0.90, 1.0), fc);
	a = max(a, fc);
	// biscuit: a round biscuit with three holes, turning slowly
	vec2 b = p - vec2(1.0 + 0.02 * sin(t * 0.5), 0.10 + 0.01 * t);
	float disc = sd_circle(b, 0.06);
	float holes = min(min(sd_circle(b - vec2(0.022, 0.0), 0.009), sd_circle(b - vec2(-0.012, 0.019), 0.009)), sd_circle(b - vec2(-0.012, -0.019), 0.009));
	float fbis = soft(max(disc, -holes), 0.01);
	col = mix(col, vec3(0.93, 0.74, 0.46), fbis);
	a = max(a, fbis);
	return vec4(col, a);
}

void fragment() {
	vec2 uv = SCREEN_UV;
	float aspect = SCREEN_PIXEL_SIZE.y / SCREEN_PIXEL_SIZE.x;
	if (dream > 0.001) {
		uv = dream_warp(uv, dream_time, dream);
	}
	vec3 c = textureLod(screen_tex, uv, 0.0).rgb;
	c = grade(c);
	if (dream > 0.001) {
		float l = dot(c, LUMA);
		vec3 pastel = mix(vec3(l), c, 0.65) * dream_tint + vec3(0.07, 0.04, 0.09);
		c = mix(c, pastel, dream);
		vec4 lc = lunch_clouds(vec2(SCREEN_UV.x * aspect, SCREEN_UV.y), dream_time);
		c = mix(c, lc.rgb, lc.a * 0.92 * dream);
	}
	vec2 v = (SCREEN_UV - 0.5) * vec2(aspect, 1.0);
	float vig = smoothstep(1.05, 0.35, length(v));
	c *= mix(1.0 - vignette, 1.0, vig);
	COLOR = vec4(c, 1.0);
}
