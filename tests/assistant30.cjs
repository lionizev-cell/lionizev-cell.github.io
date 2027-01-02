// Run from site root with node tests/assistant30.cjs. DOM test doubles follow
// tests/easy_home.cjs. No real chat call, browser storage or transaction.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('plk-assistant.js','utf8');

const l='https://www.palangtuaylek.com/';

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

// Isolate the full original suite in each configuration, including counters and chat history.
async function test(advisor) {
const ids={},store=new Map();
let chatCount=0,checks=0,failed=false;
const ctx={
  document:{referrer:'',getElementById:id=>ids[id]??=new El(id),createElement:t=>new El(t),querySelector:()=>null},
  location:new URL(l),URL,setTimeout:()=>1,clearTimeout(){},addEventListener(){},innerHeight:780,
  sessionStorage:{getItem:()=>null,removeItem(){}},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
  PLKQuickRead:{},crypto:require('node:crypto').webcrypto,AbortController,
  async fetch(url,opt){
    const data=JSON.parse(opt.body);
    if(!url.endsWith('/v2')||!data.consent||!['อยากปรึกษาเรื่องการงานครับ','อยากปรึกษาเรื่องการเงินครับ'].includes(data.question))failed=true;
    ++chatCount;
    if(chatCount===3)return {status:429};
    return {ok:true,status:200,json:async()=>({ok:true,model:'gemma-4',answer:'เริ่มจากดูเรื่องที่สนใจก่อนครับ'})};
  }
};
ctx.top=ctx.window=ctx;
const last=()=>ids.paHistory.children.at(-1);
const all=el=>[el,...el.children.flatMap(all)];
async function ask(q,re,link){
  ids.paText.value=q;
  ids.paSend.click();
  await new Promise(done=>setImmediate(done));
  const reply=last().text();
  assert.match(reply,re,q+' -> '+reply);
  if(link)assert(all(last()).some(a=>a.href===link),q+' -> '+reply+' missing '+link);
  assert(!/ยังเปิดผลไม่ได้ครับ|0800009911|616161/.test(reply),reply);
  ++checks;
}
async function consent(){ids.paCloud.click();ids.paAgree.click();assert.equal(ids.paCloud.attrs['aria-pressed'],'true')}
    if(advisor) vm.runInNewContext(fs.readFileSync('advisor80.js','utf8'),ctx,{filename:'advisor80.js'});
    vm.runInNewContext(src,ctx,{filename:'plk-assistant.js'});
    assert.equal(typeof ctx.PLKAdvisor80,advisor?'function':'undefined');
    ids.paConsent.hidden=true;
    await consent();
    await ask('ซื้อแล้วเปิดไม่ได้',/ซื้อบริการไหน/,'/my-purchases.html');
    await ask('ซื้ออีบุ๊ก 399 แล้ว',/รหัส 6 หลัก/,'/my-purchases.html#ebook');
    await ask('รหัส 616161',/เพื่อความปลอดภัย/);
    await ask('ลืมรหัส',/อีบุ๊กเดิม/,'/my-purchases.html#ebook');
    await ask('ลืมรหัสอ่านอีบุ๊ก',/อีบุ๊กเดิม/,'/ebook.html');
    await ask('ลืมรหัส เบอร์ 0800009911',/อีบุ๊กเดิม/,'/my-purchases.html#ebook');
    assert.equal(all(last()).filter(a=>/recover399|return-report/.test(a.href)).length,0);
    await ask('ดูสมพงษ์ ๒๙๙',/สมพงษ์คู่ฉบับละเอียด 299 บาท/,'/duang.html#pair');
    await ask('ดวงคู่ 399 เทียบสมพงษ์ 299',/ดวงคู่แบบละเอียด 399 บาท/,'/sv-love.html');
    await ask('สมาชิก 199 ได้อะไร',/300 เบอร์/,'/palangtuaylek.html#consign');
    await ask('สมาชิก GOLD PLUS',/1,000 เบอร์/);
    await ask('สมาชิก GOLD PRO',/3,000 เบอร์/);
    await ask('จ่าย 399 แล้ว',/ซื้อบริการไหน/,'/my-purchases.html');
    last().find('รายงานเบอร์').click();
    await new Promise(done=>setImmediate(done));
    assert(last().find('เคยผูกแล้ว'));
    await ask('จ่าย 399 แล้ว',/ซื้อบริการไหน/,'/my-purchases.html');
    await ask('อีบุ๊ก',/รหัส 6 หลัก/,'/my-purchases.html#ebook');
    await ask('โอน 399 แล้ว',/ซื้อบริการไหน/,'/my-purchases.html');
    await ask('ซื้ออีบุ๊ก 399 แล้ว',/รหัส 6 หลัก/);
    await ask('เปิดรายงานเดิม',/เคยผูกแล้ว/);
    await ask('แพ็กรวม 999 รวมอีบุ๊กไหม',/อีบุ๊กแยกต่างหาก/,'/my-purchases.html#pack');
    await ask('ดูอาชีพ 199',/อาชีพที่ใช่/,'/duang.html');
    await ask('จ่ายสมาชิก 199 แล้ว',/บัญชี LINE เดิม/,'/my-purchases.html#club');
    await ask('ผูก LINE แล้ว',/เปิดรายงานของฉัน/,'/palangtuaylek.html#return-report');
    await ask('ดูดวงเต็ม 399',/ผูกดวงฟรี/,'/duang.html');
    await ask('อยากดูทะเบียนรถราคาเท่าไร',/399 บาท/,'/sv-plate.html');
    for(const [q,part] of [
      ['สมพงษ์','pair'],['ดูดวงคู่','couple'],['วอลเปเปอร์','wallpaper'],['ชุดเลขมงคล','lucky'],
      ['เลขบัญชี','numbers'],['บัตรประชาชน','numbers'],['บ้านเลขที่','numbers'],['ทะเบียนรถ','numbers'],
      ['ตั้งชื่อลูก','name'],['วิเคราะห์ชื่อ','name'],['ดูดวง','duang'],['ดวงปี 2570','year'],['ดูอาชีพ','career'],
      ['หาฤกษ์','auspicious'],['โลโก้','design'],['นามบัตร','design'],['แพ็กเปิดร้าน','design'],['แพ็กรวม 999','pack'],
      ['ร้อยเรียงเบอร์','custom'],['e-book','ebook']
    ])await ask('ซื้อ'+q+'แล้ว',/ยังไม่ต้องโอนซ้ำ/,'/my-purchases.html#'+part);
    await ask('OTP 616161',/เพื่อความปลอดภัย/);
    await ask('เบอร์คะแนนสูงหมายความว่าดีทุกด้านหรือไม่',/คะแนนรวมเป็นการประเมิน/);
    await ask('เบอร์คะแนนสูงหมายความว่าดีทุกด้านหรือไม่ครับ?',/คะแนนรวมเป็นการประเมิน/);
    if(advisor){
      const draft=title=>'https://line.me/R/oaMessage/%40367xgtjh/?'+encodeURIComponent(title);
      await ask('อยากให้คุณธันวางเลขแล้วจะหาเบอร์เอง', /2,999.*30 วัน.*ไม่รวมค่าเบอร์/,draft('สนใจวางเลข 2999'));
      await ask('อยากได้เบอร์พร้อมใช้', /เริ่ม 5,999.*รวมค่าเบอร์/,draft('สนใจเบอร์ 5999'));
      await ask('อยากทราบ 2999 ถ้าหาเบอร์ไม่ได้', /ส่วนลด.*ไม่คืนเงิน/);
      await ask('เบอร์พร้อมใช้มีค่ารายเดือนหรือไม่', /สัญญา/,'/palangtuaylek.html#policy');
      await ask('ควรเปลี่ยนเบอร์ไหม', /ไม่จำเป็น/,'#qkn');
      await ask('งบ 4000 อยากได้เบอร์พร้อมใช้',/ยังไม่ถึง/,'/palangtuaylek.html#stock');
      await ask('ดูรายงานเบอร์ 399 ได้กี่เบอร์',/ตัวอย่าง 5 เบอร์.*รวม 5 เบอร์/,'/palangtuaylek.html#sample399');
      await ask('เลือกแพ็กเกจไหนดี',/2,999[\s\S]+5,999[\s\S]+399/);
      last().find('ให้จัดหาพร้อมซิม').click();
      await new Promise(done=>setImmediate(done));
      assert.match(last().text(),/เริ่ม 5,999.*รวมค่าเบอร์/);
      await ask('โอน 399 แล้ว',/ซื้อบริการไหน/,'/my-purchases.html');
      await ask('OTP 616161',/เพื่อความปลอดภัย/);
    }
    assert.equal(chatCount,0);
    const general='อยากปรึกษาเรื่องการงานครับ';
    await ask(general,/เริ่มจากดูเรื่องที่สนใจ/);
    await ask(general,/ไม่ใช้โควตาเพิ่ม/);
    assert.equal(chatCount,1);
    ids.paReset.click();
    await consent();
    await ask(general,/เริ่มจากดูเรื่องที่สนใจ/);
    assert.equal(chatCount,2);
    await ask('อยากปรึกษาเรื่องการเงินครับ',/ถึงโควตา/);
    assert.equal(ids.paMode.textContent,'ตอบในเครื่อง');
    await consent();
    await ask(general,/ถึงโควตา/);
    assert.equal(chatCount,3);

    assert.equal(failed,false);
    assert.deepEqual([...store.keys()],['plk_web_chat_day_v2']);
    console.log('PASS',checks,'turns with advisor',advisor?'on':'off','- fixed service answers, payment routing, privacy, isolation, FAQ, duplicate, reset and limit (mock).');
}
test(false).then(()=>test(true)).catch(e=>{console.error(e);process.exitCode=1});
