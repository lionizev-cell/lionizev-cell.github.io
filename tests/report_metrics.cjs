const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const js=fs.readFileSync('plk-measure.js','utf8');
let sent=[],enabled=false,answer='no',excluded=false,listener;
const code=js.slice(js.indexOf('  // Only fixed event'),js.indexOf('  // Count deliberate'));
const fns={};const state={document:{getElementById:()=>null,body:{matches:()=>false},addEventListener:(n,f)=>fns[n]=f},phone:true,MODE:'phone',
enabled,read:()=>answer,excluded:()=>excluded,id:'TEST',info:{page_location:'https://www.palangtuaylek.com/palangtuaylek.html'},tag:(...a)=>sent.push(a)};
vm.runInNewContext(code,state);
const fire=s=>fns['plk-report-stage']({detail:s});
const data='PRIVATE-0800000001';
fire('recover_start');assert.equal(sent.length,0);
state.enabled=true;answer='yes';fire('library_open');fire(data);fire({stage:'recover_ok',phone:data});fire('recover_ok');
assert.equal(sent.length,3);assert.equal(sent[1][1],'report_open_time');assert.equal(sent[2][1],'report_recover_ok');
const change=()=>fns.change({target:{id:'phone',value:data},isTrusted:true});change();change();assert.equal(sent.length,4);
assert(!JSON.stringify(sent).includes(data));answer='no';fire('code_open');assert.equal(sent.length,4);
answer='yes';excluded=true;fire('code_open');assert.equal(sent.length,4);
console.log('Analytics consent, exclusions, sanitisation and deduplication passed');
