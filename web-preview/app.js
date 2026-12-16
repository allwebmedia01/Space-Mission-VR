import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createHandInput} from './hand.js?v=21';
import {setupXR} from './xr.js?v=27';
import {setupAmbience} from './ambience.js?v=22';
import {createStructureLabels,layerDetails} from './structure-labels.js?v=26';
import {createEnergyAudio} from './energy-audio.js?v=27';
const $=id=>document.getElementById(id);
const D=[
['ดวงอาทิตย์','SUN','ดาวฤกษ์','sun',1392700,0,1,5772,'#ffb443','สร้างพลังงานจากนิวเคลียร์ฟิวชันในแก่น เป็นแหล่งพลังงานหลักของระบบสุริยะ',['แก่น','เขตแผ่รังสี','เขตพาความร้อน','โฟโตสเฟียร์'],['#fff1a4','#ffa632','#f47422','#ffb34e']],
['ดาวพุธ','MERCURY','ดาวเคราะห์หิน','mercury',4879,57.9,0.378,440,'#b9ada1','อยู่ใกล้ดวงอาทิตย์ที่สุด พื้นผิวเต็มไปด้วยหลุมอุกกาบาต มีบรรยากาศเบาบางมาก',['แก่นโลหะ','แมนเทิล','เปลือก'],['#f0c772','#ad674c','#a49b92']],
['ดาวศุกร์','VENUS','ดาวเคราะห์หิน','venus_atmosphere',12104,108.2,0.907,737,'#d9b878','บรรยากาศคาร์บอนไดออกไซด์หนาแน่นทำให้เกิดปรากฏการณ์เรือนกระจกรุนแรง',['แก่น','แมนเทิล','เปลือก'],['#edcb7e','#ae7352','#c5a574']],
['โลก','EARTH','ดาวเคราะห์หิน','earth_daymap',12756,149.6,1,288,'#61b6ef','มีน้ำของเหลวบนพื้นผิวและบรรยากาศที่เอื้อต่อสิ่งมีชีวิต',['แก่นใน','แก่นนอก','แมนเทิล','เปลือก'],['#ffea91','#ec9d3d','#c65c3b','#4584b6']],
['ดวงจันทร์','MOON','บริวารของโลก','moon',3475,0.384,0.166,250,'#bfc4ca','แรงโน้มถ่วงประมาณหนึ่งในหกของโลก ระยะเฉลี่ยจากโลกประมาณ 384,400 กิโลเมตร',['แก่น','แมนเทิล','เปลือก'],['#e8c17b','#8e7b67','#b8b3a7']],
['ดาวอังคาร','MARS','ดาวเคราะห์หิน','mars',6792,228,0.377,210,'#df845d','ออกไซด์ของเหล็กทำให้พื้นผิวมีสีแดง พบน้ำแข็งที่ขั้วดาวและใต้พื้นผิว',['แก่น','แมนเทิล','เปลือก'],['#dfb16f','#b25a40','#d17d55']],
['ดาวพฤหัสบดี','JUPITER','ดาวยักษ์แก๊ส','jupiter',142984,778.5,2.36,165,'#d2b699','ดาวเคราะห์ใหญ่ที่สุด มีพายุจุดแดงใหญ่ และไม่มีพื้นผิวแข็งแบบโลก',['บริเวณแก่น','ไฮโดรเจนโลหะ','ไฮโดรเจนโมเลกุล','ชั้นเมฆ'],['#dfc7a1','#b88b77','#c4aa97','#e2c4a8']],
['ดาวเสาร์','SATURN','ดาวยักษ์แก๊ส','saturn',120536,1432,0.916,134,'#e6cc93','วงแหวนประกอบด้วยอนุภาคน้ำแข็งและหินจำนวนมหาศาล',['บริเวณแก่น','ไฮโดรเจนโลหะ','ไฮโดรเจนโมเลกุล','ชั้นเมฆ'],['#f3dba1','#bb946e','#ccb18b','#e7d19a']],
['ดาวยูเรนัส','URANUS','ดาวยักษ์น้ำแข็ง','uranus',51118,2867,0.889,76,'#8ad6dc','แกนหมุนเอียงประมาณ 98 องศา มีชั้นบรรยากาศไฮโดรเจน ฮีเลียม และมีเทน',['บริเวณแก่น','ชั้นของไหลหนาแน่น','ชั้นบรรยากาศ'],['#d3c2a4','#659da7','#94dce1']],
['ดาวเนปจูน','NEPTUNE','ดาวยักษ์น้ำแข็ง','neptune',49528,4515,1.12,72,'#578ce9','มีลมรุนแรงและบรรยากาศที่มีมีเทน ช่วยดูดกลืนแสงสีแดง',['บริเวณแก่น','ชั้นของไหลหนาแน่น','ชั้นบรรยากาศ'],['#c7b5a5','#4b7db8','#79a7e4']]
];
const orbits=[0,4,6,8,0,11,16,22,28,34], sizes=[2.15,.34,.55,.58,.16,.44,1.45,1.19,.88,.85], periods=[0,88,225,365,27.3,687,4333,10759,30688,60182];
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){$('loading').textContent='ไม่สามารถเปิด WebGL ได้ กรุณาใช้ Chrome หรือ Edge ที่เปิด Hardware Acceleration';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;$('space').append(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.04,500),controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.08;controls.maxDistance=125;controls.minDistance=3;controls.enablePan=true;
const tl=new THREE.TextureLoader(),tex={};
function texture(n){if(!tex[n]){tex[n]=tl.load('assets/2k_'+n+'.jpg');tex[n].colorSpace=THREE.SRGBColorSpace;tex[n].anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}return tex[n]}
const bg=tl.load('assets/NASA-DeepStarMap-4k.jpg');bg.mapping=THREE.EquirectangularReflectionMapping;bg.colorSpace=THREE.SRGBColorSpace;scene.background=bg;
scene.add(new THREE.AmbientLight(0xb5c8f1,.30));const sunlight=new THREE.PointLight(0xffe7c3,900,120,1.7);scene.add(sunlight);const key=new THREE.DirectionalLight(0xffe9d2,1.65);key.position.set(-8,6,12);scene.add(key);
const overview=new THREE.Group(),focus=new THREE.Group();scene.add(overview,focus);focus.visible=false;const meshes=[],angle=D.map((_,i)=>i*2.39996+.2);
const sphere=new THREE.SphereGeometry(1,64,32);
function material(i){const m=texture(D[i][3]);return i===0?new THREE.MeshBasicMaterial({map:m,toneMapped:false}):new THREE.MeshStandardMaterial({map:m,roughness:1,metalness:0})}
function ring(radius){const g=new THREE.RingGeometry(radius*1.28,radius*2.25,128),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));uv.setXY(i,(r-radius*1.28)/(radius*.97),.5)}const map=tl.load('assets/2k_saturn_ring_alpha.png');map.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false,color:0xeedbb4}));mesh.rotation.x=-Math.PI/2+.23;return mesh}
function orbit(r){const points=[];for(let i=0;i<=160;i++){const a=i/160*Math.PI*2;points.push(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r))}return new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x67839b,transparent:true,opacity:.27}))}
for(let i=0;i<D.length;i++){const group=new THREE.Group(),m=new THREE.Mesh(sphere,material(i));m.scale.setScalar(sizes[i]);m.userData.body=i;group.add(m);if(i===7)group.add(ring(sizes[i]));overview.add(group);meshes.push({group,m});if(orbits[i])overview.add(orbit(orbits[i]))}
function halo(radius,color){const mat=new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(color)}},vertexShader:'varying vec3 vN; varying vec3 vP; void main(){vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.0);vP=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 vN;varying vec3 vP;uniform vec3 tint;void main(){float a=pow(1.0-abs(dot(normalize(vN),normalize(vP))),3.0);gl_FragColor=vec4(tint,a*0.65);}',transparent:true,side:THREE.FrontSide,blending:THREE.AdditiveBlending,depthWrite:false});return new THREE.Mesh(new THREE.SphereGeometry(radius,64,32),mat)}
let xr=null, selected=-1,layer=0,model=null,transition=null,speed=1,paused=false,voice=false,keys=new Set(),last=performance.now(),offset=new THREE.Vector3();
const homePos=new THREE.Vector3(0,45,78),homeTarget=new THREE.Vector3(0,0,0),planetPos=new THREE.Vector3(0,0,10);
function layoutCamera(){if(xr?.isActive())return;if(innerWidth>700&&!$('panel').hidden){camera.setViewOffset(innerWidth,innerHeight,175,0,innerWidth,innerHeight)}else{camera.clearViewOffset()}camera.updateProjectionMatrix()}
function resetCamera(){if(xr?.isActive()){xr.refresh();return}layoutCamera();offset.set(0,0,0);camera.position.copy(selected<0?homePos:planetPos);controls.target.copy(homeTarget);controls.minDistance=selected<0?8:3.3;controls.maxDistance=selected<0?125:19;controls.enablePan=selected<0;controls.update()}
function disposeFocus(){nearby=null;structureLabels.clear();for(const c of focus.children){c.traverse(o=>{if(o.isMesh){if(o.geometry!==sphere)o.geometry.dispose();o.material.dispose()}})}focus.clear()}
const atmospheric=['โคโรนาและโครโมสเฟียร์','เอกโซสเฟียร์เบาบาง','คาร์บอนไดออกไซด์และเมฆกรดซัลฟิวริก','ไนโตรเจนและออกซิเจน','เอกโซสเฟียร์เบาบาง','คาร์บอนไดออกไซด์เป็นหลัก','ไฮโดรเจนและฮีเลียม','ไฮโดรเจนและฮีเลียม','ไฮโดรเจน ฮีเลียม มีเทน','ไฮโดรเจน ฮีเลียม มีเทน'];
function renderLayer(){if(selected<0)return;disposeFocus();$('cutTools').hidden=true;let d=D[selected];model=new THREE.Group();focus.add(model);const r=2.55;
 if(layer===2){const names=d[10],colors=d[11],n=names.length;const shell=new THREE.Group();model.add(shell);
 for(let j=0;j<n;j++){
  const outer=r*(j+1)/n,inner=r*j/n,part=new THREE.Group();part.userData.layerIndex=j;part.userData.baseX=0;model.add(part);
  const geom=new THREE.SphereGeometry(outer,64,32,Math.PI,Math.PI);
  const mat=j===n-1?material(selected):new THREE.MeshStandardMaterial({color:colors[j],roughness:.72,side:THREE.DoubleSide});
  part.add(new THREE.Mesh(geom,mat));
  const disk=new THREE.Mesh(j===0?new THREE.CircleGeometry(outer,96):new THREE.RingGeometry(inner,outer,96),new THREE.MeshBasicMaterial({color:colors[j],side:THREE.DoubleSide}));disk.position.z=.012+j*.002;part.add(disk);
 }
 structureLabels.build(model,names,colors,layerDetails[selected]);structureLabels.setEnabled($('structureNames').checked);model.rotation.set(.10,.34,0);$('layerInfo').textContent='โครงสร้างภายในเชิงแนวคิด · ชั้นจริงมีความหนาไม่เท่ากัน';$('cutTools').hidden=false;updateCut();

 }else{const m=new THREE.Mesh(sphere,material(selected));m.scale.setScalar(r);model.add(m);if(selected===7)model.add(ring(r));if(selected===3){const clouds=new THREE.Mesh(sphere,new THREE.MeshStandardMaterial({color:0xffffff,alphaMap:texture('earth_clouds'),transparent:true,opacity:.7,depthWrite:false}));clouds.scale.setScalar(r*1.012);model.add(clouds)}if(layer===3||selected===0||selected===3){model.add(halo(r*(layer===3?1.09:1.035),d[8]));}if(layer===3){$('layerInfo').textContent='องค์ประกอบเด่น: '+atmospheric[selected]+' · แสงขอบเป็นภาพจำลอง';}else $('layerInfo').textContent=layer===1?'มุมมองใกล้เพื่อดูพื้นผิวหรือเมฆ ลากเมาส์เพื่อสำรวจรอบดาว':'สำรวจรูปร่างและการหมุนของดาว';}
 addNearbyBodies();document.querySelectorAll('[data-layer]').forEach(b=>b.classList.toggle('active',Number(b.dataset.layer)===layer));}
