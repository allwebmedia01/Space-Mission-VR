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
	for i in range(6):
		if i>0:
			mission.command("next")
			mission.command("warp")
			mission.tick(1.6)
			if not mission.warp_active or bridge.planet.visible:
				push_error("Transit phase invalid")
				quit(1)
				return
			mission.tick(1.5)
		if mission.destination != i or not bridge.planet.visible:
			push_error("Destination invalid")
			quit(1)
			return
		mission.command("scan")
		mission.tick(5.1)
		if mission.score != (i+1)*100 or not bridge.completed:
			push_error("Scan scoring invalid")
			quit(1)
			return
		print("MISSION PASS ",i+1," SCORE ",mission.score)
	mission.command("scan")
	mission.tick(5.1)
	if mission.score != 600:
		push_error("Duplicate scoring invalid")
		quit(1)
		return
	mission.tick(91.0)
	if mission.score != 0 or mission.destination != 0 or not mission.attract:
		push_error("Auto reset invalid")
		quit(1)
		return
	print("PASS duplicate scoring, reset, attract mode")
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

	quit(0)
