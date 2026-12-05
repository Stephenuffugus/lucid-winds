class_name CastMake
## Making cast members from a few numbers (CAST lane): one place that knows
## every kind, for the residents, the tests and the looks.

static func figure(p: Dictionary) -> CastRig:
	var who := str(p.get("who", "cat"))
	if who == "cat":
		var c := CastCat.new(int(p.get("coat", 0)))
		c.make()
		return c
	if who == "scruffy":
		var d: CastRig = null
		push_error("CastMake: the scruffy dog is the dog's body, not a cast rig: use load(\"res://cast/scruffy_dog.gd\").new()")
		return d
	if who == "resident":
		return CastResidents.make(str(p.get("role", "old_lady")))
	if who == "squirrel":
		var sq := CastSquirrel.new()
		sq.make()
		return sq
	if who == "dog":
		var dg := CastDog.new(str(p.get("kind", "puppy")))
		dg.make()
		return dg
	if who == "crow":
		var cw := CastCrow.new()
		cw.make()
		return cw
	if who == "extra":
		var x := CastPerson.new((CastExtras.LOOKS[int(p.get("look", 0)) % CastExtras.LOOKS.size()] as Dictionary).duplicate())
		x.make()
		return x
	if who == "person":
		var q := CastPerson.new(colours(p.get("spec", {})))
		q.make()
		return q
	push_error("CastMake: no figure kind " + who)
	return null

## A spec read from JSON: [r, g, b] lists become colours.
static func colours(d: Dictionary) -> Dictionary:
	var out := {}
	for k in d:
		var v = d[k]
		if v is Array and (v.size() == 3 or v.size() == 4):
			out[k] = Color(float(v[0]), float(v[1]), float(v[2]))
		else:
			out[k] = v
	return out
