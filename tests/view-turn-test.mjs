import assert from 'node:assert/strict';
import * as THREE from '../web-preview/vendor/three.module.js';
import {stepViewTurn,pivotViewRig} from '../web-preview/xr-navigation.js';
let yaw=0,pitch=0;for(let i=0;i<200;i++)({yaw,pitch}=stepViewTurn(yaw,pitch,0,-1,.05));assert.equal(pitch,Math.PI/3);
for(let i=0;i<300;i++)({yaw,pitch}=stepViewTurn(yaw,pitch,0,1,.05));assert.equal(pitch,-Math.PI/3);
const rig=new THREE.Group(),head=new THREE.Object3D();rig.add(head);head.position.set(.15,1.6,-.08);rig.updateMatrixWorld(true);const original=head.getWorldPosition(new THREE.Vector3()),q=head.quaternion.clone();pivotViewRig(rig,original,.7,.3);assert.ok(head.getWorldPosition(new THREE.Vector3()).distanceTo(original)<1e-6);assert.ok(head.quaternion.angleTo(q)<1e-6);assert.ok(rig.quaternion.angleTo(new THREE.Quaternion())>.5);
assert.equal(stepViewTurn(0,0,0,-1,.05).pitch,.022000000000000002);assert.ok(stepViewTurn(0,0,1,0,.05).yaw<0);
console.log('PASS bounded pitch, yaw direction, head pivot and unchanged tracked local pose');