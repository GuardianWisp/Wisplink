/* hero: a full-width wordmark behind two glass objects with dispersion; each object is labelled with one service
   (hover shows its name, a click spins it). A tracking overlay marks points on the objects and ties them together. The wordmark is redrawn inside the scene so the glass refracts it;
   without WebGL the plain HTML wordmark stays. */
import * as THREE from '/vendor/three/three-r186-slim.min.js';   /* a plain path (import maps need iOS 16.4+); one file with only the classes used here (esbuild tree-shake of three 0.186), transpiled for Safari 15 (three uses class static blocks, Safari 16.4+) */
(async()=>{
const cv=document.getElementById('glass'), hero=cv.parentElement, mark=document.getElementById('markT');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;   /* 'less motion' keeps the scene calm (slow turn, no fly-in, slow tracker), not frozen */
const calm=reduce?.35:1;
hero.dataset.gl='loading';

let renderer;
/* default GPU: 'high-performance' would wake the discrete one on dual-GPU laptops */
try{ renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); renderer.setClearColor(0x000000,0); }catch(_){ hero.dataset.gl='fallback:no-webgl'; return; }
/* WebGL drawn by the CPU (no GPU, or a blocked driver: SwiftShader, llvmpipe…) can't carry the glass: every frame takes
   hundreds of ms and the page freezes. Keep the plain wordmark there. */
{ const gl=renderer.getContext(), ri=gl.getExtension('WEBGL_debug_renderer_info'), rn=ri?String(gl.getParameter(ri.UNMASKED_RENDERER_WEBGL)):'';
  if(/swiftshader|llvmpipe|softpipe|software|basic render/i.test(rn)){ hero.dataset.gl='fallback:software'; renderer.dispose(); return; } }
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.transmissionResolutionScale=.5;   /* the refraction pass at half resolution: under the glass it isn't visible, and it halves the cost */

/* the page colour comes from the --bg token: some hosts (the artifact viewer) leave <body> transparent, which would read as black */
const BG=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#F5F5F5';
const scene=new THREE.Scene();   /* no background: the canvas is clear wherever there is no object */
/* studio for reflections only: a dark room with a few bright softboxes gives the glass its black-and-white edges */
const studio=new THREE.Scene(); studio.background=new THREE.Color(0x0b0b0c);
const box=(w,h,x,y,z,c)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); studio.add(m); };
box(7,2.2,0,7,0,new THREE.Color(7,7,7)); box(.7,8,-7,0,2,new THREE.Color(6,6,6)); box(.5,7,7,.5,1.5,new THREE.Color(4.5,4.7,5.2));
box(4,.35,0,1.5,-7,new THREE.Color(8,8,8)); box(9,3,0,-6,2,new THREE.Color(.35,.35,.37));

const pm=new THREE.PMREMGenerator(renderer); scene.environment=pm.fromScene(studio,.015).texture; pm.dispose();
const cam=new THREE.PerspectiveCamera(30,1,1,20000);

/* the wordmark as a texture on a plane behind the objects; opaque, because the glass only refracts opaque things */
const tc=document.createElement('canvas'), tx=tc.getContext('2d'), tex=new THREE.CanvasTexture(tc);
tex.colorSpace=THREE.SRGBColorSpace;
const plane=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
scene.add(plane);
/* the wordmark copy only feeds the glass: it is drawn into the pass the glass samples, never onto the screen, so on screen
   the page's own crisp HTML wordmark shows through the clear canvas (at a reduced pixel ratio the copy looked blurry and pixelated) */
plane.onBeforeRender=r=>{ plane.material.colorWrite=r.getRenderTarget()!==null; };
/* phones: the objects sit above and below the wordmark, over empty page, so they had little to bend. Extra wordmark lines
   behind them are drawn only into the pass the glass samples (the transmission target), never onto the screen itself:
   they show up only as refracted letters inside the glass. Cut-out (alphaTest) so three counts it as opaque and puts it in that pass;
   drawn after the page plane and without depth so it never hides it. */
const gc=document.createElement('canvas'), gx=gc.getContext('2d'), gtex=new THREE.CanvasTexture(gc); gtex.colorSpace=THREE.SRGBColorSpace;
const ghost=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:gtex,alphaTest:.5,depthWrite:false,toneMapped:false}));
ghost.position.z=.5; ghost.renderOrder=1; ghost.visible=false; scene.add(ghost);
ghost.onBeforeRender=r=>{ ghost.material.colorWrite=r.getRenderTarget()!==null; };

