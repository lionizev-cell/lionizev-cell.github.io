/* Offline only. Exercise the actual UI bundle and its checkout hooks with synthetic receipts.
   A missing method intentionally fails the test if a status view attempts a charge or pass. */
const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=readFileSync('easy-paid.js','utf8');
const html=readFileSync('palangtuaylek.html','utf8');
const chart='12|5|1992|8:23|f', phone='0812345678', key='u|'+phone+'|'+chart;
function run({app=false,ok=false,expired=false}={}) {
  const store={},el={},actions=[],events=[],grants=new Set(),requests=[];
  class Tag {
    constructor(name){this.tag=name;this.dataset={};this.hidden=false;this.isConnected=true;this.children=[];this.evt={};this.classList={add:()=>{},remove:()=>{},contains:()=>false}}
    set id(s){el[s]=this;this._id=s} get id(){return this._id}
    setAttribute(k,v){this[k]=v} append(t){t.parentNode=this;this.children.push(t)}
    before(){} after(){} remove(){this.isConnected=false;delete el[this.id]}
    replaceChildren(){this.children=[]}
    querySelector(sel){return this.children.find(t=>t.tag===sel)}
    matches(){return false}
    addEventListener(k,h){this.evt[k]=h}
    click(){this.onclick?.();return this.evt.click?.()}
    focus(){}scrollIntoView(){}
  }
  const byId=name=>el[name]||(el[name]=new Tag(name));
  for(const id of ['f','plkReturn','r399Login','r399List','r399Local','r10Pending','r399Recover','r399Manual','r399RecoverBack','r10Home','deep','slipfile','slipgo','slipst'])byId(id);
  el.plkReturn.append(new Tag('summary'));el.r10Pending.append(new Tag('a'));
  el.r399Manual.onclick=()=>actions.push('manual');el.r399Recover.onclick=()=>actions.push('old');
  el.r10Home.onclick=()=>{el.plkReturn.open=false;actions.push('home')};
  const file={name:'offline-demo.png'};
  el.slipfile.files=[file];el.slipgo.disabled=el.slipfile.disabled=false;el.deep.hidden=true;
  const document=new Tag('document');document.getElementById=id=>el[id];document.createElement=t=>new Tag(t);document.body=new Tag('body');document.documentElement=new Tag('html');document.documentElement.classList.contains=()=>app;
  const ctx=vm.createContext({document,navigator:{onLine:true},setTimeout,clearTimeout,location:{search:''},MODE:'phone',
    localStorage:{getItem:k=>store[k]},CP_N:5,CP_DAYS:30,plkStage:{valid:()=>!!el.slipfile.disabled},chartKey:()=>chart,setMode:()=>{},
    PLKSlipQR:{read:async()=>({raw:'opaque-synthetic-qr'})},crypto:{subtle:{}},
    CustomEvent:class{constructor(k,opt){this.detail=opt.detail}},dispatchEvent:e=>events.push(e.detail),
    addEventListener:()=>{},plkEasy:op=>actions.push(op),plkStartGuide:()=>actions.push('guide'),
    PLKPAY:{code:()=> '001122',phone:(ph,k)=>grants.has('u|'+ph+'|'+k),read399:async(ph,k,proof,signal)=>{
      requests.push({ph,k,proof});
      if(signal.aborted||!ok)return {ok:false};
      grants.add('u|'+ph+'|'+k);return {ok:true};
    }}
  });
  ctx.window=ctx;ctx.top=ctx;
  vm.runInContext(source,ctx);
  if(ok)store.plk_pass=JSON.stringify({[chart]:{n:2,t:Date.now()-(expired?35:2)*86400000}});
  ctx.plkPaidUI?.initialize(async()=>{},()=>{});
  return {ctx,store,el,events,actions,grants,requests,file};
}
(async()=>{
 assert.equal(run({app:true}).ctx.plkPaidOpen,undefined);
 const {ctx,actions,el,store,events,requests}=run();
 assert.equal(ctx.plkPaidOpen('unknown'),false);
 ctx.plkPaidOpen('paid');el.p20Code.click();assert.deepEqual(actions,['manual']);
 ctx.plkPaidOpen('pending');el.p20Recheck.click();assert.deepEqual(actions,['manual','old']);
 ctx.plkPaidOpen('pending');el.p20Help.click();assert.equal(actions.at(-1),'help');
 ctx.plkPaidOpen('pending');el.p20First.click();assert.equal(actions.at(-1),'guide');
 store.plk_recent_check=String(Date.now()-1000);ctx.plkPaidOpen('pending');
 assert.ok(el.p20Menu.children.some(e=>e.textContent.includes('ยังยืนยันผล')));
 assert.equal(requests.length,0);
 assert.ok(events.every(e=>Object.keys(e).length===1 && /^paid_/.test(e.step)));
 for (const ok of [false,true]) {
  const z=run({ok});
  z.el.slipgo.disabled=z.el.slipfile.disabled=true;
  const runRetry=(msg='หลังบ้านตอบช้า')=>z.ctx.plkPaidUI.retry(z.file,{phone},z.el.slipgo,z.el.slipst,msg);
  assert.equal(await runRetry('จำกัด กรุณาพักสักครู่'),false);
  z.ctx.navigator.onLine=false;assert.equal(await runRetry(),false);z.ctx.navigator.onLine=true;
  const pending=runRetry();z.el.slipfile.files=[];assert.equal(await pending,false);z.el.slipfile.files=[z.file];
  assert.equal(z.requests.length,0);assert.equal(await runRetry(),ok);
  assert.equal(z.requests.length,1);
  assert.equal(z.requests[0].proof.raw,'opaque-synthetic-qr');
  assert.equal(z.grants.has(key),ok);
  assert.equal(JSON.stringify(z.store).includes('opaque-synthetic-qr'),false);
 }
 for(const expired of [true,false]){
   const z=run({ok:true,expired});z.ctx.plkPaidOpen('account');z.ctx.plkPaidUI.card(z.el.r399Local,key,true);
   assert.equal(z.el.r399Local.children.length,0);
   z.grants.add(key);z.store.plk_rc=JSON.stringify({[key]:'synthetic-signature'});
   z.ctx.plkPaidUI.card(z.el.r399Local,key,true);
   const card=z.el.r399Local.children[0],detail=card.querySelector('details');
   assert.match(card.querySelector('p').textContent,expired?/หมดช่วงเพิ่มเบอร์/:/เหลือ 3 เบอร์/);
   assert.ok(card.children.every(e=>!e.textContent.includes(phone)));
   assert.ok(card.querySelector('strong').textContent.includes('LINE'));
   detail.open=true;const btn=detail.querySelector('button');
   await Promise.all([btn.click(),btn.click()]);
   assert.equal(z.requests.length,1);assert.equal(z.requests[0].proof.code,'001122');
   assert.equal(z.requests[0].proof.s,'synthetic-signature');
 }
 if(html.includes('plkPaidUI?.retry')){
   assert.ok(html.includes('if(verified&&btn.isConnected&&plkStage.valid()&&PLKPAY.phone(inp.phone,chartKey(inp))){r10Pending(false);openDeep(true);return}'));
   assert.ok(html.includes('window.plkPaidUI?.initialize(loadReader,'));
   assert.ok(html.includes('window.plkPaidUI?.card(local,item.p,'));
 }
 console.log('Paid 399 offline tests passed: app-safe, privacy, status, manual, legacy, help, guided upload, one read-only lookup, stale/denied/offline protection, quota, LINE indication and duplicate suppression.');
})().catch(e=>{console.error(e);process.exitCode=1});
