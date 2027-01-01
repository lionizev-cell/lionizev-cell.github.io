/* Run from the site root. DOM fixture, no network and no live credentials. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const original=fs.readFileSync('palangtuaylek.html','utf8')
const guide=fs.readFileSync('easy-form.js','utf8')
const steps=original.slice(original.indexOf('(function phoneSteps(){'),original.indexOf('</script>',original.indexOf('(function phoneSteps(){')))
assert(steps.startsWith('(function phoneSteps(){'))
function run({hash='',search='?guide=1',once=false,recovery=false,pending=false,saved=null}={}){
  const elements={}, tasks=[],events=[], session={plk_guide_once:once?'1':null}
  let focused,form,submitted=0,profile={guest:false,jobFromHome:true}
  class E {
    constructor(tag,id){
      this.tagName=tag.toUpperCase();this.attrs={}; this.id=id||'';this.children=[];this.handlers={};this.hidden=false
      this.value='';this.checked=false;this.dataset={};this.options=[];this.text='';this.style={}
      const cl=new Set()
      this.classList={add:v=>cl.add(v),remove:v=>cl.delete(v),contains:v=>cl.has(v),toggle:(k,on)=>on?cl.add(k):cl.delete(k)}
    }
    set id(v){this._id=v;if (v)elements[v]=this}
    get id(){return this._id}
    set textContent(t){this.text=t;this.children=[]}
    get textContent(){return this.text+this.children.map(x=>x.textContent).join(' ')}
    get selectedOptions(){return this.options.filter(x=>x.value===this.value)}
    get childElementCount(){return this.children.length}
    matches(s){return s.split(/,\s*/).some(c=>c==='#'+this.id||this.classList.contains(c.slice(1))||this.sel===c)}
    closest(){return null}
    querySelector(s){return ({'.phtop':elements.phtop,'.jobpick':elements.jobpick,'label[for="job"]':elements.joblabel})[s]}
    querySelectorAll(s){return this.children.filter(e=>e.matches(s))}
    addEventListener(k,f){(this.handlers[k]??=[]).push(f)}
    dispatchEvent(e){this['on'+e.type]?.(e);for(const h of (this.handlers[e.type]||[]))h(e);if(this!==form&&e.bubbles)form.dispatchEvent(e)}
    click(){this.dispatchEvent({type:'click',target:this})}
    focus(){focused=this.id}
    scrollIntoView(){}
    append(...args){this.children.push(...args)}
    before(...args){form.children.splice(form.children.indexOf(this),0,...args)}
    after(...args){form.children.splice(form.children.indexOf(this)+1,0,...args)}
    setAttribute(k,v){this.attrs[k]=v}
    getAttribute(k){return this.attrs[k]??null}
    removeAttribute(k){delete this.attrs[k]}
    remove(){delete elements[this.id]}
    replaceChildren(...args){this.children=[...args]}
  }
  const get=id=>elements[id]
  const win=new E('window'), doc=new E('document')
  doc.body=new E('body');doc.getElementById=get;doc.createElement=t=>new E(t);doc.createComment=()=>new E('comment')
  if(recovery)doc.body.classList.add('r399Recovering')
  form=new E('form','f')
  for (const id of ['appview','plkPath','gobtn','uxJobStep','uxReview','uxYearRow','uxProfile','uxProfileStatus','uxUseSaved','uxOtherPerson','uxYearSwitch','uxYearName','uxYearHelp','uxEditPhone','uxEditBirth','uxEditJob','frmclr','memclr','memnote','skSee','jobchips','jobhint','plkReturn','r10Pending','result']) {
    assert(original.includes('id="'+id+'"'),id);form.append(new E('div',id))
  }
  for(const k of ['phtop','skn','skd','skt','uxHint','privbox','jobpick','joblabel','province','unk']) {
    const x=new E('div',k);x.classList.add(k);x.sel=({joblabel:'label[for="job"]',province:'label[for="prov"]',unk:'label[for="notime"]'})[k]
    form.append(x)
  }
  for(const k of ['nick','phone','job','notime'])new E('input',k)
  get('notime').type='checkbox'
  get('r10Pending').hidden=!pending
  for (const k of ['sex','dd','mm','yy','hh','mi','prov']) {
    const e=new E('select',k)
    e.options=['', '0','1','2','3','5','8','12','20','23','29','30','2535','2536','2568','3000','m','f'].map(value=>({value,textContent:({m:'ชาย',f:'หญิง','0':k==='prov'?'เลย':'00','3':'มีนาคม'})[value]||value}))
  }
  const context={document:doc,window:win,top:win,location:{hash,search},URLSearchParams,Event,CustomEvent,
    MutationObserver:class{observe(){}},setTimeout:f=>tasks.push(f),queueMicrotask:f=>tasks.push(f),
    sessionStorage:{getItem:k=>session[k],removeItem:k=>delete session[k]},localStorage:{getItem:()=>JSON.stringify(saved)},
    memDateOk:()=>true,plk10Profile:profile,plkClearForm(){for(const k of ['nick','phone','job','sex','dd','mm','yy','hh','mi','prov'])get(k).value='';get('notime').checked=false}}
  vm.createContext(context)
  win.addEventListener('plk20',e=>events.push(e.detail))
  vm.runInContext(steps,context);vm.runInContext(guide,context)
  const flush=()=>{while(tasks.length)tasks.shift()()}
  const submit=()=>{let stop=false;doc.dispatchEvent({type:'submit',target:form,preventDefault(){stop=true},stopImmediatePropagation(){}});if(!stop)submitted++;flush()}
  const put=(k,v)=>{if(k==='notime')get(k).checked=v;else get(k).value=v;get(k).dispatchEvent(new Event('change',{bubbles:true}));flush()}
  const click=(k)=>{get(k).click();flush()}
  flush()
  return {get,win,doc,click,put,submit,flush,session,events,focus:()=>focused,submitted:()=>submitted,profile}
}
const active=t=>t.get('f').classList.contains('eg-on')
for (const args of [{hash:'#return-report'},{hash:'#recover399'},{hash:'#r399.session'},{hash:'#sample399'},{hash:'#stock'},{search:'?guide=1&r=old'},{search:'?guide=1&m=plate'},{recovery:true},{pending:true},{search:''}])assert.equal(active(run(args)),false)
const once=run({search:'',once:true});assert(active(once));assert.equal(once.session.plk_guide_once,undefined)
once.click('egFull');assert(!active(once));once.click('egStart');assert(active(once))
once.get('plkReturn').open=true;once.win.dispatchEvent({type:'pageshow'});assert(!active(once))
const t=run(),{get,put,click,submit,doc,flush}=t
assert(active(t));submit();assert.equal(t.focus(),'phone');assert.equal(t.submitted(),0)
put('phone','๐๘๐-๐๐๐-๐๐๔๒');submit();assert.equal(get('egProgress').value,2)
click('egNext');assert.equal(t.focus(),'sex')
put('sex','f');click('egNext');assert.equal(get('egProgress').value,3)
put('dd','29');put('mm','2');put('yy','2536');click('egNext');assert.equal(t.focus(),'dd')
put('yy','3000');put('dd','8');click('egNext');assert.equal(t.focus(),'yy')
put('yy','2535');put('dd','29');click('uxYearSwitch');assert.equal(get('yy').selectedOptions[0].textContent,'1992')
click('egNext');click('egNext');assert.equal(t.focus(),'hh')
put('hh','0');click('egNext');assert.equal(t.focus(),'mi')
put('notime',true);click('egNext');click('egNext');assert.equal(t.focus(),'prov')
put('prov','0');click('egNext');put('job','ครู');click('egNext')
assert.equal(get('egProgress').value,7);assert.match(get('uxReview').textContent,/ไม่ทราบเวลาเกิด/);assert.match(get('egWho').textContent,/080-000-0042/)
get('egEdits').children[3].click();put('notime',false);put('mi','0');click('egNext')
assert.equal(get('egProgress').value,7);assert.match(get('uxReview').textContent,/00:00/);assert.match(get('uxReview').textContent,/ครู/)
get('mm').value='';submit();assert.equal(t.focus(),'mm');assert.equal(t.submitted(),0)
put('mm','2');click('egNext');click('egNext');click('egNext');click('egNext');submit();assert.equal(t.submitted(),1)
doc.dispatchEvent({type:'plk-stage',detail:'analysis_complete'});flush()
assert(!active(t));assert(t.events.every(x=>Object.keys(x).join()==='step' && /^guide_(start|back|error|review|done)$/.test(x.step)))
const guest=run();guest.put('phone','0800000043');guest.click('egGuest');assert(guest.profile.guest);assert.equal(guest.get('phone').value,'0800000043')
const own=run({saved:{sex:'f',dd:'8',mm:'3',yy:'2535',hh:'0',mi:'0',notime:false,prov:'0',job:'ค้าขาย'}})
own.put('phone','+66 80 000 0042');own.put('job','ครู');own.click('uxUseSaved')
assert.equal(own.get('egProgress').value,7);assert.match(own.get('uxReview').textContent,/ครู/);assert(!own.get('uxReview').textContent.includes('ค้าขาย'))
console.log('Offline form guide passed: activation, paid/recovery isolation, validation, Thai digits, +66, CE/BE, leap years, unknown and midnight, review edit and recheck, profile and guest, no sensitive event details')
const shown=run({search:''}),result=shown.get('result'),fake=shown.doc.createElement
const parent=fake('section'),panel=fake('div'),answers=[]
panel.parentElement=parent
panel.after=node=>parent.append(node)
parent.querySelector=()=>null
for(const [name,group] of [['การงาน','g'],['การเงิน','b'],['ความรัก','m']]){
 const summary=fake('summary'),detail=fake('details'),label=fake('h3')
 label.textContent=name;detail.querySelector=sel=>sel==='summary'?summary:label
 answers.push({dataset:{g:group},querySelector:()=>detail})
}
result.querySelector=sel=>sel.includes('.skpanel')?panel:null
result.querySelectorAll=()=>answers
shown.doc.dispatchEvent({type:'plk-stage',detail:'analysis_complete'});shown.flush()
assert(shown.get('egPlain').textContent.includes('ควรระวัง การเงิน'))
shown.get('egPlain').children[2].children[1].click()
assert.equal(answers[1].querySelector().open,true)
assert.equal(shown.submitted(),0)
assert.equal(shown.events.length,0)
console.log('Real report topic grouping and jumping fixture passed with no resubmission')
