extends Camera3D
## Third-person follow camera. The canon (C§11, 04 §2) had explore boom 2.6 /
## FOV 70, sprint 3.2 / 80, heavy 2.9 / 70: the dog was a fifth of the screen
## or less. The dog is the star (4 Dec afternoon): at 844 x 390 it stands at
## 33 % of the screen's height and a full sprint never drops under 24 % (the
## rule test dog_share measures the drawn body through this camera):
##   Explore  boom 2.0  pivot 0.48  FOV 58  pitch -9   spring 6 Hz
##   Sprint   boom 1.6  pivot 0.48  FOV 60  pitch -9.5 spring 8 Hz (brief 79: at a
##            sprint she was small and her ears read as wings; now she never
##            drops under 28 % of the height at 844 x 390, at a walk, trot or sprint;
##            the mode's numbers ease in and out over about 0.4 s, no snap)
##   Heavy    boom 2.2  pivot 0.52  FOV 60  pitch -10  spring 5 Hz
##   Table    boom 1.1  pivot 0.40  FOV 72  pitch +2   (Tablecloth Cam: under the table)
## The room need not have a table (the street has none): the Tablecloth fade
## runs only when the room offers table_top_mat, TABLE_CENTER and TABLE_SIZE.
## A 0.12 m sphere cast pulls the boom in at once and lets it out over 0.5 s,
## never below 0.7 m. Auto-follow behind the dog; the player may orbit;
## auto-centre after 2.5 s idle (always on in Simple Controls).

const MODES := {
	"explore": {"boom": 2.0, "pivot": 0.48, "fov": 58.0, "pitch": -9.0, "hz": 6.0},
	"sprint": {"boom": 1.6, "pivot": 0.48, "fov": 60.0, "pitch": -9.5, "hz": 8.0},
	"heavy": {"boom": 2.2, "pivot": 0.52, "fov": 60.0, "pitch": -10.0, "hz": 5.0},
	"table": {"boom": 1.1, "pivot": 0.4, "fov": 72.0, "pitch": 2.0, "hz": 7.0},
}
const MIN_BOOM := 0.7
const JUMP_FOLLOW := 0.6      # brief 127: the share of her jump's rise the lens follows (0.3 and 0.5 put her ears into the goal strip at the top)
## Brief 79, the tight place: when the lens cannot stay behind her at its distance
## (a wall, the junk in the lock-up, the boards she squeezes under) it does not
## slide in onto her back: it RISES and looks down over her (then, only if it
## cannot rise, it goes low along the floor), never closer than she is long.
const DOG_LEN := 0.9
## [extra pitch rad, pivot drop m, start the rise this far back m]: the normal place,
## three rises, two rises that start a little behind her (she is under the boards,
## so a rise straight from her middle meets them at once), then the low way.
const TIGHT := [[0.0, 0.0, 0.0], [-0.35, 0.0, 0.0], [-0.65, 0.0, 0.0], [-0.95, 0.0, 0.0],
	[-0.65, 0.0, 0.45], [-0.95, 0.0, 0.45], [0.12, -0.24, 0.0], [-0.06, -0.08, 0.0]]
const LOW_I := 6
## Brief 127: in a tight place the lens first comes in LOW behind her SHOULDER
## (TIGHT[SHOULDER_I]: the pivot a little lower, level, swung SHOULDER_YAW round to
## the open side, as close as SHOULDER_NEED), and only rises to look down over her
## when that does not fit either. The order the places are tried in:
const SHOULDER_I := 7
const SHOULDER_YAW := 0.55
const SHOULDER_NEED := 1.3
## (first try, 10:40: pitch +0.04, pivot -0.12, need 1.05: the room's sweep put the lens under the floor line once and
## 0.36 m from her; now it always looks a little DOWN, the pivot only 8 cm lower, and it must stand 1.3 m back)
## OFF (5 Dec 11:08): with it on, the room's wall sweep still had 10 frames under the 0.72 m limit (a perched rise
## after the shoulder, nearest 0.55 m; never inside a solid after the three mends below). NOTES: brief 127, item 4.
const SHOULDER_ON := true
var TRY_ORDER: Array = [0, 7, 1, 2, 3, 4, 5, 6] if SHOULDER_ON else [0, 1, 2, 3, 4, 5, 6]
var rise := 0.0          # the eased extra pitch of the tight-place search (negative: looking down over her)
var low := 0.0           # the eased pivot drop of the low way
var back := 0.0          # the eased step back the rise starts from
var tight_i := 0
var tight_hold := 0.0
## Brief 79, standing on something (a crate, a sill, a sofa, a wall top): the lens
## rises and looks down over her and leans its aim a little past her, so she AND
## what is beyond her (the plate she is after) are both in the frame.
const PERCH_MIN := 0.28
const PERCH_FULL := 0.6
const PERCH_PITCH := -0.42
const PERCH_AHEAD := 0.35
const PERCH_SIDE := -0.5         # radians round to her right shoulder
const VERB_SIDE := 1.0          # give and tug: the lens swings this far round to her side
var perch := 0.0         # 0 on the ground, 1 standing on something 0.6 m up or more
var perch_h := 0.0       # how high above the ground round her she stands (m)

var dog: Dog
var room: Node3D
var mode := "explore"
var cam_yaw := 0.0
var user_pitch := 0.0
var boom := 2.6
var cur_boom := 2.6
var pivot_h := 0.55
var pitch := -8.0
var fov_t := 70.0
var hz := 6.0
var pivot := Vector3.ZERO
var idle_t := 10.0           # seconds since the player touched the camera
var portrait := false
## The opening frame: closer and lower, so the dog is big enough to love. It
## eases out to the canon numbers the first time the dog moves or the player
## turns the camera.
var opening := false
## The portrait, a TREAT and never the resting view (5 Dec, the director: at
## second one of steps 7 and 8 she showed her face, because the drift came after
## five still seconds and a place's opening look had already used them up). The
## lens rests BEHIND her. It drifts round to her face only when ALL of these hold:
##   the switch `front_drift` is on;
##   she has stood still FRONT_AFTER seconds, and nobody has touched the screen,
##   a key or the camera for as long (the controls' `touch_age`, `idle_t`);
##   the place is older than PLACE_CALM seconds (`place_t`; a place that changes
##   section without a new camera calls `new_place()`);
##   no goal or mission step is waiting (`goal_waiting`, or else the place's own
##   `goal_waiting()` or `in_mission()`, asked up the tree).
## The moment the stick moves (or the screen is touched off the camera), the lens
## goes back behind her heading within RET_TIME, ORBITING round her at its
## distance (never through her), and the stick steers from behind her at once.
const FRONT_AFTER := 8.0         # THE WAIT: still seconds before the drift to her face
var front_drift := true          # THE SWITCH: false = the lens never drifts to her face
const PLACE_CALM := 20.0         # never in the first twenty seconds of a place
const RET_TIME := 0.3            # back behind her within a third of a second
var place_t := 0.0
var goal_waiting = null          # a place may set true / false; null = ask the place
var ret_off := 0.0               # the visual yaw still to swing back (radians), eased out over RET_TIME
var ret_t := 1.0
var verb_back := 0.0             # after a hello, a give or a tug: seconds left to swing back behind her
const VERB_BACK := 3.6           # the hold and the swing back, after the move
const VERB_HOLD := 1.0           # the two-shot holds this long after the move ends
var front_w := 0.0
var front_yaw := 0.0             # held while the dog spins after its tail

## A section crossing with the same camera: the place's clock starts again.
func new_place() -> void:
	place_t = 0.0

## Is a goal or a mission step waiting? The place's own word first (`goal_waiting`
## set on this camera), else the nearest ancestor that answers `goal_waiting()` or
## `in_mission()` (the STORY lane's corner), else no.
func goal_wait() -> bool:
	if goal_waiting is bool:
		return goal_waiting
	var n := get_parent()
	while n != null:
		if n.has_method("goal_waiting"):
			return bool(n.goal_waiting())
		if n.has_method("in_mission"):
			return n.in_mission() != null
		n = n.get_parent()
	return false

## Seconds since the player last touched the screen (the controls keep it).
func touch_age() -> float:
	var c := get_tree().get_first_node_in_group("bb_controls") if is_inside_tree() else null
	if c != null and c.get("touch_age") != null:
		return float(c.touch_age)
	return 99.0

## The yaw still to swing back after a broken portrait (0 when settled).
func _ret_yaw() -> float:
	if ret_t >= RET_TIME:
		return 0.0
	return ret_off * (1.0 - smoothstep(0.0, RET_TIME, ret_t))
## Test pictures only: hold the camera at a dog-relative place
## {"yaw_off": radians from behind (PI = in front), "boom", "h", "look_h"}.
var shot = null
const OPEN_BOOM := 1.4
const OPEN_PIVOT := 0.42
var probe: SphereShape3D
## Brief 79, the hand back: another lane's camera (an opening look) gives the
## picture back with cam.take_back(its_camera, seconds) instead of easing by
## itself: this camera is current at once, starts where the other one stood and
## glides to its own place over `seconds`, AIMED AT HER the whole way, so she is
## never left under the buttons or behind a strip. handback() reads 0 to 1 (1 done).
var hb_from := Transform3D()
var hb_fov := 50.0
var hb_t := 1.0
var hb_len := 1.0

