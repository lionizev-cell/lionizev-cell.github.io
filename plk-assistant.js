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
  // Reuse only the existing one-tab keys for the explicit "compare with birth" action.
  function handoff(value, occupation) {
    try {
      sessionStorage.removeItem('plkPh');
      sessionStorage.removeItem('plkWorkOnce');
      const phone = phoneOf(value), job = jobOf(occupation);
      sessionStorage.setItem('plkPh',phone);
      if (job) sessionStorage.setItem('plkWorkOnce',JSON.stringify({phone,job,until:Date.now()+120000}));
      return true;
    } catch (_) {return false;}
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
    for (let round = 0; round < 3 && items.length < 3 && pos < matches.length; round++) {
      const page = matches.slice(pos, pos + 3 - items.length);
      const statuses = await Promise.all(page.map(o => reservation(o.item.phone)));
      page.forEach(({item,reset},i) => {
        if (statuses[i] != null && statuses[i] > reset) reserved++;
        else items.push({...item, verified:statuses[i] != null});
      });
      pos += page.length;
    }
    // total describes matching rows, not an assertion all remaining pages are currently unreserved.
    return {items, total:matches.length - reserved, hasMore:pos < matches.length, nextOffset:pos,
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

// Only static actions are allowed. Never evaluate a command, place an order or transmit chat text.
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
const clean=()=>({phones:[],baseline:'',items:[],job:'',focus:'',mode:'',filters:{},next:0,pending:''});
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
  const exactFaq=Object.entries(faq).find(([,entry])=>entry[0].replace(/\s/g,'')===simple);
  if(exactFaq)return choose('faq'+exactFaq[0]);
  const direct=rules.find(([,pattern])=>pattern.test(q))?.[0];
  if(/(otp|เลขหลังบัตร|รหัสผ่าน|พาสเวิร์ด|password|รหัสยืนยัน)|^\d{6}$/.test(q))return choose('protect');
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
async function answer(c,u){
  const {key,q,phones,fields}=c,{hint,say,card,actions,button,link,query,fillLink,birth,line,basic,current}=u;
  const previous=state.mode,wait=state.pending;
  if(c.job)state.job=c.job;
  if(c.baseline)state.baseline=c.baseline;
  if(key==='phone'&&phones.length===1&&!state.items.some(x=>x.phone===phones[0]))state.baseline=phones[0];
  if(c.focus)state.focus=c.focus;
  if(key==='protect'){
    say('เพื่อความปลอดภัย อย่าใส่รหัสผ่าน OTP หรือรหัสปลดล็อกในแชตนะครับ ถ้าจะเปิดผลที่เคยซื้อ ให้กรอกรหัสในช่องเปิดผลโดยตรง');
    link(actions(),'เปิดรายงานเดิม',L.report,'pa-main','recover');return;
  }
  state.pending='';
  if(key==='invalid'){
    say('ผมยังอ่านเบอร์นี้ไม่ได้ครับ ลองตรวจว่าใส่ครบ 10 หลัก ขึ้นต้นด้วย 0 หรือใช้ +66 ตามด้วย 9 หลักได้ครับ');
    state.pending=wait||'phone';return;
  }
  if(key==='recover'){
    state.mode='recover';
    say('ถ้าเคยชำระแล้ว ยังไม่ต้องจ่ายซ้ำครับ\n1. กด “เปิดรายงานเดิม”\n2. กรอกวันเกิด เวลาเกิด และเพศให้ตรงกับตอนซื้อ\n3. ใส่รหัสปลดล็อก 6 หลักในหน้านั้นเท่านั้น');
    const a=actions();link(a,'เปิดรายงานเดิม',L.report,'pa-main');line(a,'เคยชำระเงินแล้ว ขอให้ช่วยตรวจสิทธิ์เปิดรายงานเดิมครับ','ไม่มีรหัสหรือเปิดไม่ได้');
    hint('ผมตรวจยอดหรือปลดล็อกจากแชตไม่ได้ครับ ถ้าแนบสลิปแล้วแต่ยังไม่ได้รหัส ให้ติดต่อทาง LINE');return;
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
    say('เช็กเบอร์และเทียบวันเกิดได้ฟรีครับ รายงานเจาะลึก 399 บาท จ่ายครั้งเดียวสำหรับ 1 พื้นดวง ตรวจได้ 5 เบอร์ภายใน 30 วัน พร้อมคำแนะนำและตัวอย่างการจัดวางเลขเฉพาะดวง');
    const p=state.phones.length===1?state.phones[0]:getFormPhone(),job=state.job;
    const a=actions();link(a,'ดูตัวอย่างก่อน',L.sample,'pa-main');link(a,'ดูรายละเอียด 399 บาท',L.deep,'','report',()=>read.handoff(p,job));birth(a,p,job);link(a,'เคยซื้อแล้ว',L.report,'','recover');return;
  }
  if(key==='privacy'){
    say('คำถามในช่องนี้ประมวลผลบนอุปกรณ์ ไม่ส่งข้อความไปหา AI ภายนอก กดเริ่มใหม่เพื่อล้างบทสนทนาได้ครับ ถ้ายอมรับคุกกี้สถิติ เรานับหมวดคำถาม การกดใช้งาน และการชำระสำเร็จหลังใช้ผู้ช่วย โดยไม่ส่งข้อความหรือข้อมูลที่กรอกให้ Google');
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
    birth(actions(),p,job);return;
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
    const filter=describe(f);
    if(!filter&&key!=='more'&&!/ทุกงบ|ทุกราคา|ไม่จำกัดงบ|ไม่จำกัดราคา/.test(q)){
      state.next=0;state.items=[];state.phones=[];
      say((state.job?'จำอาชีพ'+state.job+'ไว้ใช้เทียบเบอร์ให้แล้วครับ\n':'')+'อยากได้ซิมงบเท่าไรครับ พิมพ์รวมกันได้เลย เช่น “งบ 2,000 เติมเงิน ไม่มีเลข 4”');
      const a=actions();for(const n of [1000,2000,3000])query(a,number(n)+' บาท','งบ '+n);query(a,'ทุกงบ');return;
    }
    const off=key==='more'?state.next:0;
    state.items=[];state.phones=[];state.next=0;
    const r=await window.PLKStock.search({...f,offset:off});if(!current())return;
    state.items=r.items;state.next=r.hasMore?r.nextOffset:0;
    say(filter||'ทุกงบ · เรียงตามค่าซิม');
    if(!r.items.length){
      say(r.hasMore?'ชุดนี้ติดจอง ลองดูชุดถัดไปครับ':'ยังไม่พบเบอร์ที่ตรงครบทุกข้อในสต็อกเว็บครับ ผมยังไม่ได้เพิ่มงบหรือตัดเงื่อนไขให้เอง');
      const a=actions();if(r.hasMore)query(a,'ชุดถัดไป');if(f.exclude?.length||f.include?.length||f.suffix||f.sum)query(a,'ล้างเงื่อนไขเลข');query(a,'ล้างตัวกรอง');link(a,'ดูสต็อกทั้งหมด',L.stock);return;
    }
    if(state.baseline)hint('เก็บเบอร์เดิม '+masked(state.baseline)+' ไว้ให้เทียบในแชตนี้ครับ');
    if(/(?:ตาม|เข้ากับ)(?:ดวง|วันเกิด)|เกิดวัน/.test(q)){
      hint('รายการนี้กรองตามเงื่อนไขซิมเท่านั้น หากต้องการเทียบวันเกิด กดดูสต็อกตามดวงแล้วกรอกข้อมูลในหน้านั้นครับ');
      link(actions(),'ดูสต็อกตามดวง',L.stock);
    }
    hint('เรียงจากค่าซิมต่ำสุด'+(state.job?' · เทียบต่อกับงาน'+state.job+'ได้':'')+' · ตรวจสถานะอีกครั้งที่หน้าซื้อ');
    const menu=actions();if(r.items.length>1)query(menu,'เทียบ '+r.items.length+' เบอร์นี้','เทียบ '+r.items.map(x=>x.phone).join(' กับ '),'pa-main');
    if(r.hasMore)query(menu,'ดูชุดถัดไป','ชุดถัดไป');
    for(const [index,item] of r.items.entries()){
      const ca=card((index+1)+'. '+format(item.phone)+' · '+number(item.price)+' บาท');
      say([item.carrier,item.terms].filter(Boolean).join(' · '),ca);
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
      say(r.summary,ca);
      if(focus){
        const row=focus==='sum'?r.sum:r.rows.find(x=>x.name.includes(({money:'รายได้',work:'การงาน',love:'คู่ครอง',luck:'โชคลาภ',character:'ตัวตน',trouble:'อุปสรรค'})[focus]));
        if(row?.detail)say(row.detail,ca);
      }
      const detail=el('details');detail.append(el('summary','','อ่านคำอธิบาย 15 ตำแหน่ง'));
      for(const row of r.rows)say(row.name+' · '+row.pair+' · '+row.grade+'\n'+row.detail,detail);
      ca.append(detail);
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
  ++epoch;processing(false);state=clean();clearTimeout(expiry);
  if(manual)track('reset','help');
  try{sessionStorage.removeItem('plk_ai_fill');}catch{}
  if(shown&&shown===getFormPhone())id('erase').click();shown='';
  opened=false;historyBox.replaceChildren();historyBox.hidden=true;reset.hidden=true;
  id('paInfo').hidden=false;start.hidden=false;id('paNote').hidden=true;input.value='';resize();
  if(manual){root.scrollIntoView({block:'nearest'});input.focus({preventScroll:true});}
}
function showQuestion(q,c){
  if(['protect','idcard','bank','pin','invalid'].includes(c.key)||/\d{6,}/.test(c.q.replace(/\D/g,''))&&!c.phones.length)return 'ข้อความที่มีตัวเลขหรือข้อมูลส่วนตัว';
  if(c.fields)return tools[c.key][0];
  if(c.key==='recover')return 'ขอความช่วยเหลือเรื่องเปิดผลเดิม';
  if(c.q.includes('@')||/เลขบัตร|วันเกิด.{0,12}\d|รหัส|สลิป|บัญชี|https?:/.test(c.q))return 'คำถามส่วนตัว';
  return normalizeInput(q).replace(/(?:\+?66|0)(?:[.\s()\-]*\d){9}/g,x=>masked(x.replace(/\D/g,'').replace(/^66/,'0'))).slice(0,210);
}
async function ask(raw){
  const q=raw.trim().slice(0,360);if(!q||busy){if(!q)input.focus();return;}
  const token=++epoch;refresh();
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
    track('result',key);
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
back.addEventListener('click',()=>{root.scrollIntoView({block:'start'});input.focus({preventScroll:true});});
root.hidden=false;
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{back.hidden=entries[0].isIntersecting||entries[0].boundingClientRect.top>0;}).observe(root);
if(location.hash==='#assistant')root.scrollIntoView({block:'start'});
window.addEventListener('pagehide',()=>{input.value='';});

})();
