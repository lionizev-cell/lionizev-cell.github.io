// Private lookup receipts. Tracking numbers and order information never enter a URL or analytics.
(() => {
  'use strict';
  if(window!==top||new URLSearchParams(location.search).has('engine'))return;
  const report=!!window.PLKPAY, app=document.documentElement.classList.contains('plk-app');
  const $=id=>document.getElementById(id), key='plk_cases_20';
  const metric=step=>window.dispatchEvent(new CustomEvent('plk20',{detail:{step}}));
  const el=(p,t,text,cl)=>{const a=document.createElement(t);if(text)a.textContent=text;if(cl)a.className=cl;p.append(a);return a};
  function button(p,text,cb,primary=false){const a=el(p,'button',text,primary?'s20Go':'s20Alt');a.type='button';a.onclick=cb;return a}
  function opt(p,txt){const label=el(p,'label','','s20Option'),box=el(label,'input');box.type='checkbox';el(label,'span',txt);return box}
  function line(p,subject){
    const a=el(p,'a','ติดต่อร้านทาง LINE','s20Alt');
    a.href='https://line.me/R/oaMessage/%40367xgtjh/?'+encodeURIComponent(subject);
    a.target='_blank';a.rel='noreferrer noopener';a.referrerPolicy='no-referrer';return a;
  }
  const topics={paid:'โอนแล้ว ยังเปิดผลไม่ได้',lost:'ลืมรหัสหรือเปลี่ยนเครื่อง',chart:'กรอกวันเกิดหรืออ่านผลไม่เป็น',sim:'สอบถามเรื่องซิม',other:'เรื่องอื่น',deliver:'จัดส่งซิม',pickup:'รับซิมที่ศูนย์ทรู'};
  const states={received:'ร้านได้รับเรื่องแล้ว',review:'เจ้าหน้าที่กำลังตรวจ',reply:'ร้านตอบกลับแล้ว',closed:'ร้านปิดรายการแล้ว',accepted:'รับจองแล้ว',packing:'กำลังเตรียมซิม',shipped:'ส่งพัสดุแล้ว',delivered:'ส่งถึงแล้ว',register:'รอลงทะเบียน',ready:'รับซิมที่ศูนย์ได้แล้ว',collected:'รับซิมแล้ว'};
  const pin=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
  const valid=t=>typeof t==='string'&&/^[a-f0-9]{32}$/.test(t);
  const read=k=>{try{return JSON.parse(window[k].getItem(key)||'[]').filter(x=>valid(x.t)&&Date.now()-x.at<90*86400000)}catch(_){return []}};
  let memory=[];
  function saved(){const entries=[...memory,...read('sessionStorage'),...read('localStorage')];return entries.filter((a,i)=>i===entries.findIndex(x=>x.t===a.t)).sort((a,b)=>b.at-a.at)}
  function forget(t){
    memory=memory.filter(a=>a.t!==t);
    for(const k of ['sessionStorage','localStorage'])try{window[k].setItem(key,JSON.stringify(read(k).filter(a=>a.t!==t)))}catch(_){}
  }
  function remember(t,keep,order,id=''){
    const record={t,at:Date.now(),order,id};
    memory=[record,...memory.filter(x=>x.t!==t)].slice(0,30);
    const k=keep?'localStorage':'sessionStorage',other=keep?'sessionStorage':'localStorage';
    try{
      const all=read(other);
      if(all.some(x=>x.t===t))window[other].setItem(key,JSON.stringify(all.filter(x=>x.t!==t)));
    }catch(_){return false}
    try{window[k].setItem(key,JSON.stringify([record,...read(k).filter(x=>x.t!==t)].slice(0,30)));return true}catch(_){return false}
  }
  async function call(action,args){
    const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),35000);
    try{
      const res=await fetch(window.PLKPAY.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},referrerPolicy:'no-referrer',credentials:'omit',cache:'no-store',signal:ac.signal,body:JSON.stringify({...args,action:'e20.'+action})});
      const obj=await res.json();return obj&&typeof obj.ok==='boolean'?obj:{ok:false};
    }catch(_){return {ok:false}}finally{clearTimeout(timer)}
  }
  let dialog,body,serial=0;
  function sheet(title){
    serial++;
    if(!dialog){
      dialog=el(document.body,'dialog','','s20');dialog.id='s20Panel';
      dialog.setAttribute('aria-labelledby','s20Title');dialog.addEventListener('close',()=>{serial++;dialog.replaceChildren()});
    }
    dialog.replaceChildren();
    const top=el(dialog,'div','','s20Top'),h=el(top,'h2',title);h.id='s20Title';h.tabIndex=-1;
    button(top,'ปิด',()=>dialog.close());
    body=el(dialog,'div','','s20Body');
    if(!dialog.open){
      if(typeof dialog.showModal==='function')dialog.showModal();
      else{
        dialog.setAttribute('open','');
        dialog.close=()=>{dialog.removeAttribute('open');dialog.dispatchEvent(new Event('close'))};
      }
    }
    dialog.scrollTop=0;h.focus({preventScroll:true});
    return body;
  }
  function saveCode(box,t,order){
    const d=el(box,'details');el(d,'summary','เก็บรหัสไว้ดูจากเครื่องอื่น');
    el(d,'p','รหัสลับนี้ใช้เปิดดูสถานะ อย่าส่งให้ใคร แม้แต่เจ้าหน้าที่');
    const input=el(d,'input');input.readOnly=true; input.value=t;input.setAttribute('aria-label','รหัสส่วนตัวสำหรับตรวจสถานะ');
    const copy=button(d,'คัดลอกรหัสส่วนตัว',async()=>{try{await navigator.clipboard.writeText(t);copy.textContent='คัดลอกแล้ว'}catch(_){input.select();copy.textContent='เลือกข้อความแล้ว กดคัดลอกได้เลย'}});
    button(d,'ลบทางเข้ารายการนี้จากเครื่อง',()=>{forget(t);track()});
  }
  function card(p,o,t){
    el(p,'p',topics[o.kind]+'  ·  '+o.id,'s20Ref');
    el(p,'h3',states[o.state]||'ตรวจสถานะอีกครั้ง');
    el(p,'p','อัปเดต '+new Date(o.updated).toLocaleString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Bangkok'})+' น.');
    if(o.tail){
      el(p,'p','เบอร์ลงท้าย '+o.tail+'  •  ชำระแล้ว '+Number(o.amount).toLocaleString('th-TH')+' บาท');
      if(o.kind==='pickup')el(p,'p','รอร้านแนะนำวิธีลงทะเบียน รับซิมที่ศูนย์ทรู ไม่มีการส่งพัสดุ');
      else if(o.parcel){
        el(p,'p',o.carrier+'   '+o.parcel,'s20Ref');
        const cp=button(p,'คัดลอกเลขพัสดุ',async()=>{try{await navigator.clipboard.writeText(String(o.parcel));cp.textContent='คัดลอกเลขแล้ว'}catch(_){cp.textContent='แตะค้างที่เลขพัสดุเพื่อคัดลอก'}});
      }else if(o.state!=='closed')el(p,'p','เมื่อร้านส่งซิม จะแสดงเลขพัสดุที่นี่');
      if(!app)el(p,'p',o.gift?'ร้านแจ้งว่าส่งผลแถมทาง LINE แล้ว':'ผลแถมส่งทาง LINE เมื่อติดต่อกับร้านแล้ว แจ้งเฉพาะเลขจองได้เลย');
    }else if(o.state==='received')el(p,'p','กลับมาที่ “ติดตามซิมและเรื่องที่แจ้ง” เพื่อดูคำตอบ หรือแจ้งเลขเรื่องทาง LINE');
    if(o.reply)el(p,'p',o.reply,'s20Ref');
    button(p,'ตรวจสถานะอีกครั้ง',()=>lookup(t),true);
    line(p,'ขอติดตาม'+(o.tail?'ซิม':'เรื่อง')+' เลขที่ '+o.id);
    if(o.tail)button(p,'แจ้งปัญหาเกี่ยวกับซิมนี้',()=>help('sim',t));
    if(!app&&['paid','lost'].includes(o.kind))button(p,'เปิดรายงานที่เคยซื้อ',()=>route('account'));
    saveCode(p,t,!!o.tail);
    button(p,'ดูรายการอื่น',track);
  }
  async function lookup(t){
    const p=sheet('ติดตามรายการ'),r=serial;
    const s=el(p,'p','กำลังตรวจรายการ…');s.role='status';
    const res=await call('status',{ticket:t});if(r!==serial)return;
    if(res.ok&&res.item){
      s.remove();card(p,res.item,t);metric('track_found');
    }else{
      s.textContent=res.reason==='missing'?'ยังไม่พบรายการที่ยืนยันแล้ว ถ้าเพิ่งส่งข้อมูลให้รอสักครู่ อย่าเพิ่งโอนซ้ำ':'ยังตรวจสถานะไม่ได้ กรุณาลองใหม่ อย่าเพิ่งโอนซ้ำ';
      button(p,'ลองตรวจอีกครั้ง',()=>lookup(t),true);
      button(p,'ให้เจ้าหน้าที่ช่วย',()=>help('other'));saveCode(p,t,false);button(p,'ดูรายการทั้งหมด',track);metric('track_missing');
    }
  }
  function track(){
    const p=sheet('ติดตามซิมและเรื่องที่แจ้ง'),rows=saved();
    metric('track_open');
    if(rows.length){
      el(p,'p','เลือกรายการที่ทำจากเครื่องนี้');
      rows.forEach(x=>button(p,(x.order?'ซิม':'ขอความช่วยเหลือ')+'  '+(x.id||new Date(x.at).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'})),()=>lookup(x.t)));
    }else el(p,'p','เครื่องนี้ยังไม่มีรายการ ถ้าสั่งซิมทาง LINE ไว้ ให้ติดต่อร้านในแชตเดิม');
    const d=el(p,'details');el(d,'summary','มีรหัสส่วนตัวจากเครื่องอื่น');
    const label=el(d,'label','วางรหัสติดตาม 32 ตัวที่เก็บไว้'),input=el(label,'input');
    input.autocomplete='off';input.maxLength=48;input.spellcheck=false;
    const err=el(d,'p');err.role='status';
    button(d,'เปิดดูสถานะ',()=>{let t=input.value.trim().toLowerCase();if(valid(t))lookup(t);else err.textContent='ใช้รหัสส่วนตัว 32 ตัว ไม่ใช่เลขแจ้งเรื่องหรือรหัสรายงาน'},true);
    if(!app)button(p,'โอน 399 แล้ว อยากดูผล',()=>route('pending'));
    button(p,'ให้เจ้าหน้าที่ช่วย',()=>help('sim'));line(p,'ขอติดตามรายการเดิมครับ');
  }
  function help(topic,related=''){
    const p=sheet('ให้เจ้าหน้าที่ช่วย');
    if(!topic){
      el(p,'p','ติดตรงไหนครับ เลือกได้ทีละเรื่อง');
      Object.entries(topics).slice(0,5).forEach(([k,v])=>{if(!app||!['paid','lost'].includes(k))button(p,v,()=>help(k))});
      button(p,'ดูเรื่องที่แจ้งไว้แล้ว',track);line(p,'ขอให้ช่วยแนะนำการใช้งานเว็บครับ');return;
    }
    el(p,'p',topics[topic],'s20Ref');
    if(['paid','lost'].includes(topic))button(p,'ลองเปิดผลเดิมด้วยตัวเอง',()=>route(topic==='paid'?'pending':'account'));
    if(topic==='chart')button(p,'ให้เว็บพากรอกทีละข้อ',()=>{dialog.close();if(!window.plkStartGuide?.())location.assign('/palangtuaylek.html?guide=1')});
    el(p,'p','ส่งเฉพาะหัวข้อ'+(related?'และเลขจอง':'')+' ให้ร้านตอบในเว็บ ไม่มีการแนบชื่อ วันเกิด รหัสหรือสลิป');
    const keep=opt(p,'จำทางเข้าไว้ในเครื่องส่วนตัว 90 วัน ถ้าไม่เลือก ให้เก็บรหัสก่อนปิดแท็บ');
    const t=pin(),st=el(p,'p');st.role='status';
    const send=button(p,'ยืนยันส่งเรื่องให้ร้าน',async()=>{
      send.disabled=keep.disabled=true;st.textContent='กำลังส่งเรื่อง…';
      const r=serial,save=keep.checked;remember(t,save,false);
      const res=await call('help',{topic,related,ticket:t,consent:true});
      if(res.ok&&res.item){
        const stored=remember(t,save,false,res.item.id);metric('help_sent');
        if(serial===r){
          const out=sheet('เลขเรื่องของคุณ');
          if(!stored||!save)el(out,'p','เก็บรหัสส่วนตัวด้านล่างก่อนปิดแท็บ เพื่อกลับมาอ่านคำตอบได้','s20Ref');
          card(out,res.item,t);
        }
      }
      else if(serial===r){st.textContent='ยังยืนยันการส่งไม่ได้ ลองอีกครั้งหรือติดต่อร้านทาง LINE';send.disabled=keep.disabled=false}
    },true);
    line(p,'ขอความช่วยเหลือเรื่อง '+topics[topic]);button(p,'เลือกเรื่องอื่น',()=>help());
  }
  function route(which){
    if(!report&&['paid','account','pending','help','track'].includes(which)){
      location.assign('/palangtuaylek.html?easy='+which+(['paid','account','pending'].includes(which)?'#return-report':''));return true;
    }
    if(['account','paid','pending'].includes(which)){
      if(app)return false;
      if(dialog?.hasAttribute('open'))dialog.close();
      if(!report){location.assign('/palangtuaylek.html?easy='+which);return true}
      if(!window.plkPaidOpen?.(which))location.hash='return-report';return true;
    }
    if(which==='track')track();else if(which==='help')help();else return false;
    return true;
  }
  window.plkEasy=route;
  if(report){
    const start=()=>{const which=new URLSearchParams(location.search).get('easy');
      if((!location.hash||location.hash==='#return-report')&&['paid','pending','account','help','track'].includes(which)){
        const url=new URL(location.href);url.searchParams.delete('easy');
        history.replaceState(history.state,'',url);route(which);
      }};
    window.plkStartRoute20=()=>setTimeout(start,50);
  }
  // Checkout is only enabled for a live listing. Never resubmit a slip to resolve a timeout.
  window.plkBuy20=(box,ph,price,helpers)=>{
    const q=v=>box.querySelector('[data-f="'+v+'"]'),go=box.querySelector('[data-buygo]'),st=q('st');
    const pick=!q('ad'),title=box.querySelector('h3'),body=box.querySelector('.s20Fields');
    const panel=document.createElement('div');panel.className='s20Body';title.after(panel);
    const note=el(panel,'p','กำลังตรวจว่าเบอร์นี้ยังว่าง…');note.role='status';
    const open=button(panel,'ตรวจสอบเบอร์อีกครั้ง',check);open.hidden=true;
    const more=button(panel,'ติดตามซิมและเรื่องที่แจ้ง',track);
    const ask=button(panel,'ให้ร้านช่วยเรื่องซิม',()=>help('sim'));
    const save=opt(box,'จำทางเข้าติดตามซิม 90 วัน เฉพาะเครื่องส่วนตัว');
    go.before(save.parentElement);
    let busy=false,available=false,t=pin();
    async function check(){
      open.disabled=true;note.textContent='กำลังตรวจว่าเบอร์นี้ยังว่าง…';
      const data=await call('available',{ph,price,pick});
      if(!box.isConnected)return;
      available=!!data.ok&&data.available===true&&helpers.live();
      note.textContent=available?'เบอร์ยังว่าง ตรวจชื่อและ'+(pick?'เบอร์ติดต่อ':'ที่อยู่')+'ก่อนโอน ยอด '+price.toLocaleString('th-TH')+' บาท':data.ok?'เบอร์นี้มีผู้จองหรือกำลังตรวจสลิป ถ้าโอนแล้วให้ติดต่อร้าน อย่าโอนซ้ำ':'ยังตรวจที่ว่างไม่ได้ กรุณารอก่อนโอน';
      body.hidden=!available;open.hidden=available;open.disabled=false;
      if(available){panel.after(body);box.append(more,ask)}
    }
    function show(data,keep){
      const stored=remember(t,keep,true,data.item.id);
      if(data.item.tail!==ph.slice(-4))return;
      try{helpers.mark()}catch(_){}
      box.replaceChildren();const result=el(box,'div','','s20Body');
      el(result,'h2','จองซิมเรียบร้อย');
      el(result,'p',pick?'ร้านได้รับข้อมูลผู้ลงทะเบียนแล้ว':'ร้านได้รับที่อยู่จัดส่งแล้ว ไม่ต้องส่งซ้ำทาง LINE','s20Ref');
      if(!keep||!stored)el(result,'p','เก็บรหัสส่วนตัวด้านล่างไว้ก่อนปิดแท็บ');
      card(result,data.item,t);metric('order_ok');result.scrollIntoView({block:'start'});
    }
    go.onclick=async()=>{
      if(busy||!available||go.disabled||!q('slip').files[0])return;
      if(!helpers.live()){st.textContent='เบอร์นี้มีคนจองแล้ว หากโอนแล้วอย่าโอนซ้ำ กรุณาติดต่อร้าน';return}
      busy=true;go.disabled=true;
      const keep=save.checked,file=q('slip').files[0];
      const args={ph,price,pick,name:q('nm').value.trim(),contact:helpers.digits(q('ct').value),addr:pick?'':q('ad').value.trim(),line:q('ln').value.trim(),consent:true,ticket:t};
      const c=Array.from(box.querySelectorAll('input,textarea'));c.forEach(f=>f.disabled=true);
      st.textContent='กำลังอ่านสลิป…';
      try{args.base64=(await helpers.encode(file)).replace(/^data:image\/[^;]+;base64,/,'')}
      catch(_){st.textContent='อ่านรูปไม่ได้ กรุณาเลือกสลิปใหม่';busy=false;go.disabled=false;c.forEach(f=>f.disabled=false);return}
      remember(t,keep,true);
      metric('order_submit');st.textContent='กำลังตรวจสลิปและบันทึกคำสั่งซื้อ กรุณารอสักครู่';
      let data=await call('order',args);
      if(!data.ok&&(!data.reason||['busy','unavailable','review'].includes(data.reason))){
        st.textContent='กำลังตรวจรายการเดิม ไม่ต้องส่งสลิปซ้ำ';data=await call('status',{ticket:t})
      }
      if(data.ok&&data.item){
        if(data.item.kind===(pick?'pickup':'deliver') && data.item.tail===ph.slice(-4) && data.item.amount===price){show(data,keep);return}
        remember(t,keep,true,data.item.id);
        metric('order_issue');
        box.replaceChildren();
        const helpBox=el(box,'div','','s20Body');
        el(helpBox,'h2','ยังยืนยันการจองไม่ได้');
        el(helpBox,'p','ร้านจะตรวจรายการนี้ให้ อย่าโอนเงินหรือส่งสลิปซ้ำ เก็บเลขเรื่องไว้ติดต่อร้าน','s20Ref');
        card(helpBox,data.item,t);helpBox.scrollIntoView({block:'start'});return;
      }
      metric('order_issue');
      const reason={stock:'ข้อมูลราคา หรือสถานะเบอร์เปลี่ยนแล้ว',taken:'เบอร์นี้มีผู้จองแล้ว',receipt:'สลิปยังไม่ผ่านการยืนยัน',duplicate:'สลิปนี้เคยใช้แล้ว',rate:'ระบบกำลังรับหลายรายการ',invalid:'ข้อมูลผู้รับหรือไฟล์สลิปไม่ครบ'};
      st.textContent=(reason[data.reason]||'ยังยืนยันคำสั่งซื้อไม่ได้')+' ถ้าโอนแล้วอย่าโอนซ้ำ กดตรวจสถานะเดิมหรือติดต่อร้าน';
      st.scrollIntoView({block:'center'});
      if(['invalid','receipt','duplicate','stock','taken','rate'].includes(data.reason))forget(t);
      if(data.reason==='invalid'){
        busy=false;go.disabled=false;c.forEach(f=>f.disabled=false);
      }else{
        const p=el(box,'div','','s20Body');
        if(!reason[data.reason]){button(p,'ตรวจสถานะเดิม',()=>lookup(t),true);saveCode(p,t,true)}
        else button(p,'ดูรายการที่เคยทำไว้',track,true);
        line(p,'โอนค่าซิมแล้ว แต่ยังยืนยันการจองไม่ได้ ขอให้ร้านช่วยตรวจครับ');
      }
    };
    check();
  };
})();
