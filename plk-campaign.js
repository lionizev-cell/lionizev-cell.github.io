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
