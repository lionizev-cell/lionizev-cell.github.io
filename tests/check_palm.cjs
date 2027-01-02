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
  if(lines.length){
    assert.ok(['even','uneven'].includes(r.quality.lighting),name);
    assert.ok(['smooth','grainy'].includes(r.quality.texture),name);
    if(name==='grain')assert.equal(r.quality.texture,'grainy');
    if(name==='shaded')assert.equal(r.quality.lighting,'uneven');
  }
  const ids=new Set();
  for(const {id,runs,curve,coverage,evidence,sections} of lines){
    assert.ok(['continuous','partial','limited'].includes(coverage),name);
    assert.ok(['clear','soft'].includes(evidence),name);
    assert.equal(sections,runs.length,name);
    if(name==='gap')assert.notEqual(coverage,'continuous');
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
assert.equal(find(t.data.subarray(4),t.width,t.height,t.landmarks).error,'file');
assert.equal(find(t.data,t.width,t.height,[null,...t.landmarks.slice(1)]).error,'hand');
const detect=f=>find(f.data,f.width,f.height,f.landmarks);
// Camera smoothing can remove the single-pixel noise floor but leave textured
// patches with spurious valleys. Never turn these into readings.
let negatives=0;
for(const [noise,blur] of [[19,1],[32,1],[32,2]])for(let seed=1;seed<=4;seed++){
  const source=fixture({width:406,height:512,blank:true,noise,blur,seed,angle:10*seed});
  assert.equal(detect(source).error,'faint','smoothed noise '+noise+'/'+blur+'/'+seed);
  negatives++;
}
for(const angle of [0,27,-40,90]){
  const f=fixture({width:408,height:512,angle,blank:true});
  for(let i=0;i<f.hand.length;i++){
    const x=i%f.width,y=Math.floor(i/f.width);
    if(f.hand[i]&&(x+y)%16<3)
      for(let c=0;c<3;c++)f.data[4*i+c]-=33;
  }
  assert.equal(detect(f).error,'faint','repeating pattern '+angle);
  negatives++;
}
const soft=detect(fixture({width:406,height:512,strength:.31,blur:1,angle:31}));
assert.equal(soft.lines.length,3);
assert.ok(soft.lines.every(line=>line.evidence==='soft'));
for(const angle of [0,30,50,90]){
  const noisy=fixture({name:'dark',width:406,height:512,noise:17,mirror:true,angle});
  assert.equal(detect(noisy).lines.length,3,'noisy palm '+angle);
}
console.log(negatives+' false trace suppression checks, soft creases and mirrored noisy palms passed');
require('./palm_reading.cjs');
