/* Reading controls for the phone report. Never calculate, submit, or store a result here. */
;(function results40(){
  'use strict';
  if(typeof document==='undefined'||!document.getElementById || typeof MutationObserver!=='function') return;
  const root=document.getElementById('result');
  if(!root || !document.getElementById('phone') || !document.getElementById('f'))return;
  const element=(tag,label,cls)=>{
    const e=document.createElement(tag);
    if(label)e.textContent=label;
    if(cls)e.className=cls;
    return e;
  };
  function topics(first){
    const list=first.querySelector('ol.story');
    if(!list || first.querySelector('.r40-tools'))return;
    const sections=Array.from(list.querySelectorAll('details.sfold'));
    if(sections.length<2)return;
    const controls=element('div','','r40-tools noprint');
    const button=element('button');
    button.type='button';
    sections.forEach((d,i)=>{if(!d.id)d.id='r40-topic-'+i});
    button.setAttribute('aria-controls',sections.map(d=>d.id).join(' '));
    const sync=()=>{
      const count=sections.filter(d=>d.open).length;
      const all=count===sections.length;
      button.textContent=all?'ย่อทุกหัวข้อ':'อ่านทุกหัวข้อ';
      button.setAttribute('aria-expanded',String(all));
    };
    button.addEventListener('click',()=>{
      const open=sections.some(d=>!d.open);
      sections.forEach(d=>{d.open=open});
      sync();
    });
    sections.forEach(d=>d.addEventListener('toggle',sync));
    sync();
    const hint=first.querySelector('.sfnote');
    list.before(controls);
    if(hint)controls.append(hint);
    controls.append(button);
  }
  function compare(){
    const pay=root.querySelector('section.pay[aria-labelledby="hpay"]:not(.paiddone)');
    if(!pay || document.documentElement.classList.contains('plk-app') ||
       document.body.matches('.r10Manual,.r10Hub,.r399Recovering') ||
       !root.querySelector('#deep[hidden]') || root.querySelector('.smphead,#r10Pass') ||
       !pay.querySelector('#paybuy') || pay.querySelector('.r40-compare,.boffer'))return;
    const terms=pay.querySelector(':scope > .skterms');
    if(!terms || !/^399$/.test(pay.querySelector('#payamt')?.textContent.trim()) ||
       !/5\s*เบอร์.*30\s*วัน/.test(terms.textContent))return;
    const value=element('div','','r40-compare noprint plk-hide');
    const dl=element('dl');
    const row=(label,text)=>{
      const group=element('div');
      group.append(element('dt',label),element('dd',text));
      dl.append(group);
    };
    row('ผลฟรี','คะแนน จุดเด่น จุดที่ควรระวัง และคำอ่านคู่เลขหลัก');
    row('รายงาน 399 บาท','ดูคู่เลขที่เหมาะกับพื้นดวง ตำแหน่งที่ควรวาง และตัวอย่างการจัดเลข');
    value.append(dl,element('p','นับเบอร์แรกในสิทธิ์ 5 เบอร์ ตัวอย่างการจัดเลขเป็นแนวทาง ไม่รวมค่าซิม'));
    terms.after(value);
    // Keep the live, tailored items in view. Additional static benefits can be expanded.
    const example=pay.querySelector('.payteaser ul > #payex');
    if(!example)return;
    const extras=[];
    for(let next=example.nextElementSibling;next;next=next.nextElementSibling){
      if(next.tagName!=='LI'||next.querySelector('a,button,input'))return;
      extras.push(next);
    }
    if(!extras.length)return;
    const details=element('details','','r40-benefits libd');
    const list=element('ul','','plain');
    details.append(element('summary','รายละเอียดเพิ่มเติมในรายงาน'),list);
    example.parentElement.after(details);
    list.append(...extras);
  }
  function update(){
    const first=root.querySelector('.skfirst');
    if(!first || document.body.classList.contains('pr'))return;
    topics(first);
    compare();
  }
  new MutationObserver(update).observe(root,{childList:true});
  document.addEventListener('plk399-paid',()=>root.querySelector('.r40-compare')?.remove());
  update();
})();
