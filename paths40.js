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
