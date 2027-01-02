/* Consent-based GA4 interaction counts. No forms, link URLs, hashes or contact data. */
(() => {
  'use strict';
  const id = 'G-EV7BGNEEB8';
  if (!/^G-[A-Z0-9]{6,20}$/.test(id)) return;
  const key = 'plk_ga_consent_v1';
  const host = location.hostname;
  const page = location.pathname;
  const policy = page === '/privacy.html';
  const phone = page === '/palangtuaylek.html';
  const home = page === '/' || page === '/index.html';
  if (window.top !== window || location.protocol !== 'https:' ||
      !['www.palangtuaylek.com','palangtuaylek.com'].includes(host) ||
      !(home || phone || policy) || document.getElementById('plkGaChoice')) return;

  function excluded() {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('notrack') === '1' || localStorage.getItem('plk_notrack') === '1' ||
          ['r','ph','d','t','n','p','nick','dob','idcard'].some(k => q.has(k)) || q.get('app') === '1' || document.referrer.startsWith('android-app://') ||
          sessionStorage.getItem('plk_app') === '1' || location.hash.startsWith('#owner') ||
          location.hash.startsWith('#admin') || navigator.globalPrivacyControl === true) return true;
      if (typeof isOwner === 'function' && isOwner()) return true;
      return !!(localStorage.getItem('plk_ownoff') !== '1' &&
        Object.keys(JSON.parse(localStorage.getItem('plk_rc') || '{}')).some(k => k.startsWith('o|')));
    } catch (_) { return true; }
  }
  if (!policy && excluded()) return;

  // Build a new URL. Never forward arbitrary URL parameters or fragments.
  const clean = new URL(page, location.origin);
  const q = new URLSearchParams(location.search);
  const content = q.get('utm_content') || '';
  const campaign = q.get('utm_campaign');
  if (q.get('utm_source') === 'facebook' && q.get('utm_medium') === 'social' &&
      ((campaign === 'ny70' && /^(?:24(?:10|12)|(?:2[5-9]|30)(?:08|12)|3108)$/.test(content)) ||
       (campaign === 'ny70_test' && content === 'test'))) {
    clean.searchParams.set('utm_source', 'facebook');
    clean.searchParams.set('utm_medium', 'social');
    clean.searchParams.set('utm_campaign', campaign);
    clean.searchParams.set('utm_content', content);
  }
  let refer = '';
  try {
    const source = new URL(document.referrer);
    if (/^https?:$/.test(source.protocol)) refer = source.origin + '/';
  } catch (_) {}
  const info = {page_location: clean.href, page_referrer: refer,
    page_title: phone ? 'วิเคราะห์เบอร์มือถือและตัวเลข' : 'ความลับพลังตัวเลข'};

  let enabled = false;
  let added = false;
  let resetViews = () => {};
  function tag() { window.dataLayer.push(arguments); }
  function start() {
    if (enabled || policy || excluded()) return;
    window['ga-disable-' + id] = false;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    if (added) {
      tag('consent','update',{analytics_storage:'granted'});
      return;
    }
    added = true;
    tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',
      ad_personalization:'denied',analytics_storage:'granted'});
    // Configure one automatic page view with the clean URL, also for tag defaults.
    tag('set', {...info});
    tag('js', new Date());
    tag('config',id,{...info,send_page_view:true,allow_google_signals:false,
      allow_ad_personalization_signals:false, cookie_expires:15552000, cookie_update:false});
    const loader = document.createElement('script');
    loader.async = true;
    loader.referrerPolicy = 'no-referrer';
    loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(loader);
  }
  function stop() {
    enabled = false;
    resetViews();
    window['ga-disable-' + id] = true;
    if (added) tag('consent','update',{analytics_storage:'denied'});
    for (const cookie of ['_ga','_ga_'+id.slice(2)]) {
      for (const domain of ['','; Domain=palangtuaylek.com','; Domain='+host]) {
        document.cookie = cookie+'=; Path=/; Max-Age=0; Secure; SameSite=Lax'+domain;
      }
    }
  }
  function read() {
    try {return localStorage.getItem(key);} catch (_) {return null;}
  }
  // Assistant events use the existing GA consent, exclusions and sanitised page info.
  // Keep only the last interaction time in this tab. Never store a question or a receipt.
  (() => {
    const marker = 'plk_assist_at_v1', ttl = 30 * 60 * 1000;
    const topics = new Set(['phone','compare','stock','name','birth','plate','house','number',
      'report','recover','line','service','tools','help','other']);
    const types = new Set(['open','ask','result','action','error','reset','helpful','miss','gemma','limit','fallback']);
    const allowed = () => enabled && read() === 'yes' && !excluded();
    let timer;
    function forget() {
      clearTimeout(timer);
      try { sessionStorage.removeItem(marker); } catch (_) {}
    }
    function recent() {
      try {
        clearTimeout(timer);
        const age = Date.now() - Number(sessionStorage.getItem(marker));
        if (read() !== 'yes' || excluded() || !(age >= 0 && age < ttl)) {
          forget();
          return false;
        }
        timer = setTimeout(recent, ttl - age + 1);
        return true;
      } catch (_) { return false; }
    }
    function emit(name) {
      try { tag('event', name, {...info, send_to:id}); } catch (_) {}
    }
    // Compare the three visible options only on real free web results. A render
    // is an event; GA's Total users, not this count, deduplicates visitors.
    const rendered=new WeakSet();
    let interested399=new WeakSet(), viaCard=false;
    function freePanel(panel) {
      if(!panel?.isConnected || !panel.matches?.('.plans51') || panel.closest('[hidden]') ||
         document.documentElement.matches('.kid,.plk-app') ||
         document.body.matches('.pr,.r10Hub,.r10Manual,.r399Recovering'))return false;
      if(home)return !!panel.closest('#qko .q50-offer');
      const root=phone && panel.closest('#result');
      return !!(root && root.querySelector('#deep[hidden]') &&
        !root.querySelector('.smphead,#r10Pass,#r399Code:not([hidden]),section.pay.paiddone'));
    }
    // Fixed route names only. No query value, goal, budget, user identifier or
    // reading ever reaches the event payload. An opening is not a conversation.
    const routes80=['palm','duang','facebook','line','guide','home','phone'];
    const pass80='plk_source80';
    let handoff80='';
    function route80(){
      if(!allowed())return '';
      if(handoff80)return handoff80;
      if(typeof location!=='undefined'){
        const search=new URLSearchParams(location.search);
        const source=search.get('from')||search.get('utm_source');
        if(['palm','duang','facebook','line','guide'].includes(source))return source;
        try{
          const site=new URL(document.referrer);
          if(/(^|\.)facebook\.com$/.test(site.hostname))return 'facebook';
          if(site.origin===location.origin && site.pathname==='/guide.html')return 'guide';
        }catch(_){}
      }
      return home?'home':'phone';
    }
    function drop80(){
      handoff80='';
      try{sessionStorage.removeItem(pass80)}catch(_){}
    }
    function sync80(){
      if(!allowed())drop80();
      document.querySelectorAll?.('.plans51').forEach(box=>box.dispatchEvent(new Event('plk-refresh-source')));
    }
    // One-use same-tab hand-off to the report start only. Do not assign
    // subsequent direct visits or purchased-report recovery to the old click.
    if(phone&&typeof location!=='undefined'){
      try{
        const [name,stamp]=JSON.parse(sessionStorage.getItem(pass80)||'[]');
        const age=Date.now()-stamp;
        sessionStorage.removeItem(pass80);
        if(location.hash==='#deep399'&&read()==='yes'&&!excluded()&&routes80.includes(name)&&age>=0&&age<90000)
          handoff80=name;
      }catch(_){drop80()}
    }
    window.addEventListener('plk-consent80',sync80);
    window.addEventListener('pageshow',sync80);
    function pathEvent80(step){
      const via=route80();
      if(routes80.includes(via))emit('path80_'+via+'_'+step);
    }
    document.addEventListener('change',event=>{
      if(!event.isTrusted||!allowed()||!freePanel(event.target.closest?.('.plans51')))return;
      if(event.target.id==='need80'&&event.target.value)pathEvent80('advice');
    },true);
    document.addEventListener('click',event=>{
      if(!event.isTrusted||!allowed())return;
      const target=event.target.closest?.('#browse80,.case80>summary');
      if(!target||!freePanel(target.closest('.plans51')))return;
      if(target.id==='browse80')pathEvent80('stock');
      else if(!target.parentElement.open)pathEvent80(target.closest('#plan52')?'example2999':'example5999');
    },true);
    // GA event counts per offer: card_N_first_interest / card_N_view.
    // Keep repeated clicks in package_N_interest. These aren't unique people.
    const packages = new Map([['plan52','2999'],['source52','5999'],['report52','399']]);
    let views = new WeakMap(), watching = false, queued = false;
    resetViews = () => { views = new WeakMap(); watching = false; };
    function visible(node, tapped) {
      if (document.hidden || !node || node.closest('[hidden]')) return false;
      const rect = node.getBoundingClientRect();
      const dock = document.getElementById('dock40')?.getBoundingClientRect();
      const bar = phone && document.querySelector('#result .rjump')?.getBoundingClientRect();
      const top = bar && bar.top <= 1 ? Math.max(0, bar.bottom) : 0;
      const bottom = dock?.height ? Math.min(innerHeight, dock.top) : innerHeight;
      const y1 = Math.max(top, rect.top), y2 = Math.min(bottom, rect.bottom);
      const x1 = Math.max(0, rect.left), x2 = Math.min(innerWidth, rect.right);
      if (y2 <= y1 || x2 <= x1) return false;
      // Half the card, or half the usable screen on short mobile displays.
      // A real click on a visible action also counts, even before the next frame.
      if (!tapped && y2-y1 < Math.min(rect.height, bottom-top)/2) return false;
      return node.contains(document.elementFromPoint((x1+x2)/2, (y1+y2)/2));
    }
    function countCard(state, number, tapped) {
      if (!state.has(number)) {
        state.set(number, false);
        emit('card_'+number+'_view');
      }
      if (tapped && !state.get(number)) {
        state.set(number, true);
        emit('card_'+number+'_first_interest');
      }
      if (state.size === packages.size) watching = false;
    }
    function scan() {
      if (!watching || queued || document.hidden) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const panel = document.querySelector(home ? '#qko .plans51' : '#result .plans51');
        const state = views.get(panel);
        if (!state) watching = false;
        if (!watching || !freePanel(panel)) return;
        for (const [id, number] of packages) {
          if (!state.has(number) && visible(panel.querySelector('#'+id), false) && allowed())
            countCard(state, number, false);
        }
      });
    }
    window.addEventListener('scroll', scan, {passive:true});
    window.addEventListener('resize', scan);
    window.addEventListener('pageshow', scan);
    document.addEventListener('visibilitychange', scan);
    document.addEventListener('toggle', scan, true);
    window.addEventListener('plk-plans-ready',event=>{
      const panel=event.detail;
      if(!allowed() || !freePanel(panel) || rendered.has(panel))return;
      rendered.add(panel);
      views.set(panel, new Map());
      // The current pass may immediately restore an unlocked result.
      requestAnimationFrame(()=>{
        if(allowed() && freePanel(panel)){
          emit('free_result_ready');
          pathEvent80('result');
          watching = true;
          scan();
        }
      });
    });
    document.addEventListener('click',event=>{
      if(!event.isTrusted || !allowed())return;
      const action=event.target.closest?.('.jump51,[data-plk-action="plan"],[data-plk-action="source"]');
      const panel=action?.closest('.plans51');
      if(!freePanel(panel))return;
      if(action.matches('.jump51')){
        if(phone)interested399.add(panel);
        emit('package_399_interest');
      }else if(action.dataset.plkAction==='plan')emit('package_2999_interest');
      else if(action.dataset.plkAction==='source')emit('package_5999_interest');
      const state = views.get(panel);
      const number = packages.get(action.closest('.choice51')?.id);
      if(number)pathEvent80('interest'+number);
      if(number==='399'&&home){
        try{sessionStorage.setItem(pass80,JSON.stringify([route80(),Date.now()]))}catch(_){}
      }
      if (state && number && !state.get(number) && visible(action, true))
        countCard(state, number, true);
    },true);
    function track(type, topic) {
      if (type === 'reset') forget();
      if (!types.has(type) || !allowed()) return;
      if (type === 'ask' || type === 'action') {
        try { sessionStorage.setItem(marker, String(Date.now())); recent(); } catch (_) {}
      }
      const category = topics.has(topic) ? topic : 'other';
      emit('assistant_' + type + (type === 'open' || type === 'reset' ? '' : '_' + category));
    }
    // The first verified checkout consumes the marker. No additional GA purchase or site counter.
    function paid(sim) {
      if (!phone || !allowed() || !recent()) return;
      forget();
      emit(sim ? 'assistant_paid_sim' : 'assistant_paid_report');
    }
    window.addEventListener('plk20',e=>{if(e.detail?.step==='order_ok')paid(true)});
    // A voluntary phone-report upload can be counted only on the existing, verified
    // and deduplicated slip-success callback. A restore or an opened report is not a sale.
    let attempted=null;
    if(phone)document.addEventListener('click',event=>{
      if(!event.isTrusted || !allowed())return;
      const submit=event.target.closest?.('#result section.pay[aria-labelledby="hpay"] #slipgo');
      if(!submit||submit.disabled||!submit.closest('#payopen:not([hidden])'))return;
      attempted=submit;
      const panel=submit.closest('#result')?.querySelector('.plans51');
      viaCard=interested399.has(panel) && freePanel(panel);
    },true);
    function verified(){
      const submit=attempted;
      attempted=null;
      if(submit?.isConnected && submit.disabled && allowed() && submit.closest('#payopen:not([hidden])')
         && document.getElementById('slipgo')===submit){
        emit('report_399_slip_confirmed');
        // This is a subset of the verified events above, never a second sale.
        const panel=submit.closest('#result')?.querySelector('.plans51');
        if(viaCard && interested399.has(panel) && freePanel(panel)) {
          interested399.delete(panel);
          emit('package_399_slip_confirmed');
          pathEvent80('paid399');
        }else if(handoff80){
          pathEvent80('paid399');
        }
      }
      viaCard=false;
      if(submit)drop80();
      paid(false);
    }
    window.PLKMetrics = Object.freeze({track, verified,path80:route80});
    if (phone && window.MutationObserver) {
      // Observe only the clicked SIM checkout box. Its success button requires a verified slip.
      document.addEventListener('click', event => {
        const box = event.target.closest?.('button[data-buygo]')?.closest('.buybox');
        if (!box || !allowed() || !recent()) return;
        const done = () => { watcher.disconnect(); clearTimeout(timeout); };
        const watcher = new MutationObserver(() => {
          if (box.querySelector('button#buyline') && box.querySelector('.unlocked')) {
            done();
            paid(true);
          }
        });
        const timeout = setTimeout(done, 120000);
        watcher.observe(box, {childList:true});
      }, true);
    }
    function clearCard(){
      interested399=new WeakSet();
      viaCard=false;
    }
    document.addEventListener('plk399-paid',clearCard);
    window.addEventListener('pagehide',clearCard);
    document.addEventListener('click', event => {
      if (event.target.closest?.('#plkGaChoice button[data-choice="no"]')) { attempted=null; clearCard(); forget(); }
    }, true);
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === 'plk_notrack' || event.key === null) { attempted=null; clearCard(); recent(); }
    });
    window.addEventListener('pageshow', recent);
    recent();
  })();

  // One anonymous event per stage per loaded page, with existing consent and exclusions.
  if (phone || home) {
    const stages=new Set('guide_start guide_review guide_done guide_error guide_back home_free home_guide home_shop assistant_guide paid_pending paid_open paid_missing paid_recover paid_verified paid_help large_text read_aloud track_open track_found track_missing help_sent order_submit order_ok order_issue home_result home_browse home_restore home_assistant home_example nav_home nav_shop nav_sky nav_tools nav_mine shop_budget read_all quick_group quick_sample offer_seen offer_jump offer_sample offer_details offer_return'.split(' '));
    const once=new Set();
    window.addEventListener('plk20',e=>{
      const step=e.detail?.step;
      if (!enabled || read()!=='yes' || excluded() || !stages.has(step) || once.has(step)) return;
      once.add(step);
      tag('event','easy20_'+step,{...info,send_to:id});
    });
  }

  // Only fixed event names, coarse elapsed times, and the consented, sanitised page identity.
  if (phone) {
    const allowed = new Set(['library_open','line_start','line_error','line_open','device_open',
      'code_start','code_error','code_open','link_start','link_ok','recover_start','recover_check',
      'recover_image_error','recover_unmatched','recover_unavailable','recover_ok',
      'pass_choice','pass_skip','pass_confirm','pass_error','pass_open','checkout_issue',
      'form_phone','form_birth','form_review','form_job']);
    const sent = new Set();
    let opened = null;
    function metric(stage) {
      if (!allowed.has(stage) || !enabled || read() !== 'yes' || excluded()) return;
      if (stage.startsWith('form_')) {
        if (sent.has(stage)) return;
        sent.add(stage);
      }
      if(stage==='library_open' && opened===null)opened=Date.now();
      if(stage==='recover_ok'||stage==='code_open'||stage==='line_open'||stage==='device_open'){
        if(opened!==null){
          const dt=Date.now()-opened;
          tag('event','report_open_time',{...info,send_to:id,elapsed_group:dt<15000?'under15':dt<60000?'15to59':'60plus'});
        }
        opened=null;
      }
      tag('event','report_'+stage,{...info,send_to:id});
    }
    document.addEventListener('plk-report-stage',e=>metric(e.detail));
    const fields = new Map([['phone','phone'],['dd','birth'],['mm','birth'],['yy','birth'],
      ['hh','birth'],['mi','birth'],['notime','birth'],['prov','birth'],['sex','birth'],['job','job']]);
    document.addEventListener('change',e=>{
      if(!e.isTrusted||typeof MODE==='undefined'||MODE!=='phone'||document.body.matches('.r10Hub,.r10Manual,.r399Recovering'))return;
      const step=fields.get(e.target.id);
      // Use the form's own progress indicator. Never inspect the phone number or report data.
      if(step==='phone' && document.getElementById('plkNext')?.dataset.field==='phone')return;
      if(step)metric('form_'+step);
    });
    document.addEventListener('click',e=>{
      if(e.isTrusted && e.target.closest?.('#plkNext[data-field="uxReview"],#uxReviewActions button'))metric('form_review');
    });
  }

  // Count deliberate actions only, using fixed names. Never inspect the LINE draft or contact URL.
  const actions = new Map([
    ['start', 'report_399_start'], ['buy', 'report_399_click'],
    ['existing', 'line_existing_click'], ['new', 'line_new_click'],
    ['plan', 'line_plan_2999_click'], ['source', 'line_source_5999_click']
  ]);
  if (home || phone) document.addEventListener('click', event => {
    if (!enabled || read() !== 'yes') return;
    const button = event.target.closest && event.target.closest('[data-plk-action]');
    const name = button && actions.get(button.dataset.plkAction);
    if (!name || excluded()) return;
    tag('event', name, {...info,send_to:id});
  }, true);
  if (phone) {
    document.addEventListener('plk-phone-analysis-complete', () => {
      if (enabled && read() === 'yes' && !excluded()) {
        tag('event','analysis_complete',{...info,send_to:id});
      }
    });
  }
  const style = document.createElement('style');
  style.textContent =
    '#plkGaChoice{box-sizing:border-box;position:fixed;z-index:2147483600;bottom:calc(10px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:min(470px,calc(100vw - 22px));border:1px solid #d5bf8f;border-radius:15px;background:#fffaf0;color:#27233e;padding:14px 16px;box-shadow:0 4px 25px #10092238;text-align:left;font:15px/1.55 system-ui,sans-serif;max-height:60vh;overflow:auto}'+
    '#plkGaChoice[hidden]{display:none!important}#plkGaChoice p{font:inherit;margin:0 0 10px;color:inherit}#plkGaChoice a{color:#503478;text-decoration:underline}'+
    '#plkGaChoice div{display:flex;gap:10px}#plkGaChoice button{flex:1;font:600 15px system-ui,sans-serif;min-height:44px;cursor:pointer;padding:6px;border:1px solid #594072;border-radius:10px;background:#fff;color:#382550}'+
    '#plkGaChoice button:hover,#plkGaChoice button:focus-visible{background:#e9def8;outline:2px solid #56406c}#plkGaEdit{font:inherit;font-size:14px;text-decoration:underline;padding:10px;background:none;color:inherit;cursor:pointer;border:none}'+
    '@media print{#plkGaChoice,#plkGaEdit{display:none!important}}';
  document.head.appendChild(style);
  const box = document.createElement('aside');
  box.id = 'plkGaChoice';
  box.hidden = true;
  box.setAttribute('aria-label','ตัวเลือกคุกกี้สถิติ');
  box.innerHTML = '<p>อนุญาตให้ใช้คุกกี้ Google Analytics เพื่อดูที่มาของผู้เข้าชม นับการวิเคราะห์สำเร็จ การเห็นและกดสนใจแพ็กเกจ การกดซื้อหรือปรึกษาทาง LINE การเลือกเมนูและตัวกรอง ขั้นตอนกรอกข้อมูล เปิดผล กู้สิทธิ์ ผูก LINE และการใช้ผู้ช่วย ไหมครับ เราไม่ส่งเบอร์หรือข้อมูลที่กรอกให้ Google ปฏิเสธได้และยังใช้เว็บได้ตามปกติ <a href="/privacy.html#analytics" target="_blank" rel="noopener">รายละเอียด</a></p>'+
    '<div><button type="button" data-choice="no">ปฏิเสธ</button><button type="button" data-choice="yes">ยอมรับ</button></div>';
  // Leave the first action and mobile controls reachable before a choice.
  const flow=home && document.getElementById('plkPaths');
  if(flow)flow.after(box);
  else document.body.appendChild(box);
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.id = 'plkGaEdit';
  const holder = document.getElementById('plkGaSettings') || document.querySelector('footer') || document.body;
  holder.appendChild(edit);
  function status() {
    window.dispatchEvent(new Event('plk-consent80'));
    edit.textContent = 'ตั้งค่าคุกกี้สถิติ' + (read()==='yes' ? ' (เปิด)' : ' (ปิด)');
  }
  edit.addEventListener('click', () => {box.hidden = false; box.querySelector('button').focus();});
  box.addEventListener('click', event => {
    const choice = event.target.dataset.choice;
    if (choice !== 'yes' && choice !== 'no') return;
    try {localStorage.setItem(key,choice);} catch (_) {}
    box.hidden = true;
    if (choice === 'yes' && read() === 'yes') start(); else stop();
    status();
  });
  function sync() {
    const value = read();
    status();
    box.hidden = policy || excluded() || value === 'yes' || value === 'no';
    if (value === 'yes' && !excluded()) start(); else if (enabled) stop();
    window.dispatchEvent(new Event('plk-consent80'));
  }
  window.addEventListener('storage', event => {if (event.key === key || event.key === 'plk_notrack' || event.key === null) sync();});
  window.addEventListener('pageshow',sync);
  sync();
})();


