const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('easy-inbox.js','utf8');
class E{
 constructor(tag){Object.assign(this,{tag,children:[],disabled:false,hidden:false,isConnected:true,attrs:{},hooks:{},value:'',className:'',classList:{contains:()=>false},txt:''})}
 addEventListener(type,fn){this.hooks[type]=fn}
 setAttribute(k,v){this.attrs[k]=v}
 set textContent(s){this.txt=s;this.children.length=0}
 get textContent(){return this.txt+this.children.map(n=>n.textContent).join(' ')}
 append(x){this.children.push(x)}
 replaceChildren(...c){this.children=c}
 get childElementCount(){return this.children.length}
 querySelectorAll(q){return this.children.flatMap(n=>[...(q.split(',').some(term=>n.tag===term||'.'+n.className===term)?[n]:[]),...n.querySelectorAll(q)])}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 focus(){} scrollIntoView(){}
 event(type){return this.hooks[type]({preventDefault(){}})}
 async expand(){this.open=true;return this.event('toggle')}
}
const panel=new E('section'),els={'admp-inbox':panel,admin:new E('div'),adminpage:new E('section')};
let notices=[],watcher,truth=true,failed=false,stale=false,requests=[],saved=[],expire=false;
const sample={id:'S0A2123444493',kind:'deliver',at:1800023456712,updated:1800023456789,state:'accepted',tail:'0987',phone:'0800000987',carrier:'',parcel:'',reply:'',reference:'TEST-PAY',
 amount:1234,address:{name:'TEST <img src=x> Buyer',addr:'ABCD 12345',contact:'0800000222',line:'LINE-TEST'}};
const pickup={...sample,id:'S0A2123344492',kind:'pickup'};
const help={id:'H9A2123444493',kind:'lost',updated:sample.updated,at:sample.at,state:'received',reply:''};
const api={ownerTok:()=>truth,service20:async data=>{
 requests.push(data);if(expire)return {ok:false,reason:'owner'};
 if(data.action==='e20.inbox'){
   if(failed)throw Error('offline');
   return {ok:true,items:[sample,pickup,help],counts:{lost:4,sim:2,other:1,deliver:3,pickup:2},active:7,total:3}
 }
 if(data.action==='e20.update'){if(stale)return {ok:false,reason:'changed'};saved.push(data);return {ok:true}}
 throw Error('unexpected action')
}};
const C={PLKPAY:api,addEventListener(k,cb){notices[k]=cb},document:{getElementById:id=>els[id],createElement:t=>new E(t),documentElement:new E('html')},MutationObserver:class{constructor(cb){watcher=cb}observe(){} disconnect(){}}};
C.window=C.top=C;
const flush=()=>new Promise(done=>setImmediate(done));
async function main(){
 vm.runInNewContext(source,C);assert.equal(requests.length,0);
 truth=false;C.plkInbox20();assert.equal(requests.length,0);
 truth=true;panel.hidden=true;C.plkInbox20();assert.equal(requests.length,0);
 panel.hidden=false;C.plkInbox20();await flush();
 assert.equal(requests.length,1);assert.equal(requests[0].open,true);assert(panel.textContent.includes('easy20_guide_error'));assert.equal(panel.querySelectorAll('.i20Case').length,3);
 const card=n=>panel.querySelectorAll('.i20Case')[n];
 let c=card(0);await c.expand();
 assert(!panel.textContent.includes('TEST-PAY'));assert(!panel.textContent.includes('0800000987'));
 await c.querySelector('.i20Private').expand();
 assert(panel.textContent.includes('TEST <img src=x> Buyer'));assert(!panel.querySelector('img'));
 let form=c.querySelector('form');
 form.querySelector('select').value='shipped';await form.event('submit');assert(!saved.length);assert(form.textContent.includes('ชื่อขนส่ง'));
 const [carrier,parcel,gift]=form.querySelectorAll('input');carrier.value='TH Post';parcel.value='ab1234th';gift.checked=true;
 await Promise.all([form.event('submit'),form.event('submit')]);assert.equal(saved.length,1);assert.equal(saved[0].state,'shipped');assert.equal(saved[0].parcel,'AB1234TH');assert.equal(saved[0].gift,true);
 assert(!JSON.stringify(saved).includes('TEST'));assert(!JSON.stringify(saved).includes('0800000987'));
 c=card(1);await c.expand();form=c.querySelector('form');assert.equal(form.querySelectorAll('input').length,1);form.querySelector('select').value='ready';await form.event('submit');assert.equal(saved[1].state,'ready');
 c=card(2);await c.expand();form=c.querySelector('form');
 const [status,reply]=form.querySelectorAll('select');status.value='reply';reply.value='0800000222';await form.event('submit');assert.equal(saved.length,2);assert(form.textContent.includes('เลือกข้อความ'));
 reply.value=reply.children[1].value;stale=true;await form.event('submit');assert.equal(saved.length,2);assert(form.textContent.includes('หน้าจออื่น'));stale=false;
 const search=panel.querySelector('.i20Find');search.querySelector('input').value='h9a2123444493';await search.event('submit');await flush();assert.equal(requests.at(-1).find,help.id);
 failed=true;await panel.querySelector('.i20Filters').children[2].event('click');await flush();assert(panel.textContent.includes('ยังโหลดคิวไม่ได้'));failed=false;
 expire=true;await panel.querySelector('.i20Filters').children[2].event('click');await flush();assert(!panel.querySelector('.i20Case'));expire=false;
 C.plkInbox20();await flush();assert(card(0));panel.hidden=true;watcher();assert(!panel.textContent.length);assert(!source.includes('innerHTML'));
 console.log('PASS owner state, private details, card safety, aggregate data, delivery, pickup, parcel validation, double save, fixed replies, stale update, search, offline failure, expired owner, remove on hide.');
}
main().catch(e=>{console.error(e);process.exitCode=1})
