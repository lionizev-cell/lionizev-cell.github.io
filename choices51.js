/* One set of visible choices for the quick and birth-chart web results.
   Callers supply their own report controls. LINE gets only a fixed service keyword. */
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
  window.PLKChoices51=function(report,sample){
    const box=item('div','plans51 noprint plk-hide');
    box.setAttribute('role','region');
    box.setAttribute('aria-labelledby','title51');
    const title=item('h3','title51','เปลี่ยนเบอร์ใหม่ได้ 3 แบบ');
    title.id='title51';
    box.append(title,item('p','intro51','ผมเลือกเลขที่ถูกกับดวง แล้วร้อยเรียงให้เข้ากับงานและเป้าหมายของคุณครับ'));
    function choice(n,name,price,description,terms,...links){
      const row=item('div','choice51');
      const head=item('div','head51');
      const badge=item('span','num51',String(n));
      badge.setAttribute('aria-hidden','true');
      const label=item('h4','name51',name);
      label.prepend(badge);
      head.append(label,item('span','price51',price));
      const actions=item('div','actions51');
      actions.append(...links);
      row.append(head,item('p','desc51',description),item('p','terms51',terms),actions);
      box.append(row);
    }
    report.classList.add('jump51');
    choice(1,'วิเคราะห์เจาะลึกบนเว็บ','399 บาท',
      'ดูคู่เลขที่ควรมีในเบอร์และตำแหน่งที่ควรวาง พร้อมตัวอย่าง 5 เบอร์ แล้วคุณไปหาเบอร์เอง',
      'จ่ายครั้งเดียวสำหรับ 1 พื้นดวง ตรวจได้รวม 5 เบอร์ใน 30 วัน นับเบอร์แรกด้วย ไม่รวมค่าซิม',
      report,...(sample?[sample]:[]));
    choice(2,'ผมร้อยเรียงเลขให้','2,999 บาท',
      'ผมวางเลขให้ตามดวง งาน และวัยของคุณ คุณหาเบอร์เอง ราคานี้ไม่รวมค่าเบอร์',
      'ปรึกษาผมได้จนกว่าจะได้เบอร์ภายใน 30 วัน เช็กเบอร์ได้ไม่จำกัดในช่วงนี้',
      line('plan','สนใจวางเลข 2999','คุยเรื่องร้อยเรียงเลขทาง LINE'));
    choice(3,'ผมจัดหาเบอร์พร้อมใช้','5,999 บาทขึ้นไป',
      'แจ้งงบมาได้เลยครับ ผมร้อยเรียงเลขตามดวงและจัดหาเบอร์ให้พร้อมใช้',
      'ฟรีค่าร้อยเรียงและค่าจัดส่งซิม',
      line('source','สนใจเบอร์ 5999','แจ้งงบหาเบอร์ทาง LINE'));
    box.append(item('p','goals51','อยากให้เบอร์ส่งเสริมเรื่องไหน แจ้งเป้าหมายเพิ่มเติมกับผมได้เลยครับ'));
    return box;
  };
})();
