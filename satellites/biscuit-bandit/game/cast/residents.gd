class_name CastResidents
## The first residents (CAST lane), each made on the person kit from a few
## numbers, each with a mood and one gesture that is theirs. Roles only: no one
## has a name. `CastResidents.make("old_lady")` returns a CastPerson ready to
## add; `person.signature()` plays the gesture that is theirs.

const BAKER := {"height": 1.64, "build": 0.6, "frame": 0.3, "bust": 0.6, "skin": Color(0.76, 0.56, 0.43),
	"hair": Color(0.2, 0.13, 0.1), "hair_style": "bun", "top": Color(0.76, 0.3, 0.36), "sleeves": "rolled", "bottom": Color(0.28, 0.27, 0.33),
	"bottom_kind": "skirt", "trim": Color(0.22, 0.21, 0.26), "legs_col": Color(0.32, 0.27, 0.27), "shoes": Color(0.25, 0.18, 0.16),
	"apron": Color(0.96, 0.95, 0.9), "hat": "kerchief", "hat_col": Color(0.95, 0.94, 0.9), "flour": true, "hand_l": "loaf_arm", "cheeks": true}

const ROLES := {
	# short and round, a lilac cardigan open over a cream blouse (buttons), a navy skirt with a hem,
	# thick tights, white hair in a bun, glasses on a chain; she laughs with her whole body
	"old_lady": {"mood": "kind", "gesture": "laugh", "spec": {"age": "old", "height": 1.56, "build": 0.85, "frame": 0.15, "bust": 0.7,
		"skin": Color(0.95, 0.8, 0.7), "hair": Color(0.95, 0.94, 0.92), "hair_style": "bun",
		"top": Color(0.62, 0.42, 0.62), "top_kind": "cardigan", "blouse": Color(0.96, 0.92, 0.84), "bottom": Color(0.3, 0.34, 0.54), "bottom_kind": "skirt",
		"trim": Color(0.22, 0.25, 0.42), "legs_col": Color(0.62, 0.5, 0.44), "shoes": Color(0.42, 0.22, 0.22), "eyes": Color(0.25, 0.35, 0.55),
		"glasses": true, "chain": true, "cheeks": true, "laugh_whole": 1.0, "knitting": true}},
	# tall and thin, a red jacket with a white collar and brass buttons, navy trousers, a peaked cap
	# with a badge, the satchel across him; a nervous look over his shoulder at dogs
	"postman": {"mood": "nervous", "gesture": "glance", "spec": {"height": 1.84, "build": 0.12, "frame": 0.85,
		"skin": Color(0.86, 0.66, 0.52), "hair": Color(0.22, 0.14, 0.09), "hair_style": "short",
		"top": Color(0.76, 0.18, 0.16), "top_kind": "jacket", "collar": Color(0.95, 0.95, 0.93), "bottom": Color(0.16, 0.19, 0.32),
		"shoes": Color(0.1, 0.08, 0.08), "hat": "cap", "hat_col": Color(0.16, 0.19, 0.32), "cap_badge": true,
		"bag": "satchel", "bag_col": Color(0.5, 0.3, 0.15), "hand_r": "letters"}},
	# a girl of about eight: a yellow T-shirt with a blue stripe, shorts, red trainers with white soles,
	# curly black hair; a ball; she bounces on her toes
	"child": {"mood": "happy", "gesture": "bounce", "spec": {"age": "child", "height": 1.27, "build": 0.3, "frame": 0.3,
		"skin": Color(0.55, 0.36, 0.25), "hair": Color(0.1, 0.07, 0.05), "hair_style": "curly",
		"top": Color(0.98, 0.76, 0.18), "detail": "stripe", "trim": Color(0.22, 0.42, 0.8), "bottom": Color(0.24, 0.4, 0.66), "bottom_kind": "shorts",
		"shoes": Color(0.88, 0.25, 0.25), "soles": Color(0.96, 0.96, 0.94), "legs_col": Color(0.55, 0.36, 0.25),
		"eyes": Color(0.14, 0.08, 0.05), "hand_r": "ball", "cheeks": true}},
	# a retired man, broad and a little round: a green shirt with a chest pocket, sleeves rolled,
	# brown trousers, green boots, grey hair under a flat cap, a watering can and a kneeling pad
	"gardener": {"mood": "kind", "gesture": "water", "spec": {"height": 1.75, "build": 0.55, "frame": 0.7,
		"skin": Color(0.66, 0.47, 0.34), "hair": Color(0.7, 0.7, 0.68), "hair_style": "bald",
		"top": Color(0.42, 0.58, 0.32), "detail": "pocket", "trim": Color(0.34, 0.48, 0.26), "bottom": Color(0.48, 0.36, 0.24),
		"shoes": Color(0.22, 0.36, 0.26), "hat": "flatcap", "hat_col": Color(0.5, 0.42, 0.32), "hand_r": "can", "hand_l": "pad"}},
	# the baker (the book's 3.6; the shopkeeper became her): brisk, warm and floury; a raspberry blouse with the
	# sleeves rolled, floury forearms, a long white apron, a white kerchief over her bun, a smudge of flour on her
	# cheek, a long loaf tucked under her arm; she dusts her hands on her apron (a small white puff)
	"baker": {"mood": "kind", "gesture": "dust", "tuck_l": 1.0, "spec": BAKER},
	"shopkeeper": {"mood": "kind", "gesture": "dust", "tuck_l": 1.0, "spec": BAKER},
}

static func make(role: String) -> CastPerson:
	var r: Dictionary = ROLES[role]
	var p := CastPerson.new(r["spec"])
	p.role = role
	p.signature_act = str(r["gesture"])
	p.set_mood(str(r["mood"]))
	p.role_mood = str(r["mood"])
	if r.has("fold"):
		p.base_ch["fold"] = float(r["fold"])
	if r.has("tuck_l"):
		p.base_ch["tuck_l"] = float(r["tuck_l"])
	p.make()
	return p
