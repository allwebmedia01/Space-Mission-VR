import assert from 'node:assert/strict';
import {wrapLabel,stackLabels} from '../web-preview/structure-labels.js';
const ctx={measureText:s=>({width:[...s].length*10})};
for(const text of ['แก่นโลหะของแข็ง รัศมีประมาณ 1,221 กม.','Molecular hydrogen','Averylongwordwithoutspaces']){
 const lines=wrapLabel(ctx,text,100);assert.ok(lines.length>0);assert.ok(lines.every(s=>ctx.measureText(s).width<=100));
}
for(const available of [1,3,9]){const h=[.7,1.2,.9,1.1],gap=.13,r=stackLabels(h,gap,available);assert.ok(r.factor>0&&r.factor<=1);assert.ok(r.centers[0]+h[0]*r.factor/2<=available/2+1e-8);for(let i=1;i<h.length;i++)assert.ok(r.centers[i-1]-h[i-1]*r.factor/2>=r.centers[i]+h[i]*r.factor/2+gap*r.factor-1e-8)}
console.log('PASS Thai and English text wrapping, variable-height card spacing and viewport fit');