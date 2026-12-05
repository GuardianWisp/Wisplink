(function(){
'use strict';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SHEETS=new Map($$('template[data-path]').map(t=>[t.dataset.path,t]));
/* a case or an asset: one step deeper than its list page */
const isItem=p=>/^\/(work|assets)\//.test(p);
const pathOf=h=>String(h).split(/[?#]/)[0].replace(/(.)\/$/,'$1');
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pressGroup=(g,btn)=>$$('button',g).forEach(b=>b.setAttribute('aria-pressed',b===btn));

/* native scrolling: smoother on Safari trackpads and 120 Hz screens than a JS scroller */
const lock=on=>document.documentElement.classList.toggle('lock',on);

/* menu */
const root=document.documentElement, menu=$('#menu'), mbtn=$('#mbtn');
$$('.m-nav .mi').forEach((a,i)=>{ a.style.animationDelay=(.12+i*.05).toFixed(2)+'s'; const t=$('.mi-t',a), word=t.textContent; a.setAttribute('aria-label',word);
  t.innerHTML=[...word.replace(/ /g,'\u00a0')].map((c,j)=>'<span class="lt" aria-hidden="true"><span data-c="'+esc(c)+'" style="transition-delay:'+(j*.018).toFixed(3)+'s">'+esc(c)+'</span></span>').join(''); });
function setMenu(open){ root.classList.toggle('m-open',open); mbtn.setAttribute('aria-expanded',open); mbtn.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
  if(open){ menu.removeAttribute('inert'); lock(true); setTimeout(()=>{ const c=$('.mi.cur')||$('.mi'); c&&c.focus({preventScroll:true}); },60); }
  else { menu.setAttribute('inert',''); lock(false); } }
mbtn.addEventListener('click',()=>setMenu(!root.classList.contains('m-open')));
$('#scrim').addEventListener('click',()=>setMenu(false));
addEventListener('keydown',e=>{ if(e.key!=='Escape') return; if(root.classList.contains('m-open')){ setMenu(false); mbtn.focus(); } else if(caseEl.classList.contains('open')) toList(true); });
document.addEventListener('click',e=>{ const a=e.target.closest('a[href^="#"],a[href^="/"]'); if(!a||a.target||a.hasAttribute('download')||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return; const h=a.getAttribute('href');
  if(h.startsWith('/')){ const p=pathOf(h); if(p!=='/'&&!SHEETS.has(p)) return;   /* a real page (links, CV): let the browser go there */
    e.preventDefault(); if(a.closest('.wrow,.wk,.as-item')) caseFrom=a; if(root.classList.contains('m-open')) setMenu(false);
    if(p==='/'){ if(caseEl.classList.contains('open')) toList(); else scrollTo({top:0,behavior:reduce?'auto':'smooth'}); return; }
    /* a case opened from the works page is a new step, so «back» returns to the works page; other sheet-to-sheet moves replace */
    const open=caseEl.classList.contains('open')&&!(sheetPage&&isItem(p));
    /* same page, no reload: the sheet slides over the site while the address changes */
    if(open) history.replaceState(history.state,'',h); else history.pushState({wlSheet:1},'',h);
    route(); return; }
  let t=null; try{ t=$(h); }catch(_){} if(!t) return; e.preventDefault(); if(root.classList.contains('m-open')) setMenu(false);
  const wasCase=caseEl.classList.contains('open'); if(wasCase) toList();
  setTimeout(()=>t.scrollIntoView({behavior:reduce?'auto':'smooth'}),wasCase?80:0); });

/* run a demo only while it is on screen */
function whenVisible(el,on,off){ new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?on():off&&off()),{threshold:.35}).observe(el); }

/* hero */
const h1=$('#h1'); /* split into words for the reveal; words from the inner <span> are the quieter second line */
h1.innerHTML=[...h1.childNodes].flatMap(n=>n.textContent.trim().split(/\s+/).filter(Boolean).map(w=>[w,n.nodeType===1])).map(([w,m],i)=>'<span class="w'+(m?' m':'')+'"><span style="transition-delay:'+(i*.035).toFixed(3)+'s">'+esc(w)+'</span></span>').join(' ');
const reveal=()=>setTimeout(()=>$('#heroSay').classList.add('on'),30);
const fontsReady=Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),sleep(2500)]);
const markT=$('#markT');
const cssFit=!!(window.CSS&&CSS.supports('container-type','inline-size'));
function fitMark(){ if(cssFit) return; markT.style.fontSize=''; const w=markT.parentElement.clientWidth, t=markT.scrollWidth; if(t) markT.style.fontSize=(parseFloat(getComputedStyle(markT).fontSize)*w/t*.995).toFixed(2)+'px'; }
fitMark(); addEventListener('resize',fitMark); fontsReady.then(fitMark);
/* fonts.ready can resolve before Golos has even started loading; fit again once it is really in */
if(document.fonts){ document.fonts.load('400 1em "Golos Text"').then(fitMark,()=>{}); document.fonts.addEventListener('loadingdone',fitMark); }

