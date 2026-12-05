class_name CastPerson
extends CastRig
## A PERSON (CAST lane): one skinned mesh built in code from a few numbers, on
## the cast's rig: 1 draw call plus its shadow (or a soft blob far away). Since
## 5 Dec real proportions in the game's painted style: a grown-up about seven
## heads tall, a neck, a waist, hips, arms to mid-thigh, hands with a thumb,
## shoes that point forward, hair with a shape, clothes in two or three colours
## with one detail each. Plain strong colours, no outline.
##
## Made from a spec (every key optional):
##   height (m) | build 0 slim .. 1 round | frame 0 narrow .. 1 broad shoulders | bust 0..1
##   age "child" "grown" "old" | heads (how many heads tall; by age if absent)
##   skin, hair, top, bottom, shoes, soles, eyes, legs_col (tights or socks), trim (Color)
##   hair_style "short" "bun" "curly" "pony" "bald" "long" "bob" | band (the pony's tie)
##   hat "" "cap" "flatcap" "sunhat" "beanie" | hat_col, cap_badge (bool)
##   top_kind "shirt" "cardigan" "jacket" | sleeves "long" "rolled" "short" | blouse (Color)
##   bottom_kind "trousers" "skirt" "shorts"
##   detail "collar" "buttons" "pocket" "stripe" "belt" (a jacket has a collar and buttons,
##     a cardigan buttons) | collar, buttons (Color) | scarf (Color) | apron (Color)
##   glasses (bool), chain (bool), cheeks (bool), bag "" "satchel" "handbag", bag_col
##   hand_r, hand_l "" "ball" "can" "letters" "cup" "sandwich" "pad" "trowel" "loaf"
## Driven like the cat (the contract in NOTES-cast.md): set_pose, set_mood,
## set_channels, act(name), the legs follow the node's own speed.

const MOODS := {
	"neutral":   {"smile": 0.12, "mouth_open": 0.0, "brow": 0.0, "worry": 0.0, "eye_open": 1.0, "eye_happy": 0.0},
	"kind":      {"smile": 0.6, "mouth_open": 0.0, "brow": 0.2, "worry": 0.0, "eye_open": 1.0, "eye_happy": 0.15},
	"happy":     {"smile": 0.95, "mouth_open": 0.25, "brow": 0.35, "worry": 0.0, "eye_open": 1.0, "eye_happy": 0.45},
	"cross":     {"smile": -0.75, "mouth_open": 0.0, "brow": -1.0, "worry": 0.0, "eye_open": 0.85, "eye_happy": 0.0},
	"worried":   {"smile": -0.35, "mouth_open": 0.0, "brow": 0.2, "worry": 1.0, "eye_open": 1.1, "eye_happy": 0.0},
	"surprised": {"smile": 0.0, "mouth_open": 0.55, "brow": 1.0, "worry": 0.0, "eye_open": 1.25, "eye_happy": 0.0},
	"nervous":   {"smile": -0.15, "mouth_open": 0.0, "brow": 0.1, "worry": 0.7, "eye_open": 1.15, "eye_happy": 0.0},
	"sleepy":    {"smile": 0.1, "mouth_open": 0.0, "brow": -0.1, "worry": 0.0, "eye_open": 0.45, "eye_happy": 0.0},
	# (5 Dec) fond: a soft closed smile, soft eyes, the inner brows a little up (tender), the head on one side
	"fond":      {"smile": 0.7, "mouth_open": 0.0, "brow": 0.3, "worry": 0.35, "eye_open": 1.0, "eye_happy": 0.42},
}
const ACTS := {"wave": 2.2, "point": 2.0, "tut": 2.2, "shoo": 2.0, "startle": 1.2, "laugh": 2.4, "eat": 2.6, "sip": 2.6,
	"pat": 3.0, "glance": 1.8, "bounce": 2.4, "water": 3.0, "shake_head": 2.6, "dig": 3.0,
	# 5 Dec, the book's own gestures and the hello's: "throw" (at a world point: the ball flies there),
	# "cheeks" (both hands to the cheeks: "Well I never"), "tip_cap", "jump_arms" (jumps with both
	# arms up), "hmph" (hands on hips, chin up, a sniff), "dust" (dusts the hands on the apron),
	# "give" (holds the right hand down to a world point, palm up), "take" (holds out a hand for it)
	"throw": 1.5, "cheeks": 2.2, "tip_cap": 1.6, "jump_arms": 1.5, "hmph": 2.2, "dust": 1.8, "give": 2.0, "take": 2.0,
	# 5 Dec 05:15, a friendship shown by what they DO as she comes near (at = her head): "notice" (a
	# stranger's glance, the head only, then back), "nod_lift" (knows her: a nod and one hand lifted
	# once), "call_pat" (a friend: a wide smile, the greeting, a knee patted to call her), and the best
	# friend's moment, each their own (BEST): "clap", "open_arms" (a crouch, the arms open and CLOSE
	# again), "dance", "slap" (the thighs, laughing), "delight" (both hands up, up on the toes)
	"notice": 1.6, "nod_lift": 1.7, "call_pat": 2.1, "clap": 1.9, "open_arms": 2.2, "dance": 2.2, "slap": 1.9, "delight": 1.7,
	# 5 Dec (STORY): "treat_up" a biscuit held up above her for a trick (Sit, Speak, Up), at = her head
	"treat_up": 2.8,
	# 5 Dec, step 10 (brief 116 item 3): the old lady's comic beats, played through perform():
	# "tut_tut" (brief 128, the comic beat: the gasp, hands to hips, ONE huge wag of the whole arm
	# bent right down to the dog, a hand over her mouth fighting the grin and losing, a laugh, a
	# ruffle of the dog's ears and a kind shoo; 3.9 s), "gasp" (an empty plate: hands to her cheeks).
	# "tut_tut_v1" is the morning's smaller one, kept ONLY for the sheet's OLD row (remove after the look).
	"tut_tut": 3.9, "tut_tut_v1": 4.0, "gasp": 1.8,
	# brief 128 item 3: a BEST FRIEND who sees her coming (within BEST_R = 12 m): the whole arm
	# waved high, the other hand cupped to the mouth for a call, a step toward her, then down
	# with a hand held out to her
	"hail": 4.2}

var spec := {}
var role := ""                   # a resident's role ("old_lady" ...), "" for anyone
var signature_act := ""          # the one gesture that is theirs
var base_ch := {}                # the role's own standing channels (the shopkeeper's folded arms)
var mood := "neutral"
var pose_name := "stand"         # "stand" "sit" "kneel"
var gait := "auto"
var ch := {}
var act_name := ""
var act_t := 0.0
var act_len := 0.0
var act_count := {}
var act_at = null                # a world point for point / pat / water (Vector3 or null)
var gait_now := "stand"
var phase := 0.0
var sm := {}
var w_sit := 0.0
var w_kneel := 0.0
var idle := true
## Mood shows in how they stand (hands on hips, clasped, at the chest); false: arms at rest.
var stance_on := true
var _blink_t := 2.5
var _blink := 0.0
var _look := Vector2.ZERO
var _look_w := 0.0

# measures, set in _build from the spec (metres)
var H := 1.72
var s := 1.0                     # H / 1.7, for things held
var hr := 0.123                  # half the head's height, chin to crown
var hx := 0.09                   # half the head's width
var hz := 0.106                  # half its depth
var heads := 7.0                 # how many heads tall
var leg := 0.86                  # the hip joints' height
var thigh := 0.4
var shin := 0.4
var ankle := 0.077
var neck_base := 1.42
var T := 0.56                    # hips to the neck's base
var sw := 0.19                   # a shoulder joint from the middle
var hw := 0.09                   # a hip joint from the middle
var ua := 0.32
var fa := 0.26
var hand_l := 0.18
var build := 0.3
var frame := 0.5                 # 0 narrow .. 1 broad shoulders
var age := "grown"
## The cheap build (spec "lod": 1): the same bones and the same pose, about 800
## triangles: fewer sides on every shape, no fingers, lids, teeth or buttons. For
## extras (CastExtras draws a crowd of them as one mesh) and for anyone far away.
var lo := false

func sph(bn: String, r: float, pos: Vector3, col: Color, scl := Vector3.ONE, seg := 8, rings := 5, rot := Vector3.ZERO) -> void:
	if lo:
		seg = maxi(4, int(round(seg * 0.55)))
		rings = maxi(2, int(round(rings * 0.5)))
	super(bn, r, pos, col, scl, seg, rings, rot)

func cone(bn: String, r: float, h: float, pos: Vector3, col: Color, rot := Vector3.ZERO, scl := Vector3.ONE, seg := 6, r_top := 0.0) -> void:
	if lo:
		seg = maxi(5, int(round(seg * 0.55)))
	super(bn, r, h, pos, col, rot, scl, seg, r_top)

func tube(path: Array, rad: Array, wts: Array, cols, sides := 8, cap0 := false, cap1 := true, ref := Vector3.UP) -> void:
	if lo:
		sides = maxi(4, int(round(sides * 0.6)))
	super(path, rad, wts, cols, sides, cap0, cap1, ref)

func _init(sp := {}) -> void:
	spec = sp

func set_pose(p: String) -> void:
	pose_name = p

func set_mood(m: String) -> void:
	if MOODS.has(m):
		mood = m

func set_gait(g: String) -> void:
	gait = g

## (item 2) Friendship with the dog, the book's four levels: -1 unset (the mood's own
## stance), 0 a stranger (arms folded or hands behind, turned a little away, chin up,
## a cool face), 1 knows her (arms easy at the sides, a small smile), 2 a friend (hands
## clasped in front, head on one side, leaning to her, a warm smile), 3 a best friend
## (arms open wide, leaning to her, beaming, up on the toes now and then). Each reads
## from six metres by its outline. The face follows the level while the mood is
## neutral, kind or happy; a cross or worried mood still shows over it.
var friend := -1
var role_mood := ""              # a resident's own mood (the postman's nervous): the levels show over it too
const FRIEND_FACE := [
	{"smile": -0.1, "brow": -0.4, "eye_open": 0.88, "eye_happy": 0.0, "mouth_open": 0.0},
	{"smile": 0.3, "brow": 0.05, "eye_open": 1.0, "eye_happy": 0.1, "mouth_open": 0.0},
	{"smile": 0.75, "brow": 0.3, "eye_open": 1.0, "eye_happy": 0.35, "mouth_open": 0.0},
	{"smile": 1.0, "brow": 0.6, "eye_open": 1.05, "eye_happy": 0.55, "mouth_open": 0.15},
]
func set_friend(level: int) -> void:
	friend = clampi(level, -1, 3)

## (5 Dec, the STORY lane's ask) Knitting: both hands low together (in the lap when
## seated), the needles ticking, the head bowed to the work; a hello or an act takes the
## hands away and they go back to it after. Or the channel "knit" (0..1).
var knitting := false
func set_knitting(on: bool) -> void:
	knitting = on

## (5 Dec 05:15, the director: "a friendship shows in what a person DOES when she comes
## near, not in a held pose") When she comes within REACT_R (after being beyond
## REARM_R), each level does its own thing once and then settles:
##   0 a stranger glances at her (the head only) and goes back to their business;
##   1 knows her: a nod and one hand lifted once, a small smile;
##   2 a friend: a wide smile, the greeting (signal voice("greet")), turns to her and
##     pats a knee to call her;
##   3 a best friend: the whole body for a moment, each their own (BEST), then a warm
##     ordinary stand.
## Friends (2 and 3) keep their body turned to her while she is within REACT_R.
## No arm is ever held straight out for more than a second (rule no_straight_arms).
## `react_near = false` switches it off; `react(level)` plays it now (the STORY lane,
## when a level goes up). Unset (-1, the extras) does nothing new.
signal reacted(level: int, what: String)
signal voice(what: String)                  # "greet": the friend's greeting sound (the SOUND lane's file)
const REACT_R := 5.0
const REARM_R := 7.5
const BEST_R := 12.0               # a best friend greets her from this far (brief 128 item 3)
## (brief 137 item 3) one hail at a time: `hail_speaker` is the friend whose call is heard and read
## now; a best friend who sees her while another calls (or while a nearer best friend has yet to see
## her) waves instead (`hail_quiet`: the whole arm, no bubble, no sound). Words only within
## HAIL_WORDS_R of the lens (at 12 m they were 6 px): beyond it, the arm and the "hail_far" sound.
static var hail_speaker: Node = null
var hail_quiet := false
var _stride_k := 1.0
const HAIL_WORDS_R := 8.0

func _lens_m() -> float:
	var p = lens_pos()
	return (p as Vector3).distance_to(global_position) if p is Vector3 else 0.0

func _may_call(d: Node3D, dist: float) -> bool:
	if hail_speaker != null and is_instance_valid(hail_speaker) and not hail_speaker.is_queued_for_deletion() and hail_speaker != self and str(hail_speaker.get("performing")) == "hail" and not bool(hail_speaker.get("hail_quiet")):
		return false
	if not is_inside_tree():
		return true
	for n in get_tree().get_nodes_in_group("greetable"):
		if n == self or not (n is CastPerson):
			continue
		var o: CastPerson = n
		if o.is_queued_for_deletion() or o.friend < 3 or not o.react_near or not o._far_armed or not o.is_visible_in_tree():
			continue
		var od := Vector2(o.global_position.x - d.global_position.x, o.global_position.z - d.global_position.z).length()
		if od < dist - 1.0 and od < BEST_R + 2.0:
			return false            # a nearer best friend will call when she sees her
	return true
var _far_armed := true
const BEST := {"old_lady": "clap", "postman": "open_arms", "child": "dance", "gardener": "slap", "baker": "delight", "shopkeeper": "delight"}
const BEST_SEATED := {"dance": "delight", "open_arms": "clap"}
var react_near := true
var _rx_armed := true
var _warm_to = null               # a friend's body turns to her while she is near

## The reaction a level plays (BEST by role for a best friend; anyone else "delight").
func reaction_for(level: int) -> String:
	match level:
		0:
			return "notice"
		1:
			return "nod_lift"
		2:
			return "call_pat"
		3:
			var b := str(BEST.get(role, "delight"))
			if pose_name == "sit" or w_sit > 0.5:
				b = str(BEST_SEATED.get(b, b))
			return b
	return ""

## Play the friendship's reaction now (at her head, or ahead if no dog). False if busy.
func react(level := -2) -> bool:
	var lv := friend if level == -2 else level
	if lv < 0 or hello_step != "" or act_name != "":
		return false
	var d := dog_node()
	var at: Vector3 = CastRig.dog_head_of(d) if d != null else to_global(Vector3(0, 0.5, -2.0))
	var what := reaction_for(lv)
	act(what, 0.0, at)
	reacted.emit(lv, what)
	if lv >= 2:
		voice.emit("greet")
	return true

func _friendly_mood() -> bool:
	return friend >= 0 and (mood in ["neutral", "kind", "happy", "fond"] or mood == role_mood)

func set_channels(c: Dictionary) -> void:
	ch = c

## A gesture; `at` (a world point) aims point, pat and water. False for an unknown name.
func act(nm: String, seconds := 0.0, at = null) -> bool:
	if not ACTS.has(nm):
		return false
	act_name = nm
	act_t = 0.0
	act_len = seconds if seconds > 0.0 else float(ACTS[nm])
	act_at = at
	act_count[nm] = int(act_count.get(nm, 0)) + 1
	return true

func stop_act() -> void:
	act_name = ""

## The resident's own gesture (see CastResidents), aimed at `at` if it needs a point.
func signature(at = null) -> bool:
	return act(signature_act, 0.0, at) if signature_act != "" else false

func acting() -> String:
	return act_name

# ------------------------------------------------------------------ far away: the cheap builds (brief 137)
## Beyond 10 m from the lens a person wears a build of about 300 triangles, beyond 25 m about 120
## (CastRig's far builds: the same bones, pose and material, no shadow of its own, made once on
## first use). Both keep what reads at that size: the height and build, the coat's and the
## trousers' colours, the hair or the hat, arms and legs that walk and wave. Never a change inside
## 9 m of the lens, never during a hello or a beat; a beat begins on the full build (perform()).
## (Was: the ~900 triangle `lo` build beyond 8 m from the DOG, which changed in plain view.)
const FAR_AT := [10.0, 25.0]

func build_held() -> bool:
	return hello_step != "" or performing != ""

## Is she far? (kept for older callers: true on either cheap build)
var lod_far: bool:
	get:
		return build_level > 0

func _far_shapes(level: int) -> void:
	var was_lo := lo
	lo = false
	var v2 := CastRig.face_v >= 2
	var skin := _c("skin", Color(0.94, 0.76, 0.62))
	if v2:
		skin = CastRig.safe_skin(skin)
	var hair := _c("hair", Color(0.28, 0.18, 0.12))
	var top := _c("top", Color(0.3, 0.45, 0.7))
	var bottom := _c("bottom", Color(0.28, 0.3, 0.38))
	var shoes := _c("shoes", Color(0.2, 0.15, 0.12))
	var legs_col := _c("legs_col", skin)
	var bottom_kind := str(spec.get("bottom_kind", "trousers"))
	var top_kind := str(spec.get("top_kind", "shirt"))
	var jk := top_kind in ["jacket", "cardigan"]
	var apron = spec.get("apron", null)
	var coat_col: Color = apron if apron is Color and level == 2 else top
	var sleeves := str(spec.get("sleeves", "short" if (top_kind == "shirt" and age == "child") else ("rolled" if top_kind == "shirt" else "long")))
	var style := str(spec.get("hair_style", "short"))
	var hat := str(spec.get("hat", ""))
	var hcol := _c("hat_col", Color(0.2, 0.25, 0.45))
	var u := H
	var mid := level == 1
	var sides_l := 4 if mid else 3
	var knee := leg - thigh
	# ---- legs: hip, knee, ankle (the far one: the ankle ring in the shoe's colour)
	for e in [["l", -1.0], ["r", 1.0]]:
		var x: float = float(e[1]) * hw
		var l0: String = "leg0_" + e[0]
		var l1: String = "leg1_" + e[0]
		var ft: String = "foot_" + e[0]
		var trous := bottom_kind == "trousers"
		var c_hip := bottom if bottom_kind != "skirt" else legs_col
		var c_knee := bottom if trous else legs_col
		var c_ank := (bottom.darkened(0.12) if trous else legs_col) if mid else shoes
		var r0 := (0.056 + 0.014 * build) * u * (1.04 if trous else 1.0)
		var r1 := (0.036 + 0.006 * build) * u * (1.2 if trous else 1.0)
		var r2 := (0.031 if trous else 0.022) * u
		tube([Vector3(x, leg + 0.03 * u, 0.0), Vector3(x, knee, 0.0), Vector3(x, ankle + 0.008 * u, 0.006 * u)],
			[r0, r1, r2], [[l0, l0, 0.0], [l0, l1, 0.5], [l1, ft, 0.3]], [c_hip, c_knee, c_ank], sides_l, false, false)
		if mid:
			boxm(ft, Vector3(0.06 * u, 0.045 * u, 0.15 * u), Vector3(0, -ankle + 0.022 * u, -0.03 * u), shoes)
	mark("far_legs")
	# ---- the torso: (a skirt's hem), the hips, the waist, the chest, the shoulders, the neck
	var us := [-0.16, 0.3, 0.64, 0.9] if mid else [-0.16, 0.5, 0.9]
	var hem_u := -0.07 if jk else 0.3
	var tpath := []
	var trad := []
	var twts := []
	var tcols := []
	if bottom_kind == "skirt":
		var hem_y := leg - thigh - 0.05 * u
		var hr2 := (0.15 + 0.035 * build) * u
		tpath.append(Vector3(0, hem_y, 0.0))
		trad.append(Vector2(hr2, hr2 * 0.9))
		twts.append(["hips", "hips", 0.0])
		tcols.append(bottom)
	for uu in us:
		var r := _ring(uu)
		tpath.append(Vector3(0, leg + uu * T, r.z))
		trad.append(Vector2(r.x, r.y) * (1.04 if uu < 0.0 and jk else 1.0))
		twts.append(_torso_w(uu))
		tcols.append(bottom if uu < hem_u else coat_col)
	if mid:
		tpath.append(Vector3(0, neck_base + 0.03 * u, 0.004 * u))
		trad.append(Vector2(0.034, 0.034) * u)
		twts.append(["neck", "neck", 0.0])
		tcols.append(skin)
	if apron is Color and mid:
		paint = func(p: Vector3, n: Vector3, c: Color, tag: String) -> Color:
			return apron if tag == "torso" and n.z < -0.5 and p.y > leg + 0.05 * T and p.y < leg + 0.9 * T else c
		paint_tag = "torso"
	tube(tpath, trad, twts, tcols, 5 if mid else 4, true, true, Vector3(0, 0, -1))
	paint_tag = ""
	paint = Callable()
	mark("far_torso")
	# ---- arms: the shoulder, the elbow, the wrist, the hand
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var a0: String = "arm0_" + e[0]
		var a1: String = "arm1_" + e[0]
		var hd: String = "hand_" + e[0]
		var sh := rest_at(a0)
		var el := rest_at(a1)
		var wr := rest_at(hd)
		var tip := wr + Vector3(0, -hand_l * 0.85, 0)
		var ra := (0.034 + 0.01 * build) * u * (1.12 if jk else 1.0)
		var c_el := top if sleeves != "short" else skin
		var c_wr := top if sleeves == "long" else skin
		if mid:
			tube([sh + Vector3(0, 0.01 * u, 0), el, wr, wr + Vector3(0, -0.012 * u, 0), tip],
				[ra, ra * 0.78, ra * 0.62, 0.022 * u, 0.018 * u],
				[[a0, a0, 0.0], [a0, a1, 0.5], [a1, a1, 0.0], [hd, hd, 0.0], [hd, hd, 0.0]],
				[top, c_el, c_wr, skin, skin], 4, false, true)
		else:
			tube([sh + Vector3(0, 0.01 * u, 0), el, tip], [ra, ra * 0.72, 0.02 * u],
				[[a0, a0, 0.0], [a0, a1, 0.5], [hd, hd, 0.0]], [top, c_el, skin], 3, false, false)
	mark("far_arms")
	# ---- the head: one ball, painted hair (or a hat) over the face; the hair's own shape where it reads
	var cap_col: Color = hair
	var cap_h := 0.4                     # the hairline: hair above it, lower behind (+z is the back of the head)
	if hat in ["cap", "flatcap", "kerchief", "beanie"]:
		cap_col = hcol
		cap_h = 0.32 if hat != "beanie" else 0.12
	var hair_back := style in ["bun", "long", "bob", "pony", "curly"]
	var colf := func(d: Vector3) -> Color:
		if style == "bald" and hat == "":
			return hair if d.z > 0.35 and absf(d.y) < 0.3 else skin
		if d.y > cap_h - 0.45 * (d.z + 1.0):
			return cap_col if (hat == "" or d.y > cap_h - 0.12 * (d.z + 1.0)) else hair
		if hair_back and d.z > -0.1 and d.y > -0.75:
			return hair
		return skin
	var hs := Vector3(hx, hr, hz) * (Vector3(1.08, 1.04, 1.04) if style == "curly" else Vector3.ONE)
	far_ball("head", Vector3(0, 0.02 * hr, 0.02 * hr), hs, 6 if mid else 5, 4 if mid else 3, colf)
	if mid:
		match style:
			"bun":
				if hat == "":
					far_ball("head", Vector3(0, 0.64 * hr, 0.82 * hr), Vector3.ONE * hr * 0.34, 4, 3, func(_d): return hair)
			"pony":
				tube([Vector3(0, 0.45 * hr, 0.85 * hr), Vector3(0, -0.2 * hr, 1.05 * hr), Vector3(0, -0.95 * hr, 0.92 * hr)].map(func(q): return rest_at("head") + q),
					[hr * 0.2, hr * 0.18, hr * 0.06], [["head", "head", 0.0], ["head", "head", 0.0], ["head", "head", 0.0]], hair, 3, false, false)
			"long":
				far_ball("head", Vector3(0, -0.55 * hr, 0.55 * hr), Vector3(0.82, 1.2, 0.46) * hr, 4, 3, func(_d): return hair)
		match hat:
			"cap", "flatcap":
				boxm("head", Vector3(hx * 1.5, hr * 0.06, hr * 0.5), Vector3(0, 0.48 * hr, -0.78 * hr), hcol.darkened(0.35), Vector3(-0.2, 0, 0))
			"sunhat":
				tube([Vector3(0, 0.5 * hr, 0.06 * hr), Vector3(0, 0.56 * hr, 0.06 * hr)].map(func(q): return rest_at("head") + q),
					[hr * 1.55, hr * 1.5], [["head", "head", 0.0], ["head", "head", 0.0]], hcol, 6, true, true)
				far_ball("head", Vector3(0, 0.62 * hr, 0.08 * hr), Vector3(hx * 1.12, hr * 0.42, hz * 1.1), 5, 3, func(_d): return hcol)
	elif hat == "sunhat":
		tube([Vector3(0, 0.5 * hr, 0.06 * hr), Vector3(0, 0.6 * hr, 0.06 * hr)].map(func(q): return rest_at("head") + q),
			[hr * 1.5, hr * 1.0], [["head", "head", 0.0], ["head", "head", 0.0]], hcol, 5, false, true)
	mark("far_head")
	lo = was_lo

