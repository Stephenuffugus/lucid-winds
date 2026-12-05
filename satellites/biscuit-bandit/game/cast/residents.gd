class_name CastResidents
## The first residents (CAST lane), each made on the person kit from a few
## numbers, each with a mood and one gesture that is theirs. Roles only: no one
## has a name. `CastResidents.make("old_lady")` returns a CastPerson ready to
## add; `person.signature()` plays the gesture that is theirs.

const ROLES := {
	# soft, round, a cardigan, white hair in a bun, glasses on a chain; she laughs with her whole body
	"old_lady": {"mood": "kind", "gesture": "laugh", "spec": {"age": "old", "height": 1.52, "build": 1.0,
		"skin": Color(0.95, 0.8, 0.7), "hair": Color(0.95, 0.94, 0.92), "hair_style": "bun",
		"top": Color(0.62, 0.42, 0.62), "top_kind": "cardigan", "bottom": Color(0.32, 0.36, 0.55), "bottom_kind": "skirt",
		"shoes": Color(0.42, 0.24, 0.24), "eyes": Color(0.25, 0.35, 0.55), "glasses": true, "chain": true, "cheeks": true, "laugh_whole": 1.0}},
	# a bag, a cap, a nervous look over his shoulder at dogs
	"postman": {"mood": "nervous", "gesture": "glance", "spec": {"height": 1.8, "build": 0.15,
		"skin": Color(0.9, 0.72, 0.58), "hair": Color(0.22, 0.14, 0.09), "hair_style": "short",
		"top": Color(0.78, 0.2, 0.17), "top_kind": "jacket", "bottom": Color(0.16, 0.19, 0.32), "shoes": Color(0.12, 0.1, 0.1),
		"hat": "cap", "hat_col": Color(0.16, 0.19, 0.32), "cap_badge": true, "bag": "satchel", "bag_col": Color(0.5, 0.3, 0.15), "hand_r": "letters"}},
	# a child with a ball, bouncing on their toes
	"child": {"mood": "happy", "gesture": "bounce", "spec": {"age": "child", "height": 1.12, "build": 0.35,
		"skin": Color(0.6, 0.4, 0.28), "hair": Color(0.12, 0.08, 0.06), "hair_style": "curly",
		"top": Color(0.98, 0.76, 0.18), "bottom": Color(0.24, 0.45, 0.78), "bottom_kind": "shorts", "shoes": Color(0.9, 0.3, 0.3),
		"eyes": Color(0.16, 0.09, 0.05), "hand_r": "ball", "cheeks": true}},
	# a neighbour who gardens: a hat, a kneeling pad, a watering can
	"gardener": {"mood": "kind", "gesture": "water", "spec": {"height": 1.68, "build": 0.45,
		"skin": Color(0.82, 0.62, 0.48), "hair": Color(0.45, 0.32, 0.2), "hair_style": "pony",
		"top": Color(0.42, 0.6, 0.32), "bottom": Color(0.5, 0.38, 0.25), "shoes": Color(0.25, 0.4, 0.3),
		"hat": "sunhat", "hat_col": Color(0.9, 0.8, 0.52), "hand_r": "can", "hand_l": "pad"}},
	# a shopkeeper: an apron, arms folded, a slow shake of the head
	"shopkeeper": {"mood": "neutral", "gesture": "shake_head", "fold": 1.0, "spec": {"height": 1.74, "build": 0.75,
		"skin": Color(0.88, 0.68, 0.55), "hair": Color(0.3, 0.26, 0.22), "hair_style": "bald",
		"top": Color(0.3, 0.42, 0.62), "bottom": Color(0.25, 0.25, 0.28), "shoes": Color(0.15, 0.12, 0.1),
		"apron": Color(0.94, 0.93, 0.88)}},
}

static func make(role: String) -> CastPerson:
	var r: Dictionary = ROLES[role]
	var p := CastPerson.new(r["spec"])
	p.role = role
	p.signature_act = str(r["gesture"])
	p.set_mood(str(r["mood"]))
	if r.has("fold"):
		p.base_ch["fold"] = float(r["fold"])
	p.make()
	return p
