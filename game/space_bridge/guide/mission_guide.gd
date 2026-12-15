extends Node3D
## Offline guided mission director. All science activities use illustrative scales.
const NAMES = ["ดาวเสาร์","โลก","ดวงจันทร์","ดาวอังคาร","ดาวพฤหัสบดี","ดาวเนปจูน"]
const TOPICS = ["วิเคราะห์วงแหวน","หลบขยะอวกาศ","ลงจอดจำลอง","ค้นหาน้ำแข็ง","รักษาเสถียรภาพ","จัดสรรพลังงาน"]
const FACTS = ["วงแหวนประกอบด้วยน้ำแข็งและหิน","ขยะอวกาศเสี่ยงชนดาวเทียมและยาน","แรงโน้มถ่วงประมาณ 1/6 ของโลก","พบน้ำแข็งบริเวณขั้วดาวและใต้ผิว","จุดแดงใหญ่คือพายุขนาดมหึมา","ดาวเนปจูนมีลมที่รุนแรงมาก"]
const CLIPS = ["saturn","earth","moon","mars","jupiter","neptune"]
const FONT = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
const ROOT = "res://game/space_bridge/guide/voice/"
var mission: Node3D
var bridge: Node3D
var voice: AudioStreamPlayer
var arrow: Label3D
var arrow2: Label3D
var shutters: Array[MeshInstance3D] = []
var lamp: DirectionalLight3D
var environment: Environment
var phase := "start"
var stage := 0
var value := 0
var elapsed := 0.0
var pulse := 0.0
var mistakes := 0
var enabled: Array[int] = []
var prompt := ""
var choices: Array[String] = ["","","",""]
var notice := ""
var result_label: Label3D
var result_back: MeshInstance3D
var hazards: Node3D
var science: Node3D
var destination_worlds: Node3D
var finale: Node3D
var immersion: Node3D
var gallery: Node3D
var flight_ui: Node3D
var extra_modes: Node3D
var spectator: Node
var operator_open := false
var saved_choices: Array[String] = []
var instrument_clock := 0.0
var shutter_material: StandardMaterial3D

func _ready() -> void:
	mission = get_parent()
	bridge = mission.bridge
	voice = AudioStreamPlayer.new()
	voice.volume_db = -4.0
	add_child(voice)
	for n in bridge.get_children():
		if n is DirectionalLight3D:
			lamp = n
		if n is WorldEnvironment:
			environment = n.environment
	shutter_material = bridge.material(Color("#202a31"),0.18)
	for s: float in [-1.0,1.0]:
		var door: MeshInstance3D = bridge.box_at(Vector3(s*1.55,2.04,-3.41),Vector3(3.1,2.19,0.12),shutter_material)
		shutters.append(door)
	arrow = bridge.text_at(Vector3.ZERO,"↓",44,Color("#ffd873"),0.003)
	arrow2 = bridge.text_at(Vector3.ZERO,"↓",44,Color("#ffd873"),0.003)
	result_back = bridge.box_at(Vector3(0,1.97,-2.38),Vector3(1.7,0.40,0.065),bridge.black)
	result_label = bridge.text_at(Vector3(0,1.97,-2.33),"",38,Color("#ffd873"),0.003)
	make_hazards()
	science = Node3D.new()
	science.name = "ScienceInstruments"
	science.set_script(preload("res://game/space_bridge/guide/science_instruments.gd"))
	add_child(science)
	destination_worlds = Node3D.new()
	destination_worlds.name = "DestinationWorlds"
	destination_worlds.set_script(preload("res://game/space_bridge/guide/destination_worlds.gd"))
	add_child(destination_worlds)
	finale = Node3D.new()
	finale.name = "Finale"
	finale.set_script(preload("res://game/space_bridge/guide/finale.gd"))
	add_child(finale)
	immersion = Node3D.new()
	immersion.set_script(preload("res://game/space_bridge/guide/immersion.gd"))
	add_child(immersion)
	gallery = Node3D.new()
	gallery.set_script(preload("res://game/space_bridge/guide/gallery.gd"))
	add_child(gallery)
	spectator = Node.new()
	spectator.set_script(preload("res://game/space_bridge/guide/spectator.gd"))
	add_child(spectator)
	flight_ui = Node3D.new()
	flight_ui.set_script(preload("res://game/space_bridge/guide/flight_ui.gd"))
	add_child(flight_ui)
	extra_modes = Node3D.new()
	extra_modes.set_script(preload("res://game/space_bridge/guide/extra_modes.gd"))
	add_child(extra_modes)
	# Keep label fonts explicit so Thai works without Android system fonts.
	for n in [arrow,arrow2,result_label]:
		n.font = FONT
	reset()

