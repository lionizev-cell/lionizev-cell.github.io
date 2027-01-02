;(function(){
'use strict';
const $=id=>document.getElementById(id), guides=window.plkGuide||{};
const form=$('analysis'), result=$('result'), topics=$('topics');
// A named form control can mask the native reset method.
const resetFields=()=>HTMLFormElement.prototype.reset.call(form);
const phonePages=new Set(['dual','work','change','identity','business','couple']);
const asDigits=s=>s.replace(/[๐-๙]/g,c=>String(c.charCodeAt(0)-3664));
const today=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10);
const el=(tag,text)=>{
  const x=document.createElement(tag);
  if(text!==undefined)x.textContent=text;
  return x;
};
function focusOn(node){
  node.focus({preventScroll:true});
  node.scrollIntoView({block:'start'});
}
const siteLink=(label,url)=>{
  const link=el('a',label);
  link.setAttribute('href',url);
  return link;
};
let mode='', fields=[], revision=0, endFrame, data;
async function quickData(signal){
  if(data)return data;
  const res=await fetch('quick.json',{signal,credentials:'omit'});
  if(!res.ok)throw Error();
  const json=await res.json();
  if(!json?.p || Object.keys(json.p).length!==100)throw Error();
  data=json;
  return data;
}
// Reuse only the same in-page engine as index.html. Its frame never receives
// query parameters from the form, and its chart cache dies with the frame.
function loadEngine(){
  return new Promise((resolve,reject)=>{
    const f=el('iframe');
    f.hidden=true;f.tabIndex=-1;f.setAttribute('aria-hidden','true');
    f.title='คำนวณในเครื่อง';
    f.src='palangtuaylek.html?engine=1&work=1';
    const start=Date.now();
    const timer=setInterval(()=>{
      if(Date.now()-start>24000){stop();return}
      try{
        const w=f.contentWindow;
        if(typeof w?.plkWorkPreview==='function' && f.contentDocument.readyState!=='loading'){
          clearInterval(timer);resolve(w);
        }
      }catch(_){stop()}
    },80);
    const stop=()=>{
      clearInterval(timer); f.remove();
      reject(new Error('ยังโหลดตัวคำนวณเดิมไม่ได้ ตรวจการเชื่อมต่อแล้วลองใหม่'));
    };
    endFrame=stop;
    document.body.append(f);
  });
}
let controller;
function discard(){
  revision++;
  controller?.abort();controller=undefined;
  endFrame?.();endFrame=undefined;
  $('run').disabled=false;
  for(const id of ['cards','lead','headline','caption','steps','offers','related','warning','status'])$(id).replaceChildren();
  result.hidden=true;
  form.removeAttribute('aria-busy');
  fields.forEach(({box})=>box.removeAttribute('aria-invalid'));
}
function readFields(validate){
  const v=Object.create(null);
  for(const {def:d,wrap,box} of fields){
    const enabled=!d.show||d.show(v);
    wrap.hidden=!enabled;box.disabled=!enabled;
    if(!enabled){
      box.value='';box.checked=false;v[d.key]='';continue;
    }
    let val=d.type==='check'?box.checked:box.value.trim();
    const error=msg=>{
      box.setAttribute('aria-invalid','true');box.focus();throw Error(msg);
    };
    if(validate){
      if(!val&&!d.optional)error((d.type==='check'?'กรุณายืนยันว่า':d.type==='select'?'กรุณาเลือก':'กรุณากรอก')+d.label);
      if(val && d.type==='phone'){
        val=asDigits(val).replace(/[\s()–-]/g,'').replace(/^\+66/,'0');
        if(!/^0[689]\d{8}$/.test(val))error('กรุณาตรวจ'+d.label+' ใช้เบอร์มือถือไทย 10 หลัก ขึ้นต้น 06, 08 หรือ 09');
      }
      if(val && d.type==='date'){
        if(!/^\d{4}-\d\d-\d\d$/.test(val)||val<'1900-01-01'||val>(d.past?today():'2199-12-31'))error('ตรวจวันและปีของ'+d.label+' อีกครั้ง'+(d.past?' วันเกิดต้องไม่เกินวันนี้':''));
      }
      if(!box.validity.valid)error('กรุณาตรวจ'+d.label+' อีกครั้ง');
    }
    v[d.key]=val;
  }
  return v;
}
function makeField(d){
  const wrap=el('div'),label=el('label',d.label+(d.optional?' (เว้นได้)':''));
  const box=el(d.type==='select'?'select':'input');
  box.id='field-'+d.key;box.name=d.key;box.autocomplete='off';
  label.htmlFor=box.id;
  if(d.type==='select'){
    box.add(new Option('เลือก'+d.label,'',true,true));
    for(const [key,name] of d.options)box.add(new Option(name,String(key)));
  }else{
    box.type=({phone:'tel',check:'checkbox'})[d.type]||d.type;
    if(d.type==='phone'){box.maxLength=24;box.placeholder='0XX XXX XXXX';box.inputMode='tel'}
    if(d.type==='text'){box.maxLength=d.max||60;box.spellcheck=false}
    if(d.type==='date'){box.min='1900-01-01';box.max=d.past?today():'2199-12-31'}
  }
  box.required=!d.optional;
  wrap.append(label);
  if(d.type==='check'){wrap.className='consent';label.prepend(box)}else wrap.append(box);
  if(d.hint){
    const hint=el('small',d.hint);hint.id=box.id+'-hint';box.setAttribute('aria-describedby',hint.id);wrap.append(hint);
  }
  $('fields').append(wrap);
  return {def:d,wrap,box};
}
function route(){
  discard();
  resetFields();$('fields').replaceChildren();fields=[];
  const hash=location.hash.slice(1);
  mode=Object.hasOwn(guides,hash)?hash:'';
  const spec=guides[mode];
  topics.hidden=!!spec;$('reader').hidden=!spec;
  if(spec){
    document.title=spec.title+' | ความลับพลังตัวเลข';
    $('toolTitle').textContent=spec.title;$('desc').textContent=spec.desc;
    fields=spec.fields.map(makeField);readFields(false);
    $('toolTitle').focus({preventScroll:true});
  }else{
    document.title='เทียบเบอร์กับงานและชีวิต | ความลับพลังตัวเลข';
    if(hash && hash!=='topics')$('heading').textContent='เลือกหัวข้อที่พร้อมใช้งาน หรือลองโหลดใหม่';
    if(hash)$('heading').focus({preventScroll:true});
  }
  window.scrollTo(0,0);
}
function render(r){
  $('caption').textContent='ความลับพลังตัวเลข · '+guides[mode].title;
  $('headline').textContent=r.headline;
  $('lead').textContent=r.intro||'';
  for(const card of r.cards){
    const article=el('article');article.append(el('h3',card.title));
    if(card.text)article.append(el('p',card.text));
    if(card.items?.length){
      const ul=el('ul');
      card.items.forEach(text=>ul.append(el('li',text)));
      article.append(ul);
    }
    $('cards').append(article);
  }
  r.steps.forEach(text=>$('steps').append(el('li',text)));
  for(const [label,url] of r.links)$('related').append(siteLink(label,url));
  if(phonePages.has(mode)&&window===window.top&&new URLSearchParams(location.search).get('app')!=='1'){
    const orig=siteLink('ดูบริการวางเลขและจัดหาเบอร์','/#custom40');
    $('offers').append(orig);
    if(typeof window.PLKChoices51==='function'){
      const report=siteLink('ดูรายงาน 399 บาท','palangtuaylek.html#deep399');
      const sample=siteLink('ดูตัวอย่างรายงาน','palangtuaylek.html#sample399');
      try{orig.replaceWith(window.PLKChoices51(report,sample))}catch(_){}
    }
  }
  result.hidden=false;focusOn($('headline'));
}
async function submit(e){
  e.preventDefault();
  if(!guides[mode]||$('run').disabled)return;
  discard();
  const ticket=revision;
  let values;
  try{values=readFields(true)}catch(err){$('warning').textContent=err.message;return}
  form.setAttribute('aria-busy','true');
  $('run').disabled=true;$('status').textContent='กำลังวิเคราะห์ในเครื่อง…';
  const request=new AbortController();controller=request;
  const timeout=setTimeout(()=>request.abort(),15000);
  try{
    const dictionary=await quickData(request.signal);
    if(ticket!==revision)return;
    const h=window.guideHelpers(dictionary,loadEngine,today());
    const output=await guides[mode].read(values,h);
    if(ticket===revision)render(output);
  }catch(err){
    if(ticket===revision){
      $('warning').textContent=/^[ก-๙]/.test(err?.message||'')?err.message:'โหลดข้อมูลไม่สำเร็จ ตรวจการเชื่อมต่อแล้วลองใหม่อีกครั้ง';
      $('warning').scrollIntoView({block:'center'});
    }
  }finally{
    clearTimeout(timeout);
    if(ticket===revision){
      endFrame?.();endFrame=undefined;controller=undefined;
      $('run').disabled=false;form.removeAttribute('aria-busy');$('status').replaceChildren();
    }
  }
}
form.addEventListener('submit',submit);
function changed(){discard();readFields(false)}
form.addEventListener('input',changed);
form.addEventListener('change',changed);
$('reset').onclick=()=>{
  resetFields();changed();
  fields[0]?.box.focus();
};
$('done').onclick=()=>{resetFields();discard();location.hash='topics'};
$('edit').onclick=()=>focusOn($('toolTitle'));
$('print').onclick=()=>window.print();
window.addEventListener('hashchange',route);
window.addEventListener('pagehide',()=>{discard();resetFields();$('fields').replaceChildren();fields=[]});
window.addEventListener('pageshow',event=>{if(event.persisted)route()});
route();
})();
