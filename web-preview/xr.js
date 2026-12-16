import * as THREE from 'three';
import {stickAxes,trackball,boundedDrift} from './xr-navigation.js?v=23';
/** WebXR uses a stationary tracked camera. Only the world moves within a bounded radius. */
export function setupXR({renderer,scene,camera,controls,overview,focus,bodies,button,choose,getState,setLayer,setStructure,reset,playVoice,toggleMusic,toggleEnergy,toggleNearby,toggleOrbits,toggleScale,toggleVisual,togglePause,toggleLight,toggleSatellites,toggleStorm,toggleSpatial,toggleEclipse,openMuseum,museumHit,museumSpot,toggleOuter,toggleTour,toggleExhibit,nextVisitor,activity,onEnter,onExit}){
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');renderer.xr.setFramebufferScaleFactor(.78);
 const rig=new THREE.Group();scene.add(rig);rig.add(camera);
 const world=new THREE.Group();scene.add(world);world.add(overview,focus);
 const panel=new THREE.Group();scene.add(panel);panel.visible=false;
 const logo=new Image();logo.src="assets/logo.webp";logo.onload=()=>{signature="";if(active)draw()};document.fonts.load("700 35px Sarabun").then(()=>{signature="";if(active)draw()}).catch(()=>{});
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;const ctx=canvas.getContext('2d');
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const board=new THREE.Mesh(new THREE.PlaneGeometry(.94,.94),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,side:THREE.DoubleSide}));board.renderOrder=100;panel.add(board);
 const tabCanvas=document.createElement('canvas');tabCanvas.width=512;tabCanvas.height=128;const tc=tabCanvas.getContext('2d');tc.fillStyle='rgba(23,65,91,.78)';tc.fillRect(0,0,512,128);tc.font='bold 42px sans-serif';tc.fillStyle='#bceff5';tc.textAlign='center';tc.fillText('☰  ข้อมูล / เมนู',256,80);
 const tabTex=new THREE.CanvasTexture(tabCanvas);tabTex.colorSpace=THREE.SRGBColorSpace;
 const tab=new THREE.Mesh(new THREE.PlaneGeometry(.38,.095),new THREE.MeshBasicMaterial({map:tabTex,transparent:true,depthTest:false,toneMapped:false,side:THREE.DoubleSide}));tab.renderOrder=101;scene.add(tab);tab.visible=false;
 const cc=document.createElement("canvas");cc.width=1024;cc.height=180;const ct=cc.getContext("2d"),captionTex=new THREE.CanvasTexture(cc);captionTex.colorSpace=THREE.SRGBColorSpace;const captionPlane=new THREE.Mesh(new THREE.PlaneGeometry(1.24,.218),new THREE.MeshBasicMaterial({map:captionTex,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));captionPlane.visible=false;captionPlane.renderOrder=103;scene.add(captionPlane);let previousCaption="";
 let regions=[],active=false,signature='',needsPlacement=false,manualRotation=false,panelTarget=1,panelAlpha=1,drift=new THREE.Vector3(),inputs=[],saved=null,lastButtons=new Map();
 let sciencePage=false,museumPage=false;function draw(){
  const s=getState(),sig=[s.selected,s.layer,s.voice,s.music,s.paused,s.caption,s.structureNames,s.structureChoice,s.structureSpread,s.energySound,s.nearbyBodies,s.orbitLines,s.orbitMode,s.energyVisual,s.sunLightMode,s.satelliteMode,s.stormMode,s.spatialSound,s.eclipseKind,sciencePage,museumPage,s.museumId,s.museumTitle,s.touring,s.exhibitMode,s.outerMode].join('|');if(sig===signature)return;signature=sig;regions=[];
  ctx.clearRect(0,0,1024,1024);
  function rounded(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
  const glass=ctx.createLinearGradient(0,0,1024,1024);glass.addColorStop(0,'rgba(34,82,112,.80)');glass.addColorStop(.52,'rgba(9,27,46,.85)');glass.addColorStop(1,'rgba(32,31,59,.78)');
  rounded(7,7,1010,1010,42);ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle='rgba(183,233,251,.65)';ctx.lineWidth=3;ctx.stroke();
  rounded(18,18,988,988,34);ctx.strokeStyle='rgba(192,233,255,.13)';ctx.lineWidth=2;ctx.stroke();
  const shine=ctx.createLinearGradient(0,22,0,225);shine.addColorStop(0,'rgba(220,249,255,.15)');shine.addColorStop(1,'rgba(220,249,255,0)');rounded(22,22,980,210,32);ctx.fillStyle=shine;ctx.fill();
  function text(t,x,y,size=30,col='#e6f4fa',bold=false){ctx.font=(bold?'700 ':'400 ')+size+'px Sarabun, sans-serif';ctx.fillStyle=col;ctx.fillText(t,x,y)}
  function box(x,y,w,h,label,fn,on=false){rounded(x,y,w,h,12);ctx.fillStyle=on?'rgba(73,157,177,.58)':'rgba(152,204,230,.12)';ctx.fill();ctx.strokeStyle=on?'#e7cc8a':'rgba(166,219,240,.36)';ctx.lineWidth=2;ctx.stroke();text(label,x+14,y+h*.69,30,'#effaff',on);regions.push({x,y,w,h,fn})}
  if(logo.complete&&logo.naturalWidth){ctx.drawImage(logo,33,28,108,108)}
  text('ศูนย์วิทยาศาสตร์เพื่อการศึกษานครสวรรค์',160,60,35,'#fff0cb',true);
  text('กรมส่งเสริมการเรียนรู้ • กระทรวงศึกษาธิการ',160,100,28,'#d6e9f4');
  ctx.fillStyle='rgba(186,225,240,.28)';ctx.fillRect(34,151,956,2);
  text(s.museumId?s.museumTitle:s.selected<0?'ระบบสุริยะ':bodies[s.selected][0],34,201,39,'#f3faff',true);box(740,164,250,49,s.paused?'เล่นวงโคจร':'หยุดวงโคจร',togglePause,s.paused);
  const fact=s.museumId?s.museumFact:s.selected<0?'เลือกดาวด้วยการชี้และกดไก หรือจีบนิ้ว':bodies[s.selected][9];
  const wrap=typeof Intl.Segmenter==='function'?new Intl.Segmenter('th',{granularity:'word'}):{segment:s=>Array.from(s,segment=>({segment}))};let line='',yy=238;ctx.font='28px Sarabun, sans-serif';for(const item of wrap.segment(fact)){if(ctx.measureText(line+item.segment).width>950&&line){text(line,34,yy,28);yy+=35;line=''}line+=item.segment}if(line)text(line,34,yy,28);
  if(museumPage||s.museumId){for(let j=0;j<s.museumTopics.length;j++){const d=s.museumTopics[j];box(34+(j%2)*483,325+Math.floor(j/2)*55,465,47,d[1],()=>openMuseum(d[0]),s.museumId===d[0])}box(34,608,465,48,"จุดเรียนรู้",()=>museumSpot());box(517,608,465,48,"แถบวัตถุ",toggleOuter,s.outerMode);box(34,664,465,48,s.touring?"หยุดทัวร์":"เริ่มทัวร์",toggleTour,s.touring);box(517,664,465,48,"รีเซ็ตนิทรรศการ",toggleExhibit,s.exhibitMode);box(34,720,465,48,"ผู้ชมคนถัดไป",()=>{museumPage=false;nextVisitor()});box(517,720,465,48,"กลับระบบสุริยะ",()=>{museumPage=false;choose(-1)})}else if(sciencePage){box(34,325,465,54,"แสงตามดวงอาทิตย์",toggleLight,s.sunLightMode);box(517,325,465,54,"ดวงจันทร์บริวาร",toggleSatellites,s.satelliteMode);box(34,389,465,54,"ภาพการไหลของเมฆ",toggleStorm,s.stormMode);box(517,389,465,54,"เสียงตามทิศ / ระยะ",toggleSpatial,s.spatialSound);box(34,453,948,54,["สาธิตอุปราคา: ปิด","สุริยุปราคา","จันทรุปราคา"][s.eclipseKind],toggleEclipse,!!s.eclipseKind);box(34,513,948,45,"พิพิธภัณฑ์จักรวาล / ทัวร์",()=>{museumPage=true});box(34,565,465,48,"กลับเมนูดาว",()=>{sciencePage=false});box(517,565,465,48,"ภาพพลังงาน",toggleVisual,s.energyVisual);}else if(s.selected>=0&&s.layer===2){const d=bodies[s.selected];text('โครงสร้างภายใน • แบบจำลองไม่ใช่มาตราส่วนจริง',34,335,28,'#b9dce9');for(let j=0;j<d[10].length;j++){box(34+(j%2)*483,350+Math.floor(j/2)*65,465,55,d[10][j],()=>setStructure(s.structureChoice===j?-1:j),s.structureChoice===j)}box(34,486,465,54,'ทุกชั้น',()=>setStructure(-1),s.structureChoice<0);box(517,486,465,54,s.structureSpread>0?'รวมชั้น':'แยกชั้น',()=>setStructure('spread'),s.structureSpread>0);box(34,552,465,54,s.structureNames?'ซ่อนชื่อชั้น':'แสดงชื่อชั้น',()=>setStructure('toggle'),s.structureNames);box(517,552,465,54,'เลือกดาวอื่น',()=>choose(-1))}else for(let i=0;i<10;i++)box(34+(i%2)*483,325+Math.floor(i/2)*58,465,49,bodies[i][0],()=>choose(i),s.selected===i);
  if(!museumPage&&!s.museumId)['ทั้งดวง','ระยะใกล้','โครงสร้าง','บรรยากาศ'].forEach((n,i)=>box(34+(i%2)*483,628+Math.floor(i/2)*60,465,50,n,()=>setLayer(i),s.layer===i&&s.selected>=0));
  if(!museumPage&&!s.museumId)box(34,752,465,52,'ภาพรวม',()=>choose(-1));if(!museumPage&&!s.museumId)box(517,752,465,52,'คืนตำแหน่ง',()=>{drift.set(0,0,0);reset()});
  box(34,814,465,52,s.voice?'หยุดบรรยาย':'ฟังความรู้',playVoice);box(517,814,465,52,s.music?'ปิดเสียงอวกาศ':'เปิดเสียงอวกาศ',toggleMusic);
  box(34,876,465,52,'ซ่อนแผงข้อมูล',()=>toggle());box(517,876,465,52,'ออกจาก VR',()=>renderer.xr.getSession()?.end());
  box(34,937,180,48,'เสียง',toggleEnergy,s.energySound);box(222,937,180,48,'ดาวอื่น',toggleNearby,s.nearbyBodies);box(410,937,180,48,'วงโคจร',toggleOrbits,s.orbitLines);box(598,937,180,48,s.orbitMode==='scientific'?'AU':'ย่อระยะ',toggleScale,s.orbitMode==='scientific');box(786,937,204,48,sciencePage?'เมนูดาว':'ปรากฏการณ์',()=>{sciencePage=!sciencePage},sciencePage);texture.needsUpdate=true;
 }
 function placeUI(){
  const head=renderer.xr.getCamera();head.updateMatrixWorld(true);const q=head.getWorldQuaternion(new THREE.Quaternion()),p=head.getWorldPosition(new THREE.Vector3());
  panel.position.copy(p).add(new THREE.Vector3(.75,-.08,-1.38).applyQuaternion(q));panel.quaternion.copy(q);
  tab.position.copy(p).add(new THREE.Vector3(-.40,-.42,-1.04).applyQuaternion(q));tab.quaternion.copy(q);
 }
 function toggle(){if(!active)return;panelTarget=panelTarget?0:1;if(panelTarget){panel.visible=true;placeUI();signature='';draw()}else inputs.forEach(i=>i.panelGrab=null)}
 function layout(){
  const s=getState();world.position.copy(drift);overview.position.set(0,-.5,-4.5);overview.scale.setScalar(.085);focus.position.set(0,0,s.layer===1?-4.0:-6.1);focus.scale.setScalar(.72);
 }
 function rayFor(node){
  node.updateMatrixWorld(true);const rc=new THREE.Raycaster();rc.ray.origin.setFromMatrixPosition(node.matrixWorld);rc.ray.direction.set(0,0,-1).transformDirection(node.matrixWorld);return rc;
 }
 function probe(node){
  const rc=rayFor(node);rc.camera=renderer.xr.getCamera();
  const ui=rc.intersectObjects(panelTarget&&panel.visible?[board,tab]:[tab],false)[0];
  if(ui)return {rc,hit:ui,kind:'ui'};
  const isVisible=(o,root)=>{for(let p=o;p;p=p.parent){if(!p.visible||p.userData.nonInteractive)return false;if(p===root)return true}return false};
  const mh=museumHit?.(rc);if(mh)return {rc,hit:mh,kind:'hotspot'};const hits=[];
  if(overview.visible)hits.push(...rc.intersectObjects(overview.children,true).filter(h=>h.object.userData.body!==undefined&&isVisible(h.object,overview)).map(hit=>({rc,hit,kind:'body'})));
  if(focus.visible)hits.push(...rc.intersectObjects(focus.children,true).filter(h=>isVisible(h.object,focus)).map(hit=>({rc,hit,kind:'planet'})));
  hits.sort((a,b)=>a.hit.distance-b.hit.distance);if(hits.length)return hits[0];
  return {rc,hit:null,kind:'none'};
 }
 function release(input){input.drag=false;input.previous=null;input.grab=null;input.lastVector=null;input.panelGrab=null}
 function begin(input){
  if(!active)return;activity?.();
  const {rc,hit,kind}=probe(input.node);
  if(kind==='ui'){if(hit.object===tab)toggle();else if(hit.uv){const x=hit.uv.x*1024,y=(1-hit.uv.y)*1024;if(y<151&&!inputs.some(i=>i.panelGrab)){input.panelGrab={distance:hit.distance,offset:panel.position.clone().sub(hit.point)}}else regions.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h)?.fn()}return}
  if(kind==='hotspot'){museumSpot(hit.object.userData.hotspot);return}if(kind==='body'){choose(hit.object.userData.body);return}
  if(kind==='planet'&&!inputs.some(i=>i.grab)){
   const model=focus.children[0];if(!model)return;
   const center=model.getWorldPosition(new THREE.Vector3()),radius=2.55*focus.scale.x*model.scale.x;
   input.grab=model;input.lastVector=trackball(rc.ray,center,radius);manualRotation=true;
   return;
  }
  if(kind==='none'&&input.source?.hand&&getState().selected>=0){input.drag=true;input.previous=null}
 }
 function rotateGrab(input){
  const obj=input.grab;if(!obj||obj.parent!==focus){release(input);return}
  const center=obj.getWorldPosition(new THREE.Vector3()),v=trackball(rayFor(input.node).ray,center,2.55*focus.scale.x*obj.scale.x);
  if(input.lastVector){
   const q=new THREE.Quaternion().setFromUnitVectors(input.lastVector,v);
   // Clamp sudden tracking jumps. Apply the world-space rotation in the parent frame.
   const angle=2*Math.acos(THREE.MathUtils.clamp(q.w,-1,1));if(angle>.20)q.slerp(new THREE.Quaternion(),1-.20/angle);
   const parentQ=focus.getWorldQuaternion(new THREE.Quaternion());obj.quaternion.premultiply(parentQ.clone().invert().multiply(q).multiply(parentQ)).normalize();
  }
  input.lastVector=v;
 }
 function cursor(input){
  const {rc,hit,kind}=probe(input.node),distance=hit?Math.min(hit.distance,10):3;
  input.line.scale.z=distance/4;
  input.cursor.position.copy(rc.ray.at(distance,new THREE.Vector3()));
  input.cursor.scale.setScalar(THREE.MathUtils.clamp(distance*.008,.010,.055));
  input.cursor.material.color.set(input.grab?0xffca75:kind==='planet'||kind==='body'?0x91f5cd:kind==='ui'?0xb2f4ff:0x638997);
  input.cursor.visible=!!input.source&&input.node.visible;
 }

 for(let i=0;i<2;i++){
  const node=renderer.xr.getController(i);rig.add(node);
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-4)]),new THREE.LineBasicMaterial({color:0x83e7e1,transparent:true,opacity:.7}));node.add(line);line.visible=false;
  const grip=renderer.xr.getControllerGrip(i);rig.add(grip);
  const hand=renderer.xr.getHand(i);rig.add(hand);
  const marker=new THREE.Mesh(new THREE.SphereGeometry(.017,12,8),new THREE.MeshBasicMaterial({color:0x8cebe3}));node.add(marker);marker.visible=false;
  const pointer=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:0x83e7e1,depthTest:false}));pointer.renderOrder=102;pointer.visible=false;scene.add(pointer);const input={node,grip,hand,line,marker,cursor:pointer,source:null,drag:false,previous:null,grab:null,lastVector:null};inputs.push(input);
  node.addEventListener('connected',e=>{input.source=e.data;line.visible=marker.visible=true});
  node.addEventListener('disconnected',()=>{input.source=null;release(input);line.visible=marker.visible=pointer.visible=false});
  node.addEventListener('selectstart',()=>begin(input));
  node.addEventListener('selectend',()=>release(input));
  node.addEventListener('squeezestart',()=>{if(active&&getState().selected>=0&&!input.source?.hand){input.drag=true;input.previous=null}});
  node.addEventListener('squeezeend',()=>{input.drag=false;input.previous=null});
 }
 async function support(){
  if(!navigator.xr){button.disabled=true;button.textContent='VR ไม่รองรับ';return false}
  try{const ok=await navigator.xr.isSessionSupported('immersive-vr');button.disabled=!ok;button.textContent=ok?'Enter VR':'VR ไม่รองรับ';return ok}catch{button.disabled=true;button.textContent='VR ไม่รองรับ';return false}
 }
 button.addEventListener('click',async()=>{
  if(active){await renderer.xr.getSession()?.end();return}
  if(!navigator.xr)return;
  try{const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking','bounded-floor']});await renderer.xr.setSession(session)}
  catch(e){button.textContent='ลองเข้า VR ใหม่';button.title=e.message}
 });
 renderer.xr.addEventListener('sessionstart',()=>{
  active=true;renderer.xr.setFoveation?.(.7);const session=renderer.xr.getSession();if(session?.supportedFrameRates&&Array.from(session.supportedFrameRates).includes(72))session.updateTargetFrameRate?.(72).catch(()=>{});saved={pos:camera.position.clone(),quat:camera.quaternion.clone(),target:controls.target.clone()};
  onEnter?.();controls.enabled=false;camera.clearViewOffset();camera.position.set(0,0,0);camera.quaternion.identity();camera.updateProjectionMatrix();
  drift.set(0,0,0);layout();panel.visible=true;panelTarget=panelAlpha=1;board.material.opacity=1;tab.visible=true;signature='';draw();needsPlacement=true;button.textContent='ออก VR';
 });
 renderer.xr.addEventListener('sessionend',()=>{
  active=false;panel.visible=tab.visible=captionPlane.visible=false;
  world.position.set(0,0,0);overview.position.set(0,0,0);focus.position.set(0,0,0);overview.scale.setScalar(1);focus.scale.setScalar(1);
  inputs.forEach(i=>{release(i);i.cursor.visible=false});manualRotation=false;lastButtons.clear();controls.enabled=true;
  if(saved){camera.position.copy(saved.pos);camera.quaternion.copy(saved.quat);controls.target.copy(saved.target)}
  onExit?.();controls.update();support();
 });
 support();
 return {resetPanel:()=>{if(active){museumPage=sciencePage=false;panelTarget=panelAlpha=1;panel.visible=true;placeUI();signature="";draw()}},isActive:()=>active,isManualRotation:()=>active&&manualRotation,refresh:()=>{if(active){inputs.forEach(release);manualRotation=false;drift.set(0,0,0);layout();signature='';draw()}},tick:(dt)=>{
  if(!active)return;
  if(needsPlacement){placeUI();needsPlacement=false}panelAlpha=THREE.MathUtils.lerp(panelAlpha,panelTarget,Math.min(1,dt*13));board.material.opacity=panelAlpha;panel.visible=panelTarget>0||panelAlpha>.015;
  const head=renderer.xr.getCamera(),q=head.getWorldQuaternion(new THREE.Quaternion()),p=head.getWorldPosition(new THREE.Vector3());
  const forward=new THREE.Vector3(0,0,-1).applyQuaternion(q);forward.y=0;if(forward.lengthSq()<.001)forward.set(0,0,-1);else forward.normalize();
  const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize();
  const move=new THREE.Vector3();
  for(const input of inputs){
   const source=input.source;if(!source||!input.node.visible){release(input);input.cursor.visible=false;continue}
   const pad=source.gamepad,press=!!pad?.buttons?.[5]?.pressed;const was=lastButtons.get(input);if(press&&!was)toggle();lastButtons.set(input,press);
   const stick=stickAxes(pad);if(stick.lengthSq()>.001||press)activity?.();
   if(getState().selected>=0&&!input.grab&&!input.panelGrab){
    if(source.handedness==='right'){move.y-=stick.y;const model=focus.children[0];if(model&&Math.abs(stick.x)>.001){model.rotateOnWorldAxis(new THREE.Vector3(0,1,0),-stick.x*.65*dt);manualRotation=true}}
    else{move.addScaledVector(right,stick.x);move.addScaledVector(forward,-stick.y)}
   }
   if(input.grab)rotateGrab(input);if(input.panelGrab){const rc=rayFor(input.node);const target=rc.ray.at(input.panelGrab.distance,new THREE.Vector3()).add(input.panelGrab.offset);const relative=target.sub(p).clampLength(.65,2.2);panel.position.lerp(p.clone().add(relative),Math.min(1,dt*18));panel.quaternion.copy(q)}
   if(input.drag&&!input.panelGrab&&getState().selected>=0){
    const joint=source.hand?input.hand.joints?.['index-finger-tip']:null;
    const obj=joint?.visible?joint:input.node,point=obj.getWorldPosition(new THREE.Vector3());
    if(input.previous){const delta=point.clone().sub(input.previous).multiplyScalar(.8).clampLength(0,.35*dt);drift.add(delta).clampLength(0,1.5);world.position.copy(drift)}input.previous=point;
   }
   cursor(input);
  }
  // Moving the world in the opposite direction translates the viewpoint without changing tracked pose.
  if(move.lengthSq()>0){drift.copy(boundedDrift(drift,move.clampLength(0,1).multiplyScalar(-.40),dt));world.position.copy(drift)}
  tab.position.copy(p).add(new THREE.Vector3(-.40,-.42,-1.04).applyQuaternion(q));tab.quaternion.copy(q);
  const caption=getState().caption||"";captionPlane.visible=!!caption;if(caption){captionPlane.position.copy(p).add(new THREE.Vector3(0,-.48,-1.65).applyQuaternion(q));captionPlane.quaternion.copy(q);if(caption!==previousCaption){previousCaption=caption;ct.clearRect(0,0,1024,180);ct.fillStyle="rgba(6,19,32,.82)";ct.beginPath();ct.roundRect(8,8,1008,164,20);ct.fill();ct.font="36px Sarabun,sans-serif";ct.fillStyle="#edfaff";ct.textAlign="center";let line="",yy=50;const words=typeof Intl.Segmenter==="function"?new Intl.Segmenter("th",{granularity:"word"}).segment(caption):Array.from(caption,segment=>({segment}));for(const {segment} of words){if(ct.measureText(line+segment).width>960&&line){ct.fillText(line,512,yy);yy+=42;line=""}line+=segment}if(line)ct.fillText(line,512,yy);captionTex.needsUpdate=true}}else previousCaption="";
  draw();

 }};
}
