class_name CityDoorman
extends CastPerson
## The doorman at the tower's held-open side door (CITY lane): a CAST lane person
## whose answer to a hello is his own. The first hello: he comes down to her, a fuss,
## then stands and tips his cap. Again soon after: a wave. Then a pat.
## Everything else (turning to her, coming down, the fuss) is the CAST lane's.

const OWN := ["tip_cap", "wave", "pat"]

func on_dog_hello(d: Node) -> void:
	super(d)
	if hello_step != "" and hello_answer in ["pat", "wave"]:
		hello_answer = str(OWN[mini(hello_n, OWN.size() - 1)])