# ------------------------------------------------------------------ performances (step 10, item 3)
## A beat a scene asks for by name: the act, the words in a bubble (CastWords, four words at
## most) and the person's own sound (signal `voice`, the SOUND lane plays the file). "tut_tut"
## (4 s), "gasp" (1.8 s), "laugh" (2.4 s); any other act name plays as a plain act.
## While one plays, `performing` holds its name (the rounds' loop waits; a hello does not start).
signal performed(what: String)
var performing := ""
var bubble: Node3D = null          # a CastBubble, made on the first word
const PERFORM_WORDS := {"tut_tut": [["tut_tut", 0.19, 0.58], ["shoo_kind", 0.72, 1.0]], "tut_tut_v1": [["tut_tut", 0.06, 0.7], ["shoo_kind", 0.76, 1.0]],
	"gasp": [["gasp", 0.08, 1.0]], "laugh": [["laugh", 0.05, 0.95]], "hail": [["call", 0.06, 0.5]]}
## "Tut tut" times the dog's own caught look (the DOG lane's set_mood("guilty", 1, s)) so her
## one hopeful wag lands while the old lady fights her grin (k 0.5 to 0.67), and a pat at the
## ruffle (set_mood("pleased")). The STORY lane: call perform("tut_tut", dog) and leave the
## guilty mood to her (a later set_mood("guilty", 1, 4) would push the wag past her laugh).
const TUT_CAUGHT_S := 2.6
var perform_target = null          # the dog (a Node3D) or a point the beat is played AT
var _perf_fired := {}

## What a lens must keep in to tell this person's beat (brief 128, asked of the DOG lane's
## frame_two): the top of her head (hair, a bun, a cap), both hands (a finger wagged high over
## her head, a hand on a dog's head) and her hips (the bend), in the world, this frame.
func frame_points() -> Array:
	var gt := global_transform
	var hr := H / heads
	return [(gt * bone_global("head")).origin + Vector3(0, 0.62 * hr, 0),
		(gt * bone_global("finger_l")).origin, (gt * bone_global("finger_r")).origin,
		(gt * bone_global("hips")).origin]

func perform(what: String, at = null) -> bool:
	if not act(what):
		return false
	# (brief 137) a beat is played on the full build: changed now, as it begins (her whole arm
	# goes up at that instant), and held until it ends; from beyond 25 m it stays the far one
	if build_level > 0 and host == null and lens_dist() < float(FAR_AT[1]):
		build_log.append([0, snappedf(lens_dist(), 0.01), true])
		set_build(0)
	performing = what
	perform_target = at
	_perf_fired = {}
	if knitting:
		set_knitting(false)
	if what == "hail":
		# within HAIL_WORDS_R of the lens the call is words in a bubble (and the "hail" sound); beyond it the
		# whole arm and a call the SOUND lane plays by the name "hail_far"; a friend who only waves says nothing
		if not hail_quiet:
			voice.emit("hail" if _lens_m() <= HAIL_WORDS_R else "hail_far")
	else:
		hail_quiet = false
		voice.emit(what)
	performed.emit(what)
	if what == "tut_tut":
		_perform_aim()
		var d = perform_target
		if d is Node3D and is_instance_valid(d):
			var hp := (global_transform * bone_global("head")).origin
			if d.has_method("hear_person"):
				d.call("hear_person", hp, "Tut tut!")      # she looks UP at her (the caught look's eyes)
			if d.has_method("set_mood"):
				d.call("set_mood", "guilty", 1.0, TUT_CAUGHT_S)
	return true

## Where the beat is aimed this frame: the dog's head (its `head` node, else 0.42 m up), and
## she turns to face the dog.
func _perform_aim() -> void:
	var d = perform_target
	if d is Node3D and is_instance_valid(d):
		var hn = d.get("head")
		act_at = (hn as Node3D).global_position if hn is Node3D and is_instance_valid(hn) else (d as Node3D).global_position + Vector3(0, 0.42, 0)
	elif d is Vector3:
		act_at = d

func _perform_tick() -> void:
	if performing == "":
		return
	if act_name != performing:
		performing = ""
		if bubble != null:
			bubble.call("hide_now")
		return
	var k := act_k()
	if performing == "hail":
		_perform_aim()
		var dh = perform_target
		if k > 0.36 and k < 0.62 and dh is Node3D and is_instance_valid(dh):
			# a step toward her (the root's own step, as in a hello; walking resets it)
			var lq := global_transform.affine_inverse() * (dh as Node3D).global_position
			_step_t = Vector3(lq.x, 0, lq.z).normalized() * 0.55
	if performing == "tut_tut":
		_perform_aim()
		var d = perform_target
		if k >= 0.76 and not _perf_fired.has("pat") and d is Node3D and is_instance_valid(d):
			_perf_fired["pat"] = true
			if d.has_method("set_mood"):
				d.call("set_mood", "pleased", 1.0, 1.2)
	var said := ""
	for w in PERFORM_WORDS.get(performing, []):
		if k >= float(w[1]) and k < float(w[2]):
			said = str(w[0])
	if performing == "hail" and (hail_quiet or _lens_m() > HAIL_WORDS_R):
		said = ""
	if said == "":
		if bubble != null:
			bubble.call("hide_now")
		return
	var line := CastWords.say(role if role != "" else "anyone", said)
	if line == "":
		return
	if bubble == null:
		bubble = CastBubble.new()
		add_child(bubble)
	bubble.global_position = (global_transform * bone_global("head")).origin + Vector3(0, 0.08, 0)
	bubble.call("show_text", line)

func act_k() -> float:
	return clampf(act_t / maxf(act_len, 0.01), 0.0, 1.0) if act_name != "" else -1.0

# ------------------------------------------------------------------ life when they do nothing
## (brief 106, item 1) With `idle` on, a person is never a statue: they breathe, shift
## their weight from foot to foot every few seconds, glance about, and now and then
## fidget in a way that is theirs (FIDGETS). Whatever `idle` says: the head and eyes
## FOLLOW the dog while she is within FOLLOW metres, and when she stops in front of
## them (within TURN_R, in front) the body turns to her. Each person keeps their own
## rhythm (a seed per person), so six standing together are never in step.
const FOLLOW := 8.0
const TURN_R := 2.6
const FIDGETS := {"old_lady": "rub_hands", "postman": "strap", "child": "rock", "gardener": "chin", "shopkeeper": "apron", "baker": "apron"}
## How each walks: [stride (heads... in metres per two steps, as a share of height), leg swing, arm swing, bounce, style]
const WALKS := {
	"small": [0.5, 0.3, 0.3, 0.008, "small"], "skip": [0.78, 0.5, 0.75, 0.016, "skip"], "brisk": [0.86, 0.5, 0.7, 0.012, "brisk"],
	"stroll": [0.7, 0.38, 0.35, 0.01, "stroll"], "": [0.76, 0.42, 0.5, 0.012, ""],
}
const ROLE_WALK := {"old_lady": "small", "child": "skip", "postman": "brisk", "gardener": "stroll"}
static var _made := 0
var _rng := RandomNumberGenerator.new()
var _seeded := false
var _breath_rate := 0.27
var _ws := 0.0                    # weight on: -1 the left foot .. +1 the right
var _ws_t := 0.0
var _ws_next := 3.0
var _glance = null                # a world point glanced at, or null
var _glance_t := 0.0
var _glance_next := 4.0
var _fid := ""
var _fid_t := 0.0
var _fid_len := 0.0
var _fid_next := 9.0
var _gaze := Vector2.ZERO         # the eyes alone darting aside now and then (head units of hr)
var _gaze_t := 1.5
var _follow = null                # the dog's head while she is near
var _turn_to = null               # the dog, when she has stopped in front
var _dog_still := 0.0
var _dog_last := Vector3.INF
## (item 3) Down to her level by default: when she has stopped within DOWN_R, a
## grown-up crouches (the old bend at the waist) with hands on the knees, a child
## kneels, so the face is in the chase camera's frame. A stranger (friend 0) stays up.
const DOWN_R := 2.0
var down_to_her := true
var _near_still := false

func _seed() -> void:
	_seeded = true
	_made += 1
	_rng.seed = hash(str(role) + str(spec.get("height", 0.0)) + str(spec.get("skin", ""))) + _made * 7919
	_breath_rate = _rng.randf_range(0.22, 0.32)
	_ws_next = _rng.randf_range(1.0, 5.0)
	_glance_next = _rng.randf_range(2.0, 6.0)
	_fid_next = _rng.randf_range(4.0, 11.0)
	_ws = _rng.randf_range(-1.0, 1.0)
	_ws_t = _ws
	phase = _rng.randf()               # (brief 137 item 3) never in step with anyone: each walk starts at its own place in the stride
	_stride_k = _rng.randf_range(0.9, 1.1)    # and has its own stride, so two who walk together drift apart

## (brief 137 item 3) Never in step: someone walking within 3 m with the same foot forward for half a
## second makes this one lengthen the stride a little (as people do) until they part.
var _step_same := 0.0
var _step_chk := 0.0
func _out_of_step(dt: float) -> void:
	_step_chk -= dt
	if _step_chk > 0.0:
		return
	_step_chk = 0.2
	if not is_inside_tree():
		return
	var same := false
	for n in get_tree().get_nodes_in_group("greetable"):
		if n == self or not (n is CastPerson):
			continue
		var o: CastPerson = n
		if not o.is_queued_for_deletion() and o.speed > 0.3 and o.global_position.distance_to(global_position) < 3.0 and absf(wrapf(o.phase - phase, -0.5, 0.5)) < 0.08 and get_instance_id() > o.get_instance_id():
			same = true
			break
	_step_same = _step_same + 0.2 if same else 0.0
	if _step_same >= 0.4:
		_stride_k = clampf(_stride_k * 1.07, 0.85, 1.25)
		_step_same = 0.0
	elif not same and _stride_k > 1.12:
		_stride_k = move_toward(_stride_k, 1.0, 0.02)

func _walk() -> Array:
	var w := str(spec.get("walk", ROLE_WALK.get(role, "")))
	return WALKS.get(w, WALKS[""])

func _life_tick(dt: float, moving: bool) -> void:
	if not _seeded:
		_seed()
	# the dog: followed by the eyes within FOLLOW, turned to when she stops in front
	_follow = null
	_turn_to = null
	var d := dog_node()
	if d != null:
		var dp := d.global_position
		var sp := 0.0 if _dog_last == Vector3.INF else Vector2(dp.x - _dog_last.x, dp.z - _dog_last.z).length() / maxf(dt, 0.001)
		_dog_last = dp
		_dog_still = _dog_still + dt if sp < 0.3 else 0.0
		var lp := global_transform.affine_inverse() * dp
		var dist := Vector2(lp.x, lp.z).length()
		_near_still = dist < DOWN_R and lp.z < 0.6 and _dog_still > 0.6 and not moving
		_warm_to = dp if (friend >= 2 and dist < (BEST_R if friend >= 3 else REACT_R) + 0.5 and hello_step == "") else null
		if react_near and friend >= 3:
			# brief 128 item 3: a best friend sees her coming from BEST_R (in front, within ~110 degrees)
			if dist > BEST_R + 2.5:
				_far_armed = true
			elif _far_armed and dist < BEST_R and dist > REACT_R and lp.z < 0.35 * dist and hello_step == "" and act_name == "" and performing == "" and not moving:
				_far_armed = false
				# (brief 137 item 3) ONE hails at a time: the nearest best friend calls; the others wave
				hail_quiet = not _may_call(d, dist)
				if not hail_quiet:
					hail_speaker = self
				perform("hail", d)
		if react_near and friend >= 0:
			if dist > REARM_R:
				_rx_armed = true
			elif _rx_armed and dist < REACT_R and lp.z < 0.8 and hello_step == "" and act_name == "":
				_rx_armed = false
				react(friend)
		if dist < FOLLOW:
			_follow = CastRig.dog_head_of(d)
			if dist < TURN_R and lp.z < 0.4 and _dog_still > 0.6 and not moving:
				_turn_to = dp
	else:
		_near_still = false
		_warm_to = null
	if not idle:
		return
	# weight from foot to foot
	_ws_next -= dt
	if _ws_next <= 0.0:
		_ws_next = _rng.randf_range(3.5, 8.0)
		_ws_t = -signf(_ws_t) * _rng.randf_range(0.6, 1.0) if absf(_ws_t) > 0.2 else (1.0 if _rng.randf() < 0.5 else -1.0)
	_ws = move_toward(_ws, _ws_t, dt * 1.1)
	# the eyes alone dart aside now and then, and come back
	_gaze_t -= dt
	if _gaze_t <= 0.0:
		_gaze_t = _rng.randf_range(1.2, 3.5)
		_gaze = Vector2.ZERO if _gaze != Vector2.ZERO else Vector2(_rng.randf_range(-0.045, 0.045), _rng.randf_range(-0.015, 0.02))
	# a glance about
	_glance_next -= dt
	if _glance != null:
		_glance_t -= dt
		if _glance_t <= 0.0:
			_glance = null
	elif _glance_next <= 0.0:
		_glance_next = _rng.randf_range(3.0, 8.0)
		_glance_t = _rng.randf_range(0.8, 1.8)
		var a := _rng.randf_range(0.5, 1.1) * (1.0 if _rng.randf() < 0.5 else -1.0)
		_glance = to_global(Vector3(-sin(a) * 6.0, H * _rng.randf_range(0.6, 1.05), -cos(a) * 6.0))
	# a fidget of their own
	if _fid != "":
		_fid_t += dt
		if _fid_t >= _fid_len:
			_fid = ""
	else:
		_fid_next -= dt
		if _fid_next <= 0.0:
			_fid_next = _rng.randf_range(7.0, 14.0)
			_fid = str(FIDGETS.get(role, "pocket" if _rng.randf() < 0.5 else "scratch"))
			_fid_t = 0.0
			_fid_len = _rng.randf_range(1.6, 2.4)

# ------------------------------------------------------------------ hello
## The hello contract (BISCUIT-COMMON, 01:40 UTC 5 Dec; the owner: "make it so you
## can interact with the people"). Everyone is in the group "greetable" and answers
## on_dog_hello(dog): turns to her, steps in if she is far, gets down to her (a
## crouch; the old bend at the waist; a child kneels), a hand comes down and she gets
## a fuss, then the one thing that is theirs (ANSWERS). A second hello within
## HELLO_AGAIN seconds is different (a scratch with both hands, then their own
## gesture); a third and on, a wave. Carrying something? They hold out a hand as she
## comes, and the hello hands it over (dog.give, dog.hand_over, item.on_fetched).
## The cast shows it; what it is worth is the STORY lane's (the signals below).
signal hello_answered(answer: String)       # at the end of each answer
signal offers(what: String, at: Vector3)    # "biscuit" "crust" "letter" held to her mouth; "dig" at a spot
signal took(item: Node)                     # the thing from her mouth, now in the right hand
signal threw(to: Vector3)                   # the child's ball: where it will land

const HELLO_AGAIN := 25.0
const ANSWERS := {
	"old_lady": ["biscuit", "cheeks"], "postman": ["letter", "tip_cap"], "child": ["ball", "jump_arms"],
	"gardener": ["dig", "hmph"], "shopkeeper": ["crust", "dust"], "baker": ["crust", "dust"],
}
var greetable := true
var hello_enabled := true
var wants_items := true            # holds out a hand when she comes near carrying something
var down_style := ""               # "crouch" "bend" "kneel" ("" : by age)
var hello_n := 0                   # 0 the first hello, 1 a second soon after, 2 and on
var hello_step := ""               # "" "turn" "down" "fuss" "take" "own" "up"
var hello_answer := ""
var _hello_last := -100.0
var _hello_t := 0.0
var _hello_dog: Node3D = null
var _hello_item = null
var _hello_spot = null
var _hello_sent := false
var _thrown := false
var _h_down := 0.0
var _h_reach := []                 # [[side, world point, weight, "pat" | "palm" | "grip"]]
var _h_look = null
var _h_face = null
var _down := 0.0
var _face_yaw := 0.0
var _step := Vector3.ZERO
var _step_t := Vector3.ZERO
var _sock := {}
var _offer: MeshInstance3D = null
var _held_hidden := {}
var _want := 0.0

func _enter_tree() -> void:
	if greetable:
		add_to_group("greetable")

## Where the dog should stand to say hello (in front of them), at the height of the face
## as it will be when they are down to her (the DOG lane's ask, 5 Dec: aim the two-shot
## at the face). Flatten y for distances.
func greet_spot() -> Vector3:
	return to_global(Vector3(0, greet_height(), -0.8))

## The face's height (local, metres) when down to her for a hello: crouched, bent or
## kneeling (seated: the seated face; a stranger stays up).
func greet_height() -> float:
	var stand := H - hr
	if w_sit > 0.5 or pose_name == "sit":
		return float(ch.get("seat", shin + ankle)) + (H - leg) - hr - 0.1 * H
	if friend == 0 or not hello_enabled:
		return stand
	match _dstyle():
		"kneel":
			return stand * 0.68
		"bend":
			return stand * 0.66
	return stand * 0.56

## (5 Dec, the DOG lane's asks) A person TAKES what she offers: when the dog gives
## (dog.giving(), give_at near them), they come down, hold out a palm under it, call
## dog.hand_over() and the thing goes into their right hand (item.on_fetched). And a
## thing THEY hold out (biscuit, crust, letter) is held still at her mouth for
## `offer_hold` seconds: offering() says what, offer_point() where, and hand_over()
## lets go of it (a Node3D "CastTreat" with meta "what", for the dog's mouth; signal
## given). Not taken in time, it goes back in the pocket.
signal given(what: String, thing: Node3D)
var offer_hold := 2.5
var _offer_live := false

func offering() -> String:
	return hello_answer if (hello_step == "own" and hello_answer in ["biscuit", "crust", "letter"] and _offer_live) else ""

