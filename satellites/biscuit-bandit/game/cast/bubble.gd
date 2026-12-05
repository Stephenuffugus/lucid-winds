class_name CastBubble
extends Node3D
## A speech bubble over a person (CAST lane, step 10): a white rounded card with a little
## tail, faced to the lens, with the words on it (four at most, CastWords). It sits BESIDE
## the head, up and to the right in the lens's own plane (never over the face, never over
## the friend marker above the head), drawn over whatever stands between it and the lens (a rose,
## a doorframe: seen in show 5). Two draw calls while it shows, none when hidden.
## `show_text(t)`, `hide_now()`.

const TEXT_H := 0.2               # the words' height (m): about 15 px from the chase camera at 5 m
var card := MeshInstance3D.new()
var label := Label3D.new()
var _mat := ShaderMaterial.new()
var text := ""

const SHADER := """
shader_type spatial;
render_mode unshaded, cull_disabled, shadows_disabled, fog_disabled, depth_test_disabled, depth_draw_never;
uniform vec2 size = vec2(0.8, 0.34);
uniform vec2 offset = vec2(0.6, 0.2);      // beside the head, in the lens's own plane (m)
void vertex() {
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
	MODELVIEW_NORMAL_MATRIX = mat3(MODELVIEW_MATRIX);
	VERTEX.xy = VERTEX.xy * size + offset;
}
void fragment() {
	vec2 p = (UV - vec2(0.5)) * size * vec2(1.0, 1.0);
	vec2 h = vec2(size.x * 0.5, size.y * 0.5 - size.y * 0.16);
	float rad = 0.07;
	vec2 q = abs(p - vec2(0.0, -size.y * 0.08)) - (h - vec2(rad));
	float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad;
	// the tail, down and to the left (y is down in UV)
	vec2 t = p - vec2(-size.x * 0.18, size.y * 0.3);
	float tail = max(abs(t.x + t.y * 0.35) - (0.05 - t.y * 0.6), abs(t.y) - size.y * 0.16);
	float s = min(d, tail);
	if (s > 0.0) discard;
	ALBEDO = s > -0.018 ? vec3(0.16, 0.12, 0.1) : vec3(1.0, 0.98, 0.94);
	ALPHA = 1.0;          // the see-through pass: drawn over the roses and the doorframe, under its words
}
"""

func _ready() -> void:
	var q := QuadMesh.new()
	q.size = Vector2(1, 1)
	var sh := Shader.new()
	sh.code = SHADER
	_mat.shader = sh
	q.material = _mat
	card.mesh = q
	card.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	card.name = "Card"
	card.extra_cull_margin = 1.0
	_mat.render_priority = 1
	add_child(card)
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.no_depth_test = true
	label.render_priority = 2
	label.font_size = 48
	label.outline_size = 0
	label.pixel_size = TEXT_H / 48.0
	label.modulate = Color(0.14, 0.1, 0.08)
	label.name = "Words"
	add_child(label)
	visible = false

func show_text(t: String) -> void:
	if t != text:
		text = t
		label.text = t
		var w := 0.2 + float(t.length()) * TEXT_H * 0.56
		var off := Vector2(0.2 + w * 0.5, 0.2)
		_mat.set_shader_parameter("size", Vector2(w, TEXT_H * 2.2))
		_mat.set_shader_parameter("offset", off)
		label.offset = Vector2(off.x, off.y + 0.03) / label.pixel_size
	visible = true

func hide_now() -> void:
	visible = false