function updatePanel(){let d=D[selected];$('intro').hidden=selected>=0;$('name').textContent=d?d[0]:'ระบบสุริยะ';$('kind').textContent=d?d[1]+' / '+d[2]:'SOLAR SYSTEM';$('fact').textContent=d?d[9]:'ดวงอาทิตย์และดาวเคราะห์ทั้งแปดดวง โคจรด้วยคาบที่แตกต่างกัน เลือกดาวเพื่อสำรวจ';$('layers').hidden=!d;$('metrics').replaceChildren();if(d){let vals=[['เส้นผ่านศูนย์กลาง',d[4].toLocaleString()+' กม.'],[selected===4?'ระยะจากโลก':'ระยะจากดวงอาทิตย์',selected===0?'—':d[5]+' ล้าน กม.'],['แรงโน้มถ่วงเทียบโลก',selected===0?'ประมาณ 28 g':d[6]+' g'],[selected===0?'อุณหภูมิผิว':'อุณหภูมิอ้างอิง',d[7]+' K']];for(const [k,v] of vals){let a=document.createElement('div');a.className='metric';const s=document.createElement('small'),b=document.createElement('b');s.textContent=k;b.textContent=v;a.append(s,b);$('metrics').append(a)}}document.querySelectorAll('[data-body]').forEach(b=>b.classList.toggle('active',+b.dataset.body===selected));$('tip').textContent=d?'ลากเมาส์เพื่อหมุน · WASD/QE เคลื่อนระยะจำกัด · R คืนตำแหน่ง · H ซ่อนแผง':'ลากเมาส์เพื่อหมุนมุมมอง · เลื่อนเพื่อซูม · เลือกดาวจากฉากหรือแผงด้านข้าง';}
function select(i){transition=null;controls.enabled=!xr?.isActive();stopVoice();selected=i;layer=0;energy.select(i);overview.visible=i<0;focus.visible=i>=0;key.visible=true;sunlight.visible=i<0;if(i>=0){renderLayer();}else disposeFocus();resetCamera();updatePanel();if(i>=0){startedIntro=true;$('startIntro').hidden=true;if($('autoVoice').checked)playClips([i])}if(xr?.isActive()){xr.refresh();return}renderer.domElement.animate([{opacity:.25},{opacity:1}],{duration:420,easing:"ease-out"});toast(i<0?'กลับสู่ภาพรวม':D[i][0]);}
function toast(s){$('toast').textContent=s;$('toast').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('visible'),1600)}
for(let i=0;i<D.length;i++){const b=document.createElement('button');b.dataset.body=i;b.innerHTML='<span class="dot" style="background:'+D[i][8]+'"></span>'+D[i][0];b.onclick=()=>travelTo(i);$('destinations').append(b)}
document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{if(selected<0)return;layer=Number(b.dataset.layer);energy.effect("layer");if(layer===2)resetCut();renderLayer();resetCamera();if(layer===1){camera.position.set(0,0,6.3);controls.update()}});
$('home').onclick=()=>select(-1);let panelTimer=0;function toggle(){const p=$('panel');clearTimeout(panelTimer);if(p.hidden||p.classList.contains('glass-out')){p.hidden=false;p.classList.remove('glass-out');p.classList.add('glass-in');layoutCamera()}else{p.classList.remove('glass-in');p.classList.add('glass-out');panelTimer=setTimeout(()=>{p.hidden=true;p.classList.remove('glass-out');layoutCamera()},180)}}$('toggle').onclick=toggle;$('close').onclick=toggle;$('reset').onclick=()=>{resetCamera();if(model){model.scale.setScalar(1);model.rotation.set(layer===2?.10:0,layer===2?.34:0,0);if(layer===2){resetCut();updateCut()}}toast('คืนตำแหน่งเดิม')};$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.()};$('speed').oninput=e=>{speed=+e.target.value;$('speedValue').textContent=speed+'×'};
const narration=new Audio();narration.preload='auto';let voiceQueue=[],voiceGeneration=0,startedIntro=false,currentClip='',voiceTimer=0,introPending=false,waitingGesture=false;
const introClips=['welcome','tutorial'];
const captions={welcome:'ยินดีต้อนรับสู่ศูนย์วิทยาศาสตร์เพื่อการศึกษานครสวรรค์ กรมส่งเสริมการเรียนรู้ กระทรวงศึกษาธิการ',tutorial:'ชี้เลือกดาวด้วยจอย • กดไกค้างเพื่อหมุน • แป้นซ้ายเลื่อนตัว • แป้นขวาขึ้นลงและหมุน'};
function syncVoice(){voice=!narration.paused&&!!currentClip;$('speak').textContent=(voice||introPending)?'■ หยุดเสียง':'▶ ฟังความรู้';$('voiceStatus').textContent=waitingGesture?'แตะหน้าจอเพื่อเริ่มเสียง':voice?(currentClip==='welcome'?'กำลังต้อนรับ':currentClip==='tutorial'?'กำลังแนะนำการควบคุม':'กำลังบรรยายความรู้'):introPending?'กำลังเตรียมคำแนะนำ':'พร้อมฟังคำบรรยาย';$('voiceCaption').textContent=voice?(captions[currentClip]||D[Number(currentClip)]?.[9]||''):'';$('voiceCaption').hidden=!voice}
function stopVoice(){voiceGeneration++;clearTimeout(voiceTimer);voiceQueue=[];currentClip='';introPending=false;waitingGesture=false;narration.pause();narration.currentTime=0;syncVoice()}
async function nextVoice(generation){if(generation!==voiceGeneration)return;const clip=voiceQueue.shift();if(clip===undefined){currentClip='';introPending=false;syncVoice();return}currentClip=String(clip);narration.src='assets/voice/'+encodeURIComponent(currentClip)+'.mp3?v=24';try{await narration.play();if(generation===voiceGeneration){waitingGesture=false;if(currentClip==='welcome'){startedIntro=true;$('startIntro').hidden=true}syncVoice()}}catch(e){if(generation!==voiceGeneration)return;if(e.name==='NotAllowedError'&&introClips.includes(currentClip)){waitingGesture=true;voiceQueue.unshift(currentClip);currentClip='';$('startIntro').hidden=false;syncVoice();return}currentClip='';voiceQueue=[];introPending=false;syncVoice();toast('ไม่สามารถเล่นเสียงได้ กรุณากดฟังความรู้อีกครั้ง')}}
function playClips(clips){stopVoice();voiceQueue=clips.slice();introPending=clips[0]==='welcome';return nextVoice(voiceGeneration)}
function startIntro(){if(startedIntro||introPending&&!waitingGesture)return;if(waitingGesture){waitingGesture=false;nextVoice(voiceGeneration);return}playClips(introClips)}
narration.addEventListener('ended',()=>{const g=voiceGeneration;const pause=currentClip==='welcome'&&voiceQueue[0]==='tutorial'?1400:0;currentClip='';syncVoice();voiceTimer=setTimeout(()=>nextVoice(g),pause)});
narration.addEventListener('playing',syncVoice);narration.addEventListener('pause',syncVoice);
$('startIntro').addEventListener('click',startIntro);
$('vr').addEventListener('click',startIntro,{capture:true});
document.addEventListener('pointerdown',e=>{if(!startedIntro&&selected<0&&waitingGesture&&!e.target.closest('[data-body],#speak,#home'))startIntro()},{capture:true});
document.addEventListener('keydown',()=>{if(!startedIntro&&waitingGesture&&selected<0)startIntro()},{capture:true});
function updateCut(){
 const spread=Number($('spread').value),chosen=Number($('pickLayer').value);
 if(!model||layer!==2)return;
 const parts=model.children.filter(c=>c.userData.layerIndex!==undefined);
 parts.forEach((c,j)=>{c.visible=chosen<0||j===chosen;c.position.x=chosen<0?(j-(parts.length-1)/2)*spread:0;});
 $('layerLegend').replaceChildren(...D[selected][10].map((name,j)=>{const b=document.createElement('button');b.className='legend';b.innerHTML='<span class="dot" style="background:'+D[selected][11][j]+'"></span>'+name;b.classList.toggle('active',chosen===j);b.onclick=()=>{$('pickLayer').value=chosen===j?'-1':String(j);updateCut()};return b}));
 $('spreadValue').textContent=spread.toFixed(1);$('layerDetails').replaceChildren(...D[selected][10].map((name,j)=>{const a=document.createElement('div');a.className='layer-description';a.style.setProperty('--layer-color',D[selected][11][j]);a.hidden=chosen>=0&&chosen!==j;const b=document.createElement('b'),t=document.createElement('span');b.textContent=name;t.textContent=layerDetails[selected][j];a.append(b,t);return a}));
}
function resetCut(){ $('spread').value='0';$('pickLayer').replaceChildren(new Option('ทุกชั้น','-1'),...D[selected][10].map((n,i)=>new Option(n,i))); }
function moveBounded(v){if(selected<0||transition)return;const next=offset.clone().add(v).clampLength(0,1.5),delta=next.clone().sub(offset);camera.position.add(delta);controls.target.add(delta);offset.copy(next)}
function travelTo(i){
 if(xr?.isActive()){select(i);return}if(transition){transition=null;controls.enabled=true}
 if(selected>=0||i<0||matchMedia('(prefers-reduced-motion: reduce)').matches){select(i);return}
 const from=camera.position.clone(),target=controls.target.clone(),dest=meshes[i].group.position.clone();
 const vec=from.clone().sub(dest).normalize();const end=dest.clone().addScaledVector(vec,Math.max(3,sizes[i]*4));
 transition={i,from,target,dest,end,start:performance.now()};controls.enabled=false;toast('กำลังเดินทางสู่ '+D[i][0]);
}
function travelFrame(t){
 if(!transition)return;
 const tr=transition,p=Math.min((t-tr.start)/1250,1),e=p*p*(3-2*p);
 camera.position.lerpVectors(tr.from,tr.end,e);controls.target.lerpVectors(tr.target,tr.dest,e);camera.lookAt(controls.target);
 if(p===1){transition=null;controls.enabled=true;select(tr.i)}
}

