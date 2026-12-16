import * as THREE from './vendor/three.module.js';
// Conceptual visualization; field geometry is not a measured magnetic model.
export function buildEnergyVisual(i){
 const g=new THREE.Group();g.name='science-energy';g.userData.nonInteractive=true;
 const col=i===0?0xffb35c:i===3?0x66e8c5:0x73b7ff;
 function line(points,color=col,opacity=.40){const m=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false}));m.raycast=()=>{};g.add(m)}
 if(i===0){
  for(let j=0;j<9;j++){const a=j*2.39996,u=new THREE.Vector3(Math.cos(a),Math.sin(a),.35).normalize(),v=new THREE.Vector3(-Math.sin(a),Math.cos(a),0).normalize(),pts=[];for(let k=0;k<=40;k++){const t=k/40*Math.PI;pts.push(u.clone().multiplyScalar(2.36+1.05*Math.sin(t)).addScaledVector(v,.75*Math.cos(t)))}line(pts,0xffae55,.65)}
  const p=[];for(let j=0;j<180;j++){const a=j*2.39996,y=1-2*(j+.5)/180,r=Math.sqrt(1-y*y),d=2.9+(j%17)*.12;p.push(Math.cos(a)*r*d,y*d,Math.sin(a)*r*d)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0xffc56a,size:.045,transparent:true,opacity:.55,depthWrite:false}));pts.raycast=()=>{};g.add(pts);
 }else if(i===3||[1,6,7,8,9].includes(i)){
  for(let j=0;j<6;j++){const phi=j*Math.PI/3;for(const sign of [-1,1]){const pts=[];for(let k=0;k<=60;k++){const t=.50+k/60*(Math.PI-1),r=4.0*Math.sin(t)**2;pts.push(new THREE.Vector3(sign*r*Math.sin(t)*Math.cos(phi),r*Math.cos(t),sign*r*Math.sin(t)*Math.sin(phi)))}line(pts,col,.32)}}
  if(i===3){for(const sign of [-1,1]){const pts=[];for(let k=0;k<=96;k++){const a=k/96*Math.PI*2,r=.92+.045*Math.sin(a*7);pts.push(new THREE.Vector3(r*Math.cos(a),sign*2.42,r*Math.sin(a)))}line(pts,0x56ffb5,.8)}}
 }
 return g;
}