func take_back(from: Camera3D, seconds := 1.0) -> void:
	hb_len = maxf(seconds, 0.05)
	hb_t = hb_len if legacy else 0.0
	if from:
		hb_from = from.global_transform
		hb_fov = from.fov
	else:
		hb_t = hb_len
	current = true

func handback() -> float:
	return clampf(hb_t / hb_len, 0.0, 1.0)

## Pictures only (the OLD half of an old-beside-new sheet): the camera as it was
## before brief 79 (no tight-place search, no perch, the old sprint numbers, no
## glide on a hand back). Set by a debug command or `?oldcam=1` on a test page.
var legacy := false
const OLD_SPRINT := {"boom": 1.8, "pivot": 0.5, "fov": 64.0, "pitch": -9.0, "hz": 8.0}

func _ready() -> void:
	if OS.has_feature("web"):
		var q = JavaScriptBridge.eval("location.search", true)
		if q is String and q.find("test=1") >= 0 and q.find("oldcam=1") >= 0:
			legacy = true
	probe = SphereShape3D.new()
	probe.radius = 0.12
	near = 0.05
	far = 40.0

func snap() -> void:
	if opening:
		boom = OPEN_BOOM
		pivot_h = OPEN_PIVOT
	pivot = dog.global_position + Vector3(0, pivot_h, 0)
	tight_i = 0
	rise = 0.0
	low = 0.0
	back = 0.0
	ret_t = RET_TIME
	cur_boom = boom
	_place(1.0)

## 5 Dec (asked by the CITY lane): the lens can LOOK UP. Beside a tower, the
## statue or the viaduct the chase camera stopped at the second floor. The player's
## own camera drag (a drag on the free right half of the screen, the same drag that
## turns the lens; the right stick or I/K on a pad or keys) now tilts the view up to
## TILT_MAX above level. Past POS_PITCH_MAX only the AIM tilts: the lens itself stays
## low behind her (it never dives under her or the ground) and looks up past her.
## While she stands still the tilt stays (so a player can look); it eases back level
## when she runs (LEVEL_RATE).
## A place's hook, "something tall is here": cam.add_tall(id, foot, top_y, reach)
## (and remove_tall(id)). Standing still TALL_AFTER s within `reach` of `foot`, with
## nobody holding the camera, the lens turns to look past her toward it and rises
## to take in its top (`top_y`, a world height), gently; the stick ends it.
const TILT_MAX := 0.96            # 55 degrees above level
const POS_PITCH_MAX := 0.12       # the lens itself never goes further under her middle than this
const LEVEL_RATE := 1.6           # rad/s: the upward tilt eases back level while she runs
const TALL_AFTER := 1.5
var tall := {}                    # id -> [foot: Vector3, top_y: float, reach: float]
var tall_w := 0.0
var tall_tilt := 0.0
var aim_pitch := 0.0              # the aim's pitch this frame (radians, + up), for tests and pictures

func add_tall(id: String, foot: Vector3, top_y: float, reach := 8.0) -> void:
	tall[id] = [foot, top_y, reach]

func remove_tall(id: String) -> void:
	tall.erase(id)

## The nearest tall thing whose reach she is in: [foot, top_y, reach], or [].
func tall_here() -> Array:
	var best := []
	var bd := INF
	if dog == null:
		return best
	for k in tall:
		var t: Array = tall[k]
		var f: Vector3 = t[0]
		var d := Vector2(f.x - dog.global_position.x, f.z - dog.global_position.z).length()
		if d <= float(t[2]) and d < bd:
			bd = d
			best = t
	return best

## Player orbit input (radians).
func orbit(dyaw: float, dpitch: float) -> void:
	cam_yaw += dyaw
	user_pitch = clampf(user_pitch + dpitch, -0.6, TILT_MAX + 0.2)
	idle_t = 0.0
	opening = false

## THE TWO-SHOT (step 10, "Tut tut": the STORY lane calls cam.frame_two(lady, dog, 4)):
## the lens glides out to the side of the line between a and b (the side it is
## already on), far enough that both are whole, at a grown-up's waist height, both
## faces in the frame; never in a wall (pulled in along its line). After `seconds`
## (or end_two()) it hands back to the follow by a glide of TWO_BACK s in place and
## turn together: no jerk. two_shot_on() says whether it is up.
const TWO_IN := 0.6
const TWO_BACK := 0.8
var two_shot := {}
var _tb_from := Transform3D()
var _tb_t := 1.0
func frame_two(a: Node3D, b: Node3D, seconds := 4.0) -> void:
	if a == null or b == null or not is_instance_valid(a) or not is_instance_valid(b):
		return
	# the same pair already framed: hold it longer, never start it again
	if not two_shot.is_empty() and ((two_shot["a"] == a and two_shot["b"] == b) or (two_shot["a"] == b and two_shot["b"] == a)):
		two_shot["len"] = maxf(float(two_shot["len"]), float(two_shot["t"]) + seconds)
		return
	# a person PERFORMING a beat at the other (the old lady's "Tut tut"): the beat lens
	var bp := beat_person(a)
	var other := b
	if bp == null:
		bp = beat_person(b)
		other = a
	if bp != null and str(bp.get("performing")) != "" and bp.get("perform_target") == other \
			and bp.global_position.distance_to(other.global_position) < 4.0 and frame_beat(bp, other, seconds):
		return
	two_shot = {"a": a, "b": b, "t": 0.0, "len": seconds, "from": global_transform, "fov0": fov, "side": 0.0,
		"dogs": is_dog_like(a) and is_dog_like(b)}

## A DOG-TO-DOG HELLO (brief 136, asked by KINDS): frame_two(dog, another dog, s) is a dog-sized two-shot:
## out to the SIDE of the line between them (the side with room, then the side the lens is on), far enough
## that both whole dogs are in the frame with 12 % to spare, the lens at least DOGS_UP off the ground
## and never nearer than DOGS_NOSE to either dog (never on the grass beside a lying dog), never in a wall.
## It HOLDS past `seconds` while the other dog still answers (its hello_busy(), or a town dog's state
## circle, bow, yap, spin or thump, while its greet_t runs), at most DOGS_MAX in all.
const DOGS_UP := 0.45
const DOGS_NOSE := 0.9
const DOGS_MAX := 9.0
const DOG_HELLO_STATES := ["circle", "bow", "yap", "spin", "thump", "sniff_her", "play_bow"]
func is_dog_like(n) -> bool:
	if n == null or not is_instance_valid(n):
		return false
	if n == dog or n is Dog or (n as Node).is_in_group("town_dog") or (n as Node).is_in_group("player_dog"):
		return true
	return n.has_method("hello_busy") and not n.has_method("frame_points") and n.get("greet_t") != null

## Her paw's hello to another dog takes the dog two-shot by itself (no lane need call it).
const DOGS_HELLO_S := 2.4
func _on_said_hello(n: Node) -> void:
	if n is Node3D and n != dog and is_dog_like(n) and not legacy:
		frame_two(dog, n as Node3D, DOGS_HELLO_S)

func dog_hello_busy(n) -> bool:
	if n == null or not is_instance_valid(n) or n == dog:
		return false
	if n.has_method("hello_busy"):
		return bool(n.call("hello_busy"))
	var st = n.get("state")
	var gt = n.get("greet_t")
	return st is String and DOG_HELLO_STATES.has(st) and (gt == null or float(gt) > 0.0)

## Where a dog's parts are, for the fit: its head, its feet, its rump (the head mirrored through
## its middle, a little lower).
func _dog_points(d: Node3D) -> Array:
	var head := _dog_head_at(d)
	var gs = d.call("greet_spot") if d != dog and d.has_method("greet_spot") else null
	if d != dog and gs is Vector3 and d.get("body") == null:
		head = gs
	var feet := d.global_position
	var mid := feet + Vector3(0, (head.y - feet.y) * 0.55, 0)
	var rump := mid - Vector3(head.x - mid.x, 0, head.z - mid.z)
	return [head + Vector3(0, 0.08, 0), feet + Vector3(0, 0.03, 0), rump]

