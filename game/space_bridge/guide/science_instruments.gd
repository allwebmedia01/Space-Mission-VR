extends Node3D
## Live science instruments, illustrative data rather than measured telemetry.
var guide: Node3D
var bridge: Node3D
var panel: Node3D
var title_label: Label3D
var data_label: Label3D
var foot: Label3D
var bars: Array[MeshInstance3D] = []
var captions: Array[Label3D] = []
var background: StandardMaterial3D
var bright: StandardMaterial3D
var gold: StandardMaterial3D
var target: Node3D
var target_ring: MeshInstance3D
var target_dot: MeshInstance3D
var tick_time := 0.0
var pilot_charge := 0.0
var last_stage := -1
var last_destination := -1
var last_phase := ""
var needs_neutral := false

func _ready() -> void:
	guide = get_parent()
	bridge = guide.bridge
	background = bridge.material(Color("#081a22"),0.0,true)
	bright = bridge.material(Color("#62e9cd"),0.0,true)
	gold = bridge.material(Color("#ffd17b"),0.0,true)
	panel = Node3D.new()
	add_child(panel)
	panel.position = Vector3(1.92,2.08,-2.80)
	# World-space instrument, not a head-locked overlay.
	panel.rotation_degrees.y = -12.0
	box_local(panel,Vector3.ZERO,Vector3(1.35,0.81,0.065),background)
	box_local(panel,Vector3(0,0.38,0.04),Vector3(1.26,0.012,0.015),bright)
	title_label = label_local(panel,Vector3(0,0.29,0.041),"",35,0.0024)
	data_label = label_local(panel,Vector3(0,0.10,0.041),"",32,0.0020)
	foot = label_local(panel,Vector3(0,-0.31,0.041),"ข้อมูลจำลองเพื่อการเรียนรู้",23,0.0017)
	for i in range(2):
		var y := -0.07-float(i)*0.13
		captions.append(label_local(panel,Vector3(-0.40,y,0.042),"",25,0.00165))
		box_local(panel,Vector3(0.20,y,0.04),Vector3(0.63,0.046,0.012),bridge.trim)
		bars.append(box_local(panel,Vector3(-0.115,y,0.052),Vector3(0.63,0.044,0.012),bright if i==0 else gold))
	target = Node3D.new()
	add_child(target)
	target.position = Vector3(0,3,-22)
	target_ring = MeshInstance3D.new()
	var ring := TorusMesh.new()
	ring.inner_radius = 1.62
	ring.outer_radius = 1.69
	ring.rings = 48
	ring.ring_segments = 6
	target_ring.mesh = ring
	target_ring.rotation_degrees.x = 90.0
	target_ring.material_override = bright
	target.add_child(target_ring)
	target_dot = box_local(target,Vector3.ZERO,Vector3(0.14,0.14,0.12),gold)
	target.hide()
	panel.hide()

func box_local(parent: Node3D, pos: Vector3, size: Vector3, mat: Material) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	n.mesh = mesh
	n.material_override = mat
	parent.add_child(n)
	n.position = pos
	return n

func label_local(parent: Node3D,pos: Vector3,words: String,fs: int,pixel: float) -> Label3D:
	var l := Label3D.new()
	l.font = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
	l.text = words
	l.font_size = fs
	l.pixel_size = pixel
	l.modulate = Color("#d4f7ee")
	l.outline_size = 0
	parent.add_child(l)
	l.position = pos
	return l

func meter(i: int, fraction: float, caption: String) -> void:
	var p := clampf(fraction,0.0,1.0)
	bars[i].scale.x = maxf(p,0.001)
	bars[i].position.x = -0.115+0.315*p
	captions[i].text = caption

func update_instruments(delta: float) -> void:
	tick_time += delta
	var d: int = guide.mission.destination
	var active: bool = guide.phase == "active"
	panel.visible = active or guide.phase == "success"
	target.visible = active and d in [1,2,4]
	if not panel.visible:
		return
	var stage: int = guide.stage
	var val: int = guide.value
	match d:
		0:
			title_label.text = "เครื่องวิเคราะห์วงแหวน"
			data_label.text = "หลักฐาน: น้ำแข็ง หิน และฝุ่น"
			meter(0,0.82,"น้ำแข็ง")
			meter(1,0.25,"หิน / ฝุ่น")
		1:
			title_label.text = "เรดาร์ขยะอวกาศ"
			data_label.text = "เอียงจอยขวาเพื่อหลบ"
			meter(0,pilot_charge,"หลบหลีก")
			meter(1,float(stage)/2.0,"เส้นทาง")
			target.position = Vector3(5.5 if stage==0 else -5.5,3.2,-19)
			target_ring.material_override = gold
		2:
			title_label.text = "ระบบลงจอด"
			data_label.text = "ความเร็ว %d | ปลอดภัย ≤ 30" % val
			meter(0,float(val)/90.0,"ความเร็ว")
			meter(1,pilot_charge,"แรงเบรก")
			target.position = Vector3(-6,0.25,-20)
			target_ring.material_override = bright if val<=30 else gold
		3:
			title_label.text = "เครื่องสำรวจน้ำแข็ง"
			data_label.text = "เปรียบเทียบสัญญาณสองพื้นที่"
			meter(0,0.83 if (val&1)!=0 else 0.0,"ขั้วดาว")
			meter(1,0.18 if (val&2)!=0 else 0.0,"ศูนย์สูตร")
		4:
			title_label.text = "ระบบรักษาเสถียรภาพ"
			data_label.text = "แก้สัญญาณจำลองด้วยจอยขวา"
			meter(0,pilot_charge,"ปรับแก้")
			meter(1,float(stage)/3.0,"เสถียร")
			target.position = Vector3(-4.0 if stage%2==0 else 4.0,3,-23)
			target_ring.material_override = gold
		5:
			title_label.text = "ระบบจัดสรรพลังงาน"
			data_label.text = "จ่ายพลังงานทั้งสองระบบ"
			meter(0,1.0 if (val&1)!=0 else 0.0,"เครื่องมือ")
			meter(1,1.0 if (val&2)!=0 else 0.0,"สื่อสาร")
	target_ring.scale = Vector3.ONE*(1.0+sin(tick_time*2.0)*0.035)

func pilot_input(axis: Vector2, delta: float) -> void:
	var d: int = guide.mission.destination
	if guide.phase != last_phase or d != last_destination or guide.stage != last_stage:
		pilot_charge = 0.0
		needs_neutral = axis.length()>0.25
		last_phase = guide.phase
		last_destination = d
		last_stage = guide.stage
	if axis.length()<0.2:
		needs_neutral = false
	if guide.phase != "active" or needs_neutral or not d in [1,2,4]:
		return
	var wanted := 0.0
	var action := 0
	match d:
		1:
			action = guide.stage
			wanted = -axis.x if action==0 else axis.x
		2:
			action = 0
			if guide.value<=30:
				return
			wanted = -axis.y
		4:
			action = 1 if guide.stage%2==0 else 0
			wanted = axis.x if action==1 else -axis.x
	if wanted>0.55:
		pilot_charge = minf(1.0,pilot_charge+minf(delta,0.1)/0.75)
	else:
		pilot_charge = maxf(0.0,pilot_charge-minf(delta,0.1)*1.8)
	if pilot_charge>=0.999:
		pilot_charge = 0.0
		needs_neutral = true
		guide.accept(action)
