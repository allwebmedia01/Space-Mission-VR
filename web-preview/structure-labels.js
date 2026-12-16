import * as THREE from './vendor/three.module.js';
export const layerDetails=[["เกิดนิวเคลียร์ฟิวชัน สร้างพลังงาน","พลังงานถ่ายโอนด้วยการแผ่รังสี","พลาสมาร้อนเคลื่อนที่พาพลังงาน","ชั้นที่มองเห็นเป็นผิวสว่าง"],["แก่นที่มีเหล็กเป็นองค์ประกอบหลัก","ชั้นหินซิลิเกต","ชั้นหินแข็งด้านนอก"],["คาดว่าเป็นแก่นโลหะ","คาดว่าเป็นชั้นหินซิลิเกต","ชั้นหินแข็งด้านนอก"],["เหล็กและนิกเกิลส่วนใหญ่เป็นของแข็ง","โลหะเหลว การไหลช่วยสร้างสนามแม่เหล็ก","หินร้อน ส่วนใหญ่เป็นของแข็ง ไหลได้ช้า","ชั้นหินด้านนอกที่เราอาศัยอยู่"],["แก่นโลหะขนาดค่อนข้างเล็ก","ชั้นหินซิลิเกต","ชั้นหินแข็งด้านนอก"],["บริเวณแก่นมีเหล็กเป็นองค์ประกอบหลัก","ชั้นหินซิลิเกต","ชั้นหินแข็งที่มีออกไซด์ของเหล็ก"],["คาดว่ามีธาตุหนักกระจายอยู่","ไฮโดรเจนมีสมบัติคล้ายโลหะภายใต้ความดันสูง","ไฮโดรเจนเป็นของไหลภายใต้ความดันสูง","กลุ่มเมฆและกระแสลม ไม่มีผิวแข็ง"],["คาดว่ามีธาตุหนักผสมกระจายอยู่","ไฮโดรเจนมีสมบัติคล้ายโลหะภายใต้ความดันสูง","บริเวณไฮโดรเจนและฮีเลียม","ชั้นเมฆ ไม่มีผิวแข็ง"],["คาดว่ามีหินและวัสดุหนักกว่า","ของไหลหนาแน่นที่มีน้ำ แอมโมเนีย และมีเทน","ไฮโดรเจน ฮีเลียม และมีเทน"],["คาดว่ามีหินและวัสดุหนักกว่า","ของไหลหนาแน่นที่มีน้ำ แอมโมเนีย และมีเทน","ไฮโดรเจน ฮีเลียม และมีเทน"]];
// Canvas dimensions follow measured Thai/English content. No fixed-height clipping.
export function wrapLabel(ctx,text,width){
 const segments=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('th',{granularity:'word'}).segment(text),x=>x.segment):Array.from(text);
 const lines=[];let line='';
 for(const segment of segments){if(ctx.measureText(line+segment).width<=width){line+=segment;continue}
 if(line.trim())lines.push(line.trim());line='';
 if(ctx.measureText(segment).width<=width){line=segment.trimStart();continue}
 const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('th',{granularity:'grapheme'}).segment(segment),x=>x.segment):Array.from(segment);
 for(const ch of chars){if(line&&ctx.measureText(line+ch).width>width){lines.push(line);line=''}line+=ch}}
 if(line.trim())lines.push(line.trim());return lines;
}
export function stackLabels(heights,gap,available){
 const total=heights.reduce((a,b)=>a+b,0)+Math.max(0,heights.length-1)*gap;
 const factor=Math.min(1,available/Math.max(.001,total));let cursor=total*factor/2;
 return {factor,centers:heights.map(h=>{const y=cursor-h*factor/2;cursor-=(h+gap)*factor;return y})};
}
export function createStructureLabels(scene){
 const group=new THREE.Group();scene.add(group);group.visible=false;let entries=[],activeModel=null,enabled=true;
 const q=new THREE.Quaternion(),right=new THREE.Vector3(),up=new THREE.Vector3(),forward=new THREE.Vector3(),center=new THREE.Vector3(),eye=new THREE.Vector3(),temp=new THREE.Vector3(),pos=new THREE.Vector3(),edge=new THREE.Vector3(),elbow=new THREE.Vector3(),scaleVec=new THREE.Vector3();
 function clear(){for(const e of entries){e.sprite.material.map.dispose();e.sprite.material.dispose();e.line.geometry.dispose();e.line.material.dispose();e.dot.geometry.dispose();e.dot.material.dispose()}group.clear();entries=[];activeModel=null;group.visible=false}
 function drawCard(e){const c=e.canvas,x=c.getContext('2d'),W=768,pad=42,max=W-pad*2;
  x.font='700 43px Sarabun,sans-serif';const title=wrapLabel(x,e.name,max);
  x.font='400 30px Sarabun,sans-serif';const en=wrapLabel(x,e.english,max);
  x.font='400 32px Sarabun,sans-serif';const body=wrapLabel(x,e.detail,max);
  const H=26+title.length*55+(en.length?en.length*40+4:0)+16+body.length*44+28;c.width=W;c.height=H;
  x.fillStyle='rgba(10,23,36,.96)';x.beginPath();x.roundRect(3,3,W-6,H-6,22);x.fill();x.strokeStyle='rgba(181,212,230,.35)';x.lineWidth=2;x.stroke();
  x.fillStyle=e.color;x.beginPath();x.roundRect(15,23,6,H-46,3);x.fill();x.textBaseline='top';let y=26;
  const draw=(lines,font,color,step)=>{x.font=font;x.fillStyle=color;for(const line of lines){x.fillText(line,pad,y);y+=step}};
  draw(title,'700 43px Sarabun,sans-serif','#f2faff',55);draw(en,'400 30px Sarabun,sans-serif','#a9c8db',40);if(en.length)y+=4;
  x.fillStyle='rgba(181,212,230,.20)';x.fillRect(pad,y+4,max,2);y+=16;draw(body,'400 32px Sarabun,sans-serif','#d4e4ed',44);
  e.aspect=H/W;e.sprite.material.map.needsUpdate=true;e.layout={height:H,lastY:y,lines:[...title,...en,...body],width:W};
 }
 function build(model,names,colors,details,english=[]){clear();activeModel=model;const parts=model.children.filter(c=>c.userData.layerIndex!==undefined);
 for(let j=0;j<names.length;j++){const c=document.createElement('canvas');const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,depthWrite:false,transparent:true,toneMapped:false}));sprite.renderOrder=80;sprite.raycast=()=>{};
 const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));const line=new THREE.Line(lineGeo,new THREE.LineBasicMaterial({color:colors[j],transparent:true,opacity:.72,depthTest:false,depthWrite:false}));line.frustumCulled=false;line.renderOrder=79;line.raycast=()=>{};
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.035,10,6),new THREE.MeshBasicMaterial({color:colors[j],depthTest:false,depthWrite:false}));dot.renderOrder=80;dot.raycast=()=>{};group.add(sprite,line,dot);
 const r=(parts[j].userData.inner+parts[j].userData.outer)/2;const e={sprite,line,dot,part:parts[j],local:new THREE.Vector3(-r*.78,r*.625,.012+j*.002),anchor:new THREE.Vector3(),canvas:c,name:names[j],english:english[j]||'',detail:details[j]||'',color:colors[j]};entries.push(e);drawCard(e)}
 const current=activeModel;document.fonts.ready.then(()=>{if(activeModel===current)entries.forEach(drawCard)});group.visible=enabled;
 }
 function update(camera,{panelFraction=0}={}){if(!activeModel||!enabled){group.visible=false;return}activeModel.updateWorldMatrix(true,true);camera.getWorldQuaternion(q);camera.getWorldPosition(eye);right.set(1,0,0).applyQuaternion(q);up.set(0,1,0).applyQuaternion(q);forward.set(0,0,-1).applyQuaternion(q);activeModel.getWorldPosition(center);const scale=activeModel.getWorldScale(scaleVec).x;
 const delta=temp.copy(center).sub(eye),depth=delta.dot(forward);if(depth<.25){group.visible=false;return}group.visible=true;
 const projection=(camera.isArrayCamera?camera.cameras[0]:camera).projectionMatrix.elements;
 const halfX=depth/Math.max(.1,Math.abs(projection[0])),halfY=depth/Math.max(.1,Math.abs(projection[5]));
 const cx=delta.dot(right),cy=delta.dot(up),left=halfX*(-.95+projection[8]),rightBound=halfX*(.95-2*panelFraction+projection[8]),bottomBound=halfY*(-.94+projection[9]),topBound=halfY*(.94+projection[9]);
 const shown=entries.filter(e=>e.part.visible);for(const e of shown)e.part.localToWorld(e.anchor.copy(e.local));
 // Keep cards in one non-overlapping column; leaders follow the actual layer anchors.
 const modelR=(2.55+Math.max(0,...shown.map(e=>Math.abs(e.part.position.x))))*scale;
 const leftRoom=cx-modelR-left,rightRoom=rightBound-cx-modelR;const side=leftRoom>=rightRoom?-1:1;
 const availableWidth=rightBound-left;const width=Math.max(.05,Math.min(3.3*scale,availableWidth*.40,Math.max(leftRoom,rightRoom)-.15*scale>1.8*scale?Math.max(leftRoom,rightRoom)-.15*scale:availableWidth*.40));
 const layout=stackLabels(shown.map(e=>e.aspect*width),.13*scale,halfY*1.76),w=width*layout.factor;
 const x=side<0?Math.max(left+w/2,Math.min(rightBound-w/2,cx-modelR-.28*scale-w/2)):Math.max(left+w/2,Math.min(rightBound-w/2,cx+modelR+.28*scale+w/2));
 const total=(shown.reduce((s,e)=>s+e.aspect*width,0)+Math.max(0,shown.length-1)*.13*scale)*layout.factor;
 const y=THREE.MathUtils.clamp(cy,bottomBound+total/2,topBound-total/2);
 // Inner-to-outer anchors are ordered vertically in the current view, so lines do not weave between cards.
 shown.sort((a,b)=>b.anchor.dot(up)-a.anchor.dot(up));const sorted=stackLabels(shown.map(e=>e.aspect*width),.13*scale,halfY*1.76);
 shown.forEach((e,i)=>{pos.copy(eye).addScaledVector(forward,depth).addScaledVector(right,x).addScaledVector(up,y+sorted.centers[i]);edge.copy(pos).addScaledVector(right,-side*w/2);elbow.copy(edge).addScaledVector(right,-side*.22*scale);
 e.sprite.position.copy(pos);e.sprite.scale.set(w,w*e.aspect,1);e.dot.position.copy(e.anchor);e.dot.scale.setScalar(scale);const a=e.line.geometry.attributes.position;a.setXYZ(0,e.anchor.x,e.anchor.y,e.anchor.z);a.setXYZ(1,elbow.x,elbow.y,elbow.z);a.setXYZ(2,edge.x,edge.y,edge.z);a.needsUpdate=true});
 for(const e of entries){e.sprite.visible=e.line.visible=e.dot.visible=e.part.visible}
 }
 return {build,clear,update,setEnabled:v=>{enabled=!!v;group.visible=enabled&&!!activeModel},isEnabled:()=>enabled};
}