/* preloader: once per visit; the counter follows the font load, never shorter than ~1.6s */
(function(){
  const pre=$('#pre'); let seen=false;
  try{ seen=sessionStorage.getItem('wisplink-pre')==='1'; sessionStorage.setItem('wisplink-pre','1'); }catch(e){}
  const deep=pathOf(location.pathname)!=='/';
  if(seen||reduce||deep){ pre.classList.add('gone'); fontsReady.then(reveal); return; }
  lock(true); scrollTo(0,0);
  // scrambled type: the real text holds the size, a random overlay settles into it
  const GLY='АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789/–';
  $$('#pre [data-s]').forEach((el,k)=>{ const lines=el.innerHTML.split(/<br\s*\/?>/i).map(x=>x.replace(/&amp;/g,'&'));
    el.innerHTML='<span class="sz">'+el.innerHTML+'</span><span class="sc"></span>'; const sc=el.lastChild, t0=performance.now()+120+k*70, D=700;
    const tick=now=>{ const p=Math.max(0,Math.min(1,(now-t0)/D));
      sc.innerHTML=lines.map(l=>[...l].map((c,i)=>c===' '||i<p*l.length?c:GLY[(Math.random()*GLY.length)|0]).join('')).map(esc).join('<br>');
      if(p<1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick); });
  setTimeout(()=>pre.classList.add('in'),60);
  const dots=$$('#preDots i'), n=$('#preN'), t0=performance.now(), city=pre.classList.contains('has-map'), MIN=city?2200:1600; let loaded=false, shown=0, fin=false; fontsReady.then(()=>loaded=true);
  const iv=setInterval(()=>{ const el=performance.now()-t0, cap=loaded?100:90, target=Math.min(cap,el/MIN*100);
    shown+=(target-shown)*.18; const v=Math.min(99,Math.floor(shown)); n.textContent=String(v).padStart(3,'0');
    dots.forEach((d,i)=>d.classList.toggle('on',v>=(i+1)*13));
    if((loaded&&el>MIN&&shown>99.3)||el>4500) done(); },30);
  function done(){ if(fin) return; fin=true; clearInterval(iv); n.textContent='100'; dots.forEach(d=>d.classList.add('on'));
    const hold=city?600:0;   /* the finished map stays on screen for a moment */
    setTimeout(()=>pre.classList.add('p-cl'),250+hold);
    setTimeout(()=>pre.classList.add('p-lg'),1900+hold);
    setTimeout(()=>{ pre.classList.add('out'); lock(caseEl.classList.contains('open')); setTimeout(reveal,200); },3000+hold);
    setTimeout(()=>pre.classList.add('gone'),3800+hold);
  }
})();

/* 01 site: device switch + incoming lead */
const device=$('#device');
const mode=()=>device.classList.contains('ph')?'mb':'pc';
const loadShots=set=>$$('#device img.'+set+'[data-src]').forEach(i=>{ i.src=i.dataset.src; i.removeAttribute('data-src'); });
/* the page scrolls down in steps, pausing on each section, then glides back to the top */
let scrollA=null, siteOn=false;
function siteScroll(){ scrollA&&scrollA.cancel(); scrollA=null; if(reduce) return;
  const site=$('#device .site'), end=$('#device .view').clientHeight-site.offsetHeight; if(end>=0) return;
  const n=mode()==='mb'?8:6, move=1100, hold=1300, back=1800, total=n*hold+(n-1)*move+back, kf=[]; let t=0;
  for(let i=0;i<n;i++){ const y='translateY('+(end*i/(n-1)).toFixed(1)+'px)'; if(i) t+=move;
    kf.push({transform:y,offset:t/total}); t+=hold; kf.push({transform:y,offset:t/total,easing:'cubic-bezier(.65,0,.35,1)'}); }
  kf.push({transform:'translateY(0)',offset:1});
  scrollA=site.animate(kf,{duration:total,iterations:Infinity}); if(!siteOn) scrollA.pause(); }
$('.seg').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; pressGroup(b.parentElement,b); device.classList.toggle('ph',b.dataset.v==='ph'); loadShots(mode()); siteScroll(); });
device.addEventListener('transitionend',e=>{ if(e.target===device&&e.propertyName==='height') siteScroll(); });   /* the frame changes size when switching; measure again once it has */
addEventListener('resize',()=>siteOn&&siteScroll());
let siteT=null; const siteToast=$('#siteToast');
whenVisible($('#siteStage'),()=>{ siteOn=true; loadShots(mode()); scrollA?scrollA.play():siteScroll(); if(siteT) return; const cycle=()=>{ siteToast.classList.add('on'); setTimeout(()=>siteToast.classList.remove('on'),3200); }; setTimeout(cycle,2600); siteT=setInterval(cycle,9000); },()=>{ siteOn=false; scrollA&&scrollA.pause(); clearInterval(siteT); siteT=null; siteToast.classList.remove('on'); });

/* 02 before / after: same object, phone snapshot vs. ad shot */
const cmp=$('#cmp');
/* a real photo pair where there is one (same framing, so the wipe lines up), the drawing otherwise */
/* the 3D tab: one object turning on its own, so no before/after, no divider; the text beside it switches too */
const vis3d=on=>{ cmp.classList.toggle('solo',on); $$('#d-visual .vi').forEach(v=>{ const off=(v.dataset.v==='3d')!==on; v.classList.toggle('off',off); v.inert=off; }); };
const PH={cake:{b:'/images/visual/dessert-before',a:'/images/visual/dessert-after',w:1358,t:'Десерт для меню',s:'Кадр для сайта и доставки',ab:'Исходное фото десерта: тусклый свет, мягкий фокус',aa:'Тот же десерт после обработки: свет, резкость, цвет'},
  bottle:{b:'/images/visual/perfume-before',a:'/images/visual/perfume-after',w:983,t:'Флакон для каталога',s:'Кадр для маркетплейса',light:1,ab:'Исходное фото флакона: тёплый свет, мягкий фокус',aa:'Тот же флакон после обработки: каменный подиум, дневной свет'}};
const objHtml=$('#objTpl').innerHTML;
function setArt(k){
  if(k==='3d'){ vis3d(true); cmp.classList.remove('photo','light'); $('#cmpB').innerHTML=''; $('#cmpA').innerHTML=objHtml;
    const v=$('#cmpA video'); v.muted=true; v.preload='auto'; if(cmpSeen&&!reduce) v.play().catch(()=>{}); return; }
  vis3d(false); $('#cmpA video')&&$('#cmpA video').pause();
  const p=PH[k]; cmp.classList.add('photo'); cmp.classList.toggle('light',!!p.light);
  const tag='<div class="adtag"><b>'+esc(p.t)+'</b><span>'+esc(p.s)+'</span></div>';
  /* WebP in two widths; lazy, so the pair loads only as the block nears the screen, not with the first screen */
  const img=(f,alt)=>'<img src="'+f+'-800.webp" srcset="'+f+'-800.webp 800w, '+f+'.webp '+p.w+'w" sizes="(max-width:860px) 100vw, 50vw" alt="'+esc(alt)+'" loading="lazy" decoding="async">';
  $('#cmpB').innerHTML=img(p.b,p.ab); $('#cmpA').innerHTML=img(p.a,p.aa)+tag; }
