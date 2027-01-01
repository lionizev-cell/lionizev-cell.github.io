// Add-on integration smoke tests. Uses in-memory buttons, synthetic actions and no network.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('easy-connect.js','utf8');
const measure=fs.readFileSync('plk-measure.js','utf8');
const script=measure.slice(measure.indexOf('  // One anonymous event'),measure.indexOf('  // Only fixed event'));
const events=[],handlers={};
let allow=false,excluded=false;
const measures={window:{addEventListener:(k,f)=>handlers[k]=f},phone:true,home:false,enabled:true,excluded:()=>excluded,read:()=>allow?'yes':'no',tag:(...a)=>events.push(a),id:'test',info:{}};
vm.runInNewContext(script,measures);
function emit(step){handlers.plk20({detail:{step,phone:'0800000001',tag:'extra'}})}
emit('help_sent');assert.equal(events.length,0);allow=true;emit('help_sent');emit('help_sent');emit('0800000001');emit('order_ok');excluded=true;emit('order_issue');
assert.deepEqual(events.map(x=>x[1]),['easy20_help_sent','easy20_order_ok']);assert.ok(!JSON.stringify(events).includes('0800000001'));
const setup=({verified=false,stale=false,ok=false,changed=false,owner=false,app=false}={})=>{
 let runs=0,issues=0,lookup=0,requests=0,ready=false;
 const entries={};let action,observer;
 class Watch{
   constructor(cb){this.cb=cb}
   observe(el){if(el===entries.slipfile)observer=this.cb}
   disconnect(){}
 }
 const file={},button={disabled:false,isConnected:true};
 Object.assign(entries,{f:{requestSubmit(){runs++}},slipfile:{files:[file],disabled:false},slipgo:button,slipst:{textContent:'ยังไม่ทราบผล อย่าโอนซ้ำ'},deep:{hidden:true},r399Local:{querySelectorAll:()=>[]}});
 const window={
  PLKPAY:{ownerTok:()=>owner,has:k=>k==='o|test',phone:()=>verified,call:async b=>{assert.equal(b.o,'o|test');assert.equal(b.s,'unit-test');requests++;return {ok:true}}},
  plkPaidUI:app?null:{initialize(load,refresh){refresh()},async retry(f){assert.equal(f,file);lookup++;return ok},issue(){issues++}},
  plkStartRoute20(){ready=true},plkInbox20(){}
 };
 const ctx={window,top:window,MODE:'phone',document:{getElementById:id=>entries[id],documentElement:{classList:{contains:()=>app}},addEventListener(n,f){if(n==='click')action=f}},
  MutationObserver:Watch,readForm:()=>({phone:'0800000001'}),chartKey:()=>'',plkStage:{valid:()=>!stale},setTimeout(){},clearTimeout(){},r10Pending(v){assert.equal(v,false)},
  localStorage:{getItem:()=>JSON.stringify({'o|test':'unit-test'})}};
 vm.runInNewContext(source,ctx);assert(ready);
 return {async click(){if(!action)return;action({target:button});if(changed)entries.slipfile.files=[];if(observer)await observer()},
  state:()=>[runs,issues,lookup,requests],api:window.PLKPAY};
};
(async()=>{
 const confirmed=setup({verified:true,ok:true});await confirmed.click();assert.deepEqual(confirmed.state(),[1,0,1,0]);
 for(const c of [{verified:false,ok:true},{ok:false}]){const q=setup(c);await q.click();assert.deepEqual(q.state(),[0,1,1,0])}
 for(const c of [{stale:true},{changed:true},{app:true}]){const q=setup(c);await q.click();assert.deepEqual(q.state(),[0,0,0,0])}
 const customer=setup();assert.equal((await customer.api.service20({action:'e20.inbox'})).ok,false);
 const admin=setup({owner:true});assert.equal((await admin.api.service20({action:'e20.order'})).ok,false);
 assert.equal((await admin.api.service20({action:'e20.inbox'})).ok,true);assert.equal(admin.state()[3],1);
 console.log('PASS receipt gate, stale and replaced files, app, owner call isolation, and consent-based allowlist');
})().catch(e=>{console.error(e);process.exitCode=1});
// Before the other assets arrive there must be no reachable transfer or upload controls.
{
 const glue=fs.readFileSync('plk-share.js','utf8');
 const guard=glue.slice(glue.indexOf('  // Keep transfer details inert'),glue.indexOf('  const load=(name,css)=>'));
 const original={go:true},queued=[original],store=[];
 let sent=0;
 const box={get firstChild(){return queued[0]},append(...e){queued.push(...e)},
  querySelector(k){return k==='[data-buygo]'&&queued.includes(original)?original:null}};
 const window={buyWire(){sent++}};
 const document={createElement(n){return n==='template'?{content:{append(c){store.push(queued.shift())}}}:{}},querySelectorAll:()=>[]};
 vm.runInNewContext(guard,{window,document});
 window.buyWire(box);
 assert.equal(sent,0);assert.equal(queued.includes(original),false);assert.equal(store[0],original);
 assert.ok(queued.some(e=>e.href==='https://lin.ee/TJ05Mnd'));
}
