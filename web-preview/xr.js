import * as THREE from 'three';
import {stickAxes,trackball,boundedDrift} from './xr-navigation.js?v=23';
/** WebXR uses a stationary tracked camera. Only the world moves within a bounded radius. */
export function setupXR({renderer,scene,camera,controls,overview,focus,bodies,button,choose,getState,setLayer,reset,playVoice,toggleMusic,onEnter,onExit}){
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');renderer.xr.setFramebufferScaleFactor(.85);
 const rig=new THREE.Group();scene.add(rig);rig.add(camera);
 const world=new THREE.Group();scene.add(world);world.add(overview,focus);
 const panel=new THREE.Group();scene.add(panel);panel.visible=false;
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;const ctx=canvas.getContext('2d');
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const board=new THREE.Mesh(new THREE.PlaneGeometry(.94,.94),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,toneMapped:false,side:THREE.DoubleSide}));board.renderOrder=100;panel.add(board);
 const tabCanvas=document.createElement('canvas');tabCanvas.width=512;tabCanvas.height=128;const tc=tabCanvas.getContext('2d');tc.fillStyle='#0c283e';tc.fillRect(0,0,512,128);tc.font='bold 42px sans-serif';tc.fillStyle='#bceff5';tc.textAlign='center';tc.fillText('☰  ข้อมูล / เมนู',256,80);
 const tabTex=new THREE.CanvasTexture(tabCanvas);tabTex.colorSpace=THREE.SRGBColorSpace;
 const tab=new THREE.Mesh(new THREE.PlaneGeometry(.38,.095),new THREE.MeshBasicMaterial({map:tabTex,transparent:true,depthTest:false,toneMapped:false,side:THREE.DoubleSide}));tab.renderOrder=101;scene.add(tab);tab.visible=false;
 let regions=[],active=false,signature='',needsPlacement=false,manualRotation=false,drift=new THREE.Vector3(),inputs=[],saved=null,lastButtons=new Map();
 function draw(){
  const s=getState(),sig=[s.selected,s.layer,s.voice,s.music,s.paused].join('|');if(sig===signature)return;signature=sig;regions=[];
  ctx.clearRect(0,0,1024,1024);ctx.fillStyle='rgba(6,22,35,.94)';ctx.fillRect(0,0,1024,1024);ctx.strokeStyle='#5faabf';ctx.lineWidth=5;ctx.strokeRect(4,4,1016,1016);
  function text(t,x,y,size=30,col='#dceff5'){ctx.font=size+'px sans-serif';ctx.fillStyle=col;ctx.fillText(t,x,y)}
  function box(x,y,w,h,label,fn,on=false){ctx.fillStyle=on?'#276375':'#15394c';ctx.fillRect(x,y,w,h);ctx.strokeStyle=on?'#d7be86':'#416c80';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);text(label,x+12,y+h*.64,29);regions.push({x,y,w,h,fn})}
  text('SOLAR SYSTEM / OBSERVATORY',34,55,32,'#85e3dc');text(s.selected<0?'ระบบสุริยะ':bodies[s.selected][0],34,113,45);
  const fact=s.selected<0?'เลือกดาวด้วยการชี้และกดไก หรือจีบนิ้ว':bodies[s.selected][9];
  const wrap=typeof Intl.Segmenter==='function'?new Intl.Segmenter('th',{granularity:'word'}):{segment:s=>Array.from(s,segment=>({segment}))};let line='',yy=160;ctx.font='30px sans-serif';for(const item of wrap.segment(fact)){if(ctx.measureText(line+item.segment).width>950&&line){text(line,34,yy,30);yy+=38;line=''}line+=item.segment}if(line)text(line,34,yy,30);
  for(let i=0;i<10;i++)box(34+(i%2)*483,255+Math.floor(i/2)*64,465,54,bodies[i][0],()=>choose(i),s.selected===i);
  ['ทั้งดวง','ระยะใกล้','โครงสร้าง','บรรยากาศ'].forEach((n,i)=>box(34+(i%2)*483,590+Math.floor(i/2)*64,465,54,n,()=>setLayer(i),s.layer===i&&s.selected>=0));
  box(34,728,465,56,'ภาพรวม',()=>choose(-1));box(517,728,465,56,'คืนตำแหน่ง',()=>{drift.set(0,0,0);reset()});
  box(34,796,465,56,s.voice?'หยุดบรรยาย':'ฟังความรู้',playVoice);box(517,796,465,56,s.music?'ปิดเสียงอวกาศ':'เปิดเสียงอวกาศ',toggleMusic);
  box(34,864,465,56,'ซ่อนแผงข้อมูล',()=>toggle());box(517,864,465,56,'ออกจาก VR',()=>renderer.xr.getSession()?.end());
  text('ชี้ดาว + ไกค้าง: หมุน | แป้นซ้าย: เลื่อน | แป้นขวา: ขึ้นลง/หมุน',34,975,28,'#9fbac8');texture.needsUpdate=true;
 }
 function placeUI(){
  const head=renderer.xr.getCamera();head.updateMatrixWorld(true);const q=head.getWorldQuaternion(new THREE.Quaternion()),p=head.getWorldPosition(new THREE.Vector3());
  panel.position.copy(p).add(new THREE.Vector3(.75,-.08,-1.38).applyQuaternion(q));panel.quaternion.copy(q);
  tab.position.copy(p).add(new THREE.Vector3(-.40,-.42,-1.04).applyQuaternion(q));tab.quaternion.copy(q);
 }
 function toggle(){if(!active)return;panel.visible=!panel.visible;if(panel.visible){placeUI();signature='';draw()}}
 function layout(){
  const s=getState();world.position.copy(drift);overview.position.set(0,-.5,-4.5);overview.scale.setScalar(.085);focus.position.set(0,0,s.layer===1?-4.0:-6.1);focus.scale.setScalar(.72);
 }
 function rayFor(node){
  node.updateMatrixWorld(true);const rc=new THREE.Raycaster();rc.ray.origin.setFromMatrixPosition(node.matrixWorld);rc.ray.direction.set(0,0,-1).transformDirection(node.matrixWorld);return rc;
 }
 function probe(node){
  const rc=rayFor(node);
  const ui=rc.intersectObjects(panel.visible?[board,tab]:[tab],false)[0];
  if(ui)return {rc,hit:ui,kind:'ui'};
  if(getState().selected<0){const h=rc.intersectObjects(overview.children,true).find(x=>x.object.userData.body!==undefined);if(h)return {rc,hit:h,kind:'body'}}
  else {const h=rc.intersectObjects(focus.children,true).find(x=>{let p=x.object;while(p&&p!==focus){if(!p.visible)return false;p=p.parent}return true});if(h)return {rc,hit:h,kind:'planet'}}
  return {rc,hit:null,kind:'none'};
 }
 function release(input){input.drag=false;input.previous=null;input.grab=null;input.lastVector=null}
 function begin(input){
  if(!active)return;
  const {rc,hit,kind}=probe(input.node);
  if(kind==='ui'){if(hit.object===tab)toggle();else if(hit.uv){const x=hit.uv.x*1024,y=(1-hit.uv.y)*1024;regions.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h)?.fn()}return}
  if(kind==='body'){choose(hit.object.userData.body);return}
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
  active=true;saved={pos:camera.position.clone(),quat:camera.quaternion.clone(),target:controls.target.clone()};
  onEnter?.();controls.enabled=false;camera.clearViewOffset();camera.position.set(0,0,0);camera.quaternion.identity();camera.updateProjectionMatrix();
  drift.set(0,0,0);layout();panel.visible=true;tab.visible=true;signature='';draw();needsPlacement=true;button.textContent='ออก VR';
 });
 renderer.xr.addEventListener('sessionend',()=>{
  active=false;panel.visible=tab.visible=false;world.position.set(0,0,0);overview.position.set(0,0,0);focus.position.set(0,0,0);overview.scale.setScalar(1);focus.scale.setScalar(1);
  inputs.forEach(i=>{release(i);i.cursor.visible=false});manualRotation=false;lastButtons.clear();controls.enabled=true;
  if(saved){camera.position.copy(saved.pos);camera.quaternion.copy(saved.quat);controls.target.copy(saved.target)}
  onExit?.();controls.update();support();
 });
 support();
 return {isActive:()=>active,isManualRotation:()=>active&&manualRotation,refresh:()=>{if(active){inputs.forEach(release);manualRotation=false;drift.set(0,0,0);layout();signature='';draw()}},tick:(dt)=>{
  if(!active)return;
  if(needsPlacement){placeUI();needsPlacement=false}
  const head=renderer.xr.getCamera(),q=head.getWorldQuaternion(new THREE.Quaternion()),p=head.getWorldPosition(new THREE.Vector3());
  const forward=new THREE.Vector3(0,0,-1).applyQuaternion(q);forward.y=0;if(forward.lengthSq()<.001)forward.set(0,0,-1);else forward.normalize();
  const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize();
  const move=new THREE.Vector3();
  for(const input of inputs){
   const source=input.source;if(!source||!input.node.visible){release(input);input.cursor.visible=false;continue}
   const pad=source.gamepad,press=!!pad?.buttons?.[5]?.pressed;const was=lastButtons.get(input);if(press&&!was)toggle();lastButtons.set(input,press);
   const stick=stickAxes(pad);
   if(getState().selected>=0&&!input.grab){
    if(source.handedness==='right'){move.y-=stick.y;const model=focus.children[0];if(model&&Math.abs(stick.x)>.001){model.rotateOnWorldAxis(new THREE.Vector3(0,1,0),-stick.x*.65*dt);manualRotation=true}}
    else{move.addScaledVector(right,stick.x);move.addScaledVector(forward,-stick.y)}
   }
   if(input.grab)rotateGrab(input);
   if(input.drag&&getState().selected>=0){
    const joint=source.hand?input.hand.joints?.['index-finger-tip']:null;
    const obj=joint?.visible?joint:input.node,point=obj.getWorldPosition(new THREE.Vector3());
    if(input.previous){const delta=point.clone().sub(input.previous).multiplyScalar(.8).clampLength(0,.35*dt);drift.add(delta).clampLength(0,1.5);world.position.copy(drift)}input.previous=point;
   }
   cursor(input);
  }
  // Moving the world in the opposite direction translates the viewpoint without changing tracked pose.
  if(move.lengthSq()>0){drift.copy(boundedDrift(drift,move.clampLength(0,1).multiplyScalar(-.40),dt));world.position.copy(drift)}
  tab.position.copy(p).add(new THREE.Vector3(-.40,-.42,-1.04).applyQuaternion(q));tab.quaternion.copy(q);
  draw();

 }};
}
