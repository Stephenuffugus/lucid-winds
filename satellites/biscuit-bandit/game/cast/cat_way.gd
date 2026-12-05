class_name CastCatWay
## THE CAT NEVER STUCK (CAST lane, step 10, brief 116 item 4). The STORY lane's cat walks
## straight at where it wants to be and gives up after 4 s against anything in the way (its
## own front-garden wall, 0.6 m, included): in a follow round a corner it stood at a wall
## and went home. This is the way round, for the corner as HOME lays it (the corner's own
## numbers, x east, z south): six open places and the openings between them (her gate, the
## passage's mouth, the passage into her back garden, the hole in the cat's wall, the dog's
## gate, the dog's side path). One call a frame, nothing else changes:
##
##   _walk_to(CastCatWay.next(p, target), speed, dt)     # instead of _walk_to(target, ...)
##
## `next(from, to)` is the point to walk at now: the target itself when the way is straight,
## else the nearest opening on the way, approached square-on (so a doorway's posts never
## catch it). `down_from_wall(toward)` is the side of the wall to hop down to. Rule
## `cat_never_stuck` walks a cat 100 times from different starts (the wall top, the lawn,
## the street, the back garden, the dog's yard, behind the hole) to her step and to a
## following dog, against the corner's solid walls, and it always arrives.

## The open places (x, z, w, d).
const REGIONS := {
	"lawn": Rect2(-7.6, -4.0, 12.1, 6.6),        # her front garden (the step and the path in it)
	"passage": Rect2(2.0, -12.0, 2.5, 8.0),      # the side passage, cottage to cat's wall
	"back": Rect2(-7.6, -12.0, 9.6, 3.0),        # her back garden
	"street": Rect2(-17.0, 2.6, 69.8, 9.8),      # pavements and the road (HOME's)
	"yard": Rect2(4.8, -6.5, 7.2, 9.1),          # the dog's yard and front garden
	"side": Rect2(4.8, -12.0, 1.7, 5.5),         # the dog's side path, to the hole
}
## The openings: [region a, region b, the middle of the opening, the way through (unit, a -> b)].
const DOORS := [
	["lawn", "street", Vector3(-1.15, 0, 2.6), Vector3(0, 0, 1)],      # her gate
	["lawn", "passage", Vector3(3.25, 0, -4.0), Vector3(0, 0, -1)],    # the passage's mouth
	["passage", "back", Vector3(2.0, 0, -10.5), Vector3(-1, 0, 0)],    # into her back garden
	["passage", "side", Vector3(4.65, 0, -10.7), Vector3(1, 0, 0)],    # the hole in the cat's wall
	["street", "yard", Vector3(8.3, 0, 2.65), Vector3(0, 0, -1)],      # the dog's gate
	["yard", "side", Vector3(5.65, 0, -6.5), Vector3(0, 0, -1)],       # the dog's side path
]
## Things standing in an open place, as circles (x, z, radius): the kennel, the water butt.
const OBSTACLES := [Vector3(9.6, -4.6, 0.85), Vector3(2.42, -6.3, 0.34)]
const LEAD := 0.55                # it lines up this far before an opening and goes this far through
const WALL_TOP := Vector3(4.65, 1.25, -3.2)

static func region_of(p: Vector3) -> String:
	var best := ""
	var bd := INF
	for nm in REGIONS:
		var r: Rect2 = REGIONS[nm]
		if r.has_point(Vector2(p.x, p.z)):
			return nm
		# outside every place (on a wall top, in a doorway): the nearest
		var c := Vector2(clampf(p.x, r.position.x, r.end.x), clampf(p.z, r.position.y, r.end.y))
		var d := c.distance_to(Vector2(p.x, p.z))
		if d < bd:
			bd = d
			best = nm
	return best

