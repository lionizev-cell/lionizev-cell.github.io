/* Read only the public stock page's current results, after its existing price,
   reservation and carrier filters. No separate copy of inventory or payment UI. */
(function (root) {
  'use strict';
  const caps={'1':5999,'2':8000,'3':10000,'4':15000};
  const money=value=>value.toLocaleString('th-TH')+' บาท';
  const amount=s=>Number(String(s||'').replace(/[๐-๙]/g,d=>d.charCodeAt(0)-3664).replace(/[,\s]/g,''));
  function stockLink(box){
    const card=box.querySelector('#source52');
    const budget=card?.querySelector('#budget57');
    const group=card?.querySelector('.actions51');
    if(!budget || !group || card.querySelector('#browse80'))return;
    const open=document.createElement('a'),note=document.createElement('small');
    const here=!!document.getElementById('stock');
    open.href=here?'#stock':'/palangtuaylek.html#stock';
    open.id='browse80';note.id='stockNote80';open.setAttribute('aria-describedby',note.id);
    const terms='เลือกซิมเองจากสต็อก ราคาตามรายการ ซิมรายเดือนมีค่าแพ็กเกจแยก';
    let manualOnly=false;
    const refresh=()=>{
      const max=caps[budget.value]||0;
      open.dataset.pre=JSON.stringify(max?{max}:{});
      note.textContent=terms;
      open.textContent=max?'ดูซิมในสต็อกไม่เกิน '+money(max):'ดูเบอร์ในสต็อกและตั้งงบเอง';
    };
    budget.addEventListener('change',()=>{manualOnly=false;refresh()});refresh();
    open.addEventListener('click',ev=>{
      if(ev.defaultPrevented||ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey)return;
      if(manualOnly)return;
      refresh();
      // Use the shop's existing, single-use preset. Only a fixed price tier
      // can be transferred. Never copy personal inputs or reading results.
      try{sessionStorage.setItem('plkStkPreset',open.dataset.pre);}
      catch(_){
        if(!here&&caps[budget.value]){
          ev.preventDefault();
          manualOnly=true;
          note.setAttribute('role','status');
          note.textContent='เครื่องนี้ส่งต่องบอัตโนมัติไม่ได้ เปิดสต็อกแล้วใส่งบ '+money(caps[budget.value])+' ในช่องงบค่าซิม';
          open.textContent='เปิดสต็อกและใส่งบเอง';
          open.removeAttribute('data-pre');
          return;
        }
      }
      if(!here)return;
      const target=caps[budget.value]||0;
      // The native #stock route mounts synchronously at the document level.
      // Reapply if storage is blocked. Respect any carrier and fee preferences.
      queueMicrotask(()=>{
        const field=document.getElementById('stmax');
        if(!field||document.getElementById('stock')?.hidden)return;
        const wanted=target?String(target):'';
        if(field.value!==wanted){field.value=wanted;field.dispatchEvent(new Event('input',{bubbles:true}));}
        const manual=document.querySelector('#stock [aria-controls="stmanual"]');
        if(manual && document.getElementById('stmanual')?.hidden)manual.click();
        field.focus({preventScroll:true});field.scrollIntoView({block:'center'});
      });
    });
    group.append(open,note);
  }
  function preview(){
    const stock=document.getElementById('stock');
    if(!stock||typeof MutationObserver==='undefined')return;
    let list;
    function mount(){
      const next=document.getElementById('stlist');
      if(!next||next===list)return;
      list=next;
      const panel=document.createElement('div');
      panel.id='stockShort80';
      panel.setAttribute('aria-label','ทางลัดไปยังเบอร์ในงบ');
      panel.setAttribute('role','group');
      const counter=document.getElementById('stcount');
      (counter||list).before(panel);
      function paint(){
        const field=document.getElementById('stmax'),max=amount(field?.value);
        panel.replaceChildren();panel.hidden=true;
        if(!Number.isSafeInteger(max)||max<1||stock.hidden||!document.getElementById('stferr')?.hidden)return;
        const picks=[];
        for(const item of list.children){
          if(item.classList.contains('sold'))continue;
          const price=amount(item.querySelector('.stn .stp')?.textContent?.replace(/บาท$/,''));
          const digits=item.querySelector('.stn .exn')?.textContent?.replace(/\D/g,'')||'';
          if(!/^0\d{9}$/.test(digits)||!Number.isSafeInteger(price)||price<=0||price>max)continue;
          const pick=document.createElement('button');
          pick.type='button';
          pick.textContent='ท้าย '+digits.slice(-4)+' · '+money(price);
          pick.addEventListener('click',()=>{
            if(!item.isConnected||item.classList.contains('sold')||amount(field.value)!==max)return;
            item.tabIndex=-1;item.focus({preventScroll:true});item.scrollIntoView({block:'center'});
          });
          picks.push(pick);
          if(picks.length===3)break;
        }
        const title=document.createElement('b'),hint=document.createElement('small');
        if(picks.length){
          title.textContent='ตัวเลือกในงบค่าซิม '+money(max);
          hint.textContent='แตะเพื่อดูเบอร์เต็มและเงื่อนไขจากรายการด้านล่าง ตรวจสถานะกับร้านอีกครั้งก่อนชำระ';
        }else if(list.querySelector('li.sold')){
          title.textContent='ยังไม่พบเบอร์พร้อมขายตามเงื่อนไขนี้';
          hint.textContent='ลองปรับตัวกรอง หรือสอบถามคุณธันให้ช่วยจัดหาตามงบ';
        }else return;
        panel.append(title,...picks,hint);panel.hidden=false;
      }
      // Keep stale shortcuts out of view while the native debounced filter runs.
      document.getElementById('stfilters')?.addEventListener('input',()=>{panel.hidden=true;});
      new MutationObserver(paint).observe(list,{childList:true});
      paint();
    }
    new MutationObserver(mount).observe(stock,{childList:true});mount();
  }
  root.PLKStock80=stockLink;
  if(typeof document!=='undefined' && document.getElementById)preview();
})(typeof module==='object'?module.exports:window);