func offer_point() -> Vector3:
	return hand_socket("r").global_position

func hand_over() -> Node3D:
	var what := offering()
	if what == "":
		return null
	var n := Node3D.new()
	n.name = "CastTreat"
	n.set_meta("what", what)
	if _offer != null:
		var mi := MeshInstance3D.new()
		mi.mesh = _offer.mesh
		mi.material_override = _offer.material_override
		mi.rotation = _offer.rotation
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		n.add_child(mi)
		_offer.visible = false
	(get_parent() if get_parent() != null else self).add_child(n)
	n.global_position = hand_socket("r").global_position
	_offer_live = false
	given.emit(what, n)
	_next("up")
	return n

## Take what the dog is giving (called by itself when she gives near them; or by the STORY).
func take_from(dog: Node) -> bool:
	if not (dog is Node3D) or hello_step != "" or dog.get("carrying") == null:
		return false
	_hello_dog = dog
	_hello_item = dog.get("carrying")
	hello_answer = "take"
	hello_n = 0
	act_name = ""
	_next("down")
	return true

## The button's picture: pat, play, give or ask.
func hello_kind() -> String:
	match role:
		"child":
			return "play"
		"postman", "shopkeeper", "baker", "old_lady":
			return "give"
		"gardener":
			return "ask"
	return "pat"

func on_dog_hello(dog: Node) -> void:
	if performing != "":
		return
	if not hello_enabled or not (dog is Node3D):
		return
	hello_n = hello_n + 1 if (_hello_last > -50.0 and t - _hello_last < HELLO_AGAIN) else 0
	_hello_last = t
	_hello_dog = dog
	_hello_t = 0.0
	_hello_sent = false
	_thrown = false
	_hello_item = dog.get("carrying") if wants_items else null
	var own: Array = ANSWERS.get(role, ["pat", "wave"])
	if _hello_item != null:
		hello_answer = "take"
	elif hello_n == 0:
		hello_answer = str(own[0])
	elif hello_n == 1:
		hello_answer = str(own[1])
	else:
		hello_answer = "wave"
	hello_step = "turn"
	act_name = ""
	if dog.has_method("greet"):
		dog.call("greet", 3.0, global_position + Vector3(0, leg, 0))

## A node that follows a hand's grip (an item handed over goes here).
func hand_socket(side := "r") -> Node3D:
	if not _sock.has(side):
		var n := Node3D.new()
		n.name = "Hand" + side.to_upper()
		add_child(n)
		_sock[side] = n
		n.transform = _G[B["held_" + side]]
	return _sock[side]

## Show or hide what a hand holds from its spec (the child's ball after a throw).
func show_held(side: String, on: bool) -> void:
	_held_hidden[side] = not on

func _dstyle() -> String:
	if down_style != "":
		return down_style
	return "kneel" if age == "child" else ("bend" if age == "old" else "crouch")

func _next(step: String) -> void:
	hello_step = step
	_hello_t = 0.0
	_hello_sent = false
	if step == "own":
		match hello_answer:
			"ball":
				var d := _hello_dog
				var to_d := d.global_position - global_position
				to_d.y = 0.0
				var dir := to_d.normalized() if to_d.length() > 0.1 else -global_basis.z
				_hello_spot = global_position + dir.rotated(Vector3.UP, 0.75) * 6.0
				act("throw", 0.0, _hello_spot)
			"dig":
				_hello_spot = to_global(Vector3(0.9, 0, -1.1))
				_hello_spot.y = global_position.y
				act("point", 0.0, _hello_spot)
			"cheeks", "tip_cap", "jump_arms", "hmph", "dust", "wave":
				act(hello_answer)

func _offer_mesh(what: String) -> void:
	if _offer == null:
		_offer = MeshInstance3D.new()
		_offer.name = "Offer"
		_offer.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		hand_socket("r").add_child(_offer)
	var m := StandardMaterial3D.new()
	m.roughness = 0.9
	if what == "letter":
		var bx := BoxMesh.new()
		bx.size = Vector3(0.16 * s, 0.006, 0.11 * s)
		_offer.mesh = bx
		_offer.rotation = Vector3(0.0, 0.0, 0.0)
		m.albedo_color = Color(0.97, 0.95, 0.88)
	elif what == "crust":
		var c := CapsuleMesh.new()
		c.radius = 0.025
		c.height = 0.11
		c.radial_segments = 6
		c.rings = 1
		_offer.mesh = c
		_offer.rotation = Vector3(0, 0, PI * 0.5)
		m.albedo_color = Color(0.72, 0.45, 0.2)
	else:
		var c2 := CylinderMesh.new()
		c2.top_radius = 0.035
		c2.bottom_radius = 0.035
		c2.height = 0.012
		c2.radial_segments = 10
		c2.rings = 1
		_offer.mesh = c2
		_offer.rotation = Vector3(PI * 0.5, 0, 0)
		m.albedo_color = Color(0.86, 0.66, 0.36)
	_offer.material_override = m
	_offer.visible = true

func _hello_tick(dt: float) -> void:
	_h_down = 0.0
	_h_reach = []
	_h_look = null
	_h_face = null
	if hello_step == "":
		_want_item(dt)
		if _near_still and down_to_her and friend != 0 and act_name == "":
			_h_down = 1.0
		if act_name == "open_arms" and act_k() < 0.8 and w_sit < 0.5:
			_h_down = 1.0
		return
	var d := _hello_dog
	if d == null or not is_instance_valid(d) or not d.is_inside_tree():
		hello_step = ""
		return
	_hello_t += dt
	var head := CastRig.dog_head_of(d)
	var mouth := CastRig.dog_mouth_of(d)
	_h_look = head
	_h_face = d.global_position
	var standing := hello_answer == "wave"
	match hello_step:
		"turn":
			var lp := global_transform.affine_inverse() * d.global_position
			lp.y = 0.0
			var dist := lp.length()
			# a kneeling child shuffles in closer, so the pat comes from a bent arm, not one held out
			var near_m := 0.62 if _dstyle() == "kneel" else (0.72 if _dstyle() == "crouch" else 0.6)
			_step_t = lp.normalized() * clampf(dist - near_m, 0.0, 0.9) if (dist > 0.01 and w_sit < 0.5) else Vector3.ZERO
			if _hello_t > 0.45:
				_next("own" if standing else "down")
		"down":
			_h_down = 1.0
			if _hello_t > 0.6:
				_next("take" if hello_answer == "take" else "fuss")
		"fuss":
			_h_down = 1.0
			var w := _ss(0.0, 0.35, _hello_t) * (1.0 - _ss(1.45, 1.75, _hello_t))
			if hello_n == 1:
				var side := d.global_basis.x * 0.09
				var rub := Vector3(0, 0.025 * sin(t * 11.0), 0)
				_h_reach = [["r", head + side + rub, w, "grip"], ["l", head - side - rub, w, "grip"]]
			else:
				_h_reach = [["r", head + Vector3(0, 0.06, 0), w, "pat"]]
			if _hello_t > 1.75:
				_next("up" if hello_answer == "pat" else "own")
		"take":
			_h_down = 1.0
			var w2 := _ss(0.0, 0.4, _hello_t) * (1.0 - _ss(1.7, 2.1, _hello_t))
			_h_reach = [["r", mouth + Vector3(0, -0.02, 0), w2, "palm"]]
			if not _hello_sent and _hello_t > 0.1:
				_hello_sent = true
				if d.has_method("give"):
					d.call("give", hand_socket("r").global_position, 3.0)
			if _hello_t > 1.0 and _hello_item != null:
				var it = d.call("hand_over") if d.has_method("hand_over") else _hello_item
				if it == null:
					it = _hello_item
				if it is Object and (it as Object).has_method("on_fetched"):
					it.call("on_fetched", hand_socket("r"))
				_hello_item = null
				took.emit(it)
			if _hello_t > 2.1:
				_next("up")
		"own":
			match hello_answer:
				"biscuit", "crust", "letter":
					_h_down = 1.0
					var hold_end := 0.4 + offer_hold
					var w3 := _ss(0.0, 0.4, _hello_t) * (1.0 - _ss(hold_end, hold_end + 0.4, _hello_t))
					_h_reach = [["r", mouth + Vector3(0, -0.01, 0), w3, "offer"]]
					if _hello_t < 0.05 and not _offer_live:
						_offer_mesh(hello_answer)
						_offer_live = true
					if not _hello_sent and _hello_t > 0.5:
						_hello_sent = true
						offers.emit(hello_answer, mouth)
					if _hello_t > hold_end and _offer != null:
						_offer.visible = false
						_offer_live = false
					if _hello_t > hold_end + 0.4:
						_next("up")
				"dig":
					if not _hello_sent and _hello_t > 0.3:
						_hello_sent = true
						offers.emit("dig", _hello_spot)
					if act_name == "":
						_next("up")
				_:
					if act_name == "":
						_next("up")
		"up":
			if _hello_t > 0.5:
				hello_step = ""
				hello_answered.emit(hello_answer)

## Holding out a hand for what she carries, as she comes near.
func _want_item(dt: float) -> void:
	var on := false
	var d: Node3D = null
	if wants_items and hello_enabled:
		d = dog_node()
		if d != null and d.get("carrying") != null:
			var lp := global_transform.affine_inverse() * d.global_position
			on = Vector2(lp.x, lp.z).length() < 2.6 and lp.z < 0.3
	_want = move_toward(_want, 1.0 if on else 0.0, dt * 2.5)
	# she is GIVING it to us: take it
	if on and d != null and d.has_method("giving") and bool(d.call("giving")):
		var ga = d.get("give_at")
		if ga is Vector3 and global_position.distance_to(Vector3((ga as Vector3).x, global_position.y, (ga as Vector3).z)) < 1.0:
			take_from(d)
	if _want > 0.001 and d != null:
		_h_reach = [["r", CastRig.dog_mouth_of(d), 0.55 * _ss(0.0, 1.0, _want), "palm"]]
		_h_look = CastRig.dog_head_of(d)

func blob_radius() -> float:
	return (0.2 + 0.06 * build) * H / 1.7

func _aabb() -> AABB:
	return AABB(Vector3(-1.2, -0.2, -1.2), Vector3(2.4, 2.4, 2.4))

func _c(k: String, d: Color) -> Color:
	var v = spec.get(k, d)
	return v if v is Color else d

# ------------------------------------------------------------------ the shapes
## Real proportions in the game's painted style (the owner, 5 Dec: "more realistic
## people"): a grown-up about seven heads tall, an old one six and a half, a child of
## eight about six; shoulders wider than the head; a neck, a waist, hips; arms that
## reach mid-thigh; hands with four fingers and a thumb; shoes that point forward;
## clothes in two or three colours with one detail each. Widths are fractions of the
## height, so a tall thin postman and a short round old lady come from one recipe.
func _build() -> void:
	far_at = FAR_AT.duplicate()
	age = str(spec.get("age", "grown"))
	lo = int(spec.get("lod", 0)) >= 1
	H = float(spec.get("height", 1.27 if age == "child" else (1.58 if age == "old" else 1.72)))
	build = float(spec.get("build", 0.3))
	frame = float(spec.get("frame", 0.5))
	s = H / 1.7
	heads = float(spec.get("heads", 5.9 if age == "child" else (6.7 if age == "old" else 7.0)))
	var head_h := H / heads
	hr = head_h * 0.5
	hx = hr * 0.74
	hz = hr * 0.86
	var legk := 0.465 if age == "child" else (0.485 if age == "old" else 0.5)
	leg = H * legk
	ankle = 0.045 * H
	thigh = (leg - ankle) * 0.5
	shin = (leg - ankle) * 0.5
	neck_base = H - head_h - (0.026 if age == "child" else 0.03) * H
	T = neck_base - leg
	sw = H * ((0.097 if age == "child" else 0.1) + 0.02 * frame + 0.012 * build)
	hw = H * (0.05 + 0.012 * build)
	ua = H * (0.18 if age == "child" else 0.188)
	fa = H * (0.142 if age == "child" else 0.15)
	hand_l = H * 0.105
	# ---- bones
	bone("root", "", Vector3.ZERO)
	bone("hips", "root", Vector3(0, leg, 0))
	bone("spine", "hips", Vector3(0, T * 0.3, 0))
	bone("chest", "spine", Vector3(0, T * 0.32, 0))
	bone("neck", "chest", Vector3(0, T * 0.38, 0))
	bone("head", "neck", Vector3(0, H - hr - neck_base, -0.01 * H))
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("eye_" + e[0], "head", Vector3(sx * 0.3 * hr, 0.02 * hr, -0.72 * hr), Vector3(0, -sx * 0.22, 0))
		bone("iris_" + e[0], "eye_" + e[0], Vector3.ZERO)
		bone("brow_" + e[0], "head", Vector3(sx * 0.3 * hr, 0.3 * hr, -0.79 * hr), Vector3(0, -sx * 0.28, 0))
	bone("mouth_l", "head", Vector3(-0.24 * hr, -0.5 * hr, -0.78 * hr))
	bone("mouth_c", "head", Vector3(0, -0.52 * hr, -0.85 * hr))
	bone("mouth_r", "head", Vector3(0.24 * hr, -0.5 * hr, -0.78 * hr))
	bone("mouth_o", "head", Vector3(0, -0.53 * hr, -0.8 * hr))
	bone("cheek_l", "head", Vector3(-0.4 * hr, -0.3 * hr, -0.66 * hr))
	bone("cheek_r", "head", Vector3(0.4 * hr, -0.3 * hr, -0.66 * hr))
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		bone("arm0_" + e[0], "chest", Vector3(sx * sw, T * 0.28, 0.005 * H))
		bone("arm1_" + e[0], "arm0_" + e[0], Vector3(0, -ua, 0))
		bone("hand_" + e[0], "arm1_" + e[0], Vector3(0, -fa, 0))
		bone("finger_" + e[0], "hand_" + e[0], Vector3(0, -hand_l * 0.6, -0.012 * H))
		bone("held_" + e[0], "hand_" + e[0], Vector3(0, -0.06 * H, -0.004 * H))
		bone("leg0_" + e[0], "hips", Vector3(sx * hw, 0, 0))
		bone("leg1_" + e[0], "leg0_" + e[0], Vector3(0, -thigh, 0))
		bone("foot_" + e[0], "leg1_" + e[0], Vector3(0, -shin, 0))
	if str(spec.get("bottom_kind", "")) == "skirt":
		bone("skirt_b", "hips", Vector3.ZERO)       # the skirt's back: swings forward with the thighs (more when seated)
	_shapes()

## A tube with crisp colour changes: cuts are [float index along the path, colour
## before, colour after, flare before, flare after] (a hem, a cuff, a stripe).
func _btube(path: Array, rad: Array, wts: Array, cols: Array, cuts: Array, sides := 8, cap0 := false, cap1 := true, ref := Vector3.UP) -> void:
	var P := []
	var R := []
	var W := []
	var C := []
	var ci := 0
	cuts.sort_custom(func(a, b): return float(a[0]) < float(b[0]))
	for i in path.size():
		while ci < cuts.size() and float(cuts[ci][0]) < float(i):
			var fi := float(cuts[ci][0])
			var i0 := clampi(int(floor(fi)), 0, path.size() - 2)
			var f := fi - i0
			var a: Vector3 = path[i0]
			var b: Vector3 = path[i0 + 1]
			var p := a.lerp(b, f)
			var d := (b - a).normalized()
			var ra = rad[i0]
			var rb = rad[i0 + 1]
			var r = (ra as Vector2).lerp(rb, f) if ra is Vector2 else lerpf(float(ra), float(rb), f)
			var w: Array = wts[i0] if f < 0.5 else wts[i0 + 1]
			var cu: Array = cuts[ci]
			var fa0: float = float(cu[3]) if cu.size() > 3 else 1.0
			var fb0: float = float(cu[4]) if cu.size() > 4 else 1.0
			P.append(p - d * 0.002); R.append(r * fa0); W.append(w); C.append(cu[1])
			P.append(p + d * 0.002); R.append(r * fb0); W.append(w); C.append(cu[2])
			ci += 1
		P.append(path[i]); R.append(rad[i]); W.append(wts[i]); C.append(cols[i])
	tube(P, R, W, C, sides, cap0, cap1, ref)

## The torso's ring at height u (0 the hip joints, 1 the neck's base): [half width, half depth, z] in metres.
func _ring(u: float) -> Vector3:
	var bk := build
	var bust := float(spec.get("bust", 0.0))
	var R := [
		[-0.16, 0.07, 0.05, 0.004],
		[0.0, 0.094 + 0.03 * bk, 0.066 + 0.02 * bk, 0.006],
		[0.14, 0.099 + 0.033 * bk, 0.074 + 0.026 * bk, 0.01],
		[0.3, 0.083 + 0.05 * bk, 0.062 + 0.046 * bk, 0.0],
		[0.46, 0.087 + 0.046 * bk, 0.066 + 0.05 * bk, -0.004 * bk],
		[0.64, 0.096 + 0.026 * bk + 0.006 * frame, 0.071 + 0.024 * bk + 0.02 * bust, -0.004 - 0.006 * bust],
		[0.8, 0.09 + 0.02 * bk + 0.006 * frame, 0.066 + 0.014 * bk + 0.008 * bust, 0.0],
		[0.9, sw / H * 0.82, 0.054 + 0.008 * bk, 0.004],
		[1.0, 0.064, 0.044, 0.008],
	]
	if age == "child":
		R[3][1] = 0.09 + 0.04 * bk     # a child has hardly a waist
	for i in R.size() - 1:
		var a: Array = R[i]
		var b: Array = R[i + 1]
		if u <= float(b[0]) or i == R.size() - 2:
			var f := clampf((u - float(a[0])) / (float(b[0]) - float(a[0])), 0.0, 1.0)
			return Vector3(lerpf(a[1], b[1], f), lerpf(a[2], b[2], f), lerpf(a[3], b[3], f)) * H
	return Vector3(0.06, 0.045, 0.0) * H

func _torso_w(u: float) -> Array:
	var yl := u * T
	if yl < 0.0:
		return ["hips", "hips", 0.0]
	if yl < T * 0.3:
		return ["hips", "spine", clampf(yl / (T * 0.3), 0.0, 1.0)]
	if yl < T * 0.62:
		return ["spine", "chest", clampf((yl - T * 0.3) / (T * 0.32), 0.0, 1.0)]
	return ["chest", "chest", 0.0]

## A point on the front of the torso at height u, x across (the figure's rest frame).
func front_at(u: float, x := 0.0) -> Vector3:
	var r := _ring(u)
	var k := clampf(x / r.x, -0.95, 0.95)
	return Vector3(x, leg + u * T, r.z - r.y * sqrt(1.0 - k * k))

