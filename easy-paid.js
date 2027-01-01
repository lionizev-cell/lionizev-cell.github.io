// A guide to the existing phone report library. A checkout attempt is never a receipt.
(() => {
  'use strict';
  const $ = id => document.getElementById(id), panel = $('plkReturn'), form = $('f');
  if (!panel || !form || !window.PLKPAY || window !== top ||
      document.documentElement.classList.contains('plk-app') || /[?&]engine=1\b/.test(location.search)) return;
  const pay = window.PLKPAY;
  const metric = step => window.dispatchEvent(new CustomEvent('plk20', {detail:{step}}));
  const load = key => {try {return JSON.parse(localStorage.getItem(key)||'{}')||{}} catch (_) {return {}}};
  const recent = () => {
    const when = Number(load('plk_recent_check')), age = Date.now()-when;
    return Number.isFinite(when) && age >= 0 && age < 86400000 ? when : null;
  };
  const date = value => new Date(value).toLocaleString('th-TH', {
    timeZone:'Asia/Bangkok',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'
  });
  function node(parent,tag,text='',cls='') {
    const el = document.createElement(tag);
    if (cls) el.className=cls;
    el.textContent=text; parent.append(el); return el;
  }
  function button(parent,id,text,fn,cls='ghost') {
    const el=node(parent,'button',text,cls);
    if(id) el.id=id;
    el.type='button';el.addEventListener('click',fn);return el;
  }
  const focus = el => {
    if (!el || !el.isConnected) return;
    if(!el.matches('button,a,input,summary'))el.tabIndex=-1;
    el.focus({preventScroll:true});el.scrollIntoView({block:'center',behavior:'instant'});
  };
  function help(){
    metric('paid_help');
    if (typeof window.plkEasy==='function') window.plkEasy('help');
    else location.assign('https://lin.ee/TJ05Mnd');
  }
  function validForm(){
    return typeof MODE!=='undefined' && MODE==='phone' &&
      typeof plkStage!=='undefined' && plkStage.valid();
  }
  function working(){
    return !!($('slipfile')?.disabled && $('slipgo')?.disabled && validForm());
  }
  function readOnlyReceipt(){
    if (!validForm() || !$('deep') || $('deep').hidden) return '';
    try {
      const input=readForm();
      return !input.error && pay.phone(input.phone,chartKey(input)) ? input.phone.slice(-4) : '';
    }catch(_){return ''}
  }

  // The account reuses the legacy library's authorised open/remove/LINE actions.
  // Never put a full phone number, receipt, code or chart in the DOM or analytics.
  const activeRefresh=new Set(), balances=new WeakMap();
  function updateBalances(){
    for(const card of $('r399Local')?.querySelectorAll?.('.p20Card') || [])balances.get(card)?.();
  }
  window.addEventListener('storage',e=>{if(e.key==='plk_pass')updateBalances()});
  let session=0,loadQR,updateList;
  function card(parent,p,linked){
    const m=/^u\|(0\d{9})\|(.+)$/.exec(p);
    if(!m || !pay.phone(m[1],m[2]))return;
    const [,phone,chart]=m;
    const card=node(parent,'div','','p20Card');
    node(card,'strong',linked ? 'เปิดได้ในเครื่องนี้และ LINE บัญชีนี้' : 'เปิดซ้ำได้ในเครื่องนี้');
    const quota=node(card,'p');
    function draw(){
      const data=load('plk_pass')[chart];
      const limit=typeof CP_N==='number' ? CP_N : 5;
      const days=typeof CP_DAYS==='number' ? CP_DAYS : 30;
      if(!data || !Number.isSafeInteger(data.t) || data.t<=0 || data.t>Date.now()+60000 ||
          !Number.isInteger(data.n) || data.n<0 || data.n>limit){
        quota.textContent='ยังไม่ทราบจำนวนเบอร์ที่เพิ่มได้ เปิดเบอร์เดิมได้โดยไม่หักสิทธิ์';return;
      }
      const end=data.t+days*86400000;
      const note=end<=Date.now() ? 'หมดช่วงเพิ่มเบอร์แล้ว ยังอ่านเบอร์เดิมได้' :
        data.n===limit ? 'ตรวจครบแล้ว ยังอ่านเบอร์เดิมได้' :
        'เหลือ '+(limit-data.n)+' เบอร์ ถึง '+date(end)+' น.';
      quota.textContent='ข้อมูลในเครื่องของดวงนี้ · ตรวจแล้ว '+data.n+' จาก '+limit+' เบอร์ รวมเบอร์แรกแล้ว · '+note;
    }
    balances.set(card,draw);draw();
    const code=String(load('plk399_context')[p]?.verifiedCode||pay.code(phone)||'');
    const signature=load('plk_rc')[p];
    if (!/^\d{6}$/.test(code) || !signature || !window.crypto?.subtle) return;
    const detail=node(card,'details');
    node(detail,'summary','ตรวจสิทธิ์กับระบบอีกครั้ง');
    node(detail,'p','ใช้ข้อมูลเดิมและหลักฐานเปิดผลที่เก็บในเครื่อง ตรวจเฉพาะเบอร์นี้ ไม่ใช้สิทธิ์เพิ่ม');
    const check=button(detail,'','ตรวจเบอร์ลงท้าย '+phone.slice(-4),async()=>{
      if(check.disabled || activeRefresh.has(p)) return;
      const id=session;
      const stop=()=>id!==session || !panel.open || !card.isConnected ||
        !detail.open || !pay.phone(phone,chart) || load('plk_rc')[p]!==signature;
      if(stop())return;
      check.disabled=true;activeRefresh.add(p);msg.textContent='กำลังตรวจสิทธิ์…';
      const unavailable='ยังยืนยันกับระบบไม่ได้ ข้อมูลในเครื่องอาจไม่ล่าสุด ไม่ต้องโอนซ้ำ';
      try {
        const reply=await pay.read399(phone,chart,{s:signature,code},{get aborted(){return stop()}});
        if(id!==session || !card.isConnected || !panel.open)return;
        if(reply?.ok && pay.phone(phone,chart)){
          updateBalances();metric('paid_verified');
          msg.textContent='ตรวจพบสิทธิ์เดิมแล้ว จำนวนที่แสดงอ้างอิงข้อมูลล่าสุดที่บันทึกไว้ในเครื่อง';
          if(load('plk_rc')[p]!==signature)updateList?.();
        } else msg.textContent=unavailable;
      } catch(_){if(id===session)msg.textContent=unavailable}
      finally {activeRefresh.delete(p);check.disabled=false}
    });
    const msg=node(detail,'p');msg.setAttribute('role','status');
  }

  // A single, bounded, read-only lookup after an ambiguous response to the user's own
  // first upload. Never re-submit a payment, start a pass, save a slip image or retain QR data.
  async function retry(file,inp,button,notice,message){
    if (!loadQR || !window.crypto?.subtle || navigator.onLine===false ||
        !/ตอบช้า|เชื่อมต่อ|ติดต่อ|ไม่ได้|ซ้ำ|เคยใช้|เคยส่ง|เคยตรวจ|หมดเวลา|timeout|network/i.test(message||'') ||
        /ยอดไม่ตรง|ยอดเงินไม่|บัญชีไม่|เกินจำนวน|จำกัด|พักสักครู่|หลายครั้ง/.test(message||''))return false;
    let ended=false, timer;
    const id=session, key=chartKey(inp),phone=inp.phone;
    const stop=()=>ended || session!==id || !button.isConnected || !validForm() ||
      !working() || $('slipfile')?.files?.[0]!==file || !$('deep')?.hidden ||
      document.body.matches('.r10Manual,.r10Hub,.r399Recovering');
    if(stop())return false;
    metric('paid_pending');
    notice.textContent='ยังไม่ทราบผล กำลังเทียบ QR กับสิทธิ์เดิมอีกครั้ง ไม่ส่งรูปซ้ำ';
    const task=async()=>{
      await loadQR();
      if(stop())return false;
      const qr=await window.PLKSlipQR.read(file);
      if(stop() || !qr?.raw)return false;
      const result=await pay.read399(phone,key,{raw:qr.raw},{get aborted(){return stop()}});
      if(stop() || !result?.ok || !pay.phone(phone,key))return false;
      metric('paid_verified');
      notice.textContent='พบสิทธิ์เดิมแล้ว กำลังเปิดรายงาน';
      return true;
    };
    try{
      return await Promise.race([task(),new Promise(resolve=>{
        timer=setTimeout(()=>{ended=true;resolve(false)},12000);
      })]);
    }catch(_){return false}
    finally{ended=true;clearTimeout(timer)}
  }
  function issue(status){
    if(!status?.isConnected || !validForm() || !$('deep')?.hidden)return;
    metric('paid_missing');
    if($('p20Issue'))return;
    const next=button(status.parentNode,'p20Issue','โอนแล้ว ดูสถานะและขอความช่วยเหลือ',()=>open('pending'),'ghost p20Action');
    status.after(next);
  }
  window.plkPaidUI=Object.freeze({
    initialize(loader,refresh){loadQR=loader;updateList=refresh;refresh()},
    card,retry,issue
  });
  const menu=document.createElement('section');menu.id='p20Menu';menu.hidden=true;
  panel.querySelector('summary').after(menu);
  let upload=false,restoreLabels=null;
  const banner=document.createElement('aside');banner.id='p20Upload';banner.className='noprint';banner.hidden=true;
  form.before(banner);
  node(banner,'strong','โอน 399 บาทแล้ว ยังไม่ได้ส่งสลิป');
  const guidance=node(banner,'p');
  button(banner,'p20Stop','ออกจากขั้นตอนแนบสลิป',()=>{stopUpload();open('paid')});
  function stopUpload(){
    if(restoreLabels){restoreLabels();restoreLabels=null}
    $('p20Reminder')?.remove();$('p20PassHelp')?.remove();
    upload=false;banner.hidden=true;document.body.classList.remove('p20Upload');
  }
  function showSlip(){
    if(!upload || !validForm())return;
    if($('deep') && !$('deep').hidden){stopUpload();focus($('deep'));return}
    if($('r10Pass') && !$('r10Pass').dataset.done){
      guidance.textContent='พบข้อมูลสิทธิ์เดิม ตรวจรายการก่อนใช้สิทธิ์เพิ่ม หากโอนมาแล้วให้เจ้าหน้าที่ช่วยตรวจ';
      focus(banner);
      if(!$('p20PassHelp'))button(banner,'p20PassHelp','ให้เจ้าหน้าที่ช่วยตรวจ',help);
      return;
    }
    if(typeof payOpen==='function')payOpen();
    const label=$('slipfile')?.closest('label');
    if(!label){guidance.textContent='ยังแนบสลิปไม่ได้ กรุณาติดต่อเจ้าหน้าที่ ไม่ต้องโอนซ้ำ';focus(banner);return}
    guidance.textContent='ตรวจข้อมูลให้ตรงกับเบอร์ที่ต้องการ จากนั้นแนบสลิปเดิมที่ยังไม่เคยส่ง';
    const heading=$('plkCheck')?.querySelector('b'),send=$('slipgo');
    if(!$('p20Reminder')){
      const original=heading?.textContent,action=send.textContent;
      if(heading)heading.textContent='ตรวจข้อมูลก่อนส่งสลิป ไม่ต้องโอนซ้ำ';
      send.textContent='ตรวจสลิปที่แนบและเปิดรายงาน';
      restoreLabels=()=>{if(heading)heading.textContent=original;send.textContent=action};
    }
    if(!$('p20Reminder')){
      const note=document.createElement('strong');note.id='p20Reminder';note.textContent='แนบสลิปครั้งแรกของรายการนี้ ไม่ต้องโอนซ้ำ';
      label.before(note);
    }
    focus(label);
  }
  function startUpload(){
    $('r10Home').click();
    const suffix=readOnlyReceipt();
    if(suffix){focus($('deep'));return}
    if(working()){focus($('slipst'));return}
    upload=true;banner.hidden=false;document.body.classList.add('p20Upload');
    guidance.textContent='กรอกเบอร์และข้อมูลเกิดให้ครบ เมื่อกดวิเคราะห์จะพาไปช่องแนบสลิป ไม่ต้องโอนอีก';
    if(validForm()){showSlip();return}
    if(!window.plkStartGuide?.())focus($('phone'));
  }
  document.addEventListener('plk-stage',e=>{
    if(e.detail==='analysis_complete' && upload)setTimeout(showSlip,160);
  });
  document.addEventListener('plk399-paid',()=>{stopUpload();$('p20Issue')?.remove()});
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-go],[data-m],#frmclr,#memclr,#r399Recover,#r399Manual,#r399Login'))stopUpload();
  },true);
  window.addEventListener('pagehide',()=>{session++;stopUpload()});
  window.addEventListener('pageshow',e=>{if(e.persisted)updateList?.()});
  const clearMenu=()=>{menu.hidden=true;menu.replaceChildren();delete panel.dataset.p20};
  panel.addEventListener('toggle',()=>{
    if(!panel.open){session++;clearMenu()}else stopUpload();
  });
  function render(mode){
    clearMenu();menu.removeAttribute?.('aria-labelledby');
    panel.dataset.p20=mode;menu.hidden=false;
    if(mode==='account'){
      node(menu,'p','รายงานเบอร์ 399 บาท · เปิดอ่านซ้ำได้โดยไม่ใช้สิทธิ์เพิ่ม');
      button(menu,'p20Status','เพิ่งโอน ยังไม่ได้ผล',()=>open('pending'));
      return;
    }
    const pending=mode==='pending';
    const title=node(menu,'strong',pending?'โอน 399 บาทแล้ว ยังไม่ได้ผล':'ต้องการเปิดผลแบบไหนครับ');
    title.id='p20Title';menu.setAttribute('aria-labelledby',title.id);
    const suffix=readOnlyReceipt(),when=recent();
    if(suffix){
      node(menu,'p','พบสิทธิ์ที่เปิดอยู่สำหรับเบอร์ลงท้าย '+suffix+' ไม่ต้องโอนซ้ำ');
      button(menu,'p20Current','กลับไปอ่านผลนี้',()=>{$('r10Home').click();focus($('deep'))},'r399Green');
    }
    if(pending){
      node(menu,'p',when ?
        'เครื่องนี้เริ่มตรวจสลิปเมื่อ '+date(when)+' น. ยังยืนยันผลของรายการนั้นไม่ได้ อย่าเพิ่งโอนซ้ำ' :
        'เว็บตรวจจากสลิปและข้อมูลที่ใช้ตอนซื้อ หากโอนแล้วอย่าเพิ่งโอนซ้ำ','p20Notice');
      node(menu,'p','ถ้าส่งสลิปไปแล้ว ให้ใช้รูปเดิมที่เห็น QR ชัด พร้อมเบอร์แรกและข้อมูลเกิดตอนซื้อ');
      button(menu,'p20Recheck','ส่งแล้ว ตรวจด้วยสลิปเดิม',()=>{clearMenu();$('r399Recover').click()},'r399Green');
      button(menu,'p20First','ยังไม่เคยส่งสลิป แนบครั้งแรก',startUpload);
      button(menu,'p20History','ดูรายงานในเครื่อง หรือเปิดด้วย LINE',()=>open('account'));
      button(menu,'p20Help','หาไม่เจอ ให้เจ้าหน้าที่ช่วยตรวจ',help);
      button(menu,'p20Back','กลับไปเลือกวิธีเปิดผล',()=>open('paid'));
    }else{
      if(when)node(menu,'p','มีการเริ่มตรวจสลิปในเครื่องนี้ ยังยืนยันผลไม่ได้ อย่าเพิ่งโอนซ้ำ','p20Notice');
      button(menu,'p20Status','เพิ่งโอน ยังไม่ได้ผล',()=>open('pending'),when?'r399Green':'ghost');
      button(menu,'p20History','รายงานของฉันและสิทธิ์คงเหลือ',()=>open('account'));
      button(menu,'p20Lost','ลืมรหัส ใช้สลิปเก่า',()=>{clearMenu();$('r399Recover').click()});
      button(menu,'p20Code','มีรหัสเปิดรายงาน 6 หลัก',()=>{clearMenu();$('r399Manual').click()});
      button(menu,'p20Help','ให้เจ้าหน้าที่ช่วยตรวจ',help);
    }
  }
  function open(mode='paid'){
    if(!['paid','pending','account'].includes(mode))return false;
    if(working()){focus($('slipst'));return true}
    if(typeof MODE==='undefined' || typeof setMode!=='function')return false;
    if(MODE!=='phone')setMode('phone');
    if(document.body.classList.contains('r399Recovering'))$('r399Cancel').click();
    if(document.body.classList.contains('r10Manual'))$('r10Back').click();
    stopUpload();
    if((!$('r399Login').hidden && !$('r399List').childElementCount) || mode==='pending'){
      render(mode);
    }else render('account');
    document.body.classList.add('r10Hub');panel.hidden=false;panel.open=true;
    updateList?.();
    metric(mode==='pending'?'paid_pending':'paid_open');
    const title=panel.querySelector('summary');title.focus({preventScroll:true});
    panel.scrollIntoView({block:'start'});
    return true;
  }
  window.plkPaidOpen=open;
  $('r399Recover')?.addEventListener('click',()=>metric('paid_recover'));
  button($('r10Pending'),'p20Recent','ดูสถานะรายการเดิม',()=>open('pending'),'ghost p20Action');
  $('r10Pending').querySelector('a').after($('p20Recent'));
  button(panel,'p20Legacy','โอนแล้ว ตรวจสถานะรายการ',()=>open('pending'));
  $('r399Local').before($('p20Legacy'));
})();
