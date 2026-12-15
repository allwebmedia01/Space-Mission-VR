extends Node3D
## Optional activities, independent of the six-mission story score.
const NAMES = ["ดวงอาทิตย์","ดาวพุธ","ดาวศุกร์","โลก","ดวงจันทร์","ดาวอังคาร","ดาวพฤหัสบดี","ดาวเสาร์","ดาวยูเรนัส","ดาวเนปจูน"]
const MAPS = ["2k_sun.jpg","2k_mercury.jpg","2k_venus_atmosphere.jpg","2k_earth_daymap.jpg","2k_moon.jpg","2k_mars.jpg","2k_jupiter.jpg","2k_saturn.jpg","2k_uranus.jpg","2k_neptune.jpg"]
const FACTS = ["ดาวฤกษ์ที่สร้างพลังงานด้วยนิวเคลียร์ฟิวชัน","แทบไม่มีบรรยากาศ กลางวันร้อนจัด กลางคืนหนาวจัด","บรรยากาศคาร์บอนไดออกไซด์ทำให้เกิดเรือนกระจกรุนแรง","มีมหาสมุทรน้ำของเหลวบนพื้นผิว","แรงโน้มถ่วงประมาณหนึ่งในหกของโลก","พบน้ำแข็งที่ขั้วดาวและใต้พื้นผิว","ดาวเคราะห์ใหญ่ที่สุดในระบบสุริยะ","วงแหวนมีน้ำแข็งเป็นองค์ประกอบหลัก","แกนหมุนเอียงประมาณ 98 องศา","ดาวยักษ์น้ำแข็ง มีลมรุนแรง"]
const LAB_NAMES = ["โลก","ดวงจันทร์","ดาวอังคาร"]
const G = [9.81,1.62,3.71]
var guide: Node3D
var bridge: Node3D
var globe: MeshInstance3D
var globe_mat: ShaderMaterial
var ring: MeshInstance3D
var lab: Node3D
var ball: MeshInstance3D
var lab_text: Label3D
var solar_halo: MeshInstance3D
var idx := 0
var lab_idx := 0
var solar_stage := 0
var shield: MeshInstance3D
var dropping := false
var drop_time := 0.0
var shown_time := 0.0
const DROP_HEIGHT := 2.0
func _ready() -> void:
	guide = get_parent()
	bridge = guide.bridge
	globe = MeshInstance3D.new()
	var mesh := SphereMesh.new()
	mesh.radius = 12.0
	mesh.height = 24.0
	mesh.radial_segments = 64
	mesh.rings = 32
	globe.mesh = mesh
	globe_mat = ShaderMaterial.new()
	globe_mat.shader = preload("res://game/space_bridge/guide/explore_globe.gdshader")
	globe.material_override = globe_mat
	add_child(globe)
	globe.position = Vector3(3,5,-43)
	ring = MeshInstance3D.new()
	ring.mesh = guide.mission.ring.mesh
	ring.material_override = guide.mission.ring.material_override
	add_child(ring)
	ring.position = globe.position
	ring.rotation = guide.mission.ring.rotation
	ring.scale = guide.mission.ring.scale*0.52
	solar_halo = MeshInstance3D.new()
	var q := QuadMesh.new()
	q.size = Vector2(32,32)
	solar_halo.mesh = q
	var sm := ShaderMaterial.new()
	sm.shader = preload("res://game/space_bridge/guide/solar_corona.gdshader")
	solar_halo.material_override = sm
	add_child(solar_halo)
	solar_halo.position = Vector3(3,5,-43)
	shield = MeshInstance3D.new()
	var shield_mesh := TorusMesh.new()
	shield_mesh.inner_radius = 2.0
	shield_mesh.outer_radius = 2.04
	shield_mesh.rings = 48
	shield_mesh.ring_segments = 6
	shield.mesh = shield_mesh
	shield.rotation_degrees.x = 90
	shield.material_override = bridge.material(Color("#65e6c7"),0.0,true)
	add_child(shield)
	shield.position = Vector3(3,3.5,-15)
	lab = Node3D.new()
	add_child(lab)
	lab.position = Vector3(0,2.0,-2.65)
	var panel: MeshInstance3D = local_box(Vector3.ZERO,Vector3(1.92,1.12,0.04),Color("#081d2a"))
	lab.add_child(panel)
	var rail: MeshInstance3D = local_box(Vector3(-0.55,0,0.04),Vector3(0.015,0.74,0.015),Color("#5c9eae"))
	lab.add_child(rail)
	for i in range(5):
		var tick: MeshInstance3D = local_box(Vector3(-0.48,-0.36+float(i)*0.18,0.04),Vector3(0.12,0.012,0.015),Color("#557688"))
		lab.add_child(tick)
	ball = MeshInstance3D.new()
	var sphere := SphereMesh.new()
	sphere.radius = 0.055
	sphere.height = 0.11
	sphere.radial_segments = 16
	sphere.rings = 8
	ball.mesh = sphere
	ball.material_override = bridge.material(Color("#f0c477"),0.0,true)
	lab.add_child(ball)
	lab_text = Label3D.new()
	lab_text.font = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
	lab_text.font_size = 32
	lab_text.pixel_size = 0.002
	lab_text.outline_size = 0
	lab_text.modulate = Color("#d6f1fa")
	lab_text.position = Vector3(0.28,0,0.045)
	lab.add_child(lab_text)
	reset()
func local_box(p: Vector3,s: Vector3,c: Color) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = s
	n.mesh = mesh
	n.material_override = bridge.material(c,0.0,true)
	n.position = p
	return n
