'use strict';
const assert=require('node:assert/strict');
const {read}=require('../palm-reading.js').PalmReading;
const thresholds=[.17,.076,.073];
const label=['เส้นชีวิต','เส้นสมอง','เส้นหัวใจ'];
const focuses=['overview','work','love','balance'];
const headings=new Set();
let tests=0;
// Per line: omitted, straighter or curved. No fill-in from missing traces.
for(let n=1;n<27;n++){
  const states=thresholds.map((_,id)=>Math.floor(n/3**id)%3);
  const lines=Object.freeze(states.map((state,id)=>state&&Object.freeze({
    id,curve:thresholds[id]-(state===1?.000001:0),ratio:.78
  })).filter(Boolean).reverse());
  const baseline=read(lines);
  headings.add(baseline.headline);
  const prompts=new Set();
  const notes=new Set();
  for(const focus of focuses){
    const report=read(lines,focus);
    const {headline,intro,exercise,cards}=report;
    assert.equal(headline,baseline.headline);
    assert.equal(cards.length,lines.length);
    assert.match(exercise,/7 วัน/);
    assert.doesNotMatch(JSON.stringify(report),/undefined|NaN|อายุขัย|สุขภาพ|โรค|โชคลาภ|รับประกัน/);
    for(const text of [headline,intro,exercise])assert.ok(typeof text==='string'&&text.length);
    prompts.add(intro);
    notes.add(exercise);
    for(let i=0;i<3;i++){
      assert.equal(JSON.stringify(report).includes(label[i]),!!states[i]);
      const card=cards.find(c=>c.id===i);
      if(!states[i]){assert.equal(card,undefined);continue}
      const original=baseline.cards.find(c=>c.id===i);
      for(const field of ['title','observation','meaning','short','action','caution']){
        assert.ok(typeof card[field]==='string' && card[field].trim().length);
        if(field==='action'||field==='caution'){
          if(focus!=='overview')assert.notEqual(card[field],original[field]);
        }else assert.equal(card[field],original[field]);
      }
      assert.match(card.observation,states[i]===2?/โค้งกว้าง|โค้งชัด/:/ค่อนข้าง/);
      assert.match(card.observation,/เกือบตลอด/);
      assert.match(card.meaning,/ความเชื่อ/);
    }
    tests++;
  }
  assert.equal(prompts.size,4);
  assert.equal(notes.size,4);
  assert.deepEqual(read(lines,'unknown'),baseline);
}
assert.equal(headings.size,26);
const partial={id:1,curve:.04,ratio:.77999};
assert.match(read([partial]).cards[0].observation,/บางช่วง/);
assert.equal(read([partial,partial]).cards.length,1);
for(const invalid of [null,{},[],[null],[{...partial,id:4}],[{...partial,runs:[]}],
  [{...partial,curve:NaN}],[{...partial,curve:-1}],[{...partial,ratio:1.001}],[{...partial,ratio:0}]]){
  const report=read(invalid);
  assert.deepEqual(report.cards,[]);
  assert.match(report.exercise,/ถ่ายใหม่/);
}
console.log('Palm reading passed',tests,'shape/topic combinations, boundaries, partial coverage and invalid traces');
