import * as THREE from './vendor/three.module.js';
// XR standard thumbstick axes; compact gamepads may expose only one pair.
export function stickAxes(gamepad, dead=.18){
 const axes=gamepad?.axes||[],i=axes.length>=4?2:0;
 const x=Number(axes[i])||0,y=Number(axes[i+1])||0,len=Math.hypot(x,y);
 if(len<=dead)return new THREE.Vector2();
 const strength=Math.min(1,(len-dead)/(1-dead));
 return new THREE.Vector2(x/len*strength,y/len*strength);
}
// Project the controller ray onto the near sphere (or its tangent when off the edge).
export function trackball(ray,center,radius){
 const o=ray.origin.clone().sub(center),b=o.dot(ray.direction),disc=b*b-o.lengthSq()+radius*radius;
 const t=disc>=0?Math.max(0,-b-Math.sqrt(disc)):Math.max(0,-b);
 const p=o.addScaledVector(ray.direction,t);
 if(p.lengthSq()<1e-8)return ray.direction.clone().negate();
 return p.normalize();
}
export function boundedDrift(position,velocity,dt,radius=1.5){
 return position.clone().addScaledVector(velocity,Math.max(0,Math.min(dt,.05))).clampLength(0,radius);
}
