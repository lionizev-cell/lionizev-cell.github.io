/* Only decorate the open phone checkout. Leave the original payment controls in place. */
;(function trust50(){
  'use strict';
  if(typeof document==='undefined'||typeof MutationObserver!=='function'||window!==window.top)return;
  const result=document.getElementById('result');
  if(!result||!document.getElementById('phone')||document.documentElement.classList.contains('plk-app'))return;

  const make=(tag,cls,text)=>{
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    return node;
  };
  function decorate(panel){
    const pay=panel.closest('section.pay[aria-labelledby="hpay"]:not(.paiddone)');
    if(!pay||!pay.querySelector('#paybuy')||!result.querySelector('#deep[hidden]')||
       result.querySelector('.smphead,#r10Pass,#r399Code:not([hidden])')||
       document.body.matches('.pr,.r10Manual,.r10Hub,.r399Recovering,.p20Upload'))return;
    const edit=panel.querySelector('#payedit');
    const box=panel.querySelector('.paybox');
    const upload=panel.querySelector('label.slipup[for="slipfile"]');
    const step=panel.querySelector('h3.skstep.sub');
    if(!edit||!box||!upload||!step||!box.querySelector('#payqr')||
       box.querySelector('#payamt')?.textContent.trim()!=='399'||
       !panel.querySelector('#plkCheck dl')||!panel.querySelector('.payget')||
       !panel.querySelector('a[href="#recover399"]')||!panel.querySelector('#slipgo'))return;

    const jump=make('button','t50-jump noprint','โอนแล้ว ไปแนบสลิปหรือกู้ผลเดิม');
    jump.type='button';
    step.tabIndex=-1;
    jump.addEventListener('click',()=>{
      // A shortcut is never an upload, a file-picker request, or a recovery request.
      step.focus({preventScroll:true});
      step.scrollIntoView({block:'start',behavior:'instant'});
    });
    edit.after(jump);

    const verify=make('p','t50-verify noprint','');
    verify.append(make('strong','','ตรวจชื่อผู้รับและยอดเงินในแอปธนาคาร'),
      'ถ้าไม่ตรงกับข้อมูลด้านล่าง อย่าเพิ่งโอน ให้ทักผมทาง LINE ก่อนครับ');
    box.before(verify);

    const privacy=make('details','t50-privacy noprint','');
    const info=make('p','','เมื่อกดยืนยัน เว็บจะส่งรูปสลิปไปตรวจยอด และใช้เบอร์กับข้อมูลเกิดเพื่อบันทึกสิทธิ์ เก็บสลิปกับรหัสเปิดผลไว้เป็นส่วนตัวครับ');
    const policy=make('a','flink','อ่านวิธีใช้ข้อมูลส่วนตัว');
    policy.href='/privacy.html';
    policy.target='_blank';
    policy.rel='noopener noreferrer';
    privacy.append(make('summary','','เว็บใช้ข้อมูลสลิปอย่างไร'),info,policy);
    upload.before(privacy);
    panel.classList.add('t50-checkout');
  }

  function update(){
    const panel=result.querySelector('#payopen:not([hidden]):not(.t50-checkout)');
    if(panel)decorate(panel);
  }
  // All existing entry points (including the sticky action) reveal the same panel.
  new MutationObserver(changes=>{
    if(changes.some(c=>c.target===result||c.target.id==='payopen'))update();
  }).observe(result,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  update();
})();
