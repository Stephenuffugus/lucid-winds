class_name HomeLamp
extends Marker3D
## A lamp in HOME (TOWN lane, step 10 item 4), for the WORLD lane to pool light from: the bulb's place,
## its `colour`, its `reach` in metres, its `kind` ("street", "porch", "shop"), and `on` (evening and night).
## The same values are metas ("colour", "reach", "kind", "on") for whoever reads them without the class.

var colour := Color(1.0, 0.86, 0.6)
var reach := 5.0
var kind := "street"
var on := false:
	set(v):
		on = v
		set_meta("on", v)

func _ready() -> void:
	add_to_group("lamp")
	set_meta("colour", colour)
	set_meta("reach", reach)
	set_meta("kind", kind)
	set_meta("on", on)
