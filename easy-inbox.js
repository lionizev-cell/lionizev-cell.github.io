// Owner-only inbox. Access is rechecked by Apps Script on every request.
// No customer details are cached, used for analytics or copied into a reply.
(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const validId=s=>typeof s==='string' && /^[HS][A-F0-9]{12}$/.test(s);
  const kinds={paid:'ชำระแล้ว',lost:'เปิดผลเดิม',chart:'กรอกข้อมูลเกิด',sim:'สอบถามซิม',other:'เรื่องอื่น',deliver:'ซิมจัดส่ง',pickup:'ซิมรับที่ศูนย์'};
  const steps={received:'รับเรื่องแล้ว',review:'กำลังตรวจสอบ',reply:'ตอบแล้ว',closed:'ปิดเรื่อง',
    accepted:'รับคำสั่งซื้อแล้ว',packing:'เตรียมส่ง',shipped:'ส่งพัสดุแล้ว',delivered:'ถึงผู้รับแล้ว',
    register:'กำลังประสานศูนย์',ready:'พร้อมรับที่ศูนย์',collected:'รับซิมแล้ว'};
  const templates=['','รับเรื่องแล้ว กำลังตรวจสอบให้ครับ','กรุณากลับไปที่ “จ่าย 399 แล้ว” แล้วตรวจรายการเดิมอีกครั้ง ยังไม่ต้องโอนซ้ำ',
    'ลองเปิดรายงานจากเครื่องเดิมหรือ LINE บัญชีที่เคยผูกไว้ครับ','ถ้าจำเวลาเกิดไม่ได้ ให้เลือก “ไม่ทราบเวลาเกิด” แล้วตรวจข้อมูลอีกครั้ง',
    'กรุณาติดต่อเจ้าหน้าที่ผ่าน LINE ของเว็บไซต์ พร้อมแจ้งเฉพาะเลขรายการ อย่าส่งรหัสผ่านหรือ OTP',
    'ร้านกำลังเตรียมซิมครับ ติดตามสถานะได้ที่รายการนี้','ดูเลขพัสดุและชื่อขนส่งได้ที่รายการนี้ครับ',
    'กรุณาติดต่อร้านทาง LINE เพื่อยืนยันขั้นตอนรับซิมที่ศูนย์ครับ','ดำเนินการให้แล้วครับ หากยังติดขัด กรุณาแจ้งเลขรายการเดิมทาง LINE'];
  const statuses=k=>k==='deliver'?['accepted','packing','shipped','delivered','closed']:
    k==='pickup'?['accepted','register','ready','collected','closed']:['received','review','reply','closed'];
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const when=t=>Number.isFinite(+t)&&+t>0?new Date(+t).toLocaleString('th-TH',{
    day:'numeric',month:'short',year:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Bangkok'
  }):'ไม่ระบุเวลา';
  function node(parent,tag,text,cls){
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=String(text);
    if(cls)el.className=cls;
    parent.append(el);return el;
  }
  function btn(parent,label,fn,cls=''){
    const b=node(parent,'button',label,cls);b.type='button';b.addEventListener('click',fn);return b;
  }
  function field(parent,title,tag='input'){
    const label=node(parent,'label',title),el=node(label,tag);
    el.autocomplete='off';el.spellcheck=false;return el;
  }
  function option(parent,label,value){
    const el=node(parent,'option',label);el.value=value;return el;
  }
  function dashboard(panel,data){
    panel.replaceChildren();
    const counts=data.counts||{};
    const support=['paid','lost','chart','sim','other'].map(k=>[k,count(counts[k])]).sort((a,b)=>b[1]-a[1]);
    const volume=support.reduce((s,[k,n])=>s+n,0);
    const tiles=node(panel,'div',undefined,'i20Tiles');
    for(const [caption,value] of [['งานค้างทั้งหมด',count(data.active)],['ขอความช่วยเหลือ',volume],['สั่งซิม',count(counts.deliver)+count(counts.pickup)]]){
      const tile=node(tiles,'div');node(tile,'b',value);node(tile,'span',caption);
    }
    node(panel,'p','งานค้างรวมทุกช่วงเวลา อีกสองยอดนับรายการใหม่ใน 7 วันที่ผ่านมา','i20Small');
    const info=node(panel,'details');
    node(info,'summary',volume?'คำขอ 7 วันล่าสุด · พบบ่อยสุดเรื่อง'+kinds[support[0][0]]:'ปัญหาที่พบและวิธีอ่านสถิติ');
    const list=node(info,'div',undefined,'i20Bars');
    for(const [key,n] of support){
      const label=node(list,'label',kinds[key]+' · '+n+' เรื่อง');
      const bar=node(label,'progress');bar.max=Math.max(1,volume);bar.value=n;
    }
    node(info,'p','ยอดนี้มาจากคิวบริการในเว็บ หากต้องการดูขั้นตอนที่ลูกค้าติดขัด ให้ดูจำนวนเหตุการณ์ต่อไปนี้ใน GA4 เฉพาะผู้ที่ยินยอมให้เก็บสถิติ');
    const ul=node(info,'ul');
    for(const [step,name] of [['guide_start','เริ่มกรอก'],['guide_error','ต้องแก้ข้อมูล'],['guide_done','จบขั้นตอนกรอก'],['paid_missing','ยังไม่พบรายการ']]){
      const li=node(ul,'li',name+' ');node(li,'code','easy20_'+step);
    }
    node(info,'p','เทียบช่วงเวลาเดียวกัน เหตุการณ์อาจเกิดหลายครั้งต่อคน จำนวนครั้งจึงต่างจากจำนวนลูกค้า','i20Small');
  }
  function privateDetails(parent,item){
    const wrap=node(parent,'details',undefined,'i20Private');
    node(wrap,'summary',item.paymentReview?'ดูข้อมูลที่ส่งให้ร้านตรวจสอบ':item.kind==='deliver'?'ดูผู้รับและที่อยู่จัดส่ง':'ดูข้อมูลผู้รับซิมที่ศูนย์');
    const box=node(wrap,'div');
    // Materialise private fields only while the owner is viewing this section.
    wrap.addEventListener('toggle',()=>{
      box.replaceChildren();if(!wrap.open)return;
      const a=item.address||{};
      for(const [label,value] of [['เบอร์จอง',item.phone],['ผู้รับ',a.name],['ติดต่อ',a.contact],['LINE',a.line],
         ['ที่อยู่',(item.kind==='deliver'||item.paymentReview)?a.addr:''],['อ้างอิงการชำระ',item.reference]]){
        if(!value)continue;
        const p=node(box,'p');node(p,'b',label+' ');node(p,'span',String(value).slice(0,320));
      }
    });
  }
  function editCard(host,item,submit,lookup){
    if(!item||!validId(item.id)||!Object.prototype.hasOwnProperty.call(kinds,item.kind)||!statuses(item.kind).includes(item.state)||
        !Number.isSafeInteger(item.updated)||item.updated<=0){
      node(host,'p','พบข้อมูลไม่ครบ กรุณาโหลดคิวใหม่');return;
    }
    const order=['deliver','pickup'].includes(item.kind);
    const card=node(host,'details',undefined,'i20Case'),heading=node(card,'summary');
    node(heading,'strong',(item.paymentReview?'ตรวจการจองซิม':kinds[item.kind])+(order && /^[0-9]{4}$/.test(item.tail)?' · ลงท้าย '+item.tail:''));
    node(heading,'span',steps[item.state],'i20Tag');
    const caption=node(heading,'small',item.id+' · '+when(item.at));caption.dir='auto';
    const body=node(card,'div',undefined,'i20Body');
    card.addEventListener('toggle',()=>{
      if(!card.open){
        const sensitive=body.querySelector('.i20Private');
        if(sensitive)sensitive.open=false;
        return;
      }
      if(body.childElementCount)return;
      node(body,'p','อัปเดตล่าสุด '+when(item.updated)+' น.','i20Small');
      if(order){
        node(body,'b','ยอดที่ตรวจแล้ว '+count(item.amount).toLocaleString('th-TH')+' บาท');
        privateDetails(body,item);
      }
      if(item.kind==='sim'&&item.paymentReview===true){
        node(body,'b',item.paymentConfirmed?'ยอดผ่านแล้ว คำสั่งซื้อยังไม่สมบูรณ์':'ยังยืนยันยอดไม่ได้ ตรวจหลักฐานก่อนจัดส่ง');
        node(body,'p','ราคาที่แจ้ง '+count(item.amount).toLocaleString('th-TH')+' บาท · '+(item.address?.pick?'รับที่ศูนย์':'จัดส่ง'));
        node(body,'p','ตรวจสถานะเบอร์ในสต็อกและยืนยันกับผู้ซื้อก่อนปิดงาน โดยไม่ให้โอนซ้ำ');
        privateDetails(body,item);
      }
      if(validId(item.related))btn(body,'ดูรายการที่เกี่ยวข้อง '+item.related,()=>lookup(item.related));
      const form=node(body,'form');form.autocomplete='off';form.noValidate=true;
      const status=field(form,'สถานะที่ลูกค้าจะเห็น','select');
      for(const key of statuses(item.kind))option(status,steps[key],key);
      status.value=item.state;
      let carrier,parcel,gift;
      if(item.kind==='deliver'){
        carrier=field(form,'บริษัทขนส่ง');carrier.maxLength=35;carrier.value=item.carrier||'';
        parcel=field(form,'เลขพัสดุ');parcel.maxLength=40;parcel.value=item.parcel||'';parcel.autocapitalize='characters';
      }
      if(order){
        const label=node(form,'label',undefined,'i20Gift');
        gift=node(label,'input');gift.type='checkbox';gift.checked=item.gift===true;
        node(label,'span','ส่งรายงานที่แถมทาง LINE แล้ว');
        node(form,'small','ติ๊กเมื่อส่งเองเรียบร้อย เว็บบันทึกสถานะเท่านั้น');
      }
      const reply=field(form,'คำตอบที่ลูกค้าจะเห็น','select');
      for(const msg of templates)option(reply,msg||'ไม่แสดงคำตอบเพิ่มเติม',msg);
      if(item.reply&&!templates.includes(item.reply)){
        node(form,'p','คำตอบเดิมอยู่นอกชุดข้อความ กรุณาเลือกคำตอบใหม่ก่อนบันทึก');
        option(reply,'เลือกคำตอบใหม่','__pick');reply.value='__pick';
      }else reply.value=item.reply||'';
      const preview=node(form,'p','','i20Preview');
      function showReply(){preview.textContent=templates.includes(reply.value)?reply.value:''}
      reply.addEventListener('change',showReply);showReply();
      const error=node(form,'p','','i20Message');error.setAttribute('role','status');
      const save=node(form,'button','บันทึกให้ลูกค้าเห็น','i20Primary');save.type='submit';
      form.addEventListener('submit',async e=>{
        e.preventDefault();
        if(save.disabled)return;
        const issue=(el,message)=>{error.textContent=message;el.focus()};
        const name=(carrier?.value||'').trim(),code=(parcel?.value||'').trim().toUpperCase();
        if(!statuses(item.kind).includes(status.value))return issue(status,'เลือกสถานะอีกครั้ง');
        if(!templates.includes(reply.value)||status.value==='reply'&&!reply.value)return issue(reply,'เลือกข้อความที่จะตอบลูกค้า');
        if(carrier){
          if((code||status.value==='shipped'||name)&&!/^[ก-๙A-Za-z0-9 ._][ก-๙A-Za-z0-9 ._-]{0,34}$/.test(name))return issue(carrier,'ระบุชื่อขนส่งให้ถูกต้อง');
          if((name||status.value==='shipped'||code)&&!/^[A-Z0-9][A-Z0-9-]{3,39}$/.test(code))return issue(parcel,'ตรวจเลขพัสดุ 4–40 ตัว ใช้ตัวอักษรอังกฤษ ตัวเลข หรือขีดกลาง');
        }
        await submit({action:'e20.update',id:item.id,updated:item.updated,state:status.value,
          carrier:name,parcel:code,reply:reply.value,gift:gift?.checked===true},error,save);
      });
    });
  }
  let session;
  function clear(){
    if(!session)return;
    session.watch.disconnect();
    session.panel.replaceChildren();
    session=null;
  }
  function active(){
    return ['adminpage','admin','admp-inbox'].every(k=>byId(k)&&!byId(k).hidden)&&
      window===top&&!document.documentElement.classList.contains('plk-app');
  }
  window.plkInbox20=function(){
    if(!active()||session)return;
    const api=window.PLKPAY,panel=byId('admp-inbox');
    panel.replaceChildren();
    if(!api?.ownerTok?.()||typeof api.service20!=='function'){
      node(panel,'p','กรุณากลับเข้าใช้งานหลังบ้านด้วยบัญชีเจ้าของอีกครั้ง');return;
    }
    const watch=new MutationObserver(()=>{if(!active())clear()});
    for(const key of ['adminpage','admin','admp-inbox'])watch.observe(byId(key),{attributes:true,attributeFilter:['hidden']});
    const current=session={watch,panel};
    const alive=()=>session===current&&active()&&api.ownerTok();
    node(panel,'h3','คิวช่วยเหลือและคำสั่งซื้อซิม');
    const stats=node(panel,'section',undefined,'i20Stats');
    const controls=node(panel,'form',undefined,'i20Find');
    controls.autocomplete='off';
    const search=field(controls,'ค้นหาเลขรายการ H หรือ S');
    search.maxLength=13;search.autocapitalize='characters';search.placeholder='เช่น H ตามด้วย 12 ตัว';
    const lookup=node(controls,'button','ค้นหา');lookup.type='submit';
    const filters=node(panel,'div',undefined,'i20Filters');
    const open=btn(filters,'งานค้าง',()=>reset(true));
    const all=btn(filters,'ทั้งหมด',()=>reset(false));
    btn(filters,'โหลดใหม่',()=>load());
    const note=node(panel,'p','','i20Message');note.setAttribute('role','status');
    const cards=node(panel,'section',undefined,'i20Cards');
    const nav=node(panel,'div',undefined,'i20Nav');
    let busy=false,skip=0,only=true,find='';
    function wait(on){
      busy=on;panel.setAttribute('aria-busy',String(on));
      panel.querySelectorAll('input,button,select').forEach(el=>el.disabled=on);
    }
    function reset(showOpen,term=''){
      if(busy)return;
      search.value=find=term;skip=0;only=showOpen;load();
    }
    controls.addEventListener('submit',e=>{
      e.preventDefault();const key=search.value.trim().toUpperCase();
      if(!key){reset(true);return}
      if(!validId(key)){note.textContent='ใส่เลขรายการที่ขึ้นต้นด้วย H หรือ S รวม 13 ตัว';search.focus();return}
      reset(false,key);
    });
    function modeError(reason){
      if(reason==='owner'){clear();node(panel,'p','กรุณายืนยันสิทธิ์เจ้าของอีกครั้ง');return true}
      return false;
    }
    async function update(payload,target,save){
      if(busy||!alive())return;
      wait(true);target.textContent='กำลังบันทึก…';
      let result;
      try{result=await api.service20(payload)}catch(_){}
      if(!alive())return;
      wait(false);
      if(result?.ok===true){
        note.scrollIntoView({block:'center'});
        await load('บันทึก '+payload.id+' แล้ว');return;
      }
      if(modeError(result?.reason))return;
      if(result?.reason==='changed'){
        save.disabled=true;target.textContent='มีการแก้ไขจากหน้าจออื่น โปรดโหลดใหม่ก่อนแก้ไขต่อ';
        btn(target,'โหลดรายการล่าสุด',()=>load());return;
      }
      target.textContent=result?.reason==='invalid'?'ตรวจข้อมูลก่อนบันทึกอีกครั้ง':'ยังยืนยันผลไม่ได้ กรุณาโหลดรายการล่าสุดก่อนทำซ้ำ';
    }
    async function load(success=''){
      if(busy||!alive())return;
      cards.replaceChildren();nav.replaceChildren();
      note.textContent=success||'กำลังโหลดคิว…';
      open.setAttribute('aria-pressed',String(!find&&only));
      all.setAttribute('aria-pressed',String(!find&&!only));
      wait(true);let data;
      try{data=await api.service20({action:'e20.inbox',skip,open:only,find})}catch(_){}
      if(!alive())return;
      wait(false);
      if(!data?.ok||!Array.isArray(data.items)||!Number.isSafeInteger(data.total)){
        if(modeError(data?.reason))return;
        stats.replaceChildren();
        note.textContent=(success?success+' · ':'')+'ยังโหลดคิวไม่ได้ กรุณาลองโหลดใหม่';return;
      }
      if(skip>0&&!data.items.length&&!data.total){skip=0}
      if(skip>0&&!data.items.length&&data.total<=skip){skip=Math.max(0,skip-20);return load(success)}
      dashboard(stats,data);
      note.textContent=(success?success+' · ':'')+(data.total?
        'รายการ '+(skip+1)+'–'+(skip+data.items.length)+' จาก '+data.total:'ไม่พบรายการในกลุ่มนี้');
      for(const item of data.items)editCard(cards,item,update,key=>reset(false,key));
      if(skip>0)btn(nav,'ก่อนหน้า',()=>{if(!busy){skip=Math.max(0,skip-20);load()}});
      if(skip+20<data.total)btn(nav,'ถัดไป',()=>{if(!busy){skip+=20;load()}});
    }
    load();
  };
  window.addEventListener('pagehide',clear);
  window.addEventListener('pageshow',e=>{if(e.persisted&&active())window.plkInbox20()});
  // The existing admin screen is reused when navigating back from the public site.
  window.addEventListener('hashchange',()=>{if(active())window.plkInbox20();else clear()});
})();
