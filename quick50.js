/* Explore only the positions already classified by the quick reader.
   A detached assistant result, a hidden form or an app gets no purchase paths. */
;(function(){
 'use strict';
 const out=document.getElementById('qko');
 if(!out || window.top!==window || document.documentElement.classList.contains('plk-app'))return;
 const make=(tag,cls,text)=>{
   const item=document.createElement(tag);
   if(cls)item.className=cls;
   if(text)item.textContent=text;
   if(tag==='button')item.type='button';
   return item;
 };
 const metric=step=>window.dispatchEvent(new CustomEvent('plk20',{detail:{step}}));
 const move=target=>{
   target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start'});
 };
 function explore(summary,details){
   // Two directions at the end, then thirteen other positions. The sum is separate.
   const rows=[...details.querySelectorAll('.duo > div, .pairs > li:not(.grp)')].slice(0,15);
   const choices=[...summary.querySelectorAll('p')];
   if(rows.length!==15 || choices.length!==3)return;
   const panel=make('div','q50-items');
   panel.id='q50-list';panel.hidden=true;
   const picker=make('div','q50-picker');
   picker.append(make('p','','แตะกลุ่มเพื่อเลือกอ่านทีละตำแหน่ง'),panel);
   summary.setAttribute('role','group');
   summary.setAttribute('aria-label','เลือกกลุ่มคำอ่าน');
   const controls=[];
   for(const item of choices){
     const key=['good','fair','warn'].find(k=>item.classList.contains(k));
     if(!key)return;
     const hits=rows.filter(row=>row.querySelector('.grade.'+key));
     if(hits.length!==Number(item.querySelector('b')?.textContent))return;
     const btn=make('button',key);
     btn.append(...item.cloneNode(true).childNodes);
     btn.disabled=hits.length===0;
     btn.setAttribute('aria-expanded','false');
     btn.setAttribute('aria-controls',panel.id);
     btn.addEventListener('click',()=>{
       const open=btn.getAttribute('aria-expanded')==='false';
       controls.forEach(c=>c.setAttribute('aria-expanded',String(c===btn&&open)));
       panel.replaceChildren();panel.hidden=!open;
       if(!open)return;
       if(out.querySelector('.q50-offer'))metric('quick_group');
       for(const row of hits){
         const name=row.querySelector('.row strong,:scope > b')?.textContent;
         const pair=row.querySelector('.reading strong,.pair-number')?.textContent;
         if(!name || !pair)continue;
         const option=make('button','q50-row');
         option.append(make('b','',pair),make('span','',name));
         option.addEventListener('click',()=>{
           details.querySelectorAll('.q50-match').forEach(node=>node.classList.remove('q50-match'));
           row.classList.add('q50-match');
           const wasOpen=details.open;
           const back=make('button','q50-back','กลับไปเลือกตำแหน่งอื่น');
           details.querySelector('.q50-back')?.remove();
           row.append(back);
           back.onclick=()=>{row.classList.remove('q50-match');back.remove();details.open=wasOpen;btn.focus({preventScroll:true});picker.scrollIntoView({block:'start'})};
           details.open=true;move(row);
         });
         panel.append(option);
       }
     });
     controls.push(btn);
   }
   summary.replaceChildren(...controls);panel.before(summary);
   return picker;
 }

 // Existing site examples are pulled only on demand and do not contain the visitor's reading.
 let examples;
 async function loadExamples(){
   if(examples)return examples;
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),9000);
   try{
     const r=await fetch('/smpimg.json',{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
     if(!r.ok)throw Error();
     const pages=(await r.json()).phone;
     if(!Array.isArray(pages)||pages.length!==3||!pages.every(x=>typeof x==='string'&&/^data:image\/(jpeg|png|webp);base64,/.test(x)))throw Error();
     return examples=pages;
   }finally{clearTimeout(timeout)}
 }
 function preview(link,start){
   if(typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
   link.setAttribute('aria-haspopup','dialog');
   link.addEventListener('click',async event=>{
     if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
     const dlg=make('dialog','q50-preview');
     const head=make('div','q50-head'),title=make('h3','','ตัวอย่างรายงาน 399 บาท'),close=make('button','','ปิด');
     title.id='q50-title';dlg.setAttribute('aria-labelledby',title.id);
     close.autofocus=true;close.onclick=()=>dlg.close();
     const note=make('p','q50-note','ใช้ข้อมูลสมมติ ตัวเลขในภาพเป็นตัวอย่างเท่านั้น');
     const status=make('p','q50-status','กำลังเปิดตัวอย่าง…');
     status.setAttribute('role','status');
     const viewer=make('div','q50-view'),controls=make('div','q50-controls');
     const resume=make('button','q50-resume','ปิดตัวอย่างและกลับไปที่รายงาน');
     resume.onclick=()=>{dlg.close();start.focus({preventScroll:true});start.scrollIntoView({block:'center'})};
     head.append(title,close);dlg.append(head,note,status,viewer,controls,resume);
     out.append(dlg);
     try{dlg.showModal()}catch(_){dlg.remove();return}
     event.preventDefault();
     dlg.addEventListener('close',()=>{dlg.remove()},{once:true});
     const fail=()=>{
       if(!dlg.open)return;
       status.textContent='โหลดภาพไม่ได้ ลองเปิดหน้าตัวอย่างอีกครั้งได้ครับ';
       const fallback=make('a','','เปิดหน้าตัวอย่างรายงาน');
       fallback.href=link.href;viewer.replaceChildren(fallback);controls.replaceChildren();
     };
     try{
       const pages=await loadExamples();
       if(!dlg.open || !dlg.isConnected)return;
       const names=['พลังของเลขแต่ละตัวในพื้นดวง','เงินเข้า เงินเก็บ เงินออก และการอ่านคู่เลข','ตัวอย่างการวางเบอร์และรหัสมงคล'];
       const prev=make('button','','ก่อนหน้า'),next=make('button','','ถัดไป'),zoom=make('button','','ขยายภาพ');
       const img=make('img');
       viewer.tabIndex=0;viewer.setAttribute('role','region');viewer.setAttribute('aria-label','ภาพรายงาน เลื่อนเพื่ออ่าน');
       img.onerror=fail;
       img.addEventListener('load',()=>{if(dlg.open&&dlg.isConnected)metric('quick_sample')},{once:true});
       let i=0;
       function scale(on){
         viewer.classList.toggle('zoom',on);
         zoom.textContent=on?'ย่อภาพ':'ขยายภาพ';
         zoom.setAttribute('aria-pressed',String(on));
       }
       function show(idx){
         i=idx;
         status.textContent=(i+1)+' / '+pages.length+'  ·  '+names[i];
         img.alt='ตัวอย่าง '+names[i];img.src=pages[i];scale(false);
         viewer.scrollTop=0;viewer.scrollLeft=0;
         prev.disabled=i===0;next.disabled=i===pages.length-1;
       }
       prev.onclick=()=>show(i-1);next.onclick=()=>show(i+1);
       zoom.onclick=()=>scale(!viewer.classList.contains('zoom'));
       controls.append(prev,zoom,next);viewer.append(img);show(0);
     }catch(_){fail()}
   });
 }
 function build(){
   const sum=out.querySelector(':scope > .summary'),details=out.querySelector(':scope > details.read-more');
   const offer=out.querySelector(':scope > .plk-next'),intro=out.querySelector(':scope > .pair-overview');
   if(!sum||!details||!intro||sum.dataset.q50 || out.querySelector('.q50-picker'))return;
   sum.dataset.q50='1';
   const marker=document.createComment('position groups');
   sum.before(marker);
   const picker=explore(sum,details);
   if(!picker){marker.remove();return}
   marker.replaceWith(picker);
   const score=out.querySelector(':scope > .rough');
   const deck=make('div','q50-deck');
   intro.before(deck);
   if(score)deck.append(score);
   deck.append(intro);
   if(!offer)return; // Sample visitors stay on the free path.
   // Read a position from the existing grades; never infer a new score or a need to change.
   const rows=[...details.querySelectorAll('.duo > div, .pairs > li:not(.grp)')].slice(0,15);
   const grade=['warn','fair','good'].find(key=>rows.some(r=>r.querySelector('.grade.'+key)));
   const focus=rows.find(r=>r.querySelector('.grade.'+grade));
   const topic=focus?.querySelector('.row strong,:scope > b')?.textContent.trim();
   const target=sum.querySelector('button.'+grade);
   if(topic && target){
     const tip=make('div','tip55');
     const summary=grade==='warn'?'ลองเทียบข้อควรระวังกับสิ่งที่เจอช่วงนี้ก่อนตัดสินใจเปลี่ยนเบอร์':grade==='fair'?'ลองเทียบเรื่องที่ได้ระดับกลางกับเป้าหมายของคุณ':'ลองเลือกจุดเด่นที่ตรงกับเป้าหมายของคุณ';
     const go=make('button','read55','อ่านเรื่อง'+topic+' ›');
     go.onclick=()=>{
       if(target.getAttribute('aria-expanded')!=='true')target.click();
       picker.querySelector('.q50-row')?.click();
     };
     tip.append(make('span','',summary),go);
     intro.append(tip);
   }
   const paid=offer.querySelector('[data-plk-action="start"]'),sample=offer.querySelector('a.plk-preview');
   const old=offer.querySelector('.old-report'),contact=offer.querySelector('details');
   if(!paid||!sample||!old||!contact)return;
   if(!window.PLKChoices51)return; // Native links remain usable if an asset fails.
   paid.textContent='เริ่มทำรายงาน 399 บาท';
   sample.textContent='ดูตัวอย่างฟรี 3 หน้า';
   const plans=window.PLKChoices51(paid,sample);
   plans.querySelector('#report52').classList.add('q50-plan');
   plans.querySelector('#report52 .actions51').classList.add('q50-actions');
   contact.querySelector('summary').textContent='ปรึกษาเรื่องเบอร์เดิมหรือสอบถามเพิ่มเติม';
   old.textContent='จ่ายแล้ว เปิดผลเดิมได้ที่นี่';
   offer.classList.add('q50-offer');
   offer.replaceChildren(plans,old,contact);
   window.dispatchEvent(new CustomEvent('plk-plans-ready',{detail:plans}));
   preview(sample,paid);
   const free=out.querySelector(':scope > button.cta');
   if(free)free.before(make('p','q50-free','อยากอ่านเบอร์นี้กับวันเกิดของคุณ?'));
 }
 // Give the service directory the same ordering, with the original destinations.
 const directory=document.querySelector('#services .reports40');
 const direct=directory?.querySelector('#direct399');
 const plan=document.querySelector('#custom40 a[data-plk-action="plan"]');
 const source=document.querySelector('#custom40 a[data-plk-action="source"]');
 if(direct&&plan&&source&&!directory.classList.contains('directory52')){
   const link=(original,title,description)=>{
     const a=original.cloneNode(false);
     const label=make('span');
     label.append(make('strong','',title),make('small','',description));
     a.append(label);
     return a;
   };
   const heading=document.getElementById('svc');
   if(heading)heading.textContent='บริการเปลี่ยนเบอร์และรายงาน';
   directory.classList.add('directory52');
   directory.prepend(link(plan,'ร้อยเรียงเลข 2,999 บาท','ปรึกษาผมทาง LINE ภายใน 30 วัน ไม่รวมค่าเบอร์'),
     link(source,'เบอร์พร้อมใช้ 5,999 บาทขึ้นไป','แจ้งงบทาง LINE ผมจัดหาเบอร์ให้'),direct);
 }
 new MutationObserver(build).observe(out,{childList:true});
 build();
})();
