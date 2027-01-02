/* Accessible text sizing plus device-only Thai instructions. Never speak form,
   account or message content, codes, identifiers, scores or serialised results. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const home = Boolean($('plkPaths')), app = document.documentElement.classList.contains('plk-app');
  const host = home ? $('plkPaths') : $('appview');
  if (!host || $('erBar') || window !== top || new URLSearchParams(location.search).has('engine') ||
      location.hash === '#clubview') return;
  const key = 'plk_large_type';
  const emit = step => window.dispatchEvent(new CustomEvent('plk20',{detail:{step}}));
  const root = document.documentElement;
  function make(tag, id, label = '') {
    const n = document.createElement(tag);
    n.id = id;
    n.textContent = label;
    return n;
  }
  const bar = make('div','erBar');
  bar.className = 'noprint';
  const tools = make('div','erTools');
  tools.setAttribute('role','group');
  tools.setAttribute('aria-label','ปรับการอ่านและขอความช่วยเหลือ');
  const status = make('p','erStatus');
  status.setAttribute('role','status');
  status.hidden = true;
  bar.append(tools, status);
  function action(id, label, fn) {
    const b = make('button',id,label);
    b.type = 'button';
    b.onclick = fn;
    return b;
  }

  const size = action('erSize','ตัวใหญ่', () => {
    const on = !root.classList.contains('er-big');
    setSize(on);
    if (on) emit('large_text');
    try {
      if (on) localStorage.setItem(key,'1');
      else localStorage.removeItem(key);
    } catch (_) {}
  });
  function setSize(on) {
    root.classList.toggle('er-big',on);
    size.setAttribute('aria-pressed',String(on));
    size.textContent = on ? 'ตัวปกติ' : 'ตัวใหญ่';
    size.title = on ? 'กลับเป็นตัวอักษรขนาดปกติ' : 'ใช้ตัวอักษรขนาดใหญ่';
  }
  let large = false;
  try { large = localStorage.getItem(key)==='1'; } catch (_) {}
  setSize(large);
  window.addEventListener('storage', ev => {
    if (ev.key===key) setSize(ev.newValue==='1');
  });

  // Only these fixed strings may be spoken. A mobile device might expose
  // cloud voices or no Thai voice. In that case, show the instructions instead.
  const questions = [
    'กรอกเบอร์มือถือสิบหลักของคนที่จะดูผล แล้วเลือกถัดไป',
    'เลือกเพศของผู้ใช้เบอร์ แล้วเลือกถัดไป',
    'เลือกวัน เดือน และปีเกิด ถ้าจำปีแบบคริสต์ศักราช ให้กดเปลี่ยนรูปแบบปีก่อนเลือกปี',
    'เลือกชั่วโมงและนาทีเกิด ถ้าจำไม่ได้ ให้เลือกไม่ทราบเวลาเกิด แล้วกดถัดไป ส่วนที่ต้องใช้เวลาจะเป็นค่าประมาณ',
    'เลือกจังหวัดที่เกิด แม้ตอนนี้จะอยู่ที่อื่น',
    'กรอกอาชีพ หรือข้ามได้โดยเว้นว่าง แล้วเลือกทวนข้อมูล',
    'ตรวจเบอร์และข้อมูลเกิด ถ้าข้อไหนไม่ตรง กดแก้เฉพาะข้อนั้น เมื่อข้อมูลถูกต้อง กดวิเคราะห์เบอร์ฟรี'
  ];
  const labels = ['นิสัยและตัวตน','การงาน','การเรียน','การเงิน','การใช้เงินและความเป็นอยู่',
    'ความรักและชีวิตคู่','ครอบครัวและคนใกล้ชิด','เพื่อนสนิทและความรัก','โชคและอุปสรรค'];
  const grades = ['จุดเด่น','ควรระวัง','ปานกลาง'];
  function summary() {
    const sections = [];
    for (const row of document.querySelectorAll('#egPlain > div')) {
      const grade = grades.find(k => k === row.querySelector('b')?.textContent.trim());
      if (!grade) continue;
      const topics = labels.filter(name =>
        Array.from(row.querySelectorAll('button')).some(btn => btn.textContent.trim()===name));
      if (topics.length) sections.push(grade+'คือ '+topics.join(' และ '));
    }
    return sections.length ? 'สรุปเบื้องต้นตามความเชื่อ '+sections.join('   ')+'   เลือกเรื่องที่สนใจเพื่ออ่านคำอธิบาย'
      : 'แตะชื่อเรื่องที่สนใจเพื่อเปิดดูรายละเอียด คะแนนรวมบอกภาพรวมของเบอร์ เปอร์เซ็นต์ใช้เทียบแต่ละเรื่องตามความเชื่อ';
  }
  function hints() {
    if (home && $('free54')) return 'กรอกเบอร์มือถือสิบหลัก แล้วเลือก เช็กเบอร์เบื้องต้นฟรี เพื่อดูคู่เลข หรือเลือก เช็กเบอร์กับพื้นดวงฟรี เพื่อกรอกข้อมูลเกิดทีละข้อ ถ้าจำเวลาเกิดไม่ได้ก็เช็กได้ ถ้าเคยชำระแล้ว ให้เลือก ซื้อแล้ว เปิดผลเดิม';
    if (home) return 'กรอกเบอร์มือถือสิบหลัก แล้วกดเช็กเบอร์ฟรี ถ้าเคยชำระแล้ว ให้เลือก ซื้อแล้ว เปิดผลเดิม หากต้องการซื้อซิม เลือกหาเบอร์ใหม่ตามงบ หรือเลือกติดตามซิมที่สั่งไว้';
    if (document.body.classList.contains('eg-guiding')) {
      const n = Number($('egProgress')?.value);
      if (Number.isInteger(n) && n>=1 && n<=questions.length) return questions[n-1];
    }
    if (location.hash==='#stock' || ($('stock') && !$('stock').hidden))
      return 'เลือกงบและประเภทซิม แล้วดูยอดที่ต้องจ่ายวันนี้กับค่าใช้จ่ายรายเดือนก่อนตัดสินใจ';
    if (!app) {
      if (document.body.classList.contains('r399Recovering'))
        return 'เลือกสลิปเก่าที่เห็นคิวอาร์โค้ดชัดเจน ใช้เบอร์แรกและข้อมูลเกิดเดิม ไม่ต้องโอนซ้ำ';
      if (document.body.classList.contains('r10Manual'))
        return 'ใช้รหัสเปิดรายงานที่ได้รับตอนซื้อ พร้อมเบอร์และข้อมูลเกิดเดิม เก็บรหัสไว้เป็นส่วนตัว';
      if ($('plkReturn')?.open)
        return 'ถ้าเพิ่งโอน เลือกเพิ่งโอนยังไม่ได้ผล ถ้าเคยเปิดแล้ว เลือกรายงานของฉัน หากลืมรหัสให้ใช้สลิปเดิม ไม่ต้องโอนซ้ำ';
    }
    if ($('egPlain') && host.style.display!=='none') return summary();
    if ($('uxJobStep')?.hidden || host.style.display==='none') return 'เลือกหัวข้อที่สนใจ หรือกดหน้าแรกเพื่อกลับไปเริ่มต้น';
    return 'เลือกพาฉันกรอกทีละข้อ แค่กรอกเบอร์และข้อมูลเกิด ระบบจะผูกดวงให้ ถ้าไม่รู้เวลาเกิด ให้เลือกไม่ทราบเวลาเกิด';
  }
  let synth, playing, ticket, timeout;
  try { synth = window.speechSynthesis; synth?.getVoices(); } catch (_) {}
  function message(node, text='') {
    node.textContent = text;
    node.hidden = !text;
  }
  function reset() {
    clearTimeout(timeout);
    ticket = null;
    if (playing) {
      playing.textContent = playing===read ? 'อ่านให้ฟัง' : 'ฟังสรุป';
      playing.setAttribute('aria-pressed','false');
      playing = null;
    }
  }
  function stop() {
    if (!playing) return;
    reset();
    try { synth.cancel(); } catch (_) {}
  }
  function play(button, target, text) {
    const same = playing===button;
    stop();
    message(target);
    if (same) return;
    const fallback = () => message(target,'เครื่องนี้ยังอ่านภาษาไทยไม่ได้ · '+text);
    try {
      if (!synth || typeof window.SpeechSynthesisUtterance!=='function') return fallback();
      const voice = synth.getVoices().find(v =>
        v.localService === true && /^th($|[-_])/i.test(v.lang));
      if (!voice) return fallback();
      const say = new window.SpeechSynthesisUtterance(text);
      say.voice = voice;
      if (say.voice?.localService !== true || !/^th($|[-_])/i.test(say.voice.lang)) return fallback();
      say.lang = voice.lang;
      say.rate = 0.91;
      ticket = say;
      playing = button;
      button.textContent = 'หยุดฟัง';
      button.setAttribute('aria-pressed','true');
      say.onend = () => { if (say===ticket) reset(); };
      say.onerror = () => { if (say===ticket) { reset(); fallback(); } };
      say.onstart = () => {
        if (say!==ticket) return;
        clearTimeout(timeout);
        timeout = setTimeout(stop,65000);
      };
      timeout = setTimeout(() => { if (say===ticket) { stop(); fallback(); } },7000);
      synth.speak(say);
      emit('read_aloud');
    } catch (_) { stop(); fallback(); }
  }
  const read = action('erSpeech','อ่านให้ฟัง', () => play(read,status,hints()));
  read.setAttribute('aria-pressed','false');
  read.title = 'อ่านคำแนะนำด้วยเสียงไทยในเครื่อง';
  const help = action('erHelp','ช่วยฉัน', () => {
    stop();
    if (!app && typeof window.plkEasy==='function') {
      try { if (window.plkEasy('help')!==false) return; } catch (_) {}
    }
    if (home && $('homeHelp')) {
      $('homeHelp').open = true;
      $('homeHelp').scrollIntoView({block:'start'});
      $('homeHelp').querySelector('summary')?.focus({preventScroll:true});
    } else message(status,hints());
  });
  tools.append(size,read,help);
  if (!home) {
    const link = make('a','erHome','หน้าแรก');
    link.href = app ? '/palangtuaylek.html?app=1' : '/';
    tools.append(link);
  }
  function position() {
    if (home) { ($('access40') || host).prepend(bar); return; }
    const guided = document.body.classList.contains('eg-guiding') && $('egHead');
    if (guided) {
      if (bar.parentElement!==guided) guided.prepend(bar);
    } else if (host.previousElementSibling!==bar) host.before(bar);
  }
  function clear() {
    stop();
    message(status);
    const extra = $('erBriefStatus');
    if (extra) message(extra);
  }
  position();
  document.addEventListener('keydown', e => { if (e.key==='Escape') stop(); });
  window.addEventListener('pagehide',clear);
  window.addEventListener('hashchange',clear);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  if (!home) {
    let wasGuide = document.body.classList.contains('eg-guiding');
    new MutationObserver(() => {
      const on = document.body.classList.contains('eg-guiding');
      if (on !== wasGuide) { wasGuide = on; clear(); position(); }
    }).observe(document.body,{attributes:true,attributeFilter:['class']});
    function watch() {
      const progress = $('egProgress');
      if (progress) new MutationObserver(clear).observe(progress,{attributes:true,attributeFilter:['value']});
    }
    if (document.readyState==='loading' || !$('egProgress')) document.addEventListener('DOMContentLoaded',watch,{once:true});
    else watch();
    for (const type of ['input','change']) $('f')?.addEventListener(type,clear);
    document.addEventListener('plk-stage',e => {
      if (e.detail!=='analysis_complete') return;
      clear();
      requestAnimationFrame(() => {
        const title = $('egBriefTitle');
        if (!title || $('erBrief')) return;
        const hint = make('p','erBriefStatus');
        hint.setAttribute('role','status');
        hint.hidden = true;
        const brief = action('erBrief','ฟังสรุป', () => play(brief,hint,summary()));
        brief.setAttribute('aria-pressed','false');
        title.after(brief,hint);
      });
    });
  }
})();
