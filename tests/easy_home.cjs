// Run from repository root with node ../prep20/home_e2e.cjs. No network.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('plk-assistant.js','utf8');
const home=fs.readFileSync('index.html','utf8');
const l='https://www.palangtuaylek.com/';
let calls=[],events=[],handoffs=[],network=0;
class El {
  constructor(tag){Object.assign(this,{tag,children:[],attrs:{},hooks:{},dataset:{},style:{},value:'',textContent:'',hidden:false,classList:{toggle(){},add(){}}})}
  addEventListener(k,f){(this.hooks[k]??=[]).push(f)}
  dispatchEvent(e){for(let h of this.hooks[e.type]||[]) h(e)}
  append(...c){c.forEach(n=>{this.children.push(n);n.parentElement=this})}
  prepend(n){this.children.unshift(n)}
  setAttribute(k,v){this.attrs[k]=v}
  querySelector(){return null}
  querySelectorAll(){return []}
  after(){} focus(){} blur(){} scrollIntoView(){}
  getBoundingClientRect(){return {top:10,bottom:50}}
  get firstElementChild(){return this.children[0]}
  get childElementCount(){return this.children.length}
  remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(n=>n!==this)}
  replaceChildren(){this.children.length=0}
  click(){const e={type:'click',target:this,preventDefault(){this.defaultPrevented=true}};this.onclick?.(e);this.dispatchEvent(e);return !!e.defaultPrevented}
  text(){return this.textContent+' '+this.children.map(x=>x.text()).join(' ')}
  find(text){if(this.textContent===text)return this;for(const el of this.children){let n=el.find(text);if(n)return n}}
}
const ids={};
const doc={referrer:'',getElementById:id=>ids[id]??=new El(id),createElement:t=>new El(t),querySelector:()=>null};
const ctx={document:doc,location:new URL(l),URL,setTimeout:()=>1,clearTimeout(){},addEventListener(){},dispatchEvent(e){events.push(e.detail)},innerHeight:780,sessionStorage:{getItem:()=>null},localStorage:{getItem:()=>null},PLKQuickRead:{handoff:(...a)=>handoffs.push(a),occupationFor:()=>''},fetch(){network++;throw Error('no network')},plkEasy(k){calls.push(k)},CustomEvent:class{constructor(type,d){this.type=type;this.detail=d.detail}}};
ctx.top=ctx.window=ctx;
const flush=()=>new Promise(done=>setImmediate(done));
async function test(){
  vm.runInNewContext(src,ctx,{filename:'plk-assistant.js'});
  assert.equal(ids.assistant.hidden,false);
  const last=()=>ids.paHistory.children.at(-1);
  const find=(s)=>{const n=last().find(s);assert(n,'Missing '+s+' in '+last().text());return n};
  const ask=async(s)=>{ids.paText.value=s;ids.paSend.click();await flush();assert(!last().text().includes('ยังเปิดผลไม่ได้ครับ'));};
  ids.paConsent.hidden=true;ids.paCloud.click();ids.paAgree.click();
  assert.equal(ids.paCloud.attrs['aria-pressed'],'true');
  ids.assistant.dispatchEvent({type:'plk-help-start'});await flush();
  find('จ่าย 399 แล้ว เปิดผล').click();await flush();
  find('เคยผูกแล้ว').click();await flush();assert(find('เปิดรายงานของฉัน').click());assert.equal(calls.pop(),'account');
  find('ใช้รหัสหรือสลิปเก่า').click();await flush();assert.equal(find('กู้ด้วยสลิปเก่า').href,'/palangtuaylek.html#recover399');
  assert(find('ไม่มีทั้งสองอย่าง').click());assert.equal(calls.pop(),'help');
  await ask('จ่ายเงินไปแล้ว แต่ไม่รู้จะดูตรงไหนครับ');
  find('จำไม่ได้').click();await flush();assert(find('เปิดรายงานของฉัน').click());assert.equal(calls.pop(),'account');
  await ask('โอนแล้ว ยังไม่เห็นผล 399');
  assert(find('ตรวจรายการที่เพิ่งโอน').click());assert.equal(calls.pop(),'pending');
  await ask('ติดตามซิม 0800000011');
  assert(!last().text().includes('0800000011'));
  assert(find('ดูสถานะซิมของฉัน').click());assert.equal(calls.pop(),'track');
  await ask('พากรอกทีละข้อ 0800000011');
  let a=find('เริ่มกรอกทีละข้อ ฟรี');assert(a.href.endsWith('?guide=1'));assert(!a.href.includes('0800000011'));a.click();
  assert.equal(handoffs.at(-1)[0],'0800000011');
  await ask('จำเวลาเกิดไม่ได้ครับ');
  find('เริ่มกรอกทีละข้อ ฟรี');
  await ask('OTP 456789');assert(!last().text().includes('456789'));assert(last().text().includes('เพื่อความปลอดภัย'));
  await ask('ลืมรหัส ไม่มีสลิป');
  assert(last().text().includes('เจ้าหน้าที่ช่วย'));
  delete ctx.plkEasy;
  await ask('ผูก LINE แล้ว');
  assert(!find('เปิดรายงานของฉัน').click());assert(find('เปิดรายงานของฉัน').href.endsWith('#return-report'));
  assert.equal(network,0);assert(events.length>=2 && events.every(e=>JSON.stringify(e)==='{"step":"assistant_guide"}'));
  console.log('PASS deterministic mobile assistant, cloud consent on, 0 fetches, LINE, recovery, proof, pending, tracking, fallback, OTP, wizard and bounded handoff events.');
}
test().catch(e=>{console.error(String(e).slice(0,400),e.stack.split('\n').filter(x=>x.includes(' at ')).slice(0,3));process.exitCode=1})
