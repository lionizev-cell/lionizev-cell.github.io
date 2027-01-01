const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('palangtuaylek.html','utf8');
const cut=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)+1));
const inp={d:2,m:2,y:1990,h:7,mi:45,sex:'f',phone:'0800000100'};
const key='2|2|1990|7:45|f';
let checks=0;
function test({n=2,legacy=false,unbound=false,expired=false,network=false,app=false,pending=false}={}){
 const el={},store={},hits=[],stages=[]; let grant=0,sep='',live=true;
 class Tag{
   constructor(){this.isConnected=true;this.hidden=false;this.dataset={};this.children=[]}
   set id(s){el[s]=this}
   setAttribute(k,v){this[k]=v}
   append(t){this.children.push(t)}
   after(t){this.next=t}
   remove(){this.isConnected=false}
 }
 const $=k=>el[k];el.deep=new Tag();el.deep.hidden=true;el.h1r=new Tag();
 const receipt={};const start=Date.now()-(expired?31:4)*86400000;
 if(!legacy)store.plk_pass=JSON.stringify({[key]:{n,t:start}});
 if(legacy&&unbound)store.plk_unlocked=JSON.stringify([inp.phone]);
 else if(legacy)store.plk_chartpass=JSON.stringify({[key]:{ph:Array(n).fill('0800000101'),t:start}});
 const c=vm.createContext({$,document:{body:{matches:()=>false},documentElement:{classList:{contains:()=>app}},createElement:()=>new Tag()},
   r10Signal:s=>stages.push(s),MODE:'phone',plkStage:{valid:()=>live},navigator:{locks:{request:async (name,f)=>f()}},
   localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},isOwner:()=>false,bundleHas:()=>false,UNL_KEY:'plk_unlocked',PLKPAY:{
    phone:(ph,k)=>!!receipt[k+'-'+ph],hasSource399:()=>!legacy,passInfo:k=>expired||legacy?null:JSON.parse(store.plk_pass)[k],grace:()=>legacy,
    tryPass:async (ph,k)=>{hits.push(ph);if(network)return {ok:false};
      if(pending)await new Promise(r=>setTimeout(r,10));receipt[k+'-'+ph]=true;return {ok:true}}
   }});
 vm.runInContext(cut('const CP_KEY=','function phoneCodeNote(')+cut('function r10PassPanel(','function render(inp,r,isSample)'),c);
 const startState=JSON.stringify(store);
 const run=()=>c.r10PassPanel(inp,el.deep,()=>{grant++});
 const unlocked=()=>c.phoneUnlocked(inp);
 return {el,run,unlocked,hits,stages,stored:()=>JSON.stringify(store)!==startState,grant:()=>grant,edit:()=>live=false,store};
}
const ok=(v,l)=>{assert.ok(v,l);checks++};
(async()=>{
 for(const c of [{},{n:4},{legacy:true},{legacy:true,unbound:true}]){
  let q=test(c);ok(!q.unlocked(),'no implicit grant');q.run();ok(!q.stored()&&q.hits.length===0,'no mutations on render');
  q.el.r10Skip.onclick();ok(q.el.r10Confirm.hidden,'free selection');await q.el.r10Confirm.onclick();ok(!q.stored()&&!q.hits.length,'no use for free');
  q.el.r10Skip.onclick();await Promise.all([q.el.r10Confirm.onclick(),q.el.r10Confirm.onclick()]);ok(q.hits.length===(c.legacy?0:1),'single use');ok(q.grant()===1&&q.unlocked(),'confirmed');
 }
 for(const c of [{n:5},{expired:true}]){let q=test(c);q.run();ok(q.el.r10Confirm.hidden,'disabled when exhausted');await q.el.r10Confirm.onclick();ok(!q.hits.length,'no spend')}
 let q=test({pending:true});q.run();const pending=q.el.r10Confirm.onclick();q.edit();await pending;ok(!q.grant(),'late replies never open stale report');
 q=test({network:true});q.run();await q.el.r10Confirm.onclick();ok(!q.grant()&&!q.stored(),'denial no grant');
 q=test();q.run();q.store.plk_rc=JSON.stringify({['u|'+inp.phone+'|'+key]:'already received'});await q.el.r10Confirm.onclick();ok(!q.hits.length,'second tab receipt stops use');
 q=test();q.run();const p=JSON.parse(q.store.plk_pass);p[key].n=5;q.store.plk_pass=JSON.stringify(p);await q.el.r10Confirm.onclick();ok(!q.hits.length,'concurrent balance must be checked again');
 q=test({app:true});q.run();ok(!q.el.r10Confirm,'no app sales');
 console.log('Pass UI simulated claims',checks,'checks passed');
})().catch(e=>{console.log(e);process.exitCode=1});
