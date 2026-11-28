export const vertexShader = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

export const fragmentShader = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 res,pos,vel,click;uniform float t,turb,glow,age,warp,useDom;uniform sampler2D dom;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
 vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;
 float m=min(res.x,res.y);vec2 p=(uv-pos)*res/m;
 vec2 q=vec2(fbm(p*3.+vec2(0,t*.9)),fbm(p*3.+vec2(5.2,t*1.1)));
 vec2 w=p+(q-.5)*(.18+turb*.55);
 w+=vel*max(0.,w.y*-1.+.2)*1.4;
 float up=max(0.,-w.y);
 vec2 e=vec2(w.x*(1.15+up*3.2),w.y*(w.y<0.?.46:1.25));
 float d=length(e);
 float lick=fbm(vec2(w.x*7.,w.y*4.+t*2.4)+q*2.);
 float body=smoothstep(.3,.03,d+(.5-lick)*.5);
 float rim=exp(-pow((d-.17+(lick-.5)*.2)*13.,2.));
 float core=exp(-dot(p*vec2(1.2,1.),p*vec2(1.2,1.))*90.);
 float halo=exp(-length(p)*3.2)*.45;
 float veins=pow(max(0.,1.-abs(fbm(uv*3.+q*1.6+t*.04)-.5)*9.),3.)*.13;
 vec3 g=vec3(.12,.88,.55);
 vec3 c=vec3(.039,.039,.043)+g*veins;
 float tongue=smoothstep(.28,.72,lick);
 c+=g*(body*(.2+tongue*1.15)+rim*tongue*1.1+halo*.8)*(.35+glow);
 c+=vec3(.8,1.,.78)*(core*.85+pow(body*lick,4.)*.6)*(.4+glow);
 vec2 cd=(uv-click)*res/m;float rl=length(cd);
 float wave=exp(-pow((rl-age*.9)*16.,2.))*exp(-age*2.2);
 c+=g*wave*.55;
 c=mix(c,1.-exp(-c*1.25),smoothstep(.35,1.1,max(c.r,max(c.g,c.b))));
 c*=1.-.35*pow(length(uv-.5),2.);
 c+=(h(gl_FragCoord.xy+fract(t))-.5)*.035;
 // текст кладём после затемнения и зерна, чтобы они не портили буквы
 if(useDom>.5){
  float near=exp(-dot(p,p)*14.);
  vec2 off=(q-.5)*near*.045*warp+normalize(cd+1e-4)*wave*.05*warp;
  off*=m/res;
  float ab=(near*.0006+wave*.006)*warp;
  vec4 a=texture(dom,uv+off+vec2(ab,0)),b=texture(dom,uv+off),z=texture(dom,uv+off-vec2(ab,0));
  vec3 tx=vec3(a.r,b.g,z.b);float al=max(max(a.a,b.a),z.a);
  c=c*(1.-al)+tx;
 }
 o=vec4(c,1);}`;