/* models: hero/glass.bin holds the meshes back to back, int16 positions in a 2-unit box, int8 normals, uint16 indices */
/* shipped gzipped (servers don't compress binary files on their own) and unpacked here */
const HERO='/hero/', canGunzip=typeof DecompressionStream!=='undefined';   /* older Safari can't unpack: it gets the plain copy */
let buf; try{ buf=await (await fetch(HERO+'glass.bin'+(canGunzip?'.gz':''))).arrayBuffer();
  const m=new Uint8Array(buf,0,2); if(canGunzip&&m[0]===0x1f&&m[1]===0x8b) buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();   // a server may already have unpacked it
}catch(_){ hero.dataset.gl='fallback:models'; return; }
const geos=[]; let o=0; const al=n=>n+(4-n%4)%4;
while(o<buf.byteLength){ const [vc,ic]=new Uint32Array(buf,o,2); o+=8;
  const pos=new Int16Array(buf,o,vc*3); o=al(o+vc*6);
  const nor=new Int8Array(buf,o,vc*4); o+=vc*4;
  const ind=new Uint16Array(buf,o,ic); o=al(o+ic*2);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3,true));
  g.setAttribute('normal',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor,4),3,0,true));
  g.setIndex(new THREE.BufferAttribute(ind,1)); geos.push(g); }

const mat=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:0,transmission:1,ior:1.7,dispersion:14,thickness:.8,   /* thickness is in model units (the models are 2 units across) */
  
  specularIntensity:1,envMapIntensity:1.25,clearcoat:1,clearcoatRoughness:.04,
  attenuationColor:new THREE.Color(.86,.9,.96),attenuationDistance:1});   /* no iridescence: it nearly doubled the frame time for a barely visible sheen */
/* real glass goes dark at grazing angles (light bounces inside instead of passing through); three's thin-surface model
   doesn't, so the transmitted light is dimmed towards the silhouette. This is what gives the objects their volume. */
/* three's dispersion takes three samples (red, green, blue), which gives hard red/cyan fringes. Seven samples across
   the spectrum, each weighted into a smooth rainbow, give the soft prism bands of real glass. */
/* the glass is perfectly smooth, so each sample is one plain texture read at full detail (three's bicubic lookup does 8) */
const SPECTRAL=`float halfSpread=(ior-1.0)*0.025*dispersion; vec3 acc=vec3(0.0), wsum=vec3(0.0); float aSum=0.0;
  for(int i=0;i<7;i++){ float t=float(i)/6.0, sIor=ior+halfSpread*(2.0*t-1.0);
    vec3 refractedRayExit=position+getVolumeTransmissionRay(n,v,thickness,sIor,modelMatrix);
    vec4 ndcPos=projMatrix*viewMatrix*vec4(refractedRayExit,1.0); vec2 refractionCoords=(ndcPos.xy/ndcPos.w+1.0)/2.0;
    vec4 smp=textureLod(transmissionSamplerMap,refractionCoords,0.0);
    vec3 w=clamp(vec3(1.5-abs(t*4.0-0.5),1.5-abs(t*4.0-2.0),1.5-abs(t*4.0-3.5)),0.0,1.0);
    acc+=smp.rgb*w; wsum+=w; aSum+=smp.a; }
  transmittedLight=vec4(acc/wsum,aSum/7.0);
  transmittance=diffuseColor*volumeAttenuation(length(getVolumeTransmissionRay(n,v,thickness,ior,modelMatrix)),attenuationColor,attenuationDistance);`;
const spectralPars=THREE.ShaderChunk.transmission_pars_fragment.replace(/float halfSpread[\s\S]*?transmittedLight\.a \/= 3\.0;/,SPECTRAL);
mat.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <transmission_pars_fragment>',spectralPars).replace('#include <transmission_fragment>',`#include <transmission_fragment>
  #ifdef USE_TRANSMISSION
  { float edge=pow(1.0-saturate(abs(dot(n,v))),2.2); totalDiffuse=mix(totalDiffuse,totalDiffuse*vec3(.3,.33,.38),smoothstep(.1,.9,edge)); }
  #endif`); };
