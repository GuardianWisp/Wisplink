/* the way out of the preloader: the tracker ties its nodes into triangles, and they flood the screen with the light
   page colour from the centre outwards, like a low-poly surface being built. Starts when the preloader gets .p-cl and
   has covered everything before the name appears (.p-lg, see app.js). */
(()=>{
  const pre=document.getElementById('pre'), cv=pre&&pre.querySelector('.pre-mesh'), g=cv&&cv.getContext('2d');
  if(!g) return;
  const BG='#F5F5F5', LIME=[184,226,58], END=1500;   /* ms; .p-lg comes 1650 ms after .p-cl */
  const clamp=v=>Math.max(0,Math.min(1,v)), ease=v=>1-Math.pow(1-v,3);
  const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';
  let W=0,H=0,nodes=[],tris=[],edges=[],marks=[],t0=0;

  /* a grid with shaken nodes, each cell cut in two along a random diagonal; the outer nodes stay off screen,
     so the finished mesh has no holes at the edges */
  function build(){
    const d=Math.min(1.5,devicePixelRatio||1); W=pre.clientWidth; H=pre.clientHeight;
    cv.width=Math.round(W*d); cv.height=Math.round(H*d); g.setTransform(d,0,0,d,0,0);
    const cell=W<700?96:170, nx=Math.ceil(W/cell), ny=Math.ceil(H/cell), sx=W/nx, sy=H/ny, far=Math.hypot(W/2,H/2);
    nodes=[];
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      const x=i===0?-2:i===nx?W+2:(i+(Math.random()-.5)*.7)*sx, y=j===0?-2:j===ny?H+2:(j+(Math.random()-.5)*.7)*sy;
      nodes.push({x,y,r:Math.hypot(x-W/2,y-H/2)/far}); }
    tris=[]; const seen=new Map();
    const add=(...p)=>{ const cx=(p[0].x+p[1].x+p[2].x)/3, cy=(p[0].y+p[1].y+p[2].y)/3;
      const at=220+Math.min(1,Math.hypot(cx-W/2,cy-H/2)/far)*640+Math.random()*170;
      tris.push({p,cx,cy,at,shade:Math.random()});
      /* a side is drawn shortly before the first triangle that needs it, starting from its end nearer the centre */
      for(let k=0;k<3;k++){ let a=p[k], b=p[(k+1)%3]; if(b.r<a.r) [a,b]=[b,a];
        const key=nodes.indexOf(a)+'-'+nodes.indexOf(b), e=seen.get(key);
        if(e) e.at=Math.min(e.at,at-240); else seen.set(key,{a,b,at:at-240}); } };
    for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){
      const q=j*(nx+1)+i, a=nodes[q], b=nodes[q+1], c=nodes[q+nx+2], e=nodes[q+nx+1];
      if(Math.random()<.5){ add(a,b,c); add(a,c,e); } else { add(a,b,e); add(b,c,e); } }
    edges=[...seen.values()];
    marks=nodes.filter(n=>n.x>40&&n.x<W-150&&n.y>40&&n.y<H-40).sort(()=>Math.random()-.5).slice(0,W<700?3:6)
      .map(n=>({n,w:16+Math.random()*30,h:12+Math.random()*20,id:'KJA_'+String((Math.random()*99)|0).padStart(2,'0')}));
  }

  function draw(T){
    g.clearRect(0,0,W,H);
    if(T>=END){ g.fillStyle=BG; g.fillRect(0,0,W,H); return; }
    /* faces: each grows out of its centre, flashes green, then settles to a light facet and into the page colour */
    const settle=clamp((T-1150)/(END-1150));
    for(const t of tris){ const p=clamp((T-t.at)/300); if(!p) continue;
      const s=ease(p), light=245-t.shade*26, face=[light,light,light];
      const colour=p<1?mix(LIME,face,clamp(p*1.5-.25)):mix(face,[245,245,245],settle);
      g.beginPath(); t.p.forEach((n,i)=>g[i?'lineTo':'moveTo'](t.cx+(n.x-t.cx)*s,t.cy+(n.y-t.cy)*s)); g.closePath();
      g.fillStyle=colour; g.fill(); if(p===1){ g.strokeStyle=colour; g.lineWidth=1; g.stroke(); } }   /* the stroke closes hairline seams */
    /* links and nodes: white over the dark, dark over the filled part, gone by the end */
    const fade=1-settle;
    g.lineWidth=.75;
    for(const e of edges){ const p=ease(clamp((T-e.at)/260)); if(!p) continue;
      const lit=T>e.at+420; g.strokeStyle=lit?'rgba(0,0,0,'+(.2*fade)+')':'rgba(255,255,255,.5)';
      g.beginPath(); g.moveTo(e.a.x,e.a.y); g.lineTo(e.a.x+(e.b.x-e.a.x)*p,e.a.y+(e.b.y-e.a.y)*p); g.stroke();
      const dot=lit?'rgba(0,0,0,'+(.55*fade)+')':'#fff'; g.fillStyle=dot; g.fillRect(e.a.x-1.5,e.a.y-1.5,3,3); }
    g.font='9px ui-monospace,SFMono-Regular,Menlo,monospace';
    for(const m of marks){ const born=120+m.n.r*640; if(T<born) continue;
      const c=T>born+420?'rgba(0,0,0,'+(.7*fade)+')':'rgba(255,255,255,.85)'; g.strokeStyle=g.fillStyle=c;
      g.strokeRect(m.n.x-m.w/2,m.n.y-m.h/2,m.w,m.h); g.fillText(m.id,m.n.x+m.w/2+4,m.n.y-m.h/2+7); }
  }

  function frame(now){
    if(pre.classList.contains('gone')) return;
    if(pre.clientWidth!==W||Math.abs(pre.clientHeight-H)>1) build();
    const T=now-t0; draw(T);
    if(T<END) requestAnimationFrame(frame);
  }
  const mo=new MutationObserver(()=>{ if(!pre.classList.contains('p-cl')) return; mo.disconnect(); build(); t0=performance.now(); requestAnimationFrame(frame);
    /* if frames are being dropped (background tab), the screen still ends up covered */
    setTimeout(()=>{ if(!pre.classList.contains('gone')) draw(END); },END+100); });
  mo.observe(pre,{attributes:true,attributeFilter:['class']});
})();
