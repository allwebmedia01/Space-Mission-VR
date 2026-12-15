extends SceneTree
func _initialize() -> void:
	call_deferred("run_test")
func run_test() -> void:
	var scene = load("res://game/space_bridge/space_bridge.tscn").instantiate()
	root.add_child(scene)
	var bridge: Node3D = scene.get_node("BridgeWorld")
	bridge.set_process(false)
	var guide: Node3D = bridge.mission.guide
	var tv: Node = guide.spectator
	if tv.active or not tv.start(not OS.get_cmdline_user_args().has("--lan")):
		push_error("LAN listener failed: "+tv.failure)
		quit(1)
		return
	print("TV URL ",tv.url)
	var request := HTTPRequest.new()
	root.add_child(request)
	request.timeout = 5
	var err := request.request(tv.url+"/")
	if err != OK:
		quit(1)
		return
	var result: Array = await request.request_completed
	print("HTTP RESULT ",result[0]," status ",result[1]," bytes ",result[3].size())
	if result[1]!=200 or not result[3].get_string_from_utf8().contains("SPACE MISSION / OBSERVATORY"):
		push_error("TV HTML failed")
		quit(1)
		return
	guide.accept(2)
	bridge.mission.tick(4.1)
	guide.accept(0)
	guide.accept(2)
	request.request(tv.url+"/state")
	result = await request.request_completed
	print("STATE RESULT ",result[0]," ",result[1]," ",result[3].get_string_from_utf8())
	var state = JSON.parse_string(result[3].get_string_from_utf8())
	if result[1]!=200 or not state is Dictionary or state.score!=100 or state.visited.size()!=1 or int(state.visited[0])!=0:
		push_error("TV live score failed")
		quit(1)
		return
	request.request(tv.url+"/state",[],HTTPClient.METHOD_POST,"{}")
	result = await request.request_completed
	if result[1]!=405 or bridge.mission.score!=100:
		push_error("TV read-only failed")
		quit(1)
		return
	tv.stop()
	if tv.active or tv.server.is_listening():
		push_error("TV stop failed")
		quit(1)
		return
	print("PASS LAN HTML, live score, read-only POST rejection, stop")
	scene.queue_free()
	await process_frame
	await process_frame
	quit(0)
