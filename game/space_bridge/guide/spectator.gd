extends Node
## Optional read-only local scoreboard. No remote commands or personal data.
const PORT := 8080
const PAGE = """<!doctype html><html lang="th"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Space Mission VR</title><style>
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 80% 0%,#12394a,#06121e 60%);color:#e6f5f7;font-family:system-ui,sans-serif;min-height:100vh;padding:5vw}header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #2e5364;padding-bottom:2vh;letter-spacing:.15em;color:#85d9da}main{display:grid;grid-template-columns:2fr 1fr;gap:5vw;align-items:center;min-height:55vh}h1{font-size:clamp(30px,5vw,100px);margin:.2em 0}p{font-size:clamp(18px,2vw,36px);line-height:1.5}.score{font-size:clamp(52px,10vw,180px);color:#7de9c2;font-weight:700;font-variant-numeric:tabular-nums}.muted{color:#93afbc}#steps{display:flex;gap:12px;flex-wrap:wrap}.step{flex:1;min-width:65px;padding:1em;background:#132b39;border-top:5px solid #37515f;text-align:center}.done{border-color:#7de9c2}.now{border-color:#ebc47d}footer{margin-top:3vh;color:#9bb4c1} @media(max-width:650px){main{grid-template-columns:1fr}}
</style><header><b>SPACE MISSION / OBSERVATORY</b><span id="online">เชื่อมต่อ...</span></header><main><section><div class="muted" id="phase"></div><h1 id="title">ภารกิจพิชิตจักรวาล</h1><p id="prompt">กำลังเชื่อมต่อยาน</p><p id="notice" class="muted"></p></section><section><div class="muted">คะแนนนักสำรวจ</div><div class="score" id="score">000</div><p>/ 600 คะแนน</p></section></main><div id="steps"></div><footer>ติดตามภารกิจสด • หน้าจอนี้แสดงผลเท่านั้น • ไม่มีข้อมูลส่วนบุคคล</footer><script>
const names=['ดาวเสาร์','โลก','ดวงจันทร์','ดาวอังคาร','ดาวพฤหัสบดี','ดาวเนปจูน'];const el=id=>document.getElementById(id);async function poll(){try{const r=await fetch('/state',{cache:'no-store'});if(!r.ok)throw Error();const s=await r.json();el('online').textContent='LIVE';el('phase').textContent=s.phase_label;el('title').textContent=s.title;el('prompt').textContent=s.prompt;el('notice').textContent=s.notice;el('score').textContent=String(s.score).padStart(3,'0');el('steps').replaceChildren(...names.map((n,i)=>{const d=document.createElement('div');d.className='step'+(s.visited.includes(i)?' done':s.destination===i&&s.phase==='active'?' now':'');d.textContent=n;return d}));}catch(e){el('online').textContent='ขาดการเชื่อมต่อ';}finally{setTimeout(poll,1000)}}poll();
</script></html>"""
var guide: Node3D
var server := TCPServer.new()
var peers: Array[Dictionary] = []
var active := false
var url := ""
var failure := ""
func _ready() -> void:
	guide = get_parent()
func start(loopback: bool = false) -> bool:
	if active:
		return true
	failure = ""
	var bind_ip := "127.0.0.1" if loopback else ""
	for ip in IP.get_local_addresses():
		if loopback:
			break
		if ip.begins_with("192.168.") or ip.begins_with("10.") or (ip.begins_with("172.") and int(ip.get_slice(".",1))>=16 and int(ip.get_slice(".",1))<=31):
			bind_ip = ip
			break
	if bind_ip == "":
		failure = "ไม่พบเครือข่าย LAN"
		return false
	var err := server.listen(PORT,bind_ip)
	if err != OK:
		failure = "เปิดพอร์ต 8080 ไม่สำเร็จ"
		return false
	active = true
	url = "http://%s:%d" % [bind_ip,PORT]
	return true
func stop() -> void:
	for item in peers:
		item.peer.disconnect_from_host()
	peers.clear()
	server.stop()
	active = false
	url = ""
func toggle() -> void:
	if active:
		stop()
	else:
		start()
func snapshot() -> Dictionary:
	var phase: String = guide.phase
	var label: String = {"start":"พร้อมเริ่ม","free":"สำรวจอิสระ","gravity":"ห้องทดลองแรงโน้มถ่วง","solar":"ภารกิจดวงอาทิตย์","boot":"เปิดระบบยาน","active":"ภารกิจสำรวจ","success":"ภารกิจสำเร็จ","warp":"เดินทาง","bonus":"ภารกิจพิเศษ","bonus_done":"ภารกิจพิเศษ","compare":"ห้องเรียนระบบสุริยะ","gallery":"คลังภาพ","end":"สรุปผล"}.get(phase,"สำรวจ")
	return {"phase":phase,"phase_label":"หยุดชั่วคราว" if guide.operator_open else label,"title":guide.mission.heading.text,"prompt":guide.prompt,"notice":guide.notice,"score":guide.mission.score,"destination":guide.mission.destination,"visited":guide.mission.visited.duplicate()}
func response(path: String,method: String) -> PackedByteArray:
	var body := ""
	var status := "200 OK"
	var content_type := "text/html; charset=utf-8"
	if method != "GET":
		status = "405 Method Not Allowed"
		body = "Read only"
	elif path=="/state":
		content_type = "application/json; charset=utf-8"
		body = JSON.stringify(snapshot())
	elif path=="/":
		body = PAGE
	else:
		status = "404 Not Found"
		body = "Not found"
	var bytes := body.to_utf8_buffer()
	var header := ("HTTP/1.1 "+status+"\r\nContent-Type: "+content_type+"\r\nContent-Length: "+str(bytes.size())+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n").to_utf8_buffer()
	header.append_array(bytes)
	return header
func _process(delta: float) -> void:
	if not active:
		return
	if server.is_connection_available() and peers.size()<4:
		var p := server.take_connection()
		peers.append({"peer":p,"age":0.0,"data":PackedByteArray(),"out":PackedByteArray(),"offset":0})
	for i in range(peers.size()-1,-1,-1):
		var item := peers[i]
		var p: StreamPeerTCP = item.peer
		item.age += delta
		p.poll()
		var close: bool = item.age>3.0 or p.get_status()!=StreamPeerTCP.STATUS_CONNECTED
		if not close and item.out.is_empty() and p.get_available_bytes()>0:
			var size := mini(p.get_available_bytes(),4096)
			var chunk := p.get_data(size)
			if chunk[0]==OK:
				var buf: PackedByteArray = item.data
				buf.append_array(chunk[1])
				item.data = buf
				var req: String = buf.get_string_from_utf8()
				if req.contains("\r\n\r\n") and buf.size()<=4096:
					var first := req.get_slice("\r\n",0).split(" ")
					if first.size()>=2:
						item.out = response(first[1],first[0])
					else:
						close = true
				elif buf.size()>4096:
					close = true
		if not close and not item.out.is_empty():
			var payload: PackedByteArray = item.out
			var sent := p.put_partial_data(payload.slice(item.offset))
			if sent[0]==OK:
				item.offset += sent[1]
				close = item.offset>=payload.size()
			else:
				close = true
		if close:
			p.disconnect_from_host()
			peers.remove_at(i)

func _exit_tree() -> void:
	stop()