let cmpSeen=false;
setArt('3d');
whenVisible(cmp,()=>{ cmpSeen=true; const v=$('#cmpA video'); if(v&&!reduce) v.play().catch(()=>{}); },()=>{ cmpSeen=false; const v=$('#cmpA video'); v&&v.pause(); });
$('#cmpTabs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; pressGroup(b.parentElement,b); setArt(b.dataset.k); });
let cmpUsed=false;
const cmpR=$('#cmpR'); cmpR.addEventListener('input',()=>{ pT=pC=+cmpR.value; cmp.style.setProperty('--p',cmpR.value+'%'); cmpUsed=true; });
/* the divider follows the mouse anywhere over the photo; on a phone, touch or drag anywhere on it.
   It eases toward the pointer so it glides rather than jumps. The range input stays for the keyboard. */
let pT=50, pC=50, pRaf=0;
const pStep=()=>{ pC+=(pT-pC)*.28; if(Math.abs(pT-pC)<.05) pC=pT; cmp.style.setProperty('--p',pC+'%'); cmpR.value=pC; pRaf=pC!==pT?requestAnimationFrame(pStep):0; };
const aim=e=>{ if(cmp.classList.contains('solo')) return; const r=cmp.getBoundingClientRect(); pT=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)); pC=+cmpR.value; cmpUsed=true; if(!pRaf) pRaf=requestAnimationFrame(pStep); };
cmp.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse'||e.buttons) aim(e); });
cmp.addEventListener('pointerdown',aim);
whenVisible(cmp,async()=>{ if(cmpUsed||reduce||cmp.classList.contains('solo')) return; for(const v of [50,72,28,50]){ if(cmpUsed) return; const from=+cmpR.value, t0=performance.now(); await new Promise(res=>{ const st=now=>{ const k=Math.min(1,(now-t0)/700), e=1-Math.pow(1-k,3), x=from+(v-from)*e; cmpR.value=x; cmp.style.setProperty('--p',x+'%'); k<1&&!cmpUsed?requestAnimationFrame(st):res(); }; requestAnimationFrame(st); }); await sleep(250); } });

/* 03 bot: scripted chat, then a notification for the owner */
const chat=$('#chat'), botToast=$('#botToast');
const SCRIPT=[
  {b:'Привет! Что нужно сделать?',kb:['Key visual','3D-мокап','Интерфейс'],pick:0,f:0},
  {m:'Key visual'},
  {b:'Есть референсы?',kb:['Есть','Нет, нужны'],pick:1,f:1},
  {m:'Нет, нужны'},
  {b:'Соберу референсы и первые эскизы, чтобы согласовать направление.',f:2},
  {m:'Направление подходит'},
  {b:'Тогда перехожу в продакшн.',f:3}
];
let botRun=0;
const flow=i=>$$('.flow span').forEach(s=>s.classList.toggle('on',+s.dataset.f===i));
function add(html,cls){ const d=document.createElement('div'); d.className=cls; d.innerHTML=html; chat.appendChild(d); while(chat.children.length>9) chat.firstElementChild.remove(); return d; }
async function playBot(){
  const id=++botRun; chat.innerHTML=''; botToast.classList.remove('on'); flow(0);
  if(reduce){ SCRIPT.forEach(s=>s.b?add(esc(s.b),'msg bot'):add(esc(s.m),'msg me')); botToast.classList.add('on'); flow(3); return; }
  await sleep(500); let kbEl=null;
  for(const s of SCRIPT){ if(id!==botRun) return;
    if(s.b){ const t=add('<i></i><i></i><i></i>','typing'); await sleep(750); if(id!==botRun) return; t.remove(); add(esc(s.b),'msg bot'); if(s.f!=null) flow(s.f);
      if(s.kb){ kbEl=add(s.kb.map(k=>'<span>'+esc(k)+'</span>').join(''),'kb'); await sleep(900); if(id!==botRun) return; kbEl.children[s.pick].classList.add('pick'); await sleep(450); }
      else await sleep(500);
    } else { if(kbEl){ kbEl.remove(); kbEl=null; } add(esc(s.m),'msg me'); await sleep(600); }
  }
  if(id!==botRun) return; await sleep(500); botToast.classList.add('on');
}
let botSeen=false;
whenVisible($('#botStage'),()=>{ if(!botSeen){ botSeen=true; playBot(); } });
$('#botReplay').addEventListener('click',playBot);

/* works + filter */
$('#filters').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; pressGroup(b.parentElement,b); const t=b.dataset.t; $$('#wlist .wrow').forEach(r=>r.hidden=!(t==='all'||r.dataset.t.split(' ').includes(t))); });
const pv=$('#pv'); let pvOn=false, px=0, py=0, tx=0, ty=0;
if(fine){
  /* hover card: the real site's first screen for live cases, the same mock as inside the case for demos */
  let pvI=-1; const pvCards=[];
  const rows=$$('#wlist .wrow');
  const pvCard=i=>{ if(pvCards[i]) return pvCards[i]; const d=document.createElement('div'); d.className='pv-c';
    d.innerHTML=$('template[data-pv="'+i+'"]').innerHTML;
    d.querySelectorAll('img').forEach(m=>{ m.loading='eager'; if(m.decode) m.decode().catch(()=>{}); });
    return pvCards[i]=d; };
  /* decode every card's pictures while the list is still a screen away, so the first hover does not wait on them */
  const pvWarm=new IntersectionObserver(es=>{ if(!es.some(e=>e.isIntersecting)) return; pvWarm.disconnect();
    (window.requestIdleCallback||setTimeout)(()=>rows.forEach((_,i)=>pvCard(i))); },{rootMargin:'800px 0px'});
  pvWarm.observe($('#wlist'));
  $('#wlist').addEventListener('pointerover',e=>{ const r=e.target.closest('.wrow'); if(!r) return; const i=+r.dataset.i;
    if(i!==pvI){ pvI=i; pv.style.background=r.dataset.bg; pv.replaceChildren(pvCard(i));
      pv.style.setProperty('--k',((pv.offsetWidth-28)/560).toFixed(3)); }
    pv.classList.add('on'); pvOn=true; wake(); });
  $('#wlist').addEventListener('pointerleave',()=>{ pv.classList.remove('on'); pvOn=false; });
  addEventListener('pointermove',e=>{ tx=e.clientX; ty=e.clientY; if(!pvOn){ px=tx; py=ty; } },{passive:true});
}

/* looping work on the page itself: runs only while on screen */
$$('video[data-view]').forEach(v=>whenVisible(v,()=>{ if(!reduce) v.play().catch(()=>{}); },()=>v.pause()));

