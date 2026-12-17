extends SceneTree
func _initialize():
	call_deferred("run")
func run():
	var p = load("res://main.tscn").instantiate()
	root.add_child(p)
	await process_frame
	assert(p.bodies.size()==10)
	assert(p.selected==-1)
	for i in range(10):
		p.action("planet:"+str(i))
		assert(p.selected==i and p.focus.visible)
		for mode in range(4):
			p.action("layer:"+str(mode))
			assert(p.view_mode==mode and p.focus.get_child_count()>0)
		await process_frame
	p.action("home")
	assert(p.selected==-1 and p.overview.visible)
	p.action("toggle")
	assert(not p.expanded and p.ray_hits.size()==1)
	p.action("toggle")
	assert(p.expanded)
	p.action("settings")
	p.action("speed")
	p.action("pause")
	assert(p.paused)
	p.action("reset")
	assert(p.selected==-1)
	print("SOLAR_NATIVE_SMOKE: PASS 10 bodies, 40 modes, menu, reset, speed, pause")
	p.voice.stop()
	p.music.stop()
	p.queue_free()
	await process_frame
	quit()