func _dogs_place() -> Transform3D:
	var a: Node3D = two_shot["a"]
	var b: Node3D = two_shot["b"]
	var pts: Array = _dog_points(a) + _dog_points(b)
	var lo := Vector3(1e9, 1e9, 1e9)
	var hi := -lo
	for q in pts:
		lo = lo.min(q)
		hi = hi.max(q)
	var aim: Vector3 = (lo + hi) * 0.5
	var pa := a.global_position
	var pb := b.global_position
	var d := Vector3(pb.x - pa.x, 0, pb.z - pa.z)
	var n0 := Vector3(-d.z, 0, d.x).normalized() if d.length() > 0.05 else Vector3(sin(cam_yaw), 0, cos(cam_yaw))
	var floor_y := maxf(pa.y, pb.y)
	var eye_y := maxf(floor_y + DOGS_UP, aim.y + 0.12)
	if float(two_shot["side"]) == 0.0:
		var first := 1.0 if (global_position - aim).dot(n0) >= 0.0 else -1.0
		var pick := first
		var best := -1.0
		for sd in [first, -first]:
			var want: Vector3 = Vector3(aim.x, eye_y, aim.z) + n0 * float(sd) * 2.2
			var dir: Vector3 = (want - aim).normalized()
			var fr := _free(aim, -dir, (want - aim).length())
			if fr > best + 0.25:
				best = fr
				pick = sd
		two_shot["side"] = pick
	var n := n0 * float(two_shot["side"])
	var tv := tan(deg_to_rad(55.0) * 0.5)
	var vs := beat_vp if beat_vp.x > 0.0 else (get_viewport().get_visible_rect().size if is_inside_tree() else Vector2(844, 390))
	var th := tv * vs.x / maxf(vs.y, 1.0)
	var dist := 2.0
	for _i in 3:
		var eye := aim + n * dist
		eye.y = eye_y
		var inv := Transform3D(Basis(), eye).looking_at(aim, Vector3.UP).affine_inverse()
		var need := 1.4
		for q in pts:
			var lp: Vector3 = inv * (q as Vector3)
			var d0 := -lp.z - (eye - aim).length()
			need = maxf(need, maxf(absf(lp.y) * BEAT_SPARE / tv - d0, absf(lp.x) * BEAT_SPARE / th - d0))
		var dy := aim.y - eye_y
		dist = clampf(sqrt(maxf(need * need - dy * dy, 0.0)), 1.4, 6.0)
	var e2 := aim + n * dist
	e2.y = eye_y
	# never nearer than a nose to either dog
	for p in [pa, pb]:
		var o := Vector3(e2.x - p.x, 0, e2.z - p.z)
		if o.length() < DOGS_NOSE:
			e2 += (o.normalized() if o.length() > 0.01 else n) * (DOGS_NOSE - o.length())
	var dir2 := (e2 - aim).normalized()
	var fr2 := _free(aim, -dir2, (e2 - aim).length())
	var pos := aim + dir2 * maxf(fr2, 0.9)
	pos.y = maxf(pos.y, floor_y + DOGS_UP)
	two_shot["aim"] = aim
	two_shot["fit_m"] = snappedf(dist, 0.01)
	return Transform3D(Basis(), pos).looking_at(aim, Vector3.UP)

func end_two() -> void:
	if two_shot.is_empty():
		return
	var was_beat := bool(two_shot.get("beat", false))
	two_shot = {}
	_tb_from = global_transform
	_tb_fov = fov
	_tb_t = 0.0
	_tb_len = BEAT_BACK if was_beat else TWO_BACK
	idle_t = maxf(idle_t, 1.6)
	if was_beat:
		beat_lens["on"] = false

## THE BEAT LENS (brief 136, the CAST lane's show-5 fit, asked in NOTES-cast 13:45). When a person
## performs a beat AT the dog (the old lady's perform("tut_tut") first; any person that offers
## `frame_points()`: the top of her head, both hands, her hips, in the world, this frame) the lens
## leaves the chase place and frames those points AND the dog's head and chest with 12 % to spare:
## from her side swung BEAT_SWING (20 degrees) toward the dog, at the dog's eye height, 1.3 to 2.6 m
## from the middle of them (about 1.9 m at the gasp, closing to 1.35 m as she bends to the dog). It
## eases in over BEAT_IN, BREATHES with the beat (1 - exp(-4 dt)), holds while she performs, and
## glides back behind the dog in BEAT_BACK. Never through a wall (the side with room is picked, then
## pulled in along its line, never nearer than 0.9 m); never in a place's first PLACE_CALM seconds
## (it declines: the chase lens stays); the stick stays hers: a push ends it at once.
## THE CALL: `cam.frame_beat(person, dog, seconds := 0.0)` (0 = for as long as she performs; seconds:
## that long). Or nothing: `frame_two(a, b, s)` called while a or b is performing takes the beat lens
## by itself and holds it s seconds (the stick, the two parting or a wall still end it at once).
## The person may be the cast body itself or a node holding it (`cast_body.body`).
const BEAT_IN := 0.4
const BEAT_BACK := 0.3
const BEAT_SWING := 0.35          # 20 degrees from her side toward the dog's (CAST lane: 0, 20, 34 shot)
const BEAT_SPARE := 1.12          # 12 % to spare round the points
const BEAT_NEAR := 1.3
const BEAT_FAR := 2.6
const BEAT_MAX := 8.0             # never longer than this, whatever happens
const BEAT_STICK := 0.25          # a push of the stick past this ends the beat at once
const BEAT_KEY_SPARE := 1.08      # both heads in, with room for the lens's ease behind a quick move (at the cottage 1.04 let one slip out)
const BEAT_APART := 3.5           # the beat lens lets go when the two are further apart than this (m)
const BEAT_WALL_S := 0.3          # or when a wall stands between her and the dog this long (s)
const BEAT_LIFT := 0.7           # the lens rises this share of the way from the dog's eye to the middle of them
const BEAT_EASE := 6.0            # the beat's own follow rate (1 - exp(-6 dt)): a finger flung up is followed in time
const BEAT_HEAD_MIN_PX := 46.0    # (brief 140) the opening never makes her head smaller than this
const BEAT_FOV_MAX := 80.0        # (brief 140) the beat's lens opens up to this to keep both heads in (pulled in by a wall)
const BEAT_HEAD_PX := 52.0        # her head at least this tall on the screen (the rule asks 45 at 844 x 390)
var beat_vp := Vector2.ZERO       # tests and pictures: the screen to fit for (zero: the viewport's own)
var beat_lens := {}               # for tests and pictures: on, dist_m, side, ended_by
var _tb_len := TWO_BACK
var _tb_fov := 55.0

## The node that offers frame_points() for n: n itself, or the cast body it holds.
func beat_person(n) -> Node3D:
	if n == null or not is_instance_valid(n) or not (n is Node3D):
		return null
	if n.has_method("frame_points"):
		return n
	var cb = n.get("cast_body")
	if cb is Object and is_instance_valid(cb):
		if cb.has_method("frame_points") and cb is Node3D:
			return cb
		var bb = cb.get("body")
		if bb is Node3D and is_instance_valid(bb) and bb.has_method("frame_points"):
			return bb
	return null

func frame_beat(person: Node3D, d: Node3D = null, seconds := 0.0) -> bool:
	if d == null:
		d = dog
	var p := beat_person(person)
	if p == null or d == null or not is_instance_valid(d) or not p.is_inside_tree():
		return false
	if place_t < PLACE_CALM:
		beat_lens = {"on": false, "declined": "place_calm"}
		return false
	var cap := seconds if seconds > 0.0 else BEAT_MAX
	two_shot = {"a": p, "b": d, "t": 0.0, "len": minf(cap, BEAT_MAX), "from": global_transform, "fov0": fov, "side": 0.0,
		"beat": true, "performed": str(p.get("performing")) != "" and seconds <= 0.0, "fit": -1.0}
	beat_lens = {"on": true, "ended_by": ""}
	return true

func beat_on() -> bool:
	return not two_shot.is_empty() and bool(two_shot.get("beat", false))

func _dog_head_at(d: Node3D) -> Vector3:
	var b = d.get("body")
	if b is Node3D:
		var h = b.get("head")
		if h is Node3D and (h as Node3D).is_inside_tree():
			return (h as Node3D).global_position
	var h2 = d.get("head")
	if h2 is Node3D and (h2 as Node3D).is_inside_tree():
		return (h2 as Node3D).global_position
	return d.global_position + Vector3(0, 0.45, 0)

