extends SceneTree
func _initialize() -> void:
	call_deferred("run_test")
func run_test() -> void:
	var scene = load("res://game/space_bridge/space_bridge.tscn").instantiate()
	root.add_child(scene)
	var bridge: Node3D = scene.get_node("BridgeWorld")
	bridge.set_process(false)
	var guide: Node3D = bridge.mission.guide
	var modes: Node3D = guide.extra_modes
	for id in ["explore","gravity","solar"]:
		var clip := load("res://game/space_bridge/guide/voice/"+id+".wav") as AudioStream
		if clip == null or clip.get_length()<=0:
			push_error("Missing new narration "+id)
			quit(1)
			return
	guide.accept(0)
	if guide.phase!="free" or not modes.globe.visible or bridge.planet.visible:
		push_error("Free mode failed")
		quit(1)
		return
	for i in range(10):
		if modes.idx!=i or modes.globe_mat.get_shader_parameter("surface_map")==null:
			push_error("Free destination missing")
			quit(1)
			return
		guide.accept(1)
	guide.accept(0)
	if modes.idx!=9 or bridge.mission.score!=0:
		push_error("Free navigation or score invalid")
		quit(1)
		return
	guide.accept(2)
	guide.accept(1)
	if guide.phase!="gravity" or not modes.lab.visible:
		push_error("Gravity lab failed")
		quit(1)
		return
	for i in range(3):
		guide.accept(1)
		var duration: float = modes.fall_duration()
		modes.tick(duration+0.01)
		if modes.dropping or not is_equal_approx(modes.shown_time,sqrt(4.0/modes.G[i])) or not is_equal_approx(modes.ball.position.y,-0.36):
			push_error("Gravity fall physics failed")
			quit(1)
			return
		print("GRAVITY PASS ",i," ",modes.shown_time)
		guide.accept(0)
	guide.accept(2)
	guide.accept(3)
	if guide.phase!="solar" or not modes.solar_halo.visible:
		push_error("Solar mode failed")
		quit(1)
		return
	guide.accept(2)
	guide.accept(1)
	if modes.solar_stage!=1:
		push_error("Wrong solar answer accepted")
		quit(1)
		return
	guide.accept(0)
	guide.accept(1)
	if modes.solar_stage!=2:
		push_error("Wrong protection accepted")
		quit(1)
		return
	guide.accept(0)
	if modes.solar_stage!=3 or bridge.mission.score!=0:
		push_error("Solar completion failed")
		quit(1)
		return
	guide.accept(2)
	if guide.phase!="start" or modes.globe.visible or modes.lab.visible:
		push_error("Return to menu failed")
		quit(1)
		return
	print("PASS free navigation 10 bodies, gravity lab, solar lesson, menu reset, separate story score")
	scene.queue_free()
	await process_frame
	await process_frame
	quit(0)
