/* Link a completed free chart to the quick check. No chart values leave the page. */
(function(){
  'use strict';
  if(window!==window.top || !location.pathname.endsWith('/duang.html'))return;
  function start(){
    const result=document.getElementById('result');
    if(!result||document.documentElement.matches('.plk-app,.kid'))return;
    function sync(){
      const existing=result.querySelector('#duangPhone80');
      const topics=result.querySelector('#s-topics');
      const eligible=topics && result.querySelector('#s-sum') &&
        result.querySelector('#paywall') && !result.querySelector('.paid-head,#p-sum');
      if(!eligible){existing?.remove();return}
      if(existing)return;
      const panel=document.createElement('aside');
      panel.id='duangPhone80';
      panel.className='handoff';
      const prompt=document.createElement('strong');
      prompt.textContent='อ่านดวงแล้ว อยากดูคู่เลขในเบอร์เดิมด้วยไหม';
      const help=document.createElement('p');
      help.className='note';
      help.id='duangNext80';
      help.textContent='ถ้าอยากเทียบกับงาน ให้เลือก “เพิ่มอาชีพ” ก่อนเช็กเบอร์ เปิดในแท็บใหม่โดยไม่ส่งวันเกิดหรือผลดวงไปด้วย';
      const link=document.createElement('a');
      link.className='btn';
      link.href='/?from=duang#qkn';
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.setAttribute('aria-describedby',help.id);
      link.textContent='เช็กเบอร์เบื้องต้นฟรี';
      panel.append(prompt,help,link);
      // Follow the free topics, before the next block. Keep all paid controls in place.
      let next=topics.nextElementSibling;
      while(next && !next.matches('h2,section.paywall'))next=next.nextElementSibling;
      if(next)next.before(panel);
      else topics.after(panel);
    }
    new MutationObserver(sync).observe(result,{childList:true});
    sync();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
