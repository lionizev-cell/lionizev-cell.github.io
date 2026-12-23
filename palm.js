(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const cv=el('photo'),ctx=cv.getContext('2d',{willReadFrequently:true});
  const names=['เส้นชีวิต','เส้นสมอง','เส้นหัวใจ'];
  const colors=['#ff934d','#69caff','#ff82ce'];
  const reading=[
    [
      ['ชอบจังหวะชีวิตที่วางแผนไว้ล่วงหน้า มีพื้นที่ส่วนตัวชัดเจน','ถ้างานเริ่มแน่น ลองกันเวลาช่วงที่มีสมาธิไว้ให้งานสำคัญก่อนรับนัดเพิ่ม'],
      ['ชอบออกไปเจอคนและได้ความคิดใหม่ ๆ จากการเปลี่ยนบรรยากาศ','ถ้าติดอยู่กับวิธีเดิม ลองคุยกับคนต่างสายงาน แล้วเลือกหนึ่งไอเดียมาทดลอง']
    ],[
      ['เวลาตัดสินใจมักเริ่มจากข้อมูลและเรียงลำดับสิ่งที่ต้องทำ','ถ้าลังเลระหว่างสองทาง ลองเทียบสิ่งที่ต้องลงแรงกับสิ่งที่จะได้จากแต่ละทาง'],
      ['มักมองเห็นภาพรวมก่อน แล้วค่อยเชื่อมโยงรายละเอียดเข้าด้วยกัน','ลองร่างไอเดียเป็นภาพหรือทำตัวอย่างเล็ก ๆ ให้เห็นจริงก่อนทุ่มเวลาทั้งหมด']
    ],[
      ['มักแสดงความใส่ใจด้วยการลงมือช่วยมากกว่าพูดถึงความรู้สึก','ลองบอกคนใกล้ตัวสั้น ๆ ว่าที่ช่วยเพราะเป็นห่วงเรื่องอะไร เขาจะได้เข้าใจความตั้งใจของคุณ'],
      ['มักแสดงความรู้สึกออกมาตรง ๆ และรับรู้บรรยากาศรอบตัวได้ไว','เวลาใครเล่าปัญหา ลองถามก่อนว่าอยากให้ช่วยคิดทางออกหรือแค่อยากให้รับฟัง']
    ]
  ];
  const errors={
    type:'เลือกรูป JPG, PNG หรือ WebP ขนาดไม่เกิน 16 MB หรือถ่ายรูปใหม่',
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
    timeout:'โหลดตัวอ่านนานเกินไป ลองเลือกภาพอีกครั้งเมื่ออินเทอร์เน็ตพร้อม'
  };
  let revision=0,pending=null,model=null,readingNow=null,original=null,visible=true;
  function status(text,busy=false){
    el('cancel').hidden=!busy;
    el('state').classList.toggle('busy',busy);
    el('state').textContent=text;
  }
  function clearImage(){
    if(pending){URL.revokeObjectURL(pending);pending=null}
    cv.width=cv.height=1;
    original=readingNow=null;visible=true;
    el('reading').replaceChildren();el('key').replaceChildren();
    el('work').hidden=el('retry').hidden=true;
    el('summary').textContent=el('resultTitle').textContent=el('retry').textContent='';
    el('cam').value=el('disk').value='';
  }
  function forget(){
    ++revision;
    clearImage();
    const old=model;model=null;
    if(old)old.then(m=>m.close()).catch(()=>{});
    status('');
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
  function reader(){
    if(!model){
      const fresh=createReader();model=fresh;
      fresh.catch(()=>{if(model===fresh)model=null});
    }
    return model;
  }
  function block(tag,value,parent){
    const item=document.createElement(tag);item.textContent=value;parent.append(item);return item;
  }
  function draw(){
    ctx.putImageData(original,0,0);
    const toggle=el('toggle');
    toggle.setAttribute('aria-pressed',String(visible));
    toggle.textContent=visible?'ซ่อนเส้นสี':'แสดงเส้นสี';
    if(!visible)return;
    ctx.lineCap=ctx.lineJoin='round';
    for(const line of readingNow.lines){
      ctx.beginPath();
      for(const run of line.runs){
        ctx.moveTo(...run[0]);
        for(let i=1;i<run.length;i++)ctx.lineTo(...run[i]);
      }
      const size=Math.max(2,Math.min(cv.width,cv.height)*.006,readingNow.width*.018);
      ctx.lineWidth=size*1.65;ctx.strokeStyle='rgba(31,13,5,.76)';ctx.stroke();
      ctx.lineWidth=size;ctx.strokeStyle=colors[line.id];ctx.stroke();
    }
  }
  function result(r){
    readingNow=r;draw();
    const count=r.lines.length;
    const text=count===3?'อ่านได้ครบ 3 เส้น':'อ่านได้ '+count+' จาก 3 เส้น';
    el('resultTitle').textContent=text;
    el('summary').textContent=r.lines.map(line=>{
      const i=line.id,arc=line.curve>=[.17,.076,.073][i];
      const [trait,tip]=reading[i][+arc];
      const badge=block('span',names[i],el('key'));
      badge.style.setProperty('--line',colors[i]);
      const card=block('article','',el('reading'));
      card.style.setProperty('--line',colors[i]);
      block('h3',names[i]+' · '+['วิถีชีวิต','วิธีคิด','ความสัมพันธ์'][i],card);
      const shape=i===0?(arc?'โค้งกว้างรอบโคนนิ้วโป้ง':'โค้งค่อนข้างน้อย'):(arc?'โค้งชัด':'ค่อนข้างตรง');
      block('p','แนวที่เห็น'+shape+' เห็นรอยพับ'+(line.ratio>=.78?'ต่อเนื่องเกือบตลอดช่วง':'ชัดเป็นบางช่วง'),card).className='fine';
      block('p',trait,card);block('p',tip,card).className='fine';
      return [ ['ชอบวางแผน','ชอบเปลี่ยนบรรยากาศ'],['คิดเป็นขั้นตอน','มองภาพรวม'],['รักด้วยการลงมือทำ','บอกความรู้สึกตรง ๆ'] ][i][+arc];
    }).join(' · ');
    if(count<3){
      const missing=names.filter((_,i)=>!r.lines.some(l=>l.id===i));
      el('retry').textContent=missing.join(' และ ')+' ยังเห็นไม่ชัด จึงข้ามคำอ่านส่วนนี้ ลองถ่ายใหม่ให้แสงตกทั่วฝ่ามือ';
      el('retry').hidden=false;
    }
    el('work').hidden=false;
    status(text+' ดูคำอ่านใต้ภาพได้เลย');
    el('work').focus({preventScroll:true});el('work').scrollIntoView({block:'start'});
  }
  async function analyze(file) {
    if(!file)return;
    const id=++revision; clearImage();
    el('upload').scrollIntoView({block:'nearest'});
    const fail=key=>{
      if(id!==revision)return;
      clearImage();status(errors[key]);el('state').scrollIntoView({block:'nearest'});
    };
    if(!file.size || file.size>16*1024*1024 || !(/^image\/(jpe?g|png|webp|hei[cf])$/i.test(file.type)||(!file.type&&/\.(jpe?g|png|webp|hei[cf])$/i.test(file.name))))return fail('type');
    let timer,step='file';
    try{
      status('กำลังเปิดรูปบนเครื่องนี้',true);
      const image=new Image();pending=URL.createObjectURL(file);
      await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=pending});
      if(id!==revision)return;
      URL.revokeObjectURL(pending);pending=null;
      const W=image.naturalWidth,H=image.naturalHeight,k=Math.min(1,1500/Math.max(W,H));
      if(Math.min(W,H)*k<252)return fail('near');
      if(W*H>62000000)return fail('size');
      cv.width=Math.round(W*k);cv.height=Math.round(H*k);
      ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(image,0,0,cv.width,cv.height);
      image.removeAttribute('src');
      step='engine';
      status('กำลังเตรียม AI บนเครื่องคุณ ครั้งแรกอาจใช้เวลาสักครู่',true);
      const det=await Promise.race([reader(),new Promise((_,reject)=>{timer=setTimeout(()=>reject('timeout'),60000)})]);
      clearTimeout(timer);if(id!==revision)return;
      status('กำลังหาฝ่ามือและรอยพับทั้ง 3 เส้น',true);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      if(id!==revision)return;
      const found=det.detect(cv);
      if(found.landmarks.length!==1)return fail(found.landmarks.length?'multi':'hand');
      original=ctx.getImageData(0,0,cv.width,cv.height);
      const r=window.palmCreases.find(original.data,cv.width,cv.height,found.landmarks[0],found.handedness?.[0]?.[0]);
      if(r.error)return fail(r.error);
      result(r);
    }catch(e){
      if(id!==revision)return;
      if(step==='engine'){const old=model;model=null;if(old)old.then(m=>m.close()).catch(()=>{})}
      fail(e==='timeout'?'timeout':step);
    }finally{clearTimeout(timer)}
  }
  el('take').onclick=el('retake').onclick=()=>el('cam').click();
  el('pick').onclick=()=>el('disk').click();
  for(const id of ['cam','disk'])el(id).onchange=e=>analyze(e.target.files[0]);
  el('toggle').onclick=()=>{if(original&&readingNow){visible=!visible;draw()}};
  el('cancel').onclick=el('clear').onclick=()=>{forget();status('ลบภาพและผลอ่านแล้ว');el('take').focus()};
  el('invite').onclick=()=>window.PLKShare.invite('palm');
  window.addEventListener('pagehide',forget);
})();
