import assert from 'node:assert/strict';
import {precisionFactor,comfortStrength} from '../web-preview/xr-navigation.js';
assert.equal(precisionFactor(true,2),.45);assert.equal(precisionFactor(false,2),1);assert.equal(precisionFactor(true,0,true),.30);
assert.equal(comfortStrength(0,true),0);assert.equal(comfortStrength(1.2,false),0);assert.ok(comfortStrength(.85,true)>0);assert.equal(comfortStrength(1.2,true),.63);
console.log('PASS precision and comfort strength');