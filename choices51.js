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
      'ผมวางเลขให้เฉพาะคุณตามดวง งาน และวัย เมื่อเจอเบอร์ที่สนใจ ส่งมาให้ผมเช็กได้ไม่จำกัด',
      'ปรึกษาผมได้จนกว่าจะได้เบอร์ภายใน 30 วัน ราคานี้ไม่รวมค่าเบอร์',
      line('plan','สนใจวางเลข 2999','คุยกับผมเรื่องวางเลขทาง LINE'));
    choice('source52','ให้ผมหาเบอร์','ผมจัดหาเบอร์ให้พร้อมใช้','5,999 บาทขึ้นไป',
      'บอกงบและเป้าหมายมาได้เลยครับ ผมร้อยเรียงเลขตามดวงและหาเบอร์ให้ คุณไม่ต้องไปหาเอง',
      'ราคาเบอร์อิงตลาด ฟรีค่าร้อยเรียงและค่าจัดส่งซิม',
      line('source','สนใจเบอร์ 5999','แจ้งงบให้ผมหาเบอร์ทาง LINE'));
    choice('report52','ดูรายงานเอง','วิเคราะห์เจาะลึกบนเว็บ','399 บาท',
      'ดูคู่เลขที่ควรมีในเบอร์และตำแหน่งที่ควรวาง พร้อมตัวอย่าง 5 เบอร์ แล้วคุณไปหาเบอร์เอง',
      'จ่ายครั้งเดียวสำหรับ 1 พื้นดวง ตรวจได้รวม 5 เบอร์ใน 30 วัน นับเบอร์แรกด้วย ไม่รวมค่าซิม',
      report,...(sample?[sample]:[]));
    box.append(item('p','goals51','อยากให้เบอร์ส่งเสริมเรื่องไหน แจ้งเป้าหมายเพิ่มเติมกับผมได้เลยครับ'));
    return box;
  };
})();
