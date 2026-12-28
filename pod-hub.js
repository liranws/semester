/* Podcasts on the main page: every course and chapter in one player.
   Audio: pod/<course>/cNN.mp4 in the Claude copy; the git copy reads each course's own study/pod folder. */
(() => {
  const $ = id => document.getElementById(id), data = JSON.parse($('data').textContent), git = !!document.querySelector('script[src="site.js"]');
  const base = k => git || k === 'physio' ? 'c/' + k + '/study/pod/' : 'pod/' + k + '/';
  const get = (k, d) => { try { const v = localStorage.getItem('podhub:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set = (k, v) => { try { localStorage.setItem('podhub:' + k, JSON.stringify(v)); } catch (e) {} };
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const btn = (x, label, fn, c) => { const b = mk('button', c, x); b.type = 'button'; if (label) { b.setAttribute('aria-label', label); b.title = label; } b.onclick = fn; return b; };
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const st = mk('style'); st.textContent = `
#podb{display:inline-flex;align-items:center;gap:9px;background:var(--pill);color:var(--ink);border:0;border-radius:99px;min-height:50px;padding:0 22px;font-weight:700;box-shadow:0 2px 10px #0001}
#pod{width:min(760px,calc(100vw - 24px));height:min(720px,calc(100dvh - 24px));margin:auto;overflow:hidden;background:var(--page);border-radius:22px;box-shadow:0 30px 70px #0005}
#pod>div{height:100%;display:flex;flex-direction:column}
#pod header{padding:16px 20px 8px;z-index:1}#pod h2{font-size:26px;line-height:1.1;margin:0;font-weight:900;letter-spacing:-.02em}
#pod button{border:0;border-radius:99px;min-height:44px;min-width:44px;padding:0 16px;background:var(--bg);color:inherit;font-weight:700}
#pod .tb{display:flex;gap:6px;overflow-x:auto;padding:6px 20px 12px;flex:none;scrollbar-width:thin}#pod .tb button{white-space:nowrap;flex:none;border:2px solid transparent}
#pod .tb [aria-selected=true]{background:var(--k);color:var(--kt)}
#pod ol{list-style:none;margin:0;padding:0 20px 14px;overflow:auto;flex:1}#pod li{border-bottom:1px solid var(--line)}
#pod li button{display:flex;align-items:center;gap:12px;width:100%;text-align:start;background:none;border-radius:10px;padding:9px 4px;font-weight:500}
#pod li button:hover{background:var(--bg)}#pod li i{flex:none;font-style:normal;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--bg);font-size:13px}
#pod li .on i{background:var(--k);color:var(--kt)}#pod li b{display:block;line-height:1.3}#pod li small,#pod .now small{color:var(--mut);font-size:14px;font-weight:400}#pod li span{flex:1}
#pod footer{flex:none;border-top:1px solid var(--line);padding:12px 20px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;align-items:center;gap:8px}
#pod .now{flex:1 1 200px;line-height:1.3}#pod .now b{display:block}#pod footer .pp{background:var(--ink);color:var(--bg);padding:0 22px}
#pod select{border:0;border-radius:99px;min-height:44px;padding:0 12px;background:var(--bg);color:inherit;font:inherit}
#pod .sk{flex:1 1 100%;display:flex;align-items:center;gap:10px;direction:ltr;font-size:14px;font-variant-numeric:tabular-nums}#pod .sk input{flex:1;height:24px;accent-color:var(--ink)}
#pod [hidden]{display:none!important}`; document.head.append(st);
  let IX = null, tab = get('tab', null), cur = null, url = '', want = 0, msg = '', last = 0;
  const au = new Audio(), C = id => data.find(c => c.id === id), eps = k => (IX && IX[k]) || [];
  const dlg = mk('dialog'); dlg.id = 'pod'; dlg.setAttribute('aria-labelledby', 'podH'); const w = mk('div'), hd = mk('header'), h2 = mk('h2', '', 'פודקאסטים'); h2.id = 'podH';
  hd.append(h2, btn('סגירה', '', () => dlg.close())); const tb = mk('div', 'tb'); tb.setAttribute('role', 'tablist'); const ol = mk('ol'), ft = mk('footer');
  const pp = btn('', '', () => { if (!cur) return; au.paused ? play(cur.k, cur.e) : au.pause(); }, 'pp'), now = mk('div', 'now'), nb = mk('b'), ns = mk('small'); now.append(nb, ns);
  const back = btn('15 −', '15 שניות אחורה', () => jump(-15)), fwd = btn('+ 15', '15 שניות קדימה', () => jump(15)), nx = btn('הבא', 'לפרק הבא', () => step(1));
  const sp = mk('select'); sp.setAttribute('aria-label', 'מהירות'); [.8, 1, 1.15, 1.25, 1.5, 1.75, 2].forEach(r => { const o = mk('option', '', '×' + r); o.value = r; sp.append(o); }); sp.value = get('rate', 1); sp.onchange = () => { set('rate', +sp.value); au.playbackRate = +sp.value; };
  const sk = mk('div', 'sk'), a = mk('span'), z = mk('span'), rg = mk('input'); rg.type = 'range'; rg.max = 1000; rg.setAttribute('aria-label', 'מיקום בהקלטה'); rg.oninput = () => { if (au.duration) au.currentTime = rg.value / 1000 * au.duration; }; sk.append(a, rg, z);
  ft.append(pp, now, back, fwd, nx, sp, sk); w.append(hd, tb, ol, ft); dlg.append(w); document.body.append(dlg);
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  const jump = d => { if (au.duration) au.currentTime = Math.min(au.duration - .2, Math.max(0, au.currentTime + d)); };
  const step = d => { if (!cur) return; const L = eps(cur.k), e = L[L.findIndex(x => x.id === cur.e.id) + d]; if (e) play(cur.k, e); };
  let busy = false;
  const keep = () => { if (cur && !busy && au.duration) { const end = au.currentTime > au.duration - 10; set('t|' + cur.k + '|' + cur.e.id, end ? 0 : Math.round(au.currentTime)); if (end) set('ok|' + cur.k + '|' + cur.e.id, 1); set('last', [cur.k, cur.e.id]); } };
  async function play(k, e) {
    try {
      const same = cur && cur.k === k && cur.e.id === e.id; if (same && busy) return;
      if (!same || !au.src) {
        const my = ++want; keep(); busy = true; au.pause(); au.removeAttribute('src'); au.load(); cur = { k, e }; msg = 'טוען…'; list(); paint();
        const r = await fetch(base(k) + e.id + '.mp4'); if (!r.ok) throw Error('load'); const b = await r.blob(); if (my !== want) return;
        if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([b], { type: 'audio/mp4' })); au.src = url;
        await new Promise((ok, no) => { au.onloadedmetadata = ok; au.onerror = () => no(Error('decode')); }); if (my !== want) return;
        busy = false; const t = get('t|' + k + '|' + e.id, 0); if (t > 5 && t < au.duration - 10) au.currentTime = t; last = au.currentTime;
      }
      au.playbackRate = +sp.value || 1; await au.play(); msg = ''; set('last', [k, e.id]);
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: e.n + ': ' + e.t, artist: C(k).name }); [['play', () => au.play()], ['pause', () => au.pause()], ['seekbackward', () => jump(-15)], ['seekforward', () => jump(15)], ['nexttrack', () => step(1)], ['previoustrack', () => step(-1)]].forEach(x => navigator.mediaSession.setActionHandler(x[0], x[1])); } catch (x) {}
    } catch (x) { if (x && x.name === 'AbortError') return; if (x && x.name === 'NotAllowedError') msg = 'מוכן. לחץ שוב על נגן'; else { msg = 'ההקלטה לא נטענה. נסה שוב'; au.removeAttribute('src'); } busy = false; }
    list(); paint();
  }
  function tabs() { tb.replaceChildren(...data.filter(c => eps(c.id).length).map(c => { const b = btn(c.name, '', () => { tab = c.id; set('tab', tab); tabs(); list(); ol.scrollTop = 0; }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', c.id === tab); b.style.setProperty('--k', c.c); b.style.setProperty('--kt', c.t); return b; })); const s = tb.querySelector('[aria-selected=true]'); if (s) s.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  function list() { const c = C(tab); if (!c) return; ol.style.setProperty('--k', c.c); ol.style.setProperty('--kt', c.t);
    ol.replaceChildren(...eps(tab).map(e => { const on = cur && cur.k === tab && cur.e.id === e.id, t = get('t|' + tab + '|' + e.id, 0), li = mk('li'), b = btn('', '', () => { on && !au.paused ? au.pause() : play(tab, e); }, on ? 'on' : ''), s = mk('span'); s.append(mk('b', '', e.n + ': ' + e.t), mk('small', '', Math.max(1, Math.round(e.d / 60)) + ' דקות' + (t > 5 ? ' · נשארו ' + mmss(e.d - t) : get('ok|' + tab + '|' + e.id, 0) ? ' · הקשבת ✓' : ''))); b.append(mk('i', '', on && !au.paused ? '❚❚' : '▶'), s); li.append(b); return li; })); }
  function paint() { ft.hidden = !cur; if (!cur) return; const { k, e } = cur, d = au.duration || e.d, t = au.src && au.duration ? au.currentTime : get('t|' + k + '|' + e.id, 0), L = eps(k);
    pp.textContent = au.src && !au.paused ? '❚❚ עצור' : t > 5 ? '▶ המשך' : '▶ נגן'; nb.textContent = e.n + ': ' + e.t; ns.textContent = msg || C(k).name; a.textContent = mmss(t); z.textContent = mmss(d); rg.value = t / d * 1000; nx.hidden = L[L.length - 1].id === e.id; }
  au.addEventListener('timeupdate', () => { paint(); if (Math.abs(au.currentTime - last) > 15) { last = au.currentTime; keep(); } });
  ['play', 'pause'].forEach(n => au.addEventListener(n, () => { if (n === 'pause') keep(); list(); paint(); }));
  au.addEventListener('ended', () => { keep(); step(1); }); addEventListener('pagehide', keep);
  const live = $('live'); if (live) new MutationObserver(() => { if (live.open) { au.pause(); if (dlg.open) dlg.close(); } }).observe(live, { attributes: true, attributeFilter: ['open'] });
  const open = $('podb') || btn('', '', null); open.id = 'podb'; open.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.8" y="13.5" width="4.4" height="7" rx="2" fill="currentColor"/><rect x="16.8" y="13.5" width="4.4" height="7" rx="2" fill="currentColor"/></svg><span>פודקאסטים</span>';
  open.onclick = () => { tabs(); list(); paint(); dlg.showModal(); };
  fetch('pod/index.json').then(r => r.ok ? r.json() : null).then(ix => {
    if (!ix) return; IX = ix; const l = get('last', null), e = l && eps(l[0]).find(x => x.id === l[1]); if (e) { cur = { k: l[0], e }; tab = l[0]; }
    if (!eps(tab).length) tab = (data.find(c => eps(c.id).length) || {}).id; if (tab) document.querySelector('.fast').append(open);
  }).catch(() => {});
})();
