import {voiceFilename} from '../web-preview/voice-levels.js';
import assert from 'node:assert/strict';
import {createVoiceGuide,GUIDE_CAPTIONS,GUIDE_LEVELS} from '../web-preview/voice-guide.js';
import fs from 'node:fs';
let t=0,s={enabled:true,ready:true,body:3,layer:2,xr:false,transition:false,touring:false},busy=false,played=[];
const g=createVoiceGuide({context:()=>s,busy:()=>busy,play:id=>{played.push(id);busy=true},now:()=>t});
const step=n=>{t+=n;g.tick()},done=()=>{busy=false;step(1);step(1300)};
assert.equal(Object.keys(GUIDE_CAPTIONS).length,17);
for(const k of Object.keys(GUIDE_CAPTIONS)){assert.ok(fs.statSync(new URL('../web-preview/assets/voice/'+voiceFilename(k),import.meta.url)).size>0);assert.ok(GUIDE_LEVELS[k]>0&&GUIDE_LEVELS[k]<=1)}
assert.equal(g.request('not_supplied'),false);busy=true;g.interior(3);g.request('mode_explode',q=>q.layer===2);step(2000);assert.equal(played.length,0);done();assert.equal(played.at(-1),'mode_interior');done();assert.equal(played.at(-1),'interior_3');done();assert.equal(played.at(-1),'mode_explode');done();g.interior(3);step(1300);assert.equal(played.length,3);
for(let i=0;i<10;i++){if(i===3)continue;s.body=i;g.interior(i);step(1300);assert.equal(played.at(-1),'interior_'+i);done()}
g.reset();s.body=0;g.interior(0);s.body=1;step(1500);assert.equal(played.length,12);s.layer=0;g.arrive(1);g.arrive(7);s.body=7;step(1500);assert.equal(played.at(-1),'mode_compare');done();g.request('guide_speed');step(1500);assert.equal(played.at(-1),'guide_speed');done();g.request('guide_reset');s.enabled=false;step(1500);assert.equal(played.at(-1),'guide_speed');s.enabled=true;g.reset();s.xr=true;s.body=-1;step(4500);assert.equal(played.at(-1),'guide_select');done();step(46000);assert.equal(played.at(-1),'guide_idle');console.log('PASS all 17 assets and 10 body contexts, queue, no duplicate, reset, idle, mute');