$('speak').onclick=()=>{if(voice||currentClip||introPending){stopVoice();return}if(selected>=0)playClips([selected]);else playClips(['welcome','tutorial'])};
$('spread').oninput=updateCut;$('pickLayer').onchange=updateCut;
const webcam=createHandInput({button:$('hands'),video:$('handVideo'),status:$('handStatus'),onMove:(x,y,z)=>moveBounded(new THREE.Vector3(x,y,z).clampLength(0,.03)),onRotate:(x,y,z)=>{if(model&&selected>=0){model.rotation.y+=THREE.MathUtils.clamp(x,-.07,.07);model.rotation.x+=THREE.MathUtils.clamp(y,-.07,.07);model.rotation.z+=THREE.MathUtils.clamp(z,-.07,.07)}},onZoom:d=>{if(model&&selected>=0)model.scale.setScalar(THREE.MathUtils.clamp(model.scale.x+d,.65,1.45))},onReset:()=>$('reset').click()});
window.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;let k=e.key.toLowerCase();keys.add(k);if(e.repeat)return;if(k==='h')toggle();if(k==='r')$('reset').click();if(k==='escape')select(-1);if(k===' '){e.preventDefault();paused=!paused;toast(paused?'หยุดการโคจร':'เริ่มการโคจร')}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
let down=null;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);const hit=selected<0?rc.intersectObjects(meshes.map(x=>x.m).concat(planetLabels))[0]:nearby?.visible?rc.intersectObjects(nearby.children,true).find(h=>h.object.userData.body!==undefined):null;if(hit)travelTo(hit.object.userData.body)});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;layoutCamera();renderer.setSize(innerWidth,innerHeight)});
function frame(t){const dt=Math.min((t-last)/1000,.05);last=t;for(let i=0;i<D.length;i++){if(i&&periods[i]&&!paused&&!transition)angle[i]+=dt*speed*0.25*Math.pow(365/periods[i],.45);if(i===4){const e=meshes[3].group.position;meshes[i].group.position.set(e.x+Math.cos(angle[i])*1.04,.08,e.z+Math.sin(angle[i])*1.04)}else meshes[i].group.position.set(Math.cos(angle[i])*orbits[i],0,Math.sin(angle[i])*orbits[i]);if(!paused)meshes[i].m.rotation.y+=dt*.1}if(model&&!paused&&layer!==2&&!xr?.isManualRotation())model.rotation.y+=dt*.08;
 if(selected>=0&&!transition&&!xr?.isActive()){const v=new THREE.Vector3(Number(keys.has('d'))-Number(keys.has('a')),Number(keys.has('e'))-Number(keys.has('q')),Number(keys.has('s'))-Number(keys.has('w')));if(v.lengthSq()){v.normalize().multiplyScalar(dt*.45);moveBounded(v)}}if(xr?.isActive())xr.tick(dt);else if(transition)travelFrame(t);else controls.update();structureLabels.update(xr?.isActive()?renderer.xr.getCamera():camera);energy.tick();ambience.tick(dt);renderer.render(scene,camera);}
