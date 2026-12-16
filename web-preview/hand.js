// Optional local webcam inference. Frames are never uploaded.
let detector=null, stream=null, running=false, loading=false, generation=0, lastVideo=-1, lastDetect=0, prev=null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2});
export function createHandInput({button,video,status,onMove,onRotate,onZoom,onReset}){
 const set=(s)=>status.textContent=s;
 function stop(){generation++;running=false;loading=false;prev=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.hidden=true;button.textContent='เปิดควบคุมมือ';button.setAttribute('aria-pressed','false');set('กล้องปิดอยู่')}
 async function start(){
  if(loading||running){stop();return}
  if(!navigator.mediaDevices?.getUserMedia){set('อุปกรณ์นี้ไม่รองรับการเปิดกล้อง');return}
  loading=true;const id=++generation;button.textContent='ยกเลิกการเปิดกล้อง';set('ขออนุญาตกล้องและโหลดโมเดล…');
  try{
   const st=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'},audio:false});
   if(id!==generation){st.getTracks().forEach(t=>t.stop());return}
   stream=st;video.srcObject=st;await video.play();if(id!==generation)return;
   if(!detector){const {FilesetResolver,HandLandmarker}=await import('./vendor/vision/vision_bundle.js');const files=await FilesetResolver.forVisionTasks('./vendor/vision/wasm');detector=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./vendor/vision/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.55,minTrackingConfidence:.55});}
   if(id!==generation)return;
   loading=false;running=true;video.hidden=false;button.textContent='ปิดควบคุมมือ';button.setAttribute('aria-pressed','true');set('จีบนิ้วแล้วลาก · สองมือหมุน/ซูม');requestAnimationFrame(tick)
  }catch(e){if(id!==generation)return;stop();set('เปิดกล้องหรือโมเดลไม่สำเร็จ: '+(e.name||'Error'))}
 }
 function tick(t){
  if(!running)return;
  if(t-lastDetect>=66&&video.readyState>=2&&video.currentTime!==lastVideo){
   lastDetect=t;lastVideo=video.currentTime;
   try{const r=detector.detectForVideo(video,t), hands=r.landmarks.filter(h=>dist(h[4],h[8])<dist(h[0],h[9])*.36);
    if(hands.length===1){const p=midpoint(hands[0][4],hands[0][8]);const size=dist(hands[0][0],hands[0][9]);if(prev?.n===1)onMove((prev.p.x-p.x)*1.5,(prev.p.y-p.y)*1.5,(prev.size-size)*1.5);prev={n:1,p,size};set('มือเดียว: ลอยตัว')}
    else if(hands.length===2){const centers=hands.map(h=>midpoint(h[4],h[8])).sort((a,b)=>a.x-b.x);const d=dist(...centers),a=Math.atan2(centers[1].y-centers[0].y,centers[1].x-centers[0].x),p=midpoint(...centers);if(prev?.n===2){onZoom((d-prev.d)*3);onRotate((prev.p.x-p.x)*3,(prev.p.y-p.y)*3,a-prev.a)}prev={n:2,d,a,p};set('สองมือ: หมุนและซูมดาว')}
    else{prev=null;set(r.landmarks.length?'จีบนิ้วโป้งกับนิ้วชี้เพื่อควบคุม':'ยกมือให้อยู่ในภาพ')}
   }catch(e){stop();set('ตรวจจับมือไม่สำเร็จ');return}
  }
  requestAnimationFrame(tick)
 }
 button.addEventListener('click',start);window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden&&(running||loading))stop()});return {stop};
}
