'use strict';
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const {normalize,evaluate,guidance,compare,groups}=require('../match80.js');
const data=require('../quick.json');

for(const input of ['081-348-9256','๐๘๑ ๓๔๘ ๙๒๕๖','(081) 348.9256','66 81 348 9256','+66 ๘๑-๓๔๘-๙๒๕๖']){
  assert.equal(normalize(input),'0813489256');
}
for(const bad of [undefined,'','+0813489256','66','0000000000','1234567890','08099999999','08123','0+813489256','++++66813489256','0x813489256','<b>0813489256</b>']){
  assert.equal(normalize(bad),'');
}
assert.throws(()=>evaluate('',data));
assert.throws(()=>evaluate('0813489256',{p:{},g:{}}));

// Read only the original calculation lines, not the page, counters or UI. A future
// change to either the location map or the grade exceptions must fail this check.
const original=readFileSync(resolve(__dirname,'../index.html'),'utf8');
function span(from,to){
  const i=original.indexOf(from),j=original.indexOf(to,i+1);
  assert.ok(i>=0&&j>i,'Update the quick reader parity test alongside any changed formula');
  return original.slice(i,j);
}
const home=vm.runInNewContext(`(p,d)=>{
  ${span('const TAIL =','const word =')}
  ${span('const GAW =','function strip(')}
  const n={good:0,fair:0,warn:0};
  ${span('const tr = d.p[p[8]','for (const [where, a, b, way, ic]')}
  return [...TAIL,...GROUPS.flatMap(g=>g.slice(1))].map(([label,a,b])=>{
    const [pair,info]=read(a,b);return [label,pair,kind(info[0])].join('/');
  });
}`);
const seed='0813489256';
const rows=evaluate(seed,data);
const ids=[[8,9],[9,8],[8,7],[7,8],[6,7],[7,6],[5,6],[6,5],[5,4],[4,5],[3,4],[4,3],[9,3],[3,2],[2,1]];
let tested=0;
for(const [left,right] of ids){
  for(const pair of Object.keys(data.p)){
    const parts=seed.split('');
    parts[left]=pair[0];parts[right]=pair[1];
    const phone=parts.join('');
    const expected=Array.from(home(phone,data));
    const actual=evaluate(phone,data).map(r=>[r.title,r.pair,r.grade].join('/'));
    assert.deepEqual(actual,expected);
    tested++;
  }
}
assert.equal(tested,1500);
assert.equal(evaluate('0800000042',data)[0].label,'กลางค่อนระวัง');
assert.equal(evaluate('0806000001',data)[12].grade,'good');
for(const goal of Object.keys(groups)){
  const advice=guidance(rows,goal);
  for(const part of ['strength','note','next','action'])assert.ok(advice[part].trim().length);
  const same=compare(rows,rows,goal);
  assert.match(same.verdict,/ระดับเท่ากัน/);
  const band=grade=>rows.map(r=>({...r,grade}));
  const [up,down]=groups[goal];
  const base=band('fair'),second=band('fair');
  second[up].grade='good';
  assert.match(compare(base,second,goal).verdict,/น่าเทียบต่อ/);
  assert.match(compare(second,base,goal).verdict,/เบอร์เดิมได้เปรียบ/);
  second[down].grade='warn';
  const tradeoff=compare(base,second,goal);
  assert.match(tradeoff.verdict,/ได้อย่างเสียอย่าง/);
  assert.deepEqual(tradeoff.gains,[rows[up].title]);
  assert.deepEqual(tradeoff.losses,[rows[down].title]);
  const outside=rows.find(r=>!groups[goal].includes(r.id));
  if(outside){
    second[down].grade='fair';second[outside.id].grade='warn';
    assert.match(compare(base,second,goal).verdict,/นอกกลุ่ม/);
    assert.deepEqual(compare(base,second,goal).other,[outside.title]);
  }
}
console.log('15 quick positions x 100 pairs matched index, plus Thai/+66 validation and decision cases in 5 views');
