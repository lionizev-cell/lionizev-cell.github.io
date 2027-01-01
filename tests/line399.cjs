// Run with Node 24: node tests/line399.cjs
// No live sessions, receipts or network. A disposable public key is used in memory only.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { resolve } = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { webcrypto, randomBytes } = require('node:crypto');
const { subtle } = webcrypto;
const bytes = x => new TextEncoder().encode(x);
const base64 = x => Buffer.from(x).toString('base64');
const rnd = (len = 24) => randomBytes(len).toString('hex');
const sha = async value => Buffer.from(await subtle.digest('SHA-256', bytes(value))).toString('hex');
const origin = 'https://www.palangtuaylek.com';
const endpoint = 'https://young-mud-5850.lionizev.workers.dev/r399';
const file = resolve(__dirname, '../_workers/report399.mjs');
const db = new DatabaseSync(':memory:');
const q = (sql,...args) => {
  // D1 prepares statements lazily at batch execution.
  const stmt = () => db.prepare(sql);
  return {
    bind: (...params) => q(sql,...params),
    first: async column => {
      const row = stmt().get(...args);
      return (column ? row?.[column] : row) ?? null;
    },
    run: async () => {
      const {changes, lastInsertRowid} = stmt().run(...args);
      return {success:true, results:[], meta:{changes, last_row_id:lastInsertRowid}};
    },
    all: async () => ({success:true, results:stmt().all(...args), meta:{}})
  };
};
const env = {LINE_SECRET:rnd(32), DB:{
  prepare: q,
  async exec(sql) { db.exec(sql); },
  async batch(stmts) {
    db.exec('BEGIN');
    try {
      const res = [];
      for(const stmt of stmts) res.push(await stmt.run());
      db.exec('COMMIT');
      return res;
    } catch(err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}};
let now = Date.now();
let checks = 0;
function check(value, label) {
  assert.ok(value, label);
  console.log('PASS',++checks,label);
}
async function main() {
  const algorithm = {name:'RSASSA-PKCS1-v1_5',modulusLength:2048,
    publicExponent:Uint8Array.of(1,0,1),hash:'SHA-256'};
  const pair = await subtle.generateKey(algorithm, true, ['sign','verify']);
  const pub = base64(await subtle.exportKey('spki',pair.publicKey));
  const source = fs.readFileSync(file,'utf8');
  const testSource = source.replace(/(\bpub\s*=\s*)['"][\w+/=]+['"]/, (_,lhs)=>lhs+JSON.stringify(pub));
  assert.notEqual(testSource,source,'Expected inline pub constant in the worker');
  global.fetch = async () => { throw new Error('Network disabled for this test'); };
  const {report399} = await import('data:text/javascript;base64,'+base64(testSource));
  const call = async (body,login) => {
    const req = new Request(endpoint, login ? {} : {method:'POST',headers:{Origin:origin,
      'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(body)});
    const h = new Headers();
    const out = (o,status=200) => new Response(JSON.stringify(o),{status,headers:h});
    const redir = url => Response.redirect(url,302);
    const response = await report399({req,env,q,now,out,redir,h,rnd,sha,login});
    assert(response instanceof Response, 'Expected a Worker Response');
    return login ? response.headers.get('location') : response.json();
  };
  const callback = async name => {
    const verifier = rnd();
    const sub = await sha('line-test-'+name);
    const redirect = await call(null,{sub,name,challenge:await sha(verifier)});
    assert(redirect && redirect.startsWith(origin+'/palangtuaylek.html#r399.'),'Expected report redirect');
    const ticket = redirect.split('#r399.')[1];
    assert.match(ticket,/^[a-f0-9]{48}$/);
    return {op:'exchange',ticket,verifier};
  };
  const signIn = async name => {
    const request = await callback(name);
    const auth = await call(request);
    check(auth.ok && auth.name===name && auth.token,'LINE exchange for '+name);
    return {token:auth.token,request};
  };
  const receipt = async (p,code) => ({
    p, s:base64(await subtle.sign(algorithm.name,pair.privateKey,bytes(p))),
    code, province:'เลย',job:'ค้าขาย'
  });
  const list = async token => {
    const result=await call({op:'list',token});
    assert.ok(result.ok && Array.isArray(result.items),'list should return an array');
    return result.items;
  };
  const save = (token,item,consent=true) => call({op:'save',token,item,consent});
  const remove = (token,id) => call({op:'remove',token,id});
  const real=fs.readFileSync(resolve(__dirname,'../palangtuaylek.html'),'utf8');
  const client=real.slice(real.indexOf('(function reportLibrary()'),real.lastIndexOf('</script>'));
  const mockKey=base64(await subtle.sign(algorithm.name,pair.privateKey,bytes('t|selftest')));
  const pay=real.match(/var PLKPAY=\(function\(\)\{[\s\S]*?\n\}\)\(\);/)[0].replace(/var PUB="[^"]+"/,'var PUB="'+pub+'"').replace(/TS="[^"]+"/,'TS="'+mockKey+'"');
  const parseKey=real.match(/function chartKey\(inp\)\{[^\n]+/)[0];
  const dbStore=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}};
  class El{
    constructor(tag){this.isConnected=true;this.tagName=tag;this.type='';this.children=[];this.dataset={};this.events={};this.classList={contains:()=>false,add:()=>{},remove:()=>{}};this.hidden=false}
    append(...c){this.children.push(...c);c.forEach(el=>el.parent=this)} prepend(...c){this.children.unshift(...c);c.forEach(el=>el.parent=this)}
    setAttribute(){}remove(){this.parent.children=this.parent.children.filter(c=>c!==this);this.isConnected=false}
    replaceChildren(...c){this.children=c}
    querySelector(s){return s==='.unlocked'?{}:null}
    addEventListener(e,fn){this.events[e]=fn}dispatchEvent(){}scrollIntoView(){}focus(){}
    click(){return this.onclick?.(this)}
    findtxt(s){return this.children.find(x=>x.textContent?.includes(s))}
  }
  const device=()=>({session:dbStore(),local:dbStore()});
  const bill=await receipt('u|0800000999|12|5|1990|7:43|m','001122');
  let checked=0;
  async function boot(dev,ticket=''){
    const nodes={},get=id=>nodes[id]??=new El('div'),win=new El('win');
    win.crypto=webcrypto;
    get('notime').type='checkbox';
    const doc=new El('document');doc.body=new El('body');doc.getElementById=get;doc.createElement=t=>new El(t);doc.documentElement=new El('html');
    const loc={hash:'#return-report',assign:u=>{loc.u=u},protocol:'https:'};
    const remote=async(url,opts)=>{
      const body=JSON.parse(opts.body);
      if(url===endpoint)return Response.json(await call(body));
      if(!url.startsWith('https://script.google.com/')||!['p2code','p2resume399','p2recover399'].includes(body.action))throw Error('unexpected request');
      if(body.action==='p2recover399'){
        assert.equal(body.raw,'0039000600000101030140218000PLKdemo-TEST0075102TH91046D2D');
        assert.deepEqual(Object.keys(body).sort(),['action','chart','key','raw']);
      }else assert.equal(body.code,bill.code);
      if(body.action==='p2resume399')assert.equal(body.s,bill.s);
      assert.equal('u|'+body.key+'|'+body.chart,bill.p);
      if (checked<2)assert.equal(body.action,checked===0?'p2recover399':'p2resume399');
      checked++;
      return Response.json({ok:true,key:body.key,code:bill.code,rc:[{p:bill.p,s:bill.s}],pass:{n:1,t:now,c:body.chart}});
    };
    const mod=new Function('window','top','document','location','localStorage','sessionStorage','fetch','r399Ticket','CONFIG','setTimeout','clearTimeout',
      pay+'\n'+parseKey+`\nconst r10Pending=()=>{},CustomEvent=class {};const MODE='phone',CP_N=5,CP_DAYS=30,PROV=[['เลย']];const isOwner=()=>false,bundleHas=()=>false,normDigits=s=>s;
      function readForm(){const v=k=>document.getElementById(k).value;return {phone:v('phone'),sex:v('sex'),d:+v('dd'),m:+v('mm'),y:+v('yy')-543,h:+v('hh'),mi:+v('mi'),notime:document.getElementById('notime').checked}}
      `+client+'\nreturn PLKPAY')(win,win,doc,loc,dev.local,dev.session,remote,ticket,{club:endpoint.slice(0,-5)},()=>0,()=>{});
    await mod.ready;
    const wait=async pred=>{for(let i=0;i<70&&!pred();i++)await new Promise(r=>setTimeout(r,6));assert(pred(),get('r399Note').textContent)};
    return {get,win,doc,loc,pay:mod,wait};
  }
  const dev1=device(),ui1=await boot(dev1);
  const fi={phone:'0800000999',sex:'m',d:12,m:5,y:1990,h:7,mi:43,notime:false,provName:'เลย',jobText:'ค้าขาย'};
  const j=await ui1.pay.read399(fi.phone,'12|5|1990|7:43|m',{raw:'0039000600000101030140218000PLKdemo-TEST0075102TH91046D2D'});
  check(j.ok&&ui1.pay.code(fi.phone)===bill.code,'Old slip recovers a verified signed report and preserves original code');
  assert(j.ok);const paid=ui1.get('deep');
  ui1.doc.events['plk399-paid']({detail:{inp:fi,deep:paid}});
  check(paid.children[0].findtxt('เหลือ 4 เบอร์'),'Verified report displays remaining allowance');
  await paid.children[0].findtxt('ผูกรายงาน').click();
  async function simulateLINE(ui,dev){
    const link=new URL(ui.loc.u),challenge=link.searchParams.get('r399');
    assert.match(challenge,/^[0-9a-f]{64}$/);assert.equal(link.pathname,'/auth/line');
    assert(!ui.loc.u.includes(fi.phone)&&!ui.loc.u.includes(bill.code));
    const red=await call(null,{challenge,sub:await sha('LINE-demo'),name:'Test Account'});
    const back=await boot(dev,red.split('#r399.')[1]);
    await back.wait(()=>back.get('r399List').children.length>0);
    return back;
  }
  const ui2=await simulateLINE(ui1,dev1);const linkbtn=ui2.get('r399List').findtxt('ยืนยันผูก');
  check(linkbtn,'Customer must confirm on matched LINE identity');
  await linkbtn.click();
  check(ui2.get('r399Note').textContent.includes('ผูกกับ LINE แล้ว'),'Successful binding');
  const dev2=device(),ui3=await boot(dev2);
  await ui3.get('r399Login').click();
  const ui4=await simulateLINE(ui3,dev2);
  const row=()=>ui4.get('r399List').children.find(x=>x.className==='r399row');
  await ui4.wait(()=>row());
  let ran=false;
  ui4.get('gobtn').onclick=()=>{ran=true};
  await row().findtxt('เปิดเบอร์').click();
  check(ran&&ui4.get('phone').value===fi.phone&&ui4.get('job').value===fi.jobText&&ui4.get('yy').value==='2533'&&ui4.get('hh').value==='7'&&ui4.get('mi').value==='43'&&ui4.get('sex').value==='m','Second device automatically fills paid chart and starts analysis');
  check(checked===2&&ui4.pay.phone(fi.phone,'12|5|1990|7:43|m'),'Second device validates through existing payment service without a new pass or charge');

  const {token,request} = await signIn('Test');
  check(!(await call(request)).ok,'Exchange tickets are single-use');
  check(!(await list(token)).length,'New account starts empty');
  const first = await receipt('u|0812345678|12|5|1990|7:43|m','012345');
  check(!(await save(token,first,false)).ok && !(await list(token)).length,'Declining consent leaves the account unchanged');
  check((await save(token,first)).ok,'Save a signed paid phone receipt');
  const [initial] = await list(token);
  check(initial?.id && Object.entries(first).every(([k,v])=>initial[k]===v),'Restore a report with Thai text and a leading-zero code');
  check((await save(token,first)).ok && (await list(token)).length===1,'Re-saving does not duplicate an entitlement');
  const other = await signIn('Second');
  check(!(await list(other.token)).length,'A separate LINE account starts empty');
  const conflict = await save(other.token,first);
  check(!conflict.ok && conflict.error==='conflict' && !(await list(other.token)).length,'A receipt cannot silently move to another LINE account');
  const second = await receipt('u|0898765432|13|5|1990|x|f','987654');
  check((await save(other.token,second)).ok && (await list(other.token))[0].p===second.p,'Unknown-time birth data round-trips');
  const crossDevice = await signIn('Test');
  const restored = await list(crossDevice.token);
  check(restored.length===1 && restored[0].p===first.p,'A second device sees its own LINE account only');
  check((await remove(crossDevice.token,restored[0].id)).ok && !(await list(crossDevice.token)).length,'Unlinking removes only the saved copy');
  check((await list(other.token)).length===1,'Another account remains unchanged');
  check((await call({op:'close',token})).ok && !(await call({op:'list',token})).ok,'Closing a session signs out that device');
  check(!(await list(crossDevice.token)).length,'Closing one session preserves another device');
  const stale = await callback('Expired');
  const old=await boot(device()); old.pay.grace=()=>true;
  const unlocked=old.get('deep');
  old.doc.events['plk399-paid']({detail:{inp:fi,deep:unlocked}});
  const detail=unlocked.children[0].children.find(x=>x.tagName==='details');
  check(detail&&!unlocked.children[0].findtxt('ผูกรายงานนี้กับ LINE'),'Legacy result remains open, requires verification before LINE');
  const field=detail.children.find(x=>x.tagName==='label').children[0],verify=detail.findtxt('ตรวจรหัสเดิม');
  field.value='00';await verify.click();
  check(checked===2&&unlocked.children.length===1,'Incomplete legacy code makes no request');
  field.value=bill.code;await verify.click();
  check(checked===3&&unlocked.children[0].findtxt('ผูกรายงานนี้กับ LINE')&&field.value==='','Legacy migration offers opt-in only after old service verifies the report');
  now += 180001;
  check(!(await call(stale)).ok,'Expired callback requires login again');
  now += 420000;
  check(!(await call({op:'list',token:other.token})).ok,'Expired session requires login again');
  console.log(checks+' checks passed');
}
main().catch(err=>{
  console.error(String(err.stack||err).replace(/data:text\/javascript;base64,[a-zA-Z0-9+/=]+/g,'worker'));
  process.exitCode=1;
}).finally(()=>db.close());
