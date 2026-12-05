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
uniform float grow = 1.0;                  // larger far away (the words keep MIN_PX on the screen)
void vertex() {
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
	MODELVIEW_NORMAL_MATRIX = mat3(MODELVIEW_MATRIX);
	VERTEX.xy = (VERTEX.xy * size + offset) * grow;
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

var _w := 0.0
var _base := Vector2.ZERO
var off_now := Vector2.ZERO        # where it is this frame, beside the head in the lens's plane (m)
const EDGE_PX := 8.0
const MIN_PX := 11.0
const MAX_GROW := 2.6
const MAX_PX := 26.0               # (brief 128) the words' most on the screen, however near the lens
const MIN_SHRINK := 0.35

func _enter_tree() -> void:
	if not (self in _all):
		_all.append(self)

func _exit_tree() -> void:
	_all.erase(self)

func show_text(t: String) -> void:
	if t != text:
		text = t
		label.text = t
		_w = 0.2 + float(t.length()) * TEXT_H * 0.56
		_base = Vector2(0.2 + _w * 0.5, 0.2)
		_mat.set_shader_parameter("size", Vector2(_w, TEXT_H * 2.2))
		off_now = Vector2.INF
	visible = true
	_fit()

## (brief 128) It stays INSIDE the picture: a head near the top of the frame (the chase lens on a
## grown-up on her step: "Tut tut!" was cut off) puts it lower beside the head; near the right
## edge it goes to the head's other side.
func _fit(cam: Camera3D = null) -> void:
	var off := _base
	if cam == null and is_inside_tree():
		cam = get_viewport().get_camera_3d()
	if cam != null:
		var vs := cam.get_viewport().get_visible_rect().size
		var up := cam.global_transform.basis.y
		var rt := cam.global_transform.basis.x
		var depth := -(cam.global_transform.affine_inverse() * global_position).z
		if depth > 0.1 and vs.y > 1.0:
			var wpp := 2.0 * depth * tan(deg_to_rad(cam.fov) * 0.5) / vs.y
			# words never smaller than MIN_PX on the screen (a call from 12 m read about 6 px): the card
			# grows with the distance, at most MAX_GROW times; and never bigger than MAX_PX (the beat lens
			# 1.35 m from her: 53 px words on a card a third of the screen wide, its words off the top)
			var px := TEXT_H / wpp
			var grow := clampf(MIN_PX / maxf(px, 0.1), 1.0, MAX_GROW) if px < MAX_PX else clampf(MAX_PX / px, MIN_SHRINK, 1.0)
			var right := cam.unproject_position(global_position + rt * (off.x + _w * 0.5) * grow)
			if right.x > vs.x - EDGE_PX:
				off.x = -off.x
			if absf(grow - scale.x) > 0.01:
				scale = Vector3.ONE * grow          # the words (Label3D)
				_mat.set_shader_parameter("grow", grow)   # the card (its shader keeps no scale)
			var top := cam.unproject_position(global_position + (up * (off.y + TEXT_H * 1.1) + rt * off.x) * grow)
			if top.y < EDGE_PX:
				off.y -= (EDGE_PX - top.y) * wpp / grow
	if off != off_now:
		_set_off(off)
	if cam != null:
		_keep_clear(cam)

func _set_off(off: Vector2) -> void:
	off_now = off
	_mat.set_shader_parameter("offset", off)
	label.offset = Vector2(off.x, off.y + 0.03) / label.pixel_size

## (brief 137 item 3) Never over another bubble or a head: the card tries its own side, then the
## other side, then higher (a taller neighbour's head), up to about a metre; where every place covers
## something it is hidden this frame (a hail's waits its turn). `blocked` says so (the rules read it).
static var _all: Array = []
var blocked := false
func _keep_clear(cam: Camera3D) -> void:
	var others := []
	for b in _all:
		if b != self and is_instance_valid(b) and not (b as Node).is_queued_for_deletion() and (b as Node3D).is_visible_in_tree() and not bool(b.get("blocked")):
			others.append((b as CastBubble).screen_rect(cam).grow(2.0))
	var own := get_parent()
	if is_inside_tree():
		for n in get_tree().get_nodes_in_group("greetable"):
			if n == own or not (n is CastPerson) or n.is_queued_for_deletion() or not (n as Node3D).is_visible_in_tree():
				continue
			var hr := float(n.get("hr"))
			var hc: Vector3 = (n as Node3D).global_transform * (n.call("bone_global", "head") as Transform3D).origin
			if cam.is_position_behind(hc) or cam.global_position.distance_to(hc) > 30.0:
				continue
			var c := cam.unproject_position(hc)
			var e := cam.unproject_position(hc + cam.global_transform.basis.y * hr * 1.3)
			var rr := absf(c.y - e.y)
			others.append(Rect2(c - Vector2(rr * 0.8, rr), Vector2(rr * 1.6, rr * 1.9)))
	if others.is_empty():
		blocked = false
		return
	var base := off_now
	var vs := cam.get_viewport().get_visible_rect().size
	var cands := [base, Vector2(-base.x, base.y)]
	for up in [1.6, 3.2, 4.8]:
		cands.append_array([Vector2(base.x, base.y + TEXT_H * up), Vector2(-base.x, base.y + TEXT_H * up)])
	for cand in cands:
		_set_off(cand)
		var r := screen_rect(cam)
		if r.position.y < EDGE_PX * 0.5 or r.position.x < EDGE_PX * 0.5 or r.end.x > vs.x - EDGE_PX * 0.5:
			continue                  # (the fit's own rule: the card stays inside the picture)
		var hit := false
		for o in others:
			if r.intersects(o):
				hit = true
				break
		if not hit:
			blocked = false
			card.visible = true
			label.visible = true
			return
	_set_off(base)
	# only a hail's call waits its turn (hidden); a beat's words ("Tut tut!") always show, on its own side
	var own_perf = own.get("performing") if own != null else null
	blocked = own_perf != null and str(own_perf) == "hail"
	card.visible = not blocked
	label.visible = not blocked

## The card's corners on the screen of `cam` (the rules).
func screen_rect(cam: Camera3D) -> Rect2:
	var up := cam.global_transform.basis.y
	var rt := cam.global_transform.basis.x
	var g := scale.x
	var r := Rect2(cam.unproject_position(global_position + (rt * off_now.x + up * off_now.y) * g), Vector2.ZERO)
	for sx in [-0.5, 0.5]:
		for sy in [-0.5, 0.5]:
			r = r.expand(cam.unproject_position(global_position + (rt * (off_now.x + sx * _w) + up * (off_now.y + sy * TEXT_H * 2.2)) * g))
	return r

func hide_now() -> void:
	visible = false
