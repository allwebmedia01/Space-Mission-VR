// Only verified, locally supplied MP3 files are enabled.
export const GUIDE_CAPTIONS={
  "guide_idle": "ยังมีเรื่องราวอีกมากมายรอให้คุณค้นพบ ลองเลือกดวงดาวที่สนใจ แล้วออกเดินทางกัน",
  "guide_reset": "หากต้องการกลับไปยังตำแหน่งเริ่มต้น ให้เลือกปุ่มคืนตำแหน่ง",
  "guide_select": "ใช้เคอร์เซอร์ชี้ไปยังดวงดาวที่ต้องการ แล้วกดไกเพื่อเริ่มการเดินทาง",
  "guide_speed": "เลือกระดับความเร็วที่เหมาะสมกับคุณ หากรู้สึกไม่สบายขณะเคลื่อนที่ สามารถลดความเร็วลงได้",
  "mode_compare": "สำรวจและเปรียบเทียบลักษณะของดวงดาวแต่ละดวง เพื่อค้นหาความเหมือนและความแตกต่างภายในระบบสุริยะ",
  "mode_explode": "คุณสามารถแยกชั้นโครงสร้างออกจากกัน เพื่อศึกษาความแตกต่างของแต่ละชั้นได้อย่างชัดเจน",
  "mode_interior": "เรากำลังเปิดเผยโครงสร้างภายในของดวงดาว แต่ละชั้นมีองค์ประกอบและคุณสมบัติแตกต่างกัน"
};
export const GUIDE_LEVELS={"guide_idle":0.6792,"guide_reset":0.7337,"guide_select":0.606,"guide_speed":0.861,"mode_compare":0.8551,"mode_explode":0.875,"mode_interior":0.788};
Object.assign(GUIDE_CAPTIONS,{"interior_0":"ภายในดวงอาทิตย์มีแก่นกลางที่เกิดปฏิกิริยานิวเคลียร์ฟิวชัน พลังงานจะเดินทางผ่านเขตแผ่รังสี และเขตพาความร้อน ก่อนแผ่ออกมาจากชั้นผิวที่เรามองเห็น","interior_1":"แม้ดาวพุธจะมีขนาดเล็ก แต่กลับมีแก่นโลหะขนาดใหญ่มาก เมื่อเทียบกับรัศมีของดาว โดยมีชั้นแมนเทิลและเปลือกหินอยู่ด้านนอก","interior_2":"นักวิทยาศาสตร์คาดว่าดาวศุกร์มีแก่นโลหะอยู่ภายใน ล้อมรอบด้วยแมนเทิลหินร้อนและเปลือกดาว คล้ายกับโครงสร้างพื้นฐานของโลก","interior_3":"โลกประกอบด้วยเปลือกโลก แมนเทิล แก่นโลกชั้นนอกที่เป็นโลหะเหลว และแก่นโลกชั้นในที่เป็นของแข็ง การเคลื่อนที่ของโลหะเหลวมีส่วนสำคัญในการสร้างสนามแม่เหล็กโลก","interior_4":"ดวงจันทร์มีแก่นโลหะขนาดเล็กเมื่อเทียบกับขนาดทั้งหมด ล้อมรอบด้วยแมนเทิลหินและเปลือกดวงจันทร์ ซึ่งสะท้อนถึงประวัติการก่อตัวในอดีต","interior_5":"ภายในดาวอังคารประกอบด้วยแก่นโลหะ แมนเทิล และเปลือกหิน นักวิทยาศาสตร์ศึกษาชั้นเหล่านี้ผ่านคลื่นไหวสะเทือนที่เดินทางภายในดาว","interior_6":"ลึกลงไปภายในดาวพฤหัสบดี ความดันมหาศาลทำให้ไฮโดรเจนมีสมบัติคล้ายโลหะ ส่วนบริเวณแก่นอาจเป็นส่วนผสมของธาตุหนักที่กระจายตัวอยู่ภายใน","interior_7":"ดาวเสาร์เป็นดาวเคราะห์ยักษ์แก๊สที่ไม่มีพื้นผิวแข็งชัดเจน ภายในประกอบด้วยไฮโดรเจนภายใต้ความดันสูง และคาดว่ามีบริเวณแก่นที่กระจายตัวอยู่ลึกลงไป","interior_8":"ดาวยูเรนัสเป็นดาวเคราะห์ยักษ์น้ำแข็ง ภายในคาดว่ามีของไหลร้อนหนาแน่นที่ประกอบด้วยน้ำ แอมโมเนีย และมีเทน ภายใต้ความดันสูงมาก","interior_9":"ใต้ชั้นบรรยากาศสีน้ำเงินของดาวเนปจูน คาดว่ามีชั้นของไหลหนาแน่นภายใต้ความดันสูง และบริเวณแก่นที่ประกอบด้วยหินและธาตุหนัก"});
Object.assign(GUIDE_LEVELS,{"interior_0":0.7261,"interior_1":0.7219,"interior_2":0.8204,"interior_3":0.7843,"interior_4":0.872,"interior_5":0.871,"interior_6":0.9204,"interior_7":0.9057,"interior_8":0.8974,"interior_9":0.8492});
export function createVoiceGuide({context,busy,play,now=()=>performance.now(),available=Object.keys(GUIDE_CAPTIONS)}){
 const allowed=new Set(available),seen=new Set(),visited=new Set();let pending=[],lastActivity=now(),lastEnd=now(),wasBusy=false;
 function activity(){lastActivity=now()}
 function cancel(){pending=[];activity()}
 function reset(){cancel();seen.clear();visited.clear();lastEnd=now();wasBusy=false}
 function request(id,valid=()=>true){
  if(!allowed.has(id)||seen.has(id)||pending.some(p=>p.id===id)||!context().enabled)return false;
  pending.push({id,valid,expires:now()+90000});return true;
 }
 function interior(body){if(body<0)return;const valid=s=>s.body===body&&s.layer===2;request('mode_interior',valid);request('interior_'+body,valid)}
 function arrive(body){if(body<0)return;visited.add(body);if(visited.size>=2)request('mode_compare',s=>s.body===body&&s.layer===0)}
 function tick(){
  const s=context(),t=now(),speaking=busy();
  if(wasBusy&&!speaking)lastEnd=t;
  wasBusy=speaking;
  if(!s.enabled){pending=[];return}
  pending=pending.filter(p=>p.expires>t&&p.valid(s)&&!seen.has(p.id));
  if(s.touring){pending=[];return}
  if(!s.ready||s.transition||speaking||t-lastEnd<1200)return;
  if(s.xr&&s.body<0&&t-lastActivity>=4000)request('guide_select',q=>q.xr&&q.body<0);
  if(t-lastActivity>=45000)request('guide_idle',q=>q.body===s.body&&q.layer===s.layer);
  const p=pending.shift();
  if(p&&p.valid(s)){seen.add(p.id);lastEnd=t;activity();play(p.id)}
 }
 return {activity,cancel,reset,request,arrive,interior,tick,has:id=>allowed.has(id)};
}