/* ---------- case pages ---------- */
/* case videos play (and start loading) only while on screen */
const caseVids=new IntersectionObserver(es=>es.forEach(e=>{ const v=e.target; if(e.isIntersecting&&$('#case').classList.contains('open')) v.play().catch(()=>{}); else v.pause(); }),{root:$('#case'),threshold:.15});
const caseEl=$('#case'), caseBody=$('#caseBody'), baseTitle=document.documentElement.dataset.title||document.title; /* a case page opened directly keeps the homepage title here */ let caseFrom=null;
const small=matchMedia('(max-width:700px)');
/* sheet videos get their file only now (a lighter one on small screens) and play while on screen */
function wireSheet(){ caseEl.scrollTop=0; caseVids.disconnect();
  $$('video[data-auto]',caseBody).forEach(v=>{ v.muted=true; const src=(small.matches&&v.dataset.small)||v.dataset.auto; if(src&&v.getAttribute('src')!==src) v.src=src; });
  if(!reduce) $$('video:not([data-src])',caseBody).forEach(v=>{ v.muted=true; caseVids.observe(v); }); }
let sheetPage=false;
function showSheet(){ pv.classList.remove('on'); pvOn=false;
  if(!caseEl.classList.contains('open')){ caseEl.classList.add('open'); caseEl.removeAttribute('inert'); lock(true); }
  setTimeout(()=>$('#caseBack').focus({preventScroll:true}),60); }
const markMenu=p=>$$('.mi').forEach(m=>m.classList.toggle('cur',m.getAttribute('href')===p));
function openSheet(p){ const t=SHEETS.get(p); if(!t) return false;
  caseBody.innerHTML=t.innerHTML; $('#caseCnt').textContent=t.dataset.cnt; $('#caseBack').textContent=t.dataset.back; sheetPage=!isItem(p);
  wireSheet(); markMenu(p); document.title=t.dataset.title; showSheet(); return true; }
function closeCase(){ if(!caseEl.classList.contains('open')) return; caseEl.classList.remove('open'); sheetPage=false; $$('.mi').forEach(m=>m.classList.remove('cur')); caseBody.querySelectorAll('video').forEach(v=>v.pause()); setTimeout(wake,0); caseEl.setAttribute('inert',''); lock(false); document.title=baseTitle; if(caseFrom){ caseFrom.focus({preventScroll:true}); caseFrom=null; } }
/* back = the browser's back when we opened the sheet ourselves, so the history stays clean */
function toList(back){ if(back&&history.state&&history.state.wlSheet){ history.back(); return; }
  history.replaceState(null,'','/'); closeCase(); }
function route(){ if(!openSheet(pathOf(location.pathname))) closeCase(); }
/* back: from a page to the homepage; from a case to wherever it was opened from, or to the works page */
$('#caseBack').addEventListener('click',()=>{ if(sheetPage||(history.state&&history.state.wlSheet)){ toList(true); return; }
  const up=/^\/assets\//.test(location.pathname)?'/assets':'/work'; history.replaceState(null,'',up); openSheet(up); });
/* works page: filters, and the sequences play while the pointer is on their card */
caseBody.addEventListener('click',e=>{ const b=e.target.closest('.wk-f button'); if(!b) return; pressGroup(b.parentElement,b); const t=b.dataset.t;
  $$('.wk',caseBody).forEach(c=>c.hidden=!(t==='all'||c.dataset.t.split(' ').includes(t))); });
if(fine&&!reduce){ caseBody.addEventListener('pointerover',e=>{ const c=e.target.closest('.wk'); const v=c&&c.querySelector('video[data-src]'); if(!v) return;
    if(!v.src){ v.muted=true; v.src=v.dataset.src; } v.play().then(()=>c.classList.add('play'),()=>{}); });
  caseBody.addEventListener('pointerout',e=>{ const c=e.target.closest('.wk'); if(!c||c.contains(e.relatedTarget)) return; const v=c.querySelector('video[data-src]'); if(v){ v.pause(); c.classList.remove('play'); } }); }
addEventListener('popstate',route);
/* a page opened directly arrives with its sheet already in the HTML: only wire it up */
{ const p=pathOf(location.pathname); if(caseEl.classList.contains('open')){ sheetPage=!isItem(p); lock(true); markMenu(p); wireSheet(); } }

/* chapter titles drift with scroll; widths measured once, visibility from an observer */
const ticks=$$('.tick'); let lastY=scrollY, vel=0;
/* one period = the distance between two copies of the title; the row gets as many copies as the screen needs
   (4 in the markup ran out on 2K+ monitors, leaving a gap on the right) */
const measure=()=>ticks.forEach(t=>{ const row=t.firstElementChild, k=row.children, period=k[2].offsetLeft-k[0].offsetLeft;
  if(!period) return;
  for(let have=k.length/2, need=Math.ceil(t.clientWidth/period)+2; have<need; have++){
    const a=k[0].cloneNode(true), b=k[1].cloneNode(true); a.removeAttribute('id'); row.append(a,b); }
  t._w=period; });
measure(); addEventListener('resize',measure); if(document.fonts) document.fonts.ready.then(measure);
const tickIO=new IntersectionObserver(es=>{ es.forEach(e=>e.target._on=e.isIntersecting); wake(); },{rootMargin:'80px 0px'});
ticks.forEach(t=>tickIO.observe(t));
function tickTick(dt){
  const v=(scrollY-lastY)/Math.max(dt,1e-3); lastY=scrollY; vel+=(v-vel)*(1-Math.exp(-dt*5));
  if(reduce) return;
  ticks.forEach(t=>{ if(!t._on||!t._w) return;
    t._x=(t._x||0)+(30+Math.abs(vel)*.35)*dt*(+t.dataset.speed); t._x=((t._x%t._w)+t._w)%t._w;
    t.firstElementChild.style.transform='translate3d('+(-t._x).toFixed(1)+'px,0,0)'; });
}

/* finale letters */
const letters=node=>{ [...node.childNodes].forEach(n=>{ if(n.nodeType===3){ const frag=document.createDocumentFragment(); n.textContent.split(/( +)/).forEach(w=>{ if(!w) return; if(/^ +$/.test(w)){ frag.appendChild(document.createTextNode(' ')); return; } const wd=document.createElement('span'); wd.className='wd'; [...w].forEach(c=>{ const s=document.createElement('span'); s.className='ch'; const i=document.createElement('span'); i.textContent=c; i.dataset.c=c; s.appendChild(i); wd.appendChild(s); }); frag.appendChild(wd); }); n.replaceWith(frag); } else letters(n); }); }; // letters grouped by word so lines only break between words
letters($('#fin'));
/* request drawer: the one real form moves into the drawer while it is open and back after, so sending, the spam
   trap and the consent stay exactly as they are. The button that opened it ticks what the visitor asked about. */
(()=>{ const dr=$('#drawer'), slot=$('#drSlot'), form=$('#form'); if(!dr||!form) return;
  const home=document.createComment('form'); let opener=null, touched=false;
  form.addEventListener('change',e=>{ if(e.isTrusted) touched=true; });
  const NEED={'d-visual':['o1'],'d-site':['o2'],'d-ai':['o3'],'d-concept':['o4']};
  function open(a){ if(root.classList.contains('m-open')) $('#mbtn').click(); opener=a; const sec=a.closest('.demo'), key=sec?sec.id:'';
    if(!touched){ form.querySelectorAll('.opts input').forEach(i=>{ i.checked=(NEED[key]||[]).includes(i.id); }); }
    form.before(home); slot.append(form); dr.inert=false; root.classList.add('dr-open');
    if(matchMedia('(hover:hover) and (pointer:fine)').matches) setTimeout(()=>$('#fName').focus({preventScroll:true}),350); }
  function close(){ if(!root.classList.contains('dr-open')) return; root.classList.remove('dr-open'); dr.inert=true;
    setTimeout(()=>{ if(!root.classList.contains('dr-open')&&home.parentNode){ home.replaceWith(form); } },560);
    opener&&opener.focus({preventScroll:true}); }
  document.addEventListener('click',e=>{ const a=e.target.closest('a.pill[href="#contact"]'); if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    e.preventDefault(); e.stopPropagation(); open(a); },true);
  $('#drX').addEventListener('click',close); $('#drScrim').addEventListener('click',close);
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&root.classList.contains('dr-open')){ e.stopImmediatePropagation(); close(); } },true);
})();
/* dark block «Сайт и визуал в одном стиле»: three tabs, three line drawings on one canvas.
   Runs only while the block is on screen; the pointer bends each drawing a little. */