const V=THREE.Vector3;
const SERV=[['3D','d-visual'],['UX/UI','d-site']];
const touch=matchMedia('(hover:none)').matches; if(touch) hero.classList.add('gl-touch');
const tags=SERV.map(([n])=>{ const el=document.createElement('span'); el.className='gl-tag'; el.setAttribute('aria-hidden','true'); el.textContent=n; hero.appendChild(el); return el; });
const sc=document.createElement('canvas'); sc.width=sc.height=128; const sg=sc.getContext('2d'), gr=sg.createRadialGradient(64,64,0,64,64,64);
gr.addColorStop(0,'rgba(0,0,0,.5)'); gr.addColorStop(.45,'rgba(0,0,0,.2)'); gr.addColorStop(1,'rgba(0,0,0,0)'); sg.fillStyle=gr; sg.fillRect(0,0,128,128);
const shadowTex=new THREE.CanvasTexture(sc);
const place=b=>{ b.m.position.copy(b.p); const h=Math.max(0,b.p.z)/300, sh=b.sh;
  sh.position.set(b.p.x+b.size*(.08+.12*h),b.p.y-b.size*(.28+.2*h),1); sh.scale.set(b.size*(1+.5*h),b.size*(.55+.3*h),1);
  sh.material.opacity=.55/(1+h*1.2); sh.visible=b.m.visible; };
const objs=geos.map((g,i)=>{ const m=new THREE.Mesh(g,mat); m.rotation.set(Math.random()*6,Math.random()*6,0); scene.add(m);
  m.visible=false; const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,toneMapped:false}));
  sh.visible=false; scene.add(sh); return {m,sh,home:new V(),p:new V(),v:new V(),size:1,w:new V((Math.random()-.5)*.3,.14+Math.random()*.1,(Math.random()-.5)*.18),base:null,born:Infinity,sx:0,sy:0,r:0}; });
objs.forEach(b=>b.base=b.w.clone());

