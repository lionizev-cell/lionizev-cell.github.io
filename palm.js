(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const cv=el('photo'),ctx=cv.getContext('2d');
  const source=document.createElement('canvas');
  source.width=source.height=1;
  const src=source.getContext('2d',{willReadFrequently:true});
  const names=['เส้นชีวิต','เส้นสมอง','เส้นหัวใจ'];
  const colors=['#ffa45d','#77d2ff','#ff92c6'];
  const topics={overview:'ภาพรวม',work:'การงาน',love:'ความรัก',balance:'สมดุลชีวิต'};
  const errors={
    type:'เลือกรูป JPG, PNG หรือ WebP หรือถ่ายรูปใหม่ด้วยกล้อง',
    large:'ไฟล์ใหญ่เกิน 16 MB ลองลดขนาดภาพหรือเปลี่ยนโหมดกล้อง',
    small:'รูปเล็กเกินไป ลองเลือกไฟล์ภาพต้นฉบับหรือถ่ายใหม่',
    empty:'ไฟล์ภาพนี้ไม่มีข้อมูล ลองเลือกรูปใหม่',
    size:'ความละเอียดของรูปสูงเกินไป ลองเลือกภาพขนาดเล็กลงหรือถ่ายด้วยโหมดปกติ',
    file:'เครื่องนี้เปิดรูปไม่ได้ ลองบันทึกเป็น JPG หรือถ่ายรูปใหม่',
    hand:'ยังไม่เห็นฝ่ามือชัด ลองหงายมือ กางนิ้วเล็กน้อย ให้เห็นข้อมือและนิ้วครบทั้งห้า',
    multi:'พบมากกว่าหนึ่งมือ ลองถ่ายให้เห็นฝ่ามือเพียงข้างเดียว',
    near:'ฝ่ามือในรูปเล็กเกินไป ลองถ่ายใกล้ขึ้นให้เห็นรอยพับและข้อมือชัด ๆ',
    angle:'ลองวางมือราบแล้วถือกล้องให้ขนานกับฝ่ามือ',
    crop:'ลองถอยกล้องออกเล็กน้อย ให้ข้อมือและโคนนิ้วอยู่ในกรอบทั้งหมด',
    back:'ลองหงายฝ่ามือเข้าหากล้อง ให้เห็นรอยพับใต้โคนนิ้วชัด ๆ',
    open:'ลองเหยียดนิ้วทั้งห้าแล้วกางนิ้วโป้งออกเล็กน้อย',
    light:'แสงบนฝ่ามือมืดหรือสว่างเกินไป ลองใช้แสงข้างหน้าต่างโดยไม่เปิดแฟลช',
    faint:'เห็นฝ่ามือแล้ว แต่รอยพับยังไม่ชัด ลองแตะโฟกัสที่กลางฝ่ามือตอนถ่าย และปิดฟิลเตอร์ปรับผิว',
    engine:'เปิดตัวอ่านภาพไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่ หรือเปิดหน้านี้ใน Chrome หรือ Safari รุ่นล่าสุด',
    timeout:'เปิดรูปหรือตัวอ่านนานเกินไป ลองเลือกภาพอีกครั้งเมื่ออินเทอร์เน็ตพร้อม'
  };

  let revision=0,abort=null,first=null,scan=null,sample=false;
  let selected=-1,visible=true,zoom=false,focus='overview';
  function status(message,busy=false){
    el('cancel').hidden=!busy;
    el('state').classList.toggle('busy',busy);
    el('state').textContent=message;
    el('upload').setAttribute('aria-busy',String(busy));
    el('demo').hidden=busy||!!first||!!scan;
  }
  function block(tag,text,host){
    const node=document.createElement(tag);
    node.textContent=text;
    host.append(node);
    return node;
  }
  function go(node){
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'start'});
  }
  function phoneCheck(show){
    const panel=el('palmPhone80');
    panel.replaceChildren();
    panel.hidden=!show;
    el('palmOther80').hidden=show;
    if(!show)return;
    // The topic affects the visible words only. Never send images, readings or topics.
    const [hint,button]={
      overview:['ดูอีกมุมจากความหมายของคู่เลขในเบอร์ที่ใช้อยู่','เช็กเบอร์เดิมฟรี'],
      work:['อยากดูคู่เลขกับงานที่ทำ ให้เลือก “เพิ่มอาชีพ” ก่อนเช็กเบอร์','เช็กเบอร์กับอาชีพฟรี'],
      love:['อ่านเรื่องความรักแล้ว ลองดูความหมายของคู่เลขในเบอร์ที่ใช้คุยกัน','ดูคู่เลขในเบอร์ฟรี'],
      balance:['ลองเทียบสิ่งที่อ่านกับคำอธิบายคู่เลขในเบอร์ที่ใช้ทุกวัน','ดูความหมายเบอร์เดิมฟรี']
    }[focus];
    const copy=block('div',hint,panel);
    copy.id='palmNext80';
    block('small','เปิดแท็บใหม่โดยไม่ส่งรูปหรือผลลายมือ',copy);
    const link=block('a',button,panel);
    link.href='/?from=palm#qkn';
    link.rel='noopener noreferrer';
    link.target='_blank';
    link.setAttribute('aria-describedby',copy.id);
  }
  function wipe(keepFirst=false){
    ++revision;
    abort?.();abort=null;
    if(!keepFirst)first=null;
    cv.width=cv.height=source.width=source.height=1;
    scan=null;sample=false;visible=true;zoom=false;selected=-1;
    phoneCheck(false);
    if(!first)focus='overview';
    el('cam').value=el('disk').value='';
    for(const id of ['reading','key','resultTitle','summary','topic','headline','intro','basis','detailTitle','practiceTitle','exercise','quality','retry','compareResult'])el(id).replaceChildren();
    el('work').hidden=el('retry').hidden=el('compareResult').hidden=el('demoNotice').hidden=true;
    el('compareHint').hidden=!first;
    el('photo').classList.remove('enlarged');
    el('lineHint').textContent='';
    el('zoom').setAttribute('aria-pressed','false');
    el('toggle').setAttribute('aria-pressed','true');
    el('zoom').textContent='ขยายแนวเส้น';
    el('toggle').textContent='ซ่อนเส้นสี';
    for(const b of el('focus').children)b.setAttribute('aria-pressed',String(b.dataset.focus===focus));
    status('');
  }
  function reset(){
    const wasDemo=sample;wipe();
    status(wasDemo?'ปิดตัวอย่างแล้ว เลือกรูปของคุณได้เลย':'ลบภาพและผลอ่านจากหน้านี้แล้ว');
    go(el('take'));
  }
  async function createReader(){
    const root=new URL('palm-model/',document.baseURI).href;
    const {FilesetResolver,HandLandmarker}=await import('./palm-model/vision_bundle.mjs');
    const files=await FilesetResolver.forVisionTasks(root+'wasm');
    return HandLandmarker.createFromOptions(files,{
      baseOptions:{modelAssetPath:root+'hand_landmarker.task',delegate:'CPU'},
      runningMode:'IMAGE',numHands:2,minHandDetectionConfidence:.45,minHandPresenceConfidence:.5
    });
  }

  // Only a crop of the original canvas is painted. Repeated zoom/toggle operations
  // never feed coloured annotations back into the crease detector.
  function draw(){
    if(!scan)return;
    const parts=scan.lines.filter(line=>selected<0||selected===line.id);
    let x=0,y=0,w=source.width,h=source.height;
    if(zoom){
      const points=parts.flatMap(line=>line.runs.flat());
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const dx=Math.min(...xs),dy=Math.min(...ys);
      const pad=Math.max(12,scan.width*.12);
      x=Math.max(0,Math.floor(dx-pad));y=Math.max(0,Math.floor(dy-pad));
      w=Math.min(w,Math.ceil(Math.max(...xs)+pad))-x;
      h=Math.min(h,Math.ceil(Math.max(...ys)+pad))-y;
    }
    cv.width=w;cv.height=h;
    cv.classList.toggle('enlarged',zoom);
    ctx.drawImage(source,x,y,w,h,0,0,w,h);
    ctx.translate(-x,-y);
    ctx.lineCap=ctx.lineJoin='round';
    if(visible)for(const line of parts){
      ctx.beginPath();
      for(const run of line.runs){
        ctx.moveTo(...run[0]);
        for(const p of run.slice(1))ctx.lineTo(...p);
      }
      const size=Math.max(1.6,Math.min(w,h)*.006,scan.width*(zoom ? .012 : .018));
      ctx.lineWidth=size*1.68;ctx.strokeStyle='rgba(31,13,5,.80)';ctx.stroke();
      ctx.lineWidth=size;ctx.strokeStyle=colors[line.id];ctx.stroke();
    }
    el('toggle').setAttribute('aria-pressed',String(visible));
    el('toggle').textContent=visible?'ซ่อนเส้นสี':'แสดงเส้นสี';
    el('zoom').setAttribute('aria-pressed',String(zoom));
    el('zoom').textContent=zoom?'ดูเต็มภาพ':'ขยายแนวเส้น';
    for(const b of el('key').children)b.setAttribute('aria-pressed',String(visible&&+b.dataset.line===selected));
    for(const a of el('reading').children)a.classList.toggle('spot',visible&&+a.dataset.line===selected);
    el('lineHint').textContent=!visible?'กำลังดูภาพที่ไม่มีเส้นสี':selected<0?'แตะชื่อเส้นเพื่อดูทีละเส้น แตะซ้ำเพื่อดูทั้งหมด':'กำลังเน้น'+names[selected]+' · แตะซ้ำเพื่อดูทั้งหมด';
    cv.setAttribute('aria-label',(sample?'ภาพตัวอย่าง':'ภาพฝ่ามือ')+(zoom?'แบบขยาย':'')+(visible?' แสดง'+parts.map(r=>names[r.id]).join(' และ '):' ไม่แสดงแนวเส้น'));
  }
  function showReading(){
    const r=window.PalmReading.read(scan.lines,focus);
    const usable=r.cards.filter(c=>c.usable);
    const enough=usable.length>0;
    phoneCheck(enough&&!sample);
    el('topic').textContent=enough?(sample?'ตัวอย่าง · ':'')+'ฟันธง'+(focus==='overview'?'ภาพรวม':'เรื่อง'+topics[focus])+' ตามความเชื่อ':'ตรวจความชัดของภาพ';
    el('headline').textContent=r.headline;
    el('intro').textContent=r.intro;
    el('basis').textContent=enough?(first?'เฉพาะภาพที่สอง · ':'')+'อ่านจาก'+usable.map(c=>names[c.id]).join(' · '):'';
    el('detailTitle').textContent=enough?'เจาะทีละเส้น · '+topics[focus]:'รอยพับที่ตรวจพบ';
    el('practiceTitle').textContent=enough?'ลองนำไปใช้':'วิธีถ่ายให้ชัดขึ้น';
    for(const id of ['focusLabel','focus','backFocus','jumpReading','basis'])el(id).hidden=!enough;
    el('exercise').textContent=r.exercise;
    for(const b of el('focus').children)b.setAttribute('aria-pressed',String(b.dataset.focus===focus));
    el('reading').replaceChildren();
    for(const c of r.cards){
      const article=block('article','',el('reading'));
      article.dataset.line=String(c.id);
      article.classList.toggle('spot',visible&&selected===c.id);
      article.style.setProperty('--trace',colors[c.id]);
      block('h3',c.title,article);
      block('p',c.observation,article).className='observation';
      if(!c.usable){
        block('p','ข้ามเส้นนี้ในการทำนาย ลองถ่ายใหม่ให้เห็นรอยพับชัดขึ้น',article).className='fine';
        continue;
      }
      block('p',c.meaning,article);
      for(const [name,value] of [['จุดที่มักพลาด',c.caution],['คำแนะนำ',c.action]]){
        const row=block('p','',article);
        block('b',name,row);row.append(document.createTextNode(' '+value));
      }
    }
  }
  function compare(){
    const box=el('compareResult');
    box.replaceChildren();box.hidden=!first;
    if(!first)return;
    block('h3','เทียบแนวเส้นทั้งสองภาพ',box).id='comparison';
    let same=0,different=0;
    for(let i=0;i<3;i++){
      const a=first.find(l=>l.id===i),b=scan.lines.find(l=>l.id===i);
      if(!a&&!b)continue;
      const shape=l=>l?(l.shape||window.PalmReading.shape(l)):'เห็นไม่ชัด';
      const row=block('div','',box);row.className='pair';
      const usable=a&&b&&a.usable&&window.PalmReading.usable(b);
      const similar=shape(a)===shape(b);
      if(usable){if(similar)same++;else different++}
      block('b',names[i]+' · '+(usable?(similar?'แนวใกล้กัน':'แนวต่างกัน'):'ยังเทียบได้ไม่ชัด'),row);
      block('span','ภาพแรก · '+shape(a),row);
      block('span','ภาพที่สอง · '+shape(b),row);
    }
    block('p',same+different?'พบแนวใกล้กัน '+same+' เส้น และแนวต่างกัน '+different+' เส้น นับเฉพาะคู่ที่เห็นชัดพอทั้งสองภาพ':'ยังไม่มีเส้นที่ชัดพอให้เทียบทั้งสองภาพ ลองถ่ายอีกครั้งในมุมเดิม',box);
    block('p','แสงและมุมถ่ายอาจทำให้แนวเส้นดูต่างกัน คำทำนายรอบนี้ใช้เฉพาะภาพที่สอง',box).className='fine';
  }
  function result(r){
    if(!r.lines?.length)throw Error('faint');
    scan=r;
    const count=r.lines.length;
    const used=r.lines.filter(window.PalmReading.usable).length;
    const text=used===3?'อ่านได้ครบ 3 เส้น':used?'อ่านได้ '+used+' จาก 3 เส้น':'รอยพับยังไม่ชัดพอ';
    el('resultTitle').textContent=sample?'ตัวอย่างการอ่าน 3 เส้น':(first?'ภาพที่สอง · ':'')+text;
    el('summary').textContent=sample?'เลือกหัวข้อเพื่อดูว่าลายมือเดียวกันอ่านได้อย่างไรบ้าง':used===3?'เลือกอ่านได้ทั้ง 4 เรื่องจากภาพเดียว':'พบแนวรอยพับ '+count+' เส้น ใช้ทำนายเฉพาะเส้นที่เห็นชัด';
    el('demoNotice').hidden=!sample;
    el('compareStart').hidden=sample||!!first;
    el('compareNote').hidden=sample||!!first;
    el('compareHint').hidden=true;
    el('retake').textContent=sample?'ถ่ายรูปของฉัน':'ถ่ายใหม่';
    el('another').textContent=sample?'เลือกรูปของฉัน':'เปลี่ยนรูป';
    el('clear').textContent=sample?'ปิดตัวอย่าง':'ลบรูปและผล';
    el('print').hidden=el('printInfo').hidden=sample;
    for(const {id} of r.lines){
      const b=block('button',names[id],el('key'));
      b.type='button';b.dataset.line=String(id);
      b.style.setProperty('--trace',colors[id]);
      b.onclick=()=>{selected=visible&&selected===id?-1:id;visible=true;draw()};
    }
    const notes=[];
    if(r.quality?.lighting==='uneven')notes.push('แสงบนมือไม่สม่ำเสมอ ลองใช้แสงกระจาย');
    if(r.quality?.texture==='grainy')notes.push('ภาพมีเกรน ลองเพิ่มแสงโดยไม่เปิดแฟลช');
    if(used<count)notes.push('ข้ามเส้นที่จางหรือเห็นสั้นเกินไปในการทำนาย');
    el('quality').textContent=sample?'เส้นในภาพนี้วาดไว้เพื่อสาธิตเท่านั้น':notes.join(' · ')||'ตรวจแนวสีกับรอยพับจริงได้ด้วยปุ่มซ่อนเส้นสี';
    if(count<3){
      const missing=names.filter((_,i)=>!r.lines.some(l=>l.id===i));
      el('retry').textContent=missing.join(' และ ')+' ยังเห็นไม่ชัด จึงข้ามคำอ่านส่วนนี้ ลองถ่ายใหม่ให้แสงตกทั่วฝ่ามือ';
      el('retry').hidden=false;
    }
    showReading();draw();compare();
    el('work').hidden=false;
    status(sample?'เปิดภาพตัวอย่างแล้ว':text);
    go(el('work'));
  }
  // Stop waiting immediately on cancel. Close a late model as well as a completed one.
  async function analyze(file){
    if(!file)return;
    wipe(true);
    const id=revision;
    const fail=key=>{
      if(id!==revision)return;
      wipe(true);status(errors[key]||errors.file);
      el('state').scrollIntoView({block:'nearest'});
    };
    if(!file.size)return fail('empty');
    if(file.size>16*1024*1024)return fail('large');
    if(!(/^image\/(jpe?g|png|webp|hei[cf])$/i.test(file.type)||(!file.type&&/\.(jpe?g|png|webp|hei[cf])$/i.test(file.name))))return fail('type');
    let url,clock,model,disposed=false,stage='file';
    const img=new Image();
    function release(){
      img.onload=img.onerror=null;
      img.removeAttribute('src');
      if(url){URL.revokeObjectURL(url);url=null}
    }
    function dispose(){
      disposed=true;clearTimeout(clock);release();
      if(model){try{model.close()}catch(_){}model=null}
    }
    const cancelled=new Promise((_,reject)=>{
      abort=()=>{dispose();reject('cancel')};
      clock=setTimeout(()=>reject('timeout'),60000);
    });
    try{
      status('กำลังเปิดรูปบนเครื่องนี้',true);
      el('state').scrollIntoView({block:'nearest'});
      url=URL.createObjectURL(file);
      file=null;
      const opened=new Promise((resolve,reject)=>{
        img.onload=resolve;img.onerror=()=>reject('file');img.src=url;
      });
      await Promise.race([opened,cancelled]);
      if(id!==revision)return;
      const W=img.naturalWidth,H=img.naturalHeight,k=Math.min(1,1500/Math.max(W,H));
      if(!W||!H||Math.min(W,H)*k<252)return fail('small');
      if(W*H>62000000)return fail('size');
      source.width=Math.round(W*k);source.height=Math.round(H*k);
      src.fillStyle='#fff';src.fillRect(0,0,source.width,source.height);
      src.drawImage(img,0,0,source.width,source.height);
      release();
      stage='engine';
      status('กำลังเตรียมตัวตรวจจับมือ ครั้งแรกอาจใช้เวลาสักครู่',true);
      const ready=createReader().then(m=>{
        if(disposed||id!==revision){m.close();return}
        model=m;
      });
      await Promise.race([ready,cancelled]);
      if(id!==revision)return;
      status('กำลังหาตำแหน่งฝ่ามือ',true);
      const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      await Promise.race([paint(),cancelled]);
      if(id!==revision)return;
      const found=model.detect(source);
      if(found.landmarks.length!==1)return fail(found.landmarks.length?'multi':'hand');
      status('กำลังตรวจรอยพับทั้ง 3 เส้น',true);
      await Promise.race([paint(),cancelled]);
      if(id!==revision)return;
      const frame=src.getImageData(0,0,source.width,source.height);
      const r=window.palmCreases.find(frame.data,source.width,source.height,found.landmarks[0],found.handedness?.[0]?.[0]);
      if(r.error)return fail(r.error);
      result(r);
    }catch(e){
      if(id===revision)fail(e==='timeout'?'timeout':stage);
    }finally{
      dispose();
      if(id===revision)abort=null;
    }
  }
  el('take').onclick=el('retake').onclick=()=>el('cam').click();
  el('pick').onclick=el('another').onclick=()=>el('disk').click();
  for(const id of ['cam','disk'])el(id).onchange=e=>analyze(e.target.files[0]);
  el('demo').onclick=()=>{
    if(first)return;
    wipe();sample=true;
    try{result(window.PalmIllustration(source))}
    catch(_){wipe();status('เปิดภาพตัวอย่างไม่ได้ ลองโหลดหน้านี้อีกครั้ง')}
  };
  el('toggle').onclick=()=>{if(scan){visible=!visible;draw()}};
  el('zoom').onclick=()=>{if(scan){zoom=!zoom;draw()}};
  el('jumpReading').onclick=()=>go(el('detailTitle'));
  el('backFocus').onclick=()=>go(el('focusLabel'));
  for(const b of el('focus').children)b.onclick=()=>{
    if(scan){focus=b.dataset.focus;showReading()}
  };
  el('compareStart').onclick=()=>{
    if(!scan||sample||first)return;
    // No image, landmarks, trace coordinates or raw measurements retained.
    first=scan.lines.map(l=>({id:l.id,shape:window.PalmReading.shape(l),usable:window.PalmReading.usable(l)}));
    wipe(true);go(el('take'));
  };
  el('cancel').onclick=()=>{
    wipe(true);
    status(first?'ยกเลิกภาพที่สองแล้ว เลือกรูปใหม่หรือล้างทั้งหมดได้':'ยกเลิกและลบรูปแล้ว');
    el('take').focus();
  };
  el('clear').onclick=el('clearAll').onclick=el('done').onclick=reset;
  el('print').onclick=()=>{
    if(!scan||sample)return;
    try{window.print()}catch(_){el('printInfo').textContent='เครื่องนี้เปิดหน้าพิมพ์ไม่ได้ ลองเปิดใน Chrome หรือ Safari แล้วเลือกพิมพ์จากเมนู'}
  };
  el('invite').onclick=()=>window.PLKShare.invite('palm');
  window.addEventListener('pagehide',()=>wipe());
  window.addEventListener('pageshow',e=>{if(e.persisted)wipe()});
})();