static func _route(a: String, b: String) -> Array:
	# the places in between (a breadth-first search over six places)
	if a == b:
		return [a]
	var prev := {a: ""}
	var q := [a]
	while not q.is_empty():
		var c: String = q.pop_front()
		for d in DOORS:
			var o := ""
			if d[0] == c:
				o = d[1]
			elif d[1] == c:
				o = d[0]
			if o != "" and not prev.has(o):
				prev[o] = c
				if o == b:
					var path := [b]
					var k := b
					while prev[k] != "":
						k = prev[k]
						path.push_front(k)
					return path
				q.append(o)
	return [a]

static func _door(a: String, b: String) -> Array:
	for d in DOORS:
		if d[0] == a and d[1] == b:
			return [d[2], d[3]]
		if d[1] == a and d[0] == b:
			return [d[2], -(d[3] as Vector3)]
	return []

## The point to walk at now, from `from` toward `to`.
static func next(from: Vector3, to: Vector3) -> Vector3:
	# in an opening's throat (either side of it): straight through it if the way goes through
	# it next, else straight on into the place it is in: a gate post, the hole's edge or the
	# cottage's corner is never cut
	var f0 := Vector2(from.x, from.z)
	var here := region_of(from)
	var way := _route(here, region_of(to))
	for d in DOORS:
		if d[0] != here and d[1] != here:
			continue
		var mid: Vector3 = d[2]
		var other: String = d[1] if d[0] == here else d[0]
		var into_other := Vector2((d[3] as Vector3).x, (d[3] as Vector3).z) * (1.0 if d[0] == here else -1.0)
		var rel0 := f0 - Vector2(mid.x, mid.z)
		var al := rel0.dot(into_other)
		var ac := absf(rel0.dot(Vector2(-into_other.y, into_other.x)))
		if ac >= 0.3 or absf(al) >= LEAD - 0.08:
			continue
		var go := into_other if (way.size() >= 2 and way[1] == other) else -into_other
		var aft := Vector2(mid.x, mid.z) + go * LEAD
		return Vector3(aft.x, 0.0, aft.y)
	var ra := region_of(from)
	var rb := region_of(to)
	var path := _route(ra, rb)
	if path.size() < 2:
		return _round(from, to)
	var dr := _door(path[0], path[1])
	var mid: Vector3 = dr[0]
	var through: Vector3 = dr[1]
	var before := mid - through * LEAD
	var after := mid + through * LEAD
	var f2 := Vector2(from.x, from.z)
	# lined up square-on before the opening (or already in it): through it
	var rel := f2 - Vector2(mid.x, mid.z)
	var along := rel.dot(Vector2(through.x, through.z))
	var across := absf(rel.dot(Vector2(-through.z, through.x)))
	if along > -LEAD - 0.05 and across < 0.18:
		return Vector3(after.x, 0.0, after.z)
	return _round(from, Vector3(before.x, 0.0, before.z))

## Round a thing in the way: aim past its side (the side the straight line passes), clear of it.
static func _round(from: Vector3, to: Vector3) -> Vector3:
	var a := Vector2(from.x, from.z)
	var b := Vector2(to.x, to.z)
	var ab := b - a
	var L := ab.length()
	if L < 0.01:
		return to
	var u := ab / L
	for o in OBSTACLES:
		var c := Vector2(o.x, o.y)
		var r: float = o.z + 0.2
		var t := clampf((c - a).dot(u), 0.0, L)
		var near := a + u * t
		if near.distance_to(c) < r and t > 0.0 and t < L and c.distance_to(b) > r and c.distance_to(a) > r * 0.9:
			var side := Vector2(-u.y, u.x)
			if (near - c).dot(side) < 0.0:
				side = -side
			var q := c + side * (r + 0.25)
			return Vector3(q.x, 0.0, q.y)
	return to

## Off the wall top: the side nearer where it is going (the lawn's or the dog's yard's).
static func down_from_wall(toward: Vector3) -> Vector3:
	var r := region_of(toward)
	var path_w := _route("lawn", r).size()
	var path_e := _route("yard", r).size()
	return Vector3(4.15, 0, WALL_TOP.z) if path_w <= path_e else Vector3(5.15, 0, WALL_TOP.z)
