/* Notebook views for study mode: concise brief, concept map, flashcards.
   Everything is derived from study/data.json (already checked against the sources); no new claims are added.
   study.js calls window.__nb.init(api) once and window.__nb.draw() whenever the chapter area is redrawn. */
window.__nb=(function(){
let A=null,view='brief',flt='all',scope='ch',C=null;const OPEN={};
const NB={chem:'dae5b0cf-4d34-42cc-b9ca-5d286dec99bd',harm:'4371fd1a-46d7-4ea7-8afd-6388b6e5fed8',ode:'4fe354c2-adce-482c-ac9e-c9ebab6ccdd7',prob:'034cf9ba-0cd9-4f95-b56d-1b45bcf83567',thermo:'ecb634ab-0cb4-4a0c-a307-177183bbce70',ds:'b2a4f6c4-18ff-4356-b6a8-b78c802cff6e',solids:'4e47d543-be2d-419b-8106-35b417f92ae1',elec:'2406d615-ceae-4301-bd8f-d1db43e78451'};
const SITE='7fde5291-48fa-43e9-93ed-ceed32c00a65';
const VS=[['brief','⚡ מרוכז'],['map','🗺 מפה'],['cards','🃏 כרטיסיות'],['full','📖 מלא']];
const esc=s=>A.esc(s),inl=s=>A.inl(s);
/* ---- distill one section ---- */
function lede(s){const p=(s.body||[]).find(b=>typeof b==='string');if(!p)return '';const m=p.match(/^השאלה(?: של הסעיף)?:\s*([\s\S]*?\?)(?=\s|$)/);return m&&m[1].length<260&&(m[1].split('$').length%2)?m[1]:'';}
function firstSent(p){const m=String(p).match(/^[\s\S]{25,}?[.:](?=\s|$)/);const t=m?m[0]:String(p);return t.split('$').length%2&&t.split('**').length%2&&t.split('`').length%2?t.replace(/:$/,'.'):String(p);}
function distil(s){const o={pts:[],fx:[],warn:[],exam:[],terms:[],heads:[]};let h='',defs=[],bold=[],sum=null;
  (s.body||[]).forEach(b=>{
    if(typeof b==='string'){if(/\*\*/.test(b)&&!/^השאלה|^הקשר ל|^קשר ל/.test(b))bold.push(firstSent(b));return;}
    if(b.h){h=b.h;o.heads.push(b.h);}
    else if(b.sum)sum=b.sum;
    else if(b.def){defs.push(b.def);const m=String(b.def).match(/^\s*\*\*([^*]{2,60})\*\*/);if(m)o.terms.push(m[1].trim());}
    else if(b.m)o.fx.push({m:b.m,h});
    else if(b.f)o.fx.push({f:b.f,h});
    else if(b.warn)o.warn.push(b.warn);
    else if(b.exam)o.exam.push(b.exam);
    else if(b.ul&&/לזכור|סיכום|בקצרה|עיקר/.test(h))b.ul.slice(0,4).forEach(x=>bold.unshift(x));});
  o.pts=sum||defs.slice(0,3).concat(bold.slice(0,Math.max(0,4-Math.min(3,defs.length))));
  if(!o.pts.length){const p=(s.body||[]).filter(b=>typeof b==='string'&&!/^השאלה/.test(b));o.pts=p.slice(0,2).map(firstSent);}
  if(!o.pts.length)o.pts=o.heads.length?o.heads.slice(0,4):o.warn.slice(0,1);
  const seen={};o.fx=o.fx.filter(x=>{const k=x.m||x.f;return seen[k]?false:(seen[k]=1);});
  return o;}
const memo={};function dz(ci,si){const k=ci+'|'+si;return memo[k]||(memo[k]=distil(A.D.chapters[ci].sections[si]));}
/* ---- brief ---- */
function brief(){const ci=A.cur(),c=A.D.chapters[ci];
  let h='<div class="nbv"><div class="nbh"><div class="ct">'+esc(c.n)+': '+inl(c.t)+'</div>'+A.chBtn(ci)+'</div>'+(c.intro?'<p class="cintro">'+inl(c.intro)+'</p>':'');
  h+='<div class="nbf" role="group" aria-label="מה להציג">'+[['all','הכול'],['fx','רק נוסחאות'],['warn','רק טעויות ומבחן']].map(x=>'<button type="button" class="sbtn'+(flt===x[0]?' on':' pl')+'" aria-pressed="'+(flt===x[0])+'" data-nb="flt" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'<button type="button" class="sbtn pl" data-game="quiz">🎯 חידון על הפרק</button></div>';
  let n=0;
  c.sections.forEach((s,si)=>{const d=dz(ci,si),q=lede(s);let b='';
    if(flt==='all'){if(q)b+='<p class="q">'+inl(q)+'</p>';if(d.pts.length)b+='<ul>'+d.pts.map(x=>'<li>'+inl(x)+'</li>').join('')+'</ul>';}
    if(flt!=='warn')b+=(flt==='all'?d.fx.slice(0,3):d.fx).map((x,i,a)=>'<div class="fx">'+(x.h&&(!i||a[i-1].h!==x.h)?'<small>'+inl(x.h)+'</small>':'')+A.block(x.m?{m:x.m}:{f:x.f})+'</div>').join('');
    if(flt!=='fx'){b+=(flt==='all'?d.warn.slice(0,1):d.warn).map(x=>'<div class="ln w">'+(/^[*\s]*[^:.]{0,30}(טעות|טעויות|בלבול)[^:.]{0,30}:/.test(x)?'':'<b>שימו לב:</b>')+inl(x)+'</div>').join('')+d.exam.map(x=>'<div class="ln e"><b>למבחן:</b>'+inl(x)+'</div>').join('');}
    if(!b)return;n++;
    h+='<section class="bs"><div class="bh"><h2>'+(si+1)+'. '+inl(s.t)+'</h2><button type="button" class="sbtn pl" data-nb="go" data-v="'+ci+'|'+si+'">לחומר המלא</button></div>'+b+'</section>';});
  if(!n)h+='<p class="none">'+(flt==='fx'?'אין בפרק הזה נוסחאות.':'אין בפרק הזה הערות כאלה.')+'</p>';
  return h+'<div style="text-align:center;margin:14px 0">'+A.chBtn(ci)+'</div>'+nav(ci)+'</div>';}
function nav(ci){const n=A.D.chapters.length;return '<div class="snav"><button type="button" class="sbtn pl" data-chd="-1"'+(ci<=0?' disabled':'')+'>▶ הפרק הקודם</button><button type="button" class="sbtn pl" data-chd="1"'+(ci>=n-1?' disabled':'')+'>הפרק הבא ◀</button></div>';}
/* ---- map ---- */
function node(d,key,label,kids,go,cls){const op=!!OPEN[key];
  return '<li class="d'+d+'"><span class="nd'+(cls?' '+cls:'')+'"><button type="button" data-nb="'+(go?'go':'tg')+'" data-v="'+esc(go||key)+'">'+label+'</button>'+(kids?'<button type="button" class="tg" data-nb="tg" data-v="'+esc(key)+'" aria-expanded="'+op+'" aria-label="'+(op?'סגירה':'פתיחה')+' של הענף">'+(op?'−':'+')+'</button>':'')+'</span>'+(kids&&op?'<ul>'+kids()+'</ul>':'')+'</li>';}
function map(){const D=A.D,p=A.prog();
  return '<div class="nbv map"><div class="nbh"><div class="ct">מפת הקורס</div></div><p class="cintro">+ פותח ענף. לחיצה על נושא או מושג פותחת אותו בחומר המלא.</p><div class="nbf"><button type="button" class="sbtn pl" data-nb="all" data-v="1">לפתוח את כל הפרק</button><button type="button" class="sbtn pl" data-nb="all" data-v="0">לסגור הכול</button></div><div class="nbm"><ul>'
   +node(0,'r',esc(D.course),()=>D.chapters.map((c,ci)=>node(1,'c'+ci,esc(c.n)+': '+inl(c.short||c.t),()=>c.sections.map((s,si)=>{const d=dz(ci,si),t=(d.terms.length?d.terms:d.heads).slice(0,6);
      return node(2,'s'+ci+'_'+si,inl(s.t),t.length?()=>t.map(x=>node(3,'',inl(x),null,ci+'|'+si)).join(''):null,ci+'|'+si,p[c.id+'/'+s.id]||'');}).join(''))).join(''))+'</ul></div></div>';}
/* ---- flashcards ---- */
function deck(){const D=A.D,out=[],box=A.st.get('box',{});D.chapters.forEach((c,ci)=>{if(scope==='ch'&&ci!==A.cur())return;c.sections.forEach((s,si)=>{let di=0;
    (s.body||[]).forEach(b=>{if(!b||!b.def)return;const m=String(b.def).match(/^\s*\*\*([^*]{2,60})\*\*\s*((?:\([^)]{0,40}\))?)\s*[:,\-–]?\s*([\s\S]{12,})$/);if(!m)return;out.push({k:c.id+'/'+s.id+'/d'+(di++),q:m[1].trim(),a:m[3].trim(),ci,si});});
    (s.check||[]).forEach((q,j)=>out.push({k:c.id+'/'+s.id+'/c'+j,q:q.q,a:q.a,ci,si}));});});
  out.forEach(x=>{x.w=(box[x.k]||0)+Math.random()*.9;});out.sort((a,b)=>a.w-b.w);
  return {key:scope+'|'+A.cur(),items:out,i:0,back:false,ok:0,miss:[]};}
function cards(){if(!C||C.key!==scope+'|'+A.cur())C=deck();const n=C.items.length,c=A.D.chapters[A.cur()];
  let h='<div class="nbv"><div class="nbf" role="group" aria-label="היקף">'+[['ch','הפרק הזה'],['all','כל הקורס']].map(x=>'<button type="button" class="sbtn'+(scope===x[0]?' on':' pl')+'" aria-pressed="'+(scope===x[0])+'" data-nb="scope" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>';
  if(!n)return h+'<p class="none">אין כרטיסיות בפרק הזה.</p></div>';
  if(C.i>=n){h+='<div class="bs" style="text-align:center"><div class="gscore">'+C.ok+' / '+n+'</div><p>'+(C.miss.length?'נשארו '+C.miss.length+' לחזרה.':'ידעת את כולן.')+'</p><div class="cr">'+(C.miss.length?'<button type="button" class="sbtn" data-nb="miss">לחזור על מה שלא ידעתי</button>':'')+'<button type="button" class="sbtn pl" data-nb="again">סיבוב חדש</button></div></div>';return h+'</div>';}
  const x=C.items[C.i],s=A.D.chapters[x.ci].sections[x.si];
  h+='<div class="cp"><span>'+(C.i+1)+' מתוך '+n+'</span><span>ידעתי: '+C.ok+'</span></div><div class="pbar"><i style="width:'+Math.round(100*C.i/n)+'%"></i></div>';
  h+='<div role="button" tabindex="0" class="nbc'+(C.back?' nbk':'')+'" data-nb="flip" aria-label="'+(C.back?'חזרה לשאלה':'הצגת התשובה')+'"><div class="in">'+(C.back?'<small>'+inl(x.q)+'</small><div class="aa">'+(Array.isArray(x.a)?x.a.map(A.block).join(''):inl(x.a))+'</div>':'<div class="qq">'+inl(x.q)+'</div><small>לחיצה מציגה את התשובה</small>')+'</div></div>';
  h+='<div class="cr">'+(C.back?'<button type="button" class="sbtn grate ok" data-nb="rate" data-v="ok">ידעתי</button><button type="button" class="sbtn grate no" data-nb="rate" data-v="no">לא ידעתי</button>':'<button type="button" class="sbtn" data-nb="flip">הצג תשובה</button>')+'<button type="button" class="sbtn pl" data-nb="go" data-v="'+x.ci+'|'+x.si+'">'+esc(A.D.chapters[x.ci].n)+' · נושא '+(x.si+1)+'</button></div>';
  return h+'</div>';}
/* ---- shell ---- */
function sync(){if(A)A.R.classList.toggle('nbwide',view==='map'&&A.inNb());const b=document.getElementById('nbbar');if(b)b.querySelectorAll('[data-nb="view"]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===view)));}
function draw(){const m=A.R.querySelector('#smain');m.innerHTML=view==='map'?map():view==='cards'?cards():brief();sync();
  if(!window.katex&&m.querySelector('[data-tex]'))A.loadKatex().then(()=>{if(on()&&A.inNb())draw();}).catch(()=>{});}
function on(){return !!A&&view!=='full';}
function setView(v){view=v;A.st.set('view',v);C=null;if(v==='map'){OPEN.r=1;OPEN['c'+A.cur()]=1;}A.redraw();sync();}
function act(t){const a=t.dataset.nb,v=t.dataset.v;
  if(a==='view'){setView(v);window.scrollTo(0,0);if(v==='map')center();}
  else if(a==='flt'){flt=v;draw();}
  else if(a==='scope'){scope=v;C=null;draw();}
  else if(a==='go'){const p=v.split('|');view='full';A.open(+p[0],+p[1]);sync();}
  else if(a==='tg'||a==='all'){const w=A.R.querySelector('.nbm'),x=w.scrollLeft,y=w.scrollTop;
    if(a==='tg'){if(OPEN[v])delete OPEN[v];else OPEN[v]=1;}
    else{Object.keys(OPEN).forEach(k=>delete OPEN[k]);OPEN.r=1;if(v==='1'){const ci=A.cur();OPEN['c'+ci]=1;A.D.chapters[ci].sections.forEach((s,i)=>OPEN['s'+ci+'_'+i]=1);}}
    draw();const z=A.R.querySelector('.nbm');z.scrollLeft=x;z.scrollTop=y;
    if(a==='tg'){const b=z.querySelector('.tg[data-v="'+v+'"]');if(b){b.focus({preventScroll:true});const li=b.closest('li');if(OPEN[v]&&li.lastElementChild)li.lastElementChild.scrollIntoView({block:'nearest',inline:'nearest'});}}}
  else if(a==='flip'){C.back=!C.back;draw();const f=A.R.querySelector('.nbc');if(f)f.focus({preventScroll:true});}
  else if(a==='rate'){const x=C.items[C.i];A.rate(x.k,v);if(v==='ok')C.ok++;else C.miss.push(x);C.i++;C.back=false;draw();const f=A.R.querySelector('.nbc');if(f)f.focus({preventScroll:true});}
  else if(a==='miss'){C.items=C.miss;C.miss=[];C.i=0;C.ok=0;C.back=false;draw();}
  else if(a==='again'){C=null;draw();}}
function center(){const c=A.R.querySelector('.nbm [data-v="c'+A.cur()+'"]');if(c)c.scrollIntoView({block:'nearest',inline:'nearest'});}
function init(api){A=api;view=A.st.get('view','brief');if(!VS.some(x=>x[0]===view))view='brief';OPEN.r=1;OPEN['c'+A.cur()]=1;
  const b=document.createElement('div');b.id='nbbar';
  b.innerHTML='<div class="nbseg" role="group" aria-label="איך ללמוד את החומר">'+VS.map(x=>'<button type="button" data-nb="view" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div><a href="https://notebook.google.com/notebook/'+(NB[A.D.key]||SITE)+'" target="_blank" rel="noopener">🎧 שאלות ופודקאסט בנוטבוק</a>';
  const g=A.R.querySelector('.sgrid');g.parentNode.insertBefore(b,g);
  A.R.addEventListener('click',e=>{const t=e.target.closest('[data-nb]');if(t)act(t);});
  A.R.addEventListener('keydown',e=>{const f=e.target.closest&&e.target.closest('.nbc');if(f&&(e.key==='Enter'||e.key===' ')){e.preventDefault();act(f);}});
  /* anything that leads to a specific section (quiz review, my notes, the formula drawer, a link from the home page) opens the full text.
     The chosen view is remembered only when it is picked here, so the next visit goes back to it. */
  const full=()=>{if(view!=='full'){view='full';A.redraw();sync();}};
  document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);
    if(q('#studyroot [data-gosec],#studyroot [data-go],#studyroot [data-goto]')){view='full';sync();}
    else if(q('#fs24 [data-at]')){const a=q('#fs24 [data-at]').dataset.at.split('|');view='full';A.open(+a[0],+a[1]);sync();}
    else if(!e.isTrusted&&q('#studyroot .schip:not(.on)'))full();
    else if(!e.isTrusted&&q('#studyroot .schip')&&live)full();},true);
  let live=0;['pointerdown','keydown'].forEach(t=>addEventListener(t,e=>{if(e.isTrusted)live=1;},{capture:true,passive:true}));
  const land=id=>{const m=/^c(\d+)\/(s\w+)$/.exec(id||'');if(!m)return;const ci=+m[1]-1,c=A.D.chapters[ci],si=c?c.sections.findIndex(x=>x.id===m[2]):-1;if(si<0)return;view='full';A.open(ci,si);sync();};
  const hash=()=>land(location.hash.replace(/^#s-/,''));
  if(/^#s-c\d+\/s/.test(location.hash)){view='full';setTimeout(hash,0);}
  addEventListener('hashchange',hash);
  (async()=>{try{const x=await window.claude.use('embed'),i=x&&x.input&&x.input();if(i)land(String(i.st||''));}catch(_){}})();
  sync();}
return {init,draw,on,sync,distil};
})();
/* Study mode ("למידת חומר"): third mode beside homework and lecture.
   Data: study/data.json (chapters -> sections with body blocks, sources, self-check).
   Source pages: study/pages.json + jpg packs (several page images concatenated in one file). */
(function(){
const BASE='study/';
let D=null, PK={packs:[],idx:{}}, sampleFn=null, katexP=null;
const PKB={}, URLS={};
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const KIND={slides:['📽','מצגת'],notebook:['✍️','מחברת המרצה'],summary:['📄','סיכום'],hand:['📝','סיכום בכתב יד'],book:['📘','חוברת'],sheet:['🧾','דף נוסחאות']};
let LS='study:';
const st={get(k,d){try{const v=localStorage.getItem(LS+k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(LS+k,JSON.stringify(v));}catch(e){}}};

/* ---------- math + inline markup ---------- */
function loadKatex(){
  if(window.katex)return Promise.resolve();
  if(katexP)return katexP;
  katexP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js';s.onload=()=>res();s.onerror=()=>{katexP=null;rej();};document.head.appendChild(s);});
  return katexP;
}
function tex(t,disp){
  if(window.katex){try{return window.katex.renderToString(t,{output:'mathml',displayMode:!!disp,throwOnError:false,strict:false}).replace(/<annotation[\s\S]*?<\/annotation>/g,'');}catch(e){}}
  return '<span class="sltr" data-tex="'+(disp?'d':'i')+'">'+esc(t)+'</span>';
}
function inl(s){
  // `code` -> ltr span, $tex$ -> math, **b** -> bold. Everything else is escaped.
  let out='';const re=/(`[^`]+`|\$[^$]+\$|\*\*[^*]+\*\*)/g;let last=0,m;s=String(s==null?'':s);
  while((m=re.exec(s))){out+=esc(s.slice(last,m.index));const t=m[0];
    if(t[0]==='`')out+='<span class="sltr">'+esc(t.slice(1,-1))+'</span>';
    else if(t[0]==='$')out+='<span class="sltr">'+tex(t.slice(1,-1),false)+'</span>';
    else out+='<b>'+inl(t.slice(2,-2))+'</b>';
    last=m.index+t.length;}
  return out+esc(s.slice(last));
}
function block(b){
  if(typeof b==='string')return '<p>'+inl(b)+'</p>';
  if(b.h)return '<h3>'+inl(b.h)+'</h3>';
  if(b.f)return '<div class="sf">'+esc(b.f)+'</div>';
  if(b.m)return '<div class="sf">'+tex(b.m,true)+'</div>';
  if(b.ul)return '<ul>'+b.ul.map(x=>'<li>'+inl(x)+'</li>').join('')+'</ul>';
  if(b.ol)return '<ol>'+b.ol.map(x=>'<li>'+inl(x)+'</li>').join('')+'</ol>';
  if(b.sum)return '<div class="box sum"><b>בקצרה</b><ul>'+b.sum.map(x=>'<li>'+inl(x)+'</li>').join('')+'</ul></div>';
  if(b.def)return '<div class="box def"><b>הגדרה</b>'+inl(b.def)+'</div>';
  if(b.tip)return '<div class="box tip"><b>איך לחשוב על זה</b>'+inl(b.tip)+'</div>';
  if(b.an)return '<div class="box an"><b>אנלוגיה</b>'+inl(b.an)+'</div>';
  if(b.warn)return '<div class="box warn"><b>טעות נפוצה</b>'+inl(b.warn)+'</div>';
  if(b.exam)return '<div class="box warn"><b>למבחן</b>'+inl(b.exam)+'</div>';
  if(b.ex||b.ex2){const e=b.ex||b.ex2;return '<div class="box '+(b.ex?'ex':'exx')+'"><b>'+(b.ex?'דוגמה פתורה':'דוגמה פתורה נוספת')+'</b><div>'+inl(e.q)+'</div>'+(e.steps&&e.steps.length?'<ol>'+e.steps.map(x=>'<li>'+(typeof x==='string'?inl(x):block(x))+'</li>').join('')+'</ol>':'')+(e.a?'<div class="ans">תשובה: '+inl(e.a)+'</div>':'')+'</div>';}
  if(b.tb)return '<div class="tbw"><table class="tb">'+b.tb.map((r,i)=>'<tr>'+r.map(c=>(i?'<td>':'<th>')+inl(c)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</table></div>';
  if(b.img)return '<div class="inl" data-inl="'+esc(b.img.s)+'|'+(+b.img.p)+'"><img alt="'+esc(b.img.alt||'איור מהמקור')+'"></div>'+(b.img.cap?'<p class="svnote">'+inl(b.img.cap)+'</p>':'');
  return '';
}

/* ---------- source page images ---------- */
function getPack(k){if(!PKB[k])PKB[k]=fetch(BASE+PK.packs[k]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).catch(e=>{delete PKB[k];throw e;});return PKB[k];}
function pageURL(s,p){const key=s+'|'+p;if(URLS[key])return Promise.resolve(URLS[key]);const e=(PK.idx[s]||{})[p];if(!e)return Promise.reject(0);
  return getPack(e[0]).then(buf=>URLS[key]=URL.createObjectURL(new Blob([buf.slice(e[1],e[1]+e[2])],{type:'image/jpeg'})));}
function srcPages(s){return Object.keys(PK.idx[s]||{}).length||((D.sources[s]||{}).pages||0);}
function srcLabel(r){const S=D.sources[r.s]||{};const k=KIND[S.kind]||['📎','מקור'];const a=range(r);
  const unit=S.kind==='slides'?(a[0]===a[1]?'שקף ':'שקפים '):'עמ׳ ';
  return k[0]+' '+(S.label||k[1])+' · '+unit+(a[0]===a[1]?a[0]:a[0]+'–'+a[1]);}
function range(r){return Array.isArray(r.p)?[+r.p[0],+r.p[r.p.length-1]]:[+r.p,+r.p];}

/* ---------- state ---------- */
let R=null, cur=0, V=null; // V = {sec, i, page}
function prog(){return st.get('prog',{});}
function secKey(c,s){return c.id+'/'+s.id;}
/* one mark for the whole chapter; what was marked before comes back when it is taken off */
function chBtn(ci){const a=chapStat(D.chapters[ci]),on=a[1]>0&&a[0]===a[1];return '<button type="button" class="sbtn '+(on?'on':'pl')+'" data-chdone="'+ci+'" aria-pressed="'+on+'">'+(on?'✓ עברתי על הפרק':'סמן: עברתי על הפרק')+'</button>';}
function chDone(ci){const c=D.chapters[ci],p=prog(),a=chapStat(c),all=st.get('chBack',{}),old=all[c.id]||{};
  if(a[0]===a[1]){c.sections.forEach(s=>{const k=secKey(c,s);if(old[k])p[k]=old[k];else delete p[k];});delete all[c.id];}
  else{const b={};c.sections.forEach(s=>{const k=secKey(c,s);if(p[k])b[k]=p[k];p[k]='done';});all[c.id]=b;}
  st.set('chBack',all);st.set('prog',p);render(true);}
function chapStat(c){const p=prog();let d=0;c.sections.forEach(s=>{if(p[secKey(c,s)]==='done')d++;});return [d,c.sections.length];}

function chips(){
  R.querySelector('#schips').innerHTML=D.chapters.map((c,i)=>{const a=chapStat(c);return '<button class="schip'+(i===cur?' on':'')+(a[0]===a[1]&&a[1]?' full':'')+'" data-ch="'+i+'">'+esc(c.n)+(c.short?': '+esc(c.short):'')+'<span class="pc">'+a[0]+'/'+a[1]+'</span></button>';}).join('');
  const on=R.querySelector('.schip.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({block:'nearest',inline:'center'});}catch(e){}
}
let LC=null,HN=0,GA=null,SA=null;const MO={};
function secAnchor(){let best=null;R.querySelectorAll('#smain .sec[id]').forEach(s=>{const r=s.getBoundingClientRect();if(r.bottom>80&&!best)best={sel:'#'+s.id,top:r.top};});return best;}
function selOf(t){const a=[...t.attributes].filter(x=>x.name.indexOf('data-')===0);if(!a.length)return null;return t.tagName.toLowerCase()+a.map(x=>'['+x.name+'="'+String(x.value).replace(/"/g,'\\"')+'"]').join('');}
/* keep the pressed button (or a given scroll position) exactly where it was while the chapter is redrawn and its images and models load */
function hold(anc){const id=++HN,t0=Date.now();let a=anc||LC,y=null;if(!a||!a.sel||(!anc&&t0-a.t>1500))return;if(!anc&&!R.querySelector(a.sel))return;
  const stop=()=>{HN++;};['wheel','touchstart','keydown','mousedown'].forEach(n=>window.addEventListener(n,stop,{once:true,passive:true,capture:true}));
  (function fix(){if(id!==HN)return;if(y!=null){if(Math.abs(window.scrollY-y)>1)window.scrollTo(0,y);}else{const el=R.querySelector(a.sel);if(el){const d=el.getBoundingClientRect().top-a.top;if(Math.abs(d)>1)window.scrollBy(0,d);}}
    if(Date.now()-t0<2500)requestAnimationFrame(fix);})();}
let WI=null,WQ=0;
/* the sticky "where am I" line: chapter, section number and title, and a list of the chapter's sections */
function topFix(){const bar=document.getElementById('lecbar'),sp=R.querySelector('.stop');let h=0;
  if(bar&&/sticky|fixed/.test(getComputedStyle(bar).position))h=Math.round(bar.getBoundingClientRect().height);
  R.style.setProperty('--s-top',h+'px');R.style.setProperty('--s-top2',(h+(sp?sp.offsetHeight:0))+'px');}
function where(){const w=R.querySelector('#swhere');if(!w)return;if(G||!D){w.hidden=true;return;}
  const c=D.chapters[cur],top=(R.querySelector('.stop').getBoundingClientRect().bottom||0)+70;let k=-1;
  R.querySelectorAll('#smain .sec[id]').forEach((s,i)=>{if(!s.classList.contains('off')&&s.getBoundingClientRect().top<=top)k=i;});
  w.hidden=false;const sp=R.querySelector('.stop'),mini=k>=0&&window.innerWidth<=700;if(sp.classList.contains('mini')!==mini){sp.classList.toggle('mini',mini);}
  const key=cur+'|'+k;if(key===WI)return;WI=key;topFix();
  w.querySelector('.swt').innerHTML=esc(c.n)+(k<0?': '+inl(c.t):' · נושא '+(k+1)+' מתוך '+c.sections.length+': '+inl(c.sections[k].t));
  const l=w.querySelector('.swl');if(!l.hidden)whereList();}
function whereList(){const c=D.chapters[cur],p=prog(),k=+(WI||'').split('|')[1];
  R.querySelector('#swhere .swl').innerHTML=c.sections.map((s,i)=>{const v=p[secKey(c,s)];return '<button type="button" data-go="'+i+'" class="'+(v||'')+(i===k?' on':'')+'">'+(i+1)+'. '+inl(s.t)+(v==='done'?' ✓':'')+'</button>';}).join('')+'<div class="swch"><span>מעבר לפרק אחר</span>'+D.chapters.map((x,i)=>'<button type="button" data-ch="'+i+'" class="'+(i===cur?'on':'')+'">'+esc(x.n)+(x.short?': '+esc(x.short):'')+'</button>').join('')+'</div>';}
function whereOpen(on){const w=R.querySelector('#swhere'),l=w.querySelector('.swl');l.hidden=!on;w.querySelector('.swb').setAttribute('aria-expanded',on?'true':'false');if(on)whereList();}
/* thermo course tables: when to use each one (hover tip, line in the viewer, chips inside the sections) */
const TW={
  A5:['A.5','קבועי גזים','גז אידיאלי: כשצריך R, מסה מולרית או חום סגולי קבוע (c_p, c_v) בטמפרטורה קרובה לטמפרטורת החדר.',/A\.5(?!\.)/],
  A6:['A.6','חום סגולי כפולינום','גז אידיאלי שהטמפרטורה שלו משתנה הרבה, ואי אפשר להניח חום סגולי קבוע.',/A\.6(?!\.)/],
  A71:['A.7.1','תכונות אוויר','אוויר כגז אידיאלי: קוראים u, h ו-s לפי הטמפרטורה בקלווין. מדויק יותר מחום סגולי קבוע.',/A\.7(\.1)?/],
  A8:['A.8','גזים אידיאליים','כמו A.7.1, אבל לחנקן, חמצן, פחמן דו חמצני ואדי מים.',/A\.8/],
  W1:['B.1','מים נוזליים','מים בנוזל: צפיפות, צמיגות ולחץ אדים לפי טמפרטורה.',/B\.1(?!\.\d)/],
  B13:['B.1.3','קיטור מחומם','מים שהם קיטור מחומם (מעל טמפרטורת הרוויה בלחץ הנתון): v, u, h, s לפי לחץ וטמפרטורה. כאן לא משתמשים ב-PV=mRT.',/B\.1\.3|קיטור מחומם/],
  B22:['B.2.2','אמוניה מחוממת','אמוניה כאדים מחוממים: תכונות לפי לחץ וטמפרטורה.',/B\.2\.2/],
  B32:['B.3.2','קירור R-12','נוזל קירור R-12 כאדים מחוממים.',/B\.3\.2|R-12\b/],
  B42:['B.4.2','קירור R-22','נוזל קירור R-22 כאדים מחוממים, כולל שורת הרוויה בכל לחץ.',/B\.4\.2|R-22\b/],
  B52:['B.5.2','קירור R-134a','נוזל קירור R-134a כאדים מחוממים.',/B\.5\.2|R-134a/],
  B62:['B.6.2','חנקן מחומם','חנקן בלחץ גבוה או בטמפרטורה נמוכה, כשגז אידיאלי כבר לא מדויק.',/B\.6\.2/],
  B72:['B.7.2','מתאן מחומם','מתאן כאדים מחוממים: תכונות לפי לחץ וטמפרטורה.',/B\.7\.2/]
};
const hasTbl=()=>typeof window.tblOpen==='function';
function tblChips(s){if(!hasTbl())return '';const tx=JSON.stringify(s.body),ks=Object.keys(TW).filter(k=>TW[k][3].test(tx));if(!ks.length)return '';
  return '<div class="stb"><span>📋 טבלאות לסעיף:</span>'+ks.map(k=>'<button type="button" data-tbl="'+k+'"><b dir="ltr">'+TW[k][0]+'</b> '+TW[k][1]+'</button>').join('')+'</div>';}
function tblTips(){let tip=null;const hide=()=>{if(tip)tip.hidden=true;};
  const find=el=>{if(!el||!el.closest)return null;const b=el.closest('[data-tbl]');if(b)return TW[b.dataset.tbl]?[b,b.dataset.tbl]:null;
    const tr=el.closest('#studyroot tr');if(!tr||!tr.cells[0])return null;const id=tr.cells[0].textContent.trim().replace(/^טבלה\s*/,'').replace(/^([AB])(\d)/,'$1.$2'),k=Object.keys(TW).find(k=>TW[k][0]===id);return k?[tr,k]:null;};
  document.addEventListener('mouseover',e=>{const f=window.matchMedia('(hover:hover)').matches&&find(e.target);if(!f){hide();return;}const b=f[0],key=f[1];
    if(!tip){tip=document.createElement('div');tip.id='tblTip';document.body.appendChild(tip);}
    const host=b.closest('dialog[open]')||document.body;if(tip.parentNode!==host)host.appendChild(tip);
    tip.innerHTML='<b>מתי משתמשים בטבלה הזאת</b>';tip.appendChild(document.createTextNode(TW[key][2]));tip.hidden=false;
    const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(window.innerWidth-w-8,r.left+r.width/2-w/2))+'px';
    tip.style.top=(r.bottom+h+10<window.innerHeight?r.bottom+6:r.top-h-6)+'px';});
  document.addEventListener('scroll',hide,{passive:true,capture:true});
  document.addEventListener('click',e=>{hide();setTimeout(()=>{const box=document.getElementById('tblBox');if(!box||!box.classList.contains('on'))return;const k=box.dataset.k,body=box.querySelector('.tb2');
    if(!TW[k]||!body||body.querySelector('.twhen'))return;const d=document.createElement('div');d.className='twhen';d.innerHTML='<b>מתי משתמשים: </b>';d.appendChild(document.createTextNode(TW[k][2]));body.insertBefore(d,body.firstChild);},0);},true);
}
/* the reading place is remembered by itself: the lesson, the sub-topic, and how far down it */
const blocks=sec=>[...sec.children].filter(x=>x.dataset.bi!=null);
let AT=0,RS=false;
const readLine=()=>R.querySelector('.stop').getBoundingClientRect().bottom+8;
function saveAuto(){clearTimeout(AT);if(RS||!D||G||!document.body.classList.contains('studymode'))return;const sec=R.querySelector('#smain .sec[id]:not(.off)');if(!sec)return;
  const y=readLine(),r=sec.getBoundingClientRect();if(r.top>y+60||r.bottom<y)return;
  const el=blocks(sec).find(x=>{const q=x.getBoundingClientRect();return q.height>0&&q.bottom>y;});if(!el)return;
  st.set('pos|'+D.chapters[cur].id,{i:+sec.id.slice(4),b:+el.dataset.bi,top:Math.round(el.getBoundingClientRect().top)});}
function toastHide(){const x=R.querySelector('.back');if(x)x.remove();}
function restorePos(){toastHide();if(!D||G||!document.body.classList.contains('studymode'))return;const c=D.chapters[cur],p=st.get('pos|'+c.id,null);if(!p||p.i!==secIdx(c)||(!p.b&&p.top>=0))return;
  const sec=R.querySelector('#sec-'+p.i),el=sec&&blocks(sec).find(x=>+x.dataset.bi===p.b);if(!el)return;
  RS=true;setTimeout(()=>{RS=false;},2600);R.querySelectorAll('#rsm').forEach(x=>x.removeAttribute('id'));if(!el.id)el.id='rsm';
  window.scrollBy(0,el.getBoundingClientRect().top-p.top);hold({sel:'#'+el.id,top:p.top});
  const d=document.createElement('div');d.className='back';d.innerHTML='<span>חזרתם למקום שבו הייתם</span><button type="button">לתחילת הנושא</button>';R.appendChild(d);
  d.querySelector('button').addEventListener('click',e=>{e.stopPropagation();RS=false;HN++;d.remove();sec.scrollIntoView({block:'start'});});
  setTimeout(()=>d.remove(),6000);}
/* one sub-topic at a time: the others stay in the page, hidden */
function secIdx(c){return Math.max(0,Math.min(c.sections.length-1,+st.get('si|'+c.id,0)||0));}
function applySec(){const c=D.chapters[cur],k=secIdx(c),n=c.sections.length;
  R.querySelectorAll('#smain .sec[id]').forEach((s,i)=>s.classList.toggle('off',i!==k));
  R.querySelectorAll('#smain .toc [data-go]').forEach((b,i)=>{b.classList.toggle('on',i===k);if(i===k)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
  const nav=R.querySelector('#smain .snav');if(!nav)return;
  const prev=k>0?'<button class="sbtn pl" data-go="'+(k-1)+'">▶ הקודם</button>':'<button class="sbtn pl" data-chd="-1"'+(cur<=0?' disabled':'')+'>▶ '+(c.n.indexOf('שיעור')===0?'השיעור':'הפרק')+' הקודם</button>';
  const next=k<n-1?'<button class="sbtn nxt" data-go="'+(k+1)+'">הנושא הבא ◀</button>':'<button class="sbtn nxt" data-chd="1"'+(cur>=D.chapters.length-1?' disabled':'')+'>'+(c.n.indexOf('שיעור')===0?'לשיעור':'לפרק')+' הבא ◀</button>';
  nav.innerHTML=prev+'<span class="cnt">'+(k+1)+' מתוך '+n+'</span>'+next;}
function showSec(i){const c=D.chapters[cur];st.set('si|'+c.id,i);toastHide();RS=false;applySec();WI=null;where();window.dispatchEvent(new Event('resize'));}
function goSec(ci,si){st.set('si|'+D.chapters[ci].id,si);if(ci===cur&&!G)showSec(si);if(ci!==cur||G){G=null;cur=ci;st.set('cur',cur);V=null;R.classList.remove('withsrc');render();pjPush();}
  const sel='#sec-'+si,el=R.querySelector(sel);if(!el)return;el.scrollIntoView({block:'start'});hold({sel,top:parseFloat(getComputedStyle(el).scrollMarginTop)||64});}
function render(keepScroll){
  if(!G&&window.__nb&&window.__nb.on()){V=null;R.classList.remove('withsrc');G={type:'nb'};}
  if(G){renderGame();return;}
  chips();const c=D.chapters[cur],p=prog(),a=chapStat(c);
  let h='';
  if(D.info&&D.info.sections){const I=D.info;h+='<details class="cinfo"'+(st.get('infoOpen',cur===0)?' open':'')+'><summary>📋 הרכב ציון ותנאי הקורס</summary>'+I.sections.map(sc=>{const rows=sc[1].filter(r=>Array.isArray(r)),lines=sc[1].filter(r=>!Array.isArray(r));
    return '<h3>'+esc(sc[0])+'</h3>'+(rows.length?'<div class="tbw"><table class="tb">'+rows.map((r,i)=>'<tr>'+r.map(c=>(i?'<td>':'<th>')+esc(c)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</table></div>':'')+(lines.length?'<ul>'+lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'');}).join('')
    +'<div class="box '+(/^אין/.test(I.joint||'')?'tip':'warn')+'"><b>הגשות משותפות</b>'+esc(I.joint||'')+'</div><p class="svnote">נבדק: '+esc(I.checked||'')+'</p></details>';}
  h+='<div style="display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;justify-content:space-between"><div class="ct">'+esc(c.n)+': '+inl(c.t)+'</div>'+chBtn(cur)+'</div>'+(c.intro?'<details class="cabout"><summary>על מה '+(c.n.indexOf('שיעור')===0?'השיעור':'הפרק')+'?</summary><p class="cintro">'+inl(c.intro)+'</p></details>':'');
  h+='<div class="pbar"><i style="width:'+(a[1]?Math.round(100*a[0]/a[1]):0)+'%"></i></div>';
  h+='<div class="gbar"><button class="sbtn" data-game="quiz">🎯 חידון על הפרק</button>'+(defPairs(cur).length>=4?'<button class="sbtn" data-game="match">🧩 משחק התאמות</button>':'')+'<button class="sbtn pl" data-game="quizall">🎲 חידון מכל הקורס</button><button class="sbtn pl" data-proj="1">📽 מקרן / שכפול מסך<span class="pdot" id="spdot"></span></button></div>';
  h+='<div class="tocl">הנושאים. בוחרים אחד:</div><div class="toc">'+c.sections.map((s,i)=>{const v=p[secKey(c,s)];return '<button data-go="'+i+'" class="'+(v||'')+'">'+(i+1)+'. '+inl(s.t)+'</button>';}).join('')+'</div>';
  c.sections.forEach((s,i)=>{const k=secKey(c,s),v=p[k];
    h+='<section class="sec '+(v||'')+(V&&V.sec===k?' cur':'')+'" id="sec-'+i+'" data-k="'+esc(k)+'">'+'<h2>'+(i+1)+'. '+inl(s.t)+'</h2>';
    h+=(s.body||[]).map(block).join('');
    if(s.src&&s.src.length){h+='<div class="srcs"><span class="lbl">איך זה נראה במקור:</span>'+s.src.map((r,j)=>'<button class="sbtn'+(V&&V.sec===k&&V.i===j?' on':'')+'" data-src="'+i+'|'+j+'">'+esc(srcLabel(r))+'</button>').join('')+'</div>';}
    if(s.check&&s.check.length){h+='<div class="chk"><h3>בדוק את עצמך</h3>'+s.check.map(q=>'<details><summary>'+inl(q.q)+'</summary><div>'+(Array.isArray(q.a)?q.a.map(block).join(''):'<p>'+inl(q.a)+'</p>')+'</div></details>').join('')+'</div>';}
    if(s.more&&s.more.length){h+='<details class="more" data-mo="'+esc(k)+'"'+(MO[k]?' open':'')+'><summary>תרגול נוסף עם טיוטה · '+s.more.length+' שאלות</summary>'+s.more.map((q,j)=>{const id=k+'|'+j;return '<div class="mq"><h4>שאלה '+(j+1)+'</h4><div>'+inl(q.q)+'</div><textarea data-dr="'+esc(id)+'" aria-label="טיוטה לשאלה '+(j+1)+'" placeholder="הטיוטה שלי…" dir="auto">'+esc(st.get('dr|'+id,''))+'</textarea><p><button type="button" class="sbtn pl" data-mr="'+esc(id)+'|a">הצג תשובה</button> '+(q.steps&&q.steps.length?'<button type="button" class="sbtn pl" data-mr="'+esc(id)+'|s">הצג דרך פתרון</button>':'')+'</p><div class="rv" data-rv="'+esc(id)+'|a"'+(MO[id+'|a']?'':' hidden')+'><b>תשובה:</b> '+inl(q.a)+'</div>'+(q.steps&&q.steps.length?'<div class="rv" data-rv="'+esc(id)+'|s"'+(MO[id+'|s']?'':' hidden')+'><b>דרך פתרון:</b><ol>'+q.steps.map(x=>'<li>'+inl(x)+'</li>').join('')+'</ol></div>':'')+'</div>';}).join('')+'</details>';}
    h+=tblChips(s);
    h+='<div class="sact"><button class="sbtn pl" data-done="'+i+'">'+(v==='done'?'✓ הבנתי':'סמן: הבנתי')+'</button><button class="sbtn pl" data-flag="'+i+'">'+(v==='flag'?'⚑ לחזור לזה':'סמן: לחזור לזה')+'</button>'+(sampleFn?'<button class="sbtn pl" data-ai="'+i+'">הסבר לי בדרך אחרת</button>':'')+'</div>';
    const ai=st.get('ai|'+k,'');h+='<div class="ai" data-aio="'+i+'"'+(ai?'':' hidden')+'>'+esc(ai)+'</div>';
    h+='</section>';});
  h+='<div class="snav"></div>';
  const y=window.scrollY;R.querySelector('#smain').innerHTML=h;if(keepScroll){window.scrollTo(0,y);hold();}
  R.querySelectorAll('#smain .sec[id]').forEach(s=>[...s.children].forEach((x,i)=>{x.dataset.bi=i;}));
  applySec();WI=null;where();
  R.querySelectorAll('[data-inl]').forEach(el=>{const a=el.dataset.inl.split('|');pageURL(a[0],+a[1]).then(u=>{el.querySelector('img').src=u;}).catch(()=>{el.remove();});});
  if(!window.katex&&R.querySelector('[data-tex]'))loadKatex().then(()=>render(true)).catch(()=>{});
}

/* ---------- source viewer ---------- */
function openSrc(si,j){const c=D.chapters[cur],s=c.sections[si],r=s.src[j];V={sec:secKey(c,s),si,i:j,page:range(r)[0]};
  st.set('pref',(D.sources[r.s]||{}).kind||'');if(LC&&LC.sel&&LC.sel.indexOf('data-src')>0)SA={sel:LC.sel,top:LC.top};R.classList.add('withsrc');render(true);drawV();}
function closeSrc(){V=null;R.classList.remove('withsrc');render(true);if(SA&&R.querySelector(SA.sel))hold(SA);SA=null;pjPush();}
function drawV(){if(!V)return;const c=D.chapters[cur],s=c.sections[V.si];if(!s){closeSrc();return;}const r=s.src[V.i],S=D.sources[r.s]||{},n=srcPages(r.s),a=range(r);
  V.page=Math.max(1,Math.min(n||V.page,V.page));
  const box=R.querySelector('#sview');
  box.innerHTML='<div class="svh"><span class="ttl">'+esc((KIND[S.kind]||['📎'])[0]+' '+(S.label||''))+'</span><span class="svnav"><button class="sbtn pl" data-pg="-1"'+(V.page<=1?' disabled':'')+'>◀</button><span>'+V.page+' / '+n+'</span><button class="sbtn pl" data-pg="1"'+(V.page>=n?' disabled':'')+'>▶</button></span><button class="sbtn pl" data-vx="1">סגור</button></div>'
    +(s.src.length>1?'<div class="svtabs">'+s.src.map((x,j)=>'<button class="sbtn'+(j===V.i?' on':'')+'" data-tab="'+j+'">'+esc(srcLabel(x))+'</button>').join('')+'</div>':'')
    +'<div class="svimg load" id="svimg"><img alt="'+esc(S.label||'מקור')+', עמוד '+V.page+'"></div>'
    +'<div class="svnote">'+(V.page>=a[0]&&V.page<=a[1]?'החלק שמתאים לסעיף "'+esc(String(s.t).replace(/[`*$]/g,''))+'"':'מחוץ לטווח של הסעיף ('+(a[0]===a[1]?a[0]:a[0]+'–'+a[1])+')')+(r.note?' · '+esc(r.note):'')+(s.src.length>1?' · יש '+s.src.length+' מקורות לסעיף הזה, בחר למעלה':'')+'</div>';
  const my=V.sec+'|'+V.i+'|'+V.page;box.dataset.k=my;
  pageURL(r.s,V.page).then(u=>{if(box.dataset.k!==my)return;const im=box.querySelector('img');im.src=u;box.querySelector('#svimg').classList.remove('load');})
    .catch(()=>{if(box.dataset.k!==my)return;const w=box.querySelector('#svimg');w.classList.remove('load');w.innerHTML='<p class="svnote" style="padding:12px">העמוד הזה לא נטען. נסה שוב בעוד רגע.</p>';});
  const nx=(PK.idx[r.s]||{})[V.page+1];if(nx)getPack(nx[0]).catch(()=>{});
  pjPush();
}
function zoom(src){if(!src)return;const d=document.createElement('div');d.className='sfull';const i=document.createElement('img');i.src=src;d.appendChild(i);d.onclick=()=>d.remove();R.appendChild(d);}

/* ---------- Claude: explain differently ---------- */
function plain(s){return (s.body||[]).map(b=>typeof b==='string'?b:b.h||b.f||b.m||b.def||b.tip||b.warn||b.exam||(b.ul||b.ol||[]).join('\n')||(b.ex?b.ex.q+'\n'+(b.ex.steps||[]).map(x=>typeof x==='string'?x:'').join('\n')+'\n'+(b.ex.a||''):'')).join('\n');}
async function explain(si){const c=D.chapters[cur],s=c.sections[si],k=secKey(c,s),out=R.querySelector('[data-aio="'+si+'"]');if(!sampleFn||!out)return;
  out.hidden=false;out.textContent='חושב…';
  try{const r=await sampleFn('אתה מורה פרטי בקורס "'+D.course+'". הסבר לסטודנט את הנושא הבא בדרך אחרת מההסבר שכבר קיבל: אנלוגיה מהחיים או דוגמה מספרית פשוטה, ואז שאלה קצרה אחת לבדיקת הבנה. עברית, קצר, משפטים קצרים. נוסחאות בשורה נפרדת. בלי Markdown.\n\nהפרק: '+c.t+'\nהסעיף: '+s.t+'\nההסבר שכבר קיבל:\n'+plain(s).slice(0,3500),{cache:false,onText:x=>{out.textContent=x.text;}});
    out.textContent=r.text;st.set('ai|'+k,r.text);}
  catch(e){out.textContent=(e&&e.code==='rate_limited')?'יותר מדי בקשות. נסה שוב בעוד דקה.':'ההסבר לא זמין כרגע.';}
}


/* ---------- games: quiz (from the self-check questions) and term matching (from the definitions) ---------- */
let G=null;
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function qPool(scope){const out=[];D.chapters.forEach((c,ci)=>{if(scope!=='all'&&ci!==scope)return;c.sections.forEach((s,si)=>{
  (s.quiz||[]).forEach((q,j)=>out.push({k:c.id+'/'+s.id+'/m'+j,type:'mc',q:q.q,opts:q.opts,c:q.c,why:q.why,ci,si,st:s.t,cn:c.n}));
  (s.check||[]).forEach((q,j)=>out.push({k:c.id+'/'+s.id+'/c'+j,type:'open',q:q.q,a:q.a,ci,si,st:s.t,cn:c.n}));});});return out;}
function defPairs(ci){const out=[],c=D.chapters[ci];if(!c)return out;c.sections.forEach((s,si)=>(s.body||[]).forEach(b=>{if(!b||typeof b!=='object'||!b.def)return;
  const m=String(b.def).match(/^\s*\*\*([^*]{2,60})\*\*\s*(?:\([^)]{0,40}\))?\s*[:,\-–]?\s*([\s\S]{12,})$/);if(!m)return;
  let d=m[2].trim();if(d.length>170)d=d.slice(0,d.lastIndexOf(' ',165))+'…';out.push({t:m[1].trim(),d,si});}));
  const seen={};return out.filter(p=>seen[p.t]?false:(seen[p.t]=1));}
function startQuiz(scope){const b=st.get('box',{});let pool=qPool(scope);if(!pool.length)return;
  pool.forEach(x=>{x.w=(3-(b[x.k]||0))+Math.random()*1.5;});pool.sort((x,y)=>y.w-x.w);
  G={type:'quiz',scope,items:shuffle(pool.slice(0,10)),i:0,ok:0,part:0,miss:[],shown:false,pick:null};V=null;R.classList.remove('withsrc');renderGame();window.scrollTo(0,0);}
function startMatch(){const p=shuffle(defPairs(cur)).slice(0,6);if(p.length<4)return;
  G={type:'match',pairs:p,L:shuffle(p.map((x,i)=>i)),Rr:shuffle(p.map((x,i)=>i)),sel:null,done:{},err:0,bad:null,t0:Date.now(),t1:0};V=null;R.classList.remove('withsrc');renderGame();window.scrollTo(0,0);}
function rate(k,v){const b=st.get('box',{});b[k]=v==='ok'?Math.min(3,(b[k]||0)+1):v==='part'?(b[k]||0):0;st.set('box',b);}
function ansHTML(a){return Array.isArray(a)?a.map(block).join(''):'<p>'+inl(a)+'</p>';}
function renderGame(){chips();where();if(G.type==='nb'){if(window.__nb.on()){window.__nb.draw();return;}G=null;render();return;}const m=R.querySelector('#smain');let h='<div class="gwrap">';
  if(G.type==='quiz'){const n=G.items.length;
    if(G.i>=n){const pc=Math.round(100*(G.ok+G.part*0.5)/n);
      h+='<div class="sec gcard"><h2>סיכום החידון</h2><div class="gscore">'+G.ok+' / '+n+'</div><p>'+(pc>=85?'שליטה טובה מאוד בחומר.':pc>=60?'בסיס טוב. כדאי לחזור על הסעיפים שלמטה.':'כדאי לקרוא שוב את הסעיפים שלמטה, ואז לנסות סיבוב נוסף.')+(G.part?' ('+G.part+' תשובות חלקיות)':'')+'</p>';
      if(G.miss.length){h+='<h3>סעיפים לחזרה</h3><ul class="gmiss">'+G.miss.map(x=>'<li><button class="sbtn pl" data-gosec="'+x.ci+'|'+x.si+'">'+esc(x.cn)+' · '+inl(x.st)+'</button></li>').join('')+'</ul>';}
      h+='<div class="sact"><button class="sbtn" data-game="'+(G.scope==='all'?'quizall':'quiz')+'">סיבוב נוסף</button><button class="sbtn pl" data-game="exit">חזרה לחומר</button></div></div>';
    }else{const q=G.items[G.i];
      h+='<div class="sec gcard"><div class="gtop"><span>שאלה '+(G.i+1)+' מתוך '+n+'</span><span class="gsec">'+esc(q.cn)+' · '+inl(q.st)+'</span><button class="sbtn pl" data-game="exit">יציאה</button></div><div class="pbar"><i style="width:'+Math.round(100*G.i/n)+'%"></i></div><div class="gq">'+inl(q.q)+'</div>';
      if(q.type==='mc'){h+='<div class="gopts">'+q.opts.map((o,j)=>'<button class="gopt'+(G.pick==null?'':(j===q.c?' ok':(j===G.pick?' bad':'')))+'" data-opt="'+j+'"'+(G.pick==null?'':' disabled')+'>'+inl(o)+'</button>').join('')+'</div>';
        if(G.pick!=null)h+='<div class="box '+(G.pick===q.c?'tip':'warn')+'"><b>'+(G.pick===q.c?'נכון':'לא מדויק')+'</b>'+inl(q.why||'')+'</div><div class="sact"><button class="sbtn" data-next="1">הבא ◀</button></div>';
      }else if(!G.shown){h+='<p class="svnote">ענה בראש או על דף, ואז בדוק את עצמך.</p><div class="sact"><button class="sbtn" data-show="1">הצג תשובה</button></div>';}
      else{h+='<div class="gans">'+ansHTML(q.a)+'</div><div class="sact"><span class="lbl">איך הלך?</span><button class="sbtn grate ok" data-rate="ok">ידעתי</button><button class="sbtn grate part" data-rate="part">חלקית</button><button class="sbtn grate no" data-rate="no">לא ידעתי</button></div>';}
      h+='</div>';}
  }else{const P=G.pairs,all=Object.keys(G.done).length===P.length;
    h+='<div class="sec gcard"><div class="gtop"><span>משחק התאמות: מושג ← הגדרה</span><span class="gsec">טעויות: '+G.err+'</span><button class="sbtn pl" data-game="exit">יציאה</button></div>';
    if(all){const sec=Math.round(((G.t1||Date.now())-G.t0)/1000);h+='<div class="gscore">'+sec+' שניות</div><p>'+(G.err?G.err+' טעויות בדרך.':'בלי אף טעות.')+'</p><div class="sact"><button class="sbtn" data-game="match">סיבוב נוסף</button><button class="sbtn pl" data-game="exit">חזרה לחומר</button></div>';}
    else{h+='<p class="svnote">לחץ על מושג, ואז על ההגדרה שמתאימה לו.</p><div class="gmatch"><div class="gcol">'+G.L.map(i=>'<button class="gterm'+(G.done[i]?' ok':'')+(G.sel===i?' on':'')+(G.bad&&G.bad[0]===i?' bad':'')+'" data-mt="'+i+'"'+(G.done[i]?' disabled':'')+'>'+inl(P[i].t)+'</button>').join('')+'</div><div class="gcol">'+G.Rr.map(i=>'<button class="gdef'+(G.done[i]?' ok':'')+(G.bad&&G.bad[1]===i?' bad':'')+'" data-md="'+i+'"'+(G.done[i]?' disabled':'')+'>'+inl(P[i].d)+'</button>').join('')+'</div></div>';}
    h+='</div>';}
  m.innerHTML=h+'</div>';
  if(!window.katex&&m.querySelector('[data-tex]'))loadKatex().then(()=>{if(G)renderGame();}).catch(()=>{});
}
function gameClick(d){
  if(d.game){if(d.game==='exit'){G=null;render();if(GA)hold(GA);else window.scrollTo(0,0);GA=null;}else if(d.game==='match'){if(!G)GA=secAnchor();startMatch();}else{if(!G)GA=secAnchor();startQuiz(d.game==='quizall'?'all':cur);}return true;}
  if(!G)return false;
  if(d.gosec){const a=d.gosec.split('|');G=null;cur=+a[0];st.set('cur',cur);st.set('si|'+D.chapters[cur].id,+a[1]);render();const el=R.querySelector('#sec-'+a[1]);if(el)el.scrollIntoView({block:'start'});return true;}
  if(G.type==='quiz'){const q=G.items[G.i];
    if(d.opt!=null&&G.pick==null){G.pick=+d.opt;const ok=G.pick===q.c;rate(q.k,ok?'ok':'no');if(ok)G.ok++;else G.miss.push(q);renderGame();return true;}
    if(d.next){G.i++;G.pick=null;G.shown=false;renderGame();window.scrollTo(0,0);return true;}
    if(d.show){G.shown=true;renderGame();return true;}
    if(d.rate){rate(q.k,d.rate);if(d.rate==='ok')G.ok++;else{if(d.rate==='part')G.part++;G.miss.push(q);}G.i++;G.shown=false;G.pick=null;renderGame();window.scrollTo(0,0);return true;}
  }else{
    if(d.mt!=null){G.sel=+d.mt;G.bad=null;renderGame();return true;}
    if(d.md!=null&&G.sel!=null){const i=+d.md;if(i===G.sel){G.done[i]=1;G.sel=null;G.bad=null;if(Object.keys(G.done).length===G.pairs.length)G.t1=Date.now();}else{G.err++;G.bad=[G.sel,i];G.sel=null;}renderGame();return true;}
  }
  return false;
}


/* ---------- projector / mirror: a second window shows the current source page or section, full screen ---------- */
const PJ={me:Math.random().toString(36).slice(2,9),isProj:false,sync:true,bc:null,room:null,lastBeat:0,lastAt:0,applying:false,state:null};
try{PJ.isProj=sessionStorage.getItem('study-proj')==='1';}catch(e){}
try{PJ.sync=localStorage.getItem('study-sync')!=='0';}catch(e){}
function pjSend(topic,data){const m=Object.assign({topic,from:PJ.me,role:PJ.isProj?'proj':'ctl',at:Date.now(),key:D.key},data||{});
  if(PJ.bc)try{PJ.bc.postMessage(m);}catch(e){} if(PJ.room)try{PJ.room.emit('st_'+topic,m);}catch(e){}}
function pjState(){const c=D.chapters[cur];let si=V?V.si:visSec();const s=c&&c.sections[si];
  return {ch:cur,si:si,src:V&&s&&s.src&&s.src[V.i]?{s:s.src[V.i].s,p:V.page}:null};}
function visSec(){const els=[...R.querySelectorAll('#smain .sec')];let best=0;for(let i=0;i<els.length;i++){if(els[i].getBoundingClientRect().top<=140)best=i;else break;}return best;}
function pjPush(){if(PJ.isProj||!PJ.sync||PJ.applying)return;const st2=pjState();PJ.lastAt=Date.now();pjSend('view',st2);}
function pjRecv(m){if(!m||typeof m!=='object'||m.from===PJ.me||m.key!==D.key)return;
  if(m.topic==='beat'){if(m.role==='proj'&&!PJ.isProj){PJ.lastBeat=Date.now();pjDot();}return;}
  if(m.topic==='hello'){if(!PJ.isProj&&PJ.sync)pjSend('view',pjState());return;}
  if(m.topic==='view'){if(!PJ.isProj&&(!PJ.sync||m.role!=='proj'))return;if(m.at<PJ.lastAt)return;PJ.lastAt=m.at;
    const ch=+m.ch,si=+m.si;if(!(ch>=0&&ch<D.chapters.length))return;PJ.state={ch,si,src:m.src&&typeof m.src.s==='string'?{s:m.src.s,p:+m.src.p}:null};
    if(PJ.isProj)pjDraw();else{PJ.applying=true;try{if(cur!==ch){cur=ch;render();}if(PJ.state.src){const c=D.chapters[cur],s=c.sections[si];const j=(s.src||[]).findIndex(r=>r.s===PJ.state.src.s);if(j>=0){V={sec:secKey(c,s),si,i:j,page:PJ.state.src.p};R.classList.add('withsrc');render(true);drawV();}}}finally{PJ.applying=false;}}}}
let pjOv=null;
function pjDraw(){if(!pjOv)return;const S=PJ.state,stage=pjOv.querySelector('.pjstage'),lab=pjOv.querySelector('.pjlab');
  if(!S){stage.innerHTML='<p class="pjwait">מחכה לחלון הראשי… פתח שם פרק או מקור והוא יופיע כאן.</p>';return;}
  const c=D.chapters[S.ch],s=c&&c.sections[S.si];
  if(S.src){const Sm=D.sources[S.src.s]||{};lab.textContent=(Sm.label||'')+' · '+S.src.p;const k=S.src.s+'|'+S.src.p;stage.dataset.k=k;stage.innerHTML='<p class="pjwait">טוען…</p>';
    pageURL(S.src.s,S.src.p).then(u=>{if(stage.dataset.k!==k)return;stage.innerHTML='';const i=document.createElement('img');i.src=u;i.alt=Sm.label||'';stage.appendChild(i);}).catch(()=>{stage.innerHTML='<p class="pjwait">העמוד לא נטען.</p>';});}
  else if(s){lab.textContent=c.n+' · '+String(s.t).replace(/[`*$]/g,'');stage.dataset.k='';stage.innerHTML='<div class="pjsec"><h2>'+inl(s.t)+'</h2>'+(s.body||[]).map(block).join('')+'</div>';
    stage.querySelectorAll('[data-inl]').forEach(el=>{const a=el.dataset.inl.split('|');pageURL(a[0],+a[1]).then(u=>{el.querySelector('img').src=u;}).catch(()=>el.remove());});}
}
function pjEnter(){PJ.isProj=true;try{sessionStorage.setItem('study-proj','1');}catch(e){}
  if(!pjOv){pjOv=document.createElement('div');pjOv.id='pjov';pjOv.innerHTML='<div class="pjstage"></div><div class="pjbar"><span class="pjlab"></span><span style="flex:1"></span><button type="button" class="sbtn pl" data-pj="fs">מסך מלא</button><button type="button" class="sbtn pl" data-pj="exit">יציאה ממצב מקרן</button></div>';document.body.appendChild(pjOv);
    pjOv.addEventListener('click',e=>{const b=e.target.closest('[data-pj]');if(!b)return;if(b.dataset.pj==='exit')pjExit();else document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});});}
  document.body.classList.add('pjmode');pjOv.hidden=false;pjClosePop();pjDraw();pjSend('hello');pjSend('beat');}
function pjExit(){PJ.isProj=false;try{sessionStorage.removeItem('study-proj');}catch(e){}document.body.classList.remove('pjmode');if(pjOv)pjOv.hidden=true;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}
function pjStep(k){const S=PJ.state;if(!S)return;if(S.src){const n=srcPages(S.src.s);S.src.p=Math.max(1,Math.min(n,S.src.p+k));}else{const c=D.chapters[S.ch];S.si=Math.max(0,Math.min(c.sections.length-1,S.si+k));}pjDraw();PJ.lastAt=Date.now();pjSend('view',{ch:S.ch,si:S.si,src:S.src});}
let pjPop=null;
function pjOpenPop(){if(!pjPop){pjPop=document.createElement('div');pjPop.id='pjpop';pjPop.innerHTML='<h3>מקרן או שכפול מסך</h3><ol><li>פתח את הפאנל פעם נוספת, בחלון נפרד, ועבור שם ל"למידת חומר".</li><li>גרור את החלון למסך המקרן ולחץ שם "הפוך את החלון הזה למקרן".</li><li>מעכשיו מה שפתוח כאן (סעיף או עמוד מקור) מוצג שם במסך מלא. עובד גם בין מחשבים כשהפאנל פתוח בשניהם.</li></ol><label class="pjrow"><input type="checkbox" id="pjsync"> שלח למקרן את מה שאני רואה</label><p class="svnote" id="pjstat"></p><div class="pjrow"><button type="button" class="sbtn" data-pjp="make">הפוך את החלון הזה למקרן</button><button type="button" class="sbtn pl" data-pjp="close">סגור</button></div>';R.appendChild(pjPop);
    pjPop.querySelector('#pjsync').onchange=e=>{PJ.sync=e.target.checked;try{localStorage.setItem('study-sync',PJ.sync?'1':'0');}catch(_){}if(PJ.sync)pjPush();pjDot();};
    pjPop.addEventListener('click',e=>{const b=e.target.closest('[data-pjp]');if(!b)return;if(b.dataset.pjp==='make')pjEnter();else pjClosePop();});}
  pjPop.querySelector('#pjsync').checked=PJ.sync;pjPop.hidden=false;pjDot();}
function pjClosePop(){if(pjPop)pjPop.hidden=true;}
function pjDot(){const on=Date.now()-PJ.lastBeat<8000,d=R&&R.querySelector('#spdot');if(d)d.className='pdot'+(on?(PJ.sync?' on':' paused'):'');const t=pjPop&&pjPop.querySelector('#pjstat');if(t)t.textContent=on?(PJ.sync?'מקרן מחובר ומסונכרן.':'מקרן מחובר, השליחה מושהית.'):'אין עדיין חלון מקרן מחובר.';}
function pjInit(){try{PJ.bc=new BroadcastChannel('study-'+D.key);PJ.bc.onmessage=e=>pjRecv(e.data);}catch(e){}
  setInterval(()=>{if(PJ.isProj)pjSend('beat');pjDot();},3000);
  document.addEventListener('keydown',e=>{if(!PJ.isProj)return;if(e.key==='Escape'&&!document.fullscreenElement){pjExit();return;}
    if(e.key==='PageDown'||e.key===' '||e.key==='ArrowRight'){e.preventDefault();pjStep(1);}if(e.key==='PageUp'||e.key==='ArrowLeft'){e.preventDefault();pjStep(-1);}},true);
  let tm=0;window.addEventListener('scroll',()=>{if(!document.body.classList.contains('studymode')||V)return;clearTimeout(tm);tm=setTimeout(pjPush,350);},{passive:true});
  (async()=>{try{PJ.room=window.claude&&await window.claude.use('room');}catch(e){PJ.room=null;}if(PJ.room){try{['view','hello','beat'].forEach(t=>PJ.room.on('st_'+t,m=>pjRecv(m)));}catch(e){}if(PJ.isProj)pjSend('hello');}})();
  if(PJ.isProj){setStudy(true);pjEnter();}}


/* ---------- draggable divider between the text and the source viewer ---------- */
function gutInit(){const g=R.querySelector('#sgut'),grid=R.querySelector('.sgrid');if(!g||!grid)return;
  const set=pc=>{pc=Math.max(25,Math.min(75,pc));R.style.setProperty('--svw',pc+'%');return pc;};
  let pc=46;try{pc=+localStorage.getItem(LS+'svw')||46;}catch(e){}set(pc);
  let drag=false;
  const move=x=>{const r=grid.getBoundingClientRect();pc=set(100*(x-r.left)/r.width);};
  g.addEventListener('pointerdown',e=>{drag=true;g.setPointerCapture(e.pointerId);document.body.style.userSelect='none';});
  g.addEventListener('pointermove',e=>{if(drag)move(e.clientX);});
  const end=()=>{if(!drag)return;drag=false;document.body.style.userSelect='';try{localStorage.setItem(LS+'svw',String(Math.round(pc)));}catch(e){}};
  g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);
  g.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){pc=set(pc-3);}else if(e.key==='ArrowRight'){pc=set(pc+3);}else return;e.preventDefault();try{localStorage.setItem(LS+'svw',String(Math.round(pc)));}catch(_){}});
  g.addEventListener('dblclick',()=>{pc=set(46);try{localStorage.setItem(LS+'svw','46');}catch(e){}});}

/* ---------- wiring ---------- */
function setStudy(on){document.body.classList.toggle('studymode',on);if(on){document.body.classList.remove('lecmode');window.scrollTo(0,0);}
  const bar=document.getElementById('lecbar');if(bar)bar.querySelectorAll('button').forEach(b=>{if(on)b.classList.toggle('on',b.dataset.m==='study');else if(b.dataset.m==='study')b.classList.remove('on');});
  try{localStorage.setItem(LS+'on',on?'1':'0');}catch(e){}}
function mount(){
  LS='study:'+D.key+':';
  if(!window.__tblTips){window.__tblTips=1;tblTips();}
  R=document.createElement('div');R.id='studyroot';
  R.innerHTML='<div class="swrap"><h1></h1><p class="ssub">כל החומר של הקורס, לפי הסדר. לכל סעיף אפשר לפתוח את המקור (מצגת, מחברת או סיכום) ולראות איך זה נראה שם.</p><div class="stop"><div class="schips" id="schips"></div><div class="swrow"><div class="swhere" id="swhere" hidden><button type="button" class="swb" data-wh="1" aria-expanded="false"><span class="swt"></span><span aria-hidden="true">▾</span></button><div class="swl" hidden></div></div>'+(hasTbl()?'<button type="button" class="swtbl" data-tbl="*">📋 טבלאות</button>':'')+'</div></div><div class="sgrid"><div class="smain" id="smain"></div><div class="sgut" id="sgut" role="separator" aria-orientation="vertical" aria-label="גרור כדי לשנות את רוחב המקור" tabindex="0"></div><aside class="sview" id="sview" aria-label="המקור"></aside></div></div>';
  R.querySelector('h1').textContent=D.course+' – למידת חומר';
  const bar=document.getElementById('lecbar');
  document.body.insertBefore(R,bar?bar.nextSibling:document.body.firstChild);
  if(bar){const b=document.createElement('button');b.dataset.m='study';b.textContent='📖 למידת חומר';const lb=bar.querySelector('[data-m="lec"]');if(lb&&lb.nextSibling)bar.insertBefore(b,lb.nextSibling);else bar.appendChild(b);
    bar.addEventListener('click',e=>{const t=e.target.closest('[data-m]');if(!t)return;setStudy(t.dataset.m==='study');},true);}
  cur=Math.min(D.chapters.length-1,Math.max(0,st.get('cur',0)));
  window.__nb.init({chBtn,D,R,esc,inl,block,st,rate,prog,loadKatex,cur:()=>cur,inNb:()=>!!(G&&G.type==='nb'),redraw:()=>{G=null;render();},open:(ci,si)=>{goSec(ci,si);}});
  R.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('cinfo'))st.set('infoOpen',e.target.open);if(e.target.dataset&&e.target.dataset.mo)MO[e.target.dataset.mo]=e.target.open;},true);
  window.addEventListener('resize',()=>{WI=null;topFix();where();});
  window.addEventListener('scroll',()=>{if(WQ)return;WQ=requestAnimationFrame(()=>{WQ=0;if(document.body.classList.contains('studymode'))where();});},{passive:true});
  window.addEventListener('scroll',()=>{clearTimeout(AT);AT=setTimeout(saveAuto,400);},{passive:true});
  window.addEventListener('pagehide',saveAuto);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveAuto();});
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  document.addEventListener('click',e=>{const w=R.querySelector('#swhere');if(w&&!w.contains(e.target)&&!w.querySelector('.swl').hidden)whereOpen(false);});
  R.addEventListener('input',e=>{const a=e.target;if(a&&a.dataset&&a.dataset.dr)st.set('dr|'+a.dataset.dr,a.value);});
  R.addEventListener('click',e=>{const t=e.target.closest('button,[data-inl] img,.svimg img');if(!t)return;const d=t.dataset||{};LC={t:Date.now(),sel:selOf(t),top:t.getBoundingClientRect().top};
    if(t.tagName==='IMG'){zoom(t.src);return;}
    if(d.wh){whereOpen(R.querySelector('#swhere .swl').hidden);return;}
    if((d.go!=null||d.ch!=null||d.goto)&&t.closest('.swl'))whereOpen(false);
    if(d.mr){const el=[...R.querySelectorAll('[data-rv]')].find(x=>x.dataset.rv===d.mr);if(el){el.hidden=!el.hidden;MO[d.mr]=!el.hidden;}return;}
    if(d.proj){if(pjPop&&!pjPop.hidden)pjClosePop();else pjOpenPop();return;}
    if(gameClick(d))return;
    if(d.ch!=null){G=null;cur=+d.ch;st.set('cur',cur);V=null;R.classList.remove('withsrc');render();window.scrollTo(0,0);restorePos();pjPush();}
    else if(d.chd){G=null;cur=Math.max(0,Math.min(D.chapters.length-1,cur+(+d.chd)));st.set('si|'+D.chapters[cur].id,+d.chd>0?0:D.chapters[cur].sections.length-1);st.set('cur',cur);V=null;R.classList.remove('withsrc');render();window.scrollTo(0,0);}
    else if(d.go!=null){goSec(cur,+d.go);}
    else if(d.src){const a=d.src.split('|');openSrc(+a[0],+a[1]);}
    else if(d.tab!=null){const c=D.chapters[cur],s=c.sections[V.si];V.i=+d.tab;V.page=range(s.src[V.i])[0];st.set('pref',(D.sources[s.src[V.i].s]||{}).kind||'');render(true);drawV();}
    else if(d.pg){V.page+=(+d.pg);drawV();}
    else if(d.vx){closeSrc();}
    else if(d.chdone!=null)chDone(+d.chdone);
    else if(d.done!=null||d.flag!=null){const i=+(d.done!=null?d.done:d.flag),c=D.chapters[cur],k=secKey(c,c.sections[i]),p=prog(),want=d.done!=null?'done':'flag';if(p[k]===want)delete p[k];else p[k]=want;st.set('prog',p);render(true);}
    else if(d.ai!=null){explain(+d.ai);}
  });
  document.addEventListener('keydown',e=>{if(!document.body.classList.contains('studymode')||!V)return;if(e.target.closest&&e.target.closest('input,textarea'))return;
    if(e.key==='ArrowRight'){V.page++;drawV();}else if(e.key==='ArrowLeft'){V.page--;drawV();}else if(e.key==='Escape'){const f=R.querySelector('.sfull');if(f)f.remove();else closeSrc();}});
  render();
  let on=false;try{on=localStorage.getItem(LS+'on')==='1';}catch(e){}
  const hm=(location.hash||'').slice(1);
  if(hm==='study')on=true;
  else if(hm==='hw'){on=false;const hb=bar&&bar.querySelector('[data-m="hw"]');if(hb)hb.click();}
  if(on)setStudy(true);
  pjInit();gutInit();
  restorePos();
  window.__studyInfo=()=>[D.chapters.length,D.chapters.reduce((a,c)=>a+c.sections.length,0),Object.keys(D.sources).length];
}
function start(){
  Promise.all([fetch(BASE+'data.json').then(r=>r.ok?r.json():null).catch(()=>null),fetch(BASE+'pages.json').then(r=>r.ok?r.json():null).catch(()=>null)]).then(([d,p])=>{
    if(!d||!d.chapters||!d.chapters.length)return;D=d;if(p&&p.idx)PK=p;
    let tries=0;(function wait(){if(document.getElementById('lecbar')||tries++>40){mount();
      (async()=>{try{sampleFn=window.claude&&await window.claude.use('sample');}catch(e){sampleFn=null;}if(sampleFn)render(true);})();}
      else setTimeout(wait,150);})();
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* an everyday analogy inside each assignment solution (text in study/hwan.json) */
(function(){
  fetch('study/hwan.json').then(r=>r.ok?r.json():null).then(A=>{if(!A)return;
    function add(sol){if(sol.querySelector(':scope > .hw-an'))return;const part=sol.closest('.part[data-part]'),card=sol.closest('[id^="q-"]');if(!part||!card)return;
      const text=A[card.id.slice(2)+'|'+part.dataset.part];if(!text)return;
      const d=document.createElement('div');d.className='hw-an';const b=document.createElement('b');b.textContent='💡 אנלוגיה';const p=document.createElement('div');d.append(b,p);
      text.split(/(\$[^$]+\$)/).forEach(t=>{const s=document.createElement('span');if(t.length>2&&t[0]==='$'){s.dir='ltr';s.style.unicodeBidi='isolate';const tex=t.slice(1,-1);s.textContent=tex;
          const draw=()=>{try{window.katex.render(tex,s,{throwOnError:false,output:'mathml'});}catch(e){}};if(window.katex)draw();else loadTex().then(draw);}else s.textContent=t;p.appendChild(s);});
      sol.appendChild(d);}
    let T=null;const sweep=()=>{T=null;document.querySelectorAll('.part .fb .sol').forEach(add);};
    new MutationObserver(()=>{if(!T)T=setTimeout(sweep,60);}).observe(document.body,{childList:true,subtree:true});sweep();
  }).catch(()=>{});
  let K=null;
  function loadTex(){if(K)return K;K=new Promise((ok,no)=>{if(window.katex)return ok();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js';s.onload=()=>ok();s.onerror=no;document.head.appendChild(s);});return K;}
})();
/* ===== פודקאסט והקראה =====
   Podcast bar for each chapter (study/pod/cNN.mp4 + cNN.txt + index.json) and a "read this page" button for every tab. */
(() => {
  const BASE = 'study/pod/', store = { get(k, d) { try { const v = localStorage.getItem('pod:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('pod:' + k, JSON.stringify(v)); } catch (e) {} } };
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const btn = (txt, label, fn, cls) => { const b = mk('button', cls || '', txt); b.type = 'button'; if (label) { b.setAttribute('aria-label', label); b.title = label; } b.onclick = fn; return b; };
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const css = mk('style'); css.textContent = `
.podbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;background:var(--s-card,#fff);color:inherit;border-radius:14px;padding:9px 12px;margin:10px 0;box-shadow:0 2px 10px rgba(0,0,0,.07);font-size:15px}
.podbar button,.podbar select,#rdbar button,#rdbar select{font:inherit;font-size:14px;color:inherit;background:var(--s-chip,var(--chip,#EDF1F0));border:0;border-radius:99px;min-height:40px;min-width:40px;padding:0 12px;cursor:pointer}
.podbar .pp,#rdbar .pp{background:var(--ink,#1D2B4F);color:var(--paper,#fff);font-weight:700;padding:0 18px}
.podbar .ti{flex:1 1 180px;min-width:0;line-height:1.35}.podbar .ti b{display:block}.podbar .ti small{color:var(--s-mut,#5B6470);font-size:13px}
.podbar .sk{flex:1 1 100%;display:flex;align-items:center;gap:10px;direction:ltr;font-variant-numeric:tabular-nums;font-size:13px}.podbar .sk input{flex:1;min-width:0;accent-color:var(--vb,#2457C5);height:24px}
.podbar .tx{flex:1 1 100%;max-height:300px;overflow:auto;white-space:pre-line;line-height:1.75;border-top:1px solid var(--s-line,#CCD6D3);padding-top:8px;margin:0}
.podbar [hidden],#rdbar[hidden],.podbar[hidden]{display:none!important}
#rdbar{position:fixed;z-index:95;inset-inline:0;bottom:calc(12px + env(safe-area-inset-bottom,0px));margin:0 auto;width:max-content;max-width:calc(100vw - 20px);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;padding:8px 10px;border-radius:22px;background:var(--card,#fff);color:var(--ink,#1D2B4F);box-shadow:0 10px 34px rgba(0,0,0,.28);font:15px/1.4 system-ui,Arial,sans-serif;direction:rtl}
#rdbar span{padding:0 6px;max-width:min(60vw,420px)}
body:not(.studymode)~#rdbar{bottom:calc(84px + env(safe-area-inset-bottom,0px))}
.rdnow{outline:3px solid var(--vb,#2457C5)!important;outline-offset:4px;border-radius:6px}
@media print{.podbar,#rdbar{display:none}}`;
  document.head.appendChild(css);

  /* ---------- podcast ---------- */
  let API = null, IX = null, bar = null, ep = null, url = '', want = 0, saved = 0, ui = {};
  const au = new Audio(); au.preload = 'auto';
  const chap = () => API ? API.D.chapters[API.cur()] : null;
  const after = e => IX[IX.findIndex(x => x.id === e.id) + 1];
  const has = id => IX && IX.find(x => x.id === id);
  async function load(e) {
    const my = ++want; ep = e; saved = 0; ui.msg = 'טוען…'; paint();
    const r = await fetch(BASE + e.id + '.mp4'); if (!r.ok) throw Error('load');
    const b = await r.blob(); if (my !== want) return false;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(new Blob([b], { type: 'audio/mp4' })); au.src = url; au.load();
    await new Promise((ok, no) => { au.onloadedmetadata = ok; au.onerror = () => no(Error('decode')); });
    const t = store.get('t|' + API.D.key + '|' + e.id, 0); if (t > 5 && t < au.duration - 10) au.currentTime = t;
    au.playbackRate = store.get('rate', 1); ui.msg = ''; paint(); return true;
  }
  async function play(e) {
    stopRead();
    try {
      if (!ep || ep.id !== e.id || !au.src) { if (!await load(e)) return; }
      au.playbackRate = store.get('rate', 1); await au.play(); ui.msg = ''; media();
    } catch (x) { ui.msg = x && x.name === 'NotAllowedError' ? 'מוכן. לחץ שוב על נגן' : 'ההקלטה לא נטענה. נסה שוב'; if (!(x && x.name === 'NotAllowedError')) { au.removeAttribute('src'); } }
    paint();
  }
  function media() { try { navigator.mediaSession.metadata = new MediaMetadata({ title: ep.n + ': ' + ep.t, artist: API.D.course }); [['play', () => au.play()], ['pause', () => au.pause()], ['seekbackward', () => jump(-15)], ['seekforward', () => jump(15)]].forEach(a => navigator.mediaSession.setActionHandler(a[0], a[1])); } catch (e) {} }
  const jump = d => { if (au.src && au.duration) au.currentTime = Math.min(au.duration - .2, Math.max(0, au.currentTime + d)); };
  function keep() { if (ep && au.src && au.duration) { const end = au.currentTime > au.duration - 10; store.set('t|' + API.D.key + '|' + ep.id, end ? 0 : Math.round(au.currentTime)); if (end) store.set('ok|' + API.D.key + '|' + ep.id, 1); } }
  function build() {
    bar = mk('section', 'podbar'); bar.setAttribute('aria-label', 'פודקאסט');
    ui.pp = btn('', '', () => { const c = shown(); if (!c) return; if (ep && ep.id === c.id && au.src && !au.paused) au.pause(); else play(c); }, 'pp');
    ui.ti = mk('div', 'ti'); ui.b = mk('b'); ui.s = mk('small'); ui.ti.append(ui.b, ui.s);
    ui.here = btn('לפרק שפתוח עכשיו', '', () => { const c = has(chap().id); if (c) play(c); });
    ui.nx = btn('לפרק הבא', 'פודקאסט של הפרק הבא', () => { const n = ep && after(ep); if (n) play(n); });
    ui.back = btn('15 −', '15 שניות אחורה', () => jump(-15)); ui.fwd = btn('+ 15', '15 שניות קדימה', () => jump(15));
    ui.rate = mk('select'); ui.rate.setAttribute('aria-label', 'מהירות'); [.8, 1, 1.15, 1.25, 1.5, 1.75, 2].forEach(r => { const o = mk('option', '', '×' + r); o.value = r; ui.rate.append(o); });
    ui.rate.value = store.get('rate', 1); ui.rate.onchange = () => { store.set('rate', +ui.rate.value); au.playbackRate = +ui.rate.value; };
    ui.txb = btn('תמליל', '', async () => { const c = shown(); if (!ui.tx.hidden) { ui.tx.hidden = true; paint(); return; } ui.tx.hidden = false; await text(c); paint(); });
    ui.sk = mk('div', 'sk'); ui.a = mk('span', '', '0:00'); ui.z = mk('span'); ui.r = mk('input'); ui.r.type = 'range'; ui.r.min = 0; ui.r.max = 1000; ui.r.value = 0; ui.r.setAttribute('aria-label', 'מיקום בהקלטה');
    ui.r.oninput = () => { if (au.duration) au.currentTime = ui.r.value / 1000 * au.duration; }; ui.sk.append(ui.a, ui.r, ui.z);
    ui.tx = mk('p', 'tx'); ui.tx.hidden = true;
    bar.append(ui.pp, ui.ti, ui.nx, ui.here, ui.back, ui.fwd, ui.rate, ui.txb, ui.sk, ui.tx);
    const g = API.R.querySelector('.sgrid'); g.parentNode.insertBefore(bar, g);
  }
  async function text(c) { if (ui.tx.dataset.id === c.id) return; ui.tx.textContent = 'טוען…'; try { const r = await fetch(BASE + c.id + '.txt'); if (!r.ok) throw 0; const t = await r.text(); if (shown().id !== c.id) return; ui.tx.textContent = t.replace(/\[\[slnc \d+\]\]\n?/g, '…\n'); ui.tx.dataset.id = c.id; } catch (e) { ui.tx.textContent = 'התמליל לא נטען.'; } }
  /* A running episode stays in the bar when the chapter changes; otherwise the bar follows the open chapter. */
  function shown() { const c = chap(); return ep && au.src && (!au.paused || ui.msg || au.ended) ? ep : c && has(c.id); }
  function paint() {
    if (!bar) return; const c = shown(); bar.hidden = !c; if (!c) return;
    const mine = ep && ep.id === c.id, on = mine && au.src && !au.paused, fin = mine && au.ended, t = fin ? 0 : mine && au.duration ? au.currentTime : store.get('t|' + API.D.key + '|' + c.id, 0), d = mine && au.duration || c.d;
    ui.pp.textContent = on ? '❚❚ עצור' : (fin ? '▶ נגן שוב' : t > 5 ? '▶ המשך' : '▶ נגן'); ui.nx.hidden = !(fin && after(c)); ui.b.textContent = 'פודקאסט · ' + c.n + ': ' + c.t;
    ui.s.textContent = mine && ui.msg ? ui.msg : Math.max(1, Math.round(c.d / 60)) + ' דקות' + (store.get('ok|' + API.D.key + '|' + c.id, 0) ? ' · הקשבת ✓' : '');
    const cc = chap(); ui.here.hidden = !(on && cc && cc.id !== c.id && has(cc.id));
    ui.sk.hidden = ui.back.hidden = ui.fwd.hidden = !(mine && au.duration);
    ui.a.textContent = mmss(t); ui.z.textContent = mmss(d); ui.r.value = d ? t / d * 1000 : 0;
    ui.txb.setAttribute('aria-expanded', !ui.tx.hidden); ui.txb.textContent = ui.tx.hidden ? 'תמליל' : 'סגור תמליל';
    if (!ui.tx.hidden && ui.tx.dataset.id !== c.id && ui.tx.dataset.w !== c.id) { ui.tx.dataset.w = c.id; text(c); }
  }
  au.addEventListener('timeupdate', () => { paint(); if (Math.abs(au.currentTime - saved) > 15) { saved = au.currentTime; keep(); } });
  ['play', 'pause', 'ended', 'seeked'].forEach(n => au.addEventListener(n, () => { if (n !== 'play') keep(); paint(); }));
  addEventListener('pagehide', keep);
  /* The bar lives in the study view: leaving it pauses the episode, so sound never plays without a stop button. */
  new MutationObserver(() => { if (!au.paused && !document.body.classList.contains('studymode')) au.pause(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  function attach(a) {
    API = a;
    fetch(BASE + 'index.json').then(r => r.ok ? r.json() : null).then(ix => {
      if (!ix || !ix.length) return; IX = ix; build(); paint();
      let last = a.cur(); new MutationObserver(() => { if (a.cur() !== last) { last = a.cur(); if (au.paused && !ui.msg) ep = null, au.removeAttribute('src'); } paint(); }).observe(a.R.querySelector('#smain'), { childList: true });
      if (location.hash === '#podcast') bar.scrollIntoView({ block: 'center' });
    }).catch(() => {});
  }
  if (window.__nb && window.__nb.init) { const o = window.__nb.init; window.__nb.init = a => { o(a); try { attach(a); } catch (e) {} }; }

  /* ---------- reading the open page ---------- */
  const synth = window.speechSynthesis; let RD = null, rb = null, voice = null;
  const NAMES = { α: 'אלפא', β: 'בטא', γ: 'גמא', Γ: 'גמא', δ: 'דלתא', Δ: 'דלתא', ε: 'אפסילון', ϵ: 'אפסילון', η: 'אטא', θ: 'תטא', λ: 'למבדה', μ: 'מיו', ν: 'ניו', ξ: 'קסי', π: 'פאי', ρ: 'רו', σ: 'סיגמא', Σ: 'סיגמא', τ: 'טאו', φ: 'פי', ϕ: 'פי', Φ: 'פי', χ: 'כי', ψ: 'פסי', Ψ: 'פסי', ω: 'אומגה', Ω: 'אומגה',
    '=': 'שווה', '≠': 'שונה מ', '≈': 'בערך', '≡': 'זהה ל', '≤': 'קטן או שווה ל', '≥': 'גדול או שווה ל', '<': 'קטן מ', '>': 'גדול מ', '+': 'ועוד', '−': 'מינוס', '±': 'פלוס מינוס', '×': 'כפול', '·': 'כפול', '⋅': 'כפול', '÷': 'חלקי', '∞': 'אינסוף', '∫': 'אינטגרל', '∮': 'אינטגרל סגור', '∑': 'סכום', '∏': 'מכפלה', '√': 'שורש', '∂': 'די', '∇': 'נבלה', '→': 'שואף ל', '⟶': 'נותן', '⇒': 'ולכן', '⟹': 'ולכן', '⇔': 'אם ורק אם', '∈': 'שייך ל', '∪': 'איחוד', '∩': 'חיתוך', '⊂': 'מוכל ב', '∅': 'קבוצה ריקה', '°': 'מעלות', '%': 'אחוז', '²': 'בריבוע', '³': 'בשלישית', '↑': 'עולה', '↓': 'יורד', '∣': 'בהינתן', '∀': 'לכל', '∃': 'קיים' };
  const word = s => s.replace(/[\u2061-\u2064\u200e\u200f\u2066-\u2069]/g, '').replace(/[^\u0590-\u05ff\w\s.,:;?!'"()־-]/g, c => NAMES[c] ? ' ' + NAMES[c] + ' ' : ' ');
  /* Unit names. Single letters count as units only right after a number or another unit. */
  const U1 = { kPa: 'קילו פסקל', MPa: 'מגה פסקל', GPa: 'גיגה פסקל', Pa: 'פסקל', kg: 'קילוגרם', mmHg: 'מילימטר כספית', mm: 'מילימטר', cm: 'סנטימטר', km: 'קילומטר', kJ: 'קילו ג׳אול', kN: 'קילו ניוטון', MN: 'מגה ניוטון', kW: 'קילו ואט', bar: 'בר', atm: 'אטמוספרות', sec: 'שנייה', min: 'דקות', mol: 'מול', kmol: 'קילו מול', Hz: 'הרץ', kHz: 'קילו הרץ', mV: 'מיליוולט', kV: 'קילו וולט', mA: 'מיליאמפר', mL: 'מיליליטר', ml: 'מיליליטר', rad: 'רדיאן', nm: 'ננומטר' };
  const U2 = { m: 'מטר', N: 'ניוטון', J: 'ג׳אול', K: 'קלווין', W: 'ואט', s: 'שניות', V: 'וולט', A: 'אמפר', C: 'קולון', T: 'טסלה', F: 'פאראד', H: 'הנרי', L: 'ליטר', g: 'גרם' };
  const UN = new RegExp('^(' + Object.keys(U1).join('|') + ')$'), HU = [...Object.values(U1), ...Object.values(U2)].join('|');
  const units = t => { t = t.replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1').replace(/°\s*C\b/g, 'מעלות צלזיוס').replace(/\b([A-Za-z]+)\b/g, (x, u) => U1[u] || x);
    for (let i = 0; i < 3; i++) t = t.replace(new RegExp('(\\d|' + HU + '|בריבוע|בשלישית)(\\s*(?:[/·⋅]|חלקי|כפול)?\\s*)([mNJKWsVACTFHLg])(?![A-Za-z\\w])(?=[^=]|$)', 'g'), (x, a, b, u) => /\d/.test(a) && /[/·⋅]|חלקי|כפול/.test(b) ? x : a + (/[/]|חלקי/.test(b) ? ' ל' : ' ') + U2[u]);
    return t.replace(new RegExp('(' + HU + '|בריבוע|בשלישית)\\s*(?:/|חלקי)\\s*(' + HU + ')', 'g'), '$1 ל$2').replace(/(^|[^\u0590-\u05ff])([ובהלכמש]{1,2})-\s*(?=[א-ת])/g, '$1$2'); };
  /* MathML in Hebrew words. Long or tabular formulas are pointed at, not read. */
  function math(n) {
    if (n.nodeType === 3) return n.nodeValue.trim(); if (n.nodeType !== 1) return '';
    const k = [...n.children], g = n.localName, m = i => k[i] ? math(k[i]) : '', all = () => { let o = '', run = ''; const fl = () => { if (run) { o += ' ' + (UN.test(run) ? run : run.split('').join(' ')) + ' '; run = ''; } };
      k.forEach(x => { const t = x.textContent.trim(); if (x.localName === 'mi' && /^[A-Za-z]$/.test(t)) run += t; else if (x.localName === 'msup' && run && UN.test(run + x.children[0].textContent.trim())) { const u = run + x.children[0].textContent.trim(), p = x.children[1].textContent.trim(); run = ''; o += ' ' + u + (p === '2' ? ' בריבוע' : p === '3' ? ' בשלישית' : ' בחזקת ' + math(x.children[1])); } else { fl(); const v = x.previousElementSibling; o += (x.localName === 'msup' && x.children[0].localName === 'mn' && v && v.localName === 'mn' ? '' : ' ') + math(x); } }); fl(); return o.trim(); };
    const one = x => x && !/\s/.test(x.trim());
    if (g === 'annotation' || g === 'annotation-xml' || g === 'mspace') return '';
    if (!k.length) { const t = n.textContent.trim(); if (g === 'mo') { if (/^[|∣]$/.test(t)) { const b = [...n.closest('math').querySelectorAll('mo')].filter(x => /^[|∣]$/.test(x.textContent.trim())); return b.length % 2 ? 'בהינתן' : b.indexOf(n) % 2 ? ',' : 'ערך מוחלט של'; } if (t === '-' || t === '−' || t === '–') return 'מינוס'; if (t === '/') return 'חלקי'; if (/^[()[\]{}|,;.]$/.test(t) || /^[\u2061-\u2064]$/.test(t)) return t === ',' ? ',' : ''; if (t === '′' || t === "'") return 'תג'; } return t === '/' ? 'חלקי' : NAMES[t] || t; }
    if (g === 'mfrac') return m(0) + ' חלקי ' + m(1) + ',';
    if (g === 'msqrt') return 'שורש של ' + all() + ','; if (g === 'mroot') return 'שורש ' + m(1) + ' של ' + m(0) + ',';
    if (g === 'msup' || g === 'mover') { const p = m(1).trim(); if (g === 'mover') return m(0) + (n.children[1].querySelector('.vec') ? ' וקטור' : /^[˙.]$/.test(p) ? ' נקודה' : /^[→⃗]|שואף/.test(p) ? ' וקטור' : /[¯‾ˉ]/.test(p) ? ' ממוצע' : ''); return m(0) + (p === '2' ? ' בריבוע' : p === '3' ? ' בשלישית' : p === 'תג' ? ' תג' : p === 'מעלות' || p === '∘' ? ' מעלות' : ' בחזקת ' + p + (one(p) ? '' : ',')); }
    if (g === 'msub') { const b = k[1].textContent.replace(/\s/g, ''); return m(0) + ' ' + ({ atm: 'אטמוספרי', in: 'פנים', out: 'חוץ' }[b] || (/^[A-Za-z]{2,}$/.test(b) ? b : m(1))) + '\u2060'; }
    if (g === 'msubsup' || g === 'munderover') { const o = k[0].textContent.trim(); return /[∫∮∑∏]/.test(o) ? m(0) + ' מ ' + m(1) + ' עד ' + m(2) + ' של' : m(0) + ' ' + m(1) + '\u2060' + ' בחזקת ' + m(2) + '\u2060'; }
    if (g === 'munder') return m(0) + ' כאשר ' + m(1) + ',';
    if (g === 'mtable') return 'טבלת ערכים שמופיעה על המסך'; return all();
  }
  function say(el) {
    let out = ''; const w = document.createTreeWalker(el, 5, { acceptNode: n => {
      if (n.nodeType === 3) return 1; const g = n.localName;
      if (g === 'math') { let t = math(n).replace(/\s+/g, ' ').replace(/(\d) (\d+) מעלות/g, '$1$2 מעלות').trim(); if (n.querySelector('mtable') || t.split(' ').length > 45) t = 'הנוסחה מופיעה על המסך'; out += ' ' + t + ' '; return 2; }
      if (n.hasAttribute('data-tex')) { out += ' הנוסחה מופיעה על המסך '; return 2; }
      if (/^(button|input|select|textarea|svg|script|style|img|canvas|audio|video)$/.test(g) || n.classList.contains('katex-html') || n.hidden || n.getAttribute('aria-hidden') === 'true' || !n.getClientRects().length) return 2;
      const lead = g === 'b' && n.parentNode.classList.contains('box') && n.parentNode.firstElementChild === n; if (lead) { out += n.textContent + '. '; return 2; } if (/^(p|li|div|td|th|br|h[1-6])$/.test(g)) out += /[.,:;?!]\s*$/.test(out) || !out.trim() ? ' ' : ', '; return 3; } });
    while (w.nextNode()) if (w.currentNode.nodeType === 3) out += w.currentNode.nodeValue;
    out = out.replace(/([⁻])([⁰¹²³⁴-⁹]+)|(?<=\d)()([⁰¹⁴-⁹][⁰¹²³⁴-⁹]*|[²³][⁰¹²³⁴-⁹]+)/g, (x, g, a, h, b) => ' בחזקת ' + (g ? 'מינוס ' : '') + [...(a || b)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
    out = out.replace(/\^\s*[({]?\s*([-−–]?)\s*([0-9]+(?:\.[0-9]+)?|[A-Za-z](?![A-Za-z]))\s*[)}]?/g, (x, g, p) => !g && p === '2' ? ' בריבוע' : !g && p === '3' ? ' בשלישית' : ' בחזקת ' + (g ? 'מינוס ' : '') + p);
    return word(units(out)).replace(/(\d)\s*[-–]\s*(\d)/g, '$1 עד $2').replace(/_/g, ' ').replace(/\s+([.,:;?!])/g, '$1').replace(/([,.])(\s*[,.])+/g, '$1').replace(/\s+/g, ' ').trim();
  }
  const SKIP = 'h1,.ssub,#nbbar,.cinfo,.cabout,.svnote,.nbf,button,nav,header,select,label,script,style,.podbar,#rdbar,#lecbar,.stop,.toc,.tocl,.gbar,.snav,.srcs,.sact,#sview,[role=tablist],[role=toolbar]';
  const vis = e => e.checkVisibility ? e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) : e.getClientRects().length > 0;
  function blocks() {
    const root = [...document.querySelectorAll('dialog[open]')].pop() || document.body, out = [];
    (function go(e) {
      if (e.matches(SKIP) || !vis(e)) return; const g = e.localName;
      const own = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 1) || /^(p|li|tr|h[1-6]|summary|td|th|dt|dd|math)$/.test(g) || e.classList.contains('sf') || e.classList.contains('katex-display');
      if (own) { const t = say(e); if (/[\u0590-\u05ffA-Za-z]{2}/.test(t) && !/©/.test(e.textContent) && !/^(הצגה גרפית אינטראקטיבית|מודל תלת)/.test(t) && !(t.startsWith('נוסח הסעיף:') && (x => x.length > 2 && out.some(o => o[1].endsWith(x)))(t.split(': ').pop().replace(/^[א-ת]\.\s*/, '')))) out.push([e, t]); return; }
      [...e.children].forEach(go);
    })(root); return out;
  }
  const cut = t => { const o = []; (t.match(/[^.?!:;]+[.?!:;]*\s*/g) || [t]).forEach(s => { while (s.length > 200) { let i = s.lastIndexOf(',', 200); if (i < 60) i = s.lastIndexOf(' ', 200); if (i < 60) i = 200; o.push(s.slice(0, i + 1)); s = s.slice(i + 1); } const l = o.length - 1; if (l >= 0 && (o[l] + s).length < 120) o[l] += s; else o.push(s); }); return o.filter(x => x.trim()); };
  const pick = () => { const v = synth ? synth.getVoices().filter(x => /^(he|iw)/i.test(x.lang)) : []; return v.find(x => /natural|enhanced|premium|online/i.test(x.name)) || v.find(x => x.localService) || v[0] || null; };
  const voices = () => new Promise(ok => { const v = pick(); if (v || !synth) return ok(v); let n = 0; const t = setInterval(() => { const x = pick(); if (x || ++n > 12) { clearInterval(t); ok(x); } }, 150); });
  function rbar() {
    if (rb) return; rb = mk('div'); rb.id = 'rdbar'; rb.setAttribute('role', 'toolbar'); rb.setAttribute('aria-label', 'הקראת העמוד');
    rb.pp = btn('❚❚ השהה', '', () => { if (!RD) return; RD.hold = !RD.hold; if (RD.via === 'tts') { (RD.hold ? TTS.pause() : TTS.resume()).catch(() => {}); return rpaint(); } if (RD.hold) { if (RD.via === 'rec') { RD.off = Math.max(0, ra.currentTime - RD.b[RD.i][3][0]); clearInterval(rtimer); ra.pause(); } RD.tok++; if (synth) synth.cancel(); } else speak(); rpaint(); }, 'pp');
    rb.prev = btn('הקודם', 'לקטע הקודם', () => move(-1)); rb.next = btn('הבא', 'לקטע הבא', () => move(1));
    rb.sel = mk('select'); rb.sel.setAttribute('aria-label', 'מהירות'); [.8, 1, 1.2, 1.4, 1.7].forEach(r => { const o = mk('option', '', '×' + r); o.value = r; rb.sel.append(o); }); rb.sel.value = store.get('rrate', 1);
    rb.sel.onchange = () => { store.set('rrate', +rb.sel.value); if (!RD) return; if (RD.via === 'rec') { ra.playbackRate = +rb.sel.value; return; } if (RD.via === 'tts' && TTS.setRate) { TTS.setRate(Math.min(1.5, Math.max(.7, +rb.sel.value))).catch(() => {}); return; } if (!RD.hold) speak(); };
    rb.msg = mk('span'); rb.msg.setAttribute('role', 'status'); rb.x = btn('סיום', 'סיום ההקראה', () => stopRead()); rb.go = btn('הקרא את המרוכז', 'מעבר לתצוגת מרוכז והתחלת הקראה', () => { document.querySelector('[data-nb=view][data-v=brief]').click(); setTimeout(read, 150); }); rb.append(rb.pp, rb.prev, rb.next, rb.sel, rb.msg, rb.go, rb.x);
  }
  function rhost() { /* outside <body>: the course hides body children it does not know */
    const h = [...document.querySelectorAll('dialog[open]')].pop() || document.documentElement; if (rb.parentNode !== h) h.append(rb); rb.hidden = false; }
  function rpaint() { if (!rb) return; rb.go.hidden = true; const on = !!RD; [rb.pp, rb.prev, rb.next, rb.sel].forEach(b => { b.hidden = !on; }); if (on) { rb.pp.textContent = RD.hold ? '▶ המשך' : '❚❚ השהה'; rb.msg.textContent = (RD.i + 1) + ' מתוך ' + RD.b.length; } if (rdBtn) { rdBtn.setAttribute('aria-pressed', on); rdBtn.textContent = on ? '🔊 עצור הקראה' : '🔊 הקרא עמוד'; } }
  function note(t) { rbar(); rhost(); rpaint(); rb.msg.textContent = t; rb.go.hidden = t !== NOREAD || !document.querySelector('[data-nb=view][data-v=brief]'); clearTimeout(note.t); note.t = setTimeout(() => { if (!RD) rb.hidden = true; }, 9000); }
  const mark = e => { document.querySelectorAll('.rdnow').forEach(x => x.classList.remove('rdnow')); if (e) { e.classList.add('rdnow'); const r = e.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 90) e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); } };
  /* Three voices, best first: a recording of the page (study/read/cNN.mp4 + cNN.json with the start of every text),
     Claude's own voice (only inside Claude), the browser's voice. Chrome on a Mac cuts every Hebrew sentence of the last one after half a second, so it is not used there. */
  const ra = new Audio(); ra.preload = 'auto'; let rurl = '', rid = '', rtimer = 0, TTS = null, off = false; const RJ = {};
  try { if (window.claude && window.claude.use) window.claude.use('tts').then(async t => { const l = t && t.languages && await t.languages().catch(() => null); if (!l || !l.some(x => /^(he|iw)/i.test(x))) return; TTS = t; { t.onLine(e => { if (RD && RD.via === 'tts' && e.id && e.id.split('|')[0] === String(RD.tok)) { RD.i = +e.id.split('|')[1]; mark(RD.b[RD.i][0]); rpaint(); } }); } }).catch(() => {}); } catch (e) {}
  const macChrome = /Macintosh/.test(navigator.userAgent) && /Chrome\//.test(navigator.userAgent) && !navigator.maxTouchPoints;
  /* "מרוכז" has one recording per chapter (cNN), "מלא" one per section (cNN-sN) without these blocks: worked examples, extra practice, drawings, links. */
  const NOREC = '.box.ex,.box.exx,details.more,details.viz,.viz3d,.st3d,.lk24';
  async function recFile(id) { if (RJ[id] === undefined) { try { const r = await fetch('study/read/' + id + '.json'); RJ[id] = r.ok ? await r.json() : null; } catch (e) { return null; } } return RJ[id]; }
  async function recorded(b) {
    const c = API && document.body.classList.contains('studymode') && chap(); if (!c) return null;
    const sec = document.querySelector('#smain .sec:not(.off)'), full = document.querySelector('[data-nb=view][data-v=full]'), ids = [c.id];
    if (sec && sec.dataset.k && full && /true/.test(full.getAttribute('aria-pressed') + full.getAttribute('aria-selected'))) ids.push(sec.dataset.k.replace('/', '-'));
    for (const id of ids) {
      const j = await recFile(id); if (!j) continue; const w = id === c.id ? b : b.filter(x => !x[0].closest(NOREC));
      const at = new Map(j.s.map((x, i) => [x[1], [x[0], i + 1 < j.s.length ? j.s[i + 1][0] : j.d]]));
      const m = w.filter(x => at.has(x[1])).map(x => [x[0], x[1], null, at.get(x[1])]); if (m.length && m.length >= w.length * .6) return { b: m, id };
    }
    return null;
  }
  async function loadRec(id) {
    if (rid === id && ra.src) return; const r = await fetch('study/read/' + id + '.mp4'); if (!r.ok) throw Error('load'); const bl = await r.blob();
    if (rurl) URL.revokeObjectURL(rurl); rurl = URL.createObjectURL(new Blob([bl], { type: 'audio/mp4' })); ra.src = rurl; rid = id;
    await new Promise((ok, no) => { ra.onloadedmetadata = ok; ra.onerror = () => { rid = ''; no(Error('decode')); }; ra.load(); });
  }
  function hush() { clearInterval(rtimer); ra.pause(); if (synth) synth.cancel(); if (TTS && RD && RD.via === 'tts') TTS.stop().catch(() => {}); }
  function speakRec() {
    const my = ++RD.tok; clearInterval(rtimer); RD.hold = false; const cur = RD.b[RD.i]; if (!cur) return stopRead(true);
    ra.currentTime = cur[3][0] + (RD.off || 0); RD.off = 0; ra.playbackRate = store.get('rrate', 1); mark(cur[0]); rpaint();
    ra.play().catch(e => { if (RD && RD.tok === my) { RD.hold = true; RD.off = 0; rpaint(); rb.msg.textContent = 'מוכן. לחץ המשך'; } });
    rtimer = setInterval(() => {
      if (!RD || RD.tok !== my) return clearInterval(rtimer); const c = RD.b[RD.i], t = ra.currentTime;
      if (!c[0].isConnected || !vis(c[0])) return stopRead();
      if (ra.paused && !ra.ended) { if (t > c[3][0] + .1) { RD.hold = true; RD.off = t - c[3][0]; clearInterval(rtimer); rpaint(); } return; }
      if (t < c[3][1] - .12 && !ra.ended) return;
      const n = RD.b[++RD.i]; if (!n) return stopRead(true);
      if (ra.ended || Math.abs(n[3][0] - t) > .5) { ra.currentTime = n[3][0]; if (ra.paused) ra.play().catch(() => {}); } mark(n[0]); rpaint();
    }, 60);
  }
  async function speakTts() {
    const my = ++RD.tok; RD.hold = false; mark(RD.b[RD.i][0]); rpaint(); const rate = Math.min(1.5, Math.max(.7, store.get('rrate', 1)));
    try {
      for (let i = RD.i; RD && RD.tok === my && i < RD.b.length; i += 40) await TTS.speak(RD.b.slice(i, i + 40).map((x, n) => ({ text: x[1].slice(0, 1990), id: my + '|' + (i + n) })), { rate, language: 'he' });
      if (RD && RD.tok === my) stopRead(true);
    } catch (e) {
      if (!RD || RD.tok !== my || e && e.reason === 'replaced') return; stopRead(); if (e && e.code === 'stopped') return;
      if (e && (e.code === 'not_granted' || e.code === 'unavailable')) { TTS = null; off = true; } note(e && e.code === 'rate_limited' ? 'הגעת למכסת ההקראה לשעה הזאת. נסה שוב מאוחר יותר.' : NOREAD);
    }
  }
  const NOREAD = 'אין הקראה לתצוגה הזאת. יש הקראה לתצוגת "מרוכז".';
  function stopRead(end) { const had = !!RD; if (had) hush(); if (RD) RD.tok++; RD = null; mark(null); if (rb) { rb.hidden = true; } rpaint(); if (end) note('סוף העמוד.'); }
  function move(d) { if (!RD) return; RD.i = Math.min(RD.b.length - 1, Math.max(0, RD.i + d)); RD.p = 0; RD.off = 0; if (RD.hold && RD.via !== 'tts') { mark(RD.b[RD.i][0]); rpaint(); } else speak(); }
  function speak() {
    if (RD.via === 'rec') return speakRec(); if (RD.via === 'tts') return speakTts();
    const my = ++RD.tok; synth.cancel(); RD.hold = false;
    const next = () => {
      if (!RD || RD.tok !== my) return;
      const cur = RD.b[RD.i]; if (!cur) return stopRead(true);
      if (!cur[0].isConnected || !vis(cur[0])) return stopRead();
      const ps = cur[2] || (cur[2] = cut(cur[1])); if (RD.p >= ps.length) { RD.i++; RD.p = 0; return setTimeout(next, 120); }
      if (RD.p === 0) { mark(cur[0]); rpaint(); }
      const u = RD.u = new SpeechSynthesisUtterance(ps[RD.p]); u.lang = 'he-IL'; u.voice = voice; u.rate = store.get('rrate', 1);
      const fail = () => { stopRead(); note('הדפדפן הזה לא משמיע הקראה. נסה בכרום או בספארי.'); };
      u.onstart = () => { if (RD) RD.ok = 1; };
      /* some embedded browsers take the text and "finish" at once without a sound */
      u.onend = () => { if (!RD || RD.tok !== my) return; if (!RD.ok) return fail(); RD.p++; next(); };
      u.onerror = e => { if (!RD || RD.tok !== my || e.error === 'canceled' || e.error === 'interrupted') return; stopRead(); note('הדפדפן לא הצליח להקריא כאן.'); };
      synth.speak(u);
      if (!RD.ok) setTimeout(() => { if (RD && RD.tok === my && !RD.ok && !RD.hold) fail(); }, 6000);
    };
    setTimeout(next, 60);
  }
  async function read() {
    if (RD) return stopRead(); au.pause(); let b = blocks(); if (!b.length) return note('אין כאן טקסט להקראה.');
    let via = 'rec', rec = await recorded(b);
    if (rec) { b = rec.b; if (rid !== rec.id) { note('טוען הקלטה…'); try { await loadRec(rec.id); } catch (e) { rec = null; b = blocks(); } } }
    if (!rec) {
      if (TTS) via = 'tts';
      else { if (off || macChrome || !synth || !window.SpeechSynthesisUtterance) return note(API && document.body.classList.contains('studymode') ? NOREAD : 'אין כאן הקראה לעמוד הזה.'); via = 'web'; voice = await voices(); if (!voice) return note('אין במכשיר הזה קול בעברית. אפשר להוסיף אותו בהגדרות המערכת.'); }
    }
    let i = b.findIndex(x => x[0].getBoundingClientRect().bottom > 130); if (i < 0) i = 0;
    RD = { b, i, p: 0, tok: RT += 1000, hold: false, via }; rbar(); clearTimeout(note.t); rhost(); rpaint(); speak();
  }
  let RT = 0;
  let rdBtn = null;
  (function wait(n) {
    const lb = document.getElementById('lecbar'); if (!lb) return n < 80 && setTimeout(() => wait(n + 1), 150);
    rdBtn = btn('🔊 הקרא עמוד', 'הקראה בקול מהמקום שבו אתה נמצא בעמוד', e => { e.stopPropagation(); read(); }); rdBtn.id = 'rdBtn'; rdBtn.setAttribute('aria-pressed', 'false');
    /* bottom corner, outside <body> so that no view hides it */
    const st = mk('style'); st.textContent = '#rdBtn{position:fixed;z-index:90;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));min-height:44px;padding:0 16px;border:0;border-radius:99px;background:var(--ink,#1D2B4F);color:var(--paper,#fff);font:700 15px/1 system-ui,Arial,sans-serif;direction:rtl;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer}#rdBtn[aria-pressed=true]{display:none}@media(max-width:700px){#rdBtn{bottom:calc(72px + env(safe-area-inset-bottom,0px))}body.studymode~#rdBtn{bottom:calc(14px + env(safe-area-inset-bottom,0px))}}@media print{#rdBtn{display:none}}'; document.head.append(st); document.documentElement.append(rdBtn);
    lb.addEventListener('click', e => { if (RD && e.target.closest('[data-m]')) stopRead(); }, true);
  })(0);
  addEventListener('pagehide', () => { ra.pause(); if (synth) synth.cancel(); });
  window.__read = { blocks, read, stop: stopRead, api: () => API, now: () => RD && { via: RD.via, i: RD.i, n: RD.b.length, hold: RD.hold, t: ra.currentTime, paused: ra.paused, el: ra } };
})();
