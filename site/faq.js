/* faq: one answer open at a time. The layout changes once, in a single frame; the rows and the rest of the page
   then glide from where they were to where they are now on transforms (FLIP), so no frame has to re-lay out or
   repaint the page, which is what made a height animation stutter. A closing answer stays on screen as a copy that
   folds away. Without this script the plain <details> still works. */
(()=>{
const box=document.querySelector('.faq'); if(!box) return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const items=[...box.querySelectorAll('details')], sec=box.closest('section'), root=document.documentElement;
items.forEach((d,n)=>{
  const s=d.querySelector('summary'), p=d.querySelector('p');
  s.innerHTML=`<span class="fq-n">${String(n+1).padStart(2,'0')}</span><span class="fq-q">${s.innerHTML}</span><span class="fq-i" aria-hidden="true">(<i></i>)</span>`;
  const words=p.textContent.trim().split(/\s+/);
  p.innerHTML=words.map((w,i)=>`<span class="fq-w"><span style="--i:${i}">${w}</span></span>`).join(' ');
  const a=document.createElement('div'); a.className='fq-a'; d.append(a); a.append(p);
  if(d.open) d.classList.add('is-open');
  s.addEventListener('click',e=>{ e.preventDefault(); toggle(d); });
});
box.classList.add('fx');
/* everything below the questions moves by the same amount */
const below=()=>{ const out=[]; for(let n=sec.nextElementSibling;n;n=n.nextElementSibling) out.push(n);
  for(let n=sec.parentElement.nextElementSibling;n;n=n.nextElementSibling) out.push(n);
  return out.filter(n=>n.tagName!=='SCRIPT'&&getComputedStyle(n).position!=='fixed'); };
let anims=[];
function toggle(d){
  const opening=!d.classList.contains('is-open'), moving=[...items,...below()];
  const top=el=>el.getBoundingClientRect().top, before=moving.map(top), boxTop=top(box);
  const leaving=items.filter(o=>o.classList.contains('is-open')&&(o===d||opening));
  const ghosts=reduce?[]:leaving.map(o=>{ const a=o.lastElementChild, r=a.getBoundingClientRect(), g=document.createElement('div');
    g.className='fq-ghost is-open'; g.style.top=(r.top-boxTop)+'px'; g.append(a.cloneNode(true)); box.append(g); return {o,g,h:r.height}; });
  anims.forEach(a=>a.cancel()); anims=[];
  root.style.overflowAnchor='none';   /* keep the browser from scrolling to compensate while rows change size */
  leaving.forEach(o=>{ o.classList.remove('is-open'); o.open=false; });
  if(opening){ d.open=true; d.classList.add('is-open'); }
  if(reduce){ root.style.overflowAnchor=''; return; }
  const after=moving.map(top);
  const T=opening?{duration:900,easing:'cubic-bezier(.16,1,.3,1)'}:{duration:600,easing:'cubic-bezier(.65,0,.35,1)'};
  moving.forEach((el,i)=>{ const dy=before[i]-after[i]; if(Math.abs(dy)>.5) anims.push(el.animate({transform:[`translateY(${dy}px)`,'translateY(0)']},T)); });
  if(opening){ const a=d.lastElementChild; anims.push(a.animate({clipPath:[`inset(0 0 ${a.offsetHeight}px 0)`,'inset(0 0 0px 0)']},T)); }
  ghosts.forEach(({o,g,h})=>{ const i=moving.indexOf(o);
    requestAnimationFrame(()=>g.classList.remove('is-open'));
    const an=g.animate({transform:['translateY(0)',`translateY(${after[i]-before[i]}px)`],clipPath:['inset(0 0 0px 0)',`inset(0 0 ${h}px 0)`]},T);
    an.onfinish=an.oncancel=()=>g.remove(); anims.push(an); });
  const mine=anims; Promise.all(mine.map(a=>a.finished.catch(()=>{}))).then(()=>{ if(anims===mine) root.style.overflowAnchor=''; });
}
})();
