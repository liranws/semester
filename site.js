/* Runs the study site without Claude: local storage per course, courses open in an iframe. */
(() => {
  const script = document.currentScript, course = script.dataset.course || '';

  /* All courses share one origin here, so each keeps its own keys.
     Physiology is the exception: it writes its progress straight to the shelf. */
  if (course && !('shelf' in script.dataset)) {
    const pre = 'c:' + course + ':';
    const wrap = real => {
      const keys = () => Object.keys(real).filter(k => k.startsWith(pre)).map(k => k.slice(pre.length));
      const api = {
        getItem: k => real.getItem(pre + k),
        setItem: (k, v) => real.setItem(pre + k, v),
        removeItem: k => real.removeItem(pre + k),
        key: i => keys()[i] ?? null,
        clear: () => keys().forEach(k => real.removeItem(pre + k)),
      };
      return new Proxy({}, {
        get: (_, k) => typeof k !== 'string' ? undefined : k === 'length' ? keys().length : api[k] || (real.getItem(pre + k) ?? undefined),
        set: (_, k, v) => { real.setItem(pre + k, v); return true; },
        has: (_, k) => typeof k === 'string' && (k in api || real.getItem(pre + k) !== null),
        deleteProperty: (_, k) => { real.removeItem(pre + k); return true; },
        ownKeys: keys,
        getOwnPropertyDescriptor: (_, k) => {
          const v = typeof k === 'string' ? real.getItem(pre + k) : null;
          return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true };
        },
      });
    };
    for (const n of ['localStorage', 'sessionStorage']) {
      try { const p = wrap(window[n]); Object.defineProperty(window, n, { value: p, configurable: true }); } catch (e) {}
    }
  }

  const api = {};

  if (course) {
    /* The shared panel and the cloud copy live only in Claude. */
    const st = document.createElement('style');
    st.textContent = '#shBtn,#cloudBadge,.cloudBadge{display:none!important}';
    document.head.appendChild(st);
    /* Course side: the opening options arrive in window.name, updates by message. */
    let input = null;
    if (window.parent !== window) {
      try { const n = JSON.parse(window.name); if (n && n.site === 'semester') input = n.input || {}; } catch (e) {}
    }
    if (input) {
      const subs = [];
      addEventListener('message', e => {
        if (e.origin !== location.origin || e.source !== parent || !e.data || !e.data.siteInput) return;
        input = e.data.siteInput; subs.forEach(f => f(input));
      });
      api.embed = {
        input: () => input,
        onInput: f => { subs.push(f); },
        emit: m => parent.postMessage({ siteMsg: m }, location.origin),
      };
    }
  } else {
    /* Main page side: open a course in an iframe. */
    api.embed = {
      render: async (el, call) => {
        const { slug, input } = call.input, f = document.createElement('iframe');
        const url = new URL(slug, location.href);
        if (url.origin !== location.origin) throw new Error('not a page of this site');
        const statusSubs = [], msgSubs = [];
        const h = {
          status: 'loading',
          onStatus: cb => { statusSubs.push(cb); },
          onMessage: cb => { msgSubs.push(cb); },
          update: c => { f.contentWindow && f.contentWindow.postMessage({ siteInput: c.input.input }, location.origin); },
          remove: () => { removeEventListener('message', onMsg); f.remove(); },
        };
        const onMsg = e => {
          if (!f.isConnected) return removeEventListener('message', onMsg);
          if (e.origin === location.origin && e.source === f.contentWindow && e.data && e.data.siteMsg) msgSubs.forEach(cb => cb(e.data.siteMsg));
        };
        addEventListener('message', onMsg);
        f.name = JSON.stringify({ site: 'semester', input });
        f.title = el.title || 'קורס';
        f.allow = 'clipboard-write; fullscreen';
        f.style.cssText = 'display:block;border:0;width:100%;height:100%';
        f.addEventListener('load', () => { h.status = 'live'; statusSubs.forEach(cb => cb({ status: 'live' })); });
        f.src = url.href;
        el.replaceChildren(f);
        return h;
      },
    };
    /* Profile and shelf settings, kept in this browser. */
    const KEY = 'site-db:', read = p => { try { return JSON.parse(localStorage.getItem(KEY + p)); } catch (e) { return null; } };
    const write = (p, v) => localStorage.setItem(KEY + p, JSON.stringify(v));
    const doc = p => ({
      get: async () => { const v = read(p); return { exists: v !== null, data: () => v ?? undefined, metadata: { fromCache: false } }; },
      set: async v => write(p, v),
      update: async v => write(p, { ...read(p), ...v }),
      delete: async () => localStorage.removeItem(KEY + p),
    });
    api.db = { doc };
    api.user = { id: async () => 'local' };
  }

  window.claude = Object.freeze({ use: async name => api[name] || null });
})();
