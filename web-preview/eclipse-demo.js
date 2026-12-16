import * as THREE from './vendor/three.module.js';
// Separate, clearly labeled alignment demo; never changes the main orbit state.
export function createEclipseDemo(scene){
 const group=new THREE.Group();group.visible=false;group.userData.nonInteractive=true;scene.add(group);const items=[];
 function ball(r,color){const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,32,16),new THREE.MeshBasicMaterial({color}));group.add(mesh);items.push(mesh);return mesh}
 const sun=ball(.40,0xffc75b),earth=ball(.23,0x4b9bd8),moon=ball(.10,0xb4b9be);
 function label(body,name){const canvas=document.createElement("canvas");canvas.width=384;canvas.height=96;const c=canvas.getContext("2d");c.fillStyle="#0a2034";c.fillRect(0,0,384,96);c.font="bold 44px Sarabun,sans-serif";c.textAlign="center";c.fillStyle="#e9faff";c.fillText(name,192,60);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));sprite.scale.set(.65,.16,1);sprite.position.y=-.55;body.add(sprite)}label(sun,"ดวงอาทิตย์");label(earth,"โลก");label(moon,"ดวงจันทร์");
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.1,0,0),new THREE.Vector3(1.1,0,0)]),new THREE.LineBasicMaterial({color:0x78a9bb,transparent:true,opacity:.6}));group.add(line);
 const shadow=new THREE.Mesh(new THREE.ConeGeometry(.12,.75,24,1,true),new THREE.MeshBasicMaterial({color:0x273c59,transparent:true,opacity:.40,side:THREE.DoubleSide,depthWrite:false}));shadow.rotation.z=-Math.PI/2;group.add(shadow);
 let kind=0;function set(v){kind=v;group.visible=!!v;sun.position.x=-1.1;earth.position.x=v===1?.83:0;moon.position.x=v===1?0:.83;shadow.position.x=.40;shadow.scale.setScalar(v===1?1.0:1.7)}
 function update(camera){if(!kind)return;const q=camera.getWorldQuaternion(new THREE.Quaternion()),p=camera.getWorldPosition(new THREE.Vector3());group.scale.setScalar(.66);group.position.copy(p).add(new THREE.Vector3(-.12,-.56,-3).applyQuaternion(q));group.quaternion.copy(q)}
 return {set,update};
}