// One-use assistant handoff for the selected form. Independent of measurement consent.
;(() => {
  'use strict';
  try {
    if (window !== top || location.pathname !== '/palangtuaylek.html' || location.hash !== '#assist-fill') return;
    const m = /^\?m=(cmp|house|plate|shop|name|biz)$/.exec(location.search);
    if (!m) return;
    const key = 'plk_ai_fill', raw = sessionStorage.getItem(key);
    if (!raw) return;
    sessionStorage.removeItem(key);
    if (raw.length > 1024) return;
    const {mode, fields, until} = JSON.parse(raw), now = Date.now();
    if (mode !== m[1] || !Number.isSafeInteger(until) || until <= now || until > now + 60000 ||
        !fields || typeof fields !== 'object' || Array.isArray(fields)) return;
    const allowed = {cmp:['phone','phone2'], house:['house'], plate:['plate'], shop:['shop'],
      name:['fname','lname'], biz:['fname']}[mode];
    const ids = Object.keys(fields);
    if (!ids.length || (mode !== 'name' && ids.length !== allowed.length)) return;
    const values = {};
    for (const id of ids) {
      if (!allowed.includes(id) || typeof fields[id] !== 'string') return;
      const v = fields[id].trim().replace(/[๐-๙]/g,c=>c.charCodeAt(0)-3664);
      if (mode === 'cmp' ? !/^0\d{9}$/.test(v) :
          mode === 'plate' ? !/^\d{0,2}[ก-ฮ]{1,3} ?\d{1,4}$/.test(v) :
          mode === 'house' || mode === 'shop' ? !/^\d{1,6}(?:[/-]\d{1,6}){0,2}$/.test(v) :
          !/[ก-ฮ]/.test(v) || !/^[ก-๎A-Za-z0-9 .&()'-]{1,40}$/.test(v)) return;
      values[id] = v;
    }
    if (mode === 'cmp' && values.phone === values.phone2) return;
    // The native form restores remembered profile fields and switches modes first.
    setTimeout(() => {
      try {
        if (location.hash !== '#assist-fill' || location.search !== m[0] || Date.now() >= until ||
            document.documentElement.classList.contains('plk-app') || sessionStorage.getItem('plk_app') === '1' ||
            document.referrer.startsWith('android-app://') || typeof isOwner !== 'function' || isOwner() ||
            window._ADMPIN || typeof MODE === 'undefined' || MODE !== mode || window.__userRun) return;
        const form = document.getElementById('f');
        if (!form || form.closest('[hidden]')) return;
        const input = id => form.querySelector('input#'+id);
        if (allowed.some(id => !input(id) || input(id).closest('[hidden]') ||
            input(id).disabled || input(id).readOnly || input(id) === document.activeElement)) return;
        const conflict = allowed.some(id => input(id).value && input(id).value !== values[id]);
        if (!conflict) {
          for (const id of ids) input(id).value = values[id];
          for (const id of ids) input(id).dispatchEvent(new Event('input',{bubbles:true}));
        }
        const hint = document.createElement('p');
        hint.className = 'note';
        hint.setAttribute('role','status');
        hint.dataset.show = mode;
        hint.textContent = conflict ? 'พบข้อมูลเดิม จึงยังไม่ได้กรอกทับ กรุณาตรวจและแก้ไขด้วยตนเอง' :
          'กรอกข้อมูลจากผู้ช่วยแล้ว กรุณาตรวจและกรอกส่วนที่เหลือก่อนกดวิเคราะห์';
        form.prepend(hint);
        form.addEventListener('input',()=>hint.remove(),{once:true});
      } catch (_) {}
    },100);
  } catch (_) {}
})();

// Let readers return to the homepage assistant from the existing web navigation.
;(() => {
  try {
    if (window !== top || document.documentElement.classList.contains('plk-app') ||
        /[?&](engine|app)=1/.test(location.search) || document.referrer.startsWith('android-app://') ||
        sessionStorage.getItem('plk_app') === '1') return;
    const section = document.querySelector('#tnav .navlist') || document.getElementById('pkn');
    if(!section || section.querySelector('a[href="/#assistant"]'))return;
    const link=document.createElement('a');
    link.href='/#assistant';
    link.textContent='ถามผู้ช่วย AI';
    section.prepend(link);
  } catch (_) {}
})();
