class_name WorldPage
## The page the game lives in (WORLD lane), for every lane: `WorldPage.buzz(40)` gives a short buzz in the
## hand where the phone can (the steal beat's, plan part 4); nothing where it cannot. `WorldPage.muted()`
## is the page's mute (the title's and the drawer's are one: window.bbMuted, kept in localStorage).

static func buzz(ms: int) -> void:
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.bbBuzz && window.bbBuzz(%d)" % clampi(ms, 1, 400), true)

static func muted() -> bool:
	if OS.has_feature("web"):
		return bool(JavaScriptBridge.eval("window.bbMuted === true", true))
	return false
