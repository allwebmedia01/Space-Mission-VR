import {arrivalProfile} from './arrival-profile.js?v=52';
import * as THREE from 'three';
import {stickAxes,trackball,boundedDrift,MOVE_SPEEDS,movementRadius,smoothVelocity,safeTranslation,precisionFactor,comfortStrength,stepViewTurn,pivotViewRig} from './xr-navigation.js?v=52';
/** WebXR uses a stationary tracked camera. Only the world moves within a bounded radius. */
export function setupXR({renderer,scene,camera,controls,overview,focus,bodies,button,previewButton,previewMove,choose,getState,setLayer,setStructure,reset,playVoice,toggleMusic,toggleEnergy,toggleNearby,toggleOrbits,toggleScale,toggleVisual,togglePause,toggleLight,toggleStorm,toggleSpatial,toggleEclipse,toggleFreeMove,changeMoveSpeed,togglePrecision,toggleComfort,toggleTour,toggleExhibit,nextVisitor,activity,onEnter,onExit}){
 renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local');renderer.xr.setFramebufferScaleFactor(.78);
 const rig=new THREE.Group();scene.add(rig);rig.add(camera);
 const vignette=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{strength:{value:0}},vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"uniform float strength;varying vec2 vUv;void main(){float r=length((vUv-.5)*2.);gl_FragColor=vec4(0.,0.,0.,strength*smoothstep(.42,1.14,r));}",transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));vignette.frustumCulled=false;vignette.visible=false;vignette.renderOrder=90;vignette.raycast=()=>{};scene.add(vignette);
 const world=new THREE.Group();scene.add(world);world.add(overview,focus);
 const journeyVeil=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{opacity:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float opacity;void main(){gl_FragColor=vec4(0.018,0.035,0.055,opacity);}',transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));journeyVeil.frustumCulled=false;journeyVeil.visible=false;journeyVeil.renderOrder=200;journeyVeil.raycast=()=>{};scene.add(journeyVeil);let journeyActive=false;const journeyOffset=new THREE.Vector3();
 function setJourney(alpha,offset){journeyActive=true;journeyOffset.set(...offset);journeyVeil.material.uniforms.opacity.value=alpha;journeyVeil.visible=alpha>.001;world.position.copy(drift).add(journeyOffset)}
 function clearJourney(){journeyActive=false;journeyVeil.visible=false;journeyOffset.set(0,0,0);world.position.copy(drift)}
 const panel=new THREE.Group();scene.add(panel);panel.visible=false;
 const logo=new Image();logo.src="assets/logo.webp";logo.onload=()=>{signature="";if(active)draw()};document.fonts?.load?.("700 35px Sarabun")?.then(()=>{signature="";if(active)draw()}).catch(()=>{});
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=1024;const ctx=canvas.getContext('2d');
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const board=new THREE.Mesh(new THREE.PlaneGeometry(.84,.84),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,side:THREE.DoubleSide}));board.renderOrder=100;panel.add(board);
 const tabCanvas=document.createElement('canvas');tabCanvas.width=256;tabCanvas.height=256;const tc=tabCanvas.getContext('2d');
 function paintTab(open){tc.clearRect(0,0,256,256);tc.beginPath();tc.roundRect(12,12,232,232,66);tc.fillStyle='#172434';tc.fill();tc.strokeStyle='#8099b5';tc.lineWidth=3;tc.stroke();tc.strokeStyle='#e4eefb';tc.lineWidth=9;tc.lineCap='round';if(open){tc.beginPath();tc.moveTo(94,128);tc.lineTo(162,128);tc.stroke()}else{for(const y of [94,128,162]){tc.beginPath();tc.moveTo(87,y);tc.lineTo(169,y);tc.stroke()}}}
 paintTab(false);
 const tabTex=new THREE.CanvasTexture(tabCanvas);tabTex.colorSpace=THREE.SRGBColorSpace;
 const tab=new THREE.Mesh(new THREE.PlaneGeometry(.12,.12),new THREE.MeshBasicMaterial({map:tabTex,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,side:THREE.DoubleSide}));tab.renderOrder=101;panel.add(tab);tab.visible=false;
 const defaultPanelOffset=new THREE.Vector3(.73,-.08,-1.48),panelOffset=defaultPanelOffset.clone();
 function rememberPanel(p,q){panelOffset.copy(panel.position).sub(p).applyQuaternion(q.clone().invert())}
 function dragPanel(target,p,q){const rel=target.clone().sub(p).applyQuaternion(q.clone().invert());rel.x=THREE.MathUtils.clamp(rel.x,-1.25,1.25);rel.y=THREE.MathUtils.clamp(rel.y,-.85,.85);rel.z=THREE.MathUtils.clamp(rel.z,-2.2,-.75);panel.position.copy(rel.applyQuaternion(q).add(p));panel.quaternion.copy(q);rememberPanel(p,q)}
 let preview=false,previewDrag=null,previewHover=-1;const previewEuler=new THREE.Euler(0,0,0,'YXZ'),previewRay=new THREE.Raycaster();
 const headCamera=()=>preview?camera:renderer.xr.getCamera();
 let regions=[],active=false,signature='',needsPlacement=false,manualRotation=false,panelTarget=1,panelAlpha=1,drift=new THREE.Vector3(),inputs=[],saved=null,lastButtons=new Map();
 let page='explore',lookMode=true,viewYaw=0,viewPitch=0;const lookButtons=new Map();const motionVelocity=new THREE.Vector3(),motionGoal=new THREE.Vector3(),planetCenter=new THREE.Vector3();
 function draw(){
  const s=getState();if(s.selected>=0&&page==='home')page='explore';
  const sig=[page,s.selected,s.layer,s.voice,s.music,s.paused,s.structureNames,s.structureChoice,s.structureSpread,s.energySound,s.nearbyBodies,s.orbitLines,s.orbitMode,s.energyVisual,s.sunLightMode,s.stormMode,s.spatialSound,s.eclipseKind,s.freeMove,s.moveSpeedIndex,s.precisionMove,s.comfortVignette,lookMode,s.touring,s.exhibitMode].join('|');if(sig===signature)return;signature=sig;regions=[];
  ctx.clearRect(0,0,1024,1024);
  function rounded(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
  function text(t,x,y,size=32,col='#f2f5fa',bold=false,max=948){ctx.font=(bold?'700 ':'400 ')+size+'px Sarabun,sans-serif';ctx.fillStyle=col;ctx.fillText(t,x,y,max)}
  function box(x,y,w,h,label,fn,on=false){rounded(x,y,w,h,20);ctx.fillStyle=on?'#dce9f7':'rgba(184,205,226,.12)';ctx.fill();if(!on){ctx.strokeStyle='rgba(200,220,240,.13)';ctx.lineWidth=1.5;ctx.stroke()}text(label,x+20,y+h*.65,Math.min(40,Math.max(30,h*.48)),on?'#132335':'#eef4fa',on,w-40);regions.push({x,y,w,h,fn})}
  function heading(t,y){text(t,38,y,25,'#a5b9c9',true)}
  function wrapText(str,y,size=29,maxLines=4){ctx.font=size+'px Sarabun,sans-serif';const words=typeof Intl.Segmenter==='function'?new Intl.Segmenter('th',{granularity:'word'}).segment(str):Array.from(str,segment=>({segment}));let row='',n=0;for(const {segment} of words){if(ctx.measureText(row+segment).width>948&&row){if(n===maxLines-1){text(row+'…',38,y+n*37,size,'#cfdae6');return}text(row,38,y+n*37,size,'#cfdae6');n++;row=''}row+=segment}if(row)text(row,38,y+n*37,size,'#cfdae6')}

  // V6: a dedicated spatial home/planet selector, not a desktop panel.
  if(page==='planets'||(s.selected<0&&page!=='settings')){
   const planetPage=page==='planets';
   rounded(8,8,1008,1008,44);ctx.fillStyle='rgba(14,23,36,.96)';ctx.fill();ctx.strokeStyle='rgba(190,210,235,.26)';ctx.lineWidth=2;ctx.stroke();
   if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,165,29,83,83);text('ศูนย์วิทยาศาสตร์เพื่อการศึกษานครสวรรค์',263,56,32,'#f5f5f1',true,710);text('กรมส่งเสริมการเรียนรู้ · กระทรวงศึกษาธิการ',263,89,25,'#b6c6d5',false,710);text('SOLAR SYSTEM OBSERVATORY',263,119,20,'#9cb1c8',false,710);ctx.fillStyle='#7d93ad';ctx.fillRect(462,132,100,4);
   if(planetPage){
    text('เลือกดาว',48,220,49,'#f4f7fc',true);
    for(let i=0;i<bodies.length;i++){box(48+(i%2)*470,258+Math.floor(i/2)*99,454,86,bodies[i][0],()=>{page='explore';choose(i);signature='';draw()},s.selected===i)}
    box(48,800,454,78,'กลับ',()=>{page='explore';signature='';draw()});box(518,800,454,78,'ระบบสุริยะ',()=>{page='explore';choose(-1)});
   }else{
    text('สำรวจระบบสุริยะ',48,240,50,'#f4f7fc',true);
    text('เลือกดาว หรือเริ่มการเดินทาง',48,300,32,'#a9bbd0');
    box(48,365,924,108,'เริ่มสำรวจ',()=>{toggle()},true);
    box(48,491,924,108,'เลือกดาวเคราะห์',()=>{page='planets';signature='';draw()});
    box(48,617,924,108,s.touring?'หยุดทัวร์':'ทัวร์ระบบสุริยะ',toggleTour,s.touring);
    box(48,757,454,78,'ฟังคำแนะนำ',playVoice,s.voice);box(518,757,454,78,'ตั้งค่า',()=>{page='settings';signature='';draw()});
   }
   box(48,900,454,72,'ซ่อนเมนู',toggle);box(518,900,454,72,preview?'ออกจาก Preview':'ออกจาก VR',()=>preview?exitPreview():renderer.xr.getSession()?.end());
   texture.needsUpdate=true;return;
  }
  const glass=ctx.createLinearGradient(0,0,1024,1024);glass.addColorStop(0,'rgba(34,49,65,.94)');glass.addColorStop(1,'rgba(12,21,33,.94)');rounded(8,8,1008,1008,36);ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle='rgba(209,226,242,.38)';ctx.lineWidth=2;ctx.stroke();
  if(logo.complete&&logo.naturalWidth)ctx.drawImage(logo,165,29,83,83);
  text('ศูนย์วิทยาศาสตร์เพื่อการศึกษานครสวรรค์',263,63,32,'#f5f5f1',true,710);text('กรมส่งเสริมการเรียนรู้  ·  กระทรวงศึกษาธิการ',263,101,25,'#b6c6d5',false,710);ctx.strokeStyle='#9ebbc8';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(464,133);ctx.lineTo(560,133);ctx.stroke();
  ['สำรวจดาว','ตั้งค่า'].forEach((n,i)=>{const k=['explore','settings'][i];box(38+i*480,154,468,62,n,()=>{page=k;signature='';draw()},page===k)});
  const title=page==='settings'?'การตั้งค่า':s.selected<0?'ระบบสุริยะ':bodies[s.selected][0];
  text(title,38,284,54,'#fff',true);
  if(page==='explore'){
   if(s.selected>=0){text(bodies[s.selected][1],38,322,25,'#9cb1c8',true);wrapText(bodies[s.selected][9],374,36,2)}
   if(s.selected>=0&&s.layer===2){
    heading('โครงสร้างภายใน',440);const d=bodies[s.selected];for(let j=0;j<d[10].length;j++)box(38+(j%2)*480,454+Math.floor(j/2)*60,468,54,d[10][j],()=>setStructure(s.structureChoice===j?-1:j),s.structureChoice===j);
    box(38,574,468,54,'ทุกชั้น',()=>setStructure(-1),s.structureChoice<0);box(518,574,468,54,s.structureSpread>0?'รวมชั้น':'แยกชั้น',()=>setStructure('spread'),s.structureSpread>0);
    box(38,634,468,54,s.structureNames?'ซ่อนชื่อชั้น':'แสดงชื่อชั้น',()=>setStructure('toggle'),s.structureNames);box(518,634,468,54,'เลือกดาวอื่น',()=>choose(-1));

   }else{
    heading('เลือกมุมมอง',456);
    ['ทั้งดวง','ระยะใกล้','โครงสร้าง','บรรยากาศ'].forEach((n,i)=>box(38+(i%2)*480,475+Math.floor(i/2)*96,468,82,n,()=>setLayer(i),s.layer===i));
    box(38,686,948,92,'เลือกดาวเคราะห์อื่น',()=>{page='planets';signature='';draw()});
   }
   if(s.layer===2){['ทั้งดวง','ระยะใกล้','โครงสร้าง','บรรยากาศ'].forEach((n,i)=>box(38+i*240,735,228,61,n,()=>setLayer(i),s.layer===i))}
  }else{
   heading('ภาพและการสำรวจ',323);
   const controlsList=[['ดาวรอบข้าง',toggleNearby,s.nearbyBodies],['วงโคจร',toggleOrbits,s.orbitLines],['แสงดวงอาทิตย์',toggleLight,s.sunLightMode],['ภาพพลังงาน',toggleVisual,s.energyVisual],['การไหลของเมฆ',toggleStorm,s.stormMode],['เสียงพลังงาน',toggleEnergy,s.energySound],['เสียงตามทิศ',toggleSpatial,s.spatialSound],[s.orbitMode==='scientific'?'ระยะ AU':'ระยะย่อ',toggleScale,s.orbitMode==='scientific'],[s.paused?'เล่นวงโคจร':'หยุดวงโคจร',togglePause,s.paused],[s.freeMove?'ลอยตัวอิสระ':'ลอยตัวระยะสั้น',toggleFreeMove,s.freeMove],['เคลื่อนละเอียด',togglePrecision,s.precisionMove],['ลดขอบมุมมอง',toggleComfort,s.comfortVignette]];
   controlsList.forEach((d,i)=>box(38+(i%2)*480,337+Math.floor(i/2)*45,468,40,...d));
   box(38,610,468,48,['อุปราคา: ปิด','สุริยุปราคา','จันทรุปราคา'][s.eclipseKind],toggleEclipse,!!s.eclipseKind);box(518,610,468,48,lookMode?'จอยขวา: หันมอง':'จอยขวา: เลื่อน/หมุน',toggleLookMode,lookMode);
   box(38,667,135,49,'−',()=>changeMoveSpeed(-1));text('ความเร็ว '+MOVE_SPEEDS[s.moveSpeedIndex].toFixed(2)+' m/s',205,700,29,'#d1e9ec',true,610);box(851,667,135,49,'+',()=>changeMoveSpeed(1));heading('นิทรรศการ',748);box(38,758,308,48,s.touring?'หยุดทัวร์':'เริ่มทัวร์',toggleTour,s.touring);box(358,758,308,48,'รีเซ็ตอัตโนมัติ',toggleExhibit,s.exhibitMode);box(678,758,308,48,'ผู้ชมคนถัดไป',()=>{page='explore';nextVisitor()});
  }
  ctx.fillStyle='rgba(210,226,239,.15)';ctx.fillRect(38,825,948,2);
  box(38,846,308,60,'ภาพรวม',()=>{page='explore';choose(-1)});box(358,846,308,60,s.voice?'หยุดบรรยาย':'ฟังความรู้',playVoice,s.voice);box(678,846,308,60,'คืนตำแหน่ง',()=>{drift.set(0,0,0);reset()});
  box(38,921,308,60,s.music?'เสียง: เปิด':'เสียง: ปิด',toggleMusic,s.music);box(358,921,308,60,'ซ่อนแผง',toggle);box(678,921,308,60,preview?'ออก Preview':'ออก VR',()=>preview?exitPreview():renderer.xr.getSession()?.end());
  texture.needsUpdate=true;
 }
 function placeUI(){
  const head=headCamera();head.updateMatrixWorld(true);const q=head.getWorldQuaternion(new THREE.Quaternion()),p=head.getWorldPosition(new THREE.Vector3());
  panel.position.copy(p).add(panelOffset.clone().applyQuaternion(q));panel.quaternion.copy(q);
  
 }
 function toggle(){if(!active)return;panelTarget=panelTarget?0:1;paintTab(!!panelTarget);tabTex.needsUpdate=true;if(panelTarget){signature='';draw()}else inputs.forEach(i=>i.panelGrab=null);activity?.()}
 function toggleLookMode(){lookMode=!lookMode;signature='';draw();activity?.()}
 function resetLook(){viewYaw=viewPitch=0;rig.position.set(0,0,0);rig.quaternion.identity();if(preview){previewEuler.set(0,0,0);camera.quaternion.identity()}rig.updateMatrixWorld(true);needsPlacement=true}
 function layout(){
  const s=getState();world.position.copy(drift);overview.position.set(0,-.5,-4.5);overview.scale.setScalar(.085);focus.position.set(0,s.layer===0?arrivalProfile(s.selected).y:0,s.layer===1?-4.0:s.layer===2?-6.1:-arrivalProfile(s.selected).vr);focus.scale.setScalar(.72);
 }
 const reusableRay=new THREE.Raycaster();const bodyTargets=[],focusTargets=[];
 function collectPickable(root,out,bodyOnly){out.length=0;function walk(o){if(!o.visible||o.userData.nonInteractive)return;if((o.isMesh||o.isSprite)&&(!bodyOnly||o.userData.body!==undefined))out.push(o);for(const c of o.children)walk(c)}walk(root);return out}
 function rayFor(node){
  node.updateMatrixWorld(true);const rc=reusableRay;rc.ray.origin.setFromMatrixPosition(node.matrixWorld);rc.ray.direction.set(0,0,-1).transformDirection(node.matrixWorld);return rc;
 }
 function probe(node){return probeRay(rayFor(node))}
 function probeRay(rc){
  rc.camera=headCamera();
  const ui=rc.intersectObjects(panelTarget&&panelAlpha>.65?[tab,board]:[tab],false)[0];
  if(ui)return {rc,hit:ui,kind:'ui'};
  const isVisible=(o,root)=>{for(let p=o;p;p=p.parent){if(!p.visible||p.userData.nonInteractive)return false;if(p===root)return true}return false};
  const hits=[];
  if(overview.visible)hits.push(...rc.intersectObjects(collectPickable(overview,bodyTargets,true),false).filter(h=>h.object.userData.body!==undefined&&isVisible(h.object,overview)).map(hit=>({rc,hit,kind:'body'})));
  if(focus.visible)hits.push(...rc.intersectObjects(collectPickable(focus,focusTargets,false),false).filter(h=>isVisible(h.object,focus)).map(hit=>({rc,hit,kind:'planet'})));
  hits.sort((a,b)=>a.hit.distance-b.hit.distance);if(hits.length)return hits[0];
  return {rc,hit:null,kind:'none'};
 }
 function release(input){input.drag=false;input.previous=null;input.grab=null;input.lastVector=null;input.panelGrab=null}
 function begin(input){
  if(!active||journeyActive)return;activity?.();
  const {rc,hit,kind}=probe(input.node);
  if(kind==='ui'){if(hit.object===tab)toggle();else if(hit.uv){const x=hit.uv.x*1024,y=(1-hit.uv.y)*1024;if(y<151&&!inputs.some(i=>i.panelGrab)){input.panelGrab={distance:hit.distance,offset:panel.position.clone().sub(hit.point)}}else regions.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h)?.fn()}return}
  if(kind==='body'){choose(hit.object.userData.body);return}
  if(kind==='planet'&&!inputs.some(i=>i.grab)){
   const model=focus.children[0];if(!model)return;
   const center=model.getWorldPosition(new THREE.Vector3()),radius=2.55*focus.scale.x*model.scale.x;
   input.grab=model;input.lastVector=trackball(rc.ray,center,radius);manualRotation=true;
   return;
  }
  if(kind==='none'&&input.source?.hand){input.drag=true;input.previous=null}
 }
 function rotateGrab(input){
  const obj=input.grab;if(!obj||obj.parent!==focus){release(input);return}
  const center=obj.getWorldPosition(new THREE.Vector3()),v=trackball(rayFor(input.node).ray,center,2.55*focus.scale.x*obj.scale.x);
  if(input.lastVector){
   const q=new THREE.Quaternion().setFromUnitVectors(input.lastVector,v);
   // Clamp sudden tracking jumps. Apply the world-space rotation in the parent frame.
   const angle=2*Math.acos(THREE.MathUtils.clamp(q.w,-1,1));if(angle>.12)q.slerp(new THREE.Quaternion(),1-.12/angle);
   const parentQ=focus.getWorldQuaternion(new THREE.Quaternion());obj.quaternion.premultiply(parentQ.clone().invert().multiply(q).multiply(parentQ)).normalize();
  }
  input.lastVector=v;
 }
 function cursor(input){
  const {rc,hit,kind}=probe(input.node),distance=hit?Math.min(hit.distance,10):3;
  input.hoverBody=kind==="body"?hit.object.userData.body:-1;input.line.scale.z=distance/4;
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
  node.addEventListener('squeezestart',()=>{if(active&&!input.source?.hand){input.drag=true;input.previous=null}});
  node.addEventListener('squeezeend',()=>{input.drag=false;input.previous=null});
 }
 async function support(){
  if(!navigator.xr){button.disabled=true;button.textContent='VR ไม่รองรับ';return false}
  try{const ok=await navigator.xr.isSessionSupported('immersive-vr');button.disabled=!ok;button.textContent=ok?'Enter VR':'VR ไม่รองรับ';return ok}catch{button.disabled=true;button.textContent='VR ไม่รองรับ';return false}
 }
 button.addEventListener('click',async()=>{
  if(preview)exitPreview();else if(active){await renderer.xr.getSession()?.end();return}
  if(!navigator.xr)return;
  try{const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','hand-tracking','bounded-floor']});await renderer.xr.setSession(session)}
  catch(e){button.textContent='ลองเข้า VR ใหม่';button.title=e.message}
 });
 function enterView(){
  active=true;lookMode=true;panelOffset.copy(defaultPanelOffset);page='explore';resetLook(); saved={pos:camera.position.clone(),quat:camera.quaternion.clone(),target:controls.target.clone(),fov:camera.fov};onEnter?.();controls.enabled=false;camera.clearViewOffset();camera.position.set(0,0,0);camera.quaternion.identity();if(preview)camera.fov=80;camera.updateProjectionMatrix();
  drift.set(0,0,0);motionVelocity.set(0,0,0);layout();panel.visible=true;panelTarget=panelAlpha=1;board.visible=true;board.material.opacity=1;tab.visible=true;paintTab(true);tabTex.needsUpdate=true;signature='';draw();needsPlacement=true;
 }
 renderer.xr.addEventListener('sessionstart',()=>{
  active=true;renderer.xr.setFoveation?.(.7);const session=renderer.xr.getSession();if(session?.supportedFrameRates&&Array.from(session.supportedFrameRates).includes(72))session.updateTargetFrameRate?.(72).catch(()=>{});enterView();button.textContent='ออก VR';
 });
 function leaveView(){
  active=false;clearJourney();resetLook();lookButtons.clear();vignette.visible=false;vignette.material.uniforms.strength.value=0;panel.visible=tab.visible=false;
  motionVelocity.set(0,0,0);world.position.set(0,0,0);overview.position.set(0,0,0);focus.position.set(0,0,0);overview.scale.setScalar(1);focus.scale.setScalar(1);
  inputs.forEach(i=>{release(i);i.cursor.visible=false});manualRotation=false;lastButtons.clear();controls.enabled=true;
  if(saved){camera.fov=saved.fov;camera.updateProjectionMatrix();camera.position.copy(saved.pos);camera.quaternion.copy(saved.quat);controls.target.copy(saved.target)}
  onExit?.();controls.update();
 }
 renderer.xr.addEventListener('sessionend',()=>{leaveView();support()});
 function exitPreview(){if(!preview)return;preview=false;previewDrag=null;previewHover=-1;renderer.domElement.style.cursor='';document.body.classList.remove('vr-preview');previewButton.textContent='VR Preview';previewButton.setAttribute('aria-pressed','false');leaveView()}
 function startPreview(){if(active)return;preview=true;document.body.classList.add('vr-preview');previewButton.textContent='ออก Preview';previewButton.setAttribute('aria-pressed','true');previewEuler.set(0,0,0);enterView();placeUI();needsPlacement=false}
 previewButton.addEventListener('click',()=>preview?exitPreview():startPreview());
 const dom=renderer.domElement;function mouseProbe(e){const r=dom.getBoundingClientRect();camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);previewRay.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);return probeRay(previewRay)}
 dom.addEventListener('pointerdown',e=>{if(!preview||journeyActive||e.button!==0)return;const hit=mouseProbe(e);previewDrag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,ui:hit.kind==='ui',panelGrab:hit.kind==='ui'&&hit.hit.object===board&&hit.hit.uv&&(1-hit.hit.uv.y)*1024<151?{distance:hit.hit.distance,offset:panel.position.clone().sub(hit.hit.point)}:null,moved:false};dom.setPointerCapture(e.pointerId);activity?.()});
 dom.addEventListener('pointermove',e=>{if(!preview||journeyActive)return;if(previewDrag){const d=previewDrag;if(Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>5)d.moved=true;if(d.moved&&d.panelGrab){const h=mouseProbe(e),q=camera.getWorldQuaternion(new THREE.Quaternion()),p=camera.getWorldPosition(new THREE.Vector3());dragPanel(h.rc.ray.at(d.panelGrab.distance,new THREE.Vector3()).add(d.panelGrab.offset),p,q);activity?.()}else if(d.moved&&!d.ui){previewEuler.y-=(e.clientX-d.x)*.0035;previewEuler.x=THREE.MathUtils.clamp(previewEuler.x-(e.clientY-d.y)*.0035,-1.52,1.52);camera.quaternion.setFromEuler(previewEuler);activity?.()}d.x=e.clientX;d.y=e.clientY}else{const hit=mouseProbe(e);previewHover=hit.kind==='body'?hit.hit.object.userData.body:-1;dom.style.cursor=hit.kind==='ui'||hit.kind==='body'?'pointer':'grab'}});
 dom.addEventListener('pointerup',e=>{if(!preview||journeyActive||!previewDrag)return;const d=previewDrag;previewDrag=null;if(d.moved)return;const {hit,kind}=mouseProbe(e);if(kind==='ui'){if(hit.object===tab)toggle();else if(hit.uv){const x=hit.uv.x*1024,y=(1-hit.uv.y)*1024;regions.find(v=>x>=v.x&&x<=v.x+v.w&&y>=v.y&&y<=v.y+v.h)?.fn()}}else if(kind==='body')choose(hit.object.userData.body)});
 for(const event of ['pointercancel','lostpointercapture'])dom.addEventListener(event,()=>previewDrag=null);
 dom.addEventListener('pointerleave',()=>previewHover=-1);
 support();
 return {setJourney,clearJourney,isPreview:()=>preview,exitPreview,togglePanel:toggle,viewCamera:headCamera,resetPanel:()=>{if(active){panelOffset.copy(defaultPanelOffset);lookMode=true;page="explore";panelTarget=panelAlpha=1;panel.visible=board.visible=tab.visible=true;paintTab(true);tabTex.needsUpdate=true;placeUI();signature="";draw()}},hoveredBodies:()=>preview?[previewHover]:inputs.filter(i=>i.source&&i.node.visible).map(i=>i.hoverBody??-1),isActive:()=>active,isManualRotation:()=>active&&manualRotation,refresh:()=>{if(active){inputs.forEach(release);manualRotation=false;drift.set(0,0,0);motionVelocity.set(0,0,0);resetLook();layout();signature='';draw()}},tick:(dt)=>{
  if(!active)return;
  if(needsPlacement){placeUI();needsPlacement=false}panelAlpha=THREE.MathUtils.lerp(panelAlpha,panelTarget,Math.min(1,dt*13));const base=getState().selected<0?.84:1,scale=base*Math.max(.035,panelAlpha);const anchorX=-.42*base,anchorY=.42*base;board.scale.setScalar(scale);board.position.set(anchorX+.42*scale,anchorY-.42*scale,0);tab.position.set(anchorX+.057,anchorY-.057,.003);board.material.opacity=panelAlpha;board.visible=panelTarget>0||panelAlpha>.015;panel.visible=tab.visible=true;if(journeyActive){inputs.forEach(i=>{release(i);i.cursor.visible=false});motionVelocity.set(0,0,0);draw();return}
  const head=headCamera(),q=head.getWorldQuaternion(new THREE.Quaternion()),p=head.getWorldPosition(new THREE.Vector3());
  const forward=new THREE.Vector3(0,0,-1).applyQuaternion(q);forward.y=0;if(forward.lengthSq()<.001)forward.set(0,0,-1);else forward.normalize();
  const right=new THREE.Vector3().crossVectors(forward,new THREE.Vector3(0,1,0)).normalize();
  const move=new THREE.Vector3(),look=new THREE.Vector2(),state=getState(),limit=movementRadius(state.freeMove,true,state.selected<0),moveSpeed=MOVE_SPEEDS[state.moveSpeedIndex]*precisionFactor(state.precisionMove,state.layer);
  function moveWorld(delta){const candidate=drift.clone().add(delta).clampLength(0,limit),step=candidate.sub(drift);if(state.selected>=0){focus.getWorldPosition(planetCenter);const r=2.55*focus.scale.x*(focus.children[0]?.scale.x||1)+.25;step.copy(safeTranslation(p,step.clone().negate(),planetCenter,r).negate());if(drift.clone().add(step).length()>limit+1e-6)return}drift.add(step);world.position.copy(drift)}
  for(const input of inputs){
   const source=input.source;if(!source||!input.node.visible){release(input);input.hoverBody=-1;input.cursor.visible=false;continue}
   const pad=source.gamepad,press=!!pad?.buttons?.[5]?.pressed;const was=lastButtons.get(input);if(press&&!was)toggle();lastButtons.set(input,press);
   const stick=stickAxes(pad);if(stick.lengthSq()>.001||press)activity?.();const click=source.handedness==='right'&&!!pad?.buttons?.[3]?.pressed;if(click&&!lookButtons.get(input))toggleLookMode();lookButtons.set(input,click);
   if(!input.grab&&!input.panelGrab){
    if(source.handedness==='right'&&lookMode&&!input.drag){look.copy(stick)}else if(source.handedness==='right'){move.y-=stick.y;const model=focus.children[0];if(model&&Math.abs(stick.x)>.001){model.rotateOnWorldAxis(new THREE.Vector3(0,1,0),-stick.x*.65*dt);manualRotation=true}}
    else{move.addScaledVector(right,stick.x);move.addScaledVector(forward,-stick.y)}
   }
   if(input.grab)rotateGrab(input);if(input.panelGrab){const rc=rayFor(input.node);const target=rc.ray.at(input.panelGrab.distance,new THREE.Vector3()).add(input.panelGrab.offset);dragPanel(target,p,q)}
   if(input.drag&&!input.panelGrab){
    const joint=source.hand?input.hand.joints?.['index-finger-tip']:null;
    const obj=joint?.visible?joint:input.node,point=obj.getWorldPosition(new THREE.Vector3());
    if(input.previous){const delta=point.clone().sub(input.previous).multiplyScalar(.8*moveSpeed/.5).clampLength(0,moveSpeed*dt);moveWorld(delta)}input.previous=point;
   }
   cursor(input);
  }
  if(preview){const m=previewMove();look.set(m.lookX||0,m.lookY||0);move.addScaledVector(right,m.x).addScaledVector(forward,m.z);move.y+=m.y;if(move.lengthSq()>.001)activity?.();const model=focus.children[0];if(model&&m.turn){model.rotateOnWorldAxis(new THREE.Vector3(0,1,0),m.turn*.65*dt);manualRotation=true}}
  // Rotate the tracking origin about the current head position; preserve real head/hand tracking.
  if(look.lengthSq()>.001){const next=stepViewTurn(viewYaw,viewPitch,look.x,look.y,dt);viewYaw=next.yaw;viewPitch=next.pitch;const turn=pivotViewRig(rig,p,viewYaw,viewPitch);panel.position.sub(p).applyQuaternion(turn).add(p);panel.quaternion.premultiply(turn);q.premultiply(turn);activity?.()}
  // Moving the world in the opposite direction translates the viewpoint without changing tracked pose.
  motionGoal.copy(move).clampLength(0,1).multiplyScalar(-moveSpeed);smoothVelocity(motionVelocity,motionGoal,dt);if(motionVelocity.lengthSq()<.00001)motionVelocity.set(0,0,0);if(motionVelocity.lengthSq()>0)moveWorld(motionVelocity.clone().multiplyScalar(dt));const vu=vignette.material.uniforms.strength;vu.value=THREE.MathUtils.lerp(vu.value,comfortStrength(Math.max(motionVelocity.length(),look.length()*.8),state.comfortVignette),1-Math.exp(-dt*9));vignette.visible=vu.value>.005;
  
  draw();

 }};
}