let W=1,H=1,D=1,cy=0,ratio=0;
function drawMark(){
  const r=hero.getBoundingClientRect(), cs=getComputedStyle(mark), d=Math.min(2,devicePixelRatio||1);
  const tw=Math.min(4096,Math.round(W*d)), th=Math.round(H*tw/W);
  /* three allocates the texture once at its first size; a new size needs a fresh allocation or the upload fails */
  if(tc.width!==tw||tc.height!==th){ tc.width=tw; tc.height=th; tex.dispose(); }
  const k=tc.width/W;
  tx.fillStyle=BG; tx.fillRect(0,0,tc.width,tc.height);
  /* baseline of the HTML wordmark, so the canvas copy lands exactly on top of it */
  const probe=document.createElement('span'); probe.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';
  mark.appendChild(probe); const base=probe.getBoundingClientRect().top; probe.remove();
  const b=mark.getBoundingClientRect(), fs=parseFloat(cs.fontSize), ls=parseFloat(cs.letterSpacing)||0;
  tx.fillStyle=cs.color; tx.font=cs.fontWeight+' '+fs*k+'px '+cs.fontFamily; tx.textBaseline='alphabetic';
  /* each letter where the page put it (kerning, spacing and line breaks included), so the copy lands exactly on the HTML
     wordmark in every browser; canvas letterSpacing and its own kerning differ between engines and made the letters jump */
  const rg=document.createRange(), walk=document.createTreeWalker(mark,NodeFilter.SHOW_TEXT), chars=[];
  for(let tn;(tn=walk.nextNode());) for(let i=0;i<tn.length;i++){ if(!tn.data[i].trim()) continue; rg.setStart(tn,i); rg.setEnd(tn,i+1);
    const q=rg.getBoundingClientRect(); if(q.width) chars.push({c:tn.data[i],x:q.left,top:q.top}); }
  if(!chars.length) return;
  const drop=base-chars[chars.length-1].top;   /* from the top of a letter's box to its baseline */
  const lines=new Set(chars.map(q=>Math.round(q.top))).size;
  const draw=(g,dy)=>chars.forEach(q=>g.fillText(q.c,(q.x-r.left)*k,(q.top+drop-r.top)*k+dy));
  if('letterSpacing' in tx) tx.letterSpacing='0px';
  draw(tx,0);
  tex.needsUpdate=true;
  ghost.visible=W<700;
  if(ghost.visible){ if(gc.width!==tc.width||gc.height!==tc.height){ gc.width=tc.width; gc.height=tc.height; gtex.dispose(); }
    gx.clearRect(0,0,gc.width,gc.height); gx.fillStyle=cs.color; gx.font=tx.font; gx.textBaseline='alphabetic'; if('letterSpacing' in gx) gx.letterSpacing='0px';
    const lh=fs*.8*k*lines;
    for(const n of (lines>1?[-2,-1,1,2]:[-3,-2,-1,1,2,3])) draw(gx,n*lh);
    gtex.needsUpdate=true; }
  cy=H/2-((b.top+b.bottom)/2-r.top);
}
function layout(){
  W=hero.clientWidth; H=hero.clientHeight; const narrow=W<700;
  if(!ratio) ratio=Math.min(devicePixelRatio||1,1.5);   /* a starting point; the benchmark below picks the real value */
  renderer.setPixelRatio(ratio); renderer.setSize(W,H,false);
  cam.aspect=W/H; cam.fov=30; D=(H/2)/Math.tan(THREE.MathUtils.degToRad(15)); cam.position.set(0,0,D); cam.lookAt(0,0,0); cam.far=D*4; cam.updateProjectionMatrix();
  plane.scale.set(W,H,1); ghost.scale.set(W,H,1); drawMark();
  od=Math.min(1.5,devicePixelRatio||1); ov.width=Math.round(W*od); ov.height=Math.round(H*od); ox.setTransform(od,0,0,od,0,0);
  const S=narrow?W*.47:Math.min(W*.23,H*.44);
  /* phones: bigger objects stacked on a diagonal, one above the wordmark and one below, in the taller wordmark area */
  /* where the right object goes so that its lower edge reaches just past the top of the buttons: they sit in front of it.
     Measured on the page, so it holds on any screen; without buttons it stays beside the name */
  const under=(size,z)=>{ const cta=hero.querySelector('.cta'), r=hero.getBoundingClientRect(), k=D/(D-z);
    if(!cta) return [.2*W,cy-.05*H];
    const c=cta.getBoundingClientRect(), bottom=c.top-r.top+c.height*.3, x=Math.max(W*.68,c.left-r.left+c.width*.4);
    return [(x-W/2)/k,Math.min(cy-.05*H,(H/2-bottom)/k+size*.52)]; };
  const spots=narrow
    ? [[-.17*W,cy+S*.45,90,.95],[.18*W,cy-S*.78,150,1]]
    : [[-.22*W,cy-.07*H,140,1],[...under(S*1.05,230),230,1.05]];
  mat.attenuationDistance=S*.9;   /* world units: the light path through the glass is measured after scaling */
  objs.forEach((b,i)=>{ const [x,y,z,s]=spots[i]; b.home.set(x,y,z); b.size=S*s; b.m.scale.setScalar(b.size/2);
    if(b.born===Infinity) b.p.set(x,y-H*.7,z); });
}

/* cursor: in scene units, origin at the hero centre */
const ptr={x:0,y:0,vx:0,vy:0,on:false};
addEventListener('pointermove',e=>{ if(!vis){ ptr.on=false; return; } const r=cv.getBoundingClientRect(); const x=e.clientX-r.left-W/2, y=H/2-(e.clientY-r.top);
  ptr.vx=x-ptr.x; ptr.vy=y-ptr.y; ptr.x=x; ptr.y=y; ptr.on=e.clientY>r.top&&e.clientY<r.bottom; wake(); },{passive:true});

hero.addEventListener('click',e=>{ if(e.target.closest('a,button,input,label')) return; const r=cv.getBoundingClientRect();
  /* a click only spins the object: the hero is for playing with, the page stays where it is */
  const i=hit(e.clientX-r.left-W/2,H/2-(e.clientY-r.top)); if(i<0) return;
  const b=objs[i]; b.flip={t0:performance.now(),axis:Math.random()<.5?'x':'y',done:0}; wake(); });
const tmp=new V(); let t=0, last=0, raf=0, vis=false;
/* tracking overlay (a 2D canvas over the scene): tracked vertices with boxes and live readouts, curves between
   the two objects, a few vertices tied into polygons, and lines from the cursor to the object under it.
   It is reshuffled several times a second, the way a tracker hunts for features. */
