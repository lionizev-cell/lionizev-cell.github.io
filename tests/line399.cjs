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
