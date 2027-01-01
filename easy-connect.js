// Connect the optional views to public entry points. Original report and payment logic stay in place.
(() => {
 'use strict';
 const $=id=>document.getElementById(id),pay=window.PLKPAY,ui=window.plkPaidUI;
 if(!pay||window!==top||!$('f'))return;
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(_){return {}}};
 if(ui){
   const local=$('r399Local');
   function decorate(){
     const records=Object.keys(read('plk_rc')).filter(p=>{
       const m=/^u\|(0\d{9})\|(\d{1,2}\|\d{1,2}\|\d{4}\|(?:x|\d{1,2}:\d{1,2})\|[mf])$/.exec(p);
       return m&&pay.phone(m[1],m[2]);
     });
     const buttons=local.querySelectorAll(':scope>button');
     if(!buttons.length||records.length!==buttons.length||local.querySelector('.p20Card'))return;
     buttons.forEach((b,i)=>{
       const ph=records[i].split('|')[1];
       if(!b.textContent.includes(ph.slice(-4)))return;
       const frag=document.createDocumentFragment();ui.card(frag,records[i],false);b.after(frag);
     });
   }
   const load=()=>Promise.all(['jsQR','qr399'].map(n=>{
     if(n==='jsQR'?window.jsQR:window.PLKSlipQR)return;
     return new Promise((yes,no)=>{const s=document.createElement('script');s.src='/recover/'+n+'.js?v=270101';s.onload=yes;s.onerror=no;document.head.append(s)});
   }));
   ui.initialize(load,decorate);
   new MutationObserver(decorate).observe(local,{childList:true});
   // Only a pending submission from the user's own file can run a single read-only lookup.
   document.addEventListener('click',ev=>{
     const btn=$('slipgo'),input=$('slipfile'),notice=$('slipst');
     if(ev.target!==btn||!btn||btn.disabled||!input?.files?.[0]||!notice||typeof plkStage==='undefined'||!plkStage.valid())return;
     const file=input.files[0],info=readForm();
     if(info.error||!info.phone||MODE!=='phone')return;
     const done=new MutationObserver(async()=>{
       if(input.disabled)return;
       done.disconnect();clearTimeout(timer);
       if(!btn.isConnected||!plkStage.valid()||input.files?.[0]!==file||!$('deep')?.hidden||btn.disabled)return;
       const old=notice.textContent;
       if(!old||!/ยังไม่ทราบผล|เคยส่งแล้ว|ไม่ต้องโอนซ้ำ|ตอบช้า|เชื่อมต่อ/.test(old)){ui.issue(notice);return}
       input.disabled=btn.disabled=true;
       let ok=false;
       try{ok=await ui.retry(file,info,btn,notice,'เชื่อมต่อไม่ได้')}finally{input.disabled=btn.disabled=false}
       if(!btn.isConnected||!plkStage.valid()||input.files?.[0]!==file)return;
       if(ok&&pay.phone(info.phone,chartKey(info))){
         r10Pending(false);
         // Render from the verified local receipt, never click a payment or pass button.
         $('f').requestSubmit?$('f').requestSubmit():$('gobtn').click();
       }else{notice.textContent=old;ui.issue(notice)}
     });
     const timer=setTimeout(()=>done.disconnect(),55000);
     done.observe(input,{attributes:true,attributeFilter:['disabled']});
   },true);
 }
 if(window.plkBuy20&&typeof window.buyWire==='function'){
   const original=window.buyWire;
   window.buyWire=function(box){
     if(!box||box.dataset.w)return;
     const go=box.querySelector('[data-buygo]'),head=box.querySelector('h3');
     if(!go||!head)return original(box);
     const section=document.createElement('div');section.className='s20Fields';section.hidden=true;
     while(head.nextSibling)section.append(head.nextSibling);
     const info=section.querySelector('p');
     if(info)info.textContent='เช็กยอดและเงื่อนไขก่อนโอน หากโอนแล้วอย่าโอนซ้ำ เมื่อร้านได้รับข้อมูลและสลิปผ่าน ระบบจะแสดงเลขจอง';
     head.after(section);
     const privacy=document.createElement('p');privacy.className='note';
     privacy.textContent='เมื่อยืนยัน เว็บจะส่งสลิปตรวจยอดและส่งข้อมูลผู้รับให้ร้านจัดส่งหรือลงทะเบียน ';
     const link=document.createElement('a');link.textContent='วิธีใช้ข้อมูล';link.href='/privacy.html#sim20';link.target='_blank';link.rel='noopener';privacy.append(link);go.before(privacy);
     original(box);
     const ph=go.dataset.buygo,price=Number(go.dataset.price);
     window.plkBuy20(box,ph,price,{
       live:()=>{const row=STOCK.find(r=>String(r[0]).replace(/\D/g,'')===ph);return !!row&&+row[1]===price&&stockState(row)==='ok'},
       digits:normDigits,encode:slipToBase64,mark:()=>{rsvMark(ph);cntHit('buy')}
     });
   };
   // Some direct booking links render before the optional files finish loading.
   document.querySelectorAll('.buybox').forEach(box=>{
     const pending=box.querySelector('template.s20Waiting');
     if(pending)box.replaceChildren(pending.content);
     if(!box.querySelector('[data-buygo]'))return;
     delete box.dataset.w;window.buyWire(box);
   });
   function stockButtons(){
     const h=$('hstock');if(!h||$('simStatus20'))return;
     const b=document.createElement('button');b.type='button';b.id='simStatus20';b.className='ghost';
     b.textContent='ติดตามซิมและเรื่องที่แจ้ง';b.onclick=()=>window.plkEasy('track');h.after(b);
   }
   stockButtons();new MutationObserver(stockButtons).observe($('stock'),{childList:true});
 }
 if(window.plkInbox20&&!document.documentElement.classList.contains('plk-app')){
   // Let the existing owner login validate the receipt. Re-verify it on every server call.
   pay.service20=args=>{
     if(!pay.ownerTok()||!['e20.inbox','e20.update'].includes(args?.action))return Promise.resolve({ok:false,reason:'owner'});
     const list=read('plk_rc'),o=Object.keys(list).filter(k=>k.startsWith('o|')&&pay.has(k)).sort().pop();
     if(!o)return Promise.resolve({ok:false,reason:'owner'});
     return pay.call({...args,o,s:list[o]});
   };
   function prepare(){
     const admin=$('admin'),tabs=admin?.querySelector('.admtabs');
     if(!tabs||$('admp-inbox'))return;
     const b=document.createElement('button'),p=document.createElement('div');
     b.type='button';b.id='admt-inbox';b.textContent='ซิมและงานช่วยเหลือ';b.setAttribute('role','tab');b.setAttribute('aria-selected','false');
     b.setAttribute('aria-controls','admp-inbox');p.id='admp-inbox';p.hidden=true;p.className='admpane';
     p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);
     tabs.append(b);admin.append(p);
     const close=()=>{p.hidden=true;b.setAttribute('aria-selected','false')};
     b.onclick=()=>{
       if(admin.hidden||!pay.ownerTok())return;
       admin.querySelectorAll('.admpane').forEach(x=>x.hidden=x!==p);
       tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
       window.plkInbox20();
     };
     tabs.addEventListener('click',e=>{if(e.target.closest('[data-admt]'))close()},true);
     window.addEventListener('hashchange',()=>{if(location.hash!=='#admin'&&!p.hidden){close();window.admShow?.('code')}});
   }
   prepare();new MutationObserver(prepare).observe($('adminpage'),{childList:true});
 }
 window.plkStartRoute20?.();
})();