## The beat's place this frame: the points' box, the side with room, the least distance that keeps
## every point in the frame with 12 % to spare, pulled in against a wall along its line.
func _beat_place() -> Transform3D:
	var a: Node3D = two_shot["a"]
	var b: Node3D = two_shot["b"]
	var pts: Array = a.call("frame_points")
	var dhb := _dog_head_at(b)
	pts.append(dhb + Vector3(0, 0.12, 0))
	pts.append(b.global_position + Vector3(0, 0.2, 0))
	pts.append(dhb - Vector3(0, 0.07, 0))         # her chin: kept in with the key points (the head's middle sat on the edge)
	var lo := Vector3(1e9, 1e9, 1e9)
	var hi := -lo
	for q in pts:
		lo = lo.min(q)
		hi = hi.max(q)
	var aim: Vector3 = (lo + hi) * 0.5
	var pa := a.global_position
	var pb := b.global_position
	var dd := Vector3(pb.x - pa.x, 0, pb.z - pa.z)
	var span := dd.length()
	var n0 := Vector3(-dd.z, 0, dd.x).normalized() if span > 0.05 else Vector3(sin(cam_yaw), 0, cos(cam_yaw))
	# at the dog's eye, lifted a little toward the middle of them when she stands tall (on her step): a
	# lens low under a tall person is far from her face (her head 43 px at the cottage step)
	var eye_y := pb.y + 0.55
	eye_y += BEAT_LIFT * maxf(0.0, aim.y - eye_y)
	var tv := tan(deg_to_rad(55.0) * 0.5)
	var vs := beat_vp if beat_vp.x > 0.0 else (get_viewport().get_visible_rect().size if is_inside_tree() else Vector2(844, 390))
	var th := tv * vs.x / maxf(vs.y, 1.0)
	# her head at least BEAT_HEAD_PX tall on this screen: the farthest the lens may stand from it
	var hr = a.get("hr")
	var head_h := 2.0 * (float(hr) if hr != null else 0.12)
	var hc: Vector3 = pts[0] - Vector3(0, head_h * 0.6, 0)
	var head_far := head_h * vs.y / (2.0 * tv * BEAT_HEAD_PX)
	var cx := {"pts": pts, "aim": aim, "dd": dd, "span": span, "n0": n0, "eye_y": eye_y, "tv": tv, "th": th, "hc": hc, "head_far": head_far}
	if float(two_shot["side"]) == 0.0:
		# (brief 140) BEAT LENS BOTH SIDES: each side placed as it would stand (pulled in against its wall), and
		# kept only if both heads are in its frame with 8 % to spare; of two that hold, the freer (the side the
		# lens is on first when equal); if neither holds, the one that comes nearest to holding them
		var first := 1.0 if (global_position - aim).dot(n0) >= 0.0 else -1.0
		var pick := first
		var best := -1e9
		var seen := []
		for sd in [first, -first]:
			var r := _beat_side(cx, sd)
			var sc: float = float(r["fr"]) + (100.0 if bool(r["holds"]) else -10.0 * float(r["over"]))
			seen.append([sd, r["holds"], snappedf(float(r["over"]), 0.01), snappedf(float(r["fr"]), 0.01), snappedf(float(r["dist"]), 0.01),
				(r["xf"] as Transform3D).origin.snapped(Vector3.ONE * 0.01)])
			if sc > best + 0.25:
				best = sc
				pick = sd
		beat_lens["sides"] = seen
		beat_lens["pair"] = [(two_shot["a"] as Node3D).global_position.snapped(Vector3.ONE * 0.01), (two_shot["b"] as Node3D).global_position.snapped(Vector3.ONE * 0.01)]
		two_shot["side"] = pick
	var res := _beat_side(cx, float(two_shot["side"]))
	two_shot["aim"] = aim
	two_shot["keys"] = [pts[0], pts[pts.size() - 3], pts[pts.size() - 1]]
	two_shot["head_h"] = head_h
	beat_lens["dist_m"] = snappedf(float(res["dist"]), 0.01)
	beat_lens["free_m"] = snappedf(float(res["fr"]), 0.01)
	beat_lens["side"] = two_shot["side"]
	beat_lens["holds"] = res["holds"]
	return res["xf"]

## One side of the beat: the least distance that keeps every point in with 12 % to spare, then no further than
## her head's size allows, pulled in against a wall along its line. "holds": her head top and the dog's head
## top and chin are in that frame with BEAT_KEY_SPARE; "over": how far the worst of them is past it (0 = in).
func _beat_side(cx: Dictionary, sd: float) -> Dictionary:
	var pts: Array = cx["pts"]
	var aim: Vector3 = cx["aim"]
	var dd: Vector3 = cx["dd"]
	var span: float = cx["span"]
	var eye_y: float = cx["eye_y"]
	var tv: float = cx["tv"]
	var th: float = cx["th"]
	var hc: Vector3 = cx["hc"]
	var head_far: float = cx["head_far"]
	var n: Vector3 = cx["n0"] * sd
	if span > 0.05:
		n = (n * cos(BEAT_SWING) + dd / span * sin(BEAT_SWING)).normalized()
	# the cap along n: her head stands (hc - aim).n nearer the lens than the aim, and off to the side
	var ho := Vector3(hc.x - aim.x, 0, hc.z - aim.z)
	var h_along := ho.dot(n)
	var h_side2 := maxf(ho.length_squared() - h_along * h_along, 0.0)
	var head_cap := sqrt(maxf(head_far * head_far - pow(hc.y - eye_y, 2.0) - h_side2, 0.25)) + h_along
	# the least distance that keeps every point in with 12 % to spare; then no further than her
	# head's size allows, but never so near that her head top or the dog's head leaves the frame
	# (her raised finger may touch the edge at the gasp before her face shrinks)
	var dist := 2.0
	var need_all := BEAT_NEAR
	var need_key := BEAT_NEAR
	for _i in 3:
		var eye := aim + n * dist
		eye.y = eye_y
		var xf := Transform3D(Basis(), eye).looking_at(aim, Vector3.UP)
		need_all = BEAT_NEAR
		need_key = BEAT_NEAR
		var inv := xf.affine_inverse()
		for qi in pts.size():
			var lp: Vector3 = inv * (pts[qi] as Vector3)
			var d0 := -lp.z - (eye - aim).length()
			var nq := maxf(absf(lp.y) * BEAT_SPARE / tv - d0, absf(lp.x) * BEAT_SPARE / th - d0)
			need_all = maxf(need_all, nq)
			if qi == 0 or qi >= pts.size() - 3 and qi != pts.size() - 2:     # her head top, the dog's head top and chin (its chest may touch the edge)
				need_key = maxf(need_key, maxf(absf(lp.y) * BEAT_KEY_SPARE / tv - d0, absf(lp.x) * BEAT_KEY_SPARE / th - d0))
		var dy := aim.y - eye_y
		var lvl_all := sqrt(maxf(need_all * need_all - dy * dy, 0.0))
		var lvl_key := sqrt(maxf(need_key * need_key - dy * dy, 0.0))
		dist = clampf(maxf(minf(lvl_all, head_cap), lvl_key), BEAT_NEAR, BEAT_FAR)
	var e2 := aim + n * dist
	e2.y = eye_y
	var dir2 := (e2 - aim).normalized()
	var fr2 := _free(aim, -dir2, (e2 - aim).length())
	var pos := aim + dir2 * maxf(fr2, 0.9)
	var out := Transform3D(Basis(), pos).looking_at(aim, Vector3.UP)
	var inv2 := out.affine_inverse()
	var over := 0.0
	for qi in [0, pts.size() - 3, pts.size() - 1]:
		var lp: Vector3 = inv2 * (pts[qi] as Vector3)
		if lp.z > -0.05:
			over = maxf(over, 9.0)
			continue
		over = maxf(over, maxf(absf(lp.y) * BEAT_KEY_SPARE / tv, absf(lp.x) * BEAT_KEY_SPARE / th) / -lp.z - 1.0)
	return {"xf": out, "holds": over <= 0.0, "over": over, "fr": fr2, "dist": dist}

## The least vertical field of view (degrees) that holds every key point in this lens's frame with
## BEAT_KEY_SPARE to spare; 0 when none is in front of it.
func _beat_fov_need(keys: Array) -> float:
	var vs := beat_vp if beat_vp.x > 0.0 else (get_viewport().get_visible_rect().size if is_inside_tree() else Vector2(844, 390))
	var asp := vs.x / maxf(vs.y, 1.0)
	var inv := global_transform.affine_inverse()
	var t_need := 0.0
	for q in keys:
		var lp: Vector3 = inv * (q as Vector3)
		if lp.z > -0.05:
			continue
		t_need = maxf(t_need, maxf(absf(lp.y), absf(lp.x) / asp) * BEAT_KEY_SPARE / -lp.z)
	return rad_to_deg(2.0 * atan(t_need)) if t_need > 0.0 else 0.0

func _beat_stick() -> float:
	var v := dog.move_input.length() if dog != null else 0.0
	v = maxf(v, Input.get_vector("move_left", "move_right", "move_forward", "move_back").length())
	var c := get_tree().get_first_node_in_group("bb_controls") if is_inside_tree() else null
	if c != null and c.get("move_vec") is Vector2:
		v = maxf(v, (c.get("move_vec") as Vector2).length())
	return v

func two_shot_on() -> bool:
	return not two_shot.is_empty()

func _two_place() -> Transform3D:
	var a: Node3D = two_shot["a"]
	var b: Node3D = two_shot["b"]
	var pa := a.global_position
	var pb := b.global_position
	var mid := (pa + pb) * 0.5
	var d := Vector3(pb.x - pa.x, 0, pb.z - pa.z)
	var span := d.length()
	var n := Vector3(-d.z, 0, d.x).normalized() if span > 0.05 else Vector3(sin(cam_yaw), 0, cos(cam_yaw))
	if float(two_shot["side"]) == 0.0:
		two_shot["side"] = 1.0 if (global_position - mid).dot(n) >= 0.0 else -1.0
	n *= float(two_shot["side"])
	var aim := Vector3(mid.x, minf(pa.y, pb.y) + 0.7, mid.z)
	var dist := maxf(2.3, span * 1.4 + 1.1)
	var want := aim + n * dist + Vector3(0, 0.3, 0)
	var dir := (want - aim).normalized()
	var free := _free(aim, -dir, (want - aim).length())
	var pos := aim + dir * maxf(free, 0.9)
	var xf := Transform3D(Basis(), pos)
	return xf.looking_at(aim, Vector3.UP)

