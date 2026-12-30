// Path builders shared by every part. Coordinates live in one 600×900 doll space centered on x=300.
export const CX = 300
export const n = v => Math.round(v*10)/10
export const pt = (x,y) => n(x)+' '+n(y)

// Right-half outline → closed symmetric path. Commands use offsets from the center line.
export function half(cmds) {
  const out=[], back=[]
  let prev=null
  for (const [op,...v] of cmds) {
    const p=[]
    for (let i=0;i<v.length;i+=2) p.push([v[i],v[i+1]])
    out.push(op+p.map(([x,y])=>pt(CX+x,y)).join(' '))
    if (op==='M') { prev=p[0]; continue }
    const rev=[...p.slice(0,-1).reverse(),prev]
    back.unshift(op+rev.map(([x,y])=>pt(CX-x,y)).join(' '))
    prev=p.at(-1)
  }
  return out.join('')+'L'+pt(CX-prev[0],prev[1])+back.join('')+'Z'
}

// Smooth curve through points.
export function through(p, close=false) {
  if (p.length<3) return 'M'+p.map(q=>pt(...q)).join('L')
  let d='M'+pt(...p[0])
  for (let i=1;i<p.length-1;i++) {
    const m = i===p.length-2 ? p[i+1] : [(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2]
    d+='Q'+pt(...p[i])+' '+pt(...m)
  }
  return d+(close?'Z':'')
}

function spline(p, steps=30) {
  const at=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
  const pts=[], q=[p[0],...p,p.at(-1)], seg=p.length-1
  for (let i=0;i<=steps;i++) {
    const u=Math.min(seg-1e-9,i/steps*seg), k=Math.floor(u), t=u-k
    pts.push([0,1].map(j=>at(q[k][j],q[k+1][j],q[k+2][j],q[k+3][j],t)))
  }
  return pts
}

// A limb, sleeve or lock of hair: a curve with a width that changes along it.
// The inner edge of a sharply bent limb runs back over itself. This cuts each such loop off at the crossing.
export function untangle(points) {
  const p=points.slice(), side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  for (let i=0;i<p.length-3;i++) for (let j=p.length-2;j>i+1;j--) {
    const a=p[i],b=p[i+1],c=p[j],d=p[j+1], u=side(c,d,a), v=side(c,d,b)
    if (u*v<0&&side(a,b,c)*side(a,b,d)<0) { const k=u/(u-v); p.splice(i+1,j-i,[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]); break }
  }
  return p
}

export class Strip {
  constructor(points, steps=36) {
    const raw=spline(points,steps), len=[0]
    for (let i=1;i<raw.length;i++) len.push(len[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]))
    Object.assign(this,{raw,len,total:len.at(-1)})
  }
  at(t) {
    const {raw,len,total}=this
    if (t<0 || t>1) {
      const e=this.at(t<0?0:1), over=(t<0?t:t-1)*total
      return {x:e.x+e.dx*over,y:e.y+e.dy*over,dx:e.dx,dy:e.dy,angle:e.angle}
    }
    const s=t*total
    let i=1
    while (i<len.length-1 && len[i]<s) i++
    const k=(s-len[i-1])/((len[i]-len[i-1])||1), a=raw[i-1], b=raw[i]
    const p=raw[Math.max(0,i-2)], q=raw[Math.min(raw.length-1,i+1)], d=Math.hypot(q[0]-p[0],q[1]-p[1])||1
    const dx=(q[0]-p[0])/d, dy=(q[1]-p[1])/d
    return {x:a[0]+(b[0]-a[0])*k,y:a[1]+(b[1]-a[1])*k,dx,dy,angle:Math.atan2(dy,dx)*180/Math.PI}
  }
  side(t,w) { const p=this.at(t); return [p.x-p.dy*w,p.y+p.dx*w] }
  // width: number or t→half width, t runs 0..1 over the drawn part.
  path(width, t0=0, t1=1, {round=false,point=false,steps=16}={}) {
    const w=typeof width==='function'?width:()=>width, a=[], b=[]
    for (let i=0;i<=steps;i++) {
      const u=i/steps, t=t0+(t1-t0)*u
      a.push(this.side(t,w(u)))
      b.push(this.side(t,-w(u)))
    }
    const e=this.at(t1), r=w(1)
    const cap = point ? 'L'+pt(e.x,e.y)+'L' : round ? 'Q'+pt(e.x+e.dx*r*1.5-e.dy*r*.7,e.y+e.dy*r*1.5+e.dx*r*.7)+' '+pt(e.x+e.dx*r*1.15,e.y+e.dy*r*1.15)
      +'Q'+pt(e.x+e.dx*r*1.5+e.dy*r*.7,e.y+e.dy*r*1.5-e.dx*r*.7)+' ' : 'L'
    return through(untangle(a))+cap+through(untangle(b).reverse()).slice(1)+'Z'
  }
  // Set-in limb: starts on the armhole seam instead of a square end, so shoulders stay round.
  setIn(s, w, t1, tip, pit, steps=20) {
    const f=typeof w==='function'?w:()=>w, i0=Math.min(.24,t1*.62), o0=Math.min(.12,t1*.4)
    let out=[tip], inn=[pit]
    for (let i=0;i<=steps;i++) {
      const u=i/steps, a=o0+(t1-o0)*u, b=i0+(t1-i0)*u
      out.push(this.side(a,-s*f(a/t1)))
      inn.push(this.side(b,s*f(b/t1)))
    }
    out=untangle(out); inn=untangle(inn)
    return {out,inn,d:through(out)+'L'+through(inn.slice().reverse()).slice(1)+`Q${pt((tip[0]+pit[0])/2-s*8,(tip[1]+pit[1])/2+2)} ${pt(...tip)}Z`}
  }
  // A band across the strip, e.g. a cuff or a stripe.
  band(w, t, size, bow=.3) {
    const t1=t+size/this.total, e=this.at((t+t1)/2)
    let a=this.side(t,w), b=this.side(t,-w), c=this.side(t1,-w), d=this.side(t1,w)
    // In a tight bend the two corners on the inside swap places, so they meet halfway instead.
    const meet=(p,q)=>(q[0]-p[0])*e.dx+(q[1]-p[1])*e.dy>0?[p,q]:[[(p[0]+q[0])/2,(p[1]+q[1])/2],[(p[0]+q[0])/2,(p[1]+q[1])/2]]
    ;[a,d]=meet(a,d); [b,c]=meet(b,c)
    const m=this.at(t+bow*size*2/this.total), k=this.at(t1+bow*size*2/this.total)
    return 'M'+pt(...a)+'Q'+pt(m.x,m.y)+' '+pt(...b)+'L'+pt(...c)+'Q'+pt(k.x,k.y)+' '+pt(...d)+'Z'
  }
}

