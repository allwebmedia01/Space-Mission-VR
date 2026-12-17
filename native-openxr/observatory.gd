extends Node3D
# Standalone native OpenXR observatory; no WebView or network.
const NAMES = ["ดวงอาทิตย์","ดาวพุธ","ดาวศุกร์","โลก","ดวงจันทร์","ดาวอังคาร","ดาวพฤหัสบดี","ดาวเสาร์","ดาวยูเรนัส","ดาวเนปจูน"]
const EN = ["SUN","MERCURY","VENUS","EARTH","MOON","MARS","JUPITER","SATURN","URANUS","NEPTUNE"]
const KEYS = ["sun","mercury","venus","earth","moon","mars","jupiter","saturn","uranus","neptune"]
const TEX = ["sun","mercury","venus_atmosphere","earth_daymap","moon","mars","jupiter","saturn","uranus","neptune"]
const DIAM = [1392700,4879,12104,12756,3475,6792,142984,120536,51118,49528]
const AU = [0.0,0.387,0.723,1.0,0.00257,1.524,5.20,9.57,19.17,30.18]
const PERIOD = [1.0,88.0,224.7,365.2,27.3,687.0,4331.0,10747.0,30589.0,59800.0]
const ECC = [0.0,0.206,0.007,0.017,0.055,0.094,0.049,0.052,0.047,0.010]
const INC = [0.0,7.0,3.4,0.0,5.1,1.8,1.3,2.5,0.8,1.8]
const RAD = [0.31,0.045,0.072,0.076,0.021,0.058,0.19,0.16,0.116,0.112]
const SPEEDS = [0.25,0.5,0.85,1.2]
const COLORS = [Color("#f6b24d"),Color("#aaa19a"),Color("#cab07e"),Color("#508bbb"),Color("#aeb3bd"),Color("#bd7454"),Color("#ccb29a"),Color("#d6c09a"),Color("#83c6cf"),Color("#587dd0")]
var root: XROrigin3D
var eye: XRCamera3D
var desktop: Camera3D
var xr: OpenXRInterface
var left: XRController3D
var right: XRController3D
var overview: Node3D
var system: Node3D
var focus: Node3D
var panel: Node3D
var content: Node3D
var ray_hits: Array[Dictionary] = []
var bodies: Array[Node3D] = []
var paths: Array[MeshInstance3D] = []
var angles: Array[float] = []
var tex: Array[Texture2D] = []
var voice: AudioStreamPlayer
var music: AudioStreamPlayer
var font: Font
var selected := -1
var view_mode := 0
var page := "home"
var expanded := true
var panel_target := 1.0
var panel_scale := 1.0
var move_index := 1
var paused := false
var tour := false
var tour_index := -1
var tour_wait := 0.0
var welcome := true
var velocity := Vector3.ZERO
var anchored := false
var xr_active := false
var show_orbits := true
var mute_music := false
var anchor := Vector3(0,1.5,0)
var base_forward := Vector3.FORWARD
var grip_controller: XRController3D
var drag_offset := Vector3.ZERO
var last_trigger := [false,false]
var selected_model: MeshInstance3D
var cursor: MeshInstance3D
var rays: Array[MeshInstance3D] = []
func _ready() -> void:
	font = load("res://assets/fonts/Sarabun-Regular.ttf")
	for i in range(10):
		tex.append(load("res://assets/2k_"+TEX[i]+".jpg"))
		angles.append(float(i)*2.399963)
	make_environment()
	root = XROrigin3D.new()
	add_child(root)
	eye = XRCamera3D.new()
	root.add_child(eye)
	eye.near = 0.03
	desktop = Camera3D.new()
	add_child(desktop)
	desktop.position = Vector3(0,1.5,0)
	desktop.current = true
	left = make_controller("left_hand")
	right = make_controller("right_hand")
	voice = AudioStreamPlayer.new()
	add_child(voice)
	voice.finished.connect(_voice_finished)
	music = AudioStreamPlayer.new()
	add_child(music)
	var dir := DirAccess.open("res://assets/audio")
	if dir:
		for file in dir.get_files():
			if file.ends_with(".mp3"):
				music.stream = load("res://assets/audio/"+file)
				music.finished.connect(func(): music.play())
				music.volume_db = -24
				music.play()
				break
	overview = Node3D.new()
	add_child(overview)
	system = Node3D.new()
	overview.add_child(system)
	system.rotation_degrees.x = -30
	focus = Node3D.new()
	add_child(focus)
	make_system()
	panel = Node3D.new()
	add_child(panel)
	content = Node3D.new()
	panel.add_child(content)
	place_initial()
	rebuild_panel()
	xr = XRServer.find_interface("OpenXR") as OpenXRInterface
	if DisplayServer.get_name() != "headless" and not OS.get_cmdline_args().has("--desktop"):
		if xr and (xr.is_initialized() or xr.initialize()):
			xr_active = true
			desktop.current = false
			eye.current = true
			get_viewport().use_xr = true
			DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
			xr.session_begun.connect(_session_begun)
		else:
			push_warning("SOLAR_NATIVE: OpenXR unavailable; desktop preview only")
	play_voice("welcome")
	print("SOLAR_NATIVE: READY native overview 10 bodies; xr=",xr_active)
