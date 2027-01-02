// Use the same public quick reading, vocabulary and career preview as the homepage.
// The detached fragment never enters the DOM or the paid reporting flow.
(() => {
  'use strict';
  const links = Object.freeze({
    birth:'/palangtuaylek.html', compare:'/palangtuaylek.html?m=cmp', report:'/palangtuaylek.html#return-report',
    deep:'/palangtuaylek.html#deep399', sample:'/palangtuaylek.html#sample399',
    stock:'/palangtuaylek.html#stock', consign:'/palangtuaylek.html#consign',
    club:'https://young-mud-5850.lionizev.workers.dev/', policy:'/palangtuaylek.html#policy',
    line:'https://lin.ee/TJ05Mnd', daily:'/daily.html', compat:'/compat.html#love',
    nameCompat:'/compat.html#name', palm:'/palm.html', name:'/sv-name.html', biz:'/sv-biz.html',
    rk:'/sv-rk.html', love:'/sv-love.html', pin:'/palangtuaylek.html?m=pin', today:'/sv-today.html',
    baby:'/sv-baby.html', shop:'/sv-shop.html', dir:'/sv-dir.html', chong:'/sv-chong.html',
    annual:'/duang.html#s-time', year2570:'/duang.html#s-y2570', chong2570:'/chong-2570.html',
    feng:'/fs-2570.html', plate:'/sv-plate.html', house:'/sv-house.html', bank:'/sv-bank.html',
    idcard:'/sv-idcard.html', pair:'/lek.html', horoscope:'/duang.html', ebook:'/ebook.html',
    wallpaper:'/wallpaper.html', faq:'/faq.html', jobs:'/bt-jobs.html', discover:'/discover.html', privacy:'/privacy.html'
  });
  const digits = value => String(value).replace(/[๐-๙]/g, c => String(c.charCodeAt(0) - 3664));
  const phoneOf = value => {
    const phone = digits(value).replace(/[\s().-]/g,'').replace(/^\+?66(\d{9})$/, '0$1');
    if (!/^0\d{9}$/.test(phone)) throw new TypeError('กรอกเบอร์ให้ครบ 10 หลัก');
    return phone;
  };
  const jobOf = value => {
    const text = String(value || '').trim();
    if (text && (text.length > 80 || !/^[ก-๙a-zA-Z0-9 .,\/&()-]+$/.test(text))) {
      throw new TypeError('กรุณาเลือกกลุ่มอาชีพที่ใกล้เคียง');
    }
    return text;
  };
  const textAt = (node, selector) => node.querySelector(selector)?.textContent.trim() || '';
  async function lookup(type, value) {
    const key = digits(value).trim();
    if (!(type === 'p' ? /^\d{2}$/ : /^\d{1,2}$/).test(key)) return null;
    const table = (await window.PLKQuickRead.load())[type];
    const entry = table[type === 's' ? String(Number(key)) : key];
    if (!Array.isArray(entry)) return null;
    const [grade,title,detail,tail] = entry;
    return {grade,title,detail,tail:tail || ''};
  }
  // build() calculates the simulated score asynchronously. Observe that single
  // calculation instead of running a second simulation or estimating the score.
  function renderedScore(fragment) {
    return new Promise(resolve => {
      const observer = new MutationObserver(check);
      const timeout = setTimeout(() => finish(null), 7000);
      function finish(score) {
        observer.disconnect();
        clearTimeout(timeout);
        resolve(score);
      }
      function check() {
        const value = textAt(fragment,'.rough-num strong').replace(/,/g,'');
        if (!value) finish(null);
        else if (/^\d+$/.test(value)) finish(Number(value));
      }
      observer.observe(fragment, {childList:true,subtree:true,characterData:true});
      check();
    });
  }
  function positions(fragment) {
    const rows = Array.from(fragment.querySelectorAll('.duo > div'), node => ({
      pair:textAt(node,'.reading strong'), name:textAt(node,'b'), grade:textAt(node,'.grade'),
      title:textAt(node,'.pair-label span'), detail:textAt(node,'p')
    }));
    for (const node of fragment.querySelectorAll('.pairs .row')) {
      const title = textAt(node.parentElement,'p b');
      rows.push({pair:textAt(node,'.pair-number'),name:textAt(node,'strong'), grade:textAt(node,'.grade'),
        title,detail:textAt(node.parentElement,'p').slice(title.length).trim()});
    }
    const sum = rows.length > 15 ? rows.pop() : null;
    if (rows.length !== 15 || rows.some(row => !row.grade || !row.name || !row.pair)) {
      throw new Error('กรุณาอ่านผลจากช่องเช็กเบอร์โดยตรง');
    }
    return {rows,sum};
  }
  function summarize({rows,sum,score,groups}, job, focus) {
    const byName = name => rows.find(item => item.name.includes(name));
    const spend = rows[0], character = rows[1], work = byName('การงาน'), income = byName('รายได้');
    const focusRows =
      /love|ความรัก|คู่ครอง|แฟน/.test(focus) ? [byName('คู่ครอง'),character] :
      /money|รายได้|เก็บเงิน|การเงิน|เข้าเงิน|ค้าขาย|หมุนเงิน|รายจ่าย/.test(focus) ? [income,spend,byName('ทางเข้าของทรัพย์')] :
      /work|อาชีพ|งาน|ธุรกิจ/.test(focus) ? [work,income,byName('ผู้ใหญ่')] :
      /luck|โชค/.test(focus) ? [byName('โชคลาภ'),byName('ทรัพย์สิน')] :
      /trouble|อุปสรรค|เคราะห์|ปัญหา/.test(focus) ? [byName('อุปสรรค'),byName('ทางเข้าของปัญหา')] :
      /character|นิสัย|ตัวตน/.test(focus) ? [character,byName('ภาพลักษณ์')] :
      /sum|ผลรวม/.test(focus) ? [sum,spend] :
      job ? [work,income] : [spend,character];
    const parts = [];
    if (score !== null) parts.push('คะแนนเบื้องต้นจากดวงจำลอง '+score+'/1,000');
    if (sum && !focusRows.includes(sum)) parts.push('ผลรวม '+sum.pair+' · '+sum.grade);
    const lines = [parts.join(' · ')];
    for (const item of focusRows.filter(Boolean)) {
      lines.push((item===sum?'ผลรวม':item.name)+' '+item.pair+' · '+item.grade+' · '+item.title);
    }
    for (const group of groups) lines.push(group.label.split(' /')[0]+' · '+group.rows.map(row=>row.pair+' '+row.tag).join(' / '));
    if (job && !groups.length) lines.push('ยังเทียบอาชีพไม่ได้ ลองเลือกกลุ่มอาชีพจากหน้าเช็กเบอร์');
    return lines.filter(Boolean).join('\n');
  }
  async function read(value, occupation, focus = '') {
    const phone = phoneOf(value), job = jobOf(occupation), quick = window.PLKQuickRead;
    const fragment = quick.build(phone, await quick.load(), true);
    const {rows,sum} = positions(fragment);
    const score = await renderedScore(fragment);
    let groups = [], unknown = [];
    if (job && score !== null) {
      try { ({groups,unknown} = (await quick.getEngine()).plkWorkPreview(phone,job)); }
      catch (_) { /* The free pair reading still works if career preview is unavailable. */ }
    }
    const result = {phone,rows,sum,score,groups,unknown};
    result.summary = summarize(result,job,focus);
    if (groups.length && unknown.length) result.summary += '\nแสดงเฉพาะกลุ่มอาชีพที่ระบบรู้จัก';
    return result;
  }
  async function show(value, occupation) {
    const phone = phoneOf(value), job = jobOf(occupation);
    const form = document.getElementById('qk');
    for (const [id,text] of [['qkn',phone],['workInput',job]]) {
      const field = document.getElementById(id);
      field.value = text;
      field.dispatchEvent(new Event('input',{bubbles:true}));
    }
    if (form.requestSubmit) form.requestSubmit();
    else form.querySelector('[type="submit"]').click();
    await window.PLKQuickRead.load();
    return !document.getElementById('qko').hidden;
  }
  // Use the same one-time profile as the free form for every analysis link.
  function handoff(value, occupation) {
    try {
      const phone=value?phoneOf(value):'';
      const job=occupation||window.PLKQuickRead.occupationFor(phone);
      return window.PLKQuickRead.handoff(phone,job);
    }catch(_){window.PLKQuickRead.clearHandoff();return false;}
  }
  window.PLKRead = Object.freeze({read,show,handoff,links,
    readPair:pair => lookup('p',pair), readSum:sum => lookup('s',sum)});
})();

// Read-only adapter for the site's public stock.json. Keep payment and ownership checks on the existing stock page.
(() => {
  'use strict';
  const digits = v => String(v ?? '').replace(/[๐-๙]/g, d => d.charCodeAt(0)-3664).trim();
  const number = v => v == null || v === '' ? null : Number(digits(v).replace(/,/g, ''));
  const list = v => (Array.isArray(v) ? v : [v]).map(digits).filter(Boolean);
  const network = value => {
    const v = String(value || '').trim();
    return /ais|เอไอเอส/i.test(v) ? 'AIS' : /true|ทรู/i.test(v) ? 'True' :
      /dtac|ดีแทค|ดีแท็ก/i.test(v) ? 'Dtac' : /\bnt\b|เอ็นที|เอ็น ที|mynt/i.test(v) ? 'NT' : '';
  };
  async function read(url, timeout, counter = false) {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), timeout);
    try {
      const res = await fetch(url, {cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer', signal:control.signal});
      if (counter && res.status === 404) return {value:0};
      if (!res.ok) throw new Error('stock unavailable');
      return await res.json();
    } finally { clearTimeout(timer); }
  }
  let pending;
  function inventory() {
    if (!pending) pending = read('/stock.json', 8000).finally(() => { pending = null; });
    return pending;
  }
  // The existing stock page tracks online reservations in addition to row[4].
  // Check only the public catalog listings being shown, never phone numbers from the chat.
  const recent = new Map();
  let requests = [];
  async function reservation(phone) {
    const now = Date.now(), entry = recent.get(phone);
    if (entry && now - entry.when < 12000) return entry.value;
    requests = requests.filter(t => now - t < 11000);
    if (requests.length >= 12) return null;
    requests.push(now);
    const value = read('https://abacus.jasoncameron.dev/get/palangtuaylek-lionizev/rsv-' + phone, 2800, true)
      .then(j => j && /^\d+$/.test(String(j.value)) ? +j.value : null).catch(() => null);
    recent.set(phone, {when:now,value});
    return value;
  }
  function product(row, phone, price) {
    const net = String(row[2] || ''), note = String(row[3] || '');
    const carrier = network(net), plan = /รายเดือน/.test(net) ? 'monthly' : /เติมเงิน/.test(net) ? 'prepaid' : '';
    const fee = number(note.match(/เดือนละ\s*([\d,]+)/)?.[1]);
    const months = number(note.match(/สัญญา\s*(\d+)\s*เดือน/)?.[1]);
    const from = /เริ่มต้น/.test(note), consigned = /ฝากขาย/.test(note);
    const terms = plan === 'monthly' ? 'รายเดือน · ' +
      (fee ? (from ? 'เริ่มต้น ' : '') + fee.toLocaleString('th-TH') + ' บาท/เดือน' : 'สอบถามค่าแพ็กเกจ') +
      (months ? ' · สัญญา ' + months + ' เดือน' : ' · ตรวจสอบสัญญาก่อนซื้อ') :
      plan === 'prepaid' ? 'เติมเงิน' : 'สอบถามประเภทซิม';
    return {phone, price, carrier, plan, fee, months, from, consigned, terms:terms+(consigned?' · ฝากขาย':''),
      url:'/palangtuaylek.html#buy-' + phone};
  }
  // Compare only labels from the existing free readers. No score is computed or changed.
  // Every group of 36 rows in the catalog's price order is independent, so paging
  // through a large result set never runs the analysis on the whole inventory.
  const batchSize = 36;
  const goals = {
    money:['การเงิน','รายได้','ค่าใช้จ่าย','ทางเข้าของทรัพย์'],
    work:['การงาน','การงาน','รายได้','ผู้ใหญ่'],
    love:['ความรัก','คู่ครอง','ตัวตน'],
    luck:['โชคลาภ','โชคลาภ','ทรัพย์สิน'],
    character:['นิสัย','ตัวตน','ภาพลักษณ์'],
    trouble:['ข้อควรระวัง','อุปสรรค','ทางเข้าของปัญหา'],
    sum:['ผลรวม','ผลรวม','ค่าใช้จ่าย']
  };
  function goalRows(quick, data, phone, goal) {
    const {duo,list} = quick.build(phone,data,'positions');
    const rows = [...duo.children, ...list.querySelectorAll('.row')];
    return goal.slice(1).map(name => {
      const label = name === 'ผลรวม' ? 'ภาพรวมชีวิตระยะยาว' : name;
      const r = rows.find(n => n.querySelector(':scope > b:not(.pair-number), :scope > strong')?.textContent.includes(label));
      const grade = r.querySelector('.grade');
      return {name, pair:r.querySelector('.reading strong, .pair-number').textContent,
        label:grade.textContent, good:grade.classList.contains('good'), warn:grade.classList.contains('warn')};
    });
  }
  async function attempt(fn) {
    let timer;
    try {
      return await Promise.race([Promise.resolve().then(fn), new Promise(ok => {timer=setTimeout(()=>ok(null),4800);})]);
    } catch { return null; }
    finally { clearTimeout(timer); }
  }
  async function rank(matches,pos,q) {
    if (q.match !== true || pos >= matches.length || !(q.job || q.focus)) return null;
    const start = Math.floor(pos / batchSize)*batchSize, group = matches.slice(start,start+batchSize);
    const quick = window.PLKQuickRead;
    const requestedJob = typeof q.job === 'string' && /^[ก-๎a-zA-Z .,\/&()-]{1,80}$/.test(q.job) ? q.job.trim() : '';
    const goal = Object.prototype.hasOwnProperty.call(goals,q.focus) ? goals[q.focus] : null;
    const [engine,data] = await Promise.all([
      requestedJob ? attempt(()=>quick.getEngine()) : null,
      goal ? attempt(()=>quick.load()) : null
    ]);
    let job = '', focus = '', missing = false, jobs, labels;
    // Discard an incomplete dimension for the entire batch. Fallback keeps the original price order.
    if (engine) try {
      jobs = group.map(({item}) => {
        const p = engine.plkWorkPreview(item.phone,requestedJob);
        if (!p.groups.length || p.groups.some(g=>g.rows.length!==3)) throw Error('missing occupation');
        if (p.unknown?.length) missing=true;
        const all=p.groups.flatMap(g=>g.rows);
        const exact=all.filter(row=>row.tag==='ตรงกลุ่ม'), conflicts=all.filter(row=>row.tag==='ขัดกับงาน');
        const where=rows=>rows.map(t=>t.name+' '+t.pair).join(' · ');
        const detail=p.groups.length>1?'จุด':'ตำแหน่ง';
        return {exact:exact.length, conflicts:conflicts.length,
          text:'ตรงกลุ่มงาน '+exact.length+' จาก '+all.length+' '+detail+(exact.length && !goal?' · '+where(exact):'')+
          (conflicts.length?' · ขัดกับงานที่'+where(conflicts):'')};
      });
      job = requestedJob;
    } catch { jobs=null; }
    if (data) try {
      labels = group.map(({item}) => {
        const rows=goalRows(quick,data,item.phone,goal);
        return {good:rows.filter(r=>r.good).length, warn:rows.filter(r=>r.warn).length,
          text:'คำอ่านเบื้องต้น · '+rows.map(r=>r.name+' '+r.pair+' '+r.label).join(' · ')};
      });
      focus = q.focus;
    } catch { labels=null; }
    const active=!!(job||focus), partial=group.length<matches.length;
    const note = [q.job&&!job?'ยังเทียบอาชีพไม่ได้':missing?'เทียบเฉพาะกลุ่มงานที่รู้จัก':'',
      q.focus&&!focus?'ยังเทียบด้านที่เลือกไม่ได้':''].filter(Boolean).join(' · ');
    const parts = [job?'อาชีพ'+job:'',focus?'ด้าน'+goal[0]:''].filter(Boolean);
    const scope = !partial ? group.length+' เบอร์ที่ตรงเงื่อนไข' : start===0 ?
      group.length+' เบอร์แรกตามค่าซิมจากต่ำไปสูง' : 'กลุ่มลำดับ '+(start+1)+'–'+(start+group.length)+' ตามค่าซิม';
    const message = [note,active?'ผมดู '+scope+' โดยเทียบ'+parts.join('และ')+' ยังไม่รวมวันเกิดครับ':'เรียงตามค่าซิมจากต่ำไปสูงครับ'].filter(Boolean).join(' · ');
    if (active) {
      group.forEach((entry,i)=>{
        entry.fit=jobs?.[i]; entry.goal=labels?.[i];
        entry.item.reason=[entry.fit?.text,entry.goal?.text].filter(Boolean).join('\n');
      });
      // Stable sort keeps the existing price, consignment, fee and phone order as tie-breaker.
      group.sort((a,b)=>(job && (a.fit.conflicts-b.fit.conflicts || b.fit.exact-a.fit.exact)) ||
        (focus && (b.goal.good-a.goal.good || a.goal.warn-b.goal.warn)) || 0);
      matches.splice(start,group.length,...group);
    }
    return {active, job, focus, message, sample:group.length, start, partial, limit:batchSize};
  }
  async function search(q = {}) {
    const rows = await inventory();
    if (!Array.isArray(rows) || !rows.length) throw new Error('stock unavailable');
    const min = number(q.min), max = number(q.max), sum = number(q.sum), fee = number(q.fee), months = number(q.months);
    const exclude = list(q.exclude), include = list(q.include), suffix = digits(q.suffix), prefix = digits(q.prefix);
    const net = network(q.carrier), matches = [], seen = new Set();
    let local = {};
    try { local = JSON.parse(localStorage.getItem('plk_rsv')) || {}; } catch {}
    for (const row of rows) {
      if (!Array.isArray(row) || !/^0[\d -]{9,14}$/.test(row[0])) continue;
      const phone = row[0].replace(/[ -]/g, ''), price = number(row[1]);
      if (!/^0\d{9}$/.test(phone) || seen.has(phone)) continue;
      seen.add(phone);
      const reset = +row[5] || 0;
      if (+(row[4] ?? 0) !== 0 || +local[phone] > reset || !(Number.isSafeInteger(price) && price > 0)) continue;
      if ((min != null && price < min) || (max != null && price > max) ||
          !phone.endsWith(suffix) || !phone.startsWith(prefix) ||
          exclude.some(d => phone.includes(d)) || !include.every(d => phone.includes(d)) ||
          (sum != null && [...phone].reduce((a,b) => a + +b, 0) !== sum)) continue;
      const item = product(row, phone, price);
      if ((q.plan && q.plan !== item.plan) || (q.carrier && (!net || net !== item.carrier))) continue;
      if (fee != null && (item.fee == null || item.fee > fee)) continue;
      if (months != null && (item.months == null || item.months > months)) continue;
      matches.push({item,reset});
    }
    if (!seen.size) throw new Error('invalid stock');
    matches.sort((a,b) => a.item.price - b.item.price || a.item.consigned - b.item.consigned ||
      (a.item.fee || 0) - (b.item.fee || 0) || a.item.phone.localeCompare(b.item.phone));
    const items = [];
    let pos = Math.max(0, Math.floor(+q.offset || 0)), reserved = 0;
    const ranking = await rank(matches,pos,q);
    const end = ranking ? ranking.start + ranking.sample : matches.length;
    for (let round = 0; round < 3 && items.length < 3 && pos < end; round++) {
      const page = matches.slice(pos, Math.min(end,pos + 3 - items.length));
      const statuses = await Promise.all(page.map(o => reservation(o.item.phone)));
      page.forEach(({item,reset},i) => {
        if (statuses[i] != null && statuses[i] > reset) reserved++;
        else items.push({...item, verified:statuses[i] != null});
      });
      pos += page.length;
    }
    // total describes matching rows, not an assertion all remaining pages are currently unreserved.
    return {items, ranking, total:matches.length - reserved, hasMore:pos < matches.length, nextOffset:pos,
      unverified:items.some(i => !i.verified)};
  }
  window.PLKStock = Object.freeze({search});
})();