(()=>{
const sec=document.getElementById('signal'), cv=document.getElementById('sigCv'); if(!sec||!cv) return;
const ctx=cv.getContext('2d'), tabs=[...sec.querySelectorAll('.sig-tab')], still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LIME='184,226,58', DUR=6500, FONT='"Golos Text",system-ui,sans-serif';
let W=0,H=0,dpr=1, mode=0, prev=-1, swap=0, t0=performance.now(), shown=0, run=false, raf=0;
const ptr={x:.5,y:.5,tx:.5,ty:.5,on:false};
function size(){ const r=cv.getBoundingClientRect(); dpr=Math.min(devicePixelRatio||1,2); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; }
size(); let lastW=W; addEventListener('resize',()=>{ size(); if(Math.abs(W-lastW)>1){ lastW=W; card.retarget(); } });   /* phones resize on scroll (address bar): only a width change moves the card */
cv.parentElement.addEventListener('pointermove',e=>{ const r=cv.getBoundingClientRect(); ptr.tx=(e.clientX-r.left)/r.width; ptr.ty=(e.clientY-r.top)/r.height; ptr.on=true; });
cv.parentElement.addEventListener('pointerleave',()=>{ ptr.tx=.5; ptr.ty=.5; ptr.on=false; });
const rnd=(a,b)=>a+Math.random()*(b-a), ease=t=>1-Math.pow(1-t,3);
function pill(x,y,text,alpha,lime){ ctx.font='13px '+FONT; const w=ctx.measureText(text).width+24, h=30; x=Math.min(W-w/2-2,Math.max(w/2+2,x));
  ctx.globalAlpha=alpha; ctx.beginPath(); ctx.roundRect(x-w/2,y-h/2,w,h,15); ctx.fillStyle=lime?'rgba('+LIME+',.14)':'#181818'; ctx.fill();
  ctx.strokeStyle=lime?'rgba('+LIME+',.6)':'rgba(255,255,255,.14)'; ctx.stroke();
  ctx.fillStyle=lime?'rgb('+LIME+')':'rgba(255,255,255,.85)'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(text,x,y+1); ctx.globalAlpha=1; }

/* 1 — a gravity well: what we learn about the business runs down its lines from the rim to «Бриф» at the bottom */
const well=(()=>{ const SRC=['Задача','Референсы','Бренд','Материалы','Сроки','Бюджет'], P=[]; let flash=0;
  const geo=()=>{ const R=Math.min(W*(W<500?.4:.46),H*.62), cx=W*.5+(ptr.x-.5)*W*.08, top=H*.3+(ptr.y-.5)*H*.05, D=H*.5, tilt=.3+(ptr.y-.5)*.12; return {R,cx,top,D,tilt}; };
  const at=(g,a,t)=>{ const rx=g.R*t, ry=rx*g.tilt, cy=g.top+g.D*Math.pow(1-t,2.4); return [g.cx+rx*Math.cos(a), cy+ry*Math.sin(a)]; };
  const srcA=i=>Math.PI*(1.08+i*.168);   /* sources sit on the far half of the rim */
  function spawn(p){ p.s=Math.floor(Math.random()*SRC.length); p.a=srcA(p.s)+rnd(-.12,.12); p.t=1; p.v=rnd(.09,.15); return p; }
  for(let i=0;i<46;i++){ const p=spawn({}); p.t=Math.random(); P.push(p); }
  return {draw(dt,k){ const g=geo();
    ctx.lineWidth=1;
    for(let i=1;i<=9;i++){ const t=i/9; ctx.beginPath(); for(let j=0;j<=64;j++){ const [x,y]=at(g,j/64*Math.PI*2,t); j?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.strokeStyle='rgba(255,255,255,'+(.04+t*.07)*k+')'; ctx.stroke(); }
    for(let j=0;j<24;j++){ const a=j/24*Math.PI*2; ctx.beginPath(); for(let i=0;i<=40;i++){ const [x,y]=at(g,a,1-i/40); i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.strokeStyle='rgba(255,255,255,'+.06*k+')'; ctx.stroke(); }
    for(const p of P){ const t0=p.t; p.t-=dt*p.v*(.4+2.2*(1-p.t)); if(p.t<=0){ spawn(p); flash=1; continue; }   /* t=0 is the very bottom, the same point for every line */
      const [x,y]=at(g,p.a,p.t), [x0,y0]=at(g,p.a,Math.min(1,t0+.05));
      const gr=ctx.createLinearGradient(x0,y0,x,y); gr.addColorStop(0,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(255,255,255,'+.9*k+')');
      ctx.strokeStyle=gr; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x,y); ctx.stroke(); }
    ctx.lineWidth=1;
    SRC.forEach((n,i)=>{ const a=srcA(i), [x,y]=[g.cx+g.R*1.06*Math.cos(a), g.top+g.R*g.tilt*1.06*Math.sin(a)]; ctx.globalAlpha=k*.75; ctx.font='12px '+FONT; ctx.fillStyle='rgba(255,255,255,.6)'; ctx.textAlign='center'; const hw=ctx.measureText(n).width/2+2; ctx.fillText(n,Math.min(W-hw,Math.max(hw,x)),y-8); ctx.globalAlpha=1; });
    flash=Math.max(0,flash-dt*2.5);
    const [bx,by]=at(g,0,0); ctx.beginPath(); ctx.arc(bx,by,4+flash*5,0,Math.PI*2); ctx.fillStyle='rgba('+LIME+','+k+')'; ctx.fill();
    ctx.beginPath(); ctx.arc(bx,by,14+flash*20,0,Math.PI*2); ctx.fillStyle='rgba('+LIME+','+.12*k*(.4+flash)+')'; ctx.fill();
    pill(bx,by+38,'Бриф',k,true); }};
})();

/* 2 — a router: questions come in on the left, run to the bot, and each takes its own branch to a ready answer */
const router=(()=>{ const OUT=[['3D'],['Моушн'],['UI']];
  const Q=[['Моделинг',0,'Геометрия готова'],['Анимация',1,'Цикл без склейки'],['Вайрфреймы',2,'Логика экрана'],
           ['Свет и материалы',0,'Тестовый рендер'],['Раскадровка',1,'Тайминг согласован'],['Интерфейс',2,'Экраны в Figma']];
  let M=[], qi=0, next=0, lit=[0,0,0], hit=0;
  const geo=()=>{ const mob=W<500, bx=W*(mob?.5:.48), by=H*.5, bend=(ptr.y-.5)*H*.22;
    return {mob,bx,by,bend,inX:W*(mob?.14:.1),outX:W*(mob?.86:.8),lane:i=>H*(.2+i*.2),out:i=>H*(mob?.3+i*.2:.26+i*.24)}; };
  const bez=(x0,y0,x1,y1,t,bend)=>{ const dx=x1-x0, c1x=x0+dx*.5, c1y=y0+bend, c2x=x1-dx*.5, c2y=y1+bend, u=1-t;
    return [u*u*u*x0+3*u*u*t*c1x+3*u*t*t*c2x+t*t*t*x1, u*u*u*y0+3*u*u*t*c1y+3*u*t*t*c2y+t*t*t*y1]; };
  const line=(x0,y0,x1,y1,bend,style)=>{ ctx.beginPath(); for(let i=0;i<=32;i++){ const [x,y]=bez(x0,y0,x1,y1,i/32,bend); i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.strokeStyle=style; ctx.stroke(); };
  return {reset(){ M=[]; next=0; }, draw(dt,k,now){ const g=geo();
    for(let i=0;i<4;i++) line(g.inX,g.lane(i),g.bx,g.by,g.bend*.6,'rgba(255,255,255,'+.09*k+')');
    for(let i=0;i<3;i++) line(g.bx,g.by,g.outX,g.out(i),-g.bend*.6,'rgba(255,255,255,'+.09*k+')');
    if(now>next){ const q=Q[qi++%Q.length]; M.push({q,lane:Math.floor(Math.random()*4),born:now}); next=now+1500; if(M.length>4) M.shift(); }
    for(let i=0;i<3;i++) lit[i]=Math.max(0,lit[i]-dt*.5);
    hit=Math.max(0,hit-dt*3);
    for(const m of M){ const age=(now-m.born)/1000, x0=g.inX, y0=g.lane(m.lane), o=m.q[1];
      /* 0–.6s the question appears, .6–1.4s it runs to the bot, 1.4–2.2s on to its answer */
      if(age<1.4){ const t=Math.max(0,(age-.6)/.8); pill(x0+ (g.mob?30:40),y0-26,m.q[0],k*Math.min(1,age*3)*(1-t*.8),false); }
      if(age>=.6&&age<1.4){ const t=ease((age-.6)/.8), [x,y]=bez(x0,y0,g.bx,g.by,t,g.bend*.6);
        ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fillStyle='rgba(255,255,255,'+k+')'; ctx.fill(); if(t>.97) hit=1; }
      if(age>=1.4&&age<2.2){ const t=ease((age-1.4)/.8), [x,y]=bez(g.bx,g.by,g.outX,g.out(o),t,-g.bend*.6);
        line(g.bx,g.by,g.outX,g.out(o),-g.bend*.6,'rgba('+LIME+','+.35*k*(1-t*.5)+')');
        ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fillStyle='rgba('+LIME+','+k+')'; ctx.fill(); if(t>.97) lit[o]=1, m.done=now; }
      if(m.done){ const a=Math.max(0,1-(now-m.done-1400)/500); if(a>0) pill(g.outX-(g.mob?20:10),g.out(o)-28,m.q[2],k*a,true); } }
    M=M.filter(m=>!m.done||now-m.done<1900);
    for(let i=0;i<3;i++){ const x=g.outX, y=g.out(i);
      ctx.beginPath(); ctx.arc(x,y,4,0,Math.PI*2); ctx.fillStyle=lit[i]>0?'rgba('+LIME+','+k+')':'rgba(255,255,255,'+.5*k+')'; ctx.fill();
      ctx.font='12px '+FONT; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle='rgba(255,255,255,'+.55*k+')'; if(!g.mob) ctx.fillText(OUT[i][0],x+12,y+1);
      else { ctx.textAlign='center'; ctx.fillText(OUT[i][0],x,y+16); } }
    for(let i=0;i<4;i++){ ctx.beginPath(); ctx.arc(g.inX,g.lane(i),2,0,Math.PI*2); ctx.fillStyle='rgba(255,255,255,'+.35*k+')'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(g.bx,g.by,18+hit*8,0,Math.PI*2); ctx.fillStyle='rgba('+LIME+','+(.08+hit*.15)*k+')'; ctx.fill();
    ctx.beginPath(); ctx.arc(g.bx,g.by,5,0,Math.PI*2); ctx.fillStyle='rgba('+LIME+','+k+')'; ctx.fill();
    pill(g.bx,g.by+38,'Продакшн',k*.95,false); }};
})();
/* 3 — dots gather into the launch card; the pointer pushes them apart */
const card=(()=>{ let P=[];
  const box=()=>{ const w=Math.min(W*.74,380), h=w*.52; return {x:W/2-w/2,y:H/2-h/2,w,h}; };
  function targets(){ const b=box(), T=[], per=2*(b.w+b.h), n=120;
    for(let i=0;i<n;i++){ let d=i/n*per, x, y; if(d<b.w){x=b.x+d;y=b.y} else if((d-=b.w)<b.h){x=b.x+b.w;y=b.y+d} else if((d-=b.h)<b.w){x=b.x+b.w-d;y=b.y+b.h} else {d-=b.w;x=b.x;y=b.y+b.h-d} T.push([x,y]); }
    [[.1,.62,.3],[.1,.62,.48],[.1,.4,.66],[.1,.52,.8]].forEach(([a,l,yy])=>{ for(let i=0;i<14;i++) T.push([b.x+b.w*(a+l*i/13),b.y+b.h*yy]); });
    return T; }
  return {reset(){ const T=targets(); P=T.map(([x,y])=>({x:rnd(0,W),y:rnd(0,H),tx:x,ty:y,vx:0,vy:0})); },
    retarget(){ const T=targets(); P.forEach((p,i)=>{ p.tx=T[i][0]; p.ty=T[i][1]; }); },
    draw(dt,k,now,since){ if(!P.length) this.reset(); const b=box(), px=ptr.x*W, py=ptr.y*H;
    for(const p of P){ let ax=(p.tx-p.x)*9, ay=(p.ty-p.y)*9;
      if(ptr.on){ const dx=p.x-px, dy=p.y-py, d2=dx*dx+dy*dy; if(d2<9000){ const f=(9000-d2)/9000*2600; ax+=dx/Math.sqrt(d2+1)*f; ay+=dy/Math.sqrt(d2+1)*f; } }
      p.vx=(p.vx+ax*dt)*.86; p.vy=(p.vy+ay*dt)*.86; p.x+=p.vx*dt*6; p.y+=p.vy*dt*6;
      ctx.beginPath(); ctx.arc(p.x,p.y,1.3,0,Math.PI*2); ctx.fillStyle='rgba(255,255,255,'+.85*k+')'; ctx.fill(); }
    const a=Math.max(0,Math.min(1,(since-1300)/700))*k;   /* the real card fades in once the dots have arrived */
    if(a>0){ ctx.globalAlpha=a; ctx.beginPath(); ctx.roundRect(b.x,b.y,b.w,b.h,16); ctx.fillStyle='rgba(24,24,24,.92)'; ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.stroke();
      const f=Math.max(13,b.w*.042); ctx.textAlign='left'; ctx.textBaseline='alphabetic';
      ctx.font=(f*.85)+'px '+FONT; ctx.fillStyle='rgba(255,255,255,.45)'; ctx.fillText('Сдача',b.x+b.w*.08,b.y+b.h*.24);
      ctx.beginPath(); ctx.arc(b.x+b.w*.9,b.y+b.h*.205,4,0,Math.PI*2); ctx.fillStyle='rgb('+LIME+')'; ctx.fill();
      ctx.font=(f*1.25)+'px '+FONT; ctx.fillStyle='#fff'; ctx.fillText('Проект готов',b.x+b.w*.08,b.y+b.h*.46);
      ctx.font=f+'px '+FONT; ctx.fillStyle='rgba(255,255,255,.75)'; ctx.fillText('Файлы в нужных форматах',b.x+b.w*.08,b.y+b.h*.66);
      ctx.fillStyle='rgb('+LIME+')'; ctx.fillText('Правки и поддержка',b.x+b.w*.08,b.y+b.h*.82); ctx.globalAlpha=1; } }};
})();

const scenes=[well,router,card];
function pick(i,user){ if(i===mode&&!user) return; prev=mode; mode=i; swap=performance.now(); t0=swap;
  if(scenes[mode].reset) scenes[mode].reset();
  tabs.forEach((t,j)=>{ t.classList.toggle('on',j===i); t.setAttribute('aria-selected',j===i); });
  /* restart the progress bar */ const on=tabs[i]; on.classList.remove('on'); void on.offsetWidth; on.classList.add('on'); }
tabs.forEach((t,i)=>t.addEventListener('click',()=>pick(i,true)));
let last=performance.now();
function frame(now){ raf=0; if(!run) return; const dt=Math.min(.05,(now-last)/1000); last=now;
  ptr.x+=(ptr.tx-ptr.x)*Math.min(1,dt*5); ptr.y+=(ptr.ty-ptr.y)*Math.min(1,dt*5);
  if(!still&&now-t0>DUR) pick((mode+1)%scenes.length);
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);
  const f=Math.min(1,(now-swap)/600);
  if(prev>=0&&f<1) scenes[prev].draw(dt,1-f,now,now-swap+DUR);
  scenes[mode].draw(dt,prev>=0?f:1,now,now-swap);
  if(!still) raf=requestAnimationFrame(frame); }
const io=new IntersectionObserver(es=>{ run=es[0].isIntersecting; sec.classList.toggle('paused',!run);
  if(run&&!raf){ last=performance.now(); t0=performance.now()-(shown||0); raf=requestAnimationFrame(frame); } else if(!run) shown=performance.now()-t0; },{threshold:.15});
io.observe(sec);
if(still){ run=true; requestAnimationFrame(frame); tabs.forEach((t,i)=>t.addEventListener('click',()=>{ run=true; requestAnimationFrame(frame); })); }
})();

/* form: the request goes to /api/lead, which passes it to my Telegram. Where that isn't set up, or fails, the form
   falls back to opening a ready letter in the visitor's mail app, so a request is never lost */
$('#fVia').addEventListener('change',e=>{ $('#fContact').placeholder=e.target.value==='Почта'?'name@mail.ru':'@username'; });
$('#form').addEventListener('submit',e=>{ e.preventDefault(); const f=e.target, st=$('#fst'), btn=$('button[type=submit]',f);
  const name=$('#fName').value.trim(), contact=$('#fContact').value.trim();
  if(!name||!contact){ st.className='fst err'; st.textContent='Напишите, как вас зовут и куда ответить.'; return; }
  const needs=$$('.opts input:checked',f).map(i=>i.nextElementSibling.textContent).join(', '), link=$('#fLink').value.trim(), msg=$('#fMsg').value.trim(), via=$('#fVia').value;
  const letter=()=>{ const body=['Имя: '+name,via+': '+contact,needs&&'Нужно: '+needs,link&&'Ссылка: '+link,msg&&'\n'+msg].filter(Boolean).join('\n');
    location.href='mailto:'+f.dataset.email+'?subject='+encodeURIComponent('Проект: '+(needs||'новая задача'))+'&body='+encodeURIComponent(body);
    st.className='fst'; st.textContent='Откроется ваша почта с готовым письмом. Если не открылась, напишите в Telegram.'; };
  if(btn.disabled) return; btn.disabled=true; st.className='fst'; st.textContent='Отправляю…';
  fetch('/api/lead',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,via,contact,link,needs,msg,site:$('#fSite').value})})
    .then(r=>r.json().catch(()=>({})).then(j=>({r,j})))
    .then(({r,j})=>{ if(r.ok&&j.ok){ st.className='fst'; st.textContent='Заявка отправлена. Отвечу в течение нескольких часов.'; f.reset(); return; }
      if(r.status===400||r.status===429){ st.className='fst err'; st.textContent=j.error||'Не получилось отправить.'; return; }
      letter(); })
    .catch(letter).finally(()=>{ btn.disabled=false; }); });

