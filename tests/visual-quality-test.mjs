import assert from 'node:assert/strict';
import {qualityStep} from '../web-preview/visual-quality.js';
import {VOICE_LEVELS} from '../web-preview/voice-levels.js';
let q=qualityStep(1.6,30,0,0,1.6);assert.equal(q.next,1.6);q=qualityStep(q.next,30,q.slow,q.fast,1.6);q=qualityStep(q.next,30,q.slow,q.fast,1.6);assert.ok(Math.abs(q.next-1.45)<1e-6);
assert.equal(qualityStep(.8,20,2,0,1.6).next,.8);assert.equal(qualityStep(1.6,60,0,7,1.6).next,1.6);assert.equal(qualityStep(1.1,45,2,7,1.6).next,1.1);
assert.equal(Object.keys(VOICE_LEVELS).length,12);assert.ok(Object.values(VOICE_LEVELS).every(v=>Number.isFinite(v)&&v>0&&v<=1));
console.log('PASS quality hysteresis, lower/upper bounds, 12 original voice gains');