func _two_step(dt: float) -> void:
	two_shot["t"] = float(two_shot["t"]) + dt
	var a = two_shot["a"]
	var b = two_shot["b"]
	if float(two_shot["t"]) >= float(two_shot["len"]) or not is_instance_valid(a) or not is_instance_valid(b):
		if beat_on():
			beat_lens["ended_by"] = "time"
		end_two()
		return
	var beat := bool(two_shot.get("beat", false))
	var dogs := bool(two_shot.get("dogs", false))
	if dogs:
		# held to the end of the other dog's answer (the circle, the bow), never past DOGS_MAX
		var other = b if a == dog else a
		var t := float(two_shot["t"])
		if dog_hello_busy(other) and t > float(two_shot["len"]) - 0.1 and t < DOGS_MAX:
			two_shot["len"] = minf(t + 0.25, DOGS_MAX)
			two_shot["held"] = true
	if beat:
		# the stick stays hers: a push ends the beat at once
		if _beat_stick() > BEAT_STICK:
			beat_lens["ended_by"] = "stick"
			end_two()
			return
		# held for the beat: it ends when she stops performing (asked with seconds, as frame_two is: those
		# seconds, even if the caller's own logic moves her on to another act sooner; STORY's evening does)
		if bool(two_shot["performed"]) and str(a.get("performing")) == "" and float(two_shot["t"]) > 0.2:
			beat_lens["ended_by"] = "beat"
			end_two()
			return
		# and when the two are no longer together: further apart than BEAT_APART, or a wall between their
		# heads for BEAT_WALL_S (she went out of the window, the story moved her): the chase lens again
		var pa3: Vector3 = (a as Node3D).global_position
		var pb3: Vector3 = (b as Node3D).global_position
		if Vector2(pa3.x - pb3.x, pa3.z - pb3.z).length() > BEAT_APART:
			beat_lens["ended_by"] = "apart"
			end_two()
			return
		var hq := PhysicsRayQueryParameters3D.create(pa3 + Vector3(0, 1.2, 0), _dog_head_at(b), Mk.L_WORLD)
		if not two_shot.has("ex"):
			# her own body (and whatever holds it) is not a wall between them
			var ex: Array[RID] = [dog.get_rid()]
			var holder: Node = a
			for _k in 3:
				if holder == null:
					break
				if holder is CollisionObject3D:
					ex.append((holder as CollisionObject3D).get_rid())
				for co in holder.find_children("*", "CollisionObject3D", true, false):
					ex.append((co as CollisionObject3D).get_rid())
				holder = holder.get_parent()
				if holder == get_tree().current_scene:
					break
			two_shot["ex"] = ex
		hq.exclude = two_shot["ex"]
		var wall_now := not get_world_3d().direct_space_state.intersect_ray(hq).is_empty()
		two_shot["wall_t"] = (float(two_shot.get("wall_t", 0.0)) + dt) if wall_now else 0.0
		if float(two_shot["wall_t"]) > BEAT_WALL_S:
			beat_lens["ended_by"] = "wall"
			end_two()
			return
	var want := _beat_place() if beat else (_dogs_place() if dogs else _two_place())
	var k := smoothstep(0.0, 1.0, float(two_shot["t"]) / (BEAT_IN if beat else TWO_IN))
	var from: Transform3D = two_shot["from"]
	if k < 1.0:
		global_transform = Transform3D(from.basis.slerp(want.basis, k), from.origin.lerp(want.origin, k))
		fov = lerpf(float(two_shot["fov0"]), 55.0, k)
	else:
		var ke := 1.0 - exp(-dt * (BEAT_EASE if beat else 4.0))
		global_transform = Transform3D(global_transform.basis.slerp(want.basis, ke).orthonormalized(), global_transform.origin.lerp(want.origin, ke))
		fov = 55.0
	# (brief 136) on the WAY there too the lens never passes through anything: a straight glide from the chase
	# place to the side cut through a stack of pots at the cottage; pulled in along the line to the aim
	if (beat or dogs) and two_shot.get("aim") is Vector3:
		var am: Vector3 = two_shot["aim"]
		var dv := global_position - am
		var L := dv.length()
		if L > 0.05:
			var fr := _free(am, -dv / L, L)
			if fr < L - 0.005:
				global_position = am + dv / L * maxf(fr, 0.05)
	# (brief 140) BEAT LENS BOTH SIDES: from where the lens now stands, her head top and the dog's head top and
	# chin in the frame with 8 % to spare: the lens opens as wide as that needs (never past BEAT_FOV_MAX), at
	# once, and narrows back slowly
	if beat and two_shot.get("keys") is Array:
		var need := _beat_fov_need(two_shot["keys"])
		# never so wide that her head drops under BEAT_HEAD_MIN_PX (the beat_lens rule asks 45)
		var hh: float = float(two_shot.get("head_h", 0.0))
		if hh > 0.0:
			var vs2 := beat_vp if beat_vp.x > 0.0 else (get_viewport().get_visible_rect().size if is_inside_tree() else Vector2(844, 390))
			var dh := maxf(global_position.distance_to((two_shot["keys"] as Array)[0]), 0.1)
			need = minf(need, maxf(rad_to_deg(2.0 * atan(hh * vs2.y / (2.0 * BEAT_HEAD_MIN_PX * dh))), 55.0))
		var hold_f := float(two_shot.get("fov_hold", 0.0))
		hold_f = need if need > hold_f else lerpf(hold_f, need, 1.0 - exp(-dt * 1.5))
		two_shot["fov_hold"] = hold_f
		# weighted by the glide in (k): on the way there the lens is still turning to them, so no pop of zoom
		fov = clampf(maxf(fov, lerpf(fov, hold_f, k)), 1.0, BEAT_FOV_MAX)
		beat_lens["fov"] = snappedf(fov, 0.1)
		if k >= 1.0:
			beat_lens["fov_max"] = maxf(float(beat_lens.get("fov_max", 0.0)), snappedf(fov, 0.1))
	# the follow keeps its own place up to date behind her meanwhile (pivot, yaw)
	pivot = dog.global_position + Vector3(0, pivot_h, 0)
	cam_yaw = dog.heading

## Things between the lens and her FADE (step 10), they do not pop: a node in the
## group "cam_fade" (a lamp post, a branch, a sign; any lane may add its own) is
## not a wall to the lens (its collider is left out of the lens's sphere cast) and
## is asked to fade while it stands between: `cam_fade(alpha)` if it has the
## method, else its GeometryInstance3D.transparency. Walls stay walls: the lens
## closes and rises in front of them (TIGHT).
const FADE_TO := 0.75             # transparency while between (0 = solid, 1 = gone)
var _fading := {}                 # node -> current transparency
var _fade_ex: Array[RID] = []
func _fade_tick(dt: float) -> void:
	_fade_ex.clear()
	if not is_inside_tree():
		return
	var nodes := get_tree().get_nodes_in_group("cam_fade")
	var from := global_position
	var to := dog.global_position + Vector3(0, 0.35, 0)
	for nd in nodes:
		if not (nd is Node3D) or not is_instance_valid(nd):
			continue
		var co: Node = nd if nd is CollisionObject3D else nd.get_parent()
		if co is CollisionObject3D:
			_fade_ex.append((co as CollisionObject3D).get_rid())
		var between := false
		if nd is VisualInstance3D:
			var bb: AABB = (nd as VisualInstance3D).get_aabb()
			bb = (nd as Node3D).global_transform * bb
			between = bb.grow(0.05).intersects_segment(from, to) != null    # (brief 140) a point or null, never a bool: assigning it threw and the lens step stopped
		elif nd is Node3D:
			between = Geometry3D.get_closest_point_to_segment((nd as Node3D).global_position, from, to).distance_to((nd as Node3D).global_position) < 0.4
		var cur: float = _fading.get(nd, 0.0)
		var want := FADE_TO if between else 0.0
		var nv := move_toward(cur, want, dt * 4.0)
		if nv != cur or between:
			_fading[nd] = nv
			if nd.has_method("cam_fade"):
				nd.cam_fade(1.0 - nv)
			elif nd is GeometryInstance3D:
				(nd as GeometryInstance3D).transparency = nv
		if nv == 0.0 and _fading.has(nd) and not between:
			_fading.erase(nd)

## The look-ahead (step 10): the aim leans a little ahead of where she is heading
## (eased): 0.35 m at a walk, 0.6 at a trot, 0.9 at a run; 0 standing.
var ahead := Vector3.ZERO
func _ahead_tick(dt: float) -> void:
	var v := Vector3(dog.velocity.x, 0, dog.velocity.z)
	var sp := v.length()
	var want := Vector3.ZERO
	if sp > 0.3:
		want = v / sp * clampf(0.2 + sp * 0.11, 0.0, 0.9)
	ahead = ahead.lerp(want, 1.0 - exp(-dt * 2.5))

## The held picture (step 10, the steal's hit-stop): the lens does not move for
## `seconds` (the game clock and the sound run on).
var hold_t := 0.0
func hold(seconds: float) -> void:
	hold_t = maxf(hold_t, seconds)

## Brief 127, the steal: after the held picture the lens pushes in on her (PUSH_IN
## of its distance, in PUSH_T_IN s) and eases back out over PUSH_T_OUT s. It moves
## only nearer her along the free line, so it can never meet a wall.
const PUSH_IN := 0.32
const PUSH_T_IN := 0.16
const PUSH_T_OUT := 0.9
var push_t := -1.0
func push_in() -> void:
	push_t = 0.0