export const shape = (d,fill,stroke,w=2.6,extra='') => `<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}${extra}/>`
export const stroke = (d,c,w=2,extra='') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`
export const dot = (x,y,r,fill,extra='') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${extra}/>`
export const oval = (x,y,rx,ry,fill,extra='') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra}/>`
export const place = (s,x,y,angle=0,scale=1) => `<g transform="translate(${n(x)} ${n(y)})${angle?` rotate(${n(angle)})`:''}${scale===1?'':typeof scale==='number'?` scale(${n(scale*100)/100})`:` scale(${scale.join(' ')})`}">${s}</g>`
export const mirror = s => `<g transform="matrix(-1 0 0 1 600 0)">${s}</g>`
// A clip path is read in the space of whatever points at it, so the copy can use the first one instead of repeating its id.
export const both = s => s+mirror(s.replace(/<clipPath id=.*?<\/clipPath>/g,''))
// The same around 0,0, for parts that are placed afterwards.
export const both0 = s => s+`<g transform="scale(-1 1)">${s}</g>`

// One outline around several overlapping shapes: outlines first, fills on top.
export const union = (list,fill,edge,w=2.6) => list.map(d=>shape(d,edge,edge,w*2)).join('')+list.map(d=>shape(d,fill)).join('')

export function star(x,y,r,k=.46,points=5,turn=-90) {
  let d=''
  for (let i=0;i<points*2;i++) {
    const a=(turn+i*180/points)*Math.PI/180, q=i%2?r*k:r
    d+=(i?'L':'M')+pt(x+Math.cos(a)*q,y+Math.sin(a)*q)
  }
  return d+'Z'
}
export const heart = (x,y,s) => `M${pt(x,y+s*.9)}C${pt(x-s*1.5,y-s*.15)} ${pt(x-s*.75,y-s*1.15)} ${pt(x,y-s*.35)}C${pt(x+s*.75,y-s*1.15)} ${pt(x+s*1.5,y-s*.15)} ${pt(x,y+s*.9)}Z`
export const sparkle = (x,y,r) => `M${pt(x,y-r)}Q${pt(x,y)} ${pt(x+r*.62,y)}Q${pt(x,y)} ${pt(x,y+r)}Q${pt(x,y)} ${pt(x-r*.62,y)}Q${pt(x,y)} ${pt(x,y-r)}Z`
export const rect = (x,y,w,h,r=0) => `M${pt(x+r,y)}h${n(w-2*r)}q${n(r)} 0 ${n(r)} ${n(r)}v${n(h-2*r)}q0 ${n(r)} ${n(-r)} ${n(r)}h${n(-(w-2*r))}q${n(-r)} 0 ${n(-r)} ${n(-r)}v${n(-(h-2*r))}q0 ${n(-r)} ${n(r)} ${n(-r)}Z`
export function flower(x,y,r,fill,core,edge) {
  let s=''
  for (let i=0;i<5;i++) { const a=(i*72-90)*Math.PI/180; s+=dot(x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62,r*.5,fill,edge?` stroke="${edge}" stroke-width="1.6"`:'') }
  return s+dot(x,y,r*.36,core)
}
export function bow(x,y,s,c,edge,shadow,tails=true) {
  const wing=`M0 0C${n(-s*.5)} ${n(-s*.95)} ${n(-s*1.25)} ${n(-s*.75)} ${n(-s*1.2)} ${n(-s*.05)}C${n(-s*1.2)} ${n(s*.62)} ${n(-s*.55)} ${n(s*.6)} 0 0Z`
  const tail=`M0 0C${n(-s*.2)} ${n(s*.5)} ${n(-s*.55)} ${n(s*.95)} ${n(-s*.85)} ${n(s*1.35)}L${n(-s*.4)} ${n(s*1.3)}L${n(-s*.22)} ${n(s*1.6)}C${n(-s*.05)} ${n(s)} ${n(s*.06)} ${n(s*.5)} 0 0Z`
  const w=Math.max(1.6,Math.min(2.6,s*.11))
  const side=(tails?shape(tail,c,edge,w):'')+shape(wing,c,edge,w)+stroke(`M${n(-s*.22)} ${n(-s*.12)}Q${n(-s*.6)} ${n(-s*.2)} ${n(-s*.82)} ${n(-s*.32)}M${n(-s*.24)} ${n(s*.08)}Q${n(-s*.6)} ${n(s*.12)} ${n(-s*.8)} ${n(s*.2)}`,shadow,w*.8)
  return place(side+`<g transform="scale(-1 1)">${side}</g>`+shape(rect(-s*.24,-s*.26,s*.48,s*.52,s*.16),c,edge,w),x,y)
}
// Scalloped or pointed edge from right to left along a hem curve, used by frills.
export function frill(x0,x1,y,depth,count,sag=6) {
  let d=''
  const step=(x1-x0)/count, yy=x=>{ const u=(x-(x0+x1)/2)/((x0-x1)/2); return y+sag*(1-u*u) }
  for (let i=0;i<count;i++) {
    const a=x0+step*i, b=a+step
    d+='Q'+pt((a+b)/2,yy((a+b)/2)+depth*2)+' '+pt(b,yy(b))
  }
  return d
}
