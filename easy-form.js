/* The guide is a view of the original phone form. No second copy of fields,
   formula, payment state or credentials. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const form = get('f'), anchor = get('plkPath'), submit = get('gobtn');
  const query = new URLSearchParams(location.search);
  if (!form || !anchor || !submit || window !== top || query.get('engine') === '1' ||
      location.hash === '#clubview' || get('egStart')) return;
  // A stale stylesheet must leave the ordinary form completely usable.
  if (window.getComputedStyle && !window.getComputedStyle(form).getPropertyValue('--eg-ready').trim()) return;

  const steps = [
    ['เช็กเบอร์ไหนครับ', 'กรอกเบอร์ของคนที่จะดูผล ใส่ขีดได้', '.phtop', 'เบอร์'],
    ['ผู้ใช้เบอร์เป็นเพศไหน', 'เลือกให้ตรงกับข้อมูลของผู้ใช้เบอร์', '.skn', 'เพศ'],
    ['เกิดวันที่เท่าไร', 'เลือกวัน เดือน และปี เปลี่ยนเป็น ค.ศ. ได้', '.skd, #uxYearRow', 'วันเกิด'],
    ['จำเวลาเกิดได้ไหม', 'ถ้าจำไม่ได้ เลือก “ไม่ทราบเวลาเกิด” ได้เลย', '.skt, label[for="notime"], .uxHint', 'เวลา'],
    ['เกิดที่จังหวัดไหน', 'เลือกสถานที่เกิด แม้ตอนนี้จะอยู่ที่อื่น', 'label[for="prov"]', 'จังหวัด'],
    ['ทำงานอะไรครับ', 'เว้นว่างได้ หรือใส่อาชีพเพื่อเทียบกับงานของคุณ', 'label[for="job"], .jobpick', 'อาชีพ'],
    ['ข้อมูลถูกต้องไหม', 'ตรวจอีกครั้ง แล้วกดวิเคราะห์เบอร์ฟรี ระบบจะผูกดวงให้', '#uxReview, .privbox, #err, #gobtn']
  ];
  const last = steps.length - 1;
  const field = id => get(id).value;
  const phone = () => field('phone').replace(/[๐-๙]/g, c => String(c.charCodeAt(0)-3664))
    .replace(/\D/g, '').replace(/^66(\d{9})$/, '0$1');
  const allowed = () => !get('uxJobStep').hidden && !get('appview').hidden && get('appview').style.display!=='none' &&
    !document.body.matches('.r10Hub,.r10Manual,.r399Recovering,.pr') &&
    !get('plkReturn').open && !submit.disabled;
  const emit = step => window.dispatchEvent(new CustomEvent('plk20', {detail:{step}}));
  const el = (tag, id, text = '') => {
    const node = document.createElement(tag);
    if (id) node.id = id;
    node.textContent = text;
    return node;
  };
  function button(id, label, action, cls='ghost') {
    const b = el('button', id, label);
    b.type = 'button';
    b.className = cls;
    b.addEventListener('click', action);
    return b;
  }
  function showAt(target) {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'auto'});
  }
  function issue(index) {
    if (index === 0 && !/^0\d{9}$/.test(phone()))
      return ['phone', 'กรอกเบอร์ 10 หลัก เริ่มด้วย 0 เช่น 0812345678'];
    if (index === 1 && !['m','f'].includes(field('sex'))) return ['sex', 'เลือกเพศของผู้ใช้เบอร์'];
    if (index === 2) {
      if (!field('dd')) return ['dd','เลือกวันที่เกิด'];
      if (!field('mm')) return ['mm','เลือกเดือนเกิด'];
      if (!field('yy')) return ['yy','เลือกปีเกิด'];
      const d = +field('dd'), m = +field('mm') - 1, y = +field('yy') - 543;
      const date = new Date(Date.UTC(y, m, d));
      if (date.getUTCMonth() !== m || date.getUTCDate() !== d)
        return ['dd', 'วันที่นี้ไม่มีในปฏิทิน ตรวจวัน เดือน และปีอีกครั้ง'];
      if (date.getTime() > Date.now()+7*3600000) return ['yy','วันเกิดยังมาไม่ถึง ตรวจปี พ.ศ. หรือ ค.ศ. อีกครั้ง'];
    }
    if (index === 3 && !get('notime').checked) {
      if (!field('hh')) return ['hh','เลือกชั่วโมง หรือเลือก “ไม่ทราบเวลาเกิด”'];
      if (!field('mi')) return ['mi','เลือกนาที หรือเลือก “ไม่ทราบเวลาเกิด”'];
    }
    if (index === 4 && !field('prov')) return ['prov','เลือกจังหวัดที่เกิด'];
    return null;
  }
  function firstIssue() {
    for (let i=0; i<last; i++) if (issue(i)) return i;
    return last;
  }

  let index = -1, correcting = false, fromHome = false, badField, priorInvalid;
  const start = button('egStart', 'พาฉันกรอกทีละข้อ', startGuide);
  start.classList.add('noprint');
  start.setAttribute('aria-controls', 'egHead');
  const head = el('section', 'egHead'), count = el('span', 'egCount'), progress = el('progress','egProgress');
  progress.max = steps.length;
  progress.setAttribute('aria-labelledby','egCount');
  const title = el('h2','egQuestion'), hint = el('p','egHint');
  title.tabIndex = -1;
  head.append(count, progress, title, hint);
  const error = el('p','egError');
  error.setAttribute('role','alert');
  const next = button('egNext','ถัดไป', advance, 'primary');
  const controls = el('div','egControls');
  const back = button('egBack','ย้อนกลับ', () => {
    emit('guide_back');
    if (index === 0 && !correcting) return leave(true);
    if (correcting) { correcting = false; review(); }
    else change(index - 1);
  });
  const full = button('egFull','ใช้แบบกรอกหน้าเดียว', () => leave(true));
  controls.append(back, full);
  const edits = el('div','egEdits');
  for (let i=0; i<last; i++) {
    edits.append(button('', 'แก้'+steps[i][3], () => {
      emit('guide_back'); correcting = true; change(i);
    }));
  }
  const who = el('div','egWho');
  const sessionOnly = button('egGuest', 'กรอกให้คนอื่น ไม่จำข้อมูลเกิดครั้งนี้', () => {
    // Reuse the existing guest action. Preserve the incoming phone and occupation on a fresh form.
    const resume = index;
    const current = field('phone'), job = field('job');
    get('uxOtherPerson').click();
    if (current) {
      get('phone').value = current;
      get('phone').dispatchEvent(new Event('input',{bubbles:true}));
    }
    if (job) {
      get('job').value = job;
      get('job').dispatchEvent(new Event('input',{bubbles:true}));
    }
    change(resume === 1 && !issue(0) ? 1 : 0);
  });
  for (const node of [head, controls, error, next, edits, who, sessionOnly]) {
    node.classList.add('eg-part');
    node.hidden = true;
  }
  anchor.before(start, head);
  form.querySelector('.phtop').after(sessionOnly);
  get('uxReview').before(who);
  get('uxReview').after(edits);
  submit.before(error, next);
  submit.after(controls);

  function clearError() {
    if (badField) {
      if (priorInvalid === null) badField.removeAttribute('aria-invalid');
      else badField.setAttribute('aria-invalid', priorInvalid);
      badField = null;
    }
    error.textContent = '';
    error.hidden = true;
  }
  function displayError(problem) {
    clearError();
    emit('guide_error');
    badField = get(problem[0]);
    priorInvalid = badField.getAttribute('aria-invalid');
    badField.setAttribute('aria-invalid','true');
    error.textContent = problem[1];
    error.hidden = false;
    badField.focus({preventScroll:true});
    badField.scrollIntoView({block:'center'});
  }
  const atHandoff = () => fromHome && index===1 && !correcting && !issue(0);
  const atProfile = () => index===0 || atHandoff();
  function change(n) {
    clearError();
    index = n;
    const [name, help, selector] = steps[n];
    head.hidden = controls.hidden = false;
    next.hidden = n === last;
    count.textContent = 'ข้อ '+(n+1)+' จาก '+steps.length;
    progress.value = n + 1;
    title.textContent = name;
    const handedOff = atHandoff();
    hint.textContent = handedOff ? 'เบอร์ลงท้าย '+phone().slice(-4)+' · '+help : help;
    for (const item of form.children) item.classList.toggle('eg-show',item.matches(selector));
    const offerProfile = atProfile();
    anchor.classList.toggle('eg-show', offerProfile && !get('uxProfile').hidden);
    sessionOnly.hidden = !offerProfile || !get('uxProfile').hidden || Boolean(field('sex') || field('yy'));
    who.hidden = edits.hidden = n !== last;
    who.textContent = n === last ? 'เบอร์ '+phone().replace(/^(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3') +
      (field('nick').trim() ? ' · '+field('nick').trim() : '') : '';
    back.hidden = !correcting && n===0;
    back.textContent = correcting ? 'กลับไปทวนข้อมูล' : handedOff ? 'แก้เบอร์' : 'ย้อนกลับ';
    next.textContent = (correcting || n===last-1) ? 'ทวนข้อมูล' : 'ถัดไป';
    if (n===last) {
      if (document.body.classList.contains('p20Upload'))
        hint.textContent = 'ตรวจข้อมูลแล้วกดวิเคราะห์เบอร์ฟรี เพื่อไปที่ช่องแนบสลิปเดิม ไม่ต้องโอนซ้ำ';
      hint.textContent += get('uxOtherPerson').hidden ? ' ระบบจะไม่จำข้อมูลเกิดครั้งนี้' : ' เว็บจะจำข้อมูลเกิดในเครื่องนี้';
      emit('guide_review');
    }
    title.focus({preventScroll:true});
    head.scrollIntoView({block:'start',behavior:'auto'});
  }
  function review() {
    const first = firstIssue();
    change(first);
    if (first !== last) displayError(issue(first));
  }
  function advance() {
    if (index < 0 || index === last) return;
    const problem = issue(index);
    if (problem) return displayError(problem);
    if (correcting || index === last-1) { correcting = false; review(); }
    else change(index + 1);
  }
  function leave(focus = false) {
    if (index < 0) return;
    clearError();
    index = -1;
    correcting = false;
    form.classList.remove('eg-on');
    document.body.classList.remove('eg-guiding');
    for (const item of form.children) item.classList.remove('eg-show');
    for (const item of form.querySelectorAll('.eg-part')) item.hidden = true;
    who.textContent = '';
    hint.textContent = '';
    fromHome = false;
    start.hidden = !allowed();
    if (focus && !start.hidden) showAt(start);
  }
  function startGuide(auto = false) {
    if (!allowed()) return false;
    if (index < 0) {
      emit('guide_start');
      form.classList.add('eg-on');
      document.body.classList.add('eg-guiding');
      start.hidden = true;
      // Only the original receiver of the fresh, single-use phone/job handoff
      // sets this flag. Never skip for a saved profile, legacy number or URL.
      fromHome = auto===true && query.get('guide')==='1' && !location.hash &&
        !query.has('app') && !query.has('ph') && !document.documentElement.classList.contains('plk-app') &&
        typeof plk10Profile !== 'undefined' && plk10Profile.jobFromHome === true &&
        !issue(0) && get('fromLink')?.dataset.suffix === phone().slice(-4);
      change(fromHome ? 1 : 0);
    } else showAt(title);
    return true;
  }
  window.plkStartGuide = startGuide;
  // Enter on mobile advances one question. Only a reviewed, complete form can
  // reach the original submit handlers, which retain all receipt and quota checks.
  document.addEventListener('submit', event => {
    if (event.target !== form || index < 0) return;
    if (!allowed()) { leave(); return; }
    if (index !== last || firstIssue() !== last) {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (index === last) review(); else advance();
    }
  }, true);
  for (const ev of ['input','change']) form.addEventListener(ev, () => {
    if (index < 0) return;
    if (badField) clearError();
    if (index === last) change(last);
  });
  get('uxUseSaved').addEventListener('click', () => {
    if (atProfile()) queueMicrotask(() => {
      if (atProfile()) change(firstIssue());
    });
  });
  get('uxOtherPerson').addEventListener('click', () => { if (index >= 0) change(0); });
  function sync() {
    if (!allowed()) leave();
    start.hidden = index >= 0 || !allowed();
  }
  document.addEventListener('click', e => {
    if (index >= 0 && e.target.closest('[data-m],[data-go],#frmclr,#memclr,#plkReturn>summary')) leave();
  },true);
  window.addEventListener('hashchange', () => { leave(); sync(); });
  window.addEventListener('pageshow', sync);
  const observer = new MutationObserver(sync);
  for (const [node, attr] of [[document.body,'class'], [get('appview'),'style'], [get('appview'),'hidden'], [get('uxJobStep'),'hidden'],
      [submit,'disabled'], [get('plkReturn'),'open']]) {
    observer.observe(node, {attributes:true,attributeFilter:[attr]});
  }
  sync();
  let once = false;
  try {
    once = sessionStorage.getItem('plk_guide_once') === '1';
    sessionStorage.removeItem('plk_guide_once');
  } catch (_) {}
  if (query.get('guide') === '1' || once) {
    setTimeout(() => {
      if (index < 0 && (!location.hash || location.hash === '#deep399') &&
          !['r','u','d','m','admin'].some(key => query.has(key)) && !get('r10Pass') &&
          !get('r399Code') && !get('h1r') && get('r10Pending').hidden) startGuide(true);
    }, 110);
  }

  // Use only visible, existing free report topics. This adds navigation, never
  // another score calculation, unlock action or new pair interpretation.
  function plainResult() {
    const result = get('result'), panel = result.querySelector('.skfirst .skpanel');
    if (!panel || get('egPlain') || result.querySelector('.smphead')) return;
    const topics = [];
    for (const li of result.querySelectorAll('.skfirst ol.story > li[data-g]')) {
      const detail = li.querySelector('details.sktopic');
      const h = detail?.querySelector('summary h3');
      if (!h || !['g','m','b'].includes(li.dataset.g)) continue;
      topics.push({detail,name:h.textContent.trim(),group:li.dataset.g});
    }
    if (!topics.length) return;
    const box = el('section','egPlain');
    box.className = 'noprint';
    box.setAttribute('aria-labelledby','egBriefTitle');
    box.append(el('h3','egBriefTitle','อยากอ่านเรื่องไหนก่อน'));
    for (const [code,label] of [['g','จุดเด่น'],['b','ควรระวัง'],['m','ปานกลาง']]) {
      const choices = topics.filter(t => t.group===code);
      if (!choices.length) continue;
      const line = el('div');
      line.append(el('b','',label));
      for (const item of choices) {
        const b = button('', item.name, () => {
          item.detail.open = true;
          showAt(item.detail.querySelector('summary'));
        });
        b.setAttribute('aria-label','อ่านเรื่อง'+item.name+' กลุ่ม'+label);
        line.append(b);
      }
      box.append(line);
    }
    const words = el('details');
    words.append(el('summary','','คะแนนและคำว่า “ผูกดวง” หมายถึงอะไร'),
      el('p','','ผูกดวงคือใช้วัน เวลา และสถานที่เกิดมาเทียบกับเบอร์ของคุณ ลัคนาคือจุดเริ่มต้นในการอ่านดวง ถ้าจำเวลาเกิดไม่ได้ ผลส่วนที่อิงเวลาจะเป็นค่าประมาณ'),
      el('p','','คะแนนเต็ม 1,000 บอกภาพรวม ส่วนเปอร์เซ็นต์ใช้เทียบแต่ละเรื่อง เช่น เรื่องงานหรือเรื่องเงิน เป็นแนวทางตามความเชื่อ ไม่ได้รับประกันผล'));
    box.append(words);
    (panel.parentElement.querySelector('.sksay') || panel).after(box);
  }
  document.addEventListener('plk-stage', e => {
    if (e.detail !== 'analysis_complete') return;
    if (index >= 0) { leave(); emit('guide_done'); }
    queueMicrotask(plainResult);
  });
})();