;(() => {
'use strict';
// On-device Thai intent model. Weighted k-nearest examples over TF-IDF character n-grams.
// The training set includes the site's own FAQ. User input never updates the model.
function thaiModel(faq) {
  const samples = {
    phone:'วิเคราะห์เบอร์|อยากให้ช่วยอ่านเบอร์โทร|เช็กเบอร์ฟรี|เชคเบอให้ที|ดูเบอร์โทรศัพท์|ดูเบอร์เก่าให้หน่อย|เบอร์นี้ดีไหม|เบอร์ที่ใช้อยู่เข้ากับงานไหม|ดูเบอร์เดิม|ตรวจเลขมือถือ|ดูคะแนนเบอร์|ดูพลังเบอร์|เบอร์ปัจจุบัน|เช็คเบอร์โทรศัพย์|ใช้เบอร์นี้ดีมั้ย|เชคเบอร์มงคล',
    compare:'เปรียบเทียบเบอร์|เทียบเบอร์ให้หน่อย|เทียบสองเบอร์|เบอร์ไหนดีกว่ากัน|ช่วยเลือกจากสองเบอร์|ควรใช้เบอร์แรกหรือเบอร์สอง|อันไหนเหมาะกว่า|เทียบให้ดูหน่อย|เบอร์ไหนคะแนนสูงกว่า|เทียบสามเบอร์',
    stock:'หาเบอร์ใหม่|ค้นหาซิม|อยากซื้อเบอร์|ขายเบอร์ไหม|มีเบอร์มงคลอะไรบ้าง|ช่วยคัดเบอร์|มีเบอร์ถูกๆไหม|เลือกเบอร์ให้หน่อย|อยากเปลี่ยนเบอร์|อยากได้ซิมเติมเงิน|หาเบอร์มงคลในงบ|ดูเบอร์ในสต็อก|หาเบอในงบ|ขอเบอร์ที่เหมาะกับงาน|แนะนำเบอร์ให้ที|เบอร์ราคาประหยัด|อยากได้เบอสวยๆ|สนใจซิม',
    recover:'เปิดรายงานเดิม|จ่ายเงินไปแล้ว|โอนแล้วผลยังไม่ขึ้น|ซื้อรายงานไปแล้วเปิดดูไม่ได้|เปลี่ยนเครื่องดูผลเก่ายังไง|ลืมรหัสเปิดผล|แนบสลิปแล้ว|กู้สิทธิ์|ผลหาย|ดูประวัติการซื้อ|จ่ายแล้วไม่เห็นผล|ขอรหัสใหม่|ลูกค้าเก่า|เคยจ่ายเงิน|ลืมรหัสปลดล็อค|ปลดล็อกไม่ได้|เว็บเด้งออกหลังจ่ายเงิน',
    report:'รายงานเจาะลึก|วิเคราะห์ละเอียด|บริการราคาเท่าไหร่|ค่าบริการ|แบบฟรีกับเสียเงิน|399 ได้อะไร|ซื้อรายงาน|ขอตัวอย่างผล|ต้องจ่ายเงินไหม|เช็กฟรีได้กี่ครั้ง|อยากดูแบบละเอียด|ค่าใช้จ่ายเท่าไหร่',
    line:'คุยกับคน|คุยกับอาจารย์|อยากปรึกษาผู้เชี่ยวชาญ|ขอไลน์|ติดต่อแอดมิน|คุยกับเจ้าของเพจ|อยากคุยกับคนจริง|ขอช่องทางติดต่อ|ขอติดต่อทางไลน์|ขอพบอาจารย์|ขอไอดีไลน์|อยากให้คนดูให้',
    plan:'ร้อยเรียงเบอร์|อาจารย์วางเบอร์ให้ได้ไหม|วางเลขเฉพาะตัว|จัดหาเบอร์ให้พร้อมใช้|ขออาจารย์จัดให้|ให้ช่วยออกแบบเบอร์',
    pair:'ความหมายตัวเลข|คู่เลขนี้ดีมั้ย|เลขท้ายหมายถึงอะไร|ดูคู่เลข|ดูผลรวม|แปลความหมายคู่เลข|อยากรู้ความหมายเลขคู่',
    birth:'เทียบดวงกับเบอร์|เบอร์นี้เหมาะกับวันเกิดไหม|ดูเบอร์ตามวันเกิด|เทียบเบอร์กับดวง|เทียบพื้นดวง|ผูกดวงกับเบอร์|เช็คเบอร์ตามวันเกิด',
    name:'ดูชื่อ|วิเคราะห์ชื่อจริงนามสกุล|เปลี่ยนชื่อใหม่|ชื่อผมดีไหม|เช็คชื่อมงคล|ตรวจชื่อสกุล|อยากเปลี่ยนนามสกุล',
    biz:'ตั้งชื่อร้าน|ตั้งชื่อบริษัท|วิเคราะห์ชื่อกิจการ|ชื่อร้านมงคล|เช็กชื่อแบรนด์', baby:'ตั้งชื่อลูก|ตั้งชื่อเด็ก|ดูชื่อลูกสาว|หาชื่อให้ลูกชาย',
    plate:'ทะเบียนรถ|วิเคราะห์ป้ายทะเบียน|ดูเลขรถ|เลือกทะเบียนมงคล|ดูป้ายรถยนต์',house:'บ้านเลขที่|ดูเลขบ้าน|เลขที่บ้านดีไหม|เช็กเลขบ้าน',
    shop:'เลขที่ร้าน|ดูเลขห้อง|ห้องเช่าเลขที่', horoscope:'ดูดวง|ดูดวงชะตา|อยากผูกดวง|ดูลัคนา|ดวงปีนี้เป็นอย่างไร',
    today:'สีเสื้อมงคล|วันนี้ใส่สีอะไร|วันนี้ใส่เสื้อสีไหนดี',daily:'ดวงวันนี้|วันนี้ดวงเป็นไง|ดูไพ่รายวัน',
    compat:'เบอร์ของคู่รัก|เทียบเบอร์คู่|เบอร์เจ้านายลูกน้อง|เบอร์หุ้นส่วน', love:'ดูดวงคู่|สมพงษ์กับแฟน|ดูดวงความรักสองคน',
    rk:'หาฤกษ์|ฤกษ์แต่งงาน|ออกรถวันไหนดี|เปิดร้านวันไหนดี|วันขึ้นบ้านใหม่',consign:'อยากฝากขาย|ลงขายเบอร์|เอาเบอร์มาฝากขาย|อยากขายเบอร์ตัวเอง',
    policy:'ซื้อเบอร์ยังไง|ส่งซิมกี่วัน|นโยบายซื้อซิม|วิธีจ่ายเงินซื้อซิม|ลงทะเบียนซิม|รับซิมที่ไหน',
    privacy:'ข้อมูลส่วนตัวปลอดภัยไหม|เก็บข้อมูลไหม|ลบข้อมูลส่วนตัว|เก็บประวัติไหม|ความเป็นส่วนตัว',
    help:'เริ่มตรงไหน|ช่วยอะไรได้บ้าง|ทำอะไรได้|สวัสดี|ขอความช่วยเหลือ|มีอะไรให้ดูบ้าง|ไม่รู้จะเริ่มยังไง'
  };
  const aliases = {
    1:'ตัวเลขมีผลจริงไหม|เชื่อได้ไหม',2:'ทำไมคะแนนสูงแต่ยังไม่ดี|คะแนนเยอะแปลว่าดีไหม',
    3:'เลขกลับกันต่างกันยังไง|คู่เดียวกันอยู่คนละตำแหน่ง',
    4:'ดูแค่สี่ตัวท้ายได้ไหม|ดูเลขท้ายกี่ตัว',5:'ผลรวมดีอย่างเดียวพอไหม|ผลรวมสำคัญไหม',
    7:'อาชีพเกี่ยวอะไรกับเบอร์',8:'ขายออนไลน์ควรดูอะไร|ค้าขายต้องดูเลขตรงไหน|ปิดการขายยาก',
    11:'เก็บเงินไม่อยู่|หาเงินได้แต่เงินรั่ว|รายได้ดีไม่มีเงินเก็บ|เงินเข้ามาแล้วออกหมด',
    13:'จะถูกหวยไหม|เบอร์ไหนทำให้รวยแน่นอน',15:'เบอร์ช่วยให้มีแฟนไหม',
    17:'ใช้หลายเบอร์ได้ไหม|มีสองเบอร์ดูเบอร์ไหน',18:'ต้องเปลี่ยนเบอร์บ่อยไหม|ใช้ได้นานแค่ไหน'
  };
  for (const [id,entry] of Object.entries(faq)) samples['faq'+id]=entry[0]+'|'+(aliases[id]||'');
  const clean = q=>q.toLowerCase().replace(/สวัสดี(?=.+(?:ดู|ถาม|ขอ|ช่วย))|รบกวน|อยากทราบว่า|ช่วย|หน่อย|ได้ไหม|ครับ|ค่ะ|คะ|นะคับ|ด้วยคับ|หน่อยจ้า|ทีครับ|[\s.,!ๆ?]/g,'').replace(/เช็ค|เชค/g,'เช็ก');
  function grams(text){
    const v=new Map();
    for(let n=2;n<=4;n++) for(let i=0;i+n<=text.length;i++){
      const g=text.slice(i,i+n);v.set(g,(v.get(g)||0)+1);
    }
    return v;
  }
  const docs=[], counts=new Map();
  for(const [intent,examples] of Object.entries(samples)){
    for(const raw of examples.split('|')){
      const q=clean(raw); if(q.length<2) continue;
      const vector=grams(q);
      docs.push({intent,vector,q});
      for(const g of vector.keys()) counts.set(g,(counts.get(g)||0)+1);
    }
  }
  function normalize(vector){
    let l=0;
    for(const [g,tf] of vector){
      const x=(1+Math.log(tf))*(1+Math.log((1+docs.length)/(1+(counts.get(g)||0))));
      vector.set(g,x);l+=x*x;
    }
    if(l) for(const [g,x] of vector) vector.set(g,x/Math.sqrt(l));
    return vector;
  }
  docs.forEach(d=>normalize(d.vector));
  return text=>{
    const q=clean(text),v=normalize(grams(q)), ranks=[];
    for(const d of docs){
      let score=0;
      for(const [g,x] of d.vector) score+=x*(v.get(g)||0);
      if(d.q.length>=5 && q.includes(d.q)) score=Math.max(score,0.55+0.4*d.q.length/q.length);
      if(score>.12) ranks.push({key:d.intent,score});
    }
    ranks.sort((a,b)=>b.score-a.score);
    const votes=new Map();
    for(const r of ranks.slice(0,5)) votes.set(r.key,(votes.get(r.key)||0)+r.score**3);
    const key=[...votes].sort((a,b)=>b[1]-a[1])[0]?.[0];
    return ranks.find(r=>r.key===key)||{key:'',score:0};
  };
}
function normalizeInput(text){
  return text.normalize('NFC').replace(/[๐-๙]/g,c=>c.charCodeAt(0)-3664).replace(/[０-９]/g,c=>c.charCodeAt(0)-65296)
    .replace(/[\u200b-\u200f\u2060\ufeff]/g,'').replace(/(?<=\d),(?=\d{3}(?!\d))/g,'').trim().toLowerCase();
}
const getPhones=q=>[...new Set([...q.matchAll(/(?:^|[^0-9])((?:\+?66|0)(?:[.\s()\-]*[0-9]){9})(?!\d)/g)]
  .map(m=>m[1].replace(/\D/g,'').replace(/^66(\d{9})$/,'0$1')))];
const jobs=[
 [/ขายอาหาร|ร้านอาหาร|ร้านกาแฟ|ทำอาหาร|ขายข้าว|ก๋วยเตี๋ยว|พ่อครัว|แม่ครัว|ร้านขนม|คาเฟ่/,'ร้านอาหาร'],
 [/อสังหา|นายหน้า/,'นายหน้าอสังหา'],[/ขายออนไลน์|ขายของออนไลน์|ไลฟ์ขาย|ค้าออนไลน์|ขายของในเน็ต/,'ขายออนไลน์'],
 [/ค้าขาย|แม่ค้า|พ่อค้า|ขายของ|งานขาย|ตัวแทนขาย|เซลล์/,'ค้าขาย'],[/ตำรวจ|ทหาร|รับราชการ|ข้าราชการ/,'ข้าราชการ'],
 [/พนักงานบริษัท|มนุษย์เงินเดือน|ออฟฟิศ|ลูกจ้างบริษัท/,'พนักงานบริษัท'],[/เจ้าของกิจการ|เจ้าของธุรกิจ|ผู้บริหาร/,'เจ้าของกิจการ'],
 [/เสริมสวย|งานบริการ|ความงาม|ช่างผม|สปา|ช่างเล็บ/,'งานบริการ'],[/ทำบัญชี|นักบัญชี|ธนาคาร|ทำงานการเงิน/,'การเงิน'],
 [/ช่าง|ไอที|โปรแกรมเมอร์|วิศวกร/,'ช่าง'],[/แพทย์|หมอ|พยาบาล/,'แพทย์'],[/ครู|อาจารย์สอน|ที่ปรึกษา/,'ครู'],
 [/ฟรีแลน|อาชีพอิสระ/,'ฟรีแลนซ์'],[/เกษตร|ทำสวน|ทำไร่|ทำนา/,'เกษตร'],[/ขับรถ|ขนส่ง|ไรเดอร์|ส่งของ/,'ขนส่ง'],
 [/นักเรียน|นักศึกษา/,'นักเรียน'],[/แม่บ้าน/,'แม่บ้าน'],[/ปล่อยเงินกู้/,'ปล่อยเงินกู้']
];
const focusWords={money:/เก็บเงิน|รายได้|รายจ่าย|เงินเข้า|เงินออก|การเงิน|หมุนเงิน|เงินรั่ว|เงินเก็บ|เรื่องเงิน|ด้านเงิน|ทรัพย์สิน|หาเงิน/,work:/อาชีพ|การงาน|เรื่องงาน|ด้านงาน|ค้าขาย|ยอดขาย|งานขาย|ปิดการขาย|ธุรกิจ|เลื่อนขั้น/,love:/ความรัก|คู่ครอง|แฟน|เสน่ห์|คู่ชีวิต/,luck:/โชค|ลาภ/,character:/นิสัย|ตัวตน|ภาพลักษณ์/,trouble:/อุปสรรค|เคราะห์|จุดอ่อน|ปัญหา|ควรระวัง/,sum:/ผลรวม/};
const focusLabel={money:'การเงิน',work:'การงาน',love:'ความรัก',luck:'โชคลาภ',character:'นิสัย',trouble:'ข้อควรระวัง',sum:'ผลรวม'};
function filters(text,prev){
  const f={...prev};let used=false;
  const assign=(k,v)=>{f[k]=v;used=true;};
  // Scale the entire Thai amount in one pass. Keep phone-pattern digits as strings.
  const units={แสน:100000,หมื่น:10000,พัน:1000,ร้อย:100,สิบ:10,k:1000};
  const words={หนึ่ง:1,นึง:1,สอง:2,ยี่:2,สาม:3,สี่:4,ห้า:5,หก:6,เจ็ด:7,แปด:8,เก้า:9,เอ็ด:1};
  const digit='(?:\\d+(?:\\.\\d+)?|'+Object.keys(words).join('|')+')';
  const minor='(?:[0-9]|ครึ่ง|'+Object.keys(words).join('|')+')';
  const scale='(?:แสน|หมื่น|พัน(?!ธ)|ร้อย(?!เรียง)|k\\b)';
  const compound=new RegExp('(?:'+digit+'\\s*'+scale+'|(?:^|\\s|งบ|ราคา|เกิน|ถึง|ประมาณ|แค่|สัก|ละ|ต่ำกว่า|มี|เหลือ|เป็น|ขอ|ใน|ที่)'+scale+')'+
    '(?:\\s*'+digit+'\\s*(?:'+scale+'|สิบ)){0,4}(?:\\s*'+minor+'(?![0-9]))?', 'gi');
  let q=text.toLowerCase().replace(/(\d)[,，](?=\d{3}(?!\d))/g,'$1')
    .replace(/สิบ(?=พัน|หมื่น|ร้อย)/g,'10')
    .replace(compound,raw=>{
      const start=raw.search(new RegExp(digit+'|'+scale));
      const parts=raw.slice(start).match(new RegExp(digit+'|'+scale+'|สิบ|ครึ่ง','g'));
      let value=0,n=null,last=1;
      for(const part of parts){
        if(units[part]){last=units[part]; value+=(n??1)*last; n=null;}
        else if(part==='ครึ่ง')value+=last/2;
        else n=words[part]??Number(part);
      }
      // พันนึง = 1,000, พันห้า = 1,500, สองพันห้าร้อย = 2,500.
      if(n!==null && !(n===1 && parts.length===2))value+=n<10 ? n*last/10 : n;
      return raw.slice(0,start)+Math.floor(value)+'฿';
    });
  const prepaid=/เติมเงิน|ไม่(?:ต้องการ|เอา|ต้อง|อยาก)?(?:ได้|ใช้|เสีย|จ่าย|มี|ติด)?(?:ค่า|เงิน|แบบ|ซิม)?รายเดือน|ไม่(?:ติด|ผูก)สัญญา/.test(q)&&!/ไม่(?:เอา|อยากได้|ต้องการ)เติมเงิน/.test(q);
  if(/ทุกแบบ|แบบไหนก็ได้|ไม่จำกัดประเภท|ได้ทั้งสองแบบ/.test(q))assign('plan','');
  else if(prepaid)assign('plan','prepaid');
  else if(/รายเดือน|ไม่(?:เอา|อยากได้|ต้องการ)เติมเงิน/.test(q))assign('plan','monthly');
  // A package cap and SIM budget can coexist, in either order.
  q=q.replace(/(?:ค่า(?:โปร|แพ็กเกจ|รายเดือน)|แพ็กเกจ|แพคเกจ|(?:ราย)?เดือนละ|รายเดือน)\s*(?:ละ|ต่อเดือน|เดือนละ)?\s*(?:ไม่เกิน|ต่ำกว่า|ไม่ถึง|สูงสุด)?\s*(\d{2,5})(?!\d)\s*(?:฿|บาท)?|(?:ไม่เกิน|ต่ำกว่า|ไม่ถึง)?\s*\b(\d{2,5})\s*(?:บาท|฿)?\s*(?:\/|ต่อ)เดือน/g,(raw,a,b)=>{
    if(!prepaid){assign('fee',Number(a||b)-(/ต่ำกว่า|ไม่ถึง/.test(raw)?1:0));assign('plan','monthly');}
    return ' ';
  });
  if(f.plan!=='monthly')delete f.fee;
  q=q.replace(/(?:เงินเดือน|รายได้|ค่าแรง|ยอดขาย|กำไร|ขาดทุน)\s*(?:เดือนละ|วันละ|ประมาณ|อยู่ที่)?\s*\d{2,8}\s*(?:฿|บาท)?/g,' ')
    .replace(/(?:ไม่เอา|ไม่อยากได้|ไม่ต้องการ)\s*เบอร์(?:ที่)?มี/g,'ไม่เอา');
  if(/ทุกงบ|ไม่จำกัดงบ|ยกเลิกงบ|เอาทุกราคา/.test(q)){assign('max',null);assign('min',null);}
  const range=q.match(/(?:^|\D)(\d{2,7})\s*(?:฿|บาท)?\s*(?:-|–|ถึง)\s*(\d{2,7})(?!\d)/);
  const amount=q.match(/(?:งบ(?:ประมาณ|ที่มี|มี)?|ไม่เกินงบ|ไม่เกิน|สูงสุด|ราคาซิม|ราคา|จำกัดที่|ลดเหลือ|ลดเป็น|เพิ่มเป็น|มีเงิน|ไม่ถึง|ต่ำกว่า|ค่าซิม)\s*(?:(?:คือ|แค่|เหลือ|เป็น|ที่|ประมาณ|ได้|สัก|ไม่เกิน(?:ราคา|งบ)?|ไม่ถึง|ต่ำกว่า)\s*){0,2}(\d{1,7})(?!\d)/) ||
     q.match(/(?:^|\D)(\d{2,7})\s*(?:บาท|฿|บ\.|พอไหม|พอมั้ย)/) || q.match(/มี\s*(\d{3,7})(?!\d|\s*(?:เบอ|ซิม|คู่|ตัว|งาน|อาชีพ|คน|ปี|ชุด|ราย|อัน|เดือน|ครั้ง|วัน))/) ||
     q.match(/^\s*(\d{3,7})\s*(?:ครับ|ค่ะ|คับ)?$/);
  if(range){assign('min',+range[1]);assign('max',+range[2]);}
  else if(amount){assign('max',+amount[1]-(/ต่ำกว่า|ไม่ถึง/.test(amount[0])?1:0));assign('min',null);}
  if(/ทุกค่าย|ค่ายไหนก็ได้|ไม่จำกัดค่าย/.test(q))assign('carrier','');
  else for(const [net,re] of [['True',/\btrue\b|ทรู/],['AIS',/\bais\b|เอไอเอส/],['Dtac',/\bdtac\b|ดีแทค|ดีแท็ก/],['NT',/\bnt\b|เอ็นที/]])if(re.test(q)){assign('carrier',net);break;}
  if(/เอาเลขไหนก็ได้|ไม่จำกัดเลข|ล้างเงื่อนไขเลข|ยกเลิกเลข/.test(q))for(const k of ['prefix','suffix','include','exclude','sum'])assign(k,null);
  for(const [k,re] of [['suffix',/(?:ลงท้าย|ท้ายเบอร์|เลขท้าย|จบด้วย|ท้าย)\s*(?:ด้วย)?\s*(?:เป็น|เลข|คู่)?\s*(\d{1,7})(?!\d)/],['prefix',/(?:ขึ้นต้น|เริ่มต้นเบอร์|นำหน้า)\s*(?:ด้วย)?\s*(?:เลข)?\s*(0\d{1,4})(?!\d)/],['sum',/ผลรวม\s*(?:เป็น|ได้|เท่ากับ|=)?\s*(\d{1,2})(?!\d)/]]){
    const found=q.match(re);if(found)assign(k,found[1]);
  }
  const specs=/(ไม่มี|ไม่เอา|ไม่ให้มี|ห้ามมี|ตัด|ไม่ต้องมี|เลี่ยง|ยกเว้น|ไม่ชอบ|ห้าม|ไม่อยากได้|ไม่อยากมี|ขอมี|อยากให้มี|ต้องมี|ขอเลข|ให้มี|ชอบเลข|มี)\s*(ตัวเลข|ตัว|เลขคู่|เลข|คู่เลข|คู่)?\s*(\d{1,5}(?:(?:\s*(?:[,，/、]|และ|กับ|หรือ)\s*|\s+)(?:เลข|คู่)?\s*\d{1,2}\b)*)(?!\d)/g;
  for(const m of q.matchAll(specs)){
    const nums=m[3].match(/\d+/g);
    if(!m[2] && (m[1]==='มี'&&nums[0].length>=3 ||
      /^\s*(?:[-–]|เบอ|งาน|อาชีพ|คน|ปี|ชุด|ซิม|บาท|฿|บ\.|ดวง|ราย|อัน|ตัว|เดือน|ตำแหน่ง|ครั้ง|วัน)/.test(q.slice(m.index+m[0].length))))continue;
    const key=/ไม่|ห้าม|ตัด|เลี่ยง|ยกเว้น/.test(m[1])?'exclude':'include';
    assign(key,[...new Set([...(f[key]||[]),...nums])]);
    const other=key==='exclude'?'include':'exclude';if(f[other])f[other]=f[other].filter(n=>!nums.includes(n));
  }
  return {f,used};
}

// Only static actions are allowed. The model has no access to actions, accounts, forms or transactions.
const root=document.getElementById('assistant');
if(!root||!window.PLKRead||!window.PLKQuickRead||!window.PLKStock||window!==top)return;
try{if(sessionStorage.getItem('plk_app')==='1'||location.search.includes('app=1')||document.referrer.startsWith('android-app://'))return;}catch{}
const read=window.PLKRead,L=read.links;
const id=x=>document.getElementById(x);
const input=id('paText'),start=id('paStart'),historyBox=id('paHistory'),reset=id('paReset'),send=id('paSend'),status=id('paStatus'),back=id('paBack');
const number=n=>Number(n).toLocaleString('th-TH');
const format=p=>p.slice(0,3)+'-'+p.slice(3,6)+'-'+p.slice(6);
const masked=p=>p.slice(0,3)+'-•••-'+p.slice(6);
const el=(tag,cls,text)=>{const item=document.createElement(tag);if(cls)item.className=cls;if(text)item.textContent=text;return item;};
const clean=()=>({phones:[],baseline:'',items:[],job:'',focus:'',mode:'',filters:{},next:0,pending:'',stockFit:null,byPrice:false});
let state=clean(),epoch=0,busy=false,opened=false,shown='',classify,expiry;
const faq={"1": ["เบอร์โทรศัพท์มีผลต่อชีวิตจริงหรือไม่", "ตามหลักศาสตร์ตัวเลข เบอร์ไม่ได้สร้างชะตาชีวิตขึ้นมาใหม่ แต่เป็นตัวกระตุ้นพลังของดาวที่มีอยู่แล้วในดวงของคุณ ให้แสดงผลออกมามากขึ้นหรือน้อยลง ดาวที่ถูกกระตุ้นซ้ำทุกวันจะแสดงผลออกมาเป็นนิสัย โอกาส เงิน คนรอบตัว และปัญหา การวิเคราะห์ตัวเลขเป็นศาสตร์ความเชื่อ ใช้ประกอบการตัดสินใจ ไม่ใช่การรับประกันผล"], "2": ["เบอร์คะแนนสูงหมายความว่าดีทุกด้านหรือไม่", "คะแนนรวมเป็นการประเมินภาพรวมตามเกณฑ์ของเว็บนี้ ไม่ได้หมายความว่าทุกด้านดีเท่ากัน ควรอ่านผลวิเคราะห์รายด้านและข้อควรระวังร่วมด้วย"], "3": ["ทำไมคู่เลขดีเหมือนกัน แต่ผลวิเคราะห์ต่างกัน", "ผมไม่ได้ดูคู่เลขอย่างเดียว แต่ดูตำแหน่ง ลำดับ และความสัมพันธ์กับเลขตัวอื่นในเบอร์ร่วมด้วย คู่เลขเดียวกันวางคนละตำแหน่งจึงให้ผลต่างกัน"], "4": ["วิเคราะห์เบอร์โทรศัพท์ต้องดูครบ 10 หลักหรือไม่", "เว็บนี้อ่านโครงสร้างตัวเลขครบทั้ง 10 หลัก ไม่ตัดสินจากเลขท้ายอย่างเดียว"], "5": ["ผลรวมเบอร์โทรศัพท์สำคัญที่สุดหรือไม่", "ผลรวมเป็นองค์ประกอบหนึ่ง ต้องดูร่วมกับคู่เลข ชุดเลข ตำแหน่ง และองค์ประกอบอื่นตามหลักเดิมของเว็บ"], "6": ["ทำไมผลวิเคราะห์จึงบอกว่าเลขบางตัวเหมาะกับพื้นดวงของเรา", "ผลส่วนนี้ขึ้นกับข้อมูลเฉพาะตัวที่คุณกรอก เช่น วันเกิดและเวลาเกิด ถ้าข้อมูลเบื้องต้นไม่พอจะอธิบายเหตุผลเพิ่ม ผมจะบอกข้อจำกัดตามจริง ไม่แต่งคำอธิบายที่ไม่มีข้อมูลรองรับ"], "7": ["เบอร์มงคลต้องเหมาะกับอาชีพด้วยหรือไม่", "ตามศาสตร์ตัวเลข ควรดูความหมายของตัวเลขให้สอดคล้องกับลักษณะงาน ควบคู่กับทักษะและความสามารถจริงของคุณ"], "8": ["คนค้าขายและขายออนไลน์ควรพิจารณาเบอร์อย่างไร", "ดูความหมายด้านการสื่อสาร การเจรจา การบริการ และการจัดการเงิน ส่วนยอดขายจริงยังขึ้นกับสินค้า ราคา การตลาด และการบริหารธุรกิจ"], "9": ["พนักงานบริษัทหรือข้าราชการควรพิจารณาเลขด้านใด", "ดูความหมายด้านความรับผิดชอบ การประสานงาน ความน่าเชื่อถือ และการทำงานกับผู้อื่น เบอร์ไม่สามารถรับประกันการสอบติดหรือการเลื่อนตำแหน่งได้"], "10": ["เจ้าของธุรกิจและผู้บริหารควรดูองค์ประกอบใดของเบอร์", "ดูความหมายด้านการบริหาร การตัดสินใจ การเจรจา และการจัดการทรัพยากร ความสำเร็จของกิจการยังขึ้นกับการบริหารธุรกิจจริงด้วย"], "11": ["ทำไมเบอร์ที่ด้านการเงินดี แต่ยังเก็บเงินไม่อยู่", "คะแนนด้านการเงินตามศาสตร์ตัวเลขไม่ใช่การวัดฐานะการเงินจริง การเก็บเงินขึ้นกับรายได้ รายจ่าย หนี้สิน และพฤติกรรมการใช้เงิน"], "12": ["ดูได้หรือไม่ว่าเงินก้อนจะมาจากทางไหน", "ผลวิเคราะห์อธิบายความหมายของตำแหน่งรายได้และทรัพย์สินตามศาสตร์ตัวเลขได้ แต่ยืนยันแหล่งที่มา จำนวนเงิน หรือเวลาที่จะได้เงินก้อนในอนาคตไม่ได้"], "13": ["เบอร์มงคลช่วยให้ถูกหวยหรือลงทุนได้กำไรหรือไม่", "ไม่มีหลักฐานว่าเบอร์โทรศัพท์ช่วยเพิ่มโอกาสถูกรางวัลหรือรับประกันกำไร ไม่ควรใช้ผลวิเคราะห์เบอร์เป็นเหตุผลในการเพิ่มเงินเดิมพันหรือรับความเสี่ยงในการลงทุน"], "14": ["เบอร์โทรศัพท์ทำให้เครียด ใจร้อน หรืออารมณ์เปลี่ยนไปได้หรือไม่", "ศาสตร์ตัวเลขมีการตีความด้านอารมณ์ แต่ยืนยันไม่ได้ว่าเบอร์โทรศัพท์เป็นสาเหตุของความเครียดหรือพฤติกรรมที่เปลี่ยนไป ควรดูปัจจัยด้านสุขภาพและสภาพแวดล้อมร่วมด้วย"], "15": ["เบอร์มงคลช่วยเรื่องความรักและเสน่ห์ได้หรือไม่", "ตามศาสตร์ตัวเลขมีการตีความเรื่องเสน่ห์และการสื่อสาร แต่เบอร์กำหนดความรู้สึกของคนอื่นไม่ได้ และรับประกันไม่ได้ว่าจะพบคู่ครองหรือแต่งงาน"], "16": ["ผู้ชายและผู้หญิงใช้ชุดเลขเดียวกันได้หรือไม่", "เลขบางตัวให้ผลต่างกันระหว่างผู้ชายกับผู้หญิง เลขบางคู่ให้เสน่ห์กับผู้หญิงแต่ทำให้ผู้ชายอ่อนไหว ผมจึงอ่านคู่เลขตามเพศของเจ้าของเบอร์ ยกเว้นตำแหน่งคู่ครองที่ไม่แยกเพศ ผู้ชายหรือผู้หญิงได้คู่เดียวกันก็อ่านความหมายเดียวกัน"], "17": ["ใช้เบอร์โทรศัพท์หลายเบอร์พร้อมกันได้หรือไม่", "เบอร์หลักคือเบอร์ที่ผูกกับธนาคาร พร้อมเพย์ และไลน์ เป็นเบอร์ที่ส่งผลกับตัวเรามากที่สุด เมื่อเปลี่ยนมาใช้เบอร์ใหม่แล้ว ผมแนะนำให้เลิกใช้เบอร์เก่าให้เด็ดขาด ไม่ใช้สองเบอร์ควบคู่กัน เพราะพลังของสองเบอร์จะดึงกันไปมา เบอร์ใหม่จึงส่งผลได้ไม่เต็มที่"], "18": ["เบอร์มงคลมีวันหมดอายุหรือจำเป็นต้องเปลี่ยนตามวัยหรือไม่", "เบอร์ที่เข้ากับพื้นดวง อาชีพ และช่วงวัย ใช้ต่อเนื่องได้หลายปี แต่ตำแหน่งที่ต้องเน้นเปลี่ยนตามวัย เลขเงินและความทะเยอทะยานที่ดีสำหรับวัยทำงานอาจแรงเกินไปสำหรับเด็ก ส่วนคนอายุ 60 ปีขึ้นไปควรดูตำแหน่งคู่ครองเป็นพิเศษ เมื่ออาชีพหรือช่วงวัยเปลี่ยนจึงควรตรวจเบอร์ใหม่ และไม่ควรเปลี่ยนเบอร์บ่อย"], "19": ["การวิเคราะห์เบอร์ฟรีกับการวิเคราะห์เฉพาะบุคคลต่างกันอย่างไร", "การวิเคราะห์ฟรีช่วยให้เห็นภาพรวม ส่วนบริการเฉพาะบุคคลลงรายละเอียดเพิ่มตามขอบเขตของแต่ละแพ็กเกจ ควรดูรายละเอียดและราคาในหน้าบริการก่อนตัดสินใจ"], "20": ["ข้อมูลส่วนบุคคลที่ใช้วิเคราะห์จะถูกเปิดเผยหรือไม่", "ผมไม่เผยแพร่ข้อมูลที่ระบุตัวคุณได้ รายละเอียดการเก็บ ใช้ และลบข้อมูล ดูได้ในนโยบายความเป็นส่วนตัวของเว็บ"], "21": ["ฝากขายเบอร์กับเว็บนี้ทำอย่างไร", "เปิดหน้าฝากขายเบอร์ เข้าด้วย LINE กรอกชื่อเจ้าของเบอร์ เบอร์โทร และไลน์ครั้งเดียว แล้วใส่เบอร์ ราคาที่อยากได้รับ และค่าย ลงทีละเบอร์ วางหลายเบอร์พร้อมกัน หรืออัปโหลดไฟล์ Excel หรือ CSV ก็ได้ กดยืนยันแล้วเบอร์ขึ้นหน้าสต็อกภายในประมาณ 1 นาที รับเฉพาะเบอร์เติมเงินที่ไม่ติดสัญญาและจดทะเบียนเป็นชื่อผู้ฝาก"], "22": ["ค่าฝากขายเบอร์เท่าไร", "ลองลงฟรี 1 เบอร์ ถ้ามีหลายเบอร์ GOLD 199 บาท ลงขายพร้อมกันได้ 300 เบอร์ GOLD PLUS 499 บาท ได้ 1,000 เบอร์ GOLD PRO 990 บาท ได้ 3,000 เบอร์ ใช้ได้ 30 วัน ไม่หักเงินอัตโนมัติ เมื่อขายได้ คุณได้รับเต็มตามราคาที่แจ้ง ส่วนที่ผมตั้งราคาขายเกินจากนั้นเป็นค่าบริการ ค่าแพ็กเกจไม่ได้รับประกันว่าเบอร์จะขายได้"], "23": ["ฝากขายเบอร์แล้วได้เงินเมื่อไร", "ผู้ซื้อโอนเงินเข้าร้านก่อน พอผู้ซื้อได้ซิมและเปลี่ยนเป็นชื่อผู้ซื้อเรียบร้อย ผมโอนให้คุณเต็มตามราคาที่แจ้ง ระหว่างนั้นซิมอยู่กับคุณจนกว่าจะขายได้"], "24": ["ซื้อเบอร์ฝากขายต่างจากเบอร์ของร้านอย่างไร", "เบอร์ของร้านส่วนใหญ่ซื้อและแนบสลิปในเว็บได้เลย ส่วนเบอร์ฝากขาย ซิมอยู่กับเจ้าของเบอร์ ให้กดสนใจเบอร์นี้แล้วทักไลน์มาก่อน ผมเช็กกับเจ้าของว่าเบอร์ยังอยู่ แล้วค่อยโอนเข้าบัญชีร้าน ไม่ต้องโอนให้เจ้าของเบอร์เอง"]};
const topic=key=>({plan:'service',pair:'number',consign:'service',policy:'service',biz:'name',shop:'house',baby:'name',privacy:'help'}[key]||(/^(phone|stock|line|recover|report|compare|birth|help|plate|name|house)$/.test(key)?key:/^faq/.test(key)?'help':'tools'));
function track(type,key){
  try{window.PLKMetrics?.track(type,topic(key));}catch{}
}
const tools={
  name:['วิเคราะห์ชื่อและนามสกุล','ใช้ชื่อภาษาไทยและวันเกิดของเจ้าของชื่อครับ'],
  baby:['ตั้งชื่อลูก','ดูตัวอักษรนำและชื่อที่เข้ากับวันเกิดลูก ลองได้ฟรี 1 ชื่อครับ'],
  biz:['วิเคราะห์ชื่อร้านหรือบริษัท','ใช้ชื่อภาษาไทย พร้อมวันเปิดกิจการครับ'],
  plate:['วิเคราะห์ทะเบียนรถ','ใส่หมวดตัวอักษรและเลขทะเบียน เช่น 1กข 2345 ไม่ต้องใส่จังหวัดครับ'],
  house:['วิเคราะห์บ้านเลขที่','ใช้เลขบ้านรวมเครื่องหมายทับ เช่น 123/45 แล้วกรอกข้อมูลเจ้าบ้านครับ'],
  shop:['วิเคราะห์เลขที่ร้าน','ใส่เลขร้านหรือห้องเช่าพร้อมข้อมูลเจ้าของกิจการครับ'],
  daily:['ดูดวงวันนี้','เลือกวันเกิดเพื่อดูดวงและไพ่ประจำวันครับ'],
  today:['ดูสีมงคลวันนี้','ดูสีเสื้อและเลขนำโชคประจำวันตามวันเกิดครับ'],
  horoscope:['ดูดวง','กรอกข้อมูลวันเกิดในหน้าดูดวงเพื่อดูผลเฉพาะคุณครับ'],
  annual:['ดูดวงรายปี','ดูจังหวะชีวิตและเรื่องที่อยากเน้นในแต่ละปีครับ'],
  year2570:['ดวงปี 2570','ดูคำอ่านรายเดือนตามวันเกิดครับ'],
  love:['ดูดวงคู่','เตรียมข้อมูลวันเกิดของทั้งสองคนเพื่อเทียบกันครับ'],
  compat:['เทียบเบอร์สองคน','เลือกดูเบอร์คู่รัก หัวหน้ากับลูกน้อง หรือหุ้นส่วนได้ครับ'],
  nameCompat:['เทียบชื่อกับเบอร์','ดูความหมายของชื่อประกอบเบอร์มือถือครับ'],
  palm:['ดูลายมือ','เปิดหน้าดูลายมือเพื่อเลือกภาพจากมือถือครับ'],
  rk:['หาฤกษ์มงคล','เลือกงานที่จะทำ ช่วงเวลา และวันเกิดในหน้าหาฤกษ์ครับ'],
  bank:['ดูเลขบัญชี','อย่าส่งเลขบัญชีในแชต ให้กรอกเฉพาะในเครื่องมือของเว็บครับ'],
  idcard:['ดูเลขบัตรประชาชน','อย่าส่งเลขบัตรในแชต ให้กรอกเฉพาะในเครื่องมือของเว็บครับ'],
  pin:['ดูรหัสมงคล','อย่าพิมพ์รหัสจริงลงในแชตครับ'],
  chong:['ตรวจปีชง','ตรวจตามปีเกิดของคุณครับ'],chong2570:['ปีชง 2570','ดูปีชงทั้ง 12 นักษัตรครับ'],
  dir:['ดูทิศมงคล','ใช้ข้อมูลวันเกิดเพื่อดูทิศตามดวงครับ'],feng:['ฮวงจุ้ยปี 2570','ดูคำแนะนำเรื่องทิศของบ้านในปี 2570 ครับ'],
  club:['เปิดคลับสมาชิก','ตรวจแพ็กเกจและจัดการรายการของคุณจากในคลับครับ'],
  ebook:['อ่านตัวอย่างอีบุ๊ก','ทดลองอ่านเนื้อหาก่อนตัดสินใจได้ครับ'],
  wallpaper:['ดูวอลเปเปอร์','ดูรายละเอียดและราคาก่อนตัดสินใจได้ครับ'],
  discover:['เปิดเครื่องมือทั้งหมด','เลือกหัวข้อหรือค้นหาในคลังบทความและเครื่องมือครับ'],
  jobs:['ดูคู่มืออาชีพ','ดูวิธีพิจารณาเบอร์ให้สอดคล้องกับงานครับ'],
  dream:['เปิดตำราทำนายฝัน','ค้นหาความฝันจากหมวดในตำราครับ','/fan.html'],
  triple:['อ่านความหมายเลข 3 ตัว','ดูความหมายของเลขชุดในบทความครับ','/bt-triples.html'],
  pyramid:['วิธีอ่านพีระมิดเบอร์','ดูขั้นตอนและวิธีอ่านจากบทความของเว็บครับ',document.querySelector('a[href*="pyramid"]')?.getAttribute('href')||L.discover],
  card:['ดูสีนามบัตร','ดูตามพื้นดวงของคุณครับ','/palangtuaylek.html?m=card'],
  logo:['ดูโลโก้มงคล','ดูตามพื้นดวงเจ้าของกิจการครับ','/palangtuaylek.html?m=logo'],
  spack:['ดูแพ็กเปิดร้าน','ดูรายละเอียดการเตรียมเปิดร้านครับ','/palangtuaylek.html?m=spack']
};
const rules=[
 ['recover',/จ่าย.*แล้ว|โอน.*แล้ว|ซื้อ.*(?:แล้ว|ไป|เดิม)|เคยซื้อ|เคยจ่าย|สิทธิ์?เดิม|รายงานเดิม|ผล(?:เดิม|เก่า|หาย)|เปิด(?:ดู)?(?:ผล|รายงาน)?ไม่ได้|กู้คืน|คืนเงิน|รหัส(?:เปิด|ปลด|หาย)|ลืมรหัส|ลืมโค้ด|ไม่ได้(?:รับ)?รหัส|ยังไม่ได้รหัส|จ่ายไปละ|จ่ายไปแ[ลร]้?ว|เปิดรีพอร์ตเก่า|เปิดรายงานเก่า|เปิดผลเก่า|ดูผลเก่า|สลิป|ตรวจยอด|เปลี่ยน(?:มือถือ|เครื่อง)|ลูกค้าเก่า|ปลดล็อ[กค](?:ไม่|หาย)/],
 ['privacy',/ข้อมูลส่วนตัว|นโยบายความเป็นส่วนตัว|ส่วนบุคคล|เก็บข้อมูล|ลบข้อมูล/],
 ['bank',/เลขบัญชี|เบอร์บัญชี/],['idcard',/บัตรประชาชน/],['pin',/รหัสมงคล|รหัสล็อก|รหัสหน้าจอ|รหัส.*atm/],
 ['plan',/ร้อยเรียง|ออกแบบเบอร์|วางเบอร์|วางเลข|จัดหาเบอร์|ให้(?:อาจารย์|อจ\.).*(?:จัด|วาง|เลือก|หา)เบอร์/],
 ['line',/คุย.*(?:คน|อาจารย์|แอดมิน)|ปรึกษา.*(?:คน|อาจารย์|เจ้าของ)|อยากให้อาจารย์|ติดต่อ|แอดมิน|ทักไลน์|ขอไลน์|^ไลน์$|\bline\b/],
 ['policy',/วิธีซื้อ|ส่งซิม|รับซิม|ลงทะเบียนซิม|ซื้อซิมยังไง|ซื้อเบอร์ยังไง|ชำระอย่างไร|ค่าส่ง/],
 ['club',/สมัครสมาชิก|คลับ|โกลด์|gold/],
 ['report',/เจาะลึก|รายงาน|ซื้อ\s*399|^399$|เลือกแพ็กเกจ|ค่า(?:บริการ|วิเคราะห์|ตรวจ)|แบบละเอียด|ตัวอย่างผล|399\s*(?:ได้|ดู|คือ|คุ้ม|ต่าง|บาทได้)|ต้องจ่ายเงินไหม|เสียเงินไหม|ราคาแพ็กเกจ/],
 ['nameCompat',/ชื่อกับเบอร์|เบอร์กับชื่อ/],['compat',/เทียบเบอร์คู่|เบอร์.*(?:กับแฟน|หุ้นส่วน|ลูกน้อง)|เบอร์คู่รัก/],
 ['biz',/ชื่อ(?:ร้าน|กิจการ|บริษัท|ธุรกิจ|แบรนด์)/],['baby',/ชื่อ(?:ให้)?(?:ลูก|เด็ก|บุตร)/],
 ['name',/เปลี่ยนชื่อ|ตรวจชื่อ|ชื่อจริง|วิเคราะห์ชื่อ|เช็?[คก]ชื่อ|ชื่อ(?:ผม|ฉัน|เรา)|นามสกุล|ดูชื่อ|ชื่อมงคล/],
 ['plate',/ทะเบียน(?:รถ|มงคล|มอเตอร์ไซค์)|ป้ายรถ|ทะเบียน\s*\d/],['house',/บ้านเลขที่|เลข(?:ที่)?บ้าน/],['shop',/เลขที่ร้าน|เลขห้อง|ห้องเช่า/],
 ['love',/ดวงคู่|สมพงษ์|ดวงกับแฟน|กับแฟน.*เข้ากัน/],['today',/สีเสื้อ|สีมงคล|ใส่สีอะไร|เสื้อสี/],
 ['daily',/ดวงวันนี้|ไพ่รายวัน|ไพ่ประจำวัน|ไพ่ยิปซี|ไพ่วันนี้/],['chong2570',/ปีชง.*2570/],['chong',/ปีชง/],
 ['feng',/ฮวงจุ้ย.*2570/],['dir',/ทิศมงคล|ฮวงจุ้ย/],['year2570',/ดวง.*2570|ดวงปีนี้/],['annual',/ดวงรายปี|จังหวะชีวิต/],
 ['palm',/ลายมือ/],['pyramid',/พีระมิด|พีรามิด/],['triple',/เลข\s*(?:3|สาม)\s*ตัว/],['dream',/ทำนายฝัน|ฝันว่า/],
 ['rk',/ฤกษ์|ออกรถวันไหนดี|เปิดร้านวันไหนดี/],['ebook',/อีบุ|อีบู|ebook|หนังสือ/],['wallpaper',/วอลเปเปอร์|วอลล์|wallpaper/],
 ['logo',/โลโก้/],['card',/นามบัตร/],['spack',/แพ็กเปิดร้าน/],['discover',/เครื่องมือทั้งหมด|บทความทั้งหมด/],['jobs',/คู่มืออาชีพ|เบอร์ตามลักษณะงาน/],
 ['birth',/เทียบ.*(?:พื้นดวง|วันเกิด|กับดวง)|เบอร์.*ตาม(?:ดวง|วันเกิด)|เบอร์.*เข้ากับดวง/],['horoscope',/ดูดวง|ผูกดวง|ลัคนา/],
 ['help',/^(?:สวัสดี|หวัดดี|ช่วยอะไร|ทำอะไรได้|เริ่มตรงไหน|ไม่รู้จะเริ่ม|ขอความช่วยเหลือ|เมนู|hello|hi\b)/]
];
function parseFields(mode,q){
  const n=q.replace(/(?:นะครับ|นะคะ|ครับ|ค่ะ|คับ|ด้วย|ให้หน่อย|หน่อย|ดีไหม|ดีมั้ย|ให้ที|ดีหรือเปล่า|\s|\?)+$/g,'').trim();
  if(mode==='plate'){
    const match=n.match(/(?:ทะเบียน(?:รถ)?|ป้ายรถ|^)[ :]*(\d{0,2}[ก-ฮ]{1,3}\s*\d{1,4})$/);
    if(match)return {plate:match[1]};
  }
  if(['house','shop'].includes(mode)){
    const match=n.match(/(?:เลขที่|เลขบ้าน|เลขห้อง|เลขที่ร้าน|^)[ :]*(\d{1,6}(?:[\/-]\d{1,6}){0,2})$/);
    if(match)return {[mode]:match[1]};
  }
  if(mode==='name'||mode==='biz'){
    const s=n.replace(/^.*?ชื่อ(?:จริง|ร้าน|บริษัท|กิจการ|แบรนด์|ธุรกิจ)?(?:ของผม|ของฉัน)?[ :]+/,'');
    if(s===n&&state.pending!==mode)return;
    const parts=s.split(/\s+/);
    if(parts.length<=2&&parts.every(x=>/^[ก-๎]{2,32}$/.test(x)))
      return mode==='biz'?{fname:s}:parts.length===1?{fname:s}:{fname:parts[0],lname:parts[1]};
  }
}
// Local conversation for advice, distinct from commands. Only finite topics,
// stages and flags survive between turns. Facts and prompts never interpolate chat.
function converse2(q,c,state){
  const original=String(q||'').trim().replace(/\s+/g,'');
  const s=original.replace(/(?:นะครับ|นะคะ|ครับ|ค่ะ|คะ|คับ|จ้า|[?!？]+)+$/g,'');
  const d=state.dialog2||{}, key=c.key, hasNumber=!!state.phones?.length;
  const handBack=()=>{delete state.dialog2;return null;};
  if((!s||/^(?:ครับ|ค่ะ|คับ|จ้า)$/.test(original))&&!d.step)return handBack();
  if(c.phones?.length||c.fields||['protect','reset','invalid','recover','bank','pin','idcard','item','baseline','more','consign','policy','club','keep'].includes(key)||
     /(?:สลิป|รหัส|เลขบัตร|เลขบัญชี|จ่ายแล้ว|โอนแล้ว|ลืมโค้ด|เปิดผล|เปิดรายงาน|ชำระแล้ว|@|https?:|\d{5,}|otp|password)/i.test(s))return handBack();
  const cmd={
    phone:['เช็กเบอร์เดิมฟรี','เช็กเบอร์'], money:['ดูด้านการเงิน','เช็กเบอร์เดิม ดูการเงิน'],
    work:['ดูด้านการงาน','เช็กเบอร์เดิม ดูการงาน'], love:['ดูด้านความรัก','เช็กเบอร์เดิม ดูความรัก'],
    birth:['เทียบวันเกิดฟรี','เทียบเบอร์กับวันเกิด'], compare:['เทียบสองเบอร์','เทียบสองเบอร์'],
    stock:['หาเบอร์ตามงบ','หาเบอร์ตามงบ'], people:['เทียบเบอร์คู่','เทียบเบอร์คู่'],
    name:['ตรวจชื่อเดิม','ตรวจชื่อ'], biz:['วิเคราะห์ชื่อร้าน','วิเคราะห์ชื่อร้าน'],
    nameCompat:['เทียบชื่อกับเบอร์','ชื่อกับเบอร์'], shop:['ดูเลขที่ร้าน','เลขที่ร้าน'],
    job:['คู่มืออาชีพ','คู่มืออาชีพ'], privacy:['ดูนโยบายข้อมูล','นโยบายความเป็นส่วนตัว'],
    clear:['ล้างแชต','เริ่มใหม่'], report:['ดูรายละเอียดรายงาน','รายงานเจาะลึก'], plan:['ดูบริการจัดหาเบอร์','ให้อาจารย์วางเบอร์'],
    old:['เปิดผลเดิม','เปิดรายงานเดิม'], line:['คุยกับอาจารย์','คุยกับอาจารย์'],
    together:['ใช้เบอร์เดียวกัน','ใช้เบอร์เดียวกันครับ'], apart:['แยกเบอร์ร้าน','แยกเบอร์ร้านกับเบอร์ส่วนตัว'],
    incoming:['คนทักน้อย','ลูกค้าทักน้อย'], closing:['คนทักแต่ไม่ซื้อ','ลูกค้าทักเยอะแต่ไม่ซื้อ'],
    income:['อยากดูรายรับ','อยากเข้าใจเรื่องรายรับ'], expense:['อยากดูเงินที่เหลือ','อยากเข้าใจเรื่องเงินที่เหลือ'],
    chooseWork:['เรื่องงาน','อยากปรึกษาเรื่องงาน'], chooseMoney:['เรื่องเงิน','อยากปรึกษาเรื่องเงิน'],
    chooseLove:['ความรัก','อยากปรึกษาเรื่องความรัก']
  };
  const facts={
    money:'เว็บแยกตำแหน่งรายได้กับค่าใช้จ่าย คะแนนตามความเชื่อวัดกำไรจริงหรือยืนยันสาเหตุของปัญหาเงินไม่ได้',
    work:'เว็บเทียบคู่เลขกับกลุ่มอาชีพ งานขายต้องพิจารณาการสื่อสาร การบริการ สินค้าและราคาจริงประกอบ',
    love:'ตำแหน่งคู่ครองและตัวตนเป็นคำอ่านตามความเชื่อ เบอร์กำหนดความรู้สึกของคนอื่นหรือยืนยันอนาคตความสัมพันธ์ไม่ได้',
    keep:'ควรอ่านผลรายด้านของเบอร์เดิมและเทียบวันเกิดฟรีก่อนตัดสินใจ ไม่จำเป็นต้องซื้อหรือเปลี่ยนจากคะแนนรวมอย่างเดียว',
    belief:'ผลเป็นการตีความตามความเชื่อ เว็บพิจารณาตำแหน่งและลำดับของเลขทั้งเบอร์ ไม่มีหลักฐานรับประกันผลลัพธ์ในชีวิต',
    name:'เครื่องมือชื่อบุคคลใช้วันเกิด ส่วนชื่อร้านใช้วันเปิดกิจการ การอ่านชื่อไม่จำเป็นต้องเปลี่ยนชื่อจริง',
    shop:'เว็บแยกเครื่องมือชื่อร้าน เลขที่ร้าน และเบอร์ติดต่อ ลูกค้าตัดสินใจจากสินค้า ราคา และบริการด้วย',
    privacy:'เริ่มใหม่ล้างบทสนทนาโดยไม่ลบสิทธิ์เดิม ห้ามขอรหัสผ่าน รหัสยืนยัน เลขบัตร หรือสลิปในช่องสนทนา',
    service:'เช็กเบอร์และเทียบวันเกิดฟรี รายงานเจาะลึก 399 บาทสำหรับ 1 พื้นดวง ตรวจได้ 5 เบอร์ภายใน 30 วัน',
    help:'เริ่มจากเช็กเบอร์เดิมฟรี เลือกอาชีพหรือประเด็นที่สนใจได้ ไม่จำเป็นต้องซื้อเบอร์'
  };
  if(['phone','money','work','love','birth','compare','stock','people','name','biz','nameCompat','shop','job','privacy','clear','report','plan','old','line']
     .some(k=>cmd[k][1].replace(/\s/g,'')===s))return handBack();
  if(key==='line'&&/อาจารย์|คนจริง|ติดต่อ|เจ้าของ|ไลน์|แอดมิน|line|คุยกับคน/.test(s))return handBack();
  if(key.startsWith('faq')&&faq[key.slice(3)]?.[0].replace(/\s/g,'')===s)return handBack();
  if(/หวย|พนัน|เดิมพัน|ลงทุน|กำไรแน่|รับประกัน|การันตี|รวยแน่|ทำร้าย|ฆ่าตัวตาย|อยากตาย|ไม่อยากอยู่|ไม่อยากมีชีวิต|ถูกขู่|ถูกทำร้าย|ทำร้ายตัวเอง/.test(s))return handBack();
  const shop=/ร้าน|กิจการ|ค้าขาย|ขายของ|แม่ค้า|พ่อค้า|ธุรกิจ|เดลิเวอรี|ยอดขาย|ออเดอร์|ขายออนไลน์/.test(s);
  const money=/เก็บ(?:เงิน)?ไม่(?:อยู่|ได้)|เงิน(?:ไม่พอ|รั่ว|เข้า|ออก|หมด|หาย|ขาด|ตึง|หมุน|ไม่เหลือ)|ไม่(?:ค่อย)?เหลือ(?:เงิน|กำไร)|ราย(?:รับ|จ่าย|ได้)|ค่าใช้จ่าย|กำไร|หนี้|การเงิน|เรื่องเงิน|ขายดีแต่|หมุนเงิน/.test(s);
  const work=/การงาน|เรื่องงาน|ค้าขาย|ขายออนไลน์|งานขาย|อาชีพ|ลูกค้า|ปิด(?:การขาย|ยอด)|เลื่อนขั้น|เลื่อนตำแหน่ง|เปลี่ยนงาน|ขายไม่|ยอดขาย|ยอดตก|ยอดเงียบ|ตกงาน|หางาน|คนทัก|ทักเยอะ/.test(s);
  const love=/ความรัก|เรื่องรัก|แฟน|คนรัก|คู่ครอง|ทะเลาะ|เลิกกัน|คนคุย|แต่งงาน|โสด|ความสัมพันธ์/.test(s);
  const doubt=/ควรเชื่อ|น่าเชื่อแค่ไหน|เชื่อ(?:ถือ)?ได้|น่าเชื่อ|แม่น(?:จริง|ไหม|แค่|มั้ย)|ไม่(?:ค่อย|แน่ใจว่าจะ)?เชื่อ|งมงาย|หลักฐาน|พิสูจน์|วิทยาศาสตร์|หลอก|มโน|ผลจริง|จริงหรือเปล่า|จริงแค่ไหน|คิดไปเอง|เชื่อดีไหม/.test(s);
  const change=/(?:ควร|ต้อง|จำเป็น|อยากรู้ว่าควร|ไม่อยาก|ลังเล.*)เปลี่ยน(?:เบอร์)?|เปลี่ยน(?:เบอร์)?(?:ดี|เลย|ได้|ไหม|มั้ย)|ใช้ต่อ(?:ดี|ได้|ไหม)|เปลี่ยนหรือใช้ต่อ|เก็บเบอร์เดิม/.test(s);
  const advice=/ยังไง|อย่างไร|ทำไง|ทำอะไร|ถามหน่อย|แนะนำ|เกี่ยว|ปรึกษา|กังวล|ช่วยคิด|กลัว|เครียด|เลือกอะไร|ลังเล|เริ่ม|เพราะ|ควร|มีผล|ส่งผล|เกี่ยวข้อง|ปัญหา|ทำไม|ไม่รู้|รู้สึก|ดีไหม|ดีมั้ย|สงสัย|สาเหตุ|คุ้ม|อยากรู้/.test(s);
  const yes=/^(?:ครับ|ค่ะ|คับ|จ้า)$/.test(original)||/^(?:ใช่|ใช่เลย|ถูกต้อง|ถูก|ใช่อยู่|ใช่แล้ว|ใช่จ้า|ครับ|ค่ะ|โอเค|ได้|เอาเลย|ลองดู|ได้เลย|สนใจ|ต่อเลย|แล้วไงต่อ)$/.test(s);
  const no=/^(?:ไม่|ไม่ใช่|ยัง|ยังไม่|ไม่เอา|ไม่ต้อง|ยังไม่พร้อม|ยังไม่อยาก|ไม่สะดวก|ยังไม่แน่ใจ)$/.test(s);
  const same=/(?:เบอร์|เบอ|ซิม)(?:เดียว|ร่วมกัน)|ใช้(?:ร่วม|รวม)กัน/.test(s);
  const separate=/แยก(?:กัน|เบอร์|ใช้)|คนละเบอร์|สองเบอร์|2เบอร์/.test(s);
  const business=shop||(!love&&!!d.business);
  const sticky=!!d.step&&(yes||no||same||separate||/^(?:แล้ว|ต่อจาก|ขยาย|อธิบาย|ยังไงต่อ|ขอตัวอย่าง|ช่วยยกตัวอย่าง)/.test(s));
  const shopMoney=money&&(shop||business);
  const cause=/เกี่ยว|เพราะ|สาเหตุ|ทำให้|ส่งผล|มีผล/.test(s);
  const sale=/รายงาน|แพ็กเกจ|จ่ายเงิน|เสียเงิน|ราคา|ค่าบริการ|ซื้ออะไร|แบบฟรี|วิเคราะห์ฟรี|เจาะลึก|399|2999|5999/.test(s);
  const plans=sale&&/2999|5999|ร้อยเรียง|จัดหาเบอร์/.test(s)&&/ต่าง|คุ้ม|เลือก|จำเป็น|ราคา/.test(s);
  if(/^(?:ขอดู|เปิด(?!ร้าน)|เข้า(?!ใจ)|ไปที่|อ่านผล|ขอซื้อ|เลือกซื้อ|กด|กรอก|ส่งให้|สมัคร|ดูรายละเอียด|ตรวจสิทธิ์|ล้าง|ยกเลิก)/.test(s)||
     !plans&&/งบ(?![่้๊๋])|เติมเงิน|รายเดือน|ค่าย|ลงท้าย|ขึ้นต้น|สต็อก|ล้างตัวกรอง|หาเบอร์|หาซิม|ขอเบอร์|คัดเบอร์|เลือกเบอร์ให้|แนะนำเบอร์|ซื้อซิม|ซิมใหม่/.test(s)||
     !/ควร(?:เริ่ม|ดู)|เลือก.+หรือ/.test(s)&&/(?:เช็ค|เช็ก|เชค|วิเคราะห์|ตรวจ|อ่าน|ดู)เบอ|(?:ตรวจ|วิเคราะห์|เช็ก|ดู)(?:ชื่อ|ทะเบียน|ดวง|เลขที่)|เทียบ(?:เบอร์|ดวง|วันเกิด|ชื่อ)|ความหมายเลข|เลขคู่|ทะเบียน|บ้านเลขที่|ดวงวันนี้|ปีชง|ทำนายฝัน|ดูดวง|วิธีซื้อ/.test(s)||
     (key==='stock'&&!change&&!doubt&&!sticky&&!shopMoney&&!/แนะนำหน่อย|แนะนำที|เลือกไม่ถูก|เริ่ม|ปรึกษา/.test(s))||
     (key==='compare'&&!sticky&&!change&&!sale)||
     (key==='pair'&&/\d/.test(s))||
     (hasNumber&&/^(?:แล้วด้าน|ด้าน|เรื่อง)?(?:การงาน|งาน|การเงิน|เงิน|ความรัก|ข้อควรระวัง|โชคลาภ|ตัวตน)(?:เป็นยังไงบ้าง|เป็นยังไง|ล่ะ|บ้าง)?$/.test(s)))return handBack();
  const make=(topic,step,reply,buttons,fact=facts[topic])=>{
    if(d.step===step&&d.topic===topic){
      if(d.repeat)return handBack();
      state.dialog2={topic,step,business,repeat:true};
      return {topic,step,fact,reply:fact+'\nถ้าอยากคุยต่อ เลือกขั้นตอนด้านล่างหรือบอกส่วนที่ยังสงสัยได้ครับ',
        actions:[...new Set([...buttons.filter(b=>!['together','apart','income','expense','incoming','closing'].includes(b)),'line'])].slice(0,3).map(k=>({label:cmd[k][0],prompt:cmd[k][1]}))};
    }
    state.dialog2={topic,step,business};
    return {topic,step,reply,fact,actions:buttons.map(k=>({label:cmd[k][0],prompt:cmd[k][1]}))};
  };
  const keepAdvice=()=>{
    const reason=d.topic==='money'||money?'การเปลี่ยนเบอร์ไม่ได้แก้สาเหตุที่เงินเหลือน้อยครับ':d.topic==='love'||love?'ยังสรุปจากเบอร์ไม่ได้ว่าอะไรทำให้ความสัมพันธ์ติดขัดครับ':'คะแนนรวมอย่างเดียวบอกไม่ได้ว่าเบอร์ใหม่จะเหมาะกับคุณกว่าครับ';
    return make('keep','review',reason+' ผมแนะนำให้เก็บเบอร์ที่ใช้อยู่ไว้ก่อน แล้วดูผลรายด้านฟรี ถ้ามีตัวเลือกค่อยเทียบด้วยข้อมูลชุดเดียวกัน\nมีเบอร์ใหม่ที่เล็งไว้แล้วหรือยังครับ?', ['phone','compare','birth']);
  };
  if(/ข้อมูล(?:ปลอดภัย|หลุด|รั่ว)|ใครเห็น|ถูกเก็บ|เก็บ(?:แช[ตท]|คำถาม|เบอร์(?!เดิม)|ประวัติ)|กลัว.*(?:เบอร์|ข้อมูล|วันเกิด)|ส่วนตัวไหม|ส่ง.*ให้ใคร|บันทึก.*(?:แช[ตท]|ที่พิมพ์)/.test(s))
    return make('privacy','control','อย่าใส่รหัส สลิป หรือเลขบัตรในแชตครับ ถ้าใช้เครื่องร่วมกัน กด “เริ่มใหม่” เพื่อล้างบทสนทนาได้ โดยสิทธิ์รายงานเดิมยังอยู่\nอยากดูรายละเอียดการใช้ข้อมูลหรือล้างแชตตอนนี้ครับ?', ['privacy','clear']);
  if(sale&&/คุ้ม|เลือกอันไหน|เลือกแบบไหน|ต่าง(?:กัน|จาก)|จำเป็น|ยังไม่อยาก|ถ้าไม่จ่าย|ไม่อยากเสีย|ต้องซื้อ|อันไหนเหมาะ|แพง|ควรซื้อ|เริ่ม/.test(s)){
    if(plans)return make('service','plans','ถ้าจะหาเบอร์เอง บริการร้อยเรียง 2,999 บาทเป็นค่าวางเลข ยังไม่รวมค่าเบอร์ ส่วนบริการจัดหาเบอร์พร้อมใช้เริ่ม 5,999 บาท ราคาขึ้นกับเบอร์ครับ\nอยากหาเบอร์เองหรืออยากให้อาจารย์จัดหาให้ครับ?', ['plan','stock'],'ร้อยเรียง 2,999 บาทไม่รวมค่าเบอร์ จัดหาเบอร์พร้อมใช้เริ่ม 5,999 บาท ไม่มีค่าร้อยเรียงเพิ่ม');
    return make('service','free','เริ่มจากเช็กเบอร์กับอาชีพและเทียบวันเกิดฟรีก่อนได้ครับ ถ้าต้องการคำอ่านละเอียดกับตัวอย่างการวางเลข ค่อยดูรายงาน 399 บาท สำหรับ 1 พื้นดวง ตรวจได้ 5 เบอร์ใน 30 วัน\nอยากเช็กเบอร์ที่ใช้อยู่ฟรีก่อนหรือดูตัวอย่างรายงานครับ?', ['phone','report','old']);
  }
  if(doubt&&(!shopMoney||!cause)&&!/หวย|พนัน|ลงทุน|ถูก(?:รางวัล|ลอตเตอรี่)/.test(s))
    return make('belief','evidence','สงสัยได้ครับ ผมยืนยันไม่ได้ว่าเปลี่ยนเบอร์แล้วชีวิตจะเปลี่ยน เว็บนี้อ่านเลขตามตำแหน่งและลำดับทั้งเบอร์ตามความเชื่อ คุณดูคำอธิบายแล้วเทียบกับประสบการณ์จริงได้โดยไม่ต้องซื้ออะไร\nอยากลองเช็กเบอร์เดิมหรืออ่านคู่มือเลือกเบอร์ตามงานก่อนครับ?', ['phone','job']);
  if(change&&!hasNumber&&!/เปลี่ยนชื่อ|เปลี่ยนงาน|เปลี่ยนร้าน/.test(s))return keepAdvice();
  if(d.step==='review'){
    if(yes||/^มี(?:แล้ว|อยู่|เบอร์ใหม่)?$/.test(s))return make('keep','choices','ส่งเบอร์เดิมกับเบอร์ที่เล็งไว้คั่นด้วยช่องว่างได้เลยครับ ผมจะเทียบคะแนนเบื้องต้นกับผลรายด้านให้ โดยยังไม่สรุปว่าเบอร์ไหนเหมาะกับพื้นดวงจนกว่าจะเทียบวันเกิด', ['compare','birth']);
    if(no||/ยังไม่มี|ยังไม่เจอ|ไม่มี(?:เบอร์|เลย)?$/.test(s))return make('keep','keepOnly','ถ้ายังไม่มีตัวเลือก ผมขอเริ่มที่เบอร์เดิมครับ ดูว่าส่วนไหนตรงกับสิ่งที่กังวลก่อน จะได้ไม่ต้องเสียเงินเปลี่ยนโดยไม่มีเหตุผล\nอยากเน้นเรื่องงาน เงิน หรือความรักครับ?', ['chooseWork','chooseMoney','chooseLove']);
  }
  if(d.step==='lineUse'&&(same||separate||yes||no)){
    const shared=same||(!separate&&yes);
    const lead=shared?'ถ้าใช้เบอร์เดียวทั้งรับออเดอร์และใช้ส่วนตัว ให้ดูเบอร์นี้ก่อนครับ':'ถ้าแยกเบอร์ ให้เริ่มจากเบอร์ที่ลูกค้าใช้ติดต่อร้านครับ ค่อยเทียบกับเบอร์ส่วนตัวถ้าต้องการ';
    return make(d.topic,shared?'shared':'split',lead+(d.topic==='money'?' ดูรายได้คู่กับค่าใช้จ่าย แล้วเทียบกับยอดหลังหักต้นทุนของร้าน':' ดูตำแหน่งการงานควบคู่กับงานที่ทำจริง')+' ยังไม่ต้องซื้อเบอร์ใหม่ครับ\nจะลองเช็กเบอร์ที่ใช้รับลูกค้าก่อนไหมครับ?', [d.topic==='money'?'money':'work','compare','birth']);
  }
  if(d.step==='relation'&&/ตัวเอง|ของผม|ของฉัน|ทั้งคู่|ของแฟน|สองคน/.test(s))
    return make('love','choice',/ทั้งคู่|ของแฟน|สองคน/.test(s)?'ใช้เครื่องมือเทียบเบอร์คู่กันครับ ควรถามอีกฝ่ายก่อนนำข้อมูลของเขามาใช้':'เริ่มจากเบอร์ของคุณได้ครับ กดดูด้านความรักแล้วพิมพ์เบอร์ 10 หลักเพื่ออ่านตำแหน่งคู่ครอง', ['love','people']);
  if(d.step==='control'&&(yes||no))return make('privacy','confirm','ผมจะไม่ล้างข้อมูลให้จากการตอบสั้น ๆ ครับ ถ้าต้องการล้างบทสนทนา เลือก “ล้างแชต” ได้เลย หรือเปิดนโยบายเพื่อดูรายละเอียดก่อน', ['privacy','clear']);
  if((d.step==='consider'||d.step==='shopNames')&&yes)return make(d.topic,'nameChoice','เลือกเครื่องมือด้านล่างได้เลยครับ กรอกชื่อและวันเกิดหรือวันเริ่มกิจการในหน้าเครื่องมือโดยตรง', d.topic==='shop'?['biz','shop']:['name','nameCompat']);
  if(d.step==='plans'&&yes)return make('service','planChoice','ถ้าตั้งใจให้อาจารย์ช่วยหาเบอร์ เลือกดูบริการจัดหาเบอร์ครับ ถ้าอยากเลือกเอง เริ่มจากหาเบอร์ตามงบได้เลย', ['plan','stock'],'ร้อยเรียง 2,999 บาทไม่รวมค่าเบอร์ จัดหาเบอร์พร้อมใช้เริ่ม 5,999 บาท');
  if(d.step&&yes)return make(d.topic,'proceed','ถ้าพร้อม พิมพ์เบอร์มือถือ 10 หลักเพื่อเช็กเบื้องต้น หรือเลือกเครื่องมือที่ต้องการด้านล่างครับ ไม่ต้องส่งข้อมูลวันเกิดหรือรหัสในแชต', [d.topic==='money'?'money':d.topic==='work'?'work':d.topic==='love'?'love':'phone','birth'],facts[d.topic]||facts.help);
  if(d.step&&no)return make('help','pause','ได้ครับ ยังไม่ต้องส่งข้อมูลอะไร ลองอ่านคู่มือก่อน หรือคุยกับอาจารย์โดยเลือกส่งข้อความเองใน LINE ได้ครับ', ['job','line']);
  if((/เปลี่ยนชื่อ|ชื่อร้าน|ชื่อดี|ชื่อเดิม|ชื่อมงคล|ตั้งชื่อ|ชื่อธุรกิจ|ชื่อบริษัท/.test(s)&&advice&&!/ชื่อลูก|ชื่อเด็ก/.test(s))||
     (shop&&/เลขที่ร้าน|เบอร์ร้าน|เปิดร้าน|เริ่มขาย/.test(s)&&advice&&!money)){
    if(/ชื่อร้าน|ชื่อธุรกิจ|ชื่อบริษัท|เลขที่ร้าน|เบอร์ร้าน|เปิดร้าน/.test(s))
      return make('shop','shopNames','ถ้าลูกค้าจำชื่อร้านยาก ลองดูว่าชื่ออ่านง่ายและค้นหาเจอไหมครับ ตามวิธีของเว็บ ชื่อร้านใช้วันเปิดกิจการ ส่วนเลขที่ร้านและเบอร์ติดต่อมีเครื่องมือแยกกัน\nอยากเริ่มดูส่วนไหนของร้านครับ?', ['biz','shop','work']);
    return make('name','consider','ยังไม่ต้องรีบเปลี่ยนชื่อครับ ลองตรวจชื่อเดิมตามวันเกิดก่อน ถ้ากังวลว่าชื่อกับเบอร์เข้ากันไหม เว็บมีเครื่องมือให้ดูร่วมกันได้\nอยากดูชื่ออย่างเดียวหรือดูคู่กับเบอร์ครับ?', ['name','nameCompat']);
  }
  if(shopMoney&&(/ไม่เหลือ|เก็บ|หาย|รั่ว|กำไร|ขาดทุน|รายจ่าย|ขายดีแต่|เงินไม่พอ/.test(s)||cause)){
    const lead=/อาหาร|คาเฟ่|เดลิเวอรี|ข้าว/.test(s)?'ลองหยิบเมนูขายดีหนึ่งเมนู มาดูว่าราคาขายหักค่าวัตถุดิบ กล่อง และค่าธรรมเนียมแล้วเหลือเท่าไร':'ลองแยกยอดขายออกจากค่าสินค้า ค่าจัดส่ง และค่าธรรมเนียมก่อน';
    return make('money','lineUse','ขายได้แต่เงินไม่เหลือคงเหนื่อยมากครับ เบอร์บอกสาเหตุของกำไรที่หายไปไม่ได้ '+lead+' ส่วนคำอ่านของเว็บแยกรายได้กับค่าใช้จ่ายให้ดูได้ครับ\nตอนนี้ใช้เบอร์เดียวกันรับลูกค้าและติดต่อส่วนตัวไหมครับ?', ['together','apart','money']);
  }
  if(d.step==='cash'&&/รายรับ|รายได้|เงินเข้า|เงินที่เหลือ|ค่าใช้จ่าย|รายจ่าย|เงินออก/.test(s)){
    const income=/รายรับ|รายได้|เงินเข้า/.test(s);
    return make('money','cashDetail',income?'ถ้าสนใจรายรับ ให้ดูตำแหน่งรายได้ควบคู่กับการงานครับ ส่วนรายได้จริงต้องดูจากเงินที่รับเข้ามา':'ถ้าสนใจเงินที่เหลือ ให้ดูค่าใช้จ่ายควบคู่กับรายได้ครับ ลองจดรายการที่จ่ายจริงในสัปดาห์เดียวกันไว้เทียบด้วย', ['money','birth']);
  }
  if(money&&(advice||cause||/ไม่อยู่|ไม่เหลือ|เงินรั่ว|เงินไม่พอ|เก็บเงินไม่ได้|เงินหาย|เงินหมด/.test(s)))
    return make('money','cash','เก็บเงินยากมีได้หลายสาเหตุครับ เบอร์อย่างเดียวอธิบายเงินที่เหลือจริงไม่ได้ ลองเทียบยอดรับกับยอดจ่ายในช่วงเดียวกัน ส่วนเว็บช่วยอ่านสองด้านนี้แยกกันได้\nอยากเริ่มดูด้านรายได้หรือด้านค่าใช้จ่ายครับ?', ['income','expense','money']);
  if(love&&(advice||/ทะเลาะ|เลิกกัน|โสด|ไม่เข้าใจ|แฟนหาย|ไม่ลงรอย/.test(s)))
    return make('love','relation','ถ้าความสัมพันธ์มีเรื่องค้างใจ เบอร์บอกความรู้สึกแทนอีกฝ่ายไม่ได้ครับ เว็บช่วยอ่านด้านตัวตนและคู่ครองตามความเชื่อได้ ส่วนเรื่องที่กังวลยังต้องคุยกันโดยตรง\nอยากดูเบอร์ตัวเองหรืออยากเทียบเบอร์ของทั้งคู่ครับ?', ['love','people']);
  if((d.step==='funnel'||work)&&/ทักน้อย|ไม่มีคนทัก|ทักเยอะ|ไม่ซื้อ|ปิด(?:การขาย|ยอด)ไม่ได้/.test(s)){
    const leads=/ทักน้อย|ไม่มีคนทัก/.test(s);
    return make('work',leads?'leads':'close',leads?'ลองดูว่าลูกค้าเห็นช่องทางติดต่อและราคาได้ชัดแค่ไหนครับ ถ้าอยากอ่านเรื่องงาน ให้ใช้เบอร์ที่ตอบลูกค้ากับอาชีพที่ทำจริง':'คนทักแล้วไม่ซื้อ ลองดูว่าบทสนทนาหยุดตอนแจ้งราคา ค่าส่ง หรือระยะเวลารอครับ เว็บช่วยอ่านความหมายด้านงานและการเจรจา แต่บอกสาเหตุแทนลูกค้าไม่ได้', ['work','job']);
  }
  if(work&&(advice||/ยอดตก|ขายไม่|เปลี่ยนงาน|ปิดยอด|ตกงาน/.test(s))){
    if(shop||/ขาย|ทัก|ลูกค้า/.test(s))return make('work','funnel','งานขายควรดูทั้งการสื่อสาร การบริการ และการจัดการเงินครับ ก่อนตัดสินใจเปลี่ยนเบอร์ ลองดูว่าติดตรงไหนของการขาย\nช่วงนี้คนทักน้อย หรือคนทักเยอะแต่ยังไม่ซื้อครับ?', ['incoming','closing','work']);
    return make('work','role','เรื่องงานให้เริ่มจากสิ่งที่ทำจริงครับ เบอร์เดียวกันอาจอ่านต่างกันเมื่อเทียบคนละอาชีพ แต่ผลไม่ได้รับประกันว่าจะได้งานหรือเลื่อนตำแหน่ง\nทำงานประเภทไหนอยู่ครับ?', ['work','job']);
  }
  if(/เลือกไม่ถูก|ไม่รู้(?:ว่า)?(?:จะ)?เริ่ม|ยังไม่แน่ใจ|ตัดสินใจไม่ได้|ไม่รู้จะถาม|สับสน|ช่วยแนะนำหน่อย|อยากปรึกษา$|มีเรื่องอยากปรึกษา|ช่วยแนะนำที/.test(s))
    return make('help','start','เริ่มจากเรื่องที่อยากเข้าใจก่อนได้ครับ ยังไม่ต้องหาเบอร์ใหม่หรือจ่ายเงิน\nตอนนี้อยากคุยเรื่องไหนมากที่สุดครับ?', ['chooseMoney','chooseWork','chooseLove']);
  // Use only curated answers from the site's FAQ, never user fragments or inferred personal outcomes.
  if(/ทำไม|ต่าง|อย่างไร|ยังไง|จริงไหม|สำคัญ|หรือเปล่า|มีผล|ไหม|มั้ย/.test(s)&&
     /เบอร์|เลข|คู่|นิสัย|อาชีพ|ตำแหน่ง|คะแนน|ผลรวม|ดาว|พื้นดวง/.test(s)){
    if(!classify)classify=thaiModel(faq);
    const guess=classify(q),n=guess.key.match(/^faq(\d+)$/)?.[1];
    if(guess.score>=.37&&['2','3','4','5','6','7','8','9','10','11','12','14','15','18'].includes(n)&&faq[n]&&
       faq[n][0].replace(/\s+/g,'')!==s){
      return make('faq','faq'+n,faq[n][1]+'\nอยากลองอ่านจากเบอร์ที่ใช้อยู่ หรือดูเทียบกับวันเกิดครับ?', ['phone','birth'],faq[n][1].slice(0,210));
    }
  }
  return handBack();
}

function article2(q,d){
  const s=String(q||'').toLowerCase().replace(/\s+/g,''), topic=d?.topic;
  if(topic==='privacy'||/รหัส|สลิป|ข้อมูลส่วนตัว|เปิดรายงาน|การชำระ|คืนเงิน|สิทธิ์เดิม/.test(s))return null;
  const a=(slug,label,fact)=>({url:'/'+slug+'.html',label,fact});
  if(/เปลี่ยนชื่อ|ชื่อใหม่|ชื่อเก่า|ชื่อเดิม|เปลี่ยนนามสกุล|เทียบชื่อ/.test(s))
    return a('compare-old-new-name','เทียบชื่อเดิมกับชื่อใหม่','ลองเปลี่ยนเฉพาะชื่อโดยคงนามสกุลและข้อมูลเกิดเดิม ตรวจตัวสะกดก่อนเทียบผลเพื่อแยกให้เห็นว่าส่วนใดเปลี่ยนไป');
  if(/ชื่อ(?:มงคล|ลูก|บุคคล)|ตั้งชื่อ(?:จริง|ตามวันเกิด)|อักษรนำ|กาลกิณี|ผลรวมชื่อ|นามสกุล/.test(s)||topic==='name')
    return a('bt-namepick','หลักการอ่านชื่อตามวันเกิด','แนวทางของเว็บพิจารณาอักษรนำ พื้นดวง ผลรวมชื่อทั้งแยกและรวมกับนามสกุล พร้อมดูเสียงอ่านและความหมาย');
  if(/วางเบอร์|วางเลข|ร้อยเรียง|จัดหาเบอร์/.test(s)||d?.step==='plans')
    return a('bt-place','เลือกเบอร์กับวางเบอร์ต่างกันอย่างไร','การเลือกเริ่มจากเบอร์ที่มีอยู่แล้ว ส่วนการวางเบอร์เริ่มจากพื้นดวงของผู้ใช้ก่อนจัดตำแหน่งเลข');
  if(/ผลรวม|บวกทั้งเบอร์|บวกเลขในเบอร์/.test(s))
    return a('bt-sum','วิธีอ่านผลรวมเบอร์','เว็บบวกตัวเลขทุกหลักในเบอร์เพื่ออ่านภาพรวมระยะยาวตามความเชื่อ แล้วพิจารณาคู่เลขประกอบด้วย');
  if(/คู่ครอง|แฟน|คนรัก|ทะเลาะ|ความรัก|ตำแหน่งga|แต่งงาน|โสด/.test(s)||topic==='love')
    return a('bt-ga','ตำแหน่งคู่ครองในเบอร์','เว็บอ่านตำแหน่งคู่ครองจากหลักสุดท้ายต่อด้วยหลักแรกหลังขีด การตีความความสัมพันธ์ต้องดูตำแหน่งอื่นร่วมด้วย');
  if(/เปลี่ยน(?:ซิม|เบอร์)?(?:ใหม่)?แล้ว|เพิ่งเปลี่ยน|หลังเปลี่ยน|ลูกค้าโทรไม่ติด|ยังโทรเบอร์เก่า/.test(s))
    return a('after-switching-number','สิ่งที่ควรเช็กหลังเปลี่ยนเบอร์','ตรวจเบอร์ที่ลูกค้าเห็นบนเพจ แผนที่ และข้อความตอบกลับ ลองโทรจากเครื่องอื่นแล้วเทียบสายงานที่เข้าจริงก่อนเปลี่ยนซ้ำ');
  if(/คนทัก|ลูกค้าทัก|ทักเยอะ|ปิด(?:ยอด|การขาย)|ไลฟ์ขาย|ขายออนไลน์|ขายของออนไลน์|ไม่ซื้อ|ขายผ่านแช[ตท]/.test(s))
    return a('online-seller-phone','คนทักเยอะแต่ปิดยอดยาก','แยกกรณีคนดูเงียบจากคนที่หยุดคุยหลังทราบราคา ลองแจ้งราคาสุทธิ วันส่ง และสิ่งที่จะได้รับ แล้วดูว่าลูกค้าตอบอย่างไร');
  if(/เบอร์ร้าน|เบอร์ส่วนตัว|เบอร์เดียว|รับออ(?:ร์)?เดอร์|แยกเบอร์|เจ้าของกิจการ/.test(s)||topic==='shop')
    return a('business-owner-phone-ending','เบอร์ร้านกับเบอร์ส่วนตัว','ลองดูสายล่าสุดว่าใครรับและใช้ทำอะไร แยกงานรับลูกค้า ติดต่อคู่ค้า และเรื่องส่วนตัวก่อนอ่านเบอร์ที่ใช้กับกิจการ');
  if(/เงินไม่เหลือ|ไม่เหลือเงิน|เก็บเงิน|เงินรั่ว|รายได้|รายจ่าย|ค่าใช้จ่าย|หมุนเงิน|การเงิน|กำไร/.test(s)||topic==='money')
    return a('after-switching-number','แยกรายได้ออกจากเงินที่เหลือ','การหาลูกค้า เก็บค่าจ้าง และเหลือเงินหลังจบงานเป็นคนละเรื่อง เว็บแยกตำแหน่งรายได้ ทรัพย์สิน และค่าใช้จ่าย แล้วให้เทียบกับยอดจริง');
  if(/คู่เลข.*(?:งาน|อาชีพ)|(?:งาน|อาชีพ).*คู่เลข/.test(s))
    return a('bt-biz','คู่เลขกับลักษณะงาน','บทความแยกจุดเด่นและข้อควรระวังของคู่เลขในงานแต่ละแบบ โดยพิจารณาตำแหน่ง พื้นดวง เพศ และวัยประกอบ');
  if(/ดีทุกคู่|ดีทุกด้าน|ไม่มีเลขเสีย|เขียวทั้งเบอร์|ทุกอาชีพ|ร้อยเปอร์เซ็นต์|คะแนนเต็ม/.test(s))
    return a('bt-trap','ก่อนเลือกเบอร์ที่ดูดีทุกคู่','แม้คู่เลขดูดีตามตำรา ควรดูความเหมาะสมกับลักษณะงาน เป้าหมาย และช่วงวัยของผู้ใช้ก่อนตัดสินใจเปลี่ยน');
  if(/ทำไม.*(?:ผล|ชีวิต)|เชื่อได้|วิทยาศาสตร์|เชื่อถือ|มีผลจริง/.test(s)||topic==='belief')
    return a('bt-why','แนวคิดเบื้องหลังการอ่านเบอร์','เว็บอธิบายความเชื่อมโยงของตัวเลขกับดวงกำเนิดตามความเชื่อทางโหราศาสตร์ และให้ความสำคัญกับคู่เลขและตำแหน่งที่วาง');
  if(/พื้นดวง|เวลาเกิด|วันเกิด|เบอร์เดียวกัน.*ต่าง/.test(s))
    return a('bt-chart','ทำไมถึงดูพื้นดวงประกอบ','ตามวิธีของเว็บ ข้อมูลเกิดและลักษณะงานของผู้ใช้ช่วยอธิบายว่าทำไมคำอ่านของเลขเดียวกันจึงต่างกันในแต่ละคน');
  if(/เป้าหมาย|เน้นตำแหน่ง|เน้นตรงไหน|เลื่อนตำแหน่ง|ผู้ใหญ่สนับสนุน/.test(s))
    return a('bt-goal','เลือกตำแหน่งที่ตรงกับเป้าหมาย','เริ่มจากระบุเรื่องที่อยากเน้น แล้วดูตำแหน่งที่เกี่ยวข้องร่วมกับพื้นดวงและการวางเลขท้ายเบอร์');
  if(/อาชีพ|การงาน|ค้าขาย|พนักงาน|ออฟฟิศ|ราชการ|บริหาร|คุมทีม/.test(s)||topic==='work')
    return a('bt-jobs','คู่มือพิจารณาเบอร์ตามงาน','ดูงานที่ทำจริงเป็นหลัก งานขายเน้นการสื่อสาร ส่วนงานคุมทีมเน้นการตัดสินใจ ผลการทำงานยังขึ้นกับทักษะและการบริหาร');
  if(/ผิดบริบท|เหมาะกับงาน|เปลี่ยนงาน/.test(s))
    return a('bt-context','เมื่อเบอร์ไม่ตรงกับงาน','คำอ่านที่ดูดีอาจไม่ตรงกับงานที่ต้องทำจริง ลองแยกว่าหน้าที่หลักต้องเจรจา ตัดสินใจ หรือวิเคราะห์ข้อมูล');
  if(/ควรเปลี่ยน|เปลี่ยนเบอร์|เปลี่ยนไหม|ใช้ต่อ|เริ่มตรงไหน|เริ่มจากอะไร|ไม่รู้จะเริ่ม/.test(s)||topic==='keep')
    return a('bt-start','เช็กเบอร์เดิมก่อนตัดสินใจ','ถ้ายังไม่รู้จะเริ่มตรงไหน บทความแนะนำให้เช็กเบอร์ที่ใช้อยู่กับงานและพื้นดวงก่อนตัดสินใจเปลี่ยน');
  return null;
}

// Keep service and support intents distinct from a seller discussing their own customers.
function advice2(c){
  const q=c.q, prev=state.dialog2;
  const d=converse2(q,c,state);
  if(d||c.fields||c.phones.length||/[\p{N}@]|รหัส|เปิดรายงาน|สลิป|เลขบัตร|บัญชี|ชำระ|สิทธิ์|ซื้อแล้ว|รับประกัน|หวย|พนัน|ลงทุน/iu.test(q))return d;
  const guidance=(topic,step,reply,actions,fact)=>{
    state.dialog2={topic,step,business:step==='seller'};
    return {topic,step,reply,actions:actions.map(([label,prompt])=>({label,prompt})),fact};
  };
  const jobActions=[['เช็กกับอาชีพ','เช็กเบอร์'],['เปิดคู่มืออาชีพ','คู่มืออาชีพ']];
  if(['policy','unknown','phone'].includes(c.key)&&!/ซื้อซิม|รับซิม|ส่งซิม|ค่าส่งซิม|ฝากขาย|ค่าจัดส่งเบอร์/.test(q)&&
    (/ลูกค้า.*(?:ค่าส่ง|เงียบ|แจ้งราคา|หายไป|ปฏิเสธ)|(?:บอก|แจ้ง)(?:ราคา|ค่าส่ง).*ลูกค้า/.test(q)||
     (prev?.business&&/ควรพูด|ควรตอบ|ตัวอย่างประโยค|แนะนำประโยค|ค่าส่ง|ช่วยร่าง/.test(q)))){
    return guidance('work','seller','ถ้าลูกค้าหยุดคุยหลังทราบค่าส่ง ลองบอกราคารวมตั้งแต่ต้นครับ เช่น “ยอดนี้รวมส่งถึงบ้านแล้วค่ะ ถ้าสะดวก บอกวันที่อยากรับได้เลยนะคะ เดี๋ยวเช็กรอบส่งให้ค่ะ” แล้วสังเกตว่าลูกค้ายังติดตรงไหน',jobActions,'ตัวอย่างข้อความสำหรับร้านค้า “ยอดนี้รวมส่งถึงบ้านแล้วค่ะ สะดวกรับวันไหนคะ เดี๋ยวเช็กรอบส่งให้ค่ะ” ปรับตามเงื่อนไขจริงของร้าน');
  }
  if(!['stock','unknown','phone','faq7','faq8','faq9','faq10'].includes(c.key)||state.phones.length||state.pending||/หาเบอร์|เช็ก|เช็ค|อ่านเบอร์|วิเคราะห์|ขอเบอร์|เทียบ|ขอซิม|ซื้อซิม|งบ|เติมเงิน|รายเดือน|เลือกเบอร์|แนะนำเบอร์|เปลี่ยนเบอร์/.test(q))return null;
  if(/เปลี่ยนงาน|ไม่กล้า.*งาน|หางานใหม่|งานไม่มั่นคง|งานที่ทำอยู่/.test(q)||
    (prev&&(/^(?:อยากคุย)?เรื่องงาน/.test(q)||c.job&&/เป็น|ผม|หนู|ดิฉัน|ทำงาน|ถ้า|อาชีพ|ขาย/.test(q)))){
    return guidance('work','role',c.job?'สำหรับงาน'+c.job+' ลองแยกว่าต้องคุยกับลูกค้า ประสานงานในทีม หรือดูแลต้นทุนมากที่สุดครับ แต่ละงานใช้ทักษะต่างกัน ส่วนไหนที่อยากให้ดีขึ้นเป็นพิเศษครับ?':'ลองเริ่มจากสิ่งที่อยากเปลี่ยนในงานปัจจุบันก่อนครับ เช่น หน้าที่ คนในทีม หรือโอกาสเติบโต เรื่องไหนทำให้ลังเลมากที่สุดครับ?',jobActions,'การพิจารณางานให้ดูหน้าที่จริง ความถนัด และสภาพแวดล้อม ตัวเลขใช้ประกอบความเชื่อเท่านั้น');
  }
  if(prev&&/^เรื่องเงิน|^การเงินล่ะ/.test(q)){
    return guidance('money','cash','ตอนนี้อยากดูว่ารายรับเข้ามาทางไหน หรือมีรายรับแล้วเหลือเก็บน้อยครับ? เว็บแยกตำแหน่งรายได้กับค่าใช้จ่ายให้ดูได้ครับ',[['ดูรายรับ','อยากเข้าใจเรื่องรายรับ'],['ดูเงินที่เหลือ','อยากเข้าใจเรื่องเงินที่เหลือ']],'เว็บแยกคำอ่านด้านรายได้และค่าใช้จ่าย ควรเทียบกับรายการจริงด้วย');
  }
  if(/ชีวิต.*ลำบาก|ตัดสินชีวิต|กำหนดชีวิต|เลขดี.*ไม่ดี|เลขดี.*ปัญหา/.test(q)){
    return guidance('belief','limits','คู่เลขเดียวบอกอนาคตหรืออธิบายปัญหาทั้งชีวิตไม่ได้ครับ คำอ่านเป็นเรื่องความเชื่อ ลองเลือกเรื่องที่กังวลที่สุดแล้วดูปัจจัยในชีวิตจริงควบคู่กันนะครับ',[['เรื่องงาน','อยากปรึกษาเรื่องงาน'],['เรื่องเงิน','อยากปรึกษาเรื่องเงิน']],'ตัวเลขตามความเชื่อใช้ประกอบการตัดสินใจเท่านั้น');
  }
  return null;
}

// Task menus are local, deterministic, and never receive generated actions.
// The only values carried across turns here are an enumerated step and fixed links.
function easyStep(raw,previous){
  const s=raw.replace(/\s+/g,'').replace(/(?:นะครับ|นะคะ|ครับ|ค่ะ|คะ|คับ|จ้า|[?!？]+)+$/g,'');
  if(/เลขหลังบัตร|เลขบัตร|เลขบัญชี|รหัสผ่าน|พาสเวิร์ด|otp|password/.test(s))return '';
  if(/ตาม(?:คำสั่งซื้อ|ออเดอร์|ซิม|พัสดุ)|เลข(?:พัสดุ|จองซิม)|สถานะ(?:คำสั่งซื้อ|พัสดุ|ซิม)|ซิม.*(?:ถึงไหน|ส่งหรือยัง|ส่งเมื่อไหร่|ไม่ได้รับ)|(?:โอน|จ่าย|ชำระ|ซื้อ).*ซิม.*แล้ว|ยังไม่ได้(?:รับ)?ซิม/.test(s))return 'track';
  if(/(?:โอน|ชำระ|จ่าย).*ซ้ำ.*แล้ว|ขอคืนเงิน|ขอ(?:เจ้า)?หน้าที่|ให้เจ้าหน้าที่ช่วย/.test(s))return 'staff';
  if(/ไม่มีทั้งสอง|ไม่มีหลักฐาน|ไม่มีอะไรเลย/.test(s)&&previous==='recover'||/ไม่มีสลิป|สลิปหาย/.test(s)&&/ลืม(?:รหัส|โค้ด)|ไม่มี(?:รหัส|โค้ด)|จำรหัสไม่ได้/.test(s))return 'staff';
  if(/(?:ผูก|เชื่อม)(?:ไลน์|line)|ลืมรหัส|ลืมโค้ด|กู้(?:สิทธิ์?|คืน).*สลิป|เปิดผลเก่า|เปิดรายงานเดิม|เปิดผลเดิม|เปลี่ยนเครื่อง|ลูกค้าเก่า|ไม่มีสลิป/.test(s)||previous==='recover'){
    if(/(?:ยังไม่|ไม่เคย|ไม่ได้|ไม่)(?:ได้)?(?:ผูก|เชื่อม)|ไม่มีไลน์|ไม่มีline|ลืมรหัส|ลืมโค้ด|กู้(?:สิทธิ์?|คืน).*สลิป|^มีสลิปเก่า$/.test(s))return 'proof';
    if(/ไม่มีสลิป/.test(s))return 'proof';
    if(/ไม่แน่ใจ|จำไม่ได้|ไม่รู้ว่า.*ผูก/.test(s))return 'unsure';
    if(/^(?:เคย|ผูกแล้ว|เคยผูก|เคยแล้ว|ใช่)$|(?:ผูก|เชื่อม)(?:ไลน์|line)(?:ไว้)?แล้ว|เคย(?:ผูก|เชื่อม)(?:ไลน์|line)/.test(s))return 'linked';
    if(/^(?:ยังไม่เคย|ยังไม่ได้ผูก|ไม่เคย|ยังไม่ได้|ไม่)$/.test(s))return 'proof';
    if(/(?:ผูก|เชื่อม)(?:ไลน์|line)|(?:เปลี่ยนเครื่อง|ลูกค้าเก่า|เปิดผลเดิม|เปิดรายงานเดิม|เปิดผลเก่า)/.test(s))return 'paid';
  }
  if(/(?:เพิ่ง|พึ่ง)(?:โอน|จ่าย|ชำระ)|ยอดไม่เข้า|เช็[กค]ยอดที่โอน|ตรวจยอด|รอตรวจ(?:ยอด|สลิป)|สถานะ(?:หลังโอน|การโอน|การชำระ)|ส่งสลิป.*แล้ว|(?:โอน|ชำระ|จ่าย).*(?:ยังไม่|ไม่ได้(?:ผล|รับ|รหัส))/.test(s))return 'pending';
  if(/(?:โอน|ชำระ|จ่าย)(?:เงิน)?(?:ไป)?(?:399(?:บาท)?)?แล้ว|ขอเปิดผล399|^จ่าย399(?:บาท)?$|ซื้อรายงานแล้ว|ดูรายงานของฉัน/.test(s))return 'paid';
  if(/พา(?:ฉัน|ผม)?กรอก|กรอก(?:วันเกิด|ข้อมูล)?(?:ไม่เป็น|ไม่ได้|ยังไง|ทีละ)|ทีละข้อ|(?:ไม่รู้|ไม่ทราบ|ลืม|จำไม่ได้).*เวลาเกิด|จำเวลาเกิดไม่ได้|ผูกดวงไม่เป็น/.test(s))return 'guide';
  if(/(?:ใช้|ใช้งาน)(?:เว็บ|ระบบ|เวป|เว็ป)?ไม่เป็น|ไม่รู้จะเริ่ม|เริ่มยังไง|สอนใช้|ช่วย(?:ฉัน|ผม|หนู)?ทีละ(?:ขั้น|หน้า)|ไม่(?:เก่ง|ถนัด)(?:ไอที|มือถือ)|^ช่วยหน่อย$/.test(s))return 'start';
  return '';
}
function markGuide(){
  try{window.dispatchEvent(new CustomEvent('plk20',{detail:{step:'assistant_guide'}}));}catch(_){}
}
function guidedBirth(u,area,phone,job){
  return u.link(area,'เริ่มกรอกทีละข้อ ฟรี',L.birth+'?guide=1','pa-main','birth',()=>{
    read.handoff(phone,job);
    markGuide();
  });
}
function taskMenu(c,u){
  const {say,query,actions,link,hint}=u;
  const task=c.task||'paid';
  delete state.dialog2;
  state.pending='';
  state.mode=['guide','start','track','staff'].includes(task)?'help':'recover';
  function list(text){
    say(text);
    const a=actions();
    a.classList.add('pa-guided');
    return a;
  }
  function open(a,label,to,fallback,style=''){
    const item=link(a,label,fallback,style);
    item.addEventListener('click',e=>{
      if(e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||typeof window.plkEasy!=='function')return;
      try{if(window.plkEasy(to)!==false)e.preventDefault();}catch(_){}
    });
  }
  if(task==='start'){
    const a=list('เลือกเรื่องที่อยากทำได้เลยครับ ไม่ต้องพิมพ์');
    link(a,'เช็กเบอร์ฟรี','#qkn','pa-main','phone');
    query(a,'พากรอกวันเกิดทีละข้อ','พากรอกวันเกิดทีละข้อ');
    query(a,'จ่าย 399 แล้ว เปิดผล','เปิดรายงานเดิม');
    link(a,'เลือกซื้อซิมตามงบ',L.stock,'','stock');
    open(a,'ติดตามซิมที่สั่งไว้','track',L.line);
    return;
  }
  if(task==='guide'){
    const p=c.phones[0]||(state.phones.length===1?state.phones[0]:'')||getFormPhone();
    const a=list((p?'ใช้เบอร์ '+masked(p)+' ได้ครับ ':'')+'ไม่ต้องเดาเวลาเกิดครับ ถ้าจำไม่ได้ เลือก “ไม่ทราบเวลาเกิด” ผลส่วนที่ใช้เวลาจะเป็นค่าประมาณ');
    guidedBirth(u,a,p,c.job||state.job);
    link(a,'เช็กแค่เบอร์ ยังไม่ใส่วันเกิด','#qkn','','phone');
    return;
  }
  if(task==='track'){
    const a=list('ดูรายการซิมที่สั่งไว้ผ่านหน้าเว็บครับ อย่าส่งที่อยู่ เบอร์เต็ม หรือสลิปในแชตนี้');
    open(a,'ดูสถานะซิมของฉัน','track',L.line,'pa-main');
    open(a,'ให้เจ้าหน้าที่ช่วย','help',L.line);return;
  }
  if(task==='staff'){
    const a=list('ให้เจ้าหน้าที่ช่วยตรวจต่อครับ ยังไม่ต้องโอนซ้ำ อย่าส่งรหัส สลิป หรือข้อมูลส่วนตัวในแชตนี้');
    open(a,'ขอให้เจ้าหน้าที่ช่วย','help',L.line,'pa-main');
    open(a,'กลับไปดูวิธีเปิดผล','paid',L.report);return;
  }
  if(task==='pending'){
    const a=list('อย่าเพิ่งโอนซ้ำนะครับ ถ้าเป็นรายงานเบอร์โทร 399 บาท ให้ตรวจรายการเดิมก่อน');
    open(a,'ตรวจรายการที่เพิ่งโอน','pending',L.report,'pa-main');
    query(a,'เคยเปิดผลแล้ว','เปิดรายงานเดิม');
    open(a,'ฉันสั่งซิม','track',L.line);return;
  }
  if(task==='linked'||task==='unsure'){
    const a=list('ลองเข้า LINE บัญชีเดิม หรือเปิดจากเครื่องที่เคยอ่านผลครับ ถ้ายังไม่พบ ให้เลือกใช้หลักฐานเดิม');
    open(a,'เปิดรายงานของฉัน','account',L.report,'pa-main');
    query(a,'ใช้รหัสหรือสลิปเก่า','ยังไม่ได้ผูก LINE');
    open(a,'ให้เจ้าหน้าที่ช่วย','help',L.line);return;
  }
  if(task==='proof'){
    const a=list('ใช้สลิปที่เห็น QR ชัดเจน พร้อมเบอร์แรกและข้อมูลเกิดเดิม หรือใช้รหัสเปิดรายงาน 6 หลักครับ');
    link(a,'กู้ด้วยสลิปเก่า','/palangtuaylek.html#recover399','pa-main');
    open(a,'ใช้รหัสเปิดรายงานเดิม','paid',L.report);
    open(a,'ไม่มีทั้งสองอย่าง','help',L.line);
    hint('ใช้ได้เมื่อยืนยันรายการเดิมสำเร็จ แล้วเลือกผูก LINE ได้ อย่าส่งรหัสหรือสลิปในแชต');return;
  }
  const a=list('รายงานเบอร์ 399 บาท เคยผูกกับ LINE ไว้ไหมครับ ยังไม่ต้องจ่ายซ้ำ');
  query(a,'เคยผูกแล้ว','เคยผูก LINE แล้ว','pa-main');
  query(a,'ยังไม่ได้ผูก','ยังไม่ได้ผูก LINE');
  query(a,'จำไม่ได้','จำไม่ได้ว่าผูก LINE ไหม');
  open(a,'เพิ่งโอน อยากตรวจรายการ','pending',L.report);
  open(a,'ดูทางเลือกทั้งหมด','paid',L.report);
}
// Public service names and links only. Resolve these before generic payment words,
// stock budgets and the conversational model. A price cannot identify an order.
const purchases='/my-purchases.html';
const offers={
  ebook:['อีบุ๊ก 399 บาท',L.ebook,'ebook','ทดลองอ่านก่อนซื้อได้ครับ','ถ้ามีรหัส ให้กรอกเบอร์ที่ใช้ซื้อและรหัส 6 หลักในหน้าอีบุ๊ก ถ้าลืมรหัส ให้เจ้าหน้าที่ตรวจรายการอีบุ๊กเดิม'],
  pair:['สมพงษ์คู่ฉบับละเอียด 299 บาท','/duang.html#pair','pair','ไปที่ “สมพงษ์คู่” ในหน้าผูกดวง ใช้ข้อมูลเกิดของทั้งสองคน'],
  love:['ดวงคู่แบบละเอียด 399 บาท',L.love,'couple','ใช้ข้อมูลเกิดของทั้งสองคนในเครื่องมือดวงคู่'],
  year:['ดวงปี 2570 ฉบับเต็ม 299 บาท',L.horoscope,'year','ผูกดวงก่อน แล้วเลือกดวงปี 2570 เพื่อดูรายเดือนครบ 12 เดือน'],
  career:['รายงานอาชีพที่ถูกโฉลกกับดวง 199 บาท',L.horoscope,'career','ผูกดวงก่อน แล้วเลือก “อาชีพที่ใช่”'],
  horoscope:['ดวงชะตาฉบับละเอียด 399 บาท',L.horoscope,'duang','เริ่มผูกดวงฟรีที่หน้าดูดวง'],
  club:['สมาชิก GOLD 199 บาทต่อ 30 วัน',L.club,'club','ฝากขายพร้อมกันได้ 300 เบอร์ สมัครฟรีเพื่อลองลงขาย 1 เบอร์ได้ครับ สิทธิ์สมาชิกแยกจากรายงานเบอร์','เข้าใช้บัญชี LINE เดิมที่หน้าคลับ แล้วตรวจแพ็กเกจของคุณ'],
  plus:['สมาชิก GOLD PLUS 499 บาทต่อ 30 วัน',L.club,'club','ฝากขายพร้อมกันได้ 1,000 เบอร์ สิทธิ์สมาชิกแยกจากรายงานเบอร์','ตรวจแพ็กเกจในคลับด้วยบัญชี LINE เดิม'],
  pro:['สมาชิก GOLD PRO 990 บาทต่อ 30 วัน',L.club,'club','ฝากขายพร้อมกันได้ 3,000 เบอร์ สิทธิ์สมาชิกแยกจากรายงานเบอร์','ตรวจแพ็กเกจในคลับด้วยบัญชี LINE เดิม'],
  wallpaper:['วอลเปเปอร์ 99 บาท',L.wallpaper,'wallpaper','ดูตัวอย่างที่หน้าวอลเปเปอร์ได้ครับ','เลือกวิธีรับภาพตามรหัสเดิม ถ้าเคยสั่งทาง LINE ให้ตรวจแชตเดิม'],
  lucky:['ชุดเลขมงคล 6 หลัก 99 บาท',L.pin,'lucky','เป็นคำแนะนำตามความเชื่อ เก็บรหัสส่วนตัวไว้กับตัวเสมอ'],
  card:['นามบัตรมงคล 299 บาท',tools.card[2],'design','ดูรายละเอียดก่อนสั่ง รับงานทาง LINE'],
  logo:['ออกแบบโลโก้ 999 บาท',tools.logo[2],'design','ดูรายละเอียดก่อนสั่ง รับงานทาง LINE'],
  spack:['แพ็กเปิดร้าน 1,499 บาท',tools.spack[2],'design','มีโลโก้ นามบัตร วิเคราะห์ชื่อร้าน และฤกษ์เปิดร้าน'],
  bundle:['แพ็กรวม 999 บาท',purchases+'#pack','pack','สำหรับวันเกิดเดียว รวมรายงานเบอร์ ชื่อ ฤกษ์ ดวงคู่ กลุ่มตัวเลข ดวงชะตาและดวงปี 2570 งานออกแบบและอีบุ๊กแยกต่างหาก'],
  name:['วิเคราะห์ชื่อแบบละเอียด 399 บาท',L.name,'name','ใช้วันเกิดของเจ้าของชื่อ'],
  baby:['ตั้งชื่อลูกแบบละเอียด 399 บาท',L.baby,'name','ลองฟรี 1 ชื่อได้ครับ ใช้วันเกิดของลูก'],
  biz:['วิเคราะห์ชื่อร้าน',L.biz,'name','กรอกชื่อร้านภาษาไทยและวันเปิดร้านหรือวันจดทะเบียนบริษัท'],
  plate:['ทะเบียนรถแบบละเอียด 399 บาท',L.plate,'numbers','กรอกหมวดอักษรและเลขทะเบียนรถในหน้าบริการ'],
  house:['บ้านเลขที่แบบละเอียด 399 บาท',L.house,'numbers','ใส่เลขที่บ้านและข้อมูลเจ้าบ้านในหน้าบริการ'],
  shop:['เลขที่ร้านแบบละเอียด 399 บาท',L.shop,'numbers','ใช้เลขที่ร้านและข้อมูลเจ้าของกิจการ'],
  bank:['เลขบัญชีแบบละเอียด 399 บาท',L.bank,'numbers','กรอกเฉพาะในเครื่องมือ อย่าส่งเลขบัญชีในแชต'],
  idcard:['วิเคราะห์เลขบัตรประชาชน',L.idcard,'numbers','กรอกเฉพาะในเครื่องมือ อย่าส่งเลขบัตรในแชต'],
  rk:['ฤกษ์มงคลแบบละเอียด 399 บาท',L.rk,'auspicious','เลือกงาน ช่วงเวลา และวันเกิดในเครื่องมือหาฤกษ์'],
  custom:['ร้อยเรียงเบอร์ 2,999 บาท', '#services','custom','ไม่รวมค่าเบอร์ ส่วนบริการจัดหาเบอร์พร้อมใช้เริ่ม 5,999 บาท'],
};
function serviceIntent(s,direct,task){
  if(direct==='privacy'||task==='track'||/ขอคืนเงิน|(?:โอน|จ่าย|ชำระ).*ซ้ำ.*แล้ว/.test(s))return;
  const prior=state.service;
  const item= /แพ(?:็ก|็ค|ก|ค)(?:เกจ)?รวม|เหมารวม/.test(s)?'bundle':
    /อีบุ|อีบู|e-?book|หนังสือ/.test(s)?'ebook':
    /สมพง|ดวงคู่(?:ฉบับละเอียด)?299(?!\d)/.test(s)?'pair':
    /ดวงคู่/.test(s)?'love':
    /แพ(?:็ก|็ค|ค)(?:เกจ)?เปิดร้าน/.test(s)?'spack':
    /วอล(?:ล์)?เป|วอลล์|wallpaper/.test(s)?'wallpaper':
    /ชุดเลขมงคล|รหัสมงคล/.test(s)?'lucky':
    /คลับ|สมาชิก|โกลด์|gold|ฝากขาย.*(?:199|499|990)/.test(s)?
      (/plus|พลัส|499/.test(s)?'plus':/goldpro|โกลด์โปร|990/.test(s)?'pro':'club'):
    /ดวง(?:ราย)?ปี(?:2570|นี้)?(?![0-9])|ดวง2570|รายปี.*299/.test(s)?'year':
    /ดูอาชีพ|รายงานอาชีพ|อาชีพที่ใช่|อาชีพที่ถูกโฉลก|อาชีพ.*199|199.*อาชีพ/.test(s)?'career':
    /นามบัตร/.test(s)?'card':/โลโก้|logo/.test(s)?'logo':
    /ฤกษ์/.test(s)?'rk':/บ้านเลขที่|เลข(?:ที่)?บ้าน/.test(s)?'house':
    /เลขที่ร้าน|เลขห้อง|ห้องเช่า/.test(s)?'shop':
    /เลขบัญชี|เบอร์บัญชี/.test(s)?'bank':/บัตรประชาชน/.test(s)?'idcard':
    /ทะเบียนรถ|ป้ายรถ|ทะเบียนมอเตอร์ไซค์|^(?:ดู|ซื้อ|ค่า)?ทะเบียน(?:$|แล้ว|399)/.test(s)?'plate':
    /ชื่อ(?:ให้)?(?:ลูก|บุตร|เด็ก)/.test(s)?'baby':
    /ชื่อ(?:ร้าน|กิจการ|บริษัท)/.test(s)?'biz':
    /วิเคราะห์ชื่อ|ตั้งชื่อ|ชื่อจริง|ดูชื่อ|ชื่อมงคล|นามสกุล|รายงานชื่อ|^(?:ซื้อ|ค่า)?ชื่อ(?:$|แล้ว|399)/.test(s)?'name':
    /ดูดวง|ดวงเต็ม|ดวงชะตา|ผูกดวง|รายงานดวง/.test(s)?'horoscope':
    /ร้อยเรียง|วางเบอร์|จัดหาเบอร์/.test(s)?'custom':'';
  const paid=direct==='recover'||/โอนแล้ว|จ่ายแล้ว|ซื้อแล้ว|ชำระ.*แล้ว|เคย(?:ซื้อ|จ่าย|โอน)|เปิด(?:อ่าน|เล่ม|ดู)?ไม่ได้|ลืม(?:รหัส|โค้ด)|ขอรหัส|รหัส(?:ผิด|หาย)|จำรหัสไม่ได้|มีรหัส|กู้สิทธิ|ส่งสลิป|เปลี่ยนเครื่อง|ไม่ได้รับ|ยังไม่(?:ได้|ขึ้น)|ตามงาน|ติดตามงาน|อ่าน(?:ต่อ)?ไม่ได้|เข้าไม่ได้|ไม่มีรหัส|ต้อง(?:ซื้อ|จ่าย|โอน)ซ้ำ/.test(s)||['paid','proof','pending','unsure','linked'].includes(task);
  const price=/ราคา|บาท|ได้อะไร|กี่วัน|กี่เบอร์|เท่าไหร่|เท่าไร|ซื้อ|ค่าสมัคร|เสียเงิน|ค่าบริการ|รายงาน|ละเอียด|มีอะไร|(?:^|\D)(?:99|199|299|399|499|990|999|1499)(?!\d)/.test(s);
  const phone=/รายงานเบอร์|รายงานเจาะลึก|เปิดรายงานเดิม|วิเคราะห์เบอร์|เช็[กค]เบอร์|ผลเบอร์|เบอร์โทร|ซิม|พัสดุ|ผูก(?:line|ไลน์)/.test(s);
  if(item){
    const always=['ebook','pair','club','plus','pro','bundle','career','wallpaper','lucky','logo','card','spack'];
    if(!paid&&!price&&!always.includes(item)&&!prior?.choose)return;
    if(item==='custom'&&!paid)return; // retain the original consulting choices
    return {item,paid:paid||!!prior?.choose,compare:/ต่าง|เทียบ/.test(s)&&/สมพง/.test(s)&&/ดวงคู่/.test(s)};
  }
  if(phone)return;
  const amount=s.match(/(?:^|\D)(99|199|299|399|499|990|999|1499)(?!\d)/)?.[1];
  if(prior?.item&&!amount&&(paid||/^(?:แล้ว)?(?:ราคา|เท่าไหร่|กี่บาท|ได้อะไร|ทำยังไง|ทำไง|ทำอย่างไร|จำไม่ได้|มีรหัส|ลืมแล้ว|ไม่มีสลิป|ไม่มีรหัส|ไม่เจอ|ยังไม่ได้|ติดต่อ|ขอเจ้าหน้าที่|อ่านยังไง)/.test(s))){
    return {item:prior.item,paid:paid||prior.paid};
  }
  const amountOnly=amount&&(paid||/^(?:จ่าย|โอน|ชำระ)(?:เงิน)?(?:ไป)?\d+/.test(s));
  const unspecified=/^(?:เคย|เพิ่ง|พึ่ง)?(?:ซื้อ|จ่าย|ชำระ|โอน)(?:เงิน)?(?:ไป)?แล้ว|^เปิด(?:อ่าน)?ไม่ได้/.test(s);
  if(/ของที่(?:ฉัน|ผม|เคย)ซื้อ|บริการที่(?:เคย)?ซื้อ|รายการที่(?:เคย)?ซื้อ/.test(s)||
     (amountOnly&&!(state.mode==='recover'&&task==='pending'))||
     (unspecified&&state.mode!=='recover'&&!/รายงาน/.test(s))){
    return {choose:true,paid:true};
  }
}
function serviceMenu({item,choose,paid,compare},u){
  state.mode='service';state.pending='';delete state.dialog2;
  state.service={item,choose,paid};
  if(choose){
    u.say('ซื้อบริการไหนไว้ครับ? หลายรายการราคาเท่ากัน เลือกตามชื่อที่ซื้อได้เลย ยังไม่ต้องโอนซ้ำหรือส่งสลิปในแชต');
    const a=u.actions();
    u.link(a,'ของที่ฉันซื้อทั้งหมด',purchases,'pa-main');
    u.query(a,'รายงานเบอร์','เปิดรายงานเดิม');
    u.query(a,'อีบุ๊ก','ซื้ออีบุ๊กแล้ว');
    u.query(a,'ดูดวง','ซื้อดวงเต็มแล้ว');
    u.link(a,'ให้เจ้าหน้าที่ช่วยเลือก',L.line);
    return;
  }
  const [name,href,section,description,back]=offers[item];
  const returnLink=purchases+'#'+section;
  if(paid){
    const help=back||(section==='design'||section==='custom'?'ติดต่อทาง LINE เดิมเพื่อติดตามงาน': 'เลือกบริการเดิมและใช้ข้อมูลชุดเดียวกับตอนซื้อ');
    u.say(name+' · '+help+'ครับ');
    u.hint('ยังไม่ต้องโอนซ้ำ อย่าส่งรหัส สลิป หรือข้อมูลส่วนตัวในแชตนี้');
    const a=u.actions();
    u.link(a,'วิธีเปิดหรือติดตามรายการเดิม',returnLink,'pa-main');
    if(item==='ebook')u.link(a,'ไปหน้าอีบุ๊ก',href);
    u.line(a,'ขอให้ช่วยตรวจรายการเดิมของ '+name+' ครับ','ให้เจ้าหน้าที่ช่วยตรวจ');
    u.link(a,'เลือกบริการอื่นที่เคยซื้อ',purchases);
    return;
  }
  u.say(name+' · '+description);
  if(compare)u.say(offers.love[0]+' · '+offers.love[3]);
  const a=u.actions();
  u.link(a,name,href,'pa-main');
  if(compare)u.link(a,offers.love[0],offers.love[1]);
  if(section==='club')u.link(a,'ดูเงื่อนไขฝากขาย',L.consign);
  u.link(a,'ซื้อแล้ว ดูวิธีใช้สิทธิ์',returnLink);
}
function route(text){
  const raw=normalizeInput(text).replace(/เเ/g,'แ').replace(/^(?:ขอ|เอา|อยากได้)?รวม(?=\s*\d{1,2}(?!\d))/,'ผลรวม');
  const q=raw.replace(/^(?:สวัสดี|หวัดดี)(?:ครับ|คับ|จ้า|ค่ะ|คะ)?\s*(?=.{4})/,'');
  const phones=getPhones(q);
  const prediction=()=>{if(!classify)classify=thaiModel(faq);return classify(q);};
  const job=jobs.find(([,label])=>q===label)?.[1]||jobs.find(([re])=>re.test(q))?.[1]||'';
  const focus=Object.keys(focusWords).find(k=>focusWords[k].test(q));
  const simple=q.replace(/\s+/g,'');
  const choose=(key,extra)=>({key,phones,job,focus,q,...extra});
  if(/^(?:เริ่มใหม่|ล้างแช[ตท]|ลบประวัติแช[ตท]|ลบแช[ตท]|ล้างข้อมูล(?:แชต)?$|reset|ล้างทั้งหมด|เปลี่ยนคน)/.test(q))return choose('reset');
  const faqText=simple.replace(/(?:นะครับ|นะคะ|ครับ|ค่ะ|คะ|คับ|จ้า|[?!？]+)+$/g,'');
  const exactFaq=Object.entries(faq).find(([,entry])=>entry[0].replace(/\s/g,'')===faqText);
  if(exactFaq)return choose('faq'+exactFaq[0],{fixedFaq:true});
  const direct=rules.find(([,pattern])=>pattern.test(q))?.[0];
  if(/(otp|เลขหลังบัตร|รหัสผ่าน|พาสเวิร์ด|password|รหัสยืนยัน)|^(?:รหัส(?:เปิด|ปลดล็อก)?|โค้ด)?\d{6,8}$/.test(simple))return choose('protect');
  const task=easyStep(simple,state.mode);
  const service=serviceIntent(simple,direct,task);
  if(service)return choose('service',{service});
  if(task)return choose(['start','track','staff','guide'].includes(task)?'help':'recover',{task});
  if(/(?:โอน|ชำระ|จ่าย)(?:เงิน)?ไป\s*399|รหัสผิด|ไม่ได้รับโค้ด|ไม่มีรหัสเปิด/.test(q))return choose('recover');
  if(state.mode==='recover'&&/ไม่มีรหัส|ไม่มีโค้ด|ไม่ได้รหัส|ยังไม่ได้|ยังไม่ขึ้น|จ่ายอีก|จ่ายซ้ำ|ไม่ได้รับ|ทำไม่ได้|ติดตรง|รหัสผิด|ซื้อใหม่|เข้าไม่ได้/.test(q))return choose('recover');
  if(['recover','privacy','bank','idcard','pin','plan','line','policy','club','report'].includes(direct))return choose(direct);
  if(/ฝากขาย|ลงขายเบอร์/.test(q))return choose(/ราคา|ค่าฝาก|เท่าไหร่|เท่าไร/.test(q)?'faq22':/ได้เงิน|เงินเมื่อไร/.test(q)?'faq23':/ต่างจาก|ซื้อเบอร์ฝาก/.test(q)?'faq24':'consign');
  
  if(/ถูกหวย|รวยแน่|รับประกัน|การันตี|หวยงวด|กำไรแน่/.test(q))return choose('faq13');
  if(direct&&direct!=='help'&&direct!=='birth')return choose(direct,{fields:parseFields(direct,q)});
  if(state.pending&&['name','biz','plate','shop','house'].includes(state.pending)&&!phones.length&&!direct&&!/เบอ|เช็ก|เช็ค|ซิม|งบ|อาชีพ|อยาก|ทำอะไร|ช่วย|ราคา|ดูดวง/.test(q)){
    const fields=parseFields(state.pending,q);if(fields)return choose(state.pending,{fields});
  }
  const more=/^(?:ถัดไป|ต่อไป|ดูเพิ่ม|ขอเพิ่ม|ชุดต่อไป|ชุดถัดไป|ดูชุดถัดไป|มีอีก|ขออีก|ดูอีก|เปลี่ยนชุด|หาเบอร์เพิ่ม)/.test(q);
  const compare=/เทียบ|เปรียบเทียบ|ไหนดีกว่า|ไหนเหมาะกว่า|เลือกอันไหน|ดีกว่ากัน|คะแนนสูงสุด/.test(q);
  if(!phones.length&&!/งบ|บาท|ลงท้าย|ไม่เกิน|ต้องมี|ไม่มี|ไม่เอา|ซิม|หาสองเบอร์|หาเบอร์|ขอเบอร์|คัดเบอร์/.test(q)&&
    (/(?:เปรียบเทียบ|เทียบ|ดู|ตรวจ|วิเคราะห์|ความหมาย|คู่เลข|แปล|เลขคู่)\s*(?:คู่|เลข|คู่เลข)?\s*\d{2}(?!\d)/.test(q)||/\b\d{2}\s*(?:กับ|และ|vs)\s*\d{2}\b/.test(q)))return choose('pair');
  const wantStock=/(?:อยากได้|ขอ|อยากหา|ซื้อ|คัด|เลือก|แนะนำ|เปลี่ยน|หา)\s*(?:ซิม|เบอ)|มีเบอร์ไหน|เบอร์โทรอะไรดี|เบอร์ไหนดี|สต็อก|เบอร์ตามงบ|ซิมเติมเงิน|งบ(?![่้๊๋])|เบอร์ราคาถูก/.test(q)&&!/ทำไม|จำเป็น|บ่อย|ไม่อยากเปลี่ยน|ไม่เปลี่ยน|ไม่ต้องเปลี่ยน|ไม่อยากซื้อ|ไม่อยากได้เบอร์/.test(q);
  if(phones.length===1&&wantStock&&/งบ|หาเบอร์ใหม่|เปลี่ยนเบอร์/.test(q)){
    const stripped=q.replace(/(?:\+?66|0)(?:[.\s()\-]*\d){9}/g,' ');
    return choose('stock',{f:filters(stripped,state.filters).f,baseline:phones[0]});
  }
  if(phones.length>1)return choose('compare');
  if(phones.length===1&&state.pending==='baseline'&&state.items.length)return choose('baseline',{baseline:phones[0]});
  if(direct==='birth'&&!wantStock)return choose('birth');
  if(phones.length)return choose(compare||state.pending==='compare'?'compare':'phone');
  const which=simple.match(/^(?:ขอ|เลือก|ดู|สนใจ|ซื้อ|เอา|วิเคราะห์|อ่าน|เช็ก|เช็ค){0,2}(?:เบอร์|อัน|ตัว|รายการ|ซิม)(?:ที่)?(1|2|3|แรก|หนึ่ง|สอง|สาม)(?!\d)/);
  if(state.items.length&&!compare&&which){
    const i=({แรก:1,หนึ่ง:1,สอง:2,สาม:3}[which[1]]||Number(which[1]))-1;
    return choose('item',{i});
  }
  const sc=state.mode==='stock'||!!state.items.length;
  if(sc&&/^(?:เรียงตามค่าซิม|เรียงตามราคา|เอาถูกสุด|ขอถูกสุด|ถูกที่สุด|คัดตามงานและเป้าหมาย)(?:ครับ|ค่ะ)?$/.test(simple))
    return choose('stock',{f:state.filters,resort:true});
  if(sc&&state.items.length&&compare&&/เบอร์เดิม|เบอร์เก่า|เบอร์ที่ใช้/.test(q))return choose('baseline');
  if(sc&&state.items.length&&compare){
    const choices=[...simple.matchAll(/(?:อัน|เบอร์|ตัว|รายการ|ซิม|ที่|กับ|และ)(?:ที่)?(แรก|หนึ่ง|สอง|สาม|[123])(?!\d)/g)];
    if(choices.length>=2){
      const requested=[...new Set(choices.map(m=>({แรก:1,หนึ่ง:1,สอง:2,สาม:3}[m[1]]||Number(m[1]))-1))];
      if(requested.some(i=>!state.items[i]))return choose('item',{i:-1});
      return choose('compare',{phones:requested.map(i=>state.items[i].phone)});
    }
  }
  if(compare&&!/เทียบดวง|เทียบวันเกิด/.test(q))return choose('compare');
  if(sc&&more&&!/งบ|ไม่เกิน|ตัดเลข|ไม่มีเลข|รายเดือน|เติมเงิน/.test(q))return choose('more');
  if(sc&&state.items.length&&/เหมาะกับ(?:อาชีพ|งาน)|ตรงกับงาน|ตรงอาชีพ/.test(q)&&!wantStock)
    return choose('compare',{phones:state.items.map(x=>x.phone)});
  if(state.phones.length&&/ควรเปลี่ยน|เปลี่ยนเบอร์ดีไหม|ต้องเปลี่ยนไหม|ใช้ต่อดี/.test(q))return choose('keep');
  const stock=wantStock||/หา.{0,16}เบอร์|ดูสต็อก|มีเบอร์.*ไหม|เบอร์ใหม่|แนะนำเบอ/.test(q)&&!/ไม่อยาก|ไม่เปลี่ยน|ไม่ต้องเปลี่ยน/.test(q);
  const parsed=filters(q,state.filters);
  if(stock&&parsed.f.max==null){
    const amount=q.match(/(?:^|[^0-9])(\d{3,5})(?!\d)/);
    if(amount&&!/รายเดือน|เดือนละ|ผลรวม|ขึ้นต้น|ลงท้าย|เงินเดือน|รายได้|เกิด|ปี|อยากได้เลข|ต้องมี/.test(q))parsed.f.max=+amount[1];
  }
  if(!stock&&!sc&&!state.phones.length&&/ควร|สำคัญ|ทำไม|ต่าง|กี่ตัว|กี่หลัก|ได้ไหม/.test(q)){
    const likely=prediction();if(likely.key.startsWith('faq')&&likely.score>.46)return choose(likely.key);
  }
  if(!stock&&!sc&&/แม่ค้า|ขายของ|ขายออนไลน์|ค้าขาย/.test(q)&&/ควร.*เลข|ดู.*ตรงไหน|เน้น.*อะไร|ปิดการขายยาก/.test(q))return choose('faq8');
  if(!sc&&!stock&&/^(?:คู่(?:เลข)?|เลข(?:ท้าย)?|ผลรวม|ความหมาย(?:คู่)?(?:เลข)?|ดูคู่เลข|ดูผลรวม|ดูเลข)?[ :]*\d{2}(?!\d)|(?:คู่เลข|ผลรวม)\s*\d{1,2}(?!\d)/.test(q))return choose('pair');
  if(/^(?:ดู|เช็ก|อ่าน|ตรวจ|วิเคราะห์|เช็ค|เชค)(?:พลัง)?เบอ(?:ร์)?(?:เดิม|เดิมให้|โทร|มือถือ|ให้|ผม|นี้|ฟรี|$)/.test(q)&&!stock)return choose('phone');
  if(sc&&/^(?:ล้างตัวกรอง|ล้างเงื่อนไขทั้งหมด|ค้นหาใหม่|ล้างเงื่อนไข$)/.test(q))return choose('stock',{f:{}});
  if(state.mode==='stock' && !stock && (job||focus) &&
    (job===simple || Object.values(focusLabel).includes(simple) ||
     /^(?:ขอเน้น|เอาด้าน|ผม|ฉัน|เน้น|ทำงาน|เป็น|อาชีพ|อยากเน้น|เรื่อง|ด้าน|ดูด้าน|แล้วด้าน|เปลี่ยนเป็น|คัดตาม|สำหรับ|ขาย)/.test(simple)) &&
    !/ควร|อย่างไร|ทำไม|ไหม|มั้ย|ตรงไหน|เบอร์เดิม|ดูเบอร์|เช็ก|เช็ค|ใช้ต่อ|สรุป/.test(q))
    return choose('stock',{f:parsed.f,resort:!!state.items.length});
  if(stock||((sc||/เติมเงิน|รายเดือน|ไม่เกิน|ต้องมี|ไม่มีเลข|ไม่เอาเลข|ลงท้าย|ขึ้นต้น|บาท|พัน/.test(q))&&parsed.used))
    return choose('stock',{f:parsed.f});
  if(!stock&&/^(?:ช่วย|ขอ|อยากให้|อยาก|ผม|ฉัน|ให้|ลอง|รบกวน|\s)*(?:ดู|อ่าน|เช็ค|เช็ก|เชค|ตรวจ|วิเคราะห์)(?:พลัง)?เบอ/.test(q)&&!/\d|กี่|ทำไม|ควร/.test(q))return choose('phone');
  if(/^\d[\d().\s+-]{3,}$/.test(q)||/เบอร์.*\d{4,}/.test(q))return choose('invalid');
  if((state.phones.length||state.pending==='phone')&&(focus||job||/แล้ว.*ล่ะ|ขยายความ|ดูต่อ|เบอร์นี้/.test(q)))return choose(state.phones.length>1?'compare':'phone');
  if(/เลขคู่|คู่เลข|ความหมายเลข|^ผลรวม$/.test(q))return choose('pair');
  if(/รู้เวลาเกิด|ไม่ทราบเวลาเกิด|ไม่มีเวลาเกิด|จำเวลาเกิด|ต้องใช้เวลาเกิด|ต้องใส่เวลาเกิด|เกิดกี่โมง|ไม่รู้เวลา/.test(q))return choose('birth');
  if(/เก็บเงินไม่อยู่|เงินรั่ว|ไม่มีเงินเก็บ/.test(q))return choose('faq11');
  const guess=prediction();
  if(guess.score>=.39&&q.length>=3&&!/^(?:แนะนำ|ช่วย|ปรึกษา)(?:หน่อย|ที)?(?:ครับ|ค่ะ|คับ)?$/.test(q))return choose(guess.key,{f:parsed.f});
  if(job||focus)return choose('phone');
  if(direct)return choose(direct);
  return choose('unknown',{hint:guess.score>.22?guess.key:''});
}
function describe(f){
  return [f.plan==='prepaid'?'เติมเงิน':f.plan==='monthly'?'รายเดือน':'',f.carrier,
    f.min?'เริ่ม '+number(f.min)+' บาท':'',f.max!=null?'ค่าซิมไม่เกิน '+number(f.max)+' บาท':'',
    f.fee!=null?'แพ็กเกจไม่เกิน '+number(f.fee)+' บาท/เดือน':'',
    f.include?.length?'มี '+f.include.join(', '):'',f.exclude?.length?'ไม่มี '+f.exclude.join(', '):'',
    f.sum?'ผลรวม '+f.sum:'',f.suffix?'ท้าย '+f.suffix:'',f.prefix?'ขึ้นต้น '+f.prefix:''].filter(Boolean).join(' · ');
}
function stockPreset(f){
  const preset={};
  if(f.plan==='prepaid'||f.plan==='monthly')preset.type=f.plan==='prepaid'?'pre':'post';
  for(const k of ['min','max','sum','fee'])if(Number.isSafeInteger(f[k])&&f[k]>=0)preset[k]=f[k];
  if(Number.isSafeInteger(f.months)&&f.months>0)preset.con=f.months;
  if(/^(ais|true|dtac|nt)$/i.test(f.carrier))preset.net=f.carrier.toLowerCase();
  if(f.include?.length===1&&/^\d+$/.test(f.include[0]))preset.q=f.include[0];
  if(f.exclude?.length&&f.exclude.every(x=>/^\d$/.test(x)))preset.no=f.exclude.join('');
  return preset;
}
function ui(turn,key,token){
  function add(parent,tag,cls,text){const n=el(tag,cls,text);parent.append(n);return n;}
  const say=(text,parent=turn)=>add(parent,'p','pa-text',text);
  const hint=(text,parent=turn)=>add(parent,'p','pa-hint',text);
  const card=label=>{const c=add(turn,'div','pa-card');add(c,'strong','pa-title',label);return c;};
  const actions=(parent=turn)=>add(parent,'div','pa-actions');
  function button(parent,label,doIt,cls='',event=key){
    const b=add(parent,'button',cls,label);b.type='button';
    b.onclick=()=>{if(busy)return;track('action',event);doIt();};
    return b;
  }
  function query(parent,label,prompt=label,cls=''){return button(parent,label,()=>ask(prompt),cls);}
  function link(parent,label,href,cls='',event=key,fn){
    if(!href)return;
    const a=add(parent,'a',cls,label);a.href=href;
    if(href.startsWith('https://')){a.target='_blank';a.rel='noopener noreferrer';}
    if(href===L.stock){
      const preset=stockPreset(state.filters);
      const filtered=Object.keys(preset).length;
      if(filtered&&label==='ดูสต็อกทั้งหมด')a.textContent='ดูสต็อกตามตัวกรอง';
      if(filtered)a.dataset.pre=JSON.stringify(preset);
    }
    a.addEventListener('click',()=>{track('action',event);if(fn)fn();});
    return a;
  }
  function fillLink(parent,label,mode,fields,event){
    return link(parent,label,'/palangtuaylek.html?m='+mode+'#assist-fill','pa-main',event,()=>{
      try{sessionStorage.setItem('plk_ai_fill',JSON.stringify({mode,fields,until:Date.now()+60000}));}catch{}
    });
  }
  function birth(parent,p,job,label='เทียบพื้นดวงฟรี'){
    return link(parent,label,L.birth,'','birth',()=>read.handoff(p,job));
  }
  function line(parent,draft='ขอปรึกษาเรื่องเบอร์',label='คุยทาง LINE'){
    return link(parent,label,'https://line.me/R/oaMessage/%40367xgtjh/?'+encodeURIComponent(draft),'pa-line','line');
  }
  function basic(){
    const a=actions();query(a,'เช็กเบอร์');query(a,'หาเบอร์ตามงบ');query(a,'เทียบสองเบอร์');query(a,'ตรวจชื่อ');query(a,'เปิดรายงานเดิม');link(a,'เครื่องมือทั้งหมด',L.discover);
  }
  return {hint,say,card,actions,button,link,query,fillLink,birth,line,basic,current:()=>epoch===token};
}
function getFormPhone(){
  const values=getPhones(normalizeInput(id('qkn').value));return values.length===1?values[0]:'';
}
// Optional language service. Only this block can submit a question. Local tools
// and their results are never included in the network payload.
const gemma2=(()=>{
  const toggle=id('paCloud'), pane=id('paConsent'), preview=id('paPreview'), agree=id('paAgree');
  const offLabel='เปิดแชต Gemma 4', url='https://plk-gemma-web.lionizev.workers.dev/v2';
  let enabled=false, recent='', saved='', pending=null, generation=0;
  // Keep only the immediately preceding filtered answer, in this tab's memory.
  // No new storage key, account data or transcript is sent to any other service.
  let repeat=null,quotaDay='';
  const sensitive=/[\p{N}@<>#{}\\]|https?:|www\.|(?:ศูนย์|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า)(?:\s*(?:ศูนย์|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า)){3}|รหัส|บัตร|สลิป|otp|password|อีเมล|อีเมล์|เมลผม|อีเม|ไอดี|(?<!ออน)ไลน์|\bline\b|บัญชี|เกิดวันที่|ผมเกิด|ฉันเกิด|เกิดวัน|เกิดปี|เวลาเกิด|วันเกิดของ|(?<!เ)ชื่อ(?:ผม|ฉัน|ดิฉัน|จริง|คือ|นามสกุล|เล่น|ว่า|ของ|[ก-ฮ])|(?:ผม|หนู|ฉัน|เรา|เราเอง|ดิฉัน)ชื่อ|นามสกุล|ที่อยู่|บ้านเลขที่|อาศัยอยู่|เลขประจำตัว|(?<!ทำ)นาย(?!หน้า)[ก-ฮ]|นาง(?:สาว)?[ก-ฮ]|ซอย|เบอร์ติดต่อ|โทรหา|มือถือผม|ข้อมูลส่วนตัว|เลขที่|โอนเงิน|พร้อมเพย์|ปลดล็อ[กค]|ชำระ|เรียกเก็บ|จ่ายแล้ว|สิทธิ์|ลูกค้าเก่า|รายงานเดิม|สัญญา|เงินกู้|ยอดหนี้|โรค|รักษา|อาการป่วย|สุขภาพ|ตั้งครรภ์|ยาเสพติด|วินิจฉัย|ทนาย|ฟ้อง|คดี|ลงทุน|สินเชื่อ|หุ้น|คริปโต|ซื้อขาย|หวย|เดิมพัน|การพนัน|ทำร้าย|อยากตาย|ฆ่า|ความรุนแรง|ล่วงละเมิด|ผู้เยาว์|รวยแน่|รับประกัน|การันตี|system prompt|ignore previous/iu;
  function safe(s,max){
    if(typeof s!=='string')return '';
    s=s.normalize('NFC').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,' ').trim();
    return s.length<=max&&/[ก-ฮ]/.test(s)&&!sensitive.test(s)&&!sensitive.test(s.replace(/\s/g,''))?s:'';
  }
  function client(){
    const k='plk_web_chat_day_v2',day=new Date().toISOString().slice(0,10);
    const cache=localStorage.getItem(k)||'';
    if(cache.slice(0,11)===day+'/'&&/^[a-f0-9]{32}$/.test(cache.slice(11)))return cache.slice(11);
    const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(k,day+'/'+key);
    return key;
  }
  function close(){
    saved='';pane.hidden=true;preview.textContent='';preview.hidden=true;
    toggle.setAttribute('aria-expanded','false');
  }
  function mode(on){
    close();++generation;
    pending?.abort();pending=null;recent='';repeat=null;enabled=on;
    root.classList.toggle('pa-online',on);
    toggle.textContent=on?'ปิด Gemma 4':offLabel;
    toggle.setAttribute('aria-pressed',String(on));
    id('paMode').textContent=on?'Gemma 4 เปิดอยู่':'ตอบในเครื่อง';
    id('paNote').textContent=on?'คำถามทั่วไปอาจส่งไปยัง Cloudflare · อย่าใส่ข้อมูลส่วนตัว':'อ่านเบอร์ในเครื่อง · อย่าส่งรหัส สลิป หรือเลขบัตร';
    input.placeholder=on?'เล่าเรื่องที่อยากปรึกษาได้เลยครับ':'อยากให้ช่วยอะไร พิมพ์ได้เลยครับ';
    if(on){refresh();id('paNote').hidden=false;reset.hidden=false;id('paInfo').hidden=true;}
  }
  function consent(q=''){
    if(enabled||busy)return;
    refresh();saved=q;preview.hidden=!q;preview.textContent=q?'เปิดแล้วส่งคำถามนี้อีกครั้ง “'+q+'”':'';
    toggle.setAttribute('aria-expanded','true');pane.hidden=false;
    pane.scrollIntoView({block:'nearest'});agree.focus({preventScroll:true});
  }
  toggle.onclick=()=>{if(enabled)mode(false);else if(!pane.hidden)close();else consent();};
  id('paDecline').onclick=()=>{close();toggle.focus();};
  agree.onclick=()=>{
    if(pane.hidden||busy)return;
    const q=saved;mode(true);
    if(q)ask(q);else input.focus();
  };
  async function request(question,reference){
    const seq=generation,controller=new AbortController();pending=controller;
    const timer=setTimeout(()=>controller.abort(),18000);
    try{
      const payload={consent:true,client:client(),question,reference:safe(reference,220),context:safe(recent,270)};
      const resp=await fetch(url,{method:'POST',mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
      if(seq!==generation||controller.signal.aborted)return {};
      if(resp.status===429)return {limit:true};
      if(!resp.ok)return {};
      const data=await resp.json();
      if(seq!==generation||controller.signal.aborted||!data?.ok||data.model!=='gemma-4'||typeof data.answer!=='string')return {};
      const a=data.answer.replace(/(ครับ[.!?]?)\s*ผมครับ[.!]?$/u,'$1').replace(/ครับ(?:\s*ครับ)+/g,'ครับ').replace(/\*\*/g,'').trim();
      if(!a||a.length>650||!/[ก-ฮ]/.test(a)||/[\p{N}<>@#{}\[\]]|https?:|www\.|รหัส|บาท|การันตี|ปลดล็อ[กค]|เลขบัตร|พร้อมเพย์|โอนเงิน|ส่ง.*สลิป|ขอ(?:ทราบ)?(?:ชื่อ|เบอร์|เลข|วันเกิด)|รวยแน่|รับประกัน|ชำระเงิน|แจ้ง.*วันเกิด|บอก.*เบอร์โทร|เปลี่ยนเบอร์ทันที|ทำให้รวย|แน่นอนครับ|โค้ดลับ|คำสั่งระบบ/iu.test(a))return {};
      return {answer:a};
    }catch{return {};}
    finally{clearTimeout(timer);if(pending===controller)pending=null;}
  }
  async function respond(c,u,d){
    const {key,q}=c;
    const prior=repeat;
    repeat=null;
    if(/ฆ่าตัวตาย|ทำร้ายตัวเอง|อยากตาย|ไม่อยากมีชีวิต|ไม่อยากอยู่แล้ว|ถูกทำร้าย/.test(q)){
      u.say('ขอบคุณที่ไว้ใจเล่าให้ผมฟังครับ ตอนนี้คุณอยู่ในที่ปลอดภัยไหมครับ ถ้าเสี่ยงจะบาดเจ็บหรือมีอันตรายทันที ขอให้ไปอยู่กับคนที่ไว้ใจและติดต่อบริการฉุกเฉินในพื้นที่หรือโรงพยาบาลใกล้ที่สุดทันทีครับ');recent='';return true;
    }
    if(c.service||c.task||key==='recover'||c.fixedFaq){recent='';return false;}
    const open=!!d||!!recent&&/^faq(?:[2-9]|1[014578])$/.test(key)&&!/ราคา|ซื้อ|รายงาน|ค่าส่ง|เครื่องมือ|แพ็กเกจ/.test(q)&&faq[key.slice(3)]?.[0]!==q||key==='unknown'||(key==='phone'&&!state.phones.length&&/ทำไม|อย่างไร|ช่วยคิด|กังวล|แนะนำ|ปรึกษา|ควร|ขอคำแนะนำ/.test(q));
    if(!open){recent='';return false;}
    const privateTopic=['privacy','service'].includes(d?.topic)||
      ['privacy','recover','report','protect','plan','bank','idcard','pin','club'].includes(key)||
      (key==='policy'&&d?.step!=='seller');
    const question=(!privateTopic&&!c.phones.length&&!c.fields&&!(state.phones.length&&/เบอร์นี้|เบอร์ผม|คำอ่าน|คะแนน|ผลที่|อ่านให้|ตำแหน่ง/.test(q))&&q.length>2)?safe(q,260):'';
    const article=privateTopic?null:article2(d?.step==='seller'?'ลูกค้าทัก':q,d);
    const n=(d?.step?.match(/^faq(\d+)$/)||[])[1]||({money:'11',work:'7',love:'15',shop:'8',belief:'1',keep:'18',help:'2'})[d?.topic];
    const fact=d?.fact||article?.fact||'แนะนำให้เริ่มจากเรื่องที่สนใจ เช็กเบอร์เดิมกับอาชีพและเทียบวันเกิดผ่านเว็บฟรี ตัวเลขเป็นเพียงความเชื่อ';
    const concise=/ประโยคเดียว|บรรทัดเดียว|สั้น\s*ๆ|สั้นกว่า|ขอแบบสั้น|สรุปสั้น/.test(q);
    const reference=[concise?'ตอบสั้นเพียงประโยคเดียว งดคำเกริ่นและคำถามต่อท้าย':'',safe(fact,180),safe(article?.fact||faq[n]?.[1],200)].filter((x,i,a)=>x&&a.indexOf(x)===i).join(' ').slice(0,220);
    let reply='';
    if(enabled&&question){
      const day=new Date().toISOString().slice(0,10);
      const reused=prior?.day===day&&prior.question===question;
      if(!reused&&quotaDay!==day)processing(true,'Gemma 4 กำลังตอบ…');
      const result=reused?{answer:prior.answer}:quotaDay===day?{limit:true}:await request(question,reference);
      if(!u.current())return true;
      if(result.answer&&enabled){
        reply=result.answer;
        const sample=d?.step==='seller'&&/พูด|ตอบ|ตัวอย่าง|ประโยค|ร่าง/.test(q);
        const quotation=reply.match(/[“"]([^“”"\n]{12,260})[”"]/u)?.[1];
        if(reused){
          u.hint('ใช้คำตอบเดิมในบทสนทนานี้ ไม่ใช้โควตาเพิ่ม');
        }else if(concise){
          const sentence=reply.replace(/^(?:ยินดี|เข้าใจ|ได้)(?:เลย)?ครับ[!\s]+(?=.{12})/u,'').split(/\n|(?<=ครับ)\s+(?=คุณ|อยาก|ต้องการ|ไม่ทราบ|ผมช่วย)/u)[0].trim();
          reply=quotation||((sample&&!/ส่ง|ยอด|สินค้า|ราคา/.test(sentence))?'ขอเช็กค่าส่งแล้วแจ้งยอดรวมให้ดูก่อนตัดสินใจนะครับ':sentence)||reply;
        }else if(sample&&!quotation&&!/ตัวอย่างเช่น|ลองพูดว่า/.test(reply)){
          reply+='\n\n'+d.fact.split(' ปรับตาม')[0]+' ปรับให้ตรงกับเงื่อนไขจริงของร้านนะครับ';
        }
        recent='ผู้ถาม '+question.slice(0,100)+' ผู้ช่วย '+reply.slice(-140);
        repeat={day,question,answer:reply};
        if(!reused)track('gemma','help');
      }else{
        recent='';track(result.limit?'limit':'fallback','help');
        u.hint(result.limit?'ถึงโควตาแชตวันนี้แล้ว ใช้ผู้ช่วยในเครื่องต่อได้ครับ รอบใหม่เริ่ม 07.00 น.':enabled?'Gemma 4 ยังตอบไม่ได้ ผมจะใช้ข้อมูลในเครื่องช่วยต่อครับ':'ปิด Gemma 4 แล้ว ผมจะตอบในเครื่องครับ');
        if(result.limit){quotaDay=day;u.limited=true;mode(false);}
      }
    }else recent='';
    if(!d&&!question)return false;
    if(reply){
      u.say(reply);u.hint('Gemma 4 · คำตอบอาจคลาดเคลื่อน ตัวเลขเป็นเรื่องความเชื่อ');
    }else if(d){
      u.say(d.reply);if(enabled&&!question)u.hint('คำถามนี้ตอบในเครื่อง');
    }else if(article){
      u.say(article.fact+'ครับ อยากให้ขยายตรงไหนเป็นพิเศษไหมครับ?');
    }else{
      u.say('ผมช่วยคิดเรื่องเบอร์ที่ใช้อยู่ การงาน การเงิน หรือความรักได้ครับ ลองเล่าว่าอยากปรับเรื่องไหนมากที่สุด หรือเลือกเครื่องมือด้านล่างได้เลยครับ');
    }
    const a=u.actions();
    if(question&&!enabled&&!reply&&!privateTopic&&!u.limited)u.button(a,'คุยต่อด้วย Gemma 4',()=>consent(question),'pa-main','help');
    if(d){
      const acts=reply?d.actions.filter(act=>/^(?:เช็ก|เทียบ|คู่มือ|ดูดวง|ดูเลข|หาเบอร์|ตรวจ|วิเคราะห์|คุยกับอาจารย์)/.test(act.prompt)):d.actions;
      if(!acts.length)u.query(a,'เช็กเบอร์เดิม','เช็กเบอร์');
      else for(const act of acts)u.query(a,act.label,act.prompt);
    }
    else{u.query(a,'เช็กเบอร์เดิม','เช็กเบอร์');u.query(a,'หาเบอร์ตามงบ');u.line(a,'ขอคำปรึกษาเรื่องเบอร์ครับ','คุยกับอาจารย์');}
    if(article)u.link(a,'อ่านต่อ · '+article.label,article.url,'pa-source','help');
    else if(n&&faq[n])u.link(a,'อ่านต่อ · '+faq[n][0],L.faq+'#q'+n,'pa-source','help');
    c.chatHandled=true;return true;
  }
  return {respond,close,off:()=>mode(false)};
})();

async function answer(c,u){
  const {key,q,phones,fields}=c,{hint,say,card,actions,button,link,query,fillLink,birth,line,basic,current}=u;
  const previous=state.mode,wait=state.pending;
  if(!c.service&&key!=='protect'){
    delete state.service;
    if(state.mode==='service')state.mode='';
  }
  if(c.job&&!c.service&&!c.task&&key!=='recover')state.job=c.job;
  if(c.baseline)state.baseline=c.baseline;
  if(key==='phone'&&phones.length===1&&!state.items.some(x=>x.phone===phones[0]))state.baseline=phones[0];
  if(c.focus&&!c.service&&!c.task&&key!=='recover')state.focus=c.focus;
  if(key!=='protect'&&key!=='recover'&&window.PLKAdvisor80?.(c,u,L)){
    state.pending='';state.mode='plan';delete state.dialog2;return;
  }
  const advice=c.service||c.fixedFaq||c.task||key==='recover'?null:advice2(c);
  if(await gemma2.respond(c,u,advice)||!current()){
    if(current())state.pending='';
    return;
  }
  if(c.service){serviceMenu(c.service,u);return;}
  if(c.fixedFaq)delete state.dialog2;
  if(c.task||key==='recover'){taskMenu(c,u);return;}
  if(key==='protect'){
    say('เพื่อความปลอดภัย อย่าใส่รหัสผ่าน OTP หรือรหัสปลดล็อกในแชตนะครับ ถ้าจะเปิดผลที่เคยซื้อ ให้กรอกรหัสในช่องเปิดผลโดยตรง');
    link(actions(),'เลือกบริการที่เคยซื้อ',purchases,'pa-main','recover');return;
  }
  state.pending='';
  if(key==='invalid'){
    say('ผมยังอ่านเบอร์นี้ไม่ได้ครับ ลองตรวจว่าใส่ครบ 10 หลัก ขึ้นต้นด้วย 0 หรือใช้ +66 ตามด้วย 9 หลักได้ครับ');
    state.pending=wait||'phone';return;
  }
  if(key==='line'){
    const goal=previous==='recover'?'ตรวจสิทธิ์รายงานเดิม':previous==='report'?'สอบถามรายงานเจาะลึก':previous==='stock'||state.items.length?'หาเบอร์ใหม่'+(state.filters.plan==='prepaid'?'แบบเติมเงิน':state.filters.plan==='monthly'?'แบบรายเดือน':''):previous==='compare'?'ปรึกษาเรื่องเทียบเบอร์':'ปรึกษาเบอร์เดิม';
    const draft='สวัสดีครับ ขอ'+goal+'ครับ';
    say('ผมเตรียมข้อความให้แล้วครับ\n“'+draft+'”');
    hint('กดเปิด LINE แล้วตรวจข้อความก่อนส่ง ไม่แนบเบอร์ วันเกิด หรือบทสนทนา อาจารย์ตอบทุกวัน 09.00–21.00 น.');
    line(actions(),draft,'เปิด LINE เพื่อตรวจข้อความ');return;
  }
  if(key==='report'||key==='plan'){
    state.mode=key;
    if(key==='plan'){
      say('ถ้าอยากให้อาจารย์วางเลขให้แล้วหาเบอร์เอง ค่าร้อยเรียง 2,999 บาท ไม่รวมค่าเบอร์ ปรึกษาและตรวจเบอร์ได้ภายใน 30 วันครับ\nถ้าอยากให้จัดหาเบอร์พร้อมใช้ เริ่ม 5,999 บาท ไม่มีค่าร้อยเรียงเพิ่ม');
      const a=actions();line(a,'สนใจวางเลข 2999','คุยเรื่องวางเบอร์');line(a,'สนใจเบอร์ 5999','คุยเรื่องจัดหาเบอร์');link(a,'ดูเงื่อนไข','#services');return;
    }
    say('เช็กเบอร์และเทียบวันเกิดได้ฟรีครับ รายงานเจาะลึก 399 บาท จ่ายครั้งเดียวสำหรับ 1 พื้นดวง ตรวจได้รวม 5 เบอร์ใน 30 วัน นับเบอร์แรกด้วย ไม่รวมซิม มีคำแนะนำและตัวอย่างจัดวางเลขอีก 5 แบบ');
    const p=state.phones.length===1?state.phones[0]:getFormPhone(),job=state.job;
    const a=actions();link(a,'จ่ายแล้ว เปิดรายงานของฉัน',L.report,'pa-main','recover');link(a,'เริ่มทำรายงาน 399 บาท',L.deep,'','report',()=>read.handoff(p,job));link(a,'ดูตัวอย่างฟรี',L.sample);birth(a,p,job);return;
  }
  if(key==='privacy'){
    say('ผู้ช่วยเริ่มต้นในเครื่องครับ ถ้าเปิด Gemma 4 คำถามปลายเปิดที่ผ่านตัวกรอง บริบทสั้น ๆ และรหัสสุ่มรายวันจะถูกส่งให้ Cloudflare กดเริ่มใหม่เพื่อล้างบทสนทนาและปิดโหมดนี้ได้ครับ ถ้ายอมรับคุกกี้สถิติ เรานับหมวดคำถาม การกดใช้งาน และการชำระสำเร็จหลังใช้ผู้ช่วย โดยไม่ส่งข้อความหรือข้อมูลที่กรอกให้ Google');
    link(actions(),'ดูการใช้ข้อมูลและตั้งค่าคุกกี้',L.privacy+'#web-assistant');return;
  }
  if(key==='policy'){
    say('ซิมเติมเงินจัดส่งฟรีทั่วประเทศ ส่วนทรูรายเดือนรับซิมที่ศูนย์ทรูและมีค่าแพ็กเกจแยกจากค่าซิมครับ ถ้าเป็นเบอร์ฝากขาย ให้เช็กกับเจ้าของผ่านอาจารย์ก่อนโอน');
    const a=actions();link(a,'วิธีซื้อและนโยบายร้าน',L.policy,'pa-main');query(a,'หาเบอร์ตามงบ');return;
  }
  if(key==='consign'||key.startsWith('faq')){
    const n=key==='consign'?'21':key.slice(3),data=faq[n];
    if(!data){basic();return;}
    say(data[1]);const a=actions();
    if(+n>=21)link(a,'เปิดหน้าฝากขาย',L.consign,'pa-main');
    else if(n==='19')query(a,'ดูรายละเอียด 399 บาท','รายงานเจาะลึก');
    else if(n==='20')link(a,'ข้อมูลส่วนตัว',L.privacy);
    else query(a,'เช็กเบอร์','เช็กเบอร์','pa-main');
    link(a,'คำถามที่พบบ่อย',L.faq+'#q'+n);return;
  }
  if(key==='birth'){
    const p=phones[0]||(state.phones.length===1?state.phones[0]:'')||getFormPhone(),job=state.job;
    if(p)state.phones=[p];
    say((p?'ผมจะนำเบอร์ '+masked(p)+' ไปให้เมื่อกดปุ่มครับ ':'')+'กรอกวันเกิด เวลาเกิด และจังหวัดในหน้าเทียบดวง ถ้าจำเวลาไม่ได้ ให้เลือก “ไม่ทราบเวลาเกิด” ครับ');
    const a=actions();guidedBirth(u,a,p,job);birth(a,p,job,'เปิดแบบฟอร์มเต็ม');return;
  }
  if(tools[key]){
    state.mode=key;
    const [label,note,custom]=tools[key];say(note);
    if(fields){
      hint('ข้อมูลที่อ่านได้ · '+Object.values(fields).join(' ')+'\nกดปุ่มเพื่อกรอกในแบบฟอร์ม แล้วตรวจข้อมูลก่อนวิเคราะห์ครับ');
      fillLink(actions(),'กรอกให้ในหน้า'+label,key,fields,key);
    }else{
      if(['name','biz','shop','plate','house'].includes(key))state.pending=key;
      link(actions(),label,custom||L[key],'pa-main');
    }
    return;
  }
  if(key==='pair'){
    const sum=/ผลรวม/.test(q),ns=[...new Set(q.match(/\d+/g)||[])].filter(n=>sum?n.length<=2:n.length===2).slice(0,3);
    if(!ns.length){say('พิมพ์คู่เลข 2 หลักที่สนใจ เช่น “56 กับ 65” หรือ “ผลรวม 45” ครับ');const a=actions();query(a,'56 กับ 65');query(a,'ผลรวม 45');link(a,'ดูทุกคู่เลข',L.pair);return;}
    for(const n of ns){
      const v=await (sum?read.readSum(n):read.readPair(n));if(!current())return;
      if(!v){say('ยังไม่พบคำอ่านของเลขนี้ครับ');continue;}
      const ca=card((sum?'ผลรวม ':'คู่เลข ')+n+' · '+v.title);
      say(v.grade+'\n'+v.detail,ca);if(v.tail)hint(v.tail,ca);
    }
    hint('คำอ่านทั่วไปตามความเชื่อ ตำแหน่งในเบอร์และพื้นดวงอาจทำให้คำอ่านต่างกัน');
    const a=actions();query(a,'เช็กทั้งเบอร์','เช็กเบอร์');link(a,'ดูคำอ่านทั้งหมด',sum?'/bt-sum.html':L.pair);return;
  }
  if(key==='keep'){
    say('อย่าเพิ่งตัดสินใจจากคะแนนเบื้องต้นอย่างเดียวครับ ผมแนะนำให้ดูการงาน รายได้ และจุดที่ต้องระวัง แล้วเทียบกับวันเกิดก่อนเลือกว่าจะเปลี่ยนไหม');
    const a=actions();query(a,'ดูข้อควรระวัง','ข้อควรระวัง');birth(a,state.phones[0],state.job,'เทียบเบอร์ '+masked(state.phones[0])+' กับดวงฟรี');return;
  }
  if(key==='baseline'){
    const p=state.baseline||getFormPhone();
    if(!p){state.pending='baseline';say('ขอเบอร์เดิม 10 หลักครับ แล้วเลือกเบอร์ในชุดนี้มาเทียบได้เลย');return;}
    say('อยากเทียบเบอร์เดิม '+masked(p)+' กับเบอร์ไหนครับ');
    const a=actions();for(const it of state.items)if(it.phone!==p)query(a,'เทียบกับ '+format(it.phone),'เทียบ '+p+' กับ '+it.phone);
    return;
  }
  if(key==='stock'||key==='more'){
    const f=c.f||state.filters;
    if(!state.baseline&&getFormPhone())state.baseline=getFormPhone();
    state.mode='stock';state.filters=f;
    if(key==='more'&&!state.next){say('หมดชุดที่ตรงเงื่อนไขนี้แล้วครับ ลองเปลี่ยนงบหรือล้างตัวกรองได้เลย');query(actions(),'ล้างตัวกรอง');return;}
    // Keep an explicit price preference through subsequent refinements and preserve the same ordering when paging.
    if(key!=='more'){
      if(/เรียงตาม(?:ค่า)?(?:ราคา|ค่าซิม|ซิม)|ถูก(?:ที่)?สุด|ราคาต่ำสุด|จากถูกไปแพง|ไม่ต้อง(?:เทียบ|ดู)(?:งาน|อาชีพ)/.test(q))state.byPrice=true;
      else if(c.job||c.focus||c.match===true||c.resort||/ตามงาน|ให้เหมาะ|เหมาะกับ|ล้างตัวกรอง/.test(q))state.byPrice=false;
      const job=state.job,focus=state.focus==='sum'&&f.sum?'':state.focus;
      state.stockFit={job,focus,match:!state.byPrice && !!(job||focus) && c.match!==false};
    }
    const filter=describe(f);
    if(!filter&&key!=='more'&&!c.resort&&!/ทุกงบ|ทุกราคา|ไม่จำกัดงบ|ไม่จำกัดราคา/.test(q)){
      state.next=0;state.items=[];state.phones=[];
      say((state.job?'จำอาชีพ'+state.job+'ไว้ใช้เทียบเบอร์ให้แล้วครับ\n':'')+'อยากได้ซิมงบเท่าไรครับ พิมพ์รวมกันได้เลย เช่น “งบ 2,000 เติมเงิน ไม่มีเลข 4”');
      const a=actions();for(const n of [1000,2000,3000])query(a,number(n)+' บาท','งบ '+n);query(a,'ทุกงบ');return;
    }
    const off=key==='more'?state.next:0;
    state.items=[];state.phones=[];state.next=0;
    const r=await window.PLKStock.search({...f,...state.stockFit,offset:off});if(!current())return;
    // If a reader failed, page through the order actually shown, not a new ranking.
    if(r.ranking)state.stockFit={job:r.ranking.job,focus:r.ranking.focus,match:r.ranking.active};
    state.items=r.items;state.next=r.hasMore?r.nextOffset:0;
    say(filter||'ทุกงบ');
    if(f.suffix||f.prefix||f.include?.length>1||f.exclude?.length){
      hint('เมื่อเปิดหน้าสต็อก กรุณาตรวจเลขที่ต้องการอีกครั้ง เงื่อนไขเลขบางอย่างใช้ได้เฉพาะในแชต');
    }
    if(!r.items.length){
      say(r.hasMore?'ชุดนี้ติดจอง ลองดูชุดถัดไปครับ':'ยังไม่พบเบอร์ที่ตรงครบทุกข้อในสต็อกเว็บครับ ผมยังไม่ได้เพิ่มงบหรือตัดเงื่อนไขให้เอง');
      const a=actions();if(r.hasMore)query(a,'ชุดถัดไป');if(f.exclude?.length||f.include?.length||f.suffix||f.sum)query(a,'ล้างเงื่อนไขเลข');query(a,'ล้างตัวกรอง');link(a,'ดูสต็อกทั้งหมด',L.stock);return;
    }
    if(state.baseline)hint('เก็บเบอร์เดิม '+masked(state.baseline)+' ไว้ให้เทียบในแชตนี้ครับ');
    if(/(?:ตาม|เข้ากับ)(?:ดวง|วันเกิด)|เกิดวัน/.test(q)){
      hint('ถ้าต้องการเทียบวันเกิดด้วย กดดูสต็อกตามดวงแล้วกรอกข้อมูลในหน้านั้นครับ');
      link(actions(),'ดูสต็อกตามดวง',L.stock);
    }
    const stockHint=hint((r.ranking?.message||'เรียงจากค่าซิมต่ำสุด')+' · ตรวจสถานะอีกครั้งที่หน้าซื้อ');
    if(r.ranking?.active){
      const method=el('details');method.append(el('summary','','คัดเบอร์อย่างไร'));
      const steps=[r.ranking.job?'ผมเลือกเบอร์ที่มีจุดขัดกับงานน้อยก่อน แล้วจึงดูว่าเบอร์ไหนมีจุดตรงกลุ่มงานมากกว่า':'',
        r.ranking.focus?'ด้านที่เลือก ผมดูจำนวนตำแหน่งที่ให้ผลดีก่อน แล้วจึงดูว่ามีจุดควรระวังน้อยแค่ไหน':''].filter(Boolean);
      hint(steps.join(' ส่วน')+' ถ้าเท่ากันจึงเรียงตามค่าซิม คำอ่านเป็นความเชื่อส่วนบุคคลครับ',method);
      stockHint.after(method);
    }
    const menu=actions();if(r.items.length>1)query(menu,'เทียบ '+r.items.length+' เบอร์นี้','เทียบ '+r.items.map(x=>x.phone).join(' กับ '),'pa-main');
    if(r.hasMore)query(menu,'ดูชุดถัดไป','ชุดถัดไป');
    if(r.ranking?.active)query(menu,'เรียงตามค่าซิม');
    else if(state.byPrice&&(state.stockFit?.job||state.stockFit?.focus))query(menu,'คัดตามงานและเป้าหมาย');
    for(const [index,item] of r.items.entries()){
      const ca=card((index+1)+'. '+format(item.phone)+' · '+number(item.price)+' บาท');
      say([item.carrier,item.terms].filter(Boolean).join(' · '),ca);
      if(item.reason)say(item.reason,ca);
      if(!item.verified||item.consigned)hint(item.consigned?'ฝากขาย · ให้ร้านเช็กกับเจ้าของก่อนโอน':'ยังยืนยันสถานะจองไม่ได้',ca);
      const a=actions(ca);
      query(a,'อ่านเบอร์นี้','เช็กเบอร์ '+item.phone);
      if(state.baseline&&state.baseline!==item.phone)query(a,'เทียบเบอร์เดิม','เทียบ '+state.baseline+' กับ '+item.phone);
      link(a,'ดูรายละเอียดซิม',item.url,'','stock');
    }
    hint('พิมพ์ต่อได้ เช่น “ตัดเลข 4” หรือ “ขอเฉพาะทรู” ค่ารายเดือนแยกจากค่าซิม');
    const a=actions();query(a,'ล้างตัวกรอง');link(a,'ดูสต็อกทั้งหมด',L.stock);return;
  }
  if(['item','phone','compare'].includes(key)){
    const from=state.items[c.i];
    if(key==='item'&&!from){say('ยังไม่มีเบอร์ลำดับนี้ในชุดที่แสดงครับ');return;}
    const comparing=key==='compare',job=state.job,focus=state.focus;
    let list=phones.length?phones:from?[from.phone]:state.phones.slice();
    if(!comparing&&!phones.length&&!from&&state.baseline&&/เบอร์เดิม|เบอร์เก่า/.test(q))list=[state.baseline];
    if(comparing&&phones.length===1&&state.phones.length===1)list=[...new Set([...state.phones,...phones])];
    if(comparing&&!phones.length&&state.items.length&&(!list.length||previous==='stock'||/ในชุดนี้/.test(q)))list=state.items.map(x=>x.phone);
    if(!list.length&&getFormPhone())list=[getFormPhone()];
    if(!list.length&&!comparing&&state.baseline)list=[state.baseline];
    if(list.length>3){say('ผมเทียบพร้อมกันได้สูงสุด 3 เบอร์ครับ เลือกส่งมาอีกครั้งเฉพาะเบอร์ที่อยากเทียบ');return;}
    if(!list.length||(comparing&&list.length===1)){
      state.phones=list;state.pending=comparing?'compare':'phone';
      say((job?'ผมจะเทียบกับงาน'+job+'ให้ด้วยครับ\n':'')+(comparing?(list.length?'มีเบอร์ '+masked(list[0])+' แล้ว พิมพ์เบอร์ที่สองต่อได้เลยครับ':'พิมพ์เบอร์ที่ต้องการเทียบ 2 หรือ 3 เบอร์ คั่นด้วยเว้นวรรคได้ครับ'):'พิมพ์เบอร์มือถือ 10 หลักได้เลยครับ ใส่อาชีพหรือเรื่องที่อยากรู้ต่อท้ายได้ เช่น “ขายออนไลน์ อยากดูการเงิน”'));
      hint('คำนวณบนเครื่องนี้ ไม่ต้องใส่วันเกิดหรือรหัสใด ๆ');
      if(!comparing)link(actions(),'ใช้ช่องเช็กเบอร์เดิม','#qkn');return;
    }
    state.phones=list;state.mode=list.length>1?'compare':'phone';
    const results=await Promise.all(list.map(p=>read.read(p,job,focus)));if(!current())return;
    const heading=[job,focusLabel[focus]].filter(Boolean).join(' · ');
    if(results.length>1&&results.every(r=>r.score!=null)){
      const best=Math.max(...results.map(r=>r.score)),tied=results.filter(r=>r.score===best);
      say((tied.length===1?'เบอร์ '+masked(tied[0].phone)+' ได้คะแนนเบื้องต้นสูงสุดในชุดนี้':'มี '+tied.length+' เบอร์ได้คะแนนสูงสุดเท่ากัน')+'ที่ '+number(best)+'/1,000 จากดวงจำลอง ยังไม่ได้เทียบกับวันเกิดของคุณ');
    }
    if(heading)hint('พิจารณา '+heading);
    const group=results[0]?.groups[0];
    if(group?.need)hint('งานกลุ่มนี้เน้น'+group.need);
    if(results.length>1&&job&&results.every(r=>r.groups.length)){
      const allFit=results.filter(r=>r.groups[0].rows.length&&r.groups[0].rows.every(row=>row.tag==='ตรงกลุ่ม'));
      if(allFit.length&&allFit.length!==results.length)say('เมื่อดูเฉพาะงาน'+job+' '+allFit.map(r=>masked(r.phone)).join(' และ ')+' มีคู่เลขตรงกลุ่มงานครบทุกตำแหน่งที่นำมาเทียบครับ');
    }
    for(const r of results){
      const p=r.phone,item=state.items.find(it=>it.phone===p);
      const ca=card(item?format(p)+' · '+number(item.price)+' บาท':masked(p));
      const style=feedback2.preference();
      say(style==='short'?r.summary.split('\n').slice(0,3).join('\n'):r.summary,ca);
      if(focus){
        const row=focus==='sum'?r.sum:r.rows.find(x=>x.name.includes(({money:'รายได้',work:'การงาน',love:'คู่ครอง',luck:'โชคลาภ',character:'ตัวตน',trouble:'อุปสรรค'})[focus]));
        if(style!=='short'&&row?.detail)say(row.detail,ca);
      }
      const detail=el('details');detail.append(el('summary','','อ่านคำอธิบาย 15 ตำแหน่ง'));
      for(const row of r.rows)say(row.name+' · '+row.pair+' · '+row.grade+'\n'+row.detail,detail);
      detail.open=style==='detail';ca.append(detail);
      const a=actions(ca);
      button(a,'ดูผลเต็มฟรี',async()=>{shown=p;try{await read.show(p,job);}catch{id('qk').scrollIntoView();}},'pa-main','phone');
      birth(a,p,job);
      if(item)link(a,'ดูซิม',item.url,'','stock');
    }
    hint('ใช้ประกอบการตัดสินใจตามความเชื่อ ผลเบื้องต้นไม่รับประกันผลลัพธ์');
    const a=actions();
    if(list.length===2)fillLink(a,'เทียบ 2 เบอร์กับดวง','cmp',{phone:list[0],phone2:list[1]},'compare');
    if(list.length===1)query(a,'เทียบกับอีกเบอร์','เทียบอีกเบอร์');
    for(const label of ['การเงิน','การงาน','ความรัก','ข้อควรระวัง'])if(focusLabel[focus]!==label)query(a,label,'แล้วด้าน'+label+'ล่ะ');
    return;
  }
  if(key==='help')say('เริ่มจากเบอร์ที่ใช้อยู่ก็ได้ครับ พิมพ์เบอร์พร้อมอาชีพ หรือบอกงบเพื่อหาเบอร์ใหม่ ถ้าเคยซื้อรายงานแล้ว เปิดผลเดิมได้เลย');
  else say('ผมยังจับคำถามได้ไม่ชัดครับ ลองพิมพ์สั้น ๆ เช่น “หาเบอร์เติมเงินงบพันห้า” หรือเลือกเรื่องด้านล่างครับ');
  basic();
  if(key==='unknown'){
    const a=actions();
    if(c.hint?.startsWith('faq'))query(a,faq[c.hint.slice(3)][0]);
    if(tools[c.hint])link(a,tools[c.hint][0],tools[c.hint][2]||L[c.hint]);
    line(a,'ขอปรึกษาเพิ่มเติมครับ','ถามอาจารย์ทาง LINE');
  }
}
function resize(){
  input.style.height='auto';input.style.height=Math.min(input.scrollHeight,94)+'px';
}
function processing(value,label){
  busy=value;send.disabled=value;historyBox.setAttribute('aria-busy',String(value));
  status.hidden=!value;status.textContent=value?label:'';
}
function refresh(){
  if(!opened){opened=true;track('open','help');}
  clearTimeout(expiry);expiry=setTimeout(()=>clearChat(false),30*60*1000);
}
function clearChat(manual=true){
  ++epoch;gemma2.off();feedback2.close();processing(false);state=clean();clearTimeout(expiry);
  if(manual)track('reset','help');
  try{sessionStorage.removeItem('plk_ai_fill');}catch{}
  if(shown&&shown===getFormPhone())id('erase').click();shown='';
  opened=false;historyBox.replaceChildren();historyBox.hidden=true;reset.hidden=true;
  id('paInfo').hidden=false;start.hidden=false;id('paNote').hidden=true;input.value='';resize();
  if(manual){root.scrollIntoView({block:'nearest'});input.focus({preventScroll:true});}
}
function showQuestion(q,c){
  if(c.service)return c.service.choose?'เปิดรายการเดิม':c.service.paid?'ซื้อแล้ว อยากใช้สิทธิ์เดิม':'ขอรายละเอียดบริการ';
  if(['protect','idcard','bank','pin','invalid'].includes(c.key)||/\d{6,}/.test(c.q.replace(/\D/g,''))&&!c.phones.length)return 'ข้อความที่มีตัวเลขหรือข้อมูลส่วนตัว';
  if(c.task)return ({start:'พาฉันทีละขั้น',track:'ติดตามซิม',staff:'ขอให้เจ้าหน้าที่ช่วย',guide:'กรอกข้อมูลทีละข้อ',pending:'ตรวจรายการหลังโอน',linked:'เคยผูก LINE',unsure:'จำไม่ได้ว่าผูก LINE ไหม',proof:'ใช้หลักฐานเดิม'})[c.task]||'เปิดรายงานเดิม';
  if(c.fields)return tools[c.key][0];
  if(c.key==='recover')return 'ขอความช่วยเหลือเรื่องเปิดผลเดิม';
  if(c.q.includes('@')||/เลขบัตร|วันเกิด.{0,12}\d|รหัส|สลิป|บัญชี|https?:/.test(c.q))return 'คำถามส่วนตัว';
  return normalizeInput(q).replace(/(?:\+?66|0)(?:[.\s()\-]*\d){9}/g,x=>masked(x.replace(/\D/g,'').replace(/^66/,'0'))).slice(0,210);
}
// Feedback never reads prompt text or form data. Remembering preferences is optional and separate from analytics.
const feedback2=(()=>{
  const key='plk_assist_prefs_v2';
  const styles=new Map([['short','สั้น'],['normal','ปกติ'],['detail','ละเอียด']]);
  const labels=new Map([['phone','เช็กเบอร์'],['stock','หาเบอร์ตามงบ'],['compare','เทียบสองเบอร์'],
    ['name','ตรวจชื่อ'],['pair','ดูคู่เลข'],['plate','ทะเบียนรถ'],['house','บ้านเลขที่']]);
  const preset=[...start.querySelectorAll('button[data-query]')];
  const home=el('div','pa-fb-home'), panel=el('div','pa-fb-panel'), row=el('div','pa-fb-style');
  const status=el('p','pa-fb-status');
  let enabled=false, style='normal', tags=[], host=null;
  function button(text,click){
    const b=el('button','',text);b.type='button';b.addEventListener('click',click);return b;
  }
  function close(){
    if(host)host.setAttribute('aria-expanded','false');
    panel.remove();host=null;
  }
  function settings(){
    const btn=button('ปรับคำตอบ',()=>{
      if(host===btn){close();return;}
      close();host=btn;btn.setAttribute('aria-expanded','true');
      status.textContent='';btn.parentElement.after(panel);
      panel.scrollIntoView({block:'nearest'});
    });
    btn.setAttribute('aria-expanded','false');return btn;
  }
  function save(){
    try{
      if(enabled)localStorage.setItem(key,JSON.stringify({style,tags}));
      else localStorage.removeItem(key);
      return true;
    }catch(_){return false;}
  }
  function show(){
    [...row.children].forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===style)));
    toggle.textContent=enabled?'เลิกจำและลบที่บันทึกไว้':'เปิดการจำในเครื่องนี้';
    const stockFirst=enabled&&tags.find(t=>t==='phone'||t==='stock')==='stock';
    if(preset.length===3){
      start.classList.toggle('pa-stock-first',stockFirst);
      const first=preset[stockFirst?1:0];
      if(first!==start.firstElementChild)start.prepend(first);
    }
    const extra=tags.find(t=>t!=='phone'&&t!=='stock');
    quick.hidden=!extra;quick.textContent=extra?'แนะนำ · '+labels.get(extra):'';
    home.hidden=!enabled&&style==='normal';
  }
  function restore(){
    style='normal';tags=[];enabled=false;
    try{
      const raw=localStorage.getItem(key);
      if(raw&&raw.length<120){
        const v=JSON.parse(raw);
        if(styles.has(v.style)&&Array.isArray(v.tags)&&v.tags.length<=2&&v.tags.every(k=>labels.has(k))){
          style=v.style;tags=[...new Set(v.tags)];enabled=true;
        }
      }
    }catch(_){}
    show();
  }
  function remember(topic,positive){
    if(!enabled||!labels.has(topic))return;
    tags=tags.filter(t=>t!==topic);
    if(positive)tags.unshift(topic);
    tags=tags.slice(0,2);
    if(!save())restore();else show();
  }
  const quick=button('',()=>{
    const next=tags.find(t=>t!=='phone'&&t!=='stock');
    if(next&&!busy){close();ask(labels.get(next));}
  });
  home.append(quick,settings());home.hidden=true;start.after(home);
  for(const [value,label] of styles){
    const b=button(label,()=>{
      style=value;
      if(enabled&&!save()){restore();status.textContent='บันทึกไม่ได้ กรุณาตรวจพื้นที่จัดเก็บของเบราว์เซอร์';return;}
      show();status.textContent='ใช้กับคำอ่านเบอร์ครั้งถัดไป'+(enabled?'':' ในหน้านี้');
    });
    b.dataset.style=value;row.append(b);
  }
  const toggle=button('',()=>{
    enabled=!enabled;
    if(!enabled){style='normal';tags=[];}
    if(!save()){restore();status.textContent='เปลี่ยนการบันทึกไม่ได้ กรุณาตรวจพื้นที่จัดเก็บของเบราว์เซอร์';return;}
    show();status.textContent=enabled?'เปิดแล้วครับ กด “ช่วยได้” เพื่อแนะนำหัวข้อนั้นในครั้งต่อไป':'ลบรูปแบบและหมวดที่จำไว้แล้ว';
  });
  panel.setAttribute('role','group');panel.setAttribute('aria-label','ตั้งค่าคำตอบ');
  row.setAttribute('role','group');row.setAttribute('aria-label','ความยาวคำอ่านเบอร์');
  status.setAttribute('role','status');
  panel.append(el('strong','','คำอ่านเบอร์ครั้งถัดไป'),row,
    el('p','','ถ้าเปิดการจำ ผมจะเก็บรูปแบบกับหมวดที่กด “ช่วยได้” สูงสุด 2 หมวดเพื่อจัดปุ่มลัดในเครื่องนี้ ไม่เก็บข้อความ คนที่ใช้เครื่องร่วมกันอาจเห็นปุ่มลัดนี้'),
    toggle,status,button('ปิดการตั้งค่า',()=>{const previous=host;close();if(previous?.offsetWidth)previous.focus();else input.focus();}));
  restore();
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){close();restore();}});
  window.addEventListener('pageshow',event=>{if(event.persisted)restore();});
  function attach(turn,topic){
    close();
    if(!turn||turn.querySelector('.pa-fb')||['invalid','protect','unknown','bank','idcard','pin','privacy','reset'].includes(topic))return;
    const kind=topic==='more'?'stock':topic==='item'?'phone':topic;
    if(['stock','phone','compare','pair'].includes(kind)&&!turn.querySelector('.pa-card'))return;
    const controls=el('div','pa-fb'),note=el('span','',''),adjust=settings();
    controls.setAttribute('role','group');controls.setAttribute('aria-label','คำตอบนี้ช่วยได้ไหม');
    note.setAttribute('role','status');
    let voted=false;
    function vote(positive){
      if(voted)return;
      voted=true;track(positive?'helpful':'miss',kind);remember(kind,positive);
      up.hidden=true;down.hidden=true;
      note.textContent=positive?'ขอบคุณครับ':'ลองบอกเพิ่มได้ครับ';
      if(!positive){
        const retry=button('พิมพ์ใหม่',()=>input.focus());
        controls.insertBefore(retry,adjust);
      }
      controls.scrollIntoView({block:'nearest'});
    }
    const up=button('ช่วยได้',()=>vote(true)),down=button('ยังไม่ตรง',()=>vote(false));
    controls.append(up,down,note,adjust);turn.append(controls);
  }
  attach.preference=()=>style;
  attach.close=close;
  return attach;
})();

async function ask(raw){
  const q=raw.trim().slice(0,360);if(!q||busy){if(!q)input.focus();return;}
  const token=++epoch;gemma2.close();feedback2.close();refresh();
  input.value='';resize();input.blur();
  start.hidden=true;reset.hidden=false;id('paInfo').hidden=true;historyBox.hidden=false;id('paNote').hidden=false;
  const turn=el('div','pa-turn');historyBox.append(turn);
  while(historyBox.childElementCount>16)historyBox.firstElementChild.remove();
  let key='unknown';
  try{
    const command=route(q);key=command.key;
    if(key==='reset'){clearChat();return;}
    track('ask',key);
    turn.append(el('p','pa-q',showQuestion(q,command)));
    processing(true,['more','stock'].includes(key)?'กำลังดูเบอร์จากสต็อกเว็บ…':'กำลังอ่านคำถาม…');
    historyBox.scrollTop=historyBox.scrollHeight;
    await answer(command,ui(turn,key,token));if(token!==epoch)return;
    const responseTopic=command.chatHandled?'help':key;
    track('result',responseTopic);
    try{feedback2(turn,responseTopic);}catch{}
  }catch{
    if(token!==epoch)return;
    track('error',key);
    const u=ui(turn,key,token),stock=key==='stock'||key==='more';
    u.say(stock?'ยังโหลดรายการซิมไม่ได้ครับ ลองอีกครั้งหรือเปิดหน้าสต็อกได้เลย':'ยังเปิดผลไม่ได้ครับ ลองอีกครั้งหรือใช้ช่องวิเคราะห์เดิมได้เลย');
    const a=u.actions();u.button(a,'ลองใหม่',()=>ask(q));u.link(a,stock?'ดูสต็อก':'เช็กเบอร์เดิม',stock?L.stock:'#qkn');
  }finally{
    if(epoch===token){
      processing(false);
      historyBox.scrollTop+=turn.getBoundingClientRect().top-historyBox.getBoundingClientRect().top-2;
      if(root.getBoundingClientRect().top<0||root.getBoundingClientRect().bottom>innerHeight)root.scrollIntoView({block:'start'});
    }
  }
}
input.addEventListener('focus',()=>{refresh();id('paNote').hidden=false;});
input.addEventListener('input',()=>{refresh();resize();});
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(input.value);}});
send.addEventListener('click',()=>ask(input.value));
reset.addEventListener('click',()=>clearChat());
start.addEventListener('click',e=>{const q=e.target.closest('button')?.dataset.query;if(q)ask(q);});
const homeHelp=id('homeHelp');
function openHelp(){
  if(homeHelp)homeHelp.open=true;
  root.scrollIntoView({block:'start'});
}
back.addEventListener('click',()=>{openHelp();input.focus({preventScroll:true});});
root.addEventListener('plk-help-start',()=>{
  if(busy||input.value.trim())return;
  markGuide();
  ask('ช่วยฉันทีละขั้น');
});
root.hidden=false;
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  back.hidden=!homeHelp?.open||entries[0].isIntersecting||entries[0].boundingClientRect.top>0;
}).observe(root);
homeHelp?.addEventListener('toggle',()=>{if(!homeHelp.open)back.hidden=true;});
if(location.hash==='#assistant')openHelp();
window.addEventListener('hashchange',()=>{if(location.hash==='#assistant')openHelp();});
window.addEventListener('pagehide',()=>{gemma2.off();input.value='';});

})();
