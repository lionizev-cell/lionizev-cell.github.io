'use strict';
const assert=require('node:assert/strict');
const {read}=require('../palm-reading.js').PalmReading;
const thresholds=[.17,.076,.073];
const label=['เส้นชีวิต','เส้นสมอง','เส้นหัวใจ'];
const focuses=['overview','work','love','balance'];
const headings=new Set();
const interpretations=new Set();
const details=['meaning','caution','action'];
const direct=text=>{
  assert.ok(typeof text==='string' && text.trim().length);
  assert.doesNotMatch(text,/[?？]|หรือเปล่า|หรือยัง|ไหม$|ตรงกับคุณแค่ไหน/);
};
let tests=0;
// Per line: omitted, straighter or curved. No fill-in from missing traces.
for(let n=1;n<27;n++){
  const states=thresholds.map((_,id)=>Math.floor(n/3**id)%3);
  const lines=Object.freeze(states.map((state,id)=>state&&Object.freeze({
    id,curve:thresholds[id]-(state===1?.000001:0),ratio:.78
  })).filter(Boolean).reverse());
  const baseline=read(lines);
  const perLine=label.map(()=>Object.fromEntries(details.map(key=>[key,new Set()])));
  const notes=new Set();
  for(const focus of focuses){
    const report=read(lines,focus);
    const {headline,intro,exercise,cards}=report;
    direct(headline);
    direct(intro);
    assert.match(intro,/คุณ/);
    assert.ok(!headings.has(headline),'Repeated verdict '+headline);
    headings.add(headline);
    assert.ok(!interpretations.has(intro),'Repeated interpretation '+intro);
    interpretations.add(intro);
    assert.equal(cards.length,lines.length);
    assert.match(exercise,/7 วัน/);
    assert.doesNotMatch(JSON.stringify(report),/undefined|NaN|อายุขัย|สุขภาพ|โรค|โชคลาภ|รับประกัน/);
    notes.add(exercise);
    for(let i=0;i<3;i++){
      assert.equal(JSON.stringify(report).includes(label[i]),!!states[i]);
      const card=cards.find(c=>c.id===i);
      if(!states[i]){assert.equal(card,undefined);continue}
      const original=baseline.cards.find(c=>c.id===i);
      assert.equal(card.usable,true);
      for(const field of ['title','observation','short'])direct(card[field]);
      for(const field of ['title','observation'])assert.equal(card[field],original[field]);
      for(const field of details){
        direct(card[field]);
        perLine[i][field].add(card[field]);
      }
      assert.match(card.observation,states[i]===2?/โค้งกว้าง|โค้งชัด/:/ค่อนข้าง/);
      assert.match(card.observation,/เกือบตลอด/);
    }
    tests++;
  }
  for(const {id} of lines)for(const field of details){
    assert.equal(perLine[id][field].size,4,label[id]+' '+field+' should vary by topic');
  }
  assert.equal(notes.size,4);
  assert.deepEqual(read(lines,'unknown'),baseline);
}
assert.equal(headings.size,104);
assert.equal(interpretations.size,104);
const partial={id:1,curve:.04,ratio:.77999};
assert.match(read([partial]).cards[0].observation,/บางช่วง/);
assert.equal(read([partial,partial]).cards.length,1);
// Weaker evidence is still visible, but must not affect any conclusion.
const clear={...partial,ratio:.5,coverage:'partial',evidence:'clear'};
assert.equal(read([clear]).cards[0].usable,true);
const weak=[{evidence:'soft'},{coverage:'limited'},{ratio:.49999}];
function observeOnly(card){
  assert.equal(card.usable,false);
  assert.ok(card.observation.trim());
  for(const field of ['short',...details])assert.equal(card[field],'');
}
for(const focus of focuses){
  const strong=read([clear],focus);
  for(const quality of weak){
    const faint={...clear,id:0,curve:.2,...quality};
    const mixed=read([faint,clear],focus);
    assert.equal(mixed.cards.length,2);
    observeOnly(mixed.cards.find(c=>c.id===0));
    assert.deepEqual(mixed.cards.find(c=>c.id===1),strong.cards[0]);
    for(const field of ['headline','intro','exercise'])assert.equal(mixed[field],strong[field]);
    const only=read([faint],focus);
    assert.equal(only.cards.length,1);
    observeOnly(only.cards[0]);
    assert.match(only.exercise,/ถ่ายใหม่/);
  }
  const allWeak=read(weak.map((quality,id)=>({...clear,id,...quality})),focus);
  assert.equal(allWeak.cards.length,3);
  allWeak.cards.forEach(observeOnly);
  assert.match(allWeak.exercise,/ถ่ายใหม่/);
  assert.ok(!headings.has(allWeak.headline)&&!interpretations.has(allWeak.intro));
}
for(const invalid of [null,{},[],[null],[{...partial,id:4}],[{...partial,runs:[]}],
  [{...partial,curve:NaN}],[{...partial,curve:-1}],[{...partial,ratio:1.001}],[{...partial,ratio:0}]]){
  const report=read(invalid);
  assert.deepEqual(report.cards,[]);
  assert.match(report.exercise,/ถ่ายใหม่/);
}
console.log('Palm reading passed',tests,'distinct verdicts and interpretations, weak evidence, boundaries and invalid traces');
