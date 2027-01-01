/* Use the report's original price, terms, three fictional pages and payment handlers. */
;(function offer50(){
 'use strict';
 if(window!==top||document.documentElement.matches('.kid,.plk-app'))return;
 const root=document.getElementById('result');
 if(!root||!document.getElementById('phone')||!document.getElementById('f'))return;
 const metric=step=>window.dispatchEvent(new CustomEvent('plk20',{detail:{step}}));
 const make=(tag,cls,label)=>{
   const el=document.createElement(tag);el.className=cls;
   if(label)el.textContent=label;
   if(tag==='button')el.type='button';
   return el;
 };
 const pages=['พลังของเลขในพื้นดวง','เงินเข้า เก็บ และใช้','ตัวอย่างการวางเบอร์'];
 function namePages(sample){
   const items=sample?.querySelectorAll('.smpb[data-smp="phone"]');
   if(items?.length!==pages.length || sample.classList.contains('o50-pages'))return;
   sample.classList.add('o50-pages');
   items.forEach((btn,i)=>{
     btn.setAttribute('aria-label','ดูตัวอย่างหน้า '+(i+1)+' '+pages[i]);
     btn.append(make('span','',pages[i]));
   });
 }
 const intro=()=>namePages(document.querySelector('#plkDeepIntro .smp'));
 document.addEventListener('toggle',e=>{if(e.target.closest?.('#plkDeepIntro'))intro()},true);
 window.addEventListener('hashchange',intro);
 intro();
 let inView;
 function attach(){
   if(document.documentElement.matches('.kid,.plk-app')||document.body.matches('.r10Manual,.r10Hub,.r399Recovering,.pr'))return;
   const card=root.querySelector('section.pay[aria-labelledby="hpay"]:not(.paiddone)');
   if(!card || card.classList.contains('o50'))return;
   inView?.disconnect();
   const price=card.querySelector(':scope>.skprice');
   const terms=card.querySelector(':scope>.skterms');
   const actions=card.querySelector('.paygo');
   const sample=card.querySelector('#payinfo2 .smp');
   const detail=root.querySelector('#deep[hidden]');
   if(!detail||root.querySelector('.smphead,#r10Pass')||!price||!terms||!actions||!sample||
      !actions.querySelector('#paybuy')||!actions.querySelector('#payhave')||
      card.querySelector('#payamt')?.textContent.trim()!=='399'||!terms.textContent.includes('30 วัน'))return;
   card.classList.add('o50');
   namePages(sample);
   // Restore directly from the offer. Existing controls and the original code field stay intact.
   const help=make('a','o50-restore','ไม่มีรหัส เปิดด้วย LINE หรือกู้ด้วยสลิปเก่า');
   help.href='#return-report';
   actions.append(help);
   const preview=actions.querySelector('a[data-plk-preview]');
   if(preview)preview.textContent='ดูตัวอย่างฟรี 3 หน้าก่อนซื้อ';
   // The native gallery is below the offer, so return to its actual controls after reading.
   const back=make('button','o50-back noprint','กลับไปดูราคาและสิทธิ์');
   const showPrice=()=>{
     const title=card.querySelector('#hpay');
     title.tabIndex=-1;
     title.focus({preventScroll:true});
     title.scrollIntoView({block:'start',behavior:'instant'});
   };
   back.onclick=showPrice;
   sample.append(back);

   // Reduce the second layout's long comparison to a disclosure. The full price,
   // original quota and primary controls stay visible in both layouts.
   const table=card.querySelector('.boffer .bcmpw');
   if(table?.previousElementSibling?.matches('h3')){
     const block=make('details','o50-table');
     const title=table.previousElementSibling;
     title.before(block);
     block.append(make('summary','',title.textContent),table);
     title.remove();
     block.addEventListener('toggle',()=>{if(block.open)metric('offer_details')});
   }
   // Both layouts keep the report controls. Jump to terms without opening the QR.
   const story=root.querySelector('.skfirst ol.story');
   if(story && window.PLKChoices51){
     const jump=make('button','','ดูสิ่งที่ได้ในรายงาน 399 บาท');
     jump.setAttribute('aria-controls','hpay');
     jump.onclick=()=>{metric('offer_jump');showPrice()};
     const nav=window.PLKChoices51(jump);
     nav.classList.add('o50-bridge');
     story.after(nav);
     const compare=make('a','compare52','เทียบ 3 บริการ');
     compare.href='#title51';
     compare.onclick=e=>{
       e.preventDefault();
       const title=nav.querySelector('#title51');
       title.focus({preventScroll:true});
       title.scrollIntoView({block:'start',behavior:'instant'});
     };
     root.querySelector('.rjump [data-j="hpay"]')?.before(compare);
     window.dispatchEvent(new CustomEvent('plk-plans-ready',{detail:nav}));
   }
   if(window.IntersectionObserver){
     inView=new IntersectionObserver(entries=>{
       if(!detail.hidden||!card.isConnected)return;
       if(entries.some(x=>x.isIntersecting&&x.intersectionRatio>=.5)){
         metric('offer_seen');inView.disconnect();
       }
     },{threshold:.5});
     inView.observe(card.querySelector('.boffer .bp1')||price);
   }
 }
 new MutationObserver(()=>{if(!root.querySelector('.o50'))inView?.disconnect();attach()}).observe(root,{childList:true});
 document.addEventListener('plk399-paid',()=>{
   inView?.disconnect();
   root.querySelector('.o50-bridge')?.remove();
   root.querySelector('.compare52')?.remove();
   root.querySelector('section.o50')?.classList.remove('o50');
 });
 document.addEventListener('click',e=>{
   if(!e.isTrusted || !root.querySelector('section.o50')||!root.querySelector('#deep[hidden]'))return;
   if(e.target.closest('[data-plk-preview],[data-bgo=sample],.o50-pages .smpb'))metric('offer_sample');
   if(e.target.closest('.r40-benefits summary,#payinfo2>summary'))metric('offer_details');
   if(e.target.closest('#payhave,.o50-restore'))metric('offer_return');
 },true);
 attach();
})();
