extends Node3D
## The KINDS lane's example of dogs out in the world: the STREET lane's street (res://street/street.tscn,
## unedited), the player's dog in her chosen kind, and three town dogs of other kinds:
##   on the green by the bench, the feeder's dog; on the shop forecourt, the shopkeeper's dog;
##   by the washing line, a big old dog lying in the sun with no one.
## How other lanes do the same: TownDogs (town_dogs.gd).

var street: Node3D
var dogs: Array = []

func _ready() -> void:
	street = load("res://street/street.tscn").instantiate()
	add_child(street)
	var player_kind := KindsDress.current()
	if street.get("dog"):
		KindsDress.dress(street.dog, player_kind, street.get("cam"))
	var kinds := TownDogs.kinds_for(3, player_kind, 7, ["spaniel", "sausage", "hound"])
	var W := StreetWorld
	var spots := [
		[Vector3(-12.2, W.PAV, 9.6), 2.2, W.BENCH],                                                     # the green, by the feeder on the bench
		[Vector3(13.8, W.FORECOURT_Y, -8.6), 1.4, W.SHOP_DOOR + Vector3(0.9, 0, 0.6)],                # the shop forecourt, the shopkeeper's
		[Vector3(-22.5, W.PAV, 12.6), 2.4, null],                                                       # by the washing line, no one's
	]
	for i in 3:
		var sp: Array = spots[i]
		dogs.append(TownDogs.place(self, kinds[i], sp[0], sp[1], sp[2]))
	Bridge.handle("kinds_street", func(_a): return {"player_kind": player_kind, "dogs": dogs.map(func(d): return d.snapshot())})
