/* Storefront controls extend the existing filter form. The shop still owns
   validation, stock availability, matching, checkout and saved numbers. */
;(function () {
  'use strict';
  if (typeof document === 'undefined' || !document.getElementById ||
      !document.documentElement?.classList || typeof MutationObserver !== 'function') return;
  function init() {
    if (document.documentElement.classList.contains('plk-app') ||
        /[?&](?:app|engine)=1(?:&|$)/.test(location.search)) return;
    const shop = document.getElementById('stock');
    if (!shop?.querySelector || shop.classList.contains('shop40')) return;
    const find = selector => shop.querySelector(selector);
    function mount() {
      const filters = find('#stfilters'), limit = find('#stmax');
      const manual = find('.skgo [aria-controls="stmanual"]');
      const count = find('#stcount'), list = find('#stlist');
      if (!filters || !limit || !manual || !count || !list) return false;
      if (shop.classList.contains('shop40')) return true;
      const title = find('#hstock'), fav = find('.stfavf'), advanced = find('#stadvanced');
      if (title) title.textContent = 'หาเบอร์ใหม่ตามงบ';
      const terms = find('.skhd .skf > summary');
      if (terms) terms.textContent = 'วิธีซื้อและรับซิม';
      if (advanced && fav && advanced.contains(fav)) advanced.before(fav);

      const caps = document.createElement('div');
      caps.className = 'caps40 libfil';
      caps.setAttribute('role', 'group');
      caps.setAttribute('aria-label', 'เลือกงบค่าซิมสูงสุดเป็นบาท');
      const buttons = [1000, 2000, 3000, 5000].map(value => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.cap40 = String(value);
        b.textContent = value.toLocaleString('th-TH');
        b.setAttribute('aria-label', 'ค่าซิมไม่เกิน ' + b.textContent + ' บาท');
        b.setAttribute('aria-controls', 'stmax');
        b.addEventListener('click', () => {
          limit.value = b.getAttribute('aria-pressed') === 'true' ? '' : String(value);
          limit.dispatchEvent(new Event('input', {bubbles:true}));
        });
        caps.append(b);
        return b;
      });
      (limit.closest('label') || limit).after(caps);
      const badge = document.createElement('span');
      badge.className = 'count40';
      manual.append(badge);
      function reflect() {
        const raw = limit.value.trim().replace(/[๐-๙]/g, d => String(d.charCodeAt(0) - 3664));
        const v = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw) ? Number(raw.replace(/,/g,'')) : null;
        buttons.forEach(b => b.setAttribute('aria-pressed', String(v === Number(b.dataset.cap40))));
        // Count only offers available for sale, never sold or held rows.
        const text = count.textContent.trim();
        const m = text.match(/พร้อมขาย\s*([\d,]+)/) || text.match(/^พบ\s*([\d,]+)\s*เบอร์/);
        const next = m ? 'พร้อมขาย ' + m[1] + ' เบอร์' :
          list.textContent.trim().startsWith('ไม่พบเบอร์') ? 'ไม่พบเบอร์' : '';
        if (badge.textContent !== next) badge.textContent = next;
        badge.hidden = !next;
      }
      // The native list handles resets, preset budgets, Thai digits and cross-filter changes.
      const updates = new MutationObserver(reflect);
      [count, list].forEach(el => updates.observe(el,{childList:true}));
      const chips = find('#stchips');
      if (chips) updates.observe(chips,{childList:true});
      limit.addEventListener('input', () => {
        reflect();
        badge.hidden = true;
      });
      shop.classList.add('shop40');
      reflect();
      return true;
    }
    if (!mount()) {
      const wait = new MutationObserver(() => { if (mount()) wait.disconnect(); });
      wait.observe(shop, {childList:true,subtree:true});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