// Billboard labels use one small canvas texture per object, shared by both modes.
const planetLabels=[];
function makePlanetLabels(){for(let i=0;i<D.length;i++){const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.fillStyle='rgba(8,25,42,.78)';x.beginPath();x.roundRect(4,8,504,96,24);x.fill();x.strokeStyle='rgba(162,225,245,.55)';x.lineWidth=2;x.stroke();x.font='700 48px Sarabun,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#e8faff';x.fillText(D[i][0],256,56);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));sp.userData.body=i;sp.scale.set(3.1,.68,1);sp.position.y=sizes[i]+.64;meshes[i].group.add(sp);planetLabels.push(sp)}}
document.fonts.ready.then(makePlanetLabels);

// A schematic context scene, not true relative ephemerides.
let nearby=null;
function addNearbyBodies(){
 nearby=new THREE.Group();nearby.name='nearby-planets';focus.add(nearby);
 // Put nearby orbital neighbors first, then the other bodies into the surrounding space.
 const order=D.map((_,i)=>i).filter(i=>i!==selected).sort((a,b)=>Math.abs(a-selected)-Math.abs(b-selected)||a-b);
 const slots=[[-4.8,1.5,-5.8],[4.7,1.15,-6.6],[-3.1,-2.8,-10],[3.4,3.7,-12],[-7.2,-1.6,-10],[7.7,-1.8,-11],[-6.3,4.9,-18],[7.7,5.8,-19],[.4,5.3,-24]];
 order.forEach((i,j)=>{const n=new THREE.Group(),r=Math.max(.27,Math.min(.92,sizes[i]*.55));n.position.set(...slots[j]);const body=new THREE.Mesh(sphere,material(i));body.scale.setScalar(r);body.userData.body=i;n.add(body);if(i===7){const rings=ring(r);rings.userData.body=i;n.add(rings)}const source=planetLabels[i];if(source){const label=source.clone();label.scale.set(1.6,.35,1);label.position.set(0,r+.28,0);label.userData.body=i;n.add(label)}nearby.add(n)});
 nearby.visible=$('nearbyBodies').checked;
}
function syncNearby(){if(nearby)nearby.visible=$('nearbyBodies').checked}

