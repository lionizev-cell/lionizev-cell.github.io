'use strict';
// No network, no data store or chat. Exercise the local advisor's decisions and UI actions.
const assert = require('node:assert/strict');
const {PLKAdvisor80:advise} = require('../advisor80.js');
const L={birth:'/palangtuaylek.html',policy:'#policy',sample:'#sample399',deep:'#deep399',stock:'#stock'};
const cases=[
  ['อยากให้คุณธันวางเลขแต่จะหาเบอร์เอง',/2,999.*30 วัน.*ไม่รวมค่าเบอร์/,'สนใจวางเลข 2999'],
  ['ไม่มีเวลาหาเบอร์เอง',/เริ่ม 5,999.*รวมค่าเบอร์/,'สนใจเบอร์ 5999'],
  ['เบอร์พร้อมใช้มีค่ารายเดือนหรือไม่',/ไม่รับจอง.*รายเดือน.*ตรวจ|ไม่รับจอง.*รายเดือน.*สัญญา/],
  ['งบ 4,500 อยากได้เบอร์พร้อมใช้',/งบนี้ยังไม่ถึง.*5,999/],
  ['2999 ถ้าหาเบอร์ไม่ได้ทำยังไง',/ภายใน 30 วัน.*ส่วนลด.*ไม่คืนเงิน/],
  ['วางเบอร์เองกับให้จัดหาต่างกันอย่างไร',/2,999.*30 วัน[\s\S]*5,999[\s\S]*399/],
  ['๒,๙๙๙ กับ ๕,๙๙๙ ต่างกันไหม',/2,999[\s\S]*5,999/],
  ['เลือกแพ็กเกจไหนดี',/ให้.*ช่วยถึงขั้นไหน/],
  ['ควรเปลี่ยนเบอร์ไหม',/ฟรี.*ไม่จำเป็น/],
  ['เปลี่ยนเบอร์แล้วรวยแน่ไหม',/ไม่มีแพ็กเกจไหนรับประกัน/],
  ['รายงานเบอร์ 399 ได้กี่เบอร์',/ตัวอย่าง 5 เบอร์.*รวม 5 เบอร์.*30 วัน/],
  ['อยากหาเบอร์เอง',/วางเลขอย่างเดียว/]
];
const prompts=new Set();
function check(q,fields={}){
  const result={messages:[],lines:[],links:[]};
  const u={
    say:t=>result.messages.push(t),
    line:(a,t)=>result.lines.push(t),
    query:(a,l,t)=>prompts.add(t),
    link:(a,l,t)=>result.links.push(t),
    actions:()=>({}),hint:()=>{}
  };
  result.handled=advise({q,key:'help',phones:[],...fields},u,L);
  return result;
}
for (const [q,match,draft] of cases){
  const r=check(q);
  assert.equal(r.handled,true,q);
  assert.match(r.messages[0],match,q);
  if(draft)assert.equal(r.lines[0],draft);
  for(const destination of r.links)assert.ok([...Object.values(L),'#qkn'].includes(destination));
}
for(const q of prompts)assert.ok(check(q).handled,q);
for(const q of ['จ่าย 2,999 แล้ว', 'โอน 5999 แล้ว','รายงานเบอร์ 399 ขอรหัส', 'สลิป 2999', 'แพ็กเกจ 5999 เลขบัญชี',
                'เบอร์ท้าย 2999','ซื้ออีบุ๊ก 399','รายงานเบอร์ 399 ปลดล็อก','รายงานเบอร์ 399 เปิดไม่ได้']){
  assert.equal(check(q).handled,false,q);
}
for(const fields of [{key:'protect'},{key:'recover'},{fixedFaq:true},{service:{paid:true}},{task:'track'},{phones:['0800000042']}]){
  const r=check('อยากให้คุณธันวางเลข',fields);
  assert.equal(r.handled,false);
  assert.deepEqual([r.messages,r.links,r.lines],[[],[],[]]);
}
console.log('PASS local plan Q&A, service terms, follow-ups, budget, consent-safe links and support handoff.');
