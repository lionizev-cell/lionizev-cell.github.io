// Unit tests of production readers and invalidation listeners with synthetic fields. No network.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('palangtuaylek.html','utf8'),duang=fs.readFileSync('duang.html','utf8')
function between(src,a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j)}
for(const page of [html,duang])for(const [,attrs,body] of page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(!/\bsrc=|application\/ld\+json|text\/plain/.test(attrs))new vm.Script(body)
}
const els={}
class E {
  constructor(id){this.id=id;this.value='';this.checked=false;this.handlers={};this.style={};this.firstElementChild=null;this.isConnected=true;this.elements=[]}
  addEventListener(name,fn){(this.handlers[name]??=[]).push(fn)}
  event(name,target){for(const f of this.handlers[name]||[]) f({target,currentTarget:this,preventDefault(){},stopImmediatePropagation(){}})}
  querySelectorAll(){return this.elements}
  closest(){return null}
  contains(el){return this===el}
  replaceChildren(){this.firstElementChild=null}
  before(){}
  focus(){}
  setAttribute(){}
}
const get=k=>els[k]??=new E(k)
const doc=new E('document'),win=new E('window')
doc.getElementById=get;doc.createElement=()=>new E();doc.documentElement={classList:{contains:()=>false}}
const ctx={document:doc,window:win,MODE:'phone',$:get,PROV:[['เลย',17,101]],jobOf:()=>-1,matchJobs:()=>[],ntTime:()=>({h:12,mi:0}),jobHint(){},render(){},queueMicrotask,smpClear(){},MutationObserver:class{observe(){}}}
vm.createContext(ctx)
function exec(code){return vm.runInContext(code,ctx)}
exec([
  between(html,'const LETTER=','function nameCalc('),
  between(html,'function nameCalc(','function nameSumInfo('),
  between(html,'function normDigits(','\n'),
  between(html,'function fixJobAge(','\n'),
  between(html,'const drafts30=','function setMode('),
  between(html,'function digits30(','function renderMode('),
  between(html,'function hsParse(','// อ่านคู่เลขทีละส่วน'),
  between(html,'const plkStage=','// นับขั้นการขายเพิ่ม'),
  between(fs.readFileSync('plk-campaign.js','utf8'),'function watch30(','// End UI state helpers')
].join('\n'))
get('notime').onchange=()=>{}
const put=fields=>{for(const [k,v] of Object.entries(fields))get(k).value=String(v)}
const read=(m,data)=>{ctx.MODE=m;put(data);return exec('readMode()')}
const pass=(m,data)=>{const r=read(m,data);assert(!r.error,m+' '+r.error);return r}
const reject=(m,data)=>assert(read(m,data).error,m+' should reject')
put({sex:'f',dd:29,mm:2,yy:2535,hh:0,mi:0,prov:0})
for(const v of ['๑กข ๒๓๔๕','1กข ๒๓45','1กข 2345'])assert.equal(pass('plate',{plate:v}).digits.join(''),'12345')
reject('plate',{plate:'A01'})
for(const m of ['house','shop']){
  assert.equal(JSON.stringify(pass(m,{[m]:'๘๘ / ๙'}).hparts),'[[8,8],[9]]')
  for(const v of ['12-3','1/2/3','1 2','12/','/12','ห้อง123'])reject(m,{[m]:v})
}
assert.equal(pass('bank',{bank:'๑๒๓-๔-๕๖๗๘๙-๐'}).digits.join(''),'1234567890')
reject('bank',{bank:'123A4567890'})
assert.equal(pass('idcard',{idcard:'๐ ๐๐๐๐ ๐๐๐๐๐ ๐๐ ๐'}).digits.length,13)
reject('idcard',{idcard:'๐ ๐๐๐๐ ๐๐๐๐๐ ๐๐'})
assert.equal(pass('cmp',{phone:'๐๘๑๒๓๔๕๖๗๘',phone2:'+๖๖๘๑๒๓๔๕๖๗๙'}).p2,'0812345679')
reject('love',{})
reject('love',{sex2:'m',dd2:30,mm2:2,yy2:2535,hh2:0,mi2:0,prov2:0})
assert.equal(pass('love',{dd2:29}).B.d,29)
reject('love',{mi2:''});get('notime2').checked=true;assert(pass('love',{}).B.notime)
reject('name',{fname:'ABC'});pass('name',{fname:'ธนวัตน์',lname:'จิระเมธาทรัพย์'})
exec('swap30("name","biz")');assert.equal(get('dd').value,'');assert.equal(get('fname').value,'')
pass('biz',{fname:'ร้านทดสอบ',dd:7,mm:7,yy:2565,hh:0,mi:0,prov:0})
exec('swap30("biz","baby")');assert.equal(get('dd').value,'');assert.equal(get('lname').value,'')
pass('baby',{lname:'ทดลอง',dd:9,mm:7,yy:2560,hh:0,mi:0,prov:0,sex:'m'})
exec('swap30("baby","name")');assert.equal(get('fname').value,'ธนวัตน์');assert.equal(get('dd').value,'29')
exec('swap30("name","biz")');assert.equal(get('fname').value,'ร้านทดสอบ');assert.equal(get('dd').value,'7')
exec('swap30("biz","baby")');assert.equal(get('lname').value,'ทดลอง');assert.equal(get('dd').value,'9')
get('f').elements=['dd','plate','bank','notime2','fname'].map(get)
for(const id of ['dd','plate','bank','fname','notime2']){
  get('result').firstElementChild={};exec('plkStage.serviceReady()')
  if(id==='notime2'){get(id).type='checkbox';get(id).checked=!get(id).checked}else get(id).value+='1'
  get('f').event('input',get(id));assert(!get('result').firstElementChild,id)
}
for(const [form,field,box,fn] of [['f','dd','result','rememberChart30'],['pf','pdate1','pres2','rememberPair30']]){
  get(form).elements=[get(field)];get(box).firstElementChild={};exec(fn+'()')
  get(form).event('change',get(field));assert(get(box).firstElementChild)
  get(field).value='2020-01-01';get(form).event('change',get(field));assert(!get(box).firstElementChild)
}
console.log('forms30 passed: validated Thai & mixed digits, dates, names, separate drafts, stale checkout and horoscope clearing')