const ov=document.createElement('canvas'); ov.className='glass-ov'; ov.setAttribute('aria-hidden','true'); cv.after(ov);
const ox=ov.getContext('2d'); let od=1;
const pick=(g,n)=>{ const p=g.attributes.position, out=[]; for(let i=0;i<n;i++){ const j=(Math.random()*p.count)|0; out.push(new V(p.getX(j),p.getY(j),p.getZ(j))); } return out; };
objs.forEach(b=>{ b.pts=pick(b.m.geometry,46); b.scr=b.pts.map(()=>({x:0,y:0})); });
const pw=new V(); let links=[], polys=[], boxes=[], anchors=[], nextShuffle=0;
const rnd=n=>(Math.random()*n)|0, pt=()=>{ const i=rnd(objs.length); return [i,rnd(objs[i].pts.length)]; };
function shuffle(){
  const keep=l=>l.filter(()=>Math.random()<.55);
  /* links fan out from a few anchor points, so they read as bundles rather than a tangle */
  if(!anchors.length||Math.random()<.35) anchors=[0,1,2].map(()=>[rnd(2),rnd(objs[0].pts.length)]);
  links=keep(links); while(links.length<(W<700?9:16)){ const a=anchors[rnd(anchors.length)], o2=1-a[0]; links.push({a,b:[o2,rnd(objs[o2].pts.length)],bend:(Math.random()-.5)*.35}); }
  polys=keep(polys); while(polys.length<5){ const [i,j]=pt(), P=objs[i].pts, near=P.map((q,k)=>[q.distanceTo(P[j]),k]).sort((x,y)=>x[0]-y[0]); polys.push([i,j,near[1][1],near[2][1]]); }
  boxes=keep(boxes); while(boxes.length<(W<700?3:5)){ const [i,j]=pt(); boxes.push({i,j,w:14+rnd(46),h:10+rnd(30),lab:Math.random()<.7,id:'TRK_'+String(rnd(99)).padStart(2,'0')}); }
}
function drawOverlay(T){
  ox.clearRect(0,0,W,H); if(!objs.some(b=>b.m.visible)) return;
  if(T>nextShuffle){ shuffle(); nextShuffle=T+(reduce?1500+Math.random()*1000:90+Math.random()*160); }
  objs.forEach(b=>{ if(!b.m.visible) return; b.m.updateMatrixWorld();
    b.pts.forEach((q,k)=>{ pw.copy(q).applyMatrix4(b.m.matrixWorld).project(cam); b.scr[k].x=(pw.x*.5+.5)*W; b.scr[k].y=(-pw.y*.5+.5)*H; }); });
  const S=(i,j)=>objs[i].scr[j];
  ox.lineWidth=.75; ox.strokeStyle='rgba(0,0,0,.5)'; ox.fillStyle='#000';
  /* points */
  objs.forEach(b=>{ if(b.m.visible) b.scr.forEach(p=>ox.fillRect(p.x-1,p.y-1,2,2)); });
  /* curves between the objects */
  ox.beginPath();
  links.forEach(({a,b,bend})=>{ const p=S(...a), q=S(...b), mx=(p.x+q.x)/2, my=(p.y+q.y)/2, dx=q.x-p.x, dy=q.y-p.y;
    ox.moveTo(p.x,p.y); ox.quadraticCurveTo(mx-dy*bend,my+dx*bend,q.x,q.y); });
  /* polygons on the surface */
  polys.forEach(([i,a,b,c])=>{ const p=S(i,a), q=S(i,b), r=S(i,c); ox.moveTo(p.x,p.y); ox.lineTo(q.x,q.y); ox.lineTo(r.x,r.y); ox.closePath(); });
  /* the cursor is tracked too: lines to the object it is over */
  if(ptr.on&&!touch){ const cx=W/2+ptr.x, cy2=H/2-ptr.y; let best=-1, bd=1e9;
    objs.forEach((b,i)=>{ const d=Math.hypot(b.sx-ptr.x,b.sy-ptr.y); if(d<b.r*2.2&&d<bd){ bd=d; best=i; } });
    if(best>=0) for(let k=0;k<7;k++){ const p=objs[best].scr[(k*5+((T/120)|0))%objs[best].pts.length]; ox.moveTo(cx,cy2); ox.bezierCurveTo(cx,cy2+40,p.x,p.y-40,p.x,p.y); }
    if(best>=0){ ox.strokeRect(cx-9,cy2-9,18,18); ox.font='9px ui-monospace,SFMono-Regular,Menlo,monospace'; ox.fillText('x '+Math.round(cx)+'  y '+Math.round(cy2),cx+13,cy2-11); } }
  ox.stroke();
  /* boxes with live readouts */
  ox.font='9px ui-monospace,SFMono-Regular,Menlo,monospace'; ox.strokeStyle='rgba(0,0,0,.8)';
  boxes.forEach(({i,j,w,h,lab,id})=>{ if(!objs[i].m.visible) return; const p=S(i,j); ox.strokeRect(p.x-w/2,p.y-h/2,w,h);
    if(lab){ ox.fillText(id,p.x+w/2+4,p.y-h/2+7); if(W>=700) ox.fillText((p.x/W).toFixed(3)+' '+(p.y/H).toFixed(3),p.x+w/2+4,p.y-h/2+17); } });
}
let hover=-1;
const hit=(x,y)=>{ let best=-1, bd=1e9; objs.forEach((b,i)=>{ if(!b.m.visible) return; const d=Math.hypot(b.sx-x,b.sy-y); if(d<b.r&&d<bd){ bd=d; best=i; } }); return best; };
function step(dt){
  t+=dt; const T=performance.now();
  const h=ptr.on&&!touch?hit(ptr.x,ptr.y):-1; if(h!==hover){ hover=h; hero.style.cursor=h<0?'':'pointer'; }
  cam.position.x+=((ptr.on?ptr.x*.05:0)-cam.position.x)*Math.min(1,dt*2.5); cam.position.y+=((ptr.on?ptr.y*.05:0)-cam.position.y)*Math.min(1,dt*2.5); cam.lookAt(0,0,0);
  objs.forEach((b,i)=>{
    const live=T>b.born; b.m.visible=live; const grow=Math.min(1,Math.max(0,(T-b.born)/900)), e=1-Math.pow(1-grow,3);
    b.m.scale.setScalar(b.size/2*(.6+.4*e));
    tmp.set(b.home.x+Math.sin(t*.35+i*2)*W*.012,b.home.y+Math.cos(t*.3+i*1.3)*H*.02,b.home.z);
    if(live){ b.v.x+=((tmp.x-b.p.x)*5-b.v.x*2.6)*dt; b.v.y+=((tmp.y-b.p.y)*5-b.v.y*2.6)*dt; b.v.z+=((tmp.z-b.p.z)*5-b.v.z*2.6)*dt; }
    /* a quick swipe knocks an object aside and spins it; a slow cursor can rest on it */
    const k=D/(D-b.p.z); b.sx=b.p.x*k; b.sy=b.p.y*k; b.r=b.size*.5*k;
    if(ptr.on){ const dx=b.sx-ptr.x, dy=b.sy-ptr.y, dist=Math.hypot(dx,dy), R=b.size*.85, sp=Math.min(1,Math.hypot(ptr.vx,ptr.vy)/28);
      if(dist<R&&dist>1&&sp>.15){ const f=(1-dist/R)**2*5200*sp; b.v.x+=dx/dist*f*dt; b.v.y+=dy/dist*f*dt;
        b.w.y+=ptr.vx*.0009; b.w.x-=ptr.vy*.0009; } }
    b.p.addScaledVector(b.v,dt);
    const hs=i===hover?1.08:1; b.hs=(b.hs||1)+(hs-(b.hs||1))*Math.min(1,dt*8); b.m.scale.multiplyScalar(b.hs); place(b);
    if(live){ const tg=tags[i], tw=tg._w||(tg._w=tg.offsetWidth), cl=(v,a,z)=>Math.max(a,Math.min(z,v));
      /* beside the object with a mouse, under it on touch screens; never off the edge or under the header */
      /* phones: beside the object, on its open side (the top one's right, the bottom one's left), clear of the wordmark */
      const x=touch?(i?W/2+b.sx-b.r*.62-tw:W/2+b.sx+b.r*.62):W/2+b.sx+b.r*.55, y=touch?H/2-b.sy-14:H/2-b.sy-b.r*.8;
      tg.style.transform='translate('+cl(x,8,W-tw-8).toFixed(1)+'px,'+cl(y,76,H-48).toFixed(1)+'px)'; }
    tags[i].classList.toggle('on',live&&(touch||i===hover));
    b.w.lerp(b.base,Math.min(1,dt*.8));
    b.m.rotation.x+=b.w.x*dt*calm; b.m.rotation.y+=b.w.y*dt*calm; b.m.rotation.z+=b.w.z*dt*calm;
    if(b.flip){ const p=Math.min(1,(T-b.flip.t0)/650), e2=1-Math.pow(1-p,4), a=Math.PI*2*e2;   /* one full turn, fast out, soft stop */
      b.m.rotation[b.flip.axis]+=a-b.flip.done; b.flip.done=a; if(p>=1) b.flip=null; }
  });
  ptr.vx*=.5; ptr.vy*=.5;
}
/* quality governor: if frames keep running late, render fewer pixels, then drop the dispersion,
   and as a last resort hand the hero back to the plain wordmark */
