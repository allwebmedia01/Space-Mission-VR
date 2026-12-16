import * as THREE from './vendor/three.module.js';
// Approximate axial obliquity and signed sidereal rotation (Earth days).
export const TILT=[7.25,.034,177.36,23.44,6.68,25.19,3.13,26.73,97.77,28.32];
export const SPIN=[25.4,58.646,-243.025,.99727,27.322,1.02596,.41354,.444,.718,.671];
// Retrograde motion is represented by the >90-degree axial tilt, not twice by spin sign.
export function rotationRate(i){return 2*Math.PI/(24*Math.pow(Math.abs(SPIN[i]),.55))}
export const MOONS=[
 {parent:6,name:'ไอโอ',en:'Io',period:1.769,radius:.34,distance:4.3,color:0xe8c964},
 {parent:6,name:'ยูโรปา',en:'Europa',period:3.551,radius:.29,distance:5.6,color:0xd8cbb0},
 {parent:6,name:'แกนีมีด',en:'Ganymede',period:7.155,radius:.49,distance:7.2,color:0xa89b85},
 {parent:6,name:'คัลลิสโต',en:'Callisto',period:16.689,radius:.45,distance:9,color:0x716f69},
 {parent:7,name:'ไททัน',en:'Titan',period:15.945,radius:.48,distance:6.5,color:0xd8a961},
 {parent:7,name:'เอนเซลาดัส',en:'Enceladus',period:1.37,radius:.12,distance:3.8,color:0xe2e6ed},
 {parent:8,name:'ไททาเนีย',en:'Titania',period:8.706,radius:.15,distance:4.4,color:0xaea6a2},
 {parent:9,name:'ไทรทัน',en:'Triton',period:-5.877,radius:.26,distance:4.8,color:0xaac0b1}
];
export function moonAngle(phase,days,dt,speed){return (phase+dt*speed*2*Math.PI*365.2/(120*days))%(2*Math.PI)}
export function eclipseAlignment(sun,earth,moon){const e=earth.clone().sub(sun).normalize(),m=moon.clone().sub(earth).normalize();return e.dot(m)}
// All labels are schematic, not photographs or new selectable planets.
export function makeSatellites(overview,sphere){const entries=MOONS.map((d,j)=>{
 const root=new THREE.Group(),mesh=new THREE.Mesh(sphere,new THREE.MeshStandardMaterial({color:d.color,roughness:1}));mesh.scale.setScalar(d.radius*.32);root.add(mesh);
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=96;const c=canvas.getContext('2d');c.fillStyle='rgba(6,18,33,.86)';c.fillRect(4,4,376,88);c.font='700 39px Sarabun,sans-serif';c.textAlign='center';c.fillStyle='#d9f3ff';c.fillText(d.name,192,58,364);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const label=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));label.scale.set(1.25,.31,1);root.add(label);root.userData.nonInteractive=true;overview.add(root);return {d,root,mesh,label,phase:j*2.4};
 });
 return {update(dt,speed,paused,meshes,selected,enabled,showContext){
 for(const e of entries){const d=e.d;if(!paused)e.phase=moonAngle(e.phase,d.period,dt,speed);const focused=selected===d.parent,scale=focused?1:.28;e.root.visible=enabled&&showContext&&focused; e.root.position.copy(meshes[d.parent].group.position);e.root.position.x+=Math.cos(e.phase)*d.distance*scale;e.root.position.z+=Math.sin(e.phase)*d.distance*scale;e.root.position.y+=Math.sin(e.phase)*.14; e.mesh.scale.setScalar(d.radius*scale);e.label.position.y=d.radius*scale+.20;e.label.scale.set(1.25*scale,.31*scale,1);}
 }};
}
export function makeNightLights(sphere,texture){const material=new THREE.ShaderMaterial({uniforms:{night:{value:texture},sunDir:{value:new THREE.Vector3(1,0,0)}},vertexShader:'varying vec2 vUv; varying vec3 n; void main(){vUv=uv;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D night;uniform vec3 sunDir;varying vec2 vUv;varying vec3 n;void main(){vec3 c=texture2D(night,vUv).rgb;float dark=1.0-smoothstep(-0.13,0.06,dot(normalize(n),sunDir));gl_FragColor=vec4(c*1.6,dark*0.95);}',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});const mesh=new THREE.Mesh(sphere,material);mesh.scale.setScalar(2.555);mesh.raycast=()=>{};mesh.userData.nonInteractive=true;return mesh}
export function makeStorm(sphere,i,texture){const m=new THREE.ShaderMaterial({uniforms:{map:{value:texture},clock:{value:0},giant:{value:i===6||i===7?1:0},sunDir:{value:new THREE.Vector3(1,0,0)}},vertexShader:'varying vec2 vUv;varying vec3 n;void main(){vUv=uv;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D map;uniform float clock;uniform float giant;uniform vec3 sunDir;varying vec2 vUv;varying vec3 n;void main(){vec2 uv=vUv;uv.x+=0.10*sin(uv.y*38.0)*sin(clock*0.08);vec3 c=texture2D(map,vec2(fract(uv.x),uv.y)).rgb;float light=0.12+0.88*max(0.0,dot(normalize(n),sunDir));gl_FragColor=vec4(c*light,0.78);}',transparent:true,depthWrite:false});const mesh=new THREE.Mesh(sphere,m);mesh.scale.setScalar(2.565);mesh.raycast=()=>{};mesh.userData.nonInteractive=true;return mesh}
