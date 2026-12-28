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
#pod header{display:flex;align-items:center;gap:8px}#pod h2{flex:1}#pod .mi[aria-pressed=true]{background:#c4162f;color:#fff}#pod .vo{margin:0;padding:0 20px 10px;font-size:14.5px;line-height:1.5;color:var(--mut)}
@media(max-width:480px){#pod h2{font-size:20px}#pod header{padding-inline:14px}#pod header button{padding:0 12px;font-size:14.5px}}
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
      au.playbackRate = +sp.value || 1; await au.play(); msg = ''; set('last', [k, e.id]); set('at|' + k, e.id);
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
  const live = $('live'); if (live) new MutationObserver(() => { if (live.open) { au.pause(); micOff(); if (dlg.open) dlg.close(); } }).observe(live, { attributes: true, attributeFilter: ['open'] });
  const open = $('podb') || btn('', '', null); open.id = 'podb'; open.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.8" y="13.5" width="4.4" height="7" rx="2" fill="currentColor"/><rect x="16.8" y="13.5" width="4.4" height="7" rx="2" fill="currentColor"/></svg><span>פודקאסטים</span>';
  /* ---- spoken commands ---- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, norm = t => t.replace(/[\u0591-\u05c7]/g, '').replace(/[^\p{L}\d\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  const W = x => new RegExp('(?:^| )(' + x + ')(?= |$)');
  const CMD = [
    ['mic', W('(?:תפסיק|הפסק|די) להקשיב|כבה מיקרופון|תכבה את המיקרופון')], ['again', W('עוד פעם|שוב|תחזור על זה|חזור על זה|תגיד שוב|מה אמרת|לא הבנתי|לא שמעתי')],
    ['where', W('איפה אנחנו|איפה אני|באיזה פרק אנחנו')], ['fast', W('יותר מהר|מהר יותר|תאיץ|תגביר מהירות')], ['slow', W('יותר לאט|לאט יותר|תאט')],
    ['stop', W('עצור|תעצור|תעצרי|עצרי|סטופ|פאוז|תפסיק|הפסק|השהה|חכה|תחכה|רגע|די|שקט')], ['play', W('המשך|תמשיך|תמשיכי|להמשיך|נגן|תנגן|הפעל|תפעיל|יאללה|פליי|תתחיל')],
    ['prev', W('(?:תחזור |חזור |תעבור |עבור |לך )?(?:(?:ל|ה)?פרק )?(?:הקודם|לקודם)')], ['back', W('תחזור אחורה|חזור אחורה|אחורה|תחזור|חזור')], ['ahead', W('(?:תקפוץ |קפוץ |תעבור |עבור )?קדימה')],
    ['goto', /(?:^| )(?:תעבור|עבור|תעברי|לך|תלך|קפוץ|תקפוץ|פתח|תפתח|תקריא|תשמיע|שים)(?: לי)?(?: את)? (ל?\S.*)$/], ['next', W('(?:תעבור|עבור|תדלג|דלג|תעברי)(?: הלאה)?|(?:ל|ה)?פרק הבא|הבא|לבא|הלאה|נקסט')]
  ];
  const NUM = { ראשון: 1, אחד: 1, אחת: 1, שני: 2, שתיים: 2, שניים: 2, שלישי: 3, שלוש: 3, שלושה: 3, רביעי: 4, ארבע: 4, ארבעה: 4, חמישי: 5, חמש: 5, חמישה: 5, שישי: 6, שש: 6, שישה: 6, שביעי: 7, שבע: 7, שבעה: 7, שמיני: 8, שמונה: 8, תשיעי: 9, תשע: 9, תשעה: 9, עשירי: 10, עשר: 10, עשרה: 10 };
  const num = t => { const m = t.match(/\d+/); if (m) return +m[0]; const u = t.match(/(אחת|אחד|שתים|שתיים|שנים|שניים|שלוש|ארבע|חמש) עשרה?/); if (u) return ({ שתים: 2, שנים: 2 }[u[1]] || NUM[u[1]]) + 10; for (const w of t.split(' ')) { const n = NUM[w] || NUM[w.replace(/^[הל]/, '')]; if (n) return n; } return 0; };
  /* pod/echo.json: when the narrator says a command word himself, so that the microphone ignores it */
  let ECHO = null, mic = false, rec = null, bad = !SR, dict = null, dOn = false, waitT = 0, lastCmd = 0, fails = 0, sayT = 0;
  const said = w => { if (!cur || au.paused) return false; const L = ECHO && ECHO[cur.k] && ECHO[cur.k][cur.e.id] || [], t = au.currentTime; return w.split(' ').every(x => L.some(y => y[1] === x && t - y[0] > -10 && t - y[0] < 16)); };
  const parse = raw => {
    const t = norm(raw), on = !au.paused, tail = on ? t.split(' ').slice(-6).join(' ') : t;
    for (const [c, re] of CMD) {
      const word = m => (c === 'goto' ? m[0].trim().split(' ')[0] : m[1]).trim(), m = [...tail.matchAll(new RegExp(re.source, 'g'))].reverse().find(x => !said(word(x))); if (!m) continue;
      if (on && c !== 'goto' && tail.length - m.index - m[0].length > 14) continue;
      if (c === 'goto' && /(?:^|\s)[לה]?(?:בא|הבא|הלאה)$/.test(m[1])) return { a: 'next', t: m[0].trim() };
      return { a: c, t: m[0].trim(), arg: c === 'goto' ? m[1] : '' };
    }
    return null;
  };
  const bare = w => w.length > 3 ? w.replace(/^[ולהבמשכ]+(?=.{3})/, '') : w, FIN = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
  const stem = w => { const b = w.replace(/[ךםןףץ]/g, c => FIN[c]).replace(/(?:ימ|ות|ית|ה|ת|י)$/, '').replace(/(?!^)[וי]/g, ''); return b.length > 1 ? b : w; };
  const NICK = { ode: 'מדר משוואות דיפרנציאליות', phys: 'פיזיקה', prob: 'הסתברות', solids: 'מוצקים חוזק', data: 'נתונים סטטיסטיקה', complex: 'מרוכבות', harm: 'הרמונית', thermo: 'תרמו' };
  const search = q => {
    const w = norm(q).replace(/^ל(?=\S{2})/, '').replace(/^(?:קורס|נושא|פרק על|הפרק על|פרק של|הפרק של) /, '').split(' ').map(bare).filter(x => x.length > 1); if (!w.length) return null;
    const hit = s => { const h = norm(s).split(' ').map(bare); return w.reduce((n, x) => n + (h.includes(x) ? 1 : h.some(y => y.length > 2 && x.length > 2 && stem(y) === stem(x)) ? .85 : 0), 0) / w.length; };
    let best = { v: .59 };
    for (const k in IX) { if (!C(k)) continue; const v = Math.max(hit(C(k).name), hit(NICK[k] || '')) + .06; if (v > best.v) best = { v, k, e: null }; eps(k).forEach(e => { const s = hit(e.t) + (cur && cur.k === k ? .08 : 0); if (s > best.v) best = { v: s, k, e }; }); }
    return best.k ? best : null;
  };
  const say = (t, ms = 5000) => { clearTimeout(sayT); vo.textContent = t; vo.hidden = false; sayT = setTimeout(vline, ms); };
  const HELP = 'מקשיב. אפשר להגיד: עצור · תמשיך · תעבור · הפרק הקודם · תחזור · קדימה · עוד פעם · תעבור לפרק 3 · תעבור לכימיה · יותר מהר · יותר לאט · איפה אנחנו · תפסיק להקשיב';
  const vline = () => { vo.textContent = mic ? HELP : ''; vo.hidden = !mic; };
  const vpaint = () => { mb.textContent = mic ? 'מקשיב' : 'פקודות קוליות'; mb.setAttribute('aria-pressed', mic); const s = open.querySelector('span'); if (s) s.textContent = mic ? 'פודקאסטים · מקשיב' : 'פודקאסטים'; vline(); };
  const go = (k, e) => { tab = k; set('tab', k); if (dlg.open) tabs(); return play(k, e); };
  const resume = () => cur && au.src ? play(cur.k, cur.e) : cur ? go(cur.k, cur.e) : eps(tab)[0] && go(tab, eps(tab)[0]);
  const speed = d => { const L = [...sp.options].map(o => +o.value), i = Math.max(0, Math.min(L.length - 1, L.indexOf(+sp.value) + d)); sp.value = L[i]; sp.onchange(); say('מהירות ' + L[i]); };
  const act = (c, was) => {
    if (c.a !== 'goto') say('שמעתי: ' + c.t);
    const L = cur ? eps(cur.k) : [], i = cur ? L.findIndex(x => x.id === cur.e.id) : -1, on = () => { if (was && au.paused) resume(); };
    if (c.a === 'stop') return au.pause(); if (c.a === 'mic') return micOff(); if (c.a === 'play') return au.paused ? resume() : 0;
    if (c.a === 'fast') return speed(1); if (c.a === 'slow') return speed(-1);
    if (c.a === 'goto') {
      const n = num(c.arg);
      if (n && /פרק/.test(c.arg)) { const K = cur ? cur.k : tab, e = eps(K)[n - 1]; if (!e) { say('בקורס הזה יש ' + eps(K).length + ' פרקים.'); return on(); } say('פרק ' + n + ': ' + e.t); return go(K, e); }
      const r = search(c.arg); if (!r) { say('לא מצאתי "' + c.arg + '".'); return on(); }
      const l = get('at|' + r.k, null), e = r.e || eps(r.k).find(x => x.id === l) || eps(r.k)[0]; say('עוברים אל ' + C(r.k).name + ', ' + e.n + ': ' + e.t); return go(r.k, e);
    }
    if (!cur) return resume();
    if (c.a === 'next' || c.a === 'prev') { const e = L[i + (c.a === 'next' ? 1 : -1)]; if (!e) { say(c.a === 'next' ? 'זה הפרק האחרון.' : 'זה הפרק הראשון.'); return on(); } return go(cur.k, e); }
    if (c.a === 'back' || c.a === 'again' || c.a === 'ahead') { if (!au.duration) return resume(); jump(c.a === 'ahead' ? 15 : -15); return resume(); }
    if (c.a === 'where') say(C(cur.k).name + ', ' + cur.e.n + ': ' + cur.e.t + ', דקה ' + (Math.floor(au.currentTime / 60) + 1) + ' מתוך ' + Math.max(1, Math.round((au.duration || cur.e.d) / 60)), 7000);
  };
  const flush = () => { lastCmd = Date.now(); try { if (rec) rec.abort(); } catch (e) {} };
  let held = false;
  const hear = t => {
    if (!mic || Date.now() - lastCmd < 700) return; const c = parse(t); if (!c) return; clearTimeout(waitT);
    if (c.a === 'goto' || (c.a === 'next' && /^(תעבור|עבור)$/.test(c.t))) { if (!au.paused) { held = true; au.pause(); } waitT = setTimeout(() => { const h = held; held = false; flush(); act(c, h); }, 1300); return; }   /* quiet while the destination is being said */
    const h = held || !au.paused; held = false; flush(); act(c, h);
  };
  const listen = () => {
    const me = rec = new SR(); me.lang = 'he-IL'; me.continuous = true; me.interimResults = true;
    me.onresult = e => { fails = 0; let t = ''; for (let i = Math.max(e.resultIndex, e.results.length - 2); i < e.results.length; i++) t += ' ' + e.results[i][0].transcript; hear(t); };
    me.onerror = e => {
      let m = ''; if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { if (dict) bad = true; m = dict ? 'עוד לחיצה על "פקודות קוליות" תפעיל את המיקרופון.' : 'אין גישה למיקרופון. אם אישרת עכשיו, ללחוץ שוב. בכרום זה עובד, באפליקציה של קלוד לא תמיד.'; }
      else if (e.error === 'audio-capture') m = 'לא נמצא מיקרופון.'; else if (e.error === 'network' && ++fails > 3) m = 'זיהוי הדיבור לא זמין כרגע.';
      if (m) { mic = false; vpaint(); say(m, 9000); }
    };
    me.onend = () => { if (mic && rec === me) setTimeout(() => { if (mic && rec === me) try { me.start(); } catch (x) { listen(); } }, 250); };
    me.start();
  };
  const micOff = () => { mic = false; clearTimeout(waitT); try { if (rec) rec.abort(); } catch (e) {} rec = null; if (dOn && dict) dict.stop().catch(() => {}); vpaint(); };
  const micOn = () => {
    if (!ECHO) fetch('pod/echo.json').then(r => r.ok ? r.json() : null).then(x => { ECHO = x; }).catch(() => {});
    if (!bad) { mic = true; try { listen(); } catch (e) { mic = false; } return vpaint(); }
    if (dict) { mic = true; vpaint(); dict.start().catch(() => { mic = false; vpaint(); say('אין גישה למיקרופון.'); }); return; }
    say('פקודות קוליות לא זמינות בדפדפן הזה. בכרום הן עובדות.', 7000);
  };
  const vo = mk('p', 'vo'), mb = btn('', '', () => mic ? micOff() : micOn(), 'mi'); vo.hidden = true; vo.setAttribute('role', 'status'); h2.after(mb); tb.after(vo);
  (async () => { try { dict = window.claude && window.claude.use ? await window.claude.use('dictation') : null; if (!dict) return; dict.onPartial(e => hear(e.text)); dict.onFinal(e => hear(e.text)); dict.onState(e => { dOn = e.state === 'listening'; if (bad && e.state === 'idle' && mic) { mic = false; vpaint(); } }); } catch (e) {} })();
  addEventListener('pagehide', micOff);
  window.__podv = { parse, search, act, au, echo: x => { ECHO = x; }, hear: t => { mic = true; lastCmd = 0; hear(t); mic = false; }, state: () => ({ cur: cur && cur.k + '/' + cur.e.id, t: au.currentTime, paused: au.paused, rate: au.playbackRate, msg: vo.textContent }) };
  vpaint();
  open.onclick = () => { tabs(); list(); paint(); dlg.showModal(); };
  fetch('pod/index.json').then(r => r.ok ? r.json() : null).then(ix => {
    if (!ix) return; IX = ix; const l = get('last', null), e = l && eps(l[0]).find(x => x.id === l[1]); if (e) { cur = { k: l[0], e }; tab = l[0]; }
    if (!eps(tab).length) tab = (data.find(c => eps(c.id).length) || {}).id; if (tab) document.querySelector('.fast').append(open);
  }).catch(() => {});
})();