/* reel: portfolio visuals, two rows drifting apart with the scroll */
const REEL=[
  [['w6',16/9,'Визуал · клавиатура'],['timeline',9/16,'Анимация · конструктор','v'],['w8',16/9,'3D · форма'],['w14',2.37,'3D · материалы'],['w11',.776,'Визуализация для «Моя Москва» · приложение — kozhin.dev'],['w5',2.37,'Визуал · сыворотка'],['w12',16/9,'3D · форма']],
  [['w9',16/9,'Визуализация для «Моя Москва» · приложение — kozhin.dev'],['w7',16/9,'3D · форма'],['threads',16/9,'Анимация · нить','v'],['w13',16/9,'Визуал · игрушки'],['w16',16/9,'Приложение «Кошелёк» · дизайн и визуализация'],['w10',16/9,'3D · текстуры'],['w15',16/9,'Визуализация для «Моя Москва» · приложение — kozhin.dev']]];
const HROW=[[.86,1.18,.8,.62,1.1,.62,.9],[.8,.94,.86,.74,.92,.8,.88]];
const reelRows=[$('#reelT'),$('#reelB')].map((el,r)=>{
  const items=REEL[r].map(([f,ar,cap,v],i)=>'<div class="rc" data-cap="'+esc(cap)+'" data-h="'+HROW[r][i]+'" data-ar="'+ar+'">'+(v?'<video src="/reel/'+f+'.mp4" poster="/reel/'+f+'.jpg" muted loop playsinline preload="metadata" aria-hidden="true"></video>':'<img src="/reel/'+f+'.webp" alt="" loading="lazy" decoding="async">')+'</div>').join('');
  el.innerHTML=items+items; // twice, so the row can loop
  return {el,x:r?-420:0,dir:r?1:-1,w:0}; });
