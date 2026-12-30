/* Optional device linking for the public site: Google sign-in, data in Firestore under users/<uid>/keys.
   Runs on the main page only; courses share this origin's localStorage, so their progress is covered. */
(() => {
  if (window.parent !== window) return;
  const CFG = { apiKey: 'AIzaSyBzln1JvChuzurbbyfUbvp1cFXAMyOl48s', authDomain: 'semester-sync-86b30.firebaseapp.com',
    projectId: 'semester-sync-86b30', appId: '1:1046303554401:web:b799f81a869e6ddca0e320' };
  const SDK = 'https://www.gstatic.com/firebasejs/12.6.0/firebase-';
  const LS = window.localStorage, META = 'sync:meta', ON = 'sync:on', MAX = 900000;
  const mine = k => !k.startsWith('sync:') && !k.startsWith('firebase');
  const obj = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch (e) { return null; } };
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return s.length + '.' + h; };
  let meta = obj(LS.getItem(META)) || {}, back = null, user = null, stop = null, timer = 0, ready = false, box = null, msg = '';
  const save = () => LS.setItem(META, JSON.stringify(meta));

  /* local changes -> cloud */
  function push() {
    if (!ready) return;
    const now = Date.now(), seen = new Set();
    for (let i = 0; i < LS.length; i++) {
      const k = LS.key(i); if (!mine(k)) continue; seen.add(k);
      const v = LS.getItem(k), h = hash(v);
      if (v.length > MAX || (meta[k] && meta[k].h === h)) continue;
      meta[k] = { h, t: now }; back.put(k, { k, v, t: now }).catch(fail);
    }
    for (const k in meta) if (!seen.has(k) && meta[k].h) { meta[k] = { h: '', t: now }; back.put(k, { k, v: null, t: now }).catch(fail); }
    save();
  }

  /* cloud -> local; returns how many keys changed here */
  function apply(docs, first) {
    let n = 0;
    for (const d of docs) {
      if (!d || !mine(d.k)) continue;
      const m = meta[d.k], cur = LS.getItem(d.k);
      if (m && m.t >= d.t) continue;
      let v = d.v;
      /* first link of a device that already has progress: keep both sides of a map */
      if (first && !m && cur !== null && v !== null && obj(cur) && obj(v)) v = JSON.stringify({ ...obj(cur), ...obj(v) });
      if (v === null) { if (cur !== null) { LS.removeItem(d.k); n++; } meta[d.k] = { h: '', t: d.t }; continue; }
      if (cur !== v) { LS.setItem(d.k, v); n++; }
      meta[d.k] = v === d.v ? { h: hash(v), t: d.t } : { h: '', t: d.t };
    }
    save(); return n;
  }

  const fail = e => { msg = 'הסנכרון נכשל כרגע. ננסה שוב בפעם הבאה.'; console.warn('sync', e && e.code || e); draw(); };

  async function begin() {
    let first = !LS.getItem(ON + ':done');
    stop = back.watch(docs => {
      const n = apply(docs, first && !ready);
      if (!ready) {
        ready = true; LS.setItem(ON + ':done', '1'); push(); timer = setInterval(push, 4000);
        msg = ''; draw(); if (n) location.reload();
      } else if (n) banner();
    }, fail);
  }
  function end() { if (stop) stop(); clearInterval(timer); stop = null; ready = false; }

  function banner() {
    if (document.getElementById('syncNew')) return;
    const b = document.createElement('button'); b.id = 'syncNew'; b.type = 'button';
    b.textContent = 'יש עדכון ממכשיר אחר · לרענון';
    b.style.cssText = 'position:fixed;z-index:99999;inset-inline:0;bottom:14px;margin:auto;width:max-content;max-width:92%;border:0;border-radius:99px;padding:10px 18px;font:700 14px system-ui;background:#141414;color:#fff;cursor:pointer';
    b.onclick = () => location.reload(); document.body.appendChild(b);
  }

  /* Firebase, loaded only for people who link a device (or open this section) */
  let loading = null;
  const load = () => loading || (loading = (async () => {
    if (window.__syncTest) return window.__syncTest;
    const [a, au, fs] = await Promise.all([import(SDK + 'app.js'), import(SDK + 'auth.js'), import(SDK + 'firestore.js')]);
    const app = a.initializeApp(CFG), auth = au.getAuth(app), db = fs.getFirestore(app);
    const col = () => fs.collection(db, 'users', auth.currentUser.uid, 'keys');
    const ref = k => fs.doc(col(), encodeURIComponent(k));
    return {
      onUser: cb => au.onAuthStateChanged(auth, cb),
      signIn: () => au.signInWithPopup(auth, new au.GoogleAuthProvider()),
      signOut: () => au.signOut(auth),
      put: (k, d) => fs.setDoc(ref(k), d),
      watch: (cb, err) => fs.onSnapshot(col(), s => { if (!s.metadata.fromCache) cb(s.docChanges().filter(c => c.type !== 'removed').map(c => c.doc.data())); }, err),
      wipe: async () => { for (const d of (await fs.getDocs(col())).docs) await fs.deleteDoc(d.ref); },
    };
  })().then(b => { back = b; b.onUser(u => { end(); user = u; if (u) { LS.setItem(ON, '1'); begin(); } draw(); }); return b; })
     .catch(e => { loading = null; throw e; }));

  function draw() {
    if (!box) return;
    box.replaceChildren();
    const p = t => { const e = document.createElement('p'); e.textContent = t; e.style.cssText = 'margin:6px 0;font-size:13px;line-height:1.5'; box.appendChild(e); };
    const b = (t, f) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = t; e.style.cssText = 'margin:4px 0 4px 6px;padding:8px 14px;border-radius:99px;border:1px solid currentColor;background:none;color:inherit;font:inherit;cursor:pointer'; e.onclick = f; box.appendChild(e); };
    if (user) {
      p('מחובר בתור ' + (user.displayName || user.email) + '. ההתקדמות מסתנכרנת בין המכשירים שבהם נכנסת לאותו חשבון.');
      b('ניתוק המכשיר הזה', () => { LS.removeItem(ON); LS.removeItem(ON + ':done'); LS.removeItem(META); meta = {}; end(); back.signOut(); });
      b('מחיקת הנתונים מהענן', async () => {
        if (!confirm('למחוק את ההתקדמות השמורה בענן? מה שבמכשיר הזה יישאר.')) return;
        end(); try { await back.wipe(); LS.removeItem(ON); LS.removeItem(ON + ':done'); LS.removeItem(META); meta = {}; await back.signOut(); msg = 'הנתונים נמחקו מהענן.'; draw(); } catch (e) { fail(e); }
      });
    } else {
      p('לא חובה. כניסה עם גוגל שומרת את ההתקדמות בענן, כדי שתמשיך מאותה נקודה גם בטלפון ובמחשב. נשמרים השם, המייל וההתקדמות, ובעל האתר יכול לראות אותם.');
      b('כניסה עם גוגל', () => load().then(x => x.signIn()).catch(e => { msg = 'הכניסה לא הושלמה. אפשר לנסות שוב.'; console.warn('sync', e && e.code || e); draw(); }));
    }
    if (msg) p(msg);
  }

  function mount() {
    const at = document.getElementById('cpk'); if (!at) return;
    const d = document.createElement('details'); d.className = 'all1';
    d.innerHTML = '<summary>צירוף מכשירים</summary>'; box = document.createElement('div'); d.appendChild(box);
    at.closest('details').after(d);
    d.addEventListener('toggle', () => { if (d.open) load().catch(fail); });
    draw();
    if (LS.getItem(ON)) load().catch(fail);
  }
  addEventListener('storage', e => { if (ready && e.key && mine(e.key)) push(); });
  addEventListener('pagehide', push); document.addEventListener('visibilitychange', () => { if (document.hidden) push(); });
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', mount) : mount();
})();