let slow=0, ema=1/60, dead=false, crawl=0;
function quit(why){ hero.dataset.gl='fallback:'+(why||'slow'); dead=true; vis=false; cv.classList.remove('on'); ov.classList.remove('on'); tags.forEach(t=>t.remove()); hero.style.cursor=''; }
const preUp=()=>{ const p=document.getElementById('pre'); return !!p&&!p.classList.contains('gone'); };
function govern(raw){ if(raw>1||preUp()) return;   /* a pause (tab switch, sleep), not a slow frame; nor frames slowed by the preloader's own animation */
  /* frames this slow (under ~6 fps) mean the device can't run it at all: don't wait for the gradual steps below */
  if(raw>.16){ if(++crawl>=4){ quit('crawl'); return; } } else crawl=0;
  ema+=(Math.min(raw,.5)-ema)*.1;
  if(ema<=1/40){ slow=0; return; }
  if(++slow<12) return; slow=0; ema=1/60;
  if(ratio>.75){ ratio=Math.max(.75,+(ratio-.25).toFixed(2)); renderer.setPixelRatio(ratio); renderer.setSize(W,H,false); }
  else if(mat.dispersion){ mat.dispersion=0; mat.needsUpdate=true; }
  else quit(); }
const menuOpen=()=>document.documentElement.classList.contains('m-open');
/* while the menu is open the scene holds still: its blurred backdrop had to be recomputed over a moving scene every frame,
   which made opening and closing stutter. It picks up again once the menu has finished closing. */