function reelSize(){ const H=Math.min(340,Math.max(150,innerWidth*.22));
  $$('.rc').forEach(a=>{ const h=H*+a.dataset.h, w=h*+a.dataset.ar; a.style.width=w.toFixed(1)+'px'; a.style.height=h.toFixed(1)+'px'; });
  reelRows.forEach(r=>r.w=r.el.scrollWidth/2); }
reelSize(); addEventListener('resize',reelSize); fontsReady.then(reelSize);
let reelOn=false, reelHover=0; const vids=$$('.reel video');
new IntersectionObserver(es=>{ reelOn=es[es.length-1].isIntersecting; wake(); vids.forEach(v=>{ if(reelOn&&!reduce) v.play().catch(()=>{}); else v.pause(); }); }).observe($('.reel'));
function reelTick(dt){ if(!reelOn) return;
  reelRows.forEach(r=>{ if(!r.w) return; r.x+=r.dir*((reduce?0:22*(1-reelHover*.8))*dt+vel*dt*.55); r.x=((r.x%r.w)+r.w)%r.w;
    r.el.style.transform='translate3d('+(-r.x).toFixed(1)+'px,0,0)'; }); }
if(fine){ const cur=document.createElement('div'); cur.className='reel-cur'; document.body.appendChild(cur);
  $('.reel').addEventListener('pointerover',e=>{ const a=e.target.closest('.rc'); if(!a) return; cur.textContent='('+a.dataset.cap+')'; cur.style.translate=e.clientX+'px '+e.clientY+'px'; cur.classList.add('on'); reelHover=1; });
  $('.reel').addEventListener('pointerleave',()=>{ cur.classList.remove('on'); reelHover=0; });
  addEventListener('pointermove',e=>{ if(reelHover) cur.style.translate=e.clientX+'px '+e.clientY+'px'; },{passive:true}); }

