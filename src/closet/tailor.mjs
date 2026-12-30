// Sewing shared by every closet game: cloth with folds, sleeves that follow an arm, and skirts of any size.
import {CX,shape,stroke,half,oval,through,pt,n,sparkle,bow,frill,place} from './shape.mjs'
import {line,shade,lite,crease,lum} from './color.mjs'

// Fill, soft inner shade, folds and outline of one piece of cloth.
export function cloth(g, d, fill, base, {folds='',w=2.6,dim=.17,extra=''}={}) {
  const id=g.id+'k'+(g.n++), dark=lum(base)<.2
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`+shape(d,fill)+`<g clip-path="url(#${id})">${extra}${folds?stroke(folds,crease(base),2,' opacity=".75"'):''}`
    +`<path d="${d}" fill="none" stroke="${dark?'#000':shade(base,.7)}" stroke-width="15" opacity="${dark?.3:dim}" transform="translate(-4 -4)"/>${dark?`<path d="${d}" fill="none" stroke="#fff" stroke-width="6" opacity=".1" transform="translate(4 3)"/>`:''}</g>`+stroke(d,line(base),w)
}

// ---------- sleeves ----------
const V = (ko,en,t1,w,o={}) => ({name:[ko,en],t0:-.07,t1,w,...o})
export const SLEEVES = [
  V('민소매','Sleeveless',0,()=>0),
  V('캡소매','Cap',.2,u=>19-u),
  V('반팔','Short',.38,u=>19+u),
  V('박시한 반팔','Boxy',.5,u=>20+5*u,{fold:1}),
  V('퍼프','Puff',.42,u=>15+19*Math.sin(Math.PI*Math.min(1,u*.9+.06)),{cuff:[15,8]}),
  V('프릴 소매','Flutter',.3,u=>17+15*u,{frill:1}),
  V('칠부','Three-quarter',.72,u=>18-u*2),
  V('긴팔','Long',1,u=>18-4*u,{cuff:[14.5,8]}),
  V('루즈 긴팔','Loose long',1.02,u=>20+1.5*u,{fold:1}),
  V('벌룬','Balloon',.98,u=>16+15*Math.sin(Math.PI*u**1.5),{cuff:[14,11],fold:1}),
  V('나팔 소매','Bell',.98,u=>17-3*u+22*Math.max(0,u-.45)**1.3,{open:1}),
  V('퍼프 긴팔','Juliet',1,u=>u<.42?15+17*Math.sin(Math.PI*(u/.42*.9+.06)):16.5-3*u,{cuff:[14,8]}),
  V('분리 소매','Detached',1,u=>15+9*u,{t0:.36,top:1,open:1}),
  V('오프숄더 퍼프','Off-shoulder puff',.52,u=>14+18*Math.sin(Math.PI*Math.min(1,u*.86+.1)),{t0:.12,cuff:[14,7]}),
  V('접어 올린 소매','Rolled',.46,u=>18.5+u,{roll:1}),
  V('시스루 긴팔','Sheer long',1,u=>17-3*u,{sheer:1,cuff:[13.5,6]}),
  V('배색 래글런','Raglan',1,u=>18-4*u,{contrast:1,cuff:[14.5,8]}),
  V('줄무늬 소매','Striped long',1,u=>18-4*u,{stripes:1}),
  V('한복 소매','Hanbok sleeve',.98,u=>17+17*Math.sin(Math.PI*Math.min(1,u*.86))**1.2,{cuff:[15,12],white:1}),
  V('손등 덮는 소매','Sweater paws',1.16,u=>20-1.5*u,{fold:1,cuff:[18,12]}),
  V('튤립 소매','Tulip',.33,u=>17+12*Math.sin(u*2.3),{frill:1}),
  V('트랙 소매','Track stripes',.63,u=>20-4*u,{stripes:1,cuff:[18,9]}),
  V('비행복 소매','Pilot cuffs',.88,u=>19+6*Math.sin(u*3.1),{cuff:[20,17],contrast:1}),
  V('해파리 소매','Jelly bells',.75,u=>16+16*u**2,{frill:1,sheer:1})
]
// fit: where the armhole sits on this body and how much wider its arms are. The default fits the Debut Closet figure.
const ARMHOLE={tip:[54,387],pit:[52,427],over:[[57,384],[55,432]],wide:1}
export function drawSleeve(g, arm, style, fill, a, b, fore=false, fit=ARMHOLE) {
  if (!style.t1) return ''
  // Short sleeves stop above a bent elbow. Longer ones are drawn as two parts when the forearm folds back over the upper arm.
  const short=style.t1<.6, v=short&&arm.bend<-.3?{...style,t1:Math.min(style.t1,arm.elbow*.86)}:style, fold=!short&&arm.bend<-.6
  const s=arm.strip, main=v.contrast?b:a, f=v.contrast?b:fill, wide=u=>v.w(u)*fit.wide
  const t=u=>v.t0+(v.t1-v.t0)*u
  let extra='', out=''
  if (v.stripes) extra+=[.2,.36,.52,.68,.84].map(u=>shape(s.band(wide(u)+2,t(u),9),b)).join('')
  let folds=''
  if (v.fold||v.w(.5)>22) folds=[.34,.52,.7].map((u,i)=>{ const p=s.side(t(u),arm.s*wide(u)*.95), q=s.side(t(u+.06),arm.s*wide(u)*.2); return `M${pt(...p)}Q${pt((p[0]+q[0])/2,(p[1]+q[1])/2+4)} ${pt(...q)}` }).join('')
  if (v.open) { const e=s.at(v.t1), r=wide(1); out+=place(oval(0,0,4.5,r-1,shade(main,.5),` stroke="${line(main)}" stroke-width="2.2"`),e.x,e.y,e.angle) }
  const cut=fold?arm.elbow+.12:v.t1, upper=fold?u=>wide(u*cut/v.t1):wide
  const seam=v.t0<.1?s.setIn(arm.s,upper,cut,...(v.outer?fit.over:[fit.tip,fit.pit]).map(([x,y])=>[CX+arm.s*x,y])):null
  const d=v.frill?frillSleeve(s,v,wide,seam,arm.s):seam?.d??s.path(fold?u=>wide(u*(cut-v.t0)/(v.t1-v.t0)):wide,v.t0,cut)
  const cover=(d,edge)=>v.sheer?`<g opacity=".55">${cloth(g,d,f,main,{folds,extra,w:edge===d?2.6:0})}</g>`+stroke(edge,line(main),1.8):cloth(g,d,f,main,{folds,extra,w:edge===d?2.6:0})+(edge===d?'':stroke(edge,line(main),2.6))
  if (fore) out=''; else out+=cover(d,d)
  if (fold) {
    const from=arm.elbow+.02, side=(k,t0)=>[...Array(9).keys()].map(i=>{ const t=t0+(v.t1-t0)*i/8; return s.side(t,k*wide((t-Math.max(0,v.t0))/(v.t1-Math.max(0,v.t0)))) }), ring=t=>through(side(1,t))+'L'+through(side(-1,t).reverse()).slice(1)
    out+=cover(ring(from)+'Z',ring(from+.05))
  }
  if (v.cuff) { const c=v.white?'#ffffff':b; out+=shape(s.band(v.cuff[0]*fit.wide+1,v.t1-v.cuff[1]/s.total,v.cuff[1]),c,line(c),2.3) }
  if (v.roll) out+=shape(s.band(21*fit.wide,v.t1-14/s.total,14),lite(main,.3),line(main),2.3)
  if (v.top&&!fore) { const p=s.at(v.t0); out+=shape(s.band(wide(0)+1.5,v.t0-2/s.total,9),b,line(b),2.2)+place(bow(0,0,9,b,line(b),crease(b),false),...s.side(v.t0+.03,-arm.s*10)) }
  return out
}
function frillSleeve(s, v, w, {out:a,inn:b}) {
  const p=a.at(-1), q=b.at(-1), e=s.at(v.t1)
  let d=through(a)
  for (let i=0;i<5;i++) { const m=k=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k], c=m((i+.5)/5), z=m((i+1)/5); d+='Q'+pt(c[0]+e.dx*12,c[1]+e.dy*12)+' '+pt(...z) }
  return d+through([...b].reverse()).replace(/^M/,'L')+'Z'
}

// ---------- skirts ----------
export function skirt(g, o, fill, a, b) {
  const {y0=486,w0=46,y1,w1,style='plain',sag=9,count=9}=o, wy=t=>w0+(w1-w0)*t**.72, hemY=u=>y1+sag*(1-u*u)
  const side=[['M',0,y0+4],['Q',w0*.6,y0+4,w0,y0],['C',w0+(w1-w0)*.42,y0+(y1-y0)*.2,w1*.94,y0+(y1-y0)*.66,w1,y1]]
  const plain=half([...side,['Q',w1*.5,y1+sag*1.6,0,y1+sag*1.6]])
  const rays=(us,k0=.12,k1=1)=>us.map(u=>`M${n(CX+u*(w0+(w1-w0)*k0*.8))} ${n(y0+(y1-y0)*k0)}Q${n(CX+u*w1*.78)} ${n(y0+(y1-y0)*.5)} ${n(CX+u*w1*.96)} ${n(y0+(hemY(u)-y0)*k1)}`).join('')
  if (style==='pleat') {
    let hem='', darks=''
    for (let i=0;i<count;i++) { const u=1-2*i/count, v=1-2*(i+1)/count, m=u-(u-v)*.72
      hem+=`L${pt(CX+m*w1,hemY(m)+5)}L${pt(CX+v*w1,hemY(v))}`
      darks+=`M${pt(CX+m*w0,y0+4)}L${pt(CX+v*w0,y0+4)}L${pt(CX+v*w1,hemY(v)+2)}L${pt(CX+m*w1,hemY(m)+5)}Z` }
    const d=`M${pt(CX-w0,y0)}Q300 ${y0+6} ${pt(CX+w0,y0)}C${pt(CX+w0+(w1-w0)*.42,y0+(y1-y0)*.2)} ${pt(CX+w1*.94,y0+(y1-y0)*.66)} ${pt(CX+w1,y1)}${hem}C${pt(CX-w1*.94,y0+(y1-y0)*.66)} ${pt(CX-w0-(w1-w0)*.42,y0+(y1-y0)*.2)} ${pt(CX-w0,y0)}Z`
    const trim=o.trim?[.8,.88].map(k=>stroke(through([-1,-.6,-.2,.2,.6,1].map(u=>[CX+u*wy(k),y0+(hemY(u)-y0)*k])),b,3.4)).join(''):''
    return cloth(g,d,fill,a,{extra:shape(darks,shade(a,.7),null,0,' opacity=".2"')+trim,dim:.12})
  }
  if (style==='tier'||style==='lolita') {
    const k=o.tiers??3, parts=[]
    for (let i=k-1;i>=0;i--) {
      const s=i/k, e=(i+1)/k, ya=y0+(y1-y0)*s, yb=y0+(y1-y0)*e, wa=i?wy(s)*.97:w0, wb=wy(e), c=style==='lolita'&&i%2?b:a, f=c===a?fill:b
      const d=`M${pt(CX-wa,ya)}Q300 ${n(ya+8)} ${pt(CX+wa,ya)}C${pt(CX+wa+(wb-wa)*.6,ya+(yb-ya)*.3)} ${pt(CX+wb,ya+(yb-ya)*.7)} ${pt(CX+wb,yb)}${frill(CX+wb,CX-wb,yb,6,Math.round(wb/8),sag*e)}C${pt(CX-wb,ya+(yb-ya)*.7)} ${pt(CX-wa-(wb-wa)*.6,ya+(yb-ya)*.3)} ${pt(CX-wa,ya)}Z`
      const lines=[-.75,-.45,-.15,.15,.45,.75].map((u,j)=>`M${pt(CX+u*wa,ya+8)}L${pt(CX+u*wb,ya+(yb-ya)*(j%2?.7:.5))}M${pt(CX+(u+.12)*wb,yb+sag*e*.8)}L${pt(CX+(u+.1)*wb,yb-(yb-ya)*.3)}`).join('')
      parts.push(cloth(g,d,f,c,{folds:lines}))
      if (style==='lolita') parts.push(stroke(through([-1,-.5,0,.5,1].map(u=>[CX+u*wb*.98,yb-5+sag*e*(1-u*u)])),'#fff',2.4,' opacity=".8"'))
    }
    return parts.join('')
  }
  if (style==='tutu') {
    let out=''
    for (let i=4;i>=0;i--) {
      const w=w1*(1-i*.02+(i%2?.05:0)), y=y1+8-i*7, c=i===4?b:lite(a,.12+i*.09), m=13, pts=[]
      for (let j=0;j<=m*2;j++) { const u=1-j/m; pts.push(pt(CX+u*w,y+12*(1-u*u)+(j%2?8:-2))) }
      out+=`<g opacity="${i===4?.9:.74}">${shape(`M${pt(CX-w0,y0)}Q300 ${y0+6} ${pt(CX+w0,y0)}C${pt(CX+w0+(w-w0)*.7,y0+(y-y0)*.15)} ${pt(CX+w*.98,y0+(y-y0)*.6)} ${pts[0]}L${pts.slice(1).join('L')}C${pt(CX-w*.98,y0+(y-y0)*.6)} ${pt(CX-w0-(w-w0)*.7,y0+(y-y0)*.15)} ${pt(CX-w0,y0)}Z`,i===2?fill:c,line(a),1.9)}</g>`
    }
    return out+stroke(rays([-.8,-.5,-.2,.2,.5,.8],.05,.7),crease(a),1.6,' opacity=".5"')+[[-60,.55],[-24,.75],[30,.6],[66,.8],[0,.9]].map(([x,t])=>shape(sparkle(CX+x*w1/110,y0+(y1-y0)*t,6),'#fff',null,0,' opacity=".9"')).join('')
  }
  if (style==='bubble') return cloth(g,half([['M',0,y0+4],['L',w0,y0],['C',w1*1.15,y0+18,w1*1.2,y1-8,w1*.74,y1],['Q',w1*.4,y1+13,0,y1+13]]),fill,a,{folds:rays([-.8,-.5,-.2,.2,.5,.8],.08,.55)+[-.6,-.3,0,.3,.6].map(u=>`M${n(CX+u*w1*.72)} ${n(y1+10-u*u*8)}q${n(u*18)} -14 ${n(u*26)} -26`).join('')})
  if (style==='mermaid') return cloth(g,half([['M',0,y0+4],['L',w0,y0],['C',64,y0+36,65,y0+110,55,y0+166],['C',58,y0+200,w1*.8,y1-40,w1,y1],['Q',w1*.5,y1+18,0,y1+18]]),fill,a,{folds:[-.8,-.5,-.2,.2,.5,.8].map(u=>`M${n(CX+u*40)} ${y0+180}Q${n(CX+u*52)} ${y1-50} ${n(CX+u*w1*.9)} ${y1+8}`).join('')})
  if (style==='wrap') return cloth(g,plain,fill,a,{folds:rays([-.6,.1],.1,1)})+cloth(g,`M${pt(CX-w0,y0)}Q300 ${y0+6} ${pt(CX+w0,y0)}C${pt(CX+w0+(w1-w0)*.42,y0+(y1-y0)*.2)} ${pt(CX+w1*.94,y0+(y1-y0)*.66)} ${pt(CX+w1,y1+6)}C${pt(CX+w1*.5,y1+24)} ${pt(CX+4,y1+4)} ${pt(CX-20,y1-34)}C${pt(CX-34,y0+(y1-y0)*.45)} ${pt(CX-w0,y0+36)} ${pt(CX-w0,y0)}Z`,fill,a,{folds:'M262 500Q300 520 316 590M270 494Q330 520 356 580'})
  if (style==='drape') return cloth(g,`M${pt(CX-w0,y0)}Q300 ${y0+6} ${pt(CX+w0,y0)}C${pt(CX+w1*.8,y0+30)} ${pt(CX+w1,y1+20)} ${pt(CX+w1*1.05,y1+62)}Q${pt(CX+w1*.7,y1+70)} ${pt(CX+w1*.52,y1+36)}Q${pt(CX+w1*.2,y1+40)} ${pt(CX,y1+8)}Q${pt(CX-w1*.5,y1+18)} ${pt(CX-w1,y1-4)}C${pt(CX-w1*.94,y0+(y1-y0)*.6)} ${pt(CX-w0-14,y0+20)} ${pt(CX-w0,y0)}Z`,fill,a,{folds:rays([-.7,-.35,0,.35,.7],.08,.95)})
  const f=style==='tight'?`M${n(CX-w0*.7)} ${y1-6}L${n(CX-w0*.5)} ${y0+40}M${n(CX+w0*.7)} ${y1-6}L${n(CX+w0*.5)} ${y0+40}`:rays([-.72,-.4,-.08,.26,.56,.84],.14,.98)
  return cloth(g,plain,fill,a,{folds:f})
}
