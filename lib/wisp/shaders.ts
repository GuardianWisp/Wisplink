export const vertexShader = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

// Светлая сцена в духе ретро-ОС: сетка, шахматная «прозрачность»,
// пиксельный огонёк за курсором и тонкая разметка прицела.
export const fragmentShader = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 res,pos,vel,click;uniform float t,turb,glow,age,warp,useDom;uniform sampler2D dom;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
 vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;
 float m=min(res.x,res.y);vec2 px=uv*res;vec2 p=(uv-pos)*res/m;
 vec3 ink=vec3(.067,.071,.078),green=vec3(.12,.88,.55),deep=vec3(0.,.46,.29);
 vec3 c=vec3(.957,.961,.965);
 // сетка фона
 float g=max(m*.058,18.);
 vec2 gm=mod(px,g);
 c=mix(c,vec3(.84,.848,.86),max(step(gm.x,1.),step(gm.y,1.)));

 // огонёк собран из квадратных «пикселей»
 float cell=max(floor(m*.022),5.);
 vec2 id=floor(px/cell);
 vec2 cp=((id+.5)*cell/res-pos)*res/m;
 vec2 q=vec2(fbm(cp*3.2+vec2(0,t*.8)),fbm(cp*3.2+vec2(5.2,t)));
 vec2 w=cp+(q-.5)*(.14+turb*.5);
 w+=vel*max(0.,w.y*-1.+.2)*1.4;
 float up=max(0.,-w.y);
 float d=length(vec2(w.x*(1.15+up*2.2),w.y*(w.y<0.?.86:1.25)));
 float lick=fbm(vec2(w.x*7.,w.y*4.+t*2.2)+q*2.);
 float dd=d+(.5-lick)*.26;
 float r=.13+glow*.13;
 float seed=h(id);

 // шахматка вокруг, как прозрачный фон в редакторе
 float board=step(dd,r+.12)*step(seed,.9);
 float chk=mod(id.x+id.y,2.);
 c=mix(c,mix(vec3(.93,.934,.94),vec3(.79,.8,.815),chk),board);
 // зелёное тело: к краю пиксели редеют
 float body=step(dd,r)*step(seed,1.-smoothstep(r*.45,r,dd)*.75);
 c=mix(c,green,body);
 c=mix(c,deep,body*step(.72,fbm(cp*9.-vec2(0,t*1.6))*1.25));
 c=mix(c,vec3(.9,1.,.95),step(dd,r*.28)*step(seed,.8));
 // редкие чёрные искры
 float spark=step(.988,h(id+floor(t*3.)))*step(dd,r+.2)*(1.-body);
 c=mix(c,ink,spark);

 // прицел: круги и перекрестие
 float line=1.3/m;
 float ring=min(abs(length(p)-(r+.15)),abs(length(p)-(r+.27)));
 c=mix(c,ink,(1.-smoothstep(line*.4,line,ring))*.34);
 float cross_=min(abs(p.x),abs(p.y));
 c=mix(c,ink,(1.-smoothstep(line*.4,line,cross_))*.22*step(length(p),r+.36));

 // волна от клика
 vec2 cd=(uv-click)*res/m;
 float rl=length((floor(px/cell)+.5)*cell/m-click*res/m);
 float wave=exp(-pow((rl-age*.9)*16.,2.))*exp(-age*2.2);
 c=mix(c,green,step(.18,wave)*step(seed,.7));

 if(useDom>.5){
  float near=exp(-dot(p,p)*14.);
  vec2 off=(q-.5)*near*.03*warp+normalize(cd+1e-4)*wave*.05*warp;
  off*=m/res;
  float ab=(near*.0009+wave*.006)*warp;
  vec4 a=texture(dom,uv+off+vec2(ab,0)),b=texture(dom,uv+off),z=texture(dom,uv+off-vec2(ab,0));
  // каналы смешиваются по отдельности: так цветная кайма видна и на светлом
  c=vec3(c.r*(1.-a.a)+a.r,c.g*(1.-b.a)+b.g,c.b*(1.-z.a)+z.b);
 }
 o=vec4(c,1);}`;