func push_k() -> float:
	if push_t < 0.0:
		return 0.0
	if push_t < PUSH_T_IN:
		return PUSH_IN * smoothstep(0.0, 1.0, push_t / PUSH_T_IN)
	return PUSH_IN * (1.0 - smoothstep(0.0, 1.0, (push_t - PUSH_T_IN) / PUSH_T_OUT))

func _physics_process(dt: float) -> void:
	if dog != null and dog.prof_on:
		var t0 := Time.get_ticks_usec()
		_cam_step(dt)
		dog._prof("camera", t0)
	else:
		_cam_step(dt)

func _cam_step(dt: float) -> void:
	if dog == null:
		return
	if not dog.said_hello.is_connected(_on_said_hello):
		dog.said_hello.connect(_on_said_hello)
	if hold_t > 0.0:
		hold_t -= dt
		return
	if push_t >= 0.0:
		push_t += dt
		if push_t > PUSH_T_IN + PUSH_T_OUT:
			push_t = -1.0
	if not two_shot.is_empty():
		_two_step(dt)
		if not two_shot.is_empty():
			return
	_fade_tick(dt)
	_ahead_tick(dt)
	idle_t += dt
	var new_mode := "explore"
	if dog.in_cover():
		new_mode = "table"
	elif dog.carrying and dog.carrying.heavy:
		new_mode = "heavy"
	elif dog.ground_speed > 4.6:
		new_mode = "sprint"
	mode = new_mode
	var m: Dictionary = MODES[mode]
	if legacy and mode == "sprint":
		m = OLD_SPRINT
	if opening and dog.ground_speed > 0.6:
		opening = false
	if shot is Dictionary:
		_place_shot(shot)
		return
	place_t += dt
	ret_t += dt
	var still: float = dog.still_time() if dog.has_method("still_time") else 0.0
	var ta := touch_age()
	# something tall here, she stands still at its foot: the lens takes it in
	var th := tall_here() if not legacy else []
	var want_tall := not th.is_empty() and still >= TALL_AFTER and idle_t > 1.0 and not dog.in_cover() and not opening
	tall_w = move_toward(tall_w, 1.0 if want_tall else 0.0, dt * (0.5 if want_tall else 2.5))
	if want_tall:
		var foot: Vector3 = th[0]
		var hd := Vector2(foot.x - global_position.x, foot.z - global_position.z).length()
		tall_tilt = clampf(atan2(float(th[1]) - global_position.y, maxf(hd, 0.5)) + 0.08, 0.0, TILT_MAX)
	var want_front := front_drift and not opening and place_t >= PLACE_CALM and still >= FRONT_AFTER and idle_t >= FRONT_AFTER \
		and ta >= FRONT_AFTER and not dog.in_cover() and not legacy and not goal_wait() and not want_tall
	if legacy:
		want_front = not opening and still >= 5.0 and idle_t >= 5.0 and not dog.in_cover()
	# the portrait broken: the stick moves (or a touch off the camera): back behind
	# her heading at once. The logical yaw (what the stick steers by) is there now;
	# the picture orbits there over RET_TIME.
	var stick_on: bool = dog.move_input.length() > 0.1
	if front_w > 0.05 and not want_front and not legacy and (stick_on or (ta < 0.1 and idle_t > 0.2)):
		ret_off = wrapf(cam_yaw + _ret_yaw() - dog.heading, -PI, PI)
		ret_t = 0.0
		cam_yaw = dog.heading
		front_w = 0.0
		verb_back = 0.0
		idle_t = maxf(idle_t, 1.6)      # the follow keeps her from behind as she runs off
	front_w = move_toward(front_w, 1.0 if want_front else 0.0, dt * (0.4 if want_front else 2.0))
	dog.look_hint = global_position if front_w > 0.35 else null
	var k := 1.0 - exp(-dt * 2.5)
	if opening:
		k = 0.0
	# upright: a little further back and looking further down, so the floor
	# (where the dog is) fills the tall screen instead of the ceiling
	boom = lerpf(boom, lerpf(m["boom"] + (0.3 if portrait else 0.0), 1.35, front_w), k)
	pivot_h = lerpf(pivot_h, lerpf(m["pivot"], 0.45, front_w), k)
	pitch = lerpf(pitch, lerpf(m["pitch"] - (9.0 if portrait and mode != "table" else 0.0), -3.0, front_w), k)
	fov_t = lerpf(fov_t, m["fov"], k)
	hz = m["hz"]
	# auto-follow: swing round behind the dog as it moves; faster when idle long
	var behind := dog.heading
	var follow := 0.0
	var off := wrapf(behind - cam_yaw, -PI, PI)
	if idle_t > 1.5:
		follow = 0.35 + 0.45 * dog.ground_speed
		if idle_t > 2.5 and dog.ground_speed > 0.3:
			follow += 0.8
		# Swing in behind only while the dog runs roughly away from the lens.
		# Running sideways or toward the camera, it holds still: otherwise a thumb
		# held to one side would chase a turning camera round in circles.
		var al := maxf(0.0, cos(off))
		follow *= 0.1 + 0.9 * al * al
	if mode == "table":
		follow = maxf(follow, 2.5)
	# brief 79: a move that reads from the side (give, tug, hello) swings the lens round
	# to her side (the side it is already on), unless the player holds the camera
	var verb := 0.0
	if not legacy:
		verb = maxf(float(dog.get("give_w") if dog.get("give_w") != null else 0.0), float(dog.get("tug_w") if dog.get("tug_w") != null else 0.0))
		# 5 Dec: a hello too (she turns to them; from her side both are in the frame)
		verb = maxf(verb, maxf(float(dog.get("hello_w") if dog.get("hello_w") != null else 0.0), float(dog.get("bow_w") if dog.get("bow_w") != null else 0.0)))
		# step 10 (7b): a biscuit held up to her (take), a treat from a hand: her own
		# body must not hide the person: to her side too
		verb = maxf(verb, maxf(float(dog.get("take_w") if dog.get("take_w") != null else 0.0), float(dog.get("treat_w") if dog.get("treat_w") != null else 0.0)))
	if verb > 0.5 and idle_t > 1.0 and not want_front:
		var cur := wrapf(cam_yaw - dog.heading, -PI, PI)
		var sgn := 1.0 if cur >= 0.0 else -1.0
		off = wrapf(dog.heading + sgn * VERB_SIDE - cam_yaw, -PI, PI)
		follow = 1.6
		verb_back = VERB_BACK
	elif verb_back > 0.0 and not legacy:
		# 5 Dec: the move is over: the two-shot holds a beat (VERB_HOLD), then the
		# lens goes back behind her (she rests seen from behind), unless the player
		# holds the camera
		verb_back = maxf(0.0, verb_back - dt)
		if idle_t > 1.0 and not want_front:
			if verb_back > VERB_BACK - VERB_HOLD:
				var cur2 := wrapf(cam_yaw - dog.heading, -PI, PI)
				off = wrapf(dog.heading + (1.0 if cur2 >= 0.0 else -1.0) * VERB_SIDE - cam_yaw, -PI, PI)
				follow = 1.6
			else:
				off = wrapf(behind - cam_yaw, -PI, PI)
				follow = maxf(follow, 2.6)
	if front_w > 0.0 and want_front:
		# drift round to the front, slowly, for the portrait (not chasing the tail chase)
		if dog.mood.chase_t <= 0.0 and dog.mood.fall_t <= 0.0:
			front_yaw = dog.heading + PI
		off = wrapf(front_yaw - cam_yaw, -PI, PI)
		follow = 0.7
	if want_tall and tall_w > 0.0:
		# turn to look past her toward the tall thing (the lens on her far side from it)
		var tf: Vector3 = th[0]
		var dd := Vector2(tf.x - dog.global_position.x, tf.z - dog.global_position.z)
		if dd.length() > 0.3:
			off = wrapf(atan2(-dd.x, -dd.y) - cam_yaw, -PI, PI)
			follow = 0.9
	cam_yaw = wrapf(cam_yaw + off * (1.0 - exp(-dt * follow)), -PI, PI)
	# the look up stays while she stands (the player is looking); it eases back
	# level when she runs. A downward tilt recentres after 2.5 s as before.
	if user_pitch > 0.0 and dog.ground_speed > 1.0:
		user_pitch = move_toward(user_pitch, 0.0, dt * LEVEL_RATE)
	elif idle_t > 2.5 and (user_pitch < 0.0 or dog.ground_speed > 0.3):
		user_pitch = move_toward(user_pitch, 0.0, dt * 0.4)
	# standing on something: how far the ground round her drops away
	perch_h = _perch_height()
	var pw := clampf((perch_h - PERCH_MIN) / (PERCH_FULL - PERCH_MIN), 0.0, 1.0)
	if legacy:
		pw = 0.0
	perch = move_toward(perch, pw, dt * (1.6 if pw > perch else 0.8))
	var target := dog.global_position + Vector3(0, pivot_h, 0) + dog.forward() * PERCH_AHEAD * perch
	# brief 127: in a jump of her own the lens keeps nearly the height she left
	# from (a third of her rise), so the jump reads as a jump on screen and the
	# ground stays in the frame; below where she left it follows her down at once
	if not legacy and dog.get("hang") == true:
		var by: float = float(dog.get("jump_base_y"))
		var dy: float = dog.global_position.y
		if dy > by:
			target.y = by + (dy - by) * JUMP_FOLLOW + pivot_h
	# 5 Dec, the hello: a two-shot. While she greets someone the lens stays where
	# it is and only its AIM leans toward them (up to 0.9 m, 45 % of the way), so
	# from her side both are in the frame (see _place).
	var ha = dog.get("hello_at")
	var hw := maxf(float(dog.get("hello_w") if dog.get("hello_w") != null else 0.0), float(dog.get("bow_w") if dog.get("bow_w") != null else 0.0))
	# step 10 (7b): the take and the treat lean the aim toward the hand too
	var tk := maxf(float(dog.get("take_w") if dog.get("take_w") != null else 0.0), float(dog.get("treat_w") if dog.get("treat_w") != null else 0.0))
	if tk > hw:
		hw = tk
		var tat = dog.get("take_at")
		ha = tat if tat is Vector3 else dog.get("treat_at")
	two_w = move_toward(two_w, 1.0 if (hw > 0.3 and ha is Vector3 and not legacy) else 0.0, dt * 1.5)
	if ha is Vector3:
		two_lean = Vector3((ha as Vector3).x - dog.global_position.x, 0, (ha as Vector3).z - dog.global_position.z)
		two_lean = two_lean.limit_length(2.0) * 0.45
	var ks := 1.0 - exp(-dt * TAU * hz * 0.5)
	pivot = pivot.lerp(target, ks)
	_place(dt)

