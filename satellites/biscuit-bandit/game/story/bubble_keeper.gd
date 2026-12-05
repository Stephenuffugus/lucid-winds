class_name StoryBubbleKeeper
extends Node
## Speech bubbles are never cut by the screen's edge, and never bigger than a line
## of about 30 px on the phone's 390 (5 Dec, the director's fault 5: "Oh! Hello, you"
## on her sill was huge and cut by the top of the screen). Runs after everyone has
## placed their bubble (process_priority): a bubble whose box would leave the
## picture is slid back inside at the same depth; close up its pixel size shrinks
## so the line stays a readable size. The owners keep their own bubbles; this only
## moves them for the frame.

const MARGIN := 8.0
const TOP := 96.0             # under the pill, the paw-print meter and (step 10) the goal line (it ends about 90 px down)
const OFF := 0.5              # a speaker further off the picture than half its bubble is left off (never dragged in)
const MAX_PX := 30.0          # a line's height on screen at most (pixels of a 390 px tall view)
const REF_H := 390.0
var cam: Camera3D
var bubbles: Array = []       # [Label3D, rest local position, rest pixel size]
var clamped := 0              # frames a bubble was slid back inside (rule tests)
var last: Dictionary = {}     # the last kept bubble: text, screen rect (rule tests)

func _ready() -> void:
	process_priority = 1000

func add(b: Label3D, rest: Vector3) -> void:
	bubbles.append([b, rest, b.pixel_size])

func _process(_dt: float) -> void:
	if cam == null or not is_instance_valid(cam):
		return
	var vp := get_viewport().get_visible_rect().size
	var u := vp.y / REF_H
	for e in bubbles:
		var b: Label3D = e[0]
		if not is_instance_valid(b) or not b.visible or b.text == "":
			continue
		if not StoryWords.BUBBLES:
			b.visible = false                 # "sounds only" (StoryWords.BUBBLES): the person's own sound still plays
			continue
		var rest: Vector3 = e[1]
		var ps0: float = e[2]
		var par := b.get_parent() as Node3D
		if par == null:
			continue
		var anchor := par.to_global(rest)
		b.position = rest
		b.pixel_size = ps0
		if cam.is_position_behind(anchor):
			continue
		var depth := -(cam.global_transform.affine_inverse() * anchor).z
		if depth <= 0.05:
			continue
		var wpp := 2.0 * depth * tan(deg_to_rad(cam.fov) * 0.5) / vp.y
		var line_px := float(b.font_size) * ps0 / wpp
		if line_px > MAX_PX * u:
			b.pixel_size = MAX_PX * u * wpp / float(b.font_size)
			line_px = MAX_PX * u
		var w := float(b.text.length()) * 0.56 * line_px + float(b.outline_size) * b.pixel_size / wpp
		var h := line_px * 1.25
		var sp := cam.unproject_position(anchor)
		if sp.x < -w * OFF or sp.x > vp.x + w * OFF or sp.y > vp.y + h or sp.y < -h * 3.0:
			continue                     # the speaker is out of the picture: so is the bubble
		var c := Vector2(clampf(sp.x, MARGIN * u + w * 0.5, vp.x - MARGIN * u - w * 0.5),
			clampf(sp.y, TOP * u + h * 0.5, vp.y - MARGIN * u - h * 0.5))
		if w >= vp.x - 2.0 * MARGIN * u:
			c.x = vp.x * 0.5
		if c.distance_to(sp) > 0.5:
			b.global_position = cam.project_position(c, depth)
			clamped += 1
		last = {"text": b.text, "rect": [snappedf(c.x - w * 0.5, 0.1), snappedf(c.y - h * 0.5, 0.1), snappedf(w, 0.1), snappedf(h, 0.1)],
			"view": [vp.x, vp.y], "px": snappedf(line_px, 0.1)}
