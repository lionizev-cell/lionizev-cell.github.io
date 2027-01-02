/* Enhance only a fresh, free web reading. Keep the native disclosure, summary,
   grade, speech labels and score intact. The guide lives only in this view. */
;(function report50(){
  'use strict';
  if(typeof document==='undefined' || !document.getElementById ||
     typeof MutationObserver!=='function')return;
  const result=document.getElementById('result');
  if(!result || !document.getElementById('phone') || !document.getElementById('f') ||
     document.documentElement.matches('.plk-app,.kid'))return;

  function guide(first,menu){
    if(!menu || menu.classList.contains('r50-menu'))return;
    const topics=[];
    const choices=[...menu.querySelectorAll(':scope > div > button')];
    // Follow the report's order, even though the menu groups topics by grade.
    for(const item of first.querySelectorAll('ol.story > li[data-g]')){
      const detail=item.querySelector('details.sktopic');
      const summary=detail?.querySelector('summary');
      const title=summary?.querySelector('h3')?.textContent.trim();
      const choice=choices.find(b=>b.textContent.trim()===title);
      if(!choice || !title)continue;
      topics.push({choice,summary,title,detail,grade:item.dataset.g});
    }
    if(topics.length<2)return;
    menu.classList.add('r50-menu');
    topics.forEach(({choice,summary,detail,grade},i)=>{
      const icon=summary.querySelector('svg.ski');
      if(icon)choice.prepend(icon.cloneNode(true));
      choice.parentElement.dataset.r50Level=grade;
      if(!detail.id)detail.id='r50-topic-'+i;
      choice.setAttribute('aria-controls',detail.id);
    });

    // Only one footer, and only when the reader actually follows a shortcut.
    const bar=document.createElement('nav');
    bar.className='r50-steps noprint';
    bar.setAttribute('aria-label','อ่านผลทีละเรื่อง');
    const back=document.createElement('button');
    const next=document.createElement('button');
    next.type=back.type='button';
    back.textContent='กลับไปเลือกเรื่อง';
    back.setAttribute('aria-controls',menu.id);
    bar.append(back,next);
    let active=null;
    function clear(){
      bar.remove();
      active?.choice.removeAttribute('aria-current');
      active=null;
    }
    function follow(i){
      if(!deep?.hidden || !topics[i])return;
      const current=topics[i], after=topics[i+1];
      clear();
      active=current;
      active.choice.setAttribute('aria-current','location');
      next.hidden=!after;
      if(after){
        next.textContent='อ่านต่อเรื่อง'+after.title;
        next.setAttribute('aria-controls',after.detail.id);
      }
      current.detail.append(bar);
      // Reuse the native disclosure. Skip a second click on the shortcut
      // when moving forward. Re-align after moving the single footer.
      current.detail.open=true;
      current.summary.focus({preventScroll:true});
      current.summary.scrollIntoView({block:'start',behavior:'instant'});
    }
    back.addEventListener('click',()=>{
      const el=active?.choice;
      clear();
      if(!el)return;
      el.focus({preventScroll:true});
      el.scrollIntoView({block:'center',behavior:'instant'});
    });
    next.addEventListener('click',()=>{
      if(active)follow(topics.indexOf(active)+1);
    });
    topics.forEach((topic,i)=>{
      topic.choice.addEventListener('click',()=>follow(i));
      topic.detail.addEventListener('toggle',()=>{
        if(active===topic && !topic.detail.open)clear();
      });
    });
    const deep=result.querySelector('#deep');
    if(deep)new MutationObserver(()=>{
      if(!deep.hidden)clear();
    }).observe(deep,{attributes:true,attributeFilter:['hidden']});
    // Reuse the report's grades, order and topic reader. No extra prediction.
    const suggestion=['b','m','g'].map(code=>topics.find(t=>t.grade===code)).find(Boolean);
    if(suggestion){
      const tip=document.createElement('aside');
      tip.className='tip55 noprint';
      const caption=document.createElement('span');
      caption.textContent=suggestion.grade==='b'?'ลองเทียบข้อควรระวังกับสิ่งที่เจอช่วงนี้ก่อนตัดสินใจเปลี่ยนเบอร์':
        suggestion.grade==='m'?'ลองเทียบเรื่องที่ได้ระดับกลางกับเป้าหมายของคุณ':'ลองเลือกจุดเด่นที่ตรงกับเป้าหมายของคุณ';
      const jump=document.createElement('button');
      jump.type='button';jump.className='read55';
      jump.textContent='อ่านเรื่อง'+suggestion.title+' ›';
      jump.onclick=()=>follow(topics.indexOf(suggestion));
      tip.append(caption,jump);
      menu.querySelector('details')?.before(tip);
    }
  }

  function enhance(){
    const first=result.querySelector(':scope > section.skfirst');
    if(!first || document.documentElement.matches('.plk-app,.kid') ||
       document.body.matches('.pr,.r10Manual,.r10Hub,.r399Recovering') ||
       !result.querySelector('#deep[hidden]') || result.querySelector('.smphead,#r10Pass') ||
       !first.querySelector('.skpanel .skdial .score'))return;
    first.classList.add('r50');
    guide(first,first.querySelector('#egPlain'));
  }
  new MutationObserver(enhance).observe(result,{childList:true});
  // The optional voice/shortcut module may add its menu in a later microtask.
  document.addEventListener('plk-stage',e=>{
    if(e.detail==='analysis_complete')requestAnimationFrame(enhance);
  });
  enhance();
})();
