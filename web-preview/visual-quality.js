import * as THREE from './vendor/three.module.js';
// Display shaders: approximate visual models, not radiative-transfer simulations.
export function createVisualQuality(){
 const ringEntries=new Set(),sunEntries=new Set(),sunPos=new THREE.Vector3(),centre=new THREE.Vector3(),normal=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3();
 function solar(map){const uniforms={map:{value:map},clock:{value:0}};const material=new THREE.ShaderMaterial({uniforms,vertexShader:'varying vec2 vUv;varying vec3 vP,vN,vV;void main(){vUv=uv;vP=normalize(position);vN=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:`uniform sampler2D map;uniform float clock;varying vec2 vUv;varying vec3 vP,vN,vV;
 float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){
 vec3 p=normalize(vP);float mu=max(0.,dot(normalize(vN),normalize(vV)));
 vec2 uv=vUv;uv.x+=.0008*sin(uv.y*37.+clock*.035);
 vec3 tex=texture2D(map,vec2(fract(uv.x),uv.y)).rgb;
 float imageLuma=dot(texture2D(map,vec2(fract(uv.x),uv.y),2.5).rgb,vec3(.30,.59,.11));
 float broad=n(p*8.5),flow=n(p*23.+clock*.012);
 vec3 q=p*112.+vec3(flow*1.7,clock*.008,0.);
 float g=n(q);float detail=n(q*1.8);
 float footprint=max(length(dFdx(q)),length(dFdy(q)));
 float visibility=1.-smoothstep(.35,1.5,footprint);
 float gran=mix(.55,smoothstep(.25,.76,g*.86+detail*.14),visibility);
 float network=smoothstep(.27,.72,flow);
 float activity=smoothstep(.53,.88,broad)*network;
 float spot=1.-.40*(1.-smoothstep(.025,.16,imageLuma));
 float limb=.47+.53*pow(mu,.55);
 float intensity=(.84+.085*gran+.14*activity+.08*imageLuma)*spot*limb;
 vec3 gold=mix(vec3(1.,.24,.035),vec3(1.,.73,.25),smoothstep(.35,1.1,intensity));
 vec3 c=gold*intensity; c=mix(c,vec3(1.,.89,.54)*intensity,activity*.46);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,toneMapped:false});sunEntries.add(material);return material}
 function ring(radius,map){const g=new THREE.RingGeometry(radius*1.28,radius*2.25,128,1),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));uv.setXY(i,(r-radius*1.28)/(radius*.97),.5)}
 const uniforms={map:{value:map},sun:{value:new THREE.Vector3()},center:{value:new THREE.Vector3()},planetRadius:{value:radius},lit:{value:1}};
 const mat=new THREE.ShaderMaterial({uniforms,side:THREE.DoubleSide,transparent:true,depthWrite:false,vertexShader:'varying vec2 vUv;varying vec3 worldPos;void main(){vUv=uv;worldPos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D map;uniform vec3 sun,center;uniform float planetRadius,lit;varying vec2 vUv;varying vec3 worldPos;void main(){vec4 c=texture2D(map,vUv);vec3 ray=normalize(sun-worldPos),o=worldPos-center;float t=-dot(o,ray),d=length(o+max(0.,t)*ray);float shadow=t>0.?smoothstep(planetRadius*.94,planetRadius*1.04,d):1.;float shade=mix(1.,.20+.80*shadow,lit);gl_FragColor=vec4(c.rgb*vec3(1.,.94,.83)*shade,c.a*.88);
 #include <colorspace_fragment>
 }`});const mesh=new THREE.Mesh(g,mat);mesh.rotation.x=-Math.PI/2;mesh.userData.ringRadius=radius;ringEntries.add(mesh);return mesh}
 function linkRingShadow(material,mesh,ringMesh,map){const u={sun:{value:new THREE.Vector3()},center:{value:new THREE.Vector3()},normal:{value:new THREE.Vector3()},radius:{value:1},map:{value:map},lit:{value:1}};mesh.userData.ringShadow=u;mesh.userData.shadowRing=ringMesh;
 material.onBeforeCompile=shader=>{Object.assign(shader.uniforms,{rsSun:u.sun,rsCenter:u.center,rsNormal:u.normal,rsRadius:u.radius,rsMap:u.map,rsLit:u.lit});shader.vertexShader='varying vec3 rsWorld;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nrsWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');shader.fragmentShader='varying vec3 rsWorld;uniform vec3 rsSun,rsCenter,rsNormal;uniform float rsRadius,rsLit;uniform sampler2D rsMap;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`vec3 rsRay=normalize(rsSun-rsWorld);float rsDen=dot(rsRay,rsNormal);
 if(abs(rsDen)>.0001){float rsT=dot(rsCenter-rsWorld,rsNormal)/rsDen;
 if(rsT>0.){float rr=length(rsWorld+rsT*rsRay-rsCenter)/rsRadius; if(rr>1.28&&rr<2.25){float a=texture2D(rsMap,vec2((rr-1.28)/.97,.5)).a;outgoingLight*=1.-.70*a*rsLit;}}}
 #include <opaque_fragment>`);};material.customProgramCacheKey=()=> 'observatory-ring-shadow-v36';material.needsUpdate=true;
 }
 function update(t,light,real){sunPos.copy(light.position);for(const m of sunEntries){if(m.userData.disposed){sunEntries.delete(m);continue}m.uniforms.clock.value=t}for(const m of ringEntries){if(!m.parent){ringEntries.delete(m);continue}m.getWorldPosition(centre);m.getWorldScale(scale);const u=m.material.uniforms;u.sun.value.copy(sunPos);u.center.value.copy(centre);u.planetRadius.value=m.userData.ringRadius*scale.x;u.lit.value=real?1:0;
 const sphere=m.parent.children.find(x=>x.userData.shadowRing===m);if(sphere){const sh=sphere.userData.ringShadow;m.getWorldQuaternion(q);normal.set(0,0,1).applyQuaternion(q);sh.sun.value.copy(sunPos);sh.center.value.copy(centre);sh.normal.value.copy(normal);sh.radius.value=u.planetRadius.value;sh.lit.value=u.lit.value}}}
 function dispose(o){if(o.material?.uniforms?.clock&&sunEntries.has(o.material)){sunEntries.delete(o.material)}ringEntries.delete(o)}
 return {solar,ring,linkRingShadow,update,dispose};
}
// Stable quality hysteresis, adjusted only outside XR to avoid resizing a live headset session.
export function qualityStep(current,fps,slow,fast,cap){slow=fps<40?slow+1:0;fast=fps>57?fast+1:0;let next=current;if(slow>=3){next=Math.max(.8,current-.15);slow=fast=0}else if(fast>=8){next=Math.min(cap,current+.10);slow=fast=0}return {next,slow,fast}}