/* one frame loop for the drifting titles, the gallery and the hover preview; it sleeps when none of them is on screen */
let last=performance.now(), raf=0;
const busy=()=>pvOn||(!caseEl.classList.contains('open')&&(reelOn||(!reduce&&ticks.some(t=>t._on))));
function wake(){ if(raf||!busy()) return; last=performance.now(); lastY=scrollY; raf=requestAnimationFrame(frame); }
function frame(now){ raf=0; const dt=Math.min(.05,(now-last)/1000); last=now; tickTick(dt); reelTick(dt);
  if(pvOn){ px+=(tx-px)*(1-Math.exp(-dt*16)); py+=(ty-py)*(1-Math.exp(-dt*16)); pv.style.translate=px.toFixed(1)+'px '+py.toFixed(1)+'px'; }
  if(busy()) raf=requestAnimationFrame(frame); }
wake();
/* отсылки */
try{ console.log('%cNΛ  wisp','font:600 18px/1.4 system-ui;letter-spacing:.2em','\nЕсли читаешь консоль, привет. Набери на странице «wisp».'); }catch(e){}
const eggTitle=document.title; let away=null;
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ away=document.title; document.title='wisp · вернись, я тут'; } else if(away!==null){ document.title=away||eggTitle; away=null; } });
let typed='';
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable) return;
  if(e.key.length!==1) return;
  typed=(typed+e.key.toLowerCase()).slice(-4);
  if(typed==='wisp'){ typed=''; const t=document.createElement('div'); t.className='wisp-toast'; t.setAttribute('role','status'); t.innerHTML='<i></i>wisp на месте · NΛ'; document.body.appendChild(t); requestAnimationFrame(()=>t.classList.add('on')); setTimeout(()=>{ t.classList.remove('on'); setTimeout(()=>t.remove(),400); },2600); }
});
})();
