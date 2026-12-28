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
  let h='<div class="nbv"><div class="nbh"><div class="ct">'+esc(c.n)+': '+inl(c.t)+'</div></div>'+(c.intro?'<p class="cintro">'+inl(c.intro)+'</p>':'');
  h+='<div class="nbf" role="group" aria-label="מה להציג">'+[['all','הכול'],['fx','רק נוסחאות'],['warn','רק טעויות ומבחן']].map(x=>'<button type="button" class="sbtn'+(flt===x[0]?' on':' pl')+'" aria-pressed="'+(flt===x[0])+'" data-nb="flt" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'<button type="button" class="sbtn pl" data-game="quiz">🎯 חידון על הפרק</button></div>';
  let n=0;
  c.sections.forEach((s,si)=>{const d=dz(ci,si),q=lede(s);let b='';
    if(flt==='all'){if(q)b+='<p class="q">'+inl(q)+'</p>';if(d.pts.length)b+='<ul>'+d.pts.map(x=>'<li>'+inl(x)+'</li>').join('')+'</ul>';}
    if(flt!=='warn')b+=(flt==='all'?d.fx.slice(0,3):d.fx).map((x,i,a)=>'<div class="fx">'+(x.h&&(!i||a[i-1].h!==x.h)?'<small>'+inl(x.h)+'</small>':'')+A.block(x.m?{m:x.m}:{f:x.f})+'</div>').join('');
    if(flt!=='fx'){b+=(flt==='all'?d.warn.slice(0,1):d.warn).map(x=>'<div class="ln w">'+(/^[*\s]*[^:.]{0,30}(טעות|טעויות|בלבול)[^:.]{0,30}:/.test(x)?'':'<b>שימו לב:</b>')+inl(x)+'</div>').join('')+d.exam.map(x=>'<div class="ln e"><b>למבחן:</b>'+inl(x)+'</div>').join('');}
    if(!b)return;n++;
    h+='<section class="bs"><div class="bh"><h2>'+(si+1)+'. '+inl(s.t)+'</h2><button type="button" class="sbtn pl" data-nb="go" data-v="'+ci+'|'+si+'">לחומר המלא</button></div>'+b+'</section>';});
  if(!n)h+='<p class="none">'+(flt==='fx'?'אין בפרק הזה נוסחאות.':'אין בפרק הזה הערות כאלה.')+'</p>';
  return h+nav(ci)+'</div>';}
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
const KIND={slides:['📽','מצגת'],notebook:['✍️','מחברת המרצה'],summary:['📄','סיכום'],hand:['📝','סיכום בכתב יד'],book:['📘','חוברת'],sheet:['🧾','דף נוסחאות'],video:['🎥','צילום לוח מההרצאה']};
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
  if(b.def)return '<div class="box def"><b>הגדרה</b>'+inl(b.def)+'</div>';
  if(b.tip)return '<div class="box tip"><b>איך לחשוב על זה</b>'+inl(b.tip)+'</div>';
  if(b.warn)return '<div class="box warn"><b>טעות נפוצה</b>'+inl(b.warn)+'</div>';
  if(b.exam)return '<div class="box warn"><b>למבחן</b>'+inl(b.exam)+'</div>';
  if(b.ex){const e=b.ex;return '<div class="box ex"><b>דוגמה פתורה</b><div>'+inl(e.q)+'</div>'+(e.steps&&e.steps.length?'<ol>'+e.steps.map(x=>'<li>'+(typeof x==='string'?inl(x):block(x))+'</li>').join('')+'</ol>':'')+(e.a?'<div class="ans">תשובה: '+inl(e.a)+'</div>':'')+'</div>';}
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
function chapStat(c){const p=prog();let d=0;c.sections.forEach(s=>{if(p[secKey(c,s)]==='done')d++;});return [d,c.sections.length];}

