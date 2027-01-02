/* Public card for a fresh free result. Only grade counts and a validated score
   cross the boundary to the canvas. Never copy the page, inputs or current URL. */
;(function(){
  'use strict';
  if(window!==top || document.documentElement.matches('.plk-app,.kid'))return;
  const invite='https://www.palangtuaylek.com/';
  const root=document.getElementById('qko') || document.getElementById('result');
  if(!root)return;
  const quick=root.id==='qko';
  const labels=quick?['ดี','กลาง','ควรระวัง']:['ดี','พอใช้','ต้องระวัง'];
  const heading=quick?'ผลเช็กเบอร์เบื้องต้น':'ผลเช็กเบอร์กับพื้นดวง';
  const total=quick?15:5;

  function active(panel){
    return panel?.isConnected && root.contains(panel) && !panel.closest('[hidden]') &&
      !document.documentElement.matches('.plk-app,.kid') &&
      !document.body.matches('.pr,.r10Hub,.r10Manual,.r399Recovering') &&
      (quick?panel.matches('.q50-offer .plans51'):
        panel.matches('.plans51.o50-bridge') && root.querySelector('#deep[hidden]') &&
        !root.querySelector('.smphead,.smptag,#r10Pass,#r399Code:not([hidden]),section.pay.paiddone'));
  }

  function snapshot(){
    if(!quick && [...root.querySelectorAll('.skfirst ol.story .sktopic summary h3')]
      .some(h=>h.textContent.trim()==='ครอบครัวและคนใกล้ชิด'))return;
    const counts=quick ? ['good','fair','warn'].map(k=>{
      const n=root.querySelector('.q50-picker .summary button.'+k+' b')?.textContent.trim();
      return /^\d{1,2}$/.test(n)?Number(n):NaN;
    }) : ['g','m','b'].map(k=>root.querySelectorAll('.skfirst ol.story > li[data-g="'+k+'"]').length);
    if(counts.reduce((a,b)=>a+b,0)!==total)return;
    const source=root.querySelector(quick?'.q50-deck .rough-num strong':'.skfirst .skdial .score');
    const text=source?.firstChild?.nodeValue?.trim() || '';
    const score=/^(?:\d{1,3}|1,?000)$/.test(text)?Number(text.replace(',','')):null;
    return {counts,score};
  }

  function artwork({counts,score}){
    const cv=document.createElement('canvas');
    cv.width=1080;cv.height=1350;
    const c=cv.getContext('2d');
    const gold='#ffda98',cream='#fff7e9',colors=['#92e5cb',gold,'#ffafa3'];
    const font='"Thai Body","IBM Plex Sans Thai","Noto Sans Thai",sans-serif';
    const tau=Math.PI*2;
    function line(str,x,y,size,color=cream,weight=700,max=930){
      c.font=weight+' '+size+'px '+font;c.textAlign='center';c.fillStyle=color;
      c.fillText(str,x,y,max);
    }
    function star(x,y,r){
      c.fillStyle=gold;c.beginPath();c.moveTo(x,y-r);
      for(let i=1;i<=4;i++)c.quadraticCurveTo(x,y,x+r*Math.sin(i*tau/4),y-r*Math.cos(i*tau/4));
      c.fill();
    }
    function arc(r,start,end,paint,width){
      c.strokeStyle=paint;c.lineWidth=width;c.beginPath();c.arc(540,522,r,start,end);c.stroke();
    }
    const sky=c.createRadialGradient(540,490,40,540,490,880);
    sky.addColorStop(0,'#3e2a20');sky.addColorStop(.55,'#1e1817');sky.addColorStop(1,'#0c0b10');
    c.fillStyle=sky;c.fillRect(0,0,1080,1350);
    c.strokeStyle='#8d683e';c.lineWidth=2;c.strokeRect(34,34,1012,1282);
    for(const x of [34,1046])for(const y of [34,1316])star(x,y,18);
    for(const x of [128,952]){
      star(x,514,38);star(x-32,423,12);star(x+25,641,17);
    }
    line('ความลับพลังตัวเลข',540,123,45,gold);
    line(heading,540,212,63);
    arc(275,0,tau,'#a17a4b',2);arc(228,0,tau,'#876442',2);
    // One segment per position or topic, never the order of the phone digits.
    let index=0;
    counts.forEach((count,k)=>{
      for(let n=0;n<count;n++,index++){
        const start=index*tau/total-tau/4;
        arc(252,start+.025,start+tau/total-.025,colors[k],19);
      }
    });
    line(score===null?'อ่านครบ':quick?'คะแนนโดยประมาณ':'คะแนนเบอร์ของฉัน',540,428,36,gold);
    line(String(score??total),540,597,166,cream,700,406);
    line(score===null?(quick?'ตำแหน่ง':'ด้าน'):'/ 1,000',540,683,45,gold);
    line(quick?'คู่เลข 15 ตำแหน่ง':'ภาพรวม 5 ด้าน',540,884,48);
    counts.forEach((n,k)=>{
      const x=238+k*302;
      line(String(n),x,996,86,colors[k]);
      line(labels[k],x,1057,42,colors[k],700,288);
    });
    c.fillStyle='#845e37';c.fillRect(96,1111,888,2);star(540,1112,18);
    line('ลองเช็กเบอร์ของคุณฟรี',540,1181,45);
    line('www.palangtuaylek.com',540,1236,42,gold);
    line(quick?'อ่านตามความเชื่อ โดยยังไม่ใช้ข้อมูลเกิด':'อ่านตามความเชื่อ ใช้ประกอบการพิจารณา',540,1286,31,'#e8d9c6',400);
    return cv;
  }

  function preview(data,opener){
    const modal=document.createElement('dialog');
    modal.id='share63';modal.setAttribute('aria-labelledby','share63-title');
    modal.innerHTML=`<div class="top63"><strong id="share63-title">ตรวจรูปก่อนแชร์</strong><button type="button" autofocus>ปิด</button></div>
      <p>รูปนี้ซ่อนเบอร์ทั้งหมด ไม่มีชื่อหรือข้อมูลเกิด</p>
      <img alt="" hidden>
      <div class="actions63">
        <button type="button" hidden>แชร์รูป</button>
        <a download="palangtuaylek.png" hidden>บันทึกรูป PNG</a>
      </div>
      <button type="button" class="copy63">คัดลอกลิงก์ชวนเพื่อนเช็กเบอร์</button>
      <input readonly hidden aria-label="ลิงก์หน้าเช็กเบอร์ฟรี">
      <p role="status">เลือก Facebook หรือ LINE ในเมนูแชร์ หรือแตะรูปค้างไว้เพื่อบันทึกแล้วส่งเอง</p>`;
    const el=q=>modal.querySelector(q);
    const msg=el('[role=status]'),send=el('.actions63 button'),save=el('a'),image=el('img');
    const close=()=>{
      modal.remove();
      if(opener.isConnected)opener.focus({preventScroll:true});
    };
    modal.addEventListener('close',close,{once:true});
    el('.top63 button').onclick=()=>modal.open && modal.close?modal.close():close();
    el('.copy63').onclick=async()=>{
      try{
        await navigator.clipboard.writeText(invite);
        msg.textContent='คัดลอกลิงก์หน้าแรกแล้ว ลิงก์นี้ไม่มีข้อมูลผลวิเคราะห์';
      }catch(_){
        const field=el('input');
        field.value=invite;field.hidden=false;field.focus();field.select();
        msg.textContent='แตะค้างที่ลิงก์เพื่อคัดลอก';
      }
    };
    document.body.append(modal);
    if(typeof modal.showModal==='function')modal.showModal();
    else {modal.setAttribute('open','');el('.top63 button').focus()}
    try{
      const canvas=artwork(data);
      const alt=[heading,data.score===null?'':data.score+' จาก 1,000',...labels.map((s,i)=>s+' '+data.counts[i])];
      image.alt=alt.filter(Boolean).join(' · ');
      save.href=image.src=canvas.toDataURL('image/png');
      image.hidden=save.hidden=false;
      if(!navigator.canShare||!navigator.share||!window.File||!canvas.toBlob)return;
      canvas.toBlob(blob=>{
        if(!blob||!modal.isConnected)return;
        try{
          const file=new File([blob],'palangtuaylek.png',{type:'image/png'});
          const payload={files:[file],title:'ความลับพลังตัวเลข'};
          if(!navigator.canShare(payload))return;
          send.hidden=false;
          send.onclick=async()=>{
            try{await navigator.share(payload)}
            catch(e){if(e.name!=='AbortError')msg.textContent='แชร์จากเครื่องนี้ไม่ได้ บันทึกรูปแล้วส่งเองได้เลย'}
          };
        }catch(_){/* The PNG and public invitation work without native sharing. */}
      },'image/png');
    }catch(_){msg.textContent='สร้างรูปไม่ได้ในเบราว์เซอร์นี้ คัดลอกลิงก์ชวนเพื่อนได้ครับ'}
  }

  function attach(panel){
    if(!active(panel)||panel.previousElementSibling?.matches('.share63-open')||!snapshot())return;
    const btn=document.createElement('button');
    btn.type='button';btn.className='share63-open noprint';
    btn.setAttribute('aria-haspopup','dialog');
    btn.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-5 5 5-5 5 5M4 13v6q0 2 2 2h12q2 0 2-2v-6"/></svg> ดูรูปก่อนแชร์ · ซ่อนเบอร์ทุกหลัก';
    btn.onclick=()=>{
      const data=active(panel) && snapshot();
      if(data)preview(data,btn);
    };
    panel.before(btn);
  }
  window.addEventListener('plk-plans-ready',event=>attach(event.detail));
  root.querySelectorAll('.plans51').forEach(attach);
  document.addEventListener('plk399-paid',()=>{
    root.querySelector('.share63-open')?.remove();
    document.getElementById('share63')?.remove();
  });
})();
