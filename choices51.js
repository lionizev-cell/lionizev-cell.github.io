/* Shared free web offers. The two LINE drafts contain only service keywords
   and choices from the fixed lists below. No input from the reading is used. */
;(function(){
  'use strict';
  function item(tag,cls,label){
    const el=document.createElement(tag);
    el.className=cls;
    if(label)el.textContent=label;
    return el;
  }
  function line(action,keyword,label){
    const a=item('a','line51',label);
    a.href=document.querySelector('#custom40 a[data-plk-action="'+action+'"]')?.href ||
      (typeof window.oaUrl==='function' ? window.oaUrl(keyword) :
       'https://line.me/R/oaMessage/%40367xgtjh/?'+encodeURIComponent(keyword));
    a.dataset.plkAction=action;
    a.rel='noopener noreferrer';
    a.target='_blank';
    return a;
  }
  function optionList(id,caption,empty,values){
    const field=item('label','select62');
    const input=item('select','');
    input.id=id;
    input.autocomplete='off';
    input.add(new Option(empty,''));
    values.forEach((value,i)=>input.add(new Option(value,String(i+1))));
    field.append(item('span','',caption),input);
    return {field,input,selected:()=>values[input.selectedIndex-1]||''};
  }
  function example(mask,detail){
    const box=item('div','example56');
    box.append(item('span','','ตัวอย่างสมมติ'),item('b','',mask),item('small','',detail));
    return box;
  }
  // Only manually redacted, explicitly licensed text belongs here. No automatic
  // import from old review pages, customer records, chats or images.
  const approvedReviews60 = [
  ];
  function reviews60(box){
    const seen=new Set();
    for(const entry of approvedReviews60){
      if(entry?.approved!==true || !['plan52','source52','report52'].includes(entry.service)
        || seen.has(entry.service) || typeof entry.quote!=='string')continue;
      const quote=entry.quote.trim();
      if(!quote || quote.length>180 || /[0-9๐-๙<>@/:#]|www\.|line\.|[\r\n]/i.test(quote))continue;
      const card=box.querySelector('#'+entry.service);
      if(!card)continue;
      const block=item('figure','review60');
      block.append(item('blockquote','','“'+quote+'”'),
        item('figcaption','','จากลูกค้าที่อนุญาตให้เผยแพร่ · ประสบการณ์แต่ละคนอาจต่างกัน'));
      card.append(block);
      seen.add(entry.service);
    }
  }
  function consultation(box,guide){
    const plan=box.querySelector('#plan52'),source=box.querySelector('#source52');
    const planAction=plan.querySelector('.actions51'),sourceAction=source.querySelector('.actions51');
    const goal=optionList('goal62','อยากเน้นเรื่องไหน','เลือกได้ถ้าต้องการ',
       ['การเงิน','การงาน','ค้าขาย','ความรัก','อยากปรึกษาก่อนเลือก']);
    const budget=optionList('budget57','งบสำหรับเบอร์พร้อมใช้','แจ้งงบภายหลัง',
       ['5,999 บาท','8,000 บาท','10,000 บาท','15,000 บาท','อื่น ๆ แจ้งในแชต']);
    const help=item('p','draft62','เป้าหมายและงบที่เลือกจะอยู่ในข้อความ LINE คุณแก้ไขก่อนกดส่งได้');
    help.id='draftHelp62';
    for(const control of [goal,budget])control.input.setAttribute('aria-describedby',help.id);
    guide.after(goal.field,help);
    const credit=item('p','credit58');
    credit.append(item('b','','ถ้าหาเบอร์ไม่ได้ภายใน 30 วัน'),
      document.createTextNode(' ใช้ค่าร้อยเรียง 2,999 บาทหักเป็นส่วนลดเมื่อซื้อเบอร์กับผมได้ ค่าร้อยเรียงไม่คืนเงิน'));
    planAction.before(example('0XX XXX 456X','ตัวอย่างการวางคู่ 45 ที่หลัก 7–8 และคู่ 56 ที่หลัก 8–9 สำหรับโจทย์เรื่องงาน'),
      credit);
    sourceAction.before(example('0XX XXX 2456','ตัวอย่างรูปแบบเบอร์สำหรับโจทย์ค้าขาย ไม่ใช่เบอร์ในสต็อก ราคาจริงขึ้นกับเบอร์ที่หาได้'),
      budget.field);
    const links=[planAction,sourceAction].map(group=>{
      const anchor=group.querySelector('a.line51');
      return {anchor,original:anchor.getAttribute('href')};
    });
    function drafts(){
      const focus=goal.selected(),limit=budget.selected();
      links.forEach(({anchor,original},i)=>{
        const suffix=(focus?'\nเป้าหมาย '+focus:'')+(i===1 && limit?'\nงบ '+limit:'');
        anchor.setAttribute('href',original+encodeURIComponent(suffix));
      });
    }
    goal.input.onchange=budget.input.onchange=drafts;
  }
  window.PLKChoices51=function(report,sample){
    const box=item('div','plans51 noprint plk-hide');
    box.setAttribute('role','region');
    box.setAttribute('aria-labelledby','title51');
    const title=item('h3','title51','อยากเปลี่ยนเบอร์ ให้ผมช่วยแบบไหนดี?');
    title.id='title51';
    title.tabIndex=-1;
    const guide=item('nav','guide52');
    guide.setAttribute('aria-label','เปรียบเทียบ 3 บริการเปลี่ยนเบอร์');
    box.append(title,item('p','intro51','เลือกเลขที่ถูกกับดวง แล้วร้อยเรียงให้เข้ากับงานและเป้าหมายของคุณครับ'),guide);
    function choice(id,short,name,cost,description,terms,...links){
      const row=item('div','choice51');
      row.id=id;
      row.tabIndex=-1;
      const quick=item('a','');
      quick.href='#'+id;
      quick.append(item('span','',short),item('b','',cost.replace(' บาทขึ้นไป','+').replace(' บาท','')));
      quick.setAttribute('aria-label',short+' '+cost);
      // Jump inside the current report without re-running the app's hash router.
      quick.onclick=e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        e.preventDefault();
        row.focus({preventScroll:true});
        row.scrollIntoView({block:'start',behavior:'instant'});
      };
      guide.append(quick);
      const head=item('div','head51');
      head.append(item('h4','name51',name),item('span','price51',cost));
      const actions=item('div','actions51');
      actions.append(...links);
      row.append(head,item('p','desc51',description),item('p','terms51',terms),actions);
      box.append(row);
    }
    report.classList.add('jump51');
    choice('plan52','ให้ผมวางเลข','ผมร้อยเรียงเลขให้ คุณหาเบอร์เอง','2,999 บาท',
      'ผมวางเลขตามดวง งาน และวัย คุณส่งเบอร์ที่จะใช้เองมาให้ผมเช็กได้ไม่จำกัด',
      'ปรึกษาได้จนกว่าจะได้เบอร์ภายใน 30 วัน ไม่รวมค่าเบอร์',
      line('plan','สนใจวางเลข 2999','คุยกับผมเรื่องวางเลขทาง LINE'));
    choice('source52','ให้ผมหาเบอร์','ผมจัดหาเบอร์ให้พร้อมใช้','5,999 บาทขึ้นไป',
      'บอกงบและเป้าหมาย ผมวางเลขตามดวงและหาเบอร์ให้คุณเลือก พร้อมแนะนำวิธีลงทะเบียนซิม',
      'รวมค่าเบอร์ ฟรีค่าร้อยเรียงและจัดส่งซิม ชำระเต็มจำนวน ไม่รับจอง',
      line('source','สนใจเบอร์ 5999','แจ้งงบให้ผมหาเบอร์ทาง LINE'));
    choice('report52','ดูรายงานเอง','วิเคราะห์เจาะลึกบนเว็บ','399 บาท',
      'ดูคู่เลขที่ควรมีในเบอร์และตำแหน่งที่ควรวาง พร้อมตัวอย่าง 5 เบอร์ แล้วคุณไปหาเบอร์เอง',
      'จ่ายครั้งเดียวสำหรับ 1 พื้นดวง ตรวจได้รวม 5 เบอร์ใน 30 วัน นับเบอร์แรกด้วย ไม่รวมค่าซิม',
      report,...(sample?[sample]:[]));
    consultation(box,guide);
    reviews60(box);
    return box;
  };
})();