func _shapes() -> void:
	var v2 := CastRig.face_v >= 2      # 1 only for OLD-beside-NEW pictures (cast_rig.gd)
	var skin := _c("skin", Color(0.94, 0.76, 0.62))
	if v2:
		skin = CastRig.safe_skin(skin)
	var hair := _c("hair", Color(0.28, 0.18, 0.12))
	var top := _c("top", Color(0.3, 0.45, 0.7))
	var bottom := _c("bottom", Color(0.28, 0.3, 0.38))
	var shoes := _c("shoes", Color(0.2, 0.15, 0.12))
	var soles := _c("soles", shoes.darkened(0.45))
	var eyes := _c("eyes", Color(0.2, 0.12, 0.07))
	var legs_col := _c("legs_col", skin)
	var trim := _c("trim", top.darkened(0.32))
	var lips := CastRig.lip_of(skin) if v2 else skin.lerp(Color(0.62, 0.24, 0.24), 0.5)
	var bottom_kind := str(spec.get("bottom_kind", "trousers"))
	var top_kind := str(spec.get("top_kind", "shirt"))
	var detail := str(spec.get("detail", ""))
	var sleeves := str(spec.get("sleeves", "short" if (top_kind == "shirt" and age == "child") else ("rolled" if top_kind == "shirt" else "long")))
	var bk := build
	var u := H
	# ---- legs: a thigh that narrows to the knee, a calf, the ankle; trousers hang straighter
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var x := sx * hw
		var l0: String = "leg0_" + e[0]
		var l1: String = "leg1_" + e[0]
		var ft: String = "foot_" + e[0]
		var knee := leg - thigh
		var ys := [leg + 0.03 * u, leg - thigh * 0.45, knee, knee - shin * 0.3, knee - shin * 0.78, ankle + 0.008 * u]
		var rr := [(0.054 + 0.014 * bk) * u, (0.044 + 0.012 * bk) * u, (0.031 + 0.006 * bk) * u, (0.034 + 0.006 * bk) * u, 0.025 * u, 0.02 * u]
		var cols := []
		var cuts := []
		match bottom_kind:
			"trousers":
				rr = [rr[0] * 1.04, rr[1] * 1.1, rr[2] * 1.3, rr[3] * 1.12, 0.031 * u, 0.031 * u]
				cols = [bottom, bottom, bottom, bottom, bottom, bottom.darkened(0.12)]
			"shorts":
				cols = [bottom, legs_col, legs_col, legs_col, legs_col, legs_col]
				cuts = [[0.75, bottom, legs_col, 1.18, 1.0]]
			_:
				cols = [legs_col, legs_col, legs_col, legs_col, legs_col, legs_col]
		if lo:
			ys = [ys[0], ys[2], ys[3], ys[5]]
			rr = [rr[0], rr[2], rr[3], rr[5]]
			cols = [cols[0], cols[2], cols[3], cols[5]]
			cuts = []
		var path := []
		var wts := []
		for y in ys:
			path.append(Vector3(x, y, 0.0 if y > knee - 0.02 * u else 0.006 * u))
			var w: Array
			if y > knee + 0.06 * u:
				w = [l0, l0, 0.0]
			elif y > knee - 0.04 * u:
				w = [l0, l1, clampf((knee + 0.06 * u - y) / (0.1 * u), 0.0, 1.0)]
			elif y > ankle + 0.02 * u:
				w = [l1, l1, 0.0]
			else:
				w = [l1, ft, 0.3]
			wts.append(w)
		_btube(path, rr, wts, cols, cuts, 8, false, false)
		# the shoe: toe forward, a heel, a sole
		sph(ft, 0.028 * u, Vector3(0, -ankle + 0.027 * u, -0.03 * u), shoes, Vector3(1.0, 0.95, 2.75), 7, 3)
		if not lo:
			boxm(ft, Vector3(0.054 * u, 0.012 * u, 0.15 * u), Vector3(0, -ankle + 0.006 * u, -0.03 * u), soles)
	mark("legs")
	# ---- the torso: hips, a waist, the chest, shoulders sloping to the neck
	var jk := top_kind in ["jacket", "cardigan"]
	var hem_u := -0.07 if jk else 0.3
	var us := [-0.16, 0.0, 0.14, 0.3, 0.46, 0.64, 0.8, 0.9, 1.0] if not lo else [-0.16, 0.14, 0.3, 0.64, 0.9, 1.0]
	var tpath := []
	var trad := []
	var twts := []
	var tcols := []
	for uu in us:
		var r := _ring(uu)
		tpath.append(Vector3(0, leg + uu * T, r.z))
		trad.append(Vector2(r.x, r.y))
		twts.append(_torso_w(uu))
		tcols.append(bottom if uu < hem_u else top)
	var tcuts := []
	var fidx := func(uu: float) -> float:
		for i in us.size() - 1:
			if uu <= float(us[i + 1]):
				return i + (uu - float(us[i])) / (float(us[i + 1]) - float(us[i]))
		return us.size() - 1.0
	tcuts.append([fidx.call(hem_u), bottom, top, 1.0, 1.06 if jk else 1.0])
	if bottom_kind == "trousers" and not jk and not lo:
		tcuts.append([fidx.call(hem_u - 0.04), bottom, trim if detail == "belt" else bottom.darkened(0.25), 1.0, 1.01])   # a belt
	if detail == "stripe":
		tcuts.append([fidx.call(0.56), top, trim, 1.0, 1.0])
		tcuts.append([fidx.call(0.68), trim, top, 1.0, 1.0])
	var apron = spec.get("apron", null)
	if apron is Color:
		tcuts.append([fidx.call(0.28), top, apron, 1.0, 1.02])
		tcuts.append([fidx.call(0.33), apron, top, 1.02, 1.0])
	# the open cardigan's blouse and the apron's bib: painted on the front
	var blouse := _c("blouse", Color(0.95, 0.92, 0.86))
	var lo_y := leg + 0.33 * T
	var hi_y := leg + 0.9 * T
	var ap_w := 0.075 * H
	paint = func(p: Vector3, n: Vector3, c: Color, tag: String) -> Color:
		if tag != "torso" or n.z > -0.35:
			return c
		if top_kind == "cardigan" and absf(p.x) < 0.045 * H and p.y > leg + 0.2 * T and p.y < leg + 0.98 * T:
			return blouse
		if apron is Color and absf(p.x) < ap_w and p.y > lo_y and p.y < hi_y:
			return apron
		return c
	paint_tag = "torso"
	_btube(tpath, trad, twts, tcols, tcuts, 10, true, true, Vector3(0, 0, -1))
	paint_tag = ""
	paint = Callable()
	# a skirt: from the waist, flaring to below the knee, a darker hem
	if bottom_kind == "skirt":
		var wr := _ring(0.3)
		var hem_y := leg - thigh - 0.05 * u
		var top_y := leg + 0.3 * T
		var hr2 := (0.15 + 0.035 * bk) * u
		_skirt(top_y, hem_y, wr.x * 1.04, hr2, bottom, trim)
	# the apron's skirt: a cloth curved round the front, from the waist to the knees
	if apron is Color:
		var w0 := _ring(0.32)
		var r1 := Vector2(w0.x * 1.12 + 0.01 * u, w0.y * 1.1 + 0.03 * u)
		_panel("hips", 0.32 * T, -thigh * 0.95, Vector2(w0.x + 0.006 * u, w0.y + 0.006 * u), r1, w0.z, 1.15, apron)
	# details: a collar, buttons, a pocket, a scarf
	if detail == "collar" or top_kind == "jacket":
		var cc: Color = _c("collar", blouse)
		for sx in [-1.0, 1.0]:
			var p := front_at(0.97, sx * 0.03 * u)
			boxm("chest", Vector3(0.055 * u, 0.04 * u, 0.006 * u), p - Vector3(0, leg + 0.62 * T, 0) + Vector3(0, -0.01 * u, -0.004 * u), cc, Vector3(0.45, sx * 0.25, sx * 0.55))
	if (detail == "buttons" or top_kind in ["jacket", "cardigan"]) and not lo:
		var bc := _c("buttons", Color(0.85, 0.7, 0.3) if top_kind == "jacket" else top.darkened(0.45))
		var bx := 0.0 if top_kind == "jacket" else 0.034 * u
		for k in 4:
			var uu := 0.82 - 0.15 * k
			var p := front_at(uu, bx)
			var bn := "chest" if uu > 0.62 else "spine"
			var off := leg + (0.62 if bn == "chest" else 0.3) * T
			sph(bn, 0.0085 * u, p - Vector3(0, off, 0) + Vector3(0, 0, -0.002 * u), bc, Vector3(1, 1, 0.5), 5, 2)
		if top_kind == "jacket":
			for k in 2:
				var p := front_at(0.7 - 0.38 * k, 0.0)
				var bn := "chest" if k == 0 else "spine"
				boxm(bn, Vector3(0.006 * u, 0.15 * u, 0.004 * u), p - Vector3(0, leg + (0.62 if k == 0 else 0.3) * T, 0) + Vector3(0, 0.01 * u, 0.0), top.darkened(0.4))
	if detail == "pocket":
		var p := front_at(0.74, -0.05 * u)
		boxm("chest", Vector3(0.05 * u, 0.055 * u, 0.006 * u), p - Vector3(0, leg + 0.62 * T, 0) + Vector3(0, 0, 0.001), trim)
		boxm("chest", Vector3(0.052 * u, 0.012 * u, 0.008 * u), p - Vector3(0, leg + 0.62 * T, 0) + Vector3(0, 0.024 * u, -0.001 * u), trim.darkened(0.2))
	var scarf = spec.get("scarf", null)
	if scarf is Color:
		var nb := neck_base - (leg + 0.62 * T)
		var ring := []
		var rr2 := []
		for k in 9:
			var a := TAU * k / 8.0
			ring.append(Vector3(cos(a) * 0.045 * u, nb + 0.004 * u, sin(a) * 0.04 * u))
			rr2.append(0.017 * u)
		_rel_tube("chest", ring, rr2, scarf, 6)
		_rel_tube("chest", [Vector3(-0.03 * u, nb - 0.0 * u, -0.045 * u), Vector3(-0.035 * u, nb - 0.09 * u, -0.06 * u), Vector3(-0.03 * u, nb - 0.17 * u, -0.064 * u)], [0.02 * u, 0.02 * u, 0.018 * u], scarf, 5)
	mark("body")
	# ---- arms: a round shoulder, the upper arm, the elbow, the forearm; sleeves end in a cuff, a roll or bare
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var a0: String = "arm0_" + e[0]
		var a1: String = "arm1_" + e[0]
		var hn: String = "hand_" + e[0]
		var ax := sx * sw
		var ay := leg + T * 0.9
		var az := 0.005 * u
		var ys := [ay + 0.012 * u, ay - ua * 0.45, ay - ua, ay - ua - fa * 0.35, ay - ua - fa * 0.97]
		var rr := [(0.03 + 0.009 * bk) * u, (0.027 + 0.008 * bk) * u, (0.02 + 0.004 * bk) * u, (0.021 + 0.005 * bk) * u, 0.0145 * u]
		var wts := [[a0, a0, 0.0], [a0, a0, 0.0], [a0, a1, 0.5], [a1, a1, 0.0], [a1, a1, 0.0]]
		var cols := []
		var cuts := []
		var skin_f := skin
		if bool(spec.get("flour", false)):
			skin_f = skin.lerp(Color(0.97, 0.96, 0.93), 0.42)      # floury forearms and hands
		match sleeves:
			"long":
				cols = [top, top, top, top, top]
				rr[3] *= 1.1
				rr[4] *= 1.25
				cuts = [[3.75, top, trim, 1.0, 1.0]]
			"rolled":
				cols = [top, top, top, skin_f, skin_f]
				cuts = [[2.25, top, skin_f, 1.3, 1.0]]
			_:
				cols = [top, skin, skin, skin, skin]
				cuts = [[0.6, top, skin, 1.2, 1.0]]
		if lo:
			var lc := [cols[0], cols[2], cols[4]]
			var lcuts := []
			for cu in cuts:
				var c2: Array = (cu as Array).duplicate()
				c2[0] = float(c2[0]) * 0.5
				lcuts.append(c2)
			cols = lc
			cuts = lcuts
			ys = [ys[0], ys[2], ys[4]]
			rr = [rr[0], rr[2], rr[4]]
			wts = [wts[0], wts[2], wts[4]]
		var path := []
		for y in ys:
			path.append(Vector3(ax, y, az))
		_btube(path, rr, wts, cols, cuts, 6, false, true)
		sph(a0, (0.03 + 0.007 * bk) * u, Vector3(-sx * 0.003 * u, -0.012 * u, 0), top, Vector3(1.0, 1.0, 1.05), 6, 4)
		# the hand: a palm, four fingers together a little curled, a thumb in front
		sph(hn, 0.032 * u, Vector3(0, -0.03 * u, -0.002 * u), (CastRig.lighter(skin_f.lerp(Color(0.8, 0.6, 0.52), 0.3), skin_f, 1.3) if (v2 and CastRig.is_deep(skin_f)) else skin_f), Vector3(0.36, 1.0, 0.8), 6, 3)
		if lo:
			continue
		sph(hn, 0.029 * u, Vector3(-sx * 0.003 * u, -0.07 * u, -0.004 * u), skin_f, Vector3(0.34, 1.0, 0.72), 5, 3, Vector3(0, 0, sx * 0.15))
		sph(hn, 0.022 * u, Vector3(-sx * 0.005 * u, -0.036 * u, -0.022 * u), skin, Vector3(0.36, 1.0, 0.36), 4, 3, Vector3(-0.55, 0, -sx * 0.25))   # the thumb
		sph("finger_" + e[0], 0.026 * u, Vector3(0, -0.018 * u, 0), skin, Vector3(0.27, 1.0, 0.27), 4, 3)     # the pointing finger (shown when pointing)
	mark("arms")
	# ---- the neck and the head: a skull, a jaw and chin, ears, a nose
	var hb := H - hr      # the head's middle, rest
	_rel_tube("chest", [Vector3(0, T * 0.38 - 0.03 * u, 0.004 * u), Vector3(0, T * 0.38 + 0.012 * u, 0.0)], [(0.034 + 0.006 * bk) * u, 0.029 * u], skin, 8)
	tube([Vector3(0, neck_base - 0.02 * u, 0.003 * u), Vector3(0, neck_base + 0.015 * u, -0.002 * u), Vector3(0, hb - 0.62 * hr, -0.01 * u)],
		[(0.033 + 0.005 * bk) * u, 0.029 * u, 0.028 * u], [["chest", "chest", 0.0], ["neck", "neck", 0.0], ["head", "head", 0.0]], skin, 8, false, false)
	# the face's own soft light: more for a darker skin, so its features keep in shade
	var skin_lum := skin.r * 0.3 + skin.g * 0.59 + skin.b * 0.11
	glow_front = lerpf(0.3, 0.06, clampf((skin_lum - 0.3) / 0.45, 0.0, 1.0)) if not lo else 0.0
	if v2:
		glow_front = CastRig.face_fill(skin) if not lo else 0.0
	sph("head", hr, Vector3(0, 0.04 * hr, 0.03 * hr), skin, Vector3(0.74, 1.0, 0.86), 10, 6)
	sph("head", hr * 0.6, Vector3(0, -0.45 * hr, -0.2 * hr), skin, Vector3(1.0, 0.85, 1.05), 8, 4)
	if not lo:
		for sx in [-1.0, 1.0]:
			sph("head", 0.17 * hr, Vector3(sx * 0.72 * hr, -0.04 * hr, 0.06 * hr), skin.darkened(0.06), Vector3(0.42, 1.0, 0.68), 5, 3)
		# the bridge of the nose catches the light (v2), and so do the cheekbones
		sph("head", 0.075 * hr, Vector3(0, -0.1 * hr, -0.8 * hr), CastRig.sheen_of(skin, 0.13) if v2 else skin.darkened(0.02), Vector3(0.75, 2.0, 0.9), 5, 3, Vector3(0.32, 0, 0))
		if v2:
			for sx in [-1.0, 1.0]:
				sph("head", 0.1 * hr, Vector3(sx * 0.42 * hr, -0.13 * hr, -0.635 * hr), CastRig.sheen_of(skin, 0.12), Vector3(1.15, 0.55, 0.35), 4, 2)
			if CastRig.is_deep(skin):
				# the tip of the nose catches the light too
				sph("head", 0.05 * hr, Vector3(0, -0.27 * hr, -0.93 * hr), CastRig.sheen_of(skin), Vector3(1.0, 0.8, 0.6), 4, 2)
	sph("head", 0.085 * hr, Vector3(0, -0.25 * hr, -0.86 * hr), skin.darkened(0.04), Vector3(1.15, 0.85, 0.95), 6, 3)
	if not lo:
		# cheeks ride on the mouth's corners: a smile lifts them (rosy if spec cheeks)
		var ck := skin.lerp(Color(0.92, 0.48, 0.45), 0.45 if bool(spec.get("cheeks", false)) else 0.22)
		for e in [["l", -1.0], ["r", 1.0]]:
			var sx: float = e[1]
			sph("cheek_" + e[0], 0.19 * hr, Vector3.ZERO, ck, Vector3(1.0, 0.75, 0.5), 5, 2)
	if bool(spec.get("flour", false)) and not lo:
		sph("head", 0.1 * hr, Vector3(-0.42 * hr, -0.18 * hr, -0.66 * hr), Color(0.97, 0.96, 0.93).lerp(skin, 0.3), Vector3(1.2, 0.7, 0.4), 5, 2)
	glow_front = 0.0
	mark("head")
	# ---- the face: eyes with an iris and a catch-light and a lid, brows, the lips (5 Dec: bigger,
	# so a child reads happy, cross, surprised, fond from the chase camera at four metres; the
	# eyes, the teeth and the lips give off a little light of their own, so a dark face keeps them)
	# v2 (brief 125): every feature keeps a FIXED contrast against the skin it sits on (a
	# brow at most 0.4 of the skin's luma, a pupil 0.3, the lid's crease 0.55, the lips
	# 0.66 and redder), and all of them take the face's one fill (FACE_FILL), so shade
	# lowers the whole face evenly; the whites are an eye's white, not a lamp
	var white := Color(0.9, 0.88, 0.84) if v2 else Color(0.97, 0.96, 0.93)
	var ff := CastRig.face_fill(skin) if v2 else 0.0
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		var bc := hair.darkened(0.25) if age != "old" else Color(0.62, 0.6, 0.58)
		if v2:
			# an old face's grey brows held a little darker (a pale skin under the blue night: 1.12:1 in run 13)
			# (brief 128 item 4) an old face's brows darker still and thicker: the far brow at the head's edge
			# against white hair read 1.04-1.09:1 at night (run 17)
			bc = CastRig.darker(bc, skin, 0.4 if age != "old" else 0.22)
		if lo:
			var ic := eyes.lerp(Color(0.1, 0.07, 0.05), 0.5)
			sph("iris_" + e[0], 0.1 * hr, Vector3(0, 0, -0.02 * hr), CastRig.darker(ic, skin, 0.3) if v2 else ic, Vector3(1.0, 0.9, 0.45), 4, 2)
			sph("brow_" + e[0], 0.18 * hr, Vector3.ZERO, bc if v2 else (hair.darkened(0.2) if age != "old" else Color(0.62, 0.6, 0.58)), Vector3(1.0, 0.26, 0.3), 4, 2)
			continue
		glow = ff if v2 else 0.5
		sph("eye_" + e[0], 0.155 * hr, Vector3.ZERO, white, Vector3(1.22, 0.88, 0.55), 7, 3)
		glow = ff if v2 else 0.25
		sph("iris_" + e[0], 0.11 * hr, Vector3(0, -0.006 * hr, -0.05 * hr), CastRig.darker(eyes, skin, 0.3) if v2 else eyes, Vector3(1.0, 1.0, 0.45), 6, 3)
		glow = 0.8 if v2 else 1.0
		sph("iris_" + e[0], 0.036 * hr, Vector3(0.04 * hr, 0.045 * hr, -0.1 * hr), Color(1, 1, 1), Vector3(1, 1, 0.5), 4, 2)
		glow = ff
		# the lid's crease: a darker line (at night a smiling, squeezed eye read only by it: 1.39:1 in run 13)
		sph("eye_" + e[0], 0.2 * hr, Vector3(0, 0.125 * hr, -0.02 * hr), CastRig.darker(skin * 0.42, skin, 0.4) if v2 else skin.darkened(0.4), Vector3(1.0, 0.16, 0.3), 5, 2)
		if v2 and CastRig.is_deep(skin):
			# a deep face's fond, squeezed eye read only by its dark crease on dark skin (1.39:1 at night,
			# run 13): the lid above it catches the light
			sph("eye_" + e[0], 0.19 * hr, Vector3(0, 0.2 * hr, -0.005 * hr), CastRig.sheen_of(skin), Vector3(1.0, 0.2, 0.28), 5, 2)
		if v2:
			glow = ff
		else:
			glow = 0.12 if skin_lum < 0.45 and age != "old" else 0.0
		sph("brow_" + e[0], 0.25 * hr, Vector3.ZERO, bc, Vector3(1.0, 0.42 if age != "old" else 0.58, 0.36 if age != "old" else 0.42), 5, 2)
		glow = 0.0
	var hg: Transform3D = _rest_g[B["head"]]
	if lo:
		sph("mouth_c", 0.14 * hr, Vector3(0, 0.01 * hr, 0.02 * hr), lips.darkened(0.2), Vector3(1.3, 0.35, 0.4), 4, 2)
	else:
		_mouth(hg, lips, skin, v2)
	glow = 0.0
	mark("face")
	_hair_and_things(skin, hair, top)

func _mouth(hg: Transform3D, lips: Color, skin := Color(0.8, 0.6, 0.5), v2 := false) -> void:
	var ff := CastRig.face_fill(skin) if v2 else 0.0
	glow = ff if v2 else 0.18
	tube([hg * Vector3(-0.24 * hr, -0.5 * hr, -0.78 * hr), hg * Vector3(-0.12 * hr, -0.515 * hr, -0.83 * hr), hg * Vector3(0, -0.52 * hr, -0.85 * hr), hg * Vector3(0.12 * hr, -0.515 * hr, -0.83 * hr), hg * Vector3(0.24 * hr, -0.5 * hr, -0.78 * hr)],
		[0.05 * hr, 0.065 * hr, 0.068 * hr, 0.065 * hr, 0.05 * hr],
		[["mouth_l", "mouth_l", 0.0], ["mouth_l", "mouth_c", 0.78], ["mouth_c", "mouth_c", 0.0], ["mouth_c", "mouth_r", 0.22], ["mouth_r", "mouth_r", 0.0]],
		lips, 5, true, true, Vector3(0, 0, -1))
	if v2:
		# a light on the lower lip (it rides on the lower lip's middle)
		sph("mouth_c", 0.062 * hr, Vector3(0, -0.032 * hr, -0.052 * hr), lips.lerp(skin.lightened(0.45), 0.55), Vector3(1.5, 0.42, 0.4), 4, 2)
	glow = ff
	sph("mouth_o", 0.19 * hr, Vector3.ZERO, CastRig.darker(Color(0.28, 0.06, 0.07), skin, 0.25) if v2 else Color(0.28, 0.06, 0.07), Vector3(1.15, 0.85, 0.3), 7, 3)
	glow = ff if v2 else 0.45
	boxm("mouth_o", Vector3(0.23 * hr, 0.055 * hr, 0.03 * hr), Vector3(0, 0.1 * hr, -0.035 * hr), Color(0.95, 0.93, 0.88) if v2 else Color(0.98, 0.97, 0.93))
	glow = 0.0

