/* Invite links and score cards. Keep the card model independent of form text. */
(function () {
  'use strict';
  const brand = 'ความลับพลังตัวเลข';
  const paths = new Map(Object.entries({
    phone:'palangtuaylek.html', love:'compat.html#love', team:'compat.html#team',
    business:'compat.html#business', name:'compat.html#name', day:'daily.html', palm:'palm.html'
  }));
  function link(kind) {
    if (!paths.has(kind)) kind = 'phone';
    const url = new URL(paths.get(kind), 'https://www.palangtuaylek.com/');
    url.search = '?utm_source=visitor&utm_medium=share&utm_campaign=invite&utm_content=' + kind;
    return url.href;
  }
  function signal(name) {
    document.dispatchEvent(new CustomEvent('plk-stage', {detail:name}));
  }
  async function copy(url, host) {
    try {
      await navigator.clipboard.writeText(url);
      signal('invite_copy');
      return 'คัดลอกลิงก์แล้ว วางในแชตหรือโพสต์ได้เลย';
    } catch (_) {
      if (host) {
        const field = host.querySelector('input');
        field.value = url;
        field.hidden = false;
        field.focus();
        field.select();
      } else {
        window.prompt('แตะค้างเพื่อคัดลอกลิงก์',url);
      }
      return 'แตะค้างที่ลิงก์แล้วเลือกคัดลอก';
    }
  }
  async function invite(kind) {
    const url = link(kind);
    if (navigator.share) {
      try {
        await navigator.share({title:brand, url});
        signal('invite_share');
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const msg = await copy(url);
    if (msg.startsWith('คัดลอก')) {
      const status = document.createElement('div');
      status.setAttribute('role','status');
      status.textContent = msg;
      status.style.cssText = 'position:fixed;left:5%;right:5%;bottom:10%;z-index:9999;padding:12px 18px;text-align:center;background:#ffcc91;color:#241207;border-radius:12px';
      document.body.append(status);
      setTimeout(()=>status.remove(),3500);
    }
  }
  // Only known category labels, grade comparisons and an integer score may enter the card.
  const areas = new Map(Object.entries({
    money:'การเงิน', work:'การงาน', love:'ความรักและคู่ครอง', self:'นิสัยและตัวตน', luck:'โชคและอุปสรรค'
  }));
  function summary(r) {
    const score = r.s1000;
    if (!Number.isInteger(score) || score < 0 || score > 1000) return;
    const label=key=>{
      if (r.stg==='child' || r.stg==='student') {
        if (key==='love') return r.stg==='child'?'ครอบครัวและคนใกล้ชิด':'เพื่อนสนิทและความรัก';
        if (key==='work') return 'การเรียน';
        if (key==='money') return 'การใช้เงิน';
      }
      return areas.get(key);
    };
    const rows = (Array.isArray(r.rows) ? r.rows : [])
      .filter(x => x && areas.has(x.key) && Number.isFinite(x.pct))
      .map(x => ({name:label(x.key), value:x.pct, good:x.g==='g', caution:x.g==='b'}))
      .sort((a,b)=>b.value-a.value);
    const hi=rows[0], lo=rows[rows.length-1];
    const lines=[];
    if (hi && lo && hi.value === lo.value && rows.length>1) {
      lines.push(['ผลรายด้าน','คะแนนแต่ละด้านเท่ากัน']);
    } else {
      if (hi) lines.push([hi.good ? 'จุดเด่น' : 'ด้านที่ได้คะแนนสูงสุด', hi.name]);
      if (lo && lo !== hi) lines.push([lo.caution ? 'จุดที่ควรระวัง' : lo.value<70 || !lo.good ? 'ด้านที่ควรดูเพิ่ม' : 'ด้านอื่นที่ได้คะแนนดี', lo.name]);
    }
    return {score, lines};
  }
  function card(data) {
    const canvas=document.createElement('canvas');
    canvas.width=1080;
    canvas.height=1350;
    const c=canvas.getContext('2d');
    const sans='"IBM Plex Sans Thai", "Noto Sans Thai", sans-serif';
    const serif='"Noto Serif Thai", serif';
    const gold='#ffc584', cream='#fff3df', taupe='#dfbfa0';
    function text(str,y,size,color=cream,font=sans,weight=600,w=930) {
      c.font=weight+' '+size+'px '+font;
      c.fillStyle=color;
      c.textAlign='center';
      c.fillText(str,540,y,w);
    }
    function ring(radius,from,to,color,width) {
      c.beginPath(); c.arc(540,466,radius,from,to); c.lineWidth=width; c.strokeStyle=color; c.stroke();
    }
    const full=2*Math.PI;
    function star(x,y,r,paint) {
      c.save(); c.translate(x,y); c.beginPath();
      c.moveTo(0,-r);
      c.quadraticCurveTo(2,-2,r,0); c.quadraticCurveTo(2,2,0,r);
      c.quadraticCurveTo(-2,2,-r,0); c.quadraticCurveTo(-2,-2,0,-r);
      c.closePath();
      c.fillStyle=paint;c.fill();c.restore();
    }
    const bg=c.createRadialGradient(540,360,12,540,500,880);
    bg.addColorStop(0,'#52280f');bg.addColorStop(.4,'#291709');bg.addColorStop(1,'#100d0b');
    c.fillStyle=bg;c.fillRect(0,0,1080,1350);
    c.strokeStyle='#83522c';c.lineWidth=2;c.strokeRect(33,33,1014,1284);
    for (const x of [33,1047]) for (const y of [33,1317]) star(x,y,16,gold);
    for (const x of [128,952]) {
      star(x,416,41,gold);star(x-49,479,13,'#e98e47');star(x+36,375,10,cream);
      star(x+13,616,13,gold);star(x-11,274,14,'#e7984f');
    }
    text(brand,115,47,gold,serif,700);
    for (const r of [273,298]) ring(r,0,full,'#744321',2);
    c.save(); c.translate(540,466);
    for(let i=0;i<72;i++){
      c.rotate(full/72);c.fillStyle=i%6?'#895836':gold;
      c.fillRect(-1.5,276,3,i%6?7:19);
    }
    c.restore();
    const start=-Math.PI/2;
    ring(253,0,full,'#5f381f',14);
    c.lineCap='round'; ring(253,start,start+full*data.score/1000,'#fa9b49',14);
    text('คะแนนเบอร์ของฉัน',348,37,taupe);
    text(String(data.score),522,183,cream,'"IBM Plex Mono", monospace',500,455);
    text('/ 1,000',604,46,gold,'"IBM Plex Mono", monospace',500);
    star(540,665,22,gold);
    const n=data.lines.length;
    data.lines.forEach(([label,area],i)=>{
      const y=(n===1?903:827)+i*155;
      text(label,y,34,gold);
      text(area,y+72,56,cream,serif,700);
    });
    c.fillStyle='#97582c';c.fillRect(114,1117,852,2);
    star(540,1118,17,gold);
    text('แล้วเบอร์ของคุณได้กี่คะแนน',1202,46,cream);
    text('www.palangtuaylek.com',1270,41,gold,'"IBM Plex Mono", monospace',500);
    return canvas;
  }
  function preview(data,opener) {
    const old=document.getElementById('plkShareDialog');
    if (old) old.remove();
    const modal=document.createElement('dialog');
    modal.id='plkShareDialog';
    modal.setAttribute('aria-labelledby','plkShareHeading');
    modal.innerHTML=`<style>
      #plkShareDialog{box-sizing:border-box;width:min(95vw,430px);max-height:94vh;max-height:94dvh;overflow:auto;overscroll-behavior:contain;margin:auto;padding:15px;border:1px solid #764526;border-radius:18px;background:#16120f;color:#fcf2e5;font:inherit}
      #plkShareDialog::backdrop{background:rgba(0,0,0,.84)}
      #plkShareDialog header{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:10px}
      #plkShareDialog img{display:block;margin:auto;max-width:100%;width:auto;height:auto;max-height:50vh;max-height:50dvh;border-radius:8px;user-select:auto;-webkit-touch-callout:default}
      #plkShareDialog .plk-actions{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
      #plkShareDialog .plk-actions>*{flex:1 1 120px}
      #plkShareDialog :is(a,button){box-sizing:border-box;display:block;font:inherit;font-weight:600;font-size:16px;cursor:pointer;min-height:44px;line-height:1.45;padding:10px;border:1px solid #8b5129;background:#26180f;color:#ffd4a3;border-radius:10px;text-decoration:none;text-align:center}
      #plkShareDialog button[hidden]{display:none}
      #plkShareDialog .plk-send{background:#ffb671;color:#231205}
      #plkShareDialog .plk-copy{width:100%}
      #plkShareDialog [role=status]{margin:10px 0 0;line-height:1.55;color:#ddc9ba;font-size:14px}
      #plkShareDialog[open]{display:block}
    </style><header><strong id="plkShareHeading">การ์ดคะแนนของฉัน</strong><button type="button" aria-label="ปิดการ์ด" autofocus>ปิด</button></header>
    <img alt=""><div class="plk-actions"><button class="plk-send" type="button" hidden>แชร์รูป</button><a download="palangtuaylek.png">บันทึกรูป PNG</a></div>
    <button class="plk-copy" type="button">คัดลอกลิงก์ชวนเพื่อน</button>
    <p role="status">บันทึกรูปหรือแตะค้างที่ภาพแล้วส่งใน LINE หรือ Facebook ได้เลย ลิงก์จะพาเพื่อนไปตรวจเบอร์ของตัวเอง</p>
    <input type="text" readonly hidden aria-label="ลิงก์ชวนเพื่อน">`;
    const el=sel=>modal.querySelector(sel);
    const cv=card(data), src=cv.toDataURL('image/png');
    const msg=el('[role=status]'), send=el('.plk-send');
    el('img').src=src;
    el('img').alt=['คะแนนเบอร์ '+data.score+' จาก 1,000',...data.lines.map(x=>x.join(' '))].join(' • ');
    el('a').href=src;
    el('a').onclick=()=>signal('card_save');
    el('.plk-copy').onclick=async()=>{msg.textContent=await copy(link('phone'),modal)};
    document.body.append(modal);
    function close() {
      if (modal.open && modal.close) modal.close();
      modal.remove();
      if (opener.isConnected) opener.focus({preventScroll:true});
    }
    el('header button').onclick=close;
    modal.addEventListener('cancel',e=>{e.preventDefault();close()});
    modal.addEventListener('click',e=>{
      if (e.target!==modal) return;
      const b=modal.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
    });
    if (typeof modal.showModal==='function') modal.showModal();
    else {
      modal.style.cssText='position:fixed;inset:0;z-index:10000';
      modal.setAttribute('open','');
      el('header button').focus();
    }
    signal('card_preview');
    if (!navigator.canShare||!navigator.share||!window.File||!cv.toBlob) return;
    cv.toBlob(blob=>{
      try {
        if (!blob||!modal.isConnected) return;
        const file=new File([blob],'palangtuaylek.png',{type:'image/png'});
        const payload={files:[file],title:brand};
        if (!navigator.canShare(payload)) return;
        send.hidden=false;
        send.onclick=async()=>{
          try { await navigator.share(payload);signal('card_share') }
          catch(e) {if(e.name!=='AbortError') msg.textContent='แชร์รูปไม่ได้ในเบราว์เซอร์นี้ กดบันทึกรูปแล้วส่งเองได้เลย';}
        };
      } catch (_) { /* Keep the PNG, long-press and invite options available. */ }
    },'image/png');
  }
  function mount(data) {
    const anchor=document.querySelector('#result #h1r')?.parentElement?.querySelector('.verdict');
    if (!anchor || !data) return;
    document.getElementById('plkShareBox')?.remove();
    const box=document.createElement('div');
    box.id='plkShareBox';
    box.className='noprint';
    box.style.cssText='margin:12px 0 14px;display:grid;gap:6px';
    box.innerHTML=`<button type="button" id="sharebtn" class="ghost" style="width:100%;min-height:46px;font:inherit;font-weight:600;display:flex;align-items:center;gap:9px;justify-content:center;color:#ffc388;border:1px solid #985a2a;border-radius:11px;background:#281a0f;cursor:pointer"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M12 15V3m-5 5 5-5 5 5M4 13v6q0 2 2 2h12q2 0 2-2v-6"/></svg>ดูการ์ดคะแนนก่อนแชร์</button><span class="note" style="margin:0;text-align:center;color:#c0af9e">การ์ดไม่แสดงเบอร์ ชื่อ หรือวันเกิด</span>`;
    anchor.after(box);
    const button=box.querySelector('button');
    button.onclick=()=>{
      try { preview(data,button); }
      catch (_) {
        box.querySelector('span').textContent='เครื่องนี้สร้างรูปไม่ได้ กดอีกครั้งเพื่อแชร์ลิงก์เช็กเบอร์แทน';
        button.textContent='ชวนเพื่อนเช็กเบอร์';
        button.onclick=()=>invite('phone');
      }
    };
  }
  function phone(result,legacyResult) {
    try {mount(summary(legacyResult||result));} catch (_) { /* Never interrupt the analysis. */ }
  }
  window.PLKShare=Object.freeze({phone,invite});
})();

// Shared report page entry. Keep the calculator and payment document unchanged.
(() => {
  if(!window.PLKPAY || !document.getElementById('f') || window!==top ||
     location.hash==='#clubview'||new URLSearchParams(location.search).get('engine')==='1') return;
  // Keep transfer details inert while checkout is loading, including direct stock links.
  if(typeof window.buyWire==='function'){
    const wire=window.buyWire;
    const pause=box=>{
      if(!box||box.querySelector('template.s20Waiting')||!box.querySelector('[data-buygo]'))return;
      const store=document.createElement('template');store.className='s20Waiting';
      while(box.firstChild)store.content.append(box.firstChild);
      const msg=document.createElement('p');msg.role='status';msg.className='para';
      msg.textContent='รอตรวจสอบเบอร์ก่อนโอน หากหน้านี้ค้างให้เปิดใหม่หรือติดต่อร้าน';
      const a=document.createElement('a');a.href='https://lin.ee/TJ05Mnd';a.textContent='ให้ร้านช่วยตรวจสอบทาง LINE';a.rel='noreferrer noopener';a.target='_blank';
      box.append(msg,a,store);
    };
    window.buyWire=function(box){
      if(box?.querySelector('.s20Fields'))return wire(box);
      if(box?.querySelector('[data-buygo]'))return pause(box);
      return wire(box);
    };
    document.querySelectorAll('.buybox').forEach(pause);
  }
  const load=(name,css)=>{
    const file=document.createElement(css?'link':'script'), url='/easy-'+name+(css?'.css':'.js')+(name==='form'?'?v=61a':'?v=20c');
    if(css){file.rel='stylesheet';file.href=url}else{file.async=false;file.src=url}
    return new Promise(done=>{file.onload=()=>done(true);file.onerror=()=>done(false);document.head.append(file)});
  };
  const mods=['form','paid','read','inbox','service'];
  const css=Promise.all(mods.map(x=>load(x,true)));
  const start=async()=>{
    const ok=await css;
    await Promise.all(mods.map((name,i)=>ok[i]&&load(name,false)));
    await load('connect',false);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