new MutationObserver(()=>{ if(!menuOpen()) setTimeout(()=>{ if(!menuOpen()) wake(); },450); }).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
function frame(now){ raf=0; window.__glFrames=(window.__glFrames||0)+1; if(dead) return; if(menuOpen()) return; const raw=Math.max(0,(now-last)/1000); govern(raw); step(Math.min(.05,raw)); last=now; renderer.render(scene,cam); drawOverlay(now); if(vis) raf=requestAnimationFrame(frame); }
/* nothing is drawn while the preloader covers the hero: its own animation gets the whole frame */
const covered=()=>{ const p=document.getElementById('pre'); return !!p&&!p.matches('.gone,.out'); };
function wake(){ if(!raf&&vis&&!dead&&!covered()){ last=performance.now(); raf=requestAnimationFrame(frame); } }

await Promise.race([document.fonts?document.fonts.load('400 1em "Golos Text"').catch(()=>{}):0,new Promise(r=>setTimeout(r,3000))]);
await new Promise(r=>{ requestAnimationFrame(()=>requestAnimationFrame(r)); setTimeout(r,120); });   // after the page has fitted the wordmark (rAF alone stalls in a background tab)
/* the quality test below blocks the page for a moment, so with a preloader it waits for the still screen with the name:
   run any earlier it made the preloader's animation stutter */
{ const p=document.getElementById('pre'), still=()=>p.matches('.p-lg,.out,.gone');
  if(p&&!still()) await new Promise(r=>{ const mo=new MutationObserver(()=>{ if(still()){ mo.disconnect(); r(); } }); mo.observe(p,{attributes:true,attributeFilter:['class']}); }); }
