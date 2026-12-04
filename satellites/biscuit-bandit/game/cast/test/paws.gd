extends SceneTree
## Quick numbers (not a rule): the cat's four paw heights in each pose.
func _init() -> void:
	for pz in ["stand", "sit", "loaf", "crouch"]:
		var c := CastCat.new(0)
		c.make()
		root.add_child(c)
		c.set_pose(pz)
		for f in 150:
			c.t += 1.0 / 60.0
			c.pose_frame(1.0 / 60.0)
		var out := []
		for b in ["fl2_l", "fl2_r", "hl2_l", "hl2_r"]:
			out.append(snappedf(c.bone_global(b).origin.y, 0.001))
		print(pz, " paws ", out, " pelvis ", snappedf(c.bone_global("pelvis").origin.y, 0.001), " tris ", c.tris)
	quit()
