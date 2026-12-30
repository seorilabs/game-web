// Clothes. A top is body × sleeve × collar × trim × cloth, and every piece follows the pose skeleton.
import {CX,Strip,shape,stroke,half,dot,oval,through,pt,n,both,mirror,star,heart,sparkle,flower,bow,frill,rect,place,union} from '../studio/shape.mjs'
import {line,shade,lite,mix,crease,lum} from './color.mjs'
import {barefoot} from './body.mjs'

const GOLD='#f0c24b', SILVER='#d5d9e6'

// Fill, soft inner shade, folds and outline of one piece of cloth.
export function cloth(g, d, fill, base, {folds='',w=2.6,dim=.17,extra=''}={}) {
  const id=g.id+'k'+(g.n++), dark=lum(base)<.2
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`+shape(d,fill)+`<g clip-path="url(#${id})">${extra}${folds?stroke(folds,crease(base),2,' opacity=".75"'):''}`
    +`<path d="${d}" fill="none" stroke="${dark?'#000':shade(base,.7)}" stroke-width="15" opacity="${dark?.3:dim}" transform="translate(-4 -4)"/>${dark?`<path d="${d}" fill="none" stroke="#fff" stroke-width="6" opacity=".1" transform="translate(4 3)"/>`:''}</g>`+stroke(d,line(base),w)
}

// ---------- collars ----------
const crew=[['M',0,392],['C',14,392,22,386,25,377]], vee=[['M',0,428],['L',25,377]], deep=[['M',0,440],['C',10,420,20,398,24,377]]
const wings=(c,k=1)=>both(shape(`M300 ${392+4*k}L322 372Q330 376 334 384L${326+4*k} ${414+4*k}Z`,c,line(c),2.4))
const C = (ko,en,neck,over,extra={}) => ({name:[ko,en],neck,over:over??(()=>''),...extra})
export const COLLARS = [
  C('라운드','Crew neck',crew,(g,a,b)=>stroke('M275 378C278 388 286 393 300 393C314 393 322 388 325 378',b,4)+stroke('M272 380C275 392 284 398 300 398C316 398 325 392 328 380',line(b),1.6)),
  C('깊은 라운드','Scoop neck',[['M',0,420],['C',20,420,30,404,31,379]],(g,a,b)=>stroke('M269 380C270 405 280 421 300 421C320 421 330 405 331 380',b,3.6)),
  C('브이넥','V-neck',vee,(g,a,b)=>stroke('M274 377L300 429L326 377',b,4.4)+stroke('M269 380L300 438L331 380',line(b),1.6)),
  C('스퀘어넥','Square neck',[['M',0,412],['L',30,411],['L',31,379]],(g,a,b)=>stroke('M269 380V411Q300 414 331 411V380',b,4)),
  C('하트넥','Sweetheart',[['M',0,418],['C',6,402,26,400,33,411],['L',33,381]],(g,a,b)=>stroke('M267 411C274 400 294 402 300 418C306 402 326 400 333 411',b,3.6)),
  C('터틀넥','Turtleneck',crew,(g,a)=>cloth(g,'M278 350Q300 357 322 350C322 366 326 374 332 382Q316 398 300 398Q284 398 268 382C274 374 278 366 278 350Z',a,a,{folds:'M281 366Q300 374 319 366'})),
  C('차이나 카라','Mandarin',crew,(g,a,b)=>shape('M280 368Q300 378 320 368L327 382Q316 394 303 395L300 386L297 395Q284 394 273 382Z',b,line(b),2.2)),
  C('셔츠 카라','Shirt collar',deep,(g,a,b)=>wings(b)),
  C('둥근 카라','Peter Pan',crew,(g,a,b)=>both(shape('M300 393C310 392 320 386 325 374C336 378 342 388 338 400C332 416 306 418 300 393Z',b,line(b),2.3))),
  C('세일러 카라','Sailor',vee,(g,a,b)=>both(shape('M300 434L325 374C340 378 352 384 354 392L350 424C334 432 312 432 300 434Z',b,line(b),2.4)+stroke('M306 428C322 424 334 424 345 419L348 394',lite(b,.85),2.2))+bow(300,438,17,'#e8456b',line('#e8456b'),shade('#e8456b',.3))),
  C('리본 블라우스','Pussy bow',crew,(g,a,b)=>wings(b,0)+bow(300,404,21,b,line(b),crease(b))),
  C('넥타이','Necktie',deep,(g,a,b)=>shape('M293 398H307L311 408L304 414L314 466L300 482L286 466L296 414L289 408Z',b,line(b),2.3)+stroke('M291 440L309 428M288 458L312 442',lite(b,.5),3,' opacity=".7"')+wings('#ffffff')),
  C('러플','Ruffle',crew,(g,a,b)=>[416,402,390].map((y,i)=>shape(`M${270+i*3} ${y-10}${`Q${300} ${y-4} ${330-i*3} ${y-10}`}L${334-i*2} ${y+2}${frill(334-i*2,266+i*2,y+2,5,6,6)}Z`,b,line(b),2)).join('')),
  C('홀터넥','Halter',[['M',0,374],['C',8,374,14,371,18,366]],(g,a,b)=>shape('M281 358Q300 367 319 358V371Q300 380 281 371Z',b,line(b),2.2),{halter:1}),
  C('퍼 카라','Fur collar',vee,(g,a,b)=>union([[-34,384,15],[-28,402,14],[-18,418,13],[-6,432,12],[34,384,15],[28,402,14],[18,418,13],[6,432,12]].map(([x,y,r])=>`M${CX+x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`),lite(b,.3),line(b),2)+both(stroke('M330 380l5 5M322 402l5 4M312 420l4 4',crease(b),1.6))),
  C('레이스 요크','Lace yoke',crew,(g,a,b)=>`<g opacity=".82">${shape('M274 378C278 390 288 394 300 394C312 394 322 390 326 378L351 388C350 402 348 410 346 418'+frill(346,254,416,5,9,10)+'C252 410 250 402 249 388Z',lite(b,.55),line(b),1.8)}</g>`+[...Array(7).keys()].map(i=>dot(264+i*12,404+(i===0||i===6?-4:i===3?4:2),2.2,b)).join('')),
  C('한복 깃','Hanbok collar',[['M',4,434],['L',25,377]],(g,a,b)=>shape('M326 374L339 382L302 446L262 470L256 452L292 434Z',b,line(b),2.3)+shape('M274 374L261 382L290 430L300 418Z',b,line(b),2.3)+shape('M325 374L331 378L296 436L290 432Z','#fff','#b9aec4',1.6)+shape('M275 374L269 378L292 414L298 408Z','#fff','#b9aec4',1.6)),
  C('나비넥타이','Bow tie',deep,(g,a,b)=>wings('#ffffff')+bow(300,400,15,b,line(b),crease(b),false)),
  C('꽃잎 깃','Petal collar',crew,(g,a,b)=>both(shape('M300 394Q318 392 325 374L351 390Q352 408 326 403Q325 427 300 415Z',b,line(b),2))+flower(300,406,10,a,GOLD,line(a))),
  C('트랙 칼라','Track collar',vee,(g,a,b)=>both(stroke('M275 376L300 429',b,8)+stroke('M269 380L295 436',b,3))+dot(300,430,6,SILVER)),
  C('윙 칼라','Wing tips',crew,(g,a,b)=>both(shape('M300 392Q318 388 324 369L349 378L340 390L351 398L326 401L316 416Z',b,line(b),2)+dot(316,401,3,GOLD))),
  C('물결 깃','Wave collar',crew,(g,a,b)=>shape('M264 382Q300 416 336 382L344 397Q334 421 322 411Q312 432 300 417Q285 432 278 411Q266 422 256 397Z',b,line(b),2)+dot(300,408,6,'#fff'))
]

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
function drawSleeve(g, arm, style, fill, a, b, fore=false) {
  if (!style.t1) return ''
  // Short sleeves stop above a bent elbow. Longer ones are drawn as two parts when the forearm folds back over the upper arm.
  const short=style.t1<.6, v=short&&arm.bend<-.3?{...style,t1:Math.min(style.t1,arm.elbow*.86)}:style, fold=!short&&arm.bend<-.6
  const s=arm.strip, main=v.contrast?b:a, f=v.contrast?b:fill, wide=u=>v.w(u)
  const t=u=>v.t0+(v.t1-v.t0)*u
  let extra='', out=''
  if (v.stripes) extra+=[.2,.36,.52,.68,.84].map(u=>shape(s.band(wide(u)+2,t(u),9),b)).join('')
  let folds=''
  if (v.fold||v.w(.5)>22) folds=[.34,.52,.7].map((u,i)=>{ const p=s.side(t(u),arm.s*wide(u)*.95), q=s.side(t(u+.06),arm.s*wide(u)*.2); return `M${pt(...p)}Q${pt((p[0]+q[0])/2,(p[1]+q[1])/2+4)} ${pt(...q)}` }).join('')
  if (v.open) { const e=s.at(v.t1), r=wide(1); out+=place(oval(0,0,4.5,r-1,shade(main,.5),` stroke="${line(main)}" stroke-width="2.2"`),e.x,e.y,e.angle) }
  const cut=fold?arm.elbow+.12:v.t1, upper=fold?u=>wide(u*cut/v.t1):wide
  const seam=v.t0<.1?s.setIn(arm.s,upper,cut,[CX+arm.s*(v.outer?57:54),v.outer?384:387],[CX+arm.s*(v.outer?55:52),v.outer?432:427]):null
  const d=v.frill?frillSleeve(s,v,wide,seam,arm.s):seam?.d??s.path(fold?u=>wide(u*(cut-v.t0)/(v.t1-v.t0)):wide,v.t0,cut)
  const cover=(d,edge)=>v.sheer?`<g opacity=".55">${cloth(g,d,f,main,{folds,extra,w:edge===d?2.6:0})}</g>`+stroke(edge,line(main),1.8):cloth(g,d,f,main,{folds,extra,w:edge===d?2.6:0})+(edge===d?'':stroke(edge,line(main),2.6))
  if (fore) out=''; else out+=cover(d,d)
  if (fold) {
    const from=arm.elbow+.02, side=(k,t0)=>[...Array(9).keys()].map(i=>{ const t=t0+(v.t1-t0)*i/8; return s.side(t,k*wide((t-Math.max(0,v.t0))/(v.t1-Math.max(0,v.t0)))) }), ring=t=>through(side(1,t))+'L'+through(side(-1,t).reverse()).slice(1)
    out+=cover(ring(from)+'Z',ring(from+.05))
  }
  if (v.cuff) { const c=v.white?'#ffffff':b; out+=shape(s.band(v.cuff[0]+1,v.t1-v.cuff[1]/s.total,v.cuff[1]),c,line(c),2.3) }
  if (v.roll) out+=shape(s.band(21,v.t1-14/s.total,14),lite(main,.3),line(main),2.3)
  if (v.top&&!fore) { const p=s.at(v.t0); out+=shape(s.band(v.w(0)+1.5,v.t0-2/s.total,9),b,line(b),2.2)+place(bow(0,0,9,b,line(b),crease(b),false),...s.side(v.t0+.03,-arm.s*10)) }
  return out
}
function frillSleeve(s, v, w, {out:a,inn:b}) {
  const p=a.at(-1), q=b.at(-1), e=s.at(v.t1)
  let d=through(a)
  for (let i=0;i<5;i++) { const m=k=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k], c=m((i+.5)/5), z=m((i+1)/5); d+='Q'+pt(c[0]+e.dx*12,c[1]+e.dy*12)+' '+pt(...z) }
  return d+through([...b].reverse()).replace(/^M/,'L')+'Z'
}

// ---------- bodices ----------
const WIDTH=[[384,54],[416,53],[446,46],[476,42.5],[500,46],[530,55],[560,58],[600,60]]
const wAt=y=>{ let i=1; while(i<WIDTH.length-1&&WIDTH[i][0]<y)i++; const [a,p]=WIDTH[i-1],[b,q]=WIDTH[i]; return p+(q-p)*Math.max(0,Math.min(1,(y-a)/(b-a))) }
function bodice(neck, y1, e, {arm='full',hem='flat',waist=1,flare=0,inside=false}={}) {
  const top=neck.at(-1).slice(-2), out=[]
  if (arm==='tube') out.push(['M',0,408],['C',14,402,32,402,47,411])
  else {
    out.push(...neck)
    if (arm==='tank') out.push(['L',Math.max(top[0]+7,37),383],['C',34,402,38,416,49,424])
    else if (arm==='halter') out.push(['C',24,390,32,410,48,424])
    else out.push(['L',55+e*.35,388],['C',60+e*.5,398,58+e*.6,412,52+e*.8,424])
  }
  // Tucked in: the cloth blouses a little, then closes at the waistband.
  if (inside) return half([...out,['C',50+e*.9,446,48+e*.8,474,44,492],['Q',22,500,0,500]])
  const mid=480, wy=Math.min(y1,mid), hw=wAt(y1)+e+flare
  if (y1>mid) out.push(['C',49+e,444,(42.5+e)*(waist===1?1:1.05),456,42.5+e*(waist===1?.75:1.1),mid],['C',44+e,(mid+y1)/2,hw-2,y1-16,hw,y1])
  else out.push(['C',49+e,440,wAt(wy)+e,wy-12,wAt(wy)+e+flare,wy])
  const w=out.at(-1).at(-2)
  if (hem==='point') out.push(['Q',w*.5,y1+4,0,y1+22])
  else if (hem==='curve') out.push(['C',w*.7,y1+12,w*.3,y1+14,0,y1+12])
  else out.push(['Q',w*.5,y1+7,0,y1+7])
  return half(out)
}
const foldsOf=(y1,e)=>`M${n(346+e)} 440Q${n(334+e*.5)} 450 326 462M${n(254-e)} 440Q${n(266-e*.5)} 450 274 462`+(y1>500?`M${n(CX+wAt(y1)*.6)} ${y1}Q${n(CX+wAt(y1)*.5)} ${y1-24} 330 ${y1-40}M${n(CX-wAt(y1)*.6)} ${y1}Q${n(CX-wAt(y1)*.5)} ${y1-24} 270 ${y1-40}`:'')
const hemBand=(y,w,h,c,sag=7)=>shape(`M${CX-w} ${y}Q300 ${y+sag*2} ${CX+w} ${y}L${CX+w} ${y+h}Q300 ${y+h+sag*2} ${CX-w} ${y+h}Z`,c,line(c),2.2)
const ribs=(y,w,h,c)=>stroke([-.8,-.6,-.4,-.2,0,.2,.4,.6,.8].map(u=>`M${n(CX+w*u)} ${n(y+2+7*(1-u*u))}v${h-2}`).join(''),crease(c),1.5)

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
const band=(y,w,h,c)=>shape(`M${CX-w} ${y}Q300 ${y+8} ${CX+w} ${y}L${CX+w+1} ${y+h}Q300 ${y+h+8} ${CX-w-1} ${y+h}Z`,c,line(c),2.2)

// ---------- pants ----------
function pants(g, o, fill, a, b) {
  const {t1=1,w,cuff}=o, sk=g.sk, legs=[1,-1].map(s=>sk[s].leg.path(w,-.04,t1,{steps:14}))
  const hip=half([['M',0,489],['L',44,486],['C',52,504,59,528,60,552],['L',Math.max(58,w(0)+27),572],['Q',30,590,3,584],['L',0,578]])
  let out=shape(hip,line(a),line(a),5.2)+legs.map(d=>shape(d,line(a),line(a),5.2)).join('')
  out+=legs.map((d,i)=>{ const s=i?-1:1, k=sk[s].leg
    const folds=o.folds===0?'':[.44,.5,.92].filter(t=>t<t1).map(t=>`M${pt(...k.side(t,s*w(t/t1)*.9))}Q${pt(...k.side(t+.02,s*w(t/t1)*.3))} ${pt(...k.side(t+.015,-s*w(t/t1)*.1))}`).join('')
    return cloth(g,d,fill,a,{folds,w:0,dim:.16}) }).join('')
  out+=shape(hip,fill)+stroke('M300 498V560M300 560Q292 556 292 540V500',crease(a),1.9)+stroke('M300 584L301 602',line(a),2.4)
  for (const s of [1,-1]) { const k=sk[s].leg, e=k.at(t1)
    if (cuff) out+=shape(k.band(cuff[0],t1-cuff[1]/k.total,cuff[1]),b,line(b),2.3)
    else if (o.open) out+=place(oval(0,0,3.6,w(1)-1,shade(a,.45)),e.x,e.y,e.angle)
    out+=o.each?.(s,k)??'' }
  return out+(o.waist===0?'':band(484,45,11,o.belt??a))+(o.after?.()??'')
}
const legW=(a,b,k=1)=>t=>a+(b-a)*t**k

const Bt = (ko,en,f,o={}) => ({name:[ko,en],f,...o})
const buckle=(y=490,c=GOLD)=>shape(rect(290,y-2,20,16,4),'none',c,3.4)
export const BOTTOMS = [
  Bt('없음','None',()=>''),
  Bt('테니스 스커트','Tennis skirt',(g,f,a,b)=>skirt(g,{y1:604,w1:98,style:'pleat'},f,a,b)+band(484,45,11,a),{skirt:1,wide:{y1:604,w1:98,style:'pleat'}}),
  Bt('줄 플리츠','Trimmed pleats',(g,f,a,b)=>skirt(g,{y1:612,w1:102,style:'pleat',count:11,trim:1},f,a,b)+band(484,45,11,b),{skirt:1,wide:{y1:612,w1:102,style:'pleat',count:11,trim:1}}),
  Bt('A라인 미니','A-line mini',(g,f,a,b)=>skirt(g,{y1:606,w1:92},f,a,b)+band(484,45,12,b),{skirt:1,wide:{y1:606,w1:92}}),
  Bt('H라인 미니','Pencil mini',(g,f,a,b)=>skirt(g,{y1:606,w1:66,style:'tight'},f,a,b)+band(484,45,12,b)+buckle(),{skirt:1,wide:{y1:606,w1:66,style:'tight'}}),
  Bt('프릴 층층','Tiered frills',(g,f,a,b)=>skirt(g,{y1:614,w1:112,style:'tier'},f,a,b)+band(484,45,10,b),{skirt:1,wide:{y1:614,w1:112,style:'tier'}}),
  Bt('튀튀','Tutu',(g,f,a,b)=>skirt(g,{y1:600,w1:122,style:'tutu'},f,a,b)+band(484,45,12,b),{skirt:1,wide:{y1:600,w1:122,style:'tutu'}}),
  Bt('벌룬 스커트','Bubble',(g,f,a,b)=>skirt(g,{y1:608,w1:86,style:'bubble'},f,a,b)+band(484,45,11,b),{skirt:1,wide:{y1:608,w1:86,style:'bubble'}}),
  Bt('랩 스커트','Wrap',(g,f,a,b)=>skirt(g,{y1:622,w1:94,style:'wrap'},f,a,b)+band(484,45,10,a)+bow(268,494,13,b,line(b),crease(b)),{skirt:1,wide:{y1:622,w1:94,style:'wrap'}}),
  Bt('데님 스커트','Denim skirt',(g,f,a,b)=>skirt(g,{y1:610,w1:82},f,a,b)+stroke('M300 498V622',crease(a),2)+[508,532,556,580,604].map(y=>dot(300,y,3.4,GOLD,' stroke="#8a6420" stroke-width="1.4"')).join('')+both(stroke('M318 500Q322 520 350 518',lite(b,.2),2,' stroke-dasharray="5 4"'))+band(484,45,12,a),{skirt:1,wide:{y1:610,w1:82}}),
  Bt('언밸런스','Asymmetric',(g,f,a,b)=>skirt(g,{y1:606,w1:98,style:'drape'},f,a,b)+band(484,45,11,b),{skirt:1,wide:{y1:606,w1:98,style:'drape'}}),
  Bt('미디 플리츠','Midi pleats',(g,f,a,b)=>skirt(g,{y1:700,w1:108,style:'pleat',count:13},f,a,b)+band(484,45,11,a),{skirt:1,wide:{y1:700,w1:108,style:'pleat',count:13}}),
  Bt('롱 스커트','Maxi',(g,f,a,b)=>skirt(g,{y1:766,w1:122,sag:12},f,a,b)+band(484,45,12,b),{skirt:1,wide:{y1:766,w1:122,sag:12}}),
  Bt('허리치마','Hanbok wrap skirt',(g,f,a,b)=>skirt(g,{y0:470,w0:44,y1:668,w1:116,style:'pleat',count:15},f,a,b)+band(464,43,20,b)+stroke('M328 476C336 510 330 560 336 600M334 478C346 520 342 560 350 610',line(b),8)+stroke('M328 476C336 510 330 560 336 600M334 478C346 520 342 560 350 610',b,4.6)+norigae(328,480),{skirt:1,wide:{y0:470,w0:44,y1:668,w1:116,style:'pleat',count:15}}),
  Bt('핫팬츠','Hot pants',(g,f,a,b)=>pants(g,{t1:.17,w:legW(29,30),belt:b},f,a,b)+buckle()),
  Bt('반바지','Shorts',(g,f,a,b)=>pants(g,{t1:.36,w:legW(29,31),open:1},f,a,b)),
  Bt('농구 반바지','Basketball shorts',(g,f,a,b)=>pants(g,{t1:.47,w:legW(31,35),each:(s,k)=>stroke(through([.02,.16,.3,.45].map(t=>k.side(t,-s*(27+t*8)))),b,5)},f,a,b)),
  Bt('슬랙스','Slacks',(g,f,a,b)=>pants(g,{t1:.97,w:legW(28,21),each:(s,k)=>stroke(through([.1,.4,.7,.95].map(t=>k.side(t,0))),crease(a),1.6,' opacity=".7"'),belt:b},f,a,b)+buckle(490,SILVER),{long:1}),
  Bt('와이드 팬츠','Wide leg',(g,f,a,b)=>pants(g,{t1:1.02,w:legW(30,35),open:1},f,a,b),{long:1}),
  Bt('스키니','Skinny',(g,f,a,b)=>pants(g,{t1:.95,w:legW(27,16.5)},f,a,b),{long:1}),
  Bt('조거 팬츠','Joggers',(g,f,a,b)=>pants(g,{t1:.95,w:t=>30-4*t+4*Math.sin(t*Math.PI),cuff:[17,12]},f,a,b)+stroke('M292 498Q288 516 290 524M308 498Q312 518 309 528',lite(b,.4),3),{long:1}),
  Bt('카고 팬츠','Cargo pants',(g,f,a,b)=>pants(g,{t1:.97,w:t=>30-3*t,cuff:[24,9],each:(s,k)=>{ const p=k.at(.42); return place(shape(rect(-13,-17,26,34,4),a,line(a),2.3)+shape(rect(-15,-19,30,11,3),shade(a,.12),line(a),2.1)+dot(0,-13,2.2,b),p.x+s*15,p.y,p.angle-90) }},f,a,b),{long:1}),
  Bt('나팔바지','Bell bottoms',(g,f,a,b)=>pants(g,{t1:1.03,w:t=>28-15*Math.sin(Math.min(1,t*1.55)*Math.PI/2)+30*Math.max(0,t-.45)**1.15,open:1},f,a,b),{long:1}),
  Bt('멜빵바지','Overalls',(g,f,a,b)=>pants(g,{t1:.9,w:legW(30,25),cuff:[26,12],waist:0,after:()=>both(stroke('M332 446L340 384',line(a),12)+stroke('M332 446L340 384',a,8))+cloth(g,'M264 436Q300 444 336 436L340 500Q300 508 260 500Z',f,a)+shape(rect(282,452,36,30,6),a,line(a),2.1)+both(dot(330,444,4.4,GOLD,' stroke="#8a6420" stroke-width="1.6"'))},f,a,b),{bib:1}),
  Bt('가죽 지퍼 바지','Leather zips',(g,f,a,b)=>pants(g,{t1:.95,w:legW(28,18),belt:b,each:(s,k)=>stroke(through([.5,.62,.74].map(t=>k.side(t,-s*6))),SILVER,3.4,' stroke-dasharray="2 2"')+stroke(through([.06,.3,.6,.9].map(t=>k.side(t,-s*(22-t*9)))),lite(a,.45),3,' opacity=".55"')},f,a,b)+buckle(490,SILVER),{long:1}),
  Bt('찢어진 청바지','Ripped jeans',(g,f,a,b)=>pants(g,{t1:.96,w:legW(30,25),cuff:[26,10],each:(s,k)=>[.34,.52].map((t,i)=>{ const p=k.at(t); return place(shape('M-13 -5L12 -7L14 4L-11 7Z',g.look.skin,line(a),1.6)+stroke('M-12 -1L13 -3M-11 3L13 1','#fff',1.8),p.x+(i?3:-3)*s,p.y,s*4) }).join('')},f,a,b),{long:1}),
  Bt('레깅스','Leggings',(g,f,a,b)=>pants(g,{t1:.93,w:legW(26.5,15.5),folds:0,each:(s,k)=>stroke(through([.02,.25,.5,.75,.92].map(t=>k.side(t,-s*(22-t*10)))),b,5)},f,a,b),{long:1}),
  Bt('바지 위 치마','Skirt over pants',(g,f,a,b)=>pants(g,{t1:1,w:legW(28,30),open:1},b,b,a)+skirt(g,{y1:584,w1:88,style:'pleat'},f,a,b)+band(484,45,11,a),{skirt:1,wide:{y1:584,w1:88,style:'pleat'}}),
  Bt('시스루 오버 스커트','Sheer overskirt',(g,f,a,b)=>pants(g,{t1:.17,w:legW(29,29)},f,a,b)+`<g opacity=".5">${skirt(g,{y1:758,w1:128,sag:12},lite(b,.2),b,b)}</g>`+band(484,45,12,b)+buckle(490,GOLD),{skirt:1,wide:{y1:758,w1:128,sag:12}}),
  Bt('꽃잎 단치마','Petal skirt',(g,f,a,b)=>skirt(g,{y1:632,w1:118,style:'pleat'},f,a,b)+band(482,45,14,b)+[-2,-1,0,1,2].map(x=>flower(300+x*43,621-3*x*x,15,b,GOLD,line(b))).join(''),{skirt:1,wide:{y1:632,w1:118}}),
  Bt('별 옆선 바지','Star track pants',(g,f,a,b)=>pants(g,{t1:.96,w:legW(30,26),cuff:[26,12],each:(s,k)=>stroke(through([.08,.35,.6,.93].map(t=>k.side(t,-s*18))),b,7)+[.22,.46,.7].map(t=>shape(star(...k.side(t,-s*10),11),b,line(b),1.5)).join('')},f,a,b),{long:1}),
  Bt('비행 반바지','Flight shorts',(g,f,a,b)=>pants(g,{t1:.32,w:legW(31,37),cuff:[37,14],each:(s,k)=>{const p=k.at(.19);return place(shape(rect(-18,-14,36,23,4),b,line(b),2)+stroke('M-17 -10L0 2 17 -10',line(b))+dot(0,2,3,GOLD),p.x,p.y)}},f,a,b)),
  Bt('물결 치마','Tide skirt',(g,f,a,b)=>skirt(g,{y1:695,w1:119},f,a,b)+band(482,46,9,b)+[0,1,2].map(i=>place(stroke('M-105 0q17 -19 35 0t35 0t35 0t35 0t35 0t35 0',i===1?lite(b):b,8),300,629+i*23,0,.96+i*.045)).join(''),{skirt:1,wide:{y1:695,w1:119}})
]
function norigae(x,y) { return stroke(`M${x} ${y}v16`,'#b3123c',2.4)+shape(flowerRing(x,y+22,8),'#7fd0b0','#2d7a63',2)+stroke(`M${x-4} ${y+32}v32M${x} ${y+32}v36M${x+4} ${y+32}v32`,'#e0245e',3) }
const flowerRing=(x,y,r)=>star(x,y,r,.8,6)

// ---------- tops and dresses ----------
const knit=(y1,e,c)=>[424,448,472,496,520].filter(y=>y<y1-8).map(y=>`M${n(CX-wAt(y)-e+6)} ${y}Q300 ${y+9} ${n(CX+wAt(y)+e-6)} ${y}`).join('')
const lacing=c=>stroke('M290 424L310 436M310 424L290 436M290 440L310 452M310 440L290 452M290 456L310 468M310 456L290 468',c,2.4)
const Tp = (ko,en,o) => ({name:[ko,en],arm:'full',e:5,y1:520,...o})
export const TOPS = [
  Tp('없음','None',{none:1}),
  Tp('기본 티','Tee',{y1:522}),
  Tp('크롭 티','Crop tee',{y1:462}),
  Tp('박시 티','Oversized tee',{y1:556,e:15,waist:0}),
  Tp('나시','Tank',{y1:516,e:2,arm:'tank'}),
  Tp('크롭 나시','Crop tank',{y1:460,e:2,arm:'tank'}),
  Tp('튜브톱','Tube top',{y1:470,e:2,arm:'tube',over:(g,a,b)=>band(404,46,8,b)}),
  Tp('셔츠','Shirt',{y1:546,e:8,hem:'curve',waist:0,over:(g,a,b)=>stroke('M294 432V556M306 432V556',crease(a),1.6)+[446,472,498,524].map(y=>dot(300,y,2.8,b,` stroke="${line(b)}" stroke-width="1.2"`)).join('')}),
  Tp('니트','Knit',{y1:532,e:11,waist:0,folds:knit,low:(g,a)=>hemBand(526,wAt(530)+11,10,a)+ribs(526,wAt(530)+10,10,a)}),
  Tp('후드티','Hoodie',{y1:540,e:15,waist:0,hood:1,low:(g,a)=>shape('M262 496H338L350 530Q300 540 250 530Z',a,line(a),2.3)+hemBand(534,wAt(540)+14,9,a),over:(g,a,b)=>hoodFront(a,b)}),
  Tp('코르셋','Corset',{loose:1,y1:492,e:0,arm:'tube',hem:'point',over:(g,a,b)=>stroke('M272 412Q276 460 272 500M328 412Q324 460 328 500M286 408V508M314 408V508',crease(a),1.9)+lacing(b)+stroke('M253 411C268 402 286 402 300 408C314 402 332 402 347 411',b,4)}),
  Tp('뷔스티에','Bustier',{y1:472,e:1,arm:'tank',over:(g,a,b)=>shape(`M255 468Q300 480 345 468L348 476${frill(348,252,476,5,9,8)}Z`,b,line(b),2)+stroke('M284 420Q282 446 284 472M316 420Q318 446 316 472',crease(a),1.8)+lacing(b)}),
  Tp('페플럼','Peplum',{loose:1,y1:490,e:2,over:(g,a,b,o,f)=>skirt(g,{y0:484,w0:46,y1:548,w1:84},f,a,b)+band(480,45,9,b)}),
  Tp('랩 블라우스','Wrap blouse',{y1:506,e:5,low:(g,a,b)=>bow(262,488,14,b,line(b),crease(b)),over:(g,a,b)=>stroke('M326 380Q320 430 256 486M286 420Q310 440 340 446M284 440Q312 458 342 462',crease(a),2.2)}),
  Tp('저고리','Jeogori',{loose:1,y1:458,e:7,over:(g,a,b)=>shape('M300 442C294 470 296 510 288 556L306 560C312 512 310 474 312 446Z',b,line(b),2.3)+shape('M306 444C318 470 316 504 328 536L342 528C332 496 330 466 316 442Z',b,line(b),2.3)+shape('M292 436Q306 430 322 440Q318 452 304 452Q292 448 292 436Z',b,line(b),2.3)}),
  Tp('축구 저지','Jersey',{y1:542,e:12,waist:0,low:(g,a,b)=>both(stroke('M351 476Q355 508 366 538M343 476Q346 510 356 540',b,4.4))+hemBand(536,wAt(542)+11,7,b),over:(g,a,b)=>both(stroke('M356 430Q351 452 351 476M348 428Q343 452 343 476',b,4.4))}),
  Tp('니트 조끼','Knit vest',{y1:520,e:7,arm:'tank',folds:knit,shirt:1,low:(g,a,b)=>hemBand(514,wAt(520)+7,9,b),over:(g,a,b)=>stroke('M264 386C266 404 258 418 250 426M336 386C334 404 342 418 350 426',b,5)}),
  Tp('시스루 레이어드','Sheer layer',{y1:520,e:6,sheer:1}),
  Tp('스포츠 브라톱','Sports crop',{y1:452,e:0,arm:'tank',over:(g,a,b)=>band(444,47,11,b)}),
  Tp('A라인 원피스','A-line dress',{y1:490,e:3,dress:{y0:484,w0:46,y1:648,w1:100},over:(g,a,b)=>band(480,45,9,b)}),
  Tp('플레어 미니 원피스','Skater dress',{y1:490,e:2,dress:{y0:484,w0:45,y1:612,w1:112,style:'pleat',count:11}}),
  Tp('튀튀 드레스','Tutu dress',{y1:490,e:0,arm:'tube',dress:{y0:484,w0:45,y1:604,w1:128,style:'tutu'},over:(g,a,b)=>band(480,44,10,b)+both(stroke('M330 406L337 382',b,3.4))+shape(sparkle(276,440,9),'#fff')+shape(sparkle(322,456,7),'#fff')}),
  Tp('셔츠 원피스','Shirt dress',{y1:500,e:9,waist:0,dress:{y0:496,w0:56,y1:640,w1:80},over:(g,a,b)=>stroke('M294 432V652M306 432V652',crease(a),1.6)+[446,472,524,552,580,608].map(y=>dot(300,y,2.8,b,` stroke="${line(b)}" stroke-width="1.2"`)).join('')+band(488,53,11,b)}),
  Tp('멜빵 원피스','Pinafore',{y1:490,e:2,arm:'tank',shirt:1,dress:{y0:484,w0:45,y1:636,w1:98},over:(g,a,b)=>both(dot(334,414,4.4,GOLD,' stroke="#8a6420" stroke-width="1.6"')+shape(rect(322,528,34,34,7),a,line(a),2.1)+stroke('M322 538H356',b,3))+band(480,45,9,b)}),
  Tp('롱 드레스','Maxi dress',{y1:490,e:2,dress:{y0:484,w0:45,y1:772,w1:126,sag:12},over:(g,a,b)=>band(480,45,9,b)}),
  Tp('공주 드레스','Ball gown',{y1:492,e:0,dress:{y0:484,w0:45,y1:768,w1:158,style:'tier',tiers:4,sag:14},over:(g,a,b)=>band(480,44,10,b)+both([0,1,2].map(i=>bow(CX+52+i*24,552+i*66,12,b,line(b),crease(b),false)).join(''))}),
  Tp('머메이드 드레스','Mermaid gown',{y1:492,e:0,dress:{y0:486,w0:44,y1:776,w1:112,style:'mermaid'}}),
  Tp('로리타 드레스','Lolita dress',{y1:490,e:1,dress:{y0:484,w0:45,y1:650,w1:128,style:'lolita',tiers:4},over:(g,a,b)=>lacing('#ffffff')+band(480,44,10,b)+bow(300,488,19,b,line(b),crease(b))}),
  Tp('한복 드레스','Hanbok dress',{y1:446,e:6,dress:{y0:440,w0:47,y1:768,w1:136,style:'pleat',count:17,sag:12,swap:1},over:(g,a,b)=>shape('M300 432C294 470 296 520 286 580L306 584C314 520 312 474 313 436Z',a,line(a),2.3)+shape('M306 434C320 466 320 506 334 548L348 540C336 498 332 460 316 432Z',a,line(a),2.3)+shape('M291 427Q306 420 323 431Q318 444 304 443Q291 439 291 427Z',a,line(a),2.3)+norigae(352,470)}),
  Tp('슬립 원피스','Slip dress',{y1:500,e:2,arm:'tank',dress:{y0:494,w0:48,y1:640,w1:76,style:'plain'},over:(g,a,b)=>shape(`M224 636Q300 660 376 636L378 644${frill(378,222,644,5,12,12)}Z`,b,line(b),2)}),
  Tp('점프수트','Jumpsuit',{y1:492,e:4,suit:1,over:(g,a,b)=>band(480,46,12,b)+buckle(486)}),
  Tp('치어리더','Cheer uniform',{y1:490,e:2,arm:'tank',dress:{y0:484,w0:45,y1:592,w1:98,style:'pleat',count:9,trim:1},over:(g,a,b)=>stroke('M256 440L300 466L344 440',b,8)+stroke('M255 454L300 480L345 454',lite(b,.7),3.4)}),
  Tp('턱시도 드레스','Tuxedo dress',{y1:490,e:3,dress:{y0:484,w0:46,y1:620,w1:92},over:(g,a,b)=>shape('M300 480L278 392L300 398L322 392Z','#fff','#a89db0',2)+[424,444,464].map(y=>dot(300,y,2.6,'#40384a')).join('')+both(shape('M300 482L325 378L342 388L334 424Z',b,line(b),2.3))+band(480,46,10,b)}),
  Tp('인어 비늘 드레스','Scale dress',{y1:492,e:0,arm:'tube',dress:{y0:486,w0:44,y1:700,w1:96,style:'mermaid'},scales:1,over:(g,a,b)=>both(shape('M300 408C314 396 338 398 348 412C344 434 316 438 300 420Z',b,line(b),2.3)+stroke('M306 416L312 402M316 424L326 402M330 428L340 408',crease(b),1.6))}),
  Tp('겹꽃 드레스','Double bloom gown',{y1:490,e:3,dress:{y0:484,w0:46,y1:684,w1:135,style:'lolita',tiers:3},over:(g,a,b)=>both(shape('M300 485Q369 516 391 586Q325 585 300 485Z',b,line(b))+stroke('M308 498Q329 552 380 578',lite(b,.6),3))+band(478,46,12,b)+flower(300,489,20,b,GOLD,line(b))}),
  Tp('번개 유니폼','Bolt jersey',{e:10,y1:548,over:(g,a,b)=>both(shape('M246 397L300 433 300 452 250 423Z',b,line(b),2)+stroke('M256 438L300 464',b,5))}),
  Tp('우편 조끼','Postal vest',{shirt:1,y1:503,over:(g,a,b)=>both(stroke('M271 395L300 426',b,6)+shape(rect(311,443,25,23,3),b,line(a),2)+stroke('M311 448l12 7 13 -7',line(a)))+dot(300,436,3,GOLD)}),
  Tp('진주 무대복','Pearl tunic',{y1:490,e:3,dress:{y0:484,w0:46,y1:637,w1:102,style:'pleat',count:13},over:(g,a,b)=>both(shape('M300 490Q365 498 389 597Q357 588 340 550Q345 590 300 619Z',b,line(b),2)+stroke('M303 491Q347 516 358 552',lite(b),3))+band(478,46,12,b)+[0,1,2,3,4].map(i=>dot(268+i*16,482+Math.sin(i*.78)*6,5,'#fff',' stroke="#b39eb0"')).join('')})
]
function hoodFront(a,b) { return both(shape('M300 408C314 404 326 392 330 372C344 376 352 386 348 398C338 418 316 424 300 420Z',a,line(a),2.4))+stroke('M290 414Q286 436 289 452M310 414Q314 434 311 456',lite(b,.3),3.4)+dot(289,454,3,b)+dot(311,458,3,b) }
const hoodBack = a => shape('M228 392C226 356 262 336 300 336C338 336 374 356 372 392Q300 420 228 392Z',shade(a,.24),line(a),2.6)

// ---------- trims on the chest ----------
const text=(s,x,y,size,c,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="${size}" fill="${c}"${extra}>${s}</text>`
const D = (ko,en,f) => ({name:[ko,en],f})
export const DECOS = [
  D('없음','None',()=>''),
  D('단추 한 줄','Buttons',b=>[424,442,460].map(y=>dot(300,y,3.8,b,` stroke="${line(b)}" stroke-width="1.6"`)+dot(299,y-1,1.1,'#fff')).join('')),
  D('단추 두 줄','Double buttons',b=>both([424,442,460].map(y=>dot(318,y,3.6,b,` stroke="${line(b)}" stroke-width="1.6"`)).join(''))),
  D('큰 리본','Big bow',b=>bow(300,428,25,b,line(b),crease(b))),
  D('리본 세 개','Bow ladder',b=>[422,442,462].map((y,i)=>bow(300,y,13-i*1.6,b,line(b),crease(b),false)).join('')),
  D('하트 프린트','Heart print',b=>shape(heart(300,438,16),b,line(b),2)+oval(291,432,3,4,'#fff',' opacity=".7"')),
  D('별 프린트','Star print',b=>shape(star(300,440,19),b,line(b),2)),
  D('등번호','Jersey number',b=>text('07',300,456,34,b,` stroke="${lum(b)>.6?line(b):'#fff'}" stroke-width="1.6" paint-order="stroke"`)),
  D('로고','Logo',b=>text('DEBUT',300,446,20,b)+stroke('M268 453H332',b,3)),
  D('곰돌이','Teddy print',b=>dot(287,426,6,b,` stroke="${line(b)}" stroke-width="1.6"`)+dot(313,426,6,b,` stroke="${line(b)}" stroke-width="1.6"`)+oval(300,440,18,16,b,` stroke="${line(b)}" stroke-width="1.8"`)+oval(300,445,7,5.4,lite(b,.6))+dot(300,443,2,'#3a2430')+dot(293,436,1.9,'#3a2430')+dot(307,436,1.9,'#3a2430')),
  D('금줄 장식','Military braid',b=>[422,438,454].map(y=>stroke(`M276 ${y}Q300 ${y+7} 324 ${y}`,'#8a6420',5.6)+stroke(`M276 ${y}Q300 ${y+7} 324 ${y}`,GOLD,3.2)+dot(276,y,4,GOLD,' stroke="#8a6420" stroke-width="1.5"')+dot(324,y,4,GOLD,' stroke="#8a6420" stroke-width="1.5"')).join('')),
  D('지퍼','Zipper',b=>stroke('M300 404V478',line(b),5.4)+stroke('M300 404V478',SILVER,3.4,' stroke-dasharray="2.4 2"')+shape(rect(296,428,8,14,3),b,line(b),1.8)),
  D('레이스 가슴단','Lace bib',b=>shape(`M280 404H320L322 462${frill(322,278,462,5,5,3)}Z`,lite(b,.65),line(b),1.8)+[416,432,448].map(y=>dot(290,y,1.8,b)+dot(300,y+4,1.8,b)+dot(310,y,1.8,b)).join('')),
  D('어깨띠','Sash',b=>shape('M262 380L281 376L349 470L345 490Z',b,line(b),2.3)+stroke('M268 384L345 484M277 379L347 474',GOLD,2.2)),
  D('체인','Chains',()=>stroke('M264 412Q300 446 336 412M268 412Q300 466 332 412','#8d93a8',4.4)+stroke('M264 412Q300 446 336 412M268 412Q300 466 332 412','#eef0f8',2.4,' stroke-dasharray="4 3"')+dot(300,440,4.6,SILVER,' stroke="#777d92" stroke-width="1.6"')),
  D('하네스','Harness',b=>stroke('M268 382L282 432L252 470M332 382L318 432L348 470M282 432H318',line(b),8.4)+stroke('M268 382L282 432L252 470M332 382L318 432L348 470M282 432H318',b,5)+`<circle cx="282" cy="432" r="5" fill="none" stroke="${SILVER}" stroke-width="3"/><circle cx="318" cy="432" r="5" fill="none" stroke="${SILVER}" stroke-width="3"/>`),
  D('보석 장식','Rhinestones',b=>[[300,420,5],[284,424,3.6],[316,424,3.6],[270,432,2.8],[330,432,2.8],[300,436,3.4],[290,444,2.6],[310,444,2.6],[300,454,2.6]].map(([x,y,r])=>shape(star(x,y,r*1.5,.62,4),b,'#fff',1.3)).join('')+shape(sparkle(318,412,8),'#fff')),
  D('가슴 주머니','Pocket',b=>shape('M312 424H338V448Q325 456 312 448Z',b,line(b),2)+stroke('M312 430H338',line(b),1.6)),
  D('멜빵','Suspenders',b=>both(stroke('M326 380L324 486',line(b),9)+stroke('M326 380L324 486',b,6)+shape(rect(318,462,12,10,2),GOLD,'#8a6420',1.5))),
  D('번개','Lightning',b=>shape('M306 414L284 446H298L290 472L318 436H303L312 414Z',b,line(b),2)),
  D('꽃 코사지','Corsage',b=>flower(324,416,15,b,'#ffe27a',line(b))+flower(338,430,9,lite(b,.4),'#ffe27a',line(b))+shape('M312 428Q306 440 314 446Q320 438 312 428Z','#6fbf7c','#2d7a46',1.6)),
  D('명찰','Name badge',b=>shape(rect(308,424,34,16,4),'#fff',line(b),1.8)+stroke('M314 432H336',b,3.4)),
  D('응원 배지','Pin badges',b=>dot(272,428,8,b,` stroke="${line(b)}" stroke-width="1.8"`)+shape(heart(272,428,4),'#fff')+dot(284,444,6,'#ffd34d',' stroke="#8a6420" stroke-width="1.6"')+shape(star(284,444,3.8),'#fff')),
  D('꽃줄기','Rose stem',c=>stroke('M290 466Q310 454 303 432M299 453l-11 -6M300 449l11 -9',c,4)+flower(302,430,14,c,GOLD,line(c))),
  D('스피커','Woofer',c=>shape(rect(282,420,36,48,5),c,line(c))+dot(300,450,13,line(c))+dot(300,450,7,lite(c))+dot(300,430,5,'#fff')),
  D('우표 배지','Postage badge',c=>shape(rect(307,414,30,36,3),'#fff',line(c),2,' stroke-dasharray="3 3"')+shape(rect(311,418,22,28),c)+shape(heart(322,432,9),'#fff')),
  D('진주 사슬','Pearl chains',c=>both(stroke('M300 434Q318 469 340 420',c,3)+[0,1,2,3,4,5].map(i=>dot(300+7*i,434+14*Math.sin(i*.6)-i*2,4,'#fff',' stroke="'+line(c)+'"')).join(''))+shape(star(300,432,10),c,line(c)))
]

// Overalls always go over the top; a peplum, a corset or a jeogori always stays outside.
export const tucked = look => { const t=TOPS[look.top], b=BOTTOMS[look.bottom]; return !!look.bottom&&!t.dress&&!t.suit&&(!!b.bib||(!!look.tuck&&!t.loose)) }
// Whether tucking changes anything on these clothes.
export const tuckable = look => { const t=TOPS[look.top]; return !!look.top&&!!look.bottom&&!t.dress&&!t.suit&&!t.loose&&!BOTTOMS[look.bottom].bib&&t.y1>495 }
// Long pants can be worn under a short dress. Any other bottom would vanish below it.
export const layers = (top,bottom) => { const d=TOPS[top].dress; return !!(d&&d.y1<660&&BOTTOMS[bottom].long) }
// Half width of the clothes at the hips, where a tail peeks out.
export const hipOf = look => { const d=TOPS[look.top].dress??BOTTOMS[look.bottom].wide; if (!d) return 60
  const {y0=486,w0=46,y1,w1,style}=d; return style==='mermaid'?64:style==='bubble'?w1*1.08:w0+(w1-w0)*Math.min(1,(566-y0)/(y1-y0))**.72 }

export function topBack(g) { const t=TOPS[g.look.top]; return t.hood?hoodBack(g.look.topA):'' }
// The body of a top or dress; sleeves are drawn with the arms.
export function top(g) {
  const L=g.look, t=TOPS[L.top], c=COLLARS[L.collar], a=L.topA, b=L.topB, f=g.fill.top, inside=tucked(L)&&t.y1>495
  if (t.none) return ''
  let out=''
  if (t.shirt) out+=shape(bodice(deep,474,4),'#fffdfb','#a89db0',2.2)+wings('#ffffff')
  if (t.dress) out+=t.dress.swap?skirt(g,t.dress,b,b,a):skirt(g,t.dress,f,a,b)
  if (t.suit) out+=pants(g,{t1:1,w:legW(28,26),waist:0,open:1},f,a,b)
  // A hood closes the neckline, whatever collar was picked before it.
  const neck=t.arm==='tube'||t.hood?crew:c.halter?c.neck:t.shirt&&!c.halter?vee:c.neck
  const d=bodice(neck,t.y1,t.e,{arm:c.halter&&t.arm==='tank'?'halter':t.arm,hem:t.hem,waist:t.waist,inside})
  const folds=t.folds?t.folds(inside?490:t.y1,t.e,a):foldsOf(inside?490:t.y1,t.e)
  const body=cloth(g,d,f,a,{folds})
  out+=t.sheer?shape(half([['M',0,412],['L',30,408],['L',47,418],['L',44,466],['L',0,470]]),shade(a,.35),line(a),2)+`<g opacity=".5">${body}</g>`+stroke(d,line(a),2):body
  if (t.scales) out+=[430,448,466].map((y,i)=>stroke([...Array(6).keys()].map(k=>`M${262+k*13+(i%2)*6} ${y}q6.5 9 13 0`).join(''),crease(a),1.7,' opacity=".6"')).join('')
  if (!inside) out+=t.low?.(g,a,b)??''
  out+=t.over?.(g,a,b,t,f)??''
  if (!(t.hood||(t.arm==='tube'&&![5,6,13].includes(L.collar)))) out+=c.over(g,a,b)
  return out+DECOS[L.deco].f(L.decoColor)
}
export const topSleeve=(g,arm,fore)=>{ const L=g.look,t=TOPS[L.top]; return t.none?'':drawSleeve(g,arm,SLEEVES[L.sleeve],t.shirt?'#fffdfb':g.fill.top,t.shirt?'#fffdfb':L.topA,L.topB,fore) }
// A folded forearm in a long sleeve also passes in front of a short-sleeved jacket.
export const foreSleeve=(g,arm)=>{ const o=OUTERS[g.look.outer].sleeve; return o&&o.t1<.6&&arm.bend<-.6&&SLEEVES[g.look.sleeve].t1>=.6?topSleeve(g,arm,true):'' }
export const bottom=g=>{ const L=g.look; return BOTTOMS[L.bottom].f(g,g.fill.bottom,L.bottomA,L.bottomB) }

// ---------- outerwear ----------
const O = (ko,en,o) => ({name:[ko,en],e:9,gap:22,...o})
const lapel=(c,y=470,w=26)=>both(shape(`M${300+w*.75} ${y}L322 376Q334 378 340 386L${344} 412L334 416L340 426Z`,c,line(c),2.4))
const sl=(t1,w,o={})=>({t0:-.08,t1,w,outer:1,...o})
const longS=sl(1.01,u=>21-3*u)
export const OUTERS = [
  O('없음','None',{none:1}),
  O('카디건','Cardigan',{y1:544,sleeve:sl(1,u=>21-3*u,{cuff:[17,10]}),over:(g,a,b)=>both(stroke('M325 378C326 420 330 480 326 546',line(b),9)+stroke('M325 378C326 420 330 480 326 546',b,6))+[440,466,492,518].map(y=>dot(327,y,3.2,'#fff',` stroke="${line(b)}" stroke-width="1.4"`)).join('')}),
  O('블레이저','Blazer',{y1:556,e:10,gap:14,sleeve:sl(1,u=>21-3.4*u),over:(g,a,b)=>lapel(b,478,18)+both(shape(rect(332,508,30,9,3),shade(a,.1),line(a),2))+dot(312,496,4,GOLD,' stroke="#8a6420" stroke-width="1.6"')+dot(312,516,4,GOLD,' stroke="#8a6420" stroke-width="1.6"')}),
  O('청재킷','Denim jacket',{y1:502,e:10,sleeve:sl(1,u=>21-3*u,{cuff:[18,10]}),over:(g,a,b)=>both(shape('M322 374L342 386L336 404L316 396Z',a,line(a),2.4)+shape(rect(332,420,24,24,4),a,line(a),2)+stroke('M330 446V500M346 448V500M329 380V498',lite(b,.35),1.8,' stroke-dasharray="4 3"')+dot(344,428,2.6,GOLD))+hemL(496,a)}),
  O('봄버 재킷','Bomber',{y1:504,e:14,sleeve:sl(1,u=>19+6*Math.sin(u*Math.PI)-1*u,{cuff:[16,11],fold:1}),over:(g,a,b)=>hemL(498,b,14)+both(stroke('M323 380V500',SILVER,3,' stroke-dasharray="2.4 2"')+shape('M320 370Q336 376 340 386L330 394Q322 386 316 384Z',b,line(b),2.2))}),
  O('라이더 재킷','Biker jacket',{y1:496,e:9,sleeve:sl(1,u=>20-3*u),over:(g,a,b)=>both(shape('M319 480L322 376L346 386L350 414L334 418L342 430Z',a,line(a),2.4)+stroke('M332 454L352 446',SILVER,3.4)+stroke('M327 384L344 392',lite(a,.5),2,' opacity=".6"')+dot(342,408,2.4,SILVER)+dot(337,424,2.4,SILVER))+stroke('M318 432V492',SILVER,3.2,' stroke-dasharray="2.4 2"')+hemL(490,b,9)+both(shape(rect(338,489,10,10,2),SILVER,'#6d7388',1.6))}),
  O('트렌치코트','Trench coat',{y1:690,e:14,flare:20,gap:16,sleeve:sl(1,u=>22-2*u,{cuff:[20,8]}),over:(g,a,b)=>lapel(a,470,20)+both([500,530].map(y=>dot(334,y,3.8,b,` stroke="${line(b)}" stroke-width="1.5"`)).join('')+shape(`M${316} 482H${360}V496H${316}Z`,shade(a,.12),line(a),2.2)+shape(rect(338,556,34,10,4),shade(a,.1),line(a),2))}),
  O('후드 집업','Zip hoodie',{y1:540,e:13,hood:1,sleeve:sl(1,u=>21-2*u,{cuff:[18,10],fold:1}),over:(g,a,b)=>both(stroke('M322 392V536',SILVER,3.2,' stroke-dasharray="2.4 2"')+stroke('M334 500L356 520',crease(a),2.4))+hemL(533,b,14)+both(shape('M310 398C324 394 328 386 330 372C346 376 354 388 348 402C340 418 322 424 312 420Z',a,line(a),2.4))}),
  O('야구 점퍼','Varsity jacket',{y1:510,e:12,sleeve:sl(1,u=>21-2*u,{cuff:[18,11],contrast:1}),over:(g,a,b)=>hemL(503,b,13)+both(stroke('M322 382V504',line(a),1.8)+[400,428,456,484].map(y=>dot(329,y,3.2,'#fff',' stroke="#777d92" stroke-width="1.4"')).join(''))+text('S',340,446,24,b,' stroke="#fff" stroke-width="1.4" paint-order="stroke"')+both(shape('M318 370Q336 374 342 386L330 394Q322 386 314 384Z',b,line(b),2.2))}),
  O('망토','Cape',{y1:640,e:44,flare:44,gap:60,cape:1,over:(g,a,b)=>shape('M262 384Q300 416 338 384L342 396Q300 432 258 396Z',b,line(b),2.3)+shape(star(300,414,12),GOLD,'#8a6420',2)}),
  O('퍼 재킷','Faux fur',{y1:506,e:18,fur:1,sleeve:sl(.98,u=>24-1*u,{fur:1}),over:()=>''}),
  O('패딩 조끼','Puffer vest',{y1:514,e:15,quilt:1,over:(g,a,b)=>both(stroke('M322 384V508',SILVER,3.4,' stroke-dasharray="2.4 2"')+shape('M316 362Q334 366 342 384L328 394Q320 386 312 384Z',b,line(b),2.3))}),
  O('제복 재킷','Uniform jacket',{y1:528,e:9,gap:2,sleeve:sl(1,u=>20-3*u,{cuff:[18,14]}),over:(g,a,b)=>[420,440,460,480].map(y=>stroke(`M274 ${y}Q300 ${y+8} 326 ${y}`,'#8a6420',5.8)+stroke(`M274 ${y}Q300 ${y+8} 326 ${y}`,GOLD,3.4)).join('')+both(dot(326,420,4,GOLD,' stroke="#8a6420" stroke-width="1.5"')+dot(326,440,4,GOLD,' stroke="#8a6420" stroke-width="1.5"')+dot(326,460,4,GOLD,' stroke="#8a6420" stroke-width="1.5"')+shape('M332 380Q352 376 364 390Q366 400 360 404Q346 392 332 392Z',GOLD,'#8a6420',2)+stroke('M364 402v9M358 401v9M352 398v9M346 396v8','#d79a1e',2.6))+shape('M278 366Q300 378 322 366L328 384Q300 396 272 384Z',b,line(b),2.3)+hemL(521,b,9)}),
  O('볼레로','Bolero',{y1:438,e:8,gap:30,round:1,sleeve:sl(.7,u=>20-1*u,{cuff:[20,7]}),over:(g,a,b)=>bow(300,412,14,b,line(b),crease(b))+stroke('M284 412H316',b,3)}),
  O('쾌자','Hanbok vest',{y1:688,e:8,flare:18,gap:22,over:(g,a,b)=>both(stroke('M325 377C327 430 330 560 336 690',line(b),11)+stroke('M325 377C327 430 330 560 336 690',b,7.6))+band(482,54,15,b)+norigae(322,494)}),
  O('롱 패딩','Long puffer',{y1:742,e:20,flare:4,quilt:1,gap:14,sleeve:sl(1,u=>25-2*u,{quilt:1,cuff:[18,7]}),over:(g,a,b)=>both(stroke('M314 384V740',SILVER,3.4,' stroke-dasharray="2.4 2"')+shape('M312 356Q334 360 346 382L330 396Q320 386 308 386Z',b,line(b),2.3))}),
  O('투명 비옷','Clear raincoat',{y1:626,e:16,flare:16,gap:14,sheer:1,hood:1,sleeve:sl(1,u=>22-2*u,{sheer:1}),over:(g,a,b)=>[430,470,510,550].map(y=>dot(313,y,4,b,` stroke="${line(b)}" stroke-width="1.5"`)).join('')}),
  O('오픈 셔츠','Open shirt',{y1:548,e:12,sleeve:sl(.5,u=>21+4*u),over:(g,a,b)=>both(shape('M318 372L342 386L334 408L314 392Z',lite(a,.18),line(a),2.3))}),
  O('레이스 숄','Lace shawl',{y1:474,e:40,flare:12,gap:34,cape:1,lace:1,late:1,over:(g,a,b)=>flower(300,424,13,b,'#ffe27a',line(b))}),
  O('연미복','Tailcoat',{y1:742,e:8,flare:44,gap:30,tail:1,sleeve:sl(1,u=>20-3*u,{cuff:[20,16]}),over:(g,a,b)=>lapel(b,478,24)+both(dot(334,494,4,GOLD,' stroke="#8a6420" stroke-width="1.5"')+stroke('M336 500Q360 610 390 716',GOLD,3))}),
  O('떡볶이 코트','Duffle coat',{y1:618,e:14,flare:8,gap:6,hood:1,sleeve:sl(1,u=>22-2*u),over:(g,a,b)=>[436,476,516].map(y=>stroke(`M284 ${y}H316`,b,3)+shape(rect(282,y-4,13,8,4),'#d9a066','#6b4526',1.8)+dot(316,y,3.4,b)).join('')+both(shape(rect(330,540,34,36,6),a,line(a),2.1)+shape(rect(328,536,38,12,4),shade(a,.1),line(a),2.1))+both(shape('M306 402C324 396 328 386 330 372C346 376 354 388 348 402C340 418 320 426 306 422Z',a,line(a),2.4))}),
  O('덩굴 볼레로','Ivy bolero',{y1:461,gap:25,e:14,sleeve:sl(.38,u=>22+5*u),over:(g,a,b)=>both(stroke('M321 382L326 461',b,5)+flower(336,411,14,b,GOLD,line(b))+flower(343,436,9,b,GOLD,line(b)))}),
  O('레이싱 재킷','Racing jacket',{y1:526,e:14,gap:10,sleeve:sl(1,u=>22-5*u,{cuff:[18,12],stripes:1}),over:(g,a,b)=>both(shape('M310 404L364 386 361 417 310 440Z',b,line(b),2)+stroke('M312 452L351 435',b,6)+stroke('M312 390V525',SILVER,3)+shape(star(334,415,11),a))+hemL(518,b,14)}),
  O('항공 코트','Air mail coat',{y1:592,e:16,gap:17,flare:15,sleeve:sl(1,u=>21-2*u,{cuff:[20,12]}),over:(g,a,b)=>lapel(b,462,17)+both(shape(rect(333,505,34,42,6),b,line(b),2)+stroke('M333 514l17 11 17 -11',line(b))+dot(349,526,4,GOLD)+dot(324,456,4,GOLD)+dot(324,484,4,GOLD))}),
  O('파도 망토','Foam cape',{y1:594,e:33,flare:49,gap:42,cape:1,over:(g,a,b)=>both(stroke('M331 391Q340 470 345 579',b,6)+[0,1,2,3].map(i=>dot(361+i*25,570,6,'#fff',' stroke="'+line(b)+'"')).join(''))+stroke('M248 391Q300 440 352 391',b,9)+shape(star(300,415,16),GOLD,line(a))})
]
const hemL=(y,c,e=10)=>both(shape(`M322 ${y+4}Q344 ${y+3} ${n(CX+wAt(y)+e)} ${y}V${y+10}Q344 ${y+13} 322 ${y+14}Z`,c,line(c),2.2))
function panel(o, back=false) {
  const {y1,e,gap,flare=0}=o, hw=wAt(Math.min(y1,560))+e+flare, sh=o.cape?62+e*.4:59+e*.4
  const side=o.cape?[['L',sh,390],['C',sh+e*.5,430,hw,y1-60,hw,y1]]
    :[['L',sh,389],['C',64+e*.5,400,61+e*.6,416,54+e,426],...(y1>480?[['C',50+e,450,45+e,470,46+e,486],['C',50+e,(486+y1)/2,hw-3,y1-30,hw,y1]]:[['L',wAt(y1)+e,y1]])]
  if (back) return half([['M',0,374],['L',24,374],...side,['Q',hw*.5,y1+12,0,y1+12]])
  const pts=[['M',gap*.7,392],['L',23,374],...side], R=v=>v.map(([c,...p])=>c+p.map((q,i)=>i%2?n(q):n(CX+q)).join(' ')).join('')
  const g2=o.tail?gap+24:gap
  return R(pts)+(o.round?`Q${n(CX+hw*.8)} ${y1+4} ${CX+gap} ${y1-20}Z`:o.tail?`L${n(CX+hw-34)} ${y1-20}C${CX+60} 620 ${CX+50} 540 ${CX+gap} 496Z`:`Q${n(CX+hw*.6)} ${y1+9} ${n(CX+g2)} ${y1+9}Z`)
}
const fluffy=(d,a)=>shape(d,line(a),line(a),17,' stroke-dasharray=".1 11"')+shape(d,a,a,12,' stroke-dasharray=".1 11"')+shape(d,a)+stroke(d,lite(a,.35),3,' stroke-dasharray="5 13" opacity=".7"')
export const outerBack = g => { const o=OUTERS[g.look.outer]; if (o.none) return ''
  const s=shape(panel(o,true),shade(g.look.outerA,.36),line(g.look.outerA),2.6); return (o.hood?hoodBack(g.look.outerA):'')+(o.sheer?`<g opacity=".35">${s}</g>`:o.gap<4?'':s) }
export function outer(g) {
  const L=g.look, o=OUTERS[L.outer], a=L.outerA, b=L.outerB, f=g.fill.outer
  if (o.none) return ''
  const d=panel(o)
  const quilt=o.quilt?[...Array(12).keys()].map(i=>420+i*28).filter(y=>y<o.y1-8).map(y=>`M${CX+12} ${y+7}Q${CX+44} ${y+14} ${n(CX+wAt(Math.min(y,560))+o.e+6)} ${y}`).join(''):''
  const folds=o.quilt?quilt:`M${n(350+o.e*.6)} 446Q344 456 336 466`+(o.y1>560?`M346 520Q352 600 ${n(CX+60+(o.flare??0)*.6)} ${o.y1}`:'')
  // Each side draws its own cloth so clip ids stay unique.
  const side=()=>{
    const one=o.fur?fluffy(d,a)+stroke('M340 410l4 8M350 440l4 8M334 460l4 8M352 480l3 8M336 490l4 7',crease(a),2):cloth(g,d,f,a,{folds})
    return o.lace ? `<g opacity=".8">${one}</g>`+[400,424,448,470].map((y,i)=>dot(346+i*7,y,2.4,b)+dot(360+i*5,y-8,2,b)).join('') : one
  }
  const s=side()+mirror(side())
  return (o.sheer?`<g opacity=".42">${s}</g>`+both(stroke(d,line(a),2)):s)+o.over(g,a,b)
}
export function outerSleeve(g, arm) {
  const L=g.look, o=OUTERS[L.outer], v=o.sleeve
  if (o.none||!v) return ''
  if (v.fur) return fluffy(arm.strip.setIn(arm.s,v.w,v.t1,[CX+arm.s*57,386],[CX+arm.s*55,430]).d,L.outerA)
  let out=drawSleeve(g,arm,v,g.fill.outer,L.outerA,L.outerB)
  if (v.quilt) out+=stroke([.18,.34,.5,.66,.82].map(t=>{ const p=arm.strip.side(t,v.w(t)-2), q=arm.strip.side(t,-v.w(t)+2), m=arm.strip.at(t+.04); return `M${pt(...p)}Q${pt(m.x,m.y)} ${pt(...q)}` }).join(''),crease(L.outerA),2)
  return out
}
export const coversSleeve = look => (OUTERS[look.outer].sleeve?.t1??0)>.8
export const sleeveEnd = look => Math.max(OUTERS[look.outer].sleeve?.t1??0,look.top?SLEEVES[look.sleeve].t1:0)

// ---------- socks and shoes ----------
const K = (ko,en,t0,o={}) => ({name:[ko,en],t0,...o})
export const SOCKS = [
  K('없음','None',1,{none:1}),K('발목 양말','Ankle',.88),K('크루 양말','Crew',.72,{band:1}),K('무릎 양말','Knee',.46,{band:1}),K('니삭스','Thigh-high',.24,{band:1}),
  K('스타킹','Tights',-.04),K('시스루 스타킹','Sheer tights',-.04,{alpha:.5}),K('망사 스타킹','Fishnet',-.04,{net:1}),K('루즈 삭스','Slouch',.6,{bulk:1}),K('레그 워머','Leg warmers',.56,{warm:1}),
  K('줄무늬 니삭스','Striped',.24,{stripes:1}),K('프릴 양말','Frilled',.82,{frill:1}),K('가터 스타킹','Garter',.2,{garter:1,band:1}),K('짝짝이','Mismatched',.24,{odd:1,band:1}),K('리본 니삭스','Bow thigh-high',.26,{bow:1,band:1}),
  K('스포츠 양말','Sporty',.58,{sport:1}),K('하트 스타킹','Heart tights',-.04,{print:1})
]
const mesh=(g,d,c,y0,y1)=>{ const id=g.id+'k'+(g.n++); let m=''; for (let y=y0;y<y1;y+=11) m+=`M180 ${y}l240 150M420 ${y}l-240 150M180 ${y-150}l240 150M420 ${y-150}l-240 150`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${stroke(m,c,1.5)}</g>` }
const skinLeg=t=>25-10*t-3*Math.sin(Math.max(0,Math.min(1,t))*Math.PI)
export function sock(g, leg) {
  const L=g.look, k=SOCKS[L.sock], a=L.sockA, b=L.sockB, s=leg.leg
  if (k.none) return ''
  // Slouch socks and leg warmers would burst out of a boot, so they stop at its top.
  const boot=(k.bulk||k.warm)&&SHOES[L.shoe].shaft?.[0]
  if (boot<=k.t0+.05) return ''
  const t0=k.odd&&leg.s<0?.74:k.t0, c=k.odd&&leg.s<0?b:a, w=u=>skinLeg(t0+(1.03-t0)*u)+1.2+(k.bulk?5*Math.sin(u*Math.PI*.9)+3:k.warm?5+3.5*u:0), t1=boot?boot+.02:k.warm?.97:1.03
  const d=s.path(w,t0,t1)
  let out=k.net?stroke(d,c,2):k.alpha?`<g opacity="${k.alpha}">${cloth(g,d,c,c)}</g>`:cloth(g,d,c,c,{dim:.2})
  if (k.net) out=mesh(g,d,c,520,820)+out
  if (k.bulk||k.warm) out+=stroke([.15,.32,.5,.68,.84].map(u=>{ const t=t0+(t1-t0)*u; return `M${pt(...s.side(t,w(u)))}Q${pt(s.at(t+.03).x,s.at(t+.03).y+4)} ${pt(...s.side(t,-w(u)))}` }).join(''),crease(c),2)
  if (k.stripes) for (let t=t0+.04;t<.99;t+=.1) out+=shape(s.band(skinLeg(t)+.6,t,12,.2),b)
  if (k.sport) out+=shape(s.band(skinLeg(t0)+1,t0+.02,5,.2),b)+shape(s.band(skinLeg(t0)+1,t0+.055,5,.2),b)
  if (k.band&&!k.odd) out+=shape(s.band(skinLeg(t0)+2,t0-.01,9,.25),b,line(b),2)
  if (k.garter) { const p=s.side(t0,-leg.s*8), q=s.side(-.06,-leg.s*10); out+=stroke(`M${pt(...p)}L${pt(...q)}`,b,4) }
  if (k.frill) { const p=s.at(t0); out+=place(shape(`M-19 -2Q0 4 19 -2L22 7${frill(22,-22,7,5,6,4)}Z`,b,line(b),2),p.x,p.y,p.angle-90) }
  if (k.bow) out+=bow(...s.side(t0+.03,-leg.s*6),12,b,line(b),crease(b))
  if (k.print) out+=[.2,.36,.52,.68,.84].map((t,i)=>shape(heart(...s.side(t,(i%2?5:-5)),4.6),b)).join('')
  return out
}

// Front view shoe around the ankle, sole at y=33.
const FOOT='M-14 -5C-16 7 -21 16 -20 26C-20 32 20 32 20 26C21 16 15 7 14 -5Z'
// The same outline where the net pattern is drawn.
const FOOT_UP='M286 635C284 647 279 656 280 666C280 672 320 672 320 666C321 656 315 647 314 635Z'
const sole=(c,h=7,w=22)=>shape(`M${-w} 25Q0 34 ${w} 25V${25+h}Q${w} ${29+h} ${w-4} ${29+h}H${-w+4}Q${-w} ${29+h} ${-w} ${25+h}Z`,c,line(c),2.3)
const Sh = (ko,en,f,o={}) => ({name:[ko,en],f,...o})
const laces=c=>stroke('M-7 3L7 7M7 3L-7 7M-8 11L8 15M8 11L-8 15',c,2.2)
const low='M-17 10C-21 16 -22 22 -21 27C-20 33 20 33 21 27C22 22 21 16 17 10Q0 20 -17 10Z'
export const SHOES = [
  Sh('맨발','Barefoot',null,{bare:1}),
  Sh('스니커즈','Sneakers',(a,b)=>shape('M-15 0C-18 9 -21 16 -20 27H20C21 16 18 9 15 0Q0 6 -15 0Z',a,line(a),2.4)+shape('M-13 18Q0 12 13 18Q17 24 16 28H-16Q-17 24 -13 18Z',lite(a,.4),line(a),1.9)+laces(b)+sole('#ffffff',4)),
  Sh('하이톱','High tops',(a,b)=>shape('M-15 0C-18 9 -21 16 -20 27H20C21 16 18 9 15 0Z',a,line(a),2.4)+shape('M-13 18Q0 12 13 18Q17 24 16 28H-16Q-17 24 -13 18Z','#fff',line(a),1.9)+laces('#ffffff')+sole('#ffffff',4)+dot(0,-14,5,b),{shaft:[.84,17]}),
  Sh('청키 스니커즈','Chunky sneakers',(a,b)=>shape('M-17 -2C-21 8 -25 16 -24 26H24C25 16 21 8 17 -2Q0 5 -17 -2Z',a,line(a),2.4)+stroke('M-20 14Q-8 6 0 14Q10 22 21 12',b,5)+laces(b)+sole(lite(b,.75),9,27)+stroke('M-24 33H24',b,2.4)),
  Sh('메리제인','Mary Janes',(a,b)=>shape(low,a,line(a),2.4)+shape('M-16 5Q0 13 16 5L17 11Q0 19 -17 11Z',a,line(a),2.1)+dot(11,10,2.8,GOLD,' stroke="#8a6420" stroke-width="1.2"')+oval(-9,24,5,2.2,'#fff',' opacity=".55"')+sole(shade(a,.4),1,21),{low:1}),
  Sh('리본 플랫','Bow flats',(a,b)=>shape(low,a,line(a),2.4)+bow(0,17,9,b,line(b),crease(b),false),{low:1}),
  Sh('로퍼','Loafers',(a,b)=>shape('M-16 5C-20 13 -22 20 -21 27C-20 33 20 33 21 27C22 20 20 13 16 5Q0 12 -16 5Z',a,line(a),2.4)+shape('M-14 14Q0 8 14 14L13 20Q0 14 -13 20Z',shade(a,.12),line(a),1.9)+stroke('M-6 14H6',GOLD,3.4)+sole(shade(a,.5),2,21),{low:1}),
  Sh('앵클부츠','Ankle boots',(a,b)=>shape(FOOT,a,line(a),2.4)+stroke('M-14 14Q0 22 14 14',crease(a),2)+sole(shade(a,.5),3,21),{shaft:[.86,17]}),
  Sh('롱부츠','Knee boots',(a,b)=>shape(FOOT,a,line(a),2.4)+stroke('M-13 10Q0 17 13 10M-13 -2Q2 4 13 0',crease(a),2)+sole(shade(a,.5),3,21),{shaft:[.5,19],trim:1}),
  Sh('사이하이 부츠','Thigh boots',(a,b)=>shape(FOOT,a,line(a),2.4)+stroke('M-13 10Q0 17 13 10',crease(a),2)+sole(shade(a,.5),3,21),{shaft:[.24,23.5],trim:1}),
  Sh('워커','Combat boots',(a,b)=>shape('M-16 -5C-19 7 -24 15 -23 26H23C24 15 19 7 16 -5Z',a,line(a),2.5)+stroke('M-18 16Q0 8 18 16',crease(a),2.2)+laces(b)+sole('#2b2730',8,25)+stroke('M-24 35H24','#fff',1.6,' stroke-dasharray="4 4" opacity=".6"'),{shaft:[.72,19],lace:1}),
  Sh('웨스턴 부츠','Western boots',(a,b)=>shape(FOOT,a,line(a),2.4)+stroke('M-12 8Q0 26 12 8',b,2.8)+sole(shade(a,.5),3,21),{shaft:[.62,20],west:1}),
  Sh('하이힐','Pumps',(a,b)=>shape('M-9 -4L-6 34H-1L-3 0Z',shade(a,.3),line(a),1.8)+shape('M-15 14C-18 20 -18 26 -14 31Q0 37 14 31C18 26 18 20 15 14Q0 24 -15 14Z',a,line(a),2.4)+oval(-6,28,4,2,'#fff',' opacity=".6"'),{low:1}),
  Sh('플랫폼 메리제인','Platform Mary Janes',(a,b)=>shape('M-16 6C-20 12 -21 20 -20 25H20C21 20 20 12 16 6Q0 16 -16 6Z',a,line(a),2.4)+shape('M-15 -2Q0 6 15 -2L16 4Q0 12 -16 4Z',a,line(a),2)+shape(heart(0,4,5),b,line(b),1.5)+sole(b,14,23),{low:1}),
  Sh('샌들','Sandals',(a,b)=>stroke('M-15 12Q0 4 15 12M-17 22Q0 14 17 22M-14 0Q0 6 14 0',line(a),8)+stroke('M-15 12Q0 4 15 12M-17 22Q0 14 17 22M-14 0Q0 6 14 0',a,4.8)+sole(b,3,21),{bare:1}),
  Sh('털 슬리퍼','Fluffy slides',(a,b)=>shape('M-23 22a8 8 0 0 1 4 -13a9 9 0 0 1 13 -5a9 9 0 0 1 13 0a9 9 0 0 1 13 6a8 8 0 0 1 3 12Z',a,line(a),2.3)+stroke('M-10 12l3 4M2 9l2 5M11 13l1 5',crease(a),1.8)+sole(b,4,22),{bare:1}),
  Sh('발레 슈즈','Ballet shoes',(a,b)=>shape('M-14 14C-17 20 -17 27 -12 32Q0 38 12 32C17 27 17 20 14 14Q0 23 -14 14Z',a,line(a),2.4)+stroke('M-14 15L11 -4M14 15L-11 -4',b,3.4),{ribbon:1,low:1}),
  Sh('장화','Rain boots',(a,b)=>shape('M-17 -5C-20 7 -24 15 -23 27C-22 33 22 33 23 27C24 15 20 7 17 -5Z',a,line(a),2.4)+oval(-10,20,4,6,'#fff',' opacity=".6"')+sole(b,3,24),{shaft:[.62,20.5],trim:1,shiny:1}),
  Sh('털부츠','Snow boots',(a,b)=>shape('M-18 -5C-21 7 -24 15 -23 27C-22 33 22 33 23 27C24 15 21 7 18 -5Z',a,line(a),2.4)+sole(shade(a,.35),3,24),{shaft:[.7,20],fur:1}),
  Sh('롤러스케이트','Roller skates',(a,b)=>shape('M-15 -4C-18 7 -21 14 -20 24H20C21 14 18 7 15 -4Z',a,line(a),2.4)+laces(b)+shape(rect(-20,23,40,6,2),'#d5d9e6','#6d7388',2)+dot(-12,35,6.6,b,` stroke="${line(b)}" stroke-width="2"`)+dot(12,35,6.6,b,` stroke="${line(b)}" stroke-width="2"`)+dot(-12,35,2.2,'#fff')+dot(12,35,2.2,'#fff'),{shaft:[.82,17.5]}),
  Sh('꽃신','Hanbok shoes',(a,b)=>shape('M-15 12C-20 18 -20 26 -14 31Q-4 33 0 26Q4 33 14 31C20 26 20 18 15 12Q0 22 -15 12Z',a,line(a),2.4)+stroke('M-15 13Q0 23 15 13',b,3.4)+dot(-10,25,2.6,b)+dot(10,25,2.6,b),{low:1}),
  Sh('날개 운동화','Winged sneakers',(a,b)=>shape('M14 2C26 -8 36 -8 42 -2C36 0 36 4 34 6C30 6 30 10 27 12C22 12 18 14 14 12Z','#fff',line(b),2)+shape('M-15 0C-18 9 -21 16 -20 27H20C21 16 18 9 15 0Q0 6 -15 0Z',a,line(a),2.4)+shape(star(0,16,8),b,line(b),1.6)+sole('#ffffff',4)),
  Sh('장미 플랫','Rose flats',(a,b)=>shape(low,a,line(a))+flower(0,16,11,b,GOLD,line(b))+sole(shade(a),2,20),{low:1}),
  Sh('불빛 스케이트','Glow skates',(a,b)=>shape('M-16 -6L-22 24H22L16 -6Z',a,line(a))+shape(star(0,10,11),b)+sole(b,6)+[-13,0,13].map(x=>dot(x,36,6,line(b))+dot(x,36,4,b)).join(''),{shaft:[.78,18],trim:1}),
  Sh('파일럿 부츠','Pilot boots',(a,b)=>shape('M-16 -3L-20 26Q0 34 20 26L16 -3Z',a,line(a))+sole(shade(a),5)+stroke('M-15 4L16 15',b,7)+shape(rect(2,6,12,10,2),'none',GOLD),{shaft:[.64,20],trim:1,lace:1}),
  Sh('진주 샌들','Pearl sandals',(a,b)=>shape(low,a,line(a))+sole(b,4)+[-12,0,12].map(x=>dot(x,14,5,'#fff',' stroke="'+line(b)+'"')).join(''),{low:1,ribbon:1})
]
export function shoe(g, leg) {
  const L=g.look, k=SHOES[L.shoe], a=L.shoeA, b=L.shoeB, f=leg.foot, s=leg.leg, wool=SOCKS[L.sock]
  // Low shoes show the instep: skin, or the sock when one is worn.
  let out=''
  if (k.bare||k.low) {
    const sheer=wool.net||wool.alpha, over=s=>place(s,f.x,f.y,f.turn,[leg.s,1])
    if (wool.none||wool.warm||sheer) out+=barefoot(f,leg.s,L.skin)
    else out+=over(shape(FOOT,wool.odd&&leg.s<0?L.sockB:L.sockA,line(L.sockA),2.3))
    // Sheer tights and fishnets go on over the foot too.
    if (wool.alpha) out+=over(`<g opacity="${wool.alpha}">${shape(FOOT,L.sockA,line(L.sockA),2.3)}</g>`)
    if (wool.net) out+=over(`<g transform="translate(-300 -640)">${mesh(g,FOOT_UP,L.sockA,520,820)}</g>`)
  }
  if (!k.f) return out
  if (k.shaft) {
    const [t0,w0]=k.shaft, w=u=>w0+(16-w0)*u**.8
    out+=cloth(g,s.path(w,t0,1.02),a,a,{dim:.24,extra:k.shiny?stroke(through([.1,.5,.9].map(u=>s.side(t0+(1-t0)*u,leg.s*w(u)*.5))),'#fff',5,' opacity=".5"'):''})
    if (k.trim) out+=shape(s.band(w0+1,t0,8,.25),b,line(b),2)
    if (k.west) out+=stroke(`M${pt(...s.side(t0+.02,w0))}Q${pt(s.at(t0+.12).x,s.at(t0+.12).y)} ${pt(...s.side(t0+.02,-w0))}`,b,4)+shape(star(s.at(t0+.17).x,s.at(t0+.17).y,8),b)
    if (k.lace) for (const t of [.78,.85,.92]) out+=stroke(`M${pt(...s.side(t,6))}L${pt(...s.side(t+.05,-6))}M${pt(...s.side(t,-6))}L${pt(...s.side(t+.05,6))}`,b,2)
  }
  if (k.ribbon) out+=stroke(`M${pt(...s.side(.99,12))}L${pt(...s.side(.9,-15))}M${pt(...s.side(.99,-12))}L${pt(...s.side(.9,15))}M${pt(...s.side(.9,15))}L${pt(...s.side(.82,-16))}M${pt(...s.side(.9,-15))}L${pt(...s.side(.82,16))}`,b,3.2)
  out+=place(k.f(a,b),f.x,f.y,f.turn,[leg.s,1])
  if (k.fur) { const p=s.at(k.shaft[0]); out+=place([-16,-8,0,8,16].map(x=>dot(x,(x*x)/60,7.5,'#fff',` stroke="${line(b)}" stroke-width="1.8"`)).join('')+[-16,-8,0,8,16].map(x=>dot(x,(x*x)/60,6.4,lite(b,.55))).join(''),p.x,p.y,p.angle-90) }
  return out
}
export const lateOuter = look => !!OUTERS[look.outer].late
