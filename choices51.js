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
        || seen.has(entry.quote?.trim?.()) || typeof entry.quote!=='string')continue;
      const quote=entry.quote.trim();
      if(!quote || quote.length>180 || /[0-9๐-๙<>@/:#]|www\.|line\.|[\r\n]/i.test(quote))continue;
      const card=box.querySelector('#'+entry.service);
      if(!card||card.querySelectorAll('.review60').length>=3)continue;
      const block=item('figure','review60');
      block.append(item('blockquote','','“'+quote+'”'),
        item('figcaption','','จากลูกค้าที่อนุญาตให้เผยแพร่ · ประสบการณ์แต่ละคนอาจต่างกัน'));
      card.append(block);
      seen.add(quote);
    }
  }
  // The user chooses the level of help. Neither a score nor the stated goal
  // alone is a reason to replace a number or recommend a more costly service.
  function guidance(box,goal,budget,help){
    const options=optionList('need80','อยากให้ช่วยแบบไหน','ดูทั้ง 3 บริการก่อน',[
      'ยังไม่แน่ใจว่าควรเปลี่ยนไหม','ให้คุณธันวางเลข ฉันหาซิมเอง',
      'ให้หาเบอร์พร้อมใช้ตามงบ','อยากได้รายงานไปเลือกเอง'
    ]);
    const output=item('div','answer80');
    output.setAttribute('role','status');output.id='answer80';output.hidden=true;
    const cards=['plan52','source52','report52'];
    const targets=cards.map(id=>box.querySelector('#'+id));
    const headers=['คุณธันวางเลขให้ · 2,999 บาท','จัดหาเบอร์พร้อมใช้ · 5,999 บาทขึ้นไป','อ่านรายงานเอง · 399 บาท'];
    const reasons=[
      'เหมาะกับคนที่อยากเลือกเบอร์เองแต่ต้องการคนช่วยตรวจตัวเลือก ปรึกษาได้จนกว่าจะได้เบอร์ภายใน 30 วัน ค่าเบอร์แยกต่างหาก',
      'เหมาะกับคนที่อยากให้หาและจัดส่งซิมให้ รวมค่าเบอร์แล้ว เช็กเบอร์ที่มีจริงและยอดรวมก่อนตัดสินใจ',
      'เหมาะกับคนที่อยากดูคู่เลข ตำแหน่ง และตัวอย่าง 5 เบอร์บนเว็บ แล้วหาซิมด้วยตัวเอง'
    ];
    const contexts=[
      'กำหนดงบที่พร้อมจ่ายรวมค่าเบอร์ก่อนเลือกวิธี',
      'ถ้าเน้นการเงิน บอกลักษณะรายรับและเป้าหมายโดยไม่ต้องแจ้งยอดเงินส่วนตัว',
      'ถ้าเน้นงาน ให้ระบุก่อนว่างานหลักต้องเจรจา วางแผน หรือดูแลทีม',
      'ถ้าเน้นค้าขาย เล่าได้ว่าขายหน้าร้านหรือรับออร์เดอร์ออนไลน์',
      'ถ้าเน้นความรัก ระบุเรื่องที่อยากสื่อสารให้ดีขึ้น ไม่ต้องส่งข้อมูลของอีกฝ่าย',
      'คุยเรื่องขอบเขตงานและค่าใช้จ่ายก่อนตัดสินใจได้'
    ];
    const group=item('div','picker80');
    goal.field.before(group);group.append(goal.field,options.field);
    help.after(output);
    const title=box.querySelector('#title51');
    function update(){
      let selected=options.input.selectedIndex;
      // A selected SIM budget expresses interest but never overrides an explicit choice.
      if(!selected && budget.input.value)selected=3;
      const index=selected-2;
      const goalIndex=goal.input.selectedIndex;
      targets.forEach((row,i)=>{
        row.classList.toggle('chosen80',i===index);
        const link=box.querySelector('.guide52 a[href="#'+cards[i]+'"]');
        if(i===index)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
      });
      output.replaceChildren();
      output.hidden=!selected&&!goalIndex;
      if(output.hidden)return;
      const target=index>=0?targets[index]:null;
      if(target){
        output.append(item('b','',headers[index]),item('p','',reasons[index]));
        if(index===1&&budget.selected())output.append(item('p','','งบที่เลือก · '+budget.selected()));
        if(goalIndex)output.append(item('p','',contexts[goalIndex]));
      }else if(selected===1){
        output.append(item('b','','ใช้เบอร์เดิมก่อนได้ ยังไม่ต้องซื้อ'),
          item('p','','ถ้าใช้งานสะดวกและยังไม่เจอทางเลือกที่ตอบโจทย์กว่า ให้เทียบก่อน รวมค่าเบอร์และเวลาที่ต้องเปลี่ยนข้อมูลติดต่อด้วย'));
      }else{
        output.append(item('p','',contexts[goalIndex]+' เลือกระดับความช่วยเหลือเพื่อดูบริการที่เหมาะกับคุณ'));
      }
      const compare=box.querySelector('#compare80');
      if(target||selected===1&&compare){
        const jump=item('button','jump80',target?'ดูบริการที่แนะนำ':'ลองเทียบเบอร์ฟรี');
        jump.type='button';jump.onclick=()=>{
          if(!target)compare.open=true;
          const dest=target||compare.querySelector('summary')||title;
          dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});
        };
        output.append(jump);
      }
    }
    for(const picker of [goal.input,budget.input,options.input])picker.addEventListener('change',update);
    update();
  }

  function samples80(box){
    const samples=[
      ['ดูตัวอย่างงานวางเลข','เจ้าของร้านต้องคุยทั้งลูกค้าและคู่ค้า อยากเลือกเบอร์เอง',
       ['กำหนดโจทย์เรื่องการเจรจาและการขาย แล้ววางตำแหน่งเลขตามพื้นดวง งาน และวัย',
        'ตัวอย่างโครง 0XX XXX 456X ใช้หลัก 7–9 ให้เกิดคู่ 45 และ 56 ต่อกัน ถ้าเจอ 0XX XXX 465X จะได้ 46 และ 65 จึงไม่ตรงโครงนี้',
        'นำตัวเลือกที่หามาให้ตรวจครบทั้งเบอร์ ปรึกษาได้จนกว่าจะได้เบอร์ภายใน 30 วัน ค่าเบอร์แยกต่างหาก']],
      ['ดูตัวอย่างการหาเบอร์ตามงบ','แม่ค้าออนไลน์ตั้งงบรวม 8,000 บาท อยากได้เบอร์พร้อมใช้',
       ['ตกลงเป้าหมายและงบก่อนค้นหา ถ้าถูกใจรูปแบบ 0XX XXX 2456 ให้เช็กทั้งเบอร์กับพื้นดวงก่อนเลือก',
        'เทียบได้ทั้งตัวเลือกที่จำง่ายกับตัวเลือกที่ตรงโครงกว่า ดูราคาจริงของแต่ละเบอร์ก่อนตัดสินใจ ถ้าเกินงบให้ขอทางเลือกอื่นได้',
        'ยืนยันเลขที่ว่างและราคารวมกับคุณธันก่อนชำระเต็มจำนวน จากนั้นรับซิมพร้อมคำแนะนำลงทะเบียน']]
    ];
    box.querySelectorAll('.example56').forEach((example,i)=>{
      const [title,goal,steps]=samples[i],d=item('details','case80'),list=item('ol','');
      for(const text of steps)list.append(item('li','',text));
      d.append(item('summary','',title),item('b','','กรณีสมมติ · '+goal),list,
        item('small','','ตัวอย่างอธิบายขั้นตอน เลขจริงต้องดูเป็นรายคน และขึ้นกับเบอร์ที่หาได้'));
      example.append(d);
    });
  }

  function invite80(box){
    const d=item('details','invite80');
    const service=optionList('reviewService80','บริการที่เคยใช้','เลือกบริการ',
      ['ร้อยเรียงเลข 2,999 บาท','จัดหาเบอร์ 5,999 บาทขึ้นไป','รายงาน 399 บาท']);
    const field=item('label','permit80'),permit=item('input','');
    permit.type='checkbox';permit.autocomplete='off';
    field.append(permit,document.createTextNode(' ยินยอมให้นำเฉพาะข้อความรีวิวที่ตัดข้อมูลส่วนตัวแล้วขึ้นเว็บไซต์'));
    const a=item('a','reviewLine80','เขียนรีวิวใน LINE');
    a.target='_blank';a.rel='noopener noreferrer';a.hidden=true;
    const update=()=>{
      a.hidden=!service.selected();
      if(a.hidden){a.removeAttribute('href');return}
      const text='รีวิวบริการ '+service.selected()+'\n'+(permit.checked?'อนุญาตให้เผยแพร่ข้อความรีวิวแบบไม่ระบุตัวตนบนเว็บไซต์':'ส่งความเห็นส่วนตัว ไม่อนุญาตให้เผยแพร่')+'\nความคิดเห็นของฉัน ';
      a.href='https://line.me/R/oaMessage/%40367xgtjh/?'+encodeURIComponent(text);
    };
    service.input.onchange=permit.onchange=update;
    d.append(item('summary','','เคยใช้บริการแล้ว ส่งความคิดเห็นได้ที่นี่'),service.field,field,
      item('small','','เขียนต่อและตรวจร่างใน LINE ก่อนกดส่ง กรุณาไม่ใส่ชื่อ เบอร์ วันเกิด หรือข้อมูลผู้อื่น หากไม่เลือกยินยอม ความเห็นจะเป็นส่วนตัว ไม่มีการโพสต์อัตโนมัติ'),a);
    box.append(d);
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
    const tag=item('label','via80'),allow=item('input','');
    allow.type='checkbox';allow.checked=true;allow.autocomplete='off';
    const notice=item('span','');
    tag.append(allow,notice);help.after(tag);
    function drafts(){
      const via=window.PLKMetrics?.path80?.();
      const channel=['home','phone','palm','duang','facebook','line','guide'].includes(via)?'PLK-'+via.toUpperCase():'';
      tag.hidden=!channel;
      notice.textContent=channel?'แนบที่มา '+channel+' ในข้อความที่เปิดให้ตรวจใน LINE (แก้ได้)':'';
      const focus=goal.selected(),limit=budget.selected();
      links.forEach(({anchor,original},i)=>{
        const suffix=(focus?'\nเป้าหมาย '+focus:'')+(i===1 && limit?'\nงบ '+limit:'');
        anchor.setAttribute('href',original+encodeURIComponent((channel&&allow.checked?'\nที่มา '+channel:'')+suffix));
      });
    }
    allow.onchange=goal.input.onchange=budget.input.onchange=drafts;
    box.addEventListener('plk-refresh-source',drafts);
    drafts();
    guidance(box,goal,budget,help);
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
    samples80(box);
    reviews60(box);
    invite80(box);
    try{window.PLKMatch80?.(box)}catch(_){}
    try{window.PLKStock80?.(box)}catch(_){}
    return box;
  };
})();
