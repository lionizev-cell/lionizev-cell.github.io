'use strict';
const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
const js=fs.readFileSync('plk-measure.js','utf8');
const code=js.slice(js.indexOf('  // Assistant events use'),js.indexOf('  // Only fixed event'));
const handlers={},posts=[];
let consent='yes',skip=false;
const ctx={window:{addEventListener:hook},document:{addEventListener:hook,getElementById:id=>id==='slipgo'?submit:null},sessionStorage:{getItem:()=>null,removeItem(){}},setTimeout,clearTimeout,enabled:true,phone:true,home:false,read:()=>consent,excluded:()=>skip,info:{page_title:'dummy'},tag:(...x)=>posts.push(x),id:'test',key:'test'};
function hook(k,fn){(handlers[k]??=[]).push(fn)}
const submit={isConnected:true,disabled:false,closest:s=>s.includes('payopen')?{}:null};
const click=(trusted=true)=>handlers.click.forEach(fn=>fn({isTrusted:trusted,target:{closest:s=>s.includes('#slipgo')?submit:null}}));
vm.runInNewContext(code,ctx);
const ok=ctx.window.PLKMetrics.verified;
ok();click(false);ok();submit.disabled=true;click();ok();submit.disabled=false;
consent='no';click();ok();consent='yes';skip=true;click();ok();skip=false;
click();submit.isConnected=false;ok();submit.isConnected=true;click();consent='no';ok();consent='yes';
assert.equal(posts.length,0);
click();assert.equal(posts.length,0);
submit.disabled=true;ok();ok();assert.equal(posts.length,1);assert.equal(posts[0][1],'report_399_slip_confirmed');
for (const key of ['quick_group','quick_sample','offer_seen','offer_jump','offer_sample','offer_details','offer_return','0800000042','test_input']){
 for(const handler of handlers.plk20){for(let i=0;i<3;i++)handler({detail:{step:key,personal:'test_input'}})}
}
assert.equal(posts.length,8);assert(!JSON.stringify(posts).match(/test_input|0800000042/));
console.log('Offline event checks passed: no prior payment or recovery counted, confirmed event once only, seven whitelisted stages gated by consent, no personal data');