func _hair_and_things(_skin: Color, hair: Color, _top: Color) -> void:
	var u := H
	# ---- hair with a shape, and hats
	var style := str(spec.get("hair_style", "short"))
	var hat := str(spec.get("hat", ""))
	# the cap of hair sits back from the face (5 Dec: forward, the curly one covered the eyes and brows)
	var hc := Vector3(0, 0.13 * hr, 0.26 * hr)
	if style != "bald" and hat != "beanie":
		sph("head", hr, hc, hair, Vector3(0.8, 0.98, 0.97) * (Vector3(1.07, 1.05, 1.0) if style == "curly" else Vector3.ONE), 10, 6)
	match style:
		"short":
			sph("head", hr * 0.36, Vector3(0.1 * hr, 0.8 * hr, -0.4 * hr), hair, Vector3(1.5, 0.5, 1.1), 8, 4, Vector3(0.25, 0, -0.15))
			for sx in [-1.0, 1.0]:
				sph("head", hr * 0.14, Vector3(sx * 0.69 * hr, -0.1 * hr, -0.1 * hr), hair, Vector3(0.5, 1.6, 0.8), 5, 3)
		"bun":
			sph("head", hr * 0.34, Vector3(0, 0.64 * hr, 0.82 * hr), hair, Vector3.ONE, 8, 4)
			if hat == "":
				for sx in [-1.0, 1.0]:
					sph("head", hr * 0.27, Vector3(sx * 0.64 * hr, 0.34 * hr, -0.22 * hr), hair, Vector3(0.55, 1.0, 1.3), 6, 4)
				sph("head", hr * 0.3, Vector3(-0.15 * hr, 0.72 * hr, -0.48 * hr), hair, Vector3(1.6, 0.5, 1.0), 7, 3, Vector3(0.2, 0, 0.2))
		"curly":
			var nc := 4 if lo else 7
			for k in nc:
				var a := TAU * (k + 0.5) / float(nc)
				sph("head", hr * 0.34, Vector3(cos(a) * 0.62 * hr, 0.55 * hr + sin(a * 3.0) * 0.08 * hr, sin(a) * 0.5 * hr + 0.25 * hr), hair, Vector3.ONE, 6, 3)
		"pony":
			_rel_tube("head", [Vector3(0, 0.5 * hr, 0.82 * hr), Vector3(0, 0.05 * hr, 1.08 * hr), Vector3(0, -0.55 * hr, 1.02 * hr), Vector3(0, -0.95 * hr, 0.92 * hr)],
				[hr * 0.2, hr * 0.22, hr * 0.17, hr * 0.08], hair, 6, false, true)
			sph("head", hr * 0.12, Vector3(0, 0.45 * hr, 0.92 * hr), _c("band", Color(0.8, 0.2, 0.3)), Vector3(1.5, 1.0, 1.0), 5, 2)
		"long":
			sph("head", hr * 0.92, Vector3(0, -0.55 * hr, 0.55 * hr), hair, Vector3(0.88, 1.3, 0.5), 9, 5)
		"bob":
			for sx in [-1.0, 1.0]:
				sph("head", hr * 0.45, Vector3(sx * 0.58 * hr, -0.2 * hr, 0.18 * hr), hair, Vector3(0.5, 1.15, 1.15), 6, 4)
		"bald":
			_rel_tube("head", [Vector3(-0.66 * hr, -0.02 * hr, 0.05 * hr), Vector3(-0.58 * hr, 0.02 * hr, 0.5 * hr), Vector3(0, 0.0, 0.84 * hr), Vector3(0.58 * hr, 0.02 * hr, 0.5 * hr), Vector3(0.66 * hr, -0.02 * hr, 0.05 * hr)],
				[Vector2(0.1 * hr, 0.16 * hr), Vector2(0.1 * hr, 0.2 * hr), Vector2(0.1 * hr, 0.2 * hr), Vector2(0.1 * hr, 0.2 * hr), Vector2(0.1 * hr, 0.16 * hr)], hair, 5, true, true)
	var hcol := _c("hat_col", Color(0.2, 0.25, 0.45))
	match hat:
		"cap":
			cone("head", hx * 1.12, hr * 0.48, Vector3(0, 0.4 * hr, 0.1 * hr), hcol, Vector3(-0.1, 0, 0), Vector3(1, 1, hz / hx), 12, hx * 1.24)
			cone("head", hx * 1.13, hr * 0.14, Vector3(0, 0.4 * hr, 0.1 * hr), hcol.darkened(0.35), Vector3(-0.1, 0, 0), Vector3(1, 1, hz / hx), 12, hx * 1.13)
			cone("head", hx * 0.85, hr * 0.04, Vector3(0, 0.5 * hr, -0.72 * hr), hcol.darkened(0.45), Vector3(-0.22, 0, 0), Vector3(1.0, 1.0, 0.7), 10, hx * 0.85)
			if bool(spec.get("cap_badge", false)):
				sph("head", hr * 0.1, Vector3(0, 0.66 * hr, -0.86 * hr), Color(0.95, 0.78, 0.25), Vector3(1, 1, 0.4), 5, 3)
		"flatcap":
			sph("head", hr, Vector3(0, 0.6 * hr, 0.0), hcol, Vector3(0.84, 0.32, 1.0), 10, 5, Vector3(-0.12, 0, 0))
			cone("head", hx * 0.8, hr * 0.03, Vector3(0, 0.5 * hr, -0.74 * hr), hcol.darkened(0.2), Vector3(-0.25, 0, 0), Vector3(1.0, 1.0, 0.6), 10, hx * 0.8)
		"sunhat":
			cone("head", hr * 1.55, hr * 0.04, Vector3(0, 0.52 * hr, 0.06 * hr), hcol, Vector3(-0.08, 0, 0), Vector3.ONE, 14, hr * 1.5)
			cone("head", hx * 1.15, hr * 0.5, Vector3(0, 0.52 * hr, 0.08 * hr), hcol, Vector3(-0.08, 0, 0), Vector3(1, 1, hz / hx), 12, hx * 0.95)
			cone("head", hx * 1.16, hr * 0.12, Vector3(0, 0.56 * hr, 0.08 * hr), hcol.darkened(0.35), Vector3(-0.08, 0, 0), Vector3(1, 1, hz / hx), 12, hx * 1.14)
		"kerchief":
			sph("head", hr * 1.0, Vector3(0, 0.36 * hr, 0.14 * hr), hcol, Vector3(0.83, 0.66, 1.0), 10, 5, Vector3(-0.15, 0, 0))
			sph("head", hr * 0.16, Vector3(0, 0.05 * hr, 0.9 * hr), hcol.darkened(0.08), Vector3(1.4, 1.0, 0.8), 5, 3)
		"beanie":
			sph("head", hr * 1.02, Vector3(0, 0.3 * hr, 0.1 * hr), hcol, Vector3(0.8, 0.85, 0.95), 12, 6)
			sph("head", hr * 0.18, Vector3(0, 1.15 * hr, 0.1 * hr), hcol.lightened(0.3), Vector3.ONE, 6, 3)
	mark("hair")
	# ---- glasses (and their chain), a bag, things in the hands
	if bool(spec.get("glasses", false)):
		var gc := Color(0.35, 0.28, 0.22)
		for sx in [-1.0, 1.0]:
			var c := Vector3(sx * 0.29 * hr, 0.02 * hr, -0.84 * hr)
			var ring := []
			var rr := []
			for k in 7:
				var a := TAU * k / 6.0
				ring.append(Vector3(c.x + cos(a) * 0.17 * hr, c.y + sin(a) * 0.14 * hr, c.z + absf(cos(a)) * 0.04 * hr))
				rr.append(0.022 * hr)
			if not lo:
				_rel_tube("head", ring, rr, gc)
			strand("head", Vector3(sx * 0.46 * hr, 0.04 * hr, -0.8 * hr), Vector3(sx * 0.7 * hr, 0.04 * hr, -0.05 * hr), 0.02 * hr, gc)
		strand("head", Vector3(-0.12 * hr, 0.04 * hr, -0.86 * hr), Vector3(0.12 * hr, 0.04 * hr, -0.86 * hr), 0.02 * hr, gc)
		if bool(spec.get("chain", false)) and not lo:
			for sx in [-1.0, 1.0]:
				strand("head", Vector3(sx * 0.62 * hr, 0.02 * hr, -0.55 * hr), Vector3(sx * 0.45 * hr, -1.6 * hr, -0.4 * hr), 0.025 * hr, Color(0.85, 0.7, 0.3))
	var bag := str(spec.get("bag", ""))
	var bc2 := _c("bag_col", Color(0.45, 0.28, 0.14))
	if bag == "satchel":
		var hx2 := _ring(0.14).x + 0.022 * u
		boxm("hips", Vector3(0.05 * u, 0.13 * u, 0.17 * u), Vector3(hx2, 0.03 * u, 0.0), bc2)
		boxm("hips", Vector3(0.054 * u, 0.06 * u, 0.175 * u), Vector3(hx2, 0.075 * u, 0.0), bc2.darkened(0.25))
		# the strap, across the chest from the left shoulder to the right hip
		var a2 := front_at(0.92, -sw * 0.7) + Vector3(0, 0, -0.004 * u)
		var b2 := Vector3(hx2 - 0.01 * u, leg + 0.1 * u, -_ring(0.14).y * 0.6)
		var cpt := front_at(0.5, 0.02 * u) + Vector3(0, 0, -0.008 * u)
		_strap([a2, cpt, b2], bc2.darkened(0.15))
	elif bag == "handbag":
		boxm("hand_l", Vector3(0.05 * u, 0.1 * u, 0.15 * u), Vector3(0, -0.15 * u, 0), bc2)
		strand("hand_l", Vector3(0, -0.1 * u, -0.05 * u), Vector3(0, -0.02 * u, 0), 0.006 * u, bc2.darkened(0.3))
		strand("hand_l", Vector3(0, -0.1 * u, 0.05 * u), Vector3(0, -0.02 * u, 0), 0.006 * u, bc2.darkened(0.3))
	for e in [["r", "hand_r"], ["l", "hand_l"]]:
		_item("held_" + e[0], str(spec.get(e[1], "")))
	if bool(spec.get("knitting", false)) and not lo:
		# two needles out of the fists, tips meeting in front, and the work hanging from the right one
		# (shown only while knitting: the held bones are scaled away otherwise)
		var wool: Color = spec.get("wool", Color(0.86, 0.42, 0.5))
		for e in [["r", 1.0], ["l", -1.0]]:
			var sx: float = e[1]
			cone("held_" + e[0], 0.007 * s, 0.26 * s, Vector3(0, 0.05 * s, 0.0), Color(0.82, 0.78, 0.7), Vector3(PI * 0.62, 0, sx * 0.55), Vector3.ONE, 3, 0.0)
		boxm("held_r", Vector3(0.12 * s, 0.1 * s, 0.025 * s), Vector3(-0.05 * s, -0.07 * s, -0.06 * s), wool)
	mark("things")

## (5 Dec) The skirt is skinned, not a rigid cone on the hips: lower down, its front follows
## both thighs, blended across the middle (so a bend, a crouch or a seat drapes it over the
## knees and it never splits open down the front); the back follows them less.
var skirt_at := []                 # [first vertex, per ring, rings] (the rule skirt_whole)
func _skirt(top_y: float, hem_y: float, r_top: float, r_hem: float, col: Color, trim_c: Color) -> void:
	var n := 11 if not lo else 8
	var rings := 4 if not lo else 2
	var bh: int = B["hips"]
	var bl: int = B["leg0_l"]
	var br: int = B["leg0_r"]
	var bk: int = B.get("skirt_b", bh)
	var zc := 0.01 * H / 1.7
	var base := _V.size()
	skirt_at = [base, n, rings + 2]
	var rows := rings + 2           # the last two rows: the hem's trim band
	for j in rows:
		var f := minf(float(j), float(rings)) / float(rings)
		var y := lerpf(top_y, hem_y, f) - (0.012 * H if j == rows - 1 else 0.0)
		var r := lerpf(r_top, r_hem, pow(f, 0.8)) * (1.015 if j >= rings else 1.0)
		var c := trim_c if j >= rings else col
		var follow := _ss(0.12, 1.0, f) * 0.9
		for i in n:
			var a := TAU * float(i) / float(n)
			var x := sin(a) * r
			var z := -cos(a) * r * 0.82 + zc
			var nn := Vector3(sin(a), 0.25 * (r_hem - r_top) / maxf(top_y - hem_y, 0.01), -cos(a) * 0.82).normalized()
			var front := clampf(0.5 - 0.5 * cos(a) * -1.0, 0.0, 1.0)      # 1 at the front, 0 at the back
			var fk := follow * front
			var sl := clampf(0.5 - 0.5 * x / maxf(0.55 * r, 0.001), 0.0, 1.0)
			var wl := fk * sl
			var wr2 := fk * (1.0 - sl)
			var wk := follow * (1.0 - front)
			_V.append(Vector3(x, y, z))
			_N.append(nn)
			var cc := _col(Vector3(x, y, z), nn, c)
			cc.a = 1.0
			_C.append(cc)
			_BI.append_array([bh, bl, br, bk])
			_BW.append_array([1.0 - wl - wr2 - wk, wl, wr2, wk])
	for j in rows - 1:
		for i in n:
			var a0 := base + j * n + i
			var a1 := base + j * n + (i + 1) % n
			_tri(a0, a0 + n, a1)
			_tri(a1, a0 + n, a1 + n)

## A curved cloth on one bone: an arc round the front (half-angle `ang`) from height
## y0 (radii r0) down to y1 (radii r1), both faces drawn (an apron's skirt).
func _panel(bn: String, y0: float, y1: float, r0: Vector2, r1: Vector2, z: float, ang: float, col: Color) -> void:
	var g: Transform3D = _rest_g[B[bn]]
	var bi: int = B[bn]
	var n := 7
	for side in [1.0, -1.0]:
		var base := _V.size()
		for row in 2:
			var y := y0 if row == 0 else y1
			var r := r0 if row == 0 else r1
			for k in n:
				var a := lerpf(-ang, ang, float(k) / (n - 1))
				var p := Vector3(sin(a) * (r.x - 0.0015 * (1.0 - float(side))), y, z - cos(a) * (r.y - 0.0015 * (1.0 - float(side))))
				var nn: Vector3 = Vector3(sin(a) / r.x, 0.0, -cos(a) / r.y).normalized() * float(side)
				_vert(g * p, g.basis * nn, col, bi)
		for k in n - 1:
			_tri(base + k, base + n + k, base + k + 1)
			_tri(base + k + 1, base + n + k, base + n + k + 1)
	tri_log["_panel"] = 0

## A strap over the torso through points in the rest frame (bound to the chest and spine).
func _strap(pts: Array, col: Color) -> void:
	var w := []
	var r := []
	for p in pts:
		var uu := ((p as Vector3).y - leg) / T
		w.append(_torso_w(uu))
		r.append(Vector2(0.012 * H, 0.003 * H))
	tube(pts, r, w, col, 4, false, false, Vector3(0, 0, -1))

## A tube on one bone, the points in that bone's REST frame (glasses' rims, a ponytail, a scarf).
func _rel_tube(bn: String, pts: Array, rr: Array, col: Color, sides := 4, cap0 := false, cap1 := false) -> void:
	if pts.size() < 2:
		return
	var g: Transform3D = _rest_g[B[bn]]
	var p := []
	var w := []
	for q in pts:
		p.append(g * (q as Vector3))
		w.append([bn, bn, 0.0])
	tube(p, rr, w, col, sides, cap0, cap1, Vector3(0, 0, -1))

func _item(hb: String, it: String) -> void:
	var y := 0.0
	match it:
		"ball":
			sph(hb, 0.1 * s, Vector3(0, y - 0.07 * s, -0.04 * s), Color(0.9, 0.2, 0.2), Vector3.ONE, 9, 5)
			sph(hb, 0.101 * s, Vector3(0, y - 0.07 * s, -0.04 * s), Color(0.98, 0.9, 0.3), Vector3(1.0, 0.22, 1.0), 9, 2)
		"can":
			var gc := Color(0.25, 0.55, 0.35)
			cone(hb, 0.075 * s, 0.15 * s, Vector3(0, y - 0.2 * s, 0.0), gc, Vector3.ZERO, Vector3.ONE, 10, 0.065 * s)
			cone(hb, 0.016 * s, 0.22 * s, Vector3(0, y - 0.16 * s, -0.05 * s), gc, Vector3(-1.0, 0, 0), Vector3.ONE, 5, 0.012 * s)
			sph(hb, 0.03 * s, Vector3(0, y - 0.04 * s, -0.24 * s), gc.darkened(0.2), Vector3(1, 1, 0.5), 6, 3)
			boxm(hb, Vector3(0.02 * s, 0.1 * s, 0.03 * s), Vector3(0, y - 0.01 * s, 0.03 * s), gc.darkened(0.25))
		"letters":
			boxm(hb, Vector3(0.03 * s, 0.13 * s, 0.17 * s), Vector3(0, y - 0.04 * s, -0.03 * s), Color(0.97, 0.95, 0.88))
			boxm(hb, Vector3(0.033 * s, 0.135 * s, 0.025 * s), Vector3(0, y - 0.04 * s, -0.03 * s), Color(0.85, 0.2, 0.2))
		"cup":
			cone(hb, 0.04 * s, 0.07 * s, Vector3(0, y - 0.02 * s, -0.05 * s), Color(0.95, 0.95, 0.98), Vector3.ZERO, Vector3.ONE, 8, 0.046 * s)
			cone(hb, 0.07 * s, 0.01 * s, Vector3(0, y - 0.03 * s, -0.05 * s), Color(0.6, 0.75, 0.9), Vector3.ZERO, Vector3.ONE, 8, 0.07 * s)
		"sandwich":
			boxm(hb, Vector3(0.12 * s, 0.025 * s, 0.1 * s), Vector3(0, y - 0.01 * s, -0.06 * s), Color(0.93, 0.8, 0.55))
			boxm(hb, Vector3(0.125 * s, 0.015 * s, 0.105 * s), Vector3(0, y + 0.01 * s, -0.06 * s), Color(0.45, 0.7, 0.3))
			boxm(hb, Vector3(0.12 * s, 0.025 * s, 0.1 * s), Vector3(0, y + 0.03 * s, -0.06 * s), Color(0.93, 0.8, 0.55))
		"pad":
			boxm(hb, Vector3(0.05 * s, 0.32 * s, 0.22 * s), Vector3(0, y - 0.12 * s, 0.0), Color(0.35, 0.6, 0.3))
		"trowel":
			boxm(hb, Vector3(0.03 * s, 0.09 * s, 0.03 * s), Vector3(0, y + 0.02 * s, 0), Color(0.5, 0.32, 0.18))
			boxm(hb, Vector3(0.06 * s, 0.1 * s, 0.008 * s), Vector3(0, y - 0.08 * s, -0.01 * s), Color(0.72, 0.74, 0.78))
		"loaf":
			sph(hb, 0.05 * s, Vector3(0, y, -0.02 * s), Color(0.82, 0.58, 0.3), Vector3(1.0, 1.0, 6.5), 8, 4, Vector3(0.0, 0, 0))
		"loaf_arm":
			# a long loaf lying along the forearm, tucked under the arm (with channel tuck_l)
			var lc := Color(0.8, 0.55, 0.27)
			sph(hb, 0.045 * s, Vector3(0.0, 0.13 * s, -0.035 * s), lc, Vector3(1.0, 6.8, 1.1), 8, 4)
			for k in 3:
				sph(hb, 0.02 * s, Vector3(0.0, (0.0 + 0.11 * k) * s, -0.078 * s), lc.lightened(0.25), Vector3(0.9, 2.2, 0.35), 4, 2, Vector3(0, 0, 0.5))

# ------------------------------------------------------------------ the pose
func _cv(k: String) -> float:
	if ch.has(k):
		return float(ch[k])
	if base_ch.has(k):
		if k == "fold" and friend >= 2:
			return 0.0           # a friend unfolds his arms
		return float(base_ch[k])
	if _friendly_mood() and (FRIEND_FACE[friend] as Dictionary).has(k):
		return float(FRIEND_FACE[friend][k])
	return float((MOODS[mood] as Dictionary).get(k, 0.0))

func _sm(k: String, target: float, rate: float, dt: float) -> float:
	var v: float = sm.get(k, target)
	v = lerpf(v, target, minf(1.0, dt * rate))
	sm[k] = v
	return v

