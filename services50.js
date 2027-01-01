/* Present the existing non-phone offers. Leave verification, codes and payment handlers intact. */
;(function serviceOffers50() {
  'use strict';
  const root = document.getElementById('result');
  if (!root || !document.getElementById('f') || !document.getElementById('phone') ||
      window !== top || !window.MutationObserver || new URLSearchParams(location.search).has('engine') ||
      document.documentElement.classList.contains('plk-app')) return;

  const recovery = {n:'name', z:'name', k:'numbers', v:'couple', x:'auspicious', p:'lucky'};
  function create(tag, cls, label) {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = label;
    return el;
  }

  function enhance() {
    if (document.body.classList.contains('pr') || document.documentElement.classList.contains('plk-app')) return;
    const card = root.querySelector('section.pay:not(.paiddone):not(.svc50)');
    const match = card?.getAttribute('aria-labelledby')?.match(/^h([nzkvxp])pay$/);
    if (!match || card.hidden || root.querySelector('.smphead')) return;
    const key = match[1];
    const deep = root.querySelector('#' + key + 'deep[hidden]');
    const title = card.querySelector(':scope > h2#' + match[0]);
    const intro = title?.nextElementSibling;
    const price = card.querySelector(':scope > .paybox .payinfo > p:first-of-type b')?.textContent.trim();
    const list = card.querySelector(':scope > ul.plain');
    const box = card.querySelector(':scope > .paybox');
    const code = card.querySelector('#' + key + 'ucode');
    const panel = code?.closest('details.libd:not(.bundle)');
    const terms = panel?.querySelector(':scope > p.note:last-child');
    const upload = card.querySelector('input[type="file"]#' + key + 'slipfile');
    // Enhance only a complete, familiar offer. Never infer a price or quota.
    if (!deep || !title || title.childElementCount || !price || !title.textContent.endsWith(' ' + price) ||
        intro?.textContent.trim() !== 'ได้ทันทีหลังโอน' || !list || !terms || !upload) return;

    card.classList.add('svc50');
    title.replaceChildren(title.textContent.slice(0, -price.length), create('span','svc50-price',price));
    intro.textContent = 'แนบสลิปที่หน้านี้ เมื่อสลิปผ่านจะเปิดผลให้ทันที';
    intro.classList.add('svc50-intro');

    // Place the service's own reuse terms before its QR, including per-birthday restrictions.
    terms.classList.add('svc50-terms');
    terms.id = 'svc50-' + key + '-scope';
    code.setAttribute('aria-describedby',[code.getAttribute('aria-describedby'), terms.id].filter(Boolean).join(' '));
    intro.after(terms);

    const shortcuts = create('div','svc50-options noprint','');
    shortcuts.setAttribute('role','group');
    shortcuts.setAttribute('aria-label','โอนแล้วหรือเคยซื้อบริการนี้');
    function shortcut(label, field, disclosure) {
      const button = create('button','svc50-jump',label);
      button.type = 'button';
      button.setAttribute('aria-controls',field.id);
      button.addEventListener('click', () => {
        if (!card.isConnected || card.classList.contains('paiddone') || !deep.hidden) return;
        if (disclosure) disclosure.open = true;
        field.focus({preventScroll:true});
        field.scrollIntoView({block:'center',behavior:'instant'});
      });
      shortcuts.append(button);
    }
    shortcut('ใช้รหัสเดิม', code, panel);
    shortcut('ไปแนบสลิป', upload);
    terms.after(shortcuts);

    // All listed benefits remain available, including any count computed by the original service.
    if (list.children.length > 3 && !list.querySelector('button,a,input,select,textarea')) {
      const extra = create('details','svc50-more','');
      const rest = create('ul','plain','');
      rest.append(...Array.from(list.children).slice(2));
      extra.append(create('summary','','รายละเอียดอีก ' + rest.children.length + ' ข้อ'),rest);
      list.after(extra);
    }
    box.before(create('p','svc50-check','ตรวจชื่อผู้รับและยอดในแอปธนาคารก่อนยืนยัน ถ้าโอนแล้วอย่าโอนซ้ำ'));
    const lost = create('a','svc50-restore','ลืมรหัสหรือเปลี่ยนเครื่อง ดูวิธีเปิดผลเดิม (แท็บใหม่)');
    lost.href = '/my-purchases.html#' + recovery[key];
    lost.target = '_blank';
    lost.rel = 'noopener noreferrer';
    panel.append(lost);
  }

  new MutationObserver(enhance).observe(root, {childList:true});
  enhance();
})();