var two_w := 0.0
var two_lean := Vector3.ZERO
var dodge := 0.0                  # step 10: the eased swing round her out of a corner (radians)
var _dodge_cut := false

func _look_dir(p: float) -> Vector3:
	return Vector3(-sin(cam_yaw) * cos(p), sin(p), -cos(cam_yaw) * cos(p))

## How far the lens can go back from pv along -look before it meets the world.
func _free(pv: Vector3, look: Vector3, b: float) -> float:
	var q := PhysicsShapeQueryParameters3D.new()
	q.shape = probe
	q.transform = Transform3D(Basis(), pv)
	q.motion = -look * b
	q.collision_mask = Mk.L_WORLD
	var ex: Array[RID] = [dog.get_rid()]
	ex.append_array(_fade_ex)
	q.exclude = ex
	var r := get_world_3d().direct_space_state.cast_motion(q)
	return b * (r[0] if r.size() > 0 else 1.0)

## How high she stands above the ground round her (0 on the ground): the largest
## drop under four points 0.7 m out (behind, either side, in front).
func _perch_height() -> float:
	if not dog.is_on_floor():
		return perch_h
	var ss := get_world_3d().direct_space_state
	var f := dog.forward()
	var rt := Vector3(-f.z, 0, f.x)
	var best := 0.0
	for o in [-f, rt, -rt, f]:
		var a: Vector3 = dog.global_position + o * 0.7 + Vector3(0, 0.12, 0)
		# step 10: a probe point INSIDE a wall (she hugs it) finds no ground under it:
		# that is a wall, not a drop (it put the lens up over the lane's wall top)
		var pq := PhysicsPointQueryParameters3D.new()
		pq.position = a
		pq.collision_mask = Mk.L_WORLD
		if not ss.intersect_point(pq, 1).is_empty():
			continue
		var q := PhysicsRayQueryParameters3D.create(a, a + Vector3(0, -2.5, 0), Mk.L_WORLD, [dog.get_rid()])
		var hit := ss.intersect_ray(q)
		var drop := 2.5 if hit.is_empty() else dog.global_position.y - float((hit["position"] as Vector3).y)
		best = maxf(best, drop)
	return best