func reset() -> void:
	idx = 0
	lab_idx = 0
	solar_stage = 0
	dropping = false
	drop_time = 0.0
	shown_time = 0.0
	globe.hide()
	ring.hide()
	solar_halo.hide()
	shield.hide()
	lab.hide()
func open_mode(mode: String) -> void:
	guide.phase = mode
	for door in guide.shutters:
		door.hide()
	guide.set_lighting(1.0)
	bridge.planet.hide()
	guide.mission.ring.hide()
	guide.voice.stop()
	guide.mission.idle = 0.0
	if mode == "free":
		idx = 0
		show_globe()
		guide.speak("explore")
	elif mode == "gravity":
		lab_idx = 0
		reset_drop()
		gravity_prompt()
		guide.speak("gravity")
	elif mode == "solar":
		idx = 0
		solar_stage = 0
		show_globe()
		solar_prompt()
		guide.speak("solar")
	tick(0.0)
func show_globe() -> void:
	globe_mat.set_shader_parameter("surface_map",load("res://game/space_bridge/textures/"+MAPS[idx]) as Texture2D)
	globe_mat.set_shader_parameter("is_sun",idx==0)
	guide.prompt = "%s : %s" % [NAMES[idx],FACTS[idx]]
	guide.notice = "สำรวจ %d / 10 | ขนาดและระยะทางจำลอง" % (idx+1)
	guide.set_choices("ก่อนหน้า","ถัดไป","เมนู","")
func gravity_prompt() -> void:
	guide.prompt = "ทดลองปล่อยวัตถุจากความสูง 2 เมตร"
	guide.notice = "ไม่คิดแรงต้านอากาศ | เปรียบเทียบเวลา"
	guide.set_choices("เปลี่ยนดาว","ปล่อยวัตถุ","เมนู","")
func reset_drop() -> void:
	dropping = false
	drop_time = 0.0
	shown_time = 0.0
	ball.position = Vector3(-0.55,0.36,0.10)
	update_lab()
func fall_duration() -> float:
	return sqrt(2.0*DROP_HEIGHT/G[lab_idx])
func update_lab() -> void:
	var y := maxf(0.0,DROP_HEIGHT-0.5*G[lab_idx]*drop_time*drop_time)
	ball.position.y = -0.36+0.72*y/DROP_HEIGHT
	lab_text.text = "%s\nแรงโน้มถ่วง %.2f m/s²\nเวลา %.2f วินาที\nความสูง %.2f เมตร" % [LAB_NAMES[lab_idx],G[lab_idx],shown_time,y]
func solar_prompt() -> void:
	match solar_stage:
		0:
			guide.prompt = "เปิดเครื่องมือสำรวจพลังงานดวงอาทิตย์"
			guide.notice = "สังเกตผิวและบรรยากาศจำลอง"
			guide.set_choices("","","วิเคราะห์","")
		1:
			guide.prompt = "ดวงอาทิตย์สร้างพลังงานด้วยกระบวนการใด?"
			guide.notice = "นิวเคลียสของไฮโดรเจนรวมกันเป็นฮีเลียม"
			guide.set_choices("ฟิวชัน","เผาไหม้","")
		2:
			guide.prompt = "แจ้งเตือนพายุสุริยะ! เลือกการตอบสนอง"
			guide.notice = "อนุภาคพลังงานสูงอาจกระทบอุปกรณ์"
			guide.set_choices("โหมดป้องกัน","เข้าใกล้","")
		3:
			guide.prompt = "สำเร็จ! ฟิวชันคือแหล่งพลังงานของดวงอาทิตย์"
			guide.notice = "เปิดโหมดป้องกันจำลอง | พายุอาจกระทบดาวเทียม"
			guide.set_choices("","","กลับเมนู","")
func accept(index: int) -> bool:
	if not guide.phase in ["free","gravity","solar"]:
		return false
	if index==3:
		guide.mission.reset_session()
		return true
	if guide.phase=="free":
		if index==2:
			guide.mission.reset_session()
		else:
			idx = posmod(idx+(-1 if index==0 else 1),NAMES.size())
			show_globe()
	elif guide.phase=="gravity":
		if index==2:
			guide.mission.reset_session()
		elif index==0:
			lab_idx = (lab_idx+1)%G.size()
			reset_drop()
		elif index==1:
			reset_drop()
			dropping = true
	elif guide.phase=="solar":
		if solar_stage==3:
			guide.mission.reset_session()
		elif solar_stage==0 or index==0:
			solar_stage += 1
			solar_prompt()
			if solar_stage==2:
				guide.immersion.event("alert",0.2,0.15)
			elif solar_stage==3:
				guide.immersion.event("success",0.2,0.16)
		else:
			guide.notice = "ลองใหม่ อ่านคำแนะนำ"
			guide.speak("retry")
			guide.render_hud()
	return true
func tick(delta: float) -> void:
	var mode: String = guide.phase
	globe.visible = mode in ["free","solar"]
	ring.visible = mode=="free" and idx==7
	solar_halo.visible = globe.visible and idx==0
	(solar_halo.material_override as ShaderMaterial).set_shader_parameter("alert_strength",1.0 if mode=="solar" and solar_stage==2 else 0.0)
	shield.visible = mode=="solar" and solar_stage==3
	lab.visible = mode=="gravity"
	if globe.visible or lab.visible:
		bridge.planet.hide()
		guide.mission.ring.hide()
	if globe.visible:
		globe.rotate_y(delta*0.05)
	if lab.visible and dropping:
		drop_time = minf(drop_time+delta,fall_duration())
		shown_time = drop_time
		update_lab()
		if drop_time>=fall_duration():
			dropping = false
			guide.immersion.event("success",0.12,0.1)
