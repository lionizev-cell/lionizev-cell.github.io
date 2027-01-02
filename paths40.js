/* The five destinations are ordinary site links. No customer data or query is propagated. */
;(function () {
 'use strict';
 if(window.top!==window || document.getElementById('dock40'))return;
 const root=document.documentElement;
 const page=location.pathname.split('/').pop()||'index.html';
 const params=new URLSearchParams(location.search);
 if(params.has('engine')||params.get('app')==='1'||root.classList.contains('plk-app')||location.hash==='#clubview')return;
 const home=page==='index.html', phone=page==='palangtuaylek.html';
 if(!['index.html','duang.html','discover.html','palangtuaylek.html','my-purchases.html'].includes(page))return;
 const el=id=>document.getElementById(id);
 const metric=step=>window.dispatchEvent(new CustomEvent('plk20',{detail:{step}}));
 const logo=document.querySelector('.mast .mbrand img,header .pk-brand img');
 if(logo){logo.src='/logo.jpg';logo.classList.add('portrait40')}
 const desk=[
  ['home','หน้าแรก','/','M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3Z'],
  ['shop','หาเบอร์','/palangtuaylek.html#stock','M17 10.5A6.5 6.5 0 1 1 4 10.5a6.5 6.5 0 1 1 13 0M15.5 15.5 21 21'],
  ['sky','ดูดวง','/duang.html','M19.5 15A9 9 0 0 1 9 4.5 8.6 8.6 0 1 0 19.5 15ZM17 2l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z'],
  ['tools','บริการ','/discover.html','M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'],
  ['mine','ของฉัน','/my-purchases.html','M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z']
 ];
 const dock=document.createElement('div');
 dock.id='dock40';
 dock.setAttribute('role','navigation');
 dock.setAttribute('aria-label','เมนูหลักบนมือถือ');
 const links=desk.map(([key,title,target,path])=>{
    const a=document.createElement('a');
    a.href=target;
    a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+path+'"/></svg><span>'+title+'</span>';
    a.addEventListener('click',ev=>{
      if(ev.defaultPrevented||ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
      metric('nav_'+key);
      if(home&&key==='home'){
        ev.preventDefault();
        window.scrollTo(0,0);
        el('title')?.focus({preventScroll:true});
      }
      if(key==='shop'){
        try{sessionStorage.removeItem('plkStkPreset')}catch(_){}
        if(phone&&location.hash==='#stock' && el('stock')?.offsetHeight){
          ev.preventDefault();el('stock').scrollIntoView({block:'start'});
        }
      }
    });
    dock.append(a);
    return a;
 });
 function current(){
   const h=location.hash;
   const active=home?0:phone?(h==='#stock'?1:/^#(return-report|recover399)/.test(h)?4:-1):page==='duang.html'?2:page==='discover.html'?3:4;
   links.forEach((a,i)=>{if(active===i)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
   dock.hidden=/^#(owner|admin|clubview)/.test(h)||root.classList.contains('plk-app');
 }
 current();
 window.addEventListener('hashchange',current);
 window.addEventListener('pageshow',current);
 document.body.append(dock);
 root.classList.add('hasDock40');
 if(phone){
   for(const mod of ['results40','stock40']){
     const css=document.createElement('link');
     css.rel='stylesheet'; css.href='/'+mod+'.css?v=40a';
     document.head.append(css);
     const script=document.createElement('script');
     script.src='/'+mod+'.js?v=40a';document.head.append(script);
   }
   document.addEventListener('click',e=>{
      if(e.target.closest('.r40-tools button'))metric('read_all');
      if(e.target.closest('.caps40 button'))metric('shop_budget');
   });
 }
 if(!home)return;
 // Enhance only the web home. Keep the original form action and link working
 // until the paired layout loads. No phone or birth data is read here.
 const quick=document.querySelector('#qk button[type="submit"]');
 const birth=el('directBirth');
 if(quick && birth && !el('free54')){
   const sheet=document.createElement('link');
   sheet.rel='stylesheet';
   sheet.href='/home54.css?v=61a';
   sheet.addEventListener('load',()=>{
     if(el('free54') || !quick.isConnected)return;
     const pair=document.createElement('div');
     pair.id='free54';
     pair.setAttribute('role','group');
     pair.setAttribute('aria-label','เลือกวิธีเช็กเบอร์ฟรี');
     // The home form writes loading text into submit.firstChild on every edit.
     // Keep that slot separate so editing the number cannot erase either label.
     const status=document.createElement('span');
     status.className='busy54';
     status.setAttribute('role','status');
     status.textContent=quick.firstChild.textContent;
     const guide=birth.cloneNode(false);
     guide.id='birth54';
     function label(control,name,hintId,hint,shape){
       control.setAttribute('aria-label',name);
       control.setAttribute('aria-describedby',hintId);
       const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
       svg.setAttribute('viewBox','0 0 24 24');
       svg.setAttribute('aria-hidden','true');
       const path=document.createElementNS(svg.namespaceURI,'path');
       path.setAttribute('d',shape);
       svg.append(path);
       const title=document.createElement('strong'),detail=document.createElement('small');
       title.textContent=name;
       detail.id=hintId;
       detail.textContent=hint;
       control.append(svg,title,detail);
     }
     quick.replaceChildren(status);
     label(quick,'เช็กเบอร์เบื้องต้นฟรี','quickHint54','ใช้แค่เบอร์มือถือ',
       'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3M9 18h2M9 6h2M12 11l3 3 6-7');
     label(guide,'เช็กเบอร์กับพื้นดวงฟรี','birthHint54','ใช้วันเกิด ไม่รู้เวลาก็เช็กได้',
       'M19.5 15A9 9 0 0 1 9 4.5 8.6 8.6 0 1 0 19.5 15ZM17 2l1 4 4 1-4 1-1 4-1-4-4-1Z');
     const job=el('workInput');
     const refresh=()=>{
       el('quickHint54').textContent=job?.value.trim()?'เทียบกับอาชีพด้วย':'ใช้แค่เบอร์มือถือ';
     };
     job?.addEventListener('input',refresh);
     el('erase')?.addEventListener('click',refresh);
     window.addEventListener('pageshow',refresh);
     // The existing same-origin navigation handler transfers the phone and
     // optional occupation to the guide once, without URL parameters.
     guide.addEventListener('click',()=>metric('home_guide'));
     quick.before(pair);
     pair.append(quick,guide);
     refresh();
     const intro=document.querySelector('#plkPaths .sub40');
     if(intro)intro.textContent='ใส่เบอร์ครั้งเดียว เลือกเช็กฟรีได้ 2 แบบ';
   },{once:true});
   document.head.append(sheet);
 }
 // Show the book outside the analysis and its three offers, with the original
 // article link still available when scripting is disabled.
 const result=el('qko'), example=el('example'), nav=el('nav');
 if(result && example && result.parentNode===example.parentNode && !el('ebook53')){
   const style=document.createElement('link');
   style.rel='stylesheet';
   style.href='/ebook53.css?v=53a';
   document.head.append(style);
   const card=document.createElement('section');
   card.id='ebook53';
   card.setAttribute('aria-labelledby','bookTitle53');
   card.innerHTML=`<img src="ebook-cover.jpg" width="120" height="171" alt="ปกอีบุ๊กความลับพลังตัวเลข โดย ธนวัตน์ จิระเมธาทรัพย์" decoding="async">
      <div class="bookText53">
        <span class="bookKind53"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/></svg>อีบุ๊ก</span>
        <h2 id="bookTitle53">อ่านเบอร์มือถือ<wbr>ให้เป็นด้วยตัวเอง</h2>
        <p>19 บท · 126 หัวข้อ<br>อ่านบนเว็บหรือบันทึกเป็น PDF</p>
      </div>
      <div class="bookLinks53">
        <a href="ebook.html#ebread">ทดลองอ่านฟรี</a>
        <a href="ebook.html#ebpay">ซื้ออีบุ๊ก 399 บาท</a>
        <a href="ebook.html#resume">ซื้อแล้ว เปิดอ่านได้ที่นี่ <svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-next"/></svg></a>
      </div>`;
   // Keep the live region in place. On desktop the example stays beside the form.
   result.after(card,example);
   if(nav){
     const shortcut=document.createElement('a');
     shortcut.href='#ebook53';
     shortcut.textContent='อีบุ๊ก';
     nav.insertBefore(shortcut,nav.querySelector('a[href="my-purchases.html"]'));
   }
   if(location.hash==='#ebook53')card.scrollIntoView({block:'start'});
 }
 const help=el('homeHelp'), input=el('qkn');
 el('title').tabIndex=-1;
 const jump=()=>{
   help.open=true;
   help.querySelector('summary').focus({preventScroll:true});
   help.scrollIntoView({block:'start'});
 };
 function anchor(){
   const h=location.hash;
   if(h==='#homeHelp')jump();
   if(h==='#custom40')el('custom40').open=true;
 }
 anchor();window.addEventListener('hashchange',anchor);
 document.querySelectorAll('a.help40').forEach(a=>a.addEventListener('click',e=>{
   if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();jump()}
 }));
 help.addEventListener('toggle',()=>{if(help.open)metric('home_assistant')});
 el('resume40').addEventListener('click',()=>metric('home_restore'));
 el('browse40').addEventListener('click',()=>metric('home_browse'));
 el('see').addEventListener('click',()=>metric('home_example'));
 el('directFree').addEventListener('click',e=>{e.preventDefault();input.focus()});
 help.querySelector('.closeChat40').addEventListener('click',e=>{
   e.preventDefault();help.open=false;input.focus();input.scrollIntoView({block:'center'});
 });
 help.addEventListener('keydown',e=>{
   if(e.key==='Escape' && help.open && !e.isComposing){
     help.open=false;help.querySelector('summary').focus();
   }
 });
})();