func pose_frame(dt: float) -> void:
	if act_name != "":
		act_t += dt
		if act_t >= act_len:
			act_name = ""
	_perform_tick()
	var a := act_name
	var k := act_k()
	var spd := speed
	var g := gait
	if g == "auto":
		g = "stand" if spd < 0.1 else ("walk" if spd < 2.2 else "run")
	gait_now = g
	var moving := g != "stand"
	_life_tick(dt, moving)
	_hello_tick(dt)
	if performing == "tut_tut" and a == "tut_tut":
		# bent right down to the dog; (15:25) she comes HALF UP for the laugh (head back, the shoulders going:
		# bent double the laugh read as hands on her knees) and goes back down for the ruffle
		var up_laugh := _ss(0.63, 0.67, k) * (1.0 - _ss(0.73, 0.76, k))
		_h_down = maxf(_h_down, _ss(0.18, 0.26, k) * (1.0 - _ss(0.86, 0.93, k)) * (1.0 - 0.6 * up_laugh))
	if not (_h_face is Vector3) and _turn_to is Vector3:
		_h_face = _turn_to
	if not (_h_face is Vector3) and performing in ["tut_tut", "hail"] and perform_target != null and act_at is Vector3:
		_h_face = act_at                    # the "Tut tut" and the hail are played TO the dog
	if performing == "hail" and a == "hail":
		_h_down = maxf(_h_down, _ss(0.5, 0.62, k) * (1.0 - _ss(0.92, 1.0, k)))   # down to her, a hand held out
	if not (_h_face is Vector3) and _warm_to is Vector3:
		_h_face = _warm_to
	_down = move_toward(_down, _h_down if not moving else 0.0, dt * 2.2)
	var fy := 0.0
	if _h_face is Vector3:
		var fl := global_transform.affine_inverse() * (_h_face as Vector3)
		fy = clampf(atan2(-fl.x, -fl.z), -1.7, 1.7)
	if friend == 0 and hello_step == "" and _friendly_mood():
		var away := 1.0
		if _follow is Vector3:
			var fl2 := global_transform.affine_inverse() * (_follow as Vector3)
			away = -signf(fl2.x) if absf(fl2.x) > 0.05 else 1.0
		fy = fy * 0.25 + 0.95 * away
	_face_yaw = move_toward(_face_yaw, fy, dt * (2.6 if (_h_face is Vector3 or friend == 0) else 1.2))
	if moving:
		_step_t = Vector3.ZERO
	_step = _step.move_toward(_step_t, dt * (1.6 if not moving else 3.0))
	# ---- the face's wishes: the mood, the owner's channels, the act's
	var tg := {}
	for key in MOODS["neutral"]:
		tg[key] = _cv(key)
	var carry := _cv("carry")
	var fold := _cv("fold")
	var lean := _sm("lean", _cv("lean"), 4.0, dt)
	var tuck := _sm("tuck_l", _cv("tuck_l"), 5.0, dt)
	var behind := _sm("behind", _cv("behind"), 4.0, dt)
	var shake := 0.0
	match a:
		"laugh":
			tg["smile"] = 1.0; tg["mouth_open"] = 0.55 + 0.35 * absf(sin(act_t * 9.0)); tg["eye_happy"] = 1.0; tg["brow"] = 0.5
		"startle":
			tg["mouth_open"] = 0.75 * (1.0 - _ss(0.6, 1.0, k)); tg["brow"] = 1.0; tg["eye_open"] = 1.3; tg["smile"] = 0.0; tg["worry"] = 0.0
		"tut":
			tg["smile"] = -0.7; tg["brow"] = -0.8; tg["eye_open"] = 0.9
		"shoo":
			tg["smile"] = -0.5; tg["brow"] = -0.9; tg["mouth_open"] = 0.3 * absf(sin(act_t * 4.0))
		"wave", "pat":
			tg["smile"] = maxf(tg["smile"], 0.85); tg["eye_happy"] = maxf(tg["eye_happy"], 0.35); tg["brow"] = maxf(tg["brow"], 0.3)
		"eat", "sip":
			var bite := _ss(0.2, 0.3, fmod(k * 2.0, 1.0)) * (1.0 - _ss(0.45, 0.6, fmod(k * 2.0, 1.0)))
			tg["mouth_open"] = 0.35 * bite + 0.15 * absf(sin(act_t * 10.0)) * (1.0 - bite) * float(a == "eat")
			tg["eye_happy"] = 0.3; tg["smile"] = maxf(tg["smile"], 0.3)
		"glance":
			tg["eye_open"] = 1.3; tg["worry"] = 1.0; tg["smile"] = -0.3
		"shake_head":
			tg["smile"] = -0.25; tg["brow"] = -0.3; tg["eye_open"] = 0.75
			shake = sin(act_t * 3.6) * 0.32 * (1.0 - _ss(0.85, 1.0, k))
			fold = maxf(fold, 1.0)
		"bounce":
			tg["smile"] = 1.0; tg["eye_happy"] = 0.5; tg["mouth_open"] = 0.25
		"point":
			tg["brow"] = maxf(tg["brow"], 0.4); tg["mouth_open"] = 0.2
		"throw":
			tg["smile"] = 0.7; tg["brow"] = 0.4; tg["mouth_open"] = 0.35 * _ss(0.45, 0.6, k)
		"cheeks":
			tg["smile"] = 0.25; tg["mouth_open"] = 0.5; tg["brow"] = 1.0; tg["eye_open"] = 1.25
		"gasp":
			tg["smile"] = 0.0; tg["mouth_open"] = 0.75 * _ss(0.0, 0.12, k); tg["brow"] = 1.0; tg["eye_open"] = 1.3; tg["worry"] = 0.3
		"tut_tut":
			# the gasp (O mouth, brows up), stern (frown, brows down) with two clicks on the wag's two
			# beats, then the FIGHT: her lips twitch up and are pressed down again (her hand is over her
			# mouth), and the grin WINS: a laugh, the eyes squeezed
			var g_f := _ss(0.0, 0.03, k) * (1.0 - _ss(0.1, 0.14, k))
			var stern := _ss(0.1, 0.15, k) * (1.0 - _ss(0.5, 0.55, k))
			var fight := _ss(0.5, 0.54, k) * (1.0 - _ss(0.66, 0.69, k))
			var won := _ss(0.66, 0.7, k)
			var tw := maxf(0.0, sin(act_t * 13.0)) * _ss(0.5, 0.66, k)
			var laughing := won * (1.0 - _ss(0.86, 0.93, k))
			tg["smile"] = -0.6 * stern + fight * (-0.25 + 0.8 * tw) + won * 1.0
			tg["brow"] = 1.0 * g_f - 0.95 * stern + fight * (-0.5 + 0.6 * tw) + won * 0.55
			tg["eye_open"] = 1.0 + 0.35 * g_f - 0.2 * stern
			tg["eye_happy"] = fight * 0.35 * tw + won * 0.9
			tg["worry"] = 0.0
			tg["mouth_open"] = 0.8 * g_f + 0.3 * (maxf(0.0, 1.0 - absf(k - 0.31) / 0.03) + maxf(0.0, 1.0 - absf(k - 0.43) / 0.03)) + laughing * (0.4 + 0.35 * absf(sin(act_t * 10.0)))
		"hail":
			tg["smile"] = 1.0; tg["brow"] = 0.65; tg["eye_happy"] = 0.45
			tg["mouth_open"] = 0.55 * _ss(0.05, 0.1, k) * (1.0 - _ss(0.42, 0.5, k)) + 0.15
		"tut_tut_v1":
			# (OLD, the sheet's row only) stern, two little clicks of the tongue ("tut", "tut"), the head shaken; then she cannot keep it up
			var crack := _ss(0.66, 0.76, k)
			tg["smile"] = lerpf(-0.55, 0.5, crack); tg["brow"] = lerpf(-0.8, 0.3, crack)
			tg["eye_open"] = lerpf(0.8, 1.0, crack); tg["eye_happy"] = 0.45 * crack
			tg["mouth_open"] = 0.22 * (maxf(0.0, 1.0 - absf(k - 0.2) / 0.035) + maxf(0.0, 1.0 - absf(k - 0.3) / 0.035)) + 0.2 * crack * absf(sin(act_t * 9.0)) * (1.0 - _ss(0.82, 0.9, k))
			shake = sin((act_t - 0.48 * act_len) * 7.0) * 0.3 * _ss(0.47, 0.52, k) * (1.0 - _ss(0.63, 0.68, k))
		"tip_cap", "give", "take", "dust":
			tg["smile"] = maxf(tg["smile"], 0.75); tg["eye_happy"] = maxf(tg["eye_happy"], 0.3)
		"jump_arms":
			tg["smile"] = 1.0; tg["mouth_open"] = 0.5; tg["eye_happy"] = 0.6; tg["brow"] = 0.6
		"hmph":
			tg["smile"] = -0.3; tg["brow"] = -0.5; tg["eye_open"] = 0.75
		"treat_up":
			tg["smile"] = maxf(tg["smile"], 0.7); tg["brow"] = 0.7; tg["mouth_open"] = 0.25 * absf(sin(act_t * 3.0)); tg["eye_open"] = 1.1
		"notice":
			tg["brow"] = tg["brow"] + 0.15 * (1.0 - _ss(0.6, 0.9, k)); tg["eye_open"] = maxf(tg["eye_open"], 1.05)
		"nod_lift":
			tg["smile"] = maxf(tg["smile"], 0.45); tg["brow"] = maxf(tg["brow"], 0.3); tg["eye_happy"] = maxf(tg["eye_happy"], 0.2)
		"call_pat":
			tg["smile"] = 1.0; tg["eye_happy"] = 0.5; tg["brow"] = 0.55
			tg["mouth_open"] = 0.2 + 0.4 * _ss(0.0, 0.1, k) * (1.0 - _ss(0.3, 0.45, k))
		"clap", "open_arms", "dance", "slap", "delight":
			tg["smile"] = 1.0; tg["eye_happy"] = 0.75; tg["brow"] = 0.65
			tg["mouth_open"] = (0.35 + 0.2 * absf(sin(act_t * 9.0))) * (1.0 - _ss(0.8, 1.0, k)) + 0.15
	if hello_step in ["fuss", "take"] or (hello_step == "own" and hello_answer in ["biscuit", "crust", "letter", "ball"]):
		tg["smile"] = maxf(tg["smile"], 0.8); tg["eye_happy"] = maxf(tg["eye_happy"], 0.35); tg["brow"] = maxf(tg["brow"], 0.25)
	var smile := _sm("smile", tg["smile"], 8.0, dt)
	var mo := _sm("mouth_open", tg["mouth_open"], 14.0, dt)
	var brow := _sm("brow", tg["brow"], 8.0, dt)
	var worry := _sm("worry", tg["worry"], 8.0, dt)
	var eo := _sm("eye_open", tg["eye_open"], 10.0, dt)
	var happy := _sm("eye_happy", tg["eye_happy"], 8.0, dt)
	carry = _sm("carry", carry, 6.0, dt)
	fold = _sm("fold", fold, 5.0, dt)
	# ---- poses
	w_sit = lerpf(w_sit, 1.0 if (pose_name == "sit" and not moving) else 0.0, minf(1.0, dt * 5.0))
	w_kneel = lerpf(w_kneel, 1.0 if ((pose_name == "kneel" or a == "dig" or (_h_down > 0.5 and _dstyle() == "kneel")) and not moving) else 0.0, minf(1.0, dt * 4.0))
	# ---- blinks
	_blink_t -= dt if idle else 0.0
	if _blink_t <= 0.0:
		_blink_t = randf_range(2.0, 5.0)
		_blink = 1.0
	_blink = maxf(0.0, _blink - dt * 7.0)
	var blink := maxf(sin(PI * _blink) if _blink > 0.0 else 0.0, _cv("blink"))
	reset_pose()
	var old := age == "old"
	var root_y := 0.0
	var hip_p := 0.0
	var sp_p := -0.08 if old else 0.0
	var ch_p := -0.12 if old else 0.0
	var ch_r := 0.0
	var ch_y := 0.0
	var nk_p := 0.1 if old else 0.0
	var hd_p := 0.0
	var hd_y := 0.0
	var hd_r := 0.0
	var legs := [[0.0, 0.0, 0.0], [0.0, 0.0, 0.0]]      # [thigh, knee, foot] per side
	var arms := [[0.0, 0.0, 0.0, 0.0, 0.0, 0.0], [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]]   # [fwd, out, twist, elbow, hand twist, upper-arm twist]
	var finger := [0.0, 0.0]
	var pour := 0.0
	var chest_up := 0.0
	# rest: arms a little out and the elbows soft
	for i in 2:
		arms[i][1] = 0.1
		arms[i][3] = 0.15
	if moving:
		var wk := _walk()
		var style: String = wk[4]
		var stride := (float(wk[0]) * H if g == "walk" else 2.4 * s) * _stride_k
		phase = fmod(phase + dt * maxf(spd, 0.4) / stride, 1.0)
		_out_of_step(dt)
		var th := TAU * phase
		var amp := (float(wk[1]) if g == "walk" else 0.75)
		var arm_amp := (float(wk[2]) if g == "walk" else 0.6)
		for i in 2:
			var sgn := 1.0 if i == 0 else -1.0
			var sv := sin(th) * sgn
			legs[i][0] = amp * sv
			legs[i][1] = -(0.75 if g == "walk" else 1.4) * maxf(0.0, sin(th * sgn + (0.0 if i == 0 else PI) + 1.3))
			arms[i][0] = -arm_amp * sv
			arms[i][3] += 0.2 + (0.6 if g == "run" else 0.0) + (0.35 if style == "brisk" else 0.0) + 0.25 * arm_amp * maxf(0.0, -sv)
		root_y += float(wk[3]) * H * 2.0 * absf(cos(th)) - float(wk[3]) * H * 1.6
		ch_y += 0.08 * sin(th)
		match style:
			"skip":
				# a skip: a little hop off each foot, the swinging knee lifted high
				var hop := maxf(0.0, sin(TAU * phase * 2.0 - 0.6))
				root_y += 0.06 * H * hop * hop
				for i in 2:
					var sgn := 1.0 if i == 0 else -1.0
					legs[i][0] += 0.3 * maxf(0.0, sin(th) * sgn)
					legs[i][1] += -0.5 * maxf(0.0, sin(th) * sgn)
				hd_r += 0.06 * sin(th)
			"small":
				ch_r += 0.05 * sin(th)
				hip_p += 0.04
			"brisk":
				sp_p += 0.04
				hd_p += 0.04
			"stroll":
				ch_r += 0.07 * sin(th)
				ch_y += 0.05 * sin(th)
		if g == "run":
			sp_p -= 0.15
	# sit: on a seat at hip height `seat` (m, default knee height)
	var seat := float(ch.get("seat", (thigh * 0.0 + shin + ankle) * 1.02))
	if w_sit > 0.001:
		root_y += (seat - leg) * w_sit
		for i in 2:
			legs[i][0] += 1.5 * w_sit
			legs[i][1] += -1.5 * w_sit
			arms[i][0] += 0.35 * w_sit
			arms[i][3] += 0.9 * w_sit
	if w_kneel > 0.001:
		root_y += (0.06 * s - shin - ankle) * w_kneel
		for i in 2:
			legs[i][0] += 0.1 * w_kneel
			legs[i][1] += -1.5 * w_kneel
			legs[i][2] += 0.9 * w_kneel
		sp_p += -0.3 * w_kneel
	# ---- the acts' bodies
	var reach = null                 # [side, world target]
	var act_reach := []              # [[side, world point, weight, kind]]
	var late := []                   # [[side, bone a, bone b, lerp, offset, weight, kind]]: a point on the posed body
	var hg_now: Transform3D = global_transform * (_G[B["head"]] as Transform3D)
	match a:
		"wave":
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.88, 1.0, k))
			arms[1][1] += 2.5 * up
			arms[1][0] += 0.2 * up
			arms[1][3] += 0.4 * up
			arms[1][2] += 0.45 * sin(act_t * 8.0) * up
			hd_r += 0.08 * up
		"point":
			var up := _ss(0.0, 0.15, k) * (1.0 - _ss(0.85, 1.0, k))
			finger[1] = up
			if act_at is Vector3:
				var av := aim("arm0_r", act_at)
				arms[1][0] += clampf(PI * 0.5 + av.y, 0.0, 2.6) * up
				arms[1][1] += clampf(-av.x, -0.6, 1.3) * up
				arms[1][3] = lerpf(arms[1][3], 0.05, up)
				_look_at_point(act_at)
			else:
				arms[1][0] += 1.4 * up
				arms[1][3] = lerpf(arms[1][3], 0.05, up)
		"tut":
			var up := _ss(0.0, 0.15, k) * (1.0 - _ss(0.85, 1.0, k))
			finger[1] = up
			arms[1][0] += 0.45 * up
			arms[1][1] += -0.05 * up
			arms[1][3] += 1.9 * up
			arms[1][2] += 0.45 * sin(act_t * 11.0) * up
			hd_y += 0.1 * sin(act_t * 5.5) * up
			hd_p += -0.08 * up
			sp_p += -0.05 * up
		"shoo":
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.88, 1.0, k))
			for i in 2:
				arms[i][0] += (0.9 + 0.5 * maxf(0.0, sin(act_t * 10.0 + i * 0.6))) * up
				arms[i][3] += (0.25 + 0.6 * maxf(0.0, sin(act_t * 10.0 + 1.2 + i * 0.6))) * up
			sp_p += 0.06 * up
			hd_p += -0.1 * up
		"startle":
			var jump := sin(PI * clampf(k / 0.25, 0.0, 1.0))
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.6, 1.0, k))
			root_y += 0.06 * s * jump
			sp_p += 0.18 * up
			hd_p += 0.12 * up
			for i in 2:
				arms[i][0] += 1.0 * up
				arms[i][1] += 0.5 * up
				arms[i][3] += 1.5 * up
		"laugh":
			var big := float(spec.get("laugh_whole", 0.0))
			var up := _ss(0.0, 0.1, k) * (1.0 - _ss(0.85, 1.0, k))
			var bob := absf(sin(act_t * 9.0))
			chest_up += (0.012 + 0.02 * big) * s * bob * up
			hd_p += (0.25 - 0.45 * big * _ss(0.3, 0.6, k)) * up
			sp_p += -0.35 * big * _ss(0.3, 0.6, k) * up
			root_y += -0.04 * big * s * bob * up
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				arms[i][0] += 0.3 * up
				arms[i][1] += (-0.1 + 0.15 * bob) * up
				arms[i][3] += 1.45 * up
				arms[i][4] += 0.9 * sx * up          # both hands on the belly
			if big > 0.0:
				arms[1][0] += 0.35 * up        # one hand up to her chest
				arms[1][3] += 0.35 * up
			legs[0][1] += -0.15 * big * bob * up
			legs[1][1] += -0.15 * big * bob * up
			legs[0][0] += 0.08 * big * bob * up
			legs[1][0] += 0.08 * big * bob * up
		"eat", "sip":
			var hb := fmod(k * 2.0, 1.0)
			var up := _ss(0.05, 0.25, hb) * (1.0 - _ss(0.6, 0.85, hb))
			reach = ["r", null, up]
			arms[0][0] += 0.35
			arms[0][3] += 1.2
		"pat":
			var down := _ss(0.0, 0.25, k) * (1.0 - _ss(0.82, 1.0, k))
			sp_p += -0.55 * down
			ch_p += -0.25 * down
			root_y += -0.12 * s * down
			for i in 2:
				legs[i][0] += 0.55 * down
				legs[i][1] += -0.95 * down
				legs[i][2] += 0.4 * down
			nk_p += 0.25 * down
			reach = ["r", act_at if act_at is Vector3 else to_global(Vector3(0.12 * s, 0.42 * s, -0.55 * s)), down]
		"glance":
			var turn := _ss(0.0, 0.2, k) * (1.0 - _ss(0.7, 0.95, k))
			hd_y += -1.15 * turn
			ch_y += -0.4 * turn
			sp_p += -0.1 * turn
			for i in 2:
				arms[i][3] += 0.4 * turn
			arms[0][0] += 0.25 * turn
		"bounce":
			var b := absf(sin(act_t * 7.0))
			root_y += 0.045 * s * b
			for i in 2:
				legs[i][2] += -0.45 * b
				arms[i][1] += 0.25 * b
			hd_r += 0.06 * sin(act_t * 3.5)
		"water":
			var up := _ss(0.0, 0.2, k) * (1.0 - _ss(0.85, 1.0, k))
			arms[1][0] += 1.05 * up
			arms[1][3] += 0.2 * up
			pour = _ss(0.25, 0.4, k) * (1.0 - _ss(0.75, 0.9, k))
			sp_p += -0.12 * up
			nk_p += 0.25 * up
		"dig":
			var up := _ss(0.0, 0.2, k) * (1.0 - _ss(0.85, 1.0, k))
			arms[1][0] += (1.0 + 0.35 * sin(act_t * 6.0)) * up
			arms[1][3] += (0.6 + 0.3 * sin(act_t * 6.0 + 1.0)) * up
			arms[0][0] += 0.8 * up
			arms[0][3] += 0.4 * up
			nk_p += 0.35 * up
		"throw":
			var wind := _ss(0.0, 0.42, k) * (1.0 - _ss(0.45, 0.56, k))
			var fling := _ss(0.45, 0.58, k) * (1.0 - _ss(0.78, 1.0, k))
			arms[1][0] += -1.1 * wind + 2.3 * fling
			arms[1][1] += 0.35 * wind + 0.1 * fling
			arms[1][3] += 1.7 * wind + 0.15 * fling
			arms[0][0] += 0.7 * wind - 0.3 * fling
			ch_y += -0.4 * wind + 0.35 * fling
			sp_p += 0.08 * wind - 0.18 * fling
			legs[0][0] += 0.35 * fling
			legs[0][1] += -0.2 * fling
			legs[1][0] += -0.15 * fling
			if k >= 0.55 and not _thrown:
				_thrown = true
				show_held("r", false)
				if act_at is Vector3:
					threw.emit(act_at)
					_spawn_ball(global_transform * (_G[B["held_r"]] as Transform3D).origin, act_at)
		"cheeks":
			var up := _ss(0.0, 0.18, k) * (1.0 - _ss(0.82, 1.0, k))
			for sx in [-1.0, 1.0]:
				act_reach.append(["r" if sx > 0.0 else "l", hg_now * Vector3(sx * 0.95 * hx, -0.32 * hr, -0.55 * hr), up, "grip"])
			hd_y += 0.12 * sin(act_t * 6.0) * up
			sp_p += -0.06 * up
		"gasp":
			# both hands fly to her cheeks, a little start backwards
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.85, 1.0, k))
			for sx in [-1.0, 1.0]:
				act_reach.append(["r" if sx > 0.0 else "l", hg_now * Vector3(sx * 0.95 * hx, -0.32 * hr, -0.55 * hr), up, "grip"])
			sp_p += 0.1 * up * (1.0 - _ss(0.2, 0.5, k)) - 0.04 * up
			hd_p += 0.1 * up
			root_y += 0.03 * s * sin(PI * clampf(k / 0.2, 0.0, 1.0))
		"tut_tut":
			# THE COMIC BEAT (brief 128), 3.9 s, every part big enough to read from the chase lens:
			# k 0 to .1 the GASP (both hands fly to her cheeks, a start back); .09 to .2 HANDS TO HIPS;
			# .18 to .5 ONE HUGE WAG: the right arm flies up high, she bends right down to the dog's
			# level (knees, back) and the WHOLE straight arm sweeps across once, "tut" one way, "tut"
			# the other, the head and shoulders going with it; .5 to .68 the FIGHT: the right hand
			# over her mouth, the shoulders starting to shake; .66 to .8 the LAUGH (head back, the
			# shoulders going); .72 to .9 a RUFFLE of the dog's ears; .88 to 1 up again, a kind SHOO.
			var tgt: Vector3 = act_at if act_at is Vector3 else to_global(Vector3(0, 0.42 * s, -0.7 * s))
			var gasp_w := _ss(0.0, 0.03, k) * (1.0 - _ss(0.08, 0.12, k))
			var hip_l := _ss(0.09, 0.16, k) * (1.0 - _ss(0.2, 0.26, k))
			var hip_r := _ss(0.09, 0.16, k) * (1.0 - _ss(0.17, 0.22, k))
			var bend := _ss(0.19, 0.3, k) * (1.0 - _ss(0.88, 0.97, k))
			var raise := _ss(0.17, 0.23, k) * (1.0 - _ss(0.48, 0.54, k))
			var fight := _ss(0.5, 0.55, k) * (1.0 - _ss(0.65, 0.7, k))
			var laugh_w := _ss(0.66, 0.7, k) * (1.0 - _ss(0.84, 0.9, k))
			var ruffle := _ss(0.75, 0.8, k) * (1.0 - _ss(0.86, 0.9, k))
			var shoo_w := _ss(0.88, 0.92, k) * (1.0 - _ss(0.97, 1.0, k))
			# the gasp (only while it plays: a hand listed in act_reach is a hand in use, and a bent
			# figure's free hand rests on its knee)
			if gasp_w > 0.001:
				for sx in [-1.0, 1.0]:
					act_reach.append(["r" if sx > 0.0 else "l", hg_now * Vector3(sx * 0.95 * hx, -0.32 * hr, -0.55 * hr), gasp_w, "grip"])
			sp_p += 0.12 * gasp_w
			hd_p += 0.12 * gasp_w
			root_y += 0.035 * s * sin(PI * clampf(k / 0.1, 0.0, 1.0))
			# hands on hips, then (bent down) the left on her knee by itself
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				var hw := hip_l if i == 0 else hip_r
				arms[i][0] += -0.22 * hw
				arms[i][1] += 0.62 * hw
				arms[i][3] += 1.35 * hw
				arms[i][4] += 1.3 * sx * hw
			hd_p += 0.14 * _ss(0.1, 0.16, k) * (1.0 - _ss(0.2, 0.26, k))      # chin up: "well!"
			# bent right down to her level: the hello's own bend (feet planted, hips back, the free
			# hand on a knee) is asked for in pose_frame (_h_down); here the arm. ONE huge wag: the
			# windup (the arm high over her head), then the STRAIGHT arm points at the dog's face and
			# sweeps once across and back ("tut" one way, "tut" the other), the head going with it
			var ph := clampf((k - 0.27) / 0.22, 0.0, 1.0)
			var sweep := sin(TAU * ph)
			var hi := _ss(0.17, 0.22, k) * (1.0 - _ss(0.26, 0.3, k))
			var wag_w := _ss(0.25, 0.3, k) * (1.0 - _ss(0.48, 0.53, k))
			finger[1] = maxf(hi, wag_w)
			if hi > 0.001 or shoo_w > 0.001:
				act_reach.append(["r", Vector3.ZERO, 0.0, "grip"])     # the right hand in use (not resting on a knee)
			arms[1][0] += 2.95 * hi
			arms[1][1] += 0.12 * hi
			arms[1][3] += 0.05 * hi
			if wag_w > 0.001:
				var side := global_transform.basis.x.normalized()
				var fwd := (Vector3(tgt.x, 0, tgt.z) - Vector3(global_position.x, 0, global_position.z)).normalized()
				# (13:58) wide and high enough to clear the dog's head seen from BEHIND the dog (the chase
				# lens): the sweep was +-0.3 m at 0.38 m over its head and hid inside the dog's silhouette
				act_reach.append(["r", tgt + Vector3(0, 0.46 * s, 0) + fwd * 0.2 + side * s * (0.1 + 0.48 * sweep), wag_w, "grip"])
			hd_y += -0.22 * sweep * wag_w
			ch_y += -0.18 * sweep * wag_w
			hd_r += 0.12 * sweep * wag_w
			# the fight: the right hand over her mouth, the shoulders starting to go
			if fight > 0.001:
				# a point just in front of her mouth on THIS frame's posed head (the old to-the-mouth
				# reach stops at the jaw's side: it cannot cross the body)
				late.append(["r", "head", "head", 0.0, Vector3(-0.15 * hx, -0.6 * hr, -1.25 * hr), fight, "grip"])
			chest_up += 0.01 * s * absf(sin(act_t * 13.0)) * fight
			# the laugh: she slaps her thighs (the right one until the ruffle), the head back, the
			# shoulders and the chest going
			var slap_l := laugh_w
			var slap_r := _ss(0.66, 0.7, k) * (1.0 - _ss(0.74, 0.78, k))
			for sl in [["l", slap_l], ["r", slap_r]]:
				if float(sl[1]) > 0.001:
					late.append([sl[0], "leg1_" + str(sl[0]), "leg0_" + str(sl[0]), 0.35, Vector3(0, 0.06 * H, -0.04 * H), float(sl[1]), "pat"])
			hd_p += 0.2 * laugh_w
			chest_up += 0.018 * s * absf(sin(act_t * 9.0)) * laugh_w
			root_y += -0.012 * s * absf(sin(act_t * 9.0)) * laugh_w
			# the ruffle: the right hand on the dog's head, rubbing side to side
			sp_p += -0.14 * ruffle             # a little further down to reach her head
			root_y += -0.03 * s * ruffle
			if ruffle > 0.001:
				var side := global_transform.basis.x.normalized()
				act_reach.append(["r", tgt + side * 0.045 * sin(act_t * 14.0), ruffle, "pat"])
			# the kind shoo, up again
			arms[1][0] += (0.85 + 0.45 * maxf(0.0, sin(act_t * 9.0))) * shoo_w
			arms[1][3] += (0.3 + 0.55 * maxf(0.0, sin(act_t * 9.0 + 1.2))) * shoo_w
		"hail":
			# the WHOLE arm up and waving wide (on her toes), the left hand cupped at the mouth for
			# the call, a step toward her (pose_frame's _step_t), then down to her with the right
			# hand held out, palm up
			var wave_w := _ss(0.0, 0.08, k) * (1.0 - _ss(0.42, 0.5, k))
			var cup_w := _ss(0.04, 0.12, k) * (1.0 - _ss(0.36, 0.44, k))
			var out_w := _ss(0.52, 0.64, k) * (1.0 - _ss(0.92, 1.0, k))
			arms[1][1] += (2.75 + 0.42 * sin(act_t * 7.5)) * wave_w
			arms[1][0] += 0.25 * wave_w
			arms[1][3] = lerpf(arms[1][3], 0.04, wave_w)
			hd_r += 0.05 * sin(act_t * 7.5) * wave_w
			root_y += 0.03 * s * wave_w * absf(sin(act_t * 3.75))
			sp_p += 0.05 * wave_w
			if wave_w > 0.001:
				act_reach.append(["r", Vector3.ZERO, 0.0, "grip"])
			if cup_w > 0.001:
				late.append(["l", "head", "head", 0.0, Vector3(-0.55 * hx, -0.55 * hr, -1.05 * hr), cup_w, "grip"])
			if out_w > 0.001:
				var to_her: Vector3 = (act_at as Vector3) if act_at is Vector3 else to_global(Vector3(0, 0.4, -2.0))
				var fl := Vector3(to_her.x - global_position.x, 0, to_her.z - global_position.z).normalized()
				act_reach.append(["r", global_position + fl * 0.62 * s + Vector3(0, 0.5 * s, 0), out_w, "palm"])
		"tut_tut_v1":
			# (OLD, the sheet's row only) hands to her hips (0 to 0.75), the right one leaves to wag a finger (0.12 to 0.5),
			# both back while she shakes her head (0.47 to 0.68), then a half smile, a laugh in the
			# shoulders and a kind shoo with the right hand (0.76 to 0.97)
			var hips := _ss(0.0, 0.08, k) * (1.0 - _ss(0.74, 0.84, k))
			var wag := _ss(0.12, 0.18, k) * (1.0 - _ss(0.44, 0.5, k))
			var shoo_w := _ss(0.76, 0.82, k) * (1.0 - _ss(0.94, 1.0, k))
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				var hw := hips * (1.0 - (wag + shoo_w if i == 1 else 0.0))
				arms[i][0] += -0.22 * hw
				arms[i][1] += 0.62 * hw
				arms[i][3] += 1.35 * hw
				arms[i][4] += 1.3 * sx * hw
			finger[1] = wag
			arms[1][0] += 0.55 * wag
			arms[1][1] += -0.05 * wag
			arms[1][3] += 1.95 * wag
			arms[1][2] += 0.5 * sin(act_t * 11.0) * wag
			hd_y += 0.08 * sin(act_t * 5.5) * wag
			hd_p += -0.1 * wag + 0.12 * _ss(0.66, 0.74, k)
			sp_p += -0.07 * wag + 0.04 * hips
			arms[1][0] += (0.85 + 0.45 * maxf(0.0, sin(act_t * 9.0))) * shoo_w
			arms[1][3] += (0.3 + 0.55 * maxf(0.0, sin(act_t * 9.0 + 1.2))) * shoo_w
			var crack := _ss(0.68, 0.74, k) * (1.0 - _ss(0.86, 0.92, k))
			chest_up += 0.014 * s * absf(sin(act_t * 9.0)) * crack
			root_y += -0.012 * s * absf(sin(act_t * 9.0)) * crack
		"tip_cap":
			var up := _ss(0.0, 0.3, k) * (1.0 - _ss(0.62, 0.92, k))
			act_reach.append(["r", hg_now * Vector3(0.15 * hr, 0.72 * hr, -1.0 * hr), up, "grip"])
			hd_p += -0.14 * _ss(0.3, 0.45, k) * (1.0 - _ss(0.55, 0.7, k))
		"jump_arms":
			var up := _ss(0.0, 0.12, k) * (1.0 - _ss(0.85, 1.0, k))
			var j := absf(sin(TAU * k)) * up
			root_y += 0.15 * s * j
			for i in 2:
				arms[i][1] += 2.7 * up
				arms[i][3] += 0.25 * up
				legs[i][0] += 0.35 * (1.0 - j) * up
				legs[i][1] += -0.6 * (1.0 - j) * up
				legs[i][2] += 0.25 * (1.0 - j) * up
			root_y += -0.05 * s * (1.0 - j) * up
		"hmph":
			var up := _ss(0.0, 0.15, k) * (1.0 - _ss(0.85, 1.0, k))
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				arms[i][0] += -0.22 * up
				arms[i][1] += 0.62 * up
				arms[i][3] += 1.35 * up
				arms[i][4] += 1.3 * sx * up
			hd_p += 0.2 * up + 0.12 * _ss(0.52, 0.6, k) * (1.0 - _ss(0.62, 0.72, k))
			sp_p += 0.06 * up
		"dust":
			var up := _ss(0.0, 0.15, k) * (1.0 - _ss(0.85, 1.0, k))
			var rub := 0.035 * H * sin(act_t * 16.0)
			var p0 := front_at(0.45, 0.0) + Vector3(0, 0, -0.08 * H)
			if k >= 0.45 and not _thrown and bool(spec.get("flour", false)):
				_thrown = true
				var puff: Node3D = load("res://cast/cast_puff.gd").new()
				(get_parent() if get_parent() != null else self).add_child(puff)
				puff.global_position = global_transform * p0
			if k < 0.1:
				_thrown = false
			act_reach.append(["r", global_transform * (p0 + Vector3(0.03 * H, rub, 0)), up, "grip"])
			act_reach.append(["l", global_transform * (p0 + Vector3(-0.03 * H, -rub, 0)), up, "grip"])
			hd_p += -0.1 * up
		"give", "take":
			var up := _ss(0.0, 0.2, k) * (1.0 - _ss(0.8, 1.0, k))
			if act_at is Vector3:
				# out of reach (sitting, or low): lean toward it from the hips
				var lp3 := global_transform.affine_inverse() * (act_at as Vector3)
				var far := clampf((Vector2(lp3.x, lp3.z).length() - 0.28 * H) / (0.25 * H), 0.0, 1.0)
				sp_p += -0.45 * far * up
				ch_p += -0.12 * far * up
				act_reach.append(["r", act_at, up, "palm"])
				_look_at_point(act_at)
	# ---- knitting (hands low together, the needles ticking, the head bowed to the work)
	var kn_w := _sm("knit", maxf(_cv("knit"), 1.0 if knitting else 0.0) * (0.0 if (a != "" or hello_step != "" or moving or _want > 0.2) else 1.0), 4.0, dt)
	if kn_w > 0.001:
		var tick := 0.012 * H * sin(t * 7.0)
		var seated_k := w_sit
		for sx in [-1.0, 1.0]:
			var lap := Vector3(sx * 0.045 * H, lerpf(0.1, 0.06, seated_k) * H + (tick if sx > 0.0 else -tick * 0.5), lerpf(-0.13, -0.2, seated_k) * H)
			late.append(["r" if sx > 0.0 else "l", "hips", "hips", 0.0, lap, kn_w, "grip"])
		hd_p += -0.3 * kn_w
		nk_p += -0.12 * kn_w
	# ---- a biscuit held up for a trick
	if a == "treat_up":
		var up := _ss(0.0, 0.18, k) * (1.0 - _ss(0.85, 1.0, k))
		if k < 0.05:
			_offer_mesh("biscuit")
		if _offer != null:
			_offer.visible = k < 0.9
		late.append(["r", "chest", "chest", 0.0, Vector3(0.08 * H, 0.42 * H + 0.012 * H * sin(act_t * 5.0), -0.3 * H), up, "grip"])
		hd_p += 0.12 * up
	# ---- a friendship's reaction as she comes near (see react())
	match a:
		"notice":
			pass                        # the head only: the look below
		"nod_lift":
			var nod := sin(PI * clampf((k - 0.12) / 0.3, 0.0, 1.0))
			hd_p += -0.3 * nod
			nk_p += -0.08 * nod
			var lift := _ss(0.18, 0.34, k) * (1.0 - _ss(0.66, 0.86, k))
			# the right hand up by the head, the elbow bent, palm toward her: "hi"
			act_reach.append(["r", global_transform * Vector3(sw + 0.19 * H, 0.9 * H + 0.012 * H * sin(act_t * 9.0), -0.1 * H), lift, "palm_out"])
			hd_r += 0.06 * lift
		"call_pat":
			var up := _ss(0.0, 0.2, k) * (1.0 - _ss(0.82, 1.0, k))
			sp_p += -0.4 * up
			ch_p += -0.1 * up
			hd_p += 0.28 * up              # the face stays up to her while the body leans
			hd_r += 0.16 * up
			for i in 2:
				legs[i][0] += 0.36 * up
				legs[i][1] += -0.72 * up
				legs[i][2] += 0.36 * up
			root_y += -0.065 * H * up
			# the free left hand opens, palm up, at the waist (the upper arm stays down at the side;
			# sheet 3: held out sideways it read as an arm stretched out): "come here"
			arms[0][0] += 0.3 * up
			arms[0][1] += 0.12 * up
			arms[0][3] += 1.3 * up
			arms[0][4] += 0.3 * up            # (a big twist swung the bent forearm out sideways)
			arms[0][2] += -0.6 * up           # the palm turned up
			# pats on the right knee, two or three, to call her
			var pat := maxf(0.0, sin((act_t - 0.6) * 15.0)) * _ss(0.25, 0.32, k) * (1.0 - _ss(0.8, 0.88, k))
			late.append(["r", "leg1_r", "leg0_r", 0.5, Vector3(0.01 * H, 0.02 * H + 0.1 * H * pat, -0.05 * H), up, "rest"])
		"clap":
			# hands up to the chin and clapping, a bob at the knees, the head on one side
			var up := _ss(0.0, 0.14, k) * (1.0 - _ss(0.8, 1.0, k))
			var cl := absf(sin(maxf(0.0, act_t - 0.25) * 10.0))
			for sx in [-1.0, 1.0]:
				act_reach.append(["r" if sx > 0.0 else "l", hg_now * Vector3(sx * (0.35 * hx + 1.4 * hx * cl), -1.9 * hr, -1.5 * hr), up, "grip"])
			root_y += -0.012 * H * absf(sin(act_t * 5.0)) * up
			for i in 2:
				legs[i][0] += 0.08 * absf(sin(act_t * 5.0)) * up
				legs[i][1] += -0.16 * absf(sin(act_t * 5.0)) * up
			hd_r += 0.16 * up
			hd_p += 0.1 * up
		"open_arms":
			# down she comes in a crouch with the arms opening wide ... and closing again: a hug
			var op := _ss(0.12, 0.3, k) * (1.0 - _ss(0.5, 0.62, k))
			var hug := _ss(0.5, 0.62, k) * (1.0 - _ss(0.84, 0.97, k))
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				# forward and wide, the elbows bent: "come here" (never a T: seen from the front a
				# straight sideways arm is the pose of a broken model)
				arms[i][0] += 1.05 * op
				arms[i][1] += 0.7 * op
				arms[i][3] += 0.75 * op
				arms[i][4] += -0.5 * sx * op
			for sx in [-1.0, 1.0]:
				late.append(["r" if sx > 0.0 else "l", "chest", "chest", 0.0, Vector3(-sx * 0.04 * H, 0.1 * H, -0.17 * H), hug, "grip"])
			hd_r += 0.12 * (op + hug)
			hd_p += 0.12 * op
		"dance":
			# a little dance: hops from foot to foot, the hips swing, the bent arms pump
			var up := _ss(0.0, 0.1, k) * (1.0 - _ss(0.82, 1.0, k))
			var ph := act_t * 7.5
			root_y += 0.03 * H * absf(sin(ph)) * up
			for i in 2:
				var sg := 1.0 if i == 0 else -1.0
				var lift := maxf(0.0, sin(ph) * sg)
				legs[i][0] += 0.45 * lift * up
				legs[i][1] += -0.85 * lift * up
				legs[i][2] += 0.3 * lift * up
				arms[i][0] += (0.75 + 0.6 * sin(ph + PI * float(i))) * up
				arms[i][1] += 0.6 * up
				arms[i][3] += 1.5 * up
			ch_r += 0.12 * sin(ph) * up
			hd_r += 0.12 * sin(ph * 0.5) * up
			hip_p += 0.0
		"slap":
			# a laugh with the head back, then both hands slap the thighs, twice
			var up := _ss(0.0, 0.14, k) * (1.0 - _ss(0.82, 1.0, k))
			var back := _ss(0.0, 0.2, k) * (1.0 - _ss(0.4, 0.55, k))
			hd_p += 0.3 * back
			sp_p += 0.12 * back - 0.3 * _ss(0.4, 0.55, k) * up
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				arms[i][1] += 2.2 * back
				arms[i][3] += 0.6 * back
				arms[i][4] += 0.5 * sx * back
			var sl := maxf(0.0, sin((act_t - 0.75) * 9.0)) * _ss(0.38, 0.45, k)
			for e in ["l", "r"]:
				late.append([e, "leg1_" + e, "leg0_" + e, 0.45, Vector3(0, 0.03 * H + 0.08 * H * sl, -0.05 * H), up * _ss(0.38, 0.48, k), "rest"])
			for i in 2:
				legs[i][0] += 0.15 * up
				legs[i][1] += -0.3 * up
			root_y += -0.02 * H * up
		"delight":
			# both hands up in delight and up on the toes, a moment, then down
			var up := _ss(0.0, 0.16, k) * (1.0 - _ss(0.62, 0.86, k))
			var bob := absf(sin(act_t * 8.0))
			for i in 2:
				var sx := -1.0 if i == 0 else 1.0
				arms[i][1] += 2.45 * up
				arms[i][0] += 0.35 * up
				arms[i][3] += 0.55 * up
				arms[i][4] += 0.6 * sx * up
				arms[i][2] += 0.4 * sin(act_t * 10.0 + float(i)) * up
				legs[i][2] += -0.35 * bob * up
			root_y += 0.025 * H * bob * up
			hd_p += 0.12 * up
	# a standing posture by mood, so kind and cross read from a distance with no
	# gesture playing: cross, hands on the hips and the chin up; kind or happy,
	# hands clasped in front and the head on one side; worried or nervous, hands
	# together at the chest, the shoulders up. Off while acting, moving, sitting,
	# kneeling, folding or carrying (and the clasp only with empty hands).
	var empty := str(spec.get("hand_r", "")) == "" and str(spec.get("hand_l", "")) == "" and str(spec.get("bag", "")) != "handbag"
	var busy := (a != "" and a != "notice") or moving or w_sit > 0.5 or w_kneel > 0.5 or fold > 0.3 or carry > 0.3 or hello_step != "" or _down > 0.2 or _want > 0.2 or behind > 0.3
	var st := _sm("stance", 0.0 if (busy or not stance_on) else 1.0, 5.0, dt)
	var shrug := 0.0
	if st > 0.001 and _friendly_mood():
		var near := 1.0 if _follow is Vector3 else 0.6
		match friend:
			0:
				for i in 2:
					var sx := -1.0 if i == 0 else 1.0
					if empty:
						arms[i][0] += 0.32 * st
						arms[i][1] += -0.12 * st
						arms[i][3] += 1.75 * st
						arms[i][4] += 1.25 * sx * st
					else:
						arms[i][0] += -0.3 * st
						arms[i][1] += 0.02 * st
						arms[i][3] += 1.05 * st
						arms[i][5] += 2.3 * sx * st
				hd_p += 0.12 * st
				sp_p += 0.08 * st
				hd_y += -0.15 * signf(_face_yaw) * st       # turned away, about their own business (a glance as she comes)
				shrug += 0.3 * st
			2:
				for i in 2:
					var sx := -1.0 if i == 0 else 1.0
					if empty:
						arms[i][0] += 0.3 * st
						arms[i][1] += -0.12 * st
						arms[i][3] += 1.0 * st
						arms[i][4] += 0.95 * sx * st
					else:
						# what they hold comes up to the chest, held close
						arms[i][0] += 0.45 * st
						arms[i][1] += -0.08 * st
						arms[i][3] += 1.25 * st
				hd_r += 0.16 * st
				sp_p += -0.1 * near * st
			3:
				# after the moment, a warm ordinary stand: hands loosely together low in front,
				# leaning to her, the head on one side (no arm is ever held out)
				for i in 2:
					var sx := -1.0 if i == 0 else 1.0
					if empty:
						arms[i][0] += 0.18 * st
						arms[i][1] += -0.1 * st
						arms[i][3] += 0.75 * st
						arms[i][4] += 0.9 * sx * st
					else:
						arms[i][0] += 0.3 * st
						arms[i][3] += 0.9 * st
				hd_r += 0.12 * st
				sp_p += -0.12 * near * st
	elif st > 0.001:
		for i in 2:
			var sx := -1.0 if i == 0 else 1.0
			match mood:
				"cross":
					arms[i][0] += -0.22 * st
					arms[i][1] += 0.62 * st
					arms[i][3] += 1.35 * st
					arms[i][4] += 1.3 * sx * st
				"kind", "happy", "fond":
					if empty:
						arms[i][0] += 0.3 * st
						arms[i][1] += -0.12 * st
						arms[i][3] += 1.0 * st
						arms[i][4] += 0.95 * sx * st
				"worried", "nervous":
					if empty:
						arms[i][0] += 0.42 * st
						arms[i][3] += 1.7 * st
						arms[i][4] += 1.1 * sx * st
		match mood:
			"cross":
				hd_p += 0.08 * st
				sp_p += 0.05 * st
			"kind", "happy", "fond":
				hd_r += (0.2 if mood == "fond" else 0.1) * st
				if _follow is Vector3:
					sp_p += -0.07 * st
			"worried", "nervous":
				chest_up += 0.015 * s * st
				hd_p += -0.08 * st
	# shoulders up when cross or worried (whatever the stance)
	if mood == "cross":
		shrug += 0.7
	elif mood in ["worried", "nervous"]:
		shrug += 0.8
	# folded arms (the shopkeeper) and carrying
	if fold > 0.001:
		for i in 2:
			var sx := -1.0 if i == 0 else 1.0
			arms[i][0] = lerpf(arms[i][0], 0.32, fold)
			arms[i][1] = lerpf(arms[i][1], -0.12, fold)
			arms[i][3] = lerpf(arms[i][3], 1.75, fold)
			arms[i][4] = lerpf(arms[i][4], 1.25 * sx, fold)
	# hands clasped behind the back (looking in a window), and a lean from the hips
	if behind > 0.001:
		for i in 2:
			var sx := -1.0 if i == 0 else 1.0
			arms[i][0] = lerpf(arms[i][0], -0.3, behind)
			arms[i][1] = lerpf(arms[i][1], 0.12, behind)
			arms[i][3] = lerpf(arms[i][3], 1.2, behind)
			arms[i][5] = lerpf(arms[i][5], 2.3 * sx, behind)
	# the left arm tucked: forearm forward, what it holds along it against the side (the baker's loaf)
	if tuck > 0.001:
		arms[0][0] = lerpf(arms[0][0], 0.15, tuck)
		arms[0][1] = lerpf(arms[0][1], 0.16, tuck)
		arms[0][3] = lerpf(arms[0][3], 1.5, tuck)
		arms[0][4] = lerpf(arms[0][4], -0.35, tuck)
	if lean > 0.001:
		sp_p -= 0.22 * lean
		ch_p -= 0.08 * lean
		hip_p -= 0.05 * lean
	if carry > 0.001:
		for i in 2:
			arms[i][0] = lerpf(arms[i][0], 0.35, carry)
			arms[i][1] = lerpf(arms[i][1], -0.05, carry)
			arms[i][3] = lerpf(arms[i][3], 1.25, carry)
	# ---- life when standing: breathing, weight on one foot, a fidget of their own
	var hip_x := 0.0
	var leg_roll := 0.0
	var hip_roll := 0.0
	if idle:
		chest_up += 0.0035 * H * sin(t * TAU * _breath_rate)
		for i in 2:
			arms[i][1] += 0.015 * sin(t * TAU * _breath_rate)
	var still_w := 0.0 if (moving or w_sit > 0.3 or w_kneel > 0.3 or _down > 0.1 or a in ["jump_arms", "bounce", "startle", "throw"]) else 1.0
	var wsw := _sm("ws_w", still_w, 3.0, dt) * _ws
	if absf(wsw) > 0.001:
		hip_x = 0.02 * H * wsw
		leg_roll = -hip_x / maxf(leg, 0.1)
		hip_roll = 0.07 * wsw
		ch_r += -0.06 * wsw
		hd_r += 0.025 * wsw
		var relaxed := 0 if wsw > 0.0 else 1          # the unweighted leg: knee soft, heel up
		legs[relaxed][1] += -0.16 * absf(wsw)
		legs[relaxed][0] += 0.06 * absf(wsw)
		legs[relaxed][2] += 0.1 * absf(wsw)
	if _fid != "" and still_w > 0.5 and a == "" and hello_step == "":
		var fk := clampf(_fid_t / maxf(_fid_len, 0.01), 0.0, 1.0)
		var up := _ss(0.0, 0.2, fk) * (1.0 - _ss(0.8, 1.0, fk))
		match _fid:
			"rub_hands":
				for i in 2:
					var sx := -1.0 if i == 0 else 1.0
					arms[i][0] += 0.35 * up
					arms[i][3] += 1.1 * up + 0.12 * sin(t * 12.0 + i * PI) * up
					arms[i][4] += 0.95 * sx * up
			"strap":
				act_reach.append(["l", global_transform * front_at(0.85, -sw * 0.55) + Vector3(0, -0.02 + 0.04 * sin(t * 4.0), 0), up, "grip"])
			"rock":
				root_y += 0.02 * H * maxf(0.0, sin(t * 7.0)) * up
				for i in 2:
					legs[i][2] += -0.3 * maxf(0.0, sin(t * 7.0)) * up
					arms[i][0] += 0.25 * sin(t * 3.5 + i * PI) * up
			"chin":
				act_reach.append(["l", hg_now * Vector3(0.0, -0.95 * hr, -0.75 * hr), up, "grip"])
				hd_p += 0.06 * up
			"tap":
				arms[1][3] += 0.12 * maxf(0.0, sin(t * 10.0)) * up
				hd_y += 0.08 * sin(t * 1.5) * up
			"apron":
				act_reach.append(["r", global_transform * (front_at(0.3, 0.06 * H) + Vector3(0, 0, -0.05 * H)), up, "grip"])
			"pocket":
				act_reach.append(["r", global_transform * (Vector3(sw * 0.95, leg - 0.02 * H, -0.02 * H)), up, "grip"])
			"scratch":
				act_reach.append(["r", hg_now * Vector3(0.2 * hr, 0.6 * hr, 0.4 * hr), up, "grip"])
				hd_p += -0.05 * up
	# ---- down to her level: a crouch, the old bend at the waist (a child kneels, above)
	var dn := _down
	var ds := _dstyle()
	var hips_back := 0.0
	var seated := w_sit > 0.5
	if dn > 0.001 and seated:
		# from the seat: a lean forward over the knees, the feet stay where they are
		sp_p -= 0.42 * dn
		ch_p -= 0.18 * dn
		nk_p += 0.1 * dn
	elif dn > 0.001 and ds != "kneel":
		# a hello goes deeper (the DOG lane's two-shot: faces nearly level)
		var deep := _sm("deep", 1.0 if (hello_step in ["down", "fuss"] or performing == "tut_tut") else 0.0, 3.0, dt)
		if ds == "crouch":
			root_y -= (0.47 + 0.15 * deep) * leg * dn
			hips_back = (0.08 + 0.03 * deep) * H * dn
			sp_p -= (0.36 + 0.24 * deep) * dn
			ch_p -= (0.1 + 0.1 * deep) * dn
		else:
			root_y -= (0.09 + 0.05 * deep) * leg * dn
			hips_back = (0.05 + 0.02 * deep) * H * dn
			sp_p -= (0.55 + 0.22 * deep) * dn
			ch_p -= (0.35 + 0.1 * deep) * dn
		nk_p += (0.1 + 0.25 * deep) * dn
	# ---- write the spine and the head
	pose("root", Vector3(0, _face_yaw, 0), Vector3(_step.x, root_y, _step.z))
	pose("hips", Vector3(hip_p, ch_y * 0.5, hip_roll), Vector3(hip_x, 0, hips_back))
	if B.has("skirt_b"):
		# the skirt's back follows the thighs' mean swing: a little standing, nearly all of it seated
		pose("skirt_b", Vector3((float(legs[0][0]) + float(legs[1][0])) * 0.5 * lerpf(0.35, 0.9, w_sit), 0, 0))
	pose("spine", Vector3(sp_p, 0, 0))
	pose("chest", Vector3(ch_p, -ch_y + ch_y * 0.5, ch_r), Vector3(0, chest_up, 0))
	_compute()
	var look_on := ch.has("look") and ch["look"] is Vector3
	if look_on:
		_look_at_point(ch["look"])
	elif _h_look is Vector3:
		look_on = true
		_look_at_point(_h_look)
	elif a in ["notice", "nod_lift", "call_pat", "clap", "open_arms", "dance", "slap", "delight", "treat_up", "tut_tut"] and act_at is Vector3 and (a != "notice" or k < 0.62) and (a != "tut_tut" or (k > 0.16 and k < 0.66) or (k > 0.74 and k < 0.9)):
		look_on = true
		_look_at_point(act_at)
	elif _follow is Vector3 and a == "" and friend != 0:
		look_on = true
		_look_at_point(_follow)
	elif _glance is Vector3 and a == "":
		look_on = true
		_look_at_point(_glance)
	if a == "throw" and act_at is Vector3:
		_look_at_point(act_at)
	_look_w = lerpf(_look_w, 1.0 if (look_on or (a in ["point", "throw", "give", "take"] and act_at is Vector3)) else 0.0, minf(1.0, dt * 4.0))
	var ly := _look.x * _look_w
	var lp := _look.y * _look_w
	pose("neck", Vector3(nk_p + lp * 0.35, ly * 0.35 + hd_y * 0.3, 0))
	pose("head", Vector3(hd_p + lp * 0.65 + (0.02 * sin(t * 0.8) if idle else 0.0), ly * 0.65 + hd_y * 0.7 + shake, hd_r))
	# the face
	var hap := happy
	var open_y := clampf(eo * (1.0 - 0.92 * blink) * (1.0 - 0.72 * hap), 0.05, 1.4)
	for e in [["l", -1.0], ["r", 1.0]]:
		var sx: float = e[1]
		pose("eye_" + e[0], Vector3.ZERO, Vector3(0, 0.03 * hr * hap, 0), Vector3(1.0, open_y, 1.0))
		var gl := _gaze if idle else Vector2.ZERO
		pose("iris_" + e[0], Vector3.ZERO, Vector3(clampf(-ly * 0.05 + gl.x, -0.055, 0.055) * hr, clampf(lp * 0.04 + gl.y, -0.04, 0.04) * hr, 0))
		# brows: up when raised or glad, the inner ends down when cross, up when worried
		pose("brow_" + e[0], Vector3(0, 0, sx * 0.72 * maxf(-brow, 0.0) - sx * 0.5 * worry), Vector3(0, hr * (0.2 * maxf(brow, 0.0) - 0.08 * maxf(-brow, 0.0) + 0.06 * worry), 0))
	# the mouth: corners up (smile) or down (frown), the middle drops as it opens
	# the mouth's SHAPE: a wide smile (corners up and out, the teeth showing in a big
	# one), an O (corners in, round), a flat line, a frown (corners down)
	var sp := maxf(smile, 0.0)
	var sn := maxf(-smile, 0.0)
	var grin := _ss(0.65, 1.0, smile)
	var mo2 := maxf(mo, 0.38 * grin)
	var cy := 0.24 * hr * smile
	var cx := 0.085 * hr * sp - 0.1 * hr * mo2 * (1.0 - sp) + 0.02 * hr * sn
	pose("mouth_l", Vector3.ZERO, Vector3(-cx, cy + 0.05 * hr * mo2, 0))
	pose("mouth_r", Vector3.ZERO, Vector3(cx, cy + 0.05 * hr * mo2, 0))
	pose("mouth_c", Vector3.ZERO, Vector3(0, -0.03 * hr * sp - 0.22 * hr * mo2 + 0.035 * hr * sn, 0))
	for e in [["l", -1.0], ["r", 1.0]]:
		pose("cheek_" + e[0], Vector3.ZERO, Vector3(float(e[1]) * 0.03 * hr * sp, 0.09 * hr * sp + 0.04 * hr * hap, -0.02 * hr * sp))
	var ow := 0.04 + 0.96 * mo2
	pose("mouth_o", Vector3.ZERO, Vector3(0, -0.06 * hr * mo2, 0), Vector3(ow * (1.0 + 0.7 * sp) * (1.0 - 0.15 * (1.0 - sp)), ow * (1.1 - 0.32 * sp), 1.0))
	# ---- the arms and the legs
	var shrug_s := _sm("shrug", shrug, 5.0, dt)
	for i in 2:
		var e := "l" if i == 0 else "r"
		var sx := -1.0 if i == 0 else 1.0
		var A: Array = arms[i]
		pose_b("arm0_" + e, Basis.from_euler(Vector3(float(A[0]), 0.0, sx * float(A[1]))) * Basis(Vector3.UP, float(A[5])), Vector3(0, 0.022 * H * shrug_s, 0))
		pose("arm1_" + e, Vector3(float(A[3]), float(A[4]), sx * float(A[2]) * 0.6))
		pose("hand_" + e, Vector3(-0.9 * pour * float(i == 1), 0, sx * float(A[2]) * 0.4))
		pose("finger_" + e, Vector3(0.3 * (1.0 - finger[i]), 0, 0), Vector3.ZERO, Vector3.ONE * maxf(0.001, finger[i]))
		var L: Array = legs[i]
		pose("leg0_" + e, Vector3(float(L[0]), 0, sx * 0.02 + leg_roll - hip_roll))
		pose("leg1_" + e, Vector3(float(L[1]), 0, 0))
		pose("foot_" + e, Vector3(float(L[2]) - float(L[0]) - float(L[1]) - (sp_p * 0.0), 0, 0))
		pose("held_" + e, Vector3.ZERO, Vector3.ZERO, Vector3.ONE * (0.001 if (bool(_held_hidden.get(e, false)) or (kn_w < 0.3 and bool(spec.get("knitting", false)))) else 1.0))
	# the feet stay planted on the ground when down to her (the root carried the drop)
	if dn > 0.001 and ds != "kneel" and not seated:
		_compute()
		var rootg: Transform3D = _G[B["root"]]
		for i in 2:
			var e := "l" if i == 0 else "r"
			var sx := -1.0 if i == 0 else 1.0
			var ft: Vector3 = rootg * ((_rest_g[B["foot_" + e]] as Transform3D).origin + Vector3(sx * 0.03 * H * dn, 0, -0.02 * H * dn))
			ft.y = ankle
			var r: Array = ik2("leg0_" + e, "leg1_" + e, "foot_" + e, ft, true, sx * 0.05 * dn)
			pose("foot_" + e, Vector3(-(hip_p + float(r[0]) + float(r[1])), 0, 0))
	var reaches: Array = []
	# resting down by her: hands on the knees (a child's on her thighs)
	var used := {}
	for rc in _h_reach + act_reach:
		used[rc[0]] = true
	for lr in late:
		used[lr[0]] = true
	if reach != null:
		used[reach[0]] = true
	if dn > 0.05 and a != "open_arms" and (hello_step == "" or ds == "bend" or ds == "crouch"):
		# a free hand rests on the knee (during a hello too: a bent-over free arm would point straight back)
		_compute()
		for e in ["l", "r"]:
			if used.has(e):
				continue
			var kn: Vector3 = (_G[B["leg1_" + e]] as Transform3D).origin
			if ds == "kneel":
				kn = kn.lerp((_G[B["leg0_" + e]] as Transform3D).origin, 0.45)
			reaches.append([e, global_transform * (kn + Vector3(0, 0.035 * H, -0.015 * H)), dn * 0.85, "rest"])
	if reach != null and float(reach[2]) > 0.001:
		reaches.append([reach[0], reach[1], reach[2], "pat" if reach[1] is Vector3 else "mouth"])
	for rc in _h_reach + act_reach:
		if float(rc[2]) > 0.001:
			reaches.append(rc)
	if not late.is_empty():
		_compute()
		for lr in late:
			if float(lr[5]) <= 0.001:
				continue
			var ga: Transform3D = _G[B[lr[1]]]
			var lp2: Vector3 = (ga * (lr[4] as Vector3)) if lr[1] == lr[2] else ga.origin.lerp((_G[B[lr[2]]] as Transform3D).origin, float(lr[3])) + (lr[4] as Vector3)
			reaches.append([lr[0], global_transform * lp2, lr[5], lr[6]])
	for rc in reaches:
		_reach_ik(rc)
	_compute()
	for sd in _sock:
		(_sock[sd] as Node3D).transform = (_G[B["held_" + sd]] as Transform3D).orthonormalized()