func speak(id: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	voice.stop()
	var clip := load(ROOT+id+".wav") as AudioStream
	if clip != null:
		voice.stream = clip
		voice.play()

func set_choices(a: String = "", b: String = "", c: String = "", d: String = "เริ่มใหม่") -> void:
	choices = [a,b,c,d]
	enabled.clear()
	for i in range(4):
		var on := choices[i] != ""
		mission.buttons[i].visible = on
		mission.button_labels[i].visible = on
		mission.button_backplates[i].visible = on
		mission.button_labels[i].text = choices[i]
		if on and (i != 3 or phase == "start" or operator_open):
			enabled.append(i)
	render_hud()

func reset() -> void:
	phase = "start"
	extra_modes.reset()
	operator_open = false
	voice.stream_paused = false
	immersion.music.stream_paused = false
	immersion.engine.stream_paused = false
	gallery.hide()
	gallery.idx = 0
	gallery.show_image()
	finale.reset()
	stage = 0
	value = 0
	elapsed = 0.0
	mistakes = 0
	notice = ""
	prompt = "เลือกโหมด หรือกดไกนิ้วชี้เพื่อเริ่มภารกิจ"
	bridge.planet.hide()
	mission.ring.hide()
	for i in range(shutters.size()):
		shutters[i].position.x = -1.55 if i == 0 else 1.55
		shutters[i].show()
	set_lighting(0.16)
	set_choices("สำรวจอิสระ","แรงโน้มถ่วง","เริ่มภารกิจ","ดวงอาทิตย์")
	speak("welcome")

func set_lighting(factor: float) -> void:
	if is_instance_valid(lamp):
		lamp.light_energy = 1.2*factor
	if environment != null:
		environment.ambient_light_energy = 0.45*factor

func render_hud() -> void:
	if operator_open:
		operator_tick()
		return
	if not is_instance_valid(mission.heading):
		return
	mission.heading.text = "ภารกิจพิชิตจักรวาล" if phase in ["start","boot"] else "%d / 6  %s" % [mission.destination+1,NAMES[mission.destination]]
	if phase in ["bonus","bonus_done"]:
		mission.heading.text = "ภารกิจพิเศษ / หลุมดำ"
	elif phase == "gallery":
		mission.heading.text = "คลังภาพดาราศาสตร์"
	elif phase == "compare":
		mission.heading.text = "ห้องเรียนระบบสุริยะ"
	elif phase == "end":
		mission.heading.text = "สรุปการสำรวจ"
	if phase in ["free","gravity","solar"]:
		mission.heading.text = {"free":"สำรวจระบบสุริยะ","gravity":"ห้องทดลองแรงโน้มถ่วง","solar":"ภารกิจดวงอาทิตย์"}[phase]
	mission.nav.text = "โหมดเรียนรู้ / ไม่มีคะแนน" if phase in ["free","gravity","solar"] else "คะแนน %03d / 600" % mission.score
	mission.info.text = prompt
	mission.timer_label.text = notice if notice != "" else ("เล็งปุ่มแล้วกดไกนิ้วชี้" if enabled.size()>1 else "กดไกนิ้วชี้เพื่อทำต่อ")
	if phase == "active":
		bridge.status.text = TOPICS[mission.destination]
	elif phase == "start":
		bridge.status.text = "พร้อมออกเดินทาง"
	elif phase == "boot":
		bridge.status.text = "กำลังเปิดระบบยาน"
	elif phase == "warp":
		bridge.status.text = "รูหนอนจำลอง"
	elif phase == "success":
		bridge.status.text = "ภารกิจสำเร็จ +100"
	elif phase in ["bonus","bonus_done"]:
		bridge.status.text = "ศึกษาการบิดเบนแสง"
	elif phase == "gallery":
		bridge.status.text = "ภาพและข้อมูลดาราศาสตร์"
	elif phase == "compare":
		bridge.status.text = "เส้นผ่านศูนย์กลางเทียบโลก"
	elif phase == "end":
		bridge.status.text = "สำรวจครบทั้ง 6 จุดหมาย"
	if phase in ["free","gravity","solar"]:
		bridge.status.text = "เรียนรู้ด้วยตนเอง"
	result_back.visible = phase == "end"
	result_label.text = ("นักสำรวจดาวทอง" if mistakes == 0 else ("นักสำรวจดาวเงิน" if mistakes <= 3 else "นักสำรวจผู้มุ่งมั่น")) + "\n600 / 600 คะแนน" if phase == "end" else ""

func active_mission() -> void:
	phase = "active"
	stage = 0
	value = 0
	elapsed = 0.0
	notice = ""
	bridge.progress = 0.0
	bridge.completed = false
	bridge.planet.show()
	mission.ring.visible = mission.destination == 0
	set_lighting(1.0)
	speak(CLIPS[mission.destination])
	match mission.destination:
		0:
			prompt = "วงแหวนดาวเสาร์ประกอบด้วยอะไร?"
			set_choices("น้ำแข็ง / หิน","แก๊สล้วน","")
		1:
			prompt = "ขยะด้านขวา! โยกจอยขวาไปซ้ายหรือเลือกหลบซ้าย"
			set_choices("หลบซ้าย","หลบขวา","")
		2:
			value = 90
			moon_prompt()
		3:
			prompt = "สแกนขั้วดาวและเส้นศูนย์สูตรให้ครบ"
			set_choices("ขั้วดาว","เส้นศูนย์สูตร","")
		4:
			prompt = "ยานเอียงซ้าย! โยกจอยขวาไปขวา"
			set_choices("ปรับซ้าย","ปรับขวา","")
		5:
			prompt = "จัดพลังงาน 2 หน่วย: เครื่องมือและสื่อสาร"
			set_choices("เครื่องมือ","สื่อสาร","")

func moon_prompt() -> void:
	notice = "ดึงจอยขวาลง หรือกดลดความเร็ว"
	prompt = "ความเร็ว %d | ลงจอดเมื่อไม่เกิน 30" % value
	set_choices("ลดความเร็ว","ลงจอด","")

func wrong() -> void:
	mistakes += 1
	notice = "ลองใหม่ — "+("ดูค่าความเร็ว" if mission.destination == 2 else "อ่านคำแนะนำ")
	speak("retry")
	render_hud()

func complete_mission() -> void:
	if not mission.visited.has(mission.destination):
		mission.visited.append(mission.destination)
		mission.score += 100
	bridge.progress = 1.0
	bridge.completed = true
	phase = "success"
	notice = "ความรู้ที่ได้รับ"
	prompt = FACTS[mission.destination]
	set_choices("","","ภารกิจพิเศษ" if mission.visited.size()==6 else "เดินทางต่อ")
	speak("correct")

func accept(index: int) -> void:
	if operator_open:
		operator_action(index)
		return
	if phase == "start" and index in [0,1,3]:
		extra_modes.open_mode("free" if index==0 else ("gravity" if index==1 else "solar"))
		return
	if phase in ["free","gravity","solar"]:
		if enabled.has(index) or index==3:
			mission.idle = 0.0
			extra_modes.accept(index)
		return
	if index == 3 and choices[3] != "":
		mission.reset_session()
		return
	if not enabled.has(index):
		return
	mission.idle = 0.0
	notice = ""
	if phase == "end":
		mission.reset_session()
		return
	if phase == "start":
		phase = "boot"
		elapsed = 0.0
		prompt = "ตรวจสอบพลังงานและระบบนำทาง"
		set_choices("","","","")
		speak("boot")
		return
	if phase == "success":
		if mission.visited.size()==6:
			phase = "bonus"
			stage = 0
			finale.lens_on = false
			prompt = "เปิดเครื่องจำลองการบิดเบนแสง"
			notice = "หลุมดำและจานแก๊สร้อน (ภาพจำลอง)"
			set_choices("","","เปิดเครื่องมือ")
			speak("blackhole")
		else:
			phase = "warp"
			mission.selected = mission.destination+1
			mission.warp_active = true
			mission.warp_time = 0.0
			mission.portal.show()
			prompt = "เดินทางผ่านรูหนอนจำลอง"
			notice = "แนวคิดสมมติ ยังใช้เดินทางจริงไม่ได้"
			set_choices("","","","")
			speak("warp")
		return
	if phase == "bonus":
		if stage == 0:
			stage = 1
			finale.lens_on = true
			prompt = "แสงรอบหลุมดำโค้งเพราะอะไร?"
			notice = "สังเกตแถบแสงที่เปลี่ยนไป"
			set_choices("แรงโน้มถ่วง","ลมอวกาศ","")
			speak("lensing")
		elif index == 0:
			phase = "bonus_done"
			prompt = "แรงโน้มถ่วงทำให้เส้นทางแสงโค้ง"
			notice = "แสงที่ผ่านขอบฟ้าเหตุการณ์แล้วหนีออกมาไม่ได้"
			set_choices("","","เปรียบเทียบดาว")
		else:
			wrong()
		return
	if phase == "bonus_done":
		phase = "compare"
		finale.idx = 0
		finale.update_comparison()
		prompt = "เลือกดูดาวทั้ง 8 ดวงและดวงจันทร์"
		notice = "ขนาดโมเดลเทียบโลกตามเส้นผ่านศูนย์กลาง"
		set_choices("ดาวถัดไป","","คลังภาพ")
		speak("compare")
		return
	if phase == "compare":
		if index == 0:
			finale.step_comparison()
		else:
			phase = "gallery"
			gallery.idx = 0
			gallery.show_image()
			prompt = "ชมภาพจริงจาก NASA และ James Webb"
			notice = "เลือกภาพก่อนหน้า / ถัดไป หรือสรุปผล"
			set_choices("ก่อนหน้า","ภาพถัดไป","สรุปผล")
		return
	if phase == "gallery":
		if index == 0:
			gallery.step(-1)
		elif index == 1:
			gallery.step(1)
		else:
			phase = "end"
			prompt = "สำเร็จ! ส่งข้อมูลวิทยาศาสตร์กลับโลก"
			notice = "คะแนน %d / 600 | ลองใหม่ %d ครั้ง" % [mission.score,mistakes]
			set_choices("","","เล่นอีกครั้ง","")
			speak("finish")
		return
	if phase != "active":
		return
	match mission.destination:
		0:
			if stage == 0:
				if index != 0:
					wrong()
					return
				stage = 1
				bridge.progress = 0.5
				prompt = "ถูกต้อง! ยืนยันผลการวิเคราะห์วงแหวน"
				set_choices("","","ยืนยัน")
			else:
				complete_mission()
		1:
			if index != stage:
				wrong()
				return
			stage += 1
			mission.offset.x = -4.0 if stage == 1 else 4.0
			bridge.progress = float(stage)/2.0
			if stage == 2:
				complete_mission()
			else:
				prompt = "พบขยะด้านซ้าย! หลบอีกด้าน"
				notice = "โยกจอยขวา หรือเลือกปุ่มหลบ"
				set_choices("หลบซ้าย","หลบขวา","")
				speak("alert")
		2:
			if index == 0:
				value = maxi(0,value-30)
				bridge.progress = 0.8*float(90-value)/90.0
				moon_prompt()
			elif value <= 30:
				complete_mission()
			else:
				wrong()
		3:
			if stage == 0:
				value = value | (1 << index)
				bridge.progress = 0.25*float(int((value&1)!=0)+int((value&2)!=0))
				if value == 3:
					stage = 1
					prompt = "ขั้วดาวพบสัญญาณน้ำแข็งสูงกว่า เลือกจุดเก็บข้อมูล"
					set_choices("ขั้วดาว","เส้นศูนย์สูตร","")
				else:
					notice = "สแกนแล้ว 1 / 2 พื้นที่"
					set_choices("" if (value&1)!=0 else "ขั้วดาว","" if (value&2)!=0 else "เส้นศูนย์สูตร","")
			elif index == 0:
				complete_mission()
			else:
				wrong()
		4:
			if index != (1 if stage%2==0 else 0):
				wrong()
				return
			stage += 1
			bridge.progress = float(stage)/3.0
			mission.offset.x = 2.0 if stage%2==1 else -2.0
			if stage >= 3:
				complete_mission()
			else:
				prompt = "ยานเอียงขวา! ปรับซ้าย" if stage%2==1 else "ยานเอียงซ้าย! ปรับขวา"
				set_choices("ปรับซ้าย","ปรับขวา","")
		5:
			if stage == 0:
				if (value & (1<<index)) != 0:
					wrong()
					return
				value = value | (1<<index)
				bridge.progress = 0.3*float(int((value&1)!=0)+int((value&2)!=0))
				if value == 3:
					stage = 1
					prompt = "พลังงานพร้อมทั้งสองระบบ ส่งข้อมูลกลับโลก"
					set_choices("","","ส่งข้อมูล")
				else:
					prompt = "จัดพลังงานให้อีกระบบหนึ่ง"
					set_choices("เครื่องมือ","สื่อสาร","")
			else:
				complete_mission()

func default_action() -> void:
	if phase == "start" and not operator_open:
		accept(2)
		return
	if enabled.size() == 1:
		accept(enabled[0])
	else:
		notice = "เลือกปุ่มซ้ายหรือขวา"
		render_hud()

func tick(delta: float) -> void:
	pulse += delta
	science.pilot_input(mission.steering,delta)
	instrument_clock += delta
	if instrument_clock >= 0.1:
		science.update_instruments(instrument_clock)
		instrument_clock = 0.0
	destination_worlds.tick(delta)
	finale.tick(delta)
	gallery.tick()
	extra_modes.tick(delta)
	immersion.tick(delta)
	update_hazards(delta)
	if phase == "boot":
		elapsed += delta
		var t := clampf(elapsed/4.0,0.0,1.0)
		set_lighting(lerpf(0.16,1.0,t))
		for i in range(shutters.size()):
			shutters[i].position.x = (-1.0 if i==0 else 1.0)*lerpf(1.55,5.0,t)
		bridge.progress = t
		if t >= 1.0:
			for door in shutters:
				door.hide()
			active_mission()
	elif phase == "warp" and not mission.warp_active:
		active_mission()
	# Both available choices glow; single-action prompts use one arrow.
	for i in range(4):
		mission.buttons[i].material_override = mission.selected_mat if enabled.has(i) else mission.hud_mat
		mission.button_labels[i].modulate = Color("#b5f5ff") if enabled.has(i) else Color.WHITE
	arrow.visible = enabled.size()>0 and phase != "start"
	arrow2.visible = enabled.size()>1 and phase != "start"
	if arrow.visible:
		arrow.position = mission.buttons[enabled[0]].position+Vector3(0,0.30+sin(pulse*2.5)*0.025,0.03)
	if arrow2.visible:
		arrow2.position = mission.buttons[enabled[1]].position+Vector3(0,0.30+sin(pulse*2.5)*0.025,0.03)

	flight_ui.tick(delta)

func make_hazards() -> void:
	hazards = Node3D.new()
	add_child(hazards)
	var debris_mat: StandardMaterial3D = bridge.material(Color("#b5a79a"),0.3)
	for i in range(7):
		var piece := MeshInstance3D.new()
		var mesh := BoxMesh.new()
		mesh.size = Vector3(0.45+0.13*(i%3),0.32+0.15*(i%2),0.26+0.09*(i%4))
		piece.mesh = mesh
		piece.material_override = debris_mat
		piece.position = Vector3(float(i%3-1)*1.9,float(i%4-1)*1.2,-float(i%2)*2.2)
		piece.rotation_degrees = Vector3(i*17,i*39,i*23)
		hazards.add_child(piece)
	hazards.hide()

func update_hazards(delta: float) -> void:
	hazards.visible = phase == "active" and mission.destination == 1
	if hazards.visible:
		hazards.position = Vector3(5.5 if stage==0 else -5.5,3.2,-16.0)
		for piece in hazards.get_children():
			piece.rotate_y(delta*0.18)

func toggle_operator() -> void:
	if operator_open:
		operator_open = false
		voice.stream_paused = false
		immersion.music.stream_paused = false
		immersion.engine.stream_paused = false
		set_choices(saved_choices[0],saved_choices[1],saved_choices[2],saved_choices[3])
		mission.idle = 0.0
		return
	operator_open = true
	saved_choices = choices.duplicate()
	voice.stream_paused = true
	immersion.music.stream_paused = true
	immersion.engine.stream_paused = true
	immersion.effects.stop()
	set_choices("เล่นต่อ","เริ่มใหม่","เสียงประกอบ","จอ TV")
	render_hud()

func operator_action(index: int) -> void:
	match index:
		0:
			toggle_operator()
		1:
			operator_open = false
			voice.stream_paused = false
			immersion.music.stream_paused = false
			immersion.engine.stream_paused = false
			mission.reset_session()
		2:
			immersion.set_muted(not immersion.muted)
			render_hud()
		3:
			spectator.toggle()
			render_hud()

func operator_tick() -> void:
	arrow.hide()
	arrow2.hide()
	mission.heading.text = "โหมดเจ้าหน้าที่ / หยุดชั่วคราว"
	mission.info.text = spectator.url if spectator.active else (spectator.failure if spectator.failure != "" else "เล่นต่อ / รีเซ็ต / เสียง / จอ TV")
	mission.timer_label.text = "FPS %d (เป้าหมาย 72) | เสียง %s" % [Engine.get_frames_per_second(),"ปิด" if immersion.muted else "เปิด"]
	for i in range(4):
		mission.buttons[i].material_override = mission.selected_mat if enabled.has(i) else mission.hud_mat
	flight_ui.tick(0.0)
