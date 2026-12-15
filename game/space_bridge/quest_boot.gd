extends XRToolsSceneBase
## Standalone launch: no legacy demo staging, scene transitions or loading viewports.
func _enter_tree() -> void:
	if Engine.is_editor_hint() or DisplayServer.get_name()=="headless" or OS.get_cmdline_args().has("--xr-mode") and OS.get_cmdline_args().has("off"):
		return
	var xr := XRServer.find_interface("OpenXR") as OpenXRInterface
	if xr == null:
		push_error("SPACE_BOOT: OpenXR interface unavailable")
		return
	if not xr.is_initialized() and not xr.initialize():
		push_error("SPACE_BOOT: OpenXR initialization failed")
		return
	get_viewport().use_xr = true
	get_viewport().transparent_bg = false
	xr.session_begun.connect(_session_begun)
	print("SPACE_BOOT: OpenXR viewport enabled")

func _ready() -> void:
	$XROrigin3D.current = true
	$XROrigin3D/XRCamera3D.current = true
	print("SPACE_BOOT: cockpit ready")
func _session_begun() -> void:
	var xr := XRServer.find_interface("OpenXR") as OpenXRInterface
	if xr == null or not xr.is_initialized():
		return
	for rate in xr.get_available_display_refresh_rates():
		if is_equal_approx(rate,72.0):
			xr.set_display_refresh_rate(72.0)
			Engine.physics_ticks_per_second = 72
			break
	print("SPACE_BOOT: OpenXR session begun")
