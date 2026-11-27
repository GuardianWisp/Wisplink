/** Процедурные формы-заглушки для будущей библиотеки ассетов. */
export type Vec = [number, number, number];
export type Quad = [number, number, number, number];
export type Mesh = { P: Vec[]; F: Quad[] };
export type ShapeId = "knot" | "spool" | "cell" | "crystal";
type Shape = [ShapeId, Mesh];

const grid=(U: number,V: number,f: (u: number, v: number) => Vec): Mesh=>{const P: Vec[]=[],F: Quad[]=[];for(let i=0;i<U;i++)for(let j=0;j<=V;j++)P.push(f(i/U*Math.PI*2,j/V));
 for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j,b=((i+1)%U)*(V+1)+j;F.push([a,b,b+1,a+1])}return{P,F}};
const rev=(prof: number[][],U=36)=>grid(U,prof.length-1,(u,v)=>{const[r,y]=prof[Math.round(v*(prof.length-1))] as [number, number];return[r*Math.cos(u),y,r*Math.sin(u)]});
export const shapes: Shape[] = [
 ['knot',grid(110,10,(u,v)=>{const a=v*Math.PI*2,C=(t: number): Vec=>{const r=.72+.28*Math.cos(3*t);return[r*Math.cos(2*t),.34*Math.sin(3*t),r*Math.sin(2*t)]};
  const c=C(u),d=C(u+.01),T=norm(sub(d,c)),N=norm(cross(T,[0,1,0])),B=cross(T,N);return c.map((x,k)=>x+.17*(Math.cos(a)*N[k]!+Math.sin(a)*B[k]!)) as Vec})],
 ['spool',rev([[.14,-.5],[.82,-.5],[.9,-.4],[.82,-.3],[.42,-.24],[.34,0],[.42,.24],[.82,.3],[.9,.4],[.82,.5],[.14,.5]])],
 ['cell',grid(44,26,(u,v)=>{const a=v*Math.PI,r=.82+.16*Math.sin(5*u)*Math.sin(6*a)*Math.sin(a)+.07*Math.sin(9*a+3*u)*Math.sin(a);return[r*Math.sin(a)*Math.cos(u),r*Math.cos(a),r*Math.sin(a)*Math.sin(u)]})],
 ['crystal',rev([[0,-1.05],[.58,-.45],[.62,.35],[0,1.05]],7)]];
export function sub(a: Vec,b: Vec): Vec{return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
export function cross(a: Vec,b: Vec): Vec{return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
export function norm(a: Vec): Vec{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}

export function renderMesh(
  ctx: CanvasRenderingContext2D,
  mesh: Mesh,
  view: { width: number; height: number; rx: number; ry: number; mode: number }
) {
  const { width, height, rx, ry, mode } = view;
  ctx.clearRect(0, 0, width, height);
  const scale = Math.min(width, height) * 0.34;
  const points = mesh.P.map(([a, b, c]) => {
    const x = a * Math.cos(ry) + c * Math.sin(ry);
    const z = -a * Math.sin(ry) + c * Math.cos(ry);
    const y = b * Math.cos(rx) - z * Math.sin(rx);
    const depth = b * Math.sin(rx) + z * Math.cos(rx);
    const f = 3.6 / (3.6 - depth);
    return { sx: width / 2 + x * scale * f, sy: height / 2 - y * scale * f, v: [x, y, depth] as Vec };
  });

  if (mode === 1) {
    ctx.fillStyle = "#1fe08c";
    for (const p of points) {
      ctx.globalAlpha = Math.max(0.1, Math.min(1, 0.35 + 0.3 * (p.v[2] + 1)));
      ctx.fillRect(p.sx, p.sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    return;
  }

  const ordered = mesh.F
    .map((face) => ({ face, depth: face.reduce((s, i) => s + points[i]!.v[2], 0) }))
    .sort((a, b) => a.depth - b.depth);

  for (const { face } of ordered) {
    ctx.beginPath();
    face.forEach((i, n) => {
      const p = points[i]!;
      if (n) ctx.lineTo(p.sx, p.sy);
      else ctx.moveTo(p.sx, p.sy);
    });
    ctx.closePath();
    ctx.lineWidth = 0.7;
    if (mode === 2) {
      const at = (n: 0 | 1 | 2 | 3) => points[face[n]]!.v;
      const n = norm(cross(sub(at(2), at(0)), sub(at(3), at(1))));
      const light = Math.abs(n[0] * -0.4 + n[1] * 0.55 + n[2] * 0.73);
      ctx.fillStyle = ctx.strokeStyle = `rgb(${8 + light ** 3 * 170},${24 + light * 200},${18 + light * 130})`;
      ctx.fill();
    } else {
      ctx.strokeStyle = "rgba(31,224,140,.55)";
    }
    ctx.stroke();
  }
}
