'use strict';
// Only synthetic DOM events. No analytics loader, network, account or storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src=fs.readFileSync('plk-measure.js','utf8');
const logic=src.slice(src.indexOf('  // Assistant events use'),src.indexOf('  // Only fixed event'));

function fixture(home=false){
  let panel;
  const hooks={},frames=[],events=[];
  const state={consent:'yes',excluded:false,app:false,restore:false,unlocked:false,sample:false};
  const root={querySelector(s){
    if(s==='.plans51')return panel;
    if(s==='#deep[hidden]')return !state.unlocked;
    return s.includes('.smphead') && state.sample;
  }};
  const submit={disabled:false,isConnected:true,closest:s=>s==='#result'?root:s.includes('payopen')?{}:null};
  function listen(k,fn){(hooks[k]??=[]).push(fn)}
  function fire(k,e={}){for(const fn of hooks[k]||[])fn(e)}
  const ctx={
    window:{addEventListener:listen},
    document:{addEventListener:listen,getElementById:id=>id==='slipgo'?submit:null,
      documentElement:{matches:()=>state.app},body:{matches:()=>state.restore}},
    sessionStorage:{getItem:()=>null,removeItem(){}},setTimeout,clearTimeout,
    requestAnimationFrame:fn=>frames.push(fn),
    phone:!home,home,enabled:true,read:()=>state.consent,excluded:()=>state.excluded,
    key:'consent',info:{page_title:'test'},id:'test',tag:(...args)=>events.push(args)
  };
  vm.runInNewContext(logic,ctx);
  function replace(){
    if(panel)panel.isConnected=false;
    panel={isConnected:true,matches:s=>s==='.plans51',hidden:false,
      closest:s=>s==='[hidden]'?panel.hidden:s==='#qko .q50-offer'?home:s==='#result'&&!home?root:null};
    return panel;
  }
  function click(key,trust=true){
    const action={dataset:{plkAction:key},matches:s=>s==='.jump51'&&key==='start',
      closest:s=>s==='.plans51'&&key!=='outside'?panel:null};
    const target={closest(s){
      if(s.includes('.jump51')&&['plan','source','start','outside'].includes(key))return action;
      if(s.includes('#slipgo')&&key==='submit')return submit;
      if(s.includes('#plkGaChoice')&&key==='revoke')return {};
      return null;
    }};
    fire('click',{isTrusted:trust,target});
  }
  function names(){
    for(const [type,,data] of events){
      assert.equal(type,'event');
      assert.deepEqual(Object.keys(data).sort(),['page_title','send_to']);
    }
    return events.splice(0).map(row=>row[1]);
  }
  replace();
  return {state,replace,click,fire,names,submit,ready:()=>fire('plk-plans-ready',{detail:panel}),
    frame:()=>frames.splice(0).forEach(fn=>fn()),verify:()=>ctx.window.PLKMetrics.verified()};
}
for(const home of [true,false]){
  const t=fixture(home);
  t.ready();t.ready();t.frame();
  assert.deepEqual(t.names(),['free_result_ready']);
  t.click('start');t.click('plan');t.click('source');t.click('source');
  assert.deepEqual(t.names(),['package_399_interest','package_2999_interest',
                              'package_5999_interest','package_5999_interest']);
  t.click('start',false);t.click('plan',false);t.click('preview');t.click('outside');t.verify();
  t.replace();t.ready();t.replace();t.frame();
  assert.deepEqual(t.names(),[]);
  t.ready();t.frame();
  assert.deepEqual(t.names(),['free_result_ready']);
  for(const k of ['consent','excluded','app','restore',...(home?[]:['sample','unlocked'])]){
    const old=t.state[k];
    t.replace();t.ready();t.state[k]=k==='consent'?'no':true;
    t.frame();t.replace();t.ready();t.click('plan');t.click('start');t.click('source');t.frame();
    t.state[k]=old;
    assert.deepEqual(t.names(),[],k);
  }
}
for(const path of ['ok','untrusted','no interest','replaced','restored','revoked','disabled','disconnected','late']){
  const t=fixture();
  if(path!=='no interest'&&path!=='late')t.click('start',path!=='untrusted');
  if(path==='replaced')t.replace();
  if(path==='restored')t.fire('plk399-paid');
  if(path==='revoked')t.click('revoke');
  if(path==='disabled')t.submit.disabled=true;
  t.click('submit');
  if(path==='late')t.click('start');
  if(path==='disconnected')t.submit.isConnected=false;
  t.names();t.submit.disabled=true;t.verify();t.verify();
  const expected=path==='disabled'||path==='disconnected'?[]:['report_399_slip_confirmed'];
  if(path==='ok')expected.push('package_399_slip_confirmed');
  assert.deepEqual(t.names(),expected,path);
}
console.log('Package events passed: both layouts, consent, opt-out, trusted clicks, deduplication and same-result attribution.');