## A hand to a point (world, or null: to the mouth), the arm swung in toward it.
## kind: "pat" (palm down, patting), "grip" (palm toward it), "palm" (palm up: offering
## or asking), "mouth".
func _reach_ik(rc: Array) -> void:
	var e: String = rc[0]
	var w := float(rc[2])
	var kind := str(rc[3]) if rc.size() > 3 else "pat"
	_compute()
	var sh: Vector3 = (_G[B["arm0_" + e]] as Transform3D).origin
	var tgt: Vector3
	if rc[1] is Vector3:
		tgt = global_transform.affine_inverse() * (rc[1] as Vector3)
		if kind == "pat":
			tgt.y += 0.045 * H + 0.03 * sin(t * 9.0) * w
		elif kind == "palm":
			tgt += (sh - tgt).normalized() * 0.05 * H
		elif kind == "offer":
			tgt += (sh - tgt).normalized() * 0.01 * H         # the thing in the palm, not the wrist, at her mouth
		elif kind == "grip" or kind == "rest":
			tgt += (sh - tgt).normalized() * 0.04 * H
	else:
		tgt = (_G[B["head"]] as Transform3D) * Vector3(0.05 * hr, -0.62 * hr, -1.5 * hr)
	var hand_now: Vector3 = (_G[B["hand_" + e]] as Transform3D).origin
	var goal := hand_now.lerp(tgt, w)
	var chi: Transform3D = (_G[B["chest"]] as Transform3D).affine_inverse()
	var gl := chi * goal
	var sl := chi * sh
	var side := clampf(atan2(gl.x - sl.x, maxf(0.12, Vector2(gl.y - sl.y, gl.z - sl.z).length())), -1.1, 1.1)
	if kind == "mouth":
		side = (0.35 if e == "r" else -0.35) * w
	var r: Array = ik2("arm0_" + e, "arm1_" + e, "hand_" + e, goal, false, side)
	var sx := -1.0 if e == "l" else 1.0
	match kind:
		"palm", "offer":
			pose("arm1_" + e, Vector3(float(r[1]), sx * 1.4 * w, 0))
			pose("hand_" + e, Vector3(0.25 * w, 0, 0))
		"pat", "rest":
			pose("hand_" + e, Vector3(-0.7 * w, 0, 0))
		"grip":
			pose("arm1_" + e, Vector3(float(r[1]), sx * 0.8 * w, 0))
		"palm_out":
			# the hand up, the palm turned out to whoever is greeted ("hi")
			pose("arm1_" + e, Vector3(float(r[1]), -sx * 0.9 * w, 0))
			pose("hand_" + e, Vector3(0.35 * w, 0, 0))

## The child's ball leaves the hand and flies to `to` (a CastBall beside us).
func _spawn_ball(from: Vector3, to: Vector3) -> void:
	var holder: Node = get_parent() if get_parent() != null else self
	var b: Node3D = load("res://cast/cast_ball.gd").new()
	holder.add_child(b)
	b.call("fly", from, to)

func _look_at_point(p: Vector3) -> void:
	var av := aim("neck", p)
	# aim() is in the figure's frame; the neck rides on the root bone's own turn (5 Dec: a
	# person turned to her looked PAST her by that turn)
	var want := Vector2(clampf(wrapf(av.x - _face_yaw, -PI, PI), -1.2, 1.2), clampf(av.y, -0.7, 0.6))
	_look = _look.lerp(want, 0.15)

func shown() -> Dictionary:
	return sm.duplicate()