layout();
/* fit the scene to this GPU before anyone sees it: compile off the main thread where the browser can, time a few
   frames at 1x, then pick the densest pixel ratio that stays within budget. A GPU that can't manage even the lightest
   setting keeps the plain wordmark. */
{ const gl=renderer.getContext(), px=new Uint8Array(4), sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  objs.forEach(b=>{ b.m.visible=true; b.p.copy(b.home); place(b); });
  const compile=async()=>{ try{ await renderer.compileAsync(scene,cam); }catch(_){} };
  /* two warm-up frames (they may still include shader compilation), then the best of three batches of four:
     frames are pipelined in real use, so a batch matches what the viewer gets better than one frame at a time */
  const cost=q=>{ renderer.setPixelRatio(q); renderer.setSize(W,H,false); for(let i=0;i<2;i++){ renderer.render(scene,cam); sync(); }
    let best=1e9; for(let k=0;k<3;k++){ const t0=performance.now(); for(let i=0;i<4;i++) renderer.render(scene,cam); sync(); best=Math.min(best,(performance.now()-t0)/4); }
    return best; };
  await compile(); let c1=touch?0:cost(1);
  if(!touch&&c1>9){ mat.dispersion=0; mat.needsUpdate=true; await compile(); c1=cost(1); }
  /* never denser than 1.5, nor more than ~3 million pixels a frame: on Retina laptops 2x cost far more than it showed (the
     wordmark is HTML and stays sharp either way). The budget leaves room for the rest of the page */
  const cap=Math.min(devicePixelRatio||1,1.5,Math.max(1,Math.sqrt(3e6/(W*H)))), budget=W<700?9:7;
  ratio=touch?Math.min(devicePixelRatio||1,1.5):[1.5,1.25,1,.75].find(q=>q<=cap&&c1*q*q<=budget)||(c1<40?.75:0);
  if(!ratio){ quit('weak-gpu'); renderer.dispose(); return; }
  renderer.setPixelRatio(ratio); renderer.setSize(W,H,false); hero.dataset.gl=(reduce?'calm ':'run ')+'x'+ratio+(mat.dispersion?'':' no-dispersion');
  objs.forEach(b=>{ b.m.visible=false; b.sh.visible=false; b.p.set(b.home.x,b.home.y-H*.7,b.home.z); }); }
/* the objects fly in once the preloader has lifted, so the entrance is actually seen */
const pre=document.getElementById('pre');
const launch=()=>{ const T=performance.now(); objs.forEach((b,i)=>{ b.born=T+160+220*i; if(reduce){ b.born=0; b.p.copy(b.home); b.m.visible=true; place(b); } }); wake(); if(reduce){ renderer.render(scene,cam); drawOverlay(performance.now()); } };
if(!pre||pre.matches('.gone,.out')) launch();
else new MutationObserver((_,mo)=>{ if(pre.matches('.gone,.out')){ mo.disconnect(); launch(); } }).observe(pre,{attributes:true,attributeFilter:['class']});
renderer.render(scene,cam); cv.classList.add('on'); ov.classList.add('on');
/* resizing the canvas clears it: draw again in the same callback, or the glass blinks until the next frame */
let lastW=0; new ResizeObserver(()=>{ const w=hero.clientWidth, h=hero.clientHeight; if(w===lastW&&Math.abs(h-H)<2) return; lastW=w; layout(); renderer.render(scene,cam); drawOverlay(performance.now()); }).observe(hero);
document.fonts&&document.fonts.addEventListener('loadingdone',()=>setTimeout(()=>{ if(!dead){ layout(); if(!raf){ renderer.render(scene,cam); drawOverlay(performance.now()); } } },0));   /* the page refits the wordmark first */
new IntersectionObserver(es=>{ vis=es[es.length-1].isIntersecting; wake(); }).observe(hero);   /* the latest entry: a reload can batch 'restored scroll, off screen' with 'scrolled back to top' */
/* if the GPU drops the context (sleep, driver reset) fall back to the plain wordmark */
cv.addEventListener('webglcontextlost',()=>{ hero.dataset.gl='fallback:context-lost'; vis=false; cv.classList.remove('on'); ov.classList.remove('on'); tags.forEach(t=>t.remove()); hero.style.cursor=''; });
})();