function chips(){
  R.querySelector('#schips').innerHTML=D.chapters.map((c,i)=>{const a=chapStat(c);return '<button class="schip'+(i===cur?' on':'')+(a[0]===a[1]&&a[1]?' full':'')+'" data-ch="'+i+'">'+esc(c.n)+(c.short?': '+esc(c.short):'')+'<span class="pc">'+a[0]+'/'+a[1]+'</span></button>';}).join('');
  const on=R.querySelector('.schip.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({block:'nearest',inline:'center'});}catch(e){}
}
function render(keepScroll){
  if(!G&&window.__nb&&window.__nb.on()){V=null;R.classList.remove('withsrc');G={type:'nb'};}
  if(G){renderGame();return;}
  chips();const c=D.chapters[cur],p=prog(),a=chapStat(c);
  let h='';
  if(D.info&&D.info.sections){const I=D.info;h+='<details class="cinfo"'+(st.get('infoOpen',cur===0)?' open':'')+'><summary>📋 הרכב ציון ותנאי הקורס</summary>'+I.sections.map(sc=>{const rows=sc[1].filter(r=>Array.isArray(r)),lines=sc[1].filter(r=>!Array.isArray(r));
    return '<h3>'+esc(sc[0])+'</h3>'+(rows.length?'<div class="tbw"><table class="tb">'+rows.map((r,i)=>'<tr>'+r.map(c=>(i?'<td>':'<th>')+esc(c)+(i?'</td>':'</th>')).join('')+'</tr>').join('')+'</table></div>':'')+(lines.length?'<ul>'+lines.map(l=>'<li>'+esc(l)+'</li>').join('')+'</ul>':'');}).join('')
    +'<div class="box '+(/^אין/.test(I.joint||'')?'tip':'warn')+'"><b>הגשות משותפות</b>'+esc(I.joint||'')+'</div><p class="svnote">נבדק: '+esc(I.checked||'')+'</p></details>';}
  h+='<div class="ct">'+esc(c.n)+': '+inl(c.t)+'</div>'+(c.intro?'<p class="cintro">'+inl(c.intro)+'</p>':'');
  h+='<div class="pbar"><i style="width:'+(a[1]?Math.round(100*a[0]/a[1]):0)+'%"></i></div>';
  h+='<div class="gbar"><button class="sbtn" data-game="quiz">🎯 חידון על הפרק</button>'+(defPairs(cur).length>=4?'<button class="sbtn" data-game="match">🧩 משחק התאמות</button>':'')+'<button class="sbtn pl" data-game="quizall">🎲 חידון מכל הקורס</button><button class="sbtn pl" data-proj="1">📽 מקרן / שכפול מסך<span class="pdot" id="spdot"></span></button></div>';
  h+='<div class="toc">'+c.sections.map((s,i)=>{const v=p[secKey(c,s)];return '<button data-go="'+i+'" class="'+(v||'')+'">'+(i+1)+'. '+inl(s.t)+'</button>';}).join('')+'</div>';
  c.sections.forEach((s,i)=>{const k=secKey(c,s),v=p[k];
    h+='<section class="sec '+(v||'')+(V&&V.sec===k?' cur':'')+'" id="sec-'+i+'" data-k="'+esc(k)+'"><h2>'+(i+1)+'. '+inl(s.t)+'</h2>';
    h+=(s.body||[]).map(block).join('');
    if(s.src&&s.src.length){h+='<div class="srcs"><span class="lbl">איך זה נראה במקור:</span>'+s.src.map((r,j)=>'<button class="sbtn'+(V&&V.sec===k&&V.i===j?' on':'')+'" data-src="'+i+'|'+j+'">'+esc(srcLabel(r))+'</button>').join('')+'</div>';}
    if(s.check&&s.check.length){h+='<div class="chk"><h3>בדוק את עצמך</h3>'+s.check.map(q=>'<details><summary>'+inl(q.q)+'</summary><div>'+(Array.isArray(q.a)?q.a.map(block).join(''):'<p>'+inl(q.a)+'</p>')+'</div></details>').join('')+'</div>';}
    h+='<div class="sact"><button class="sbtn pl" data-done="'+i+'">'+(v==='done'?'✓ הבנתי':'סמן: הבנתי')+'</button><button class="sbtn pl" data-flag="'+i+'">'+(v==='flag'?'⚑ לחזור לזה':'סמן: לחזור לזה')+'</button>'+(sampleFn?'<button class="sbtn pl" data-ai="'+i+'">הסבר לי בדרך אחרת</button>':'')+'</div>';
    const ai=st.get('ai|'+k,'');h+='<div class="ai" data-aio="'+i+'"'+(ai?'':' hidden')+'>'+esc(ai)+'</div>';
    h+='</section>';});
  h+='<div class="snav"><button class="sbtn pl" data-chd="-1"'+(cur<=0?' disabled':'')+'>▶ הפרק הקודם</button><button class="sbtn pl" data-chd="1"'+(cur>=D.chapters.length-1?' disabled':'')+'>הפרק הבא ◀</button></div>';
  const y=window.scrollY;R.querySelector('#smain').innerHTML=h;if(keepScroll)window.scrollTo(0,y);
  R.querySelectorAll('[data-inl]').forEach(el=>{const a=el.dataset.inl.split('|');pageURL(a[0],+a[1]).then(u=>{el.querySelector('img').src=u;}).catch(()=>{el.remove();});});
  if(!window.katex&&R.querySelector('[data-tex]'))loadKatex().then(()=>render(true)).catch(()=>{});
}

/* ---------- source viewer ---------- */
function openSrc(si,j){const c=D.chapters[cur],s=c.sections[si],r=s.src[j];V={sec:secKey(c,s),si,i:j,page:range(r)[0]};
  st.set('pref',(D.sources[r.s]||{}).kind||'');R.classList.add('withsrc');render(true);drawV();}
function closeSrc(){V=null;R.classList.remove('withsrc');render(true);pjPush();}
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
function renderGame(){chips();if(G.type==='nb'){if(window.__nb.on()){window.__nb.draw();return;}G=null;render();return;}const m=R.querySelector('#smain');let h='<div class="gwrap">';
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
  if(d.game){if(d.game==='exit'){G=null;render();window.scrollTo(0,0);}else if(d.game==='match')startMatch();else startQuiz(d.game==='quizall'?'all':cur);return true;}
  if(!G)return false;
  if(d.gosec){const a=d.gosec.split('|');G=null;cur=+a[0];st.set('cur',cur);render();const el=R.querySelector('#sec-'+a[1]);if(el)el.scrollIntoView({block:'start'});return true;}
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
  R=document.createElement('div');R.id='studyroot';
  R.innerHTML='<div class="swrap"><h1></h1><p class="ssub">כל החומר של הקורס, לפי הסדר. לכל סעיף אפשר לפתוח את המקור (מצגת, מחברת או סיכום) ולראות איך זה נראה שם.</p><div class="stop"><div class="schips" id="schips"></div></div><div class="sgrid"><div class="smain" id="smain"></div><div class="sgut" id="sgut" role="separator" aria-orientation="vertical" aria-label="גרור כדי לשנות את רוחב המקור" tabindex="0"></div><aside class="sview" id="sview" aria-label="המקור"></aside></div></div>';
  R.querySelector('h1').textContent=D.course+' – למידת חומר';
  const bar=document.getElementById('lecbar');
  document.body.insertBefore(R,bar?bar.nextSibling:document.body.firstChild);
  if(bar){const b=document.createElement('button');b.dataset.m='study';b.textContent='📖 למידת חומר';const lb=bar.querySelector('[data-m="lec"]');if(lb&&lb.nextSibling)bar.insertBefore(b,lb.nextSibling);else bar.appendChild(b);
    bar.addEventListener('click',e=>{const t=e.target.closest('[data-m]');if(!t)return;setStudy(t.dataset.m==='study');},true);}
  cur=Math.min(D.chapters.length-1,Math.max(0,st.get('cur',0)));
  window.__nb.init({D,R,esc,inl,block,st,rate,prog,loadKatex,cur:()=>cur,inNb:()=>!!(G&&G.type==='nb'),redraw:()=>{G=null;render();},open:(ci,si)=>{G=null;{cur=ci;st.set('cur',cur);render();const el=R.querySelector('#sec-'+si);if(el)el.scrollIntoView({block:'start'});};}});
  R.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('cinfo'))st.set('infoOpen',e.target.open);},true);
  R.addEventListener('click',e=>{const t=e.target.closest('button,[data-inl] img,.svimg img');if(!t)return;const d=t.dataset||{};
    if(t.tagName==='IMG'){zoom(t.src);return;}
    if(d.proj){if(pjPop&&!pjPop.hidden)pjClosePop();else pjOpenPop();return;}
    if(gameClick(d))return;
    if(d.ch!=null){G=null;cur=+d.ch;st.set('cur',cur);V=null;R.classList.remove('withsrc');render();window.scrollTo(0,0);pjPush();}
    else if(d.chd){G=null;cur=Math.max(0,Math.min(D.chapters.length-1,cur+(+d.chd)));st.set('cur',cur);V=null;R.classList.remove('withsrc');render();window.scrollTo(0,0);}
    else if(d.go!=null){const el=R.querySelector('#sec-'+d.go);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}
    else if(d.src){const a=d.src.split('|');openSrc(+a[0],+a[1]);}
    else if(d.tab!=null){const c=D.chapters[cur],s=c.sections[V.si];V.i=+d.tab;V.page=range(s.src[V.i])[0];st.set('pref',(D.sources[s.src[V.i].s]||{}).kind||'');render(true);drawV();}
    else if(d.pg){V.page+=(+d.pg);drawV();}
    else if(d.vx){closeSrc();}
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
