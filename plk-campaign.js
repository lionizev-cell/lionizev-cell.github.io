/* First-party campaign attribution. No customer data is sent to the counter. */
(function installCampaign() {
    "use strict";
    // The page must still work when storage, analytics or the campaign file is unavailable.
    const key = 'plk_post', ttl = 7 * 24 * 60 * 60 * 1000;
    const valid = value => typeof value === 'string' && /^[a-z0-9]{3,12}$/.test(value);
    const q = new URLSearchParams(location.search);
    const codes = q.getAll('post'), now = Date.now();
    const incoming = codes.length === 1 && valid(codes[0]) ? codes[0] : '';
    const endpoint = 'https://young-mud-5850.lionizev.workers.dev/t';
    function excluded() {
      if (!/(^|\.)palangtuaylek\.com$/.test(location.hostname) ||
          q.get('notrack') === '1' || navigator.globalPrivacyControl === true ||
          /^(#owner|#admin)/.test(location.hash)) return true;
      try {
        return localStorage.getItem('plk_notrack') === '1' ||
          (localStorage.getItem('plk_ownoff') !== '1' &&
           Object.keys(JSON.parse(localStorage.getItem('plk_rc') || '{}')).some(k => k.startsWith('o|')));
      } catch (_) { return true; }
    }
    if (excluded()) return;
    let memory = '';
    if (incoming) {
      memory = incoming + '|' + now;
      try { localStorage.setItem(key, memory); } catch (_) {}
    }
    function current() {
      if (excluded()) return '';
      let stored = '';
      try { stored = localStorage.getItem(key) || ''; } catch (_) {}
      const raw = memory && (!stored || Number(stored.split('|')[1]) < now) ? memory : stored;
      const parts = raw.split('|'), age = Date.now() - Number(parts[1]);
      if (parts.length === 2 && valid(parts[0]) && /^\d{13}$/.test(parts[1]) && age >= 0 && age < ttl) return parts[0];
      if (stored === raw && raw) try { localStorage.removeItem(key); } catch (_) {}
      return '';
    }
    function hit(step) {
      if (step === 'pay') { try { window.PLKMetrics?.verified?.(); } catch (_) {} }
      const code = current();
      if (code && ['open','check','line','pay'].includes(step)) {
        try { navigator.sendBeacon(endpoint, code + '|' + step); } catch (_) {}
      }
    }
    function suffix(code) {
      return code ? ' (' + (/^oa[0-9]{6,10}$/.test(code) ? '' : 'โพสต์ ') + code + ')' : '';
    }
    window.plkPost = {
      get code() { return current(); },
      get suffix() { return suffix(current()); },
      get note() { const tag = suffix(current()); return tag ? '\n' + tag.trim() : ''; },
      meta(site) {
        const post = current();
        if (!post) return {};
        // The existing verified-slip ledger keeps 20 characters in its site column.
        // Preserve plain site values for unknown or unsupported payment routes.
        if (!['num','duang','ebook'].includes(site)) return {post};
        const label = site + '|' + post;
        return label.length <= 20 ? {post,site:label} : {post};
      },
      hit
    };
    if (incoming && window.top === window) hit('open');
    document.addEventListener('plk-stage', e => { if (e.detail === 'analysis_complete') hit('check'); });
    const base = 'https://line.me/R/oaMessage/%40367xgtjh/?';
    const original = new WeakMap();
    document.addEventListener('click', function(e) {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      const h = a.getAttribute('href');
      const last = original.get(a);
      const href = last && h === last.tagged ? last.href : h;
      // Do not tag unrelated accounts, share links or the manual "paste in LINE" button.
      const generic = /^https:\/\/lin\.ee\/TJ05Mnd\/?$/.test(href);
      const msg = /^https:\/\/line\.me\/R\/oaMessage\/(?:%40|@)367xgtjh\/\?(.+)$/.exec(href);
      if (!generic && !msg) return;
      const code = current();
      if (!code) {
        if (href !== h) a.setAttribute('href',href);
        return;
      }
      hit('line');
      // Stock prompts already contain their own editable text and tracking code.
      if (a.hasAttribute('data-stkint')) return;
      const label = (a.textContent || '').trim();
      if (generic && /แอดไลน์อย่างเดียว/.test(label)) return;
      let text = /ตั้งชื่อ/.test(label) ? 'สอบถามตั้งชื่อ'
        : location.pathname === '/wallpaper.html' ? 'สอบถามวอลเปเปอร์'
        : location.pathname === '/ebook.html' ? 'สอบถามอีบุ๊ก'
        : location.pathname === '/duang.html' ? 'สอบถามดูดวง'
        : 'สอบถามเรื่องเบอร์';
      if (msg) {
        try { text = decodeURIComponent(msg[1]); } catch (_) { return; }
        if (/\((?:โพสต์ [a-z0-9]{3,12}|oa[0-9]{6,10})\)/.test(text) ||
            /(^|\n)โพสต์ [a-z0-9]{3,12}(?:$|\n)/.test(text)) return;
      }
      const tagged = base + encodeURIComponent(text + suffix(code));
      original.set(a,{href,tagged});
      a.setAttribute('href',tagged);
    },true);
  })();


/* Optional, offline-first service controls on the two pages which share this entry point.
   No access to account data, receipt codes or uploads. The original forms keep their validation. */
(function serviceControls30(){
 'use strict';
 const book=location.pathname.endsWith('/ebook.html'),duang=location.pathname.endsWith('/duang.html');
 if(window!==top)return;
 // The older shared chart counter also counted pairs. Keep its full historical series,
 // but read only the separated counter in the current chart row. Never rewrite prior records.
 if(location.pathname.endsWith('/palangtuaylek.html')){
    if(typeof CNT_KEYS!=='undefined'&&typeof saleLabels30!=='undefined'&&saleLabels30['pay-pair']){
      const old=CNT_KEYS.find(x=>x[0]==='pay-horo');
      if(old&&typeof cntGet==='function'){
         const readCounter=cntGet;
         cntGet=function(name,tries){return readCounter(name.replace(/^pay-horo(?=-|$)/,'pay-chart30'),tries)};
      }
    }
    return;
 }
 if(!book&&!duang)return;
 const $=id=>document.getElementById(id);
 const make=(tag,text,klass)=>{const e=document.createElement(tag);if(klass)e.className=klass;if(text)e.textContent=text;return e};
 const link=(url,label)=>{const a=make('a',label,'flink');a.href=url;a.rel='noreferrer noopener';return a};
 // Legacy inbound parameters were already parsed by the original page before this deferred script.
 const old=new URLSearchParams(location.search);
 const clean=()=>{try{history.replaceState(history.state,'',location.pathname+location.hash)}catch(_){}};
 if(duang&&['d','u','pdf','n'].some(k=>old.has(k)))clean();
 if(book&&(old.has('ep')||old.has('ec'))){
   // The original ebook reader awaits PLKPAY.ready and then reads legacy links synchronously.
   Promise.resolve(window.PLKPAY?.ready).then(clean,clean);
 }
 const app=/FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\/|KAKAOTALK|MicroMessenger|TikTok|musical_ly|Bytedance|; wv\)/i.test(navigator.userAgent);
 const pdfPage=book?'ebook.html#resume':'duang.html';
 const cleanLink=()=>new URL(pdfPage,location.href).href;
 document.addEventListener('click',e=>{
   const button=e.target.closest?.(book?'#ebpdf':'#pdfbtn');
   if(!button||(!app&&typeof window.print==='function'))return;
   e.preventDefault();e.stopImmediatePropagation();
   if($('save30')){$('save30').hidden=!$('save30').hidden;return}
   const box=make('div',null,'card');box.id='save30';
   box.append(make('p','เปิดหน้าบริการใน Chrome หรือ Safari แล้วเลือกบันทึก PDF อีกครั้ง เก็บรหัสไว้กับตัวและใช้ข้อมูลเดิม ไม่ต้องโอนซ้ำ'));
   const copy=make('button','คัดลอกทางเข้าเท่านั้น','ghost'),note=make('p','ลิงก์ไม่แนบข้อมูลส่วนตัวหรือรหัส','note');
   copy.type='button';note.setAttribute('role','status');
   copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(cleanLink());note.textContent='คัดลอกแล้ว วางในเบราว์เซอร์ได้เลย'}
      catch(_){note.textContent='คัดลอกทางเข้านี้ไปเปิดเอง '+cleanLink()}
   };
   box.append(copy,note,link('my-purchases.html#'+(book?'ebook':'duang'),'เปิดผลไม่ได้ ขอความช่วยเหลือ'));
   button.after(box);
 },true);
 if(book){
   const parent=$('ebpaywrap');
   if(!parent||!$('ebbuy'))return;
   const button=link('#resume','ซื้อแล้ว เปิดอ่าน');
   button.id='ebResume';$('ebbuy').after(button);
   const recover=link('my-purchases.html#ebook','ลืมรหัสหรือเปลี่ยนเครื่อง');
   $('ebbuy').parentElement.append(recover);
   const resume=()=>{
     const returning=location.hash==='#resume';
     const area=$('ebpay');
     if(!area){
       if(returning&&$('eblocked')&&!$('eblocked').hidden)$('eblocked').scrollIntoView({block:'start'});
       return;
     }
     if(!$('ebcode')||!$('ebph'))return;
     const info=$('ebcode').closest('details');
     if(!$('ebNew30')){
       const sale=make('div');sale.id='ebNew30';
       const title=make('div');title.id='ebBack30';title.style.scrollMarginTop='82px';
       title.append(make('h2','เปิดอีบุ๊กที่ซื้อแล้ว'),make('p','ใช้เบอร์ที่ซื้อกับรหัสอีบุ๊ก 6 หลัก ยังไม่ต้องโอนซ้ำ'),link('my-purchases.html#ebook','ลืมรหัสอีบุ๊ก'));
       sale.append(...area.querySelectorAll(':scope>h2,:scope>ul,:scope>.paybox'));
       area.prepend(sale,title);
     }
     $('ebBack30').hidden=!returning;$('ebNew30').hidden=returning;
     if(returning){
       $('ebph').parentElement.after(info);info.open=true;
       $('ebBack30').scrollIntoView({block:'start'});$('ebph').focus({preventScroll:true});
     }
   };
   const observer=new MutationObserver(resume);
   observer.observe(parent,{childList:true});
   window.addEventListener('hashchange',resume);
   button.addEventListener('click',()=>{if(location.hash==='#resume')resume()});
   resume();
   return;
 }
 if(!$('f')||!$('pf'))return;
 function hPaidEvent30(key){
   if(/^pair:/.test(key))return 'pay-pair';
   if(/\|y2570$/.test(key))return 'pay-y2570';
   if(/\|job$/.test(key))return 'pay-job';
   return 'pay-horo';
 }
 // Full and pair previously shared a counter. Do not add either old counter to confirmed totals.
 // Observe successful UI events only. Never send form content, amounts or receipt identifiers.
 const counted=new WeakSet();
 function countChart30(pair){
   const message=$(pair?'slipst2':'slipst');
   if(!message||counted.has(message)||!message.textContent.startsWith('ตรวจสลิปผ่านแล้ว ขอบคุณครับ'))return;
   counted.add(message);
   if(!/(^|\.)palangtuaylek\.com$/.test(location.hostname)||window.PLKPAY?.owner?.()||navigator.globalPrivacyControl)return;
   const now=new Date(),day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
   const k=pair?hPaidEvent30('pair:'):'pay-chart30';
   for(const kind of [k,k+'-'+day])fetch('https://abacus.jasoncameron.dev/hit/palangtuaylek-lionizev/'+kind,{credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
 }
 for(const pair of [true,false])new MutationObserver(()=>countChart30(pair)).observe($(pair?'pres2':'result'),{childList:true,subtree:true});
 // Guard a form while performing its original check; the same fields are restored when it ends.
 function watch30(formId,areaId,warningId,reset){
   var form=document.getElementById(formId),area=document.getElementById(areaId),last=null;
   function fingerprint(){return JSON.stringify(Array.from(form.elements,function(el){return el.type==='checkbox'?el.checked:el.value}))}
   function refresh(e){
     if(last===null||last===fingerprint())return;
     last=null;reset();area.replaceChildren();
     if(areaId==='result')area.style.display='none';
     document.getElementById(warningId).textContent='ข้อมูลเปลี่ยนแล้ว กรุณาคำนวณอีกครั้งก่อนชำระ หากเคยซื้อแล้ว ให้ใช้ข้อมูลเดิม';
     if(e&&area.contains(e.currentTarget)){e.preventDefault();e.stopImmediatePropagation()}
   }
   ['input','change','submit'].forEach(function(ev){form.addEventListener(ev,refresh,true)});
   ['click','keydown','change'].forEach(function(ev){area.addEventListener(ev,refresh,true)});
   window.addEventListener('pageshow',refresh);
   return function(){last=fingerprint()};
 }
 const rememberChart30=watch30('f','result','err',()=>{}),rememberPair30=watch30('pf','pres2','perr',()=>{});
 function later30(d){return d>new Date(Date.now()+25200000).toISOString().slice(0,10)}
 // End UI state helpers
 for(const pair of [false,true]){
   const form=$(pair?'pf':'f'),area=$(pair?'pres2':'result'),err=$(pair?'perr':'err');
   const fields=pair?[$('pdate1'),$('pdate2')]:[$('date')];
   const remember=pair?rememberPair30:rememberChart30;
   let other=null;
   form.addEventListener('submit',e=>{
     if(fields.some(el=>later30(el.value))){
       e.preventDefault();e.stopImmediatePropagation();
       err.textContent='กรุณาเลือกวันเกิดที่ไม่เกินวันนี้';return;
     }
     if(!pair&&!$('pdate1').value)other=['pname1','pdate1','ptime1','pprov1'].map(id=>[id,$(id).value]);
   },true);
   form.addEventListener('submit',()=>{
     if(other){for(const [id,value] of other)$(id).value=value;other=null}
     if(area.childElementCount)remember();
   });
   area.addEventListener('click',e=>{
     if(!e.target.closest?.('button[id^=slipgo],button[id^=ugo]'))return;
     const bt=e.target.closest('button');
     queueMicrotask(()=>{
       if(!bt.disabled||!bt.isConnected||form.inert)return;
       form.inert=true;
       const wait=()=>{if(!bt.disabled||!bt.isConnected){form.inert=false;observer.disconnect()}};
       const observer=new MutationObserver(wait);observer.observe(area,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
       setTimeout(()=>{observer.disconnect();form.inert=false},35000);
     });
   });
 }
 // Chart → phone only on an explicit action. Do not use a URL containing a phone number.
 document.addEventListener('click',e=>{
   if(!e.target.closest?.('#pbtn'))return;
   e.preventDefault();e.stopImmediatePropagation();
   const ph=$('pnum').value.replace(/[๐-๙]/g,c=>String(c.charCodeAt(0)-3664)).replace(/\D/g,'').replace(/^66(\d{9})$/,'0$1');
   if(!/^0\d{9}$/.test(ph)){$('pres').textContent='ใส่เบอร์ 10 หลัก ขึ้นต้นด้วย 0';return}
   const fields={ph,d:$('date').value,t:$('time').value,p:$('prov').selectedOptions[0]?.textContent.trim()||''};
   try{sessionStorage.setItem('plk_to_palangtuaylek.html',JSON.stringify({fields,until:Date.now()+90000}));location.assign('palangtuaylek.html?from=chart')}
   catch(_){location.assign('palangtuaylek.html')}
 },true);
 if(old.get('from')==='chart'){
   clean();
   try{
     const key='plk_to_duang.html',data=JSON.parse(sessionStorage.getItem(key)||'null');sessionStorage.removeItem(key);
     if(data&&Number.isFinite(data.until)&&data.until>Date.now()&&data.until<=Date.now()+90000){
       const {d,t,p}=data.fields;
       $('date').value=d||'';$('time').value=t||'';
       const opt=[...$('prov').options].find(o=>o.textContent.trim()===p);
       if(opt)$('prov').value=opt.value;
       if(t&&opt)$('f').requestSubmit();else $('time').focus();
     }
   }catch(_){}
 }
})();

/* Non-blocking, same-origin display controls for pages shared with the reader app.
   Boot independently of analytics, consent and referral processing. */
;(function installDisplay40(){
 if(typeof document==='undefined'||!document.head||typeof location==='undefined'||window.top!==window||
    !/^\/(?:palangtuaylek|duang)\.html$/.test(location.pathname)||document.getElementById('ui40'))return;
 const q=new URLSearchParams(location.search);
 if(q.has('engine')||q.get('app')==='1'||document.documentElement.classList.contains('plk-app')||location.hash==='#clubview')return;
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='/paths40.css?v=40a';document.head.append(css);
 const js=document.createElement('script');js.id='ui40';js.src='/paths40.js?v=40a';document.head.append(js);
})();

/* Optional display enhancements. No campaign, login or measurement dependency.
   Only load the assets belonging to the page, never the embedded scoring engine. */
;(function display50(){
 if(typeof document==='undefined'||!document.head||window.top!==window||
    !['/','/index.html','/palangtuaylek.html'].includes(location.pathname) ||
    document.documentElement.classList.contains('plk-app') || document.getElementById('ui50'))return;
 const q=new URLSearchParams(location.search);
 if(q.has('engine')||q.get('app')==='1'||/^#(owner|admin|clubview)/.test(location.hash))return;
 const home=!!document.getElementById('qko');
 const mods=['match80','stock80','choices51',...(home?['quick50','share63']:['report50','offer50','trust50','services50','share63'])];
 if(home){
   const advisor=document.createElement('script');
   advisor.src='/advisor80.js?v=80a';document.head.append(advisor);
 }
 for(const mod of mods){
   const css=document.createElement('link');
   const ordered=['match80','stock80','choices51','quick50','offer50'].includes(mod);
   const version=['match80','stock80','choices51'].includes(mod)?'80a':(ordered || mod==='report50' || mod==='share63')?'64a':'50a';
   css.rel='stylesheet';css.href='/'+mod+'.css?v='+version;document.head.append(css);
   const js=document.createElement('script');
   if(mod===mods[0])js.id='ui50';
   // Fetch together, run the shared choices before the two display modules.
   if(ordered)js.async=false;
   js.src='/'+mod+'.js?v='+version;document.head.append(js);
 }
})();

/* Per-result interest, computed locally in the existing statistics tab.
   Only aggregate counts are entered, never GA or customer credentials. */
;(function offerRates64(){
  'use strict';
  if(typeof document==='undefined'||!document.getElementById||window.top!==window||
    location.pathname!=='/palangtuaylek.html'||typeof MutationObserver!=='function')return;
  const host=document.getElementById('adminpage');
  if(!host)return;
  function mount(){
    const pane=host.querySelector('#admp-stats'), admin=host.querySelector('#admin');
    if(!pane||!admin||!pane.querySelector('#salesFile30')||pane.querySelector('#rates64'))return;
    const block=document.createElement('details');
    block.id='rates64';block.className='libd';
    block.innerHTML='<summary>เห็นแพ็กเกจแล้วกดสนใจกี่เปอร์เซ็นต์</summary>'+
      '<p class="note">กรอกจำนวนเหตุการณ์ (Event count) จาก GA4 ช่วงเวลาเดียวกันทั้งสองช่อง เฉพาะผู้ยินยอม ระบบนับครั้งแรกต่อการ์ดต่อผลฟรี คนเดียวอาจเช็กหลายเบอร์ได้</p>'+
      '<p class="note">นับเมื่อเห็นอย่างน้อยครึ่งการ์ด หรือครึ่งจอที่ใช้งานได้สำหรับการ์ดสูง รวมการแตะปุ่มที่มองเห็น ค่าที่ได้เป็นสัดส่วนการกดสนใจ ไม่ยืนยันการทักหรือซื้อ</p>';
    function element(tag,value){
      const el=document.createElement(tag);
      if(value)el.textContent=value;
      return el;
    }
    const clear=element('button','ล้างจำนวนทั้งหมด');clear.type='button';clear.className='ghost';
    const ledger=element('a','ติดตามยอดขาย 3 บริการตามที่มา · เปิดเครื่องมือในเครื่อง');
    ledger.href='/sales80.html';ledger.target='_blank';ledger.rel='noopener noreferrer';ledger.className='btn';
    pane.insertBefore(ledger,pane.querySelector('#admstats'));
    const resets=[];
    for(const code of ['2999','5999','399']){
      const group=element('div');
      group.style.cssText='padding:12px 0;border-top:1px solid var(--line)';
      const name=code==='2999'?'2,999 บาท':code==='5999'?'5,999 บาทขึ้นไป':'399 บาท';
      const output=element('output');
      output.style.cssText='display:block;margin-top:8px;font-weight:700';
      group.append(element('b',name));
      function field(title,tail){
        const label=element('label',title+' · card_'+code+'_'+tail);
        label.style.cssText='display:block;overflow-wrap:anywhere;margin:8px 0 0';
        const input=element('input');
        input.id='rate64-'+code+'-'+tail;input.inputMode='numeric';input.autocomplete='off';
        input.style.cssText='display:block;width:100%;min-height:44px;font-size:16px';
        label.append(input);group.append(label);return input;
      }
      const viewed=field('เห็น','view'), tapped=field('กดครั้งแรก','first_interest');
      const number=value=>{
        const s=value.trim().replace(/[๐-๙]/g,x=>x.charCodeAt(0)-3664);
        if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s))return null;
        const n=Number(s.replace(/,/g,''));
        return Number.isSafeInteger(n)?n:null;
      };
      function render(){
        const v=number(viewed.value), t=number(tapped.value);
        output.textContent=v===null||t===null||v===0?'ยังคำนวณไม่ได้':
          t>v?'ตรวจช่วงเวลาและชื่อเหตุการณ์อีกครั้ง':(100*t/v).toFixed(2)+'%';
      }
      group.addEventListener('input',render);
      resets.push(()=>{viewed.value=tapped.value='';render()});
      group.append(output);block.append(group);render();
    }
    const reset=()=>resets.forEach(fn=>fn());
    clear.onclick=reset;
    block.append(clear);pane.insertBefore(block,pane.querySelector('#admstats'));
    addEventListener('pagehide',reset);
    const watch=new MutationObserver(()=>{if(pane.hidden||host.hidden||admin.hidden)reset()});
    for(const el of [pane,host,admin])watch.observe(el,{attributes:true,attributeFilter:['hidden']});
    waiting.disconnect();
  }
  const waiting=new MutationObserver(mount);
  waiting.observe(host,{childList:true,subtree:true});mount();
})();

;(function chartPhone80(){
 if(typeof document==='undefined'||!document.head||window!==window.top||location.pathname!=='/duang.html'||
    document.documentElement.classList.contains('plk-app')||document.getElementById('chartPhone80'))return;
 const q=new URLSearchParams(location.search);
 if(q.has('engine')||q.get('app')==='1'||/^#(owner|admin|clubview)/.test(location.hash))return;
 const js=document.createElement('script');js.id='chartPhone80';js.src='/bridge80.js?v=80a';document.head.append(js);
})();
