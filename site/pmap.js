/* preloader map: the city assembles itself from the centre out, and a tracker like the one over the hero's glass
   objects runs across it: points, boxes with live coordinates, links and polygons. The geometry comes from
   site/krasnoyarsk.svg; the SVG itself stays as the fallback when there is no canvas. */
(()=>{
  const pre=document.getElementById('pre'), art=pre&&pre.querySelector('.pmap-art'), svg=art&&art.querySelector('svg');
  if(!svg) return;
  const BOX={s:55.95,w:92.68,n:56.11,e:93.12};   /* the same frame as in scripts/krasnoyarsk-map.mjs */
  const [,,VW,VH]=svg.getAttribute('viewBox').split(/\s+/).map(Number);
  const STYLE={road:'#3f3f3f',river:'rgba(184,226,58,.38)',water:'rgba(184,226,58,.9)'};

  /* paths are written by the script as "M x y l dx dy dx dy …", one run per line */
  const segs=[], nodes=[];
  for(const name in STYLE){ const el=svg.querySelector('path.'+name); if(!el) continue;
    for(const run of el.getAttribute('d').split('M')){ const v=(run.match(/-?\d+(\.\d+)?/g)||[]).map(Number);
      let x=v[0], y=v[1];
      for(let i=2;i+1<v.length;i+=2){ const nx=x+v[i], ny=y+v[i+1];
        segs.push({name,x,y,nx,ny,r:Math.hypot((x+nx)/2-VW/2,((y+ny)/2-VH/2)*1.4)});
        x=nx; y=ny; nodes.push({x,y,r:Math.hypot(x-VW/2,(y-VH/2)*1.4),water:name!=='road'}); } } }
  if(!segs.length) return;
  segs.sort((a,b)=>a.r-b.r);

  const make=()=>{ const c=document.createElement('canvas'); c.className='pmap-cv'; art.appendChild(c); return c; };
  const base=make(), over=make(), bx=base.getContext('2d'), ox=over.getContext('2d');
  if(!bx||!ox) return;
  art.classList.add('live');

  /* tracked points: spread over the map, most of them on the water, kept away from the faded edges */
  const inner=nodes.filter(p=>Math.abs(p.x/VW-.5)<.36&&Math.abs(p.y/VH-.5)<.36);
  const pool=(inner.length>60?inner:nodes), wet=pool.filter(p=>p.water);
  const from=a=>a[(Math.random()*a.length)|0];
  const pts=[];   /* never closer than 22 map units to each other */
  for(let i=0;i<600&&pts.length<44;i++){ const q=from(i%3&&wet.length?wet:pool); if(pts.every(p=>Math.hypot(p.x-q.x,p.y-q.y)>22)) pts.push(q); }

  let W=0,H=0,k=1,drawn=0,t0=0,next=0,painted=0,links=[],polys=[],boxes=[],anchors=[];
  const rnd=n=>(Math.random()*n)|0;
  function size(){ const d=Math.min(1.5,devicePixelRatio||1); W=art.clientWidth; H=W*VH/VW; k=W/VW;
    for(const c of [base,over]){ c.width=Math.round(W*d); c.height=Math.round(H*d); c.getContext('2d').setTransform(d,0,0,d,0,0); }
    drawn=0; }

  /* only the new lines are drawn each frame, on top of what is already there */
  function grow(upto){ const until=Math.floor(segs.length*upto); if(until<=drawn) return;
    bx.lineWidth=1; bx.lineCap='round';
    for(const name in STYLE){ bx.beginPath(); bx.strokeStyle=STYLE[name];
      for(let i=drawn;i<until;i++){ const s=segs[i]; if(s.name!==name) continue; bx.moveTo(s.x*k,s.y*k); bx.lineTo(s.nx*k,s.ny*k); }
      bx.stroke(); }
    drawn=until; }

  function shuffle(seen){
    if(seen.length<4) return;
    const keep=l=>l.filter(()=>Math.random()<.6);
    if(!anchors.length||Math.random()<.3) anchors=[from(seen),from(seen),from(seen)];
    links=keep(links); while(links.length<(W<600?8:16)) links.push({a:from(anchors),b:from(seen),bend:(Math.random()-.5)*.35});
    polys=keep(polys); while(polys.length<4){ const p=from(seen), near=seen.map(q=>[Math.hypot(q.x-p.x,q.y-p.y),q]).sort((a,b)=>a[0]-b[0]); polys.push([p,near[1][1],near[2][1]]); }
    /* boxes keep apart so their readouts never print over each other */
    boxes=keep(boxes); for(let i=0;i<40&&boxes.length<(W<600?3:5);i++){ const p=from(seen);
      if(boxes.every(b=>Math.abs(b.p.x-p.x)*k>120||Math.abs(b.p.y-p.y)*k>34)) boxes.push({p,w:14+rnd(34),h:10+rnd(24),id:'KJA_'+String(rnd(99)).padStart(2,'0')}); }
  }

  function track(T,upto){
    ox.clearRect(0,0,W,H);
    const reach=segs[Math.max(0,drawn-1)].r, seen=pts.filter(p=>p.r<=reach);
    if(T>next){ shuffle(seen); next=T+110+Math.random()*160; }
    /* the front of the build: the nodes of the lines that have just appeared */
    if(upto<1){ ox.fillStyle='#B8E23A'; const step=Math.max(1,(segs.length/400)|0);
      for(let i=Math.max(0,drawn-step*40);i<drawn;i+=step) ox.fillRect(segs[i].nx*k-1.5,segs[i].ny*k-1.5,3,3); }
    ox.lineWidth=.75; ox.strokeStyle='rgba(255,255,255,.34)'; ox.fillStyle='#fff';
    seen.forEach(p=>ox.fillRect(p.x*k-1,p.y*k-1,2,2));
    ox.beginPath();
    links.forEach(({a,b,bend})=>{ const x=a.x*k, y=a.y*k, u=b.x*k, v=b.y*k; ox.moveTo(x,y); ox.quadraticCurveTo((x+u)/2-(v-y)*bend,(y+v)/2+(u-x)*bend,u,v); });
    polys.forEach(([a,b,c])=>{ ox.moveTo(a.x*k,a.y*k); ox.lineTo(b.x*k,b.y*k); ox.lineTo(c.x*k,c.y*k); ox.closePath(); });
    ox.stroke();
    ox.strokeStyle='rgba(255,255,255,.75)'; ox.font='9px ui-monospace,SFMono-Regular,Menlo,monospace';
    boxes.forEach(({p,w,h,id})=>{ const x=p.x*k, y=p.y*k; ox.strokeRect(x-w/2,y-h/2,w,h); ox.fillText(id,x+w/2+4,y-h/2+7);
      if(W>=600) ox.fillText((BOX.n-p.y/VH*(BOX.n-BOX.s)).toFixed(3)+' '+(BOX.w+p.x/VW*(BOX.e-BOX.w)).toFixed(3),x+w/2+4,y-h/2+17); });
  }

  function frame(now){
    if(pre.classList.contains('gone')||pre.classList.contains('p-lg')) return;   /* the map has left the screen */
    if(art.clientWidth!==W) size();
    const p=Math.min(1,(now-t0)/1700), upto=1-Math.pow(1-p,2);
    /* 30 frames a second look the same for a tracker and cost half as much */
    if(now-painted>30){ painted=now; grow(upto); if(drawn) track(now,upto); }
    requestAnimationFrame(frame);
  }
  const start=()=>{ if(t0||!pre.classList.contains('in')) return false; t0=performance.now(); requestAnimationFrame(frame); return true; };
  if(!start()){ const mo=new MutationObserver(()=>{ if(start()) mo.disconnect(); }); mo.observe(pre,{attributes:true,attributeFilter:['class']}); }
})();