const structureLabels=createStructureLabels(scene);$('structureNames').onchange=()=>structureLabels.setEnabled($('structureNames').checked);
const ambience=setupAmbience($('music'),$('musicVolume'),narration);
const energy=createEnergyAudio({checkbox:$('energySound'),volume:$('musicVolume'),narration,isMusicOn:ambience.enabled});$('nearbyBodies').onchange=syncNearby;
xr=setupXR({renderer,scene,camera,controls,overview,focus,bodies:D,button:$('vr'),choose:select,getState:()=>({selected,layer,voice,music:ambience.enabled(),paused,caption:$('voiceCaption').textContent,energySound:$('energySound').checked,nearbyBodies:$('nearbyBodies').checked,structureNames:$('structureNames').checked,structureChoice:Number($('pickLayer').value||-1),structureSpread:Number($('spread').value),structureDetails:selected>=0?layerDetails[selected]:[]}),setLayer:i=>{if(selected>=0){layer=i;energy.effect("layer");if(layer===2)resetCut();renderLayer();xr.refresh()}},setStructure:(action)=>{if(layer!==2)return;if(action==='toggle'){$('structureNames').checked=!$('structureNames').checked;structureLabels.setEnabled($('structureNames').checked)}else if(action==='spread'){$('spread').value=Number($('spread').value)>0?'0':'1.1';$('pickLayer').value='-1';updateCut()}else if(typeof action==='number'){$('pickLayer').value=String(action);updateCut()}},reset:()=>{$('reset').click()},playVoice:()=>$('speak').click(),toggleMusic:ambience.toggle,toggleEnergy:()=>{$("energySound").click()},toggleNearby:()=>{$("nearbyBodies").click()},onEnter:()=>{webcam.stop();transition=null;keys.clear();if(!startedIntro)startIntro()},onExit:()=>{resetCamera();updatePanel()}});
select(-1);$('loading').hidden=true;renderer.setAnimationLoop(frame);startIntro();
const glassPanel=$('panel'),dragHead=glassPanel.querySelector('.paneltop');let panelDrag=null;dragHead.addEventListener('pointerdown',e=>{if(e.target.closest('button')||innerWidth<=700)return;const r=glassPanel.getBoundingClientRect();panelDrag={x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};dragHead.setPointerCapture(e.pointerId)});dragHead.addEventListener('pointermove',e=>{if(!panelDrag)return;glassPanel.style.left=Math.max(8,Math.min(innerWidth-panelDrag.w-8,e.clientX-panelDrag.x))+'px';glassPanel.style.top=Math.max(65,Math.min(innerHeight-panelDrag.h-8,e.clientY-panelDrag.y))+'px';glassPanel.style.right='auto';glassPanel.style.bottom='auto';glassPanel.style.height=panelDrag.h+'px'});for(const ev of ['pointerup','pointercancel','lostpointercapture'])dragHead.addEventListener(ev,()=>panelDrag=null);window.addEventListener('resize',()=>{for(const k of ['left','top','right','bottom','height'])glassPanel.style[k]=''});
