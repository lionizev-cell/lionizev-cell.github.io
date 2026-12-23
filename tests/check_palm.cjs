'use strict';
// Run from the repository root with "node tests/check_palm.cjs".
// Synthetic images with known landmarks test the crease stage, not the hand landmark model.
const { palmCreases: {find} }=require('../palm-lines.js');
const {cases,fixture}=require('./palm-fixtures.cjs');
const assert=require('node:assert/strict');
let count=0;
for (const t of cases()){
  const {data,width,height,landmarks,name,expect,truth}=t;
  const r=find(data,width,height,landmarks);
  const lines=r.lines||[];
  if(expect==='none')assert.equal(lines.length,0,name);
  if(expect==='partial')assert.equal(lines.length,2,name);
  if(expect==='all')assert.equal(lines.length,3,name);
  const ids=new Set();
  for(const {id,runs,curve} of lines){
    const known=Object.values(truth)[id];
    assert.ok(!ids.has(id) && known.length>0,name+' unexpected or duplicate crease');
    ids.add(id);
    assert.ok(Number.isFinite(curve)&&curve>=0);
    const points=runs.flat();
    const err=points.map(p=>Math.min(...known.map(q=>Math.hypot(p[0]-q[0],p[1]-q[1]))));
    assert.ok(err.reduce((a,x)=>a+x,0)/points.length < .055*t.palmWidth,name+' off track');
  }
  count++;
}
const t=fixture('regular');
assert.equal(find(t.data,t.width,t.height,t.landmarks,{score:.99,categoryName:'Right'}).error,'back');
assert.equal(find(t.data,t.width,t.height,t.landmarks.map(p=>({...p,x:p.x/8,y:p.y/8}))).error,'near');
console.log(count+' crease cases passed, plus back-of-hand and framing checks');
