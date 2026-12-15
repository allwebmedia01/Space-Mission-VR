extends SceneTree
func _initialize() -> void:
	call_deferred("run_test")
func run_test() -> void:
	var packed := load("res://game/space_bridge/space_bridge.tscn") as PackedScene
	var scene := packed.instantiate()
	root.add_child(scene)
	var bridge: Node3D = scene.get_node("BridgeWorld")
	bridge.set_process(false)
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
	quit(0)
