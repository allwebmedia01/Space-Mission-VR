import assert from 'node:assert/strict';
import {ARRIVAL_PROFILES,arrivalProfile,journeySample} from '../web-preview/arrival-profile.js';
assert.equal(ARRIVAL_PROFILES.length,10);
assert.ok(arrivalProfile(7).vr>arrivalProfile(6).vr);
for(const p of ARRIVAL_PROFILES){assert.ok(p.vr>=5.9&&p.pc>=9);assert.ok(p.elevation>=0&&p.elevation<.5)}
for(const reduced of [true,false]){const d=reduced?.85:1.65;
 const a=journeySample(0,d,reduced),b=journeySample(d*.45,d,reduced),c=journeySample(d,d,reduced);
 assert.equal(a.alpha,0);assert.ok(a.depart);assert.ok(Math.abs(b.alpha-1)<1e-8);assert.equal(b.depart,false);assert.equal(c.alpha,0);assert.ok(c.done);
 for(let i=0;i<=100;i++){const x=journeySample(d*i/100,d,reduced);assert.ok(x.alpha>=0&&x.alpha<=1);assert.ok(x.offset.every(Number.isFinite));if(reduced)assert.deepEqual(x.offset,[0,0,0]);}
}
console.log('PASS per-body framing, smooth travel stages, fade and reduced motion');