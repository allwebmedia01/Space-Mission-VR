extends SceneTree
func _initialize() -> void:
	call_deferred("run_test")
func run_test() -> void:
	var packed := load("res://game/space_bridge/space_bridge.tscn") as PackedScene
	var scene := packed.instantiate()
	root.add_child(scene)
	var bridge: Node3D = scene.get_node("BridgeWorld")
	bridge.set_process(false)
	var art: Node3D = bridge.get_node("ArtProps")
	if art == null or not is_instance_valid(art.probe) or art.probe.find_children("*","MeshInstance3D",true,false).is_empty():
		push_error("Imported Cassini model missing")
		quit(1)
		return
	print("PASS imported art model")
	var mission: Node3D = bridge.mission
	var guide: Node3D = mission.guide
	for id in ["welcome","boot","saturn","earth","moon","mars","jupiter","neptune","correct","retry","warp","finish","alert","blackhole","lensing","compare"]:
		var clip := load("res://game/space_bridge/guide/voice/"+id+".wav") as AudioStream
		if clip == null or clip.get_length() <= 0.0:
			push_error("Missing voice clip: "+id)
			quit(1)
			return
	print("PASS 16 prerecorded Thai narration clips")
	if guide.phase != "start" or bridge.planet.visible or guide.enabled != [0,1,2,3]:
		push_error("Start screen invalid")
		quit(1)
		return
	guide.default_action()
	mission.tick(4.1)
	if guide.phase != "active" or not bridge.planet.visible:
		push_error("Boot sequence invalid")
		quit(1)
		return
	var actions = [[0,2],[0,1],[0,0,1],[0,1,0],[1,0,1],[0,1,2]]
	for i in range(6):
		if guide.phase != "active" or mission.destination != i:
			push_error("Mission stage invalid")
			quit(1)
			return
		guide.destination_worlds.tick(0.0)
		for j in range(6):
			if guide.destination_worlds.worlds[j].visible != (j==i):
				push_error("Destination visibility mismatch")
				quit(1)
				return
		if i==2:
			var lunar_shader := bridge.planet.material_override as ShaderMaterial
			if lunar_shader.get_shader_parameter("destination") != 1:
				push_error("Lunar scene must show Earth instead of a duplicate Moon")
				quit(1)
				return

		if i == 0 or i == 1 or i == 2 or i == 4:
			var old_stage: int = guide.stage
			var old_value: int = guide.value
			guide.accept(1-actions[i][0])
			if guide.stage != old_stage or guide.value != old_value or mission.score != i*100:
				push_error("Wrong answer was accepted")
				quit(1)
				return
		for button in actions[i]:
			guide.accept(button)
		if guide.phase != "success" or mission.score != (i+1)*100 or not bridge.completed:
			push_error("Mission mechanics or scoring invalid "+str(i))
			quit(1)
			return
		print("MISSION PASS ",i+1," SCORE ",mission.score)
		guide.accept(2)
		if i < 5:
			mission.tick(1.6)
			if not mission.warp_active or bridge.planet.visible:
				push_error("Transit phase invalid")
				quit(1)
				return
			mission.tick(1.5)
	if guide.phase != "bonus":
		push_error("Black hole finale missing")
		quit(1)
		return
	guide.finale.tick(0.0)
	if not guide.finale.hole.visible or bridge.planet.visible:
		push_error("Black hole visibility failed")
		quit(1)
		return
	guide.accept(2)
	if not guide.finale.lens_on:
		push_error("Lens instrument failed")
		quit(1)
		return
	guide.accept(1)
	if guide.phase != "bonus":
		push_error("Wrong bonus answer accepted")
		quit(1)
		return
	guide.accept(0)
	guide.accept(2)
	if guide.phase != "compare":
		push_error("Comparison missing")
		quit(1)
		return
	guide.finale.tick(0.0)
	if not guide.finale.compare.visible or guide.finale.hole.visible:
		push_error("Comparison visibility failed")
		quit(1)
		return
	for i in range(9):
		if guide.finale.idx != i:
			push_error("Planet comparison navigation failed")
			quit(1)
			return
		var ratio: float = guide.finale.model.scale.x / guide.finale.earth.scale.x
		if not is_equal_approx(ratio,float(guide.finale.DIAMETERS[i])/12756.0):
			push_error("Planet diameter scale mismatch")
			quit(1)
			return
		guide.accept(0)
	guide.accept(2)
	print("PASS black hole lesson and nine-body proportional comparison")

	if guide.phase != "gallery":
		push_error("Gallery missing")
		quit(1)
		return
	guide.gallery.tick()
	if not guide.gallery.visible or guide.gallery.idx != 0:
		push_error("Gallery not visible")
		quit(1)
		return
	for i in range(3):
		if guide.gallery.image_mat.albedo_texture == null or guide.gallery.idx != i:
			push_error("Gallery image missing")
			quit(1)
			return
		guide.accept(1)
	guide.accept(0)
	if guide.gallery.idx != 2:
		push_error("Gallery previous failed")
		quit(1)
		return
	guide.toggle_operator()
	var preserved_score: int = mission.score
	var preserved_idle: float = mission.idle
	mission.tick(100.0)
	if not guide.operator_open or mission.score != preserved_score or mission.idle != preserved_idle or guide.phase != "gallery":
		push_error("Operator pause failed")
		quit(1)
		return
	guide.accept(2)
	if not guide.immersion.muted:
		push_error("Operator mute failed")
		quit(1)
		return
	guide.accept(2)
	guide.accept(0)
	if guide.operator_open or guide.enabled != [0,1,2]:
		push_error("Operator resume failed")
		quit(1)
		return
	guide.accept(2)
	print("PASS gallery navigation and staff pause/resume/mute")
	for id in ["ambient","engine","startup","warp","brake","success","alert"]:
		var wav := load("res://game/space_bridge/guide/audio/"+id+".wav") as AudioStream
		if wav == null or wav.get_length() <= 0.0:
			push_error("Missing sound "+id)
			quit(1)
			return
	var count: int = guide.immersion.events
	guide.immersion.event("brake",0.25,0.2)
	if guide.immersion.events != count+1:
		push_error("Sound event dispatch failed")
		quit(1)
		return
	print("PASS seven audio assets and event dispatch")

	if guide.phase != "end" or mission.score != 600:
		push_error("End report invalid")
		quit(1)
		return
	guide.accept(0)
	if mission.score != 600:
		push_error("Duplicate scoring invalid")
		quit(1)
		return
	print("PASS guided start, six distinct activities, wrong answers, warp and final report")
	guide.accept(2)
	if guide.phase != "start" or mission.score != 0:
		push_error("Replay failed")
		quit(1)
		return
	mission.tick(91.0)
	if mission.score != 0 or mission.destination != 0 or not mission.attract:
		push_error("Auto reset invalid")
		quit(1)
		return
	print("PASS replay, auto reset, attract mode")
	guide.toggle_operator()
	guide.accept(1)
	if guide.operator_open or guide.phase != "start" or mission.score != 0:
		push_error("Operator reset failed")
		quit(1)
		return
	print("PASS operator reset")

	# Exercise real analog inputs rather than the accessible button alternatives.
	guide.default_action()
	mission.tick(4.1)
	guide.accept(0)
	guide.accept(2)
	guide.accept(2)
	mission.tick(3.2)
	var science: Node3D = guide.science
	# Wrong direction cannot complete the dodge.
	science.pilot_input(Vector2.ZERO,0.1)
	for j in range(10):
		science.pilot_input(Vector2(1,0),0.1)
	if guide.stage != 0:
		push_error("Wrong analog direction accepted")
		quit(1)
		return
	for j in range(10):
		science.pilot_input(Vector2(-1,0),0.1)
	if guide.stage != 1:
		push_error("Earth analog dodge failed")
		quit(1)
		return
	science.pilot_input(Vector2.ZERO,0.1)
	for j in range(10):
		science.pilot_input(Vector2(1,0),0.1)
	if guide.phase != "success":
		push_error("Second Earth analog dodge failed")
		quit(1)
		return
	guide.accept(2)
	mission.tick(3.2)
	for k in range(2):
		science.pilot_input(Vector2.ZERO,0.1)
		for j in range(10):
			science.pilot_input(Vector2(0,-1),0.1)
	if guide.value != 30:
		push_error("Analog brake failed")
		quit(1)
		return
	guide.accept(1)
	guide.accept(2)
	mission.tick(3.2)
	guide.accept(0)
	guide.accept(1)
	guide.accept(0)
	guide.accept(2)
	mission.tick(3.2)
	for k in range(3):
		science.pilot_input(Vector2.ZERO,0.1)
		for j in range(10):
			science.pilot_input(Vector2(1 if k%2==0 else -1,0),0.1)
	if guide.phase != "success" or mission.score != 500:
		push_error("Analog stabilization failed")
		quit(1)
		return
	print("PASS analog dodge, braking and stabilization")
	mission.reset_session()

	# Locomotion: bound the virtual rig to a 0.45 m disk, preserve vertical
	# position and orientation, and leave the native headset pose alone.
	var rig: XROrigin3D = mission.origin
	var initial: Transform3D = rig.transform
	var camera: XRCamera3D = rig.get_node("XRCamera3D")
	var initial_camera: Transform3D = camera.transform
	mission.update_limited_walk(Vector2.ZERO,0.1)
	for i in range(100):
		mission.update_limited_walk(Vector2(1,1),0.1)
	var distance := Vector2(rig.position.x-initial.origin.x,rig.position.z-initial.origin.z).length()
	if distance > 0.4501 or distance < 0.44 or not is_equal_approx(rig.position.y,initial.origin.y) or not rig.basis.is_equal_approx(initial.basis) or not camera.transform.is_equal_approx(initial_camera):
		push_error("Limited walk boundary or tracking invalid")
		quit(1)
		return
	var stopped: Vector3 = rig.position
	mission.update_limited_walk(Vector2(0.1,0.1),0.1)
	if not rig.position.is_equal_approx(stopped):
		push_error("Walk deadzone invalid")
		quit(1)
		return
	mission.warp_active = true
	mission.update_limited_walk(Vector2(-1,-1),0.1)
	if not rig.position.is_equal_approx(stopped):
		push_error("Movement allowed during warp")
		quit(1)
		return
	mission.warp_active = false
	for i in range(60):
		mission.update_limited_walk(Vector2(-1,-1),0.1)
	if Vector2(rig.position.x-initial.origin.x,rig.position.z-initial.origin.z).length() > 0.4501 or rig.position.is_equal_approx(stopped):
		push_error("Return walk invalid")
		quit(1)
		return
	stopped = rig.position
	mission.reset_session()
	if not rig.position.is_equal_approx(stopped):
		push_error("Session reset moved player unexpectedly")
		quit(1)
		return
	print("PASS limited walk radius, deadzone, warp lock and no forced recenter")

	guide.voice.stop()
	guide.voice.stream = null
	scene.queue_free()
	await process_frame
	await process_frame
	quit(0)