func _place(dt: float) -> void:
	# what the view asks (the player's tilt, a tall thing): up to TILT_MAX for the aim;
	# the lens itself stands where a pitch of at most POS_PITCH_MAX puts it
	var p_want := deg_to_rad(pitch) + user_pitch + PERCH_PITCH * perch
	p_want = lerpf(p_want, maxf(p_want, tall_tilt), tall_w)
	var p := minf(p_want, POS_PITCH_MAX)
	# standing on something the lens also steps over her right shoulder, so her
	# own head does not hide what is in front of her
	var yaw_keep := cam_yaw
	cam_yaw = cam_yaw + PERCH_SIDE * perch + _ret_yaw()
	# the tight place: the first of TIGHT whose lens can stand at least her length
	# back (the normal place first); none can: the one that goes furthest back. A
	# lower choice (back down to normal) must hold 0.4 s first, so it never flickers.
	var need := minf(boom, DOG_LEN)
	var pick := -1
	var best_i := 0
	var best_d := -1.0
	var flat := Vector3(-sin(cam_yaw), 0, -cos(cam_yaw))
	var shoulder_off := 0.0
	for i in (TRY_ORDER.slice(0, 1) if legacy else TRY_ORDER):
		var pp := clampf(p + float(TIGHT[i][0]), -1.4, 0.7)
		var bk := float(TIGHT[i][2])
		var d := 0.0
		if i == SHOULDER_I:
			# never while she stands on something (the perch already takes the lens over her shoulder)
			if perch > 0.05:
				continue
			# low behind her shoulder: try the side the lens is already on first
			var sides := [SHOULDER_YAW, -SHOULDER_YAW] if dodge >= 0.0 else [-SHOULDER_YAW, SHOULDER_YAW]
			for off in sides:
				var yy: float = cam_yaw + off
				var lk := Vector3(-sin(yy) * cos(pp), sin(pp), -cos(yy) * cos(pp))
				var ds := _free(pivot + Vector3(0, float(TIGHT[i][1]), 0), lk, boom)
				if ds >= minf(boom, SHOULDER_NEED) - 0.02:
					shoulder_off = off
					break
			if shoulder_off != 0.0:
				pick = i
				break
			continue
		if bk > 0.0:
			# first a step straight back at her middle's height, then the rise
			var d1 := _free(pivot, flat, bk)
			if d1 < bk - 0.01:
				continue
			d = bk + _free(pivot - flat * bk + Vector3(0, float(TIGHT[i][1]), 0), _look_dir(pp), boom)
		else:
			d = _free(pivot + Vector3(0, float(TIGHT[i][1]), 0), _look_dir(pp), boom)
		if d >= maxf(need, boom * 0.75) - 0.02:
			pick = i
			break
		if d > best_d + 0.05:
			best_d = d
			best_i = i
	# step 10: nothing fits behind or over her (a corner under a counter): DODGE round
	# her to the open side, the smallest swing that stands her length back
	# (the shoulder's swing only once the lens may go there: from a rise back down to the shoulder the
	# lens holds the rise 0.4 s first, and a swing meanwhile would cast the rise sideways, into a wall)
	var dodge_to := shoulder_off if (tight_i == 0 or tight_i == SHOULDER_I) else 0.0
	if pick < 0 and not legacy:
		for off in [0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4]:
			var yy: float = cam_yaw + off
			var pp2 := clampf(p + float(TIGHT[1][0]), -1.4, 0.7)
			var lk := Vector3(-sin(yy) * cos(pp2), sin(pp2), -cos(yy) * cos(pp2))
			if _free(pivot, lk, boom) >= maxf(need, boom * 0.75) - 0.02:
				dodge_to = off
				pick = 1
				break
	dodge = move_toward(dodge, dodge_to, get_physics_process_delta_time() * (12.0 if absf(dodge_to) > absf(dodge) else 3.0))
	if SHOULDER_ON and dodge_to == 0.0 and dodge != 0.0 and pick != SHOULDER_I and not legacy:
		# brief 127: leaving the shoulder (or a dodge) for another place: the swing eases home only while
		# the place it eases through stands her length back; short, it cuts home at once
		var yh: float = cam_yaw + dodge
		var pp3 := clampf(p + float(TIGHT[maxi(pick, 0)][0]), -1.4, 0.7)
		if tight_i == SHOULDER_I or _free(pivot, Vector3(-sin(yh) * cos(pp3), sin(pp3), -cos(yh) * cos(pp3)), boom) < maxf(need, boom * 0.75) - 0.02:
			dodge = 0.0
			_dodge_cut = true
	if dodge_to != 0.0 and dodge != dodge_to:
		# the place it is easing through is already short: cut (a quick swing beats a lens in her ear)
		var yc: float = cam_yaw + dodge
		var pc := clampf(p + rise, -1.4, 0.7)
		if _free(pivot, Vector3(-sin(yc) * cos(pc), sin(pc), -cos(yc) * cos(pc)), boom) < 0.85:
			dodge = dodge_to
			_dodge_cut = true
	if absf(dodge) > 0.001:
		cam_yaw += dodge
		flat = Vector3(-sin(cam_yaw), 0, -cos(cam_yaw))
	if pick < 0:
		pick = best_i
	if pick == tight_i or (TRY_ORDER.find(pick) > TRY_ORDER.find(tight_i) and tight_i != LOW_I) or pick == LOW_I:
		tight_hold = 0.0
		tight_i = pick
	else:
		tight_hold += dt
		if tight_hold >= 0.4:
			tight_i = pick
			tight_hold = 0.0
	# the shoulder place IS its swing: taken (or held) without it, cut to it now
	if SHOULDER_ON and tight_i == SHOULDER_I and shoulder_off != 0.0 and absf(dodge - shoulder_off) > 0.01:
		cam_yaw += shoulder_off - dodge
		dodge = shoulder_off
		flat = Vector3(-sin(cam_yaw), 0, -cos(cam_yaw))
		_dodge_cut = true
	# ease to the chosen place; if the eased place itself is blocked short of her
	# length, swing there fast (a quick swing beats a lens inside a wall)
	var sp := 1.0
	if _dodge_cut:
		sp = 30.0                 # the dodge cut: the lens's distance jumps out with it
		_dodge_cut = false
	var pe := clampf(p + rise, -1.4, 0.7)
	if _free(pivot + Vector3(0, low, 0) - flat * back, _look_dir(pe), boom) < maxf(need, boom * 0.75) - 0.05 and tight_i != 0:
		sp = 30.0
	rise = move_toward(rise, float(TIGHT[tight_i][0]), dt * 1.8 * sp)
	low = move_toward(low, float(TIGHT[tight_i][1]), dt * 0.9 * sp)
	back = move_toward(back, float(TIGHT[tight_i][2]), dt * 1.2 * sp)
	var p_base := p
	p = clampf(p_base + rise, -1.4, 0.7)
	var look := _look_dir(p)
	var pv := pivot + Vector3(0, low, 0)
	if back > 0.0:
		pv -= flat * back * _free(pivot, flat, back) / back
	# sphere cast from the pivot to where the camera wants to be
	var free_d := _free(pv, look, boom)
	if free_d < MIN_BOOM - 0.01 and not legacy:
		# step 10 (never in a wall): the eased place is blocked closer than the lens may
		# come: cut to the chosen tight place now, do not ease into it
		rise = float(TIGHT[tight_i][0])
		low = float(TIGHT[tight_i][1])
		back = float(TIGHT[tight_i][2])
		p = clampf(p_base + rise, -1.4, 0.7)
		look = _look_dir(p)
		pv = pivot + Vector3(0, low, 0)
		if back > 0.0:
			pv -= flat * back * _free(pivot, flat, back) / back
		free_d = _free(pv, look, boom)
		sp = 30.0
	# the old floor (MIN_BOOM) pushed the lens INTO a wall closer than that: never
	# now; a lens a little nearer her beats a lens inside a wall
	free_d = maxf(free_d, MIN_BOOM) if legacy else maxf(free_d, 0.3)
	if sp > 1.0:
		cur_boom = free_d                       # a cut to the new place: no ease out from a pulled-in boom
	elif free_d < cur_boom:
		cur_boom = free_d                       # pull in at once
	else:
		cur_boom = minf(free_d, cur_boom + boom / 0.5 * dt)   # ease out over 0.5 s
	global_position = pv - look * cur_boom * (1.0 - push_k())
	# a rise that starts behind her still aims at her, not at the point behind her
	aim_pitch = p
	var ap := clampf(p_want + rise, -1.4, TILT_MAX)   # the same rise as the lens (a tight place looks down over her)
	if ap > p + 0.005 and not legacy:
		# looking up past her: only the aim tilts
		aim_pitch = ap
		look_at(global_position + _look_dir(ap) * (cur_boom + 2.0) + two_lean * two_w + ahead * (1.0 - two_w), Vector3.UP)
	else:
		look_at((pivot + look * 2.0 if back > 0.0 else pv + look * 2.0) + two_lean * two_w + ahead * (1.0 - two_w), Vector3.UP)
	var f := fov_t
	if portrait:
		keep_aspect = Camera3D.KEEP_WIDTH
		f = f + 8.0
	else:
		keep_aspect = Camera3D.KEEP_HEIGHT
	fov = f
	if hb_t < hb_len:
		hb_t += dt
		var kb := smoothstep(0.0, 1.0, hb_t / hb_len)
		global_position = hb_from.origin.lerp(global_position, kb)
		look_at(pivot, Vector3.UP)
		fov = lerpf(hb_fov, f, kb)
	cam_yaw = yaw_keep
	if _tb_t < _tb_len:
		# the hand back from a two-shot: place and turn glide together, no jerk
		_tb_t += dt
		var kt := smoothstep(0.0, 1.0, _tb_t / _tb_len)
		var cur := global_transform
		global_transform = Transform3D(_tb_from.basis.slerp(cur.basis, kt).orthonormalized(), _tb_from.origin.lerp(cur.origin, kt))
		fov = lerpf(_tb_fov, fov, kt)
	# Tablecloth Cam: a table top within 1.2 m of the lens dithers to 20%
	var tm = _table_mat()
	if tm:
		var near_top := global_position.y < 0.95 and _near_table(1.2)
		var a: float = tm.albedo_color.a
		var want_a := 0.2 if near_top else 1.0
		var na := move_toward(a, want_a, dt * 3.0)
		if na != a:
			var c: Color = tm.albedo_color
			c.a = na
			tm.albedo_color = c

## The room's table, if it has one: [centre, size] from its constants, else [].
var _table = null
func _table_info() -> Array:
	if _table == null:
		_table = []
		var sc = room.get_script() if room else null
		if sc:
			var cm: Dictionary = sc.get_script_constant_map()
			if cm.has("TABLE_CENTER") and cm.has("TABLE_SIZE"):
				_table = [cm["TABLE_CENTER"], cm["TABLE_SIZE"]]
	return _table

func _table_mat() -> StandardMaterial3D:
	if room == null or _table_info().is_empty():
		return null
	var m = room.get("table_top_mat")
	return m as StandardMaterial3D if m is StandardMaterial3D else null

func _place_shot(sh: Dictionary) -> void:
	var yaw: float = dog.heading + float(sh.get("yaw_off", 0.0))
	var b: float = sh.get("boom", 1.2)
	var h: float = sh.get("h", 0.5)
	var target: Vector3 = dog.global_position + Vector3(0, float(sh.get("look_h", 0.42)), 0)
	global_position = dog.global_position + Vector3(-sin(yaw) * -b, h, -cos(yaw) * -b)
	look_at(target, Vector3.UP)
	keep_aspect = Camera3D.KEEP_HEIGHT
	fov = sh.get("fov", 50.0)
	cam_yaw = yaw
	if sh.get("look_at_lens", false):
		dog.look_hint = global_position

func _near_table(m: float) -> bool:
	var ti := _table_info()
	if ti.is_empty():
		return false
	var tc: Vector3 = ti[0]
	var ts: Vector3 = ti[1]
	var dx := maxf(absf(global_position.x - tc.x) - ts.x * 0.5, 0.0)
	var dz := maxf(absf(global_position.z - tc.z) - ts.z * 0.5, 0.0)
	return sqrt(dx * dx + dz * dz) < m

## Can the player see the dog? On screen and not hidden behind a wall.
func dog_visible() -> Dictionary:
	var vp := get_viewport().get_visible_rect().size
	var pts := [dog.global_position + Vector3(0, 0.4, 0), dog.mouth_pos()]
	var on := 0
	var clear := 0
	for p in pts:
		if is_position_behind(p):
			continue
		var s := unproject_position(p)
		if s.x >= 0 and s.y >= 0 and s.x <= vp.x and s.y <= vp.y:
			on += 1
		var q := PhysicsRayQueryParameters3D.create(global_position, p, Mk.L_WORLD | Mk.L_CAM_SKIP, [dog.get_rid()])
		if get_world_3d().direct_space_state.intersect_ray(q).is_empty():
			clear += 1
	var c := unproject_position(dog.global_position + Vector3(0, 0.35, 0))
	return {"on_screen": on, "clear": clear, "screen": [snappedf(c.x / vp.x, 0.01), snappedf(c.y / vp.y, 0.01)]}

func snapshot() -> Dictionary:
	var d := dog_visible()
	d["mode"] = mode
	d["boom"] = snappedf(cur_boom, 0.01)
	d["pos"] = Item._v(global_position)
	d["yaw"] = snappedf(cam_yaw, 0.001)
	d["fov"] = snappedf(fov, 0.1)
	var tm := _table_mat()
	d["table_alpha"] = snappedf(tm.albedo_color.a, 0.01) if tm else 1.0
	d["front"] = snappedf(front_w, 0.01)
	d["place_t"] = snappedf(place_t, 0.1)
	d["aim_pitch_deg"] = snappedf(rad_to_deg(aim_pitch), 0.1)
	d["tall"] = snappedf(tall_w, 0.01)
	d["goal_wait"] = goal_wait()
	d["drift"] = front_drift
	d["tight"] = tight_i
	d["handback"] = snappedf(handback(), 0.01)
	d["rise"] = snappedf(rise, 0.01)
	d["perch"] = snappedf(perch, 0.01)
	d["perch_h"] = snappedf(perch_h, 0.01)
	d["opening"] = opening
	return d
