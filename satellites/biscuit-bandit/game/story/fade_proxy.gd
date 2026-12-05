class_name StoryFadeProxy
extends Node3D
## (brief 139, CAT SEEN) A point in the lens's fade group (the DOG lane's follow_cam reads the group `cam_fade`:
## a plain Node3D within 0.4 m of the line from the lens to the dog is "between"). It fades its mesh through
## `cam_fade(alpha)`; a mesh with many points takes the most faded of them. Points, not the mesh itself: a
## VisualInstance3D in that group stops the lens's step (follow_cam.gd 542 puts AABB.intersects_segment, a
## Variant, into a bool), asked of the DOG lane.
var target: GeometryInstance3D

func cam_fade(alpha: float) -> void:
	if target == null or not is_instance_valid(target):
		return
	var want: Dictionary = target.get_meta("fade_want", {})
	want[get_instance_id()] = 1.0 - alpha
	target.set_meta("fade_want", want)
	var m := 0.0
	for k in want:
		m = maxf(m, float(want[k]))
	target.transparency = m

## Points over a mesh's box, `step` metres apart (at least one), each fading it.
static func cover(mi: GeometryInstance3D, step := 0.5) -> int:
	var bb: AABB = mi.global_transform * mi.get_aabb()
	var n := Vector3i(maxi(1, ceili(bb.size.x / step)), maxi(1, ceili(bb.size.y / step)), maxi(1, ceili(bb.size.z / step)))
	var made := 0
	for ix in n.x:
		for iy in n.y:
			for iz in n.z:
				var p := StoryFadeProxy.new()
				p.name = "Fade%d" % made
				p.target = mi
				mi.add_child(p)
				p.global_position = bb.position + Vector3((ix + 0.5) * bb.size.x / n.x, (iy + 0.5) * bb.size.y / n.y, (iz + 0.5) * bb.size.z / n.z)
				p.add_to_group("cam_fade")
				made += 1
	return made