func _session_begun() -> void:
	for rate in xr.get_available_display_refresh_rates():
		if is_equal_approx(rate,72.0):
			xr.set_display_refresh_rate(72.0)
			Engine.physics_ticks_per_second = 72
			break
	anchored = false
	print("SOLAR_NATIVE: OPENXR SESSION")
func make_controller(hand: String) -> XRController3D:
	var c := XRController3D.new()
	c.tracker = hand
	c.pose = "aim"
	root.add_child(c)
	c.button_pressed.connect(_controller_pressed.bind(c))
	c.button_released.connect(_controller_released.bind(c))
	var beam := MeshInstance3D.new()
	var m := BoxMesh.new()
	m.size = Vector3(0.0025,0.0025,3.0)
	beam.mesh = m
	beam.material_override = mat(Color("#92c9ef"),true)
	beam.position.z = -1.5
	c.add_child(beam)
	rays.append(beam)
	return c
func mat(c: Color, unlit: bool = false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = 0.85
	if unlit:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return m
func make_environment() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var sky := Sky.new()
	var pm := PanoramaSkyMaterial.new()
	pm.panorama = load("res://assets/NASA-DeepStarMap-4k.jpg")
	sky.sky_material = pm
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#c6d7f0")
	env.ambient_light_energy = 0.5
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var light := DirectionalLight3D.new()
	light.rotation_degrees = Vector3(-25,-35,0)
	light.light_energy = 1.05
	add_child(light)
func planet_mesh(i: int, r: float, hemi: bool = false) -> MeshInstance3D:
	var obj := MeshInstance3D.new()
	var sph := SphereMesh.new()
	sph.radius = r
	sph.height = r*2.0
	sph.radial_segments = 48
	sph.rings = 24
	sph.is_hemisphere = hemi
	obj.mesh = sph
	var m := mat(Color.WHITE,i==0)
	m.albedo_texture = tex[i]
	obj.material_override = m
	return obj
func add_rings(parent: Node3D,r: float) -> void:
	var ring := MeshInstance3D.new()
	var mesh := annulus(r*1.2,r*2.1)
	ring.mesh = mesh
	ring.rotation_degrees.x = -90
	var m := mat(Color("#c6b292"),true)
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	ring.material_override = m
	parent.add_child(ring)
func annulus(inner: float,outer: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for k in range(96):
		var a := TAU*float(k)/96.0
		var b := TAU*float(k+1)/96.0
		var p := Vector3(cos(a),sin(a),0)
		var q := Vector3(cos(b),sin(b),0)
		for v in [p*inner,p*outer,q*outer,p*inner,q*outer,q*inner]:
			st.set_normal(Vector3.BACK)
			st.add_vertex(v)
	return st.commit()
func orbit_radius(i: int) -> float:
	return 0.30 if i==4 else 0.76*log(1.0+3.0*AU[i])
func orbit_pos(i: int, a: float) -> Vector3:
	if i==0:
		return Vector3.ZERO
	var e: float = ECC[i]
	var E := a
	for j in range(6):
		E -= (E-e*sin(E)-a)/(1.0-e*cos(E))
	var r := orbit_radius(i)
	var z := r*sqrt(1-e*e)*sin(E)
	var inc := deg_to_rad(INC[i])
	return Vector3(r*(cos(E)-e),z*sin(inc),z*cos(inc))
func make_system() -> void:
	for i in range(10):
		var n := Node3D.new()
		system.add_child(n)
		n.add_child(planet_mesh(i,RAD[i]))
		if i==7:
			add_rings(n,RAD[i])
		var l := label3(NAMES[i],22,0.0016,Color("#e0e8f2"))
		l.position.y = RAD[i]+0.065
		l.billboard = BaseMaterial3D.BILLBOARD_ENABLED
		n.add_child(l)
		bodies.append(n)
		if i==0:
			continue
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_LINE_STRIP)
		for j in range(129):
			st.add_vertex(orbit_pos(i,TAU*float(j)/128.0))
		var line := MeshInstance3D.new()
		line.mesh = st.commit()
		line.material_override = mat(Color("#34485b"),true)
		system.add_child(line)
		paths.append(line)
	update_orbits(0.0)
func update_orbits(dt: float) -> void:
	for i in range(10):
		if i>0 and not paused:
			angles[i] = fposmod(angles[i]+TAU*dt*365.2/(120.0*PERIOD[i]),TAU)
		bodies[i].position = orbit_pos(i,angles[i])
		if i==4:
			bodies[i].position += bodies[3].position
			paths[3].position = bodies[3].position
		if not paused:
			bodies[i].get_child(0).rotate_y(dt*0.10)
func label3(t: String, size: int, pixel: float, c: Color = Color.WHITE) -> Label3D:
	var l := Label3D.new()
	l.text = t
	l.font = font
	l.font_size = size
	l.pixel_size = pixel
	l.modulate = c
	l.outline_size = 0
	l.no_depth_test = true
	return l
func plane(w: float,h: float,c: Color) -> MeshInstance3D:
	var p := MeshInstance3D.new()
	var mesh := QuadMesh.new()
	mesh.size = Vector2(w,h)
	p.mesh = mesh
	var m := mat(c,true)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA if c.a<1.0 else BaseMaterial3D.TRANSPARENCY_DISABLED
	m.no_depth_test = true
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	p.material_override = m
	return p
func panel_text(t: String,x: float,y: float,size: int = 28,c: Color = Color.WHITE) -> void:
	var l := label3(t,size,0.00135,c)
	l.position = Vector3(x,y,0.008)
	content.add_child(l)
func button(t: String,x: float,y: float,w: float,h: float,action: String,on: bool = false) -> void:
	var p := plane(w,h,Color("#dce9f7") if on else Color("#27394c"))
	p.position = Vector3(x,y,0.004)
	content.add_child(p)
	panel_text(t,x,y,26,Color("#132335") if on else Color("#eff5fb"))
	ray_hits.append({"center":Vector2(x,y),"size":Vector2(w,h),"action":action})
func place_initial() -> void:
	overview.position = anchor+base_forward*5.7+Vector3(0,-0.36,0)
	focus.position = anchor+base_forward*3.3+Vector3(-0.45,0,0)
	panel.position = anchor+base_forward*1.55+Vector3(0.76,-0.05,0)
	panel.rotation.y = -0.10
func rebuild_panel() -> void:
	for n in content.get_children():
		content.remove_child(n)
		n.queue_free()
	ray_hits.clear()
	# The toggle is always part of the panel anchor; no detached HUD.
	button("≡" if not expanded else "−",-0.37,0.37,0.105,0.105,"toggle")
	if not expanded:
		return
	var bg := plane(0.87,0.87,Color(0.055,0.09,0.14,0.96))
	bg.position.z = -0.003
	content.add_child(bg)
	var logo := plane(0.075,0.075,Color.WHITE)
	var lm := logo.material_override as StandardMaterial3D
	lm.albedo_texture = load("res://assets/logo.webp")
	lm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	logo.position = Vector3(-0.248,0.367,0.006)
	content.add_child(logo)
	panel_text("ศูนย์วิทยาศาสตร์เพื่อการศึกษานครสวรรค์",0.07,0.38,18)
	panel_text("กรมส่งเสริมการเรียนรู้ · กระทรวงศึกษาธิการ",0.07,0.35,14,Color("#a9b9ca"))
	if page=="planets":
		panel_text("เลือกดาวเคราะห์",0,0.25,39)
		for i in range(10):
			button(NAMES[i],-0.202+float(i%2)*0.404,0.13-float(i/2)*0.092,0.38,0.078,"planet:"+str(i),i==selected)
		button("กลับ",0,-0.36,0.78,0.075,"back")
	elif page=="settings":
		panel_text("ตั้งค่า",0,0.24,39)
		button("ความเร็ว  "+str(SPEEDS[move_index])+" m/s",0,0.125,0.78,0.08,"speed")
		button("วงโคจร", -0.202,0.02,0.38,0.08,"orbits",show_orbits)
		button("หยุดเวลา",-0.202,-0.085,0.38,0.08,"pause",paused)
		button("เพลง",0.202,0.02,0.38,0.08,"music",not mute_music)
		button("รีเซ็ตผู้เข้าชม",0.202,-0.085,0.38,0.08,"reset")
		button("กลับ",0,-0.36,0.78,0.08,"back")
	elif selected<0:
		panel_text("SOLAR SYSTEM",0,0.22,41)
		panel_text("สำรวจระบบสุริยะ",0,0.16,35,Color("#aebfd2"))
		button("เริ่มสำรวจ",0,0.035,0.78,0.09,"toggle",true)
		button("เลือกดาวเคราะห์",0,-0.078,0.78,0.09,"planets")
		button("หยุดทัวร์" if tour else "ทัวร์ระบบสุริยะ",0,-0.191,0.78,0.09,"tour",tour)
		button("ฟังคำแนะนำ",-0.202,-0.33,0.38,0.08,"voice")
		button("ตั้งค่า",0.202,-0.33,0.38,0.08,"settings")
	else:
		panel_text(EN[selected],0,0.25,44)
		panel_text(NAMES[selected],0,0.19,31,Color("#b6c7d9"))
		panel_text("เส้นผ่านศูนย์กลาง  "+str(DIAM[selected])+" กม.",0,0.115,24,Color("#cbd7e5"))
		button("ทั้งดวง",-0.202,0.005,0.38,0.08,"layer:0",view_mode==0)
		button("ระยะใกล้",0.202,0.005,0.38,0.08,"layer:1",view_mode==1)
		button("โครงสร้าง",-0.202,-0.09,0.38,0.08,"layer:2",view_mode==2)
		button("บรรยากาศ",0.202,-0.09,0.38,0.08,"layer:3",view_mode==3)
		button("เลือกดาว",0,-0.19,0.78,0.08,"planets")
		button("ภาพรวม",-0.26,-0.33,0.24,0.08,"home")
		button("เสียง",0,-0.33,0.24,0.08,"voice")
		button("ตั้งค่า",0.26,-0.33,0.24,0.08,"settings")
func select(i: int, narrate: bool = true) -> void:
	selected = i
	view_mode = 0
	page = "home"
	overview.visible = i<0
	focus.visible = i>=0
	update_focus()
	if i>=0 and narrate:
		play_voice("planet_"+KEYS[i])
	rebuild_panel()
func update_focus() -> void:
	for n in focus.get_children():
		focus.remove_child(n)
		n.queue_free()
	selected_model = null
	if selected<0:
		return
	var r := 1.0 if view_mode!=1 else 1.33
	selected_model = planet_mesh(selected,r,view_mode==2)
	focus.add_child(selected_model)
	if view_mode==2:
		selected_model.rotation_degrees.x = -90
		var colors := [Color("#f0ce80"),Color("#d58a48"),Color("#9a5646"),COLORS[selected]]
		for j in range(4):
			var disc := MeshInstance3D.new()
			disc.mesh = annulus(r*float(j)/4.0,r*float(j+1)/4.0)
			disc.material_override = mat(colors[j],true)
			(disc.material_override as StandardMaterial3D).cull_mode = BaseMaterial3D.CULL_DISABLED
			disc.position.z = 0.015
			focus.add_child(disc)
		var l := label3("แบบจำลองโครงสร้างภายใน · ไม่ใช่มาตราส่วนจริง",23,0.003)
		l.position = Vector3(0,-1.22,0.12)
		focus.add_child(l)
	elif selected==7:
		add_rings(focus,r)
	if view_mode==3:
		var aura := planet_mesh(selected,r*1.035)
		var am := mat(Color(0.3,0.65,0.95,0.12),true)
		am.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		aura.material_override = am
		focus.add_child(aura)
func play_voice(key: String) -> void:
	var stream := load("res://assets/voice/"+key+".mp3") as AudioStream
	if stream:
		voice.stream = stream
		voice.play()
func _voice_finished() -> void:
	if welcome:
		welcome = false
		play_voice("tutorial")
func action(a: String) -> void:
	if a.begins_with("planet:"):
		tour = false
		welcome = false
		select(int(a.split(":")[1]))
		return
	if a.begins_with("layer:"):
		view_mode = int(a.split(":")[1])
		update_focus()
		if view_mode==2:
			play_voice("interior_"+KEYS[selected])
		rebuild_panel()
		return
	match a:
		"toggle":
			expanded = not expanded
			rebuild_panel()
		"home":
			tour = false
			select(-1,false)
		"planets","settings":
			page = a
			rebuild_panel()
		"back":
			page = "home"
			rebuild_panel()
		"voice":
			if voice.playing:
				voice.stop()
			else:
				play_voice("welcome" if selected<0 else ("interior_" if view_mode==2 else "planet_")+KEYS[selected])
		"speed":
			move_index = (move_index+1)%SPEEDS.size()
			rebuild_panel()
		"pause":
			paused = not paused
			rebuild_panel()
		"orbits":
			show_orbits = not show_orbits
			for p in paths:
				p.visible = show_orbits
			rebuild_panel()
		"music":
			mute_music = not mute_music
			music.stream_paused = mute_music
			rebuild_panel()
		"reset":
			tour = false
			root.position = Vector3.ZERO
			place_initial()
			expanded = true
			select(-1,false)
			play_voice("guide_reset")
		"tour":
			tour = not tour
			tour_index = -1
			tour_wait = 0
			rebuild_panel()
func ray_action(from: Vector3, direction: Vector3) -> bool:
	var local_from := panel.to_local(from)
	var local_dir := panel.global_transform.basis.inverse()*direction
	if absf(local_dir.z)>0.0001:
		var t := -local_from.z/local_dir.z
		if t>0:
			var p := local_from+local_dir*t
			for h in ray_hits:
				var center: Vector2 = h.center
				var size: Vector2 = h.size
				if Rect2(center-size/2.0,size).has_point(Vector2(p.x,p.y)):
					action(h.action)
					return true
	if selected<0:
		var best := 99.0
		var chosen := -1
		for i in range(bodies.size()):
			var v := bodies[i].global_position-from
			var d := v.dot(direction)
			if d>0 and d<best and (v-direction*d).length()<maxf(RAD[i],0.075):
				best = d
				chosen = i
		if chosen>=0:
			action("planet:"+str(chosen))
			return true
	return false
func _controller_pressed(name: String,c: XRController3D) -> void:
	if name=="trigger_click":
		ray_action(c.global_position,-c.global_basis.z.normalized())
	elif name=="grip_click":
		if panel.global_position.distance_to(c.global_position)<2.8:
			grip_controller = c
			drag_offset = panel.global_position-c.global_position
	elif name=="ax_button" or name=="menu_button":
		action("toggle")
func _controller_released(name: String,c: XRController3D) -> void:
	if name=="grip_click" and grip_controller==c:
		grip_controller = null
func _unhandled_input(e: InputEvent) -> void:
	if not xr_active and e is InputEventMouseButton and e.pressed and e.button_index==MOUSE_BUTTON_LEFT:
		ray_action(desktop.project_ray_origin(e.position),desktop.project_ray_normal(e.position))
	if e is InputEventKey and e.pressed and not e.echo:
		if e.keycode==KEY_H:
			action("toggle")
		elif e.keycode==KEY_R:
			action("reset")
func _process(dt: float) -> void:
	if xr_active and not anchored and eye.global_position.y>0.3:
		anchor = eye.global_position
		var forward := -eye.global_basis.z
		forward.y = 0
		if forward.length()>0.1:
			base_forward = forward.normalized()
		place_initial()
		anchored = true
	update_orbits(dt)
	if selected_model and view_mode!=2 and not paused:
		selected_model.rotate_y(dt*0.12)
	if voice.playing:
		music.volume_db = -34
	else:
		music.volume_db = -24
	if tour and not voice.playing:
		tour_wait += dt
		if tour_wait>2.0:
			tour_wait = 0
			tour_index += 1
			if tour_index>=10:
				tour = false
				select(-1,false)
			else:
				select(tour_index)
	if xr_active:
		if grip_controller:
			panel.global_position = grip_controller.global_position+drag_offset
		var stick := left.get_vector2("primary")
		var vertical := right.get_vector2("primary").y
		var forward := -eye.global_basis.z
		forward.y = 0
		forward = forward.normalized()
		var side := forward.cross(Vector3.UP).normalized()
		var goal := (forward*stick.y+side*stick.x+Vector3.UP*vertical)
		if goal.length()<0.15:
			goal = Vector3.ZERO
		velocity = velocity.lerp(goal.limit_length(1.0)*SPEEDS[move_index],minf(dt*6.0,1.0))
		root.position = (root.position+velocity*dt).limit_length(1.5)
